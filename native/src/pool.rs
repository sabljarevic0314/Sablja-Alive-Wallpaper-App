//! A few threads shared by all monitors that paint shapes (masks.rs) while the monitor's own thread carries on with the frame.
use skia_safe::{AlphaType, BlendMode, Canvas, ColorType, ImageInfo, Matrix, Paint, Path, PathBuilder};
use std::{
    collections::VecDeque,
    sync::{atomic::{AtomicUsize, Ordering::*}, Arc, Condvar, Mutex, OnceLock},
};

/// One shape: goes to the w x h rectangle at `to` (8-bit, `row` bytes per line), which belongs to this job alone.
pub struct Job { pub path: Path, pub stroke: Option<Paint>, pub ctm: Matrix, pub m: Matrix, pub to: *mut u8, pub row: usize, pub w: i32, pub h: i32 }
// SAFETY: Skia's reference counts are atomic, paths and paints are only read, and no two jobs share pixels
unsafe impl Send for Job {}

impl Job {
    fn run(self) {
        unsafe {
            for y in 0..self.h as usize { std::ptr::write_bytes(self.to.add(y * self.row), 0, self.w as usize); }
            let info = ImageInfo::new((self.w, self.h), ColorType::Alpha8, AlphaType::Premul, None);
            let px = std::slice::from_raw_parts_mut(self.to, self.row * (self.h as usize - 1) + self.w as usize);
            let Some(k) = Canvas::from_raster_direct(&info, px, self.row, None) else { return };
            k.concat(&self.m);
            let mut q = Paint::default();
            q.set_anti_alias(true).set_blend_mode(BlendMode::Src);
            match &self.stroke {
                None => { k.draw_path(&self.path, &q); }
                Some(s) => {
                    let mut b = PathBuilder::new();
                    if skia_safe::path_utils::fill_path_with_paint(&self.path, s, &mut b, None, self.ctm) { k.draw_path(&b.detach(), &q); }
                }
            }
        }
    }
}

type Batch = (Vec<Job>, Arc<AtomicUsize>);
/// waiting batches, and how many threads are up
struct Pool { queue: Mutex<(VecDeque<Batch>, usize)>, bell: Condvar }

fn pool() -> &'static Pool {
    static P: OnceLock<&'static Pool> = OnceLock::new();
    P.get_or_init(|| {
        let p: &'static Pool = Box::leak(Box::new(Pool { queue: Mutex::new((VecDeque::new(), 0)), bell: Condvar::new() }));
        let n = std::thread::available_parallelism().map_or(2, |n| n.get() / 2).clamp(1, 4);
        for _ in 0..n {
            std::thread::Builder::new().name("shapes".into()).spawn(move || loop {
                let b = {
                    let mut q = p.queue.lock().unwrap();
                    if q.0.is_empty() { q = p.bell.wait_while(q, |q| q.0.is_empty()).unwrap(); }
                    q.1 += 1;
                    q.0.pop_front().unwrap()
                };
                work(b);
                p.queue.lock().unwrap().1 -= 1;
            }).ok();
        }
        p
    })
}
fn work((jobs, left): Batch) { for j in jobs { j.run(); left.fetch_sub(1, Release); } }

/// The shapes one monitor has handed out for the current frame.
#[derive(Default)]
pub struct Jobs { next: Vec<Job>, left: Arc<AtomicUsize> }
impl Jobs {
    pub fn add(&mut self, j: Job) { self.next.push(j); if self.next.len() >= 24 { self.send(); } }
    fn send(&mut self) {
        let b = std::mem::take(&mut self.next);
        self.left.fetch_add(b.len(), Relaxed);
        let p = pool();
        // waking a thread costs about as much as a few shapes: only when those already up have enough to do
        let wake = { let mut q = p.queue.lock().unwrap(); q.0.push_back((b, self.left.clone())); q.0.len() > q.1 };
        if wake { p.bell.notify_one(); }
    }
    /// Returns when all of them are painted; helps instead of just waiting.
    pub fn finish(&mut self) {
        for j in std::mem::take(&mut self.next) { j.run(); }
        let mut spins = 0;
        while self.left.load(Acquire) > 0 {
            let b = pool().queue.lock().unwrap().0.pop_front();
            match b {
                Some(b) => work(b),
                None if spins < 50 => { spins += 1; for _ in 0..100 { std::hint::spin_loop(); } }
                None => std::thread::yield_now(), // every core busy: let the painting thread have this one
            }
        }
    }
}
impl Drop for Jobs { fn drop(&mut self) { self.finish(); } }

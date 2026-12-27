//! One monitor's wallpaper: a thread with its own JavaScript world, Skia context and swap chain, paced by that monitor's refresh.
use crate::{canvas::Stage, desktop::Monitor, gfx::{Gpu, Screen}, js::World};
use serde_json::{json, Value};
use std::{
    sync::mpsc::{channel, Receiver, RecvTimeoutError, Sender},
    thread::JoinHandle,
    time::{Duration, Instant},
};
use windows::Win32::Foundation::HWND;

pub enum Msg {
    /// channel name + JSON for the page
    Page(&'static str, String),
    Paused(bool),
    Quit,
}

pub struct Wall {
    pub mon: Monitor,
    pub hwnd: isize,
    pub tx: Sender<Msg>,
    pub covered: bool,
    pub paused: bool,
    pub last_input: String,
    pub mouse_inside: bool,
    thread: Option<JoinHandle<()>>,
}

impl Wall {
    pub fn start(gpu: Gpu, mon: Monitor, hwnd: HWND, settings: Value, search: String, failed: impl Fn() + Send + 'static) -> Wall {
        let (tx, rx) = channel();
        let (m, h) = (mon.clone(), hwnd.0 as isize);
        let thread = std::thread::Builder::new().name("wallpaper".into()).stack_size(4 << 20).spawn(move || {
            if let Err(e) = run(gpu, &m, h, settings, search, rx) {
                crate::log(&format!("monitor {}: {e}", m.id));
                failed();
            }
        }).expect("thread");
        Wall { mon, hwnd: h, tx, covered: false, paused: false, last_input: String::new(), mouse_inside: false, thread: Some(thread) }
    }
    pub fn page(&self, ch: &'static str, json: String) { let _ = self.tx.send(Msg::Page(ch, json)); }
    /// Asks the thread to stop; `join` waits for it.
    pub fn stop(&self) { let _ = self.tx.send(Msg::Quit); }
    pub fn join(&mut self) { if let Some(t) = self.thread.take() { let _ = t.join(); } }
}

fn run(gpu: Gpu, m: &Monitor, hwnd: isize, settings: Value, search: String, rx: Receiver<Msg>) -> Result<(), String> {
    let e = |e: windows::core::Error| format!("graphics: {e}");
    let hwnd = HWND(hwnd as *mut _);
    let (dc, queue) = gpu.context().map_err(e)?;
    let mut stage = Stage::new(Some(dc));
    if !crate::flag("skiamem") { stage.device = Some(gpu.device.clone()); }
    stage.masks = crate::masks::Masks::new(&gpu.device, &queue);
    stage.dmsaa = crate::flag("dmsaa");
    let px = |v: i32| (v as f64 / m.scale).round();
    let init = json!({
        "width": px(m.width()), "height": px(m.height()), "search": search, "seed": 0, "settings": settings,
        "insets": { "top": px((m.work.top - m.rect.top).max(0)), "left": px((m.work.left - m.rect.left).max(0)), "bottom": px((m.rect.bottom - m.work.bottom).max(0)), "right": px((m.rect.right - m.work.right).max(0)) }
    });
    let mut world = World::new(stage, &init.to_string(), "")?;
    let (mut gaps, mut shown) = (Vec::<f64>::new(), Instant::now());
    let mut screen: Option<Screen> = None;
    let slow: u64 = crate::arg("slow").and_then(|v| v.parse().ok()).unwrap_or(0);
    let (clock, mut pace) = (world.now(), crate::pace::Pace::new()); // the world's clock started a little earlier
    let output = gpu.output_for(m.rect);
    if output.is_none() { crate::log("no display output found: falling back to a timer"); }
    let (mut paused, mut slim) = (false, false);
    let mut paused_at = Instant::now();
    let mut sweep = Instant::now();
    let perf = crate::flag("perf") || crate::arg("selftest").is_some();
    loop {
        loop {
            // paused: sleep until a message comes; running: just take what is there
            let msg = if paused {
                match rx.recv_timeout(if slim { Duration::from_secs(3600) } else { Duration::from_secs(5) }) {
                    Ok(m) => Some(m),
                    Err(RecvTimeoutError::Timeout) => None,
                    Err(RecvTimeoutError::Disconnected) => return Ok(()),
                }
            } else {
                rx.try_recv().ok()
            };
            match msg {
                Some(Msg::Quit) => { close(&mut world, screen.take()); return Ok(()); }
                Some(Msg::Paused(p)) => {
                    if p != paused { paused = p; paused_at = Instant::now(); slim = false; world.message("paused", if p { "true" } else { "false" }); }
                }
                Some(Msg::Page(ch, j)) => world.message(ch, &j),
                None => {
                    if !paused { break; }
                    if !slim && paused_at.elapsed() > Duration::from_secs(20) {
                        // hidden for a while: give back what can be rebuilt
                        slim = true;
                        world.low_memory();
                        world.ctx.stage.flush();
                        if let Some(g) = world.ctx.stage.gpu.as_mut() { g.flush_submit_and_sync_cpu().ok(); g.free_gpu_resources(); }
                        if let Some(m) = world.ctx.stage.masks.as_mut() { crate::gfx::idle(&queue); m.free(); }
                    }
                }
            }
        }
        let Some(now) = pace.next(|| output.as_ref().is_some_and(|o| unsafe { o.WaitForVBlank() }.is_ok())) else { continue };
        if world.frame(clock + now) {
            if slow > 0 { let t = Instant::now(); while t.elapsed() < Duration::from_millis(slow) { std::hint::spin_loop(); } } // --slow=MS: plays a slower PC
            if let Some(img) = world.ctx.stage.screen() {
                world.ctx.stage.upload();
                let ctx = world.ctx.stage.gpu.as_mut().unwrap();
                if screen.is_none() {
                    screen = Some(Screen::new(&gpu, &queue, ctx, hwnd, (m.width(), m.height()), (img.width(), img.height())).map_err(e)?);
                }
                let s = screen.as_mut().unwrap();
                s.ready();
                s.show(ctx, img).map_err(e)?;
                if perf { gaps.push(shown.elapsed().as_secs_f64() * 1000.); shown = Instant::now(); }
                if let Some(l) = pace.done() { crate::log(&format!("monitor {}: {l}", m.id)); }
                if sweep.elapsed() > Duration::from_secs(3) {
                    sweep = Instant::now();
                    world.ctx.stage.tidy();
                    let ctx = world.ctx.stage.gpu.as_mut().unwrap();
                    if perf && gaps.len() > 9 { gaps.sort_by(f64::total_cmp); let mid = gaps[gaps.len() / 2]; crate::log(&format!("shown {}: {} frames, usual gap {mid:.1} ms, {:.1}% uneven, longest {:.0} ms", m.id, gaps.len(), 100. * gaps.iter().filter(|g| (**g - mid).abs() > mid * 0.4).count() as f64 / gaps.len() as f64, gaps[gaps.len() - 1])); gaps.clear(); }
                    if perf { let u = ctx.resource_cache_usage(); crate::log(&format!("gpu {} app vram {} MB; this monitor: skia cache {} items {} MB, canvases {} MB, js heap {:.0} MB", m.id, crate::gfx::vram(&gpu.adapter), u.resource_count, u.resource_bytes >> 20, world.ctx.stage.held >> 20, world.heap_mb())); }
                }
            }
        }
        world.idle();
    }
}

fn close(world: &mut World, screen: Option<Screen>) {
    world.ctx.stage.flush();
    if let Some(g) = world.ctx.stage.gpu.as_mut() { g.flush_submit_and_sync_cpu().ok(); }
    drop(screen);
}

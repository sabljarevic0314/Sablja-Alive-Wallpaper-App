//! `--prof` with `--shot`: samples the calling thread's stack about every millisecond and prints where the time went.
use std::{collections::HashMap, sync::{atomic::{AtomicBool, Ordering::Relaxed}, Arc}, thread::JoinHandle, time::Duration};
use windows::{core::PCWSTR, Win32::{Foundation::*, System::{Diagnostics::Debug::*, Threading::*}}};

#[repr(align(16))]
struct Ctx(CONTEXT);
pub struct Prof { stop: Arc<AtomicBool>, t: JoinHandle<Vec<([u64; 48], usize)>> }

pub fn start() -> Prof {
    let stop = Arc::new(AtomicBool::new(false));
    let (s, id) = (stop.clone(), unsafe { GetCurrentThreadId() });
    let t = std::thread::spawn(move || unsafe {
        let h = OpenThread(THREAD_SUSPEND_RESUME | THREAD_GET_CONTEXT | THREAD_QUERY_INFORMATION, false, id).unwrap();
        let mut out = Vec::with_capacity(60000);
        while !s.load(Relaxed) && out.len() < 60000 {
            std::thread::sleep(Duration::from_millis(1));
            let (mut st, mut n) = ([0u64; 48], 0);
            let mut c = Ctx(CONTEXT { ContextFlags: CONTEXT_FULL_AMD64, ..Default::default() });
            // no allocation while the thread is stopped: it may hold the heap lock
            SuspendThread(h);
            if GetThreadContext(h, &mut c.0).is_ok() {
                while n < 48 && c.0.Rip != 0 {
                    st[n] = c.0.Rip; n += 1;
                    let mut base = 0u64;
                    let f = RtlLookupFunctionEntry(c.0.Rip, &mut base, None);
                    if f.is_null() { break; }
                    let (mut data, mut frame) = (std::ptr::null_mut(), 0u64);
                    RtlVirtualUnwind(UNW_FLAG_NHANDLER, base, c.0.Rip, f, &mut c.0, &mut data, &mut frame, None);
                }
            }
            ResumeThread(h);
            out.push((st, n));
        }
        let _ = CloseHandle(h);
        out
    });
    Prof { stop, t }
}
impl Prof {
    pub fn report(self) {
        self.stop.store(true, Relaxed);
        let v = self.t.join().unwrap();
        unsafe {
            let p = GetCurrentProcess();
            let dir = windows::core::HSTRING::from(std::env::current_exe().unwrap().parent().unwrap());
            SymSetOptions(SYMOPT_UNDNAME | SYMOPT_DEFERRED_LOADS);
            let _ = SymInitializeW(p, PCWSTR(dir.as_ptr()), true);
            let mut names: HashMap<u64, String> = HashMap::new();
            let (mut own, mut all): (HashMap<String, usize>, HashMap<String, usize>) = Default::default();
            for (st, n) in &v {
                let mut seen: Vec<String> = vec![];
                for (i, a) in st[..*n].iter().enumerate() {
                    let name = names.entry(*a).or_insert_with(|| {
                        #[repr(C)] struct B(SYMBOL_INFOW, [u16; 512]);
                        let mut b: B = std::mem::zeroed();
                        b.0.SizeOfStruct = size_of::<SYMBOL_INFOW>() as u32; b.0.MaxNameLen = 500;
                        let mut d = 0;
                        if SymFromAddrW(p, *a, Some(&mut d), &mut b.0).is_err() { return "?".into(); }
                        String::from_utf16_lossy(std::slice::from_raw_parts(b.0.Name.as_ptr(), b.0.NameLen as usize))
                    }).clone();
                    if i == 0 { *own.entry(name.clone()).or_default() += 1; }
                    if !seen.contains(&name) { seen.push(name); }
                }
                for s in seen { *all.entry(s).or_default() += 1; }
            }
            for (t, m, k) in [("in the function itself", own, 22), ("including what it calls", all, 70)] {
                println!("-- {t} ({} samples)", v.len());
                let mut l: Vec<_> = m.into_iter().collect();
                l.sort_by_key(|x| std::cmp::Reverse(x.1));
                for (n, c) in l.into_iter().take(k) { println!("{:5.1}%  {}", 100. * c as f64 / v.len() as f64, n.chars().take(130).collect::<String>()); }
            }
        }
    }
}

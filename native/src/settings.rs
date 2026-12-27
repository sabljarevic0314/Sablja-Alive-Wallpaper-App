//! settings.json (same file and format as the Electron version), log.txt, start with Windows, and the perf log.
use serde_json::{json, Map, Value};
use std::{fs, io::Write, path::PathBuf, sync::{Mutex, OnceLock}, time::Instant};
use windows::{
    core::{w, HSTRING},
    Win32::{
        Foundation::FILETIME,
        System::{ProcessStatus::*, Registry::*, Threading::*},
    },
};

/// `--profile=DIR` keeps test runs away from the real settings.
pub fn dir() -> &'static PathBuf {
    static D: OnceLock<PathBuf> = OnceLock::new();
    D.get_or_init(|| {
        let d = crate::arg("profile").map(PathBuf::from).unwrap_or_else(|| PathBuf::from(std::env::var("APPDATA").unwrap_or_else(|_| ".".into())).join("Sablja Alive Wallpaper"));
        fs::create_dir_all(&d).ok();
        d
    })
}

pub fn write_log(s: &str) {
    static F: Mutex<Option<fs::File>> = Mutex::new(None);
    let mut f = F.lock().unwrap();
    if f.is_none() {
        let p = dir().join("log.txt");
        if fs::metadata(&p).is_ok_and(|m| m.len() > 1 << 20) { fs::rename(&p, dir().join("log-old.txt")).ok(); } // never grows without end
        *f = fs::OpenOptions::new().create(true).append(true).open(p).ok();
    }
    if let Some(f) = f.as_mut() {
        let t = unsafe { windows::Win32::System::SystemInformation::GetLocalTime() };
        let _ = writeln!(f, "[{:04}-{:02}-{:02} {:02}:{:02}:{:02}.{:03}] {s}", t.wYear, t.wMonth, t.wDay, t.wHour, t.wMinute, t.wSecond, t.wMilliseconds);
    }
}

pub struct Settings { v: Map<String, Value>, over: Map<String, Value> }

fn defaults() -> Value {
    json!({ "mode": "aquarium", "perMonitor": false, "monitorModes": {}, "favorites": [], "rotateFavoritesOnly": false, "userPaused": false, "autoRotate": false, "rotateMinutes": 10, "ver": 3,
        "fps": 60, "scale": 1.0, "mouse": true, "humor": true, "startup": false, "lowPower": false, "autoBattery": true, "lang": "auto" })
}

impl Settings {
    pub fn load(modes: &[&str]) -> Settings {
        let saved: Value = fs::read_to_string(dir().join("settings.json")).ok().and_then(|t| serde_json::from_str(t.trim_start_matches('\u{feff}')).ok()).unwrap_or(json!({}));
        let mut v = defaults().as_object().unwrap().clone();
        for (k, x) in saved.as_object().cloned().unwrap_or_default() {
            // a value of the wrong type (hand-edited file) keeps the default
            if v.get(&k).is_none_or(|d| std::mem::discriminant(d) == std::mem::discriminant(&x)) { v.insert(k, x); }
        }
        let ver = saved.get("ver").and_then(Value::as_f64).unwrap_or(0.);
        if ver < 2. { v.insert("fps".into(), json!(60)); }
        // 75% was the default up to 3.0 and got saved with everything else: go along to the new default, keep any other choice
        if ver < 3. && v["scale"].as_f64() == Some(0.75) { v.insert("scale".into(), json!(1.0)); }
        v.insert("ver".into(), json!(3));
        let mut s = Settings { v, over: Map::new() };
        if !modes.contains(&s.text("mode").as_str()) { s.v.insert("mode".into(), json!("aquarium")); }
        if s.text("lang") == "sh" { s.v.insert("lang".into(), json!("sr")); } // its name in the first 3.1
        if !crate::lang::known(&s.text("lang")) { s.v.insert("lang".into(), json!("auto")); }
        let favs: Vec<Value> = s.get("favorites").as_array().unwrap().iter().filter(|f| f.as_str().is_some_and(|f| modes.contains(&f))).cloned().collect();
        s.v.insert("favorites".into(), Value::Array(favs));
        if ![15., 20., 30., 60., 120.].contains(&s.num("fps")) { s.v.insert("fps".into(), json!(60)); }
        let k = s.num("scale").clamp(0.4, 1.);
        s.v.insert("scale".into(), json!(k));
        s
    }
    pub fn get(&self, k: &str) -> &Value { self.over.get(k).or_else(|| self.v.get(k)).unwrap_or(&Value::Null) }
    pub fn flag(&self, k: &str) -> bool { self.get(k).as_bool().unwrap_or(false) }
    pub fn num(&self, k: &str) -> f64 { self.get(k).as_f64().unwrap_or(0.) }
    pub fn text(&self, k: &str) -> String { self.get(k).as_str().unwrap_or("").to_string() }
    pub fn all(&self) -> Value { let mut m = self.v.clone(); for (k, v) in &self.over { m.insert(k.clone(), v.clone()); } Value::Object(m) }
    pub fn set(&mut self, k: &str, v: Value) { self.over.remove(k); self.v.insert(k.into(), v); }
    pub fn session(&mut self, k: &str, v: Value) { self.over.insert(k.into(), v); }
    pub fn set_monitor_mode(&mut self, mon: &str, mode: &str) {
        let mut m = self.get("monitorModes").as_object().cloned().unwrap_or_default();
        m.insert(mon.into(), json!(mode));
        self.set("monitorModes", Value::Object(m));
    }
    pub fn save(&self) {
        // write beside, then swap: a crash or power cut never leaves half a file
        let (tmp, real) = (dir().join("settings.json.tmp"), dir().join("settings.json"));
        if fs::write(&tmp, serde_json::to_string_pretty(&self.v).unwrap()).is_ok() { fs::rename(tmp, real).ok(); }
    }
}

/// Installed from the Microsoft Store (MSIX)?
pub fn packaged() -> bool {
    let mut n = 0u32;
    let r = unsafe { windows::Win32::Storage::Packaging::Appx::GetCurrentPackageFullName(&mut n, None) };
    r != windows::Win32::Foundation::APPMODEL_ERROR_NO_PACKAGE
}

/// "Start with Windows" for the Store version: Windows ignores a packaged app's Run entry, the package has a startup task instead
/// (TaskId in tools/msix.js). `done` gets what Windows really does: a task the user switched off in Task Manager or Windows
/// Settings can only be switched on there, so `clicked` opens that page.
pub fn store_startup(on: bool, clicked: bool, done: impl FnOnce(bool) + Send + 'static) {
    use windows::ApplicationModel::{StartupTask, StartupTaskState as S};
    std::thread::spawn(move || {
        let run = || -> windows::core::Result<bool> {
            let t = StartupTask::GetAsync(&HSTRING::from("SabljaStartup"))?.join()?;
            let mut s = t.State()?;
            if on && s == S::Disabled { s = t.RequestEnableAsync()?.join()?; }
            if !on && clicked && s == S::Enabled { t.Disable()?; s = t.State()?; }
            if on && clicked && s == S::DisabledByUser {
                unsafe { windows::Win32::UI::Shell::ShellExecuteW(None, w!("open"), w!("ms-settings:startupapps"), None, None, windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL); }
            }
            crate::log(&format!("start with Windows: wanted {on}, Windows says {}", s.0));
            Ok(s == S::Enabled || s == S::EnabledByPolicy)
        };
        match run() { Ok(v) => done(v), Err(e) => crate::log(&format!("start with Windows: {e}")) }
    });
}

/// The per-user "start with Windows" entry. Builds inside a target\ folder never register themselves.
/// Same entry name as the Electron version, so its setting (and a choice made in Task Manager) carries over.
const RUN_NAME: windows::core::PCWSTR = w!("com.sablja.alivewallpaper");
pub fn run_at_login(on: bool) {
    let Ok(exe) = std::env::current_exe() else { return };
    if exe.components().any(|c| c.as_os_str() == "target") || crate::arg("profile").is_some() { return; }
    unsafe {
        let mut k = HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run"), None, KEY_SET_VALUE, &mut k).is_err() { return; }
        let _ = RegDeleteValueW(k, w!("Sablja Alive Wallpaper")); // the name in the first test builds
        if on {
            let t: Vec<u8> = HSTRING::from(format!("\"{}\"", exe.display())).iter().chain([0u16].iter()).flat_map(|c| c.to_le_bytes()).collect();
            let _ = RegSetValueExW(k, RUN_NAME, None, REG_SZ, Some(&t));
        } else { let _ = RegDeleteValueW(k, RUN_NAME); }
        let _ = RegCloseKey(k);
    }
}

/// `--perf` / `--selftest`: CPU (100% = one core) and memory every 5 seconds.
pub fn log_metrics() {
    static LAST: Mutex<Option<(Instant, u64)>> = Mutex::new(None);
    unsafe {
        let p = GetCurrentProcess();
        let mut t = [FILETIME::default(); 4];
        let [a, b, k, u] = &mut t;
        if GetProcessTimes(p, a, b, k, u).is_err() { return; }
        let n = |f: &FILETIME| (f.dwHighDateTime as u64) << 32 | f.dwLowDateTime as u64;
        let cpu = n(&t[2]) + n(&t[3]);
        let mut m = PROCESS_MEMORY_COUNTERS_EX::default();
        let _ = GetProcessMemoryInfo(p, &mut m as *mut _ as *mut PROCESS_MEMORY_COUNTERS, size_of::<PROCESS_MEMORY_COUNTERS_EX>() as u32);
        let mut l = LAST.lock().unwrap();
        if let Some((at, c)) = *l { crate::log(&format!("metrics cpu% {:.1} privateMB {} workingMB {}", (cpu - c) as f64 / 1e5 / at.elapsed().as_secs_f64(), m.PrivateUsage >> 20, m.WorkingSetSize >> 20)); }
        *l = Some((Instant::now(), cpu));
    }
}

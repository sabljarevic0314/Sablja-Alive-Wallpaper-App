//! The app around the wallpapers (port of src/main.js): settings, tray, hotkeys, pausing, polling and monitor changes.
use crate::{arg, desktop::{self, Icon, Monitor}, flag, gfx::Gpu, lang, log, settings::Settings, ui, wall::{Msg, Wall}};
use serde_json::{json, Value};
use std::{
    cell::RefCell,
    sync::{atomic::{AtomicBool, AtomicIsize, AtomicU32, Ordering::Relaxed}, Arc, Mutex},
    time::{Duration, Instant},
};
use windows::{
    core::{w, HSTRING, PCWSTR},
    Win32::{
        Foundation::*,
        System::{LibraryLoader::GetModuleHandleW, Power::*, RemoteDesktop::*, SystemServices::GUID_CONSOLE_DISPLAY_STATE, Threading::{CreateMutexW, GetCurrentProcess, ProcessPowerThrottling, SetProcessInformation, PROCESS_POWER_THROTTLING_CURRENT_VERSION, PROCESS_POWER_THROTTLING_EXECUTION_SPEED, PROCESS_POWER_THROTTLING_STATE}},
        UI::{HiDpi::*, Input::KeyboardAndMouse::*, Shell::*, WindowsAndMessaging::*},
    },
};

const KOFI: &str = "https://ko-fi.com/sabljarevic";
const MAIN_CLASS: PCWSTR = w!("SabljaAliveWallpaperMain");
pub const WM_TRAY: u32 = WM_APP + 1;
pub const WM_REBUILD: u32 = WM_APP + 2; // wparam: delay in ms
pub const WM_OPEN: u32 = WM_APP + 3; // a second start of the app: show the settings
pub const WM_STARTUP: u32 = WM_APP + 5; // Store version: wparam says whether Windows starts the app
pub const WM_LOST: u32 = WM_APP + 4; // a wallpaper thread stopped (graphics driver restarted...)
const T_REBUILD: usize = 1;
const T_ROTATE: usize = 2;
const T_QUIT: usize = 3;
const T_METRICS: usize = 4;

#[derive(Clone)]
pub struct Mode { pub id: String, pub emoji: String, pub name: String }

/// What the polling threads and the window procedure share.
pub struct Shared {
    pub settings: Mutex<Settings>,
    pub walls: Mutex<Vec<Wall>>,
    icons: Mutex<Vec<Icon>>,
    pub modes: Vec<Mode>,
    pub modes_json: Value,
    battery: AtomicBool,
    locked: AtomicBool,
    asleep: AtomicBool,
    all_paused: AtomicBool,
    fresh_icons: AtomicBool,
    icon_rush: AtomicU32,
    main: AtomicIsize,
}
thread_local! { static APP: RefCell<Option<Main>> = const { RefCell::new(None) }; }
struct Main { sh: Arc<Shared>, gpu: Option<Gpu>, icon: HICON, taskbar: u32, lost: u32, lost_at: Instant, seen: Vec<Monitor> }

fn hwnd(v: &AtomicIsize) -> HWND { HWND(v.load(Relaxed) as *mut _) }

impl Shared {
    fn mode_ok(&self, id: &str) -> bool { self.modes.iter().any(|m| m.id == id) }
    fn mode_for(&self, s: &Settings, mon: &str) -> String {
        if s.flag("perMonitor") { if let Some(m) = s.get("monitorModes").get(mon).and_then(Value::as_str) { if self.mode_ok(m) { return m.into(); } } }
        s.text("mode")
    }
    /// What a wallpaper really runs with: low power and battery saver lower the frame rate and resolution.
    fn effective(&self, s: &Settings, mon: &str) -> Value {
        let (mut fps, mut scale) = (s.num("fps"), s.num("scale"));
        if s.flag("autoBattery") && self.battery.load(Relaxed) { fps = fps.min(30.); scale = scale.min(0.6); }
        if s.flag("lowPower") { fps = fps.min(15.); scale = scale.min(0.5); }
        let mut v = s.all();
        v["mode"] = json!(self.mode_for(s, mon)); v["fps"] = json!(fps); v["scale"] = json!(scale);
        v["lang"] = json!(lang::id()); v["names"] = lang::names();
        v
    }
    fn push_settings(&self) {
        let s = self.settings.lock().unwrap();
        for w in self.walls.lock().unwrap().iter() { w.page("settings", self.effective(&s, &w.mon.id).to_string()); }
        ui::send("settings", &s.all());
    }
    pub fn big_event(&self) { for w in self.walls.lock().unwrap().iter() { w.page("big-event", String::new()); } }
    pub fn set_mode(&self, id: &str, mon: Option<&str>) {
        if !self.mode_ok(id) { return; }
        {
            let mut s = self.settings.lock().unwrap();
            match mon { Some(m) if s.flag("perMonitor") => s.set_monitor_mode(m, id), _ => s.set("mode", json!(id)) }
            s.save();
        }
        self.push_settings();
    }
    pub fn step_mode(&self, d: i64) {
        {
            let mut s = self.settings.lock().unwrap();
            let favs: Vec<String> = s.get("favorites").as_array().map(|a| a.iter().filter_map(|v| v.as_str().map(String::from)).collect()).unwrap_or_default();
            let pool: Vec<String> = self.modes.iter().map(|m| m.id.clone()).filter(|m| !s.flag("rotateFavoritesOnly") || favs.is_empty() || favs.contains(m)).collect();
            let step = |cur: &str| match pool.iter().position(|m| m == cur) { Some(i) => pool[(i as i64 + d).rem_euclid(pool.len() as i64) as usize].clone(), None => pool[0].clone() };
            let ids: Vec<String> = self.walls.lock().unwrap().iter().map(|w| w.mon.id.clone()).collect();
            let next: Vec<(String, String)> = ids.into_iter().map(|m| { let n = step(&self.mode_for(&s, &m)); (m, n) }).collect();
            let mode = step(&s.text("mode"));
            s.set("mode", json!(mode));
            if s.flag("perMonitor") { for (m, n) in next { s.set_monitor_mode(&m, &n); } }
            s.save();
        }
        self.push_settings();
    }
    /// What the settings page shows besides the settings themselves.
    pub fn page_text(&self) -> Value { let mut v = lang::page(&self.modes_json); v["displays"] = self.displays(); v }
    pub fn update(&self, patch: &Value) {
        {
            let mut s = self.settings.lock().unwrap();
            if let Some(o) = patch.as_object() { for (k, v) in o { s.set(k, v.clone()); } }
            s.save();
            if patch.get("startup").is_some() { self.startup(s.flag("startup"), true); }
            if patch.get("lang").is_some() { lang::set(&s.text("lang")); }
        }
        if patch.get("lang").is_some() { ui::send("text", &self.page_text()); }
        self.recompute_pause();
        self.push_settings();
        rotation(self);
    }
    fn startup(&self, on: bool, clicked: bool) {
        if !crate::settings::packaged() { if clicked { crate::settings::run_at_login(on); } return; }
        let main = self.main.load(Relaxed);
        crate::settings::store_startup(on, clicked, move |v| unsafe { let _ = PostMessageW(Some(HWND(main as *mut _)), WM_STARTUP, WPARAM(v as usize), LPARAM(0)); });
    }
    fn recompute_pause(&self) {
        let off = self.locked.load(Relaxed) || self.asleep.load(Relaxed) || self.settings.lock().unwrap().flag("userPaused");
        let keep = flag("nopause");
        let mut walls = self.walls.lock().unwrap();
        let mut all = !walls.is_empty();
        for w in walls.iter_mut() {
            let p = off || (w.covered && !keep);
            if p != w.paused { w.paused = p; let _ = w.tx.send(Msg::Paused(p)); if !p { self.fresh_icons.store(true, Relaxed); } }
            all &= p;
        }
        self.all_paused.store(all, Relaxed);
    }
    pub fn displays(&self) -> Value {
        Value::Array(self.walls.lock().unwrap().iter().enumerate().map(|(i, w)| json!({ "id": w.mon.id, "primary": w.mon.primary,
            "label": format!("{} ({}×{}){}", lang::tr("monitor").replace("{n}", &(i + 1).to_string()), (w.mon.width() as f64 / w.mon.scale).round(), (w.mon.height() as f64 / w.mon.scale).round(), if w.mon.primary { format!(" · {}", lang::tr("main")) } else { String::new() }) })).collect())
    }
}

// ------------------------------------------------------------------ polling threads
fn icons_for(icons: &[Icon], m: &Monitor) -> String {
    let k = m.scale;
    Value::Array(icons.iter().filter(|i| { let (x, y) = (i.x + i.w / 2, i.y + i.h / 2); x >= m.rect.left && y >= m.rect.top && x < m.rect.right && y < m.rect.bottom })
        .map(|i| json!({ "name": i.name, "x": (i.x - m.rect.left) as f64 / k, "y": (i.y - m.rect.top) as f64 / k, "w": i.w as f64 / k, "h": i.h as f64 / k })).collect()).to_string()
}

/// Icons (every 1 s, up to 4 s while nothing changes) and covered monitors (every second).
fn watch(sh: Arc<Shared>) {
    let (mut next_icons, mut next_cover) = (Instant::now() + Duration::from_millis(300), Instant::now() + Duration::from_millis(800));
    let mut same = 0u64;
    loop {
        let now = Instant::now();
        if sh.fresh_icons.load(Relaxed) && !sh.all_paused.load(Relaxed) { next_icons = now; }
        // three quick looks after the mouse was let go
        if sh.icon_rush.load(Relaxed) > 0 { sh.icon_rush.fetch_sub(1, Relaxed); next_icons = now; same = 0; std::thread::sleep(Duration::from_millis(70)); }
        if now >= next_icons {
            let mut wait = 2000;
            if !sh.all_paused.load(Relaxed) {
                if let Some(list) = desktop::read_icons() {
                    let mut last = sh.icons.lock().unwrap();
                    let fresh = sh.fresh_icons.swap(false, Relaxed);
                    if *last != list || fresh {
                        if *last != list { log(&format!("icons {}", list.len())); }
                        *last = list; same = 0;
                        for w in sh.walls.lock().unwrap().iter() { w.page("icons", icons_for(&last, &w.mon)); }
                    } else { same += 1; }
                }
                wait = (1000 + same / 4 * 1000).min(4000);
            }
            next_icons = Instant::now() + Duration::from_millis(wait);
        }
        if now >= next_cover {
            let rects: Vec<RECT> = sh.walls.lock().unwrap().iter().map(|w| w.mon.rect).collect();
            let c = desktop::covered(&rects);
            let mut dead = false;
            { let mut ws = sh.walls.lock().unwrap(); if ws.len() == c.len() { for (w, c) in ws.iter_mut().zip(c) { w.covered = c; dead |= !unsafe { IsWindow(Some(HWND(w.hwnd as *mut _))) }.as_bool(); } } }
            sh.recompute_pause();
            // Explorer restarted and took our windows with it
            if dead { unsafe { let _ = PostMessageW(Some(hwnd(&sh.main)), WM_REBUILD, WPARAM(1500), LPARAM(0)); } }
            next_cover = Instant::now() + Duration::from_millis(if sh.all_paused.load(Relaxed) { 1500 } else { 1000 });
        }
        std::thread::sleep(next_icons.min(next_cover).saturating_duration_since(Instant::now()).clamp(Duration::from_millis(50), Duration::from_millis(500)));
    }
}

/// Cursor and clicks; only while a wallpaper is running.
fn mouse(sh: Arc<Shared>) {
    let (mut was_over, mut was_down) = (false, false);
    loop {
        let (on, fps) = { let s = sh.settings.lock().unwrap(); (s.flag("mouse"), s.num("fps").min(if s.flag("lowPower") { 15. } else { 120. })) };
        let mut wait = if fps >= 60. { 8 } else if fps >= 30. { 25 } else { 50 };
        if !on || sh.all_paused.load(Relaxed) { wait = 400; }
        else {
            let c = desktop::cursor();
            let over = desktop::over_desktop(c);
            let down = over && desktop::left_down();
            let click = down && !was_down;
            if was_down && !down { sh.icon_rush.store(3, Relaxed); } // let go over the desktop: an icon may just have been moved
            was_down = down;
            if !over && !was_over { wait = 100; }
            for w in sh.walls.lock().unwrap().iter_mut() {
                let (r, k) = (w.mon.rect, w.mon.scale);
                let hit = c.x >= r.left && c.y >= r.top && c.x < r.right && c.y < r.bottom;
                let inside = hit && over;
                let m = json!({ "x": ((c.x - r.left) as f64 / k).round(), "y": ((c.y - r.top) as f64 / k).round(), "inside": inside, "down": down && hit, "click": click && hit }).to_string();
                if m == w.last_input { continue; }
                if inside || w.mouse_inside { w.page("input", m.clone()); }
                w.last_input = m;
                w.mouse_inside = inside;
            }
            was_over = over;
        }
        std::thread::sleep(Duration::from_millis(wait));
    }
}

// ------------------------------------------------------------------ wallpaper windows
fn rebuild() {
    let Some((sh, gpu)) = APP.with_borrow_mut(|a| {
        let a = a.as_mut()?;
        if a.gpu.is_none() { a.gpu = Gpu::new().map_err(|e| log(&format!("no Direct3D 12 graphics: {e}"))).ok(); if let Some(g) = &a.gpu { log(&format!("graphics: {}", g.name)); } }
        a.seen = desktop::monitors();
        Some((a.sh.clone(), a.gpu.clone()?))
    }) else { return };
    let old = std::mem::take(&mut *sh.walls.lock().unwrap());
    close_walls(old);
    let mut new = vec![];
    for m in desktop::monitors() {
        if flag("primary-only") && !m.primary { continue; }
        unsafe {
            let r = m.rect;
            let inst = GetModuleHandleW(None).unwrap_or_default();
            let win = CreateWindowExW(WS_EX_NOREDIRECTIONBITMAP | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE, desktop::WALL_CLASS, w!("Sablja Alive Wallpaper"), WS_POPUP, r.left, r.top, m.width(), m.height(), None, None, Some(inst.into()), None);
            let win = match win { Ok(w) => w, Err(e) => { log(&format!("window: {e}")); continue; } };
            if flag("windowed") { let _ = ShowWindow(win, SW_SHOWNOACTIVATE); }
            else { match desktop::attach(win, r) { Ok(l) => log(&format!("attach monitor {} {}x{} at {},{} scale {} ({l})", m.id, m.width(), m.height(), r.left, r.top, m.scale)), Err(e) => log(&format!("attach failed: {e}")) } }
            let settings = { let s = sh.settings.lock().unwrap(); sh.effective(&s, &m.id) };
            let search = format!("{}{}", if flag("perf") || arg("selftest").is_some() { "?perf=1" } else { "?" }, arg("event").map(|e| format!("&event={e}")).unwrap_or_default());
            let main = sh.main.load(Relaxed);
            new.push(Wall::start(gpu.clone(), m, win, settings, search, move || { let _ = PostMessageW(Some(HWND(main as *mut _)), WM_LOST, WPARAM(0), LPARAM(0)); }));
        }
    }
    // icons go along with the start, so the landscape is built once and not again a moment later
    if let Some(list) = desktop::read_icons() {
        for w in &new { w.page("icons", icons_for(&list, &w.mon)); }
        log(&format!("icons {}", list.len()));
        *sh.icons.lock().unwrap() = list;
        sh.fresh_icons.store(false, Relaxed);
    } else { sh.fresh_icons.store(true, Relaxed); }
    *sh.walls.lock().unwrap() = new;
    sh.recompute_pause();
}
fn close_walls(mut walls: Vec<Wall>) {
    for w in &walls { w.stop(); }
    for w in walls.iter_mut() { w.join(); unsafe { let _ = DestroyWindow(HWND(w.hwnd as *mut _)); } }
}
fn later(ms: u32) { let h = APP.with_borrow(|a| a.as_ref().map(|a| hwnd(&a.sh.main))); if let Some(h) = h { unsafe { SetTimer(Some(h), T_REBUILD, ms, None); } } }
fn rotation(sh: &Shared) {
    let s = sh.settings.lock().unwrap();
    unsafe {
        let h = hwnd(&sh.main);
        let _ = KillTimer(Some(h), T_ROTATE);
        // test runs: every world for a few seconds
        if let Some(n) = arg("rotate").and_then(|v| v.parse::<u32>().ok()) { SetTimer(Some(h), T_ROTATE, n * 1000, None); }
        else if s.flag("autoRotate") { SetTimer(Some(h), T_ROTATE, (s.num("rotateMinutes").max(1.) * 60000.) as u32, None); }
    }
}

// ------------------------------------------------------------------ tray
fn tray(sh: &Shared, icon: HICON, add: bool) {
    let mut d = NOTIFYICONDATAW { cbSize: size_of::<NOTIFYICONDATAW>() as u32, hWnd: hwnd(&sh.main), uID: 1, uFlags: NIF_MESSAGE | NIF_ICON | NIF_TIP, uCallbackMessage: WM_TRAY, hIcon: icon, ..Default::default() };
    for (i, c) in "Sablja Alive Wallpaper".encode_utf16().enumerate() { d.szTip[i] = c; }
    unsafe { let _ = Shell_NotifyIconW(if add { NIM_ADD } else { NIM_DELETE }, &d); }
}
fn tray_menu(sh: &Arc<Shared>) {
    let h = hwnd(&sh.main);
    let s = sh.settings.lock().unwrap().all();
    let on = |k: &str| s[k].as_bool().unwrap_or(false);
    let pick = unsafe {
        let Ok(m) = CreatePopupMenu() else { return };
        let item = |id: usize, t: &str, fl: MENU_ITEM_FLAGS| { let _ = AppendMenuW(m, fl, id, &HSTRING::from(t)); };
        let line = || { let _ = AppendMenuW(m, MF_SEPARATOR, 0, None); };
        let tick = |c: bool| if c { MF_STRING | MF_CHECKED } else { MF_STRING };
        let t = lang::tr;
        let keys = |k: &str, a: &str| format!("{}  ({}+{}+{a})", t(k), t("ctrl"), t("alt"));
        item(1, &format!("☕  {}", t("tKofi")), MF_STRING); line();
        for (i, q) in sh.modes.iter().enumerate() { item(100 + i, &format!("{}  {}", q.emoji, lang::world_name(&q.id, &q.name)), MF_STRING); }
        if let Some(i) = sh.modes.iter().position(|q| s["mode"] == q.id.as_str()) { let _ = CheckMenuRadioItem(m, 100, 99 + sh.modes.len() as u32, 100 + i as u32, MF_BYCOMMAND.0); }
        line();
        item(2, &format!("✨  {}", keys("tEvent", "↑")), MF_STRING);
        item(3, &keys("tNext", "→"), MF_STRING);
        item(4, t("tPause"), tick(on("userPaused")));
        item(5, t("low"), tick(on("lowPower")));
        item(6, t("auto"), tick(on("autoRotate")));
        item(7, t("mouse"), tick(on("mouse")));
        item(8, t("tSettings"), MF_STRING); line();
        item(9, t("tQuit"), MF_STRING);
        let p = desktop::cursor();
        let _ = SetForegroundWindow(h); // otherwise the menu stays open when clicking elsewhere
        let r = TrackPopupMenu(m, TPM_RETURNCMD | TPM_RIGHTBUTTON | TPM_NONOTIFY, p.x, p.y, None, h, None);
        let _ = DestroyMenu(m);
        r.0 as usize
    };
    let flip = |k: &str| sh.update(&json!({ k: !on(k) }));
    match pick {
        1 => open_kofi(),
        2 => sh.big_event(),
        3 => sh.step_mode(1),
        4 => flip("userPaused"),
        5 => flip("lowPower"),
        6 => flip("autoRotate"),
        7 => flip("mouse"),
        8 => ui::open(sh.clone()),
        9 => quit(sh),
        n if n >= 100 => sh.set_mode(&sh.modes[n - 100].id.clone(), None),
        _ => {}
    }
}
pub fn open_kofi() { unsafe { ShellExecuteW(None, w!("open"), &HSTRING::from(KOFI), None, None, SW_SHOWNORMAL); } } // fixed URL only
fn quit(sh: &Shared) { unsafe { let _ = DestroyWindow(hwnd(&sh.main)); } }

/// Windows runs programs without a window in front on slow cores and low clocks. Plugged in, the animation is worth full speed;
/// on battery Windows decides.
fn full_speed(on: bool) {
    let s = PROCESS_POWER_THROTTLING_STATE { Version: PROCESS_POWER_THROTTLING_CURRENT_VERSION, ControlMask: if on { PROCESS_POWER_THROTTLING_EXECUTION_SPEED } else { 0 }, StateMask: 0 };
    unsafe { let _ = SetProcessInformation(GetCurrentProcess(), ProcessPowerThrottling, &s as *const _ as _, size_of_val(&s) as u32); }
}
fn on_battery() -> bool { let mut p = SYSTEM_POWER_STATUS::default(); unsafe { GetSystemPowerStatus(&mut p) }.is_ok() && p.ACLineStatus == 0 }

// ------------------------------------------------------------------ main window
unsafe extern "system" fn proc_main(h: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    let Some((sh, taskbar, icon)) = APP.try_with(|a| a.try_borrow().ok().and_then(|a| a.as_ref().map(|a| (a.sh.clone(), a.taskbar, a.icon)))).ok().flatten() else { return unsafe { DefWindowProcW(h, msg, wp, lp) } };
    match msg {
        WM_TRAY => match lp.0 as u32 { WM_LBUTTONUP => ui::open(sh), WM_RBUTTONUP => tray_menu(&sh), _ => {} },
        WM_OPEN => ui::open(sh),
        WM_STARTUP => { // the checkbox shows what Windows really does
            let v = wp.0 != 0;
            { let mut s = sh.settings.lock().unwrap(); if s.flag("startup") == v { return LRESULT(0); } s.set("startup", json!(v)); s.save(); }
            sh.push_settings();
        }
        WM_HOTKEY => match wp.0 { 1 => sh.step_mode(1), 2 => sh.step_mode(-1), 3 => sh.big_event(), _ => {} },
        WM_REBUILD => later(wp.0 as u32),
        WM_LOST => {
            // the graphics device is gone (driver update, sleep): start over with a new one, slower each time if it keeps failing
            let n = APP.with_borrow_mut(|a| { let a = a.as_mut().unwrap(); if a.lost_at.elapsed() > Duration::from_secs(120) { a.lost = 0; } a.lost += 1; a.lost_at = Instant::now(); a.gpu = None; a.lost });
            if n <= 8 { later(1000 * n * n); } else { log("graphics keep failing: giving up"); }
        }
        WM_TIMER => match wp.0 {
            T_REBUILD => { unsafe { let _ = KillTimer(Some(h), T_REBUILD); } rebuild(); }
            T_ROTATE => { if !sh.all_paused.load(Relaxed) { sh.step_mode(1); } }
            T_METRICS => crate::settings::log_metrics(),
            T_QUIT => quit(&sh),
            _ => {}
        },
        WM_DISPLAYCHANGE => later(700),
        WM_SETTINGCHANGE => { if APP.with_borrow(|a| a.as_ref().is_some_and(|a| a.seen != desktop::monitors())) { later(700); } } // taskbar moved or resized
        WM_WTSSESSION_CHANGE => match wp.0 as u32 {
            WTS_SESSION_LOCK => { sh.locked.store(true, Relaxed); sh.recompute_pause(); }
            WTS_SESSION_UNLOCK => { sh.locked.store(false, Relaxed); sh.recompute_pause(); }
            _ => {}
        },
        WM_POWERBROADCAST => match wp.0 as u32 {
            PBT_APMSUSPEND => { sh.asleep.store(true, Relaxed); sh.recompute_pause(); }
            PBT_APMRESUMEAUTOMATIC | PBT_APMRESUMESUSPEND => { sh.asleep.store(false, Relaxed); sh.recompute_pause(); }
            PBT_APMPOWERSTATUSCHANGE => { let b = on_battery(); full_speed(!b); if sh.battery.swap(b, Relaxed) != b { sh.push_settings(); } }
            PBT_POWERSETTINGCHANGE => {
                // the screens were switched off (or back on) by Windows
                let p = unsafe { &*(lp.0 as *const POWERBROADCAST_SETTING) };
                if p.PowerSetting == GUID_CONSOLE_DISPLAY_STATE { sh.asleep.store(p.Data[0] == 0, Relaxed); sh.recompute_pause(); }
            }
            _ => {}
        },
        WM_CLOSE => quit(&sh),
        WM_ENDSESSION => if wp.0 != 0 {
            sh.settings.lock().unwrap().save();
            if lp.0 & 1 != 0 { quit(&sh); } // ENDSESSION_CLOSEAPP: an installer wants to replace the files
        },
        WM_DESTROY => {
            tray(&sh, icon, false);
            ui::close();
            let w = std::mem::take(&mut *sh.walls.lock().unwrap());
            close_walls(w);
            unsafe { PostQuitMessage(0); }
        }
        m if m == taskbar && taskbar != 0 => { tray(&sh, icon, true); later(1500); } // Explorer restarted
        _ => return unsafe { DefWindowProcW(h, msg, wp, lp) },
    }
    LRESULT(0)
}
unsafe extern "system" fn proc_wall(h: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    match msg { WM_ERASEBKGND => LRESULT(1), WM_MOUSEACTIVATE => LRESULT(MA_NOACTIVATE as isize), _ => unsafe { DefWindowProcW(h, msg, wp, lp) } }
}

pub fn run() -> i32 {
    unsafe {
        let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        if flag("quit") { // for the uninstaller: close the running app and wait until it is gone
            for i in 0..100 {
                let Ok(h) = FindWindowW(MAIN_CLASS, None) else { break };
                if i == 0 { let _ = PostMessageW(Some(h), WM_CLOSE, WPARAM(0), LPARAM(0)); }
                std::thread::sleep(std::time::Duration::from_millis(100));
            }
            std::thread::sleep(std::time::Duration::from_millis(1000)); // the window goes first, the process a moment later
            return 0;
        }
        let _m = CreateMutexW(None, false, w!("Local\\SabljaAliveWallpaper"));
        if GetLastError() == ERROR_ALREADY_EXISTS {
            if let Ok(h) = FindWindowW(MAIN_CLASS, None) { let _ = PostMessageW(Some(h), WM_OPEN, WPARAM(0), LPARAM(0)); }
            return 0;
        }
        let list: Value = serde_json::from_str(&crate::js::json_of(include_str!("../../src/modes-meta.js"))).unwrap_or(json!([]));
        let t = |v: &Value, k: &str| v[k].as_str().unwrap_or("").to_string();
        let modes: Vec<Mode> = list.as_array().unwrap().iter().map(|m| Mode { id: t(m, "id"), emoji: t(m, "emoji"), name: t(m, "name") }).collect();
        let mut s = Settings::load(&modes.iter().map(|m| m.id.as_str()).collect::<Vec<_>>());
        // command line switches for tests: this run only, never saved
        if let Some(m) = arg("mode").filter(|m| modes.iter().any(|q| &q.id == m)) { s.session("mode", json!(m)); s.session("perMonitor", json!(false)); }
        if let Some(v) = arg("fps").and_then(|v| v.parse::<f64>().ok()) { s.session("fps", json!(v)); }
        if let Some(v) = arg("scale").and_then(|v| v.parse::<f64>().ok()) { s.session("scale", json!(v)); }
        if let Some(l) = arg("lang").filter(|l| lang::known(l)) { s.session("lang", json!(l)); }
        lang::set(&s.text("lang"));
        log(&format!("start native {} mode {} language {} v8 {}", env!("CARGO_PKG_VERSION"), s.text("mode"), lang::id(), v8::V8::get_version()));

        let inst: HINSTANCE = GetModuleHandleW(None).unwrap_or_default().into();
        let icon = LoadImageW(Some(inst), PCWSTR(1 as _), IMAGE_ICON, GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_DEFAULTCOLOR).map(|h| HICON(h.0)).unwrap_or_default();
        RegisterClassW(&WNDCLASSW { lpfnWndProc: Some(proc_main), hInstance: inst, lpszClassName: MAIN_CLASS, ..Default::default() });
        RegisterClassW(&WNDCLASSW { lpfnWndProc: Some(proc_wall), hInstance: inst, lpszClassName: desktop::WALL_CLASS, hCursor: LoadCursorW(None, IDC_ARROW).unwrap_or_default(), ..Default::default() });
        let Ok(main) = CreateWindowExW(WS_EX_TOOLWINDOW, MAIN_CLASS, w!("Sablja Alive Wallpaper"), WS_POPUP, 0, 0, 0, 0, None, None, Some(inst), None) else { return 1 };
        let sh = Arc::new(Shared {
            settings: Mutex::new(s), walls: Mutex::new(vec![]), icons: Mutex::new(vec![]), modes, modes_json: list, battery: AtomicBool::new(on_battery()), locked: AtomicBool::new(false), asleep: AtomicBool::new(false),
            all_paused: AtomicBool::new(false), fresh_icons: AtomicBool::new(true), icon_rush: AtomicU32::new(0), main: AtomicIsize::new(main.0 as isize),
        });
        full_speed(!on_battery());
        let taskbar = RegisterWindowMessageW(w!("TaskbarCreated"));
        APP.set(Some(Main { sh: sh.clone(), gpu: None, icon, taskbar, lost: 0, lost_at: Instant::now(), seen: vec![] }));
        tray(&sh, icon, true);
        rebuild();
        rotation(&sh);
        let on = sh.settings.lock().unwrap().flag("startup");
        sh.startup(on, false);
        for (id, key) in [(1, VK_RIGHT), (2, VK_LEFT), (3, VK_UP)] {
            if RegisterHotKey(Some(main), id, MOD_CONTROL | MOD_ALT | MOD_NOREPEAT, key.0 as u32).is_err() { log("a Ctrl+Alt+arrow hotkey is taken by another program"); }
        }
        let _ = WTSRegisterSessionNotification(main, NOTIFY_FOR_THIS_SESSION);
        let _ = RegisterPowerSettingNotification(HANDLE(main.0), &GUID_CONSOLE_DISPLAY_STATE, DEVICE_NOTIFY_WINDOW_HANDLE);
        for f in [watch as fn(Arc<Shared>), mouse] { let s = sh.clone(); std::thread::spawn(move || f(s)); }
        if let Some(n) = arg("selftest").and_then(|v| v.parse::<u32>().ok()) { SetTimer(Some(main), T_QUIT, n * 1000, None); }
        if flag("perf") || arg("selftest").is_some() { SetTimer(Some(main), T_METRICS, 5000, None); }
        if flag("settings") { ui::open(sh.clone()); }
        let mut m = MSG::default();
        while GetMessageW(&mut m, None, 0, 0).as_bool() { let _ = TranslateMessage(&m); DispatchMessageW(&m); }
    }
    0
}

//! Settings window: the page src/renderer/settings.html in WebView2 (part of Windows 11). It only exists while it is open,
//! so its browser processes and memory are gone again after closing. All files it shows are packed into the exe.
use crate::app::{open_kofi, Shared};
use serde_json::{json, Value};
use std::{cell::RefCell, sync::Arc};
use webview2_com::{Microsoft::Web::WebView2::Win32::*, *};
use windows::{
    core::{w, PCWSTR},
    Win32::{
        Foundation::*,
        Graphics::{Dwm::*, Gdi::*},
        System::LibraryLoader::GetModuleHandleW,
        UI::{HiDpi::*, WindowsAndMessaging::*},
    },
};
// webview2-com is built on an older `windows` crate: its types are only used at this border
use windows_wv::{core as wc, Win32::{Foundation as wf, System::Com as wcom, UI::Shell::SHCreateMemStream}};

include!(concat!(env!("OUT_DIR"), "/assets.rs"));
const SITE: &str = "https://sablja.example/";
const PAGE: &str = "https://sablja.example/src/renderer/settings.html";

const BRIDGE: &str = r#"(() => {
  const on = {}, wait = [], send = (m, ...a) => chrome.webview.postMessage(JSON.stringify({ m, a }));
  chrome.webview.addEventListener('message', (e) => { const { ch, v } = e.data; if (ch === 'init') wait.splice(0).forEach((f) => f(v)); else if (on[ch]) on[ch](v); });
  window.wp = {
    getInit: () => new Promise((r) => { wait.push(r); send('init'); }),
    onSettings: (f) => { on.settings = f; }, onIcons() {}, onInput() {}, onPaused() {}, onBigEvent() {},
    setMode: (id, mon) => send('mode', id, mon ?? null), stepMode: (d) => send('step', d), triggerBigEvent: () => send('event'),
    updateSettings: (p) => send('update', p), reportError: (m) => send('log', String(m)), openKofi: () => send('kofi')
  };
  addEventListener('error', (e) => send('log', 'settings page: ' + e.message + ' @' + e.lineno));
})();"#;

struct Win { hwnd: HWND, ctl: Option<ICoreWebView2Controller>, view: Option<ICoreWebView2>, sh: Arc<Shared> }
thread_local! { static WIN: RefCell<Option<Win>> = const { RefCell::new(None) }; }

fn wide(s: &str) -> wc::HSTRING { wc::HSTRING::from(s) }

pub fn open(sh: Arc<Shared>) {
    if let Some(h) = WIN.with_borrow(|w| w.as_ref().map(|w| w.hwnd)) {
        unsafe { if IsIconic(h).as_bool() { let _ = ShowWindow(h, SW_RESTORE); } let _ = SetForegroundWindow(h); }
        return;
    }
    unsafe {
        let _ = wcom::CoInitializeEx(None, wcom::COINIT_APARTMENTTHREADED);
        let inst: HINSTANCE = GetModuleHandleW(None).unwrap_or_default().into();
        let icon = |m| LoadImageW(Some(inst), PCWSTR(1 as _), IMAGE_ICON, GetSystemMetrics(m), GetSystemMetrics(m), LR_DEFAULTCOLOR).map(|h| HICON(h.0)).unwrap_or_default();
        let cls = w!("SabljaSettings");
        RegisterClassExW(&WNDCLASSEXW { cbSize: size_of::<WNDCLASSEXW>() as u32, lpfnWndProc: Some(proc_ui), hInstance: inst, lpszClassName: cls, hIcon: icon(SM_CXICON), hIconSm: icon(SM_CXSMICON), hCursor: LoadCursorW(None, IDC_ARROW).unwrap_or_default(), hbrBackground: CreateSolidBrush(COLORREF(0x160f0c)), ..Default::default() });
        // on the monitor with the cursor, in the middle
        let mon = MonitorFromPoint(crate::desktop::cursor(), MONITOR_DEFAULTTOPRIMARY);
        let mut i = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() };
        let _ = GetMonitorInfoW(mon, &mut i);
        let (mut dx, mut dy) = (96, 96);
        let _ = GetDpiForMonitor(mon, MDT_EFFECTIVE_DPI, &mut dx, &mut dy);
        let k = dx as f32 / 96.;
        let r = i.rcWork;
        let (w, h) = (((980. * k) as i32).min(r.right - r.left), ((780. * k) as i32).min(r.bottom - r.top));
        let Ok(hwnd) = CreateWindowExW(WINDOW_EX_STYLE(0), cls, w!("Sablja Alive Wallpaper"), WS_OVERLAPPEDWINDOW, (r.left + r.right - w) / 2, (r.top + r.bottom - h) / 2, w, h, None, None, Some(inst), None) else { return };
        let dark = 1i32;
        let _ = DwmSetWindowAttribute(hwnd, DWMWA_USE_IMMERSIVE_DARK_MODE, &dark as *const _ as _, 4);
        WIN.set(Some(Win { hwnd, ctl: None, view: None, sh }));
        let _ = ShowWindow(hwnd, SW_SHOW);
        let _ = SetForegroundWindow(hwnd);
        if let Err(e) = start(hwnd) { failed(hwnd, &e.to_string()); }
    }
}
fn failed(h: HWND, why: &str) {
    crate::log(&format!("settings window: {why}"));
    unsafe {
        let _ = DestroyWindow(h);
        MessageBoxW(None, w!("The settings window needs the Microsoft Edge WebView2 Runtime, which is part of Windows 11.\n\nEverything is also in the menu of the tray icon (right-click it)."), w!("Sablja Alive Wallpaper"), MB_OK | MB_ICONINFORMATION);
    }
}

fn start(hwnd: HWND) -> wc::Result<()> {
    let dir = if crate::arg("profile").is_some() { crate::settings::dir().clone() } else { std::path::PathBuf::from(std::env::var("LOCALAPPDATA").unwrap_or_else(|_| ".".into())).join("Sablja Alive Wallpaper") }.join("WebView2");
    let h = wf::HWND(hwnd.0);
    let done = CreateCoreWebView2EnvironmentCompletedHandler::create(Box::new(move |r, env| {
        let Some(env) = env.filter(|_| r.is_ok()) else { failed(hwnd, "WebView2 is not available"); return Ok(()) };
        let e2 = env.clone();
        let made = CreateCoreWebView2ControllerCompletedHandler::create(Box::new(move |r, ctl| {
            // closed again before it was ready
            if WIN.with_borrow(|w| w.as_ref().map(|w| w.hwnd)) != Some(hwnd) { if let Some(c) = ctl { unsafe { c.Close()?; } } return Ok(()); }
            let Some(ctl) = ctl.filter(|_| r.is_ok()) else { failed(hwnd, "WebView2 did not start"); return Ok(()) };
            if let Err(e) = page(&e2, &ctl) { failed(hwnd, &e.to_string()); return Ok(()); }
            WIN.with_borrow_mut(|w| if let Some(w) = w { w.view = unsafe { ctl.CoreWebView2() }.ok(); w.ctl = Some(ctl); });
            fit(hwnd);
            Ok(())
        }));
        unsafe { env.CreateCoreWebView2Controller(h, &made) }
    }));
    unsafe { CreateCoreWebView2EnvironmentWithOptions(None, &wide(&dir.display().to_string()), None, &done) }
}

fn page(env: &ICoreWebView2Environment, ctl: &ICoreWebView2Controller) -> wc::Result<()> {
    unsafe {
        let v = ctl.CoreWebView2()?;
        let s = v.Settings()?;
        s.SetAreDefaultContextMenusEnabled(false)?;
        s.SetAreDevToolsEnabled(false)?;
        s.SetIsStatusBarEnabled(false)?;
        s.SetIsZoomControlEnabled(false)?;
        let mut tok = 0i64;
        v.AddWebResourceRequestedFilter(&wide(&format!("{SITE}*")), COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL)?;
        let env = env.clone();
        v.add_WebResourceRequested(&WebResourceRequestedEventHandler::create(Box::new(move |_, a| {
            let Some(a) = a else { return Ok(()) };
            let mut u = wc::PWSTR::null();
            a.Request()?.Uri(&mut u)?;
            let u = take_pwstr(u);
            let path = u.strip_prefix(SITE).unwrap_or("").split(['?', '#']).next().unwrap_or("");
            let hit = ASSETS.iter().find(|f| f.0 == path);
            let (data, code, text) = match hit { Some(f) => (f.1, 200, "OK"), None => (&b""[..], 404, "Not Found") };
            let kind = match path.rsplit('.').next() { Some("html") => "text/html; charset=utf-8", Some("png") => "image/png", Some("webp") => "image/webp", _ => "application/octet-stream" };
            let stream = SHCreateMemStream(Some(data));
            a.SetResponse(&env.CreateWebResourceResponse(stream.as_ref(), code, &wide(text), &wide(&format!("Content-Type: {kind}")))?)
        })), &mut tok)?;
        // the page never leaves the app
        v.add_NavigationStarting(&NavigationStartingEventHandler::create(Box::new(|_, a| {
            if let Some(a) = a { let mut u = wc::PWSTR::null(); a.Uri(&mut u)?; if !take_pwstr(u).starts_with(SITE) { a.SetCancel(true)?; } }
            Ok(())
        })), &mut tok)?;
        v.add_NewWindowRequested(&NewWindowRequestedEventHandler::create(Box::new(|_, a| { if let Some(a) = a { a.SetHandled(true)?; } Ok(()) })), &mut tok)?;
        v.add_WebMessageReceived(&WebMessageReceivedEventHandler::create(Box::new(|_, a| {
            if let Some(a) = a { let mut t = wc::PWSTR::null(); a.TryGetWebMessageAsString(&mut t)?; heard(&take_pwstr(t)); }
            Ok(())
        })), &mut tok)?;
        let v2 = v.clone();
        v.AddScriptToExecuteOnDocumentCreated(&wide(BRIDGE), &AddScriptToExecuteOnDocumentCreatedCompletedHandler::create(Box::new(move |_, _| v2.Navigate(&wide(PAGE)))))
    }
}

fn heard(t: &str) {
    let Some(sh) = WIN.with_borrow(|w| w.as_ref().map(|w| w.sh.clone())) else { return };
    let Ok(v) = serde_json::from_str::<Value>(t) else { return };
    let a = &v["a"];
    match v["m"].as_str().unwrap_or("") {
        "init" => { let s = sh.settings.lock().unwrap().all(); send("init", &json!({ "settings": s, "modes": sh.modes_json, "displays": sh.displays() })); }
        "mode" => sh.set_mode(a[0].as_str().unwrap_or(""), a[1].as_str()),
        "step" => sh.step_mode(a[0].as_i64().unwrap_or(1)),
        "event" => sh.big_event(),
        "update" => sh.update(&a[0]),
        "kofi" => open_kofi(),
        "log" => crate::log(a[0].as_str().unwrap_or("")),
        _ => {}
    }
}

pub fn send(ch: &str, v: &Value) {
    let view = WIN.with_borrow(|w| w.as_ref().and_then(|w| w.view.clone()));
    if let Some(view) = view { unsafe { let _ = view.PostWebMessageAsJson(&wide(&json!({ "ch": ch, "v": v }).to_string())); } }
}
fn fit(h: HWND) {
    let ctl = WIN.with_borrow(|w| w.as_ref().and_then(|w| w.ctl.clone()));
    let mut r = RECT::default();
    unsafe { let _ = GetClientRect(h, &mut r); if let Some(c) = ctl { let _ = c.SetBounds(wf::RECT { left: 0, top: 0, right: r.right, bottom: r.bottom }); } }
}
pub fn close() { if let Some(h) = WIN.with_borrow(|w| w.as_ref().map(|w| w.hwnd)) { unsafe { let _ = DestroyWindow(h); } } }

unsafe extern "system" fn proc_ui(h: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    unsafe {
        match msg {
            WM_SIZE => fit(h),
            WM_SETFOCUS => { let c = WIN.with_borrow(|w| w.as_ref().and_then(|w| w.ctl.clone())); if let Some(c) = c { let _ = c.MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); } }
            WM_GETMINMAXINFO => { let k = GetDpiForWindow(h).max(96) as i32; (*(lp.0 as *mut MINMAXINFO)).ptMinTrackSize = POINT { x: 700 * k / 96, y: 540 * k / 96 }; }
            WM_DPICHANGED => { let r = *(lp.0 as *const RECT); let _ = SetWindowPos(h, None, r.left, r.top, r.right - r.left, r.bottom - r.top, SWP_NOZORDER | SWP_NOACTIVATE); }
            WM_DESTROY => { if let Some(c) = WIN.take().and_then(|w| w.ctl) { let _ = c.Close(); } }
            _ => return DefWindowProcW(h, msg, wp, lp),
        }
    }
    LRESULT(0)
}

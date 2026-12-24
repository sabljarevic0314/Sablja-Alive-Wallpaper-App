//! Windows desktop bridge (port of src/native.js): sits behind the desktop icons, reads icon positions and names out of
//! Explorer's list view, cursor and "is this monitor covered?" queries, monitor list.
use std::{ffi::c_void, sync::Mutex};
use windows::{
    core::{w, BOOL, PCWSTR},
    Win32::{
        Foundation::*,
        Graphics::{Dwm::*, Gdi::*},
        System::{Diagnostics::Debug::*, Memory::*, Threading::*},
        UI::{HiDpi::*, Input::KeyboardAndMouse::GetAsyncKeyState, WindowsAndMessaging::*},
    },
};

pub const WALL_CLASS: PCWSTR = w!("SabljaWallpaperWindow");

pub fn class_name(h: HWND) -> String {
    let mut b = [0u16; 256];
    let n = unsafe { GetClassNameW(h, &mut b) };
    String::from_utf16_lossy(&b[..n.max(0) as usize])
}
pub fn rect_of(h: HWND) -> Option<RECT> {
    let mut r = RECT::default();
    unsafe { GetWindowRect(h, &mut r) }.ok().map(|_| r)
}
fn send(h: HWND, msg: u32, wp: usize, lp: isize, ms: u32) -> Option<usize> {
    let mut out = 0usize;
    let ok = unsafe { SendMessageTimeoutW(h, msg, WPARAM(wp), LPARAM(lp), SMTO_ABORTIFHUNG, ms, Some(&mut out)) };
    (ok.0 != 0).then_some(out)
}
fn find(parent: Option<HWND>, after: Option<HWND>, cls: PCWSTR) -> Option<HWND> {
    unsafe { FindWindowExW(parent, after, cls, None) }.ok().filter(|h| !h.is_invalid())
}
unsafe extern "system" fn collect(h: HWND, lp: LPARAM) -> BOOL {
    unsafe { (*(lp.0 as *mut Vec<HWND>)).push(h) };
    true.into()
}
fn top_level() -> Vec<HWND> {
    let mut v: Vec<HWND> = Vec::with_capacity(256);
    unsafe { let _ = EnumWindows(Some(collect), LPARAM(&mut v as *mut _ as isize)); }
    v
}

pub struct Desktop { pub progman: HWND, pub worker: Option<HWND>, pub list: Option<HWND>, pub layout: &'static str }

pub fn find_desktop() -> Option<Desktop> {
    let progman = find(None, None, w!("Progman"))?;
    // ask Explorer to create the WorkerW that sits behind the icons
    send(progman, 0x052c, 0xd, 1, 1000);
    send(progman, 0x052c, 0, 0, 1000);
    let (mut worker, mut layout) = (None, "unknown");
    let mut view = find(Some(progman), None, w!("SHELLDLL_DefView"));
    if view.is_some() {
        layout = "progman-child"; // Windows 11 24H2+
        worker = find(Some(progman), None, w!("WorkerW"));
    } else {
        for t in top_level() {
            if let Some(v) = find(Some(t), None, w!("SHELLDLL_DefView")) {
                view = Some(v);
                worker = find(None, Some(t), w!("WorkerW"));
                layout = "classic";
                break;
            }
        }
    }
    Some(Desktop { progman, worker, list: view.and_then(|v| find(Some(v), None, w!("SysListView32"))), layout })
}

/// Makes `h` a child of the desktop, behind the icons, covering `r` (physical pixels).
pub fn attach(h: HWND, r: RECT) -> Result<&'static str, String> {
    let d = find_desktop().ok_or("Progman not found")?;
    let target = d.worker.unwrap_or(d.progman);
    unsafe {
        SetParent(h, Some(target)).map_err(|e| e.to_string())?;
        let st = GetWindowLongPtrW(h, GWL_STYLE) as u32;
        SetWindowLongPtrW(h, GWL_STYLE, ((st & !(WS_POPUP.0 | WS_CAPTION.0 | WS_THICKFRAME.0)) | WS_CHILD.0) as isize);
        let o = rect_of(target).unwrap_or_default();
        SetWindowPos(h, Some(HWND_BOTTOM), r.left - o.left, r.top - o.top, r.right - r.left, r.bottom - r.top, SWP_NOACTIVATE | SWP_SHOWWINDOW | SWP_FRAMECHANGED).map_err(|e| e.to_string())?;
    }
    Ok(d.layout)
}

// ------------------------------------------------------------------ monitors
#[derive(Clone, PartialEq, Debug)]
pub struct Monitor {
    /// stays the same for the same screen across restarts and re-plugging
    pub id: String,
    pub rect: RECT,
    pub work: RECT,
    pub primary: bool,
    pub scale: f64,
}
impl Monitor {
    pub fn width(&self) -> i32 { self.rect.right - self.rect.left }
    pub fn height(&self) -> i32 { self.rect.bottom - self.rect.top }
}

unsafe extern "system" fn on_monitor(m: HMONITOR, _: HDC, _: *mut RECT, lp: LPARAM) -> BOOL {
    unsafe {
        let v = &mut *(lp.0 as *mut Vec<Monitor>);
        let mut i = MONITORINFOEXW::default();
        i.monitorInfo.cbSize = size_of::<MONITORINFOEXW>() as u32;
        if GetMonitorInfoW(m, &mut i as *mut _ as *mut MONITORINFO).as_bool() {
            let (mut dx, mut dy) = (96, 96);
            let _ = GetDpiForMonitor(m, MDT_EFFECTIVE_DPI, &mut dx, &mut dy);
            let mut d = DISPLAY_DEVICEW { cb: size_of::<DISPLAY_DEVICEW>() as u32, ..Default::default() };
            let mut name = String::from_utf16_lossy(&i.szDevice);
            if EnumDisplayDevicesW(PCWSTR(i.szDevice.as_ptr()), 0, &mut d, 1 /* EDD_GET_DEVICE_INTERFACE_NAME */).as_bool() { name = String::from_utf16_lossy(&d.DeviceID); }
            let name = name.split('\0').next().unwrap_or("").to_string();
            let hash = name.bytes().fold(0xcbf29ce484222325u64, |h, b| (h ^ b as u64).wrapping_mul(0x100000001b3));
            v.push(Monitor { id: format!("{}", hash & 0xffff_ffff_ffff), rect: i.monitorInfo.rcMonitor, work: i.monitorInfo.rcWork, primary: i.monitorInfo.dwFlags & 1 != 0, scale: dx as f64 / 96. });
        }
    }
    true.into()
}
pub fn monitors() -> Vec<Monitor> {
    let mut v: Vec<Monitor> = vec![];
    unsafe { let _ = EnumDisplayMonitors(None, None, Some(on_monitor), LPARAM(&mut v as *mut _ as isize)); }
    // two identical screens on one port chain can report the same path: keep the ids apart
    for i in 1..v.len() { let n = v[..i].iter().filter(|m| m.id == v[i].id).count(); if n > 0 { v[i].id = format!("{}-{n}", v[i].id); } }
    v
}

// ------------------------------------------------------------------ desktop icons
#[derive(Clone, PartialEq, Debug)]
pub struct Icon { pub name: String, pub x: i32, pub y: i32, pub w: i32, pub h: i32 }

struct ListView { hwnd: HWND, pid: u32, proc: HANDLE, remote: *mut c_void }
// SAFETY: plain handles, only used under the mutex
unsafe impl Send for ListView {}
static LV: Mutex<Option<ListView>> = Mutex::new(None);

impl Drop for ListView {
    fn drop(&mut self) { unsafe { let _ = VirtualFreeEx(self.proc, self.remote, 0, MEM_RELEASE); let _ = CloseHandle(self.proc); } }
}

fn open_list() -> Option<ListView> {
    let hwnd = find_desktop()?.list?;
    unsafe {
        let mut pid = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        let proc = OpenProcess(PROCESS_VM_OPERATION | PROCESS_VM_READ | PROCESS_VM_WRITE | PROCESS_QUERY_INFORMATION, false, pid).ok()?;
        let remote = VirtualAllocEx(proc, None, 4096, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
        if remote.is_null() { let _ = CloseHandle(proc); return None; }
        Some(ListView { hwnd, pid, proc, remote })
    }
}

/// None = could not read (Explorer busy or restarting); an empty list = icons hidden.
pub fn read_icons() -> Option<Vec<Icon>> {
    let mut slot = LV.lock().unwrap();
    if let Some(l) = slot.as_ref() {
        let mut pid = 0;
        unsafe { GetWindowThreadProcessId(l.hwnd, Some(&mut pid)); }
        if pid != l.pid || class_name(l.hwnd) != "SysListView32" { *slot = None; }
    }
    if slot.is_none() { *slot = open_list(); }
    let l = slot.as_ref()?;
    let Some(count) = send(l.hwnd, 0x1004, 0, 0, 250) else { *slot = None; return None }; // LVM_GETITEMCOUNT
    if !unsafe { IsWindowVisible(l.hwnd) }.as_bool() { return Some(vec![]); }
    let o = rect_of(l.hwnd)?;
    let at = |n: usize| (l.remote as usize + n) as *mut c_void;
    let mut out = vec![];
    for i in 0..count.min(400) {
        unsafe {
            let mut r = [1i32, 0, 0, 0]; // LVIR_ICON
            if WriteProcessMemory(l.proc, at(0), r.as_ptr() as _, 16, None).is_err() { *slot = None; return None; }
            if send(l.hwnd, 0x100e, i, at(0) as isize, 250).is_none() { continue; } // LVM_GETITEMRECT
            if ReadProcessMemory(l.proc, at(0), r.as_mut_ptr() as _, 16, None).is_err() || r[2] <= r[0] || r[3] <= r[1] { continue; }
            let mut item = [0u8; 88]; // LVITEMW, x64
            item[0..4].copy_from_slice(&1u32.to_le_bytes()); // LVIF_TEXT
            item[4..8].copy_from_slice(&(i as i32).to_le_bytes());
            item[24..32].copy_from_slice(&(at(256) as u64).to_le_bytes());
            item[32..36].copy_from_slice(&260i32.to_le_bytes());
            let _ = WriteProcessMemory(l.proc, at(64), item.as_ptr() as _, 88, None);
            let mut name = String::new();
            if send(l.hwnd, 0x1073, i, at(64) as isize, 250).is_some() { // LVM_GETITEMTEXTW
                let mut t = [0u16; 260];
                if ReadProcessMemory(l.proc, at(256), t.as_mut_ptr() as _, 520, None).is_ok() { name = String::from_utf16_lossy(&t[..t.iter().position(|c| *c == 0).unwrap_or(260)]); }
            }
            out.push(Icon { name, x: o.left + r[0], y: o.top + r[1], w: r[2] - r[0], h: r[3] - r[1] });
        }
    }
    Some(out)
}

// ------------------------------------------------------------------ mouse
pub fn cursor() -> POINT { let mut p = POINT::default(); unsafe { let _ = GetCursorPos(&mut p); } p }
pub fn left_down() -> bool { unsafe { GetAsyncKeyState(1) as u16 & 0x8000 != 0 } }
pub fn over_desktop(p: POINT) -> bool {
    let h = unsafe { WindowFromPoint(p) };
    !h.is_invalid() && matches!(class_name(h).as_str(), "Progman" | "WorkerW" | "SHELLDLL_DefView" | "SysListView32" | "SabljaWallpaperWindow")
}

// ------------------------------------------------------------------ covered monitors
/// For every monitor: is it hidden behind an opaque app window? Skips minimised, cloaked, click-through, tool and overlay windows.
pub fn covered(rects: &[RECT]) -> Vec<bool> {
    let mut out = vec![false; rects.len()];
    let me = std::process::id();
    for h in top_level() {
        unsafe {
            if !IsWindowVisible(h).as_bool() || IsIconic(h).as_bool() { continue; }
            let ex = GetWindowLongPtrW(h, GWL_EXSTYLE) as u32;
            if ex & (WS_EX_TRANSPARENT.0 | WS_EX_TOOLWINDOW.0 | WS_EX_NOACTIVATE.0) != 0 { continue; }
            if ex & WS_EX_LAYERED.0 != 0 && ex & WS_EX_TOPMOST.0 != 0 { continue; }
            let Some(r) = rect_of(h) else { continue };
            let zoomed = IsZoomed(h).as_bool();
            let (mx, my) = ((r.left + r.right) / 2, (r.top + r.bottom) / 2);
            let hits: Vec<usize> = rects.iter().enumerate().filter(|(i, s)| {
                !out[*i] && ((r.left <= s.left + 8 && r.top <= s.top + 8 && r.right >= s.right - 8 && r.bottom >= s.bottom - 8)
                    || (zoomed && mx >= s.left && mx < s.right && my >= s.top && my < s.bottom && r.right - r.left >= s.right - s.left - 40))
            }).map(|(i, _)| i).collect();
            if hits.is_empty() { continue; }
            // the slower questions only for windows big enough to matter
            let mut cloak = 0u32;
            if DwmGetWindowAttribute(h, DWMWA_CLOAKED, &mut cloak as *mut _ as _, 4).is_ok() && cloak != 0 { continue; }
            let mut pid = 0;
            GetWindowThreadProcessId(h, Some(&mut pid));
            if pid == me { continue; }
            if matches!(class_name(h).as_str(), "Progman" | "WorkerW" | "SHELLDLL_DefView" | "SysListView32" | "Shell_TrayWnd" | "Shell_SecondaryTrayWnd" | "XamlExplorerHostIslandWindow" | "Windows.UI.Core.CoreWindow") { continue; }
            for i in hits { out[i] = true; }
            if out.iter().all(|c| *c) { break; }
        }
    }
    out
}

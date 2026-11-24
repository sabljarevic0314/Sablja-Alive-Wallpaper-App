'use strict';
// Windows native bridge (via koffi, no compilation needed):
//  - attaches the Electron window BEHIND the desktop icons (WorkerW / Progman trick)
//  - reads desktop icon positions + names straight out of Explorer's SysListView32
//  - global cursor / mouse button / "is the desktop covered?" queries
const koffi = require('koffi');

const user32 = koffi.load('user32.dll');
const kernel32 = koffi.load('kernel32.dll');

const POINT = koffi.struct('POINT', { x: 'int32', y: 'int32' });
const EnumProc = koffi.proto('bool __stdcall EnumProc(uint64_t hwnd, int64_t lparam)');

const FindWindowW = user32.func('uint64_t __stdcall FindWindowW(str16 cls, str16 title)');
const FindWindowExW = user32.func('uint64_t __stdcall FindWindowExW(uint64_t parent, uint64_t after, str16 cls, str16 title)');
const SendMessageTimeoutW = user32.func('uint64_t __stdcall SendMessageTimeoutW(uint64_t hwnd, uint32_t msg, uint64_t wp, int64_t lp, uint32_t flags, uint32_t timeout, void *result)');
const EnumWindows = user32.func('bool __stdcall EnumWindows(EnumProc *cb, int64_t lp)');
const EnumChildWindows = user32.func('bool __stdcall EnumChildWindows(uint64_t parent, EnumProc *cb, int64_t lp)');
const GetClassNameW = user32.func('int __stdcall GetClassNameW(uint64_t hwnd, void *buf, int max)');
const GetWindowThreadProcessId = user32.func('uint32_t __stdcall GetWindowThreadProcessId(uint64_t hwnd, void *pid)');
const SetParent = user32.func('uint64_t __stdcall SetParent(uint64_t child, uint64_t parent)');
const GetWindowRect = user32.func('bool __stdcall GetWindowRect(uint64_t hwnd, void *rect)');
const MoveWindow = user32.func('bool __stdcall MoveWindow(uint64_t hwnd, int x, int y, int w, int h, bool repaint)');
const SetWindowPos = user32.func('bool __stdcall SetWindowPos(uint64_t hwnd, uint64_t after, int x, int y, int w, int h, uint32_t flags)');
const GetWindowLongPtrW = user32.func('int64_t __stdcall GetWindowLongPtrW(uint64_t hwnd, int idx)');
const SetWindowLongPtrW = user32.func('int64_t __stdcall SetWindowLongPtrW(uint64_t hwnd, int idx, int64_t v)');
const GetCursorPos = user32.func('bool __stdcall GetCursorPos(void *pt)');
const GetAsyncKeyState = user32.func('int16_t __stdcall GetAsyncKeyState(int vk)');
const WindowFromPoint = user32.func('uint64_t __stdcall WindowFromPoint(POINT pt)');
const GetAncestor = user32.func('uint64_t __stdcall GetAncestor(uint64_t hwnd, uint32_t flags)');
const GetForegroundWindow = user32.func('uint64_t __stdcall GetForegroundWindow()');
const IsWindowVisible = user32.func('bool __stdcall IsWindowVisible(uint64_t hwnd)');
const IsZoomed = user32.func('bool __stdcall IsZoomed(uint64_t hwnd)');
const GetSystemMetrics = user32.func('int __stdcall GetSystemMetrics(int idx)');
const IsIconic = user32.func('bool __stdcall IsIconic(uint64_t hwnd)');
let DwmGetWindowAttribute = null;
try { DwmGetWindowAttribute = koffi.load('dwmapi.dll').func('int32_t __stdcall DwmGetWindowAttribute(uint64_t hwnd, uint32_t attr, void *out, uint32_t size)'); } catch { /* no DWM */ }

const OpenProcess = kernel32.func('uint64_t __stdcall OpenProcess(uint32_t access, bool inherit, uint32_t pid)');
const CloseHandle = kernel32.func('bool __stdcall CloseHandle(uint64_t h)');
const VirtualAllocEx = kernel32.func('uint64_t __stdcall VirtualAllocEx(uint64_t proc, uint64_t addr, uint64_t size, uint32_t type, uint32_t prot)');
const VirtualFreeEx = kernel32.func('bool __stdcall VirtualFreeEx(uint64_t proc, uint64_t addr, uint64_t size, uint32_t type)');
const ReadProcessMemory = kernel32.func('bool __stdcall ReadProcessMemory(uint64_t proc, uint64_t addr, void *buf, uint64_t size, void *read)');
const WriteProcessMemory = kernel32.func('bool __stdcall WriteProcessMemory(uint64_t proc, uint64_t addr, void *buf, uint64_t size, void *written)');

const n = (v) => Number(v);
const buf8 = Buffer.alloc(8);

function className(hwnd) {
  const b = Buffer.alloc(512);
  const len = GetClassNameW(hwnd, b, 256);
  return b.toString('utf16le', 0, len * 2);
}

function rectOf(hwnd) {
  const b = Buffer.alloc(16);
  if (!GetWindowRect(hwnd, b)) return null;
  return { left: b.readInt32LE(0), top: b.readInt32LE(4), right: b.readInt32LE(8), bottom: b.readInt32LE(12) };
}

function sendTimeout(hwnd, msg, wp, lp, ms = 250) {
  // SMTO_ABORTIFHUNG | SMTO_BLOCK ... returns 0 on failure
  buf8.fill(0);
  const ok = SendMessageTimeoutW(hwnd, msg, wp, lp, 0x0002, ms, buf8);
  if (!n(ok)) return null;
  return buf8.readBigInt64LE(0);
}

// ---------------------------------------------------------------- desktop windows
function collectTopLevel() {
  const list = [];
  const cb = koffi.register((h) => { list.push(n(h)); return true; }, koffi.pointer(EnumProc));
  EnumWindows(cb, 0);
  koffi.unregister(cb);
  return list;
}

function findDesktop() {
  const progman = n(FindWindowW('Progman', null));
  if (!progman) return null;
  // Ask Explorer to spawn the WorkerW that sits behind the icons.
  sendTimeout(progman, 0x052c, 0xd, 0x1, 1000);
  sendTimeout(progman, 0x052c, 0, 0, 1000);

  let defView = n(FindWindowExW(progman, 0, 'SHELLDLL_DefView', null));
  let hostOfDefView = defView ? progman : 0;
  let workerBehind = 0;
  let layout = 'unknown';

  if (defView) {
    // Windows 11 24H2+: DefView lives inside Progman, a WorkerW child sits behind it.
    layout = 'progman-child';
    workerBehind = n(FindWindowExW(progman, 0, 'WorkerW', null));
  } else {
    for (const top of collectTopLevel()) {
      const dv = n(FindWindowExW(top, 0, 'SHELLDLL_DefView', null));
      if (dv) {
        defView = dv;
        hostOfDefView = top;
        workerBehind = n(FindWindowExW(0, top, 'WorkerW', null));
        layout = 'classic';
        break;
      }
    }
  }
  const listView = defView ? n(FindWindowExW(defView, 0, 'SysListView32', null)) : 0;
  return { progman, defView, hostOfDefView, workerBehind, listView, layout };
}

// ---------------------------------------------------------------- wallpaper attach
const GWL_STYLE = -16, GWL_EXSTYLE = -20;
const WS_CHILD = 0x40000000, WS_POPUP = 0x80000000, WS_CAPTION = 0x00C00000, WS_THICKFRAME = 0x00040000;
const WS_EX_TOOLWINDOW = 0x80, WS_EX_APPWINDOW = 0x40000, WS_EX_NOACTIVATE = 0x08000000;

let attachedInfo = null;

function attachWallpaper(hwndBuf, bounds /* physical px: {x,y,width,height} */) {
  const hwnd = Number(hwndBuf.readBigUInt64LE(0));
  const d = findDesktop();
  if (!d) return { ok: false, reason: 'Progman not found' };
  const target = d.workerBehind || d.progman;

  let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
  ex = (BigInt(ex) | BigInt(WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE)) & ~BigInt(WS_EX_APPWINDOW);
  SetWindowLongPtrW(hwnd, GWL_EXSTYLE, BigInt.asIntN(64, ex));

  SetParent(hwnd, target);
  // become a proper child window
  let st = BigInt(GetWindowLongPtrW(hwnd, GWL_STYLE));
  st = (st & ~BigInt(WS_POPUP | WS_CAPTION | WS_THICKFRAME)) | BigInt(WS_CHILD);
  SetWindowLongPtrW(hwnd, GWL_STYLE, BigInt.asIntN(64, st));

  const pr = rectOf(target) || { left: 0, top: 0 };
  const x = bounds.x - pr.left, y = bounds.y - pr.top;
  // HWND_BOTTOM = 1 ; SWP_NOACTIVATE|SWP_SHOWWINDOW|SWP_FRAMECHANGED = 0x10|0x40|0x20
  SetWindowPos(hwnd, 1, x, y, bounds.width, bounds.height, 0x10 | 0x40 | 0x20);
  attachedInfo = { hwnd, target, layout: d.layout };
  return { ok: true, layout: d.layout, target, hwnd };
}

// ---------------------------------------------------------------- desktop icons
const PROCESS_ACCESS = 0x0008 | 0x0010 | 0x0020 | 0x0400; // VM_OPERATION|VM_READ|VM_WRITE|QUERY_INFO
let lv = { hwnd: 0, pid: 0, proc: 0, remote: 0 };

function ensureListView() {
  let d = null;
  if (!lv.hwnd || !IsWindowVisible(lv.hwnd) && !lv.proc) {
    d = findDesktop();
  } else {
    // verify cached handle is still a listview
    if (className(lv.hwnd) !== 'SysListView32') d = findDesktop();
  }
  if (d) {
    if (!d.listView) return false;
    lv.hwnd = d.listView;
  }
  const pidBuf = Buffer.alloc(4);
  GetWindowThreadProcessId(lv.hwnd, pidBuf);
  const pid = pidBuf.readUInt32LE(0);
  if (pid !== lv.pid || !lv.proc) {
    if (lv.proc) { CloseHandle(lv.proc); lv.proc = 0; }
    const proc = n(OpenProcess(PROCESS_ACCESS, false, pid));
    if (!proc) return false;
    const remote = n(VirtualAllocEx(proc, 0, 4096, 0x3000, 0x04));
    if (!remote) { CloseHandle(proc); return false; }
    lv.pid = pid; lv.proc = proc; lv.remote = remote;
  }
  return true;
}

function readIcons() {
  try {
    if (!ensureListView()) return { ok: false, icons: [] };
    const hwnd = lv.hwnd;
    const visible = IsWindowVisible(hwnd);
    const count = sendTimeout(hwnd, 0x1004, 0, 0); // LVM_GETITEMCOUNT
    if (count === null) { lv.hwnd = 0; return { ok: false, icons: [] }; }
    if (!visible) return { ok: true, hidden: true, icons: [] };
    const origin = rectOf(hwnd) || { left: 0, top: 0 };
    const proc = lv.proc, remote = lv.remote;
    const rectBuf = Buffer.alloc(16);
    const itemBuf = Buffer.alloc(88);
    const textRemote = remote + 256;
    const out = [];
    const total = Math.min(Number(count), 400);
    for (let i = 0; i < total; i++) {
      // icon rectangle
      rectBuf.fill(0); rectBuf.writeInt32LE(1, 0); // LVIR_ICON
      WriteProcessMemory(proc, remote, rectBuf, 16, null);
      if (sendTimeout(hwnd, 0x100e, i, remote) === null) continue; // LVM_GETITEMRECT
      ReadProcessMemory(proc, remote, rectBuf, 16, null);
      const l = rectBuf.readInt32LE(0), t = rectBuf.readInt32LE(4), r = rectBuf.readInt32LE(8), b = rectBuf.readInt32LE(12);
      if (r <= l || b <= t) continue;
      // label text (LVITEMW, x64 layout)
      itemBuf.fill(0);
      itemBuf.writeUInt32LE(1, 0);        // mask = LVIF_TEXT
      itemBuf.writeInt32LE(i, 4);         // iItem
      itemBuf.writeBigUInt64LE(BigInt(textRemote), 24); // pszText
      itemBuf.writeInt32LE(260, 32);      // cchTextMax
      WriteProcessMemory(proc, remote + 64, itemBuf, 88, null);
      let name = '';
      if (sendTimeout(hwnd, 0x1073, i, remote + 64) !== null) { // LVM_GETITEMTEXTW
        const tb = Buffer.alloc(520);
        ReadProcessMemory(proc, textRemote, tb, 520, null);
        let e = 0; while (e < 520 && (tb[e] || tb[e + 1])) e += 2;
        name = tb.toString('utf16le', 0, e);
      }
      out.push({ name, x: origin.left + l, y: origin.top + t, w: r - l, h: b - t });
    }
    return { ok: true, icons: out };
  } catch (e) {
    return { ok: false, icons: [], error: String(e) };
  }
}

// ---------------------------------------------------------------- mouse / state
const ptBuf = Buffer.alloc(8);
function cursor() {
  GetCursorPos(ptBuf);
  return { x: ptBuf.readInt32LE(0), y: ptBuf.readInt32LE(4) };
}
function leftDown() { return (GetAsyncKeyState(0x01) & 0x8000) !== 0; }
function rightDown() { return (GetAsyncKeyState(0x02) & 0x8000) !== 0; }

const DESKTOP_CLASSES = new Set(['Progman', 'WorkerW', 'SHELLDLL_DefView', 'SysListView32']);
function cursorOverDesktop(pt) {
  try {
    const h = n(WindowFromPoint({ x: pt.x, y: pt.y }));
    if (!h) return false;
    if (attachedInfo && (h === attachedInfo.hwnd)) return true;
    return DESKTOP_CLASSES.has(className(h));
  } catch { return false; }
}

// true when a maximised / fullscreen app hides the desktop -> we can pause rendering
function desktopCovered(screenRect /* physical px */) {
  try {
    const fg = n(GetForegroundWindow());
    if (!fg) return false;
    const cls = className(fg);
    if (DESKTOP_CLASSES.has(cls) || cls === 'Shell_TrayWnd' || cls === 'Shell_SecondaryTrayWnd' || cls === 'XamlExplorerHostIslandWindow') return false;
    if (!IsWindowVisible(fg)) return false;
    const r = rectOf(fg);
    if (!r) return false;
    const covers = r.left <= screenRect.x + 8 && r.top <= screenRect.y + 8 &&
      r.right >= screenRect.x + screenRect.width - 8 && r.bottom >= screenRect.y + screenRect.height - 8;
    return covers || (IsZoomed(fg) && r.right - r.left >= screenRect.width - 40);
  } catch { return false; }
}

// For every monitor rect: is it hidden behind some opaque app window (not just the foreground one)?
// One EnumWindows pass; skips minimised, cloaked (other virtual desktops, suspended UWP), click-through,
// tool and overlay windows, the shell itself and our own windows. Lets each monitor pause on its own.
const SKIP_CLASSES = new Set([...DESKTOP_CLASSES, 'Shell_TrayWnd', 'Shell_SecondaryTrayWnd', 'XamlExplorerHostIslandWindow', 'Windows.UI.Core.CoreWindow', 'Progman', 'WorkerW']);
const cloakBuf = Buffer.alloc(4), pidBuf = Buffer.alloc(4);
function isCloaked(h) {
  if (!DwmGetWindowAttribute) return false;
  cloakBuf.writeUInt32LE(0, 0);
  return DwmGetWindowAttribute(h, 14 /* DWMWA_CLOAKED */, cloakBuf, 4) === 0 && cloakBuf.readUInt32LE(0) !== 0;
}
function coveredMonitors(rects /* physical px [{x,y,width,height}] */) {
  const out = rects.map(() => false);
  try {
    let left = rects.length;
    for (const h of collectTopLevel()) {
      if (!IsWindowVisible(h) || IsIconic(h)) continue;
      const ex = Number(GetWindowLongPtrW(h, -20 /* GWL_EXSTYLE */));
      if (ex & (0x20 | 0x80 | 0x08000000)) continue; // WS_EX_TRANSPARENT | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE
      if ((ex & 0x80000) && (ex & 0x8)) continue; // layered + topmost = overlay (game bars, recorders)
      if (isCloaked(h)) continue;
      GetWindowThreadProcessId(h, pidBuf); if (pidBuf.readUInt32LE(0) === process.pid) continue;
      if (SKIP_CLASSES.has(className(h))) continue;
      const r = rectOf(h); if (!r) continue;
      const zoomed = IsZoomed(h), mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2;
      rects.forEach((s, i) => {
        if (out[i]) return;
        const covers = r.left <= s.x + 8 && r.top <= s.y + 8 && r.right >= s.x + s.width - 8 && r.bottom >= s.y + s.height - 8;
        const maxed = zoomed && mx >= s.x && mx < s.x + s.width && my >= s.y && my < s.y + s.height && r.right - r.left >= s.width - 40;
        if (covers || maxed) { out[i] = true; left--; }
      });
      if (!left) break;
    }
  } catch { return rects.map(() => false); }
  return out;
}

module.exports = { findDesktop, attachWallpaper, readIcons, cursor, leftDown, rightDown, cursorOverDesktop, desktopCovered, coveredMonitors, className, rectOf };

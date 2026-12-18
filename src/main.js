'use strict';
const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage, globalShortcut, powerMonitor, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const MODES = require('./modes-meta');
const KOFI_URL = 'https://ko-fi.com/sabljarevic';
const openKofi = () => shell.openExternal(KOFI_URL).catch(() => { /* no browser */ });

const selftest = (process.argv.find((a) => a.startsWith('--selftest=')) || '').split('=')[1];
const startMode = (process.argv.find((a) => a.startsWith('--mode=')) || '').split('=')[1]; // test launcher can jump straight to a world
const devWindowed = process.argv.includes('--windowed'); // don't attach, just show a normal window
// debug switches for frame-pacing tests (session only, never saved)
const argFps = +((process.argv.find((a) => a.startsWith('--fps=')) || '').split('=')[1]) || 0;
const argScale = +((process.argv.find((a) => a.startsWith('--scale=')) || '').split('=')[1]) || 0;
const argStrip = (process.argv.find((a) => a.startsWith('--strip=')) || '').split('=')[1] || '';
const argEvent = (process.argv.find((a) => a.startsWith('--event=')) || '').split('=')[1] || ''; // debug: loop a world's big event
const noPause = process.argv.includes('--nopause'), noGraphite = process.argv.includes('--no-graphite');
const onlyPrimary = process.argv.includes('--primary-only'); // debug: one-monitor frame-time runs
// Every monitor past the first runs in its own helper process (this same app, started with --helper=<displayId>).
// One process per monitor gives each its own GPU process: with both monitors' windows in ONE GPU process, two active
// screens dragged each other into stalls (Neon 2-mon: 111-140 fps, 21-49 ms hitches -> 144/144, 0 late, 7 ms).
// The main process keeps the tray, settings, hotkeys and all polling and forwards everything a wallpaper needs.
const helperId = (process.argv.find((a) => a.startsWith('--helper=')) || '').split('=')[1] || '';
const singleProcess = process.argv.includes('--single-process'); // debug: old layout (all monitors in one process) for A/B tests
const helperInbox = []; let helperOnMsg = null; // messages can arrive before the helper's window exists
if (helperId) process.on('message', (m) => { if (helperOnMsg) helperOnMsg(m); else helperInbox.push(m); });

// Keep Chromium lean: no network helpers, no native occlusion tracking (we do our own pausing).
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion,MediaRouter,TranslateUI,AutofillServerCommunication');
// Skia Graphite rasterises canvas paths on the GPU: busy vector worlds (the library) run ~2.4x faster on two
// monitors and the GPU process uses less memory. Chromium falls back to Ganesh by itself where it is unsupported.
if (!noGraphite) app.commandLine.appendSwitch('enable-features', 'SkiaGraphite');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-sync');
app.commandLine.appendSwitch('no-default-browser-check');
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=128');
if (!process.argv.includes('--multi-renderer')) app.commandLine.appendSwitch('renderer-process-limit', '1'); // both monitors share one renderer process (~40-60 MB less)

app.setName('Sablja Alive Wallpaper');
try { app.setAppUserModelId('com.sablja.alivewallpaper'); } catch { /* not windows */ }
if (!helperId && !app.requestSingleInstanceLock()) { app.quit(); }

const nat = process.platform === 'win32' ? require('./native') : null;

// ------------------------------------------------------------------ settings
const defaults = { mode: 'aquarium', perMonitor: false, monitorModes: {}, favorites: [], rotateFavoritesOnly: false, userPaused: false, autoRotate: false, rotateMinutes: 10, ver: 2, fps: 60, scale: 0.75, mouse: true, humor: true, startup: false, lowPower: false, autoBattery: true };
let settingsFile; let settings = { ...defaults };
function loadSettings() {
  settingsFile = path.join(app.getPath('userData'), 'settings.json');
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(settingsFile, 'utf8')); } catch { /* first run */ }
  settings = { ...defaults, ...saved };
  if (!saved.ver || saved.ver < 2) { settings.fps = 60; settings.ver = 2; } // v2: 30fps looked choppy on high-refresh screens
  if (!MODES.some((m) => m.id === settings.mode)) settings.mode = defaults.mode;
  if (!settings.monitorModes || typeof settings.monitorModes !== 'object') settings.monitorModes = {};
  if (!Array.isArray(settings.favorites)) settings.favorites = [];
  settings.favorites = settings.favorites.filter((id) => MODES.some((m) => m.id === id));
  settings.fps = [15, 20, 30, 60, 120].includes(settings.fps) ? settings.fps : 60;
  settings.scale = Math.min(1, Math.max(0.4, settings.scale));
}
function saveSettings() { try { fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2)); } catch { /* ignore */ } }
// A closed console pipe (app started from a shell that has since exited) must never crash the app.
for (const s of [process.stdout, process.stderr]) s && s.on && s.on('error', () => {});
function log(...a) {
  const line = '[' + new Date().toISOString() + '] ' + a.join(' ');
  try { console.log(line); } catch { /* no console (closed pipe) */ }
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'log.txt'), line + '\n'); } catch { /* ignore */ }
}

// What the wallpaper windows actually use: low-power / battery saver clamp fps + resolution.
let onBattery = false;
function modeForDisplay(displayId) {
  const key = String(displayId);
  if (settings.perMonitor && settings.monitorModes && MODES.some((m) => m.id === settings.monitorModes[key])) return settings.monitorModes[key];
  return settings.mode;
}
function effective(displayId) {
  let { fps, scale } = settings;
  if (settings.autoBattery && onBattery) { fps = Math.min(fps, 30); scale = Math.min(scale, 0.6); }
  if (settings.lowPower) { fps = Math.min(fps, 15); scale = Math.min(scale, 0.5); }
  const mode = displayId != null ? modeForDisplay(displayId) : settings.mode;
  return { ...settings, mode, fps, scale };
}

// ------------------------------------------------------------------ pause state
// Each monitor pauses on its own (a maximised app on screen 1 shouldn't keep screen 1 rendering just because
// screen 2 is visible). `paused` = every monitor paused -> polling slows down too.
let locked = false, asleep = false, paused = false;
function recomputePause() {
  let all = wallpapers.size > 0, woke = false;
  for (const e of wallpapers.values()) {
    const p = !!((e.covered && !noPause) || locked || asleep || settings.userPaused);
    if (p !== e.paused) { e.paused = p; if (!p) woke = true; if (!e.win.isDestroyed()) e.win.webContents.send('paused', p); }
    if (!p) all = false;
  }
  paused = all;
  if (woke) forceIcons = true;
}

// ------------------------------------------------------------------ wallpaper windows
const wallpapers = new Map(); // displayId -> { win, display, phys }
let lastIcons = []; let lastIconKey = ''; let forceIcons = true; let prevDown = false;

function physicalBounds(display) {
  try { return screen.dipToScreenRect(null, display.bounds); } catch { return display.bounds; }
}

function createWallpaper(display) {
  const b = display.bounds;
  const win = new BrowserWindow({
    x: b.x, y: b.y, width: b.width, height: b.height,
    frame: false, show: false, skipTaskbar: true, focusable: false, resizable: false,
    movable: false, minimizable: false, maximizable: false, fullscreenable: false,
    hasShadow: false, backgroundColor: '#000000', thickFrame: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false, spellcheck: false, webgl: false }
  });
  const entry = { win, display, phys: physicalBounds(display), covered: false, paused: false };
  wallpapers.set(display.id, entry);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'), { query: { display: String(display.id), ...(selftest || process.argv.includes('--perf') ? { perf: '1' } : {}), ...(argStrip ? { strip: argStrip } : {}), ...(argEvent ? { event: argEvent } : {}) } });
  win.once('ready-to-show', () => {
    win.showInactive();
    if (helperId && process.send) process.send({ type: 'ready' });
    if (nat && !devWindowed) {
      const res = nat.attachWallpaper(win.getNativeWindowHandle(), entry.phys);
      log('attach display', display.id, JSON.stringify(entry.phys), JSON.stringify(res));
    }
    forceIcons = true;
  });
  // a rebuild creates the new window before the old one's 'closed' fires: only forget the entry if it is still ours
  win.on('closed', () => { const cur = wallpapers.get(display.id); if (cur && cur.win === win) wallpapers.delete(display.id); });
}

function rebuildWallpapers() {
  for (const e of wallpapers.values()) { try { e.win.destroy(); } catch { /* */ } }
  wallpapers.clear();
  const prim = screen.getPrimaryDisplay().id;
  for (const d of screen.getAllDisplays()) {
    if (onlyPrimary && d.id !== prim) continue;
    if (d.id === prim || singleProcess) createWallpaper(d); else createRemoteWallpaper(d);
  }
}

// ---- helper processes (one per extra monitor). ntry.win is a stand-in with the three calls the rest of this file uses.
const { spawn } = require('child_process');
const PASS_ARGS = /^--(nopause|windowed|perf|no-graphite|strip=|event=)/;
const helperCrashes = new Map();
function createRemoteWallpaper(display) {
  const own = process.argv.slice(app.isPackaged ? 1 : 2).filter((a) => PASS_ARGS.test(a));
  const args = [...(app.isPackaged ? [] : [app.getAppPath()]), '--helper=' + display.id, ...own, ...(selftest ? ['--perf'] : [])];
  const child = spawn(process.execPath, args, { stdio: ['ignore', 'ignore', 'ignore', 'ipc'], windowsHide: true });
  let dead = false, killedByUs = false;
  const send = (ch, p) => { if (!dead && child.connected) { try { child.send({ ch, p }); } catch { /* exiting */ } } };
  const proxy = {
    isDestroyed: () => dead,
    webContents: { send },
    destroy: () => { if (dead) return; killedByUs = true; send('__quit'); dead = true; setTimeout(() => { try { child.kill(); } catch { /* gone */ } }, 1500); }
  };
  const entry = { win: proxy, display, phys: physicalBounds(display), covered: false, paused: false, remote: true };
  wallpapers.set(display.id, entry);
  send('settings', effective(display.id));
  child.on('message', (m) => {
    if (!m) return;
    if (m.type === 'ready') { forceIcons = true; send('paused', entry.paused); }
    else if (m.type === 'call' && HELPER_CALLS[m.name]) HELPER_CALLS[m.name](...(m.args || []));
  });
  child.on('exit', (code) => {
    dead = true;
    const cur = wallpapers.get(display.id); if (cur && cur.win === proxy) wallpapers.delete(display.id);
    if (killedByUs || quitting) return;
    const n = (helperCrashes.get(display.id) || 0) + 1; helperCrashes.set(display.id, n);
    log('helper exited', display.id, 'code', code, 'restart', n);
    if (n <= 5) setTimeout(() => { const d = screen.getAllDisplays().find((x) => x.id === display.id); if (d && !wallpapers.has(d.id)) createRemoteWallpaper(d); }, 2000 * n);
  });
}
// requests a helper's wallpaper page makes, carried out here in the main process
const HELPER_CALLS = { 'set-mode': (id, d) => setMode(id, d), 'step-mode': (d) => stepMode(Number(d) || 1), 'trigger-big-event': () => sendAll('big-event'), 'update-settings': (p) => updateSettings(p), 'open-kofi': () => openKofi() };

// helper side: one wallpaper window for one monitor; everything else comes from the main process
let helperSettings = null, helperReady = null; const helperSettingsP = new Promise((r) => { helperReady = r; });
function runHelper() {
  const d = screen.getAllDisplays().find((x) => String(x.id) === helperId);
  if (!d) { log('helper: no display', helperId); app.quit(); return; }
  createWallpaper(d);
  const entry = wallpapers.get(d.id);
  helperOnMsg = (m) => {
    if (!m) return;
    if (m.ch === '__quit') { app.quit(); return; }
    if (m.ch === 'settings') { helperSettings = m.p; helperReady(); }
    if (!entry.win.isDestroyed()) entry.win.webContents.send(m.ch, m.p);
  };
  for (const m of helperInbox.splice(0)) helperOnMsg(m);
  process.on('disconnect', () => app.quit()); // main process gone: never leave an orphan wallpaper behind
  entry.win.on('closed', () => app.quit());
}

function sendAll(channel, payload) {
  for (const e of wallpapers.values()) if (!e.win.isDestroyed()) e.win.webContents.send(channel, payload);
}
function displayList() {
  const prim = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map((d, i) => ({
    id: String(d.id),
    label: `Monitor ${i + 1} (${d.bounds.width}×${d.bounds.height})${d.id === prim ? ' · Main' : ''}`,
    primary: d.id === prim
  }));
}
const pushSettings = () => {
  for (const e of wallpapers.values()) if (!e.win.isDestroyed()) e.win.webContents.send('settings', effective(e.display.id));
  if (settingsWin && !settingsWin.isDestroyed()) settingsWin.webContents.send('settings', settings);
};

function iconsFor(entry) {
  const p = entry.phys, sf = entry.display.scaleFactor || 1;
  const out = [];
  for (const i of lastIcons) {
    const cx = i.x + i.w / 2, cy = i.y + i.h / 2;
    if (cx < p.x || cy < p.y || cx >= p.x + p.width || cy >= p.y + p.height) continue;
    out.push({ name: i.name, x: (i.x - p.x) / sf, y: (i.y - p.y) / sf, w: i.w / sf, h: i.h / sf });
  }
  return out;
}

// ---- icon polling: ~1s, backs off to 4s while nothing changes, idle while paused
let iconUnchanged = 0;
function pollIcons() {
  let delay = 1000;
  if (paused || !wallpapers.size) delay = 2000;
  else if (nat) {
    const r = nat.readIcons();
    if (r.ok) {
      const key = JSON.stringify(r.icons);
      if (key !== lastIconKey || forceIcons) {
        if (key !== lastIconKey) log('icons', r.icons.length, r.hidden ? 'hidden' : '');
        lastIconKey = key; lastIcons = r.icons; forceIcons = false; iconUnchanged = 0;
        for (const e of wallpapers.values()) if (!e.win.isDestroyed()) e.win.webContents.send('icons', iconsFor(e));
      } else iconUnchanged++;
    }
    delay = Math.min(4000, 1000 + Math.floor(iconUnchanged / 4) * 1000);
  }
  setTimeout(pollIcons, delay);
}

// ---- mouse polling: only while rendering is active; slower at low fps; sends only while relevant
let mouseWasActive = false, lastSent = '';
function pollInput() {
  const fps = effective().fps;
  const base = fps >= 60 ? 16 : fps >= 30 ? 33 : 50;
  let delay = base;
  if (paused || !nat || !settings.mouse) { delay = 500; }
  else {
    const c = nat.cursor();
    const over = nat.cursorOverDesktop(c);
    const down = over && nat.leftDown();
    const click = down && !prevDown;
    prevDown = down;
    if (!over && !mouseWasActive) delay = 120; // cursor on some window, nothing to do
    for (const e of wallpapers.values()) {
      if (e.win.isDestroyed()) continue;
      const p = e.phys, sf = e.display.scaleFactor || 1;
      const inside = c.x >= p.x && c.y >= p.y && c.x < p.x + p.width && c.y < p.y + p.height;
      const msg = { x: Math.round((c.x - p.x) / sf), y: Math.round((c.y - p.y) / sf), inside: inside && over, down: down && inside, click: click && inside };
      const key = `${msg.x},${msg.y},${msg.inside ? 1 : 0},${msg.down ? 1 : 0}`;
      if (!msg.click && key === e.lastInputKey) continue;
      e.lastInputKey = key;
      if (msg.inside || e.mouseInside) e.win.webContents.send('input', msg);
      e.mouseInside = msg.inside;
    }
    mouseWasActive = over;
  }
  setTimeout(pollInput, delay);
}

function pollCovered() {
  if (nat && !devWindowed) {
    const list = [...wallpapers.values()];
    const cov = nat.coveredMonitors(list.map((e) => e.phys));
    list.forEach((e, i) => { e.covered = cov[i]; });
  }
  recomputePause();
  setTimeout(pollCovered, paused ? 1500 : 1000);
}

// ------------------------------------------------------------------ modes / rotation
let rotateTimer = null;
function setMode(id, displayId) {
  if (!MODES.some((m) => m.id === id)) return;
  if (displayId != null && settings.perMonitor) {
    settings.monitorModes = { ...settings.monitorModes, [String(displayId)]: id };
  } else {
    settings.mode = id;
  }
  saveSettings(); pushSettings(); buildTray();
}
function rotationPool() {
  if (settings.rotateFavoritesOnly && settings.favorites && settings.favorites.length > 0) {
    return MODES.filter((m) => settings.favorites.includes(m.id));
  }
  return MODES;
}
function stepMode(d) {
  const pool = rotationPool();
  const i = pool.findIndex((m) => m.id === settings.mode);
  const next = pool[(i < 0 ? 0 : (i + d + pool.length) % pool.length)].id;
  settings.mode = next;
  if (settings.perMonitor) {
    const updated = { ...settings.monitorModes };
    for (const e of wallpapers.values()) {
      const k = String(e.display.id), cur = modeForDisplay(k);
      const ci = pool.findIndex((m) => m.id === cur);
      updated[k] = pool[(ci < 0 ? 0 : (ci + d + pool.length) % pool.length)].id;
    }
    settings.monitorModes = updated;
  }
  saveSettings(); pushSettings(); buildTray();
}
function applyRotation() {
  clearInterval(rotateTimer); rotateTimer = null;
  if (settings.autoRotate) rotateTimer = setInterval(() => { if (!paused) stepMode(1); }, Math.max(1, settings.rotateMinutes) * 60000);
}
function updateSettings(patch) {
  settings = { ...settings, ...patch }; saveSettings();
  // only the packaged app may register: from source, execPath is a bare electron.exe
  if (app.isPackaged) { try { app.setLoginItemSettings({ openAtLogin: !!settings.startup }); } catch { /* */ } }
  recomputePause(); applyRotation(); pushSettings(); buildTray();
}

// ------------------------------------------------------------------ tray + settings window (created on demand)
let tray = null; let settingsWin = null;
function trayIcon() {
  const img = nativeImage.createFromPath(path.join(__dirname, '..', 'assets', 'tray.png')); // the Sablja app icon
  if (!img.isEmpty()) return img.resize({ width: 32, height: 32, quality: 'best' });
  const s = 32, buf = Buffer.alloc(s * s * 4);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const d = Math.hypot(x - 15.5, y - 15.5), o = (y * s + x) * 4;
    let c = null;
    if (d < 13) c = [235, 163, 0];
    if (d >= 11 && d < 14.5) c = [0, 240, 255];
    if (c) { buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; buf[o + 3] = 255; }
  }
  return nativeImage.createFromBitmap(buf, { width: s, height: s });
}
function buildTray() {
  if (!tray) { tray = new Tray(trayIcon()); tray.setToolTip('Sablja Alive Wallpaper'); tray.on('click', openSettings); tray.on('double-click', openSettings); }
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '☕  Support Sablja on Ko-fi', click: openKofi },
    { type: 'separator' },
    ...MODES.map((m) => ({ label: `${m.emoji}  ${m.name}`, type: 'radio', checked: settings.mode === m.id, click: () => setMode(m.id) })),
    { type: 'separator' },
    { label: '✨  Trigger big event  (Ctrl+Alt+↑)', click: () => sendAll('big-event') },
    { label: 'Next mode  (Ctrl+Alt+→)', click: () => stepMode(1) },
    { label: 'Pause wallpaper', type: 'checkbox', checked: !!settings.userPaused, click: (i) => updateSettings({ userPaused: i.checked }) },
    { label: 'Low power mode', type: 'checkbox', checked: settings.lowPower, click: (i) => updateSettings({ lowPower: i.checked }) },
    { label: 'Auto-rotate modes', type: 'checkbox', checked: settings.autoRotate, click: (i) => updateSettings({ autoRotate: i.checked }) },
    { label: 'Mouse interaction', type: 'checkbox', checked: settings.mouse, click: (i) => updateSettings({ mouse: i.checked }) },
    { label: 'Settings…', click: openSettings },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]));
}
function openSettings() {
  if (settingsWin && !settingsWin.isDestroyed()) { settingsWin.show(); settingsWin.focus(); return; }
  settingsWin = new BrowserWindow({
    width: 980, height: 780, minWidth: 700, minHeight: 540, title: 'Sablja Alive Wallpaper', icon: path.join(__dirname, '..', 'assets', 'icon.png'), backgroundColor: '#0b1322', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  settingsWin.setMenu(null);
  settingsWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); // links never open inside the app
  settingsWin.loadFile(path.join(__dirname, 'renderer', 'settings.html'));
  settingsWin.on('closed', () => { settingsWin = null; }); // destroyed on close -> frees its renderer process
}

// taskbar / docked-bar insets of the monitor a wallpaper window covers (DIP, same units as the page's CSS px)
function insetsFor(sender) {
  for (const e of wallpapers.values()) {
    if (e.win.isDestroyed() || e.win.webContents !== sender) continue;
    const d = screen.getAllDisplays().find((x) => x.id === e.display.id) || e.display, b = d.bounds, wa = d.workArea;
    return { top: Math.max(0, wa.y - b.y), left: Math.max(0, wa.x - b.x), bottom: Math.max(0, b.y + b.height - wa.y - wa.height), right: Math.max(0, b.x + b.width - wa.x - wa.width) };
  }
  return null;
}
function displayIdFor(sender) {
  for (const e of wallpapers.values()) if (!e.win.isDestroyed() && e.win.webContents === sender) return e.display.id;
  return null;
}
ipcMain.handle('get-init', async (e) => ({
  settings: helperId ? (await helperSettingsP, helperSettings) :settingsWin && e.sender === settingsWin.webContents ? settings : effective(displayIdFor(e.sender)),
  modes: MODES,
  displays: displayList(),
  insets: insetsFor(e.sender)
}));
// in a helper these go to the main process, which owns settings, modes and the other monitors
const callMain = (name, fn) => (_e, ...args) => { if (helperId) { if (process.send) process.send({ type: 'call', name, args }); } else fn(...args); };
ipcMain.on('set-mode', callMain('set-mode', (id, displayId) => setMode(id, displayId)));
ipcMain.on('step-mode', callMain('step-mode', (delta) => stepMode(Number(delta) || 1)));
ipcMain.on('trigger-big-event', callMain('trigger-big-event', () => sendAll('big-event')));
ipcMain.on('update-settings', callMain('update-settings', (patch) => updateSettings(patch)));
ipcMain.on('open-kofi', callMain('open-kofi', () => openKofi())); // fixed URL only: the page can't make the app open arbitrary links
ipcMain.on('renderer-error', (_e, msg) => log('renderer error:', msg));

// ------------------------------------------------------------------ boot
function logMetrics(tag) {
  const m = app.getAppMetrics();
  const cpu = m.reduce((s, p) => s + p.cpu.percentCPUUsage, 0), mem = m.reduce((s, p) => s + (p.memory.workingSetSize || 0), 0) / 1024;
  log('metrics', tag, 'cpu%', cpu.toFixed(1), 'ramMB', mem.toFixed(0), 'procs', m.map((p) => p.type + ':' + p.cpu.percentCPUUsage.toFixed(1)).join(','));
}

let quitting = false;
app.whenReady().then(() => {
  if (helperId) { runHelper(); return; }
  loadSettings();
  if (startMode && MODES.some((m) => m.id === startMode)) settings.mode = startMode; // session-only override (no save)
  if (argFps) settings.fps = argFps;
  if (argScale) settings.scale = argScale;
  try { onBattery = powerMonitor.isOnBatteryPower(); } catch { /* desktop */ }
  log('start', 'electron', process.versions.electron, 'mode', settings.mode, 'selftest', selftest || 'off');
  rebuildWallpapers();
  buildTray();
  applyRotation();
  setTimeout(pollInput, 500); setTimeout(pollIcons, 800); setTimeout(pollCovered, 1000);
  globalShortcut.register('Control+Alt+Right', () => stepMode(1));
  globalShortcut.register('Control+Alt+Left', () => stepMode(-1));
  globalShortcut.register('Control+Alt+Up', () => sendAll('big-event')); // play the current world's big event now
  screen.on('display-added', rebuildWallpapers);
  screen.on('display-removed', rebuildWallpapers);
  screen.on('display-metrics-changed', () => setTimeout(rebuildWallpapers, 500));
  powerMonitor.on('lock-screen', () => { locked = true; recomputePause(); });
  powerMonitor.on('unlock-screen', () => { locked = false; recomputePause(); setTimeout(rebuildWallpapers, 1500); });
  powerMonitor.on('suspend', () => { asleep = true; recomputePause(); });
  powerMonitor.on('resume', () => { asleep = false; recomputePause(); setTimeout(rebuildWallpapers, 3000); });
  powerMonitor.on('on-battery', () => { onBattery = true; pushSettings(); });
  powerMonitor.on('on-ac', () => { onBattery = false; pushSettings(); });
  if (selftest) {
    const n = Number(selftest);
    setTimeout(() => logMetrics('warmup'), (n - 12) * 1000);
    setTimeout(() => logMetrics('t+' + (n - 4)), (n - 4) * 1000);
    setTimeout(() => app.quit(), n * 1000);
  }
});
app.on('window-all-closed', (e) => { if (!selftest && !helperId) e.preventDefault(); });
app.on('will-quit', () => { quitting = true; if (helperId) return; globalShortcut.unregisterAll(); for (const e of wallpapers.values()) if (e.remote) e.win.destroy(); });

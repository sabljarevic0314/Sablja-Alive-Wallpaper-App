// The same picture from the Electron app, for comparing: same clock, random seed, icons and frame count as `--shot`.
//   ../node_modules/electron/dist/electron.exe tools/reference.js --shot=aquarium,pond --out=DIR --icons=tools/icons-1920.json --seconds=8
'use strict';
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'), os = require('os');
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : d; };
app.setPath('userData', path.join(os.tmpdir(), 'sablja-reference-' + process.pid));
app.commandLine.appendSwitch('enable-features', 'SkiaGraphite'); app.commandLine.appendSwitch('force-device-scale-factor', '1');
const [w, h] = arg('size', '1920x1080').split('x').map(Number), root = path.join(__dirname, '..', '..', 'src', 'renderer');
app.whenReady().then(async () => {
  const pre = path.join(os.tmpdir(), 'sablja-pre-' + process.pid + '.js');
  fs.writeFileSync(pre, `let s = 12345, clock = 0; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    performance.now = () => clock; window.__tick = (ms) => { clock += ms; }; window.requestAnimationFrame = () => 0;`);
  const all = fs.readdirSync(path.join(root, 'modes')).map((f) => f.replace('.js', '')), which = arg('shot', 'all'), out = arg('out', '.');
  fs.mkdirSync(out, { recursive: true });
  for (const id of which === 'all' ? all : which.split(',')) {
    const win = new BrowserWindow({ show: false, width: w, height: h, useContentSize: true, frame: false, webPreferences: { offscreen: true, contextIsolation: false, preload: pre, backgroundThrottling: false } });
    win.webContents.on('console-message', (e) => { if (e.level === 'error') console.log('[' + id + '] ' + e.message.slice(0, 200)); });
    await win.loadFile(path.join(root, 'index.html'), { search: '?tester' });
    const t = Date.now(), n = Math.floor(+arg('seconds', 8) * 30);
    const url = await win.webContents.executeJavaScript(`(async () => { E.insets = { top: 0, bottom: 0 }; E.resize(); E.applySettings({ mode: '${id}', fps: 60, scale: ${arg('scale', 1)}, mouse: true, humor: true }); E.setIcons(${fs.readFileSync(arg('icons'), 'utf8')}); ${arg('eval', '')};
      for (let i = 0; i < ${n}; i++) { __tick(1000 / 30); E.frame(1 / 30); if (i % 10 === 9) await new Promise((r) => setTimeout(r)); } return E.canvas.toDataURL(); })()`);
    fs.writeFileSync(path.join(out, id + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    console.log(id, ((Date.now() - t) / 1000).toFixed(1) + 's'); win.destroy();
  }
  app.exit(0);
});
app.on('window-all-closed', () => {});

// Generates crisp 640x360 WebP preview thumbnails for all 20 worlds into assets/thumbs/<id>.webp
//   npx electron tools/make-thumbs.js [--world=a,b] [--out=DIR] [--layout=thumb] [--seconds=14] [--summon=night]
// Several can run side by side: each choice of worlds has its own profile folder.
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

app.setPath('userData', path.join(os.tmpdir(), 'sablja-thumbs-' + (process.argv.find((a) => a.startsWith('--world=')) || 'all').replace(/[^a-z]+/g, '-')));
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.on('window-all-closed', () => {});

// layout 'thumb' unless a world shows more of itself another way
const BEST = { ants: { layout: 'thumb2', seconds: 20 }, city: { summon: 'night' }, dark: { layout: 'thumb2', seconds: 20 }, dwarf: { layout: 'thumb2', seconds: 20 }, mushroom: { layout: 'thumb2', seconds: 20 }, winter: { layout: 'thumb2', seconds: 20 } };

app.whenReady().then(async () => {
  const { server, port } = await require('./serve-preview').start(0, '127.0.0.1');
  const win = new BrowserWindow({ show: false, width: 1320, height: 800, webPreferences: { backgroundThrottling: false, contextIsolation: true, offscreen: true } });
  win.webContents.setFrameRate(5);
  try {
    await win.loadURL(`http://127.0.0.1:${port}/tester/?headless`);
    const arg = (name) => { const a = process.argv.find((x) => x.startsWith('--' + name + '=')); return a ? a.slice(a.indexOf('=') + 1) : null; };
    const outDir = arg('out') ? path.resolve(arg('out')) : path.join(__dirname, '..', 'assets', 'thumbs');
    fs.mkdirSync(outDir, { recursive: true });
    const only = (arg('world') || '').split(',').filter(Boolean);
    const allWorlds = await win.webContents.executeJavaScript(`new Promise(async (r) => { if (!Lab.loaded) await Lab.load(document.body, {}); r(Lab.modes()); })`);
    const worlds = only.length ? allWorlds.filter((w) => only.includes(w)) : allWorlds;
    for (const w of worlds) {
      const o = { layout: 'thumb', seconds: 14, humor: false, size: '1280x720', icons: true, pretty: true, scale: 1, taskbar: 0 };
      Object.assign(o, BEST[w] || {}); // worlds that read better from another layout / time
      if (arg('layout')) o.layout = arg('layout'); if (arg('seconds')) o.seconds = Number(arg('seconds')); if (arg('summon')) o.summon = arg('summon');
      const dataUrl = await win.webContents.executeJavaScript(`(async () => {
        const png = await Lab.snapshot(${JSON.stringify(w)}, ${JSON.stringify(o)});
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = png; });
        const c = document.createElement('canvas'); c.width = 640; c.height = 360;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(img, 0, 0, 640, 360);
        return c.toDataURL('image/webp', 0.86);
      })()`);
      const outPath = path.join(outDir, `${w}.webp`);
      fs.writeFileSync(outPath, Buffer.from(dataUrl.split(',')[1], 'base64'));
      console.log('thumb:', w, (fs.statSync(outPath).size / 1024).toFixed(1) + ' KB');
    }
    server.close();
    app.exit(0);
  } catch (e) {
    console.error('Thumb generation failed:', e && e.stack || e);
    server.close();
    app.exit(1);
  }
});

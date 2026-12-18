// Generates crisp 400x225 WebP preview thumbnails for all 20 worlds into assets/thumbs/<id>.webp
// Run with: npx electron tools/make-thumbs.js
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

app.setPath('userData', path.join(os.tmpdir(), 'sablja-thumbs'));
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.on('window-all-closed', () => {});

app.whenReady().then(async () => {
  const { server, port } = await require('./serve-preview').start(0, '127.0.0.1');
  const win = new BrowserWindow({ show: false, width: 1320, height: 800, webPreferences: { backgroundThrottling: false, contextIsolation: true, offscreen: true } });
  win.webContents.setFrameRate(5);
  try {
    await win.loadURL(`http://127.0.0.1:${port}/tester/?headless`);
    const outDir = path.join(__dirname, '..', 'assets', 'thumbs');
    fs.mkdirSync(outDir, { recursive: true });
    const arg = (name) => { const a = process.argv.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=')[1] : null; };
    const only = (arg('world') || '').split(',').filter(Boolean);
    const allWorlds = await win.webContents.executeJavaScript(`new Promise(async (r) => { if (!Lab.loaded) await Lab.load(document.body, {}); r(Lab.modes()); })`);
    const worlds = only.length ? allWorlds.filter((w) => only.includes(w)) : allWorlds;
    for (const w of worlds) {
      const o = { layout: 'blocks', seconds: 14, size: '1280x720', icons: true, pretty: true, scale: 1, taskbar: 0 };
      Object.assign(o, {}[w] || {}); // worlds that read better from another layout / time
      const dataUrl = await win.webContents.executeJavaScript(`(async () => {
        const png = await Lab.snapshot(${JSON.stringify(w)}, ${JSON.stringify(o)});
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = png; });
        const c = document.createElement('canvas'); c.width = 400; c.height = 225;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(img, 0, 0, 400, 225);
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

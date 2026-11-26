// Headless smoke test: runs every world through every Test Lab scenario in a hidden Electron window
// (same Chromium as the real app) and prints a report.
//   npm run smoketest                       full run
//   npm run smoketest -- --quick            shorter long-run test
//   npm run smoketest -- --world=lava,neon  only some worlds
// Exit code 1 when any world throws an error. Report: tools/tester/last-smoke-report.md
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

const arg = (name) => { const a = process.argv.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=')[1] : null; };
const opts = { quick: process.argv.includes('--quick'), worlds: (arg('world') || '').split(',').filter(Boolean), scenarios: arg('scenario') ? arg('scenario').split(',') : undefined };

app.setPath('userData', path.join(os.tmpdir(), 'sablja-smoketest'));
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.on('window-all-closed', () => {});

app.whenReady().then(async () => {
  const { server, port } = await require('../serve-preview').start(0, '127.0.0.1');
  const win = new BrowserWindow({ show: false, width: 1400, height: 900, webPreferences: { backgroundThrottling: false, contextIsolation: true, offscreen: true } }); // offscreen = rendered as if visible (a hidden window may drop canvas memory)
  win.webContents.setFrameRate(5);
  win.webContents.on('console-message', (e) => {
    const msg = e.message;
    if (typeof msg === 'string' && msg.startsWith('[smoke]')) console.log(msg.slice(8));
  });
  win.webContents.on('render-process-gone', (_e, d) => { console.error('Renderer crashed:', d.reason); app.exit(2); });
  let code = 0;
  try {
    await win.loadURL(`http://127.0.0.1:${port}/tester/?headless`);
    if (arg('frames')) { // --frames=DIR [--world=a,b] [--layout] [--size] [--seconds=warmup] [--clip=4] [--fps=15] [--outw=1280]: PNG frames per world (for GIFs)
      const dir = path.resolve(arg('frames'));
      const worlds = opts.worlds.length ? opts.worlds : await win.webContents.executeJavaScript(`new Promise(async (r) => { if (!Lab.loaded) await Lab.load(document.body, {}); r(Lab.modes()); })`);
      for (const w of worlds) {
        const o = { layout: arg('layout') || 'mine', seconds: Number(arg('seconds') || 20), size: arg('size') || '1920x1080', mouse: process.argv.includes('--mouse'), icons: true, pretty: true, summon: arg('summon'), taskbar: arg('taskbar') == null ? 0 : Number(arg('taskbar')), clip: Number(arg('clip') || 4), fps: Number(arg('fps') || 15), outW: Number(arg('outw') || 1280) };
        const urls = await win.webContents.executeJavaScript(`Lab.frames(${JSON.stringify(w)}, ${JSON.stringify(o)})`);
        const wd = path.join(dir, w); fs.rmSync(wd, { recursive: true, force: true }); fs.mkdirSync(wd, { recursive: true });
        urls.forEach((u, i) => fs.writeFileSync(path.join(wd, String(i).padStart(3, '0') + '.png'), Buffer.from(u.split(',')[1], 'base64')));
        console.log('frames', w, urls.length);
      }
      server.close(); app.exit(0); return;
    }
    if (arg('shots')) { // --shots=DIR [--world=a,b] [--layout=blocks] [--seconds=20] [--size=1920x1080]: save a PNG per world instead of testing
      const dir = path.resolve(arg('shots')); fs.mkdirSync(dir, { recursive: true });
      const worlds = opts.worlds.length ? opts.worlds : await win.webContents.executeJavaScript(`new Promise(async (r) => { if (!Lab.loaded) await Lab.load(document.body, {}); r(Lab.modes()); })`);
      for (const w of worlds) {
        const o = { layout: arg('layout') || 'blocks', seconds: Number(arg('seconds') || 20), size: arg('size') || '1920x1080', mouse: process.argv.includes('--mouse'), icons: process.argv.includes('--icons'), pretty: process.argv.includes('--pretty'), summon: arg('summon'), scale: Number(arg('scale') || 1), taskbar: arg('taskbar') == null ? 48 : Number(arg('taskbar')) };
        const url = await win.webContents.executeJavaScript(`Lab.snapshot(${JSON.stringify(w)}, ${JSON.stringify(o)})`);
        const file = path.join(dir, `${w}-${o.layout}${o.size !== '1920x1080' ? '-' + o.size : ''}${o.summon ? '-' + o.summon : ''}.png`);
        fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); console.log('saved', file);
        const probs = await win.webContents.executeJavaScript(`[...Lab.issues.values()].map((i) => i.kind + ' ' + i.where + ' ' + i.msg.slice(0, 160))`);
        for (const p of probs) console.log('  problem:', p);
      }
      server.close(); app.exit(0); return;
    }
    console.log(`Smoke test: ${opts.worlds.length ? opts.worlds.join(', ') : 'all worlds'}${opts.quick ? ' (quick)' : ''}\n`);
    const out = await win.webContents.executeJavaScript(`Lab.runSmokeHeadless(${JSON.stringify(opts)})`);
    const file = path.join(__dirname, 'last-smoke-report.md');
    fs.writeFileSync(file, out.markdown);
    console.log('\n' + out.markdown + '\n\nReport saved: ' + file);
    const cells = out.results.worlds.flatMap((w) => Object.values(w.cells)).concat([out.results.global.switchStorm]);
    if (cells.some((c) => c && c.status === 'fail')) code = 1;
  } catch (e) {
    console.error('Smoke test could not run:', e && e.stack || e);
    code = 2;
  }
  server.close();
  app.exit(code);
});

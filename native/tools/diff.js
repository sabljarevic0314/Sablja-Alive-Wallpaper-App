// Compares two folders of PNGs (native vs reference): mean colour difference per world + side-by-side sheet.
//   ../node_modules/electron/dist/electron.exe tools/diff.js --a=DIR --b=DIR --out=DIR
'use strict';
const { app, nativeImage } = require('electron'), fs = require('fs'), path = require('path');
const arg = (n) => process.argv.find((x) => x.startsWith('--' + n + '=')).slice(n.length + 3);
app.whenReady().then(() => {
  const a = arg('a'), b = arg('b'), out = arg('out'); fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(a).filter((x) => x.endsWith('.png') && fs.existsSync(path.join(b, x)))) {
    const A = nativeImage.createFromPath(path.join(a, f)), B = nativeImage.createFromPath(path.join(b, f)), s = A.getSize(), t = B.getSize();
    if (s.width !== t.width || s.height !== t.height) { console.log(f, 'SIZE', s, t); continue; }
    const p = A.toBitmap(), q = B.toBitmap(), W = s.width, H = s.height, S = Buffer.alloc(W * 2 * H * 4), D = Buffer.alloc(W * H * 4); let sum = 0, big = 0;
    for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); sum += d; if (d > 40) big++; const v = Math.min(255, d * 3); D[i] = D[i + 1] = D[i + 2] = v; D[i + 3] = 255; }
    for (let y = 0; y < H; y++) { p.copy(S, y * W * 8, y * W * 4, (y + 1) * W * 4); q.copy(S, y * W * 8 + W * 4, y * W * 4, (y + 1) * W * 4); }
    console.log(f.padEnd(16), 'mean diff', (sum / (W * H)).toFixed(2).padStart(6), ' strongly different', (big / (W * H) * 100).toFixed(2) + '%');
    fs.writeFileSync(path.join(out, f), nativeImage.createFromBitmap(S, { width: W * 2, height: H }).resize({ width: 2000, quality: 'good' }).toPNG());
    fs.writeFileSync(path.join(out, 'diff-' + f), nativeImage.createFromBitmap(D, { width: W, height: H }).resize({ width: 1000, quality: 'good' }).toPNG());
  }
  app.exit(0);
});

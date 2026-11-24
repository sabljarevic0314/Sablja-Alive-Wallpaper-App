// Generates build/icon.ico (the blue circle with a yellow ring from the original paint sketch).
const fs = require('fs'), path = require('path');
function render(s) {
  const px = Buffer.alloc(s * s * 4), c = (s - 1) / 2, R = s * 0.47;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const d = Math.hypot(x - c, y - c), o = ((s - 1 - y) * s + x) * 4; // BMP is bottom-up
    let rgba = null;
    if (d < R) rgba = [0xe8, 0xa2, 0x00, 255]; // #00a2e8 (BGR below)
    if (d > R * 0.84 && d < R + 0.5) rgba = [0x00, 0xf0, 0xff, 255]; // yellow ring
    if (d < R * 0.84 && d > R * 0.3 && Math.abs(Math.sin(Math.atan2(y - c, x - c) * 3 + d * 0.15)) > 0.93) rgba = [0x00, 0xe0, 0xf5, 255]; // scribble nod
    if (d >= R + 0.5 && d < R + 1.5) rgba = [rgba ? rgba[0] : 0xe8, rgba ? rgba[1] : 0xa2, rgba ? rgba[2] : 0x00, 120];
    if (rgba) { px[o] = rgba[0]; px[o + 1] = rgba[1]; px[o + 2] = rgba[2]; px[o + 3] = rgba[3]; }
  }
  const hdr = Buffer.alloc(40); hdr.writeUInt32LE(40, 0); hdr.writeInt32LE(s, 4); hdr.writeInt32LE(s * 2, 8); hdr.writeUInt16LE(1, 12); hdr.writeUInt16LE(32, 14); hdr.writeUInt32LE(px.length, 20);
  return Buffer.concat([hdr, px, Buffer.alloc(Math.ceil(s / 32) * 4 * s)]);
}
const sizes = [16, 32, 48, 64, 128, 256], imgs = sizes.map(render);
const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let off = 6 + sizes.length * 16; const dir = [];
sizes.forEach((s, i) => { const e = Buffer.alloc(16); e[0] = s >= 256 ? 0 : s; e[1] = s >= 256 ? 0 : s; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(imgs[i].length, 8); e.writeUInt32LE(off, 12); off += imgs[i].length; dir.push(e); });
fs.mkdirSync(path.join(__dirname, '..', 'build'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'build', 'icon.ico'), Buffer.concat([head, ...dir, ...imgs]));
console.log('wrote build/icon.ico');

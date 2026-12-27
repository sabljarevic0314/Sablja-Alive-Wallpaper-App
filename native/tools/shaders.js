// Collects the GPU programs all worlds use (big events, clicks, several qualities) into native/shaders.bin.
//   node tools/shaders.js [extra.bin ...]     after a Skia update or new kinds of drawing; then rebuild
// extra.bin: files written by a run on the real desktop with --shaders-out=FILE
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const root = path.join(__dirname, '..'), exe = path.join(root, 'target', 'release', 'sablja-alive-wallpaper.exe');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sablja-shaders-'));
const EV = "setTimeout(()=>E.setInput({x:900,y:500,inside:true,down:true,click:true}),500);for(const t of [1000,9000,17000,25000])setTimeout(()=>{E.bigEvent();E.setInput({x:300+t/50,y:400,inside:true,down:true,click:true})},t)";
const all = fs.readdirSync(path.join(root, '..', 'src', 'renderer', 'modes')).filter((f) => f.endsWith('.js') && !/-/.test(f)).map((f) => f.slice(0, -3));
const jobs = [0, 1, 2].map((k) => [all.filter((_, i) => i % 3 === k).join(','), k]);
const run = (worlds, k, scale, secs) => new Promise((ok) => {
  const f = path.join(tmp, `s${k}-${scale}.bin`);
  spawn(exe, [`--shot=${worlds}`, `--out=${tmp}`, '--size=1920x1080', `--scale=${scale}`, `--seconds=${secs}`, `--icons=${path.join(__dirname, 'icons-1920.json')}`, `--eval=${EV}`, `--shaders-out=${f}`], { stdio: 'ignore' }).on('exit', () => ok(f));
});
(async () => {
  let files = await Promise.all(jobs.map(([w, k]) => run(w, k, 0.75, 32)));
  files = files.concat(await Promise.all(jobs.map(([w, k]) => run(w, k, 1, 6))), process.argv.slice(2));
  const seen = new Map();
  for (const f of files) {
    if (!fs.existsSync(f)) { console.log('missing', f); continue; }
    const d = fs.readFileSync(f);
    for (let i = 0; i + 28 <= d.length;) { const n = 28 + d.readUInt32LE(i + 16); if (i + n > d.length) break; seen.set(d.toString('hex', i, i + 16), d.subarray(i, i + n)); i += n; }
  }
  fs.writeFileSync(path.join(root, 'shaders.bin'), Buffer.concat([...seen.keys()].sort().map((k) => seen.get(k))));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${seen.size} programs, ${Math.round(fs.statSync(path.join(root, 'shaders.bin')).size / 1024)} KB`);
})();

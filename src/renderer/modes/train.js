'use strict';
// TOY TRAIN SET - a wooden train table seen from above. Every icon group is a little station platform; a wooden
// track loops through all of them. Trains (steam loco + coloured wagons) stop at each station, little people
// hop on and off, a level crossing barrier drops for toy cars. Cursor = a conductor's whistle (trains speed up
// near it), click = the train toots and everyone waves.
Modes.train = function (E) {
  const TAU = U.TAU;
  let bg = null, bgKey = '', track = [], tlen = 0, stations = [], trains = [], puffs = [], people = [], cars = [], trees = [], quipCool = 6, lastKey = '';

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    bg = U.cache(W, H, (g) => {
      // felt-green table with a wooden rim
      g.fillStyle = '#5f9e4f'; g.fillRect(0, 0, W, H); const r = U.rng(8);
      for (let i = 0; i < W * H / 90; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.04)'; g.fillRect(r() * W, r() * H, 2, 2); }
      for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, rad = 80 + r() * 200, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(140,200,90,.18)' : 'rgba(30,80,30,.14)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // painted pond and roads of the toy set
      g.fillStyle = '#5aa6d6'; U.blob(g, W * 0.12, H * 0.82, 70, 3, 0.25, 24); g.fill(); g.strokeStyle = '#3c7fae'; g.lineWidth = 4; g.stroke();
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,40,10,.35)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    });
  }
  makeBg();

  // ------------------------------------------------------------ the track: a smooth loop through every station
  function buildTrack() {
    stations = U.roundGroups(E.icons, 135, 0, 40).map((s) => ({ ...s, x: s.cx, y: s.cy + s.R * 0.2 }));
    const W = E.w, H = E.h, cx = W / 2, cy = H / 2;
    let pts = stations.map((s) => [s.cx, s.cy + s.R + 26]);
    if (pts.length < 3) pts = pts.concat([[W * 0.2, H * 0.25], [W * 0.8, H * 0.3], [W * 0.75, H * 0.75], [W * 0.25, H * 0.7]]).slice(0, Math.max(4, pts.length));
    // order by angle around the centre = a simple loop
    pts.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
    // keep away from the screen edges
    pts = pts.map(([x, y]) => [U.clamp(x, 60, W - 60), U.clamp(y, 60, H - 60)]);
    const P = [pts[pts.length - 1], ...pts, pts[0], pts[1]]; track = [];
    for (let i = 1; i < P.length - 2; i++) for (let t = 0; t < 1; t += 0.02) { const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2], t2 = t * t, t3 = t2 * t; track.push({ x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3) }); }
    tlen = 0; track[0].d = 0; for (let i = 1; i < track.length; i++) { tlen += Math.hypot(track[i].x - track[i - 1].x, track[i].y - track[i - 1].y); track[i].d = tlen; } tlen += Math.hypot(track[0].x - track[track.length - 1].x, track[0].y - track[track.length - 1].y);
    // station stop positions = nearest track distance
    for (const s of stations) { let best = 0, bd = 1e9; for (const p of track) { const d = Math.hypot(p.x - s.cx, p.y - (s.cy + s.R)); if (d < bd) { bd = d; best = p.d; } } s.stop = best; }
    // decor trees away from track and icons
    const r = U.rng(4); trees = [];
    for (let i = 0; i < W * H / 26000; i++) { const x = r() * W, y = r() * H; if (U.onIcon(E.icons, x, y, 30)) continue; if (track.some((p) => Math.hypot(p.x - x, p.y - y) < 46)) continue; if (stations.some((s) => Math.hypot(s.cx - x, s.cy - y) < s.R + 20)) continue; trees.push({ x, y, s: 0.7 + r() * 0.6, k: (r() * 3) | 0 }); }
    if (!trains.length) trains = [{ d: 0, v: 0, cars: ['#e63946', '#ffd23f', '#3a86ff', '#2ec4b6'], stopT: 0, last: null }, { d: tlen * 0.5, v: 0, cars: ['#8338ec', '#ff9f1c', '#06d6a0'], stopT: 0, last: null }];
    for (const t of trains) t.d %= tlen;
  }
  function posAt(d) { d = ((d % tlen) + tlen) % tlen; let lo = 0, hi = track.length - 1; if (d >= track[hi].d) { const a = track[hi], b = track[0], f = (d - a.d) / (tlen - a.d || 1); return { x: U.lerp(a.x, b.x, f), y: U.lerp(a.y, b.y, f), a: Math.atan2(b.y - a.y, b.x - a.x) }; } while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (track[mid].d < d) lo = mid; else hi = mid; } const a = track[lo], b = track[hi], f = (d - a.d) / (b.d - a.d || 1); return { x: U.lerp(a.x, b.x, f), y: U.lerp(a.y, b.y, f), a: Math.atan2(b.y - a.y, b.x - a.x) }; }

  // terrain: track, platforms, trees (rebuilt when icons move)
  function build(g, icons, H) {
    buildTrack();
    // trees
    for (const t of trees) { g.fillStyle = 'rgba(0,30,0,.3)'; U.circle(g, t.x + 5, t.y + 6, 15 * t.s); g.fill(); g.fillStyle = '#7a4a22'; U.circle(g, t.x, t.y, 4 * t.s); g.fill(); g.fillStyle = ['#2f8f46', '#3aa357', '#47b866'][t.k]; U.circle(g, t.x, t.y, 13 * t.s); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; U.circle(g, t.x - 4 * t.s, t.y - 4 * t.s, 6 * t.s); g.fill(); }
    // platforms: round painted wooden discs with a little roof edge
    for (const s of stations) { const R = s.R * U.outCubic(U.clamp(s.grow, 0, 1)); if (R < 4) continue;
      g.fillStyle = 'rgba(30,20,0,.35)'; U.circle(g, s.cx + 6, s.cy + 8, R); g.fill();
      const gr = g.createRadialGradient(s.cx - R * 0.3, s.cy - R * 0.3, R * 0.1, s.cx, s.cy, R); gr.addColorStop(0, '#f1d9a8'); gr.addColorStop(1, '#d3ac6c'); g.fillStyle = gr; U.circle(g, s.cx, s.cy, R); g.fill();
      g.strokeStyle = 'rgba(120,80,30,.25)'; g.lineWidth = 1.2; for (let k = -R; k < R; k += 14) { const w = Math.sqrt(Math.max(0, R * R - k * k)); g.beginPath(); g.moveTo(s.cx - w, s.cy + k); g.lineTo(s.cx + w, s.cy + k); g.stroke(); }
      g.strokeStyle = ['#e63946', '#3a86ff', '#2ec4b6', '#ff9f1c'][s.seed % 4]; g.lineWidth = 7; U.circle(g, s.cx, s.cy, R - 3.5); g.stroke();
      g.fillStyle = '#fff'; g.font = '700 11px "Segoe UI", sans-serif'; g.textAlign = 'center'; const name = (s.icons[0].name || 'Station').slice(0, 14); const label = name + (s.n > 1 ? ' Central' : ''), lw = g.measureText(label).width + 16; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(s.cx - lw / 2, s.cy + R - 4, lw, 16, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(label, s.cx, s.cy + R + 8); }
    if (!track.length) return;
    // track bed, sleepers, rails
    const line = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); track.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.stroke(); };
    line(30, 'rgba(0,0,0,.18)'); line(26, '#b98b55'); line(18, '#d8ab6c');
    g.strokeStyle = '#a2743f'; g.lineWidth = 1.2; for (let i = 1; i < track.length; i++) { const p = track[i], q = track[i - 1], a = Math.atan2(p.y - q.y, p.x - q.x) + Math.PI / 2; g.beginPath(); g.moveTo(p.x + Math.cos(a) * 11, p.y + Math.sin(a) * 11); g.lineTo(p.x - Math.cos(a) * 11, p.y - Math.sin(a) * 11); g.stroke(); }
    g.save(); g.setLineDash([]); for (const off of [-5.5, 5.5]) { g.strokeStyle = '#8c6234'; g.lineWidth = 3; g.beginPath(); track.forEach((p, i) => { const q = track[(i + 1) % track.length], a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, x = p.x + Math.cos(a) * off, y = p.y + Math.sin(a) * off; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.stroke(); } g.restore();
  }
  const terrain = U.terrain(E, build);

  function mkPerson(s) { const a = Math.random() * TAU, d = s.R * (0.4 + Math.random() * 0.45); return { s, x: s.cx + Math.cos(a) * d, y: s.cy + Math.sin(a) * d, tx: 0, ty: 0, c: U.pick(['#e63946', '#3a86ff', '#ffd23f', '#2ec4b6', '#8338ec', '#ff9f1c']), wait: Math.random() * 4, wave: 0 }; }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); if (!track.length) return; const m = E.mouse, t = E.time; quipCool -= dt;
    const key = stations.map((s) => s.seed).join(',');
    if (key !== lastKey) { lastKey = key; people = []; for (const s of stations) { const n = Math.min(5, 1 + s.n); for (let i = 0; i < n; i++) { const p = mkPerson(s); if (!U.onIcon(s.icons, p.x, p.y, 4)) people.push(p); } } }
    for (const tr of trains) {
      const head = posAt(tr.d);
      if (tr.stopT > 0) { tr.stopT -= dt; tr.v = 0; if (tr.stopT <= 0) { E.say(head.x, head.y - 26, U.pick(['all aboard!', 'choo choo', 'next stop: Recycle Bin', 'mind the gap']), 1.6); } }
      else {
        let target = 110; const near = m.power > 0.3 && U.dist(m.x, m.y, head.x, head.y) < 160; if (near) target = 200;
        for (const s of stations) { const ahead = ((s.stop - tr.d) % tlen + tlen) % tlen; if (ahead < 120 && tr.last !== s) target = Math.min(target, 20 + ahead * 0.9); if (ahead < 4 && tr.last !== s) { tr.stopT = 3; tr.last = s; for (const p of people) if (p.s === s) p.wave = 2; } }
        for (const o of trains) if (o !== tr) { const gap = ((o.d - tr.d) % tlen + tlen) % tlen; if (gap < 240) target = Math.min(target, Math.max(0, gap - 150)); }
        tr.v += (target - tr.v) * Math.min(1, dt * 1.5); tr.d = (tr.d + tr.v * dt) % tlen;
        if (Math.random() < dt * (2 + tr.v * 0.05)) puffs.push({ x: head.x, y: head.y, t: 0, vx: U.rand(-8, 8), vy: U.rand(-14, -4) });
        if (near && quipCool < 0) { E.say(head.x, head.y - 26, U.pick(['TOOT TOOT', 'full steam ahead!', 'is that a whistle?!']), 1.6); quipCool = 7; }
      }
    }
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 2.2) puffs.splice(i, 1); }
    for (const p of people) { p.wait -= dt; p.wave = Math.max(0, p.wave - dt); if (p.wait < 0) { const a = Math.random() * TAU, d = p.s.R * (0.35 + Math.random() * 0.5); p.tx = p.s.cx + Math.cos(a) * d; p.ty = p.s.cy + Math.sin(a) * d; if (U.onIcon(p.s.icons, p.tx, p.ty, 4)) { p.tx = p.x; p.ty = p.y; } p.wait = U.rand(2, 6); } p.x += (p.tx - p.x) * Math.min(1, dt * 0.8); p.y += (p.ty - p.y) * Math.min(1, dt * 0.8); }
  }

  function drawCar(g, c, x, y, a, loco, ph) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.roundRect(-17, -9, 38, 22, 5); g.fill();
    g.fillStyle = '#2b2b33'; for (const wx of [-10, 10]) for (const wy of [-10, 10]) { g.beginPath(); g.roundRect(wx - 4, wy - 2, 8, 4, 2); g.fill(); }
    if (loco) {
      g.fillStyle = '#1d3557'; g.beginPath(); g.roundRect(-18, -10, 26, 20, 4); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.roundRect(-20, -11, 14, 22, 3); g.fill();
      g.fillStyle = '#457b9d'; g.beginPath(); g.ellipse(10, 0, 12, 8.5, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, 22, 0, 3); g.fill();
      g.fillStyle = '#222'; U.circle(g, 12, 0, 4.5); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(-2, -10, 3, 20); g.fillStyle = '#fff'; g.fillRect(-17, -7, 8, 5); g.fillRect(-17, 2, 8, 5);
    } else {
      g.fillStyle = c; g.beginPath(); g.roundRect(-16, -10, 32, 20, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-16, -10, 32, 5);
      const r = U.rng((c.charCodeAt(1) || 1) * 7); for (let i = 0; i < 3; i++) { g.fillStyle = ['#f1c27d', '#8d5524', '#ffdbac'][i]; U.circle(g, -9 + i * 9, 1, 3.4); g.fill(); g.fillStyle = U.pick(['#222', '#a0522d', '#ffd23f']); g.beginPath(); g.arc(-9 + i * 9, 0, 3.6, Math.PI, 0); g.fill(); }
      g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-21, 0); g.stroke(); void r;
    }
    g.restore();
  }
  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    g.drawImage(bg, 0, 0, W, H);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    if (!track.length) return;
    for (const p of people) { g.fillStyle = 'rgba(0,0,0,.25)'; U.circle(g, p.x + 2, p.y + 3, 5); g.fill(); g.fillStyle = p.c; U.circle(g, p.x, p.y, 5); g.fill(); g.fillStyle = '#f1c27d'; U.circle(g, p.x, p.y - 1, 3); g.fill(); if (p.wave > 0) { g.strokeStyle = p.c; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x + 4, p.y); g.lineTo(p.x + 8, p.y - 7 + Math.sin(t * 14) * 2); g.stroke(); } }
    for (const tr of trains) { const n = tr.cars.length; for (let i = n; i >= 0; i--) { const p = posAt(tr.d - i * 40); drawCar(g, tr.cars[i - 1], p.x, p.y, p.a, i === 0, t); } }
    for (const p of puffs) { const k = p.t / 2.2; g.fillStyle = `rgba(245,245,250,${0.7 * (1 - k)})`; U.circle(g, p.x, p.y, 4 + k * 14); g.fill(); }
    if (m.power > 0.05) { g.save(); g.translate(m.x, m.y); g.globalAlpha = m.power; g.rotate(-0.5); g.fillStyle = '#c0c4cc'; g.beginPath(); g.roundRect(-14, -5, 24, 10, 4); g.fill(); g.fillStyle = '#9aa0aa'; U.circle(g, 8, 0, 7); g.fill(); g.fillStyle = '#333'; U.circle(g, 8, 0, 3); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-20, -2, 8, 4); g.restore(); }
  }
  function click(x, y) { for (const tr of trains) { const p = posAt(tr.d); for (let i = 0; i < 8; i++) puffs.push({ x: p.x, y: p.y, t: 0, vx: U.rand(-30, 30), vy: U.rand(-40, -10) }); } for (const p of people) p.wave = 2.5; E.say(x, y, U.pick(['TOOOOT!', 'everyone wave!', 'choo choo, baby']), 1.8); }
  return { update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

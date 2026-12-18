'use strict';
// AUTUMN TREEHOUSES art: the "golden afternoon" backdrop (mountains, a castle on its crag, a mirror lake with a
// village on the far shore, patchwork farmland) plus the leaf clumps of the treehouse trees. Everything here is
// painted once into cached layers; nothing runs per frame.
const AutumnArt = (() => {
const TW = Math.PI * 2;
function kit(g, W, H, seed) {
  const r = U.rng(seed), u = H / 1080, rnd = (a, b) => a + r() * (b - a), pick = (a) => a[(r() * a.length) | 0];
  const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const poly = (c, pts) => { g.fillStyle = c; path(pts); g.fill(); };
  const vgrad = (y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
  const band = (y0, y1, stops) => { g.fillStyle = vgrad(y0, y1, stops); g.fillRect(0, y0, W, y1 - y0); };
  const disc = (c, x, y, q) => { g.fillStyle = c; U.circle(g, x, y, Math.max(0.1, q)); g.fill(); };
  const oval = (c, x, y, a, b, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), rot, 0, TW); g.fill(); };
  const line = (c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const mix = (a, b, t) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const jag = (a, b, rough, depth = 5) => { if (!depth) return [a, b]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 + rnd(-0.4, 0.4) * len * rough, (a[1] + b[1]) / 2 + rnd(-0.6, 0.6) * len * rough]; return jag(a, m, rough, depth - 1).concat(jag(m, b, rough, depth - 1).slice(1)); };
  const mist = (y, h, rgb, a) => band(y - h, y + h * 0.6, [[0, `rgba(${rgb},0)`], [0.62, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
  const cloud = (x, y, len, th, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - len / 2, y); g.bezierCurveTo(x - len * 0.2, y - th, x + len * 0.1, y - th * 0.4, x + len / 2, y - th * 0.1); g.bezierCurveTo(x + len * 0.18, y + th * 0.25, x - len * 0.15, y + th * 0.55, x - len / 2, y); g.fill(); };
  // towering cumulus: a flat-bottomed heap of puffs, lit from the upper right
  const cumulus = (x, y, w, h, base, lit) => { const puffs = [];
    for (const [f, hh, q] of [[-0.36, 0.1, 0.1], [-0.22, 0.3, 0.15], [-0.04, 0.56, 0.2], [0.15, 0.4, 0.17], [0.31, 0.18, 0.12], [0.43, 0.06, 0.075], [-0.45, 0.04, 0.065], [-0.13, 0.1, 0.17], [0.07, 0.1, 0.18], [0.26, 0.05, 0.12], [-0.29, 0.03, 0.11]]) { const px = x + (f + rnd(-0.03, 0.03)) * w, py = y - hh * h - q * w * 0.25, pr = q * w * rnd(0.85, 1.1); puffs.push([px, py, pr]); for (let i = 0; i < 6; i++) { const a = -Math.PI * rnd(0.05, 0.95); puffs.push([px + Math.cos(a) * pr * 0.85, py + Math.sin(a) * pr * 0.8, pr * rnd(0.28, 0.5)]); } }
    const union = () => { g.beginPath(); for (const [a, b, q] of puffs) { g.moveTo(a + q, b); g.arc(a, b, q, 0, TW); } g.moveTo(x + w * 0.52, y - w * 0.03); g.ellipse(x, y - w * 0.03, w * 0.52, w * 0.075, 0, 0, TW); };
    g.save(); g.beginPath(); g.rect(x - w, y - h - w, w * 2, h + w); g.clip(); union(); g.clip(); g.fillStyle = base; g.fillRect(x - w, y - h - w, w * 2, h + w * 2);
    for (const [a, b, q] of puffs) disc(mix(base, lit, 0.5), a + q * 0.1, b - q * 0.14, q * 0.9); for (const [a, b, q] of puffs) disc(lit, a + q * 0.22, b - q * 0.3, q * 0.66);
    g.fillStyle = vgrad(y - h * 0.42, y, [[0, base + '00'], [1, base + 'ee']]); g.fillRect(x - w, y - h * 0.42, w * 2, h * 0.45); g.restore(); };
  const peak = (cx, top, base, wl, wr, c, light = 1, snow = 0) => {
    const apex = [cx, top], L = jag(apex, [cx - wl, base], 0.13), R = jag(apex, [cx + wr, base], 0.13), spine = jag(apex, [cx - light * (wl + wr) * 0.06, base], 0.2);
    const body = L.slice().reverse().concat(R.slice(1)), dark = (light > 0 ? L : R).concat(spine.slice().reverse()), hgt = base - top;
    poly(c.lit, body); poly(c.shade, dark);
    g.save(); path(body); g.clip();
    if (snow) { const sn = [], n = Math.max(14, Math.round((wl + wr) / (30 * u))) | 1, x0 = cx - wl, x1 = cx + wr; for (let i = 0; i <= n; i++) { const x = U.lerp(x0, x1, i / n), near = 1 - Math.abs(x - cx) / Math.max(wl, wr); sn.push([x + rnd(-8, 8) * u, top + hgt * snow * (i % 2 ? rnd(0.75, 1.35) : rnd(0.5, 0.82)) * (0.55 + near * 0.55)]); } const cap = [[x0 - 20, top - 20]].concat(sn, [[x1 + 20, top - 20]]); poly(c.snow, cap); g.save(); path(dark); g.clip(); poly(c.snowShade, cap); g.restore(); }
    for (let i = 0; i < 24; i++) { const f = rnd(0.15, 0.95), side = r() < 0.5 ? -1 : 1, x = cx + side * rnd(0.04, 0.8) * (side < 0 ? wl : wr) * f, y = top + hgt * f, len = rnd(0.05, 0.15) * hgt; poly(side === -light ? c.shade : c.lit, [[x, y], [x + side * len * 0.55, y + len], [x + side * len * 0.18, y + len * 0.55]]); }
    g.restore();
    g.strokeStyle = c.rim; g.lineWidth = 1.8 * u; g.beginPath(); const lit = light > 0 ? R : L; lit.slice(0, Math.ceil(lit.length * 0.6)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  };
  const ridgeY = (pts, x) => { const f = x / W; let i = 0; while (i < pts.length - 2 && f > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], t = U.clamp((f - a[0]) / (b[0] - a[0]), 0, 1); return H * U.lerp(a[1], b[1], t * t * (3 - 2 * t)); };
  const land = (pts, col) => { const ln = []; for (let x = -10; x <= W + 10; x += 8) ln.push([x, ridgeY(pts, x)]); poly(col, [[-10, H]].concat(ln, [[W + 10, H]])); };
  const ribbon = (col, pts) => { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], nx = -(b[1] - a[1]), ny = b[0] - a[0], d = Math.hypot(nx, ny) || 1, hw = pts[i][2] / 2; L.push([pts[i][0] + nx / d * hw, pts[i][1] + ny / d * hw * 0.35]); R.push([pts[i][0] - nx / d * hw, pts[i][1] - ny / d * hw * 0.35]); } poly(col, L.concat(R.reverse())); };
  // smooth a [xFrac, yFrac, width] river path
  const curve = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; for (let s = 0; s < 14; s++) { const t = s / 14, c = (k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t); out.push([c(0) * W, c(1) * H, c(2) * u]); } } const l = pts[pts.length - 1]; out.push([l[0] * W, l[1] * H, l[2] * u]); return out; };
  return { r, u, rnd, pick, path, poly, vgrad, band, disc, oval, line, mix, jag, mist, cloud, cumulus, peak, ridgeY, land, ribbon, curve };
}

const DAYFIELDS = [['#e8b84a', '#c8902c'], ['#d98a34', '#b4641e'], ['#9aa044', '#7a8232'], ['#f0cc66', '#d0a43c'], ['#a85a34', '#874024'], ['#c8b052', '#a68c34']];
// castle on a rocky crag; `base` is the foot of the walls, `foot` the line where the crag meets water or land
function castleCrag(k, g, cx, base, foot, s, c, lights) {
  const { u, poly, line } = k;
  // one continuous crag: narrow shelf under the walls, broken flanks widening to the waterline
  const hh = foot - base, flank = (pts) => { let out = [pts[0]]; for (let n = 1; n < pts.length; n++) out = out.concat(k.jag(pts[n - 1], pts[n], 0.16, 4).slice(1)); return out; };
  const at = (dx, f) => [cx + dx * s, base + hh * f];
  const left = flank([at(-72, -0.02), at(-90, 0.2), at(-104, 0.46), at(-142, 0.68), at(-200, 1)]), right = flank([at(86, -0.02), at(103, 0.24), at(112, 0.5), at(152, 0.7), at(212, 1)]);
  const spine = flank([at(30, 0), at(52, 0.28), at(30, 0.55), at(62, 0.78), at(48, 1)]);
  poly(c.crag.lit, left.slice().reverse().concat(right)); poly(c.crag.shade, c.crag.light > 0 ? left.concat(flank([at(-26, 0), at(-46, 0.35), at(-30, 0.62), at(-60, 1)]).reverse()) : spine.concat(right.slice().reverse()));
  for (const [dx, f, w, h] of [[-62, 0.1, 15, 0.3], [-24, 0.22, 11, 0.24], [10, 0.08, 13, 0.34], [-96, 0.52, 17, 0.28], [-44, 0.58, 12, 0.3], [78, 0.3, 12, 0.26], [102, 0.66, 16, 0.24], [-140, 0.76, 14, 0.18]]) poly(c.crag.shade, [at(dx, f), at(dx + w, f + 0.05), at(dx + w * 0.35, f + h)]);
  line(c.crag.rim, 1.6 * u, c.crag.light > 0 ? right.slice(0, 34) : left.slice(0, 34));
  const wins = [];
  const tower = (x, w, h) => { poly(c.wall, [[x, base], [x, base - h], [x + w, base - h], [x + w, base]]); poly(c.wallLit, [[x, base], [x, base - h], [x + w * 0.5, base - h], [x + w * 0.5, base]]); poly(c.roof, [[x - 3 * s, base - h], [x + w / 2, base - h - w * 1.7], [x + w + 3 * s, base - h]]); line(c.roof, 1.4 * s, [[x + w / 2, base - h - w * 1.7], [x + w / 2, base - h - w * 2.3]]); poly('#c9503c', [[x + w / 2, base - h - w * 2.3], [x + w / 2 + 11 * s, base - h - w * 2.15], [x + w / 2, base - h - w * 2]]); for (let y = base - h + 10 * s; y < base - 14 * s; y += 18 * s) wins.push([x + w * 0.4, y]); };
  poly(c.wall, [[cx - 56 * s, base + 2 * s], [cx - 56 * s, base - 34 * s], [cx + 66 * s, base - 34 * s], [cx + 66 * s, base + 2 * s]]); for (let x = cx - 56 * s; x < cx + 62 * s; x += 11 * s) { g.fillStyle = c.wall; g.fillRect(x, base - 40 * s, 6 * s, 7 * s); }
  tower(cx - 66 * s, 22 * s, 62 * s); tower(cx - 16 * s, 34 * s, 92 * s); tower(cx + 22 * s, 18 * s, 66 * s); tower(cx + 60 * s, 22 * s, 48 * s);
  for (let x = cx - 40 * s; x < cx + 56 * s; x += 19 * s) wins.push([x, base - 20 * s]);
  g.fillStyle = c.roof; for (const [x, y] of wins) { g.fillRect(x, y, 4 * s, 8 * s); lights.push([x + 2 * s, y + 4 * s, 9 * s]); }
}
// mirror everything above `wl` into the water down to the bottom of the screen (the near shore is painted over it)
function mirrorLake(k, g, W, H, wl, o) {
  const { u, rnd, line, band } = k;
  const S = g.canvas.width / W, cv = g.canvas, dh = H - wl;
  const snap = document.createElement('canvas'); snap.width = cv.width; snap.height = Math.ceil(wl * S); snap.getContext('2d').drawImage(cv, 0, 0);
  for (let y = 0; y < dh; y += 3 * u) { const t = y / dh, srcY = Math.max(0, wl - y * 1.35 - 3 * u), off = Math.sin(y / (5.5 * u)) * (1 + t * 8) * u + rnd(-1, 1) * u; g.drawImage(snap, 0, srcY * S, cv.width, Math.max(1, 3 * u * S), off - 12 * u, wl + y, W + 24 * u, 3.6 * u); }
  band(wl, H, [[0, `rgba(${o.tint},.16)`], [0.35, `rgba(${o.tint},.36)`], [1, `rgba(${o.tint},.68)`]]);
  for (let i = 0; i < 220; i++) { const t = Math.pow(k.r(), 1.3), y = wl + t * dh * 0.6, x = o.sx + rnd(-1, 1) * (30 + t * 200) * u, l = rnd(8, 36 + t * 40) * u; line(`rgba(${o.glint},${rnd(0.35, 0.85)})`, rnd(1, 2.4) * u, [[x - l / 2, y], [x + l / 2, y]]); }
  for (let i = 0; i < 150; i++) { const t = k.r(), x = k.r() * W, y = wl + t * dh * 0.65, l = rnd(16, 90) * u; line(`rgba(${o.glint},${rnd(0.1, 0.3)})`, 1.2 * u, [[x, y], [x + l, y]]); }
  line(`rgba(${o.glint},.75)`, 1.4 * u, [[0, wl], [W, wl]]);
}
// patchwork fields filling everything below the shore line `shore` ([xFrac, yFrac] points)
function fieldLand(k, g, W, H, shore, o) {
  const { u, rnd, poly, line, disc, path } = k;
  const edge = []; for (let x = -10; x <= W + 10; x += 8) edge.push([x, k.ridgeY(shore, x)]);
  const region = [[-10, H + 20]].concat(edge, [[W + 10, H + 20]]);
  line(o.bank, 9 * u, edge);
  g.save(); path(region); g.clip(); poly(o.base, region);
  const vx = W * 0.5, vy = H * 0.5, bandsY = [0.655, 0.7, 0.735, 0.776, 0.83, 0.9, 1.06];
  let prev = 9;
  for (let b = 0; b < bandsY.length - 1; b++) {
    const y0 = bandsY[b], y1 = bandsY[b + 1], ph = rnd(0, 9), amp = 0.006 + b * 0.004, haze = Math.max(0, o.haze - b * 0.1);
    const top = (x) => H * (y0 + Math.sin(x / W * 7 + ph) * amp + Math.sin(x / W * 17 + ph * 2) * amp * 0.35);
    for (let x = -W * 0.15; x < W * 1.15;) {
      const w = rnd(0.08, 0.19) * W * (0.6 + b * 0.16), sk = (v) => v + (v - vx) * (H * y1 - H * y0) / (H * y0 - vy) * 0.75, x2 = x + w;
      let ci; do { ci = (k.r() * o.fields.length) | 0; } while (ci === prev); prev = ci;
      const col = o.fields[ci].map((c) => k.mix(c, o.air, haze));
      const pts = []; for (let i = 0; i <= 10; i++) { const xx = U.lerp(x, x2, i / 10); pts.push([xx, top(xx)]); } pts.push([sk(x2), H * 1.1], [sk(x), H * 1.1]);
      poly(col[0], pts); g.save(); path(pts); g.clip();
      if (k.r() < 0.75) for (let f = x; f < x2; f += (7 + b * 3) * u) line(col[1], (1 + b * 0.7) * u, [[f, top(f) - 8], [vx + (f - vx) * (H * 1.1 - vy) / (top(f) - vy), H * 1.1]]);
      else for (let i = 0; i < 80 + b * 30; i++) disc(col[1], U.lerp(x, sk(x2), k.r()), U.lerp(H * y0, H * Math.min(1, y1 + 0.03), k.r()), (1 + b * 0.7) * u);
      g.restore();
      x = x2;
    }
  }
  g.restore();
}
function mill(k, g, x, y, s, anim) {
  const { poly } = k;
  k.oval('rgba(80,40,20,.3)', x, y + 2 * k.u, s * 0.6, s * 0.09);
  poly('#f2e2c4', [[x - s * 0.3, y], [x - s * 0.18, y - s * 1.1], [x + s * 0.18, y - s * 1.1], [x + s * 0.3, y]]); poly('#c8a890', [[x - s * 0.3, y], [x - s * 0.18, y - s * 1.1], [x - s * 0.02, y - s * 1.1], [x - s * 0.04, y]]); poly('#8a3e30', [[x - s * 0.24, y - s * 1.08], [x, y - s * 1.42], [x + s * 0.24, y - s * 1.08]]); g.fillStyle = '#6a3a2a'; g.fillRect(x - s * 0.06, y - s * 0.28, s * 0.13, s * 0.28);
  anim.mills.push({ x, y: y - s * 1.12, s });   // the sails turn every frame (sailSprite)
}
// the four sails + hub of a mill, centred, unrotated; spun per frame by the autumn mode
function sailSprite(s, u) {
  return U.sprite(Math.ceil(s * 2.1 + 6), (g) => {
    const line = (c, w, a, b) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); line('#5a342a', s * 0.04, [0, 0], [s * 0.95, 0]); g.fillStyle = 'rgba(255,240,214,.96)'; g.beginPath(); g.moveTo(s * 0.22, 0); g.lineTo(s * 0.95, 0); g.lineTo(s * 0.95, s * 0.2); g.lineTo(s * 0.22, s * 0.15); g.closePath(); g.fill(); for (let f = 0.3; f < 0.95; f += 0.13) line('#8a5a40', u, [s * f, 0], [s * f, s * 0.18]); g.restore(); }
    g.fillStyle = '#5a342a'; U.circle(g, 0, 0, s * 0.07); g.fill();
  });
}
function bale(k, x, y, s) { const { u } = k; k.oval('rgba(90,50,20,.3)', x - s * u * 0.4, y + 2 * u, s * u * 1.5, s * u * 0.28); k.oval('#c08a2a', x, y - s * u * 0.72, s * u, s * u * 0.76); k.oval('#f2c858', x + s * u * 0.22, y - s * u * 0.78, s * u * 0.6, s * u * 0.6); k.oval('#d8a63a', x + s * u * 0.22, y - s * u * 0.78, s * u * 0.2, s * u * 0.2); }
// the lone rower on the lake, drawn every frame; p = stroke phase 0..1 (0-.55 blade in the water, then recovery)
function rower(g, x, y, u, p) {
  const s = 28 * u, sh = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); };
  const line = (c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); };
  const pull = p < 0.55, q = pull ? p / 0.55 : (p - 0.55) / 0.45, e = q * q * (3 - 2 * q);
  const dx = pull ? U.lerp(14, -24, e) : U.lerp(-24, 14, e), bladeY = pull ? 9 : 2 - Math.sin(q * Math.PI) * 4;
  const px = x + 2 * u, py = y - 6 * u, bx = x + dx * u, by = y + bladeY * u, hx = px - (bx - px) * 0.32, hy = py - (by - py) * 0.32 - 4 * u, lean = -dx * 0.16 * u;
  for (let i = 1; i < 6; i++) line(`rgba(255,236,214,${0.5 - i * 0.07})`, 1.3 * u, [[x - (30 + i * 28) * u, y + (4 + i * 3) * u], [x - (8 + i * 22) * u, y + (2 + i) * u]]);
  if (pull) for (let i = 0; i < 2; i++) line(`rgba(255,240,220,${0.45 - i * 0.2})`, 1.2 * u, [[bx - (3 + i * 5) * u, y + (5 + i * 2) * u], [bx + (4 - i * 3) * u, y + (5 + i * 2) * u]]);
  sh('#3a162c', [[x - s, y - s * 0.22], [x + s * 1.05, y - s * 0.26], [x + s * 0.7, y + s * 0.12], [x - s * 0.7, y + s * 0.12]]); line('#ffd0a0', 1.4 * u, [[x - s, y - s * 0.22], [x + s * 1.05, y - s * 0.26]]);
  line('#33142a', 6 * u, [[x - 2 * u, y - 7 * u], [x + lean, y - 17 * u]]); line('#33142a', 2.2 * u, [[x + lean, y - 15 * u], [hx, hy]]);
  g.fillStyle = '#33142a'; U.circle(g, x + lean * 1.1, y - 22 * u, 5 * u); g.fill();
  // near-side oar, in front of the hull: light wood with a dark edge so it never melts into the boat
  line('#2a1020', 3.4 * u, [[bx, by], [hx, hy]]); line('#d8a060', 1.8 * u, [[bx, by], [hx, hy]]);
  { const a = Math.atan2(by - py, bx - px); g.save(); g.translate(bx, by); g.rotate(a); g.fillStyle = '#2a1020'; g.beginPath(); g.ellipse(-3 * u, 0, 6 * u, 2.6 * u, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8a060'; g.beginPath(); g.ellipse(-3 * u, 0, 5 * u, 1.7 * u, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.fillStyle = '#2a1020'; U.circle(g, px, py, 1.6 * u); g.fill();
}

const LEAFSETS = [['#8e2a1e', '#cc432a', '#f27c3a'], ['#a84e18', '#e8822a', '#ffb84c'], ['#a87618', '#e6ae30', '#ffe070'], ['#661c32', '#982e42', '#cc5258'], ['#8c4018', '#c8621f', '#ee9440'], ['#56661f', '#8c982e', '#c4c850']];
// a whole tree with its own shadow, trunk, branches and a leafy crown. returns nothing; footprint = treeBox()
const treeBox = (x, y, h, kind) => { const w = h * (kind === 'poplar' ? 0.2 : kind === 'fir' ? 0.27 : kind === 'birch' ? 0.3 : 0.44); return [x - w, y - h, x + w, y + h * 0.04]; };
function fineTree(k, g, x, y, h, kind, pal) {
  const { u, rnd, poly, line, disc, oval, mix } = k, [dk, md, lt] = pal;
  oval('rgba(60,34,12,.3)', x - h * 0.16, y, h * (kind === 'poplar' ? 0.24 : 0.42), h * 0.065);
  if (kind === 'fir') { poly('#4a2e1c', [[x - h * 0.03, y], [x - h * 0.02, y - h * 0.2], [x + h * 0.02, y - h * 0.2], [x + h * 0.03, y]]); for (let i = 0; i < 6; i++) { const t = i / 6, by = y - h * (0.12 + t * 0.66), ww = h * 0.26 * (1 - t * 0.74), tip = by - h * 0.25; poly('#1f3a30', [[x - ww, by], [x, tip], [x + ww, by], [x + ww * 0.45, by - h * 0.025], [x, by + h * 0.018], [x - ww * 0.45, by - h * 0.025]]); poly('#3d6448', [[x, tip], [x + ww, by], [x + ww * 0.45, by - h * 0.025], [x + ww * 0.1, by]]); } return; }
  const birch = kind === 'birch', tw = h * (birch ? 0.022 : 0.045), bark = birch ? '#efe6d4' : '#5a3620';
  poly(bark, [[x - tw * 1.7, y + 1], [x - tw, y - h * 0.12], [x - tw * 0.6, y - h * 0.62], [x + tw * 0.6, y - h * 0.62], [x + tw, y - h * 0.12], [x + tw * 1.7, y + 1]]);
  poly(birch ? '#c4b8a4' : '#3c2214', [[x - tw * 1.7, y + 1], [x - tw, y - h * 0.12], [x - tw * 0.6, y - h * 0.62], [x - tw * 0.05, y - h * 0.62], [x - tw * 0.2, y + 1]]);
  if (birch) for (let i = 0; i < 6; i++) line('#4a3a30', Math.max(0.8, h * 0.012), [[x - tw * 0.9, y - h * (0.07 + i * 0.075)], [x + tw * rnd(-0.1, 0.8), y - h * (0.075 + i * 0.075)]]);
  for (const sd of [-1, 1]) line(bark, Math.max(0.8, tw * 0.8), [[x, y - h * 0.27], [x + sd * h * 0.11, y - h * 0.4], [x + sd * h * 0.17, y - h * 0.52]]);
  // lobes: [dx, dy, radius] in tree heights
  const lobes = kind === 'poplar' ? [[0, -0.36, 0.15], [-0.04, -0.5, 0.15], [0.04, -0.62, 0.14], [-0.01, -0.74, 0.12], [0.01, -0.85, 0.095], [0, -0.93, 0.06]]
    : birch ? [[-0.13, -0.52, 0.12], [0.13, -0.57, 0.12], [-0.06, -0.71, 0.13], [0.08, -0.8, 0.12], [0, -0.9, 0.095], [0.15, -0.43, 0.075], [-0.15, -0.39, 0.065]]
    : kind === 'maple' ? [[-0.25, -0.5, 0.16], [0.25, -0.52, 0.16], [-0.14, -0.68, 0.18], [0.15, -0.7, 0.18], [0, -0.82, 0.17], [0, -0.52, 0.2]]
    : [[-0.2, -0.47, 0.16], [0.2, -0.48, 0.16], [-0.16, -0.66, 0.17], [0.17, -0.65, 0.17], [0.01, -0.79, 0.2], [0, -0.55, 0.22]];
  for (const [a, b, q] of lobes) {
    const cx = x + a * h + rnd(-0.012, 0.012) * h, cy = y + b * h, rr = q * h;
    const blob = (ox, oy, sc, col) => { g.fillStyle = col; g.beginPath(); g.arc(cx + ox, cy + oy, rr * sc * 0.88, 0, TW); const n = 11; for (let i = 0; i < n; i++) { const an = i / n * TW + a * 7, px = cx + ox + Math.cos(an) * rr * sc * 0.8, py = cy + oy + Math.sin(an) * rr * sc * 0.76, pr = rr * sc * 0.27; g.moveTo(px + pr, py); g.arc(px, py, pr, 0, TW); } g.fill(); };
    blob(0, 0, 1, dk); blob(rr * 0.14, -rr * 0.16, 0.8, md); blob(rr * 0.32, -rr * 0.36, 0.44, mix(md, lt, 0.62));
    if (h > 30 * u) for (let i = 0; i < 9; i++) { const an = rnd(0, TW), d = Math.sqrt(k.r()) * rr * 0.85, px = cx + Math.cos(an) * d, py = cy + Math.sin(an) * d, up = Math.cos(an) - Math.sin(an) > 0.2; oval(up ? lt : mix(dk, '#2a1008', 0.25), px, py, h * 0.02, h * 0.012, rnd(-1, 1)); }
  }
}
// a country house seen slightly from the side: gable end on the left, long wall and pitched roof to the right
const homeBox = (x, y, w) => [x - w * 0.58, y - w * 1.02, x + w * 0.58, y + w * 0.06];
function home(k, g, x, y, w, o, lights) {
  const { u, poly, line, disc, oval, mix } = k, wh = w * (o.barn ? 0.42 : 0.4), x0 = x - w / 2, xm = x0 + w * 0.36, x1 = x + w / 2, top = y - wh;
  oval('rgba(60,34,12,.32)', x - w * 0.12, y + 1, w * 0.66, w * 0.07);
  poly(o.wall, [[xm, y], [xm, top], [x1, top], [x1, y]]);
  const apex = [(x0 + xm) / 2, top - w * 0.28], gwall = mix(o.wall, '#4a2038', 0.26);
  poly(gwall, o.barn ? [[x0, y], [x0, top], [x0 + w * 0.05, top - w * 0.18], [apex[0], apex[1]], [xm - w * 0.05, top - w * 0.18], [xm, top], [xm, y]] : [[x0, y], [x0, top], apex, [xm, top], [xm, y]]);
  const ridge = [x1 - w * 0.08, apex[1]];
  poly(o.roof, [[apex[0], apex[1]], ridge, [x1 + w * 0.06, top + w * 0.025], [xm, top + w * 0.025]]);
  for (let i = 1; i < 5; i++) { const t = i / 5; line('rgba(60,20,20,.28)', Math.max(0.7, w * 0.012), [[U.lerp(apex[0], xm, t), U.lerp(apex[1], top, t)], [U.lerp(ridge[0], x1 + w * 0.06, t), U.lerp(ridge[1], top, t)]]); }
  line(o.trim, Math.max(1, w * 0.028), o.barn ? [[x0 - w * 0.03, top + w * 0.02], [x0 + w * 0.05, top - w * 0.18], apex, [xm - w * 0.05, top - w * 0.18], [xm + w * 0.01, top + w * 0.02]] : [[x0 - w * 0.04, top + w * 0.025], apex, [xm + w * 0.01, top + w * 0.02]]);
  line(mix(o.roof, '#ffffff', 0.35), Math.max(0.8, w * 0.016), [apex, ridge]);
  g.fillStyle = '#8a7468'; g.fillRect(x0, y - w * 0.035, w, w * 0.045);
  const pane = (px, py, pw, ph) => { lights.push([px + pw / 2, py + ph / 2, Math.max(7, pw * 1.7)]); g.fillStyle = o.trim; g.fillRect(px - pw * 0.18, py - ph * 0.14, pw * 1.36, ph * 1.28); g.fillStyle = '#5a7890'; g.fillRect(px, py, pw, ph); g.fillStyle = 'rgba(255,230,180,.75)'; g.fillRect(px + pw * 0.55, py, pw * 0.45, ph * 0.5); g.fillStyle = o.trim; g.fillRect(px + pw * 0.45, py, pw * 0.1, ph); };
  if (o.barn) {
    const dw = w * 0.2, dh = wh * 0.72, dx = x0 + w * 0.08; g.fillStyle = '#5a2620'; g.fillRect(dx, y - dh, dw, dh); for (const p of [[[dx, y - dh], [dx + dw, y]], [[dx + dw, y - dh], [dx, y]], [[dx, y - dh], [dx + dw, y - dh]], [[dx + dw / 2, y - dh], [dx + dw / 2, y]]]) line(o.trim, Math.max(0.8, w * 0.016), p);
    pane(apex[0] - w * 0.035, top - w * 0.12, w * 0.07, w * 0.08); for (let i = 0; i < 3; i++) pane(xm + w * (0.1 + i * 0.18), top + wh * 0.3, w * 0.075, wh * 0.28);
  } else {
    if (o.timber) { for (const t of [0, 0.34, 0.68, 1]) line(o.timber, Math.max(0.8, w * 0.018), [[U.lerp(xm, x1, t), top], [U.lerp(xm, x1, t), y]]); line(o.timber, Math.max(0.8, w * 0.018), [[x0, top], [x1, top]]); line(o.timber, Math.max(0.8, w * 0.014), [[x0, top], [xm, y - wh * 0.05]]); }
    g.fillStyle = '#6a3824'; g.beginPath(); g.roundRect(x0 + w * 0.12, y - wh * 0.62, w * 0.11, wh * 0.62, [w * 0.05, w * 0.05, 0, 0]); g.fill(); disc('#ffd880', x0 + w * 0.2, y - wh * 0.28, w * 0.012);
    pane(apex[0] - w * 0.035, top - w * 0.1, w * 0.07, w * 0.075);
    for (const t of [0.14, 0.43, 0.72]) { const px = U.lerp(xm, x1, t); pane(px, top + wh * 0.28, w * 0.085, wh * 0.34); if (w > 46 * u) { g.fillStyle = o.shut; g.fillRect(px - w * 0.04, top + wh * 0.28, w * 0.022, wh * 0.34); g.fillRect(px + w * 0.103, top + wh * 0.28, w * 0.022, wh * 0.34); g.fillStyle = '#6a3a22'; g.fillRect(px - w * 0.015, top + wh * 0.68, w * 0.115, wh * 0.09); for (let i = 0; i < 4; i++) disc(['#e8503a', '#ffc040'][i % 2], px + w * (0.0 + i * 0.028), top + wh * 0.66, w * 0.014); } }
    const chx = U.lerp(apex[0], ridge[0], 0.72), chy = apex[1]; g.fillStyle = '#9a5a46'; g.fillRect(chx, chy - w * 0.14, w * 0.07, w * 0.18); g.fillStyle = '#6a3a30'; g.fillRect(chx - w * 0.008, chy - w * 0.155, w * 0.086, w * 0.03);
    if (o.smoke) for (let i = 0; i < 5; i++) { const sx2 = chx + w * (0.035 - i * 0.022 - i * i * 0.006), sy2 = chy - w * (0.185 + i * 0.052), q = w * (0.026 + i * 0.008); disc('rgba(250,246,240,' + (0.75 - i * 0.13) + ')', sx2, sy2, q); disc('rgba(250,246,240,' + (0.5 - i * 0.09) + ')', sx2 + q * 0.8, sy2 - q * 0.3, q * 0.7); }
  }
}
const STYLES = [
  { wall: '#f6e6c8', roof: '#a8402c', trim: '#fff6e2', shut: '#3e6a70', timber: '#7a4a30' },
  { wall: '#e8b878', roof: '#6a3a4c', trim: '#fff2da', shut: '#8a3428' },
  { wall: '#f2d8b4', roof: '#b85c28', trim: '#fff6e2', shut: '#56703a' },
  { wall: '#c8d4d0', roof: '#8a3434', trim: '#fffaf0', shut: '#7a4a30' },
  { wall: '#b83c2c', roof: '#5a2c34', trim: '#fbe8cc', shut: '#fbe8cc', barn: true },
];

// the whole backdrop. `floor` is the lowest line a tree may stand on; returns the window positions
function paint(g, W, H, floorY, anim) {
  const k = kit(g, W, H, 71), { u, rnd, band, mist, peak, disc, line, poly, oval, mix } = k;
  // sizes follow the screen height, but shrink on narrow screens so the layout never crowds itself
  const v = Math.min(u, W / 1920), lights = [];
  const wl = 0.675, floor = Math.min(floorY - 12 * u, H), air = '#d0ccae';
  band(0, H, [[0, '#2f6fb4'], [0.3, '#66a8d6'], [0.5, '#bfe0e0'], [0.62, '#fbe6b4'], [1, '#fbe6b4']]);
  U.glow(g, W * 0.86, H * 0.15, H * 0.5, 'rgba(255,236,180,A)', 0.75); disc('#fff8de', W * 0.86, H * 0.15, H * 0.05);
  for (const [x, y, l, h] of [[0.25, 0.52, 660, 300], [0.66, 0.53, 480, 190], [0.97, 0.5, 360, 140], [0.55, 0.16, 260, 75], [0.06, 0.22, 230, 64]]) k.cumulus(W * x, H * y, l * u, h * u, '#aec4da', '#fff6e6');
  const far = { lit: '#7f9cc0', shade: '#617faa', rim: 'rgba(240,248,255,.8)', snow: '#f6fbff', snowShade: '#b4cae4' };
  for (const [x, t, a, b, sn] of [[0.06, 0.43, 340, 320, 0.28], [0.22, 0.52, 280, 300, 0.2], [0.45, 0.41, 340, 320, 0.3], [0.63, 0.53, 300, 300, 0.2], [0.86, 0.46, 320, 330, 0.26]]) peak(W * x, H * t, H * wl, a * u * 1.15, b * u * 1.15, far, x < 0.86 ? 1 : -1, sn);
  mist(H * 0.61, H * 0.085, '250,234,194', 0.7);
  const inter = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  // wooded slope whose trees never dip below the water and never stand in front of a building
  const slope = (pts, ground, haze, size, rows, keep, skip) => {
    k.land(pts, ground); const hp = LEAFSETS.slice(0, 5).map((p) => p.map((c) => mix(c, air, haze)));
    const list = [];
    for (let n = 0; n < rows; n++) for (let x = -10; x < W + 10; x += size * v * rnd(0.48, 0.72)) { if (skip.some(([a, b]) => x > a * W && x < b * W)) continue; const y = Math.min(k.ridgeY(pts, x) + (n * size * 0.55 * v / u + rnd(-3, 6)) * u, H * wl - rnd(3, 7) * u), h = size * v * rnd(0.75, 1.2); const st = Math.sin(x / (120 * u) + n * 1.7) + Math.sin(x / (47 * u) + n * 3.1); const kind = st > 1.1 ? 'fir' : r2() < 0.07 ? 'poplar' : 'oak'; if (keep.some((q) => y > q[3] - 8 * u && inter(treeBox(x, y, h, kind), q))) continue; list.push([x, y, h, kind, hp[Math.abs(Math.floor(st * 1.5 + 9)) % 5]]); }
    list.sort((a, b) => a[1] - b[1]); for (const t of list) fineTree(k, g, ...t);
  };
  const r2 = U.rng(907);
  slope([[0, 0.575], [0.2, 0.62], [0.42, 0.648], [0.55, 0.635], [0.7, 0.62], [0.86, 0.615], [1, 0.565]], '#b99668', 0.5, 23, 5, [], []);
  mist(H * 0.655, H * 0.05, '250,234,194', 0.65);
  // the castle crag meets the water; its flanks are left clear of the shore wood
  castleCrag(k, g, W * 0.27, H * 0.545, H * wl, v * 1.15, { crag: { lit: '#a89c9a', shade: '#7c7888', rim: 'rgba(255,248,225,.9)' }, light: 1, wall: '#d8c4a8', wallLit: '#f6e4c4', roof: '#8e4638' }, lights);
  // a few clusters rooted on soil ledges of the crag and along its foot
  for (const [dx, f, n, hh] of [[-170, 1, 6, 30], [175, 1, 7, 30], [-30, 1, 5, 24]]) { const cx = W * 0.27 + dx * v * 1.15, y = Math.min(H * 0.545 + H * (wl - 0.545) * f, H * wl - 4 * u); oval('#7a6a58', cx, y + 1, n * 8.5 * v, 4.5 * v); for (let q = 0; q < n; q++) fineTree(k, g, cx + (q - (n - 1) / 2) * 13 * v + rnd(-3, 3) * v, y + rnd(-2, 2) * u, hh * rnd(0.75, 1.15) * v, q % 4 === 3 ? 'fir' : 'oak', LEAFSETS[(q + n) % 5].map((c) => mix(c, '#c0b4b0', 0.22))); }
  // far-shore village and a few hillside houses
  const village = [[0.563, 0.668, 38, 1], [0.592, 0.664, 34, 2], [0.652, 0.667, 40, 0], [0.682, 0.664, 34, 3], [0.71, 0.668, 36, 1], [0.505, 0.669, 30, 2], [0.062, 0.632, 36, 0], [0.098, 0.652, 40, 2], [0.93, 0.645, 36, 1]];
  const keep = village.map(([x, y, w]) => homeBox(W * x, H * y, w * v * 1.15));
  keep.push([W * 0.61, H * 0.58, W * 0.636, H * 0.668]);
  slope([[0, 0.6], [0.1, 0.64], [0.2, 0.668], [0.36, 0.69], [0.64, 0.69], [0.82, 0.665], [1, 0.625]], '#a06a34', 0.2, 28, 3, keep, [[0.135, 0.41]]);
  for (const [x, y, w, st] of village.slice().sort((a, b) => a[1] - b[1])) home(k, g, W * x, H * y, w * v * 1.15, Object.assign({}, STYLES[st], { smoke: st % 2 === 0 }), lights);
  { const cx = W * 0.623, cy = H * 0.668; poly('#f4e2c0', [[cx - 13 * v, cy], [cx - 13 * v, cy - 58 * v], [cx + 13 * v, cy - 58 * v], [cx + 13 * v, cy]]); poly('#c8ac90', [[cx - 13 * v, cy], [cx - 13 * v, cy - 58 * v], [cx - 2 * v, cy - 58 * v], [cx - 2 * v, cy]]); poly('#8a3e30', [[cx - 17 * v, cy - 57 * v], [cx, cy - 96 * v], [cx + 17 * v, cy - 57 * v]]); disc('#fff8e8', cx, cy - 44 * v, 5 * v); line('#5a342a', 1.2 * v, [[cx, cy - 47 * v], [cx, cy - 44 * v], [cx + 3 * v, cy - 44 * v]]); g.fillStyle = '#6a3824'; g.beginPath(); g.roundRect(cx - 5 * v, cy - 17 * v, 10 * v, 17 * v, [5 * v, 5 * v, 0, 0]); g.fill(); line('#e8b84a', 1.4 * v, [[cx, cy - 96 * v], [cx, cy - 106 * v]]); line('#e8b84a', 1.4 * v, [[cx - 3.5 * v, cy - 102 * v], [cx + 3.5 * v, cy - 102 * v]]);  lights.push([cx, cy - 44 * v, 12 * v]); }
  // a stony bank along the water, so everything on the far shore stands on ground
  g.fillStyle = '#9a7456'; g.fillRect(0, H * wl - 4 * u, W, 4 * u); for (let x = 0; x < W; x += rnd(5, 13) * u) oval(k.pick(['#b89470', '#84604c', '#caa880']), x, H * wl - 2.5 * u, rnd(3, 7) * u, rnd(1.5, 3) * u);
  mirrorLake(k, g, W, H, H * wl, { tint: '36,92,140', glint: '255,250,226', sx: W * 0.86 });
  anim.rower = { y: H * 0.728, x0: -W * 0.06, x1: W * 0.58, u };
  const shore = [[0, 0.768], [0.14, 0.785], [0.32, 0.815], [0.46, 0.8], [0.58, 0.755], [0.68, 0.715], [0.82, 0.69], [1, 0.695]];
  fieldLand(k, g, W, H, shore, { bank: '#8a6434', base: '#c89c44', fields: DAYFIELDS, air, haze: 0.34, bare: true });
  const rd0 = k.curve([[0.79, 0.704, 5], [0.725, 0.735, 11], [0.745, 0.78, 20], [0.615, 0.825, 32], [0.53, 0.872, 44], [0.548, 0.918, 62], [0.537, 0.985, 90], [0.52, 1.05, 110]]), rd = rd0.map(([x, y, w]) => [x, y, w * v / u]);
  k.ribbon('#a8764a', rd.map(([x, y, w]) => [x, y, w * 1.25])); k.ribbon('#ecd09a', rd);
  // jetty and moored boats off the left farm
  { const jx = W * 0.15, jy = k.ridgeY(shore, jx); poly('#8a5a34', [[jx, jy + 4 * u], [jx + 20 * u, jy + 7 * u], [jx + 74 * u, jy - 24 * u], [jx + 62 * u, jy - 28 * u]]); for (let i = 1; i < 6; i++) line('#5a3420', 3 * u, [[jx + i * 13 * u, jy + (4 - i * 5.4) * u], [jx + i * 13 * u, jy + (17 - i * 5.4) * u]]); oval('rgba(14,40,66,.4)', jx + 103 * u, jy - 1 * u, 28 * u, 3.5 * u); poly('#7a3424', [[jx + 80 * u, jy - 12 * u], [jx + 126 * u, jy - 12 * u], [jx + 116 * u, jy - 2 * u], [jx + 90 * u, jy - 2 * u]]); line('#fbe8cc', 1.6 * u, [[jx + 80 * u, jy - 12 * u], [jx + 126 * u, jy - 12 * u]]); }
  // ------ everything standing on the near land: reserve ground, then paint back to front
  const taken = [], objs = [];
  const add = (y, box, paint) => { taken.push(box); objs.push([y, paint]); };
  taken.push([W * 0.142, H * 0.74, W * 0.222, H * 0.8]);
  for (const [x, y, s] of [[0.072, 0.868, 66, 0.35], [0.868, 0.79, 88, 0.62], [0.958, 0.728, 44, 0.9]]) add(H * y, [W * x - s * v * 1.02, H * y - s * v * 2.12, W * x + s * v * 1.02, H * y + 6 * u], () => mill(k, g, W * x, H * y, s * v, anim));
  for (const [x, y, w, st] of [[0.182, 0.862, 100, 0], [0.262, 0.884, 118, 4], [0.395, 0.866, 86, 2], [0.69, 0.862, 108, 1], [0.757, 0.842, 72, 4], [0.938, 0.872, 112, 4], [0.866, 0.882, 90, 3], [0.82, 0.718, 44, 2], [0.852, 0.712, 40, 0], [0.668, 0.742, 46, 3]]) add(H * y, homeBox(W * x, H * y, w * v), () => home(k, g, W * x, H * y, w * v, Object.assign({}, STYLES[st], { smoke: st !== 4 && st !== 3 }), lights));
  for (const [x, y, q] of [[0.325, 0.905, 19], [0.353, 0.893, 16], [0.64, 0.9, 22], [0.668, 0.912, 20], [0.785, 0.902, 18]]) add(H * y, [W * x - q * v * 1.9, H * y - q * v * 1.6, W * x + q * v * 1.2, H * y + 4 * u], () => bale(k, W * x, H * y, q * v / u));
  const roadHit = (b) => rd.some(([x, y, w]) => x > b[0] - w * 0.62 && x < b[2] + w * 0.62 && y > b[1] && y < b[3] + w * 0.22);
  const solid = taken.length;
  // post-and-rail fences: a run is built only if all of it is clear, so no stray stubs
  for (const [p, q] of [[[0.105, 0.895], [0.235, 0.914]], [[0.715, 0.886], [0.815, 0.868]], [[0.885, 0.908], [0.965, 0.9]], [[0.37, 0.912], [0.425, 0.917]]]) {
    const x0 = p[0] * W, y0 = p[1] * H, x1 = q[0] * W, y1 = q[1] * H, n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (17 * u))), box = [x0 - 4 * u, Math.min(y0, y1) - 16 * u, x1 + 4 * u, Math.max(y0, y1) + 3 * u];
    const segs = []; for (let i = 0; i < n; i++) segs.push([U.lerp(x0, x1, i / n), U.lerp(y0, y1, i / n), U.lerp(x0, x1, (i + 1) / n), U.lerp(y0, y1, (i + 1) / n)]);
    if (segs.some(([c, d, e, g2]) => { const sb = [c, Math.min(d, g2) - 14 * u, e, Math.max(d, g2)]; return roadHit(sb) || taken.slice(0, solid).some((t) => inter(sb, t)); })) { continue; }
    taken.push(box); objs.push([Math.max(y0, y1), () => { for (const d of [5, 11]) line('#9a6a3c', 2 * u, [[x0, y0 - d * u], [x1, y1 - d * u]]); for (const [c, d] of segs.concat([[x1, y1]])) line('#6a4426', 3.2 * u, [[c, d], [c, d - 14 * u]]); }]);
  }
  const spots = [];
  const plant = (x, y, h, kind, pal, tight = 0.42) => {
    const b = treeBox(x, y, h, kind);
    if (y > floor || y < k.ridgeY(shore, x) + 7 * u || roadHit(b) || taken.some((q) => inter(b, q))) return false;
    if (spots.some(([a, c, w]) => Math.abs(a - x) < (w + (b[2] - b[0])) * tight * 0.5 && Math.abs(c - y) < h * 0.12)) return false;
    spots.push([x, y, b[2] - b[0]]); objs.push([y, () => fineTree(k, g, x, y, h, kind, pal)]); return true;
  };
  const size = (y) => U.lerp(24, 112, U.clamp((y / H - 0.69) / 0.23, 0, 1)) * v;
  const kinds = ['oak', 'oak', 'maple', 'oak', 'poplar', 'birch', 'maple', 'fir'];
  const pickPal = (kind, i) => (kind === 'birch' ? LEAFSETS[2] : LEAFSETS[i % 5]);
  // orchard: neat rows of small trees between the middle cottage and the road
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) { const x = W * (0.436 + i * 0.022 - row * 0.006), y = H * (0.842 + row * 0.029); if (plant(x, y, size(y) * 0.46, 'oak', LEAFSETS[row === 1 ? 5 : 1], 0.6)) { const h = size(y) * 0.46; objs.push([y + 0.1, () => { for (let a = 0; a < 7; a++) disc('#e0342a', x + rnd(-0.28, 0.28) * h, y - h * rnd(0.42, 0.82), h * 0.045); }]); } }
  // groves: [x, y, spreadX, spreadY, trees, leaf colour]
  for (const [gx, gy2, sx, sy, n, c] of [[0.02, 0.9, 0.04, 0.02, 14, 0], [0.025, 0.84, 0.035, 0.025, 9, 1], [0.13, 0.9, 0.02, 0.012, 5, 2], [0.13, 0.825, 0.025, 0.012, 6, 3], [0.225, 0.835, 0.02, 0.012, 5, 1], [0.32, 0.845, 0.028, 0.015, 7, 0], [0.355, 0.915, 0.012, 0.006, 3, 2], [0.6, 0.785, 0.02, 0.012, 6, 2], [0.655, 0.8, 0.025, 0.012, 6, 0], [0.58, 0.905, 0.02, 0.01, 4, 1], [0.725, 0.9, 0.025, 0.012, 5, 3], [0.8, 0.815, 0.022, 0.015, 7, 4], [0.77, 0.725, 0.025, 0.008, 8, 1], [0.9, 0.716, 0.025, 0.008, 8, 3], [0.99, 0.76, 0.025, 0.02, 8, 2], [0.985, 0.895, 0.035, 0.022, 12, 0], [0.91, 0.82, 0.02, 0.012, 5, 1], [0.69, 0.762, 0.02, 0.008, 5, 4], [0.035, 0.775, 0.035, 0.008, 7, 2], [0.285, 0.825, 0.03, 0.008, 6, 3], [0.37, 0.825, 0.02, 0.006, 4, 1], [0.575, 0.86, 0.025, 0.02, 5, 2], [0.63, 0.745, 0.025, 0.006, 6, 0], [0.88, 0.76, 0.02, 0.008, 5, 0], [0.93, 0.78, 0.025, 0.012, 6, 1], [0.76, 0.775, 0.03, 0.01, 7, 3], [0.82, 0.915, 0.025, 0.006, 4, 4], [0.19, 0.915, 0.025, 0.006, 3, 4], [0.56, 0.808, 0.02, 0.008, 4, 0]]) {
    let got = 0; for (let t = 0; t < n * 9 && got < n; t++) { const x = W * (gx + rnd(-sx, sx)), y = H * (gy2 + rnd(-sy, sy)); const kind = k.pick(kinds); if (plant(x, y, size(y) * rnd(0.8, 1.12), kind, pickPal(kind, c + (k.r() < 0.25 ? 1 : 0)))) got++; }
  }
  // little clumps along the near water's edge
  for (let x = 20 * u; x < W; x += rnd(70, 150) * u) { const n = 1 + ((k.r() * 3) | 0), c = (k.r() * 5) | 0; for (let i = 0; i < n; i++) { const xx = x + i * rnd(15, 24) * u, y = k.ridgeY(shore, xx) + rnd(9, 16) * u; plant(xx, y, size(y) * rnd(0.55, 0.8), k.pick(kinds), LEAFSETS[c]); } }
  objs.sort((a, b) => a[0] - b[0]); for (const [, paint] of objs) paint();
  return lights;
}

// a clump of leaves for the big treehouse trees, in the same layered style as the trees behind them
function foliage(g, x, y, R, pal, r) {
  const [dk, md, lt] = pal, a0 = r() * TW;
  const blob = (ox, oy, sc, col) => { const rr = R * sc, n = Math.round(U.clamp(rr / 6, 9, 22)); g.fillStyle = col; g.beginPath(); g.arc(x + ox, y + oy, rr * 0.88, 0, TW); for (let i = 0; i < n; i++) { const an = a0 + i / n * TW, px = x + ox + Math.cos(an) * rr * 0.82, py = y + oy + Math.sin(an) * rr * 0.8, q = rr * (1.9 + r() * 0.9) / n; g.moveTo(px + q, py); g.arc(px, py, q, 0, TW); } g.fill(); };
  blob(0, 0, 1, dk); blob(R * 0.12, -R * 0.15, 0.8, md); blob(R * 0.3, -R * 0.36, 0.42, lt);
  const n = Math.round(U.clamp(R * R / 110, 8, 70));
  for (let i = 0; i < n; i++) { const an = r() * TW, d = Math.sqrt(r()) * R * 0.94, px = x + Math.cos(an) * d, py = y + Math.sin(an) * d; g.fillStyle = Math.cos(an) - Math.sin(an) > 0.2 ? lt : dk; g.beginPath(); g.ellipse(px, py, 5.5, 3, r() * 3 - 1.5, 0, TW); g.fill(); }
}

return { paint, foliage, LEAFSETS, sailSprite, rower };
})();

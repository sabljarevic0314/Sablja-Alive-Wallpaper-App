'use strict';
// LAVA WORLD - side view of a volcanic realm at dusk. Every icon group is a black obsidian crag rising out of a sea
// of molten lava: glowing cracks, lava falls pouring off the cliffs, a dark tower with a burning beacon on the
// biggest crag. Behind them a valley of fire under a giant low moon: hazy ranges, lava rivers, a citadel, a dragon
// skeleton and a great volcano that smokes and erupts. Wind-swept clouds drift by, embers drift up, a lava
// serpent leaps out of the sea and a dragon patrols the sky.
// Cursor = a little fire imp carrying an ember (drifting embers fly to it and are swallowed; salamanders greet it),
// click = it flares the ember and the volcano answers: an eruption, lava bombs rain on that spot.
Modes.lava = function (E) {
  const TAU = U.TAU;
  let paintLand = null, mirrored = false, bg = null, land = null, landY = 0, clouds = [], flows = [], glints = [], farVolc = null, crags = [], falls = [], cracks = [], lights = [], rivers = [], volc = null, volcVisible = true;
  let embers = [], ash = [], plume = [], fount = [], bombs = [], sparks = [], scorch = [], plates = [], bubbles = [], frost = [], impT = { flap: 0, dir: 1, tilt: 0, flare: 0 }, serpent = null, dragon = null;
  let moonR = 60, moon = { x: 0, y: 0 };
  let isles = [], skyIsles = [], seaRocks = [], drips = [], slugs = [], magmites = [], fishes = [], golem = null, fishT = 8, golemT = 40;
  let quipCool = 6, serpT = 10, dragT = 18, eruptT = 22, erupting = 0, crater = null, vRivers = [], craterT = 0, plumeT = 0, farT = 0, frostT = 0, seaGrad = null;
  const seaY = () => E.h - (E.safeBottom || 0) - 74;
  const liveIcons = () => E.icons.filter((i) => i.grow > 0.05);

  // ------------------------------------------------------------------ backdrop: a valley of fire under a giant low moon
  // Drawn in "design units" of a 1920 x 1080 screen: the lava sea's surface is y = 960 and everything is scaled by k.
  // Two cached layers (sky + moon, land) with wind-swept clouds drifting between them.
  const jag = (a, b, rough, q, depth = 5) => { let p = [a, b], amp = rough; for (let d = 0; d < depth; d++) { const n = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0), o = (q() - 0.5) * L * amp; n.push([(x0 + x1) / 2 - (y1 - y0) / (L || 1) * o, (y0 + y1) / 2 + (x1 - x0) / (L || 1) * o], p[i]); } p = n; amp *= 0.82; } return p; };
  function painter(g) {
    const grad = (y0, y1, stops, x0 = 0, x1 = 0) => { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [p, c] of stops) gr.addColorStop(p, c); return gr; };
    const poly = (pts, fill) => { U.poly(g, pts); if (fill) { g.fillStyle = fill; g.fill(); } };
    const circle = (x, y, r, fill) => { U.circle(g, x, y, r); if (fill) { g.fillStyle = fill; g.fill(); } };
    const glow = (x, y, r, rgb, a) => { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.45, `rgba(${rgb},${a * 0.4})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
    const stroke = (pts, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; U.poly(g, pts, false); g.stroke(); };
    // a tapering ribbon of lava, white-hot at its source, with a soft additive bloom
    const ribbon = (pts, w0, w1, c0, c1) => { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], nx = -(b[1] - a[1]), ny = b[0] - a[0], d = Math.hypot(nx, ny) || 1, hw = U.lerp(w0, w1, i / (pts.length - 1)) / 2; L.push([pts[i][0] + nx / d * hw, pts[i][1] + ny / d * hw]); R.push([pts[i][0] - nx / d * hw, pts[i][1] - ny / d * hw]); } const p0 = pts[0], p1 = pts[pts.length - 1], gr = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); gr.addColorStop(0, c0); gr.addColorStop(1, c1); poly(L.concat(R.reverse()), gr); };
    const stream = (pts, w0, w1, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; ribbon(pts, w0 * 4, w1 * 4, `rgba(255,90,20,${0.22 * a})`, 'rgba(255,60,10,0)'); g.restore(); ribbon(pts, w0, w1, `rgba(255,225,130,${a})`, `rgba(230,60,15,${0.15 * a})`); };
    // a faceted mountain: jagged outline, a spine from the summit splitting it into a lit and a shadow face, side ribs
    function mountain(cx, peakY, halfW, baseY, col, seed) {
      halfW *= (990 - peakY) / (baseY - peakY); baseY = 990;
      const q = U.rng(seed), top = [cx, peakY], l = [cx - halfW, baseY], r = [cx + halfW, baseY];
      const mid = (p, f) => [U.lerp(cx, p[0], f), U.lerp(peakY, baseY, Math.pow(f, 0.82))];
      const left = jag(l, mid(l, 0.52), 0.28, q).concat(jag(mid(l, 0.52), top, 0.3, q).slice(1));
      const outline = left.concat(jag(top, mid(r, 0.45), 0.3, q).slice(1), jag(mid(r, 0.45), r, 0.28, q).slice(1));
      poly(outline, grad(peakY, baseY, [[0, col.lit], [1, col.base]]));
      g.save(); poly(outline); g.clip();
      const spine = jag(top, [cx + halfW * (q() * 0.3 - 0.05), baseY + 20], 0.34, q);
      poly(spine.concat([[cx + halfW * 1.3, baseY + 30], [cx + halfW * 1.3, peakY - 40], [cx, peakY - 40]]), grad(peakY, baseY, [[0, col.shade], [1, col.base]]));
      for (let i = 0; i < 5; i++) { const s = spine[Math.floor((0.1 + i / 8) * spine.length)], dir = i % 2 ? 1 : -1, end = [s[0] + dir * halfW * (0.25 + q() * 0.35), s[1] + (baseY - peakY) * (0.25 + q() * 0.25)];
        poly(jag(s, end, 0.35, q, 4).concat(jag(end, [s[0] + dir * 6, s[1] + 34 + q() * 30], 0.3, q, 4)), dir < 0 ? col.rib : col.ribLit); }
      if (col.edge) stroke(left.map(([x, y]) => [x, y + 1]), col.edge, 1.6);
      g.restore();
    }
    // a truncated volcano with a crater lip, flank gullies and branching lava; returns the paths of its main flows
    function volcano(cx, topY, mouth, halfW, baseY, col, seed, flows) {
      halfW *= (985 - topY) / (baseY - topY); baseY = 985;
      const q = U.rng(seed), hh = baseY - topY, paths = [];
      const flank = (d) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([cx + d * U.lerp(mouth, halfW, Math.pow(t, 1.45)), topY + hh * t]); } let out = [p[0]]; for (let i = 1; i < p.length; i++) out = out.concat(jag(p[i - 1], p[i], 0.22, q, 3).slice(1)); return out; };
      const L = flank(-1), R = flank(1), lip = [[cx - mouth, topY], [cx - mouth * 0.45, topY + 10 + q() * 6], [cx - mouth * 0.1, topY + 5], [cx + mouth * 0.4, topY + 14], [cx + mouth, topY - 4]];
      const out = L.slice().reverse().concat(lip, R);
      poly(out, grad(topY, baseY, [[0, col.lit], [1, col.base]]));
      g.save(); poly(out); g.clip();
      poly([[cx + mouth * 0.2, topY - 20]].concat(jag([cx + mouth * 0.2, topY], [cx + halfW * 0.16, baseY + 10], 0.2, q), [[cx + halfW * 1.2, baseY + 10], [cx + halfW * 1.2, topY - 20]]), grad(topY, baseY, [[0, col.shade], [1, col.base]]));
      for (let i = 0; i < 12; i++) { const f = -0.92 + i * 0.167, s = jag([cx + f * mouth, topY + 8], [cx + f * halfW * (0.75 + q() * 0.2), baseY], 0.14, q, 4); poly(s.concat(s.slice().reverse().map(([x, y], j) => [x + 6 + 26 * (1 - j / s.length) * q(), y])), i % 2 ? col.rib : col.ribLit); }
      glow(cx, topY, hh * 0.55, '255,90,25', 0.4);
      for (const [f, len, wd] of flows) { const main = jag([cx + f * mouth * 0.7, topY + 8], [cx + f * halfW * 0.62, topY + hh * len], 0.2, q, 5); paths.push(main); stream(main, wd, 2); const m = main[Math.floor(main.length * 0.4)]; stream(jag(m, [m[0] + (f < 0 ? -70 : 70), m[1] + hh * 0.28], 0.28, q, 4), wd * 0.5, 1, 0.85); }
      g.restore();
      stroke(lip, 'rgba(255,170,80,.9)', 2.5);
      glow(cx, topY, mouth * 4, '255,120,35', 0.7); glow(cx, topY + 2, mouth * 1.4, '255,220,130', 0.8);
      return paths;
    }
    function moonDisc(x, y, R) {
      glow(x, y, R * 3.6, '230,60,70', 0.42); glow(x, y, R * 1.7, '255,80,50', 0.4);
      g.save(); circle(x, y, R); g.clip();
      g.fillStyle = grad(y - R, y + R, [[0, '#ffd2a4'], [0.45, '#f4684a'], [1, '#a81c3c']], x - R * 0.6, x + R * 0.6); g.fillRect(x - R, y - R, R * 2, R * 2);
      const q = U.rng(9);
      for (const [dx, dy, r] of [[-0.32, -0.2, 0.34], [0.05, -0.42, 0.22], [0.26, 0.02, 0.36], [-0.08, 0.3, 0.2], [-0.5, 0.26, 0.17], [0.4, 0.46, 0.2]]) { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = r * R * (0.65 + q() * 0.55); p.push([x + dx * R + Math.cos(a) * rr, y + dy * R + Math.sin(a) * rr * 0.85]); } g.beginPath(); g.moveTo((p[15][0] + p[0][0]) / 2, (p[15][1] + p[0][1]) / 2); for (let i = 0; i < 16; i++) { const n = p[(i + 1) % 16]; g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + n[0]) / 2, (p[i][1] + n[1]) / 2); } g.fillStyle = 'rgba(105,8,28,.36)'; g.fill(); }
      for (let i = 0; i < 34; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 0.92, r = R * (i < 4 ? 0.09 + q() * 0.05 : 0.014 + q() * 0.035);
        g.save(); g.translate(x + Math.cos(a) * d * R, y + Math.sin(a) * d * R); g.rotate(a); g.scale(Math.sqrt(1 - d * d * 0.75), 1); circle(1.5, 0, r * 1.14, 'rgba(255,185,150,.42)'); circle(-1, 0, r * 1.06, 'rgba(90,5,25,.5)'); circle(r * 0.18, 0, r * 0.72, 'rgba(190,45,45,.55)'); g.restore(); }
      const t = g.createRadialGradient(x - R * 0.55, y - R * 0.55, R * 0.7, x - R * 0.55, y - R * 0.55, R * 2.05); t.addColorStop(0, 'rgba(35,0,20,0)'); t.addColorStop(1, 'rgba(35,0,20,.82)'); g.fillStyle = t; g.fillRect(x - R, y - R, R * 2, R * 2);
      g.restore();
      g.strokeStyle = 'rgba(255,190,150,.75)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R - 1, Math.PI * 0.8, Math.PI * 1.72); g.stroke();
    }
    // long wind-swept cloud: pointed, wavy, with a hot lower edge
    function streak(x, y, len, th, seed, body, rim, a = 1) {
      const q = U.rng(seed), top = [], bot = [], n = 60, p1 = q() * 6, p2 = q() * 6;
      for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.75), wv = Math.sin(u * 7 + p1) * th * 0.3 + Math.sin(u * 3 + p2) * th * 0.35; top.push([x + u * len, y + wv - e * th * (0.55 + 0.3 * Math.abs(Math.sin(u * 19 + p2)))]); bot.push([x + u * len, y + wv + e * th * (0.35 + 0.12 * Math.sin(u * 31 + p1))]); }
      const back = bot.slice().reverse();
      g.globalAlpha = a; poly(top.concat(back), rim); poly(top.concat(back.map(([bx, by], i) => [bx, by - 2 - Math.max(0, Math.sin(Math.PI * i / n)) * th * 0.22])), body);
      poly(top.slice(8, 50).map(([tx, ty]) => [tx, ty + th * 0.15]).concat(bot.slice(8, 50).reverse().map(([bx, by]) => [bx, by - th * 0.5])), 'rgba(15,2,16,.22)'); g.globalAlpha = 1;
    }
    function citadel(x, y, s, c, out) {
      const q = U.rng(9); poly(jag([x - 120 * s, y + 55 * s], [x - 72 * s, y - 6 * s], 0.45, q, 4).concat([[x + 76 * s, y - 8 * s]], jag([x + 76 * s, y - 8 * s], [x + 138 * s, y + 55 * s], 0.45, q, 4)), c);
      g.fillStyle = c; g.fillRect(x - 66 * s, y - 34 * s, 136 * s, 32 * s); for (let i = 0; i < 12; i++) g.fillRect(x + (-66 + i * 12) * s, y - 40 * s, 6 * s, 7 * s);
      for (const [dx, w, h] of [[-62, 18, 46], [-40, 14, 84], [-18, 24, 66], [6, 20, 138], [30, 15, 90], [52, 20, 52]]) { const tx = x + dx * s; g.fillStyle = c; g.fillRect(tx, y - h * s, w * s, h * s); poly([[tx - 4 * s, y - h * s], [tx + w * s / 2, y - (h + w * 2) * s], [tx + (w + 4) * s, y - h * s]], c); g.fillStyle = '#ff9a3a'; for (let wy = 16; wy < h - 4; wy += 24) g.fillRect(tx + w * s / 2 - 1.5 * s, y - (h - wy + 8) * s, 3 * s, 7 * s); out.push([tx + w * s / 2, y - (h - 14) * s, 16 * s, 0]); }
      circle(x + 16 * s, y - 181 * s, 3 * s, '#ffd0a0'); out.push([x + 16 * s, y - 182 * s, 30 * s, 1]);
    }
    // a colossal dragon skeleton half sunk in the plain, its skull at (x, y)
    function skeleton(x, y) {
      g.save(); g.lineCap = 'round'; g.translate(x, y); g.scale(0.74, 0.74); g.translate(-1130, -912); const bone = '#a8605a', dk = '#2a0c22';
      const line = (fn, lw) => { for (const [c, w, off] of [[dk, lw + 4, 0], [bone, lw, -1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); fn(off); g.stroke(); } };
      for (let i = 0; i < 8; i++) { const rx = 1175 + i * 31, h = 82 - Math.abs(i - 3) * 11; line((o) => { g.moveTo(rx + 14, 906 - h + o); g.bezierCurveTo(rx - 22, 906 - h * 0.9 + o, rx - 20, 906 - h * 0.25, rx + 2, 912); }, 5 - i * 0.25); }
      line((o) => { g.moveTo(1150, 860 + o); g.bezierCurveTo(1220, 806 + o, 1320, 806 + o, 1420, 868 + o); g.quadraticCurveTo(1450, 892 + o, 1485, 898 + o); }, 7);
      for (let i = 0; i < 12; i++) { const sx = 1180 + i * 21, sy = 846 - Math.sin(i / 11 * Math.PI) * 27 + (i > 8 ? (i - 8) * 6 : 0); poly([[sx - 4, sy], [sx + 3, sy - 13], [sx + 5, sy]], bone); }
      poly([[1162, 852], [1128, 842], [1092, 866], [1052, 884], [1058, 893], [1100, 890], [1090, 903], [1124, 897], [1156, 878]], bone); poly([[1140, 846], [1190, 806], [1156, 856]], bone); poly([[1126, 844], [1150, 796], [1140, 848]], '#804050'); circle(1124, 862, 7, dk);
      for (let i = 0; i < 5; i++) poly([[1064 + i * 8, 891], [1068 + i * 8, 902], [1071 + i * 8, 890]], bone);
      g.restore();
    }
    // a lava river winding across the plain, widening toward us; returns its centre line
    function river(pts, wFar, wNear) {
      const path = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let s = 0; s < 14; s++) { const t = s / 14, f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); path.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } path.push(pts[pts.length - 1]);
      const side = (k, ex) => { const L = [], R = []; for (const [x, y] of path) { const t = Math.max(0, (y - 760) / 200), hw = (wFar + (wNear - wFar) * Math.pow(t, 1.6)) * k + ex; L.push([x - hw, y]); R.push([x + hw, y]); } return L.concat(R.reverse()); };
      poly(side(1.4, 3), '#26081a'); poly(side(1.12, 1.5), '#e84a1c'); poly(side(0.8, 0), grad(760, 960, [[0, '#ffe2a0'], [1, '#ff9a2c']])); poly(side(0.35, -0.5), grad(760, 960, [[0, '#fff4cc'], [1, '#ffd262']]));
      for (let i = 4; i < path.length; i += 8) glow(path[i][0], path[i][1], 30 + (path[i][1] - 760) * 0.5, '255,110,30', 0.2);
      return path;
    }
    return { grad, poly, glow, stroke, mountain, volcano, moonDisc, streak, citadel, skeleton, river };
  }
  // one cel-shaded ash puff (merged silhouette, hot underside): the smoke plumes are built from these
  function puffSprite(pal) {
    return U.cache(160, 160, (g) => {
      const list = [[80, 86, 46], [46, 92, 30], [114, 94, 32], [62, 62, 30], [102, 60, 28], [80, 108, 32]];
      const union = (dx, dy, k, c) => { g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, TAU); } g.fillStyle = c; g.fill(); };
      union(0, 0, 1, pal[0]); g.globalCompositeOperation = 'source-atop'; union(-1, -5, 1, pal[1]); union(-3, -15, 0.97, pal[2]);
      g.strokeStyle = pal[1]; g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y, r] of [list[0], list[3], list[2]]) { g.beginPath(); g.arc(x, y, r * 0.7, Math.PI * 1.15, Math.PI * 1.7); g.stroke(); }
    }, true);
  }
  const smoke = puffSprite(['#e0604a', '#7e2c40', '#451a3c']), farSmoke = puffSprite(['#f08060', '#b24858', '#843257']);
  // wind-swept cloud groups, [x, y, length, thickness, seed, body, rim, wisps, drift speed]
  const CLOUDS = [
    [520, 62, 600, 13, 64, '#1e1038', '#5e2860', 0, 2.5], [-150, 170, 820, 30, 21, '#2e1546', '#9c3a62', 4, 4], [1180, 110, 760, 24, 31, '#2a1444', '#8a3262', 4, 3.2],
    [1330, 330, 700, 34, 41, '#4a1a4a', '#e0605a', 4, 5.5], [40, 390, 640, 28, 51, '#5c1d4a', '#f2745a', 4, 6.5], [660, 365, 420, 9, 63, '#59204c', '#e8685c', 0, 7],
    [520, 520, 760, 20, 61, '#74244a', '#ffa066', 0, 8], [820, 578, 560, 11, 62, '#8a2c48', '#ffbc74', 0, 10],
  ];
  function cloudSprite([, , len, th, seed, body, rim, wisps], k) {
    const w = len * 1.8, h = th * 7 + 20;
    return { w: w * k, h: h * k, c: U.cache(Math.ceil(w * k), Math.ceil(h * k), (g) => {
      g.scale(k, k); const A = painter(g), q = U.rng(seed), x = len * 0.4, y = h / 2;
      A.streak(x, y, len, th, seed, body, rim);
      for (let i = 0; i < wisps; i++) A.streak(x + (q() - 0.3) * len * 0.8, y + (q() - 0.5) * th * 3.4, len * (0.25 + q() * 0.4), th * (0.2 + q() * 0.3), seed + i + 1, body, rim, 0.85);
    }) };
  }
  function makeBg() {
    const W = E.w, H = E.h, sy = seaY();
    const k = Math.max(0.2, Math.min(sy / 960, Math.max(0.75, W / 1920) * 1.25)), y0 = sy - 960 * k, WD = W / k;
    const X = (x) => x * WD / 1920; // spread positions across the screen width; shapes keep their proportions
    moonR = 245 * k; moon = { x: W / 2, y: y0 + 470 * k };
    bg = U.cache(W, H, (g) => {
      const A = painter(g), q = U.rng(12);
      g.fillStyle = A.grad(0, y0 + 760 * k, [[0, '#0a0a26'], [0.28, '#22123e'], [0.52, '#561a4c'], [0.74, '#b2364a'], [0.9, '#f2744a'], [1, '#ffc06a']]); g.fillRect(0, 0, W, H);
      for (let i = 0, n = Math.round(W * H / 4300); i < n; i++) { const x = q() * W, y = Math.pow(q(), 1.4) * (y0 + 480 * k), s = q() < 0.04 ? 2.6 : 1 + q(); g.fillStyle = `rgba(255,225,210,${0.15 + q() * 0.55})`; g.fillRect(x, y, s, s); if (s > 2.5) A.glow(x + 1, y + 1, 9, '255,190,170', 0.4); }
      A.moonDisc(moon.x, moon.y, moonR);
      const v = g.createRadialGradient(W / 2, H * 0.55, H * 0.45, W / 2, H * 0.55, W * 0.68); v.addColorStop(0, 'rgba(5,0,8,0)'); v.addColorStop(1, 'rgba(5,0,8,.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    });
    paintLand = (mirror) => {
    mirrored = mirror; landY = Math.max(0, Math.floor(y0 + 250 * k)); glints = [];
    const MX = (x) => (mirror ? W - x : x), SX = ([x, y]) => [MX(x * k), y0 + y * k];
    land = U.cache(W, H - landY, (g) => {
      if (mirror) { g.translate(W, 0); g.scale(-1, 1); }
      g.translate(0, y0 - landY); g.scale(k, k);
      const A = painter(g), bottom = (H - y0) / k;
      const range = (list, col, seed, base) => list.forEach(([x, y, w], i) => A.mountain(X(x), y, w, base, col, seed + i * 7));
      const band = (a, b, rgb, al) => { g.fillStyle = A.grad(a, b, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${al})`]]); g.fillRect(0, a, WD, bottom - a); };
      // farthest range: serrated, rose-hazed
      range([[40, 520, 230], [215, 590, 180], [400, 470, 250], [590, 610, 180], [725, 665, 150], [1190, 660, 160], [1330, 575, 200], [1530, 455, 270], [1725, 570, 200], [1900, 500, 240]], { base: '#e8785a', lit: '#9c3e60', shade: '#762e5a', rib: 'rgba(60,20,80,.28)', ribLit: 'rgba(255,170,120,.24)', edge: 'rgba(255,200,150,.75)' }, 400, 770);
      band(610, 770, '255,160,100', 0.6);
      A.volcano(X(310), 570, 15, 215, 780, { base: '#c45050', lit: '#773056', shade: '#5c2450', rib: 'rgba(50,10,60,.25)', ribLit: 'rgba(255,150,110,.2)' }, 17, [[0.5, 0.6, 4]]);
      range([[30, 650, 240], [530, 690, 210], [660, 735, 140], [1270, 730, 150], [1420, 680, 220], [1880, 640, 260]], { base: '#a83a48', lit: '#68264c', shade: '#481a44', rib: 'rgba(30,6,45,.3)', ribLit: 'rgba(255,130,95,.2)', edge: 'rgba(255,160,115,.7)' }, 500, 800);
      // the valley floor: a plain in perspective, ridged, with lava rivers winding toward us
      g.fillStyle = A.grad(760, 960, [[0, '#c8503e'], [0.18, '#7c2a38'], [0.55, '#3e1430'], [1, '#1e0a1c']]); g.fillRect(0, 760, WD, bottom - 760);
      { const q = U.rng(33); for (let i = 0, n = Math.round(70 * WD / 1920); i < n; i++) { const t = Math.pow(q(), 1.3), y = 768 + t * 185, x = q() * WD, w = 30 + t * 210, h = 3 + t * 15; A.poly([[x - w, y + h], [x - w * 0.55, y - h * q()], [x - w * 0.1, y - h * 0.4], [x + w * 0.4, y - h * (0.5 + q())], [x + w, y + h]], `rgba(25,6,28,${0.22 + t * 0.3})`); A.stroke([[x - w * 0.55, y - h * 0.3], [x - w * 0.1, y - h * 0.4], [x + w * 0.4, y - h * 0.8]], `rgba(255,125,85,${0.3 - t * 0.12})`, 1.4); } }
      const mid = X(960) - 960, rv = (pts, a, b) => A.river(pts.map(([x, y]) => [x + mid, y]), a, b).map(SX);
      flows = [rv([[962, 761], [1000, 776], [900, 795], [1040, 822], [905, 852], [1075, 895], [960, 935], [1010, 975]], 1.5, 62), rv([[320, 775], [420, 795], [350, 818], [560, 838], [700, 850], [905, 852]], 1, 13), rv([[1560, 790], [1450, 806], [1500, 826], [1260, 852], [1180, 880], [1062, 896]], 1, 15)];
      const vx = X(1620);
      rivers = A.volcano(vx, 500, 44, 430, 905, { base: '#68202e', lit: '#3e1432', shade: '#24092a', rib: 'rgba(10,0,24,.32)', ribLit: 'rgba(255,115,75,.17)' }, 19, [[-0.8, 0.95, 12], [0.1, 0.65, 8], [0.8, 0.8, 9]]).map((p) => p.map(SX));
      const lit = []; A.citadel(X(545), 812, 0.82, '#26092a', lit); glints = lit.map(([x, y, r, beacon]) => ({ x: MX(x * k), y: y0 + y * k, r: r * k, beacon }));
      A.skeleton(vx - 380, 912);
      range([[10, 740, 300], [250, 860, 190], [1870, 770, 300], [1500, 905, 130]], { base: '#2e0e1e', lit: '#2a0c24', shade: '#130518', rib: 'rgba(0,0,0,.35)', ribLit: 'rgba(255,105,60,.15)', edge: 'rgba(255,135,80,.75)' }, 600, 980);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
      const cw = g.canvas.width, ch = g.canvas.height, S = cw / W, cy = (H * 0.55 - landY) * S, v = g.createRadialGradient(cw / 2, cy, H * 0.45 * S, cw / 2, cy, W * 0.68 * S); v.addColorStop(0, 'rgba(5,0,8,0)'); v.addColorStop(1, 'rgba(5,0,8,.45)'); g.fillStyle = v; g.fillRect(0, 0, cw, ch);
    });
    volc = { x: MX(X(1620) * k), y: y0 + 500 * k, k, lean: mirror ? -1 : 1 }; farVolc = { x: MX(X(310) * k), y: y0 + 570 * k };
    plume = plume.filter((p) => p.front);
    for (let age = 11; age > 0; age -= 0.35) { puff(volc, age); puff(farVolc, age, true); } // the smoke is already up when the world appears
    };
    plume = []; paintLand(false);
    clouds = CLOUDS.map((c) => ({ ...cloudSprite(c, k), x: (c[0] + c[2] / 2) * W / 1920, y: c[1] * sy / 960, v: c[8] }));
    seaGrad = null; plates = []; embers = []; ash = [];
  }
  // a smoke puff leaving a background volcano, `age` seconds ago
  function puff(v, age = 0, far = false) {
    const k = volc.k, s = far ? 0.45 : 1, lean = (far ? -1 : 1) * volc.lean, vy = -U.rand(26, 40) * s * k, ax = lean * U.rand(5, 7) * s * k;
    plume.push({ x: v.x + U.rand(-12, 12) * s * k + ax * age * age / 2, y: v.y + vy * age, r: (U.rand(14, 20) + age * 6.5) * s * k, vx: ax * age, vy, ax, t: age, front: false, far });
  }
  makeBg();

  // foreground palette, taken from the sky and ranges of the backdrop: plum rock fading into rose at the lava
  const FG = { top: '#52224e', mid: '#662450', bot: '#a83e4a', shade: 'rgba(34,8,50,.46)', rib: 'rgba(34,8,50,.34)', lit: 'rgba(255,135,115,.15)', rim: 'rgba(255,125,105,.13)', haze: 'rgba(255,125,75,' };

  function inPoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function tower(g, x, y) {
    g.fillStyle = '#2c0d30';
    g.beginPath(); g.moveTo(x - 20, y + 10); g.lineTo(x - 11, y - 110); g.lineTo(x - 16, y - 116); g.lineTo(x - 6, y - 124); g.lineTo(x - 4, y - 150); g.lineTo(x, y - 136); g.lineTo(x + 4, y - 150); g.lineTo(x + 6, y - 124); g.lineTo(x + 16, y - 116); g.lineTo(x + 11, y - 110); g.lineTo(x + 20, y + 10); g.closePath(); g.fill();
    g.fillRect(x - 32, y - 40, 12, 50); g.fillRect(x + 20, y - 52, 12, 62); g.beginPath(); g.moveTo(x - 34, y - 40); g.lineTo(x - 26, y - 56); g.lineTo(x - 18, y - 40); g.fill(); g.beginPath(); g.moveTo(x + 18, y - 52); g.lineTo(x + 26, y - 70); g.lineTo(x + 34, y - 52); g.fill();
    for (const [wx, wy] of [[-4, -96], [2, -70], [-5, -44], [24, -36], [-28, -22]]) { g.fillStyle = '#ff6a1f'; g.fillRect(x + wx, y + wy, 3.5, 6); lights.push({ x: x + wx + 2, y: y + wy + 3, k: 'win', s: wx }); }
    lights.push({ x, y: y - 140, k: 'beacon', s: 0 });
  }

  const terrain = U.terrain(E, (g, icons) => {
    const W = E.w, H = E.h, sy = seaY();
    crags = U.landforms(icons).map((p) => ({ ...p, pts: U.massif(E, p, { shape: 'plateau', lift: 46, padX: 44, spread: 0.18, rough: 1.1 }) }));
    { // how much of the great volcano would the crags hide on each side?
      const covered = (x) => { let n = 0; for (const [dx, dy] of [[0, 8], [0, 90], [-90, 160], [90, 160], [0, 220], [-170, 280], [170, 280]]) if (crags.some((c) => inPoly(c.pts, x + dx * volc.k, volc.y + dy * volc.k))) n += dy < 20 ? 3 : 1; return n; };
      const here = covered(volc.x), there = covered(W - volc.x); if (there < here - 1 || (mirrored && there <= here && W - volc.x > W / 2)) paintLand(!mirrored); }
    cracks = []; falls = []; lights = []; isles = [];
    { const q = U.rng(5); for (let i = 0; i < 9; i++) { const x = q() * W; if (crags.some((c) => { const ry = U.ridgeY(c.pts, x); return ry != null && ry < sy; })) continue; const w = 30 + q() * 60, h = 20 + q() * 46; g.fillStyle = '#2c0d30'; g.beginPath(); g.moveTo(x - w, sy + 12); g.lineTo(x - w * 0.5, sy - h * 0.6); g.lineTo(x - w * 0.1, sy - h); g.lineTo(x + w * 0.3, sy - h * 0.7); g.lineTo(x + w * 0.8, sy - h * 0.3); g.lineTo(x + w, sy + 12); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,140,60,.5)'; g.lineWidth = 1.5; g.stroke(); const lg = g.createLinearGradient(0, sy - h, 0, sy + 10); lg.addColorStop(0, 'rgba(255,100,30,0)'); lg.addColorStop(1, 'rgba(255,110,30,.6)'); g.fillStyle = lg; g.fill(); } }
    // Determine which crags are tucked inside a taller mountain (those become floating lava rocks, never volcanoes).
    for (const c of crags) { const sm = U.summit(c.pts); c.inner = crags.some((o) => o !== c && inPoly(o.pts, sm[0], sm[1] - 4)); }
    const outer = crags.filter((c) => !c.inner);
    const biggest = outer.reduce((a, c) => (!a || c.icons.length > a.icons.length ? c : a), null);
    // One OUTER icon crag becomes a volcano with a crater (never a hidden/inner floating platform, and never occluded
    // behind another crag). Prefer the second-biggest outer group (biggest keeps the dark tower) with room for a crater.
    const byN = outer.slice().sort((a, b) => b.icons.length - a.icons.length);
    const cand = byN.length > 1 ? byN.filter((c) => c !== biggest) : byN;
    const craterClear = (c) => {
      const L = c.x0 - 52, R = c.x1 + 52, mid = (L + R) / 2, sh = c.y0 - 40, top = Math.max(26, Math.min(sh - 24, sh - 34 - 44 * c.k));
      return !outer.some((o) => o !== c && (inPoly(o.pts, mid, top) || inPoly(o.pts, mid, top + 12)));
    };
    const clearCand = cand.filter(craterClear);
    const vc = clearCand.find((c) => c.y0 >= 150) || clearCand.slice().sort((a, b) => b.y0 - a.y0)[0] || null;
    crater = null; vRivers = [];
    if (vc) {
      const L = vc.x0 - 52, R = vc.x1 + 52, mid = (L + R) / 2, sh = vc.y0 - 40, top = Math.max(26, Math.min(sh - 24, sh - 34 - 44 * vc.k)), cw = Math.max(46, (R - L) * 0.26), Hh = E.h + 12, sp = (Hh - sh) * 0.3;
      vc.pts = [[L - sp, Hh], [L - sp * 0.62, U.lerp(Hh, sh, 0.42)], [L - sp * 0.28, U.lerp(Hh, sh, 0.78)], [L, sh], [L + (R - L) * 0.1, top + 34], [mid - cw - 16, top + 9], [mid - cw, top],
        [mid - cw * 0.55, top + 14], [mid, top + 18], [mid + cw * 0.55, top + 14], [mid + cw, top], [mid + cw + 16, top + 9], [R - (R - L) * 0.1, top + 34], [R, sh], [R + sp * 0.28, U.lerp(Hh, sh, 0.78)], [R + sp * 0.62, U.lerp(Hh, sh, 0.42)], [R + sp, Hh]];
      vc.volcano = true; crater = { x: mid, y: top + 9, w: cw };
    }
    const all = (ctx) => { ctx.beginPath(); for (const c of outer) { c.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } };
    const inAny = (x, y) => outer.some((c) => inPoly(c.pts, x, y));
    volcVisible = !!(volc && !inAny(volc.x, volc.y + 8));
    // Each crag is painted on its own, back to front, with a hot glowing rim, so where crags overlap you can see
    // exactly where one ends and the next begins (they used to melt into one dark mass).
    outer.forEach((c, i) => {
      const depth = outer.length > 1 ? i / (outer.length - 1) : 1, haze = 1 - depth, pts = c.pts, q0 = U.rng(c.seed + 17);
      const body = g.createLinearGradient(0, c.y0 - 100, 0, sy); body.addColorStop(0, FG.top); body.addColorStop(0.5, FG.mid); body.addColorStop(1, FG.bot);
      g.fillStyle = body; U.poly(g, pts); g.fill();
      g.save(); U.poly(g, pts); g.clip();
      const x0 = pts[0][0], x1 = pts[pts.length - 1][0], fill = (p, col) => { g.fillStyle = col; U.poly(g, p); g.fill(); };
      // faceted buttresses like the ranges behind: jagged spines, each with a shadow face, a lit edge and side ribs
      for (let x = c.x0 - 150 + q0() * 60; x < c.x1 + 220; x += 105 + q0() * 80) {
        const top = [x, (U.ridgeY(pts, x) ?? c.y0 + 60) - 4], spine = jag(top, [x + (q0() - 0.4) * 140, H], 0.2, q0, 5), w = 40 + q0() * 60;
        fill(spine.concat(jag([top[0] + w * 1.6, H], [top[0] + 6, top[1]], 0.2, q0, 4)), FG.shade);
        fill(spine.concat(spine.slice().reverse().map(([px, py], j) => [px - 3 - 22 * (j / spine.length) * q0(), py])), FG.lit);
        for (let n = 0; n < 5; n++) { const p = spine[Math.floor((0.08 + n * 0.15 + q0() * 0.08) * (spine.length - 1))], d = n % 2 ? 1 : -1, end = [p[0] + d * (40 + q0() * 80), p[1] + 70 + q0() * 110]; fill(jag(p, end, 0.35, q0, 4).concat(jag(end, [p[0] + d * 6, p[1] + 36 + q0() * 30], 0.3, q0, 4)), d > 0 ? FG.rib : FG.lit); }
      }
      if (haze > 0) { g.fillStyle = `rgba(190,70,100,${haze * 0.16})`; g.fillRect(x0 - 10, 0, x1 - x0 + 20, H); } // crags further back sit in rosier air
      // light from the moon wraps the side of the crag that faces it; warm haze rises from the lava
      g.lineJoin = 'round'; g.save(); g.translate((c.x0 + c.x1) / 2 < W / 2 ? -14 : 14, 5); g.strokeStyle = FG.rim; for (const lw of [40, 16]) { g.lineWidth = lw; U.poly(g, pts.slice(1, -1), false); g.stroke(); } g.restore();
      const ug = g.createLinearGradient(0, sy - 340, 0, sy + 10); ug.addColorStop(0, FG.haze + '0)'); ug.addColorStop(1, FG.haze + '.43)'); g.fillStyle = ug; g.fillRect(0, sy - 340, W, 440);
      if (c.volcano && crater) { // the crater: a dark bowl with a lava lake glowing in it
        const { x, y, w } = crater; g.fillStyle = '#0c0507'; U.ellipse(g, x, y + 4, w * 0.95, 12); g.fill();
        const lg = g.createRadialGradient(x, y + 6, 2, x, y + 6, w * 0.8); lg.addColorStop(0, '#ffe08a'); lg.addColorStop(0.45, '#ff8a2a'); lg.addColorStop(1, '#7a1c3c'); g.fillStyle = lg; U.ellipse(g, x, y + 7, w * 0.72, 7); g.fill();
      }
      g.restore();
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = 'rgba(30,6,40,.5)'; g.lineWidth = 5; U.poly(g, pts.slice(1, -1), false); g.stroke();
      g.strokeStyle = 'rgba(255,110,90,.30)'; g.lineWidth = 6; U.poly(g, pts.slice(1, -1), false); g.stroke();
      g.strokeStyle = 'rgba(255,178,132,.95)'; g.lineWidth = 2; U.poly(g, pts.slice(1, -1), false); g.stroke();
      // lava streams spilling from the crater lip down both flanks
      if (c.volcano && crater) {
        const edgeX = (y, left) => { let best = null; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1]; if ((ay - y) * (by - y) <= 0 && ay !== by) { const x = U.lerp(ax, bx, (y - ay) / (by - ay)); if (best == null || (left ? x < best : x > best)) best = x; } } return best; };
        for (const left of [true, false]) {
          const line = []; let ok = true;
          for (let y = crater.y + 2; y <= sy + 4; y += 10) { const e = edgeX(y, left); if (e == null) { ok = false; break; } const x = e + (left ? 1 : -1) * (12 + (y - crater.y) * 0.06) + Math.sin(y * 0.04 + (left ? 1 : 3)) * 4; if (U.onIcon(icons, x, y, 12)) { ok = false; break; } line.push([x, y]); }
          if (!ok || line.length < 5) continue;
          vRivers.push(line); g.strokeStyle = '#7a2238'; g.lineWidth = 9; U.poly(g, line, false); g.stroke(); g.strokeStyle = '#e0601a'; g.lineWidth = 4.5; U.poly(g, line, false); g.stroke(); g.strokeStyle = '#ffc45a'; g.lineWidth = 1.6; U.poly(g, line, false); g.stroke();
        }
      }
    });
    for (const c of crags) {
      const q = U.rng(c.seed + 3), pts = c.pts;
      if (c.inner) { // a floating chunk of lava rock hovering in front of the cliff: the icons stand on its flat top
        const L = c.x0 - 62, R = c.x1 + 62, T = c.y1 + 66, mx = (L + R) / 2, wd = R - L, dep = Math.max(24, Math.min(U.clamp(70 + wd * 0.3, 80, 170), sy - 60 - T));
        const under = []; const n = Math.max(7, Math.round(wd / 26));
        for (let i = 0; i <= n; i++) { const u = i / n, base = Math.pow(Math.sin(u * Math.PI), 0.8), spike = i % 2 ? 1 : 0.62 + q() * 0.2; under.push([U.lerp(L - 10, R + 10, u) + (i && i < n ? (q() - 0.5) * 10 : 0), T + 6 + dep * base * spike + (i === Math.round(n / 2) ? 22 : 0)]); }
        const tip = under.reduce((a, b) => (b[1] > a[1] ? b : a));
        const body = (ctx) => { ctx.beginPath(); ctx.moveTo(L - 10, T + 4); ctx.lineTo(L + 8, T - 12); ctx.lineTo(R - 8, T - 12); ctx.lineTo(R + 10, T + 4); for (let i = under.length - 1; i >= 0; i--) ctx.lineTo(under[i][0], under[i][1]); ctx.closePath(); };
        g.save(); g.globalCompositeOperation = 'source-over'; U.glow(g, mx, T + dep * 0.6, wd * 0.7, 'rgba(255,90,30,A)', 0.25); g.restore();
        const ug = g.createLinearGradient(0, T, 0, T + dep + 20); ug.addColorStop(0, '#68264c'); ug.addColorStop(0.55, '#42183e'); ug.addColorStop(1, '#a8384a'); g.fillStyle = ug; body(g); g.fill();
        g.save(); body(g); g.clip();
        for (let k = 0; k < 10 + n; k++) { const x = U.lerp(L, R, q()), y = T + q() * dep; g.fillStyle = q() < 0.4 ? 'rgba(255,200,180,.06)' : 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + q() * 30, y + 20 + q() * 40); g.lineTo(x - 10 - q() * 24, y + 26 + q() * 40); g.fill(); }
        g.lineJoin = 'round'; for (let k = 0; k < 3 + (n >> 2); k++) { let x = U.lerp(L + 20, R - 20, q()), y = T + 4; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (q() - 0.5) * 18; y += 8 + q() * 12; g.lineTo(x, y); } g.strokeStyle = 'rgba(255,90,20,.45)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#ffc45a'; g.lineWidth = 1.3; g.stroke(); }
        const lg = g.createLinearGradient(0, T + dep * 0.4, 0, T + dep + 20); lg.addColorStop(0, 'rgba(255,110,30,0)'); lg.addColorStop(1, 'rgba(255,120,30,.55)'); g.fillStyle = lg; g.fillRect(L - 20, T, wd + 40, dep + 40);
        g.restore();
        // flat top surface (seen slightly from above) with a hot glowing front lip
        g.fillStyle = '#94405e'; g.beginPath(); g.moveTo(L - 10, T + 4); g.lineTo(L + 8, T - 12); g.lineTo(R - 8, T - 12); g.lineTo(R + 10, T + 4); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,170,120,.12)'; g.fillRect(L + 8, T - 12, wd - 16, 4);
        g.strokeStyle = 'rgba(255,110,40,.5)'; g.lineWidth = 5; body(g); g.stroke(); g.strokeStyle = 'rgba(255,190,110,.9)'; g.lineWidth = 1.8; body(g); g.stroke();
        g.strokeStyle = '#ff9a3a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(L - 10, T + 4); g.lineTo(R + 10, T + 4); g.stroke();
        for (const ex of [L + 2, R - 2]) for (let s = 0; s < 3; s++) { const x = ex + (s - 1) * 7 + (q() - 0.5) * 4, h = 8 + q() * 14; g.fillStyle = '#2c0d30'; g.beginPath(); g.moveTo(x - 4, T); g.lineTo(x + (q() - 0.5) * 4, T - h); g.lineTo(x + 4, T); g.fill(); }
        isles.push({ x: tip[0], y: tip[1], L, R, T, mx });
        c.pts = [[L - 10, T + 4], [L + 8, T - 12], [R - 8, T - 12], [R + 10, T + 4], ...under.slice().reverse()];
        continue;
      }
      // glowing cracks: every point stays inside the rock
      for (let k = 0; k < 5; k++) { let x = U.lerp(c.x0 - 140, c.x1 + 140, q()), y = U.lerp(c.y0 - 20, sy - 40, q()); if (!inAny(x, y)) continue; const line = [[x, y]]; for (let s2 = 0; s2 < 7; s2++) { x += (q() - 0.5) * 36; y += 12 + q() * 22; if (y > sy || !inAny(x, y)) break; line.push([x, y]); } if (line.length < 3 || line.some(([lx, ly]) => U.onIcon(icons, lx, ly, 8))) continue; cracks.push(line); }
      // a lava fall pours from a notch on the OUTER edge only
      for (const side of (q() < 0.5 ? [3, -4] : [-4, 3])) { const fp = side > 0 ? pts[side] : pts[pts.length + side]; if (!fp || fp[1] > sy - 80) continue; if (outer.some((o) => o !== c && inPoly(o.pts, fp[0] + (side > 0 ? -12 : 12), fp[1] + 6))) continue; let ok = true; for (let y = fp[1]; y < sy; y += 18) if (U.onIcon(icons, fp[0], y, 14) || outer.some((o) => o !== c && inPoly(o.pts, fp[0], y))) { ok = false; break; } if (ok) { const left = side > 0, fy = fp[1] + 12, ph = q() * 6, fw = 12 + q() * 5;
          const edgeX = (y) => { let best = null; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay - y) * (by - y) <= 0 && ay !== by) { const x = U.lerp(ax, bx, (y - ay) / (by - ay)); if (best == null || (left ? x < best : x > best)) best = x; } } return best; };
          const path = []; let fx = null; for (let y = fy; y <= sy + 4; y += 8) { const e = edgeX(y); if (e == null) break; const inward = fw * 1.4 + 10 + (y - fy) * 0.04, wob = Math.sin((y - fy) * 0.03 + ph) * 5; const x = left ? e + inward + wob : e - inward + wob; if (fx == null) fx = x; path.push([x, y]); }
          if (path.length > 6 && path.every(([x, y]) => inPoly(pts, x - fw * 0.8, y) && inPoly(pts, x + fw * 0.8, y) || y > sy - 10)) {
            // glowing fissure the lava wells out of
            g.strokeStyle = '#0a0406'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 14, fy - 6); g.lineTo(fx - 5, fy - 1); g.lineTo(fx + 3, fy - 7); g.lineTo(fx + 13, fy - 2); g.stroke(); g.strokeStyle = '#ff8a2a'; g.lineWidth = 2; g.stroke();
            falls.push({ x: fx, y: fy, w: fw, path, ph }); break; } } }
      const sm = U.summit(pts);
      if (c.volcano) { /* crater, no spikes */ }
      else if (c === biggest) tower(g, sm[0], sm[1] + 8);
      else for (let i = 0; i < 6; i++) { const x = sm[0] + (q() - 0.5) * 60, y = U.ridgeY(pts, x) ?? sm[1]; g.fillStyle = '#2c0d30'; g.beginPath(); g.moveTo(x - 5, y + 4); g.lineTo(x + (q() - 0.5) * 6, y - 12 - q() * 22); g.lineTo(x + 5, y + 4); g.fill(); g.strokeStyle = 'rgba(255,120,60,.35)'; g.lineWidth = 1; g.stroke(); }
    }
    // small free-floating rock islets drifting in the open sky between the crags (drawn behind them)
    skyIsles = []; { const q = U.rng(91), tries = 80;
      for (let i = 0; i < tries && skyIsles.length < 4; i++) {
        const x = 80 + q() * (W - 160), y = 90 + q() * (sy - 330), s = 0.6 + q() * 0.7;
        const hw = 80 * s;
        if (y < 60 || U.onIcon(icons, x, y, 90) || [[0, -30], [-hw, 0], [hw, 0], [0, 0], [-hw * 0.5, 70 * s], [hw * 0.5, 70 * s], [0, 100 * s]].some(([dx, dy]) => inAny(x + dx, y + dy)) || U.dist(x, y, moon.x, moon.y) < moonR + hw + 30 || skyIsles.some((o) => U.dist(o.x, o.y, x, y) < 220) || (Math.abs(x - volc.x) < 220 && y > volc.y - 240)) continue;
        skyIsles.push({ x, y, s, ph: q() * 6, spr: isleSprite(((q() * 1e6) | 0), s) });
      } }
    // jagged rocks and broken basalt slabs sticking out of the lava sea (drawn over the sea, bases submerged)
    seaRocks = []; { const q = U.rng(23), n = Math.round(W / 260);
      for (let i = 0; i < n * 3 && seaRocks.length < n; i++) {
        const x = 30 + q() * (W - 60), y = sy + 10 + q() * 34, k = 0.55 + (y - sy) / 44 * 0.6, h = (30 + q() * 60) * k, w = (22 + q() * 40) * k;
        if (U.onIcon(icons, x, y - h, 20) || seaRocks.some((o) => Math.abs(o.x - x) < (o.w + w) * 0.8)) continue;
        const pts = [[x - w, y + 4]], m = 3 + ((q() * 3) | 0);
        for (let j = 1; j <= m; j++) { const u = j / (m + 1); pts.push([x - w + u * w * 2 + (q() - 0.5) * w * 0.3, y - h * (j % 2 ? 0.55 + q() * 0.45 : 0.25 + q() * 0.35)]); }
        pts.push([x + w, y + 4]);
        seaRocks.push({ x, y, w, h, pts, slab: q() < 0.4 });
      }
      seaRocks.sort((a, b) => a.y - b.y); }
  });

  function isleSprite(seed, s) {
    const q = U.rng(seed), w = 70 * s, d = 60 * s + q() * 30 * s;
    return { w, d, c: U.cache(Math.ceil(w * 2 + 40), Math.ceil(d + 60), (g) => {
      g.translate(w + 20, 22);
      const under = []; const n = 7; for (let i = 0; i <= n; i++) { const u = i / n; under.push([U.lerp(-w, w, u) + (i && i < n ? (q() - 0.5) * 8 : 0), 6 + d * Math.pow(Math.sin(u * Math.PI), 0.8) * (i % 2 ? 1 : 0.6 + q() * 0.2)]); }
      const path = () => { g.beginPath(); g.moveTo(-w, 4); g.lineTo(-w + 10, -8); g.lineTo(w - 10, -8); g.lineTo(w, 4); for (let i = under.length - 1; i >= 0; i--) g.lineTo(under[i][0], under[i][1]); g.closePath(); };
      const gr = g.createLinearGradient(0, -8, 0, d + 10); gr.addColorStop(0, '#68264c'); gr.addColorStop(0.6, '#42183e'); gr.addColorStop(1, '#a8384a'); g.fillStyle = gr; path(); g.fill();
      g.save(); path(); g.clip(); g.strokeStyle = 'rgba(255,150,60,.8)'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { let x = (q() - 0.5) * w, y = 0; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (q() - 0.5) * 12; y += 6 + q() * 8; g.lineTo(x, y); } g.stroke(); } g.restore();
      g.fillStyle = '#94405e'; g.beginPath(); g.moveTo(-w, 4); g.lineTo(-w + 10, -8); g.lineTo(w - 10, -8); g.lineTo(w, 4); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,170,90,.75)'; g.lineWidth = 1.5; path(); g.stroke();
      for (let k = 0; k < 4; k++) { const x = (q() - 0.5) * w * 1.6, h = 6 + q() * 14 * s; g.fillStyle = '#2c0d30'; g.beginPath(); g.moveTo(x - 3, -4); g.lineTo(x, -4 - h); g.lineTo(x + 3, -4); g.fill(); }
      if (q() < 0.6) { g.fillStyle = '#2c0d30'; g.fillRect(-4, -26 * s, 8, 20 * s); g.fillStyle = '#ff8a2a'; g.fillRect(-1.5, -22 * s, 3, 4); }
    }) };
  }

  function spawnEmber(atSea) { const sy = seaY(); return { x: Math.random() * E.w, y: atSea ? sy + Math.random() * 30 : Math.random() * E.h, vy: -U.rand(18, 55), ph: Math.random() * 6, s: U.rand(1, 2.4), life: 1 }; }

  function update(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, sy = seaY(); quipCool -= dt;
    terrain.tick();
    if (!embers.length) { embers = Array.from({ length: Math.round(W * H / 9000) }, () => spawnEmber(false)); ash = Array.from({ length: Math.round(W * H / 26000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(8, 20), ph: Math.random() * 6 })); }
    if (!plates.length) plates = Array.from({ length: Math.round(W / 70) }, () => ({ x: Math.random() * W, y: sy + 10 + Math.random() * 54, r: U.rand(10, 30), v: U.rand(4, 12), seed: (Math.random() * 1e6) | 0 }));
    for (const e of embers) { e.y += e.vy * dt; e.x += Math.sin(t * 1.3 + e.ph) * 14 * dt + 6 * dt; if (m.power > 0.3) { const dx = m.x - e.x, dy = m.y - e.y, d = Math.hypot(dx, dy); if (d < 130) { e.x += dx * dt * 2.2; e.y += dy * dt * 2.2; if (d < 10) { e.life = 0; impT.flare = Math.min(1, impT.flare + 0.35); } } } if (e.y < -10 || e.life <= 0) Object.assign(e, spawnEmber(true)); }
    for (const a of ash) { a.y += a.v * dt; a.x += Math.sin(t * 0.6 + a.ph) * 10 * dt; if (a.y > H) { a.y = -5; a.x = Math.random() * W; } }
    for (const p of plates) { p.x += p.v * dt; if (p.x > W + 40) p.x = -40; }
    // --- lava critters
    if (!slugs.length) slugs = Array.from({ length: Math.max(2, Math.round(W / 650)) }, () => ({ x: Math.random() * W, d: Math.random(), dir: Math.random() < 0.5 ? -1 : 1, v: U.rand(9, 16), ph: Math.random() * 6, scared: 0 }));
    if (!magmites.length) magmites = Array.from({ length: Math.max(1, Math.round(W / 900)) }, () => ({ x: Math.random() * W, d: Math.random(), v: U.rand(5, 10), out: 0, outT: U.rand(2, 8), blink: 0 }));
    for (const s of slugs) {
      s.ph += dt * (s.scared > 0 ? 9 : 3); s.scared = Math.max(0, s.scared - dt);
      if (m.power > 0.3 && U.dist(m.x, m.y, s.x, sy + 10 + s.d * 26) < 90 && quipCool < 0) { s.dir = s.x > m.x ? -1 : 1; E.say(s.x, sy - 14, U.pick(['cousin! how is the underworld?', 'nice ember. is that real?', 'tiny demon, big attitude', 'do not drop that on me']), 2.2); quipCool = 7; }
      s.x += s.dir * s.v * (s.scared > 0 ? 4 : 1) * dt; if (s.x < -30) { s.x = -30; s.dir = 1; } if (s.x > W + 30) { s.x = W + 30; s.dir = -1; }
      if (quipCool < 0 && Math.random() < dt * 0.012) { E.say(s.x, sy - 14, U.pick(['slow? I am pacing myself for eternity', 'I leave a trail of excellence. and slag.', 'technically I am a very hot snail', 'my shell melted in 1994. never looked back']), 2.6); quipCool = 9; }
    }
    for (const mg of magmites) {
      mg.x += mg.v * dt; if (mg.x > W + 60) mg.x = -60; mg.outT -= dt; mg.blink -= dt; if (mg.blink < -U.rand(2, 5)) mg.blink = 0.15;
      if (mg.outT < 0) { mg.outT = U.rand(4, 10); mg.want = !mg.want; if (mg.want && quipCool < 0 && Math.random() < 0.35) { E.say(mg.x, sy - 16, U.pick(["I'm not a rock. I just have rock energy.", 'drifting. professionally.', 'is this the express lane?']), 2.6); quipCool = 9; } }
      if (m.power > 0.3 && U.dist(m.x, m.y, mg.x, sy + 12) < 100) mg.want = false;
      mg.out = U.clamp(mg.out + (mg.want ? dt : -dt * 2), 0, 1);
    }
    fishT -= dt; if (fishT < 0) { fishT = U.rand(5, 12); const x0 = U.rand(W * 0.05, W * 0.9), dir = Math.random() < 0.5 ? -1 : 1; fishes.push({ x0, x1: x0 + dir * U.rand(70, 150), h: U.rand(50, 120), t: 0, dur: U.rand(1.1, 1.5) }); for (let k = 0; k < 10; k++) sparks.push({ x: x0, y: sy, vx: U.rand(-60, 60), vy: -U.rand(60, 180), t: 0.2 }); }
    for (let i = fishes.length - 1; i >= 0; i--) { const f = fishes[i]; f.t += dt; if (f.t > f.dur) { for (let k = 0; k < 10; k++) sparks.push({ x: f.x1, y: sy, vx: U.rand(-60, 60), vy: -U.rand(60, 160), t: 0.2 }); fishes.splice(i, 1); } }
    golemT -= dt; if (golemT < 0 && !golem) { golemT = U.rand(45, 80); let gx = null; for (let k = 0; k < 20; k++) { const x = U.rand(130, W - 130), ic = liveIcons(); if (!LavaFiend.footprint.some(([dx, dy]) => U.onIcon(ic, x + dx, sy + dy, 12) || U.onIcon(ic, x - dx, sy + dy, 12))) { gx = x; break; } } if (gx != null) golem = { x: gx, t: 0, dur: LavaFiend.DUR, said: false, dir: Math.random() < 0.5 ? -1 : 1 }; }
    if (golem) { golem.t += dt; if (!golem.said && golem.t > 5.6 && quipCool < 0) { golem.said = true; quipCool = 7; E.say(golem.x, sy - LavaFiend.H - 6, U.pick(['just came up to check the icons are still there', 'sorry, wrong desktop', 'who keeps clicking the volcano?', 'I was promised a jacuzzi']), 3); } if (golem.t > golem.dur) { golem = null; LavaFiend.free(); } }
    for (const is of isles) if (Math.random() < dt * 0.9) drips.push({ x: is.x + U.rand(-4, 4), y: is.y, vy: 0 });
    for (const si of skyIsles) if (Math.random() < dt * 0.4) drips.push({ x: si.x + U.rand(-3, 3), y: si.y + si.spr.d + Math.sin(t * 0.8 + si.ph) * 6, vy: 0, behind: true });
    for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i]; d.vy += 520 * dt; d.y += d.vy * dt; if (d.y > sy) { for (let k = 0; k < 4; k++) sparks.push({ x: d.x, y: sy, vx: U.rand(-40, 40), vy: -U.rand(40, 110), t: 0.4 }); drips.splice(i, 1); } }
    eruptT -= dt; if (eruptT < 0) { eruptT = U.rand(28, 50); erupting = 4.5; if (volc && quipCool < 0) { E.say(volc.x, volc.y - 40, U.pick(['scheduled eruption. we apologise for the inconvenience.', 'the mountain had a lot to get off its chest', 'forecast: 1200 °C with a chance of boulders', 'dormant? I was just resting my eyes', 'is it hot in here or is that your GPU?']), 3); quipCool = 8; } }
    erupting = Math.max(0, erupting - dt);
    craterT -= dt; if (crater && craterT < 0) { craterT = erupting > 0 ? 0.06 : 0.3; plume.push({ x: crater.x + U.rand(-crater.w * 0.4, crater.w * 0.4), y: crater.y, r: U.rand(10, 18), vx: U.rand(3, 10), vy: -U.rand(22, 40) * (erupting > 0 ? 2 : 1), t: 0, front: true }); }
    if (erupting > 0 && crater) for (let k = 0; k < 3; k++) fount.push({ x: crater.x + U.rand(-crater.w * 0.4, crater.w * 0.4), y: crater.y + 4, vx: U.rand(-90, 90), vy: -U.rand(200, 430), t: 0, behind: false });
    plumeT -= dt; if (volc && volcVisible && plumeT < 0) { plumeT = erupting > 0 ? 0.08 : 0.35; puff(volc); if (erupting > 0) plume[plume.length - 1].vy *= 1.8; }
    farT -= dt; if (farT < 0) { farT = 0.5; puff(farVolc, 0, true); }
    for (let i = plume.length - 1; i >= 0; i--) { const p = plume[i]; p.t += dt; p.vx += (p.ax || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.front) p.vy *= 1 - dt * 0.15; p.r += dt * (p.front ? 9 : p.far ? 3 : 6.5) * (p.front ? 1 : volc.k); if (p.t > 11 || p.y < -100) plume.splice(i, 1); }
    if (erupting > 0 && volc && volcVisible) for (let k = 0; k < 4; k++) fount.push({ x: volc.x + U.rand(-10, 10), y: volc.y + 4, vx: U.rand(-110, 110), vy: -U.rand(220, 520), t: 0, behind: true });
    for (let i = fount.length - 1; i >= 0; i--) { const f = fount[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 330 * dt; if (f.t > 3.2 || f.y > sy) fount.splice(i, 1); }
    for (let i = bombs.length - 1; i >= 0; i--) { const b = bombs[i]; b.t += dt; if (b.t < 0) continue; const u = b.t / b.dur; if (u >= 1) { for (let k = 0; k < 22; k++) { const a = Math.random() * TAU, v = U.rand(40, 220); sparks.push({ x: b.x1, y: b.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0 }); } scorch.push({ x: b.x1, y: b.y1, t: 0 }); bombs.splice(i, 1); continue; } b.x = U.lerp(b.x0, b.x1, u); b.y = U.lerp(b.y0, b.y1, u) - Math.sin(u * Math.PI) * b.h; }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt; if (s.t > 1.2) sparks.splice(i, 1); }
    for (let i = scorch.length - 1; i >= 0; i--) { scorch[i].t += dt; if (scorch[i].t > 6) scorch.splice(i, 1); }
    if (Math.random() < dt * 2.5) bubbles.push({ x: Math.random() * W, y: sy + 14 + Math.random() * 50, t: 0, r: U.rand(4, 10) });
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t += dt; if (b.t > 1.4) { for (let k = 0; k < 5; k++) sparks.push({ x: b.x, y: b.y, vx: U.rand(-40, 40), vy: -U.rand(60, 140), t: 0.5 }); bubbles.splice(i, 1); } }
    impT.flap += dt * (8 + Math.min(6, Math.hypot(m.vx, m.vy) / 120)); impT.flare = Math.max(0, impT.flare - dt * 1.6);
    if (Math.abs(m.vx) > 60) impT.dir = m.vx > 0 ? 1 : -1; impT.tilt += (U.clamp(m.vx * 0.0007, -0.35, 0.35) - impT.tilt) * Math.min(1, dt * 6);
    serpT -= dt; if (serpT < 0 && !serpent) { serpT = U.rand(16, 28); const x0 = U.rand(W * 0.1, W * 0.75); serpent = { x0, x1: x0 + U.rand(260, 420) * (Math.random() < 0.5 ? 1 : -1), h: U.rand(150, 230), t: 0, dur: 3.4, said: false }; }
    if (serpent) { serpent.t += dt; if (!serpent.said && serpent.t > 1.2 && quipCool < 0) { E.say(U.lerp(serpent.x0, serpent.x1, 0.5), sy - serpent.h - 20, U.pick(['swimming? no. marinating.', 'come on in, the lava is lovely', 'I shed my skin. it melted.', 'just commuting. mind the splash.']), 2); serpent.said = true; quipCool = 6; } if (serpent.t > serpent.dur + 1.2) serpent = null; }
    dragT -= dt; if (dragT < 0 && !dragon) { dragT = U.rand(30, 55); const dir = Math.random() < 0.5 ? 1 : -1; dragon = { x: dir > 0 ? -220 : W + 220, y: U.rand(H * 0.1, H * 0.3), dir, ph: 0 }; }
    if (dragon) { dragon.x += dragon.dir * 190 * dt; dragon.ph += dt * 5; dragon.y += Math.sin(t * 0.8) * 12 * dt; if (dragon.x < -300 || dragon.x > W + 300) dragon = null; }
  }

  function drawDragon(g, d) {
    const f = Math.sin(d.ph); g.save(); g.translate(d.x, d.y); g.scale(d.dir * 1.3, 1.3);
    g.fillStyle = '#2c0d30'; g.strokeStyle = 'rgba(255,110,50,.55)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-10, -2); g.lineTo(-30, -26 - f * 34); g.lineTo(-48, -20 - f * 40); g.lineTo(-44, -8 - f * 20); g.lineTo(-66, -12 - f * 30); g.lineTo(-40, 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-80, 6, -104, -6 + Math.sin(d.ph * 0.7) * 8); g.lineTo(-100, 2); g.quadraticCurveTo(-78, 12, -40, 6); g.fill();
    U.ellipse(g, -14, 2, 30, 9); g.fill(); g.beginPath(); g.moveTo(10, -2); g.quadraticCurveTo(26, -12, 36, -10); g.lineTo(48, -8); g.lineTo(36, -2); g.quadraticCurveTo(24, 2, 10, 8); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(34, -10); g.lineTo(30, -20); g.lineTo(38, -12); g.fill();
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, -16 - f * 26); g.lineTo(-4, -30 - f * 34); g.lineTo(-12, -14 - f * 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffb84a'; g.fillRect(38, -10, 2.5, 2); g.restore();
  }

  function drawCritters(g, sy, wave) {
    const t = E.time;
    // magmites: rock-shelled lava turtles drifting with the flow, peeking out now and then
    for (const mg of magmites) { const y = sy + 12 + mg.d * 24 + wave(mg.x) * 0.5, k = 0.8 + mg.d * 0.4; g.save(); g.translate(mg.x, y); g.scale(k, k);
      if (mg.out > 0) { const hx = 22 + mg.out * 10, hy = -6 - mg.out * 4; g.fillStyle = '#6a1c0c'; U.ellipse(g, hx - 6, hy + 4, 8, 5); g.fill(); g.fillStyle = '#8a2a10'; U.ellipse(g, hx, hy, 9, 7); g.fill(); g.fillStyle = mg.blink > 0 ? '#8a2a10' : '#ffe27a'; U.ellipse(g, hx + 3, hy - 2, 2.4, mg.blink > 0 ? 0.5 : 2.4); g.fill(); g.fillStyle = 'rgba(255,200,90,.7)'; g.fillRect(hx + 2, hy + 3, 6, 1.4); }
      g.fillStyle = '#3a1438'; g.beginPath(); g.moveTo(-30, 2); g.quadraticCurveTo(-26, -22, 0, -24); g.quadraticCurveTo(26, -22, 30, 2); g.closePath(); g.fill();
      g.strokeStyle = '#ff8a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-18, -2); g.lineTo(-10, -16); g.lineTo(4, -18); g.lineTo(14, -8); g.lineTo(20, -1); g.moveTo(-10, -16); g.lineTo(-4, -2); g.moveTo(4, -18); g.lineTo(6, -2); g.stroke();
      for (const sx of [-14, 2, 16]) { g.fillStyle = '#240a28'; g.beginPath(); g.moveTo(sx - 4, -18 + Math.abs(sx) * 0.3); g.lineTo(sx, -30 + Math.abs(sx) * 0.4); g.lineTo(sx + 4, -18 + Math.abs(sx) * 0.3); g.fill(); }
      g.fillStyle = 'rgba(255,200,90,.85)'; U.ellipse(g, 0, 3, 32, 3.5); g.fill(); g.restore(); }
    // lava slugs: crusty glowing slugs with eye stalks, crawling on the crust
    for (const s of slugs) { const y = sy + 8 + s.d * 26 + wave(s.x) * 0.5, k = 0.8 + s.d * 0.45, st = Math.sin(s.ph) * 0.12; g.save(); g.translate(s.x, y); g.scale(s.dir * k, k);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -4, 34, 'rgba(255,150,40,A)', 0.4); g.restore();
      g.fillStyle = '#ffc878'; g.beginPath(); g.moveTo(-26 * (1 + st), 2); g.quadraticCurveTo(-20, -10, 0, -12); g.quadraticCurveTo(16, -13, 22, -6); g.quadraticCurveTo(28, 0, 24, 2); g.closePath(); g.fill();
      g.fillStyle = '#6a2244'; for (const [px, py, r] of [[-14, -6, 4], [-4, -9, 3.5], [6, -9, 3], [14, -7, 2.4], [-20, -2, 2.6]]) { U.ellipse(g, px * (1 + st * 0.5), py, r, r * 0.7); g.fill(); }
      g.fillStyle = '#fff0b0'; U.ellipse(g, 2, 0, 22, 1.6); g.fill();
      g.strokeStyle = '#ff9a32'; g.lineWidth = 2; g.lineCap = 'round'; for (const [ex, ey] of [[26, -20], [32, -16]]) { const wx = ex + Math.sin(t * 2 + ex) * 2; g.beginPath(); g.moveTo(20, -8); g.quadraticCurveTo(22, -14, wx, ey); g.stroke(); g.fillStyle = '#2a0a2a'; U.circle(g, wx, ey, 2.6); g.fill(); g.fillStyle = '#ffe27a'; U.circle(g, wx + 0.8, ey - 0.6, 1); g.fill(); }
      g.restore(); }
    // jagged rocks and broken slabs jutting out of the lava
    for (const r of seaRocks) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, r.x, r.y, r.w * 1.6, 'rgba(255,130,40,A)', 0.45); g.restore();
      g.fillStyle = r.slab ? '#481a44' : '#481a44'; U.poly(g, r.pts); g.fill();
      g.fillStyle = 'rgba(255,110,30,.35)'; g.beginPath(); g.rect(r.x - r.w - 2, r.y - r.h * 0.3, r.w * 2 + 4, r.h * 0.3 + 6); g.save(); U.poly(g, r.pts); g.clip(); g.fillRect(r.x - r.w - 2, r.y - r.h * 0.3, r.w * 2 + 4, r.h * 0.3 + 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(r.x, r.y - r.h); g.lineTo(r.x + r.w, r.y + 4); g.lineTo(r.x, r.y + 4); g.fill(); g.restore();
      g.strokeStyle = 'rgba(255,170,90,.75)'; g.lineWidth = 1.4; g.lineJoin = 'round'; U.poly(g, r.pts.slice(0, -1), false); g.stroke();
      if (r.slab) { g.strokeStyle = 'rgba(255,140,50,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(r.x - r.w * 0.3, r.y - r.h * 0.2); g.lineTo(r.x, r.y - r.h * 0.4); g.lineTo(r.x + r.w * 0.2, r.y - r.h * 0.1); g.stroke(); }
      g.fillStyle = '#ffc878'; U.ellipse(g, r.x, r.y + 3, r.w * 1.1, 4 + Math.sin(t * 2 + r.x) * 0.8); g.fill(); g.fillStyle = '#ffe9a0'; U.ellipse(g, r.x, r.y + 2, r.w * 0.8, 1.4); g.fill(); }
    // leaping lava fish
    for (const f of fishes) { const u = f.t / f.dur, x = U.lerp(f.x0, f.x1, u), y = sy - Math.sin(u * Math.PI) * f.h, vx = f.x1 - f.x0, vy = -Math.cos(u * Math.PI) * f.h * Math.PI, a = Math.atan2(vy, vx);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, 22, 'rgba(255,140,40,A)', 0.6); g.restore();
      g.save(); g.translate(x, y); g.rotate(a); if (vx < 0) g.scale(1, -1); g.fillStyle = '#ff7a22'; U.ellipse(g, 0, 0, 12, 5); g.fill(); g.fillStyle = '#ffd36b'; U.ellipse(g, 2, 1, 7, 2); g.fill(); g.fillStyle = '#c23a10'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-18, -6); g.lineTo(-17, 6); g.fill(); g.beginPath(); g.moveTo(-2, -4); g.lineTo(4, -9); g.lineTo(6, -4); g.fill(); g.fillStyle = '#1a0606'; U.circle(g, 7, -1.5, 1.4); g.fill(); g.restore(); }
    // the Lost Fiend (lava-fiend.js) surfaces, scratches behind its ear wondering where it is, sinks back
    if (golem) { const gm = golem, up = U.smooth(U.clamp(Math.min(gm.t / 2, (gm.dur - gm.t) / 2.6), 0, 1));
      LavaFiend.draw(g, gm.x, sy, gm.t, up, gm.dir);
      if (Math.random() < 0.3 * up * (1 - up) * 4) sparks.push({ x: gm.x + U.rand(-70, 70), y: sy, vx: U.rand(-40, 40), vy: -U.rand(60, 140), t: 0.3 }); }
  }

  // newest puffs last, so each one billows out in front of the older smoke above it
  function drawSmoke(g, front) {
    for (const p of plume) { if (p.front !== front || (!front && !p.far && !volcVisible)) continue; const d = p.r * (front ? 1.8 : 2.5); g.globalAlpha = U.clamp((11 - p.t) / 5, 0, 1) * U.clamp(0.35 + p.t * 1.5, 0, front ? 0.55 : 0.96); g.drawImage(p.far ? farSmoke : smoke, p.x - d / 2, p.y - d / 2, d, d); }
    g.globalAlpha = 1;
  }

  function draw(g) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, sy = seaY();
    g.drawImage(bg, 0, 0, W, H);
    for (const c of clouds) { const span = W + c.w, x = ((c.x + t * c.v + c.w / 2) % span) - c.w; g.drawImage(c.c, x, c.y - c.h / 2, c.w, c.h); }
    g.drawImage(land, 0, landY, W, H - landY);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
    g.setLineDash([14, 46]); g.strokeStyle = 'rgba(255,240,180,.4)'; for (let i = 0; i < flows.length; i++) { g.lineWidth = i ? 1.6 : 3.5; g.lineDashOffset = -t * (i ? 14 : 24); U.poly(g, flows[i], false); g.stroke(); }
    g.setLineDash([22, 38]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,230,150,.55)'; g.lineDashOffset = -t * 32; for (const ln of rivers) { U.poly(g, ln.slice(0, Math.ceil(ln.length * 0.7)), false); g.stroke(); }
    g.setLineDash([]);
    for (let i = 0; i < glints.length; i++) { const l = glints[i]; if (l.beacon) U.glow(g, l.x, l.y, l.r * (1.1 + Math.sin(t * 2.2) * 0.35), 'rgba(255,60,30,A)', 0.85); else U.glow(g, l.x, l.y, l.r, 'rgba(255,100,30,A)', 0.4 + Math.sin(t * 6 + i * 2) * 0.1); }
    g.restore();
    drawSmoke(g, false);
    g.save(); g.globalCompositeOperation = 'lighter';
    U.glow(g, farVolc.x, farVolc.y, 46 * volc.k, 'rgba(255,150,60,A)', 0.55 + Math.sin(t * 2.7) * 0.15);
    U.glow(g, volc.x, volc.y + 4, (110 + erupting * 30) * volc.k, 'rgba(255,130,40,A)', 0.55 + Math.sin(t * 2) * 0.12 + erupting * 0.08);
    g.restore();
    g.fillStyle = 'rgba(255,170,60,.9)'; for (const f2 of fount) if (f2.behind) g.fillRect(f2.x - 2, f2.y - 2, 4, 4);
    for (const si of skyIsles) { const by = si.y + Math.sin(t * 0.8 + si.ph) * 6; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, si.x, by + si.spr.d * 0.7, si.spr.w * 1.1, 'rgba(255,90,30,A)', 0.22); g.restore(); g.drawImage(si.spr.c, si.x - si.spr.w - 20, by - 22); }
    g.fillStyle = '#ffb347'; for (const d of drips) if (d.behind) g.fillRect(d.x - 1.3, d.y - 4, 2.6, 6);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    drawSmoke(g, true);
    for (const is of isles) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, is.x, is.y, 26 + Math.sin(t * 3 + is.x) * 4, 'rgba(255,140,40,A)', 0.6); g.restore(); }
    for (const d of drips) if (!d.behind) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, d.x, d.y, 9, 'rgba(255,140,40,A)', 0.7); g.restore(); g.fillStyle = '#ffd36b'; U.ellipse(g, d.x, d.y, 2.2, 3.6); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
    for (let i = 0; i < cracks.length; i++) { const p = 0.55 + Math.sin(t * 1.4 + i * 1.7) * 0.35; g.strokeStyle = `rgba(255,100,70,${0.26 * p})`; g.lineWidth = 5; U.poly(g, cracks[i], false); g.stroke(); g.strokeStyle = `rgba(255,205,145,${0.7 * p})`; g.lineWidth = 1.3; U.poly(g, cracks[i], false); g.stroke(); }
    if (crater) { U.glow(g, crater.x, crater.y + 4, crater.w * 1.6 + erupting * 20, 'rgba(255,120,30,A)', 0.5 + Math.sin(t * 2.3) * 0.12 + erupting * 0.1); for (const ln of vRivers) { g.strokeStyle = `rgba(255,140,40,${0.3 + Math.sin(t * 1.9 + ln[0][0]) * 0.12})`; g.lineWidth = 9; U.poly(g, ln, false); g.stroke(); } }
    for (const l of lights) { const f = 0.8 + Math.sin(t * 7 + l.s) * 0.12; if (l.k === 'beacon') { U.glow(g, l.x, l.y, 70 + Math.sin(t * 2.2) * 10, 'rgba(255,90,20,A)', 0.8); U.glow(g, l.x, l.y, 22, 'rgba(255,230,140,A)', 0.9); } else U.glow(g, l.x, l.y, 18, 'rgba(255,110,30,A)', 0.6 * f); }
    g.restore();
    for (const f of falls) {
      const P = f.path, end = P[P.length - 1], n = P.length;
      const ribbon = (k, jit) => { g.beginPath(); for (let i = 0; i < n; i++) { const u = i / (n - 1), hw = f.w * (0.35 + u * 0.75) * k + Math.sin(i * 1.7 + f.ph) * jit; i ? g.lineTo(P[i][0] - hw, P[i][1]) : g.moveTo(P[i][0] - hw * 0.4, P[i][1]); } for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), hw = f.w * (0.35 + u * 0.75) * k + Math.cos(i * 1.3 + f.ph) * jit; g.lineTo(P[i][0] + (i ? hw : hw * 0.4), P[i][1]); } g.closePath(); };
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, f.x, f.y, 30, 'rgba(255,120,30,A)', 0.6); for (let i = 0; i < n; i += 6) U.glow(g, P[i][0], P[i][1], 20 + i * 0.6, 'rgba(255,100,25,A)', 0.18); U.glow(g, end[0], sy, 56, 'rgba(255,170,60,A)', 0.5); g.restore();
      g.fillStyle = '#7a2238'; ribbon(1.15, 2.5); g.fill();
      g.fillStyle = '#f2603a'; ribbon(0.85, 1.5); g.fill();
      g.fillStyle = '#ff9a32'; ribbon(0.5, 1); g.fill();
      g.save(); g.lineCap = 'round'; g.setLineDash([18, 30]); g.lineDashOffset = -t * 60; g.strokeStyle = 'rgba(255,240,170,.85)'; g.lineWidth = 2.2; U.poly(g, P, false); g.stroke(); g.setLineDash([8, 40]); g.lineDashOffset = -t * 45 + 13; g.strokeStyle = 'rgba(255,220,140,.6)'; g.lineWidth = 1.5; U.poly(g, P.map(([x, y], i) => [x + f.w * 0.3 * (i / n), y]), false); g.stroke(); g.restore();
      g.fillStyle = '#ffd36b'; for (let k = 0; k < 4; k++) { const a = t * 3 + k * 1.6; U.ellipse(g, end[0] + Math.sin(a) * f.w * 0.9, sy + 2, 6 + (k % 2) * 3, 2.4); g.fill(); }
      if (Math.random() < 0.3) sparks.push({ x: f.path[f.path.length - 1][0] + U.rand(-8, 8), y: sy, vx: U.rand(-50, 50), vy: -U.rand(60, 170), t: 0.3 }); }
    if (!seaGrad) { seaGrad = g.createLinearGradient(0, sy, 0, H); seaGrad.addColorStop(0, '#ffc878'); seaGrad.addColorStop(0.25, '#f4684a'); seaGrad.addColorStop(1, '#7a1c3c'); }
    const wave = (x) => Math.sin(x * 0.018 + t * 1.6) * 3 + Math.sin(x * 0.006 - t * 0.7) * 5;
    g.fillStyle = seaGrad; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, sy + wave(x)); g.lineTo(W, H); g.fill();
    g.save(); for (let i = 0; i < 5; i++) { const y = sy + 14 + i * 12; g.setLineDash([40 + i * 12, 70 + i * 10]); g.lineDashOffset = -t * (26 + i * 9); g.strokeStyle = `rgba(255,225,140,${0.35 - i * 0.05})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + t + i) * 2); g.stroke(); } g.restore();
    for (const p of plates) { g.save(); g.translate(p.x, p.y + wave(p.x) * 0.5); g.scale(1, 0.32); U.blob(g, 0, 0, p.r, p.seed, 0.3, 12); g.fillStyle = '#4e1838'; g.fill(); g.strokeStyle = 'rgba(255,196,130,.85)'; g.lineWidth = 4; g.stroke(); g.restore(); }
    for (const b of bubbles) { const k = b.t / 1.4; g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(b.x, b.y, b.r * (0.4 + k), Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(140,30,5,.6)'; g.lineWidth = 1; g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; const hg = g.createLinearGradient(0, sy - 90, 0, sy + 10); hg.addColorStop(0, 'rgba(255,120,40,0)'); hg.addColorStop(1, 'rgba(255,140,50,.28)'); g.fillStyle = hg; g.fillRect(0, sy - 90, W, 100); g.restore();
    if (serpent) { const s = serpent, P = (u) => [U.lerp(s.x0, s.x1, u), sy - Math.sin(u * Math.PI) * s.h], head = s.t / s.dur;
      for (let i = 16; i >= 0; i--) { const u = head - i * 0.035; if (u <= 0 || u >= 1) continue; const [x, y] = P(u); if (y > sy + 4) continue; const r = 13 - i * 0.55; g.fillStyle = i === 0 ? '#74213c' : '#601a3a'; U.circle(g, x, y, r); g.fill(); g.fillStyle = 'rgba(255,140,40,.75)'; U.circle(g, x, y + r * 0.45, r * 0.45); g.fill(); g.fillStyle = '#2a0a2a'; g.beginPath(); g.moveTo(x - 3, y - r); g.lineTo(x, y - r - 7); g.lineTo(x + 3, y - r); g.fill(); }
      if (head > 0 && head < 1) { const [hx, hy] = P(head), [nx, ny] = P(Math.min(1, head + 0.01)), a = Math.atan2(ny - hy, nx - hx); g.save(); g.translate(hx, hy); g.rotate(a); g.fillStyle = '#74213c'; U.ellipse(g, 10, 0, 14, 9); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, 14, -4, 2.4); g.fill(); g.fillStyle = '#2a0a2a'; g.beginPath(); g.moveTo(4, -7); g.lineTo(-6, -16); g.lineTo(8, -9); g.fill(); g.restore(); }
      for (const u of [0.02, 0.98]) if (Math.abs(head - u) < 0.12 || (u > 0.5 && head > 0.95 && head < 1.25)) { const x = P(u)[0]; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, sy, 50, 'rgba(255,180,60,A)', 0.6); g.restore(); if (Math.random() < 0.6) sparks.push({ x: x + U.rand(-10, 10), y: sy, vx: U.rand(-60, 60), vy: -U.rand(90, 220), t: 0 }); } }
    for (const sc of scorch) { const a = U.clamp(1 - sc.t / 6, 0, 1); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, sc.x, sc.y, 40, 'rgba(255,120,30,A)', 0.6 * a); g.restore(); }
    for (const b of bombs) if (b.t >= 0) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, b.x, b.y, 26, 'rgba(255,140,40,A)', 0.9); g.restore(); g.fillStyle = '#ffe08a'; U.circle(g, b.x, b.y, 5); g.fill(); g.fillStyle = 'rgba(40,20,20,.35)'; U.circle(g, b.x - 10, b.y + 4, 7); g.fill(); }
    g.fillStyle = 'rgba(255,170,60,.9)'; for (const f2 of fount) if (!f2.behind) g.fillRect(f2.x - 2, f2.y - 2, 4, 4);
    g.fillStyle = '#ffc45a'; for (const s of sparks) { g.globalAlpha = U.clamp(1 - s.t / 1.2, 0, 1); g.fillRect(s.x - 1.2, s.y - 1.2, 2.6, 2.6); } g.globalAlpha = 1;
    drawCritters(g, sy, wave);
    if (dragon) drawDragon(g, dragon);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < embers.length; i++) { const e = embers[i], fl = 0.55 + Math.sin(t * 6 + e.ph) * 0.45; g.fillStyle = `rgba(255,${150 + (fl * 80) | 0},60,${0.85 * fl * e.life})`; g.fillRect(e.x, e.y, e.s, e.s); if (i % 7 === 0) U.glow(g, e.x, e.y, 9, 'rgba(255,120,40,A)', 0.4 * fl); } g.restore();
    g.fillStyle = 'rgba(70,60,62,.6)'; for (const a of ash) g.fillRect(a.x, a.y, 2, 2);
    if (m.power > 0.05 && !U.onIcon(E.icons, m.x, m.y, 0)) LavaFiend.imp(g, m.x, m.y, E.time, impT.dir, impT.flap, impT.tilt, impT.flare, m.power);
  }

  function click(x, y) {
    impT.flare = 1;
    erupting = 3.5;
    const sy = seaY();
    const src = crater || (volcVisible ? volc : null);
    for (let i = 0; i < 4; i++) {
      const sx = src ? src.x : U.clamp(x + U.rand(-160, 160), 60, E.w - 60);
      const sy0 = src ? src.y : sy;
      bombs.push({ x0: sx, y0: sy0, x1: x + U.rand(-50, 50), y1: y + U.rand(-30, 30), h: U.rand(220, 360), t: -i * 0.35, dur: U.rand(1.4, 1.9), x: sx, y: sy0 });
    }
    if (!src) for (let k = 0; k < 14; k++) sparks.push({ x: U.clamp(x + U.rand(-40, 40), 40, E.w - 40), y: sy, vx: U.rand(-70, 70), vy: -U.rand(90, 220), t: 0.1 });
    E.say(x, y - 20, U.pick(['special delivery, extra crispy', 'you clicked. the volcano listened.', 'return to sender: one volcano', 'that is not how you defrost a desktop']), 2.2);
  }
  return { dbg: () => ({ crags, crater, summon(k) { if (k === 'erupt') eruptT = 0; if (k === 'golem') golemT = 0; if (k === 'fish') fishT = 0; if (k === 'serpent') serpT = 0; } }), update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

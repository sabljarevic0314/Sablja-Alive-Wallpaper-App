'use strict';
// ZEN GARDEN - side view of a Japanese karst landscape between dusk and night. Every icon group is a tall misty rock
// pillar with moss, twisted pines, a torii or stone lanterns on top; the pillars rise out of a still lake
// that mirrors them. Far behind: a seated Buddha carved into a cliff shrine and one pagoda on its own mountain that
// releases sky lanterns (art in ../zen-art.js). A cherry tree and a red arched bridge stand on the shore, waterfalls
// drop from the pillars, a boatman poles his sampan by, red-crowned cranes fly over, koi jump, fireflies come out. Cursor = wind
// (pushes the petals), click = temple bell (rings spread over the water). Big event: a golden koi climbs a waterfall
// and turns into a dragon (three colours take turns) that crosses the sky and back behind the pillars, leaving a soft rain on the lake.
Modes.zen = function (E) {
  const TAU = U.TAU;
  let bg = null, bgKey = '', far = null, lanternSpr = null, mist = null, cliffs = [], falls = [], lights = [], sun = null, petals = [], flies = [], ripples = [], cranes = null, boat = null, koi = null;
  let quipCool = 6, craneT = 14, koiT = 6, treeAt = null, legend = null, legendT = 20, rain = [];
  const lakeY = () => E.h - (E.safeBottom || 0) - 150;

  // the backdrop is composed 1080 units tall and scaled to the screen; repainted only when a landmark has to move
  const unit = () => E.h / 1080;
  function paintBg(bx, px, sx) {
    const key = [E.w, E.h, U.bgScale, Math.round(bx), Math.round(px), Math.round(sx)].join('|'); if (key === bgKey) return; bgKey = key;
    const W = E.w, H = E.h, ly = lakeY(), u = unit();
    sun = { x: sx, y: ly - 464 * u, r: 59 * u }; far = { bx, px };
    if (bg) bg.width = bg.height = 0;
    bg = U.cache(W, H, (g) => { g.scale(u, u); ZenArt.paint(g, W / u, H / u, ly / u, { bx: bx / u, px: px / u, sun: { x: sx / u, y: sun.y / u, r: 59 }, scale: u }); });
  }
  // put the shrine, the pagoda and the moon where the icon pillars hide the least of them
  function placeFar(icons) {
    const W = E.w, ly = lakeY(), u = unit();
    const inside = (c, x, y) => { let hit = false; const P = c.pts; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit; } return hit; };
    // share of a landmark's box hidden by icons or pillars, the middle columns counting most
    const hidden = (x, hw, y0, y1) => { let n = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const sx = x + (i / 3 - 1) * hw * u, sy = ly - (y0 + (y1 - y0) * j / 6) * u; if (U.onIcon(icons, sx, sy, 0) || cliffs.some((c) => inside(c, sx, sy))) n += 4 - Math.abs(i - 3); } return n / 112; };
    const spots = []; for (let f = 0.14; f <= 0.865; f += 0.025) spots.push(f);
    const b = spots.map((f) => [f, hidden(W * f, 110, 200, 460) * 4 + Math.abs(f - 0.19) * 0.5]), p = spots.map((f) => [f, hidden(W * f, 80, 260, 570) * 4 + Math.abs(f - 0.75) * 0.5]);
    let best = [0.19, 0.75], cost = 1e9; for (const [fb, cb] of b) for (const [fp, cp] of p) if (Math.abs(fb - fp) * W > 540 * u && cb + cp < cost) { cost = cb + cp; best = [fb, fp]; }
    let sx = W * 0.45, sc = 1e9; for (const f of spots) { if (Math.abs(f - best[0]) * W < 230 * u || Math.abs(f - best[1]) * W < 180 * u) continue; const c = hidden(W * f, 60, 405, 525) * 4 + Math.abs(f - 0.45) * 0.3; if (c < sc) { sc = c; sx = W * f; } }
    paintBg(W * best[0], W * best[1], sx);
  }

  function makeBg() {
    const W = E.w;
    bgKey = ''; paintBg(W * 0.19, W * 0.75, W * 0.45);
    lanternSpr = ZenArt.lanternSprite();
    mist = U.cache(1600, 220, (g) => { const q2 = U.rng(9); for (let i = 0; i < 60; i++) { const x = 40 + q2() * 1520, y = 60 + q2() * 110, r = 40 + q2() * 90; for (const ox of [-1600, 0, 1600]) U.glow(g, x + ox, y, r, 'rgba(255,225,215,A)', 0.22); } }, true);
    petals = []; flies = [];
  }
  makeBg();

  // sky lanterns: a column that lifts off the pagoda and spreads, plus a few that have drifted far away
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  function drawLanterns(g, t) {
    const W = E.w, u = unit(), ly = lakeY(), y0 = ZenArt.release(1080, ly / u) * u, dir = far.px > W / 2 ? -1 : 1;
    const one = (x, y, s, a) => { const d = s * u * 80 / ZenArt.LS; g.globalAlpha = a; g.drawImage(lanternSpr, x - d / 2, y - d / 2, d, d); };
    for (let i = 0; i < 90; i++) {
      const v = (i / 90 + t / 120) % 1, x = far.px + dir * W * 0.19 * v * v + (hash(i, 1) - 0.5) * (150 * u * Math.min(1, v * 6) + v * Math.min(W, 1920 * u) * 0.26) + Math.sin(t * 0.5 + i) * 6 * u;
      const y = y0 - v * 460 * u + (hash(i, 2) - 0.5) * 80 * u * Math.min(1, v * 8), s = 2 + (1 - v) * 1.2 + hash(i, 3) * hash(i, 4) * 6.5 * (0.3 + v);
      one(x, y, s, Math.min(1, v * 14, (1 - v) * 7));
    }
    for (let i = 0; i < 20; i++) one((hash(i, 5) * W + t * (3 + hash(i, 6) * 4) * u) % W, y0 - (40 + hash(i, 7) * 420) * u + Math.sin(t * 0.4 + i * 2) * 8 * u, 1.4 + hash(i, 8) * 2.2, 0.85);
    g.globalAlpha = 1;
  }

  function pine(g, x, y, s, dir) {
    g.strokeStyle = '#2a1f25'; g.lineCap = 'round'; g.lineWidth = 4.5 * s;
    const tx = x + dir * 26 * s, ty = y - 34 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - dir * 10 * s, y - 20 * s, tx, ty); g.stroke();
    g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(x + dir * 2 * s, y - 14 * s); g.quadraticCurveTo(x + dir * 22 * s, y - 16 * s, x + dir * 40 * s, y - 12 * s); g.stroke();
    for (const [px, py, w] of [[tx, ty - 4 * s, 26], [x + dir * 40 * s, y - 14 * s, 20], [tx - dir * 18 * s, ty + 8 * s, 18], [tx + dir * 8 * s, ty - 14 * s, 15]]) { g.fillStyle = '#26402f'; U.ellipse(g, px, py, w * s, 6.5 * s); g.fill(); g.fillStyle = '#3f6247'; U.ellipse(g, px - 2 * s, py - 2.5 * s, w * 0.8 * s, 3.5 * s); g.fill(); }
  }
  function torii(g, x, y) { g.fillStyle = '#c0392b'; g.fillRect(x - 20, y - 44, 5, 44); g.fillRect(x + 15, y - 44, 5, 44); g.fillRect(x - 24, y - 36, 48, 4); g.fillStyle = '#1e1418'; g.beginPath(); g.moveTo(x - 32, y - 46); g.quadraticCurveTo(x, y - 41, x + 32, y - 46); g.lineTo(x + 30, y - 51); g.quadraticCurveTo(x, y - 47, x - 30, y - 51); g.closePath(); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(x - 26, y - 45, 52, 4); }
  function lantern(g, x, y) { g.fillStyle = '#8f8a86'; g.fillRect(x - 2.5, y - 12, 5, 12); g.fillRect(x - 6, y - 14, 12, 3); g.fillStyle = '#b3aca5'; g.fillRect(x - 5, y - 22, 10, 8); g.fillStyle = '#ffcf7a'; g.fillRect(x - 3, y - 20, 6, 4); g.fillStyle = '#6f6a66'; g.beginPath(); g.moveTo(x - 9, y - 22); g.lineTo(x, y - 30); g.lineTo(x + 9, y - 22); g.fill(); lights.push({ x, y: y - 18, k: 'lamp' }); }

  const terrain = U.terrain(E, (g, icons) => {
    const W = E.w, H = E.h, ly = lakeY();
    cliffs = U.landforms(icons).map((p) => ({ ...p, pts: U.massif(E, p, { shape: 'dome', lift: 54, padX: 46, spread: 0.12, rough: 0.7 }) }));
    placeFar(icons);
    falls = []; lights = [];
    const order = cliffs.slice().sort((a, b) => b.icons.length - a.icons.length);
    for (const c of cliffs) {
      const q = U.rng(c.seed + 2), pts = c.pts, cx = (c.x0 + c.x1) / 2, litRight = cx < sun.x;
      const gr = g.createLinearGradient(c.x0 - 140, 0, c.x1 + 140, 0); gr.addColorStop(0, litRight ? '#3b3c5a' : '#b5837f'); gr.addColorStop(0.5, '#5e5873'); gr.addColorStop(1, litRight ? '#b5837f' : '#3b3c5a'); g.fillStyle = gr; U.poly(g, pts); g.fill();
      g.save(); U.poly(g, pts); g.clip();
      for (let i = 0; i < 70; i++) { const x = U.lerp(c.x0 - 200, c.x1 + 200, q()), y = U.lerp(c.y0 - 60, ly, q()), len = 30 + q() * 120; g.strokeStyle = q() < 0.7 ? 'rgba(25,22,45,.22)' : 'rgba(255,220,210,.12)'; g.lineWidth = 1 + q() * 2.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (q() - 0.5) * 16, y + len * 0.5, x + (q() - 0.5) * 10, y + len); g.stroke(); }
      for (let i = 0; i < 7; i++) { const x = U.lerp(c.x0 - 140, c.x1 + 140, q()), ry = U.ridgeY(pts, x); if (ry == null) continue; const y = U.lerp(ry + 40, ly - 30, q()); if (U.onIcon(icons, x, y, 10)) continue; g.fillStyle = 'rgba(60,95,62,.75)'; U.ellipse(g, x, y, 14 + q() * 22, 4 + q() * 3); g.fill(); }
      const mg = g.createLinearGradient(0, ly - 200, 0, ly); mg.addColorStop(0, 'rgba(255,220,210,0)'); mg.addColorStop(1, 'rgba(255,220,210,.6)'); g.fillStyle = mg; g.fillRect(c.x0 - 600, ly - 200, c.x1 - c.x0 + 1200, 200);
      g.restore();
      // moss cap along the top edge
      const top = pts.filter(([x, y]) => y < c.y0 + 10); if (top.length > 1) { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#3f5f40'; g.lineWidth = 12; U.poly(g, top, false); g.stroke(); g.strokeStyle = '#6d8f5a'; g.lineWidth = 5; g.save(); g.translate(0, -3); U.poly(g, top, false); g.stroke(); g.restore(); for (const [x, y] of top) { g.fillStyle = '#4c7050'; U.circle(g, x + (q() - 0.5) * 10, y - 4, 6 + q() * 6); g.fill(); } }
      // pines leaning out from the shoulders
      for (const [i, dir] of [[6, -1], [pts.length - 7, 1]]) { const p = pts[i]; if (p && !U.onIcon(icons, p[0] + dir * 20, p[1] - 20, 6)) pine(g, p[0] + dir * 4, p[1] + 6, 0.9 + q() * 0.4, dir); }
      for (const [i, dir] of [[3, -1], [pts.length - 4, 1]]) { const p = pts[i]; if (p && p[1] < ly - 60 && !U.onIcon(icons, p[0] + dir * 20, p[1] - 20, 6) && q() < 0.6) pine(g, p[0], p[1], 0.7 + q() * 0.3, dir); }
      const s = U.summit(pts);
      if (c === order[0]) { for (const dx of [-16, 16]) lantern(g, s[0] + dx, s[1] + 4); if (!U.onIcon(icons, s[0] + 44, s[1] - 16, 6)) pine(g, s[0] + 28, s[1] + 6, 0.9, 1); } else if (c === order[1]) torii(g, s[0], s[1] + 4); else { lantern(g, s[0] - 10, s[1] + 4); if (q() < 0.5) pine(g, s[0] + 14, s[1] + 6, 0.8, 1); }
      // waterfall: a spring cave in the rock face below the icons, the water runs down the face into the lake
      if ((c === order[0] || c === order[2] || (c === order[1] && cliffs.length < 3)) && falls.length < 2) {
        const ys = c.y1 + 96;
        if (ly - ys > 90) {
          let fx = null;
          for (const u of [0.5, 0.32, 0.68, 0.2, 0.8]) { const x = U.lerp(c.x0, c.x1, u) + (q() - 0.5) * 16, ry = U.ridgeY(pts, x); if (ry == null || ry > ys - 30) continue; let ok = true; for (let y = ys - 8; y < ly; y += 14) if (U.onIcon(icons, x, y, 6)) { ok = false; break; } if (ok) { fx = x; break; } }
          if (fx != null) {
            const fw = 15 + q() * 6;
            // the cave mouth with a mossy lip
            g.fillStyle = 'rgba(30,24,40,.55)'; U.ellipse(g, fx, ys + 2, fw * 1.25, 13); g.fill();
            g.fillStyle = '#1a1424'; U.ellipse(g, fx, ys, fw * 0.95, 10); g.fill();
            g.fillStyle = '#0c0a14'; U.ellipse(g, fx, ys + 2, fw * 0.7, 6); g.fill();
            g.fillStyle = '#4c7050'; for (let k = 0; k < 7; k++) { U.circle(g, fx - fw * 1.2 + k * fw * 0.4, ys - 9 + Math.abs(k - 3) * 1.5 + q() * 2, 3 + q() * 3); g.fill(); }
            g.strokeStyle = '#3f5f40'; g.lineWidth = 1.4; for (let k = 0; k < 5; k++) { const vx = fx - fw * 1.1 + q() * fw * 2.2; g.beginPath(); g.moveTo(vx, ys - 6); g.quadraticCurveTo(vx + (q() - 0.5) * 8, ys + 8, vx + (q() - 0.5) * 6, ys + 14 + q() * 16); g.stroke(); }
            // wet dark streak down the rock behind the water
            const wg = g.createLinearGradient(0, ys, 0, ly); wg.addColorStop(0, 'rgba(20,18,36,.45)'); wg.addColorStop(1, 'rgba(20,18,36,.15)'); g.fillStyle = wg; g.beginPath(); g.moveTo(fx - fw * 0.8, ys + 4); g.lineTo(fx - fw * 1.5, ly); g.lineTo(fx + fw * 1.5, ly); g.lineTo(fx + fw * 0.8, ys + 4); g.fill();
            for (const sx of [-1, 1]) { g.fillStyle = 'rgba(70,110,72,.8)'; U.ellipse(g, fx + sx * fw * 1.9, ly - 6, 14 + q() * 8, 5); g.fill(); }
            falls.push({ x: fx, y: ys + 4, w: fw });
          }
        }
      }
    }
    // shore: cherry tree and arched bridge in the widest gaps between the pillars
    const free = []; let run = null; for (let x = 40; x < W - 40; x += 10) { const busy = cliffs.some((c) => { const ry = U.ridgeY(c.pts, x); return ry != null && ry < ly - 40; }); if (!busy) { if (!run) run = [x, x]; else run[1] = x; } else if (run) { free.push(run); run = null; } } if (run) free.push(run);
    free.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    treeAt = null;
    if (free[0] && free[0][1] - free[0][0] > 160) { const x = (free[0][0] + free[0][1]) / 2; treeAt = { x, y: ly + 4 }; cherry(g, x, ly + 4, Math.min(1.3, (free[0][1] - free[0][0]) / 300), icons); }
    if (free[1] && free[1][1] - free[1][0] > 220) bridge(g, (free[1][0] + free[1][1]) / 2, ly + 10, Math.min(300, free[1][1] - free[1][0] - 20));
  });

  function cherry(g, x, y, s, icons) {
    const q = U.rng(31); g.fillStyle = '#3a2c33'; U.ellipse(g, x, y + 2, 70 * s, 9); g.fill(); g.fillStyle = '#4f6b45'; U.ellipse(g, x, y - 2, 64 * s, 7); g.fill();
    g.strokeStyle = '#2c1f26'; g.lineCap = 'round'; const br = (px, py, a, len, w, d) => { const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a + 0.3) * len * 0.5, py + Math.sin(a + 0.3) * len * 0.5, nx, ny); g.stroke(); if (d < 4) { br(nx, ny, a - 0.45 - q() * 0.3, len * 0.72, w * 0.68, d + 1); br(nx, ny, a + 0.4 + q() * 0.3, len * 0.7, w * 0.68, d + 1); } else blooms.push([nx, ny]); };
    const blooms = []; br(x, y, -Math.PI / 2 - 0.15, 70 * s, 11 * s, 0);
    for (const [bx, by] of blooms) { if (U.onIcon(icons, bx, by, 20)) continue; for (let k = 0; k < 5; k++) { const cx = bx + (q() - 0.5) * 40 * s, cy = by + (q() - 0.5) * 26 * s, r = (10 + q() * 14) * s; g.fillStyle = ['#f6a9c4', '#f9c4d6', '#fde3ec', '#ec8fb2'][(q() * 4) | 0]; U.circle(g, cx, cy, r); g.fill(); } }
  }
  function bridge(g, x, y, w) {
    const h = w * 0.22; g.strokeStyle = '#a8322a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - h * 2, x + w / 2, y); g.stroke();
    g.strokeStyle = '#d0453a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w / 2, y - 18); g.quadraticCurveTo(x, y - h * 2 - 18, x + w / 2, y - 18); g.stroke();
    for (let i = 0; i <= 10; i++) { const u = i / 10, bx = U.lerp(x - w / 2, x + w / 2, u), by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - h * 2) + u * u * y; g.fillStyle = '#a8322a'; g.fillRect(bx - 1.5, by - 18, 3, 18); }
    for (const u of [0.15, 0.85]) { const bx = U.lerp(x - w / 2, x + w / 2, u), by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - h * 2) + u * u * y; g.fillStyle = '#2a1f25'; g.fillRect(bx - 1, by - 34, 2, 16); g.fillStyle = '#ffd08a'; g.fillRect(bx - 4, by - 42, 8, 9); lights.push({ x: bx, y: by - 38, k: 'lamp' }); }
    g.fillStyle = '#6a1f1a'; for (const u of [0.25, 0.5, 0.75]) { const bx = U.lerp(x - w / 2, x + w / 2, u), by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - h * 2) + u * u * y; g.fillRect(bx - 3, by, 6, y + 40 - by); }
  }

  const FLOCK = [[0, 0, 1], [-150, -42, 0.82], [-168, 66, 0.86], [-300, -62, 0.68], [-322, 112, 0.7]];
  // The boat stays on open water in the middle of the river: take the longest stretch of that line where neither
  // hull, boatman nor lantern would touch an icon or its label. Looked up again only when the icons or screen change.
  let lane = null, laneKey = '';
  function boatLane() {
    const W = E.w, u = unit(), ly = lakeY(), H0 = E.h - (E.safeBottom || 0), B = ZenLife.BOX, key = [W, E.h, ly, ...E.icons.map((i) => Math.round(i.x) + ',' + Math.round(i.y))].join('|');
    if (key === laneKey) return lane; laneKey = key; lane = null; let best = 0;
    for (const size of [1.1, 0.8]) { // a smaller boat fits between icons when the full one cannot
      const k = u * size, y = ly + (H0 - ly) * 0.5 + 8 * u, half = Math.max(-B.x0, B.x1) * k; // it turns round, so reach both ways
      const clear = (x) => { for (let dx = -half; dx <= half + 1; dx += half / 6) for (let dy = B.y0; dy <= B.y1 + 1; dy += (B.y1 - B.y0) / 7) if (U.onIcon(E.icons, x + dx, y + dy * k, 10)) return false; return true; };
      let from = null; for (let x = -130 * u; x <= W + 130 * u + 12; x += 12) { const ok = x <= W + 130 * u && clear(x); if (ok && from == null) from = x; else if (!ok && from != null) { const x0 = Math.max(from, half), x1 = Math.min(x - 12, W - half), score = (x1 - x0) * size; if (x1 >= x0 && score >= best) { if (score > best) { best = score; lane = { x0, x1, y, k }; } } from = null; } }
      if (best > W * 0.3) break; // plenty of room
    }
    return lane;
  }
  function update(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, ly = lakeY(); quipCool -= dt;
    terrain.tick();
    if (!petals.length) petals = Array.from({ length: Math.round(W * H / 30000) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, a: Math.random() * TAU, v: U.rand(16, 32), s: U.rand(2.5, 4.5), ph: Math.random() * 6 }));
    if (!flies.length) flies = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: ly - Math.random() * 160, ph: Math.random() * 6, sp: U.rand(0.3, 0.8) }));
    for (const p of petals) { p.vx += ((Math.sin(t * 0.5 + p.ph) * 14 + 18) - p.vx) * dt; if (m.power > 0.3) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < 180) { p.vx += m.vx * 0.02 * (1 - d / 180); p.y += m.vy * 0.01 * (1 - d / 180); } } p.x += p.vx * dt; p.y += p.v * dt; p.a += dt * 1.4; if (p.y > ly + 20 || p.x > W + 10 || p.x < -10) { p.y = -6; p.x = treeAt && Math.random() < 0.4 ? treeAt.x + U.rand(-120, 80) : Math.random() * W; if (treeAt && Math.random() < 0.4) p.y = ly - U.rand(60, 160); p.vx = 0; } }
    for (const f of flies) { f.ph += dt * f.sp; f.x += Math.cos(f.ph * 1.7) * 12 * dt; f.y += Math.sin(f.ph * 2.3) * 8 * dt; }
    for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > ripples[i].dur) ripples.splice(i, 1); }
    craneT -= dt; if (craneT < 0 && !cranes) { craneT = U.rand(40, 70); const dir = Math.random() < 0.5 ? 1 : -1; cranes = { x: dir > 0 ? -200 : W + 200, y: U.rand(H * 0.16, H * 0.24), dir, ph: 0 }; }
    if (cranes) { cranes.x += cranes.dir * 190 * dt; cranes.ph += dt * 4.2; if (cranes.x < -460 || cranes.x > W + 460) cranes = null; }
    const run = boatLane();
    if (run) { if (!boat) boat = { x: run.x0, dir: 1, v: 14 };
      boat.x += boat.dir * boat.v * dt; if (boat.x >= run.x1) { boat.x = run.x1; boat.dir = -1; } else if (boat.x <= run.x0) { boat.x = run.x0; boat.dir = 1; } }
    koiT -= dt; if (koiT < 0 && !koi) { koiT = U.rand(7, 14); const x = U.rand(W * 0.05, W * 0.95); koi = { x0: x, x1: x + U.rand(40, 80) * (Math.random() < 0.5 ? 1 : -1), t: 0, dur: 0.9, h: U.rand(30, 55) }; ripples.push({ x, t: 0, dur: 2.4, big: false }); }
    if (koi) { koi.t += dt; if (koi.t > koi.dur) { ripples.push({ x: koi.x1, t: 0, dur: 2.4, big: false }); koi = null; } }
    updLegend(dt);
    if (quipCool < 0 && Math.random() < dt * 0.03) { const l = U.pick(lights.length ? lights : [{ x: W / 2, y: H / 2 }]); E.say(l.x, l.y - 30, U.pick(['breathe in. Ctrl+S. breathe out.', 'the pond has no deadlines', 'inner peace: 87% downloaded', 'the rake teaches patience. and blisters.']), 3.2); quipCool = 25; }
  }

  // ------------------------------------------------------------ big event: the koi that became a dragon
  // A golden koi swims to a waterfall and climbs it; at the top it dissolves into mist and a long dragon rises from
  // behind the pillar, glides out of it and crosses the sky (always BEHIND the pillars that hold the icons) and vanishes into the
  // clouds, leaving a soft rain on the lake. Its art is in ../zen-dragon.js; each visit wears the next colour scheme.
  let skinAt = (Math.random() * ZenDragon.SKINS.length) | 0;
  let lakeCv = null, lakeKey = '';
  const dk = () => E.h / 1080 * 0.55; // dragon size: a slim spirit in the distance, not a monster over the icons
  function updLegend(dt) {
    legendT -= dt; const W = E.w, H = E.h, ly = lakeY();
    if (!legend && legendT < 0) { legendT = U.rand(90, 150);
      const f = falls.length ? U.pick(falls) : null, fx = f ? f.x : U.rand(W * 0.2, W * 0.8), top = f ? f.y + 10 : H * 0.35;
      legend = { skin: ZenDragon.SKINS[skinAt++ % ZenDragon.SKINS.length], state: 'swim', t: 0, f, fx, top, kx: fx + (Math.random() < 0.5 ? -1 : 1) * U.rand(160, 260), ky: ly + 14, trail: [], hx: 0, hy: 0, ha: -Math.PI / 2, wp: [], rain: 0, flash: 0, dir: fx < W / 2 ? 1 : -1 };
      legend.kx = U.clamp(legend.kx, 40, W - 40);
      if (quipCool < 0) { E.say(legend.kx, ly - 30, U.pick(['This koi has been training for a thousand years. Today is the day.', 'Up the waterfall? With fins? Bold.', 'Every koi has a dream. This one dreams BIG.']), 3); quipCool = 8; } }
    const L = legend; if (!L) return; L.t += dt; L.flash = Math.max(0, L.flash - dt * 1.2);
    if (L.state === 'swim') { const d = L.fx - L.kx; L.kx += Math.sign(d) * Math.min(Math.abs(d), 60 * dt); if (Math.abs(d) < 2) { L.state = 'climb'; L.t = 0; L.ky = ly; } if (Math.random() < dt * 3) ripples.push({ x: L.kx, t: 0, dur: 1.6, big: false }); }
    else if (L.state === 'climb') { const dur = Math.max(4, (ly - L.top) / 45); const u = Math.min(1, L.t / dur); L.ky = U.lerp(ly, L.top, u - Math.sin(u * 20) * 0.01); L.kx = L.fx + Math.sin(L.t * 9) * 4;
      if (u >= 1) { L.state = 'rise'; L.t = 0; L.flash = 1; L.hx = L.fx; L.hy = L.top - 20; L.ha = -Math.PI / 2; L.rain = 0;
        L.pass = 0; L.flip = L.dir; L.bx = L.fx; L.by = L.top - 20; L.ba = -Math.PI / 2;
        L.age = 0;
        if (quipCool < 0) { E.say(L.fx, Math.max(60, L.top - 60), U.pick(['It made it! The koi is a DRAGON now!', 'Told you. Thousand years of leg day. Fin day.', 'Gentlemen, that is a dragon. Bow politely.']), 3); quipCool = 8; } } }
    else if (L.state === 'rise') {
      // one simple, smooth flight: it lifts off the falls, eases round towards its side of the sky, climbs to a cruising
      // height and then holds that heading until it is gone. The serpentine ripple is a gentle wave laid over that
      // straight line (the body follows the head's trail, so the wave travels down it) - never a change of course.
      const k = dk(), d = L.flip, sp = 150 * k; L.age += dt;
      const cruise = H * 0.2, want = Math.atan2(cruise - L.by, d * 420 * k);
      L.ba = U.turn(L.ba, want, 1.1 * dt); L.bx += Math.cos(L.ba) * sp * dt; L.by += Math.sin(L.ba) * sp * dt;
      const wave = Math.sin(L.age * 2.2) * 16 * k * Math.min(1, L.age / 1.5);
      L.hx = L.bx - Math.sin(L.ba) * wave; L.hy = L.by + Math.cos(L.ba) * wave; L.ha = L.ba;
      // trail[0] rides with the head; a new point is kept once the head is 3k past the last fixed one (trail[1]).
      // Measuring from trail[0] would never pass 3k at 60+ fps: the trail stays one point long and no dragon is drawn.
      if (L.trail.length < 2 || U.dist(L.hx, L.hy, L.trail[1][0], L.trail[1][1]) >= 3 * k) L.trail.unshift([L.hx, L.hy]); else L.trail[0] = [L.hx, L.hy];
      if (L.trail.length > 700) L.trail.length = 700;
      L.rain = Math.min(1, L.rain + dt * 0.15);
      const body = dragonPts(L), gone = body.length >= ZenDragon.LENGTH && body.every((q) => q[0] < -150 * k || q[0] > W + 150 * k);
      if (gone || L.t > 60) { L.state = 'rain'; L.t = 0; L.trail = []; } }
    else if (L.state === 'rain') { L.rain = Math.max(0, 1 - L.t / 14); if (L.t > 14) { legend = null; rain = []; return; } }
    // a soft rain while the dragon passes and a while after
    if (L.rain > 0) { if (rain.length < 140 * L.rain) rain.push({ x: Math.random() * W, y: -10, v: U.rand(380, 520) }); for (let i = rain.length - 1; i >= 0; i--) { const r = rain[i]; r.y += r.v * dt; r.x += 30 * dt; if (r.y > ly + U.rand(0, H - ly)) { if (Math.random() < 0.15) ripples.push({ x: r.x, t: 0, dur: 1.2, big: false }); rain.splice(i, 1); } } }
  }
  // body points sampled evenly along the head's trail
  function dragonPts(L) {
    const tr = L.trail, out = []; if (tr.length < 2) return out; const step = ZenDragon.SPACING * dk(); let need = step, [px, py] = tr[0]; out.push(tr[0]);
    for (let i = 1; i < tr.length && out.length < ZenDragon.LENGTH; i++) { const [x, y] = tr[i]; let d = Math.hypot(x - px, y - py); while (d >= need && out.length < ZenDragon.LENGTH) { const f = need / d; px += (x - px) * f; py += (y - py) * f; out.push([px, py]); d -= need; need = step; } need -= d; px = x; py = y; }
    return out;
  }
  function drawDragon(g, t) {
    const L = legend;
    if (L.state !== 'rise') return;
    const S = dragonPts(L), k = dk();
    ZenDragon.draw(g, { skin: L.skin, S, flip: L.flip, k, t });
    // mist over the spot it glides out of, thinning once the tail has left
    const hide = Math.min(1, L.age * 2) * U.clamp(1 - (L.age - 7.5) / 2, 0, 1);
    if (hide > 0) ZenDragon.mist(g, L.fx, L.top - 20, 130 * k, hide * 0.6, t);
  }

  function drawLegendFront(g, t) {
    const L = legend, W = E.w, H = E.h, ly = lakeY();
    if (L.state === 'swim' || L.state === 'climb') { // the golden koi (on the lake, then up the falling water)
      const up = L.state === 'climb'; g.save(); g.translate(L.kx, L.ky); g.rotate(up ? -Math.PI / 2 + Math.sin(t * 9) * 0.25 : (L.fx > L.kx ? 0 : Math.PI)); const sw = Math.sin(t * 14) * 0.4;
      if (!up) { g.globalAlpha = 0.8; g.scale(1, 0.55); }
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, 0, 26, 'rgba(255,200,80,A)', 0.5); g.restore();
      g.fillStyle = '#f2a03a'; U.ellipse(g, 0, 0, 13, 5.5); g.fill(); g.fillStyle = '#fff3dc'; U.ellipse(g, 3, -1.5, 5, 2.4); g.fill();
      g.fillStyle = '#e8702a'; g.save(); g.translate(-12, 0); g.rotate(sw); g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, -6); g.lineTo(-7, 0); g.lineTo(-9, 6); g.closePath(); g.fill(); g.restore();
      g.fillStyle = '#111'; U.circle(g, 9, -1.5, 1); g.fill(); g.restore();
      if (up && Math.random() < 0.5) { g.fillStyle = 'rgba(255,255,255,.7)'; U.circle(g, L.kx + U.rand(-8, 8), L.ky + U.rand(4, 14), 1.6); g.fill(); } }
    // the burst the koi dissolves into: in front of the pillar, where the koi was (the dragon itself rises behind it)
    if (L.flash > 0) ZenDragon.mist(g, L.fx, L.top, 110 * dk(), L.flash * 0.6, t);
    if (rain.length) { g.save(); g.strokeStyle = 'rgba(232,232,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const r of rain) { g.moveTo(r.x, r.y); g.lineTo(r.x - 1.5, r.y - 12); } g.stroke(); g.restore(); }
  }
  function draw(g) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, ly = lakeY();
    g.drawImage(bg, 0, 0, W, H);
    drawLanterns(g, t);
    if (legend) drawDragon(g, t);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // drifting mist around the feet of the pillars
    const ox = (t * 9) % 1600; g.globalAlpha = 0.38; for (let x = -ox; x < W; x += 1600) g.drawImage(mist, x, ly - 190, 1600, 220); const ox2 = (t * 4) % 1600; g.globalAlpha = 0.18; for (let x = -ox2 - 600; x < W; x += 1600) g.drawImage(mist, x, ly - 330, 1600, 220); g.globalAlpha = 1;
    // waterfalls
    for (const f of falls) {
      const top = f.y, lipY = top + 12, hw0 = f.w * 0.55, hw1 = f.w * 0.95;
      if (!f.grad) { f.grad = g.createLinearGradient(0, top, 0, ly); f.grad.addColorStop(0, 'rgba(225,235,255,.92)'); f.grad.addColorStop(0.6, 'rgba(235,236,252,.72)'); f.grad.addColorStop(1, 'rgba(255,240,236,.55)'); }
      g.fillStyle = f.grad;
      // water spills over the cave lip in a short arc, then drops down the face, widening slightly
      g.beginPath(); g.moveTo(f.x - hw0, top); g.quadraticCurveTo(f.x - hw0 - 2, lipY - 4, f.x - hw0 + 1, lipY + 6); g.lineTo(f.x - hw1, ly); g.lineTo(f.x + hw1, ly); g.lineTo(f.x + hw0 - 1, lipY + 6); g.quadraticCurveTo(f.x + hw0 + 2, lipY - 4, f.x + hw0, top); g.closePath(); g.fill();
      g.save(); g.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const u = (k + 0.5) / 5 - 0.5, sp = 90 + k * 23; g.setLineDash([6 + k * 2, 14 + k * 3]); g.lineDashOffset = -t * sp; g.strokeStyle = k % 2 ? 'rgba(255,255,255,.75)' : 'rgba(140,150,195,.45)'; g.lineWidth = k % 2 ? 1.6 : 1.2; g.beginPath(); g.moveTo(f.x + u * hw0 * 1.7, top + 6); g.lineTo(f.x + u * hw1 * 1.8, ly); g.stroke(); }
      g.restore();
      g.fillStyle = 'rgba(255,255,255,.8)'; U.ellipse(g, f.x, top + 2, hw0, 3); g.fill();
      // churning splash pool
      for (let k = 0; k < 6; k++) { const a = t * 2.2 + k * 1.05, r = 5 + ((t * 9 + k * 3) % 9); g.fillStyle = `rgba(255,250,248,${0.65 - r * 0.04})`; U.ellipse(g, f.x + Math.sin(a) * f.w * 0.9, ly - 3 + Math.cos(a * 1.3) * 2, r * 1.3, r * 0.6); g.fill(); }
      for (let k = 0; k < 4; k++) U.glow(g, f.x + Math.sin(t * 1.3 + k * 2) * 14, ly - 8 - k * 7, 22 + k * 7, 'rgba(255,240,240,A)', 0.32);
      if (Math.random() < E.dt * 2) ripples.push({ x: f.x + U.rand(-6, 6), t: 0, dur: 2, big: false });
    }
    // lake: mirrored sky + reflection of everything above it
    // the lake (its colour plus the mirrored sky and mountains) only changes with the layout: baked once per layout
    { const k = W + 'x' + H + ':' + Math.round(ly) + ':' + terrain.version + ':' + (bg && (bg.__bid || (bg.__bid = ++U._bid)));
      if (lakeKey !== k) { lakeKey = k; lakeCv = U.cache(W, Math.max(1, H - ly), (q) => { q.translate(0, -ly);
    const wg = q.createLinearGradient(0, ly, 0, H); wg.addColorStop(0, '#f2bf9f'); wg.addColorStop(0.35, '#a7758f'); wg.addColorStop(1, '#3a3762'); q.fillStyle = wg; q.fillRect(0, ly, W, H - ly);
      q.save(); q.beginPath(); q.rect(0, ly, W, H - ly); q.clip(); q.globalAlpha = 0.3; q.translate(0, ly * 2 + 2); q.scale(1, -1); q.drawImage(bg, 0, 0, W, H); q.restore();
    if (terrain.canvas) { q.save(); q.beginPath(); q.rect(0, ly, W, H - ly); q.clip(); q.globalAlpha = 0.32; q.translate(0, ly * 2 + 4); q.scale(1, -1); q.drawImage(terrain.canvas, 0, 0, W, H); q.restore(); }
        }); }
      g.drawImage(lakeCv, 0, ly, W, H - ly); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const y = ly + 6 + i * 5, w = (40 - i * 1.5) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7)); g.fillStyle = `rgba(255,220,170,${0.5 - i * 0.025})`; g.fillRect(sun.x - w / 2 + Math.sin(t * 1.3 + i) * 6, y, w, 2); } g.restore();
    g.strokeStyle = 'rgba(255,235,220,.22)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { const y = ly + 8 + i * ((H - ly) / 12); g.beginPath(); for (let x = 0; x <= W; x += 50) { const yy = y + Math.sin(x * 0.02 + t * 0.8 + i) * 1.5; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    g.fillStyle = 'rgba(255,240,225,.55)'; g.fillRect(0, ly, W, 1.5);
    for (const r of ripples) { const k = r.t / r.dur, rad = (r.big ? 320 : 60) * k; g.strokeStyle = `rgba(255,240,230,${(r.big ? 0.7 : 0.5) * (1 - k)})`; g.lineWidth = r.big ? 2 : 1.5; for (let j = 0; j < (r.big ? 3 : 2); j++) { const rr = rad - j * (r.big ? 26 : 12); if (rr > 0) { U.ellipse(g, r.x, ly + 14 + (r.big ? 16 : 0), rr, rr * 0.16); g.stroke(); } } }
    // sampan with a lantern
    if (boat && lane) ZenLife.boat(g, boat.x, lane.y, lane.k, t, boat.dir, 1, Math.max(2, Math.ceil(unit() * 2.2)));
    if (koi) { const u = koi.t / koi.dur, x = U.lerp(koi.x0, koi.x1, u), y = ly + 10 - Math.sin(u * Math.PI) * koi.h, a = Math.atan2(-Math.cos(u * Math.PI) * koi.h * Math.PI, koi.x1 - koi.x0); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ff7a2f'; U.ellipse(g, 0, 0, 11, 4.5); g.fill(); g.fillStyle = '#fff4e6'; U.ellipse(g, 3, -1, 4, 2.5); g.fill(); g.fillStyle = '#ff7a2f'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-17, -5); g.lineTo(-17, 5); g.fill(); g.restore(); }
    // lamps + fireflies
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const l of lights) U.glow(g, l.x, l.y, l.k === 'win' ? 22 : 30, 'rgba(255,190,110,A)', 0.55 + Math.sin(t * 5 + l.x) * 0.08);
    for (const f of flies) { const b = Math.max(0, Math.sin(t * 2 + f.ph * 3)); if (b > 0.05) U.glow(g, f.x, f.y, 10, 'rgba(220,255,150,A)', b * 0.9); }
    g.restore();
    if (legend) drawLegendFront(g, t);
    if (cranes) { const u = unit(); // a loose V: leader first in the list, drawn last
      for (let i = FLOCK.length - 1; i >= 0; i--) { const [dx, dy, s] = FLOCK[i]; ZenLife.crane(g, cranes.x + dx * 0.52 * u * cranes.dir, cranes.y + (dy * 0.52 + Math.sin(cranes.ph * 0.4 + i * 2) * 3) * u, s * 0.2 * u, 0.15 + Math.sin(cranes.ph - i * 1.1) * 0.8, cranes.dir); } }
    for (const p of petals) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = 'rgba(250,180,205,.92)'; U.ellipse(g, 0, 0, p.s, p.s * 0.55); g.fill(); g.restore(); }
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power * 0.5; g.strokeStyle = '#fff4ee'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const y = m.y - 8 + k * 8; g.beginPath(); g.moveTo(m.x - 22 + k * 4, y); g.quadraticCurveTo(m.x, y - 6 - Math.sin(t * 4 + k) * 3, m.x + 20, y); g.stroke(); } g.restore(); }
  }

  function click(x, y) {
    ripples.push({ x, t: 0, dur: 4, big: true });
    for (let i = 0; i < 26; i++) petals.push({ x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-90, 90), a: Math.random() * TAU, v: U.rand(10, 40), s: U.rand(2.5, 4.5), ph: Math.random() * 6 });
    if (petals.length > 260) petals.splice(0, petals.length - 260);
    E.say(x, y - 10, U.pick(['the bell remembers every ring', 'gong-ratulations, you are enlightened. for a second.', 'that sound was your inbox leaving']), 2.2);
  }
  return { dbg: () => ({ legend, falls, summon(k) { const m = /^dragon(?:-([a-c]))?$/.exec(k); if (m) { legendT = 0; if (m[1]) skinAt = ZenDragon.SKINS.indexOf(m[1]); } } }), update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

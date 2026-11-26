'use strict';
// MEDIEVAL VILLAGE - a bird's-eye map of a sunny kingdom. Every icon group is a cobbled town square (the biggest gets
// a church) with a well, market stalls and a tree. Houses line the roads and lanes leaving each square: every one has
// its own roof (gable, hipped, L-shaped, round tower, long barn) in thatch, tile, slate or shingle, and a fenced yard
// behind it (vegetable beds, flowers, a chicken coop, woodpile, haystack, apple tree, laundry, a dog kennel, a pigsty,
// beehives). Around the villages lies a tidy patchwork of fields that never overlap - wheat, barley, ploughed earth,
// lavender, cabbages, pumpkins, orchards, hay meadows and cow pastures - cut by hedgerows. Roads link the towns to a
// square moated castle, a round hill castle and a windmill; a river winds through and the roads cross it on bridges.
// Villagers, carts and knights travel, dogs trot after their owners, cows graze, pigs root, chickens peck, sheep
// flock, chimneys smoke and now and then a dragon swoops in. Cursor = royal banner, click = dragon attack.
Modes.village = function (E) {
  const TAU = U.TAU, SH = [6, 8];
  const MATS = { thatch: ['#dcb862', '#b8903a'], tile: ['#c4583a', '#9a3e28'], darktile: ['#9a4030', '#702a20'], slate: ['#66728a', '#4a546c'], blueslate: ['#557294', '#3c5676'], shingle: ['#7a8a50', '#5c6c3a'], orange: ['#dc7c3c', '#b25a28'] };
  const MATK = Object.keys(MATS);
  let bg = null, bgKey = '', towns = [], roads = [], nodes = [], houses = [], yards = [], fields = [], lanes = [], castles = [], mill = null, river = null, bridges = [], wells = [], stalls = [], trees = [];
  let townFlags = [], glads = [], arenaCheer = 0, squareFx = [], squareFolk = [];
  let folk = [], sheep = [], chickens = [], dogs = [], cows = [], pigs = [], smoke = [], fires = [], clouds = [], birds = null, birdT = 10, dragon = null, dragT = 70, quipCool = 6, cheerT = 0, lifeV = -1;

  // ------------------------------------------------------------ static countryside (grass only; fields are laid out per icon layout)
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(23);
    bg = U.cache(W, H, (g) => {
      g.fillStyle = '#7fb34a'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, rad = 80 + r() * 220, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(170,210,90,.35)' : 'rgba(60,120,40,.25)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      for (let i = 0; i < W * H / 3500; i++) { g.fillStyle = U.pick(['#fff', '#ffe066', '#ff8fab', '#c77dff', 'rgba(40,90,30,.4)']); U.circle(g, r() * W, r() * H, 1.2 + r()); g.fill(); }
      for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H; g.fillStyle = 'rgba(30,50,20,.3)'; U.ellipse(g, x + 4, y + 5, 9, 6); g.fill(); g.fillStyle = '#9a9a92'; U.blob(g, x, y, 8, (r() * 1e6) | 0, 0.25, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; U.circle(g, x - 2, y - 2, 3); g.fill(); }
      for (let i = 0; i < (W + H) / 22; i++) { const side = (r() * 4) | 0, x = side < 2 ? r() * W : (side === 2 ? r() * 70 : W - r() * 70), y = side === 0 ? r() * 60 : side === 1 ? H - r() * 60 : r() * H; treeTop(g, x, y, 14 + r() * 12, r); }
    });
  }
  function treeTop(g, x, y, R, r, fruit) { g.fillStyle = 'rgba(20,50,15,.35)'; U.circle(g, x + SH[0] * 1.2, y + SH[1] * 1.2, R); g.fill(); g.fillStyle = r() < 0.5 ? '#2f6e2a' : '#3a7e30'; U.blob(g, x, y, R, (r() * 1e6) | 0, 0.18, 12); g.fill(); g.fillStyle = 'rgba(160,220,100,.35)'; U.blob(g, x - R * 0.3, y - R * 0.3, R * 0.55, (r() * 1e6) | 0, 0.2, 10); g.fill(); if (fruit) { g.fillStyle = fruit; for (let k = 0; k < 6; k++) { U.circle(g, x + (r() - 0.5) * R * 1.3, y + (r() - 0.5) * R * 1.3, 1.8); g.fill(); } } }

  // ------------------------------------------------------------ geometry helpers
  const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, f = U.clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return Math.hypot(px - ax - dx * f, py - ay - dy * f); };
  const nearPoly = (pts, x, y) => { let d = 1e9; for (let i = 1; i < pts.length; i++) d = Math.min(d, segD(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1])); return d; };
  const walk = (pts, s) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay); if (s <= d || i === pts.length - 1) { const f = d ? Math.min(1, s / d) : 0; return [ax + (bx - ax) * f, ay + (by - ay) * f, Math.atan2(by - ay, bx - ax)]; } s -= d; } return null; };
  const plen = (pts) => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
  const kOf = (o) => U.outCubic(U.clamp(o.grow, 0, 1));
  // a rotated local frame (house yard / field): world = origin + u*U + v*V
  const frame = (x, y, a, flip = 1) => ({ x, y, ux: Math.cos(a), uy: Math.sin(a), vx: -Math.sin(a) * flip, vy: Math.cos(a) * flip });
  const toW = (f, u, v) => [f.x + f.ux * u + f.vx * v, f.y + f.uy * u + f.vy * v];
  const dirW = (f, a) => Math.atan2(f.uy * Math.cos(a) + f.vy * Math.sin(a), f.ux * Math.cos(a) + f.vx * Math.sin(a));

  function freeSpot(icons, ovals, R, tries, r, extra = []) {
    let best = null, bd = -1; const W = E.w, H = E.h;
    for (let i = 0; i < tries; i++) { const x = R + 30 + r() * (W - 2 * R - 60), y = R + 30 + r() * (H - 2 * R - 60); let d = 1e9; for (const ic of icons) d = Math.min(d, Math.hypot(ic.cx - x, (ic.cy + 15) - y) - 70); for (const o of ovals) d = Math.min(d, Math.hypot((x - o.cx) / (o.rx + 60), (y - o.cy) / (o.ry + 60)) * 100 - 100); for (const e of extra) d = Math.min(d, Math.hypot(e.x - x, e.y - y) - e.r); if (d > bd) { bd = d; best = { x, y }; } }
    return bd > R ? best : null;
  }

  // ------------------------------------------------------------ houses: top-down roofs with real shapes
  function roofTexture(g, mat, x0, y0, w, h, along, r) {
    // texture strokes inside the already-clipped facet
    if (mat === 'thatch') { g.strokeStyle = 'rgba(110,70,20,.35)'; g.lineWidth = 1; for (let k = 0; k < (along ? w : h); k += 2.5) { g.beginPath(); if (along) { g.moveTo(x0 + k, y0); g.lineTo(x0 + k + (r() - 0.5) * 2, y0 + h); } else { g.moveTo(x0, y0 + k); g.lineTo(x0 + w, y0 + k + (r() - 0.5) * 2); } g.stroke(); } }
    else if (mat === 'slate' || mat === 'blueslate') { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; for (let k = 0; k < (along ? h : w); k += 4) { g.beginPath(); if (along) { g.moveTo(x0, y0 + k); g.lineTo(x0 + w, y0 + k); } else { g.moveTo(x0 + k, y0); g.lineTo(x0 + k, y0 + h); } g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.08)'; for (let k = 2; k < (along ? w : h); k += 6) { g.beginPath(); if (along) { g.moveTo(x0 + k, y0); g.lineTo(x0 + k, y0 + h); } else { g.moveTo(x0, y0 + k); g.lineTo(x0 + w, y0 + k); } g.stroke(); } }
    else { g.strokeStyle = 'rgba(60,20,10,.28)'; g.lineWidth = 1; const step = 3.6; for (let k = 0; k < (along ? h : w); k += step) for (let j = (Math.round(k / step) % 2) * 2.5; j < (along ? w : h); j += 5) { g.beginPath(); if (along) g.arc(x0 + j + 2.5, y0 + k, 2.5, 0, Math.PI); else g.arc(x0 + k, y0 + j + 2.5, 2.5, -Math.PI / 2, Math.PI / 2); g.stroke(); } }
  }
  function gableRect(g, cx, cy, w, h, mat, r, along = true) {
    // ridge runs along the long axis: two facets, one sunlit, one in shade
    const [c0, c1] = MATS[mat];
    if (along) { for (const [y0, col, dark] of [[cy - h / 2, c0, 0], [cy, c1, 1]]) { g.save(); g.beginPath(); g.rect(cx - w / 2, y0, w, h / 2); g.clip(); g.fillStyle = col; g.fillRect(cx - w / 2, y0, w, h / 2); roofTexture(g, mat, cx - w / 2, y0, w, h / 2, true, r); if (dark) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(cx - w / 2, y0, w, h / 2); } g.restore(); } g.fillStyle = 'rgba(40,20,10,.55)'; g.fillRect(cx - w / 2, cy - 1.2, w, 2.4); }
    else { for (const [x0, col, dark] of [[cx - w / 2, c0, 0], [cx, c1, 1]]) { g.save(); g.beginPath(); g.rect(x0, cy - h / 2, w / 2, h); g.clip(); g.fillStyle = col; g.fillRect(x0, cy - h / 2, w / 2, h); roofTexture(g, mat, x0, cy - h / 2, w / 2, h, false, r); if (dark) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x0, cy - h / 2, w / 2, h); } g.restore(); } g.fillStyle = 'rgba(40,20,10,.55)'; g.fillRect(cx - 1.2, cy - h / 2, 2.4, h); }
    g.strokeStyle = 'rgba(40,20,10,.55)'; g.lineWidth = 1.2; g.strokeRect(cx - w / 2, cy - h / 2, w, h);
  }
  function hipRoof(g, w, h, mat, r) {
    const [c0, c1] = MATS[mat], ins = Math.min(w, h) / 2, facets = [[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - ins, 0], [-w / 2 + ins, 0], c0, 0], [[-w / 2, h / 2], [w / 2, h / 2], [w / 2 - ins, 0], [-w / 2 + ins, 0], c1, 0.12], [[-w / 2, -h / 2], [-w / 2, h / 2], [-w / 2 + ins, 0], null, c0, 0.06], [[w / 2, -h / 2], [w / 2, h / 2], [w / 2 - ins, 0], null, c1, 0.18]];
    for (const [a, b, c, d, col, dk] of facets) { g.save(); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); if (d) g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = col; g.fill(); g.clip(); roofTexture(g, mat, -w / 2, -h / 2, w, h, true, r); if (dk) { g.fillStyle = `rgba(0,0,0,${dk})`; g.fillRect(-w / 2, -h / 2, w, h); } g.restore(); }
    g.strokeStyle = 'rgba(40,20,10,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w / 2 + ins, 0); g.lineTo(w / 2 - ins, 0); g.lineTo(w / 2, -h / 2); g.moveTo(-w / 2, h / 2); g.lineTo(-w / 2 + ins, 0); g.moveTo(w / 2 - ins, 0); g.lineTo(w / 2, h / 2); g.stroke(); g.strokeRect(-w / 2, -h / 2, w, h);
  }
  function drawHouse(g, q, chim) {
    const r = U.rng(q.seed), mat = q.mat; g.save(); g.translate(q.x, q.y); g.rotate(q.a);
    const shadow = (fn) => { g.save(); g.translate(SH[0] * 0.8, SH[1] * 0.8); g.fillStyle = 'rgba(30,40,20,.32)'; fn(); g.restore(); };
    let chimAt = null;
    if (q.type === 'round') { const R = q.h * 0.62; shadow(() => { U.circle(g, 0, 0, R); g.fill(); }); const [c0, c1] = MATS[mat]; for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? c0 : c1; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i / 12 * TAU, (i + 1) / 12 * TAU); g.fill(); } g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(40,20,10,.55)'; g.lineWidth = 1.2; U.circle(g, 0, 0, R); g.stroke(); g.fillStyle = '#e8c547'; U.circle(g, 0, 0, 2.2); g.fill(); }
    else if (q.type === 'hip') { shadow(() => g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h)); hipRoof(g, q.w, q.h, mat, r); chimAt = [q.w * 0.22, -q.h * 0.18]; }
    else if (q.type === 'L') { const ww = q.h * 0.85, wl = q.h * 0.9, wx = (q.side2 > 0 ? 1 : -1) * (q.w / 2 - ww / 2); shadow(() => { g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); g.fillRect(wx - ww / 2, q.h / 2 - 2, ww, wl); }); gableRect(g, wx, q.h / 2 - 2 + wl / 2, ww, wl, mat, r, false); gableRect(g, 0, 0, q.w, q.h, mat, r, true); chimAt = [-q.w * 0.25, -q.h * 0.25]; }
    else if (q.type === 'long') { shadow(() => g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h)); gableRect(g, 0, 0, q.w, q.h, mat, r, true); const [c0, c1] = MATS[mat]; for (const sx of [-1, 1]) { g.fillStyle = sx < 0 ? c0 : c1; g.beginPath(); g.moveTo(sx * q.w / 2, -q.h / 2); g.lineTo(sx * (q.w / 2 - q.h * 0.35), 0); g.lineTo(sx * q.w / 2, q.h / 2); g.fill(); g.strokeStyle = 'rgba(40,20,10,.5)'; g.stroke(); } g.fillStyle = '#5a3a22'; g.fillRect(-5, q.h / 2 - 1, 10, 4); chimAt = null; }
    else { shadow(() => g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h)); gableRect(g, 0, 0, q.w, q.h, mat, r, true); chimAt = [(r() - 0.5) * q.w * 0.5, -q.h * 0.22];
      if (q.dormer) { const dx = (r() - 0.5) * q.w * 0.4; g.fillStyle = MATS[mat][1]; g.fillRect(dx - 4, q.h / 2 - 7, 8, 7); g.fillStyle = MATS[mat][0]; g.beginPath(); g.moveTo(dx - 4, q.h / 2); g.lineTo(dx, q.h / 2 - 7); g.lineTo(dx + 4, q.h / 2); g.fill(); } }
    if (chimAt && r() < 0.85) { const [cx, cy] = chimAt; g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(cx - 3 + 3, cy - 3 + 4, 7, 7); g.fillStyle = '#8a7a6e'; g.fillRect(cx - 3.5, cy - 3.5, 7, 7); g.fillStyle = '#2a2220'; g.fillRect(cx - 2, cy - 2, 4, 4); chim.push({ lx: q.x + Math.cos(q.a) * cx - Math.sin(q.a) * cy, ly: q.y + Math.sin(q.a) * cx + Math.cos(q.a) * cy }); }
    g.restore();
  }
  function drawChurch(g, q) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-32 + SH[0], -15 + SH[1], 64, 30); g.fillRect(-12 + SH[0], -28 + SH[1], 24, 56); gableRect(g, 0, 0, 64, 30, 'slate', U.rng(9), true); gableRect(g, 0, 0, 24, 56, 'slate', U.rng(10), false); g.fillStyle = '#a8a092'; g.fillRect(22, -10, 20, 20); g.fillStyle = '#5e687a'; g.beginPath(); g.moveTo(32, -10); g.lineTo(42, 0); g.lineTo(32, 10); g.lineTo(22, 0); g.fill(); g.strokeStyle = '#e8c547'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, -5); g.lineTo(32, 5); g.moveTo(28, -1); g.lineTo(36, -1); g.stroke(); g.restore(); }

  // ------------------------------------------------------------ yards behind the houses
  function drawYard(g, y) {
    const f = y.f, r = U.rng(y.seed), hw = y.w / 2, hh = y.h / 2; g.save(); g.translate(f.x, f.y); g.transform(f.ux, f.uy, f.vx, f.vy, 0, 0);
    const dirt = ['coop', 'pig', 'wood', 'dog'].includes(y.kind);
    g.fillStyle = dirt ? '#b8a070' : '#8cc456'; g.fillRect(-hw, -hh, y.w, y.h); if (dirt) { g.fillStyle = 'rgba(120,90,50,.25)'; for (let i = 0; i < 12; i++) { U.circle(g, (r() - 0.5) * y.w, (r() - 0.5) * y.h, 1 + r() * 2); g.fill(); } }
    const k = y.kind;
    if (k === 'veg') { for (let row = -hh + 4; row < hh - 3; row += 6) { g.fillStyle = '#7a5a36'; g.fillRect(-hw + 3, row, y.w - 6, 4); g.fillStyle = U.pick(['#4e9a32', '#6ab83e', '#3f8a2a']); for (let x = -hw + 5; x < hw - 4; x += 4) { U.circle(g, x, row + 2, 1.6); g.fill(); } } }
    else if (k === 'flowers') { g.fillStyle = '#d8c8a0'; g.fillRect(-1.5, -hh, 3, y.h); for (let i = 0; i < 24; i++) { g.fillStyle = U.pick(['#ff6b8a', '#ffd23f', '#c77dff', '#fff', '#ff9f43']); U.circle(g, (r() - 0.5) * (y.w - 8), (r() - 0.5) * (y.h - 6), 1.8); g.fill(); } }
    else if (k === 'coop') { g.fillStyle = 'rgba(30,40,20,.3)'; g.fillRect(-hw + 6, -hh + 5, 14, 11); g.fillStyle = '#8a5a30'; g.fillRect(-hw + 4, -hh + 3, 14, 11); g.fillStyle = '#6a4020'; g.fillRect(-hw + 4, -hh + 8, 14, 1.5); g.fillStyle = '#e8d8a0'; for (let i = 0; i < 4; i++) { U.circle(g, (r() - 0.2) * hw, (r() - 0.3) * hh, 1); g.fill(); } }
    else if (k === 'wood') { for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) { g.fillStyle = '#8a5a30'; U.circle(g, -hw + 8 + j * 5 + i * 2.5, -hh + 6 + i * 3, 2.6); g.fill(); g.fillStyle = '#c89a62'; U.circle(g, -hw + 8 + j * 5 + i * 2.5, -hh + 6 + i * 3, 1.3); g.fill(); } g.fillStyle = '#7a5030'; U.circle(g, hw - 9, 2, 4); g.fill(); g.strokeStyle = '#5a3a22'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hw - 9, 2); g.lineTo(hw - 3, -4); g.stroke(); g.fillStyle = '#9aa0aa'; g.fillRect(hw - 4, -6, 3, 3); }
    else if (k === 'hay') { for (const [hx, hy, R] of [[-hw * 0.35, 0, Math.min(hh, 8)], [hw * 0.35, 2, Math.min(hh, 6.5)]]) { g.fillStyle = 'rgba(30,40,20,.3)'; U.circle(g, hx + 3, hy + 4, R); g.fill(); g.fillStyle = '#e0c060'; U.circle(g, hx, hy, R); g.fill(); g.strokeStyle = '#b8903a'; g.lineWidth = 1; for (let s = R * 0.3; s < R; s += 2.2) { U.circle(g, hx, hy, s); g.stroke(); } } }
    else if (k === 'apple') treeTop(g, 0, 0, Math.min(hh, hw) * 0.85 + 2, r, '#e63946');
    else if (k === 'laundry') { g.strokeStyle = '#6a4a2a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-hw + 3, 0); g.lineTo(hw - 3, 0); g.stroke(); for (let x = -hw + 6; x < hw - 6; x += 6) { g.fillStyle = U.pick(['#f2ead8', '#c0392b', '#2c6eb8', '#e0a020', '#fff']); g.fillRect(x, -1, 4.5, 5); } g.fillStyle = '#8a6a4a'; g.beginPath(); g.ellipse(hw * 0.5, hh * 0.5, 4, 3, 0, 0, TAU); g.fill(); }
    else if (k === 'dog') { g.fillStyle = 'rgba(30,40,20,.3)'; g.fillRect(hw - 15, -hh + 5, 12, 10); g.fillStyle = '#a0522d'; g.fillRect(hw - 17, -hh + 3, 12, 10); g.fillStyle = '#7a3a1a'; g.fillRect(hw - 17, -hh + 7.2, 12, 1.5); g.fillStyle = '#d8d0c0'; U.ellipse(g, -hw + 8, hh - 5, 3, 2); g.fill(); g.fillStyle = '#f2ead8'; g.fillRect(-hw + 12, hh - 7, 6, 1.6); }
    else if (k === 'pig') { g.fillStyle = '#7a5a3a'; U.blob(g, 0, 0, Math.min(hw, hh) * 0.8, y.seed, 0.2, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; U.circle(g, -3, -2, 3); g.fill(); g.fillStyle = '#8a6a4a'; g.fillRect(hw - 10, -hh + 3, 7, 4); }
    else if (k === 'bees') { for (let i = 0; i < 3; i++) { const bx = -hw + 7 + i * 8; g.fillStyle = 'rgba(30,40,20,.3)'; g.fillRect(bx + 1.5, -2 + 2, 6, 6); g.fillStyle = '#f2ead8'; g.fillRect(bx, -3, 6, 6); g.fillStyle = '#e0a020'; g.fillRect(bx, -1, 6, 1.4); } for (let i = 0; i < 10; i++) { g.fillStyle = U.pick(['#c77dff', '#ffd23f', '#ff6b8a']); U.circle(g, (r() - 0.5) * y.w * 0.9, hh * 0.5 + (r() - 0.5) * 4, 1.6); g.fill(); } }
    // picket fence on the three open sides, with a gate gap
    g.strokeStyle = '#7a5a36'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-hw, -hh); g.lineTo(-hw, hh); g.lineTo(-3, hh); g.moveTo(5, hh); g.lineTo(hw, hh); g.lineTo(hw, -hh); g.stroke();
    g.fillStyle = '#efe0bf'; for (let x = -hw; x <= hw; x += 4) { if (x > -4 && x < 5) continue; g.fillRect(x - 0.7, hh - 0.7, 1.4, 1.4); } for (let yy = -hh; yy <= hh; yy += 4) { g.fillRect(-hw - 0.7, yy - 0.7, 1.4, 1.4); g.fillRect(hw - 0.7, yy - 0.7, 1.4, 1.4); }
    g.restore();
  }

  // ------------------------------------------------------------ castles
  // round tower seen from above: stone ring + a conical roof (light from the top-left), gold finial
  function coneTower(g, x, y, R, cols) {
    g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, x + SH[0] * 0.9, y + SH[1] * 0.9, R + 1); g.fill();
    g.fillStyle = '#8f887a'; U.circle(g, x, y, R); g.fill(); g.fillStyle = '#b0a898'; U.circle(g, x, y, R - 2); g.fill();
    const r2 = R - 3.5; for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? cols[0] : cols[1]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r2, k / 12 * TAU, (k + 1) / 12 * TAU); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r2, -Math.PI * 0.25, Math.PI * 0.75); g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r2, Math.PI * 0.95, Math.PI * 1.55); g.fill();
    g.fillStyle = '#e8c547'; U.circle(g, x, y, 1.8); g.fill();
  }
  // the standalone castle: moat, drawbridge, crenellated walls, cone-roofed corner towers, a gatehouse, a tall keep
  // with turrets, and a busy courtyard (well, stables, smithy, garden, training dummies)
  function squareCastle(g, H, c) {
    const { x, y, R } = c, w = R * 1.25, r = U.rng((x * 7 + y) | 0), ga = c.gateA ?? Math.PI / 2;
    H.layer(0.4, (t) => { t.fillStyle = '#1a2a1a'; t.beginPath(); t.roundRect(x - w / 2 - 30 + SH[0], y - w / 2 - 30 + SH[1], w + 60, w + 60, 26); t.fill(); }, 8);
    g.fillStyle = '#8a7a5a'; g.beginPath(); g.roundRect(x - w / 2 - 32, y - w / 2 - 32, w + 64, w + 64, 26); g.fill();
    g.fillStyle = '#3a8ab8'; g.beginPath(); g.roundRect(x - w / 2 - 28, y - w / 2 - 28, w + 56, w + 56, 24); g.fill();
    g.strokeStyle = 'rgba(160,220,255,.35)'; g.lineWidth = 2; g.setLineDash([12, 18]); g.beginPath(); g.roundRect(x - w / 2 - 24, y - w / 2 - 24, w + 48, w + 48, 20); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#76ac48'; g.beginPath(); g.roundRect(x - w / 2 - 14, y - w / 2 - 14, w + 28, w + 28, 12); g.fill();
    // courtyard: flagstones near the walls, a lawn with a gravel cross in the middle
    g.fillStyle = '#c4b8a0'; g.fillRect(x - w / 2, y - w / 2, w, w);
    g.save(); g.beginPath(); g.rect(x - w / 2, y - w / 2, w, w); g.clip(); for (let yy = y - w / 2; yy < y + w / 2; yy += 10) for (let xx = x - w / 2 + ((yy / 10) % 2) * 5; xx < x + w / 2; xx += 10) { const v = 170 + r() * 35; g.fillStyle = `rgb(${v | 0},${(v - 10) | 0},${(v - 28) | 0})`; g.fillRect(xx + 0.5, yy + 0.5, 9, 9); } g.restore();
    const lw = w - 44; g.fillStyle = '#8cbf58'; g.fillRect(x - lw / 2, y - lw / 2, lw, lw); g.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < lw; k += 16) g.fillRect(x - lw / 2 + k, y - lw / 2, 8, lw);
    g.fillStyle = '#d8c49a'; g.fillRect(x - 6, y - lw / 2, 12, lw); g.fillRect(x - lw / 2, y - 6, lw, 12);
    // buildings against the inner walls
    gableRect(g, x - w / 2 + 26, y + w / 2 - 14, 40, 16, 'thatch', U.rng(4), true); g.fillStyle = '#5a3a22'; for (let k = 0; k < 3; k++) g.fillRect(x - w / 2 + 12 + k * 12, y + w / 2 - 5, 8, 3);
    gableRect(g, x + w / 2 - 14, y - w / 2 + 30, 16, 44, 'darktile', U.rng(5), false);
    gableRect(g, x - w / 2 + 14, y - w / 2 + 34, 16, 36, 'slate', U.rng(6), false); g.fillStyle = '#8a7a6e'; g.fillRect(x - w / 2 + 10, y - w / 2 + 22, 6, 6); g.fillStyle = '#2a2220'; g.fillRect(x - w / 2 + 11.5, y - w / 2 + 23.5, 3, 3);
    // well, garden beds, training dummies
    { const wx = x + lw * 0.28, wy = y + lw * 0.28; g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, wx + 3, wy + 4, 8); g.fill(); g.fillStyle = '#8a8276'; U.circle(g, wx, wy, 7.5); g.fill(); g.fillStyle = '#2a6a9a'; U.circle(g, wx, wy, 4.5); g.fill(); g.fillStyle = '#6a4428'; g.fillRect(wx - 9, wy - 1, 18, 2); }
    for (let k = 0; k < 3; k++) { const bx = x - lw * 0.38 + k * 9, by = y + lw * 0.2; g.fillStyle = '#7a5a36'; g.fillRect(bx, by, 6, 18); g.fillStyle = ['#e8741e', '#6ab84a', '#c77dff'][k]; for (let q = 0; q < 4; q++) { U.circle(g, bx + 3, by + 2.5 + q * 4.3, 1.8); g.fill(); } }
    for (const [dx, dy] of [[0.28, -0.3], [0.36, -0.2]]) { g.fillStyle = '#6a4428'; g.fillRect(x + lw * dx - 1, y + lw * dy - 6, 2, 9); g.fillStyle = '#c9a050'; U.circle(g, x + lw * dx, y + lw * dy - 6, 3); g.fill(); }
    // crenellated walls with a walkway
    const wall = (x0, y0, x1, y1) => { g.strokeStyle = '#7a7468'; g.lineWidth = 14; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#aaa294'; g.lineWidth = 7; g.stroke(); const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L; for (let d = 4; d < L - 2; d += 8) { g.fillStyle = '#8a8476'; g.fillRect(x0 + ux * d - uy * 6 - 2, y0 + uy * d + ux * 6 - 2, 4, 4); g.fillRect(x0 + ux * d + uy * 6 - 2, y0 + uy * d - ux * 6 - 2, 4, 4); } };
    const hw = w / 2; wall(x - hw, y - hw, x + hw, y - hw); wall(x + hw, y - hw, x + hw, y + hw); wall(x + hw, y + hw, x - hw, y + hw); wall(x - hw, y + hw, x - hw, y - hw);
    // gatehouse + drawbridge facing the road
    { const side = Math.abs(Math.cos(ga)) > Math.abs(Math.sin(ga)) ? (Math.cos(ga) > 0 ? 0 : 2) : (Math.sin(ga) > 0 ? 1 : 3), ang = side * Math.PI / 2, gx = x + Math.cos(ang) * hw, gy = y + Math.sin(ang) * hw;
      g.save(); g.translate(gx, gy); g.rotate(ang); g.fillStyle = '#6a4428'; g.fillRect(8, -9, 30, 18); g.strokeStyle = '#3a2414'; g.lineWidth = 1.2; for (let q = 10; q < 38; q += 4) { g.beginPath(); g.moveTo(q, -9); g.lineTo(q, 9); g.stroke(); }
      g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-12 + 5, -22 + 6, 24, 44); g.fillStyle = '#8f887a'; g.fillRect(-12, -22, 24, 44); g.fillStyle = '#b0a898'; g.fillRect(-8, -10, 16, 20); g.fillStyle = '#4a3020'; g.fillRect(2, -6, 10, 12);
      for (const sd of [-1, 1]) coneTower(g, 0, sd * 20, 11, ['#9a4030', '#702a20']); g.restore(); }
    c.towers = []; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tx = x + dx * hw, ty = y + dy * hw; coneTower(g, tx, ty, 19, ['#3f6a9a', '#2e5482']); c.towers.push([tx, ty]); }
    // keep: a big hall with a hipped roof, four turrets and a tall central tower
    const kw = 50, kh = 44, kx = x - 4, ky = y - 8; g.fillStyle = 'rgba(30,40,20,.4)'; g.fillRect(kx - kw / 2 + 9, ky - kh / 2 + 11, kw, kh); g.fillStyle = '#b0a898'; g.fillRect(kx - kw / 2, ky - kh / 2, kw, kh);
    hipRoof2(g, kx, ky, kw - 8, kh - 8, 'darktile');
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) coneTower(g, kx + dx * kw / 2, ky + dy * kh / 2, 8, ['#9a4030', '#702a20']);
    coneTower(g, kx, ky, 12, ['#c0392b', '#8a2a20']);
    c.keep = [kx, ky]; c.flag = '#c0392b';
  }
  function hipRoof2(g, x, y, w, h, mat) { g.save(); g.translate(x, y); hipRoof(g, w, h, mat, U.rng(x | 0)); g.restore(); }
  function roundCastle(g, H, c) {
    const { x, y, R } = c; H.layer(0.4, (t) => { t.fillStyle = '#1a2a1a'; U.circle(t, x + SH[0], y + SH[1], R + 26); t.fill(); }, 10);
    // a hill: grassy mound rings, then a dry ditch, then a round curtain wall with six towers and a tall round keep
    for (const [rr, col] of [[R + 30, '#6aa040'], [R + 20, '#76ac48'], [R + 12, '#8a7a5a']]) { g.fillStyle = col; U.circle(g, x, y, rr); g.fill(); }
    g.fillStyle = '#86b850'; U.circle(g, x, y, R - 4); g.fill();
    g.strokeStyle = '#a49c8e'; g.lineWidth = 10; U.circle(g, x, y, R); g.stroke(); g.strokeStyle = '#c4bcac'; g.lineWidth = 3; U.circle(g, x, y, R + 3); g.stroke(); g.fillStyle = '#8a8276'; for (let a = 0; a < TAU; a += 0.12) { g.fillRect(x + Math.cos(a) * (R + 3) - 1.5, y + Math.sin(a) * (R + 3) - 1.5, 3, 3); }
    // inner buildings
    gableRect(g, x - R * 0.42, y + R * 0.36, 26, 13, 'orange', U.rng(7), true); gableRect(g, x + R * 0.45, y + R * 0.3, 13, 24, 'thatch', U.rng(8), false);
    g.fillStyle = '#5a8ab8'; U.circle(g, x + R * 0.35, y - R * 0.4, 5); g.fill(); g.strokeStyle = '#8a8276'; g.lineWidth = 2; U.circle(g, x + R * 0.35, y - R * 0.4, 6); g.stroke();
    c.towers = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, tx = x + Math.cos(a) * R, ty = y + Math.sin(a) * R; g.fillStyle = 'rgba(20,30,20,.35)'; U.circle(g, tx + SH[0], ty + SH[1], 13); g.fill(); g.fillStyle = '#b0a898'; U.circle(g, tx, ty, 12); g.fill(); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#3f6a9a' : '#2e5482'; g.beginPath(); g.moveTo(tx, ty); g.arc(tx, ty, 9, k / 8 * TAU, (k + 1) / 8 * TAU); g.fill(); } c.towers.push([tx, ty]); }
    // gatehouse towards the road + the keep
    const ga = c.gateA ?? Math.PI / 2, gx = x + Math.cos(ga) * R, gy = y + Math.sin(ga) * R; g.save(); g.translate(gx, gy); g.rotate(ga); g.fillStyle = '#b0a898'; g.fillRect(-10, -14, 20, 28); g.fillStyle = '#6a4428'; g.fillRect(4, -5, 16, 10); g.restore();
    g.fillStyle = 'rgba(20,30,20,.35)'; U.circle(g, x + SH[0] * 1.6, y + SH[1] * 1.6, 24); g.fill(); g.fillStyle = '#c4bcac'; U.circle(g, x, y, 24); g.fill(); for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#7a3a5a' : '#5e2a46'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 19, k / 16 * TAU, (k + 1) / 16 * TAU); g.fill(); } g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 19, 0, Math.PI); g.fill();
    c.keep = [x, y]; c.flag = '#2c4a9a';
  }

  // ------------------------------------------------------------ the kingdom (cached per icon layout)
  function build(g, icons, H) {
    const W = E.w, Hh = E.h, ovals = U.ovalGroups(icons, 135, 30).filter((o) => o.grow > 0.05), r = U.rng(77 + ovals.length);
    { const bySize = ovals.slice().sort((a, b) => b.n - a.n); for (const o of ovals) o.role = 'town';
      if (bySize[0] && bySize[0].n >= 4) bySize[0].role = 'castle';
      const rest = bySize.filter((o) => o.role === 'town' && o.n >= 3); if (rest[0]) rest[0].role = 'arena'; if (rest[1]) rest[1].role = 'market';
      if (!ovals.some((o) => o.role === 'market')) { const m2 = bySize.find((o) => o.role === 'town' && o.n >= 2); if (m2) m2.role = 'market'; } }
    const ringPad = (o) => (o.role === 'castle' ? 50 : o.role === 'arena' ? 32 : 0);
    towns = ovals; houses = []; yards = []; fields = []; lanes = []; wells = []; stalls = []; trees = []; bridges = []; castles = []; const chim = [];
    // two castles + a windmill on the emptiest ground
    const cs = freeSpot(icons, ovals, 110, 160, r); if (cs) castles.push({ x: cs.x, y: cs.y, R: 92, kind: 'square' });
    const cs2 = freeSpot(icons, ovals, 95, 160, r, castles.map((c) => ({ x: c.x, y: c.y, r: 330 }))); if (cs2) castles.push({ x: cs2.x, y: cs2.y, R: 58, kind: 'round' });
    const ms = freeSpot(icons, ovals, 50, 160, r, castles.map((c) => ({ x: c.x, y: c.y, r: 210 }))); mill = ms ? { x: ms.x, y: ms.y } : null;
    // roads: MST over towns + castles + mill, plus one road out of the kingdom
    nodes = ovals.map((o) => ({ x: o.cx, y: o.cy, o })); for (const c of castles) nodes.push({ x: c.x, y: c.y, castle: c }); if (mill) nodes.push({ x: mill.x, y: mill.y, mill: true });
    roads = []; const N = nodes.length;
    if (N > 1) { const inT = [0]; while (inT.length < N) { let b = null; for (const i of inT) for (let j = 0; j < N; j++) if (!inT.includes(j)) { const d = U.dist(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y); if (!b || d < b.d) b = { i, j, d }; } inT.push(b.j); roads.push(mkRoad(nodes[b.i], nodes[b.j], r)); } }
    if (castles[0]) { const c0 = castles[0], cn = nodes.find((n) => n.castle === c0), edge = { x: c0.x < W / 2 ? -30 : W + 30, y: c0.y + (r() - 0.5) * 200, edge: true }; nodes.push(edge); roads.push(mkRoad(cn, edge, r)); }
    for (const c of castles) { const rd = roads.find((q) => q.a.castle === c || q.b.castle === c); if (rd) { const p = rd.a.castle === c ? rd.pts[3] : rd.pts[rd.pts.length - 4]; c.gateA = Math.atan2(p[1] - c.y, p[0] - c.x); } }
    // river through the emptiest vertical corridor
    let rx = W * 0.5, bestC = 1e9; for (let x = W * 0.12; x < W * 0.88; x += 30) { let c = 0; for (const ic of icons) if (Math.abs(ic.cx - x) < 150) c += 1 / (1 + Math.abs(ic.cx - x) / 60); for (const cc of castles) if (Math.abs(cc.x - x) < cc.R + 60) c += 3; if (mill && Math.abs(mill.x - x) < 70) c += 3; if (c < bestC) { bestC = c; rx = x; } }
    river = []; const ph = r() * TAU; for (let y = -30; y <= Hh + 30; y += 12) river.push([rx + Math.sin(y * 0.006 + ph) * 70 + Math.sin(y * 0.017 + ph * 2) * 20, y]);

    // ---- houses + yards along the streets leaving each square (computed first, drawn later)
    const inAnyTown = (x, y, pad) => ovals.some((o) => Math.hypot((x - o.cx) / (o.rx * kOf(o) + pad + ringPad(o)), (y - o.cy) / (o.ry * kOf(o) + pad + ringPad(o))) < 1);
    const blocked = (x, y, rad, own) => {
      if (x < rad || y < rad || x > W - rad || y > Hh - rad) return true;
      if (U.onIcon(E.icons, x, y, 10 + rad * 0.4) || inAnyTown(x, y, 6 + rad)) return true;
      const rx2 = riverX(y); if (rx2 != null && Math.abs(rx2 - x) < 30 + rad) return true;
      for (const rd of roads) if (rd.pts !== own && nearPoly(rd.pts, x, y) < 12 + rad) return true;
      for (const ln of lanes) if (ln !== own && nearPoly(ln, x, y) < 8 + rad) return true;
      for (const c of castles) if (Math.hypot(x - c.x, y - c.y) < c.R * (c.kind === 'round' ? 1 : 0.85) + 40 + rad) return true;
      if (mill && Math.hypot(x - mill.x, y - mill.y) < 50 + rad) return true;
      for (const q of houses) if (Math.hypot(q.x - x, q.y - y) < (q.rad + rad) * 0.9) return true;
      for (const q of yards) if (Math.hypot(q.x - x, q.y - y) < (q.rad + rad) * 0.85) return true;
      return false;
    };
    const biggest = ovals.filter((o) => o.role === 'town' || o.role === 'market').sort((a, b) => b.n - a.n)[0];
    const YK = ['veg', 'veg', 'flowers', 'coop', 'wood', 'hay', 'apple', 'apple', 'laundry', 'dog', 'pig', 'bees', 'veg', 'flowers', 'laundry'];
    for (const o of ovals) {
      const k = kOf(o), rr = U.rng(o.seed + 11), node = nodes.find((nd) => nd.o === o), streets = [], rim = { cx: o.cx, cy: o.cy, rx: o.rx * k + 9 + ringPad(o), ry: o.ry * k + 9 + ringPad(o) };
      for (const rd of roads) { if (rd.a !== node && rd.b !== node) continue; const pts = rd.a === node ? rd.pts : rd.pts.slice().reverse(), i0 = pts.findIndex(([x, y]) => !U.inOval(rim, x, y)); if (i0 < 1) continue; streets.push({ pts: [[U.lerp(pts[i0 - 1][0], pts[i0][0], 0.5), U.lerp(pts[i0 - 1][1], pts[i0][1], 0.5)], ...pts.slice(i0)], own: rd.pts, half: 11, max: Math.min(230, rd.len * 0.42) }); }
      const want = 2 + Math.min(3, Math.floor(o.n / 3));
      for (let tries = 0, made = 0; tries < 24 && made < want; tries++) {
        const a = rr() * TAU; if (streets.some((st) => { const [x, y] = st.pts[Math.min(2, st.pts.length - 1)]; return Math.abs(U.wrapAng(Math.atan2(y - o.cy, x - o.cx) - a)) < 0.75; })) continue;
        const bend = (rr() - 0.5) * 0.9, L = 90 + rr() * 90, pts = [[o.cx + Math.cos(a) * (o.rx * k + 4 + ringPad(o)), o.cy + Math.sin(a) * (o.ry * k + 4 + ringPad(o))]];
        for (let i = 1; i <= 8; i++) { const f = i / 8, aa = a + bend * f, [px, py] = pts[pts.length - 1], x = px + Math.cos(aa) * L / 8, y = py + Math.sin(aa) * L / 8; if (U.onIcon(E.icons, x, y, 14) || inAnyTown(x, y, 4) || x < 6 || y < 6 || x > W - 6 || y > Hh - 6) break; const rx2 = riverX(y); if (rx2 != null && Math.abs(rx2 - x) < 34) break; if (roads.some((rd) => nearPoly(rd.pts, x, y) < 20)) break; if (castles.some((c) => Math.hypot(x - c.x, y - c.y) < c.R + 40)) break; pts.push([x, y]); }
        if (plen(pts) < 60) continue; made++; lanes.push(pts); streets.push({ pts, own: pts, half: 7, max: plen(pts) + 10, lane: true });
      }
      let churchDone = !(o === biggest && o.n > 2);
      for (const st of streets) {
        const L = Math.min(st.max, plen(st.pts));
        for (const side of [-1, 1]) for (let sd = 6 + rr() * 6; sd < L;) {
          const church = !churchDone && side === 1 && sd < 40, q0 = rr(), type = church ? 'church' : q0 < 0.36 ? 'gable' : q0 < 0.56 ? 'hip' : q0 < 0.72 ? 'L' : q0 < 0.84 ? 'long' : q0 < 0.92 ? 'round' : 'gable';
          const hw = church ? 64 : type === 'long' ? 40 + rr() * 10 : type === 'round' ? 22 : 24 + rr() * 14, hh = church ? 30 : type === 'round' ? 22 : 18 + rr() * 8, far = sd / Math.max(80, L);
          const p = walk(st.pts, sd + hw / 2); if (!p) break;
          const [px, py, pa] = p, nx = -Math.sin(pa) * side, ny = Math.cos(pa) * side, off = st.half + hh / 2 + 4, x = px + nx * off, y = py + ny * off, rad = Math.max(hw, hh) * 0.5 + (type === 'L' ? 6 : 0);
          sd += hw + 4 + far * 26 + rr() * 8;
          if (!church && rr() < far * 0.4) continue;
          if (blocked(x, y, rad, st.own)) continue;
          const seed = (Math.abs(Math.round(x * 31 + y * 17)) % 100000) + 1;
          houses.push({ x, y, w: hw, h: hh, a: pa + (side < 0 ? Math.PI : 0), o, church, rad, type, mat: MATK[seed % MATK.length], seed, dormer: rr() < 0.4, side2: rr() < 0.5 ? 1 : -1 });
          if (church) { churchDone = true; continue; }
          // fenced yard behind the house
          for (const [yd, yw, side3] of [[22 + rr() * 16, hw + 6 + rr() * 8, 0], [16, hw + 2, 0], [hh + 4, 22, 1], [hh + 4, 22, -1]]) { let gx, gy; if (side3) { gx = x + Math.cos(pa) * side3 * (hw / 2 + 15) + nx * 2; gy = y + Math.sin(pa) * side3 * (hw / 2 + 15) + ny * 2; } else { const back = hh / 2 + (type === 'L' ? hh * 0.9 + 2 : type === 'round' ? 3 : 0); gx = x + nx * (back + yd / 2 + 4); gy = y + ny * (back + yd / 2 + 4); } const grad = Math.max(yw, yd) * 0.5; if (!blocked(gx, gy, grad, st.own)) { let kind = YK[(seed >> 3) % YK.length]; if (yards.filter((q) => q.kind === 'dog').length < 2 && yards.length > 2 && rr() < 0.5) kind = 'dog'; yards.push({ x: gx, y: gy, w: side3 ? yd : yw, h: side3 ? yw : yd, a: pa, rad: grad, kind, seed, f: side3 ? frame(gx, gy, pa + Math.PI / 2, -side3) : frame(gx, gy, pa, side) }); break; } }
        }
      }
    }

    // ---- patchwork fields: a tilted grid of parcels on whatever land is left (never on top of each other)
    const th = (r() - 0.5) * 0.36, ct = Math.cos(th), st2 = Math.sin(th), D = Math.hypot(W, Hh) / 2 + 160, CW = 150, CH = 112;
    const landFree = (x, y) => { if (x < -30 || y < -30 || x > W + 30 || y > Hh + 30) return true; if (U.onIcon(E.icons, x, y, 14) || inAnyTown(x, y, 34)) return false; const rx2 = riverX(y); if (rx2 != null && Math.abs(rx2 - x) < 40) return false; for (const rd of roads) if (nearPoly(rd.pts, x, y) < 16) return false; for (const ln of lanes) if (nearPoly(ln, x, y) < 12) return false; for (const c of castles) if (Math.hypot(x - c.x, y - c.y) < c.R + 54) return false; if (mill && Math.hypot(x - mill.x, y - mill.y) < 64) return false; for (const q of houses) if (Math.hypot(q.x - x, q.y - y) < q.rad + 12) return false; for (const q of yards) if (Math.hypot(q.x - x, q.y - y) < q.rad + 10) return false; return true; };
    const FK = ['wheat', 'wheat', 'barley', 'plough', 'green', 'lavender', 'cabbage', 'pumpkin', 'orchard', 'hay', 'green', 'wheat', 'meadow'];
    for (let gu = -D; gu < D; gu += CW) for (let gv = -D; gv < D; gv += CH) {
      const cell = [[gu, gv, gu + CW, gv + CH]], q = r(); if (q < 0.45) { const s = U.lerp(0.35, 0.65, r()); cell.splice(0, 1, [gu, gv, gu + CW * s, gv + CH], [gu + CW * s, gv, gu + CW, gv + CH]); } else if (q < 0.7) { const s = U.lerp(0.35, 0.65, r()); cell.splice(0, 1, [gu, gv, gu + CW, gv + CH * s], [gu, gv + CH * s, gu + CW, gv + CH]); }
      for (const [u0, v0, u1, v1] of cell) {
        const a0 = u0 + 4, b0 = v0 + 4, a1 = u1 - 4, b1 = v1 - 4, cu = (a0 + a1) / 2, cv = (b0 + b1) / 2, w = a1 - a0, h = b1 - b0;
        const W2 = (u, v) => [W / 2 + u * ct - v * st2, Hh / 2 + u * st2 + v * ct], [cx, cy] = W2(cu, cv);
        if (cx < -w || cy < -h || cx > W + w || cy > Hh + h) continue;
        let ok = true; for (const fu of [0, 0.25, 0.5, 0.75, 1]) for (const fv of [0, 0.33, 0.66, 1]) { const [x, y] = W2(U.lerp(a0, a1, fu), U.lerp(b0, b1, fv)); if (!landFree(x, y)) { ok = false; break; } } if (!ok) continue;
        fields.push({ x: cx, y: cy, w, h, a: th, kind: FK[(r() * FK.length) | 0], seed: (r() * 1e6) | 0, f: frame(cx, cy, th) });
      }
    }
    // the two biggest free parcels become cow pastures
    fields.filter((f) => f.x - f.w * 0.6 > 8 && f.y - f.h * 0.6 > 8 && f.x + f.w * 0.6 < W - 8 && f.y + f.h * 0.6 < Hh - 8).sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 3).forEach((f, i) => { f.kind = i < 2 ? 'pasture' : 'sheep'; });

    // ---- draw, bottom to top
    for (const f of fields) drawField(g, f);
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = '#8a7a4a'; g.lineWidth = 54; U.poly(g, river, false); g.stroke(); g.strokeStyle = '#3a8ab8'; g.lineWidth = 44; U.poly(g, river, false); g.stroke(); g.strokeStyle = '#5aaad0'; g.lineWidth = 26; U.poly(g, river, false); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.setLineDash([10, 26]); U.poly(g, river.map(([x, y]) => [x - 8, y]), false); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < river.length; i += 4) { if (r() < 0.5) continue; const [x, y] = river[i], sd = r() < 0.5 ? -1 : 1; g.strokeStyle = '#4c7a2c'; g.lineWidth = 1.5; for (let q = 0; q < 5; q++) { g.beginPath(); g.moveTo(x + sd * 24, y); g.lineTo(x + sd * (24 + r() * 8), y + (r() - 0.5) * 14); g.stroke(); } }
    for (const rd of roads) { g.strokeStyle = '#9a7a4a'; g.lineWidth = 22; U.poly(g, rd.pts, false); g.stroke(); g.strokeStyle = '#c8a46a'; g.lineWidth = 17; U.poly(g, rd.pts, false); g.stroke(); g.strokeStyle = 'rgba(120,90,50,.35)'; g.lineWidth = 1.5; g.setLineDash([6, 8]); U.poly(g, rd.pts.map(([x, y]) => [x - 3, y - 3]), false); g.stroke(); U.poly(g, rd.pts.map(([x, y]) => [x + 3, y + 3]), false); g.stroke(); g.setLineDash([]);
      for (let i = 1; i < rd.pts.length; i++) { const [x, y] = rd.pts[i], [px, py] = rd.pts[i - 1], r1 = riverX(y), r0 = riverX(py); if (r1 == null || r0 == null) continue; const s0 = px - r0, s1 = x - r1; if (s0 * s1 <= 0) { const f = s0 / (s0 - s1 || 1); bridges.push({ x: U.lerp(px, x, f), y: U.lerp(py, y, f), a: Math.atan2(y - py, x - px) }); } } }
    for (const b of bridges) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = 'rgba(20,30,40,.35)'; g.fillRect(-36 + SH[0], -13 + SH[1], 72, 26); g.fillStyle = '#a8a092'; g.fillRect(-36, -13, 72, 26); g.fillStyle = '#c8c0b0'; g.fillRect(-36, -9, 72, 18); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let k = -34; k < 36; k += 8) { g.beginPath(); g.moveTo(k, -9); g.lineTo(k, 9); g.stroke(); } g.fillStyle = '#8a8276'; g.fillRect(-36, -13, 72, 4); g.fillRect(-36, 9, 72, 4); g.restore(); }
    for (const ln of lanes) { g.strokeStyle = '#a0814e'; g.lineWidth = 15; U.poly(g, ln, false); g.stroke(); g.strokeStyle = '#c9ab72'; g.lineWidth = 10; U.poly(g, ln, false); g.stroke(); }
    // town squares; the bigger groups become a walled castle, a gladiator arena and a grand market instead
    townFlags = []; glads = []; squareFx = []; squareFolk = [];
    for (const o of ovals) {
      const k = kOf(o), rr = U.rng(o.seed), RX = o.rx * k, RY = o.ry * k, role = o.role || 'town', pad = ringPad(o);
      if (RX < 6 || RY < 6) continue;
      H.layer(0.4, (t) => { t.fillStyle = '#2a3a1a'; U.ellipse(t, o.cx + SH[0], o.cy + SH[1], RX + 8 + pad, RY + 8 + pad); t.fill(); }, 8);
      const iconShade = (a = 0.25) => { g.fillStyle = `rgba(40,30,20,${a})`; for (const ic of o.icons) { g.beginPath(); g.roundRect(ic.cx - 44, ic.cy - 38, 88, 108, 12); g.fill(); } };
      const cobbles = () => { g.fillStyle = '#8a7e6a'; U.ellipse(g, o.cx, o.cy, RX + 7, RY + 7); g.fill(); g.fillStyle = '#b5a68a'; U.ellipse(g, o.cx, o.cy, RX, RY); g.fill();
        g.save(); U.ellipse(g, o.cx, o.cy, RX, RY); g.clip();
          // stones laid in concentric rings (a rosette in the middle), each ring a slightly different tone
          for (let d = 1; d > 0.02; d -= 9 / Math.max(RX, RY)) { const rx2 = RX * d, ry2 = RY * d, n = Math.max(6, Math.round(Math.PI * (rx2 + ry2) / 10)), tone = (d * 40) % 2 < 1 ? 0 : 10, off = rr() * TAU;
            for (let q = 0; q < n; q++) { const a = off + q / n * TAU, x = o.cx + Math.cos(a) * rx2, y = o.cy + Math.sin(a) * ry2; g.save(); g.translate(x, y); g.rotate(outA(a)); g.fillStyle = `rgba(${130 + tone + rr() * 45},${118 + tone + rr() * 36},${96 + tone + rr() * 28},.9)`; g.beginPath(); g.roundRect(-4, -4.6, 8, 9.2, 2.6); g.fill(); g.restore(); } }
          g.fillStyle = '#9a6a4a'; for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; g.beginPath(); g.moveTo(o.cx, o.cy); g.lineTo(o.cx + Math.cos(a - 0.12) * 26, o.cy + Math.sin(a - 0.12) * 26); g.lineTo(o.cx + Math.cos(a) * (q % 2 ? 30 : 40), o.cy + Math.sin(a) * (q % 2 ? 30 : 40)); g.lineTo(o.cx + Math.cos(a + 0.12) * 26, o.cy + Math.sin(a + 0.12) * 26); g.fill(); } g.fillStyle = '#d8c8a0'; U.circle(g, o.cx, o.cy, 7); g.fill();
          iconShade(); g.restore(); };
      const free = (x, y, p) => !U.onIcon(o.icons, x, y, p) && U.inOval(o, x, y, 0.86);
      const spot = (p, sep, list) => { for (let i = 0; i < 50; i++) { const a = rr() * TAU, d = 0.25 + rr() * 0.6, x = o.cx + Math.cos(a) * RX * d, y = o.cy + Math.sin(a) * RY * d; if (free(x, y, p) && !list.some((q) => U.dist(q.x, q.y, x, y) < sep)) return { x, y }; } return null; };
      const outA = (a) => Math.atan2(Math.sin(a) / RY, Math.cos(a) / RX); // outward normal of the oval at parameter a
      const rd = roads.find((q) => q.a.o === o || q.b.o === o), gp = rd ? (rd.a.o === o ? rd.pts[Math.min(5, rd.pts.length - 1)] : rd.pts[Math.max(0, rd.pts.length - 6)]) : [o.cx, o.cy + RY + 60];
      const ga = Math.atan2((gp[1] - o.cy) / RY, (gp[0] - o.cx) / RX); // the gate / main entrance faces the road
      if (role === 'castle') {
        // a castle town: moat + drawbridge, a crenellated curtain wall with cone-roofed towers, houses and halls built
        // against the inside of the wall, a lawn bailey with gravel paths, trees and flower beds, and a keep.
        const flag = ['#c0392b', '#2c4a9a', '#e8c547'][o.seed % 3];
        g.fillStyle = '#6a9a40'; U.ellipse(g, o.cx, o.cy, RX + 50, RY + 50); g.fill();
        g.strokeStyle = '#8a7a5a'; g.lineWidth = 22; U.ellipse(g, o.cx, o.cy, RX + 38, RY + 38); g.stroke();
        g.strokeStyle = '#3a8ab8'; g.lineWidth = 17; U.ellipse(g, o.cx, o.cy, RX + 38, RY + 38); g.stroke();
        g.strokeStyle = 'rgba(160,220,255,.35)'; g.lineWidth = 2; g.setLineDash([14, 22]); U.ellipse(g, o.cx, o.cy, RX + 35, RY + 35); g.stroke(); g.setLineDash([]);
        // bailey lawn with mowing stripes, a ring path inside the wall, paths from the gate
        g.fillStyle = '#8cbf58'; U.ellipse(g, o.cx, o.cy, RX + 4, RY + 4); g.fill();
        g.save(); U.ellipse(g, o.cx, o.cy, RX + 4, RY + 4); g.clip();
        g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = o.cx - RX - RY - 40; x < o.cx + RX + 40; x += 36) { g.beginPath(); g.moveTo(x, o.cy - RY - 10); g.lineTo(x + 18, o.cy - RY - 10); g.lineTo(x + 18 + RY * 2 + 20, o.cy + RY + 10); g.lineTo(x + RY * 2 + 20, o.cy + RY + 10); g.fill(); }
        g.lineCap = 'round'; g.strokeStyle = '#b09a70'; g.lineWidth = 16; U.ellipse(g, o.cx, o.cy, RX - 46, RY - 46); g.stroke(); g.strokeStyle = '#d8c49a'; g.lineWidth = 12; U.ellipse(g, o.cx, o.cy, RX - 46, RY - 46); g.stroke();
        for (const a of [ga, ga + Math.PI * 0.5, ga - Math.PI * 0.5, ga + Math.PI]) { g.strokeStyle = '#b09a70'; g.lineWidth = 15; g.beginPath(); g.moveTo(o.cx + Math.cos(a) * RX, o.cy + Math.sin(a) * RY); g.lineTo(o.cx, o.cy); g.stroke(); g.strokeStyle = '#d8c49a'; g.lineWidth = 11; g.stroke(); }
        g.fillStyle = '#c8b48a'; U.ellipse(g, o.cx, o.cy, 30, 24); g.fill(); g.strokeStyle = '#a08a62'; g.lineWidth = 2; U.ellipse(g, o.cx, o.cy, 30, 24); g.stroke();
        iconShade(0.16); g.restore();
        const used = [];
        // houses, halls, stables and a chapel leaning on the inside of the wall
        { const per = (a) => Math.hypot(RX * Math.sin(a), RY * Math.cos(a)) || 1; let a = ga + 0.32;
          while (a < ga + TAU - 0.32) {
            const L = 34 + rr() * 26, D = 20 + rr() * 6, rx = RX - 6 - D / 2, ry = RY - 6 - D / 2, x = o.cx + Math.cos(a) * rx, y = o.cy + Math.sin(a) * ry, tang = outA(a) + Math.PI / 2;
            const ends = [[x, y], [x + Math.cos(tang) * L / 2, y + Math.sin(tang) * L / 2], [x - Math.cos(tang) * L / 2, y - Math.sin(tang) * L / 2]];
            if (!ends.some(([ex, ey]) => U.onIcon(o.icons, ex, ey, 6))) {
              const mat = ['darktile', 'slate', 'tile', 'blueslate', 'orange'][(rr() * 5) | 0], q = rr();
              g.save(); g.translate(x, y); g.rotate(tang); g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-L / 2 + 4, -D / 2 + 5, L, D);
              if (q < 0.5) gableRect(g, 0, 0, L, D, mat, rr, true); else hipRoof(g, L, D, mat, rr);
              if (rr() < 0.5) { g.fillStyle = '#8a7a6e'; g.fillRect(L * 0.2, -D / 2 + 2, 5, 5); g.fillStyle = '#2a2220'; g.fillRect(L * 0.2 + 1.2, -D / 2 + 3.2, 2.6, 2.6); }
              g.restore(); used.push({ x, y });
            }
            a += (L + 8 + rr() * 14) / per(a);
          } }
        // trees, flower beds and a training yard on the lawn
        for (let i = 0; i < 6; i++) { const s = spot(22, 46, used); if (!s) break; used.push(s); if (i % 3 === 2) { g.fillStyle = '#7a5a36'; g.fillRect(s.x - 13, s.y - 7, 26, 14); for (let k = 0; k < 10; k++) { g.fillStyle = ['#ff6b8a', '#ffd23f', '#c77dff', '#fff'][k % 4]; U.circle(g, s.x - 10 + (k % 5) * 5, s.y - 3 + ((k / 5) | 0) * 6, 2); g.fill(); } } else treeTop(g, s.x, s.y, 11 + rr() * 5, rr); }
        { const s = spot(26, 60, used); if (s) { used.push(s); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.strokeRect(s.x - 20, s.y - 13, 40, 26); g.fillStyle = '#d8c48a'; g.fillRect(s.x - 19, s.y - 12, 38, 24); for (const [dx, dy] of [[-9, -3], [7, 4]]) { g.fillStyle = '#6a4428'; g.fillRect(s.x + dx - 1, s.y + dy - 6, 2, 8); g.fillStyle = '#c9a050'; U.circle(g, s.x + dx, s.y + dy - 6, 3); g.fill(); } } }
        // the keep: a square hall with four corner turrets, on the freest spot of the bailey
        { let best = null, bd = 0; for (let i = 0; i < 80; i++) { const a = rr() * TAU, d = rr() * 0.6, x = o.cx + Math.cos(a) * RX * d, y = o.cy + Math.sin(a) * RY * d; let m = 1e9; for (const ic of o.icons) m = Math.min(m, Math.max(Math.abs(ic.cx - x) - 42, Math.abs(ic.cy + 17 - y) - 52)); for (const u2 of used) m = Math.min(m, U.dist(u2.x, u2.y, x, y) - 22); if (m > bd) { bd = m; best = { x, y }; } }
          if (best && bd > 30) { const S = U.clamp(bd * 1.3, 40, 70), { x, y } = best; g.fillStyle = 'rgba(30,40,20,.4)'; g.fillRect(x - S / 2 + 8, y - S / 2 + 10, S, S); g.fillStyle = '#a8a092'; g.fillRect(x - S / 2, y - S / 2, S, S); hipRoof2(g, x, y, S - 10, S - 10, 'slate'); for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) coneTower(g, x + dx * S / 2, y + dy * S / 2, 9, ['#4a5a78', '#3a4a66']); townFlags.push({ x, y: y - 2, c: flag }); used.push(best); } }
        // crenellated curtain wall with a walkway
        g.strokeStyle = '#7a7468'; g.lineWidth = 20; U.ellipse(g, o.cx, o.cy, RX + 12, RY + 12); g.stroke();
        g.strokeStyle = '#a9a294'; g.lineWidth = 11; U.ellipse(g, o.cx, o.cy, RX + 11, RY + 11); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.setLineDash([3, 5]); U.ellipse(g, o.cx, o.cy, RX + 11, RY + 11); g.stroke(); g.setLineDash([]);
        { const n = Math.round(Math.PI * (RX + RY + 40) / 9); for (let i = 0; i < n; i++) { const a = i / n * TAU, x = o.cx + Math.cos(a) * (RX + 19), y = o.cy + Math.sin(a) * (RY + 19); if (i % 2) continue; g.save(); g.translate(x, y); g.rotate(outA(a)); g.fillStyle = '#8a8476'; g.fillRect(-2.5, -3, 5, 6); g.fillStyle = '#bab3a4'; g.fillRect(-2.5, -3, 3.2, 6); g.restore(); } }
        const nT = Math.max(6, Math.round(Math.PI * (RX + RY) / 130));
        for (let i = 0; i < nT; i++) {
          const a = ga + (i + 0.5) / nT * TAU, x = o.cx + Math.cos(a) * (RX + 12), y = o.cy + Math.sin(a) * (RY + 12);
          if (i % 3 === 1) { g.save(); g.translate(x, y); g.rotate(outA(a)); g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-14 + 5, -14 + 6, 28, 28); g.fillStyle = '#8f887a'; g.fillRect(-14, -14, 28, 28); g.fillStyle = '#b0a898'; g.fillRect(-10, -10, 20, 20); for (let k = -12; k <= 10; k += 6) { g.fillStyle = '#7a7468'; g.fillRect(k, -14, 3, 3); g.fillRect(k, 11, 3, 3); g.fillRect(-14, k, 3, 3); g.fillRect(11, k, 3, 3); } g.restore(); }
          else coneTower(g, x, y, 15, ['#4a5a78', '#3a4a66']);
          if (i % 2 === 0) townFlags.push({ x, y: y - 2, c: flag });
        }
        { const gx = o.cx + Math.cos(ga) * (RX + 12), gy = o.cy + Math.sin(ga) * (RY + 12); g.save(); g.translate(gx, gy); g.rotate(outA(ga));
          g.fillStyle = '#6a4428'; g.fillRect(10, -9, 32, 18); g.strokeStyle = '#3a2414'; g.lineWidth = 1.2; for (let q = 12; q < 42; q += 4) { g.beginPath(); g.moveTo(q, -9); g.lineTo(q, 9); g.stroke(); } g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(42, -9); g.lineTo(14, -16); g.moveTo(42, 9); g.lineTo(14, 16); g.stroke();
          g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-14 + SH[0], -26 + SH[1], 30, 52); g.fillStyle = '#8f887a'; g.fillRect(-14, -24, 28, 48); g.fillStyle = '#b0a898'; g.fillRect(-10, -12, 20, 24); g.fillStyle = '#5a3a1e'; g.fillRect(4, -7, 10, 14);
          for (const sd of [-1, 1]) coneTower(g, 0, sd * 22, 13, ['#4a5a78', '#3a4a66']); g.restore(); townFlags.push({ x: gx, y: gy - 24, c: flag }); }
      } else if (role === 'arena') {
        // gladiator arena: arched outer wall, stepped seating full of spectators, striped awnings, a raked sand floor
        g.fillStyle = '#a8916a'; U.ellipse(g, o.cx, o.cy, RX + 30, RY + 30); g.fill();
        g.setLineDash([6, 6]); g.strokeStyle = '#6a5636'; g.lineWidth = 5; U.ellipse(g, o.cx, o.cy, RX + 27, RY + 27); g.stroke(); g.setLineDash([]);
        for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#d6c49a' : '#c2ae84'; g.lineWidth = 6.5; U.ellipse(g, o.cx, o.cy, RX + 21 - i * 6, RY + 21 - i * 6); g.stroke(); }
        const cols = ['#c0392b', '#2c6eb8', '#e0a020', '#3f8a3a', '#f2ead8', '#8a4a9a', '#e07a3a'];
        for (let i = 0; i < 4; i++) { const R1 = RX + 21 - i * 6, R2 = RY + 21 - i * 6, n = Math.round(Math.PI * (R1 + R2) / 5); for (let q = 0; q < n; q++) { if (rr() < 0.3) continue; const a = q / n * TAU, x = o.cx + Math.cos(a) * R1, y = o.cy + Math.sin(a) * R2; g.fillStyle = cols[(rr() * cols.length) | 0]; U.circle(g, x, y, 2); g.fill(); g.fillStyle = '#f0c8a0'; U.circle(g, x + 0.4, y - 0.7, 1); g.fill(); } }
        for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU + 0.25, a1 = a0 + 0.38; g.fillStyle = i % 2 ? 'rgba(192,57,43,.88)' : 'rgba(242,234,216,.92)'; g.beginPath(); for (let a = a0; a <= a1 + 1e-6; a += 0.04) g.lineTo(o.cx + Math.cos(a) * (RX + 31), o.cy + Math.sin(a) * (RY + 31)); for (let a = a1; a >= a0 - 1e-6; a -= 0.04) g.lineTo(o.cx + Math.cos(a) * (RX + 15), o.cy + Math.sin(a) * (RY + 15)); g.closePath(); g.fill(); }
        { const gx = o.cx + Math.cos(ga) * (RX + 28), gy = o.cy + Math.sin(ga) * (RY + 28); g.save(); g.translate(gx, gy); g.rotate(outA(ga)); g.fillStyle = '#5a4428'; g.fillRect(-10, -12, 20, 24); g.fillStyle = '#2a1a0a'; g.fillRect(-4, -8, 14, 16); g.restore(); }
        g.fillStyle = '#7a6444'; U.ellipse(g, o.cx, o.cy, RX + 3, RY + 3); g.fill(); g.fillStyle = '#e3cb92'; U.ellipse(g, o.cx, o.cy, RX, RY); g.fill();
        g.save(); U.ellipse(g, o.cx, o.cy, RX, RY); g.clip(); g.strokeStyle = 'rgba(160,120,60,.25)'; g.lineWidth = 1.2; for (let i = 1; i < 6; i++) { U.ellipse(g, o.cx, o.cy, RX * i / 6, RY * i / 6); g.stroke(); } iconShade(0.16); g.restore();
        for (let i = 0; i < 1 + (o.n >= 6 ? 1 : 0); i++) { const s = spot(26, 80, glads); if (s) glads.push({ x: s.x, y: s.y, ph: rr() * TAU, o }); }
      } else if (role === 'market') {
        // grand market: cobbled square ringed by striped stalls, a fountain in the middle, carts and crates
        cobbles();
        const per = Math.PI * (RX + RY), nS = Math.max(6, Math.round(per / 52)), used = [];
        const cols = [['#c0392b', '#f2ead8'], ['#2c6eb8', '#f2ead8'], ['#e0a020', '#fff6d8'], ['#3f8a3a', '#f2ead8'], ['#8a4a9a', '#f6e8ff']];
        for (let i = 0; i < nS; i++) {
          const a = i / nS * TAU + 0.2, x = o.cx + Math.cos(a) * RX * 0.84, y = o.cy + Math.sin(a) * RY * 0.84; if (U.onIcon(o.icons, x, y, 14)) continue; used.push({ x, y });
          const [c1, c2] = cols[(i + o.seed) % cols.length]; g.save(); g.translate(x, y); g.rotate(outA(a) + Math.PI / 2);
          g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-13 + 4, -9 + 5, 26, 18); for (let s = 0; s < 5; s++) { g.fillStyle = s % 2 ? c2 : c1; g.fillRect(-13 + s * 5.2, -9, 5.4, 18); }
          for (let q = 0; q < 4; q++) { g.fillStyle = ['#e63946', '#ffd23f', '#7bd36b', '#c98a45'][(q + i) % 4]; U.circle(g, -9 + q * 6, 13, 2.2); g.fill(); } g.restore();
        }
        const fs = spot(30, 60, used); if (fs) { used.push(fs); g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, fs.x + 4, fs.y + 5, 19); g.fill(); g.fillStyle = '#a8a092'; U.circle(g, fs.x, fs.y, 19); g.fill(); g.fillStyle = '#3a8ab8'; U.circle(g, fs.x, fs.y, 14); g.fill(); g.fillStyle = '#c8c0b0'; U.circle(g, fs.x, fs.y, 5); g.fill(); wells.push({ x: fs.x, y: fs.y, o, fountain: true }); }
        for (let i = 0; i < 2; i++) { const s = spot(20, 46, used); if (!s) break; used.push(s); g.save(); g.translate(s.x, s.y); g.rotate(rr() * TAU); g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-12 + 4, -8 + 5, 24, 16); g.fillStyle = '#7a5030'; g.fillRect(-12, -8, 24, 16); g.fillStyle = '#9a6a40'; g.fillRect(-10, -6, 20, 12); g.fillStyle = '#2a2a2a'; for (const [wx, wy] of [[-8, -10], [8, -10], [-8, 10], [8, 10]]) { g.fillRect(wx - 3, wy - 1.5, 6, 3); } g.fillStyle = i ? '#e0a020' : '#3f8a3a'; U.circle(g, -3, 0, 3.5); g.fill(); U.circle(g, 4, 1, 3); g.fill(); g.restore(); }
      } else {
        cobbles();
        // a decorative paving band, furniture round the rim (planters, lamps, benches, potted trees, barrels) and one
        // centrepiece on the freest spot: a fountain with a statue, a maypole with dancers, an old oak, or a knight statue
        const used = [];
        g.save(); U.ellipse(g, o.cx, o.cy, RX, RY); g.clip();
        g.strokeStyle = '#a0704a'; g.lineWidth = 12; U.ellipse(g, o.cx, o.cy, RX - 7, RY - 7); g.stroke();
        g.strokeStyle = '#c8986a'; g.lineWidth = 1.4; g.setLineDash([5, 4]); U.ellipse(g, o.cx, o.cy, RX - 7, RY - 7); g.stroke(); g.setLineDash([]);
        g.strokeStyle = 'rgba(90,60,40,.5)'; g.lineWidth = 1; U.ellipse(g, o.cx, o.cy, RX - 13, RY - 13); g.stroke();
        iconShade(0.2); g.restore();
        { const per = (a) => Math.hypot(RX * Math.sin(a), RY * Math.cos(a)) || 1; let a = ga + 0.45, k = o.seed % 5;
          while (a < ga + TAU - 0.45) {
            const x = o.cx + Math.cos(a) * (RX - 24), y = o.cy + Math.sin(a) * (RY - 24), tang = outA(a) + Math.PI / 2;
            if (!U.onIcon(o.icons, x, y, 6)) { const kind = k++ % 5; used.push({ x, y }); g.save(); g.translate(x, y); g.rotate(tang);
              if (kind === 0) { g.fillStyle = 'rgba(30,40,20,.3)'; g.fillRect(-8 + 3, -5 + 4, 16, 10); g.fillStyle = '#7a5030'; g.fillRect(-8, -5, 16, 10); g.fillStyle = '#4e8a32'; g.fillRect(-6.5, -3.5, 13, 7); for (let q = 0; q < 6; q++) { g.fillStyle = ['#ff6b8a', '#ffd23f', '#c77dff', '#fff', '#ff9f43'][(q + o.seed) % 5]; U.circle(g, -4.5 + (q % 3) * 4.5, -1.6 + ((q / 3) | 0) * 3.4, 1.7); g.fill(); } }
              else if (kind === 1) { g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, 3, 4, 3.5); g.fill(); g.fillStyle = '#2a2a2a'; U.circle(g, 0, 0, 3.2); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(-1.4, -1.4, 2.8, 2.8); }
              else if (kind === 2) { g.fillStyle = 'rgba(30,40,20,.3)'; g.fillRect(-9 + 3, -3 + 4, 18, 6); g.fillStyle = '#8a5a30'; g.fillRect(-9, -3, 18, 6); g.fillStyle = '#a8763e'; g.fillRect(-9, -3, 18, 2); g.fillStyle = '#5a3a1e'; g.fillRect(-8, 2.4, 2, 1.6); g.fillRect(6, 2.4, 2, 1.6); }
              else if (kind === 3) { g.fillStyle = '#8a8276'; U.circle(g, 0, 0, 9); g.fill(); g.fillStyle = '#6a5a40'; U.circle(g, 0, 0, 7); g.fill(); treeTop(g, 0, 0, 9, rr); }
              else { for (const [bx, by] of [[-4, -2], [4, -2], [0, 4]]) { g.fillStyle = 'rgba(30,40,20,.3)'; U.circle(g, bx + 2, by + 3, 4); g.fill(); g.fillStyle = '#8a5a30'; U.circle(g, bx, by, 4); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; U.circle(g, bx, by, 2.6); g.stroke(); } }
              g.restore(); }
            a += (40 + rr() * 16) / per(a);
          } }
        // centrepiece
        { let best = null, bd = 0; for (let i = 0; i < 80; i++) { const a = rr() * TAU, d = rr() * 0.62, x = o.cx + Math.cos(a) * RX * d, y = o.cy + Math.sin(a) * RY * d; let m = 1e9; for (const ic of o.icons) m = Math.min(m, Math.max(Math.abs(ic.cx - x) - 42, Math.abs(ic.cy + 17 - y) - 52)); for (const u2 of used) m = Math.min(m, U.dist(u2.x, u2.y, x, y) - 12); m = Math.min(m, (1 - Math.hypot((x - o.cx) / RX, (y - o.cy) / RY)) * Math.min(RX, RY) - 14); if (m > bd) { bd = m; best = { x, y }; } }
          const kind = ['fountain', 'maypole', 'oak', 'statue'][o.seed % 4];
          if (best && bd > 22) { const { x, y } = best, R = U.clamp(bd, 22, 34); wells.push({ x, y, o });
            if (kind === 'fountain') { g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, x + 4, y + 5, R); g.fill(); g.fillStyle = '#a8a092'; g.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU + 0.39; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.fill(); g.fillStyle = '#3a8ab8'; g.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU + 0.39; g.lineTo(x + Math.cos(a) * (R - 4), y + Math.sin(a) * (R - 4)); } g.fill(); g.fillStyle = '#c8c0b0'; U.circle(g, x, y, 7); g.fill(); g.fillStyle = '#9a9488'; U.circle(g, x, y, 4.5); g.fill(); g.fillStyle = '#d8d0c0'; U.circle(g, x - 0.8, y - 0.8, 2.4); g.fill(); squareFx.push({ kind, x, y, R }); }
            else if (kind === 'maypole') { g.strokeStyle = 'rgba(120,90,50,.35)'; g.lineWidth = 1; U.circle(g, x, y, R - 4); g.stroke(); squareFx.push({ kind, x, y, R: R - 4, ph: rr() * TAU }); }
            else if (kind === 'oak') { g.strokeStyle = '#8a5a30'; g.lineWidth = 4; U.circle(g, x, y, R - 2); g.stroke(); g.strokeStyle = '#a8763e'; g.lineWidth = 1.5; U.circle(g, x, y, R - 3); g.stroke(); treeTop(g, x, y, R - 4, rr, '#9a6a2a'); }
            else { g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(x - 10 + 4, y - 10 + 5, 20, 20); g.fillStyle = '#a8a092'; g.fillRect(x - 11, y - 11, 22, 22); g.fillStyle = '#c8c0b0'; g.fillRect(x - 8, y - 8, 16, 16); for (let q = 0; q < 8; q++) { g.fillStyle = ['#ff6b8a', '#ffd23f', '#c77dff', '#fff'][q % 4]; const a = q / 8 * TAU; U.circle(g, x + Math.cos(a) * 15, y + Math.sin(a) * 15, 2); g.fill(); }
              g.fillStyle = '#7a8a8a'; U.ellipse(g, x, y + 1, 5, 3.4); g.fill(); U.circle(g, x + 4, y, 2.2); g.fill(); g.fillStyle = '#9aa8a8'; U.circle(g, x - 1, y - 1, 2.6); g.fill(); g.strokeStyle = '#b8c4c4'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 1, y - 1); g.lineTo(x + 7, y - 7); g.stroke(); }
          } }
        // a few townsfolk loitering and chatting by the rim
        for (let i = 0; i < 1 + Math.min(3, o.n >> 1); i++) { const s = spot(10, 26, used); if (!s) break; used.push(s); squareFolk.push({ x: s.x, y: s.y, a: rr() * TAU, c: U.pick(['#c0392b', '#2c6eb8', '#e0a020', '#3f8a3a', '#7a4a8a', '#a0522d']), ph: rr() * TAU, o }); }
      }
    }
    for (const y of yards) drawYard(g, y);
    for (const q of houses) { if (q.church) drawChurch(g, q); else drawHouse(g, q, chim); }
    houses.chim = chim;
    for (const c of castles) (c.kind === 'round' ? roundCastle : squareCastle)(g, H, c);
    if (mill) { const { x, y } = mill; g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, x + SH[0], y + SH[1], 20); g.fill(); g.fillStyle = '#d8cdb8'; U.circle(g, x, y, 19); g.fill(); g.fillStyle = '#8a5a3a'; U.circle(g, x, y, 13); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let a = 0; a < TAU; a += TAU / 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); g.stroke(); } }
    for (const f of folk) f.road = null;
  }
  function drawField(g, F) {
    const r = U.rng(F.seed), w = F.w, h = F.h, hw = w / 2, hh = h / 2, k = F.kind; g.save(); g.translate(F.x, F.y); g.rotate(F.a);
    const rows = (base, line, step, lw = 2) => { g.fillStyle = base; g.fillRect(-hw, -hh, w, h); g.strokeStyle = line; g.lineWidth = lw; g.beginPath(); if (w >= h) for (let y = -hh + step / 2; y < hh; y += step) { g.moveTo(-hw + 2, y); g.lineTo(hw - 2, y); } else for (let x = -hw + step / 2; x < hw; x += step) { g.moveTo(x, -hh + 2); g.lineTo(x, hh - 2); } g.stroke(); };
    if (k === 'wheat') rows('#dcc46a', 'rgba(170,135,50,.6)', 6);
    else if (k === 'barley') rows('#e8d898', 'rgba(190,165,90,.55)', 5, 1.5);
    else if (k === 'plough') rows('#8a6a42', '#6e5232', 7, 3);
    else if (k === 'green') rows('#86bc4e', '#5f9a38', 7, 3);
    else if (k === 'lavender') rows('#a090cc', '#7c68b0', 7, 3.5);
    else if (k === 'cabbage') { g.fillStyle = '#8a6a42'; g.fillRect(-hw, -hh, w, h); for (let y = -hh + 6; y < hh - 3; y += 9) for (let x = -hw + 6; x < hw - 3; x += 9) { g.fillStyle = '#6ab84a'; U.circle(g, x, y, 3.4); g.fill(); g.fillStyle = '#9ad874'; U.circle(g, x - 1, y - 1, 1.5); g.fill(); } }
    else if (k === 'pumpkin') { rows('#7aae46', 'rgba(70,120,40,.5)', 10, 2); for (let i = 0; i < w * h / 260; i++) { g.fillStyle = '#e8741e'; U.ellipse(g, (r() - 0.5) * (w - 8), (r() - 0.5) * (h - 8), 3.4, 2.8); g.fill(); } }
    else if (k === 'orchard') { g.fillStyle = '#86bc4e'; g.fillRect(-hw, -hh, w, h); for (let y = -hh + 14; y < hh - 8; y += 24) for (let x = -hw + 14; x < hw - 8; x += 24) treeTop(g, x, y, 8, r, r() < 0.5 ? '#e63946' : '#ffd23f'); }
    else if (k === 'hay') { rows('#b8c860', 'rgba(150,160,60,.5)', 9, 2); for (let i = 0; i < w * h / 1800; i++) { const x = (r() - 0.5) * (w - 16), y = (r() - 0.5) * (h - 16); g.fillStyle = 'rgba(30,40,20,.3)'; U.circle(g, x + 2, y + 3, 5); g.fill(); g.fillStyle = '#e0c060'; U.circle(g, x, y, 5); g.fill(); g.strokeStyle = '#b8903a'; g.lineWidth = 1; U.circle(g, x, y, 2.6); g.stroke(); } }
    else if (k === 'pasture' || k === 'sheep') { g.fillStyle = '#92c85a'; g.fillRect(-hw, -hh, w, h); for (let i = 0; i < w * h / 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,110,40,.3)' : '#fff'; U.circle(g, (r() - 0.5) * w, (r() - 0.5) * h, r() < 0.8 ? 1.4 : 1); g.fill(); } if (k === 'sheep') { g.fillStyle = 'rgba(30,40,20,.3)'; g.fillRect(-hw + 9, -hh + 8, 26, 16); gableRect(g, -hw + 19, -hh + 13, 26, 14, 'thatch', r, true); } else { g.fillStyle = '#8a8276'; g.fillRect(hw - 22, -hh + 6, 16, 6); g.fillStyle = '#5aaad0'; g.fillRect(hw - 21, -hh + 7, 14, 4); } }
    else { g.fillStyle = '#8cc456'; g.fillRect(-hw, -hh, w, h); for (let i = 0; i < w * h / 400; i++) { g.fillStyle = U.pick(['#fff', '#ffe066', '#ff8fab', '#c77dff']); U.circle(g, (r() - 0.5) * w, (r() - 0.5) * h, 1.3); g.fill(); } }
    if (k === 'pasture' || k === 'sheep') { g.strokeStyle = '#7a5a36'; g.lineWidth = 1.6; g.strokeRect(-hw + 1, -hh + 1, w - 2, h - 2); g.fillStyle = '#5a3a22'; for (let x = -hw + 1; x <= hw - 1; x += 10) { g.fillRect(x - 1.2, -hh - 0.2, 2.4, 2.4); g.fillRect(x - 1.2, hh - 2.2, 2.4, 2.4); } for (let y = -hh + 1; y <= hh - 1; y += 10) { g.fillRect(-hw - 0.2, y - 1.2, 2.4, 2.4); g.fillRect(hw - 2.2, y - 1.2, 2.4, 2.4); } }
    else { // hedgerows on some edges, a thin field margin on the rest
      g.strokeStyle = 'rgba(90,70,40,.35)'; g.lineWidth = 1; g.strokeRect(-hw, -hh, w, h);
      for (const [sx, sy, ex, ey] of [[-hw, -hh, hw, -hh], [hw, -hh, hw, hh], [hw, hh, -hw, hh], [-hw, hh, -hw, -hh]]) { if (r() < 0.55) continue; const L = Math.hypot(ex - sx, ey - sy); for (let d = 0; d <= L; d += 6) { const f = d / L; g.fillStyle = r() < 0.5 ? '#3f7a2e' : '#4a8a34'; U.circle(g, U.lerp(sx, ex, f), U.lerp(sy, ey, f), 3.4 + r() * 1.6); g.fill(); } }
    }
    g.restore();
  }
  function riverX(y) { if (!river) return null; for (let i = 1; i < river.length; i++) if (river[i][1] >= y) { const [ax, ay] = river[i - 1], [bx, by] = river[i]; return U.lerp(ax, bx, (y - ay) / (by - ay)); } return null; }
  function mkRoad(a, b, r) { const pts = [], mx = (a.x + b.x) / 2 + (a.y - b.y) * 0.18 * (r() - 0.5) * 2, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.18 * (r() - 0.5) * 2; for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; pts.push([u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y]); } let len = 0; for (let i = 1; i < pts.length; i++) len += U.dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); return { a, b, pts, len }; }
  function along(rd, u) { const f = U.clamp(u, 0, 1) * (rd.pts.length - 1), i = Math.min(rd.pts.length - 2, Math.floor(f)), t = f - i; const [ax, ay] = rd.pts[i], [bx, by] = rd.pts[i + 1]; return [U.lerp(ax, bx, t), U.lerp(ay, by, t), Math.atan2(by - ay, bx - ax)]; }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ life
  function init() {
    makeBg(); const W = E.w, H = E.h;
    folk = Array.from({ length: 12 }, (_, i) => ({ kind: i < 2 ? 'knight' : i < 4 ? 'cart' : 'walker', c: U.pick(['#c0392b', '#2c6eb8', '#e0a020', '#3f8a3a', '#7a4a8a', '#a0522d']), road: null, u: 0, dir: 1, wait: Math.random() * 3, ph: Math.random() * TAU, x: -99, y: -99, a: 0 }));
    clouds = Array.from({ length: 4 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: U.rand(0.8, 1.6), sp: U.rand(8, 16) }));
    lifeV = -1;
  }
  init();
  // animals live in local frames: yards (dogs, pigs, chickens) and pastures (cows); a couple of dogs follow villagers
  function spawnLife() {
    dogs = []; pigs = []; chickens = []; cows = []; sheep = [];
    const critter = (f, w, h, extra) => ({ f, bw: w / 2 - 4, bh: h / 2 - 4, u: (Math.random() - 0.5) * (w - 10), v: (Math.random() - 0.5) * (h - 10), a: Math.random() * TAU, tu: 0, tv: 0, wait: Math.random() * 3, moving: false, ph: Math.random() * TAU, ...extra });
    for (const y of yards) { if (y.kind === 'dog') dogs.push(critter(y.f, y.w, y.h, { c: U.pick(['#8a5a30', '#2a2220', '#d8c8a8', '#b8864b']), sp: 22 })); else if (y.kind === 'pig') for (let i = 0; i < 2; i++) pigs.push(critter(y.f, y.w, y.h, { sp: 8 })); else if (y.kind === 'coop') for (let i = 0; i < 3; i++) chickens.push(critter(y.f, y.w, y.h, { sp: 10 })); }
    for (const F of fields) if (F.kind === 'pasture') for (let i = 0; i < Math.max(3, Math.min(6, Math.round(F.w * F.h / 2600))); i++) cows.push(critter(F.f, F.w, F.h, { sp: 5, spots: [Math.random() * TAU, Math.random() * TAU, Math.random() * 2 - 1], c: Math.random() < 0.3 ? '#8a5a30' : '#2a2420' }));
    for (const F of fields) if (F.kind === 'sheep') { for (let i = 0; i < 8; i++) sheep.push(critter(F.f, F.w, F.h, { sp: 7 })); dogs.push({ f: F.f, pen: F, p: 0, c: '#2a2220', ph: 0, sp: 0, moving: true }); }
    for (const o of towns) for (let i = 0; i < 2; i++) chickens.push({ town: o, u: 0, v: 0, x: o.cx + U.rand(-o.rx, o.rx) * 0.6, y: o.cy + o.ry * 0.7, a: Math.random() * TAU, peck: 0, sp: 10 });
    for (let i = 0; i < 2; i++) dogs.push({ follow: null, x: -99, y: -99, a: 0, ph: Math.random() * TAU, c: U.pick(['#8a5a30', '#d8c8a8']), sp: 34, street: true });
  }
  function moveCritter(c, dt) {
    c.wait -= dt; if (c.wait < 0) { c.moving = !c.moving; c.wait = c.moving ? U.rand(0.8, 2.4) : U.rand(1.5, 5); c.tu = U.rand(-c.bw, c.bw); c.tv = U.rand(-c.bh, c.bh); }
    if (c.moving) { const a = Math.atan2(c.tv - c.v, c.tu - c.u); c.a = U.turn(c.a, a, 4 * dt); c.u = U.clamp(c.u + Math.cos(c.a) * c.sp * dt, -c.bw, c.bw); c.v = U.clamp(c.v + Math.sin(c.a) * c.sp * dt, -c.bh, c.bh); if (Math.hypot(c.tu - c.u, c.tv - c.v) < 2) c.moving = false; }
    [c.x, c.y] = toW(c.f, c.u, c.v); c.wa = dirW(c.f, c.a); c.ph += dt * (c.moving ? 10 : 2);
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time; quipCool -= dt; cheerT -= dt;
    if (terrain.version !== lifeV) { lifeV = terrain.version; spawnLife(); }
    const banner = m.power > 0.3;
    for (const f of folk) {
      f.ph += dt * 8;
      if (banner && U.dist(f.x, f.y, m.x, m.y) < 260 && f.kind === 'walker') { const a = Math.atan2(m.y - f.y, m.x - f.x), d = U.dist(f.x, f.y, m.x, m.y); if (d > 40) { f.x += Math.cos(a) * 40 * dt; f.y += Math.sin(a) * 40 * dt; f.a = a; } else if (cheerT < 0 && quipCool < 0) { E.say(f.x, f.y - 10, U.pick(['long live the... whoever you are!', 'a banner! are we invading something?', 'huzzah! (what are we cheering?)', 'finally, some leadership around here']), 2); quipCool = 4; cheerT = 3; } f.road = null; f.wait = 0.5; continue; }
      if (!roads.length) continue;
      if (!f.road) { if ((f.wait -= dt) > 0) continue; let best = null, bd = 1e9; for (const rd of roads) for (const [u, p] of [[0, rd.pts[0]], [1, rd.pts[rd.pts.length - 1]]]) { const d = f.x < -50 ? Math.random() : U.dist(p[0], p[1], f.x, f.y) + Math.random() * 60; if (d < bd) { bd = d; best = { rd, u }; } } f.road = best.rd; f.u = best.u; f.dir = best.u === 0 ? 1 : -1; }
      const sp = (f.kind === 'knight' ? 42 : f.kind === 'cart' ? 22 : 26) / Math.max(30, f.road.len); f.u += f.dir * sp * dt;
      const [x, y, a] = along(f.road, f.u); f.x = x; f.y = y; f.a = f.dir > 0 ? a : a + Math.PI;
      if (f.u > 1 || f.u < 0) { const node = f.dir > 0 ? f.road.b : f.road.a, next = roads.filter((q) => q !== f.road && (q.a === node || q.b === node)); if (next.length && Math.random() < 0.8) { f.road = U.pick(next); const st = f.road.a === node; f.u = st ? 0 : 1; f.dir = st ? 1 : -1; } else { f.dir *= -1; f.u = U.clamp(f.u, 0, 1); } if (node.edge) { f.dir = -1; f.u = 1; } }
    }
    if (quipCool < 0 && Math.random() < dt * 0.02 && squareFolk.length) { const p = U.pick(squareFolk); E.say(p.x, p.y - 14, U.pick(['the bard owes me three silver', 'they say the dragon is just misunderstood', 'my cousin was turned into a newt. he got better.', 'the king taxed the fountain. again.', 'have you tried the new turnip?', 'the castle has a moat. we have a puddle.']), 3); quipCool = 9; }
    if (quipCool < 0 && Math.random() < dt * 0.03 && folk.length) { const f = U.pick(folk); if (f.x > 0) { E.say(f.x, f.y - 12, f.kind === 'knight' ? U.pick(['my horse is called Gerald. he is the brains.', 'patrolling. or lost. same thing.', 'this armour itches in places I cannot reach', 'I trained ten years to escort turnips']) : f.kind === 'cart' ? U.pick(['turnips! now 10% less mud!', 'the potholes have potholes', 'my cabbages have seen things']) : U.pick(['two castles and still no plumbing', 'taxes went up. so did the castle.', 'has anyone seen my goat? he owes me money', 'plague? no, just a cold. probably.']), 2.4); quipCool = 8; } }
    // yard dogs, pigs, chickens, pasture cows
    for (const c of [...pigs, ...cows, ...sheep]) moveCritter(c, dt);
    for (const c of chickens) { if (c.town) { c.peck -= dt; if (c.peck < 0) { c.peck = U.rand(0.3, 1.5); c.a += U.rand(-1.5, 1.5); } c.x += Math.cos(c.a) * 10 * dt; c.y += Math.sin(c.a) * 10 * dt; if (!U.inOval(c.town, c.x, c.y, 1.0)) c.a = Math.atan2(c.town.cy - c.y, c.town.cx - c.x); c.wa = c.a; } else moveCritter(c, dt); }
    for (const d of dogs) {
      if (d.pen) { const P = d.pen, pw = P.w - 16, ph2 = P.h - 16, per = 2 * (pw + ph2); d.p = (d.p + dt * 38) % per; let q = d.p, u, v, a; if (q < pw) { u = -pw / 2 + q; v = -ph2 / 2; a = 0; } else if ((q -= pw) < ph2) { u = pw / 2; v = -ph2 / 2 + q; a = Math.PI / 2; } else if ((q -= ph2) < pw) { u = pw / 2 - q; v = ph2 / 2; a = Math.PI; } else { q -= pw; u = -pw / 2; v = ph2 / 2 - q; a = -Math.PI / 2; } [d.x, d.y] = toW(d.f, u, v); d.wa = dirW(d.f, a); d.ph += dt * 10; continue; }
      if (!d.street) { moveCritter(d, dt); if (banner && U.dist(d.x, d.y, m.x, m.y) < 120 && quipCool < 0 && Math.random() < dt * 2) { E.say(d.x, d.y - 8, U.pick(['I will guard this fence with my LIFE', 'is that flag edible?', 'chickens: 0, me: still trying']), 1.4); quipCool = 4; } continue; }
      // street dogs trot after a villager on the roads
      if (!d.follow || d.follow.x < -50) { const ws = folk.filter((f) => f.kind === 'walker' && f.x > 0 && !dogs.some((o) => o !== d && o.follow === f)); d.follow = ws.length ? U.pick(ws) : null; if (d.follow) { d.x = d.follow.x; d.y = d.follow.y; } }
      if (d.follow) { const f = d.follow, tx = f.x - Math.cos(f.a) * 14 + Math.sin(f.a) * 6, ty = f.y - Math.sin(f.a) * 14 - Math.cos(f.a) * 6, dd = U.dist(d.x, d.y, tx, ty); if (dd > 2) { d.a = Math.atan2(ty - d.y, tx - d.x); const sp = Math.min(dd * 3, 70); d.x += Math.cos(d.a) * sp * dt; d.y += Math.sin(d.a) * sp * dt; d.moving = true; } else d.moving = false; d.wa = d.a; d.ph += dt * 10; }
    }
    if (quipCool < 0 && Math.random() < dt * 0.02 && cows.length) { const c = U.pick(cows); E.say(c.x, c.y - 10, U.pick(['grass again. what a surprise.', 'I am not staring. I am ruminating.', 'the knights eat beef. I have questions.', 'one day I will see the sea']), 2); quipCool = 7; }
    // chimney smoke, fires
    if (houses.chim) for (const ch of houses.chim) if (Math.random() < dt * 0.9) smoke.push({ x: ch.lx, y: ch.ly, t: 0, s: U.rand(3, 5) });
    for (const f of fires) { f.t -= dt; if (Math.random() < dt * 12) smoke.push({ x: f.x + U.rand(-8, 8), y: f.y, t: 0, s: U.rand(5, 9), dark: true }); }
    for (let i = fires.length - 1; i >= 0; i--) if (fires[i].t < 0) fires.splice(i, 1);
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.x += 16 * dt; s.y -= 6 * dt; if (s.t > 3) smoke.splice(i, 1); } if (smoke.length > 260) smoke.splice(0, smoke.length - 260);
    for (const c of clouds) { c.x += c.sp * dt; if (c.x > W + 300) { c.x = -300; c.y = Math.random() * H; } }
    birdT -= dt; if (!birds && birdT < 0) birds = { x: -60, y: U.rand(60, H - 60), a: U.rand(-0.3, 0.3) }; if (birds) { birds.x += Math.cos(birds.a) * 110 * dt; birds.y += Math.sin(birds.a) * 110 * dt; if (birds.x > W + 80) { birds = null; birdT = U.rand(15, 30); } }
    dragT -= dt; if (!dragon && dragT < 0 && houses.length) { const q = U.pick(houses); startDragon(q.x, q.y); }
    if (dragon) { const d = dragon; d.t += dt; const p = d.t / d.dur; d.x = U.lerp(d.sx, d.ex, p); d.y = U.lerp(d.sy, d.ey, p) + Math.sin(p * Math.PI) * -40; if (!d.burnt && p > 0.45) { d.burnt = true; fires.push({ x: d.tx, y: d.ty, t: 14 }); for (const f of folk) if (f.kind === 'knight') { f.road = null; f.wait = 0; } if (quipCool < 0) { E.say(d.tx, d.ty - 20, U.pick(['my roof was insured! ...right?', 'not AGAIN. we just rethatched!', 'where are the knights?! oh. lunch.', 'can we unsubscribe from dragons?']), 2.6); quipCool = 5; } } if (p > 1) { dragon = null; dragT = U.rand(80, 140); } }
  }
  function startDragon(tx, ty) { const W = E.w, H = E.h, a = Math.random() * TAU, R = Math.hypot(W, H) * 0.7; dragon = { tx, ty, sx: tx - Math.cos(a) * R, sy: ty - Math.sin(a) * R, ex: tx + Math.cos(a) * R, ey: ty + Math.sin(a) * R, a, t: 0, dur: 7, burnt: false }; }

  function drawPerson(g, f) {
    g.save(); g.translate(f.x, f.y); g.rotate(f.a);
    if (f.kind === 'knight') { const st = Math.sin(f.ph) * 2; g.fillStyle = 'rgba(30,40,20,.35)'; U.ellipse(g, 3, 4, 14, 7); g.fill(); g.fillStyle = '#5a3a22'; U.ellipse(g, 0, 0, 13, 5.5); g.fill(); U.ellipse(g, 12, 0, 5, 3.4); g.fill(); g.fillStyle = '#3a2414'; g.fillRect(-14, -1, 4, 2); g.fillStyle = f.c; g.fillRect(-6, -6, 10, 12); g.fillStyle = '#c8ccd4'; U.circle(g, 0, 0, 4.5); g.fill(); g.strokeStyle = '#d8dce4'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(2, 5); g.lineTo(18 + st, 9); g.stroke(); }
    else if (f.kind === 'cart') { g.fillStyle = 'rgba(30,40,20,.35)'; g.fillRect(-18 + 4, -9 + 5, 40, 18); g.fillStyle = '#7a5030'; g.fillRect(-18, -8, 22, 16); g.fillStyle = '#d9b25a'; for (let i = 0; i < 4; i++) { U.circle(g, -14 + i * 5, -2 + (i % 2) * 4, 3.4); g.fill(); } g.fillStyle = '#2a1a10'; g.fillRect(-12, -10, 6, 3); g.fillRect(-12, 7, 6, 3); g.strokeStyle = '#5a3a22'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4, -4); g.lineTo(12, -3); g.moveTo(4, 4); g.lineTo(12, 3); g.stroke(); g.fillStyle = '#8a6a4a'; U.ellipse(g, 17, 0, 8, 4); g.fill(); U.ellipse(g, 25, 0, 3.5, 2.4); g.fill(); }
    else { const st = Math.sin(f.ph) * 2; g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, 3, 4, 5); g.fill(); g.fillStyle = '#3a2a1a'; U.ellipse(g, st, -3, 2.5, 1.5); g.fill(); U.ellipse(g, -st, 3, 2.5, 1.5); g.fill(); g.fillStyle = f.c; U.ellipse(g, 0, 0, 4, 5.5); g.fill(); g.fillStyle = '#e8c09a'; U.circle(g, 0.5, 0, 2.8); g.fill(); g.fillStyle = '#5a3a22'; U.circle(g, -0.5, 0, 2.2); g.fill(); }
    g.restore();
  }
  function drawDog(g, d) { g.save(); g.translate(d.x, d.y); g.rotate(d.wa || 0); const wag = Math.sin(E.time * 14 + d.ph) * 0.6, st = d.moving ? Math.sin(d.ph) * 1.5 : 0; g.fillStyle = 'rgba(30,40,20,.3)'; U.ellipse(g, 2, 3, 8, 4); g.fill(); g.strokeStyle = d.c; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-10, wag * 4); g.stroke(); g.fillStyle = d.c; U.ellipse(g, 0, 0, 7, 3.4); g.fill(); g.fillRect(-4 + st, -4, 2, 1.6); g.fillRect(-4 - st, 2.4, 2, 1.6); g.fillRect(3 - st, -4, 2, 1.6); g.fillRect(3 + st, 2.4, 2, 1.6); U.circle(g, 7, 0, 3.2); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 6, -2.6, 1.6, 1.2); g.fill(); U.ellipse(g, 6, 2.6, 1.6, 1.2); g.fill(); g.fillStyle = '#111'; U.circle(g, 10, 0, 1); g.fill(); g.restore(); }
  function drawCow(g, c) { g.save(); g.translate(c.x, c.y); g.rotate(c.wa || 0); g.fillStyle = 'rgba(30,40,20,.3)'; U.ellipse(g, 3, 4, 12, 7); g.fill(); g.fillStyle = '#f4f0e8'; U.ellipse(g, 0, 0, 11, 6.2); g.fill(); g.save(); U.ellipse(g, 0, 0, 11, 6.2); g.clip(); g.fillStyle = c.c; U.circle(g, Math.cos(c.spots[0]) * 5, Math.sin(c.spots[0]) * 3, 3.6); g.fill(); U.circle(g, Math.cos(c.spots[1]) * 6, Math.sin(c.spots[1]) * 3.4, 2.8); g.fill(); U.circle(g, -7, c.spots[2] * 3, 2.4); g.fill(); g.restore(); const nod = c.moving ? 0 : Math.sin(E.time * 2 + c.ph) * 0.8; g.fillStyle = '#e8e0d4'; U.ellipse(g, 12 + nod, 0, 4.2, 3.6); g.fill(); g.fillStyle = '#f0b8b0'; U.ellipse(g, 15 + nod, 0, 2, 2.6); g.fill(); g.fillStyle = '#d8d0b8'; g.fillRect(9.5 + nod, -5, 1.6, 2.4); g.fillRect(9.5 + nod, 2.6, 1.6, 2.4); g.strokeStyle = '#3a3030'; g.lineWidth = 1; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-14, Math.sin(E.time * 3 + c.ph) * 2); g.stroke(); g.restore(); }
  function drawPig(g, c) { g.save(); g.translate(c.x, c.y); g.rotate(c.wa || 0); g.fillStyle = 'rgba(30,40,20,.25)'; U.ellipse(g, 2, 2, 6, 4); g.fill(); g.fillStyle = '#f2a8b0'; U.ellipse(g, 0, 0, 6, 4); g.fill(); U.circle(g, 6, 0, 2.6); g.fill(); g.fillStyle = '#e08890'; U.ellipse(g, 8, 0, 1.2, 1.6); g.fill(); g.fillRect(4, -3.6, 2, 1.4); g.fillRect(4, 2.2, 2, 1.4); g.strokeStyle = '#e08890'; g.lineWidth = 0.8; g.beginPath(); g.arc(-7, 0, 1.4, 0, 5); g.stroke(); g.restore(); }
  function drawChicken(g, c) { g.save(); g.translate(c.x, c.y); g.rotate(c.wa || 0); g.fillStyle = '#fff'; U.ellipse(g, 0, 0, 3.6, 2.8); g.fill(); g.fillStyle = '#e63946'; U.circle(g, 3.2, 0, 1.2); g.fill(); g.fillStyle = '#f0a020'; g.fillRect(4.2, -0.5, 1.8, 1); g.restore(); }
  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    g.drawImage(bg, 0, 0, W, H);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    if (river) { g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 18; i++) { const f = ((t * 0.02 + i / 18) % 1), idx = Math.floor(f * (river.length - 1)), [x, y] = river[idx]; U.ellipse(g, x + Math.sin(i * 7) * 10, y, 4, 1.2); g.fill(); } }
    if (mill) { g.save(); g.translate(mill.x, mill.y); g.rotate(t * 0.8); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = 'rgba(30,40,20,.25)'; g.fillRect(4 + SH[0], -5 + SH[1], 40, 10); g.fillStyle = '#6a4428'; g.fillRect(2, -1.5, 44, 3); g.fillStyle = '#f2ead8'; g.fillRect(10, -6, 34, 7); g.strokeStyle = '#8a6a4a'; g.lineWidth = 0.8; for (let k = 12; k < 44; k += 6) { g.beginPath(); g.moveTo(k, -6); g.lineTo(k, 1); g.stroke(); } } g.fillStyle = '#4a3020'; U.circle(g, 0, 0, 4); g.fill(); g.restore(); }
    for (const c of castles) if (c.towers) for (const [x, y] of [...c.towers, c.keep]) { const w = Math.sin(t * 5 + x) * 3; g.fillStyle = c.flag; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 3 + w, x + 16, y - 1 + w * 0.6); g.lineTo(x + 15, y + 6 + w * 0.6); g.quadraticCurveTo(x + 8, y + 4 + w, x, y + 6); g.fill(); g.fillStyle = '#e8c547'; U.circle(g, x + 7, y + 3 + w * 0.5, 1.6); g.fill(); g.fillStyle = '#3a2a1a'; U.circle(g, x, y + 3, 1.4); g.fill(); }
    for (const fl of townFlags) { const w = Math.sin(t * 5 + fl.x) * 3, x = fl.x, y = fl.y; g.fillStyle = fl.c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 3 + w, x + 16, y - 1 + w * 0.6); g.lineTo(x + 15, y + 6 + w * 0.6); g.quadraticCurveTo(x + 8, y + 4 + w, x, y + 6); g.fill(); g.fillStyle = '#3a2a1a'; U.circle(g, x, y + 3, 1.4); g.fill(); }
    for (const fx of squareFx) {
      if (fx.kind === 'fountain') { g.fillStyle = 'rgba(220,245,255,.85)'; for (let q = 0; q < 8; q++) { const a = q / 8 * TAU + t * 0.6, f = ((t * 1.4 + q / 8) % 1), d = 4 + f * (fx.R - 8); U.circle(g, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, 1.6 * (1 - f) + 0.6); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let q = 0; q < 2; q++) { const f = (t * 0.5 + q * 0.5) % 1; U.circle(g, fx.x, fx.y, 8 + f * (fx.R - 12)); g.stroke(); } }
      else { const R = fx.R, cols = ['#c0392b', '#2c6eb8', '#e0a020', '#3f8a3a', '#8a4a9a', '#e07a3a'];
        for (let q = 0; q < 6; q++) { const a = t * 0.9 + q / 6 * TAU + fx.ph, dx = fx.x + Math.cos(a) * R, dy = fx.y + Math.sin(a) * R; g.strokeStyle = cols[q]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(fx.x, fx.y); g.quadraticCurveTo(fx.x + Math.cos(a - 0.3) * R * 0.6, fx.y + Math.sin(a - 0.3) * R * 0.6, dx, dy); g.stroke();
          g.save(); g.translate(dx, dy); g.rotate(a + Math.PI / 2); g.fillStyle = 'rgba(30,40,20,.3)'; U.circle(g, 2, 3, 3.6); g.fill(); g.fillStyle = cols[(q + 2) % 6]; U.ellipse(g, 0, 0, 3.4, 4.4); g.fill(); g.fillStyle = '#e8c09a'; U.circle(g, 0, 0, 2.3); g.fill(); g.fillStyle = q % 2 ? '#5a3a22' : '#e8c547'; U.circle(g, -0.4, 0, 1.8); g.fill(); g.restore(); }
        g.fillStyle = 'rgba(30,40,20,.35)'; U.circle(g, fx.x + 5, fx.y + 7, 4); g.fill(); g.fillStyle = '#8a5a30'; U.circle(g, fx.x, fx.y, 3.6); g.fill(); g.fillStyle = '#e8c547'; U.circle(g, fx.x, fx.y, 1.8); g.fill(); g.fillStyle = '#7bd36b'; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; U.circle(g, fx.x + Math.cos(a) * 4.5, fx.y + Math.sin(a) * 4.5, 1.6); g.fill(); } }
    }
    for (const p of squareFolk) { const turn = Math.sin(t * 0.4 + p.ph) * 0.8; drawPerson(g, { kind: 'walker', x: p.x, y: p.y + Math.sin(t * 3 + p.ph) * 0.4, a: p.a + turn, ph: 0, c: p.c }); }
    for (const gl of glads) {
      const a = t * 0.9 + gl.ph, lunge = Math.max(0, Math.sin(t * 3.1 + gl.ph)) ** 6;
      for (const sd of [1, -1]) {
        const r = 13 - lunge * 6, x = gl.x + Math.cos(a) * r * sd, y = gl.y + Math.sin(a) * r * 0.6 * sd, face = a + (sd > 0 ? Math.PI : 0);
        g.save(); g.translate(x, y); g.rotate(face); g.fillStyle = 'rgba(30,40,20,.3)'; U.ellipse(g, 2, 3, 6, 5); g.fill();
        g.fillStyle = sd > 0 ? '#a8343a' : '#2c4a9a'; U.circle(g, 0, 0, 5); g.fill(); g.fillStyle = '#c9c9c9'; U.circle(g, 1, 0, 3.2); g.fill(); g.fillStyle = sd > 0 ? '#e8c547' : '#c0392b'; g.fillRect(0, -0.8, 4, 1.6);
        g.strokeStyle = '#8a6a3a'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 7, -1.2, -0.2); g.stroke();
        g.strokeStyle = '#e6e6e6'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(2, 4); g.lineTo(9 + lunge * 4, 5 + Math.sin(t * 9 + gl.ph) * 2); g.stroke(); g.restore();
      }
      if (lunge > 0.9) { g.fillStyle = '#fff6b0'; for (let k = 0; k < 4; k++) { const sa = k * TAU / 4 + t * 7; g.fillRect(gl.x + Math.cos(sa) * 4 - 1, gl.y + Math.sin(sa) * 4 - 1, 2, 2); } }
    }
    for (const c of cows) drawCow(g, c);
    for (const p of pigs) drawPig(g, p);
    for (const c of chickens) drawChicken(g, c);
    for (const s of sheep) { g.save(); g.translate(s.x, s.y); g.rotate(s.wa || 0); g.fillStyle = 'rgba(30,40,20,.3)'; U.ellipse(g, 3, 4, 9, 6); g.fill(); g.fillStyle = '#f4f2ea'; U.blob(g, 0, 0, 7, 77, 0.2, 10); g.fill(); g.fillStyle = '#2a2420'; U.ellipse(g, 7, 0, 3.4, 2.6); g.fill(); g.restore(); }
    for (const d of dogs) if (!d.street || d.follow) drawDog(g, d);
    for (const f of folk) if (f.road || f.x > -50) drawPerson(g, f);
    for (const f of fires) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, f.x, f.y, 34, 'rgba(255,120,30,A)', 0.7 + Math.sin(t * 14) * 0.15); g.restore(); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#ffcf3a' : '#ff6a1a'; U.circle(g, f.x + Math.sin(t * 9 + i * 2) * 8, f.y + Math.cos(t * 7 + i) * 5, 4 + Math.sin(t * 12 + i) * 1.5); g.fill(); } }
    for (const s of smoke) { g.fillStyle = s.dark ? `rgba(60,55,55,${0.45 * (1 - s.t / 3)})` : `rgba(230,230,225,${0.45 * (1 - s.t / 3)})`; U.circle(g, s.x, s.y, s.s + s.t * 4); g.fill(); }
    if (birds) for (let i = 0; i < 6; i++) { const x = birds.x - (i % 3) * 18 - Math.floor(i / 3) * 10, y = birds.y + ((i % 3) - 1) * 14 + Math.floor(i / 3) * 18, fl = Math.sin(t * 9 + i) * 3; g.strokeStyle = '#2a2a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 5, y - fl); g.lineTo(x, y); g.lineTo(x - 5, y + fl + 0.1); g.stroke(); }
    if (dragon) { const d = dragon, fl = Math.sin(t * 7) * 0.35;
      for (const [ox, oy, col, sc] of [[60, 80, 'rgba(20,30,10,.3)', 1], [0, 0, '#7a1f24', 1.15]]) { g.save(); g.translate(d.x + ox, d.y + oy); g.rotate(d.a); g.scale(sc, sc); g.fillStyle = col; g.beginPath(); g.moveTo(40, 0); g.lineTo(26, -6); g.lineTo(-24, -5); g.quadraticCurveTo(-50, -2, -70, 6); g.quadraticCurveTo(-48, 4, -24, 5); g.lineTo(26, 6); g.closePath(); g.fill(); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(10, sd * 4); g.lineTo(-6, sd * (56 + fl * 20 * sd)); g.lineTo(-14, sd * 40); g.lineTo(-22, sd * (50 + fl * 10 * sd)); g.lineTo(-20, sd * 5); g.closePath(); g.fill(); } if (sc > 1) { g.fillStyle = '#ffcf3a'; U.circle(g, 34, -3, 1.6); g.fill(); U.circle(g, 34, 3, 1.6); g.fill(); g.fillStyle = '#a8343a'; g.fillRect(-20, -1, 40, 2); } g.restore(); }
      if (Math.abs(d.t / d.dur - 0.45) < 0.08) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const f = i / 8; U.glow(g, U.lerp(d.x + Math.cos(d.a) * 44, d.tx, f), U.lerp(d.y + Math.sin(d.a) * 44, d.ty, f), 14 + f * 18, 'rgba(255,140,40,A)', 0.8); } g.restore(); } }
    if (glads.length) { arenaCheer -= E.dt; if (arenaCheer < 0) { arenaCheer = U.rand(16, 34); const gl = U.pick(glads); if (quipCool < 0) { E.say(gl.x, gl.y - 40, U.pick(['my money is on the blue one', 'thumbs up! no, sideways. we are a democracy.', 'is this violence or interpretive dance?', 'five copper on the one with the helmet']), 2.4); quipCool = 6; } } }
    for (const c of clouds) { g.fillStyle = 'rgba(20,40,30,.09)'; for (const [dx, dy, r] of [[0, 0, 90], [70, 20, 70], [-70, 15, 65], [20, -35, 60]]) { U.circle(g, c.x + dx * c.s, c.y + dy * c.s, r * c.s); g.fill(); } }
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; g.translate(m.x, m.y); g.fillStyle = 'rgba(30,40,20,.3)'; U.circle(g, 4, 6, 4); g.fill(); g.strokeStyle = '#5a3a22'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -36); g.stroke(); const w = Math.sin(t * 5) * 3; g.fillStyle = '#2c4a9a'; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(12, -38 + w, 26, -34 + w); g.lineTo(26, -16 + w); g.quadraticCurveTo(12, -20 + w, 0, -18); g.fill(); g.fillStyle = '#e8c547'; U.circle(g, 0, -37, 2.5); g.fill(); g.restore(); }
  }
  function click(x, y) { if (dragon) return; let best = null, bd = 1e9; for (const q of houses) { const d = U.dist(q.x, q.y, x, y); if (d < bd) { bd = d; best = q; } } startDragon(best && bd < 200 ? best.x : x, best && bd < 200 ? best.y : y); }
  return { dbg: () => ({ houses, yards, fields, castles, dogs, cows, pigs, towns, glads, summon(k) { if (k === 'dragon') dragT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

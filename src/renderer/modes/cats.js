'use strict';
// CAT LASER - a warm living room. Every icon GROUP sits in one round plush donut cat bed. Your cursor is a laser pointer. Cats have zero impulse control, bat yarn around,
// and nap on the nearest free cushion when you stop moving.
Modes.cats = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.1 + 18;
  let beds = [], mice = [], holes = [], mouseT = 10, nav = null, navBuilt = false;
  let vac = null, bg = null, bgKey = '', cats = [], yarns = [], zs = [], sparks = [], spots = [], idle = 0, quipCool = 4, dotT = 0;
  const FUR = [
    { n: 'orange', c: '#ff9a3c', c2: '#d9701a', eye: '#4cd964', stripe: true }, { n: 'black', c: '#2c2c3a', c2: '#15151f', eye: '#ffe14d' },
    { n: 'white', c: '#fdfdfd', c2: '#d9dee8', eye: '#4aa8ff' }, { n: 'gray', c: '#9aa6b8', c2: '#66738a', eye: '#ffd23f', stripe: true },
    { n: 'calico', c: '#fff6e8', c2: '#ff8a1f', eye: '#58e06b', patch: '#2b2b34' }
  ];
  const FAB = [['#ff6fa3', '#d94882'], ['#5ac8fa', '#2a9bd1'], ['#b57bff', '#8450d6'], ['#3ddc97', '#1fae75'], ['#ffb347', '#d98a1c']];

  function makeBg() {
    bgKey = E.w + 'x' + E.h;
    bg = U.cache(E.w, E.h, (g, w, h) => {
      const r = U.rng(9), pw = 56;
      for (let x = 0; x < w; x += pw) { g.fillStyle = `hsl(${28 + r() * 6},${60 + r() * 10}%,${52 + r() * 8}%)`; g.fillRect(x, 0, pw, h); g.fillStyle = 'rgba(80,35,10,.35)'; g.fillRect(x, 0, 2, h); for (let y = (r() * 300) | 0; y < h; y += 220 + r() * 260) g.fillRect(x, y, pw, 2); }
      for (let i = 0; i < w * h / 4000; i++) { g.strokeStyle = 'rgba(110,55,20,.16)'; g.lineWidth = 1; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 20 + r() * 40); g.stroke(); }
      const cx = w * 0.5, cy = h * 0.55, rx = w * 0.3, ry = h * 0.3; g.save(); g.translate(cx, cy); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(6, 8, rx, ry, 0, 0, TAU); g.fill();
      ['#b5838d', '#e5989b', '#ffb4a2', '#ffcdb2', '#e5989b', '#b5838d', '#6d6875'].forEach((c, i, a) => { g.fillStyle = c; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(0, 0, rx * (1 - i / a.length * 0.9), rx * (1 - i / a.length * 0.9) * 0.62, 0, 0, TAU); g.fill(); g.globalAlpha = 0.25; g.setLineDash([3, 4]); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.setLineDash([]); }); g.globalAlpha = 1; g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = w * (0.1 + i * 0.35), y = h * 0.1; g.fillStyle = 'rgba(255,230,140,.18)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 170, y); g.lineTo(x + 330, y + 250); g.lineTo(x + 140, y + 250); g.closePath(); g.fill(); } g.restore();
    });
  }
  function init() {
    makeBg();
    cats = FUR.map((f, i) => ({ f, x: E.w * (0.15 + i * 0.17), y: (E.h - (E.safeBottom || 0)) * (0.3 + (i % 2) * 0.35), path: null, a: Math.random() * TAU, vx: 0, vy: 0, state: 'walk', t: 0, ph: Math.random() * 6, spot: null, tx: Math.random() * E.w, ty: Math.random() * E.h, pounce: 0, sleepZ: 0, tail: Math.random() * 6 }));
    vac = { x: E.w * 0.7, y: (E.h - (E.safeBottom || 0)) * 0.8, a: 2.4, rider: { f: { c: '#c9c9d1', c2: '#8f8f9c', eye: '#9be564', stripe: true }, state: 'sleep', x: 0, y: 0, a: 0, vx: 0, vy: 0, ph: 1, pounce: 0, tail: 0 }, turn: 0, said: 6 };
    holes = []; nav = null; mice = []; navBuilt = false;
    yarns = [['#ff4d6d', '#ffd1dc'], ['#3a86ff', '#cfe3ff'], ['#2ec4b6', '#c8fff6']].map((c, i) => ({ x: E.w * (0.25 + i * 0.25), y: (E.h - (E.safeBottom || 0)) * 0.85, vx: 0, vy: 0, r: 13, c1: c[0], c2: c[1], trail: [], rot: 0 }));
  }
  init();

  // ------------------------------------------------------------ terrain: ROUND plush cat beds (one per icon group)
  function build(g, icons, H) {
    beds = U.ovalGroups(icons, 135, 30).map((o) => ({ ...o, R: Math.max(o.rx, o.ry) })); spots = [];
    for (const b of beds) {
      const fab = FAB[b.seed % FAB.length], R = b.R * U.outCubic(U.clamp(b.grow, 0, 1)); if (R < 4) continue;
      const cx = b.cx, cy = b.cy, rim = Math.min(34, R * 0.2), sx = b.rx / b.R, sy = b.ry / b.R;
      // contact shadow on the floor
      H.layer(0.38, (t) => { t.fillStyle = '#2a0e00'; U.ellipse(t, cx + 7, cy + 11, b.rx * 1.02 * R / b.R, b.ry * 1.02 * R / b.R); t.fill(); }, 8);
      g.save(); g.translate(cx, cy); g.scale(sx, sy); g.translate(-cx, -cy);
      // bolster (the round rim) with light from the top-left
      let gr = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.2, cx, cy, R);
      gr.addColorStop(0, fab[0]); gr.addColorStop(0.75, fab[0]); gr.addColorStop(1, fab[1]);
      g.fillStyle = gr; U.circle(g, cx, cy, R); g.fill();
      // plush fuzz on the rim
      const r = U.rng(b.seed); g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < R * 1.5; i++) { const a = r() * U.TAU, d = R - rim * (0.2 + r() * 0.7); U.circle(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1 + r() * 2); g.fill(); }
      // rim highlight (top-left) and stitching
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = rim * 0.35; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R - rim * 0.5, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
      g.setLineDash([5, 6]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; U.circle(g, cx, cy, R - rim * 0.15); g.stroke(); g.setLineDash([]);
      // inner cushion, sunk below the rim (shadow inside on the top-left, lit bottom-right)
      const Ri = R - rim;
      gr = g.createRadialGradient(cx + Ri * 0.25, cy + Ri * 0.3, Ri * 0.1, cx, cy, Ri);
      gr.addColorStop(0, '#9c8577'); gr.addColorStop(0.7, '#86705f'); gr.addColorStop(1, '#5e4a3d');
      g.fillStyle = gr; U.circle(g, cx, cy, Ri); g.fill();
      gr = g.createRadialGradient(cx + Ri * 0.12, cy + Ri * 0.12, Ri * 0.75, cx, cy, Ri * 1.02); gr.addColorStop(0, 'rgba(70,30,10,0)'); gr.addColorStop(1, 'rgba(70,30,10,.35)'); g.fillStyle = gr; U.circle(g, cx, cy, Ri); g.fill();
      // a few soft fabric creases
      g.strokeStyle = 'rgba(255,235,215,.12)'; g.lineWidth = 2; for (let i = 0; i < 5 + b.n; i++) { const a = r() * U.TAU, d = Ri * (0.3 + r() * 0.5); g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 12 + r() * 20, a, a + 0.9); g.stroke(); }
      // little paw-print embroidery on the rim
      g.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 4; k++) { const a = b.seed + k * U.TAU / 4, x = cx + Math.cos(a) * (R - rim * 0.55), y = cy + Math.sin(a) * (R - rim * 0.55), s = rim * 0.16; U.circle(g, x, y + s, s * 1.3); g.fill(); for (let q = -1; q <= 1; q++) { U.circle(g, x + q * s * 1.2, y - s * 0.9 - (q ? 0 : s * 0.4), s * 0.55); g.fill(); } }
      g.restore();
      // napping spots: on the cushion, off the icons
      for (let k = 0; k < 16; k++) { const a = r() * U.TAU, d = Ri * (0.35 + r() * 0.5), x = cx + Math.cos(a) * d * sx, y = cy + Math.sin(a) * d * sy; if (U.onIcon(b.icons, x, y, 4)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 72)) continue; spots.push({ x, y, ic: b.icons[0] }); }
    }
  }
  // navigation: icons (+ labels, + a cat's half-width) and the taskbar strip are walls; A* paths around them
  const floorH = () => E.h - (E.safeBottom || 0);
  function buildNav() {
    const live = E.icons.filter((i) => i.grow > 0.3), fh = floorH();
    nav = U.navGrid(E.w, E.h, 20, (x, y) => x < 18 || y < 18 || x > E.w - 18 || y > fh - 22 || U.onIcon(live, x, y, 18));
    for (const c of cats) { c.path = null; if (!navBuilt && !nav.free(c.x, c.y)) [c.x, c.y] = nav.nearestFree(c.x, c.y); }
    for (const mo of mice) mo.path = null;
    navBuilt = true;
    placeHoles();
  }
  // mouse holes gnawed into the floorboards: spread out over the room, as far from each other as possible, never
  // under an icon, a cat bed or the taskbar (deterministic, so they only move when the icons do)
  function placeHoles() {
    const r = U.rng(4242 + Math.round(E.w) * 7 + Math.round(E.h)), fh = floorH(), cand = [];
    for (let k = 0; k < 500; k++) { const x = 80 + r() * (E.w - 160), y = 70 + r() * (fh - 150); if (!nav.free(x, y) || !nav.free(x + 24, y) || !nav.free(x - 24, y) || U.onIcon(E.icons, x, y, 46) || beds.some((b) => U.inOval(b, x, y, 1.18))) continue; cand.push({ x, y }); }
    const n = E.w * E.h > 2.6e6 ? 4 : 3, minD = Math.min(E.w, fh) * 0.3; holes = [];
    if (cand.length) { holes.push(cand.reduce((a, c) => (c.x + c.y < a.x + a.y ? c : a))); // start top-left-ish, then always the farthest
      while (holes.length < n) { let best = null, bd = -1; for (const c of cand) { const d = Math.min(...holes.map((h) => Math.hypot(h.x - c.x, h.y - c.y))); if (d > bd) { bd = d; best = c; } } if (!best || bd < minD) break; holes.push(best); } }
    for (const h of holes) { h.side = 0; h.rot = r() * Math.PI; }
    if (!holes.length) holes = [{ x: 60, y: fh * 0.5, side: 0, rot: 0 }];
  }
  const terrain = U.terrain(E, (g, icons, H) => { build(g, icons, H); buildNav(); });

  function drawCat(g, c) {
    const F = c.f, sleeping = c.state === 'sleep', sp = Math.hypot(c.vx, c.vy), S = 1.55; g.save(); g.translate(c.x, c.y); g.scale(1.28, 1.28); // cats 28% bigger
    const pounce = c.pounce > 0 ? Math.sin(c.pounce * Math.PI) : 0;
    if (pounce > 0) { g.fillStyle = 'rgba(60,20,0,.25)'; U.ellipse(g, 6, 12, 26, 12); g.fill(); g.translate(0, -pounce * 14); g.scale(1 + pounce * 0.2, 1 + pounce * 0.2); } else { g.fillStyle = 'rgba(60,20,0,.25)'; U.ellipse(g, 3, 6, sleeping ? 22 : 28, sleeping ? 18 : 12); g.fill(); }
    g.rotate(c.a); g.scale(S, S);
    if (sleeping) { g.fillStyle = F.c; U.circle(g, 0, 0, 15 + Math.sin(E.time * 2 + c.ph) * 0.6); g.fill(); if (F.stripe) { g.strokeStyle = F.c2; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(0, 0, 13, i * 0.5 - 0.2, i * 0.5 + 0.2); g.stroke(); } }
      g.strokeStyle = F.c; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 13, 1.2, 4.0); g.stroke(); g.fillStyle = F.c; U.circle(g, 8, 6, 7.5); g.fill(); g.beginPath(); g.moveTo(4, 1); g.lineTo(5, -4); g.lineTo(9, 0); g.moveTo(12, 3); g.lineTo(14, -2); g.lineTo(15, 4); g.fill();
      g.strokeStyle = '#222'; g.lineWidth = 1.2; g.beginPath(); g.arc(9, 4, 1.6, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(12, 6, 1.6, 0, Math.PI); g.stroke(); g.restore(); return; }
    const wag = Math.sin(c.tail) * (sp > 20 ? 0.5 : 0.25); g.strokeStyle = F.c; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-26, 8 * Math.sin(c.tail), -34, 12 * Math.sin(c.tail + 1) + wag * 20); g.stroke();
    const step = Math.sin(c.ph) * Math.min(1, sp / 60); g.fillStyle = F.c2; for (const [x, y, p] of [[9, -7, 1], [9, 7, -1], [-9, -7, -1], [-9, 7, 1]]) { U.ellipse(g, x + step * p * 5, y, 4, 2.8); g.fill(); }
    g.fillStyle = F.c; U.ellipse(g, 0, 0, 16 * (1 + pounce * 0.2), 9.5); g.fill();
    if (F.stripe) { g.save(); U.ellipse(g, 0, 0, 16, 9.5); g.clip(); g.strokeStyle = F.c2; g.lineWidth = 2.2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 4.5, -10); g.lineTo(i * 4.5 + 1, 10); g.stroke(); } g.restore(); }
    if (F.patch) { g.save(); U.ellipse(g, 0, 0, 16, 9.5); g.clip(); g.fillStyle = F.c2; U.circle(g, -4, -4, 6); g.fill(); g.fillStyle = F.patch; U.circle(g, 5, 5, 5.5); g.fill(); g.restore(); }
    g.fillStyle = F.c; U.circle(g, 17, 0, 8); g.fill(); g.beginPath(); g.moveTo(15, -5); g.lineTo(13, -12); g.lineTo(20, -7); g.moveTo(15, 5); g.lineTo(13, 12); g.lineTo(20, 7); g.fill();
    g.fillStyle = '#ffb3c1'; g.beginPath(); g.moveTo(15.5, -6); g.lineTo(14.5, -10); g.lineTo(18, -7); g.moveTo(15.5, 6); g.lineTo(14.5, 10); g.lineTo(18, 7); g.fill();
    if (F.patch) { g.fillStyle = F.c2; g.beginPath(); g.arc(17, -3, 5, -1.5, 1.5); g.fill(); }
    const wide = c.state === 'chase' || c.state === 'hunt' || pounce > 0 ? 2.4 : 1.8; g.fillStyle = F.eye; U.ellipse(g, 20, -3.2, wide, 2.4); g.fill(); U.ellipse(g, 20, 3.2, wide, 2.4); g.fill(); g.fillStyle = '#000'; U.ellipse(g, 20.5, -3.2, wide * 0.55, 2); g.fill(); U.ellipse(g, 20.5, 3.2, wide * 0.55, 2); g.fill();
    g.fillStyle = '#ff7aa2'; U.circle(g, 24.5, 0, 1.4); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.7; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(23, sd * 1.5); g.lineTo(28, sd * 5); g.moveTo(23, sd * 1.5); g.lineTo(28.5, sd * 1.5); g.stroke(); }
    g.restore();
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt;
    const active = m.power > 0.5 && Math.hypot(m.vx, m.vy) > 25; idle = active ? 0 : idle + dt; const laser = m.power > 0.3 && idle < 7;
    dotT -= dt; if (laser && dotT < 0) { sparks.push({ x: m.x, y: m.y, t: 0 }); dotT = 0.05; } for (let i = sparks.length - 1; i >= 0; i--) { sparks[i].t += dt; if (sparks[i].t > 0.35) sparks.splice(i, 1); }
    if (!nav) buildNav();
    // mouse holes in the skirting (screen edges), never behind an icon or the taskbar
    if (!holes.length && nav) placeHoles();
    const sep = (c, list, R) => { let sx = 0, sy = 0; for (const o of list) { if (o === c) continue; const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy); if (d < R && d > 0.01) { const k = 1 - d / R; sx += dx / d * k; sy += dy / d * k; } } return [sx, sy]; };
    // steer a walker along an A* path to (tx, ty): arrive gently, keep apart from the others, never step onto an icon.
    // Returns the distance to the goal (+999 while not yet on the last leg).
    const steer = (c, tx, ty, top, accel, others, sepR) => {
      c.repath = (c.repath || 0) - dt;
      if (!c.path || c.repath < 0 || Math.hypot(tx - c.gx, ty - c.gy) > 40) { c.path = nav.path(c.x, c.y, tx, ty); c.pi = 0; c.gx = tx; c.gy = ty; c.repath = 0.6; }
      while (c.pi < c.path.length - 1 && Math.hypot(c.path[c.pi][0] - c.x, c.path[c.pi][1] - c.y) < 22) c.pi++;
      const [wx, wy] = c.path[c.pi], dx = wx - c.x, dy = wy - c.y, d = Math.hypot(dx, dy) || 1, last = c.pi === c.path.length - 1;
      const sp = last ? Math.min(top, d * 3) : top; let vx = dx / d * sp, vy = dy / d * sp;
      if (others) { const [sx, sy] = sep(c, others, sepR); vx += sx * top * 1.4; vy += sy * top * 1.4; }
      // stall guard: no progress for a while (someone napping in the way) -> sidestep for a moment
      const gd = Math.hypot(tx - c.x, ty - c.y); if (c.best == null || gd < c.best - 8 || Math.hypot(tx - c.gx, ty - c.gy) > 1) { c.best = gd; c.stall = 0; } else c.stall += dt;
      if (c.stall > 1.2 && gd > 30) { c.side = c.side || (Math.random() < 0.5 ? -1 : 1); vx += -dy / d * top * c.side; vy += dx / d * top * c.side; if (c.stall > 2.2) { c.stall = 0; c.best = gd; c.side = 0; c.path = null; } }
      const k = Math.min(1, accel * dt); c.vx += (vx - c.vx) * k; c.vy += (vy - c.vy) * k;
      const v = Math.hypot(c.vx, c.vy); if (v > top * 1.15) { c.vx *= top * 1.15 / v; c.vy *= top * 1.15 / v; }
      const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt; // slide along walls instead of walking into an icon
      if (nav.free(nx, ny) || !nav.free(c.x, c.y)) { c.x = nx; c.y = ny; } else if (nav.free(nx, c.y)) { c.x = nx; c.vy *= 0.5; } else if (nav.free(c.x, ny)) { c.y = ny; c.vx *= 0.5; }
      else { const v2 = Math.max(30, Math.hypot(c.vx, c.vy)), px = c.x + dx / d * v2 * dt, py = c.y + dy / d * v2 * dt; // pushed into a corner: follow the bare path line,
        if (nav.free(px, py)) { c.x = px; c.y = py; c.vx = dx / d * v2; c.vy = dy / d * v2; }
        else { const cc = nav.cell, mx = (Math.floor(c.x / cc) + 0.5) * cc, my = (Math.floor(c.y / cc) + 0.5) * cc; c.x += (mx - c.x) * Math.min(1, dt * 8); c.y += (my - c.y) * Math.min(1, dt * 8); c.vx *= 0.3; c.vy *= 0.3; c.path = null; } } // else re-centre on its own free cell
      c.x = U.clamp(c.x, 4, W - 4); c.y = U.clamp(c.y, 4, floorH() - 4);
      return Math.hypot(tx - c.x, ty - c.y) + (last ? 0 : 999);
    };
    // mice: one (sometimes two) pops out of a hole. A mouse is FASTER than any cat; cats only get close by cornering it.
    mouseT -= dt; if (mouseT < 0 && !mice.length && holes.length) { mouseT = U.rand(22, 40); const h0 = U.pick(holes); for (let k = 0; k < (Math.random() < 0.3 ? 2 : 1); k++) { const [wx, wy] = nav.randomFree(); mice.push({ x: h0.x, y: h0.y + k * 6, vx: 0, vy: 0, a: Math.atan2(wy - h0.y, wx - h0.x), home: null, life: U.rand(10, 16), t: 0, wx, wy, ph: Math.random() * 6, said: false, path: null }); }
      if (quipCool < 0) { E.say(h0.x, h0.y - 16, U.pick(['I am just popping out for a little cheese.', 'Nobody tell the cats I am here, okay?', 'I pay no rent and I fear no cat.']), 2.6); quipCool = 4; } }
    const awake = cats;
    for (let i = mice.length - 1; i >= 0; i--) { const mo = mice[i]; mo.t += dt; mo.ph += dt * 30;
      let near = null, nd = 1e9; for (const c of cats) if (c.state === 'hunt') { const d = U.dist(c.x, c.y, mo.x, mo.y); if (d < nd) { nd = d; near = c; } }
      const scared = near && nd < 190;
      // run for the hole that is close to the mouse but far from the cat
      if ((scared || mo.t > mo.life) && !mo.home) { let best = null, bs = 1e9; for (const h of holes) { const sc = U.dist(mo.x, mo.y, h.x, h.y) - (near ? U.dist(near.x, near.y, h.x, h.y) * 0.9 : 0); if (sc < bs) { bs = sc; best = h; } } mo.home = best; mo.path = null; }
      if (!mo.home && U.dist(mo.x, mo.y, mo.wx, mo.wy) < 30) [mo.wx, mo.wy] = nav.randomFree();
      const tx = mo.home ? mo.home.x + mo.home.side * 12 : mo.wx, ty = mo.home ? mo.home.y : mo.wy;
      steer(mo, tx, ty, scared ? 330 : 150, scared ? 14 : 6, null, 0);
      if (Math.hypot(mo.vx, mo.vy) > 5) mo.a = U.turn(mo.a, Math.atan2(mo.vy, mo.vx), 14 * dt);
      if (scared && !mo.said && quipCool < 0 && Math.random() < dt * 2) { mo.said = true; E.say(mo.x, mo.y - 18, U.pick(['Not today, whiskers!', 'Apparently today is cardio day.', 'I have a family! I do not, but still!', 'You will never catch me, fuzzball.']), 2.2); quipCool = 4; }
      if (mo.home && (U.dist(mo.x, mo.y, mo.home.x + mo.home.side * 12, mo.home.y) < 36 || (mo.path && mo.pi === mo.path.length - 1 && U.dist(mo.x, mo.y, mo.path[mo.pi][0], mo.path[mo.pi][1]) < 12))) { mice.splice(i, 1); const c = near || cats.find((q) => q.state === 'hunt'); if (c && quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['I let it go. On purpose, obviously.', 'Next time, mouse. Next time.', 'I was not even trying, for the record.']), 2.6); quipCool = 4; } } }
    for (const c of cats) {
      if (!laser) { if (mice.length && c.state !== 'hunt' && (c.state !== 'sleep' || Math.random() < dt * 0.35)) { if (c.state === 'sleep' && quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['Wait... do I smell a mouse?', 'My ancestors are calling me to the hunt.', 'Nap cancelled. We are hunting now.']), 2.2); quipCool = 3; } c.state = 'hunt'; c.spot = null; c.path = null; } else if (!mice.length && c.state === 'hunt') { c.state = 'walk'; c.t = 0; [c.tx, c.ty] = nav.randomFree(); } }
      else if (c.state === 'hunt' && quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['Mouse? What mouse? THE DOT!', 'Priorities: dot first, mouse later.', 'The red dot outranks every mouse.']), 2.2); quipCool = 3; }
      c.t += dt; c.tail += dt * (c.state === 'chase' || c.state === 'hunt' ? 12 : 3); c.pounce = Math.max(0, c.pounce - dt * 2.2); c.pcd = (c.pcd || 0) - dt;
      if (laser) { if (c.state === 'sleep') { c.spot = null; if (quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['Wait. WHAT was that?', 'Zoomies engaged. The furniture is in danger.', 'The dot has returned!']), 2); quipCool = 3; } } if (c.state !== 'chase') c.path = null; c.state = 'chase'; }
      else if (c.state === 'chase') { c.state = 'walk'; c.t = 0; [c.tx, c.ty] = nav.randomFree(); }
      const idx = cats.indexOf(c);
      if (c.state === 'hunt') {
        let tgt = mice[0]; for (const mo of mice) if (U.dist(mo.x, mo.y, c.x, c.y) < U.dist(tgt.x, tgt.y, c.x, c.y)) tgt = mo; if (!tgt) { c.state = 'walk'; continue; }
        // aim a little ahead of the mouse, each cat from its own side, so they fan out instead of queueing
        const lead = Math.min(0.5, U.dist(c.x, c.y, tgt.x, tgt.y) / 400), fan = (idx - 2) * 26;
        steer(c, tgt.x + tgt.vx * lead + fan, tgt.y + tgt.vy * lead - fan * 0.5, c.pounce > 0 ? 300 : 215, 7, awake, 70);
        if (U.dist(c.x, c.y, tgt.x, tgt.y) < 80 && c.pcd < 0) { c.pounce = 1; c.pcd = 1.6; }
      } else if (c.state === 'chase') {
        const fan = (idx - 2) * 18;
        const d = steer(c, m.x + fan, m.y + Math.abs(fan) * 0.4, 340, 9, awake, 66);
        if (d < 60 && c.pcd < 0 && Math.random() < dt * 5) { c.pounce = 1; c.pcd = 1.2; if (quipCool < 0 && Math.random() < 0.4) { E.say(c.x, c.y - 10, U.pick(['Got it! I had it. Where did it go?', 'The dot is a lie and I will chase it forever.', 'I regret nothing. Except the vase.']), 2.4); quipCool = 3.5; } }
      } else if (c.state === 'walk') {
        if (c.tx == null || !nav.free(c.tx, c.ty)) [c.tx, c.ty] = nav.randomFree();
        const d = steer(c, c.tx, c.ty, 85, 4, awake, 70);
        if (d < 24 || c.t > 10) { c.t = 0; const free = spots.filter((sp) => nav.free(sp.x, sp.y) && !cats.some((o) => o !== c && o.spot === sp)); if (free.length && idle > 3 && Math.random() < 0.7) { c.spot = U.pick(free); c.state = 'tobed'; c.path = null; } else { const y = yarns.find((q) => U.dist(q.x, q.y, c.x, c.y) < 260 && nav.free(q.x, q.y)); if (y && Math.random() < 0.4) { c.tx = y.x; c.ty = y.y; } else [c.tx, c.ty] = nav.randomFree(); } }
      } else if (c.state === 'tobed') {
        if (!c.spot || (c.spot.ic && c.spot.ic.dying)) { c.state = 'walk'; continue; }
        const d = steer(c, c.spot.x, c.spot.y, 110, 5, awake, 60);
        if (d < 14) { c.state = 'sleep'; c.t = 0; c.vx = c.vy = 0; if (quipCool < 0 && Math.random() < 0.5) { E.say(c.x, c.y - 10, U.pick(['If it fits, I sits. It did not fit. I sat anyway.', 'Fourteen hours of sleep. Productive day.', 'This bed is mine now. You may visit.']), 2.8); quipCool = 5; } }
      } else if (c.state === 'sleep') {
        if (c.spot && c.spot.ic && c.spot.ic.dying) { c.state = 'walk'; continue; }
        if (c.spot) { c.x += (c.spot.x - c.x) * dt * 4; c.y += (c.spot.y - c.y) * dt * 4; }
        c.sleepZ -= dt; if (c.sleepZ < 0) { c.sleepZ = 1.2; zs.push({ x: c.x + 18, y: c.y - 24, t: 0 }); } c.vx = c.vy = 0;
      }
      if (c.state !== 'sleep') {
        const sp = Math.hypot(c.vx, c.vy); if (sp > 8) c.a = U.turn(c.a, Math.atan2(c.vy, c.vx), 8 * dt); c.ph += dt * Math.min(18, sp * 0.08);
        for (const y of yarns) { const d = U.dist(c.x, c.y, y.x, y.y); if (d < 30) { y.vx += (y.x - c.x) / (d || 1) * 120 + c.vx * 0.7; y.vy += (y.y - c.y) / (d || 1) * 120 + c.vy * 0.7; } }
      }
    }
    // hard rule: two cats never overlap (sleepers don't budge, walkers step aside, only onto free floor)
    for (let it = 0; it < 2; it++) for (let i = 0; i < cats.length; i++) for (let j = i + 1; j < cats.length; j++) {
      const a = cats[i], b = cats[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, MIN = 50; if (d >= MIN) continue;
      const wa = a.state === 'sleep' ? 0 : 1, wb = b.state === 'sleep' ? 0 : 1; if (!wa && !wb) continue;
      const push = (MIN - d) / (wa + wb), ux = dx / d, uy = dy / d;
      if (wa) { const nx = a.x - ux * push * wa, ny = a.y - uy * push * wa; if (nav.free(nx, ny)) { a.x = nx; a.y = ny; } }
      if (wb) { const nx = b.x + ux * push * wb, ny = b.y + uy * push * wb; if (nav.free(nx, ny)) { b.x = nx; b.y = ny; } }
    }
    for (const y of yarns) { { const nx = y.x + y.vx * dt, ny = y.y + y.vy * dt; if (nav && !nav.free(nx, ny) && nav.free(y.x, y.y)) { if (!nav.free(nx, y.y)) y.vx *= -0.6; if (!nav.free(y.x, ny)) y.vy *= -0.6; } else { y.x = nx; y.y = ny; } } y.vx *= 1 - dt * 1.2; y.vy *= 1 - dt * 1.2; y.rot += Math.hypot(y.vx, y.vy) * dt * 0.05; if (y.x < 15 || y.x > W - 15) { y.vx *= -0.7; y.x = U.clamp(y.x, 15, W - 15); } if (y.y < 15 || y.y > floorH() - 20) { y.vy *= -0.7; y.y = U.clamp(y.y, 15, floorH() - 20); } if (Math.hypot(y.vx, y.vy) > 10 || y.trail.length === 0) y.trail.push({ x: y.x, y: y.y }); if (y.trail.length > 70) y.trail.shift(); }
    { const v = vac; v.said -= dt; if (v.turn > 0) { v.turn -= dt; v.a += 2.2 * dt; } else { const nx = v.x + Math.cos(v.a) * 38 * dt, ny = v.y + Math.sin(v.a) * 38 * dt; const hit = nx < 52 || ny < 52 || nx > W - 52 || ny > floorH() - 56 || U.onIcon(E.icons, nx, ny, 50) || beds.some((b) => U.inOval(b, nx, ny, 1) || Math.hypot((nx - b.cx) / (b.rx + 46), (ny - b.cy) / (b.ry + 46)) < 1); if (hit) { v.turn = U.rand(0.6, 1.6); if (v.said < 0 && Math.random() < 0.3) { E.say(v.x, v.y - 30, U.pick(['This is my taxi. Five stars, no tip.', 'Recalculating... the chair is still there.', 'I am the driver now. Deal with it.']), 2); v.said = 10; } } else { v.x = nx; v.y = ny; } } }
    for (let i = zs.length - 1; i >= 0; i--) { zs[i].t += dt; zs[i].y -= 14 * dt; zs[i].x += Math.sin(zs[i].t * 3) * 6 * dt; if (zs[i].t > 2.4) zs.splice(i, 1); }
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    for (const y of yarns) { g.strokeStyle = y.c1; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.75; g.beginPath(); y.trail.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.globalAlpha = 1; }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const y of yarns) { g.fillStyle = 'rgba(60,20,0,.25)'; U.circle(g, y.x + 3, y.y + 5, y.r); g.fill(); g.fillStyle = y.c1; U.circle(g, y.x, y.y, y.r); g.fill(); g.strokeStyle = y.c2; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(y.x, y.y, y.r * (0.4 + i * 0.15), y.rot + i, y.rot + i + 2.2); g.stroke(); } }
    // robot vacuum: white disc with a dark front bumper, spinning side brushes, a lidar turret and a pulsing status
    // light; the grey tabby rides it like a throne
    { const v = vac, R = 44; g.save(); g.translate(v.x, v.y); g.fillStyle = 'rgba(40,15,0,.3)'; U.circle(g, 6, 8, R + 2); g.fill(); g.rotate(v.a);
      for (const sd of [-1, 1]) { g.save(); g.translate(R * 0.66, sd * R * 0.6); g.rotate(t * 16 * sd); g.strokeStyle = 'rgba(70,70,82,.85)'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.rotate(TAU / 3); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, 3, 16, 0); g.stroke(); } g.fillStyle = '#2b2f38'; U.circle(g, 0, 0, 3); g.fill(); g.restore(); }
      const bd = g.createRadialGradient(-R * 0.35, -R * 0.4, 4, 0, 0, R); bd.addColorStop(0, '#ffffff'); bd.addColorStop(0.7, '#e3e7ee'); bd.addColorStop(1, '#a9b1bf'); g.fillStyle = bd; U.circle(g, 0, 0, R); g.fill();
      g.strokeStyle = '#353a46'; g.lineWidth = 7; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, R - 3.5, -1.2, 1.2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, R - 1, -1.2, 1.2); g.stroke();
      g.strokeStyle = 'rgba(110,120,140,.55)'; g.lineWidth = 1.2; U.circle(g, 0, 0, R - 11); g.stroke();
      g.save(); g.globalAlpha = 0.6 + Math.sin(t * 3) * 0.35; g.strokeStyle = '#3fe0ff'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, R - 15, -0.45, 0.45); g.stroke(); g.restore();
      g.fillStyle = '#2b2f38'; U.circle(g, -R * 0.55, 0, 10); g.fill(); g.strokeStyle = '#59606e'; g.lineWidth = 2; U.circle(g, -R * 0.55, 0, 7); g.stroke(); g.fillStyle = '#ff5a5a'; U.circle(g, -R * 0.55 + Math.cos(t * 9) * 5, Math.sin(t * 9) * 5, 1.4); g.fill();
      g.restore(); v.rider.x = v.x; v.rider.y = v.y; v.rider.a = v.a; drawCat(g, v.rider); }
    for (const h0 of holes) { g.save(); g.translate(h0.x, h0.y); g.rotate(h0.rot || 0); g.fillStyle = 'rgba(70,30,5,.35)'; U.ellipse(g, 2, 3, 24, 17); g.fill(); g.fillStyle = '#8a5428'; U.blob(g, 0, 0, 20, 7, 0.18, 14); g.fill();
      g.fillStyle = '#120806'; U.blob(g, 0, 1, 14, 11, 0.2, 12); g.fill(); g.fillStyle = 'rgba(255,220,170,.35)'; for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3; g.save(); g.rotate(a); g.fillRect(15, -1, 7, 2); g.restore(); }
      g.fillStyle = '#ffd23f'; U.circle(g, 22, 10, 2.4); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; U.circle(g, 22.6, 10.6, 0.8); g.fill(); g.restore(); }
    for (const mo of mice) { g.save(); g.translate(mo.x, mo.y); g.rotate(mo.a); g.scale(1.8, 1.8); g.fillStyle = 'rgba(60,20,0,.25)'; U.ellipse(g, 2, 3, 9, 5); g.fill();
      g.strokeStyle = '#e8a0a8'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-14, Math.sin(mo.ph * 0.3) * 6, -20, Math.sin(mo.ph * 0.3 + 1) * 4); g.stroke();
      g.fillStyle = '#9a9aa6'; U.ellipse(g, 0, 0, 8, 4.6); g.fill(); U.ellipse(g, 6, 0, 4, 3.2); g.fill(); g.fillStyle = '#f0b8c0'; U.circle(g, 4.5, -3.6, 2.2); g.fill(); U.circle(g, 4.5, 3.6, 2.2); g.fill(); g.fillStyle = '#111'; U.circle(g, 8, -1.4, 0.8); g.fill(); U.circle(g, 8, 1.4, 0.8); g.fill(); U.circle(g, 10, 0, 0.9); g.fill();
      const st = Math.sin(mo.ph) * 1.6; g.fillStyle = '#f0b8c0'; for (const [x, y, p] of [[4, -4, 1], [4, 4, -1], [-4, -4, -1], [-4, 4, 1]]) { U.circle(g, x + st * p, y, 1); g.fill(); } g.restore(); }
    const sorted = cats.slice().sort((a, b) => (a.state === 'sleep' ? 0 : 1) - (b.state === 'sleep' ? 0 : 1)); for (const c of sorted) drawCat(g, c);
    g.font = '700 18px "Segoe UI", sans-serif'; g.textAlign = 'center'; for (const z of zs) { g.globalAlpha = Math.min(1, z.t * 3, (2.4 - z.t) * 2) * 0.9; g.fillStyle = '#fff'; g.strokeStyle = '#4b3a8a'; g.lineWidth = 3; g.strokeText('Z', z.x, z.y); g.fillText('Z', z.x, z.y); } g.globalAlpha = 1;
    if (m.power > 0.05) { for (const s of sparks) { g.globalAlpha = (1 - s.t / 0.35) * 0.5 * m.power; g.fillStyle = '#ff2a2a'; U.circle(g, s.x, s.y, 4 * (1 - s.t / 0.35)); g.fill(); } g.globalAlpha = m.power; U.glow(g, m.x, m.y, 36, 'rgba(255,30,30,A)', 0.8); g.fillStyle = '#ff1f1f'; U.circle(g, m.x, m.y, 6 + Math.sin(t * 40) * 0.8); g.fill(); g.fillStyle = '#fff'; U.circle(g, m.x, m.y, 2.2); g.fill(); g.globalAlpha = 1; }
  }
  function click(x, y) { for (const c of cats) { c.pounce = 1; c.pcd = 1; c.path = null; if (c.state === 'sleep') c.state = 'walk'; c.spot = null; c.tx = x; c.ty = y; c.t = 0; } idle = 0; E.say(x, y, U.pick(['A treat?! No? Then why do you even exist?', 'Pspspsps works on me and I hate that.', 'This is 3 a.m. energy, now in daytime.']), 1.8); }
  return { dbg: () => ({ cats, mice, summon(k) { if (k === 'mouse') mouseT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

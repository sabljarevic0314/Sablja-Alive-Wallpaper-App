'use strict';
// CAT LASER - a warm living room. Every icon GROUP sits in one round plush donut cat bed. Your cursor is a laser pointer. Cats have zero impulse control, bat yarn around,
// and nap on the nearest free cushion when you stop moving.
Modes.cats = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.1 + 18;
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
    cats = FUR.map((f) => ({ f, x: Math.random() * E.w, y: Math.random() * E.h, a: Math.random() * TAU, vx: 0, vy: 0, state: 'walk', t: 0, ph: Math.random() * 6, spot: null, tx: Math.random() * E.w, ty: Math.random() * E.h, pounce: 0, sleepZ: 0, tail: Math.random() * 6 }));
    vac = { x: E.w * 0.7, y: E.h * 0.8, a: 2.4, rider: { f: { c: '#c9c9d1', c2: '#8f8f9c', eye: '#9be564', stripe: true }, state: 'sleep', x: 0, y: 0, a: 0, vx: 0, vy: 0, ph: 1, pounce: 0, tail: 0 }, turn: 0, said: 6 };
    yarns = [['#ff4d6d', '#ffd1dc'], ['#3a86ff', '#cfe3ff'], ['#2ec4b6', '#c8fff6']].map((c) => ({ x: Math.random() * E.w, y: Math.random() * E.h, vx: 0, vy: 0, r: 13, c1: c[0], c2: c[1], trail: [], rot: 0 }));
  }
  init();

  // ------------------------------------------------------------ terrain: ROUND plush cat beds (one per icon group)
  let beds = [];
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
      for (let k = 0; k < 16; k++) { const a = r() * U.TAU, d = Ri * (0.35 + r() * 0.5), x = cx + Math.cos(a) * d * sx, y = cy + Math.sin(a) * d * sy; if (U.onIcon(b.icons, x, y, 4)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 40)) continue; spots.push({ x, y, ic: b.icons[0] }); }
    }
  }
  const terrain = U.terrain(E, build);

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
    const wide = c.state === 'chase' || pounce > 0 ? 2.4 : 1.8; g.fillStyle = F.eye; U.ellipse(g, 20, -3.2, wide, 2.4); g.fill(); U.ellipse(g, 20, 3.2, wide, 2.4); g.fill(); g.fillStyle = '#000'; U.ellipse(g, 20.5, -3.2, wide * 0.55, 2); g.fill(); U.ellipse(g, 20.5, 3.2, wide * 0.55, 2); g.fill();
    g.fillStyle = '#ff7aa2'; U.circle(g, 24.5, 0, 1.4); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.7; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(23, sd * 1.5); g.lineTo(28, sd * 5); g.moveTo(23, sd * 1.5); g.lineTo(28.5, sd * 1.5); g.stroke(); }
    g.restore();
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt;
    const active = m.power > 0.5 && Math.hypot(m.vx, m.vy) > 25; idle = active ? 0 : idle + dt; const laser = m.power > 0.3 && idle < 7;
    dotT -= dt; if (laser && dotT < 0) { sparks.push({ x: m.x, y: m.y, t: 0 }); dotT = 0.05; } for (let i = sparks.length - 1; i >= 0; i--) { sparks[i].t += dt; if (sparks[i].t > 0.35) sparks.splice(i, 1); }
    for (const c of cats) {
      c.t += dt; c.tail += dt * (c.state === 'chase' ? 12 : 3); c.pounce = Math.max(0, c.pounce - dt * 2.2);
      if (laser) { if (c.state === 'sleep') { c.spot = null; if (quipCool < 0) { E.say(c.x, c.y, U.pick(['!!!', 'wait, WHAT?', 'zoomies activated']), 1.8); quipCool = 3; } } c.state = 'chase'; }
      else if (c.state === 'chase') { c.state = 'walk'; c.t = 0; c.tx = c.x; c.ty = c.y; }
      let ax = 0, ay = 0, top = 70;
      if (c.state === 'chase') { const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy) || 1; ax = (dx / d) * 900; ay = (dy / d) * 900; top = 360; c.vx *= 0.985; c.vy *= 0.985;
        if (d < 45 && c.pounce <= 0 && Math.random() < dt * 5) { c.pounce = 1; c.vx += (dx / d) * 120; c.vy += (dy / d) * 120; if (quipCool < 0 && Math.random() < 0.4) { E.say(c.x, c.y, U.pick(['GOT IT', 'MUST. CATCH. DOT.', 'it\'s a lie. nothing there.', 'I regret nothing']), 2); quipCool = 3.5; } }
        c.a = U.turn(c.a, Math.atan2(c.vy + dy * 0.01, c.vx + dx * 0.01), 10 * dt);
      } else if (c.state === 'walk') {
        const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
        if (d < 25 || c.t > 9) { c.t = 0; const free = spots.filter((s) => !cats.some((o) => o !== c && o.spot === s)); if (free.length && idle > 3 && Math.random() < 0.7) { c.spot = U.pick(free); c.tx = c.spot.x; c.ty = c.spot.y; c.state = 'tobed'; } else { c.tx = U.rand(40, W - 40); c.ty = U.rand(40, H - 40); } }
        else { ax = (dx / d) * 160; ay = (dy / d) * 160; c.a = U.turn(c.a, Math.atan2(c.vy, c.vx), 5 * dt); }
        const y = yarns.find((q) => U.dist(q.x, q.y, c.x, c.y) < 140); if (y && Math.random() < dt * 0.4) { c.tx = y.x; c.ty = y.y; }
      } else if (c.state === 'tobed') {
        if (!c.spot || (c.spot.ic && c.spot.ic.dying)) { c.state = 'walk'; continue; }
        const dx = c.spot.x - c.x, dy = c.spot.y - c.y, d = Math.hypot(dx, dy) || 1; ax = (dx / d) * 200; ay = (dy / d) * 200; top = 80; c.a = U.turn(c.a, Math.atan2(dy, dx), 6 * dt);
        if (d < 14) { c.state = 'sleep'; c.t = 0; c.vx = c.vy = 0; if (quipCool < 0 && Math.random() < 0.5) { E.say(c.x, c.y, U.pick(['it\'s mine now', 'if it fits, I sits', 'do not disturb', '14 hours of sleep. a good day.']), 2.6); quipCool = 5; } }
      } else if (c.state === 'sleep') {
        if (c.spot && c.spot.ic && c.spot.ic.dying) { c.state = 'walk'; continue; }
        if (c.spot) { c.x += (c.spot.x - c.x) * dt * 4; c.y += (c.spot.y - c.y) * dt * 4; }
        c.sleepZ -= dt; if (c.sleepZ < 0) { c.sleepZ = 1.2; zs.push({ x: c.x + 18, y: c.y - 24, t: 0 }); } c.vx = c.vy = 0;
      }
      if (c.state !== 'sleep') {
        c.vx += ax * dt; c.vy += ay * dt; const fr = c.state === 'chase' ? 1 : 0.9; c.vx *= fr; c.vy *= fr; const sp = Math.hypot(c.vx, c.vy); if (sp > top) { c.vx *= top / sp; c.vy *= top / sp; }
        c.x = U.clamp(c.x + c.vx * dt, 20, W - 20); c.y = U.clamp(c.y + c.vy * dt, 20, H - 20); c.ph += dt * Math.min(18, sp * 0.08);
        for (const y of yarns) { const d = U.dist(c.x, c.y, y.x, y.y); if (d < 30) { y.vx += (y.x - c.x) / (d || 1) * 120 + c.vx * 0.7; y.vy += (y.y - c.y) / (d || 1) * 120 + c.vy * 0.7; } }
      }
    }
    for (const y of yarns) { y.x += y.vx * dt; y.y += y.vy * dt; y.vx *= 1 - dt * 1.2; y.vy *= 1 - dt * 1.2; y.rot += Math.hypot(y.vx, y.vy) * dt * 0.05; if (y.x < 15 || y.x > W - 15) { y.vx *= -0.7; y.x = U.clamp(y.x, 15, W - 15); } if (y.y < 15 || y.y > H - 15) { y.vy *= -0.7; y.y = U.clamp(y.y, 15, H - 15); } if (Math.hypot(y.vx, y.vy) > 10 || y.trail.length === 0) y.trail.push({ x: y.x, y: y.y }); if (y.trail.length > 70) y.trail.shift(); }
    { const v = vac; v.said -= dt; if (v.turn > 0) { v.turn -= dt; v.a += 2.2 * dt; } else { const nx = v.x + Math.cos(v.a) * 38 * dt, ny = v.y + Math.sin(v.a) * 38 * dt; const hit = nx < 30 || ny < 30 || nx > W - 30 || ny > H - 30 || beds.some((b) => U.inOval(b, nx, ny, 1) || Math.hypot((nx - b.cx) / (b.rx + 26), (ny - b.cy) / (b.ry + 26)) < 1); if (hit) { v.turn = U.rand(0.6, 1.6); if (v.said < 0 && Math.random() < 0.3) { E.say(v.x, v.y - 30, U.pick(['bonk', 'recalculating...', 'this is my Uber', 'he does not pay rent']), 2); v.said = 10; } } else { v.x = nx; v.y = ny; } } }
    for (let i = zs.length - 1; i >= 0; i--) { zs[i].t += dt; zs[i].y -= 14 * dt; zs[i].x += Math.sin(zs[i].t * 3) * 6 * dt; if (zs[i].t > 2.4) zs.splice(i, 1); }
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    for (const y of yarns) { g.strokeStyle = y.c1; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.75; g.beginPath(); y.trail.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.globalAlpha = 1; }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const y of yarns) { g.fillStyle = 'rgba(60,20,0,.25)'; U.circle(g, y.x + 3, y.y + 5, y.r); g.fill(); g.fillStyle = y.c1; U.circle(g, y.x, y.y, y.r); g.fill(); g.strokeStyle = y.c2; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(y.x, y.y, y.r * (0.4 + i * 0.15), y.rot + i, y.rot + i + 2.2); g.stroke(); } }
    { const v = vac; g.save(); g.translate(v.x, v.y); g.scale(1.28, 1.28); g.fillStyle = 'rgba(40,15,0,.3)'; U.circle(g, 4, 6, 27); g.fill(); g.rotate(v.a); g.fillStyle = '#2b2d34'; U.circle(g, 0, 0, 26); g.fill(); g.fillStyle = '#3c3f48'; U.circle(g, 0, 0, 21); g.fill(); g.strokeStyle = '#555a66'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 24, -1.1, 1.1); g.stroke(); g.fillStyle = Math.sin(t * 3) > 0 ? '#3dff9a' : '#1f7a4c'; U.circle(g, 15, 0, 2); g.fill(); g.save(); g.translate(20, 17); g.rotate(t * 12); g.strokeStyle = 'rgba(200,200,210,.7)'; g.lineWidth = 1.4; for (let k = 0; k < 3; k++) { g.rotate(TAU / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(9, 0); g.stroke(); } g.restore(); g.restore(); v.rider.x = v.x; v.rider.y = v.y; v.rider.a = v.a; g.save(); g.translate(0, 0); g.scale(1, 1); drawCat(g, Object.assign(v.rider, {})); g.restore(); }
    const sorted = cats.slice().sort((a, b) => (a.state === 'sleep' ? 0 : 1) - (b.state === 'sleep' ? 0 : 1)); for (const c of sorted) drawCat(g, c);
    g.font = '700 18px "Segoe UI", sans-serif'; g.textAlign = 'center'; for (const z of zs) { g.globalAlpha = Math.min(1, z.t * 3, (2.4 - z.t) * 2) * 0.9; g.fillStyle = '#fff'; g.strokeStyle = '#4b3a8a'; g.lineWidth = 3; g.strokeText('Z', z.x, z.y); g.fillText('Z', z.x, z.y); } g.globalAlpha = 1;
    if (m.power > 0.05) { for (const s of sparks) { g.globalAlpha = (1 - s.t / 0.35) * 0.5 * m.power; g.fillStyle = '#ff2a2a'; U.circle(g, s.x, s.y, 4 * (1 - s.t / 0.35)); g.fill(); } g.globalAlpha = m.power; U.glow(g, m.x, m.y, 36, 'rgba(255,30,30,A)', 0.8); g.fillStyle = '#ff1f1f'; U.circle(g, m.x, m.y, 6 + Math.sin(t * 40) * 0.8); g.fill(); g.fillStyle = '#fff'; U.circle(g, m.x, m.y, 2.2); g.fill(); g.globalAlpha = 1; }
  }
  function click(x, y) { for (const c of cats) { c.pounce = 1; c.state = 'chase'; const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy) || 1; c.vx += (dx / d) * 260; c.vy += (dy / d) * 260; } idle = 0; E.say(x, y, U.pick(['ZOOMIES!', 'TREAT?!', 'pspspsps']), 1.8); }
  return { update, draw, click, resize() { init(); terrain.tick(); } };
};

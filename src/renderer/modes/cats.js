'use strict';
// CAT LASER - a warm living room. Every icon GROUP sits in one round plush donut cat bed. Your cursor is a laser pointer. Cats have zero impulse control, bat yarn around,
// and nap on the nearest free cushion when you stop moving. Big event: the dog gets in - a big happy retriever bounds
// in through the door, the cats puff up and flee to their beds, it sniffs around, bumps the yarn, flops down for a
// nap on the floor and finally trots out again.
Modes.cats = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.1 + 18;
  let beds = [], mice = [], holes = [], mouseT = 10, nav = null, navBuilt = false, dog = null, dogT = 60, dogNav = null;
  let vac = null, bg = null, bgKey = '', cats = [], yarns = [], zs = [], sparks = [], spots = [], props = [], idle = 0, quipCool = 4, dotT = 0;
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
    // a food tray and a water fountain on bare floor: real obstacles, never on icons, beds or the vacuum's path
    props = []; { const fh = floorH(), r2 = U.rng(2026 + Math.round(E.w) * 3 + Math.round(E.h)), cand = [];
      for (let k = 0; k < 260; k++) { const x = 70 + r2() * (E.w - 140), y = 80 + r2() * (fh - 170);
        if (U.onIcon(E.icons, x, y, 62)) continue;
        if (beds.some((b) => U.inOval(b, x, y, 1.28))) continue;
        if (vac && Math.hypot(x - vac.x, y - vac.y) < 170) continue;
        if (props.some((p) => Math.hypot(p.x - x, p.y - y) < 230)) continue;
        cand.push({ x, y }); }
      if (cand.length >= 2) { props.push({ kind: 'food', x: cand[0].x, y: cand[0].y }); props.push({ kind: 'fountain', x: cand[1].x, y: cand[1].y }); }
    }
  }
  // navigation: icons (+ labels, + a cat's half-width) and the taskbar strip are walls; A* paths around them
  const floorH = () => E.h - (E.safeBottom || 0);
  function buildNav() {
    const live = E.icons.filter((i) => i.grow > 0.3), fh = floorH();
    nav = U.navGrid(E.w, E.h, 20, (x, y) => x < 18 || y < 18 || x > E.w - 18 || y > fh - 22 || U.onIcon(live, x, y, 18) || props.some((p) => Math.hypot(x - p.x, y - p.y) < (p.kind === 'fountain' ? 54 : 48)));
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
    const stride = sleeping ? 0 : Math.sin(c.ph * 2) * Math.min(1, sp / 120) * 0.045;
    if (pounce > 0) { g.fillStyle = 'rgba(60,20,0,.25)'; U.ellipse(g, 6, 12, 26, 12); g.fill(); g.translate(0, -pounce * 16); g.scale(1 + pounce * 0.24, 1 + pounce * 0.14); } else { g.fillStyle = 'rgba(60,20,0,.25)'; U.ellipse(g, 3, 6, sleeping ? 22 : 28, sleeping ? 18 : 12); g.fill(); g.scale(1 + stride, 1 - stride); }
    g.rotate(c.a); g.scale(S, S); if (c.puff > 0) { const pf = 1 + 0.22 * Math.min(1, c.puff * 2); g.scale(pf, pf); }
    if (sleeping) { // curled up seen from above: a round loaf bent into a C, head tucked into the curl with the chin on
      // the folded front paws, a hip bump at the back, the tail wrapped round to cover the nose; the flank rises and falls
      const br = Math.sin(E.time * 1.9 + c.ph), tw = Math.sin(E.time * 0.9 + c.ph * 3) > 0.985 ? Math.sin(E.time * 40) : 0, ts = Math.sin(E.time * 0.7 + c.ph) * 0.08;
      g.lineCap = 'round'; g.lineJoin = 'round';
      const loaf = () => { g.beginPath(); g.ellipse(-1, -1, 14.5 + br * 0.5, 12.5 + br * 0.7, -0.15, 0, TAU); };
      // body: fur shaded darker at the edge, lighter along the curved spine
      const bgr = g.createRadialGradient(-4, -5, 2, -1, -1, 16); bgr.addColorStop(0, F.c); bgr.addColorStop(0.75, F.c); bgr.addColorStop(1, F.c2);
      g.fillStyle = bgr; loaf(); g.fill();
      g.save(); loaf(); g.clip();
      if (F.stripe) { g.strokeStyle = F.c2; g.lineWidth = 1.8; for (let a = -2.7; a < 0.7; a += 0.42) { g.beginPath(); g.moveTo(-1 + Math.cos(a) * 6, -1 + Math.sin(a) * 5.5); g.quadraticCurveTo(-1 + Math.cos(a + 0.12) * 11, -1 + Math.sin(a + 0.12) * 9.5, -1 + Math.cos(a + 0.05) * 16, -1 + Math.sin(a + 0.05) * 14); g.stroke(); } }
      if (F.patch) { g.fillStyle = F.patch; U.ellipse(g, -6, -4, 6.5, 5, 0.4); g.fill(); g.fillStyle = F.c2; U.ellipse(g, 3, -7, 5, 4, -0.3); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.13)'; U.ellipse(g, -7, 6, 7.5, 6.5, 0.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; U.ellipse(g, -8.5, 4.5, 5.5, 4.5, 0.6); g.fill(); // hip bump
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2.4; g.beginPath(); g.arc(-1, -1, 8.5, -2.8, 0.2); g.stroke(); // light along the spine
      // front paws folded under the chin
      g.fillStyle = F.patch || F.c; U.ellipse(g, 6.5, 9.5, 3.6, 2.5, 0.5); g.fill(); U.ellipse(g, 10.5, 7, 3.4, 2.4, 0.3); g.fill();
      // head tucked into the curl, facing down-right
      g.save(); g.translate(7, 3.5); g.rotate(0.55);
      g.fillStyle = F.c2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-2, sd * 4.5); g.lineTo(-7.5 + (sd < 0 ? tw * 1.5 : 0), sd * 8.5); g.lineTo(-1.5, sd * 8); g.closePath(); g.fill(); } // ears laid back
      g.fillStyle = F.c; U.ellipse(g, 0, 0, 7, 7.5); g.fill();
      g.fillStyle = '#ffb3c1'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-3, sd * 5); g.lineTo(-6, sd * 7.6); g.lineTo(-2.4, sd * 7.2); g.closePath(); g.fill(); }
      if (F.stripe) { g.strokeStyle = F.c2; g.lineWidth = 1.2; for (const o of [-2, 0, 2]) { g.beginPath(); g.moveTo(-5.5, o); g.lineTo(-2.5, o * 0.6); g.stroke(); } }
      if (F.patch) { g.fillStyle = F.c2; g.beginPath(); g.arc(0, 0, 7, -2.4, -0.2); g.fill(); }
      g.strokeStyle = '#2a1c18'; g.lineWidth = 1; for (const sd of [-1, 1]) { g.beginPath(); g.arc(1.5, sd * 2.8, 1.8, 0.3, Math.PI - 0.3); g.stroke(); } // closed eyes
      g.restore();
      // the tail wraps round the outside of the body and over the nose
      g.strokeStyle = F.c2; g.lineWidth = 6.2; g.beginPath(); g.moveTo(-13, 3); g.bezierCurveTo(-12, 15, 2, 17.5, 11 + ts * 10, 13.5); g.quadraticCurveTo(16, 11.5, 16.5 + ts * 6, 7); g.stroke();
      g.strokeStyle = F.c; g.lineWidth = 4.2; g.stroke();
      if (F.stripe) { g.strokeStyle = F.c2; g.lineWidth = 1.6; for (const [x, y] of [[-10, 11], [-4, 15], [3, 16], [9, 14.5]]) { g.beginPath(); g.moveTo(x - 1, y - 2.2); g.lineTo(x + 1, y + 2.2); g.stroke(); } }
      g.fillStyle = F.c2; U.circle(g, 16.5 + ts * 6, 7, 2.3); g.fill(); // tail tip
      g.restore(); return;
    }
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

  // ------------------------------------------------------------ big event: the dog gets in
  // The dog walks on its own nav grid with a much bigger margin (icons + beds + the edges), so its whole body stays on
  // bare floor. It comes in through a "door" on the left or right edge and leaves the same way.
  const DS = 1.45, DOG_R = 86; // drawing scale; body clearance
  function buildDogNav() {
    const live = E.icons.filter((i) => i.grow > 0.3), fh = floorH();
    return U.navGrid(E.w, fh, 20, (x, y) => x < 46 || y < 46 || x > E.w - 46 || y > fh - 50 || U.onIcon(live, x, y, DOG_R + 34) || beds.some((b) => Math.hypot((x - b.cx) / (b.rx + DOG_R), (y - b.cy) / (b.ry + DOG_R)) < 1) || props.some((p) => Math.hypot(x - p.x, y - p.y) < DOG_R + (p.kind === 'fountain' ? 44 : 38)) || U.dist(x, y, vac.x, vac.y) < 130);
  }
  function pickDoor(prefSide) {
    for (let k = 0; k < 80; k++) { const side = k < 40 && prefSide ? prefSide : (Math.random() < 0.5 ? -1 : 1), y = U.rand(80, floorH() - 90), x = side < 0 ? 60 : E.w - 60; if (dogNav.free(x, y) && dogNav.free(x - side * 40, y) && !U.onIcon(E.icons, side < 0 ? 20 : E.w - 20, y, DOG_R)) return { side, x, y }; }
    return null;
  }
  function startDog() {
    dogNav = buildDogNav(); let free = 0; for (const b of dogNav.blocked) if (!b) free++;
    if (free < 80) { dogNav = null; return false; } // crowded desktop: no room for a dog today
    { const dr = pickDoor(); if (dr) { const { side, x, y } = dr;
      dog = { x: side < 0 ? -150 : E.w + 150, y, door: [x, y], side, a: side < 0 ? 0 : Math.PI, state: 'enter', vx: 0, vy: 0, ph: 0, wag: 0, t: 0, stops: 3 + ((Math.random() * 2) | 0), tx: 0, ty: 0, zT: 0 };
      return true; } }
    dogNav = null; return false;
  }
  function updDog(dt, steer) {
    dogT -= dt;
    if (!dog && dogT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) dogT = 3; // icons still arriving: wait
    if (!dog && dogT < 0) { dogT = startDog() ? U.rand(130, 210) : 15; if (dog) dog.navV = terrain.version; if (dog) { const sleepers = cats.filter((c) => c.state === 'sleep'); for (const c of cats) { if (c.state === 'sleep') c.puff = 2.5; else { c.state = 'walk'; c.scared = 4; } } if (quipCool < 0) { E.say(dog.door[0], dog.y - 40, U.pick(['DOG! Code red! Everybody to your beds!', 'Who left the door open?! It is the DOG!', 'Act natural. Act like a cushion.']), 2.6); quipCool = 5; } void sleepers; } }
    const d = dog; if (!d) return; d.t += dt; d.wag += dt * (d.state === 'nap' ? 2 : 14);
    if (d.navV !== terrain.version) { d.navV = terrain.version; dogNav = buildDogNav(); d.path = null; // the icons moved: new map; if it is now in the way, it heads home
      if (d.state !== 'enter' && d.state !== 'exit') { if (!dogNav.free(d.x, d.y)) { [d.x, d.y] = dogNav.nearestFree(d.x, d.y); } if (d.state === 'nap' || d.state === 'roam') { d.state = 'home'; d.t = 0; } const dr = pickDoor(d.side); if (dr) { d.door = [dr.x, dr.y]; d.side = dr.side; } else d.gone = 1; }
      else if (U.onIcon(E.icons, d.x, d.y, DOG_R) || U.onIcon(E.icons, d.door[0], d.door[1], DOG_R)) d.gone = 1; } // caught between moving icons at the door: it slips out of sight
    if (d.gone) { d.gone -= dt * 2; if (d.gone <= 0) { dog = null; dogNav = null; } return; }
    const walkTo = (tx, ty, top) => { const cn = nav; nav = dogNav; const r = steer(d, tx, ty, top, 5, null, 0); nav = cn; return r; };
    if (d.state === 'enter' || d.state === 'exit') {
      const [gx, gy] = d.state === 'enter' ? d.door : [d.side < 0 ? -160 : E.w + 160, d.y], dd = U.dist(d.x, d.y, gx, gy);
      if (U.onIcon(E.icons, d.x + Math.sign(gx - d.x) * 60, d.y, DOG_R * 0.7)) { d.gone = 1; return; }
      d.vx = (gx - d.x) / (dd || 1) * 130; d.vy = (gy - d.y) / (dd || 1) * 130; d.x += d.vx * dt; d.y += d.vy * dt;
      if (dd < 6) { if (d.state === 'enter') { d.state = 'roam'; [d.tx, d.ty] = dogNav.randomFree(); d.t = 0; } else { dog = null; dogNav = null; return; } }
    } else if (d.state === 'roam') {
      const r = walkTo(d.tx, d.ty, 150);
      if (r < 26 || d.t > 9) { d.t = 0; d.stops--; d.sniff = 1.2;
        if (d.stops <= 0) { d.state = 'nap'; d.napT = U.rand(9, 13); d.vx = d.vy = 0; if (quipCool < 0) { E.say(d.x, d.y - 40, U.pick(['Best. Room. Ever. Nap time.', 'I smelled every corner. I need a lie down.', 'Wake me up if anyone says walkies.']), 2.6); quipCool = 5; } }
        else { const y = yarns.find((q) => dogNav.free(q.x, q.y)); if (y && Math.random() < 0.5) { d.tx = y.x; d.ty = y.y; } else [d.tx, d.ty] = dogNav.randomFree(); if (quipCool < 0 && Math.random() < 0.35) { E.say(d.x, d.y - 40, U.pick(['Hi cats! Wanna be friends? Wanna be friends? Wanna be-', 'Something in here smells like fish and judgement.', 'Is that a ball? Is it MY ball? Everything is my ball.']), 2.6); quipCool = 5; } }
      }
      if (d.sniff > 0) { d.sniff -= dt; d.vx *= 0.9; d.vy *= 0.9; }
    } else if (d.state === 'nap') {
      d.vx = d.vy = 0; d.napT -= dt; d.zT -= dt; if (d.zT < 0) { d.zT = 1.4; zs.push({ x: d.x + 30, y: d.y - 30, t: 0 }); }
      if (d.napT < 0) { d.state = 'home'; d.t = 0; }
    } else if (d.state === 'home') { if (walkTo(d.door[0], d.door[1], 150) < 20) { d.state = 'exit'; } else if (d.t > 25) d.gone = 1; } // stuck: slips away instead of cutting across
    const sp = Math.hypot(d.vx, d.vy); if (sp > 10) d.a = U.turn(d.a, Math.atan2(d.vy, d.vx), 6 * dt); d.ph += dt * Math.min(16, sp * 0.09);
    // the dog nudges the yarn about, and nobody (cat or dog) ever overlaps
    for (const y of yarns) { const dd = U.dist(d.x, d.y, y.x, y.y); if (dd < 60) { y.vx += (y.x - d.x) / (dd || 1) * 160; y.vy += (y.y - d.y) / (dd || 1) * 160; } }
    for (const c of cats) { if (c.state === 'sleep') continue; const dx = c.x - d.x, dy = c.y - d.y, dd = Math.hypot(dx, dy) || 0.01, MIN = 120; if (dd < MIN) { const nx = c.x + dx / dd * (MIN - dd), ny = c.y + dy / dd * (MIN - dd); if (nav.free(nx, ny)) { c.x = nx; c.y = ny; } c.scared = Math.max(c.scared || 0, 1.5); } }
    for (const mo of mice) { const dd = U.dist(mo.x, mo.y, d.x, d.y); if (dd < 70 && !mo.home && holes.length) { mo.home = holes.reduce((a, b) => (U.dist(a.x, a.y, mo.x, mo.y) < U.dist(b.x, b.y, mo.x, mo.y) ? a : b)); mo.path = null; } }
  }
  // golden retriever seen from above: broad shoulders, narrower waist, rounded hips; legs stepping in diagonal pairs,
  // short soft tail, floppy ears, lighter muzzle, fur strokes for texture and a soft light along the spine.
  function drawDog(g, d, t) {
    const nap = d.state === 'nap', sp = Math.hypot(d.vx, d.vy), mv = Math.min(1, sp / 60), ph = d.ph;
    const GOLD = '#d9a142', DEEP = '#a86e26', DARK = '#8a5a1e', LIGHT = '#f0c878', CREAM = '#f7deaa';
    g.save(); g.globalAlpha = d.gone ? Math.max(0, d.gone) : 1; g.translate(d.x, d.y); g.rotate(d.a); g.scale(DS, DS); g.lineCap = 'round'; g.lineJoin = 'round';
    const fur = (seed, n, x0, x1, w, col, len) => { const r = U.rng(seed); g.strokeStyle = col; g.lineWidth = 0.9; g.beginPath(); for (let i = 0; i < n; i++) { const x = U.lerp(x0, x1, r()), y = (r() - 0.5) * 2 * w; g.moveTo(x, y); g.quadraticCurveTo(x - len * 0.5, y + (y > 0 ? 1 : -1) * len * 0.1, x - len * (0.8 + r() * 0.5), y + (y > 0 ? 1 : -1) * len * 0.3); } g.stroke(); };
    if (nap) { // curled up nose-to-tail seen from above: big round loaf, a hip with the hind leg folded along it, front
      // legs stretched forward with the head resting flat on them, floppy ears draped, a short tail curled against the hip
      const br = Math.sin(t * 1.6), tw = Math.sin(t * 5.3) > 0.985 ? Math.sin(t * 26) * 0.1 : 0, tl = Math.sin(t * 0.6) * 0.04;
      g.fillStyle = 'rgba(60,20,0,.22)'; U.ellipse(g, 5, 9, 46, 38, -0.1); g.fill();
      // tail plume, outside the loaf, curling round the back and under the nose
      g.strokeStyle = DEEP; g.lineWidth = 12; g.beginPath(); g.moveTo(-30, -14); g.bezierCurveTo(-44, 0, -40, 18, -28 + tl * 30, 25); g.stroke();
      g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      // body loaf
      const loaf = () => { g.beginPath(); g.ellipse(-3, -3, 33 + br * 0.8, 27 + br * 1.2, -0.15, 0, TAU); };
      const bgr = g.createRadialGradient(-10, -12, 4, -3, -3, 36); bgr.addColorStop(0, LIGHT); bgr.addColorStop(0.55, GOLD); bgr.addColorStop(1, DEEP); g.fillStyle = bgr; loaf(); g.fill();
      g.save(); loaf(); g.clip(); fur(7, 46, -34, 28, 26, 'rgba(140,90,30,.4)', 6);
      const hg = g.createRadialGradient(-18, 6, 2, -16, 8, 18); hg.addColorStop(0, 'rgba(255,225,160,.45)'); hg.addColorStop(1, 'rgba(140,90,30,.25)'); g.fillStyle = hg; U.ellipse(g, -16, 8, 17, 14, 0.5); g.fill(); // hip
      g.restore();
      g.strokeStyle = 'rgba(255,238,195,.35)'; g.lineWidth = 6; g.beginPath(); g.arc(-3, -3, 19, -2.9, 0.1); g.stroke(); // light along the spine
      g.fillStyle = DEEP; U.ellipse(g, -6, 21, 14, 5.5, 0.15); g.fill(); g.fillStyle = CREAM; U.ellipse(g, 8, 22, 5.5, 4, 0.1); g.fill(); // hind leg folded along the belly
      // front legs reaching forward, the chin resting on them
      for (const [y, o] of [[8, 0], [17, tw * 10]]) { g.fillStyle = GOLD; U.ellipse(g, 28, y, 14, 5.5, 0.12); g.fill(); g.fillStyle = CREAM; U.ellipse(g, 41 + o, y + 1.5, 5.5, 4.2, 0.12); g.fill(); g.strokeStyle = 'rgba(120,80,30,.6)'; g.lineWidth = 0.7; for (const q of [-1.4, 0, 1.4]) { g.beginPath(); g.moveTo(44 + o, y + 1.5 + q); g.lineTo(46 + o, y + 1.5 + q); g.stroke(); } }
      // head lying flat, nose forward
      g.save(); g.translate(26, 1); g.rotate(0.12);
      g.fillStyle = GOLD; U.ellipse(g, 0, 0, 13, 11.5); g.fill();
      g.fillStyle = 'rgba(255,240,200,.35)'; U.ellipse(g, -2, -3, 7, 4); g.fill();
      g.fillStyle = CREAM; g.beginPath(); g.moveTo(5, -6.5); g.quadraticCurveTo(19, -7, 20, 0); g.quadraticCurveTo(19, 7, 5, 6.5); g.closePath(); g.fill();
      g.fillStyle = '#2a1a10'; U.ellipse(g, 19.5, 0, 3.2, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; U.ellipse(g, 19, -1.4, 0.9, 1.1); g.fill();
      for (const sd of [-1, 1]) { g.save(); g.translate(-4, sd * 9); g.rotate(sd * (0.9 + (sd < 0 ? tw * 2 : 0))); g.fillStyle = DARK; g.beginPath(); g.moveTo(-2, 0); g.bezierCurveTo(-7, sd * 6, -3, sd * 15, 4, sd * 13); g.bezierCurveTo(8, sd * 9, 6, sd * 2, -2, 0); g.fill(); g.restore(); } // floppy ears draped
      g.strokeStyle = '#3a2414'; g.lineWidth = 1.1; for (const sd of [-1, 1]) { g.beginPath(); g.arc(5, sd * 5, 1.9, sd < 0 ? 0.3 : -2.8, sd < 0 ? 2.8 : -0.3); g.stroke(); } // closed eyes
      g.restore();
      g.fillStyle = '#c0392b'; U.ellipse(g, 15, 1, 3, 12, 0.1); g.fill(); g.fillStyle = '#f6c445'; U.circle(g, 16, 12, 2.6); g.fill(); // collar + tag
      g.restore(); return; }
    // shadow
    g.fillStyle = 'rgba(60,20,0,.24)'; U.ellipse(g, 6, 9, 52, 22); g.fill(); U.ellipse(g, 56, 8, 18, 12); g.fill();
    // tail: a short soft plume that wags
    const w = Math.sin(d.wag) * 0.55;
    g.save(); g.translate(-36, 0); g.rotate(Math.PI + w * 0.9);
    g.fillStyle = DEEP; g.beginPath(); g.moveTo(0, -5.5); g.quadraticCurveTo(13, -8 - w * 3, 21, -2 + w * 4); g.quadraticCurveTo(23, 2 + w * 4, 18, 3 + w * 3); g.quadraticCurveTo(10, 5, 0, 5.5); g.fill();
    g.fillStyle = GOLD; g.beginPath(); g.moveTo(0, -3.5); g.quadraticCurveTo(11, -5 - w * 2, 18, -1 + w * 3.5); g.quadraticCurveTo(10, 3, 0, 3); g.fill();
    g.restore();
    // legs: diagonal pairs swing together; paws pale with a hint of toes
    const leg = (hx, sd, phase, front) => { const s = Math.sin(ph + phase) * 9 * mv, lift = Math.max(0, Math.cos(ph + phase)) * mv; g.save(); g.translate(hx + s, sd * (front ? 13 : 12)); g.fillStyle = front ? GOLD : DEEP; U.ellipse(g, front ? 3 : -2, sd * 2, front ? 9 : 10, 6.5, 0); g.fill(); g.fillStyle = CREAM; U.ellipse(g, front ? 9 : 5, sd * (5 + lift), 5.4, 4.2); g.fill(); g.strokeStyle = 'rgba(120,80,30,.6)'; g.lineWidth = 0.7; for (const o of [-1.4, 0, 1.4]) { g.beginPath(); g.moveTo(front ? 12 : 8, sd * (4 + lift) + o); g.lineTo(front ? 14 : 10, sd * (4 + lift) + o); g.stroke(); } g.restore(); };
    leg(24, -1, 0, true); leg(24, 1, Math.PI, true); leg(-22, -1, Math.PI, false); leg(-22, 1, 0, false);
    // body: chest, waist, hips
    const body = () => { g.beginPath(); g.moveTo(34, 0); g.bezierCurveTo(33, -22, 14, -21, 0, -17); g.bezierCurveTo(-14, -15, -27, -21, -36, -11); g.quadraticCurveTo(-43, 0, -36, 11); g.bezierCurveTo(-27, 21, -14, 15, 0, 17); g.bezierCurveTo(14, 21, 33, 22, 34, 0); g.closePath(); };
    const bg = g.createLinearGradient(0, -18, 0, 18); bg.addColorStop(0, DEEP); bg.addColorStop(0.3, GOLD); bg.addColorStop(0.5, LIGHT); bg.addColorStop(0.7, GOLD); bg.addColorStop(1, DEEP); g.fillStyle = bg; body(); g.fill();
    g.save(); body(); g.clip(); fur(d.seed || 11, 34, -38, 30, 19, 'rgba(150,95,30,.32)', 9); fur((d.seed || 11) + 1, 14, -30, 24, 7, 'rgba(255,232,180,.4)', 8); g.restore();
    g.fillStyle = 'rgba(255,240,200,.35)'; U.ellipse(g, -2, -3, 26, 4, -0.03); g.fill(); // light along the spine
    // collar + tag
    g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(36, 0, 4, 15, 0, 0, TAU); g.fill(); g.fillStyle = '#f6c445'; U.circle(g, 37, 14, 2.8); g.fill();
    // head: broad skull, floppy ears, lighter muzzle, wet nose; it sniffs when stopped
    const sn = d.sniff > 0 ? Math.sin(t * 30) * 1.2 : 0, tilt = d.state === 'roam' ? Math.sin(t * 1.3) * 0.08 : 0;
    g.save(); g.translate(40, 0); g.rotate(tilt);
    g.fillStyle = GOLD; U.ellipse(g, 8, 0, 14, 12.5); g.fill();
    for (const sd of [-1, 1]) { g.save(); g.translate(4, sd * 10); g.rotate(sd * (0.5 + Math.sin(ph) * 0.12 * mv)); g.fillStyle = DARK; g.beginPath(); g.moveTo(-3, 0); g.bezierCurveTo(-8, sd * 6, -4, sd * 15, 3, sd * 13); g.bezierCurveTo(7, sd * 9, 5, sd * 2, -3, 0); g.fill(); g.strokeStyle = 'rgba(70,40,10,.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-1, sd * 4); g.lineTo(1, sd * 11); g.stroke(); g.restore(); }
    g.fillStyle = 'rgba(255,240,200,.4)'; U.ellipse(g, 6, -1, 8, 4); g.fill();
    g.fillStyle = CREAM; g.beginPath(); g.moveTo(14, -7); g.quadraticCurveTo(28 + sn, -7, 29 + sn, 0); g.quadraticCurveTo(28 + sn, 7, 14, 7); g.closePath(); g.fill();
    g.fillStyle = '#2a1a10'; U.ellipse(g, 29 + sn, 0, 3.4, 4.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; U.ellipse(g, 28.6 + sn, -1.5, 1, 1.2); g.fill();
    g.fillStyle = '#1a1008'; for (const sd of [-1, 1]) { U.ellipse(g, 15, sd * 6.5, 1.9, 1.5); g.fill(); } g.strokeStyle = 'rgba(110,70,25,.7)'; g.lineWidth = 0.8; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(13, sd * 8.5); g.quadraticCurveTo(15, sd * 9.5, 17.5, sd * 8.5); g.stroke(); }
    g.restore();
    g.restore();
  }
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt;
    const active = m.power > 0.5 && Math.hypot(m.vx, m.vy) > 25; idle = active ? 0 : idle + dt; const dogUp = !!dog && dog.state !== 'nap', laser = m.power > 0.3 && idle < 7 && !dogUp;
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
      c.t += dt; c.scared = (c.scared || 0) - dt; c.puff = Math.max(0, (c.puff || 0) - dt); c.tail += dt * (c.state === 'chase' || c.state === 'hunt' ? 12 : 3); c.pounce = Math.max(0, c.pounce - dt * 2.2); c.pcd = (c.pcd || 0) - dt;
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
        if (dogUp) { const free = spots.filter((sp) => nav.free(sp.x, sp.y) && !cats.some((o) => o !== c && o.spot === sp)); if (free.length) { c.spot = free.reduce((a, b) => (U.dist(a.x, a.y, c.x, c.y) < U.dist(b.x, b.y, c.x, c.y) ? a : b)); c.state = 'tobed'; c.path = null; c.scared = 4; continue; } }
        if (c.tx == null || !nav.free(c.tx, c.ty)) [c.tx, c.ty] = nav.randomFree();
        const d = steer(c, c.tx, c.ty, 85, 4, awake, 70);
        if (d < 24 || c.t > 10) { c.t = 0; const free = spots.filter((sp) => nav.free(sp.x, sp.y) && !cats.some((o) => o !== c && o.spot === sp)); if (free.length && idle > 3 && Math.random() < 0.7) { c.spot = U.pick(free); c.state = 'tobed'; c.path = null; } else { const y = yarns.find((q) => U.dist(q.x, q.y, c.x, c.y) < 260 && nav.free(q.x, q.y)); if (y && Math.random() < 0.4) { c.tx = y.x; c.ty = y.y; } else [c.tx, c.ty] = nav.randomFree(); } }
      } else if (c.state === 'tobed') {
        if (!c.spot || (c.spot.ic && c.spot.ic.dying)) { c.state = 'walk'; continue; }
        const d = steer(c, c.spot.x, c.spot.y, c.scared > 0 ? 250 : 110, c.scared > 0 ? 9 : 5, awake, 60);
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
    updDog(dt, steer);
    for (const y of yarns) { { const nx = y.x + y.vx * dt, ny = y.y + y.vy * dt; if (nav && !nav.free(nx, ny) && nav.free(y.x, y.y)) { if (!nav.free(nx, y.y)) y.vx *= -0.6; if (!nav.free(y.x, ny)) y.vy *= -0.6; } else { y.x = nx; y.y = ny; } } y.vx *= 1 - dt * 1.2; y.vy *= 1 - dt * 1.2; y.rot += Math.hypot(y.vx, y.vy) * dt * 0.05; if (y.x < 15 || y.x > W - 15) { y.vx *= -0.7; y.x = U.clamp(y.x, 15, W - 15); } if (y.y < 15 || y.y > floorH() - 20) { y.vy *= -0.7; y.y = U.clamp(y.y, 15, floorH() - 20); } if (Math.hypot(y.vx, y.vy) > 10 || y.trail.length === 0) y.trail.push({ x: y.x, y: y.y }); if (y.trail.length > 70) y.trail.shift(); }
    { const v = vac; v.said -= dt; if (v.turn > 0) { v.turn -= dt; v.a += 2.2 * dt; } else { const nx = v.x + Math.cos(v.a) * 38 * dt, ny = v.y + Math.sin(v.a) * 38 * dt; const hit = (dog && U.dist(nx, ny, dog.x, dog.y) < 145) || nx < 52 || ny < 52 || nx > W - 52 || ny > floorH() - 56 || U.onIcon(E.icons, nx, ny, 50) || beds.some((b) => U.inOval(b, nx, ny, 1) || Math.hypot((nx - b.cx) / (b.rx + 46), (ny - b.cy) / (b.ry + 46)) < 1) || props.some((p) => Math.hypot(nx - p.x, ny - p.y) < (p.kind === 'fountain' ? 72 : 64)); if (hit) { v.turn = U.rand(0.6, 1.6); if (v.said < 0 && Math.random() < 0.3) { E.say(v.x, v.y - 30, U.pick(['This is my taxi. Five stars, no tip.', 'Recalculating... the chair is still there.', 'I am the driver now. Deal with it.']), 2); v.said = 10; } } else { v.x = nx; v.y = ny; } } }
    for (let i = zs.length - 1; i >= 0; i--) { zs[i].t += dt; zs[i].y -= 14 * dt; zs[i].x += Math.sin(zs[i].t * 3) * 6 * dt; if (zs[i].t > 2.4) zs.splice(i, 1); }
  }

  function drawProp(g, p, t) {
    g.save(); g.translate(p.x, p.y);
    g.fillStyle = 'rgba(60,20,0,.25)'; if (p.kind === 'fountain') U.circle(g, 4, 6, 38); else U.ellipse(g, 4, 8, 38, 16); g.fill();
    if (p.kind === 'food') {
      g.fillStyle = '#e4dccd'; U.ellipse(g, 0, 0, 38, 21); g.fill();
      g.fillStyle = '#b9b0a2'; U.ellipse(g, 0, 2, 34, 17); g.fill();
      g.fillStyle = '#8a6544'; U.ellipse(g, 0, -2, 25, 12); g.fill();
      const kr = U.rng(Math.round(p.x * 7 + p.y));
      g.fillStyle = '#a9743c'; for (let i = 0; i < 17; i++) { const a = kr() * TAU, d = Math.sqrt(kr()) * 21; U.ellipse(g, Math.cos(a) * d, -2 + Math.sin(a) * d * 0.5, 2.6, 2); g.fill(); }
      g.fillStyle = '#c69352'; for (let i = 0; i < 7; i++) { const a = kr() * TAU, d = Math.sqrt(kr()) * 15; U.ellipse(g, Math.cos(a) * d, -3 + Math.sin(a) * d * 0.5, 1.7, 1.3); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 36, 19, 0, Math.PI * 1.08, Math.PI * 1.62); g.stroke();
    } else { // round pet fountain from above: steel basin, water, a flower spout in the middle with rings spreading out
      g.fillStyle = '#798891'; U.circle(g, 0, 0, 37); g.fill();
      g.fillStyle = '#b9c5cc'; U.circle(g, -1, -1, 34); g.fill();
      g.fillStyle = '#4f8fae'; U.circle(g, 0, 0, 28); g.fill();
      g.fillStyle = '#86c3dd'; U.circle(g, 1.5, 1.5, 24); g.fill();
      for (let i = 0; i < 3; i++) { const q = (t * 0.55 + i / 3) % 1; g.strokeStyle = `rgba(235,250,255,${0.75 * (1 - q)})`; g.lineWidth = 1.6; U.circle(g, 0, 0, 10 + q * 16); g.stroke(); }
      g.fillStyle = '#e8eef2'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.3; U.ellipse(g, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 6, 4, a); g.fill(); }
      g.fillStyle = '#f6c445'; U.circle(g, 0, 0, 4); g.fill();
      g.fillStyle = 'rgba(225,248,255,.95)'; for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i / 6) % 1, a = i * 2.4; U.circle(g, Math.cos(a) * (3 + q * 13), Math.sin(a) * (3 + q * 13), 2.2 * (1 - q * 0.6)); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 32, Math.PI * 1.08, Math.PI * 1.6); g.stroke();
    }
    g.restore();
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    for (const y of yarns) { g.strokeStyle = y.c1; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.75; g.beginPath(); y.trail.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.globalAlpha = 1; }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const p of props) drawProp(g, p, t);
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
    if (dog) drawDog(g, dog, t);
    const sorted = cats.slice().sort((a, b) => (a.state === 'sleep' ? 0 : 1) - (b.state === 'sleep' ? 0 : 1)); for (const c of sorted) drawCat(g, c);
    g.font = '700 18px "Segoe UI", sans-serif'; g.textAlign = 'center'; for (const z of zs) { g.globalAlpha = Math.min(1, z.t * 3, (2.4 - z.t) * 2) * 0.9; g.fillStyle = '#fff'; g.strokeStyle = '#4b3a8a'; g.lineWidth = 3; g.strokeText('Z', z.x, z.y); g.fillText('Z', z.x, z.y); } g.globalAlpha = 1;
    if (m.power > 0.05) { for (const s of sparks) { g.globalAlpha = (1 - s.t / 0.35) * 0.5 * m.power; g.fillStyle = '#ff2a2a'; U.circle(g, s.x, s.y, 4 * (1 - s.t / 0.35)); g.fill(); } g.globalAlpha = m.power; U.glow(g, m.x, m.y, 36, 'rgba(255,30,30,A)', 0.8); g.fillStyle = '#ff1f1f'; U.circle(g, m.x, m.y, 6 + Math.sin(t * 40) * 0.8); g.fill(); g.fillStyle = '#fff'; U.circle(g, m.x, m.y, 2.2); g.fill(); g.globalAlpha = 1; }
  }
  function click(x, y) { for (const c of cats) { c.pounce = 1; c.pcd = 1; c.path = null; if (c.state === 'sleep') c.state = 'walk'; c.spot = null; c.tx = x; c.ty = y; c.t = 0; } idle = 0; E.say(x, y, U.pick(['A treat?! No? Then why do you even exist?', 'Pspspsps works on me and I hate that.', 'This is 3 a.m. energy, now in daytime.']), 1.8); }
  return { dbg: () => ({ cats, mice, dog, dogNav, vac, summon(k) { if (k === 'mouse') mouseT = 0; if (k === 'dog') dogT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

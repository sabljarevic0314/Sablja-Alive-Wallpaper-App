'use strict';
// FROG POND - every icon group sits on ONE big round lotus leaf; small pads float in the open water. Frogs hop between free
// spots and snack on flies, koi swim under and follow your cursor like a lure, a duck family paddles around.
// Big event: the grey heron. It glides in, every frog dives for cover, and it wades in open water (well away from the
// pads and icons), stalking and spearing at fish, before it beats off again and the frogs pop back up.
Modes.pond = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.1 + 20;
  let bg = null, bgKey = '', koi = [], frogs = [], flies = [], ducks = [], ripples = [], leaves = [], spots = [], blooms = [], obst = [];
  let rainT = 2, quipCool = 5, rippleT = 0, dfly = null, dflyT = 12, heron = null, heronT = 40, bfly = null, bflyT = 25;

  function makeBg() {
    bgKey = E.w + 'x' + E.h;
    bg = U.cache(E.w, E.h, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1fd1a0'); gr.addColorStop(0.5, '#12b0a8'); gr.addColorStop(1, '#0e8fb5'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = U.rng(17);
      for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, rad = 60 + r() * 150, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(180,255,200,.16)' : 'rgba(0,70,120,.12)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      for (let i = 0; i < w * h / 2500; i++) { g.fillStyle = `rgba(${150 + r() * 80},255,${100 + r() * 60},${0.25 + r() * 0.3})`; U.circle(g, r() * w, r() * h, 1 + r() * 2.2); g.fill(); }
      for (let i = 0; i < (w + h) / 18; i++) { const side = (r() * 4) | 0; let x = side < 2 ? r() * w : (side === 2 ? r() * 40 : w - r() * 40), y = side === 0 ? r() * 38 : side === 1 ? h - r() * 38 : r() * h;
        for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.6, len = 30 + r() * 38; g.strokeStyle = ['#2e8b3d', '#3fae4f', '#237a33'][k % 3]; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke(); } if (r() > 0.6) { g.fillStyle = '#7a4a22'; U.ellipse(g, x, y - 38, 3.4, 9); g.fill(); } }
    });
  }
  function init() {
    makeBg(); const r = U.rng(4);
    koi = [['#ff6a1a', '#fff'], ['#fff', '#ff4d4d'], ['#ffb300', '#ff6a1a'], ['#1b1b1b', '#fff'], ['#ff6a1a', '#ffd23f']].map((c) => ({ c1: c[0], c2: c[1], x: r() * E.w, y: r() * E.h, a: r() * TAU, tx: r() * E.w, ty: r() * E.h, ph: r() * TAU, len: 52 + r() * 22, sp: 40 + r() * 10 }));
    frogs = [['#3ddc4a', '#1ea02a'], ['#ffd23f', '#c99a00'], ['#ff4d6d', '#b0203a'], ['#3dd6ff', '#1a96b8'], ['#a35cff', '#6b2bc2']].map((c) => ({ c1: c[0], c2: c[1], x: -99, y: -99, a: r() * TAU, state: 'sit', t: r() * 3, wait: 2 + r() * 4, fx: 0, fy: 0, tx: 0, ty: 0, jumpH: 0, tongue: 0, tgt: null, ph: r() * TAU, spot: null, init: false }));
    flies = Array.from({ length: 9 }, () => ({ x: r() * E.w, y: r() * E.h, a: r() * TAU, ph: r() * TAU }));
    ducks = [{ x: E.w * 0.7, y: E.h * 0.4, a: Math.PI, tx: 100, ty: 100, lead: true }]; for (let i = 0; i < 3; i++) ducks.push({ x: E.w * 0.7 + 30 * (i + 1), y: E.h * 0.4, a: Math.PI, lead: false });
    leaves = Array.from({ length: 10 }, () => ({ x: r() * E.w, y: r() * E.h, a: r() * TAU, s: 5 + r() * 6, c: ['#ffb703', '#fb8500', '#e63946', '#90be6d'][(r() * 4) | 0], v: 3 + r() * 4 }));
  }
  init();
  const ring = (x, y, m = 40, a = 0.5) => ripples.push({ x, y, r: 2, m, a });

  // ------------------------------------------------------------ terrain: merged lily pad rafts
  const lotus = (hue) => U.sprite(60, (g) => { for (let layer = 0; layer < 3; layer++) { const n = 8 - layer * 2, len = 19 - layer * 5; for (let i = 0; i < n; i++) { const a = i * TAU / n + layer * 0.4; g.save(); g.rotate(a); g.fillStyle = `hsl(${hue},${85 - layer * 10}%,${72 + layer * 8}%)`; U.ellipse(g, len * 0.55, 0, len * 0.6, len * 0.26); g.fill(); g.strokeStyle = `hsl(${hue},70%,55%)`; g.lineWidth = 0.8; g.stroke(); g.restore(); } } g.fillStyle = '#ffd23f'; U.circle(g, 0, 0, 3.6); g.fill(); });
  const LOTUS = [lotus(330), lotus(50), lotus(300)];
  function leaf(g, H, cx, cy, rx, ry, seed, small) {
    const notch = (seed % 628) / 100, r = U.rng(seed);
    const shape = (t, k = 1, dx = 0, dy = 0) => { t.beginPath(); t.moveTo(cx + dx, cy + dy); for (let i = 0; i <= 64; i++) { const a = notch + 0.16 + (i / 64) * (TAU - 0.32); t.lineTo(cx + dx + Math.cos(a) * rx * k, cy + dy + Math.sin(a) * ry * k); } t.closePath(); };
    H.layer(0.35, (t) => { t.fillStyle = '#033d3c'; shape(t, 1.02, 6, 9); t.fill(); }, small ? 3 : 6);
    // leaf body with a lighter centre
    shape(g); const gr = g.createRadialGradient(cx - rx * 0.2, cy - ry * 0.25, 4, cx, cy, Math.max(rx, ry)); gr.addColorStop(0, '#7fdc5e'); gr.addColorStop(0.6, '#4cb848'); gr.addColorStop(1, '#2f8f3c'); g.fillStyle = gr; g.fill();
    // upturned rim
    g.strokeStyle = '#2a7a35'; g.lineWidth = small ? 2 : 4; g.stroke(); g.strokeStyle = 'rgba(200,255,170,.35)'; g.lineWidth = 1.5; shape(g, 0.97); g.stroke();
    // radial veins
    g.strokeStyle = 'rgba(30,110,45,.45)'; g.lineWidth = small ? 1 : 1.6; const nv = small ? 9 : 16;
    for (let i = 0; i < nv; i++) { const a = notch + 0.3 + (i / (nv - 1)) * (TAU - 0.6); g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a + 0.08) * rx * 0.5, cy + Math.sin(a + 0.08) * ry * 0.5, cx + Math.cos(a) * rx * 0.94, cy + Math.sin(a) * ry * 0.94); g.stroke(); }
    // a few water droplets
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < (small ? 1 : 5); i++) { const a = r() * TAU, d = 0.3 + r() * 0.5; U.circle(g, cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 1.5 + r() * 2); g.fill(); }
  }
  function build(g, icons, H) {
    const groups = U.ovalGroups(icons, 135, 26);
    spots = []; blooms = []; obst = [];
    for (const o of groups) {
      const k = U.outCubic(U.clamp(o.grow, 0, 1)); if (k < 0.05) continue;
      leaf(g, H, o.cx, o.cy, o.rx * k, o.ry * k, o.seed, false);
      const r = U.rng(o.seed + 3);
      for (let i = 0; i < 30; i++) { const a = r() * TAU, d = 0.45 + r() * 0.45, x = o.cx + Math.cos(a) * o.rx * d, y = o.cy + Math.sin(a) * o.ry * d; if (U.onIcon(o.icons, x, y, 8)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 46) || blooms.some((s) => Math.hypot(s.x - x, s.y - y) < 46)) continue; if (blooms.filter((b) => b.o === o).length < 1 + (o.n > 3 ? 1 : 0)) blooms.push({ x, y, k: (r() * 3) | 0, ph: r() * 6, ic: o.icons[0], o }); else if (spots.filter((s) => s.o === o).length < 2 + Math.ceil(o.n / 3)) spots.push({ x, y, ic: o.icons[0], o }); }
      obst.push({ x: o.cx, y: o.cy, r: Math.max(o.rx, o.ry) * 1.05, rx: o.rx * k * 1.06 + 6, ry: o.ry * k * 1.06 + 6 });
    }
    // small free-floating pads in open water (some with a flower) - gives the frogs stepping stones
    const r = U.rng(77), N = Math.round(E.w * E.h / 90000);
    for (let i = 0; i < N * 3 && spots.length < 60; i++) {
      const x = 60 + r() * (E.w - 120), y = 60 + r() * (E.h - 120), rad = 26 + r() * 22;
      if (groups.some((o) => U.inOval(o, x, y, 1.25))) continue; if (obst.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + rad + 10)) continue;
      leaf(g, H, x, y, rad, rad * 0.92, (r() * 1e6) | 0, true);
      if (r() < 0.35) blooms.push({ x: x + rad * 0.2, y: y - rad * 0.1, k: (r() * 3) | 0, ph: r() * 6, ic: { grow: 1 } }); else spots.push({ x, y, ic: { grow: 1 } });
      obst.push({ x, y, r: rad + 8, rx: rad + 8, ry: rad + 8 });
    }
  }
  const terrain = U.terrain(E, build);

  function drawFrog(g, f) {
    const sit = f.state === 'sit', breath = Math.sin(E.time * 3 + f.ph) * 0.5, jh = f.jumpH; g.save(); g.translate(f.x, f.y);
    if (jh > 0) { g.fillStyle = 'rgba(0,50,60,.3)'; U.ellipse(g, 6, 9, 11, 7); g.fill(); g.translate(0, -jh * 22); g.scale(1 + jh * 0.5, 1 + jh * 0.5); } else { g.fillStyle = 'rgba(0,50,60,.25)'; U.ellipse(g, 3, 4, 13, 9); g.fill(); }
    g.rotate(f.a); const stretch = jh > 0 ? 1 : 0; g.fillStyle = f.c2;
    for (const sd of [-1, 1]) { g.save(); g.translate(-8, sd * 7); g.rotate(sd * (stretch ? 0.2 : 0.9)); U.ellipse(g, stretch ? -9 : -3, 0, stretch ? 12 : 8, 3.6); g.fill(); g.restore(); g.save(); g.translate(7, sd * 7); g.rotate(sd * (stretch ? -0.2 : -0.7)); U.ellipse(g, stretch ? 9 : 3, 0, stretch ? 9 : 5, 3); g.fill(); g.restore(); }
    g.fillStyle = f.c1; U.ellipse(g, 0, 0, 12 + breath * 0.5, 9 + breath * 0.4); g.fill(); g.fillStyle = f.c2; U.circle(g, -4, -3, 2.2); g.fill(); U.circle(g, -1, 4, 2); g.fill(); U.circle(g, 3, -5, 1.6); g.fill();
    g.fillStyle = f.c1; U.ellipse(g, 9, 0, 6.5, 7); g.fill(); g.fillStyle = '#ffee58'; U.circle(g, 10, -5.5, 3.6); g.fill(); U.circle(g, 10, 5.5, 3.6); g.fill(); g.fillStyle = '#111'; U.ellipse(g, 10.6, -5.5, 1.1, 2.6); g.fill(); U.ellipse(g, 10.6, 5.5, 1.1, 2.6); g.fill();
    if (sit) { g.fillStyle = '#ffb3a7'; U.ellipse(g, 14, 0, 2 + Math.abs(Math.sin(E.time * 4 + f.ph)) * 1.5, 2.4); g.fill(); }
    g.restore();
    if (f.tongue > 0 && f.tgt) { const d = U.dist(f.x, f.y, f.tgt.x, f.tgt.y), len = d * Math.sin(f.tongue * Math.PI), a = Math.atan2(f.tgt.y - f.y, f.tgt.x - f.x); g.strokeStyle = '#ff6f91'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(a) * len, f.y + Math.sin(a) * len); g.stroke(); g.fillStyle = '#ff3d71'; U.circle(g, f.x + Math.cos(a) * len, f.y + Math.sin(a) * len, 3.5); g.fill(); }
  }
  function drawKoi(g, k) {
    const sw = Math.sin(k.ph) * 0.4, L = k.len; g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.globalAlpha = 0.85; g.fillStyle = 'rgba(0,70,90,.2)'; U.ellipse(g, 4, 9, L * 0.5, 8); g.fill();
    g.save(); g.translate(-L * 0.45, 0); g.rotate(sw); g.fillStyle = k.c2; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(-L * 0.2, -12, -L * 0.4, -14); g.quadraticCurveTo(-L * 0.22, 0, -L * 0.4, 14); g.quadraticCurveTo(-L * 0.2, 12, 3, 0); g.fill(); g.restore(); g.globalAlpha = 0.9;
    g.fillStyle = k.c2; U.ellipse(g, L * 0.1, -9, L * 0.14, 4, -0.7 + sw * 0.5); g.fill(); U.ellipse(g, L * 0.1, 9, L * 0.14, 4, 0.7 - sw * 0.5); g.fill();
    g.beginPath(); g.moveTo(L / 2, 0); g.bezierCurveTo(L * 0.3, -L * 0.2, -L * 0.25, -L * 0.2, -L * 0.5, -3); g.lineTo(-L * 0.5, 3); g.bezierCurveTo(-L * 0.25, L * 0.2, L * 0.3, L * 0.2, L / 2, 0); g.fillStyle = k.c1; g.fill();
    g.save(); g.clip(); g.fillStyle = k.c2; g.globalAlpha = 0.9; U.blob(g, -L * 0.05, -3, L * 0.14, (k.len * 99) | 0, 0.4, 10); g.fill(); U.blob(g, -L * 0.28, 4, L * 0.1, (k.len * 77) | 0, 0.4, 10); g.fill(); g.restore();
    g.globalAlpha = 1; g.fillStyle = '#111'; U.circle(g, L * 0.36, -5, 1.6); g.fill(); U.circle(g, L * 0.36, 5, 1.6); g.fill(); g.restore();
  }
  function drawDuck(g, d) {
    const s = d.lead ? 1.4 : 0.8; g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.scale(s, s); g.fillStyle = 'rgba(0,60,70,.25)'; U.ellipse(g, 3, 6, 15, 10); g.fill();
    g.fillStyle = d.lead ? '#fff' : '#ffdf3a'; U.ellipse(g, 0, 0, 14, 9.5); g.fill(); g.fillStyle = d.lead ? '#e2e8f0' : '#f5c400'; U.ellipse(g, -3, -4, 8, 3, 0.2); g.fill(); U.ellipse(g, -3, 4, 8, 3, -0.2); g.fill();
    g.fillStyle = d.lead ? '#2fa84f' : '#ffe766'; U.circle(g, 12, 0, 6.2); g.fill(); g.fillStyle = '#ff8c1a'; U.ellipse(g, 19, 0, 4, 2.8); g.fill(); g.fillStyle = '#111'; U.circle(g, 13, -3, 1); g.fill(); U.circle(g, 13, 3, 1); g.fill(); g.restore();
  }

  function drawDragonfly(g, d) {
    const fl = d.state === 'perch' ? 0.2 : 1, w = Math.sin(E.time * 60) * fl; g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.scale(1.4, 1.4);
    g.fillStyle = 'rgba(0,40,50,.2)'; U.ellipse(g, 10, 14, 22, 4); g.fill();
    g.fillStyle = 'rgba(200,240,255,.45)'; g.strokeStyle = 'rgba(120,170,200,.6)'; g.lineWidth = 0.7;
    for (const [x, sd, L] of [[4, -1, 22], [4, 1, 22], [-3, -1, 19], [-3, 1, 19]]) { g.save(); g.translate(x, 0); g.rotate(sd * (1.35 + w * 0.25)); U.ellipse(g, L / 2, 0, L / 2, 3.6); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = '#1b7fd1'; U.ellipse(g, -12, 0, 14, 2.2); g.fill(); g.fillStyle = '#0d5aa0'; for (let k = -24; k < -2; k += 4) g.fillRect(k, -2, 1.2, 4);
    g.fillStyle = '#2bb0a0'; U.ellipse(g, 3, 0, 5, 3.2); g.fill(); g.fillStyle = '#0d3a5a'; U.circle(g, 9, -2.3, 2.4); g.fill(); U.circle(g, 9, 2.3, 2.4); g.fill(); g.restore();
  }
  // grey heron, seen from above. Standing: folded wings in layered rows of coverts with slate primaries, pale back
  // plumes over the tail, an S-necked white neck with the black streak, black crest plume, dagger beak. Flying: broad
  // arched wings with dark flight feathers, neck tucked in, legs trailing.
  // grey heron, seen from above. Standing: folded wings in layered rows of coverts with slate primaries, pale back
  // plumes over the tail, an S-necked white neck with the black streak, black crest plume, dagger beak. Flying: broad
  // arched wings with dark flight feathers, neck tucked in, legs trailing.
  function drawHeron(g, h) {
    const t = E.time, alt = h.alt || 0, land = h.state === 'land' ? (h.leg || 0) : 0;
    const fly = h.state === 'in' || h.state === 'out' || h.state === 'land';
    const sc = 2.6 + alt * 0.5 + (fly ? (1 - land) * 0.35 : 0), fl = fly ? Math.sin(t * 5.5) * (1 - land * 0.7) : 0;
    // shadow on the water (further away the higher it flies)
    g.save(); g.translate(h.x + 10 + alt * 90, h.y + 14 + alt * 110); g.rotate(h.a); g.scale(sc, sc); g.fillStyle = `rgba(0,40,50,${0.22 - alt * 0.08})`;
    if (fly) { const sp = 46 * (0.75 + 0.25 * fl); g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(2, -sp, -12, -sp - 4); g.lineTo(-18, -6); g.lineTo(-30, 0); g.lineTo(-18, 6); g.lineTo(-12, sp + 4); g.quadraticCurveTo(2, sp, 10, 0); g.fill(); }
    else { U.ellipse(g, -4, 0, 22, 10); g.fill(); U.ellipse(g, 26, 0, 12, 3); g.fill(); }
    g.restore();
    if (!fly) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const r = ((t * 0.6 + k / 3) % 1); g.globalAlpha = 0.9 * (1 - r); U.ellipse(g, h.x - Math.cos(h.a) * 8, h.y - Math.sin(h.a) * 8, 18 + r * 46, 12 + r * 32, h.a); g.stroke(); } g.globalAlpha = 1; }
    g.save(); g.translate(h.x, h.y); g.rotate(h.a); g.scale(sc, sc); g.lineCap = 'round'; g.lineJoin = 'round';
    const SL = '#3a4250', MID = '#8f9bad', PALE = '#c9d1dc', WHITE = '#f1f4f7';
    if (fly) {
      g.strokeStyle = '#d9a63a'; g.lineWidth = 1.4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-14, sd * 2); g.lineTo(U.lerp(-38, -16, land), U.lerp(sd * 3, sd * 15, land)); g.stroke(); } // legs trail, then drop for touchdown
      const sp = 50 * (0.72 + 0.28 * fl) * (1 - land * 0.4);
      for (const sd of [-1, 1]) { // each wing: grey coverts, then a band of dark flight feathers along the trailing edge
        g.fillStyle = SL; g.beginPath(); g.moveTo(8, sd * 6); g.quadraticCurveTo(8, sd * sp * 0.7, -2, sd * sp); g.lineTo(-10, sd * (sp + 3)); g.lineTo(-16, sd * sp * 0.9); g.quadraticCurveTo(-12, sd * sp * 0.4, -10, sd * 6); g.closePath(); g.fill();
        g.fillStyle = MID; g.beginPath(); g.moveTo(8, sd * 6); g.quadraticCurveTo(8, sd * sp * 0.65, 0, sd * sp * 0.92); g.quadraticCurveTo(-6, sd * sp * 0.5, -6, sd * 6); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(40,46,58,.5)'; g.lineWidth = 0.7; for (let q = 1; q < 6; q++) { const u = q / 6; g.beginPath(); g.moveTo(-6 + u * 6, sd * (6 + u * sp * 0.8)); g.lineTo(-14 + u * 5, sd * (6 + u * sp * 0.86)); g.stroke(); }
        g.fillStyle = PALE; g.beginPath(); g.moveTo(8, sd * 6); g.quadraticCurveTo(6, sd * sp * 0.4, 2, sd * sp * 0.55); g.quadraticCurveTo(0, sd * sp * 0.3, -2, sd * 6); g.fill(); }
      g.fillStyle = PALE; U.ellipse(g, -2, 0, 16, 6.5); g.fill(); g.fillStyle = MID; U.ellipse(g, -6, 0, 10, 4.5); g.fill();
      g.fillStyle = WHITE; U.ellipse(g, 12, 0, 6, 4.5); g.fill(); // tucked neck
      g.fillStyle = WHITE; U.ellipse(g, 17, 0, 4.2, 3.4); g.fill(); g.fillStyle = '#111'; g.fillRect(14, -1.6, 5, 1.2);
      g.fillStyle = '#e2a93a'; g.beginPath(); g.moveTo(20, -1.3); g.lineTo(33, 0); g.lineTo(20, 1.3); g.fill();
      g.restore(); return; }
    // tail + long back plumes
    g.fillStyle = SL; g.beginPath(); g.moveTo(-16, -5); g.lineTo(-31, -3); g.lineTo(-33, 0); g.lineTo(-31, 3); g.lineTo(-16, 5); g.fill();
    g.strokeStyle = 'rgba(230,236,244,.85)'; g.lineWidth = 0.8; for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(-6, q * 1.6); g.quadraticCurveTo(-20, q * 2.4, -34 - Math.abs(q), q * 2.8 + Math.sin(t * 1.3 + q) * 0.6); g.stroke(); }
    // body
    const bg = g.createLinearGradient(0, -11, 0, 11); bg.addColorStop(0, PALE); bg.addColorStop(1, MID); g.fillStyle = bg;
    g.beginPath(); g.moveTo(16, 0); g.bezierCurveTo(14, -12, -12, -12, -22, -4); g.lineTo(-22, 4); g.bezierCurveTo(-12, 12, 14, 12, 16, 0); g.fill();
    // folded wings: rows of scalloped coverts, slate primaries to the tail
    for (const sd of [-1, 1]) {
      g.fillStyle = SL; g.beginPath(); g.moveTo(-4, sd * 8); g.quadraticCurveTo(-18, sd * 8, -29, sd * 2.5); g.lineTo(-24, sd * 1.5); g.quadraticCurveTo(-14, sd * 4, -4, sd * 4); g.fill();
      g.fillStyle = MID; g.beginPath(); g.moveTo(10, sd * 5); g.bezierCurveTo(8, sd * 11, -10, sd * 11, -18, sd * 6); g.quadraticCurveTo(-6, sd * 4, 10, sd * 2); g.fill();
      for (let row = 0; row < 3; row++) for (let q = 0; q < 5; q++) { const x = 8 - q * 5 - row * 2.5, y = sd * (4.2 + row * 1.9 - q * 0.25); g.fillStyle = row === 0 ? 'rgba(214,222,232,.9)' : row === 1 ? '#a4afbf' : '#7d899b'; U.ellipse(g, x, y, 2.8, 1.5, sd * 0.15); g.fill(); g.fillStyle = 'rgba(60,70,86,.35)'; U.ellipse(g, x - 1.6, y + sd * 0.4, 1.1, 1.1); g.fill(); }
    }
    g.fillStyle = 'rgba(255,255,255,.35)'; U.ellipse(g, 4, -2, 8, 2.2, -0.08); g.fill(); // light on the back
    // neck: white S, black streak down the front; it stretches when it strikes
    const neck = 18 + h.strike * 20, la = h.look, hx = 12 + Math.cos(la) * neck, hy = Math.sin(la) * neck, mx = 14 + Math.cos(la * 0.3) * neck * 0.45, my = Math.sin(la * 0.3) * neck * 0.4 + 4 * (1 - h.strike);
    g.strokeStyle = '#d8dee6'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(11, 0); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    g.strokeStyle = WHITE; g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#2a2f3a'; g.lineWidth = 0.6; g.setLineDash([1, 2.2]); g.beginPath(); g.moveTo(12, 1); g.quadraticCurveTo(mx, my + 1.2, hx - 2, hy + 1); g.stroke(); g.setLineDash([]);
    // head, crest, eye, beak (+ a fish when it caught one)
    g.save(); g.translate(hx, hy); g.rotate(la);
    g.strokeStyle = '#161a22'; g.lineWidth = 1.4; for (const o of [-0.8, 0.8]) { g.beginPath(); g.moveTo(-1, o * 0.6); g.quadraticCurveTo(-8, o + Math.sin(t * 2 + o) * 0.8, -15, o * 2.2 + Math.sin(t * 1.7) * 1.2); g.stroke(); }
    g.fillStyle = WHITE; U.ellipse(g, 0, 0, 5.2, 3.6); g.fill();
    g.strokeStyle = '#161a22'; g.lineWidth = 1; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(2.6, sd * 2.2); g.quadraticCurveTo(-1, sd * 2.9, -4.8, sd * 1.2); g.stroke(); } // black stripes from the eye back to the crest
    g.fillStyle = '#f5d24a'; for (const sd of [-1, 1]) { U.circle(g, 2.2, sd * 2.3, 0.9); g.fill(); }
    g.fillStyle = '#d99a2a'; g.beginPath(); g.moveTo(4.4, -1.6); g.lineTo(19, -0.2); g.lineTo(19, 0.2); g.lineTo(4.4, 1.6); g.closePath(); g.fill();
    g.fillStyle = '#f2c050'; g.beginPath(); g.moveTo(4.4, -1.6); g.lineTo(19, -0.2); g.lineTo(5, 0); g.closePath(); g.fill();
    if (h.fish > 0) { const w = Math.sin(t * 30) * 0.4; g.translate(17, 0); g.rotate(1.4 + w); g.fillStyle = '#c8d6e0'; U.ellipse(g, 0, 0, 5, 1.8); g.fill(); g.fillStyle = '#9fb2c2'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-7.5, -2.2); g.lineTo(-7.5, 2.2); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; U.ellipse(g, 1, -0.6, 2.5, 0.5); g.fill(); }
    g.restore(); g.restore();
  }
  // ------------------------------------------------------------ big event: the heron
  // open water where a circle of radius R touches no pad and no icon
  // open water: a circle of radius R clear of every icon and big leaf (small floating pads only need a little room)
  function waterPoint(R, inPad, nearX, nearY, maxD) {
    const wet = (x, y) => !(x < R || y < R || x > E.w - R || y > E.h - R || U.onIcon(E.icons, x, y, R) || obst.some((o) => { const m = o.r === o.rx ? 34 : R; return Math.hypot((x - o.x) / ((o.rx || o.r) + m), (y - o.y) / ((o.ry || o.r) + m)) < 1; }));
    const out = [];
    for (let y = R; y <= E.h - R; y += 30) for (let x = R; x <= E.w - R; x += 30) {
      if (nearX != null && (Math.abs(x - nearX) > maxD || Math.abs(y - nearY) > maxD || Math.hypot(x - nearX, y - nearY) < 60)) continue;
      if (!wet(x, y)) continue;
      if (nearX != null) { let ok = true; for (let s2 = 1; s2 < 8 && ok; s2++) if (!wet(U.lerp(nearX, x, s2 / 8), U.lerp(nearY, y, s2 / 8))) ok = false; if (!ok) continue; }
      out.push([x, y]);
    }
    return out.length ? U.pick(out) : null;
  }
  const HERON_R = 140;
  function updHeron(dt, inPad) {
    const W = E.w, m = E.mouse; heronT -= dt;
    if (!heron && heronT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) heronT = 3;
    if (!heron && heronT < 0) { heronT = 15; const wp = waterPoint(HERON_R, inPad);
      if (wp) { heronT = U.rand(120, 190); const side = Math.random() < 0.5, sx = side ? -160 : W + 160, sy = wp[1] - 320; heron = { x: sx, y: sy, sx, sy, tx: wp[0], ty: wp[1], state: 'in', t: 0, a: Math.atan2(wp[1] - sy, wp[0] - sx), strike: 0, look: 0, alt: 1, leg: 0, flap: 0, fish: 0, tries: 0, stalks: 2 + ((Math.random() * 2) | 0) };
        for (const f of frogs) if (f.init && f.state !== 'hide') f.dive = true;
        if (quipCool < 0) { const f = frogs.find((q) => q.init); E.say(f ? f.x : W / 2, f ? f.y : 100, U.pick(['HERON! Everybody under the water, NOW!', 'Big shadow! Big beak! Big nope!', 'Abandon pad! I repeat, abandon pad!']), 2.6); quipCool = 6; } } }
    const h = heron; if (!h) return; h.t += dt; h.fish = Math.max(0, h.fish - dt);
    if (h.state === 'in') { const p = Math.min(1, h.t / 4), e = U.smooth(p); h.x = U.lerp(h.sx, h.tx, e); h.y = U.lerp(h.sy, h.ty, e); h.alt = 1 - e; if (p >= 1) { h.state = 'land'; h.t = 0; h.alt = 0; h.leg = 0; h.flap = 1; } }
    else if (h.state === 'land') { const p = Math.min(1, h.t / 0.9); h.leg = U.smooth(p); h.flap = 1 - h.leg;
      if (p >= 1) { h.state = 'stand'; h.t = 0; h.leg = 1; h.flap = 0; ring(h.x, h.y, 40, 0.5); ring(h.x, h.y, 24, 0.5); h.next = U.rand(2.5, 4); } }
    if ((h.state === 'stand' || h.state === 'wade') && U.onIcon(E.icons, h.x, h.y, HERON_R - 10)) { h.state = 'out'; h.t = 0; h.sx = h.x; h.sy = h.y; const a = Math.random() * TAU; h.tx = h.x + Math.cos(a) * 1700; h.ty = h.y + Math.sin(a) * 1700; h.a = a; }
    else if (h.state === 'stand') {
      h.look = Math.sin(h.t * 0.6) * 0.7; h.strike = Math.max(0, h.strike - dt * 2.5); h.next -= dt;
      if (h.next < 0) { h.next = U.rand(3, 5); h.tries++;
        if (h.tries % 2 === 0 && h.stalks > 0) { const wp = waterPoint(HERON_R, inPad, h.x, h.y, 160); if (wp) { h.state = 'wade'; h.wx = wp[0]; h.wy = wp[1]; h.stalks--; } }
        else { h.strike = 1; const sx = h.x + Math.cos(h.a + h.look) * 80, sy = h.y + Math.sin(h.a + h.look) * 80; ring(sx, sy, 34, 0.7); ring(sx, sy, 18, 0.7);
          if (Math.random() < 0.45) { h.fish = 1.6; if (quipCool < 0) { E.say(h.x, h.y - 40, U.pick(['Sushi. Fresh from the pond, no reservation needed.', 'Patience is just a slow lunch.', 'One gulp. Very elegant. Nobody saw the wobble.']), 2.4); quipCool = 6; } }
          else if (quipCool < 0 && Math.random() < 0.4) { E.say(h.x, h.y - 40, U.pick(['Missed. The water moved. Not my fault.', 'That fish has been practising.', 'Standing on one leg for THIS?']), 2.4); quipCool = 6; } } }
      if (h.t > 22 || h.tries > 7 || (m.power > 0.3 && U.dist(m.x, m.y, h.x, h.y) < 100)) { h.state = 'out'; h.t = 0; h.sx = h.x; h.sy = h.y; const a = Math.random() * TAU; h.tx = h.x + Math.cos(a) * 1700; h.ty = h.y + Math.sin(a) * 1700; h.a = a; ring(h.x, h.y, 50, 0.6); }
    } else if (h.state === 'wade') { // slow, careful steps through the shallows
      const d = U.dist(h.x, h.y, h.wx, h.wy), a = Math.atan2(h.wy - h.y, h.wx - h.x); h.a = U.turn(h.a, a, 2 * dt);
      const step = (Math.sin(h.t * 3) > 0 ? 1 : 0.15) * 26; h.x += Math.cos(a) * step * dt; h.y += Math.sin(a) * step * dt; h.look *= 0.95;
      if (Math.random() < dt * 1.5) ring(h.x, h.y, 22, 0.35);
      if (d < 4) { h.state = 'stand'; h.next = U.rand(1.5, 3); }
    } else if (h.state === 'out') { const p = Math.min(1, h.t / 5); h.x = U.lerp(h.sx, h.tx, p * p); h.y = U.lerp(h.sy, h.ty, p * p); h.alt = Math.min(1, p * 2); if (p >= 1) heron = null; }
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h, t = E.time; quipCool -= dt;
    for (const f of flies) { f.a += U.rand(-6, 6) * dt; f.x += Math.cos(f.a) * 45 * dt; f.y += Math.sin(f.a) * 45 * dt; if (f.x < 0 || f.x > W || f.y < 0 || f.y > H) { f.a += Math.PI; f.x = U.clamp(f.x, 0, W); f.y = U.clamp(f.y, 0, H); } }
    for (const f of frogs) {
      if (!spots.length) continue; if (!f.init) { f.spot = U.pick(spots); f.x = f.spot.x; f.y = f.spot.y; f.init = true; }
      if (f.state === 'sit' && f.spot && f.spot.ic && f.spot.ic.dying) { f.spot = U.pick(spots); f.wait = 0.1; }
      f.t += dt;
      if (f.state === 'hide') { if (!heron || heron.state === 'out') { f.hideT -= dt; if (f.hideT < 0) { f.spot = U.pick(spots); f.x = f.spot.x; f.y = f.spot.y; f.state = 'sit'; f.wait = U.rand(2, 6); f.tongue = 0; ring(f.x, f.y, 30, 0.5); if (quipCool < 0 && Math.random() < 0.5) { E.say(f.x, f.y, U.pick(['Is it gone? I was not scared. I was hydrating.', 'Coast is clear. Nobody saw me panic.', 'Back on the pad. Dignity: mostly intact.']), 2.4); quipCool = 5; } } } continue; }
      if (f.state === 'sit' && f.dive) { f.dive = false; f.state = 'hide'; f.hideT = U.rand(0.5, 4); ring(f.x, f.y, 26, 0.6); continue; }
      if (f.state === 'sit') {
        f.tongue = Math.max(0, f.tongue - dt * 3.5);
        if (f.tongue <= 0) { const fl = flies.find((q) => U.dist(q.x, q.y, f.x, f.y) < 95); if (fl && Math.random() < dt * 3) { f.tgt = fl; f.tongue = 1; f.a = Math.atan2(fl.y - f.y, fl.x - f.x); setTimeout(() => { if (f.tgt === fl) { fl.x = Math.random() * W; fl.y = Math.random() * H; if (quipCool < 0) { E.say(f.x, f.y, U.pick(['protein! gains!', 'tastes like summer', 'fly-by dining']), 1.6); quipCool = 5; } } }, 220); } }
        f.wait -= dt;
        if (f.wait < 0 && f.tongue <= 0 && spots.length > 1) { const near = spots.filter((s) => s !== f.spot && U.dist(s.x, s.y, f.x, f.y) < 360 && U.dist(s.x, s.y, f.x, f.y) > 30), d = near.length ? U.pick(near) : U.pick(spots); f.fx = f.x; f.fy = f.y; f.tx = d.x; f.ty = d.y; f.dest = d; f.state = 'jump'; f.t = 0; f.a = Math.atan2(f.ty - f.fy, f.tx - f.fx); }
      } else if (f.state === 'jump') {
        const p = Math.min(1, f.t / 0.65); f.x = U.lerp(f.fx, f.tx, p); f.y = U.lerp(f.fy, f.ty, p); f.jumpH = Math.sin(p * Math.PI);
        if (p >= 1) { f.state = 'sit'; f.jumpH = 0; f.spot = f.dest; f.wait = U.rand(2.5, 8); ring(f.x, f.y, 34, 0.5); if (Math.random() < 0.25 && quipCool < 0) { E.say(f.x, f.y, U.pick(['I am not a prince. stop trying.', 'croak means hello. and goodbye. and lunch.', 'this lily pad has a view']), 2); quipCool = 4; } }
      }
    }
    // ducks paddle only in open water: steer around every pad (oval-aware) and never end up on one
    const od = (o, x, y) => Math.hypot((x - o.x) / (o.rx || o.r), (y - o.y) / (o.ry || o.r));
    const inPad = (x, y, m = 1.25) => obst.some((o) => od(o, x, y) < m);
    const steer = (d, ang) => { let vx = Math.cos(ang), vy = Math.sin(ang); for (const o of obst) { const q = od(o, d.x, d.y); if (q < 1.9) { const ax = (d.x - o.x) / (o.rx || o.r), ay = (d.y - o.y) / (o.ry || o.r), l = Math.hypot(ax, ay) || 1, w = (1.9 - q) * 2.4; vx += ax / l * w; vy += ay / l * w; } } return Math.atan2(vy, vx); };
    const pushOut = (d, pad = 0, clampIt = true) => { for (const o of obst) { const lim = 1.12 + pad / Math.max(10, Math.min(o.rx || o.r, o.ry || o.r)), q = od(o, d.x, d.y); if (q < lim) { const f = lim / Math.max(q, 0.01); d.x = o.x + (d.x - o.x) * f; d.y = o.y + (d.y - o.y) * f; } } if (clampIt) { d.x = U.clamp(d.x, 10, W - 10); d.y = U.clamp(d.y, 10, H - 10); } };
    // koi swim in open water only: around the pads, never through them (they used to vanish under a leaf and pop out the other side)
    for (const k of koi) {
      let tx = k.tx, ty = k.ty, sp = k.sp;
      if (m.power > 0.3 && U.dist(k.x, k.y, m.x, m.y) < 450) { tx = m.x + Math.cos(t + k.ph) * 40; ty = m.y + Math.sin(t + k.ph) * 40; sp = 70; }
      else if (U.dist(k.x, k.y, tx, ty) < 50 || inPad(tx, ty, 1.3)) { for (let q = 0; q < 30; q++) { k.tx = U.rand(40, W - 40); k.ty = U.rand(40, H - 40); if (!inPad(k.tx, k.ty, 1.4)) break; } }
      k.a = U.turn(k.a, steer(k, Math.atan2(ty - k.y, tx - k.x)), 2.4 * dt); k.x += Math.cos(k.a) * sp * dt; k.y += Math.sin(k.a) * sp * dt; k.ph += dt * (4 + sp * 0.05);
      if (heron && heron.state !== 'in' && heron.alt < 0.3) { const d = U.dist(k.x, k.y, heron.x, heron.y); if (d < 170) { k.a = U.turn(k.a, Math.atan2(k.y - heron.y, k.x - heron.x), 5 * dt); k.x += (k.x - heron.x) / (d || 1) * 60 * dt; k.y += (k.y - heron.y) / (d || 1) * 60 * dt; } }
      pushOut(k, 16, false); k.x = U.clamp(k.x, -30, W + 30); k.y = U.clamp(k.y, -30, H + 30);
      if (sp > 60 && Math.random() < dt * 1.2) ring(k.x, k.y, 20, 0.25);
    }
    // koi keep a little personal space - no more fish swimming straight through each other
    for (let i = 0; i < koi.length; i++) for (let j = i + 1; j < koi.length; j++) {
      const a = koi[i], b = koi[j], d = U.dist(a.x, a.y, b.x, b.y);
      if (d >= 28 || d < 0.01) continue;
      const ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, push = (28 - d) * 0.5;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
      a.a = U.turn(a.a, Math.atan2(-uy, -ux), 3 * dt); b.a = U.turn(b.a, Math.atan2(uy, ux), 3 * dt);
      pushOut(a, 12, false); pushOut(b, 12, false);
    }
    const lead = ducks[0];
    if (U.dist(lead.x, lead.y, lead.tx, lead.ty) < 40 || inPad(lead.tx, lead.ty) || (lead.stuck = (lead.stuck || 0) + dt) > 25) { lead.stuck = 0; for (let k = 0; k < 30; k++) { lead.tx = U.rand(60, W - 60); lead.ty = U.rand(60, H - 60); if (!inPad(lead.tx, lead.ty, 1.5)) break; } }
    lead.a = U.turn(lead.a, steer(lead, Math.atan2(lead.ty - lead.y, lead.tx - lead.x)), 2.6 * dt); lead.x += Math.cos(lead.a) * 28 * dt; lead.y += Math.sin(lead.a) * 28 * dt; pushOut(lead);
    for (let i = 1; i < ducks.length; i++) { const p = ducks[i - 1], d = ducks[i], dist = U.dist(d.x, d.y, p.x, p.y); d.a = U.turn(d.a, steer(d, Math.atan2(p.y - d.y, p.x - d.x)), 4 * dt); if (dist > 30) { const sp = Math.min(90, 28 + (dist - 30) * 2); d.x += Math.cos(d.a) * sp * dt; d.y += Math.sin(d.a) * sp * dt; } pushOut(d); }
    if (Math.random() < dt * 0.04 && quipCool < 0) { E.say(lead.x, lead.y, U.pick(['keep up, kids. single file.', 'are we lost? ducks do not get lost.', 'quack means follow me. no, not you.']), 2.5); quipCool = 6; }
    for (const l of leaves) { l.x += l.v * dt; l.a += dt * 0.2; pushOut(l, 6, false); if (l.x > W + 20) { l.x = -20; l.y = U.rand(20, H - 20); } }
    // a big dragonfly zips in, hovers, perches on a pad and zips off (frogs try their luck)
    dflyT -= dt; if (!dfly && dflyT < 0) { const side = Math.random() < 0.5; dfly = { x: side ? -40 : W + 40, y: U.rand(60, H - 60), a: 0, tx: U.rand(100, W - 100), ty: U.rand(100, H - 100), state: 'fly', t: 0, hops: 4 + ((Math.random() * 4) | 0), ph: 0 }; }
    if (dfly) { const d = dfly; d.t += dt; d.ph += dt;
      if (d.state === 'fly') { const dd = U.dist(d.x, d.y, d.tx, d.ty), a = Math.atan2(d.ty - d.y, d.tx - d.x); d.a = U.turn(d.a, a, 9 * dt); const sp = Math.min(260, dd * 3 + 30); d.x += Math.cos(a) * sp * dt; d.y += Math.sin(a) * sp * dt;
        if (dd < 6) { d.hops--; if (d.hops <= 0) { d.tx = Math.random() < 0.5 ? -80 : W + 80; d.ty = U.rand(0, H); d.state = 'leave'; } else if (spots.length && Math.random() < 0.4) { const sp2 = U.pick(spots); d.tx = sp2.x; d.ty = sp2.y; d.state = 'land'; } else { d.state = 'hover'; d.t = 0; d.wait = U.rand(0.5, 1.5); } } }
      else if (d.state === 'hover') { d.x += Math.sin(d.t * 9) * 8 * dt; if (d.t > d.wait) { d.tx = U.clamp(d.x + U.rand(-300, 300), 40, W - 40); d.ty = U.clamp(d.y + U.rand(-220, 220), 40, H - 40); d.state = 'fly'; } }
      else if (d.state === 'land') { const dd = U.dist(d.x, d.y, d.tx, d.ty), a = Math.atan2(d.ty - d.y, d.tx - d.x); d.x += Math.cos(a) * Math.min(200, dd * 3) * dt; d.y += Math.sin(a) * Math.min(200, dd * 3) * dt; if (dd < 3) { d.state = 'perch'; d.t = 0; d.wait = U.rand(3, 7); const fr = frogs.find((f) => f.state === 'sit' && U.dist(f.x, f.y, d.x, d.y) < 130); if (fr) { fr.tgt = d; fr.tongue = 1; fr.a = Math.atan2(d.y - fr.y, d.x - fr.x); if (quipCool < 0) { E.say(fr.x, fr.y, U.pick(['come here, helicopter', 'that one is too big. I will try anyway.', 'dinner has wings and attitude']), 2); quipCool = 5; } d.wait = 0.3; } } }
      else if (d.state === 'perch') { if (d.t > d.wait || (m.power > 0.3 && U.dist(m.x, m.y, d.x, d.y) < 80)) { d.state = 'fly'; d.tx = U.rand(60, W - 60); d.ty = U.rand(60, H - 60); } }
      else { const a = Math.atan2(d.ty - d.y, d.tx - d.x); d.a = U.turn(d.a, a, 6 * dt); d.x += Math.cos(d.a) * 240 * dt; d.y += Math.sin(d.a) * 240 * dt; if (d.x < -60 || d.x > W + 60) { dfly = null; dflyT = U.rand(20, 40); } } }
    // butterfly flutters across
    bflyT -= dt; if (!bfly && bflyT < 0) { const side = Math.random() < 0.5; bfly = { x: side ? -30 : W + 30, y: U.rand(80, H - 80), dir: side ? 1 : -1, ph: 0, c: U.pick([['#ff9f1c', '#2b2b2b'], ['#4cc9f0', '#1b1b3a'], ['#f72585', '#fff']]) }; }
    if (bfly) { bfly.ph += dt; bfly.x += bfly.dir * 50 * dt; bfly.y += Math.sin(bfly.ph * 2.3) * 40 * dt; if (bfly.x < -60 || bfly.x > W + 60) { bfly = null; bflyT = U.rand(25, 50); } }
    // big event: the heron (see updHeron)
    updHeron(dt, inPad);
    rainT -= dt; if (rainT < 0) { rainT = U.rand(0.4, 1.4); ring(U.rand(0, W), U.rand(0, H), U.rand(26, 50), 0.35); }
    rippleT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 40 && rippleT < 0) { ring(m.x, m.y, 40, 0.5); rippleT = 0.22; }
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += dt * r.m * 1.1; if (r.r > r.m) ripples.splice(i, 1); }
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    for (const r of ripples) { g.strokeStyle = `rgba(255,255,255,${r.a * (1 - r.r / r.m)})`; g.lineWidth = 2; U.circle(g, r.x, r.y, r.r); g.stroke(); }
    for (const k of koi) drawKoi(g, k);
    for (const l of leaves) { g.save(); g.translate(l.x, l.y); g.rotate(l.a); g.fillStyle = l.c; g.beginPath(); g.ellipse(0, 0, l.s, l.s * 0.5, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-l.s, 0); g.lineTo(l.s, 0); g.stroke(); g.restore(); }
    if (terrain.canvas) { g.save(); g.translate(0, Math.sin(t * 1.1) * 1.2); g.drawImage(terrain.canvas, 0, 0, E.w, E.h); g.restore(); }
    for (const b of blooms) { const k = U.clamp(b.ic.grow, 0, 1), s = LOTUS[b.k]; g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(t * 0.6 + b.ph) * 0.1); g.scale(k, k); g.drawImage(s, -30, -30); g.restore(); }
    for (const d of ducks) drawDuck(g, d);
    if (heron) drawHeron(g, heron);
    if (dfly) drawDragonfly(g, dfly);
    if (bfly) { const b = bfly, w = Math.abs(Math.sin(b.ph * 14)); g.save(); g.translate(b.x, b.y); g.rotate(b.dir > 0 ? 0 : Math.PI); g.fillStyle = 'rgba(0,40,50,.18)'; U.ellipse(g, 10, 16, 8, 6 * w + 1); g.fill(); for (const sd of [-1, 1]) { g.fillStyle = b.c[0]; U.ellipse(g, 2, sd * 7 * w, 6, 7 * w + 0.5); g.fill(); U.ellipse(g, -4, sd * 5 * w, 4.5, 5 * w + 0.5); g.fill(); g.fillStyle = b.c[1]; U.circle(g, 3, sd * 9 * w, 1.6 * w + 0.2); g.fill(); } g.fillStyle = '#222'; U.ellipse(g, 0, 0, 6, 1.4); g.fill(); g.restore(); }
    for (const f of frogs) if (f.init && f.state !== 'hide') drawFrog(g, f);
    for (const f of flies) { g.fillStyle = 'rgba(0,0,0,.18)'; U.circle(g, f.x + 4, f.y + 8, 2); g.fill(); g.fillStyle = '#222'; U.circle(g, f.x, f.y, 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; const w = Math.sin(t * 60 + f.ph) * 2; U.ellipse(g, f.x - 1, f.y - 3 - w, 2.5, 1.2); g.fill(); U.ellipse(g, f.x - 1, f.y + 3 + w, 2.5, 1.2); g.fill(); }
    if (m.power > 0.05) { g.globalAlpha = m.power; g.fillStyle = '#e63946'; U.circle(g, m.x, m.y, 6); g.fill(); g.fillStyle = '#fff'; g.fillRect(m.x - 6, m.y - 1.2, 12, 2.4); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.2; U.circle(g, m.x, m.y, 10 + Math.sin(t * 4) * 1.5); g.stroke(); g.globalAlpha = 1; }
  }
  function click(x, y) { ring(x, y, 80, 0.8); ring(x, y, 50, 0.8); ring(x, y, 28, 0.8); for (const k of koi) { k.tx = x; k.ty = y; } for (const f of frogs) if (f.state === 'sit') f.wait = Math.random() * 0.8; E.say(x, y, U.pick(['who threw that?!', 'pebble mail', 'the pond felt that']), 1.8); }
  return { update, draw, click, resize() { init(); terrain.tick(); }, dbg: () => ({ ducks, obst, koi, leaves, heron, frogs, summon(k) { if (k === 'heron') heronT = 0; } }) };
};

'use strict';
// FROG POND - every icon group sits on ONE big round lotus leaf; small pads float in the open water. Frogs hop between free
// spots and snack on flies, koi swim under and follow your cursor like a lure, a duck family paddles around.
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
  function drawHeron(g, h) {
    const alt = h.alt || 0, fly = h.state !== 'stand', sc = 1.7 + alt * 0.5, fl = fly ? Math.sin(E.time * 5) : 0;
    g.fillStyle = 'rgba(0,50,60,.25)'; g.save(); g.translate(h.x + 14 + alt * 90, h.y + 18 + alt * 110); g.rotate(h.a); if (fly) { U.ellipse(g, 0, 0, 22, 8); g.fill(); g.fillRect(-6, -48 * (0.6 + fl * 0.3), 16, 96 * (0.6 + fl * 0.3)); } else { U.ellipse(g, 0, 0, 18, 10); g.fill(); } g.restore();
    g.save(); g.translate(h.x, h.y); g.rotate(h.a); g.scale(sc, sc);
    if (fly) { g.fillStyle = '#9aa6b4'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(8, sd * 5); g.quadraticCurveTo(0, sd * (40 + fl * 12), -10, sd * (54 + fl * 14)); g.lineTo(-18, sd * (46 + fl * 12)); g.quadraticCurveTo(-8, sd * 20, -10, sd * 5); g.fill(); g.fillStyle = '#3a4250'; g.beginPath(); g.moveTo(-10, sd * (54 + fl * 14)); g.lineTo(-18, sd * (46 + fl * 12)); g.lineTo(-14, sd * (40 + fl * 10)); g.fill(); g.fillStyle = '#9aa6b4'; } }
    g.fillStyle = '#c8d0da'; U.ellipse(g, 0, 0, 18, 9); g.fill(); g.fillStyle = '#9aa6b4'; U.ellipse(g, -4, 0, 12, 7); g.fill();
    if (fly) { g.strokeStyle = '#2a2a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(-16, -2); g.lineTo(-34, -3); g.moveTo(-16, 2); g.lineTo(-34, 3); g.stroke(); }
    const neck = fly ? 10 : 16 + h.strike * 18, la = fly ? 0 : h.look; g.strokeStyle = '#e8ecf0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, 0); g.lineTo(12 + Math.cos(la) * neck, Math.sin(la) * neck); g.stroke();
    const hx = 12 + Math.cos(la) * neck, hy = Math.sin(la) * neck; g.fillStyle = '#f2f4f6'; U.circle(g, hx, hy, 4.2); g.fill(); g.fillStyle = '#2a2a30'; g.fillRect(hx - 4, hy - 1, 5, 2); g.fillStyle = '#e8b84a'; g.save(); g.translate(hx, hy); g.rotate(la); g.beginPath(); g.moveTo(3, -1.6); g.lineTo(15, 0); g.lineTo(3, 1.6); g.fill(); g.restore();
    g.restore();
  }
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h, t = E.time; quipCool -= dt;
    for (const f of flies) { f.a += U.rand(-6, 6) * dt; f.x += Math.cos(f.a) * 45 * dt; f.y += Math.sin(f.a) * 45 * dt; if (f.x < 0 || f.x > W || f.y < 0 || f.y > H) { f.a += Math.PI; f.x = U.clamp(f.x, 0, W); f.y = U.clamp(f.y, 0, H); } }
    for (const f of frogs) {
      if (!spots.length) continue; if (!f.init) { f.spot = U.pick(spots); f.x = f.spot.x; f.y = f.spot.y; f.init = true; }
      if (f.state === 'sit' && f.spot && f.spot.ic && f.spot.ic.dying) { f.spot = U.pick(spots); f.wait = 0.1; }
      f.t += dt;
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
      pushOut(k, 16, false); k.x = U.clamp(k.x, -30, W + 30); k.y = U.clamp(k.y, -30, H + 30);
      if (sp > 60 && Math.random() < dt * 1.2) ring(k.x, k.y, 20, 0.25);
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
    // a heron glides in, lands on a big leaf, fishes a bit, flies off
    heronT -= dt; if (!heron && heronT < 0 && spots.length) { const sp = U.pick(spots.filter((q) => q.o) .concat(spots)), side = Math.random() < 0.5; heron = { x: side ? -120 : W + 120, y: sp.y - 300, sx: side ? -120 : W + 120, sy: sp.y - 300, tx: sp.x, ty: sp.y, state: 'in', t: 0, a: 0, strike: 0, look: 0 }; heron.a = Math.atan2(heron.ty - heron.sy, heron.tx - heron.sx); }
    if (heron) { const h = heron; h.t += dt;
      if (h.state === 'in') { const p = Math.min(1, h.t / 4), e = U.smooth(p); h.x = U.lerp(h.sx, h.tx, e); h.y = U.lerp(h.sy, h.ty, e); h.alt = 1 - e; if (p >= 1) { h.state = 'stand'; h.t = 0; h.alt = 0; ring(h.x, h.y, 30, 0.4); if (quipCool < 0) { E.say(h.x, h.y - 20, U.pick(['patience is just slow lunch', 'nice pad. mine now.', 'standing on one leg is a lifestyle']), 2.4); quipCool = 6; } for (const f of frogs) if (f.state === 'sit' && U.dist(f.x, f.y, h.x, h.y) < 160) f.wait = 0; } }
      else if (h.state === 'stand') { h.look = Math.sin(h.t * 0.6) * 0.8; h.strike = Math.max(0, h.strike - dt * 3); if (Math.random() < dt * 0.25) { h.strike = 1; ring(h.x + Math.cos(h.a + h.look) * 50, h.y + Math.sin(h.a + h.look) * 50, 26, 0.5); }
        if (h.t > 14 || (m.power > 0.3 && U.dist(m.x, m.y, h.x, h.y) < 90)) { h.state = 'out'; h.t = 0; h.sx = h.x; h.sy = h.y; const a = Math.random() * TAU; h.tx = h.x + Math.cos(a) * 1600; h.ty = h.y + Math.sin(a) * 1600; h.a = a; } }
      else { const p = Math.min(1, h.t / 5); h.x = U.lerp(h.sx, h.tx, p * p); h.y = U.lerp(h.sy, h.ty, p * p); h.alt = Math.min(1, p * 2); if (p >= 1) { heron = null; heronT = U.rand(50, 90); } } }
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
    for (const f of frogs) if (f.init) drawFrog(g, f);
    for (const f of flies) { g.fillStyle = 'rgba(0,0,0,.18)'; U.circle(g, f.x + 4, f.y + 8, 2); g.fill(); g.fillStyle = '#222'; U.circle(g, f.x, f.y, 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; const w = Math.sin(t * 60 + f.ph) * 2; U.ellipse(g, f.x - 1, f.y - 3 - w, 2.5, 1.2); g.fill(); U.ellipse(g, f.x - 1, f.y + 3 + w, 2.5, 1.2); g.fill(); }
    if (m.power > 0.05) { g.globalAlpha = m.power; g.fillStyle = '#e63946'; U.circle(g, m.x, m.y, 6); g.fill(); g.fillStyle = '#fff'; g.fillRect(m.x - 6, m.y - 1.2, 12, 2.4); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.2; U.circle(g, m.x, m.y, 10 + Math.sin(t * 4) * 1.5); g.stroke(); g.globalAlpha = 1; }
  }
  function click(x, y) { ring(x, y, 80, 0.8); ring(x, y, 50, 0.8); ring(x, y, 28, 0.8); for (const k of koi) { k.tx = x; k.ty = y; } for (const f of frogs) if (f.state === 'sit') f.wait = Math.random() * 0.8; E.say(x, y, U.pick(['who threw that?!', 'pebble mail', 'the pond felt that']), 1.8); }
  return { update, draw, click, resize() { init(); terrain.tick(); }, dbg: () => ({ ducks, obst, koi, leaves }) };
};

'use strict';
// SEA ISLANDS - top-down ocean. Icons that sit together merge into ONE island (beach, grass, palms,
// beach props). Dolphins jump, a yellow submarine surfaces, sharks circle your rubber-duck cursor.
Modes.islands = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.3 + 20;
  let bg = null, bgKey = '', marks = [], feats = [], obst = [], boats = [], sharks = [], turtles = [], gulls = [], clouds = [];
  let ripples = [], balls = [], jumps = [], dolphins = [], sub = null, spray = [], subT = 14, dolT = 7, quipCool = 8, idleT = 0, rippleT = 0, jumpT = 3;

  // ------------------------------------------------------------ sprites
  const palm = U.sprite(110, (g) => {
    g.fillStyle = 'rgba(0,60,50,.25)'; U.ellipse(g, 7, 10, 30, 26); g.fill();
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU; g.save(); g.rotate(a);
      g.fillStyle = k % 2 ? '#2a9142' : '#3fb552'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(16, -9, 33, 2); g.quadraticCurveTo(16, 7, 0, 0); g.fill();
      g.strokeStyle = 'rgba(0,70,30,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(30, 1); g.stroke(); g.restore();
    }
    g.fillStyle = '#7a4a1e'; U.circle(g, 0, 0, 4.2); g.fill(); g.fillStyle = '#a56a33'; U.circle(g, 2.6, -2, 2.4); g.fill(); U.circle(g, -2.4, 2.2, 2.2); g.fill();
  });
  const itemSpr = {};
  function item(type, v) {
    const key = type + v; if (itemSpr[key]) return itemSpr[key];
    return (itemSpr[key] = U.sprite(80, (g) => {
      g.fillStyle = 'rgba(80,50,0,.22)'; U.ellipse(g, 5, 7, 16, 12); g.fill();
      const C = ['#ff4d6d', '#ffb703', '#4cc9f0', '#b980ff'][v % 4];
      switch (type) {
        case 'umbrella': g.fillStyle = '#fff'; g.fillRect(-14, 8, 30, 11); g.fillStyle = C; g.fillRect(-14, 8, 8, 11); g.fillRect(2, 8, 8, 11);
          for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff' : C; g.beginPath(); g.moveTo(0, -3); g.arc(0, -3, 17, k * TAU / 8, (k + 1) * TAU / 8); g.fill(); } g.fillStyle = '#333'; U.circle(g, 0, -3, 2); g.fill(); break;
        case 'chair': g.fillStyle = C; g.beginPath(); g.roundRect(-8, -14, 16, 28, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = -10; k < 12; k += 6) g.fillRect(-8, k, 16, 2.4); g.fillStyle = '#fff'; g.fillRect(-8, -14, 16, 6); break;
        case 'towel': g.fillStyle = C; g.beginPath(); g.roundRect(-12, -17, 24, 34, 2); g.fill(); g.fillStyle = '#fff'; for (let k = -12; k < 14; k += 8) g.fillRect(-12, k, 24, 3.5); break;
        case 'castle': g.fillStyle = '#e1c37a'; U.circle(g, 0, 0, 12); g.fill(); g.fillStyle = '#efd493'; U.circle(g, 0, 0, 8); g.fill();
          for (const [dx, dy] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) { g.fillStyle = '#e1c37a'; U.circle(g, dx, dy, 5); g.fill(); } g.fillStyle = '#e63946'; g.fillRect(0, -3, 8, 5); g.fillStyle = '#333'; g.fillRect(-0.6, -7, 1.4, 10); break;
        case 'ball': { const r = 9; for (let k = 0; k < 6; k++) { g.fillStyle = ['#ff4d6d', '#fff', '#4cc9f0', '#fff', '#ffd23f', '#fff'][k]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, k * TAU / 6, (k + 1) * TAU / 6); g.fill(); } g.strokeStyle = 'rgba(0,0,0,.25)'; U.circle(g, 0, 0, r); g.stroke(); break; }
        case 'surf': g.save(); g.rotate(0.6); g.fillStyle = C; g.beginPath(); g.ellipse(0, 0, 8, 22, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(-1.2, -20, 2.4, 40); g.restore(); break;
        case 'tiki': g.fillStyle = '#7a4a22'; g.fillRect(-13, -9, 26, 24); g.fillStyle = '#d9a441'; g.beginPath(); g.moveTo(-18, -4); g.lineTo(0, -22); g.lineTo(18, -4); g.lineTo(14, 2); g.lineTo(-14, 2); g.fill(); g.strokeStyle = '#a97a1f'; g.lineWidth = 1.2; for (let k = -12; k <= 12; k += 4) { g.beginPath(); g.moveTo(k, 2); g.lineTo(k * 0.15, -20); g.stroke(); } g.fillStyle = '#3a2410'; g.fillRect(-4, 4, 8, 11); g.fillStyle = '#ff7b00'; U.circle(g, 14, -2, 2.4); g.fill(); break;
        case 'star': g.fillStyle = '#ff7f50'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 11, a = k * TAU / 10 - 1.57; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); break;
        case 'xmark': g.strokeStyle = '#d62828'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, 10); g.moveTo(10, -10); g.lineTo(-10, 10); g.stroke(); g.fillStyle = '#6b4a2b'; g.fillRect(14, -2, 3, 18); g.fillStyle = '#9aa'; g.fillRect(11, 14, 9, 6); break;
        default: g.fillStyle = '#ffe9d6'; g.beginPath(); g.moveTo(-9, 4); g.quadraticCurveTo(0, -14, 9, 4); g.quadraticCurveTo(0, 9, -9, 4); g.fill(); g.strokeStyle = '#e8b9a0'; g.lineWidth = 1; for (let k = -5; k <= 5; k += 3) { g.beginPath(); g.moveTo(k, 5); g.lineTo(k * 0.4, -6); g.stroke(); }
      }
    }));
  }
  const ITEMS = ['umbrella', 'umbrella', 'tiki', 'castle', 'fire', 'crab', 'chair', 'xmark'];

  // ------------------------------------------------------------ terrain: one ROUND island (oval) per icon group
  let isles = [];
  function build(g, icons, H) {
    isles = U.ovalGroups(icons, 135, 30);
    const O = (c, add, rough = 0.05) => (t) => { t.fillStyle = c; for (const o of isles) { const k = U.outCubic(U.clamp(o.grow, 0, 1)), rx = (o.rx + add) * k, ry = (o.ry + add) * k; if (rx < 2 || ry < 2) continue; t.save(); t.translate(o.cx, o.cy); t.scale(rx / 100, ry / 100); U.blob(t, 0, 0, 100, o.seed, rough, 48); t.fill(); t.restore(); } };
    H.layer(0.45, O('#8df0e8', 95, 0.08), 16);
    H.layer(0.85, O('#52d6e2', 42, 0.07), 5);
    H.layer(0.9, (t) => { O('#fff', 15)(t); t.globalCompositeOperation = 'destination-out'; O('#000', 6)(t); }, 0.7);
    H.layer(1, O('#d6bb72', 7));
    H.layer(1, O('#f5e3a6', 0));
    for (const o of isles) { const r = U.rng(o.seed + 2); g.fillStyle = 'rgba(185,145,70,.4)'; for (let i = 0; i < 40 + o.n * 20; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.95, x = o.cx + Math.cos(a) * o.rx * d, y = o.cy + Math.sin(a) * o.ry * d; g.fillRect(x, y, 2, 2); } }
    H.layer(1, O('#4fb53d', -24, 0.07));
    H.layer(1, O('#74d04f', -44, 0.08));
    // features + obstacles
    feats = []; obst = [];
    for (const o of isles) {
      const r = U.rng(o.seed + 5), want = { palm: 2 + Math.round(o.n * 0.8), item: 1 + Math.round(o.n * 0.35) }, got = { palm: 0, item: 0 }, ic = o.icons[0];
      for (let tries = 0; tries < 80 && (got.palm < want.palm || got.item < want.item); tries++) {
        const kind = got.palm < want.palm ? 'palm' : 'item', a = r() * TAU, d = (kind === 'palm' ? 0.62 : 0.8) + r() * 0.25, x = o.cx + Math.cos(a) * o.rx * d, y = o.cy + Math.sin(a) * o.ry * d;
        if (U.onIcon(o.icons, x, y, kind === 'palm' ? 14 : 8)) continue;
        if (feats.some((q) => Math.abs(q.x - x) < 40 && Math.abs(q.y - y) < 40)) continue;
        got[kind]++; feats.push(kind === 'palm' ? { k: 'palm', x, y, ic, sc: 0.8 + r() * 0.45, ph: r() * TAU } : { k: ITEMS[(r() * ITEMS.length) | 0], x, y, ic, ph: r() * TAU, v: (r() * 4) | 0 });
      }
      // obstacles: circles along the oval's long axis so boats keep off the whole island
      const n = Math.max(1, Math.round(Math.max(o.rx, o.ry) / Math.min(o.rx, o.ry))), horiz = o.rx >= o.ry, R = Math.min(o.rx, o.ry) + 30;
      for (let i = 0; i < n; i++) { const f = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2, L = (Math.max(o.rx, o.ry) - Math.min(o.rx, o.ry)); obst.push({ x: o.cx + (horiz ? f * L : 0), y: o.cy + (horiz ? 0 : f * L), r: R }); }
    }
    feats.sort((p, q) => p.y - q.y);
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ world
  function makeBg() {
    bgKey = E.w + 'x' + E.h;
    bg = U.cache(E.w, E.h, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0690e8'); gr.addColorStop(0.5, '#00a2e8'); gr.addColorStop(1, '#14b6f0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const r = U.rng(42);
      for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, rad = 60 + r() * 160, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(120,225,255,.10)' : 'rgba(0,60,170,.09)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    });
  }
  function init() {
    makeBg(); const r = U.rng(7);
    marks = Array.from({ length: Math.round(E.w * E.h / 15000) }, () => ({ x: r() * E.w, y: r() * E.h, len: 5 + r() * 9, ph: r() * TAU, sp: 0.4 + r() * 0.8 }));
    boats = ['sail', 'sail', 'pirate', 'navy'].map((type, i) => ({ type, x: r() * E.w, y: r() * E.h, a: r() * TAU, tx: r() * E.w, ty: r() * E.h, trail: [], t: 0, fire: 6 + i * 3 }));
    sharks = [0, 1].map((i) => ({ x: r() * E.w, y: r() * E.h, a: r() * TAU, tail: 0, tx: r() * E.w, ty: r() * E.h, off: r() * TAU, dir: i ? -1 : 1, food: null }));
    turtles = Array.from({ length: 3 }, () => ({ x: r() * E.w, y: r() * E.h, a: r() * TAU, ph: r() * TAU, tx: r() * E.w, ty: r() * E.h }));
    gulls = Array.from({ length: 5 }, () => ({ cx: r() * E.w, cy: r() * E.h, rad: 70 + r() * 90, a: r() * TAU, sp: 0.4 + r() * 0.4, ph: r() * TAU }));
    clouds = Array.from({ length: 3 }, () => ({ x: r() * E.w, y: r() * E.h, s: 0.7 + r() * 0.6, v: 6 + r() * 8, seed: (r() * 1e6) | 0 }));
  }
  init();

  function avoid(x, y, pad) {
    let vx = 0, vy = 0;
    for (const o of obst) { const R = o.r + pad, dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < R * 1.35) { const f = Math.pow(1 - d / (R * 1.35), 1.5) * 2; vx += (dx / (d || 1)) * f; vy += (dy / (d || 1)) * f; } }
    return [vx, vy];
  }
  function seaPoint() {
    for (let i = 0; i < 14; i++) { const x = 40 + Math.random() * (E.w - 80), y = 40 + Math.random() * (E.h - 80); if (obst.every((o) => U.dist(x, y, o.x, o.y) > o.r + 50)) return [x, y]; }
    return [Math.random() * E.w, Math.random() * E.h];
  }
  function steer(o, tx, ty, speed, turnRate, pad, dt) {
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy) || 1, [ax, ay] = avoid(o.x, o.y, pad);
    let want = Math.atan2(dy / d + ay * 2.2, dx / d + ax * 2.2), rate = turnRate;
    // look ahead: if land is in front, turn hard towards the side with open water
    const look = Math.max(50, speed * 1.6), hx = o.x + Math.cos(o.a) * look, hy = o.y + Math.sin(o.a) * look;
    for (const q of obst) { const ox = hx - q.x, oy = hy - q.y; if (ox * ox + oy * oy < (q.r + pad) * (q.r + pad)) { const side = Math.sign(Math.cos(o.a) * (q.y - o.y) - Math.sin(o.a) * (q.x - o.x)) || 1; want = o.a - side * 1.2; rate = turnRate * 2.5; break; } }
    o.a = U.turn(o.a, want, rate * dt);
    o.x += Math.cos(o.a) * speed * dt; o.y += Math.sin(o.a) * speed * dt;
    // never sail onto land: push back out to the shoreline
    for (const q of obst) { const ox = o.x - q.x, oy = o.y - q.y, dd = Math.hypot(ox, oy) || 1, lim = q.r * 0.9 + pad; if (dd < lim) { o.x = q.x + (ox / dd) * lim; o.y = q.y + (oy / dd) * lim; } }
    if (o.x < -60 || o.x > E.w + 60 || o.y < -60 || o.y > E.h + 60) { o.a += Math.PI; o.x = U.clamp(o.x, -55, E.w + 55); o.y = U.clamp(o.y, -55, E.h + 55); }
    return d;
  }
  const ripple = (x, y, max = 40, a = 0.5) => ripples.push({ x, y, r: 2, max, a, v: max * 1.1 });

  // ------------------------------------------------------------ creature drawing
  function drawBoat(g, b) {
    for (const p of b.trail) { g.fillStyle = `rgba(255,255,255,${0.35 * (1 - p.age / 3)})`; U.circle(g, p.x, p.y, 2 + p.age * 3); g.fill(); }
    g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    const pirate = b.type === 'pirate', navy = b.type === 'navy', L = pirate ? 40 : navy ? 44 : 30, W = pirate ? 14 : navy ? 15 : 11;
    g.fillStyle = 'rgba(0,40,80,.25)'; U.ellipse(g, 3, 5, L * 0.55, W * 0.6); g.fill();
    g.beginPath(); g.moveTo(L / 2, 0); g.quadraticCurveTo(L * 0.2, W / 2 + 1, -L / 2, W / 2.4); g.lineTo(-L / 2, -W / 2.4); g.quadraticCurveTo(L * 0.2, -W / 2 - 1, L / 2, 0); g.closePath();
    g.fillStyle = pirate ? '#2b2118' : navy ? '#7b8794' : '#a8672f'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = pirate ? '#4a3626' : navy ? '#b6c0cb' : '#c98544'; U.ellipse(g, -2, 0, L * 0.3, W * 0.28); g.fill();
    const sw = Math.sin(E.time * 1.5 + b.x) * 1.2;
    g.beginPath(); g.moveTo(-L * 0.1, -1); g.quadraticCurveTo(L * 0.12, -W * 0.9 + sw, -L * 0.34, -W * 0.8); g.lineTo(-L * 0.3, 1); g.closePath(); g.fillStyle = pirate ? '#1b1b1b' : '#fff'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke();
    if (pirate) { g.fillStyle = '#fff'; U.circle(g, -L * 0.2, -W * 0.4, 1.8); g.fill(); }
    if (navy) { g.fillStyle = '#e63946'; g.fillRect(-L * 0.35, -2, 5, 4); g.fillStyle = '#555'; g.fillRect(L * 0.1, -2, 8, 4); }
    g.restore();
  }
  function drawShark(g, s) {
    g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.globalAlpha = 0.9; const w = Math.sin(s.tail) * 0.35;
    g.fillStyle = 'rgba(0,30,70,.18)'; U.ellipse(g, 6, 8, 34, 9); g.fill();
    g.save(); g.translate(-26, 0); g.rotate(w); g.fillStyle = '#5f7488'; g.beginPath(); g.moveTo(8, 0); g.lineTo(-16, -14); g.lineTo(-9, 0); g.lineTo(-13, 12); g.closePath(); g.fill(); g.restore();
    g.beginPath(); g.moveTo(38, 0); g.bezierCurveTo(22, -12, -6, -12, -28, -3 + w * 4); g.lineTo(-28, 3 + w * 4); g.bezierCurveTo(-6, 12, 22, 12, 38, 0); g.closePath(); g.fillStyle = '#6f8599'; g.fill();
    g.fillStyle = '#8aa0b3'; U.ellipse(g, 12, 0, 20, 5); g.fill(); g.fillStyle = '#566b7e';
    g.beginPath(); g.moveTo(14, -7); g.lineTo(2, -22); g.lineTo(-4, -8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(14, 7); g.lineTo(2, 22); g.lineTo(-4, 8); g.closePath(); g.fill();
    g.fillStyle = '#4a5f72'; g.beginPath(); g.moveTo(4, 0); g.lineTo(-12, -3); g.lineTo(-12, 3); g.closePath(); g.fill(); g.fillStyle = '#111'; U.circle(g, 28, -5, 1.5); g.fill(); U.circle(g, 28, 5, 1.5); g.fill();
    g.restore();
  }
  function drawTurtle(g, t) {
    g.save(); g.translate(t.x, t.y); g.rotate(t.a); g.globalAlpha = 0.92; const f = Math.sin(E.time * 1.4 + t.ph) * 0.5; g.fillStyle = '#4f9a58';
    for (const [sx, sy, ang] of [[8, -8, -0.8 + f], [8, 8, 0.8 - f], [-8, -7, -2.2 - f], [-8, 7, 2.2 + f]]) { g.save(); g.translate(sx, sy); g.rotate(ang); U.ellipse(g, 7, 0, 8, 3.2); g.fill(); g.restore(); }
    U.ellipse(g, 16, 0, 5.5, 4.5); g.fill(); g.fillStyle = '#111'; U.circle(g, 18.5, -2, 0.9); g.fill(); U.circle(g, 18.5, 2, 0.9); g.fill();
    g.fillStyle = '#7a5a2a'; U.ellipse(g, 0, 0, 14, 11); g.fill(); g.fillStyle = '#9a7436'; U.ellipse(g, 0, 0, 10, 8); g.fill();
    g.strokeStyle = '#6a4a1e'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -6); g.lineTo(-2, 0); g.lineTo(-5, 6); g.moveTo(5, -6); g.lineTo(2, 0); g.lineTo(5, 6); g.moveTo(-2, 0); g.lineTo(2, 0); g.stroke();
    g.restore();
  }
  function drawDolphin(g, d) {
    const p = d.t / d.dur; if (p < 0 || p > 1) return; const h = Math.sin(p * Math.PI), x = d.x0 + Math.cos(d.a) * d.dist * p, y = d.y0 + Math.sin(d.a) * d.dist * p;
    g.fillStyle = `rgba(0,40,90,${0.22 * (1 - h * 0.4)})`; U.ellipse(g, x + 8 * h, y + 10 * h, 24 * (1 - h * 0.2), 7); g.fill();
    g.save(); g.translate(x, y - h * 26); g.rotate(d.a); const s = 0.9 + h * 0.7; g.scale(s, s);
    const arc = Math.sin(p * Math.PI * 2) * 3;
    g.fillStyle = '#4f7aa6'; g.beginPath(); g.moveTo(24, 0); g.bezierCurveTo(14, -8, -6, -8, -20, -1 + arc * 0.3); g.lineTo(-20, 1 + arc * 0.3); g.bezierCurveTo(-6, 8, 14, 8, 24, 0); g.fill();
    g.fillStyle = '#cfe0f0'; U.ellipse(g, 4, 0, 16, 3.4); g.fill();
    g.fillStyle = '#3f648c'; g.beginPath(); g.moveTo(-20, 0); g.lineTo(-30, -9 + arc); g.lineTo(-26, 0); g.lineTo(-30, 9 + arc); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(8, -5); g.lineTo(0, -15); g.lineTo(-3, -5); g.fill(); g.beginPath(); g.moveTo(8, 5); g.lineTo(0, 15); g.lineTo(-3, 5); g.fill();
    g.fillStyle = '#3f648c'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-9, -2); g.lineTo(-9, 2); g.fill();
    g.fillStyle = '#111'; U.circle(g, 17, -3.5, 1.1); g.fill(); U.circle(g, 17, 3.5, 1.1); g.fill();
    g.restore();
  }
  function drawSub(g) {
    if (!sub) return; const s = sub;
    if (s.state === 'under' || s.state === 'peri') {
      g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.fillStyle = 'rgba(0,30,90,.28)'; U.ellipse(g, 0, 0, 36, 10); g.fill(); g.restore();
      if (s.state === 'peri') { g.fillStyle = '#2c3e50'; U.circle(g, s.x, s.y, 3); g.fill(); g.fillRect(s.x - 1, s.y - 8, 2, 8); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; U.circle(g, s.x, s.y, 6 + Math.sin(E.time * 4) * 1.5); g.stroke(); }
      return;
    }
    g.save(); g.translate(s.x, s.y); g.rotate(s.a);
    g.fillStyle = 'rgba(0,30,90,.3)'; U.ellipse(g, 4, 7, 38, 12); g.fill();
    g.fillStyle = '#e0b100'; U.ellipse(g, 0, 0, 38, 11); g.fill(); g.fillStyle = '#ffd60a'; U.ellipse(g, -1, -1.5, 36, 8.5); g.fill(); g.fillStyle = '#fff3a0'; U.ellipse(g, 0, -4, 28, 2); g.fill();
    g.fillStyle = '#c99a00'; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-44, -9); g.lineTo(-40, 0); g.lineTo(-44, 9); g.closePath(); g.fill();
    g.save(); g.translate(-42, 0); g.rotate(E.time * 20); g.fillStyle = 'rgba(60,40,0,.7)'; g.fillRect(-1, -7, 2, 14); g.restore();
    g.fillStyle = '#e0b100'; g.beginPath(); g.roundRect(-8, -6, 18, 12, 4); g.fill(); g.fillStyle = '#ffd60a'; g.beginPath(); g.roundRect(-7, -5, 16, 9, 3); g.fill();
    g.fillStyle = '#4cc9f0'; for (const x of [18, 24, 29]) { U.circle(g, x, 0, 2.6); g.fill(); g.strokeStyle = '#8a6d00'; g.lineWidth = 1; g.stroke(); }
    g.fillStyle = '#8a6d00'; U.circle(g, 2, 0, 4.2); g.fill(); g.fillStyle = '#ff9f1c'; U.circle(g, 2 + Math.sin(E.time * 6) * 0.6, -1, 2.2); g.fill();
    g.restore();
    const wave = Math.sin(E.time * 8) * 4; g.strokeStyle = '#ff9f1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, s.y - 2); g.lineTo(s.x + 3, s.y - 9 + wave); g.stroke();
  }
  function drawGull(g, b) {
    const x = b.cx + Math.cos(b.a) * b.rad, y = b.cy + Math.sin(b.a) * b.rad, ang = b.a + Math.PI / 2, flap = Math.sin(E.time * 9 + b.ph);
    for (const [ox, oy, al] of [[22, 34, 0.12], [0, 0, 1]]) {
      g.save(); g.translate(x + ox, y + oy); g.rotate(ang); g.globalAlpha = al; g.fillStyle = al < 1 ? '#003' : '#fff';
      U.ellipse(g, -6 * (1 - Math.abs(flap) * 0.3), 0, 9 * (0.5 + Math.abs(flap) * 0.5), 3, 0.2 * flap); g.fill(); U.ellipse(g, 6 * (1 - Math.abs(flap) * 0.3), 0, 9 * (0.5 + Math.abs(flap) * 0.5), 3, -0.2 * flap); g.fill();
      U.ellipse(g, 0, 0, 3, 8); g.fill(); if (al === 1) { g.fillStyle = '#f5a623'; g.fillRect(-0.8, -11, 1.6, 3); } g.restore();
    }
  }
  function drawDuck(g) {
    const m = E.mouse, p = m.power; if (p < 0.03) return; const sp = Math.hypot(m.vx, m.vy), a = sp > 20 ? Math.atan2(m.vy, m.vx) : -Math.PI / 2;
    g.save(); g.translate(m.x, m.y); g.globalAlpha = p; g.rotate(a);
    g.fillStyle = 'rgba(0,40,80,.25)'; U.ellipse(g, 3, 4, 12, 9); g.fill(); g.fillStyle = '#ffd60a'; U.ellipse(g, -2, 0, 11, 8.5); g.fill();
    g.fillStyle = '#f2b800'; U.ellipse(g, -6, -3, 5, 2.5, 0.3); g.fill(); U.ellipse(g, -6, 3, 5, 2.5, -0.3); g.fill();
    g.fillStyle = '#ffe14d'; U.circle(g, 8, 0, 6); g.fill(); g.fillStyle = '#ff8c1a'; U.ellipse(g, 14, 0, 3.5, 2.6); g.fill(); g.fillStyle = '#111'; U.circle(g, 9, -3, 1); g.fill(); U.circle(g, 9, 3, 1); g.fill();
    g.restore();
  }
  function drawCloud(g, c, shadow) {
    const r = U.rng(c.seed); g.save(); if (shadow) g.translate(70, 95); g.fillStyle = shadow ? 'rgba(0,40,90,.07)' : 'rgba(255,255,255,.32)';
    for (let i = 0; i < 6; i++) { const a = r() * TAU, d = r() * 55 * c.s; U.circle(g, c.x + Math.cos(a) * d * 1.6, c.y + Math.sin(a) * d * 0.6, (26 + r() * 22) * c.s); g.fill(); } g.restore();
  }

  // ------------------------------------------------------------ update
  const sharkQuips = ['is that a duck?', 'it\'s a duck. I\'m 90% sure', 'I\'m not scared of a duck', 'duck. duck. SHARK.', 'why does it follow us?'];
  const turtleQuips = ['slow and steady...', 'no rush', 'I saw dinosaurs. You are not one.', 'wow so fast'];
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick();
    const m = E.mouse, t = E.time;
    for (const b of boats) {
      const d = steer(b, b.tx, b.ty, b.type === 'pirate' ? 48 : 38, 1.1, 14, dt); b.t += dt;
      if (d < 50 || b.t > 25) { [b.tx, b.ty] = seaPoint(); b.t = 0; }
      b.trail.push({ x: b.x - Math.cos(b.a) * 14, y: b.y - Math.sin(b.a) * 14, age: 0 }); for (const p of b.trail) p.age += dt; while (b.trail.length && b.trail[0].age > 3) b.trail.shift();
      if (b.type === 'pirate') { const navy = boats.find((o) => o.type === 'navy'); b.fire -= dt;
        if (navy && b.fire < 0 && U.dist(b.x, b.y, navy.x, navy.y) < 380) { b.fire = 9 + Math.random() * 6; balls.push({ x0: b.x, y0: b.y, x1: navy.x + U.rand(-45, 45), y1: navy.y + U.rand(-45, 45), t: 0 }); E.say(b.x, b.y, 'FIRE!', 1.8); setTimeout(() => E.say(navy.x, navy.y, 'Missed me!', 2), 1000); } else if (b.fire < -1) b.fire = 3; }
    }
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.t += dt / 0.9; if (b.t >= 1) { ripple(b.x1, b.y1, 60, 0.8); ripple(b.x1, b.y1, 36, 0.8); balls.splice(i, 1); } }
    idleT = Math.hypot(m.vx, m.vy) < 6 && m.power > 0.6 ? idleT + dt : 0; quipCool -= dt;
    for (const s of sharks) {
      let tx, ty, sp = 42;
      if (s.food) { tx = s.food.x; ty = s.food.y; sp = 110; s.food.t -= dt; if (s.food.t < 0) s.food = null; }
      else if (m.power > 0.3) { const oa = s.off + t * 0.8 * s.dir; tx = m.x + Math.cos(oa) * 105; ty = m.y + Math.sin(oa) * 105; sp = 85; }
      else { tx = s.tx; ty = s.ty; if (U.dist(s.x, s.y, tx, ty) < 60) [s.tx, s.ty] = seaPoint(); }
      steer(s, tx, ty, sp, 2.2, 0, dt); s.tail += dt * (sp / 8); if (Math.random() < dt * 0.6 && sp > 60) ripple(s.x - Math.cos(s.a) * 25, s.y - Math.sin(s.a) * 25, 18, 0.25);
    }
    if (idleT > 6 && quipCool < 0) { const s = U.pick(sharks); E.say(s.x, s.y, U.pick(sharkQuips), 3.5); quipCool = 14; idleT = 0; }
    for (const tt of turtles) { if (m.power > 0.5 && U.dist(tt.x, tt.y, m.x, m.y) < 220) { tt.tx = m.x; tt.ty = m.y; } else if (U.dist(tt.x, tt.y, tt.tx, tt.ty) < 40) [tt.tx, tt.ty] = seaPoint(); steer(tt, tt.tx, tt.ty, 16, 0.7, 0, dt); if (Math.random() < dt * 0.015 && quipCool < 0) { E.say(tt.x, tt.y, U.pick(turtleQuips), 3.5); quipCool = 10; } }
    for (const gl of gulls) gl.a += gl.sp * dt;
    for (const c of clouds) { c.x += c.v * dt; if (c.x > E.w + 200) c.x = -200; }
    rippleT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 40 && rippleT < 0) { ripple(m.x, m.y, 36, 0.4); rippleT = 0.25; }
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += r.v * dt; if (r.r > r.max) ripples.splice(i, 1); }
    jumpT -= dt; if (jumpT < 0) { const [x, y] = seaPoint(); jumps.push({ x, y, t: 0, a: Math.random() * TAU }); ripple(x, y, 28, 0.6); jumpT = 3 + Math.random() * 5; }
    for (let i = jumps.length - 1; i >= 0; i--) { const j = jumps[i]; j.t += dt / 0.9; if (j.t >= 1) { ripple(j.x + Math.cos(j.a) * 40, j.y + Math.sin(j.a) * 40, 32, 0.6); jumps.splice(i, 1); } }
    // dolphins
    dolT -= dt;
    if (dolT < 0) { dolT = U.rand(12, 24); const [x, y] = seaPoint(), a = Math.random() * TAU; for (let i = 0; i < 3; i++) dolphins.push({ x0: x + Math.cos(a + 1.57) * i * 36, y0: y + Math.sin(a + 1.57) * i * 36, a: a + U.rand(-0.15, 0.15), dist: 150, t: -i * 0.28, dur: 1.15, splashed: 0 }); }
    for (let i = dolphins.length - 1; i >= 0; i--) { const d = dolphins[i]; d.t += dt;
      if (d.t > 0 && !d.splashed) { d.splashed = 1; ripple(d.x0, d.y0, 40, 0.7); for (let k = 0; k < 8; k++) spray.push({ x: d.x0, y: d.y0, vx: U.rand(-50, 50), vy: U.rand(-80, -20), t: 0 }); if (quipCool < 0 && Math.random() < 0.3) { E.say(d.x0, d.y0, U.pick(['eeeee!', 'so long, and thanks for all the fish', 'wheee']), 2); quipCool = 6; } }
      if (d.t >= d.dur) { const ex = d.x0 + Math.cos(d.a) * d.dist, ey = d.y0 + Math.sin(d.a) * d.dist; ripple(ex, ey, 46, 0.7); for (let k = 0; k < 8; k++) spray.push({ x: ex, y: ey, vx: U.rand(-50, 50), vy: U.rand(-80, -20), t: 0 }); dolphins.splice(i, 1); } }
    for (let i = spray.length - 1; i >= 0; i--) { const p = spray[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; if (p.t > 0.6) spray.splice(i, 1); }
    // submarine
    subT -= dt;
    if (!sub && subT < 0) { const side = Math.random() < 0.5; sub = { x: side ? -50 : E.w + 50, y: U.rand(80, E.h - 80), a: side ? 0 : Math.PI, state: 'under', t: 0, tx: side ? E.w + 80 : -80, ty: U.rand(80, E.h - 80), life: 0 }; }
    if (sub) { const s = sub; s.t += dt; s.life += dt; steer(s, s.tx, s.ty, s.state === 'surf' ? 24 : 34, 0.8, 8, dt); s.x = U.clamp(s.x, -90, E.w + 90);
      if (s.state === 'under' && s.t > 7) { s.state = 'peri'; s.t = 0; } else if (s.state === 'peri' && s.t > 4) { s.state = 'surf'; s.t = 0; ripple(s.x, s.y, 70, 0.7); E.say(s.x, s.y, U.pick(['Ping.', 'yellow submarine!', 'we all live in a...', 'periscope up, desktop clear']), 3); }
      else if (s.state === 'surf' && s.t > 8) { s.state = 'under'; s.t = 0; ripple(s.x, s.y, 70, 0.7); }
      if (s.life > 12 && (s.x < -60 || s.x > E.w + 60)) { sub = null; subT = U.rand(50, 90); }
      if (sub && sub.life > 70) { sub = null; subT = U.rand(50, 90); } }
  }

  // ------------------------------------------------------------ draw
  function draw(g) {
    const t = E.time;
    g.drawImage(bg, 0, 0, E.w, E.h);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (const m of marks) { const a = (Math.sin(t * m.sp + m.ph) + 1) / 2; if (a < 0.1) continue; g.globalAlpha = a * 0.5; g.beginPath(); g.arc(m.x + Math.sin(t * 0.1 + m.ph) * 6, m.y, m.len, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
    g.globalAlpha = 1;
    for (const r of ripples) { g.strokeStyle = `rgba(255,255,255,${r.a * (1 - r.r / r.max)})`; g.lineWidth = 2; U.circle(g, r.x, r.y, r.r); g.stroke(); }
    for (const tt of turtles) drawTurtle(g, tt);
    for (const s of sharks) drawShark(g, s);
    for (const s of [sub]) if (s && s.state !== 'surf') drawSub(g);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    // features (palms sway)
    for (const f of feats) {
      const k = U.outBack(U.clamp(f.ic.grow, 0, 1)); if (k < 0.05) continue;
      g.save(); g.translate(f.x, f.y); g.scale(k, k);
      if (f.k === 'palm') { g.rotate(Math.sin(t * 0.9 + f.ph) * 0.08 + f.ph); g.scale(f.sc, f.sc); g.drawImage(palm, -55, -55); }
      else if (f.k === 'fire') { g.fillStyle = '#777'; for (let q = 0; q < 7; q++) { U.circle(g, Math.cos(q * 0.9) * 8, Math.sin(q * 0.9) * 8, 3); g.fill(); } const fl = 5 + Math.sin(t * 14 + f.ph) * 1.4; g.fillStyle = '#ff8a00'; U.circle(g, 0, 0, fl + 1.5); g.fill(); g.fillStyle = '#ffd400'; U.circle(g, 0, 0, fl - 1); g.fill(); for (let q = 0; q < 4; q++) { const p = (t * 0.5 + q / 4) % 1; g.fillStyle = `rgba(90,90,90,${0.35 * (1 - p)})`; U.circle(g, 4 + p * 14 + Math.sin(p * 6 + q) * 3, -4 - p * 22, 3 + p * 6); g.fill(); } }
      else if (f.k === 'crab') { const cx = Math.sin(t * 0.9 + f.ph) * 14; g.strokeStyle = '#d6451f'; g.lineWidth = 1.5; for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(cx - 5, q * 3); g.lineTo(cx - 10, q * 4 + Math.sin(t * 12 + q) * 2); g.moveTo(cx + 5, q * 3); g.lineTo(cx + 10, q * 4 + Math.cos(t * 12 + q) * 2); g.stroke(); } g.fillStyle = '#ef5a2a'; U.ellipse(g, cx, 0, 6, 4.5); g.fill(); U.circle(g, cx - 8, -6 + Math.sin(t * 5) * 1.5, 3); g.fill(); U.circle(g, cx + 8, -6 - Math.sin(t * 5) * 1.5, 3); g.fill(); g.fillStyle = '#fff'; U.circle(g, cx - 2, -4, 1.2); g.fill(); U.circle(g, cx + 2, -4, 1.2); g.fill(); }
      else g.drawImage(item(f.k, f.v || 0), -40, -40);
      g.restore();
    }
    for (const b of boats) drawBoat(g, b);
    for (const b of balls) { const x = U.lerp(b.x0, b.x1, b.t), y = U.lerp(b.y0, b.y1, b.t), h = Math.sin(b.t * Math.PI) * 26; g.fillStyle = 'rgba(0,30,70,.3)'; U.circle(g, x, y, 3); g.fill(); g.fillStyle = '#222'; U.circle(g, x, y - h, 3.4); g.fill(); }
    for (const j of jumps) { const x = j.x + Math.cos(j.a) * 40 * j.t, y = j.y + Math.sin(j.a) * 40 * j.t, h = Math.sin(j.t * Math.PI), sc = 0.7 + h * 0.8; g.save(); g.translate(x, y - h * 18); g.rotate(j.a); g.scale(sc, sc); g.fillStyle = '#d7e3ee'; U.ellipse(g, 0, 0, 8, 3); g.fill(); g.beginPath(); g.moveTo(-7, 0); g.lineTo(-13, -4); g.lineTo(-13, 4); g.fill(); g.restore(); }
    for (const d of dolphins) drawDolphin(g, d);
    if (sub && sub.state === 'surf') drawSub(g);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (const p of spray) { g.globalAlpha = 1 - p.t / 0.6; U.circle(g, p.x, p.y, 2); g.fill(); } g.globalAlpha = 1;
    drawDuck(g);
    for (const c of clouds) drawCloud(g, c, true);
    for (const gl of gulls) drawGull(g, gl);
    for (const c of clouds) drawCloud(g, c, false);
  }

  function click(x, y) { ripple(x, y, 70, 0.7); ripple(x, y, 45, 0.7); for (const s of sharks) s.food = { x, y, t: 3 }; E.say(x, y, U.pick(['free food?!', 'splash!', 'cannonball!', 'did someone say snacks']), 2.2); }
  return { update, draw, click, resize() { init(); terrain.tick(); } };
};

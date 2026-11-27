'use strict';
// SEA ISLANDS - top-down ocean. Icons that sit together merge into ONE island (beach, grass, palms,
// beach props). Dolphins jump, a yellow submarine surfaces, sharks circle your rubber-duck cursor.
// Big event: one "island" turns out to be a giant sea turtle - palm, sand and a seagull on its shell - that surfaces at
// an empty edge, swims around open water for a while and submerges again.
Modes.islands = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.3 + 20;
  let bg = null, bgKey = '', marks = [], feats = [], obst = [], boats = [], sharks = [], turtles = [], gulls = [], clouds = [];
  let ripples = [], balls = [], jumps = [], dolphins = [], sub = null, spray = [], subT = 14, dolT = 7, quipCool = 8, idleT = 0, rippleT = 0, jumpT = 3;
  let bigT = null, bigTT = 70, whale = null, whaleT = 30, mantas = [], school = [], frontT = 20;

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
  // more vegetation so islands don't all look alike
  const palm2 = U.sprite(110, (g) => {
    g.fillStyle = 'rgba(0,60,50,.25)'; U.ellipse(g, 7, 10, 28, 24); g.fill();
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.3; g.save(); g.rotate(a); g.fillStyle = k % 2 ? '#7cc243' : '#93d24e'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -11, 36, 3); g.quadraticCurveTo(18, 5, 0, 0); g.fill(); g.strokeStyle = 'rgba(40,90,20,.45)'; g.lineWidth = 1; for (let q = 6; q < 34; q += 4) { g.beginPath(); g.moveTo(q, 0); g.lineTo(q + 3, -5); g.stroke(); } g.restore(); }
    g.fillStyle = '#6a4a1e'; U.circle(g, 0, 0, 4); g.fill(); g.fillStyle = '#5a3a14'; for (const [x, y] of [[3, -2], [-3, 2], [2, 3]]) { U.circle(g, x, y, 2.6); g.fill(); }
  });
  const broad = U.sprite(100, (g) => {
    const r = U.rng(5); g.fillStyle = 'rgba(0,60,50,.28)'; U.circle(g, 8, 10, 30); g.fill();
    for (const [x, y, rr, c] of [[0, 0, 30, '#2f8a3a'], [-10, -6, 18, '#3fa548'], [9, -9, 16, '#3fa548'], [6, 8, 17, '#37983f'], [-7, -12, 10, '#5cc45a'], [8, -14, 8, '#5cc45a']]) { g.fillStyle = c; U.blob(g, x, y, rr, (r() * 1e6) | 0, 0.15, 14); g.fill(); }
  });
  const bush = U.sprite(60, (g) => {
    const r = U.rng(9); g.fillStyle = 'rgba(0,60,50,.25)'; U.circle(g, 5, 6, 16); g.fill(); g.fillStyle = '#2e7a34'; U.blob(g, 0, 0, 16, 12, 0.2, 12); g.fill(); g.fillStyle = '#3d9443'; U.blob(g, -3, -3, 10, 13, 0.2, 10); g.fill();
    for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * 12, x = Math.cos(a) * d, y = Math.sin(a) * d; g.fillStyle = i % 2 ? '#ff4d6d' : '#ff8fab'; for (let k = 0; k < 5; k++) { U.circle(g, x + Math.cos(k * 1.26) * 2.2, y + Math.sin(k * 1.26) * 2.2, 1.8); g.fill(); } g.fillStyle = '#ffd23f'; U.circle(g, x, y, 1); g.fill(); }
  });
  const banana = U.sprite(90, (g) => {
    g.fillStyle = 'rgba(0,60,50,.25)'; U.ellipse(g, 6, 8, 26, 22); g.fill();
    for (let k = 0; k < 6; k++) { g.save(); g.rotate(k / 6 * TAU + 0.5); g.fillStyle = k % 2 ? '#8ccf4a' : '#a4dc5c'; g.beginPath(); g.ellipse(18, 0, 18, 8, 0, 0, TAU); g.fill(); g.strokeStyle = '#6aa83a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(2, 0); g.lineTo(34, 0); g.stroke(); g.strokeStyle = 'rgba(60,110,30,.4)'; g.lineWidth = 0.8; for (let q = 8; q < 32; q += 4) { g.beginPath(); g.moveTo(q, 0); g.lineTo(q + 3, -7); g.moveTo(q, 0); g.lineTo(q + 3, 7); g.stroke(); } g.restore(); }
    g.fillStyle = '#e8c547'; for (let i = 0; i < 4; i++) { U.ellipse(g, 3 + i * 2, -2 + (i % 2) * 3, 3, 1.4, 0.6); g.fill(); }
  });
  const TREES = { palm: [palm, 55], palm2: [palm2, 55], tree: [broad, 50], bush: [bush, 30], banana: [banana, 45] };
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
        case 'moai': { // carved tiki statue (3/4 view): tall wooden face with a leaf crown
          const wood = ['#8a5a2b', '#7a4f26', '#94683a'][v % 3];
          g.fillStyle = 'rgba(60,40,0,.3)'; U.ellipse(g, 6, 18, 14, 6); g.fill();
          g.fillStyle = '#2f8a3a'; for (let k = -2; k <= 2; k++) { g.save(); g.translate(k * 4, -30); g.rotate(k * 0.35); U.ellipse(g, 0, -6, 3, 9); g.fill(); g.restore(); }
          g.fillStyle = wood; g.beginPath(); g.roundRect(-11, -30, 22, 50, 6); g.fill();
          g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(4, -30, 7, 50);
          g.fillStyle = '#3a2410'; g.fillRect(-12, -22, 24, 3); g.fillRect(-12, 6, 24, 3);
          g.fillStyle = '#f3e2b5'; U.ellipse(g, -5, -13, 4, 3.4); g.fill(); U.ellipse(g, 5, -13, 4, 3.4); g.fill();
          g.fillStyle = '#1b1008'; U.circle(g, -5, -13, 1.8); g.fill(); U.circle(g, 5, -13, 1.8); g.fill();
          g.fillStyle = '#5a3818'; g.beginPath(); g.moveTo(0, -11); g.lineTo(-3, -3); g.lineTo(3, -3); g.closePath(); g.fill();
          g.fillStyle = '#1b1008'; g.beginPath(); g.roundRect(-8, 0, 16, 5, 2); g.fill(); g.fillStyle = '#f3e2b5'; for (let k = -6; k <= 4; k += 3.4) g.fillRect(k, 0.6, 2, 2);
          g.fillStyle = '#c0392b'; g.fillRect(-11, 12, 22, 2); break;
        }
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
    // grass tufts and wild flowers all over the green
    g.lineCap = 'round';
    for (const o of isles) {
      const k = U.outCubic(U.clamp(o.grow, 0, 1)); if (k < 0.3) continue;
      const r = U.rng(o.seed + 9), gx = Math.max(0, o.rx - 34) * k, gy = Math.max(0, o.ry - 34) * k, n = Math.round(gx * gy / 120);
      for (let i = 0; i < n; i++) {
        const a = r() * TAU, d = Math.sqrt(r()), x = o.cx + Math.cos(a) * gx * d, y = o.cy + Math.sin(a) * gy * d;
        if (U.onIcon(o.icons, x, y, 2)) continue;
        if (r() < 0.12) { g.fillStyle = ['#fff6d5', '#ffd23f', '#ff8fab', '#c9a7ff'][(r() * 4) | 0]; for (let q = 0; q < 4; q++) { U.circle(g, x + Math.cos(q * 1.57) * 1.6, y + Math.sin(q * 1.57) * 1.6, 1.3); g.fill(); } g.fillStyle = '#ffb703'; U.circle(g, x, y, 0.9); g.fill(); continue; }
        const blades = 3 + ((r() * 3) | 0), h = 6 + r() * 8;
        g.strokeStyle = ['#2f8a28', '#3c9a32', '#86d957', '#a3e36b'][(r() * 4) | 0]; g.lineWidth = 1.6;
        for (let b = 0; b < blades; b++) { const bx = x + (b - blades / 2) * 1.6, lean = (b - blades / 2) * 0.9 + (r() - 0.5); g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + lean * 0.5, y - h * 0.6, bx + lean, y - h); g.stroke(); }
      }
    }
    // features + obstacles
    feats = []; obst = [];
    for (const o of isles) {
      const r = U.rng(o.seed + 5), ic = o.icons[0], mn = Math.min(o.rx, o.ry);
      const style = o.seed % 3; // 0 = palm beach, 1 = jungle isle, 2 = mixed
      const treeKinds = style === 0 ? ['palm', 'palm', 'palm2', 'bush'] : style === 1 ? ['tree', 'banana', 'palm2', 'tree', 'bush'] : ['palm', 'tree', 'banana', 'bush', 'palm2'];
      const nTrees = 3 + Math.round(o.n * 0.9), nBeach = 1 + Math.round(o.n * 0.3), nGrass = o.n > 2 && r() < 0.7 ? 1 : 0;
      const nHuts = o.n >= 3 ? 1 + Math.floor(o.n / 4) : o.n === 2 && r() < 0.5 ? 1 : 0, nTiki = o.n >= 8 ? 2 : o.n >= 4 ? 1 : 0, nSeals = o.n >= 2 ? 1 + (o.n >= 5 ? 1 : 0) + (r() < 0.4 ? 1 : 0) : r() < 0.3 ? 1 : 0;
      const at = (dIn) => { const a = r() * TAU; return [a, o.cx + Math.cos(a) * (o.rx - dIn), o.cy + Math.sin(a) * (o.ry - dIn)]; };
      const clear = (x, y, pad, sp) => !U.onIcon(o.icons, x, y, pad) && !feats.some((q) => Math.abs(q.x - x) < sp && Math.abs(q.y - y) < sp);
      for (let i = 0, made = 0; i < 80 && made < nHuts; i++) { const [, x, y] = at(40 + r() * mn * 0.3); if (!clear(x, y, 22, 50)) continue; made++; feats.push({ k: 'tiki', x, y, ic, ph: r() * TAU, v: (r() * 4) | 0 }); }
      for (let i = 0, made = 0; i < 80 && made < nTiki; i++) { const [, x, y] = at(36 + r() * mn * 0.3); if (!clear(x, y, 18, 44)) continue; made++; feats.push({ k: 'moai', x, y, ic, ph: r() * TAU, v: (r() * 3) | 0 }); }
      for (let i = 0, made = 0; i < 160 && made < nTrees; i++) { const [, x, y] = at(26 + r() * Math.max(10, mn * 0.45)); if (!clear(x, y, 6, 32)) continue; made++; const k = treeKinds[(r() * treeKinds.length) | 0]; feats.push({ k, x, y, ic, sc: 0.75 + r() * 0.4, ph: r() * TAU }); }
      for (let i = 0, made = 0; i < 60 && made < nBeach; i++) { const [a, x, y] = at(10 + r() * 6); if (!clear(x, y, 8, 34)) continue; made++; const kind = U.pick(['umbrella', 'umbrella', 'castle', 'crab', 'star', 'surf', 'towel']); feats.push({ k: kind, x, y, ic, ph: r() * TAU, v: (r() * 4) | 0, out: a });
        if (kind === 'umbrella') feats.push({ k: 'chair', x: x + Math.cos(a + 1.2) * 16, y: y + Math.sin(a + 1.2) * 16, ic, v: (r() * 4) | 0, rot: a + Math.PI / 2, ph: 0 }); }
      for (let i = 0, made = 0; i < 40 && made < nGrass; i++) { const [, x, y] = at(36 + r() * mn * 0.25); if (!clear(x, y, 20, 46)) continue; made++; feats.push({ k: U.pick(['fire', 'fire', 'xmark']), x, y, ic, ph: r() * TAU, v: (r() * 4) | 0 }); }
      for (let i = 0, made = 0; i < 60 && made < nSeals; i++) { const [a, x, y] = at(6 + r() * 8); if (!clear(x, y, 12, 40)) continue; made++; feats.push({ k: 'seal', x, y, ic, ph: r() * TAU, out: a, v: (r() * 3) | 0, bark: U.rand(8, 30), barking: 0 }); }
      // obstacle = the island's own oval: sand edge (+7) and the blob outline's worst-case bulge (~13%)
      obst.push({ x: o.cx, y: o.cy, rx: (o.rx + 7) * 1.13, ry: (o.ry + 7) * 1.13 });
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
    clouds = Array.from({ length: 6 }, () => ({ x: r() * E.w, y: r() * E.h, s: 0.7 + r() * 0.7, v: 6 + r() * 8, seed: (r() * 1e6) | 0 }));
    mantas = [0, 1].map(() => ({ x: r() * E.w, y: r() * E.h, a: r() * TAU, tx: r() * E.w, ty: r() * E.h, ph: r() * TAU }));
    school = Array.from({ length: 26 }, () => ({ x: E.w * 0.5 + (r() - 0.5) * 80, y: E.h * 0.5 + (r() - 0.5) * 80, a: r() * TAU, ph: r() * TAU })); school.tx = r() * E.w; school.ty = r() * E.h;
  }
  init();

  // obstacles are ovals: k < 1 means (x, y) is within `pad` px of the island
  const ovalK = (q, x, y, pad) => Math.hypot((x - q.x) / Math.max(4, q.rx + pad), (y - q.y) / Math.max(4, q.ry + pad));
  const onLand = (x, y, pad = 0) => obst.some((q) => ovalK(q, x, y, pad) < 1);
  function avoid(x, y, pad) {
    let vx = 0, vy = 0;
    for (const q of obst) {
      const k = ovalK(q, x, y, pad); if (k >= 1.35) continue;
      const ax = Math.max(4, q.rx + pad), ay = Math.max(4, q.ry + pad), nx = (x - q.x) / (ax * ax), ny = (y - q.y) / (ay * ay), nl = Math.hypot(nx, ny) || 1, f = Math.pow(1 - k / 1.35, 1.5) * 2;
      vx += (nx / nl) * f; vy += (ny / nl) * f;
    }
    return [vx, vy];
  }
  function seaPoint(pad = 50) {
    for (let i = 0; i < 30; i++) { const x = 40 + Math.random() * (E.w - 80), y = 40 + Math.random() * (E.h - 80); if (!onLand(x, y, pad)) return [x, y]; }
    return [Math.random() * E.w, Math.random() * E.h];
  }
  // a straight run (dolphin jump, flying fish) that stays over open water the whole way
  function seaRun(dist, pad) {
    for (let i = 0; i < 40; i++) {
      const [x, y] = seaPoint(pad), a = Math.random() * TAU; let ok = true;
      for (let s = 0; s <= 6 && ok; s++) { const px = x + Math.cos(a) * dist * s / 6, py = y + Math.sin(a) * dist * s / 6; if (onLand(px, py, pad) || px < 20 || py < 20 || px > E.w - 20 || py > E.h - 20) ok = false; }
      if (ok) return [x, y, a];
    }
    return null;
  }
  function steer(o, tx, ty, speed, turnRate, pad, dt) {
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy) || 1, [ax, ay] = avoid(o.x, o.y, pad);
    let want = Math.atan2(dy / d + ay * 2.2, dx / d + ax * 2.2), rate = turnRate;
    // look ahead: if land is in front, commit to ONE side until it is past (no oscillating at the shore)
    const look = Math.max(50, speed * 1.6), hx = o.x + Math.cos(o.a) * look, hy = o.y + Math.sin(o.a) * look;
    let blocker = null;
    for (const q of obst) if (ovalK(q, hx, hy, pad) < 1) { blocker = q; break; }
    if (blocker) {
      if (!(o.avoidT > 0)) { o.avoidSide = Math.sign(Math.cos(o.a) * (blocker.y - o.y) - Math.sin(o.a) * (blocker.x - o.x)) || 1; o.avoidT = 1.8; }
      o.avoidT -= dt; want = o.a - o.avoidSide * 1.4; rate = turnRate * 2.5;
    } else o.avoidT = 0;
    o.a = U.turn(o.a, want, rate * dt);
    o.x += Math.cos(o.a) * speed * dt; o.y += Math.sin(o.a) * speed * dt;
    // never sail onto land: push back out to the shoreline
    for (const q of obst) { const k = ovalK(q, o.x, o.y, pad * 0.7); if (k < 1) { if (k < 0.05) { o.x = q.x + q.rx + pad; continue; } o.x = q.x + (o.x - q.x) / k; o.y = q.y + (o.y - q.y) / k; } }
    if (o.x < -60 || o.x > E.w + 60 || o.y < -60 || o.y > E.h + 60) { o.a += Math.PI; o.x = U.clamp(o.x, -55, E.w + 55); o.y = U.clamp(o.y, -55, E.h + 55); }
    // a goal on the far side of an island is replaced instead of jiggling against it forever
    if (o.lastD == null || d < o.lastD - 3) { o.lastD = d; o.stuck = 0; }
    else { o.stuck = (o.stuck || 0) + dt; if (o.stuck > 5 && o.tx != null) { const p = seaPoint(pad); if (p) { o.tx = p[0]; o.ty = p[1]; } o.stuck = 0; o.lastD = Infinity; } }
    return d;
  }
  function separate(dt) {
    const L = [];
    for (const b of boats) L.push([b, b.type === 'sail' ? 22 : 28]);
    for (const s of sharks) L.push([s, 30]);
    for (const tt of turtles) L.push([tt, 18]);
    if (sub && sub.state === 'surf') L.push([sub, 40]);
    if (whale) L.push([whale, 70]);
    if (bigT && bigT.surf > 0.3) L.push([bigT, 100]);
    const k = Math.min(1, dt * 5);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const [a, ra] = L[i], [b, rb] = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = ra + rb;
      if (d >= min) continue;
      const push = (min - d) * k, wa = a === bigT ? 0 : b === bigT ? 1 : rb / (ra + rb), wb = 1 - wa, nx = dx / d, ny = dy / d;
      a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * wb; b.y += ny * push * wb;
      if (d < min * 0.5) for (const o of [a, b]) if (o.tx != null && o !== whale && o !== sub) [o.tx, o.ty] = seaPoint(); // jammed (narrow channel): both head somewhere else
    }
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
    const x = b.cx + Math.cos(b.a) * b.rad, y = b.cy + Math.sin(b.a) * b.rad, ang = b.a + Math.PI, flap = Math.sin(E.time * 9 + b.ph);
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
  function drawWhale(g, w) {
    const a = 0.3 + w.surf * 0.65, sw = Math.sin(w.tail) * 0.25; g.save(); g.translate(w.x, w.y); g.rotate(w.a); g.globalAlpha = a;
    if (w.surf > 0.4) { g.fillStyle = `rgba(255,255,255,${(w.surf - 0.4) * 0.6})`; U.ellipse(g, 0, 0, 74, 26); g.fill(); }
    g.save(); g.translate(-52, 0); g.rotate(sw); g.fillStyle = '#34506a'; g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(-10, -8, -22, -26); g.quadraticCurveTo(-16, -6, -18, 0); g.quadraticCurveTo(-16, 6, -22, 26); g.quadraticCurveTo(-10, 8, 6, 0); g.fill(); g.restore();
    g.fillStyle = '#3d5a76'; g.beginPath(); g.moveTo(62, 0); g.bezierCurveTo(56, -22, -10, -22, -54, -4); g.lineTo(-54, 4); g.bezierCurveTo(-10, 22, 56, 22, 62, 0); g.fill();
    g.fillStyle = '#34506a'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(22, sd * 14); g.quadraticCurveTo(8, sd * 40, -4, sd * 38); g.quadraticCurveTo(4, sd * 22, 6, sd * 14); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; U.ellipse(g, 20, -6, 26, 5); g.fill(); g.fillStyle = 'rgba(200,210,220,.5)'; for (const [x, y] of [[40, 6], [44, -4], [30, 9], [-20, -6]]) { U.circle(g, x, y, 1.8); g.fill(); }
    g.fillStyle = '#1e2e40'; U.ellipse(g, 32, 0, 2.5, 1.5); g.fill(); g.restore();
  }
  // ------------------------------------------------------------ big event: the turtle island
  // A shadow appears at a screen edge where there is no icon or island, surfaces, swims around open sea for 10-15 s,
  // then submerges as one big shadow and fades into the deep. It is drawn below the islands.
  const BT_R = 104, BT_IN = 2, BT_RISE = 3, BT_DIVE = 3, BT_OUT = 2.5; // seconds: shadow fades in, rises, ..., dives, fades
  function btClear(x, y) { if (obst.some((q) => ovalK(q, x, y, BT_R + 24) < 1)) return false; return !U.onIcon(E.icons, x, y, BT_R + 20); }
  const btInside = (x, y) => x >= BT_R && y >= BT_R && x <= E.w - BT_R && y <= E.h - BT_R;
  const btLeg = (x, y, a, len) => { for (let d = 30; d <= len; d += 30) { const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (!btInside(px, py) || !btClear(px, py)) return false; } return true; };
  // a heading with open water ahead, preferring a gentle turn
  function btHeading(x, y, a) {
    for (const len of [260, 150, 70]) { const ok = []; for (let k = -11; k <= 12; k++) { const h = a + k * TAU / 24; if (btLeg(x, y, h, len)) ok.push([Math.abs(k) + Math.random() * 5, h]); }
      if (ok.length) return ok.sort((p, q) => p[0] - q[0])[0][1]; }
    return a + Math.PI;
  }
  function btSpawn() {
    const spots = [], m = BT_R + 4;
    for (let x = m; x <= E.w - m; x += 40) spots.push([x, m, Math.PI / 2], [x, E.h - m, -Math.PI / 2]);
    for (let y = m; y <= E.h - m; y += 40) spots.push([m, y, 0], [E.w - m, y, Math.PI]);
    const open = spots.filter(([x, y]) => btClear(x, y) && [-0.8, 0, 0.8].some((d) => btLeg(x, y, Math.atan2(E.h / 2 - y, E.w / 2 - x) + d, 210)));
    if (!open.length) return null;
    const [x, y] = U.pick(open), a = btHeading(x, y, Math.atan2(E.h / 2 - y, E.w / 2 - x));
    return { x, y, a, want: a, t: 0, swim: U.rand(10, 15), surf: 0, show: 0, ph: 0, said: false, seed: (Math.random() * 1e6) | 0 };
  }
  function updBigTurtle(dt) {
    bigTT -= dt;
    if (!bigT && bigTT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) bigTT = 3;
    if (!bigT && bigTT < 0) { bigT = btSpawn(); bigTT = bigT ? U.rand(150, 230) : 10; }
    const b = bigT; if (!b) return; b.t += dt; b.ph += dt * 1.6;
    const up = BT_IN + BT_RISE, dive = up + b.swim, end = dive + BT_DIVE + BT_OUT;
    if (b.t > BT_IN && b.t < dive && !btClear(b.x, b.y)) b.swim = Math.max(0, b.t - up); // icons moved onto it: dive now
    if (!btLeg(b.x, b.y, b.want, 120)) b.want = btHeading(b.x, b.y, b.a);
    b.a = U.turn(b.a, b.want, 0.9 * dt);
    const nx = b.x + Math.cos(b.a) * 30 * dt, ny = b.y + Math.sin(b.a) * 30 * dt;
    if (btClear(nx + Math.cos(b.a) * 24, ny + Math.sin(b.a) * 24) && btInside(nx, ny)) { b.x = nx; b.y = ny; } // else it paddles round on the spot
    const was = b.surf;
    b.surf = U.clamp(Math.min((b.t - BT_IN) / BT_RISE, 1 - (b.t - dive) / BT_DIVE), 0, 1);
    b.show = U.clamp(Math.min(b.t / BT_IN, (end - b.t) / BT_OUT), 0, 1);
    if (was < 0.6 && b.surf >= 0.6) { ripple(b.x, b.y, 140, 0.6); ripple(b.x, b.y, 100, 0.6); if (!b.said && quipCool < 0) { b.said = true; E.say(b.x, b.y - 80, U.pick(['Uh, captain? That island is moving.', 'Excuse me, coming through. I am a very slow island.', 'Do not mind me, just taking my palm tree for a swim.']), 3); quipCool = 8; } }
    if (was >= 0.6 && b.surf < 0.6) { ripple(b.x, b.y, 150, 0.6); ripple(b.x, b.y, 90, 0.7); }
    if (b.surf > 0.6 && Math.random() < dt * 3) ripple(b.x - Math.cos(b.a) * 90, b.y - Math.sin(b.a) * 90, 30, 0.35);
    if (b.t > end) bigT = null;
  }
  // submerged = ONE solid silhouette (shell, head, tail, flippers filled opaque on a half-size canvas, then blitted
  // see-through, so there are no overlapping layers and the edge comes out soft)
  let btShade = null;
  function drawBigShadow(g, b, alpha) {
    if (!btShade) { btShade = document.createElement('canvas'); btShade.width = 160; btShade.height = 130; }
    const q = btShade.getContext('2d'), f = Math.sin(b.ph) * 0.35;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 160, 130); q.setTransform(0.5, 0, 0, 0.5, 70, 65); q.fillStyle = '#022a50';
    const flip = (sx, sy, ang, L, W) => { q.save(); q.translate(sx, sy); q.rotate(ang); q.beginPath(); q.moveTo(0, -W * 0.5); q.quadraticCurveTo(L * 0.5, -W * 0.9, L, -W * 0.2); q.quadraticCurveTo(L * 0.6, W * 0.6, 0, W * 0.5); q.closePath(); q.fill(); q.restore(); };
    flip(46, -56, -1.05 + f, 70, 28); flip(46, 56, 1.05 - f, 70, 28); flip(-56, -46, -2.35 - f * 0.6, 44, 22); flip(-56, 46, 2.35 + f * 0.6, 44, 22);
    U.ellipse(q, 0, 0, 90, 73); q.fill(); U.ellipse(q, 96, 0, 30, 22); q.fill();
    q.beginPath(); q.moveTo(-80, -14); q.lineTo(-118, 0); q.lineTo(-80, 14); q.closePath(); q.fill();
    const k = 0.88 + 0.12 * b.surf; // a little smaller while it is deep
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(k, k); g.globalAlpha = alpha; g.drawImage(btShade, -140, -130, 320, 260); g.restore();
  }
  function drawBigTurtle(g, b, t) {
    const S = b.surf, f = Math.sin(b.ph) * 0.35;
    // the top half of the dive swaps the turtle for its shadow; below that there is only the shadow
    const art = U.smooth(U.clamp(S * 2 - 1, 0, 1));
    if (S < 1) drawBigShadow(g, b, 0.45 * b.show * Math.min(1, (1 - S) * 2));
    g.save(); g.translate(b.x, b.y + Math.sin(E.time * 2.6 + b.seed * 0.13) * (4 * S)); g.rotate(b.a); // bobs on the surface
    // ---------------- surfaced: the island turtle ----------------
    if (art > 0.01) {
      g.globalAlpha = art; // smooth rise / fade
      // water: a darker submerged skirt, a foam collar broken into lumps, a bow wave and a V wake
      g.fillStyle = 'rgba(10,70,100,.35)'; U.ellipse(g, -4, 0, 104, 88); g.fill();
      g.fillStyle = `rgba(255,255,255,${0.55 * S})`; for (let k = 0; k < 22; k++) { const a = k / 22 * TAU, wob = Math.sin(t * 3 + k * 1.7) * 3; U.ellipse(g, Math.cos(a) * (92 + wob), Math.sin(a) * (76 + wob), 9 + (k % 3) * 3, 4, a + Math.PI / 2); g.fill(); }
      g.strokeStyle = `rgba(255,255,255,${0.5 * S})`; g.lineWidth = 2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-60, sd * 60); g.quadraticCurveTo(-140, sd * 90, -220, sd * 130); g.stroke(); g.beginPath(); g.moveTo(-80, sd * 46); g.quadraticCurveTo(-150, sd * 66, -210, sd * 92); g.stroke(); }
      g.fillStyle = `rgba(255,255,255,${0.6 * S})`; g.beginPath(); g.arc(118, 0, 26, -1.2, 1.2); g.arc(112, 0, 20, 1.2, -1.2, true); g.fill(); // bow wave
      // flippers: long front paddles, short rear ones; scaly, darker leading edge
      const flip = (sx, sy, ang, L, W) => { g.save(); g.translate(sx, sy); g.rotate(ang);
        g.fillStyle = '#3d6e46'; g.beginPath(); g.moveTo(0, -W * 0.5); g.quadraticCurveTo(L * 0.5, -W * 0.9, L, -W * 0.2); g.quadraticCurveTo(L * 0.6, W * 0.6, 0, W * 0.5); g.closePath(); g.fill();
        g.fillStyle = '#5a9462'; g.beginPath(); g.moveTo(2, -W * 0.25); g.quadraticCurveTo(L * 0.5, -W * 0.55, L * 0.92, -W * 0.15); g.quadraticCurveTo(L * 0.55, W * 0.35, 2, W * 0.3); g.closePath(); g.fill();
        g.fillStyle = 'rgba(40,80,50,.55)'; for (let q = 1; q < 6; q++) { U.ellipse(g, L * q / 6.5, -W * 0.05 + Math.sin(q) * 2, W * 0.13, W * 0.1); g.fill(); }
        g.strokeStyle = 'rgba(220,240,200,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4, -W * 0.4); g.quadraticCurveTo(L * 0.5, -W * 0.8, L * 0.95, -W * 0.22); g.stroke(); g.restore(); };
      flip(46, -56, -1.05 + f, 70, 26); flip(46, 56, 1.05 - f, 70, 26); flip(-56, -46, -2.35 - f * 0.6, 42, 20); flip(-56, 46, 2.35 + f * 0.6, 42, 20);
      // head: scaly plates, beak, eyes
      g.fillStyle = '#3d6e46'; U.ellipse(g, 98, 0, 26, 21); g.fill(); g.fillStyle = '#5a9462'; U.ellipse(g, 100, -2, 22, 16); g.fill();
      g.strokeStyle = 'rgba(40,80,50,.6)'; g.lineWidth = 1.2; for (const [x, y, r] of [[96, -8, 6], [96, 8, 6], [108, 0, 5], [88, 0, 6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
      g.fillStyle = '#c8b48a'; g.beginPath(); g.moveTo(118, -6); g.quadraticCurveTo(126, 0, 118, 6); g.closePath(); g.fill();
      g.fillStyle = '#111'; for (const sd of [-1, 1]) { U.circle(g, 108, sd * 10, 3); g.fill(); } g.fillStyle = '#fff'; for (const sd of [-1, 1]) { U.circle(g, 109, sd * 10 - 1, 1); g.fill(); }
      // shell: domed carapace with proper scutes (a vertebral row, costal plates either side, marginal rim), barnacles + moss
      const sg = g.createRadialGradient(-20, -18, 10, 0, 0, 90); sg.addColorStop(0, '#9a7a46'); sg.addColorStop(0.7, '#6e5430'); sg.addColorStop(1, '#4a3820'); g.fillStyle = sg; U.ellipse(g, 0, 0, 88, 72); g.fill();
      g.fillStyle = '#5a4428'; for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; g.save(); g.translate(Math.cos(a) * 80, Math.sin(a) * 65); g.rotate(a); g.beginPath(); g.moveTo(-3, -9); g.lineTo(7, -7); g.lineTo(7, 7); g.lineTo(-3, 9); g.closePath(); g.fill(); g.restore(); }
      const plate = (pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = '#3e2e18'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(255,230,170,.25)'; g.lineWidth = 1; g.stroke(); };
      for (let i = 0; i < 4; i++) { const x = 52 - i * 34; plate([[x, -16], [x - 12, -22], [x - 30, -20], [x - 34, 0], [x - 30, 20], [x - 12, 22], [x, 16], [x + 4, 0]], i % 2 ? '#86683c' : '#8e7042'); }
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 40 - i * 38; plate([[x, sd * 18], [x - 34, sd * 22], [x - 38, sd * 50], [x - 14, sd * 62], [x + 10, sd * 52]], '#7a5e36'); }
      g.fillStyle = 'rgba(255,240,200,.16)'; U.ellipse(g, -16, -24, 46, 18, -0.2); g.fill(); // wet shine
      g.fillStyle = 'rgba(90,150,70,.7)'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + 0.4; U.blob(g, Math.cos(a) * 74, Math.sin(a) * 60, 6 + (k % 3) * 2, k + 3, 0.4, 8); g.fill(); }
      g.fillStyle = '#d8d0c0'; for (const [x, y] of [[-60, -36], [-66, 28], [56, 40], [20, -58]]) { U.circle(g, x, y, 4); g.fill(); g.fillStyle = '#8a8070'; U.circle(g, x, y, 1.6); g.fill(); g.fillStyle = '#d8d0c0'; } // barnacles
      // the "island" on its back: a sandy cap with tide marks, tufts of grass, a palm and a seagull who has no idea
      g.fillStyle = '#cdb27a'; U.blob(g, 0, 0, 48, b.seed, 0.18, 22); g.fill(); g.fillStyle = '#e8d49a'; U.blob(g, -2, -2, 44, b.seed, 0.18, 22); g.fill();
      g.fillStyle = '#5c9e40'; U.blob(g, -6, -4, 28, b.seed + 1, 0.25, 16); g.fill(); g.fillStyle = '#74b84e'; U.blob(g, -9, -7, 20, b.seed + 2, 0.3, 14); g.fill();
      g.strokeStyle = '#4a8a34'; g.lineWidth = 1.3; for (let k = 0; k < 10; k++) { const a = k * 0.63, x = Math.cos(a) * 30, y = Math.sin(a) * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5 - 2); g.stroke(); }
      g.restore(); g.save(); g.translate(b.x, b.y); g.globalAlpha = art;
      g.save(); g.rotate(Math.sin(t * 0.9) * 0.06); g.scale(0.85, 0.85); g.drawImage(palm, -55, -55); g.restore();
      const gx = Math.cos(b.a + 2.2) * 30, gy = Math.sin(b.a + 2.2) * 30; g.save(); g.translate(gx, gy); g.rotate(b.a); g.fillStyle = 'rgba(0,0,0,.2)'; U.ellipse(g, 2, 2, 7, 4); g.fill(); g.fillStyle = '#fff'; U.ellipse(g, 0, 0, 7, 4); g.fill(); g.fillStyle = '#9aa0aa'; U.ellipse(g, -2, 0, 5, 3); g.fill(); g.fillStyle = '#fff'; U.circle(g, 6, 0, 2.6); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(8, -0.8); g.lineTo(11, 0); g.lineTo(8, 0.8); g.fill(); g.restore();
    }
    g.restore();
  }
  function drawCloud(g, c, shadow) {
    const r = U.rng(c.seed), puffs = [];
    for (let i = 0; i < 10; i++) { const a = r() * TAU, d = r() * 60 * c.s; puffs.push([c.x + Math.cos(a) * d * 1.7, c.y + Math.sin(a) * d * 0.6, (24 + r() * 24) * c.s]); }
    const layer = (dx, dy, k, ox, oy, style) => { g.fillStyle = style; g.beginPath(); for (const [x, y, rr] of puffs) { const cx = x + dx + rr * ox, cy = y + dy + rr * oy; g.moveTo(cx + rr * k, cy); g.arc(cx, cy, rr * k, 0, TAU); } g.fill(); };
    const pa = g.globalAlpha; g.globalAlpha = pa * (c.a == null ? 1 : c.a);
    if (shadow) { layer(70, 95, 1, 0, 0, 'rgba(0,40,90,.09)'); g.globalAlpha = pa; return; }
    layer(0, 0, 1, 0.12, 0.18, 'rgba(196,214,232,.8)');
    layer(0, 0, 0.9, 0, 0, 'rgba(255,255,255,.85)');
    layer(0, 0, 0.5, -0.2, -0.25, 'rgba(255,255,255,.7)');
    g.globalAlpha = pa;
  }

  // ------------------------------------------------------------ update
  const sharkQuips = ['is that a duck? why is it following us?', 'I am not scared of a duck. I am cautious.', 'duck. duck. SHARK.', 'it squeaks. I do not trust things that squeak.'];
  const turtleQuips = ['I saw dinosaurs. you are not one.', 'no rush. I am 140.', 'slow and steady loses races but wins at living'];
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick();
    const m = E.mouse, t = E.time;
    for (const b of boats) {
      const d = steer(b, b.tx, b.ty, b.type === 'pirate' ? 48 : 38, 1.1, b.type === 'sail' ? 22 : 28, dt); b.t += dt;
      if (d < 50 || b.t > 25) { [b.tx, b.ty] = seaPoint(); b.t = 0; }
      b.trail.push({ x: b.x - Math.cos(b.a) * 14, y: b.y - Math.sin(b.a) * 14, age: 0 }); for (const p of b.trail) p.age += dt; while (b.trail.length && b.trail[0].age > 3) b.trail.shift();
      if (b.type === 'pirate') { const navy = boats.find((o) => o.type === 'navy'); b.fire -= dt;
        if (navy && b.fire < 0 && U.dist(b.x, b.y, navy.x, navy.y) < 380) { b.fire = 9 + Math.random() * 6; balls.push({ x0: b.x, y0: b.y, x1: navy.x + U.rand(-45, 45), y1: navy.y + U.rand(-45, 45), t: 0 }); E.say(b.x, b.y, U.pick(['fire! aim for the boring ship!', 'cannons away! loot later!']), 1.8); setTimeout(() => E.say(navy.x, navy.y, U.pick(['missed! pirates cannot aim.', 'that was a warning shot, right? RIGHT?']), 2), 1000); } else if (b.fire < -1) b.fire = 3; }
    }
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.t += dt / 0.9; if (b.t >= 1) { ripple(b.x1, b.y1, 60, 0.8); ripple(b.x1, b.y1, 36, 0.8); balls.splice(i, 1); } }
    idleT = Math.hypot(m.vx, m.vy) < 6 && m.power > 0.6 ? idleT + dt : 0; quipCool -= dt;
    for (const s of sharks) {
      let tx, ty, sp = 42;
      if (s.food) { tx = s.food.x; ty = s.food.y; sp = 110; s.food.t -= dt; if (s.food.t < 0) s.food = null; }
      else if (m.power > 0.3) { const oa = s.off + t * 0.8 * s.dir; tx = m.x + Math.cos(oa) * 105; ty = m.y + Math.sin(oa) * 105; sp = 85; }
      else { tx = s.tx; ty = s.ty; if (U.dist(s.x, s.y, tx, ty) < 60) [s.tx, s.ty] = seaPoint(); }
      steer(s, tx, ty, sp, 2.2, 20, dt); s.tail += dt * (sp / 8); if (Math.random() < dt * 0.6 && sp > 60) ripple(s.x - Math.cos(s.a) * 25, s.y - Math.sin(s.a) * 25, 18, 0.25);
    }
    if (idleT > 6 && quipCool < 0) { const s = U.pick(sharks); E.say(s.x, s.y, U.pick(sharkQuips), 3.5); quipCool = 14; idleT = 0; }
    for (const tt of turtles) { if (m.power > 0.5 && U.dist(tt.x, tt.y, m.x, m.y) < 220) { tt.tx = m.x; tt.ty = m.y; } else if (U.dist(tt.x, tt.y, tt.tx, tt.ty) < 40) [tt.tx, tt.ty] = seaPoint(); steer(tt, tt.tx, tt.ty, 16, 0.7, 16, dt); if (Math.random() < dt * 0.015 && quipCool < 0) { E.say(tt.x, tt.y, U.pick(turtleQuips), 3.5); quipCool = 10; } }
    for (const gl of gulls) gl.a += gl.sp * dt;
    for (const f of feats) if (f.k === 'seal') { f.bark -= dt; if (f.barking > 0) f.barking -= dt; if (f.bark < 0) { f.bark = U.rand(14, 40); f.barking = 1.2; if (quipCool < 0 && Math.random() < 0.5) { E.say(f.x, f.y - 10, U.pick(['sunbathing. do not block the light.', 'got any fish? I accept tips.', 'I am a seal of approval']), 2); quipCool = 7; } } }
    // clouds thin out to a veil while they pass over an icon (the icon must stay readable)
    for (const c of clouds) { const hw = 150 * c.s, hh = 84 * c.s, over = E.icons.some((ic) => ic.grow > 0.2 && Math.abs(ic.cx - c.x) < hw + 42 && ic.cy + 68 > c.y - hh && ic.cy - 34 < c.y + hh); c.a = U.clamp((c.a == null ? 1 : c.a) + ((over ? 0.28 : 1) - (c.a == null ? 1 : c.a)) * Math.min(1, dt * 3), 0, 1); }
    for (let i = clouds.length - 1; i >= 0; i--) { const c = clouds[i]; c.x += c.v * dt; if (c.x > E.w + 260) { if (c.temp) clouds.splice(i, 1); else c.x = -200; } }
    // now and then a bank of clouds rolls over
    frontT -= dt; if (frontT < 0) { frontT = U.rand(35, 70); const n = 4 + ((Math.random() * 5) | 0), y0 = Math.random() * E.h; for (let i = 0; i < n; i++) clouds.push({ x: -260 - Math.random() * 500, y: U.clamp(y0 + (Math.random() - 0.5) * E.h * 0.7, 0, E.h), s: 0.8 + Math.random() * 0.9, v: 10 + Math.random() * 6, seed: (Math.random() * 1e6) | 0, temp: true }); }
    // manta rays + a fish school glide under the surface
    for (const mt of mantas) { if (U.dist(mt.x, mt.y, mt.tx, mt.ty) < 60) [mt.tx, mt.ty] = seaPoint(); steer(mt, mt.tx, mt.ty, 24, 0.5, -20, dt); mt.ph += dt * 2; }
    { if (U.dist(school[0].x, school[0].y, school.tx, school.ty) < 80) [school.tx, school.ty] = seaPoint(); let cx = 0, cy = 0; for (const f of school) { cx += f.x; cy += f.y; } cx /= school.length; cy /= school.length;
      for (const f of school) { const scare = m.power > 0.3 && U.dist(f.x, f.y, m.x, m.y) < 120; const want = scare ? Math.atan2(f.y - m.y, f.x - m.x) : Math.atan2(school.ty - f.y + (cy - f.y) * 2, school.tx - f.x + (cx - f.x) * 2); f.a = U.turn(f.a, want, (scare ? 8 : 2.5) * dt); const sp = scare ? 120 : 40; f.x += Math.cos(f.a) * sp * dt; f.y += Math.sin(f.a) * sp * dt; f.ph += dt * 12;
        for (const q of obst) { const k = ovalK(q, f.x, f.y, 6); if (k < 1 && k > 0.05) { f.x = q.x + (f.x - q.x) / k; f.y = q.y + (f.y - q.y) / k; } } } }
    // a whale cruises through, surfacing to blow
    whaleT -= dt; if (!whale && whaleT < 0) { const side = Math.random() < 0.5; whale = { x: side ? -160 : E.w + 160, y: U.rand(E.h * 0.2, E.h * 0.8), a: side ? 0 : Math.PI, tx: side ? E.w + 200 : -200, ty: U.rand(E.h * 0.2, E.h * 0.8), surf: 0, cyc: 0, blown: false, tail: 0 }; }
    if (whale) { const w = whale; steer(w, w.tx, w.ty, 22, 0.35, 60, dt); w.cyc += dt; w.tail += dt * 1.6; const phase = (w.cyc % 16) / 16; w.surf = U.clamp(Math.sin(phase * Math.PI) * 2.2 - 0.6, 0, 1);
      if (w.surf > 0.9 && !w.blown) { w.blown = true; const bx = w.x + Math.cos(w.a) * 30, by = w.y + Math.sin(w.a) * 30; ripple(bx, by, 50, 0.6); for (let k = 0; k < 26; k++) spray.push({ x: bx, y: by, vx: U.rand(-40, 40), vy: U.rand(-130, -40), t: 0 }); if (quipCool < 0) { E.say(bx, by - 10, U.pick(['excuse me, whale coming through', 'big breath... no, bigger...', 'I am mostly feelings and krill']), 2.4); quipCool = 8; } }
      if (w.surf < 0.1) w.blown = false; if (w.x < -260 || w.x > E.w + 260) { whale = null; whaleT = U.rand(60, 110); } }
    updBigTurtle(dt);
    separate(dt);
    rippleT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 40 && rippleT < 0) { ripple(m.x, m.y, 36, 0.4); rippleT = 0.25; }
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += r.v * dt; if (r.r > r.max) ripples.splice(i, 1); }
    jumpT -= dt; if (jumpT < 0) { const run = seaRun(40, 18); if (run) { const [x, y, a] = run; jumps.push({ x, y, t: 0, a }); ripple(x, y, 28, 0.6); } jumpT = 3 + Math.random() * 5; }
    for (let i = jumps.length - 1; i >= 0; i--) { const j = jumps[i]; j.t += dt / 0.9; if (j.t >= 1) { ripple(j.x + Math.cos(j.a) * 40, j.y + Math.sin(j.a) * 40, 32, 0.6); jumps.splice(i, 1); } }
    // dolphins
    dolT -= dt;
    if (dolT < 0) { dolT = U.rand(12, 24); const run = seaRun(150, 40);
      if (run) { const [x, y, a] = run; for (let i = 0; i < 3; i++) { const x0 = x + Math.cos(a + 1.57) * i * 36, y0 = y + Math.sin(a + 1.57) * i * 36; let ok = true; for (let s = 0; s <= 6; s++) if (onLand(x0 + Math.cos(a) * 25 * s, y0 + Math.sin(a) * 25 * s, 30)) ok = false; if (ok) dolphins.push({ x0, y0, a, dist: 150, t: -i * 0.28, dur: 1.15, splashed: 0 }); } } }
    for (let i = dolphins.length - 1; i >= 0; i--) { const d = dolphins[i]; d.t += dt;
      if (d.t > 0 && !d.splashed) { d.splashed = 1; ripple(d.x0, d.y0, 40, 0.7); for (let k = 0; k < 8; k++) spray.push({ x: d.x0, y: d.y0, vx: U.rand(-50, 50), vy: U.rand(-80, -20), t: 0 }); if (quipCool < 0 && Math.random() < 0.3) { E.say(d.x0, d.y0, U.pick(['so long, and thanks for all the fish', 'backflip! ten out of ten', 'humans: cute, but cannot jump']), 2); quipCool = 6; } }
      if (d.t >= d.dur) { const ex = d.x0 + Math.cos(d.a) * d.dist, ey = d.y0 + Math.sin(d.a) * d.dist; ripple(ex, ey, 46, 0.7); for (let k = 0; k < 8; k++) spray.push({ x: ex, y: ey, vx: U.rand(-50, 50), vy: U.rand(-80, -20), t: 0 }); dolphins.splice(i, 1); } }
    for (let i = spray.length - 1; i >= 0; i--) { const p = spray[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; if (p.t > 0.6) spray.splice(i, 1); }
    // submarine
    subT -= dt;
    if (!sub && subT < 0) { const side = Math.random() < 0.5; sub = { x: side ? -50 : E.w + 50, y: U.rand(80, E.h - 80), a: side ? 0 : Math.PI, state: 'under', t: 0, tx: side ? E.w + 80 : -80, ty: U.rand(80, E.h - 80), life: 0 }; }
    if (sub) { const s = sub; s.t += dt; s.life += dt; steer(s, s.tx, s.ty, s.state === 'surf' ? 24 : 34, 0.8, 34, dt); s.x = U.clamp(s.x, -90, E.w + 90);
      if (s.state === 'under' && s.t > 7) { s.state = 'peri'; s.t = 0; } else if (s.state === 'peri' && s.t > 4) { s.state = 'surf'; s.t = 0; ripple(s.x, s.y, 70, 0.7); E.say(s.x, s.y, U.pick(['periscope up. desktop clear.', 'one ping only', 'we come in peace. and in yellow.']), 3); }
      else if (s.state === 'surf' && s.t > 8) { s.state = 'under'; s.t = 0; ripple(s.x, s.y, 70, 0.7); }
      if (s.life > 12 && (s.x < -60 || s.x > E.w + 60)) { sub = null; subT = U.rand(50, 90); }
      if (sub && sub.life > 70) { sub = null; subT = U.rand(50, 90); } }
  }

  // ------------------------------------------------------------ draw
  function draw(g) {
    const t = E.time;
    g.drawImage(bg, 0, 0, E.w, E.h);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (const m of marks) {
      const a = (Math.sin(t * m.sp + m.ph) + 1) / 2; if (a < 0.1) continue;
      const mx = m.x + Math.sin(t * 0.18 + m.ph) * 7, my = m.y + Math.cos(t * 0.12 + m.ph) * 2;
      g.globalAlpha = a * 0.48; g.beginPath(); g.arc(mx, my, m.len, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      if (a > 0.88) { // brief sunlit ocean diamond glint at wave crests
        const s = (a - 0.88) * 32;
        g.globalAlpha = (a - 0.88) * 7; g.fillStyle = '#fffef0';
        g.beginPath(); g.moveTo(mx, my - s); g.lineTo(mx + s * 0.4, my); g.lineTo(mx, my + s); g.lineTo(mx - s * 0.4, my); g.closePath(); g.fill();
      }
    }
    g.globalAlpha = 1;
    for (const r of ripples) { g.strokeStyle = `rgba(255,255,255,${r.a * (1 - r.r / r.max)})`; g.lineWidth = 2; U.circle(g, r.x, r.y, r.r); g.stroke(); }
    // under the surface: fish school, mantas, a diving whale
    g.fillStyle = 'rgba(0,50,110,.35)'; for (const f of school) { g.save(); g.translate(f.x, f.y); g.rotate(f.a); U.ellipse(g, 0, 0, 5, 1.8); g.fill(); g.beginPath(); g.moveTo(-4, 0); g.lineTo(-8, -2.2 * Math.sin(f.ph)); g.lineTo(-8, 2.2); g.fill(); g.restore(); }
    for (const mt of mantas) { const fl = Math.sin(mt.ph) * 0.25; g.save(); g.translate(mt.x, mt.y); g.rotate(mt.a); g.fillStyle = 'rgba(0,40,90,.32)'; g.beginPath(); g.moveTo(22, 0); g.quadraticCurveTo(6, -30 - fl * 20, -12, -34 - fl * 24); g.quadraticCurveTo(-8, -10, -16, 0); g.quadraticCurveTo(-8, 10, -12, 34 + fl * 24); g.quadraticCurveTo(6, 30 + fl * 20, 22, 0); g.fill(); g.strokeStyle = 'rgba(0,40,90,.32)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-44, Math.sin(mt.ph * 0.5) * 4); g.stroke(); g.restore(); }
    if (whale) drawWhale(g, whale);
    if (bigT) drawBigTurtle(g, bigT, t);
    for (const tt of turtles) drawTurtle(g, tt);
    for (const s of sharks) drawShark(g, s);
    for (const s of [sub]) if (s && s.state !== 'surf') drawSub(g);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    // features (palms sway)
    for (const f of feats) {
      const k = U.outBack(U.clamp(f.ic.grow, 0, 1)); if (k < 0.05) continue;
      g.save(); g.translate(f.x, f.y); g.scale(k, k);
      if (TREES[f.k]) { const [spr, h] = TREES[f.k]; const wind = Math.sin(t * 0.7 + f.x * 0.004) * 0.06 + Math.sin(t * 1.45 + f.ph) * 0.04; g.rotate(wind * (f.k === 'bush' ? 0.35 : 1.1) + f.ph); const br = 1 + Math.sin(t * 1.1 + f.ph) * 0.025; g.scale(f.sc * br, f.sc / br); g.drawImage(spr, -h, -h); }
      else if (f.k === 'fire') { g.fillStyle = '#777'; for (let q = 0; q < 7; q++) { U.circle(g, Math.cos(q * 0.9) * 8, Math.sin(q * 0.9) * 8, 3); g.fill(); } const fl = 5 + Math.sin(t * 14 + f.ph) * 1.4; g.fillStyle = '#ff8a00'; U.circle(g, 0, 0, fl + 1.5); g.fill(); g.fillStyle = '#ffd400'; U.circle(g, 0, 0, fl - 1); g.fill(); for (let q = 0; q < 4; q++) { const p = (t * 0.5 + q / 4) % 1; g.fillStyle = `rgba(90,90,90,${0.35 * (1 - p)})`; U.circle(g, 4 + p * 14 + Math.sin(p * 6 + q) * 3, -4 - p * 22, 3 + p * 6); g.fill(); } }
      else if (f.k === 'seal') {
        g.rotate(f.out + Math.PI / 2); g.scale(1.3, 1.3); // head towards the sea
        const lift = Math.max(0, Math.sin(t * 0.5 + f.ph)) * 0.6 + (f.barking > 0 ? 0.4 : 0), C = ['#6e6a66', '#857a6c', '#5d6570'][f.v], C2 = ['#8a857f', '#a19482', '#79818c'][f.v];
        g.fillStyle = 'rgba(80,50,0,.22)'; U.ellipse(g, 4, 6, 9, 20); g.fill();
        g.fillStyle = C; g.beginPath(); g.moveTo(0, 18); g.lineTo(-6, 24); g.lineTo(6, 24); g.closePath(); g.fill();
        U.ellipse(g, 0, 4, 9, 16); g.fill(); g.fillStyle = C2; U.ellipse(g, -1, 2, 5, 11); g.fill();
        g.fillStyle = C; for (const sd of [-1, 1]) { g.save(); g.translate(sd * 8, -2); g.rotate(sd * (0.6 + Math.sin(t * 2 + f.ph) * 0.1)); U.ellipse(g, sd * 3, 0, 6, 2.6); g.fill(); g.restore(); }
        g.save(); g.translate(0, -12 - lift * 4); g.scale(1 + lift * 0.15, 1 + lift * 0.15); g.fillStyle = C; U.circle(g, 0, 0, 7); g.fill();
        g.fillStyle = '#111'; U.circle(g, -2.6, -2, 1.3); g.fill(); U.circle(g, 2.6, -2, 1.3); g.fill(); g.fillStyle = '#3a3532'; U.ellipse(g, 0, -5, 2.4, 1.8); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 2, -4); g.lineTo(sd * 7, -6); g.moveTo(sd * 2, -4); g.lineTo(sd * 7, -3); g.stroke(); }
        g.restore();
      }
      else if (f.k === 'crab') { const cx = Math.sin(t * 0.9 + f.ph) * 14; g.strokeStyle = '#d6451f'; g.lineWidth = 1.5; for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(cx - 5, q * 3); g.lineTo(cx - 10, q * 4 + Math.sin(t * 12 + q) * 2); g.moveTo(cx + 5, q * 3); g.lineTo(cx + 10, q * 4 + Math.cos(t * 12 + q) * 2); g.stroke(); } g.fillStyle = '#ef5a2a'; U.ellipse(g, cx, 0, 6, 4.5); g.fill(); U.circle(g, cx - 8, -6 + Math.sin(t * 5) * 1.5, 3); g.fill(); U.circle(g, cx + 8, -6 - Math.sin(t * 5) * 1.5, 3); g.fill(); g.fillStyle = '#fff'; U.circle(g, cx - 2, -4, 1.2); g.fill(); U.circle(g, cx + 2, -4, 1.2); g.fill(); }
      else { if (f.rot != null) g.rotate(f.rot); g.drawImage(item(f.k, f.v || 0), -40, -40); }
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

  function click(x, y) { ripple(x, y, 70, 0.7); ripple(x, y, 45, 0.7); for (const s of sharks) s.food = { x, y, t: 3 }; E.say(x, y, U.pick(['did someone say snacks?', 'free food! (it is a rubber duck)', 'that splash was 9.5 at least']), 2.2); }
  return { dbg: () => ({ obst, boats, sharks, turtles, dolphins, whale, sub, feats, bigT, summon(k) { if (k === 'turtle') bigTT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

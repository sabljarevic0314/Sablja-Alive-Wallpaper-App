'use strict';
// MUSHROOM FOREST - side view of an enchanted forest at twilight. Every icon group sits on the face of ONE giant
// mushroom cap (fly agaric, glowing violet, teal, amber, blue) that rises on a thick stem out of the mossy floor.
// Behind: layers of huge tree trunks in the mist, hanging moss, a crescent moon. Fireflies blink, fairies zip
// about with sparkle trails, snails crawl over the caps leaving slime, a fox trots past, a frog croaks, glowing
// caps pulse and shed spores, and now and then a rain shower drips off every cap rim.
// Cursor = a lantern (fireflies gather round it), click = a spore puff.
Modes.mushroom = function (E) {
  const TAU = U.TAU;
  const CAPS = [
    { top: '#e0484f', mid: '#b3242f', dark: '#5c0f1c', spot: '#fff3df', gill: '#efdcc0', glow: null, fringe: true },
    { top: '#9c72e6', mid: '#6040ad', dark: '#241449', spot: '#efe2ff', gill: '#d9c8f0', glow: 'rgba(200,150,255,A)' },
    { top: '#3cc2bc', mid: '#1a7d86', dark: '#0a3340', spot: '#d2fff8', gill: '#c8eee6', glow: 'rgba(90,255,230,A)' },
    { top: '#eea04c', mid: '#b8622a', dark: '#4e2410', spot: '#ffeac0', gill: '#f2dcb5', glow: null },
    { top: '#5c9cf0', mid: '#2d5db4', dark: '#111f50', spot: '#dceeff', gill: '#cfdcf2', glow: 'rgba(120,190,255,A)' }
  ];
  let bg = null, bgKey = '', floor = null, shrooms = [], flies = [], spores = [], fairies = [], snails = [], drops = [], splashes = [], rainLines = [];
  let crawlers = [], moths = [];
  let goblins = [], leshen = null, leshT = 30;
  let fox = null, foxT = 25, frog = null, rainT = 70, raining = 0, quipCool = 6, sporeT = 0;
  const groundY = () => E.h - (E.safeBottom || 0) - 30;

  // ------------------------------------------------------------ static backdrop
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, gy = groundY(), r = U.rng(31);
    bg = U.cache(W, H, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#0a0d28'); sky.addColorStop(0.35, '#1c2052'); sky.addColorStop(0.68, '#45346f'); sky.addColorStop(0.9, '#7d4d7e'); sky.addColorStop(1, '#3a2546'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 9000; i++) { const y = r() * H * 0.5; g.fillStyle = `rgba(255,255,240,${(0.15 + r() * 0.6) * (1 - y / (H * 0.5))})`; g.fillRect(r() * W, y, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1); }
      // crescent moon
      const mx = W * 0.16, my = H * 0.16, mr = Math.min(W, H) * 0.05; U.glow(g, mx, my, mr * 5, 'rgba(220,210,255,A)', 0.25);
      g.fillStyle = '#f4efd8'; U.circle(g, mx, my, mr); g.fill(); g.fillStyle = '#1a1e4e'; U.circle(g, mx + mr * 0.45, my - mr * 0.2, mr * 0.88); g.fill();
      // three layers of trunks fading into the mist
      const layers = [['#3a3270', 0.55, 50, 110, 0.6], ['#2a2458', 0.75, 70, 160, 0.8], ['#1b173d', 0.9, 90, 220, 1]];
      for (const [col, a, wMin, wMax, depth] of layers) {
        let x = -r() * 120;
        while (x < W + 60) {
          const w = wMin + r() * (wMax - wMin) * 0.5, lean = (r() - 0.5) * 30; g.globalAlpha = a; g.fillStyle = col;
          g.beginPath(); g.moveTo(x, -10); g.lineTo(x + w, -10); g.lineTo(x + w + lean + w * 0.15, gy + 4); g.lineTo(x + lean - w * 0.15, gy + 4); g.closePath(); g.fill();
          // bark grooves + root flare
          g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const fx = x + w * (0.2 + k * 0.2); g.beginPath(); g.moveTo(fx, 0); g.quadraticCurveTo(fx + lean * 0.5 + (r() - 0.5) * 8, gy * 0.5, fx + lean, gy); g.stroke(); }
          g.fillStyle = col; g.beginPath(); g.moveTo(x + lean - w * 0.15 - 30 * depth, gy + 4); g.quadraticCurveTo(x + lean, gy - 50 * depth, x + lean + w * 0.5, gy - 70 * depth); g.quadraticCurveTo(x + w + lean, gy - 50 * depth, x + w + lean + w * 0.15 + 30 * depth, gy + 4); g.fill();
          // hanging moss
          g.strokeStyle = depth < 0.7 ? 'rgba(120,170,140,.25)' : 'rgba(80,130,110,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const hx = x + r() * w, hy = r() * H * 0.3, hl = 30 + r() * 90; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + 4, hy + hl * 0.5, hx - 2, hy + hl); g.stroke(); }
          x += w + 60 + r() * 220 * (1.2 - depth);
        }
        // mist band in front of each layer
        g.globalAlpha = 1; const mist = g.createLinearGradient(0, gy - H * 0.35, 0, gy); mist.addColorStop(0, 'rgba(150,130,200,0)'); mist.addColorStop(1, `rgba(150,130,200,${0.18 * (1.2 - depth)})`); g.fillStyle = mist; g.fillRect(0, gy - H * 0.35, W, H * 0.35);
      }
      g.globalAlpha = 1;
      // distant small glowing mushrooms on the floor
      for (let i = 0; i < W / 60; i++) { const x = r() * W, y = gy - 2 - r() * 10, s = 3 + r() * 6, c = U.pick([[160, 120, 255], [80, 240, 220], [120, 180, 255]]); U.glow(g, x, y - s, s * 4, `rgba(${c[0]},${c[1]},${c[2]},A)`, 0.35); g.fillStyle = `rgb(${c[0] * 0.8},${c[1] * 0.8},${c[2] * 0.9})`; g.beginPath(); g.ellipse(x, y - s, s, s * 0.6, 0, Math.PI, 0); g.fill(); g.fillRect(x - 1, y - s, 2, s); }
    });
    // floor strip (drawn over the stem bases)
    floor = U.cache(W, H - gy + 40, (g, w) => {
      const r2 = U.rng(9); g.translate(0, 40);
      const gr = g.createLinearGradient(0, -10, 0, H - gy); gr.addColorStop(0, '#2b4a36'); gr.addColorStop(0.3, '#1b3226'); gr.addColorStop(1, '#0d1913'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, H); g.lineTo(0, 0); for (let x = 0; x <= w; x += 24) g.lineTo(x, -4 + Math.sin(x * 0.03) * 3 + r2() * 4); g.lineTo(w, H); g.fill();
      g.fillStyle = 'rgba(150,220,140,.18)'; for (let x = 0; x <= w; x += 24) g.fillRect(x, -3 + Math.sin(x * 0.03) * 3, 24, 2);
      // grass, ferns, pebbles, mini mushrooms
      for (let i = 0; i < w / 5; i++) { const x = r2() * w, h = 6 + r2() * 18; g.strokeStyle = U.pick(['#3f7a4a', '#4f9455', '#2f6040', '#6aa860']); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + (r2() - 0.5) * 6, -h * 0.5, x + (r2() - 0.5) * 10, -h); g.stroke(); }
      for (let i = 0; i < w / 90; i++) { const x = r2() * w, s = 0.6 + r2() * 0.6; g.save(); g.translate(x, 4); g.scale(s, s); for (const sd of [-1, 1]) { g.strokeStyle = '#3d8a4f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 14, -26, sd * 34, -22); g.stroke(); g.fillStyle = '#4c9e5a'; for (let k = 1; k < 7; k++) { const f = k / 7, px = sd * 34 * f, py = -26 * Math.sin(f * 2.6) * 0.9; U.ellipse(g, px, py - 3, 4.5 * (1 - f * 0.5), 1.6, -sd * 0.9); g.fill(); } } g.restore(); }
      for (let i = 0; i < w / 40; i++) { g.fillStyle = U.pick(['#5a6060', '#6e7470', '#484e50']); U.ellipse(g, r2() * w, 6 + r2() * 10, 3 + r2() * 5, 2 + r2() * 3); g.fill(); }
      for (let i = 0; i < w / 70; i++) { const x = r2() * w, s = 4 + r2() * 5, c = U.pick(['#e0484f', '#eea04c', '#d8c8a8']); g.fillStyle = '#e8dcc0'; g.fillRect(x - 1.2, -s, 2.4, s + 2); g.fillStyle = c; g.beginPath(); g.ellipse(x, -s, s, s * 0.7, 0, Math.PI, 0); g.fill(); if (c === '#e0484f') { g.fillStyle = '#fff'; U.circle(g, x - s * 0.3, -s - s * 0.35, 1); g.fill(); } }
    }, true);
  }

  // ------------------------------------------------------------ mushrooms (one per icon group), cached
  function capPath(t, s, inset = 0) {
    const { L, R, mid, Yt, Yb, rim } = s, w = R - L, h = Yb - Yt;
    t.beginPath(); t.moveTo(L - rim + inset, Yb);
    t.bezierCurveTo(L - rim + inset, Yt + h * 0.18 + inset, L + w * 0.1, Yt + inset, mid, Yt + inset);
    t.bezierCurveTo(R - w * 0.1, Yt + inset, R + rim - inset, Yt + h * 0.18 + inset, R + rim - inset, Yb);
    t.quadraticCurveTo(mid, Yb + 10, L - rim + inset, Yb); t.closePath();
  }
  function topOutline(s) { // sampled upper edge (for snails)
    const { L, R, mid, Yt, Yb, rim } = s, w = R - L, h = Yb - Yt, pts = [];
    const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([bez(L - rim, L - rim, L + w * 0.1, mid, u), bez(Yb, Yt + h * 0.18, Yt, Yt, u)]); }
    for (let i = 1; i <= 24; i++) { const u = i / 24; pts.push([bez(mid, R - w * 0.1, R + rim, R + rim, u), bez(Yt, Yt, Yt + h * 0.18, Yb, u)]); }
    return pts;
  }
  function build(g, icons, H) {
    const gy = groundY(), groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135).sort((a, b) => a.y1 - b.y1);
    shrooms = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)), r = U.rng(c.seed), st = CAPS[c.seed % CAPS.length];
      const ext = Math.max(0, (Math.max(200, (c.y1 - c.y0 + 130) * 1.25) - (c.x1 - c.x0 + 100)) / 2), L = c.x0 - 50 - ext, R = c.x1 + 50 + ext, w = R - L, Yb = c.y1 + 78, Yt = c.y0 - 52 - Math.min(70, w * 0.12);
      return { c, k, st, L, R, w, mid: (L + R) / 2, Yt, Yb, rim: 16 + w * 0.04, gy, lean: (r() - 0.5) * w * 0.18, sw: U.clamp(w * 0.2, 28, 84), glowSpots: [], seed: c.seed };
    });
    for (const s of shrooms) {
      const { L, R, mid, Yt, Yb, rim, st, k, sw, lean, gy } = s, r = U.rng(s.seed + 5);
      const tf = () => { g.save(); g.translate(mid, gy); g.scale(k, k); g.translate(-mid, -gy); };
      // soft shadow cast on the scene behind (layers composite in screen space, so they sit outside the grow transform)
      H.layer(0.35, (t) => { t.fillStyle = '#05030f'; t.save(); t.translate(mid, gy); t.scale(k, k); t.translate(-mid, -gy); capPath(t, { ...s, Yt: Yt + 14, Yb: Yb + 14, L: s.L + 10, R: s.R + 10 }); t.fill(); t.restore(); }, 10);
      tf();
      // stem
      if (gy - Yb > 16) {
        const top = Yb - 4, bx = mid + lean, sg = g.createLinearGradient(mid - sw, 0, mid + sw, 0); sg.addColorStop(0, '#8a7c68'); sg.addColorStop(0.35, '#efe4cc'); sg.addColorStop(0.6, '#e2d5b9'); sg.addColorStop(1, '#6e6252'); g.fillStyle = sg;
        g.beginPath(); g.moveTo(mid - sw * 0.42, top); g.bezierCurveTo(mid - sw * 0.5, U.lerp(top, gy, 0.5), bx - sw * 0.5, U.lerp(top, gy, 0.75), bx - sw * 0.75, gy + 2);
        g.lineTo(bx + sw * 0.75, gy + 2); g.bezierCurveTo(bx + sw * 0.5, U.lerp(top, gy, 0.75), mid + sw * 0.5, U.lerp(top, gy, 0.5), mid + sw * 0.42, top); g.closePath(); g.fill();
        g.save(); g.clip(); g.strokeStyle = 'rgba(90,70,50,.18)'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const fx = -0.4 + i * 0.1; g.beginPath(); g.moveTo(mid + sw * fx, top); g.quadraticCurveTo(mid + sw * fx * 1.1 + lean * 0.4, U.lerp(top, gy, 0.5), bx + sw * fx * 1.5, gy); g.stroke(); }
        const sh = g.createLinearGradient(0, top, 0, top + 60); sh.addColorStop(0, 'rgba(20,10,30,.55)'); sh.addColorStop(1, 'rgba(20,10,30,0)'); g.fillStyle = sh; g.fillRect(mid - sw * 2, top, sw * 4, 60); g.restore();
        // skirt (annulus)
        const ry = U.lerp(top, gy, 0.2); if (gy - top > 90) { g.fillStyle = '#f4ead4'; g.beginPath(); g.moveTo(mid - sw * 0.55 + lean * 0.2, ry); g.quadraticCurveTo(mid + lean * 0.2, ry - 8, mid + sw * 0.55 + lean * 0.2, ry); for (let i = 6; i >= 0; i--) { const fx = -0.6 + i * 0.2; g.quadraticCurveTo(mid + sw * (fx + 0.1) + lean * 0.2, ry + 16, mid + sw * fx + lean * 0.2, ry + 10 + (i % 2) * 4); } g.fill(); g.strokeStyle = 'rgba(120,100,80,.35)'; g.lineWidth = 1; g.stroke(); }
        // bulb + moss at the foot
        g.fillStyle = '#d9cbb0'; U.ellipse(g, bx, gy - 4, sw * 0.8, 10); g.fill(); g.fillStyle = '#2f6a3c'; for (let i = 0; i < 7; i++) { U.blob(g, bx + (r() - 0.5) * sw * 1.8, gy - 2, 6 + r() * 8, (r() * 1e6) | 0, 0.3, 10); g.fill(); }
        // baby mushrooms by the stem
        for (let i = 0; i < 3; i++) { const x = bx + (r() < 0.5 ? -1 : 1) * (sw * 0.8 + r() * 30), h2 = 8 + r() * 14, cw = 6 + r() * 7; g.fillStyle = '#eadfc6'; g.fillRect(x - 2, gy - h2, 4, h2); g.fillStyle = st.mid; g.beginPath(); g.ellipse(x, gy - h2, cw, cw * 0.75, 0, Math.PI, 0); g.fill(); g.fillStyle = st.spot; U.circle(g, x - cw * 0.3, gy - h2 - cw * 0.4, 1.3); g.fill(); }
      }
      // gills (seen from slightly below)
      g.fillStyle = st.gill; g.beginPath(); g.moveTo(L - rim, Yb); g.quadraticCurveTo(mid, Yb + 34, R + rim, Yb); g.quadraticCurveTo(mid, Yb + 8, L - rim, Yb); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(80,50,40,.35)'; g.lineWidth = 1; for (let i = 0; i <= 40; i++) { const x = U.lerp(L - rim, R + rim, i / 40); g.beginPath(); g.moveTo(x, Yb); g.lineTo(U.lerp(x, mid, 0.85), Yb + 30); g.stroke(); } const gs = g.createLinearGradient(0, Yb, 0, Yb + 30); gs.addColorStop(0, 'rgba(0,0,0,0)'); gs.addColorStop(1, 'rgba(30,10,30,.4)'); g.fillStyle = gs; g.fillRect(L - rim, Yb, R - L + rim * 2, 34); g.restore();
      // cap body
      capPath(g, s); const cg = g.createRadialGradient(mid - s.w * 0.15, Yt + (Yb - Yt) * 0.2, 10, mid, Yb, Math.max(s.w, Yb - Yt) * 0.95); cg.addColorStop(0, st.top); cg.addColorStop(0.55, st.mid); cg.addColorStop(1, st.dark); g.fillStyle = cg; g.fill();
      g.save(); g.clip();
      // darker band along the rim, glossy highlight on top
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 16; capPath(g, s); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.12)'; U.ellipse(g, mid - s.w * 0.18, Yt + (Yb - Yt) * 0.12 + 10, s.w * 0.28, 12, -0.08); g.fill();
      // soft dark pads behind the icons keep labels readable
      g.restore(); g.restore();
      H.layer(0.3 * k, (t) => { t.fillStyle = '#000'; for (const ic of s.c.icons) { t.beginPath(); t.roundRect(ic.cx - 46, ic.cy - 40, 92, 112, 18); t.fill(); } }, 8);
      tf(); capPath(g, s); g.save(); g.clip();
      // spots (never under an icon)
      const area = (s.R - s.L) * (Yb - Yt), n = Math.round(area / 2600);
      for (let i = 0, made = 0; i < n * 4 && made < n; i++) {
        const x = U.lerp(L - rim, R + rim, r()), y = U.lerp(Yt + 6, Yb - 6, r()), sz = 4 + r() * 11; if (U.onIcon(s.c.icons, x, y, sz + 4)) continue; made++;
        const edge = 1 - Math.min(1, Math.abs(x - mid) / (s.w * 0.6)) * 0.5;
        if (st.glow) { s.glowSpots.push({ x, y, sz, ph: r() * TAU }); g.fillStyle = st.spot; g.globalAlpha = 0.8; U.ellipse(g, x, y, sz * edge, sz * 0.7); g.fill(); g.globalAlpha = 1; }
        else { g.fillStyle = 'rgba(0,0,0,.18)'; U.ellipse(g, x + 1.5, y + 2, sz * edge, sz * 0.7); g.fill(); g.fillStyle = st.spot; U.blob(g, x, y, sz * 0.85, (r() * 1e6) | 0, 0.18, 12); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; U.ellipse(g, x + sz * 0.2, y + sz * 0.2, sz * 0.5 * edge, sz * 0.35); g.fill(); }
      }
      g.restore();
      // rim outline + light catch
      capPath(g, s); g.strokeStyle = st.dark; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(L - rim + 6, Yb - (Yb - Yt) * 0.35); g.bezierCurveTo(L - rim + 4, Yt + (Yb - Yt) * 0.15, L + s.w * 0.1, Yt + 3, mid - s.w * 0.05, Yt + 3); g.stroke();
      if (st.fringe) { g.fillStyle = '#fff3df'; for (let x = L - rim + 8; x < R + rim - 8; x += 11) { const yy = Yb + 1 + Math.sin(x * 0.7) * 1.5; g.beginPath(); g.arc(x, yy, 3.2, 0, Math.PI); g.fill(); } }
      g.restore();
      s.pts = topOutline(s);
    }
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ critters
  function init() {
    makeBg(); const W = E.w, H = E.h;
    flies = Array.from({ length: Math.round(W * H / 40000) + 12 }, () => ({ x: Math.random() * W, y: U.rand(H * 0.2, groundY()), a: Math.random() * TAU, ph: Math.random() * TAU, f: U.rand(1.2, 2.6), sp: U.rand(14, 30) }));
    fairies = [['255,150,220', '#ffd1f0'], ['120,230,255', '#d4f7ff'], ['255,220,120', '#fff2c4']].map(([c, core], i) => ({ c, core, x: Math.random() * W, y: H * 0.4, tx: Math.random() * W, ty: H * 0.4, trail: [], ph: i * 2, sit: 0, sp: U.rand(90, 140) }));
    snails = [0, 1, 2].map((i) => ({ si: i, u: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, trail: [], c: ['#b06a32', '#c98b3c', '#8f5a9c'][i] }));
    // slugs share the snails' cap-crawling (no shell, longer, slimier); ladybugs are quicker cap crawlers
    for (let i = 0; i < 3; i++) snails.push({ si: 3 + i * 2, u: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, trail: [], slug: true, c: ['#e8b830', '#e07a2a', '#c9b48a'][i], spots: i === 2 });
    for (let i = 0; i < 2; i++) snails.push({ si: 1 + i * 3, u: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, trail: [], bug: true, sp: 3.2 });
    // ground crawlers: jewel beetles, a stag beetle, a caterpillar; moths that circle the glowing caps and the lantern
    crawlers = [{ k: 'beetle', c: '#2fa86a', c2: '#7ff0b0' }, { k: 'beetle', c: '#2f5fd0', c2: '#9ec0ff' }, { k: 'stag', c: '#3a2418', c2: '#8a5a3a' }, { k: 'cater', c: '#7ac24a', c2: '#e8d040' }]
      .map((o) => ({ ...o, x: Math.random() * W, dir: Math.random() < 0.5 ? 1 : -1, wait: U.rand(0, 4), ph: Math.random() * TAU, dy: U.rand(4, 16) }));
    moths = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, y: U.rand(H * 0.3, groundY() - 40), a: Math.random() * TAU, ph: Math.random() * TAU, tgt: null, t: 0, c: ['#d8c8a8', '#b8a890', '#e8e0d0', '#c0b4e0'][i % 4] }));
    frog = { x: W * 0.62, y: groundY() + 2, state: 'sit', t: 0, wait: 4, fx: 0, tx: 0, croak: 0, dir: -1 };
  }
  init();

  function onCap(s, u) { // position on a cap's upper edge, u 0..1 (left rim -> right rim)
    const p = s.pts, f = U.clamp(u, 0, 1) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), t = f - i, k = s.k, cx = s.mid, gy = s.gy;
    const x = U.lerp(p[i][0], p[i + 1][0], t), y = U.lerp(p[i][1], p[i + 1][1], t), a = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]);
    return { x: cx + (x - cx) * k, y: gy + (y - gy) * k, a };
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time, gy = groundY(); quipCool -= dt;
    const lamp = m.power > 0.3;
    for (const f of flies) {
      if (lamp && U.dist(f.x, f.y, m.x, m.y) < 320) { const a = Math.atan2(m.y - f.y, m.x - f.x) + 1.2, d = U.dist(f.x, f.y, m.x, m.y); f.a = U.turn(f.a, d > 50 ? a - 0.9 : a, 3 * dt); }
      else f.a += (U.noise1(t * 0.6 + f.ph * 9) - 0.5) * 5 * dt;
      f.x += Math.cos(f.a) * f.sp * dt; f.y += Math.sin(f.a) * f.sp * 0.7 * dt;
      if (f.x < -20) f.x = W + 20; if (f.x > W + 20) f.x = -20; if (f.y < H * 0.12) f.a = Math.abs(f.a); if (f.y > gy - 4) f.a = -Math.abs(f.a);
    }
    for (const fa of fairies) {
      if (fa.sit > 0) { fa.sit -= dt; if (fa.sit <= 0 && quipCool < 0 && Math.random() < 0.3) { E.say(fa.x, fa.y - 10, U.pick(['I grant wishes. terms and conditions apply.', 'this cap has better wifi', 'have you seen my wand? it is long and sparkly', 'a goblin stole my glitter again']), 2.2); quipCool = 8; } }
      else {
        const d = U.dist(fa.x, fa.y, fa.tx, fa.ty);
        if (d < 12) { if (shrooms.length && Math.random() < 0.45) { const s = U.pick(shrooms), p = onCap(s, U.rand(0.25, 0.75)); fa.tx = p.x; fa.ty = p.y - 8; fa.landing = true; } else { fa.tx = U.rand(40, W - 40); fa.ty = U.rand(H * 0.1, gy - 30); fa.landing = false; } if (fa.landing && d < 12) fa.sit = U.rand(3, 8); }
        const a = Math.atan2(fa.ty - fa.y, fa.tx - fa.x), sp = Math.min(fa.sp, d * 2 + 20); fa.x += Math.cos(a) * sp * dt + Math.sin(t * 3 + fa.ph) * 20 * dt; fa.y += Math.sin(a) * sp * dt + Math.cos(t * 4 + fa.ph) * 26 * dt;
      }
      fa.trail.push({ x: fa.x + U.rand(-2, 2), y: fa.y + U.rand(-2, 2), t: 0 }); for (const p of fa.trail) { p.t += dt; p.y += 10 * dt; } while (fa.trail.length && fa.trail[0].t > 1.1) fa.trail.shift();
    }
    updBugs(dt, groundY());
    for (const sn of snails) {
      if (!shrooms.length) continue; const s = shrooms[sn.si % shrooms.length]; if (!s.pts) continue;
      sn.u += sn.dir * dt * (sn.bug ? 26 : sn.slug ? 9 : 7) / Math.max(80, s.w * 1.6); if (sn.u > 0.88 || sn.u < 0.12) { sn.dir *= -1; sn.u = U.clamp(sn.u, 0.12, 0.88); }
      const p = onCap(s, sn.u); sn.x = p.x; sn.y = p.y; sn.a = p.a; sn.s = s;
      const lt = sn.trail[sn.trail.length - 1], ld = lt ? U.dist(lt.x, lt.y, p.x, p.y) : 99; if (ld > 30) sn.trail.length = 0; if (ld > 4 && !sn.bug) sn.trail.push({ x: p.x, y: p.y + 1, t: 0 }); for (const q of sn.trail) q.t += dt; while (sn.trail.length && sn.trail[0].t > 40) sn.trail.shift();
      if (quipCool < 0 && Math.random() < dt * 0.01) { E.say(p.x, p.y - 12, sn.slug ? U.pick(['shells are for people with commitment issues', 'slimy, and thriving', 'I am eating your favourite icon. slowly.']) : sn.bug ? U.pick(['seven spots, zero worries', 'technically I am a beetle. surprise.']) : U.pick(['0.03 km/h. new personal best.', 'I brought my house. you rent.', 'speed is a social construct', 'started this trip in spring']), 2.6); quipCool = 9; }
    }
    // goblins skulk about the forest floor: wander, stop to rummage, flee the lantern, cower when the leshen walks
    if (!goblins.length && W > 0) goblins = Array.from({ length: Math.max(3, Math.round(W / 420)) }, (_, i) => ({ x: Math.random() * W, dir: Math.random() < 0.5 ? -1 : 1, v: U.rand(22, 38), ph: Math.random() * 6, wait: U.rand(0, 3), walk: U.rand(2, 6), carry: ['sack', 'spear', 'lantern', 'shroom', 'none'][i % 5], skin: U.pick(['#6a9a3a', '#7aa84a', '#5a8a44', '#8a9a3a']), size: U.rand(1.35, 1.75), flee: 0, cower: 0 }));
    for (const gb of goblins) {
      gb.cower = leshen && Math.abs(leshen.x - gb.x) < 420 ? Math.min(1, gb.cower + dt * 3) : Math.max(0, gb.cower - dt * 2);
      const lit = m.power > 0.3 && Math.abs(m.x - gb.x) < 130 && m.y > gy - 220;
      if (lit && gb.flee <= 0) { gb.flee = 2.4; gb.dir = gb.x > m.x ? 1 : -1; if (quipCool < 0) { E.say(gb.x, gy - 70, U.pick(['the light! it SEES us!', 'scatter! hide the loot!', 'not the lantern, anything but the lantern', 'I was never here. you are dreaming.']), 2.2); quipCool = 6; } }
      if (gb.cower > 0.5) { gb.ph += dt * 2; continue; }
      if (gb.flee > 0) { gb.flee -= dt; gb.x += gb.dir * gb.v * 3.2 * dt; gb.ph += dt * 22; }
      else if (gb.wait > 0) { gb.wait -= dt; gb.ph += dt * 2; if (gb.wait <= 0) { gb.walk = U.rand(2, 7); if (Math.random() < 0.4) gb.dir *= -1; } }
      else { gb.walk -= dt; gb.x += gb.dir * gb.v * dt; gb.ph += dt * 11; if (gb.walk <= 0) { gb.wait = U.rand(1.5, 5); if (quipCool < 0 && Math.random() < 0.18) { E.say(gb.x, gy - 70, U.pick(['shiny! mine now', 'we are NOT lost. we are exploring.', 'boss said grab the red one. which red one?', 'is mushroom soup rude in here?', 'I licked a glowing one. I can hear colours.', 'fairies taste like glitter. do not ask.']), 2.6); quipCool = 8; } } }
      if (gb.x < -40) { gb.x = -40; gb.dir = 1; } if (gb.x > W + 40) { gb.x = W + 40; gb.dir = -1; }
    }
    // the leshen: a tall antlered forest spirit stalks slowly through the mist behind the mushrooms
    leshT -= dt; if (!leshen && leshT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; leshen = { x: dir > 0 ? -120 : W + 120, dir, ph: 0, stop: U.rand(0.3, 0.7), stopped: 0, said: false }; }
    if (leshen) { const L = leshen, f = L.dir > 0 ? L.x / W : 1 - L.x / W;
      if (!L.said && f > L.stop) { L.said = true; L.stopped = 5; if (quipCool < 0) { E.say(L.x, gy - 300, U.pick(['the forest remembers your browser history', 'tread softly. the moss is listening.', 'who planted a Recycle Bin in my woods?', 'I was here before the first icon', 'you may keep your shortcuts. for now.']), 3.4); quipCool = 9; } }
      if (L.stopped > 0) L.stopped -= dt; else { L.x += L.dir * 26 * dt; L.ph += dt * 1.6; }
      if (L.x < -160 || L.x > W + 160) { leshen = null; leshT = U.rand(55, 95); } }
    // fox wanders along the floor now and then
    foxT -= dt; if (!fox && foxT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; fox = { x: dir > 0 ? -60 : W + 60, dir, sitT: U.rand(0.3, 0.7), sat: false, sit: 0, ph: 0 }; }
    if (fox) { if (fox.sit > 0) { fox.sit -= dt; } else { fox.x += fox.dir * 70 * dt; fox.ph += dt * 9; const f = fox.dir > 0 ? fox.x / W : 1 - fox.x / W; if (!fox.sat && f > fox.sitT) { fox.sat = true; fox.sit = U.rand(3, 6); if (quipCool < 0) { E.say(fox.x, gy - 50, U.pick(['smells like goblin. and feet.', 'I am not cunning. I am well read.', 'shh. hunting. (it is a beetle)']), 2.4); quipCool = 7; } } } if (fox.x < -90 || fox.x > W + 90) { fox = null; foxT = U.rand(35, 70); } }
    // frog: croak, hop along the floor
    frog.t += dt; frog.croak = Math.max(0, frog.croak - dt); frog.y = gy + 2;
    if (frog.state === 'sit') { frog.wait -= dt; if (Math.random() < dt * 0.25) frog.croak = 0.7; if (frog.wait < 0) { frog.state = 'hop'; frog.t = 0; frog.fx = frog.x; frog.tx = U.clamp(frog.x + U.rand(-160, 160), 40, W - 40); frog.dir = frog.tx > frog.x ? 1 : -1; } }
    else { const p = Math.min(1, frog.t / 0.5); frog.x = U.lerp(frog.fx, frog.tx, p); frog.h = Math.sin(p * Math.PI) * 34; if (p >= 1) { frog.state = 'sit'; frog.h = 0; frog.wait = U.rand(3, 9); } }
    // glowing caps shed spores
    sporeT -= dt; if (sporeT < 0 && shrooms.length) { sporeT = 0.12; const s = U.pick(shrooms); if (s.st.glow && s.k > 0.5) spores.push({ x: U.rand(s.L, s.R), y: s.Yb + 14, vx: U.rand(-6, 6), vy: U.rand(-14, 6), t: 0, life: U.rand(4, 8), c: s.st.glow }); }
    for (let i = spores.length - 1; i >= 0; i--) { const p = spores[i]; p.t += dt; p.x += (p.vx + Math.sin(t + i) * 6) * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.5; p.vy = U.lerp(p.vy, -6, dt * 0.4); if (p.t > p.life) spores.splice(i, 1); }
    if (spores.length > 260) spores.splice(0, spores.length - 260);
    // rain showers
    rainT -= dt; if (rainT < 0 && !raining) { raining = U.rand(16, 26); rainLines = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(520, 760) })); if (quipCool < 0 && shrooms.length) { const s = U.pick(shrooms); E.say(s.mid, s.Yt, U.pick(['rain! everyone under a mushroom', 'free shower. goblins, take the hint.']), 3); quipCool = 6; } }
    if (raining > 0) { raining -= dt; if (raining <= 0) { raining = 0; rainT = U.rand(80, 140); }
      for (const p of rainLines) { p.y += p.v * dt; p.x += p.v * 0.05 * dt; if (p.y > gy) { if (Math.random() < 0.3) splashes.push({ x: p.x, y: gy, t: 0 }); p.y = -20; p.x = Math.random() * W; } }
      if (shrooms.length && Math.random() < dt * 14) { const s = U.pick(shrooms), side = Math.random(); const x = side < 0.35 ? s.L - s.rim + 4 : side < 0.7 ? s.R + s.rim - 4 : U.rand(s.L, s.R), y = side < 0.7 ? s.Yb : s.Yb + 14; drops.push({ x: s.mid + (x - s.mid) * s.k, y: s.gy + (y - s.gy) * s.k, vy: 0, hang: 0.4 }); } }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.hang > 0) { d.hang -= dt; continue; } d.vy += 900 * dt; d.y += d.vy * dt; if (d.y > gy) { splashes.push({ x: d.x, y: gy, t: 0 }); drops.splice(i, 1); } }
    for (let i = splashes.length - 1; i >= 0; i--) { splashes[i].t += dt; if (splashes[i].t > 0.3) splashes.splice(i, 1); } if (splashes.length > 120) splashes.splice(0, splashes.length - 120);
  }

  function drawGoblin(g, gb, gy, t) {
    const s = gb.size, moving = gb.wait <= 0 || gb.flee > 0, step = moving ? Math.sin(gb.ph) : 0, crouch = gb.cower * 8, look = gb.wait > 0 && !gb.flee ? Math.sin(t * 1.3 + gb.ph) : 0;
    g.save(); g.translate(gb.x, gy + 2); g.scale(gb.dir * s, s);
    g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 0, 0, 12, 3); g.fill();
    g.strokeStyle = gb.skin; g.lineWidth = 3.2; g.lineCap = 'round'; for (const p of [0, Math.PI]) { const k = Math.sin(gb.ph + p) * (moving ? 5 : 0); g.beginPath(); g.moveTo(p ? -3 : 3, -12 + crouch * 0.5); g.lineTo((p ? -3 : 3) + k, -1); g.stroke(); }
    g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(-8, -10 + crouch); g.lineTo(-6, -26 + crouch); g.lineTo(7, -26 + crouch); g.lineTo(9, -10 + crouch); g.lineTo(4, -12 + crouch); g.lineTo(0, -9 + crouch); g.lineTo(-4, -12 + crouch); g.closePath(); g.fill();
    g.fillStyle = '#3a2414'; g.fillRect(-7, -18 + crouch, 15, 2.5);
    const hy = -33 + crouch + Math.abs(step) * -1.5; g.save(); g.translate(2, hy); g.rotate(look * 0.25 + (gb.cower > 0.5 ? 0.3 : 0));
    g.fillStyle = gb.skin; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-19, -9); g.lineTo(-7, 3); g.fill(); g.beginPath(); g.moveTo(6, -2); g.lineTo(17, -11); g.lineTo(8, 3); g.fill();
    U.ellipse(g, 0, 0, 8.5, 7.5); g.fill(); U.ellipse(g, 7, 2, 4.5, 3); g.fill();
    g.fillStyle = '#ffe24a'; U.ellipse(g, 2, -1.5, 2.2, 2.4); g.fill(); U.ellipse(g, 7, -1.5, 2, 2.2); g.fill(); g.fillStyle = '#1a0a04'; U.circle(g, 2.8, -1.2, 1); g.fill(); U.circle(g, 7.6, -1.2, 1); g.fill();
    g.strokeStyle = '#2a1a0a'; g.lineWidth = 1; g.beginPath(); g.moveTo(3, 4.5); g.lineTo(10, 4); g.stroke(); g.fillStyle = '#fff'; g.fillRect(5, 4, 1.4, 2); g.fillRect(8, 4, 1.4, 1.6);
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 4, hy - 1, 9, 'rgba(255,230,80,A)', 0.4); g.restore();
    g.strokeStyle = gb.skin; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, -22 + crouch); g.lineTo(12, -16 + crouch + step * 2); g.stroke();
    if (gb.carry === 'sack') { g.fillStyle = '#a0804a'; U.ellipse(g, -10, -24 + crouch, 8, 9); g.fill(); g.strokeStyle = '#6a5030'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, -32 + crouch); g.lineTo(2, -24 + crouch); g.stroke(); g.fillStyle = '#ffd23f'; U.circle(g, -8, -31 + crouch, 1.6); g.fill(); }
    else if (gb.carry === 'spear') { g.strokeStyle = '#7a5030'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, -4 + crouch); g.lineTo(16, -50 + crouch); g.stroke(); g.fillStyle = '#b8b8c0'; g.beginPath(); g.moveTo(14, -50 + crouch); g.lineTo(16.6, -60 + crouch); g.lineTo(18, -49 + crouch); g.fill(); }
    else if (gb.carry === 'lantern') { g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, -16 + crouch); g.lineTo(14, -10 + crouch); g.stroke(); g.fillStyle = '#3a2a1a'; g.fillRect(11, -10 + crouch, 7, 9); g.fillStyle = '#9dff6a'; g.fillRect(12.4, -8.6 + crouch, 4.2, 6); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 14.5, -5.5 + crouch, 30, 'rgba(150,255,100,A)', 0.55 + Math.sin(t * 9) * 0.1); g.restore(); }
    else if (gb.carry === 'shroom') { g.fillStyle = '#efdcc0'; g.fillRect(12, -22 + crouch, 3, 12); g.fillStyle = '#e0484f'; g.beginPath(); g.ellipse(13.5, -22 + crouch, 8, 6, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; U.circle(g, 11, -25 + crouch, 1.2); g.fill(); U.circle(g, 16, -24 + crouch, 1); g.fill(); }
    g.restore();
  }
  function drawLeshen(g, gy, t) {
    const L = leshen, walk = L.stopped > 0 ? 0 : Math.sin(L.ph), head = L.stopped > 0 ? Math.sin(t * 0.7) * 0.15 : 0;
    g.save(); g.translate(L.x, gy); g.scale(L.dir * 1.2, 1.2); g.globalAlpha = 0.92;
    g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 0, 2, 60, 8); g.fill();
    g.strokeStyle = '#1c1420'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const p of [0, Math.PI]) { const k = Math.sin(L.ph + p) * (L.stopped > 0 ? 0 : 14); g.lineWidth = 11; g.beginPath(); g.moveTo(p ? -14 : 14, -120); g.quadraticCurveTo((p ? -18 : 18) + k * 0.5, -60, (p ? -10 : 10) + k, 0); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo((p ? -10 : 10) + k, -2); g.lineTo((p ? -22 : 0) + k, 2); g.moveTo((p ? -10 : 10) + k, -2); g.lineTo((p ? 0 : 22) + k, 2); g.stroke(); }
    g.fillStyle = '#211826'; g.beginPath(); g.moveTo(-26, -110); g.quadraticCurveTo(-36, -190, -10, -230); g.lineTo(12, -232); g.quadraticCurveTo(34, -190, 26, -110); g.quadraticCurveTo(0, -96, -26, -110); g.fill(); g.strokeStyle = 'rgba(150,200,140,.35)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(120,140,90,.5)'; g.lineWidth = 1.4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(-18 + k * 6, -222 + (k % 2) * 6); g.lineTo(-20 + k * 6 + Math.sin(t + k) * 2, -150 - (k % 3) * 10); g.stroke(); }
    g.fillStyle = 'rgba(90,120,70,.6)'; for (let k = 0; k < 9; k++) { U.ellipse(g, -20 + (k * 13) % 44, -200 + ((k * 29) % 80), 5, 2.6, k); g.fill(); }
    g.strokeStyle = '#1c1420'; for (const sd of [-1, 1]) { const sw = sd * walk * 0.18; g.lineWidth = 7; g.beginPath(); g.moveTo(sd * 22, -214); g.quadraticCurveTo(sd * 40, -160 + sw * 40, sd * 34 + sw * 30, -96); g.stroke(); g.lineWidth = 2.4; for (let f = -1; f <= 1; f++) { g.beginPath(); g.moveTo(sd * 34 + sw * 30, -96); g.lineTo(sd * (36 + f * 6) + sw * 30, -78 + Math.abs(f) * 4); g.stroke(); } }
    g.save(); g.translate(2, -236); g.rotate(head);
    g.strokeStyle = '#d8ccb8'; g.lineWidth = 3.6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 8, -14); g.quadraticCurveTo(sd * 30, -34, sd * 40, -70); g.moveTo(sd * 22, -30); g.lineTo(sd * 40, -38); g.moveTo(sd * 30, -46); g.lineTo(sd * 22, -64); g.moveTo(sd * 36, -58); g.lineTo(sd * 54, -66); g.stroke(); }
    g.fillStyle = '#e8dcc6'; g.beginPath(); g.moveTo(-12, -18); g.quadraticCurveTo(-14, 2, -6, 14); g.lineTo(-3, 26); g.lineTo(3, 26); g.lineTo(6, 14); g.quadraticCurveTo(14, 2, 12, -18); g.quadraticCurveTo(0, -24, -12, -18); g.fill();
    g.fillStyle = '#120a10'; U.ellipse(g, -5, -4, 4, 5); g.fill(); U.ellipse(g, 5, -4, 4, 5); g.fill(); g.fillRect(-2, 12, 1.4, 6); g.fillRect(1, 12, 1.4, 6);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const sd of [-5, 5]) U.glow(g, sd, -4, 10, 'rgba(255,90,60,A)', 0.75); g.restore();
    g.fillStyle = '#ff6a4a'; U.circle(g, -5, -4, 1.4); g.fill(); U.circle(g, 5, -4, 1.4); g.fill();
    g.restore();
    g.restore();
    for (let k = 0; k < 3; k++) { const a = t * 1.2 + k * 2.1, cx = L.x + Math.cos(a) * 70, cy = gy - 300 + Math.sin(a * 1.3) * 26, fl = Math.sin(t * 10 + k) * 4; g.strokeStyle = '#120a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 7, cy - fl); g.lineTo(cx, cy); g.lineTo(cx + 7, cy - fl); g.stroke(); }
  }
  function drawFox(g) {
    const gy = groundY(), x = fox.x, sit = fox.sit > 0, step = Math.sin(fox.ph), t = E.time;
    g.save(); g.translate(x, gy); g.scale(fox.dir, 1);
    g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 0, 1, 30, 4); g.fill();
    // tail
    const sw = Math.sin(t * (sit ? 2 : 6)) * 0.25; g.save(); g.translate(-24, sit ? -10 : -24); g.rotate((sit ? 0.9 : 0.3) + sw); g.fillStyle = '#d9682a'; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(-26, -16, -40, 2); g.quadraticCurveTo(-24, 8, 0, 5); g.fill(); g.fillStyle = '#fff4e6'; g.beginPath(); g.moveTo(-30, -6); g.quadraticCurveTo(-40, -6, -40, 2); g.quadraticCurveTo(-34, 6, -28, 4); g.fill(); g.restore();
    g.fillStyle = '#3a2016'; // legs
    if (sit) { g.fillRect(8, -16, 4, 16); g.fillRect(14, -16, 4, 16); U.ellipse(g, -10, -4, 14, 6); g.fill(); }
    else for (const [lx, p] of [[-16, 0], [-10, Math.PI], [12, Math.PI], [18, 0]]) { const s = Math.sin(fox.ph + p) * 5; g.beginPath(); g.moveTo(lx, -20); g.lineTo(lx + s, -1); g.lineWidth = 4; g.strokeStyle = '#3a2016'; g.stroke(); }
    // body
    g.fillStyle = '#e0702e'; if (sit) { g.beginPath(); g.ellipse(2, -20, 15, 16, -0.6, 0, TAU); g.fill(); } else { U.ellipse(g, 0, -24 + step * 0.8, 24, 10); g.fill(); }
    g.fillStyle = '#fff1df'; if (sit) { U.ellipse(g, 10, -22, 6, 9, -0.3); g.fill(); } else { U.ellipse(g, 6, -19 + step * 0.8, 12, 4); g.fill(); }
    // head
    const hx = sit ? 12 : 24, hy = sit ? -40 : -30 + step * 0.8; g.fillStyle = '#e0702e'; g.beginPath(); g.moveTo(hx - 8, hy - 6); g.lineTo(hx + 14, hy + 2); g.lineTo(hx - 6, hy + 8); g.closePath(); g.fill(); U.circle(g, hx - 3, hy, 8); g.fill();
    g.fillStyle = '#fff1df'; g.beginPath(); g.moveTo(hx, hy + 2); g.lineTo(hx + 14, hy + 2); g.lineTo(hx - 2, hy + 8); g.fill();
    g.fillStyle = '#e0702e'; g.beginPath(); g.moveTo(hx - 9, hy - 4); g.lineTo(hx - 7, hy - 17); g.lineTo(hx - 1, hy - 6); g.fill(); g.beginPath(); g.moveTo(hx - 3, hy - 5); g.lineTo(hx + 1, hy - 16); g.lineTo(hx + 4, hy - 4); g.fill();
    g.fillStyle = '#1a0f0a'; U.circle(g, hx + 14, hy + 2, 1.8); g.fill(); g.fillStyle = (Math.sin(t * 0.9) > 0.97) ? '#e0702e' : '#1a0f0a'; U.circle(g, hx + 1, hy - 1, 1.6); g.fill();
    g.restore();
  }
  function drawSnail(g, sn) {
    if (sn.slug || sn.bug) return drawSlugBug(g, sn);
    g.save(); g.translate(sn.x, sn.y); g.rotate(sn.a); g.scale(sn.dir, 1); const t = E.time, str = Math.sin(t * 2 + sn.si) * 0.08;
    g.fillStyle = '#9fb39a'; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(0, -4, 11 * (1 + str), -2); g.quadraticCurveTo(14, -6, 12, -9); g.lineTo(9, -6); g.quadraticCurveTo(0, 2, -10, 0); g.fill();
    g.strokeStyle = '#8ea489'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, -8); g.lineTo(15, -15); g.moveTo(10, -8); g.lineTo(11, -14); g.stroke(); g.fillStyle = '#222'; U.circle(g, 15, -15, 1.2); g.fill(); U.circle(g, 11, -14, 1.2); g.fill();
    g.fillStyle = sn.c; U.circle(g, -2, -7, 7); g.fill(); g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.45, rr = 6.5 - i * 0.24; g.lineTo(-2 + Math.cos(a) * rr, -7 + Math.sin(a) * rr); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; U.circle(g, -4, -10, 2); g.fill();
    g.restore();
  }
  function drawSlugBug(g, sn) {
    const t = E.time; g.save(); g.translate(sn.x, sn.y); g.rotate(sn.a); g.scale(sn.dir * 1.6, 1.6);
    if (sn.bug) { // ladybug on the cap
      g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, 1, -2, 6, 3); g.fill(); g.fillStyle = '#111'; U.circle(g, 5, -4, 2.6); g.fill();
      g.fillStyle = '#e8202a'; g.beginPath(); g.ellipse(0, -4.5, 6, 4.5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#111'; for (const [x, y] of [[-3, -6], [0, -7.5], [3, -6], [-1.5, -4.2]]) { U.circle(g, x, y, 1); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 0.8; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 3, -1); g.lineTo(k * 3 + Math.sin(t * 20 + k) * 1.5, 1); g.stroke(); }
    } else { // slug: long soft body, a mantle hump, eye stalks that wave
      const str = Math.sin(t * 1.6 + sn.si) * 0.1, L = 16 * (1 + str);
      g.fillStyle = sn.c; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.4, -5, 0, -6); g.quadraticCurveTo(L * 0.55, -8, L * 0.8, -5); g.quadraticCurveTo(L * 0.95, -2, L * 0.85, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)'; U.ellipse(g, -L * 0.1, -5, L * 0.5, 1.4); g.fill(); g.fillStyle = 'rgba(0,0,0,.15)'; U.ellipse(g, L * 0.35, -6, 5, 3); g.fill();
      if (sn.spots) { g.fillStyle = '#5a4430'; for (let k = 0; k < 6; k++) { U.circle(g, -L * 0.7 + k * L * 0.25, -3 - (k % 2) * 1.5, 1.2); g.fill(); } }
      g.strokeStyle = sn.c; g.lineWidth = 1.3; const wv = Math.sin(t * 2.4 + sn.si) * 1.5; g.beginPath(); g.moveTo(L * 0.75, -5); g.lineTo(L * 0.95 + wv, -12); g.moveTo(L * 0.7, -5); g.lineTo(L * 0.8, -11 - wv * 0.5); g.stroke(); g.fillStyle = '#222'; U.circle(g, L * 0.95 + wv, -12, 1.1); g.fill(); U.circle(g, L * 0.8, -11 - wv * 0.5, 1.1); g.fill();
    }
    g.restore();
  }
  function updBugs(dt, gy) {
    const W = E.w, m = E.mouse, t = E.time;
    for (const c of crawlers) {
      c.ph += dt * (c.k === 'cater' ? 3 : 10);
      if (c.wait > 0) { c.wait -= dt; continue; }
      const sp = c.k === 'cater' ? 7 * (0.4 + Math.max(0, Math.sin(c.ph)) * 1.2) : c.k === 'stag' ? 14 : 20; c.x += c.dir * sp * dt;
      if (Math.random() < dt * 0.12) { c.wait = U.rand(1, 4); if (Math.random() < 0.4) c.dir *= -1; }
      if (c.x < 20) c.dir = 1; if (c.x > W - 20) c.dir = -1;
      if (m.power > 0.3 && U.dist(m.x, m.y, c.x, gy + c.dy) < 70) { c.dir = m.x > c.x ? -1 : 1; c.wait = 0; }
    }
    for (const mo of moths) {
      mo.t -= dt; mo.ph += dt * 22;
      if (m.power > 0.3 && U.dist(m.x, m.y, mo.x, mo.y) < 320) mo.tgt = { x: m.x, y: m.y, lamp: true };
      else if (!mo.tgt || mo.t < 0 || mo.tgt.lamp) { mo.t = U.rand(4, 9); const glowing = shrooms.filter((s) => s.st.glow && s.k > 0.5); const s = glowing.length ? U.pick(glowing) : null; mo.tgt = s ? { x: s.mid, y: s.Yt - 20 } : { x: Math.random() * W, y: U.rand(E.h * 0.3, gy - 60) }; }
      const tx = mo.tgt.x + Math.cos(t * 1.7 + mo.ph * 0.05) * 40, ty = mo.tgt.y + Math.sin(t * 2.3 + mo.ph * 0.04) * 26;
      mo.a = U.turn(mo.a, Math.atan2(ty - mo.y, tx - mo.x) + Math.sin(mo.ph * 0.13) * 0.9, dt * 5); mo.x += Math.cos(mo.a) * 60 * dt; mo.y += Math.sin(mo.a) * 60 * dt;
    }
  }
  function drawBugs(g, gy) {
    const t = E.time;
    for (const c of crawlers) {
      const y = gy + c.dy; g.save(); g.translate(c.x, y); g.scale(c.dir * 1.7, 1.7);
      if (c.k === 'cater') { for (let i = 0; i < 7; i++) { const x = -i * 5, hump = i > 1 && i < 5 ? Math.max(0, Math.sin(c.ph)) * 4 : 0; g.fillStyle = i % 2 ? c.c : '#5aa83a'; U.circle(g, x, -3 - hump, 3.4); g.fill(); g.fillStyle = c.c2; U.circle(g, x, -5.6 - hump, 0.9); g.fill(); } g.fillStyle = '#3a5a2a'; U.circle(g, 3, -3.5, 3.2); g.fill(); g.fillStyle = '#111'; U.circle(g, 4.2, -4.4, 0.9); g.fill(); }
      else {
        const big = c.k === 'stag' ? 1.3 : 1; g.scale(big, big); g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 0, 0, 9, 2); g.fill();
        g.strokeStyle = '#1a1210'; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { const s = Math.sin(c.ph + k * 2) * (c.wait > 0 ? 0 : 2); g.beginPath(); g.moveTo(k * 4, -3); g.lineTo(k * 4 + 2 + s, 0); g.stroke(); }
        g.fillStyle = c.c; g.beginPath(); g.ellipse(-1, -5, 8, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = c.c2; g.globalAlpha = 0.6; U.ellipse(g, -3, -8, 3.5, 1.2); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(-1, -10); g.lineTo(-1, -5); g.stroke();
        g.fillStyle = '#1a1210'; U.circle(g, 7.5, -4, 2.6); g.fill();
        if (c.k === 'stag') { g.strokeStyle = '#5a3a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, -5); g.quadraticCurveTo(15, -10, 15, -5); g.moveTo(9, -3); g.quadraticCurveTo(15, -1, 14, -4); g.stroke(); }
      }
      g.restore();
    }
    for (const mo of moths) { const fl = Math.abs(Math.sin(mo.ph)); g.save(); g.translate(mo.x, mo.y); g.rotate(mo.a); g.scale(1.5, 1.5); g.fillStyle = mo.c; for (const sd of [-1, 1]) { U.ellipse(g, -1, sd * 4 * fl, 4, 4.5 * fl + 0.4); g.fill(); } g.fillStyle = '#6a5a48'; U.ellipse(g, 0, 0, 4, 1.4); g.fill(); g.restore(); }
  }
  function drawFrog(g) {
    const f = frog, y = f.y - (f.h || 0); g.save(); g.translate(f.x, y); g.scale(f.dir, 1);
    if (f.croak > 0) { g.fillStyle = 'rgba(240,230,170,.9)'; U.circle(g, 6, -4, 4 + Math.sin(f.croak * 12) * 2); g.fill(); }
    g.fillStyle = '#3e8f3a'; U.ellipse(g, 0, -7, 11, 7); g.fill(); g.fillStyle = '#2f6e2c'; U.ellipse(g, -6, -3, 6, 4); g.fill(); g.fillStyle = '#4fae46'; U.circle(g, 5, -12, 4); g.fill(); U.circle(g, -1, -12, 4); g.fill(); g.fillStyle = '#111'; U.circle(g, 6, -12.5, 1.6); g.fill(); U.circle(g, 0, -12.5, 1.6); g.fill(); g.restore();
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, gy = groundY();
    g.drawImage(bg, 0, 0, W, H);
    // glowing caps light the mist around them
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of shrooms) if (s.st.glow && s.k > 0.2) U.glow(g, s.mid, (s.Yt + s.Yb) / 2, Math.max(s.w, s.Yb - s.Yt) * 0.95, s.st.glow, (0.1 + Math.sin(t * 0.8 + s.seed) * 0.04) * s.k);
    g.restore();
    if (leshen) drawLeshen(g, gy, t);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // pulsing glow spots
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of shrooms) if (s.st.glow) for (const p of s.glowSpots) { const k = s.k, x = s.mid + (p.x - s.mid) * k, y = s.gy + (p.y - s.gy) * k; U.glow(g, x, y, p.sz * 2.6 * k, s.st.glow, 0.35 + Math.sin(t * 1.6 + p.ph) * 0.25); }
    g.restore();
    // slime trails + snails
    g.strokeStyle = 'rgba(200,230,255,.35)'; g.lineWidth = 1.5; for (const sn of snails) { if (sn.trail.length < 2) continue; g.beginPath(); sn.trail.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); }
    for (const sn of snails) if (sn.s) drawSnail(g, sn);
    g.drawImage(floor, 0, gy - 40, W, floor.height);
    drawBugs(g, gy);
    if (fox) drawFox(g);
    for (const gb of goblins) drawGoblin(g, gb, gy, t);
    drawFrog(g);
    // spores
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const p of spores) { const a = Math.min(1, p.t, (p.life - p.t)) * 0.8; U.glow(g, p.x, p.y, 5, p.c, a); }
    // fireflies
    const dim = raining > 0 ? 0.35 : 1;
    for (const f of flies) { const b = Math.pow(0.5 + 0.5 * Math.sin(t * f.f + f.ph), 3) * dim; if (b < 0.03) continue; U.glow(g, f.x, f.y, 14, 'rgba(215,255,120,A)', b * 0.8); g.fillStyle = `rgba(250,255,200,${b})`; g.fillRect(f.x - 1, f.y - 1, 2, 2); }
    // fairies with sparkle trails
    for (const fa of fairies) {
      for (const p of fa.trail) { const a = 1 - p.t / 1.1; U.glow(g, p.x, p.y, 5 * a + 1, `rgba(${fa.c},A)`, a * 0.7); }
      U.glow(g, fa.x, fa.y, 22, `rgba(${fa.c},A)`, 0.8); const fl = Math.abs(Math.sin(t * 40 + fa.ph)); g.fillStyle = 'rgba(255,255,255,.55)'; U.ellipse(g, fa.x - 4, fa.y - 3, 5, 2.5 * fl + 0.5, -0.5); g.fill(); U.ellipse(g, fa.x + 4, fa.y - 3, 5, 2.5 * fl + 0.5, 0.5); g.fill(); g.fillStyle = fa.core; U.circle(g, fa.x, fa.y, 2.6); g.fill();
    }
    g.restore();
    // rain + drips
    if (raining > 0) { const a = Math.min(1, raining / 3, 1); g.strokeStyle = `rgba(190,200,255,${0.28 * a})`; g.lineWidth = 1; g.beginPath(); for (const p of rainLines) { g.moveTo(p.x, p.y); g.lineTo(p.x - 1, p.y - 14); } g.stroke(); }
    g.fillStyle = 'rgba(200,220,255,.8)'; for (const d of drops) { U.ellipse(g, d.x, d.y, 1.8, d.hang > 0 ? 2 + (0.4 - d.hang) * 5 : 3.2); g.fill(); }
    g.strokeStyle = 'rgba(200,220,255,.6)'; g.lineWidth = 1; for (const s of splashes) { const k = s.t / 0.3; g.beginPath(); g.moveTo(s.x - 6 * k, s.y - 5 * k); g.lineTo(s.x, s.y); g.lineTo(s.x + 6 * k, s.y - 5 * k); g.stroke(); }
    // lantern cursor
    if (m.power > 0.05) {
      const a = m.power, sw = Math.sin(t * 2) * 0.12; g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; U.glow(g, m.x, m.y + 10, 90, 'rgba(255,200,110,A)', 0.35); g.globalCompositeOperation = 'source-over';
      g.translate(m.x, m.y - 14); g.rotate(sw); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 5, Math.PI, 0); g.stroke(); g.fillStyle = '#4a3420'; g.fillRect(-8, 4, 16, 4); g.fillRect(-7, 24, 14, 4);
      g.fillStyle = 'rgba(255,220,140,.85)'; g.fillRect(-6, 8, 12, 16); g.fillStyle = '#fff6cc'; U.ellipse(g, 0, 17, 2.5, 4 + Math.sin(t * 13) * 0.8); g.fill(); g.strokeStyle = '#4a3420'; g.lineWidth = 1.2; g.strokeRect(-6, 8, 12, 16); g.restore();
    }
  }
  function click(x, y) {
    for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, v = U.rand(30, 160); spores.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: U.rand(2, 4.5), c: U.pick(['rgba(200,150,255,A)', 'rgba(90,255,230,A)', 'rgba(255,220,120,A)']) }); }
    for (const f of flies) if (U.dist(f.x, f.y, x, y) < 200) f.a = Math.atan2(f.y - y, f.x - x);
    E.say(x, y, U.pick(['do not inhale. or do. I am a mushroom.', 'spores, the original cloud storage', 'bless you', 'you will see colours for an hour']), 1.8);
  }
  return { dbg: () => ({ goblins, leshen, summon(k) { if (k === 'leshen') leshT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

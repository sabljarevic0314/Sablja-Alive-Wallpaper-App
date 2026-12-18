'use strict';
// Painters for the Aquarium backdrop, "golden wreck cove": a far volcano whose purple water melts into the gold, a very
// distant kelp forest, a rock arch, a galleon snapped in two and coral stones over the sea floor. Painted ONCE per
// day / moonlit set into offscreen canvases by modes/aquarium.js; nothing here runs per frame.
const AquariumArt = (() => {
  const TAU = Math.PI * 2;
  const grad = (g, y0, y1, st) => { const gr = g.createLinearGradient(0, y0, 0, y1); for (const [p, c] of st) gr.addColorStop(p, c); return gr; };
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  const poly = (g, pts, f) => { path(g, pts); g.closePath(); g.fillStyle = f; g.fill(); };
  const line = (g, pts, c, w) => { path(g, pts); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const circ = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); };
  const oval = (g, x, y, rx, ry, f, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = f; g.fill(); };
  const rect = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  function glow(g, x, y, r, rgb, a, sy = 1) { g.save(); g.translate(x, y); g.scale(1, sy); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.45, `rgba(${rgb},${a * 0.36})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  const mist = (g, W, y0, y1, rgb, a) => rect(g, 0, y0, W, y1 - y0, grad(g, y0, y1, [[0, `rgba(${rgb},0)`], [0.62, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]));

  // long thin current bands, the underwater cousin of the lava / winter wind clouds
  function currents(g, W, H, list, seed) {
    const r = U.rng(seed), s = H / 1080;
    for (const [fx, fy, w, h, c] of list) {
      const x = W * fx, y = H * fy; g.fillStyle = c;
      for (let k = 0; k < 3; k++) { const ww = w * s * (1 - k * 0.24), xx = x + (r() - 0.5) * w * 0.5 * s, yy = y + k * h * s * 1.5;
        g.beginPath(); g.moveTo(xx - ww, yy); g.bezierCurveTo(xx - ww * 0.4, yy - h * s * 1.3, xx + ww * 0.3, yy - h * s * 0.2, xx + ww, yy - h * s * 0.4); g.bezierCurveTo(xx + ww * 0.35, yy + h * s * 0.7, xx - ww * 0.4, yy + h * s * 0.1, xx - ww, yy); g.fill(); }
    }
  }
  function sea(g, W, H, stops, surf, sunX, sunRgb, sunA) {
    rect(g, 0, 0, W, H, grad(g, 0, H, stops)); glow(g, W * sunX, -H * 0.06, W * 0.4, sunRgb, sunA, 0.7);
    const r = U.rng(4); for (let i = 0; i < 260; i++) { const t = r() * r(); oval(g, r() * W, t * H * 0.17, 16 + t * 150 + r() * 40, 1.2 + t * 9, `rgba(${surf},${0.5 * (1 - t) * (0.3 + r() * 0.7)})`); }
  }
  function specks(g, W, H, n, y0, y1, c, seed) { const r = U.rng(seed); for (let i = 0; i < n; i++) circ(g, r() * W, H * (y0 + r() * (y1 - y0)), 0.6 + r() * r() * 1.8, c); }
  // tiny far-off school, drawn as little darts
  // the distant school swims, so it is drawn live (one path, one fill) instead of being painted into the backdrop
  const SCHOOL = (() => { const r = U.rng(6); return Array.from({ length: 52 }, (_, i) => ({ x: (r() - 0.5) * 190, y: (r() - 0.5) * 50 + Math.sin(i * 0.5) * 10, i, k: 3.5 + r() * 3, ph: r() * Math.PI * 2 })); })();
  function school(g, W, H, t) {
    const s = H / 1080, m = 100 * s + 120, span = W + m * 2; // swims left, re-enters from the right
    const cx = (((W * 0.34 + m - t * 16 * s) % span) + span) % span - m, cy = H * 0.4 + (Math.sin(t * 0.11) * 34 + Math.sin(t * 0.29) * 10) * s;
    g.fillStyle = 'rgba(30,40,92,.55)'; g.beginPath();
    for (const f of SCHOOL) {
      const a = cx + (f.x + Math.sin(t * 0.7 + f.ph) * 7) * s + f.i * 2, b = cy + (f.y + Math.sin(t * 1.3 + f.ph * 2) * 3.5) * s, k = f.k * s, w = Math.sin(t * 9 + f.ph) * k * 0.22;
      g.moveTo(a - k, b); g.lineTo(a, b - k * 0.45); g.lineTo(a + k, b); g.lineTo(a + k * 1.6, b - k * 0.4 + w); g.lineTo(a + k * 1.6, b + k * 0.4 + w); g.lineTo(a + k, b); g.lineTo(a, b + k * 0.45); g.closePath();
    }
    g.fill();
  }

  // seabed seen in perspective: flat bands that open up toward the viewer
  function plain(g, W, H, topF, top, bot, band, seed, lip) {
    const r = U.rng(seed), y0 = H * topF, s = H / 1080, f = (x) => y0 + Math.sin(x * 0.006 + seed) * 4 * s + Math.sin(x * 0.019) * 2 * s;
    const pts = [[0, H]]; for (let x = 0; x <= W + 16; x += 16) pts.push([x, f(x)]); pts.push([W + 16, H]); poly(g, pts, grad(g, y0, H, [[0, top], [1, bot]]));
    if (lip) line(g, pts.slice(1, -1), lip, 2 * s);
    for (let i = 0; i < 70; i++) { const t = i / 70, y = y0 + 6 + t * t * (H - y0), x = r() * W, w = (30 + t * 190) * (0.5 + r()) * s; poly(g, [[x - w, y], [x - w * 0.2, y - (1.5 + t * 7) * s], [x + w, y], [x + w * 0.1, y + (1 + t * 3) * s]], band); }
    return f;
  }
  function frond(g, x, y, h, w, c, r) {
    const ph = r() * 6, pt = (t) => [x + Math.sin(t * 5 + ph) * w * 1.3 * t, y - h * t];
    const st = []; for (let i = 0; i <= 24; i++) st.push(pt(i / 24)); line(g, st, c, Math.max(2, w * 0.28));
    g.fillStyle = c; for (let i = 2; i < 30; i++) { const [a, b] = pt(i / 30), d = i % 2 ? 1 : -1, len = w * (1.5 + r() * 1.3) * (1.1 - i / 55);
      g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + d * len * 0.65, b - len * 0.75, a + d * len * 1.15, b - len * 0.9 + r() * 8); g.quadraticCurveTo(a + d * len * 0.8, b - len * 0.1, a, b + 5); g.fill(); }
  }
  function groves(g, W, H, spots, w, c, seed) { const r = U.rng(seed), s = H / 1080; for (const [fx, fy, h, n] of spots) for (let i = 0; i < n; i++) frond(g, W * fx + (i - (n - 1) / 2) * 34 * s, H * fy, H * h * (0.6 + r() * 0.5), w * s, c, r); }
  // round coral crowns, built like the autumn tree canopies: shadow blobs, body blobs, lit blobs
  function clump(g, x, y, rad, [dk, mid, hi], r) {
    for (let i = 0; i < 9; i++) circ(g, x + (r() - 0.5) * rad * 1.8, y + (r() - 0.35) * rad * 0.8, rad * (0.35 + r() * 0.25), dk);
    for (let i = 0; i < 9; i++) circ(g, x + (r() - 0.55) * rad * 1.5, y + (r() - 0.65) * rad * 0.8, rad * (0.25 + r() * 0.22), mid);
    for (let i = 0; i < 8; i++) circ(g, x + (r() - 0.75) * rad * 1.1, y + (r() - 0.9) * rad * 0.65, rad * (0.06 + r() * 0.1), hi);
  }
  function branch(g, x, y, h, c, tip, r) { const br = (a, b, ang, len, d) => { const x2 = a + Math.cos(ang) * len, y2 = b + Math.sin(ang) * len; line(g, [[a, b], [x2, y2]], c, d * h * 0.022); if (d > 1) { br(x2, y2, ang - 0.4 - r() * 0.25, len * 0.74, d - 1); br(x2, y2, ang + 0.4 + r() * 0.25, len * 0.74, d - 1); } else circ(g, x2, y2, h * 0.024, tip); }; br(x, y, -Math.PI / 2, h * 0.36, 4); }

  const GOLDC = [['#8a4a5c', '#c8705c', '#ffc488'], ['#4c4a74', '#7a6a94', '#d8b4b0'], ['#9a6038', '#d89448', '#ffd88a'], ['#245c66', '#3f8a7c', '#b0d8a0']];
  const HZ = 0.715;

  // purple water spreading out from the volcano's edge and melting into the golden sea
  function purpleWash(g, W, H, vx, amt = 1) {
    const gr = g.createRadialGradient(W * vx, H * 0.66, 0, W * vx, H * 0.66, W * 0.66);
    for (const [p, a] of [[0, 0.96], [0.3, 0.8], [0.6, 0.4], [1, 0]]) gr.addColorStop(p, `rgba(92,52,138,${a * amt})`);
    rect(g, 0, 0, W, H, gr);
  }
  // ------------------------------------------------ the volcano, drawn the way the Lava World draws its great one:
  // jagged faceted flanks with gullies, tapering white-hot flows with a bloom, cel-shaded ash puffs.
  // Local coordinates: px at 1080, from the middle of the crater mouth, mouth half-width 42, ground at y = 286.
  const jag = (a, b, rough, q, depth = 5) => { let p = [a, b], amp = rough; for (let d = 0; d < depth; d++) { const n = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], len = Math.hypot(x1 - x0, y1 - y0), o = (q() - 0.5) * len * amp; n.push([(x0 + x1) / 2 - (y1 - y0) / (len || 1) * o, (y0 + y1) / 2 + (x1 - x0) / (len || 1) * o], p[i]); } p = n; amp *= 0.82; } return p; };
  const MOUTH = 42, FOOT = 340, HALF = 350;
  const LIP = [[-MOUTH, 0], [-19, 13], [-4, 6], [17, 16], [MOUTH, -4]];
  let shape = null;
  function volcanoShape() { // outline and flow paths, made once so the night repaint lands exactly on the day's
    if (shape) return shape;
    const q = U.rng(19);
    const flank = (d) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([d * U.lerp(MOUTH, HALF, Math.pow(t, 1.45)), FOOT * t]); } let out = [p[0]]; for (let i = 1; i < p.length; i++) out = out.concat(jag(p[i - 1], p[i], 0.22, q, 3).slice(1)); return out; };
    const L = flank(-1), R = flank(1), spine = jag([8, 0], [56, FOOT], 0.2, q);
    const ribs = []; for (let i = 0; i < 12; i++) { const at = -0.92 + i * 0.167, line0 = jag([at * MOUTH, 8], [at * HALF * (0.75 + q() * 0.2), FOOT], 0.14, q, 4); ribs.push(line0.concat(line0.slice().reverse().map(([x, y], j) => [x + 5 + 22 * (1 - j / line0.length) * q(), y]))); }
    const flows = [], twigs = [];
    for (const [at, len, wd] of [[-0.8, 0.8, 12], [0.1, 0.5, 8], [0.8, 0.68, 10]]) {
      const main = jag([at * MOUTH * 0.7, 8], [at * HALF * 0.5, 286 * len], 0.2, q, 5), m = main[Math.floor(main.length * 0.4)];
      flows.push([main, wd]); twigs.push([jag(m, [m[0] + (at < 0 ? -50 : 50), m[1] + 80], 0.28, q, 4), wd * 0.5]);
    }
    return (shape = { outline: L.slice().reverse().concat(LIP, R), left: L, spine, ribs, flows, twigs });
  }
  function ribbon(g, pts, w0, w1, c0, c1) {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], nx = -(b[1] - a[1]), ny = b[0] - a[0], d = Math.hypot(nx, ny) || 1, hw = U.lerp(w0, w1, i / (pts.length - 1)) / 2; L.push([pts[i][0] + nx / d * hw, pts[i][1] + ny / d * hw]); R.push([pts[i][0] - nx / d * hw, pts[i][1] - ny / d * hw]); }
    const p0 = pts[0], p1 = pts[pts.length - 1], gr = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    poly(g, L.concat(R.reverse()), gr);
  }
  function stream(g, pts, w0, a = 1) {
    g.save(); g.globalCompositeOperation = 'lighter'; ribbon(g, pts, w0 * 4, 8, `rgba(255,90,40,${0.22 * a})`, 'rgba(255,60,40,0)'); g.restore();
    ribbon(g, pts, w0, 2, `rgba(255,225,130,${a})`, `rgba(240,70,40,${0.35 * a})`);
  }
  // flows, lip and the glare at the mouth; painted again after dark so they keep shining
  function crater(g, x, top, s) {
    const V = volcanoShape();
    g.save(); g.translate(x, top); g.scale(s, s);
    g.save(); g.beginPath(); V.outline.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.clip();
    glow(g, 0, 0, 160, '255,90,45', 0.46);
    for (const [pts, w] of V.flows) stream(g, pts, w);
    for (const [pts, w] of V.twigs) stream(g, pts, w, 0.85);
    g.restore();
    line(g, LIP, 'rgba(255,170,80,.9)', 2.5);
    glow(g, 0, 0, MOUTH * 3.4, '255,120,45', 0.6); glow(g, 0, 2, MOUTH * 1.3, '255,220,130', 0.75);
    g.restore();
  }
  function volcano(g, W, H, vx, k) {
    const base = H * (HZ + 0.02), s = H / 1080 * k, x = W * vx, top = base - 286 * s, V = volcanoShape();
    g.save(); g.translate(x, top); g.scale(s, s);
    poly(g, V.outline, grad(g, 0, FOOT, [[0, '#4c2160'], [1, '#84508c']]));
    g.save(); g.beginPath(); V.outline.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.clip();
    poly(g, [[8, -20]].concat(V.spine, [[HALF * 1.2, FOOT], [HALF * 1.2, -20]]), grad(g, 0, FOOT, [[0, '#2e1048'], [1, '#6a3c7c']]));
    V.ribs.forEach((rib, i) => poly(g, rib, i % 2 ? 'rgba(20,0,48,.3)' : 'rgba(255,125,115,.17)'));
    g.restore();
    line(g, V.left.slice(0, Math.floor(V.left.length * 0.7)), 'rgba(255,170,140,.5)', 1.8);
    g.restore();
    crater(g, x, top, s);
  }
  // the living part, as in the Lava World: a column of cel-shaded ash puffs, bright dashes running down the flows,
  // a breathing glow at the mouth and now and then a fountain of sparks. Sprites are cached.
  function eruption(W, H) {
    const s = H / 1080 * fit(W, H), x = W * VX, top = H * (HZ + 0.02) - 286 * s, V = volcanoShape();
    const smoke = U.cache(160, 160, (g) => {
      const list = [[80, 86, 46], [46, 92, 30], [114, 94, 32], [62, 62, 30], [102, 60, 28], [80, 108, 32]];
      const union = (dx, dy, k, c) => { g.beginPath(); for (const [px, py, r] of list) { g.moveTo(px + dx + r * k, py + dy); g.arc(px + dx, py + dy, r * k, 0, TAU); } g.fillStyle = c; g.fill(); };
      union(0, 0, 1, '#d8605c'); g.globalCompositeOperation = 'source-atop'; union(-1, -5, 1, '#6e2c5c'); union(-3, -15, 0.97, '#3e1c50');
      g.strokeStyle = '#6e2c5c'; g.lineWidth = 3; g.lineCap = 'round'; for (const [px, py, r] of [list[0], list[3], list[2]]) { g.beginPath(); g.arc(px, py, r * 0.7, Math.PI * 1.15, Math.PI * 1.7); g.stroke(); }
    }, true);
    const LIFE = 11, N = 28, r = U.rng(31);
    const puffs = Array.from({ length: N }, () => ({ x: (r() - 0.5) * 18, r: 11 + r() * 5, vy: 22 + r() * 9, ax: 2.6 + r() * 1.2 }));
    const sparks = Array.from({ length: 34 }, () => ({ off: r(), vx: (r() - 0.5) * 130, vy: 120 + r() * 150 }));
    return {
      draw(g, t, night) {
        const erupting = Math.max(0, Math.sin(t * 0.17) - 0.9) * 10; // a few seconds, a couple of times a minute
        g.save();
        // oldest first, so each new puff billows out in front of the smoke above it
        const head = Math.floor(t / (LIFE / N));
        for (let n = N - 1; n >= 0; n--) {
          const id = head - n, p = puffs[((id % N) + N) % N], age = t - id * (LIFE / N);
          if (age < 0 || age > LIFE) continue;
          const d = (p.r + age * 5.4) * 2.5 * s;
          g.globalAlpha = U.clamp((LIFE - age) / 5, 0, 1) * U.clamp(0.35 + age * 1.5, 0, 0.94);
          g.drawImage(smoke, x + (p.x + p.ax * age * age / 2) * s - d / 2, top - p.vy * age * s - d / 2, d, d);
        }
        g.globalAlpha = 1;
        g.save(); g.translate(x, top); g.scale(s, s);
        g.setLineDash([16, 30]); g.lineWidth = 2.6; g.strokeStyle = 'rgba(255,232,160,.7)'; g.lineDashOffset = -t * 20;
        for (const [pts] of V.flows) { g.beginPath(); for (let i = 0; i < pts.length * 0.75; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.stroke(); }
        g.restore();
        g.globalCompositeOperation = 'lighter';
        U.glow(g, x, top + 4 * s, (96 + erupting * 34 + night * 26) * s, 'rgba(255,125,60,A)', 0.4 + Math.sin(t * 2) * 0.1 + erupting * 0.2 + night * 0.12);
        for (let i = 0; i < sparks.length; i++) {
          if (i >= 8 && erupting < 0.05) break; // a few embers always, the rest only in a fountain
          const p = sparks[i], age = (t * 0.55 + p.off) % 1, q = age * 1.8;
          const px = x + p.vx * q * 0.6 * s, py = top + (4 - p.vy * q + 105 * q * q) * s;
          if (py > top + 12 * s) continue;
          g.globalAlpha = (1 - age) * (i < 8 ? 0.85 : Math.min(1, erupting));
          g.fillStyle = i % 3 ? '#ff9a3c' : '#ffe2a0'; g.fillRect(px, py, 3.2 * s, 3.2 * s);
        }
        g.restore();
      }
    };
  }
  // very far kelp forest in three depths; the farthest is barely darker than the water. Bases are hidden by the seabed.
  function forest(g, W, H, vx, seed) {
    const s = H / 1080, r = U.rng(seed);
    for (const [alpha, col, lo, hi, step, w] of [[0.22, '#2c5f78', 0.07, 0.17, 30, 4.5], [0.36, '#214f6a', 0.09, 0.25, 62, 6], [0.55, '#1a465e', 0.05, 0.2, 130, 7.5]]) {
      const c = document.createElement('canvas'), k = U.bgScale; c.width = Math.ceil(W * k); c.height = Math.ceil(H * k);
      const q = c.getContext('2d'); q.scale(k, k);
      for (let x = r() * step * s; x < W; x += step * s * (0.5 + r())) {
        const near = Math.abs(x / W - vx), clear = near < 0.13 ? 0.35 : 1; // thin out so the volcano stays readable
        const swell = 0.65 + 0.35 * Math.sin(x * 0.007 + alpha * 20);
        frond(q, x, H * (HZ + 0.012), H * (lo + r() * (hi - lo)) * swell * clear, w * s * (0.7 + r() * 0.6), col, r);
      }
      g.globalAlpha = alpha; g.drawImage(c, 0, 0, W, H); g.globalAlpha = 1; c.width = c.height = 0;
    }
  }
  // a rock standing on the sand with coral growing out of its top
  function coralRock(g, x, y, rad, pal, seed) {
    const r = U.rng(seed);
    oval(g, x, y + 2, rad * 1.45, rad * 0.2, 'rgba(10,30,60,.3)');
    clump(g, x, y - rad * 0.78, rad * 0.82, pal, r);
    poly(g, [[x - rad * 1.2, y], [x - rad * 0.92, y - rad * 0.5], [x - rad * 0.4, y - rad * 0.72], [x + rad * 0.28, y - rad * 0.62], [x + rad * 0.86, y - rad * 0.42], [x + rad * 1.2, y]], '#3d566e');
    line(g, [[x - rad * 1.2, y], [x - rad * 0.92, y - rad * 0.5], [x - rad * 0.4, y - rad * 0.72], [x + rad * 0.28, y - rad * 0.62]], 'rgba(255,214,150,.6)', Math.max(1.5, rad * 0.05));
  }
  // loose stones in mixed shapes; the coral is drawn first and the stone covers its foot, so nothing can float
  function stone(g, x, y, rad, pal, seed) {
    const r = U.rng(seed), kind = seed % 4, squat = 0.5 + r() * 0.35, top = y - rad * squat;
    oval(g, x, y + 2, rad * 1.4, rad * 0.18, 'rgba(10,30,60,.3)');
    if (kind === 0) clump(g, x + (r() - 0.5) * rad * 0.5, top - rad * 0.12, rad * (0.6 + r() * 0.3), pal, r);
    else if (kind === 1) { for (let i = 0; i < 3; i++) branch(g, x + (i - 1) * rad * 0.45, top + rad * 0.25, rad * (1.1 + r() * 0.8), pal[1], pal[2], r); }
    else if (kind === 2) { for (let i = 0; i < 4; i++) { const px = x + (i - 1.5) * rad * 0.3, h = rad * (0.6 + r() * 0.9); line(g, [[px, top + rad * 0.2], [px + (i - 1.5) * rad * 0.08, top - h]], pal[1], rad * 0.2); oval(g, px + (i - 1.5) * rad * 0.08, top - h, rad * 0.12, rad * 0.07, pal[2]); } }
    else { for (let i = 0; i <= 10; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 10); line(g, [[x, top + rad * 0.2], [x + Math.cos(a) * rad * 0.95, top + rad * 0.2 + Math.sin(a) * rad * 1.15]], pal[i % 2 ? 1 : 2], Math.max(1.5, rad * 0.09)); } }
    const pts = [[x - rad * (1 + r() * 0.3), y], [x - rad * (0.8 + r() * 0.2), y - rad * squat * (0.55 + r() * 0.25)], [x - rad * (0.2 + r() * 0.3), top - rad * r() * 0.18], [x + rad * (0.2 + r() * 0.3), top + rad * r() * 0.12], [x + rad * (0.75 + r() * 0.2), y - rad * squat * (0.4 + r() * 0.3)], [x + rad * (1 + r() * 0.3), y]];
    const tone = ['#3d566e', '#4c4a6e', '#35606a', '#5a5068'][(r() * 4) | 0];
    poly(g, pts, tone); poly(g, [pts[3], pts[4], pts[5], [x + rad * 0.15, y]], 'rgba(10,20,52,.3)');
    line(g, pts.slice(0, 4), 'rgba(255,214,150,.55)', Math.max(1.2, rad * 0.05));
    if (r() > 0.45) oval(g, x + rad * (1.3 + r() * 0.2), y - rad * 0.12, rad * 0.26, rad * 0.15, tone);
  }
  function rockArch(g, W, H, at, k) {
    const s = H / 1080;
    g.save(); g.translate(W * at, H * (HZ + 0.03)); g.scale(s * k, s * k);
    oval(g, 0, 6, 290, 22, 'rgba(10,30,60,.3)');
    const outer = [[-250, 10], [-222, -92], [-196, -210], [-132, -300], [-40, -344], [60, -326], [142, -262], [186, -172], [214, -70], [250, 10]], inner = [[140, 10], [118, -76], [96, -162], [44, -218], [-22, -232], [-84, -196], [-116, -112], [-138, 10]];
    // coral first, then the rock over its lower half: it can only look rooted
    const r = U.rng(19);
    for (const [x, y, rad, c] of [[-40, -338, 46, 0], [58, -322, 36, 2], [-128, -292, 34, 1], [140, -256, 28, 3], [-192, -206, 22, 2]]) clump(g, x, y - rad * 0.12, rad, GOLDC[c], r);
    for (const [x, y, h] of [[-88, -318, 62], [100, -292, 46]]) branch(g, x, y + 8, h, '#d8786c', '#ffd0a8', r);
    poly(g, outer.concat(inner), grad(g, -340, 10, [[0, '#8a6a92'], [1, '#46688a']]));
    poly(g, [[-40, -344], [60, -326], [142, -262], [186, -172], [214, -70], [250, 10], [186, 10], [158, -88], [128, -182], [76, -246], [10, -280]], 'rgba(40,30,90,.4)');
    poly(g, [[-196, -210], [-150, -170], [-164, -70], [-186, -20], [-172, -92]], 'rgba(40,30,90,.3)');
    line(g, outer.slice(0, 7), 'rgba(255,214,150,.85)', 3.5); line(g, inner, 'rgba(255,214,150,.4)', 3);
    for (const [x, y, rad, c] of [[-232, 4, 40, 0], [-150, 8, 24, 3], [150, 6, 26, 2], [238, 4, 44, 1]]) coralRock(g, x, y, rad, GOLDC[c], x + 400);
    g.restore();
  }
  // a space submarine snapped amidships: tail with its thrusters leaning back, domed nose thrown forward,
  // hull hoops and torn cables in the gap. Dead metal: nothing on it lights up.
  function brokenWreck(g, W, H, at, k) {
    const s = H / 1080, hull = '#5a6c94', hd = '#35436a', lite = '#8d9fbe', trim = '#e8c99a', dark = '#1d2748';
    const port = (x, y, r) => { circ(g, x, y, r + 3, trim); circ(g, x, y, r, dark); line(g, [[x - r * 0.5, y - r * 0.2], [x - r * 0.1, y - r * 0.55]], 'rgba(200,225,240,.5)', 2); };
    const curve = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
    const seam = (d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(new Path2D(d)); };
    g.save(); g.translate(W * at, H * (HZ + 0.045)); g.scale(s * k, s * k);
    oval(g, -10, 14, 300, 14, 'rgba(10,30,60,.24)');
    // half buried: everything below this uneven sand line is cut away, so the real seabed shows through
    const lip = []; for (let x = -340; x <= 340; x += 20) lip.push([x, 13 + Math.sin(x * 0.031) * 4 + Math.sin(x * 0.083 + 2) * 2.5]);
    g.save(); path(g, [[-360, -260], [360, -260], [360, lip[lip.length - 1][1]], ...[...lip].reverse(), [-360, lip[0][1]]]); g.closePath(); g.clip();
    // gap: bare hull hoops, spine girder, loose plates and cables
    for (let i = 0; i < 4; i++) { const x = -34 + i * 22; seam(`M${x} 12C${x - 26} -20 ${x - 16} -${66 - Math.abs(i - 1.5) * 14} ${x + 8} -${70 - Math.abs(i - 1.5) * 16}`, hd, 6); }
    line(g, [[-56, -16], [50, -40]], hd, 9); line(g, [[-40, -20], [36, -38]], lite, 2);
    seam('M-58 -48C-30 -30 -30 -2 -8 8', dark, 4); seam('M56 -52C36 -40 40 -14 18 -6', dark, 3); seam('M-56 -30C-38 -26 -36 -12 -30 2', '#b4735a', 2.5);
    // tail half: thrusters, swept fin, portholes
    g.save(); g.translate(-150, -8); g.rotate(-0.13);
    curve('M-70 -34L-142 -128L-104 -126L-14 -48Z', hd); seam('M-70 -36L-138 -124', trim, 3);
    for (const y of [-38, -4]) { poly(g, [[-124, y - 2], [-168, y - 14], [-168, y + 22], [-124, y + 14]], hd); oval(g, -168, y + 4, 8, 18, dark); seam(`M-150 ${y - 9}L-150 ${y + 19}`, lite, 3); }
    const tail = 'M90 -62C20 -70 -70 -62 -128 -36L-128 14C-80 30 0 34 80 26L66 8L96 -6L68 -20L98 -38L74 -46Z';
    curve(tail, hull); g.save(); g.clip(new Path2D(tail)); rect(g, -140, -6, 260, 50, hd); seam('M-126 -30C-60 -58 20 -62 96 -54', lite, 6); for (const x of [-92, -34, 26]) seam(`M${x} -70Q${x - 10} -16 ${x} 40`, 'rgba(20,30,60,.45)', 2); g.restore();
    seam('M-128 -12C-60 -18 20 -20 78 -16', trim, 3.5);
    for (let i = 0; i < 4; i++) port(-86 + i * 38, -36, 9);
    g.restore();
    // nose half: conning tower with periscope, big viewing dome
    g.save(); g.translate(150, -6); g.rotate(0.2);
    curve('M-28 -56L-16 -108Q-12 -116 -2 -116L30 -116Q42 -114 46 -104L58 -54Z', hull); seam('M-18 -102L44 -102', trim, 3); port(14, -82, 9);
    seam('M4 -116L4 -150L28 -150', hd, 6); circ(g, 30, -150, 5, dark); seam('M22 -116L22 -132', hd, 3);
    const nose = 'M-82 -52C-20 -66 60 -66 106 -46C140 -30 146 -6 118 10C80 30 0 32 -76 24L-62 8L-92 -4L-66 -18L-96 -36L-72 -38Z';
    curve(nose, hull); g.save(); g.clip(new Path2D(nose)); rect(g, -100, -6, 260, 50, hd); seam('M-84 -48C-20 -60 56 -60 116 -36', lite, 6); for (const x of [-36, 24]) seam(`M${x} -68Q${x + 10} -16 ${x} 34`, 'rgba(20,30,60,.45)', 2); g.restore();
    seam('M-70 -18C-10 -20 60 -20 134 -16', trim, 3.5);
    for (let i = 0; i < 3; i++) port(-48 + i * 36, -36, 9);
    port(102, -22, 19); seam('M102 -41L102 -3M83 -22L121 -22', trim, 2.5);
    curve('M-10 8L40 44L62 42L44 8Z', hd); seam('M-8 10L40 42', trim, 2.5);
    g.restore();
    for (const [x, y, w, a] of [[-52, 12, 46, 0.12], [8, 18, 54, -0.08], [48, 6, 34, 0.3]]) line(g, [[x - w / 2, y - a * w / 2], [x + w / 2, y + a * w / 2]], hull, 7);
    g.restore();
    // a few soft ripples of sand where the hull goes under
    for (const [x, w] of [[-215, 110], [-120, 80], [-20, 70], [110, 90], [200, 80]]) line(g, lip.filter((p) => Math.abs(p[0] - x) < w / 2).map(([px, py]) => [px, py + 2]), 'rgba(232,206,178,.35)', 2.5);
    g.restore();
  }

  const ROCKS = [[0.05, 0.815, 52, 1], [0.22, 0.775, 26, 0], [0.31, 0.762, 18, 3], [0.67, 0.768, 24, 2], [0.95, 0.805, 46, 0]];
  // [x, y (fractions), radius px at 1080, seed: shape and colour], far ones first
  const STONES = [[0.125, 0.738, 11, 4], [0.265, 0.734, 10, 9], [0.385, 0.732, 9, 14], [0.605, 0.736, 11, 3], [0.715, 0.732, 9, 22], [0.93, 0.74, 12, 17],
    [0.17, 0.752, 17, 7], [0.6, 0.758, 14, 12], [0.76, 0.752, 13, 5], [0.025, 0.762, 22, 18],
    [0.115, 0.792, 30, 21], [0.285, 0.8, 22, 2], [0.7, 0.8, 30, 11], [0.885, 0.775, 20, 24],
    [0.19, 0.828, 36, 15], [0.385, 0.822, 24, 8], [0.455, 0.836, 18, 29], [0.575, 0.826, 30, 6], [0.765, 0.84, 34, 13], [0.88, 0.835, 24, 30],
    [0.33, 0.85, 32, 19], [0.66, 0.855, 28, 25]];
  const VX = 0.07, ARCH = [0.82, 0.88], SHIP = [0.5, 1.05], PURPLE = 0.7;
  const fit = (W, H) => Math.min(1, W / H / 1.6); // narrow and portrait screens get smaller landmarks

  function water(g, W, H, night) {
    if (night) sea(g, W, H, [[0, '#35619e'], [0.1, '#27487f'], [0.26, '#1a3268'], [0.46, '#121f52'], [0.64, '#1d2c64'], [0.73, '#3a4684'], [1, '#080f2e']], '160,205,255', 0.68, '130,180,255', 0.45);
    else sea(g, W, H, [[0, '#ffe9b0'], [0.1, '#e9c98e'], [0.26, '#4aa6a2'], [0.46, '#1d6a8c'], [0.64, '#4f8f98'], [0.73, '#e9bd86'], [1, '#0e3452']], '255,240,200', 0.68, '255,214,140', 0.8);
    purpleWash(g, W, H, VX, night ? PURPLE * 0.75 : PURPLE);
    const vs = H / 1080 * fit(W, H), vy = H * (HZ + 0.02) - 286 * vs;
    glow(g, W * VX, vy + 20 * vs, 430 * vs, '255,90,110', night ? 0.42 : 0.24, 0.85);
    glow(g, W * VX, vy, 200 * vs, '255,120,60', night ? 0.4 : 0.34);
    currents(g, W, H, night ? [[0.18, 0.2, 340, 9, 'rgba(8,14,52,.4)'], [0.5, 0.31, 380, 7, 'rgba(130,170,255,.14)'], [0.84, 0.24, 320, 10, 'rgba(8,14,52,.38)'], [0.34, 0.5, 300, 6, 'rgba(150,160,255,.14)']]
      : [[0.18, 0.2, 340, 9, 'rgba(255,208,140,.26)'], [0.5, 0.31, 380, 7, 'rgba(26,40,100,.3)'], [0.84, 0.24, 320, 10, 'rgba(255,190,170,.22)'], [0.34, 0.5, 300, 6, 'rgba(255,214,150,.2)']], 21);
    if (night) specks(g, W, H, 170, 0.12, 0.7, 'rgba(130,255,235,.45)', 8);
  }

  // what still shines after dark: the lava and a few glowing coral stones
  function lights(g, W, H) {
    const s = H / 1080, k = fit(W, H), vs = s * k, top = H * (HZ + 0.02) - 286 * vs, x = W * VX;
    crater(g, x, top, vs);
    const r = U.rng(5);
    for (const [fx, fy, rad, seed] of STONES) { if (seed % 3) continue; const q = s * Math.max(k, 0.55), cx = W * fx, cy = H * fy - rad * q * 1.1, teal = seed % 2;
      glow(g, cx, cy, rad * q * 1.9, teal ? '60,230,220' : '210,120,255', 0.45);
      for (let i = 0; i < 9; i++) circ(g, cx + (r() - 0.5) * rad * q * 1.4, cy + (r() - 0.55) * rad * q, Math.max(0.8, rad * q * 0.055), teal ? '#c8fff4' : '#f2d4ff'); }
  }

  // everything standing on the sea floor, on a transparent canvas the size of the screen
  function far(g, W, H, night) {
    const s = H / 1080, k = fit(W, H);
    volcano(g, W, H, VX, k);
    mist(g, W, H * 0.58, H * 0.75, '150,96,160', 0.34 * PURPLE);
    forest(g, W, H, VX, 23);
    mist(g, W, H * 0.62, H * 0.74, night ? '90,110,190' : '214,168,150', 0.34);
    plain(g, W, H, HZ, '#b99c8e', '#14405a', 'rgba(20,50,80,.2)', 5, 'rgba(255,232,180,.6)');
    const gr = g.createRadialGradient(W * VX, H * 0.76, 0, W * VX, H * 0.76, W * 0.5); gr.addColorStop(0, `rgba(104,56,144,${0.6 * PURPLE})`); gr.addColorStop(1, 'rgba(104,56,144,0)');
    g.save(); g.beginPath(); g.rect(0, H * (HZ + 0.008), W, H); g.clip(); rect(g, 0, 0, W, H, gr); g.restore();
    const stones = (behind) => { for (const [fx, fy, rad, seed] of STONES) if ((fy < 0.765) === behind) stone(g, W * fx, H * fy, rad * s * Math.max(k, 0.55), GOLDC[(seed >> 2) % 4], seed); };
    stones(true);
    rockArch(g, W, H, ARCH[0], ARCH[1] * k);
    brokenWreck(g, W, H, SHIP[0], SHIP[1] * k);
    for (const [fx, fy, rad, c] of ROCKS) coralRock(g, W * fx, H * fy, rad * s * Math.max(k, 0.55), GOLDC[c], fx * 1000 | 0);
    stones(false);
    groves(g, W, H, [[0.012, 0.87, 0.44 * Math.max(k, 0.6), 3], [0.988, 0.88, 0.38 * Math.max(k, 0.6), 3]], 15 * Math.max(k, 0.6), '#173a58', 64);
    if (night) {
      g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,28,92,.54)'; g.fillRect(0, 0, W, H); g.restore();
      lights(g, W, H);
    }
  }
  return { water, far, school, eruption };
})();

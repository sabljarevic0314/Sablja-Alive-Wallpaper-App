'use strict';
// Painters for the Sky Islands backdrop: one layout in three moods (day / sunset / night) - the world tree far off in
// the clouds, a snow-capped pagoda mountain, a castle and a wind temple on floating isles, odd little homes on the
// smaller ones, and a cloud sea. Painted ONCE per mood into offscreen canvases by modes/sky.js; nothing runs per frame.
const SkyArt = (() => {
  const TW = Math.PI * 2;
  let LAMP = 1; // how lit the windows are in the mood being painted
  function kit(g, W, H, seed) {
    const r = U.rng(seed), u = Math.min(H / 1080, W / 1750), rnd = (a, b) => a + r() * (b - a);
    const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    const poly = (c, pts) => { path(pts); g.closePath(); g.fillStyle = c; g.fill(); };
    const line = (c, pts, w) => { path(pts); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const disc = (c, x, y, q) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, TW); g.fill(); };
    const vg = (y0, y1, st) => { const l = g.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    const glow = (x, y, q, rgb, a) => { g.save(); g.globalCompositeOperation = 'lighter'; const l = g.createRadialGradient(x, y, 0, x, y, q); l.addColorStop(0, `rgba(${rgb},${a})`); l.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`); l.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = l; g.fillRect(x - q, y - q, q * 2, q * 2); g.restore(); };
    const jag = (a, b, rough, depth = 5) => { if (!depth) return [a, b]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 + rnd(-0.4, 0.4) * len * rough, (a[1] + b[1]) / 2 + rnd(-0.5, 0.5) * len * rough]; return jag(a, m, rough, depth - 1).concat(jag(m, b, rough, depth - 1).slice(1)); };
    const mist = (y, h, rgb, a) => { g.fillStyle = vg(y - h, y + h * 0.6, [[0, `rgba(${rgb},0)`], [0.62, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]); g.fillRect(0, y - h, W, h * 1.6); };
    const stars = (n, maxY) => { for (let i = 0; i < n; i++) rect(`rgba(255,238,225,${rnd(0.15, 0.85)})`, r() * W, Math.pow(r(), 1.5) * maxY, r() < 0.95 ? 1.3 : 2.4, 1.4); };
    // long pointed wind cloud with a lit underside
    const wisp = (x, y, len, th, body, rim) => { for (const [c, dy] of [[rim, th * 0.16], [body, 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - len / 2, y); g.bezierCurveTo(x - len * 0.22, y - th, x + len * 0.08, y - th * 0.35, x + len / 2, y - th * 0.12); g.bezierCurveTo(x + len * 0.2, y + th * 0.22 + dy, x - len * 0.18, y + th * 0.5 + dy, x - len / 2, y); g.fill(); } };
    const wisps = (list) => { for (const [fx, fy, l, th, body, rim] of list) { wisp(W * fx, H * fy, l * u, th * u, body, rim); wisp(W * fx + l * u * rnd(0.1, 0.3), H * fy + th * u * 0.9, l * u * 0.55, th * u * 0.5, body, rim); wisp(W * fx - l * u * rnd(0.15, 0.35), H * fy - th * u * 0.7, l * u * 0.3, th * u * 0.35, body, rim); } };

    // faceted summit: lit face, shadow face split by a crooked spine, snow tongues, gullies, a rim of light
    function peak(cx, top, base, wl, wr, c, light = 1, snow = 0.4) {
      const apex = [cx, top], L = jag(apex, [cx - wl, base], 0.13), R = jag(apex, [cx + wr, base], 0.13), spine = jag(apex, [cx - light * (wl + wr) * 0.07, base], 0.22);
      const body = L.slice().reverse().concat(R.slice(1)), dark = (light > 0 ? L : R).concat(spine.slice().reverse()), h = base - top;
      poly(c.lit, body); poly(c.shade, dark);
      g.save(); path(body); g.clip();
      if (snow) { const sn = [], x0 = cx - wl, x1 = cx + wr; for (let i = 0; i <= 24; i++) { const x = U.lerp(x0, x1, i / 24), near = 1 - Math.abs(x - cx) / Math.max(wl, wr); sn.push([x + rnd(-7, 7) * u, top + h * snow * (i % 2 ? rnd(0.85, 1.4) : rnd(0.3, 0.65)) * (0.5 + near * 0.55)]); }
        const cap = [[x0 - 20, top - 20]].concat(sn, [[x1 + 20, top - 20]]); poly(c.snow, cap); g.save(); path(dark); g.clip(); poly(c.snowShade, cap); g.restore(); }
      for (let i = 0; i < 44; i++) { const f = rnd(0.1, 0.98), side = r() < 0.5 ? -1 : 1, x = cx + side * rnd(0.03, 0.85) * (side < 0 ? wl : wr) * f, y = top + h * f, len = rnd(0.04, 0.17) * h, isDark = side === -light;
        poly(isDark ? `rgba(14,10,52,${c.dark || 0.2})` : c.facet, [[x, y], [x + side * len * 0.55, y + len], [x + side * len * 0.16, y + len * 0.55]]); }
      if (c.foot) { g.fillStyle = vg(top + h * 0.35, base, [[0, `rgba(${c.foot},0)`], [1, `rgba(${c.foot},${c.footA || 0.85})`]]); g.fillRect(cx - wl - 20, top, wl + wr + 40, h); }
      g.restore();
      if (c.edge) line(c.edge, body, 1.4 * u);
      const lit = light > 0 ? R : L; line(c.rim, lit.slice(0, Math.ceil(lit.length * 0.65)), 2 * u);
      return { L, R };
    }
    function pine(x, y, h, c, tip) { const w = h * 0.3; for (let k = 0; k < 4; k++) { const f = k / 4, ty = y - h * (0.1 + f * 0.62), ww = w * (1 - f * 0.68), t = ty - h * 0.34; poly(c, [[x - ww, ty], [x, t], [x + ww, ty], [x, ty + h * 0.03]]); if (tip) poly(tip, [[x, t], [x + ww * 0.75, ty - h * 0.04], [x + ww * 0.2, ty - h * 0.09]]); } }
    // round broad-leaf tree built from many small leaves, three tones
    function leafy(x, y, s, [dk, mid, hi]) { line(dk, [[x, y], [x, y - s * 0.7]], s * 0.12); disc('rgba(24,30,52,.35)', x, y - s * 0.93, s * 0.52); for (const [c, n, dx, dy, k] of [[dk, 16, 0, 0, 1], [mid, 12, 0.1, -0.1, 0.8], [hi, 8, 0.2, -0.22, 0.5]]) for (let i = 0; i < n; i++) { const a = r() * TW, d = Math.sqrt(r()) * s * 0.45 * k; disc(c, x + dx * s + Math.cos(a) * d, y - s * 0.95 + dy * s + Math.sin(a) * d * 0.8, s * rnd(0.1, 0.19) * (0.6 + k * 0.4)); } }

    // floating island: jagged inverted rock with strata and hanging shards, a ragged turf lip, roots and vines
    function isle(cx, y, w, depth, c) {
      const hw = w / 2, tipx = cx + rnd(-0.12, 0.12) * w;
      const left = jag([cx - hw, y], [cx - hw * 0.45, y + depth * 0.55], 0.2, 4).concat(jag([cx - hw * 0.45, y + depth * 0.55], [tipx, y + depth], 0.24, 4).slice(1));
      const right = jag([tipx, y + depth], [cx + hw * 0.5, y + depth * 0.45], 0.24, 4).concat(jag([cx + hw * 0.5, y + depth * 0.45], [cx + hw, y], 0.2, 4).slice(1));
      const body = left.concat(right.slice(1));
      for (const [dx, k, ww] of [[-0.28, 0.82, 0.1], [0.22, 0.74, 0.12], [0.34, 0.5, 0.07], [-0.38, 0.48, 0.07]]) { const x = cx + dx * w; poly(c.shade, [[x - ww * w, y + depth * 0.2], [x + ww * w, y + depth * 0.2], [x + rnd(-0.03, 0.03) * w, y + depth * k]]); poly(c.lit, [[x - ww * w, y + depth * 0.2], [x, y + depth * 0.2], [x + rnd(-0.02, 0.02) * w, y + depth * k]]); }
      poly(c.lit, body);
      g.save(); path(body); g.closePath(); g.clip();
      poly(c.shade, jag([cx + w * 0.05, y], [tipx, y + depth], 0.2, 5).concat([[cx + w, y + depth], [cx + w, y - 5]]));
      for (let i = 0; i < 22; i++) { const x = cx + rnd(-0.5, 0.5) * w, yy = y + rnd(0.05, 0.75) * depth, len = rnd(0.12, 0.34) * depth; poly(i % 3 ? 'rgba(20,12,50,.38)' : c.facet, [[x, yy], [x + rnd(0.02, 0.07) * w, yy + len * 0.4], [x + rnd(-0.01, 0.02) * w, yy + len], [x - rnd(0.01, 0.04) * w, yy + len * 0.4]]); }
      for (let k = 1; k < 4; k++) line('rgba(255,225,205,.24)', jag([cx - hw, y + depth * k * 0.17], [cx + hw, y + depth * k * 0.17 + rnd(-6, 6) * u], 0.08, 4), 1.6 * u);
      g.restore();
      line('rgba(30,18,52,.8)', body, 1.6 * u);
      line(c.rim, c.side > 0 ? right : left, 1.8 * u);
      for (let i = 0; i < Math.round(w / (26 * u)); i++) { const x = cx + rnd(-0.42, 0.42) * w, len = rnd(10, 46) * u, yy = y + rnd(4, depth * 0.25); g.strokeStyle = c.root; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + rnd(-10, 10) * u, yy + len * 0.5, x + rnd(-6, 6) * u, yy + len); g.stroke(); }
      const lip = [[cx - hw - 4 * u, y]]; for (let x = -hw; x <= hw; x += 9 * u) lip.push([cx + x, y - rnd(3, 9) * u * (1 - Math.abs(x / hw) * 0.6)]); lip.push([cx + hw + 4 * u, y]);
      for (let x = hw; x >= -hw; x -= 11 * u) lip.push([cx + x, y + rnd(2, 13) * u]);
      poly(c.turf, lip); line(c.turfRim, lip.slice(1, Math.floor(lip.length / 2)), 1.8 * u);
    }
    function woods(cx, y, w, n, h, c, tip, gap = 0) { for (let i = 0; i < n; i++) { const x = cx + rnd(-0.46, 0.46) * w; if (Math.abs(x - cx) < gap * w) continue; pine(x, y - rnd(1, 7) * u, h * u * rnd(0.55, 1.2), c, r() < 0.7 ? tip : null); } }
    function falls(x, y, len, w, rgb) { for (const [k, a] of [[2.4, 0.14], [1, 0.65], [0.3, 0.95]]) { g.fillStyle = vg(y, y + len, [[0, `rgba(${rgb},${a})`], [0.7, `rgba(${rgb},${a * 0.5})`], [1, `rgba(${rgb},0)`]]); g.beginPath(); g.moveTo(x - w * k * 0.5, y); g.lineTo(x + w * k * 0.5, y); g.lineTo(x + w * k * 0.9, y + len); g.lineTo(x - w * k * 0.9, y + len); g.fill(); } for (let i = 0; i < 9; i++) line(`rgba(${rgb},.5)`, [[x + rnd(-0.4, 0.4) * w, y + rnd(0, len * 0.5)], [x + rnd(-0.6, 0.6) * w, y + rnd(len * 0.5, len * 0.8)]], 1 * u); glow(x, y + len * 0.92, w * 5, rgb, 0.3); }
    const win = (x, y, w, h) => { if (LAMP > 0) glow(x + w / 2, y + h / 2, h * 2.6, '255,185,100', 0.35 * LAMP); rect(LAMP > 0 ? '#ffd890' : '#6c6488', x, y, w, h); };
    // a castle of many towers: curtain wall, buttresses, slender spires with a lit side, small warm windows
    function castle(cx, y, s, c) {
      const v = u * s;
      const tower = (dx, w, h, roof, cap = 1) => { const x = cx + dx * v - w * v / 2; rect(c.stone, x, y - h * v, w * v, h * v + 2); rect(c.stoneLit, x + (c.side > 0 ? w * v * 0.6 : 0), y - h * v, w * v * 0.4, h * v + 2); rect(c.trim, x - 2 * v, y - h * v, w * v + 4 * v, 3 * v);
        const ax = x + w * v / 2, top = y - h * v - w * v * roof; if (cap) { poly(c.roof, [[x - 3 * v, y - h * v], [ax - w * v * 0.18, y - h * v - w * v * roof * 0.45], [ax, top], [ax + w * v * 0.18, y - h * v - w * v * roof * 0.45], [x + w * v + 3 * v, y - h * v]]); poly(c.roofLit, c.side > 0 ? [[ax, top], [x + w * v + 3 * v, y - h * v], [ax + 1, y - h * v - 2 * v]] : [[ax, top], [x - 3 * v, y - h * v], [ax - 1, y - h * v - 2 * v]]); line(c.trim, [[ax, top], [ax, top - 9 * v]], 1.2 * v); poly(c.flag, [[ax, top - 9 * v], [ax + 11 * v, top - 6.5 * v], [ax, top - 4 * v]]); }
        for (let yy = 8; yy < h - 8; yy += 17) if (r() < 0.62) win(ax - 1.5 * v, y - (h - yy) * v, 3 * v, 6 * v); };
      tower(-18, 20, 132, 2.5); tower(14, 14, 168, 3.2); tower(40, 22, 104, 1.9); tower(-48, 16, 98, 2.6);
      rect(c.stone, cx - 62 * v, y - 74 * v, 124 * v, 74 * v); poly(c.roof, [[cx - 40 * v, y - 74 * v], [cx - 4 * v, y - 106 * v], [cx + 32 * v, y - 74 * v]]); poly(c.roofLit, [[cx - 4 * v, y - 106 * v], [cx + (c.side > 0 ? 32 : -40) * v, y - 74 * v], [cx - 4 * v, y - 76 * v]]);
      for (let i = 0; i < 7; i++) { const x = cx + (-52 + i * 17) * v; win(x, y - 62 * v, 4 * v, 9 * v); }
      tower(-72, 18, 66, 2.1); tower(68, 18, 74, 2.3); tower(-100, 12, 40, 2.4); tower(98, 13, 46, 2.2);
      rect(c.stone, cx - 108 * v, y - 30 * v, 216 * v, 31 * v); for (let x = -108; x < 106; x += 11) rect(c.stone, cx + x * v, y - 36 * v, 6 * v, 7 * v); rect(c.trim, cx - 108 * v, y - 30 * v, 216 * v, 2 * v);
      for (let x = -94; x <= 94; x += 23) { rect(c.stoneLit, cx + x * v, y - 24 * v, 6 * v, 25 * v); }
      g.fillStyle = '#2a1c48'; g.beginPath(); g.moveTo(cx - 11 * v, y); g.lineTo(cx - 11 * v, y - 14 * v); g.arc(cx, y - 14 * v, 11 * v, Math.PI, 0); g.lineTo(cx + 11 * v, y); g.fill(); win(cx - 4 * v, y - 13 * v, 8 * v, 12 * v);
    }
    function pagoda(x, y, s, tiers, c) { const v = u * s; let yy = y; for (let i = 0; i < tiers; i++) { const w = (46 - i * 6) * v, h = 17 * v; rect(c.stone, x - w * 0.34, yy - h, w * 0.68, h); rect(c.stoneLit, x - w * 0.34, yy - h, w * 0.24, h); for (let k = -1; k <= 1; k++) win(x + k * w * 0.17 - 1.4 * v, yy - h * 0.75, 2.8 * v, 6 * v); poly(c.roof, [[x - w * 0.72, yy - h + 1], [x - w * 0.6, yy - h - 3 * v], [x - w * 0.22, yy - h - 10 * v], [x + w * 0.22, yy - h - 10 * v], [x + w * 0.6, yy - h - 3 * v], [x + w * 0.72, yy - h + 1]]); line(c.roofLit, [[x - w * 0.72, yy - h + 1], [x - w * 0.22, yy - h - 10 * v], [x + w * 0.22, yy - h - 10 * v]], 1.5 * v); yy -= h + 8 * v; } line(c.trim, [[x, yy - 1 * v], [x, yy - 18 * v]], 1.8 * v); disc('#ffe0a0', x, yy - 18 * v, 2.4 * v); }
    function bridge(x0, x1, y, drop, c) { const n = Math.max(3, Math.round(Math.abs(x1 - x0) / (34 * u))), s = (x1 - x0) / n; g.fillStyle = c.stone; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineTo(x1, y + drop); for (let i = n - 1; i >= 0; i--) { const a = x0 + i * s + s * 0.16, b = x0 + (i + 1) * s - s * 0.16; g.lineTo(b, y + drop); g.ellipse((a + b) / 2, y + drop, (b - a) / 2, drop * 0.68, 0, 0, Math.PI, true); g.lineTo(a, y + drop); } g.lineTo(x0, y + drop); g.closePath(); g.fill(); line(c.trim, [[x0, y], [x1, y]], 2.4 * u); for (let i = 1; i < n; i += 2) { const x = x0 + i * s; line(c.stone, [[x, y], [x, y - 9 * u]], 1.6 * u); glow(x, y - 10 * u, 11 * u, '255,190,100', 0.7); disc('#ffe0a0', x, y - 10 * u, 1.8 * u); } }
    // a sea of cloud: flat strata receding to the horizon, each a long irregular swell with a lit crest and soft shadow
    function deck(y0, y1, rows, far, near, rim, mistRgb) {
      const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(U.lerp(v, b[i], t))).join(',')})`;
      for (let k = 0; k < rows; k++) {
        const t = k / (rows - 1), y = y0 + Math.pow(t, 1.5) * (y1 - y0), amp = (5 + t * 30) * u, wl = (70 + t * 260) * u, pts = [];
        let x = -wl * rnd(0.2, 1); pts.push([x, y]);
        while (x < W + wl) { const span = wl * rnd(0.45, 1.5), lift = amp * rnd(0.15, 1.2) * (r() < 0.14 ? 2.3 : 1), lumps = 2 + (r() * 3 | 0); for (let j = 1; j <= lumps * 6; j++) { const f = j / (lumps * 6); pts.push([x + span * f, y - lift * Math.sin(f * Math.PI) - Math.abs(Math.sin(f * Math.PI * lumps)) * lift * 0.38]); } x += span; }
        const body = [[-wl * 2, H + 10]].concat(pts, [[x, H + 10]]);
        g.fillStyle = vg(y - amp * 1.6, y + amp * 3.4, [[0, mix(far[0], near[0], t)], [1, mix(far[1], near[1], t)]]); path(body); g.closePath(); g.fill();
        line(rim.replace('A', '0.13'), pts.map(([a, b]) => [a, b + (4 + t * 8) * u]), (7 + t * 15) * u);
        line(rim.replace('A', (0.62 - t * 0.4).toFixed(2)), pts, (1.1 + t * 0.5) * u);
        for (let i = 0; i < 10 + k * 2; i++) wisp(r() * W, y + rnd(0.2, 2.6) * amp, wl * rnd(0.5, 1.6), amp * rnd(0.25, 0.6), mix(far[1], near[1], t), mix(far[0], near[0], t));
        if (mistRgb && k < rows - 1) mist(y + amp * 2.2, amp * 2.4, mistRgb, 0.5 - t * 0.3);
      }
    }
    // the world tree: one living shape - boughs rise out of the trunk, taper without joints and fork into twigs, with
    // roots flaring from the same wood. All bark is laid in one colour first, then shaded, so nothing looks welded.
    function worldTree(x, base, s, bark, leaf) {
      const v = u * s, P = (dx, dy) => [x + dx * v, base - dy * v];
      const bez = (p, t) => { const m = 1 - t; return [0, 1].map((i) => m * m * m * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t * t * t * p[3][i]); };
      const limbs = [], ends = [];
      const limb = (pts, w0, w1) => limbs.push({ pts, w0, w1 });
      // a tapering ribbon along a curve; `off` slides it sideways within the bough for light and furrows
      const ribbon = ({ pts, w0, w1 }, k, off, colour) => {
        const L = [], R = [], n = 26;
        for (let i = 0; i <= n; i++) { const t = i / n, p = bez(pts, t), q = bez(pts, Math.min(1, t + 0.02)), o = bez(pts, Math.max(0, t - 0.02)); let nx = -(q[1] - o[1]), ny = q[0] - o[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; if (nx > 0) { nx = -nx; ny = -ny; }
          const w = U.lerp(w0, w1, Math.pow(t, 0.75)), c = [p[0] + nx * w * off, p[1] + ny * w * off];
          L.push([c[0] + nx * w * k / 2, c[1] + ny * w * k / 2]); R.push([c[0] - nx * w * k / 2, c[1] - ny * w * k / 2]); }
        poly(colour, L.concat(R.reverse()));
      };
      // main boughs start low inside the trunk and sweep out; [start, pull, pull, end, width at start, width at end]
      const MAIN = [
        [[-14, 90], [-30, 280], [-120, 330], [-250, 392], 58, 15], [[14, 90], [30, 270], [130, 300], [262, 378], 58, 15],
        [[-4, 90], [-10, 300], [-70, 390], [-112, 520], 54, 14], [[8, 90], [14, 310], [80, 380], [128, 530], 50, 13],
        [[0, 90], [4, 320], [-22, 450], [-6, 600], 46, 10], [[-20, 110], [-48, 210], [-150, 224], [-292, 276], 34, 8], [[22, 110], [46, 196], [160, 206], [296, 292], 32, 8]];
      for (const [p0, p1, p2, p3, w0, w1] of MAIN) {
        const pts = [P(...p0), P(...p1), P(...p2), P(...p3)];
        limb(pts, w0 * v, w1 * v); ends.push(pts[3]);
        // side branches leave the bough along its own direction, so they grow out of it rather than sit on it
        for (const [t, turn, len] of [[0.52, -0.85, 112], [0.72, 0.8, 92], [0.97, -0.45, 70], [0.97, 0.5, 62]]) {
          const a0 = bez(pts, t), a1 = bez(pts, Math.min(1, t + 0.03)), a00 = bez(pts, Math.max(0, t - 0.03)), dir = Math.atan2(a1[1] - a00[1], a1[0] - a00[0]), L = len * v * rnd(0.75, 1.15) * (w0 > 40 ? 1 : 0.75);
          let ang = dir + turn * rnd(0.8, 1.15); if (Math.sin(ang) > 0.35) ang = dir - turn * 0.6; // twigs reach up and out, never down
          const end = [a0[0] + Math.cos(ang) * L, a0[1] + Math.sin(ang) * L - L * 0.12];
          const w = U.lerp(w0, w1, Math.pow(t, 0.75)) * v * (t > 0.9 ? 0.85 : 0.6);
          limb([a0, [a0[0] + Math.cos(dir) * L * 0.4, a0[1] + Math.sin(dir) * L * 0.4], [U.lerp(a0[0], end[0], 0.66), U.lerp(a0[1], end[1], 0.66) + rnd(-8, 8) * v], end], w, 2.4 * v); ends.push(end);
        }
      }
      // trunk and buttress roots, cut from the same bark
      const trunk = () => { g.beginPath(); g.moveTo(...P(-140, -24)); g.bezierCurveTo(...P(-62, 8), ...P(-44, 80), ...P(-40, 160)); g.bezierCurveTo(...P(-38, 205), ...P(-34, 235), ...P(-30, 262)); g.quadraticCurveTo(...P(0, 232), ...P(30, 262)); g.bezierCurveTo(...P(34, 232), ...P(38, 200), ...P(40, 150)); g.bezierCurveTo(...P(46, 74), ...P(68, 10), ...P(152, -24)); g.closePath(); };
      for (const pts of [[[-24, 100], [-40, 20], [-120, 4], [-250, -58]], [[24, 100], [44, 24], [130, 6], [268, -46]], [[-10, 60], [-18, 0], [-60, -40], [-96, -120]], [[12, 60], [22, 0], [54, -44], [86, -108]], [[0, 80], [4, 10], [-6, -60], [14, -150]]]) limb(pts.map((p) => P(...p)), 34 * v, 3 * v);
      for (const l of limbs) ribbon(l, 1, 0, bark[0]);
      trunk(); g.fillStyle = bark[0]; g.fill();
      for (const l of limbs) if (l.w0 > 9 * v) ribbon(l, 0.3, 0.24, bark[1]);
      // furrows flowing up the trunk and on into the boughs
      for (const [p0, p1, p2, p3] of [[[-84, -8], [-20, 60], [-26, 190], [-60, 300]], [[-40, -10], [-6, 90], [-14, 230], [-10, 350]], [[16, -10], [8, 110], [10, 240], [34, 330]], [[78, -8], [26, 70], [24, 180], [74, 290]]]) ribbon({ pts: [P(...p0), P(...p1), P(...p2), P(...p3)], w0: 11 * v, w1: 1.5 * v }, 1, 0, 'rgba(24,14,50,.22)');
      const leaves = (a, b, q, n, c) => { for (let i = 0; i < n; i++) { const an = r() * TW, d = Math.sqrt(r()) * q; g.fillStyle = c; g.beginPath(); g.ellipse(a + Math.cos(an) * d, b + Math.sin(an) * d * 0.62, rnd(5, 11) * v, rnd(3.5, 7) * v, rnd(-0.6, 0.6), 0, TW); g.fill(); } };
      // foliage: the crown masses, then a spray at the end of every branch so the wood runs into the leaves
      const clumps = [[-262, 420, 72], [-200, 492, 92], [-124, 556, 105], [-20, 622, 122], [96, 580, 112], [190, 508, 96], [262, 420, 74], [-66, 470, 84], [60, 478, 90], [-300, 296, 48], [300, 312, 52], [-196, 400, 82], [196, 402, 82], [-116, 382, 70], [118, 388, 72], [-4, 540, 104], [-146, 468, 90], [148, 464, 90], [-2, 424, 76], [-244, 344, 62], [248, 356, 64], [-150, 322, 50], [156, 330, 52], [-70, 658, 70], [58, 668, 68], [-274, 468, 56], [272, 470, 58]];
      for (const [c, k, off, n] of [[leaf[0], 1, 0, 160], [leaf[1], 0.8, 0.15, 116], [leaf[2], 0.52, 0.32, 60], [leaf[3], 0.32, 0.44, 22]]) {
        for (const [cx, cy, q] of clumps) { const [a, b] = P(cx + off * q, cy + off * q); leaves(a, b, q * k * v, n, c); }
        for (const [ex, ey] of ends) leaves(ex + off * 30 * v, ey - off * 30 * v, 46 * k * v, n * 0.26 | 0, c);
      }
      for (let i = 0; i < 24; i++) { const [a, b] = P(rnd(-290, 290), rnd(330, 430)), len = rnd(20, 80) * v; line(leaf[1], [[a, b], [a + rnd(-8, 8) * v, b + len * 0.6], [a + rnd(-6, 6) * v, b + len]], 1.4 * v); for (let k = 1; k < 4; k++) disc(leaf[2], a + rnd(-5, 5) * v, b + len * k / 3.4, 2.6 * v); }
    }
    return { r, u, rnd, poly, line, rect, disc, vg, glow, jag, mist, stars, wisp, wisps, peak, pine, leafy, isle, woods, falls, win, castle, pagoda, bridge, deck, worldTree };
  }
  // the near cloud strips that drift in front, matching the sea; they tile every `period` px
  function strip(g, period, h, head, col, rim, seed) {
    const r = U.rng(seed), n = 11;
    const humps = Array.from({ length: n }, (_, i) => ({ x: (i + r() * 0.7) * period / n, w: period / n * (0.8 + r() * 1.1), a: 14 + r() * 40, l: 2 + (r() * 3 | 0) }));
    const y = (x) => { let top = h * 0.62; for (const m of humps) for (const o of [-period, 0, period]) { const f = (x - m.x - o) / m.w + 0.5; if (f > 0 && f < 1) top = Math.min(top, h * 0.62 - m.a * Math.sin(f * Math.PI) - Math.abs(Math.sin(f * Math.PI * m.l)) * m.a * 0.35); } return top; };
    const pts = []; for (let x = 0; x <= period; x += 6) pts.push([x, y(x)]);
    g.translate(0, head); const gr = g.createLinearGradient(0, h * 0.2, 0, h); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, h); for (const [a, b] of pts) g.lineTo(a, b); g.lineTo(period, h); g.fill();
    g.strokeStyle = rim; for (const [al, lw, dy] of [[0.12, 16, 9], [0.16, 8, 4], [0.45, 1.2, 0]]) { g.globalAlpha = al; g.lineWidth = lw; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b + dy) : g.moveTo(a, b + dy))); g.stroke(); } g.globalAlpha = 1;
  }
  const MOODS = {
    day: {
      sky: [[0, '#2a5c9c'], [0.28, '#4a8cc0'], [0.52, '#8cc0d4'], [0.68, '#d8e0cc'], [0.76, '#ffe8bc'], [1, '#ffe8bc']],
      wisps: [['rgba(180,214,232,.75)', 'rgba(255,255,255,.8)'], ['rgba(206,226,232,.8)', 'rgba(255,250,230,.9)'], ['rgba(240,232,208,.85)', 'rgba(255,244,205,.95)']],
      peak: { lit: '#a4bcd0', shade: '#7898bc', snow: '#fff4e0', snowShade: '#b8cce0', rim: 'rgba(255,250,225,.95)', facet: 'rgba(255,248,230,.3)', foot: '230,226,200' },
      great: { lit: '#8296b8', shade: '#42568a', snow: '#fff4e4', snowShade: '#a8bcd8', rim: 'rgba(255,244,212,.95)', facet: 'rgba(255,240,215,.28)', foot: '196,200,196' },
      isle: { lit: '#b48a68', shade: '#5a4258', facet: 'rgba(255,232,196,.34)', rim: 'rgba(255,240,200,.95)', root: '#6a5244', turf: '#6c8c4c', turfRim: '#e8e494', side: -1 },
      stone: { stone: '#c4a894', stoneLit: '#f6e6c8', trim: '#fff4dc', roof: '#3c5a80', roofLit: '#80a8c0', flag: '#e87850', side: -1 },
      air: { wall: '#f4ecd8', shade: '#c8bcb4', roof: '#4c8cb4', roofLit: '#8cc8d8', trim: '#e8b860', dark: '#4c5c80' },
      trees: [['#8c3a30', '#c4602c', '#f09c3c'], ['#9c6424', '#d09434', '#f4cc54'], ['#38603c', '#5c8c44', '#a0bc54']], pine: ['#2c5444', '#5c8c58'],
      world: { bark: ['#5c6c78', '#8c9ca0'], leaf: ['#3c7468', '#5c9478', '#8cb884', '#c4d89c'] }, haze: '150,196,214', farA: 0.4,
      deckFar: [[250, 240, 214], [188, 206, 214]], deckFar2: [[246, 236, 216], [172, 194, 214]], deckNear: [[250, 240, 216], [180, 198, 214]], deckNear2: [[214, 226, 240], [92, 124, 172]], crest: 'rgba(255,252,236,A)', mist: '246,236,208', fall: '240,250,255',
      tint: null, lights: 0.25,
      strips: [['rgba(224,232,238,.55)', 'rgba(150,176,208,.6)', 'rgba(255,255,244,.85)'], ['rgba(208,222,240,.8)', 'rgba(120,150,194,.9)', 'rgba(255,255,248,.9)'], ['#d4e2f4', '#7a9cc8', 'rgba(255,255,255,.9)']],
    },
    sunset: {
      sky: [[0, '#141040'], [0.22, '#3a2468'], [0.42, '#80346c'], [0.58, '#c8485c'], [0.7, '#f4804c'], [0.78, '#ffbc6c'], [1, '#ffbc6c']],
      wisps: [['rgba(52,28,88,.85)', 'rgba(160,56,108,.8)'], ['rgba(120,40,96,.85)', 'rgba(255,130,92,.9)'], ['rgba(170,60,90,.8)', 'rgba(255,190,110,.95)']],
      peak: { lit: '#c05c68', shade: '#843c6c', snow: '#ffb890', snowShade: '#b0648c', rim: 'rgba(255,220,160,.95)', facet: 'rgba(255,190,140,.28)', foot: '244,128,90' },
      great: { lit: '#6c345c', shade: '#34204c', snow: '#f09c8c', snowShade: '#6c4474', rim: 'rgba(255,200,140,.95)', facet: 'rgba(255,150,120,.22)', foot: '170,70,100' },
      isle: { lit: '#6c3860', shade: '#351c50', facet: 'rgba(255,150,120,.24)', rim: 'rgba(255,190,120,.95)', root: '#2c1840', turf: '#3a2c50', turfRim: '#ffb878', side: -1 },
      stone: { stone: '#42264e', stoneLit: '#7c4260', trim: '#ffbc8c', roof: '#241440', roofLit: '#d06c70', flag: '#ffcc6c', side: -1 },
      air: { wall: '#8c4c68', shade: '#542c58', roof: '#34245c', roofLit: '#e07c6c', trim: '#ffc47c', dark: '#241440' },
      trees: [['#4c1c3c', '#8c3448', '#d8604c'], ['#5c2c38', '#a45438', '#e89c4c'], ['#241c3c', '#3c3450', '#8c5c54']], pine: ['#241440', '#a04c5c'],
      world: { bark: ['#6c2c58', '#b05468'], leaf: ['#4c2c60', '#6c3c64', '#a45464', '#f09c6c'] }, haze: '232,100,92', farA: 0.34,
      deckFar: [[255, 168, 108], [180, 80, 112]], deckFar2: [[246, 148, 110], [158, 70, 114]], deckNear: [[255, 152, 108], [160, 66, 112]], deckNear2: [[112, 56, 116], [30, 20, 66]], crest: 'rgba(255,196,140,A)', mist: '255,146,100', fall: '255,218,188',
      tint: 'rgba(120,34,92,.42)', lights: 0.8,
      strips: [['rgba(160,72,112,.55)', 'rgba(80,36,92,.6)', 'rgba(255,176,128,.8)'], ['rgba(116,54,108,.8)', 'rgba(52,28,80,.9)', 'rgba(240,144,124,.8)'], ['#6a347c', '#1e1446', 'rgba(220,120,130,.75)']],
    },
    night: {
      sky: [[0, '#0d1236'], [0.2, '#262c6c'], [0.4, '#594a90'], [0.56, '#b66c94'], [0.68, '#f29e82'], [0.76, '#ffd49c'], [1, '#ffd49c']],
      wisps: [['rgba(100,80,150,.7)', 'rgba(200,110,160,.6)'], ['rgba(176,100,150,.75)', 'rgba(255,175,145,.85)'], ['rgba(210,124,148,.7)', 'rgba(255,215,165,.9)']],
      peak: { lit: '#c98a9e', shade: '#8a6a9c', snow: '#ffd3c4', snowShade: '#b295c0', rim: 'rgba(255,240,215,.9)', facet: 'rgba(255,220,215,.28)', foot: '240,160,150' },
      great: { lit: '#8a6490', shade: '#45396c', snow: '#f4bcc0', snowShade: '#7c6ca4', rim: 'rgba(255,228,205,.9)', facet: 'rgba(255,205,200,.22)', foot: '200,130,160' },
      isle: { lit: '#8d6a94', shade: '#55447a', facet: 'rgba(255,200,190,.24)', rim: 'rgba(255,214,180,.9)', root: '#4a3868', turf: '#4f5078', turfRim: '#ffd6b4', side: -1 },
      stone: { stone: '#544278', stoneLit: '#93709c', trim: '#f2c4c0', roof: '#35295c', roofLit: '#e8a2a8', flag: '#ffb48c', side: -1 },
      air: { wall: '#8c74a4', shade: '#574680', roof: '#2c3468', roofLit: '#8c9cd0', trim: '#f2c4a8', dark: '#241c4c' },
      trees: [['#3c2858', '#6c4474', '#b87494'], ['#4c3458', '#8c5c74', '#d89c8c'], ['#242450', '#3c4470', '#7c7c9c']], pine: ['#2e2a58', '#c88aa8'],
      world: { bark: ['#5c4884', '#9c74a4'], leaf: ['#3c3c78', '#545490', '#8474a8', '#e0a8b0'] }, haze: '170,112,152', farA: 0.36,
      deckFar: [[244, 186, 170], [186, 124, 160]], deckFar2: [[236, 170, 168], [170, 112, 158]], deckNear: [[236, 168, 168], [164, 108, 156]], deckNear2: [[140, 112, 172], [44, 40, 98]], crest: 'rgba(255,214,200,A)', mist: '248,176,170', fall: '255,228,220',
      tint: 'rgba(44,36,104,.5)', lights: 1,
      strips: [['rgba(150,112,168,.55)', 'rgba(80,66,128,.6)', 'rgba(255,204,190,.8)'], ['rgba(116,92,158,.8)', 'rgba(56,48,108,.9)', 'rgba(240,184,196,.8)'], ['#6a589c', '#2a2864', 'rgba(224,170,200,.75)']],
    },
  };

  function paint(name, G, W, H, SP, notes, part) {
    LAMP = { day: 0, sunset: 0.75, night: 1 }[name];
    const M = MOODS[name], u = Math.min(H / 1080, W / 1750), TW = Math.PI * 2;
    // the kit, noting where isles and waterfalls end up so the world can animate and avoid them
    const make = (g, seed) => { const k = kit(g, W, H, seed), isle = k.isle, falls = k.falls;
      if (notes) { k.isle = (x, y, w, d, c) => { notes.solids.push([x - w / 2, y - 120 * u, x + w / 2, y + d]); isle(x, y, w, d, c); }; k.falls = (x, y, len, w, rgb) => { notes.falls.push({ x, y, len, w }); falls(x, y, len, w, rgb); }; }
      return k; };
    // a depth layer on its own sheet: mood tint, then haze, then its lamps on top
    const layer = (seed, o, fn, after) => {
      const c = document.createElement('canvas'), S = G.canvas.width / W; c.width = G.canvas.width; c.height = G.canvas.height;
      const g = c.getContext('2d'); g.scale(S, S); const k = make(g, seed); fn(g, k);
      g.globalCompositeOperation = 'source-atop';
      if (o.tint) { g.fillStyle = o.tint; g.fillRect(0, 0, W, H); }
      if (o.haze) { g.fillStyle = `rgba(${M.haze},${o.haze})`; g.fillRect(0, 0, W, H); }
      g.globalCompositeOperation = 'source-over';
      if (after) after(g, make(g, seed + 1));
      G.drawImage(c, 0, 0, W, H); c.width = 0;
    };

    const GREAT = { ...M.great, footA: 0.3, dark: 0.34, edge: 'rgba(30,22,64,.55)' };

    // ---- sky (on its own sheet: sun and moon are drawn live between it and everything below)
    if (part === 'sky') { const k = make(G, 3), l = G.createLinearGradient(0, 0, 0, H); M.sky.forEach(([o, c]) => l.addColorStop(o, c)); G.fillStyle = l; G.fillRect(0, 0, W, H);
      if (name !== 'day') k.stars(name === 'night' ? 650 : 380, H * 0.34);
      const w = M.wisps;
      k.wisps([[0.16, 0.13, 620, 14, ...w[0]], [0.86, 0.18, 560, 15, ...w[0]], [0.5, 0.33, 740, 16, ...w[1]], [0.88, 0.5, 600, 15, ...w[1]], [0.2, 0.52, 520, 13, ...w[2]], [0.66, 0.58, 560, 11, ...w[2]]]); return; }

    // ---- the world tree, very far, its foot lost in the clouds
    layer(5, { haze: M.farA }, (g, k) => k.worldTree(W * 0.335, H * 0.75, 0.74, M.world.bark, M.world.leaf));
    make(G, 6).mist(H * 0.66, H * 0.13, M.mist, 0.7);

    // ---- the far range
    { const k = make(G, 11); for (const [x, t, l, rr] of [[0.03, 0.55, 230, 210], [0.25, 0.63, 200, 190], [0.43, 0.6, 220, 230], [0.52, 0.65, 190, 190], [0.7, 0.57, 250, 240], [0.86, 0.52, 280, 260], [0.98, 0.59, 220, 240]]) k.peak(W * x, H * t, H * 0.8, l * u, rr * u, M.peak, -1, 0.5); }
    make(G, 12).deck(H * 0.69, H * 0.74, 2, M.deckFar, M.deckFar2, M.crest, M.mist);

    // ---- floating islands
    // one of the cloud-top homes or odd trees, standing on (x, y)
    const homes = [];
    const put = (g, kind, x, y, s) => {
      const c = SP[kind], f = s * u;
      if (c.ox !== undefined) { g.drawImage(c, x - c.ox * f, y - c.oy * f, c.uw * f, c.uh * f); homes.push({ x, y, f, win: c.win }); }
      else { const size = c.width, foot = { puff: 34, willow: 36, crystal: 34, wmbase: 34, tower: 40 }[kind]; g.drawImage(c, x - size / 2 * f, y - (size / 2 + foot) * f, size * f, size * f); }
      if (kind === 'wmbase' && notes) notes.mills.push({ x, y: y - 52 * f, f }); // its sails turn live in modes/sky.js
    };
    const isleWith = (seed, fx, fy, w, d, list, haze) => {
      homes.length = 0;
      layer(seed, { tint: M.tint, haze }, (g, k) => {
        const x = W * fx, y = H * fy;
        k.isle(x, y, w * u, d * u, M.isle);
        for (const [kind, dx, s] of list) put(g, kind, x + dx * u, y - 3 * u, s);
      }, (g, k) => { for (const h of homes) for (const [wx, wy, ww, wh] of h.win) { k.glow(h.x + (wx + ww / 2) * h.f, h.y + (wy + wh / 2) * h.f, wh * h.f * 1.7, '255,190,100', 0.5 * M.lights); if (M.lights > 0.5) k.rect('#ffd890', h.x + wx * h.f, h.y + wy * h.f, ww * h.f, wh * h.f); } });
    };
    isleWith(21, 0.475, 0.15, 160, 112, [['willow', -34, 0.88], ['obs', 34, 0.76]], 0.01);
    isleWith(22, 0.745, 0.2, 190, 128, [['crystal', -60, 0.82], ['bal', 0, 0.76], ['puff', 56, 0.72]], 0.01);
    isleWith(23, 0.945, 0.215, 150, 105, [['wmbase', -40, 0.84], ['h3', 24, 0.72]], 0.025);
    isleWith(25, 0.705, 0.665, 240, 150, [['h4', -66, 0.8], ['puff', 4, 0.8], ['shell', 68, 0.72]], 0.005);

    // ---- the castle, set far back: small, hazed, trees kept to the wings of the platform
    const CX = 0.545, CY = 0.46, CS = 0.78;
    layer(31, { haze: name === 'day' ? 0.03 : 0.02 }, (g, k) => {
      const x = W * CX, y = H * CY;
      k.isle(x, y, 340 * u, 240 * u, M.isle);
      // wings only: the castle spans +-84 units, so no crown may reach inside that or past the lip
      for (const side of [-1, 1]) for (const [dx, h, kind] of [[108, 30, 0], [124, 38, 1], [139, 27, 2], [152, 22, 0], [116, 22, 2], [133, 20, 1]]) { const tx = x + side * dx * u; if (kind === 2) k.pine(tx, y - 3 * u, h * u, ...M.pine); else k.leafy(tx, y - 3 * u, h * 0.78 * u, M.trees[kind + (side > 0 ? 1 : 0)]); }
      k.castle(x, y - 3 * u, CS, M.stone);
      for (const [dx, w] of [[-96, 8], [18, 4], [92, 7]]) k.falls(x + dx * u, y + 12 * u, H * 0.25, w * u, M.fall);
    });

    // ---- the wind temple: slim white towers climbing a rock pinnacle, joined by flying walkways, silk streaming
    layer(35, { haze: 0.02 }, (g, k) => {
      const x = W * 0.855, y = H * 0.455, A = M.air, I = M.isle;
      const P = (list) => list.map(([a, b]) => [x + a * u, y - b * u]);
      k.isle(x, y, 270 * u, 205 * u, I);

      // concave temple roof with turned-up eaves; (cx, eave) in units
      const roof = (cx, eave, hw, h) => {
        const X = (d) => x + (cx + d) * u, Y = (d) => y - (eave + d) * u;
        const side = (dir) => { g.bezierCurveTo(X(dir * hw * 0.52), Y(h * 0.12), X(dir * hw * 0.2), Y(h * 0.42), X(dir * 1.2), Y(h)); };
        g.fillStyle = A.roof; g.beginPath(); g.moveTo(X(-hw), Y(4)); g.quadraticCurveTo(X(-hw * 0.82), Y(-1), X(-hw * 0.68), Y(0)); side(-1); g.lineTo(X(1.2), Y(h));
        g.bezierCurveTo(X(hw * 0.2), Y(h * 0.42), X(hw * 0.52), Y(h * 0.12), X(hw * 0.68), Y(0)); g.quadraticCurveTo(X(hw * 0.82), Y(-1), X(hw), Y(4)); g.quadraticCurveTo(X(hw * 0.5), Y(-5), X(0), Y(-5)); g.quadraticCurveTo(X(-hw * 0.5), Y(-5), X(-hw), Y(4)); g.fill();
        g.fillStyle = A.roofLit; g.beginPath(); g.moveTo(X(-hw), Y(4)); g.quadraticCurveTo(X(-hw * 0.82), Y(-1), X(-hw * 0.68), Y(0)); side(-1); g.bezierCurveTo(X(-hw * 0.06), Y(h * 0.5), X(-hw * 0.18), Y(h * 0.14), X(-hw * 0.24), Y(-3)); g.quadraticCurveTo(X(-hw * 0.7), Y(-4), X(-hw), Y(4)); g.fill();
        for (const d of [0.12, 0.4]) k.line('rgba(20,16,50,.28)', [[X(d * hw * 0.1), Y(h * 0.86)], [X(d * hw * 0.55), Y(h * 0.4)], [X(d * hw * 1.1), Y(-1)]], 0.9 * u);
        k.line(A.trim, [[X(-hw), Y(4)], [X(-hw * 0.68), Y(0)], [X(0), Y(-3)], [X(hw * 0.68), Y(0)], [X(hw), Y(4)]], 1.4 * u);
      };
      const finial = (cx, from) => { k.line(A.trim, P([[cx, from - 3], [cx, from + 15]]), 1.4 * u); k.disc(A.trim, x + cx * u, y - (from + 5) * u, 2.8 * u); k.disc(A.trim, x + cx * u, y - (from + 15) * u, 1.8 * u); };
      // one tower standing on a ledge at height `base`
      const tower = (cx, base, h, w, upper) => {
        const top = base + h;
        k.poly(A.wall, P([[cx - w * 0.6, base], [cx - w * 0.46, top], [cx + w * 0.46, top], [cx + w * 0.6, base]]));
        k.poly(A.shade, P([[cx + w * 0.1, top], [cx + w * 0.46, top], [cx + w * 0.6, base], [cx + w * 0.16, base]]));
        k.line('rgba(255,255,255,.45)', P([[cx - w * 0.6, base], [cx - w * 0.46, top]]), 1.2 * u);
        for (let yy = base + 11; yy < top - 13; yy += 17) { const wx = x + (cx - w * 0.13) * u, wy = y - yy * u; g.fillStyle = A.dark; g.beginPath(); g.moveTo(wx - 2.2 * u, wy); g.lineTo(wx - 2.2 * u, wy - 5 * u); g.arc(wx, wy - 5 * u, 2.2 * u, Math.PI, 0); g.lineTo(wx + 2.2 * u, wy); g.fill(); }
        // corbelled gallery with a row of little arches
        k.poly(A.wall, P([[cx - w * 0.46, top - 7], [cx - w * 0.68, top], [cx - w * 0.68, top + 10], [cx + w * 0.68, top + 10], [cx + w * 0.68, top], [cx + w * 0.46, top - 7]]));
        k.poly(A.shade, P([[cx + w * 0.14, top - 7], [cx + w * 0.46, top - 7], [cx + w * 0.68, top], [cx + w * 0.68, top + 10], [cx + w * 0.14, top + 10]]));
        for (let i = -2; i <= 2; i++) k.rect(A.dark, x + (cx + i * w * 0.24 - 1.4) * u, y - (top + 8) * u, 2.8 * u, 6 * u);
        k.line(A.trim, P([[cx - w * 0.68, top + 10], [cx + w * 0.68, top + 10]]), 1.3 * u);
        roof(cx, top + 11, w * 1.18, w * 1.05);
        let tip = top + 11 + w * 1.05;
        if (upper) { const nw = w * 0.5; k.poly(A.wall, P([[cx - nw * 0.5, tip - 11], [cx - nw * 0.45, tip + 7], [cx + nw * 0.45, tip + 7], [cx + nw * 0.5, tip - 11]])); k.poly(A.shade, P([[cx + 1, tip - 11], [cx + 1, tip + 7], [cx + nw * 0.45, tip + 7], [cx + nw * 0.5, tip - 11]])); k.rect(A.dark, x + (cx - 3) * u, y - (tip + 3) * u, 3 * u, 8 * u); roof(cx, tip + 7, w * 0.76, w * 1.2); tip += 7 + w * 1.2; }
        finial(cx, tip);
        return tip;
      };
      const walkway = (x0, h0, x1, h1) => { const mx = (x0 + x1) / 2, my = (h0 + h1) / 2; g.fillStyle = A.wall; g.beginPath(); g.moveTo(...P([[x0, h0]])[0]); g.lineTo(...P([[x1, h1]])[0]); g.lineTo(...P([[x1, h1 - 15]])[0]); g.quadraticCurveTo(...P([[mx, my + 3]])[0], ...P([[x0, h0 - 15]])[0]); g.closePath(); g.fill(); k.line(A.trim, P([[x0, h0 + 1], [x1, h1 + 1]]), 1.6 * u); for (let i = 1; i < 5; i++) { const t = i / 5; k.line(A.wall, P([[U.lerp(x0, x1, t), U.lerp(h0, h1, t)], [U.lerp(x0, x1, t), U.lerp(h0, h1, t) + 5]]), 1 * u); } };

      // towers behind the pinnacle first
      tower(-42, 40, 82, 17);
      tower(46, 36, 66, 15);
      // the pinnacle itself
      const rock = [[-96, 0], [-84, 22], [-66, 28], [-58, 52], [-36, 58], [-28, 84], [-8, 92], [12, 90], [24, 74], [40, 70], [52, 46], [72, 40], [80, 18], [98, 0]];
      k.poly(I.lit, P(rock)); k.poly(I.shade, P([[12, 90], [24, 74], [40, 70], [52, 46], [72, 40], [80, 18], [98, 0], [30, 0], [36, 28], [14, 52], [20, 70]]));
      for (const face of [[[-58, 52], [-50, 28], [-62, 6], [-54, 32]], [[-28, 84], [-24, 54], [-34, 36], [-30, 58]], [[52, 46], [60, 22], [56, 0], [50, 24]], [[-8, 92], [4, 62], [-4, 40], [-2, 66]]]) k.poly(I.facet, P(face));
      k.line(I.rim, P(rock.slice(0, 7)), 1.6 * u);
      tower(0, 90, 96, 27, true);
      walkway(-36, 112, -12, 130); walkway(12, 118, 40, 98);
      tower(-68, 26, 56, 15);
      tower(70, 38, 48, 13);
      // lower hall with an open colonnade, and the stair to it
      const hall = (cx, base, w, h) => { k.poly(A.wall, P([[cx - w / 2, base], [cx - w / 2, base + h], [cx + w / 2, base + h], [cx + w / 2, base]])); k.poly(A.shade, P([[cx + w * 0.18, base], [cx + w * 0.18, base + h], [cx + w / 2, base + h], [cx + w / 2, base]]));
        const n = Math.round(w / 12); for (let i = 0; i < n; i++) { const ax = x + (cx - w / 2 + (i + 0.5) * w / n) * u, ay = y - (base + 2) * u, r = 3.3 * u; g.fillStyle = A.dark; g.beginPath(); g.moveTo(ax - r, ay); g.lineTo(ax - r, ay - (h - 12) * u); g.arc(ax, ay - (h - 12) * u, r, Math.PI, 0); g.lineTo(ax + r, ay); g.fill(); }
        roof(cx, base + h, w * 0.66, 17); };
      hall(-2, 40, 66, 26);
      hall(-34, 2, 48, 20); hall(36, 2, 42, 18);
      k.line(A.trim, P([[0, 0], [-7, 12], [6, 22], [-3, 32], [0, 40]]), 2 * u);
      for (const [dx, dy] of [[-94, 0], [90, 0]]) tower(dx, dy, 24, 10);
      // long silk streamers lifting in the wind from the high spires
      const silk = (cx, h, len, c) => { const X = (d) => x + (cx + d) * u, Y = (d) => y - (h + d) * u; g.fillStyle = c; g.beginPath(); g.moveTo(X(0), Y(0)); g.bezierCurveTo(X(len * 0.3), Y(10), X(len * 0.55), Y(-12), X(len), Y(2)); g.bezierCurveTo(X(len * 0.6), Y(-17), X(len * 0.3), Y(1), X(0), Y(-6)); g.closePath(); g.fill(); };
      const crest = 90 + 96 + 11 + 27 * 1.05 + 7 + 27 * 1.2;
      silk(0, crest + 13, 62, '#e8845c'); silk(-42, 40 + 82 + 11 + 17 * 1.05 + 12, 36, '#f4c45c'); silk(70, 38 + 48 + 11 + 13 * 1.05 + 12, 32, '#e8845c');
      k.falls(x + 74 * u, y + 12 * u, H * 0.27, 8 * u, M.fall);
    }, (g, k) => {
      // lamplight in the high windows after dusk, and two faint threads of wind
      if (M.lights > 0.5) for (const [dx, h] of [[0, 204], [0, 150], [-42, 130], [46, 110], [-68, 90], [70, 94], [-2, 52]]) k.glow(W * 0.855 + dx * u, H * 0.455 - h * u, 15 * u, '255,190,100', 0.75 * M.lights);
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineCap = 'round'; g.lineWidth = 1.4 * u;
      for (const [dx, dy, len] of [[-190, -150, 90], [70, -224, 110], [-170, -56, 60]]) { const x = W * 0.855 + dx * u, y = H * 0.455 + dy * u; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * 0.3 * u, y - 10 * u, x + len * 0.7 * u, y + 10 * u, x + len * u, y - 2 * u); g.stroke(); }
    });
    make(G, 40).mist(H * 0.72, H * 0.08, M.mist, 0.55);

    // ---- the great temple mountain: bare rock and snow at the top of the world
    { const k = make(G, 51), x = W * 0.12, y = H * 0.34, S = M.stone;
      k.peak(x, y, H * 0.86, 330 * u, 346 * u, GREAT, 1, 0.34);
      const P = (list) => list.map(([a, b]) => [x + a * u, y + b * u]);
      // the pilgrim road: it only ever meets a terrace at its edge, never crosses a building
      const road = P([[-34, 540], [30, 502], [-40, 458], [34, 416], [18, 372], [58, 330], [-44, 282], [4, 244], [12, 206], [-30, 186], [-64, 160], [-28, 140], [-46, 126], [-54, 100], [-30, 58], [-12, 36], [-14, 20]]);
      G.save(); G.lineCap = 'round'; G.setLineDash([2.5 * u, 4.5 * u]); for (const [c, w, dy] of [['rgba(40,28,70,.4)', 3, 2], ['rgba(255,236,212,.8)', 2.2, 0]]) { G.strokeStyle = c; G.lineWidth = w * u; G.beginPath(); G.moveTo(road[0][0], road[0][1] + dy * u); for (let i = 1; i < road.length - 1; i++) G.quadraticCurveTo(road[i][0], road[i][1] + dy * u, (road[i][0] + road[i + 1][0]) / 2, (road[i][1] + road[i + 1][1]) / 2 + dy * u); G.lineTo(road[road.length - 1][0], road[road.length - 1][1] + dy * u); G.stroke(); } G.restore();
      for (const [dx, dy, w] of [[0, 8, 46], [-22, 118, 54], [40, 196, 60]]) { k.poly(S.trim, P([[dx - w / 2, dy], [dx + w / 2, dy], [dx + w / 2 - 9, dy + 12], [dx - w / 2 + 9, dy + 12]])); }
      k.pagoda(x, y + 8 * u, 0.92, 4, S); k.pagoda(x - 22 * u, y + 118 * u, 0.66, 2, S); k.pagoda(x + 40 * u, y + 196 * u, 0.62, 2, S); }
    make(G, 52).peak(W * 0.995, H * 0.5, H * 0.88, 320 * u, 280 * u, GREAT, -1, 0.34);

    // ---- the cloud sea in front
    make(G, 60).deck(H * 0.745, H * 0.97, 6, M.deckNear, M.deckNear2, M.crest, M.mist);
  }
  return {
    // one mood as two sheets; SP = the cloud-top home sprites; notes (optional) collects isle boxes and waterfalls
    sky: (mood, g, W, H) => paint(mood, g, W, H, null, null, 'sky'),
    land: (mood, g, W, H, SP, notes) => paint(mood, g, W, H, SP, notes, 'land'),
    strip,
    strips: (mood) => MOODS[mood].strips,
  };
})();

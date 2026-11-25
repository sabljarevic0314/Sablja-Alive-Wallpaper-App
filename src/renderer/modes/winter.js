'use strict';
// WINTER NIGHT - side view. Every icon group is the snowy summit of its own mountain; your icons sit on the
// moonlit snowfield. The sky is the star: an aurora rippling over stars and a big moon. A ski gondola rides a
// cable between neighbouring peaks, penguins belly-slide down the slopes, a sleigh crosses the sky, a cosy
// village glows at the foot of the mountains. Cursor = a gust that swirls the snow, click = a snowball.
Modes.winter = function (E) {
  const TAU = U.TAU;
  let bankPts = [], pistePeak = null, hillHouses = [], magic = [], piste = null, lanterns = [], plats = [], bridges = [], yetiSpots = [], deerSpots = [], yeti = null, yetiT = 14, pisteSkiers = [], pisteT = 2, fireworks = [], fwT = 18, stars = [], starT = 5;
  let bg = null, bgKey = '', aur = null, peaks = [], cables = [], flakes = [], near = [], sliders = [], village = [], smoke = [], balls = [], poofs = [], sleigh = null, quipCool = 6, slideT = 3;

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(11);
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#060b24'); gr.addColorStop(0.5, '#122a5a'); gr.addColorStop(0.85, '#2b4f8a'); gr.addColorStop(1, '#4a6fae'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 1800; i++) { const s = r(); g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.7})`; g.fillRect(r() * W, r() * H * 0.8, s < 0.95 ? 1 : 2, s < 0.95 ? 1 : 2); }
      // moon
      const mx = W * 0.82, my = H * 0.16, mr = Math.min(W, H) * 0.055; U.glow(g, mx, my, mr * 5, 'rgba(190,215,255,A)', 0.35); g.fillStyle = '#f3f6ff'; U.circle(g, mx, my, mr); g.fill(); g.fillStyle = 'rgba(170,185,215,.35)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.35, 0.12]]) { U.circle(g, mx + dx * mr, my + dy * mr, rr * mr); g.fill(); }
      // far mountain range silhouettes (2 layers)
      for (const [col, base, amp, seed] of [['#1c3566', 0.62, 0.22, 3], ['#243f75', 0.74, 0.16, 5]]) { const q = U.rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, H); let x = 0, y = H * base; g.lineTo(0, y); while (x < W) { x += 60 + q() * 120; y = H * base - q() * H * amp; g.lineTo(x, y); } g.lineTo(W, H); g.fill();
        // snow caps on far range
        g.fillStyle = 'rgba(200,215,245,.15)'; }
      const hz = g.createLinearGradient(0, H * 0.6, 0, H); hz.addColorStop(0, 'rgba(120,150,210,0)'); hz.addColorStop(1, 'rgba(150,180,230,.25)'); g.fillStyle = hz; g.fillRect(0, H * 0.6, W, H * 0.4);
    });
    aur = U.cache(1400, 520, (g) => {
      for (let pass = 0; pass < 2; pass++) { const col = pass ? '170,90,255' : '60,255,170';
        for (let x = 0; x < 1400; x += 3) { const P = TAU / 1400, k = Math.sin(x * P + pass * 2) * 0.5 + Math.sin(x * P * 4 + pass) * 0.3 + 0.5, top = 80 + Math.sin(x * P * 2 + pass * 1.3) * 70 + pass * 50, len = 140 + k * 260;
          const lg = g.createLinearGradient(0, top, 0, top + len); lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(0.2, `rgba(${col},${0.55 * U.clamp(k, 0, 1)})`); lg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = lg; g.fillRect(x, top, 3, len); } }
    }, true);
    flakes = Array.from({ length: Math.round(W * H / 7000) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: U.rand(0.8, 2), v: U.rand(14, 34), ph: Math.random() * 6 }));
    near = Array.from({ length: Math.round(W * H / 70000) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: U.rand(2.5, 4.5), v: U.rand(50, 80), ph: Math.random() * 6 }));
    sleigh = { x: -400, y: H * 0.15, wait: 30, dir: 1 };
  }
  makeBg();

  // ------------------------------------------------------------ mountains: one per icon group (cached)
  function outline(p) {
    // silhouette points from left base to right base, passing around the icon group
    const H = E.h, r = U.rng(p.seed), pts = [];
    const L = p.x0 - 58, R = p.x1 + 58, top = p.y0 - 34 - 70 * p.k, mid = (L + R) / 2, sh = p.y0 - 10;
    const spread = (H - sh) * 0.42;
    pts.push([L - spread, H + 10]);
    for (let i = 1; i <= 4; i++) { const f = i / 5; pts.push([U.lerp(L - spread, L, f) + (r() - 0.5) * 30, U.lerp(H + 10, sh, f) + (r() - 0.5) * 24]); }
    pts.push([L, sh]); pts.push([U.lerp(L, mid, 0.5), U.lerp(sh, top, 0.6) + (r() - 0.5) * 10]); pts.push([mid + (r() - 0.5) * 30, top]); pts.push([U.lerp(mid, R, 0.5), U.lerp(top, sh, 0.4) + (r() - 0.5) * 10]); pts.push([R, sh]);
    for (let i = 1; i <= 4; i++) { const f = i / 5; pts.push([U.lerp(R, R + spread, f) + (r() - 0.5) * 30, U.lerp(sh, H + 10, f) + (r() - 0.5) * 24]); }
    pts.push([R + spread, H + 10]);
    return pts;
  }
  function path(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  function inPoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  // village buildings: every one a little different
  const KINDS = ['cabin', 'two', 'aframe', 'chalet', 'cabin', 'barn', 'two', 'aframe', 'chalet', 'shop'];
  function snowCap(g, pts) { g.fillStyle = '#eef4ff'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + (i === 0 ? 3 : i === pts.length - 1 ? -3 : 0), pts[i][1] + 4); g.fill(); }
  function house(g, v) {
    const { x, y, w, h, kind, roof } = v, L = x - w / 2, R = x + w / 2, win = (wx, wy, ww = 5, wh = 5) => { g.fillStyle = '#ffc56b'; g.fillRect(wx, wy, ww, wh); g.fillStyle = 'rgba(80,40,10,.6)'; g.fillRect(wx + ww / 2 - 0.5, wy, 1, wh); };
    g.fillStyle = 'rgba(40,60,110,.35)'; U.ellipse(g, x + 6, y + 1, w * 0.8, 5); g.fill();
    v.cx = null;
    if (kind === 'aframe') { const top = y - h * 2.1; g.fillStyle = roof; g.beginPath(); g.moveTo(L - 5, y); g.lineTo(x, top); g.lineTo(R + 5, y); g.fill(); g.fillStyle = '#4a352b'; g.beginPath(); g.moveTo(L + 4, y); g.lineTo(x, top + 12); g.lineTo(R - 4, y); g.fill(); g.fillStyle = '#ffc56b'; g.beginPath(); g.moveTo(x - 7, y - h * 0.7); g.lineTo(x, y - h * 1.35); g.lineTo(x + 7, y - h * 0.7); g.fill(); g.fillStyle = '#2a1d17'; g.fillRect(x - 3, y - 10, 6, 10); snowCap(g, [[L - 5, y - 2], [x, top], [R + 5, y - 2]]); }
    else if (kind === 'two') { const hh = h * 1.7; g.fillStyle = '#5c4a3e'; g.fillRect(L, y - hh, w, hh); g.fillStyle = '#e8dcc8'; g.fillRect(L + 2, y - hh + 2, w - 4, hh * 0.45); g.strokeStyle = '#4a352b'; g.lineWidth = 2; g.beginPath(); g.moveTo(L + 2, y - hh + 2); g.lineTo(R - 2, y - hh * 0.55); g.moveTo(R - 2, y - hh + 2); g.lineTo(L + 2, y - hh * 0.55); g.stroke(); win(L + 5, y - hh * 0.35); win(R - 10, y - hh * 0.35); win(L + 5, y - hh * 0.85); win(R - 10, y - hh * 0.85); g.fillStyle = roof; g.beginPath(); g.moveTo(L - 5, y - hh); g.lineTo(x, y - hh - 18); g.lineTo(R + 5, y - hh); g.fill(); snowCap(g, [[L - 5, y - hh], [x, y - hh - 18], [R + 5, y - hh]]); g.fillStyle = '#2a1d17'; g.fillRect(x - 3, y - 10, 6, 10); v.cx = x - w * 0.25; v.cy = y - hh - 20; g.fillStyle = '#5a4a44'; g.fillRect(v.cx - 2.5, v.cy, 5, 10); }
    else if (kind === 'chalet') { const ww = w * 1.25, LL = x - ww / 2, RR = x + ww / 2; g.fillStyle = '#6a4428'; g.fillRect(LL, y - h, ww, h); g.fillStyle = '#7a5030'; for (let k = 3; k < h; k += 4) g.fillRect(LL, y - h + k, ww, 1); g.strokeStyle = '#3a2414'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(LL - 3, y - h * 0.5); g.lineTo(RR + 3, y - h * 0.5); g.stroke(); for (let px = LL; px <= RR; px += 5) { g.beginPath(); g.moveTo(px, y - h * 0.5); g.lineTo(px, y - h * 0.5 + 6); g.stroke(); } win(LL + 6, y - h * 0.9, 6, 6); win(x - 3, y - h * 0.9, 6, 6); win(RR - 12, y - h * 0.9, 6, 6); g.fillStyle = roof; g.beginPath(); g.moveTo(LL - 12, y - h + 2); g.lineTo(x, y - h - 12); g.lineTo(RR + 12, y - h + 2); g.fill(); snowCap(g, [[LL - 12, y - h + 2], [x, y - h - 12], [RR + 12, y - h + 2]]); g.fillStyle = '#2a1d17'; g.fillRect(x - 3, y - 9, 6, 9); v.cx = x + ww * 0.25; v.cy = y - h - 14; g.fillStyle = '#5a4a44'; g.fillRect(v.cx - 2.5, v.cy, 5, 10); }
    else if (kind === 'barn') { g.fillStyle = '#8a2a22'; g.fillRect(L, y - h, w, h); g.fillStyle = '#7a2018'; for (let k = 4; k < w; k += 5) g.fillRect(L + k, y - h, 1, h); g.fillStyle = '#8a2a22'; g.beginPath(); g.moveTo(L - 3, y - h); g.lineTo(L + 3, y - h - 12); g.lineTo(x, y - h - 20); g.lineTo(R - 3, y - h - 12); g.lineTo(R + 3, y - h); g.fill(); snowCap(g, [[L - 3, y - h], [L + 3, y - h - 12], [x, y - h - 20], [R - 3, y - h - 12], [R + 3, y - h]]); g.strokeStyle = '#f2ead8'; g.lineWidth = 1.5; g.strokeRect(x - 7, y - 14, 14, 14); g.beginPath(); g.moveTo(x - 7, y - 14); g.lineTo(x + 7, y); g.moveTo(x + 7, y - 14); g.lineTo(x - 7, y); g.stroke(); win(x - 3, y - h - 10, 6, 5); }
    else if (kind === 'shop') { g.fillStyle = '#3b2a22'; g.fillRect(L, y - h, w, h); g.fillStyle = '#ffc56b'; g.fillRect(L + 4, y - h + 6, w - 8, h * 0.45); g.fillStyle = 'rgba(80,40,10,.5)'; for (let k = L + 8; k < R - 4; k += 7) g.fillRect(k, y - h + 6, 1, h * 0.45); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#f2ead8' : '#c0392b'; g.beginPath(); g.moveTo(L - 3 + k * (w + 6) / 6, y - h + 2); g.lineTo(L - 3 + (k + 1) * (w + 6) / 6, y - h + 2); g.lineTo(L - 3 + (k + 1) * (w + 6) / 6, y - h + 8); g.lineTo(L - 3 + k * (w + 6) / 6, y - h + 8); g.fill(); } g.fillStyle = roof; g.fillRect(L - 4, y - h - 8, w + 8, 10); snowCap(g, [[L - 4, y - h - 8], [R + 4, y - h - 8]]); g.fillStyle = '#2a1d17'; g.fillRect(R - 10, y - 12, 6, 12); }
    else { g.fillStyle = '#3b2a22'; g.fillRect(L, y - h, w, h); g.fillStyle = '#4a352b'; for (let k = 4; k < h; k += 5) g.fillRect(L, y - h + k, w, 1); g.fillStyle = roof; g.beginPath(); g.moveTo(L - 5, y - h); g.lineTo(x, y - h - 16); g.lineTo(R + 5, y - h); g.fill(); snowCap(g, [[L - 5, y - h], [x, y - h - 16], [R + 5, y - h]]); if (v.chim) { v.cx = x + w * 0.2 + 2.5; v.cy = y - h - 16; g.fillStyle = '#5a4a44'; g.fillRect(v.cx - 2.5, v.cy, 5, 10); } win(x - w * 0.3, y - h * 0.7); win(x + w * 0.1, y - h * 0.7); g.fillStyle = '#2a1d17'; g.fillRect(x - 3, y - 10, 6, 10); }
    g.fillStyle = '#e4ecfb'; U.ellipse(g, x - w * 0.35, y, w * 0.3, 4); g.fill(); U.ellipse(g, x + w * 0.4, y + 1, w * 0.28, 4); g.fill();
  }
  function church(g, v) {
    const { x, y } = v, w = 46, h = 30; g.fillStyle = 'rgba(40,60,110,.35)'; U.ellipse(g, x + 6, y + 1, 40, 5); g.fill();
    g.fillStyle = '#c8c0b0'; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = '#7d2a25'; g.beginPath(); g.moveTo(x - w / 2 - 4, y - h); g.lineTo(x + 4, y - h - 18); g.lineTo(x + w / 2 + 4, y - h); g.fill(); snowCap(g, [[x - w / 2 - 4, y - h], [x + 4, y - h - 18], [x + w / 2 + 4, y - h]]);
    const tx = x - w / 2 + 2; g.fillStyle = '#d8d0c0'; g.fillRect(tx - 8, y - h - 34, 16, h + 34); g.fillStyle = '#5a6a8a'; g.beginPath(); g.moveTo(tx - 10, y - h - 34); g.lineTo(tx, y - h - 70); g.lineTo(tx + 10, y - h - 34); g.fill(); snowCap(g, [[tx - 10, y - h - 34], [tx, y - h - 70], [tx + 10, y - h - 34]]);
    g.strokeStyle = '#e8c547'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx, y - h - 70); g.lineTo(tx, y - h - 80); g.moveTo(tx - 4, y - h - 76); g.lineTo(tx + 4, y - h - 76); g.stroke();
    g.fillStyle = '#ffc56b'; g.beginPath(); g.arc(tx, y - h - 20, 4, 0, TAU); g.fill(); for (const wx of [x - 6, x + 8]) { g.beginPath(); g.moveTo(wx - 3, y - 8); g.lineTo(wx - 3, y - 20); g.arc(wx, y - 20, 3, Math.PI, 0); g.lineTo(wx + 3, y - 8); g.fill(); }
    g.fillStyle = '#2a1d17'; g.beginPath(); g.moveTo(tx - 4, y); g.lineTo(tx - 4, y - 10); g.arc(tx, y - 10, 4, Math.PI, 0); g.lineTo(tx + 4, y); g.fill();
  }
  function build(g, icons) {
    const H = E.h, W = E.w;
    peaks = U.clusters(icons.filter((i) => i.grow > 0.05), 135).map((c) => ({ ...c, k: U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)) })).sort((a, b) => a.y0 - b.y0);
    for (const p of peaks) { p.pts = outline(p); p.snowLine = p.y1 + 90; p.peak = p.pts[7]; }
    // Each mountain is painted on its own, back to front (taller = farther), so where two overlap the nearer one's
    // outline cuts clearly across the farther one: hazier tones in the distance, a moonlit rim on the right-hand
    // ridge, a dark contour on the shadow side, and pine groves on some slopes.
    const all = (ctx) => { ctx.beginPath(); for (const p of peaks) { p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } };
    for (const p of peaks) p.inner = peaks.some((q) => q !== p && inPoly(q.pts, p.peak[0], p.peak[1] - 4));
    const solid = peaks.filter((p) => !p.inner), n = solid.length; solid.forEach((p, i) => { p.order = i; });
    const mix = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
    const pine = (x, y, s, snowy) => {
      g.fillStyle = 'rgba(10,18,45,.35)'; U.ellipse(g, x + 3 * s, y + 1, 9 * s, 2.2 * s); g.fill();
      g.fillStyle = '#3a2a20'; g.fillRect(x - 1.5 * s, y - 5 * s, 3 * s, 6 * s);
      for (let k = 0; k < 3; k++) { const ty = y - 5 * s - k * 9 * s, w = (11 - k * 3) * s; g.fillStyle = k % 2 ? '#183058' : '#122648'; g.beginPath(); g.moveTo(x, ty - 14 * s); g.lineTo(x - w, ty); g.lineTo(x + w, ty); g.closePath(); g.fill();
        if (snowy || k === 2) { g.fillStyle = 'rgba(225,235,255,.85)'; g.beginPath(); g.moveTo(x, ty - 14 * s); g.lineTo(x - w * 0.45, ty - 7 * s); g.lineTo(x + w * 0.2, ty - 8 * s); g.closePath(); g.fill(); } }
    };
    solid.forEach((p, i) => {
      const depth = n > 1 ? i / (n - 1) : 1, haze = 1 - depth; // haze 1 = farthest
      const pts = p.pts, r = U.rng(p.seed + 1), sl = p.snowLine, mid = p.peak[0];
      // rock body
      const rock = g.createLinearGradient(0, p.y0 - 120, 0, E.h); rock.addColorStop(0, mix([31, 44, 80], [70, 92, 140], haze * 0.75)); rock.addColorStop(1, mix([20, 28, 54], [52, 70, 112], haze * 0.75));
      g.fillStyle = rock; path(g, pts); g.fill();
      g.save(); path(g, pts); g.clip();
      // snow above the (ragged) snow line
      g.beginPath(); g.moveTo(-10, -10); g.lineTo(W + 10, -10); g.lineTo(W + 10, sl); for (let x = W + 10; x > -10; x -= 24) g.lineTo(x, sl + Math.sin(x * 0.05 + p.seed) * 14 + (r() - 0.5) * 18 + (Math.abs(x - (p.x0 + p.x1) / 2) * 0.12)); g.closePath();
      const sg = g.createLinearGradient(0, p.y0 - 120, 0, sl + 40); sg.addColorStop(0, mix([196, 212, 244], [170, 186, 222], haze)); sg.addColorStop(1, mix([126, 148, 200], [120, 140, 190], haze)); g.fillStyle = sg; g.fill();
      // rocky outcrops poking through the snow
      for (let k = 0; k < 7; k++) { const x = U.lerp(p.x0 - 150, p.x1 + 150, r()), y = U.lerp(p.y0 + 40, sl + 60, r()), w2 = 10 + r() * 16, h2 = 7 + r() * 10; if (U.onIcon(E.icons, x, y, 22)) continue; g.fillStyle = mix([40, 58, 100], [72, 90, 134], haze); g.beginPath(); g.moveTo(x - w2, y + 3); g.lineTo(x - w2 * 0.3, y - h2); g.lineTo(x + w2 * 0.2, y - h2 * 0.7); g.lineTo(x + w2, y + 3); g.closePath(); g.fill(); g.fillStyle = 'rgba(225,235,255,.85)'; g.beginPath(); g.moveTo(x - w2 * 0.55, y - h2 * 0.6); g.lineTo(x - w2 * 0.3, y - h2 - 1); g.lineTo(x + w2 * 0.2, y - h2 * 0.75); g.lineTo(x + w2 * 0.05, y - h2 * 0.45); g.closePath(); g.fill(); }
      // shadow side (moon is top-right): the left flank darkens towards its edge
      const sh = g.createLinearGradient(pts[0][0], 0, mid, 0); sh.addColorStop(0, 'rgba(8,14,40,.42)'); sh.addColorStop(1, 'rgba(8,14,40,0)'); g.fillStyle = sh; g.fillRect(pts[0][0] - 10, 0, mid - pts[0][0] + 10, E.h);
      // pine groves on about two mountains in three: clumps on the lower slopes, a few snowy pines higher up
      {
        const tr = U.rng(p.seed + 7), clumps = 4 + Math.round((p.x1 - p.x0) / 120) + (tr() < 0.5 ? 2 : 0);
        for (let c = 0; c < clumps; c++) {
          const cx = U.lerp(pts[0][0] + 40, pts[pts.length - 1][0] - 40, tr()), top = U.ridgeY(pts, cx); if (top == null) continue;
          const cy = Math.max(top + 40, U.lerp(sl - 10, E.h - (E.safeBottom || 0) - 60, tr())), cnt = 8 + ((tr() * 9) | 0);
          for (let k = 0; k < cnt; k++) { const x = cx + (tr() - 0.5) * 120, y = cy + (tr() - 0.5) * 50, rt = U.ridgeY(pts, x); if (rt == null || y < rt + 26 || U.onIcon(icons, x, y - 16, 14)) continue; pine(x, y, (0.6 + tr() * 0.5) * (0.8 + depth * 0.3), y < sl); }
        }
      }
      g.restore();
      // contours: dark line round the whole silhouette, then a moonlit rim along the right-hand ridge
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = 'rgba(6,12,34,.65)'; g.lineWidth = 3.5; g.beginPath(); pts.slice(1, -1).forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      const top = pts.findIndex((q) => q === p.peak);
      g.strokeStyle = `rgba(236,244,255,${0.9 - haze * 0.3})`; g.lineWidth = 2; g.beginPath(); for (let k = Math.max(1, top - 2); k < pts.length - 1; k++) { const [x, y] = pts[k]; if (y > sl + 40) break; k === Math.max(1, top - 2) ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      g.strokeStyle = 'rgba(180,200,240,.35)'; g.lineWidth = 1.5; g.beginPath(); for (let k = 1; k <= top; k++) { const [x, y] = pts[k]; k === 1 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    });
    g.save(); all(g); g.clip();
    // one light model for the whole range: moonlight from the top-right, darker towards the valley floor
    const ml = g.createRadialGradient(W * 0.82, H * 0.16, 0, W * 0.82, H * 0.16, Math.max(W, H) * 0.95); ml.addColorStop(0, 'rgba(230,240,255,.12)'); ml.addColorStop(1, 'rgba(10,20,60,.14)'); g.fillStyle = ml; g.fillRect(0, 0, W, H);
    const vs = g.createLinearGradient(0, H * 0.4, 0, H); vs.addColorStop(0, 'rgba(10,20,50,0)'); vs.addColorStop(1, 'rgba(10,20,50,.3)'); g.fillStyle = vs; g.fillRect(0, H * 0.4, W, H * 0.6);
    g.restore();
    // pine forest standing ON the slope line of each real mountain (below the snow line), never on the flat rock face
    const visibleAt = (p, x, y) => !peaks.some((q) => q !== p && !q.inner && inPoly(q.pts, x, y - 3));
    for (const p of peaks) { if (p.inner) continue; const pts = p.pts, r = U.rng(p.seed + 2), sl = p.snowLine;
      for (let x = pts[0][0] + 6; x < pts[pts.length - 1][0] - 6; x += 9 + r() * 16) { const y = U.ridgeY(pts, x); if (y == null || y < sl || y > H - 8 || r() < 0.25) continue; if (!visibleAt(p, x, y) || U.onIcon(icons, x, y - 14, 10)) continue;
        const s2 = 0.55 + r() * 0.6; g.fillStyle = '#122242'; g.beginPath(); g.moveTo(x, y - 34 * s2); g.lineTo(x - 11 * s2, y + 2); g.lineTo(x + 11 * s2, y + 2); g.fill(); g.fillStyle = 'rgba(200,215,245,.55)'; g.beginPath(); g.moveTo(x, y - 34 * s2); g.lineTo(x - 4 * s2, y - 22 * s2); g.lineTo(x + 4 * s2, y - 22 * s2); g.fill(); g.fillStyle = '#c8d6f2'; U.ellipse(g, x, y + 1, 9 * s2, 2.2); g.fill(); } }
    // groups sitting on a bigger mountain's flank get their own snowy foothill in front of it: cottages on the slopes,
    // a lantern-lit road winding down to the village, glowing ice crystals, a frost tree and drifting wisps
    lanterns = []; plats = []; hillHouses = []; magic = []; yetiSpots = []; bridges = [];
    const SBh = E.safeBottom || 0, valley = H - SBh - 40, deferred = [];
    for (const p of peaks.filter((q) => q.inner).sort((a, b) => a.y0 - b.y0)) {
      const r = U.rng(p.seed + 1), L = p.x0 - 72, R = p.x1 + 72, mid = (L + R) / 2, top = p.y0 - 50, sp = Math.max(90, (H - p.y1) * 0.62), sh = p.y1 + 70;
      const hill = (ctx) => { ctx.beginPath(); ctx.moveTo(L - sp, H + 10); ctx.bezierCurveTo(L - sp * 0.55, sh + 10, L - 30, top + 6, mid, top); ctx.bezierCurveTo(R + 30, top + 6, R + sp * 0.55, sh + 10, R + sp, H + 10); ctx.closePath(); };
      const pts = []; { const bz = (a, b, c, d, u) => { const iu = 1 - u; return iu * iu * iu * a + 3 * iu * iu * u * b + 3 * iu * u * u * c + u * u * u * d; }; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([bz(L - sp, L - sp * 0.55, L - 30, mid, u), bz(H + 10, sh + 10, top + 6, top, u)]); } for (let i = 1; i <= 20; i++) { const u = i / 20; pts.push([bz(mid, R + 30, R + sp * 0.55, R + sp, u), bz(top, top + 6, sh + 10, H + 10, u)]); } }
      plats.push({ p, pts });
      g.fillStyle = 'rgba(8,14,40,.3)'; g.save(); g.translate(10, 6); hill(g); g.fill(); g.restore();
      const sg = g.createLinearGradient(0, top, 0, valley); sg.addColorStop(0, '#aebfe2'); sg.addColorStop(0.5, '#93a8d6'); sg.addColorStop(1, '#6f86bc'); g.fillStyle = sg; hill(g); g.fill();
      g.save(); hill(g); g.clip();
      const shd = g.createLinearGradient(L - sp, 0, mid, 0); shd.addColorStop(0, 'rgba(20,30,70,.35)'); shd.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = shd; g.fillRect(L - sp, top, mid - L + sp, H);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { const y = sh + 20 + k * 38; g.beginPath(); g.moveTo(L - sp, y + 20); g.quadraticCurveTo(mid, y - 12, R + sp, y + 20); g.stroke(); }
      g.restore();
      g.strokeStyle = 'rgba(6,12,34,.55)'; g.lineWidth = 2.5; hill(g); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); for (let i = 20; i < 32; i++) i === 20 ? g.moveTo(pts[i][0], pts[i][1]) : g.lineTo(pts[i][0], pts[i][1]); g.stroke();
      deferred.push(() => { const front = (x, y) => plats.some((q) => q.p !== p && q.p.y0 > p.y0 && inPoly(q.pts, x, y)), inHill = (x, y) => inPoly(pts, x, y) && !front(x, y), used = [], freeAt = (x, y, rad) => inHill(x, y + 2) && inHill(x - rad, y - 10) && inHill(x + rad, y - 10) && !U.onIcon(icons, x, y - 20, rad * 0.6 + 6) && !used.some((u) => Math.hypot(u.x - x, u.y - y) < u.rad + rad + 8) && y < valley - 20;
      // cottages on the slopes
      for (let i = 0, n = 0; i < 60 && n < 1 + Math.round((R - L) / 220); i++) { const x = U.lerp(L - sp * 0.5, R + sp * 0.5, r()), y = U.lerp(sh + 30, valley - 30, r()), w = 26 + r() * 12; if (!freeAt(x, y, w * 0.8)) continue; n++; used.push({ x, y, rad: w * 0.8 }); const v = { x, y, w, h: 18 + r() * 8, kind: ['cabin', 'chalet', 'aframe', 'two'][(r() * 4) | 0], roof: ['#7d2a25', '#2f4f7a', '#4a3a6a', '#3d5d36'][(r() * 4) | 0], chim: true }; house(g, v); hillHouses.push(v); }
      // a frost tree with blue lights, glowing ice crystals, wisps
      for (let i = 0; i < 40; i++) { const x = U.lerp(L - sp * 0.4, R + sp * 0.4, r()), y = U.lerp(sh + 40, valley - 30, r()); if (!freeAt(x, y, 18)) continue; used.push({ x, y, rad: 18 }); g.strokeStyle = '#e8f2ff'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 30); for (const [a, l] of [[-0.7, 14], [0.6, 12], [-0.4, 10], [0.9, 9]]) { const by = y - 14 - l; g.moveTo(x, by + 6); g.lineTo(x + Math.sin(a) * l, by - Math.cos(a) * l * 0.6); } g.stroke(); for (let k = 0; k < 7; k++) magic.push({ x: x + (r() - 0.5) * 24, y: y - 18 - r() * 18, kind: 'light', ph: r() * TAU }); break; }
      for (let c = 0, n = 0; c < 40 && n < 2; c++) { const x = U.lerp(L - sp * 0.5, R + sp * 0.5, r()), y = U.lerp(sh + 30, valley - 26, r()); if (!freeAt(x, y, 12)) continue; n++; used.push({ x, y, rad: 12 }); for (let k = 0; k < 4; k++) { const a = (k - 1.5) * 0.4, l = 10 + (k % 2) * 7; g.fillStyle = k % 2 ? '#7fe6ff' : '#b8f4ff'; g.save(); g.translate(x + (k - 1.5) * 4, y); g.rotate(a); g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, -l); g.lineTo(3, 0); g.fill(); g.restore(); } magic.push({ x, y: y - 8, kind: 'crystal', ph: r() * TAU }); }
      for (let i = 0, n = 0; i < 80 && n < 9; i++) { const x = U.lerp(L - sp * 0.8, R + sp * 0.8, r()), y = U.lerp(sh + 20, valley - 10, r()); if (!freeAt(x, y, 7)) continue; n++; used.push({ x, y, rad: 7 }); const s2 = 0.6 + r() * 0.5; g.fillStyle = '#16294d'; for (let k = 0; k < 3; k++) { const w = (12 - k * 3) * s2, y0 = y - k * 9 * s2; g.beginPath(); g.moveTo(x - w, y0); g.lineTo(x, y0 - 16 * s2); g.lineTo(x + w, y0); g.fill(); } g.fillStyle = 'rgba(225,235,255,.85)'; g.beginPath(); g.moveTo(x - 3 * s2, y - 27 * s2); g.lineTo(x, y - 34 * s2); g.lineTo(x + 3 * s2, y - 27 * s2); g.fill(); }
      magic.push({ x: mid, y: sh + 10, kind: 'wisps', R: (R - L) * 0.4, ph: r() * TAU }); });
    }
    for (const f of deferred) f();
    // ski piste: a groomed zigzag trail carved down the face of the widest free mountain (skiers ride it, see update)
    piste = null; pistePeak = null;
    for (const p of peaks.filter((q) => !q.inner).sort((a, b) => (b.pts[b.pts.length - 1][0] - b.pts[0][0]) - (a.pts[a.pts.length - 1][0] - a.pts[0][0]))) {
      const pk = p.peak, floor = H - (E.safeBottom || 0) - 70, ok = (x, y) => x > 40 && x < W - 40 && inPoly(p.pts, x, y) && !plats.some((q) => inPoly(q.pts, x, y + 8)) && visibleAt(p, x, y) && !U.onIcon(icons, x, y, 26);
      // a piste must run all the way from below the summit to the valley floor; try a few routes, else no piste here
      const pr = U.rng(p.seed + 31);
      for (let attempt = 0; attempt < 8 && !piste; attempt++) {
        const side = attempt % 2 ? -1 : 1; let x = pk[0] + side * 30, y = U.ridgeY(p.pts, x); if (y == null) continue;
        y = Math.max(y + 30, p.y1 + 96); if (!ok(x, y)) continue;
        const line = [[x, y]]; let dir = side, reached = false;
        while (line.length < 40) {
          let next = null, nd = dir;
          for (const dd of [dir, -dir]) { for (const [kx, ky] of [[1, 1], [0.6, 1], [1.3, 0.8], [0.35, 1.1]]) { // a few turn widths, then the other way
            const nx = x + dd * (60 + pr() * 50) * kx, ny = Math.min(floor, y + (55 + pr() * 30) * ky); let good = true;
            for (let k = 1; k <= 8; k++) { const u = k / 8; if (!ok(U.lerp(x, nx, u), U.lerp(y, ny, u))) { good = false; break; } }
            if (good) { next = [nx, ny]; nd = dd; break; }
          } if (next) break; }
          if (!next) break;
          [x, y] = next; line.push(next); dir = -nd;
          if (y >= floor - 2) { reached = true; break; }
        }
        if (reached && line.length >= 4) { piste = line; pistePeak = p; }
      }
      if (piste) break;
    }
    if (piste) { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = 'rgba(30,45,90,.35)'; g.lineWidth = 15; U.poly(g, piste.map(([x, y]) => [x + 2, y + 3]), false); g.stroke(); g.strokeStyle = '#eef4ff'; g.lineWidth = 11; U.poly(g, piste, false); g.stroke(); g.strokeStyle = 'rgba(160,185,230,.6)'; g.lineWidth = 1; g.setLineDash([4, 6]); U.poly(g, piste, false); g.stroke(); g.setLineDash([]);
      for (let i = 1; i < piste.length - 1; i++) { const [x, y] = piste[i]; g.strokeStyle = '#3a2a20'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x, y - 14); g.stroke(); g.fillStyle = i % 2 ? '#e63946' : '#2f6fb5'; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 7, y - 11); g.lineTo(x, y - 8); g.fill(); } }
    // gondola lifts: a valley station at the foot of a real mountain, lattice pylons standing ON the slope line, a summit
    // station on top. Only on mountains whose outline is actually drawn (not on snow shelves), never through other rock.
    cables = [];
    const pylon = (px, py, hgt) => { g.strokeStyle = '#1a2238'; g.lineWidth = 2; g.beginPath(); g.moveTo(px - 6, py + 2); g.lineTo(px - 1, py - hgt); g.lineTo(px + 1, py - hgt); g.lineTo(px + 6, py + 2); g.stroke(); g.lineWidth = 1; for (let k = 0; k < Math.floor(hgt / 7); k++) { const yy = py - 4 - k * 7, wv = 5 * (1 - k * 7 / hgt); g.beginPath(); g.moveTo(px - wv, yy); g.lineTo(px + wv, yy - 6); g.stroke(); } g.fillStyle = '#1a2238'; g.fillRect(px - 9, py - hgt - 3, 18, 4); g.fillStyle = '#ff4d4d'; U.circle(g, px, py - hgt - 5, 1.8); g.fill(); };
    const station = (x, y, dir, top) => { g.fillStyle = 'rgba(10,18,45,.4)'; U.ellipse(g, x, y + 2, 26, 4); g.fill(); g.fillStyle = '#3b2a22'; g.fillRect(x - 18, y - 20, 36, 22); g.fillStyle = '#ffc56b'; g.fillRect(x - 12, y - 15, 9, 7); g.fillRect(x + 3, y - 15, 9, 7); g.fillStyle = '#5a6a8a'; g.beginPath(); g.moveTo(x - 22, y - 20); g.lineTo(x + 22 * dir, y - 30); g.lineTo(x + 22, y - 20); g.fill(); snowCap(g, [[x - 22, y - 20], [x + 22 * dir, y - 30], [x + 22, y - 20]]); g.fillStyle = '#1a2238'; g.fillRect(x - 2, y - 40, 4, 12); return [x, y - 40]; };
    const SBv = E.safeBottom || 0, baseY = H - SBv - 70;
    for (const p of peaks.filter((q) => !q.inner).sort((a2, b2) => b2.icons.length - a2.icons.length).slice(0, 2)) {
      const pts = p.pts, pk = p.peak, sides = [[-1, pts.slice(0, 8).reverse()], [1, pts.slice(7)]];
      if (pk[1] < (E.safeTop || 0) + 56) continue; // summit station would be cut off by the top of the screen
      for (const [dir, flank] of (p.seed % 2 ? sides : sides.slice().reverse())) {
        // walk down the flank until the valley floor, the screen edge, or the saddle where it meets another mountain
        const hidden = (x, y) => peaks.some((q) => q !== p && !q.inner && inPoly(q.pts, x, y - 4));
        const line = []; for (const [x, y] of flank) { const prev = line[line.length - 1]; if (y > baseY || x < 30 || x > W - 30 || hidden(x, y)) { if (prev) { let lo = 0, hi = 1; for (let it = 0; it < 12; it++) { const m2 = (lo + hi) / 2, xx = U.lerp(prev[0], x, m2), yy = U.lerp(prev[1], y, m2); if (yy > baseY || xx < 30 || xx > W - 30 || hidden(xx, yy)) hi = m2; else lo = m2; } line.push([U.lerp(prev[0], x, lo), U.lerp(prev[1], y, lo)]); } break; } line.push([x, y]); }
        if (line.length < 2) continue;
        const [sx, sy2] = line[line.length - 1]; if (sy2 - pk[1] < 140) continue;
        const spots = [], tot = line.reduce((acc, q, i) => acc + (i ? Math.hypot(q[0] - line[i - 1][0], q[1] - line[i - 1][1]) : 0), 0), n = Math.max(1, Math.min(4, Math.round(tot / 170)));
        for (let k = 1; k <= n; k++) { const pt = along(line, k / (n + 1)); spots.push([pt.x, pt.y]); }
        if ([pk, ...spots, [sx, sy2]].some(([x, y]) => U.onIcon(icons, x, y - 20, 14))) continue;
        const topSt = station(pk[0], pk[1] + 2, -dir, true), tops = [topSt];
        for (const [x, y] of spots) { pylon(x, y, 30); tops.push([x, y - 32]); }
        tops.push(station(sx, sy2 + 4, dir, false));
        if (tops.some(([x, y]) => U.onIcon(icons, x, y, 6))) continue;
        cables.push({ tops, u: Math.random(), dir: 1 }); break;
      }
    }
    // village on a snowy bank just above the taskbar: every building stands ON the snow surface (bank(x))
    const SB = E.safeBottom || 0, bank = (x) => H - SB - 30 - Math.sin(x * 0.006 + 1) * 10 - Math.sin(x * 0.021) * 4;
    g.fillStyle = '#93a8d6'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= E.w + 20; x += 20) g.lineTo(x, bank(x) - 12 - Math.sin(x * 0.013 + 2) * 7); g.lineTo(E.w, H); g.fill();
    bankPts = [[-20, H + 30]]; for (let x = -20; x <= E.w + 40; x += 20) bankPts.push([x, bank(x) - 12 - Math.sin(x * 0.013 + 2) * 7]); bankPts.push([E.w + 40, H + 30]);
    const vr = U.rng(5), pines = []; village = []; let hasChurch = false, hasIgloo = false;
    for (let x = 30; x < E.w - 30; x += 70 + vr() * 90) { const y = bank(x) + 5; if (U.onIcon(icons, x, y - 40, 20)) continue; let kind = KINDS[(vr() * KINDS.length) | 0]; if (!hasChurch && x > E.w * 0.3 && vr() < 0.35) { kind = 'church'; hasChurch = true; } else if (!hasIgloo && vr() < 0.12) { kind = 'igloo'; hasIgloo = true; } village.push({ x, y, w: 30 + vr() * 18, h: 20 + vr() * 10, kind, roof: ['#7d2a25', '#2f4f7a', '#4a3a6a', '#3d5d36', '#6a4a2a'][(vr() * 5) | 0], chim: vr() < 0.6 }); }
    for (let x = 10; x < E.w; x += 14 + vr() * 30) if (!village.some((v) => Math.abs(v.x - x) < v.w / 2 + (v.kind === 'church' ? 34 : v.kind === 'chalet' ? 20 : 12))) pines.push({ x, y: bank(x) - 8 - vr() * 6, s: 0.5 + vr() * 0.6 });
    for (const p of pines) { g.fillStyle = '#16294d'; for (let k = 0; k < 3; k++) { const w = (12 - k * 3) * p.s, y0 = p.y - k * 9 * p.s; g.beginPath(); g.moveTo(p.x - w, y0); g.lineTo(p.x, y0 - 16 * p.s); g.lineTo(p.x + w, y0); g.fill(); } g.fillStyle = 'rgba(225,235,255,.8)'; g.beginPath(); g.moveTo(p.x - 3 * p.s, p.y - 27 * p.s); g.lineTo(p.x, p.y - 34 * p.s); g.lineTo(p.x + 3 * p.s, p.y - 27 * p.s); g.fill(); }
    g.fillStyle = '#d6e1f6'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= E.w + 20; x += 20) g.lineTo(x, bank(x)); g.lineTo(E.w, H); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); for (let x = 0; x <= E.w + 20; x += 20) g.lineTo(x, bank(x) + 2); for (let x = E.w + 20; x >= 0; x -= 20) g.lineTo(x, bank(x) + 7); g.fill();
    // glowing deer grazing in the gaps between the village houses
    deerSpots = []; { const dr = U.rng(17);
      for (let k = 0; k < 80 && deerSpots.length < 3; k++) { const x = 40 + dr() * (W - 80), y = bank(x) + 2;
        if (village.some((v) => Math.abs(v.x - x) < v.w / 2 + (v.kind === 'church' ? 50 : 34)) || U.onIcon(icons, x, y - 30, 30) || deerSpots.some((d) => Math.abs(d.x - x) < 200)) continue;
        deerSpots.push({ x, y, dir: dr() < 0.5 ? -1 : 1, ph: dr() * 6, s: 0.75 + dr() * 0.3 }); } }
    for (const v of village) {
      if (v.kind === 'church') church(g, v);
      else if (v.kind === 'igloo') { const R = 20; g.fillStyle = 'rgba(40,60,110,.35)'; U.ellipse(g, v.x + 5, v.y + 1, R + 4, 4); g.fill(); g.fillStyle = '#e8f0fc'; g.beginPath(); g.arc(v.x, v.y, R, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(120,150,200,.5)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(v.x, v.y, R, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(v.x - R + 2, v.y - k * 5); g.lineTo(v.x + R - 2, v.y - k * 5); g.stroke(); } g.fillStyle = '#d6e1f6'; g.beginPath(); g.arc(v.x + R * 0.7, v.y, 9, Math.PI, 0); g.fill(); g.fillStyle = '#ffb04a'; g.beginPath(); g.arc(v.x + R * 0.7, v.y, 5.5, Math.PI, 0); g.fill(); v.cx = null; }
      else house(g, v);
    }
    // depth: what is drawn in front of each mountain (nearer mountains, foothills, the village bank). Anything that
    // moves on a mountain is clipped by these, so a penguin sliding down a far mountain passes BEHIND the near ones.
    for (const p of peaks) if (!p.inner) p.occ = occOf(p);
    // yeti lookouts: points on a ridge with sky (or a farther mountain) behind, clear of icons, where it can rise up
    yetiSpots = []; for (const q of peaks) { if (q.inner) continue; const P = q.pts, yr = U.rng(q.seed + 41);
      for (let x = P[1][0] + 30; x < P[P.length - 2][0] - 30; x += 34) { const y = U.ridgeY(P, x); if (y == null || x < 90 || x > W - 90 || y - 190 < (E.safeTop || 0) + 8 || y > H * 0.82) continue;
        const ya = U.ridgeY(P, x - 40), yb = U.ridgeY(P, x + 40); if (ya == null || yb == null || Math.abs(ya - yb) > 60) continue;
        if (hiddenBy(q.occ, x, y - 6) || hiddenBy(q.occ, x - 40, y - 100) || hiddenBy(q.occ, x + 40, y - 100) || U.onIcon(icons, x, y - 90, 70) || U.onIcon(icons, x, y - 20, 50)) continue;
        if (yetiSpots.some((s) => Math.abs(s.x - x) < 260)) continue; if (cables.some((c) => c.tops.some(([cx, cy]) => Math.hypot(cx - x, cy - (y - 80)) < 120))) continue;
        if (yr() < 0.6) yetiSpots.push({ x, y, q, dir: x < (P[0][0] + P[P.length - 1][0]) / 2 ? -1 : 1, occ: [q.pts].concat(q.occ) }); } }
  }
  const occOf = (p) => peaks.filter((q) => !q.inner && q.order > p.order).map((q) => q.pts).concat(plats.map((q) => q.pts), bankPts.length ? [bankPts] : []);
  const hiddenBy = (polys, x, y) => polys.some((P) => inPoly(P, x, y));
  function clipOut(g, polys) { for (const P of polys) { g.beginPath(); g.rect(-60, -60, E.w + 120, E.h + 120); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip('evenodd'); } }
  const terrain = U.terrain(E, build);

  // a slope path from a summit down one side of its mountain
  function slopePath(p, side) { const pts = p.pts, n = pts.length, mid = 7; return side < 0 ? pts.slice(0, mid + 1).reverse() : pts.slice(mid, n); }
  function along(path, u) { let tot = 0; const seg = []; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); tot += d; } let d = u * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const f = d / (seg[i] || 1), a = path[i], b = path[i + 1]; return { x: U.lerp(a[0], b[0], f), y: U.lerp(a[1], b[1], f), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } d -= seg[i]; } const l = path[path.length - 1]; return { x: l[0], y: l[1], a: 0 }; }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); const W = E.w, H = E.h, t = E.time, m = E.mouse; quipCool -= dt;
    for (const f of flakes) { f.y += f.v * dt; f.x += (Math.sin(t * 0.7 + f.ph) * 8 + 5) * dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } if (f.x > W + 4) f.x = -4; }
    for (const f of near) { f.y += f.v * dt; f.x += (Math.sin(t * 0.9 + f.ph) * 16 + 12) * dt; if (m.power > 0.3) { const d = U.dist(f.x, f.y, m.x, m.y); if (d < 170 && d > 1) { const k = (1 - d / 170) * 220 * dt; f.x += ((f.y - m.y) / d) * k + ((f.x - m.x) / d) * k * 0.4; f.y -= ((f.x - m.x) / d) * k; } } if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; } if (f.x > W + 6) f.x = -6; }
    for (const c of cables) { c.u += c.dir * dt * 0.035; if (c.u > 1 || c.u < 0) { c.dir *= -1; c.u = U.clamp(c.u, 0, 1); } }
    // penguins (and the odd skier) slide down the slopes
    slideT -= dt; const real = peaks.filter((q) => !q.inner); if (slideT < 0 && real.length) { slideT = U.rand(3, 7); const p = U.pick(real), side = Math.random() < 0.5 ? -1 : 1, path = slopePath(p, side), occ = p.occ || []; if (path.slice(0, Math.max(2, Math.ceil(path.length * 0.45))).every(([x, y]) => !hiddenBy(occ, x, y - 6))) sliders.push({ p, path, u: 0, sp: U.rand(0.06, 0.1), kind: Math.random() < 0.75 ? 'peng' : 'ski', dir: side, said: false }); }
    for (let i = sliders.length - 1; i >= 0; i--) { const s = sliders[i]; s.u += s.sp * dt; if (!s.said && s.u > 0.3 && quipCool < 0 && Math.random() < 0.2) { const q = along(s.path, s.u); E.say(q.x, q.y - 20, s.kind === 'peng' ? U.pick(['wrong pole. still committed.', 'penguins do not do brakes', 'belly: 1, friction: 0', 'tell Antarctica I made it']) : U.pick(['this is a black run? it said nap time', 'my knees filed a complaint', 'I have insurance. I think.']), 2); quipCool = 7; s.said = true; } if (s.u >= 1) sliders.splice(i, 1); }
    for (const v of village.concat(hillHouses)) if (v.cx != null && Math.random() < dt * 1.2) smoke.push({ x: v.cx, y: v.cy, t: 0 });
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.x += 6 * dt; s.y -= 10 * dt; if (s.t > 3) smoke.splice(i, 1); }
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.t += dt; const p = Math.min(1, b.t / 0.5); if (p >= 1) { for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, v = U.rand(30, 150); poofs.push({ x: b.x1, y: b.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0 }); } balls.splice(i, 1); } }
    for (let i = poofs.length - 1; i >= 0; i--) { const p = poofs[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; if (p.t > 0.8) poofs.splice(i, 1); }
    if (sleigh.wait > 0) sleigh.wait -= dt; else { sleigh.x += sleigh.dir * 150 * dt; if (quipCool < 0 && sleigh.x > W * 0.35 && sleigh.x < W * 0.65) { E.say(sleigh.x, sleigh.y - 20, U.pick(['naughty list: "New folder (7)"', 'Rudolph, the GPS said LEFT', 'checking which icons were nice', 'delivering updates. you will not like them.']), 3); quipCool = 9; } if (sleigh.x > W + 400 || sleigh.x < -400) { sleigh.dir = Math.random() < 0.5 ? 1 : -1; sleigh.x = sleigh.dir > 0 ? -380 : W + 380; sleigh.y = U.rand(H * 0.06, H * 0.3); sleigh.wait = U.rand(45, 90); } }
    // the yeti peeks out from behind a mountain, waves, and ducks back
    yetiT -= dt; if (yetiT < 0 && !yeti && yetiSpots.length) { yetiT = U.rand(35, 70); yeti = { ...U.pick(yetiSpots), t: 0, dur: 11, said: false }; for (let k = 0; k < 26; k++) poofs.push({ x: yeti.x + U.rand(-50, 50), y: yeti.y - 4, vx: U.rand(-60, 60), vy: U.rand(-150, -40), t: 0 }); }
    if (yeti) { yeti.t += dt; if (!yeti.said && yeti.t > 2 && quipCool < 0) { yeti.said = true; quipCool = 8; E.say(yeti.x + yeti.dir * 30, yeti.y - 215, U.pick(['you saw nothing. I am a snowdrift.', 'blurry photos only, please', 'hi! I am very real and very cold', 'just counting your icons. 36. nice.', 'no, I will not be in your documentary']), 3); } if (yeti.t > yeti.dur) yeti = null; }
    // skiers carving down the piste
    pisteT -= dt; if (piste && pisteT < 0) { pisteT = U.rand(4, 9); pisteSkiers.push({ u: 0, sp: U.rand(0.05, 0.08), col: U.pick(['#e63946', '#2f6fb5', '#2a9d8f', '#f4a261', '#8e44ad']), said: false }); }
    for (let i = pisteSkiers.length - 1; i >= 0; i--) { const s = pisteSkiers[i]; s.u += s.sp * dt; if (!s.said && s.u > 0.4 && quipCool < 0 && Math.random() < 0.15) { s.said = true; quipCool = 8; const q = along(piste, s.u); E.say(q.x, q.y - 26, U.pick(['left, right, left, ... which way is left?', 'I paid 90 euros for this lift pass', 'apres-ski is the real sport', 'I took the lessons. I skipped the stopping one.']), 2.6); } if (s.u >= 1 || !piste) pisteSkiers.splice(i, 1); }
    // fireworks from the village now and then
    fwT -= dt; if (fwT < 0 && village.length) { fwT = U.rand(20, 45); const v = U.pick(village); for (let k = 0; k < 1 + ((Math.random() * 3) | 0); k++) fireworks.push({ x: v.x + U.rand(-30, 30), y: v.y - 20, vx: U.rand(-25, 25), vy: -U.rand(300, 420), t: -k * 0.5, boom: null, col: U.pick(['255,90,90', '255,210,90', '120,220,255', '190,130,255', '140,255,170']) }); }
    for (let i = fireworks.length - 1; i >= 0; i--) { const f = fireworks[i]; f.t += dt; if (f.t < 0) continue;
      if (!f.boom) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; if (f.vy > -40) { f.boom = Array.from({ length: 36 }, (_, k) => { const a = k / 36 * TAU + Math.random() * 0.1, v = U.rand(70, 120); return { x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; }); f.bt = 0; } }
      else { f.bt += dt; for (const p of f.boom) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.2; p.vy = p.vy * (1 - dt * 1.2) + 40 * dt; } if (f.bt > 2) fireworks.splice(i, 1); } }
    // shooting stars
    starT -= dt; if (starT < 0) { starT = U.rand(6, 14); const x = U.rand(W * 0.1, W * 0.9), y = U.rand(H * 0.02, H * 0.25); stars.push({ x, y, vx: U.rand(-1, 1) < 0 ? -U.rand(500, 700) : U.rand(500, 700), vy: U.rand(150, 260), t: 0 }); }
    for (let i = stars.length - 1; i >= 0; i--) { const s = stars[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > 0.9) stars.splice(i, 1); }
  }

  // the yeti: a big shaggy snow-white fellow who rises up from behind a ridge, waves, grins and sinks back down.
  // The ridge (and everything in front of that mountain) is clipped over him, so only the part above the ridge shows.
  function drawYeti(g) {
    const yt = yeti, out = U.smooth(U.clamp(Math.min(yt.t / 1.8, (yt.dur - yt.t) / 1.4), 0, 1)), d = yt.dir, t = E.time;
    const wave = Math.sin(yt.t * 6) * 0.45, breathe = Math.sin(t * 2) * 1.5, look = Math.sin(yt.t * 0.9) * 2;
    g.save(); g.translate(yt.x, yt.y + 52 + (1 - out) * 190); g.scale(d, 1);
    const fur = (cx, cy, rx, ry, n, jag, rot = 0) => { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = rot + i / (n * 2) * U.TAU, k = i % 2 ? 1 : 1 - jag; i ? g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k) : g.moveTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); };
    // far arm (resting), body, belly
    g.fillStyle = '#c9d4ea'; fur(-40, -70, 16, 46, 9, 0.16, 0.3); g.fill();
    g.fillStyle = '#eef3fb'; g.strokeStyle = '#9fb0d2'; g.lineWidth = 2.5; fur(0, -78 - breathe, 56, 84, 16, 0.12); g.fill(); g.stroke();
    g.fillStyle = 'rgba(160,180,220,.35)'; fur(-18, -66, 30, 70, 10, 0.15); g.fill();
    g.strokeStyle = 'rgba(150,170,210,.7)'; g.lineWidth = 1.5; for (const [x, y] of [[10, -60], [24, -40], [-4, -36], [18, -86], [30, -66]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + 6, x + 1, y + 12); g.stroke(); }
    // waving arm with a blue-grey hand
    g.save(); g.translate(36, -104 - breathe); g.rotate(-2.3 + wave);
    g.fillStyle = '#eef3fb'; g.strokeStyle = '#9fb0d2'; g.lineWidth = 2; fur(0, 30, 15, 36, 8, 0.18); g.fill(); g.stroke();
    g.fillStyle = '#8ea4cf'; U.ellipse(g, 0, 66, 11, 9); g.fill(); for (const fx of [-7, 0, 7]) { U.ellipse(g, fx, 75, 3.4, 6); g.fill(); } g.restore();
    // head: shaggy crown, horns, a blue-grey face
    const hy = -150 - breathe;
    g.fillStyle = '#d8cdb4'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, hy - 22); g.quadraticCurveTo(s * 34, hy - 34, s * 30, hy - 50); g.quadraticCurveTo(s * 25, hy - 36, s * 10, hy - 30); g.closePath(); g.fill(); }
    g.fillStyle = '#eef3fb'; g.strokeStyle = '#9fb0d2'; g.lineWidth = 2; fur(0, hy, 38, 34, 12, 0.16, 0.2); g.fill(); g.stroke();
    g.fillStyle = '#8ea4cf'; g.beginPath(); g.ellipse(6, hy + 8, 25, 21, 0, 0, U.TAU); g.fill();
    g.fillStyle = '#eef3fb'; fur(4, hy - 12, 30, 9, 9, 0.35); g.fill(); // shaggy brow
    const blink = Math.sin(t * 1.3 + yt.x) > 0.97;
    for (const ex of [-4, 16]) { if (blink) { g.strokeStyle = '#2a3150'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex - 5, hy + 1); g.lineTo(ex + 5, hy + 1); g.stroke(); continue; } g.fillStyle = '#fff'; U.ellipse(g, ex, hy + 1, 6, 7); g.fill(); g.fillStyle = '#1f2440'; U.circle(g, ex + 1.5 + look, hy + 2, 3.4); g.fill(); g.fillStyle = '#fff'; U.circle(g, ex + 2.5 + look, hy, 1.1); g.fill(); }
    g.fillStyle = '#5a6a96'; U.ellipse(g, 8, hy + 10, 5, 3.4); g.fill();
    g.fillStyle = '#3a2440'; g.beginPath(); g.moveTo(-8, hy + 15); g.quadraticCurveTo(8, hy + 32 + out * 4, 26, hy + 14); g.quadraticCurveTo(8, hy + 22, -8, hy + 15); g.fill();
    g.fillStyle = '#ff8fa8'; U.ellipse(g, 10, hy + 23, 7, 3); g.fill();
    g.fillStyle = '#fff'; for (const fx of [-2, 20]) { g.beginPath(); g.moveTo(fx - 3, hy + 16); g.lineTo(fx + 3, hy + 16); g.lineTo(fx, hy + 23); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(255,140,170,.35)'; U.circle(g, -14, hy + 12, 5); g.fill(); U.circle(g, 28, hy + 12, 5); g.fill();
    g.restore();
  }
  function drawDeer(g, d, t) {
    const bob = Math.max(0, Math.sin(t * 0.5 + d.ph)), head = bob > 0.6 ? 8 : 0; // grazes, then looks up
    g.save(); g.translate(d.x, d.y); g.scale(d.dir * d.s, d.s);
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -18, 46, 'rgba(255,215,130,A)', 0.35); g.restore();
    g.fillStyle = '#ffe7a8'; g.strokeStyle = '#ffe7a8'; g.lineWidth = 2.2; g.lineCap = 'round';
    U.ellipse(g, 0, -20, 15, 7); g.fill();
    for (const [x0, x1] of [[-10, -12], [-6, -4], [8, 6], [12, 14]]) { g.beginPath(); g.moveTo(x0, -16); g.lineTo(x1, 0); g.stroke(); }
    g.beginPath(); g.moveTo(11, -24); g.lineTo(18, -34 + head * 2.4); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(10, -22); g.lineTo(17, -32 + head * 2.4); g.stroke();
    const hx = 20, hy = -36 + head * 2.6; U.ellipse(g, hx, hy, 6, 3.6, head ? 0.7 : 0.2); g.fill();
    g.lineWidth = 1.3; g.beginPath(); g.moveTo(hx - 2, hy - 3); g.lineTo(hx - 6, hy - 12); g.lineTo(hx - 10, hy - 14); g.moveTo(hx - 5, hy - 9); g.lineTo(hx - 1, hy - 14); g.moveTo(hx, hy - 3); g.lineTo(hx + 1, hy - 12); g.lineTo(hx + 5, hy - 15); g.stroke();
    g.fillStyle = '#fff'; U.ellipse(g, -15, -22, 3, 2.4); g.fill();
    g.restore();
  }

  function drawSlider(g, s, t, occ) {
    const q = along(s.path, s.u); g.save(); g.translate(q.x, q.y - 5); g.rotate(q.a + (s.dir < 0 ? Math.PI : 0)); g.scale(s.dir < 0 ? -1 : 1, 1); if (s.dir < 0) g.rotate(0);
    if (s.kind === 'peng') { g.fillStyle = '#1b2433'; U.ellipse(g, 0, -4, 13, 6); g.fill(); g.fillStyle = '#f4f8ff'; U.ellipse(g, 0, -1.5, 10, 3.5); g.fill(); g.fillStyle = '#1b2433'; U.circle(g, 12, -6, 5); g.fill(); g.fillStyle = '#ff9f1c'; g.beginPath(); g.moveTo(16, -7); g.lineTo(21, -5.5); g.lineTo(16, -4.5); g.fill(); g.fillStyle = '#fff'; U.circle(g, 13.5, -7.5, 1.3); g.fill(); g.fillStyle = '#000'; U.circle(g, 14, -7.5, 0.7); g.fill(); g.fillStyle = '#ff9f1c'; U.ellipse(g, -13, -3, 3, 1.6); g.fill(); }
    else { g.strokeStyle = '#e63946'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(14, 0); g.stroke(); g.fillStyle = '#2f6fb5'; g.fillRect(-4, -16, 8, 12); g.fillStyle = '#f1c7a5'; U.circle(g, 0, -20, 4); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(0, -21, 4.4, Math.PI, 0); g.fill(); g.strokeStyle = '#444'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -10); g.lineTo(-14, 0); g.moveTo(6, -10); g.lineTo(-2, 0); g.stroke(); }
    g.restore();
    if (Math.random() < 0.5 && !(occ && hiddenBy(occ, q.x, q.y - 4))) poofs.push({ x: q.x - Math.cos(q.a) * 10, y: q.y - 4, vx: U.rand(-20, 20), vy: U.rand(-30, -5), t: 0.3 });
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    g.drawImage(bg, 0, 0, W, H);
    // aurora
    g.save(); g.globalCompositeOperation = 'lighter'; const al = 0.42 + Math.sin(t * 0.23) * 0.12, ox = (t * 10) % 1400;
    g.globalAlpha = al; for (let x = -ox; x < W; x += 1400) g.drawImage(aur, x, 0, 1400, H * 0.55);
    g.globalAlpha = al * 0.5; const ox2 = (t * 4) % 1400; for (let x = -ox2 - 500; x < W; x += 1400) g.drawImage(aur, x, H * 0.05, 1400, H * 0.45); g.restore();
    // shooting stars
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const s of stars) { const a = Math.sin(s.t / 0.9 * Math.PI), len = 0.12; g.strokeStyle = `rgba(230,240,255,${0.8 * a})`; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * len, s.y - s.vy * len); g.stroke(); U.glow(g, s.x, s.y, 8, 'rgba(220,235,255,A)', a); } g.restore();

    // sleigh in the sky
    if (sleigh.wait <= 0) { g.save(); g.translate(sleigh.x, sleigh.y + Math.sin(t * 2) * 6); g.scale(sleigh.dir, 1); g.fillStyle = '#0d1530'; for (let i = 0; i < 4; i++) { const x = 40 + i * 30, b = Math.sin(t * 8 + i) * 3; U.ellipse(g, x, b, 11, 5); g.fill(); U.circle(g, x + 11, b - 4, 4); g.fill(); g.strokeStyle = '#0d1530'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 6, b + 3); g.lineTo(x + 2, b + 10); g.moveTo(x - 5, b + 3); g.lineTo(x - 8, b + 10); g.moveTo(x + 13, b - 7); g.lineTo(x + 16, b - 13); g.stroke(); if (i === 3) { g.fillStyle = '#ff3b3b'; U.circle(g, x + 15, b - 4, 2); g.fill(); g.fillStyle = '#0d1530'; } }
      g.beginPath(); g.moveTo(-30, -10); g.lineTo(14, -10); g.lineTo(14, 8); g.lineTo(-24, 8); g.quadraticCurveTo(-36, 8, -34, -2); g.fill(); g.strokeStyle = '#0d1530'; g.beginPath(); g.moveTo(-34, 12); g.lineTo(18, 12); g.stroke(); g.fillStyle = '#0d1530'; U.circle(g, -10, -14, 7); g.fill(); g.restore(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // gondolas
    for (const c of cables) {
      const T = c.tops, span = (i, u) => { const [ax, ay] = T[i], [bx, by] = T[i + 1], sag = 6 + Math.hypot(bx - ax, by - ay) * 0.03, iu = 1 - u; return [iu * iu * ax + 2 * iu * u * (ax + bx) / 2 + u * u * bx, iu * iu * ay + 2 * iu * u * ((ay + by) / 2 + sag * 2) + u * u * by]; };
      const wire = (dy) => { g.beginPath(); g.moveTo(T[0][0], T[0][1] + dy); for (let i = 0; i < T.length - 1; i++) { const [ax, ay] = T[i], [bx, by] = T[i + 1], sag = 6 + Math.hypot(bx - ax, by - ay) * 0.03; g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag * 2 + dy, bx, by + dy); } };
      g.strokeStyle = 'rgba(8,12,28,.9)'; g.lineWidth = 2.5; wire(0); g.stroke(); g.strokeStyle = 'rgba(200,215,245,.6)'; g.lineWidth = 1; wire(0); g.stroke(); g.strokeStyle = 'rgba(8,12,28,.55)'; g.lineWidth = 1.2; wire(4); g.stroke();
      const f = c.u * (T.length - 1), i = Math.min(T.length - 2, Math.floor(f)), [x, y] = span(i, f - i);
      g.strokeStyle = '#222'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 10); g.stroke(); g.fillStyle = '#c0392b'; g.beginPath(); g.roundRect(x - 10, y + 10, 20, 16, 4); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(x - 7, y + 13, 5, 6); g.fillRect(x + 2, y + 13, 5, 6); g.fillStyle = '#e4ecfb'; g.fillRect(x - 10, y + 9, 20, 2);
    }
    if (yeti) { g.save(); clipOut(g, yeti.occ); drawYeti(g); g.restore(); }
    for (const s of sliders) { const occ = s.p.occ || []; g.save(); clipOut(g, occ); drawSlider(g, s, t, occ); g.restore(); }
    if (piste) { const occ = (pistePeak && pistePeak.occ) || []; for (const s of pisteSkiers) { const q = along(piste, s.u); g.save(); clipOut(g, occ); drawSlider(g, { path: piste, u: s.u, kind: 'ski', dir: Math.cos(q.a) < 0 ? -1 : 1 }, t, occ); g.restore(); } }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const l of lanterns) U.glow(g, l.x, l.y, 22 + Math.sin(t * 5 + l.x) * 2, l.magic ? 'rgba(120,220,255,A)' : 'rgba(255,200,110,A)', 0.75); for (const q of magic) { if (q.kind === 'light') U.glow(g, q.x, q.y, 6, ['rgba(120,220,255,A)', 'rgba(200,160,255,A)', 'rgba(255,240,180,A)'][Math.floor(q.ph * 3) % 3], 0.5 + 0.5 * Math.sin(t * 2 + q.ph)); else if (q.kind === 'crystal') U.glow(g, q.x, q.y, 26, 'rgba(120,230,255,A)', 0.35 + 0.25 * Math.sin(t * 1.4 + q.ph)); else for (let k = 0; k < 5; k++) { const a = t * 0.4 + k * 1.26 + q.ph, x = q.x + Math.cos(a) * q.R, y = q.y + Math.sin(a * 1.3) * 24 + Math.sin(t * 2 + k) * 6; U.glow(g, x, y, 10, 'rgba(170,230,255,A)', 0.55); U.glow(g, x, y, 3, 'rgba(255,255,255,A)', 0.9); } } g.restore();
    for (const d of deerSpots) drawDeer(g, d, t);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const f of fireworks) { if (f.t < 0) continue; if (!f.boom) { g.fillStyle = `rgba(${f.col},.9)`; g.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); U.glow(g, f.x, f.y, 8, 'rgba(255,220,160,A)', 0.6); } else { const a = U.clamp(1 - f.bt / 2, 0, 1); g.fillStyle = `rgba(${f.col},${a})`; for (const p of f.boom) g.fillRect(p.x - 1.4, p.y - 1.4, 2.8, 2.8); if (f.bt < 0.3) U.glow(g, f.boom[0].x, f.boom[0].y, 60, `rgba(${f.col},A)`, 0.5 * (1 - f.bt / 0.3)); } } g.restore();
    for (const s of smoke) { g.fillStyle = `rgba(210,220,245,${0.4 * (1 - s.t / 3)})`; U.circle(g, s.x, s.y, 3 + s.t * 5); g.fill(); }
    // warm village glow
    g.save(); g.globalCompositeOperation = 'lighter'; for (const v of village.concat(hillHouses)) U.glow(g, v.x, v.y - v.h * 0.6, 30, 'rgba(255,170,80,A)', 0.25 + Math.sin(t * 3 + v.x) * 0.04); g.restore();
    for (const b of balls) { const p = Math.min(1, b.t / 0.5), x = U.lerp(b.x0, b.x1, p), y = U.lerp(b.y0, b.y1, p) - Math.sin(p * Math.PI) * 60; g.fillStyle = '#fff'; U.circle(g, x, y, 6); g.fill(); }
    g.fillStyle = '#fff'; for (const p of poofs) { g.globalAlpha = Math.max(0, 1 - p.t / 0.8); U.circle(g, p.x, p.y, 2.2); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.8)'; for (const f of flakes) g.fillRect(f.x, f.y, f.s, f.s);
    g.fillStyle = 'rgba(255,255,255,.6)'; for (const f of near) { U.circle(g, f.x, f.y, f.s); g.fill(); }
    if (m.power > 0.05) { g.strokeStyle = `rgba(230,240,255,${0.5 * m.power})`; g.lineWidth = 2; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(m.x, m.y, 8 + k * 7, t * 3 + k * 2, t * 3 + k * 2 + 2.6); g.stroke(); } }
  }
  function click(x, y) { balls.push({ x0: x < E.w / 2 ? -10 : E.w + 10, y0: y + 120, x1: x, y1: y, t: 0 }); E.say(x, y, U.pick(['snowball diplomacy', 'nobody saw that. nobody.', 'that one had a rock in it. kidding.', 'winter is coming. it just arrived.']), 1.6); }
  return { dbg: () => ({ peaks, cables, sliders, piste, summon(k) { if (k === 'yeti') yetiT = 0; if (k === 'fw') fwT = 0; } }), update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

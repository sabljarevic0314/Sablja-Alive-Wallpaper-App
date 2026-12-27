// Mushroom Forest species: twenty mushrooms that differ in silhouette, underside, stem and ornament (not just colour).
// Each species is a normalised outline (x -1..1, y 0 top..1 bottom) plus painters. MushCaps.plan() fits every icon group with
// the species whose shape suits it best and uses each species once before any comes back (then in another palette).
// The backdrop's far giants, the babies at the stem feet and the floor's tiny mushrooms use the same species.
// Light comes from the upper left. Everything here is painted once into cached layers.
'use strict';
const MushCaps = (() => {
  const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mirror = (half) => [...half.map((p) => [-p[0], p[1], p[2]]), ...half.slice(0, -1).reverse()]; // half = rim -> tip (x >= 0), tip last
  // smooth curve through points; a third element 1 marks a sharp corner
  function smooth(p, n = 7) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const b = p[i], c = p[i + 1], a = b[2] || i === 0 ? b : p[i - 1], d = c[2] || i + 2 >= p.length ? c : p[i + 2];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
    }
    out.push(p[p.length - 1].slice(0, 2)); return out;
  }
  const trace = (g, pts) => { pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const fillPts = (g, c, pts) => { g.fillStyle = c; g.beginPath(); trace(g, pts); g.fill(); };
  const oval = (g, c, x, y, rx, ry, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU); g.fill(); };
  const curve = (g, c, w, a, b, d) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], d[0], d[1]); g.stroke(); };
  const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
  const inside = (g, S, fn) => { g.save(); g.beginPath(); trace(g, S.poly); g.clip(); fn(); g.restore(); };
  // everything of the cap that lies outside a shifted copy of its own outline: a crisp crescent of shade or light
  function crescent(g, S, c, dx, dy) {
    const m = S.w + S.h; g.fillStyle = c; g.beginPath();
    g.moveTo(S.cx - m, S.T - m); g.lineTo(S.cx + m, S.T - m); g.lineTo(S.cx + m, S.B + m); g.lineTo(S.cx - m, S.B + m); g.closePath();
    let area = 0; for (let i = 0, p = S.poly, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    trace(g, (area > 0 ? S.poly.slice().reverse() : S.poly).map(([x, y]) => [x + dx, y + dy])); g.fill();
  }
  const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  // body colour: one hue runs into another from crown to rim, a warm light upper left, a coloured shade on the right
  // and light bounced back from the glowing forest along the far edge
  function form(g, S, o = {}) {
    const P = S.P, { q } = S, gr = g.createLinearGradient(S.cx - S.a * 0.25, S.T, S.cx + S.a * 0.2, S.B);
    gr.addColorStop(0, P.top); gr.addColorStop(0.46, P.mid); gr.addColorStop(1, o.end || P.rim);
    g.fillStyle = gr; g.beginPath(); trace(g, S.poly); g.fill();
    inside(g, S, () => {
      const m = S.w + S.h, box = () => g.fillRect(S.cx - m, S.T - 40 * q, m * 2, S.h + 80 * q), sd = g.createLinearGradient(S.cx - S.a * 0.1, S.T, S.cx + S.a * 1.02, S.T + S.h * 0.3);
      sd.addColorStop(0, rgba(P.dark, 0)); sd.addColorStop(1, rgba(P.dark, 0.62)); g.fillStyle = sd; box();
      const R = Math.min(Math.max(S.a, S.h * 0.5) * 0.95, S.a * 1.3), hx = S.cx - S.a * 0.42, hy = S.T + Math.min(S.h * 0.24, S.a * 0.6), hl = g.createRadialGradient(hx, hy, 2, hx, hy, R); hl.addColorStop(0, rgba(P.hi, 0.72)); hl.addColorStop(0.45, rgba(P.hi, 0.24)); hl.addColorStop(1, rgba(P.hi, 0)); g.fillStyle = hl; box();
      const dn = S.sp.blend ? 0 : 1; crescent(g, S, rgba(P.dark, 0.3), -Math.min(40 * q, S.a * 0.18), -Math.min(18 * q, S.h * 0.07) * dn);
      crescent(g, S, rgba(P.cool, 0.55), -5 * q, -2.5 * q * dn); crescent(g, S, rgba(P.cool, 0.16), -15 * q, -6 * q * dn);
    });
  }
  const rimLight = (g, S, c = 'rgba(255,246,225,.5)', k = 4) => inside(g, S, () => crescent(g, S, c, k * S.q, k * 0.9 * S.q));

  // ------------------------------------------------------------ undersides and stems
  function gills(g, S, o = {}) {
    const { P, q } = S, l = S.lo[0], r = S.lo[1], c = (l + r) / 2, hw = (r - l) / 2, ry = o.ry || clamp(hw * 0.15, 6 * q, 34 * q), y = S.B - 1;
    const gg = g.createRadialGradient(c, y, 1, c, y, hw); gg.addColorStop(0, P.rim); gg.addColorStop(0.4, P.gill); gg.addColorStop(1, P.gill); oval(g, gg, c, y, hw, ry); g.save(); g.beginPath(); g.ellipse(c, y, hw, ry, 0, 0, TAU); g.clip();
    const n = Math.round(clamp(hw / (4.6 * q), 12, 90)); g.strokeStyle = P.gillLine || 'rgba(70,40,70,.4)'; g.lineWidth = 1.1 * q;
    for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, x = c - Math.cos(a) * hw; g.beginPath(); g.moveTo(x, y + Math.sin(a) * ry); g.lineTo(lerp(c, x, 0.16), y - ry * 0.1); g.stroke(); }
    const gr = g.createLinearGradient(0, y - ry * 0.2, 0, y + ry); gr.addColorStop(0, 'rgba(30,10,40,.6)'); gr.addColorStop(1, 'rgba(30,10,40,0)'); g.fillStyle = gr; g.fillRect(l, y - ry, hw * 2, ry * 2); g.restore();
    g.strokeStyle = 'rgba(255,246,225,.45)'; g.lineWidth = 1.4 * q; g.beginPath(); g.ellipse(c, y, hw, ry, 0, 0.1, Math.PI - 0.1); g.stroke();
  }
  // strip of the stem between two edge fractions (-1 left edge .. 1 right edge)
  function strip(g, c, S, wf, f0, f1, t0 = 0, t1 = 1) {
    const L = [], R = []; for (let i = 0; i <= 26; i++) { const t = lerp(t0, t1, i / 26), p = S.at(t), w = S.sw / 2 * wf(t, (1 - t) * S.len / S.sw, t * S.len / S.sw); L.push([p[0] + w * f0, p[1]]); R.unshift([p[0] + w * f1, p[1]]); }
    fillPts(g, c, [...L, ...R]);
  }
  const hwAt = (S, wf, t) => S.sw / 2 * wf(t, (1 - t) * S.len / S.sw, t * S.len / S.sw);
  function stem(g, S, wf, o = {}) {
    if (S.len < 6) return; const [lit, mid, dk] = S.P.stem;
    strip(g, mid, S, wf, -1, 1); strip(g, lit, S, wf, -0.94, -0.3); strip(g, rgba(lit, 0.45), S, wf, -0.3, -0.05); strip(g, rgba(dk, 0.5), S, wf, 0.12, 0.4); strip(g, dk, S, wf, 0.38, 1); strip(g, rgba(S.P.cool, 0.5), S, wf, 0.86, 1);
    const tint = g.createLinearGradient(0, S.stemTop, 0, S.gy); tint.addColorStop(0, rgba(S.P.mid, 0.5)); tint.addColorStop(0.45, rgba(S.P.mid, 0.06)); tint.addColorStop(0.72, 'rgba(60,140,110,0)'); tint.addColorStop(1, 'rgba(40,120,96,.42)'); strip(g, tint, S, wf, -1, 1); if (S.sp.blend) { const c = S.sp.shell ? S.P.rim : S.P.stem[1], j = g.createLinearGradient(0, S.stemTop, 0, S.stemTop + 110 * S.q); j.addColorStop(0, c); j.addColorStop(0.12, rgba(c, 0.9)); j.addColorStop(1, rgba(c, 0)); strip(g, j, S, wf, -1, 1); }
    if (!o.noShadow) { // the cap's shadow on the top of the stem
      const y = S.stemTop, d = Math.min(S.len, 60 * S.q), gr = g.createLinearGradient(0, y, 0, y + d); gr.addColorStop(0, 'rgba(22,8,40,.62)'); gr.addColorStop(1, 'rgba(22,8,40,0)');
      g.save(); g.beginPath(); g.rect(S.cx - S.w, y, S.w * 2, d); g.clip(); strip(g, gr, S, wf, -1, 1, 0, Math.min(1, (d + 4) / S.len)); g.restore();
    }
  }
  const fibres = (g, S, wf, c, n) => { for (let i = 0; i < n; i++) { const f = -0.8 + 1.6 * (i + 0.5) / n, pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, p = S.at(t); pts.push([p[0] + hwAt(S, wf, t) * f, p[1]]); } line(g, c, 1.3 * S.q, pts); } };
  // a hanging skirt round the stem, d px below the cap
  function ring(g, S, wf, d, o = {}) {
    if (S.len < d + 50 * S.q) return; const t = d / S.len, p = S.at(t), hw = hwAt(S, wf, t) * (o.w || 1.55), dr = (o.drop || 22) * S.q, n = o.n || 7, P = S.P, pts = [];
    oval(g, 'rgba(22,8,40,.3)', p[0] + 2 * S.q, p[1] + dr * 0.95, hw * 0.75, dr * 0.35);
    pts.push([p[0] - hw * 0.62, p[1]]); for (let i = 1; i < 6; i++) pts.push([p[0] - hw * 0.62 + hw * 1.24 * i / 6, p[1] - Math.sin(Math.PI * i / 6) * 5 * S.q]); pts.push([p[0] + hw * 0.62, p[1]]);
    for (let i = n * 2; i >= 0; i--) { const f = i / (n * 2) * 2 - 1; pts.push([p[0] + f * hw, p[1] + dr * (0.72 + (i % 2 ? 0.28 : 0) + (1 - f * f) * 0.16)]); }
    const sk = g.createLinearGradient(0, p[1], 0, p[1] + dr); sk.addColorStop(0, o.c || P.stem[0]); sk.addColorStop(1, P.stem[1]); fillPts(g, sk, pts); g.save(); g.beginPath(); trace(g, pts); g.clip();
    g.fillStyle = 'rgba(30,10,50,.2)'; g.fillRect(p[0] + hw * 0.25, p[1] - 9 * S.q, hw, dr * 2);
    for (let i = 1; i < n * 2; i += 2) { const f = i / (n * 2) * 2 - 1; curve(g, 'rgba(60,35,70,.32)', 1.2 * S.q, [p[0] + f * hw * 0.6, p[1]], [p[0] + f * hw * 0.75, p[1] + dr * 0.4], [p[0] + f * hw, p[1] + dr]); }
    g.restore();
  }
  function drip(g, c, x, y, len, w) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 1.5, y - 2); g.quadraticCurveTo(x - w * 0.5, y + len * 0.25, x - w * 0.5, y + len - w); g.arc(x, y + len - w * 0.6, w * 0.8, Math.PI * 0.85, Math.PI * 0.15, true); g.quadraticCurveTo(x + w * 0.5, y + len * 0.25, x + w * 1.5, y - 2); g.closePath(); g.fill(); }
  // rows of staggered positions over the rounded cap surface: fn(x, y, foreshortening, v, u)
  function rows(S, dy, dx, fn, v0 = 0.06, v1 = 0.96) {
    const n = Math.max(2, Math.round(S.h * (v1 - v0) / dy));
    for (let i = 0; i <= n; i++) { const v = lerp(v0, v1, i / n), e = S.ext(v), wide = (e[1] - e[0]) * S.a, m = Math.max(1, Math.round(wide * 1.3 / dx)); for (let j = 0; j <= m; j++) { const u = clamp((j + (i % 2 ? 0.5 : 0)) / m * 2 - 1, -0.99, 0.99) * 0.96, p = S.on(u, v); fn(p[0], p[1], p[2], v, u, i, j); } }
  }
  const flat = () => 1;

  // ------------------------------------------------------------ the species
  // asp = natural width / height, flex = how gladly it stretches, sw = stem width / cap width
  const SP = {
    // red toadstool: round dome, raised warts in rings, torn veil at the rim, skirt and scaly bulb
    agaric: {
      asp: 1.4, flex: 0.4, sw: 0.19, top: mirror([[1, 1], [0.985, 0.74], [0.83, 0.36], [0.47, 0.09], [0, 0]]),
      pals: [{ hi: '#ffb884', top: '#f65a40', mid: '#d42440', rim: '#961258', dark: '#4a0a38', cool: '#ff86c0', pad: '#520824', spot: '#fff4d8', tint: '#f2b48c', gill: '#ffdcc0', stem: ['#fff2d8', '#ecccb0', '#a4748c'] }, { hi: '#fff4a8', top: '#ffbc3a', mid: '#f07c22', rim: '#bc3a30', dark: '#5e1a2a', cool: '#ffd884', pad: '#541c10', spot: '#fff6d4', tint: '#f8c884', gill: '#ffe8b8', stem: ['#fff2d0', '#ecd0a0', '#a47c6c'] }],
      wf: (t, d) => 0.9 + 0.75 * Math.exp(-d * d * 1.6),
      stem(g, S) { const wf = this.wf; stem(g, S, wf); fibres(g, S, wf, 'rgba(90,60,70,.16)', 6); ring(g, S, wf, 34 * S.q, { w: 1.9, drop: 26 }); for (let i = 0; i < 4; i++) { const t = 1 - (0.25 + i * 0.3) * S.sw / S.len; if (t < 0.5) break; const p = S.at(t), hw = hwAt(S, wf, t); for (let k = -2; k <= 2; k++) oval(g, S.P.stem[0], p[0] + k * hw * 0.42, p[1] - Math.abs(k) * 2 * S.q, hw * 0.23, 4 * S.q, k * 0.15); } },
      under: (g, S) => gills(g, S), body(g, S) { form(g, S); inside(g, S, () => oval(g, 'rgba(255,214,190,.26)', S.cx - S.a * 0.4, S.T + S.h * 0.2, S.a * 0.36, S.h * 0.1, -0.35)); },
      orn(g, S) { const { q, r, P } = S; rows(S, 38 * q, 44 * q, (x, y, f, v) => { const z = (7 + r() * 7) * q * (1.12 - v * 0.35); x += (r() - 0.5) * 14 * q * f; y += (r() - 0.5) * 12 * q; if (r() < 0.12 || !S.free(x, y, z + 5)) return; const n = 6, a0 = r() * 6, pt = (k, dx, dy) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, m = z * k * (0.82 + ((i * 7 + n) % 3) * 0.14); return [x + dx + Math.cos(a) * m * (0.45 + 0.55 * f), y + dy + Math.sin(a) * m * 0.8]; }); fillPts(g, 'rgba(50,4,20,.32)', pt(1.08, 2 * q, 3 * q)); fillPts(g, P.tint, pt(1, 0, 0)); fillPts(g, P.spot, pt(0.8, -1.3 * q, -1.7 * q)); fillPts(g, '#ffffff', pt(0.4, -2.2 * q, -3 * q)); }, 0.09, 0.93); },
      front(g, S) { const { q, r } = S, [l, rr] = S.lo; for (let x = l + 7 * q; x < rr - 6 * q; x += (9 + r() * 7) * q) { const y = S.rimY(x), z = (4 + r() * 5) * q; fillPts(g, '#fff0d8', [[x - 4.5 * q, y - 2 * q], [x + 4.5 * q, y - 2 * q], [x + 2 * q, y + z], [x - 1.5 * q, y + z * 0.8]]); } }
    },
    // witch's hat: wide brim, pinched waist, tip folded over
    witch: {
      asp: 1.12, flex: 0.3, sw: 0.11, top: [[-1, 1], [-0.93, 0.93], [-0.74, 0.8], [-0.61, 0.6], [-0.5, 0.4], [-0.35, 0.21], [-0.14, 0.06], [0.1, 0], [0.33, 0.045], [0.45, 0.15], [0.47, 0.215, 1], [0.36, 0.165], [0.27, 0.17], [0.31, 0.26], [0.47, 0.42], [0.6, 0.61], [0.74, 0.8], [0.93, 0.93], [1, 1]],
      pals: [{ hi: '#dcb8ff', top: '#9c64f4', mid: '#6c36c8', rim: '#b83ab4', dark: '#2a1060', cool: '#74d4ff', pad: '#1e0a50', spot: '#ffeaa0', gill: '#f0b8ec', stem: ['#dcc8f4', '#a88cd0', '#5c4490'], glow: 'rgba(196,150,255,A)' }, { hi: '#ffc8dc', top: '#f4649c', mid: '#b82c84', rim: '#6e2ca8', dark: '#3c0e4a', cool: '#ffb478', pad: '#400a40', spot: '#fff2c0', gill: '#e0b0f8', stem: ['#f4c8dc', '#c084ac', '#6c4078'], glow: 'rgba(255,150,220,A)' }],
      wf: (t, d) => 0.8 + 0.5 * Math.exp(-d), bow: 1.6,
      stem(g, S) { stem(g, S, this.wf); fibres(g, S, this.wf, 'rgba(50,30,90,.25)', 3); for (let i = 1; i < 5; i++) { const t = i * 0.19 + 0.08; if (S.len < 160 * S.q) break; const p = S.at(t), hw = hwAt(S, this.wf, t), s = i % 2 ? 1 : -1; curve(g, S.P.stem[s > 0 ? 2 : 0], 3 * S.q, [p[0] + s * hw * 0.8, p[1]], [p[0] + s * hw * 1.9, p[1] + 2 * S.q], [p[0] + s * hw * 2, p[1] - 11 * S.q]); } },
      under: (g, S) => gills(g, S),
      body(g, S) {
        form(g, S); inside(g, S, () => {
          for (const [u, w] of [[-0.62, 5], [-0.2, 3.5], [0.3, 5], [0.68, 4]]) { const pts = [], k = []; for (let i = 0; i <= 14; i++) { const p = S.on(u * (0.4 + 0.6 * i / 14), 0.24 + 0.72 * i / 14); pts.push([p[0], p[1]]); k.unshift([p[0] + w * S.q * Math.sin(Math.PI * i / 14) * 1.8, p[1]]); } fillPts(g, 'rgba(24,8,60,.28)', [...pts, ...k]); }
          fillPts(g, 'rgba(24,8,60,.42)', [[S.X(0.27), S.Y(0.16)], [S.X(0.5), S.Y(0.2)], [S.X(0.3), S.Y(0.27)], [S.X(0.1), S.Y(0.21)]]); // under the folded tip
          const lip = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1, p = S.on(u, 0.93); lip.push([p[0], p[1] + 2 * S.q]); } line(g, 'rgba(226,200,255,.5)', 3 * S.q, lip); // rolled brim
        });
      },
      orn(g, S) { const { q, r } = S; rows(S, 34 * q, 50 * q, (x, y, f) => { x += (r() - 0.5) * 24 * q; y += (r() - 0.5) * 18 * q; const z = (2.6 + r() * 4.5) * q; if (r() < 0.25 || !S.free(x, y, z + 6)) return; fillPts(g, S.P.spot, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, m = z * (i % 2 ? 0.36 : 1.25); return [x + Math.sin(a) * m * (0.5 + 0.5 * f), y - Math.cos(a) * m]; })); if (z > 4.6 * q) S.spots.push({ x: x, y: y, sz: z * 0.9, ph: S.r() * TAU }); }, 0.12, 0.9); }
    },
    // shaggy ink cap: tall closed egg, curled scales, rim melting into ink
    inkcap: {
      asp: 0.66, flex: 0.5, sw: 0.2, top: mirror([[1, 1], [1.0, 0.8], [0.97, 0.5], [0.83, 0.22], [0.48, 0.045], [0, 0]]),
      pals: [{ hi: '#ffe4f0', top: '#cc9ce4', mid: '#8c5cc0', rim: '#3a2a90', dark: '#1c1248', cool: '#5cccff', pad: '#1e1254', spot: '#fff2e4', tint: '#e8a8cc', gill: '#1c1238', stem: ['#fdf0f6', '#dcc4de', '#8c74b0'] }, { hi: '#ecffd8', top: '#90dca4', mid: '#40a08a', rim: '#1c5080', dark: '#0c2644', cool: '#90ffc8', pad: '#0c2e42', spot: '#f8ffe0', tint: '#a0dcb0', gill: '#0e2230', stem: ['#f2fce4', '#bcdcc4', '#648c94'] }],
      wf: (t, d) => 0.82 + 0.35 * Math.exp(-d * 1.2),
      stem(g, S) { stem(g, S, this.wf); ring(g, S, this.wf, 70 * S.q, { w: 1.35, drop: 12, n: 5 }); },
      under(g, S) { gills(g, S, { ry: clamp(S.a * 0.12, 5 * S.q, 18 * S.q) }); },
      // shaggy scales: every one grows out of the skin, lifts and curls at its frayed tip. The same coat is painted twice:
      // muted under the icons, then in full colour fading in towards the edges
      coat(g, S, al) {
        const { q, P } = S, r = U.rng(S.seed + 9), dy = 24 * q, top = S.T + Math.min(S.h * 0.085, 30 * q) + 14 * q; let row = 0;
        for (let y = top; y < S.B - 26 * q; y += dy, row++) { const v = (y - S.T) / S.h, n = Math.max(3, Math.round(S.a * 1.9 * Math.abs(S.ext(v)[1]) / (31 * q)));
          for (let i = 0; i <= n; i++) { const u = ((i + (row % 2 ? 0.5 : 0)) / n * 2 - 1) * 0.99, j = r(), j2 = r(), j3 = r(); if (u > 1) continue; const [x0, y0, f] = S.on(u, v), x = x0 + (j - 0.5) * 9 * q, yy = y0 + (j2 - 0.5) * 9 * q, z = (31 + j3 * 9) * q * Math.min(1, 0.72 + v), w = (13.5 + j * 3) * q * (0.38 + 0.62 * f), k = al(x, yy + z * 0.5); if (k < 0.02) continue;
            const o = u * 8 * q + (j2 - 0.5) * 9 * q, tip = (d) => { g.beginPath(); g.moveTo(x - w * 0.8, yy); g.bezierCurveTo(x - w * 1.2, yy + z * 0.42, x - w * 0.95 + o * 0.4, yy + z * 0.8 + d, x + o * 1.5, yy + z + d); g.bezierCurveTo(x + w * 0.75 + o * 0.5, yy + z * 0.86 + d, x + w * 1.25, yy + z * 0.45, x + w * 0.8, yy); g.closePath(); };
            g.globalAlpha = k; const sh = g.createLinearGradient(0, yy + z * 0.3, 0, yy + z * 1.2); sh.addColorStop(0, rgba(P.dark, 0)); sh.addColorStop(1, rgba(P.dark, 0.5)); g.fillStyle = sh; tip(4.5 * q); g.fill();
            const c = u > 0.45 ? P.tint : P.spot, gr = g.createLinearGradient(0, yy, 0, yy + z); gr.addColorStop(0, rgba(P.top, 0)); gr.addColorStop(0.45, rgba(P.tint, 0.62)); gr.addColorStop(0.86, c); gr.addColorStop(1, u > 0.45 ? P.top : '#ffffff'); g.fillStyle = gr; tip(0); g.fill(); } }
        g.globalAlpha = 1;
      },
      body(g, S) { form(g, S); inside(g, S, () => { this.coat(g, S, (x, y) => (y < S.B - 70 * S.q && S.fade(x, y, 2, 40) > 0.9 ? 0 : 0.3)); const d = Math.min(S.h * 0.26, 90 * S.q), gr = g.createLinearGradient(0, S.B - d, 0, S.B); gr.addColorStop(0, rgba(S.P.dark, 0)); gr.addColorStop(0.6, rgba(S.P.dark, 0.8)); gr.addColorStop(1, '#0e0a24'); g.fillStyle = gr; g.fillRect(S.cx - S.w, S.B - d, S.w * 2, d + 12 * S.q); }); },
      orn(g, S) {
        const { q, P } = S; this.coat(g, S, (x, y) => S.fade(x, y, 2, 40) * clamp((S.B - 20 * q - y) / (50 * q), 0.12, 1));
        const cr = S.a * 0.56, cy = Math.min(S.h * 0.085, 30 * q), n = Math.max(4, Math.round(cr / (11 * q))); // the crown frays into long soft tongues
        const crown = (c, d) => { g.fillStyle = c; g.beginPath(); g.moveTo(S.cx - cr, S.T - 9 * q); for (let k = 0; k < n; k++) { const f0 = k / n * 2 - 1, f1 = (k + 1) / n * 2 - 1, fm = (f0 + f1) / 2, y0 = S.T + cy * (1 - f0 * f0 * 0.7), y1 = S.T + cy * (1 - f1 * f1 * 0.7), len = (15 + (k * 7 % 5) * 5) * q, tx = S.cx + fm * 1.1 * cr, ty = Math.max(y0, y1) + len + d; g.lineTo(S.cx + f0 * cr, y0 + d); g.bezierCurveTo(S.cx + f0 * cr * 1.02, y0 + len * 0.6 + d, tx - 3 * q, ty - 3 * q, tx, ty); g.bezierCurveTo(tx + 4 * q, ty - 5 * q, S.cx + f1 * cr * 1.02, y1 + len * 0.55 + d, S.cx + f1 * cr, y1 + d); } g.lineTo(S.cx + cr, S.T - 9 * q); g.closePath(); g.fill(); };
        const cg = g.createLinearGradient(S.cx - cr, S.T, S.cx + cr, S.T + cy * 2); cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, P.spot); cg.addColorStop(1, P.tint); crown(rgba(P.dark, 0.35), 5 * q); crown(cg, 0);
      },
      front(g, S) { // the hem melts: one connected edge of ink that sags into heavy drops
        const { q, r, P } = S, [l, rr] = S.lo, n = Math.max(4, Math.round((rr - l) / (38 * q))), gap = (rr - l) / n, dr = []; for (let i = 0; i < n; i++) { const x = l + gap * (i + 0.5 + (r() - 0.5) * 0.34); dr.push([x, S.rimY(x), (16 + r() * r() * 62) * q, (5.4 + r() * 4) * q]); }
        g.beginPath(); g.moveTo(l + q, S.rimY(l) - 5 * q); let x0 = l; for (const [x, y, L, w] of dr) { const xm = x + gap / 2; g.bezierCurveTo(lerp(x0, x, 0.55), y + 5 * q, x - w * 1.1, y + 3 * q, x - w * 0.72, y + L - w); g.bezierCurveTo(x - w * 1.5, y + L + w * 1.1, x + w * 1.5, y + L + w * 1.1, x + w * 0.72, y + L - w); g.bezierCurveTo(x + w * 1.1, y + 3 * q, lerp(x, xm, 0.45), y + 5 * q, Math.min(xm, rr), S.rimY(xm) + 3 * q); x0 = xm; } for (let i = 8; i >= 0; i--) { const x = lerp(l, rr, i / 8); g.lineTo(x, S.rimY(x) - 5 * q); } g.closePath();
        const gr = g.createLinearGradient(0, S.B - 9 * q, 0, S.B + 60 * q); gr.addColorStop(0, '#0e0a24'); gr.addColorStop(1, P.dark); g.fillStyle = gr; g.fill(); g.lineCap = 'round';
        for (const [x, y, L, w] of dr) { line(g, rgba(P.cool, 0.6), 1.3 * q, [[x - w * 0.35, y + L * 0.35], [x - w * 0.42, y + L - w * 0.4]]); oval(g, 'rgba(255,255,255,.8)', x - w * 0.42, y + L - w * 0.1, w * 0.2, w * 0.34, 0.3); if (L > 44 * q) { oval(g, P.dark, x, y + L + 15 * q, w * 0.7, w * 0.95); oval(g, rgba(P.cool, 0.7), x - w * 0.2, y + L + 14 * q, w * 0.18, w * 0.3); } } g.lineCap = 'butt';
      }
    },
    // morel: honeycombed cone, deep pits between pale ridges, stout lumpy foot
    morel: {
      asp: 0.84, flex: 0.38, sw: 0.36, ripple: 3.4, top: mirror([[0.6, 0.985], [0.86, 0.93], [0.99, 0.74], [0.95, 0.46], [0.73, 0.18], [0.36, 0.03], [0, 0]]), padB: 26,
      pals: [{ hi: '#ffeeb0', top: '#f4bc54', mid: '#cc7e36', rim: '#a04434', dark: '#4e1c28', cool: '#ffb868', pad: '#441a22', spot: '#4e1434', pit: '#c8503c', gill: '#c8a880', stem: ['#fff0cc', '#e8c498', '#9c6c68'] }, { hi: '#e4e4ff', top: '#9ca8f0', mid: '#5e64bc', rim: '#543a94', dark: '#22184e', cool: '#80e8ec', pad: '#1a1446', spot: '#141a4e', pit: '#2ca4b0', gill: '#a89aa0', stem: ['#f0ecff', '#c0b8e4', '#7468a4'] }],
      wf: (t, d, e) => 0.86 + 0.3 * Math.exp(-d * 1.4) + 0.05 * Math.sin(e * 3.1),
      stem(g, S) { stem(g, S, this.wf); fibres(g, S, this.wf, 'rgba(110,80,70,.22)', 4); const n = Math.min(26, Math.round(S.len / (24 * S.q))); for (let i = 0; i < n; i++) { const t = S.r(), p = S.at(t); oval(g, 'rgba(120,90,80,.24)', p[0] + (S.r() - 0.5) * S.sw * 0.7, p[1], 4 * S.q, 7 * S.q); } },
      under(g, S) { oval(g, 'rgba(30,14,30,.75)', S.cx, S.B - 3 * S.q, S.sw * 0.72, 9 * S.q); },
      body(g, S) {
        form(g, S); const { q, r, P } = S; inside(g, S, () => rows(S, 41 * q, 37 * q, (x, y, f, v) => {
          const near = S.free(x, y, 14), rx = 14.5 * q * (0.32 + 0.68 * f) * (0.75 + v * 0.35), ry = 20 * q * (0.72 + v * 0.35), a0 = r() * 0.5, pt = (k, dy) => Array.from({ length: 7 }, (_, i) => { const a = a0 + i / 7 * TAU, m = k * (0.86 + ((i * 5 + Math.round(x)) % 4) * 0.08); return [x + Math.cos(a) * rx * m, y + dy + Math.sin(a) * ry * m]; });
          g.globalAlpha = near ? 1 : 0.2; fillPts(g, rgba(P.hi, 0.6), pt(1.13, 1.8 * q)); fillPts(g, P.spot, pt(1, 0)); if (near) { fillPts(g, rgba(P.pit, 0.55), pt(0.74, 4 * q)); fillPts(g, rgba(P.hi, 0.3), pt(0.4, 8 * q)); } g.globalAlpha = 1;
        }, 0.05, 0.95)); inside(g, S, () => crescent(g, S, rgba(P.dark, 0.28), -S.a * 0.2, -S.h * 0.05));
      }
    },
    // chanterelle: open trumpet, ruffled lip, forking ridges that run down into the stem
    chanterelle: {
      asp: 1.4, flex: 0.35, sw: 0.17, v1: [0.62, 0.7, 0.78], v0: [0.12, 0.17, 0.22], blend: true,
      top: [[-1, 0.13], [-0.9, 0.045], [-0.7, 0.07], [-0.5, 0.015], [-0.28, 0.06], [-0.05, 0.005], [0.2, 0.05], [0.42, 0], [0.64, 0.06], [0.86, 0.02], [1, 0.11]],
      low: [[1, 0.11], [0.98, 0.21], [0.88, 0.38], [0.7, 0.57], [0.46, 0.76], [0.26, 0.9], [0.17, 1], [-0.17, 1], [-0.26, 0.9], [-0.46, 0.76], [-0.7, 0.57], [-0.88, 0.38], [-0.98, 0.22], [-1, 0.13]],
      pals: [{ hi: '#fff8b0', top: '#ffd44c', mid: '#f89c2c', rim: '#dc583c', dark: '#7a2438', cool: '#ffe090', pad: '#602410', spot: '#fff4b4', line: '#a02c34', gill: '#e8a848', stem: ['#fca850', '#dc6c3c', '#8c3042'] }, { hi: '#ffe6d4', top: '#ffa08c', mid: '#e45a80', rim: '#9c3c9a', dark: '#4a1858', cool: '#ffb8e8', pad: '#4c103a', spot: '#ffeedc', line: '#6c1c70', gill: '#d87a78', stem: ['#dc7cb8', '#9c4698', '#562466'] }],
      wf: (t, d) => 1 + 0.35 * Math.exp(-d * 1.5) - 0.12 * Math.sin(Math.min(1, t) * Math.PI),
      stem(g, S) { stem(g, S, this.wf, { noShadow: true }); fibres(g, S, this.wf, 'rgba(120,50,20,.22)', 4); }, under() {},
      body(g, S) {
        const { q, P } = S; form(g, S, { end: P.stem[1] });
        inside(g, S, () => {
          const n = Math.round(clamp(S.w / (17 * q), 11, 70)), lipY = (f) => S.T + S.h * (0.16 + 0.03 * Math.sin(f * 11));
          for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, x0 = S.X(f * 1.02), x1 = S.X(f * 0.19), y1 = S.B - (i % 2 ? S.h * 0.3 : 0), xe = lerp(x0, x1, i % 2 ? 0.8 : 1), c = [S.X(f * 0.78), S.Y(0.56)]; curve(g, rgba(P.line, 0.42), 3.2 * q, [x0, lipY(f)], c, [xe, y1]); curve(g, rgba(P.hi, 0.5), 1.6 * q, [x0 - 3 * q, lipY(f)], [c[0] - 3 * q, c[1]], [xe - 2.4 * q, y1]); }
          const lip = S.top.concat(S.top.slice().reverse().map(([x, y], i) => [x, y + (10 + 3 * Math.sin(i * 0.9)) * q])); fillPts(g, P.spot, lip); // ruffled lip catching the light
          line(g, 'rgba(120,50,20,.35)', 2 * q, S.top.map(([x, y], i) => [x, y + (12 + 3 * Math.sin((S.top.length - 1 - i) * 0.9)) * q]));
        });
      }
    },
    // parasol: broad shallow umbrella with a knob, shingled brown scales, thin snakeskin stem with a sliding ring
    parasol: {
      asp: 2.15, flex: 0.42, sw: 0.075, top: mirror([[1, 1], [0.95, 0.83], [0.74, 0.55], [0.44, 0.31], [0.2, 0.2], [0.125, 0.07], [0, 0]]),
      pals: [{ hi: '#fff0bc', top: '#f4c87c', mid: '#d08650', rim: '#a84a4c', dark: '#4c1e38', cool: '#ffd098', pad: '#481c22', spot: '#98303a', tint: '#e8743c', gill: '#ffeccc', stem: ['#fdeac4', '#dcb088', '#8c5c62'] }, { hi: '#f4ffb8', top: '#bce46c', mid: '#5eb25a', rim: '#1f7e76', dark: '#103c48', cool: '#a4fff0', pad: '#0c3834', spot: '#17625c', tint: '#e0f078', gill: '#ecf8c8', stem: ['#f0f8cc', '#b8d49c', '#5c8c7c'] }],
      wf: (t, d) => 0.85 + 0.9 * Math.exp(-d * d * 0.6),
      stem(g, S) { const { q, P } = S; stem(g, S, this.wf); const n = Math.floor(S.len / (15 * q)); for (let i = 2; i < n; i++) { const t = i / n, p = S.at(t), hw = hwAt(S, this.wf, t) * 0.95; for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2) fillPts(g, P.spot + 'aa', [[p[0] + s * hw, p[1] - 5 * q], [p[0] + s * hw * 0.1, p[1]], [p[0] + s * hw, p[1] + 5 * q]]); } ring(g, S, this.wf, 60 * q, { w: 2.5, drop: 10, n: 6, c: P.gill }); ring(g, S, this.wf, 50 * q, { w: 2, drop: 9, n: 6, c: P.stem[0] }); },
      under: (g, S) => gills(g, S, { ry: clamp(S.a * 0.1, 6 * S.q, 34 * S.q) }), body(g, S) { form(g, S); inside(g, S, () => { const k = g.createRadialGradient(S.cx - S.a * 0.05, S.Y(0.03), 1, S.cx, S.Y(0.08), S.a * 0.2); k.addColorStop(0, S.P.tint); k.addColorStop(1, S.P.spot); oval(g, k, S.cx, S.Y(0.08), S.a * 0.17, S.h * 0.16); }); },
      orn(g, S) { const { q, r, P } = S; rows(S, 21 * q, 36 * q, (x, y, f, v, u) => { const z = (1.25 - v * 0.6), w = 13 * q * z * (0.4 + 0.6 * f) * (0.8 + r() * 0.4), h = 7.5 * q * z; x += (r() - 0.5) * 8 * q; if (!S.free(x, y, 11) || r() < v * 0.22) return; const tilt = u * 0.5 * w; fillPts(g, P.spot, [[x - w, y - tilt * 0.4], [x - w * 0.2, y - h * 0.75], [x + w, y + tilt * 0.4], [x + w * 0.25, y + h * 0.5], [x + tilt * 0.3, y + h], [x - w * 0.4, y + h * 0.45]]); fillPts(g, rgba(P.tint, 0.75), [[x - w * 0.8, y - tilt * 0.36], [x - w * 0.2, y - h * 0.62], [x + w * 0.5, y + tilt * 0.1], [x - w * 0.1, y + h * 0.1]]); line(g, rgba(P.hi, 0.6), 1.2 * q, [[x - w * 0.9, y - tilt * 0.4], [x - w * 0.2, y - h * 0.75], [x + w * 0.8, y + tilt * 0.3]]); }, 0.24, 0.95); },
      front(g, S) { const { q, r, P } = S, [l, rr] = S.lo; for (let x = l + 6 * q; x < rr - 5 * q; x += (7 + r() * 5) * q) { const y = S.rimY(x); line(g, r() < 0.5 ? P.top : P.spot, 2.2 * q, [[x, y - 3 * q], [x + (r() - 0.5) * 4 * q, y + (4 + r() * 6) * q]]); } }
    },
    // veiled lady: bell with a netted skin and a long lace skirt
    veil: {
      asp: 1.12, flex: 0.35, sw: 0.17, top: mirror([[1, 1], [0.99, 0.88], [0.85, 0.62], [0.72, 0.36], [0.47, 0.12], [0.17, 0.03], [0, 0.015]]), skirt: true,
      pals: [{ hi: '#ccfff2', top: '#50ecd0', mid: '#1aacb0', rim: '#2664b8', dark: '#0c2a5c', cool: '#a8a8ff', pad: '#063844', spot: '#fff4bc', pit: '#0c3c84', gill: '#a8f0e4', stem: ['#f0fff8', '#b4ece4', '#5c9cb0'], glow: 'rgba(90,255,230,A)' }, { hi: '#fff4d4', top: '#ffbc98', mid: '#ec7884', rim: '#a44894', dark: '#4c1c50', cool: '#ffc4f4', pad: '#4e1638', spot: '#fff4c8', pit: '#7c2470', gill: '#ffd8c8', stem: ['#fff4e8', '#f0c4bc', '#a47490'] }],
      wf: (t, d) => 0.86 + 0.5 * Math.exp(-d * 1.4),
      stem(g, S) { stem(g, S, this.wf); for (let i = 0; i < Math.min(40, S.len / (18 * S.q)); i++) { const t = S.r(), p = S.at(t); oval(g, 'rgba(40,90,100,.22)', p[0] + (S.r() - 0.5) * S.sw * 0.6, p[1], 3 * S.q, 4.4 * S.q); } },
      under(g, S) {
        gills(g, S, { ry: 9 * S.q }); const { q } = S, len = Math.min(clamp(S.h * 0.75, 46 * q, 165 * q), S.len - 34 * q); if (len < 26 * q) return;
        const t0 = S.a * 0.74, t1 = S.a * 1.02, y0 = S.B - 2 * q, at = (f, k) => [S.cx + f * lerp(t0, t1, Math.pow(k, 0.7)), y0 + len * k + (1 - f * f) * 12 * q * k], hem = [], n = Math.round(clamp(S.w / (30 * q), 6, 40));
        for (let i = 0; i <= n * 6; i++) { const f = i / (n * 6) * 2 - 1, p = at(f, 1); hem.push([p[0], p[1] + Math.abs(Math.sin(i / 6 * Math.PI)) * 8 * q]); }
        const side = Array.from({ length: 9 }, (_, i) => at(1, i / 8)).reverse(), body = [...Array.from({ length: 9 }, (_, i) => at(-1, i / 8)), ...hem, ...side];
        const lg = g.createLinearGradient(0, y0, 0, y0 + len); lg.addColorStop(0, rgba(S.P.top, 0.34)); lg.addColorStop(1, rgba(S.P.cool, 0.16)); fillPts(g, lg, body); g.save(); g.beginPath(); trace(g, body); g.clip(); g.lineCap = 'round';
        const m = n * 2; for (const d of [-1, 1]) for (let i = -8; i <= m + 8; i++) line(g, i % 2 ? 'rgba(236,255,248,.62)' : 'rgba(236,255,248,.82)', (i % 2 ? 1.5 : 2.2) * q, Array.from({ length: 11 }, (_, k) => at((i + d * k * 0.42 + Math.sin(k * 1.9 + i) * 0.13) / m * 2 - 1, k / 10)));
        g.restore(); line(g, 'rgba(244,255,250,.95)', 2.6 * q, hem); const gr = g.createLinearGradient(0, y0, 0, y0 + 40 * q); gr.addColorStop(0, 'rgba(8,30,44,.55)'); gr.addColorStop(1, 'rgba(8,30,44,0)'); g.save(); g.beginPath(); trace(g, body); g.clip(); g.fillStyle = gr; g.fillRect(S.cx - S.w, y0, S.w * 2, 40 * q); g.restore();
      },
      body(g, S) {
        form(g, S); const { q, r } = S; inside(g, S, () => rows(S, 27 * q, 31 * q, (x, y, f, v) => { const k = 0.55 + v * 0.5; g.globalAlpha = S.free(x, y, 12) ? 1 : 0.16; oval(g, rgba(S.P.pit, 0.5), x, y, 12 * q * k * (0.3 + 0.7 * f), 9.5 * q * k); oval(g, rgba(S.P.mid, 0.6), x + 0.6 * q, y + 2.6 * q * k, 8 * q * k * (0.3 + 0.7 * f), 5 * q * k); line(g, rgba(S.P.hi, 0.6), 1.5 * q, Array.from({ length: 7 }, (_, i) => { const a = 0.3 + i / 6 * 2.4; return [x + Math.cos(a) * 12.5 * q * k * (0.3 + 0.7 * f), y + Math.sin(a) * 10 * q * k]; })); g.globalAlpha = 1; if (S.P.glow && r() < 0.13 && S.free(x, y, 14)) S.spots.push({ x: x, y: y, sz: 4 * q, ph: S.r() * TAU }); }, 0.1, 0.95));
        oval(g, S.P.spot, S.cx, S.T + 5 * q, S.a * 0.17, 5 * q); oval(g, S.P.dark, S.cx, S.T + 5 * q, S.a * 0.1, 2.6 * q);
      }
    },
    // turkey tail: a lobed, banded fan growing on a broken, mossy snag
    bracket: {
      asp: 1.55, flex: 0.5, sw: 0.24, noFoot: true, snag: true, v0: [0.06, 0.1, 0.14, 0.2], v1: [0.8, 0.86, 0.92], padB: 6,
      top: [[-1, 0.42], [-0.95, 0.2], [-0.72, 0.07], [-0.3, 0.02], [0, 0], [0.34, 0.02], [0.74, 0.06], [0.96, 0.2], [1, 0.42]],
      low: [[1, 0.42], [0.985, 0.64], [0.87, 0.82], [0.7, 0.87], [0.55, 0.93], [0.34, 0.985], [0.14, 0.955], [-0.08, 0.99], [-0.32, 0.985], [-0.5, 0.915], [-0.72, 0.89], [-0.9, 0.8], [-0.985, 0.62], [-1, 0.42]],
      pals: [{ hi: '#ffe0a0', top: '#d87840', mid: '#8c3a40', rim: '#40205c', dark: '#2c123c', cool: '#ffcc80', pad: '#2c1030', spot: '#fff2c8', gill: '#ffe4b4', bands: ['#fff4cc', '#ffb04c', '#e4643c', '#2ea0a0', '#ac344c', '#f0bc58', '#5c3c8c', '#c04c40'], stem: ['#80689c', '#563f74', '#2e204a'] }, { hi: '#d0fff0', top: '#48a8b0', mid: '#2c5c94', rim: '#3c2c80', dark: '#141a4c', cool: '#a0ffe0', pad: '#101c48', spot: '#f0fff0', gill: '#dcf8e8', bands: ['#f0ffe0', '#5cd0b4', '#2c84b4', '#a070d0', '#2c4c9c', '#74e0c8', '#d068a8', '#2464a0'], stem: ['#80689c', '#563f74', '#2e204a'] }],
      wf: (t, d) => 1 + 0.55 * Math.exp(-d * 1.3),
      stem(g, S) {
        const { q, r } = S, wf = this.wf, hw = S.sw / 2, y = S.T + S.h * 0.3, up = S.T - 30 * q; // the snag rises behind the fan and ends in splinters
        fillPts(g, S.P.stem[1], [[S.cx - hw * 0.92, y], [S.cx - hw * 0.86, up + 16 * q], [S.cx - hw * 0.6, up - 4 * q], [S.cx - hw * 0.34, up + 14 * q], [S.cx - hw * 0.02, up - 16 * q], [S.cx + hw * 0.22, up + 10 * q], [S.cx + hw * 0.56, up - 2 * q], [S.cx + hw * 0.86, up + 20 * q], [S.cx + hw * 0.92, y]]);
        fillPts(g, S.P.stem[0], [[S.cx - hw * 0.86, up + 16 * q], [S.cx - hw * 0.6, up - 4 * q], [S.cx - hw * 0.5, y], [S.cx - hw * 0.9, y]]);
        stem(g, S, wf); fibres(g, S, wf, 'rgba(14,6,30,.42)', 5); if (S.len < 90 * q) return;
        for (let i = 0; i < Math.min(5, S.len / (110 * q)); i++) { const s = i % 2 ? 1 : -1, t = (70 * q + i * 96 * q) / S.len; if (t > 0.86) break; const p = S.at(t), w = hwAt(S, wf, t), z = (24 + r() * 16) * q, x = p[0] + s * w * 0.6, sp = S.sp, out = [...sp.nTop, ...sp.nLow]; fillPts(g, 'rgba(12,4,24,.4)', out.map(([a, b]) => [x + a * z * 1.25 + 3 * q, p[1] + b * z * 0.95 + 6 * q])); for (let k = 0; k < 4; k++) { const m = 1 - k * 0.23; fillPts(g, S.P.bands[k], out.map(([a, b]) => [x + a * z * 1.25 * m, p[1] + b * z * 0.95 * m])); } }
        for (let i = 0; i < 9; i++) { const t = 1 - r() * r() * 0.5, p = S.at(t), w = hwAt(S, wf, t); oval(g, ['#2f6652', '#3f7f5c', '#559a64'][i % 3], p[0] - w * (0.55 + r() * 0.4), p[1], (5 + r() * 7) * q, (3 + r() * 4) * q); }
      },
      under(g, S) { fillPts(g, 'rgba(30,14,36,.8)', S.poly.map(([x, y]) => [x + 2 * S.q, y + (y > S.T + S.h * 0.4 ? 13 : 0) * S.q])); fillPts(g, S.P.gill, S.poly.map(([x, y]) => [x, y + (y > S.T + S.h * 0.4 ? 8 : 0) * S.q])); },
      body(g, S) {
        const { P, q } = S, ox = S.cx, oy = S.T - S.h * 0.06; fillPts(g, P.bands[0], S.poly);
        const N = 13; for (let i = 0; i < N; i++) { const m = 0.965 - i * 0.072 - (i % 3) * 0.008; fillPts(g, P.bands[1 + i % 7], S.poly.map(([x, y], j) => { const wob = 1 + 0.012 * Math.sin(j * 0.5 + i * 1.7); return [ox + (x - ox) * m * wob, oy + (y - oy) * m * wob]; })); if (i % 2 === 0) { const k = m * 0.985; line(g, 'rgba(255,240,205,.3)', 1.4 * q, S.poly.filter(([, y]) => y > S.T + S.h * 0.3).map(([x, y]) => [ox + (x - ox) * k, oy + (y - oy) * k])); } }
        inside(g, S, () => { const gr = g.createLinearGradient(0, S.T, 0, S.B); gr.addColorStop(0, 'rgba(24,10,40,.5)'); gr.addColorStop(0.45, 'rgba(24,10,40,.12)'); gr.addColorStop(1, 'rgba(24,10,40,0)'); g.fillStyle = gr; g.fillRect(S.cx - S.w, S.T, S.w * 2, S.h); crescent(g, S, 'rgba(24,8,40,.22)', -S.a * 0.13, -S.h * 0.02); const hl = g.createRadialGradient(S.cx - S.a * 0.55, S.Y(0.62), 2, S.cx - S.a * 0.55, S.Y(0.62), S.a * 0.7); hl.addColorStop(0, rgba(P.hi, 0.34)); hl.addColorStop(1, rgba(P.hi, 0)); g.fillStyle = hl; g.fillRect(S.cx - S.a, S.T, S.w, S.h * 1.1); for (let i = 0; i < 9; i++) { const f = -0.9 + i * 0.225; curve(g, 'rgba(24,8,40,.16)', 4 * q, [ox + f * S.a * 0.2, S.T], [ox + f * S.a * 0.7, S.Y(0.5)], [ox + f * S.a, S.B]); } });
      }
    },
    // penny bun: fat glossy cushion that curls under, spongy yellow pores, barrel stem with a net
    bolete: {
      asp: 1.55, flex: 0.42, sw: 0.27, padB: 20, top: mirror([[0.985, 0.8], [1, 0.62], [0.95, 0.36], [0.72, 0.1], [0.36, 0.005], [0, 0]]), low: [[0.985, 0.8], [0.93, 0.95], [0.8, 1], [0.4, 0.985], [0, 0.98], [-0.4, 0.985], [-0.8, 1], [-0.93, 0.95], [-0.985, 0.8]],
      pals: [{ hi: '#ffdc98', top: '#e48e40', mid: '#ac4c2c', rim: '#742038', dark: '#340e22', cool: '#ffa468', pad: '#3a1014', spot: '#ffdcb0', gill: '#f8dc54', stem: ['#fff0c4', '#e8b884', '#985c54'] }, { hi: '#d4e4ff', top: '#80a0fa', mid: '#485ad0', rim: '#6c32a8', dark: '#201250', cool: '#68e4ff', pad: '#14104c', spot: '#dce4ff', gill: '#ffbc50', stem: ['#ffdcb0', '#e89c84', '#84506c'] }],
      wf: (t, d) => 0.82 + 0.62 * Math.exp(-Math.pow(d - 0.55, 2) * 1.1),
      stem(g, S) { const { q } = S, wf = this.wf; stem(g, S, wf); g.save(); const n = Math.min(14, S.len / (15 * q)); for (let i = 1; i < n; i++) { const t = i * 15 * q / S.len, p = S.at(t), hw = hwAt(S, wf, t); g.globalAlpha = (1 - i / n) * 0.5; for (let k = -3; k <= 3; k++) { const x = p[0] + (k + (i % 2) * 0.5) / 3.6 * hw * 0.95; line(g, '#fff0d0', 1.5 * q, [[x - hw * 0.13, p[1]], [x, p[1] - 7 * q], [x + hw * 0.13, p[1]], [x, p[1] + 7 * q], [x - hw * 0.13, p[1]]]); } } g.restore(); },
      under(g, S) { const { q, P, r } = S, hw = S.a * 0.88, y = S.B - 3 * q, ry = clamp(S.a * 0.17, 10 * q, 32 * q); oval(g, P.gill, S.cx, y, hw, ry); g.save(); g.beginPath(); g.ellipse(S.cx, y, hw, ry, 0, 0, TAU); g.clip(); for (let i = 0; i < hw * 0.5 / q; i++) oval(g, 'rgba(110,80,20,.4)', S.cx + (r() * 2 - 1) * hw, y + r() * ry, 1.7 * q, 1.2 * q); const gr = g.createLinearGradient(0, y, 0, y + ry); gr.addColorStop(0, 'rgba(50,24,30,.6)'); gr.addColorStop(1, 'rgba(50,24,30,0)'); g.fillStyle = gr; g.fillRect(S.cx - hw, y, hw * 2, ry); g.restore(); },
      body(g, S) { form(g, S); const { q } = S; inside(g, S, () => { const sh = S.top.slice(Math.floor(S.top.length * 0.16), Math.floor(S.top.length * 0.5)); fillPts(g, 'rgba(255,226,190,.34)', [...sh.map(([x, y]) => [x + 8 * q, y + 9 * q]), ...sh.slice().reverse().map(([x, y], i) => [x + 9 * q, y + (9 + 13 * Math.sin(Math.PI * i / (sh.length - 1))) * q])]); const lip = S.Y(0.93); g.fillStyle = 'rgba(255,214,160,.2)'; g.fillRect(S.cx - S.a, lip, S.w, 3 * q); }); },
      orn(g, S) { // a fallen leaf and dew
        const { q, r } = S, x = S.cx + S.a * 0.42, y = S.T + S.h * 0.13; if (S.free(x, y, 18 * q)) { g.save(); g.translate(x, y); g.rotate(0.45); for (const [c, d] of [['rgba(30,8,20,.4)', 3], ['#d8a03c', 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-18 * q, d * q); g.quadraticCurveTo(-2 * q, (-12 + d) * q, 18 * q, d * q); g.quadraticCurveTo(-2 * q, (10 + d) * q, -18 * q, d * q); g.fill(); } line(g, '#8a5424', 1.4 * q, [[-22 * q, 0], [15 * q, 0]]); g.restore(); }
        for (let i = 0; i < 16; i++) { const p = S.on(r() * 1.8 - 0.9, 0.12 + r() * 0.76), z = (2 + r() * 3) * q; if (!S.free(p[0], p[1], 8)) continue; oval(g, 'rgba(255,240,220,.4)', p[0], p[1], z, z * 0.85); oval(g, '#fffaf0', p[0] - z * 0.3, p[1] - z * 0.35, z * 0.32, z * 0.28); }
      }
    },
    // coral fungus: a fluted cushion that bursts into branching fingers
    coral: {
      asp: 1.3, flex: 0.4, sw: 0.34, crown: 74, blend: true, v1: [0.76, 0.84], v0: [0.12, 0.18, 0.25],
      top: [[-1, 0.42], [-0.96, 0.2], [-0.76, 0.07], [-0.52, 0.09], [-0.27, 0.01], [0.02, 0.045], [0.3, 0], [0.55, 0.075], [0.8, 0.05], [0.97, 0.2], [1, 0.42]],
      low: [[1, 0.42], [0.94, 0.62], [0.78, 0.79], [0.57, 0.89], [0.41, 0.95], [0.345, 1.01, 1], [-0.345, 1.01, 1], [-0.41, 0.95], [-0.57, 0.89], [-0.78, 0.79], [-0.94, 0.62], [-1, 0.42]],
      pals: [{ hi: '#ffe0cc', top: '#ff9eb4', mid: '#f0528e', rim: '#9834a4', dark: '#4a1262', cool: '#ffa4ec', pad: '#4e0e48', spot: '#fff4a4', gill: '#e07a98', stem: ['#d474c8', '#983ca4', '#542068'] }, { hi: '#fff6b8', top: '#ffc450', mid: '#f4783e', rim: '#c4345c', dark: '#601436', cool: '#ffd47c', pad: '#561622', spot: '#d4fff0', gill: '#e8a058', stem: ['#ec7c5a', '#bc4056', '#681e44'] }],
      wf: (t, d) => 1 + 0.35 * Math.exp(-d) - 0.15 * Math.sin(t * Math.PI),
      // a tapering arm that bends all the way along and curls up at the end, lit on one side, suckers on the inside of the curl
      arm(g, S, x, y, a, len, w, curl, c0, c1, c2, detail) {
        const { P } = S, N = 18, c = [[x, y]], L = [], R = []; let h = a; for (let i = 1; i <= N; i++) { const t = i / N, st = len / N * (1.12 - t * 0.35); h += curl * (0.35 + 2.3 * t * t) / N * 1.15; const p = c[i - 1]; c.push([p[0] + Math.sin(h) * st, p[1] - Math.cos(h) * st]); }
        const nrm = (i) => { const p = c[Math.max(0, i - 1)], n = c[Math.min(N, i + 1)], d = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return [-(n[1] - p[1]) / d, (n[0] - p[0]) / d]; }, wd = (t) => w * (0.5 - 0.37 * Math.pow(t, 0.85));
        for (let i = 0; i <= N; i++) { const [nx, ny] = nrm(i), k = wd(i / N); L.push([c[i][0] - nx * k, c[i][1] - ny * k]); R.unshift([c[i][0] + nx * k, c[i][1] + ny * k]); }
        const e = c[N], gr = g.createLinearGradient(x, y, c[12][0], c[12][1]); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2); fillPts(g, gr, [...L, ...R]); oval(g, c2, e[0], e[1], wd(1) * 1.12, wd(1) * 1.12);
        const off = (k, i0, i1) => c.slice(i0, i1).map((p, m) => { const [nx, ny] = nrm(m + i0), z = wd((m + i0) / N) * k; return [p[0] + nx * z, p[1] + ny * z]; }), lit = Math.cos(a) > 0 ? 1 : -1;
        g.lineCap = 'round'; line(g, rgba(P.dark, 0.26), w * 0.2, off(-0.62 * lit, 0, 15)); line(g, rgba(P.hi, detail ? 0.75 : 0.35), w * 0.13, off(0.5 * lit, 1, 14)); g.lineCap = 'butt';
        if (detail) for (let i = 4; i < N - 1; i += 2) { const [nx, ny] = nrm(i), k = wd(i / N), s = curl > 0 ? -1 : 1; oval(g, rgba(P.spot, 0.95), c[i][0] + nx * k * 0.5 * s, c[i][1] + ny * k * 0.5 * s, k * 0.34, k * 0.34); }
      },
      stem(g, S) { stem(g, S, this.wf, { noShadow: true }); fibres(g, S, this.wf, 'rgba(80,16,70,.22)', 5); },
      under(g, S) {
        const { q, r, P } = S, k = S.room / 74; if (k < 0.25) return;
        for (const [n0, c0, c1, c2, lift, m, w, det] of [[40, P.dark, P.rim, P.mid, 6, 1.1, 21, 0], [48, P.rim, P.mid, P.top, 14, 1, 22, 1], [66, P.mid, P.top, P.spot, 22, 0.8, 20, 1]]) {
          const n = Math.max(4, Math.round(S.w / (n0 * q))); for (let i = 0; i <= n; i++) { const f = clamp((i + (r() - 0.5) * 0.6) / n, 0, 1), o = f * 2 - 1, p = S.top[clamp(Math.round((0.13 + f * 0.74) * (S.top.length - 1)), 0, S.top.length - 1)], sg = Math.abs(o) < 0.35 ? (r() < 0.5 ? -1 : 1) : Math.sign(o) * (r() < 0.22 ? -1 : 1);
            this.arm(g, S, lerp(p[0], S.cx, 0.05), p[1] + lift * q, o * 0.8 - sg * 0.3 + (r() - 0.5) * 0.3, (96 + r() * 40) * q * m * k, w * q * (0.85 + r() * 0.3), sg * (1.25 + r() * 1.25), c0, c1, c2, det); }
        }
      },
      body(g, S) {
        const { q, P } = S; form(g, S, { end: P.stem[1] });
        inside(g, S, () => { // soft folds that taper into the stem, and a rolled lip
          const n = Math.round(clamp(S.w / (38 * q), 6, 40)), at = (f, d) => Array.from({ length: 13 }, (_, k) => { const t = k / 12, m = lerp(lerp(1, 0.97, t * 2), 0.33, Math.pow(t, 2.4)); return [S.X(f * m) + d * (1 - t * 0.7), lerp(S.T - 4 * q, S.B, t)]; });
          for (let i = 0; i <= n; i++) { const f = (i / n * 2 - 1) * 1.02, f1 = f + 1.05 / n; const gr = g.createLinearGradient(0, S.T, 0, S.B); gr.addColorStop(0, rgba(P.dark, 0.3)); gr.addColorStop(1, rgba(P.dark, 0.1)); fillPts(g, gr, [...at(f, 0), ...at(f1, 0).reverse()]); const hg = g.createLinearGradient(0, S.T, 0, S.B); hg.addColorStop(0, rgba(P.hi, 0.55)); hg.addColorStop(0.7, rgba(P.hi, 0.12)); fillPts(g, hg, [...at(f1, 0), ...at(f1, 7 * q).reverse()]); }
          g.lineJoin = 'round'; line(g, rgba(P.dark, 0.3), 9 * q, S.top.map(([x, y]) => [x, y + 9 * q])); line(g, P.top, 11 * q, S.top); line(g, rgba(P.spot, 0.9), 3.4 * q, S.top.map(([x, y]) => [x, y + 1.6 * q])); });
      }
    },
    // pixie bonnet: glassy ribbed bell on a hair-thin stem, scalloped rim hung with glowing dew
    pixie: {
      asp: 1.0, flex: 0.34, sw: 0.075, top: mirror([[1, 1], [0.95, 0.83], [0.83, 0.53], [0.6, 0.25], [0.3, 0.105], [0.13, 0.05], [0.07, 0.008], [0, 0]]),
      pals: [{ hi: '#dcfcff', top: '#66c8ff', mid: '#3678ec', rim: '#6c3ed4', dark: '#1c1468', cool: '#78ffec', pad: '#0e145c', spot: '#f0fcff', gill: '#ccc0ff', stem: ['#dcf0ff', '#90b8f0', '#4c5cb4'], glow: 'rgba(120,196,255,A)' }, { hi: '#ffffc0', top: '#ccf464', mid: '#5cc054', rim: '#108e84', dark: '#0c4448', cool: '#c0ff9c', pad: '#0a3c3c', spot: '#fcffdc', gill: '#d8f4b4', stem: ['#f0fcc8', '#a4d090', '#4c8c70'], glow: 'rgba(190,255,130,A)' }],
      wf: (t, d) => 0.8 + 0.7 * Math.exp(-d * 0.9), bow: 2.2,
      stem(g, S) { stem(g, S, this.wf); }, under: (g, S) => gills(g, S, { ry: clamp(S.a * 0.12, 6 * S.q, 26 * S.q) }),
      n: (S) => Math.round(clamp(S.w / (21 * S.q), 9, 46)),
      body(g, S) {
        form(g, S); const n = this.n(S), { q } = S, rib = (u) => Array.from({ length: 15 }, (_, i) => { const v = 0.1 + 0.95 * i / 14, p = S.on(u, Math.min(1, v)); return [p[0], p[1]]; });
        inside(g, S, () => { for (let i = 0; i < n; i++) { const a = rib(i / n * 2 - 1), b = rib((i + 0.5) / n * 2 - 1); fillPts(g, i / n < 0.5 ? 'rgba(200,232,255,.2)' : 'rgba(150,200,255,.12)', [...a, ...b.reverse()]); line(g, 'rgba(10,24,80,.3)', 1.6 * q, a); } oval(g, 'rgba(16,34,104,.5)', S.cx, S.T + S.h * 0.03, S.a * 0.17, S.h * 0.075); oval(g, 'rgba(220,240,255,.4)', S.cx - S.a * 0.04, S.T + S.h * 0.035, S.a * 0.03, S.h * 0.03); });
      },
      orn(g, S) { const { q, r } = S; rows(S, 46 * q, 62 * q, (x, y) => { x += (r() - 0.5) * 30 * q; y += (r() - 0.5) * 24 * q; const z = (1.8 + r() * 2.2) * q; if (r() < 0.3 || !S.free(x, y, 8)) return; oval(g, S.P.spot, x, y, z, z); if (z > 3 * q) S.spots.push({ x: x, y: y, sz: z, ph: S.r() * TAU }); }, 0.16, 0.85); },
      front(g, S) { const { q, r, P } = S, n = this.n(S), [l, rr] = S.lo, w = (rr - l) / n; for (let i = 0; i < n; i++) { const x = l + (i + 0.5) * w, y = S.rimY(x); oval(g, i / n > 0.62 ? P.dark : P.mid, x, y - 1 * q, w * 0.52, 7 * q); line(g, 'rgba(214,240,255,.75)', 1.8 * q, Array.from({ length: 7 }, (_, k) => { const a = 0.25 + k / 6 * 2.64; return [x + Math.cos(a) * w * 0.5, y - 1 * q + Math.sin(a) * 7 * q]; })); if (i % 2 === 0) { const d = (9 + r() * 7) * q; oval(g, P.spot, x + w * 0.5, y + d, 2.6 * q, 3.8 * q); S.spots.push({ x: x + w * 0.5, y: y + d, sz: 3.4 * q, ph: S.r() * TAU }); } } }
    },
    // earthstar: studded globe with a beaked top, cupped by leathery star rays
    star: {
      asp: 1.04, flex: 0.22, sw: 0.15, padB: 12, v0: [0.12, 0.16, 0.2, 0.26, 0.32], v1: [0.8, 0.85, 0.9], top: mirror([[1, 0.5], [0.966, 0.37], [0.866, 0.25], [0.707, 0.146], [0.5, 0.067], [0.26, 0.018], [0.13, 0.0], [0.07, -0.035], [0, -0.04]]),
      low: [[1, 0.5], [0.966, 0.63], [0.866, 0.75], [0.707, 0.854], [0.5, 0.933], [0.26, 0.983], [0, 1], [-0.26, 0.983], [-0.5, 0.933], [-0.707, 0.854], [-0.866, 0.75], [-0.966, 0.63], [-1, 0.5]],
      pals: [{ hi: '#ffd0ec', top: '#d474d0', mid: '#903ea8', rim: '#4c2688', dark: '#260e50', cool: '#ffa0c8', pad: '#2c0c4c', spot: '#ffe494', gill: '#d8a884', ray: ['#ffd074', '#f48048', '#ac3650'], stem: ['#ffd098', '#d88460', '#844058'] }, { hi: '#ffffcc', top: '#e0e474', mid: '#9cac40', rim: '#4c804c', dark: '#1e3a34', cool: '#e0ffa0', pad: '#24381c', spot: '#fffce0', gill: '#c8b078', ray: ['#ffdca4', '#dc9060', '#904654'], stem: ['#f8dcac', '#c49c74', '#70504e'] }],
      wf: (t, d) => 0.9 + 0.6 * Math.exp(-d), stem(g, S) { stem(g, S, this.wf); fibres(g, S, this.wf, 'rgba(70,30,40,.25)', 3); },
      under(g, S) {
        const { q, P } = S, R = S.a, y = S.Y(0.84), rays = [[-2, 1.42, -0.3], [2, 1.42, -0.3], [-1.35, 1.25, 0.16], [1.35, 1.25, 0.16], [-0.68, 0.86, 0.36], [0.68, 0.86, 0.36], [0, 0.3, 0.44]];
        for (const [i, dx, dy] of rays) { const s = Math.sign(i) || 1, len = Math.min(R, 150 * q), bx = S.cx + i * R * 0.27, w = R * 0.25, tx = S.cx + s * (R * 0.55 + len * (dx - 0.55)) * (i ? 1 : 0) + (i ? 0 : 4 * q), ty = y + len * dy + 14 * q, mx = (bx + tx) / 2 + s * w * 0.3, my = y + len * (dy > 0 ? 0.32 : 0.3); const c = i > 0.9 ? P.ray[2] : i < -0.9 ? P.ray[1] : P.ray[1]; g.fillStyle = c; g.beginPath(); g.moveTo(bx - w, y - 6 * q); g.quadraticCurveTo(mx - w * 0.5, my + w * 0.5, tx, ty); g.quadraticCurveTo(mx + w * 0.5, my - w * 0.4, bx + w, y - 6 * q); g.closePath(); g.fill(); const rg = g.createLinearGradient(bx, y, tx, ty); rg.addColorStop(0, P.ray[1]); rg.addColorStop(1, i > 0 ? P.ray[1] : P.ray[0]); g.fillStyle = rg; g.beginPath(); g.moveTo(bx - w * 0.6, y - 6 * q); g.quadraticCurveTo(mx - w * 0.2, my + w * 0.2, tx, ty); g.quadraticCurveTo(mx + w * 0.2, my - w * 0.25, bx + w * 0.5, y - 6 * q); g.closePath(); g.fill(); }
        oval(g, 'rgba(40,14,36,.45)', S.cx, S.B - 2 * q, R * 0.72, 9 * q);
      },
      body(g, S) { form(g, S); inside(g, S, () => { const gr = g.createLinearGradient(0, S.Y(0.7), 0, S.B); gr.addColorStop(0, 'rgba(40,14,44,0)'); gr.addColorStop(1, 'rgba(40,14,44,.5)'); g.fillStyle = gr; g.fillRect(S.cx - S.a, S.Y(0.7), S.w, S.h * 0.3); }); for (let i = -4; i <= 4; i++) curve(g, i > 1 ? S.P.mid : S.P.spot, 2.4 * S.q, [S.cx + i * S.a * 0.012, S.T - S.h * 0.035], [S.cx + i * S.a * 0.02, S.T], [S.cx + i * S.a * 0.045, S.T + S.h * 0.05]); },
      orn(g, S) { const { q, P } = S; rows(S, 24 * q, 26 * q, (x, y, f, v, u) => { const z = (6 - Math.abs(v - 0.3) * 4.5) * q, w = z * (0.4 + 0.6 * f); if (z < 1.6 * q || !S.free(x, y, 9)) return; fillPts(g, 'rgba(40,12,44,.4)', [[x - w, y + z * 0.5], [x + w * 1.2, y + z * 0.7], [x + w * 0.5, y - z * 0.4]]); fillPts(g, u > 0.4 ? P.top : P.spot, [[x - w, y + z * 0.4], [x + w * 0.1, y - z], [x + w * 0.25, y + z * 0.55]]); fillPts(g, P.mid, [[x + w * 0.1, y - z], [x + w, y + z * 0.4], [x + w * 0.25, y + z * 0.55]]); }, 0.1, 0.92); }
    },
    // tower cap: three flared tiers, one above the other
    pagoda: {
      asp: 0.98, flex: 0.45, sw: 0.14,
      top: mirror([[1, 1], [1.0, 0.9], [0.95, 0.77], [0.83, 0.675, 1], [0.9, 0.655, 1], [0.895, 0.55], [0.83, 0.43], [0.7, 0.345, 1], [0.77, 0.325, 1], [0.75, 0.22], [0.6, 0.1], [0.33, 0.02], [0, 0]]), tiers: [[0.325, 0.77], [0.655, 0.9]],
      pals: [{ hi: '#ffe0b0', top: '#ffa67c', mid: '#f05e66', rim: '#8e2e88', dark: '#48124c', cool: '#ffb4e0', pad: '#521038', spot: '#fff2b0', gill: '#ffd8bc', stem: ['#fff0d8', '#ecbca8', '#9c6880'] }, { hi: '#e8fffa', top: '#80e4e4', mid: '#3a9cd0', rim: '#424aac', dark: '#161c58', cool: '#b0b8ff', pad: '#0e2450', spot: '#fffcd0', gill: '#d0f0f4', stem: ['#f0fcfc', '#acd4e0', '#5c80a8'] }],
      wf: (t, d, e) => 0.86 + 0.6 * Math.exp(-d) + 0.08 * Math.max(0, Math.sin(e * 2.4)),
      stem(g, S) { stem(g, S, this.wf); ring(g, S, this.wf, 44 * S.q, { w: 1.7, drop: 13, n: 5, c: S.P.gill }); ring(g, S, this.wf, 74 * S.q, { w: 1.5, drop: 12, n: 5, c: S.P.gill }); },
      under: (g, S) => gills(g, S),
      body(g, S) {
        form(g, S); const { q } = S; inside(g, S, () => { for (const [v0, v1, c, al] of [[-0.05, 0.325, S.P.spot, 0.4], [0.325, 0.655, S.P.mid, 0.25], [0.655, 1.05, S.P.rim, 0.35]]) { const tg = g.createLinearGradient(0, S.Y(v0), 0, S.Y(v1)); tg.addColorStop(0, rgba(c, al)); tg.addColorStop(1, rgba(c, 0)); g.fillStyle = tg; g.fillRect(S.cx - S.a * 1.1, S.Y(v0), S.w * 1.1, S.Y(v1) - S.Y(v0)); } for (const [v, x] of this.tiers) { const lip = (d) => Array.from({ length: 25 }, (_, i) => { const u = i / 12 - 1; return [S.cx + u * x * S.a, S.Y(v) - (1 - u * u) * 7 * q + d]; }); fillPts(g, rgba(S.P.dark, 0.5), [...lip(0), ...lip(20 * q).reverse()]); const up = lip(-1.5 * q); for (let i = 1; i < up.length; i++) if (S.free((up[i][0] + up[i - 1][0]) / 2, up[i][1], 8)) line(g, rgba(S.P.spot, 0.85), 3.4 * q, [up[i - 1], up[i]]); } }); // the lit lip stops short of labels
      },
      orn(g, S) { // a ring of beads above each lip
        const { q, r, P } = S; for (const [v, x] of [[0.255, 0.68], [0.585, 0.82], [0.925, 0.93]]) { const n = Math.round(clamp(x * S.w / (27 * q), 4, 50)); for (let i = 0; i <= n; i++) { const u = Math.sin((i / n - 0.5) * Math.PI * 0.94), px = S.cx + u * x * S.a, py = S.Y(v) - (1 - u * u) * 7 * q, z = (4.6 + (i % 2) * 2) * q; if (!S.free(px, py, 9)) continue; oval(g, rgba(P.dark, 0.5), px + 1.5 * q, py + 2 * q, z * (0.4 + 0.6 * Math.sqrt(1 - u * u * 0.98)), z * 0.8); oval(g, P.spot, px, py, z * (0.4 + 0.6 * Math.sqrt(1 - u * u * 0.98)), z * 0.8); } } if (r() < 2) oval(g, P.spot, S.cx, S.T + 3 * q, 7 * q, 5 * q);
      }
    },
    // lion's mane: a snowy pom that pours down in layers of long tapering icicles
    lion: {
      asp: 1.12, flex: 0.36, sw: 0.2, padB: 22, skirt: true, v0: [0.1, 0.16, 0.22, 0.3, 0.4], top: mirror([[1, 0.62], [0.985, 0.44], [0.9, 0.26], [0.74, 0.125], [0.5, 0.045], [0.25, 0.01], [0, 0]]), low: [[1, 0.62], [0.97, 0.84], [0.84, 0.95], [0.5, 1], [0, 0.98], [-0.5, 1], [-0.84, 0.95], [-0.97, 0.84], [-1, 0.62]],
      pals: [{ hi: '#ffffff', top: '#d4eaff', mid: '#8eaaf0', rim: '#8c64d0', dark: '#382878', cool: '#ffbcf0', pad: '#201e64', spot: '#f6fcff', tint: '#ffaadc', gill: '#a894e0', stem: ['#f0f0ff', '#b8b4e8', '#6c60a8'] }, { hi: '#fffdf0', top: '#ffe6bc', mid: '#f4ac8c', rim: '#c46490', dark: '#5c2450', cool: '#fff0a0', pad: '#582038', spot: '#fffaea', tint: '#ffcc6c', gill: '#e8a0a0', stem: ['#fff4e0', '#f0c4a8', '#a07080'] }],
      wf: (t, d) => 0.9 + 0.4 * Math.exp(-d),
      strand(g, x, y, len, w, o) { const e = x + o; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.05, y + len * 0.4, e - w * 0.75, y + len * 0.66, e, y + len); g.bezierCurveTo(e + w * 0.3, y + len * 0.7, x + w * 1.05, y + len * 0.42, x + w, y); g.closePath(); g.fill(); },
      // a thatch of soft hanging strands, laid from the bottom up so each tier covers the roots of the one below; painted
      // muted under the icons and once more in full light towards the edges
      coat(g, S, al, muted) {
        const { q, P } = S, r = U.rng(S.seed + 5), dy = 31 * q, n0 = Math.ceil((S.h * 0.95) / dy);
        for (let k = n0; k >= 0; k--) { const v = 0.015 + k * dy / S.h; if (v > 0.97) continue; const e = S.ext(v), hw = (e[1] - e[0]) / 2 * S.a, n = Math.max(4, Math.round(hw * 3.1 / (13.5 * q))), y = S.Y(v), L = 66 * q;
          const mk = (a, b, c) => { const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, a); gr.addColorStop(0.5, b); gr.addColorStop(0.92, c); return gr; }, left = mk(rgba(P.top, 0), P.top, P.spot), rose = mk(rgba(P.top, 0), P.top, P.tint), mid = mk(rgba(P.mid, 0), P.mid, P.top), right = mk(rgba(P.rim, 0), P.rim, P.tint), sh = mk(rgba(P.dark, 0), rgba(P.dark, 0.22), rgba(P.dark, 0.34));
          for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, j = r(), j2 = r(), [x, y0, f] = S.on(u, v), wave = Math.sin(x * 0.021 / q + k * 1.3), yy = y0 - 5 * q + (j - 0.5) * 9 * q, len = L * (0.8 + 0.16 * wave + j2 * 0.24), w = (7 + j * 2.2) * q * (0.42 + 0.58 * f), a = al(x, yy + len * 0.55); if (a < 0.02) continue; const o = (wave * 5 + u * 7 + (j2 - 0.5) * 4) * q;
            g.globalAlpha = a; if (!muted) { g.fillStyle = sh; this.strand(g, x + 2.6 * q, yy + 4 * q, len, w, o); } g.fillStyle = u + (j - 0.5) * 0.35 > 0.66 ? right : (u + (j2 - 0.5) * 0.5 > 0.16 ? mid : j < 0.4 ? rose : left); this.strand(g, x, yy, len, w, o); } }
        g.globalAlpha = 1;
      },
      bot(S, x) { let y = S.Y(0.6); for (let i = 1; i < S.low.length; i++) { const a = S.low[i - 1], b = S.low[i]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) y = Math.max(y, lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))); } return y; },
      hem(g, S, c0, c1, c2, len, w, dx, seed) { const { q } = S, r = U.rng(S.seed + seed), memo = {}, n = Math.round(clamp(S.w / (dx * q), 14, 190)); for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, j = r(); if (Math.abs(f) > 0.955) continue; const x = S.cx + f * S.a * 0.985, y = this.bot(S, x) - 5 * q, L = len * q * (0.72 + 0.2 * Math.sin(i * 0.55 + seed) + j * 0.42) * (1 - Math.pow(f, 8)) * (1 - f * f * 0.25), key = Math.round(y / (5 * q)) + ':' + Math.round(L / (9 * q)); let gr = memo[key]; if (!gr) { gr = memo[key] = g.createLinearGradient(0, y - 8 * q, 0, y + L); gr.addColorStop(0, rgba(c0, 0)); gr.addColorStop(0.3, c0); gr.addColorStop(0.7, c1); gr.addColorStop(1, c2); } g.fillStyle = gr; this.strand(g, x, y - 8 * q, L + 8 * q, w * q * (0.8 + j * 0.4) * (1 - Math.abs(f) * 0.25), (Math.sin(i * 0.4 + seed) * 5 + f * 6) * q); } },
      stem(g, S) { stem(g, S, this.wf); fibres(g, S, this.wf, 'rgba(70,60,130,.2)', 3); },
      under(g, S) { const P = S.P; this.hem(g, S, P.dark, P.rim, P.mid, 92, 7.6, 12, 3); this.hem(g, S, P.rim, P.mid, P.tint, 74, 7.2, 12, 7); },
      body(g, S) { form(g, S); inside(g, S, () => this.coat(g, S, (x, y) => (S.fade(x, y, 0, 46) > 0.9 ? 0 : 0.42), 1)); },
      orn(g, S) { this.coat(g, S, (x, y) => S.fade(x, y, 0, 46)); },
      front(g, S) { const P = S.P; this.hem(g, S, P.mid, P.top, P.tint, 56, 7, 13, 11); this.hem(g, S, P.top, P.spot, P.tint, 42, 6.4, 15, 17); }
    },
    // cauliflower fungus: a ball of curled ribbons, frilled all the way round
    ruffle: {
      asp: 1.28, flex: 0.34, sw: 0.27, noRim: true, padB: 20, stemAt: 0.86, v0: [0.15, 0.2, 0.26, 0.32], v1: [0.82, 0.87],
      top: [[-1, 0.66], [-0.985, 0.47], [-0.9, 0.29], [-0.74, 0.17], [-0.56, 0.1], [-0.36, 0.02], [-0.1, 0], [0.14, 0.035], [0.36, 0.03], [0.6, 0.1], [0.8, 0.22], [0.94, 0.38], [1, 0.66]],
      low: [[1, 0.66], [0.95, 0.83], [0.79, 0.94], [0.5, 0.985], [0.2, 1], [-0.2, 1], [-0.5, 0.985], [-0.79, 0.94], [-0.95, 0.83], [-1, 0.66]],
      pals: [{ hi: '#fffbe0', top: '#ffe09a', mid: '#eca24e', rim: '#a85a34', dark: '#4a2028', cool: '#ffdca0', pad: '#46201c', spot: '#fff8e0', tint: '#ffd08c', gill: '#e8b878', stem: ['#fff0cc', '#e8bc84', '#94604c'] }, { hi: '#f2fff8', top: '#a4e8d8', mid: '#46a8b4', rim: '#4a56ac', dark: '#181c54', cool: '#c8b4ff', pad: '#122250', spot: '#f2fff0', tint: '#ccb0ff', gill: '#80c4cc', stem: ['#dcfff0', '#88c4c8', '#3c5c98'] }],
      wf: (t, d, e) => 0.9 + 0.35 * Math.exp(-d) + 0.22 * Math.exp(-(e || 0) * 1.6),
      // one ribbon: it fans out of the mass, its edge ripples, and where the edge rolls over the pale underside shows
      frond(g, S, x, y, R, ang, ph, u, al, edge) {
        const { q, P } = S, N = 30, W = 1.12, rad = (a) => R * (0.9 + 0.1 * Math.sin(a * 5.3 + ph) + 0.07 * Math.sin(a * 9.1 + ph * 2.3)), at = (a, k) => [Math.sin(a) * rad(a) * k, -Math.cos(a) * rad(a) * k], arc = (f) => Array.from({ length: N + 1 }, (_, i) => f((i / N * 2 - 1) * W)), rim = arc((a) => at(a, 1));
        g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = al; g.fillStyle = rgba(P.dark, edge ? 0 : 0.34); g.beginPath(); g.moveTo(0, R * 0.2); for (const [a, b] of rim) g.lineTo(a * 1.05 + 1.5 * q, b * 1.05 - 3 * q); g.closePath(); g.fill();
        const far = clamp((u + 1) / 2, 0, 1), gr = g.createRadialGradient(0, 0, R * 0.12, 0, 0, R * 1.05); gr.addColorStop(0, rgba(P.dark, 0)); gr.addColorStop(0.2, rgba(P.dark, 0.75)); gr.addColorStop(0.42, P.rim); gr.addColorStop(0.72, P.mid); gr.addColorStop(1, far > 0.68 ? P.mid : P.top); g.fillStyle = gr; g.beginPath(); g.moveTo(0, R * 0.24); for (const [a, b] of rim) g.lineTo(a, b); g.closePath(); g.fill();
        const hi = g.createRadialGradient(0, 0, R * 0.3, 0, 0, R); hi.addColorStop(0, rgba(P.hi, 0)); hi.addColorStop(1, rgba(P.hi, far > 0.68 ? 0.34 : 0.72)); const lo = g.createRadialGradient(0, 0, R * 0.25, 0, 0, R); lo.addColorStop(0, rgba(P.dark, 0)); lo.addColorStop(1, rgba(P.rim, 0.55));
        for (let k = -4; k <= 4; k++) { const a = k * 0.25 + Math.sin(ph + k) * 0.05, w = 0.07 + 0.03 * Math.sin(ph * 3 + k * 2), [x0, y0] = at(a - w, 0.97), [x1, y1] = at(a + w, 0.97); g.fillStyle = (k + 9) % 2 ? hi : lo; g.beginPath(); g.moveTo(Math.sin(a * 0.5) * R * 0.2, -R * 0.2); g.quadraticCurveTo(Math.sin(a) * R * 0.5 - 2 * q, -Math.cos(a) * R * 0.55, x0, y0); g.lineTo(x1, y1); g.quadraticCurveTo(Math.sin(a) * R * 0.5 + 2 * q, -Math.cos(a) * R * 0.55, Math.sin(a * 0.5) * R * 0.2, -R * 0.2); g.fill(); }
        const roll = arc((a) => at(a, 1 - (0.035 + 0.13 * Math.pow(Math.max(0, Math.sin(a * 5.3 + ph + 0.7)), 1.5)))).reverse(), lg = g.createLinearGradient(-R, 0, R, 0); lg.addColorStop(0, P.spot); lg.addColorStop(0.65, P.tint); lg.addColorStop(1, P.mid); g.fillStyle = rgba(P.dark, 0.28); g.beginPath(); trace(g, [...rim, ...roll.map(([a, b]) => [a, b + 2.6 * q])]); g.fill(); g.fillStyle = lg; g.beginPath(); trace(g, [...rim, ...roll]); g.fill(); g.restore();
      },
      coat(g, S, al) {
        const { q } = S, r = U.rng(S.seed + 3), dy = 29 * q, n = Math.ceil(S.h / dy);
        for (let k = 0; k <= n; k++) { const v = 0.07 + k * dy / S.h; if (v > 1.05) break; const e = S.ext(Math.min(v, 0.98)), hw = (e[1] - e[0]) / 2 * S.a, m = Math.max(2, Math.round(hw * 2.7 / (47 * q)));
          for (let i = 0; i <= m; i++) { const u = clamp((i + (k % 2 ? 0.5 : 0)) / m * 2 - 1, -1.1, 1.02), a = r(), b = r(), c = r(); if (u > 1) continue; const [x, y, f] = S.on(clamp(u, -0.97, 0.97), Math.min(v, 0.985)), px = x + (a - 0.5) * 12 * q, py = y + (b - 0.5) * 12 * q + 8 * q, R = (37 + c * 13) * q * (0.72 + 0.28 * f), t = al(px, py - R * 0.5); if (t < 0.02) continue; this.frond(g, S, px, py, R, u * (0.55 + v * 0.75) + (a - 0.5) * 0.5, b * 9 + i, u, t, hw * (1 - Math.abs(u)) < R * 1.2 || py - S.T < R * 1.3 || v > 0.9); } }
      },
      stem(g, S) { stem(g, S, this.wf); const { P, q } = S; for (const [f, w] of [[-0.66, 0.14], [-0.28, 0.2], [0.16, 0.16], [0.56, 0.18]]) { for (const [d, al] of [[0, 0.09], [0.03, 0.08], [0.06, 0.08]]) strip(g, rgba(P.rim, al), S, this.wf, f + d, f + w + 0.06 - d, 0, 1); strip(g, rgba(P.hi, 0.28), S, this.wf, f - 0.05, f, 0, 1); } },
      under(g, S) { // the outer ring of ribbons makes the silhouette: up and out along the top, drooping round the stem below
        const { q } = S, r = U.rng(S.seed + 21), ring = (pts, step, inn, R0, dn) => { let run = step; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); run += d; if (run < step) continue; run = 0; const nx = (b[1] - a[1]) / (d || 1), ny = -(b[0] - a[0]) / (d || 1), R = (R0 + r() * 11) * q; this.frond(g, S, b[0] - nx * inn * q, b[1] - ny * inn * q, R, Math.atan2(nx, -ny) + (r() - 0.5) * 0.3, r() * 9, dn ? 0.9 : (b[0] - S.cx) / S.a, 1, true); } };
        ring(S.low, 30 * q, 26, 42, true); ring(S.top, 33 * q, 28, 42, false);
      },
      body(g, S) { fillPts(g, S.P.rim, S.poly); this.coat(g, S, (x, y) => (S.fade(x, y, 4, 40) > 0.9 ? 0 : 1)); inside(g, S, () => calm(g, S, S.P.rim, 0.12)); },
      front(g, S) { this.coat(g, S, (x, y) => S.fade(x, y, 4, 40)); }
    },
    // cage fungus: a hollow red lattice with an ember glowing inside, hatched from a torn egg
    cage: {
      asp: 1.0, flex: 0.26, sw: 0.17, padB: 14, side: 10, v0: [0.17, 0.21, 0.26, 0.32], v1: [0.7, 0.74, 0.78],
      top: [[-0.97, 0.52], [-0.985, 0.38], [-0.9, 0.24], [-0.75, 0.125], [-0.53, 0.05], [-0.27, 0.01], [0.02, 0], [0.3, 0.014], [0.56, 0.062], [0.78, 0.145], [0.925, 0.26], [0.99, 0.4], [0.98, 0.54]],
      low: [[0.98, 0.54], [0.93, 0.7], [0.79, 0.84], [0.58, 0.945], [0.3, 1], [-0.3, 1], [-0.58, 0.945], [-0.79, 0.84], [-0.92, 0.69], [-0.97, 0.52]],
      pals: [{ hi: '#ffe2a0', top: '#ff9c58', mid: '#ee4a3c', rim: '#b01c50', dark: '#4a0a34', cool: '#ffa078', pad: '#30082c', spot: '#fff0dc', in0: '#a4283c', in1: '#260626', gill: '#ffb080', stem: ['#fff6e4', '#ecccc0', '#9c6c88'], glow: 'rgba(255,140,70,A)' }, { hi: '#ffffff', top: '#efe6ff', mid: '#aea4ea', rim: '#5e50b4', dark: '#201654', cool: '#8cecff', pad: '#0c1240', spot: '#f0f6ff', in0: '#1c6c9c', in1: '#081038', gill: '#a0d8e8', stem: ['#f4fbff', '#bcc8e8', '#606ca8'], glow: 'rgba(90,230,255,A)' }],
      wf: (t, d) => 0.92 + 0.5 * Math.exp(-d * 0.9),
      // every opening of the net: a rounded, uneven five- or six-sided hole that narrows towards the edge of the ball
      holes(S) {
        const { q } = S, out = [], n = Math.max(5, Math.round(Math.PI * S.a / (66 * q))), m = Math.max(4, Math.round(S.h / (50 * q))), jit = (a, b) => (U.rng(Math.round(a * 2) * 7919 + Math.round(b * 3) * 104729 + S.seed)() - 0.5) * 0.3;
        for (let j = 0; j <= m; j++) for (let i = -1; i <= n; i++) {
          const U0 = i + (j % 2 ? 0.5 : 0) + 0.5, V0 = j, c = [[0, -2 / 3], [0.5, -1 / 3], [0.5, 1 / 3], [0, 2 / 3], [-0.5, 1 / 3], [-0.5, -1 / 3]].map(([dx, dy]) => { const a = U0 + dx, b = V0 + dy, u = clamp((a + jit(a, b)) / n * 2 - 1, -1, 1), v = clamp((b + jit(b + 50, a + 50)) / m, 0.012, 0.99); return S.on(u, v); });
          const x = c.reduce((t, p) => t + p[0], 0) / 6, y = c.reduce((t, p) => t + p[1], 0) / 6, f = c.reduce((t, p) => t + p[2], 0) / 6, w = Math.max(...c.map((p) => p[0])) - Math.min(...c.map((p) => p[0])), h = Math.max(...c.map((p) => p[1])) - Math.min(...c.map((p) => p[1])); if (w < 13 * q || h < 22 * q) continue;
          if (y < S.Y(0.17) && w < 33 * q || y < S.Y(0.06)) continue; const kx = clamp(1 - 18.5 * q * (0.4 + 0.6 * f) / w, 0.2, 1), ky = 1 - 17.5 * q / h, e = c.map((p) => [x + (p[0] - x) * kx, y + (p[1] - y) * ky]), pts = [];
          for (let k = 0; k < 6; k++) { const p1 = e[k], a = e[(k + 5) % 6], b = e[(k + 1) % 6], s0 = [lerp(p1[0], a[0], 0.36), lerp(p1[1], a[1], 0.36)], s1 = [lerp(p1[0], b[0], 0.36), lerp(p1[1], b[1], 0.36)]; for (let z = 0; z <= 5; z++) { const t = z / 5, o = 1 - t; pts.push([o * o * s0[0] + 2 * o * t * p1[0] + t * t * s1[0], o * o * s0[1] + 2 * o * t * p1[1] + t * t * s1[1]]); } }
          out.push({ x, y, pts, f, i, j });
        } return out;
      },
      stem(g, S) { stem(g, S, this.wf); fibres(g, S, this.wf, 'rgba(90,50,90,.2)', 4); },
      // the torn egg it hatched from: thick leathery flaps; the back ones stand behind the ball, the front ones hold it
      egg(g, S, front) {
        const { q, P } = S, r = U.rng(S.seed + (front ? 31 : 47)), w = S.a * 0.66, y0 = S.Y(0.925), dep = Math.min(62 * q, S.h * 0.2), n = Math.max(4, Math.round(w / (27 * q))), bot = S.B + dep * 0.62, flaps = [];
        for (let i = 0; i < n; i++) { const f0 = i / n * 2 - 1, f1 = (i + 1) / n * 2 - 1, fm = (f0 + f1) / 2, x0 = S.cx + Math.sin(f0 * 1.5) * w, x1 = S.cx + Math.sin(f1 * 1.5) * w, sag = (f) => y0 + Math.cos(f * 1.5) * (front ? 17 : -13) * q; let h = (14 + r() * 30 + Math.abs(fm) * 18) * q; const tx = lerp(x0, x1, 0.35 + r() * 0.3) + fm * 15 * q; while (front && h > 8 * q && S.edge(tx, sag(fm) - h) < 9) h -= 4 * q; flaps.push({ x0, x1, y0: sag(f0), y1: sag(f1), tx, ty: sag(fm) - h, fm, h }); }
        const col = (f) => { const c = g.createLinearGradient(S.cx - w, 0, S.cx + w, 0); if (front) { c.addColorStop(0, P.stem[0]); c.addColorStop(0.5, P.stem[0]); c.addColorStop(0.78, P.stem[1]); c.addColorStop(1, P.stem[2]); } else { c.addColorStop(0, P.stem[1]); c.addColorStop(1, P.stem[2]); } return c; }, c = col();
        const flap = (f, sh) => { const m = lerp(f.x0, f.x1, 0.5), path = (dx, k) => { g.beginPath(); g.moveTo(f.x0 - 1.2 * q + dx, f.y0 + 5 * q); const W = f.x1 - f.x0, ty = lerp(f.y0, f.ty, k); g.bezierCurveTo(f.x0 - W * 0.1 + dx, f.y0 - f.h * 0.5 * k, f.tx - W * 0.44 + dx, ty + f.h * 0.06, f.tx - W * 0.1 + dx, ty); g.bezierCurveTo(f.tx + W * 0.06 + dx, ty - 2 * q, f.tx + W * 0.1 + dx, ty + 5 * q, f.tx + W * 0.2 + dx, ty + 4 * q); g.bezierCurveTo(f.tx + W * 0.42 + dx, ty + 3 * q, f.x1 + W * 0.1 + dx, f.y1 - f.h * 0.5 * k, f.x1 + 1.2 * q + dx, f.y1 + 5 * q); g.closePath(); };
          if (sh) { g.fillStyle = rgba(P.dark, 0.38); path(3.5 * q, 1.1); g.fill(); return; } g.fillStyle = c; path(0, 1); g.fill(); if (front) { const fg = g.createLinearGradient(0, f.ty, 0, f.y0); fg.addColorStop(0, rgba(P.mid, 0.5)); fg.addColorStop(0.55, rgba(P.mid, 0)); g.fillStyle = fg; g.fill(); g.strokeStyle = rgba('#ffffff', 0.75); g.lineWidth = 2.2 * q; { const W = f.x1 - f.x0; g.beginPath(); g.moveTo(f.x0 - W * 0.04, f.y0 - f.h * 0.3); g.bezierCurveTo(f.x0 - W * 0.02, f.y0 - f.h * 0.75, f.tx - W * 0.4, f.ty + f.h * 0.06, f.tx - W * 0.1, f.ty + q); g.bezierCurveTo(f.tx + W * 0.06, f.ty - q, f.tx + W * 0.1, f.ty + 6 * q, f.tx + W * 0.2, f.ty + 5 * q); g.stroke(); } curve(g, rgba(P.stem[2], 0.3), 1.4 * q, [m, f.y0 + 3 * q], [m, f.y0 - f.h * 0.3], [f.tx, f.ty + f.h * 0.3]); } }; if (front) for (const f of flaps) flap(f, true);
        if (front) { const L = flaps[0], R = flaps[n - 1]; g.fillStyle = c; g.beginPath(); g.moveTo(L.x0, L.y0); for (const f of flaps) g.lineTo(f.x1, f.y1); g.bezierCurveTo(R.x1 + 3 * q, y0 + dep * 0.55, S.cx + S.sw * 1.1, bot - 6 * q, S.cx + S.sw * 0.5, bot + 12 * q); g.lineTo(S.cx - S.sw * 0.5, bot + 12 * q); g.bezierCurveTo(S.cx - S.sw * 1.1, bot - 6 * q, L.x0 - 3 * q, y0 + dep * 0.55, L.x0, L.y0); g.fill();
          g.save(); g.clip(); const sh = g.createLinearGradient(0, y0 + 24 * q, 0, bot + 12 * q); sh.addColorStop(0, rgba(P.stem[2], 0)); sh.addColorStop(1, rgba(P.stem[2], 0.75)); g.fillStyle = sh; g.fillRect(S.cx - w * 1.2, y0 - 20 * q, w * 2.4, dep * 2); for (const f of flaps) curve(g, rgba(P.stem[2], 0.4), 1.6 * q, [f.x1, f.y1 + 5 * q], [lerp(f.x1, S.cx, 0.12), y0 + dep * 0.6], [lerp(f.x1, S.cx, 0.72), bot + 10 * q]); g.restore(); }
        for (const f of flaps) flap(f, false);
      },
      under(g, S) { this.egg(g, S, false); },
      body(g, S) {
        const { q, P } = S, H = this.holes(S), path = (dx, dy, k = 1) => { g.beginPath(); for (const h of H) trace(g, h.pts.map(([x, y]) => [lerp(h.x, x, k) + dx * h.f, lerp(h.y, y, k) + dy])); };
        form(g, S); inside(g, S, () => {
          // spongy bars: a soft ridge light along the middle, a lit lower lip on every hole
          g.lineJoin = 'round'; g.strokeStyle = rgba(P.rim, 0.42); g.lineWidth = 8 * q; path(0, 0); g.stroke(); g.strokeStyle = rgba(P.rim, 0.4); g.lineWidth = 3.6 * q; g.stroke();
          g.strokeStyle = rgba(P.hi, 0.85); g.lineWidth = 2.6 * q; path(1.4 * q, 2.4 * q, 1.03); g.stroke(); g.fillStyle = P.rim; path(0, 0); g.fill(); // inner wall of the bars
          g.save(); path(2.6 * q, 4.2 * q, 0.93); g.clip(); const cy = S.Y(0.62), ig = g.createRadialGradient(S.cx, cy, 4, S.cx, cy, Math.max(S.a, S.h * 0.62)); ig.addColorStop(0, P.in0); ig.addColorStop(0.3, P.in0); ig.addColorStop(0.95, P.in1); ig.addColorStop(1, P.in1); g.fillStyle = ig; g.fillRect(S.cx - S.a * 1.1, S.T - 10 * q, S.w * 1.1, S.h * 1.1);
          g.strokeStyle = rgba(P.mid, 0.2); g.lineWidth = 9 * q; g.beginPath(); for (const h of H) trace(g, h.pts.map(([x, y]) => [x + 27 * q * h.f, y + 23 * q])); g.stroke(); g.restore(); // the far side of the net, seen through the holes
          calm(g, S, P.in1, 0.075, [30, 23, 16, 9]); for (const h of H) if ((h.i * 5 + h.j * 3) % 6 === 0 && S.edge(h.x, h.y) > 16) S.spots.push({ x: h.x + 2 * q, y: h.y + 4 * q, sz: 3.6 * q, ph: S.r() * TAU });
          const sd = g.createLinearGradient(S.cx, 0, S.cx + S.a, 0); sd.addColorStop(0, rgba(P.dark, 0)); sd.addColorStop(1, rgba(P.dark, 0.5)); g.fillStyle = sd; g.fillRect(S.cx, S.T, S.a * 1.1, S.h); crescent(g, S, rgba(P.cool, 0.6), -4 * q, -2 * q);
        });
      },
      orn(g, S) { // the bars glow up again away from the icons: dark inner wall, round body, ridge light
        const { q, P } = S; g.lineJoin = 'round'; for (const h of this.holes(S)) {
          const al = S.fade(h.x, h.y, 2, 44); if (al < 0.03) continue; const ring = (k, dx, dy) => { g.beginPath(); trace(g, h.pts.map(([x, y]) => [lerp(h.x, x, k) + dx * q * h.f, lerp(h.y, y, k) + dy * q])); g.stroke(); }, far = clamp((h.x - S.cx) / S.a, 0, 1);
          g.globalAlpha = al * 0.85; g.fillStyle = rgba(P.in1, 0.6); g.beginPath(); trace(g, h.pts); g.fill(); g.strokeStyle = far > 0.55 ? P.mid : P.top; g.lineWidth = 6.5 * q; ring(1.17, 0, 0); g.strokeStyle = P.rim; g.lineWidth = 2.6 * q; ring(0.99, 0.6, 1.2); g.strokeStyle = rgba(P.hi, 0.7 - far * 0.45); g.lineWidth = 2.4 * q; ring(1.17, -0.8, -1);
        } g.globalAlpha = 1;
      },
      front(g, S) { this.egg(g, S, true); }
    },
    // elfin saddle: two raised lobes with a dip between them, edges rolled out, on a fluted column
    saddle: {
      asp: 1.35, flex: 0.25, sw: 0.24, padB: 4, stemAt: 0.8, v0: [0.3, 0.34, 0.39, 0.45], v1: [0.76, 0.8, 0.84],
      top: [[-1, 0.62], [-1, 0.36], [-0.9, 0.1], [-0.7, 0], [-0.47, 0.055], [-0.22, 0.2], [0.02, 0.255], [0.25, 0.185], [0.48, 0.03], [0.72, -0.04], [0.92, 0.09], [1, 0.36], [1, 0.62]],
      low: [[1, 0.62], [0.96, 0.84], [0.82, 0.98], [0.6, 1], [0.38, 0.92], [0.18, 0.86], [0, 0.85], [-0.18, 0.865], [-0.38, 0.93], [-0.6, 1.0], [-0.82, 0.97], [-0.96, 0.84], [-1, 0.62]],
      pals: [{ hi: '#c4dcff', top: '#6484e8', mid: '#383eac', rim: '#8430a4', dark: '#180e4c', cool: '#ff94d8', pad: '#120e4a', spot: '#ffdc94', gill: '#f0a070', stem: ['#ffe8d8', '#dcb0b8', '#80587c'] }, { hi: '#ffe8c0', top: '#e89458', mid: '#a84c48', rim: '#287c84', dark: '#1c2844', cool: '#7cf0e0', pad: '#341a30', spot: '#c4fff0', gill: '#58c0b4', stem: ['#fff0d4', '#dcbc98', '#80706c'] }],
      wf: (t, d) => 0.86 + 0.4 * Math.exp(-d * 1.1),
      stem(g, S) { const { q, P } = S, wf = this.wf; stem(g, S, wf); for (const [f, w] of [[-0.55, 0.16], [-0.1, 0.2], [0.34, 0.18], [0.72, 0.12]]) { strip(g, rgba(P.dark, 0.3), S, wf, f, f + w, 0.04, 0.97); strip(g, rgba(P.hi, 0.5), S, wf, f - 0.06, f, 0.04, 0.97); } const n = Math.min(9, S.len / (70 * q)); for (let i = 1; i < n; i++) { const p = S.at(i / n), hw = hwAt(S, wf, i / n); oval(g, rgba(P.dark, 0.55), p[0] + (i % 2 ? -0.32 : 0.16) * hw, p[1], hw * 0.13, 12 * q); } },
      under(g, S) { const { q, P } = S; fillPts(g, P.gill, S.poly.map(([x, y]) => [x, y + (y > S.T + S.h * 0.5 ? 9 : 0) * q])); fillPts(g, rgba(P.dark, 0.35), S.poly.map(([x, y]) => [x + 3 * q, y + (y > S.T + S.h * 0.5 ? 4 : 0) * q])); },
      body(g, S) { form(g, S); const { q, P } = S; inside(g, S, () => { for (const [s, k] of [[-1, 1], [1, 0.7]]) { const cx = S.cx + s * S.a * 0.66, gr = g.createRadialGradient(cx - S.a * 0.08, S.Y(0.2), 2, cx, S.Y(0.3), S.a * 0.42); gr.addColorStop(0, rgba(P.hi, 0.5 * k)); gr.addColorStop(1, rgba(P.hi, 0)); g.fillStyle = gr; g.fillRect(cx - S.a * 0.5, S.T - 20 * q, S.a, S.h); curve(g, rgba(P.dark, 0.4), 6 * q, [S.cx + s * S.a * 0.12, S.Y(0.22)], [S.cx + s * S.a * 0.36, S.Y(0.5)], [S.cx + s * S.a * 0.36, S.Y(0.95)]); curve(g, rgba(P.hi, 0.35), 2.2 * q, [S.cx + s * S.a * 0.12 - 5 * q, S.Y(0.22)], [S.cx + s * S.a * 0.36 - 5 * q, S.Y(0.5)], [S.cx + s * S.a * 0.36 - 5 * q, S.Y(0.95)]); } }); },
      orn(g, S) { const { q, P, r } = S; for (let i = 0; i < 46; i++) { const f = r() * 1.9 - 0.95, x = S.cx + f * S.a, y = S.Y(0.05 + r() * 0.9), z = (1.6 + r() * 3) * q; if (Math.abs(f) < 0.3 && y < S.Y(0.32) || !S.free(x, y, 8)) continue; oval(g, rgba(P.spot, 0.85), x, y, z, z * 0.8); } },
      front(g, S) { const { q, P } = S; line(g, P.spot, 3.6 * q, S.low.filter(([, y]) => y > S.T + S.h * 0.7).map(([x, y]) => [x, y - 1 * q])); }
    },
    // sulphur tuft: a smooth lamp-like cap with a whole family of smaller ones sprouting from the same stem
    tuft: {
      asp: 1.5, flex: 0.4, sw: 0.13, top: mirror([[1, 1], [1.0, 0.86], [0.93, 0.64], [0.7, 0.34], [0.36, 0.1], [0.14, 0.02], [0, 0]]),
      pals: [{ hi: '#fdffbc', top: '#dcf056', mid: '#70c44c', rim: '#1c9070', dark: '#0c4044', cool: '#b0ffb0', pad: '#0c4030', spot: '#ff9c3c', gill: '#d8f0a0', stem: ['#fbffc8', '#c4dc88', '#5c9068'] }, { hi: '#fff4d0', top: '#ffc478', mid: '#f47c6c', rim: '#a83c8c', dark: '#501850', cool: '#ffc0dc', pad: '#561838', spot: '#a02c5c', gill: '#ffd8c4', stem: ['#fff0dc', '#ecb8a4', '#946078'] }],
      wf: (t, d) => 0.86 + 0.6 * Math.exp(-d * 0.8),
      stem(g, S) {
        const { q, r } = S, wf = this.wf, n = S.len < 90 * q ? 0 : S.len < 220 * q ? 2 : 5;
        for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, up = Math.min(S.len * (0.62 - i * 0.105), (330 - i * 52) * q), w = (74 - i * 7 + r() * 14) * q, off = s * (S.sw * 0.5 + (44 + (i % 3) * 20) * q); if (up < 26 * q) break; const p = S.at(0.985), tx = p[0] + off, ty = S.gy - up, P = S.P, k = S.sw * 0.3 + 3 * q;
          g.lineCap = 'round'; curve(g, P.stem[2], k + 3 * q, [p[0] + s * S.sw * 0.25, S.gy], [tx, S.gy - up * 0.3], [tx, ty]); curve(g, P.stem[1], k, [p[0] + s * S.sw * 0.25 - q, S.gy], [tx - q, S.gy - up * 0.3], [tx - q, ty]); curve(g, P.stem[0], k * 0.4, [p[0] + s * S.sw * 0.25 - k * 0.2, S.gy], [tx - k * 0.2, S.gy - up * 0.3], [tx - k * 0.2, ty]); g.lineCap = 'butt';
          const f = make('tuft', S.sp.pals.indexOf(P), { cx: tx, a: w / 2, T: ty - w * 0.5, H: w * 0.56, B: ty + w * 0.06 }, ty + w * 0.06, 5 + i, [], { q: q * 0.55, lean: 0 }); gills(g, f, { ry: 5 * q }); f.sp.body(g, f); rimLight(g, f); }
        stem(g, S, wf); fibres(g, S, wf, 'rgba(50,100,40,.24)', 3);
      },
      under: (g, S) => gills(g, S),
      body(g, S) { form(g, S); const { q, P } = S; inside(g, S, () => { const R = Math.min(S.a * 0.62, S.h * 0.95), gr = g.createRadialGradient(S.cx, S.T, 2, S.cx, S.T, R); gr.addColorStop(0, rgba(P.spot, 0.95)); gr.addColorStop(0.35, rgba(P.spot, 0.5)); gr.addColorStop(1, rgba(P.spot, 0)); g.fillStyle = gr; g.fillRect(S.cx - R, S.T - 4, R * 2, R + 4); const n = Math.round(clamp(S.w / (15 * q), 8, 90)); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = S.on(u, 0.86), b = S.on(u, 1); line(g, rgba(P.hi, 0.4), 1.6 * q, [[a[0], a[1]], [b[0], b[1]]]); } }); }
    },
    // oyster cluster: a bouquet of overlapping shells, each with its own ribs and pale lip
    oyster: {
      asp: 1.55, flex: 0.27, sw: 0.2, padB: 14, v0: [0.2, 0.25, 0.3, 0.36], v1: [0.76, 0.8, 0.84],
      top: [[-1, 0.58], [-0.975, 0.42], [-0.88, 0.26], [-0.71, 0.125], [-0.47, 0.03], [-0.2, 0], [0.1, 0.02], [0.38, 0.055], [0.64, 0.135], [0.84, 0.275], [0.96, 0.44], [1, 0.6]],
      low: [[1, 0.6], [0.985, 0.74], [0.9, 0.85], [0.76, 0.91], [0.6, 0.875], [0.42, 0.945], [0.21, 1.0], [0.01, 0.95], [-0.17, 0.9], [-0.37, 0.975], [-0.58, 0.985], [-0.74, 0.905], [-0.9, 0.855], [-0.985, 0.74], [-1, 0.58]],
      pals: [{ hi: '#fff0e4', top: '#ffb8a8', mid: '#ee7488', rim: '#b44a88', dark: '#521a50', cool: '#ffd0e4', pad: '#58183c', spot: '#fff2e2', tint: '#ffd2b0', gill: '#ffd8c0', stem: ['#fff0dc', '#f0bcb0', '#a0607c'] }, { hi: '#f0f6ff', top: '#9cb4dc', mid: '#5c74b4', rim: '#4c4488', dark: '#1a1c4c', cool: '#c4e4ff', pad: '#141a48', spot: '#f4f0e4', tint: '#c8bce8', gill: '#f0e6d4', stem: ['#fbf4e6', '#d0c8c8', '#706c94'] }],
      wf: (t, d) => 0.8 + 0.5 * Math.exp(-d * 1.1),
      // gills start under the wavy lip and run down onto the stem at (x, y), half width w
      gillsTo(g, S, x, y, w) {
        const { q, P } = S, L = S.low.filter((_, i) => i % 2 === 0), n = L.length, to = (i) => [x + w * (1 - i / (n - 1) * 2), y], mid = (p, e) => [lerp(p[0], e[0], 0.62), lerp(p[1], e[1], 0.34)]; const a = S.low[0], b = S.low[S.low.length - 1];
        const shape = () => { g.beginPath(); trace(g, S.low); g.lineTo(b[0], b[1]); g.moveTo(b[0] + S.w * 0.05, b[1] + S.h * 0.22); g.bezierCurveTo(lerp(b[0], x, 0.35), S.B + 12 * q, x - w * 1.5, lerp(S.B, y, 0.35), x - w, y); g.lineTo(x + w, y); g.bezierCurveTo(x + w * 1.5, lerp(S.B, y, 0.35), lerp(a[0], x, 0.35), S.B + 12 * q, a[0] - S.w * 0.05, a[1] + S.h * 0.22); g.closePath(); };
        const gr = g.createLinearGradient(0, S.Y(0.85), 0, y); gr.addColorStop(0, P.rim); gr.addColorStop(0.3, P.gill); gr.addColorStop(0.72, P.stem[1]); gr.addColorStop(1, rgba(P.stem[1], 0)); g.fillStyle = gr; shape(); g.fill(); g.save(); shape(); g.clip();
        const fade = (c, al) => { const l = g.createLinearGradient(0, S.B, 0, y); l.addColorStop(0, rgba(c, al)); l.addColorStop(0.6, rgba(c, al)); l.addColorStop(1, rgba(c, 0)); return l; }, dk = fade(P.rim, 0.42), lt = fade(P.hi, 0.7), m = Math.round(clamp(S.w / (6.5 * q), 16, 150)); for (let i = 0; i <= m; i++) { const u = i / m, p = S.low[Math.round(u * (S.low.length - 1))], e = [x + w * (1 - u * 2), y + 4 * q], c = [lerp(p[0], e[0], 0.66), lerp(p[1], e[1], 0.3) + 6 * q]; curve(g, i % 2 ? dk : lt, (i % 2 ? 1.7 : 1.3) * q, p, c, e); }
        for (const [d, al] of [[34, 0.12], [22, 0.16], [11, 0.24]]) line(g, rgba(P.dark, al), d * q, S.low); const sd = g.createLinearGradient(x + w * 0.4, 0, S.cx + S.a, 0); sd.addColorStop(0, rgba(P.dark, 0)); sd.addColorStop(1, rgba(P.dark, 0.5)); g.fillStyle = sd; g.fillRect(x + w * 0.4, S.T, S.w, lerp(S.B, y, 0.6) - S.T); g.restore();
      },
      // a smaller cap of the same cluster whose gills run to the shared stem at (x, y)
      kin(g, S, cx, T, w, flip, x, y, n, rot = 0, deep = 0) {
        const h = w / 1.62, f = make('oyster', this.pals.indexOf(S.P), { cx: 0, a: w / 2, T, H: h, B: T + h }, y, S.seed + n, [], { q: S.q * clamp(w / (250 * S.q), 0.45, 0.8), lean: 0 }), m = flip ? -1 : 1; g.save(); g.translate(x, y); g.rotate(rot); g.translate(cx - x, -y); g.scale(m, 1); this.gillsTo(g, f, (x - cx) * m, y, Math.min(9 * S.q, w * 0.07)); this.body(g, f); if (deep) inside(g, f, () => { const d = g.createLinearGradient(0, T, 0, T + h * 0.62); d.addColorStop(0, rgba(S.P.dark, 0.08)); d.addColorStop(0.35, rgba(S.P.dark, 0.2)); d.addColorStop(1, rgba(S.P.dark, deep)); g.fillStyle = d; g.fillRect(-w, T - 5, w * 2, h * 1.2); }); rimLight(g, f); g.restore();
      },
      stem(g, S) { stem(g, S, this.wf); fibres(g, S, this.wf, 'rgba(90,40,90,.2)', 5); },
      under(g, S) {
        const { q, P } = S, k = S.room / 74, sx = (y) => S.at(clamp((y - S.stemTop) / Math.max(1, S.len), 0, 1))[0]; g.lineJoin = 'round';
        if (k > 0.3) { const up = 56 * q * k; const y0 = S.Y(0.85); this.kin(g, S, S.cx, S.T - up * 0.95, S.a * 1.1, true, S.cx, y0, 5, 0.1, 0.85); this.kin(g, S, S.cx, S.T - up * 0.5, S.a * 1.02, false, S.cx, y0, 9, -0.55, 0.7); this.kin(g, S, S.cx, S.T - up * 0.38, S.a * 0.94, true, S.cx, y0, 14, 0.66, 0.78); }
        const reach = Math.min(S.len * 0.5, 96 * q); // younger caps step down the stem, left and right in turn
        for (const [dy, w, s] of [[38, 150, 1], [92, 132, -1], [158, 104, 1], [206, 82, -1]]) { if (S.len < (dy + 105) * q) continue; const y = S.B + dy * q, x = sx(y + 62 * q); this.kin(g, S, x + s * (S.sw * 0.3 + w * 0.4 * q), y, w * q, s > 0, x + s * S.sw * 0.12, Math.min(S.gy - 6 * q, y + (w * 0.62 + 46) * q), dy); }
        this.gillsTo(g, S, sx(S.B + reach), S.B + Math.max(6 * q, reach), S.sw * 0.5);
      },
      body(g, S) {
        const { q, P } = S, ax = S.X(-0.12), ay = S.Y(0.2), R = Math.hypot(S.a, S.h * 0.8), n = S.low.length; form(g, S, { end: P.rim });
        inside(g, S, () => {
          const rg = (c, al, a, b) => { const r = g.createRadialGradient(ax, ay, 2, ax, ay, R); r.addColorStop(a, rgba(c, 0)); r.addColorStop(b, rgba(c, al)); return r; }, seg = (i0, i1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(ax, ay); for (let i = i0; i <= i1; i++) g.lineTo(S.low[Math.min(n - 1, i)][0], S.low[Math.min(n - 1, i)][1] + 6 * q); g.closePath(); g.fill(); };
          // the skin follows the waves of the lip: every bulge catches light, every dip falls into shade, both melt into the smooth crown
          const lit = rg(P.hi, 0.3, 0.35, 1), dim = rg(P.dark, 0.3, 0.35, 1); for (let i = 2; i < n - 2; i++) { const s = S.low[i + 1][1] - S.low[i - 1][1]; const al = Math.min(1, Math.abs(s) / (2.2 * q)) * Math.pow(Math.sin(Math.PI * i / (n - 1)), 1.4) * 0.6; if (al > 0.02) { g.globalAlpha = al; seg(i - 1, i + 1, s > 0 ? lit : dim); } } g.globalAlpha = 1;
          const m = Math.round(clamp(S.w / (9 * q), 14, 110)), r = U.rng(S.seed + 2); for (let i = 0; i <= m; i++) { const p = S.low[Math.round(i / m * (n - 1))], a = 0.35 + r() * 0.35, b = 0.86 + r() * 0.14; line(g, i % 3 ? rgba(P.dark, 0.11) : rgba(P.hi, 0.2), 1.3 * q, [[lerp(ax, p[0], a), lerp(ay, p[1], a)], [lerp(ax, p[0], b), lerp(ay, p[1], b)]]); }
          // pale thin margin and rolled lip, both dying away towards the shoulders
          const band = (d, c, off = 0) => { const L = S.low.map(([x, y], i) => { const t = Math.pow(Math.sin(Math.PI * clamp(i / (n - 1), 0, 1)), 0.6), k = Math.hypot(ax - x, ay - y) || 1; return [[x + (ax - x) / k * off * q * t, y + (ay - y) / k * off * q * t], [x + (ax - x) / k * (off + d) * q * t, y + (ay - y) / k * (off + d) * q * t]]; }); fillPts(g, c, [...L.map((l) => l[0]), ...L.map((l) => l[1]).reverse()]); };
          for (const [d, al] of [[34, 0.1], [26, 0.11], [18, 0.14], [11, 0.2]]) band(d, rgba(P.tint, al));
          const gl = g.createRadialGradient(S.X(-0.45), S.Y(0.2), 2, S.X(-0.45), S.Y(0.2), S.a * 0.55); gl.addColorStop(0, rgba(P.hi, 0.55)); gl.addColorStop(1, rgba(P.hi, 0)); g.fillStyle = gl; g.fillRect(S.cx - S.a, S.T, S.w, S.h);
          band(4, rgba(P.rim, 0.4), 4); band(4.6, P.spot);
        });
      }
    },
    // spiral club: a tall flame-shaped club wound with a candy ribbon and strings of dew pearls
    club: {
      asp: 0.6, flex: 0.44, sw: 0.44, padB: 30, v0: [0.12, 0.18, 0.24, 0.3], blend: true, top: mirror([[0.52, 1], [0.64, 0.92], [0.86, 0.74], [1, 0.46], [0.94, 0.24], [0.66, 0.08], [0.3, 0.015], [0, 0]]),
      pals: [{ hi: '#fff4b4', top: '#ffcc5c', mid: '#f8885c', rim: '#e04c84', dark: '#5c1858', cool: '#ffc4ec', pad: '#4c1450', spot: '#fffbe0', tint: '#7a3cc4', gill: '#d86c94', stem: ['#f89cb8', '#d45494', '#7c2c74'] }, { hi: '#e8ffe4', top: '#98f0c0', mid: '#3cb8c0', rim: '#3c6cd0', dark: '#142460', cool: '#c4e0ff', pad: '#0c285c', spot: '#ffffff', tint: '#2c3ca4', gill: '#6cb0dc', stem: ['#90b8f4', '#4c74cc', '#283c88'] }],
      wf: (t, d) => 1 + 0.3 * Math.exp(-d) - 0.12 * Math.sin(t * Math.PI),
      stem(g, S) { const { q, P } = S, wf = this.wf; stem(g, S, wf, { noShadow: true }); this.wind(g, S, (f, y) => { const t = (y - S.stemTop) / Math.max(1, S.len); if (t < 0 || t > 1) return null; const p = S.at(t); return [p[0] + f * hwAt(S, wf, t), y]; }, S.gy, 0.5); },
      wind(g, S, at, end, al) { const { q, P } = S, step = clamp(S.w * 0.36, 44 * q, 96 * q), slope = step * 0.62; for (let y = S.T - step; y < end + step; y += step) { const L = [], R = []; for (let i = 0; i <= 14; i++) { const f = i / 7 - 1, yy = y + slope * (0.5 + 0.5 * Math.sin(f * Math.PI / 2)) , a = at(f, yy), b = at(f, yy + step * 0.42); if (a) L.push(a); if (b) R.unshift(b); } if (L.length > 2 && R.length > 2) { fillPts(g, rgba(P.tint, al), [...L, ...R]); line(g, rgba(P.hi, al * 0.9), 2.2 * q, L); } } },
      under() {}, body(g, S) { form(g, S, { end: S.P.stem[1] }); inside(g, S, () => this.wind(g, S, (f, y) => { const v = (y - S.T) / S.h; if (v < 0 || v > 1.02) return null; const e = S.ext(v); return [S.cx + (f < 0 ? -e[0] : e[1]) * f * S.a * 1.02, y]; }, S.B, 0.5)); },
      orn(g, S) { const { q, P } = S, step = clamp(S.w * 0.36, 44 * q, 96 * q), slope = step * 0.62; for (let y = S.T - step + step * 0.71; y < S.B; y += step) for (let i = 1; i < 12; i++) { const f = i / 6 - 1, yy = y + slope * (0.5 + 0.5 * Math.sin(f * Math.PI / 2)), v = (yy - S.T) / S.h; if (v < 0.03 || v > 0.97) continue; const e = S.ext(v), x = S.cx + Math.sin(f * Math.PI / 2) * (f < 0 ? -e[0] : e[1]) * S.a * 0.95, z = (i % 2 ? 4.6 : 3) * q; if (!S.free(x, yy, 9)) continue; oval(g, rgba(P.dark, 0.45), x + 1.4 * q, yy + 2 * q, z, z); oval(g, P.spot, x, yy, z * 0.94, z); oval(g, '#ffffff', x - z * 0.3, yy - z * 0.3, z * 0.34, z * 0.34); } }
    }
  };
  const KINDS = Object.keys(SP);
  for (const k of KINDS) { // outline + inner extent of every height, once
    const sp = SP[k]; sp.kind = k; sp.nTop = smooth(sp.top); sp.nLow = sp.low ? smooth(sp.low) : [];
    const poly = [...sp.nTop, ...sp.nLow]; sp.rows = Array.from({ length: 51 }, (_, i) => {
      const y = clamp(i / 50, 0.004, 0.996), xs = []; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }
      const l = xs.filter((x) => x < 0.02), r = xs.filter((x) => x >= 0.02); return r.length % 2 ? [Math.max(...l), Math.min(...r)] : [0, 0];
    });
  }
  const extOf = (sp, v) => { const f = clamp(v, 0, 1) * 50, i = Math.min(49, Math.floor(f)), t = f - i, a = sp.rows[i], b = sp.rows[i + 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };

  // ------------------------------------------------------------ fitting a species round a group of icons
  // icon + label boxes; every box must lie inside the cap
  const boxOf = (ic) => [ic.cx - 42, ic.cy - 32, ic.cx + 42, ic.cy + 66];
  function fit(sp, boxes, others) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of boxes) { x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
    const cx = (x0 + x1) / 2, need = (x1 - x0 + 40) * (y1 - y0 + 30); let best = null;
    for (const v1 of sp.v1 || [1]) for (const v0 of sp.v0 || [0.1, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52]) {
      const pb = sp.padB == null ? 14 : sp.padB, H = (y1 + pb - y0 + 8) / (v1 - v0), T = y0 - 8 - v0 * H; let a0 = 0;
      for (const m of [9, 22, 38, 58]) {
        let a = 0; for (const b of boxes) for (const y of [b[1], (b[1] + b[3]) / 2, b[3]]) { const e = extOf(sp, (y - T) / H); a = Math.max(a, (b[2] + m + (sp.side || 0) - cx) / Math.max(0.03, e[1]), (cx - b[0] + m + (sp.side || 0)) / Math.max(0.03, -e[0])); }
        if (a === a0) continue; a0 = a; const w = a * 2, asp = Math.log(w / H / sp.asp) / sp.flex;
        let c = asp * asp + Math.max(0, w * H / need - 1.8) * 0.65 + Math.max(0, 205 - w) / 45 + Math.max(0, 150 - H) / 40;
        for (const b of others) { let ov = 0; for (let k = 0; k < 4; k++) { const y = lerp(b[1], b[3], (k + 0.5) / 4), v = (y - T) / H; if (v < 0 || v > 1) continue; const e = extOf(sp, v); ov += Math.max(0, Math.min(b[2], cx + e[1] * a) - Math.max(b[0], cx + e[0] * a)) / 84 / 4; } c += ov * 9; }
        if (T < 0) c += -T / H * 1.6; if (sp.crown && T < 60) c += 1.5;
        if (!best || c < best.cost) best = { cx, a, T, H, B: T + H, cost: c };
      }
    }
    return best;
  }
  let memo = { key: '', plan: null }, prev = new Map();
  // groups (U.clusters) -> [{ kind, pal, fit }] : best shape for each group, every species once before any repeats
  function plan(groups) {
    const key = groups.map((c) => c.seed + ':' + c.icons.map((i) => Math.round(i.cx) + ',' + Math.round(i.cy)).join(' ')).join('|'); if (memo.key === key) return memo.plan;
    const boxes = groups.map((c) => c.icons.map(boxOf)), used = {}, out = [], got = [];
    for (const gi of groups.map((_, i) => i).sort((a, b) => groups[b].n - groups[a].n || groups[a].seed - groups[b].seed)) {
      const c = groups[gi], others = boxes.flatMap((b, i) => (i === gi ? [] : b)), rr = U.rng(c.seed + 77), was = prev.get(c.seed); let best = null;
      for (const kind of KINDS) {
        const f = fit(SP[kind], boxes[gi], others), luck = rr() * 1.6; let cost = f.cost + luck + (used[kind] || 0) * 14 - (was === kind ? 1.8 : 0);
        for (const o of got) if (o.kind === kind) cost += 4 * Math.max(0, 1 - Math.abs(o.x - f.cx) / 700);
        if (!best || cost < best.cost) best = { kind, fit: f, cost };
      }
      best.pal = (used[best.kind] || 0) % SP[best.kind].pals.length; used[best.kind] = (used[best.kind] || 0) + 1; got.push({ kind: best.kind, x: best.fit.cx }); out[gi] = best;
    }
    prev = new Map(groups.map((c, i) => [c.seed, out[i].kind])); memo = { key, plan: out }; return out;
  }
  // everything a painter needs to know about one mushroom
  // calms a busy skin under the icon group: widening rounded copies of the group's outline, so there is no visible frame
  function calm(g, S, c, al, ds = [54, 47, 40, 33, 26, 19, 12, 5]) {
    if (!S.hull.length) return; g.fillStyle = rgba(c, al);
    for (const d of ds) { g.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, dx = Math.cos(a), dy = Math.sin(a); let b = null, m = -1e9; for (const p of S.hull) { const v = p[0] * dx + p[1] * dy; if (v > m) { m = v; b = p; } } const x = b[0] + dx * d * S.q, y = b[1] + dy * d * S.q; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); g.fill(); }
  }
  // convex outline round all icons and labels; edge() is the distance to it (negative inside), so details leave one calm
  // area for the group and never stand as islands between two icons
  function hullOf(icons) {
    const p = icons.flatMap((i) => [[i.cx - 43, i.cy - 33], [i.cx + 43, i.cy - 33], [i.cx + 43, i.cy + 66], [i.cx - 43, i.cy + 66]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = (l) => { const h = []; for (const q of l) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break; h.pop(); } h.push(q); } h.pop(); return h; };
    return p.length ? [...side(p), ...side(p.slice().reverse())] : [];
  }
  function edgeOf(h, x, y) {
    if (!h.length) return 1e4; let d = 1e9, inn = true;
    for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t)); if (ex * (y - a[1]) - ey * (x - a[0]) < 0) inn = false; }
    return inn ? -d : d;
  }
  function make(kind, pal, f, gy, seed, icons = [], o = {}) {
    const sp = SP[kind], S = { sp, kind, P: sp.pals[pal % sp.pals.length], cx: f.cx, a: f.a, w: f.a * 2, T: f.T, h: f.H, B: f.B, gy, r: U.rng(seed), spots: [], icons, q: o.q || 1 };
    const rip = sp.ripple ? sp.ripple * S.q : 0, px = (p, i) => { const k = rip * Math.sin(i * 1.35 + seed); return [f.cx + p[0] * f.a + p[0] * k, f.T + p[1] * f.H + (p[1] < 0.3 ? k * 0.6 : 0)]; };
    const lift = sp.low ? 0 : Math.min(9 * S.q, f.a * 0.03); // the near rim bows up a little: we look from below
    S.top = sp.nTop.map(px); S.low = sp.low ? sp.nLow.map((p) => [f.cx + p[0] * f.a, f.T + p[1] * f.H]) : []; S.lo = [S.top[0][0], S.top[S.top.length - 1][0]];
    S.rimY = (x) => { const u = clamp((x - S.lo[0]) / (S.lo[1] - S.lo[0]) * 2 - 1, -1, 1); return S.B - (1 - u * u) * lift; };
    if (!sp.low) for (let i = 1; i < 14; i++) { const x = lerp(S.lo[1], S.lo[0], i / 14); S.low.push([x, S.rimY(x)]); }
    S.poly = [...S.top, ...S.low]; S.X = (x) => f.cx + x * f.a; S.Y = (y) => f.T + y * f.H; S.ext = (v) => extOf(sp, v);
    S.on = (u, v) => { const e = extOf(sp, v), m = (e[0] + e[1]) / 2, hw = (e[1] - e[0]) / 2, s = Math.sin(u * Math.PI / 2); return [f.cx + (m + s * hw) * f.a, f.T + v * f.H - (1 - s * s) * Math.min(9 * S.q, hw * f.a * 0.05) + Math.min(4 * S.q, hw * f.a * 0.02), Math.cos(u * Math.PI / 2)]; };
    S.seed = seed; const hull = hullOf(icons); S.hull = hull; S.edge = (x, y) => edgeOf(hull, x, y); S.free = (x, y, pad) => S.edge(x, y) > pad - 6;
    S.fade = (x, y, a, b) => { const t = clamp((S.edge(x, y) - a * S.q) / ((b - a) * S.q), 0, 1); return t * t * (3 - 2 * t); };
    S.sw = sp.blend ? sp.sw * S.w * 0.98 : clamp(sp.sw * S.w, 12 * S.q, (sp.sw > 0.2 ? 110 : 74) * S.q); S.stemTop = sp.stemAt ? f.T + sp.stemAt * f.H : S.B - 6 * S.q; S.len = Math.max(0, gy + 3 - S.stemTop);
    const lean = o.lean != null ? o.lean : (S.r() - 0.5) * Math.min(S.w * 0.18, S.len * 0.16), bow = (S.r() - 0.5) * Math.min(26 * S.q, S.len * 0.07) * (sp.bow || 1);
    S.at = (t) => [f.cx + lean * t * t + Math.sin(t * Math.PI) * bow, S.stemTop + S.len * t]; S.foot = f.cx + lean; S.room = clamp(o.room == null ? 74 : o.room, 0, 74); return S;
  }
  const back = (g, S) => { g.lineJoin = 'round'; S.sp.stem(g, S); S.sp.under(g, S); S.sp.body(g, S); };
  const face = (g, S) => { if (S.sp.orn) inside(g, S, () => S.sp.orn(g, S)); if (!S.sp.noRim) rimLight(g, S); if (S.sp.front) S.sp.front(g, S); };
  // a free-standing mushroom (backdrop giants): foot at (x, base), total height h, cap width w
  function whole(g, kind, pal, x, base, h, w, lean, seed) {
    const sp = SP[kind], H = Math.min(w / sp.asp, h * 0.62), S = make(kind, pal, { cx: x + lean, a: w / 2, T: base - h, H, B: base - h + H }, base, seed, [], { q: w / 260, lean: -lean }); g.save(); back(g, S); face(g, S); g.restore(); return S;
  }
  // a tiny one: the species' own outline with one shade and a hint of its markings; s = height
  const MARK = { agaric: 'dots', witch: 'dots', inkcap: 'ink', morel: 'pits', chanterelle: 'ribs', parasol: 'dots', veil: 'dots', bracket: 'bands', bolete: 'gloss', coral: 'tips', pixie: 'ribs', star: 'dots', pagoda: 'bands', lion: 'ribs', ruffle: 'bands', cage: 'pits', saddle: 'gloss', tuft: 'gloss', oyster: 'ribs', club: 'bands' };
  function mini(g, kind, pal, x, y, s, lean = 0) {
    const sp = SP[kind], P = sp.pals[pal % sp.pals.length], H = s * (sp.asp > 1.5 ? 0.42 : 0.56), a = H * sp.asp / 2, cx = x + lean, T = y - s, B = T + H, sw = clamp(sp.sw * a * 2, s * 0.09, s * 0.3), m = MARK[kind];
    const pts = [...sp.nTop, ...sp.nLow].filter((_, i) => i % 2 === 0).map((p) => [cx + p[0] * a, T + p[1] * H]);
    fillPts(g, P.stem[1], [[cx - sw * 0.5, B - 1], [cx + sw * 0.5, B - 1], [x + sw * 0.7, y], [x - sw * 0.7, y]]); fillPts(g, P.stem[0], [[cx - sw * 0.5, B - 1], [cx - sw * 0.05, B - 1], [x, y], [x - sw * 0.7, y]]);
    if (m === 'tips') for (let i = -2; i <= 2; i++) { g.lineCap = 'round'; curve(g, P.top, s * 0.09, [cx + i * a * 0.4, T + H * 0.2], [cx + i * a * 0.45, T], [cx + i * a * 0.55, T - s * 0.16]); oval(g, P.spot, cx + i * a * 0.55, T - s * 0.17, s * 0.045, s * 0.045); }
    if (!sp.low) oval(g, P.gill, cx, B - 0.5, a * 0.97, Math.max(1, a * 0.14));
    const mg = g.createLinearGradient(0, T, 0, B); mg.addColorStop(0, P.mid); mg.addColorStop(1, P.rim); fillPts(g, mg, pts); g.save(); g.beginPath(); trace(g, pts); g.clip(); fillPts(g, P.top, pts.map(([px, py]) => [px - a * 0.26, py - H * 0.1])); oval(g, rgba(P.hi, 0.6), cx - a * 0.42, T + H * 0.3, a * 0.26, H * 0.12, -0.4);
    if (m === 'dots') for (const [u, v, z] of [[-0.45, 0.55, 0.11], [-0.05, 0.25, 0.09], [0.32, 0.6, 0.1], [-0.08, 0.74, 0.07], [0.66, 0.82, 0.07]]) oval(g, P.spot, cx + u * a, T + v * H, z * a, z * a * 0.75);
    if (m === 'ribs') for (let i = -3; i <= 3; i++) curve(g, 'rgba(30,10,50,.3)', Math.max(0.7, s * 0.02), [cx + i * a * (sp.low ? 0.3 : 0.05), T + H * 0.1], [cx + i * a * 0.24, T + H * 0.4], [cx + i * a * (sp.low ? 0.05 : 0.3), B]);
    if (m === 'pits') for (const [u, v] of [[-0.45, 0.4], [0, 0.22], [0.42, 0.42], [-0.2, 0.62], [0.24, 0.68], [-0.62, 0.72], [0.68, 0.74]]) oval(g, P.spot, cx + u * a, T + v * H, a * 0.15, H * 0.1);
    if (m === 'bands') for (const v of [0.35, 0.67]) curve(g, P.spot, Math.max(0.8, s * 0.03), [cx - a, T + v * H], [cx, T + (v + (sp.low ? 0.2 : -0.06)) * H], [cx + a, T + v * H]);
    if (m === 'gloss') oval(g, 'rgba(255,230,200,.5)', cx - a * 0.35, T + H * 0.24, a * 0.3, H * 0.08, -0.3);
    if (m === 'ink') { g.fillStyle = 'rgba(22,14,36,.85)'; g.fillRect(cx - a, B - H * 0.2, a * 2, H * 0.2); for (const [u, v] of [[-0.4, 0.4], [0.1, 0.25], [0.4, 0.5], [-0.1, 0.58]]) oval(g, P.spot, cx + u * a, T + v * H, a * 0.2, H * 0.045); }
    g.restore();
  }
  return { SP, KINDS, plan, fit, make, back, face, trace, whole, mini };
})();

'use strict';
// Ant Picnic art: deep turf, picnic food, and the stones / sticks / leaves / flowers bedded into the grass.
// Everything here is painted once into the backdrop, terrain or sprite canvases - nothing is per-frame.
window.AntsArt = (() => {
  const TAU = Math.PI * 2;
  const C = (g, x, y, r, c) => { g.fillStyle = c; U.circle(g, x, y, r); g.fill(); };
  const El = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; U.ellipse(g, x, y, rx, ry, a); g.fill(); };
  const Rc = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const Ln = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); };
  const Qd = (g, a, b, c, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); };
  const Po = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
  const Pt = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  const Lg = (g, x0, y0, x1, y1, s) => { const l = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };
  const Rg = (g, x, y, r, s) => { const l = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.08); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };
  const at = (g, x, y, s, a, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(g); g.restore(); };

  // ------------------------------------------------------------ food: same set, same top-down look, properly modelled
  const SHD = 'rgba(55,28,0,.28)';
  const shade = (g, x, y, rx, ry) => { El(g, x + 3, y + 4, rx * 1.1, ry * 1.1, 'rgba(55,28,0,.12)'); El(g, x + 2, y + 3, rx, ry, SHD); };
  const food = (size, f) => { const c = U.cache(size * 2, size * 2, (g) => { g.scale(2, 2); g.translate(size / 2, size / 2); f(g, U.rng(size)); }, true); return { c, size }; };
  const china = (g, r) => { shade(g, 0, 0, r, r); C(g, 0, 0, r, Rg(g, 0, 0, r, ['#ffffff', '#f1f3f9', '#cdd3e2'])); C(g, 0, 0, r * 0.74, Rg(g, 0, 0, r, ['#e4e8f2', '#f7f8fc', '#ffffff'])); g.strokeStyle = '#7d9ad8'; g.lineWidth = 0.9; U.circle(g, 0, 0, r * 0.87); g.stroke(); };
  const strawb = (g, x, y, s, a) => at(g, x, y, s, a, () => { El(g, 1.5, 2, 6, 6, 'rgba(55,20,0,.28)'); const p = 'M0 8 C -8 3 -8 -6 -3 -6 C -1 -6.5 1 -6.5 3 -6 C 8 -6 8 3 0 8'; Pt(g, p, '#c81e36'); Pt(g, 'M-1 5.5 C -6.5 1 -6.5 -5 -2.5 -5 C 2 -5 3 0 -1 5.5', '#ee3e50'); El(g, -3, -2.5, 1.6, 2.4, 'rgba(255,190,190,.8)', 0.5); for (const [dx, dy] of [[-3, 1], [1, 3], [3, -1], [0, -2], [-1, 5], [4, 2]]) C(g, dx, dy, 0.55, '#ffdd88'); for (let k = -2; k <= 2; k++) El(g, k * 1.9, -6.4 + Math.abs(k) * 0.3, 2.8, 1.1, k % 2 ? '#3d9a38' : '#58b848', Math.PI / 2 + k * 0.62); });
  const makeFood = () => ({
    cake: food(66, (g, r) => { china(g, 25); C(g, 1, 2, 19.5, 'rgba(80,40,20,.25)'); C(g, 0, 0, 19, Rg(g, 0, 0, 19, ['#ffe6bc', '#eec07e', '#b9783e'])); C(g, -0.5, -0.8, 17, Rg(g, 0, 0, 17, ['#ffd0e0', '#ff9cc0', '#e8689a'])); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.cos(a) * 13.6 - 0.5, y = Math.sin(a) * 13.6 - 0.8; C(g, x + 0.8, y + 1, 3, 'rgba(160,40,90,.28)'); C(g, x, y, 3, '#fff6f2'); C(g, x - 0.7, y - 0.8, 1.5, '#fff'); g.strokeStyle = 'rgba(220,150,170,.7)'; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, 1.9, a, a + 4); g.stroke(); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; strawb(g, Math.cos(a) * 7.4, Math.sin(a) * 7.4 - 0.8, 0.52, a + Math.PI / 2); } strawb(g, -0.5, -1.2, 0.78, 0.2); for (let i = 0; i < 16; i++) C(g, (r() - 0.5) * 20, (r() - 0.5) * 20, 0.55, ['#fff', '#ffe27a', '#9adcf8'][i % 3]); }),
    melon: food(66, (g) => { at(g, 0, -3, 1, -0.12, () => { g.save(); g.translate(2.5, 4); Pt(g, 'M-26 -6 C -24 26 24 26 26 -6 Z', SHD); g.restore(); Pt(g, 'M-26 -6 C -24 26 24 26 26 -6 Z', '#1f6e30'); g.save(); g.clip(new Path2D('M-26 -6 C -24 26 24 26 26 -6 Z')); for (let k = -3; k <= 3; k++) Qd(g, [k * 8, -6], [k * 9.4, 8], [k * 7, 24], '#4aa84a', 2.4); g.restore(); Pt(g, 'M-23.5 -6 C -21 22 21 22 23.5 -6 Z', '#c8e8a0'); Pt(g, 'M-22 -6 C -20 20 20 20 22 -6 Z', '#f6f8e0'); Pt(g, 'M-20 -6 C -18 17 18 17 20 -6 Z', Lg(g, 0, -6, 0, 13, ['#ff6a74', '#f23c56', '#ff8a80'])); Rc(g, -20.5, -9.5, 41, 4.4, '#ff8c90', 2); Ln(g, [[-18, -8.4], [17, -8.4]], 'rgba(255,210,205,.85)', 1.1); for (const [x, y, a] of [[-13, -1, 0.5], [-6, 3, 0.2], [2, 0, -0.1], [10, 3, -0.3], [15, -2, -0.5], [-2, 7, 0], [7, -2.5, -0.2], [-10, 5, 0.4]]) { El(g, x, y, 1.15, 1.9, '#2a1014', a); C(g, x - 0.3, y - 0.6, 0.42, 'rgba(255,255,255,.75)'); } El(g, -12, -3.6, 4, 1.1, 'rgba(255,255,255,.4)', 0.3); }); }),
    sandwich: food(64, (g, r) => { const tri = (dx, dy) => at(g, dx, dy, 1, 0, () => { g.save(); g.translate(3, 4); Po(g, [[-18, -15], [17, -11], [-14, 18]], SHD); g.restore(); const layer = (o, c, w = 0) => { g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = 3 + w; g.fillStyle = c; g.beginPath(); g.moveTo(-17 + o, -14 + o); g.lineTo(16 + o, -10 + o); g.lineTo(-13 + o, 17 + o); g.closePath(); g.fill(); g.stroke(); }; layer(4, '#b47434'); layer(3.2, '#f0d29c'); layer(2.4, '#d8545e', 0.6); layer(1.8, '#ffcf3e'); g.fillStyle = '#6cbc3c'; for (let i = 0; i < 17; i++) { const k = i / 16, x = U.lerp(17, -13, k) + 1.6, y = U.lerp(-10, 17, k) + 1.6; U.circle(g, x + (r() - 0.5), y + (r() - 0.5), 1.8 + r() * 1.3); g.fill(); } layer(0, '#b87836'); at(g, -1.6, -0.9, 0.84, 0, () => { layer(0, '#fbe4b4'); }); for (let i = 0; i < 20; i++) { const u = r(), v = r() * (1 - u); El(g, -15 + u * 26 + v * 3, -12 + u * 3 + v * 23, 0.9, 0.65, 'rgba(190,140,70,.55)', r() * 3); } El(g, -9, -8, 5, 2, 'rgba(255,252,230,.7)', 0.2); }); tri(-1, -1); Ln(g, [[-3, -4], [10, -19]], '#d9ac66', 1.8); C(g, 10.5, -19.5, 3.6, '#7a9a2c'); C(g, 9.5, -20.5, 1.2, '#c8e080'); C(g, 11.4, -18.8, 1.1, '#d8404a'); }),
    apple: food(56, (g, r) => { shade(g, 0, 1, 15, 14); const p = 'M0 -9 C 6 -15 17 -11 16 0 C 15 10 8 16 3 14 C 1 13 -1 13 -3 14 C -8 16 -15 10 -16 0 C -17 -11 -6 -15 0 -9'; Pt(g, p, Rg(g, 0, 0, 17, ['#ff8a70', '#e62e3c', '#8e0e24'])); g.save(); g.clip(new Path2D(p)); for (let i = 0; i < 22; i++) { const x = (r() - 0.5) * 28; Qd(g, [x * 0.15, -9], [x, -4], [x * 0.7, 12], r() < 0.5 ? 'rgba(255,196,70,.28)' : 'rgba(120,0,30,.2)', 0.9); } for (let i = 0; i < 26; i++) C(g, (r() - 0.5) * 24, (r() - 0.5) * 22, 0.45, 'rgba(255,230,170,.7)'); g.restore(); El(g, 0, -8.4, 5, 2.4, 'rgba(110,10,20,.65)'); El(g, -7, -4.5, 3.4, 5.2, 'rgba(255,255,255,.42)', 0.6); C(g, -8, -6.5, 1.5, '#fff'); Qd(g, [0, -8], [0, -13], [3.5, -16], '#6b4416', 2.2); at(g, 3, -13, 1, -0.35, () => { Pt(g, 'M0 0 C 4 -6 11 -5 15 -1 C 10 4 4 4 0 0', '#3f9e3a'); Pt(g, 'M0 0 C 4 -6 11 -5 15 -1 Z', '#6cc450'); Ln(g, [[0, 0], [13, -1]], '#c0e890', 0.7); }); }),
    donut: food(56, (g, r) => { shade(g, 0, 0, 17, 17); const ring = (R, h, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, h, TAU, 0, true); g.fill('evenodd'); }; ring(17, 4.4, Rg(g, 0, 0, 17, ['#f8cf90', '#dc9c54', '#9c5c24'])); g.fillStyle = Rg(g, 0, 0, 15, ['#ffb8dc', '#ff6fb2', '#d83c88']); g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, R = 13.6 + Math.sin(a * 7) * 0.9 + Math.sin(a * 3 + 1) * 0.8; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } for (let i = 60; i >= 0; i--) { const a = i / 60 * TAU, R = 6 + Math.sin(a * 5) * 0.6; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.fill('evenodd'); g.strokeStyle = 'rgba(120,60,20,.45)'; g.lineWidth = 1.2; U.circle(g, 0, 0, 4.6); g.stroke(); for (let i = 0; i < 26; i++) { const a = i * 2.4, R = 7.4 + (i % 4) * 1.5; at(g, Math.cos(a) * R, Math.sin(a) * R, 1, r() * 3, () => { Rc(g, -1.8, -0.2, 4, 1.4, 'rgba(120,20,60,.3)', 0.7); Rc(g, -2.2, -0.9, 4, 1.4, ['#fff', '#ffe03c', '#58ccff', '#92ee78', '#c898ff'][i % 5], 0.7); }); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 11.4, 3.5, 4.4); g.stroke(); }),
    cookie: food(56, (g, r) => { for (const [ox, oy, s] of [[5, 6, 0.82], [-3, -3, 1]]) at(g, ox, oy, s, 0, () => { shade(g, 0, 0, 14, 14); g.fillStyle = Rg(g, 0, 0, 15, ['#f4c880', '#d29450', '#96582a']); U.blob(g, 0, 0, 14.5, 3, 0.04, 30); g.fill(); for (let i = 0; i < 60; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 12.4; C(g, Math.cos(a) * d, Math.sin(a) * d, 0.5 + r() * 0.7, r() < 0.5 ? 'rgba(120,68,28,.4)' : 'rgba(255,226,170,.55)'); } for (const [x, y, q] of [[-6, -5, 3], [4, -7, 2.4], [7, 3, 3.1], [-4, 6, 2.7], [0.5, -0.5, 2.5], [-9, 2, 1.8], [3, 9, 1.9]]) { g.fillStyle = 'rgba(100,55,20,.4)'; U.blob(g, x + 0.8, y + 1, q + 0.5, x * 9 + 50, 0.18, 12); g.fill(); g.fillStyle = '#4c2a12'; U.blob(g, x, y, q, x * 9 + 50, 0.18, 12); g.fill(); El(g, x - q * 0.3, y - q * 0.35, q * 0.4, q * 0.24, 'rgba(200,140,95,.9)', -0.5); } }); }),
    pizza: food(68, (g, r) => { const body = 'M0 -24 L 21 15 Q 0 21 -21 15 Z'; g.save(); g.translate(3, 4); Pt(g, body, SHD); g.restore(); Pt(g, body, '#d8963e'); Pt(g, 'M0 -23 L 19 13 Q 0 19 -19 13 Z', '#c8462a'); const cheese = 'M0 -20 L 17 11.5 Q 12 15 9 12.5 Q 5 16.5 0 13.5 Q -6 17 -10 13 Q -14 15 -17 11.5 Z'; Pt(g, cheese, Lg(g, -12, -16, 10, 14, ['#ffea8c', '#ffd24c', '#f0ac2c'])); g.save(); g.clip(new Path2D(cheese)); for (let i = 0; i < 16; i++) { C(g, (r() - 0.5) * 30, -18 + r() * 32, 1 + r() * 2.2, r() < 0.5 ? 'rgba(220,120,30,.35)' : 'rgba(255,250,200,.55)'); } g.restore(); for (const [x, y, q] of [[-1, -8, 3.7], [6, 3, 4], [-8, 6, 4.2], [4, 10, 2.6]]) { C(g, x + 0.8, y + 1, q, 'rgba(140,50,10,.35)'); C(g, x, y, q, Rg(g, x, y, q, ['#ee6a4a', '#c43224', '#8e1a14'])); for (let k = 0; k < 4; k++) C(g, x + (r() - 0.5) * q, y + (r() - 0.5) * q, 0.6, '#ffb89a'); C(g, x - q * 0.35, y - q * 0.4, 0.8, 'rgba(255,230,220,.9)'); } for (const [x, y, a] of [[-4, 0, 0.6], [9, 9, -0.8], [1, 5, 2]]) at(g, x, y, 1, a, () => { El(g, 0, 0, 3.4, 1.8, '#3e8e2e'); Ln(g, [[-3, 0], [3, 0]], '#8cd060', 0.6); }); for (const x of [-6, 3, 11]) { C(g, x, -3 + Math.abs(x), 1.3, '#32242e'); C(g, x, -3 + Math.abs(x), 0.5, '#e0b040'); } Pt(g, 'M-22 14 Q 0 21 22 14 Q 25 21 20 22 Q 0 28 -20 22 Q -25 21 -22 14', Lg(g, 0, 15, 0, 26, ['#f6c878', '#d29044', '#9a5c22'])); for (let i = 0; i < 9; i++) C(g, -17 + i * 4.3, 20 + Math.sin(i / 8 * Math.PI) * 2.6, 0.7, 'rgba(130,70,20,.55)'); }),
    cupcake: food(56, (g, r) => { shade(g, 0, 1, 16, 16); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; C(g, Math.cos(a) * 14.6, Math.sin(a) * 14.6, 2.5, i % 2 ? '#5cc0d8' : '#8cdcec'); } C(g, 0, 0, 14.4, '#a8683a'); let R = 13; for (let k = 0; k < 4; k++) { const ox = -k * 0.5, oy = -k * 0.8; C(g, ox + 1, oy + 1.6, R, 'rgba(130,40,80,.28)'); g.fillStyle = Rg(g, ox, oy, R, ['#ffe0ec', '#ffaecc', '#e8709e']); g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = R * (1 + 0.08 * Math.sin(a * 7 + k * 1.3)); g[i ? 'lineTo' : 'moveTo'](ox + Math.cos(a) * q, oy + Math.sin(a) * q); } g.fill(); R -= 2.9; } for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 4 + r() * 8; at(g, Math.cos(a) * d - 0.8, Math.sin(a) * d - 1.4, 1, r() * 3, () => Rc(g, -1.5, -0.6, 3, 1.2, ['#fff', '#ffd83c', '#7ae0ff', '#8c5ad8'][i % 4], 0.6)); } Qd(g, [-1.5, -5], [1, -12], [7, -13], '#6a7a2a', 1.1); C(g, -1.5, -3.6, 4.2, Rg(g, -1.5, -3.6, 4.2, ['#ff8a94', '#d81e3c', '#8a0a22'])); C(g, -3, -5.2, 1.1, '#fff'); }),
    grapes: food(58, (g) => { for (const [x, y] of [[0, -9], [-6, -5], [6, -5], [-9, 2], [0, 0], [9, 2], [-5, 8], [5, 7], [0, 14]]) C(g, x + 3, y + 4, 5.6, 'rgba(55,15,40,.2)'); for (const [x, y, q] of [[-6, -7, 5], [6, -7, 5], [0, -10, 5.2], [-9.4, 0, 5.2], [9.4, 0, 5.2], [-2.5, -3.5, 5.8], [4, -1, 5.6], [-5.6, 5.6, 5.6], [3, 6, 5.8], [8, 8, 4.4], [-1, 12.6, 5.2], [1, 2, 5.4]]) { C(g, x + 0.6, y + 0.8, q + 0.4, 'rgba(50,10,60,.45)'); C(g, x, y, q, Rg(g, x, y, q, ['#cc9ae8', '#8242ac', '#491866'])); C(g, x - q * 0.34, y - q * 0.38, q * 0.2, 'rgba(255,255,255,.9)'); g.strokeStyle = 'rgba(214,170,255,.55)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, q * 0.76, 0.3, 1.7); g.stroke(); } Qd(g, [0, -11], [0, -16], [5, -20], '#7a5a24', 2.2); at(g, -1, -14, 1, -2.7, () => { Pt(g, 'M0 0 L 3 -6 L 7 -3 L 12 -8 L 13 -2 L 18 0 L 12 3 L 11 8 L 6 4 L 3 6 Z', '#52a43a'); Pt(g, 'M0 0 L 3 -6 L 7 -3 L 12 -8 L 13 -2 L 18 0 Z', '#74c24e'); for (const [x, y] of [[16, 0], [11, -6], [10, 6]]) Ln(g, [[0, 0], [x, y]], '#c4e890', 0.6); }); }),
    cheese: food(58, (g) => { g.save(); g.translate(3, 4); Pt(g, 'M-19 6 L 17 15 L 20 -4 L -8 -17 Z', SHD); g.restore(); Pt(g, 'M-19 -1 L 17 8 L 17 15 L -19 6 Z', Lg(g, 0, 0, 0, 14, ['#eeb41c', '#c88a0a'])); Pt(g, 'M17 8 L 20 -10 L 20 -4 L 17 15 Z', '#a87008'); Pt(g, 'M-19 -1 L -8 -21 Q 12 -20 20 -10 L 17 8 Z', Lg(g, -12, -18, 14, 8, ['#fff094', '#ffd940', '#f4bc1e'])); Ln(g, [[-19, -1], [17, 8]], '#fff6b8', 1.1); Qd(g, [-8, -21], [12, -20], [20, -10], '#e8940c', 2.4); for (const [x, y, rx, ry] of [[-8, -7, 3.6, 3], [5, -10, 2.7, 2.3], [9, 0, 3.2, 2.6], [-1, 0, 1.7, 1.4], [13, -8, 1.5, 1.3], [-11, 5, 2, 1.7], [4, 9.6, 2.6, 1.9]]) { El(g, x, y, rx, ry, '#c8890a'); El(g, x + rx * 0.18, y + ry * 0.25, rx * 0.74, ry * 0.68, '#eeb528'); g.strokeStyle = '#fff2a8'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0.2, 2.6); g.stroke(); } }),
    juice: food(56, (g, r) => { shade(g, 0, 0, 13, 13); C(g, 0, 0, 13.4, 'rgba(225,244,255,.92)'); C(g, 0, 0, 11.4, '#b8d8ec'); C(g, 0, 0.5, 10.6, Rg(g, 0, 0, 11, ['#ffd25a', '#ff9e1c', '#e06c06'])); for (const [x, y, a] of [[-3.5, -2.5, 0.5], [3, 3.5, -0.3]]) at(g, x, y, 1, a, () => { Rc(g, -3, -3, 6.4, 6.4, 'rgba(255,255,255,.45)', 1.6); Ln(g, [[-2, -1.8], [1.8, -1.8]], '#fff', 0.8); }); for (let i = 0; i < 7; i++) C(g, (r() - 0.5) * 15, (r() - 0.5) * 15, 0.65, 'rgba(255,248,200,.9)'); at(g, 9.5, 8, 1, 0, () => { C(g, 0, 0, 6.6, '#f28c0c'); C(g, 0, 0, 5.5, '#fff2cc'); C(g, 0, 0, 4.6, '#ffb42c'); for (let k = 0; k < 7; k++) Ln(g, [[0, 0], [Math.cos(k * 0.9) * 4.6, Math.sin(k * 0.9) * 4.6]], '#fff2cc', 0.7); }); Ln(g, [[1, 0], [11, -14], [19, -15]], '#fff', 3.6); for (let k = 0; k < 4; k++) Ln(g, [[3 + k * 2.5, -2.8 - k * 3.5], [4 + k * 2.5, -4.2 - k * 3.5]], '#f0455c', 3.6); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 12.3, 3.2, 4.5); g.stroke(); }),
    berries: food(60, (g) => { china(g, 19); for (const [x, y, s, a] of [[-6, -6, 0.92, -0.5], [6, -5, 0.88, 0.7], [-7, 5, 0.86, 2.4], [6, 6, 0.9, 3.8], [0, 0, 1, 0.15]]) strawb(g, x, y, s, a); for (const [x, y] of [[0, -11], [12, 2], [-1, 11], [-13, -1], [2.6, -9]]) { C(g, x + 0.8, y + 1, 2.7, 'rgba(10,20,60,.3)'); C(g, x, y, 2.7, Rg(g, x, y, 2.7, ['#8ea6e8', '#42529c', '#1e2658'])); C(g, x, y - 0.4, 0.8, '#1a2048'); } }),
    basket: food(100, (g) => { El(g, 5, 14, 42, 24, 'rgba(55,28,0,.14)'); El(g, 3, 12, 38, 22, SHD); const body = 'M-34 -12 L -29 22 Q 0 32 29 22 L 34 -12 Z';
      // lid standing open behind
      Pt(g, 'M-33 -16 L -27 -42 Q 0 -48 33 -42 L 33 -16 Z', '#8a5524'); for (let y = -40; y < -18; y += 5) for (let x = -26 + (y / 5 & 1) * 5; x < 30; x += 10) Rc(g, x, y, 8.6, 3.8, y / 5 & 1 ? '#bd8040' : '#c98c4a', 1.9); Qd(g, [-27, -42], [0, -48], [33, -42], '#e0ac64', 3.4);
      El(g, 0, -13, 35, 11, '#53300f'); at(g, -17, -17, 1, -0.5, () => { Rc(g, -6, -22, 12, 30, '#2f7a52', 4); Rc(g, -3, -31, 6, 11, '#2f7a52', 2); Rc(g, -3.4, -34, 6.8, 5, '#d8b060', 1.5); Rc(g, -6, -12, 12, 11, '#f2ead2'); Rc(g, -4.4, -20, 2.4, 24, 'rgba(255,255,255,.35)', 1); }); at(g, 12, -22, 1, 0.75, () => { Rc(g, -6, -25, 12, 40, '#c8842e', 6); Rc(g, -4.4, -23, 6.5, 36, '#ecb460', 3); for (let k = -17; k < 8; k += 7) Ln(g, [[-3.5, k + 4], [3.5, k]], '#fbe0a8', 2); }); C(g, 24, -12, 7.4, Rg(g, 24, -12, 7.4, ['#ff9070', '#d82c38', '#8a0c20'])); C(g, 3, -10, 6.6, Rg(g, 3, -10, 6.6, ['#fff09a', '#f4be24', '#b87c06'])); strawb(g, -8, -7, 0.9, -0.3);
      Pt(g, body, Lg(g, -34, 0, 34, 0, ['#dfa65c', '#bd7a34', '#8a5020'])); g.save(); g.clip(new Path2D(body)); for (let row = 0; row < 8; row++) { const y = -12 + row * 5.6; for (let x = -42 + (row & 1) * 6.5; x < 40; x += 13) { Rc(g, x, y + Math.cos(x / 34) * 3, 11.4, 4.6, 'rgba(255,214,140,.34)', 2.3); Ln(g, [[x + 12.2, y], [x + 12.2, y + 7]], 'rgba(90,48,14,.55)', 2); } } for (let x = -30; x <= 30; x += 12) Ln(g, [[x, -14], [x * 0.86, 30]], 'rgba(100,56,18,.25)', 1); g.restore();
      g.strokeStyle = '#a4682c'; g.lineWidth = 5.4; g.beginPath(); g.ellipse(0, -13, 35, 11, 0, 0, Math.PI); g.stroke(); g.setLineDash([3, 3]); g.strokeStyle = '#e4b26a'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -14, 35, 11, 0, 0, Math.PI); g.stroke(); g.setLineDash([]);
      const nap = 'M6 -3 L 30 -6 L 33 8 L 26 5 L 22 18 L 12 6 Z'; g.save(); g.translate(1.5, 2); Pt(g, nap, 'rgba(60,30,0,.25)'); g.restore(); Pt(g, nap, '#fbf6ea'); g.save(); g.clip(new Path2D(nap)); g.globalAlpha = 0.6; for (let k = 4; k < 38; k += 8) { Rc(g, k, -8, 4, 30, '#d8404c'); Rc(g, 0, k - 11, 38, 4, '#d8404c'); } g.restore();
      g.strokeStyle = '#7d4a1a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, -5); g.bezierCurveTo(-18, -36, 14, -36, 20, -5); g.stroke(); g.strokeStyle = '#cf9450'; g.lineWidth = 2; g.stroke(); }),
    meat: food(66, (g, r) => { at(g, 0, 0, 1, -0.55, () => { shade(g, -3, 0, 19, 13); El(g, 22, 3, 8, 4, SHD); Rc(g, 8, -3.4, 18, 6.8, '#efe4cc', 3); C(g, 26.5, -3.4, 4.4, '#f8f0dc'); C(g, 26.5, 3.4, 4.4, '#e6d8bc'); C(g, 25.6, -4.4, 1.7, '#fff'); const p = 'M-22 0 C -22 -15 -4 -17 5 -10 C 10 -6 13 -4 15 -3 L 15 3 C 13 4 10 6 5 10 C -4 17 -22 15 -22 0'; Pt(g, p, Rg(g, -6, 0, 18, ['#e8903c', '#b4561c', '#662408'])); g.save(); g.clip(new Path2D(p)); for (let i = 0; i < 45; i++) C(g, -22 + r() * 36, -14 + r() * 28, 0.6 + r() * 1.5, r() < 0.55 ? 'rgba(90,30,5,.38)' : 'rgba(255,184,90,.4)'); for (const x of [-14, -6, 2]) Qd(g, [x - 3, -13], [x + 5, 0], [x, 13], 'rgba(80,26,4,.42)', 2); g.restore(); El(g, -11, -7, 7.5, 3, 'rgba(255,224,160,.72)', -0.25); C(g, -14, -8, 1.4, '#fff6dc'); Rc(g, 12, -4, 4.6, 8, '#d8a060', 2); }); for (const [x, y, a] of [[-18, 12, 0.5], [-12, 17, -0.4]]) at(g, x, y, 1, a, () => { El(g, 0, 0, 5, 2.4, '#3c8a30'); Ln(g, [[-5, 0], [4, 0]], '#a4dc78', 0.6); }); }),
    steak: food(66, (g, r) => { china(g, 25); const p = 'M-16 -4 C -15 -15 0 -16 9 -12 C 19 -8 18 8 8 12 C 0 15 -5 8 -10 9 C -17 10 -17 4 -16 -4'; g.save(); g.translate(1.5, 2.2); Pt(g, p, 'rgba(70,30,20,.3)'); g.restore(); Pt(g, p, '#f0d4b0'); at(g, -0.4, -0.4, 0.86, 0, () => { Pt(g, p, Rg(g, 0, -2, 17, ['#b0522c', '#7e2c18', '#4e140c'])); g.save(); g.clip(new Path2D(p)); for (let k = -4; k <= 4; k++) Ln(g, [[k * 7 - 9, -16], [k * 7 + 9, 14]], 'rgba(34,10,2,.65)', 2.4); for (let i = 0; i < 24; i++) C(g, (r() - 0.5) * 30, (r() - 0.5) * 24, 0.7, 'rgba(255,190,120,.45)'); g.restore(); }); El(g, -7, -8, 6, 2.2, 'rgba(255,214,170,.55)', -0.3); at(g, 3, -2, 1, 0.3, () => { Rc(g, -4, -3.4, 8, 6.8, '#ffd45a', 1.5); Rc(g, -4, -3.4, 8, 2.4, '#ffeea0', 1.2); }); Ln(g, [[-8, 13], [10, 18]], '#4a8a38', 1.2); for (let k = 0; k < 8; k++) Ln(g, [[-7 + k * 2.2, 13.3 + k * 0.6], [-6 + k * 2.2, 10.4 + k * 0.6]], '#5ea848', 1.4); for (const [x, y] of [[14, 10], [17, 5]]) { C(g, x, y, 3.2, Rg(g, x, y, 3.2, ['#ff9a80', '#dc3430', '#901010'])); C(g, x - 1, y - 1.1, 0.7, '#fff'); } }),
    banana: food(66, (g, r) => { for (const [rot, dy, dim] of [[0.42, 5, 1], [0.03, 0, 0], [-0.36, -4, 0]]) at(g, -17, -3, 1, rot, () => { const p = `M0 -3 C 9 ${4 + dy * 0} 24 5 36 -7 C 38 -8 40 -6 39 -4 C 31 13 11 15 -1 4 C -3 2 -2 -2 0 -3`; g.save(); g.translate(2, 3.4); Pt(g, p, 'rgba(60,35,0,.28)'); g.restore(); Pt(g, p, Lg(g, 0, -4, 6, 12, ['#fff06a', '#ffd822', '#cf9e08'])); Qd(g, [3, 1], [20, 12], [36, -5], '#b88c0a', 1); Qd(g, [4, -1.4], [18, 5.6], [32, -5], '#fff9bc', 2); for (let i = 0; i < 9; i++) C(g, 4 + r() * 30, 1 + r() * 7, 0.5, 'rgba(110,70,10,.55)'); El(g, 38.4, -5.8, 2, 1.7, '#50380e'); }); at(g, -19, -3, 1, -0.2, () => { Rc(g, -6, -5, 9, 9, '#8a9a2c', 2.5); Rc(g, -8, -5.5, 4, 10, '#5e5214', 1.5); Rc(g, -4, -4.5, 6, 2.4, '#c4cc58', 1); }); }),
    bread: food(66, (g, r) => { shade(g, 0, 0, 23, 17); g.fillStyle = Rg(g, 0, 0, 23, ['#f8d090', '#d08c3c', '#82481a']); U.ellipse(g, 0, 0, 23, 17); g.fill(); for (let i = 0; i < 110; i++) { const a = r() * TAU, d = Math.sqrt(r()); C(g, Math.cos(a) * d * 21, Math.sin(a) * d * 15, 0.5 + r() * 0.8, r() < 0.4 ? 'rgba(110,60,16,.35)' : 'rgba(255,244,214,.55)'); } for (const k of [-1, 0, 1]) { const x = k * 10; Pt(g, `M${x - 5} -10 C ${x + 6} -6 ${x + 6} 5 ${x - 1} 11 C ${x + 1} 4 ${x + 1} -4 ${x - 5} -10`, '#fbe6b4'); Qd(g, [x - 5, -10], [x + 6.5, -2], [x - 1, 11], '#a0621f', 1.2); } El(g, -9, -8, 8, 3.4, 'rgba(255,240,200,.4)', -0.45); }),
    baguette: food(80, (g, r) => { at(g, 0, 0, 1, -0.42, () => { El(g, 3, 6, 34, 8, SHD); const p = 'M-35 0 C -35 -9 -22 -9 0 -9 C 22 -9 35 -9 35 0 C 35 9 22 9 0 9 C -22 9 -35 9 -35 0'; Pt(g, p, Lg(g, 0, -9, 0, 9, ['#f6cc82', '#d9943c', '#8c5018'])); for (let i = 0; i < 80; i++) C(g, (r() - 0.5) * 62, (r() - 0.5) * 13, 0.5 + r() * 0.5, r() < 0.4 ? 'rgba(110,60,16,.4)' : 'rgba(255,240,206,.5)'); for (let x = -24; x <= 20; x += 11) { Pt(g, `M${x - 3} 5 Q ${x - 1} -4 ${x + 9} -6 Q ${x + 5} 1 ${x - 3} 5`, '#fbe4b0'); Qd(g, [x - 3, 5], [x - 2, -5], [x + 9, -6], '#9c5e1c', 1.1); } El(g, -10, -5.6, 20, 1.8, 'rgba(255,242,205,.45)'); }); }),
  });

  // smooth value noise, 0..1
  const vn = (seed) => { const r = U.rng(seed), T = Array.from({ length: 4096 }, () => r()), h = (x, y) => T[((x * 73 + y * 179) % 4096 + 4096) % 4096]; return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = U.smooth(x - xi), fy = U.smooth(y - yi); return U.lerp(U.lerp(h(xi, yi), h(xi + 1, yi), fx), U.lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy); }; };
  const sliver = (g, x, y, a, L, w, curl, c0, c1) => { const tx = x + Math.cos(a + curl) * L, ty = y + Math.sin(a + curl) * L, mx = x + Math.cos(a) * L * 0.58, my = y + Math.sin(a) * L * 0.58, nx = -Math.sin(a) * w, ny = Math.cos(a) * w; if (c1) { const l = g.createLinearGradient(x, y, tx, ty); l.addColorStop(0, c0); l.addColorStop(1, c1); g.fillStyle = l; } else g.fillStyle = c0; g.beginPath(); g.moveTo(x + nx, y + ny); g.quadraticCurveTo(mx + nx * 0.9, my + ny * 0.9, tx, ty); g.quadraticCurveTo(mx - nx * 0.9, my - ny * 0.9, x - nx, y - ny); g.fill(); };
  // [root, body, tip] per tone: shaded, normal, sunlit
  const TONES = [['#285c26', '#3f8433', '#62a63e'], ['#2f6a28', '#519a37', '#82c248'], ['#397328', '#68ab39', '#a6d654'], ['#44782a', '#7fb53c', '#c2de62']];
  const SZ = 48, RES = 3;
  // upright clump (three-quarter view): blades rise from the root, back ones darker, front ones catch light
  const upright = (tone, seed) => U.cache(SZ * RES, SZ * RES, (g) => { const r = U.rng(seed), [c0, c1, c2] = TONES[tone]; g.scale(RES, RES); g.translate(SZ / 2, SZ - 12);
    El(g, 2, 1, 12, 4.5, 'rgba(18,52,14,.34)');
    for (let i = 0; i < 13; i++) { const f = r() - 0.5, back = i < 5; sliver(g, f * 15, (back ? -3 : 0) + r() * 3, -Math.PI / 2 + f * 1.25 + (r() - 0.5) * 0.35, (back ? 15 : 9) + r() * 11, 1.5 + r() * 0.9, (r() - 0.5) * 0.9 + f * 0.7, c0, back ? c1 : c2); } }, true);

  let blades = null; // rebuilt if the engine released it on a world switch
  const turfBits = () => (blades && blades[0].width ? blades : (blades = Array.from({ length: 6 }, (_, i) => U.cache(SZ * RES, SZ * RES, (g) => { const r = U.rng(700 + i), [c0, c1, c2] = TONES[1 + (i % 2)]; g.scale(RES, RES); g.translate(SZ / 2, SZ - 12);
    for (let k = 0; k < 9; k++) { const f = r() - 0.5; sliver(g, f * 15, r() * 3, -Math.PI / 2 + f * 1.4 + (r() - 0.5) * 0.3, 7 + r() * 10, 1.3 + r() * 0.8, (r() - 0.5) * 0.8 + f * 0.7, c0, k < 4 ? c1 : c2); } }, true))));
  const bit = (g, r, x, y, s) => { const b = turfBits()[(r() * 6) | 0]; g.drawImage(b, x - SZ * s / 2, y - (SZ - 12) * s, SZ * s, SZ * s); };
  function stone(g, r, x, y, R) {
    El(g, x + R * 0.38, y + R * 0.4, R * 1.12, R * 0.78, 'rgba(12,40,10,.45)');
    const seed = (r() * 1e6) | 0, tint = [['#d8d4c6', '#a6a294', '#66645a'], ['#d2c8b4', '#9e9078', '#62563f'], ['#ccd2d4', '#939ca0', '#555e64']][(r() * 3) | 0], l = g.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.15); tint.forEach((c, i) => l.addColorStop(i / 2, c));
    g.fillStyle = l; U.blob(g, x, y, R, seed, 0.11, 22); g.fill();
    g.save(); U.blob(g, x, y, R, seed, 0.11, 22); g.clip();
    for (let i = 0; i < R * 2.2; i++) C(g, x + (r() - 0.5) * R * 2, y + (r() - 0.5) * R * 2, 0.5 + r() * 0.9, r() < 0.5 ? 'rgba(60,56,46,.3)' : 'rgba(255,252,235,.4)');
    for (let i = 0; i < 9; i++) C(g, x + R * (0.1 + r() * 0.8), y + R * (r() * 0.8 - 0.1), 1.5 + r() * R * 0.16, ['rgba(80,128,40,.7)', 'rgba(116,160,56,.65)'][i & 1]);
    g.restore();
    El(g, x - R * 0.32, y - R * 0.42, R * 0.36, R * 0.17, 'rgba(255,255,245,.5)', -0.5);
    for (let i = 0; i < 4 + R / 4; i++) bit(g, r, x - R + (i / (3 + R / 4)) * R * 2 + (r() - 0.5) * 5, y + R * (0.72 + r() * 0.25), 0.45 + r() * 0.2);
  }
  function stick(g, r, x, y, s) {
    at(g, x, y, s, r() * TAU, () => {
      const limbs = [[[-30, 2], [-8, -3], [12, 1], [30, -2], 7], [[-6, -2], [2, -9], [8, -12], [15, -18], 4.4], [[10, 1], [15, 6], [19, 9], [24, 10], 3.6]];
      const path = ([a, b, c, d], ox, oy, col, w) => Ln(g, [a, b, c, d].map((p) => [p[0] + ox, p[1] + oy]), col, w);
      for (const l of limbs) path(l, 4, 6, 'rgba(12,40,10,.4)', l[4] + 1);
      for (const l of limbs) path(l, 0, 0, '#4e3216', l[4]);
      for (const l of limbs) path(l, 0, -l[4] * 0.14, '#8a6034', l[4] * 0.66);
      for (const l of limbs) path(l, -0.5, -l[4] * 0.28, '#bd9158', l[4] * 0.2);
      for (let i = 0; i < 12; i++) { const px = -27 + r() * 54; Ln(g, [[px, -1 + r() * 2], [px + 3, -1 + r() * 2]], 'rgba(50,28,10,.55)', 0.8); }
      El(g, -30, 2, 2.2, 3.5, '#d8b478'); El(g, -30, 2, 1, 1.8, '#8a6034'); El(g, 15, -18, 1.8, 2, '#d8b478');
    });
    for (let i = 0; i < 4; i++) bit(g, r, x + (r() - 0.5) * 44 * s, y + 4 + (r() - 0.5) * 14, 0.4 + r() * 0.2);
  }
  const LEAF = [
    'M-18 0 C -11 -13 8 -12 19 0 C 8 12 -11 13 -18 0 Z',
    'M-18 0 C -15 -5 -11 -4 -10 -9 C -7 -11 -5 -6 -2 -7 C -1 -13 4 -13 5 -7 C 9 -10 13 -7 11 -3 C 16 -4 20 -1 20 0 C 20 1 16 4 11 3 C 13 7 9 10 5 7 C 4 13 -1 13 -2 7 C -5 6 -7 11 -10 9 C -11 4 -15 5 -18 0 Z',
    'M-16 0 L -7 -4 L -10 -14 L -1 -8 L 4 -17 L 7 -7 L 17 -9 L 12 -2 L 20 0 L 12 2 L 17 9 L 7 7 L 4 17 L -1 8 L -10 14 L -7 4 Z'];
  const HUE = [['#c8862a', '#eab44a', '#8a5412'], ['#a8541e', '#d47c34', '#6e320c'], ['#d4b032', '#f2d65e', '#94760e'], ['#8a9a34', '#b2c254', '#586614'], ['#b83e22', '#e06638', '#74200c']];
  function leaf(g, r, x, y, s) {
    const d = LEAF[(r() * 3) | 0], [c0, c1, vein] = HUE[(r() * HUE.length) | 0];
    at(g, x, y, s, r() * TAU, () => {
      g.save(); g.translate(3.5, 4.5); Pt(g, d, 'rgba(12,40,10,.36)'); g.restore(); Pt(g, d, c0);
      g.save(); g.clip(new Path2D(d)); g.fillStyle = c1; g.fillRect(-24, -22, 48, 22); for (let i = 0; i < 22; i++) C(g, (r() - 0.5) * 32, (r() - 0.5) * 20, 0.5 + r() * 1.3, 'rgba(90,45,8,.28)'); g.restore();
      Ln(g, [[-24, 1.5], [-17, 0], [16, 0]], vein, 1.3);
      for (const k of [-9, -2, 5]) { Qd(g, [k, 0], [k + 4, -2], [k + 7, -7], vein, 0.7); Qd(g, [k, 0], [k + 4, 2], [k + 7, 7], vein, 0.7); }
    });
  }
  function bloom(g, r, x, y, kind, s) {
    El(g, x + 3.5 * s, y + 5 * s, 7 * s, 4 * s, 'rgba(12,40,10,.4)');
    const ring = (n, d, rx, ry, c, o = 0) => { for (let p = 0; p < n; p++) { const a = p / n * TAU + o; El(g, x + Math.cos(a) * d * s, y + Math.sin(a) * d * s, rx * s, ry * s, c, a); } };
    if (kind === 0) { ring(12, 4.8, 4.1, 1.6, '#d8e0ee'); ring(12, 4.3, 3.8, 1.4, '#ffffff', 0.26); C(g, x, y, 2.8 * s, '#f09c14'); C(g, x - 0.5 * s, y - 0.6 * s, 2 * s, '#ffd638'); }
    else if (kind === 1) { ring(5, 3.2, 3.5, 3.1, '#eea80c'); ring(5, 2.7, 2.8, 2.5, '#ffd82e'); C(g, x, y, 1.7 * s, '#e08a08'); C(g, x - 1.6 * s, y - 2 * s, 1 * s, '#fff4a8'); }
    else if (kind === 2) { ring(5, 3.1, 3.3, 2.5, '#6450c0', 0.3); ring(5, 2.4, 2.1, 1.5, '#9a88ee', 0.3); C(g, x, y, 1.5 * s, '#ffe27a'); }
    else if (kind === 3) { ring(6, 3.4, 3.5, 2.5, '#dc5a8c'); ring(6, 2.7, 2.4, 1.7, '#ffa0c0'); C(g, x, y, 1.8 * s, '#fff0b0'); }
    else { C(g, x, y, 7.5 * s, 'rgba(245,250,255,.3)'); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, d = (4 + (i % 3) * 1.9) * s; Ln(g, [[x, y], [x + Math.cos(a) * d, y + Math.sin(a) * d]], 'rgba(240,245,255,.6)', 0.7); C(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.95 * s, '#fff'); } C(g, x, y, 1.7 * s, '#b8a878'); }
  }

  // the ground: rows of overlapping clumps, back to front, toned by two layers of noise
  function turf(g, W, H) {
    const r = U.rng(11), broad = vn(5), fine = vn(9), SP = TONES.map((_, t) => Array.from({ length: 7 }, (_, i) => upright(t, 100 + t * 20 + i)));
    g.fillStyle = '#387a2d'; g.fillRect(0, 0, W, H);
    for (let row = 0, y = -6; y < H + 30; row++, y += 8) for (let x = -10 + (row & 1) * 6; x < W + 14; x += 12) {
      const px = x + (r() - 0.5) * 10.8, py = y + (r() - 0.5) * 6.4, v = broad(px / 310, py / 250) * 0.72 + fine(px / 95, py / 80) * 0.28 + (r() - 0.5) * 0.1, tone = U.clamp(Math.floor((v - 0.2) / 0.6 * 4), 0, 3), s = 0.78 + fine(px / 140 + 7, py / 120) * 0.55, sp = SP[tone][(r() * 7) | 0];
      g.save(); g.translate(px, py); if (r() < 0.5) g.scale(-1, 1); g.drawImage(sp, -SZ * s / 2, -(SZ - 12) * s, SZ * s, SZ * s); g.restore();
    }
    // long soft light across the whole field
    for (const [x, y, R, c] of [[W * 0.22, H * 0.12, W * 0.55, 'rgba(255,238,130,.16)'], [W * 0.9, H * 0.95, W * 0.6, 'rgba(0,45,55,.24)']]) { const l = g.createRadialGradient(x, y, 0, x, y, R); l.addColorStop(0, c); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); }
  }
  // ground litter. Candidate spots are fixed per screen size, so pieces stay put unless something moves onto them.
  // free(x, y, pad) says whether the ground there is clear of icons, blankets, nests and snacks.
  function litter(g, W, H, free) {
    const used = [], solid = [], k = W * H / (1920 * 1080);
    const drop = (seed, n, pad, gap, f) => { const pos = U.rng(seed), want = Math.max(2, Math.round(n * k)); for (let i = 0, done = 0; i < 900 && done < want; i++) { const x = 30 + pos() * (W - 60), y = 30 + pos() * (H - 100); if (!free(x, y, pad) || used.some((u) => Math.hypot(u[0] - x, u[1] - y) < gap)) continue; used.push([x, y]); f(U.rng(seed * 1000 + i), x, y, done++); } };
    // stones sit in little families
    drop(61, 7, 34, 190, (r, x, y) => { const R = 11 + r() * 13; solid.push([x, y, R * 1.8]); stone(g, r, x, y, R); if (r() < 0.7 && free(x + R + 8, y + 5, 12)) stone(g, r, x + R + 8, y + 5, R * 0.45); if (r() < 0.4 && free(x - R - 4, y + 9, 10)) stone(g, r, x - R - 4, y + 9, R * 0.32); });
    drop(62, 7, 30, 150, (r, x, y) => { const s = 0.75 + r() * 0.45; solid.push([x, y, 30 * s]); stick(g, r, x, y, s); });
    drop(63, 11, 22, 120, (r, x, y) => { const n = 1 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const px = x + (r() - 0.5) * 44, py = y + (r() - 0.5) * 30; if (free(px, py, 12)) leaf(g, r, px, py, 0.55 + r() * 0.4); } bit(g, r, x + (r() - 0.5) * 30, y + 14, 0.42); });
    drop(64, 17, 20, 110, (r, x, y, i) => { const kind = [0, 1, 0, 2, 3, 1, 0, 4][i % 8], n = kind === 4 ? 1 + (r() * 2 | 0) : 3 + (r() * 5 | 0); const P = Array.from({ length: n }, () => [x + (r() - 0.5) * 56, y + (r() - 0.5) * 36]).sort((a, b) => a[1] - b[1]); for (const [px, py] of P) { if (!free(px, py, 8)) continue; bit(g, r, px - 3, py + 7, 0.5); bloom(g, r, px, py, kind, 0.75 + r() * 0.4); bit(g, r, px + 8, py + 13, 0.34); } });
    return solid;
  }
  // blades standing in front of the lower edge of blankets and nests, so they rest in the turf
  function fringe(g, blankets, nests, icons) {
    const r = U.rng(83), put = (x, y, s) => { if (!U.onIcon(icons, x, y - 6, 4)) bit(g, r, x, y, s); };
    for (const b of blankets) {
      if (b.k <= 0.2) continue;
      const w = b.hw * b.k, h = b.hh * b.k, pts = [];
      if (b.round) for (let a = 0.12; a < Math.PI - 0.12; a += 9 / w) pts.push([Math.cos(a) * (w + 5), Math.sin(a) * (h + 6)]);
      else for (let x = -w + 5; x < w - 3; x += 9) pts.push([x * Math.cos(b.tilt) - h * Math.sin(b.tilt), x * Math.sin(b.tilt) + h * Math.cos(b.tilt) + 3]);
      for (const [dx, dy] of pts) { const x = b.cx + dx, y = b.cy + dy + 4, s = 0.38 + r() * 0.22; if (r() < 0.25 || blankets.some((o) => o !== b && onRug(o, x, y - 6, 2, o.k))) continue; put(x, y, s); }
    }
    for (const [N, R] of nests) for (let a = -0.15; a < Math.PI + 0.15; a += 7 / R) put(N.x + Math.cos(a) * R, N.y + Math.sin(a) * R * 0.97 + 5, 0.48 + r() * 0.28);
  }
  // ------------------------------------------------------------ picnic carpets: eight cloths, most of them not round
  const RUGS = ['gingham', 'kilim', 'braided', 'patchwork', 'serape', 'polka', 'tartan', 'straw'];
  const ROUND = { braided: 1, polka: 1 }, TASSEL = { gingham: '#fff6e8', kilim: '#f0dfba', serape: '#fbf0d8', tartan: '#e8dcc0' };
  // rectangles are a little smaller than the group oval so their corners do not sprawl
  function rugShape(b, i) {
    const kind = RUGS[i % RUGS.length], round = !!ROUND[kind], hw = b.rx * (round ? 1 : 0.88), hh = b.ry * (round ? 1 : 0.84);
    const lim = Math.min(0.07, 9 / Math.max(hw, hh));
    return { kind, round, hw, hh, tilt: round ? 0 : (U.rng(b.seed)() - 0.5) * 2 * lim };
  }
  // is (x, y) on carpet b (grown to k), with pad px of margin?
  const onRug = (b, x, y, pad = 0, k = 1) => { const dx = x - b.cx, dy = y - b.cy, w = b.hw * k, h = b.hh * k; return b.round ? Math.hypot(dx / (w + pad), dy / (h + pad)) < 1 : Math.abs(dx) < w + pad + 8 && Math.abs(dy) < h + pad + 8; };
  function rugPath(g, s, w, h, inset = 0) {
    const W = Math.max(1, w - inset), H = Math.max(1, h - inset);
    g.beginPath();
    if (s.kind === 'braided') g.ellipse(0, 0, W, H, 0, 0, TAU);
    else if (s.kind === 'polka') { const n = Math.max(14, Math.round((w + h) / 14)); for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, q = 0.955 + 0.045 * Math.abs(Math.sin(a * n / 2)); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * W * q, Math.sin(a) * H * q); } g.closePath(); }
    else g.roundRect(-W, -H, W * 2, H * 2, Math.min(s.kind === 'patchwork' || s.kind === 'straw' ? 5 : 13, W, H));
  }
  const R4 = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const diamond = (g, x, y, rx, ry, c) => Po(g, [[x - rx, y], [x, y - ry], [x + rx, y], [x, y + ry]], c);
  const PAINT = {
    gingham(g, r, w, h) { const c = ['#d62839', '#1d6fd1', '#2a9d4b'][(r() * 3) | 0]; R4(g, -w, -h, w * 2, h * 2, '#fffaf0'); g.globalAlpha = 0.55; for (let x = -w + 6; x < w; x += 36) R4(g, x, -h, 18, h * 2, c); for (let y = -h + 6; y < h; y += 36) R4(g, -w, y, w * 2, 18, c); g.globalAlpha = 1; },
    tartan(g, r, w, h) { R4(g, -w, -h, w * 2, h * 2, '#1f5a46'); const bands = (o, bw, c, a) => { g.globalAlpha = a; for (let x = -w + o; x < w; x += 64) R4(g, x, -h, bw, h * 2, c); for (let y = -h + o; y < h; y += 64) R4(g, -w, y, w * 2, bw, c); g.globalAlpha = 1; }; bands(4, 24, '#16264e', 0.55); bands(36, 12, '#b8323a', 0.6); bands(53, 3, '#f2d060', 0.85); bands(15, 1.6, '#f4f0e0', 0.8); },
    kilim(g, r, w, h) { R4(g, -w, -h, w * 2, h * 2, '#9c3524'); const frame = (i, c) => R4(g, -w + i, -h + i, (w - i) * 2, (h - i) * 2, c); frame(9, '#22335c'); frame(23, '#ecd9a8'); frame(27, '#a83a26');
      for (let x = -w + 22; x < w - 18; x += 18) for (const y of [-h + 16, h - 16]) diamond(g, x, y, 6, 5.4, '#e8a83c'); for (let y = -h + 32; y < h - 28; y += 18) for (const x of [-w + 16, w - 16]) diamond(g, x, y, 5.4, 6, '#e8a83c');
      const mw = (w - 34) * 0.8, mh = (h - 34) * 0.8; [['#22335c', 1], ['#ecd9a8', 0.82], ['#2f7a6c', 0.7], ['#e8a83c', 0.46], ['#9c3524', 0.32], ['#ecd9a8', 0.13]].forEach(([c, k]) => diamond(g, 0, 0, mw * k, mh * k, c));
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w - 44), y = sy * (h - 44); diamond(g, x, y, 13, 13, '#22335c'); diamond(g, x, y, 7, 7, '#ecd9a8'); }
      for (let y = -h; y < h; y += 4) R4(g, -w, y, w * 2, 1, 'rgba(40,10,0,.12)'); },
    serape(g, r, w, h) { const C0 = ['#e8553a', '#f4a62a', '#f8e4b0', '#2a9d8f', '#264a78', '#d8407a', '#7a3a8c'], B = [[22, 0], [6, 2], [12, 1], [4, 4], [18, 3], [5, 2], [14, 5], [4, 2], [9, 6], [4, 1]]; for (let y = -h, i = 0; y < h; y += B[i % B.length][0], i++) R4(g, -w, y, w * 2, B[i % B.length][0] + 0.5, C0[B[i % B.length][1]]); for (let x = -w; x < w; x += 4) R4(g, x, -h, 1.2, h * 2, 'rgba(60,20,10,.1)'); },
    patchwork(g, r, w, h) { const nx = Math.max(3, Math.round(w * 2 / 40)), ny = Math.max(3, Math.round(h * 2 / 40)), sw = w * 2 / nx, sh = h * 2 / ny, F = [['#e87a8c', '#fff0f0'], ['#5a9ad8', '#e8f4ff'], ['#f2c84c', '#a8641c'], ['#7cb85c', '#eef8d8'], ['#9a7ac8', '#f2eaff'], ['#f4ead2', '#c8505a'], ['#e8884c', '#fff0d8']];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = -w + i * sw, y = -h + j * sh, [c0, c1] = F[(i * 3 + j * 5 + ((r() * 2) | 0)) % F.length], p = (r() * 4) | 0; g.save(); g.beginPath(); g.rect(x, y, sw, sh); g.clip(); R4(g, x, y, sw, sh, c0);
        if (p === 0) for (let a = 5; a < sw; a += 11) for (let b = 5; b < sh; b += 11) C(g, x + a, y + b, 2, c1);
        else if (p === 1) for (let a = 3; a < sw; a += 10) R4(g, x + a, y, 3.4, sh, c1);
        else if (p === 2) { for (let q = 0; q < 5; q++) { const a = Math.PI * 2 * q / 5; C(g, x + sw / 2 + Math.cos(a) * 6, y + sh / 2 + Math.sin(a) * 6, 4.6, c1); } C(g, x + sw / 2, y + sh / 2, 3.6, '#ffd23c'); }
        g.restore(); g.setLineDash([4, 3]); g.strokeStyle = 'rgba(255,252,235,.85)'; g.lineWidth = 1.2; g.strokeRect(x + 3, y + 3, sw - 6, sh - 6); g.setLineDash([]); g.strokeStyle = 'rgba(70,35,20,.4)'; g.lineWidth = 1.4; g.strokeRect(x, y, sw, sh); } },
    straw(g, r, w, h) { R4(g, -w, -h, w * 2, h * 2, '#d8b46a'); for (let y = -h; y < h; y += 6) { R4(g, -w, y, w * 2, 4, r() < 0.5 ? '#e6c680' : '#cfa858'); R4(g, -w, y + 4.6, w * 2, 1.4, 'rgba(100,62,18,.55)'); } for (let x = -w + 24; x < w - 12; x += 30) for (let y = -h; y < h; y += 6) R4(g, x + ((y / 6) & 1) * 3, y, 2.6, 4, '#9a6e30'); for (let i = 0; i < w * h / 150; i++) R4(g, (r() - 0.5) * w * 2, (r() - 0.5) * h * 2, 5 + r() * 9, 0.9, 'rgba(255,244,200,.55)');
      g.strokeStyle = '#2f6a5c'; g.lineWidth = 22; g.strokeRect(-w, -h, w * 2, h * 2); g.setLineDash([5, 5]); g.strokeStyle = '#f2e2b4'; g.lineWidth = 1.4; g.strokeRect(-w + 8, -h + 8, w * 2 - 16, h * 2 - 16); g.setLineDash([]); },
    braided(g, r, w, h) { const C0 = ['#a83e3a', '#e8c88c', '#3e6a8c', '#f0e4c8', '#c8743a', '#5a7a4a'], m = Math.min(w, h), n = Math.ceil(m / 11); for (let i = 0; i < n; i++) { const k = i * 11, rx = w - k, ry = h - k; if (rx < 2 || ry < 2) break; El(g, 0, 0, rx, ry, C0[i % C0.length]); const L = Math.PI * (rx + ry), q = Math.max(8, Math.round(L / 9)); for (let j = 0; j < q; j++) { const a = j / q * TAU, x = Math.cos(a) * (rx - 5.5), y = Math.sin(a) * (ry - 5.5), t = Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx); El(g, x, y, 5, 2.2, j & 1 ? 'rgba(255,245,220,.3)' : 'rgba(50,20,5,.2)', t + 0.7); } g.strokeStyle = 'rgba(50,25,5,.35)'; g.lineWidth = 1.2; U.ellipse(g, 0, 0, rx, ry); g.stroke(); } },
    polka(g, r, w, h) { const c = ['#2c6fb4', '#e0607a', '#f0a024'][(r() * 3) | 0]; R4(g, -w, -h, w * 2, h * 2, c); for (let y = -h, j = 0; y < h; y += 24, j++) for (let x = -w + (j & 1) * 13; x < w; x += 26) C(g, x, y, 5.4, '#fff8ee'); g.strokeStyle = '#fff8ee'; g.lineWidth = 13; g.beginPath(); g.ellipse(0, 0, w * 0.9, h * 0.9, 0, 0, TAU); g.stroke(); g.setLineDash([3, 6]); g.strokeStyle = c; g.lineWidth = 3.4; g.stroke(); g.setLineDash([]); },
  };
  function rug(g, b, s, k) {
    const w = s.hw * k, h = s.hh * k, r = U.rng(b.seed + 7);
    if (w < 8 || h < 8) return;
    g.save(); g.translate(b.cx, b.cy); g.rotate(s.tilt);
    const fr = TASSEL[s.kind];
    if (fr) for (const sd of [-1, 1]) for (let y = -h + 9; y < h - 7; y += 6) { Ln(g, [[sd * (w - 2), y], [sd * (w + 9 + r() * 3), y + (r() - 0.5) * 4]], fr, 2); C(g, sd * (w + 2), y, 1.5, 'rgba(90,40,20,.45)'); }
    g.save(); rugPath(g, s, w, h); g.clip();
    PAINT[s.kind](g, r, w, h);
    const flat = s.kind === 'straw' ? 0.5 : 1; // woven straw barely creases
    for (let i = 0; i < 3 + Math.min(4, b.n); i++) { const x = (r() - 0.5) * w * 1.5, y = (r() - 0.5) * h * 1.5, L = 25 + r() * 40, a = r() * Math.PI, dx = Math.cos(a) * L, dy = Math.sin(a) * L; Qd(g, [x - dx, y - dy], [x, y + 8], [x + dx, y + dy], `rgba(0,0,0,${0.08 * flat})`, 8); Qd(g, [x - dx, y - dy - 4], [x, y + 4], [x + dx, y + dy - 4], `rgba(255,255,255,${0.13 * flat})`, 4); }
    const R = Math.max(w, h), sh = g.createRadialGradient(-w * 0.4, -h * 0.4, R * 0.1, 0, 0, R * 1.35); sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(40,10,0,.28)'); R4(g, -w, -h, w * 2, h * 2, sh);
    g.restore();
    g.strokeStyle = 'rgba(60,25,10,.4)'; g.lineWidth = 1.6; rugPath(g, s, w, h); g.stroke();
    if (s.kind === 'gingham' || s.kind === 'tartan') { g.setLineDash([4, 5]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; rugPath(g, s, w, h, 7); g.stroke(); g.setLineDash([]); }
    g.restore();
  }

  // ------------------------------------------------------------ visiting insects: top-down, facing +x, drawn at the
  // ants' own scale and in their language (flat body parts, one soft highlight, thin legs added by the mode)
  const sprite = (w, h, f) => ({ c: U.cache(w * 3, h * 3, (g) => { g.scale(3, 3); g.translate(w / 2, h / 2); f(g); }, true), w, h });
  const GLINT = 'rgba(255,255,255,.22)';
  const critters = () => ({
    seg: sprite(10, 12, (g) => { El(g, 0, 0, 2.7, 3.8, '#6e2812'); El(g, 0, -1.4, 1.5, 0.8, GLINT); }),
    head: sprite(14, 12, (g) => { C(g, 0, 0, 3.6, '#7e3016'); El(g, -0.4, -1.4, 1.8, 0.9, GLINT); }),
    scarab: sprite(40, 22, (g) => { El(g, -5, 0, 8.6, 7, '#1d2134'); Ln(g, [[-13, 0], [0, 0]], '#0b0d18', 0.8); El(g, 4, 0, 4.4, 6, '#262c44'); C(g, 9, 0, 2.9, '#171a2a'); Qd(g, [10, 0], [14, 0.4], [16, -0.4], '#12141f', 2.2); for (const s of [-1, 1]) Ln(g, [[15.4, -0.3], [17.6, s * 2.4 - 0.3]], '#12141f', 1.1); El(g, -7, -3.2, 4, 1.5, GLINT); El(g, 3, -2.8, 1.8, 1, GLINT); }),
    locust: sprite(40, 14, (g) => { El(g, -6, 0, 9.5, 3, '#7c6030'); El(g, -6.5, 0, 12, 2, '#9a8454'); Ln(g, [[-18, 0], [3, 0]], 'rgba(60,40,10,.6)', 0.6); El(g, 5, 0, 4, 3.1, '#735728'); C(g, 10, 0, 2.7, '#846632'); for (const s of [-1, 1]) C(g, 10.6, s * 2, 0.9, '#241806'); El(g, -5, -1.2, 5, 0.8, GLINT); }),
    mantis: sprite(46, 14, (g) => { El(g, -11, 0, 9.5, 3.6, '#98902e'); El(g, -9, 0, 8, 2, '#bcb44c'); Ln(g, [[-3, 0], [9, 0]], '#928a2c', 2.6); Po(g, [[8.5, 0], [13, -3.4], [13.8, 0], [13, 3.4]], '#a89e36'); for (const s of [-1, 1]) C(g, 12.6, s * 2.9, 1, '#2c2806'); El(g, -12, -1.4, 5, 1, GLINT); }),
    shell: sprite(18, 18, (g) => { C(g, 0, 0, 6.2, '#855630'); g.strokeStyle = '#4e2c12'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU * 2.2, q = 5.4 - i / 50 * 4.8; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); El(g, -2, -3, 2.4, 1.1, GLINT, -0.5); }),
    cat: ['#a85c1a', '#2c1c12'].map((c) => sprite(10, 10, (g) => { C(g, 0, 0, 3.1, c); El(g, 0, -1.2, 1.6, 0.8, GLINT); })),
    wing: [['#c8701c', '#3a1e0c'], ['#d8d4b4', '#55503a']].map(([c, edge]) => sprite(22, 30, (g) => { for (const d of ['M-1 0 C -8 -1 -10 -8 -5 -9.5 C -2 -10 0 -5 0 0 Z', 'M1 0 C 5 -7 8 -13 2 -13 C -3 -12 -3 -5 -1 0 Z']) { Pt(g, d, c); g.strokeStyle = edge; g.lineWidth = 1; g.stroke(new Path2D(d)); } C(g, 2.4, -9.5, 1.3, edge); })),
  });
  return { food: makeFood, turf, litter, fringe, rug, rugShape, rugPath, onRug, critters };
})();

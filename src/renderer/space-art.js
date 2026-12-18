'use strict';
// Art for the Space world: 20 planet types in the game's flat style (many with an inhabited version), the quasar and
// the three alien warships. Everything here is drawn once into cached canvases.
const SpaceArt = (() => {
  const TAU = Math.PI * 2;
  const rng = (s) => U.rng(s);
  const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  const glow = (g, x, y, r, c, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.4, `rgba(${c},${a * 0.35})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; circle(g, x, y, r); g.fill(); };
  // is a point behind an icon or its label?
  const onIcon = (icons, x, y, m) => icons.some((i) => x > i.cx - 40 - m && x < i.cx + 40 + m && y > i.cy - 34 - m && y < i.cy + 64 + m);
  const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
  const dot = (g, x, y, r) => { circle(g, x, y, r); g.fill(); };
  function blob(g, x, y, R, seed, rough, n, sx = 1) {
    const r = rng(seed), pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = R * (1 + (r() - 0.5) * 2 * rough); pts.push([x + Math.cos(a) * k * sx, y + Math.sin(a) * k]); }
    g.beginPath(); for (let i = 0; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? g.quadraticCurveTo(p[0], p[1], mx, my) : g.moveTo(mx, my); } g.closePath(); g.fill();
  }

  const P = {
    continental: { base: '#1f6fd1', shallow: '#4a9ee0', land: ['#3c9a4a', '#5fb35a', '#4f8f45'], hi: ['#c9b47a', '#8a7a55'], clouds: 'rgba(255,255,255,.78)', cap: '#f4fbff', atm: '120,190,255', lights: '#ffd27a' },
    ocean: { base: '#1667b8', shallow: '#45c4d4', land: ['#3f9a62', '#63b070'], hi: ['#e8d9a4'], few: 1, clouds: 'rgba(255,255,255,.82)', atm: '120,225,255', lights: '#8ff6ff' },
    jungle: { base: '#17808a', shallow: '#3fb7a0', land: ['#2f8d3a', '#4ea542', '#226f33'], hi: ['#8cc152', '#b9cf72'], clouds: 'rgba(240,255,245,.6)', atm: '140,240,195', lights: '#e2ff8a' },
    desert: { base: '#d0733c', shallow: '#e0904c', land: ['#b4582e', '#e8a85c', '#a3462a'], hi: ['#f4cf8a', '#8f3b2a'], canyon: '#7a2f20', clouds: 'rgba(255,225,190,.35)', atm: '255,170,110', lights: '#ffe0a0' },
    arctic: { base: '#8ecde8', shallow: '#c4e9f8', land: ['#eaf8ff', '#d3eefa', '#ffffff'], hi: ['#a9d4ea'], cracks: '#4f9cc8', clouds: 'rgba(255,255,255,.6)', cap: '#ffffff', atm: '180,235,255', lights: '#ffb066' },
    molten: { base: '#3a1512', shallow: '#5a2216', land: ['#4a1c14', '#2a0f0e'], hi: ['#ff9a2a'], cracks: '#ff7a1a', lakes: 1, atm: '255,110,50', lights: '#9fe8ff' },
    toxic: { base: '#6fbe30', shallow: '#c3f25a', land: ['#6a6232', '#584a34', '#76506e'], hi: ['#b9e83c'], craters: 1, clouds: 'rgba(225,255,130,.45)', atm: '180,255,100', lights: '#ff8ae0' },
    gas: { base: '#e9a25a', bands: ['#f6d29a', '#c9733f', '#ffe7bf', '#b85d34', '#f0b978'], spot: ['#c5502e', '#e57b52'], ring: '#e8cfa0', atm: '255,200,140', lights: '#8ff6ff' },
    crystal: { base: '#7b3fb5', facets: ['#a966dd', '#d391f0', '#5a2a96', '#7fc4ee', '#b06ae0', '#46207c'], atm: '220,160,255', lights: '#9dfff2' },
    fungal: { base: '#7d3a8c', shallow: '#a2509c', land: ['#c04f86', '#e07a62', '#933878'], hi: ['#f2b26a'], caps: 1, clouds: 'rgba(255,205,238,.4)', atm: '255,150,220', lights: '#7dffd8' },
    barren: { base: '#9b98a8', shallow: '#a8a5b4', land: ['#827f91', '#b3b0bd', '#76738a'], craters: 2, atm: '200,200,225', lights: '#ffd27a' },
    tomb: { base: '#6a5a48', shallow: '#7d6c52', land: ['#4f4238', '#4d5a34', '#837056'], hi: ['#332a28'], craters: 1, canyon: '#2e231f', clouds: 'rgba(176,146,116,.55)', atm: '205,160,110', lights: '#ffd890', eco: 1 },
    candy: { base: '#ff7fbf', bands: ['#ffc2e1','#c66bff','#ffe3f1','#ff9fd0','#9d6bff'], spot: ['#c93f90','#ff8fc8'], ring: '#ffd3ee', atm: '255,150,220', lights: '#8ff6ff' },
    storm: { base: '#2f5fd0', bands: ['#4d86e8','#2444a8','#74aef5','#3a6fd8','#1d3690'], spot: ['#16256b','#2a3f98'], ring: '#a9c2ff', atm: '120,160,255', lights: '#8ff6ff' },
    violet: { base: '#7a4fc9', bands: ['#a77df0','#53309c','#d0b4ff','#8f62dc','#452680'], spot: ['#ff8fd0','#ffc4e6'], ring: '#cdb2ff', atm: '190,150,255', lights: '#8ff6ff' },
    saturn: { base: '#dcb869', bands: ['#f3dc9c','#b98f4c','#fff0c4','#cda45a','#a67c42'], spot: ['#a67c42','#cda45a'], ring: '#f1d99a', atm: '255,225,150', lights: '#8ff6ff' },
    crimson: { base: '#b8374a', bands: ['#e2645c','#822440','#ffab8a','#c94652','#6b1c3a'], spot: ['#ffd9b0','#fff0d8'], ring: '#ffb9a8', atm: '255,120,120', lights: '#8ff6ff' },
    mint: { base: '#4cc7b0', bands: ['#a8efd9','#2a9a96','#e2fff2','#6ddcc0','#238083'], spot: ['#238083','#6ddcc0'], ring: '#c8fff0', atm: '150,255,220', lights: '#8ff6ff' },
    sunset: { base: '#f0784f', bands: ['#ffb45e','#d94d78','#ffe08a','#8e4aa8','#f4905a'], spot: ['#8e4aa8','#d94d78'], ring: '#ffc9a0', atm: '255,160,130', lights: '#8ff6ff' },
    alien: { base: '#12808c', shallow: '#3ab8b0', land: ['#8a3fb0', '#b657b8', '#6f3396'], hi: ['#e58acb', '#ffb8e0'], clouds: 'rgba(220,255,244,.7)', cap: '#d9fff2', atm: '120,255,220', lights: '#d9ff8a' },
  };
  const ECO = { base: '#24345c', shallow: '#33497a', land: ['#6b7390', '#8089a4', '#565d7a'], hi: ['#aab2c8'], atm: '130,195,255', lights: '#ffd890', city: 1 };

  function planet(g, o, id, lived, R, ringed) {
    const { cx, cy, seed, icons } = o, p = lived && P[id].eco ? ECO : P[id], r = rng(seed * 71 + 5), tilt = (r() - 0.5) * 0.6, rich = true;
    const spread = () => [(r() - 0.5) * R * 1.55, (r() - 0.5) * R * 1.4];
    const ring = (front) => { if (!ringed) return; g.save(); g.translate(cx, cy); g.rotate(tilt - 0.3);
      for (const [k, w, a] of rich ? [[1.48, 0.1, 0.8], [1.63, 0.14, 0.55], [1.85, 0.07, 0.65], [1.97, 0.025, 0.4]] : [[1.55, 0.18, 0.7], [1.85, 0.08, 0.45]]) { g.strokeStyle = p.ring; g.globalAlpha = front ? a : a * 0.7; g.lineWidth = R * w; g.beginPath(); g.ellipse(0, 0, R * k, R * k * 0.28, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke(); } g.restore(); };
    ring(false);
    const at = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * (rich ? 1.13 : 1.1)); at.addColorStop(0, `rgba(${p.atm},.6)`); at.addColorStop(1, `rgba(${p.atm},0)`); g.fillStyle = at; dot(g, cx, cy, R * 1.13);
    g.save(); circle(g, cx, cy, R); g.clip(); g.fillStyle = p.base; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    g.save(); g.translate(cx, cy); g.rotate(tilt);
    if (p.bands) {
      let y = -R; while (y < R) { const h = R * (0.06 + r() * 0.16); g.fillStyle = p.bands[(r() * p.bands.length) | 0]; g.globalAlpha = 0.55 + r() * 0.4; g.beginPath(); for (let x = -R; x <= R + 1; x += R / 14) g.lineTo(x, y + Math.sin(x * 0.04 + y) * h * 0.25); for (let x = R; x >= -R - 1; x -= R / 14) g.lineTo(x, y + h + Math.sin(x * 0.05 + y * 2) * h * 0.25); g.fill();
        if (rich) { g.globalAlpha = 0.5; g.strokeStyle = p.bands[(r() * p.bands.length) | 0]; g.lineWidth = Math.max(1, h * 0.13); g.beginPath(); for (let x = -R; x <= R + 1; x += R / 20) g.lineTo(x, y + h * 0.55 + Math.sin(x * 0.07 + y * 3) * h * 0.22); g.stroke(); }
        y += h * (0.7 + r() * 0.6); }
      g.globalAlpha = 1; g.fillStyle = p.spot[0]; ell(g, R * 0.25, R * 0.3, R * 0.2, R * 0.11); g.fillStyle = p.spot[1]; ell(g, R * 0.25, R * 0.3, R * 0.12, R * 0.062); if (rich) { g.fillStyle = p.spot[0]; ell(g, R * 0.27, R * 0.3, R * 0.05, R * 0.026); g.fillStyle = 'rgba(255,240,215,.7)'; ell(g, -R * 0.42, -R * 0.34, R * 0.07, R * 0.04); ell(g, -R * 0.18, R * 0.55, R * 0.05, R * 0.028); }
    }
    if (p.land) {
      const n = p.few ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const [x, y] = spread(), s = R * (p.few ? 0.1 + r() * 0.13 : 0.18 + r() * 0.24), k = (seed % 100000) * 31 + i;
        if (p.shallow) { g.fillStyle = p.shallow; blob(g, x, y, s * 1.13, k, 0.45, 15); }
        g.fillStyle = p.land[i % p.land.length]; blob(g, x, y, s, k, 0.45, 15);
        if (rich && p.hi) { g.fillStyle = p.hi[i % p.hi.length]; blob(g, x + s * 0.1, y - s * 0.05, s * 0.42, k + 90, 0.55, 12);
          for (let j = 0; j < 3; j++) { const a = r() * TAU; g.fillStyle = p.land[(i + 1) % p.land.length]; blob(g, x + Math.cos(a) * s * 1.35, y + Math.sin(a) * s * 1.2, s * (0.07 + r() * 0.1), k + j * 7, 0.4, 8); } }
      }
    }
    if (p.facets) { const n = rich ? 8 : 7, c = R * 2 / n, pts = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pts.push([-R + i * c + (i % n ? (r() - 0.5) * c * 0.7 : 0), -R + j * c + (j % n ? (r() - 0.5) * c * 0.7 : 0)]);
      g.lineWidth = 1; g.strokeStyle = 'rgba(245,220,255,.4)'; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = pts[j * (n + 1) + i], b = pts[j * (n + 1) + i + 1], d = pts[(j + 1) * (n + 1) + i], e = pts[(j + 1) * (n + 1) + i + 1]; for (const tri of r() > 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]) { g.fillStyle = p.facets[(r() * p.facets.length) | 0]; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(...tri[0]); g.lineTo(...tri[1]); g.lineTo(...tri[2]); g.closePath(); g.fill(); g.stroke(); } } g.globalAlpha = 1;
      if (rich) for (let i = 0; i < 7; i++) { const [x, y] = spread(), s = R * (0.07 + r() * 0.09); g.fillStyle = '#d9c2ff'; g.beginPath(); g.moveTo(x - s * 0.35, y); g.lineTo(x, y - s * 1.4); g.lineTo(x + s * 0.35, y); g.lineTo(x, y + s * 0.3); g.fill(); g.fillStyle = '#8fdcf6'; g.beginPath(); g.moveTo(x, y - s * 1.4); g.lineTo(x + s * 0.35, y); g.lineTo(x, y + s * 0.3); g.fill(); } }
    if (p.caps) for (let i = 0; i < (rich ? 16 : 9); i++) { const [x, y] = spread(), s = R * (0.04 + r() * 0.07); if (onIcon(icons, cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), 4)) continue; g.fillStyle = 'rgba(40,10,60,.35)'; ell(g, x + s * 0.35, y + s * 0.35, s, s * 0.9); g.fillStyle = ['#f2b26a', '#ffd9a8', '#e0608a'][i % 3]; ell(g, x, y, s, s * 0.9); g.fillStyle = 'rgba(255,245,225,.8)'; if (rich) for (let j = 0; j < 3; j++) dot(g, x + (r() - 0.5) * s, y + (r() - 0.5) * s, s * 0.13); else dot(g, x - s * 0.25, y - s * 0.25, s * 0.3); }
    // cracks: edges of a jittered plate grid, so they connect like a broken crust
    if (p.cracks) { const n = rich ? 6 : 5, c = R * 2.2 / n, pt = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pt.push([-R * 1.1 + i * c + (r() - 0.5) * c * 0.75 + (j % 2) * c * 0.3, -R * 1.1 + j * c + (r() - 0.5) * c * 0.75]);
      g.lineCap = 'round'; g.lineJoin = 'round'; const edges = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = j * (n + 1) + i; for (const m of [i < n ? k + 1 : -1, j < n ? k + n + 1 : -1]) if (m >= 0 && r() < 0.8) edges.push([pt[k], [(pt[k][0] + pt[m][0]) / 2 + (r() - 0.5) * c * 0.3, (pt[k][1] + pt[m][1]) / 2 + (r() - 0.5) * c * 0.3], pt[m], 0.55 + r() * 0.8]); }
      const w = R * (p.lakes ? 0.022 : 0.011);
      for (const [col, k] of p.lakes ? [['rgba(255,80,20,.35)', 2.4], [p.cracks, 1], ['#ffc04a', rich ? 0.35 : 0]] : [[p.cracks, 1]]) { if (!k) continue; g.strokeStyle = col; for (const [u, m, v, t] of edges) { g.lineWidth = w * t * k; g.beginPath(); g.moveTo(...u); g.lineTo(...m); g.lineTo(...v); g.stroke(); } } }
    if (p.lakes) { for (let i = 0; i < 4; i++) { const [x, y] = spread(), s = R * (0.07 + r() * 0.11); g.fillStyle = '#e8501a'; blob(g, x, y, s * 1.2, i + 4, 0.4, 11); g.fillStyle = '#ffa026'; blob(g, x, y, s * 0.82, i + 4, 0.4, 11); if (rich) { g.fillStyle = '#ffd860'; blob(g, x, y, s * 0.4, i + 9, 0.4, 9); } } for (let i = 0; i < 5; i++) { const [x, y] = spread(); glow(g, x, y, R * 0.3, '255,120,30', 0.4); } }
    if (p.canyon) { g.strokeStyle = p.canyon; g.lineCap = 'round'; g.lineWidth = Math.max(2, R * 0.04); g.beginPath(); g.moveTo(-R * 0.75, R * 0.05); g.bezierCurveTo(-R * 0.35, -R * 0.12, -R * 0.1, R * 0.28, R * 0.25, R * 0.1); g.quadraticCurveTo(R * 0.45, 0, R * 0.62, R * 0.12); g.stroke(); if (rich) { g.lineWidth = Math.max(1, R * 0.016); g.beginPath(); g.moveTo(-R * 0.2, R * 0.07); g.quadraticCurveTo(-R * 0.05, R * 0.3, R * 0.05, R * 0.36); g.moveTo(R * 0.1, R * 0.15); g.quadraticCurveTo(R * 0.2, -R * 0.1, R * 0.4, -R * 0.2); g.stroke(); } }
    if (p.city) { g.strokeStyle = 'rgba(255,214,140,.55)'; g.lineWidth = Math.max(1, R * 0.012); for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(0, i * R * 0.34, R * 1.05, R * 0.14, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(i * R * 0.3, 0, R * 0.17, R * 1.05, 0, 0, TAU); g.stroke(); }
      for (let i = 0; i < (rich ? 60 : 30); i++) { const [x, y] = spread(), s = R * (0.025 + r() * 0.04); g.fillStyle = ['#c3cadc', '#9aa3be', '#e6eaf4'][i % 3]; g.fillRect(x, y, s, s * (0.6 + r())); } }
    if (p.clouds) for (let i = 0; i < (rich ? 8 : 9); i++) { const [x, y] = spread(), w = R * (0.15 + r() * 0.28), a = (r() - 0.5) * 0.4;
      // no bright cloud behind an icon or its label
      const ct = Math.cos(tilt), st = Math.sin(tilt); if ([-1, -0.5, 0, 0.5, 1].some((k) => { const lx = x + k * w; return onIcon(icons, cx + lx * ct - y * st, cy + lx * st + y * ct, R * 0.03 > 6 ? 6 : R * 0.03); })) continue;
      if (rich) { g.fillStyle = 'rgba(0,10,40,.16)'; ell(g, x + R * 0.04, y + R * 0.05, w, R * 0.045, a); g.fillStyle = p.clouds; ell(g, x, y, w, R * 0.045, a); ell(g, x + w * 0.35, y - R * 0.035, w * 0.55, R * 0.038, a); ell(g, x - w * 0.45, y + R * 0.028, w * 0.45, R * 0.028, a); } else { g.fillStyle = p.clouds; ell(g, x, y, w, R * 0.04, a); } }
    if (p.cap) { g.fillStyle = p.cap; ell(g, 0, -R * 0.95, R * 0.6, R * 0.17); if (rich) ell(g, R * 0.05, R * 0.98, R * 0.42, R * 0.11); }
    g.restore();
    for (let i = 0; i < (p.craters ? (p.craters > 1 ? (rich ? 17 : 11) : 6) : 0); i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.9, s = R * (0.035 + r() * (p.craters > 1 ? 0.1 : 0.06)), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (rich) { g.fillStyle = 'rgba(255,255,255,.2)'; dot(g, x + s * 0.12, y + s * 0.14, s * 1.12); } g.fillStyle = 'rgba(0,0,0,.24)'; dot(g, x, y, s); g.fillStyle = 'rgba(255,255,255,.14)'; dot(g, x - s * 0.25, y - s * 0.25, s * 0.72); }
    // settlements on the day side: small glass domes joined by roads
    if (lived && !p.city && !p.bands) { const towns = []; for (let i = 0; i < (rich ? 5 : 3); i++) for (let k = 0; k < 30; k++) { const x = cx - R * 0.7 + r() * R * 1.15, y = cy - R * 0.68 + r() * R * 1.15; if (Math.hypot(x - cx, y - cy) < R * 0.86 && !onIcon(icons, x, y, R * 0.07)) { towns.push([x, y]); break; } }
      g.strokeStyle = 'rgba(255,245,215,.5)'; g.lineWidth = Math.max(1, R * 0.008); g.beginPath(); towns.forEach(([x, y], i) => i ? g.quadraticCurveTo((x + towns[i - 1][0]) / 2, y - R * 0.1, x, y) : g.moveTo(x, y)); g.stroke();
      for (const [x, y] of towns) for (let j = 0; j < (rich ? 3 : 2); j++) { const s = R * (j ? 0.028 : 0.048), dx = x + j * R * 0.062 * (j > 1 ? -1 : 1), dy = y + j * R * 0.012; g.fillStyle = '#e9eef8'; g.beginPath(); g.arc(dx, dy, s, Math.PI, TAU); g.fill(); g.fillStyle = p.lights; g.fillRect(dx - s, dy, s * 2, s * 0.28); } }
    const sh = g.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.05, cx - R * 0.2, cy - R * 0.2, R * 1.45);
    sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.7, 'rgba(6,2,30,.35)'); sh.addColorStop(1, 'rgba(4,0,20,.85)'); g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (lived && !p.bands) { g.fillStyle = p.lights; for (let i = 0; i < (rich ? 15 : 10); i++) { const a = -0.35 + r() * 2.1, d = R * (0.42 + r() * 0.5), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; for (let k = 0; k < (rich ? 11 : 7); k++) { const lx = x + (r() - 0.5) * R * 0.2, ly = y + (r() - 0.5) * R * 0.13, s = 0.7 + r() * Math.min(2.2, R * 0.009); if (!onIcon(icons, lx, ly, 2)) dot(g, lx, ly, s); } } }
    g.restore();
    g.strokeStyle = `rgba(${p.atm},.65)`; g.lineWidth = Math.max(1.5, R * 0.025); g.beginPath(); g.arc(cx, cy, R - 1, Math.PI * 0.95, Math.PI * 1.65); g.stroke();
    ring(true);
    if (lived && p.bands) skimmers(g, o, R, p);
    if (lived && (id === 'continental' || id === 'tomb')) spaceRing(g, o, R, p, true);
  }
  // gas giants are lived in from floating platforms
  function skimmers(g, o, R, p) {
    const r = rng(o.seed + 9); let n = 0;
    for (let k = 0; k < 60 && n < 4; k++) {
      const a = r() * TAU, d = Math.sqrt(r()) * R * 0.78, x = o.cx + Math.cos(a) * d, y = o.cy + Math.sin(a) * d, s = Math.min(R, 190);
      if (onIcon(o.icons, x, y, s * 0.09)) continue; n++;
      g.strokeStyle = 'rgba(127,240,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - s * 0.16, y + s * 0.03); g.lineTo(x, y); g.stroke();
      g.fillStyle = '#dfe6f4'; ell(g, x, y, s * 0.055, s * 0.018, -0.2); g.fillRect(x - s * 0.008, y - s * 0.04, s * 0.016, s * 0.04); g.fillStyle = p.lights; dot(g, x, y + s * 0.012, s * 0.01);
    }
  }
  // orbital ring round a capital world. The near half is only drawn where it can pass between the icons;
  // otherwise just the tips show past the planet's edge.
  function spaceRing(g, o, R, p) {
    const tilt = -0.22, c = Math.cos(tilt), s = Math.sin(tilt), s2 = Math.min(R, 230);
    const at = (lat, t) => { const rx = R * 1.2 * Math.sqrt(1 - lat * lat * 0.6), x = Math.cos(t) * rx, y = Math.sin(t) * rx * 0.25 + lat * R; return [o.cx + x * c - y * s, o.cy + x * s + y * c]; };
    const lat = [0, 0.34, -0.34, 0.56, -0.56, 0.7].find((l) => { for (let i = 0; i <= 40; i++) { const [x, y] = at(l, i / 40 * Math.PI); if (onIcon(o.icons, x, y, 5)) return false; } return true; });
    if (lat === undefined) return;
    g.lineCap = 'round';
    for (const [w, col] of [[s2 * 0.036, '#7d879e'], [s2 * 0.012, '#eef2fb']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 48; i++) { const q = at(lat, i / 48 * Math.PI); i ? g.lineTo(...q) : g.moveTo(...q); } g.stroke(); }
    for (let i = 1; i < 12; i++) { const [x, y] = at(lat, i / 12 * Math.PI); g.fillStyle = '#c3cbdd'; g.fillRect(x - s2 * 0.025, y - s2 * 0.027, s2 * 0.05, s2 * 0.054); g.fillStyle = p.lights; dot(g, x, y, Math.max(1, s2 * 0.01)); }
    for (const t of [0, Math.PI]) { const [x, y] = at(lat, t); habitat(g, x, y, s2 * 0.07, tilt, p.lights); }
  }
  // small station: solar wings, spinning-ring hull, beacon (also used live for stations in orbit)
  function habitat(g, x, y, s, a, light) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = '#28427e'; g.fillRect(-s * 2.2, -s * 0.5, s * 1.3, s); g.fillRect(s * 0.9, -s * 0.5, s * 1.3, s);
    g.fillStyle = '#8d97ae'; g.fillRect(-s * 2.2, -s * 0.07, s * 4.4, s * 0.14);
    g.strokeStyle = '#e6ebf5'; g.lineWidth = s * 0.24; g.beginPath(); g.ellipse(0, 0, s * 0.85, s * 0.42, 0, 0, TAU); g.stroke();
    g.fillStyle = '#cfd6e6'; g.fillRect(-s * 0.22, -s * 0.8, s * 0.44, s * 1.6);
    g.fillStyle = light; dot(g, 0, -s * 0.8, s * 0.16); g.restore();
  }

  // ------------------------------------------------------------ quasar: a galactic nucleus (spiral host, blazing core, jets)
  // the host galaxy face on: flat tapered arms in three layers, then stars. The world squashes and slowly turns it.
  function galaxyDisk(g) {
    const r = rng(21);
    glow(g, 0, 0, 262, '90,100,255', 0.42);
    const arm = (turn, from, to, width, col) => {
      const out = [], inn = [];
      for (let i = 0; i <= 60; i++) { const u = i / 60, a = turn + u * 4.3, d = from + u * (to - from), w = width * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)); out.push([Math.cos(a) * (d + w), Math.sin(a) * (d + w)]); inn.push([Math.cos(a) * (d - w), Math.sin(a) * (d - w)]); }
      g.beginPath(); out.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); for (let i = inn.length - 1; i >= 0; i--) g.lineTo(...inn[i]); g.closePath(); g.fillStyle = col; g.fill();
    };
    for (const t of [Math.PI / 2, Math.PI * 1.5]) arm(t, 34, 214, 17, 'rgba(120,90,220,.5)'); // faint outer pair
    for (const t of [0, Math.PI]) { arm(t, 24, 238, 38, 'rgba(105,100,235,.55)'); arm(t + 0.05, 26, 226, 22, 'rgba(150,160,255,.78)'); arm(t + 0.1, 28, 196, 9, 'rgba(215,230,255,.9)'); arm(t + 0.12, 20, 96, 13, 'rgba(255,225,190,.9)'); }
    for (let i = 0; i < 230; i++) {
      const u = Math.pow(r(), 0.8), a = (i % 2) * Math.PI + u * 4.3 + (r() - 0.5) * 0.5, d = 28 + u * 215 + (r() - 0.5) * 26;
      g.fillStyle = ['#ffffff', '#ffffff', '#cfe0ff', '#ff9fd0', '#ffe3b0'][i % 5]; circle(g, Math.cos(a) * d, Math.sin(a) * d, 0.9 + r() * 2 * (1 - u * 0.5)); g.fill();
    }
    for (let i = 0; i < 9; i++) { const u = 0.25 + r() * 0.65, a = (i % 2) * Math.PI + u * 4.3, d = 28 + u * 200; glow(g, Math.cos(a) * d, Math.sin(a) * d, 15 + r() * 12, i % 3 ? '150,200,255' : '255,120,190', 0.7); }
    glow(g, 0, 0, 96, '255,215,170', 0.9);
  }
  // one jet, pointing up from (40, 330) in an 80 x 330 canvas
  function jet(g) {
    g.translate(40, 330); g.globalCompositeOperation = 'lighter';
    for (const [w, a, c] of [[22, 0.2, '170,120,255'], [10, 0.55, '190,150,255'], [3, 0.95, '245,235,255']]) { const q = g.createLinearGradient(0, 0, 0, -320); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(-w * 0.25, 0); g.lineTo(w * 0.25, 0); g.lineTo(w, -320); g.lineTo(-w, -320); g.fill(); }
    for (let i = 1; i <= 3; i++) { g.save(); g.translate(0, -i * 74); g.scale(1, 0.55); glow(g, 0, 0, 13 + i * 5, '200,160,255', 0.85 - i * 0.16); g.restore(); }
  }
  // the active core: flat glowing rings and a long cross-shaped flare
  function core(g) {
    g.translate(150, 150); glow(g, 0, 0, 84, '255,220,170', 0.9);
    for (const [r, c] of [[26, 'rgba(255,190,120,.55)'], [18, 'rgba(255,230,180,.85)'], [11, '#fffdf2']]) { g.fillStyle = c; circle(g, 0, 0, r); g.fill(); }
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [dx, dy] of [[146, 0], [0, 100]]) { const q = g.createLinearGradient(-dx, -dy, dx, dy); q.addColorStop(0, 'rgba(200,220,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(200,220,255,0)'); g.strokeStyle = q; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-dx, -dy); g.lineTo(dx, dy); g.stroke(); }
  }

  // ------------------------------------------------------------ pulsar: a far-off magnetar with looping field lines
  const FIELD = [[44, 24, 0.95], [76, 46, 0.65], [112, 70, 0.4], [150, 94, 0.22]]; // reach x, reach y, strength
  // field loops and star, centred in a 360 x 220 canvas
  function magnetar(g) {
    g.translate(180, 110); glow(g, 0, 0, 108, '60,220,210', 0.4);
    for (const [rx, ry, a] of FIELD) for (const s of [-1, 1]) { g.strokeStyle = `rgba(140,255,232,${a})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -9); g.bezierCurveTo(s * rx * 1.35, -ry * 1.35, s * rx * 1.35, ry * 1.35, 0, 9); g.stroke(); }
    const q = g.createRadialGradient(-5, -5, 1, 0, 0, 14); q.addColorStop(0, '#ffffff'); q.addColorStop(0.55, '#d8f4ff'); q.addColorStop(1, '#3fbfd0'); g.fillStyle = q; circle(g, 0, 0, 14); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.4; circle(g, 0, 0, 17); g.stroke();
  }
  // one short jet pointing right from (0, 22) in a 150 x 44 canvas
  function magnetarJet(g) {
    g.translate(0, 22); g.globalCompositeOperation = 'lighter';
    for (const [w, a, c] of [[17, 0.13, '110,255,230'], [9, 0.24, '110,255,230'], [2.6, 0.7, '235,255,252']]) { const q = g.createLinearGradient(0, 0, 148, 0); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(90, -w * 0.8, 148, -w); g.lineTo(148, w); g.quadraticCurveTo(90, w * 0.8, 0, 1); g.fill(); }
  }
  // a charge riding field loop i (side s), u = 0..1 from the north pole round to the south
  function fieldPoint(i, s, u) {
    const [rx, ry, a] = FIELD[i], v = 1 - u, k = 3 * v * v * u, m = 3 * v * u * u;
    return { x: s * rx * 1.35 * (k + m), y: -9 * v * v * v - ry * 1.35 * k + ry * 1.35 * m + 9 * u * u * u, a };
  }

  // ------------------------------------------------------------ the cursor's black hole: spiral streams falling in
  function swirl(g) {
    g.translate(80, 80); glow(g, 0, 0, 78, '140,100,255', 0.6);
    for (const [turn, col, w] of [[0, 'rgba(120,110,240,.8)', 11], [TAU / 3, 'rgba(200,110,220,.75)', 9], [TAU * 2 / 3, 'rgba(110,190,255,.75)', 9]]) for (const [k, c] of [[1, col], [0.34, 'rgba(240,235,255,.85)']]) {
      const out = [], inn = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40, a = turn + u * 3.9, d = 70 - u * 50, t = w * k * Math.sin(Math.PI * (0.04 + u * 0.8)); out.push([Math.cos(a) * (d + t), Math.sin(a) * (d + t)]); inn.push([Math.cos(a) * (d - t), Math.sin(a) * (d - t)]); }
      g.beginPath(); out.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); for (let i = inn.length - 1; i >= 0; i--) g.lineTo(...inn[i]); g.closePath(); g.fillStyle = c; g.fill();
    }
    glow(g, 0, 0, 34, '225,215,255', 0.9);
  }

  // ------------------------------------------------------------ armada: rounded flat hulls, soft gradients, few details
  const lin = (g, y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; };
  const shape = (g, fill, fn) => { g.beginPath(); fn(); g.closePath(); g.fillStyle = fill; g.fill(); };
  const flame = (g, x, y, s, c) => { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, s * 3.4, c, 0.85); g.fillStyle = `rgba(${c},.5)`; g.beginPath(); g.moveTo(x, y - s * 0.8); g.quadraticCurveTo(x - s * 3, y, x - s * 5.5, y); g.quadraticCurveTo(x - s * 3, y, x, y + s * 0.8); g.fill(); g.fillStyle = '#fff'; ell(g, x, y, s * 0.35, s * 0.75); g.restore(); };
  const lamps = (g, x0, x1, y, step, c) => { g.fillStyle = c; for (let x = x0; x <= x1; x += step) dot(g, x, y, 1.7); };
  const shine = (g, x0, y0, x1, y1) => { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 2, x1, y1); g.stroke(); };
  const SHIPS = [
    { name: 'Cruiser', draw(g, rich) {
      flame(g, -72, -5, 5, '90,200,255'); flame(g, -72, 9, 5, '90,200,255');
      shape(g, '#56648a', () => { g.moveTo(-60, -10); g.quadraticCurveTo(-40, -34, -14, -28); g.lineTo(0, -10); });
      shape(g, lin(g, -16, 18, ['#f2f6ff', '#aab8da', '#59648c', '#2b3256']), () => { g.moveTo(-74, -12); g.quadraticCurveTo(10, -20, 94, 0); g.quadraticCurveTo(30, 22, -66, 16); g.quadraticCurveTo(-78, 4, -74, -12); });
      shape(g, '#d5dded', () => { g.moveTo(-40, -15); g.quadraticCurveTo(-30, -31, -6, -28); g.quadraticCurveTo(8, -24, 14, -14); });
      g.fillStyle = '#7fd1ff'; ell(g, -6, -22, 8, 4);
      shape(g, '#e8793a', () => { g.moveTo(32, -12); g.lineTo(46, -9); g.lineTo(36, 13); g.lineTo(22, 15); });
      lamps(g, -58, 14, -2, 12, '#fff0b0'); shine(g, -66, -9, 66, -5);
      if (rich) { shape(g, '#e8793a', () => { g.moveTo(-62, -11); g.lineTo(-54, -12); g.lineTo(-58, 15); g.lineTo(-66, 14); }); lamps(g, -44, 4, 8, 12, '#8fe6ff'); g.strokeStyle = 'rgba(40,50,90,.35)'; g.lineWidth = 1; for (const x of [-30, -4, 58]) { g.beginPath(); g.moveTo(x, -14); g.lineTo(x - 4, 14); g.stroke(); }
        g.strokeStyle = '#c9d2e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(-22, -28); g.lineTo(-22, -42); g.stroke(); g.fillStyle = '#ff6ec7'; dot(g, -22, -43, 2.6); shape(g, '#8b97b8', () => { g.moveTo(24, -14); g.quadraticCurveTo(30, -22, 40, -12); }); g.fillStyle = '#c9d2e6'; g.fillRect(34, -18, 17, 2); } } },
    { name: 'Carrier', draw(g, rich) {
      for (const y of [-10, 2, 14]) flame(g, -80, y, 3.8, '255,165,75');
      shape(g, '#a3987f', () => { g.moveTo(-34, -16); g.quadraticCurveTo(-24, -36, 4, -34); g.quadraticCurveTo(24, -32, 30, -16); });
      shape(g, lin(g, -20, 22, ['#eee3cc', '#bfb19a', '#6e6258', '#37302f']), () => { g.moveTo(-78, -18); g.lineTo(54, -18); g.quadraticCurveTo(88, -14, 92, -7); g.lineTo(62, -2); g.lineTo(92, 5); g.quadraticCurveTo(86, 14, 52, 22); g.lineTo(-74, 22); g.quadraticCurveTo(-90, 2, -78, -18); });
      shape(g, lin(g, -6, 10, ['#5a3416', '#ffbe5c']), () => g.roundRect(-38, -6, 78, 15, 7));
      shape(g, '#b0483f', () => g.roundRect(-70, -15, 22, 34, 7));
      g.fillStyle = '#7fd1ff'; for (const x of [-14, -2, 10]) dot(g, x, -26, 3);
      lamps(g, -36, 46, -12, 11, '#fff0b0'); shine(g, -74, -15, 62, -15);
      if (rich) { g.fillStyle = '#37302f'; for (const x of [-20, 2, 24]) g.fillRect(x, -6, 3, 15); for (const x of [-30, -9, 13]) shape(g, '#2c2536', () => { g.moveTo(x - 4, 2); g.lineTo(x + 7, 4); g.lineTo(x - 4, 7); }); lamps(g, -38, 42, 15, 10, '#ffd9a0'); g.strokeStyle = '#d8cdb6'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -34); g.lineTo(2, -44); g.stroke(); g.fillStyle = '#ff5a5a'; dot(g, 2, -45, 2.4); } } },
    { name: 'Science ship', draw(g, rich) {
      flame(g, -80, 0, 5.5, '110,255,200');
      for (const s of [-1, 1]) { shape(g, '#58708a', () => { g.moveTo(-50, s * 4); g.quadraticCurveTo(-34, s * 30, -14, s * 32); g.lineTo(4, s * 30); g.quadraticCurveTo(-16, s * 22, -18, s * 4); }); shape(g, '#dce8f0', () => g.roundRect(-30, s * 31 - 4, 56, 8, 4)); g.fillStyle = '#6fffd0'; dot(g, 27, s * 31, 2.8); }
      shape(g, lin(g, -9, 9, ['#f4fbff', '#b4c6d4', '#56697e']), () => g.roundRect(-80, -8, 124, 16, 8));
      g.fillStyle = lin(g, -27, 27, ['#f6fcff', '#a8bccb', '#4a6076']); ell(g, 54, 0, 17, 28); g.fillStyle = '#1b4150'; ell(g, 59, 0, 9, 19); glow(g, 63, 0, 20, '110,255,210', 0.8);
      g.strokeStyle = '#dce8f0'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(62, 0); g.lineTo(87, 0); g.stroke(); g.fillStyle = '#baffe8'; dot(g, 89, 0, 3.4);
      shape(g, '#c2d4e0', () => { g.moveTo(-38, -7); g.quadraticCurveTo(-24, -20, 0, -17); g.lineTo(14, -7); }); g.fillStyle = '#3fe0ff'; for (const x of [-22, -10, 2]) dot(g, x, -12, 2.4);
      g.fillStyle = '#2f9b94'; g.fillRect(-64, -8, 8, 16); shine(g, -72, -5, 36, -5);
      if (rich) { g.fillRect(24, -8, 5, 16); lamps(g, -48, 14, 1, 10, '#fff0b0'); g.strokeStyle = 'rgba(40,60,90,.35)'; g.lineWidth = 1; for (const x of [-34, -8]) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x, 8); g.stroke(); } } } },
  ];
  // id order matters only for variety: neighbours in the list look different
  const TYPES = ['gas', 'ocean', 'molten', 'arctic', 'candy', 'toxic', 'desert', 'storm', 'violet', 'alien', 'barren', 'saturn', 'jungle', 'crystal', 'crimson', 'continental', 'mint', 'sunset', 'fungal', 'tomb'];
  return {
    TYPES, planet, habitat,
    info: (id) => P[id],
    pulsar: () => ({ body: U.cache(360, 220, magnetar), jet: U.cache(150, 44, magnetarJet) }),
    fieldPoint,
    swirl: () => U.cache(160, 160, swirl),
    quasar: () => ({
      disk: U.cache(540, 540, (g) => { g.translate(270, 270); galaxyDisk(g); }),
      jet: U.cache(80, 330, jet),
      core: U.cache(300, 300, core),
    }),
    ships: () => SHIPS.map((s) => U.sprite(440, (g) => { g.scale(2, 2); s.draw(g, true); })), // 220 px art at 2x
  };
})();

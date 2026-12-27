'use strict';
// Wallpaper City: the painting kit. One camera and one sun for the whole city.
// World: x to the right, y towards the viewer (ground plane), z up. Screen = (x, y * K - z * HZ). Everything that stands is built
// from 3D faces that are culled and shaded here, so nothing can be painted from another angle.
// Everything is painted twice: once with the daylight picture as `g`, once with `g` = CityArt.none and `CityArt.L` = the lamps and
// windows that glow at night (black = no light). Never both at once: jumping between two canvases is very slow on the graphics card.
window.CityArt = (function () {
  const TAU = Math.PI * 2, K = 0.72, HZ = 0.7, SUN = [-0.56, 0.42, 0.71];
  const nop = () => {}, stop = { addColorStop: nop }, none = { isNone: true, createLinearGradient: () => stop, createRadialGradient: () => stop }; for (const k of ['save', 'restore', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'fill', 'stroke', 'clip', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'drawImage', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'setLineDash']) none[k] = nop;
  const A = { TAU, K, HZ, SUN, L: null, none };
  // ------------------------------------------------------------ colour
  const memo = new Map();
  const rgb = (c) => { let v = memo.get(c); if (!v) { const n = parseInt(c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; memo.set(c, v); } return v; };
  const hex = (r, g, b) => '#' + ((1 << 24) | (Math.max(0, Math.min(255, Math.round(r))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(b)))).toString(16).slice(1);
  const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k); };
  const lit = (c, k) => mix(c, '#fffaf0', k), dim = (c, k) => mix(c, '#16204a', k);
  const tone = (c, f) => f >= 1 ? lit(c, Math.min(0.5, (f - 1) * 0.9)) : dim(c, Math.min(0.75, (1 - f) * 0.9)); // shade goes cool, light goes warm
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  // ------------------------------------------------------------ camera
  const px = (p) => p[0], py = (p) => p[1] * K - (p[2] || 0) * HZ;
  const trace = (g, pts) => { g.beginPath(); g.moveTo(px(pts[0]), py(pts[0])); for (let i = 1; i < pts.length; i++) g.lineTo(px(pts[i]), py(pts[i])); g.closePath(); };
  const normal = (p) => { let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; x += (a[1] - b[1]) * ((a[2] || 0) + (b[2] || 0)); y += ((a[2] || 0) - (b[2] || 0)) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const light = (n) => { const d = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]; return 0.74 + 0.36 * Math.max(0, d) + 0.16 * Math.min(0, d) + 0.05 * Math.max(0, n[2]); };
  // a flat face; the normal is turned towards the outside given by `up` (true = the side with positive z) or by the winding
  function face(g, pts, col, o) {
    let n = normal(pts); if (o && o.up ? n[2] < 0 : false) n = [-n[0], -n[1], -n[2]];
    if (!(o && o.both) && n[1] * HZ + n[2] * K < 0.004) return false; // turned away from the camera
    const c = o && o.raw ? col : tone(col, light(n)); if (!g.isNone) trace(g, pts); g.fillStyle = c; g.fill(); if (o && o.seam) { g.strokeStyle = c; g.lineWidth = 0.6; g.lineJoin = 'round'; g.stroke(); }
    if (A.L) { trace(A.L, pts); A.L.fillStyle = (o && o.glow) || '#000'; A.L.fill(); }
    return true;
  }
  const blackout = (pts) => { if (A.L) { trace(A.L, pts); A.L.fillStyle = '#000'; A.L.fill(); } };
  // footprints run so that their outward sides come out right: clockwise on screen
  const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const cw = (p) => area(p) < 0 ? p.slice().reverse() : p;
  const obb = (cx, cy, a, w, d) => { const c = Math.cos(a), s = Math.sin(a), f = (x, y) => [cx + x * c - y * s, cy + x * s + y * c]; return [f(-w / 2, -d / 2), f(w / 2, -d / 2), f(w / 2, d / 2), f(-w / 2, d / 2)]; };
  const frame = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y, z = 0) => [cx + x * c - y * s, cy + x * s + y * c, z]; };
  const at = (p, z) => p.map((q) => [q[0], q[1], z]);
  const centre = (p) => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
  const inset = (p, k) => { const c = centre(p); return p.map((q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1; return [q[0] - (q[0] - c[0]) / l * k * 1.35, q[1] - (q[1] - c[1]) / l * k * 1.35]; }); };
  const scaleP = (p, k, a = 0) => { const c = centre(p), co = Math.cos(a), s = Math.sin(a); return p.map((q) => { const x = (q[0] - c[0]) * k, y = (q[1] - c[1]) * k; return [c[0] + x * co - y * s, c[1] + x * s + y * co]; }); };
  const ring = (cx, cy, rx, ry, n = 20, a0 = 0) => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
  const chamfer = (p, k) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k1 = Math.min(k, l1 * 0.4), k2 = Math.min(k, l2 * 0.4); o.push([b[0] + (a[0] - b[0]) / l1 * k1, b[1] + (a[1] - b[1]) / l1 * k1], [b[0] + (c[0] - b[0]) / l2 * k2, b[1] + (c[1] - b[1]) / l2 * k2]); } return o; };
  // run f on both passes with the wall's own axes: x along the wall, y up
  function onWall(g, a, b, z, f) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    for (const c of g.isNone ? [A.L] : A.L ? [g, A.L] : [g]) { if (!c) continue; c.save(); c.transform(ux, uy * K, 0, -HZ, a[0], a[1] * K - z * HZ); f(c, l, c !== g); c.restore(); }
  }
  // ------------------------------------------------------------ facades
  const WARM = ['#ffce7a', '#ffdf9e', '#ffb860', '#ffe9c4', '#bfe0ff'], AWN = ['#d5483f', '#2f8f8a', '#e9a13b', '#3f6fb5', '#7d5aa6', '#4f9b57', '#f2efe6'];
  const GLASS = '#2b4a6b';
  // styles: punch, tall, strip, glass, fins, brick, deck, panel, grid, arch, plain, mill
  function facade(g, a, b, z, h, s, r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, f = light([nx, ny, 0]); if (len < 5 || h < 5) return;
    const seed = Math.abs(Math.round(a[0] * 73.1 + a[1] * 191.7 + b[0] * 37.3 + z * 7)) + 1, st = s.style, col = s.col, glass = tone(s.glass || GLASS, f * 1.02), gl2 = tone(mix(s.glass || GLASS, '#9fd3e8', 0.5), f), pale = tone(s.trim || lit(col, 0.45), f), dark = tone(dim(col, 0.3), f), shop = s.shop && h > 13 ? 9.5 : 0, z0 = shop + (shop ? 1 : 2), top = h - 2.5;
    onWall(g, a, b, z, (c, l, night) => {
      const q = U.rng(seed), R = (x, y, w, hh) => c.rect(x, y, w, hh), fill = (v) => { c.fillStyle = v; c.fill(); };
      const on = s.night === undefined ? 0.42 : s.night, panes = []; // [x, y, w, h]
      const grid = (dx, dy, w, hh, m = 3) => { const n = Math.max(1, Math.floor((l - m * 2 + dx - w) / dx)), rows = Math.floor((top - z0 - hh) / dy) + 1, off = (l - (n - 1) * dx - w) / 2; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) panes.push([off + i * dx, z0 + 0.8 + j * dy, w, hh]); return rows; };
      if (st === 'punch') grid(6.4, 8.4, 3.2, 4.6); else if (st === 'tall') grid(5.2, 11, 2.6, 8); else if (st === 'brick') grid(7, 9, 3.6, 5.2); else if (st === 'arch') grid(9.5, 15, 5.4, 10.5); else if (st === 'mill') grid(8.6, 10.5, 5.8, 6.4); else if (st === 'deck') grid(8, 8.4, 5, 4.8); else if (st === 'panel') grid(5.8, 8, 4.4, 4.4); else if (st === 'grid') grid(5, 7, 4.2, 6.2, 1.5);
      else if (st === 'strip') { for (let y = z0 + 1.5; y < top - 3; y += 7.6) { let x = 2; while (x < l - 3) { const w = Math.min(l - 2 - x, 5 + q() * 9); panes.push([x, y, w - 0.5, 3.9]); x += w; } } } else if (st === 'glass' || st === 'fins') { for (let y = z0; y < top - 1; y += 7) for (let x = 1; x < l - 2; x += 5) panes.push([x, y, Math.min(4.6, l - 1 - x), Math.min(6.5, top - y)]); }
      if (!night) {
        if (st === 'glass') { const v = c.createLinearGradient(0, 0, l * 0.4, h); v.addColorStop(0, tone(dim(s.glass || '#2f6d93', 0.25), f)); v.addColorStop(0.55, tone(s.glass || '#2f6d93', f)); v.addColorStop(1, tone(mix(s.glass || '#2f6d93', '#cdeaf5', 0.62), f)); c.beginPath(); R(0.8, z0 - 1, l - 1.6, top - z0 + 1); fill(v); c.beginPath(); for (const p of panes) if (q() < 0.16) R(p[0], p[1], p[2], p[3]); c.globalAlpha = 0.28; fill('#e6f6ff'); c.globalAlpha = 1; c.beginPath(); for (let y = z0 + 6.6; y < top; y += 7) R(0.8, y, l - 1.6, 0.6); for (let x = 5.6; x < l - 3; x += 10) R(x, z0, 0.5, top - z0); c.globalAlpha = 0.5; fill(tone(lit(s.glass || '#2f6d93', 0.35), f)); c.globalAlpha = 1; }
        else if (st === 'fins') { c.beginPath(); R(1, z0 - 1, l - 2, top - z0 + 1); fill(glass); c.beginPath(); for (const p of panes) if (q() < 0.3) R(p[0], p[1], p[2], p[3]); fill(gl2); c.beginPath(); for (let x = 1; x < l - 1; x += 3.7) R(x, z0 - 1, 1.5, top - z0 + 2); fill(pale); }
        else {
          c.beginPath(); const T = st === 'arch'; for (const p of panes) { if (T) { c.moveTo(p[0], p[1]); c.lineTo(p[0], p[1] + p[3] - p[2] / 2); c.arc(p[0] + p[2] / 2, p[1] + p[3] - p[2] / 2, p[2] / 2, Math.PI, 0, true); c.lineTo(p[0] + p[2], p[1]); c.closePath(); } else R(p[0], p[1], p[2], p[3]); } fill(glass);
          c.beginPath(); for (const p of panes) if (q() < 0.38) R(p[0] + 0.3, p[1] + p[3] * 0.45, p[2] - 0.6, p[3] * (T ? 0.2 : 0.5)); fill(gl2);
          if (st === 'punch' || st === 'brick' || st === 'tall') { c.beginPath(); for (const p of panes) R(p[0] - 0.5, p[1] - 0.8, p[2] + 1, 0.8); fill(pale); }
          if (st === 'brick') { c.beginPath(); for (const p of panes) R(p[0] - 0.3, p[1] + p[3], p[2] + 0.6, 0.9); fill(tone(lit(col, 0.25), f)); }
          if (st === 'deck') { c.beginPath(); for (const p of panes) R(p[0] - 1, p[1] - 1.4, p[2] + 2, 1); fill(pale); c.beginPath(); for (const p of panes) R(p[0] - 1, p[1] - 0.4, p[2] + 2, 1.7); c.globalAlpha = 0.6; fill(tone(s.accent || '#a9d3dc', f)); c.globalAlpha = 1; }
          if (st === 'panel') { for (const k of [0, 1]) { c.beginPath(); for (const p of panes) { const v = q(); if (k ? v > 0.8 : v < 0.24) R(p[0] - 0.4, p[1] - 0.6, p[2] + 0.8, p[3] + 1); } fill(tone(k ? s.accent || '#e08a4a' : lit(s.accent || '#e08a4a', 0.4), f)); } }
          if (st === 'mill' || st === 'grid') { c.beginPath(); for (const p of panes) { R(p[0] + p[2] / 2 - 0.25, p[1], 0.5, p[3]); if (st === 'mill') R(p[0], p[1] + p[3] / 2, p[2], 0.5); } fill(pale); }
        }
        if (s.bands) { c.beginPath(); for (let y = z0 + s.bands; y < top - 4; y += s.bands) R(0, y, l, 1); fill(pale); }
        c.beginPath(); R(0, h - 1.7, l, 1.7); fill(pale); { const v = c.createLinearGradient(0, 0, 0, Math.min(16, h)); v.addColorStop(0, 'rgba(18,22,60,.34)'); v.addColorStop(1, 'rgba(18,22,60,0)'); c.beginPath(); R(0, 0, l, Math.min(16, h)); fill(v); }
        if (shop) { c.beginPath(); R(0, 0, l, shop); fill(dark); let x = 1.5, i = Math.floor(q() * 7); while (x < l - 6) { const w = Math.min(l - 1.5 - x, 8 + q() * 6), k = tone(AWN[i++ % AWN.length], f); c.beginPath(); R(x, 0.6, w - 1, 5.6); fill(tone('#5f8ea6', f)); c.beginPath(); R(x - 0.3, 5.4, w - 0.4, 2.6); fill(k); c.beginPath(); for (let u = x; u < x + w - 2; u += 3) R(u, 5.4, 1.2, 2.2); c.globalAlpha = 0.4; fill('#fff8ea'); c.globalAlpha = 1; x += w; } }
      } else {
        const k = st === 'glass' || st === 'fins' ? on * 0.75 : on; for (let v = 0; v < 3; v++) { c.beginPath(); let row = 0, last = -1, rowOn = 1; for (const p of panes) { if (p[1] !== last) { last = p[1]; row++; rowOn = st === 'glass' || st === 'fins' || st === 'strip' ? (q() < 0.34 ? 2 : 0.35) : 1; } if (q() < k * rowOn / 3) R(p[0], p[1], p[2], p[3]); } fill([WARM[(seed + v) % 4], WARM[(seed + v + 1) % 5], '#d9923f'][v]); }
        if (shop) { let x = 1.5; q(); while (x < l - 6) { const w = Math.min(l - 1.5 - x, 8 + q() * 6); c.beginPath(); R(x, 0.6, w - 1, 5); fill(pick(q, ['#ffd48a', '#ffe7b8', '#ffc06a', '#ffb0a0', '#a8e6ff'])); x += w; } }
      }
    });
  }
  // ------------------------------------------------------------ solids
  // walls of a footprint from z0 to z1; s = facade settings or null for plain walls
  function walls(g, p, z0, z1, col, s, r) {
    const n = p.length, vis = []; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; if (a[0] - b[0] > 0.3) vis.push([a, b]); } vis.sort((u, v) => u[0][1] + u[1][1] - v[0][1] - v[1][1]);
    for (const [a, b] of vis) { const q = [[b[0], b[1], z0], [a[0], a[1], z0], [a[0], a[1], z1], [b[0], b[1], z1]], len = Math.hypot(a[0] - b[0], a[1] - b[1]), nn = [-(a[1] - b[1]) / len, (a[0] - b[0]) / len, 0], c = tone(col, light(nn)); trace(g, q); g.fillStyle = c; g.fill(); blackout(q); if (s && s.style !== 'plain') facade(g, b, a, z0, z1 - z0, { col, ...s }, r); }
  }
  function flatRoof(g, p, z, col, o = {}) {
    const t = at(p, z); face(g, t, o.rim || lit(col, 0.35), { up: 1 }); const q = at(inset(p, o.lip || 1.7), z); face(g, q, col, { up: 1 });
    // the parapet on the sunny side throws a thin shade
    g.save(); trace(g, q); g.clip(); trace(g, q.map((v) => [v[0] + 2.2, v[1] - 1.4, v[2]])); g.strokeStyle = 'rgba(16,20,58,.3)'; g.lineWidth = 2.6; trace(g, q); g.stroke(); g.restore();
  }
  const prism = (g, p, z0, z1, col, s, r, roof, o) => { walls(g, p, z0, z1, col, s, r); if (roof) flatRoof(g, p, z1, roof, o); };
  const crate = (g, x, y, a, w, d, z, h, col, top) => { const p = obb(x, y, a, w, d); walls(g, p, z, z + h, col, null, null); face(g, at(p, z + h), top || lit(col, 0.18), { up: 1 }); };
  function drum(g, x, y, r, z0, z1, col, top, n = 18, r1 = r) { const a = ring(x, y, r, r, n), b = ring(x, y, r1, r1, n); for (let k = 0; k < n; k++) { const i = (k + Math.round(n * 0.75)) % n, j = (i + 1) % n; face(g, [[...a[i], z0], [...a[j], z0], [...b[j], z1], [...b[i], z1]], col, { seam: 1 }); } if (top) face(g, at(b, z1), top, { up: 1 }); }
  // surface of revolution over any outline: rings [k scale, z]; colour may be a function (segment, ring)
  function spin(g, p, rows, col, o = {}) { const n = p.length, c = centre(p), P = rows.map(([k, z, a]) => at(scaleP(p, k, a || 0), z)), order = []; for (let i = 0; i < n; i++) order.push(i); order.sort((i, j) => (p[i][1] + p[(i + 1) % n][1]) - (p[j][1] + p[(j + 1) % n][1])); for (let k = 0; k + 1 < rows.length; k++) for (const i of order) { const j = (i + 1) % n; face(g, [P[k][i], P[k][j], P[k + 1][j], P[k + 1][i]], typeof col === 'function' ? col(i, k) : col, { seam: 1, glow: o.glow && o.glow(i, k) }); } return P[P.length - 1]; }
  const dome = (g, x, y, r, z, h, col, n = 20, o) => { const rows = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; rows.push([Math.max(0.02, Math.cos(a)), z + Math.sin(a) * h]); } spin(g, ring(x, y, r, r, n), rows, col, o); };
  const cone = (g, p, z, h, col) => { const c = centre(p), n = p.length; for (let i = 0; i < n; i++) { const a = p[(i + 1) % n], b = p[i]; face(g, [[...b, z], [...a, z], [...c, z + h]], col, { seam: 1 }); } };
  // roofs over a box with its own axes f(x, y, z): w across the street front, d deep
  function gable(g, f, w, d, z, h, col, wall, along = true, over = 1.6) {
    const a = w / 2, b = d / 2, o = over; if (along) { if (wall) for (const s of [-1, 1]) face(g, s < 0 ? [f(-a, b, z), f(-a, -b, z), f(-a, 0, z + h)] : [f(a, -b, z), f(a, b, z), f(a, 0, z + h)], wall, { }); const e = z - h * o / b; for (const s of [-1, 1]) face(g, [f(-a - o, s * (b + o), e), f(a + o, s * (b + o), e), f(a + o, 0, z + h), f(-a - o, 0, z + h)], col, { up: 1 }); } else gable(g, (x, y, q) => f(-y, x, q), d, w, z, h, col, wall, true, over);
    const [p, q] = along ? [f(-a - o, 0, z + h), f(a + o, 0, z + h)] : [f(0, -b - o, z + h), f(0, b + o, z + h)]; g.strokeStyle = lit(col, 0.35); g.lineWidth = 0.8; g.beginPath(); g.moveTo(px(p), py(p)); g.lineTo(px(q), py(q)); g.stroke();
  }
  function hip(g, f, w, d, z, h, col, over = 1.6, cut = 0) { // cut > 0: flat top (mansard)
    const a = w / 2 + over, b = d / 2 + over, k = cut ? cut : Math.min(a, b), ta = Math.max(0.3, a - k), tb = Math.max(0.3, b - k), e = z - 0.6, t = [[-ta, -tb], [ta, -tb], [ta, tb], [-ta, tb]], q = [[-a, -b], [a, -b], [a, b], [-a, b]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face(g, [f(...q[i], e), f(...q[j], e), f(...t[j], z + h), f(...t[i], z + h)], col, { up: 1, seam: 1 }); } if (cut) face(g, t.map((v) => f(...v, z + h)), lit(col, 0.12), { up: 1 });
  }
  function vault(g, f, w, d, z, h, col, wall, along = true) { // half-round roof, axis across the front (along) or in depth
    const F = along ? f : (x, y, q) => f(-y, x, q), a = (along ? w : d) / 2, b = (along ? d : w) / 2, n = 9; if (wall) for (const s of [-1, 1]) { const arc = []; for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; arc.push(F(s * a, Math.cos(t) * b * s, z + Math.sin(t) * h)); } face(g, s < 0 ? arc : arc, wall, { both: false }); } for (let i = 0; i < n; i++) { const t = Math.PI * i / n, u = Math.PI * (i + 1) / n; face(g, [F(-a, -Math.cos(t) * b, z + Math.sin(t) * h), F(a, -Math.cos(t) * b, z + Math.sin(t) * h), F(a, -Math.cos(u) * b, z + Math.sin(u) * h), F(-a, -Math.cos(u) * b, z + Math.sin(u) * h)], typeof col === 'function' ? col(i) : col, { up: 1, seam: 1 }); }
  }
  // stands, tracks and other rings round a place. out(t, d) = point of the outline at angle t, d outside; rows [d, z, colour, glow]
  function loft(g, out, rows, n = 72, o = {}) {
    const list = []; for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) { if (o.skip && o.skip(i / n * TAU, k)) continue; const t = i / n * TAU, u = (i + 1) / n * TAU, a = out(t, rows[k][0]), b = out(u, rows[k][0]), c = out(u, rows[k + 1][0]), e = out(t, rows[k + 1][0]); list.push({ y: a[1] + b[1] + c[1] + e[1], q: [[...a, rows[k][1]], [...b, rows[k][1]], [...c, rows[k + 1][1]], [...e, rows[k + 1][1]]], c: typeof rows[k + 1][2] === 'function' ? rows[k + 1][2](i, n) : rows[k + 1][2], up: rows[k + 1][0] !== rows[k][0], k, i, glow: rows[k + 1][3] }); }
    // a profile runs from the inside out: rising walls look inwards, falling ones outwards
    list.sort((a, b) => a.y - b.y || a.k - b.k); for (const f of list) { if (f.up) face(g, f.q, f.c, { up: 1, seam: 1, glow: f.glow }); else face(g, f.q.slice().reverse(), f.c, { seam: 1, glow: f.glow }); if (o.each) o.each(f); }
  }
  // ------------------------------------------------------------ ground helpers (the ground is painted with g.scale(1, K))
  const line = (g, p, closed) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); if (closed) g.closePath(); };
  const flat = (g, f) => { for (const c of g.isNone ? [A.L] : A.L ? [g, A.L] : [g]) { if (!c) continue; c.save(); c.scale(1, K); f(c, c !== g); c.restore(); } };
  const sup = (t, rx, ry, e = 4) => { const c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * rx, Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * ry]; };
  const pool = (x, y, r, col, a = 1) => { if (A.pools) A.pools.push([x, y, r, col, a]); }; // light that falls on the ground (screen y); collected, then painted into the light map
  // ------------------------------------------------------------ atlas: one sheet for everything that moves
  function Atlas(w, h, S) {
    const mk = () => { const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; return c; }, day = mk(), night = mk(), g = day.getContext('2d'), n = night.getContext('2d'); let x = 0, y = 0, rh = 0; g.scale(S, S); n.scale(S, S);
    return { day, night, S, w, h, add(cw, ch, ox, oy) { if (x + cw > w) { x = 0; y += rh; rh = 0; } if (y + ch > h) throw new Error('city atlas is full'); const e = { x: x * S, y: y * S, w: cw * S, h: ch * S, W: cw, H: ch, ox, oy }; x += cw; rh = Math.max(rh, ch); return e; }, paint(e, f, isNight) { const c = isNight ? n : g; c.save(); c.beginPath(); c.rect(e.x / S, e.y / S, e.W, e.H); c.clip(); c.translate(e.x / S + e.ox, e.y / S + e.oy); f(c, isNight); c.restore(); }, used: () => (y + rh) / h };
  }
  // hull of points in the ground plane (for shadows)
  function hull(p) { const q = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (L) => { const h = []; for (const v of L) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return half(q).concat(half(q.reverse())); }
  return Object.assign(A, { rgb, hex, mix, lit, dim, tone, pick, px, py, trace, normal, light, face, blackout, area, cw, obb, frame, at, centre, inset, scaleP, ring, chamfer, onWall, facade, walls, flatRoof, prism, crate, drum, spin, dome, cone, gable, hip, vault, loft, line, flat, sup, pool, Atlas, hull, WARM, AWN });
})();

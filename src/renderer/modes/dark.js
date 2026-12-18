'use strict';
// DARKNESS - a black forest at night, seen at the same angle as everything standing in it: the floor from above, trees and
// figures upright. Moonlight falls only on your icons; the cursor is a flashlight, click = camera flash.
// The layout (road, trees, bushes, bones, camp, lantern clearing, creature routes) is rebuilt when icons move and never
// overlaps an icon, its label, or anything else. Moving figures only step where they fit.
// Living here: eyes in the dark and in the bushes, stalkers that move only unlit, slender figures the flash reveals, the
// ghost girl, the doll, the wendigo, the crawler, spiders, a rat swarm, the burrowing worm, jaws around the lantern, hands
// and tentacles from the edges, the grin, giant eyes, ghouls peeking round trunks, crows, will-o'-wisps on the road,
// footprints, whispers, a campfire with a guest, thunderstorms.
Modes.dark = function (E) {
  const TAU = U.TAU, BASE = 1920 * 1032;
  const EYE = ['#ff2a2a', '#ffd21f', '#3dff5c', '#f2f7ff', '#ff7a00'];
  const hexA = (h) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},A)`;
  const whisperText = ['behind you', 'it is 3 AM', 'did you save?', 'you have 214 unread emails', 'this isn\'t your wallpaper', 'close some tabs', 'we can see your downloads folder', 'don\'t look at the Recycle Bin', 'hello?', 'it moved when you blinked', 'git commit -m "fix"', 'it\'s in the walls', 'turn the light on', 'you are not alone on this desktop'];
  const pickR = (r, a) => a[(r() * a.length) | 0];
  const win = (p, a, b, f = 1) => U.clamp(Math.min((p - a) / f, (b - p) / f), 0, 1);
  function leaf(c, x, y, l, a, col, rib) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * 0.2, -l * 0.78, l, 0); c.quadraticCurveTo(-l * 0.2, l * 0.78, -l, 0); c.fill(); if (rib) { c.strokeStyle = rib; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-l * 1.2, 0); c.lineTo(l * 0.6, 0); c.stroke(); } c.restore(); }
  function mkPath(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = c[c.length - 1];
    return { pts, len, at(s) { s = U.clamp(s, 0, len); let i = 1; while (i < c.length - 1 && c[i] < s) i++; const f = (s - c[i - 1]) / (c[i] - c[i - 1] || 1), [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, a: Math.atan2(y1 - y0, x1 - x0) }; } }; }
  const bez = (a, b, off, n = 50) => { const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * off, cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * off, pts = []; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]); } return pts; };

  // =========================================================================================== layout
  let lay = null, layKey = '', handForce = 0; // handForce: the test lab's "hands" summon keeps every hand reaching
  // the trees (art in ../dark-art.js): kinds in placing order and their heights; each kind then cycles its variants and colours
  const TT = ['oak', 'pine', 'willow', 'dead', 'birch', 'pine', 'oak', 'bushy', 'willow', 'pine', 'oak', 'dead', 'birch'], TH = [300, 295, 270, 255, 270, 250, 245, 205, 230, 285, 220, 225, 240];
  const BTYPES = ['pile', 'bramble', 'fern', 'dead', 'pile', 'grass', 'mush', 'bramble', 'fern', 'pile', 'dead', 'grass', 'bramble', 'mush', 'pile'];
  const HI = [['#8a4a1e', '#a0642a', '#6a3a18', '#5b574d'], ['#5b574d', '#4a4842', '#3d3b33', '#6a3a18'], ['#3b4722', '#5e4620', '#4a4a30', '#8a4a1e']];

  // bushes and ground props, in the same 3/4 view as the trees: standing up from their base (gy), shadow cast on the floor
  function makeBush(b) {
    const s = b.s, r = U.rng(b.seed), S = Math.ceil(s * 3), o = S / 2, gy = o + s * 0.5;
    return U.cache(S, S, (x) => {
      const shadow = (w = 1, h = 0.3) => { const cx = o + 5, cy = gy + 2, sh = x.createRadialGradient(cx, cy, 0, cx, cy, s * w); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(0.6, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(cx, cy); x.scale(1, h); x.translate(-cx, -cy); x.fillStyle = sh; x.fillRect(cx - s * w, cy - s * w, s * w * 2, s * w * 2); x.restore(); };
      x.lineCap = x.lineJoin = 'round';
      if (b.type === 'pile') { shadow(1.1, 0.3); // a dome of leaf clumps: small back row up high, wide front row on the ground; lit from the upper left
        const hi = HI[b.v % 3], tiers = [['#100e0b', '#17140f', '#1f1b14', '#2a2418'], ['#1c1913', '#262419', '#33271a', '#3b3020'], ['#2e2c24', '#3d3b33', hi[2], hi[3]], hi], lumps = [];
        for (const [n, ry, rr, wd] of [[2, -1.0, 0.36, 0.6], [3, -0.62, 0.4, 1.05], [4, -0.24, 0.36, 1.4]]) for (let i = 0; i < n; i++) lumps.push([o + (i / (n - 1) - 0.5) * wd * s + (r() - 0.5) * s * 0.12, gy + ry * s + (r() - 0.5) * s * 0.08, rr * s * (0.85 + r() * 0.3)]);
        for (const [lx, ly, lr] of lumps) { x.fillStyle = '#070605'; U.circle(x, lx, ly, lr * 1.05); x.fill(); x.fillStyle = '#15120d'; U.circle(x, lx, ly, lr * 0.95); x.fill();
          const lv = []; for (let i = 0; i < lr * lr / 6; i++) { const a = r() * TAU, d = Math.sqrt(r()) * lr * 0.92, px = lx + Math.cos(a) * d, py = ly + Math.sin(a) * d; lv.push([px, py, (ly - py) / lr - (px - lx) / lr * 0.3 + (r() - 0.5) * 0.5]); }
          lv.sort((p, q) => p[2] - q[2]); for (const [px, py, up] of lv) leaf(x, px, py, 4.5 + r() * 4.5, -Math.PI / 2 + (r() - 0.5) * 2.6, pickR(r, tiers[U.clamp(Math.floor((up + 1) * 1.8), 0, 3)]), 'rgba(0,0,0,.5)'); } }
      if (b.type === 'bramble') { shadow(1.1, 0.3); x.fillStyle = '#0b0907'; U.ellipse(x, o, gy - s * 0.35, s * 0.72, s * 0.5); x.fill(); // thorny canes arching up and out from the root
        const canes = []; for (let i = 0; i < 18; i++) { const sx = o + (r() - 0.5) * s * 0.7, sy = gy - r() * s * 0.2, side = (sx - o) / s * 2 + (r() - 0.5) * 1.2, h = s * (0.75 + r() * 0.55); canes.push([sx, sy, sx + side * s * 0.2, sy - h * 1.3, sx + side * s * 0.55, gy - h * (0.2 + r() * 0.45), side]); }
        canes.sort((p, q) => p[1] - q[1]);
        for (const [sx, sy, cx, cy, ex, ey, side] of canes) { const lit = side < 0; x.strokeStyle = '#0a0705'; x.lineWidth = 4; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(cx, cy, ex, ey); x.stroke(); x.strokeStyle = lit ? '#3a2a1c' : '#261a10'; x.lineWidth = 2.4; x.stroke();
          x.fillStyle = '#2d2016'; for (let k = 2; k < 9; k++) { const t = k / 9, u = 1 - t, px = u * u * sx + 2 * u * t * cx + t * t * ex, py = u * u * sy + 2 * u * t * cy + t * t * ey, a = Math.atan2(2 * u * (cy - sy) + 2 * t * (ey - cy), 2 * u * (cx - sx) + 2 * t * (ex - cx)), ta = a + (k % 2 ? 1.3 : -1.3); x.beginPath(); x.moveTo(px - Math.cos(a) * 2, py - Math.sin(a) * 2); x.lineTo(px + Math.cos(ta) * 5, py + Math.sin(ta) * 5); x.lineTo(px + Math.cos(a) * 2, py + Math.sin(a) * 2); x.fill();
            if (k % 3 === 0 && r() < 0.7) leaf(x, px + Math.cos(ta) * 4, py + Math.sin(ta) * 4, 4 + r() * 3, ta, pickR(r, lit ? ['#3b4722', '#4a4a30', '#6a3a18'] : ['#262419', '#33271a', '#2c3422']), 'rgba(0,0,0,.5)'); } }
        for (let i = 0; i < 5; i++) { const bx = o + (r() - 0.5) * s * 1.1, by = gy - s * (0.45 + r() * 0.55); for (let k = 0; k < 4; k++) { x.fillStyle = k % 2 ? '#6a1616' : '#8a1f1f'; U.circle(x, bx + (k % 2) * 4 - 2, by + (k > 1 ? 3 : -1), 2.3); x.fill(); x.fillStyle = 'rgba(255,200,200,.35)'; U.circle(x, bx + (k % 2) * 4 - 2.7, by + (k > 1 ? 3 : -1) - 0.8, 0.7); x.fill(); } } }
      if (b.type === 'fern') { shadow(1.05, 0.28); const n = 9 + ((r() * 4) | 0), fr = []; // fronds rise from one crown and droop outward under their own weight
        for (let f = 0; f < n; f++) { const a = -Math.PI / 2 + (f / (n - 1) - 0.5) * 2.7 + (r() - 0.5) * 0.25, dead = r() < 0.18; fr.push({ a, L: s * (0.9 + r() * 0.35) * (1 - Math.abs(a + Math.PI / 2) * 0.1), dead, col: dead ? '#5e4620' : pickR(r, ['#2c3422', '#3b4722', '#334028', '#4a4a30', '#46522c']), dr: 0.38 + r() * 0.22 }); }
        fr.sort((p, q) => Math.abs(p.a + Math.PI / 2) - Math.abs(q.a + Math.PI / 2));
        for (const F of fr) { const pt = (t) => [o + Math.cos(F.a) * F.L * t, gy - s * 0.05 + Math.sin(F.a) * F.L * t + F.dr * F.L * t * t * (0.3 + 0.7 * Math.abs(Math.cos(F.a)))]; let [px, py] = pt(0);
          for (let k = 1; k <= 12; k++) { const t = k / 12, [nx, ny] = pt(t), aa = Math.atan2(ny - py, nx - px); x.strokeStyle = '#0c0b08'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); x.strokeStyle = F.col; x.lineWidth = 1.5; x.stroke();
            const ll = 9 * (1 - t * 0.75); for (const sd of [-1, 1]) leaf(x, nx + Math.cos(aa + sd * 1.25) * ll * 0.8, ny + Math.sin(aa + sd * 1.25) * ll * 0.8, ll * 0.75, aa + sd * 1.1, F.col, 'rgba(0,0,0,.35)'); px = nx; py = ny; } }
        x.fillStyle = '#14120c'; U.ellipse(x, o, gy - s * 0.04, s * 0.14, s * 0.07); x.fill(); }
      if (b.type === 'dead') { shadow(0.95, 0.26); x.fillStyle = '#0c0a08'; U.ellipse(x, o, gy, s * 0.3, s * 0.09); x.fill(); // a bare thicket of upright twigs
        const tw = (px, py, a, L, w, d) => { const ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L; x.strokeStyle = '#0a0806'; x.lineWidth = w + 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); x.strokeStyle = '#2a221b'; x.lineWidth = w; x.stroke(); x.strokeStyle = 'rgba(150,135,115,.4)'; x.lineWidth = Math.max(0.6, w * 0.3); x.beginPath(); x.moveTo(px - w * 0.3, py); x.lineTo(ex - w * 0.3, ey); x.stroke();
          if (d > 0) for (let k = 0; k < 2; k++) tw(ex, ey, a + (k ? 0.45 : -0.45) + (r() - 0.5) * 0.3, L * 0.62, w * 0.6, d - 1); else if (r() < 0.3) leaf(x, ex, ey, 4, a, pickR(r, ['#8a4a1e', '#4a4842', '#6a3a18']), null); };
        for (let i = 0; i < 9; i++) tw(o + (r() - 0.5) * s * 0.3, gy, -Math.PI / 2 + (i / 8 - 0.5) * 1.9 + (r() - 0.5) * 0.3, s * (0.42 + r() * 0.2), 3.2, 2); }
      if (b.type === 'grass') { x.fillStyle = 'rgba(0,0,0,.5)'; U.ellipse(x, o + 5, o + s * 0.5, s * 0.9, s * 0.22); x.fill();
        for (let i = 0; i < 70; i++) { const bx = o + (r() - 0.5) * s * 1.1, by = o + s * 0.45 + (r() - 0.5) * 6, h = s * (0.6 + r() * 0.7), lean = (bx - o) / s * 1.1 + (r() - 0.5) * 0.5; x.strokeStyle = pickR(r, ['#3b4722', '#4a4a30', '#5e4620', '#2c3422', '#6e5a2a', '#3d3b33']); x.lineWidth = 1.8; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + lean * h * 0.3, by - h * 0.6, bx + lean * h * 0.7, by - h); x.stroke(); } }
      if (b.type === 'mush') { x.fillStyle = 'rgba(0,0,0,.45)'; U.ellipse(x, o + 4, o + s * 0.35, s * 0.85, s * 0.22); x.fill();
        const ms = []; for (let i = 0; i < 7; i++) ms.push([o + (r() - 0.5) * s * 1.2, o + s * 0.32 - r() * s * 0.15, s * (0.14 + r() * 0.16)]); ms.sort((a, c) => a[1] - c[1]);
        for (const [mx, my, m0] of ms) { x.fillStyle = '#c9b9a0'; x.fillRect(mx - m0 * 0.22, my - m0 * 1.1, m0 * 0.44, m0 * 1.1); x.fillStyle = '#7a2a2a'; x.beginPath(); x.ellipse(mx, my - m0 * 1.05, m0 * 0.8, m0 * 0.62, 0, Math.PI, 0); x.fill(); x.fillStyle = '#d8ccb0'; for (let k = 0; k < 3; k++) { U.circle(x, mx + (k - 1) * m0 * 0.4, my - m0 * 1.35 + (k % 2) * m0 * 0.15, m0 * 0.09); x.fill(); } } }
      if (b.type === 'log') { shadow(1.2, 0.2); const rr = s * 0.27, cy = gy - rr, x0 = o - s * 0.95, x1 = o + s * 0.9; // a fallen trunk: bark, a sawn end with rings, and moss
        if (r() < 0.5) { x.translate(S, 0); x.scale(-1, 1); }
        x.fillStyle = '#080605'; x.beginPath(); x.roundRect(x0 - 2, cy - rr - 2, x1 - x0 + 4, rr * 2 + 4, rr + 2); x.fill(); x.fillStyle = '#2a1e14'; x.beginPath(); x.roundRect(x0, cy - rr, x1 - x0, rr * 2, rr); x.fill();
        x.fillStyle = '#3e2d1d'; x.beginPath(); x.roundRect(x0 + rr * 0.3, cy - rr * 0.9, x1 - x0 - rr * 0.6, rr * 0.75, rr * 0.35); x.fill(); x.fillStyle = '#1c140d'; x.fillRect(x0 + rr * 0.4, cy + rr * 0.35, x1 - x0 - rr * 0.8, rr * 0.5);
        for (let i = 0; i < 9; i++) { const yy = cy + (r() - 0.5) * 1.5 * rr, xa = x0 + rr * 0.5 + r() * (x1 - x0) * 0.6, xb = xa + 12 + r() * 26; x.strokeStyle = yy < cy - rr * 0.3 ? 'rgba(120,95,70,.45)' : 'rgba(10,7,4,.7)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(xa, yy); x.quadraticCurveTo((xa + xb) / 2, yy + (r() - 0.5) * 3, Math.min(xb, x1 - rr * 0.5), yy); x.stroke(); }
        const bx = x0 + (x1 - x0) * (0.3 + r() * 0.3); x.fillStyle = '#0a0806'; U.ellipse(x, bx, cy - rr * 1.05, 4.5, 3); x.fill(); x.fillStyle = '#7a5a3a'; U.ellipse(x, bx, cy - rr * 1.1, 3, 1.8); x.fill();
        for (let i = 0; i < 6; i++) { x.fillStyle = pickR(r, ['#3b4722', '#4a5a2a', '#334028']); U.ellipse(x, x0 + rr + r() * (x1 - x0 - rr * 2), cy - rr * (0.75 + r() * 0.2), 4 + r() * 6, 2 + r() * 2); x.fill(); }
                x.fillStyle = '#080605'; U.ellipse(x, x1, cy, rr * 0.5, rr + 1.5); x.fill(); x.fillStyle = '#8a6a48'; U.ellipse(x, x1, cy, rr * 0.42, rr); x.fill(); x.strokeStyle = '#5e4630'; x.lineWidth = 1; for (const q of [0.75, 0.5, 0.25]) { U.ellipse(x, x1, cy, rr * 0.42 * q, rr * q); x.stroke(); } x.strokeStyle = '#2a1c10'; x.beginPath(); x.moveTo(x1, cy); x.lineTo(x1 + rr * 0.2, cy - rr * 0.8); x.stroke(); }
      if (b.type === 'stump') { shadow(0.95, 0.28); const sr = s * 0.4, ty = gy - s * 0.55, ry = sr * 0.42; // an old stump: flared roots, bark, a sawn top, sometimes a rusty axe left in it
        x.fillStyle = '#0a0806'; for (let i = 0; i < 5; i++) { const a = Math.PI * (0.05 + i * 0.225), rx = o + Math.cos(a) * sr * 1.5, rY = gy + Math.sin(a) * ry * 0.6 - 2; x.beginPath(); x.moveTo(o + Math.cos(a) * sr * 0.6 - 6, gy - s * 0.2); x.quadraticCurveTo(rx - 3, rY - 6, rx, rY); x.quadraticCurveTo(rx + 5, rY - 2, o + Math.cos(a) * sr * 0.6 + 6, gy - s * 0.2); x.fill(); }
        x.fillStyle = '#080605'; x.fillRect(o - sr - 1.5, ty, sr * 2 + 3, gy - ty); U.ellipse(x, o, gy - 2, sr + 1.5, ry * 0.8); x.fill(); x.fillStyle = '#2e2116'; x.fillRect(o - sr, ty, sr * 2, gy - ty - 2); U.ellipse(x, o, gy - 2, sr, ry * 0.7); x.fill();
        x.fillStyle = '#3e2d1d'; x.fillRect(o - sr, ty, sr * 0.55, gy - ty - 2); x.strokeStyle = 'rgba(10,7,4,.7)'; x.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const xx = o - sr * 0.8 + i * sr * 0.32 + (r() - 0.5) * 3; x.beginPath(); x.moveTo(xx, ty + 4); x.quadraticCurveTo(xx + (r() - 0.5) * 4, (ty + gy) / 2, xx, gy - 4); x.stroke(); }
        x.fillStyle = '#080605'; U.ellipse(x, o, ty, sr + 1.5, ry + 1.5); x.fill(); x.fillStyle = '#8a6a48'; U.ellipse(x, o, ty, sr, ry); x.fill(); x.strokeStyle = '#5e4630'; x.lineWidth = 1; for (const q of [0.78, 0.56, 0.34]) { U.ellipse(x, o + (1 - q) * 1.5, ty, sr * q, ry * q); x.stroke(); } x.strokeStyle = '#2a1c10'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(o, ty); x.lineTo(o + sr * 0.8, ty - ry * 0.3); x.stroke();
        x.fillStyle = '#c9a96a'; x.beginPath(); x.ellipse(o + sr, ty + (gy - ty) * 0.45, 7, 3.5, 0, -Math.PI / 2, Math.PI / 2); x.fill();
        if (b.v % 3 === 0) { x.strokeStyle = '#080605'; x.lineWidth = 5; x.beginPath(); x.moveTo(o - 2, ty); x.lineTo(o - sr * 1.2, ty - s * 0.7); x.stroke(); x.strokeStyle = '#6a4a2a'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#080605'; x.beginPath(); x.moveTo(o - 9, ty - 4); x.lineTo(o + 7, ty - 7); x.lineTo(o + 8, ty + 1); x.lineTo(o - 6, ty + 2); x.fill(); x.fillStyle = '#6a6460'; x.beginPath(); x.moveTo(o - 7, ty - 3); x.lineTo(o + 6, ty - 5.5); x.lineTo(o + 6.5, ty); x.lineTo(o - 5, ty + 0.5); x.fill(); x.fillStyle = '#7a3018'; U.circle(x, o + 2, ty - 2, 1.6); x.fill(); } }
      if (b.type === 'rocks') { shadow(1.15, 0.26); // two or three boulders, moonlit tops, moss
        const rs = [[-0.32, -0.05, 0.5], [0.34, 0.02, 0.38], [0.05, 0.22, 0.3]].slice(0, 2 + (b.v % 2)); rs.sort((p, q) => p[1] - q[1]);
        for (const [dx, dy, k] of rs) { const cx = o + dx * s, by = gy + dy * s * 0.4, R0 = s * k, pts = []; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, d = R0 * (0.82 + r() * 0.3); pts.push([cx + Math.cos(a) * d * 1.15, by + Math.sin(a) * d * 1.05]); }
          const path = () => { x.beginPath(); x.moveTo(cx - R0 * 1.15, by); for (const p of pts) x.lineTo(p[0], p[1]); x.lineTo(cx + R0 * 1.15, by); x.quadraticCurveTo(cx, by + R0 * 0.3, cx - R0 * 1.15, by); };
          x.fillStyle = '#080807'; path(); x.lineWidth = 3; x.strokeStyle = '#080807'; x.stroke(); x.fillStyle = '#34332e'; path(); x.fill(); x.save(); path(); x.clip(); x.fillStyle = '#4c4a43'; U.ellipse(x, cx - R0 * 0.35, by - R0 * 0.75, R0 * 0.85, R0 * 0.55); x.fill(); x.fillStyle = '#5e5b52'; U.ellipse(x, cx - R0 * 0.5, by - R0 * 0.95, R0 * 0.45, R0 * 0.25); x.fill(); x.fillStyle = '#22211d'; U.ellipse(x, cx + R0 * 0.6, by, R0 * 0.7, R0 * 0.6); x.fill();
            for (let i = 0; i < 4; i++) { x.fillStyle = pickR(r, ['#3b4722', '#4a5a2a', '#334028']); U.ellipse(x, cx + (r() - 0.6) * R0, by - R0 * (0.8 + r() * 0.3), 3 + r() * 5, 2 + r() * 2); x.fill(); } x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx + R0 * 0.1, by - R0 * 0.9); x.lineTo(cx + R0 * 0.25, by - R0 * 0.45); x.lineTo(cx + R0 * 0.1, by - R0 * 0.2); x.stroke(); x.restore(); } }
    });
  }
  // the abandoned camp in 3/4 view: tent behind the fire with its door to the flames, log bench in front, stump with an axe, firewood, a pack, a pot
  function drawCamp(c, cp) {
    const P = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); }, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], sh = (x, y, rx, ry, a = 0.5) => { c.fillStyle = `rgba(0,0,0,${a})`; U.ellipse(c, x, y, rx, ry); c.fill(); };
    c.save(); c.translate(cp.x, cp.y); c.lineCap = c.lineJoin = 'round';
    // tent
    const F = [-52, -64], B = [-80, -76], fl = [-76, -24], fr = [-28, -24], bl = [-104, -36];
    sh(-64, -28, 52, 15, 0.55);
    c.strokeStyle = 'rgba(170,160,135,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(B[0], B[1] - 4); c.lineTo(-110, -50); c.moveTo(F[0], F[1] - 4); c.lineTo(-20, -44); c.stroke(); c.fillStyle = '#6a5a40'; c.fillRect(-111, -52, 3, 4); c.fillRect(-21, -46, 3, 4);
    P([B, F, fl, bl], '#0c0f08'); P([B, F, lerp(F, fl, 0.97), lerp(B, bl, 0.97)], '#4f623c');
    c.strokeStyle = 'rgba(20,26,14,.5)'; c.lineWidth = 1.2; for (const t of [0.35, 0.68]) { const p = lerp(F, fl, t), q = lerp(B, bl, t); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    P([lerp(F, fl, 0.82), lerp(B, bl, 0.82), bl, fl], 'rgba(40,30,18,.55)');
    c.strokeStyle = 'rgba(160,175,130,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(B[0] + 2, B[1] + 2); c.lineTo(F[0] - 1, F[1] + 2); c.stroke();
    c.strokeStyle = '#141008'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-90, -50); c.lineTo(-82, -44); c.lineTo(-86, -40); c.stroke(); c.strokeStyle = 'rgba(190,180,150,.5)'; c.lineWidth = 0.8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-89 + i * 2.6, -51 + i * 2.6); c.lineTo(-86 + i * 2.6, -49 + i * 2.6); c.stroke(); }
    P([fl, fr, F], '#0c0f08'); P([lerp(fl, F, 0.03), lerp(fr, F, 0.03), lerp(F, [-52, -24], 0.04)], '#3f4f30');
    P([[-63, -24], [-41, -24], [-52, -56]], '#060705'); P([[-52, -56], [-41, -24], [-33, -26]], '#56693f'); c.strokeStyle = '#2a3420'; c.lineWidth = 1; c.beginPath(); c.moveTo(-52, -56); c.lineTo(-37, -25); c.stroke(); c.strokeStyle = '#a89a78'; c.beginPath(); c.moveTo(-36, -38); c.lineTo(-30, -34); c.stroke();
    c.strokeStyle = '#1a1510'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(F[0], F[1]); c.lineTo(F[0], F[1] - 5); c.moveTo(B[0], B[1]); c.lineTo(B[0], B[1] - 5); c.stroke();
    // firewood stack: log ends facing us
    sh(46, -30, 20, 6, 0.5); for (const [lx, ly] of [[34, -30], [45, -30], [56, -30], [39.5, -39], [50.5, -39], [45, -48]]) { c.fillStyle = '#0a0806'; c.fillRect(lx - 5.8, ly - 13, 11.6, 13); c.fillStyle = '#2e2116'; c.fillRect(lx - 5, ly - 12, 10, 12); c.fillStyle = '#080605'; U.circle(c, lx, ly, 5.8); c.fill(); c.fillStyle = '#8a6a48'; U.circle(c, lx, ly, 4.8); c.fill(); c.strokeStyle = '#5e4630'; c.lineWidth = 0.8; U.circle(c, lx + 0.4, ly + 0.3, 2.6); c.stroke(); }
    // fire teepee (the flames are drawn live over it)
    for (const [bx, by] of [[-11, 3], [11, 3], [-5, -5], [6, -5], [0, 6]]) { c.strokeStyle = '#0a0705'; c.lineWidth = 5; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx * 0.15, -18); c.stroke(); c.strokeStyle = '#3a2414'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(255,110,40,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx * 0.7, by - 6); c.stroke(); }
    // pot by the stones
    sh(31, 2, 11, 4, 0.5); c.fillStyle = '#080807'; c.beginPath(); c.moveTo(20, -9); c.lineTo(20, -1); c.quadraticCurveTo(28, 5, 36, -1); c.lineTo(36, -9); c.fill(); c.fillStyle = '#2a2a2c'; c.beginPath(); c.moveTo(21, -8); c.lineTo(21, -1.5); c.quadraticCurveTo(28, 3.8, 35, -1.5); c.lineTo(35, -8); c.fill(); c.fillStyle = '#4a4a4e'; c.fillRect(21, -8, 4, 7); U.ellipse(c, 28, -9, 8, 3); c.fill(); c.fillStyle = '#121212'; U.ellipse(c, 28, -9, 6.5, 2.2); c.fill(); c.strokeStyle = '#4a4a4e'; c.lineWidth = 1; c.beginPath(); c.arc(28, -9, 8, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    // stump seat with the axe
    sh(-80, 13, 15, 5, 0.5); c.fillStyle = '#080605'; c.fillRect(-92, -1, 23, 14); U.ellipse(c, -80.5, 12, 11.5, 4); c.fill(); c.fillStyle = '#2e2116'; c.fillRect(-91, -1, 21, 12); U.ellipse(c, -80.5, 11, 10.5, 3.5); c.fill(); c.fillStyle = '#3e2d1d'; c.fillRect(-91, -1, 6, 12);
    c.fillStyle = '#080605'; U.ellipse(c, -80.5, -1, 11.5, 5); c.fill(); c.fillStyle = '#8a6a48'; U.ellipse(c, -80.5, -1, 10.5, 4.2); c.fill(); c.strokeStyle = '#5e4630'; c.lineWidth = 0.8; U.ellipse(c, -80, -1, 6, 2.4); c.stroke();
    c.strokeStyle = '#080605'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-78, -2); c.lineTo(-64, -16); c.stroke(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = '#080605'; c.beginPath(); c.moveTo(-86, -5); c.lineTo(-74, -6); c.lineTo(-73, 1); c.lineTo(-84, 1); c.fill(); c.fillStyle = '#6a6460'; c.beginPath(); c.moveTo(-85, -4); c.lineTo(-75, -5); c.lineTo(-74.5, 0); c.lineTo(-83.5, 0); c.fill(); c.fillStyle = 'rgba(140,20,20,.8)'; c.fillRect(-85, -1.5, 4, 1.5);
    // log bench in front of the fire (the guest sits here), a tin mug on it
    sh(-4, 44, 38, 6, 0.55); c.fillStyle = '#080605'; c.beginPath(); c.roundRect(-40, 27, 68, 18, 9); c.fill(); c.fillStyle = '#2a1e14'; c.beginPath(); c.roundRect(-39, 28, 66, 16, 8); c.fill(); c.fillStyle = '#4a3520'; c.beginPath(); c.roundRect(-36, 29, 58, 6, 3); c.fill();
    c.strokeStyle = 'rgba(10,7,4,.7)'; c.lineWidth = 1.1; for (const [a, b2, yy] of [[-34, -12, 38], [-20, 6, 41], [-6, 16, 37], [-30, -18, 33]]) { c.beginPath(); c.moveTo(a, yy); c.lineTo(b2, yy + 0.5); c.stroke(); }
    c.fillStyle = '#080605'; U.ellipse(c, 27, 36, 5, 9.5); c.fill(); c.fillStyle = '#8a6a48'; U.ellipse(c, 27, 36, 4, 8); c.fill(); c.strokeStyle = '#5e4630'; c.lineWidth = 0.8; U.ellipse(c, 27, 36, 2.2, 4.6); c.stroke();
    c.fillStyle = '#080605'; c.fillRect(11, 22, 9, 9); c.fillStyle = '#7a7c80'; c.fillRect(12, 23, 7, 7); c.fillStyle = '#a0a2a6'; c.fillRect(12, 23, 2.5, 7); c.fillStyle = '#1a1a1c'; U.ellipse(c, 15.5, 23, 3.5, 1.4); c.fill(); c.strokeStyle = '#7a7c80'; c.lineWidth = 1.2; c.beginPath(); c.arc(19.5, 26.5, 2.4, -Math.PI / 2, Math.PI / 2); c.stroke();
    // the pack someone left: red canvas, a bedroll strapped on top
    sh(48, 35, 14, 4.5, 0.55); c.fillStyle = '#080605'; c.beginPath(); c.roundRect(37, 13, 21, 23, 7); c.fill(); c.fillStyle = '#6a2a22'; c.beginPath(); c.roundRect(38, 14, 19, 21, 6); c.fill(); c.fillStyle = '#8a3a2c'; c.beginPath(); c.roundRect(38, 14, 7, 21, [6, 0, 0, 6]); c.fill();
    c.fillStyle = '#4e1c16'; c.beginPath(); c.roundRect(40, 14, 15, 9, [5, 5, 2, 2]); c.fill(); c.fillStyle = '#080605'; c.beginPath(); c.roundRect(41, 25, 13, 8, 3); c.fill(); c.fillStyle = '#5a2219'; c.beginPath(); c.roundRect(42, 26, 11, 6, 2); c.fill(); c.fillStyle = '#b0a080'; c.fillRect(46.5, 22, 2, 3);
    c.fillStyle = '#080605'; c.beginPath(); c.roundRect(35, 6, 25, 10, 5); c.fill(); c.fillStyle = '#3a4a5a'; c.beginPath(); c.roundRect(36, 7, 23, 8, 4); c.fill(); c.fillStyle = '#56687a'; c.fillRect(38, 8, 19, 2.5); c.fillStyle = '#2a1e14'; c.fillRect(41, 6.5, 2, 9); c.fillRect(52, 6.5, 2, 9);
    c.restore();
  }

  function build() {
    const W = E.w, H = E.h, k = W * H / BASE, live = E.icons.filter((i) => i.grow > 0.3), R = U.rng(1234), rand = (a, b) => a + R() * (b - a);
    const IR = live.map((i) => ({ x: i.cx - 42, y: i.cy - 34, w: 84, h: 102 })), rects = [], circles = [], routePts = [];
    const hitBox = (x, y, w, h, pad) => IR.some((q) => x < q.x + q.w + pad && x + w > q.x - pad && y < q.y + q.h + pad && y + h > q.y - pad) || rects.some((q) => x < q.x + q.w + pad && x + w > q.x - pad && y < q.y + q.h + pad && y + h > q.y - pad) || circles.some((c) => { const cx = U.clamp(c.x, x, x + w), cy = U.clamp(c.y, y, y + h); return Math.hypot(cx - c.x, cy - c.y) < c.r + pad; });
    const ptFree = (x, y, pad) => !hitBox(x, y, 0, 0, pad);
    const statL = live.map((i) => ({ x: i.cx, y: i.cy, r: 140 }));
    const litS = (x, y) => { let s = 0; for (const l of statL) { const d = Math.hypot(x - l.x, y - l.y); if (d < l.r) { const f = 1 - d / l.r; s += f * f * 1.6; } } return Math.min(1, s); };
    const L = { W, H, IR, rects, circles, hitBox, ptFree, litS, routePts };
    // abandoned camp beside the biggest icon group
    let camp = null; const groups = U.clusters(live, 150).sort((a, b) => b.n - a.n);
    if (groups.length && groups[0].n >= 2) { const c = groups[0]; for (const [x, y] of [[c.x1 + 165, c.cy + 20], [c.x0 - 120, c.cy + 20], [c.cx, c.y1 + 190], [c.cx + 40, c.y0 - 110]]) if (x > 120 && x < W - 70 && y > 90 && y < H - 60 && !hitBox(x - 112, y - 78, 174, 126, 8)) { camp = { x, y, fire: 1, lowT: U.rand(40, 80), low: 0, said: false }; break; } }
    if (camp) { rects.push({ x: camp.x - 112, y: camp.y - 78, w: 174, h: 126 }); statL.push({ x: camp.x, y: camp.y, r: 155 }); }
    L.camp = camp;
    // a worn dirt road across the forest, kept off every icon
    const smooth = (ctl) => { const out = [], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (let i = 1; i < ctl.length - 1; i++) { const p0 = i === 1 ? ctl[0] : mid(ctl[i - 1], ctl[i]), p1 = ctl[i], p2 = i === ctl.length - 2 ? ctl[i + 1] : mid(ctl[i], ctl[i + 1]); for (let q = 0; q < 20; q++) { const t = q / 20, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } } out.push(ctl[ctl.length - 1]); return out; };
    let road = null, best = -1;
    for (let t = 0; t < 220 && best < 80; t++) { let yy = rand(0.3, 0.9) * H; const ctl = [[-40, yy]]; for (let i = 1; i <= 5; i++) { yy = U.clamp(yy + rand(-0.22, 0.22) * H, 0.12 * H, 0.93 * H); ctl.push([i / 6 * W + rand(-0.04, 0.04) * W, yy]); } ctl.push([W + 40, U.clamp(yy + rand(-0.2, 0.2) * H, 0.15 * H, 0.9 * H)]);
      const pts = smooth(ctl); let m = 999; for (const [x, y] of pts) { if (x < 0 || x > W || y < 0 || y > H) continue; for (const q of IR) m = Math.min(m, Math.hypot(Math.max(q.x - x, 0, x - q.x - q.w), Math.max(q.y - y, 0, y - q.y - q.h))); if (camp) m = Math.min(m, Math.hypot(x - camp.x, y - camp.y) - 95); } if (m > best) { best = m; road = pts; } }
    if (best < 45) road = null;
    const roadD = (x, y) => { if (!road) return 1e9; let d = 1e9; for (const p of road) d = Math.min(d, Math.hypot(x - p[0], y - p[1])); return d; };
    L.road = road; L.roadD = roadD;
    // the lantern clearing: an abandoned light in the dark (the jaws wait around it)
    let lant = null; for (let t = 0; t < 800; t++) { const x = rand(150, W - 150), y = rand(170, H - 40); if (litS(x, y) > 0.01 || hitBox(x - 132, y - 142, 264, 272, 10) || roadD(x, y) < 90) continue; lant = { x, y }; circles.push({ x, y: y - 10, r: 130 }); statL.push({ x, y, r: 110 }); break; }
    L.lant = lant;
    // standing trees
    const trees = [], nT = Math.max(3, Math.round(9 * k));
    const seen = {};
    for (let i = 0; i < nT; i++) { const type = TT[i % TT.length], Ht = TH[i % TH.length] * (i >= TT.length ? 0.9 : 1), n = seen[type] = (seen[type] || 0) + 1, vs = DarkTrees.VARIANTS[type], cols = DarkTrees.FOLIAGE[type];
      for (let q = 0; q < 2500; q++) { const r = U.rng(700 + i * 37 + q), x = rand(60, W - 60), hh = Ht * (q > 1600 ? 0.8 : 1), y = rand(hh * 0.55, H - 6), t = DarkTrees.treeShape(type, x, y, hh, r, vs[(n - 1) % vs.length]);
        if (litS(x, y) > 0.15 || roadD(x, y) < 44 || roadD(x - t.tw * 1.6, y) < 38 || roadD(x + t.tw * 1.6, y) < 38) continue; const b = t.box; if (hitBox(b.x, Math.max(b.y, -300), b.w, b.y + b.h - Math.max(b.y, -300), 20)) continue;
        t.seed = 700 + i * 37 + q; t.palName = cols[(i + n * 2) % cols.length]; trees.push(t); rects.push({ ...b }); break; } }
    trees.sort((a, b) => a.y - b.y); L.trees = trees;
    // bushes, six kinds
    const bushes = [], nB = Math.max(5, Math.round(20 * k));
    for (let i = 0; i < nB; i++) { const type = BTYPES[i % BTYPES.length], s = type === 'grass' || type === 'mush' ? rand(26, 38) : rand(34, 56);
      for (let q = 0; q < 1500; q++) { const x = rand(20, W - 20), y = rand(30, H - 12); if (roadD(x, y) < s + 26 || hitBox(x - s, y - s, s * 2, s * 2, 22)) continue;
        const b = { x, y, s, type, v: i, seed: 400 + i * 17, has: ['pile', 'bramble', 'dead'].includes(type) && i % 4 !== 3, eye: EYE[i % 5], ph: R() * 9 }; b.img = makeBush(b); bushes.push(b); circles.push({ x, y, r: s }); break; } }
    // ground props between them: fallen logs, old stumps (one with an axe), mossy boulders
    for (let i = 0, nP = Math.max(3, Math.round(8 * k)); i < nP; i++) { const type = ['log', 'stump', 'rocks'][i % 3], s = rand(32, 44);
      for (let q = 0; q < 1500; q++) { const x = rand(20, W - 20), y = rand(30, H - 12); if (roadD(x, y) < s + 26 || hitBox(x - s, y - s, s * 2, s * 2, 22)) continue;
        const b = { x, y, s, type, v: i, seed: 900 + i * 23, has: false, eye: EYE[0], ph: 0 }; b.img = makeBush(b); bushes.push(b); circles.push({ x, y, r: s }); break; } }
    L.bushes = bushes;
    // floor: dark earth, moss, orange/olive/grey leaf litter, road, bones, scratches, the camp's stone ring
    L.floor = U.cache(W, H, (c) => { const r = U.rng(66); c.fillStyle = '#2b2a20'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 60 * k; i++) { const x = r() * W, y = r() * H, d = 80 + r() * 220, l = c.createRadialGradient(x, y, 0, x, y, d); l.addColorStop(0, r() > 0.5 ? 'rgba(70,90,45,.35)' : 'rgba(15,12,8,.4)'); l.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = l; c.fillRect(x - d, y - d, d * 2, d * 2); }
      if (road) { const along = (w, col, off) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); road.forEach((p, i) => { const q = road[Math.min(i + 1, road.length - 1)], p0 = road[Math.max(i - 1, 0)], a = Math.atan2(q[1] - p0[1], q[0] - p0[0]), x = p[0] - Math.sin(a) * off, y = p[1] + Math.cos(a) * off; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
        along(68, '#1d1a13', 0); along(58, '#4e4534', 0); along(42, '#5c5240', 0); along(7, '#3a3224', -13); along(7, '#3a3224', 13); along(2, 'rgba(90,80,62,.5)', -17); along(2, 'rgba(90,80,62,.5)', 9);
        for (let i = 0; i < 500; i++) { const p = road[(r() * road.length) | 0]; c.fillStyle = pickR(r, ['#5a5650', '#4a4842', '#6a645a']); U.ellipse(c, p[0] + (r() - 0.5) * 48, p[1] + (r() - 0.5) * 48, 1.5 + r() * 2.5, 1.2 + r() * 2, r() * 3); c.fill(); }
        for (let i = 0; i < 8; i++) { const p = road[(r() * road.length) | 0]; c.fillStyle = 'rgba(20,30,40,.75)'; U.ellipse(c, p[0] + (r() - 0.5) * 14, p[1] + (r() - 0.5) * 10, 10 + r() * 12, 5 + r() * 5, r()); c.fill(); c.strokeStyle = 'rgba(120,140,160,.25)'; c.lineWidth = 1; c.stroke(); } }
      const cols = ['#4a3218', '#55391c', '#3b4722', '#5e4620', '#33271a', '#6a3a18', '#8a4a1e', '#4a4842', '#1c1a14'];
      for (let i = 0; i < 4600 * k; i++) { const x = r() * W, y = r() * H; if (road && r() < 0.75 && roadD(x, y) < 26) continue; c.globalAlpha = 0.45 + r() * 0.4; leaf(c, x, y, 3.5 + r() * 4.5, r() * TAU, cols[(r() * cols.length) | 0], i % 3 ? null : 'rgba(10,8,4,.6)'); } c.globalAlpha = 1;
      c.strokeStyle = 'rgba(70,52,34,.9)'; c.lineWidth = 2; for (let i = 0; i < 60 * k; i++) { const x = r() * W, y = r() * H, a = r() * TAU, l = 20 + r() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l + Math.cos(a + 0.7) * 11, y + Math.sin(a) * l + Math.sin(a + 0.7) * 11); c.stroke(); }
      const bone = (x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#d8ccb0'; c.fillRect(-l, -1.7, l * 2, 3.4); for (const p of [[-l, -1.9], [-l, 1.9], [l, -1.9], [l, 1.9]]) { U.circle(c, p[0], p[1], 2.5); c.fill(); } c.fillStyle = 'rgba(90,75,55,.5)'; c.fillRect(-l, 0.6, l * 2, 1.1); c.restore(); };
      for (let i = 0, n = 0; i < 800 && n < 18 * k; i++) { const x = r() * W, y = r() * H; if (!ptFree(x, y, 22)) continue; bone(x, y, r() * TAU, 6 + r() * 7); n++; }
      const skull = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; U.ellipse(c, 2, 3, 13, 11); c.fill(); c.fillStyle = '#dcd0b4'; U.ellipse(c, 0, -2, 11, 10); c.fill(); c.fillRect(-6, 4, 12, 7); c.fillStyle = '#1a120c'; U.ellipse(c, -4.2, -1, 3, 3.6); c.fill(); U.ellipse(c, 4.2, -1, 3, 3.6); c.fill(); c.beginPath(); c.moveTo(0, 3); c.lineTo(-1.6, 6.5); c.lineTo(1.6, 6.5); c.fill(); c.strokeStyle = '#1a120c'; c.lineWidth = 0.8; for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(q * 2.2, 8); c.lineTo(q * 2.2, 11); c.stroke(); } c.restore(); };
      const ribs = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#cfc3a8'; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke(); c.lineWidth = 2; for (let q = -3; q <= 3; q++) { const xx = q * 6.5, l = 13 - Math.abs(q) * 1.4; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(xx, 0); c.quadraticCurveTo(xx + 3, sd * l * 0.9, xx - 2, sd * l * 1.25); c.stroke(); } } c.fillStyle = '#cfc3a8'; for (let q = -4; q <= 4; q++) { U.circle(c, q * 6, 0, 2); c.fill(); } c.restore(); };
      if (road) for (const [fn, fr, pad] of [[skull, 0.27, 22], [ribs, 0.62, 38], [skull, 0.86, 22]]) for (let q = 0; q < 200; q++) { const i = Math.min(road.length - 2, Math.floor(road.length * (fr + (r() - 0.5) * 0.12))), p = road[i], nx = road[i + 1], a = Math.atan2(nx[1] - p[1], nx[0] - p[0]), sd = r() < 0.5 ? -1 : 1, x = p[0] - Math.sin(a) * sd * (48 + r() * 12), y = p[1] + Math.cos(a) * sd * (48 + r() * 12); if (x < 20 || x > W - 20 || y < 20 || y > H - 20 || !ptFree(x, y, pad)) continue; fn(x, y, a + (r() - 0.5)); circles.push({ x, y, r: pad - 6 }); break; }
      c.strokeStyle = 'rgba(30,8,4,.7)'; c.lineWidth = 3; for (let i = 0, n = 0; i < 400 && n < 6 * k; i++) { const x = r() * W, y = r() * H; if (!ptFree(x, y, 50) || roadD(x, y) < 60) continue; n++; c.save(); c.translate(x, y); c.rotate(r() * TAU); for (let q = 0; q < 4; q++) { c.beginPath(); c.moveTo(-40, q * 9 - 13); c.quadraticCurveTo(0, q * 9 - 10, 40, q * 9 - 16); c.stroke(); } c.restore(); }
      if (camp) { c.fillStyle = 'rgba(0,0,0,.45)'; U.ellipse(c, camp.x, camp.y + 3, 26, 13); c.fill(); c.fillStyle = '#1e140c'; U.ellipse(c, camp.x, camp.y, 15, 8); c.fill(); c.fillStyle = 'rgba(90,40,20,.6)'; U.ellipse(c, camp.x, camp.y, 9, 4.5); c.fill(); for (let q = 0; q < 12; q++) { const a = q / 12 * TAU, x = camp.x + Math.cos(a) * 19, y = camp.y + Math.sin(a) * 10.5; c.fillStyle = '#0a0a09'; U.ellipse(c, x, y, 5.2, 4.2); c.fill(); c.fillStyle = '#4a4842'; U.ellipse(c, x, y + 0.5, 4.4, 3.3); c.fill(); c.fillStyle = '#6a6760'; U.ellipse(c, x - 0.8, y - 1, 3, 1.8); c.fill(); } }
    });
    // everything standing, back to front: bushes, the tent, the trees (trees also leave a small mask so the moon lights them)
    const list = [...bushes.map((b) => ({ y: b.y + b.s * 0.5, f: (c) => c.drawImage(b.img, b.x - b.img.width / 2, b.y - b.img.height / 2) })), ...trees.map((t) => ({ y: t.y, tree: 1, f: (c) => DarkTrees.drawTree(c, t) }))];
    if (camp) list.push({ y: camp.y, f: (c) => drawCamp(c, camp) });
    list.sort((a, b) => a.y - b.y);
    L.objs = U.cache(W, H, (c) => { for (const o of list) o.f(c); });
    L.treeMask = (() => { const c = document.createElement('canvas'); c.width = Math.ceil(W / 2); c.height = Math.ceil(H / 2); const x = c.getContext('2d'); x.scale(0.5, 0.5); for (const t of trees) DarkTrees.drawTree(x, t); return c; })();
    // creature routes: never through anything above, never near each other
    const onScr = ([x, y]) => x > -5 && x < W + 5 && y > -5 && y < H + 5;
    // thousands of candidate routes are tested here: bucket the obstacles and the taken route points so each test only looks nearby
    const GC = 96, GP = 60, gw = Math.ceil(W / GC) + 3, gh = Math.ceil(H / GC) + 3, gcell = (x, y) => (U.clamp(Math.floor(y / GC) + 1, 0, gh - 1)) * gw + U.clamp(Math.floor(x / GC) + 1, 0, gw - 1);
    const obsGrid = Array.from({ length: gw * gh }, () => ({ b: [], c: [] }));
    const addObs = (x0, y0, x1, y1, o, k) => { for (let gy = Math.floor((y0 - GP) / GC) + 1; gy <= Math.floor((y1 + GP) / GC) + 1; gy++) for (let gx = Math.floor((x0 - GP) / GC) + 1; gx <= Math.floor((x1 + GP) / GC) + 1; gx++) if (gx >= 0 && gy >= 0 && gx < gw && gy < gh) obsGrid[gy * gw + gx][k].push(o); };
    for (const q of IR) addObs(q.x, q.y, q.x + q.w, q.y + q.h, q, 'b'); for (const q of rects) addObs(q.x, q.y, q.x + q.w, q.y + q.h, q, 'b'); for (const c of circles) addObs(c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r, c, 'c');
    const fastFree = (x, y, pad) => { if (pad > GP) return ptFree(x, y, pad); const o = obsGrid[gcell(x, y)];
      for (const q of o.b) if (x < q.x + q.w + pad && x > q.x - pad && y < q.y + q.h + pad && y > q.y - pad) return false;
      for (const c of o.c) if (Math.hypot(x - c.x, y - c.y) < c.r + pad) return false; return true; };
    const RC = 100, rGrid = new Map(), rKey = (i, j) => i * 100003 + j;
    const pushRoute = (pts) => { for (const q of pts) { routePts.push(q); const k = rKey(Math.floor(q[0] / RC), Math.floor(q[1] / RC)); let a = rGrid.get(k); if (!a) rGrid.set(k, a = []); a.push(q); } };
    const nearRoute = (x, y, d) => { if (d > RC) return routePts.some((q) => Math.hypot(q[0] - x, q[1] - y) <= d); const i = Math.floor(x / RC), j = Math.floor(y / RC);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const l = rGrid.get(rKey(a, b)); if (l) for (const q of l) if (Math.hypot(q[0] - x, q[1] - y) <= d) return true; } return false; };
    const clearRoute = (pts, pad) => pts.filter(onScr).every(([x, y]) => fastFree(x, y, pad) && !nearRoute(x, y, pad + 40));
    const edgePt = (o) => { const s = (R() * 4) | 0; return s === 0 ? [-o, rand(80, H - 80)] : s === 1 ? [W + o, rand(80, H - 80)] : s === 2 ? [rand(80, W - 80), -o] : [rand(80, W - 80), H + o]; };
    L.findRoute = (dmin, dmax, pad, edge, from, keep = true, tries = 3000) => { for (let i = 0; i < tries; i++) { let a, b; if (edge) { a = edgePt(70); b = edgePt(70); } else { a = from || [rand(60, W - 60), rand(60, H - 60)]; const an = U.rand(0, TAU), d = rand(dmin, dmax); b = [a[0] + Math.cos(an) * d, a[1] + Math.sin(an) * d]; if (b[0] < 50 || b[0] > W - 50 || b[1] < 50 || b[1] > H - 50) continue; }
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < dmin || d > dmax) continue; const pts = bez(a, b, rand(-0.22, 0.22)), test = from ? pts.slice(3) : pts; if (!clearRoute(test.filter((_, j) => j % 6 === 3), pad)) continue; const vis = pts.filter(onScr); if (vis.length && vis.reduce((s, p) => s + litS(p[0], p[1]), 0) / vis.length > 0.12) continue;
        if (!clearRoute(test, pad)) continue; if (keep) pushRoute(vis); return mkPath(pts); } return null; };
    L.spiderPaths = [0, 1, 2].map(() => L.findRoute(320, 620, 22)).filter(Boolean);
    L.ratPaths = [0, 1, 2].map(() => L.findRoute(Math.min(W, H) * 0.8, W * 2, 48, true)).filter(Boolean);
    const reach = (n, len, pad) => { const out = []; for (let i = 0; i < 4000 && out.length < n; i++) { const [bx, by] = edgePt(10), a = Math.atan2(H / 2 - by, W / 2 - bx) + rand(-0.35, 0.35), pts = []; for (let d = 20; d <= len; d += 12) pts.push([bx + Math.cos(a) * d, by + Math.sin(a) * d]); if (!clearRoute(pts, pad)) continue; pushRoute(pts.filter(onScr)); out.push({ x: bx, y: by, a, len, ph: R() * 9 }); } return out; };
    L.handSpots = reach(Math.max(3, Math.round(5 * k)), 300, 24); L.tentSpots = reach(Math.max(2, Math.round(4 * k)), 330, 26);
    // where floating eyes, flash figures and whispers may appear
    L.eyeSpots = []; for (let i = 0; i < 6000 && L.eyeSpots.length < 70 * k; i++) { const x = rand(30, W - 30), y = rand(30, H - 30); if (litS(x, y) > 0.02 || !ptFree(x, y, 26) || routePts.some((q) => Math.hypot(q[0] - x, q[1] - y) < 40) || L.eyeSpots.some((l) => Math.hypot(l.x - x, l.y - y) < 70)) continue; L.eyeSpots.push({ x, y }); }
    L.caughtSpots = []; for (let i = 0; i < 8000 && L.caughtSpots.length < 26 * k; i++) { const x = rand(60, W - 60), y = rand(170, H - 10); if (litS(x, y - 60) > 0.1 || hitBox(x - 20, y - 132, 40, 134, 8) || L.caughtSpots.some((c) => Math.hypot(c.x - x, c.y - y) < 95)) continue; L.caughtSpots.push({ x, y, s: rand(0.85, 1.25), arm: R() }); }
    L.ghoulSpots = [...trees.filter((t) => t.type !== 'willow' && t.type !== 'birch' && t.gh && litS(t.gh[0], t.gh[1]) < 0.05).slice(0, 2).map((t, i) => ({ gh: t.gh, sd: i % 2 ? 1 : -1, ph: i * 2.3 })), ...bushes.filter((b) => ['pile', 'bramble', 'fern'].includes(b.type) && litS(b.x, b.y) < 0.05).slice(0, 2).map((b, i) => ({ gh: [b.x, b.y - b.s * 0.1, b.s * 1.5], sd: i % 2 ? -1 : 1, ph: i * 2.3 + 1 }))];
    L.crows = trees.filter((t) => t.perch && t.perch[1] > 20).slice(0, 4).map((t, i) => ({ x: t.perch[0], y: t.perch[1], a: i % 2 ? 0 : Math.PI, ph: i * 1.9 }));
    // overhead branches creeping in from the edges (never over an icon)
    L.canopy = U.cache(W + 80, H + 80, (c) => { const r = U.rng(31), w = W + 80, h = H + 80; c.fillStyle = c.strokeStyle = '#020302'; c.lineCap = 'round';
      const near = (x, y) => IR.some((q) => x - 40 > q.x - 50 && x - 40 < q.x + q.w + 50 && y - 40 > q.y - 50 && y - 40 < q.y + q.h + 50);
      const edge = (x, y, ix, iy) => { const len = 70 + r() * 110, a = Math.atan2(iy, ix) + (r() - 0.5) * 0.9, seg = []; let px = x, py = y; for (let s = 1; s <= 5; s++) { const nx = x + Math.cos(a + Math.sin(s) * 0.3) * len * s / 5, ny = y + Math.sin(a + Math.sin(s) * 0.3) * len * s / 5; seg.push([px, py, nx, ny, s]); px = nx; py = ny; } if (seg.some((q) => near(q[2], q[3]))) return;
        for (const [ax, ay, nx, ny, s] of seg) { c.lineWidth = 8 - s * 1.3; c.beginPath(); c.moveTo(ax, ay); c.lineTo(nx, ny); c.stroke(); if (s > 1) for (let q = 0; q < 3; q++) { c.save(); c.translate(nx + (r() - 0.5) * 30, ny + (r() - 0.5) * 30); c.rotate(r() * TAU); c.beginPath(); c.ellipse(0, 0, 9 + r() * 7, 4 + r() * 3, 0, 0, TAU); c.fill(); c.restore(); } } };
      for (let x = 0; x < w; x += 220 + r() * 260) edge(x, -10, 0, 1); for (let y = 0; y < h; y += 300 + r() * 300) { edge(-10, y, 1, 0); edge(w + 10, y + 120, -1, 0); } });
    L.vig = U.vignette(W, H, 0.3, 0.55); L.redVig = U.vignette(W, H, 0.35, 0.9, '170,0,0');
    L.mask = document.createElement('canvas'); L.mask.width = Math.ceil(W / 2); L.mask.height = Math.ceil(H / 2); L.mg = L.mask.getContext('2d');
    // standing figures may only step where they fit
    L.fits = (x, y, w, h, pad = 6) => x - w / 2 > 4 && x + w / 2 < W - 4 && y - h > -40 && y < H - 4 && !hitBox(x - w / 2, y - h, w, h + 6, pad) && roadD(x, y) > 0;
    return L;
  }

  // =========================================================================================== state
  const S = { lurk: [], stalkers: [], spiders: [], hands: [], tents: [], ghost: null, crawler: null, doll: null, wen: null, worm: null, rats: null, jaws: null, prints: null, giant: null, grin: null, storm: null, iconNote: null, whispers: [], caught: [], smoke: [], leaves: [], boltPts: [] };
  let flash = 0, blackout = 0, blackT = 25, flick = 1, lastFlick = 1, fear = 0, quipCool = 5, whisperT = 6, giantT = 35, grinT = 50, snuffT = 30, printT = 30, crawlT = 20, ratT = 30, jawT = 45, wormT = 34, wenT = 22, iconNoteT = 70, stormT = U.rand(70, 120), strikeStep = 0, flashFlick = 0, lastStrike = -99;
  const sprites = {};
  function sprite(name) { if (sprites[name]) return sprites[name];
    if (name === 'light') sprites.light = U.cache(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.95)'); gr.addColorStop(0.8, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    if (name === 'fog') sprites.fog = U.cache(600, 600, (fg) => { const q = U.rng(9); for (let i = 0; i < 26; i++) { const x = q() * 600, y = q() * 600, rad = 60 + q() * 140; for (const ox of [-600, 0, 600]) for (const oy of [-600, 0, 600]) U.glow(fg, x + ox, y + oy, rad, 'rgba(190,200,220,A)', 0.22); } }, true);
    return sprites[name]; }
  const freeSpot = (taken) => { const sp = lay.eyeSpots.filter((p) => !taken.some((q) => q !== p && q && Math.hypot(q.x - p.x, q.y - p.y) < 60)); return sp.length ? U.pick(sp) : null; };
  function init() {
    lay = build(); layKey = key();
    const n = Math.round(Math.min(lay.eyeSpots.length * 0.4, 24 * E.w * E.h / BASE)), used = [];
    S.lurk = []; for (let i = 0; i < n; i++) { const p = freeSpot(used); if (!p) break; used.push(p); S.lurk.push({ p, eye: EYE[i % 5], es: U.rand(2.6, 4.4), big: Math.random() < 0.1, fade: Math.random(), hide: 0, blinkT: U.rand(1, 5), blink: 0, ph: Math.random() * 9 }); }
    S.spiders = lay.spiderPaths.map((p, i) => ({ p, s: Math.random() * p.len, dir: 1, move: 0, dash: true, ph: i * 3, sp: 0 }));
    S.hands = lay.handSpots.slice(0, Math.min(4, lay.handSpots.length)).map((h, i) => ({ ...h, reach: 0, r2: 0, want: 0, t: U.rand(5, 25), twin: i % 2 ? 0 : (i % 4 ? -13 : 13) }));
    S.tents = lay.tentSpots.map((te) => ({ ...te, reach: 0.4 }));
    S.stalkers = []; for (let i = 0; i < 2; i++) { const p = standSpot(28, 130); if (p) S.stalkers.push({ x: p.x, y: p.y, ph: Math.random() * 9, stepT: 0, frozen: 0, fade: 0 }); }
    S.ghost = { t: U.rand(20, 40), active: false }; S.doll = null; S.crawler = null; S.wen = null; S.worm = null; S.rats = null; S.jaws = null; S.prints = null; S.caught = []; S.whispers = [];
  }
  const key = () => E.w + 'x' + E.h + '|' + E.icons.filter((i) => i.grow > 0.3).map((i) => Math.round(i.cx / 40) + ',' + Math.round(i.cy / 40)).join(';');
  // feet position where a figure of size w x h fits: dark, free, away from other figures
  function others(except) { const o = []; for (const s of S.stalkers) if (s !== except) o.push([s.x, s.y, 30, 130]); if (S.doll && S.doll !== except) o.push([S.doll.x, S.doll.y, 30, 55]); if (S.wen && S.wen !== except) o.push([S.wen.x, S.wen.y, 92, 245]); if (S.ghost && S.ghost.active && S.ghost !== except) o.push([S.ghost.x, S.ghost.y + 20, 70, 125]); return o; }
  function fitsFig(x, y, w, h, except) { if (!lay.fits(x, y, w, h)) return false; for (const [ox, oy, ow, oh] of others(except)) if (Math.abs(ox - x) < (ow + w) / 2 + 8 && y - h < oy + 8 && oy - oh < y + 8) return false; return true; }
  function standSpot(w, h, near, ring) { for (let i = 0; i < 300; i++) { let x, y; if (near) { const a = Math.random() * TAU, d = ring * U.rand(0.85, 1.15); x = near.x + Math.cos(a) * d; y = near.y + Math.sin(a) * d; } else { x = U.rand(60, E.w - 60); y = U.rand(h + 20, E.h - 10); } if (lay.litS(x, y - h * 0.5) > 0.05 || !fitsFig(x, y, w, h)) continue; return { x, y }; } return null; }
  // step a figure toward (tx,ty), going round anything in the way
  function stepFig(f, tx, ty, dist, w, h) { const a0 = Math.atan2(ty - f.y, tx - f.x); for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const nx = f.x + Math.cos(a0 + da) * dist, ny = f.y + Math.sin(a0 + da) * dist; if (fitsFig(nx, ny, w, h, f)) { f.x = nx; f.y = ny; return true; } } return false; }
  init();

  // =========================================================================================== lights
  function lights() {
    const L = [], mul = blackout > 0 ? flick : 1;
    for (const ic of E.icons) if (ic.grow > 0.02) L.push({ x: ic.cx, y: ic.cy, r: (ic.s.snuff > 0 ? 0.12 : 1) * (135 + 12 * Math.sin(E.time * 7 + ic.seed) + 8 * Math.sin(E.time * 13.3 + ic.seed * 2)) * U.outCubic(ic.grow) * (mul ? 1 : 0.15), ic });
    const m = E.mouse; if (m.power > 0.03) L.push({ x: m.x, y: m.y, r: (220 + (m.down ? 40 : 0)) * m.power * (mul ? 1 : 0.1), mouse: true });
    const c = lay.camp; if (c) L.push({ x: c.x, y: c.y, r: (150 + 10 * Math.sin(E.time * 9) + 6 * Math.sin(E.time * 23)) * c.fire * (mul ? 1 : 0.3), fire: true });
    if (lay.lant) L.push({ x: lay.lant.x, y: lay.lant.y - 14, r: (110 + 6 * Math.sin(E.time * 5) + 4 * Math.sin(E.time * 13)) * (mul ? 1 : 0.4), lant: true });
    for (let i = 0; i < 3 && lay.road; i++) { const p = wispPos(i); L.push({ x: p.x, y: p.y, r: 46, wisp: true }); }
    return L;
  }
  function lightAt(L, x, y) { let s = 0; for (const l of L) { const d = Math.hypot(x - l.x, y - l.y); if (d < l.r) { const f = 1 - d / l.r; s += f * f * 1.6; } } return Math.min(1, s); }
  function wispPos(i) { const rd = lay.road, N = rd.length - 1, f = N - ((E.time * 1.1 + i * 73) % N), k = Math.floor(f), p = rd[k], q = rd[Math.min(N, k + 1)], u = f - k; return { x: p[0] + (q[0] - p[0]) * u + Math.sin(E.time * 1.3 + i * 2) * 10, y: p[1] + (q[1] - p[1]) * u + Math.sin(E.time * 2.1 + i) * 6 - 14 }; }
  const stormRain = () => (S.storm ? U.clamp(Math.min(S.storm.t / 6, (S.storm.dur - S.storm.t) / 6), 0, 1) : 0);
  function placeCaught(cx, cy, Rr) { S.caught = lay.caughtSpots.slice().sort((a, b) => Math.abs(Math.hypot(a.x - cx, a.y - 60 - cy) - Rr) - Math.abs(Math.hypot(b.x - cx, b.y - 60 - cy) - Rr)).slice(0, 4); }
  function whisper(x, y, text) { if (x < 120 || x > E.w - 120 || y < 40 || y > E.h - 20 || lay.hitBox(x - 110, y - 18, 220, 26, 6)) return false; S.whispers.push({ x, y, t: 0, text }); return true; }

  // =========================================================================================== update
  function update(dt) {
    if (key() !== layKey) init();
    const t = E.time, m = E.mouse, torch = m.power > 0.3; quipCool -= dt; flash = Math.max(0, flash - dt * 2.2);
    if (flashFlick > 0) { flashFlick -= dt; if (flashFlick <= 0) flash = Math.max(flash, 0.75); }
    // blackout: lights stutter; stalkers and the doll come closer each time it goes dark
    blackT -= dt; if (blackT < 0 && blackout <= 0) { blackout = 1.8; blackT = U.rand(28, 55); }
    if (blackout > 0) { blackout -= dt; flick = Math.sin(t * 38) + Math.sin(t * 61) > -0.2 ? 1 : 0;
      if (flick === 0 && lastFlick === 1) { const tx = torch ? m.x : E.w / 2, ty = torch ? m.y : E.h / 2; for (const s of S.stalkers) if (Math.hypot(tx - s.x, ty - s.y) > 110) stepFig(s, tx, ty, 45, 30, 130); if (S.doll && !S.doll.moved && Math.hypot(tx - S.doll.x, ty - S.doll.y) > 150) { S.doll.moved = 1; for (const d of [160, 110, 60]) if (stepFig(S.doll, tx, ty, d, 30, 55)) break; } }
      lastFlick = flick; } else { flick = 1; lastFlick = 1; if (S.doll) S.doll.moved = 0; }
    const L = lights();
    // floating eyes: fade in in the dark, vanish when lit, come back somewhere else
    for (const c of S.lurk) { const light = lightAt(L, c.p.x, c.p.y);
      if (light > 0.1) { c.fade = Math.max(0, c.fade - dt * 4); if (c.fade <= 0 && !c.hide) c.hide = U.rand(1.5, 5); }
      if (c.hide > 0) { c.hide -= dt; if (c.hide <= 0) { const p = freeSpot(S.lurk.map((q) => q.p)); if (p) c.p = p; c.fade = 0; } continue; }
      c.fade = Math.min(1, c.fade + dt * 0.7); c.blinkT -= dt; if (c.blinkT < 0) { c.blink = 0.28; c.blinkT = U.rand(2, 8); } c.blink = Math.max(0, c.blink - dt); }
    // stalkers: move ONLY while unlit, in stuttering steps, going round whatever stands in the way
    for (const s of S.stalkers) { s.fade = Math.min(1, s.fade + dt * 0.4); if (lightAt(L, s.x, s.y - 60) > 0.08) s.frozen = 0.35; else s.frozen = Math.max(0, s.frozen - dt);
      if (s.frozen <= 0) { s.stepT += dt; if (s.stepT % 1.1 < 0.35) { const ic = E.icons[0], tx = torch ? m.x : ic ? ic.cx : E.w / 2, ty = torch ? m.y + 60 : ic ? ic.cy + 160 : E.h / 2; if (Math.hypot(tx - s.x, ty - s.y) > 90) stepFig(s, tx, ty, 38 * dt, 30, 130); } } }
    fear = 0; for (const s of S.stalkers) if (torch) fear = Math.max(fear, 1 - Math.hypot(m.x - s.x, m.y - s.y + 60) / 260);
    // spiders: dash and pause along their tracks, bolt when lit
    for (const s of S.spiders) { const p = s.p.at(s.s), lit = lightAt(L, p.x, p.y) > 0.12; s.move -= dt; if (s.move < 0) { s.dash = !s.dash; s.move = s.dash ? U.rand(0.4, 1.1) : U.rand(0.3, 1.3); } s.sp = Math.max(s.sp * (1 - dt * 0.8), lit ? 240 : s.dash ? 120 : 0); s.s += s.sp * dt * s.dir; s.ph += dt * s.sp * 0.08; if (s.s > s.p.len) { s.s = s.p.len; s.dir = -1; } if (s.s < 0) { s.s = 0; s.dir = 1; } }
    // ghost girl: drifts toward the cursor, fades out in light
    const gh = S.ghost; gh.t -= dt;
    if (!gh.active && gh.t < 0) { const p = standSpot(70, 125); if (p) { Object.assign(gh, { active: true, x: p.x, y: p.y - 20, fade: 0, life: 0 }); } else gh.t = 5; }
    if (gh.active) { gh.life += dt; gh.fade += ((lightAt(L, gh.x, gh.y - 40) > 0.08 || gh.life > 26 ? 0 : 1) - gh.fade) * Math.min(1, dt * 3); const tx = torch ? m.x : E.w / 2, ty = torch ? m.y + 40 : E.h / 2;
      if (Math.hypot(tx - gh.x, ty - gh.y) > 140) stepFig(gh, tx, ty, 20 * dt, 70, 105); else if (quipCool < 0 && Math.random() < dt) { E.say(gh.x, gh.y - 110, U.pick(['...will you play with me?', 'why did you close the tab?', 'I live in your recycle bin now']), 3); quipCool = 8; }
      if (gh.life > 28) { gh.active = false; gh.t = U.rand(25, 55); } }
    // tentacles reach from the edges; retract from light
    for (const te of S.tents) { const tx = te.x + Math.cos(te.a) * te.len * te.reach, ty = te.y + Math.sin(te.a) * te.len * te.reach, lit = lightAt(L, tx, ty) > 0.12; te.reach += ((lit ? 0.25 : 0.6 + 0.4 * Math.sin(t * 0.3 + te.ph)) - te.reach) * Math.min(1, dt * (lit ? 2.2 : 0.4)); }
    // pale hands creeping in, snapping back when lit
    for (const h of S.hands) { h.t -= dt; if (h.t < 0) { h.want = h.want ? 0 : 1; h.t = h.want ? U.rand(6, 14) : U.rand(10, 30); }
      const tip = [h.x + Math.cos(h.a) * (h.len - 60) * h.reach, h.y + Math.sin(h.a) * (h.len - 60) * h.reach]; if (lightAt(L, tip[0], tip[1]) > 0.1) h.want = 0; if (E.time < handForce) h.want = 1;
      h.reach += (h.want - h.reach) * Math.min(1, dt * (h.want ? 0.25 : 4)); h.r2 += (h.reach * 0.62 - h.r2) * Math.min(1, dt * (h.want ? 0.5 : 5));
      if (h.reach < 0.02 && !h.want && h.t > 3) { const n = U.pick(lay.handSpots); if (!S.hands.some((q) => q !== h && q.x === n.x && q.y === n.y)) Object.assign(h, { x: n.x, y: n.y, a: n.a, len: n.len }); } }
    // whispers, giant eyes, grin
    whisperT -= dt; if (whisperT < 0 && E.settings.humor) { whisperT = U.rand(10, 24); for (let i = 0; i < 12; i++) { const x = U.rand(120, E.w - 120), y = U.rand(60, E.h - 60); if (lightAt(L, x, y) < 0.02 && whisper(x, y, U.pick(whisperText))) break; } }
    for (let i = S.whispers.length - 1; i >= 0; i--) { S.whispers[i].t += dt; if (S.whispers[i].t > 6) S.whispers.splice(i, 1); }
    giantT -= dt; if (!S.giant && giantT < 0) { giantT = U.rand(50, 100); for (let i = 0; i < 30; i++) { const side = (Math.random() * 4) | 0, x = side === 0 ? 70 : side === 1 ? E.w - 70 : U.rand(200, E.w - 200), y = side === 2 ? 60 : side === 3 ? E.h - 60 : U.rand(150, E.h - 150); if (lay.hitBox(x - 95, y - 40, 190, 80, 6)) continue; S.giant = { x, y, t: 0, ox: 0, oy: 0 }; break; } }
    if (S.giant) { const G = S.giant; G.t += dt; if (G.t > 8) S.giant = null; else { const a = Math.atan2(m.y - G.y, m.x - G.x); G.ox += (Math.cos(a) * 9 - G.ox) * Math.min(1, dt * 2); G.oy += (Math.sin(a) * 9 - G.oy) * Math.min(1, dt * 2); } }
    grinT -= dt; if (!S.grin && grinT < 0) { grinT = U.rand(55, 110); for (let i = 0; i < 40; i++) { const x = U.rand(160, E.w - 160), y = U.rand(120, E.h - 160); if (lightAt(L, x, y) < 0.02 && !lay.hitBox(x - 70, y - 70, 140, 140, 6)) { S.grin = { x, y, t: 0 }; break; } } }
    if (S.grin) { S.grin.t += dt; if (S.grin.t > 5) S.grin = null; }
    updMore(dt, L, m, torch); updForest(dt, L, t, m, torch);
    if (!S.leaves.length) S.leaves = Array.from({ length: 18 }, () => ({ x: Math.random() * E.w, y: Math.random() * E.h, a: Math.random() * TAU, c: U.pick(['#8a4a1e', '#a0642a', '#6e4a22', '#9a7a2a']), v: U.rand(12, 26), ph: Math.random() * 9 }));
    for (const lf of S.leaves) { lf.ph += dt; lf.y += lf.v * dt; lf.x += Math.sin(lf.ph * 1.3) * 22 * dt; lf.a += dt * 1.6; if (lf.y > E.h + 10) { lf.y = -10; lf.x = Math.random() * E.w; } }
  }
  function updMore(dt, L, m, torch) {
    const t = E.time;
    // wet footprints walk up behind the cursor and stop, stepping round anything in the way
    printT -= dt; if (!S.prints && printT < 0 && torch) { printT = U.rand(40, 75); const p = freeSpot([]); if (p) S.prints = { x: p.x, y: p.y, steps: [], stepT: 0, side: 1, done: 0 }; }
    if (S.prints) { const P = S.prints; P.stepT -= dt; const ma = Math.atan2(m.vy || 1, m.vx || 0), tx = torch ? m.x - Math.cos(ma) * 60 : P.x, ty = torch ? m.y - Math.sin(ma) * 60 : P.y, d = Math.hypot(tx - P.x, ty - P.y);
      if (!P.done && P.stepT < 0) { P.stepT = 0.55; let moved = false; if (d > 50) { const a0 = Math.atan2(ty - P.y, tx - P.x); for (const da of [0, 0.5, -0.5, 1, -1]) { const a = a0 + da, nx = P.x + Math.cos(a) * 34, ny = P.y + Math.sin(a) * 34; if (!lay.ptFree(nx, ny, 14)) continue; P.x = nx; P.y = ny; P.side *= -1; P.steps.push({ x: P.x + Math.cos(a + Math.PI / 2) * 7 * P.side, y: P.y + Math.sin(a + Math.PI / 2) * 7 * P.side, a, t: 0 }); moved = true; break; } }
        if (!moved && P.steps.length > 4) { P.done = 1; if (quipCool < 0) { E.say(m.x, m.y - 40, U.pick(['...the footsteps stopped.', 'it was right behind you. now it is not.', 'do not turn around. too late.']), 3); quipCool = 8; } } }
      for (const s of P.steps) s.t += dt; if (P.steps.length > 40) P.steps.shift(); if (P.done) { P.done += dt; if (P.done > 9) S.prints = null; } }
    // crawler: on all fours, darts along clear tracks between dark places, flees light
    crawlT -= dt; if (!S.crawler && crawlT < 0) { crawlT = U.rand(35, 70); const p = lay.findRoute(300, 700, 30, false, null, false, 400); if (p) S.crawler = { p, s: 0, life: 0, pause: 0, ph: 0, sp: 0 }; }
    if (S.crawler) { const c = S.crawler, p = c.p.at(c.s), lit = lightAt(L, p.x, p.y) > 0.1; c.life += dt; c.pause -= dt; c.sp = lit ? 320 : c.pause < 0 ? (Math.random() < dt * 0.5 ? (c.pause = U.rand(0.6, 2.5), 0) : U.rand(160, 260)) : 0; c.s += c.sp * dt; c.ph += dt * (2 + c.sp * 0.08);
      if (c.s >= c.p.len) { const n = lay.findRoute(250, 600, 30, false, [p.x, p.y], false, 120); if (n && c.life < 30) { c.p = n; c.s = 0; } else S.crawler = null; } }
    // the doll: sits in the dark, its head follows you
    if (!S.doll && t > 12) { const p = standSpot(30, 55); if (p) S.doll = { x: p.x, y: p.y, head: 0 }; }
    if (S.doll) S.doll.head = U.turn(S.doll.head, Math.atan2(m.y - S.doll.y + 25, m.x - S.doll.x), dt * 1.2);
    // a light gets snuffed out for a moment
    snuffT -= dt; if (snuffT < 0 && E.icons.length) { snuffT = U.rand(35, 70); const ic = U.pick(E.icons.filter((i) => i.grow > 0.5)); if (ic) { ic.s.snuff = 5; whisper(ic.cx, ic.cy - 70, U.pick(['shhh...', 'let it sleep', 'darker. better.'])); } }
    for (const ic of E.icons) if (ic.s.snuff > 0) ic.s.snuff -= dt;
    iconNoteT -= dt; if (iconNoteT < 0 && E.icons.length && E.settings.humor) { iconNoteT = U.rand(80, 160); const ic = U.pick(E.icons); if (ic && !lay.hitBox(ic.cx - 80, ic.cy + 72, 160, 20, 0)) S.iconNote = { x: ic.cx, y: ic.cy + 86, t: 0, text: U.pick(['you left one open', 'this one knows', 'it was here before you', 'don\'t double-click']) }; }
    if (S.iconNote) { S.iconNote.t += dt; if (S.iconNote.t > 7) S.iconNote = null; }
    // wendigo: waits at the edge of a light pool, backs off from the torch
    wenT -= dt; const iconL = L.filter((l) => l.ic && l.r > 60);
    if (!S.wen && wenT < 0 && iconL.length) { for (let i = 0; i < 40 && !S.wen; i++) { const l = U.pick(iconL), a = U.rand(-0.15, Math.PI + 0.15), x = l.x + Math.cos(a) * l.r * 1.05, y = l.y + Math.sin(a) * l.r * 0.5 + 150; if (!fitsFig(x, y, 92, 245)) continue; S.wen = { l, x, y, t: 0, fade: 0, flee: 0, dir: x < l.x ? 1 : -1, ph: Math.random() * 9 }; } if (!S.wen) wenT = 10; }
    if (S.wen) { const w = S.wen; w.t += dt; w.ph += dt; const hit = torch && Math.hypot(m.x - w.x, m.y - (w.y - 90)) < 130;
      if (hit && !w.flee) { w.flee = 1; if (quipCool < 0) { whisper(w.x, w.y - 260, U.pick(['it saw you see it', 'don\'t follow it', 'it is hungry'])); quipCool = 6; } }
      if (w.flee || w.t > 16) { w.fade -= dt * 0.5; if (w.fade <= 0) { S.wen = null; wenT = U.rand(45, 90); } } else w.fade = Math.min(1, w.fade + dt * 0.35); }
    // rat swarm pours across along a clear track
    ratT -= dt; if (!S.rats && ratT < 0 && lay.ratPaths.length) { const p = U.pick(lay.ratPaths); S.rats = { p, t: 0, dur: p.len / 150, list: Array.from({ length: 30 }, () => ({ lag: Math.random() * 3.2, off: (Math.random() - 0.5) * 70, ph: Math.random() * 9, sp: U.rand(0.9, 1.15) })) }; }
    if (S.rats) { S.rats.t += dt; if (S.rats.t > S.rats.dur * 1.2 + 3.5) { S.rats = null; ratT = U.rand(40, 80); } }
    // jaws: the lantern was bait
    jawT -= dt; if (!S.jaws && jawT < 0 && lay.lant) { S.jaws = { t: 0 }; whisper(lay.lant.x, lay.lant.y - 168, U.pick(['it was never a lantern', 'the light is bait', 'stay in the light. please.'])); }
    if (S.jaws) { S.jaws.t += dt; if (S.jaws.t > 4.6) { S.jaws = null; jawT = U.rand(50, 100); } }
    // burrower: a mound trail chases the torch under the floor, then a ring-mouthed worm bursts out where there is room
    wormT -= dt; if (!S.worm && wormT < 0) { const p = freeSpot([]); if (p) S.worm = { x: p.x, y: p.y, a: Math.random() * TAU, trail: [], t: 0, state: 'dig', bt: 0 }; else wormT = 10; }
    if (S.worm) { const w = S.worm; w.t += dt;
      if (w.state === 'dig') { const tx = torch ? m.x : iconL[0] ? iconL[0].x : E.w / 2, ty = torch ? m.y : iconL[0] ? iconL[0].y : E.h / 2, d = Math.hypot(tx - w.x, ty - w.y);
        // steer around every solid (props, icons, trees): pick the heading closest to the goal whose next stretch of floor is clear
        const a0 = Math.atan2(ty - w.y, tx - w.x) + Math.sin(w.t * 2.2) * 0.3; let pick = null;
        for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) { const hd = a0 + da; if (lay.ptFree(w.x + Math.cos(hd) * 30, w.y + Math.sin(hd) * 30, 26) && lay.ptFree(w.x + Math.cos(hd) * 52, w.y + Math.sin(hd) * 52, 22)) { pick = hd; break; } }
        if (pick == null) { w.stuck = (w.stuck || 0) + dt; if (w.stuck > 1.2) { S.worm = null; wormT = U.rand(30, 60); return; } }
        else { w.stuck = 0; w.a = U.turn(w.a, pick, 4 * dt); const nx = w.x + Math.cos(w.a) * 85 * dt, ny = w.y + Math.sin(w.a) * 85 * dt; if (nx > 30 && nx < E.w - 30 && ny > 30 && ny < E.h - 30 && lay.ptFree(nx, ny, 24)) { w.x = nx; w.y = ny; } else w.a = U.turn(w.a, pick + 1, 4 * dt); }
        if (!w.trail.length || Math.hypot(w.x - w.trail[w.trail.length - 1].x, w.y - w.trail[w.trail.length - 1].y) > 9) w.trail.push({ x: w.x, y: w.y, t: 0, s: U.rand(0.8, 1.2) });
        if ((d < 90 || w.t > 14) && lay.ptFree(w.x, w.y, 60)) { w.state = 'burst'; w.bt = 0; if (quipCool < 0) { E.say(w.x, w.y - 70, U.pick(['something is under the floor. it is hungry.', 'that was not the house settling', 'the floor is breathing']), 2); quipCool = 5; } }
        if (w.t > 22) { S.worm = null; wormT = U.rand(50, 95); } }
      else { w.bt += dt; if (w.bt > 3.4) { S.worm = null; wormT = U.rand(50, 95); } }
      if (S.worm) { for (const p of w.trail) p.t += dt; if (w.trail.length > 90) w.trail.shift(); } }
  }
  function updForest(dt, L, t, m, torch) {
    const c = lay.camp;
    if (c) { c.lowT -= dt; if (c.lowT < 0 && c.low <= 0) { c.low = U.rand(9, 14); c.lowT = U.rand(60, 110); c.said = false; }
      if (c.low > 0) { c.low -= dt; if (c.low <= 0 && quipCool < 0) { E.say(c.x, c.y - 30, U.pick(['who relit the fire?', 'the fire is back. the camper is not.', 'warm. inviting. definitely a trap.']), 2.6); quipCool = 8; } }
      c.fire += ((c.low > 0 ? 0.18 : 1) - c.fire) * Math.min(1, dt * (c.low > 0 ? 0.8 : 2.5));
      if (c.low > 0 && !c.said && torch && Math.hypot(m.x - c.x, m.y - c.y) < 200) { c.said = true; c.low = Math.min(c.low, 0.6); whisper(c.x, c.y - 90, U.pick(['you found my camp', 'sit with me', 'it was warm here once'])); }
      if (Math.random() < dt * 6 * c.fire) S.smoke.push({ x: c.x + U.rand(-4, 4), y: c.y - 4, vx: U.rand(4, 14), vy: U.rand(-22, -12), t: 0, r: U.rand(4, 8) }); }
    for (let i = S.smoke.length - 1; i >= 0; i--) { const s = S.smoke[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 9; if (s.t > 4) S.smoke.splice(i, 1); }
    // thunderstorm: rain, lightning, and every strike shows the figures a little closer
    stormT -= dt; if (!S.storm && stormT < 0) S.storm = { t: 0, dur: U.rand(40, 55), next: U.rand(3, 6), step: 0 };
    if (S.storm) { const s = S.storm; s.t += dt; s.next -= dt;
      if (s.next < 0 && s.t < s.dur - 4) { s.next = U.rand(6, 11); s.step++; flash = 1; flashFlick = 0.16; lastStrike = t; const cx = torch ? m.x : E.w / 2, cy = torch ? m.y : E.h / 2; placeCaught(cx, cy, Math.max(160, 700 - (s.step - 1) * 110));
        for (let q = 0; q < 20; q++) { let bx = U.rand(E.w * 0.15, E.w * 0.95), by = -10; const pts = [[bx, by]]; while (by < 250) { bx += U.rand(-26, 26); by += U.rand(18, 34); pts.push([bx, by]); } if (pts.every(([x, y]) => !lay.IR.some((r) => x > r.x - 20 && x < r.x + r.w + 20 && y > r.y - 20 && y < r.y + r.h + 20))) { S.boltPts = pts; break; } }
        if (s.step >= 3 && quipCool < 0) { whisper(cx, cy - 150, U.pick(['closer', 'we see you', 'one more flash...'])); quipCool = 6; } }
      if (s.t > s.dur) { S.storm = null; stormT = U.rand(150, 260); } }
  }

  // =========================================================================================== creature art
  function eyes(g, x, y, size, spacing, color, a, blink, look) {
    if (a <= 0.02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const gc = hexA(color);
    for (const sd of [-1, 1]) { const ex = x + sd * spacing, open = blink ? 0.12 : 0.5 + 0.1 * Math.sin(E.time * 2 + x);
      U.glow(g, ex, y, size * 5, gc, 0.5); g.fillStyle = color; U.ellipse(g, ex, y, size * 1.5, Math.max(0.5, size * open), sd * -0.12); g.fill();
      if (!blink) { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; U.ellipse(g, ex + look[0] * size * 0.5, y + look[1] * size * 0.2, size * 0.2, size * open * 0.95); g.fill(); g.globalCompositeOperation = 'lighter'; } }
    g.restore(); }
  function drawSpider(g, x, y, a, ph) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 2, 3, 16, 12); g.fill(); g.strokeStyle = '#1d0f26'; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, k = i % 4, base = (k - 1.5) * 0.55, p = ph + i * 1.7, step = Math.sin(p) * 5, lift = Math.max(0, Math.cos(p)) * 3, ax = (k - 1.5) * 3.2, tx = Math.cos(base) * 22 + step, ty = sd * (18 + Math.abs(k - 1.5) * 2) + Math.sin(base) * 6, kx = ax + (tx - ax) * 0.45, ky = sd * 14 - lift * sd; g.beginPath(); g.moveTo(ax, sd * 4); g.lineTo(kx, ky); g.lineTo(tx - 6 + (k - 1.5) * 4, ty); g.stroke(); }
    g.fillStyle = '#1c0e22'; U.ellipse(g, -7, 0, 10, 7.5); g.fill(); g.strokeStyle = 'rgba(130,100,140,.5)'; g.lineWidth = 0.7; for (let k = 0; k < 16; k++) { const an = k / 16 * TAU; g.beginPath(); g.moveTo(-7 + Math.cos(an) * 9, Math.sin(an) * 6.5); g.lineTo(-7 + Math.cos(an) * 12.5, Math.sin(an) * 9.5); g.stroke(); }
    g.fillStyle = '#3a1c45'; U.ellipse(g, -8, -2.4, 5, 2.2); g.fill(); g.fillStyle = '#9a1f1f'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-8, -2.2); g.lineTo(-7, 0); g.lineTo(-8, 2.2); g.closePath(); g.moveTo(-7, 0); g.lineTo(-6, -2.2); g.lineTo(-2, 0); g.lineTo(-6, 2.2); g.closePath(); g.fill();
    g.fillStyle = '#26112e'; U.circle(g, 5, 0, 5); g.fill(); g.fillStyle = '#120814'; U.ellipse(g, 9.5, -1.8, 2.2, 1.4); g.fill(); U.ellipse(g, 9.5, 1.8, 2.2, 1.4); g.fill(); g.restore(); }
  function spiderEyes(g, x, y, a, al) { if (al <= 0.02) return; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; U.glow(g, 8, 0, 18, 'rgba(255,40,40,A)', 0.5); g.fillStyle = '#ff3030'; for (const [ex, ey, r] of [[7, -1.8, 1.1], [7, 1.8, 1.1], [8.5, -3.4, 0.8], [8.5, 3.4, 0.8], [5.6, -2.8, 0.7], [5.6, 2.8, 0.7]]) { U.circle(g, ex, ey, r); g.fill(); } g.restore(); }
  function drawStalker(c, s, mul) { const sw = Math.sin(E.time * 0.8 + s.ph) * 2; c.save(); c.translate(s.x, s.y); c.globalAlpha = Math.min(1, s.fade * 1.5) * mul; c.lineCap = c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.5)'; U.ellipse(c, 0, 4, 22, 6); c.fill();
    c.fillStyle = '#09090c'; c.beginPath(); c.moveTo(-7, -50); c.lineTo(-2, -50); c.lineTo(-3, 2); c.lineTo(-8, 2); c.fill(); c.beginPath(); c.moveTo(2, -50); c.lineTo(7, -50); c.lineTo(8, 2); c.lineTo(3, 2); c.fill();
    c.fillStyle = '#020203'; U.ellipse(c, -6.5, 2, 4.5, 2); c.fill(); U.ellipse(c, 6.5, 2, 4.5, 2); c.fill();
    c.fillStyle = '#0d0d12'; c.beginPath(); c.moveTo(-10, -98); c.quadraticCurveTo(-13, -70, -8.5, -44); c.lineTo(8.5, -44); c.quadraticCurveTo(13, -70, 10, -98); c.quadraticCurveTo(0, -102, -10, -98); c.fill();
    c.fillStyle = '#cfccc4'; c.beginPath(); c.moveTo(-3.5, -99); c.lineTo(3.5, -99); c.lineTo(0, -82); c.fill(); c.fillStyle = '#5a0d12'; c.beginPath(); c.moveTo(-1.2, -97); c.lineTo(1.2, -97); c.lineTo(1.8, -80); c.lineTo(0, -77); c.lineTo(-1.8, -80); c.fill();
    c.strokeStyle = 'rgba(130,135,150,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3.5, -99); c.lineTo(-1.2, -74); c.moveTo(3.5, -99); c.lineTo(1.2, -74); c.stroke();
    c.strokeStyle = '#0d0d12'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-9, -94); c.quadraticCurveTo(-24 + sw, -62, -20 + sw, -10); c.moveTo(9, -94); c.quadraticCurveTo(24 - sw, -62, 20 - sw, -10); c.stroke();
    c.strokeStyle = '#bdb7ac'; c.lineWidth = 1.1; for (const sd of [-1, 1]) for (let f = 0; f < 4; f++) { c.beginPath(); c.moveTo(sd * (20 - sw * sd), -10); c.quadraticCurveTo(sd * (21 + (f - 1.5) * 2 - sw * sd), -3, sd * (20 + (f - 1.5) * 3.2 - sw * sd), 5); c.stroke(); }
    c.fillStyle = '#121216'; U.ellipse(c, 0, -109, 7.5, 11.5); c.fill(); c.strokeStyle = 'rgba(175,185,205,.4)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -109, 7.5, 11.5, 0, 2.4, 4.4); c.stroke(); c.beginPath(); c.moveTo(-10, -98); c.quadraticCurveTo(-13, -70, -8.5, -44); c.stroke(); c.restore(); }
  function stalkerEyes(g, x, y, a) { if (a <= 0.02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; U.glow(g, x, y - 110, 30, 'rgba(255,255,255,A)', 0.55); g.fillStyle = '#fff'; U.ellipse(g, x - 3.5, y - 110, 2.2, 3.4); g.fill(); U.ellipse(g, x + 3.5, y - 110, 2.2, 3.4); g.fill(); g.restore(); }
  function drawGhost(g, gx, gy, a) { if (a <= 0.02) return; const T = E.time; g.save(); g.translate(gx, gy + Math.sin(T * 1.2) * 4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.5; const hem = (x) => Math.sin(T * 2 + x * 0.3) * 4; U.glow(g, 0, -40, 70, 'rgba(180,200,255,A)', 0.4);
    g.fillStyle = 'rgba(215,225,250,.6)'; g.beginPath(); g.moveTo(-10, -84); g.quadraticCurveTo(-34, -30, -30, 18 + hem(-30)); for (let x = -30; x <= 30; x += 10) g.lineTo(x, 18 + hem(x) + (x % 20 ? 6 : 0)); g.quadraticCurveTo(34, -30, 10, -84); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(215,225,250,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -60); g.quadraticCurveTo(-34, -30, -26 + Math.sin(T) * 3, -4); g.moveTo(14, -60); g.quadraticCurveTo(34, -30, 26 - Math.sin(T) * 3, -4); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.85; g.fillStyle = '#050505'; U.ellipse(g, 0, -96, 14, 17); g.fill();
    for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 2.4, -100); g.quadraticCurveTo(i * 3.4 + Math.sin(T * 1.5 + i) * 3, -60, i * 2.8 + Math.sin(T + i) * 4, -28); g.lineWidth = 3; g.strokeStyle = '#050505'; g.stroke(); } g.restore(); }
  function drawTent(c, te) { const T = E.time, dx = Math.cos(te.a), dy = Math.sin(te.a), tip = { x: te.x + dx * te.len * te.reach, y: te.y + dy * te.len * te.reach }, n = 14, px = -dy, py = dx; let lx = te.x, ly = te.y;
    for (let k = 1; k <= n; k++) { const f = k / n, sway = Math.sin(T * 1.3 + k * 0.55 + te.ph) * 22 * f + Math.sin(T * 2.1 + k * 0.9) * 5 * f, x = te.x + (tip.x - te.x) * f + px * sway, y = te.y + (tip.y - te.y) * f + py * sway, w = 16 * (1 - f) + 2.5;
      c.strokeStyle = '#1c0b24'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx, ly); c.lineTo(x, y); c.stroke(); c.strokeStyle = 'rgba(150,90,170,.35)'; c.lineWidth = w * 0.3; c.beginPath(); c.moveTo(lx - px * w * 0.2, ly - py * w * 0.2); c.lineTo(x - px * w * 0.2, y - py * w * 0.2); c.stroke();
      if (k % 2 === 0 && f < 0.9) { c.fillStyle = 'rgba(205,170,200,.55)'; U.circle(c, x + px * w * 0.35, y + py * w * 0.35, w * 0.16); c.fill(); } lx = x; ly = y; } }
  // starved grey arms dragging in from the edges: torn sleeve, knobbed elbow, too many finger joints, black hooked claws; they twitch,
  // spread their fingers when they reach, and some come in pairs
  function drawHand(g, h) { if (h.reach < 0.03) return; if (h.twin) drawArm(g, h, h.twin, h.r2 || 0, 0.8, h.ph + 2.7); drawArm(g, h, 0, h.reach, 1, h.ph); }
  function drawArm(g, h, off, rch, sc, ph) { if (rch < 0.03) return; const T = E.time, L2 = (h.len - 90) * rch / sc, jerk = Math.sin(T * 1.6 + ph) * 0.05 + (Math.sin(T * 9 + ph * 3) > 0.9 ? 0.06 * Math.sin(T * 60) : 0);
    g.save(); g.translate(h.x - Math.sin(h.a) * off, h.y + Math.cos(h.a) * off); g.rotate(h.a + jerk); g.scale(sc, sc); g.globalAlpha = Math.min(1, rch * 4); g.lineCap = g.lineJoin = 'round';
    const el = [L2 * 0.45, Math.sin(T * 0.9 + ph) * 6 + 7], wr = [L2, 0], fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]), arm = (dx, dy) => { g.beginPath(); g.moveTo(-30 + dx, dy); g.lineTo(el[0] + dx, el[1] + dy); g.lineTo(wr[0] + dx, wr[1] + dy); };
    const spread = 0.5 + 0.5 * U.smooth(U.clamp((rch - 0.4) * 2, 0, 1)), fing = [];
    for (let k = 0; k < 4; k++) { const base = [16, (k - 1.5) * 4.6], tw = Math.sin(T * 13 + k * 2.1 + ph) > 0.85 ? 0.35 : 0, curl = 0.2 + 0.28 * Math.sin(T * 1.9 + k * 1.4 + ph) * (1.2 - spread) + tw, a0 = (k - 1.5) * 0.24 * spread, sz = 1.25 - Math.abs(k - 1.5) * 0.12, pts = [base]; let a = a0, p = base;
      for (const l of [15, 13, 11]) { p = [p[0] + Math.cos(a) * l * sz, p[1] + Math.sin(a) * l * sz]; pts.push(p); a += curl; } fing.push({ pts, a }); }
    { const pts = [[6, 6]]; let a = 1.0 - spread * 0.25, p = pts[0]; for (const l of [11, 10]) { p = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]; pts.push(p); a -= 0.35; } fing.push({ pts, a }); }
    const hand = (fn) => { g.save(); g.translate(wr[0], wr[1]); g.rotate(fa); g.scale(1.2, 1.2); fn(); g.restore(); }, fingPath = (f) => { g.beginPath(); f.pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
    // its shadow on the floor
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 13; arm(5, 7); g.stroke(); hand(() => { g.translate(5, 7); g.lineWidth = 5; for (const f of fing) { fingPath(f); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.4)'; U.ellipse(g, 9, 0, 11, 9); g.fill(); });
    // the arm: outline, grey skin, shaded underside, a bony ridge, tendons, bruises, a ragged sleeve at the edge
    g.strokeStyle = '#090807'; g.lineWidth = 13; arm(0, 0); g.stroke(); g.fillStyle = '#090807'; U.circle(g, el[0], el[1], 7.5); g.fill(); U.circle(g, wr[0], wr[1], 6.5); g.fill();
    g.strokeStyle = '#7b7e6e'; g.lineWidth = 9.5; arm(0, 0); g.stroke(); g.strokeStyle = '#4f5246'; g.lineWidth = 3.5; arm(0, 3); g.stroke(); g.strokeStyle = 'rgba(190,192,170,.45)'; g.lineWidth = 1.6; arm(0, -3); g.stroke();
    g.fillStyle = '#8a8c7a'; U.circle(g, el[0], el[1] - 1, 5.5); g.fill(); g.fillStyle = '#a8aa94'; U.ellipse(g, el[0] - 1, el[1] - 3, 2.5, 1.5); g.fill(); g.fillStyle = '#8a8c7a'; U.circle(g, wr[0], wr[1] - 1, 4.5); g.fill();
    g.strokeStyle = 'rgba(60,58,48,.65)'; g.lineWidth = 0.9; for (const d of [-1.6, 1.4]) { g.beginPath(); g.moveTo(el[0] + (wr[0] - el[0]) * 0.45, el[1] * 0.55 + d); g.lineTo(wr[0] - 3, d * 0.8); g.stroke(); }
    g.fillStyle = 'rgba(70,45,70,.45)'; for (const t of [0.2, 0.55, 0.75]) { const px = t < 0.45 ? -30 + (el[0] + 30) * t / 0.45 : el[0] + (wr[0] - el[0]) * (t - 0.45) / 0.55, py = t < 0.45 ? el[1] * t / 0.45 : el[1] * (1 - (t - 0.45) / 0.55); U.ellipse(g, px, py + 1, 3.5, 2); g.fill(); }
    const sl = Math.min(55, L2 * 0.35); g.fillStyle = '#0d0b0d'; g.beginPath(); g.moveTo(-32, -10); g.lineTo(sl, -9); for (let i = 0; i <= 6; i++) g.lineTo(sl + (i % 2 ? 9 : 2) + Math.sin(T * 2 + i + ph) * 1.5, -9 + i * 3.3); g.lineTo(-32, 11); g.fill(); g.strokeStyle = 'rgba(80,70,80,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-30, -6); g.lineTo(sl - 4, -6); g.stroke();
    // the hand: bony palm, knuckles, long jointed fingers ending in hooked black claws, rotten fingertips
    hand(() => { g.fillStyle = '#090807'; g.beginPath(); g.moveTo(-2, -7); g.lineTo(17, -9.5); g.lineTo(18, 9.5); g.lineTo(2, 9); g.closePath(); g.fill(); g.lineWidth = 5.6; g.strokeStyle = '#090807'; for (const f of fing) { fingPath(f); g.stroke(); }
      g.fillStyle = '#8a8c7a'; g.beginPath(); g.moveTo(0, -5.5); g.lineTo(16, -8); g.lineTo(16.5, 8); g.lineTo(3, 7.5); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,58,48,.6)'; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(3, (k - 1.5) * 2.4); g.lineTo(15, (k - 1.5) * 4.6); g.stroke(); }
      for (const f of fing) { g.strokeStyle = '#7f8170'; g.lineWidth = 3.4; fingPath(f); g.stroke(); g.strokeStyle = '#3a1414'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(...f.pts[f.pts.length - 3]); g.lineTo(...f.pts[f.pts.length - 2]); g.lineTo(...f.pts[f.pts.length - 1]); g.globalAlpha *= 0.6; g.stroke(); g.globalAlpha /= 0.6;
        g.fillStyle = '#8f917e'; for (let i = 1; i < f.pts.length - 1; i++) { U.circle(g, f.pts[i][0], f.pts[i][1], 2); g.fill(); }
        const tp = f.pts[f.pts.length - 1], ca = f.a, cl = 11; g.fillStyle = '#060505'; g.beginPath(); g.moveTo(tp[0] - Math.sin(ca) * 2.6, tp[1] + Math.cos(ca) * 2.6); g.quadraticCurveTo(tp[0] + Math.cos(ca) * cl * 0.8 + Math.sin(ca) * 1.5, tp[1] + Math.sin(ca) * cl * 0.8 - Math.cos(ca) * 1.5, tp[0] + Math.cos(ca + 0.6) * cl, tp[1] + Math.sin(ca + 0.6) * cl); g.lineTo(tp[0] + Math.sin(ca) * 2.6, tp[1] - Math.cos(ca) * 2.6); g.fill();
        g.strokeStyle = 'rgba(190,180,170,.6)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(tp[0] + Math.cos(ca) * 2, tp[1] + Math.sin(ca) * 2 - 0.8); g.lineTo(tp[0] + Math.cos(ca + 0.3) * cl * 0.7, tp[1] + Math.sin(ca + 0.3) * cl * 0.7 - 0.8); g.stroke(); }
      g.fillStyle = '#95978a'; for (let k = 0; k < 4; k++) { U.circle(g, 16, (k - 1.5) * 4.6, 2.2); g.fill(); } });
    g.restore(); }
  function drawCrawler(g, x, y, a, ph, al) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.strokeStyle = '#a9a29a'; g.lineWidth = 3.2; g.lineCap = g.lineJoin = 'round';
    for (const [bx, sd, p] of [[10, -1, 0], [10, 1, Math.PI], [-12, -1, Math.PI], [-12, 1, 0]]) { const s = Math.sin(ph + p) * 7; g.beginPath(); g.moveTo(bx, sd * 4); g.lineTo(bx + 6 + s, sd * 22); g.lineTo(bx + 16 + s * 1.4, sd * 26); g.stroke(); }
    g.fillStyle = '#9c958d'; U.ellipse(g, -2, 0, 20, 7); g.fill(); g.fillStyle = '#b3aca3'; U.circle(g, 22, 0, 7.5); g.fill(); g.strokeStyle = '#0a0a0a'; g.lineWidth = 1.8; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(20, i * 1.6); g.quadraticCurveTo(10, i * 2.6, 2, i * 3 + Math.sin(E.time * 9 + i) * 2); g.stroke(); } g.restore(); }
  function drawDoll(g, d, a) { g.save(); g.translate(d.x, d.y - 25); g.globalAlpha = a; g.fillStyle = '#6b1f2a'; g.beginPath(); g.moveTo(-14, 18); g.lineTo(0, -4); g.lineTo(14, 18); g.closePath(); g.fill(); g.fillStyle = '#e8e0d4'; g.fillRect(-11, 16, 5, 9); g.fillRect(6, 16, 5, 9);
    g.save(); g.translate(0, -10); g.rotate(d.head * 0.15); g.fillStyle = '#efe7da'; U.circle(g, 0, 0, 10); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(0, -2, 11, Math.PI, 0); g.fill();
    const lx = Math.cos(d.head) * 2.5, ly = Math.sin(d.head) * 2.5; g.fillStyle = '#111'; U.circle(g, -3.5 + lx, 1 + ly, 2); g.fill(); U.circle(g, 3.5 + lx, 1 + ly, 2); g.fill(); g.strokeStyle = 'rgba(60,20,20,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(3, -4); g.lineTo(6, 2); g.lineTo(4, 7); g.stroke(); g.fillStyle = '#8b1e2a'; g.fillRect(-2, 5, 4, 1.4); g.restore(); g.restore(); }
  function drawWendigo(g, w, a, lit) { const ph = w.ph; g.save(); g.translate(w.x, w.y); g.scale(w.dir, 1); const sw = Math.sin(ph * 0.9) * 2, breathe = Math.sin(ph * 1.6) * 1.5;
    g.globalAlpha = a * 0.92; g.fillStyle = g.strokeStyle = '#060508'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(-6, -70); g.lineTo(-9, -36); g.lineTo(-7, 0); g.moveTo(6, -70); g.lineTo(10, -36); g.lineTo(8, 0); g.stroke();
    g.beginPath(); g.moveTo(-14, -150); g.quadraticCurveTo(-18, -110, -9, -68); g.lineTo(9, -68); g.quadraticCurveTo(18, -110, 14, -150); g.quadraticCurveTo(0, -160 + breathe, -14, -150); g.fill();
    g.lineWidth = 4; g.beginPath(); g.moveTo(-13, -146); g.quadraticCurveTo(-30 + sw, -100, -26 + sw, -42); g.moveTo(13, -146); g.quadraticCurveTo(30 - sw, -100, 28 - sw, -40); g.stroke();
    g.lineWidth = 1.6; for (const [bx, sd] of [[-26 + sw, -1], [28 - sw, 1]]) for (let f = 0; f < 4; f++) { g.beginPath(); g.moveTo(bx, -42); g.lineTo(bx + (f - 1.5) * 3 * sd, -24); g.stroke(); }
    g.globalAlpha = a * (0.3 + lit * 0.7); g.strokeStyle = '#cfc3ad'; g.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const y = -138 + i * 11 + breathe * 0.3; g.beginPath(); g.moveTo(-1, y); g.quadraticCurveTo(-11, y + 2, -13, y + 7); g.moveTo(1, y); g.quadraticCurveTo(11, y + 2, 13, y + 7); g.stroke(); }
    g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -146); g.lineTo(0, -72); g.stroke();
    g.translate(0, -160); g.rotate(0.12 + Math.sin(ph * 0.5) * 0.06); g.strokeStyle = '#d9cfbb'; g.lineWidth = 3.2;
    const antler = (sd) => { g.beginPath(); g.moveTo(sd * 6, -10); g.quadraticCurveTo(sd * 20, -30, sd * 18, -58); g.moveTo(sd * 15, -26); g.lineTo(sd * 30, -38); g.lineTo(sd * 36, -54); g.moveTo(sd * 19, -42); g.lineTo(sd * 8, -56); g.moveTo(sd * 30, -38); g.lineTo(sd * 44, -40); g.moveTo(sd * 18, -58); g.lineTo(sd * 26, -70); g.moveTo(sd * 18, -58); g.lineTo(sd * 10, -72); g.stroke(); }; antler(-1); antler(1);
    g.fillStyle = '#e6dcc6'; g.beginPath(); g.moveTo(-10, -12); g.quadraticCurveTo(-12, 2, -6, 12); g.lineTo(-3, 26); g.lineTo(3, 26); g.lineTo(6, 12); g.quadraticCurveTo(12, 2, 10, -12); g.quadraticCurveTo(0, -18, -10, -12); g.fill();
    g.fillStyle = '#0a0806'; U.ellipse(g, -5, -2, 3.4, 4.2, 0.3); g.fill(); U.ellipse(g, 5, -2, 3.4, 4.2, -0.3); g.fill(); g.fillRect(-1.5, 16, 3, 5); g.strokeStyle = 'rgba(60,40,30,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-2, -12); g.lineTo(1, -4); g.lineTo(-1, 4); g.stroke(); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const ex = w.x + w.dir * 0.5, ey = w.y - 162; U.glow(g, ex, ey, 14, 'rgba(255,250,230,A)', 0.5); g.fillStyle = '#fffbe6'; U.circle(g, ex - 5 * w.dir, ey, 1.1); g.fill(); U.circle(g, ex + 5 * w.dir, ey, 1.1); g.fill(); g.restore(); }
  function drawRat(g, x, y, a, ph) { g.save(); g.translate(x, y); g.rotate(a); g.scale(0.8, 0.8); g.lineCap = 'round'; g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 0, 3, 15, 6); g.fill();
    g.strokeStyle = '#6a5348'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-11, 0); g.bezierCurveTo(-18, Math.sin(ph * 12) * 6, -25, -Math.sin(ph * 12) * 6, -33, Math.sin(ph * 9) * 4); g.stroke();
    g.fillStyle = '#241f1b'; const st = Math.sin(ph * 14) * 3; for (const [px, py] of [[7 + st, -5.5], [7 - st, 5.5], [-7 - st, -6], [-7 + st, 6]]) { U.ellipse(g, px, py, 2.6, 1.8); g.fill(); }
    g.fillStyle = '#352d27'; U.ellipse(g, -2, 0, 12, 6.5); g.fill(); g.beginPath(); g.moveTo(5, -5); g.quadraticCurveTo(14, -3.5, 19, 0); g.quadraticCurveTo(14, 3.5, 5, 5); g.fill();
    g.fillStyle = '#4a4038'; U.ellipse(g, -3, -1.8, 8, 2.2); g.fill(); g.fillStyle = '#5a4a44'; U.ellipse(g, 7, -4.8, 2.8, 2.2); g.fill(); U.ellipse(g, 7, 4.8, 2.8, 2.2); g.fill(); g.fillStyle = '#c9a09a'; U.circle(g, 19, 0, 1.2); g.fill(); g.restore(); }
  function drawWormBurst(g, x, y, b, al) { const k = b < 0.35 ? U.outBack(b / 0.35) : b < 2.6 ? 1 : Math.max(0, 1 - (b - 2.6) / 0.8), Rr = 46 * k; if (Rr <= 1) return; g.save(); g.globalAlpha = al; g.translate(x, y);
    for (let i = 0; i < 14; i++) { const ang = i / 14 * TAU + i, d = Rr * (1.1 + ((b * 3 + i * 0.37) % 1) * 1.4); g.fillStyle = '#4a3a26'; U.circle(g, Math.cos(ang) * d, Math.sin(ang) * d - b * 10, 3 + (i % 3)); g.fill(); }
    g.fillStyle = '#2a1f16'; U.circle(g, 0, 0, Rr * 1.25); g.fill(); g.fillStyle = '#c9b8a2'; U.circle(g, 0, 0, Rr); g.fill(); g.strokeStyle = 'rgba(120,96,80,.6)'; g.lineWidth = 2; for (let rr = Rr * 0.9; rr > Rr * 0.6; rr -= 6) { U.circle(g, 0, 0, rr); g.stroke(); }
    g.fillStyle = '#3a0a10'; U.circle(g, 0, 0, Rr * 0.62); g.fill(); g.fillStyle = '#080204'; U.circle(g, 0, 0, Rr * 0.42); g.fill(); const n = 22, chew = Math.sin(E.time * 14) * 0.08; g.fillStyle = '#f2ead6';
    for (let i = 0; i < n; i++) { const ang = i / n * TAU + chew, r0 = Rr * 0.62, r1 = Rr * (0.3 + (i % 2) * 0.06); g.beginPath(); g.moveTo(Math.cos(ang - 0.11) * r0, Math.sin(ang - 0.11) * r0); g.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1); g.lineTo(Math.cos(ang + 0.11) * r0, Math.sin(ang + 0.11) * r0); g.fill(); } g.restore(); }
  function drawJaws(g, jt) { const l = { x: lay.lant.x, y: lay.lant.y - 12, r: 100 }, rise = U.smooth(U.clamp(jt / 1.2, 0, 1)), bite = jt > 2.2 && jt < 2.6 ? Math.sin((jt - 2.2) / 0.4 * Math.PI) : 0, sink = U.clamp((jt - 3.4) / 1.2, 0, 1), k = rise * (1 - sink); if (k <= 0.01) return;
    const n = 34, Rr = l.r * (0.98 - bite * 0.22), L2 = 26 + 10 * k; g.save(); g.globalAlpha = k; g.strokeStyle = '#2a0508'; g.lineWidth = 22; U.circle(g, l.x, l.y, Rr + 12); g.stroke(); g.strokeStyle = '#5a1018'; g.lineWidth = 8; U.circle(g, l.x, l.y, Rr + 4); g.stroke(); g.strokeStyle = 'rgba(200,90,100,.35)'; g.lineWidth = 1.5; U.circle(g, l.x, l.y, Rr + 7); g.stroke();
    for (let i = 0; i < n; i++) { const ang = i / n * TAU + (i % 2) * 0.05, h = L2 * (0.65 + ((i * 7) % 5) / 10) * k, w = (TAU * Rr / n) * 0.46, cx = l.x + Math.cos(ang) * Rr, cy = l.y + Math.sin(ang) * Rr, nx = -Math.cos(ang), ny = -Math.sin(ang);
      g.fillStyle = '#efe6cf'; g.beginPath(); g.moveTo(cx - ny * w, cy + nx * w); g.quadraticCurveTo(cx + nx * h * 0.6 - ny * w * 0.4, cy + ny * h * 0.6 + nx * w * 0.4, cx + nx * h, cy + ny * h); g.quadraticCurveTo(cx + nx * h * 0.6 + ny * w * 0.4, cy + ny * h * 0.6 - nx * w * 0.4, cx + ny * w, cy - nx * w); g.fill();
      g.fillStyle = 'rgba(120,90,60,.35)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + nx * h, cy + ny * h); g.lineTo(cx + ny * w, cy - nx * w); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - ny * w * 0.5 + nx * 3, cy + nx * w * 0.5 + ny * 3); g.lineTo(cx + nx * h * 0.7, cy + ny * h * 0.7); g.stroke(); } g.restore(); }
  function drawLantern(g, x, y) { const T = E.time; g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.5)'; U.ellipse(g, 4, 2, 17, 5); g.fill(); const fl = 0.85 + 0.15 * Math.sin(T * 13) + 0.05 * Math.sin(T * 31);
    g.fillStyle = `rgba(255,196,110,${0.6 * fl})`; g.fillRect(-7, -29, 14, 25); g.fillStyle = '#fff1b8'; U.ellipse(g, 0, -14, 2.6 * fl, 5.5 * fl); g.fill(); g.fillStyle = '#ffb347'; U.ellipse(g, 0, -11, 1.6, 2.6); g.fill();
    g.fillStyle = '#2a241c'; g.fillRect(-10, -5, 20, 5); g.beginPath(); g.moveTo(-10, -29); g.lineTo(10, -29); g.lineTo(6, -37); g.lineTo(-6, -37); g.fill(); g.strokeStyle = '#2a241c'; g.lineWidth = 1.8; for (const xx of [-8, 8]) { g.beginPath(); g.moveTo(xx, -30); g.lineTo(xx, -4); g.stroke(); } g.beginPath(); g.arc(0, -41, 6, Math.PI, 0); g.stroke();
    g.strokeStyle = 'rgba(255,230,180,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -27); g.lineTo(-5, -8); g.stroke(); g.restore(); }
  function drawGhoul(g, q, L) { const [hx0, hy, tw0] = q.gh, tw = tw0 / 2, lit = lightAt(L, hx0, hy), peek = U.clamp(Math.sin(E.time * 0.6 + q.ph) * 1.5 + 0.3, 0, 1) * (1 - U.clamp(lit * 3, 0, 1)); if (peek < 0.03) return; const edge = hx0 + q.sd * tw, hx = edge + q.sd * (peek * 8 - 1);
    g.save(); g.globalAlpha = 0.8; g.beginPath(); g.rect(q.sd > 0 ? edge : edge - 60, hy - 30, 60, 60); g.clip();
    g.fillStyle = '#8f8878'; U.ellipse(g, hx, hy, 7, 8.5); g.fill(); g.fillStyle = '#736c5e'; U.ellipse(g, hx + q.sd * 5.5, hy - 3, 2.6, 5, q.sd * 0.5); g.fill(); g.fillStyle = '#050404'; U.ellipse(g, hx - q.sd * 1.5, hy + 4.5, 2.6, 1.3); g.fill(); g.fillStyle = '#e9e2cf'; g.fillRect(hx - q.sd * 1.5 - 1.8, hy + 3.6, 1, 1.2); g.fillRect(hx - q.sd * 1.5 + 0.8, hy + 3.6, 1, 1.2); g.restore();
    g.save(); g.globalAlpha = 0.8; g.strokeStyle = '#8f8878'; g.lineWidth = 1.8; g.lineCap = 'round'; for (let f = 0; f < 3; f++) { const fy = hy + 11 + f * 4; g.beginPath(); g.moveTo(edge + q.sd * 4, fy); g.quadraticCurveTo(edge, fy + 1, edge - q.sd * 4, fy + 2); g.stroke(); } g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = peek; U.glow(g, hx - q.sd * 2, hy - 1, 10, 'rgba(190,255,160,A)', 0.6); g.fillStyle = '#d8ffb0'; U.circle(g, hx - q.sd * 3.8, hy - 1.5, 1.3); g.fill(); U.circle(g, hx - q.sd * 0.4, hy - 1.5, 1.3); g.fill(); g.restore(); }
  function drawCrow(g, c, L) { if (lightAt(L, c.x, c.y) > 0.25) return; const hd = Math.sin(E.time * 0.7 + c.ph) * 0.6; g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.fillStyle = '#060607';
    g.beginPath(); g.moveTo(-12, -2.5); g.lineTo(-21, -4); g.lineTo(-22, 0); g.lineTo(-21, 4); g.lineTo(-12, 2.5); g.closePath(); g.fill(); U.ellipse(g, -2, 0, 11, 5.6); g.fill();
    g.strokeStyle = 'rgba(150,160,185,.32)'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(-2, 0, 11, 5.6, 0, 3.5, 5.7); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(5, 0); g.stroke();
    g.translate(8, 0); g.rotate(hd); g.fillStyle = '#060607'; U.circle(g, 0, 0, 3.8); g.fill(); g.beginPath(); g.moveTo(3, -1.3); g.lineTo(8.5, 0); g.lineTo(3, 1.3); g.fill();
    g.globalCompositeOperation = 'lighter'; U.glow(g, 1, 0, 6, 'rgba(255,40,30,A)', 0.5); g.fillStyle = '#ff3a2a'; U.circle(g, 1.2, -2.1, 0.8); g.fill(); U.circle(g, 1.2, 2.1, 0.8); g.fill(); g.restore(); }
  function drawCampFire(g, L) { const c = lay.camp, T = E.time; if (!c) return; const fl = c.fire, j = Math.sin(T * 17) * 1.4 + Math.sin(T * 29) * 0.8;
    g.fillStyle = `rgba(255,90,20,${0.45 + fl * 0.5})`; U.ellipse(g, c.x, c.y + 1, 7 + fl * 6 + j, 3.5 + fl * 2.5); g.fill(); // embers, then upright flame tongues licking the teepee
    for (const [ox, h0, w, col, ph] of [[-5, 20, 6, '#e8401a', 0], [5, 17, 5.5, '#e8401a', 2.1], [0, 27, 7.5, '#ff6a1e', 4.2], [-1, 17, 5, '#ffb02e', 1.3], [0, 9, 3, '#fff2a8', 3.4]]) { const h = h0 * fl * (0.82 + 0.13 * Math.sin(T * 13 + ph) + 0.07 * Math.sin(T * 31 + ph * 2)), sw = Math.sin(T * 7 + ph) * 3 * fl, ww = w * (0.5 + fl * 0.5); if (h < 1.5) continue;
      g.fillStyle = col; g.beginPath(); g.moveTo(c.x + ox - ww, c.y + 2); g.quadraticCurveTo(c.x + ox - ww * 1.1, c.y + 2 - h * 0.55, c.x + ox + sw, c.y + 2 - h); g.quadraticCurveTo(c.x + ox + ww * 1.1, c.y + 2 - h * 0.55, c.x + ox + ww, c.y + 2); g.closePath(); g.fill(); }
    if (fl > 0.2) { g.fillStyle = '#ffc46a'; for (let i = 0; i < 6; i++) { const p = (T * 0.7 + i / 6) % 1; g.globalAlpha = (1 - p) * fl; g.fillRect(c.x + Math.sin(i * 7.3 + T * 2) * 9 * p - 0.8, c.y - 14 - p * 46, 1.6, 1.6); } g.globalAlpha = 1; }
    if (fl < 0.6) eyes(g, c.x - 52, c.y - 40, 2.2, 5.5, '#ffd21f', U.clamp((0.6 - fl) * 3, 0, 1) * (1 - lightAt(L.filter((l) => l.mouse), c.x - 52, c.y - 40)), (T % 5.3) < 0.15, [0, 0]); // something in the tent
    for (const s of S.smoke) { g.fillStyle = `rgba(120,115,110,${0.18 * (1 - s.t / 4)})`; U.circle(g, s.x, s.y, s.r); g.fill(); }
    if (c.low > 0 && c.fire < 0.5) { const a = Math.min(1, (0.5 - c.fire) * 3) * Math.max(0, 1 - lightAt(L.filter((l) => l.mouse), c.x, c.y + 34) * 2); // the guest at the dying fire
      if (a > 0.02) { g.save(); g.globalAlpha = a * 0.9; g.fillStyle = '#030304'; U.ellipse(g, c.x - 4, c.y + 30, 15, 11); g.fill(); U.circle(g, c.x - 4, c.y + 16, 9); g.fill(); g.restore(); stalkerEyes(g, c.x - 4, c.y + 126, a); } } }

  // =========================================================================================== draw
  function draw(g) {
    const t = E.time, L = lights(), m = E.mouse, W = E.w, H = E.h, torch = m.power > 0.3, rainK = stormRain(), fl = Math.min(1, flash * 1.3) * 0.85;
    g.drawImage(lay.floor, 0, 0, W, H);
    // on the ground, darkest: worm mounds, the rat swarm, spiders
    if (S.worm) for (const p of S.worm.trail) { const k = Math.max(0, 1 - p.t / 7); if (k <= 0) continue; g.fillStyle = `rgba(20,14,8,${0.55 * k})`; U.ellipse(g, p.x + 2, p.y + 3, 13 * p.s, 9 * p.s); g.fill(); g.fillStyle = `rgba(96,72,46,${0.9 * k})`; U.ellipse(g, p.x, p.y, 12 * p.s, 8 * p.s); g.fill(); g.fillStyle = `rgba(140,110,76,${0.6 * k})`; U.ellipse(g, p.x - 3, p.y - 3, 5 * p.s, 3 * p.s); g.fill(); }
    const ratPos = (r) => { const R = S.rats, u = (R.t - r.lag) * 150 * r.sp; if (u < 0 || u > R.p.len) return null; const p = R.p.at(u), o = r.off + Math.sin(R.t * 3 + r.ph) * 10; return { x: p.x - Math.sin(p.a) * o, y: p.y + Math.cos(p.a) * o, a: p.a }; };
    if (S.rats) for (const r of S.rats.list) { const p = ratPos(r); if (p) drawRat(g, p.x, p.y, p.a + Math.sin(S.rats.t * 30 + r.ph) * 0.15, S.rats.t + r.ph); }
    for (const s of S.spiders) { const p = s.p.at(s.s); drawSpider(g, p.x, p.y, p.a + (s.dir < 0 ? Math.PI : 0), s.ph); }
    // standing things (bushes, tent, trees), tentacles and stalkers
    g.drawImage(lay.objs, 0, 0, W, H);
    // darkness: heavy on the floor, lighter over bushes, lightest on the moonlit tree tops
    // the static part of the darkness (black, thinned over bushes and moonlit tree tops) is built once and only rebuilt
    // when the rain changes how much moonlight gets through; each frame copies it and cuts the lights out of the copy
    const mg = lay.mg, mw = lay.mask.width, mh = lay.mask.height, rk = Math.round(rainK * 20) / 20;
    if (!lay.maskBase || lay.maskBase.rk !== rk) { const b = lay.maskBase && lay.maskBase.width === mw && lay.maskBase.height === mh ? lay.maskBase : document.createElement('canvas'); b.width = mw; b.height = mh; const bg = b.getContext('2d');
      bg.fillStyle = 'rgba(0,0,0,0.995)'; bg.fillRect(0, 0, mw, mh); bg.globalCompositeOperation = 'destination-out'; bg.globalAlpha = 0.08; bg.drawImage(lay.objs, 0, 0, mw, mh); bg.globalAlpha = 0.22 * (1 - rk * 0.3); bg.drawImage(lay.treeMask, 0, 0, mw, mh); b.rk = rk; lay.maskBase = b; }
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalAlpha = 1; mg.globalCompositeOperation = 'copy'; mg.drawImage(lay.maskBase, 0, 0); mg.globalCompositeOperation = 'destination-out';
    mg.setTransform(0.5, 0, 0, 0.5, 0, 0); for (const l of L) mg.drawImage(sprite('light'), l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    g.globalAlpha = 1 - fl; g.drawImage(lay.mask, 0, 0, W, H); g.globalAlpha = 1;
    g.save(); g.globalAlpha = 0.2; for (const te of S.tents) drawTent(g, te); g.restore();
    for (const s of S.stalkers) drawStalker(g, s, 0.5 + lightAt(L, s.x, s.y - 60) * 0.5);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const l of L) { if (l.mouse) { g.globalAlpha = 0.1 * m.power; U.glow(g, l.x, l.y, l.r * 0.9, 'rgba(235,240,255,A)', 1); } else if (l.ic) { g.globalAlpha = 0.17; U.glow(g, l.x, l.y, l.r * 0.85, 'rgba(150,190,255,A)', 0.8); } else if (l.fire) { g.globalAlpha = 0.32; U.glow(g, l.x, l.y, l.r * 0.9, 'rgba(255,130,40,A)', 0.9); } else if (l.lant) { g.globalAlpha = 0.32; U.glow(g, l.x, l.y, l.r * 0.85, 'rgba(255,190,90,A)', 0.9); } else if (l.wisp) { g.globalAlpha = 0.3; U.glow(g, l.x, l.y, l.r, 'rgba(120,255,210,A)', 0.9); } } g.restore();
    // fog and falling leaves
    g.save(); g.globalAlpha = 0.08; const fx = (t * 12) % 600, fy = (t * 4) % 600; for (let x = -600 + fx; x < W; x += 600) for (let y = -600 + fy; y < H; y += 600) g.drawImage(sprite('fog'), x, y, 600, 600); g.restore();
    for (const lf of S.leaves) { g.save(); g.translate(lf.x, lf.y); g.rotate(lf.a); g.fillStyle = lf.c; g.globalAlpha = 0.25 + lightAt(L, lf.x, lf.y) * 0.75; U.ellipse(g, 0, 0, 5, 2.4 * Math.abs(Math.cos(lf.a * 2))); g.fill(); g.restore(); }
    // eyes in the dark
    const look = (x, y) => { if (!torch) return [0, 0]; const d = Math.hypot(m.x - x, m.y - y) || 1; return [(m.x - x) / d, (m.y - y) / d]; };
    for (const c of S.lurk) if (!c.hide) eyes(g, c.p.x, c.p.y + Math.sin(t * 0.9 + c.ph) * 3, c.es * (c.big ? 1.9 : 1), 6.5 * (c.big ? 1.9 : 1), c.eye, c.fade * Math.max(0, 1 - lightAt(L, c.p.x, c.p.y) * 1.6), c.blink > 0, look(c.p.x, c.p.y));
    for (const b of lay.bushes) if (b.has) eyes(g, b.x + (b.v % 3 - 1) * 6, b.y - b.s * 0.05, 2.6, 6.2, b.eye, Math.max(0, 1 - lightAt(L, b.x, b.y) * 1.6) * 0.9, (t + b.ph) % (4 + b.ph % 3) < 0.18, look(b.x, b.y));
    for (const tr of lay.trees) if (tr.hole) { const [hx, hy, hw] = tr.hole; eyes(g, hx, hy, Math.min(2.2, hw * 0.08), Math.min(4, hw * 0.13), '#ffd21f', Math.max(0, 1 - lightAt(L, hx, hy) * 1.6) * win(t % 13, 1, 11, 1), false, look(hx, hy)); }
    for (const s of S.stalkers) stalkerEyes(g, s.x, s.y, Math.max(0.1, 1 - lightAt(L, s.x, s.y - 60) * 1.2) * s.fade);
    for (const s of S.spiders) { const p = s.p.at(s.s); spiderEyes(g, p.x, p.y, p.a + (s.dir < 0 ? Math.PI : 0), Math.max(0, 1 - lightAt(L, p.x, p.y) * 1.5)); }
    if (S.rats) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,60,40,.7)'; for (const r of S.rats.list) { const p = ratPos(r); if (!p || Math.sin(t * 7 + r.ph) < -0.3) continue; const x = p.x + Math.cos(p.a) * 12, y = p.y + Math.sin(p.a) * 12; g.fillRect(x - Math.sin(p.a) * 2.5 - 0.8, y + Math.cos(p.a) * 2.5 - 0.8, 1.6, 1.6); g.fillRect(x + Math.sin(p.a) * 2.5 - 0.8, y - Math.cos(p.a) * 2.5 - 0.8, 1.6, 1.6); } g.restore(); }
    // the residents
    const gh = S.ghost; if (gh.active) drawGhost(g, gh.x, gh.y, gh.fade);
    if (S.prints) for (const s of S.prints.steps) { const fade = S.prints.done ? Math.max(0, 1 - (S.prints.done - 1) / 8) : 1, a = (0.22 + lightAt(L, s.x, s.y) * 0.5) * Math.min(1, s.t * 3) * fade; g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.fillStyle = `rgba(120,20,20,${a})`; U.ellipse(g, 3, 0, 8, 4.2); g.fill(); U.ellipse(g, -8, 0, 4, 3.4); g.fill(); for (let k = -2; k <= 2; k++) { U.circle(g, 12, k * 2.2, 1.3); g.fill(); } g.restore(); }
    for (const h of S.hands) drawHand(g, h);
    if (S.crawler) { const c = S.crawler, p = c.p.at(c.s); drawCrawler(g, p.x, p.y, p.a, c.ph, Math.max(0.25, 0.65 - lightAt(L, p.x, p.y) * 0.5)); }
    if (S.doll) drawDoll(g, S.doll, 0.35 + lightAt(L, S.doll.x, S.doll.y - 25) * 0.65);
    if (S.wen) drawWendigo(g, S.wen, S.wen.fade, lightAt(L, S.wen.x, S.wen.y - 90));
    if (S.worm && S.worm.state === 'burst') drawWormBurst(g, S.worm.x, S.worm.y, S.worm.bt, 0.35 + lightAt(L, S.worm.x, S.worm.y) * 0.65);
    if (lay.lant) { drawLantern(g, lay.lant.x, lay.lant.y); if (S.jaws) drawJaws(g, S.jaws.t); }
    for (const q of lay.ghoulSpots) drawGhoul(g, q, L);
    if (lay.road) for (let i = 0; i < 3; i++) { const p = wispPos(i); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, p.x, p.y, 16, 'rgba(120,255,210,A)', 0.7); g.fillStyle = '#e6fff6'; U.circle(g, p.x, p.y, 2.2); g.fill(); g.restore(); }
    g.save(); g.font = 'italic 600 20px Georgia, serif'; g.textAlign = 'center'; for (const w of S.whispers) { const a = Math.min(1, w.t / 1.5, (6 - w.t) / 1.5) * 0.3; g.fillStyle = `rgba(190,30,30,${a})`; g.fillText(w.text, w.x + Math.sin(w.t * 3) * 1.5, w.y); }
    if (S.iconNote) { const a = Math.min(1, S.iconNote.t, 7 - S.iconNote.t) * 0.45; g.font = 'italic 600 15px Georgia, serif'; g.fillStyle = `rgba(200,40,40,${a})`; g.fillText(S.iconNote.text, S.iconNote.x, S.iconNote.y); } g.restore();
    drawCampFire(g, L);
    for (const c of lay.crows) drawCrow(g, c, L);
    // overhead branches, rain, lightning
    g.save(); g.globalAlpha = 0.88; g.drawImage(lay.canopy, -40 + Math.sin(t * 0.35) * 8, -40 + Math.cos(t * 0.27) * 6, W + 80, H + 80); g.restore();
    if (rainK > 0.01) { g.save(); g.fillStyle = `rgba(0,0,10,${0.25 * rainK})`; g.fillRect(0, 0, W, H); g.strokeStyle = `rgba(170,185,210,${0.32 * rainK})`; g.lineWidth = 1.1; g.beginPath(); const n = Math.round(W * H / 9000 * rainK), r = U.rng(Math.floor(t * 30)); for (let i = 0; i < n; i++) { const x = r() * (W + 100) - 50, y = r() * H, l = 10 + r() * 14; g.moveTo(x, y); g.lineTo(x - l * 0.35, y + l); } g.stroke();
      g.strokeStyle = `rgba(170,185,210,${0.25 * rainK})`; for (let i = 0; i < n / 6; i++) { const x = r() * W, y = r() * H, q = 1 + r() * 4; g.beginPath(); g.ellipse(x, y, q * 1.6, q * 0.7, 0, 0, TAU); g.stroke(); } g.restore(); }
    if (t - lastStrike < 0.28 && S.boltPts.length) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (const [w, col] of [[9, 'rgba(140,160,255,.25)'], [4, 'rgba(200,215,255,.6)'], [1.6, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); S.boltPts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } g.restore(); }
    if (S.giant) { const G = S.giant, a = Math.min(1, G.t / 1.8, (8 - G.t) / 1.8) * 0.85; eyes(g, G.x + G.ox, G.y + G.oy, 24, 44, '#ff2020', a, (G.t % 3.4) < 0.25, [G.ox / 9, G.oy / 9]); }
    if (S.grin) { const gr = S.grin, a = Math.min(1, gr.t / 1, (5 - gr.t) / 1.2) * 0.9; g.save(); g.globalAlpha = a; eyes(g, gr.x, gr.y - 42, 5, 22, '#fff6c0', 1, false, [0, 0]); g.globalAlpha = a; g.fillStyle = '#f7f3e8'; g.beginPath(); g.moveTo(gr.x - 52, gr.y - 6); g.quadraticCurveTo(gr.x, gr.y + 62, gr.x + 52, gr.y - 6); g.quadraticCurveTo(gr.x, gr.y + 22, gr.x - 52, gr.y - 6); g.fill(); g.strokeStyle = 'rgba(40,0,0,.85)'; g.lineWidth = 2; for (let i = -4; i <= 4; i++) { const x = gr.x + i * 11.5, yy = gr.y + 2 + (1 - Math.abs(i) / 4.5) * 14; g.beginPath(); g.moveTo(x, yy - 3); g.lineTo(x, yy + 12); g.stroke(); } g.restore(); }
    g.drawImage(lay.vig, 0, 0, W, H);
    if (fear > 0.05) { g.globalAlpha = fear * 0.55 * (0.55 + 0.45 * Math.sin(t * (6 + fear * 6))); g.drawImage(lay.redVig, 0, 0, W, H); g.globalAlpha = 1; }
    // the camera flash catches what was standing there: tall silhouettes, gone by the time your eyes adjust
    if (flash > 0) { for (const c of S.caught) { const a = Math.min(1, flash * 1.6) * 0.85; g.save(); g.globalAlpha = a; g.translate(c.x, c.y); g.scale(c.s, c.s); g.fillStyle = '#050407'; U.ellipse(g, 0, -118, 9, 12); g.fill(); g.beginPath(); g.moveTo(-8, -104); g.quadraticCurveTo(-14, -60, -9, 0); g.lineTo(-3, 0); g.lineTo(0, -46); g.lineTo(3, 0); g.lineTo(9, 0); g.quadraticCurveTo(14, -60, 8, -104); g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#050407'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, -98); g.quadraticCurveTo(-20 - c.arm * 6, -60, -16 - c.arm * 10, -26); g.moveTo(9, -98); g.quadraticCurveTo(20 + c.arm * 6, -60, 16 + c.arm * 10, -26); g.stroke(); g.fillStyle = `rgba(255,255,255,${a})`; U.circle(g, -3, -120, 1.4); g.fill(); U.circle(g, 3, -120, 1.4); g.fill(); g.restore(); }
      g.fillStyle = `rgba(235,240,255,${flash * 0.28})`; g.fillRect(0, 0, W, H); }
    if (m.power > 0.03) { // cursor = smartphone, torch on; click = camera flash
      const pw = U.clamp(m.power, 0, 1), f = Math.min(1, flash);
      g.save(); g.translate(m.x, m.y); g.rotate(0.28); g.globalAlpha = pw;
      g.fillStyle = '#16181f'; g.beginPath(); g.roundRect(-13, -4, 26, 50, 5); g.fill();
      g.lineWidth = 1.5; g.strokeStyle = '#4a4f60'; g.stroke();
      g.fillStyle = '#0a0b10'; g.beginPath(); g.roundRect(-9, 0, 13, 13, 3.5); g.fill(); // camera bump
      g.fillStyle = '#2b3550'; U.circle(g, -4, 5, 3.6); g.fill(); g.fillStyle = '#7f9bd6'; U.circle(g, -5, 4, 1.1); g.fill();
      g.globalCompositeOperation = 'lighter'; U.glow(g, 8, 1, 9 + f * 30, 'rgba(255,250,225,A)', 0.55 + f * 0.45);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = f > 0.05 ? '#ffffff' : '#fff6d0'; U.circle(g, 8, 1, 2.6 + f * 1.4); g.fill();
      g.restore();
    }
  }

  function click(x, y) {
    flash = 1; placeCaught(x, y, 260);
    E.say(x, y, U.pick(['...how many were there?', 'delete that photo. please.', 'did the flash make them angrier?']), 1.6);
    for (const c of S.lurk) if (U.dist(c.p.x, c.p.y, x, y) < 700) { c.fade = 0; c.hide = U.rand(2, 5); }
    for (const s of S.spiders) s.sp = 260;
  }
  return { dbg: () => ({ trees: lay.trees, bushes: lay.bushes, camp: lay.camp, lantern: lay.lant, road: !!lay.road, storm: S.storm, summon(k) { if (k === 'storm') stormT = 0; if (k === 'guest' && lay.camp) lay.camp.lowT = 0; if (k === 'jaws') jawT = 0; if (k === 'worm') wormT = 0; if (k === 'wendigo') wenT = 0; if (k === 'rats') ratT = 0; if (k === 'hands') handForce = E.time + 60; } }), update, draw, click, resize() { layKey = ''; } };
};

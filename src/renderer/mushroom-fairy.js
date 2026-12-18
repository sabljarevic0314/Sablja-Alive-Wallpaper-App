// Mushroom Forest cursor companion: a toadstool sprite (red spotted toadstool hat, petal dress, dragonfly wings, spore-bead
// wand) that flits after the cursor, leaving a short spore-dust trail; on a click she flicks her wand and flings a ribbon of
// glow down to the spot where the choir mushroom sprouts.
// Drawn in the goblins' language (soft ink outline, flat fills + one shade, top-left light). She is a small rig: each part
// (wings, hair, legs, arms, body) is baked once at 2x and posed per frame - wings beat smoothly, legs dangle and trail,
// hair streams, she leans into flight, turns round through a squash instead of flipping, and blinks.
// Figure units: origin at the hips, up is negative, facing right; K scales units to screen px.
'use strict';
const MushFairy = (() => {
  const TAU = Math.PI * 2, SS = 2, K = 0.86, BW = 120, BH = 120, OX = 60, OY = 70; // sprite box in figure units
  const INK = 'rgba(34,18,32,.85)', SKIN = '#f0d4c4', SKIN2 = '#d9b8a8', TIP = [27, -30], SHOULDER = [3, -9];
  const GLOW = 'rgba(255,214,140,A)', DUST = ['rgba(255,220,150,A)', 'rgba(255,170,210,A)'];
  let P = null;
  const st = { x: -999, y: -999, vx: 0, vy: 0, dir: 1, face: 1, lean: 0, cast: 0, hop: 0, blink: 3, trail: [], dust: [], init: false, legs: [0, 0], hair: 0 };

  function mk(fn, w = BW, h = BH, ox = OX, oy = OY) { const c = document.createElement('canvas'); c.width = w * SS; c.height = h * SS; const g = c.getContext('2d'); g.scale(SS, SS); g.translate(ox, oy); g.lineJoin = 'round'; g.lineCap = 'round'; fn(g); return c; }
  function path(g, fill, fn, lw = 1.1, ink = INK) { g.beginPath(); fn(); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } }
  function soft(g, pts) { const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; g.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i)); }
  function limb(g, c, pts, w0, w1, lw = 1) {
    const L = [], R = [], n = pts.length;
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = (w0 + (w1 - w0) * i / (n - 1)) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); });
    path(g, c, () => { g.moveTo(...L[0]); for (const p of L.slice(1).concat(R)) g.lineTo(...p); }, lw);
  }
  function lin(g, x0, y0, r, a, b) { const gr = g.createLinearGradient(x0, y0 - r, x0 + r * 0.4, y0 + r); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; }
  function face(g, x, y, r, skin, shade) { // round head, pointed ear, one visible eye
    path(g, skin, () => { g.ellipse(x, y, r, r * 1.04, 0, 0, TAU); });
    path(g, shade, () => { g.ellipse(x - r * 0.18, y + r * 0.25, r * 0.78, r * 0.7, 0, 0.2, Math.PI - 0.2); }, 0);
    path(g, skin, () => { g.moveTo(x - r * 0.55, y - r * 0.1); g.quadraticCurveTo(x - r * 1.7, y - r * 0.9, x - r * 1.9, y - r * 1.05); g.quadraticCurveTo(x - r * 1.2, y + r * 0.1, x - r * 0.45, y + r * 0.35); }, 0.9);
    g.fillStyle = '#2a1830'; g.beginPath(); g.ellipse(x + r * 0.42, y - r * 0.02, r * 0.15, r * 0.22, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * 0.46, y - r * 0.1, r * 0.06, 0, TAU); g.fill();
    g.fillStyle = 'rgba(240,120,140,.45)'; g.beginPath(); g.ellipse(x + r * 0.35, y + r * 0.38, r * 0.2, r * 0.12, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(60,30,40,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + r * 0.62, y + r * 0.5); g.quadraticCurveTo(x + r * 0.75, y + r * 0.58, x + r * 0.86, y + r * 0.46); g.stroke();
  }
  // one dragonfly wing, root at the origin, pointing along +x (posed per frame)
  function wing(g, len, wd, a) {
    path(g, `rgba(210,245,255,${a})`, () => { g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -wd, len * 0.9, -wd * 1.1, len, -wd * 0.2); g.bezierCurveTo(len * 0.9, wd * 0.6, len * 0.4, wd * 0.5, 0, 0); }, 0.9, 'rgba(235,252,255,.85)');
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -wd * 0.55, len * 0.96, -wd * 0.3); for (let k = 1; k < 6; k++) { const u = k / 6; g.moveTo(len * u, -wd * 0.55 * Math.sin(u * 3)); g.lineTo(len * u + 2, wd * 0.25); } g.stroke();
    g.fillStyle = 'rgba(255,190,230,.4)'; g.beginPath(); g.ellipse(len * 0.82, -wd * 0.35, 3, 1.6, -0.2, 0, TAU); g.fill();
  }
  const PARTS = {
    legB: (g) => limb(g, SKIN2, [[-2, 8], [-6, 17], [-11, 24]], 3.4, 2.2),
    armB: (g) => limb(g, SKIN2, [[-3, -9], [-10, -4], [-15, -6]], 3, 2.4),
    hair: (g) => { path(g, '#b88ae0', () => soft(g, [[-6, -32], [-18, -31], [-26, -24], [-20, -23], [-24, -16], [-14, -19], [-6, -18]])); path(g, 'rgba(90,50,140,.35)', () => soft(g, [[-10, -26], [-22, -24], [-19, -21], [-10, -20]]), 0); },
    dress: (g) => {
      path(g, lin(g, 0, -2, 14, '#f08a8a', '#b8405a'), () => soft(g, [[-4, -12], [5, -12], [8, -2], [13, 10], [7, 7], [3, 13], [-2, 8], [-8, 12], [-10, 5], [-7, -3]]));
      path(g, 'rgba(120,30,60,.28)', () => soft(g, [[1, -11], [6, -10], [9, -1], [13, 10], [7, 7], [4, 11], [3, 0]]), 0);
      path(g, '#7cc47a', () => soft(g, [[-6, -12], [6, -12], [7, -8], [0, -6], [-7, -8]]), 0.9); // leaf collar
    },
    legF: (g) => limb(g, SKIN, [[2, 8], [2, 17], [-2, 25]], 3.8, 2.4),
    head: (g) => {
      face(g, 0, -24, 7.5, '#f6dccb', 'rgba(200,140,130,.35)');
      g.save(); g.translate(0, -30); g.rotate(-0.22); // toadstool hat: domed cap, cream gill rim, white spots, tipped back
      path(g, '#f2e2c8', () => soft(g, [[-14, 0], [14, 0], [12, 3], [-12, 3]]), 0.9);
      g.strokeStyle = 'rgba(150,110,80,.5)'; g.lineWidth = 0.6; for (let x = -10; x <= 10; x += 2.5) { g.beginPath(); g.moveTo(x * 0.8, 0.6); g.lineTo(x, 2.6); g.stroke(); }
      path(g, lin(g, -3, -8, 12, '#ff5a50', '#b8202e'), () => { g.moveTo(-15, 0.5); g.bezierCurveTo(-14, -15, 13, -17, 15, 0.5); g.quadraticCurveTo(0, -2.5, -15, 0.5); });
      path(g, 'rgba(110,10,30,.35)', () => { g.moveTo(4, -11); g.bezierCurveTo(11, -10, 14, -5, 15, 0.5); g.quadraticCurveTo(10, -1.2, 6, -1.4); g.quadraticCurveTo(10, -6, 4, -11); }, 0);
      g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-6, -8, 4, 1.6, -0.5, 0, TAU); g.fill();
      g.fillStyle = '#fff6ea'; for (const [x, y, r] of [[-8, -4, 2.2], [-1, -10, 1.9], [6, -6, 2.4], [11, -2, 1.3], [-12, -1, 1.1]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0, 0, TAU); g.fill(); }
      g.restore();
    },
    armF: (g) => {
      limb(g, SKIN, [[3, -9], [11, -12], [17, -18]], 3.2, 2.6);
      g.strokeStyle = INK; g.lineWidth = 3.2; g.beginPath(); g.moveTo(14, -15); g.quadraticCurveTo(20, -24, 27, -30); g.stroke();
      g.strokeStyle = '#8a5a3c'; g.lineWidth = 1.8; g.stroke(); // twig wand
      path(g, SKIN, () => g.arc(17, -18, 2.4, 0, TAU), 0.9);
    },
  };
  function parts() {
    if (P && Object.values(P).every((c) => c.width)) return P; // rebuilt if the canvases were freed on a world switch
    P = {}; for (const k in PARTS) P[k] = mk(PARTS[k]);
    P.wingU = mk((g) => wing(g, 34, 7.5, 0.6), 40, 20, 2, 12); P.wingL = mk((g) => wing(g, 27, 6, 0.5), 32, 18, 2, 10);
    return P;
  }
  const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  // wand arm swing for the click: a small wind-up, a quick flick down toward the sprout, then an easy return
  function armSwing(c) { const p = 1 - c; return p < 0.18 ? -0.55 * ease(p / 0.18) : p < 0.36 ? -0.55 + 1.45 * ease((p - 0.18) / 0.18) : 0.9 * (1 - ease((p - 0.36) / 0.64)); }
  function armAngle(t) { return Math.sin(t * 1.6) * 0.09 + (st.cast > 0 ? armSwing(st.cast) : 0); }
  function rot([x, y], [px, py], a) { const c = Math.cos(a), s = Math.sin(a), dx = x - px, dy = y - py; return [px + dx * c - dy * s, py + dx * s + dy * c]; }
  function tipPos(t) { // wand tip in screen space through the arm and body pose
    const [lx, ly] = rot(TIP, SHOULDER, armAngle(t)), sx = lx * K * st.face, sy = ly * K, c = Math.cos(st.lean), s = Math.sin(st.lean);
    return { x: st.x + sx * c - sy * s, y: st.y + st.hop + sx * s + sy * c };
  }

  function update(dt, m) {
    const t = E.time;
    if (!st.init || m.power < 0.02) { st.x = m.x - 30; st.y = m.y - 40; st.vx = st.vy = 0; st.init = m.x > -500; }
    // float just up-and-behind the pointer on a critically damped spring, with a slow two-sine hover drift
    const tx = m.x - st.dir * 30, ty = m.y - 34 + Math.sin(t * 1.9) * 4 + Math.sin(t * 0.83 + 1) * 3;
    const w = 6.5, ax = (tx - st.x) * w * w - st.vx * 2 * w, ay = (ty - st.y) * w * w - st.vy * 2 * w;
    st.vx += ax * dt; st.vy += ay * dt; st.x += st.vx * dt; st.y += st.vy * dt;
    if (Math.abs(st.vx) > 90) st.dir = st.vx > 0 ? 1 : -1; else if (Math.abs(m.x - st.x) > 40) st.dir = m.x > st.x ? 1 : -1;
    st.face += (st.dir - st.face) * Math.min(1, dt * 9); // turns round through a squash, never a hard flip
    const fwd = st.vx * st.dir, kz = Math.min(1, dt * 6);
    st.lean += (Math.max(-0.12, Math.min(0.42, fwd / 700)) * st.dir - Math.max(-0.15, Math.min(0.15, st.vy / 1400)) * st.dir - st.lean) * kz;
    // legs and hair trail behind with speed and lift; a little lag gives them weight
    const trail = Math.max(0, Math.min(1, fwd / 500)), lift = Math.max(-0.3, Math.min(0.4, -st.vy / 600));
    st.legs[0] += (trail * 0.7 + lift * 0.5 - st.legs[0]) * Math.min(1, dt * 4); st.legs[1] += (trail * 0.55 + lift * 0.4 - st.legs[1]) * Math.min(1, dt * 3);
    st.hair += (trail * 0.35 - st.hair) * Math.min(1, dt * 5);
    st.cast = Math.max(0, st.cast - dt / 0.9); st.hop *= Math.exp(-dt * 5);
    if ((st.blink -= dt) < -0.13) st.blink = 2 + Math.random() * 4;
    const sp = Math.hypot(st.vx, st.vy), tp = tipPos(t);
    if (m.power > 0.3 && Math.random() < dt * (3 + sp * 0.05)) st.trail.push({ x: tp.x + U.rand(-2, 2), y: tp.y + U.rand(-2, 2), vx: U.rand(-8, 8) - st.vx * 0.06, vy: U.rand(4, 16), t: 0, life: U.rand(0.8, 1.5), c: U.pick(DUST), tw: Math.random() * TAU });
    for (let i = st.trail.length - 1; i >= 0; i--) { const p = st.trail[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.5; p.vy += 8 * dt; if (p.t > p.life) st.trail.splice(i, 1); }
    if (st.trail.length > 40) st.trail.splice(0, st.trail.length - 40);
    for (let i = st.dust.length - 1; i >= 0; i--) { const p = st.dust[i]; p.t += dt; if (p.t < 0) { const q = tipPos(t); p.x0 = p.x = q.x; p.y0 = p.y = q.y; continue; } const u = Math.min(1, p.t / p.dur), e = ease(u); p.x = p.x0 + (p.x1 - p.x0) * e + Math.sin(u * 9 + p.ph) * 6 * (1 - u); p.y = p.y0 + (p.y1 - p.y0) * e - Math.sin(u * Math.PI) * p.arc; if (p.t > p.dur + 0.25) st.dust.splice(i, 1); }
  }
  function click(x, y) { // wand flick; the dust leaves the tip at the bottom of the flick
    st.cast = 1; st.vy -= 110; if (Math.abs(x - st.x) > 20) st.dir = x > st.x ? 1 : -1;
    for (let k = 0; k < 16; k++) st.dust.push({ x0: 0, y0: 0, x1: x + U.rand(-10, 10), y1: y + U.rand(-6, 4), x: 0, y: 0, t: -0.3 - k * 0.016, dur: U.rand(0.45, 0.7), arc: U.rand(10, 40), ph: Math.random() * TAU, c: U.pick(DUST) });
  }
  function pose(g, img, px, py, a) { if (a) { g.save(); g.translate(px, py); g.rotate(a); g.translate(-px, -py); g.drawImage(img, -OX, -OY, BW, BH); g.restore(); } else g.drawImage(img, -OX, -OY, BW, BH); }
  function draw(g, m, t) {
    if (m.power < 0.05 || st.x < -500) return;
    const S = parts(), a = m.power, tp = tipPos(t);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const p of st.trail) { const k = 1 - p.t / p.life, tw = 0.65 + 0.35 * Math.sin(t * 9 + p.tw); U.glow(g, p.x, p.y, 2.5 + 3 * k, p.c, k * 0.8 * a * tw); }
    for (const p of st.dust) if (p.t > 0) { const k = p.t > p.dur ? 1 - (p.t - p.dur) / 0.25 : 1; U.glow(g, p.x, p.y, 5, p.c, k * a); }
    U.glow(g, st.x, st.y - 8, 70, GLOW, 0.2 * a); // soft light on the scene
    g.restore();
    const fl = Math.abs(st.face) < 0.15 ? 0.15 * Math.sign(st.face || 1) : st.face, fast = Math.min(1, Math.hypot(st.vx, st.vy) / 500);
    g.save(); g.globalAlpha = a; g.translate(st.x, st.y + st.hop); g.rotate(st.lean); g.scale(fl * K, K);
    // wings: a smooth beat (faster in flight), far pair a touch behind in phase and dimmer; the beat sweeps through the
    // body line so they read as a blur of motion rather than frames
    const ph = t * TAU * (7 + fast * 5), wingSet = (off, alpha, sc) => {
      for (const [img, ang, ry, rx] of [[S.wingU, -2.15, 12, 2], [S.wingL, -2.62, 10, 2]]) {
        const beat = Math.cos(ph + off), spread = ang + Math.sin(ph + off) * 0.18;
        g.save(); g.globalAlpha = a * alpha; g.translate(-4, -12); g.rotate(spread); g.scale(sc, beat * sc);
        g.drawImage(img, -rx, -ry, img.width / SS, img.height / SS); g.restore();
      }
    };
    wingSet(0.5, 0.55, 0.9);
    pose(g, S.hair, -6, -25, st.hair + Math.sin(t * 5.2) * 0.04);
    pose(g, S.legB, -2, 8, st.legs[1] + Math.sin(t * 2.1 + 0.9) * 0.12);
    pose(g, S.armB, -3, -9, Math.sin(t * 1.6 + 2) * 0.12 - st.legs[0] * 0.3);
    pose(g, S.dress, 0, 0, 0);
    pose(g, S.legF, 2, 8, st.legs[0] + Math.sin(t * 2.1) * 0.1);
    const nod = Math.sin(t * 1.3) * 0.04 - st.lean * 0.3;
    g.save(); g.translate(0, -12); g.rotate(nod); g.translate(0, 12); g.drawImage(S.head, -OX, -OY, BW, BH);
    if (st.blink < 0) { g.fillStyle = '#f6dccb'; g.beginPath(); g.ellipse(3.15, -24.2, 1.6, 2.1, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(42,24,48,.85)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(1.7, -23.6); g.quadraticCurveTo(3.15, -22.9, 4.6, -23.6); g.stroke(); }
    g.restore();
    pose(g, S.armF, SHOULDER[0], SHOULDER[1], armAngle(t));
    wingSet(0, 0.95, 1);
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; const swing = st.cast > 0 ? Math.max(0, 1 - Math.abs(1 - st.cast - 0.3) / 0.2) : 0, pulse = 0.85 + Math.sin(t * 4) * 0.12 + swing * 0.9;
    U.glow(g, tp.x, tp.y, 16 * pulse, GLOW, 0.9 * a); U.glow(g, tp.x, tp.y, 4.5, 'rgba(255,255,240,A)', a);
    g.restore();
  }
  function free() { P = null; st.trail.length = 0; st.dust.length = 0; st.init = false; }
  return { update, draw, click, free, pos: st };
})();

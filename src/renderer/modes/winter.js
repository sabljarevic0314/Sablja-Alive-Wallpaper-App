'use strict';
// WINTER NIGHT - side view. Every icon group is the snowy summit of its own mountain; your icons sit on the
// moonlit snowfield. The sky is the star: an aurora rippling over stars and a big moon. A ski gondola rides a
// cable between neighbouring peaks, penguins belly-slide down the slopes, a sleigh crosses the sky, a cosy
// village glows at the foot of the mountains. Cursor = a gust that swirls the snow, click = a snowball.
Modes.winter = function (E) {
  const TAU = U.TAU;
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
        for (let x = 0; x < 1400; x += 3) { const k = Math.sin(x * 0.005 + pass * 2) * 0.5 + Math.sin(x * 0.019 + pass) * 0.3 + 0.5, top = 80 + Math.sin(x * 0.004 + pass * 1.3) * 70 + pass * 50, len = 140 + k * 260;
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
  function build(g, icons) {
    const H = E.h;
    peaks = U.clusters(icons.filter((i) => i.grow > 0.05), 135).map((c) => ({ ...c, k: U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)) })).sort((a, b) => a.y0 - b.y0);
    for (const p of peaks) {
      const pts = outline(p); p.pts = pts; p.snowLine = p.y1 + 90;
      // rock body, lit from the moon (top-right)
      const gr = g.createLinearGradient(p.x0 - 200, 0, p.x1 + 200, 0); gr.addColorStop(0, '#1d2a4d'); gr.addColorStop(1, '#344a7c'); g.fillStyle = gr; path(g, pts); g.fill();
      // snowfield: everything above the snow line, with a ragged lower edge
      g.save(); path(g, pts); g.clip();
      const r = U.rng(p.seed + 1), sl = p.snowLine;
      g.beginPath(); g.moveTo(-10, -10); g.lineTo(E.w + 10, -10); g.lineTo(E.w + 10, sl); for (let x = E.w + 10; x > -10; x -= 24) g.lineTo(x, sl + Math.sin(x * 0.05 + p.seed) * 14 + (r() - 0.5) * 18 + (Math.abs(x - (p.x0 + p.x1) / 2) * 0.12)); g.closePath();
      const sg = g.createLinearGradient(0, p.y0 - 120, 0, sl + 40); sg.addColorStop(0, '#a9bce6'); sg.addColorStop(1, '#6f87bd'); g.fillStyle = sg; g.fill();
      // moon-side highlight & shadow side
      const hl = g.createLinearGradient(p.x0, 0, p.x1 + 120, 0); hl.addColorStop(0, 'rgba(20,30,70,.28)'); hl.addColorStop(0.55, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(255,255,255,.18)'); g.fillStyle = hl; g.fillRect(p.x0 - 400, 0, p.x1 - p.x0 + 800, H);
      // rock ridges poking through
      g.strokeStyle = 'rgba(30,45,85,.45)'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const x = U.lerp(p.x0 - 160, p.x1 + 160, r()), y = U.lerp(p.y0, sl + 120, r()); if (U.onIcon(p.icons, x, y, 16)) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 14, y + 18 + r() * 20); g.lineTo(x + 4, y + 34 + r() * 20); g.stroke(); }
      g.restore();
      // edge rim light
      g.strokeStyle = 'rgba(220,230,255,.35)'; g.lineWidth = 1.5; g.beginPath(); pts.slice(1, -1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      // pine forest along the lower slopes (below the snow line, off the icons)
      for (let i = 0; i < 26; i++) { const f = r(), side = r() < 0.5 ? 0 : 1, seg = side ? pts.slice(pts.length / 2 | 0) : pts.slice(0, (pts.length / 2 | 0) + 1), a = seg[(f * (seg.length - 1)) | 0], b = seg[Math.min(seg.length - 1, ((f * (seg.length - 1)) | 0) + 1)], x = U.lerp(a[0], b[0], r()), y = U.lerp(a[1], b[1], 0.5) + 6 + r() * 60;
        if (y < sl || y > H - 6 || U.onIcon(icons, x, y - 14, 10)) continue; const s = 0.6 + r() * 0.7; g.fillStyle = '#122242'; g.beginPath(); g.moveTo(x, y - 34 * s); g.lineTo(x - 11 * s, y); g.lineTo(x + 11 * s, y); g.fill(); g.fillStyle = 'rgba(200,215,245,.55)'; g.beginPath(); g.moveTo(x, y - 34 * s); g.lineTo(x - 4 * s, y - 22 * s); g.lineTo(x + 4 * s, y - 22 * s); g.fill(); }
      p.peak = pts[7];
    }
    // gondola cables between neighbouring summits
    cables = []; for (let i = 0; i < peaks.length; i++) { let best = null, bd = 1e9; for (let j = 0; j < peaks.length; j++) { if (i === j) continue; const d = Math.hypot(peaks[i].peak[0] - peaks[j].peak[0], peaks[i].peak[1] - peaks[j].peak[1]); if (d < bd) { bd = d; best = j; } } if (best != null && i < best && bd < E.w * 0.7) cables.push({ a: peaks[i].peak, b: peaks[best].peak, u: Math.random(), dir: 1 }); else if (best != null && best < i && !cables.some((c) => c.a === peaks[best].peak && c.b === peaks[i].peak) && bd < E.w * 0.7) cables.push({ a: peaks[best].peak, b: peaks[i].peak, u: Math.random(), dir: 1 }); }
    // village at the foot: cabins in the gaps along the bottom
    village = []; const vr = U.rng(5); for (let x = 30; x < E.w - 30; x += 50 + vr() * 90) { const y = H - 8 - vr() * 26; if (U.onIcon(icons, x, y - 20, 20)) continue; village.push({ x, y, w: 26 + vr() * 18, h: 18 + vr() * 12, roof: ['#7d2a25', '#2f4f7a', '#4a3a6a', '#3d5d36'][(vr() * 4) | 0], chim: vr() < 0.6 }); }
    for (const v of village) { g.fillStyle = '#3b2a22'; g.fillRect(v.x - v.w / 2, v.y - v.h, v.w, v.h); g.fillStyle = v.roof; g.beginPath(); g.moveTo(v.x - v.w / 2 - 5, v.y - v.h); g.lineTo(v.x, v.y - v.h - 16); g.lineTo(v.x + v.w / 2 + 5, v.y - v.h); g.fill(); g.fillStyle = '#e8f0ff'; g.beginPath(); g.moveTo(v.x - v.w / 2 - 5, v.y - v.h); g.lineTo(v.x, v.y - v.h - 16); g.lineTo(v.x + v.w / 2 + 5, v.y - v.h); g.lineTo(v.x + v.w / 2 + 1, v.y - v.h + 3); g.lineTo(v.x, v.y - v.h - 11); g.lineTo(v.x - v.w / 2 - 1, v.y - v.h + 3); g.fill();
      if (v.chim) { g.fillStyle = '#5a4a44'; g.fillRect(v.x + v.w * 0.2, v.y - v.h - 16, 5, 10); } g.fillStyle = '#ffc56b'; g.fillRect(v.x - v.w * 0.3, v.y - v.h * 0.7, 5, 5); g.fillRect(v.x + v.w * 0.1, v.y - v.h * 0.7, 5, 5); }
    g.fillStyle = '#c7d4ef'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= E.w; x += 30) g.lineTo(x, H - 6 - Math.sin(x * 0.02) * 3); g.lineTo(E.w, H); g.fill();
  }
  const terrain = U.terrain(E, build);

  // a slope path from a summit down one side of its mountain
  function slopePath(p, side) { const pts = p.pts, n = pts.length, mid = 7; return side < 0 ? pts.slice(0, mid + 1).reverse() : pts.slice(mid, n); }
  function along(path, u) { let tot = 0; const seg = []; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); tot += d; } let d = u * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const f = d / (seg[i] || 1), a = path[i], b = path[i + 1]; return { x: U.lerp(a[0], b[0], f), y: U.lerp(a[1], b[1], f), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } d -= seg[i]; } const l = path[path.length - 1]; return { x: l[0], y: l[1], a: 0 }; }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); const W = E.w, H = E.h, t = E.time, m = E.mouse; quipCool -= dt;
    for (const f of flakes) { f.y += f.v * dt; f.x += (Math.sin(t * 0.7 + f.ph) * 8 + 5) * dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } if (f.x > W + 4) f.x = -4; }
    for (const f of near) { f.y += f.v * dt; f.x += (Math.sin(t * 0.9 + f.ph) * 16 + 12) * dt; if (m.power > 0.3) { const d = U.dist(f.x, f.y, m.x, m.y); if (d < 170 && d > 1) { const k = (1 - d / 170) * 220 * dt; f.x += ((f.y - m.y) / d) * k + ((f.x - m.x) / d) * k * 0.4; f.y -= ((f.x - m.x) / d) * k; } } if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; } if (f.x > W + 6) f.x = -6; }
    for (const c of cables) { c.u += c.dir * dt * 0.05; if (c.u > 1 || c.u < 0) { c.dir *= -1; c.u = U.clamp(c.u, 0, 1); } }
    // penguins (and the odd skier) slide down the slopes
    slideT -= dt; if (slideT < 0 && peaks.length) { slideT = U.rand(3, 7); const p = U.pick(peaks), side = Math.random() < 0.5 ? -1 : 1; sliders.push({ path: slopePath(p, side), u: 0, sp: U.rand(0.06, 0.1), kind: Math.random() < 0.75 ? 'peng' : 'ski', dir: side, said: false }); }
    for (let i = sliders.length - 1; i >= 0; i--) { const s = sliders[i]; s.u += s.sp * dt; if (!s.said && s.u > 0.3 && quipCool < 0 && Math.random() < 0.2) { const q = along(s.path, s.u); E.say(q.x, q.y - 20, s.kind === 'peng' ? U.pick(['WHEEEE', 'belly slide!', 'wrong pole, don\'t care']) : U.pick(['black diamond!', 'no brakes!', 'I have insurance']), 2); quipCool = 7; s.said = true; } if (s.u >= 1) sliders.splice(i, 1); }
    for (const v of village) if (v.chim && Math.random() < dt * 1.2) smoke.push({ x: v.x + v.w * 0.2 + 2, y: v.y - v.h - 16, t: 0 });
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.x += 6 * dt; s.y -= 10 * dt; if (s.t > 3) smoke.splice(i, 1); }
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.t += dt; const p = Math.min(1, b.t / 0.5); if (p >= 1) { for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, v = U.rand(30, 150); poofs.push({ x: b.x1, y: b.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0 }); } balls.splice(i, 1); } }
    for (let i = poofs.length - 1; i >= 0; i--) { const p = poofs[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; if (p.t > 0.8) poofs.splice(i, 1); }
    if (sleigh.wait > 0) sleigh.wait -= dt; else { sleigh.x += sleigh.dir * 150 * dt; if (quipCool < 0 && sleigh.x > W * 0.35 && sleigh.x < W * 0.65) { E.say(sleigh.x, sleigh.y - 20, U.pick(['ho ho... is it December yet?', 'Rudolph, GPS says left', 'naughty list: "New folder (7)"']), 3); quipCool = 9; } if (sleigh.x > W + 400 || sleigh.x < -400) { sleigh.dir = Math.random() < 0.5 ? 1 : -1; sleigh.x = sleigh.dir > 0 ? -380 : W + 380; sleigh.y = U.rand(H * 0.06, H * 0.3); sleigh.wait = U.rand(45, 90); } }
  }

  function drawSlider(g, s, t) {
    const q = along(s.path, s.u); g.save(); g.translate(q.x, q.y - 5); g.rotate(q.a + (s.dir < 0 ? Math.PI : 0)); g.scale(s.dir < 0 ? -1 : 1, 1); if (s.dir < 0) g.rotate(0);
    if (s.kind === 'peng') { g.fillStyle = '#1b2433'; U.ellipse(g, 0, -4, 13, 6); g.fill(); g.fillStyle = '#f4f8ff'; U.ellipse(g, 0, -1.5, 10, 3.5); g.fill(); g.fillStyle = '#1b2433'; U.circle(g, 12, -6, 5); g.fill(); g.fillStyle = '#ff9f1c'; g.beginPath(); g.moveTo(16, -7); g.lineTo(21, -5.5); g.lineTo(16, -4.5); g.fill(); g.fillStyle = '#fff'; U.circle(g, 13.5, -7.5, 1.3); g.fill(); g.fillStyle = '#000'; U.circle(g, 14, -7.5, 0.7); g.fill(); g.fillStyle = '#ff9f1c'; U.ellipse(g, -13, -3, 3, 1.6); g.fill(); }
    else { g.strokeStyle = '#e63946'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(14, 0); g.stroke(); g.fillStyle = '#2f6fb5'; g.fillRect(-4, -16, 8, 12); g.fillStyle = '#f1c7a5'; U.circle(g, 0, -20, 4); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(0, -21, 4.4, Math.PI, 0); g.fill(); g.strokeStyle = '#444'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -10); g.lineTo(-14, 0); g.moveTo(6, -10); g.lineTo(-2, 0); g.stroke(); }
    g.restore();
    if (Math.random() < 0.5) poofs.push({ x: q.x - Math.cos(q.a) * 10, y: q.y - 4, vx: U.rand(-20, 20), vy: U.rand(-30, -5), t: 0.3 });
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    g.drawImage(bg, 0, 0, W, H);
    // aurora
    g.save(); g.globalCompositeOperation = 'lighter'; const al = 0.42 + Math.sin(t * 0.23) * 0.12, ox = (t * 10) % 1400;
    g.globalAlpha = al; for (let x = -ox; x < W; x += 1400) g.drawImage(aur, x, 0, 1400, H * 0.55);
    g.globalAlpha = al * 0.5; const ox2 = (t * 4) % 1400; for (let x = -ox2 - 500; x < W; x += 1400) g.drawImage(aur, x, H * 0.05, 1400, H * 0.45); g.restore();
    // sleigh in the sky
    if (sleigh.wait <= 0) { g.save(); g.translate(sleigh.x, sleigh.y + Math.sin(t * 2) * 6); g.scale(sleigh.dir, 1); g.fillStyle = '#0d1530'; for (let i = 0; i < 4; i++) { const x = 40 + i * 30, b = Math.sin(t * 8 + i) * 3; U.ellipse(g, x, b, 11, 5); g.fill(); U.circle(g, x + 11, b - 4, 4); g.fill(); g.strokeStyle = '#0d1530'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 6, b + 3); g.lineTo(x + 2, b + 10); g.moveTo(x - 5, b + 3); g.lineTo(x - 8, b + 10); g.moveTo(x + 13, b - 7); g.lineTo(x + 16, b - 13); g.stroke(); if (i === 3) { g.fillStyle = '#ff3b3b'; U.circle(g, x + 15, b - 4, 2); g.fill(); g.fillStyle = '#0d1530'; } }
      g.beginPath(); g.moveTo(-30, -10); g.lineTo(14, -10); g.lineTo(14, 8); g.lineTo(-24, 8); g.quadraticCurveTo(-36, 8, -34, -2); g.fill(); g.strokeStyle = '#0d1530'; g.beginPath(); g.moveTo(-34, 12); g.lineTo(18, 12); g.stroke(); g.fillStyle = '#0d1530'; U.circle(g, -10, -14, 7); g.fill(); g.restore(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // gondolas
    for (const c of cables) { g.strokeStyle = 'rgba(20,25,45,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(c.a[0], c.a[1]); g.quadraticCurveTo((c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2 + 40, c.b[0], c.b[1]); g.stroke();
      const u = c.u, x = (1 - u) * (1 - u) * c.a[0] + 2 * u * (1 - u) * (c.a[0] + c.b[0]) / 2 + u * u * c.b[0], y = (1 - u) * (1 - u) * c.a[1] + 2 * u * (1 - u) * ((c.a[1] + c.b[1]) / 2 + 40) + u * u * c.b[1];
      g.strokeStyle = '#222'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 10); g.stroke(); g.fillStyle = '#c0392b'; g.beginPath(); g.roundRect(x - 10, y + 10, 20, 16, 4); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(x - 7, y + 13, 5, 6); g.fillRect(x + 2, y + 13, 5, 6); }
    for (const s of sliders) drawSlider(g, s, t);
    for (const s of smoke) { g.fillStyle = `rgba(210,220,245,${0.4 * (1 - s.t / 3)})`; U.circle(g, s.x, s.y, 3 + s.t * 5); g.fill(); }
    // warm village glow
    g.save(); g.globalCompositeOperation = 'lighter'; for (const v of village) U.glow(g, v.x, v.y - v.h * 0.6, 30, 'rgba(255,170,80,A)', 0.25 + Math.sin(t * 3 + v.x) * 0.04); g.restore();
    for (const b of balls) { const p = Math.min(1, b.t / 0.5), x = U.lerp(b.x0, b.x1, p), y = U.lerp(b.y0, b.y1, p) - Math.sin(p * Math.PI) * 60; g.fillStyle = '#fff'; U.circle(g, x, y, 6); g.fill(); }
    g.fillStyle = '#fff'; for (const p of poofs) { g.globalAlpha = Math.max(0, 1 - p.t / 0.8); U.circle(g, p.x, p.y, 2.2); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.8)'; for (const f of flakes) g.fillRect(f.x, f.y, f.s, f.s);
    g.fillStyle = 'rgba(255,255,255,.6)'; for (const f of near) { U.circle(g, f.x, f.y, f.s); g.fill(); }
    if (m.power > 0.05) { g.strokeStyle = `rgba(230,240,255,${0.5 * m.power})`; g.lineWidth = 2; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(m.x, m.y, 8 + k * 7, t * 3 + k * 2, t * 3 + k * 2 + 2.6); g.stroke(); } }
  }
  function click(x, y) { balls.push({ x0: x < E.w / 2 ? -10 : E.w + 10, y0: y + 120, x1: x, y1: y, t: 0 }); E.say(x, y, U.pick(['SNOWBALL!', 'fwump', 'right in the summit']), 1.6); }
  return { update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

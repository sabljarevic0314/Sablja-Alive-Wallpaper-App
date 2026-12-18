'use strict';
// The Aquarium's ten alien residents. Bodies and fins are painted ONCE into small sprites; each frame only moves,
// bends and rotates those parts and strokes the soft limbs, so every creature swims (or walks) in its own way.
const AquariumAliens = (() => {
  const TAU = Math.PI * 2, K = 1.5;
  // painter helpers (sprite painting only, except path strokes)
  const P = (g, d, f) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p); } return p; };
  const S = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
  const C = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); };
  const O = (g, x, y, rx, ry, f, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fillStyle = f; g.fill(); };
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; };
  const line = (g, x0, y0, x1, y1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  // small, dark and glassy: a thin dim iris, black pupil, one pinpoint of light
  const eyeBall = (g, x, y, r, iris) => { const k = r * 0.84; C(g, x, y, k + 0.4, 'rgba(12,14,32,.7)'); C(g, x, y, k, iris); C(g, x + k * 0.08, y, k * 0.55, '#0c0b12'); C(g, x - k * 0.26, y - k * 0.32, k * 0.22, 'rgba(255,255,255,.9)'); };
  const spr = (x0, y0, x1, y1, fn) => { const w = x1 - x0, h = y1 - y0, c = U.cache(Math.ceil(w * K), Math.ceil(h * K), (g) => { g.scale(K, K); g.translate(-x0, -y0); fn(g); }, true); return { c, x: x0, y: y0, w: c.width / K, h: c.height / K }; };
  const put = (g, s) => g.drawImage(s.c, s.x, s.y, s.w, s.h);
  // a waving limb: two strokes (thick root, fine tip) along a quadratic with a travelling sine
  function limb(g, x0, y0, cx, cy, x1, y1, w, col, ph, amp) {
    const N = 10; let px = x0, py = y0; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let half = 0; half < 2; half++) { g.lineWidth = w * (half ? 0.45 : 1); g.beginPath(); g.moveTo(px, py);
      for (let i = half * N / 2 + 1; i <= (half + 1) * N / 2; i++) { const t = i / N, u = 1 - t, s = Math.sin(ph - t * 4.5) * amp * t; px = u * u * x0 + 2 * u * t * cx + t * t * x1 + s * 0.4; py = u * u * y0 + 2 * u * t * cy + t * t * y1 + s; g.lineTo(px, py); }
      g.stroke(); }
  }

  return function make(E, host) {
    const lamp = (g, x, y, r, rgb, a = 1) => { U.glow(g, x, y, r * 4, `rgba(${rgb},A)`, 0.55 * a); C(g, x, y, r, `rgb(${rgb})`); C(g, x - r * 0.3, y - r * 0.3, r * 0.4, '#fff'); };
    const HUES = Array.from({ length: 36 }, (_, i) => `hsl(${i * 10},100%,68%)`);

    // ---------------------------------------------------------------- 1. lantern ribbon: a wave runs down its body
    const rTop = (x) => -3 - 13 * Math.pow(Math.max(0, (x + 100) / 170), 0.7), rBot = (x) => 3 + 11 * Math.pow(Math.max(0, (x + 100) / 170), 0.7);
    const ribbonSpr = spr(-102, -42, 86, 40, (g) => {
      const xs = []; for (let x = -100; x <= 66; x += 4) xs.push(x);
      const d = (f) => 'M' + xs.map((x) => `${x} ${f(x)}`).join('L'), back = (f) => [...xs].reverse().map((x) => `${x} ${f(x)}`).join('L');
      for (const [f, s] of [[rTop, -1], [rBot, 1]]) P(g, d(f) + 'L' + back((x) => f(x) + s * (13 + 4 * Math.sin(x * 0.2))) + 'Z', 'rgba(120,235,225,.38)');
      for (let x = -88; x < 40; x += 9) S(g, `M${x} ${rTop(x)}l-7 -13M${x} ${rBot(x)}l-7 13`, 'rgba(225,255,250,.35)', 1);
      P(g, d(rTop) + `Q84 ${rBot(66) - 8} 66 ${rBot(66)}L` + back(rBot) + 'Z', lin(g, 0, -20, 0, 16, ['#243a78', '#3f78b8', '#bfeee0']));
      eyeBall(g, 62, rTop(62) + 10, 4.5, '#ffd35a');
    });
    function drawRibbon(g, a) {
      const wave = (x) => Math.sin(x * 0.045 + a.ph) * 16 * (1 - 0.45 * Math.max(0, (x + 100) / 184)), s = ribbonSpr, step = 12;
      for (let x = s.x; x < s.x + s.w - 0.5; x += step) { const w = Math.min(step, s.x + s.w - x), y0 = wave(x), y1 = wave(x + w);
        g.save(); g.transform(1, (y1 - y0) / w, 0, 1, x, y0); g.drawImage(s.c, (x - s.x) * K, 0, w * K, s.c.height, 0, s.y, w + 0.4, s.h); g.restore(); }
      for (let i = 0; i < 11; i++) { const x = -82 + i * 13, p = 0.5 + 0.5 * Math.sin(a.t * 4 - i * 0.7); lamp(g, x, wave(x) + 1, 1.1 + i * 0.12 + p * 0.7, '130,255,220', 0.4 + p); }
      const y = wave(50) + rTop(50) + 3;
      for (const [an, l] of [[-2.2, 34], [-1.75, 30], [-2.65, 28]]) { const an2 = an + Math.sin(a.t * 2.2 + l) * 0.22, ex = 50 + Math.cos(an2) * l, ey = y + Math.sin(an2) * l; limb(g, 50, y, 46, ey, ex, ey, 3.6, '#e0679a', a.ph, 2); C(g, ex, ey, 2.4, '#ffc0d8'); }
    }

    // ---------------------------------------------------------------- 2. triskel ray: a slow pinwheel, wings beat in turn
    const wingSpr = spr(-12, -56, 84, 20, (g) => {
      P(g, 'M-6 -14C22 -26 44 -52 78 -34C62 -30 52 -10 40 4C28 14 10 14 -4 14Z', lin(g, 0, -40, 40, 14, ['#c7a2ff', '#6e48c8', '#2c2272']));
      S(g, 'M-4 -13C22 -26 44 -50 76 -34', '#e9d8ff', 2);
      for (let i = 1; i <= 3; i++) S(g, `M10 0Q${30 + i * 4} ${-6 - i * 7} ${50 + i * 8} ${-18 - i * 6}`, 'rgba(230,215,255,.35)', 1.2);
    });
    const coreSpr = spr(-21, -21, 21, 21, (g) => { C(g, 0, 0, 19, lin(g, -14, -16, 12, 18, ['#8f6ae0', '#1d1650'])); C(g, 0, 0, 3, '#ffb0e0'); });
    const triEye = spr(-6, -6, 6, 6, (g) => eyeBall(g, 0, 0, 3.6, '#ffdf6e'));
    function drawTriskel(g, a) {
      g.save(); g.rotate(a.spin);
      for (let k = 0; k < 3; k++) { const beat = Math.sin(a.t * 2.4 - k * 2.09); g.save(); g.rotate(k * TAU / 3 - 0.5 + beat * 0.09); g.scale(1 + beat * 0.04, 1 - 0.2 * (0.5 + 0.5 * beat));
        put(g, wingSpr); for (let i = 0; i < 4; i++) C(g, 22 + i * 10, -10 - i * 7, (2.6 - i * 0.35) * (0.7 + 0.5 * Math.max(0, Math.sin(a.t * 5 - i))), '#7ff6ff');
        const tx = 86 + Math.sin(a.t * 2 + k) * 6, ty = -12 + Math.cos(a.t * 2.4 + k) * 7; limb(g, 76, -34, 90, -30, tx, ty, 2.6, '#b58cf0', a.ph, 3); lamp(g, tx, ty, 2, '127,246,255'); g.restore(); }
      put(g, coreSpr);
      for (let k = 0; k < 3; k++) { const an = k * TAU / 3 + 0.55, shut = (a.t * 0.7 + k * 0.33) % 1 < 0.05; g.save(); g.translate(Math.cos(an) * 11, Math.sin(an) * 11); g.rotate(-a.spin); if (shut) g.scale(1, 0.15); put(g, triEye); g.restore(); }
      g.restore();
    }

    // ---------------------------------------------------------------- 3. prism nautiloid: rocks and jets
    const shellPath = 'M30 -6C34 -44 -2 -60 -30 -48C-62 -34 -64 10 -40 28C-18 46 18 38 26 16C14 16 8 6 14 -2Z';
    const shellSpr = spr(-64, -68, 44, 46, (g) => {
      const shell = P(g, shellPath, lin(g, -40, -50, 20, 36, ['#eaffff', '#6fd0e0', '#3a6ab8', '#2a2a78']));
      g.save(); g.clip(shell);
      for (let i = 0; i < 9; i++) { const a = -0.2 - i * 0.62, x = -10 + Math.cos(a) * 60, y = -4 + Math.sin(a) * 60; P(g, `M-8 0L${x} ${y}L${-10 + Math.cos(a - 0.3) * 60} ${-4 + Math.sin(a - 0.3) * 60}Z`, i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(20,30,100,.2)'); S(g, `M-8 0Q${x * 0.5 - 8} ${y * 0.5 - 8} ${x} ${y}`, 'rgba(235,255,255,.55)', 1.4); }
      g.restore();
      S(g, 'M14 -2C8 -20 -22 -22 -28 -2C-32 16 -10 24 0 14C8 4 -4 -8 -12 0', '#e8ffff', 2.4);
      g.strokeStyle = 'rgba(240,255,255,.8)'; g.lineWidth = 1.8; g.stroke(shell);
      for (const [x, y, h] of [[-30, -48, 16], [-48, -32, 13], [-12, -53, 12]]) P(g, `M${x - 5} ${y + 3}L${x - h * 0.55} ${y - h}L${x + 6} ${y - 1}Z`, lin(g, x, y, x - 8, y - h, ['#5aa8d0', '#f0ffff']));
    });
    const hoodSpr = spr(6, -14, 46, 34, (g) => { P(g, 'M18 -8C40 -12 46 14 32 26C24 32 12 26 10 14Z', lin(g, 10, -8, 40, 30, ['#ffc0a8', '#c04a6a'])); eyeBall(g, 27, 9, 5.5, '#9cffd0'); });
    function drawNautiloid(g, a) {
      g.rotate(Math.sin(a.t * 1.3) * 0.1);
      const reach = 1 - a.jet * 0.35; // arms stream together on a jet
      for (let i = 0; i < 8; i++) limb(g, 26, 6 + i * 2.6, 26 + (32 + (i % 3) * 6) * reach, 2 + i * 7 * reach, 26 + (44 - i * 6) * reach + a.jet * 20, -12 + i * 9.5 * reach + a.jet * (14 - i * 3), 5, i % 2 ? '#ff9a8a' : '#e2637e', a.ph * 1.6 + i, 5 * reach);
      put(g, hoodSpr); put(g, shellSpr);
      if (a.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a.flash; put(g, shellSpr); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    }

    // ---------------------------------------------------------------- 4. halo jelly: the ring squeezes and rises
    const haloSpr = spr(-58, -34, 58, 24, (g) => {
      S(g, 'M-46 0a46 17 0 1 0 92 0a46 17 0 1 0 -92 0', 'rgba(150,70,190,.85)', 17);
      S(g, 'M-46 -3a46 17 0 1 0 92 0a46 17 0 1 0 -92 0', 'rgba(255,150,220,.75)', 9);
      S(g, 'M-42 -8Q0 -28 42 -8', 'rgba(255,230,250,.85)', 3);
    });
    function drawHalo(g, a) {
      const p = Math.sin(a.ph), w = 1 - p * 0.1;
      U.glow(g, 0, -6, 80, 'rgba(255,150,220,A)', 0.3);
      for (let i = 0; i < 13; i++) { const x = (-42 + i * 7) * w, y = -4 + Math.sin(i * Math.PI / 12) * 13; limb(g, x, y, x + (i % 2 ? 16 : -12) * (1 + p * 0.7), 34, x * (1 + p * 0.25), 56 + (i % 4) * 14 + p * 8, 2.4, i % 2 ? 'rgba(255,170,225,.75)' : 'rgba(150,220,255,.7)', a.ph - i * 0.5, 6); }
      g.save(); g.translate(0, -8); g.scale(w, 1 + p * 0.08); put(g, haloSpr);
      for (let i = 0; i < 12; i++) { const an = i * TAU / 12, on = 0.5 + 0.5 * Math.sin(a.t * 3 - an * 2); lamp(g, Math.cos(an) * 46, Math.sin(an) * 17, 1.6 + on, '255,245,170', 0.3 + on); }
      for (const an of [-2.6 + a.t * 0.4, -0.5 + a.t * 0.4]) line(g, 0, -2, Math.cos(an) * 40, Math.sin(an) * 14, 'rgba(190,250,255,.45)', 1.2);
      lamp(g, 0, -2 + Math.sin(a.t * 1.7) * 3, 9 + a.flash * 4, '140,250,255', 1 + a.flash);
      g.restore();
    }

    // ---------------------------------------------------------------- 5. tripod strider: one foot at a time
    const domeSpr = spr(-36, -46, 36, -2, (g) => {
      P(g, 'M-34 -14C-32 -48 32 -48 34 -14C18 -4 -18 -4 -34 -14Z', lin(g, -20, -44, 14, -6, ['#ffd9a0', '#d8784a', '#6a2e4a']));
      S(g, 'M-28 -26Q0 -38 28 -26', 'rgba(255,240,210,.6)', 2);
      for (const [x, y, r] of [[-20, -30, 3.5], [-6, -36, 2.6], [10, -35, 3], [-12, -22, 2]]) C(g, x, y, r, 'rgba(110,40,70,.55)');
      eyeBall(g, 20, -19, 5.5, '#ffd35a'); eyeBall(g, 7, -15, 3.2, '#ffd35a'); eyeBall(g, 29, -14, 2.8, '#ffd35a');
    });
    const REST = [8, -48, 50];
    function drawStrider(g, a) { // drawn at world coordinates: the feet stay planted while the body travels
      const floor = host.floorY, lift = [0, 0, 0], foot = a.feet.map((f, i) => { if (f.k >= 1) return [f.x, floor(f.x) - 2]; const x = U.lerp(f.from, f.x, U.smooth(f.k)); lift[i] = Math.sin(f.k * Math.PI) * 16; return [x, floor(x) - 2 - lift[i]]; });
      const bx = a.x, by = a.y + (lift[0] + lift[1] + lift[2]) * 0.12;
      const leg = (i, c, w) => { const [fx, fy] = foot[i], hx = bx, hy = by - 14, kx = hx + (fx - bx) * 1.2 + (i ? 0 : 6), ky = hy - 40 - lift[i] * 0.5 + a.duck * 10;
        g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
        C(g, U.lerp(hx, fx, 0.25) + (kx - hx) * 0.375, 0.5625 * hy + 0.0625 * fy + 0.375 * ky, w * 0.8, c); C(g, fx, fy, 3, c);
        g.lineWidth = 2.4; g.beginPath(); g.moveTo(fx - 9, fy + 3); g.quadraticCurveTo(fx, fy - 4, fx + 9, fy + 3); g.stroke(); };
      leg(0, '#28486a', 4.5); leg(1, '#4a7896', 5.5); leg(2, '#4a7896', 5.5);
      g.save(); g.translate(bx, by); g.rotate(Math.sin(a.t * 1.8) * 0.03);
      for (let i = 0; i < 5; i++) { const x = -16 + i * 8, ex = x - a.dir * 6 + Math.sin(a.t * 2 + i * 3) * 6, ey = 20 + (i % 2) * 9 - a.duck * 8; limb(g, x, -12, x - 4, 8, ex, ey, 3, '#e8a860', a.t * 3 + i, 4); lamp(g, ex, ey, 1.6, '255,215,120'); }
      g.scale(a.flip, 1); put(g, domeSpr); g.restore();
    }

    // ---------------------------------------------------------------- 6. periscope sailfish: tail beats, sail ripples, eyes watch you
    const psTail = spr(-52, -42, 4, 42, (g) => P(g, 'M0 0C-24 -10 -32 -34 -50 -38C-38 -18 -38 -8 -44 0C-38 8 -38 18 -50 38C-32 34 -24 10 0 0Z', lin(g, -50, 0, 0, 0, ['#ffd166', '#e0562f'])));
    const psSail = spr(-50, -62, 56, 4, (g) => {
      g.translate(0, 14);
      P(g, 'M26 -16C20 -62 -20 -74 -46 -58C-32 -52 -36 -38 -26 -14Z', lin(g, 0, -70, 0, -14, ['#ffe9a0', '#f07840', '#a8285a']));
      for (let i = 0; i < 6; i++) S(g, `M${18 - i * 8} -15Q${8 - i * 9} ${-44 - i} ${-6 - i * 8} ${-60 + Math.abs(i - 2) * 3}`, 'rgba(255,245,200,.6)', 1.2);
    });
    const psBody = spr(-42, -26, 72, 28, (g) => {
      const b = P(g, 'M40 -4C34 -26 -2 -26 -40 -4L-40 4C-6 26 32 22 40 8L66 6Q70 3 66 0Z', lin(g, 0, -22, 0, 22, ['#1e5a78', '#2fb0a8', '#e8f4c8']));
      g.save(); g.clip(b); for (let i = 0; i < 5; i++) P(g, `M${-30 + i * 14} -28q8 26 -4 54h6q12 -28 4 -54Z`, 'rgba(20,30,80,.35)'); g.restore();
      for (let i = 0; i < 4; i++) C(g, -22 + i * 11, 9, 1.8, '#fff2a0');
    });
    const psKeel = spr(-38, 8, 4, 44, (g) => P(g, 'M0 16Q-12 42 -36 40Q-22 30 -24 12Z', '#a8285a'));
    const psFin = spr(-22, -2, 12, 20, (g) => P(g, 'M0 0Q-16 4 -20 18Q-4 14 8 0Z', 'rgba(255,200,100,.9)'));
    function drawPeriscope(g, a) {
      const beat = Math.sin(a.ph);
      g.save(); g.translate(-34, 0); g.rotate(beat * 0.2); g.scale(0.82 + 0.18 * Math.cos(a.ph * 2), 1); put(g, psTail); g.restore();
      g.save(); g.translate(0, -14); g.transform(1, 0, Math.sin(a.ph - 1.4) * 0.14, 1 + Math.sin(a.t * 1.6) * 0.07, 0, 0); put(g, psSail); g.restore();
      g.save(); g.transform(1, 0, beat * 0.1, 1, 0, 0); put(g, psKeel); g.restore();
      put(g, psBody);
      g.save(); g.translate(10, 7); g.rotate(Math.sin(a.ph * 1.5) * 0.45); put(g, psFin); g.restore();
      for (const [x, ex0, ey0, i] of [[18, 30, -36, 0], [28, 48, -26, 1]]) {
        const ex = ex0 + a.lookX * 8 + Math.sin(a.t * 1.4 + i * 2) * 2, ey = ey0 + a.lookY * 8;
        limb(g, x, -16, x, ey + 4, ex, ey, 5, '#2fb0a8', 0, 0);
        C(g, ex, ey, 5.4, 'rgba(12,14,32,.7)'); C(g, ex, ey, 5, '#e0b450'); C(g, ex + a.lookX * 1.8, ey + a.lookY * 1.8, 2.7, '#0c0b12'); C(g, ex - 1.4, ey - 1.7, 1.1, 'rgba(255,255,255,.9)');
      }
    }

    // ---------------------------------------------------------------- 7. prism comb: glides while light runs along its combs
    const podPath = 'M40 0C38 -22 14 -32 -10 -26C-30 -21 -38 -9 -38 0C-38 9 -30 21 -10 26C14 32 38 22 40 0Z';
    const podSpr = spr(-40, -32, 42, 32, (g) => {
      const b = P(g, podPath, lin(g, -10, -30, 10, 30, ['rgba(220,250,255,.62)', 'rgba(110,180,240,.3)', 'rgba(170,130,240,.5)']));
      O(g, 4, 0, 17, 9, 'rgba(255,120,150,.75)'); O(g, 0, -2, 9, 4, '#ffd0a8');
      g.strokeStyle = 'rgba(235,255,255,.8)'; g.lineWidth = 1.4; g.stroke(b); O(g, 6, -20, 13, 3.4, 'rgba(255,255,255,.75)', 0.15);
    });
    function drawComb(g, a) {
      const p = Math.sin(a.ph);
      U.glow(g, 0, 0, 70, 'rgba(120,210,255,A)', 0.25);
      for (const s of [-1, 1]) { const y = s * 34 + Math.sin(a.t * 1.3 + s) * 9; limb(g, -30, s * 12, -76, s * 4, -96, y, 2.2, 'rgba(200,235,255,.8)', a.ph + s, 9);
        for (let i = 1; i < 9; i++) { const t = i / 9, u = 1 - t, sw = Math.sin(a.ph + s - t * 4.5) * 9 * t, x = u * u * -30 + 2 * u * t * -76 + t * t * -96 + sw * 0.4, yy = u * u * s * 12 + 2 * u * t * s * 4 + t * t * y + sw; line(g, x, yy, x - 9, yy + s * (7 + p * 2), 'rgba(255,190,230,.55)', 1); } }
      g.scale(1 + p * 0.05, 1 - p * 0.06); put(g, podSpr);
      for (let r = 0; r < 5; r++) { const h = -24 + r * 12; for (let i = 0; i < 15; i++) { const x = -31 + i * 4.6, k = Math.sin((i + 0.8) / 16 * Math.PI), on = Math.max(0, Math.sin(a.t * 6 - i * 0.6 + r)); g.fillStyle = HUES[((i * 2.4 + r * 4 + a.t * 9) | 0) % 36]; const rad = 1.3 + on * 1.1 + a.flash; g.beginPath(); g.arc(x, h * k, rad, 0, TAU); g.fill(); } }
      for (const y of [-7, 7]) lamp(g, 30, y, 2.4, '160,255,240');
    }

    // ---------------------------------------------------------------- 8. geode crawler: many legs, crystals light at night
    const geodeSpr = spr(-48, -66, 64, 24, (g) => {
      for (const [x, y, w, h, a] of [[-26, -14, 8, 30, -0.45], [-8, -22, 11, 46, -0.1], [10, -20, 9, 34, 0.3], [-17, -20, 6, 24, -0.2], [24, -14, 6, 22, 0.55]]) { g.save(); g.translate(x, y); g.rotate(a);
        P(g, `M${-w} 6L${-w} ${-h * 0.7}L0 ${-h}L${w} ${-h * 0.7}L${w} 6Z`, lin(g, 0, -h, 0, 6, ['#f0ffff', '#56d8e8', '#4a58b0'])); P(g, `M0 6L0 ${-h}L${w} ${-h * 0.7}L${w} 6Z`, 'rgba(30,30,120,.28)'); g.restore(); }
      P(g, 'M-46 12C-46 -18 -10 -26 24 -20C40 -16 46 -4 46 10C20 18 -20 18 -46 12Z', lin(g, -10, -24, 0, 16, ['#b890c0', '#6a4478', '#2e1c40']));
      for (let i = 0; i < 5; i++) { S(g, `M${-30 + i * 14} -20q10 14 2 34`, 'rgba(30,15,45,.6)', 2.4); S(g, `M${-33 + i * 14} -19q10 14 2 32`, 'rgba(235,200,240,.35)', 1.2); }
      P(g, 'M38 -12C58 -12 62 8 46 12C38 6 36 -4 38 -12Z', '#7c5488'); eyeBall(g, 51, -2, 4.2, '#ffd35a');
    });
    function drawGeode(g, a) {
      for (let i = 0; i < 6; i++) { const ph = a.walk * 0.3 + i * 2.1, x = -36 + i * 14, sx = Math.cos(ph) * 7, up = Math.max(0, Math.sin(ph)) * 7;
        g.strokeStyle = i % 2 ? '#3a2448' : '#4d3260'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + (i % 2 ? 9 : -9) + sx * 0.4, 14 - up, x + sx, 30 - up); g.stroke(); }
      g.translate(0, Math.sin(a.walk * 0.6) * 1.2 + a.duck * 8);
      put(g, geodeSpr);
      const lit = host.night(); U.glow(g, -6, -40, 52, 'rgba(120,240,255,A)', 0.3 + 0.12 * Math.sin(a.t * 1.6) + lit * 0.45 + a.flash * 0.4);
      for (let i = 0; i < 2; i++) { const [y, ex, ey] = i ? [-4, 88, -8] : [-8, 82, -30], tx = ex + Math.sin(a.t * 3 + i * 2) * 4, ty = ey + Math.cos(a.t * 2.3 + i) * 6; g.strokeStyle = '#b890c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(52, y); g.quadraticCurveTo(66, ey - 4, tx, ty); g.stroke(); lamp(g, tx, ty, 2.2, '255,190,110'); }
      const chew = Math.sin(a.t * 7) * 2; g.strokeStyle = '#b890c0'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(50, 10); g.quadraticCurveTo(56, 16 + chew, 62, 12); g.moveTo(46, 12); g.quadraticCurveTo(48, 20 - chew, 55, 21); g.stroke();
    }

    // ---------------------------------------------------------------- 9. twin-lure hunter: lazy tail, swinging lures, chomping jaw
    const luTail = spr(-44, -30, 4, 32, (g) => P(g, 'M0 0Q-20 -8 -36 -28Q-28 -4 -40 6Q-28 10 -30 30Q-16 10 0 0Z', 'rgba(130,80,170,.85)'));
    const luJaw = spr(-16, -2, 46, 36, (g) => {
      P(g, 'M18 14L36 24C18 35 2 32 -12 24Z', lin(g, -10, 10, 4, 32, ['#382462', '#150c30']));
      for (let i = 0; i < 4; i++) { const t = i / 5; P(g, `M${38 - t * 18} ${23 - t * 10}l0 -9l-5 7Z`, '#e8f8ff'); }
    });
    const luBody = spr(-40, -46, 46, 34, (g) => {
      for (let i = 0; i < 5; i++) { const x = -28 + i * 11; P(g, `M${x} -22L${x - 12} ${-44 + Math.abs(i - 2) * 5}L${x + 9} -26Z`, '#7a3c96'); }
      P(g, 'M42 -6C34 -36 -18 -38 -38 0C-24 21 -2 30 14 27L18 14L44 8Z', lin(g, -10, -34, 4, 32, ['#7858b0', '#382462', '#150c30']));
      for (let i = 0; i < 5; i++) { const t = i / 5; P(g, `M${39 - t * 20} ${-2 + t * 14}l3 8l2 -10Z`, '#e8f8ff'); }
      eyeBall(g, 22, -13, 7, '#c8ff6a'); eyeBall(g, 33, -6, 3, '#c8ff6a');
    });
    function drawHunter(g, a) {
      const gape = 0.5 + 0.5 * Math.sin(a.t * 1.7), jaw = a.flash > 0 ? Math.max(0, Math.sin(a.flash * 16)) * 0.35 : gape * 0.16;
      g.save(); g.translate(-32, 0); g.rotate(Math.sin(a.ph) * 0.24); put(g, luTail); g.restore();
      g.save(); g.translate(18, 14); g.rotate(jaw - 0.04); g.translate(-18, -14); put(g, luJaw); g.restore();
      put(g, luBody);
      for (const [x0, y0, cx, cy, ex, ey, w, r, rgb, i] of [[14, -30, 20, -68, 58, -36, 2.6, 4.5, '255,120,200', 0], [2, -32, -2, -66, 40, -58, 1.8, 3, '120,255,230', 1]]) {
        const tx = ex + Math.sin(a.t * 1.9 + i * 2) * 6, ty = ey + Math.cos(a.t * 2.3 + i * 3) * 6; g.strokeStyle = '#8a6ac0'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(cx, cy, tx - 2, ty - 22, tx, ty); g.stroke(); lamp(g, tx, ty, r + Math.sin(a.t * 3 + i * 2), rgb, 1 + a.luring * 0.8); }
      for (let i = 0; i < 7; i++) lamp(g, -24 + i * 7, 8 + Math.sin(i * 0.9) * 8, 1.4, '120,255,230', 0.5 + 0.5 * Math.sin(a.t * 4 - i));
      g.save(); g.translate(5, 5); g.rotate(Math.sin(a.ph * 1.6) * 0.4); P(g, 'M-3 -1Q-25 -1 -29 19Q-11 17 3 5Z', 'rgba(150,100,200,.9)'); g.restore();
    }

    // ---------------------------------------------------------------- 10. blossom jet: opens wide, snaps shut, shoots off
    const leaf = (len, w, c0, c1) => spr(-6, -w, len + 2, w, (g) => { P(g, `M-4 0C${len * 0.25} ${-w} ${len * 0.75} ${-w * 0.9} ${len} 0C${len * 0.75} ${w * 0.9} ${len * 0.25} ${w} -4 0Z`, lin(g, 0, 0, len, 0, [c0, c1])); S(g, `M6 0Q${len * 0.5} -2 ${len - 6} 0`, 'rgba(255,245,230,.55)', 1.3); });
    const outer = leaf(46, 14, '#7a2260', '#ff6a8a'), inner = leaf(62, 15, '#c0386a', '#ffc078');
    const bud = spr(-16, -18, 24, 18, (g) => { O(g, 4, 0, 17, 15, lin(g, -6, -14, 14, 14, ['#ffd8a0', '#a83070'])); eyeBall(g, 10, -5, 4.2, '#aefcff'); eyeBall(g, 10, 6, 3, '#aefcff'); });
    function drawBlossom(g, a) {
      const open = a.open;
      U.glow(g, 10, 0, 74, 'rgba(255,200,120,A)', 0.22);
      for (let i = 0; i < 7; i++) { const y = -18 + i * 6, k = 0.35 + 0.65 * open; limb(g, -18, y * 0.5, -54, y * 1.8 * k - 8 * k, -88 + (i % 3) * 8 - (1 - open) * 18, (y * 1.4 + 6) * k, 4, i % 2 ? '#3fc8b0' : '#2a8a98', a.ph + i * 0.8, 3 + open * 6); }
      g.save(); g.translate(-10, 0);
      const petalAt = (s, an) => { g.save(); g.rotate(an * (0.3 + 0.75 * open) + Math.sin(a.t * 2 + an * 3) * 0.04); put(g, s); g.restore(); };
      for (const an of [-1.45, -0.9, 0.9, 1.45]) petalAt(outer, an);
      for (const an of [-0.55, 0.55, 0]) petalAt(inner, an);
      for (let i = 0; i < 6; i++) { const an = (-0.75 + i * 0.3) * (0.3 + 0.75 * open), x = Math.cos(an) * 54 + Math.sin(a.t * 2.6 + i) * 3, y = Math.sin(an) * 40 + Math.cos(a.t * 2.2 + i) * 3; limb(g, 10, 0, x * 0.6, y * 0.3, x, y, 1.4, '#fff0c0', 0, 0); lamp(g, x, y, 2.2, '255,240,150'); }
      put(g, bud); g.restore();
    }

    // ---------------------------------------------------------------- behaviour
    // r = room it needs around icon bubbles, band = preferred depth, v = cruising speed, beat = stroke rate
    const DEFS = [
      { id: 'ribbon', draw: drawRibbon, r: 80, band: [0.18, 0.55], v: 34, beat: 4.2, say: ['I am one long thought', 'the lamps are for ambience', 'do not tie me in a knot again'] },
      { id: 'triskel', draw: drawTriskel, r: 80, band: [0.2, 0.6], v: 20, beat: 2, say: ['which way is up? yes.', 'three eyes, still missed the memo', 'I did not choose to spin'] },
      { id: 'nautiloid', draw: drawNautiloid, r: 68, band: [0.12, 0.45], v: 22, beat: 2.2, say: ['yes, the shell is real crystal', 'I have been jet powered for 500 million years', 'no parking tickets, I am the house'] },
      { id: 'halo', draw: drawHalo, r: 66, band: [0.18, 0.66], v: 34, beat: 2.3, say: ['the pearl is not for sale', 'we come in pieces. of jelly.', 'take me to your feeder'] },
      { id: 'strider', draw: drawStrider, r: 56, floor: 66, v: 16, beat: 3, say: ['three legs is plenty', 'mind the stilts', 'I parked the mothership behind the wreck'] },
      { id: 'periscope', draw: drawPeriscope, r: 78, band: [0.3, 0.7], v: 40, beat: 8, say: ['I see you seeing me', 'eyes up here. and up there.', 'periscope depth, all day'] },
      { id: 'comb', draw: drawComb, r: 56, band: [0.3, 0.75], v: 26, beat: 3, say: ['RGB, no drivers required', 'I run at sixty sparkles per second', 'ooh, mood lighting'] },
      { id: 'geode', draw: drawGeode, r: 50, floor: 30, v: 12, beat: 3, say: ['the crystals pay the rent', 'slow is a lifestyle', 'geologically, I am adorable'] },
      { id: 'hunter', draw: drawHunter, r: 66, band: [0.45, 0.75], v: 18, beat: 3.4, say: ['free lamp! come closer!', 'two lures, zero friends', 'it is not a trap, it is a lifestyle'] },
      { id: 'blossom', draw: drawBlossom, r: 72, band: [0.3, 0.7], v: 16, beat: 3, say: ['I am not a flower', 'pollinate this', 'snap, whoosh, repeat'] }
    ];
    let list = [], quip = 14, queue = [], walkers = [], swapT = 30, walkT = 70;

    const blocked = (x, y, r) => host.domes().some((d) => Math.hypot(d.cx - x, d.cy - y) < d.R + r);
    const floorClear = (x, a) => !host.domes().some((d) => Math.abs(d.cx - x) < d.R + a.d.r && d.cy + d.R > host.floorY(x) - a.d.floor - 60);
    function plant(a) { a.y = host.floorY(a.x) - a.d.floor; if (a.d.id === 'strider') a.feet = REST.map((o) => ({ x: a.x + o, from: a.x + o, k: 1 })); }
    function init() {
      const n = DEFS.length, order = [0, 5, 2, 8, 4, 1, 9, 3, 7, 6]; // spread the species over the width
      list = DEFS.map((d, i) => { const dir = Math.random() < 0.5 ? 1 : -1, x = E.w * (order[i] + 0.2 + Math.random() * 0.6) / n;
        const a = { d, x, y: d.floor ? 0 : E.h * U.rand(d.band[0], d.band[1]), dir, flip: dir, vx: dir * d.v, vy: 0, ph: Math.random() * 6, t: Math.random() * 20, spin: 0, walk: 0, duck: 0, flash: 0, jet: 0, open: 1, luring: 0, lookX: 1, lookY: 0, boost: 0, wait: U.rand(2, 8), fade: 1, fresh: true, feet: null };
        if (d.floor) plant(a); a.stage = 'off'; return a; });
      // five swimmers and a single walker are about at any time; the rest wait their turn
      queue = list.filter((a) => !a.d.floor).sort(() => Math.random() - 0.5); walkers = list.filter((a) => a.d.floor).sort(() => Math.random() - 0.5);
      for (const a of [...queue.splice(0, 5), ...walkers.splice(0, 1)]) { a.stage = 'on'; a.age = U.rand(0, 25); }
      swapT = 30;
    }
    function enter(a) {
      a.stage = 'on'; a.age = 0;
      if (a.d.floor) { a.fade = 0; for (let i = 0; i < 12; i++) { a.x = U.rand(120, E.w - 120); if (floorClear(a.x, a)) break; } plant(a); return; }
      a.fresh = false; a.fade = 1; a.dir = Math.random() < 0.5 ? 1 : -1; a.flip = a.dir; a.x = a.dir > 0 ? -170 : E.w + 170; a.y = E.h * U.rand(a.d.band[0], a.d.band[1]); a.vx = a.dir * a.d.v; a.vy = 0;
    }
    // the longest-serving one of its group leaves, and the next in line takes its place once it is gone
    function rotate(dt) {
      for (const a of list) if (a.stage !== 'off') a.age += dt;
      swapT -= dt; walkT -= dt;
      const retire = (walker) => { const on = list.filter((a) => a.stage === 'on' && !!a.d.floor === walker).sort((p, q) => q.age - p.age)[0]; if (on && !list.some((a) => a.stage === 'leaving' && !!a.d.floor === walker)) { on.stage = 'leaving'; if (!walker) on.dir = on.x < E.w / 2 ? -1 : 1; } };
      if (swapT < 0) { swapT = U.rand(35, 60); retire(false); }
      if (walkT < 0) { walkT = U.rand(70, 110); retire(true); }
      for (const a of list) if (a.stage === 'leaving' && (a.d.floor ? a.fade <= 0 : a.x < -170 || a.x > E.w + 170)) {
        a.stage = 'off'; const line = a.d.floor ? walkers : queue; line.push(a); enter(line.shift());
      }
    }
    function speak(a, p) { if (quip < 0) { E.say(a.x, a.y - a.d.r, U.pick(a.d.say), 2.5); quip = p || 11; } }
    function poke(a, fromX, fromY) {
      a.flash = 1; a.boost = 1; a.wait = 0; a.duck = a.d.floor ? 1 : 0;
      if (!a.d.floor) { a.vx += a.dir * 90; a.vy += (a.y < fromY ? -1 : 1) * 70; } // darts on and away, never spins round
    }
    function walk(a, dt, near) {
      a.duck += ((near ? 1 : 0) - a.duck) * Math.min(1, dt * 5);
      const here = a.stage !== 'leaving' && floorClear(a.x, a);
      a.fade = U.clamp(a.fade + (here ? dt * 1.5 : -dt * 1.5), 0, 1);
      if (!here && a.fade <= 0 && a.stage !== 'leaving') { for (let i = 0; i < 12; i++) { const x = U.rand(80, E.w - 80); if (floorClear(x, a)) { a.x = x; plant(a); break; } } return; }
      a.turnCd -= dt; a.wait -= dt; if (a.wait < -U.rand(6, 14)) { a.wait = U.rand(1.5, 4); if (Math.random() < 0.3 && !(a.turnCd > 0)) { a.dir *= -1; a.turnCd = 20; } } // stroll, pause, stroll
      const v = a.wait > 0 || a.duck > 0.3 ? 0 : a.d.v * (1 + a.boost);
      const nx = a.x + a.dir * v * dt;
      if (nx < 80) a.dir = 1; else if (nx > E.w - 80) a.dir = -1; else if (here && !floorClear(a.x + a.dir * 60, a)) { if (!(a.turnCd > 0)) { a.dir *= -1; a.turnCd = 10; } } else { a.walk += Math.abs(nx - a.x); a.x = nx; }
      a.y = host.floorY(a.x) - a.d.floor + a.duck * 12;
      if (a.feet) { let busy = false; for (const f of a.feet) if (f.k < 1) { f.k = Math.min(1, f.k + dt * 3 * (1 + a.boost)); busy = true; }
        if (!busy) { let worst = -1, far = 14; a.feet.forEach((f, i) => { const off = Math.abs(a.x + REST[i] - f.x); if (off > far) { far = off; worst = i; } }); if (worst >= 0) { const f = a.feet[worst]; f.from = f.x; f.x = a.x + REST[worst] + a.dir * 13; f.k = 0; } } }
    }
    function swim(a, dt) {
      const d = a.d, lo = Math.max(90, E.h * d.band[0]), hi = Math.min(E.h - 190, E.h * d.band[1]);
      if (a.fresh && host.domes().length) { a.fresh = false; for (let i = 0; i < 24 && blocked(a.x, a.y, d.r + 20); i++) { a.x = U.rand(90, E.w - 90); a.y = U.rand(lo, hi); } }
      let want = d.v * a.dir, vy = Math.sin(a.t * 0.5) * 7;
      if (d.id === 'halo') { want = d.v * a.dir * (0.55 + Math.max(0, Math.sin(a.ph)) * 1.3); vy = -Math.cos(a.ph) * 30 + Math.sin(a.t * 0.23) * 22; } // squeeze, surge, sink
      if (d.id === 'nautiloid') { const push = Math.pow(Math.max(0, Math.sin(a.ph)), 3); a.jet = push; want *= 0.5 + push * 1.8; vy += -Math.cos(a.ph) * 8; }
      if (d.id === 'blossom') { // open slowly, snap shut, glide
        const c = (a.t % 4.2) / 4.2, shut = c > 0.72 ? (c - 0.72) / 0.28 : 0, target = shut > 0 && shut < 0.55 ? 0 : 1;
        a.open += (target - a.open) * Math.min(1, dt * (target ? 1.8 : 14)); want *= target ? 0.6 : 5; }
      want *= 1 + a.boost * 1.6;
      // wander between depths, so nobody hangs at one height
      a.laneT = (a.laneT || 0) - dt; if (a.laneT < 0 || a.lane == null) { a.laneT = U.rand(8, 18); a.lane = U.rand(lo, Math.max(lo, hi)); }
      // icon bubbles come first: pass over or under them, and never sit inside one
      let detour = 0;
      // give other residents and the big swimmers some water: slide above or below them
      let give = 0;
      for (const o of [...list.filter((q) => q !== a && q.stage !== 'off' && !q.d.floor).map((q) => ({ x: q.x, y: q.y, r: q.d.r })), ...host.big()]) { const near = (d.r + o.r) * 0.9, ox = (o.x - a.x) * a.dir; if (Math.abs(a.y - o.y) < near && ox > -near && ox < near + 60) give += a.y < o.y || (a.y === o.y && d.r > o.r) ? -1 : 1; }
      for (const m of host.domes()) {
        const edge = m.R * m.grow + d.r, ahead = (m.cx - a.x) * a.dir;
        if (ahead > -edge * 0.4 && ahead < edge + 150 && Math.abs(a.y - m.cy) < edge) { let side = a.y < m.cy ? -1 : 1; if (m.cy - edge < 90) side = 1; else if (m.cy + edge > E.h - 160) side = -1; detour = side; }
        const dx = a.x - m.cx, dy = a.y - m.cy, dd = Math.hypot(dx, dy) || 1; if (dd < edge) { const out = Math.min(edge - dd, 140 * dt); a.x += dx / dd * out; a.y += dy / dd * out; }
      }
      if (detour) { vy = detour * Math.max(34, d.v * 1.4); a.lane = U.clamp(a.y + detour * 60, 90, E.h - 160); }
      else if (give) { vy = Math.sign(give) * Math.max(26, d.v); a.lane = U.clamp(a.y + Math.sign(give) * 50, 90, E.h - 160); }
      else vy += U.clamp((a.lane - a.y) * 0.25, -22, 22);
      a.vx += (want - a.vx) * Math.min(1, dt * 1.6); a.vy += (vy - a.vy) * Math.min(1, dt * 1.2);
      // held up for a few seconds: try another depth; only turn round if that fails too, and rarely
      a.turnCd = (a.turnCd || 0) - dt; a.checkT = (a.checkT || 0) + dt;
      if (a.checkT > 4) { const stuck = a.stage !== 'leaving' && a.x0 != null && Math.abs(a.x - a.x0) < d.v; a.stuck = stuck ? (a.stuck || 0) + 1 : 0; if (stuck) a.laneT = 0; if (a.stuck > 1 && a.turnCd <= 0) { a.dir *= -1; a.turnCd = 20; a.stuck = 0; } a.checkT = 0; a.x0 = a.x; }
      a.x += a.vx * dt; a.y = U.clamp(a.y + a.vy * dt, 80, E.h - 150);
      if (a.stage !== 'leaving') { if (a.x < 100) a.dir = 1; if (a.x > E.w - 100) a.dir = -1; }
    }
    function update(dt) {
      quip -= dt; const m = E.mouse; rotate(dt);
      for (const a of list) { if (a.stage === 'off') continue;
        const dist = m.power > 0.2 ? Math.hypot(m.x - a.x, m.y - a.y) : 1e9, near = dist < a.d.r + 50;
        a.t += dt; a.boost = Math.max(0, a.boost - dt * 0.8); a.flash = Math.max(0, a.flash - dt * 1.2);
        a.ph += dt * a.d.beat * (1 + a.boost);
        a.spin += dt * (0.22 + a.boost * 4);
        const lx = dist < 600 ? (m.x - a.x) / dist * a.dir : 1, ly = dist < 600 ? (m.y - a.y) / dist : 0;
        a.lookX += (lx - a.lookX) * Math.min(1, dt * 4); a.lookY += (ly - a.lookY) * Math.min(1, dt * 4);
        if (a.d.floor) walk(a, dt, near && a.d.id === 'strider');
        else { if (near && a.d.id !== 'periscope' && a.d.id !== 'halo') { if ((a.x - m.x) * a.dir > 0) a.vx += a.dir * 120 * dt; a.vy += (a.y < m.y ? -1 : 1) * 170 * dt; } swim(a, dt); }
        a.flip += Math.sign(a.dir - a.flip) * Math.min(Math.abs(a.dir - a.flip), dt * 5);
        if (near && a.d.id === 'halo') a.flash = Math.min(1, a.flash + dt * 4);
        if (near) speak(a, 12);
        if (a.d.id === 'hunter') { // small fish drift to the lures... then think better of it
          const c = a.t % 14; a.luring = c < 6 ? 1 : 0;
          const lure = a.x + a.dir * 58;
          for (const f of host.fish()) { if (f.kind !== 'glass' && f.kind !== 'minnow') continue; const dx = lure - f.x, dy = a.y - 36 - f.y, dd = Math.hypot(dx, dy) || 1; if (dd > 220) continue; if (a.luring) { f.vx += dx / dd * 60 * dt; f.vy += dy / dd * 60 * dt; } else if (c < 6.6) { f.vx -= dx / dd * 500 * dt; f.vy -= dy / dd * 500 * dt; } }
          if (c >= 6 && c < 6 + dt) a.flash = 1;
        }
      }
    }
    const HAZE = { ribbon: 'rgba(120,255,230,A)', triskel: 'rgba(180,140,255,A)', nautiloid: 'rgba(140,215,255,A)', halo: 'rgba(255,140,230,A)', periscope: 'rgba(90,240,220,A)', comb: 'rgba(150,210,255,A)', hunter: 'rgba(180,130,255,A)', blossom: 'rgba(255,130,170,A)' };
    function body(g, a) {
      g.save();
      if (a.d.id === 'strider') { g.globalAlpha = a.fade; a.d.draw(g, a); g.restore(); return; }
      g.globalAlpha = a.fade; g.translate(a.x, a.y);
      const night = host.night(), hz = HAZE[a.d.id];
      if (night > 0 && hz) { g.globalCompositeOperation = 'lighter'; U.glow(g, 0, 0, a.d.r * 1.7, hz, night * (0.38 + 0.08 * Math.sin(a.t * 1.6))); g.globalCompositeOperation = 'source-over'; }
      const fl = Math.abs(a.flip) < 0.3 ? (a.flip < 0 ? -0.3 : 0.3) : a.flip;
      if (a.d.id !== 'triskel' && a.d.id !== 'halo') { g.scale(fl, 1); g.rotate(U.clamp(a.vy / 160, -0.3, 0.3)); }
      a.d.draw(g, a); g.restore();
    }
    const draw = (g, floor) => { for (const a of list) if (a.stage !== 'off' && !!a.d.floor === floor && a.fade > 0.02) body(g, a); };
    function click(x, y) {
      const a = list.find((q) => q.stage !== 'off' && q.fade > 0.5 && Math.hypot(x - q.x, y - q.y) < q.d.r);
      if (!a) return false;
      poke(a, x, y); quip = -1; speak(a, 6); return true;
    }
    return { init, update, draw, click, list: () => list };
  };
})();

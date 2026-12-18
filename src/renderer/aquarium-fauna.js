'use strict';
// The Aquarium's alien fauna. Small animals (fish, shoals, jellies, crabs) are baked into short animation
// flipbooks, so each costs ONE drawImage per frame. The big ones are painted in detail once and then bent
// slice by slice, so they swim with their whole body instead of sliding about.
const AquariumFauna = (() => {
  const TAU = Math.PI * 2;
  const P = (d) => new Path2D(d);
  const fill = (g, d, f) => { g.fillStyle = f; g.fill(P(d)); };
  const stroke = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(P(d)); };
  const C = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, TAU); g.fillStyle = f; g.fill(); };
  const O = (g, x, y, rx, ry, f, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU); g.fillStyle = f; g.fill(); };
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; };
  const soft = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const line = (g, x0, y0, x1, y1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  // coloured iris, clear pupil, thin lid rim, one soft glint
  const eye = (g, x, y, k = 1.6, iris = '#e8b84e') => { const r = k * 1.12; C(g, x, y, r + 0.35, 'rgba(12,14,32,.7)'); C(g, x, y, r, iris); C(g, x + r * 0.08, y, r * 0.56, '#0c0b12'); C(g, x - r * 0.26, y - r * 0.32, r * 0.22, 'rgba(255,255,255,.9)'); };
  const spr = (x0, y0, x1, y1, k, fn) => { const c = U.cache(Math.ceil((x1 - x0) * k), Math.ceil((y1 - y0) * k), (g) => { g.scale(k, k); g.translate(-x0, -y0); fn(g); }, true); return { c, x: x0, y: y0, w: c.width / k, h: c.height / k }; };
  const put = (g, s) => g.drawImage(s.c, s.x, s.y, s.w, s.h);
  const turned = (g, s, px, py, a, sx = 1, sy = 1) => { g.save(); g.translate(px, py); g.rotate(a); g.scale(sx, sy); g.translate(-px, -py); put(g, s); g.restore(); };
  function strand(g, x0, y0, cx, cy, x1, y1, w, col, ph, amp) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, y0);
    for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t, s = Math.sin(ph - t * 4.5) * amp * t; g.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x1 + s * 0.35, u * u * y0 + 2 * u * t * cy + t * t * y1 + s); }
    g.stroke();
  }
  // n poses of fn(g, q), q running 0..2PI, packed into one canvas
  function book(x0, y0, x1, y1, n, k, fn) {
    const w = x1 - x0, h = y1 - y0, fw = Math.ceil(w * k), fh = Math.ceil(h * k), cols = Math.min(n, 6);
    const c = U.cache(fw * cols, fh * Math.ceil(n / cols), (g) => { for (let i = 0; i < n; i++) { g.save(); g.translate((i % cols) * fw, Math.floor(i / cols) * fh); g.beginPath(); g.rect(0, 0, fw, fh); g.clip(); g.scale(k, k); g.translate(-x0, -y0); fn(g, i / n * TAU); g.restore(); } }, true);
    return { draw(g, q) { let i = Math.floor(q / TAU * n) % n; if (i < 0) i += n; g.drawImage(c, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh, x0, y0, fw / k, fh / k); } };
  }
  // swim by bending: vertical slices of a sprite sheared along wave(x), so the outline stays continuous
  function bend(g, s, wave, step = 14) {
    const k = s.c.width / s.w, end = s.x + s.w;
    for (let x = s.x; x < end - 0.5; x += step) {
      const w = Math.min(step, end - x), y0 = wave(x), y1 = wave(x + w);
      g.save(); g.transform(1, (y1 - y0) / w, 0, 1, x, y0); g.drawImage(s.c, (x - s.x) * k, 0, Math.min(w * k, s.c.width - (x - s.x) * k), s.c.height, 0, s.y, w + 0.6, s.h); g.restore();
    }
  }

  return function make() {
    const sp = (fn, x0 = -34, y0 = -30, x1 = 30, y1 = 30) => spr(x0, y0, x1, y1, 2, fn);
    const fork = (col, x, len, h) => sp((g) => { fill(g, `M${x} 0L${x - len} ${-h}Q${x - len * 0.45} 0 ${x - len} ${h}Z`, col); for (const k of [-0.6, 0, 0.6]) line(g, x, 0, x - len * (k ? 0.85 : 0.55), h * k, 'rgba(255,255,255,.4)', 0.7); });

    // ---------------------------------------------------------------- the small species
    const K = {};
    function add(name, o) {
      o.n = (o.n || 20) * 2;
      const [x0, y0, x1, y1] = o.box || [-34, -24, 28, 24];
      K[name] = { rate: o.rate || 0.8, size: o.size, b: book(x0, y0, x1, y1, o.n, 1.7, (g, q) => {
        if (o.under) o.under(g, q);
        if (o.tail) turned(g, o.tail, o.pivot, 0, Math.sin(q) * 0.3, 0.86 + 0.14 * Math.cos(q * 2));
        if (o.body) put(g, o.body);
        if (o.over) o.over(g, q);
      }) };
    }
    const body = (g, d, stops, y0, y1) => { fill(g, d, lin(g, 0, y0, 0, y1, stops)); };

    add('glass', { pivot: -12, tail: fork('rgba(190,240,255,.55)', -12, 10, 7), body: sp((g) => { fill(g, 'M4 -5Q-4 -12 -10 -8L-7 -3Z', 'rgba(190,240,255,.5)');
      const b = 'M17 0C13 -5 5 -7 -3 -5L-13 -1L-13 1L-3 5C5 7 13 5 17 0Z'; body(g, b, ['rgba(120,230,255,.75)', 'rgba(225,250,255,.3)', 'rgba(130,230,230,.7)'], -7, 7); stroke(g, b, 'rgba(235,255,255,.75)', 0.7);
      stroke(g, 'M10 0L-13 0', '#ff4f9a', 1.3); for (let x = -10; x < 8; x += 3) stroke(g, `M${x} 0l-1.6 -3.6M${x} 0l-1.6 3.6`, 'rgba(255,110,170,.75)', 0.6); eye(g, 12, -1); }) });

    add('comet', { box: [-54, -16, 26, 16], under: (g, q) => { for (const s of [-1, 1]) { const y = s * 8 + Math.sin(q + s) * 2.5; strand(g, -15, s, -32, s * 5, -48, y, 1, 'rgba(150,240,255,.8)', q + s, 3.5); C(g, -48, y + Math.sin(q + s - 4.5) * 3.5, 1.3, '#ff8ad8'); } },
      body: sp((g) => { body(g, 'M22 0C14 -4 2 -5 -8 -3L-18 -0.6L-18 0.6L-8 3C2 5 14 4 22 0Z', ['#1c62d8', '#58d8ff', '#f4ffff'], -5, 5); stroke(g, 'M14 -0.4L-14 0', '#fff06a', 1.1); fill(g, 'M2 -4L-6 -10L-7 -3Z', 'rgba(255,130,210,.85)'); fill(g, 'M4 2L-3 8L-1 3Z', 'rgba(255,130,210,.85)'); eye(g, 14, -0.8, 1.5); }) });

    add('minnow', { pivot: -12, tail: fork('#ffb02a', -12, 11, 8), body: sp((g) => { fill(g, 'M5 -7Q-2 -14 -10 -9L-7 -4Z', '#ff8a2a'); fill(g, 'M2 6Q-3 12 -9 9L-6 4Z', '#ff8a2a');
      body(g, 'M18 1C15 -6 6 -9 -3 -7L-13 -2L-13 2L-3 7C7 9 15 6 18 1Z', ['#0a7a86', '#16c8b8', '#d8ffc8'], -9, 9); stroke(g, 'M10 -5Q13 0 10 5', 'rgba(5,40,50,.45)', 0.8); stroke(g, 'M18 2L14 3', 'rgba(5,30,40,.7)', 0.7); eye(g, 13, -1.4, 2); }),
      over: (g, q) => { for (let i = 0; i < 6; i++) { const on = Math.max(0, Math.sin(q - i * 0.8)); C(g, 9 - i * 4, 3.4 - Math.abs(i - 2) * 0.3, 0.9 + on * 0.7, on > 0.5 ? '#ffffff' : '#fff27a'); } } });

    const crossWing = sp((g) => { for (const s of [-1, 1]) { fill(g, `M4 ${s * 3}Q-6 ${s * 16} -18 ${s * 15}Q-10 ${s * 8} -6 ${s * 2}Z`, '#ff5ac8'); stroke(g, `M3 ${s * 3}Q-6 ${s * 15} -18 ${s * 15}`, '#ffd0f4', 0.8); fill(g, `M9 ${s * 3}Q4 ${s * 10} -3 ${s * 11}Q3 ${s * 6} 3 ${s * 3}Z`, '#48e8ff'); } });
    add('cross', { under: (g, q) => turned(g, crossWing, 0, 0, 0, 1, 0.65 + 0.35 * Math.sin(q)), body: sp((g) => { body(g, 'M20 0C16 -4 8 -5 0 -4.4L-14 -1.2L-18 0L-14 1.2L0 4.4C8 5 16 4 20 0Z', ['#6a1ac0', '#c04af0', '#ffd0ff'], -5, 5); for (let i = 0; i < 4; i++) stroke(g, `M${4 - i * 4} -3.4q-2 3.4 0 6.8`, 'rgba(60,8,90,.4)', 0.7); eye(g, 13.6, -0.8, 1.6); }) });

    add('perch', { pivot: -12, tail: fork('#ff5a1a', -12, 10, 9), body: sp((g) => { fill(g, 'M4 -11Q-4 -18 -11 -12L-5 -8Z', '#ff5a1a');
      const p = new Path2D(); p.addPath(P('M17 1C15 -8 8 -13 -1 -12C-8 -10 -11 -4 -13 -1L-13 1C-11 6 -8 11 0 12C9 13 15 8 17 1Z')); p.ellipse(-1, 0, 4.6, 5, 0, 0, TAU);
      g.fillStyle = lin(g, 0, -12, 0, 12, ['#e8381a', '#ff9a1a', '#ffee8a']); g.fill(p, 'evenodd'); g.strokeStyle = '#fff6b0'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(-1, 0, 4.8, 5.2, 0, 0, TAU); g.stroke();
      for (const a of [0.6, 1.5, 2.4, 3.9, 4.7, 5.5]) line(g, -1 + Math.cos(a) * 6.4, Math.sin(a) * 6.8, -1 + Math.cos(a) * 9, Math.sin(a) * 9.4, 'rgba(150,30,0,.4)', 1.1); stroke(g, 'M17 2L13.4 2.8', 'rgba(90,20,0,.7)', 0.7); eye(g, 11, -3, 1.8, '#48e0c0'); }) });

    add('leaf', { pivot: -17, tail: sp((g) => stroke(g, 'M-17 0Q-23 1 -26 5', '#4ab82a', 1.6)), body: sp((g) => { const b = 'M20 0C10 -12 -6 -13 -18 0C-6 12 10 11 20 0Z'; body(g, b, ['#1e9a4a', '#8ae03a', '#f4ff8a'], -12, 12);
      g.save(); g.clip(P(b)); stroke(g, 'M16 0Q0 -1.5 -18 0', '#fdffd0', 0.9); for (let i = 0; i < 4; i++) stroke(g, `M${8 - i * 6} -0.6q-3 -4 -8 -7M${8 - i * 6} -0.4q-3 4 -8 7`, 'rgba(253,255,208,.65)', 0.7); g.restore();
      for (const s of [-1, 1]) fill(g, `M2 ${s * 8}Q-4 ${s * 15} -12 ${s * 12}L-7 ${s * 7}Z`, 'rgba(190,240,90,.75)'); eye(g, 12.6, -2.4, 1.4, '#ff8a4a'); }) });

    add('shard', { pivot: -11, tail: sp((g) => fill(g, 'M-11 0L-23 -9L-18 0L-23 9Z', '#7af4ff')), body: sp((g) => { fill(g, 'M5 -8L-5 -16L-8 -6Z', '#ff9ae8'); body(g, 'M18 0L9 -7L-2 -10L-12 -3L-12 3L-2 9L9 7Z', ['#1a8ad8', '#3ae0f0', '#e8ffff'], -10, 10);
      for (const [d, c] of [['M9 -7L4 0L-2 -10Z', 'rgba(255,255,255,.4)'], ['M-2 -10L4 0L-5 0Z', 'rgba(160,60,230,.35)'], ['M4 0L9 7L-2 9Z', 'rgba(255,90,200,.3)'], ['M-5 0L-2 9L-12 3Z', 'rgba(255,255,255,.3)'], ['M9 -7L18 0L4 0Z', 'rgba(255,255,255,.2)']]) { fill(g, d, c); stroke(g, d, 'rgba(255,255,255,.55)', 0.5); } stroke(g, 'M18 0.8L14 1.8', 'rgba(8,40,60,.7)', 0.7); eye(g, 11, -2.2, 1.7, '#ff7ab8'); }),
      over: (g, q) => { const k = Math.sin(q); if (k > 0.7) { const a = (k - 0.7) * 3; line(g, -2, -11, -2, -1, `rgba(255,255,255,${a})`, 0.9); line(g, -7, -6, 3, -6, `rgba(255,255,255,${a})`, 0.9); } } });

    const emberTail = [-1, 1].map((s) => sp((g) => { stroke(g, `M-9 ${s * 1.5}Q-17 ${s * 3} -21 ${s * 7}`, '#ff4a2a', 2.4); fill(g, `M-20 ${s * 6.4}L-30 ${s * 6}Q-27 ${s * 10} -28 ${s * 14}Z`, '#ffd23a'); }));
    add('ember', { under: (g, q) => { turned(g, emberTail[0], -9, 0, Math.sin(q) * 0.28); turned(g, emberTail[1], -9, 0, -Math.sin(q) * 0.28); },
      body: sp((g) => { fill(g, 'M6 -6Q-1 -14 -9 -10L-6 -3Z', '#ffb21a'); body(g, 'M16 0C14 -6 5 -8 -3 -6L-11 -2L-11 2L-3 6C5 8 14 6 16 0Z', ['#d80a3a', '#ff4a2a', '#ffc04a'], -8, 8); for (let i = 0; i < 5; i++) C(g, 7 - i * 3.6, -0.4 + (i % 2), 0.8, '#fff6a0'); stroke(g, 'M16 1.4L12.6 2.2', 'rgba(70,0,10,.7)', 0.7); eye(g, 11, -1.8, 1.7, '#8ae8ff'); }) });

    const spines = sp((g) => { for (let i = 0; i < 18; i++) { const a = i * TAU / 18, c = Math.cos(a), s = Math.sin(a); line(g, c * 12, s * 11, c * 21, s * 20, '#e83a8a', 1.5); C(g, c * 21, s * 20, 1.4, '#fff27a'); } });
    add('puff', { size: (f) => 0.9 + (f.inflate - 1) * 0.45, under: (g, q) => turned(g, spines, 0, 0, Math.sin(q) * 0.08, 0.82 + Math.sin(q) * 0.03, 0.82 + Math.sin(q) * 0.03), pivot: -14, tail: fork('#ff9ac8', -14, 9, 7),
      body: sp((g) => { O(g, 0, 0, 15, 14, lin(g, 0, -14, 0, 14, ['#d82a7a', '#ff7a6a', '#ffe0a8'])); for (let r = -1; r <= 1; r++) stroke(g, `M-13 ${r * 7}Q0 ${r * 10} 12 ${r * 5}`, 'rgba(120,10,60,.3)', 0.9); stroke(g, 'M15 3L11.6 3.6', 'rgba(90,8,36,.8)', 0.8); eye(g, 9, -3, 2.2, '#5ae0d0'); }) });

    add('nib', { pivot: -11, tail: sp((g) => fill(g, 'M-11 0C-15 -9 -24 -8 -22 0C-24 8 -15 9 -11 0Z', '#ff8a1a')), body: sp((g) => { fill(g, 'M6 -7Q3 -15 -2 -15Q0 -10 -2 -7ZM-3 -7Q-7 -14 -12 -13Q-9 -9 -10 -5Z', '#ff8a1a');
      const b = 'M16 1C15 -6 8 -9 0 -8L-12 -3L-12 3L0 8C8 9 14 6 16 1Z'; body(g, b, ['#ff6a0a', '#ffa41a', '#ffe36a'], -9, 9); g.save(); g.clip(P(b)); for (const x of [5, -4]) { fill(g, `M${x} -12q-4 12 0 24h4q-4 -12 0 -24Z`, '#2ae8e0'); } g.restore(); stroke(g, 'M16 2.4L12.6 3', 'rgba(90,30,0,.7)', 0.7); eye(g, 10.6, -2, 1.8, '#c8ff6a'); }) });

    add('veil', { box: [-46, -34, 30, 34], n: 24, rate: 0.5, pivot: -17, tail: fork('#ff6ad0', -17, 14, 11),
      under: (g, q) => { for (let i = 0; i < 6; i++) { const x = 12 - i * 5; strand(g, x, -8, x - 6, -24, x - 20, -28 + i * 1.5, 1.7, i % 2 ? '#fff0fa' : '#ff3aa8', q - i, 4); } for (let i = 0; i < 3; i++) strand(g, 8 - i * 6, 8, 2 - i * 6, 20, -14 - i * 6, 24 - i * 2, 1.4, '#ffa0dc', q - i * 1.4, 3.5); },
      body: sp((g) => { body(g, 'M24 1C20 -8 8 -11 -4 -9L-18 -3L-18 3L-4 9C10 11 20 8 24 1Z', ['#8a1ac8', '#ff2a8a', '#ffd0b0'], -11, 11); for (let i = 0; i < 5; i++) stroke(g, `M${12 - i * 6} -9q-4 9 0 18`, 'rgba(255,240,250,.65)', 1.2); stroke(g, 'M24 2.6L19 3.6', 'rgba(70,4,40,.8)', 0.9); eye(g, 16, -2.6, 2.6); }) });

    const curlFin = sp((g) => fill(g, 'M-5 -8Q-18 -10 -17 2Q-10 3 -5 -2Z', 'rgba(255,160,220,.75)'));
    for (const [name, spine, fin, stops, horn, tip, eyeC] of [
      ['curl', ['#1aa8c8', '#2ac8d8'], 'rgba(255,160,220,.75)', ['#7affe0', '#1ac8d8', '#2a6ad0'], '#7affe0', ['#ffe04a', '#ff7ac0'], '#ffb04a'],
      ['curlGold', ['#d8781a', '#f09a2a'], 'rgba(255,240,150,.8)', ['#ffe86a', '#ff9a2a', '#c8452a'], '#ffd23a', ['#7affea', '#fff2a8'], '#6ae0ff'],
      ['curlRose', ['#a82a9a', '#d040b0'], 'rgba(160,230,255,.75)', ['#ffb0e0', '#e0489a', '#6a2ab0'], '#ff9ad8', ['#aaffff', '#ffe04a'], '#c8ff6a']]) {
      const curlFin = sp((g) => fill(g, 'M-5 -8Q-18 -10 -17 2Q-10 3 -5 -2Z', fin));
      add(name, { box: [-22, -46, 22, 34], n: 24, rate: 0.6, under: (g, q) => { let x = -1, y = 11, a = 1.9; for (let i = 0; i < 16; i++) { const nx = x + Math.cos(a) * 3, ny = y + Math.sin(a) * 3; line(g, x, y, nx, ny, spine[i % 2 ? 0 : 1], 4.6 - i * 0.26); x = nx; y = ny; a += 0.12 + i * 0.022 + Math.sin(q) * 0.012; } turned(g, curlFin, -5, -6, Math.sin(q * 2) * 0.2); },
        body: spr(-20, -46, 22, 16, 2, (g) => { body(g, 'M-6 -24C4 -32 14 -26 12 -18C16 -16 18 -13 15 -11C9 -13 6 -12 3 -10C10 -2 8 10 -1 13C-7 8 -9 -2 -5 -10C-10 -14 -11 -20 -6 -24Z', stops, -28, 12); stroke(g, 'M-4 -28Q-8 -37 -14 -38M0 -29Q0 -38 -4 -42', horn, 1.4); C(g, -14, -38, 1.7, tip[0]); C(g, -4, -42, 1.7, tip[1]); for (let i = 0; i < 4; i++) stroke(g, `M-5 ${-6 + i * 5}Q1 ${-3 + i * 5} 6 ${-7 + i * 5}`, 'rgba(255,240,140,.7)', 0.9); eye(g, 4, -20, 2.2, eyeC); }) });
    }

    add('wheel', { box: [-32, -36, 28, 36], pivot: -14, tail: fork('#ffd23a', -14, 12, 9), body: sp((g) => { fill(g, 'M4 -14C2 -28 -10 -34 -22 -30C-12 -26 -10 -18 -8 -12ZM4 14C2 28 -10 34 -22 30C-12 26 -10 18 -8 12Z', '#ffd23a');
      O(g, 0, 0, 16, 17, lin(g, 0, -17, 0, 17, ['#2436d8', '#3a8aff', '#9af0ff'])); for (const r of [5, 9.5, 14]) { g.strokeStyle = '#ffe86a'; g.lineWidth = 1.5; g.beginPath(); g.arc(-3, 0, r, -2.2, 2.2); g.stroke(); } fill(g, 'M13 -7L23 1L13 8Z', '#3a8aff'); stroke(g, 'M22 2L18 3', 'rgba(8,14,70,.75)', 0.8); eye(g, 12, -3, 2.2); }, -34, -36, 30, 36) });

    add('jet', { box: [-36, -18, 24, 18], pivot: -12, under: (g, q) => { const k = (q / TAU) % 1; for (const s of [-1, 1]) C(g, -16 - k * 14, s * 7.6, 1 + k * 2, `rgba(235,255,255,${0.75 * (1 - k)})`); },
      body: sp((g) => { for (const s of [-1, 1]) { fill(g, `M2 ${s * 4}L-12 ${s * 10}L-14 ${s * 5}L-4 ${s * 2}Z`, '#1ae8c0'); O(g, -13, s * 7.6, 2.4, 2.8, '#0a5a60'); } body(g, 'M19 0C14 -7 2 -8 -8 -4L-10 0L-8 4C2 8 14 7 19 0Z', ['#e8a800', '#ffdc2a', '#fffbc0'], -8, 8); stroke(g, 'M6 -6.4Q9 0 6 6.4M-1 -6.4Q2 0 -1 6.4', 'rgba(200,60,10,.6)', 1.2); eye(g, 12, -1.6, 1.9, '#4ad0ff'); }) });

    add('beacon', { box: [-32, -22, 36, 14], pivot: -13, tail: fork('#7a4aff', -13, 11, 8), body: sp((g) => { fill(g, 'M-2 -6Q-8 -14 -16 -11L-12 -3Z', '#c04aff'); body(g, 'M28 1L12 -2C8 -7 -2 -8 -14 -2L-14 2C-2 8 8 8 12 4L28 3Z', ['#3a2ae0', '#4a9aff', '#d8f4ff'], -8, 8); stroke(g, 'M10 -3Q13 1 10 5', 'rgba(10,16,90,.45)', 0.8); eye(g, 8, -1.6, 2, '#ffd23a'); }, -34, -22, 36, 14),
      over: (g, q) => { const y = -11 + Math.sin(q) * 2.5; strand(g, 6, -6, 14, -20, 30, y, 1.1, '#b8d8ff', 0, 0); soft(g, 30, y, 7, '255,214,90', 0.8 + 0.2 * Math.sin(q * 2)); C(g, 30, y, 2.3, '#fff2a8'); } });

    const boom = sp((g) => { body(g, 'M20 0C12 -6 0 -8 -8 -20C-9 -12 -6 -5 -4 0C-6 5 -9 12 -8 20C0 8 12 6 20 0Z', ['#ff8a2a', '#ff2a6a', '#8a1ab8'], -18, 18); stroke(g, 'M14 -1Q2 -5 -7 -17M14 1Q2 5 -7 17', '#ffe8a0', 1); for (let i = 0; i < 3; i++) C(g, 8 - i * 4.4, 0, 1.2, '#aaffff'); eye(g, 13, -1.6, 1.7, '#c8ff6a'); });
    add('boom', { under: (g, q) => turned(g, boom, 0, 0, 0, 1, 0.78 + 0.22 * Math.sin(q)) });

    add('flare', { pivot: -13, tail: fork('#ff3a9a', -13, 16, 12), body: sp((g) => { fill(g, 'M8 -8Q0 -22 -16 -16Q-8 -12 -8 -6ZM6 8Q0 18 -11 15L-6 6Z', '#ff3a9a'); const b = 'M19 0C16 -8 6 -11 -2 -9L-14 -3L-14 3L-2 9C6 11 16 8 19 0Z'; body(g, b, ['#ff9a00', '#ffd800', '#fff9b0'], -10, 10); g.save(); g.clip(P(b)); for (const x of [2, -6]) fill(g, `M${x} -13q-5 13 0 26h3q-5 -13 0 -26Z`, '#ff5a2a'); g.restore(); stroke(g, 'M19 1.6L15 2.4', 'rgba(120,50,0,.7)', 0.7); eye(g, 12, -2.4, 2.1, '#4ae0ff'); }) });

    add('prism', { pivot: -14, tail: fork('#b86aff', -14, 14, 11), body: sp((g) => { fill(g, 'M6 -10C0 -20 -10 -19 -14 -12L-7 -7Z', '#2affc8'); const b = 'M18 1C17 -8 8 -13 -2 -11L-15 -3L-15 3L-2 11C9 13 17 8 18 1Z'; body(g, b, ['#00b8a8', '#20e8d0', '#ff8ad8'], -12, 12); g.save(); g.clip(P(b)); for (let i = 0; i < 9; i++) C(g, -9 + (i % 3) * 7, -6 + Math.floor(i / 3) * 6, 1.6, i % 2 ? '#fff27a' : '#7a3aff'); g.restore(); stroke(g, 'M18 2.4L14 3', 'rgba(0,50,60,.7)', 0.7); eye(g, 11, -3, 2.2, '#ff9a3a'); }) });

    function fish(g, f) {
      const s = K[f.skin || f.kind]; if (!s) return;
      if (s.size) { const z = s.size(f); g.scale(z, z); }
      s.b.draw(g, f.ph * s.rate);
    }

    // ---------------------------------------------------------------- tiny shoaling fish (three colours)
    const tiny = [['#00d8ff', '#ff3a8a'], ['#ffb400', '#ff4a2a'], ['#7aff3a', '#c04aff']].map(([a, b]) => book(-13, -6, 10, 6, 24, 2.2, (g, q) => {
      g.save(); g.translate(-5, 0); g.scale(0.7 + 0.3 * Math.cos(q), 1); fill(g, 'M0 0L-7 -4.4L-5 0L-7 4.4Z', b); g.restore();
      fill(g, 'M9 0C6 -3.6 -1 -3.8 -6 -0.8L-6 0.8C-1 3.8 6 3.6 9 0Z', lin(g, 0, -3.5, 0, 3.5, [a, a, '#ffffff'])); stroke(g, 'M6 -0.6L-5 0', b, 1.2); C(g, 5.6, -0.9, 1.25, '#f8f8ff'); C(g, 5.9, -0.9, 0.8, '#0c0b12');
    }));

    // ---------------------------------------------------------------- jellyfish: scalloped bell, frilled arms, fine tentacles
    const jellies = {};
    for (const hue of [300, 190, 330, 260]) {
      const c = (l, a, dh = 0) => `hsla(${hue + dh},95%,${l}%,${a})`, w = 28, h = 25;
      const bell = spr(-44, -44, 44, 14, 2, (g) => {
        soft(g, 0, -10, 40, '255,255,255', 0.12);
        g.beginPath(); g.moveTo(-w, 3); g.bezierCurveTo(-w * 1.04, -h * 0.9, -w * 0.55, -h * 1.25, 0, -h * 1.25); g.bezierCurveTo(w * 0.55, -h * 1.25, w * 1.04, -h * 0.9, w, 3); for (let i = 1; i <= 10; i++) { const x = w - i * w * 0.2; g.quadraticCurveTo(x + w * 0.1, 8, x, 3); } g.closePath();
        const gr = g.createRadialGradient(0, -h * 0.35, 2, 0, -h * 0.35, w * 1.25); gr.addColorStop(0, c(96, 0.88)); gr.addColorStop(0.35, c(74, 0.6)); gr.addColorStop(0.8, c(62, 0.45)); gr.addColorStop(1, c(84, 0.85)); g.fillStyle = gr; g.fill(); g.strokeStyle = c(92, 0.85); g.lineWidth = 1; g.stroke();
        for (let i = -3; i <= 3; i++) stroke(g, `M0 ${-h * 1.2}Q${i * w * 0.24} ${-h * 0.8} ${i * w * 0.3} 2`, c(94, 0.3), 0.8);
        for (let i = 0; i < 4; i++) { const x = -w * 0.3 + i * w * 0.2, y = -h * 0.42 - (i === 1 || i === 2 ? 4 : 0); g.strokeStyle = c(90, 0.9, 40); g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, w * 0.11, 0.3, Math.PI * 1.8); g.stroke(); }
        O(g, -w * 0.34, -h * 0.82, w * 0.22, h * 0.16, 'rgba(255,255,255,.5)', -0.5);
        for (let i = 0; i <= 10; i++) C(g, -w + i * w * 0.2, 3, 1.2, c(94, 0.95, 50));
      });
      jellies[hue] = { bell, thread: c(82, 0.6), arm: c(76, 0.62, 25) };
    }
    function jelly(g, hue, q) {
      const j = jellies[hue], p = Math.sin(q), w = 28 * (1 + p * 0.13);
      for (let i = 0; i < 9; i++) { const x = -w * 0.9 + i * w * 0.225; strand(g, x, 3, x * 1.15, 40, x * (0.7 - p * 0.15), 76 + (i % 3) * 14, 0.8, j.thread, q * 2 - i * 0.6, 5); }
      for (const [dx, len, ph] of [[-7, 62, 0], [2, 76, 2], [9, 56, 4]]) { // frilled oral arms: smooth ribbons
        const pt = (k, side) => [dx * (1 - k * 0.3) + Math.sin(q * 2 - k * 4 + ph) * 7 * k + side * (1 - k) * 4.4, 2 + len * k];
        g.beginPath(); for (let i = 0; i <= 12; i++) { const [x, y] = pt(i / 12, -1); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = 12; i >= 0; i--) g.lineTo(...pt(i / 12, 1)); g.fillStyle = j.arm; g.fill();
      }
      g.save(); g.scale(1 + p * 0.13, 1 - p * 0.12); put(g, j.bell); g.restore();
    }

    // ---------------------------------------------------------------- crabs, star, hermit
    const crabBook = book(-30, -30, 30, 8, 36, 2, (g, q) => {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = q + i * 2.1 + (s > 0 ? Math.PI : 0), up = Math.max(0, Math.sin(ph)) * 3, sw = Math.cos(ph) * 2.4, kx = s * (15 + i * 3), ky = -12 + i * 2 - up; line(g, s * 8, -8 + i, kx, ky, '#b01a5a', 2.8); line(g, kx, ky, s * (19 + i * 4) + sw, 4 - up, '#ff4a7a', 1.9); C(g, kx, ky, 1.6, '#ff8aa0'); }
      for (const [s, big] of [[-1, 1], [1, 0.75]]) { const lift = Math.sin(q + (s > 0 ? 1.6 : 0)) * 2, x = s * 17, y = -18 - lift; line(g, s * 9, -11, x, y, '#d82a68', 3.4); g.save(); g.translate(x, y); g.scale(s * big, big); fill(g, 'M-2 2C-2 -9 9 -12 12 -5L5 -5L11 -1C7 6 1 6 -2 2Z', lin(g, 0, -10, 0, 5, ['#ffb06a', '#ff3a6a'])); stroke(g, 'M2 -8Q7 -9 10 -6', '#ffe0c0', 1); g.restore(); }
      fill(g, 'M-14 -8L-10 -17L-3 -19L4 -19L11 -16L14 -8L8 -3L-8 -3Z', lin(g, 0, -19, 0, -3, ['#ff9a5a', '#ff3a6a', '#8a1a6a']));
      stroke(g, 'M-10 -16L-3 -12L4 -12L11 -15M-3 -12L-7 -4M4 -12L8 -4', 'rgba(255,220,190,.55)', 0.8); for (const [x, y] of [[-7, -10], [0, -16], [7, -10], [0, -7]]) C(g, x, y, 1.3, '#7affea');
      for (const s of [-1, 1]) { line(g, s * 3, -18, s * 5, -24, '#d82a68', 1.6); eye(g, s * 5, -25, 1.7, '#c8ff6a'); }
    });
    const starBook = book(-20, -24, 20, 10, 48, 2, (g, q) => {
      const arm = []; for (let i = 0; i <= 50; i++) { const a = -Math.PI / 2 + i / 50 * TAU, k = Math.pow(Math.abs(Math.cos((i / 50) * TAU * 2.5)), 2.2), r = 5 + 11 * k * (1 + 0.08 * Math.sin(q + Math.floor(i / 10) * 1.3)); arm.push([Math.cos(a) * r, Math.sin(a) * r * 0.82 - 6]); }
      g.beginPath(); arm.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = lin(g, 0, -20, 0, 8, ['#8affc8', '#1ac8b0', '#106a90']); g.fill(); g.strokeStyle = '#c8ffe8'; g.lineWidth = 0.8; g.stroke();
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; for (let j = 1; j <= 3; j++) C(g, Math.cos(a) * j * 3.6, Math.sin(a) * j * 3 - 6, 1.7 - j * 0.3, Math.sin(q - j) > 0.3 ? '#fffbd0' : '#ffd04a'); } C(g, 0, -6, 2.4, '#ff6ab0');
    });
    const hermitBook = book(-28, -36, 36, 8, 36, 2, (g, q) => {
      for (let i = 0; i < 3; i++) { const ph = q + i * 2.2, up = Math.max(0, Math.sin(ph)) * 3, x = 8 + i * 5; line(g, 6 + i * 3, -8, x + 4, -11 - up, '#e8641a', 2.6); line(g, x + 4, -11 - up, x + 6 + Math.cos(ph) * 2.5, 3 - up, '#ffa03a', 1.8); }
      fill(g, 'M8 -6C10 -14 18 -16 23 -11C24 -6 16 -3 8 -6Z', lin(g, 0, -16, 0, -4, ['#ffc04a', '#ff6a2a'])); fill(g, 'M19 -9C27 -14 32 -9 30 -4L25 -6L28 -2C24 1 19 -2 19 -9Z', '#ff8a2a');
      for (const [x, y] of [[16, -22], [22, -20]]) { line(g, x - 2, -12, x, y, '#ff8a2a', 1.4); eye(g, x, y, 1.6, '#7aeaff'); }
      fill(g, 'M14 -6C16 -28 -8 -36 -19 -24C-30 -12 -22 3 -4 3C6 3 12 0 14 -6Z', lin(g, -18, -30, 8, 2, ['#c8fff8', '#48c8e8', '#6a3ac8']));
      stroke(g, 'M10 -7C8 -24 -14 -26 -18 -13C-20 -2 -6 0 -3 -7C-1 -14 -11 -16 -12 -10', '#e8ffff', 1.8); for (const [x, y, h] of [[-12, -27, 8], [-20, -20, 7], [-2, -30, 6]]) fill(g, `M${x - 3} ${y + 2}L${x - h * 0.6} ${y - h}L${x + 3} ${y}Z`, '#ff8ae0');
    });

    // ---------------------------------------------------------------- reef reaver (in place of the shark)
    const reaver = spr(-150, -72, 118, 66, 2.4, (g) => {
      const tail = 'M-96 -4C-112 -12 -124 -40 -146 -62C-132 -32 -126 -14 -124 0C-126 14 -132 30 -144 48C-122 36 -108 14 -96 5Z';
      fill(g, tail, lin(g, -146, 0, -96, 0, ['#48d8d0', '#1c5a78', '#163a5c'])); for (let i = 0; i < 7; i++) stroke(g, `M-102 ${-3 + i}Q-120 ${-20 + i * 7} ${-138 + Math.abs(i - 3) * 2} ${-50 + i * 16}`, 'rgba(170,245,250,.3)', 0.8);
      fill(g, 'M26 14C10 36 -14 54 -40 60C-20 42 -12 28 -14 12Z', '#0f2c48'); // far pectoral
      const dorsal = 'M22 -26C8 -50 -10 -66 -32 -70C-22 -52 -22 -38 -34 -20Z';
      fill(g, dorsal, lin(g, 0, -24, -24, -68, ['#183e60', '#2a7a90', '#6af0e0'])); for (let i = 0; i < 5; i++) stroke(g, `M${12 - i * 10} -26Q${-4 - i * 7} -46 ${-28 + i * 1} ${-66 + i * 9}`, 'rgba(180,250,255,.3)', 0.7);
      fill(g, 'M-54 -15C-60 -28 -70 -32 -78 -32C-72 -24 -72 -18 -76 -11Z', '#1c5a78'); fill(g, 'M-52 14C-60 26 -68 30 -76 30C-70 22 -70 16 -74 9Z', '#163a5c');
      const hull = 'M114 -2C106 -16 80 -28 46 -30C10 -33 -34 -22 -68 -12C-84 -8 -94 -6 -102 -5L-102 5C-84 7 -68 14 -44 20C-10 30 34 32 66 24C78 21 86 22 96 16C106 10 118 6 114 -2Z';
      fill(g, hull, lin(g, 0, -32, 0, 30, ['#0c1e40', '#1d4a70', '#3f8aa0', '#cfeee8']));
      g.save(); g.clip(P(hull));
      fill(g, 'M120 6C90 6 70 12 40 9C10 6 -20 16 -60 7L-104 3L-104 40L120 40Z', 'rgba(232,250,240,.82)');
      for (let i = 0; i < 9; i++) { const x = 34 - i * 15; fill(g, `M${x} -36C${x - 4} -20 ${x - 12} -10 ${x - 20} ${-2 + (i % 2) * 6}C${x - 8} -10 ${x + 2} -20 ${x + 9} -36Z`, 'rgba(6,14,36,.55)'); }
      for (let i = 0; i < 16; i++) { const x = 46 - i * 9, y = 1 + Math.sin(i * 0.7) * 2.4; soft(g, x, y, 4.4, '90,255,235', 0.75); C(g, x, y, 1.15, '#d8fffa'); }
      stroke(g, 'M108 -12C70 -34 10 -28 -66 -10', 'rgba(170,230,255,.32)', 2.4); // light from above
      stroke(g, 'M66 -26C54 -14 52 8 62 25', 'rgba(5,16,34,.4)', 1.4); g.restore();
      for (let i = 0; i < 3; i++) { stroke(g, `M${50 - i * 8} -14Q${43 - i * 8} -1 ${50 - i * 8} 12`, 'rgba(4,14,30,.75)', 2); stroke(g, `M${51.6 - i * 8} -13Q${45 - i * 8} -1 ${51.6 - i * 8} 11`, 'rgba(120,255,230,.75)', 0.8); }
      eye(g, 92, -9, 3, '#c89a48'); stroke(g, 'M112 -3l-3 -1.4', 'rgba(5,16,34,.6)', 1);
      const fin = 'M42 14C32 34 10 56 -22 68C-2 48 8 32 8 16Z'; fill(g, fin, lin(g, 36, 14, -18, 64, ['#2c6684', '#1a4668', '#58e0d8'])); for (let i = 0; i < 5; i++) stroke(g, `M${36 - i * 6} 17Q${16 - i * 4} ${36 + i * 2} ${-16 + i * 3} ${64 - i * 4}`, 'rgba(190,250,255,.3)', 0.7);
    });
    function hunter(g, ph) { bend(g, reaver, (x) => Math.sin(x * 0.02 + ph) * 13 * Math.pow(Math.max(0, (70 - x) / 215), 1.3), 12); }

    // ---------------------------------------------------------------- shellback (in place of the turtle)
    const paddle = spr(-42, -6, 8, 34, 2, (g) => { fill(g, 'M4 0C0 14 -18 30 -38 31C-28 22 -22 8 -8 -2Z', lin(g, 0, -4, -20, 30, ['#3ac8b8', '#1a6a8a'])); for (let i = 0; i < 5; i++) C(g, -6 - i * 6, 5 + i * 5, 1.6, '#e0fff0'); stroke(g, 'M2 1C-6 14 -20 26 -36 30', 'rgba(220,255,245,.55)', 0.9); });
    const shell = spr(-52, -52, 62, 20, 2, (g) => {
      fill(g, 'M26 -2C38 -12 54 -8 58 2C50 12 34 12 24 8Z', lin(g, 26, -10, 50, 12, ['#7ae0c8', '#2a7a90'])); stroke(g, 'M52 6Q58 14 56 19M46 9Q48 16 44 19', '#7ae0c8', 1.8); eye(g, 47, -1, 2.8, '#ffc23a'); eye(g, 39, -4, 1.8, '#ffc23a');
      fill(g, 'M-48 6C-42 -26 24 -32 34 0C22 12 -26 14 -48 6Z', lin(g, -10, -26, 6, 10, ['#b86ae0', '#6a3aa8', '#342466']));
      for (const [x, y] of [[-30, -10], [-12, -18], [8, -18], [22, -8]]) { O(g, x, y, 9, 6, 'rgba(255,200,255,.25)'); stroke(g, `M${x - 9} ${y + 2}q9 -10 18 0`, 'rgba(30,8,60,.5)', 1.1); }
      for (const [x, h, c] of [[-26, 16, '#ff5a8a'], [-4, 24, '#3affc8'], [16, 13, '#ffc02a']]) { stroke(g, `M${x} -20Q${x - 3} ${-20 - h * 0.6} ${x - 7} ${-22 - h * 0.8}M${x} -20Q${x + 1} ${-22 - h * 0.7} ${x + 2} ${-22 - h}M${x} -23Q${x + 6} ${-26 - h * 0.3} ${x + 9} ${-24 - h * 0.6}`, c, 2.6); C(g, x + 2, -22 - h, 2, '#fffbd0'); }
      fill(g, 'M-46 7C-24 16 16 15 33 2C24 18 -26 20 -46 7Z', '#d8f0c8'); });
    function shellback(g, ph) {
      const flap = (x, y, lag, amp, k) => { g.save(); g.translate(x, y); g.rotate(Math.sin(ph + lag) * amp); g.scale(k, k); put(g, paddle); g.restore(); };
      flap(20, -2, 1.4, 0.2, 0.75); flap(-28, 0, 2.4, 0.16, 0.6); put(g, shell); flap(18, 8, 0, 0.36, 1); flap(-30, 8, 1.1, 0.22, 0.7);
    }

    // ---------------------------------------------------------------- opal sunfish (in place of the mola)
    const tallFin = (up) => spr(-60, -92, 36, 12, 2.2, (g) => {
      const d = 'M24 8C20 -28 2 -66 -40 -90C-52 -84 -54 -80 -50 -76C-34 -52 -30 -24 -28 8Z';
      fill(g, d, lin(g, 0, 8, -40, -86, up ? ['#ff8a5a', '#ff4a9a', '#9a4aff'] : ['#ffb05a', '#ff5a8a', '#4a8aff']));
      g.save(); g.clip(P(d)); for (let i = 0; i < 9; i++) stroke(g, `M${20 - i * 6} 8Q${10 - i * 7} -34 ${-34 - i * 2.4} ${-92 + i * 9}`, 'rgba(255,240,220,.45)', 1); for (let i = 0; i < 14; i++) C(g, -36 + (i * 23 % 44), -70 + (i * 31 % 66), 1.5, 'rgba(255,255,255,.5)'); g.restore();
      stroke(g, 'M24 8C20 -28 2 -66 -40 -90', 'rgba(255,230,255,.8)', 1.4);
    });
    const finUp = tallFin(true), finDown = tallFin(false);
    const opalBody = spr(-72, -60, 74, 60, 2.2, (g) => {
      const d = 'M68 4C68 -8 60 -14 52 -22C38 -44 16 -54 -8 -53C-34 -50 -48 -36 -52 -20C-62 -18 -58 -8 -66 -4C-58 0 -62 6 -68 10C-58 12 -60 20 -52 22C-46 40 -30 52 -6 54C20 55 42 44 54 28C60 18 68 14 68 4Z';
      fill(g, d, lin(g, -10, -54, 16, 54, ['#4a3ac8', '#3a8ae8', '#5ae0d8', '#ffe8c8']));
      g.save(); g.clip(P(d));
      soft(g, 12, -16, 48, '255,140,210', 0.55); soft(g, -22, 24, 40, '255,190,90', 0.55); soft(g, 30, 20, 34, '200,255,240', 0.5);
      for (let i = 0; i < 46; i++) { const x = -46 + (i * 37 % 86), y = -40 + (i * 53 % 80), r = 1.2 + (i % 4) * 0.8; O(g, x, y, r * 1.3, r, i % 3 ? 'rgba(255,255,255,.35)' : 'rgba(60,30,140,.28)', 0.4); }
      stroke(g, 'M-50 -20C-38 -10 -38 12 -50 22', 'rgba(255,240,255,.6)', 2); for (let i = 0; i < 7; i++) stroke(g, `M-48 ${-16 + i * 6}L-68 ${-20 + i * 7.6}`, 'rgba(255,255,255,.45)', 1.1);
      stroke(g, 'M56 -16C36 -46 -10 -54 -40 -36', 'rgba(220,240,255,.4)', 2.4); g.restore();
      stroke(g, d, 'rgba(30,20,90,.35)', 1);
      stroke(g, 'M27 -20Q16 0 27 20', 'rgba(30,20,90,.4)', 1.6);
      stroke(g, 'M67.5 6Q63 6.6 60 5.6', 'rgba(30,20,90,.6)', 1.2);
      eye(g, 46, -10, 6.4, '#ffc23a'); stroke(g, 'M37 -17Q46 -23 55 -17', 'rgba(30,20,90,.45)', 1.4);
    });
    const opalPec = spr(-30, -14, 6, 14, 2.2, (g) => { fill(g, 'M0 0C-8 -12 -26 -12 -28 -2C-28 8 -12 12 0 0Z', 'rgba(255,190,220,.88)'); for (let i = -2; i <= 2; i++) stroke(g, `M-2 0L-24 ${i * 4 - 1}`, 'rgba(255,255,255,.55)', 0.8); });
    function moonveil(g, ph) {
      const a = Math.sin(ph) * 0.22;
      turned(g, finUp, -12, -46, -a * 0.5, 1, 1); // dorsal and anal fins scull together
      g.save(); g.translate(-12, 46); g.scale(1, -1); g.rotate(a * 0.5); g.translate(12, 46); put(g, finDown); g.restore();
      put(g, opalBody);
      g.save(); g.translate(20, 8); g.rotate(Math.sin(ph * 2) * 0.3); put(g, opalPec); g.restore();
    }

    // ---------------------------------------------------------------- sail ray (in place of the manta)
    const wing = (far) => spr(-84, -84, 56, 8, 2, (g) => {
      const d = 'M46 0C26 -14 6 -40 -26 -64C-44 -76 -62 -80 -80 -78C-60 -66 -54 -52 -58 -38C-52 -26 -54 -14 -62 0Z';
      fill(g, d, lin(g, 0, 0, -40, -78, far ? ['#12264e', '#2a3a78', '#6a4a9a'] : ['#1a3a70', '#3a68b0', '#c87ad0']));
      g.save(); g.clip(P(d)); for (let i = 0; i < 7; i++) stroke(g, `M${28 - i * 12} -2Q${4 - i * 10} -36 ${-70 + i * 6} ${-76 + i * 7}`, 'rgba(180,235,255,.28)', 1); if (!far) for (let i = 0; i < 12; i++) C(g, -44 + (i * 29 % 60), -8 - (i * 17 % 46), 1.6, '#9ffff0'); g.restore();
      stroke(g, 'M46 0C26 -14 6 -40 -26 -64C-44 -76 -62 -80 -80 -78', far ? 'rgba(160,170,240,.5)' : '#e8c8ff', 1.4);
    });
    const wingNear = wing(false), wingFar = wing(true);
    const rayBody = spr(-70, -20, 84, 20, 2, (g) => {
      fill(g, 'M62 -2C40 -18 -10 -16 -66 -2L-66 2C-10 18 40 16 62 6Z', lin(g, 0, -16, 0, 16, ['#16305e', '#3a70b8', '#d8f4f0']));
      fill(g, 'M56 -6C66 -12 76 -12 82 -6C74 -6 68 -3 62 0ZM56 8C66 13 76 13 80 8C72 8 68 5 62 4Z', '#3a68b0');
      for (let i = 0; i < 8; i++) C(g, 40 - i * 13, -3 + Math.sin(i) * 1.6, 1.8, '#a8fff0'); stroke(g, 'M62 4Q52 8 44 7', 'rgba(8,16,44,.65)', 1.1); eye(g, 50, -5, 2.8, '#d8a848');
    });
    function sailray(g, t) {
      const beat = Math.sin(t * 1.8);
      for (const s of [-1, 1]) strand(g, -62, s * 2, -96, s * 6, -138, s * 16, 1.8, '#8a78d0', t * 2 + s, 8);
      g.save(); g.translate(-6, 0); g.scale(0.9, -(0.55 + 0.3 * beat)); put(g, wingFar); g.restore();
      put(g, rayBody);
      g.save(); g.translate(0, 2); g.scale(1, 0.72 - 0.42 * beat); put(g, wingNear); g.restore();
    }

    // ---------------------------------------------------------------- two distant giants, painted through the caller's `giant`
    function colossi(giant) {
      const make = (w, h, fn) => { const c = giant(w, h, fn); return { c, x: -c.lw / 2, y: -c.lh / 2, w: c.lw, h: c.lh }; };
      // aurora whale: long, smooth, pleated throat, ribbons of light
      const A = make(680, 300, (g) => {
        fill(g, 'M70 30C50 76 -10 118 -90 130C-40 92 -30 60 -20 26Z', '#173a66');
        const d = 'M300 6C296 -30 240 -58 150 -62C50 -68 -70 -48 -170 -20C-210 -10 -240 -8 -262 -10C-290 -30 -318 -54 -336 -60C-322 -34 -316 -16 -300 -2C-316 10 -324 30 -334 52C-312 42 -288 22 -262 10C-226 14 -180 30 -110 50C-20 72 90 76 180 60C244 48 296 34 300 6Z';
        fill(g, d, lin(g, 0, -64, 0, 72, ['#14285c', '#2a5a9a', '#4a94c0', '#d8f0f4']));
        g.save(); g.clip(P(d));
        fill(g, 'M310 16C240 30 150 26 80 34C0 42 -100 30 -200 12L-200 90L310 90Z', '#d4ecf2');
        for (let i = 0; i < 9; i++) stroke(g, `M${292 - i * 9} ${20 + i * 6}C220 ${32 + i * 6} 100 ${34 + i * 6} ${-60 - i * 8} ${32 + i * 3}`, 'rgba(50,100,150,.45)', 2.2);
        for (const [off, col] of [[0, '120,255,220'], [16, '170,140,255']]) { stroke(g, `M250 ${-30 + off}C140 ${-6 + off} 40 ${-44 + off} -60 ${-14 + off}S-200 ${-10 + off * 0.4} -250 -4`, `rgba(${col},.35)`, 9); stroke(g, `M250 ${-30 + off}C140 ${-6 + off} 40 ${-44 + off} -60 ${-14 + off}S-200 ${-10 + off * 0.4} -250 -4`, `rgba(${col},.8)`, 2.2); }
        for (let i = 0; i < 70; i++) C(g, -200 + (i * 97 % 450), -50 + (i * 41 % 60), 1.4 + (i % 3), 'rgba(200,240,255,.55)');
        stroke(g, 'M280 -26C200 -60 40 -62 -120 -34', 'rgba(190,230,255,.4)', 5); g.restore();
        fill(g, 'M-40 -52C-58 -78 -80 -88 -102 -88C-88 -72 -88 -62 -96 -40Z', '#1e4a7c');
        eye(g, 238, -12, 8, '#ffcf6a');
        const flip = 'M130 26C112 76 56 124 -34 142C14 100 30 62 46 34Z'; fill(g, flip, lin(g, 110, 30, -20, 138, ['#2a5a94', '#4a90c0', '#c8ecf4']));
        for (let i = 0; i < 6; i++) C(g, 106 - i * 24 + 6, 44 + i * 17, 3.6 - i * 0.3, '#e8ffff');
      });
      // sail-crowned giant: tall translucent back sail, streaming barbels
      const B = make(760, 340, (g) => {
        for (let i = 0; i < 5; i++) stroke(g, `M${240 - i * 34} 30C${220 - i * 40} ${96 - i * 4} ${130 - i * 44} ${92 + i * 8} ${70 - i * 56} ${140 - i * 10}`, 'rgba(120,90,190,.85)', 6 - i * 0.6);
        const sail = 'M180 -48C150 -120 90 -160 30 -162C50 -140 40 -126 -10 -132C4 -112 -6 -100 -60 -100C-44 -84 -52 -72 -110 -60C-60 -44 60 -46 180 -48Z';
        fill(g, sail, lin(g, 0, -48, 0, -162, ['#3a2a72', '#8a5ac0', '#ffb0d8'])); for (let i = 0; i < 9; i++) stroke(g, `M${150 - i * 26} -50Q${110 - i * 26} ${-92 - (4 - Math.abs(i - 3)) * 6} ${40 - i * 20} ${-156 + i * 12}`, 'rgba(255,225,250,.45)', 1.6);
        const d = 'M330 14C322 -28 258 -58 170 -60C70 -64 -50 -50 -160 -24C-210 -12 -256 -8 -284 -8C-316 -26 -350 -54 -372 -62C-354 -32 -350 -14 -330 0C-350 14 -354 32 -370 56C-344 42 -316 24 -284 8C-240 16 -170 36 -90 54C10 76 140 80 230 62C292 48 334 40 330 14Z';
        fill(g, d, lin(g, 0, -64, 0, 76, ['#281a58', '#4a3a92', '#8a6ab8', '#f4d8e4']));
        g.save(); g.clip(P(d));
        fill(g, 'M340 24C260 42 160 34 60 46C-40 56 -150 30 -250 10L-250 100L340 100Z', '#efd8e6');
        for (let i = 0; i < 8; i++) stroke(g, `M${322 - i * 10} ${28 + i * 6}C240 ${40 + i * 6} 110 ${44 + i * 5} ${-70 - i * 10} ${36 + i * 3}`, 'rgba(110,70,140,.4)', 2.4);
        for (let i = 0; i < 13; i++) { const x = 210 - i * 36, y = -10 + Math.sin(i * 1.3) * 13; soft(g, x, y, 14, '255,190,130', 0.75); C(g, x, y, 3.6, '#fff0d0'); }
        for (let i = 0; i < 6; i++) stroke(g, `M${180 - i * 66} -60Q${150 - i * 66} -20 ${170 - i * 66} 8`, 'rgba(20,8,50,.35)', 5);
        stroke(g, 'M300 -28C230 -62 60 -64 -110 -36', 'rgba(230,200,255,.4)', 5); g.restore();
        eye(g, 262, -12, 8.6, '#8affd8');
        const flip = 'M140 34C118 84 60 122 -20 134C26 98 44 66 58 40Z'; fill(g, flip, lin(g, 120, 36, -10, 132, ['#4a3a92', '#8a6ac0', '#ffc0dc'])); for (let i = 0; i < 5; i++) stroke(g, `M${122 - i * 13} 40Q${90 - i * 22} ${84 + i * 6} ${-8 + i * 8} ${130 - i * 6}`, 'rgba(255,230,250,.35)', 1.4);
      });
      return [A, B];
    }
    // the tail end sways, the head stays steady
    const swimGiant = (g, s, t) => bend(g, s, (x) => Math.sin(x * 0.009 + t * 1.3) * 16 * Math.pow(Math.max(0, (180 - x) / 540), 1.4), 26);

    // ---------------------------------------------------------------- comet squid: crystal-tipped mantle, four glowing vanes
    const squidBody = spr(-16, -28, 62, 28, 2.4, (g) => {
      for (const s of [-1, 1]) { const vane = `M24 ${s * 7}Q14 ${s * 24} -6 ${s * 24}Q8 ${s * 14} 6 ${s * 6}Z`; fill(g, vane, lin(g, 24, 0, -6, s * 24, ['#2ae8d0', '#7a5aff'])); stroke(g, `M24 ${s * 7}Q14 ${s * 23} -6 ${s * 24}`, '#d8fff8', 0.9);
        fill(g, `M46 ${s * 5}Q40 ${s * 18} 26 ${s * 19}Q34 ${s * 11} 34 ${s * 6}Z`, 'rgba(255,110,210,.85)'); }
      const mantle = 'M-8 0C-6 -10 8 -13 24 -11C40 -9 50 -5 60 0C50 5 40 9 24 11C8 13 -6 10 -8 0Z';
      fill(g, mantle, lin(g, 0, -12, 0, 12, ['#4a1a9a', '#c83ab0', '#ffb0a0']));
      g.save(); g.clip(P(mantle)); for (let i = 0; i < 4; i++) stroke(g, `M${12 + i * 11} -14q-7 14 0 28`, 'rgba(255,230,120,.75)', 2); stroke(g, 'M2 -8Q26 -13 50 -4', 'rgba(255,230,255,.55)', 1.6); g.restore();
      fill(g, 'M56 -2L68 0L56 2Z', '#c8fff8'); for (let i = 0; i < 6; i++) C(g, 4 + i * 8, Math.sin(i * 2) * 3, 1.3, '#9ffff0');
      eye(g, 0, -3, 4.4, '#ffc23a');
    });
    function squid(g, t, squeeze) {
      for (let i = 0; i < 6; i++) { const y = -7 + i * 2.8; strand(g, -6, y * 0.7, -26, y * 1.9, -46 + (i % 2) * 6, y * (1.5 + squeeze) , 2.6, i % 2 ? '#ff7ac8' : '#8a5aff', t * 6 + i, 4); }
      for (const s of [-1, 1]) { const ex = -74, ey = s * 9 + Math.sin(t * 3 + s) * 5; strand(g, -6, s * 3, -40, s * 18, ex, ey, 1.6, '#c87ae8', t * 4 + s, 6); C(g, ex, ey + Math.sin(t * 4 + s - 4.5) * 6, 2.6, '#9ffff0'); }
      g.save(); g.scale(1 - squeeze * 0.12, 1 + squeeze * 0.14); put(g, squidBody); g.restore();
    }

    // ---------------------------------------------------------------- lantern cephalid (in place of the octopus)
    function cephalid(g, o, t) {
      const col = (l, a = 1) => `hsla(${o.hue},72%,${l}%,${a})`, pulse = Math.sin(t * 2.2);
      g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const side = i < 3 ? -1 : 1, spread = 0.3 + (i % 3) * 0.42; let x = side * (4 + (i % 3) * 5), y = -6, a = o.swim > 0 ? Math.PI / 2 + side * spread * 0.3 : Math.PI / 2 - side * (1.5 - spread);
        for (let s = 0; s < 8; s++) { const nx = x + Math.cos(a) * 6.4, ny = Math.min(10, y + Math.sin(a) * 6.4); line(g, x, y, nx, ny, col(40 + s * 3), 6.4 - s * 0.6); x = nx; y = ny; a += Math.sin(t * 2.2 + i * 1.7 + s * 0.6) * 0.32 - (o.swim > 0 ? 0 : side * 0.14); }
        C(g, x, y, 2.6, col(90));
      }
      for (const [x, y, rx, ry, rot, l] of [[-13, -24, 9, 17, -0.5, 44], [13, -24, 9, 17, 0.5, 44], [0, -30 - pulse, 12, 21 + pulse, 0, 58]]) O(g, x, y, rx, ry, col(l), rot);
      O(g, -3, -37, 4, 9, col(80, 0.6), -0.25);
      for (let k = 0; k < 5; k++) C(g, 0, -46 + k * 6.4 - pulse, 1.5 + Math.max(0, Math.sin(t * 5 - k)) * 1.1, col(92));
      O(g, 0, -13, 17, 8, col(52));
      for (const [x, r] of [[-9, 2.6], [0, 3.2], [9, 2.6]]) eye(g, x, -13, r);
    }

    // ---------------------------------------------------------------- ribbon eel (in place of the moray)
    // body painted lying along +x from the den to the neck, then stood up and bent
    const eelBody = spr(-4, -30, 154, 30, 2.6, (g) => {
      const fin = 'M0 -12C30 -28 80 -26 112 -22C128 -20 138 -18 146 -10L146 -6L0 -6Z';
      fill(g, fin, lin(g, 0, -26, 0, -8, ['rgba(255,120,210,.9)', 'rgba(120,230,255,.55)'])); for (let i = 4; i < 140; i += 7) line(g, i + 6, -9, i, -22 + Math.abs(i - 70) * 0.05, 'rgba(255,230,250,.55)', 0.7);
      const d = 'M0 -12C40 -13 100 -12 150 -9L150 9C100 12 40 13 0 12Z';
      fill(g, d, lin(g, 0, -13, 0, 13, ['#12388a', '#1a8ac8', '#3ae0c8', '#fff0a8']));
      g.save(); g.clip(P(d));
      for (let i = 0; i < 17; i++) { const x = 6 + i * 9; fill(g, `M${x} -14q7 9 1 17q-2 -9 -7 -17Z`, 'rgba(10,30,90,.45)'); C(g, x + 4, 1.5, 1.6, '#fff27a'); C(g, x + 7, -5, 0.8, 'rgba(220,255,255,.8)'); }
      stroke(g, 'M0 -8C50 -10 100 -9 150 -6', 'rgba(190,240,255,.55)', 1.6); for (let x = 3; x < 150; x += 5) stroke(g, `M${x} 6q2 3 0 6`, 'rgba(200,130,40,.35)', 0.7); g.restore();
      stroke(g, d, 'rgba(6,20,60,.4)', 0.8);
    });
    const eelHead = spr(-12, -28, 50, 14, 2.6, (g) => {
      for (const [x, y, lx, ly] of [[2, -9, -10, -26], [8, -10, 2, -27], [-2, -4, -12, -16]]) { fill(g, `M${x - 3} ${y + 3}Q${lx} ${ly + 6} ${lx} ${ly}Q${x + 2} ${ly + 8} ${x + 5} ${y}Z`, 'rgba(255,120,210,.88)'); line(g, x + 1, y, lx + 1, ly + 1.5, '#ffd8f0', 0.7); }
      const d = 'M-4 -10C6 -16 20 -15 30 -10C38 -7 46 -5 46 -1C44 1 36 1 28 2C18 3 8 8 -4 10Z';
      fill(g, d, lin(g, 0, -14, 0, 9, ['#12388a', '#1a8ac8', '#5ae8d0']));
      g.save(); g.clip(P(d)); soft(g, 8, 6, 16, '255,240,170', 0.7); stroke(g, 'M2 -12Q18 -15 34 -8', 'rgba(200,245,255,.6)', 1.6); for (let i = 0; i < 6; i++) C(g, 18 + i * 4.4, -2.6 - (i % 2) * 1.4, 0.7, '#fff27a'); stroke(g, 'M5 -9Q0 0 5 8', 'rgba(6,20,60,.45)', 1); g.restore();
      stroke(g, 'M46 -0.6C36 1.4 26 1.6 17 1', '#08163e', 0.9); stroke(g, 'M42 -4.4l-2 -.6', '#08163e', 1);
      stroke(g, 'M14 -11.5Q21 -13.6 27 -9.4', 'rgba(8,22,62,.65)', 1.3); eye(g, 20, -7, 3.4, '#ffb02a');
    });
    const eelJaw = spr(12, -2, 48, 18, 2.6, (g) => { fill(g, 'M14 1C24 2.4 36 2.4 44 1C42 7 30 11 14 10Z', lin(g, 0, 1, 0, 11, ['#2ab8b0', '#ffe8a0'])); for (let i = 0; i < 5; i++) fill(g, `M${24 + i * 4} 2.2l1 -2.6l1.4 2.5Z`, '#f4f8f6'); stroke(g, 'M16 10Q22 15 30 13M20 10Q22 17 27 17', 'rgba(255,120,210,.85)', 1); });
    const den = spr(-48, -22, 48, 24, 2, (g) => {
      for (const [x, y, rx, ry, c] of [[-24, 6, 20, 14, '#3a4480'], [25, 7, 19, 13, '#44366c'], [0, 12, 30, 11, '#343c72']]) { O(g, x, y, rx, ry, c); O(g, x - 3, y - 4, rx * 0.62, ry * 0.42, 'rgba(160,180,230,.4)'); }
      for (const [x, y, c] of [[-31, -3, '#ff6a9a'], [-22, -6, '#ffb03a'], [30, -2, '#3ae0b8']]) { stroke(g, `M${x} ${y + 8}Q${x - 3} ${y} ${x - 1} ${y - 7}M${x} ${y + 4}l5 -7`, c, 2.6); }
    });
    function warden(g, e, t, baseY) {
      // world coordinates; the caller clips at the sand so the eel slides out of its burrow
      const out = e.out, L = 150, rise = L * out, sway = (s) => Math.sin(t * 1.7 - s * 0.035) * 11 * Math.min(1, s / 90) * out;
      g.save(); g.translate(e.x, baseY + 6 - rise); g.rotate(Math.PI / 2); // local +x now points down the body
      g.save(); g.translate(L, 0); g.rotate(Math.PI); // body sprite: x = 0 at the den end, 150 at the neck
      bend(g, eelBody, (x) => sway(L - x) * -1, 6); g.restore(); g.restore();
      const hx = e.x - sway(0), hy = baseY + 6 - rise, lean = Math.atan2(sway(14) - sway(0), 14);
      g.save(); g.translate(hx, hy); g.rotate(-Math.PI / 2 + 1.15 + lean * 0.6 + Math.sin(t * 0.9) * 0.08);
      g.translate(-4, 0); g.save(); g.translate(16, 1); g.rotate(0.04 + e.jaw * 0.5); g.translate(-16, -1); put(g, eelJaw); g.restore(); put(g, eelHead); g.restore();
    }
    const burrow = (g, x, y) => { g.save(); g.translate(x, y); put(g, den); g.restore(); };

    return {
      fish, hunter, shellback, moonveil, colossi, swimGiant, cephalid, warden, burrow,
      shoal: (g, hue, q) => tiny[hue].draw(g, q),
      jelly, sailray, squid,
      crab: (g, q) => crabBook.draw(g, q), star: (g, q) => starBook.draw(g, q), hermit: (g, q) => hermitBook.draw(g, q)
    };
  };
})();

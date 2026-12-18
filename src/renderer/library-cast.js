'use strict';
// Wizard's Library cast: the few figures that move in the hall. Each is painted once, in detail (gradients, soft
// shading, rim light), into small cached sprites; per frame they are only placed, flipped and swapped.
window.LibraryCast = (() => {
  const TAU = Math.PI * 2, K = 3;                                  // sprite pixels per design pixel
  const P = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const fill = (c, pts, f) => { P(c, pts); c.fillStyle = f; c.fill(); };
  const el = (c, x, y, rx, ry, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fillStyle = f; c.fill(); };
  const st = (c, pts, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const LG = (c, x0, y0, x1, y1, s) => { const q = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const RG = (c, x, y, r, s, fx = x, fy = y) => { const q = c.createRadialGradient(fx, fy, 0, x, y, r); s.forEach(([o, col]) => q.addColorStop(o, col)); return q; };

  // paint fn into a w x h (design px) canvas whose origin sits at ox, oy; then light it like the hall
  function sprite(w, h, ox, oy, fn, light = {}) {
    const k = light.k || K, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const c = cv.getContext('2d'); c.scale(k, k); c.translate(ox, oy);
    c.save(); fn(c); c.restore();
    c.globalCompositeOperation = 'source-atop';
    // cool moon rim from one side, warm lamp bounce from the other, a little shade at the feet
    const d = light.rim || 1;
    c.fillStyle = LG(c, -ox, 0, w - ox, 0, d > 0 ? [[0, 'rgba(255,190,120,.16)'], [.55, 'rgba(0,0,0,0)'], [.86, 'rgba(0,0,0,0)'], [1, 'rgba(190,160,255,.42)']] : [[0, 'rgba(190,160,255,.42)'], [.14, 'rgba(0,0,0,0)'], [.45, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,120,.16)']]);
    c.fillRect(-ox, -oy, w, h);
    c.fillStyle = LG(c, 0, -oy, 0, h - oy, [[0, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,0)'], [1, 'rgba(14,6,30,.32)']]);
    c.fillRect(-ox, -oy, w, h);
    return { cv, w, h, ox, oy };
  }
  // the engine frees a world's canvases when it switches worlds; then everything is painted again on next use
  const resets = [];
  function put(g, s, x, y, sc = 1, flip = 1, rot = 0, alpha = 1) {
    if (alpha <= 0) return;
    if (!s.cv.width) { for (const r of resets) r(); return; }
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sc * flip, sc);
    if (alpha < 1) g.globalAlpha *= alpha;
    g.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); g.restore();
  }
  const lazy = (fn) => { let v = null; resets.push(() => { v = null; }); return () => v || (v = fn()); };

  // ------------------------------------------------------------------ owl, perched, front view; feet on the ledge
  function owlArt(c, o) {
    const lk = o.look || 0, pf = o.puff || 0;
    fill(c, [[-5.5, -4], [5.5, -4], [3.6, 4], [0, 6.5], [-3.6, 4]], LG(c, 0, -4, 0, 12, [[0, '#5c4030'], [1, '#2e1e18']]));
    c.save(); c.translate(0, -17); c.scale(1 + pf * .1, 1 + pf * .03); c.translate(0, 17);
    el(c, 0, -17, 13.5, 17.5, RG(c, 0, -15, 20, [[0, '#a8826a'], [.65, '#76563f'], [1, '#4a3226']], -4, -26));
    el(c, 0, -14, 8.6, 11.8, LG(c, 0, -26, 0, -2, [[0, '#f0e2c4'], [1, '#c6a982']]));
    for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) {
      const x = k * 4.2 + (r % 2) * 2.1 - (r % 2 ? 2.1 : 0), y = -21 + r * 4.4, lim = 6.4 - Math.abs(r - 1.5) * .8;
      if (Math.abs(x) <= lim) st(c, [[x - 1.5, y - .9], [x, y + .5], [x + 1.5, y - .9]], 'rgba(112,78,54,.45)', .7);
    }
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1); c.rotate(-pf * .08);
      c.beginPath(); c.moveTo(7, -29); c.bezierCurveTo(15.5, -26, 16.5, -12, 12.5, -1); c.lineTo(10, -3.5); c.lineTo(8.5, .5); c.lineTo(6.2, -4.5);
      c.bezierCurveTo(6, -13, 5, -22, 7, -29); c.closePath(); c.fillStyle = LG(c, 8, -30, 14, -1, [[0, '#8c6852'], [1, '#4a3226']]); c.fill();
      for (const [x, y] of [[11.4, -21], [12.6, -15.5], [10.4, -10.5], [13, -9], [11, -5]]) el(c, x, y, 1.25, .85, 'rgba(238,216,182,.55)');
      st(c, [[8, -26], [11, -12], [10.6, -4]], 'rgba(40,24,18,.35)', .7);
      c.restore();
    }
    c.restore();
    c.save(); c.translate(lk * 2.4, -pf);
    el(c, 0, -37, 13.2, 11.2, RG(c, 0, -36, 15, [[0, '#b8916f'], [.7, '#84624a'], [1, '#56392c']], -3, -42));
    for (const d of [-1, 1]) { fill(c, [[d * 5.5, -44.5], [d * 13.5, -54], [d * 11.8, -44.6]], '#5e4232'); fill(c, [[d * 7.5, -45], [d * 12.6, -51.5], [d * 11, -45]], '#8a6a50'); }
    for (const d of [-1, 1]) {
      const dx = d * 5.6 + lk * 1.3;
      el(c, dx, -37, 6.5, 6.1, RG(c, dx, -37, 6.5, [[0, '#f4e8d0'], [.75, '#dcc6a2'], [1, '#a8865f']]));
      c.strokeStyle = 'rgba(86,56,40,.55)'; c.lineWidth = .8; c.beginPath(); c.ellipse(dx, -37, 6.5, 6.1, 0, 0, TAU); c.stroke();
    }
    st(c, [[-10.5 + lk, -43], [lk * 1.5, -39], [10.5 + lk, -43]], '#4e3426', 1.5);
    for (const d of [-1, 1]) {
      const ex = d * 5.4 + lk * 1.7;
      if (o.blink) { el(c, ex, -37.4, 3.7, 3.4, '#a8865f'); c.strokeStyle = '#4e3426'; c.lineWidth = 1.1; c.beginPath(); c.arc(ex, -38.6, 3.5, .2 * Math.PI, .8 * Math.PI); c.stroke(); }
      else {
        el(c, ex, -37.2, 3.7, 3.7, RG(c, ex, -37.2, 3.7, [[0, '#fff0a0'], [.55, '#ffb836'], [1, '#c86a10']], ex - 1, -38.2));
        el(c, ex + lk * .9, -37, 1.9, 2.2, '#160a06'); el(c, ex - 1.1, -38.5, .95, .95, '#ffffff');
      }
    }
    fill(c, [[-1.7 + lk * 2, -35.6], [1.7 + lk * 2, -35.6], [lk * 2 + .2, -30.6]], LG(c, 0, -36, 0, -31, [[0, '#e8c88a'], [1, '#a8824c']]));
    c.restore();
    for (const d of [-1, 1]) for (const k of [-1, 0, 1]) el(c, d * 4.5 + k * 1.5, -.5, .95, 1.5, '#e0b050');
  }
  const owlSprites = lazy(() => {
    const L = (o) => sprite(40, 70, 20, 60, (c) => owlArt(c, o));
    return { open: L({}), blink: L({ blink: 1 }), left: L({ look: -1 }), right: L({ look: 1 }), puff: L({ puff: 1 }) };
  });
  // perched owl: blinks, looks about, now and then fluffs up
  function owl(g, x, y, s, t) {
    const S = owlSprites(), c = t % 23, b = (t % 4.3) < .16;
    let k = 'open';
    if (c > 6 && c < 8.6) k = 'left'; else if (c > 13 && c < 15.2) k = 'right'; else if (c > 19.4 && c < 20.1) k = 'puff';
    if (b && k !== 'puff') k = 'blink';
    put(g, S[k], x, y, s * (1 + Math.sin(t * 1.7) * .006));
  }

  // ------------------------------------------------------------------ imp, side view facing right, feet at 0
  function impArt(c, ph, peek) {
    const sw = peek ? 0 : Math.sin(ph), bob = peek ? 0 : Math.abs(Math.cos(ph)) * 1.3;
    const leg = (a, col) => { const fy = bob - Math.max(0, Math.sin(ph + (a > 0 ? 0 : Math.PI))) * 1.8 * (peek ? 0 : 1); st(c, [[0, -9], [a * 2.6, -4.6], [a * 5, fy]], col, 2.9); el(c, a * 5 + 1.5, fy - .3, 2.6, 1.3, '#2c1844'); };
    const arm = (a, col, up) => {
      if (up) { st(c, [[1.5, -19], [5, -27], [7.5, -35]], col, 2.4); el(c, 7.8, -36, 1.9, 1.9, '#c8a0e8'); return; }
      st(c, [[1.5, -19], [1.5 + a * 3.4, -14], [2.4 + a * 5, -10.6]], col, 2.4); el(c, 2.6 + a * 5, -10.2, 1.8, 1.8, '#c8a0e8');
    };
    c.translate(0, -bob);
    c.strokeStyle = '#5c3478'; c.lineWidth = 2.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -11);
    c.bezierCurveTo(-14, -10 + sw, -21, -15, -16.5, -24 + sw * 1.4); c.stroke();
    fill(c, [[-16.5, -24 + sw * 1.4], [-20.5, -27.5 + sw * 1.4], [-16, -31 + sw * 1.4], [-13.4, -26.6 + sw * 1.4]], '#8c5cb0');
    fill(c, [[-1, -21.5], [-11, -33], [-10.6, -27.6], [-16.5, -28.6], [-11.4, -23], [-15, -21.6], [-3.6, -17]], LG(c, -14, -33, -2, -18, [[0, '#2c1848'], [1, '#5c3c88']]));
    for (const [x, y] of [[-11, -33], [-16.5, -28.6], [-15, -21.6]]) st(c, [[-1.5, -21], [x, y]], 'rgba(16,6,36,.55)', .9);
    leg(-sw, '#4c2c6c'); arm(sw, '#4c2c6c', false);
    el(c, 0, -15, 7.2, 8.6, RG(c, 0, -15, 10, [[0, '#b48ce0'], [.6, '#7c54b0'], [1, '#4c2c78']], -2, -19));
    el(c, 1.8, -13.6, 4, 5.4, 'rgba(220,200,255,.35)');
    leg(sw, '#7c54a8');
    c.save(); if (peek) { c.translate(1.5, -24); c.rotate(-.28); c.translate(-1.5, 24); }
    fill(c, [[-3, -31], [-15.5, -37.5], [-4, -25]], '#6c44a0'); fill(c, [[-4, -30], [-12.4, -35.4], [-4.6, -27]], 'rgba(255,176,120,.45)');
    el(c, 1.5, -29, 8.6, 7.6, RG(c, 1.5, -29, 10, [[0, '#c09ce8'], [.65, '#8c64c0'], [1, '#563488']], -1, -32));
    el(c, 8.2, -27.4, 3.9, 3.1, '#9c74cc'); el(c, 10.6, -28, .7, .55, '#2c1844');
    fill(c, [[-1.2, -35], [-3.8, -42.5], [1.8, -35.6]], LG(c, 0, -42, 0, -35, [[0, '#fff4d8'], [1, '#c8a878']]));
    fill(c, [[3.8, -35.8], [5.4, -42.6], [7.2, -35]], LG(c, 0, -42, 0, -35, [[0, '#fff4d8'], [1, '#c8a878']]));
    el(c, 5.6, -30.6, 2.7, 3.1, '#fff6e0'); el(c, 6.3, -30.4, 1.9, 2.3, '#ffc830'); el(c, 6.6, -30.4, .65, 1.75, '#241018'); el(c, 5.6, -31.7, .6, .6, '#ffffff');
    st(c, [[3, -34.4], [7.8, -33.2]], '#3c2060', 1.1);
    c.strokeStyle = '#2c1844'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(5, -25.3); c.quadraticCurveTo(8, -23.6, 11, -25.8); c.stroke();
    fill(c, [[7.4, -24.5], [8.5, -24.3], [7.9, -22.7]], '#ffffff');
    c.restore();
    arm(-sw, '#9c74cc', peek);
    if (!peek) { const hx = 2.6 - sw * 5, hy = -10.2; st(c, [[hx, hy], [hx + .4, hy + 3]], '#d8a848', .8); el(c, hx + .4, hy + 6, 5.5, 5.5, RG(c, hx + .4, hy + 6, 5.5, [[0, 'rgba(255,214,120,.55)'], [1, 'rgba(255,170,80,0)']])); c.fillStyle = '#d8a848'; c.fillRect(hx - 1.6, hy + 3, 4, 6); c.fillStyle = '#ffe6a0'; c.fillRect(hx - .8, hy + 4, 2.4, 4); }
  }
  const impSprites = lazy(() => ({ walk: Array.from({ length: 32 }, (_, i) => sprite(46, 52, 24, 46, (c) => impArt(c, i / 32 * TAU, false))), peek: sprite(46, 52, 24, 46, (c) => impArt(c, 0, true)) }));
  function imp(g, x, y, s, dir, t, moving, peek) {
    const S = impSprites();
    put(g, peek ? S.peek : S.walk[moving ? Math.floor(t * 36) % 32 : 0], x, y, s, dir);
  }

  // ------------------------------------------------------------------ wizard, side view facing right, feet at 0
  function wizardArt(c, ph, o) {
    const sw = Math.sin(ph), bob = Math.abs(Math.sin(ph)) * .8, R = o.robe, D = o.dark, Hh = o.hat;
    c.translate(0, -bob); if (o.elder) c.rotate(.09); // the old archmage walks a little stooped
    const sx = sw * 1.5;
    const hb = o.elder ? bob - 3 : bob;                              // the archmage hitches his hem, so his steps show
    const skin = '#f0c8a0', wood = LG(c, 0, -40, 0, 0, [[0, '#c89060'], [1, '#6c4428']]);
    const gem = (x, y) => {
      fill(c, [[x, y - 4], [x + 2.3, y], [x, y + 3.5], [x - 2.3, y]], '#aef2ff'); fill(c, [[x, y - 2.6], [x + 1.1, y], [x, y + 1.4]], '#f0ffff');
      el(c, x, y, 7, 7, RG(c, x, y, 7, [[0, 'rgba(174,242,255,.5)'], [1, 'rgba(174,242,255,0)']]));
    };
    if (o.cast) { // casting: staff thrust at the foe, the far hand raised behind him
      st(c, [[5, 1], [21, -38]], wood, 2); gem(21.6, -41);
      fill(c, [[1, -27], [-3, -23], [-13.5, -35], [-9, -38.5]], LG(c, 0, -38, 0, -23, [[0, o.robe], [1, o.dark]])); el(c, -12, -38.5, 2.1, 2.1, skin);
    } else { st(c, [[8.5 + sx, 1 + bob], [12 + sx, -40]], wood, 2); gem(12.3 + sx, -43); }
    // the archmage plants each foot and lets it slide back exactly as fast as he walks (20 units a cycle)
    for (const [off, col, rest] of [[.5, '#3a2a30', -3], [0, '#2a1c24', 6]]) {
      if (!o.elder) { el(c, off ? -sw * 4 + 1 : sw * 4 + 2.5, bob - .8, 3.4, 1.5, col); continue; }
      const u = ((ph / TAU + off) % 1 + 1) % 1, v = u * 2 - 1;
      const fx = o.cast ? rest : 1.75 + (u < .5 ? 5 - 20 * u : -5 + 10 * v), up = o.cast || u < .5 ? 0 : Math.sin(v * Math.PI) * 2;
      st(c, [[1 + (fx - 1) * .5, -7], [fx - .6, bob - 1.6 - up]], col, 2.6); el(c, fx, bob - .8 - up, 3.4, 1.5, col);
    }
    c.beginPath(); c.moveTo(-5, -27.5);
    c.bezierCurveTo(-9, -18, -10 + sw * .6, -8, -11 + sw * 1.4, hb - 1);
    c.quadraticCurveTo(0, hb + 1.6, 11 + sw * 1.4, hb - 1.4);
    c.bezierCurveTo(9, -9, 7, -21, 5, -27.5); c.closePath();
    c.fillStyle = LG(c, -11, 0, 11, 0, [[0, D], [.5, R], [1, D]]); c.fill();
    st(c, [[-10.6 + sw * 1.4, hb - 2.4], [0, hb], [10.6 + sw * 1.4, hb - 2.8]], 'rgba(216,168,72,.85)', 1.1);
    st(c, [[-2, -22], [-4 + sw, -2 + hb]], 'rgba(10,4,24,.28)', 1.1); st(c, [[3, -22], [5 + sw, -2 + hb]], 'rgba(10,4,24,.22)', 1);
    c.strokeStyle = '#d8a848'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-7, -16); c.quadraticCurveTo(0, -14.6, 7.4, -16.4); c.stroke();
    el(c, 1, -15.3, 1.5, 1.3, '#ffe0a0');
    if (!o.cast) {
      fill(c, [[-.5, -26.5], [5.5, -27.5], [13.5 + sx, -18], [10.5 + sx, -14.5], [3, -19]], LG(c, 0, -27, 12, -14, [[0, R], [1, D]]));
      el(c, 11.8 + sx, -16.8, 2.1, 2.1, skin);
    }
    el(c, 3, -30.5, 4.7, 4.9, '#f0c8a0'); el(c, 7.6, -30.2, 1.4, 1.2, '#e0a888');
    c.beginPath(); c.moveTo(.4, -29.5); c.bezierCurveTo(.5, -23, 3, -18, 5 + sw * .4, -14.5); c.bezierCurveTo(7, -19, 8.4, -24, 8, -28.4); c.closePath();
    c.fillStyle = LG(c, 0, -29, 0, -15, [[0, '#f8f4fc'], [1, '#c8c0d8']]); c.fill();
    for (const [x0, x1] of [[2.4, 3.6], [4.6, 5.2], [6.6, 6.4]]) st(c, [[x0, -27], [x1, -19]], 'rgba(150,140,180,.45)', .5);
    if (o.elder) { c.beginPath(); c.moveTo(2.6, -16.5); c.bezierCurveTo(2.6, -11, 4 + sw * .6, -6, 4.6 + sw * .8, -3.5); c.bezierCurveTo(6.4, -7, 7.4, -12, 7.2, -16.5); c.closePath(); c.fillStyle = LG(c, 0, -17, 0, -3, [[0, '#e8e2f0'], [1, '#b8b0c8']]); c.fill(); st(c, [[4.4, -15], [5 + sw * .6, -6]], 'rgba(150,140,180,.45)', .5); }
    el(c, 5.5, -31.5, .7, .95, '#241018'); st(c, [[4.4, -33.4], [6.6, -33]], '#d8d0e0', .9);
    el(c, 2.6, -34.4, 10.5, 2.5, LG(c, 0, -37, 0, -32, [[0, Hh], [1, '#140a24']]), -.05);
    c.beginPath(); c.moveTo(-4.5, -34.6); c.bezierCurveTo(-3, -42, 0, -47, -1 + sw * .6, -52); c.quadraticCurveTo(-5, -55, -9 + sw, -53.5);
    c.quadraticCurveTo(-3, -51, 2, -46); c.bezierCurveTo(5, -42, 7, -38, 8.6, -34.6); c.closePath();
    c.fillStyle = LG(c, -5, 0, 9, 0, [[0, '#140a24'], [.45, Hh], [1, '#140a24']]); c.fill();
    c.strokeStyle = '#d8a848'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-4.2, -36.2); c.quadraticCurveTo(2, -35, 8.2, -36.4); c.stroke();
    fill(c, [[2.5, -43.4], [3.2, -41.8], [4.8, -41.6], [3.4, -40.8], [3.8, -39.2], [2.5, -40.2], [1.2, -39.2], [1.6, -40.8], [.2, -41.6], [1.8, -41.8]], '#ffd978');
    if (o.cast) { // the near sleeve reaches over the beard to grip the staff
      fill(c, [[-1, -26], [4, -28], [15.5, -25], [14, -20], [6, -18.5]], LG(c, 0, -28, 12, -18, [[0, R], [1, D]]));
      st(c, [[14.6, -25], [13.4, -20]], '#d8a848', 1); el(c, 15.4, -22.6, 2.2, 2.2, skin);
    }
  }
  function climbArt(c, ph, o) { // on a ladder, facing up-right toward the rungs; feet at 0
    const k = Math.sin(ph), R = o.robe, D = o.dark;
    st(c, [[-10, -4], [-3, -46]], LG(c, 0, -46, 0, -4, [[0, '#c89060'], [1, '#6c4428']]), 1.8);
    fill(c, [[-3.2, -52], [-1, -48], [-3.2, -44.5], [-5.4, -48]], '#aef2ff');
    for (const [f, col] of [[-k, '#2a1830'], [k, '#3c2838']]) { const ky = -9 - Math.max(0, f) * 5, fy = -Math.max(0, f) * 6; st(c, [[-1, -14], [5, ky], [6, fy]], D, 4.4); el(c, 8, fy, 3.5, 1.8, col); }
    c.beginPath(); c.moveTo(-9, -10); c.bezierCurveTo(-9, -20, -7, -28, -5, -32); c.lineTo(6, -33); c.bezierCurveTo(8, -26, 8, -18, 7.5, -10); c.quadraticCurveTo(-1, -7, -9, -10); c.closePath();
    c.fillStyle = LG(c, -9, 0, 8, 0, [[0, D], [.55, R], [1, D]]); c.fill();
    st(c, [[1.5, -29], [12.5, -38 + k * 6]], D, 3.6); el(c, 13, -38.6 + k * 6, 2, 2, '#f0c8a0');
    el(c, 2.6, -37, 4.6, 4.8, '#f0c8a0'); el(c, 7, -37, 1.3, 1.1, '#e0a888'); el(c, 5.2, -38, .7, .95, '#241018');
    c.beginPath(); c.moveTo(.4, -36); c.bezierCurveTo(1, -31, 3, -27, 5, -25); c.bezierCurveTo(7, -28, 8, -32, 7.6, -35); c.closePath(); c.fillStyle = '#ece6f4'; c.fill();
    el(c, 2.4, -41, 9.6, 2.3, o.hat, -.12);
    c.beginPath(); c.moveTo(-3.8, -41); c.bezierCurveTo(-3, -47, -4, -52, -9, -55); c.quadraticCurveTo(-2, -51, 2, -47); c.lineTo(8, -42); c.closePath();
    c.fillStyle = LG(c, -8, 0, 8, 0, [[0, '#140a24'], [.5, o.hat], [1, '#140a24']]); c.fill();
    st(c, [[-3.6, -42.4], [7.6, -43]], '#d8a848', 1.2);
    st(c, [[2.6, -28], [14.6, -31 - k * 6]], R, 4); el(c, 15, -31.4 - k * 6, 2.1, 2.1, '#f0c8a0');
  }
  const wizCache = new Map(); resets.push(() => wizCache.clear());
  function wizSprites(robe, hat) {
    const key = robe + hat; let v = wizCache.get(key);
    if (!v) {
      const o = { robe, hat, dark: mixHex(robe, '#10081c', .45) };
      v = { walk: Array.from({ length: 32 }, (_, i) => sprite(40, 64, 16, 58, (c) => wizardArt(c, i / 32 * TAU, o))), climb: Array.from({ length: 24 }, (_, i) => sprite(40, 64, 16, 60, (c) => climbArt(c, i / 24 * TAU, o))) };
      wizCache.set(key, v);
    }
    return v;
  }
  const elderCache = new Map(); resets.push(() => elderCache.clear()); // repainted after the engine frees the world's canvases
  function elderSprites(robe, hat) { let v = elderCache.get(robe + hat); if (!v) { const o = { robe, hat, dark: mixHex(robe, '#10081c', .45), elder: 1 }; v = Array.from({ length: 32 }, (_, i) => sprite(40, 64, 16, 58, (c) => wizardArt(c, i / 32 * TAU, o), { k: 4 })); elderCache.set(robe + hat, v); } return v; }
  // the old archmage: the walk frame follows his own stride phase (distance walked), not the clock
  const ELDER = ['#4a2c7c', '#2a1850'];
  // standing still he rests on frame 8, both feet down
  function elder(g, x, y, s, dir, ph, moving) { put(g, elderSprites(...ELDER)[moving ? ((Math.floor(ph / TAU * 32) % 32) + 32) % 32 : 8], x, y, s, dir); }
  // a wizard casting, for the big events: the old archmage by default, or a helper in their own robe (not elder).
  // A fresh sprite each time (the event frees it when it ends)
  const mage = (robe = ELDER[0], hat = ELDER[1], elder = 1) => sprite(52, 66, 20, 58, (c) => wizardArt(c, 0, { robe, hat, dark: mixHex(robe, '#10081c', .45), elder, cast: 1 }), { k: 4 });
  function wizard(g, x, y, s, dir, t, moving, robe, hat) { put(g, wizSprites(robe, hat).walk[moving ? Math.floor(t * 32) % 32 : 0], x, y, s, dir); }
  function climber(g, x, y, s, t, moving, lean, robe, hat) { // the body hangs just off the ladder, hands on the rungs
    const f = lean >= 0 ? 1 : -1, d = -12 * s * f;
    put(g, wizSprites(robe, hat).climb[moving ? Math.floor(t * 24) % 24 : 0], x + d * Math.cos(lean), y + d * Math.sin(lean), s, f, lean);
  }

  // ------------------------------------------------------------------ witch on her broom, facing right, seat at 0
  function witchArt(c, ph) {
    const f = Math.sin(ph);
    c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-48, -10 - f, -63, -12 - f * 1.5); c.quadraticCurveTo(-57, 0, -64, 12 + f * 1.5); c.quadraticCurveTo(-48, 10 + f, -34, 4); c.closePath();
    c.fillStyle = LG(c, -34, 0, -64, 0, [[0, '#e8c068'], [1, '#8c6428']]); c.fill();
    for (let i = -3; i <= 3; i++) st(c, [[-35, i * 1.1], [-50, i * 2.6 + f * .5], [-61, i * 3.6 + f]], 'rgba(110,74,30,.55)', .6);
    c.fillStyle = '#a4485a'; c.fillRect(-37, -4.6, 4.5, 9.2); c.fillStyle = '#d87888'; c.fillRect(-37, -4.6, 4.5, 1.6);
    st(c, [[-35, .3], [40, -3]], LG(c, 0, -3, 0, 3, [[0, '#e0a868'], [1, '#6c4028']]), 3.4);
    c.beginPath(); c.moveTo(-3, -24); c.bezierCurveTo(-14, -22, -26 - f * 4, -20, -40 - f * 7, -10 + f * 2); c.quadraticCurveTo(-24, -9, -9, -8); c.closePath();
    c.fillStyle = LG(c, -40, 0, -3, 0, [[0, 'rgba(76,52,140,.2)'], [.45, 'rgba(70,48,130,.85)'], [1, '#4a3480']]); c.fill();
    st(c, [[-4, -23], [-20 - f * 2, -19], [-36 - f * 6, -11 + f * 2]], 'rgba(214,150,210,.4)', 1);
    c.beginPath(); c.moveTo(-10, -1); c.lineTo(-6, -22); c.quadraticCurveTo(0, -25, 6, -22); c.quadraticCurveTo(10, -10, 16, 3); c.quadraticCurveTo(4, 7, -8, 4); c.closePath();
    c.fillStyle = LG(c, -10, -22, 14, 4, [[0, '#8c6ad8'], [1, '#3c2878']]); c.fill();
    st(c, [[-2, -18], [3, 3]], 'rgba(20,8,40,.3)', 1);
    st(c, [[7, 2], [10.6, 10]], '#2a1c30', 2.8); el(c, 12.4, 10.8, 3.6, 1.7, '#2a1c30');
    st(c, [[2, -19], [16, -6]], '#6a4ab8', 3.8); el(c, 17.2, -4.6, 2.2, 2.2, '#f4c8a0');
    c.beginPath(); c.moveTo(-1, -35); c.bezierCurveTo(-8, -34, -16 - f * 3, -30, -22 - f * 4, -22); c.quadraticCurveTo(-12, -25, -4, -25); c.closePath(); c.fillStyle = '#c4483c'; c.fill();
    st(c, [[-4, -30], [-16 - f * 3, -25]], 'rgba(255,170,130,.4)', .8);
    el(c, 2, -30.5, 6, 6.4, RG(c, 2, -30.5, 7, [[0, '#ffe0c4'], [1, '#e8a888']], 4, -32));
    el(c, 7.8, -30, 1.6, 1.2, '#eaa888'); el(c, 4.8, -31.8, .9, 1.15, '#241018'); st(c, [[4.6, -27.6], [6.4, -27.2]], '#a84848', .8);
    el(c, 1, -36, 12.5, 2.7, LG(c, 0, -39, 0, -33, [[0, '#4b3688'], [1, '#1c1238']]), -.08);
    c.beginPath(); c.moveTo(-5, -36.5); c.bezierCurveTo(-4, -44, -5, -50, -9 - f, -54); c.quadraticCurveTo(-13 - f * 2, -57, -18 - f * 2, -55); c.quadraticCurveTo(-8, -52, -2, -48); c.bezierCurveTo(2, -44, 5, -40, 7.4, -36.6); c.closePath();
    c.fillStyle = LG(c, -6, 0, 8, 0, [[0, '#1c1238'], [.5, '#4b3688'], [1, '#1c1238']]); c.fill();
    st(c, [[-4.8, -38], [7, -38.6]], '#d8a848', 1.3); c.fillStyle = '#ffe0a0'; c.fillRect(0, -39.6, 2.4, 2.6);
  }
  const witchSprites = lazy(() => Array.from({ length: 24 }, (_, i) => sprite(112, 74, 68, 60, (c) => witchArt(c, i / 24 * TAU), { rim: -1 })));
  function witch(g, x, y, s, dir, t, tilt) { put(g, witchSprites()[Math.floor(t * 28) % 24], x, y, s, dir, tilt); }

  // the scared little book it chases: covers flap like wings, worried eyes on the spine
  function bookArt(c, ph) {
    const f = Math.sin(ph);
    for (const d of [-1, 1]) {
      const tx = d * (15 - Math.abs(f) * 3), ty = -f * 10;
      fill(c, [[0, 2], [tx, ty + 3], [tx, ty - 8], [0, -6]], LG(c, 0, 0, tx, 0, [[0, '#2c5c7c'], [1, '#4c8cb0']]));
      fill(c, [[0, .6], [tx * .88, ty + 1.2], [tx * .88, ty - 6.4], [0, -5.4]], d < 0 ? '#f8ecd0' : '#e8d4ac');
      st(c, [[d * 3, -2.5], [tx * .7, ty - 2.4]], 'rgba(150,120,90,.5)', .6);
    }
    c.fillStyle = '#1e4460'; c.beginPath(); c.roundRect(-2.4, -7.5, 4.8, 11, 2); c.fill();
    for (const d of [-1, 1]) { el(c, d * 1.2, -3.4, 1.15, 1.4, '#ffffff'); el(c, d * 1.2 + .3, -3.1, .55, .8, '#160a06'); }
    st(c, [[-2, -5.8], [-.4, -5.3]], '#e8d4ac', .5); st(c, [[2, -5.8], [.4, -5.3]], '#e8d4ac', .5);
  }
  // ------------------------------------------------------------------ the biting grimoire, seen from its head edge: spine hinge at 0, mouth to the right.
  // Painted as separate parts (two jaws, spine) so the jaw angle is continuous instead of stepping through frames.
  const BL = 50;                                                    // jaw length
  const leather = (c, y0, y1, dark) => LG(c, 0, y0, 0, y1, dark ? [[0, '#7a2442'], [.5, '#5a1834'], [1, '#2e0a1e']] : [[0, '#9a3656'], [.35, '#7a2444'], [1, '#3c0e26']]);
  const gold = (c, x0, y0, x1, y1) => LG(c, x0, y0, x1, y1, [[0, '#ffe2a0'], [.45, '#d8a848'], [1, '#7c5420']]);
  function pageBlock(c, y0, y1) {                                   // the page stack, bulging a little toward the mouth
    const m = (y0 + y1) / 2;
    c.beginPath(); c.moveTo(0, y0); c.lineTo(BL - 3, y0); c.quadraticCurveTo(BL + 1, m, BL - 3, y1); c.lineTo(0, y1); c.closePath();
    c.fillStyle = LG(c, 0, y0, 0, y1, [[0, '#fbf0d6'], [.6, '#e6d2aa'], [1, '#b89a72']]); c.fill();
    for (let k = 1; k < 5; k++) { const y = lerpN(y0, y1, k / 5); c.fillStyle = `rgba(130,96,70,${.16 + (k % 2) * .1})`; c.fillRect(1, y - .15, BL - 5 - (k % 3), .3); }
  }
  const lerpN = (a, b, t) => a + (b - a) * t;
  function fang(c, x, w, h, dir) {                                   // dir -1 hangs down from the upper pages, +1 rises from the lower
    const y = dir < 0 ? -.6 : .6, tip = y - dir * h;
    c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * .32, y - dir * h * .7, x + w * .12, tip); c.quadraticCurveTo(x + w * .3, y - dir * h * .5, x + w / 2, y); c.closePath();
    c.fillStyle = LG(c, x, y, x, tip, [[0, '#c8b08a'], [.25, '#fffaea'], [1, '#e8d6b0']]); c.fill();
    c.beginPath(); c.moveTo(x + w * .05, y); c.quadraticCurveTo(x + w * .22, y - dir * h * .5, x + w * .12, tip); c.quadraticCurveTo(x + w * .3, y - dir * h * .5, x + w / 2, y); c.closePath();
    c.fillStyle = 'rgba(120,86,60,.28)'; c.fill();
  }
  function upperJaw(c) {
    // teeth first so the page edge overlaps their roots
    for (const [x, w, h] of [[8, 2.6, 3.4], [13, 3.2, 4.6], [18.5, 2.4, 3], [24, 4.2, 7.4], [30, 2.8, 4], [35, 3.4, 5.4], [41.5, 4.4, 8.4], [46, 2.4, 3.2]]) fang(c, x, w, h, -1);
    pageBlock(c, -6, -.4);
    // the board, seen edge-on, with its 3/4 face tilting away above it
    c.fillStyle = leather(c, -11.5, -6); c.beginPath(); c.roundRect(-1, -11.5, BL + 2, 5.6, [1, 2.6, 2.6, 1]); c.fill();
    c.fillStyle = 'rgba(255,190,200,.22)'; c.fillRect(0, -11.3, BL, .8);
    c.beginPath(); c.moveTo(-1, -11.5); c.lineTo(BL + 1, -11.5); c.lineTo(BL - 4, -19.5); c.quadraticCurveTo(BL * .5, -20.6, -4, -19.5); c.closePath();
    c.fillStyle = LG(c, 0, -20, 0, -11.5, [[0, '#4a1230'], [.6, '#6e2040'], [1, '#8c2e50']]); c.fill();
    // embossed gold filigree on the face
    c.strokeStyle = 'rgba(232,184,96,.55)'; c.lineWidth = .55; c.beginPath(); c.moveTo(3, -12.8); c.lineTo(BL - 4, -12.8); c.lineTo(BL - 7, -18); c.quadraticCurveTo(BL * .5, -18.9, .5, -18); c.closePath(); c.stroke();
    c.strokeStyle = 'rgba(232,184,96,.35)'; c.beginPath(); c.moveTo(8, -15.4); c.quadraticCurveTo(14, -17.4, 19, -15.6); c.moveTo(39, -15.6); c.quadraticCurveTo(43, -17.2, 46, -14.6); c.stroke();
    // gold corner caps at the mouth end
    c.beginPath(); c.moveTo(BL - 7, -11.5); c.lineTo(BL + 1, -11.5); c.lineTo(BL - 4, -19.5); c.lineTo(BL - 10, -19.2); c.closePath(); c.fillStyle = gold(c, BL - 10, -20, BL, -11); c.fill();
    c.beginPath(); c.moveTo(BL - 6, -11.5); c.lineTo(BL + 1, -11.5); c.quadraticCurveTo(BL + 1.6, -8.5, BL + 1, -5.9); c.lineTo(BL - 3.6, -5.9); c.closePath(); c.fillStyle = gold(c, BL - 6, -12, BL + 1, -6); c.fill();
    el(c, BL - 2.4, -8.7, .8, .8, '#fff2c8');
    // the eye: sunk in the cover, amber with a slit, under a heavy scowling brow
    const ex = 29, ey = -15.6;
    el(c, ex, ey, 6.4, 4, RG(c, ex, ey + 1, 7, [[0, '#2a0614'], [1, 'rgba(42,6,20,0)']]));
    el(c, ex, ey, 4.6, 3, RG(c, ex - 1, ey - .6, 5, [[0, '#fff8b0'], [.45, '#ffc838'], [1, '#c45a10']]));
    el(c, ex + .9, ey, .75, 2.4, '#1c0606'); el(c, ex - 1.6, ey - 1.1, .9, .65, 'rgba(255,255,255,.9)');
    c.beginPath(); c.moveTo(ex - 7, ey - 4.6); c.quadraticCurveTo(ex, ey - 4.8, ex + 6.6, ey - 1.2); c.lineTo(ex + 6, ey - .2); c.quadraticCurveTo(ex, ey - 2.6, ex - 6.6, ey - 2.8); c.closePath();
    c.fillStyle = LG(c, 0, ey - 5, 0, ey - 1, [[0, '#7c2846'], [1, '#2e0a1e']]); c.fill();
  }
  function lowerJaw(c) {
    for (const [x, w, h] of [[10.5, 2.6, 3], [16, 3, 4], [21.5, 3.4, 5], [27, 2.6, 3.4], [33, 3.4, 4.6], [38.5, 4, 6.4], [44, 2.6, 3.6]]) fang(c, x, w, h, 1);
    pageBlock(c, .4, 6);
    c.fillStyle = leather(c, 6, 11.5, true); c.beginPath(); c.roundRect(-1, 5.9, BL + 2, 5.6, [1, 2.6, 2.6, 1]); c.fill();
    c.fillStyle = 'rgba(255,190,200,.16)'; c.fillRect(0, 6.1, BL, .7);
    c.beginPath(); c.moveTo(BL - 6, 11.5); c.lineTo(BL + 1, 11.5); c.quadraticCurveTo(BL + 1.6, 8.5, BL + 1, 5.9); c.lineTo(BL - 3.6, 5.9); c.closePath(); c.fillStyle = gold(c, BL - 6, 6, BL + 1, 12); c.fill();
    // the bookmark ribbon lolls out over the lip like a tongue
    c.beginPath(); c.moveTo(14, .2); c.bezierCurveTo(28, -1.2, 44, -.8, BL - 1, 1.4); c.bezierCurveTo(BL + 3, 4, BL + 3.4, 10, BL + 1.6, 16.5);
    c.lineTo(BL - .6, 14.6); c.lineTo(BL - 2.2, 17); c.bezierCurveTo(BL - .4, 10.5, BL - 1.2, 5.2, BL - 4.6, 3.6); c.bezierCurveTo(40, 1.6, 28, 1.8, 14, 2.4); c.closePath();
    c.fillStyle = LG(c, 14, 0, BL + 2, 16, [[0, '#7c1430'], [.5, '#d23c5a'], [.75, '#e8607a'], [1, '#9c1c3c']]); c.fill();
    c.fillStyle = 'rgba(255,200,210,.35)'; c.beginPath(); c.moveTo(24, .1); c.bezierCurveTo(34, -.6, 44, -.3, BL - 1.5, 1.6); c.lineTo(BL - 2.5, 2.2); c.bezierCurveTo(42, .7, 34, .5, 24, .9); c.closePath(); c.fill();
  }
  function spineArt(c) {
    c.fillStyle = LG(c, -8, 0, 1, 0, [[0, '#2a0818'], [.45, '#7a2444'], [1, '#4a1230']]); c.beginPath(); c.roundRect(-8, -12.5, 8.6, 25, [4.5, 1, 1, 4.5]); c.fill();
    for (const y of [-8.5, 0, 8.5]) { c.fillStyle = gold(c, -8, y - 1.2, -8, y + 1.2); c.beginPath(); c.roundRect(-8.2, y - 1.1, 8.8, 2.2, 1); c.fill(); }
    el(c, -5.6, -4.2, .9, 2.2, 'rgba(255,200,210,.25)');
  }
  const biterSprites = lazy(() => ({
    up: sprite(62, 34, 6, 24, upperJaw), lo: sprite(62, 30, 6, 6, lowerJaw), spine: sprite(12, 28, 10, 14, spineArt),
    book: Array.from({ length: 36 }, (_, i) => sprite(40, 34, 20, 20, (c) => bookArt(c, i / 36 * TAU))),
  }));
  // face: -1..1 (passes through 0 while it turns round), open: 0 shut .. 1 gaping, clap: 0..1 squash right after a snap
  function biter(g, x, y, s, face, open, tilt, clap = 0) {
    const S = biterSprites(); if (!S.up.cv.width) { put(g, S.up, 0, 0); return; }
    const o = Math.max(0, open), au = -(.05 + o * .66), al = .02 + o * .3;
    g.save(); g.translate(x, y); g.rotate(tilt * face); g.scale(s * face * (1 + clap * .08), s * (1 - clap * .07));
    put(g, S.lo, 0, 1, 1, 1, al);
    put(g, S.up, 0, -1, 1, 1, au);
    g.save(); g.rotate((au + al) / 2); g.scale(1, 1 + o * .22); put(g, S.spine, 0, 0); g.restore();
    g.restore();
  }
  function scaredBook(g, x, y, s, t, tilt) { put(g, biterSprites().book[Math.floor(t * 60) % 36], x, y, s, 1, tilt); }

  // ------------------------------------------------------------------ small helpers
  function mixHex(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  // reading scholar on a drifting rock, baked once (window view)
  const scholarCache = new Map(); resets.push(() => scholarCache.clear());
  function scholarIsland(g, x, y, s, robe, hat, empty) { // empty: the scholar is away, fighting in the hall
    const key = robe + hat + (empty ? '-e' : ''); let sp = scholarCache.get(key);
    if (!sp) {
      sp = sprite(160, 130, 80, 70, (c) => {
        fill(c, [[-74, 0], [-44, 26], [-8, 58], [26, 30], [74, 0]], LG(c, 0, 0, 0, 58, [[0, '#3c3c66'], [1, '#1c1c40']]));
        fill(c, [[-8, 58], [26, 30], [74, 0], [8, 0]], 'rgba(10,8,34,.35)');
        el(c, 0, 0, 75, 11, '#6c8c90'); el(c, 0, -2, 66, 8, LG(c, 0, -10, 0, 6, [[0, '#b8d8c4'], [1, '#88a89c']]));
        c.fillStyle = '#8a5440'; c.fillRect(14, -20, 34, 5); c.fillStyle = '#5c3430'; c.fillRect(28, -15, 6, 14);
        fill(c, [[18, -20], [31, -24], [44, -20], [31, -18]], '#f1e2c0'); st(c, [[31, -24], [31, -18]], '#8c3b46', 1);
        c.fillStyle = '#f1dfb8'; c.fillRect(-50, -12, 4, 11);
        if (empty) return;
        c.save(); c.translate(-12, -2); c.scale(1.1, 1.1); wizardArt(c, 0, { robe, hat, dark: mixHex(robe, '#10081c', .45) }); c.restore();
      });
      scholarCache.set(key, sp);
    }
    put(g, sp, x, y, s);
  }
  return { owl, imp, wizard, elder, mage, climber, witch, biter, scaredBook, scholarIsland, kit: { sprite, put, lazy, fill, el, st, LG, RG, P, TAU } };
})();

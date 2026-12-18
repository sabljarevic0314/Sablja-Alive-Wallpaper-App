'use strict';
// Wizard's Library floor pieces: at most two stand in the hall, only to give the floor depth. Each is painted once
// into a cached sprite (soft shading, rim light, no outlines); per frame only a flame, glint or glow moves.
// Origin = where the piece meets the floor. hw / ht = half width and height, for keeping clear of icons.
window.LibraryProps = (() => {
  const { sprite, put, lazy, fill, el, st, LG, RG, P, TAU } = window.LibraryCast.kit;
  let G = null;
  const glowCache = new Map();
  function glow(x, y, r, col, a) {
    let s = glowCache.get(col);
    if (!s || !s.width) { s = document.createElement('canvas'); s.width = s.height = 64; const c = s.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); glowCache.set(col, s); }
    const o = G.globalAlpha; G.globalAlpha = o * Math.max(0, Math.min(1, a)); G.drawImage(s, x - r, y - r, r * 2, r * 2); G.globalAlpha = o;
  }
  const shadow = (c, rx) => el(c, 0, 1, rx, rx * .2, 'rgba(6,3,14,.5)');
  const brass = (c, y0, y1) => LG(c, 0, y0, 0, y1, [[0, '#ffe6a8'], [.35, '#d8a848'], [1, '#7c5a28']]);
  const brassH = (c, x0, x1) => LG(c, x0, 0, x1, 0, [[0, '#7c5a28'], [.4, '#f0cc78'], [.6, '#d8a848'], [1, '#6c4c20']]);
  const wood = (c, x0, x1) => LG(c, x0, 0, x1, 0, [[0, '#3c2018'], [.45, '#8a5438'], [1, '#2c160e']]);
  function flame(x, y, s, t, ph) {
    const f = 1 + Math.sin(t * 13 + ph) * .1 + Math.sin(t * 7.3 + ph) * .08;
    glow(x, y - 4 * s, 26 * s * f, 'rgba(255,170,80,.9)', .55);
    G.fillStyle = '#ffb23e'; G.beginPath(); G.ellipse(x, y - 4 * s, 2 * s, 5 * s * f, 0, 0, TAU); G.fill();
    G.fillStyle = '#fff3c0'; G.beginPath(); G.ellipse(x, y - 3 * s, 1 * s, 2.6 * s, 0, 0, TAU); G.fill();
  }
  function sparkle(x, y, r, a) {
    if (a <= 0) return; glow(x, y, r * 4, 'rgba(255,240,190,.9)', a);
    G.fillStyle = `rgba(255,255,255,${Math.min(1, a)})`; G.beginPath();
    G.moveTo(x, y - r * 1.8); G.lineTo(x + r * .35, y - r * .35); G.lineTo(x + r * 1.8, y); G.lineTo(x + r * .35, y + r * .35);
    G.lineTo(x, y + r * 1.8); G.lineTo(x - r * .35, y + r * .35); G.lineTo(x - r * 1.8, y); G.lineTo(x - r * .35, y - r * .35); G.fill();
  }
  const cyl = (c, x, y, rx, ry, h, side, top) => { // upright cylinder standing on x,y
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.lineTo(x - rx, y - h); c.ellipse(x, y - h, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = side; c.fill();
    el(c, x, y - h, rx, ry, top);
  };

  // ------------------------------------------------------------------ 1 celestial globe on a brass tripod
  const globeArt = (c) => {
    shadow(c, 34);
    for (const [fx, fy] of [[-27, 0], [27, -1], [5, 4]]) {
      c.strokeStyle = brass(c, -44, 0); c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(fx * .12, -42); c.quadraticCurveTo(fx * .9, -32, fx, fy); c.stroke();
      el(c, fx + Math.sign(fx || 1) * 2, fy - 1, 4.4, 2.2, '#8a6a34');
    }
    c.fillStyle = brassH(c, -3, 3); c.fillRect(-2.8, -62, 5.6, 22); el(c, 0, -42, 6, 3, '#e8c374'); el(c, 0, -62, 4.5, 2, '#f0d088');
    c.strokeStyle = 'rgba(216,168,72,.85)'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, -92, 36, 8, -.12, Math.PI, TAU); c.stroke();
    el(c, 0, -92, 26, 26, RG(c, 0, -92, 30, [[0, '#3c5cb0'], [.55, '#1e2c6c'], [1, '#0c1234']], -10, -103));
    c.save(); c.beginPath(); c.arc(0, -92, 26, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(200,220,255,.18)'; c.lineWidth = .8;
    for (const k of [-14, 0, 14]) { c.beginPath(); c.ellipse(0, -92 + k, Math.sqrt(26 * 26 - k * k), 3.6, 0, 0, TAU); c.stroke(); }
    for (const k of [10, 20]) { c.beginPath(); c.ellipse(0, -92, k, 26, 0, 0, TAU); c.stroke(); }
    const stars = [[-12, -100], [-4, -106], [6, -99], [13, -90], [4, -82], [-8, -84]];
    c.strokeStyle = 'rgba(255,224,150,.55)'; c.lineWidth = .7; P(c, stars.slice(0, 5)); c.stroke();
    for (const [x, y] of stars) el(c, x, y, 1.3, 1.3, '#ffe9a8');
    el(c, -10, -103, 9, 6, 'rgba(255,255,255,.14)', -.5);
    c.restore();
    c.strokeStyle = brassH(c, -31, 31); c.lineWidth = 3; c.beginPath(); c.arc(0, -92, 30, -Math.PI * .95, Math.PI * .95); c.stroke();
    c.strokeStyle = 'rgba(216,168,72,.95)'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, -92, 36, 8, -.12, 0, Math.PI); c.stroke();
    el(c, 0, -122.5, 3, 3, '#ffe0a0'); fill(c, [[0, -131], [1.4, -126], [0, -124], [-1.4, -126]], '#fff2c8');
  };
  // ------------------------------------------------------------------ 2 wingback reading chair with a side table
  const chairArt = (c) => {
    shadow(c, 62);
    // a worn round rug under the reading corner, gold-bordered
    el(c, 14, -3, 72, 13, LG(c, -58, 0, 86, 0, [[0, '#3c1430'], [.5, '#6c2448'], [1, '#3c1430']])); c.strokeStyle = 'rgba(216,168,72,.7)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(14, -3, 64, 10.5, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(216,168,72,.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(14, -3, 40, 6.5, 0, 0, TAU); c.stroke();
    // a little footstool in front
    el(c, -30, -1, 13, 3, 'rgba(6,3,14,.45)'); for (const x of [-38, -22]) { c.fillStyle = wood(c, x - 2, x + 2); c.fillRect(x - 1.5, -10, 3, 9); }
    c.beginPath(); c.roundRect(-44, -17, 28, 9, 4); c.fillStyle = LG(c, 0, -17, 0, -8, [[0, '#a85690'], [1, '#5c2454']]); c.fill(); el(c, -30, -16, 12, 2.2, 'rgba(255,200,240,.25)');
    const vel = (y0, y1) => LG(c, 0, y0, 0, y1, [[0, '#9c4a84'], [1, '#4a1a44']]);
    for (const x of [-34, 26]) { c.fillStyle = wood(c, x - 3, x + 3); c.fillRect(x - 2.5, -14, 5, 12); }
    c.beginPath(); c.moveTo(-40, -42); c.lineTo(-42, -102); c.quadraticCurveTo(-30, -116, -8, -114); c.quadraticCurveTo(12, -116, 22, -104); c.lineTo(22, -42); c.closePath();
    c.fillStyle = LG(c, -42, 0, 22, 0, [[0, '#3c1438'], [.5, '#7c3468'], [1, '#4a1a44']]); c.fill();
    c.strokeStyle = 'rgba(255,196,150,.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(22, -46); c.lineTo(22, -104); c.quadraticCurveTo(12, -116, -8, -114); c.stroke();
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - (r % 2); k++) { const x = -28 + k * 16 + (r % 2) * 8, y = -98 + r * 16; el(c, x, y, 1.6, 1.6, 'rgba(30,6,28,.55)'); el(c, x - .4, y - .5, .7, .7, 'rgba(255,200,240,.35)'); }
    c.beginPath(); c.moveTo(-48, -18); c.lineTo(-44, -44); c.lineTo(36, -46); c.lineTo(42, -18); c.quadraticCurveTo(0, -12, -48, -18); c.closePath(); c.fillStyle = vel(-46, -14); c.fill();
    c.beginPath(); c.moveTo(-42, -46); c.quadraticCurveTo(-4, -54, 34, -48); c.quadraticCurveTo(0, -40, -42, -46); c.fillStyle = '#b0609a'; c.fill();
    c.fillStyle = LG(c, 0, -70, 0, -40, [[0, '#9c4a84'], [1, '#5c2454']]); c.beginPath(); c.roundRect(-50, -70, 14, 50, 6); c.fill(); el(c, -43, -70, 7.5, 6, '#a85690');
    for (const x of [-46, 38]) { c.fillStyle = wood(c, x - 4, x + 4); c.beginPath(); c.roundRect(x - 3.5, -20, 7, 20, 2); c.fill(); el(c, x, -1, 4.5, 2, '#2c160e'); }
    c.beginPath(); c.moveTo(-6, -50); c.lineTo(8, -56); c.lineTo(24, -52); c.lineTo(10, -46); c.closePath(); c.fillStyle = '#f4e8cc'; c.fill();
    st(c, [[8, -56], [10, -46]], '#8c3b46', 1.2);
    c.fillStyle = LG(c, 0, -74, 0, -40, [[0, '#a85a9c'], [1, '#6c2c5c']]); c.beginPath(); c.roundRect(28, -74, 15, 56, 6); c.fill(); el(c, 35.5, -74, 8, 6.4, '#c070aa');
    c.beginPath(); c.moveTo(29, -76); c.quadraticCurveTo(36, -82, 44, -74); c.lineTo(47, -40); c.lineTo(42, -30); c.lineTo(38, -40); c.lineTo(33, -32); c.lineTo(30, -44); c.closePath();
    c.fillStyle = LG(c, 28, 0, 47, 0, [[0, '#2c6c74'], [1, '#184448']]); c.fill();
    for (const y of [-64, -54, -44]) st(c, [[31, y], [45, y + 2]], 'rgba(232,200,120,.6)', 1);
    // little round side table
    c.fillStyle = wood(c, 66, 74); c.fillRect(67.5, -44, 5, 42); el(c, 70, -1, 12, 3, '#2c160e');
    el(c, 70, -46, 17, 5, '#3c2018'); el(c, 70, -48, 17, 5, LG(c, 54, 0, 86, 0, [[0, '#6c3c28'], [.5, '#b0744c'], [1, '#5c3020']]));
    c.fillStyle = LG(c, 74, 0, 79, 0, [[0, '#f8ecd0'], [1, '#c8b088']]); c.fillRect(74, -66, 5, 17); el(c, 76.5, -49, 5, 1.8, '#d8a848');
    c.beginPath(); c.moveTo(60, -55); c.lineTo(68, -55); c.lineTo(66.5, -49); c.lineTo(61.5, -49); c.closePath(); c.fillStyle = '#e8e4f0'; c.fill(); el(c, 64, -55, 4, 1.2, '#7a4a30');
  };
  // ------------------------------------------------------------------ 3 stack of great tomes, candle, ink and quill
  const tomesArt = (c) => {
    shadow(c, 44);
    const book = (x, y, w, h, rot, col) => {
      c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = LG(c, 0, -h, 0, 0, [[0, col[0]], [1, col[1]]]); c.beginPath(); c.roundRect(-w / 2, -h, w, h, 2); c.fill();
      c.fillStyle = LG(c, 0, -h + 2, 0, -2, [[0, '#f8ecd0'], [1, '#d4bf98']]); c.fillRect(-w / 2 + 3, -h + 2.2, w - 6, h - 4.4);
      for (let k = 1; k < h - 4; k += 1.6) { c.fillStyle = 'rgba(150,120,90,.22)'; c.fillRect(-w / 2 + 3, -h + 2.2 + k, w - 6, .4); }
      c.fillStyle = LG(c, 0, -h, 0, 0, [[0, col[0]], [1, col[1]]]); c.fillRect(w / 2 - 7, -h, 7, h);
      for (const yy of [-h + 2.5, -3.5]) { c.fillStyle = '#d8a848'; c.fillRect(w / 2 - 7, yy, 7, 1.2); }
      fill(c, [[-w / 2, -h], [-w / 2 + 5, -h], [-w / 2, -h + 5]], '#e8c374');
      c.restore();
    };
    book(0, 0, 74, 13, 0, ['#5c2434', '#2c0c18']);
    book(-3, -13, 66, 12, -.03, ['#2c4c64', '#14243c']);
    book(4, -25, 60, 11, .05, ['#3c5c34', '#1c2c18']);
    book(-1, -37, 50, 10, -.04, ['#6c4c8c', '#2c1c48']);
    c.fillStyle = LG(c, -7, 0, 1, 0, [[0, '#f8ecd0'], [1, '#c8b088']]); c.fillRect(-7, -68, 8, 21);
    fill(c, [[-7, -68], [-7, -60], [-5.5, -64], [-4, -58], [-3, -66], [1, -68]], '#fff6e0');
    el(c, -3, -47, 9, 2.6, '#c8a058'); el(c, -3, -48, 7, 2, '#e8c878');
    // ink pot and quill on the floor
    el(c, 40, -6, 9, 9.5, RG(c, 40, -6, 10, [[0, '#4c4c8c'], [1, '#141430']], 37, -10)); el(c, 40, -15, 4.5, 1.6, '#1c1c40'); el(c, 37, -9, 2.4, 3.2, 'rgba(255,255,255,.3)');
    c.beginPath(); c.moveTo(41, -15); c.quadraticCurveTo(48, -36, 60, -54); c.quadraticCurveTo(56, -36, 43, -15); c.closePath(); c.fillStyle = LG(c, 40, 0, 60, 0, [[0, '#f4eef8'], [1, '#c8bcd8']]); c.fill();
    st(c, [[41, -15], [59, -53]], 'rgba(120,100,140,.6)', .6);
  };
  // ------------------------------------------------------------------ 4 great hourglass on a carved stand
  const glassArt = (c) => {
    shadow(c, 32);
    cyl(c, 0, -2, 28, 6, 8, LG(c, -28, 0, 28, 0, [[0, '#3c2018'], [.45, '#9c6040'], [1, '#2c160e']]), '#b07448');
    cyl(c, 0, -94, 26, 5.6, 7, LG(c, -26, 0, 26, 0, [[0, '#3c2018'], [.45, '#9c6040'], [1, '#2c160e']]), '#b07448');
    const bulb = (top) => { c.beginPath(); if (top) { c.moveTo(-19, -92); c.bezierCurveTo(-19, -70, -3, -62, -2, -54); c.lineTo(2, -54); c.bezierCurveTo(3, -62, 19, -70, 19, -92); } else { c.moveTo(-19, -12); c.bezierCurveTo(-19, -34, -3, -42, -2, -50); c.lineTo(2, -50); c.bezierCurveTo(3, -42, 19, -34, 19, -12); } c.closePath(); };
    for (const top of [true, false]) { bulb(top); c.fillStyle = 'rgba(190,220,255,.16)'; c.fill(); }
    c.save(); bulb(false); c.clip(); c.beginPath(); c.moveTo(-20, -12); c.quadraticCurveTo(0, -38, 20, -12); c.closePath(); c.fillStyle = LG(c, 0, -32, 0, -12, [[0, '#f8d088'], [1, '#c8904c']]); c.fill(); c.restore();
    c.save(); bulb(true); c.clip(); c.beginPath(); c.moveTo(-20, -72); c.quadraticCurveTo(0, -78, 20, -72); c.lineTo(3, -54); c.lineTo(-3, -54); c.closePath(); c.fillStyle = LG(c, 0, -76, 0, -54, [[0, '#f8d088'], [1, '#c8904c']]); c.fill(); c.restore();
    for (const top of [true, false]) { bulb(top); c.strokeStyle = 'rgba(220,240,255,.45)'; c.lineWidth = 1; c.stroke(); }
    st(c, [[-13, -88], [-14, -74]], 'rgba(255,255,255,.55)', 1.6); st(c, [[-13, -38], [-15, -20]], 'rgba(255,255,255,.45)', 1.6);
    for (const x of [-24, 24, 3]) { c.strokeStyle = LG(c, x - 2, 0, x + 2, 0, [[0, '#4c2818'], [.5, '#b07448'], [1, '#3c2018']]); c.lineWidth = x === 3 ? 3.6 : 4.4; c.beginPath(); c.moveTo(x * (x === 3 ? 1 : 1), -9); for (let y = -9; y >= -94; y -= 8) c.lineTo(x + Math.sin(y * .5) * 1.2, y); c.stroke(); }
    for (const [y, rx] of [[-10, 27], [-3, 29], [-95, 25], [-101, 24]]) { el(c, 0, y, rx, rx * .21, 'rgba(0,0,0,0)'); c.strokeStyle = 'rgba(232,195,116,.85)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, y, rx, rx * .21, 0, 0, Math.PI); c.stroke(); }
    for (const x of [-24, 24, 3]) for (const y of [-14, -90]) el(c, x, y, 3.6, 2.6, LG(c, x - 3, 0, x + 3, 0, [[0, '#8c6a2c'], [.5, '#f0cc78'], [1, '#6c4c20']]));
    c.fillStyle = LG(c, -4, 0, 4, 0, [[0, '#7c5a28'], [.5, '#f0cc78'], [1, '#6c4c20']]); c.beginPath(); c.moveTo(-3, -102); c.quadraticCurveTo(-6, -108, 0, -114); c.quadraticCurveTo(6, -108, 3, -102); c.closePath(); c.fill();
    el(c, 0, -115, 2.4, 2.4, '#ffe6a8');
  };
  // ------------------------------------------------------------------ 5 moonflower in a glazed pot
  const flowerArt = (c) => {
    shadow(c, 30);
    c.beginPath(); c.moveTo(-24, -40); c.bezierCurveTo(-26, -20, -18, -4, -12, 0); c.lineTo(12, 0); c.bezierCurveTo(18, -4, 26, -20, 24, -40); c.closePath();
    c.fillStyle = LG(c, -25, 0, 25, 0, [[0, '#14304c'], [.4, '#3c7ca8'], [.62, '#2c6088'], [1, '#0c1c34']]); c.fill();
    c.strokeStyle = '#d8a848'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -22, 24.4, 5, 0, .05, Math.PI - .05); c.stroke();
    el(c, -12, -26, 3.4, 9, 'rgba(255,255,255,.18)', .15);
    el(c, 0, -40, 25, 6, '#2c5c80'); el(c, 0, -40, 21, 4.4, '#2c1a14');
    const leaf = (x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .32, l, 0); c.quadraticCurveTo(l * .5, l * .26, 0, 0); c.fillStyle = LG(c, 0, -l * .3, 0, l * .3, [[0, '#7cb88c'], [1, '#2c5c44']]); c.fill(); st(c, [[0, 0], [l * .92, 0]], 'rgba(220,255,220,.4)', .7); c.restore(); };
    for (const [x, a, l] of [[-6, -2.5, 30], [4, -.7, 32], [-2, -1.9, 26], [6, -1.2, 24], [-8, -3.0, 22]]) leaf(x, -42, a, l);
    for (const [cx, cy] of [[-22, -100], [6, -112], [24, -90]]) { c.strokeStyle = '#4c8c64'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(cx * .3, (cy - 42) / 2 - 20, cx, cy + 6); c.stroke(); }
    for (const [cx, cy, r] of [[-22, -100, 1], [6, -112, 1.1], [24, -90, .9]]) {
      c.save(); c.translate(cx, cy); c.scale(r, r);
      c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-8, -12, 0, -13); c.quadraticCurveTo(8, -12, 9, 0); c.lineTo(5, -2); c.lineTo(2, 2); c.lineTo(-2, -1); c.lineTo(-6, 2); c.closePath();
      c.fillStyle = LG(c, 0, -13, 0, 2, [[0, '#ffffff'], [1, '#b8d8ff']]); c.fill(); el(c, 0, 1, 2, 2.6, '#fff6c0');
      c.restore();
    }
  };
  // ------------------------------------------------------------------ 6 brass telescope on a wooden tripod, aimed at the window
  const scopeArt = (c) => {
    shadow(c, 36);
    for (const [fx, fy] of [[-30, 0], [28, -1], [-2, 5]]) { c.strokeStyle = wood(c, fx - 3, fx + 3); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -60); c.lineTo(fx, fy); c.stroke(); el(c, fx, fy, 3.4, 1.6, '#7c5a28'); }
    el(c, 0, -60, 6, 4, '#d8a848');
    c.save(); c.translate(0, -66); c.rotate(-.5);
    const seg = (x0, x1, r, col) => { c.fillStyle = LG(c, 0, -r, 0, r, col); c.beginPath(); c.roundRect(x0, -r, x1 - x0, r * 2, 2); c.fill(); };
    seg(-46, -20, 5, [[0, '#f0cc78'], [.4, '#d8a848'], [1, '#6c4c20']]);
    seg(-22, 18, 7, [[0, '#7c3c34'], [.35, '#c06858'], [1, '#3c1814']]);
    seg(16, 52, 9, [[0, '#f0cc78'], [.4, '#d8a848'], [1, '#6c4c20']]);
    for (const x of [-22, 16, 50]) { c.fillStyle = '#ffe0a0'; c.fillRect(x, x === 50 ? -10 : -8, 3, x === 50 ? 20 : 16); }
    el(c, 53, 0, 3, 9.6, '#1c2c4c'); el(c, 53.4, -3, 1.4, 4, 'rgba(160,220,255,.8)');
    c.fillStyle = '#4c3020'; c.fillRect(-50, -3, 5, 6);
    c.restore();
  };

  // pieces that point somewhere (chair, telescope...) turn toward the middle of the hall
  const make = (name, hw, ht, w, h, ox, oy, art, live, turns) => {
    const spr = lazy(() => sprite(w, h, ox, oy, art));
    return { name, hw, ht, draw(g, x, y, s, t) { G = g; const f = turns && x > 960 ? -1 : 1; put(g, spr(), x, y, s, f); if (live) { g.save(); g.translate(x, y); g.scale(s * f, s); live(t); g.restore(); } } };
  };
  const list = [
    make('Celestial globe', 40, 136, 90, 150, 45, 140, globeArt, (t) => { const u = (t * .12) % 1; if (u < .5) { const a = u * 2 * Math.PI; sparkle(Math.cos(a) * -20, -92 + Math.sin(a) * -8 - 6, 2.2, Math.sin(u * 2 * Math.PI) * .9); } }),
    make('Reading chair', 66, 120, 160, 130, 60, 124, chairArt, (t) => flame(76.5, -66, 1, t, 1), true),
    make('Tome stack', 62, 78, 140, 92, 56, 84, tomesArt, (t) => flame(-3, -68, .9, t, 2), true),
    make('Great hourglass', 32, 120, 70, 134, 35, 126, glassArt, (t) => { { const u = t % 5.5; if (u < .7) sparkle(-7 + Math.sin(t * .3) * 4, -22, 1.6, Math.sin(u / .7 * Math.PI) * .9); } G.fillStyle = 'rgba(248,208,136,.85)'; G.fillRect(-.6, -54, 1.2, 18 + Math.sin(t * 9) * 1.5); glow(0, -52, 22, 'rgba(255,210,140,.8)', .25); }),
    make('Moonflower', 32, 122, 80, 134, 40, 126, flowerArt, (t) => { for (const [x, y, p] of [[-22, -104, 0], [6, -117, 2], [24, -94, 4]]) glow(x, y, 22, 'rgba(200,225,255,.9)', .35 + Math.sin(t * 1.3 + p) * .15); const u = (t * .2) % 1; sparkle(6 + Math.sin(u * 9) * 8, -120 - u * 30, 1.8, (1 - u) * .8); }),
    make('Brass telescope', 50, 112, 120, 126, 56, 120, scopeArt, (t) => { const u = t % 7; if (u < .8) sparkle(46 * Math.cos(-.5) - 0 * Math.sin(-.5) + 7, -66 + 53 * Math.sin(-.5) - 2, 2.4, Math.sin(u / .8 * Math.PI)); }, true),
  ];
  // ------------------------------------------------------------------ sky pieces: drift in the open air of the hall
  // painted with the holders' kit (same soft light), origin = bottom middle; they bob a little as one cached sprite
  const kitDraw = (fn) => (c) => { const H = window.LibraryHolders.kit; H.use(c); fn(H.K, H.P6); };
  const armArt = kitDraw((K) => {
    const { glow, stroke, oval, A, soft, gold, spark } = K, y = -62;
    glow(0, y, 70, '#ffd890', .3);
    stroke((c) => { c.moveTo(-10, y - 58); c.lineTo(10, y + 58); }, '#b48a48', 3);
    for (const [rx, ry, r] of [[48, 48, 0], [48, 15, .28], [15, 48, .28], [48, 15, -.9]]) { stroke(oval(0, y, rx, ry, r), '#9a6f3c', 5); stroke(oval(0, y, rx, ry, r), '#e8c374', 3); stroke(oval(-.8, y - .8, rx, ry, r), A('#fff4c8', .45), 1); }
    soft(oval(0, y, 14, 14), [-14, y - 14, 28, 28], '#4c7cd0', { rim: .5 }); glow(0, y, 22, '#9cd0ff', .5);
    for (const d of [-1, 1]) gold(oval(d * 10, y + d * 58, 5, 5), [d * 10 - 5, y + d * 58 - 5, 10, 10]);
    spark(-30, y - 34, 1.6, '#fff4d0', .8);
  });
  const potArt = kitDraw((K) => {
    const { glass, glow } = K, g = K.ctx();
    glow(0, -50, 70, '#c8a0ff', .22);
    for (const [x, y, r, col, kind, a] of [[-34, -16, 13, '#7cf0a0', 1, -.32], [4, -30, 16, '#ff7cb8', 0, .12], [40, -10, 10, '#8cb8ff', 2, .4]]) { g.save(); g.translate(x, y); g.rotate(a); glass(0, 0, r, col, 3, kind); g.restore(); }
  });
  // a seer's crystal ball in a gold claw stand, mist and a far galaxy turning inside
  const orbArt = kitDraw((K) => {
    const { soft, oval, gold, lathe, glow, rad, fill, clipped, curve, A, spark, stroke } = K, y = -62;
    glow(0, y, 80, '#9c8cff', .3);
    lathe(0, [[10, y + 30], [16, y + 40], [26, y + 50], [22, y + 58]], '#b48a48', { shine: .6 });
    gold(oval(0, y + 58, 24, 6), [-24, y + 52, 48, 12]);
    fill(oval(0, y, 38, 38), rad(-10, y - 12, 4, 40, [[0, '#d8f0ff'], [.35, '#6c8ce0'], [.75, '#2c2c7c'], [1, '#140c3c']]));
    clipped(oval(0, y, 38, 38), () => {
      for (let i = 0; i < 4; i++) stroke((c) => c.ellipse(0, y + 4, 28 - i * 5, 9 - i * 1.5, -.3, 0.3 + i, 4 + i), A(i % 2 ? '#c8a8ff' : '#8ce0ff', .55), 2.2 - i * .3);
      glow(4, y + 4, 22, '#ffd0f0', .5); fill(oval(0, y + 26, 40, 14), A('#e8e0ff', .18));
    });
    stroke(oval(0, y, 38, 38), A('#e8f4ff', .55), 1.6);
    curve([-26, y - 14], [-22, y - 28], [-8, y - 32], A('#ffffff', .75), 3.4); fill(oval(-14, y - 24, 4, 2.6, -.6), A('#ffffff', .8));
    for (const d of [-1, 0, 1]) { curve([d * 10, y + 32], [d * 30, y + 24], [d * 30 + (d || .01) * 2, y + 8], '#9a6f3c', 5.5); curve([d * 10, y + 32], [d * 30, y + 24], [d * 30 + (d || .01) * 2, y + 8], '#e8c374', 2.6); }
    spark(26, y - 30, 2, '#fff4d0', .9);
  });
  const hatArt = kitDraw((K) => {
    const { soft, blob, oval, gold, spark, glow, curve, A } = K;
    glow(0, -50, 64, '#b89cff', .25);
    soft(oval(0, -18, 46, 11, -.1), [-46, -29, 92, 22], '#4c3478', { rim: .3 });
    soft((c) => { c.moveTo(-26, -22); c.bezierCurveTo(-16, -56, -6, -86, 8, -104); c.quadraticCurveTo(26, -112, 36, -96); c.quadraticCurveTo(22, -98, 16, -86); c.bezierCurveTo(14, -60, 22, -40, 26, -24); c.quadraticCurveTo(0, -14, -26, -22); c.closePath(); }, [-26, -112, 62, 98], '#5c3c90', { rim: .3 });
    gold((c) => { c.moveTo(-25, -26); c.quadraticCurveTo(0, -18, 25, -28); c.lineTo(24, -36); c.quadraticCurveTo(0, -27, -23, -34); c.closePath(); }, [-25, -36, 50, 18]);
    for (const [x, y, r] of [[-6, -54, 2], [8, -72, 1.6], [-12, -40, 1.4], [32, -100, 2.2]]) spark(x, y, r, '#ffe9a0', .9);
    curve([-14, -30], [-10, -56], [2, -84], A('#ffffff', .2), 3);
  });
  const tomeArt = kitDraw((K, P6) => {
    const { glow } = K;
    glow(0, -40, 74, '#9c8cff', .3);
    P6.openBook(0, -22, 1.7, 0, '#7c2c5c');
    for (const [x, y, i] of [[-30, -62, 2], [0, -78, 5], [30, -64, 8]]) { glow(x, y, 16, '#c8a8ff', .5); P6.rune(x, y, i, 16, '#f4e8ff'); }
  });
  const skyMake = (name, hw, ht, art, live) => {
    const spr = lazy(() => sprite(hw * 2 + 40, ht + 40, hw + 20, ht + 20, art));
    return { name, hw, ht, sky: true, draw(g, x, y, s, t) { G = g; const by = y + Math.sin(t * .7) * 5 * s; put(g, spr(), x, by, s, 1); if (live) { g.save(); g.translate(x, by); g.scale(s, s); live(t); g.restore(); } } };
  };
  const sky = [
    skyMake('Drifting armillary', 62, 128, armArt, (t) => { glow(0, -62, 26, 'rgba(160,210,255,.9)', .2 + .15 * Math.sin(t * 1.3)); const a = t * .6; sparkle(Math.cos(a) * 48, -62 + Math.sin(a) * 48, 1.8, .8); }),
    skyMake('Floating potions', 58, 80, potArt, (t) => { for (let i = 0; i < 3; i++) { const u = (t * .3 + i / 3) % 1; sparkle(-30 + i * 34, -50 - u * 40, 1.2, (1 - u) * .7); } }),
    skyMake('Seer\'s crystal ball', 50, 116, orbArt, (t) => { glow(4, -58, 30, 'rgba(200,170,255,.9)', .25 + .15 * Math.sin(t * 1.4)); const a = t * .9; sparkle(Math.cos(a) * 24, -62 + Math.sin(a) * 8, 1.4, .8); }),
    skyMake('Drifting wizard hat', 48, 114, hatArt, (t) => { const u = (t * .4) % 1; sparkle(34 - u * 70, -96 + u * 70, 1.4, Math.sin(u * Math.PI) * .9); }),
    skyMake('Hovering spellbook', 62, 96, tomeArt, (t) => { [[-30, -62], [0, -78], [30, -64]].forEach(([x, y], i) => glow(x, y, 20, 'rgba(200,170,255,.9)', .15 + .15 * Math.sin(t * 1.6 + i * 2))); }),
  ];
  return { list, sky };
})();

'use strict';
// AQUARIUM - a side-view reef tank with a slow day / moonlit night cycle. Every icon group floats inside ONE wobbly glass air bubble that fish swim
// around and nose at. Depth: a far volcano, kelp forest, rock arch and broken galleon painted into the backdrop, a sharp
// seabed with corals, rock caves and amphorae the fish hide in, and a few close
// kelp clumps / corals in front (they fade away wherever an icon bubble needs the room). Soft swaying godrays.
// Creatures: all alien. Sixteen small species, curl-tailed drifters, a hunter, a garden-backed shellback, a moonveil,
// two distant colossi, a lantern cephalid and a coil warden (../aquarium-fauna.js), ten larger residents with their own
// gaits (../aquarium-aliens.js), plus jellyfish, a manta, a squid, crabs and a leviathan far behind it all.
Modes.aquarium = function (E) {
  const TAU = U.TAU;
  let domes = [], domeT = 0;
  let reef = [], snow = [], octo = null, eel = null, squid = null, whale = null, hermit = null, ink = [], caves = [], bigShark = null, bigT = Infinity, farSub = null;
  // rare visitors: a colossal kraken / sea serpent deep in the background, and a scuba diver up front
  let monster = null, monsterT = Infinity, monsterKind = Math.random() < 0.5 ? 'kraken' : 'serpent', diver = null, diverT = U.rand(35, 70);
  let erupt = null, farY = 0, sunRays = null, mola = null, ground = null, groundY = 0, front = [], bf = null, vig = null, caustic = null, bgKey = '', fish = [], jelly = [], food = [], bubbles = [], rings = [], crabs = [], extras = [], bubT = 0, quipCool = 6, tapT = 0;
  // big visitors take turns: only one is on screen at a time, with a quiet gap in between (idle = waiting forever)
  const VISITS = ['manta', 'whale', 'bigShark', 'sub', 'deep'];
  let visitI = 0, visitGap = 8;
  const floorY = (x) => E.h - 74 + Math.sin(x * 0.006) * 12 + Math.sin(x * 0.017 + 1) * 5;
  const sandY = (x) => Math.min(E.h - 10, floorY(x) + 52); // the open strip of sand in front of the reef, where walkers walk

  const fauna = AquariumFauna();
  // sprite painted above 1:1 so it stays crisp; draw it with its logical size .lw
  function hiSprite(size, fn, k = 1.6) { const c = U.cache(Math.ceil(size * k), Math.ceil(size * k), (g) => { g.scale(k, k); g.translate(size / 2, size / 2); fn(g); }, true); c.lw = Math.ceil(size * k) / k; return c; }
  const put = (g, s) => g.drawImage(s, -s.lw / 2, -s.lw / 2, s.lw, s.lw);

  // ------------------------------------------------------------ corals (painted straight into the cached layers)
  // flat cartoon shapes: one body colour, one highlight tone. Every painter grows upwards from its base (x, y).
  const PAL = [['#f0644c', '#ffab8f'], ['#ff9f1c', '#ffd166'], ['#b84fd6', '#e3a6f2'], ['#e8508c', '#ff9fc4'], ['#2fb79a', '#8ee0b0'], ['#e8c33c', '#fff09a'], ['#6a6fe0', '#aab4ff']];
  function staghorn(g, x, y, h, c, tip) {
    const segs = [], tips = [];
    const arm = (px, py, a, len, w) => { const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len; segs.push([px, py, ex, ey, w]); tips.push([ex, ey, w]); return [ex, ey]; };
    for (const [a, len, w, side] of [[-2.25, 0.5, 0.13, 1], [-1.57, 0.64, 0.15, -1], [-0.92, 0.46, 0.13, -1]]) { const [ex, ey] = arm(x, y, a, h * len, h * w); arm((x + ex) / 2, (y + ey) / 2, a + side * 0.75, h * 0.26, h * w * 0.75); const [tx, ty] = arm(ex, ey, a - side * 0.3, h * 0.26, h * w * 0.78); arm((ex + tx) / 2, (ey + ty) / 2, a + side * 0.62, h * 0.17, h * w * 0.6); arm((x + ex * 2) / 3, (y + ey * 2) / 3, a - side * 0.95, h * 0.16, h * w * 0.62); }
    g.lineCap = 'round'; g.strokeStyle = c; for (const [px, py, ex, ey, w] of segs) { g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); }
    g.fillStyle = tip; for (const [ex, ey, w] of tips) { U.circle(g, ex, ey, w * 0.34); g.fill(); }
  }
  function brain(g, x, y, rad, c, hi) {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rad, rad * 0.8, 0, Math.PI, 0); g.fill();
    g.fillStyle = hi; U.ellipse(g, x - rad * 0.38, y - rad * 0.48, rad * 0.3, rad * 0.16, -0.6); g.fill();
    g.strokeStyle = 'rgba(120,50,60,.3)'; g.lineWidth = Math.max(2, rad * 0.07); g.lineCap = 'round';
    for (let k = 1; k <= 3; k++) { const rr = rad * k * 0.25; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI, w = 1 + Math.sin(i * 1.55) * 0.07; const px = x + Math.cos(a) * rr * w, py = y + Math.sin(a) * rr * 0.8 * w; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  }
  function plates(g, x, y, w, c, hi) {
    g.strokeStyle = '#8a4f78'; g.lineCap = 'round'; g.lineWidth = w * 0.13; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - w * 0.12, y - w * 0.3, x + w * 0.04, y - w * 0.62); g.stroke();
    for (const [dx, dy, k] of [[-0.22, 0.26, 0.66], [0.25, 0.42, 0.56], [0.02, 0.64, 1]]) { const px = x + dx * w, py = y - dy * w, pw = w * 0.48 * k;
      g.fillStyle = c; U.ellipse(g, px, py, pw, pw * 0.24); g.fill(); g.fillStyle = hi; U.ellipse(g, px, py - pw * 0.07, pw * 0.86, pw * 0.13); g.fill(); }
  }
  function tubes(g, x, y, h, c, hi) {
    for (const [dx, k] of [[-0.24, 0.66], [0.02, 1], [0.27, 0.48]]) { const bx = x + dx * h, th = h * k, w = h * 0.2;
      g.fillStyle = c; g.beginPath(); g.roundRect(bx - w / 2, y - th, w, th + 4, w * 0.4); g.fill();
      g.fillStyle = hi; g.beginPath(); g.roundRect(bx - w * 0.3, y - th * 0.86, w * 0.18, th * 0.66, w * 0.09); g.fill(); U.ellipse(g, bx, y - th, w * 0.62, w * 0.3); g.fill();
      g.fillStyle = 'rgba(40,10,50,.55)'; U.ellipse(g, bx, y - th, w * 0.34, w * 0.15); g.fill(); }
  }
  function fan(g, x, y, h, c, hi) {
    g.strokeStyle = c; g.lineWidth = h * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * 0.26); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h * 0.2); g.bezierCurveTo(x - h * 0.62, y - h * 0.46, x - h * 0.5, y - h, x, y - h); g.bezierCurveTo(x + h * 0.5, y - h, x + h * 0.62, y - h * 0.46, x, y - h * 0.2); g.fill();
    g.strokeStyle = hi; g.lineWidth = Math.max(1.6, h * 0.024); for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x, y - h * 0.24); g.quadraticCurveTo(x + k * h * 0.05, y - h * 0.62, x + k * h * 0.12, y - h * (0.92 - Math.abs(k) * 0.07)); g.stroke(); }
  }
  function polyps(g, x, y, rad, c, hi) { // cauliflower soft coral
    const heads = [[-0.72, -0.45, 0.46], [0.74, -0.5, 0.48], [-0.32, -1.02, 0.46], [0.38, -1.08, 0.44], [0, -0.5, 0.62]];
    g.fillStyle = c; for (const [dx, dy, k] of heads) { U.circle(g, x + dx * rad, y + dy * rad, k * rad); g.fill(); }
    g.fillStyle = hi; for (const [dx, dy, k] of heads) { U.circle(g, x + (dx - k * 0.28) * rad, y + (dy - k * 0.32) * rad, k * rad * 0.3); g.fill(); }
  }
  function anemone(g, x, y, k, hue, r) {
    g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round';
    g.fillStyle = `hsl(${hue},45%,38%)`; g.beginPath(); g.moveTo(-16, 2); g.quadraticCurveTo(-18, -18, -12, -26); g.lineTo(12, -26); g.quadraticCurveTo(18, -18, 16, 2); g.fill();
    for (let i = 0; i < 30; i++) { const a = -Math.PI + (i / 29) * Math.PI + (r() - 0.5) * 0.2, len = 26 + r() * 22, bx = Math.cos(a) * 10, by = -26, ex = bx + Math.cos(a) * len * 0.8 + (r() - 0.5) * 8, ey = by + Math.sin(a) * len - 6;
      g.strokeStyle = `hsl(${hue},${60 + r() * 20}%,${55 + r() * 12}%)`; g.lineWidth = 6; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * len * 0.4, by - len * 0.5, ex, ey); g.stroke();
      g.fillStyle = `hsl(${hue},80%,88%)`; U.circle(g, ex, ey, 3.4); g.fill(); }
    g.restore();
  }
  function kelp(g, x, y, h, w, c, hi, r) { // one ribbon blade with round leaves
    const bend = (r() - 0.5) * h * 0.35, ph = r() * 6;
    const at = (f) => [x + bend * f * f + Math.sin(f * 6 + ph) * w * f, y - h * f];
    const line = () => { g.beginPath(); for (let i = 0; i <= 20; i++) { const [px, py] = at(i / 20); i ? g.lineTo(px, py) : g.moveTo(px, py); } };
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; line(); g.stroke();
    g.fillStyle = c; for (let i = 3; i <= 18; i += 3) { const [px, py] = at(i / 20), sd = (i / 3) % 2 ? 1 : -1; U.ellipse(g, px + sd * w * 1.2, py - w * 0.7, w * 1.4, w * 0.56, -sd * 0.7); g.fill(); }
    g.strokeStyle = hi; g.lineWidth = w * 0.22; line(); g.stroke();
  }
  // ------------------------------------------------------------ rocks: chunky shaded boulders with strata, moss and dark hollows
  const STONE = { slate: ['#343a62', '#535c8c', '#7f8bbd'], mauve: ['#44355c', '#6a5486', '#9a83b4'], sand: ['#54424f', '#86696d', '#bb9a8f'], teal: ['#27455c', '#436c82', '#72a0aa'] };
  function boulder(g, x, base, w, h, tone, r, moss = true) {
    const [dk, mid, lt] = STONE[tone], N = 13, pts = [], lean = (r() - 0.5) * w * 0.22;
    for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI, c = Math.cos(a), k = i === 0 || i === N ? 1 : 0.8 + r() * 0.34 + (i % 4 === 2 ? 0.08 : 0); pts.push([x + Math.sign(c) * Math.pow(Math.abs(c), 0.8) * w / 2 * k - Math.sin(a) * lean, base + Math.sin(a) * h * k]); }
    const shape = (dx = 0, dy = 0) => { g.beginPath(); g.moveTo(pts[0][0] + dx, base + 7 + dy); g.lineTo(pts[0][0] + dx, pts[0][1] + dy);
      for (let i = 1; i < N; i++) { const [px, py] = pts[i], [nx, ny] = pts[i + 1], mx = (px + nx) / 2, my = (py + ny) / 2; if (i % 4 === 1) { g.lineTo(px + dx, py + dy); g.lineTo(mx + dx, my + dy); } else g.quadraticCurveTo(px + dx, py + dy, mx + dx, my + dy); }
      g.lineTo(pts[N][0] + dx, pts[N][1] + dy); g.lineTo(pts[N][0] + dx, base + 7 + dy); g.closePath(); };
    shape(); g.fillStyle = dk; g.fill(); g.save(); g.clip();
    shape(-w * 0.07, -h * 0.13); g.fillStyle = mid; g.fill();
    // sunlit top face
    g.fillStyle = lt; g.beginPath(); g.moveTo(x - w * 0.42, base - h * 0.62); g.quadraticCurveTo(x - w * 0.28, base - h * 1.2, x + w * 0.12, base - h * 1.12); g.quadraticCurveTo(x + w * 0.34, base - h * 0.98, x + w * 0.2, base - h * 0.8); g.lineTo(x + w * 0.02, base - h * 0.72); g.lineTo(x - w * 0.12, base - h * 0.82); g.lineTo(x - w * 0.24, base - h * 0.62); g.closePath(); g.fill();
    // strata: a dark seam with a light edge under it
    g.lineCap = 'round'; for (let k = 0; k < (h > 60 ? 3 : 1); k++) { const y = base - h * (0.16 + k * 0.23) + (r() - 0.5) * h * 0.12, x0 = x + (k % 2 ? r() * w * 0.2 - w * 0.05 : -w * (0.52 - r() * 0.16)), x1 = x0 + w * (0.22 + r() * 0.3), sag = (r() - 0.35) * h * 0.26;
      for (const [col, dy, lw] of [[dk, 0, 3.2], [lt, 3.4, 1.4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y + dy); g.quadraticCurveTo((x0 + x1) / 2, y + sag + dy, (x0 + x1) / 2 + w * 0.06, y + sag * 0.4 + dy); g.lineTo(x1, y + sag * 0.9 + dy); g.stroke(); } }
    for (let i = 0; i < w / 18; i++) { const px = x + (r() - 0.5) * w * 0.8, py = base - r() * h * 0.75, k = 1.6 + r() * 2.6; g.fillStyle = lt; U.ellipse(g, px, py + 1.2, k, k * 0.7); g.fill(); g.fillStyle = dk; U.ellipse(g, px, py, k, k * 0.7); g.fill(); }
    if (moss) { const [c1, c2] = [['#2f9a72', '#6fd09a'], ['#b0508c', '#e48cbc'], ['#8a9a38', '#c4d466']][(r() * 3) | 0], from = 2 + ((r() * 3) | 0), to = from + 4;
      for (const [col, rad, dy] of [[c1, 0.085, 3], [c2, 0.05, 0]]) { g.fillStyle = col; for (let i = from; i < to; i++) for (let f = 0; f < 1; f += 0.34) { const px = U.lerp(pts[i][0], pts[i + 1][0], f), py = U.lerp(pts[i][1], pts[i + 1][1], f); U.circle(g, px, py + dy + 2, Math.max(2.5, Math.min(w, h) * rad * (0.7 + 0.5 * Math.sin(i * 2.7 + f * 9)))); g.fill(); } } }
    g.restore();
  }
  function hollow(g, x, y, rx, ry, tone, tilt = 0) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.translate(-x, -y); // a dark opening with an overhang above and a lit sill below
    const lt = STONE[tone][2], dk = STONE[tone][0];
    const mouth = (k) => { g.beginPath(); g.moveTo(x - rx * k, y + ry * 0.72 * k); g.bezierCurveTo(x - rx * 1.14 * k, y - ry * 0.7 * k, x - rx * 0.4 * k, y - ry * 1.18 * k, x + rx * 0.1 * k, y - ry * k); g.bezierCurveTo(x + rx * 0.9 * k, y - ry * 0.86 * k, x + rx * 1.12 * k, y - ry * 0.1 * k, x + rx * k, y + ry * 0.66 * k); g.quadraticCurveTo(x, y + ry * 1.02 * k, x - rx * k, y + ry * 0.72 * k); g.closePath(); };
    mouth(1.18); g.fillStyle = dk; g.fill(); mouth(1); g.fillStyle = '#141b38'; g.fill(); mouth(0.66); g.fillStyle = '#080d22'; g.fill();
    g.strokeStyle = lt; g.lineWidth = Math.max(2, ry * 0.13); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - rx * 0.96, y + ry * 0.86); g.quadraticCurveTo(x, y + ry * 1.16, x + rx * 0.96, y + ry * 0.8); g.stroke(); g.restore();
  }
  function pebbles(g, x, base, r) { for (const [dx, w] of [[-34, 26], [2, 17], [26, 31]]) { const [dk, mid, lt] = STONE[['slate', 'mauve', 'sand', 'teal'][(r() * 4) | 0]], px = x + dx + (r() - 0.5) * 10, py = base + r() * 5 - w * 0.12, tilt = (r() - 0.5) * 0.5; g.fillStyle = dk; U.ellipse(g, px, py, w * 0.52, w * 0.32, tilt); g.fill(); g.fillStyle = mid; U.ellipse(g, px - w * 0.04, py - w * 0.05, w * 0.44, w * 0.25, tilt); g.fill(); g.fillStyle = lt; U.ellipse(g, px - w * 0.13, py - w * 0.13, w * 0.19, w * 0.09, tilt - 0.3); g.fill(); } }
  function grotto(g, x, fy, tone, r) {
    boulder(g, x + 4, fy, 190, 132, tone, r); boulder(g, x - 78, fy + 8, 84, 68, tone, r); boulder(g, x + 82, fy + 10, 74, 48, tone, r, false);
    hollow(g, x - 20, fy - 24, 40, 27, tone, -0.12); hollow(g, x + 38, fy - 76, 25, 8, tone, -0.55);
    boulder(g, x + 30, fy + 12, 66, 30, tone, r, false); pebbles(g, x - 40, fy + 14, r);
    caves.push({ x: x - 20, y: fy - 24, r: 28 }, { x: x + 38, y: fy - 76, r: 13 });
  }
  function ledge(g, x, fy, tone, r) { // stacked slabs with deep slits between them
    g.fillStyle = '#0d1430'; g.beginPath(); g.roundRect(x - 62, fy - 52, 124, 58, 16); g.fill();
    boulder(g, x - 66, fy + 6, 66, 58, tone, r, false); boulder(g, x + 66, fy + 8, 72, 52, tone, r, false);
    boulder(g, x + 2, fy - 42, 188, 36, tone, r);
    g.fillStyle = '#0d1430'; U.ellipse(g, x + 6, fy - 78, 40, 9); g.fill();
    boulder(g, x - 40, fy - 74, 62, 26, tone, r, false); boulder(g, x + 26, fy - 83, 108, 46, tone, r);
    pebbles(g, x + 22, fy + 14, r);
    caves.push({ x: x - 2, y: fy - 22, r: 28 }, { x: x - 2, y: fy - 78, r: 12 });
  }
  function rockArch(g, x, fy, tone, r) {
    g.fillStyle = 'rgba(10,20,54,.78)'; g.beginPath(); g.moveTo(x - 46, fy + 6); g.bezierCurveTo(x - 46, fy - 96, x + 46, fy - 96, x + 46, fy + 6); g.fill();
    boulder(g, x - 62, fy + 6, 72, 104, tone, r, false); boulder(g, x + 62, fy + 8, 80, 92, tone, r, false);
    boulder(g, x - 2, fy - 72, 172, 54, tone, r);
    hollow(g, x + 70, fy - 30, 13, 14, tone);
    pebbles(g, x - 62, fy + 14, r);
    caves.push({ x, y: fy - 30, r: 28 }, { x: x + 70, y: fy - 30, r: 12 });
  }
  function amphora(g, x, y) { // clay jar lying on its side, mouth to the right: a snug hideout
    g.save(); g.translate(x, y); g.rotate(-0.12);
    g.strokeStyle = '#a8552f'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, -48); g.quadraticCurveTo(18, -70, 32, -38); g.stroke();
    g.fillStyle = '#c96f43'; g.beginPath(); g.moveTo(-64, -14); g.bezierCurveTo(-60, -56, -4, -62, 20, -42); g.quadraticCurveTo(30, -36, 40, -40); g.lineTo(46, -4); g.quadraticCurveTo(32, -8, 22, -2); g.bezierCurveTo(-2, 14, -60, 12, -64, -14); g.fill();
    g.strokeStyle = '#8f4426'; g.lineWidth = 5; for (const px of [-36, 6]) { g.beginPath(); g.moveTo(px, -47); g.quadraticCurveTo(px + 9, -21, px, 3); g.stroke(); }
    g.fillStyle = '#e8996a'; U.ellipse(g, -24, -38, 20, 6, -0.12); g.fill();
    g.fillStyle = '#e8996a'; U.ellipse(g, 44, -22, 9, 20, 0.05); g.fill(); g.fillStyle = '#1d0f14'; U.ellipse(g, 45, -22, 6, 15, 0.05); g.fill();
    g.restore();
  }

  // ------------------------------------------------------------ background
  // Golden wreck cove (painted by ../aquarium-art.js), twice: golden day / moonlit night, cross-faded by the cycle.
  // slow day -> dusk -> moonlit night -> dawn cycle (seconds); night = 0 by day, 1 after dark
  const T_DAY = 210, T_DUSK = 45, T_NIGHT = 140, T_DAWN = 45, T_ALL = T_DAY + T_DUSK + T_NIGHT + T_DAWN;
  let cyc = 0, night = 0, dark = null;
  function nightAt(c) { c %= T_ALL; if (c < T_DAY) return 0; c -= T_DAY; if (c < T_DUSK) return U.smooth(c / T_DUSK); c -= T_DUSK; if (c < T_NIGHT) return 1; return 1 - U.smooth((c - T_NIGHT) / T_DAWN); }
  // moonlit copy of an already painted sprite
  function moonlit(src) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(18,36,110,.32)'; g.fillRect(0, 0, c.width, c.height); return c; }
  // Water and far reef are baked into ONE full-screen image (one full-screen draw per frame instead of two). Only while
  // a sea monster swims between them are they painted as two layers (split), and dropped again when it has gone.
  function paintBackdrop(moon) { const W = E.w, H = E.h; return U.cache(W, H, (g) => { AquariumArt.water(g, W, H, moon); AquariumArt.far(g, W, H, moon); }); }
  function paintSplit(moon) {
    const W = E.w, H = E.h;
    return { bg: U.cache(W, H, (g) => AquariumArt.water(g, W, H, moon)), far: U.cache(W, H - farY, (g) => { g.translate(0, -farY); AquariumArt.far(g, W, H, moon); }) };
  }
  let split = null; // { day, moon } while a monster is out
  const drop = (o) => { if (o) for (const c of [o.bg, o.far]) c.width = c.height = 0; };
  function syncSplit() {
    if (!monster) { if (split) { drop(split.day); drop(split.moon); split = null; } return; }
    const t0 = performance.now();
    if (!split) split = { day: paintSplit(false), moon: null };
    if (dark && !split.moon) split.moon = paintSplit(true); else if (!dark && split.moon) { drop(split.moon); split.moon = null; }
    const ms = performance.now() - t0; if (ms > 1 && window.wp && /perf=1/.test(location.search)) wp.reportError(`aquarium split painted in ${ms.toFixed(0)}ms`);
  }
  // soft godrays: bundles of thin streaks painted tiny, so scaling them up blurs them for free
  function paintRays(tint, core, mid, edge) {
    return {
      beams: [0, 1, 2].map((v) => U.cache(48, 192, (g) => { const r = U.rng(60 + v);
        const streak = (cx, w, a) => { const gr = g.createLinearGradient(cx - w, 0, cx + w, 0); gr.addColorStop(0, `rgba(${tint},0)`); gr.addColorStop(0.5, `rgba(${tint},${a})`); gr.addColorStop(1, `rgba(${tint},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(24 + (cx - 24) * 0.35 - w * 0.4, 0); g.lineTo(24 + (cx - 24) * 0.35 + w * 0.4, 0); g.lineTo(cx + w, 192); g.lineTo(cx - w, 192); g.closePath(); g.fill(); };
        streak(24, 21, 0.42); for (let i = 0; i < 4; i++) streak(10 + r() * 28, 2 + r() * 5, 0.35 + r() * 0.4);
        g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, 0, 0, 192); f.addColorStop(0, 'rgba(0,0,0,.75)'); f.addColorStop(0.12, 'rgba(0,0,0,1)'); f.addColorStop(0.55, 'rgba(0,0,0,.42)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, 48, 192); })),
      glow: U.cache(256, 128, (g) => { g.scale(1, 0.5); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, core); gr.addColorStop(0.35, mid); gr.addColorStop(1, edge); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); })
    };
  }
  // the moonlit set only exists from dusk to dawn
  // Dusk/dawn: day and moonlit backdrops are blended into ONE cached image, refreshed only when the fade moves a step
  // (64 steps over 45 s, ~1.4 repaints a second), so each frame draws one full-screen backdrop instead of two.
  let mix = null, mixQ = -1;
  const dropMix = () => { if (mix) { mix.width = mix.height = 0; mix = null; mixQ = -1; } };
  function backdrop() {
    if (!dark) return bf;
    const q = Math.round(night * 64) / 64; if (q <= 0) return bf; if (q >= 1) return dark.bf;
    if (!mix) { mix = document.createElement('canvas'); mix.width = bf.width; mix.height = bf.height; }
    if (mixQ !== q) { mixQ = q; const m = mix.getContext('2d'); m.globalAlpha = 1; m.drawImage(bf, 0, 0); m.globalAlpha = q; m.drawImage(dark.bf, 0, 0); m.globalAlpha = 1; }
    return mix;
  }
  function syncNight() {
    if (night <= 0 || night >= 1) dropMix();
    if (night <= 0) { if (dark) { dark.bf.width = dark.bf.height = 0; dark.ground.width = dark.ground.height = 0; for (const p of front) if (p.cvN) { p.cvN.width = p.cvN.height = 0; p.cvN = null; } } dark = null; return; }
    if (dark) return;
    dark = { bf: paintBackdrop(true), ground: moonlit(ground), rays: paintRays('170,208,255', 'rgba(185,215,255,.6)', 'rgba(140,185,255,.28)', 'rgba(130,170,255,0)') };
    for (const p of front) p.cvN = moonlit(p.cv);
  }

  function paintGround(g, W, H) {
    const r = U.rng(71);
    const fg = g.createLinearGradient(0, H - 100, 0, H); fg.addColorStop(0, '#f6e7b8'); fg.addColorStop(1, '#cfae6a'); g.fillStyle = fg; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, floorY(x)); g.lineTo(W, H); g.fill();
    g.strokeStyle = 'rgba(160,120,50,.28)'; g.lineWidth = 2; for (let y = 14; y < 90; y += 14) { g.beginPath(); for (let x = 0; x <= W; x += 14) { const yy = floorY(x) + y + Math.sin(x * 0.03 + y) * 3; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    for (let i = 0; i < W / 90; i++) { const x = r() * W, y = floorY(x) + 18 + r() * 42, k = 3 + r() * 4; g.fillStyle = ['#b9a58a', '#fdf0d8', '#d9a88c'][(r() * 3) | 0]; U.ellipse(g, x, y, k, k * 0.6); g.fill(); }
  }
  // The floor is split into slots: a coral, an anemone (clownfish home) or a rock formation / jar full of hideouts,
  // with clear spots for the eel den, and loose boulders filling the seams behind them.
  // facing only changes when a fish really means it, so a flat sprite never flickers back and forth
  function steer(f, dt, want, cool) {
    f.turnCd = (f.turnCd || 0) - dt; f.urge = want && want !== f.dir ? (f.urge || 0) + dt : Math.max(0, (f.urge || 0) - dt * 2);
    if (f.urge > 1.8 && f.turnCd <= 0) { f.dir = want; f.urge = 0; f.turnCd = cool; }
  }
  const turnTo = (f, dt) => { const d = f.dir - f.flip; f.flip += Math.sign(d) * Math.min(Math.abs(d), dt * 5); };
  const flat = (v) => (Math.abs(v) < 0.3 ? (v < 0 ? -0.3 : 0.3) : v); // never thinner than this mid-turn
  const SLOTS = ['fan', 'grotto', 'anemone', 'brain', 'ledge', 'staghorn', 'arch', 'eel', 'tubes', 'grotto', 'jar', 'anemone', 'staghorn', 'plates', 'ledge', 'brain', 'arch', 'soft'];
  let eelX = 0;
  function paintReef(g, W) {
    const rr = U.rng(21), n = Math.max(8, Math.round(W / 175)), step = W / n; reef = []; caves = []; eelX = 0;
    const list = []; for (let i = 0; i < n; i++) list.push(SLOTS[i % SLOTS.length]);
    if (!list.includes('eel')) list[n - 1] = 'eel';
    const tones = ['slate', 'mauve', 'teal', 'sand'];
    for (let i = 0; i <= n; i++) { const x = i * step + (rr() - 0.5) * 30; boulder(g, x, floorY(x) - 2, 70 + rr() * 44, 36 + rr() * 34, tones[(i + 1) % 4], rr); }
    let formed = 0;
    for (let i = 0; i < n; i++) {
      const type = list[i], x = (i + 0.5) * step + (rr() - 0.5) * step * 0.1, fy = floorY(x);
      if (type === 'eel') { eelX = x; boulder(g, x - 58, fy + 6, 66, 50, 'slate', rr); boulder(g, x + 50, fy + 10, 44, 26, 'mauve', rr, false); continue; }
      g.fillStyle = 'rgba(0,20,60,.22)'; U.ellipse(g, x + 6, fy + 10, 90, 12); g.fill();
      if (type === 'grotto' || type === 'ledge' || type === 'arch') { const tone = tones[formed++ % 4]; (type === 'grotto' ? grotto : type === 'ledge' ? ledge : rockArch)(g, x, fy + 2, tone, rr);
        if (type === 'grotto') { staghorn(g, x - 40, fy - 94, 52, PAL[formed % 3][0], PAL[formed % 3][1]); polyps(g, x + 82, fy - 40, 15, PAL[6][0], PAL[6][1]); }
        else if (type === 'ledge') { fan(g, x + 46, fy - 108, 50, PAL[3][0], PAL[3][1]); brain(g, x - 46, fy - 92, 16, PAL[5][0], PAL[5][1]); }
        else { tubes(g, x - 26, fy - 103, 40, PAL[1][0], PAL[1][1]); polyps(g, x + 40, fy - 104, 13, PAL[2][0], PAL[2][1]); } }
      else if (type === 'jar') { boulder(g, x - 56, fy + 4, 80, 62, 'sand', rr); amphora(g, x, fy + 2); pebbles(g, x - 30, fy + 15, rr); caves.push({ x: x + 40, y: fy - 25, r: 15 }); }
      else {
        if (type === 'anemone') { const hue = reef.some((q) => q.type === 'anemone') ? 160 : 330; anemone(g, x, fy + 8, 1.3, hue, rr); brain(g, x + 60, fy + 12, 20, PAL[5][0], PAL[5][1]); }
        else if (type === 'staghorn') { staghorn(g, x, fy + 10, 128, PAL[0][0], PAL[0][1]); brain(g, x + 62, fy + 14, 24, PAL[4][0], PAL[4][1]); }
        else if (type === 'brain') { brain(g, x, fy + 14, 54, PAL[5][0], PAL[5][1]); polyps(g, x - 66, fy + 8, 18, PAL[3][0], PAL[3][1]); }
        else if (type === 'fan') { fan(g, x - 8, fy + 8, 128, PAL[2][0], PAL[2][1]); brain(g, x + 46, fy + 14, 28, PAL[3][0], '#ffc4dc'); }
        else if (type === 'plates') { plates(g, x, fy + 10, 124, PAL[3][0], PAL[3][1]); brain(g, x - 58, fy + 14, 21, PAL[1][0], PAL[1][1]); }
        else if (type === 'tubes') { tubes(g, x, fy + 10, 108, PAL[1][0], PAL[1][1]); polyps(g, x + 54, fy + 6, 20, PAL[6][0], PAL[6][1]); }
        else { polyps(g, x, fy + 8, 42, PAL[3][0], PAL[3][1]); fan(g, x + 56, fy + 8, 66, PAL[6][0], PAL[6][1]); }
        reef.push({ x, type });
      }
    }
  }
  // ------------------------------------------------------------ close-up plants and corals (in front of the fish)
  function makeFront(W, H) {
    front = [];
    const tall = Math.min(330, H * 0.32), add = (x, w, h, sway, thicket, fn) => { const cv = U.cache(w, h + 30, (g) => { g.translate(w / 2, h + 20); fn(g); }, true); front.push({ x, w, h, sway, cv, a: 1, ph: front.length * 1.9, thicket }); };
    const weeds = (seed, h, n, c1, c2) => (g) => { const r = U.rng(seed); for (let i = 0; i < n; i++) kelp(g, (i - (n - 1) / 2) * 24 + (r() - 0.5) * 8, 12, h * (0.55 + r() * 0.4), 9, i % 2 ? c1 : c2, 'rgba(200,250,160,.55)', r); boulder(g, -26, 18, 64, 40, 'slate', r); boulder(g, 30, 22, 48, 28, 'mauve', r, false); };
    add(46, 200, tall, 0.045, true, weeds(81, tall, 4, '#1f8a56', '#2fa866'));
    add(W - 40, 180, tall * 0.88, 0.045, true, weeds(97, tall * 0.88, 4, '#1f8a56', '#3aa04e'));
    add(W * 0.37, 140, 120, 0.07, true, weeds(113, 120, 3, '#a03c6a', '#c0507a'));
    add(W * 0.84, 180, 74, 0, false, (g) => { const r = U.rng(151); boulder(g, 8, 30, 86, 54, 'teal', r); brain(g, -36, 30, 30, '#d9772b', '#ffc27a'); polyps(g, 38, 24, 24, '#8d4fc0', '#c89af0'); });
    for (const p of front) if (p.thicket) caves.push({ x: p.x, y: floorY(p.x) - Math.min(64, p.h * 0.4), r: 34, thicket: true });
  }
  function drawFront(g, t) {
    for (const p of front) {
      if (p.a < 0.02) continue;
      g.save(); g.globalAlpha = p.a; g.translate(p.x, E.h - 14); if (p.sway) g.transform(1, 0, Math.sin(t * 0.7 + p.ph) * p.sway, 1, 0, 0);
      g.drawImage(p.cv, -p.w / 2, -p.h - 20); if (night > 0 && p.cvN) { g.globalAlpha = p.a * night; g.drawImage(p.cvN, -p.w / 2, -p.h - 20, p.cv.width, p.cv.height); } g.restore();
    }
  }
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    farY = Math.round(H * 0.13); // nothing in the far layer reaches higher than the volcano's haze
    bf = paintBackdrop(false); dark = null; dropMix(); if (split) { drop(split.day); drop(split.moon); split = null; }
    erupt = AquariumArt.eruption(W, H);
    // the seabed lives on its own strip so whales and monsters pass BEHIND it
    groundY = Math.max(0, H - 320);
    ground = U.cache(W, H - groundY, (g) => { g.translate(0, -groundY); paintGround(g, W, H); paintReef(g, W); });
    makeFront(W, H);
    sunRays = paintRays('255,250,222', 'rgba(255,252,225,.95)', 'rgba(220,255,240,.45)', 'rgba(190,255,250,0)');
    vig = U.vignette(W, H, 0.45, 0.45, '0,15,70');
    caustic = U.cache(300, 300, (q) => { const small = document.createElement('canvas'); small.width = small.height = 150; const g = small.getContext('2d'); g.scale(0.5, 0.5); const r = U.rng(5); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round';
      // wobbly net of light: jittered grid, neighbours joined with bowed lines
      const N = 6, p = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) p.push([(i + 0.15 + r() * 0.7) * 50, (j + 0.15 + r() * 0.7) * 50]);
      const get = (i, j) => { const q0 = p[((j + N) % N) * N + ((i + N) % N)]; return [q0[0] + Math.floor(i / N) * 300, q0[1] + Math.floor(j / N) * 300]; };
      for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) for (const [di, dj] of [[1, 0], [0, 1]]) { const a = get(i, j), b = get(i + di, j + dj), bow = ((i + N) % N * 7 + (j + N) % N * 13 + di) % 5 - 2; g.lineWidth = 2.2 + Math.abs(bow); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + bow * 8, (a[1] + b[1]) / 2 - bow * 7, b[0], b[1]); g.stroke(); }
      q.drawImage(small, 0, 0, 300, 300); small.width = small.height = 0; });
  }
  function drawRays(g, t) {
    const W = E.w, H = E.h, n = Math.max(9, Math.round(W / 180)), sx = W * 0.6, sy = -H * 0.6;
    g.save(); g.globalCompositeOperation = 'lighter';
    // sunlight by day, moonlight after dark; both are drawn only while one fades into the other
    const lights = [[sunRays, 1 - night]]; if (dark) lights.push([dark.rays, night]);
    for (const [set, k] of lights) if (k > 0.01) { g.globalAlpha = (0.34 + 0.06 * Math.sin(t * 0.5)) * k; g.drawImage(set.glow, sx - W * 0.36, -H * 0.2, W * 0.72, H * 0.4); }
    for (let i = 0; i < n; i++) { // beams fan out from one sun above the surface, each breathing at its own pace
      const ph = i * 2.39, x = (i + 0.2 + ((i * 37) % 7) / 12) * W * 1.1 / n - W * 0.05 + Math.sin(t * 0.09 + ph) * 38, w = 64 + ((i * 53) % 5) * 42, len = H * (0.68 + ((i * 31) % 4) * 0.12);
      const breathe = 0.5 + 0.5 * Math.sin(t * (0.22 + (i % 3) * 0.09) + ph);
      g.save(); g.translate(x, -18); g.rotate(-Math.atan2(x - sx, -sy) + Math.sin(t * 0.13 + ph * 1.7) * 0.028);
      for (const [set, k] of lights) if (k > 0.01) { g.globalAlpha = (0.07 + 0.2 * breathe * breathe) * k; g.drawImage(set.beams[i % 3], -w / 2, 0, w * (0.9 + 0.2 * breathe), len); }
      g.restore();
    }
    g.fillStyle = night > 0.5 ? '#cfe4ff' : '#fffbe0'; for (let i = 0; i < 44; i++) { const a = Math.max(0, Math.sin(t * 0.7 + i * 1.9)) ** 3; if (a < 0.05) continue; g.globalAlpha = a * 0.75; U.circle(g, (i * 227.3) % W + Math.sin(t * 0.3 + i) * 22, 30 + (i * 97.7 + t * 6) % (H * 0.62), 0.9 + (i % 3) * 0.6); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------ ocean sunfish: a huge slow disc that sculls with two tall fins
  function updMola(dt) {
    const f = mola, W = E.w; if (!f.on) return;
    f.ph += dt * 2.1; f.flip += (f.dir - f.flip) * Math.min(1, dt * 1.4);
    f.x += f.dir * 24 * dt;
    if (f.x > W + 140) f.dir = -1; if (f.x < -140) f.dir = 1;
    const top = 150, low = Math.max(top, E.h - 330), blocked = (x, y) => domes.some((d) => Math.abs(d.cx - x) < d.R + 100 && Math.abs(d.cy - y) < d.R + 145);
    if (f.ty == null) f.ty = U.clamp(f.y, top, low);
    if (blocked(f.x + f.dir * 110, f.ty) || blocked(f.x, f.ty)) for (let off = 40; off < E.h; off += 40) { const y = [f.ty - off, f.ty + off].find((v) => v >= top && v <= low && !blocked(f.x, v) && !blocked(f.x + f.dir * 110, v)); if (y != null) { f.ty = y; break; } }
    f.vy = (f.vy || 0) + (U.clamp((f.ty - f.y) * 0.5, -36, 36) - (f.vy || 0)) * Math.min(1, dt * 1.2); f.y += f.vy * dt;
    if (quipCool < 0 && Math.random() < dt * 0.008) { E.say(f.x, f.y - 60, U.pick(['I am mostly fin. it works for me.', 'sunbathing is my entire job', 'no tail, no regrets', 'evolution said: good enough']), 3); quipCool = 8; }
  }
  function drawMola(g) {
    const f = mola, k = 1.1;
    g.save(); g.translate(f.x, f.y); g.scale((Math.abs(f.flip) < 0.05 ? 0.05 : f.flip) * k, k); g.rotate(Math.sin(f.ph * 0.5) * 0.035);
    fauna.moonveil(g, f.ph); g.restore();
  }

  function mkFish(kind, n, o = {}) {
    for (let i = 0; i < n; i++) { const z = 0.6 + Math.random() * 0.4, d = Math.random() < 0.5 ? 1 : -1; fish.push({ kind, x: Math.random() * E.w, y: 50 + Math.random() * (E.h - 200), vx: d * U.rand(20, 40), vy: 0, dir: d, flip: d, ph: Math.random() * TAU, z, school: o.school || kind, inflate: 1, sc: (o.sc || 1.25) * (0.85 + Math.random() * 0.3) * z, ate: 0 }); }
  }
  const SCHOOL = { glass: 8, minnow: 10, comet: 6, cross: 7, perch: 6, leaf: 5, shard: 8, ember: 9, puff: 2, nib: 7, veil: 2, wheel: 6, jet: 7, beacon: 5, boom: 6, flare: 9, prism: 7 };
  let bench = [], swapT = 25;
  // both monitors get the same head count (about 75); only small screens get fewer, icons never matter
  const crowd = () => U.clamp(E.w / 1750, 0.75, 1.1) * 0.68, size = (k) => Math.round(SCHOOL[k] * crowd());
  function bringIn(k) {
    const before = fish.length, side = Math.random() < 0.5 ? -1 : 1, y = U.rand(E.h * 0.2, E.h * 0.7); mkFish(k, size(k), { school: k });
    for (const q of fish.slice(before)) { q.x = side < 0 ? -U.rand(10, 55) : E.w + U.rand(10, 55); q.y = y + U.rand(-60, 60); q.vx = -side * U.rand(30, 50); q.dir = q.flip = -side; }
  }
  // the cast changes: one small species swims away and another arrives
  function updCast(dt) {
    const W = E.w;
    swapT -= dt;
    if (swapT < 0 && !fish.some((f) => f.leaving)) {
      swapT = U.rand(22, 40);
      const here = [...new Set(fish.filter((f) => SCHOOL[f.kind]).map((f) => f.kind))], old = here[0];
      if (old) for (const f of fish) if (f.kind === old) { f.leaving = f.x < W / 2 ? -1 : 1; f.hideT = 0; f.hidden = 0; f.cave = null; }
    }
    for (let i = fish.length - 1; i >= 0; i--) {
      const f = fish[i]; if (!f.leaving || (f.x > -60 && f.x < W + 60)) continue;
      fish.splice(i, 1);
      if (!fish.some((q) => q.kind === f.kind)) { bench.push(f.kind); bringIn(bench.shift()); }
    }
  }
  function init() {
    makeBg(); fish = [];
        bench = Object.keys(SCHOOL).sort(() => Math.random() - 0.5);
    for (let i = 15; i > 0; i--) { const k = bench.shift(); mkFish(k, size(k), { school: k }); }
    swapT = 25;
    ['curl', 'curlGold', 'curlRose'].forEach((skin, i) => { const dir = i === 1 ? -1 : 1; fish.push({ kind: 'curl', skin, x: E.w * (0.15 + i * 0.3 + Math.random() * 0.15), y: E.h - 190 - Math.random() * 220, vx: 0, vy: 0, dir, flip: dir, ph: Math.random() * TAU, z: 0.9, sc: [1, 0.85, 1.15][i], school: 'curl', inflate: 1, wait: 0 }); });
    fish.push({ kind: 'shark', x: E.w * 0.3, y: E.h * 0.35, vx: 22, vy: 0, dir: 1, flip: 1, ph: 0, z: 0.55, sc: 0.95, school: 'shark', inflate: 1 }, { kind: 'turtle', x: E.w * 0.7, y: E.h * 0.5, vx: -18, vy: 0, dir: -1, flip: -1, ph: 0, z: 1, sc: 1, school: 'turtle', inflate: 1 });
    // five jellyfish at the very most, three or four of them about at the start, spread across the tank
    const out = Math.random() < 0.5 ? 3 : 4;
    jelly = Array.from({ length: 5 }, (_, i) => { const j = newJelly(); j.wait = i < out ? 0 : U.rand(15, 50); j.x = E.w * (i + 0.2 + Math.random() * 0.6) / out; j.y = U.rand(100, E.h - 320); return j; });
    crabs = [{ x: E.w * 0.25, dir: 1, ph: 0, k: 'crab' }, { x: E.w * 0.6, dir: -1, ph: 2, k: 'crab' }, { x: E.w * 0.8, dir: 1, ph: 1, k: 'star' }, { x: E.w * 0.45, dir: 1, ph: 4, k: 'star' }];
    mola = { on: true, x: E.w * 0.82, y: E.h * 0.4, dir: -1, flip: -1, ph: 0, turn: 0, fresh: true };
    extras = [{ kind: 'manta', x: -200, y: E.h * 0.3, vx: 40, t: 0, wait: Infinity }];
    const W = E.w, H = E.h;
    snow = Array.from({ length: Math.round(W * H / 25000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(3, 9), s: U.rand(0.8, 2) }));
    octo = { x: W * 0.35, y: 0, vx: 12, hue: 20, th: 20, ht: 0, swim: 0, vy: 0, ph: 0, cool: 0 };
    eel = { x: eelX || W * 0.7, out: 0, target: 0.6, t: 0, jaw: 0 };
    squid = { x: -100, y: H * 0.4, vx: 0, vy: 0, a: 0, pulse: 0, wait: 15 };
    whale = { x: -700, y: H * 0.42, wait: Infinity, type: 'shark' };
    farSub = { x: -200, y: H * 0.3, dir: 1, wait: Infinity };
    hermit = { x: W * 0.55, dir: 1, hide: 0, ph: 0, wait: 0 };
    aliens.init(); initShoals();
  }
  // distant giants, painted once at high resolution; `wet` washes them with the water colour so they stay far away
  function giant(w, h, fn) { const k = 1.35, c = U.cache(Math.ceil(w * k), Math.ceil(h * k), (g) => { g.scale(k, k); g.translate(w / 2, h / 2); fn(g); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(30,112,168,.36)'; g.fillRect(-w / 2, -h / 2, w, h); }, true); c.lw = w; c.lh = h; return c; }
  const [giantA, giantB] = fauna.colossi(giant);
  // the far-off research submarine: painted once (and hazed like the giants), its lamp beam too
  const farHull = giant(220, 120, (g) => {
    const path = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
    const seam = (d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(new Path2D(d)); };
    const grad = (y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c)); return l; };
    const disc = (x, y, r, c) => { g.fillStyle = c; U.circle(g, x, y, r); g.fill(); };
    // tail fins and shrouded propeller
    path('M-58 -8C-70 -16 -78 -30 -90 -34C-92 -24 -86 -12 -82 -4Z', grad(-34, -4, ['#c8b458', '#776a3c']));
    path('M-58 8C-70 16 -78 28 -88 30C-90 20 -86 12 -82 4Z', grad(4, 30, ['#8a7a40', '#4a4430']));
    seam('M-93 -16C-99 -8 -99 8 -93 16', '#3c4a5c', 5); seam('M-95 -13C-99 -6 -99 6 -95 13', '#9fb4c4', 1.2);
    // conning tower, rail, periscope and snorkel
    path('M-18 -20C-14 -36 -12 -42 -4 -43L18 -43C26 -42 28 -34 32 -20Z', grad(-43, -20, ['#e8d070', '#a89048']));
    seam('M-12 -38C0 -41 14 -41 24 -37', '#fff0b0', 1.4); seam('M2 -43L2 -56Q2 -59 6 -59L11 -59', '#5a6878', 2.6); seam('M16 -43L16 -51', '#5a6878', 1.8);
    for (const x of [-10, 0, 10, 20]) seam('M' + x + ' -43L' + x + ' -48', '#8494a4', 0.9); seam('M-10 -48L20 -48', '#8494a4', 0.9);
    disc(8, -31, 4.6, '#7a6a38'); disc(8, -31, 3.2, '#bfe8f0');
    // hull
    const hull = 'M76 0C76 -16 56 -23 24 -23L-22 -22C-50 -20 -74 -10 -86 -3L-86 3C-74 10 -50 20 -22 22L24 23C56 23 76 16 76 0Z';
    path(hull, grad(-23, 23, ['#f4e08a', '#d8bc58', '#a08c48', '#4e5040']));
    g.save(); g.clip(new Path2D(hull));
    path('M-90 7C-40 12 30 12 80 6L80 30L-90 30Z', 'rgba(50,64,84,.55)'); seam('M-90 7C-40 12 30 12 80 6', '#c25a3c', 3);
    seam('M-60 -13C-30 -20 20 -21 56 -16', 'rgba(255,252,220,.75)', 3.4);
    for (const x of [-52, -28, 46]) { seam('M' + x + ' -26Q' + (x + 5) + ' 0 ' + x + ' 26', 'rgba(70,56,24,.5)', 1); seam('M' + (x + 1.4) + ' -26Q' + (x + 6.4) + ' 0 ' + (x + 1.4) + ' 26', 'rgba(255,244,190,.4)', 0.8); }
    for (let x = -68; x <= 56; x += 7) disc(x, -15 + Math.abs(x) * 0.04, 0.8, 'rgba(90,70,30,.7)');
    g.restore();
    for (const x of [-38, -14, 10, 32]) { disc(x, -3, 6.4, '#7a6630'); disc(x, -3, 5, '#e8d890'); disc(x, -3, 3.8, '#2e6478'); disc(x - 1.2, -4.4, 1.5, 'rgba(230,252,255,.9)'); }
    // bow viewing dome with its frame
    path('M54 -18C72 -15 80 -8 80 0C80 8 72 15 54 18C62 8 62 -8 54 -18Z', grad(-18, 18, ['#d8f8ff', '#5aa8c0', '#24506a']));
    seam('M54 -18C62 -8 62 8 54 18', '#7a6630', 3); seam('M59 -7L79 -5M59 8L78 7', 'rgba(60,80,90,.6)', 1); seam('M64 -13Q73 -10 76 -5', 'rgba(255,255,255,.85)', 1.6);
    // lamp, side thruster, skids
    path('M58 20L68 18L70 24L60 26Z', '#4a5868'); disc(69, 21, 2.6, '#fff6c0');
    disc(-48, 9, 8, '#5a6878'); disc(-48, 9, 5.4, '#2a3648'); seam('M-52 9L-44 9M-48 5L-48 13', '#8ea4b8', 1.2);
    seam('M-34 20L-38 34M30 22L34 34', '#4a5868', 2.6); seam('M-52 34C-20 36 20 36 46 34Q52 33 54 29', '#6a7a8a', 3);
  });
  const farBeam = U.cache(220, 100, (g) => { const lg = g.createLinearGradient(0, 0, 220, 0); lg.addColorStop(0, 'rgba(255,250,200,.2)'); lg.addColorStop(1, 'rgba(255,250,200,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(0, 48); g.lineTo(220, 4); g.lineTo(220, 96); g.closePath(); g.fill(); }, true);
  function drawFarSub(g, s, t) {
    g.save(); g.translate(s.x, s.y + Math.sin(t * 0.4) * 4); g.scale(s.dir, 1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(farBeam, 69, -27, 220, 100); g.restore();
    g.drawImage(farHull, -farHull.lw / 2, -farHull.lh / 2, farHull.lw, farHull.lh);
    const k = Math.cos((t * 10) % TAU); g.fillStyle = 'rgba(150,180,200,.8)'; U.ellipse(g, -97, -6 * k, 2, 6 * Math.abs(k) + 0.6); g.fill(); U.ellipse(g, -97, 6 * k, 2, 6 * Math.abs(k) + 0.6); g.fill();
    g.restore();
  }
  let shoals = [];
  function initShoals() {
    shoals = [[0, 0.3, 0.3, 10], [1, 0.72, 0.56, 10]].map(([hue, fx, fy, n]) => ({ hue, x: E.w * fx, y: E.h * fy, dir: Math.random() < 0.5 ? 1 : -1, ty: E.h * fy, wait: 3, fright: 0, stay: U.rand(45, 70),
      fish: Array.from({ length: n }, () => { const a = Math.random() * TAU, r = Math.sqrt(Math.random()); return { ox: Math.cos(a) * r * 95, oy: Math.sin(a) * r * 42, x: E.w * fx + Math.cos(a) * r * 95, y: E.h * fy + Math.sin(a) * r * 42, vx: 0, vy: 0, ph: Math.random() * TAU, s: 0.95 + Math.random() * 0.4, flip: 1 }; }) }));
  }
  function updShoals(dt) {
    const m = E.mouse, t = E.time;
    for (const sh of shoals) {
      sh.wait -= dt; if (sh.wait < 0) { sh.wait = U.rand(4, 10); sh.ty = U.rand(E.h * 0.14, E.h * 0.68); if (Math.random() < 0.08) sh.dir *= -1; }
      sh.stay -= dt;
      if (sh.stay > 0) { if (sh.x < 160) sh.dir = 1; if (sh.x > E.w - 160) sh.dir = -1; }
      else if (sh.x < -240 || sh.x > E.w + 240) { sh.hue = (sh.hue + 1) % 3; sh.stay = U.rand(45, 70); sh.dir = sh.x < 0 ? 1 : -1; sh.y = sh.ty = U.rand(E.h * 0.2, E.h * 0.6); for (const f of sh.fish) { f.x = sh.x + f.ox * sh.dir; f.y = sh.y + f.oy; } }
      sh.fright = Math.max(0, sh.fright - dt);
      let push = 0; for (const d of domes) { const dx = sh.x - d.cx, dy = sh.y - d.cy, dd = Math.hypot(dx, dy) || 1, lim = d.R + 120; if (dd < lim) push += (dy >= 0 ? 1 : -1) * (lim - dd); }
      sh.x += sh.dir * (46 + sh.fright * 60) * dt; sh.y = U.clamp(sh.y + (U.clamp((sh.ty - sh.y) * 0.3, -30, 30) + push * 1.4) * dt, 90, E.h - 180);
      for (const f of sh.fish) {
        const wob = Math.sin(t * 1.4 + f.ph), tx = sh.x + f.ox * sh.dir + wob * 9, ty = sh.y + f.oy + Math.cos(t * 1.9 + f.ph * 2) * 6;
        let ax = (tx - f.x) * 3 - f.vx * 2.4 + sh.dir * 100, ay = (ty - f.y) * 3 - f.vy * 2.8;
        if (m.power > 0.2) { const d = Math.hypot(f.x - m.x, f.y - m.y) || 1; if (d < 130) { const k = (1 - d / 130) * 1600; ax += (f.x - m.x) / d * k; ay += (f.y - m.y) / d * k; sh.fright = 1; } }
        if (bigShark) { const d = Math.hypot(f.x - bigShark.x, f.y - bigShark.y) || 1; if (d < 260) { ax += (f.x - bigShark.x) / d * 700; ay += (f.y - bigShark.y) / d * 700; } }
        for (const d of domes) { const dx = f.x - d.cx, dy = f.y - d.cy, dd = Math.hypot(dx, dy) || 1, edge = d.R * d.grow + 10; if (dd < edge) { ax += dx / dd * (edge - dd) * 20; ay += dy / dd * (edge - dd) * 20; } }
        f.vx += ax * dt; f.vy += ay * dt; const v = Math.hypot(f.vx, f.vy); if (v > 190) { f.vx *= 190 / v; f.vy *= 190 / v; }
        f.x += f.vx * dt; f.y += f.vy * dt; f.ph += dt * 0.4;
        f.cd = (f.cd || 0) - dt; if (f.cd <= 0 && Math.abs(f.vx) > 30 && f.flip !== Math.sign(f.vx)) { f.flip = Math.sign(f.vx); f.cd = 1.5; }
      }
    }
  }
  function drawShoals(g, t) {
    for (const sh of shoals) for (const f of sh.fish) { g.save(); g.translate(f.x, f.y); g.scale(f.flip * f.s, f.s); g.rotate(U.clamp(f.vy / 160, -0.4, 0.4)); fauna.shoal(g, sh.hue, t * 13 + f.ph * 7); g.restore(); }
  }

  const aliens = AquariumAliens(E, { floorY: sandY, domes: () => domes, fish: () => fish, night: () => night,
    big: () => [mola && { x: mola.x, y: mola.y, r: 80 }, ...fish.filter((f) => f.kind === 'shark' || (f.kind === 'turtle' && !f.off)).map((f) => ({ x: f.x, y: f.y, r: 70 }))].filter(Boolean) });
  init();

  // ------------------------------------------------------------ icons -> glass air bubbles
  // One bubble per (round) icon group. Fish avoid them, nose at them, and they shed little bubbles.
  function drawDome(g, d, t) {
    const k = U.outBack(U.clamp(d.grow, 0, 1)); if (k < 0.03) return;
    const R = d.R * k, w1 = Math.sin(t * 1.3 + d.seed) * 0.025, w2 = Math.cos(t * 1.7 + d.seed * 0.3) * 0.025 + d.poke;
    g.save(); g.translate(d.cx, d.cy + Math.sin(t * 0.6 + d.seed) * 3); g.scale(1 + w1 - w2 * 0.5, 1 - w1 + w2);
    g.fillStyle = 'rgba(190,240,255,.10)'; U.circle(g, 0, 0, R); g.fill();
    // rim: brighter at the bottom-right (refraction) and top-left (reflection)
    g.lineWidth = 2.2; g.strokeStyle = 'rgba(220,250,255,.55)'; U.circle(g, 0, 0, R); g.stroke();
    g.lineWidth = 6; g.strokeStyle = 'rgba(140,220,255,.18)'; g.beginPath(); g.arc(0, 0, R - 4, 0.1, 1.9); g.stroke();
    g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(0, 0, R * 0.86, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; U.ellipse(g, -R * 0.5, -R * 0.62, R * 0.07, R * 0.04, -0.7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * 0.9, Math.PI * 0.15, Math.PI * 0.55); g.stroke();
    g.restore();
  }
  function updDomes(dt) {
    domeT -= dt;
    if (domeT < 0) { domeT = 0.25; const old = domes; domes = U.roundGroups(E.icons, 135, 22, 64); for (const d of domes) { const o = old.find((q) => Math.hypot(q.cx - d.cx, q.cy - d.cy) < 40); d.poke = o ? o.poke : 0; d.pv = o ? o.pv : 0; d.nudgeCd = o ? o.nudgeCd : 0; } }
    for (const d of domes) { d.nudgeCd = (d.nudgeCd || 0) - dt; d.pv += (-d.poke * 60 - d.pv * 4) * dt; d.poke += d.pv * dt; if (Math.random() < dt * 0.5 * d.grow) bubbles.push({ x: d.cx + U.rand(-d.R * 0.4, d.R * 0.4), y: d.cy - d.R + 4, r: U.rand(2, 5), ph: Math.random() * 6 }); }
  }

  function drawFish(g, f) {
    if (f.kind === 'shark' || f.kind === 'turtle') {
      g.save(); g.translate(f.x, f.y); g.scale(f.flip * f.sc, f.sc);
      if (f.kind === 'shark') { g.rotate(Math.sin(f.ph) * 0.03); fauna.hunter(g, f.ph * 1.6); } else { g.rotate(Math.sin(f.ph * 0.5) * 0.1); fauna.shellback(g, f.ph); }
      g.restore(); return;
    }
    g.save(); g.translate(f.x, f.y); g.rotate(U.clamp(f.vy / 90, -0.4, 0.4) * (f.kind === 'curl' ? 0 : f.flip)); g.scale(flat(f.flip) * f.sc, f.sc);
    if (f.kind === 'curl') g.rotate(Math.sin(f.ph) * 0.08); else if (f.kind === 'leaf') g.rotate(Math.sin(f.ph * 0.18) * 0.35); else g.rotate(Math.sin(f.ph) * 0.04);
    if (f.z < 0.8) g.globalAlpha = 0.7 + (f.z - 0.6) * 1.5;
    if (night > 0 && (f.kind === 'curl' || f.kind === 'veil')) haze(g, 0, -6, 48, f.kind === 'veil' ? 'rgba(255,110,200,A)' : 'rgba(110,235,235,A)', night * 0.4);
    fauna.fish(g, f);
    if (f.ate > 0) { g.globalAlpha = f.ate; g.fillStyle = '#fff'; U.circle(g, 16, 0, 3); g.fill(); }
    g.restore();
  }
  function haze(g, x, y, r, color, a) { const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, r, color, a); g.globalCompositeOperation = op; }
  function drawJelly(g, j) {
    g.save(); g.translate(j.x, j.y); g.scale(j.s, j.s);
    if (night > 0) haze(g, 0, 8, 75, `hsla(${j.hue},100%,72%,A)`, night * (0.5 + 0.12 * Math.sin(E.time * 1.6 + j.ph)));
    fauna.jelly(g, j.hue, E.time * 1.6 + j.ph); g.restore();
  }
  function drawManta(g, m) {
    g.save(); g.translate(m.x, m.y); if (night > 0) haze(g, -20, 0, 150, 'rgba(150,130,255,A)', night * 0.3); fauna.sailray(g, E.time + m.t); g.restore();
  }

  // ------------------------------------------------------------ bottom dwellers & big visitors
  function scare() { octo.th = 0; octo.ht = 4; octo.swim = Math.max(octo.swim, 1); octo.vy = -160; octo.vx = (Math.random() < 0.5 ? -1 : 1) * 120; for (let i = 0; i < 14; i++) ink.push({ x: octo.x + U.rand(-14, 14), y: floorY(octo.x) - 30 - octo.swim + U.rand(-10, 10), r: U.rand(8, 18), t: 0, vx: U.rand(-20, 20), vy: U.rand(-10, 20) }); if (quipCool < 0) { E.say(octo.x, floorY(octo.x) - 80 - octo.swim, U.pick(['six arms, zero chill', 'ink is my love language', 'you saw nothing. you saw ink.']), 2); quipCool = 5; } }
  function updCritters(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse;
    for (const p of snow) { p.y += p.v * dt; p.x += Math.sin(t * 0.3 + p.y * 0.01) * 3 * dt; if (p.y > H) { p.y = 0; p.x = Math.random() * W; } }
    // octopus: crawls, changes colour, jets up and sinks back
    const o = octo; o.ph += dt; o.ht -= dt; if (o.ht < 0) { o.th = U.pick([20, 300, 190, 40, 340, 160]); o.ht = U.rand(4, 9); }
    o.hue += U.wrapAng((o.th - o.hue) / 57.3) * 57.3 * Math.min(1, dt * 1.5);
    if (o.swim > 0) { o.vy += 70 * dt; o.swim = Math.max(0, o.swim - o.vy * dt); o.x += o.vx * dt; o.vx *= 1 - dt * 0.8; if (o.swim <= 0) { o.vy = 0; o.vx = (Math.random() < 0.5 ? -1 : 1) * 12; } }
    else { o.x += o.vx * dt; if (Math.random() < dt * 0.1) o.vx = U.rand(-16, 16); if (Math.random() < dt * 0.03) { o.swim = 1; o.vy = -120; o.vx = U.rand(-60, 60); } }
    if (o.x < 60) o.vx = Math.abs(o.vx); if (o.x > W - 60) o.vx = -Math.abs(o.vx);
    o.cool -= dt; if (m.power > 0.3 && o.cool < 0 && U.dist(m.x, m.y, o.x, floorY(o.x) - 30 - o.swim) < 80) { scare(); o.cool = 6; }
    for (let i = ink.length - 1; i >= 0; i--) { const q = ink[i]; q.t += dt; q.r += dt * 16; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > 4) ink.splice(i, 1); }
    // moray eel in its den
    const e = eel; e.t -= dt; if (e.t < 0) { e.target = U.pick([0, 0.4, 0.7, 1]); e.t = U.rand(3, 7); }
    if (m.power > 0.3 && U.dist(m.x, m.y, e.x, floorY(e.x) - 50) < 120) e.target = 0;
    e.v = (e.v || 0) + ((e.target - e.out) * (e.target < e.out ? 26 : 5) - (e.v || 0) * (e.target < e.out ? 9 : 4)) * dt; e.out = U.clamp(e.out + e.v * dt, 0, 1.04); e.jaw = Math.max(0, Math.sin(t * 1.3 + 1)) * 0.6;
    if (e.out > 0.9 && quipCool < 0 && Math.random() < dt * 0.05) { E.say(e.x + 30, floorY(e.x) - 110, U.pick(['I live here. rent free.', 'what are YOU looking at? the glass works both ways.', 'I bite. mostly emails.']), 2.5); quipCool = 8; }
    // squid: jet pulses
    const q = squid; if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) { q.x = Math.random() < 0.5 ? -80 : W + 80; q.y = U.rand(H * 0.2, H * 0.6); q.dir = q.x < 0 ? 1 : -1; } }
    else { q.pulse -= dt; if (q.pulse < 0) { q.pulse = U.rand(1.2, 2.2); q.vx += q.dir * 150; q.vy += U.rand(-40, 40); } q.vx *= 1 - dt * 1.4; q.vy *= 1 - dt * 1.4; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < -150 || q.x > W + 150) q.wait = U.rand(20, 45); }
    updQueue(dt);
    // whale shark far away
    if (whale.wait > 0) whale.wait -= dt; else { whale.x += 24 * dt; if (whale.x > W + 700) { whale.x = -700; whale.wait = Infinity; whale.y = U.rand(H * 0.25, H * 0.55); whale.type = whale.type === 'shark' ? 'hump' : 'shark'; } else if (whale.type === 'hump' && quipCool < 0 && whale.x > W * 0.4 && whale.x < W * 0.45) { E.say(whale.x, whale.y - 60, U.pick(['~ a 40-minute whale ballad ~', 'just passing through. it takes a while.', 'my song has no chorus. only feelings.']), 3); quipCool = 8; } }
    // far-off research submarine
    if (farSub.wait > 0) farSub.wait -= dt; else { farSub.x += farSub.dir * 28 * dt; if (farSub.x > W + 220 || farSub.x < -220) { farSub.dir = Math.random() < 0.5 ? 1 : -1; farSub.x = farSub.dir > 0 ? -200 : W + 200; farSub.y = U.rand(H * 0.18, H * 0.5); farSub.wait = Infinity; } }
    // a big shark cruises right past the glass now and then - small fish bolt for the caves
    bigT -= dt; if (!bigShark && bigT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; bigShark = { x: dir > 0 ? -300 : W + 300, y: U.rand(H * 0.3, H * 0.6), dir, ph: 0, said: false }; }
    if (bigShark) { const b = bigShark; b.x += b.dir * 75 * dt; b.ph += dt * 2; b.y += Math.sin(b.ph * 0.3) * 10 * dt; if (!b.said && b.x > W * 0.15 && b.x < W * 0.85 && quipCool < 0) { b.said = true; const f = fish.find((q) => !q.hidden && q.kind === 'perch') || fish[0]; E.say(f.x, f.y, U.pick(['shark! act natural. look like a rock.', 'everybody to the caves! not you, Kevin, you are a rock.', 'he is vegan. he SAYS he is vegan.']), 2.4); quipCool = 5; } if (b.x < -360 || b.x > W + 360) { bigShark = null; bigT = Infinity; } }
    // hermit crab
    const h = hermit; h.ph += dt; const near = m.power > 0.3 && U.dist(m.x, m.y, h.x, sandY(h.x) - 14) < 90; h.hide += ((near ? 1 : 0) - h.hide) * Math.min(1, dt * 6);
    if (h.hide < 0.3) { h.wait -= dt; if (h.wait < 0) { h.x += h.dir * 9 * dt; if (Math.random() < dt * 0.2) { h.wait = U.rand(1, 4); if (Math.random() < 0.4) h.dir *= -1; } } if (h.x < 40) h.dir = 1; if (h.x > W - 40) h.dir = -1; }
  }
  function drawCritters(g, t) {
    // eel den + eel
    const e = eel, fy = floorY(e.x);
    g.fillStyle = '#141b38'; U.ellipse(g, e.x, fy + 4, 26, 10); g.fill();
    if (e.out > 0.03) { g.save(); g.beginPath(); g.rect(e.x - 200, 0, 400, fy + 6); g.clip(); fauna.warden(g, e, t, fy); g.restore(); }
    fauna.burrow(g, e.x, fy);
    // hermit crab
    const h = hermit; g.save(); g.translate(h.x, sandY(h.x)); g.scale(h.dir, 1);
    g.translate(0, h.hide * 5); g.scale(1, 1 - h.hide * 0.12); fauna.hermit(g, h.wait < 0 ? h.ph * 5 : 0.4); g.restore();
    // octopus
    const o = octo, oy = floorY(o.x) - 12 - o.swim;
    g.save(); g.translate(o.x, oy); fauna.cephalid(g, o, t); g.restore();
    for (const q of ink) { g.fillStyle = `rgba(15,10,25,${0.5 * (1 - q.t / 4)})`; U.circle(g, q.x, q.y, q.r); g.fill(); }
    // squid
    const q = squid;
    if (q.wait <= 0) {
      const a = Math.atan2(q.vy, q.vx || q.dir); g.save(); g.translate(q.x, q.y); g.rotate(Math.abs(q.vx) > 5 ? a : (q.dir > 0 ? 0 : Math.PI));
      if (q.dir < 0) g.scale(1, -1); // keep the eye on top when heading left
      fauna.squid(g, t, Math.max(0, q.pulse - 0.9) * 0.6); g.restore();
    }
  }

  const HIDERS = { flare: 1, prism: 1, glass: 1, minnow: 1, comet: 1, cross: 1, perch: 1, leaf: 1, shard: 1, ember: 1, wheel: 1, jet: 1, beacon: 1, boom: 1 };
  const SPEED = { flare: 42, prism: 36, glass: 52, minnow: 55, comet: 68, cross: 46, perch: 30, leaf: 24, shard: 40, ember: 46, puff: 26, nib: 36, veil: 16, wheel: 30, jet: 52, beacon: 32, boom: 48 };
  const LOW = { ember: 165, perch: 110, leaf: 140, beacon: 130, veil: 120 }; // reef dwellers: preferred height above the sand
  // seahorses potter from spot to spot, facing where they go
  function updHorse(f, dt) {
    const W = E.w, fl = floorY(f.x) - 45;
    f.ph += dt * 3; f.wait -= dt;
    if (f.tx == null || f.wait < 0 || Math.hypot(f.tx - f.x, f.ty - f.y) < 25) { f.wait = U.rand(14, 30); let tx = f.x + (Math.random() < 0.5 ? -1 : 1) * U.rand(220, 700); if (tx < 80 || tx > W - 80) tx = U.clamp(2 * f.x - tx, 80, W - 80); f.tx = tx; f.ty = U.rand(Math.max(180, E.h * 0.45), floorY(tx) - 60); }
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1, v = 20 * f.sc;
    f.vx += (dx / d * v - f.vx) * Math.min(1, dt); f.vy += (dy / d * v + Math.sin(E.time * 1.3 + f.ph * 0.3) * 8 - f.vy) * Math.min(1, dt);
    for (const o of domes) { const ox = f.x - o.cx, oy = f.y - o.cy, dd = Math.hypot(ox, oy) || 1, edge = o.R * o.grow + 40; if (dd < edge) { f.x += ox / dd * (edge - dd) * 2 * dt; f.y += oy / dd * (edge - dd) * 2 * dt; f.wait = Math.min(f.wait, 3); } }
    f.x += f.vx * dt; f.y = U.clamp(f.y + f.vy * dt, 160, Math.max(170, fl));
    steer(f, dt, Math.abs(f.vx) > 6 ? Math.sign(f.vx) : 0, 6); turnTo(f, dt);
  }
  // jellyfish pulse up, sink again and drift off the side; later another floats in (3 to 5 about, never bunched)
  function newJelly() { const dir = Math.random() < 0.5 ? 1 : -1; return { x: dir > 0 ? -80 : E.w + 80, y: U.rand(100, E.h - 320), ph: Math.random() * TAU, s: 0.7 + Math.random() * 0.6, hue: [300, 190, 330, 260][(Math.random() * 4) | 0], vx: dir * U.rand(12, 22), up: Math.random() < 0.5, turn: U.rand(80, E.h - 300), wait: 0 }; }
  function updJellies(dt) {
    const m = E.mouse, t = E.time, W = E.w;
    let about = jelly.filter((j) => j.wait <= 0).length;
    for (let i = 0; i < jelly.length; i++) {
      const j = jelly[i];
      if (j.wait > 0) { j.wait -= dt; if (about < 3) j.wait = 0; if (j.wait <= 0) about++; continue; }
      const p = Math.sin(t * 1.6 + j.ph), low = floorY(j.x) - 110;
      j.y += (j.up ? (p > 0.2 ? -32 : -2) : 13) * dt; j.x += (j.vx + Math.sin(t * 0.3 + j.ph) * 6) * dt;
      if (j.up && j.y < j.turn) { j.up = false; j.turn = U.rand(E.h * 0.45, E.h - 260); } else if (!j.up && (j.y > j.turn || j.y > low)) { j.up = true; j.turn = U.rand(80, E.h * 0.4); }
      if ((j.x < -90 && j.vx < 0) || (j.x > W + 90 && j.vx > 0)) { jelly[i] = Object.assign(newJelly(), { wait: U.rand(8, 30) }); about--; continue; }
      for (const o of jelly) { if (o === j || o.wait > 0) continue; const dx = j.x - o.x, dy = j.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 230) { const k = (230 - d) * 0.25 * dt; j.x += dx / d * k; j.y += dy / d * k; } }
      if (m.power > 0.2) { const d = U.dist(j.x, j.y, m.x, m.y); if (d < 150) { j.x += ((j.x - m.x) / d) * 60 * dt; j.y += ((j.y - m.y) / d) * 60 * dt; } }
      for (const d of domes) { const dx = j.x - d.cx, dy = j.y - d.cy, dd = Math.hypot(dx, dy) || 1, edge = d.R * d.grow + 50; if (dd < edge) { j.x += (dx / dd) * (edge - dd) * 2 * dt; j.y += (dy / dd) * (edge - dd) * 2 * dt; } }
      j.y = U.clamp(j.y, 70, floorY(j.x) - 90);
    }
  }
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    cyc += dt; night = nightAt(cyc); syncNight();
    const m = E.mouse, t = E.time, W = E.w, H = E.h; quipCool -= dt;
    updDomes(dt); updCritters(dt); updMola(dt);
    // front plants give way to icon bubbles
    for (const p of front) { const top = H - 14 - p.h; let hit = false; for (const d of domes) if (Math.abs(d.cx - p.x) < d.R + p.w * 0.36 && d.cy + d.R > top) hit = true; p.a += ((hit ? 0 : 1) - p.a) * Math.min(1, dt * 3); }
    for (const f of fish) {
      if (f.kind === 'shark') { f.vx = f.dir * 24; f.x += f.vx * dt; f.y = H * 0.3 + Math.sin(t * 0.1) * 80; f.ph += dt * 1.2; if (f.x > W + 200) f.dir = -1; if (f.x < -200) f.dir = 1; f.flip += (f.dir - f.flip) * Math.min(1, dt * 0.8); continue; }
      if (f.kind === 'turtle') { if (f.off) continue; f.vx = f.dir * 26; f.x += f.vx * dt; f.y += Math.sin(t * 0.3) * 14 * dt; f.ph += dt * 3; if (f.x > W + 100) f.dir = -1; if (f.x < -100) f.dir = 1; f.flip += (f.dir - f.flip) * Math.min(1, dt * 2); if (quipCool < 0 && Math.random() < dt * 0.01) { E.say(f.x, f.y, U.pick(['been swimming since the 90s, dude', 'I have no keys. or hands. or worries.', 'the current knows where we are going']), 3); quipCool = 8; } continue; }
      if (f.kind === 'curl') { updHorse(f, dt); continue; }
      let touching = false, ax = 0, ay = 0, n = 0, cx = 0, cy = 0, nx = 0, ny = 0, sx = 0, sy = 0;
      for (const o of fish) { if (o === f || o.kind === 'shark' || o.kind === 'turtle') continue; const dx = o.x - f.x, dy = o.y - f.y, d2 = dx * dx + dy * dy; if (!(d2 <= 9000)) continue; /* also skips a broken neighbour, so it can never spread */ const d = Math.sqrt(d2) || 1; if (d < 26 * f.sc + 10) { sx -= dx / d; sy -= dy / d; } if (o.school === f.school) { n++; cx += o.x; cy += o.y; nx += o.vx; ny += o.vy; } }
      if (n) { ax += (cx / n - f.x) * 0.015 + (nx / n - f.vx) * 0.05; ay += (cy / n - f.y) * 0.012 + (ny / n - f.vy) * 0.04; }
      ax += sx * 90; ay += sy * 60;
      // bubbles ahead: pass over or under them rather than bouncing back
      for (const d of domes) { const ahead = (d.cx - f.x) * f.dir, edge = d.R * d.grow + 30; if (ahead > 0 && ahead < edge + 110 && Math.abs(f.y - d.cy) < edge) { let side = f.y < d.cy ? -1 : 1; if (d.cy - edge < 60) side = 1; else if (d.cy + edge > floorY(f.x) - 50) side = -1; ay += side * 130; } }
      for (const d of domes) { const dx = f.x - d.cx, dy = f.y - d.cy, dd = Math.hypot(dx, dy) || 1, edge = d.R * d.grow + 18; if (dd < edge + 30) { const push = (edge + 30 - dd) * 4; ax += (dx / dd) * push; ay += (dy / dd) * push; if (dd < edge + 12) touching = true; if (dd < edge + 12 && !(d.nudgeCd > 0) && Math.random() < dt * 0.3) { d.nudgeCd = 5; d.pv += 0.35; if (quipCool < 0 && Math.random() < 0.3) { E.say(f.x, f.y, U.pick(['is this a snow globe for fish?', 'hello? the desktop is calling', 'free air, limited time only']), 2); quipCool = 7; } } } }
      // hide in the rock caves when a big shark (or your finger) gets too close
      if (caves.length && HIDERS[f.kind]) { const threat = (bigShark && U.dist(f.x, f.y, bigShark.x, bigShark.y) < 420) || (monster && Math.abs(monster.x - f.x) < 520) || (m.power > 0.2 && U.dist(f.x, f.y, m.x, m.y) < 90); if (threat) f.hideT = 4 + Math.random() * 3; f.hideT = Math.max(0, (f.hideT || 0) - dt);
        // now and then a fish just drops by a hideout for a nap
        if (!threat && f.hideT <= 0 && Math.random() < dt * 0.003) { const near = caves.filter((c) => Math.abs(c.x - f.x) < 600); if (near.length) { f.cave = U.pick(near); f.hideT = 5 + Math.random() * 6; f.calm = true; } }
        if (threat) f.calm = false;
        if (f.hideT > 0) { if (!f.cave) { let bc = null, bd = 1e9; for (const c of caves) { const d = U.dist(f.x, f.y, c.x, c.y) * (0.7 + Math.random() * 0.6); if (d < bd) { bd = d; bc = c; } } f.cave = bc; } const c = f.cave, d = U.dist(f.x, f.y, c.x, c.y), pull = f.calm ? 1.4 : 3; ax += (c.x - f.x) * pull; ay += (c.y - f.y) * pull; if (d < c.r * 0.8) { f.vx *= 0.8; f.vy *= 0.8; } if (!c.thicket) f.hidden = Math.max(0, Math.min(1, (f.hidden || 0) + (d < c.r * 0.9 ? dt * 3 : -dt * 3))); f.flee = f.calm ? 1.1 : 2.6; }
        else { f.cave = null; f.calm = false; f.hidden = Math.max(0, (f.hidden || 0) - dt * 2); f.flee = 1; } }
      if (LOW[f.kind] && !(f.hideT > 0)) ay += (floorY(f.x) - LOW[f.kind] - (f.ph * 7 % 1) * 60 - f.y) * 0.09;
      if (f.kind === 'nib' && reef.length) { let home = null, hd = 1e9; for (const r of reef) if (r.type === 'anemone') { const d = Math.abs(r.x - f.x); if (d < hd) { hd = d; home = r; } } if (home) { const hy = floorY(home.x) - 70; ax += (home.x - f.x) * 0.25; ay += (hy - f.y) * 0.25; } }
      const mg = 70; if (f.leaving) ax += f.leaving * 110; else { if (f.x < mg) ax += 120; if (f.x > W - mg) ax -= 120; } if (f.y < 50) ay += 160; const fl = floorY(f.x) - 40; if (f.y > fl) ay -= (f.y - fl) * 3;
      ax += Math.cos(t * 0.3 + f.ph * 7) * 8; ay += Math.sin(t * 0.4 + f.ph * 5) * 5; ay *= 0.75;
      let boost = f.flee || 1, nearest = null, nd = 300; for (const fd of food) { const d = U.dist(f.x, f.y, fd.x, fd.y); if (d < nd) { nd = d; nearest = fd; } }
      if (nearest && f.kind !== 'puff' && f.kind !== 'veil') { ax += (nearest.x - f.x) * 0.9; ay += (nearest.y - f.y) * 0.9; boost = 1.7; if (nd < 14) { nearest.eaten = true; f.ate = 1; if (quipCool < 0 && Math.random() < 0.25) { E.say(f.x, f.y, U.pick(['five-star flake', 'compliments to the chef', 'I was promised shrimp']), 1.2); quipCool = 3; } } }
      let md = 9999; if (m.power > 0.2) { md = U.dist(f.x, f.y, m.x, m.y); if (md < 190) { const k = (1 - md / 190) * m.power, px = ((f.x - m.x) / md) * k * 1100; boost = 1 + k * 1.6;
        // a cursor ahead is dodged over or under; only one behind pushes the fish along
        if (px * f.dir > 0) ax += px; else ay += (f.y < m.y ? -1 : 1) * k * 700; ay += ((f.y - m.y) / md) * k * 900; } }
      if (f.kind === 'puff') { f.inflate += ((md < 170 ? 1.9 : 1) - f.inflate) * Math.min(1, dt * 5); if (md < 120 && quipCool < 0 && Math.random() < dt * 2) { E.say(f.x, f.y, U.pick(['personal space, please', 'I am not fat, I am defensively round', 'puffing is a reasonable response']), 2.5); quipCool = 7; } }
      f.vx += ax * dt; f.vy += ay * dt;
      const base = SPEED[f.kind] || 40, sp = Math.hypot(f.vx, f.vy), mx = base * boost;
      if (sp > mx) { f.vx *= mx / sp; f.vy *= mx / sp; } else if (sp < base * 0.45) { f.vx *= 1.04; }
      // turning: at once at the glass, otherwise only for a lasting reason; in between it keeps swimming the way it faces
      const napping = f.hideT > 0 && f.cave && U.dist(f.x, f.y, f.cave.x, f.cave.y) < f.cave.r * 2;
      if (f.leaving) f.dir = f.leaving;
      else if ((f.x < mg && f.dir < 0) || (f.x > W - mg && f.dir > 0)) { f.dir = -f.dir; f.turnCd = 3; f.urge = 0; }
      else if (!napping) steer(f, dt, ax * f.dir < -45 ? -f.dir : 0, nearest ? 3 : f.hideT > 0 ? 8 : 18);
      if (!napping && !touching && f.vx * f.dir < base * 0.4) f.vx += (f.dir * base * 0.4 - f.vx) * Math.min(1, dt * 4);
      f.x += f.vx * dt; f.y += f.vy * dt; turnTo(f, dt);
      f.ph += dt * (5 + sp * 0.1); f.ate = Math.max(0, f.ate - dt * 1.5);
      if (f.kind === 'wheel' && quipCool < 0 && Math.random() < dt * 0.008) { E.say(f.x, f.y, U.pick(['round is a valid shape', 'I was a coin in a past life', 'spinning is optional']), 3); quipCool = 8; }
      if (f.kind === 'nib' && quipCool < 0 && Math.random() < dt * 0.01) { E.say(f.x, f.y, U.pick(['the anemone is my landlord', 'stinging hugs only', 'two horns, no temper']), 3); quipCool = 8; }
    }
    updJellies(dt);
    for (const e of extras) { e.t += dt; if (e.wait > 0) { e.wait -= dt; continue; } e.x += e.vx * dt; e.y += Math.sin(e.t * 0.5) * 12 * dt; if (e.x > W + 250) { e.x = -250; e.wait = Infinity; e.y = U.rand(H * 0.15, H * 0.5); } }
    for (const c of crabs) { c.ph += dt * 4; if (c.k === 'crab') { c.x += c.dir * 16 * dt; if (c.x > W - 40) c.dir = -1; if (c.x < 40) c.dir = 1; } }
    if (crabs[0].dir === crabs[1].dir) { const c = crabs[1]; if (c.x > 80 && c.x < W - 80) c.dir *= -1; }
    for (let i = food.length - 1; i >= 0; i--) { const f = food[i]; f.t += dt; f.x += Math.sin(f.t * 2 + f.ph) * 6 * dt; f.y = Math.min(floorY(f.x) - 4, f.y + 22 * dt); if (f.eaten || f.t > 25) food.splice(i, 1); }
    bubT -= dt; if (bubT < 0) { bubT = 0.3; for (const ic of E.icons) if (ic.grow > 0.5 && floorY(ic.cx) - ic.cy < 150 && ic.seed % 4 === 1) bubbles.push({ x: ic.cx + U.rand(-10, 10), y: floorY(ic.cx) - 40, r: U.rand(2, 5), ph: Math.random() * 6 }); if (Math.random() < 0.8) { const x = Math.random() * W; bubbles.push({ x, y: floorY(x) - 6, r: U.rand(1.5, 4), ph: Math.random() * 6 }); } }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.y -= (40 + b.r * 8) * dt; b.x += Math.sin(t * 3 + b.ph) * 10 * dt; if (b.y < 18) { rings.push({ x: b.x, y: 18, r: 2, m: 12, a: 0.5 }); bubbles.splice(i, 1); } }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += dt * r.m * 1.3; if (r.r > r.m) rings.splice(i, 1); }
    tapT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 60 && tapT < 0) { rings.push({ x: m.x, y: m.y, r: 2, m: 50, a: 0.4 }); tapT = 0.3; }
    updVisitors(dt, W, H);
    aliens.update(dt); updShoals(dt); updCast(dt);
  }
  function updQueue(dt) {
    const manta = extras[0];
    if (whale.wait <= 0 || farSub.wait <= 0 || manta.wait <= 0 || bigShark || monster || bigT <= 0 || monsterT <= 0) return;
    visitGap -= dt; if (visitGap > 0) return;
    visitGap = U.rand(20, 45);
    const v = VISITS[visitI++ % VISITS.length];
    if (v === 'manta') manta.wait = 0; else if (v === 'whale') whale.wait = 0; else if (v === 'sub') farSub.wait = 0; else if (v === 'bigShark') bigT = 0; else monsterT = 0;
  }
  function updVisitors(dt, W, H) {
    // the deep one: slow, huge, far behind everything (every ~2.5-5 min, kraken and serpent take turns)
    monsterT -= dt;
    if (!monster && monsterT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; monster = { kind: monsterKind, dir, x: dir > 0 ? -390 : W + 390, y: U.rand(H * 0.36, H * 0.52), ph: 0, said: false }; monsterKind = monsterKind === 'kraken' ? 'serpent' : 'kraken';
      if (monster.kind === 'serpent') { monster.x = dir > 0 ? -270 * levScale() : W + 270 * levScale(); monster.y = U.rand(H * 0.38, H * 0.5); } }
    if (monster) {
      const mo = monster; mo.x += mo.dir * (mo.kind === 'serpent' ? W / 48 : 34) * dt; mo.ph += dt; mo.y += Math.sin(mo.ph * 0.25) * 8 * dt;
      if (!mo.said && mo.x > W * 0.3 && mo.x < W * 0.7 && quipCool < 0) { mo.said = true; const f = fish.find((q) => !q.hidden && q.kind !== 'shark') || fish[0]; if (f) E.say(f.x, f.y, U.pick(['nobody move. it hunts by movement. and by eating.', 'did the water just get colder?', 'that is not a submarine', 'I would like to unsubscribe from the deep']), 3); quipCool = 8; }
      const tail = mo.kind === 'serpent' ? 1100 * levScale() : 1100; if (mo.x < -tail || mo.x > W + tail) { monster = null; monsterT = Infinity; }
    }
    // a scuba diver swims across now and then (about every 2 min)
    diverT -= dt;
    if (!diver && diverT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; diver = { dir, x: dir > 0 ? -120 : W + 120, y: U.rand(H * 0.2, H * 0.55), ph: 0, bub: 0, said: false, wave: 0 }; }
    if (diver) {
      const d = diver; d.ph += dt; d.x += d.dir * 38 * dt; d.y += Math.sin(d.ph * 0.6) * 12 * dt;
      // stay clear of the icon bubbles
      for (const dm of domes) { const dx = d.x - dm.cx, dy = d.y - dm.cy, dd = Math.hypot(dx, dy) || 1, lim = dm.R + 50; if (dd < lim) d.y += (dy >= 0 ? 1 : -1) * Math.min(80, (lim - dd)) * dt * 2.5; }
      d.y = U.clamp(d.y, 60, floorY(d.x) - 90);
      d.bub -= dt; if (d.bub < 0) { d.bub = U.rand(0.8, 1.6); for (let k = 0; k < 3; k++) bubbles.push({ x: d.x + d.dir * 22 + U.rand(-3, 3), y: d.y - 12 - k * 6, r: U.rand(2, 4.5), ph: Math.random() * 6 }); }
      if (!d.said && d.x > W * 0.35 && d.x < W * 0.65 && quipCool < 0) { d.said = true; d.wave = 2.5; E.say(d.x, d.y - 20, U.pick(['air 40%, vibes 100%', 'hello fish, I come in peace', 'nice tank. who does your rocks?', 'is that a desktop icon? down HERE?']), 3); quipCool = 7; }
      if (d.wave > 0) d.wave -= dt;
      if (d.x < -160 || d.x > W + 160) { diver = null; diverT = U.rand(90, 150); }
    }
  }
  // ------------------------------------------------------------ the leviathan
  // One enormous sea serpent far out in the blue: a single continuous body (finned sail, paddle flippers, forked fluke,
  // long toothed jaws, swept horns). It is painted at low resolution and hazed with the colour of the water, so it
  // reads as one soft shape a long way off. Units: neck base at (0, 0), head towards +x, tail 900 behind.
  const levScale = () => Math.max(0.6, E.w / 1950);
  const LV = { x0: -1100, y0: -310, w: 1390, h: 640 };
  let levCv = null;
  function paintLeviathan(q, t, ph) {
    const DEEP = '#05294f', MID = '#0a3c69', LIGHT = '#16598a', FIN = '#0d4677';
    const N = 64, pts = [], rad = [];
    for (let i = 0; i < N; i++) { const u = i / (N - 1), x = -900 * u; pts.push([x, Math.sin(ph * 0.9 + x * 0.0072) * 62 * Math.min(1, u * 3)]);
      rad.push(u < 0.22 ? U.lerp(52, 80, U.smooth(u / 0.22)) : U.lerp(80, 7, Math.pow((u - 0.22) / 0.78, 0.8))); }
    const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }); // points up
    const at = (i, k) => [pts[i][0] + nrm[i][0] * rad[i] * k, pts[i][1] + nrm[i][1] * rad[i] * k];
    const run = (k, from = 0, to = N - 1, first = true) => { const step = from <= to ? 1 : -1; for (let i = from; ; i += step) { const [x, y] = at(i, k); if (first && i === from) q.moveTo(x, y); else q.lineTo(x, y); if (i === to) break; } };
    const slope = (i) => Math.atan2(nrm[i][0], -nrm[i][1]); // body angle (0 = level, head to the right)
    const flipper = (i, len, wide, col, back, beat) => { const [x, y] = at(i, -0.55); q.save(); q.translate(x - back, y); q.rotate(slope(i) + Math.sin(ph * 1.1 + beat) * 0.22); q.fillStyle = col;
      q.beginPath(); q.moveTo(34, -8); q.bezierCurveTo(18, len * 0.5, -len * 0.45, len * 0.92, -len * 0.95, len); q.quadraticCurveTo(-len * 0.62, len * 0.7, -len * 0.58, len * 0.46); q.quadraticCurveTo(-wide, len * 0.2, -wide, -6); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(120,200,235,.22)'; q.lineWidth = 3; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(8 - k * 14, 6); q.quadraticCurveTo(-len * 0.2 - k * 12, len * (0.5 - k * 0.08), -len * (0.8 - k * 0.12), len * (0.9 - k * 0.14)); q.stroke(); } q.restore(); };
    q.lineJoin = 'round'; q.lineCap = 'round';
    flipper(13, 150, 46, FIN, -46, 1.6); flipper(35, 92, 30, FIN, -30, 3.1); // far side, a beat behind
    // forked fluke
    { const [x, y] = pts[N - 1]; q.save(); q.translate(x, y); q.rotate(slope(N - 4) + Math.sin(ph * 1.2) * 0.18); q.fillStyle = FIN;
      q.beginPath(); q.moveTo(34, -5); q.bezierCurveTo(-30, -14, -80, -52, -150, -112); q.quadraticCurveTo(-100, -38, -72, 0); q.quadraticCurveTo(-100, 38, -140, 100); q.bezierCurveTo(-76, 48, -30, 14, 34, 5); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(120,200,235,.2)'; q.lineWidth = 2.5; for (const sd of [-1, 1]) for (let k = 1; k <= 3; k++) { q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-45, sd * k * 8, -70 - k * 22, sd * k * 29); q.stroke(); } q.restore(); }
    // the sail: tall spines joined by sagging membrane, shrinking towards the tail
    const spines = []; for (let i = 1; i + 8 < N - 6; i += 6) { const [bx, by] = at(i, 0.8), [mx, my] = at(i + 5, 1), h = 82 * (1 - i / N) + 18; spines.push([bx, by, mx + nrm[i + 5][0] * h, my + nrm[i + 5][1] * h, i]); }
    q.fillStyle = FIN; q.beginPath(); q.moveTo(spines[0][0], spines[0][1]);
    for (let k = 0; k < spines.length; k++) { const [bx, by, tx, ty, i] = spines[k], [nx, ny] = at(Math.min(N - 1, i + 6), 0.95); q.quadraticCurveTo(bx - 4, by - 26, tx, ty); q.quadraticCurveTo(nx + 10, ny - 12, nx, ny); }
    run(0.5, Math.min(N - 1, spines[spines.length - 1][4] + 6), 1, false); q.closePath(); q.fill();
    q.strokeStyle = DEEP; q.lineWidth = 5; for (const [bx, by, tx, ty] of spines) { q.beginPath(); q.moveTo(bx, by); q.quadraticCurveTo(bx - 4, by - 26, tx, ty); q.stroke(); }
    q.strokeStyle = 'rgba(160,230,250,.5)'; q.lineWidth = 1.4; for (const [bx, by, tx, ty] of spines) { q.beginPath(); q.moveTo(bx + 3, by); q.quadraticCurveTo(bx - 1, by - 26, tx, ty); q.stroke(); }
    // body: one outline, shaded from a dark back to a paler belly
    const gr = q.createLinearGradient(0, -90, 0, 100); gr.addColorStop(0, DEEP); gr.addColorStop(0.5, MID); gr.addColorStop(1, LIGHT);
    q.fillStyle = gr; q.beginPath(); run(1); run(-1, N - 1, 0, false); q.closePath(); q.fill();
    // belly plates, a lateral ridge and overlapping scale rows
    q.fillStyle = 'rgba(90,170,210,.28)'; q.beginPath(); run(-0.5, 0, N - 6); run(-0.97, N - 6, 0, false); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(4,30,60,.55)'; q.lineWidth = 3; for (let i = 2; i < N - 8; i += 2) { const [ax, ay] = at(i, -0.52), [bx, by] = at(i, -0.96); q.beginPath(); q.moveTo(ax, ay); q.quadraticCurveTo((ax + bx) / 2 - 10, (ay + by) / 2, bx, by); q.stroke(); }
    // a row of big scales, dark saddles, a crisp rim of light and a line of cold lamps
    q.strokeStyle = 'rgba(3,22,50,.75)'; q.lineWidth = 4.5; q.beginPath(); for (const [k, off] of [[0.6, 0], [0.22, 2]]) for (let i = 4 + off; i < N - 12; i += 4) { const [x, y] = at(i, k), r = rad[i] * 0.2, a = slope(i); q.moveTo(x + Math.cos(a - 1.4) * r, y + Math.sin(a - 1.4) * r); q.quadraticCurveTo(x - Math.cos(a) * r * 1.8, y - Math.sin(a) * r * 1.8, x + Math.cos(a + 1.4) * r, y + Math.sin(a + 1.4) * r); } q.stroke();
    q.fillStyle = 'rgba(3,22,50,.5)'; for (let i = 8; i < N - 12; i += 9) { const [ax, ay] = at(i, 0.98), [bx, by] = at(i + 4, 0.98), [cx2, cy2] = at(i + 1, 0.05); q.beginPath(); q.moveTo(ax, ay); q.lineTo(bx, by); q.lineTo(cx2, cy2); q.closePath(); q.fill(); }
    q.strokeStyle = 'rgba(150,232,252,.75)'; q.lineWidth = 3.6; q.beginPath(); run(0.96, 1, N - 3); q.stroke();
    for (let i = 6; i < N - 8; i += 5) { const [x, y] = at(i, -0.3), r = Math.max(2.4, rad[i] * 0.085), p = 0.6 + 0.4 * Math.sin(ph * 2 - i * 0.35); q.fillStyle = `rgba(150,255,230,${p})`; U.circle(q, x, y, r); q.fill(); }
    flipper(13, 172, 52, MID, 0, 0); flipper(35, 105, 34, MID, 0, 1.5);
    // head
    const head = { x: pts[0][0], y: pts[0][1], a: slope(2) * 0.6 };
    q.save(); q.translate(head.x, head.y); q.rotate(head.a);
    const horn = (x, y, tx, ty, w, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(x + w, y); q.bezierCurveTo(x - w, y - 36, tx + 50, ty - 12, tx, ty); q.bezierCurveTo(tx + 44, ty + 8, x - w * 1.4, y - 8, x - w, y + 10); q.closePath(); q.fill(); };
    horn(66, -50, -50, -128, 16, FIN);
    // thick neck running into the back of the skull and jaw, with gill slits
    q.fillStyle = gr; q.beginPath(); q.moveTo(-74, -50); q.quadraticCurveTo(-20, -62, 30, -62); q.lineTo(64, 20); q.quadraticCurveTo(10, 52, -74, 54); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(4,30,60,.65)'; q.lineWidth = 6; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(-14 - k * 20, -26); q.quadraticCurveTo(2 - k * 20, 6, -22 - k * 20, 36); q.stroke(); }
    const jaw = 0.13 + Math.max(0, Math.sin(ph * 0.55)) * 0.2;
    const tooth = (x, y, h) => { q.beginPath(); q.moveTo(x - 5, y); q.quadraticCurveTo(x - 1, y + h * 0.7, x - 5, y + h); q.quadraticCurveTo(x + 5, y + h * 0.5, x + 6, y); q.closePath(); q.fill(); };
    q.save(); q.translate(36, 20); q.rotate(jaw); q.translate(-36, -20);
    // barbels grow from under the chin and trail down and back, clear of the mouth (drawn first so the jaw covers the roots)
    q.strokeStyle = MID; for (const [x, y, len, w, drop] of [[158, 46, 112, 7, 66], [100, 53, 88, 5.5, 52]]) { const sway = Math.sin(ph * 1.2 + x) * 9; q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x - 4, y + drop * 0.6, x - len * 0.45, y + drop * 0.72 + sway, x - len, y + drop + sway * 1.4); q.stroke(); }
    q.fillStyle = MID; q.beginPath(); q.moveTo(10, 14); q.bezierCurveTo(90, 28, 150, 28, 204, 22); q.quadraticCurveTo(214, 31, 198, 38); q.bezierCurveTo(140, 62, 60, 66, -16, 50); q.closePath(); q.fill();
    q.fillStyle = '#a9d8ee'; for (let k = 0; k < 7; k++) tooth(80 + k * 19, 27 - (k > 4 ? 2 : 0), -(k % 2 ? 11 : 17));
    q.restore();
    q.fillStyle = '#a9d8ee'; for (let k = 0; k < 8; k++) tooth(78 + k * 20, 12 - k * 0.6, k % 3 === 0 ? 22 : 13);
    q.fillStyle = gr; q.beginPath(); q.moveTo(-24, -54); q.bezierCurveTo(30, -76, 86, -66, 122, -44); q.bezierCurveTo(160, -30, 204, -34, 238, -14); q.quadraticCurveTo(252, -2, 234, 9); q.bezierCurveTo(180, 4, 120, 18, 42, 22); q.quadraticCurveTo(10, 36, -20, 50); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(120,200,235,.35)'; q.lineWidth = 4; q.beginPath(); q.moveTo(-20, -53); q.bezierCurveTo(30, -74, 86, -64, 122, -43); q.bezierCurveTo(160, -29, 204, -33, 236, -14); q.stroke(); // light from above
    q.strokeStyle = 'rgba(4,30,60,.6)'; q.lineWidth = 4; q.beginPath(); q.moveTo(40, 6); q.quadraticCurveTo(70, -6, 130, -4); q.moveTo(150, -16); q.quadraticCurveTo(190, -20, 222, -8); q.stroke(); // cheek + snout creases
    q.fillStyle = DEEP; q.beginPath(); q.moveTo(70, -42); q.quadraticCurveTo(108, -62, 142, -34); q.quadraticCurveTo(108, -42, 70, -42); q.fill(); // heavy brow
    q.fillStyle = DEEP; for (let i = 0; i < 4; i++) { const x = 132 + i * 24, y = -41 + i * 7; q.beginPath(); q.moveTo(x - 9, y + 4); q.lineTo(x - 11, y - 12 + i); q.lineTo(x + 9, y + 5); q.fill(); }
    q.fillStyle = '#02152e'; U.ellipse(q, 220, -17, 7, 4, 0.5); q.fill();
    horn(40, -54, -108, -112, 20, DEEP);
    q.strokeStyle = 'rgba(150,232,252,.6)'; q.lineWidth = 3.5; q.beginPath(); q.moveTo(30, -66); q.bezierCurveTo(8, -90, -30, -108, -100, -112); q.stroke();
    q.restore();
    return head;
  }
  function drawLeviathan(g, mo, t) {
    const sc = levScale(), k = sc * U.bgScale, cw = Math.ceil(LV.w * k), ch = Math.ceil(LV.h * k);
    if (!levCv) levCv = document.createElement('canvas');
    if (levCv.width !== cw || levCv.height !== ch) { levCv.width = cw; levCv.height = ch; }
    const q = levCv.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cw, ch); q.setTransform(k, 0, 0, k, -LV.x0 * k, -LV.y0 * k);
    const head = paintLeviathan(q, t, mo.ph);
    // distance: wash it with the colour of the water
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(30,116,176,.44)'; q.fillRect(LV.x0, LV.y0, LV.w, LV.h); q.globalCompositeOperation = 'source-over';
    g.save(); g.translate(mo.x, mo.y); g.scale(mo.dir * sc, sc); g.drawImage(levCv, LV.x0, LV.y0, LV.w, LV.h);
    // the one thing that carries across the distance: a narrow glowing eye
    g.translate(head.x, head.y); g.rotate(head.a); g.globalAlpha = 0.85; g.fillStyle = '#b8fff0'; g.beginPath(); g.moveTo(88, -29); g.quadraticCurveTo(108, -42, 132, -30); g.quadraticCurveTo(108, -22, 88, -29); g.fill();
    g.fillStyle = '#06324a'; U.ellipse(g, 112, -31, 2.2, 6); g.fill();
    g.restore();
  }
  function drawMonster(g, t) {
    const mo = monster; if (!mo) { if (levCv) { levCv.width = levCv.height = 0; levCv = null; } return; }
    if (mo.kind === 'serpent') { drawLeviathan(g, mo, t); return; }
    const S = 1.4; g.save(); g.translate(mo.x, mo.y); g.scale(mo.dir * S, S);
    const body = night > 0.5 ? '#0f1c46' : '#1a4560', body2 = night > 0.5 ? '#142452' : '#1f506c';
    // mantle goes first, arms trail behind (-x)
    g.fillStyle = body; g.beginPath(); g.moveTo(230, 0); g.quadraticCurveTo(200, -70, 40, -64); g.quadraticCurveTo(-60, -58, -90, -20); g.lineTo(-90, 20); g.quadraticCurveTo(-60, 58, 40, 64); g.quadraticCurveTo(200, 70, 230, 0); g.fill();
    g.beginPath(); g.moveTo(170, -30); g.lineTo(260, -90); g.lineTo(220, 0); g.lineTo(260, 90); g.lineTo(170, 30); g.fill(); // fins
    g.fillStyle = body2; for (let k = 0; k < 7; k++) { U.circle(g, 140 - k * 30, -30 + (k % 3) * 22, 8 + (k % 2) * 4); g.fill(); }
    g.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const long = i >= 8, len = long ? 620 : 300 + (i % 4) * 40, y0 = -34 + (i % 8) * 10, segs = 18;
      let px = -90, py = y0;
      for (let s = 1; s <= segs; s++) {
        const f = s / segs, x = -90 - f * len, y = y0 * (1 + f * 1.8) + Math.sin(t * 1.3 + i * 0.9 - f * 5) * 26 * f;
        g.strokeStyle = body; g.lineWidth = (long ? 9 : 16) * (1 - f * 0.85) + 1; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y;
      }
      if (long) { g.fillStyle = body; U.ellipse(g, px, py, 22, 11); g.fill(); }
    }
    // a single glowing eye
    g.globalAlpha = 0.9; g.globalCompositeOperation = 'lighter'; U.glow(g, -60, -18, 34, 'rgba(255,190,70,A)', 0.55); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#ffcf6a'; U.circle(g, -60, -18, 11); g.fill(); g.fillStyle = '#1a0c00'; U.ellipse(g, -60, -18, 2.5, 9); g.fill();
    g.restore();
  }
  function drawDiver(g, t) {
    const d = diver; if (!d) return;
    const kick = Math.sin(d.ph * 5);
    g.save(); g.translate(d.x, d.y); g.scale(d.dir * 1.4, 1.4); g.rotate(Math.sin(d.ph * 0.8) * 0.05);
    // torch beam
    g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(30, 0, 220, 0); lg.addColorStop(0, 'rgba(255,250,210,.32)'); lg.addColorStop(1, 'rgba(255,250,210,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(30, 4); g.lineTo(220, -40); g.lineTo(220, 50); g.closePath(); g.fill(); g.restore();
    g.lineCap = 'round';
    // legs + fins
    for (const [sy, k] of [[-3, kick], [5, -kick]]) { g.strokeStyle = '#1d2a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, sy); g.lineTo(-34, sy + k * 5); g.stroke(); g.fillStyle = '#f2c94c'; g.beginPath(); g.moveTo(-34, sy + k * 5 - 4); g.lineTo(-58, sy + k * 9 - 8); g.lineTo(-56, sy + k * 9 + 6); g.lineTo(-34, sy + k * 5 + 4); g.fill(); }
    // body (wetsuit), tank, arm with torch
    g.fillStyle = '#22334a'; g.beginPath(); g.roundRect(-16, -9, 36, 18, 9); g.fill();
    g.fillStyle = '#e8743b'; g.beginPath(); g.roundRect(-12, -17, 28, 9, 4); g.fill(); g.fillStyle = '#9aa5b1'; g.fillRect(14, -16, 4, 7);
    g.fillStyle = '#3d8bd9'; g.fillRect(-6, -9, 4, 18);
    const wave = d.wave > 0 ? Math.sin(t * 10) * 0.6 - 0.9 : 0.2;
    g.strokeStyle = '#22334a'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 2); g.lineTo(14 + Math.cos(wave) * 18, 2 + Math.sin(wave) * 18); g.stroke();
    if (d.wave <= 0) { g.fillStyle = '#555'; g.fillRect(28, 4, 10, 5); g.fillStyle = '#fff6c0'; U.circle(g, 38, 6.5, 2.4); g.fill(); }
    // head, mask, regulator hose
    g.fillStyle = '#22334a'; U.circle(g, 26, -6, 8); g.fill();
    g.fillStyle = '#8fd8ff'; g.beginPath(); g.roundRect(26, -11, 9, 7, 3); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(31, 0); g.quadraticCurveTo(22, 10, 10, -12); g.stroke();
    g.restore();
  }

  const STRIP = new Set((new URLSearchParams(location.search).get('strip') || '').split(',')); // perf tests only
  function draw(g) {
    const t = E.time, W = E.w, H = E.h;
    if (STRIP.has('monster') && !monster) monsterT = Math.min(monsterT, 2); // perf tests only: loop the deep-sea monster
    if (STRIP.has('dusk') && !window.__ph) { window.__ph = 1; cyc = T_DAY + T_DUSK * 0.5; } // perf tests only: start at dusk
    // cross-fade painted layers: day underneath (skipped once it is fully dark), moonlit copy on top
    const fade = (day, moon, y, h) => { if (night < 1 || !dark) g.drawImage(day, 0, y, W, h); if (dark) { g.globalAlpha = night; g.drawImage(moon, 0, y, W, h); g.globalAlpha = 1; } };
    syncSplit();
    if (split) { fade(split.day.bg, split.moon && split.moon.bg, 0, H); drawMonster(g, t); fade(split.day.far, split.moon && split.moon.far, farY, H - farY); }
    else { if (!STRIP.has('bg')) g.drawImage(backdrop(), 0, 0, W, H); drawMonster(g, t); } // no monster: this only frees its canvas
    if (!STRIP.has('erupt')) erupt.draw(g, t, night);
    if (!STRIP.has('school')) AquariumArt.school(g, W, H, t);
    if (whale.wait <= 0) { const s = whale.type === 'hump' ? giantB : giantA, ws = U.clamp(W / 1900, 0.8, 1.2); g.save(); g.translate(whale.x, whale.y + Math.sin(t * 0.3) * 10); g.rotate(Math.sin(t * 0.4) * 0.02); g.scale(ws, ws); fauna.swimGiant(g, s, t); g.restore(); }
    if (farSub.wait <= 0) drawFarSub(g, farSub, t);
    g.fillStyle = 'rgba(230,250,255,.35)'; for (const p of snow) g.fillRect(p.x, p.y, p.s, p.s);
    if (!STRIP.has('rays')) drawRays(g, t);
    if (!STRIP.has('ground')) fade(ground, dark && dark.ground, groundY, H - groundY);
    if (!STRIP.has('caustic')) { g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, floorY(x) + 6); g.lineTo(W, H); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1 - 0.06 * night;
    const ox = (t * 18) % 300; for (let x = -300 + ox; x < W; x += 300) g.drawImage(caustic, x, H - 130); g.restore(); }
    if (!STRIP.has('fish')) for (const s of fish) if ((s.z < 0.7 || s.kind === 'shark') && !(s.hidden > 0.8) && !s.off) drawFish(g, s);
    for (const e of extras) if (e.wait <= 0) drawManta(g, e);
    if (mola.on) drawMola(g);
    if (!STRIP.has('shoals')) drawShoals(g, t);
    if (!STRIP.has('critters')) drawCritters(g, t);
    for (const c of crabs) { g.save(); g.translate(c.x, sandY(c.x)); if (c.k === 'star') fauna.star(g, t * 1.6 + c.ph); else { g.scale(c.dir, 1); fauna.crab(g, c.ph * 2); } g.restore(); }
    if (!STRIP.has('aliens')) aliens.draw(g, true);
    if (!STRIP.has('jelly')) for (const j of jelly) if (j.wait <= 0) drawJelly(g, j);
    if (!STRIP.has('aliens')) aliens.draw(g, false);
    if (bigShark) { const b = bigShark; g.save(); g.translate(b.x, b.y); g.scale(b.dir * 2.1, 2.1); g.rotate(Math.sin(b.ph) * 0.03); fauna.hunter(g, b.ph * 1.8); g.restore(); }
    // eyes peeking out of the caves (one pair per hideout)
    const peeked = new Set(); for (const f of fish) if (f.hidden > 0.8 && f.cave && !peeked.has(f.cave)) { peeked.add(f.cave); const c = f.cave; if (Math.sin(t * 2 + f.ph * 3) > 0.95) continue; const ex = c.x + Math.sin(f.ph * 11) * c.r * 0.5, ey = c.y + Math.cos(f.ph * 7) * c.r * 0.25; g.fillStyle = '#fff'; U.circle(g, ex - 2.5, ey, 1.8); g.fill(); U.circle(g, ex + 2.5, ey, 1.8); g.fill(); g.fillStyle = '#000'; U.circle(g, ex - 2.2, ey + 0.4, 0.9); g.fill(); U.circle(g, ex + 2.8, ey + 0.4, 0.9); g.fill(); }
    if (!STRIP.has('fish')) for (const s of fish) if (s.z >= 0.7 && s.kind !== 'shark' && !(s.hidden > 0.8) && !s.off) drawFish(g, s);
    if (night > 0) { g.fillStyle = `rgba(8,18,76,${0.12 * night})`; g.fillRect(0, 0, W, H); }
    if (!STRIP.has('front')) drawFront(g, t);
    drawDiver(g, t);
    for (const d of domes) drawDome(g, d, t);
    for (const f of food) { g.fillStyle = f.c; U.ellipse(g, f.x, f.y, 3, 2, f.t); g.fill(); }
    for (const b of bubbles) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.2; U.circle(g, b.x, b.y, b.r); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; U.circle(g, b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 16) g.lineTo(x, 12 + Math.sin(x * 0.03 + t * 1.5) * 4 + Math.sin(x * 0.011 - t) * 3); g.lineTo(W, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 16) { const y = 12 + Math.sin(x * 0.03 + t * 1.5) * 4 + Math.sin(x * 0.011 - t) * 3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (const r of rings) { g.strokeStyle = `rgba(255,255,255,${r.a * (1 - r.r / r.m)})`; g.lineWidth = 2; if (r.y < 25) { g.beginPath(); g.ellipse(r.x, r.y, r.r * 1.6, r.r * 0.4, 0, 0, TAU); g.stroke(); } else { U.circle(g, r.x, r.y, r.r); g.stroke(); } }
    const m = E.mouse; if (m.power > 0.05) { g.fillStyle = `rgba(255,255,255,${0.1 * m.power})`; U.circle(g, m.x, m.y, 22); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.35 * m.power})`; g.lineWidth = 1.5; U.circle(g, m.x, m.y, 22); g.stroke(); }
    if (!STRIP.has('vig')) g.drawImage(vig, 0, 0, W, H);
  }

  function click(x, y) { for (const d of domes) if (Math.hypot(x - d.cx, y - d.cy) < d.R) { d.pv += 2.5; E.say(x, y, U.pick(['please do not tap the glass', 'this bubble is load-bearing', 'jelly physics, engaged']), 1.6); return; } if (mola.on && U.dist(x, y, mola.x, mola.y) < 85) { E.say(x, y - 60, U.pick(['yes, this is my whole body', 'careful, I bruise like a peach']), 2.2); return; } if (aliens.click(x, y)) return; if (octo && U.dist(x, y, octo.x, floorY(octo.x) - 30 - octo.swim) < 90) scare(); rings.push({ x, y, r: 2, m: 80, a: 0.6 }); for (let i = 0; i < 12; i++) food.push({ x: x + U.rand(-30, 30), y: Math.max(24, y + U.rand(-30, 30)), t: 0, ph: Math.random() * 6, c: U.pick(['#ffb703', '#fb8500', '#ffd166', '#e76f51']) }); E.say(x, y, U.pick(['dinner is served', 'flakes from the heavens', 'all-you-can-eat, terms apply']), 1.8); }
  return { dbg: () => ({ aliens: aliens.list(), farSub, jelly, fish, shoals, monster, diver, night, summon(kind) { const at = { day: 0, dusk: T_DAY + T_DUSK * 0.5, night: T_DAY + T_DUSK, dawn: T_DAY + T_DUSK + T_NIGHT + T_DAWN * 0.5 }[kind]; if (at != null) cyc = at; else if (kind === 'whale' || kind === 'hump') { whale.type = kind === 'hump' ? 'hump' : 'shark'; whale.wait = 0; whale.x = E.w * 0.1; } else if (kind === 'diver') diverT = 0; else { monsterKind = kind || monsterKind; monsterT = 0; } } }), update, draw, click, resize: init };
};

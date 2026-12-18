// The Lost Fiend: the lava sea's coal-black demon. It surfaces somewhere it clearly did not mean to, scratches behind its ear,
// side-eyeing you, one horn snapped off, puffing smoke from its nose, then sinks back. Body and arms share one outline. Drawn in the Magma Fiend's language
// (dwarf-demon.js): ink outline, soft midpoint curves, radial shading, almond eyes, layered brow ridges, glowing seams.
// Everything is drawn once into sprites (body, head open/blink, hand, smoke puff, drop, lava film, ripple); a frame is a few drawImage calls.
// Figure units: y = 0 is the waterline at full rise, up is negative; K scales them to screen px.
'use strict';
const LavaFiend = (() => {
  const TAU = Math.PI * 2, INK = '#08060b', K = 0.72, SS = 2, PIVOT = -172;
  const COAL = { hi: '#4a4350', lit: '#332e38', mid: '#1c1920', dark: '#0c0a0f', sheen: '160,148,185' };
  let set = null;
  function glowL(g, x, y, r, rgb, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  function softPath(g, pts) { const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; g.beginPath(); g.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i)); g.closePath(); }
  function soft(g, pts, fill, ink, lw) { softPath(g, pts); if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
  const both = (half) => half.concat(half.slice().reverse().map(([x, y]) => [-x, y]));
  function rs(g, x, y, r, a, b, c) { const gr = g.createRadialGradient(x, y, r * 0.04, x, y, r); gr.addColorStop(0, a); if (c) { gr.addColorStop(0.55, b); gr.addColorStop(1, c); } else gr.addColorStop(1, b); return gr; }
  function curve(g, pts) { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); }
  function seam(g, pts, w) { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [k, c] of [[3.4, 'rgba(255,90,10,.2)'], [1.6, '#c8420e'], [0.6, '#ffc24a']]) { g.strokeStyle = c; g.lineWidth = w * k; curve(g, pts); g.stroke(); } }
  function lines(g, pts, layers) { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [c, w, dx, dy] of layers) { g.strokeStyle = c; g.lineWidth = w; curve(g, pts.map(([x, y]) => [x + (dx || 0), y + (dy || 0)])); g.stroke(); } }
  // tapered fleshy brow ridge: heavy inner end, thin outer end; it hoods the eye below
  function browRidge(g, pts, w0, w1) {
    const n = pts.length, ws = pts.map((_, i) => w0 + (w1 - w0) * (i / (n - 1))), P = limbPoly(pts, ws), cx = pts[1][0], cy = pts[1][1];
    soft(g, P, rs(g, cx - 4, cy - 6, 26, '#4c4553', '#16131a'), INK, 1.8);
    lines(g, pts.map(([x, y], i) => [x, y - ws[i] * 0.28]), [[`rgba(${COAL.sheen},.4)`, 2]]);
  }
  // small glowing almond eye in a soft socket shadow; lid 0 open .. 1 shut, look = slit pupil offset in eye widths/heights
  function eye(g, x, y, w, h, rot, lid, look) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = rs(g, 0, 0, w * 1.7, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)'); g.fillRect(-w * 2, -w * 2, w * 4, w * 4);
    const top = -h * (1 - lid) * 1.4, path = () => { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.1, top * 1.05, w, -h * 0.1); g.quadraticCurveTo(w * 0.1, h * 0.9 * (1 - lid * 0.6), -w, 0); g.closePath(); };
    path(); g.fillStyle = rs(g, 0, -h * 0.2, w * 1.05, '#fff8cc', '#ffcf55', '#ff8a14'); g.fill();
    if (lid < 0.9) { g.save(); path(); g.clip(); g.fillStyle = '#3a0c04'; g.beginPath(); g.ellipse(look[0] * w, look[1] * h, w * 0.13, h * 0.9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,30,0,.35)'; g.fillRect(-w, top - 4, w * 2, 3.2 - top * 0.25); g.restore(); }
    path(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
    g.restore(); glowL(g, x, y, w * (lid < 0.9 ? 2.1 : 1.3), '255,150,30', lid < 0.9 ? 0.42 : 0.2);
  }
  function limbPoly(c, w) {
    const L = [], R = [], n = c.length;
    for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; L.push([c[i][0] + nx * w[i] / 2, c[i][1] + ny * w[i] / 2]); R.push([c[i][0] - nx * w[i] / 2, c[i][1] - ny * w[i] / 2]); }
    const e0 = c[0], e1 = c[n - 1]; return [[e0[0] - (c[1][0] - e0[0]) * 0.25, e0[1] - (c[1][1] - e0[1]) * 0.25]].concat(L, [[e1[0] + (e1[0] - c[n - 2][0]) * 0.25, e1[1] + (e1[1] - c[n - 2][1]) * 0.25]], R.reverse());
  }
  // tapered ridged horn along a cubic bezier; cut < 1 snaps it off with a glowing break
  function horn(g, B, w0, w1, cut) {
    cut = cut || 1; const cols = ['#1a161d', '#3a3340', '#5c5262', '#8a7e8c'];
    const P = (u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * B[0][i] + 3 * v * v * u * B[1][i] + 3 * v * u * u * B[2][i] + u * u * u * B[3][i]); }, W = (u) => w0 + (w1 - w0) * u, N = 44;
    g.lineCap = 'round'; const pass = (k, col, off, extra) => { g.strokeStyle = col; for (let i = 0; i < N * cut; i++) { const u = i / N, a = P(u), b = P(Math.min(cut, (i + 1) / N)); g.lineWidth = W(u) * k + extra; g.beginPath(); g.moveTo(a[0], a[1] + off * W(u)); g.lineTo(b[0], b[1] + off * W(u)); g.stroke(); } };
    pass(1, INK, 0, 2.6); pass(1, cols[0], 0, 0); pass(0.62, cols[1], -0.12, 0); pass(0.3, cols[2], -0.22, 0); pass(0.1, cols[3], -0.28, 0);
    g.strokeStyle = 'rgba(8,6,11,.6)'; g.lineWidth = 1.3; for (let i = 1; i < 9 * cut; i++) { const u = i / 10, p = P(u), q = P(u + 0.02), a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = W(u) / 2, nx = -Math.sin(a) * h, ny = Math.cos(a) * h; g.beginPath(); g.moveTo(p[0] + nx, p[1] + ny); g.quadraticCurveTo(p[0] + Math.cos(a) * h * 0.7, p[1] + Math.sin(a) * h * 0.7, p[0] - nx, p[1] - ny); g.stroke(); }
    const t = P(cut);
    if (cut < 1) { const q = P(cut - 0.02), a = Math.atan2(t[1] - q[1], t[0] - q[0]); g.save(); g.translate(t[0], t[1]); g.rotate(a); g.fillStyle = '#ff9a2a'; g.beginPath(); g.ellipse(0, 0, W(cut) * 0.18, W(cut) * 0.48, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.ellipse(0, 0, W(cut) * 0.08, W(cut) * 0.26, 0, 0, TAU); g.fill(); g.restore(); glowL(g, t[0], t[1], W(cut) * 1.6, '255,140,30', 0.55); }
    else glowL(g, t[0], t[1], 9, '255,150,50', 0.35);
  }
  function finger(g, pts, w, clawAng, clawLen) {
    lines(g, pts, [[INK, w + 2.6], ['#1e1a22', w], ['#3d3644', w * 0.38, -w * 0.1, -w * 0.12]]);
    const [x, y] = pts[pts.length - 1]; g.save(); g.translate(x, y); g.rotate(clawAng); const L = clawLen;
    g.fillStyle = '#e6d6bc'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w * 0.42, 0); g.quadraticCurveTo(-w * 0.3, L * 0.6, w * 0.15, L); g.quadraticCurveTo(w * 0.42, L * 0.45, w * 0.42, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  function fang(g, x, y, w, len) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.5, y + len * 0.7, x, y + len); g.quadraticCurveTo(x + w * 0.5, y + len * 0.7, x + w, y); g.closePath(); g.fillStyle = '#efe0c2'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
  function drop(g, x, y, len, w) { const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, '#ffd36b'); gr.addColorStop(0.6, '#ff8a2a'); gr.addColorStop(1, '#d8461a'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w, y + len * 0.65, x, y + len); g.quadraticCurveTo(x + w, y + len * 0.65, x + w, y); g.closePath(); g.fill(); glowL(g, x, y + len * 0.6, len, '255,120,30', 0.3); }

  // ---- the figure: torso + neck + left arm are one flesh sprite; the right arm is an upper-arm and a forearm sprite that rotate.
  // Every flesh part has an ink sprite (its outline) and a fill sprite: all inks go down first, then all fills, so the figure
  // keeps one clean outer outline and no line ever cuts across a shoulder or elbow, even while the arm moves.
  const SH = [102, -120], EL = [146, -170], WR = [84, -232]; // right shoulder, elbow, wrist in the raised (scratching) pose
  const EL_DOWN = [118, -62], WR_DOWN = [110, 14], LARM = [[-102, -120], [-118, -62], [-110, 14]];
  const TORSO = both([[0, -186], [22, -184], [27, -170], [44, -158], [72, -150], [98, -142], [118, -126], [118, -104], [98, -92], [84, -68], [72, -42], [64, -14], [62, 14]]);
  const flesh = (g) => rs(g, -30, -124, 230, COAL.hi, COAL.mid, COAL.dark); // one world-space gradient shared by every flesh sprite
  const upperPoly = (sh, el) => limbPoly([sh, [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2], el], [42, 34, 26]);
  const forePoly = (el, wr) => limbPoly([el, [el[0] * 0.65 + wr[0] * 0.35, el[1] * 0.65 + wr[1] * 0.35], wr], [26, 31, 21]);
  const capPoly = (el) => { const c = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.push([el[0] + Math.cos(a) * 15, el[1] + Math.sin(a) * 15]); } return c; };
  const BODY = [TORSO, upperPoly(LARM[0], LARM[1]), capPoly(LARM[1]), forePoly(LARM[1], LARM[2])], UP = [upperPoly(SH, EL)], FORE = [capPoly(EL), forePoly(EL, WR)];
  const ink = (polys) => (g) => { for (const p of polys) soft(g, p, null, INK, 5.2); };
  const fill = (polys) => (g) => { const f = flesh(g); for (const p of polys) soft(g, p, f); };
  // sheen along the lit side of a bone, plus the elbow crease
  function boneLight(g, a, b, off, alpha, w) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, s = -nx - ny > 0 ? 1 : -1;
    lines(g, [[mx + nx * s * off * 0.8 - dx * 0.28, my + ny * s * off * 0.8 - dy * 0.28], [mx + nx * s * off, my + ny * s * off], [mx + nx * s * off * 0.7 + dx * 0.28, my + ny * s * off * 0.7 + dy * 0.28]], [[`rgba(${COAL.sheen},${alpha})`, w]]);
    return [nx * s, ny * s, dx / l, dy / l];
  }
  function elbowCrease(g, sh, el) { const [nx, ny, ux, uy] = boneLight(g, sh, el, 0, 0, 0.01); lines(g, [[el[0] - ux * 6 - nx * 4, el[1] - uy * 6 - ny * 4], [el[0] - nx * 9, el[1] - ny * 9]], [['rgba(4,2,6,.55)', 1.6]]); }
  function body(g) {
    fill(BODY)(g);
    g.save(); softPath(g, TORSO); g.clip();
    for (const s of [-1, 1]) {
      g.fillStyle = rs(g, s * 30, -116, 40, `rgba(${COAL.sheen},.3)`, `rgba(${COAL.sheen},0)`); g.beginPath(); g.ellipse(s * 32, -112, 36, 24, s * 0.15, 0, TAU); g.fill();
      lines(g, [[s * 4, -92], [s * 30, -86], [s * 58, -100]], [['rgba(4,2,6,.7)', 2.4], [`rgba(${COAL.sheen},.22)`, 1.2, 0, 2.2]]);
      for (const y of [-70, -50, -30]) lines(g, [[s * 6, y], [s * 18, y - 3], [s * 28, y + 1]], [['rgba(4,2,6,.45)', 1.6], [`rgba(${COAL.sheen},.14)`, 1, 0, -2]]);
      lines(g, [[s * 72, -84], [s * 62, -60], [s * 56, -30]], [['rgba(4,2,6,.45)', 1.6]]);
      lines(g, [[s * 28, -170], [s * 50, -156], [s * 80, -146]], [[`rgba(${COAL.sheen},.35)`, 3.2]]); // trapezius
      lines(g, [[s * 24, -150], [s * 12, -140], [s * 4, -134]], [['rgba(4,2,6,.5)', 1.6]]);
      lines(g, [[s * 22, -146], [s * 44, -142], [s * 66, -136]], [[`rgba(${COAL.sheen},.25)`, 2]]); // collarbone
    }
    g.restore();
    for (const s of [-1, 1]) { // deltoid: a short partial curve from the armpit, never touching the silhouette
      lines(g, [[s * 84, -96], [s * 78, -112], [s * 82, -130]], [['rgba(4,2,6,.6)', 2], [`rgba(${COAL.sheen},.18)`, 1.2, s * 2, 0]]);
      g.fillStyle = rs(g, s * 104, -128, 24, `rgba(${COAL.sheen},.16)`, `rgba(${COAL.sheen},0)`); g.beginPath(); g.ellipse(s * 104, -126, 16, 18, 0, 0, TAU); g.fill();
      lines(g, [[s * 16, -180], [s * 12, -160], [s * 5, -142]], [['rgba(4,2,6,.45)', 1.6], [`rgba(${COAL.sheen},.15)`, 1, -s * 1.5, 0]]); // neck tendon
    }
    boneLight(g, LARM[0], LARM[1], 12, 0.3, 4); boneLight(g, LARM[1], LARM[2], 10, 0.24, 3.4); elbowCrease(g, LARM[0], LARM[1]);
    seam(g, [[0, -138], [3, -122], [-2, -106], [1, -88], [-1, -68]], 1.5); seam(g, [[1, -88], [16, -78], [24, -62]], 1.1);
    seam(g, [[-2, -106], [-22, -118], [-46, -122]], 1.1); seam(g, [[40, -30], [46, -14], [42, 4]], 1.1);
    seam(g, [[30, -132], [58, -138], [92, -136]], 1.2); // runs on over the shoulder into the right arm
    seam(g, [[-114, -84], [-120, -68], [-117, -36]], 1);
    g.fillStyle = rs(g, 0, -164, 40, 'rgba(0,0,0,.55)', 'rgba(0,0,0,0)'); g.beginPath(); g.ellipse(0, -160, 34, 14, 0, 0, TAU); g.fill(); // jaw shadow on the neck
  }
  function upperArm(g) {
    fill(UP)(g); boneLight(g, SH, EL, 12, 0.3, 4); elbowCrease(g, SH, EL);
    seam(g, [[92, -136], [104, -138], [SH[0] + (EL[0] - SH[0]) * 0.4 + 6, SH[1] + (EL[1] - SH[1]) * 0.4]], 1.2);
  }
  function foreArm(g) {
    fill(FORE)(g); boneLight(g, EL, WR, 10, 0.24, 3.4);
    seam(g, [[140, -184], [126, -196], [114, -204]], 1.1);
    drop(g, 150, -160, 16, 3.4); // molten bead hanging off the elbow
    const [x, y] = WR; // hand behind the ear: knuckles show, fingertips tuck under the head drawn over it
    soft(g, [[x - 20, y - 12], [x - 2, y - 16], [x + 10, y - 2], [x + 4, y + 12], [x - 14, y + 8], [x - 24, y - 2]], rs(g, x - 6, y - 8, 24, COAL.hi, COAL.dark), INK, 2.4);
    finger(g, [[x - 16, y - 12], [x - 28, y - 18], [x - 36, y - 12]], 7.5, 2.3, 7);
    finger(g, [[x - 20, y - 3], [x - 32, y - 6], [x - 38, y + 1]], 7.5, 2.4, 7);
    finger(g, [[x - 16, y + 6], [x - 27, y + 7], [x - 32, y + 13]], 7, 2.6, 6);
    lines(g, [[x - 6, y - 12], [x - 10, y - 2], [x - 8, y + 6]], [[`rgba(${COAL.sheen},.3)`, 2.4]]);
  }
  // ---- faces: hooded brow ridges over small almond eyes, real jaw; expression = brows, lids, pupils, mouth, tilt ----
  const mir = (pts) => pts.map(([x, y]) => [-x, y]);
  const E = (lid, look, rot, w, h) => [[-17, -210, w || 11.5, h || 6.2, rot || 0.1, lid, look], [17, -210, w || 11.5, h || 6.2, -(rot || 0.1), lid, look]];
  const FACES = {
    surprisedL: { tilt: -0.02, eyes: E(0, [-0.5, -0.05], 0.14, 11.5, 7), brows: [[[-5, -226], [-20, -233], [-38, -226]], mir([[-5, -226], [-20, -233], [-38, -226]])], creases: 'up', mouth: 'agape' },
    surprisedR: { tilt: 0.04, eyes: E(0, [0.5, -0.05], 0.14, 11.5, 7), brows: [[[-5, -226], [-20, -233], [-38, -226]], mir([[-5, -226], [-20, -233], [-38, -226]])], creases: 'up', mouth: 'agape' },
    // "who are you?": heavy level brows, half-lidded side-eye, tight frown with lower tusks (smoke comes from the nose in draw)
    puzzled: { tilt: 0.1, eyes: E(0.4, [-0.45, 0.15]), brows: [[[-5, -214], [-20, -217], [-38, -219]], [[5, -216], [20, -220], [38, -223]]], creases: 'flat', mouth: 'frown' },
    squint: { tilt: 0.05, eyes: E(0.62, [0, 0.1], 0.16), brows: [[[-4, -211], [-20, -216], [-38, -222]], mir([[-4, -211], [-20, -216], [-38, -222]])], creases: 'flat', mouth: 'frown' },
    sheepish: { tilt: -0.08, eyes: E(0.3, [0.3, 0.3], 0.2, 11, 6.2), brows: [[[-5, -224], [-20, -223], [-38, -215]], mir([[-5, -224], [-20, -223], [-38, -215]])], creases: 'knot', mouth: 'side' },
  };
  const HEAD = both([[0, -264], [22, -260], [36, -248], [42, -228], [45, -208], [42, -192], [37, -178], [28, -166], [14, -158], [0, -156]]);
  const HEAD_OPEN = both([[0, -264], [22, -260], [36, -248], [42, -228], [45, -208], [42, -190], [36, -172], [26, -159], [13, -151], [0, -149]]); // jaw dropped
  function mouth(g, kind) {
    if (kind === 'side') {
      lines(g, [[-20, -170], [-8, -174], [6, -176], [18, -180]], [[INK, 3.2], ['rgba(255,120,40,.6)', 1, 0, 0.8]]);
      lines(g, [[-20, -170], [-24, -166]], [[INK, 2]]); lines(g, [[18, -180], [22, -184]], [['rgba(4,2,6,.7)', 1.8]]);
      fang(g, 11, -176, 2.8, -9); fang(g, -12, -171, 2.2, -5);
      lines(g, [[-10, -166], [0, -165], [10, -168]], [[`rgba(${COAL.sheen},.3)`, 2]]);
    } else if (kind === 'agape') {
      const P = () => { g.beginPath(); g.moveTo(-21, -176); g.quadraticCurveTo(0, -181, 21, -177); g.quadraticCurveTo(14, -163, 0, -162); g.quadraticCurveTo(-15, -163, -21, -176); g.closePath(); };
      P(); g.fillStyle = rs(g, 0, -166, 18, '#c85a1a', '#4a0e04', '#1a0402'); g.fill();
      g.save(); P(); g.clip(); fang(g, -10, -179, 2.6, 8); fang(g, 10, -179, 2.6, 8); fang(g, -8, -162, 2.4, -7); fang(g, 8, -162, 2.4, -7); g.restore();
      P(); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); glowL(g, 0, -168, 12, '255,120,30', 0.15);
      lines(g, [[-9, -154], [0, -152], [9, -154]], [[`rgba(${COAL.sheen},.3)`, 2]]);
    } else if (kind === 'frown') {
      lines(g, [[-18, -170], [-7, -175], [7, -175], [18, -171]], [[INK, 3.2], ['rgba(255,120,40,.55)', 1, 0, 0.8]]);
      fang(g, 10, -175, 2.8, -9); fang(g, -10, -175, 2.8, -9);
      lines(g, [[-9, -166], [0, -165], [9, -166]], [[`rgba(${COAL.sheen},.3)`, 2]]);
    }
  }
  function head(g, face, blink) {
    const F = FACES[face], open = F.mouth === 'agape', Hd = open ? HEAD_OPEN : HEAD;
    horn(g, [[24, -244], [38, -276], [62, -292], [88, -284]], 17, 3); horn(g, [[-24, -244], [-38, -276], [-62, -292], [-88, -284]], 17, 3, 0.68);
    for (const s of [-1, 1]) { soft(g, [[s * 38, -222], [s * 58, -232], [s * 78, -246], [s * 64, -218], [s * 42, -200]], rs(g, s * 52, -226, 26, COAL.lit, COAL.dark), INK, 2.2);
      lines(g, [[s * 46, -216], [s * 60, -226], [s * 70, -236]], [['rgba(4,2,6,.6)', 1.6]]); }
    soft(g, Hd, rs(g, -12, -226, 70, COAL.hi, COAL.mid, COAL.dark), INK, 2.6);
    g.save(); softPath(g, Hd); g.clip();
    g.fillStyle = rs(g, -6, -250, 24, `rgba(${COAL.sheen},.3)`, `rgba(${COAL.sheen},0)`); g.beginPath(); g.ellipse(-6, -248, 24, 10, 0, 0, TAU); g.fill();
    for (const s of [-1, 1]) {
      g.fillStyle = rs(g, s * 30, -196, 14, `rgba(${COAL.sheen},.3)`, `rgba(${COAL.sheen},0)`); g.beginPath(); g.ellipse(s * 30, -196, 13, 7, s * -0.3, 0, TAU); g.fill(); // cheekbone
      lines(g, [[s * 40, -192], [s * 30, -184], [s * 26, -172]], [['rgba(4,2,6,.5)', 2.2]]);
      lines(g, [[s * 9, -190], [s * 16, -182], [s * 20, -172]], [['rgba(4,2,6,.45)', 1.5]]);
    }
    g.restore();
    seam(g, [[0, -262], [3, -252], [-2, -244]], 1.1); seam(g, [[-38, -204], [-33, -196], [-35, -186]], 0.9);
    for (const [x, y, w, h, rot, lid, look] of F.eyes) eye(g, x, y, w, h, rot, blink ? 0.95 : lid, look);
    for (const b of F.brows) browRidge(g, b, 11, 5);
    const cr = (pts, a) => lines(g, pts, [[`rgba(4,2,6,${a})`, 1.4]]);
    if (F.creases === 'up') for (const s of [-1, 1]) { cr([[s * 6, -242], [s * 18, -246], [s * 30, -242]], 0.5); cr([[s * 9, -248], [s * 18, -251], [s * 26, -248]], 0.4); }
    if (F.creases === 'knot') { cr([[-4, -236], [-2, -244]], 0.55); cr([[4, -236], [2, -244]], 0.55); cr([[-12, -248], [0, -251], [12, -248]], 0.45); }
    if (F.creases === 'flat') { cr([[-2, -224], [-1, -232]], 0.55); cr([[3, -224], [2, -231]], 0.5); }
    lines(g, [[0, -222], [1, -208], [2, -198]], [[`rgba(${COAL.sheen},.32)`, 3]]); // nose bridge
    soft(g, both([[3, -203], [6, -196], [10, -190], [6, -185], [2, -186]]), rs(g, -2, -196, 13, COAL.hi, COAL.mid), INK, 1.4);
    g.fillStyle = '#ff8a22'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 4.6, -186.5, 2, 1.2, s * 0.4, 0, TAU); g.fill(); }
    mouth(g, F.mouth);
    lines(g, [[-10, open ? -156 : -162], [0, open ? -153 : -159], [10, open ? -156 : -162]], [['rgba(4,2,6,.45)', 1.3]]); // chin
  }
  // a sprite of the box [x0, y0, x1, y1] in figure units, drawn at SS x screen size
  function sprite(box, fn, lit) {
    const [x0, y0, x1, y1] = box, w = (x1 - x0) * K, h = (y1 - y0) * K;
    const c = U.cache(Math.ceil(w * SS), Math.ceil(h * SS), (q) => {
      q.scale(K * SS, K * SS); q.translate(-x0, -y0); fn(q);
      if (lit) { q.globalCompositeOperation = 'source-atop'; const lg = q.createLinearGradient(0, 4, 0, -110); lg.addColorStop(0, 'rgba(255,120,30,.55)'); lg.addColorStop(0.35, 'rgba(255,110,30,.18)'); lg.addColorStop(1, 'rgba(255,110,30,0)'); q.fillStyle = lg; q.fillRect(x0, y0, x1 - x0, y1 - y0);
        const rl = q.createLinearGradient(-150, 0, 150, 0); rl.addColorStop(0, 'rgba(255,140,60,.1)'); rl.addColorStop(0.3, 'rgba(255,140,60,0)'); rl.addColorStop(0.7, 'rgba(255,140,60,0)'); rl.addColorStop(1, 'rgba(255,140,60,.1)'); q.fillStyle = rl; q.fillRect(x0, y0, x1 - x0, y1 - y0); }
    }, true);
    return { c, x: x0 * K, y: y0 * K, w, h };
  }
  const put = (g, s) => g.drawImage(s.c, s.x, s.y, s.w, s.h);
  const HEADBOX = [-100, -300, 100, -144];
  function sprites() {
    if (set) return set;
    const puff = U.cache(32, 32, (q) => { const gr = q.createRadialGradient(12, 12, 1, 16, 16, 16); gr.addColorStop(0, 'rgba(130,118,130,.9)'); gr.addColorStop(0.7, 'rgba(80,70,84,.6)'); gr.addColorStop(1, 'rgba(70,60,72,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }, true);
    const bead = U.cache(16, 24, (q) => { q.scale(2, 2); drop(q, 4, 1, 9, 2.6); }, true);
    const film = U.cache(220, 30, (q) => { const wb = q.createLinearGradient(0, 0, 0, 30); wb.addColorStop(0, 'rgba(255,140,40,0)'); wb.addColorStop(0.7, 'rgba(255,150,50,.35)'); wb.addColorStop(1, 'rgba(255,214,120,.85)'); q.fillStyle = wb; q.fillRect(0, 0, 220, 30); }, true);
    const ring = U.cache(280, 30, (q) => { q.lineCap = 'round'; for (const [k, al, col] of [[1, 0.95, '255,232,150'], [1.22, 0.55, '255,170,70'], [1.5, 0.28, '255,120,40']]) { q.strokeStyle = `rgba(${col},${al})`; q.lineWidth = 2.2 / k; q.beginPath(); q.ellipse(140, 4, 92 * k, 4 + k * 3.5, 0, 0.04, Math.PI - 0.04); q.stroke(); } }, true);
    const BB = [-150, -200, 132, 18], UB = [62, -202, 182, -84], FB = [14, -264, 176, -140];
    set = { bodyInk: sprite(BB, ink(BODY), true), upInk: sprite(UB, ink(UP), true), foreInk: sprite(FB, ink(FORE), true), body: sprite(BB, body, true), up: sprite(UB, upperArm, true), fore: sprite(FB, foreArm, true), faces: {}, puff, bead, film, ring };
    return set;
  }
  const face = (s, k, blink) => { const id = k + (blink ? '-b' : ''); return s.faces[id] || (s.faces[id] = sprite(HEADBOX, (q) => head(q, k, blink))); };
  const H = 300 * K; // full height above the waterline (horn tips)
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const A_UP = ang(SH, EL), A_FO = ang(EL, WR), A_UP_DOWN = ang(SH, EL_DOWN), A_FO_DOWN = ang(EL_DOWN, WR_DOWN) - TAU; // forearm folds inward (elbow bends), not outward like a rod
  const ease = (a, b, t) => U.smooth(U.clamp((t - a) / (b - a), 0, 1));
  // the routine, in seconds since it began to surface: pops up startled and looks around, raises a hand and scratches
  // behind its ear, squints suspiciously at you, then grins sheepishly and sinks away
  const DUR = 14;
  function routine(t) {
    let f = 'surprisedL', sway = Math.sin(t * 0.9) * 0.045, arm = 0, scr = 0, snort = false, bob = 0;
    if (t < 2.2) { f = 'surprisedL'; bob = -Math.max(0, Math.sin((t - 1.6) * 6)) * 4 * (t > 1.6 ? 1 : 0); }
    else if (t < 3.3) { f = 'surprisedR'; sway = 0.07 + Math.sin(t * 3) * 0.01; }
    else if (t < 4.3) { f = 'surprisedL'; sway = -0.08 + Math.sin(t * 3) * 0.01; }
    else if (t < 9.4) { f = 'puzzled'; arm = ease(4.3, 5.1, t); scr = t > 5.1 ? 1 : 0; snort = t > 5.6; sway = Math.sin(t * 0.9) * 0.03; }
    else if (t < 10.9) { f = 'squint'; arm = 1 - ease(9.4, 10.1, t); sway = Math.sin(t * 0.6) * 0.02 + 0.03; bob = -ease(9.4, 9.8, t) * 3; }
    else { f = 'sheepish'; sway = -0.05 + Math.sin(t * 5) * 0.012; bob = Math.sin(t * 5) * 1.2; }
    const blink = f !== 'squint' && ((t + 0.7) % 3.4) < 0.12;
    return { f, sway, arm, scr, snort, bob, blink };
  }
  // x, sy = waterline; t = seconds since it surfaced; up 0..1 = how far it has risen; dir mirrors it
  function draw(g, x, sy, t, up, dir) {
    const s = sprites(), R = routine(t), dy = (1 - up) * 245 * K;
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, sy - 40, 170 * K, 'rgba(255,110,30,A)', 0.3 * up); g.restore();
    g.save(); g.beginPath(); g.rect(x - 150, sy - H - 40, 300, H + 42); g.clip(); g.translate(x, sy + dy); g.scale(dir, 1);
    // right arm: shoulder and elbow rotate from hanging (arm 0) to the scratching pose (arm 1); the scratch wiggles the forearm
    const aU = R.arm * R.arm, aF = Math.sqrt(R.arm), dU = (A_UP_DOWN - A_UP) * (1 - aU), dF = (A_FO_DOWN - A_FO) * (1 - aF) + Math.sin(t * 12) * 0.045 * R.scr;
    const sx = SH[0] * K, sy0 = SH[1] * K, ex = EL[0] * K - sx, ey = EL[1] * K - sy0, c = Math.cos(dU), sn = Math.sin(dU), ex2 = sx + ex * c - ey * sn, ey2 = sy0 + ex * sn + ey * c;
    const upT = (spr) => { g.save(); g.translate(sx, sy0); g.rotate(dU); g.translate(-sx, -sy0); put(g, spr); g.restore(); };
    const foT = (spr) => { g.save(); g.translate(ex2, ey2); g.rotate(dF); g.translate(-EL[0] * K, -EL[1] * K); put(g, spr); g.restore(); };
    put(g, s.bodyInk); upT(s.upInk); foT(s.foreInk); // all outlines first, then all fills: one outline around the whole body
    put(g, s.body); upT(s.up); foT(s.fore);
    if (R.arm > 0.95) { const fd = (t % 1.7) / 1.7; if (fd < 0.75) { const f = fd / 0.75; g.drawImage(s.bead, ex2 + 3 * K, ey2 + 22 * K + f * f * 160 * K, 8, 12); } }
    const a = FACES[R.f].tilt + R.sway, py = PIVOT * K;
    g.save(); g.translate(0, py + R.bob); g.rotate(a); g.translate(0, -py); put(g, face(s, R.f, R.blink)); g.restore();
    // a puzzled snort of smoke from the nose every few seconds while it scratches
    if (R.snort) { const ca = Math.cos(a), sa = Math.sin(a), nx = -4 * K, ny = -186 * K - py, ox = nx * ca - ny * sa, oy = py + R.bob + nx * sa + ny * ca;
      for (let i = 0; i < 4; i++) { const q = (t + 10 - i * 0.14) % 2.8; if (q > 1.7) continue; const f = q / 1.7, r = (3 + f * 7 + i) * K * 1.4; g.globalAlpha = (1 - f) * 0.6 * up; g.drawImage(s.puff, ox - f * 30 * K - r, oy - f * 34 * K - r, r * 2, r * 2); } }
    g.globalAlpha = up; g.drawImage(s.film, -128 * K, -24 * K - dy, 192 * K, 30 * K);
    g.restore(); g.globalAlpha = 1;
    const rw = (60 + 140 * up) * K; g.save(); g.globalAlpha = up; g.drawImage(s.ring, x + dir * -32 * K - rw, sy - 8, rw * 2, 30); g.restore();
  }
  // ---- the imp: a small coal-black familiar that carries the cursor's ember. Same language as the Fiend (ink outline, soft
  // curves, hooded almond eyes, ridged horns, glowing seams); bat wings with ember-lit edges, a flame-tipped tail.
  // Units: the ember it holds is at (0, 6); IK scales units to screen px. Body + 4 wing frames are baked once.
  const IK = 0.6; let impSet = null;
  function impBody(g) {
    const grad = rs(g, -4, -8, 46, COAL.hi, COAL.mid, COAL.dark);
    lines(g, [[1, 12], [-5, 21], [-14, 26], [-21, 22], [-21, 15]], [[INK, 5.4], ['#1c1920', 3], ['#3d3644', 1.1, -0.3, -0.5]]);     // tail
    soft(g, [[-21, 16], [-26, 9], [-22, 1], [-17, 8]], rs(g, -21, 8, 9, '#fff0a0', '#ff9a24', '#c8320a'), INK, 1.4); glowL(g, -21, 8, 12, '255,140,30', 0.5);
    for (const d of [-1, 1]) {                                                                                                       // legs + clawed feet
      soft(g, limbPoly([[d * 5, 9], [d * 10, 18], [d * 7, 27]], [6, 4.6, 3.4]), grad, INK, 1.8);
      soft(g, [[d * 5, 26], [d * 13, 29], [d * 11, 31], [d * 4, 30]], '#1c1920', INK, 1.4);
    }
    soft(g, both([[0, -15], [7, -14], [11, -9], [10.5, -1], [8, 7], [5, 13], [0, 14.5]]), grad, INK, 2.1);                            // torso
    seam(g, [[-3, -8], [0.5, -3], [-1.2, 3], [1.6, 9]], 0.75);
    lines(g, [[-6, -12], [-3, -11], [0, -12.5], [3, -11], [6, -12]], [[`rgba(${COAL.sheen},.35)`, 1.4]]);                           // collarbone sheen
    for (const d of [-1, 1]) { soft(g, limbPoly([[d * 9, -10], [d * 15, -2], [d * 6, 5]], [5, 4.2, 3.4]), grad, INK, 1.7); finger(g, [[d * 6, 5], [d * 3, 7.5]], 1.7, d * 0.7, 2.4); } // arms cupping the ember
    soft(g, both([[0, -47], [6, -46], [12, -42], [14.5, -35], [13.5, -27.5], [10, -21.5], [5, -18], [0, -17]]), rs(g, -5, -39, 28, COAL.hi, COAL.lit, COAL.dark), INK, 2.2); // head
    for (const d of [-1, 1]) {
      soft(g, [[d * 12.5, -37], [d * 25, -44], [d * 21, -36], [d * 13.5, -30]], rs(g, d * 16, -38, 12, COAL.lit, COAL.dark), INK, 1.6); // pointed ears
      horn(g, [[d * 5, -43.5], [d * 7, -53], [d * 12, -59], [d * 19, -60]], 4.8, 1.1);
    }
    for (const d of [-1, 1]) { eye(g, d * 6.3, -31, 3.7, 2.4, -d * 0.24, 0, [0.18 * d, 0.1]); browRidge(g, [[d * 1.6, -35.4], [d * 6.4, -37], [d * 11.4, -34.6]].map(([x, y]) => [x, y]), 3.8, 1.3); }
    lines(g, [[-1.3, -26.2], [0, -24.6], [1.3, -26.2]], [[INK, 1.3]]);                                                                // nose
    lines(g, [[-6.5, -22.6], [-2.5, -20.6], [2.8, -20.8], [7, -23.2]], [[INK, 1.7]]);                                               // sly grin
    fang(g, -2.7, -21, 1.05, 2.7); fang(g, 3, -21.1, 1.05, 2.5);
  }
  function impWing(g, f) {
    const lift = [-0.75, -0.2, 0.42, -0.05][f], fore = [1, 0.92, 0.72, 0.9][f];
    for (const d of [-1, 1]) {
      g.save(); g.translate(d * 6.5, -9); g.scale(d, fore); g.rotate(lift);
      const W = [[0, 0], [15, -13], [34, -21], [31, -11], [37, -5], [30, 0], [29, 7], [21, 4], [15, 9], [6, 4]];
      g.beginPath(); g.moveTo(0, 0); g.lineTo(15, -13); g.lineTo(34, -21);
      for (let i = 3; i < W.length; i += 2) { const p = W[i - 1], q = W[i + 1] || [0, 0]; g.quadraticCurveTo(W[i][0] - 3, W[i][1] - 1.5, q[0], q[1]); } // scalloped trailing edge
      g.closePath(); g.fillStyle = rs(g, 6, -3, 40, '#40303a', '#1c1519', '#0d0a0f'); g.fill();
      g.strokeStyle = 'rgba(255,110,30,.45)'; g.lineWidth = 1.1; g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
      for (const tip of [[34, -21], [37, -5], [29, 7], [15, 9]]) lines(g, [[15, -13], tip], [[INK, 1.9], ['#2e2832', 0.9]]);       // finger bones
      lines(g, [[0, 0], [15, -13]], [[INK, 3.4], ['#2e2832', 1.9], [`rgba(${COAL.sheen},.4)`, 0.7, -0.3, -0.5]]);
      g.fillStyle = '#e6d6bc'; g.strokeStyle = INK; g.lineWidth = 0.9; g.beginPath(); g.moveTo(14, -14); g.quadraticCurveTo(15, -19, 18, -21); g.quadraticCurveTo(17.4, -16, 16.4, -12.6); g.closePath(); g.fill(); g.stroke(); // thumb claw
      g.restore();
    }
  }
  function impSprites() {
    const S = IK * 2.4, mk = (fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(110 * S); c.height = Math.ceil(100 * S); const g = c.getContext('2d'); g.scale(S, S); g.translate(55, 64); fn(g); return c; };
    return { body: mk(impBody), wings: [0, 1, 2, 3].map((f) => mk((g) => impWing(g, f))) };
  }
  // x, y = the ember (the cursor hotspot); flap = wing phase; dir = 1 faces right; tilt in radians; flare 0..1 brightens the ember
  function imp(g, x, y, t, dir, flap, tilt, flare, alpha) {
    if (!impSet || !impSet.body.width || impSet.wings.some((c) => !c.width)) impSet = impSprites(); // rebuilt if the canvases were freed on a world switch
    const W = 110 * IK, H = 100 * IK, f = ((Math.floor(flap) % 4) + 4) % 4, bob = Math.sin(flap * Math.PI / 2) * 1.6 * IK;
    g.save(); g.globalAlpha = alpha; g.translate(x, y - 6 * IK + bob); g.rotate(tilt); g.scale(dir, 1);
    g.drawImage(impSet.wings[f], -55 * IK, -64 * IK, W, H); g.drawImage(impSet.body, -55 * IK, -64 * IK, W, H);
    g.restore();
    const fl = 0.85 + Math.sin(t * 17) * 0.08 + Math.sin(t * 29) * 0.07 + flare * 0.8;                                             // the ember, live
    g.save(); g.globalAlpha = alpha; glowL(g, x, y, 34 * fl, '255,120,30', 0.45); glowL(g, x, y, 10 * fl, '255,220,140', 0.9);
    g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(x, y, 2.6 + flare * 2, 0, TAU); g.fill(); g.restore();
  }
  function free() { set = null; impSet = null; }
  // points (screen offsets from the waterline spot) the figure covers at full rise, for keeping it clear of icons
  const footprint = [-100, -50, 0, 50, 100, 122].flatMap((dx) => [-30, -100, -170].map((dy) => [dx, dy]));
  return { draw, imp, free, footprint, H, DUR, FACES: Object.keys(FACES), _head: head };
})();

'use strict';
// Wizard's Library big events: the Forbidden Tome and the Ink Spirit. Painted with the holders' kit.
// back() is in the hall's 1920x1032 design space (behind the holders); mid() and front() are in screen space.
window.LibraryEvents = (function () {
  const { K, P6, use } = window.LibraryHolders.kit;
  const { TAU, R, srand, A, warm, lin, rad, fill, stroke, clipped, oval, poly, blob, ell, curve, bez, glow, spark, soft, gold, lathe } = K;
  const { rune, openBook, BOOKS } = P6;
  const LEN = 60;
  const cl = (v) => Math.max(0, Math.min(1, v));
  const sm = (e, a, b) => { const u = cl((e - a) / (b - a)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const HIT = [19, 16, 22, 25], FIX = [45, 43.5, 46.5, 48];
  const hitAt = (i) => HIT[i % 4] + Math.floor(i / 4) * .7;
  const dmgOf = (i, e) => sm(e, hitAt(i), hitAt(i) + .5) * (1 - sm(e, FIX[i % 4] + 1.2, FIX[i % 4] + 4.5));
  const g = () => K.ctx();
  const bz = (p, u) => { const v = 1 - u; return [v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0], v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1]]; };

  // a canvas painted once in design coordinates; blit() puts it back
  // while an event is being set up (DEFER set) the painting is queued and done a little per frame, so starting an
  // event never freezes the wallpaper (painting everything at once took ~300 ms)
  let DEFER = null;
  function sprite(x, y, w, h, res, paint) {
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * res)); cv.height = Math.max(1, Math.ceil(h * res));
    const c = cv.getContext('2d');
    c.setTransform(res, 0, 0, res, -x * res, -y * res);
    if (paint) { const job = () => { const back = g(); use(c); paint(c); use(back); }; if (DEFER) DEFER.push(job); else job(); }
    return { cv, c, x, y, w: cv.width / res, h: cv.height / res, res };
  }
  // draw a sprite once onto a tiny canvas: uploads it to the GPU now instead of on its first visible frame
  const scratch = document.createElement('canvas'); scratch.width = scratch.height = 4;
  const touch = (s) => { const c = scratch.getContext('2d'); c.drawImage(s.cv, 0, 0, 4, 4); c.getImageData(0, 0, 1, 1); };
  const blit = (s) => g().drawImage(s.cv, s.x, s.y, s.w, s.h);
  const put = (s, x, y, a = 0, k = 1, al = 1) => { const c = g(), o = c.globalAlpha; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.globalAlpha = o * al; c.drawImage(s.cv, s.x, s.y, s.w, s.h); c.restore(); };
  const wipe = (s) => { s.c.setTransform(1, 0, 0, 1, 0, 0); s.c.globalCompositeOperation = 'source-over'; s.c.globalAlpha = 1; s.c.clearRect(0, 0, s.cv.width, s.cv.height); };
  const design = (s) => s.c.setTransform(s.res, 0, 0, s.res, -s.x * s.res, -s.y * s.res);
  const NOADD = new URLSearchParams(location.search).get('strip') && /eadd/.test(location.search);
  let plain = false;   // the ink spirit draws its glows with normal blending (blend-mode switches cost it ~7 fps)
  const add = (fn) => { if (NOADD || plain) return fn(); const c = g(), o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; fn(); c.globalCompositeOperation = o; };

  const pageSprite = (res) => sprite(-14, -14, 28, 28, res * 1.2, () => {
    fill((p) => { p.moveTo(-11, -7); p.quadraticCurveTo(0, -11, 11, -6); p.lineTo(9.5, 7.5); p.quadraticCurveTo(0, 4, -10, 7); p.closePath(); }, lin(-11, -11, 11, 11, [[0, '#fff0d8'], [1, '#b89cac']]));
    for (let i = -1; i <= 1; i++) curve([-6.5, i * 3.4], [0, i * 3.4 - 2], [6, i * 3.4], A('#6c4468', .5), 1);
  });
  const ST = new Set((new URLSearchParams(location.search).get('strip') || '').split(','));   // perf tests only
  const dim = (col, a) => { if (a <= 0 || ST.has('edim')) return; const c = g(); c.fillStyle = A(col, a); c.fillRect(-700, -60, 3320, 1160); };

  // ================================================================ the Forbidden Tome
  const BX = 960, BY = 390;
  const ANCHOR = [[610, 128], [1310, 132], [628, 712], [1294, 716]];
  const CORNER = [[-196, -132], [196, -132], [-188, 116], [188, 116]];
  const SNAP = [9.5, 15.5, 12, 33];

  function tome(res) {
    const page = pageSprite(res);
    const linkF = sprite(-19, -13, 38, 26, res * 1.5, () => {       // ring seen face on
      const o = oval(0, 0, 14.5, 8.6);
      stroke(o, '#1a1030', 8.6); stroke(o, lin(0, -11, 0, 11, [[0, '#a898c8'], [.45, '#5c4c80'], [1, '#2c2048']]), 6);
      stroke((c) => c.ellipse(0, -.8, 14.2, 8.2, 0, Math.PI * 1.08, Math.PI * 1.8), A('#f4e8ff', .85), 1.5);
      stroke((c) => c.ellipse(0, .6, 14.2, 8.4, 0, .25, 1.5), A('#ffb46c', .5), 1.4);
    });
    const linkS = sprite(-19, -8, 38, 16, res * 1.5, () => {        // the next ring seen edge on
      curve([-13, 0], [0, 0], [13, 0], '#1a1030', 9); curve([-13, 0], [0, 0], [13, 0], '#6c5c90', 6.2); curve([-12, -1.7], [0, -1.7], [12, -1.7], A('#f4e8ff', .8), 1.5); curve([-10, 2], [0, 2], [10, 2], A('#20123c', .7), 1.4);
    });
    const plate = sprite(-28, -28, 56, 56, res, () => {
      soft(poly([[0, -23], [21, -11], [21, 11], [0, 23], [-21, 11], [-21, -11]]), [-23, -23, 46, 46], '#4c3c6c', { rim: .5 });
      for (const [x, y] of [[0, -17], [15, 9], [-15, 9]]) { ell(x, y, 2.8, 2.8, '#d9ab55'); ell(x - .8, y - .8, 1.1, 1.1, '#fff0c8'); }
      stroke(oval(0, 1, 9, 9), '#8c6434', 5); stroke(oval(0, 0, 9, 9), '#e8c374', 2.4);
    });
    const book = sprite(BX - 250, BY - 185, 500, 360, res, () => {
      srand(3); const x = BX, y = BY;
      for (const d of [-1, 1]) {
        const board = (c) => { c.moveTo(x, y - 118); c.bezierCurveTo(x + d * 70, y - 168, x + d * 160, y - 168, x + d * 228, y - 140); c.lineTo(x + d * 218, y + 132); c.bezierCurveTo(x + d * 150, y + 108, x + d * 66, y + 112, x, y + 150); c.closePath(); };
        soft(board, [d < 0 ? x - 228 : x, y - 168, 228, 318], '#5c2450', { rim: .45, cool: .35 });
        stroke(board, A('#d9ab55', .85), 3);
        for (const [px, py] of [[210, -128], [202, 116]]) { const cx = x + d * px, cy = y + py; gold(poly([[cx, cy - 18], [cx + 16, cy], [cx, cy + 18], [cx - 16, cy]]), [cx - 18, cy - 18, 36, 36]); ell(cx, cy, 5, 5, '#ff6c9c'); ell(cx - 1.4, cy - 1.4, 1.8, 1.8, '#ffe0ec'); }
        for (let k = 3; k >= 0; k--) {
          const leaf = (c) => { c.moveTo(x, y - 96 + k * 5); c.bezierCurveTo(x + d * 66, y - 150 + k * 5, x + d * 146, y - 144 + k * 4, x + d * (204 + k * 3), y - 120 + k * 5); c.lineTo(x + d * (196 + k * 3), y + 102 + k * 4); c.bezierCurveTo(x + d * 138, y + 82 + k * 5, x + d * 62, y + 90 + k * 6, x, y + 126 + k * 5); c.closePath(); };
          fill(leaf, k ? (k % 2 ? '#c8a894' : '#e4cab0') : lin(x, y, x + d * 205, y - 40, [[0, '#8c5c70'], [.16, '#e8ccb4'], [.55, '#fdeed6'], [1, '#d4b4a4']]));
        }
        for (let i = 0; i < 9; i++) { const py = y - 96 + i * 21; for (let j = 0; j < 8; j++) { const u = .2 + j * .095; if (R() < .22 || (u < .5 && i > 2 && i < 7)) continue; rune(x + d * u * 195, py - Math.sin(u * Math.PI) * 24, Math.floor(R(30)), 11, A('#7c2c60', .8)); } }
      }
      // the socket the eye sits in: veins of shadow creeping over both pages
      glow(x, y + 4, 130, '#4c0c30', .75);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + R(.2), d = R(95, 140); bez([x + Math.cos(a) * 62, y + 4 + Math.sin(a) * 34], [x + Math.cos(a + .3) * 86, y + 4 + Math.sin(a + .3) * 50], [x + Math.cos(a - .2) * d, y + 4 + Math.sin(a - .2) * d * .6], [x + Math.cos(a + .1) * (d + 20), y + 4 + Math.sin(a + .1) * (d + 20) * .6], A('#5c1440', .6), R(1.2, 3.4)); }
    });
    const white = sprite(-96, -62, 192, 124, res, () => {
      srand(9); const c = g(); c.fillStyle = rad(0, 0, 4, 100, [[0, '#ffd88c'], [.5, '#d8702c'], [.78, '#8c1c3c'], [1, '#3c0828']]); c.fillRect(-96, -62, 192, 124);
      for (let i = 0; i < 22; i++) { const a = R(TAU); bez([Math.cos(a) * 92, Math.sin(a) * 56], [Math.cos(a + .25) * 66, Math.sin(a + .25) * 40], [Math.cos(a - .2) * 54, Math.sin(a - .2) * 34], [Math.cos(a) * 36, Math.sin(a) * 24], A('#ff2c4c', .55), R(.8, 2.2)); }
    });
    const iris = sprite(-46, -46, 92, 92, res, () => {
      srand(4); fill(oval(0, 0, 40, 40), rad(0, 0, 2, 40, [[0, '#fffbd8'], [.35, '#ffd03c'], [.72, '#e0521c'], [1, '#5c0c24']]));
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; curve([Math.cos(a) * 12, Math.sin(a) * 12], [Math.cos(a + .18) * 25, Math.sin(a + .18) * 25], [Math.cos(a) * R(32, 39), Math.sin(a) * R(32, 39)], A(i % 2 ? '#8c1c14' : '#fff0a0', .55), 1.5); }
      stroke(oval(0, 0, 39, 39), A('#3c0420', .85), 3);
    });
    const volumes = [0, 2, 5].map((k) => sprite(-34, -30, 68, 40, res, () => openBook(0, 0, 1, 0, BOOKS[k])));

    function chainRun(pts) {            // pts = polyline; alternating rings, edge-on ones drawn last so they interlock
      const list = []; let carry = 0;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay), an = Math.atan2(by - ay, bx - ax);
        for (; carry < d; carry += 21) list.push([ax + (bx - ax) * carry / d, ay + (by - ay) * carry / d, an]);
        carry -= d;
      }
      for (let k = 0; k < list.length; k += 2) put(linkF, list[k][0], list[k][1], list[k][2]);
      for (let k = 1; k < list.length; k += 2) put(linkS, list[k][0], list[k][1], list[k][2]);
    }
    const hang = (a, b, sag) => Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag]; });
    function chains(e, t, bx, by, k) {
      ANCHOR.forEach((a, i) => {
        const c = [bx + CORNER[i][0] * k, by + CORNER[i][1] * k], s = SNAP[i];
        const seal = sm(e, .8 + i * .3, 2 + i * .3), go = 2.4 + i * .45, reach = sm(e, go, go + 1.1);
        if (e < s) {
          const strain = sm(e, s - 3, s), j = Math.sin(t * 12 + i) * 3 * strain;
          const run = hang(a, [c[0] + j, c[1] - j], 26 * (1 - strain) + 2);
          if (reach >= 1) chainRun(run);
          else if (reach > 0) {               // still flying out: only the links that have left the seal, a spark at the head
            const n = Math.max(2, Math.ceil(16 * reach) + 1), tip = run[n - 1];
            chainRun(run.slice(0, n));
            add(() => { glow(tip[0], tip[1], 34, '#c9a4ff', .9); spark(tip[0], tip[1], 3, '#f0e4ff', .9); });
          }
          const bite = sm(e, go + 1.05, go + 1.15) * (1 - sm(e, go + 1.15, go + 1.9));
          if (bite > 0) add(() => { glow(c[0], c[1], 70, '#e0ccff', bite); for (let n = 0; n < 8; n++) { const an = n / 8 * TAU + i, r = 16 + (e - go - 1.05) * 90; spark(c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r * .7, 2.2, '#f4ecff', bite); } });
          if (strain > .3) add(() => glow(lerp(a[0], c[0], .5), lerp(a[1], c[1], .5), 20 + strain * 26, '#ff4c7c', strain * .8));
        } else {
          const len = Math.hypot(c[0] - a[0], c[1] - a[1]) * .46, since = e - s;
          const swing = Math.sin(since * 2.6) * Math.exp(-since * .22) * .9 + Math.sin(t * .9 + i) * .06;
          const end = (from, dir, l) => Array.from({ length: 9 }, (_, n) => { const u = n / 8, an = swing * dir * u; return [from[0] + Math.sin(an) * l * u, from[1] + Math.cos(an) * l * u]; });
          const wall = end(a, i % 2 ? -1 : 1, len * (i > 1 ? .45 : 1)), mine = end(c, i % 2 ? 1 : -1, len * (i > 1 ? .8 : .66));
          chainRun(wall); chainRun(mine);
          for (const p of [wall[8], mine[8]]) add(() => glow(p[0], p[1], 20, '#ff8c3c', cl(1 - since * .12)));
          if (since < 1) add(() => { const mx = lerp(a[0], c[0], .5), my = lerp(a[1], c[1], .5); glow(mx, my, 90 * (1 - since) + 20, '#ffd0a0', 1 - since); for (let n = 0; n < 14; n++) { const an = n / 14 * TAU; spark(mx + Math.cos(an) * since * 120, my + Math.sin(an) * since * 90 + since * since * 60, 2.6 * (1 - since), '#ffe0b0', 1 - since); } });
        }
        if (seal <= 0) return;
        const so = g().globalAlpha; g().globalAlpha = so * seal;
        add(() => glow(a[0], a[1], 66, '#7c5cff', .55));
        stroke(oval(a[0], a[1], 40, 40), A('#c9b4ff', .4), 1.6); stroke(oval(a[0], a[1], 31, 31), A('#c9b4ff', .22), 5);
        for (let n = 0; n < 8; n++) { const an = n / 8 * TAU + t * (i % 2 ? .4 : -.4); rune(a[0] + Math.cos(an) * 40, a[1] + Math.sin(an) * 40, n + i * 8, 12, A('#e8dcff', .85)); }
        put(plate, a[0], a[1], 0, lerp(.6, 1, seal));
        g().globalAlpha = so;
      });
    }
    // silk bookmarks: flat bands that twist, so face and back show in turn
    function ribbons(t, bx, by, k, open) {
      [[-34, '#c8345c', '#6c1438', 172, 0], [4, '#d86c3c', '#7c2c2c', 214, 2.1], [40, '#9c3c9c', '#4c145c', 150, 4.2]].forEach(([dx, front, back, len, ph]) => {
        const N = 20, mid = [], wid = [], face = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N, tw = Math.cos(u * 5.4 - t * 2.1 + ph);
          mid.push([bx + (dx + dx * u * 1.5) * k + Math.sin(u * 4.6 - t * 2.4 + ph) * 30 * u, by + (118 + u * len * (.5 + .5 * open) - Math.sin(u * 3 - t * 2 + ph) * 9 * u) * k]);
          wid.push((1.4 + 6.6 * Math.abs(tw)) * k); face.push(tw > 0);
        }
        for (let i = 0; i < N; i++) {
          const [a, b] = [mid[i], mid[i + 1]];
          fill(poly([[a[0] - wid[i], a[1]], [b[0] - wid[i + 1], b[1] + .8], [b[0] + wid[i + 1], b[1] + .8], [a[0] + wid[i], a[1]]]), face[i] ? front : back);
          if (face[i]) curve([a[0] - wid[i] * .45, a[1]], [(a[0] + b[0]) / 2 - wid[i] * .45, (a[1] + b[1]) / 2], [b[0] - wid[i + 1] * .45, b[1]], A('#ffd8e8', .55), 1.4);
        }
        const [ex, ey] = mid[N], w = wid[N] + 2;
        fill(poly([[ex - w, ey - 1], [ex + w, ey - 1], [ex + w + 2, ey + 17], [ex, ey + 8], [ex - w - 2, ey + 17]]), face[N] ? front : back);
        add(() => glow(ex, ey + 8, 16, '#ff6ca0', .45));
      });
    }
    function eye(e, t, bx, by, gaze, squint) {
      const blink = Math.pow(Math.max(0, Math.sin(t * .93) * Math.sin(t * .37 + 1)), 18);
      const o = sm(e, 6.5, 8.5) * (1 - sm(e, 38, 39)) * (1 - blink) * (1 - squint * .5);
      const y = by + 4;
      const lid = (c) => { c.moveTo(bx - 84, y); c.bezierCurveTo(bx - 46, y - 56 * o, bx + 46, y - 56 * o, bx + 84, y); c.bezierCurveTo(bx + 46, y + 44 * o, bx - 46, y + 44 * o, bx - 84, y); c.closePath(); };
      add(() => glow(bx, y, 150, '#ff7c2c', .25 + .3 * o));
      stroke(lid, A('#38082c', .55), 24); stroke(lid, '#6c2450', 13);
      if (o > .04) clipped(lid, () => {
        put(white, bx, y);
        const ix = bx + gaze[0] * 32, iy = y + gaze[1] * 15;
        put(iris, ix, iy);
        add(() => glow(ix, iy, 56, '#ffb43c', .45));
        ell(ix + gaze[0] * 4, iy, 5 + 5 * (1 - gaze[2]), 34, '#12000e');
        ell(ix - 14, iy - 14, 8, 6, A('#ffffff', .85), -.5); ell(ix + 11, iy + 12, 3, 2.4, A('#ffffff', .5));
        curve([bx - 80, y - 18 * o], [bx, y - 54 * o], [bx + 80, y - 18 * o], A('#2c0420', .5), 16);
      });
      curve([bx - 86, y - 1], [bx, y - 80 * o - 12], [bx + 86, y - 1], '#4c1840', 8); curve([bx - 84, y - 4], [bx, y - 80 * o - 15], [bx + 84, y - 4], '#d9ab55', 2.4);
    }
    // the banishing portal: a void behind the book, a ring of runes in front; the book is clipped to its mouth
    function portalBack(x, y, rx, ry, t, pull) {
      fill(oval(x, y, rx, ry), rad(x, y, 4, Math.max(rx, ry), [[0, '#02000a'], [.55, '#120838'], [.85, '#2c2c8c'], [1, '#7ee6ff']]));
      clipped(oval(x, y, rx, ry), () => {
        for (let i = 0; i < 7; i++) { const a = t * (1.2 + pull * 3) + i * .9, r = .25 + i * .11; stroke((c) => c.ellipse(x, y, rx * r, ry * r, 0, a, a + 2.2), A(i % 2 ? '#7ee6ff' : '#b89cff', .35 - i * .03), 4 - i * .3); }
        add(() => glow(x, y, Math.max(rx, ry) * .5, '#5c6cff', .4 + pull * .4));
      });
    }
    function portalFront(x, y, rx, ry, t, gate, pull) {
      if (rx < 2) return;
      add(() => glow(x, y, Math.max(rx, ry) * 1.25, '#7ee6ff', .35 * gate));
      stroke(oval(x, y, rx, ry), A('#7ee6ff', .25), 22); stroke(oval(x, y, rx, ry), '#bff4ff', 4.5); stroke(oval(x, y, rx + 9, ry + 7), A('#f0fdff', .55), 1.5);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - t * .7; rune(x + Math.cos(a) * (rx + 22), y + Math.sin(a) * (ry + 18), i * 3, 15, A('#e8fcff', .85 * gate)); }
      for (let i = 0; i < 12; i++) { const u = (t * .8 + i / 12) % 1, a = i * 2.4 + u * 3; add(() => spark(x + Math.cos(a) * rx * (1.3 - u), y + Math.sin(a) * ry * (1.3 - u), 1.8, '#bff4ff', (1 - u) * pull)); }
    }
    function flash(x, y, u) {             // the portal snapping shut
      const f = 1 - cl(u / 1.3);
      add(() => { glow(x, y, 60 + u * 520, '#bff4ff', f); glow(x, y, 40 + u * 160, '#ffffff', f); });
      stroke(oval(x, y, 20 + u * 520, (20 + u * 520) * .7), A('#e8fcff', .6 * f), 3 * f + .5);
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 30 + u * 300; add(() => spark(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 2.6 * f, '#ffffff', f)); }
    }
    function cyclone(e, t, bx, by, front, power) {
      if (ST.has('ecyc')) return;
      if (power <= 0) return;
      for (let i = 0; i < 64; i++) {
        const u = rnd(i, 1), a = rnd(i, 2) * TAU + t * (.55 + u * .55);
        if ((Math.sin(a) > 0) !== front) continue;
        const rx = (140 + u * 300) * (.4 + .6 * power), x = bx + Math.cos(a) * rx, y = by + (u - .5) * 420 * power + Math.sin(a) * rx * .2;
        put(page, x, y, a + rnd(i, 3) * 2 - 1, (front ? .85 : .6) + rnd(i, 4) * .5, power * (front ? .95 : .55));
      }
      for (let i = 0; i < 4; i++) { const rx = (200 + i * 70) * power; if (rx > 20) stroke((c) => c.ellipse(bx, by - 140 + i * 90, rx, rx * .2, -.05, (front ? .3 : Math.PI + .3) + t % .4, (front ? Math.PI - .3 : TAU - .3) + t % .4), A(i % 2 ? '#ff8cc0' : '#c9a4ff', .15 * power), 9); }
    }
    return {
      hit: [BX, BY + 128], eye: [BX, BY], mage: [-262, 668], tint: '#ff5ca8',
      dimOf: (e) => sm(e, .2, .9) * (1 - sm(e, 46.4, 47.1)),   // short fades: cross-fading the whole hall is the costly part
      // where the eye is looking: [x -1..1, y -1..1, pupil narrowness]
      draw(e, t, look) {
        const up = sm(e, .4, 4.5), shut = sm(e, 38, 40.5);
        // banished: the archmage opens a portal round the chained book, it is dragged spinning into the depth, the portal snaps shut
        const gate = sm(e, 40.6, 42.2) * (1 - sm(e, 45.4, 46.3)), pull = sm(e, 42, 45.6), gone = e > 46.3 ? 1 : 0;
        const burst = sm(e, 6.2, 6.9);     // the moment it tears itself open
        const open = lerp(.86, 1, burst) * (1 - .9 * shut);
        const fight = sm(e, 27, 29) * (1 - shut);
        const bx = BX + Math.sin(t * 4.2) * 6 * fight + Math.sin(t * .7) * 8;
        const quake = sm(e, 4.6, 6.2) * (1 - burst) * Math.sin(t * 9) * 2.5;   // straining against the fresh chains
        const by = lerp(BY + 36, BY, up) + Math.sin(t * 1.3) * 8 * (1 - pull) + quake;
        const k = lerp(.9, 1, up) * lerp(1, .16, Math.pow(pull, 1.4)), spin = Math.pow(pull, 2.2) * 7;
        const d = sm(e, 0, 7) * (1 - sm(e, 45, 48));
        const prx = 330 * gate, pry = 250 * gate;
        if (gate > 0) portalBack(bx, by, prx, pry, t, pull);

        if (!ST.has('eglow')) { glow(BX, BY, 520, '#a82c78', .45 * d); glow(BX, BY, 250, '#ff7ca8', .3 * d); }
        const power = sm(e, 8, 14) * (1 - sm(e, 36, 40));
        cyclone(e, t, bx, by, false, power);
        // ink-dark motes gathering where it is about to appear
        const gather = sm(e, 0, .8) * (1 - sm(e, 2.4, 3.4));
        if (gather > 0) for (let i = 0; i < 26; i++) { const u = cl((e - rnd(i, 11) * .8) / 2.6), an = rnd(i, 12) * TAU + u * 2.2, r = (1 - u * u) * (260 + rnd(i, 13) * 200); add(() => glow(BX + Math.cos(an) * r, BY + 36 + Math.sin(an) * r * .6, 14 + u * 10, '#c03c8c', gather * (.4 + u * .5))); }
        const c = g(); c.save();
        if (gone) { c.restore(); if (e < 47.6) flash(bx, by, e - 46.3); return [bx, by]; }
        if (e < 40) chains(e, t, bx, by, k);
        if (e > 42) { c.beginPath(); c.ellipse(bx, by, prx * .97, pry * .97, 0, 0, TAU); c.clip(); }
        c.globalAlpha = sm(e, .6, 2.8);
        c.translate(bx, by); c.rotate(spin); c.scale(k, k); c.translate(-bx, -by);
        const rib = sm(e, 6.3, 7.6);
        if (rib > 0) { const o = c.globalAlpha; c.globalAlpha = o * rib; ribbons(t, bx, by, 1, open * rib); c.globalAlpha = o; }
        c.save(); c.translate(bx, by); c.scale(open, 1); c.translate(-BX, -BY); blit(book); c.restore();
        eye(e, t, bx, by, look, fight);
        const wave = e - 6.4;                 // shockwave as the lid tears open
        if (wave > 0 && wave < 1.2) { const f = 1 - wave / 1.2; add(() => glow(bx, by, 160 + wave * 260, '#ff8cc0', .7 * f)); stroke(oval(bx, by, 120 + wave * 420, (120 + wave * 420) * .55), A('#ffd0e8', .5 * f), 6 * f + 1); }
        if (shut > .6) {                    // chained shut again
          const s = sm(e, 39.5, 41);
          for (const d2 of [-1, 1]) chainRun(hang([bx - 44, by + d2 * -150], [bx - 44 + 88 * s, by + d2 * lerp(-150, 150, s)], 0));
          if (s > .9) { put(plate, bx, by, 0, 1.5); add(() => glow(bx, by, 70, '#ffd98c', .9)); }
        }
        c.restore();
        if (gate > 0) portalFront(bx, by, prx, pry, t, gate, pull);
        cyclone(e, t, bx, by, true, power);
        for (let i = 0; i < 6; i++) { if (power <= 0) break; const a = i * 1.05 + t * .5, x = bx + Math.cos(a) * (300 + rnd(i, 7) * 80), y = by - 30 + Math.sin(a * 1.4) * 190; put(volumes[i % 3], x, y, Math.sin(t * 3 + i) * .3, (.55 + rnd(i, 8) * .3) * (1 + Math.sin(t * 2 + i) * .04), power); add(() => glow(x, y - 8, 30, '#ff8cc0', .35 * power)); }
        return [bx, by];
      },
      page,
      warm: [page, linkF, linkS, plate, book, white, iris, ...volumes].map((sp) => () => touch(sp)),
      free() { for (const s of [page, linkF, linkS, plate, book, white, iris, ...volumes]) { s.cv.width = 0; s.cv.height = 0; } },
    };
  }

  // ================================================================ the Ink Spirit
  const SX = 960, FLOOR = 872;
  function ink(res) {
    const page = pageSprite(res), r = res * .85;
    const body = sprite(500, 60, 920, 850, r), flat = sprite(500, 60, 920, 850, r), rim = sprite(500, 60, 920, 850, r / 2), halo = sprite(500, 60, 920, 850, r / 14);
    const well = sprite(-90, -90, 180, 180, res, () => {
      lathe(0, [[20, -66], [26, -52], [20, -44], [54, -26], [62, 14], [52, 40], [40, 46]], '#b8904c', { shine: .6 });
      for (const [y, w] of [[-22, 55], [28, 58]]) { curve([-w, y], [0, y + 14], [w, y], '#6c4a38', 7); curve([-w, y - 2], [0, y + 12], [w, y - 2], '#ffe9b4', 2); }
      ell(0, -66, 22, 8, '#0e0830'); rune(0, 6, 7, 26, A('#fff0c8', .9));
    });
    let handL = [620, 590], handR = [1300, 200], skin = '#150a38';
    const T0 = 3.3;                                   // the body is painted once at this moment; limbs, smoke and face move live

    // one tapering limb / tendril as part of the silhouette
    function taper(p, w0, w1, steps = 18) {
      const P = []; for (let i = 0; i <= steps; i++) P.push(bz(p, i / steps));
      const L = [], Rr = [];
      for (let i = 0; i <= steps; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(steps, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, Math.pow(i / steps, .8));
        L.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); Rr.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]);
      }
      fill(poly([...L, ...Rr.reverse()]), skin); ell(P[0][0], P[0][1], w0, w0, skin);
    }
    function claw(x, y, an, grip, t, ph) {
      ell(x, y, 25, 21, skin, an);
      for (let k = -2; k <= 2; k++) {
        const a = an + k * (.44 + grip * .1) + Math.sin(t * 3 + k + ph) * .07, len = 82 - Math.abs(k) * 11, hook = k < 0 ? 1.15 : -1.15;
        const mid = [x + Math.cos(a) * len * .62, y + Math.sin(a) * len * .62], tip = [x + Math.cos(a + hook * grip * .45) * len, y + Math.sin(a + hook * grip * .45) * len];
        taper([[x, y], [x + Math.cos(a) * 26, y + Math.sin(a) * 26], mid, tip], 10, .4, 9);
      }
    }
    // everything the creature is, in one colour, so no part reads as stuck on
    const wv = (t) => (i, a = 7) => Math.sin(t * 1.7 + i * 2.3) * a;
    function tendrils(t) {                          // smoke-like tendrils off the back and hips
      const w = wv(t);
      for (let i = 0; i < 9; i++) {
        const d = i % 2 ? 1 : -1, y0 = 400 + i * 38, s = Math.sin(t * 1.3 + i * 1.9);
        taper([[SX + d * 60, y0], [SX + d * (170 + i * 9), y0 - 40 + s * 40], [SX + d * (150 + i * 12), y0 - 150 - s * 30], [SX + d * (220 + i * 8) + s * 40, y0 - 130 + w(i, 40)]], 30 - i, .3);
      }
    }
    function torso(t) {
      const w = wv(t);
      fill(blob([[SX - 210, 884], [SX - 120 + w(1), 806], [SX - 82 + w(2), 690], [SX - 122 + w(3), 560], [SX - 168 + w(4), 428], [SX - 128, 358 + w(5)], [SX - 62, 350], [SX - 66 + w(6, 4), 292], [SX - 46, 238 + w(7, 4)], [SX, 218 + w(8, 4)], [SX + 46, 238], [SX + 66 + w(9, 4), 292], [SX + 62, 350], [SX + 128, 358 + w(10)], [SX + 170 + w(11), 430], [SX + 118 + w(12), 566], [SX + 80 + w(13), 694], [SX + 124 + w(14), 808], [SX + 214, 884], [SX, 916]]), '#150a38');
      for (const d of [-1, 1]) {                    // curling horns
        taper([[SX + d * 34, 262], [SX + d * 118, 232], [SX + d * 128, 150], [SX + d * 76 + w(d + 3, 5), 112]], 26, .3);
        taper([[SX + d * 70, 238], [SX + d * 128, 238], [SX + d * 150, 212], [SX + d * 176, 190 + w(d, 8)]], 11, .3, 10);
      }
    }
    function arms(t, reach) {
      const w = wv(t), base = [[-262 + w(20, 14), 590 + w(21, 18)], [300 + w(22, 14), 232 + w(23, 18)]];
      [-1, 1].forEach((d, n) => {
        const aim = reach[n], wrist = [SX + base[n][0] + (aim[0] - SX - base[n][0]) * aim[2], base[n][1] + (aim[1] - base[n][1]) * aim[2]];
        const sh = [SX + d * 92, 412], el = [SX + d * (262 + w(24 + n, 14)), lerp(sh[1], wrist[1], .35) + (d < 0 ? -34 : 70)];
        const path = [sh, [sh[0] + d * 96, sh[1] - 46], el, wrist];
        taper(path, 66, 15, 24);
        for (let k = 0; k < 3; k++) { const q = bz(path, .35 + k * .2); taper([q, [q[0] + d * 6, q[1] + 34], [q[0] - d * 10, q[1] + 58], [q[0] + w(30 + k + n, 16), q[1] + 92 - k * 14]], 13, .3, 9); }
        const back = bz(path, .86);
        claw(wrist[0], wrist[1], Math.atan2(wrist[1] - back[1], wrist[0] - back[0]), .5 + aim[2], t, n);
        if (d < 0) handL = wrist; else handR = wrist;
      });
    }
    function face(t, gaze, rage) {
      const y = 288 + Math.sin(t * 1.7) * 3;
      glow(SX, y - 24, 82, '#05010f', .85);         // brow shadow: the face sits inside the head
      add(() => {
        for (const d of [-1, 1]) {
          const cx = SX + d * 33;
          glow(cx, y - 6, 52 + rage * 12, '#ff1c6c', .75); glow(cx + d * 14, y - 16, 26, '#ff5ca0', .6);
          const slit = (k) => (c) => { c.moveTo(cx - d * 23 * k, y + 6 * k); c.quadraticCurveTo(cx - d * 2, y - 12 * k, cx + d * 30 * k, y - 20 * k); c.quadraticCurveTo(cx + d * 8 * k, y + 8 * k, cx - d * 23 * k, y + 6 * k); c.closePath(); };
          stroke(slit(1.15), A('#ff2c7c', .25), 11); stroke(slit(1), A('#ff5ca0', .55), 4);
          fill(slit(1), '#ff4c8c'); fill(slit(.58), '#ffd0e8');
          for (let i = 0; i < 3; i++) { const f = Math.sin(t * 5 + i * 2 + d) * 6; bez([cx + d * 20, y - 14], [cx + d * (42 + i * 8), y - 26 - i * 8], [cx + d * (34 + i * 12), y - 46 - i * 9 + f], [cx + d * (58 + i * 12), y - 54 - i * 14 + f], A('#ff2c8c', .3 - i * .07), 6 - i * 1.6); }
        }
      });
      for (const d of [-1, 1]) ell(SX + d * 33 + gaze[0] * 9, y - 5 + gaze[1] * 4, 2.6, 9, A('#2c0024', .9), d * .5);
      const open = 12 + rage * 18 + Math.sin(t * 3.1) * 3, my = y + 30;
      const mouth = (c) => {
        c.moveTo(SX - 62, my - 10);
        [[-46, 6], [-36, -3], [-24, 14], [-13, 1], [0, 13], [13, 1], [24, 14], [36, -3], [46, 6], [62, -10]].forEach(([px, py]) => c.lineTo(SX + px, my + py));
        [[44, 14], [34, 10 + open], [24, 6 + open * .55], [12, 14 + open], [0, 10 + open * .6], [-12, 14 + open], [-24, 6 + open * .55], [-34, 10 + open], [-44, 14]].forEach(([px, py]) => c.lineTo(SX + px, my + py));
        c.closePath();
      };
      add(() => { glow(SX, my + 10, 76, '#c81c8c', .5); stroke(mouth, A('#ff2c8c', .2), 12); });
      fill(mouth, '#ff3c94'); clipped(mouth, () => { glow(SX, my + 10 + open * .3, 52, '#12001c', 1); glow(SX, my + 10 + open * .3, 30, '#12001c', 1); });
      stroke(mouth, A('#ff9ccc', .75), 1.6);
    }
    // once: torso + horns with their inner light, rim and halo. Repainting this (it used to be 16 times a second) cost
    // frames and made the creature step like a flipbook
    function paintSpirit(t) {
      skin = '#150a38'; wipe(flat); design(flat); use(flat.c); torso(t);
      wipe(halo); halo.c.imageSmoothingQuality = 'high'; halo.c.drawImage(flat.cv, 0, 0, halo.cv.width, halo.cv.height); halo.c.globalCompositeOperation = 'source-in'; halo.c.fillStyle = '#a42cff'; halo.c.fillRect(0, 0, halo.cv.width, halo.cv.height);
      wipe(rim); rim.c.drawImage(flat.cv, 0, 0, rim.cv.width, rim.cv.height); rim.c.globalCompositeOperation = 'destination-out'; rim.c.drawImage(flat.cv, rim.cv.width * .007, rim.cv.height * .014, rim.cv.width, rim.cv.height); rim.c.globalCompositeOperation = 'source-in'; rim.c.fillStyle = '#b49cff'; rim.c.fillRect(0, 0, rim.cv.width, rim.cv.height);
      wipe(body); body.c.drawImage(flat.cv, 0, 0); design(body); use(body.c);
      const c = body.c;
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = lin(0, 110, 0, 900, [[0, '#33207c'], [.35, '#241260'], [.75, '#12082e'], [1, '#1c0c48']]); c.fillRect(500, 60, 920, 850);
      for (let i = 0; i < 18; i++) glow(SX + (rnd(i, 1) - .5) * 300, 240 + rnd(i, 2) * 600, 60 + rnd(i, 3) * 70, ['#7c2ce8', '#c8249c', '#2c6cc8', '#03010a'][i % 4], .5);
      for (let i = 0; i < 54; i++) { const u = i / 54, a = u * 15; rune(SX + Math.cos(a) * (28 + u * 96), 390 + u * 420 + Math.sin(a) * 20, i * 5, 15, A('#e8c8ff', (Math.sin(a) > 0 ? .5 : .18) * Math.sin(u * Math.PI))); }
      c.imageSmoothingQuality = 'high'; c.globalAlpha = .62; c.drawImage(rim.cv, 500, 60, rim.w, rim.h); c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }
    function heart(t) {
      add(() => { const beat = Math.pow(Math.max(0, Math.sin(t * 2.6)), 4); glow(SX, 470, 90 + beat * 40, '#e01c8c', .45 + beat * .35); glow(SX, 470, 30 + beat * 12, '#ffb0e0', .6); for (let i = 0; i < 7; i++) { const a = i * .9 + .2; bez([SX, 470], [SX + Math.cos(a) * 40, 470 + Math.sin(a) * 56], [SX + Math.cos(a + .5) * 66, 470 + Math.sin(a + .5) * 90], [SX + Math.cos(a) * 92, 470 + Math.sin(a) * 124], A('#ff4cb0', .16 + beat * .2), 3.4); } });
      for (let i = 0; i < 8; i++) { const u = (t * .06 + i / 8) % 1, a = u * 15 + t * .6; add(() => rune(SX + Math.cos(a) * (28 + u * 70), 820 - u * 420, i * 7, 15, A('#e8c8ff', .5 * Math.sin(u * Math.PI)))); }
    }
    let painted = false;
    // the pool is painted once at full size and only scaled (its big wobbling shape + additive glow cost ~8 fps)
    const poolS = sprite(SX - 470, FLOOR - 130, 940, 260, res, () => {
      const shape = blob(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, j = 1 + (i % 2 ? .1 + rnd(i, 4) * .2 : rnd(i, 5) * .16 - .12) ; return [SX + Math.cos(a) * 370 * j, FLOOR + Math.sin(a) * 76 * j]; }));
      { const c = g(); c.save(); c.translate(SX, FLOOR); c.scale(1, .28); glow(0, 0, 440, '#5c1cb8', .45); c.restore(); }
      fill(shape, lin(0, FLOOR - 90, 0, FLOOR + 90, [[0, '#33207c'], [.5, '#150a38'], [1, '#0a041c']]));
      stroke(shape, A('#b49cff', .35), 2.4);
    });
    function pool(t, k) {
      if (k <= .01) return;
      const c = g(); c.save(); c.translate(SX, FLOOR); c.scale(k, k); c.translate(-SX, -FLOOR); blit(poolS); c.restore();
      for (let i = 0; i < 3; i++) stroke((c) => c.ellipse(SX, FLOOR, (120 + i * 80) * k, (24 + i * 16) * k, 0, t * (1 + i * .2) + i * 2, t * (1 + i * .2) + i * 2 + 3), A(i % 2 ? '#ff6cc0' : '#a8b4ff', .45 - i * .1), 2.4);
    }
    return {
      hit: [SX, 470], mage: [-296, 668], tint: '#c86cff',
      aim: (e) => [SX, Math.min(FLOOR, 470 + Math.pow(cl((e - 40.4) / 2.8), 2.2) * 700)],   // the binding beam follows it under
      dimOf: (e) => sm(e, .2, .9) * (1 - sm(e, 45.2, 45.9)),
      hand: (right) => (right ? handR : handL),
      draw(e, t, look, strike) {
        const spill = sm(e, 1, 4.5), rise = sm(e, 5, 11), sink = Math.pow(cl((e - 40.4) / 2.8), 2.2), up = rise * (1 - sink), gone = sm(e, 46, 49);
        const fight = sm(e, 38.4, 39.4) * (1 - sm(e, 42.6, 43.2));   // it thrashes against the binding and claws at the air as it goes under
        const SPLASH = 42.9;
        const d = sm(e, 0, 7) * (1 - sm(e, 41, 47));

        if (!ST.has('eglow')) { glow(SX, 460, 380, '#4c2cc8', .45 * d); }
        if (!ST.has('epool')) pool(t, spill * (1 - sm(e, 42, 46)));
        // the great well: tips over, later swallows its ink again and stands corked
        const tip = sm(e, 1, 2.6) * (1 - sm(e, 44, 46));
        put(well, 590, 856 - (1 - tip) * 12, -1.4 * tip, 1.25, (1 - gone) * sm(e, 0, .8));
        if (up > .01) {
          const rage = Math.max(strike ? strike[2] : 0, sm(e, 28, 30), fight);
          const reach = [[SX, 0, 0], [SX, 0, 0]];
          if (strike) reach[strike[0] < SX ? 0 : 1] = [strike[0], strike[1], strike[2] * .45];
          if (fight > 0) for (const n of [0, 1]) { const d = n ? 1 : -1, w = Math.sin(t * (5.2 + n * 1.3) + n * 2); reach[n] = [SX + d * (430 + w * 90), 150 + Math.cos(t * 4.4 + n) * 90 + sink * 380, fight * (.55 + .2 * w)]; }
          if (!painted) { painted = true; const keep = g(); paintSpirit(T0); use(keep); }   // normally done by warm()
          const c = g(), rise_ = Math.pow(1 - up, 1.6) * 820 - fight * (1 - sink) * (26 + Math.sin(t * 7) * 10);   // it climbs out of its own pool (and later sinks back in)
          c.save();
          c.beginPath(); c.rect(300, -100, 1320, FLOOR + 112); c.clip();
          c.translate(Math.sin(t * 23) * 7 * fight * (1 - sink * .5), rise_ + Math.sin(t * 1.1) * 6 * up); c.translate(SX, FLOOR); c.rotate(Math.sin(t * .9) * .025 * up + Math.sin(t * 3.1) * .06 * fight); c.translate(-SX, -FLOOR);
          c.imageSmoothingQuality = 'high';
          if (!ST.has('ehalo')) c.globalAlpha = .5 + .12 * Math.sin(t * 3); else c.globalAlpha = 0; c.drawImage(halo.cv, halo.x, halo.y, halo.w, halo.h);
          c.globalAlpha = 1;
          skin = lin(0, 110, 0, 900, [[0, '#33207c'], [.35, '#241260'], [.75, '#12082e'], [1, '#1c0c48']]);
          if (!ST.has('elimb')) tendrils(t); if (!ST.has('ebody')) blit(body); if (!ST.has('eheart')) heart(t); if (!ST.has('elimb')) arms(t, reach);
          if (!ST.has('eface')) face(t, look, rage);
          c.restore();
          // where it breaks the surface: rings and splashes
          const churn = Math.sin(up * Math.PI);
          if (churn > .02) { for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; stroke(oval(SX, FLOOR + 6, 140 + u * 240, 22 + u * 40), A('#b49cff', .45 * (1 - u) * churn), 2.4); } for (let i = 0; i < 10; i++) { const u = (t * 1.1 + rnd(i, 4)) % 1, x = SX + (rnd(i, 5) - .5) * 300, y = FLOOR - Math.sin(u * Math.PI) * (40 + rnd(i, 6) * 70); ell(x, y, 5, 7, A('#1c0c48', churn)); } }
          for (let i = 0; i < (ST.has('ehaze') ? 0 : 10); i++) {            // haze boiling off it (few, soft: each costs GPU time)
            const u = (t * (.13 + rnd(i, 6) * .12) + rnd(i, 7)) % 1, x = SX + (rnd(i, 8) - .5) * 520 * up + Math.sin(t + i) * 22, y = FLOOR - rnd(i, 9) * 560 * up - u * 130;
            glow(x, y, 34 + u * 46, i % 3 ? '#1c0a48' : '#6c1c9c', Math.sin(u * Math.PI) * .5 * up);
            if (i % 2) ell(x + 14, y - 12, 1.8, 1.8, A('#ff8cd0', Math.sin(u * Math.PI) * up));
          }
        }
        const sp = e - SPLASH;
        if (sp > 0 && sp < 1.6) {
          const f = 1 - sp / 1.6;
          add(() => glow(SX, FLOOR - 30, 160 + sp * 200, "#8c3cff", .7 * f));
          for (let i = 0; i < 2; i++) stroke(oval(SX, FLOOR + 4, 90 + sp * (300 + i * 160), 18 + sp * (60 + i * 30)), A("#c8b4ff", .7 * f * (1 - i * .4)), 4 * f + 1);
          for (let i = 0; i < 28; i++) { const a = -Math.PI * (.12 + rnd(i, 31) * .76), v = 380 + rnd(i, 32) * 520, x = SX + (rnd(i, 33) - .5) * 160 + Math.cos(a) * v * .8 * sp, y = FLOOR - 10 + Math.sin(a) * v * sp + 900 * sp * sp; if (y > FLOOR + 14) continue; const r = (5 + rnd(i, 34) * 9) * (1 - sp * .4); ell(x, y, r, r * 1.2, "#160a3c"); ell(x - r * .3, y - r * .4, r * .3, r * .22, A("#c8b4ff", .7)); }
          for (let i = 0; i < 3; i++) { const h = (1 - Math.pow(1 - Math.min(1, sp * 1.4), 2)) * (180 - i * 50) * (1 - sm(sp, .6, 1.6)); if (h > 2) ell(SX + (i - 1) * 60, FLOOR - h / 2, 16 - i * 3, h / 2, "#1c0c48"); }
        }
        // ink streaming back into the well
        const drain = sm(e, 43, 44) * (1 - sm(e, 45.6, 46.4));   // once it is under, the pool flows back up into the well
        if (drain > 0) for (let i = 0; i < 26; i++) { const u = (t * .9 + i / 26) % 1, p = bz([[SX, FLOOR], [SX - 200, FLOOR - 170], [700, 640], [600, 800]], u); ell(p[0] + Math.sin(i * 3) * 12, p[1] + Math.cos(i * 5) * 12, 9 * (1 - u * .5), 12 * (1 - u * .5), A('#1c1050', drain)); }
        if (e > 45.5 && gone < 1) { ell(590, 760, 24, 12, '#a86c58'); add(() => glow(590, 770, 70, '#ffd98c', 1 - gone)); }
      },
      page,
      // set-up work, one step per frame: paint the body, then draw each big image once so the GPU has it before it shows
      warm: [() => { if (!painted) { painted = true; const keep = g(); paintSpirit(T0); use(keep); } }, ...[body, halo, well, page, poolS].map((sp) => () => touch(sp))],
      free() { for (const s of [page, body, flat, rim, halo, well, poolS]) { s.cv.width = 0; s.cv.height = 0; } },
    };
  }

  // ================================================================ the archmage who answers (both events)
  // He is the hall's own old archmage (LibraryCast), a little larger than when he strolls, in a casting pose with a
  // live spell circle over his raised hand. ORB and PALM are in his sprite's units, feet at 0,0, facing right.
  const MAGE_K = 2.1, ORB = [21.6, -41], PALM = [-12, -39];
  // the hall's other wizards teleport in beside him: the two scholars off the floating islands and the one from the
  // ladder, each in their own robe, one after another (delay, s). island = which floating island is left empty.
  const HELPERS = [{ robe: '#6a4fb0', hat: '#4b3688', delay: .5, island: 0 }, { robe: '#b0603c', hat: '#7c3c28', delay: 1, island: 1 }, { robe: '#2c9c8c', hat: '#1c5450', delay: 1.5 }];
  const HELP_K = 1.9, ARRIVE = 23.2;
  // dir 1 faces right; returns the orb in the given space. The spell circle and the orb's light are live.
  function drawMage(spr, x, y, dir, t, power, k = MAGE_K) {
    const c = g(); c.save(); c.translate(x, y); c.scale(dir * k, k); c.drawImage(spr.cv, -spr.ox, -spr.oy, spr.w, spr.h);
    c.translate(PALM[0], PALM[1] - 7); c.scale(.5 / k, .5 / k);
    const sp = .55 + .45 * power;
    add(() => glow(0, 0, 46 * sp, '#7ee6ff', .55));
    for (const [r, a0, w] of [[24, t * 1.4, 2.2], [16, -t * 2, 1.4]]) stroke((q) => q.ellipse(0, 0, r * sp, r * .38 * sp, 0, a0, a0 + 5.2), A('#bff4ff', .8), w);
    for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * TAU / 5; P6.rune(Math.cos(a) * 24 * sp, Math.sin(a) * 9 * sp, i * 3 + 2, 9, A('#e8fcff', .9 * sp)); }
    c.restore();
    const ox = x + ORB[0] * k * dir, oy = y + ORB[1] * k;
    add(() => { glow(ox, oy, 18 + 18 * power + Math.sin(t * 3) * 3, '#7ee6ff', .55 + .4 * power); for (let i = 0; i < 3; i++) { const a = t * 2.2 + i * 2.1; spark(ox + Math.cos(a) * 12, oy + Math.sin(a) * 7, 1.3, '#e8fcff', .8); } });
    return [ox, oy];
  }

  // ================================================================ one running event
  function make(kind, view, holders) {
    const res = Math.min(1.4, view.s * U.bgScale);
    const jobs = []; DEFER = jobs; plain = kind === 'ink';
    const art = kind === 'ink' ? ink(res) : tome(res), mageS = window.LibraryCast.mage(), helpS = HELPERS.map((h) => window.LibraryCast.mage(h.robe, h.hat, 0));
    DEFER = null; if (art.warm) jobs.push(...art.warm); jobs.push(...[mageS, ...helpS].map((sp) => () => touch(sp)));
    // stand where the holders hide it least, the face above all
    const face = kind === 'ink' ? [890, 240, 1030, 360] : [870, 330, 1050, 450];
    const area = (b, dx) => holders.reduce((s, h) => { const x0 = (h.rect[0] - view.dx) / view.s, x1 = (h.rect[2] - view.dx) / view.s, y0 = (h.rect[1] - view.dy) / view.s, y1 = (h.rect[3] - view.dy) / view.s; return s + Math.max(0, Math.min(x1, b[2] + dx) - Math.max(x0, b[0] + dx)) * Math.max(0, Math.min(y1, b[3]) - Math.max(y0, b[1])); }, 0);
    const cost = (dx) => area(face, dx) * 12 + area([740, 180, 1180, 640], dx) + Math.abs(dx) * 30;
    const DX = [-130, 130, -260, 260, -400, 400, -540, 540].reduce((a, b) => (cost(b) < cost(a) ? b : a), 0);
    // the archmage stands where he covers no icon and as little of the holders as possible
    const iconsD = holders.flatMap((h) => h.icons.map(([x, y]) => [(x - view.dx) / view.s, (y - view.dy) / view.s]));
    const spotCost = ([mx, my]) => { const b = [SX + mx - 50, my - 130, SX + mx + 50, my + 16]; const hit = iconsD.filter(([x, y]) => x + 50 > b[0] + DX && x - 50 < b[2] + DX && y + 50 > b[1] && y - 40 < b[3]).length; return hit * 1e7 + area(b, DX) + Math.abs(Math.abs(mx) - 300) * 40; };
    const SPOTS = [];                               // anywhere on the visible floor, but not on top of the enemy
    for (let x = 110 - view.dx / view.s; x <= 1920 + view.dx / view.s - 110; x += 50) { const mx = x - SX - DX; if (Math.abs(mx) >= 262) for (const my of [668, 760, 860]) SPOTS.push([mx, my]); }
    const [MX, MY] = SPOTS.reduce((a, b) => (spotCost(b) < spotCost(a) ? b : a));
    // each helper takes the best spot left: no icon under them, not crowding another caster, two on each side
    const casters = [{ mx: MX, my: MY, spr: mageS, k: MAGE_K, delay: 0, lead: true }];
    HELPERS.forEach((h, i) => {
      const cost = ([mx, my]) => spotCost([mx, my]) + casters.reduce((s, c) => s + (Math.abs(c.mx - mx) < 130 && Math.abs(c.my - my) < 150 ? 1e6 : 0), 0) + (casters.filter((c) => c.mx < 0 === mx < 0).length >= 2 ? 1e5 : 0);
      const at = SPOTS.reduce((a, b) => (cost(b) < cost(a) ? b : a));
      if (cost(at) < 1e6) casters.push({ mx: at[0], my: at[1], spr: helpS[i], k: HELP_K, delay: h.delay }); // no free spot: stays away
    });
    casters.sort((a, b) => a.my - b.my);             // nearer ones in front
    const toScreen = (x, y) => [view.dx + (x + DX) * view.s, view.dy + y * view.s];
    const toDesign = (x, y) => [(x - view.dx) / view.s - DX, (y - view.dy) / view.s];
    let gaze = [0, 0, 0], list = [];
    const strikeOf = (e) => {                       // [x, y, strength] of the holder being attacked, design space
      for (let i = 0; i < list.length; i++) { const h = hitAt(i); if (e > h - 1.4 && e < h + .7) { const p = toDesign((list[i].x0 + list[i].x1) / 2, list[i].top); return [p[0], p[1], sm(e, h - 1.4, h - .5) * (1 - sm(e, h + .2, h + .7))]; } }
      return null;
    };

    function back(ctx, hs, e, t) {
      use(ctx); list = hs;
      const s = strikeOf(e);
      // gaze: fixed on its victim, otherwise darting about
      const n = Math.floor(t / 1.15), from = [rnd(n - 1, 1) * 2 - 1, rnd(n - 1, 2) * 1.6 - .8], to = [rnd(n, 1) * 2 - 1, rnd(n, 2) * 1.6 - .8], u = sm(t / 1.15 - n, 0, .18);
      const want = s ? [Math.max(-1, Math.min(1, (s[0] - (art.eye || art.hit)[0]) / 320)), Math.max(-1, Math.min(1, (s[1] - (art.eye || art.hit)[1]) / 260)), 1] : [lerp(from[0], to[0], u), lerp(from[1], to[1], u), .2];
      gaze = gaze.map((v, i) => v + (want[i] - v) * .35);
      ctx.save(); ctx.translate(DX, 0);
      art.draw(e, t, gaze, s);
      const fall = sm(e, 40, 42) * (1 - sm(e, 55, 58));
      if (fall > 0) for (let i = 0; i < 40; i++) { const u = Math.min(1, (e - 40) * (.09 + rnd(i, 5) * .09)), x = 60 + rnd(i, 6) * 1800 + Math.sin(t * 1.6 + i) * 18, y = lerp(150 + rnd(i, 7) * 350, 950 + rnd(i, 8) * 60, u); put(art.page, x - DX, y, u < 1 ? Math.sin(t * 2 + i) : rnd(i, 9) - .5, 1, fall); }
      ctx.restore();
    }
    // the archmage who finally binds it: in front of the holders (design space), never over an icon.
    // He beams in (a light pillar builds him from the feet up), breathes, leans into the spell and staggers when it
    // takes hold; after the win he straightens, strikes the floor with his staff, and leaves in a pillar of light.
    const WIN = kind === 'tome' ? 46.8 : 46.6;
    // while a scholar fights, their island stands empty; a flash marks the leaving and the return
    const gone = (e) => HELPERS.filter((h) => h.island !== undefined).map((h) => {
      const out = ARRIVE + h.delay - .8, ret = WIN + 4 + h.delay, pop = (at) => Math.sin(Math.PI * sm(e, at - .5, at + .5));
      return { empty: e > out && e < ret, flash: Math.max(pop(out), pop(ret)) };
    });
    function casterLayer(ctx, e, t, who) {
      const { mx: MX, my: MY, k, delay, lead: main } = who, d = e - delay;
      const arrive = sm(d, ARRIVE, ARRIVE + 1.6), leave = sm(d, WIN + 2.9, WIN + 3.7);
      const pillar = Math.sin(Math.PI * sm(d, ARRIVE - .6, ARRIVE + 2.2)) + Math.sin(Math.PI * sm(d, WIN + 2.5, WIN + 4.2));
      if ((arrive <= 0 || leave >= 1) && pillar <= .01) return;
      ctx.save(); ctx.translate(view.dx, view.dy); ctx.scale(view.s, view.s); ctx.translate(DX, 0);
      const dir = MX < 0 ? 1 : -1, mx = SX + MX, my = MY + Math.sin(t * 1.7) * 4 - leave * 46;
      // the light pillar he arrives and leaves by
      if (pillar > .01) for (let i = 0; i < 7; i++) { const y = MY - 10 - i * 32 - ((t * 70 + i * 17) % 32); glow(mx + Math.sin(t * 3 + i) * 4, y, 42 - i * 3, '#bff4ff', .5 * pillar * (1 - i / 8)); }
      if (pillar > .01) for (let i = 0; i < (main ? 14 : 6); i++) { const u = (t * .8 + rnd(i, 21)) % 1, up = e > 30 ? 1 : -1, y = up > 0 ? MY - u * 210 : MY - (1 - u) * 210; spark(mx + (rnd(i, 22) - .5) * 60 * (1 - u * .6), y, 2.2, '#e8fcff', pillar * Math.sin(u * Math.PI)); }
      const disc = arrive * (1 - leave);
      if (disc > 0) { glow(mx, MY + 4, 55, '#7ee6ff', .8 * disc); ell(mx, MY + 4, 40 * disc, 10 * disc, A('#3c7ca8', .75)); stroke(oval(mx, MY + 4, 40 * disc, 10 * disc), '#aef2ff', 2.5); }
      if (arrive > 0 && leave < 1) {
        const cast = sm(e, 29, 31) * (1 - sm(e, kind === 'tome' ? 45.6 : 42.6, kind === 'tome' ? 46.6 : 43.4));
        const jolt = Math.exp(-Math.max(0, e - 29) * 3) * (e > 29 ? 1 : 0) + (kind === 'ink' ? Math.exp(-Math.max(0, e - 42.9) * 3) * (e > 42.9 ? 1 : 0) : Math.exp(-Math.max(0, e - 46.3) * 3) * (e > 46.3 ? 1 : 0));
        const win = sm(e, WIN, WIN + .8), tap = sm(e, WIN + 1, WIN + 1.25) * (1 - sm(e, WIN + 1.3, WIN + 1.8));
        // lean: into the spell while casting, rocked back by each surge, upright and proud after the win
        const lean = dir * (.05 * cast * (1 - win) - .07 * jolt - .025 * win) + Math.sin(t * 1.1) * .01;
        const sx = 1 - .94 * leave, sy = (1 + .014 * Math.sin(t * 1.9)) * (1 + .55 * leave) * (1 - tap * .03);
        const tf = (x, y) => { const px = (x - mx) * sx, py = (y - my) * sy, c = Math.cos(lean), s = Math.sin(lean); return [mx + px * c - py * s, my + px * s + py * c]; };
        ctx.save();
        if (arrive < 1) { ctx.beginPath(); ctx.rect(mx - 160, MY + 30 - 180 * arrive, 320, 180 * arrive + 10); ctx.clip(); }
        ctx.globalAlpha = 1 - sm(leave, .55, 1);
        ctx.translate(mx, my); ctx.rotate(lean); ctx.scale(sx, sy); ctx.translate(-mx, -my);
        const o0 = drawMage(who.spr, mx, my + 2, dir, t + delay * 2, Math.max(cast, main ? tap : 0), k);
        ctx.restore();
        if (arrive < 1) { const y = MY + 30 - 180 * arrive; glow(mx, y, 60, '#e8fcff', .9 * Math.sin(arrive * Math.PI)); stroke(oval(mx, y, 48, 8), A('#f0fdff', Math.sin(arrive * Math.PI)), 2); }
        const orb = tf(o0[0], o0[1]);
        if (cast > 0) beam(orb[0], orb[1], ...(art.aim ? art.aim(e) : [art.eye ? art.eye[0] : art.hit[0], art.eye && e > 40.6 ? art.eye[1] : art.hit[1]]), e > 40.6 && kind === 'tome' ? '#bff4ff' : '#ffd98c', cast, 60);
        // the staff strikes the floor: a rune ring rolls out from his feet
        const ring = e - WIN - 1.25;
        if (main && ring > 0 && ring < 1.4) { const f = 1 - ring / 1.4, r = 40 + ring * 260; glow(mx, MY + 4, 120 * f + 30, '#bff4ff', .8 * f); stroke(oval(mx, MY + 4, r, r * .22), A('#e8fcff', .8 * f), 3 * f + .5); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + ring; rune(mx + Math.cos(a) * r, MY + 4 + Math.sin(a) * r * .22, k + 3, 10, A('#e8fcff', f)); } }
        if (leave > 0) glow(mx, my - 70, 75 * leave + 25, '#e8fcff', Math.sin(leave * Math.PI));
      }
      ctx.restore();
    }
    function beam(x0, y0, x1, y1, col, a, lift) {
      const m = [(x0 + x1) / 2, Math.min(y0, y1) - lift];
      curve([x0, y0], m, [x1, y1], A(col, .18 * a), 14); curve([x0, y0], m, [x1, y1], A(col, .45 * a), 5); curve([x0, y0], m, [x1, y1], A('#fffaf0', .9 * a), 1.5);
      add(() => { glow(x0, y0, 30, col, a); glow(x1, y1, 30, col, a * .45); });
    }
    // behind the holders: attacks and the casters' answer
    function mid(ctx, hs, e, t) {
      if (ST.has('emid')) return;
      use(ctx); list = hs;
      const target = toScreen(art.hit[0], art.hit[1]);
      const cast = sm(e, 28, 29) * (1 - sm(e, 38, 40));
      hs.forEach((h, i) => {
        const cx = (h.x0 + h.x1) / 2;
        if (cast > 0) beam(cx, h.top - 30, target[0], target[1], '#ffd98c', cast, 70 + (i % 4) * 18);
        const at = hitAt(i);
        if (e <= at - .8 || e >= at + .05) return;
        const u = cl((e - at + .8) / .8), from = kind === 'ink' ? toScreen(...art.hand(cx > target[0])) : toScreen(...art.eye), to = [cx, h.top - 14];
        const p = (v) => [lerp(from[0], to[0], v), lerp(from[1], to[1], v) - Math.sin(v * Math.PI) * 110 * view.s];
        for (let k = 12; k >= 0; k--) {
          const v = u - k * .028; if (v < 0) continue; const q = p(v), r = 15 * (1 - k / 15);
          if (kind === 'ink') { glow(q[0], q[1], r * 2.6, '#7c2cc8', .45 * (1 - k / 13)); ell(q[0], q[1], r, r * .9, '#160a3c'); }
          else add(() => glow(q[0], q[1], r * 2.8, k < 3 ? '#ffd0e8' : '#ff3c9c', .8 * (1 - k / 13)));
        }
        const q = p(u); add(() => spark(q[0], q[1], 3.4, art.tint, 1));
      });
    }
    // in front: damage, wards and mending. Anything that would cover an icon is left out.
    function front(ctx, hs, e, t, icons) {
      use(ctx); for (const c of casters) casterLayer(ctx, e, t, c); use(ctx);
      if (ST.has('efront')) return;
      const open = (x, y, r) => !icons.some((i) => Math.abs(i.cx - x) < 36 + r && y > i.cy - 28 - r && y < i.cy + 50 + r);
      const alarm = sm(e, 2, 4) * (1 - sm(e, 14, 16)), ward = sm(e, 27, 29) * (1 - sm(e, 39, 42));
      hs.forEach((h, i) => {
        const cx = (h.x0 + h.x1) / 2, w = h.x1 - h.x0, top = h.top;
        if (alarm > 0) { const y = top - 34 - Math.abs(Math.sin(t * 5 + i)) * 5; if (open(cx, y, 12)) { add(() => glow(cx, y, 30, '#ff3c5c', alarm * (.6 + .4 * Math.sin(t * 9 + i)))); rune(cx, y, 4, 20, A('#ffe0e8', alarm)); } }
        const d = dmgOf(i, e), burn = d * (1 - sm(e, FIX[i % 4], FIX[i % 4] + 1.5));
        const spots = w > 150 ? [h.x0 + 24, cx + 14, h.x1 - 22] : [cx - 12, cx + 20];
        if (d > .02) spots.forEach((x, n) => {
          const y = top - 6 - (n % 2) * 6, r = 15 + rnd(i, n) * 9;
          if (!open(x, y, r)) return;
          if (kind === 'ink') {
            ctx.globalAlpha = d;
            fill(blob(Array.from({ length: 14 }, (_, k) => { const a = k / 14 * TAU, j = k % 2 ? 1.15 + rnd(k, n + i) * .5 : .6; return [x + Math.cos(a) * r * j, y + Math.sin(a) * r * .55 * j]; })), '#160a3c');
            const len = 8 + sm(e, hitAt(i), hitAt(i) + 6) * 14;
            if (open(x, y + len, 3)) { curve([x - 4, y], [x - 5, y + len * .5], [x - 4, y + len], '#160a3c', 4); ell(x - 4, y + len, 3.4, 4.4, '#160a3c'); }
            ell(x - r * .3, y - r * .18, r * .32, r * .12, A('#c8b4ff', .75));
            ctx.globalAlpha = 1; add(() => glow(x, y, r * 2, '#8c2cd0', .4 * burn));
          } else {
            glow(x, y + 4, r * 1.5, '#12041c', .7 * d);
            if (burn > .05) {
              add(() => glow(x, y - 8, r * 2.4, '#c83cc8', .7 * burn));
              for (const [k, col] of [[1, '#8c3ce0'], [.64, '#ff6cc0'], [.32, '#ffe8fa']]) { const s = r * k * burn, sw = Math.sin(t * 7 + n * 2 + i) * 5 * k; fill((c) => { c.moveTo(x - s * .6, y); c.quadraticCurveTo(x - s * .7, y - s, x + sw, y - s * 2.3); c.quadraticCurveTo(x + s * .7, y - s, x + s * .6, y); c.quadraticCurveTo(x, y + s * .4, x - s * .6, y); c.closePath(); }, col); }
            }
          }
          for (let k = 0; k < 3; k++) { const u = (t * .3 + k / 3 + n * .2) % 1, sx = x + Math.sin(u * 8 + k) * 9, sy = y - 24 - u * 70; if (open(sx, sy, 18)) glow(sx, sy, 12 + u * 18, '#2c1448', .5 * (1 - u) * burn); }
          const mend = sm(e, FIX[i % 4], FIX[i % 4] + 1) * d;
          if (mend > 0) add(() => { for (let k = 0; k < 6; k++) { const a = t * 3 + k * 1.05 + n; spark(x + Math.cos(a) * r * 1.4, y - 6 + Math.sin(a) * r * .5, 2, '#ffd98c', mend); } });
        });
        const hit = (e - hitAt(i)) / 1.1;
        if (hit > 0 && hit < 1) {
          const y = top - 14;
          if (open(cx, y, 4)) add(() => glow(cx, y, 80 * (1 - hit) + 20, art.tint, 1 - hit));
          for (let k = 0; k < 12; k++) { const a = Math.PI * (1 + k / 11), dd = hit * (60 + rnd(k, i) * 80), x = cx + Math.cos(a) * dd, py = y + Math.sin(a) * dd * .7 + hit * hit * 46; if (!open(x, py, 8)) continue; if (kind === 'ink') ell(x, py, 6 * (1 - hit) + 1, 8 * (1 - hit) + 1, '#160a3c'); else put(art.page, x, py, hit * 6 + k, .7, 1 - hit); }
        }
        if (ward > 0) {
          const rx = w / 2 + 46, base = top + 26, pts = Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (1.06 + k * .088); return [cx + Math.cos(a) * rx, base + Math.sin(a) * 58]; });
          if (pts.every(([x, y]) => open(x, y, 6))) {
            const arc = (c) => c.ellipse(cx, base, rx, 58, 0, Math.PI * 1.06, Math.PI * 1.94);
            stroke(arc, A('#7ee6ff', .15 * ward), 18); stroke(arc, A('#bff4ff', .3 * ward), 7); stroke(arc, A('#f0fdff', .85 * ward), 1.6);
            for (let k = 1; k < 10; k += 2) rune(pts[k][0], pts[k][1], k + i * 7, 11, A('#e8fcff', .9 * ward));
          }
        }
      });
    }
    // paint queued images within ~6 ms a frame; the event's clock waits until all are ready
    const prep = () => { const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 6) jobs.shift()(); return !jobs.length; };
    // how dark the hall should be: the world draws its backdrop darker itself (a full-screen dark layer over it was the
    // single biggest GPU cost of the events: 27-42 fps -> 60 on the real desktop without it)
    const dimOf = (e) => (ST.has('edim') ? 0 : art.dimOf(e));   // 0..1: how far to cross-fade to the darkened backdrop
    return { kind, back, mid, front, prep, dimOf, gone, get ready() { return !jobs.length; }, free() { art.free(); for (const s of [mageS, ...helpS]) s.cv.width = s.cv.height = 0; } };
  }

  // review/preview only: the archmage alone
  const previewMage = (ctx, x, y, s, t = 2) => { const back = g(); use(ctx); const sp = window.LibraryCast.mage(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); drawMage(sp, 0, 0, 1, t, .6); ctx.restore(); use(back); };
  return { LEN, kinds: ['tome', 'ink'], make, dmgOf, previewMage };
})();

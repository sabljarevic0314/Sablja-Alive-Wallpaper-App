// Wizard's Library small/medium holders 80-86 (approved 2026-12-10): richly detailed metal-and-jewel objects - gold rims
// with highlights, claw-set jewels, enamel, pierced brass, glass. All are still pieces: the picture is painted once into
// the cached hold layer; accent() only adds a glow, a sparkle or a few candle flames per frame. Placement: FIT/REACH in modes/library.js.
(function () {
  const L = LibraryHolders, K = L.kit.K, P = L.kit.P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe } = K;
  const { W, Ht, rune } = P;
  const g = () => K.ctx();
  const mid = (h) => (h.top + h.bot) / 2;
  const add = (d) => L.list.push(Object.assign({ where: 'float', still: true, small: true, base() {} }, d));
  const line = (a, b, col, w) => stroke((c) => { c.moveTo(...a); c.lineTo(...b); }, col, w);
  const inBox = (h, x, y, pad = 6) => x > h.x0 - pad && x < h.x1 + pad && y > h.top - pad && y < h.bot + pad;
  // a cut jewel in a gold claw setting
  const jewel = (x, y, r, col) => {
    gold(oval(x, y, r + 3.4, r + 3.4), [x - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8]);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; ell(x + Math.cos(a) * (r + 2.6), y + Math.sin(a) * (r + 2.6), 1.8, 1.8, '#ffe9b4'); }
    fill(oval(x, y, r, r), rad(x - r * .3, y - r * .35, r * .1, r * 1.1, [[0, mix(col, '#ffffff', .7)], [.35, col], [1, deep(col, .55)]]));
    fill(poly([[x - r * .55, y - r * .1], [x, y - r * .62], [x + r * .2, y - r * .1]]), A('#ffffff', .35));
    ell(x - r * .35, y - r * .4, r * .22, r * .16, A('#ffffff', .9));
  };
  const goldLine = (path, w) => { stroke(path, '#6c4a2c', w + 2); stroke(path, '#d3a950', w); stroke(path, A('#ffe9b4', .7), Math.max(.8, w * .3)); };

  // ======================= 80 brass astrolabe =======================
  add({ n: 80, name: 'Brass Astrolabe', shapes: [[1, 1], [2, 1], [2, 2]], extra: [100, 100, 140, 96],
    life(h) {
      const Rr = Math.hypot(W(h), Ht(h)) / 2 + 46, cx = h.x, cy = mid(h) + 4, Pr = Rr - 38, ty = cy - Rr;
      glow(cx, cy, Rr * 1.55, '#ffc070', .16); glow(cx, cy, Rr * 1.15, '#7c9cff', .2);
      // the throne and the hanging ring at the top
      lathe(cx, [[3, ty - 72], [4, ty - 50]], '#d3a950');
      stroke(oval(cx, ty - 74, 11, 11), '#6c4a2c', 6); stroke(oval(cx, ty - 74, 11, 11), '#d3a950', 4); stroke((c) => c.ellipse(cx, ty - 74, 11, 11, 0, 3.6, 5.4), A('#ffe9b4', .8), 1.4);
      const throne = blob([[cx - 52, ty + 18], [cx - 48, ty - 4], [cx - 30, ty - 16], [cx - 18, ty - 34], [cx - 6, ty - 50], [cx, ty - 54], [cx + 6, ty - 50], [cx + 18, ty - 34], [cx + 30, ty - 16], [cx + 48, ty - 4], [cx + 52, ty + 18]]);
      gold(throne, [cx - 52, ty - 54, 104, 72]); stroke(throne, A('#5c3c24', .7), 1.6);
      for (const d of [-1, 1]) { fill(oval(cx + d * 24, ty - 6, 6, 7), '#1a1440'); stroke(oval(cx + d * 24, ty - 6, 6, 7), A('#ffe9b4', .5), 1); bez([cx + d * 8, ty - 40], [cx + d * 30, ty - 36], [cx + d * 44, ty - 18], [cx + d * 38, ty - 4], A('#ffe9b4', .55), 1.6); fill(oval(cx + d * 40, ty + 4, 3.4, 3.4), '#6c4a2c'); }
      jewel(cx, ty - 26, 7, '#d8306c');
      // the mater: gold rim with a degree scale, an enamel ring of zodiac signs, then the engraved plate
      const rimBox = [cx - Rr, cy - Rr, Rr * 2, Rr * 2];
      gold(oval(cx, cy, Rr, Rr), rimBox);
      for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, len = i % 10 === 0 ? 11 : i % 5 === 0 ? 7 : 4; line([cx + Math.cos(a) * (Rr - 3), cy + Math.sin(a) * (Rr - 3)], [cx + Math.cos(a) * (Rr - 3 - len), cy + Math.sin(a) * (Rr - 3 - len)], A('#4c2c18', i % 10 ? .55 : .85), i % 10 ? 1 : 1.7); }
      stroke(oval(cx, cy, Rr - .8, Rr - .8), A('#fff0c0', .75), 1.6); stroke(oval(cx, cy, Rr - 19, Rr - 19), '#5c3c20', 2.4);
      fill(oval(cx, cy, Rr - 20, Rr - 20), lin(cx - Rr, cy - Rr, cx + Rr, cy + Rr, [[0, '#2c3c8c'], [1, '#141a4c']]));
      for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * TAU - Math.PI / 2; rune(cx + Math.cos(a) * (Rr - 29), cy + Math.sin(a) * (Rr - 29), i * 7 + 3, 11, '#f0cc78'); const b = i / 24 * TAU - Math.PI / 2; ell(cx + Math.cos(b) * (Rr - 29), cy + Math.sin(b) * (Rr - 29), 1.3, 1.3, A('#f0cc78', .8)); }
      gold(oval(cx, cy, Pr + 3, Pr + 3), rimBox); stroke(oval(cx, cy, Pr + 2, Pr + 2), A('#fff0c0', .6), 1);
      const plate = oval(cx, cy, Pr, Pr);
      fill(plate, rad(cx - Pr * .3, cy - Pr * .35, Pr * .1, Pr * 1.1, [[0, '#34488c'], [.6, '#1e2860'], [1, '#121640']]));
      clipped(plate, () => {
        for (let k = 0; k < 7; k++) stroke(oval(cx, cy + Pr * (.12 + k * .09), Pr * (.92 - k * .12), Pr * (.92 - k * .12)), A('#e8c870', .2), 1);
        for (const k of [.42, .68]) stroke(oval(cx, cy, Pr * k, Pr * k), A('#e8c870', .3), 1.2);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([cx, cy], [cx + Math.cos(a) * Pr, cy + Math.sin(a) * Pr], A('#e8c870', .1), 1); }
        for (let i = 0; i < 46; i++) ell(cx + R(-Pr, Pr), cy + R(-Pr, Pr), R(.5, 1.4), R(.5, 1.4), A('#ffffff', R(.25, .8)));
        fill(plate, rad(cx, cy, Pr * .7, Pr, [[0, A('#000010', 0)], [1, A('#000010', .35)]]));
      });
      // the rete: gold filigree over the plate - outer ring, offset ecliptic ring with its own scale, star pointers
      goldLine(oval(cx, cy, Pr * .95, Pr * .95), 3);
      const ey = cy - Pr * .3, er = Pr * .6;
      goldLine(oval(cx, ey, er, er), 2.6);
      for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; line([cx + Math.cos(a) * er, ey + Math.sin(a) * er], [cx + Math.cos(a) * (er - (i % 3 ? 3 : 6)), ey + Math.sin(a) * (er - (i % 3 ? 3 : 6))], A('#f0cc78', .8), 1); }
      // short gold spokes tie the ecliptic to the outer ring, kept off the icons
      for (const a of [-2.6, -.55, .5, 2.65]) { const p0 = [cx + Math.cos(a) * Pr * .95, cy + Math.sin(a) * Pr * .95], dx = p0[0] - cx, dy = p0[1] - ey, k = er / Math.hypot(dx, dy), p1 = [cx + dx * k, ey + dy * k]; if (!inBox(h, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0)) goldLine((c) => { c.moveTo(...p0); c.lineTo(...p1); }, 2); }
      for (const a of [-2.2, -1.2, -.35, .9, 2.15, 2.9, 3.7]) {
        const bx = cx + Math.cos(a) * Pr * .95, by = cy + Math.sin(a) * Pr * .95, tx = cx + Math.cos(a + .14) * Pr * .74, ty2 = cy + Math.sin(a + .14) * Pr * .74;
        if (inBox(h, tx, ty2, 4)) continue;
        const nx = -Math.sin(a) * 5, ny = Math.cos(a) * 5;
        fill(blob([[bx - nx, by - ny], [bx + nx, by + ny], [(bx + tx) / 2 + nx * .3, (by + ty2) / 2 + ny * .3], [tx, ty2]]), lin(bx, by, tx, ty2, [[0, '#ffe9b4'], [.5, '#d3a950'], [1, '#8a5f34']]));
        ell(tx, ty2, 2.4, 2.4, ['#ff8cb0', '#8ce8ff', '#ffe08c'][Math.floor(R(3))]); ell(tx - .6, ty2 - .8, .8, .8, '#ffffff');
      }
      // jewels on the rim, and a bevel catch-light
      h.gems = [];
      for (const [a, col] of [[-.6, '#30a8d8'], [.85, '#38b880'], [2.3, '#f0ac40'], [3.75, '#9c60d0']]) { const x = cx + Math.cos(a) * (Rr - 10), y = cy + Math.sin(a) * (Rr - 10); jewel(x, y, 5.4, col); h.gems.push([x - 2, y - 2]); }
      curve([cx - Rr * .86, cy - Rr * .3], [cx - Rr * .74, cy - Rr * .74], [cx - Rr * .28, cy - Rr * .92], A('#fff8e0', .55), 2.2);
      h.g = [cx, cy, Rr];
    },
    accent(h, t) { if (!h.g) return; const [cx, cy, Rr] = h.g, a = t * .35; glow(cx + Math.cos(a) * (Rr - 9), cy + Math.sin(a) * (Rr - 9), 24, '#fff0c0', .3); const i = Math.floor(t * .5) % 4, k = Math.sin((t * .5 % 1) * Math.PI); const [x, y] = h.gems[i]; spark(x, y, 1.2, '#ffffff', k); },
  });

  // ======================= 81 moroccan lantern =======================
  // pierced brass, coloured glass panes lit by a flame inside, star-shaped light cast on the wall around it
  add({ n: 81, name: 'Moroccan Lantern', shapes: [[1, 1], [1, 2], [2, 2]], extra: [80, 80, 150, 140],
    life(h) {
      const m = h.x, hw = W(h) / 2 + 26, yt = h.top - 24, yb = h.bot + 12, cyv = (yt + yb) / 2;
      // light thrown through the piercings onto the hall around it
      for (let i = 0; i < 34; i++) { const a = R(TAU), d = R(hw * 1.35, hw * 2.1 + 40), x = m + Math.cos(a) * d, y = cyv + Math.sin(a) * d * .8; if (R() < .3) { fill(poly([0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const b = k / 8 * TAU, r = k % 2 ? 1.6 : 4; return [x + Math.cos(b) * r, y + Math.sin(b) * r]; })), A('#ffcf80', .35)); } else ell(x, y, R(1.4, 3), R(1.4, 3), A('#ffc070', R(.18, .4))); }
      glow(m, cyv, hw * 2.2, '#ff9c48', .3);
      const body = (c) => { c.moveTo(m - hw * .84, yt); c.quadraticCurveTo(m - hw * 1.1, cyv, m - hw * .84, yb); c.lineTo(m + hw * .84, yb); c.quadraticCurveTo(m + hw * 1.1, cyv, m + hw * .84, yt); c.closePath(); };
      // glass: three panes of coloured glass round a bright core
      fill(body, rad(m, cyv, 6, hw * 1.2, [[0, '#ffe7b0'], [.45, '#f0a04c'], [1, '#a8402c']]));
      const xs = [-1, -.52, .52, 1].map((u) => m + u * hw * .9), panes = ['#2c9c9c', '#d8486c', '#7c4cc8'];
      clipped(body, () => {
        for (let i = 0; i < 3; i++) { const a = xs[i], b = xs[i + 1]; fill(rr(a - 4, yt, b - a + 8, yb - yt, 0), A(panes[i], i === 1 ? .28 : .5)); }
        fill(rr(m - hw * 1.2, yt, hw * 2.4, yb - yt, 0), rad(m, cyv, hw * .3, hw * 1.15, [[0, A('#ffffff', 0)], [1, A('#3c0c24', .45)]]));
        // pointed arches at the head of each pane, in pierced brass
        for (let i = 0; i < 3; i++) { const a = xs[i], b = xs[i + 1], mm = (a + b) / 2; fill((c) => { c.moveTo(a - 4, yt - 2); c.lineTo(b + 4, yt - 2); c.lineTo(b + 4, yt + 26); c.quadraticCurveTo(b, yt + 8, mm, yt + 4); c.quadraticCurveTo(a, yt + 8, a - 4, yt + 26); c.closePath(); }, lin(0, yt, 0, yt + 26, [[0, '#8a5f34'], [1, '#b8863c']])); for (const dx of [-.25, 0, .25]) ell(mm + dx * (b - a), yt + 10, 1.8, 2.6, '#ffe7b0'); }
      });
      // frame bars curving with the body
      for (const u of [-.52, .52]) { const x = m + u * hw * .9, bulge = u * hw * .12; goldLine((c) => { c.moveTo(x, yt); c.quadraticCurveTo(x + bulge, cyv, x, yb); }, 3); }
      goldLine(body, 3.4);
      // pierced bands: dark brass, light shining out of star and drop holes
      const band = (y0, y1, x0, x1) => {
        fill(rr(x0, y0, x1 - x0, y1 - y0, 3), lin(0, y0, 0, y1, [[0, '#d3a950'], [.5, '#8a5f34'], [1, '#5c3c24']]));
        for (let x = x0 + 7, k = 0; x < x1 - 4; x += 9, k++) { const yy = (y0 + y1) / 2; if (k % 2) ell(x, yy, 1.8, 2.8, '#ffe7b0'); else fill(poly([[x, yy - 3.4], [x + 1.2, yy - 1], [x + 3.4, yy], [x + 1.2, yy + 1], [x, yy + 3.4], [x - 1.2, yy + 1], [x - 3.4, yy], [x - 1.2, yy - 1]]), '#fff0c8'); }
        line([x0 + 2, y0 + 1], [x1 - 2, y0 + 1], A('#ffe9b4', .7), 1.2);
      };
      band(yt - 16, yt, m - hw * .94, m + hw * .94);
      band(yb, yb + 14, m - hw * .9, m + hw * .9);
      // dome: an onion of pierced brass, rows of tiny lit holes, finial and crescent
      const dh = 58 + hw * .1, dy = yt - 16, dome = (c) => { c.moveTo(m - hw * .9, dy); c.bezierCurveTo(m - hw * .95, dy - dh * .5, m - hw * .2, dy - dh * .62, m - 5, dy - dh); c.lineTo(m + 5, dy - dh); c.bezierCurveTo(m + hw * .2, dy - dh * .62, m + hw * .95, dy - dh * .5, m + hw * .9, dy); c.closePath(); };
      fill(dome, lin(m - hw, 0, m + hw, 0, [[0, '#8a5f34'], [.28, '#f0cc78'], [.55, '#b8863c'], [1, '#4c2c1c']]));
      clipped(dome, () => {
        for (let r = 0; r < 6; r++) { const y = dy - 8 - r * dh * .14, ww = hw * (.86 - r * .13); for (let x = -ww; x <= ww; x += 9) ell(m + x + (r % 2) * 4.5, y, 1.3, 1.8, A('#ffe7b0', .9)); }
        for (const d of [-1, 1]) curve([m + d * hw * .2, dy - 2], [m + d * hw * .35, dy - dh * .5], [m + d * 3, dy - dh + 2], A('#ffe9b4', .45), 1.4);
      });
      stroke(dome, A('#4c2c1c', .6), 1.4);
      lathe(m, [[3, dy - dh - 28], [6, dy - dh - 20], [3.5, dy - dh - 12], [7, dy - dh - 4], [5, dy - dh + 2]], '#d3a950');
      fill((c) => { c.arc(m, dy - dh - 38, 7, .5, TAU - .5); c.arc(m + 3.5, dy - dh - 38, 5.4, TAU - .7, .7, true); c.closePath(); }, '#f0cc78');
      // base: a tapered bowl, a drop finial and a red silk tassel
      const bowl = (c) => { c.moveTo(m - hw * .9, yb + 14); c.quadraticCurveTo(m - hw * .6, yb + 44, m - 10, yb + 50); c.lineTo(m + 10, yb + 50); c.quadraticCurveTo(m + hw * .6, yb + 44, m + hw * .9, yb + 14); c.closePath(); };
      fill(bowl, lin(m - hw, 0, m + hw, 0, [[0, '#6c4228'], [.3, '#e0b45c'], [.6, '#a8763c'], [1, '#4c2c1c']]));
      clipped(bowl, () => { for (let x = -hw; x < hw; x += 12) curve([m + x, yb + 14], [m + x * .8, yb + 32], [m + x * .3, yb + 50], A('#4c2c1c', .4), 1); });
      lathe(m, [[8, yb + 50], [5, yb + 58], [7, yb + 64], [2, yb + 72]], '#d3a950');
      fill(blob([[m - 3, yb + 72], [m + 3, yb + 72], [m + 7, yb + 104], [m, yb + 110], [m - 7, yb + 104]]), lin(m - 7, 0, m + 7, 0, [[0, '#e8506c'], [1, '#7c1c34']]));
      for (let k = -5; k <= 5; k += 2.5) curve([m + k * .4, yb + 80], [m + k * .8, yb + 94], [m + k * 1.2, yb + 108], A('#ffb0c0', .45), .8);
      gold(rr(m - 5, yb + 74, 10, 5, 2), [m - 5, yb + 74, 10, 5]);
      h.core = [m, cyv];
    },
    accent(h, t) { if (h.core) glow(h.core[0], h.core[1], 60, '#ffcf80', .1 + .07 * Math.sin(t * 7.3) + .05 * Math.sin(t * 3.1)); },
  });

  // ======================= 82 treasure chest =======================
  // an iron-bound chest standing open: the icons rest against its tufted velvet lid; gold spills round its feet
  add({ n: 82, name: 'Treasure Chest', where: 'floor', shapes: [[1, 1], [2, 1], [3, 1]], extra: [110, 110, 80, 112],
    life(h) {
      const m = h.x, x0 = h.x0 - 30, x1 = h.x1 + 30, rim = h.bot + 6, lt = h.top - 34, bb = h.bot + 92;
      shade(m, bb + 12, (x1 - x0) * .62, 12, .6);
      // the open lid, inside face towards us
      const lid = (o) => (c) => { c.moveTo(x0 + 4 + o, rim); c.lineTo(x0 + o, lt + 34 + o * .5); c.quadraticCurveTo(m, lt - 30 + o * 1.4, x1 - o, lt + 34 + o * .5); c.lineTo(x1 - 4 - o, rim); c.closePath(); };
      wood(lid(0), [x0, lt - 30, x1 - x0, rim - lt + 30], '#6c3c34');
      fill(lid(12), lin(0, lt, 0, rim, [[0, '#a8244c'], [.5, '#8c1c3c'], [1, '#4c0c24']]));
      clipped(lid(12), () => {
        const s = 22; for (let y = lt - 20, r = 0; y < rim; y += s * .75, r++) for (let x = x0 + (r % 2) * s / 2; x < x1; x += s) {
          fill(oval(x, y, s * .5, s * .38), rad(x - 3, y - 3, 1, s * .55, [[0, A('#ff6c8c', .35)], [1, A('#2c0418', .35)]]));
          ell(x, y, 2, 2, '#e8b860'); ell(x - .5, y - .6, .8, .8, '#fff0c0');
        }
        fill(lid(12), rad(m, rim, 10, (x1 - x0) * .7, [[0, A('#ffb070', .22)], [1, A('#ffb070', 0)]]));
      });
      goldLine(lid(12), 2);
      for (let i = 1; i < 12; i++) { const u = i / 12, v = 1 - u, x = v * v * (x0 + 6) + 2 * v * u * m + u * u * (x1 - 6), y = v * v * (lt + 40) + 2 * v * u * (lt - 22) + u * u * (lt + 40); ell(x, y, 2.2, 2.2, '#d3a950'); ell(x - .6, y - .6, .9, .9, '#fff0c0'); }
      // treasure heaped just over the front rim (kept below the labels)
      for (let i = 0; i < 26; i++) { const x = R(x0 + 10, x1 - 10), y = rim - R(0, 7); gold(oval(x, y, 7, 3), [x - 7, y - 3, 14, 6]); stroke(oval(x, y, 7, 3), A('#6c4a2c', .5), .8); }
      // the box front: planks, gold corner brackets, iron straps, a lock plate
      const front = rr(x0, rim, x1 - x0, bb - rim, 4);
      wood(front, [x0, rim, x1 - x0, bb - rim], '#7c4434');
      clipped(front, () => { for (let y = rim + 22; y < bb; y += 22) line([x0, y], [x1, y], A('#2c1018', .6), 1.6); fill(front, lin(0, rim, 0, bb, [[0, A('#ffd8a0', .14)], [1, A('#140818', .4)]])); });
      gold(rr(x0 - 4, rim - 6, x1 - x0 + 8, 10, 3), [x0 - 4, rim - 6, x1 - x0 + 8, 10]); line([x0, rim - 5], [x1, rim - 5], A('#fff0c0', .7), 1.2);
      for (const u of [.18, .82]) { const x = x0 + (x1 - x0) * u; fill(rr(x - 6, rim + 4, 12, bb - rim - 4, 2), lin(x - 6, 0, x + 6, 0, [[0, '#5c5c6c'], [.4, '#b8b8c8'], [1, '#3c3c4c']])); for (let y = rim + 12; y < bb - 4; y += 14) { ell(x, y, 2, 2, '#2c2c3c'); ell(x - .5, y - .5, .9, .9, '#e8e8f8'); } }
      for (const [cx2, d] of [[x0, 1], [x1, -1]]) { fill(poly([[cx2, rim + 4], [cx2 + d * 22, rim + 4], [cx2 + d * 22, rim + 10], [cx2 + d * 7, rim + 12], [cx2 + d * 6, bb - 4], [cx2, bb - 4]]), lin(cx2, rim, cx2 + d * 22, bb, [[0, '#ffe9b4'], [.4, '#d3a950'], [1, '#7c5434']])); ell(cx2 + d * 15, rim + 7, 1.6, 1.6, '#5c3c20'); ell(cx2 + d * 3.5, (rim + bb) / 2, 1.6, 1.6, '#5c3c20'); }
      const ly = rim + 18;
      gold(blob([[m - 15, ly], [m + 15, ly], [m + 16, ly + 22], [m, ly + 36], [m - 16, ly + 22]]), [m - 16, ly, 32, 36]);
      fill(oval(m, ly + 14, 3.4, 3.4), '#1a0a14'); fill(poly([[m - 2, ly + 15], [m + 2, ly + 15], [m + 3, ly + 25], [m - 3, ly + 25]]), '#1a0a14');
      jewel(m, ly + 4, 3.6, '#30a8d8');
      // lion-paw feet
      for (const x of [x0 + 12, x1 - 12]) { soft(blob([[x - 12, bb - 2], [x + 12, bb - 2], [x + 14, bb + 8], [x + 8, bb + 13], [x - 8, bb + 13], [x - 14, bb + 8]]), [x - 14, bb - 2, 28, 15], '#c8964c'); for (const dx of [-6, 0, 6]) curve([x + dx, bb + 6], [x + dx, bb + 10], [x + dx + 1, bb + 13], A('#5c3c20', .7), 1); }
      // what spilled out: a coin heap each side, a pearl string over the edge, a goblet and a jewelled dagger
      const heap = (cx2, w) => { for (let k = 0; k < 34; k++) { const u = R(-1, 1), x = cx2 + u * w, y = bb + 12 - (1 - u * u) * 22 * R(.3, 1); gold(oval(x, y, 6.5, 2.8), [x - 7, y - 3, 14, 6]); stroke(oval(x, y, 6.5, 2.8), A('#6c4a2c', .5), .8); } };
      heap(x0 - 34, 30); heap(x1 + 30, 26);
      jewel(x0 - 40, bb - 4, 4.4, '#38b880'); jewel(x1 + 22, bb, 4, '#d8306c');
      for (let i = 0; i <= 16; i++) { const u = i / 16, x = x0 + 26 + u * 46, y = rim - 2 + Math.sin(u * Math.PI) * 30 + u * 6; ell(x, y, 3, 3, '#f4ecf0'); ell(x - .8, y - .9, 1, 1, '#ffffff'); }
      const gx = x1 + 48; lathe(gx, [[11, bb - 34], [9, bb - 26], [3, bb - 16], [2.4, bb - 6], [9, bb + 4]], '#d3a950'); ell(gx, bb - 34, 11, 3, '#8a2c48'); jewel(gx, bb - 24, 2.6, '#d8306c');
      const c = g(); c.save(); c.translate(x0 - 18, bb - 10); c.rotate(-.5); fill(rr(-2, -34, 4, 30, 1), lin(-2, 0, 2, 0, [[0, '#e8e8f8'], [1, '#7c7c8c']])); gold(rr(-9, -5, 18, 4, 2), [-9, -5, 18, 4]); fill(rr(-2.4, -1, 4.8, 12, 2), '#5c2c3c'); jewel(0, 13, 2.4, '#9c60d0'); c.restore();
      h.glint = [[x0 - 30, bb - 2], [x1 + 30, bb - 2], [m + 10, rim - 4], [gx - 4, bb - 30]];
    },
    accent(h, t) { const g2 = h.glint; if (!g2) return; const i = Math.floor(t * .6) % g2.length, k = Math.sin((t * .6 % 1) * Math.PI); spark(g2[i][0], g2[i][1], 1.3, '#fff4d0', k); glow(h.x, h.bot - 4, 70, '#ffb070', .1 + .05 * Math.sin(t * 1.3)); },
  });

  // extra helpers for the second set
  const pearls = (pts, r = 2.4) => pts.forEach(([x, y]) => { ell(x, y, r, r, '#efe6ee'); ell(x + .4, y + .5, r * .7, r * .7, A('#b8a8c8', .5)); ell(x - r * .35, y - r * .35, r * .35, r * .35, '#ffffff'); });
  const along = (f, n) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const candleBody = (x, y, h, w = 3.6) => { lathe(x, [[w, y - h], [w * 1.05, y - h * .4], [w, y]], '#efe0cc', { shine: .6 }); ell(x, y - h, w, w * .32, '#fff4dc'); curve([x - w * .4, y - h], [x - w * .6, y - h * .7], [x - w * .45, y - h * .5], '#fdeed8', w * .45); };
  const { gem, leaf } = P, flame = K.flame;
  const STILL = 31.7;

  // ======================= 83 crystal chandelier =======================
  // hung on a chain from the vault: a gilt crown, small candles above the group, scrolled arms down to a jewelled
  // candle ring under it; glass drip pans, prisms, swags of crystal beads and one great drop
  add({ n: 83, name: 'Crystal Chandelier', shapes: [[2, 1], [3, 1], [3, 2]], extra: [100, 100, 220, 150],
    life(h) {
      const m = h.x, ry = 18, lrx = W(h) / 2 + 64, ly = h.bot + 18, urx = W(h) / 2 + 26, uy = h.top - 22, cy0 = uy - 72;
      glow(m, mid(h), lrx * 1.4, '#ffd8a0', .22);
      // chain up into the vault, fading out
      for (let i = 0; i < 16; i++) { const y = cy0 - 4 - i * 9, a = Math.max(0, 1 - i / 15); if (i % 2) stroke(oval(m, y, 2, 5), A('#d3a950', a), 2.2); else stroke(oval(m, y, 4.4, 5), A('#d3a950', a), 2.2); }
      // canopy bowl and crown of crystal points
      lathe(m, [[6, cy0 - 2], [20, cy0 + 8], [30, cy0 + 20], [26, cy0 + 26], [8, cy0 + 30]], '#d3a950');
      for (let i = -3; i <= 3; i++) { const x = m + i * 9, tip = cy0 + 2 - (3 - Math.abs(i)) * 4; fill(poly([[x - 4, cy0 + 10], [x, tip], [x + 4, cy0 + 10]]), lin(x - 4, 0, x + 4, 0, [[0, '#ffe9b4'], [1, '#8a5f34']])); ell(x, tip - 2, 2, 2, i % 2 ? '#8ce8ff' : '#ff8cb0'); }
      jewel(m, cy0 + 18, 4, '#d8306c');
      for (const [w, y] of [[6, cy0 + 40], [9, cy0 + 50], [5, cy0 + 58], [8, cy0 + 68]]) lathe(m, [[w * .6, y - 8], [w, y - 3], [w * .6, y]], '#d3a950');
      // upper ring and its small candles: back half, candles, front half
      const ring = (rx, y, from, to) => (c) => c.ellipse(m, y, rx, ry * .8, 0, from, to);
      goldLine(ring(urx, uy, Math.PI, TAU), 3);
      for (const u of [-.82, -.42, 0, .42, .82]) { const x = m + u * urx, y = uy - Math.sqrt(1 - u * u) * ry * .8; lathe(x, [[4, y - 3], [8, y], [5, y + 2]], '#d3a950'); candleBody(x, y - 3, 17, 3); flame(x, y - 21, 6.4, STILL, u * 5); }
      goldLine(ring(urx, uy, 0, Math.PI), 3.4);
      for (let i = 1; i < 10; i++) { const a = i / 10 * Math.PI; gem(m + Math.cos(a) * urx, uy + Math.sin(a) * ry * .8 + 13, 4, 11, i % 2 ? '#dff0ff' : '#f4e4ff', Math.PI); }
      // scrolled arms, each ending in a curl at the candle ring, with gold leaves
      for (const d of [-1, 1]) {
        goldLine((c) => { c.moveTo(m + d * 8, cy0 + 66); c.bezierCurveTo(m + d * (urx + 34), uy - 26, m + d * (lrx + 34), mid(h), m + d * (lrx - 4), ly - 14); }, 5);
        goldLine((c) => { c.arc(m + d * (lrx - 12), ly - 14, 8, d > 0 ? 0 : Math.PI, d > 0 ? Math.PI * 1.6 : Math.PI * -.6, d < 0); }, 3);
        for (let k = 1; k < 5; k++) { const t = k / 5, x = m + d * (8 + (lrx + 20) * Math.sin(t * Math.PI * .5)), y = cy0 + 66 + (ly - cy0 - 80) * t; leaf(x + d * 9, y - 4, 1.15, d > 0 ? .5 : 2.6, k % 2 ? '#e8c870' : '#c8963c'); leaf(x - d * 6, y + 6, .9, d > 0 ? 2.3 : .8, '#d3a950'); }
      }
      // lower ring: swags of crystal beads and prisms behind a heavy jewelled band
      goldLine(ring(lrx, ly, Math.PI, TAU), 4);
      for (let i = 0; i < 6; i++) { const a0 = i / 6 * Math.PI, a1 = (i + 1) / 6 * Math.PI, p0 = [m + Math.cos(a0) * lrx, ly + Math.sin(a0) * ry], p1 = [m + Math.cos(a1) * lrx, ly + Math.sin(a1) * ry];
        pearls(along((u) => [p0[0] + (p1[0] - p0[0]) * u, p0[1] + 14 + (p1[1] - p0[1]) * u + Math.sin(u * Math.PI) * 22], 10), 2.1);
        line([p0[0], p0[1] + 12], [p0[0], p0[1] + 20], A('#e8f4ff', .6), 1); gem(p0[0], p0[1] + 20, 7, 26, i % 2 ? '#dff0ff' : '#f0e0ff', Math.PI); }
      const band = (c) => { c.ellipse(m, ly, lrx, ry, 0, 0, Math.PI); c.ellipse(m, ly + 12, lrx, ry, 0, Math.PI, 0, true); c.closePath(); };
      fill(band, lin(0, ly, 0, ly + ry + 12, [[0, '#ffe9b4'], [.35, '#d3a950'], [.7, '#9a6f3c'], [1, '#6c4a38']])); stroke(band, '#6c4a2c', 1.4);
      for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; if (i % 3 === 0) jewel(m + Math.cos(a) * lrx, ly + Math.sin(a) * ry + 6, 2.8, ['#d8306c', '#30a8d8', '#38b880'][(i / 3) % 3]); else ell(m + Math.cos(a) * lrx, ly + Math.sin(a) * ry + 6, 1.8, 1.8, '#fff0c0'); }
      // big candles on glass drip pans with prisms, at the ends and the front
      h.flames = [];
      for (const u of [-1, -.55, .55, 1]) {
        const x = m + u * lrx * (Math.abs(u) === 1 ? 1 : .98), y = ly + (Math.abs(u) === 1 ? 0 : Math.sqrt(1 - u * u) * ry);
        if (inBox(h, x, y - 34, 0)) continue;
        fill(oval(x, y - 4, 12, 4), A('#dff0ff', .55)); stroke(oval(x, y - 4, 12, 4), A('#ffffff', .7), 1);
        for (const dx of [-8, 0, 8]) gem(x + dx, y + 1, 3, 9, '#e8f4ff', Math.PI);
        lathe(x, [[5, y - 10], [8, y - 6], [5, y - 3]], '#d3a950'); candleBody(x, y - 10, 28, 4.2); h.flames.push([x, y - 39, 9]);
      }
      // the great drop under a gilt boss
      lathe(m, [[30, ly + ry + 6], [22, ly + ry + 22], [8, ly + ry + 32]], '#d3a950'); jewel(m, ly + ry + 16, 4, '#d8306c');
      glow(m, ly + ry + 60, 44, '#cfe8ff', .4);
      gem(m, ly + ry + 32, 20, 52, '#e0f0ff', Math.PI);
      h.drop = [m - 4, ly + ry + 54];
    },
    accent(h, t) { (h.flames || []).forEach(([x, y, s], i) => flame(x, y, s, t, i * 1.9)); if (h.drop) spark(h.drop[0], h.drop[1], 1.3, '#ffffff', .4 + .4 * Math.sin(t * 1.2)); },
  });

  // ======================= 85 gilded globe =======================
  // a globe of an imaginary world, tilted on its axis in a gold meridian ring, on a turned wooden stand with claw feet
  add({ n: 85, name: 'Gilded Globe', where: 'floor', shapes: [[1, 1], [2, 2], [3, 3]], extra: [90, 90, 70, 150],
    life(h) {
      const m = h.x, cy = mid(h), Rg = Math.hypot(W(h), Ht(h)) / 2 + 26, fy = h.bot + 140, sphere = oval(m, cy, Rg, Rg), tau = .38;
      const ax = Math.sin(tau), ay = -Math.cos(tau);
      shade(m, fy, Rg * .8, 12, .55);
      glow(m, cy, Rg * 1.4, '#7cb0ff', .18);
      // stand: turned wooden column with gold collars, three carved legs ending in gold claws
      const sb = cy + Rg + 12, foot = fy - 4;
      for (const d of [-1, 0, 1]) { const ex = m + d * (Rg * .45 + 30), ey = d ? foot : foot - 12; bez([m, sb + 36], [m + d * 24, sb + 44], [ex - d * 10, ey - 34], [ex, ey], '#5c3428', d ? 10 : 8); if (d) { bez([m, sb + 36], [m + d * 24, sb + 44], [ex - d * 10, ey - 34], [ex, ey], A('#c89070', .5), 2.4); soft(blob([[ex - 8, ey + 2], [ex - 6, ey - 8], [ex + 6, ey - 8], [ex + 8, ey + 2]]), [ex - 8, ey - 8, 16, 10], '#d3a950'); for (const k of [-4, 0, 4]) curve([ex + k, ey - 2], [ex + k, ey + 1], [ex + k + .5, ey + 3], '#6c4a2c', 1); } }
      lathe(m, [[6, sb - 2], [10, sb + 4], [6, sb + 10], [9, sb + 22], [12, sb + 30], [8, sb + 38]], '#6c3c2c');
      for (const y of [sb + 4, sb + 30]) gold(rr(m - 11, y - 2, 22, 4, 2), [m - 11, y - 2, 22, 4]);
      // the sea
      fill(sphere, rad(m - Rg * .35, cy - Rg * .35, Rg * .1, Rg * 1.1, [[0, '#3c7c9c'], [.55, '#1c4c74'], [1, '#0c2244']]));
      clipped(sphere, () => {
        const c = g();
        // graticule tilted with the axis
        for (let k = -3; k <= 3; k++) { const lat = k * .42, d = Rg * Math.sin(lat), rx = Rg * Math.cos(lat); stroke(oval(m + ax * d, cy + ay * d, rx, rx * .16, tau), A('#e8c870', k ? .2 : .4), k ? 1 : 1.6); }
        for (let k = 0; k < 6; k++) stroke(oval(m, cy, Rg * Math.abs(Math.cos(k / 6 * Math.PI)), Rg, tau), A('#e8c870', .16), 1);
        // three continents with coasts, ranges, forests and a river; a scatter of islands
        const land = (x, y, s, seedRot) => {
          const pts = []; for (let k = 0; k < 18; k++) { const b = k / 18 * TAU + seedRot, r = s * (.84 + .12 * Math.sin(k * 1.7 + seedRot * 3) + .06 * Math.sin(k * 4.1 + seedRot) + R(-.03, .03)); pts.push([x + Math.cos(b) * r * 1.3, y + Math.sin(b) * r * .78]); }
          const p = blob(pts);
          stroke(p, A('#9cd8d0', .25), 9); stroke(p, A('#9cd8d0', .35), 4);
          fill(p, lin(x - s, y - s, x + s, y + s, [[0, '#a8946c'], [.6, '#8c7854'], [1, '#6c5c44']]));
          clipped(p, () => {
            for (let k = 0; k < 5; k++) { const px = x + R(-s, s) * .8, py = y + R(-s, s) * .5; fill(poly([[px - 6, py + 3], [px - 1, py - 5], [px + 4, py + 3]]), A('#e8dcc0', .5)); fill(poly([[px - 1, py - 5], [px + 4, py + 3], [px + 1, py + 3]]), A('#4c3c2c', .45)); }
            for (let k = 0; k < 12; k++) ell(x + R(-s, s) * .8, y + R(-s, s) * .5, 2.4, 2.4, A('#4c6c3c', .6));
            bez([x - s * .8, y + s * .1], [x - s * .3, y - s * .25], [x, y + s * .3], [x + s * .5, y], A('#7cc0d8', .6), 1.4);
          });
          stroke(p, A('#f0cc78', .8), 1.3);
        };
        land(m - Rg * .38, cy - Rg * .22, Rg * .3, .3); land(m + Rg * .42, cy + Rg * .12, Rg * .26, 1.7); land(m - Rg * .12, cy + Rg * .55, Rg * .18, 2.9);
        for (let k = 0; k < 7; k++) { const x = m + R(-Rg, Rg) * .8, y = cy + R(-Rg, Rg) * .8; ell(x, y, R(2, 5), R(1.5, 3), '#8c7854'); stroke(oval(x, y, R(2, 5) + 1, 3), A('#f0cc78', .5), .8); }
        for (let k = 0; k < 14; k++) { const x = m + R(-Rg, Rg) * .85, y = cy + R(-Rg, Rg) * .85; curve([x - 4, y], [x - 2, y - 2], [x, y], A('#b8e0ff', .3), 1); curve([x, y], [x + 2, y - 2], [x + 4, y], A('#b8e0ff', .3), 1); }
        // a compass rose, a ship and a sea serpent wherever there is open sea away from the icons
        const spots = [[-.6, .55], [.62, .52], [-.62, -.55], [.6, -.55], [.05, .8]].map(([u, v]) => [m + u * Rg, cy + v * Rg]).filter(([x, y]) => !inBox(h, x, y, 18));
        if (spots[0]) { const [x, y] = spots[0]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 7 : 15; fill(poly([[x, y], [x + Math.cos(a - .25) * 3.4, y + Math.sin(a - .25) * 3.4], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + .25) * 3.4, y + Math.sin(a + .25) * 3.4]]), i % 2 ? '#e8d8a8' : '#f0cc78'); } stroke(oval(x, y, 10, 10), A('#f0cc78', .7), 1); jewel(x, y, 1.6, '#d8306c'); }
        if (spots[1]) { const [x, y] = spots[1]; fill((q) => { q.moveTo(x - 12, y); q.lineTo(x + 12, y); q.lineTo(x + 8, y + 5); q.lineTo(x - 8, y + 5); q.closePath(); }, '#8c5030'); line([x, y], [x, y - 20], '#5c3424', 1.4); fill(poly([[x + 1, y - 19], [x + 11, y - 6], [x + 1, y - 4]]), '#f4ecd8'); fill(poly([[x - 1, y - 16], [x - 9, y - 5], [x - 1, y - 4]]), '#e8dcc0'); fill(poly([[x, y - 22], [x + 6, y - 20], [x, y - 18]]), '#d8306c'); }
        if (spots[2]) { const [x, y] = spots[2]; for (let k = 0; k < 3; k++) curve([x - 16 + k * 11, y], [x - 10 + k * 11, y - 7], [x - 5 + k * 11, y], '#3c8c6c', 3.4); fill(blob([[x + 16, y - 6], [x + 24, y - 3], [x + 16, y + 1]]), '#3c8c6c'); ell(x + 18, y - 3.5, .9, .9, '#ffe08c'); }
        fill(sphere, rad(m - Rg * .4, cy - Rg * .45, Rg * .05, Rg * 1.25, [[0, A('#ffffff', .22)], [.4, A('#ffffff', 0)], [1, A('#05081c', .55)]]));
      });
      curve([m - Rg * .7, cy - Rg * .45], [m - Rg * .55, cy - Rg * .75], [m - Rg * .2, cy - Rg * .86], A('#ffffff', .5), 3);
      // meridian ring with its degree scale; the axis pins sit on the tilt, a cradle carries the ring down to the stand
      const mr = Rg + 10;
      stroke(oval(m, cy, mr, mr), '#6c4a2c', 9); stroke(oval(m, cy, mr, mr), '#d3a950', 7);
      for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; line([m + Math.cos(a) * (mr - 3), cy + Math.sin(a) * (mr - 3)], [m + Math.cos(a) * (mr + (i % 6 ? 0 : 3)), cy + Math.sin(a) * (mr + (i % 6 ? 0 : 3))], A('#5c3c20', .7), 1); }
      stroke((c) => c.ellipse(m, cy, mr + 2.5, mr + 2.5, 0, 3.4, 5.2), A('#fff0c0', .75), 1.6);
      for (const s of [-1, 1]) { const px = m + ax * mr * s, py = cy + ay * mr * s; ell(px, py, 7, 7, '#6c4a2c'); fill(oval(px, py, 5.4, 5.4), rad(px - 1.5, py - 1.5, .5, 6, [[0, '#ffe9b4'], [1, '#9a6f3c']])); }
      goldLine((c) => { c.moveTo(m - 14, sb); c.quadraticCurveTo(m - 12, cy + mr + 2, m - mr * .3, cy + mr * .96); }, 3); goldLine((c) => { c.moveTo(m + 14, sb); c.quadraticCurveTo(m + 12, cy + mr + 2, m + mr * .3, cy + mr * .96); }, 3);
      jewel(m + ax * (mr + 12), cy + ay * (mr + 12), 4, '#d8306c');
      h.ring = [m, cy, mr];
    },
    accent(h, t) { if (!h.ring) return; const [m, cy, mr] = h.ring, a = -Math.PI / 2 + Math.sin(t * .3) * 1.2; glow(m + Math.cos(a) * mr, cy + Math.sin(a) * mr, 20, '#fff0c0', .35); },
  });

  // ======================= 86 singing lyre =======================
  // a golden lyre that plays itself: shaped horn arms ending in scrolls, a laurel vine twined round them, a yoke with
  // pegs, strings from yoke to bridge behind the icons, a tortoise-shell sound-box; a few gold notes drift from it
  add({ n: 86, name: 'Singing Lyre', shapes: [[1, 2], [2, 2], [3, 3]], extra: [120, 120, 100, 110],
    life(h) {
      const m = h.x, top = h.top - 34, yb = h.bot + 20, hw = W(h) / 2 + 26;
      glow(m, mid(h), Math.max(hw, Ht(h) / 2) * 1.6, '#ffd8a0', .2);
      const n = Math.max(5, Math.round(W(h) / 22)), xs = Array.from({ length: n }, (_, i) => m - hw * .72 + i * hw * 1.44 / (n - 1));
      h.str = xs;
      const yk = (x) => top + 8 - 16 * (1 - ((x - m) / (hw + 8)) ** 2) + 6;
      for (const x of xs) { line([x, yk(x) + 2], [x, yb + 12], A('#fff4dc', .5), 1.2); line([x + .8, yk(x) + 2], [x + .8, yb + 12], A('#8a5f34', .35), .6); }
      // sound-box
      const box = (c) => { c.moveTo(m - hw - 10, yb - 4); c.quadraticCurveTo(m - hw - 6, yb + 64, m, yb + 72); c.quadraticCurveTo(m + hw + 6, yb + 64, m + hw + 10, yb - 4); c.closePath(); };
      fill(box, rad(m - hw * .3, yb + 10, 6, hw * 1.2, [[0, '#e0a868'], [.4, '#8c4c2c'], [1, '#3c1c18']]));
      clipped(box, () => { for (let i = 0; i < 26; i++) { const x = m + R(-hw, hw), y = yb + R(0, 60); fill(blob([[x - 9, y], [x, y - 6], [x + 9, y], [x, y + 6]]), A(R() < .5 ? '#2c1010' : '#f0b870', R(.15, .35))); } for (let k = -4; k <= 4; k++) curve([m + k * hw / 4.5, yb - 4], [m + k * hw / 4, yb + 40], [m + k * hw / 9, yb + 72], A('#2c1010', .35), 1.2); });
      goldLine(box, 2.4);
      gold(rr(m - hw - 12, yb - 8, hw * 2 + 24, 10, 4), [m - hw - 12, yb - 8, hw * 2 + 24, 10]);
      for (const [k, col] of [[18, '#d3a950'], [14, '#2c1410'], [10, '#d3a950'], [6, '#3c1c18']]) ell(m, yb + 36, k, k * .8, col);
      jewel(m, yb + 36, 3.4, '#30a8d8');
      gold(rr(m - hw * .78, yb + 10, hw * 1.56, 6, 3), [m - hw * .78, yb + 10, hw * 1.56, 6]); for (const x of xs) ell(x, yb + 13, 1.6, 1.6, '#5c3c20');
      // horn arms: filled, shaded shapes that thin towards a scroll at the top
      for (const d of [-1, 1]) {
        const X = (v) => m + d * v, outer = [[hw * .78, yb - 4], [hw + 52, yb - 44], [hw + 44, top + 70], [hw + 8, top + 8]], inner = [[hw * .62, yb - 4], [hw + 30, yb - 40], [hw + 24, top + 70], [hw - 2, top + 16]];
        const arm = (c) => { c.moveTo(X(outer[0][0]), outer[0][1]); c.bezierCurveTo(X(outer[1][0]), outer[1][1], X(outer[2][0]), outer[2][1], X(outer[3][0]), outer[3][1]); c.lineTo(X(inner[3][0]), inner[3][1]); c.bezierCurveTo(X(inner[2][0]), inner[2][1], X(inner[1][0]), inner[1][1], X(inner[0][0]), inner[0][1]); c.closePath(); };
        fill(arm, lin(X(hw + 50), 0, X(hw - 2), 0, [[0, '#7c5434'], [.35, '#d3a950'], [.6, '#ffe9b4'], [1, '#9a6f3c']])); stroke(arm, '#6c4a2c', 1.4);
        // scroll at the top
        const sx = X(hw + 16), sy = top - 6;
        goldLine((c) => { c.moveTo(X(hw + 4), top + 12); c.quadraticCurveTo(X(hw - 4), top - 14, sx, sy - 14); c.arc(sx, sy, 14, -Math.PI / 2, d > 0 ? Math.PI * .9 : Math.PI * .1, d < 0); }, 5);
        jewel(sx, sy, 4.4, d > 0 ? '#d8306c' : '#38b880');
        // laurel vine twined round the arm
        for (let k = 0; k < 9; k++) { const u = .08 + k * .1, v = 1 - u, bx = v ** 3 * outer[0][0] + 3 * v * v * u * outer[1][0] + 3 * v * u * u * outer[2][0] + u ** 3 * outer[3][0] - 10, by = v ** 3 * outer[0][1] + 3 * v * v * u * outer[1][1] + 3 * v * u * u * outer[2][1] + u ** 3 * outer[3][1];
          const side = k % 2 ? 1 : -1; leaf(X(bx + side * 9), by, 1.25, d > 0 ? (side > 0 ? -.5 : 3.6) : (side > 0 ? 3.6 : -.5), k % 2 ? '#7cac5c' : '#9cc46c'); if (k % 3 === 1) ell(X(bx + side * 4), by + 4, 2.2, 2.2, '#c84c6c'); }
      }
      // yoke with end knobs and tuning pegs
      const yoke = (c) => { c.moveTo(m - hw - 8, top + 8); c.quadraticCurveTo(m, top - 8, m + hw + 8, top + 8); };
      stroke(yoke, '#6c4a2c', 11); stroke(yoke, '#c8964c', 9); stroke(yoke, A('#ffe9b4', .7), 2.2);
      for (const d of [-1, 1]) lathe(m + d * (hw + 10), [[3, top + 2], [6, top + 8], [3, top + 14]], '#d3a950');
      for (const x of xs) { const y = yk(x); ell(x, y - 8, 2.8, 3.6, '#ffe9b4'); ell(x, y - 8, 1.2, 1.6, '#9a6f3c'); line([x, y - 5], [x, y + 1], '#8a5f34', 2); }
      jewel(m, top - 6, 5.4, '#9c60d0');
      // a few gold notes drifting up beside it, off the icons
      const note = (x, y, s, two) => { fill(oval(x, y, 4.4 * s, 3.2 * s, -.4), '#f0cc78'); line([x + 3.8 * s, y - 1], [x + 3.8 * s, y - 18 * s], '#f0cc78', 1.6 * s); if (two) { fill(oval(x + 10 * s, y - 3 * s, 4.4 * s, 3.2 * s, -.4), '#f0cc78'); line([x + 13.8 * s, y - 4 * s], [x + 13.8 * s, y - 21 * s], '#f0cc78', 1.6 * s); line([x + 3.8 * s, y - 18 * s], [x + 13.8 * s, y - 21 * s], '#f0cc78', 3 * s); } else curve([x + 3.8 * s, y - 18 * s], [x + 9 * s, y - 14 * s], [x + 8 * s, y - 8 * s], '#f0cc78', 1.6 * s); glow(x, y - 8, 16, '#ffd890', .3); };
      h.notes = [[m + hw + 70, top + 30, 1, true], [m - hw - 72, top + 60, .8, false], [m + hw + 60, mid(h) + 20, .7, false]];
      for (const [x, y, s, two] of h.notes) note(x, y, s, two);
      h.top0 = top; h.yb = yb;
    },
    accent(h, t) {
      if (!h.str) return; const i = Math.floor(t * .7) % h.str.length, u = (t * .7) % 1;
      glow(h.str[i], h.top0 + 12 + u * (h.yb - h.top0 - 10), 18, '#fff4dc', .45 * Math.sin(u * Math.PI));
      (h.notes || []).forEach(([x, y], k) => glow(x, y - 8, 22, '#ffe8b0', .12 + .1 * Math.sin(t * 1.3 + k * 2)));
    },
  });
})();

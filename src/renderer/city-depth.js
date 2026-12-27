'use strict';
// Wallpaper City: exact depth for everything that moves. A car, a walker or a ship that is partly behind a tree, a house or a bridge is drawn
// into its own small cell, the outline of whatever stands before it is cut out of that cell, and what is left goes onto the picture. So only
// the hidden part is hidden, to the pixel. Outlines come from the painters themselves and are kept from one plan of the city to the next.
window.CityDepth = function (E) {
  const A = window.CityArt, { K, HZ } = A, G = 36;
  let S = 1, items = [], grid = new Map(), nx = 1, ny = 1, stamp = 0, sheets = [], known = new Map(), budget = 0, gen = 0;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // front line of a footprint at x (world y of its near edge)
  const front = (p, x) => { let b = -1e9, e = -1e9, x0 = 1e9, x1 = -1e9; for (const q of p) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] > e) e = q[1]; } x = Math.max(x0 + 0.01, Math.min(x1 - 0.01, x)); for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const u = p[i], v = p[j]; if ((u[0] > x) !== (v[0] > x)) { const y = u[1] + (v[1] - u[1]) * (x - u[0]) / (v[0] - u[0]); if (y > b) b = y; } } return b > -1e8 ? b : e; };

  function* setup(list, bridges, paintBridge) {
    const T = [], Q = new Map(), W = E.w, H = E.h; nx = Math.ceil(W / G); ny = Math.ceil(H / G); S = Math.max(0.5, E.canvas.width / E.w); if (known.S !== S) { known = new Map(); known.S = S; sheets = []; } let n = 0;
    const put = (o) => { if (o.x1 < 0 || o.y1 < 0 || o.x0 > W || o.y0 > H) return; o.id = T.length; o.seen = 0; T.push(o); for (let i = Math.max(0, Math.floor(o.x0 / G)); i <= Math.min(nx - 1, Math.floor(o.x1 / G)); i++) for (let j = Math.max(0, Math.floor(o.y0 / G)); j <= Math.min(ny - 1, Math.floor(o.y1 / G)); j++) { const k = j * nx + i; let l = Q.get(k); if (!l) Q.set(k, l = []); l.push(o); } };
    for (const i of list) {
      if (!(++n % 400)) yield; if (i.lamp || i.man) continue;
      if (i.tree) { const [x, y, k, s] = i.tree, r = A.treeRect(x, y, k, s), z = A.treeSize(x, y, k), w = (z[1] + 0.8) * s; put({ tree: r, d: y, cx: x, cy: y * K - z[0] * HZ * s, rx: w, ry: (z[2] * 1.2 * HZ + z[1] * 0.42) * s + 0.5, x0: x - w, y0: Math.max(r[5], y * K - (z[0] + z[2] * 1.25) * HZ * s - z[1] * 0.4 * s), x1: x + w, y1: y * K + 1.5 }); continue; }
      if (!i.foot || !i.draw || (i.top || i.h || 0) < 4 || (i.t === 'place' && !(i.h > 4))) continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of i.foot) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const m = i.reach || 7; put({ i, foot: i.foot, d: y1, rail: i.t === 'rail', key: [i.type || i.t, x0, x1, y0, y1, i.h, i.col, i.seed].join(), x0: x0 - m, x1: x1 + m, y0: y0 * K - Math.max(i.top || 0, i.h || 0) * HZ - 8 - (i.reach || 0), y1: y1 * K + 3 + (i.reach || 0) * 0.6 });
    }
    for (const b of bridges) { const p = A.obb(b.q[0], b.q[1], b.a, b.h * 2 + 12, b.w + 10); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1] * K); y1 = Math.max(y1, q[1] * K); } put({ i: { draw: (g) => paintBridge(g, b) }, deck: 1, foot: p, d: 1e9, key: ['bridge', x0, x1, y0, y1].join(), x0: x0 - 3, x1: x1 + 3, y0: y0 - 12, y1: y1 + 14 }); }
    // their outlines, before anybody passes them
    n = 0; for (const o of T) if (!o.tree && !o.deck && !o.i.reach && o.i.t !== 'place') { if (!(++n % 60)) yield; rim(o); }
    return () => { items = T; grid = Q; gen++; const live = new Set(T.map((o) => o.key)); let dead = 0; for (const k of known.keys()) if (!live.has(k)) dead++; if (dead > 900) { known = new Map(); known.S = S; sheets = []; } };
  }

  // the outline of one thing, painted once
  function bake(o) {
    const x0 = Math.floor(o.x0 * S), y0 = Math.floor(o.y0 * S), w = Math.ceil(o.x1 * S) - x0 + 1, h = Math.ceil(o.y1 * S) - y0 + 1; let c, X = 0, Y = 0;
    if (w > 420 || h > 420) c = mk(w, h); else { let s = sheets[sheets.length - 1]; if (s && s.x + w + 1 > 1024) { s.x = 0; s.y += s.r + 1; s.r = 0; } if (!s || s.y + h > 1024) { s = { c: mk(1024, 1024), x: 0, y: 0, r: 0 }; sheets.push(s); } c = s.c; X = s.x; Y = s.y; s.x += w + 1; s.r = Math.max(s.r, h); }
    const g = c.getContext('2d'), L = A.L; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.setTransform(S, 0, 0, S, X - x0, Y - y0); A.L = null; try { o.i.draw(g, o.i); } finally { A.L = L; } g.restore(); return { c, X, Y, x0, y0, w, h };
  }
  const clipHalf = (p, f, a, b) => { const o = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const u = p[j], v = p[i], fu = f(u), fv = f(v); if ((fu >= 0) !== (fv >= 0)) { const t = fu / (fu - fv); o.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } if (fv >= 0) o.push(v); } void a; void b; return o; };
  const cut = (p, x0, y0, x1, y1) => clipHalf(clipHalf(clipHalf(clipHalf(p, (q) => q[0] - x0), (q) => x1 - q[0]), (q) => q[1] - y0), (q) => y1 - q[1]);
  const hullOf = (o) => o.hull || (o.hull = o.deck ? [A.hull(o.foot.map((q) => [q[0], q[1] * K]))] : (o.i.oc || o.i.sh || [[o.foot, o.i.h, o.i.z0 || 0]]).filter((q) => q[1] > 2).map(([p, h, z = 0]) => A.hull(p.map((q) => [q[0], q[1] * K - h * HZ]).concat(p.map((q) => [q[0], q[1] * K - z * HZ])))));

  // does a screen box touch the outline? 0 = no, 1 = partly, 2 = the box is completely behind it
  const rim = (o) => { if (o.rim) return o.rim; const p = o.foot, top = Math.max(o.i.top || 0, o.i.h || 0) * HZ, a = o.i.oc || o.i.sh ? null : A.hull(p.map((q) => [q[0], q[1] * K - (o.i.h || 0) * HZ + 1]).concat(p.map((q) => [q[0], q[1] * K - (o.i.z0 || 0) * HZ]))), b = A.hull(p.map((q) => [q[0], q[1] * K - top]).concat(p.map((q) => [q[0], q[1] * K]))); const N = (h) => h && h.map((u, i) => { const v = h[(i + 1) % h.length], x = v[1] - u[1], y = u[0] - v[0], l = Math.hypot(x, y) || 1, c = A.centre(h), s = (c[0] - u[0]) * x + (c[1] - u[1]) * y > 0 ? -1 : 1; return [x / l * s, y / l * s, (u[0] * x + u[1] * y) / l * s]; }); return o.rim = { in: N(a), out: N(b) }; };
  const touch = (o, m) => { const e = m.in2 || 0, x0 = m.x0 + e, y0 = m.y0 + e, x1 = m.x1 - e, y1 = m.y1 - e; // without the empty rim of the picture
    if (o.tree) return A.treeCovers(o.tree, x0, y0, x1, y1) ? 1 : 0;
    if (o.deck || o.i.reach || o.i.t === 'place') return 1; const r = rim(o); for (const [x, y, d] of r.out) if ((x > 0 ? x0 : x1) * x + (y > 0 ? y0 : y1) * y > d + 2) return 0;
    if (r.in && !o.rail) { let all = true; for (const [x, y, d] of r.in) if ((x > 0 ? m.x1 : m.x0) * x + (y > 0 ? m.y1 : m.y0) * y > d - 0.6) { all = false; break; } if (all) return 2; } return 1;
  };

  // pieces of one canvas, drawn in one go where the app can (nine numbers each, see `sprites` in native/js/shim.js), one by one in a browser
  function Batch() {
    let d = new Float32Array(9 * 128); const me = { n: 0, img: null, box: [],
      add(sx, sy, sw, sh, c, s, x, y, al) { let i = me.n++ * 9; if (i + 9 > d.length) { const e = new Float32Array(d.length * 2); e.set(d); d = e; } d[i] = sx; d[++i] = sy; d[++i] = sw; d[++i] = sh; d[++i] = c; d[++i] = s; d[++i] = x; d[++i] = y; d[++i] = al; },
      draw(g) { const n = me.n; me.n = 0; me.box.length = 0; if (!n) return; if (g.sprites) { g.sprites(me.img, d, n); return; } for (let i = 0; i < n * 9; i += 9) { if (d[i + 8] < 1) g.globalAlpha = d[i + 8]; const w = d[i + 2], h = d[i + 3], c = d[i + 4], s = d[i + 5]; if (s) { g.save(); g.transform(c, s, -s, c, d[i + 6], d[i + 7]); g.drawImage(me.img, d[i], d[i + 1], w, h, 0, 0, w, h); g.restore(); } else g.drawImage(me.img, d[i], d[i + 1], w, h, d[i + 6], d[i + 7], w * c, h * c); if (d[i + 8] < 1) g.globalAlpha = 1; } } }; return me;
  }

  // ------------------------------------------------------------ one layer of moving things. m = { d: ground line, x: middle, x0, y0, x1, y1: screen box }
  function Layer(cw, ch, test) {
    let pen = null, pg = null, full = false; const hits = [];
    // what stands near a mover is looked up once for a stretch of its way (6 px around it) and kept with it
    const around = (m, n) => { stamp++; n.gen = gen; n.x0 = m.x0 - 6; n.y0 = m.y0 - 6; n.x1 = m.x1 + 6; n.y1 = m.y1 + 6; n.d = m.d - 9; const l = n.l; l.length = 0; const a = Math.max(0, Math.floor(n.x0 / G)), b = Math.min(nx - 1, Math.floor(n.x1 / G)), c = Math.max(0, Math.floor(n.y0 / G)), e = Math.min(ny - 1, Math.floor(n.y1 / G)); for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) { const q = grid.get(j * nx + i); if (q) for (const o of q) { if (o.seen === stamp || o.d <= n.d || o.x0 >= n.x1 || o.x1 <= n.x0 || o.y0 >= n.y1 || o.y1 <= n.y0) continue; o.seen = stamp; if (test(o)) l.push(o); } } return l; };
    const spare = { l: [], gen: -1 };
    const find = (m) => { hits.length = 0; const w = m.who, n = w ? w.near || (w.near = { l: [], gen: -1 }) : spare, l = w && n.gen === gen && m.x0 >= n.x0 && m.y0 >= n.y0 && m.x1 <= n.x1 && m.y1 <= n.y1 && m.d >= n.d ? n.l : around(m, n); for (let i = 0; i < l.length; i++) { const o = l[i]; if (o.d <= m.d + 0.6 || o.x0 >= m.x1 || o.x1 <= m.x0 || o.y0 >= m.y1 || o.y1 <= m.y0 || (!o.tree && !o.deck && front(o.foot, m.x) <= m.d + 0.6)) continue; const v = touch(o, m); if (v === 2) { hits.length = 0; return -1; } if (v) hits.push(o); } return hits.length; };
    const fresh = [], free = Batch(), cells = Batch(), cuts = new Map(), cutter = (c) => { let b = cuts.get(c); if (!b) { cuts.set(c, b = Batch()); b.img = c; } return b; };
    const putB = (p, img, sx, sy, k, x, y, w, h) => { const a = Math.max(p.X, x), b = Math.max(p.Y, y), c = Math.min(p.X + p.W, x + w), e = Math.min(p.Y + p.H, y + h); if (c - a > 0.4 && e - b > 0.4) cutter(img).add(sx + (a - x) * k, sy + (b - y) * k, (c - a) * k, (e - b) * k, 1 / k, 0, a - p.X + p.x, b - p.Y + p.y, 1); };
    const meets = (l, m) => { for (let i = 0; i < l.length; i++) { const o = l[i]; if (o.x0 < m.x1 && o.x1 > m.x0 && o.y0 < m.y1 && o.y1 > m.y0) return true; } return false; };
    // img + quad(batch, m, scale, dx, dy, opacity): all movers are pieces of one sheet and go out in batches
    return function paint(g, list, draw, img, quad) {
      if (full) { full = false; ch = Math.min(ch * 1.5, 2048); } let x = 0, y = 0, rh = 0; const w = Math.ceil(cw * S), h = Math.ceil(ch * S); if (!pen || pen.width !== w || pen.height !== h) { pen = mk(w, h); pg = pen.getContext('2d'); } fresh.length = 0;
      // every cut-out is made anew each frame: one that is a frame old shimmers along the edge of what hides it
      for (const m of list) { m.pen = null; const v = find(m); m.gone = v < 0; if (v < 1) continue; const X = Math.floor(m.x0 * S), Y = Math.floor(m.y0 * S), W = Math.ceil(m.x1 * S) - X + 1, H = Math.ceil(m.y1 * S) - Y + 1; if (x + W + 2 > w) { x = 0; y += rh + 2; rh = 0; } if (y + H > h) { full = true; continue; } m.pen = { x, y, X, Y, W, H, by: hits.slice() }; x += W + 2; rh = Math.max(rh, H); fresh.push(m); }
      if (fresh.length) {
        const t = pg; t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, w, h);
        if (quad) { free.img = img; for (const m of fresh) { const p = m.pen; quad(free, m, S, p.x - p.X, p.y - p.Y, 1); } free.draw(t); } else for (const m of fresh) { const p = m.pen; t.setTransform(S, 0, 0, S, p.x - p.X, p.y - p.Y); draw(t, m, 1); }
        t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.globalCompositeOperation = 'destination-out'; t.fillStyle = '#000';
        for (const m of fresh) { const p = m.pen; for (const o of p.by) {
          if (o.tree) { const q = o.tree; putB(p, A.treeSheet(), q[0], q[1], q[2] / (q[6] * S), q[4] * S, q[5] * S, q[6] * S, q[7] * S); continue; }
          let k = known.get(o.key); if (!k && budget > 0) { budget--; known.set(o.key, k = bake(o)); }
          if (k) putB(p, k.c, k.X, k.Y, 1, k.x0, k.y0, k.w, k.h);
          else for (const q of hullOf(o)) { const r = cut(q.map((v) => [v[0] * S, v[1] * S]), p.X, p.Y, p.X + p.W, p.Y + p.H); if (r.length < 3) continue; t.beginPath(); r.forEach((v, i) => i ? t.lineTo(v[0] - p.X + p.x, v[1] - p.Y + p.y) : t.moveTo(v[0] - p.X + p.x, v[1] - p.Y + p.y)); t.fill(); } } p.by = null; }
        for (const [c, b] of cuts) { if (!b.n) { if (c !== A.treeSheet() && !sheets.some((q) => q.c === c)) cuts.delete(c); continue; } b.draw(t); } }
      if (quad) { // two batches at a time, whole pictures and cut-outs; one who would come before something they overlap closes both
        free.img = img; cells.img = pen; for (const m of list) { if (m.gone) continue; const p = m.pen; if (p) { cells.box.push(m); cells.add(p.x, p.y, p.W, p.H, 1 / S, 0, p.X / S, p.Y / S, m.al); } else { if (meets(cells.box, m)) { free.draw(g); cells.draw(g); } quad(free, m, 1, 0, 0, m.al); } } free.draw(g); cells.draw(g); return; }
      for (const m of list) { if (m.gone) continue; const p = m.pen; if (!p) { draw(g, m); continue; } if (m.al < 1) g.globalAlpha = m.al; g.drawImage(pen, p.x, p.y, p.W, p.H, p.X / S, p.Y / S, p.W / S, p.H / S); if (m.al < 1) g.globalAlpha = 1; }
    };
  }
  return { setup, Layer, frame() { budget = 3; }, dbg: () => ({ items, known, sheets, S }) };
};

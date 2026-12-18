'use strict';
// CAT LASER - a warm living room in 3/4 view. Every icon GROUP lies on furniture sized to it (cat bed, bed, sofa, chaise,
// pool table, desk, tables...), with free-standing furniture and toys between. Your cursor is a laser pointer. Cats have
// zero impulse control, bat yarn around, and nap on the nearest free cushion when you stop moving. Big event: the dog
// gets in - a big happy retriever bounds in through the door, the cats puff up and hide in the box, the basket or up the
// cat tree, it sniffs around, bumps the yarn, flops down for a nap on the floor and finally trots out again.
// Art: ../furniture.js (pieces that hold icons) and ../cats-art.js (room, cats, dog, free-standing things).
Modes.cats = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.1 + 18;
  let pieces = [], scratch = [], fluff = [], mice = [], holes = [], mouseT = 10, nav = null, navBuilt = false, dog = null, dogT = 60, dogAsked = 0, dogNav = null;
  let art = null, vac = null, bg = null, bgKey = '', cats = [], yarns = [], zs = [], sparks = [], spots = [], props = [], idle = 0, quipCool = 4, dotT = 0;
  const FUR = [0, 1, 2, 4, 5, 6, 7]; // ginger, black, white, calico, Siamese, Persian, chonk (3 = silver tabby, rides the vacuum)
  const IDLE = ['sit', 'sit', 'groom', 'stretch', 'roll', 'knead', 'purr', 'play'];
  function makeBg() { bgKey = E.w + 'x' + E.h; bg = U.cache(E.w, E.h, CatsArt.room); }
  function init() {
    makeBg(); art = CatsArt.create();
    cats = FUR.map((f, i) => ({ f, seed: i * 1.37, x: E.w * (0.1 + i * 0.13), y: (E.h - (E.safeBottom || 0)) * (0.3 + (i % 2) * 0.35), path: null, a: Math.random() * TAU, vx: 0, vy: 0, state: 'walk', t: 0, ph: Math.random() * 6, spot: null, tx: Math.random() * E.w, ty: Math.random() * E.h, pounce: 0, sleepZ: 0, tail: Math.random() * 6 }));
    vac = { x: E.w * 0.7, y: (E.h - (E.safeBottom || 0)) * 0.8, a: 2.4, rider: { f: 3, state: 'sleep', x: 0, y: 0, a: 0, vx: 0, vy: 0, ph: 1, pounce: 0, tail: 0 }, turn: 0, said: 6 };
    holes = []; nav = null; mice = []; navBuilt = false;
    yarns = [['#ff4d6d', '#ffd1dc'], ['#3a86ff', '#cfe3ff'], ['#2ec4b6', '#c8fff6']].map((c, i) => ({ x: E.w * (0.25 + i * 0.25), y: (E.h - (E.safeBottom || 0)) * 0.85, vx: 0, vy: 0, r: 13, c1: c[0], c2: c[1], trail: [], rot: 0 }));
  }
  init();

  // ------------------------------------------------------------ terrain: FURNITURE sized to each icon group
  // The art lives in ../furniture.js (window.Furniture, shared with mockups/furniture-compare): cozy 3/4-view pieces
  // matching the user's reference sheet. Here we only pick a piece per icon group and place it. Nothing is rotated
  // (every front faces the viewer); pieces shrink their margins where two would touch.
    const FABS = [['#7f9bb0', '#5f7a8f', '#a6bfcf'], ['#c8643f', '#a54c2e', '#e2946a'], ['#8fa77e', '#6d8660', '#b2c6a2'], ['#b98aa0', '#93677d', '#d4abbd']];
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, Math.max(0.5, w), Math.max(0.5, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
  const inPiece = (p, x, y, pad = 0) => { const e = p.e, lx = x - p.cx, ly = y - p.cy; return lx > e[0] - pad && lx < e[2] + pad && ly > e[1] - pad && ly < e[3] + pad; };
  // Pieces simply grow with their group. Only ONE table (round / coffee / dining / pool) per screen, other kinds repeat only
  // once every fitting kind is used, and every group gets something (an ottoman at the very least).
  const TABLES = ['round', 'coffee', 'dining', 'pool'];
  function prefs(n, hw, hd) {
    if (n === 1) return ['catbed', 'cushion'];
    if (n === 2) return ['terrarium', 'cushion']; // a terrarium or a bench for two
    if (hw > hd * 1.7) return ['sofa', 'pool', 'dresser', 'desk', 'coffee'];
    if (hd > hw * 1.7) return [...(hd < 230 ? ['chaise'] : []), 'dining', 'bed', 'dresser'];
    if (n <= 4) return [...(hw / hd > 0.75 && hw / hd < 1.35 ? ['round'] : []), 'desk', 'coffee', 'dresser'];
    if (n <= 6) return ['desk', 'dresser', 'sofa', 'coffee'];
    if (n <= 9) return ['dining', 'sofa', 'bed', 'dresser'];
    return ['bed', 'dining', 'pool', 'sofa', 'dresser'];
  }
  function layout(icons) {
    const gs = U.ovalGroups(icons, 135, 30).sort((a, b) => b.n - a.n || a.x0 - b.x0 || a.y0 - b.y0), used = {}, off = Math.round(E.w + E.h);
    let table = false;
    pieces = gs.map((o, gi) => {
      const hw = (o.x1 - o.x0) / 2, hd = (o.y1 - o.y0) / 2, n = o.n, list = prefs(n, hw, hd).filter((k) => !(table && TABLES.includes(k)));
      let kind = list.find((k) => !used[k] || (k === 'catbed' && used[k] < 2));
      if (!kind) { const again = list.filter((k) => k !== 'catbed'); kind = again.reduce((a, k) => ((used[k] || 0) < (used[a] || 0) ? k : a), again[0]); }
      used[kind] = (used[kind] || 0) + 1; if (TABLES.includes(kind)) table = true;
      return { kind, cx: (o.x0 + o.x1) / 2, cy: (o.y0 + o.y1) / 2, hw, hd, m: 1, n, icons: o.icons, grow: o.grow, seed: U.hash(String(o.seed)), fab: FABS[(gi + off) % FABS.length] };
    });
    const bbox = (p) => [p.cx + p.e[0], p.cy + p.e[1], p.cx + p.e[2], p.cy + p.e[3]];
    const fit = (p) => { p.e = Furniture.geom(p.kind, p.hw, p.hd, p.m).ext; p.bb = bbox(p); };
    pieces.forEach(fit);
    for (let pass = 0; pass < 10; pass++) { let hit = false; // neighbours touch: shrink both margins
      for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) { const a = pieces[i].bb, b = pieces[j].bb;
        if (a[0] < b[2] + 12 && b[0] < a[2] + 12 && a[1] < b[3] + 12 && b[1] < a[3] + 12) for (const p of [pieces[i], pieces[j]]) if (p.m > 0.3) { p.m = Math.max(0.3, p.m - 0.14); fit(p); hit = true; } }
      if (!hit) break; }
    // still touching at the smallest margins (chairs and stools don't shrink): the smaller group gets a flat cushion
    const touch = (a, b) => a[0] < b[2] + 8 && b[0] < a[2] + 8 && a[1] < b[3] + 8 && b[1] < a[3] + 8;
    const flat = (p) => { p.kind = 'cushion'; fit(p); };
    for (let j = pieces.length - 1; j > 0; j--) if (pieces.slice(0, j).some((q) => touch(q.bb, pieces[j].bb))) { flat(pieces[j]);
      for (const q of pieces.slice(0, j)) if (q.kind !== 'cushion' && touch(q.bb, pieces[j].bb)) flat(q); } // still in the way: the big one gives up too
    pieces.sort((a, b) => a.bb[3] - b.bb[3]); // nearer pieces are painted over farther ones
  }
  // what a walking cat bumps into: every piece
  function solid(p, x, y, pad) {
    if (p.kind === 'catbed') { const e = p.e; return Math.hypot((x - p.cx) / (e[2] - 10 + pad), (y - p.cy) / (e[3] - 14 + pad)) < 1; }
    return inPiece(p, x, y, pad);
  }
  // free-standing furniture and toys: placed on bare floor with their whole picture clear of icons, pieces and each other
  const PROPS = ['fireplace', 'food', 'fountain', 'tree', 'box', 'basket', 'plant', 'tank', 'tv', 'armchair', 'shelf', 'lamp'];
  const cross = (a, b, pad) => a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
  function placeProps() {
    const r = U.rng(2026 + Math.round(E.w) * 3 + Math.round(E.h)), fh = floorH(), icons = E.icons.map((ic) => [ic.cx - 42, ic.cy - 34, ic.cx + 42, ic.cy + 68]);
    props = [];
    for (const kind of PROPS) { const d = CatsArt.PROPS[kind], [l, t, rt, b] = d.box;
      for (let k = 0; k < 300; k++) { const x = 20 - l + r() * Math.max(0, E.w - rt + l - 40), y = 14 - t + (kind === 'fireplace' && k < 200 ? 0 : r() * Math.max(0, fh - b + t - 20)), bb = [x + l, y + t, x + rt, y + b];
        if (bb[0] < 0 || bb[2] > E.w || bb[3] > fh || icons.some((q) => cross(bb, q, 18)) || pieces.some((p) => cross(bb, p.bb, 14)) || props.some((q) => cross(bb, q.bb, 46)) || (vac && Math.hypot(x - vac.x, y - vac.y) < d.r + 130)) continue;
        const f = d.foot; props.push({ kind, x, y, r: d.r, bb, foot: [x + f[0], y + f[1], x + f[2], y + f[3]], z: y + f[3] - 6, seed: PROPS.indexOf(kind) * 7919 + 3 }); break; } }
  }
  // slippers, books, a blanket, a mug, magazines and toy mice left lying about, only on bare boards
  function dropLitter(g) {
    const r = U.rng(31 + Math.round(E.w)), fh = floorH(), taken = [...pieces.map((p) => p.bb), ...props.map((p) => p.bb), ...E.icons.map((i) => [i.cx - 46, i.cy - 38, i.cx + 46, i.cy + 72])];
    for (const kind of ['blanket', 'book', 'slippers', 'mug', 'mags', 'book']) for (let k = 0; k < 200; k++) { const x = 90 + r() * Math.max(0, E.w - 180), y = 90 + r() * Math.max(0, fh - 190), b = [x - 58, y - 46, x + 58, y + 46];
      if (!taken.some((q) => cross(b, q, 0))) { g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.9); CatsArt.CLUTTER[kind](g); g.restore(); taken.push(b); break; } }
  }
  function build(g, icons) {
    layout(icons); spots = []; scratch = [];
    const fh = floorH();
    for (const p of pieces) {
      const k = U.outCubic(U.clamp(p.grow, 0, 1)); if (k < 0.05) continue;
      g.save(); g.translate(p.cx, p.cy); g.scale(k, k);
      const sp = Furniture.draw(g, p.kind, p.hw, p.hd, p.m, (x, y, r) => !U.onIcon(E.icons, p.cx + x, p.cy + y, r), p.seed, p.fab, p.icons.map((ic) => [ic.cx - p.cx, ic.cy - p.cy]));
      g.restore();
      for (const [lx, ly, tag] of sp) { const x = p.cx + lx, y = p.cy + ly; // napping spots: on the piece, a sleeping cat's width clear of every icon and label
        if (x < 36 || y < 40 || x > E.w - 36 || y > fh - 26 || U.onIcon(E.icons, x, y, 32) || spots.some((s) => Math.hypot(s.x - x, s.y - y) < 70)) continue;
        spots.push({ x, y, ic: p.icons[0], tag, on: true }); }
      if (p.kind === 'bed' || p.kind === 'sofa') for (const sd of [-1, 1]) { // bed posts and sofa arms: scratching (forbidden)
        const e = p.e, x = p.cx + sd * (e[2] - 26), y = p.cy + e[3] + 22;
        if (!U.onIcon(E.icons, x, y, 36)) scratch.push({ x, y, fx: x + sd, fy: p.cy + e[3] - 20, p }); }
    }
    placeProps(); dropLitter(g); makeDusk();
    for (const p of props) {
      if (p.kind === 'fireplace') for (const dx of [-42, 42]) spots.push({ x: p.x + dx, y: p.y + 52, tag: 'fire' }); // the sheepskin
      if (p.kind === 'box') spots.push({ x: p.x, y: p.y, in: p, tag: 'box' }); // a cat hops in
      if (p.kind === 'basket') spots.push({ x: p.x, y: p.y - 8, in: p, tag: 'basket' });
      if (p.kind === 'tree') spots.push({ x: p.x - 14, y: p.y - 142, in: p, tag: 'tree' }); } // or up onto the top platform
  }
  // navigation: icons (+ labels, + a cat's half-width) and the taskbar strip are walls; A* paths around them
  const floorH = () => E.h - (E.safeBottom || 0);
  // a cat stands upright from (x, y + 12) to about y - 54, so it keeps further below an icon label than beside it
  const nearIcon = (list, x, y) => list.some((ic) => Math.abs(x - ic.cx) < 88 && y > ic.cy - 56 && y < ic.cy + 132);
  function buildNav() {
    const live = E.icons.filter((i) => i.grow > 0.3), fh = floorH();
    nav = U.navGrid(E.w, E.h, 20, (x, y) => x < 30 || y < 52 || x > E.w - 30 || y > fh - 22 || nearIcon(live, x, y) || pieces.some((p) => solid(p, x, y, 10)) || props.some((p) => x > p.foot[0] - 20 && x < p.foot[2] + 20 && y + 12 > p.foot[1] - 6 && y + 12 < p.foot[3] + 14));
    for (const c of cats) { c.path = null; if (!navBuilt && !nav.free(c.x, c.y)) [c.x, c.y] = nav.nearestFree(c.x, c.y); }
    for (const mo of mice) mo.path = null;
    if (vac) { const bad = (x, y) => U.onIcon(E.icons, x, y, 50) || U.onIcon(E.icons, x, y - 44, 46) || pieces.some((p) => solid(p, x, y, 48)) || [0, 1, 2, 3, 4, 5].some((k) => !nav.free(x + Math.cos(k) * 46, y + Math.sin(k) * 46)); // the vacuum always stands on bare floor
      if (bad(vac.x, vac.y)) { const r = U.rng(77); for (let k = 0; k < 400; k++) { const [x, y] = nav.randomFree(r); if (!bad(x, y)) { vac.x = x; vac.y = y; vac.turn = 0; break; } } } }
    for (const y of yarns) if (!nav.free(y.x, y.y)) { [y.x, y.y] = nav.nearestFree(y.x, y.y); y.vx = y.vy = 0; y.trail.length = 0; }
    navBuilt = true;
    placeHoles();
  }
  // mouse holes gnawed into the floorboards: spread out over the room, as far from each other as possible, never
  // under an icon, a cat bed or the taskbar (deterministic, so they only move when the icons do)
  const onRug = (x, y) => Math.abs(x - E.w * 0.5) < E.w * 0.27 + 55 && Math.abs(y - E.h * 0.53) < E.h * 0.26 + 40; // a hole is gnawed in boards, not in the rug (see CatsArt.room)
  function placeHoles() {
    const r = U.rng(4242 + Math.round(E.w) * 7 + Math.round(E.h)), fh = floorH(), cand = [];
    for (let k = 0; k < 500; k++) { const x = 80 + r() * (E.w - 160), y = 70 + r() * (fh - 150); if (!nav.free(x, y) || !nav.free(x + 24, y) || !nav.free(x - 24, y) || onRug(x, y) || U.onIcon(E.icons, x, y, 46) || pieces.some((p) => inPiece(p, x, y, 30)) || props.some((p) => x > p.bb[0] - 26 && x < p.bb[2] + 26 && y > p.bb[1] - 14 && y < p.bb[3] + 14)) continue; cand.push({ x, y }); }
    const n = E.w * E.h > 2.6e6 ? 4 : 3, minD = Math.min(E.w, fh) * 0.3; holes = [];
    if (cand.length) { holes.push(cand.reduce((a, c) => (c.x + c.y < a.x + a.y ? c : a))); // start top-left-ish, then always the farthest
      while (holes.length < n) { let best = null, bd = -1; for (const c of cand) { const d = Math.min(...holes.map((h) => Math.hypot(h.x - c.x, h.y - c.y))); if (d > bd) { bd = d; best = c; } } if (!best || bd < minD) break; holes.push(best); } }
    for (const h of holes) { h.side = 0; h.rot = r() * Math.PI; }
    if (!holes.length) holes = [{ x: 60, y: fh * 0.5, side: 0, rot: 0 }];
  }
  // ------------------------------------------------------------ cat errands: naps, hideouts, the sunbeam, scratching
  // window light: four bright panes slanted across the floor, drifting very slowly round the room (one lap ~12 min)
  const sun = { x: 0, y: 0, spot: { sun: true, tag: 'sun', x: 0, y: 0 } };
  function updSun() { const q = E.time / 720 * TAU, fh = floorH(); sun.x = E.w * (0.5 + 0.34 * Math.sin(q)); sun.y = fh * (0.55 + 0.2 * Math.cos(q * 0.7)); sun.spot.x = sun.x; sun.spot.y = sun.y; }
  const sunOk = () => !!nav && nav.free(sun.x, sun.y) && !U.onIcon(E.icons, sun.x, sun.y, 30);
  function drawSun(g) {
    const pw = 62, ph = 54, gp = 10; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(sun.x, sun.y); g.transform(1, 0, 0.45, 1, 0, 0);
    g.fillStyle = 'rgba(255,214,140,.06)'; rr(g, -pw - gp - 10, -ph - gp - 10, 2 * (pw + gp) + 20, 2 * (ph + gp) + 20, 16); g.fill();
    g.fillStyle = 'rgba(255,232,175,.17)'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.fillRect(sx < 0 ? -pw - gp / 2 : gp / 2, sy < 0 ? -ph - gp / 2 : gp / 2, pw, ph);
    g.restore();
  }
  // a free floor point next to a prop (to hop in from, or to stand at), nearest to (fx, fy)
  function doorOf(p, fx, fy) { let best = null, bd = 1e9; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; for (let r = 24; r < p.r + 80; r += 12) { const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!nav.free(x, y)) continue; const d = Math.hypot(x - fx, y - fy) + r * 2; if (d < bd) { bd = d; best = [x, y]; } break; } } return best; }
  // the bare floor to jump from / down to for a point on top of the furniture: the shortest hop, preferably clear of icons
  function doorOn(x, y, fx, fy) { let best = null, bd = 1e9; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; let over = 0;
      for (let r = 14; r < 620; r += 14) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (U.onIcon(E.icons, px, py, 6)) over = 400; if (!nav.free(px, py)) continue; const d = r * 2 + over + Math.hypot(px - fx, py - fy) * 0.5; if (d < bd) { bd = d; best = [px, py]; } break; } }
    return best; }
  const door = (sp, fx, fy) => (sp.in ? doorOf(sp.in, fx, fy) : doorOn(sp.x, sp.y, fx, fy));
  const usable = (c, sp) => !cats.some((o) => o !== c && o.spot === sp) && (sp.in || sp.on ? !!door(sp, c.x, c.y) : nav.free(sp.x, sp.y));
  const NAP = { box: ['If it fits, I sits.', 'I am not in a box. I AM the box.'], basket: ['Warm laundry. Mine now.', 'Your clean shirts have fur now. You are welcome.'], tree: ['King of the castle. Peasants below.', 'I can see my whole kingdom from up here.'],
    sun: ['Solar charging. Do not disturb.', 'I found the sun first. It is mine.'], wardrobe: ['The top of the wardrobe. Unreachable. Perfect.', 'I can judge everyone from up here.'], bookshelf: ['Top shelf. I am literature now.', 'I will knock exactly one book off.'], sofa: ['This is MY couch. You may sit on the edge.', 'Fourteen hours of sleep. Productive day.'], bed: ['Your side of the bed is my side now.', 'The pillow is warmer when it is yours.'],
    catbed: ['This bed is mine now. You may visit.', 'A fancy bed. I wanted the box. Fine.'], cushion: ['Floor cushion acquired.', 'Perfect loaf spot.'],
    fire: ['Toasty. Do not move me. Ever.', 'I am ninety percent warm fur now.'],
    pool: ['Eight ball, corner pocket. After my nap.', 'This felt was clearly made for me.'],
    table: ['Tables are just beds with legs.', 'I am the centrepiece now.'], desk: ['Your keyboard is warm. Sleeping on it.', 'Your emails can wait. My nap cannot.'], tv: ['Best seat in the house. Right by the TV.', 'Nothing good on. Napping instead.'],
    chair: ['You stood up. It is my chair now.', 'Warm chair, no human. Perfect.'] };
  function arrive(c) { c.state = 'sleep'; c.t = 0; c.vx = c.vy = 0;
    if (quipCool < 0 && Math.random() < 0.5) { const t = c.spot.tag, k = { round: 'table', dining: 'table', coffee: 'table', island: 'table', dresser: 'table' }[t] || t; E.say(c.x, c.y - 10, U.pick(NAP[k] || NAP.sofa), 2.8); quipCool = 5; } }
  function startVisit(c) { // the cat tree (allowed), the plant (nibbling) or the end of an armrest (very much not allowed)
    const opts = [];
    for (const p of props) if (p.kind === 'tree' || p.kind === 'plant') { const dr = doorOf(p, c.x, c.y); if (dr) opts.push({ x: dr[0], y: dr[1], fx: p.x, fy: p.y, what: p.kind }); }
    for (const s of scratch) if (nav.free(s.x, s.y)) opts.push({ x: s.x, y: s.y, fx: s.fx, fy: s.fy, what: 'furn', p: s.p });
    const o = opts.filter((v) => !cats.some((q) => q !== c && q.visit && (U.dist(q.visit.fx, q.visit.fy, v.fx, v.fy) < 60 || U.dist(q.visit.x, q.visit.y, v.x, v.y) < 70))); // one cat per thing if (!o.length) return false;
    c.visit = U.pick(o); c.state = 'visit'; c.path = null; c.t = 0; return true;
  }
  const terrain = U.terrain(E, (g, icons) => { build(g, icons); buildNav(); });

  function drawCat(g, c) {
    const sp = Math.hypot(c.vx, c.vy), cs = Math.cos(c.a), t = E.time + c.ph * 0.07 + c.seed, C = CatRig.coats[c.f];
    if (cs > 0.2) c.face = 1; else if (cs < -0.2) c.face = -1; else c.face = c.face || 1;
    const puff = c.puff > 0 ? 1 + 0.18 * Math.min(1, c.puff * 2) : 1, leap = c.pounce > 0 ? Math.sin(c.pounce * Math.PI) : 0;
    let anim = 'sit', at = t, face = c.face, k = puff, y = c.y + 12, toy = false;
    if (c.state === 'sleep') { anim = (E.time + c.seed * 3) % 17 < 4 ? 'purr' : 'sleep'; if (c.spot && c.spot.in && c.spot.tag !== 'tree') k *= 0.84; }
    else if (leap > 0 || c.state === 'hop' || c.state === 'down') { anim = 'air'; y -= leap * 16; }
    else if (c.state === 'act' && c.visit) { anim = c.visit.what === 'plant' ? 'knead' : 'scratch'; face = c.visit.fx < c.x ? -1 : 1; }
    else if (sp > 150) { anim = 'run'; at = c.ph / 14; } // after the mouse or the dot, or fleeing the dog: a real sprint
    else if (sp > 18) { anim = 'trot'; at = c.ph / (9 * C.speed); } // paws keep step with the ground
    else if (c.state === 'chase' || c.state === 'hunt') anim = 'crouch';
    else if (c.state === 'idle') { anim = c.idle; toy = anim === 'play'; }
    art.cat(g, c.f, anim, at, c.x, y, face, k, c.seed, toy);
  }

  // ------------------------------------------------------------ big event: the dog gets in
  // The dog walks on its own nav grid with a much bigger margin (icons + furniture + the edges), so its whole body stays on
  // bare floor. It comes in through a "door" on the left or right edge and leaves the same way.
  const DS = 1.45, DOG_R = 86; // drawing scale; body clearance
  function buildDogNav() {
    const live = E.icons.filter((i) => i.grow > 0.3), fh = floorH();
    return U.navGrid(E.w, fh, 20, (x, y) => x < 46 || y < 46 || x > E.w - 46 || y > fh - 50 || U.onIcon(live, x, y, DOG_R + 34) || pieces.some((p) => inPiece(p, x, y, DOG_R)) || props.some((p) => Math.hypot(x - p.x, y - p.y) < DOG_R + p.r + 6) || U.dist(x, y, vac.x, vac.y) < 130);
  }
  function pickDoor(prefSide) {
    for (let k = 0; k < 80; k++) { const side = k < 40 && prefSide ? prefSide : (Math.random() < 0.5 ? -1 : 1), y = U.rand(80, floorH() - 90), x = side < 0 ? 60 : E.w - 60; if (dogNav.free(x, y) && dogNav.free(x - side * 40, y) && !U.onIcon(E.icons, side < 0 ? 20 : E.w - 20, y, DOG_R)) return { side, x, y }; }
    return null;
  }
  function startDog() {
    dogNav = buildDogNav(); let free = 0; for (const b of dogNav.blocked) if (!b) free++;
    if (free < 80) { dogNav = null; return false; } // crowded desktop: no room for a dog today
    { const dr = pickDoor(); if (dr) { const { side, x, y } = dr;
      dog = { x: side < 0 ? -150 : E.w + 150, y, door: [x, y], side, a: side < 0 ? 0 : Math.PI, state: 'enter', vx: 0, vy: 0, ph: 0, wag: 0, t: 0, stops: 3 + ((Math.random() * 2) | 0), tx: 0, ty: 0, zT: 0 };
      return true; } }
    dogNav = null; return false;
  }
  function updDog(dt, steer) {
    dogT -= dt; dogAsked -= dt;
    if (!dog && dogT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) dogT = 3; // icons still arriving: wait
    if (!dog && dogT < 0) { dogT = startDog() ? U.rand(130, 210) : dogAsked > 0 ? 0.25 : 15; if (dog) dog.navV = terrain.version; if (dog) { const sleepers = cats.filter((c) => c.state === 'sleep'); for (const c of cats) { if (c.state === 'sleep') c.puff = 2.5; else { c.state = 'walk'; c.scared = 4; } } if (quipCool < 0) { E.say(dog.door[0], dog.y - 40, U.pick(['DOG! Code red! Everybody to your beds!', 'Who left the door open?! It is the DOG!', 'Act natural. Act like a cushion.']), 2.6); quipCool = 5; } void sleepers; } }
    const d = dog; if (!d) return; d.t += dt; d.wag += dt * (d.state === 'nap' ? 2 : 14);
    if (d.navV !== terrain.version) { d.navV = terrain.version; dogNav = buildDogNav(); d.path = null; // the icons moved: new map; if it is now in the way, it heads home
      if (d.state !== 'enter' && d.state !== 'exit') { if (!dogNav.free(d.x, d.y)) { [d.x, d.y] = dogNav.nearestFree(d.x, d.y); } if (d.state === 'nap' || d.state === 'roam') { d.state = 'home'; d.t = 0; } const dr = pickDoor(d.side); if (dr) { d.door = [dr.x, dr.y]; d.side = dr.side; } else d.gone = 1; }
      else if (U.onIcon(E.icons, d.x, d.y, DOG_R) || U.onIcon(E.icons, d.door[0], d.door[1], DOG_R)) d.gone = 1; } // caught between moving icons at the door: it slips out of sight
    if (d.gone) { d.gone -= dt * 2; if (d.gone <= 0) { dog = null; dogNav = null; } return; }
    const walkTo = (tx, ty, top) => { const cn = nav; nav = dogNav; const r = steer(d, tx, ty, top, 5, null, 0); nav = cn; return r; };
    if (d.state === 'enter' || d.state === 'exit') {
      const [gx, gy] = d.state === 'enter' ? d.door : [d.side < 0 ? -160 : E.w + 160, d.y], dd = U.dist(d.x, d.y, gx, gy);
      if (U.onIcon(E.icons, d.x + Math.sign(gx - d.x) * 60, d.y, DOG_R * 0.7)) { d.gone = 1; return; }
      d.vx = (gx - d.x) / (dd || 1) * 130; d.vy = (gy - d.y) / (dd || 1) * 130; d.x += d.vx * dt; d.y += d.vy * dt;
      if (dd < 6) { if (d.state === 'enter') { d.state = 'roam'; [d.tx, d.ty] = dogNav.randomFree(); d.t = 0; } else { dog = null; dogNav = null; return; } }
    } else if (d.state === 'roam') {
      const r = walkTo(d.tx, d.ty, 150);
      if (r < 26 || d.t > 9) { d.t = 0; d.stops--; d.sniff = 1.2;
        if (d.stops <= 0) { d.state = 'nap'; d.napT = U.rand(9, 13); d.vx = d.vy = 0; if (quipCool < 0) { E.say(d.x, d.y - 40, U.pick(['Best. Room. Ever. Nap time.', 'I smelled every corner. I need a lie down.', 'Wake me up if anyone says walkies.']), 2.6); quipCool = 5; } }
        else { const y = yarns.find((q) => dogNav.free(q.x, q.y)); if (y && Math.random() < 0.5) { d.tx = y.x; d.ty = y.y; } else [d.tx, d.ty] = dogNav.randomFree(); if (quipCool < 0 && Math.random() < 0.35) { E.say(d.x, d.y - 40, U.pick(['Hi cats! Wanna be friends? Wanna be friends? Wanna be-', 'Something in here smells like fish and judgement.', 'Is that a ball? Is it MY ball? Everything is my ball.']), 2.6); quipCool = 5; } }
      }
      if (d.sniff > 0) { d.sniff -= dt; d.vx *= 0.9; d.vy *= 0.9; }
    } else if (d.state === 'nap') {
      d.vx = d.vy = 0; d.napT -= dt; d.zT -= dt; if (d.zT < 0) { d.zT = 1.4; zs.push({ x: d.x + 30 * (d.face || 1), y: d.y - 34, t: 0 }); }
      if (d.napT < 0) { d.state = 'home'; d.t = 0; }
    } else if (d.state === 'home') { if (walkTo(d.door[0], d.door[1], 150) < 20) { d.state = 'exit'; } else if (d.t > 25) d.gone = 1; } // stuck: slips away instead of cutting across
    const sp = Math.hypot(d.vx, d.vy); if (sp > 10) d.a = U.turn(d.a, Math.atan2(d.vy, d.vx), 6 * dt); d.ph += dt * Math.min(16, sp * 0.09);
    // the dog nudges the yarn about, and nobody (cat or dog) ever overlaps
    for (const y of yarns) { const dd = U.dist(d.x, d.y, y.x, y.y); if (dd < 60) { y.vx += (y.x - d.x) / (dd || 1) * 160; y.vy += (y.y - d.y) / (dd || 1) * 160; } }
    for (const c of cats) { if (c.state === 'sleep') continue; const dx = c.x - d.x, dy = c.y - d.y, dd = Math.hypot(dx, dy) || 0.01, MIN = 120; if (dd < MIN) { const nx = c.x + dx / dd * (MIN - dd), ny = c.y + dy / dd * (MIN - dd); if (nav.free(nx, ny)) { c.x = nx; c.y = ny; } c.scared = Math.max(c.scared || 0, 1.5); } }
    for (const mo of mice) { const dd = U.dist(mo.x, mo.y, d.x, d.y); if (dd < 70 && !mo.home && holes.length) { mo.home = holes.reduce((a, b) => (U.dist(a.x, a.y, mo.x, mo.y) < U.dist(b.x, b.y, mo.x, mo.y) ? a : b)); mo.path = null; } }
  }
  function drawDog(g, d, t) {
    const cs = Math.cos(d.a), sn = Math.sin(d.a), sp = Math.hypot(d.vx, d.vy); if (cs > 0.25) d.face = 1; else if (cs < -0.25) d.face = -1; else d.face = d.face || (d.side < 0 ? 1 : -1);
    let pose = 'walk', ph = d.ph;
    if (d.state === 'nap') { pose = d.t < 1.8 || d.napT < 1.4 ? 'lie' : 'sleep'; ph = t * 1.6; } // lies down, dozes off, wakes
    else if (d.sniff > 0) { pose = d.stops % 2 ? 'sit' : 'sniff'; ph = t * (pose === 'sit' ? 7 : 12); }
    else if (sp <= 8) { pose = 'sit'; ph = t * 5; }
    else if (Math.abs(sn) > 0.8) pose = sn > 0 ? 'front' : 'back';
    g.globalAlpha = d.gone ? Math.max(0, d.gone) : 1;
    art.dog(g, pose, ph, d.x, d.y + 30, d.face);
    g.globalAlpha = 1;
  }
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); updSun(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt;
    const active = m.power > 0.5 && Math.hypot(m.vx, m.vy) > 25; idle = active ? 0 : idle + dt; const dogUp = !!dog && dog.state !== 'nap', laser = m.power > 0.3 && idle < 7 && !dogUp;
    dotT -= dt; if (laser && dotT < 0) { sparks.push({ x: m.x, y: m.y, t: 0 }); dotT = 0.05; } for (let i = sparks.length - 1; i >= 0; i--) { sparks[i].t += dt; if (sparks[i].t > 0.35) sparks.splice(i, 1); }
    if (!nav) buildNav();
    // mouse holes in the skirting (screen edges), never behind an icon or the taskbar
    if (!holes.length && nav) placeHoles();
    const sep = (c, list, R) => { let sx = 0, sy = 0; for (const o of list) { if (o === c) continue; const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy); if (d < R && d > 0.01) { const k = 1 - d / R; sx += dx / d * k; sy += dy / d * k; } } return [sx, sy]; };
    // steer a walker along an A* path to (tx, ty): arrive gently, keep apart from the others, never step onto an icon.
    // Returns the distance to the goal (+999 while not yet on the last leg).
    const steer = (c, tx, ty, top, accel, others, sepR) => {
      c.repath = (c.repath || 0) - dt;
      if (!c.path || c.repath < 0 || Math.hypot(tx - c.gx, ty - c.gy) > 40) { c.path = nav.path(c.x, c.y, tx, ty); c.pi = 0; c.gx = tx; c.gy = ty; c.repath = 0.6; }
      while (c.pi < c.path.length - 1 && Math.hypot(c.path[c.pi][0] - c.x, c.path[c.pi][1] - c.y) < 22) c.pi++;
      const [wx, wy] = c.path[c.pi], dx = wx - c.x, dy = wy - c.y, d = Math.hypot(dx, dy) || 1, last = c.pi === c.path.length - 1;
      const sp = last ? Math.min(top, d * 3) : top; let vx = dx / d * sp, vy = dy / d * sp;
      if (others) { const [sx, sy] = sep(c, others, sepR); vx += sx * top * 1.4; vy += sy * top * 1.4; }
      // stall guard: no progress for a while (someone napping in the way) -> sidestep for a moment
      const gd = Math.hypot(tx - c.x, ty - c.y); if (c.best == null || gd < c.best - 8 || Math.hypot(tx - c.gx, ty - c.gy) > 1) { c.best = gd; c.stall = 0; } else c.stall += dt;
      if (c.stall > 1.2 && gd > 30) { c.side = c.side || (Math.random() < 0.5 ? -1 : 1); vx += -dy / d * top * c.side; vy += dx / d * top * c.side; if (c.stall > 2.2) { c.stall = 0; c.best = gd; c.side = 0; c.path = null; } }
      const k = Math.min(1, accel * dt); c.vx += (vx - c.vx) * k; c.vy += (vy - c.vy) * k;
      const v = Math.hypot(c.vx, c.vy); if (v > top * 1.15) { c.vx *= top * 1.15 / v; c.vy *= top * 1.15 / v; }
      const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt; // slide along walls instead of walking into an icon
      if (nav.free(nx, ny) || !nav.free(c.x, c.y)) { c.x = nx; c.y = ny; } else if (nav.free(nx, c.y)) { c.x = nx; c.vy *= 0.5; } else if (nav.free(c.x, ny)) { c.y = ny; c.vx *= 0.5; }
      else { const v2 = Math.max(30, Math.hypot(c.vx, c.vy)), px = c.x + dx / d * v2 * dt, py = c.y + dy / d * v2 * dt; // pushed into a corner: follow the bare path line,
        if (nav.free(px, py)) { c.x = px; c.y = py; c.vx = dx / d * v2; c.vy = dy / d * v2; }
        else { const cc = nav.cell, mx = (Math.floor(c.x / cc) + 0.5) * cc, my = (Math.floor(c.y / cc) + 0.5) * cc; c.x += (mx - c.x) * Math.min(1, dt * 8); c.y += (my - c.y) * Math.min(1, dt * 8); c.vx *= 0.3; c.vy *= 0.3; c.path = null; } } // else re-centre on its own free cell
      c.x = U.clamp(c.x, 4, W - 4); c.y = U.clamp(c.y, 4, floorH() - 4);
      return Math.hypot(tx - c.x, ty - c.y) + (last ? 0 : 999);
    };
    // mice: one (sometimes two) pops out of a hole. A mouse is FASTER than any cat; cats only get close by cornering it.
    mouseT -= dt; if (mouseT < 0 && !mice.length && holes.length) { mouseT = U.rand(22, 40); const h0 = U.pick(holes); for (let k = 0; k < (Math.random() < 0.3 ? 2 : 1); k++) { const [wx, wy] = nav.randomFree(); mice.push({ x: h0.x, y: h0.y + k * 6, vx: 0, vy: 0, a: Math.atan2(wy - h0.y, wx - h0.x), home: null, life: U.rand(10, 16), t: 0, wx, wy, ph: Math.random() * 6, said: false, path: null }); }
      if (quipCool < 0) { E.say(h0.x, h0.y - 16, U.pick(['I am just popping out for a little cheese.', 'Nobody tell the cats I am here, okay?', 'I pay no rent and I fear no cat.']), 2.6); quipCool = 4; } }
    const awake = cats;
    for (let i = mice.length - 1; i >= 0; i--) { const mo = mice[i]; mo.t += dt; mo.ph += dt * 30;
      let near = null, nd = 1e9; for (const c of cats) if (c.state === 'hunt') { const d = U.dist(c.x, c.y, mo.x, mo.y); if (d < nd) { nd = d; near = c; } }
      const scared = near && nd < 190;
      // run for the hole that is close to the mouse but far from the cat
      if ((scared || mo.t > mo.life) && !mo.home) { let best = null, bs = 1e9; for (const h of holes) { const sc = U.dist(mo.x, mo.y, h.x, h.y) - (near ? U.dist(near.x, near.y, h.x, h.y) * 0.9 : 0); if (sc < bs) { bs = sc; best = h; } } mo.home = best; mo.path = null; }
      if (!mo.home && U.dist(mo.x, mo.y, mo.wx, mo.wy) < 30) [mo.wx, mo.wy] = nav.randomFree();
      const tx = mo.home ? mo.home.x + mo.home.side * 12 : mo.wx, ty = mo.home ? mo.home.y : mo.wy;
      steer(mo, tx, ty, scared ? 330 : 150, scared ? 14 : 6, null, 0);
      if (Math.hypot(mo.vx, mo.vy) > 5) mo.a = U.turn(mo.a, Math.atan2(mo.vy, mo.vx), 14 * dt);
      if (scared && !mo.said && quipCool < 0 && Math.random() < dt * 2) { mo.said = true; E.say(mo.x, mo.y - 18, U.pick(['Not today, whiskers!', 'Apparently today is cardio day.', 'I have a family! I do not, but still!', 'You will never catch me, fuzzball.']), 2.2); quipCool = 4; }
      if (mo.home && (U.dist(mo.x, mo.y, mo.home.x + mo.home.side * 12, mo.home.y) < 36 || (mo.path && mo.pi === mo.path.length - 1 && U.dist(mo.x, mo.y, mo.path[mo.pi][0], mo.path[mo.pi][1]) < 12))) { mice.splice(i, 1); const c = near || cats.find((q) => q.state === 'hunt'); if (c && quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['I let it go. On purpose, obviously.', 'Next time, mouse. Next time.', 'I was not even trying, for the record.']), 2.6); quipCool = 4; } } }
    for (const c of cats) {
      if (c.state === 'down') { /* mid-jump: finish it first */ }
      else if (!laser) { if (mice.length && c.state !== 'hunt' && (c.state !== 'sleep' || Math.random() < dt * 0.35)) { if (c.state === 'sleep' && quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['Wait... do I smell a mouse?', 'My ancestors are calling me to the hunt.', 'Nap cancelled. We are hunting now.']), 2.2); quipCool = 3; } c.state = 'hunt'; c.spot = null; c.path = null; } else if (!mice.length && c.state === 'hunt') { c.state = 'walk'; c.t = 0; [c.tx, c.ty] = nav.randomFree(); } }
      else if (c.state === 'hunt' && quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['Mouse? What mouse? THE DOT!', 'Priorities: dot first, mouse later.', 'The red dot outranks every mouse.']), 2.2); quipCool = 3; }
      c.t += dt; c.scared = (c.scared || 0) - dt; c.puff = Math.max(0, (c.puff || 0) - dt); c.tail += dt * (c.state === 'chase' || c.state === 'hunt' ? 12 : 3); c.pounce = Math.max(0, c.pounce - dt * 2.2); c.pcd = (c.pcd || 0) - dt;
      if (laser && c.state !== 'down') { if (c.state === 'sleep') { c.spot = null; if (quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['Wait. WHAT was that?', 'Zoomies engaged. The furniture is in danger.', 'The dot has returned!']), 2); quipCool = 3; } } if (c.state !== 'chase') c.path = null; c.state = 'chase'; c.spot = null; c.visit = null; }
      else if (!laser && c.state === 'chase') { c.state = 'walk'; c.t = 0; [c.tx, c.ty] = nav.randomFree(); }
      if (c.state !== 'sleep' && c.state !== 'hop' && c.state !== 'down' && !nav.free(c.x, c.y)) { // still up on the furniture: jump down first
        const d = doorOn(c.x, c.y, c.x, c.y); if (d) { c.after = c.state; c.state = 'down'; c.t = 0; c.hx = c.x; c.hy = c.y; [c.lx, c.ly] = d; c.pounce = 1; c.a = Math.atan2(d[1] - c.y, d[0] - c.x); c.vx = c.vy = 0; } }
      if (c.state === 'down') { const q = Math.min(1, c.t / 0.4); c.x = U.lerp(c.hx, c.lx, q); c.y = U.lerp(c.hy, c.ly, q); c.path = null; if (q >= 1) { c.state = 'walk'; c.t = 0; c.spot = null; [c.tx, c.ty] = nav.randomFree(); } continue; }
      const idx = cats.indexOf(c);
      if (c.state === 'hunt') {
        let tgt = mice[0]; for (const mo of mice) if (U.dist(mo.x, mo.y, c.x, c.y) < U.dist(tgt.x, tgt.y, c.x, c.y)) tgt = mo; if (!tgt) { c.state = 'walk'; continue; }
        // aim a little ahead of the mouse, each cat from its own side, so they fan out instead of queueing
        const lead = Math.min(0.5, U.dist(c.x, c.y, tgt.x, tgt.y) / 400), fan = (idx - 2) * 26;
        steer(c, tgt.x + tgt.vx * lead + fan, tgt.y + tgt.vy * lead - fan * 0.5, c.pounce > 0 ? 300 : 215, 7, awake, 70);
        if (U.dist(c.x, c.y, tgt.x, tgt.y) < 80 && c.pcd < 0) { c.pounce = 1; c.pcd = 1.6; }
      } else if (c.state === 'chase') {
        const fan = (idx - 2) * 18;
        const d = steer(c, m.x + fan, m.y + Math.abs(fan) * 0.4, 340, 9, awake, 66);
        if (d < 60 && c.pcd < 0 && Math.random() < dt * 5) { c.pounce = 1; c.pcd = 1.2; if (quipCool < 0 && Math.random() < 0.4) { E.say(c.x, c.y - 10, U.pick(['Got it! I had it. Where did it go?', 'The dot is a lie and I will chase it forever.', 'I regret nothing. Except the vase.']), 2.4); quipCool = 3.5; } }
      } else if (c.state === 'walk') {
        if (dogUp) { // DOG! hide: the box, the basket and the cat tree are the best hideouts, then the nearest cushion
          const free = spots.filter((sp) => usable(c, sp));
          if (free.length) { const sc = (sp) => U.dist(sp.x, sp.y, c.x, c.y) - (sp.in ? 500 : 0); c.spot = free.reduce((a, b) => (sc(a) <= sc(b) ? a : b)); c.state = 'tobed'; c.path = null; c.door = null; c.scared = 4;
            if (c.spot.in && quipCool < 0 && Math.random() < 0.5) { E.say(c.x, c.y - 10, U.pick(['To the box! The dog cannot see the box.', 'Tactical retreat. Up the tree.', 'Hiding in the laundry. Genius plan.']), 2.4); quipCool = 4; } continue; } }
        if (c.tx == null || !nav.free(c.tx, c.ty)) [c.tx, c.ty] = nav.randomFree();
        const d = steer(c, c.tx, c.ty, 85, 4, awake, 70);
        if (d < 24 || c.t > 10) { c.t = 0; const roll = Math.random();
          const free = idle > 3 ? spots.filter((sp) => usable(c, sp)) : []; if (idle > 3 && sunOk() && !dogUp && !cats.some((o) => o !== c && o.spot === sun.spot)) free.push(sun.spot, sun.spot, sun.spot);
          if (free.length && roll < 0.62) { c.spot = U.pick(free); c.state = 'tobed'; c.path = null; c.door = null; }
          else if (roll < 0.8 && startVisit(c)) { /* off to scratch or nibble something */ }
          else if (roll < 0.93 && !dogUp) { c.state = 'idle'; c.idle = U.pick(IDLE); c.until = U.rand(3.5, 8); c.vx = c.vy = 0; c.path = null; } // wash, stretch, roll, knead, purr or bat a toy
          else { const y = yarns.find((q) => U.dist(q.x, q.y, c.x, c.y) < 260 && nav.free(q.x, q.y)); if (y && Math.random() < 0.4) { c.tx = y.x; c.ty = y.y; } else [c.tx, c.ty] = nav.randomFree(); } }
      } else if (c.state === 'idle') { c.vx = c.vy = 0; if (c.t > c.until || dogUp) { c.state = 'walk'; c.t = 0; [c.tx, c.ty] = nav.randomFree(); }
      } else if (c.state === 'tobed') {
        const sp = c.spot; if (!sp || (sp.ic && sp.ic.dying) || (sp.sun && (!sunOk() || dogUp))) { c.state = 'walk'; c.spot = null; continue; }
        let gx = sp.x, gy = sp.y;
        if (sp.in || sp.on) { if (!c.door) c.door = door(sp, c.x, c.y); if (!c.door) { c.state = 'walk'; c.spot = null; continue; } [gx, gy] = c.door; }
        const d = steer(c, gx, gy, c.scared > 0 ? 250 : 110, c.scared > 0 ? 9 : 5, awake, 60);
        if (d < 14) { if (sp.in || sp.on) { c.state = 'hop'; c.t = 0; c.hx = c.x; c.hy = c.y; c.door = null; c.pounce = 1; c.a = Math.atan2(sp.y - c.y, sp.x - c.x); } else arrive(c); }
      } else if (c.state === 'hop') { // a little jump into the box / basket or up onto the cat tree
        if (!c.spot) { c.state = 'walk'; continue; }
        const q = Math.min(1, c.t / 0.45); c.x = U.lerp(c.hx, c.spot.x, q); c.y = U.lerp(c.hy, c.spot.y, q); c.vx = c.vy = 0;
        if (q >= 1) arrive(c);
      } else if (c.state === 'visit') {
        const v = c.visit; if (!v) { c.state = 'walk'; continue; }
        const d = steer(c, v.x, v.y, 95, 5, awake, 60);
        if (d < 14) { c.state = 'act'; c.t = 0; c.vx = c.vy = 0;
          if (quipCool < 0) { quipCool = 4;
            if (v.what === 'furn') E.say(v.fx, v.fy - 20, U.pick(['NO! Not the ' + (v.p.kind === 'bed' ? 'bed' : v.p.kind === 'sofa' ? 'sofa' : 'furniture') + '!', 'HEY! We have a scratching post for that!', 'Stop that this instant!']), 2.2, '#ffd0d0');
            else E.say(c.x, c.y - 10, U.pick(v.what === 'plant' ? ['It is salad. I am healthy now.', 'This leaf looked at me funny.', 'Nom. Do not tell the human.'] : ['Sharpening my tools.', 'Scratching post approved. Couch also approved.', 'Claws: maintained.']), 2.4); }
        } else if (c.t > 12) { c.state = 'walk'; c.visit = null; }
      } else if (c.state === 'act') { // scratching (fast paws, sisal fluff) or nibbling the plant (slow head bobs)
        const v = c.visit; if (!v) { c.state = 'walk'; continue; } c.a = U.turn(c.a, Math.atan2(v.fy - c.y, v.fx - c.x), 6 * dt); c.vx = c.vy = 0;
        if (v.what !== 'plant' && Math.random() < dt * 6) fluff.push({ x: c.x + Math.cos(c.a) * 34, y: c.y + Math.sin(c.a) * 34, vx: U.rand(-30, 30), vy: U.rand(-40, 10), t: 0, c: v.what === 'furn' ? v.p.fab[2] : '#e2c58e' });
        if (c.t > 3.2) { if (v.what === 'furn' && quipCool < 0 && Math.random() < 0.6) { E.say(c.x, c.y - 10, U.pick(['I heard "more". Doing more.', 'It is called art. Look it up.', 'The couch had it coming.']), 2.4); quipCool = 4; }
          c.state = 'walk'; c.visit = null; c.t = 0; [c.tx, c.ty] = nav.randomFree(); }
      } else if (c.state === 'sleep') {
        const sp = c.spot;
        if (sp && sp.ic && sp.ic.dying) { c.state = 'walk'; c.spot = null; continue; }
        if (sp && sp.sun) { // the sunbeam keeps drifting: once it has slid off, the cat gets up and follows it
          if (dogUp || !sunOk()) { c.state = 'walk'; c.spot = null; continue; }
          if (U.dist(c.x, c.y, sun.x, sun.y) > 95) { if (quipCool < 0) { E.say(c.x, c.y - 10, U.pick(['The sun moved. Unacceptable.', 'Who moved the sun? I was using that.']), 2.4); quipCool = 4; } c.state = 'tobed'; c.path = null; continue; }
        } else if (sp) { c.x += (sp.x - c.x) * dt * 4; c.y += (sp.y - c.y) * dt * 4; }
        c.sleepZ -= dt; if (c.sleepZ < 0) { c.sleepZ = 1.2; zs.push({ x: c.x + 18, y: c.y - 24, t: 0 }); } c.vx = c.vy = 0;
      }
      if (c.state !== 'sleep') {
        const sp = Math.hypot(c.vx, c.vy); if (sp > 8) c.a = U.turn(c.a, Math.atan2(c.vy, c.vx), 8 * dt); c.ph += dt * Math.min(18, sp * 0.08);
        for (const y of yarns) { const d = U.dist(c.x, c.y, y.x, y.y); if (d < 30) { y.vx += (y.x - c.x) / (d || 1) * 120 + c.vx * 0.7; y.vy += (y.y - c.y) / (d || 1) * 120 + c.vy * 0.7; } }
      }
    }
    // hard rule: two cats never overlap (sleepers don't budge, walkers step aside, only onto free floor)
    for (let it = 0; it < 2; it++) for (let i = 0; i < cats.length; i++) for (let j = i + 1; j < cats.length; j++) {
      const a = cats[i], b = cats[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, MIN = 60; if (d >= MIN) continue;
      const wa = a.state === 'sleep' ? 0 : 1, wb = b.state === 'sleep' ? 0 : 1; if (!wa && !wb) continue;
      const push = (MIN - d) / (wa + wb), ux = dx / d, uy = dy / d;
      if (wa) { const nx = a.x - ux * push * wa, ny = a.y - uy * push * wa; if (nav.free(nx, ny)) { a.x = nx; a.y = ny; } }
      if (wb) { const nx = b.x + ux * push * wb, ny = b.y + uy * push * wb; if (nav.free(nx, ny)) { b.x = nx; b.y = ny; } }
    }
    updDog(dt, steer);
    for (const y of yarns) { { const nx = y.x + y.vx * dt, ny = y.y + y.vy * dt; if (nav && !nav.free(nx, ny) && nav.free(y.x, y.y)) { if (!nav.free(nx, y.y)) y.vx *= -0.6; if (!nav.free(y.x, ny)) y.vy *= -0.6; } else { y.x = nx; y.y = ny; } } y.vx *= 1 - dt * 1.2; y.vy *= 1 - dt * 1.2; y.rot += Math.hypot(y.vx, y.vy) * dt * 0.05; if (y.x < 15 || y.x > W - 15) { y.vx *= -0.7; y.x = U.clamp(y.x, 15, W - 15); } if (y.y < 15 || y.y > floorH() - 20) { y.vy *= -0.7; y.y = U.clamp(y.y, 15, floorH() - 20); } if (Math.hypot(y.vx, y.vy) > 10 || y.trail.length === 0) y.trail.push({ x: y.x, y: y.y }); if (y.trail.length > 70) y.trail.shift(); }
    { const v = vac; v.said -= dt; if (v.turn > 0) { v.turn -= dt; v.a += 2.2 * dt; } else { const nx = v.x + Math.cos(v.a) * 38 * dt, ny = v.y + Math.sin(v.a) * 38 * dt; const hit = (dog && U.dist(nx, ny, dog.x, dog.y) < 145) || nx < 52 || ny < 52 || nx > W - 52 || ny > floorH() - 56 || U.onIcon(E.icons, nx, ny, 50) || U.onIcon(E.icons, nx, ny - 44, 46) || pieces.some((p) => solid(p, nx, ny, 46)) || props.some((p) => Math.hypot(nx - p.x, ny - p.y) < p.r + 32 && Math.hypot(nx - p.x, ny - p.y) < Math.hypot(v.x - p.x, v.y - p.y)) || cats.some((c) => c.state === 'sleep' && c.spot && c.spot.sun && Math.hypot(nx - c.x, ny - c.y) < 78); if (hit) { v.turn = U.rand(0.6, 1.6); if (v.said < 0 && Math.random() < 0.3) { E.say(v.x, v.y - 30, U.pick(['This is my taxi. Five stars, no tip.', 'Recalculating... the chair is still there.', 'I am the driver now. Deal with it.']), 2); v.said = 10; } } else { v.x = nx; v.y = ny; } } }
    for (let i = fluff.length - 1; i >= 0; i--) { const f = fluff[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 60 * dt; if (f.t > 0.8) fluff.splice(i, 1); }
    for (let i = zs.length - 1; i >= 0; i--) { zs[i].t += dt; zs[i].y -= 14 * dt; zs[i].x += Math.sin(zs[i].t * 3) * 6 * dt; if (zs[i].t > 2.4) zs.splice(i, 1); }
  }

  // the shade between the lights, painted once per layout at quarter size (it is all soft edges) with a clear pool round each
  let dusk = null;
  function makeDusk() {
    const K = 0.25, c = dusk || document.createElement('canvas'); c.width = Math.max(1, Math.ceil(E.w * K)); c.height = Math.max(1, Math.ceil(E.h * K));
    const q = c.getContext('2d'); q.scale(K, K); q.fillStyle = 'rgba(24,10,26,.36)'; q.fillRect(0, 0, E.w, E.h); q.globalCompositeOperation = 'destination-out';
    for (const p of props) { const L = { fireplace: [0, 0, 560, 1], lamp: [0, -90, 390, 0.95], tv: [0, -45, 315, 0.7], tank: [0, -30, 180, 0.7] }[p.kind]; if (!L) continue;
      const x = p.x + L[0], y = p.y + L[1], gr = q.createRadialGradient(x, y, 0, x, y, L[2]); gr.addColorStop(0, `rgba(0,0,0,${L[3]})`); gr.addColorStop(0.45, `rgba(0,0,0,${L[3] * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - L[2], y - L[2], L[2] * 2, L[2] * 2); }
    dusk = c;
  }
  // haze round every light: a bright bloom close in and a wide soft veil, breathing slowly (cached glow sprites only)
  function drawHaze(g, t) {
    if (dusk) g.drawImage(dusk, 0, 0, E.w, E.h); // the corners sink into evening, the lit places stay bright
    g.save(); g.globalCompositeOperation = 'lighter';
    const slow = 1 + Math.sin(t * 0.7) * 0.04;
    for (const p of props) {
      if (p.kind === 'fireplace') { const fk = 1 + Math.sin(t * 8) * 0.04 + Math.sin(t * 13) * 0.03;
        U.glow(g, p.x, p.y - 40, 120 * fk, 'rgba(255,170,70,A)', 0.3); U.glow(g, p.x, p.y - 20, 270 * fk, 'rgba(255,135,50,A)', 0.2); U.glow(g, p.x, p.y + 10, 460 * slow, 'rgba(255,120,45,A)', 0.11);
        for (const [dx, dy] of [[-112, -208], [-96, -200]]) U.glow(g, p.x + dx, p.y + dy, 34 + Math.sin(t * 9 + dx) * 3, 'rgba(255,215,120,A)', 0.55); }
      else if (p.kind === 'lamp') { U.glow(g, p.x, p.y - 126, 76, 'rgba(255,226,160,A)', 0.4); U.glow(g, p.x, p.y - 112, 190 * slow, 'rgba(255,200,115,A)', 0.22); U.glow(g, p.x, p.y - 60, 360 * slow, 'rgba(255,180,100,A)', 0.1); }
      else if (p.kind === 'tv') U.glow(g, p.x, p.y - 83, 188 + Math.sin(t * 5) * 4, 'rgba(130,200,255,A)', 0.17);
      else if (p.kind === 'tank') U.glow(g, p.x, p.y - 42, 108 * slow, 'rgba(110,225,235,A)', 0.17);
    }
    g.restore();
  }
  // everything that stands is painted back to front by where it touches the floor
  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    for (const y of yarns) { g.strokeStyle = y.c1; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.75; g.beginPath(); y.trail.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.globalAlpha = 1; }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    drawSun(g);
    for (const h0 of holes) art.hole(g, h0);
    const list = [], inside = new Set();
    for (const p of props) { const guests = cats.filter((c) => c.spot && c.spot.in === p && (c.state === 'sleep' || c.state === 'hop' || c.state === 'down'));
      for (const c of guests) inside.add(c);
      list.push([p.z, () => { art.prop(g, p, t); for (const c of guests) { drawCat(g, c); if (c.state === 'sleep') art.propFront(g, p); } }]); }
    for (const c of cats) if (!inside.has(c)) list.push([c.state === 'sleep' || c.state === 'hop' || c.state === 'down' ? c.y - 20 : c.y + 12, () => drawCat(g, c)]);
    for (const y of yarns) list.push([y.y + y.r, () => art.yarn(g, y)]);
    for (const mo of mice) list.push([mo.y + 4, () => art.mouse(g, mo)]);
    // the robot vacuum with the grey tabby riding it like a throne
    list.push([vac.y + 24, () => { art.vacuum(g, vac, t); const r = vac.rider; r.x = vac.x; r.y = vac.y - 18; r.a = vac.a; r.tail = t * 2; art.cat(g, r.f, 'sit', t, vac.x, vac.y - 2, 1, 0.9, 5); }]);
    if (dog) list.push([dog.y + 30, () => drawDog(g, dog, t)]);
    list.sort((a, b) => a[0] - b[0]); for (const [, f] of list) f();
    drawHaze(g, t);
    for (const f of fluff) { g.globalAlpha = 1 - f.t / 0.8; g.fillStyle = f.c; U.circle(g, f.x, f.y, 1.8); g.fill(); } g.globalAlpha = 1;
    g.font = '700 18px "Segoe UI", sans-serif'; g.textAlign = 'center'; for (const z of zs) { g.globalAlpha = Math.min(1, z.t * 3, (2.4 - z.t) * 2) * 0.9; g.fillStyle = '#fff'; g.strokeStyle = '#4b3a8a'; g.lineWidth = 3; g.strokeText('Z', z.x, z.y); g.fillText('Z', z.x, z.y); } g.globalAlpha = 1;
    if (m.power > 0.05) { for (const s of sparks) { g.globalAlpha = (1 - s.t / 0.35) * 0.5 * m.power; g.fillStyle = '#ff2a2a'; U.circle(g, s.x, s.y, 4 * (1 - s.t / 0.35)); g.fill(); } g.globalAlpha = m.power; U.glow(g, m.x, m.y, 36, 'rgba(255,30,30,A)', 0.8); g.fillStyle = '#ff1f1f'; U.circle(g, m.x, m.y, 6 + Math.sin(t * 40) * 0.8); g.fill(); g.fillStyle = '#fff'; U.circle(g, m.x, m.y, 2.2); g.fill(); g.globalAlpha = 1; }
  }
  function click(x, y) { for (const c of cats) { c.pounce = 1; c.pcd = 1; c.path = null; if (c.state !== 'chase' && c.state !== 'hunt') c.state = 'walk'; c.spot = null; c.visit = null; c.door = null; c.tx = x; c.ty = y; c.t = 0; } idle = 0; E.say(x, y, U.pick(['A treat?! No? Then why do you even exist?', 'Pspspsps works on me and I hate that.', 'This is 3 a.m. energy, now in daytime.']), 1.8); }
  return { dbg: () => ({ cats, mice, dog, dogNav, vac, props, pieces, summon(k) { if (k === 'mouse') mouseT = 0; if (k === 'dog') { dogT = 0; dogAsked = 8; } } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

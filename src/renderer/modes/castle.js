'use strict';
// MEGA CASTLE - side cutaway of a huge magical castle on a cliff at night. Every icon group is a room cut into the
// castle; its kind follows the group size (great hall, library, potions classroom, greenhouse, kitchens, owlery) and
// its place (the highest small room is the observatory, a low one at the bottom the dungeon). Each room has side
// alcoves for tall furniture, a floor strip under the icon labels for tables and desks, and a band above the icons
// for candles and portraits, so nothing is ever drawn over an icon. Rooms are joined by corridors, stair flights and
// switchback shafts that are checked against every other room; the stone body, curtain walls and cone-roofed towers
// are generated around them and rebuilt whenever the icons move.
// Life: robed students walk between rooms, ghosts drift through walls, portrait sitters visit each other, owls fly to
// the owlery, a cat and a caretaker with a lantern patrol. Cursor = a young wizard on a broom (the wand tip is the pointer; banks as it flies, bristles shed sparkles), click =
// a spell at the wand tip, in turn: a flame bloom, a frost nova, a lightning fork, a firework rocket.
Modes.castle = function (E) {
  const TAU = U.TAU, WALL = 14, HEAD = 40, PAD_S = 72, PAD_T = 58, PAD_B = 42;
  const HOUSE = ['#c0392b', '#1f8a4c', '#2e5fa8', '#d4a017'];
  const ROOF = [['#3b4f8a', '#2c3c6c'], ['#6a3a7a', '#4e2a5c'], ['#2f6a6a', '#22504f'], ['#8a3a3a', '#682a2a']];
  let bg = null, bgKey = '', rooms = [], routes = [], towers = [], castleL = 0, castleR = 0, skyTop = null;
  let candles = [], fires = [], cauldrons = [], frames = [], swings = [], scopes = [], orreries = [], perches = [], flags = [], shelves = [], snaps = [], ladles = [], ladders = [];
  let spells = []; const rider = { dir: 1, bank: 0, ph: 0, cast: 0, next: 0, col: '#b8323a' };
  let walkers = [], ghosts = [], owls = [], books = [], puffs = [], sparks = [], trail = [], bursts = [], rockets = [], bolts = [], drips = [];
  let farWiz = [], farT = 4;
  let quipCool = 5, tinyT = 3, bigT = 35, dragon = null, duel = null, fwShow = null, draft = null, version = -1, ghostT = 6, owlT = 8, starT = 7, shoot = null;
  const cliffY = (x) => E.h - 40 - Math.sin(x * 0.006 + 0.7) * 8 - Math.sin(x * 0.019) * 4;
  const ST = { hall: 'great hall', library: 'library', potions: 'potions classroom', greenhouse: 'greenhouse', kitchens: 'kitchens', owlery: 'owlery', observatory: 'observatory', dungeon: 'dungeon', dorm: 'sleeping chamber' };

  // ------------------------------------------------------------ backdrop: the storm coast (art in ../castle-art.js)
  function makeBg() {
    bgKey = E.w + 'x' + E.h;
    bg = U.cache(E.w, E.h, (g) => CastleArt.paint(g, E.w, E.h));
  }

  // ------------------------------------------------------------ layout: rooms around icon groups
  const box = (ic) => [ic.cx - 40, ic.cy - 34, ic.cx + 40, ic.cy + 64];
  // a room hugs its icons (pl/pr/pt = side and top padding); padding grows later wherever there is free space
  function mkRoom(icons, virt, pl = 12, pr = 12, pt = 26) {
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    if (virt) [bx0, by0, bx1, by1] = virt; else for (const ic of icons) { const b = box(ic); bx0 = Math.min(bx0, b[0]); by0 = Math.min(by0, b[1]); bx1 = Math.max(bx1, b[2]); by1 = Math.max(by1, b[3]); }
    const top = (E.safeTop || 0) + 8;
    const L = Math.max(6 + WALL, bx0 - pl), R = Math.min(E.w - 6 - WALL, bx1 + pr), T = Math.max(top + WALL, by0 - pt), F = Math.min(E.h - 6, by1 + PAD_B);
    const first = icons.length ? icons.slice().sort((a, b) => (a.id < b.id ? -1 : 1))[0] : null;
    return { icons, n: icons.length, virt: !!virt, vbox: virt, pl, pr, pt, bx0, by0, bx1, by1, L, T, R, F, cx: (L + R) / 2, seed: first ? first.seed : U.hash('v' + bx0 + ',' + by0), grow: icons.length ? Math.max(...icons.map((i) => i.grow)) : 1 };
  }
  function growRooms(rs) { // widen alcoves / raise ceilings into free space, keeping a double wall between rooms
    const GAP = WALL * 2 + 18, max = { pl: PAD_S, pr: PAD_S, pt: PAD_T };
    for (let round = 0; round < 18; round++) for (let i = 0; i < rs.length; i++) for (const k of ['pl', 'pr', 'pt']) {
      const rm = rs[i]; if (rm[k] >= max[k]) continue;
      const o = { pl: rm.pl, pr: rm.pr, pt: rm.pt }; o[k] = Math.min(max[k], o[k] + 4);
      const nr = mkRoom(rm.icons, rm.vbox, o.pl, o.pr, o.pt); if (nr.L === rm.L && nr.R === rm.R && nr.T === rm.T) continue;
      if (rs.some((q, j) => j !== i && hit(nr, q, GAP))) continue;
      if (E.icons.some((ic) => ic.grow > 0.05 && !rm.icons.includes(ic) && ic.cx + 42 > nr.L - WALL && ic.cx - 42 < nr.R + WALL && ic.cy + 68 > nr.T - WALL && ic.cy - 34 < nr.F + WALL)) continue;
      if (rm.force) nr.force = rm.force; rs[i] = nr;
    }
    return rs;
  }
  const hit = (a, b, m) => a.L - m < b.R && b.L - m < a.R && a.T - m < b.F && b.T - m < a.F;
  function layoutRooms(icons) {
    const live = icons.filter((i) => i.grow > 0.05);
    let groups = U.clusters(live, 112).map((c) => c.icons), list;
    if (!groups.length) { // empty desktop: a default castle
      const W = E.w, H = E.h, v = (x0, y0, x1, y1) => mkRoom([], [W * x0, H * y0, W * x1, H * y1]);
      return growRooms([v(0.38, 0.5, 0.62, 0.66), v(0.12, 0.44, 0.24, 0.62), v(0.72, 0.22, 0.8, 0.34), v(0.74, 0.54, 0.86, 0.66), v(0.42, 0.22, 0.52, 0.32)].map((rm, i) => Object.assign(rm, { force: ['hall', 'library', 'observatory', 'kitchens', 'owlery'][i] })));
    }
    for (let pass = 0; pass < 80; pass++) { // rooms that would touch become one room
      list = groups.map((gp) => mkRoom(gp)); let merged = false;
      outer: for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (hit(list[i], list[j], WALL * 2 + 6)) { groups[i] = groups[i].concat(groups[j]); groups.splice(j, 1); merged = true; break outer; }
      if (!merged) break;
    }
    return growRooms(groups.map((gp) => mkRoom(gp)));
  }
  function assignTypes(rs) {
    const PREF = (n) => n >= 9 ? ['library', 'hall', 'dorm', 'potions', 'kitchens'] : n >= 6 ? ['library', 'dorm', 'hall', 'potions', 'greenhouse', 'kitchens'] : n >= 4 ? ['dorm', 'potions', 'greenhouse', 'library', 'kitchens', 'dungeon'] : n === 3 ? ['greenhouse', 'kitchens', 'potions', 'owlery', 'observatory'] : n === 2 ? ['kitchens', 'owlery', 'greenhouse', 'dungeon', 'observatory'] : ['owlery', 'observatory', 'dungeon', 'kitchens', 'greenhouse'];
    const used = new Set();
    for (const rm of rs.slice().sort((a, b) => b.n - a.n || a.seed - b.seed)) { if (rm.force) { rm.type = rm.force; used.add(rm.type); continue; } const p = PREF(rm.n); rm.type = p.find((t) => !used.has(t)) || p[0]; used.add(rm.type); }
    if (rs.some((r) => r.force)) return;
    const swap = (rm, type) => { if (!rm || rm.type === type) return; const o = rs.find((q) => q.type === type); if (o) o.type = rm.type; rm.type = type; };
    if (rs.length >= 2) { const hi = rs.filter((r) => r.n <= 3).sort((a, b) => a.T - b.T)[0]; if (hi && hi.T < E.h * 0.45) swap(hi, 'observatory'); }
    if (rs.length >= 3) { const lo = rs.filter((r) => r.n <= 5 && r.type !== 'observatory').sort((a, b) => b.F - a.F)[0]; if (lo && lo.F > E.h * 0.72) swap(lo, 'dungeon'); }
  }
  // stone walk lines inside a room: is there room under the labels for people (and tables)?
  function finishRoom(rm) {
    rm.strip = rm.F - rm.by1 - 4; rm.walk = rm.strip >= 30;
    rm.al = { x0: rm.L + 6, x1: rm.bx0 - 8 }; rm.ar = { x0: rm.bx1 + 8, x1: rm.R - 6 }; rm.band = rm.by0 - 6 - (rm.T + 6);
  }

  // ------------------------------------------------------------ passages between rooms (validated)
  function zig(pts, xa, xb, y0, y1) { // switchback flights between xa and xb, from y0 down/up to y1
    let x = pts[pts.length - 1][0], y = y0, dir = Math.abs(x - xa) < Math.abs(x - xb) ? 1 : -1; const w = Math.abs(xb - xa), sg = Math.sign(y1 - y0);
    for (let k = 0; k < 40 && Math.abs(y1 - y) > 0.5; k++) { const step = Math.min(w * 0.78, Math.abs(y1 - y)), nx = x + dir * step / 0.78; y += sg * step; pts.push([nx, y]); if (Math.abs(y1 - y) > 0.5) { pts.push([nx, y]); } x = nx; dir = -dir; }
  }
  function routeOK(pts, A, B) {
    const top = (E.safeTop || 0) + 6;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 8));
      for (let k = 0; k <= n; k++) { const x = U.lerp(ax, bx, k / n), y = U.lerp(ay, by, k / n);
        if (x < 8 || x > E.w - 8 || y - HEAD - 4 < top || y > E.h - 2) return false;
        for (const rm of rooms) { if (rm === A || rm === B) continue; if (x > rm.L - WALL - 6 && x < rm.R + WALL + 6 && y > rm.T - WALL - 6 && y - HEAD < rm.F + WALL + 6) return false; }
        for (const rm of [A, B]) if (x > rm.L + 2 && x < rm.R - 2 && y > rm.T && y - HEAD < rm.F - 2 && !(Math.abs(y - rm.F) < 1)) return false;
        if (U.onIcon(E.icons, x, y - 20, 6)) return false; }
    }
    return true;
  }
  function routeBetween(A, B) {
    let flip = false; if (A.cx > B.cx) { [A, B] = [B, A]; flip = true; }
    const out = (pts) => (flip ? { pts: pts.slice().reverse(), a: B, b: A } : { pts, a: A, b: B });
    const cands = [];
    if (B.L - A.R > 2 * WALL && B.L - A.R <= 2 * WALL + 40 && Math.abs(B.F - A.F) < 4) cands.push([[A.R, A.F], [B.L, A.F]]);
    if (B.L - A.R > 2 * WALL + 40) { // side by side: corridor, a diagonal flight, or a switchback shaft in the gap
      const x0 = A.R, y0 = A.F, x3 = B.L, y3 = B.F, dy = y3 - y0, xa = x0 + WALL + 12, xb = x3 - WALL - 12, run = Math.abs(dy) / 0.78;
      if (Math.abs(dy) < 4) cands.push([[x0, y0], [x3, y0]]);
      else if (run <= xb - xa) { const m = (xa + xb) / 2; cands.push([[x0, y0], [m - run / 2, y0], [m + run / 2, y3], [x3, y3]]); }
      else if (xb - xa >= 46) { const p = [[x0, y0], [xa, y0]]; zig(p, xa, Math.min(xb, xa + 150), y0, y3); p.push([x3, y3]); cands.push(p); }
    }
    for (const side of [-1, 1]) { // stacked (or tight): a shaft on the outside of both rooms
      const wx = side < 0 ? Math.min(A.L, B.L) - WALL - 10 : Math.max(A.R, B.R) + WALL + 10, s1 = wx + side * 96;
      const dA = side < 0 ? A.L : A.R, dB = side < 0 ? B.L : B.R, p = [[dA, A.F], [wx, A.F]];
      zig(p, side < 0 ? s1 : wx, side < 0 ? wx : s1, A.F, B.F); p.push([dB, B.F]); cands.push(p);
    }
    for (const p of cands) if (routeOK(p, A, B)) return out(p);
    return null;
  }
  function linkRooms() {
    routes = []; const par = rooms.map((_, i) => i), f = (i) => (par[i] === i ? i : (par[i] = f(par[i])));
    const edges = []; for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) edges.push([Math.hypot(rooms[i].cx - rooms[j].cx, (rooms[i].F - rooms[j].F) * 1.6), i, j]);
    edges.sort((a, b) => a[0] - b[0]);
    for (const [, i, j] of edges) { if (f(i) === f(j)) continue; const rt = routeBetween(rooms[i], rooms[j]); if (!rt) continue; routes.push(rt); par[f(i)] = f(j); }
  }

  // ------------------------------------------------------------ castle body
  // Not one block of stone: every room is the top floor of its own KEEP (own stone tone, corner quoins, string courses,
  // a machicolated parapet and corner turrets). A high room overhangs a narrower tower shaft on corbelled braces, so
  // the night sky shows between the keeps. Wide passages are covered galleries carried on arcades, switchback stairs
  // get their own stair tower, and round towers stand in the gaps. Behind it all: a low curtain wall with battlements
  // and the hazy silhouette of more castle.
  let keeps = [], curtH = 160, bartizans = [];
  const curtTop = (x) => cliffY(x) - curtH;
  const STONE = [['#6e6c8a', '#4a4762'], ['#7a7190', '#524966'], ['#66708e', '#434b66'], ['#7c7388', '#554a5e'], ['#70708c', '#4a4a64']];
  const brace = (k, x) => (x < k.sx0 ? (x - k.x0) * 1.1 : x > k.sx1 ? (k.x1 - x) * 1.1 : 1e9);
  const keepHas = (k, x, y) => x >= Math.min(k.x0, k.sx0) && x <= Math.max(k.x1, k.sx1) && y >= k.top && ((x >= k.sx0 && x <= k.sx1) || y <= k.fy + brace(k, x));
  const inKeep = (x, y) => keeps.some((k) => keepHas(k, x, y));
  const solidAt = (x, y) => (x >= castleL && x <= castleR && y >= curtTop(x)) || inKeep(x, y);
  function floorBelow(x, y) { for (let yy = y; yy < E.h; yy += 3) if (solidAt(x, yy) || inRoom(x, yy, WALL)) return yy; return E.h; }
  function makeKeeps() {
    keeps = [];
    for (const rm of rooms) {
      const x0 = rm.L - WALL, x1 = rm.R + WALL, fy = rm.F + WALL - 4, w = x1 - x0, cx = (x0 + x1) / 2, tone = STONE[rm.seed % STONE.length];
      const high = fy < curtTop(cx) - 70, sw = high ? U.clamp(w * (0.5 + ((rm.seed >>> 4) % 4) * 0.07), Math.min(w, 120), w) : w;
      const off = high ? (((rm.seed >>> 7) % 3) - 1) * (w - sw) * 0.3 : 0;
      rm.frameC = tone[1];
      keeps.push({ x0, x1, top: rm.T - WALL, fy, sx0: cx - sw / 2 + off, sx1: cx + sw / 2 + off, room: rm, seed: rm.seed, tone });
    }
    for (const rt of routes) {
      const P = rt.pts, sl = []; for (let i = 1; i < P.length; i++) if (Math.abs(P[i][1] - P[i - 1][1]) > 2) sl.push([P[i - 1], P[i]]);
      rt.gal = []; rt.shaft = null;
      if (sl.length >= 2) { // switchback flights: a stair tower of their own
        let a = 1e9, b = -1e9, t = 1e9, f = -1e9; for (const [p, q] of sl) { a = Math.min(a, p[0], q[0]); b = Math.max(b, p[0], q[0]); t = Math.min(t, p[1], q[1]); f = Math.max(f, p[1], q[1]); }
        rt.shaft = { a, b }; const seed = U.hash('s' + Math.round(a) + ',' + Math.round(t));
        keeps.push({ x0: a - WALL - 4, x1: b + WALL + 4, sx0: a - WALL - 4, sx1: b + WALL + 4, top: t - HEAD - WALL, fy: f, stair: true, seed, tone: STONE[seed % STONE.length] });
      }
      for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; if (Math.hypot(bx - ax, by - ay) < 1) continue;
        if (rt.shaft && Math.min(ax, bx) >= rt.shaft.a - 1 && Math.max(ax, bx) <= rt.shaft.b + 1) continue;
        rt.gal.push([ax, ay, bx, by]); }
    }
  }
  function keepPath(g, k, dx = 0, dy = 0) {
    const bot = E.h + 4; g.beginPath(); g.moveTo(k.x0 + dx, k.top + dy); g.lineTo(k.x1 + dx, k.top + dy); g.lineTo(k.x1 + dx, k.fy + dy);
    if (k.sx1 < k.x1 - 1) g.lineTo(k.sx1 + dx, k.fy + (k.x1 - k.sx1) * 1.1 + dy); g.lineTo(k.sx1 + dx, bot); g.lineTo(k.sx0 + dx, bot);
    if (k.sx0 > k.x0 + 1) g.lineTo(k.sx0 + dx, k.fy + (k.sx0 - k.x0) * 1.1 + dy); g.lineTo(k.x0 + dx, k.fy + dy); g.closePath();
  }
  function ashlar(g, x0, x1, y0, y1, r, hgt = 16) {
    for (let y = y0, row = 0; y < y1; y += hgt, row++) { let x = x0 - (row % 2) * 17; while (x < x1) { const bw = 22 + r() * 28; g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.02 + r() * 0.05})` : `rgba(0,0,20,${0.03 + r() * 0.08})`; g.fillRect(x + 1, y + 1, bw - 2, hgt - 2); g.fillStyle = 'rgba(18,14,34,.4)'; g.fillRect(x, y, 1.2, hgt); x += bw; } g.fillStyle = 'rgba(18,14,34,.4)'; g.fillRect(x0, y, x1 - x0, 1.2); }
  }
  function archWin(g, x, y, w, h, lit) {
    g.fillStyle = '#1c1828'; g.beginPath(); g.moveTo(x - w / 2 - 2, y + h); g.lineTo(x - w / 2 - 2, y + w / 2); g.arc(x, y + w / 2, w / 2 + 2, Math.PI, 0); g.lineTo(x + w / 2 + 2, y + h); g.fill();
    if (lit) { const gl = g.createLinearGradient(0, y, 0, y + h); gl.addColorStop(0, '#ffe39a'); gl.addColorStop(1, '#f2a548'); g.fillStyle = gl; g.beginPath(); g.moveTo(x - w / 2, y + h - 1); g.lineTo(x - w / 2, y + w / 2); g.arc(x, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h - 1); g.fill(); g.fillStyle = 'rgba(70,35,10,.55)'; g.fillRect(x - 0.6, y + 2, 1.2, h - 2); g.fillRect(x - w / 2, y + h * 0.55, w, 1.2); U.glow(g, x, y + h / 2, h * 1.1, 'rgba(255,190,90,A)', 0.22); }
    g.fillStyle = 'rgba(230,225,245,.28)'; g.fillRect(x - w / 2 - 4, y + h, w + 8, 3);
  }
  const slit = (g, x, y) => { g.fillStyle = '#1c1828'; g.fillRect(x - 1.6, y, 3.2, 18); g.fillRect(x - 5, y + 7, 10, 2.6); };
  const freeFace = (x, y, m) => !inRoom(x, y, m) && !inPassage(x, y, m + 6) && !U.onIcon(E.icons, x, y, m);
  function drawKeep(g, k) {
    const r = U.rng(k.seed + 11), [c0, c1] = k.tone, bot = E.h + 4, x0 = Math.min(k.x0, k.sx0), x1 = Math.max(k.x1, k.sx1), dep = Math.max(k.sx0 - k.x0, k.x1 - k.sx1, 0) * 1.1, shTop = k.fy + dep;
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,6,24,.42)'; keepPath(g, k, -18, 12); g.fill(); g.restore(); // cast shadow (moon top-right)
    g.save(); keepPath(g, k); g.fillStyle = c0; g.fill(); g.clip();
    ashlar(g, x0, x1, k.top, bot, r);
    const lg = g.createLinearGradient(x0, 0, x1, 0); lg.addColorStop(0, 'rgba(8,6,28,.5)'); lg.addColorStop(0.45, 'rgba(8,6,28,.1)'); lg.addColorStop(0.92, 'rgba(200,210,255,0)'); lg.addColorStop(1, 'rgba(200,210,255,.16)'); g.fillStyle = lg; g.fillRect(x0, k.top, x1 - x0, bot - k.top);
    const vg = g.createLinearGradient(0, k.top, 0, bot); vg.addColorStop(0, 'rgba(10,8,30,0)'); vg.addColorStop(1, 'rgba(10,8,30,.35)'); g.fillStyle = vg; g.fillRect(x0, k.top, x1 - x0, bot - k.top);
    // corbelled braces under an overhang: deep shadow and stepped corbel stones
    for (const sd of [-1, 1]) { const ex = sd < 0 ? k.x0 : k.x1, ix = sd < 0 ? k.sx0 : k.sx1, ov = Math.abs(ix - ex); if (ov < 4) continue;
      g.fillStyle = 'rgba(6,4,20,.45)'; g.beginPath(); g.moveTo(ex, k.fy); g.lineTo(ix, k.fy + ov * 1.1); g.lineTo(ix, k.fy); g.closePath(); g.fill();
      for (let s = 0, n = Math.max(2, Math.round(ov / 16)); s < n; s++) { const u = s / n, x = U.lerp(ex, ix, u), y = k.fy + ov * 1.1 * u; g.fillStyle = c0; g.fillRect(Math.min(x, x - sd * 18), y, 18, 10); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(Math.min(x, x - sd * 18), y, 18, 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(Math.min(x, x - sd * 18), y + 8, 18, 2); } }
    // quoins along every vertical edge
    const quoins = (x, y0, y1, sd) => { for (let y = y0, i = 0; y < y1; y += 16, i++) { const qw = i % 2 ? 9 : 16; g.fillStyle = 'rgba(225,222,245,.14)'; g.fillRect(sd < 0 ? x : x - qw, y + 1, qw, 14); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(sd < 0 ? x : x - qw, y + 14, qw, 1.5); } };
    quoins(k.sx0, shTop, bot, -1); quoins(k.sx1, shTop, bot, 1); if (!k.stair) { quoins(k.x0, k.top, k.fy, -1); quoins(k.x1, k.top, k.fy, 1); }
    // windows on the shaft: rows of tall arched windows (most lit) with arrow slits between
    const sw = k.sx1 - k.sx0, nc = Math.max(1, Math.round(sw / 130));
    for (let y = shTop + 38, row = 0; y < cliffY((k.sx0 + k.sx1) / 2) - 70; y += 104, row++) for (let i = 0; i < nc; i++) {
      const x = nc === 1 ? (k.sx0 + k.sx1) / 2 : U.lerp(k.sx0 + 46, k.sx1 - 46, i / (nc - 1)); if (sw < 50 || !freeFace(x, y + 14, 22)) continue;
      if (k.stair || (row + i) % 3 === 2) slit(g, x, y + 6); else archWin(g, x, y, 13, 28, r() < 0.78);
    }
    g.restore();
    // string courses: a projecting moulded band at every floor of the shaft
    for (let y = shTop + 6; y < cliffY(k.sx0) - 50; y += 104) { if (!freeFace((k.sx0 + k.sx1) / 2, y, 6) || inRoom(k.sx0, y, 6) || inRoom(k.sx1, y, 6)) continue; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(k.sx0 - 3, y + 5, sw + 6, 3); g.fillStyle = c0; g.fillRect(k.sx0 - 3, y, sw + 6, 5); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(k.sx0 - 3, y, sw + 6, 1.5); }
    // battered plinth at the foot
    const gy = cliffY((k.sx0 + k.sx1) / 2); g.fillStyle = c1; g.beginPath(); g.moveTo(k.sx0 - 2, gy - 44); g.lineTo(k.sx1 + 2, gy - 44); g.lineTo(k.sx1 + 12, gy + 6); g.lineTo(k.sx0 - 12, gy + 6); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(k.sx0 - 2, gy - 44, sw + 4, 2);
    // machicolated parapet: corbels, a projecting band, merlons
    const pa = k.x0 - 6, pb = k.x1 + 6, ty = k.top;
    for (let x = pa + 4; x < pb - 3; x += 11) { g.fillStyle = c1; g.beginPath(); g.moveTo(x - 3.5, ty - 6); g.lineTo(x + 3.5, ty - 6); g.lineTo(x + 1.5, ty + 1); g.lineTo(x - 1.5, ty + 1); g.closePath(); g.fill(); }
    g.fillStyle = c0; g.fillRect(pa, ty - 15, pb - pa, 9); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(pa, ty - 15, pb - pa, 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(pa, ty - 7, pb - pa, 1.5);
    for (let x = pa; x + 10 <= pb; x += 17) { g.fillStyle = c0; g.fillRect(x, ty - 26, 10, 11); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, ty - 26, 10, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, ty - 26, 2, 11); }
  }
  // The rear of an ENORMOUS castle behind the one with the rooms, in two depth layers (the far one smaller and hazed into
  // the sky). Real architecture, lit from the moon's side: round towers (shaded drums, string courses, a corbelled
  // parapet with battlements, cone roofs with finials and pennants), a great keep (buttresses, corner turrets, a hipped
  // roof, rows of arched windows, a rose window), long hall roofs with dormers, and curtain walls with battlements.
  function drawFar(g) {
    const W = E.w, H = E.h, MX = W * 0.62, hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    const SKY = '#24425a';
    const paintLayer = (q, k, sc, seed) => {
      const r = U.rng(seed), C = { body: mix('#4a4e72', SKY, k * 0.45), lit: mix('#737aa2', SKY, k * 0.4), dark: mix('#2a2c48', SKY, k * 0.45), roof: mix('#33305c', SKY, k * 0.45), roofLit: mix('#5a5890', SKY, k * 0.4), win: k ? 'rgba(255,210,140,.45)' : 'rgba(255,214,140,.8)' };
      const base = H + 4, litR = (x) => x < MX; // towers left of the moon are lit on their right side
      const hgrad = (x0, x1, lr) => { const G = q.createLinearGradient(x0, 0, x1, 0); if (lr) { G.addColorStop(0, C.dark); G.addColorStop(0.45, C.body); G.addColorStop(0.82, C.lit); G.addColorStop(1, C.body); } else { G.addColorStop(0, C.body); G.addColorStop(0.18, C.lit); G.addColorStop(0.55, C.body); G.addColorStop(1, C.dark); } return G; };
      const merlons = (x0, x1, y, mw) => { q.fillStyle = C.body; for (let x = x0; x + mw <= x1; x += mw * 1.8) q.fillRect(x, y - mw * 0.9, mw, mw * 0.9 + 1); };
      const archWin = (x, y, w, h, lit) => { q.fillStyle = lit ? C.win : C.dark; q.beginPath(); q.moveTo(x - w / 2, y + h); q.lineTo(x - w / 2, y + w / 2); q.arc(x, y + w / 2, w / 2, Math.PI, 0); q.lineTo(x + w / 2, y + h); q.closePath(); q.fill(); };
      const cone = (x, y, w, h, lr) => { const G = q.createLinearGradient(x - w / 2, 0, x + w / 2, 0); G.addColorStop(0, lr ? C.roof : C.roofLit); G.addColorStop(0.5, C.roof); G.addColorStop(1, lr ? C.roofLit : C.roof); q.fillStyle = G; q.beginPath(); q.moveTo(x - w / 2, y); q.quadraticCurveTo(x - w * 0.18, y - h * 0.55, x, y - h); q.quadraticCurveTo(x + w * 0.18, y - h * 0.55, x + w / 2, y); q.quadraticCurveTo(x, y + w * 0.08, x - w / 2, y); q.fill();
        q.strokeStyle = 'rgba(0,0,0,.18)'; q.lineWidth = 1; for (const f of [-0.25, 0.25]) { q.beginPath(); q.moveTo(x + f * w, y + 1); q.lineTo(x, y - h); q.stroke(); }
        q.strokeStyle = C.dark; q.lineWidth = 1.4 * sc; q.beginPath(); q.moveTo(x, y - h); q.lineTo(x, y - h - 12 * sc); q.stroke(); q.fillStyle = C.lit; U.circle(q, x, y - h - 2 * sc, 1.8 * sc); q.fill();
        if (r() < 0.6) { q.fillStyle = ['#7a2a3a', '#2a4a7a', '#7a6a2a'][(r() * 3) | 0]; q.beginPath(); q.moveTo(x, y - h - 12 * sc); q.lineTo(x + 11 * sc, y - h - 9 * sc); q.lineTo(x, y - h - 6 * sc); q.fill(); } };
      const tower = (x, w, top) => { const lr = litR(x); q.fillStyle = hgrad(x - w / 2, x + w / 2, lr); q.fillRect(x - w / 2, top, w, base - top);
        q.fillStyle = 'rgba(0,0,0,.16)'; for (let y = top + 60 * sc; y < base; y += 64 * sc) q.fillRect(x - w / 2, y, w, 2.2 * sc); q.fillStyle = 'rgba(255,255,255,.05)'; for (let y = top + 62 * sc; y < base; y += 64 * sc) q.fillRect(x - w / 2, y, w, 1.2 * sc);
        for (let y = top + 34 * sc, f = 0; y < base - 30 * sc; y += 64 * sc, f++) archWin(x + (f % 2 ? -0.18 : 0.12) * w, y, 5 * sc, 14 * sc, r() < 0.4);
        const pw = w + 10 * sc, py = top - 4 * sc; q.fillStyle = hgrad(x - pw / 2, x + pw / 2, lr); q.fillRect(x - pw / 2, py - 12 * sc, pw, 12 * sc); q.fillStyle = C.dark; for (let cx = x - pw / 2 + 3 * sc; cx < x + pw / 2 - 2 * sc; cx += 7 * sc) { q.beginPath(); q.moveTo(cx, py); q.lineTo(cx + 4 * sc, py); q.lineTo(cx + 2 * sc, py + 6 * sc); q.fill(); } // machicolations
        if (r() < 0.65) cone(x, py - 12 * sc, pw + 6 * sc, (pw + 6 * sc) * (1.4 + r() * 0.6), lr); else merlons(x - pw / 2, x + pw / 2, py - 12 * sc, 6 * sc); };
      const wall = (x0, x1, top) => { const G = q.createLinearGradient(0, top, 0, base); G.addColorStop(0, C.body); G.addColorStop(1, C.dark); q.fillStyle = G; q.fillRect(x0, top, x1 - x0, base - top);
        merlons(x0, x1, top, 7 * sc); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x0, top + 3 * sc, x1 - x0, 2 * sc);
        for (let x = x0 + 50 * sc; x < x1 - 30 * sc; x += 96 * sc) { q.fillStyle = 'rgba(255,255,255,.05)'; q.fillRect(x, top + 16 * sc, 12 * sc, base - top); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(x + 12 * sc, top + 16 * sc, 3 * sc, base - top); }
        for (let x = x0 + 24 * sc; x < x1 - 10 * sc; x += 48 * sc) archWin(x, top + 30 * sc, 4 * sc, 10 * sc, r() < 0.25); };
      const hall = (x0, x1, eave) => { const w = x1 - x0, rh = Math.min(70 * sc, w * 0.3); q.fillStyle = C.body; q.fillRect(x0, eave, w, base - eave);
        q.fillStyle = C.roof; q.beginPath(); q.moveTo(x0 - 6 * sc, eave); q.lineTo(x0 + rh * 0.6, eave - rh); q.lineTo(x1 - rh * 0.6, eave - rh); q.lineTo(x1 + 6 * sc, eave); q.closePath(); q.fill();
        q.fillStyle = C.roofLit; q.fillRect(x0 + rh * 0.6, eave - rh, w - rh * 1.2, 2 * sc);
        for (let x = x0 + 30 * sc; x < x1 - 30 * sc; x += 44 * sc) { q.fillStyle = C.body; q.beginPath(); q.moveTo(x - 7 * sc, eave - rh * 0.25); q.lineTo(x, eave - rh * 0.6); q.lineTo(x + 7 * sc, eave - rh * 0.25); q.lineTo(x + 7 * sc, eave - rh * 0.05); q.lineTo(x - 7 * sc, eave - rh * 0.05); q.fill(); archWin(x, eave - rh * 0.42, 4 * sc, 7 * sc, r() < 0.5); }
        for (let x = x0 + 20 * sc; x < x1 - 14 * sc; x += 28 * sc) archWin(x, eave + 16 * sc, 6 * sc, 18 * sc, r() < 0.45); };
      const keep = (x, w, top) => { const lr = litR(x); q.fillStyle = hgrad(x - w / 2, x + w / 2, lr); q.fillRect(x - w / 2, top, w, base - top);
        q.fillStyle = C.roof; const rh = w * 0.34; q.beginPath(); q.moveTo(x - w / 2 + 8 * sc, top - 10 * sc); q.lineTo(x - w * 0.2, top - 10 * sc - rh); q.lineTo(x + w * 0.2, top - 10 * sc - rh); q.lineTo(x + w / 2 - 8 * sc, top - 10 * sc); q.closePath(); q.fill(); q.fillStyle = C.roofLit; q.fillRect(x - w * 0.2, top - 10 * sc - rh, w * 0.4, 2 * sc);
        merlons(x - w / 2, x + w / 2, top, 8 * sc);
        for (const f of [-0.33, 0, 0.33]) { q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(x + f * w - 6 * sc, top + 20 * sc, 3 * sc, base - top); }
        for (let y = top + 40 * sc, row = 0; y < base - 40 * sc; y += 58 * sc, row++) for (let i = 0; i < 5; i++) { if (row === 1 && i === 2) continue; archWin(x - w * 0.4 + i * w * 0.2, y, 8 * sc, 22 * sc, r() < 0.45); }
        const ry = top + 40 * sc + 58 * sc + 14 * sc; q.fillStyle = C.dark; U.circle(q, x, ry, 16 * sc); q.fill(); q.strokeStyle = C.win; q.lineWidth = 1.4 * sc; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.beginPath(); q.moveTo(x, ry); q.lineTo(x + Math.cos(a) * 14 * sc, ry + Math.sin(a) * 14 * sc); q.stroke(); } U.circle(q, x, ry, 14 * sc); q.stroke();
        for (const sd of [-1, 1]) { const tx = x + sd * (w / 2), tw = Math.max(26 * sc, w * 0.18); tower(tx, tw, top - 46 * sc); } };
      // composition: a skyline of towers joined by walls and halls across the whole width, the keep off-centre
      const n = Math.max(4, Math.round(W / (420 * sc))), xs = [], wallTop = (x) => curtTop(x) - curtH * (0.9 + k * 0.5) * sc;
      for (let i = 0; i < n; i++) xs.push((i + 0.5) / n * W + (r() - 0.5) * W / n * 0.35);
      for (let i = 0; i <= n; i++) { const a = i ? xs[i - 1] : -20, b = i < n ? xs[i] : W + 20; if (r() < 0.45 && b - a > 220 * sc) hall(a + 30 * sc, b - 30 * sc, wallTop((a + b) / 2) - 30 * sc); else wall(a, b, wallTop((a + b) / 2)); }
      const kx = xs[(n / 2 - (k ? 1 : 0)) | 0] + (xs[1] - xs[0]) * 0.5, kw = Math.min(300 * sc, W * 0.16);
      for (const x of xs) if (Math.abs(x - kx) > kw * 0.8) tower(x, (54 + r() * 30) * sc, Math.max(H * 0.12, wallTop(x) - (140 + r() * 170) * sc));
      keep(kx, kw, Math.max(H * 0.16, wallTop(kx) - 260 * sc));
    };
    // far layer, hazed into the sky, then the nearer layer; mist where they meet the curtain wall
    const far = U.cache(W, H, (q) => { paintLayer(q, 1, 0.72, 811); q.globalCompositeOperation = 'source-atop'; const G = q.createLinearGradient(0, H * 0.1, 0, H); G.addColorStop(0, 'rgba(60,96,120,.45)'); G.addColorStop(1, 'rgba(60,96,120,.2)'); q.fillStyle = G; q.fillRect(0, 0, W, H); });
    g.drawImage(far, 0, 0, W, H);
    paintLayer(g, 0, 1, 4242);
    const mz = g.createLinearGradient(0, curtTop(W / 2) - curtH * 1.2, 0, curtTop(W / 2) + 10); mz.addColorStop(0, 'rgba(70,110,130,0)'); mz.addColorStop(1, 'rgba(70,110,130,.35)'); g.fillStyle = mz; g.fillRect(0, curtTop(W / 2) - curtH * 1.2, W, curtH * 1.2 + 12);
  }
  function drawBack(g) { // distant wings and spires behind the curtain wall
    const r = U.rng(77), a = Math.max(-40, castleL - 80), b = Math.min(E.w + 40, castleR + 80), spires = [];
    g.fillStyle = '#28234a'; g.beginPath(); g.moveTo(a, E.h); let x = a;
    while (x < b) { const w = 50 + r() * 110, top = curtTop(x) - curtH * (0.3 + r() * 0.5); g.lineTo(x, top); for (let m = x + 4; m < x + w - 8; m += 14) { g.lineTo(m, top); g.lineTo(m, top - 7); g.lineTo(m + 7, top - 7); g.lineTo(m + 7, top); } g.lineTo(x + w, top); if (r() < 0.55) spires.push([x + w * (0.2 + r() * 0.6), top, 16 + r() * 18, 40 + r() * 90]); x += w; }
    g.lineTo(b, E.h); g.closePath(); g.fill();
    for (const [sx, top, s, h] of spires) { g.fillStyle = '#28234a'; g.fillRect(sx - s / 2, top - h, s, h + 2); g.beginPath(); g.moveTo(sx - s / 2 - 4, top - h); g.lineTo(sx, top - h - s * 2.2); g.lineTo(sx + s / 2 + 4, top - h); g.fill(); g.fillStyle = 'rgba(150,140,210,.16)'; g.fillRect(sx + s / 2 - 3, top - h, 3, h); }
    const hz = g.createLinearGradient(0, curtTop(E.w / 2) - curtH, 0, curtTop(E.w / 2)); hz.addColorStop(0, 'rgba(110,95,170,0)'); hz.addColorStop(1, 'rgba(110,95,170,.18)'); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(a, 0, b - a, E.h); g.restore();
    for (let i = 0; i < (b - a) / 60; i++) { const wx = a + r() * (b - a), wy = curtTop(wx) - r() * curtH * 0.5; if (r() < 0.5) { g.fillStyle = 'rgba(255,200,110,.55)'; g.fillRect(wx, wy, 2.5, 4.5); } }
  }
  function drawCurtain(g) {
    const a = castleL, b = castleR, r = U.rng(13); if (b - a < 10) return;
    g.save(); g.beginPath(); g.moveTo(a, E.h + 4); for (let x = a; x <= b; x += 8) g.lineTo(x, curtTop(x)); g.lineTo(b, curtTop(b)); g.lineTo(b, E.h + 4); g.closePath();
    g.fillStyle = '#4f4b69'; g.fill(); g.clip(); ashlar(g, a, b, curtTop(E.w / 2) - 40, E.h + 4, r, 14);
    const vg = g.createLinearGradient(0, curtTop(E.w / 2), 0, E.h); vg.addColorStop(0, 'rgba(0,0,0,.05)'); vg.addColorStop(1, 'rgba(10,8,30,.35)'); g.fillStyle = vg; g.fillRect(a, 0, b - a, E.h);
    g.restore();
    for (let x = a; x + 11 <= b; x += 18) { const y = curtTop(x); if (inKeep(x + 5, y - 6)) continue; g.fillStyle = '#56526f'; g.fillRect(x, y - 12, 11, 13); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, y - 12, 11, 2); }
    g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); for (let x = a; x <= b; x += 8) g.lineTo(x, curtTop(x)); g.lineTo(b, curtTop(b) + 2); for (let x = b; x >= a; x -= 8) g.lineTo(x, curtTop(x) + 2); g.fill();
    for (let x = a + 40; x < b - 20; x += 70) { const y = curtTop(x) + curtH * 0.32; if (inKeep(x, y) || inKeep(x, y + 20) || !freeFace(x, y, 10)) continue; slit(g, x, y); }
    for (let x = a + 120; x < b - 60; x += 280) { const y = curtTop(x) + 30; if (inKeep(x, y) || !freeFace(x, y, 12)) continue; g.fillStyle = '#2a1e14'; g.fillRect(x - 1.5, y, 3, 10); g.fillRect(x - 4, y + 8, 8, 2); fires.push({ x, y: y - 3, s: 0.75, ph: x * 0.1 }); }
  }
  function gapTowers() {
    const out = [], free = (x) => x > castleL + 4 && x < castleR - 4 && !keeps.some((k) => x > Math.min(k.x0, k.sx0) - 14 && x < Math.max(k.x1, k.sx1) + 14);
    let run = null; const runs = []; for (let x = castleL; x <= castleR; x += 6) { if (free(x)) { if (!run) run = [x, x]; run[1] = x; } else if (run) { runs.push(run); run = null; } } if (run) runs.push(run);
    for (const [a, b] of runs) { if (b - a < 84) continue;
      const x = (a + b) / 2, w = U.clamp((b - a) * 0.45, 44, 76), seed = U.hash('gt' + Math.round(x)), roofH = w * 1.35, base = cliffY(x) + 4;
      for (let lift = 70 + (seed % 5) * 24; lift >= 40; lift -= 16) { const top = curtTop(x) - lift, y0 = top - roofH - 14;
        if (y0 < (E.safeTop || 0) + 6) continue;
        if (rooms.some((o) => o.L - WALL - 10 < x + w / 2 + 10 && o.R + WALL + 10 > x - w / 2 - 10 && o.T - WALL - 10 < base && o.F + WALL + 10 > y0)) continue;
        let blocked = false; for (let yy = y0; yy < curtTop(x) && !blocked; yy += 10) for (const dx of [-w / 2 - 8, 0, w / 2 + 8]) if (inPassage(x + dx, yy, 16) || U.onIcon(E.icons, x + dx, yy, 8)) { blocked = true; break; }
        if (blocked) continue;
        out.push({ x, w, base, top, roofH, kind: 'cone', col: ROOF[seed % ROOF.length], seed, gap: true }); break; }
    }
    return out;
  }
  function drawGallery(g, rt) {
    for (const [ax, ay, bx, by] of rt.gal) {
      const xa = Math.min(ax, bx), xb = Math.max(ax, bx), yAt = (x) => (bx === ax ? ay : U.lerp(ay, by, (x - ax) / (bx - ax))), sb = (x) => yAt(x) + 14;
      // arcade carrying the gallery down to the wall, keep or ground below
      const n = Math.max(1, Math.round((xb - xa) / 72)), piers = []; for (let i = 0; i <= n; i++) { const x = U.lerp(xa, xb, i / n); piers.push([x, floorBelow(x, sb(x))]); }
      g.fillStyle = '#56526e';
      if (xb - xa < 40) { const f = Math.max(piers[0][1], piers[n][1]); g.fillRect(xa, Math.min(sb(xa), sb(xb)), xb - xa, f - Math.min(sb(xa), sb(xb))); }
      else for (let i = 0; i < n; i++) { const xl = piers[i][0] + 7, xr = piers[i + 1][0] - 7, fl = Math.min(piers[i][1], piers[i + 1][1]), rr = (xr - xl) / 2, crown = Math.max(sb(xl), sb(xr)) + 10, spring = crown + rr;
        g.beginPath(); g.moveTo(xl - 1, sb(xl)); g.lineTo(xr + 1, sb(xr));
        if (spring + 16 > fl) { g.lineTo(xr + 1, piers[i + 1][1]); g.lineTo(xl - 1, piers[i][1]); } else { g.lineTo(xr + 1, spring); g.arc((xl + xr) / 2, spring, rr, 0, Math.PI, true); }
        g.closePath(); g.fill(); }
      for (const [px, f] of piers) { const top = sb(px); if (f - top < 4) continue; g.fillStyle = '#56526e'; g.fillRect(px - 7, top, 14, f - top); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(px - 7, top, 4, f - top); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(px + 5, top, 2, f - top); }
      // stone floor slab and a slate roof over the gallery
      g.fillStyle = '#4a4660'; g.beginPath(); g.moveTo(ax, ay + 2); g.lineTo(bx, by + 2); g.lineTo(bx, by + 15); g.lineTo(ax, ay + 15); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(ax, ay + 13); g.lineTo(bx, by + 13); g.lineTo(bx, by + 15); g.lineTo(ax, ay + 15); g.closePath(); g.fill();
      g.fillStyle = '#4a4660'; g.beginPath(); g.moveTo(ax, ay - HEAD + 1); g.lineTo(bx, by - HEAD + 1); g.lineTo(bx, by - HEAD - 8); g.lineTo(ax, ay - HEAD - 8); g.closePath(); g.fill();
      g.fillStyle = '#34406e'; g.beginPath(); g.moveTo(ax - 3, ay - HEAD - 7); g.lineTo(bx + 3, by - HEAD - 7); g.lineTo(bx, by - HEAD - 19); g.lineTo(ax, ay - HEAD - 19); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(200,210,255,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay - HEAD - 19); g.lineTo(bx, by - HEAD - 19); g.stroke();
    }
  }
  function drawBartizan(g, b) {
    const { x, y } = b, w = 22, roofH = 34;
    g.fillStyle = '#4e4b66'; g.beginPath(); g.moveTo(x - w / 2, y + 24); g.lineTo(x + w / 2, y + 24); g.lineTo(x, y + 44); g.closePath(); g.fill();
    for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.08)'; g.fillRect(x - w / 2 + k * 3, y + 24 + k * 5, w - k * 6, 2); }
    const tg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); tg.addColorStop(0, '#45425e'); tg.addColorStop(0.6, '#6e6b8a'); tg.addColorStop(1, '#58556f'); g.fillStyle = tg; g.fillRect(x - w / 2, y - 26, w, 50);
    g.strokeStyle = 'rgba(20,16,36,.3)'; g.lineWidth = 1; for (let yy = y - 16; yy < y + 24; yy += 10) { g.beginPath(); g.moveTo(x - w / 2, yy); g.quadraticCurveTo(x, yy + 2.5, x + w / 2, yy); g.stroke(); }
    slit(g, x, y - 10); g.fillStyle = 'rgba(255,200,110,.7)'; g.fillRect(x - 0.8, y - 8, 1.6, 12);
    g.fillStyle = b.col[0]; g.beginPath(); g.moveTo(x - w / 2 - 4, y - 26); g.quadraticCurveTo(x - 4, y - 26 - roofH * 0.4, x, y - 26 - roofH); g.quadraticCurveTo(x + 4, y - 26 - roofH * 0.4, x + w / 2 + 4, y - 26); g.closePath(); g.fill();
    g.fillStyle = b.col[1]; g.beginPath(); g.moveTo(x - w / 2 - 4, y - 26); g.quadraticCurveTo(x - 4, y - 26 - roofH * 0.4, x, y - 26 - roofH); g.lineTo(x - 2, y - 26); g.closePath(); g.fill();
    g.fillStyle = '#c9a43a'; U.circle(g, x, y - 28 - roofH, 2); g.fill();
  }

  // ------------------------------------------------------------ build (cached): layout + all static art
  function build(g, icons) {
    const W = E.w, H = E.h;
    rooms = layoutRooms(icons); assignTypes(rooms); rooms.forEach(finishRoom); linkRooms();
    candles = []; fires = []; cauldrons = []; frames = []; drips = []; swings = []; scopes = []; orreries = []; perches = []; flags = []; shelves = []; snaps = []; ladles = []; ladders = []; towers = []; bartizans = [];
    curtH = U.clamp(H * 0.17, 100, 240);
    makeKeeps();
    const xs = keeps.flatMap((k) => [k.x0, k.x1, k.sx0, k.sx1]).concat(routes.flatMap((rt) => rt.pts.map((p) => p[0])));
    castleL = -24; castleR = W + 24; // one continuous castle: the curtain wall runs from edge to edge (xs kept for reference)
    // towers: over rooms with open sky above them (never against the top of the screen, never over another room)
    const skyMin = (E.safeTop || 0) + 10;
    for (const rm of rooms) {
      const above = rooms.some((o) => o !== rm && o.R > rm.L && o.L < rm.R && o.F < rm.T); if (above) continue;
      const room = rm.T - WALL - 26 - skyMin, xs2 = rm.R - rm.L > 300 ? [rm.L + 46, rm.R - 46] : [(rm.L + rm.R) / 2];
      for (const [xi, x] of xs2.entries()) { const tw = U.clamp((rm.R - rm.L) * 0.3, 44, 74), roofH = rm.type === 'observatory' ? tw * 0.55 : tw * 1.35; const bh = Math.min(150 * (0.55 + ((rm.seed >>> (xi * 3)) % 8) / 16), room - roofH - 30); if (bh < 24) continue;
        const t = { x, w: tw, base: rm.T - WALL - 14, top: rm.T - WALL - 26 - bh, roofH, kind: rm.type === 'observatory' ? 'dome' : rm.type === 'owlery' ? 'owl' : 'cone', col: ROOF[rm.seed % ROOF.length], room: rm, seed: rm.seed + xi };
        const tx0 = x - tw / 2 - 8, tx1 = x + tw / 2 + 8, ty0 = t.top - roofH;
        if (rooms.some((o) => o !== rm && o.L - WALL < tx1 && o.R + WALL > tx0 && o.T - WALL < t.base && o.F + WALL > ty0) || towers.some((q) => Math.abs(q.x - x) < (q.w + tw) / 2 + 12) || E.icons.some((ic) => ic.grow > 0.05 && ic.cx + 42 > tx0 && ic.cx - 42 < tx1 && ic.cy + 68 > ty0 && ic.cy - 34 < t.base)) continue;
        towers.push(t); }
    }
    // corner turrets on the keeps
    for (const k of keeps) { if (k.stair) continue; for (const sd of [-1, 1]) { const x = sd < 0 ? k.x0 - 3 : k.x1 + 3, y = k.top, bx0 = x - 16, bx1 = x + 16, by0 = y - 64, by1 = y + 46;
      if (by0 < (E.safeTop || 0) + 4 || towers.some((t) => Math.abs(t.x - x) < t.w / 2 + 24) || rooms.some((o) => o !== k.room && o.L - WALL - 4 < bx1 && o.R + WALL + 4 > bx0 && o.T - WALL - 4 < by1 && o.F + WALL > by0) || E.icons.some((ic) => ic.grow > 0.05 && ic.cx + 42 > bx0 && ic.cx - 42 < bx1 && ic.cy + 68 > by0 && ic.cy - 34 < by1) || bartizans.some((b) => Math.abs(b.x - x) < 40 && Math.abs(b.y - y) < 80)) continue;
      bartizans.push({ x, y, col: ROOF[(k.seed >>> 3) % ROOF.length] }); } }
    const gaps = gapTowers();
    drawFar(g); drawCurtain(g);
    for (const t of gaps) drawTower(g, t);
    for (const k of keeps.slice().sort((a, b) => a.top - b.top)) drawKeep(g, k);
    for (const rt of routes) drawGallery(g, rt);
    drawCliff(g); drawDetails(g);
    for (const rt of routes) drawPassage(g, rt);
    for (const rm of rooms) drawRoom(g, rm);
    for (const rt of routes) drawSteps(g, rt);
    for (const t of towers) drawTower(g, t);
    for (const b of bartizans) drawBartizan(g, b);
    towers.push(...gaps);
    skyTop = towers.length ? towers.reduce((a, b) => (b.top - b.roofH < a.top - a.roofH ? b : a)) : null;
    planAll();
    if (!owls.length) perches.filter((p, i) => !p.tower && i % 2 === 0).slice(0, 3).forEach((p, i) => owls.push({ x: p.x, y: p.y, spot: p, state: 'sit', u: 1, ph: i * 2.1, dir: i % 2 ? -1 : 1 }));
  }
  const terrain = U.terrain(E, (g, icons) => build(g, icons));

  function drawDetails(g) {
    const r = U.rng(5);
    // the great gate: in plain wall near the bottom, as central as possible
    { let best = null; for (let x = castleL + 60; x < castleR - 60; x += 10) { const gy = cliffY(x); if ([-40, 0, 40].some((dx) => !solidAt(x + dx, gy - 104) || inRoom(x + dx, gy - 70, 10) || inRoom(x + dx, gy - 10, 10) || inPassage(x + dx, gy - 40, 10) || U.onIcon(E.icons, x + dx, gy - 40, 10))) continue; const sc = -Math.abs(x - (castleL + castleR) / 2); if (!best || sc > best.sc) best = { x, sc }; }
      if (best) { const x = best.x, y = cliffY(x) + 2; g.fillStyle = '#3e3a54'; g.beginPath(); g.moveTo(x - 44, y); g.lineTo(x - 44, y - 58); g.arc(x, y - 58, 44, Math.PI, 0); g.lineTo(x + 44, y); g.fill();
        for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8; g.save(); g.translate(x + Math.cos(a) * 38, y - 58 + Math.sin(a) * 38); g.rotate(a + Math.PI / 2); g.fillStyle = k % 2 ? '#7e7a98' : '#6c6886'; g.fillRect(-5, -6, 10, 12); g.restore(); }
        g.fillStyle = '#2a1a12'; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x - 30, y - 50); g.arc(x, y - 50, 30, Math.PI, 0); g.lineTo(x + 30, y); g.fill(); g.strokeStyle = '#4a2e1a'; g.lineWidth = 2; for (let k = -20; k <= 20; k += 10) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k, y - 50 - Math.sqrt(Math.max(0, 900 - k * k)) + 2); g.stroke(); } g.strokeStyle = '#6a6a74'; g.lineWidth = 2.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x - 30, y - k * 18); g.lineTo(x + 30, y - k * 18); g.stroke(); }
        g.strokeStyle = '#3a3a44'; g.lineWidth = 1.5; for (let k = -24; k <= 24; k += 8) { g.beginPath(); g.moveTo(x + k, y - 70); g.lineTo(x + k, y - 58); g.stroke(); } g.fillStyle = '#c9a43a'; U.circle(g, x + 8, y - 30, 2.5); g.fill();
        for (const s of [-1, 1]) { g.fillStyle = '#2a1e14'; g.fillRect(x + s * 56 - 1.5, y - 66, 3, 10); fires.push({ x: x + s * 56, y: y - 70, s: 0.9, ph: s }); } } }
    drawGrounds(g);
    // house banners hanging from the shafts under the overhangs
    for (const k of keeps) { if (k.stair) continue; const dep = Math.max(k.sx0 - k.x0, k.x1 - k.sx1, 0) * 1.1; for (const x of [k.sx0 + 16, k.sx1 - 16]) { const y = k.fy + dep + 14, col = HOUSE[(k.seed + (x > k.sx0 + 20 ? 1 : 0)) % 4]; if (k.sx1 - k.sx0 < 80 || [0, 20, 44].some((dy) => !freeFace(x, y + dy, 6))) continue;
      g.fillStyle = '#c9a43a'; g.fillRect(x - 10, y - 2, 20, 3); g.fillStyle = col; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x + 9, y + 50); g.lineTo(x, y + 42); g.lineTo(x - 9, y + 50); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 3, y, 6, 46); g.fillStyle = 'rgba(255,230,150,.85)'; star(g, x, y + 18, 5); } }
  }
  // the grounds along the foot of the walls: cypresses, knight statues, lamp posts, a well, a hand cart
  function drawGrounds(g) {
    const r = U.rng(31), gate = fires.filter((q) => q.s === 0.9).map((q) => q.x), kinds = ['cypress', 'lamp', 'statue', 'cypress', 'well', 'lamp', 'cart', 'cypress'];
    let k = 0;
    for (let x = castleL + 30; x < castleR - 30; x += 78 + r() * 60) {
      const kind = kinds[k % kinds.length], h = { cypress: 92 + r() * 40, lamp: 66, statue: 78, well: 54, cart: 34 }[kind], half = { cypress: 17, lamp: 9, statue: 17, well: 24, cart: 30 }[kind];
      const y = cliffY(x) + 3;
      if (gate.length && x + half > Math.min(...gate) - 24 && x - half < Math.max(...gate) + 24) continue;
      if ([-half, 0, half].some((dx) => [4, h / 2, h].some((dy) => U.onIcon(E.icons, x + dx, y - dy, 6) || inRoom(x + dx, y - dy, 8) || inPassage(x + dx, y - dy, 8)))) continue;
      k++;
      g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, x, y, half * 1.2, 4); g.fill();
      if (kind === 'cypress') { g.fillStyle = '#3a2a22'; g.fillRect(x - 3, y - 10, 6, 10); for (const [c, s, dx] of [['#163528', 1, 0], ['#1f4a35', 0.74, -3], ['#2a5c40', 0.45, -5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + dx, y - 10 - (h - 10) * (s * 0.12 + 0.88)); g.bezierCurveTo(x + dx + half * 1.25 * s, y - h * 0.55, x + dx + half * 1.1 * s, y - 14, x + dx, y - 9); g.bezierCurveTo(x + dx - half * 1.1 * s, y - 14, x + dx - half * 1.25 * s, y - h * 0.55, x + dx, y - 10 - (h - 10) * (s * 0.12 + 0.88)); g.fill(); } }
      else if (kind === 'lamp') { g.strokeStyle = '#1c1a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 54); g.stroke(); g.fillStyle = '#1c1a2c'; g.fillRect(x - 6, y - 4, 12, 4); g.beginPath(); g.moveTo(x - 9, y - 66); g.lineTo(x, y - 74); g.lineTo(x + 9, y - 66); g.fill(); g.fillRect(x - 7, y - 66, 14, 14); g.fillStyle = '#ffd88a'; g.fillRect(x - 5, y - 64, 10, 10); fires.push({ x, y: y - 59, s: 0.8, ph: r() * 6, lamp: true }); }
      else if (kind === 'statue') { g.fillStyle = '#6c6886'; g.fillRect(x - 15, y - 22, 30, 22); g.fillStyle = '#7e7a98'; g.fillRect(x - 18, y - 26, 36, 5); g.fillRect(x - 17, y - 4, 34, 4); g.fillStyle = '#9a96b4'; g.fillRect(x - 6, y - 40, 5, 14); g.fillRect(x + 2, y - 40, 5, 14); g.beginPath(); g.moveTo(x - 10, y - 62); g.lineTo(x + 10, y - 62); g.lineTo(x + 7, y - 38); g.lineTo(x - 7, y - 38); g.fill(); U.circle(g, x, y - 68, 6.5); g.fill(); g.strokeStyle = '#bcb8d4'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 13, y - 28); g.lineTo(x + 13, y - 76); g.moveTo(x + 8, y - 66); g.lineTo(x + 18, y - 66); g.stroke(); g.fillStyle = '#54506e'; g.beginPath(); g.moveTo(x - 16, y - 58); g.lineTo(x - 5, y - 58); g.lineTo(x - 5, y - 46); g.lineTo(x - 10.5, y - 39); g.lineTo(x - 16, y - 46); g.fill(); }
      else if (kind === 'well') { g.fillStyle = '#6c6886'; g.fillRect(x - 20, y - 20, 40, 20); g.fillStyle = '#8a86a4'; g.fillRect(x - 23, y - 24, 46, 6); g.strokeStyle = 'rgba(20,16,36,.5)'; g.lineWidth = 1; for (let q = -12; q <= 12; q += 12) { g.beginPath(); g.moveTo(x + q, y - 18); g.lineTo(x + q, y); g.stroke(); } g.fillStyle = '#4a2e1a'; g.fillRect(x - 19, y - 48, 4, 24); g.fillRect(x + 15, y - 48, 4, 24); g.fillStyle = '#7a2b2b'; g.beginPath(); g.moveTo(x - 28, y - 45); g.lineTo(x, y - 62); g.lineTo(x + 28, y - 45); g.fill(); g.strokeStyle = '#c9b690'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y - 46); g.lineTo(x, y - 33); g.stroke(); g.fillStyle = '#7a5030'; g.fillRect(x - 5, y - 33, 10, 8); }
      else { g.fillStyle = '#6a4428'; g.beginPath(); g.moveTo(x - 24, y - 26); g.lineTo(x + 22, y - 26); g.lineTo(x + 17, y - 11); g.lineTo(x - 19, y - 11); g.fill(); g.strokeStyle = '#4a2e1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 20, y - 18); g.lineTo(x + 34, y - 4); g.stroke(); for (const [dx, c] of [[-14, '#c8702a'], [-3, '#d88a2a'], [9, '#b85a22']]) { g.fillStyle = c; U.ellipse(g, x + dx, y - 29, 7, 6); g.fill(); g.fillStyle = '#3a5a2a'; g.fillRect(x + dx - 1, y - 37, 2, 4); } g.fillStyle = '#2a1a10'; U.circle(g, x - 8, y - 9, 9); g.fill(); g.strokeStyle = '#8a6a4a'; g.lineWidth = 1.5; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x - 8 - Math.cos(q * 0.785) * 8, y - 9 - Math.sin(q * 0.785) * 8); g.lineTo(x - 8 + Math.cos(q * 0.785) * 8, y - 9 + Math.sin(q * 0.785) * 8); g.stroke(); } }
    }
  }
  function star(g, x, y, R) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  function inRoom(x, y, m = 0) { for (const rm of rooms) if (x > rm.L - m && x < rm.R + m && y > rm.T - m && y < rm.F + m) return true; return false; }
  function inPassage(x, y, m = 0) { for (const rt of routes) { const P = rt.pts; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; if (x < Math.min(ax, bx) - m || x > Math.max(ax, bx) + m) continue; const t = bx === ax ? 0 : (x - ax) / (bx - ax), fy = U.lerp(ay, by, U.clamp(t, 0, 1)); if (y > fy - HEAD - m && y < fy + m + 4) return true; } } return false; }
  function drawCliff(g) {
    const W = E.w, H = E.h, r = U.rng(31), a = Math.max(0, castleL - 160), b = Math.min(W, castleR + 160);
    const edge = (x) => { const d = Math.min(x - a, b - x); return d < 90 ? cliffY(x) + (90 - d) * 1.6 : cliffY(x); };
    g.beginPath(); g.moveTo(a - 40, H + 2); for (let x = a; x <= b; x += 6) g.lineTo(x, edge(x)); g.lineTo(b + 40, H + 2); g.closePath();
    const cg = g.createLinearGradient(0, H - 70, 0, H); cg.addColorStop(0, '#3a3450'); cg.addColorStop(1, '#221e34'); g.fillStyle = cg; g.fill();
    g.save(); g.clip(); for (let i = 0; i < (b - a) / 18; i++) { const x = a + r() * (b - a), y = cliffY(x) + 6 + r() * 40; g.fillStyle = `rgba(${r() < 0.5 ? '120,110,150' : '10,8,24'},.35)`; g.beginPath(); g.moveTo(x - 10, y + 6); g.lineTo(x - 3, y - 4); g.lineTo(x + 9, y - 1); g.lineTo(x + 12, y + 7); g.closePath(); g.fill(); } g.restore();
    g.strokeStyle = '#3f6a44'; g.lineWidth = 3; g.beginPath(); for (let x = a; x <= b; x += 6) { const y = edge(x); x === a ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    for (let x = a + 4; x < b; x += 5 + r() * 6) { const y = edge(x); g.strokeStyle = r() < 0.5 ? '#4f8a52' : '#3a6a40'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 5); g.stroke(); }
  }
  function drawPassage(g, rt) {
    const P = rt.pts; g.save(); g.lineJoin = 'round';
    g.fillStyle = '#2c2230'; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; g.beginPath(); g.moveTo(ax, ay + 3); g.lineTo(bx, by + 3); g.lineTo(bx, by - HEAD); g.lineTo(ax, ay - HEAD); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(255,170,90,.06)'; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx, by - HEAD * 0.6); g.lineTo(ax, ay - HEAD * 0.6); g.closePath(); g.fill(); }
    g.restore();
    // wall lanterns along the passage
    let acc = 0; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay); for (let d = (60 - acc) % 60; d < L; d += 60) { const u = d / L, x = U.lerp(ax, bx, u), y = U.lerp(ay, by, u) - HEAD + 10; g.fillStyle = '#2a1e14'; g.fillRect(x - 1, y - 3, 2, 5); fires.push({ x, y: y - 5, s: 0.5, ph: x * 0.3 }); } acc = (acc + L) % 60; }
  }
  function drawSteps(g, rt) {
    const P = rt.pts;
    for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; g.strokeStyle = '#8a7a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay + 1.5); g.lineTo(bx, by + 1.5); g.stroke();
      if (Math.abs(by - ay) > 2) { const n = Math.floor(Math.abs(by - ay) / 7); g.fillStyle = '#9a8a78'; for (let k = 0; k < n; k++) { const u = k / n, x = U.lerp(ax, bx, u), y = U.lerp(ay, by, u), dx = (bx - ax) / n; g.fillRect(Math.min(x, x + dx), Math.min(y, U.lerp(ay, by, (k + 1) / n)), Math.abs(dx) + 0.5, 3); }
        g.strokeStyle = '#5a3e2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay - 16); g.lineTo(bx, by - 16); g.stroke(); for (let k = 0; k <= 4; k++) { const x = U.lerp(ax, bx, k / 4), y = U.lerp(ay, by, k / 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 16); g.stroke(); } } }
  }
  // round tower: cylinder shading, curved courses, machicolated top; a bell-shaped cone roof, a dome or battlements
  function drawTower(g, t) {
    const { x, w, base, top, roofH, col } = t, L = x - w / 2, seed = t.seed || 0, r = U.rng(seed + 5);
    const tg = g.createLinearGradient(L, 0, L + w, 0); tg.addColorStop(0, '#3c3955'); tg.addColorStop(0.35, '#5c5976'); tg.addColorStop(0.72, '#7c7a98'); tg.addColorStop(1, '#5a5874'); g.fillStyle = tg; g.fillRect(L, top, w, base - top);
    g.strokeStyle = 'rgba(20,16,36,.3)'; g.lineWidth = 1;
    for (let y = top + 12, row = 0; y < base; y += 12, row++) { g.beginPath(); g.moveTo(L, y); g.quadraticCurveTo(x, y + 3, L + w, y); g.stroke(); for (let k = 0; k < 4; k++) { const u = (k + (row % 2) * 0.5 + 0.5) / 4.5, xx = x - Math.cos(u * Math.PI) * w / 2; g.beginPath(); g.moveTo(xx, y - 10.5); g.lineTo(xx, y + 1); g.stroke(); } }
    for (let y = top + 22; y < base - 18; y += 44) { if (r() < 0.3) { slit(g, x, y); continue; } archWin(g, x, y, 10, 18, r() < 0.8); }
    // corbelled top ring
    const ov = 5; for (let cx = L - ov + 4; cx < L + w + ov - 3; cx += 9) { g.fillStyle = '#46435e'; g.beginPath(); g.moveTo(cx - 3, top - 2); g.lineTo(cx + 3, top - 2); g.lineTo(cx + 1.4, top + 6); g.lineTo(cx - 1.4, top + 6); g.closePath(); g.fill(); }
    g.fillStyle = '#5e5b78'; g.fillRect(L - ov, top - 10, w + ov * 2, 9); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(L - ov, top - 10, w + ov * 2, 2);
    if (t.kind === 'dome') { for (let k = 0; k * 10 + 6 <= w + ov * 2; k++) { g.fillStyle = '#5e5b78'; g.fillRect(L - ov + k * 10, top - 18, 6, 8); } const R = w / 2 + 4; g.fillStyle = '#2f3a6a'; g.beginPath(); g.arc(x, top - 10, R, Math.PI, 0); g.fill(); g.fillStyle = '#4a5a9a'; g.beginPath(); g.arc(x - R * 0.2, top - 10, R * 0.75, Math.PI, Math.PI * 1.6); g.lineTo(x - R * 0.2, top - 10); g.fill(); g.fillStyle = '#0e0e24'; g.fillRect(x - 4, top - 10 - R, 8, R - 2); scopes.push({ x: x + 4, y: top - 8 - R * 0.55, L: R + 18, dome: true, ph: seed % 7 }); g.fillStyle = '#c9a43a'; U.circle(g, x, top - 10 - R, 3); g.fill(); return; }
    // bell-shaped cone roof with scalloped shingle rows
    const eL = L - ov - 4, eR = L + w + ov + 4, yb = top - 10, apex = yb - roofH, roof = () => { g.beginPath(); g.moveTo(eL, yb); g.quadraticCurveTo(x - w * 0.18, yb - roofH * 0.3, x, apex); g.quadraticCurveTo(x + w * 0.18, yb - roofH * 0.3, eR, yb); g.closePath(); };
    const rg = g.createLinearGradient(eL, 0, eR, 0); rg.addColorStop(0, col[1]); rg.addColorStop(0.55, col[0]); rg.addColorStop(1, col[1]); g.fillStyle = rg; roof(); g.fill();
    g.save(); roof(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; for (let k = 1; k < 7; k++) { const yy = yb - roofH * (k / 7) * 0.85; for (let xx = eL; xx < eR; xx += 8) { g.beginPath(); g.arc(xx + 4, yy, 4, 0, Math.PI); g.stroke(); } } g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x + 2, apex + 6); g.quadraticCurveTo(x + w * 0.18, yb - roofH * 0.3, eR - 6, yb); g.lineTo(eR - 14, yb); g.quadraticCurveTo(x + w * 0.1, yb - roofH * 0.3, x + 2, apex + 6); g.fill(); g.restore();
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(eL + 2, yb, eR - eL - 4, 2);
    if (t.kind !== 'owl') { g.fillStyle = col[0]; g.beginPath(); g.moveTo(x - 7, yb - roofH * 0.45); g.lineTo(x + 7, yb - roofH * 0.45); g.lineTo(x + 5, yb - roofH * 0.2); g.lineTo(x - 5, yb - roofH * 0.2); g.closePath(); if (r() < 0.5) { g.fill(); g.fillStyle = '#ffcf6a'; g.fillRect(x - 2.5, yb - roofH * 0.42, 5, 6); } }
    g.strokeStyle = '#c9a43a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, apex); g.lineTo(x, apex - 12); g.stroke(); g.fillStyle = '#c9a43a'; U.circle(g, x, apex - 1, 2.4); g.fill(); flags.push({ x, y: apex - 12, col: HOUSE[seed % 4] });
    if (t.kind === 'owl') { g.fillStyle = '#1e1a2c'; U.circle(g, x, top + 22, 9); g.fill(); perches.push({ x, y: top + 26, tower: true }); }
  }

  // ------------------------------------------------------------ chamber furniture
  // Each piece stands on the floor line F with its left edge at x: [width, height, draw]. Drawn behind the tables.
  const box_ = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + w - 3, y, 3, h); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x, y, w, 2); };
  const FURN = {
    cabinet: [40, 66, (g, x, F, r) => { box_(g, x, F - 62, 40, 62, '#5a3a22'); box_(g, x - 2, F - 66, 44, 5, '#7a5030'); for (let s = 0; s < 3; s++) { g.fillStyle = '#2a180c'; g.fillRect(x + 4, F - 58 + s * 19, 32, 15); for (let b = 0; b < 4; b++) { g.fillStyle = ['#7dff6a', '#ff6ad5', '#6ad8ff', '#ffb84a', '#e8e0d0'][(r() * 5) | 0]; const h = 7 + r() * 6; g.fillRect(x + 6 + b * 8, F - 43 + s * 19 - h, 5, h); } } }],
    armour: [24, 62, (g, x, F) => { const c = x + 12; box_(g, x + 2, F - 6, 20, 6, '#4a4660'); g.fillStyle = '#9aa0b0'; g.fillRect(c - 7, F - 24, 5, 18); g.fillRect(c + 2, F - 24, 5, 18); g.beginPath(); g.moveTo(c - 11, F - 46); g.lineTo(c + 11, F - 46); g.lineTo(c + 7, F - 22); g.lineTo(c - 7, F - 22); g.fill(); g.fillStyle = '#c4cad8'; g.beginPath(); g.arc(c, F - 52, 7, Math.PI, 0); g.lineTo(c + 7, F - 46); g.lineTo(c - 7, F - 46); g.fill(); g.fillStyle = '#16121e'; g.fillRect(c - 5, F - 52, 10, 2); g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(c, F - 59); g.quadraticCurveTo(c + 9, F - 66, c + 8, F - 54); g.fill(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(c + 12, F); g.lineTo(c + 12, F - 60); g.stroke(); g.fillStyle = '#c4cad8'; g.beginPath(); g.moveTo(c + 12, F - 68); g.lineTo(c + 9, F - 58); g.lineTo(c + 15, F - 58); g.fill(); }],
    chair: [22, 44, (g, x, F, r) => { const col = r() < 0.5 ? '#8a1f2a' : '#2a4a7a'; box_(g, x + 1, F - 44, 20, 28, '#6a4428'); g.fillStyle = col; g.fillRect(x + 4, F - 40, 14, 21); box_(g, x, F - 18, 22, 6, col); g.fillStyle = '#4a2e1a'; g.fillRect(x + 2, F - 12, 3, 12); g.fillRect(x + 17, F - 12, 3, 12); g.fillStyle = '#c9a43a'; U.circle(g, x + 3, F - 45, 2.4); g.fill(); U.circle(g, x + 19, F - 45, 2.4); g.fill(); }],
    candelabra: [24, 58, (g, x, F, r, rm) => { const c = x + 12; g.strokeStyle = '#c9a43a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(c, F); g.lineTo(c, F - 46); g.moveTo(c - 9, F - 50); g.quadraticCurveTo(c - 9, F - 40, c, F - 40); g.quadraticCurveTo(c + 9, F - 40, c + 9, F - 50); g.stroke(); box_(g, c - 8, F - 3, 16, 3, '#c9a43a'); for (const d of [-9, 0, 9]) candles.push({ x: c + d, y: F - (d ? 54 : 52), ph: r() * TAU, room: rm }); }],
    globe: [30, 46, (g, x, F) => { const c = x + 15; g.strokeStyle = '#6a4428'; g.lineWidth = 3; g.beginPath(); g.moveTo(c - 9, F); g.lineTo(c, F - 12); g.lineTo(c + 9, F); g.moveTo(c, F - 12); g.lineTo(c, F - 18); g.stroke(); g.fillStyle = '#2e6fa8'; U.circle(g, c, F - 31, 12); g.fill(); g.fillStyle = '#5aa04a'; U.blob(g, c - 3, F - 34, 6, 5, 0.4, 9); g.fill(); U.blob(g, c + 5, F - 27, 4, 9, 0.4, 8); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 2; g.beginPath(); g.arc(c, F - 31, 15, -1.9, 1.3); g.stroke(); }],
    armchair: [38, 38, (g, x, F, r) => { const col = ['#7a2b3a', '#2f5a3a', '#4a3a7a'][(r() * 3) | 0]; g.fillStyle = col; g.beginPath(); g.roundRect(x + 5, F - 38, 28, 30, 9); g.fill(); box_(g, x + 4, F - 18, 30, 12, col); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, F - 18, 22, 4); for (const dx of [0, 29]) { g.fillStyle = col; g.beginPath(); g.roundRect(x + dx, F - 24, 9, 18, 4); g.fill(); } g.fillStyle = '#3a2414'; g.fillRect(x + 4, F - 6, 4, 6); g.fillRect(x + 30, F - 6, 4, 6); }],
    lectern: [28, 46, (g, x, F) => { box_(g, x + 11, F - 36, 6, 36, '#6a4428'); box_(g, x + 4, F - 4, 20, 4, '#4a2e1a'); g.fillStyle = '#7a5030'; g.beginPath(); g.moveTo(x, F - 32); g.lineTo(x + 28, F - 42); g.lineTo(x + 28, F - 37); g.lineTo(x, F - 27); g.fill(); g.fillStyle = '#efe6cc'; g.beginPath(); g.moveTo(x + 3, F - 35); g.lineTo(x + 14, F - 45); g.lineTo(x + 25, F - 43); g.lineTo(x + 14, F - 37); g.fill(); g.strokeStyle = '#8a6a4a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 14, F - 45); g.lineTo(x + 14, F - 37); g.stroke(); }],
    chest: [36, 28, (g, x, F) => { box_(g, x, F - 18, 36, 18, '#6a4428'); g.fillStyle = '#7a5030'; g.beginPath(); g.moveTo(x, F - 18); g.quadraticCurveTo(x + 18, F - 34, x + 36, F - 18); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(x + 5, F - 24, 3, 24); g.fillRect(x + 28, F - 24, 3, 24); g.fillRect(x + 15, F - 20, 6, 7); }],
    clock: [22, 68, (g, x, F) => { box_(g, x + 3, F - 50, 16, 50, '#5a3a22'); box_(g, x, F - 68, 22, 20, '#7a5030'); box_(g, x + 1, F - 5, 20, 5, '#4a2e1a'); g.fillStyle = '#efe6cc'; U.circle(g, x + 11, F - 58, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 11, F - 62); g.lineTo(x + 11, F - 58); g.lineTo(x + 14, F - 56); g.stroke(); g.fillStyle = '#16100a'; g.fillRect(x + 7, F - 42, 8, 28); g.fillStyle = '#e8c547'; g.fillRect(x + 10.5, F - 40, 1.5, 18); U.circle(g, x + 11, F - 20, 4); g.fill(); }],
    skeleton: [22, 58, (g, x, F) => { const c = x + 11; box_(g, c - 9, F - 4, 18, 4, '#4a2e1a'); g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(c, F - 4); g.lineTo(c, F - 55); g.stroke(); g.strokeStyle = '#e8e2d0'; g.lineWidth = 1.8; g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(c - 7, F - 36 + k * 4); g.quadraticCurveTo(c, F - 41 + k * 4, c + 7, F - 36 + k * 4); } g.moveTo(c, F - 42); g.lineTo(c, F - 22); g.lineTo(c - 6, F - 5); g.moveTo(c, F - 22); g.lineTo(c + 6, F - 5); g.moveTo(c - 6, F - 40); g.lineTo(c - 9, F - 24); g.moveTo(c + 6, F - 40); g.lineTo(c + 9, F - 24); g.stroke(); g.fillStyle = '#e8e2d0'; U.ellipse(g, c, F - 49, 6, 6.5); g.fill(); g.fillStyle = '#2a2420'; U.circle(g, c - 2.5, F - 50, 1.6); g.fill(); U.circle(g, c + 2.5, F - 50, 1.6); g.fill(); }],
    sacks: [40, 30, (g, x, F) => { for (const [dx, dy, c] of [[10, 0, '#b89a6a'], [28, 0, '#a8885a'], [19, 14, '#c8aa78']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + dx - 10, F - dy); g.quadraticCurveTo(x + dx - 12, F - dy - 15, x + dx - 3, F - dy - 15); g.lineTo(x + dx, F - dy - 19); g.lineTo(x + dx + 3, F - dy - 15); g.quadraticCurveTo(x + dx + 12, F - dy - 15, x + dx + 10, F - dy); g.fill(); g.strokeStyle = '#6a5232'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + dx - 3, F - dy - 15); g.lineTo(x + dx + 3, F - dy - 15); g.stroke(); } }],
    cask: [30, 36, (g, x, F) => { g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(x + 4, F); g.quadraticCurveTo(x - 3, F - 18, x + 4, F - 36); g.lineTo(x + 26, F - 36); g.quadraticCurveTo(x + 33, F - 18, x + 26, F); g.fill(); g.fillStyle = '#3a3a44'; g.fillRect(x + 1, F - 29, 28, 3); g.fillRect(x + 1, F - 10, 28, 3); g.fillStyle = '#c9a43a'; g.fillRect(x + 13, F - 20, 4, 5); }],
    dresser: [46, 56, (g, x, F, r) => { box_(g, x, F - 24, 46, 24, '#6a4428'); box_(g, x + 3, F - 56, 40, 32, '#4a2e1a'); for (let s = 0; s < 2; s++) { box_(g, x + 3, F - 42 + s * 16, 40, 2, '#7a5030'); for (let k = 0; k < 4; k++) { g.fillStyle = ['#efe6cc', '#7ab0d8', '#d89a6a'][(r() * 3) | 0]; U.circle(g, x + 9 + k * 9.5, F - 48 + s * 16, 4); g.fill(); } } g.fillStyle = '#c9a43a'; U.circle(g, x + 12, F - 12, 2); g.fill(); U.circle(g, x + 34, F - 12, 2); g.fill(); }],
    armillary: [30, 50, (g, x, F) => { const c = x + 15; box_(g, c - 8, F - 4, 16, 4, '#4a2e1a'); g.strokeStyle = '#c9a43a'; g.lineWidth = 2; g.beginPath(); g.moveTo(c, F - 4); g.lineTo(c, F - 20); g.stroke(); for (const a of [0, 1.0, 2.1]) { U.ellipse(g, c, F - 34, 13, 5.5, a); g.stroke(); } U.circle(g, c, F - 34, 14); g.stroke(); g.fillStyle = '#7ab0ff'; U.circle(g, c, F - 34, 4); g.fill(); }],
    workbench: [52, 40, (g, x, F) => { box_(g, x, F - 22, 52, 5, '#7a5030'); box_(g, x + 4, F - 17, 4, 17, '#4a2e1a'); box_(g, x + 44, F - 17, 4, 17, '#4a2e1a'); g.fillStyle = '#7a9aaa'; g.fillRect(x + 6, F - 34, 14, 12); g.strokeStyle = '#7a9aaa'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 20, F - 28); g.lineTo(x + 27, F - 36); g.stroke(); g.fillStyle = '#a85a32'; g.fillRect(x + 32, F - 32, 11, 10); g.fillStyle = '#5aae4e'; U.ellipse(g, x + 35, F - 36, 3, 6, -0.4); g.fill(); U.ellipse(g, x + 41, F - 36, 3, 6, 0.4); g.fill(); }],
    perchstand: [28, 54, (g, x, F, r, rm) => { const c = x + 14; box_(g, c - 2, F - 38, 4, 38, '#6a4428'); box_(g, c - 10, F - 3, 20, 3, '#4a2e1a'); box_(g, c - 13, F - 40, 26, 4, '#7a5030'); perches.push({ x: c, y: F - 40, room: rm }); }],
  };
  const FOR_ROOM = { hall: ['armour', 'chair', 'candelabra', 'chair', 'armour', 'clock', 'chest'], library: ['globe', 'armchair', 'lectern', 'clock', 'candelabra', 'chest', 'armchair'], potions: ['cabinet', 'skeleton', 'cask', 'cabinet', 'sacks', 'chest', 'lectern'], observatory: ['armillary', 'globe', 'chest', 'lectern', 'clock'], greenhouse: ['workbench', 'sacks', 'cask', 'workbench'], owlery: ['perchstand', 'sacks', 'chest', 'perchstand'], kitchens: ['dresser', 'sacks', 'cask', 'dresser', 'cask'], dungeon: ['cask', 'chest', 'skeleton', 'sacks', 'armour'] };
  const taken = (x0, y0, x1, y1) => E.icons.some((ic) => ic.grow > 0.05 && x1 > ic.cx - 46 && x0 < ic.cx + 46 && y1 > ic.cy - 38 && y0 < ic.cy + 70);
  // draw a piece enlarged / shrunk about its bottom-left corner; lights and perches it registers move with it
  function scaled(g, x, F, s, draw) {
    const c0 = candles.length, p0 = perches.length;
    g.save(); g.translate(x, F); g.scale(s, s); g.translate(-x, -F); draw(); g.restore();
    for (const q of [...candles.slice(c0), ...perches.slice(p0)]) { q.x = x + (q.x - x) * s; q.y = F + (q.y - F) * s; }
  }
  function furnish(g, rm, r) {
    if (rm.virt) return;
    const { L, R, T, F, type } = rm, list = FOR_ROOM[type] || FOR_ROOM.hall;
    const busy = [rm.al, rm.ar].filter((a) => a.x1 - a.x0 >= 34).map((a) => [a.x0 - 2, a.x1 + 2]); // alcoves already hold their tall pieces
    let n = (r() * list.length) | 0;
    const room = (x0, x1) => { let top = T + 12; for (const ic of E.icons) if (ic.grow > 0.05 && x1 > ic.cx - 44 && x0 < ic.cx + 44 && ic.cy - 34 < F) top = Math.max(top, ic.cy + 60); return F - top; };
    for (let x = L + 8; x < R - 24; ) {
      let put = null;
      for (let k = 0; k < list.length && !put; k++) { const [w, h, draw] = FURN[list[(n + k) % list.length]], s = Math.min(1.35, (room(x, x + w * 1.35) - 3) / h);
        if (s >= 0.65 && x + w * s < R - 6 && !busy.some(([a, b]) => x + w * s > a && x < b)) put = [w * s, draw, k, s]; }
      if (!put) { x += 8; continue; }
      scaled(g, x, F, put[3], () => put[1](g, x, F, r, rm)); n += put[2] + 1; x += put[0] + 8 + r() * 18;
    }
    // bare wall above the alcove furniture: crossed swords and a shield, little shelves, hanging lamps
    const top = T + (type === 'hall' ? 160 : 70), bottom = F - (type === 'potions' ? 150 : 162);
    for (const a of [rm.al, rm.ar]) { if (a.x1 - a.x0 < 40 || ['greenhouse', 'owlery', 'observatory'].includes(type)) continue; const c = (a.x0 + a.x1) / 2;
      for (let y = bottom, k = (r() * 3) | 0; y > top; y -= 58, k++) { if (taken(c - 20, y - 24, c + 20, y + 24) || frames.some((q) => q.room === rm && Math.abs(q.x - c) < 30 && Math.abs(q.y + 19 - y) < 48)) continue;
        if (k % 3 === 0) { g.strokeStyle = '#c4cad8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(c - 16, y - 18); g.lineTo(c + 16, y + 16); g.moveTo(c + 16, y - 18); g.lineTo(c - 16, y + 16); g.stroke(); g.fillStyle = HOUSE[(rm.seed + k) % 4]; g.beginPath(); g.moveTo(c - 11, y - 12); g.lineTo(c + 11, y - 12); g.lineTo(c + 11, y + 2); g.quadraticCurveTo(c + 8, y + 12, c, y + 16); g.quadraticCurveTo(c - 8, y + 12, c - 11, y + 2); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#e8c547'; star(g, c, y - 1, 5); }
        else if (k % 3 === 1) { box_(g, c - 18, y + 8, 36, 4, '#6a4428'); for (let q = 0; q < 3; q++) { g.fillStyle = ['#8a2f2f', '#7ab0d8', '#c9a43a', '#5aae4e'][(r() * 4) | 0]; const h = 8 + r() * 10; g.beginPath(); g.roundRect(c - 15 + q * 11, y + 8 - h, 8, h, 3); g.fill(); } }
        else { g.strokeStyle = '#3a3a44'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(c, y - 22); g.lineTo(c, y - 6); g.stroke(); box_(g, c - 6, y - 6, 12, 14, '#4a4a52'); g.fillStyle = '#ffd27a'; g.fillRect(c - 4, y - 4, 8, 10); fires.push({ x: c, y: y + 1, s: 0.55, ph: r() * 6, room: rm, lamp: true }); } } }
  }

  // ------------------------------------------------------------ rooms (static interior + positions of animated things)
  function drawRoom(g, rm) {
    const { L, T, R, F, type } = rm, r = U.rng(rm.seed + 3), W2 = R - L, H2 = F - T;
    const WALLC = { dorm: ['#5a3e4a', '#3e2a34'], hall: ['#6a5248', '#4e3a34'], library: ['#4e3426', '#3a2418'], potions: ['#3e4c44', '#2c3832'], observatory: ['#232a52', '#161a3a'], greenhouse: ['#2e5244', '#1e3a30'], owlery: ['#5c5048', '#463c36'], kitchens: ['#6e3e2c', '#52301e'], dungeon: ['#34343e', '#24242c'] }[type];
    // stone frame + carved interior
    g.fillStyle = rm.frameC || '#4a4660'; g.fillRect(L - WALL, T - WALL, W2 + WALL * 2, H2 + WALL * 2 - 4);
    const ig = g.createLinearGradient(0, T, 0, F); ig.addColorStop(0, WALLC[1]); ig.addColorStop(0.5, WALLC[0]); ig.addColorStop(1, WALLC[1]); g.fillStyle = ig; g.fillRect(L, T, W2, H2);
    // wall texture per room kind
    if (type === 'library') { g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let x = L + 20; x < R; x += 22) { g.beginPath(); g.moveTo(x, T); g.lineTo(x, F); g.stroke(); } }
    else if (type === 'kitchens') { for (let y = T, row = 0; y < F; y += 9, row++) for (let x = L - (row % 2) * 9; x < R; x += 18) { g.fillStyle = `rgba(${r() < 0.5 ? '255,180,140' : '40,10,0'},.07)`; g.fillRect(x + 1, y + 1, 16, 7); } }
    else if (type === 'greenhouse') { g.fillStyle = 'rgba(170,230,200,.08)'; for (let x = L; x < R; x += 34) g.fillRect(x, T, 32, H2); g.strokeStyle = 'rgba(200,240,220,.22)'; g.lineWidth = 2; for (let x = L; x < R; x += 34) { g.beginPath(); g.moveTo(x, T); g.lineTo(x, F); g.stroke(); } for (let y = T + 30; y < F; y += 44) { g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); } }
    else if (type === 'observatory') { g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < W2 * H2 / 900; i++) g.fillRect(L + r() * W2, T + r() * H2, 1.2, 1.2); g.strokeStyle = 'rgba(200,210,255,.18)'; g.lineWidth = 1; for (let c = 0; c < 4; c++) { g.beginPath(); for (let k = 0; k < 4; k++) { const x = L + r() * W2, y = T + r() * H2; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
    else { for (let y = T, row = 0; y < F; y += 14, row++) for (let x = L - (row % 2) * 15; x < R; x += 30) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${type === 'dungeon' ? 0.06 : 0.04})`; g.fillRect(x + 1, y + 1, 28, 12); } }
    // hall: an enchanted ceiling showing the night sky
    if (type === 'hall' && rm.band > 18) { const sg = g.createLinearGradient(0, T, 0, T + rm.band + 6); sg.addColorStop(0, '#0c1236'); sg.addColorStop(1, 'rgba(40,40,100,0)'); g.fillStyle = sg; g.fillRect(L, T, W2, rm.band + 6); g.fillStyle = '#fff'; for (let i = 0; i < W2 / 9; i++) g.fillRect(L + r() * W2, T + r() * rm.band * 0.8, 1.3, 1.3); }
    // light: warm glow towards the floor, darker corners
    const lg = g.createRadialGradient((L + R) / 2, F - H2 * 0.3, 10, (L + R) / 2, F - H2 * 0.3, Math.max(W2, H2) * 0.8); lg.addColorStop(0, type === 'observatory' || type === 'dungeon' ? 'rgba(120,140,255,.08)' : 'rgba(255,190,110,.14)'); lg.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = lg; g.fillRect(L, T, W2, H2);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(L, T, W2, 5); g.fillRect(L, T, 4, H2); g.fillRect(R - 4, T, 4, H2);
    // empty (virtual) rooms: a tall stained-glass window where icons would be
    if (rm.virt) stained(g, (rm.bx0 + rm.bx1) / 2, rm.by0, rm.bx1 - rm.bx0, rm.by1 - rm.by0, r);
    // floor
    const fc = { dorm: '#6a4a3a', hall: '#7a5a3a', library: '#5a3a22', kitchens: '#8a6a4a', greenhouse: '#5a4a32', owlery: '#8a7a4a', dungeon: '#3a3a42', potions: '#4a4040', observatory: '#3a3a5a' }[type];
    g.fillStyle = fc; g.fillRect(L, F, W2, 5); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(L, F, W2, 1);
    // alcove furniture, floor strip, top band
    const al = rm.al, ar = rm.ar, aw = (a) => a.x1 - a.x0, tall = Math.min(150, H2 - 16);
    const both = [al, ar].filter((a) => aw(a) >= 34);
    furnish(g, rm, U.rng(rm.seed + 17));
    const sconce = (x, y) => { if (U.onIcon(E.icons, x, y, 8)) return; g.fillStyle = '#2a1e14'; g.fillRect(x - 1.5, y, 3, 8); g.fillRect(x - 4, y + 6, 8, 2); fires.push({ x, y: y - 2, s: 0.65, ph: r() * 6, room: rm }); };
    if (type === 'hall') {
      both.forEach((a, i) => { const hasHearth = i === 0 && aw(a) >= 56 && H2 >= 90, bh = Math.min(90, H2 - (hasHearth ? 120 : 60)); if (bh >= 40) banner(g, (a.x0 + a.x1) / 2, T + 10, bh, HOUSE[(rm.seed + i) % 4]); if (hasHearth) hearth(g, a.x0 + aw(a) / 2, F, Math.min(aw(a) - 8, 64), rm); });
      if (rm.walk && !rm.virt || rm.virt) tables(g, rm, r);
      if (rm.band >= 26) for (let x = L + 18; x < R - 12; x += 30) candles.push({ x: x + (r() - 0.5) * 8, y: T + 10 + r() * Math.max(4, rm.band - 26), ph: r() * TAU, room: rm });
      for (const a of both) for (let y = T + 160; y < F - 100; y += 46) candles.push({ x: (a.x0 + a.x1) / 2 + (r() - 0.5) * 12, y, ph: r() * TAU, room: rm });
      if (both.length > 1 && aw(both[1]) >= 60 && H2 >= 130) swings.push(mkSwing(both[1], rm, r));
    } else if (type === 'library') {
      // the great magical library: shelves from floor to vaulted ceiling in both alcoves, a railed reading gallery
      // halfway up them, ladders, and candles floating under the vault
      both.forEach((a, i) => { const full = H2 - 10, sh = { x0: a.x0, x1: a.x1, y0: F - full, y1: F, room: rm }; bookshelf(g, sh, r); shelves.push(sh); if (aw(a) >= 40) ladders.push({ sh, x: a.x0 + 8, tx: a.x0 + 8, t: 0 });
        if (full > 140) { const gy = F - Math.round(full * 0.5); g.fillStyle = '#3a2414'; g.fillRect(a.x0 - 2, gy, aw(a) + 4, 5); g.fillStyle = '#c9a43a'; g.fillRect(a.x0 - 2, gy, aw(a) + 4, 1.2); g.fillStyle = '#4a3020'; g.fillRect(a.x0 - 2, gy - 14, aw(a) + 4, 2); for (let x = a.x0 + 2; x < a.x1; x += 7) g.fillRect(x, gy - 13, 1.6, 13); } });
      if (rm.band >= 26) for (let x = L + 22; x < R - 16; x += 38) candles.push({ x: x + (r() - 0.5) * 10, y: T + 10 + r() * Math.max(4, rm.band - 26), ph: r() * TAU, room: rm });
      if (both.length && aw(both[both.length - 1]) >= 60 && H2 >= 130) swings.push(mkSwing(both[both.length - 1], rm, r));
      if (rm.walk) readingTables(g, rm, r);
      if (rm.band >= 44) frameRow(rm, T + 8, r);
    } else if (type === 'dorm') {
      // sleeping chamber: four-poster beds in house colours (curtains drawn back), trunks at their feet, a rug; more
      // beds along the floor strip under the icons, and night lights on the wall
      const bed = (x, w, col) => { const y = F, hh = Math.min(70, H2 - 20); g.fillStyle = '#4a2e1a'; for (const px of [x, x + w - 4]) g.fillRect(px, y - hh, 4, hh); g.fillRect(x - 2, y - hh - 4, w + 4, 5);
        g.fillStyle = col; g.fillRect(x, y - hh, w, 8); g.beginPath(); g.moveTo(x + 4, y - hh + 8); g.quadraticCurveTo(x + 12, y - hh * 0.5, x + 5, y - 18); g.lineTo(x + 4, y - 18); g.fill(); g.beginPath(); g.moveTo(x + w - 4, y - hh + 8); g.quadraticCurveTo(x + w - 12, y - hh * 0.5, x + w - 5, y - 18); g.lineTo(x + w - 4, y - 18); g.fill();
        g.fillStyle = '#5a3a22'; g.fillRect(x + 2, y - 14, w - 4, 6); g.fillStyle = '#efe6d0'; g.fillRect(x + 4, y - 20, w - 8, 6); g.fillStyle = col; g.beginPath(); g.roundRect(x + w * 0.32, y - 22, w * 0.62, 9, 3); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(x + w * 0.32, y - 19, w * 0.62, 1.2); g.fillStyle = '#fff8ea'; g.beginPath(); g.roundRect(x + 6, y - 24, w * 0.24, 7, 3); g.fill();
        g.fillStyle = '#5a3a22'; g.fillRect(x + 3, y - 8, 4, 8); g.fillRect(x + w - 7, y - 8, 4, 8); };
      both.forEach((a, i) => { if (aw(a) < 40) return; const w = Math.min(64, aw(a) - 6); bed(a.x0 + (aw(a) - w) / 2, w, HOUSE[(rm.seed + i) % 4]); g.fillStyle = '#7a4a2a'; g.fillRect(a.x0 + (aw(a) - w) / 2 + w * 0.3, F - 8, w * 0.4, 8); sconce((a.x0 + a.x1) / 2, F - Math.min(70, H2 - 20) - 26); });
      if (rm.walk && rm.strip >= 40) for (let x = rm.bx0 + 10; x + 50 < rm.bx1; x += 64) { if (E.icons.some((ic) => ic.cx + 46 > x && ic.cx - 46 < x + 50 && ic.cy + 70 > F - 40)) continue; const y = F; g.fillStyle = '#4a2e1a'; g.fillRect(x, y - 26, 4, 26); g.fillRect(x + 46, y - 18, 4, 18); g.fillStyle = '#efe6d0'; g.fillRect(x + 3, y - 18, 44, 6); g.fillStyle = HOUSE[((x / 64) | 0) % 4]; g.beginPath(); g.roundRect(x + 16, y - 21, 31, 8, 3); g.fill(); g.fillStyle = '#fff8ea'; g.beginPath(); g.roundRect(x + 5, y - 22, 11, 6, 3); g.fill(); }
      g.fillStyle = 'rgba(140,40,50,.35)'; g.fillRect(L + W2 * 0.2, F - 2, W2 * 0.6, 2);
      if (rm.band >= 30) for (let x = L + 30; x < R - 20; x += 70) { if (U.onIcon(E.icons, x, T + 14, 10)) continue; g.strokeStyle = '#5a5054'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + 12); g.stroke(); candles.push({ x, y: T + 14, ph: r() * TAU, room: rm }); }
    } else if (type === 'potions') {
      both.forEach((a, i) => { const cx = (a.x0 + a.x1) / 2; if (aw(a) >= 40) { shelfJars(g, a.x0 + 2, a.x1 - 2, F - 90, r); if (H2 > 150) shelfJars(g, a.x0 + 2, a.x1 - 2, F - 128, r); cauldrons.push({ x: cx, y: F, R: Math.min(20, aw(a) * 0.34), col: ['#7dff6a', '#ff6ad5', '#6ad8ff', '#ffb84a'][(rm.seed + i) % 4], ph: r() * 6, room: rm, xa: a.x0 + 4, xb: a.x1 - 4 }); }
        if (i === 1 && H2 > 190 && aw(a) >= 50) { blackboard(g, a.x0 + 4, T + 14, aw(a) - 8, 40); a.busy = true; } });
      if (rm.walk) bench(g, rm, r);
      if (rm.band >= 44) frameRow(rm, T + 8, r);
    } else if (type === 'observatory') {
      both.forEach((a, i) => { if (i === 0 && aw(a) >= 44) scopes.push({ x: a.x0 + aw(a) * 0.4, y: F - 30, L: Math.min(70, aw(a) + 20), ph: rm.seed % 5, room: rm }); else if (aw(a) >= 40) starChart(g, a.x0 + 4, F - Math.min(tall, 110), aw(a) - 8, Math.min(tall, 110) - 20, r); });
      if (rm.band >= 36) orreries.push({ x: (L + R) / 2, y: T + rm.band / 2 + 4, R: Math.min(rm.band / 2 - 2, 60), room: rm });
      if (rm.walk) desk(g, rm, r);
    } else if (type === 'greenhouse') {
      both.forEach((a, i) => { const cx = (a.x0 + a.x1) / 2; bigPlant(g, cx, F, Math.min(tall, 120), aw(a), r, i); if (i === 1 && aw(a) >= 40) snaps.push({ x: cx, y: F - Math.min(tall, 120) * 0.55, ph: r() * 6, room: rm }); });
      if (rm.walk) pots(g, rm, r);
      if (rm.band > 16) vines(g, rm, r);
    } else if (type === 'owlery') {
      g.fillStyle = 'rgba(230,200,110,.5)'; for (let i = 0; i < W2 / 3; i++) { const x = L + r() * W2; g.fillRect(x, F - 2 - r() * 4, 6, 1); }
      both.forEach((a) => { for (let y = F - 40; y > T + 30; y -= 52) { g.fillStyle = '#5a3a22'; g.fillRect(a.x0, y, aw(a), 4); for (let x = a.x0 + 14; x < a.x1 - 8; x += 26) perches.push({ x, y, room: rm }); } });
      if (rm.band >= 30) { const wx = (L + R) / 2; g.fillStyle = '#141a3a'; U.circle(g, wx, T + rm.band / 2 + 4, Math.min(16, rm.band / 2 - 2)); g.fill(); g.strokeStyle = '#8a7a6a'; g.lineWidth = 3; g.stroke(); }
    } else if (type === 'kitchens') {
      both.forEach((a, i) => { if (i === 0 && aw(a) >= 56 && H2 >= 90) hearth(g, (a.x0 + a.x1) / 2, F, Math.min(aw(a) - 6, 70), rm, true); else if (aw(a) >= 34) { pans(g, a.x0 + 2, a.x1 - 2, F - Math.min(tall, 120), r); barrels(g, a.x0 + 2, a.x1 - 2, F, r); } });
      if (rm.walk) counter(g, rm, r);
      if (rm.band >= 44 && W2 > 220) frameRow(rm, T + 8, r);
      if (rm.band > 20) for (let x = L + 16; x < R - 10; x += 34) { if (r() < 0.4 || frames.some((f) => f.room === rm && Math.abs(f.x - x) < 26)) continue; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + 10); g.stroke(); g.fillStyle = r() < 0.5 ? '#efe6cc' : '#8a3a2a'; U.ellipse(g, x, T + 15, 4, 7); g.fill(); }
    } else if (type === 'dungeon') {
      both.forEach((a, i) => { if (aw(a) >= 40 && H2 >= 70) { const ch = Math.min(tall, 90); cell(g, a.x0, a.x1, F, ch, r); if (F - ch - 26 > T + 8) sconce((a.x0 + a.x1) / 2, F - ch - 22); } });
      for (let x = L + 30; x < R - 20; x += 90) { if (U.onIcon(E.icons, x, T + 14, 10)) continue; g.strokeStyle = '#6a6a74'; g.lineWidth = 2; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(x, T); g.quadraticCurveTo(x + 16, T + 26, x + 32, T); g.stroke(); g.setLineDash([]); }
      g.fillStyle = 'rgba(200,180,110,.35)'; for (let i = 0; i < W2 / 6; i++) g.fillRect(L + r() * W2, F - 2 - r() * 3, 5, 1);
      if (rm.walk) { g.fillStyle = '#5a4a3a'; const bx = L + W2 * 0.3; if (!U.onIcon(E.icons, bx, F - 10, 8)) { g.fillRect(bx - 7, F - 14, 14, 14); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; g.strokeRect(bx - 7, F - 14, 14, 14); } }
      for (let i = 0; i < 2; i++) drips.push({ x: L + 20 + r() * (W2 - 40), y0: T + 2, y1: F, t: r() * 3, room: rm });
    }
    // decor in the free gaps between icon clusters (only where nothing, icon or label, is within reach)
    if (!rm.virt && rm.icons.length > 1) { const used = [];
      for (let y = rm.by0 + 10; y < rm.by1 - 40; y += 56) for (let x = rm.bx0 + 30; x < rm.bx1 - 30; x += 64) {
        const bw = 44, bh = 44, x0 = x - bw / 2, y0 = y; if (E.icons.some((ic) => ic.cx + 42 + 10 > x0 && ic.cx - 42 - 10 < x0 + bw && ic.cy + 68 + 8 > y0 && ic.cy - 34 - 8 < y0 + bh)) continue;
        if (used.some((u) => Math.abs(u[0] - x) < 70 && Math.abs(u[1] - y) < 60)) continue; used.push([x, y]); filler(g, type, x, y0, bw, bh, r, rm); } }
    // alcove portraits (one each, high on the wall) when the alcove has spare height above its furniture
    if (H2 >= 230 && !['greenhouse', 'observatory', 'owlery'].includes(type)) for (const a of both) if (aw(a) >= 40 && !a.busy) { const fw = Math.min(30, aw(a) - 10), fy = T + (type === 'hall' ? 110 : 14); if (type === 'hall' ? fy + 44 < F - 100 : fy + 40 < F - tall - 34) frames.push(mkFrame((a.x0 + a.x1) / 2, fy, fw, 38, rm, r)); }
  }
  function filler(g, type, x, y, w, h, r, rm) {
    const sh = (yy) => { g.fillStyle = '#4a3020'; g.fillRect(x - w / 2, yy, w, 3); };
    if (type === 'greenhouse') { sh(y + h - 10); for (let k = -1; k <= 1; k++) { const px = x + k * 13; g.fillStyle = '#a85a32'; g.fillRect(px - 5, y + h - 19, 10, 9); const c = ['#5aae4e', '#3f8a44', '#7acb5a'][(r() * 3) | 0]; g.fillStyle = c; for (let q = 0; q < 3; q++) { U.ellipse(g, px + (q - 1) * 3, y + h - 24 - r() * 5, 2.6, 5, (q - 1) * 0.5); g.fill(); } } }
    else if (type === 'dorm') { g.fillStyle = '#7a3a30'; g.fillRect(x - 16, y + 6, 32, 26); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.5; g.strokeRect(x - 16, y + 6, 32, 26); g.beginPath(); g.moveTo(x - 16, y + 19); g.lineTo(x + 16, y + 19); g.moveTo(x, y + 6); g.lineTo(x, y + 32); g.stroke(); }
    else if (type === 'library') bookshelf(g, { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, room: rm }, r); // (no flying books from these: they sit between icons)
    else if (type === 'hall') { for (let k = 0; k < 3; k++) candles.push({ x: x + (k - 1) * 13, y: y + 10 + (k % 2) * 8, ph: r() * TAU, room: rm }); }
    else if (type === 'potions') { shelfJars(g, x - w / 2, x + w / 2, y + h - 6, r); shelfJars(g, x - w / 2, x + w / 2, y + h - 28, r); }
    else if (type === 'kitchens') { pans(g, x - w / 2, x + w / 2, y + 6, r); }
    else if (type === 'observatory') { starChart(g, x - w / 2 + 4, y + 2, w - 8, h - 6, r); }
    else if (type === 'owlery') { g.fillStyle = '#5a3a22'; g.fillRect(x - w / 2, y + h - 8, w, 4); perches.push({ x, y: y + h - 8, room: rm }); }
    else if (type === 'dungeon') { g.strokeStyle = '#6a6a74'; g.lineWidth = 2; g.setLineDash([3, 2]); for (const dx of [-10, 10]) { g.beginPath(); g.moveTo(x + dx, y + 4); g.lineTo(x + dx, y + 28); g.stroke(); } g.setLineDash([]); g.strokeStyle = '#8a8a94'; for (const dx of [-10, 10]) { U.circle(g, x + dx, y + 32, 4); g.stroke(); } }
  }
  function stained(g, cx, y0, w, h, r) {
    const ww = Math.min(w * 0.5, 120), hh = h * 0.95, x0 = cx - ww / 2;
    g.save(); g.beginPath(); g.moveTo(x0, y0 + hh); g.lineTo(x0, y0 + ww / 2); g.arc(cx, y0 + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x0 + ww, y0 + hh); g.closePath(); g.fillStyle = '#1a1430'; g.fill(); g.clip();
    const cs = ['#c0392b', '#2e5fa8', '#1f8a4c', '#d4a017', '#8e44ad', '#16a085'];
    for (let y = y0; y < y0 + hh; y += 18) for (let x = x0; x < x0 + ww; x += 16) { g.fillStyle = cs[(r() * cs.length) | 0]; g.globalAlpha = 0.55 + r() * 0.35; g.fillRect(x + 1, y + 1, 14, 16); }
    g.globalAlpha = 1; g.fillStyle = '#f6e27a'; U.circle(g, cx, y0 + ww * 0.5, ww * 0.18); g.fill(); g.restore();
    g.strokeStyle = '#2a2236'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0 + hh); g.lineTo(x0, y0 + ww / 2); g.arc(cx, y0 + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x0 + ww, y0 + hh); g.stroke();
  }
  function banner(g, x, y, h, col) { g.fillStyle = '#c9a43a'; g.fillRect(x - 13, y - 2, 26, 3); g.fillStyle = col; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.lineTo(x + 12, y + h); g.lineTo(x, y + h - 10); g.lineTo(x - 12, y + h); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 4, y, 8, h - 6); g.fillStyle = 'rgba(255,230,150,.9)'; star(g, x, y + h * 0.35, 7); }
  function hearth(g, x, F, w, rm, pot) {
    const h = Math.min(80, w * 1.1); g.fillStyle = '#6a5a56'; g.fillRect(x - w / 2, F - h, w, h); g.fillStyle = '#7a6a66'; g.fillRect(x - w / 2 - 4, F - h - 6, w + 8, 8);
    g.fillStyle = '#140808'; g.beginPath(); g.moveTo(x - w * 0.34, F); g.lineTo(x - w * 0.34, F - h * 0.45); g.quadraticCurveTo(x, F - h * 0.78, x + w * 0.34, F - h * 0.45); g.lineTo(x + w * 0.34, F); g.fill();
    fires.push({ x, y: F - 8, s: 1.6, ph: 0, room: rm, hearth: true });
    if (pot) { g.strokeStyle = '#2a2a30'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, F - h * 0.62); g.lineTo(x, F - 26); g.stroke(); g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(x, F - 20, 10, 0, Math.PI); g.fill(); g.fillRect(x - 11, F - 22, 22, 3); ladles.push({ x, y: F - 22, room: rm }); }
  }
  function tables(g, rm, r) {
    const x0 = rm.L + 10, x1 = rm.R - 10, ty = rm.F - 18, n = Math.max(1, Math.round((x1 - x0) / 260)), seg = (x1 - x0) / n;
    if (rm.F - rm.by1 < 26) return;
    for (let k = 0; k < n; k++) { const a = x0 + k * seg + 8, b = x0 + (k + 1) * seg - 8; g.fillStyle = '#5a3a22'; g.fillRect(a, ty + 9, b - a, 5); g.fillStyle = '#7a5030'; g.fillRect(a - 4, ty, b - a + 8, 5); g.fillStyle = '#4a2e1a'; for (const lx of [a + 4, b - 6]) g.fillRect(lx, ty + 5, 3, 13);
      g.fillStyle = '#efe6cc'; g.fillRect(a, ty - 1, b - a, 2); for (let x = a + 10; x < b - 8; x += 22) { g.fillStyle = '#e8e0d0'; U.ellipse(g, x, ty - 1, 6, 1.6); g.fill(); g.fillStyle = r() < 0.5 ? '#c9a43a' : '#b0b0c0'; g.fillRect(x + 8, ty - 7, 3, 6); if (r() < 0.3) { g.fillStyle = ['#d8742a', '#c0392b', '#e8c547'][(r() * 3) | 0]; U.circle(g, x, ty - 4, 3); g.fill(); } } }
  }
  function readingTables(g, rm, r) { const n = Math.max(1, Math.floor((rm.bx1 - rm.bx0) / 200)); for (let k = 0; k < n; k++) { const x = U.lerp(rm.bx0 + 40, rm.bx1 - 40, n > 1 ? k / (n - 1) : 0.5), y = rm.F - 16; g.fillStyle = '#6a4428'; g.fillRect(x - 30, y, 60, 4); g.fillStyle = '#4a2e1a'; g.fillRect(x - 26, y + 4, 3, 12); g.fillRect(x + 23, y + 4, 3, 12); g.fillStyle = '#2e5fa8'; g.fillRect(x - 20, y - 4, 14, 4); g.fillStyle = '#efe6cc'; g.fillRect(x - 4, y - 2, 16, 2); g.fillStyle = '#3a3a2a'; g.fillRect(x + 18, y - 10, 2, 10); fires.push({ x: x + 19, y: y - 12, s: 0.5, ph: r() * 6, room: rm, lamp: true }); } }
  function bench(g, rm, r) { const a = rm.L + 14, b = rm.R - 14, y = rm.F - 16; g.fillStyle = '#5a4a3e'; g.fillRect(a, y, b - a, 4); g.fillStyle = '#3e322a'; for (let x = a + 6; x < b; x += 120) g.fillRect(x, y + 4, 3, 12); for (let x = a + 10; x < b - 10; x += 16 + r() * 12) { const c = ['#7dff6a', '#ff6ad5', '#6ad8ff', '#ffb84a', '#c08aff'][(r() * 5) | 0]; g.fillStyle = 'rgba(220,230,240,.7)'; g.beginPath(); g.arc(x, y - 4, 4, 0, TAU); g.fill(); g.fillRect(x - 1, y - 11, 2, 5); g.fillStyle = c; g.beginPath(); g.arc(x, y - 3.5, 3, 0, Math.PI); g.fill(); } }
  function shelfJars(g, a, b, y, r) { g.fillStyle = '#4a3020'; g.fillRect(a, y, b - a, 4); for (let x = a + 5; x < b - 4; x += 9) { const h = 8 + r() * 8; g.fillStyle = ['#7dff6a', '#ff6ad5', '#6ad8ff', '#ffb84a', '#c08aff', '#e8e0d0'][(r() * 6) | 0]; g.globalAlpha = 0.85; g.fillRect(x - 3, y - h, 6, h); g.globalAlpha = 1; g.fillStyle = '#3a2a1a'; g.fillRect(x - 3, y - h - 2, 6, 2); } }
  function blackboard(g, x, y, w, h) { g.fillStyle = '#5a3a22'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = '#1e3a2e'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(240,240,230,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 6, y + 10); g.lineTo(x + w * 0.6, y + 10); g.moveTo(x + 6, y + 18); g.lineTo(x + w * 0.4, y + 18); g.stroke(); g.beginPath(); g.arc(x + w * 0.75, y + h * 0.6, 8, 0, TAU); g.stroke(); }
  function desk(g, rm, r) { const x = (rm.bx0 + rm.bx1) / 2, y = rm.F - 16; g.fillStyle = '#4a3a5a'; g.fillRect(x - 40, y, 80, 4); g.fillStyle = '#2e2440'; g.fillRect(x - 36, y + 4, 3, 12); g.fillRect(x + 33, y + 4, 3, 12); g.fillStyle = '#efe6cc'; g.fillRect(x - 30, y - 2, 22, 2); g.fillStyle = '#2e5fa8'; U.circle(g, x + 16, y - 7, 6); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 16, y - 7, 8, 0.3, Math.PI - 0.3); g.stroke(); }
  function starChart(g, x, y, w, h, r) { g.fillStyle = '#e8dcb0'; g.fillRect(x, y, w, h); g.strokeStyle = '#5a4a8a'; g.lineWidth = 1; g.beginPath(); g.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.4, 0, TAU); g.stroke(); g.fillStyle = '#3a3a6a'; for (let i = 0; i < 14; i++) g.fillRect(x + 4 + r() * (w - 8), y + 4 + r() * (h - 8), 1.6, 1.6); }
  function bigPlant(g, x, F, h, w, r, i) {
    g.fillStyle = '#8a4a2a'; g.beginPath(); g.moveTo(x - 14, F); g.lineTo(x - 17, F - 20); g.lineTo(x + 17, F - 20); g.lineTo(x + 14, F); g.fill(); g.fillStyle = '#a85a32'; g.fillRect(x - 18, F - 22, 36, 4);
    const lw = Math.max(3, Math.min(w * 0.5 - 12, 30)); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.32, L = h * (0.5 + r() * 0.45); g.strokeStyle = '#2f6a34'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, F - 20); g.quadraticCurveTo(x + Math.cos(a) * L * 0.3, F - 20 - L * 0.6, x + Math.cos(a) * lw, F - 20 - L); g.stroke(); g.fillStyle = k % 2 ? '#3f8a44' : '#5aae4e'; U.ellipse(g, x + Math.cos(a) * lw, F - 20 - L, 10, 4, a + Math.PI / 2); g.fill(); }
    if (i === 0) for (let k = 0; k < 3; k++) { g.fillStyle = '#ff7ab8'; U.circle(g, x + (k - 1) * 9, F - 20 - h * 0.55 + k * 6, 3.5); g.fill(); }
  }
  function pots(g, rm, r) { for (let x = rm.L + 16; x < rm.R - 12; x += 34 + r() * 20) { if (U.onIcon(E.icons, x, rm.F - 18, 4)) continue; g.fillStyle = '#a85a32'; g.fillRect(x - 7, rm.F - 12, 14, 12); g.fillStyle = '#c06a3a'; g.fillRect(x - 8, rm.F - 14, 16, 3); const c = ['#5aae4e', '#3f8a44', '#7acb5a'][(r() * 3) | 0]; for (let k = 0; k < 4; k++) { g.fillStyle = c; U.ellipse(g, x + (k - 1.5) * 4, rm.F - 18 - r() * 6, 3, 6, (k - 1.5) * 0.4); g.fill(); } if (r() < 0.4) { g.fillStyle = r() < 0.5 ? '#ffd23f' : '#c08aff'; U.circle(g, x, rm.F - 25, 3); g.fill(); } } }
  function vines(g, rm, r) { for (let x = rm.L + 10; x < rm.R - 6; x += 22 + r() * 30) { const L = Math.min(rm.band - 2, 14 + r() * 30); if (L < 8) continue; g.strokeStyle = '#3f7a40'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, rm.T); g.quadraticCurveTo(x + 6, rm.T + L / 2, x, rm.T + L); g.stroke(); for (let y = rm.T + 5; y < rm.T + L; y += 6) { g.fillStyle = '#5aae4e'; U.ellipse(g, x + 3, y, 3, 2); g.fill(); } } }
  function pans(g, a, b, y, r) { g.fillStyle = '#4a2e1a'; g.fillRect(a, y, b - a, 3); for (let x = a + 8; x < b - 6; x += 15) { g.fillStyle = '#c87a3a'; U.circle(g, x, y + 14, 6); g.fill(); g.fillStyle = '#e8a060'; U.circle(g, x - 1.5, y + 12.5, 2.2); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x, y + 8); g.stroke(); } }
  function barrels(g, a, b, F, r) { for (let x = a + 12; x < b - 8; x += 26) { g.fillStyle = '#7a4a2a'; g.beginPath(); g.roundRect(x - 10, F - 26, 20, 26, 5); g.fill(); g.fillStyle = '#4a3a2a'; g.fillRect(x - 10, F - 20, 20, 2); g.fillRect(x - 10, F - 8, 20, 2); } }
  function counter(g, rm, r) { const a = rm.L + 12, b = rm.R - 12, y = rm.F - 18; g.fillStyle = '#7a5a3a'; g.fillRect(a, y, b - a, 18); g.fillStyle = '#a07a50'; g.fillRect(a - 3, y - 3, b - a + 6, 4); for (let x = a + 14; x < b - 10; x += 30 + r() * 20) { const k = (r() * 4) | 0; if (k === 0) { g.fillStyle = '#d8a050'; U.ellipse(g, x, y - 6, 10, 5); g.fill(); g.strokeStyle = '#a06a2a'; g.lineWidth = 1; for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(x + q * 4 - 2, y - 9); g.lineTo(x + q * 4 + 2, y - 4); g.stroke(); } } else if (k === 1) { g.fillStyle = '#c06a3a'; g.beginPath(); g.arc(x, y - 3, 9, Math.PI, 0); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(x - 6, y - 5, 12, 2); } else if (k === 2) { g.fillStyle = '#e8e0d0'; U.ellipse(g, x, y - 2, 9, 2.5); g.fill(); g.fillStyle = '#c0392b'; U.circle(g, x - 3, y - 5, 3); g.fill(); g.fillStyle = '#7acb5a'; U.circle(g, x + 3, y - 5, 3); g.fill(); } else { g.fillStyle = '#b0b0c0'; g.fillRect(x - 5, y - 12, 10, 12); g.fillStyle = '#8a8a9a'; g.fillRect(x - 6, y - 13, 12, 2); } } }
  function cell(g, a, b, F, h, r) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(a, F - h, b - a, h); g.fillStyle = 'rgba(200,180,110,.4)'; g.fillRect(a + 4, F - 4, b - a - 8, 3); g.strokeStyle = '#6a6a74'; g.lineWidth = 3; for (let x = a + 4; x < b; x += 9) { g.beginPath(); g.moveTo(x, F - h); g.lineTo(x, F); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(a, F - h + 4); g.lineTo(b, F - h + 4); g.moveTo(a, F - h * 0.5); g.lineTo(b, F - h * 0.5); g.stroke(); g.fillStyle = '#c9a43a'; g.fillRect(a + (b - a) * 0.7, F - h * 0.5 - 3, 6, 7); }
  function bookshelf(g, sh, r) {
    const { x0, x1, y0, y1 } = sh; g.fillStyle = '#3a2214'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = '#5a3a22'; g.fillRect(x0 - 2, y0 - 4, x1 - x0 + 4, 5);
    sh.slots = [];
    for (let y = y0 + 6; y < y1 - 16; y += 24) { g.fillStyle = '#5a3a22'; g.fillRect(x0, y + 18, x1 - x0, 3); for (let x = x0 + 3; x < x1 - 5;) { const bw = 4 + r() * 4, bh = 12 + r() * 6; g.fillStyle = ['#8a2f2f', '#2f5a8a', '#c9a43a', '#3f6e3a', '#7a5a8a', '#a86a2a', '#2a6a6a'][(r() * 7) | 0]; g.fillRect(x, y + 18 - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, y + 20 - bh, bw, 1); sh.slots.push([x + bw / 2, y + 18 - bh / 2]); x += bw + 0.6; } }
  }
  function frameRow(rm, y, r) { for (let x = rm.bx0 + 20; x < rm.bx1 - 14; x += 64) { if (U.onIcon(E.icons, x, y + 19, 10)) continue; frames.push(mkFrame(x, y, 28, 36, rm, r)); } }
  function mkFrame(x, y, w, h, rm, r) { return { x, y, w, h, room: rm, sitter: { skin: ['#f0c8a0', '#c89070', '#8a5a3a', '#f4d8c0'][(r() * 4) | 0], coat: ['#6a2a3a', '#2a3a6a', '#2a5a3a', '#5a4a2a', '#4a2a5a'][(r() * 5) | 0], hat: r() < 0.5, hair: ['#3a2a1a', '#c9a43a', '#888', '#8a3a1a'][(r() * 4) | 0], bg: ['#3a4a3a', '#4a3a2a', '#2a3a4a'][(r() * 3) | 0] }, out: 0, guest: null }; }
  function mkSwing(a, rm, r) { return { x: a.x1 - 6, y: rm.F, L: Math.min(90, (a.x1 - a.x0 - 10) / 0.9, (rm.F - rm.T) * 0.6), a: -1.05, ta: -1.05, room: rm }; }

  // ------------------------------------------------------------ walkers: students, a caretaker, a cat
  const doorsOf = (rm) => routes.filter((rt) => rt.a === rm || rt.b === rm);
  const okA = (a) => a.x1 - a.x0 >= 18; // an alcove wide enough to stand in
  const sideOK = (rm, side) => rm.walk || okA(side < 0 ? rm.al : rm.ar);
  const usable = (rm) => rm.walk || okA(rm.al) || okA(rm.ar);
  function floorPick(rm, side) { if (rm.walk) return U.rand(rm.L + 14, rm.R - 14); let a = side < 0 ? rm.al : side > 0 ? rm.ar : (okA(rm.al) && (!okA(rm.ar) || Math.random() < 0.5) ? rm.al : rm.ar); if (!okA(a)) a = a === rm.al ? rm.ar : rm.al; return U.rand(a.x0 + 4, Math.max(a.x0 + 5, a.x1 - 4)); }
  const doorSide = (rt, rm) => ((rt.a === rm ? rt.pts[0][0] : rt.pts[rt.pts.length - 1][0]) < rm.cx ? -1 : 1);
  function plan(w) {
    const from = w.room; if (!from) return;
    const prev = new Map([[from, null]]), q = [from]; // BFS; rooms without walking room are destinations only
    const wside = w.x < from.cx ? -1 : 1;
    while (q.length) { const rm = q.shift(); if (rm !== from && !rm.walk) continue; for (const rt of doorsOf(rm)) { const o = rt.a === rm ? rt.b : rt.a; if (prev.has(o)) continue; if (rm === from && !from.walk && doorSide(rt, rm) !== wside) continue; if (!sideOK(o, doorSide(rt, o))) continue; prev.set(o, [rm, rt]); q.push(o); } }
    const opts = [...prev.keys()].filter((r) => r !== from), dest = opts.length && Math.random() < 0.75 ? U.pick(opts) : from;
    const hops = []; for (let rm = dest; prev.get(rm); rm = prev.get(rm)[0]) hops.unshift(prev.get(rm)[1]);
    const pts = [[w.x, w.room.F]]; let cur = from;
    for (const rt of hops) { const P = rt.a === cur ? rt.pts : rt.pts.slice().reverse(); pts.push([P[0][0], cur.F]); for (const p of P) pts.push([p[0], p[1]]); cur = rt.a === cur ? rt.b : rt.a; }
    const lastX = pts[pts.length - 1][0], side = lastX <= (cur.L + cur.R) / 2 ? -1 : 1; pts.push([floorPick(cur, hops.length ? side : (cur.walk ? null : wside)), cur.F]);
    w.path = pts; w.seg = 1; w.dest = cur;
  }
  function mkWalker(kind, i) { const ok = rooms.filter(usable); const rm = ok.length ? U.pick(ok) : null; const w = { kind, i, room: rm, x: 0, y: rm ? rm.F : 0, dir: 1, ph: Math.random() * 6, wait: U.rand(0, 4), path: null, seg: 0, col: HOUSE[i % 4], hat: i % 3 === 0, book: i % 4 === 1, said: 0 }; if (rm) w.x = floorPick(rm); return w; }
  function planAll() {
    if (!rooms.some(usable)) { walkers = []; version = terrain.version; return; }
    const n = Math.min(14, 3 + rooms.length * 2);
    if (walkers.length !== n + 2 || version < 0) walkers = [...Array.from({ length: n }, (_, i) => mkWalker('student', i)), mkWalker('keeper', 0), mkWalker('cat', 0)];
    else for (const w of walkers) { w.room = rooms.filter(usable).reduce((a, b) => (Math.abs(b.F - w.y) + Math.abs(b.cx - w.x) * 0.3 < Math.abs(a.F - w.y) + Math.abs(a.cx - w.x) * 0.3 ? b : a)); w.x = U.clamp(w.x, w.room.L + 6, w.room.R - 6); w.y = w.room.F; if (!w.room.walk) w.x = floorPick(w.room); w.path = null; w.wait = U.rand(0, 2); }
    version = terrain.version;
  }
  function stepWalker(w, dt) {
    if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) plan(w); return; }
    if (!w.path) { plan(w); if (!w.path) { w.wait = 3; return; } }
    const sp = w.kind === 'keeper' ? 22 : w.kind === 'cat' ? 30 : 34, P = w.path;
    let left = sp * dt;
    while (left > 0 && w.seg < P.length) { const [tx, ty] = P[w.seg], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy); if (d <= left) { w.x = tx; w.y = ty; w.seg++; left -= d; } else { w.x += dx / d * left; w.y += dy / d * left; if (Math.abs(dx) > 0.5) w.dir = Math.sign(dx); left = 0; } }
    w.ph += dt * 9;
    if (w.seg >= P.length) { w.room = w.dest; w.path = null; w.wait = w.kind === 'cat' ? U.rand(4, 12) : U.rand(2, 8); }
  }

  // ------------------------------------------------------------ events
  function roomOf(type) { return rooms.filter((r) => r.type === type); }
  function say(x, y, lines, d = 3) { if (quipCool > 0) return; E.say(x, y, U.pick(lines), d); quipCool = 4.5; }
  function tiny() {
    const opts = [];
    if (swings.length) opts.push('stairs'); if (shelves.length) opts.push('book'); if (cauldrons.length) opts.push('cauldron'); if (candles.length || fires.length) opts.push('candles');
    if (frames.length >= 2) opts.push('portrait'); if (ladders.length) opts.push('ladder');
    if (opts.length) fire(U.pick(opts));
  }
  function fire(k) {
    if (k === 'stairs' && swings.length) { const s = U.pick(swings); s.ta = s.ta < -0.8 ? -0.55 : -1.05; const w = walkers.find((q) => q.room === s.room && q.kind === 'student'); say(s.x - 20, s.y - s.L, ['Hey! I was about to climb that!', 'The stairs are in one of their moods again.', 'If these stairs move once more, I am moving out.']); }
    if (k === 'book' && shelves.length) { const sh = U.pick(shelves), [sx0, sy] = U.pick(sh.slots || [[(sh.x0 + sh.x1) / 2, sh.y0 + 20]]), sx = U.clamp(sx0, sh.x0 + 9, sh.x1 - 9), rm = sh.room; const band = rm.band > 26 ? U.rand(rm.T + 12, rm.by0 - 14) : null; books.push({ x: sx, y: sy, hx: sx, hy: sy, t: 0, dur: U.rand(6, 9), col: ['#8a2f2f', '#2f5a8a', '#3f6e3a', '#7a5a8a'][(Math.random() * 4) | 0], rm, sh, band, q: band != null ? [[sx, band]] : [], tx: sx, ty: sy }); say(sx, sy - 10, ['Come back! You are three centuries overdue!', 'That book has more freedom than I do.', 'Please stop the dictionary, it bites.']); }
    if (k === 'cauldron' && cauldrons.length) { const c = U.pick(cauldrons), col = U.pick(['255,90,200', '90,220,255', '140,255,90', '255,190,70', '190,120,255']); for (let i = 0; i < 16; i++) puffs.push({ x: c.x + U.rand(-6, 6), y: c.y - c.R - 4, vx: U.rand(-6, 6), vy: U.rand(-40, -20), r: U.rand(5, 9), t: 0, dur: U.rand(2.5, 4), col, ymin: c.room.T + 12, xa: c.xa + 6, xb: c.xb - 6 }); c.boom = 1; say(c.x, c.y - 60, ['That colour was definitely not in the recipe.', 'Smells like burnt socks and success.', 'I may have added the frog twice.']); }
    if (k === 'candles') { const rm = U.pick(rooms); draft = { room: rm, t: 0 }; say((rm.L + rm.R) / 2, rm.T + 30, ['Who left a window open again?', 'Candles, please stop being so dramatic.', 'That was not me. That was a ghost. Probably.']); }
    if (k === 'portrait' && frames.length >= 2) { const a = U.pick(frames.filter((f) => !f.out && !f.guest)); if (a) { const near = frames.filter((f) => f !== a && f.room === a.room && !f.out && !f.guest).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0]; if (near) { a.out = 1; near.guest = { s: a.sitter, t: 0, from: a }; say(near.x, near.y - 4, ['Excuse me, this is MY frame.', 'I am just visiting my cousin. Do not mind me.', 'Hold still, we are being painted.']); } } }
    if (k === 'ladder' && ladders.length) { const l = U.pick(ladders); l.tx = U.rand(l.sh.x0 + 6, l.sh.x1 - 6); }
    if (k === 'dragon') { const t = skyTop || towers[0]; const cx = t ? t.x : E.w / 2, cy = t ? t.top - t.roofH - 30 : E.h * 0.2; const rx = Math.min(E.w * 0.35, 380); dragon = { cx: U.clamp(cx, rx + 150, Math.max(rx + 150, E.w - rx - 150)), cy: Math.max((E.safeTop || 0) + 175, cy), t: 0, rx, ry: 48, fire: 0, from: Math.random() < 0.5 ? 1 : -1 }; flyDragon(dragon); say(cx, Math.max(60, cy + 40), ['Is that a dragon? Again? On a school night?', 'Everybody stay calm and try to look crunchy-free.', 'Nobody tell it about the kitchens.'], 3.4); }
    if (k === 'fireworks') { const t = skyTop; fwShow = { x: t ? t.x : E.w / 2, y: t ? t.top - t.roofH - 12 : E.h * 0.3, t: 0, dur: 9, next: 0 }; say(fwShow.x, fwShow.y + 30, ['Somebody raided the fireworks cupboard!', 'Best Tuesday ever, honestly.', 'The caretaker is going to love this.'], 3); }
    if (k === 'duel') { const rm = roomOf('hall')[0] || rooms.slice().sort((a, b) => b.R - b.L - (a.R - a.L))[0]; if (rm && rm.R - rm.L > 200) { duel = { rm, t: 0, dur: 7, y: rm.walk ? rm.F - 22 : rm.T + 20, x0: rm.L + 22, x1: rm.R - 22, next: 0 }; say((rm.L + rm.R) / 2, duel.y - 20, ['A duel in the great hall? Detention for the pair of you!', 'Not near the pudding! Never near the pudding!', 'Is this homework or a fight? I genuinely cannot tell.'], 3); } }
  }

  // the gryphon's flight, one unbroken path: in from beyond one edge of the screen, once round the tallest tower,
  // out past the other edge. (Worked out as if it came from the left, then mirrored when it comes from the right.)
  function flyDragon(d) {
    const SPEED = 270, EDGE = 220, LOOP = 11, w = TAU / LOOP, cx = d.from > 0 ? d.cx : E.w - d.cx, top = d.cy - d.ry;
    const inT = (cx + EDGE) / SPEED, outT = (E.w + EDGE - cx) / SPEED;
    let x, y, a = -Math.PI / 2; // a = angle round the loop, starting (and ending) at its top, heading right
    if (d.t < inT) { x = -EDGE + d.t * SPEED; y = top; }
    else if (d.t < inT + LOOP) {
      // ease from flying speed into the circle and back out of it, so there is no jolt at either join
      const u = (d.t - inT) / LOOP, k = u - Math.sin(u * TAU) / TAU * (1 - SPEED / (d.rx * w));
      a += k * TAU; x = cx + Math.cos(a) * d.rx; y = d.cy + Math.sin(a) * d.ry;
    } else { x = cx + (d.t - inT - LOOP) * SPEED; y = top; }
    const dir = -Math.sin(a) >= 0 ? 1 : -1;
    d.x = d.from > 0 ? x : E.w - x; d.y = y; d.dir = dir * d.from; d.sc = 1.05 + Math.sin(a) * 0.3; d.gone = d.t > inT + LOOP + outT;
  }

  // ------------------------------------------------------------ update
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); if (terrain.version !== version) planAll();
    const t = E.time, m = E.mouse; quipCool -= dt;
    // wizards on brooms crossing the sky far behind the castle: they enter off one edge, cruise across with a gentle
    // bob and leave off the other (never popping in); at most two at a time
    farT -= dt; if (farT < 0 && farWiz.length < 2) { farT = U.rand(9, 22); const dir = Math.random() < 0.5 ? 1 : -1, s = U.rand(0.55, 0.95); farWiz.push({ dir, s, x: dir > 0 ? -60 : E.w + 60, y: U.rand(E.h * 0.08, E.h * 0.34), sp: U.rand(55, 95) * s, ph: Math.random() * TAU, sparks: [], hat: ['#3a2a6a', '#2a4a6a', '#5a2a3a'][(Math.random() * 3) | 0] }); }
    for (let i = farWiz.length - 1; i >= 0; i--) { const w = farWiz[i]; w.x += w.dir * w.sp * dt; w.ph += dt; if (Math.random() < dt * 10) w.sparks.push({ x: w.x - w.dir * 22 * w.s, y: w.y + Math.sin(w.ph * 1.6) * 6 + 4 * w.s, t: 0 }); for (let k = w.sparks.length - 1; k >= 0; k--) { w.sparks[k].t += dt; w.sparks[k].y += 6 * dt; if (w.sparks[k].t > 1.2) w.sparks.splice(k, 1); } if ((w.dir > 0 && w.x > E.w + 80) || (w.dir < 0 && w.x < -80)) farWiz.splice(i, 1); }
    for (const w of walkers) { stepWalker(w, dt); w.said -= dt;
      if (w.kind !== 'cat' && w.said < 0 && quipCool < 0 && Math.random() < dt * 0.04) { w.said = 20; const rm = w.room;
        if (w.kind === 'keeper') say(w.x, w.y - 40, ['Students in the corridors after dark. Typical.', 'Who keeps polishing the floors with jam?', 'My lantern and I have seen things in this castle.', 'Back to bed, the lot of you!']);
        else say(w.x, w.y - 34, rm && rm.type === 'kitchens' ? ['Rumour says the pudding appears at midnight.', 'The ladle stirs itself. I just supervise.'] : rm && rm.type === 'greenhouse' ? ['Do not feed the snapping fern. It remembers faces.', 'I watered the plant and it watered me back.'] : rm && rm.type === 'library' ? ['The library book bit me. I think we are friends now.', 'Shh, the books are sleeping.'] : rm && rm.type === 'dungeon' ? ['Why is my classroom in the dungeon? Asking for my nerves.', 'Something down here just said hello.'] : ['I am not lost. I am exploring with confidence.', 'Has anyone seen my homework? It flew off again.', 'I definitely did not blow up a cauldron today.', 'Who decided stairs should have opinions?']); } }
    // tiny events + rare big events
    tinyT -= dt; if (tinyT < 0) { tinyT = U.rand(4, 8); tiny(); }
    bigT -= dt; if (bigT < 0 && !dragon && !fwShow && !duel) { bigT = U.rand(45, 80); fire(U.pick(['dragon', 'fireworks', 'duel'])); }
    for (const s of swings) s.a += (s.ta - s.a) * Math.min(1, dt * 2);
    for (const l of ladders) l.x += (l.tx - l.x) * Math.min(1, dt * 1.5);
    for (const f of frames) { if (f.guest) { f.guest.t += dt; if (f.guest.t > 9) { f.guest.from.out = 0; f.guest = null; } } }
    if (draft) { draft.t += dt; if (draft.t > 2.2) draft = null; }
    for (const c of cauldrons) c.boom = Math.max(0, (c.boom || 0) - dt);
    for (let i = books.length - 1; i >= 0; i--) { const b = books[i], rm = b.rm; b.t += dt;
      if (Math.hypot(b.tx - b.x, b.ty - b.y) < 4) {
        if (b.q.length) [b.tx, b.ty] = b.q.shift();
        else if (b.home) { books.splice(i, 1); continue; }
        else if (b.t > b.dur) { b.home = true; b.q = b.band != null ? [[b.hx, b.band], [b.hx, b.hy]] : [[b.hx, b.hy]]; [b.tx, b.ty] = b.q.shift(); }
        else if (b.band != null) { b.tx = U.rand(rm.L + 16, rm.R - 16); b.ty = b.band + U.rand(-6, 6); }
        else { b.tx = U.rand(b.sh.x0 + 4, b.sh.x1 - 4); b.ty = U.rand(Math.max(rm.T + 12, b.sh.y0 - 20), b.sh.y1 - 20); }
      }
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, 70 * dt); b.x += dx / d * v; b.y += dy / d * v; }
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; p.r = Math.min(p.r + dt * 5, Math.max(3, (p.xb - p.xa) / 2 - 2)); p.x = U.clamp(p.x + p.vx * dt, p.xa + p.r, p.xb - p.r); p.y = Math.max(p.ymin + p.r, p.y + p.vy * dt); if (p.t > p.dur) puffs.splice(i, 1); }
    for (const d of drips) { d.t += dt; if (d.t > 2.4) d.t = 0; }
    // ghosts drift across the castle, through the walls
    ghostT -= dt; if (ghostT < 0 && ghosts.length < 3 && rooms.length) { ghostT = U.rand(10, 22); const rm = U.pick(rooms), dir = Math.random() < 0.5 ? 1 : -1; ghosts.push({ x: dir > 0 ? -60 : E.w + 60, y: U.rand(Math.max(40, rm.T), rm.F - 20), dir, ph: Math.random() * 6, said: false, a: 0 }); }
    for (let i = ghosts.length - 1; i >= 0; i--) { const gh = ghosts[i]; gh.x += gh.dir * 22 * dt; gh.ph += dt; const over = U.onIcon(E.icons, gh.x, gh.y, 26); gh.a += ((over ? 0.12 : 0.6) - gh.a) * Math.min(1, dt * 4);
      if (!gh.said && !over && gh.x > 80 && gh.x < E.w - 80 && Math.random() < dt * 0.15) { gh.said = true; say(gh.x, gh.y - 26, ['Pardon me, just passing through. Literally.', 'I have haunted this wall for three hundred years. Lovely wall.', 'Boo. Sorry, force of habit.']); }
      if (gh.x < -90 || gh.x > E.w + 90) ghosts.splice(i, 1); }
    // owls fly in to the owlery (or a tower window), sit a while, fly off
    owlT -= dt; const spots = perches.filter((p) => !owls.some((o) => o.spot === p));
    if (owlT < 0) { owlT = U.rand(7, 14); const sit = owls.filter((o) => o.state === 'sit'); if (spots.length && (Math.random() < 0.6 || !sit.length) && owls.length < 6) { const sp = U.pick(spots), from = Math.random() < 0.5 ? -40 : E.w + 40; owls.push({ x: from, y: U.rand(40, E.h * 0.3), sx: from, sy: 0, spot: sp, state: 'in', u: 0, ph: Math.random() * 6, dir: from < 0 ? 1 : -1 }); owls[owls.length - 1].sy = owls[owls.length - 1].y; } else if (sit.length) { const o = U.pick(sit); o.state = 'out'; o.u = 0; o.sx = o.x; o.sy = o.y; o.ex = o.x < E.w / 2 ? -50 : E.w + 50; o.ey = U.rand(30, E.h * 0.25); } }
    for (let i = owls.length - 1; i >= 0; i--) { const o = owls[i]; o.ph += dt * 10;
      if (o.state === 'in') { o.u = Math.min(1, o.u + dt / 4); const u = U.smooth(o.u), mx = (o.sx + o.spot.x) / 2, my = Math.min(o.sy, o.spot.y) - 80; const px = o.x; o.x = (1 - u) * (1 - u) * o.sx + 2 * (1 - u) * u * mx + u * u * o.spot.x; o.y = (1 - u) * (1 - u) * o.sy + 2 * (1 - u) * u * my + u * u * o.spot.y; o.dir = o.x >= px ? 1 : -1; if (o.u >= 1) { o.state = 'sit'; if (Math.random() < 0.5) say(o.x, o.y - 20, ['Special delivery! And no, nobody ever tips the owl.', 'Who orders a parcel this heavy? Honestly.', 'Hoo has two thumbs and a sore wing? This owl.']); } }
      else if (o.state === 'out') { o.u = Math.min(1, o.u + dt / 3.5); const u = U.smooth(o.u), mx = (o.sx + o.ex) / 2, my = Math.min(o.sy, o.ey) - 60; const px = o.x; o.x = (1 - u) * (1 - u) * o.sx + 2 * (1 - u) * u * mx + u * u * o.ex; o.y = (1 - u) * (1 - u) * o.sy + 2 * (1 - u) * u * my + u * u * o.ey; o.dir = o.x >= px ? 1 : -1; if (o.u >= 1) owls.splice(i, 1); }
      else if (!perches.includes(o.spot)) owls.splice(i, 1); }
    // big events
    if (dragon) { dragon.t += dt; dragon.fire = Math.max(0, dragon.fire - dt); if (Math.random() < dt * 0.25) dragon.fire = 1.2; flyDragon(dragon); if (dragon.gone) dragon = null; }
    if (fwShow) { fwShow.t += dt; fwShow.next -= dt; if (fwShow.next < 0 && fwShow.t < fwShow.dur - 2) { fwShow.next = U.rand(0.35, 0.8); let tx = fwShow.x + U.rand(-260, 260), ty = U.rand((E.safeTop || 0) + 40, Math.max((E.safeTop || 0) + 60, fwShow.y - 60)); for (let k = 0; k < 8 && U.onIcon(E.icons, tx, ty, 80); k++) { tx = fwShow.x + U.rand(-300, 300); ty = U.rand(30, Math.max(60, fwShow.y - 40)); } rockets.push({ x: fwShow.x, y: fwShow.y, tx, ty, t: 0, col: U.pick(['255,90,90', '255,220,90', '120,200,255', '180,120,255', '120,255,160']) }); } if (fwShow.t > fwShow.dur) fwShow = null; }
    for (let i = rockets.length - 1; i >= 0; i--) { const k = rockets[i]; k.t += dt; if (k.t > 1.1 && !k.boom) { k.boom = true; for (let q = 0; q < 56; q++) { const a = q / 56 * TAU, v = U.rand(90, 170); sparks.push({ x: k.tx, y: k.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: U.rand(1.1, 1.8), col: k.col, g: 40, big: true }); } } if (k.t > 1.2) rockets.splice(i, 1); }
    if (duel) { duel.t += dt; duel.next -= dt; if (duel.next < 0 && duel.t < duel.dur - 1) { duel.next = U.rand(0.4, 0.9); const fromL = Math.random() < 0.5; bolts.push({ x: fromL ? duel.x0 : duel.x1, dir: fromL ? 1 : -1, y: duel.y, t: 0, col: fromL ? '255,120,80' : '120,200,255' }); } if (duel.t > duel.dur) duel = null; }
    for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.t += dt; b.x += b.dir * 420 * dt; const mid = duel ? (duel.x0 + duel.x1) / 2 : E.w / 2; if ((b.dir > 0 && b.x > mid + U.rand(-30, 30)) || (b.dir < 0 && b.x < mid + U.rand(-30, 30)) || b.t > 2) { for (let q = 0; q < 12; q++) { const a = Math.random() * TAU; sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 50 - 20, t: 0, dur: 0.5, col: b.col, g: 60 }); } bolts.splice(i, 1); } }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += s.g * dt; s.vx *= 1 - dt * 1.2; if (s.t > s.dur) sparks.splice(i, 1); }
    // wand trail
    rider.dir = Math.abs(m.vx) > 50 ? (m.vx > 0 ? 1 : -1) : rider.dir; rider.bank += (U.clamp(m.vy * 0.0012, -0.35, 0.35) - rider.bank) * Math.min(1, dt * 6); rider.ph += dt; rider.cast = Math.max(0, rider.cast - dt * 3);
    for (let i = spells.length - 1; i >= 0; i--) { const q = spells[i]; q.t += dt; if (q.k === 'rocket' && q.t > 0.7 && !q.boom) { q.boom = true; const col = q.col; bursts.push({ x: q.x, y: q.y - 230, t: 0, col, rot: Math.random() * TAU }); for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, v = U.rand(60, 190); sparks.push({ x: q.x, y: q.y - 230, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: U.rand(0.8, 1.5), col, g: 60 }); } } if (q.t > 1.6) spells.splice(i, 1); }
    if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 30) { const [bx, by] = bristles(m); trail.push({ x: bx, y: by, t: 0, vx: U.rand(-10, 10), vy: U.rand(-6, 14), c: Math.random() < 0.5 ? '255,220,120' : '200,150,255' }); }
    for (let i = trail.length - 1; i >= 0; i--) { const p = trail[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 0.9) trail.splice(i, 1); }
    for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].t += dt; if (bursts[i].t > 1) bursts.splice(i, 1); }
    starT -= dt; if (starT < 0) { starT = U.rand(8, 18); shoot = { x: U.rand(E.w * 0.2, E.w), y: U.rand(10, E.h * 0.25), t: 0 }; } if (shoot) { shoot.t += dt; if (shoot.t > 1) shoot = null; }
  }

  // ------------------------------------------------------------ draw
  function flame(g, x, y, s, t, ph, dim) { const f = 1 + Math.sin(t * 13 + ph) * 0.15 + Math.sin(t * 7.3 + ph * 2) * 0.1, k = dim ? 0.35 : 1; U.glow(g, x, y, 16 * s * f, 'rgba(255,190,90,A)', 0.55 * k); g.fillStyle = dim ? '#c86a2a' : '#ffcf5a'; g.beginPath(); g.ellipse(x, y, 2.4 * s, 5 * s * f * (dim ? 0.5 : 1), 0, 0, TAU); g.fill(); g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(x, y + 1.2 * s, 1 * s, 2.2 * s * (dim ? 0.5 : 1), 0, 0, TAU); g.fill(); }
  function drawStudent(g, w, t) {
    const x = w.x, y = w.y, moving = !!w.path && w.wait <= 0, bob = moving ? Math.abs(Math.sin(w.ph)) * 1.5 : 0, d = w.dir;
    g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, x, y, 8, 2); g.fill();
    const step = moving ? Math.sin(w.ph) * 2.5 : 0; g.fillStyle = '#1a1420'; g.fillRect(x - 3 + step, y - 4, 2.5, 4); g.fillRect(x + 0.5 - step, y - 4, 2.5, 4);
    g.fillStyle = '#231d33'; g.beginPath(); g.moveTo(x - 7, y - 3 - bob); g.lineTo(x - 4.5, y - 20 - bob); g.lineTo(x + 4.5, y - 20 - bob); g.lineTo(x + 7, y - 3 - bob); g.closePath(); g.fill();
    g.fillStyle = w.col; g.fillRect(x - 4.5, y - 20 - bob, 9, 3); g.fillRect(x + d * 2 - 1, y - 18 - bob, 2.5, 8);
    g.fillStyle = '#f0c8a0'; U.circle(g, x, y - 24 - bob, 4.6); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y - 25 - bob, 4.8, Math.PI, 0); g.fill();
    if (w.hat) { g.fillStyle = '#1a1626'; g.beginPath(); g.moveTo(x - 7, y - 26 - bob); g.lineTo(x + 7, y - 26 - bob); g.lineTo(x + d * 3, y - 40 - bob); g.closePath(); g.fill(); }
    if (w.book) { g.fillStyle = '#8a2f2f'; g.fillRect(x + d * 4 - 3, y - 15 - bob, 6, 8); }
  }
  function drawKeeper(g, w, t) {
    const x = w.x, y = w.y, d = w.dir, bob = w.path ? Math.abs(Math.sin(w.ph * 0.7)) * 1.2 : 0;
    g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, x, y, 10, 2.2); g.fill();
    g.fillStyle = '#4a3a2a'; g.beginPath(); g.moveTo(x - 9, y - 2); g.lineTo(x - 6, y - 24 - bob); g.lineTo(x + 7, y - 26 - bob); g.lineTo(x + 9, y - 2); g.closePath(); g.fill();
    g.fillStyle = '#e8c8a0'; U.circle(g, x + d * 3, y - 29 - bob, 5); g.fill(); g.fillStyle = '#6a6a6a'; g.beginPath(); g.arc(x + d * 3, y - 31 - bob, 5.2, Math.PI, 0); g.fill(); g.fillStyle = '#8a8a8a'; g.fillRect(x + d * 3 - 1, y - 27 - bob, 6 * d, 3);
    const lx = x + d * 13, ly = y - 16; g.strokeStyle = '#2a2018'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + d * 6, y - 18 - bob); g.lineTo(lx, ly - 6); g.stroke();
    U.glow(g, lx, ly, 46, 'rgba(255,200,110,A)', 0.5); g.fillStyle = '#2a2018'; g.fillRect(lx - 4, ly - 6, 8, 2); g.fillStyle = '#ffd27a'; g.fillRect(lx - 3, ly - 4, 6, 7);
  }
  function drawCat(g, w, t) { const x = w.x, y = w.y, d = w.dir, sit = !w.path || w.wait > 0; g.fillStyle = '#1a1a22'; if (sit) { U.ellipse(g, x, y - 6, 6, 6); g.fill(); U.circle(g, x + d * 3, y - 13, 4); g.fill(); g.beginPath(); g.moveTo(x + d * 1, y - 16); g.lineTo(x + d * 2, y - 20); g.lineTo(x + d * 4, y - 16); g.moveTo(x + d * 4, y - 16); g.lineTo(x + d * 6, y - 20); g.lineTo(x + d * 6.5, y - 15); g.fill(); g.strokeStyle = '#1a1a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - d * 5, y - 1); g.quadraticCurveTo(x - d * 12, y - 4 + Math.sin(t * 2) * 3, x - d * 10, y - 12); g.stroke(); } else { const s = Math.sin(w.ph) * 2; U.ellipse(g, x, y - 7, 9, 4); g.fill(); U.circle(g, x + d * 9, y - 10, 3.6); g.fill(); g.beginPath(); g.moveTo(x + d * 7.5, y - 12.5); g.lineTo(x + d * 8.5, y - 16); g.lineTo(x + d * 10.5, y - 12.5); g.fill(); g.fillRect(x - 6 + s, y - 4, 2, 4); g.fillRect(x + 4 - s, y - 4, 2, 4); g.strokeStyle = '#1a1a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - d * 8, y - 8); g.quadraticCurveTo(x - d * 14, y - 14, x - d * 13, y - 20); g.stroke(); } g.fillStyle = '#9be564'; U.circle(g, x + d * (sit ? 4.5 : 10), y - (sit ? 13.5 : 10.5), 0.9); g.fill(); }
  function drawOwl(g, o, t) { const x = o.x, y = o.y, fly = o.state !== 'sit'; g.save(); g.translate(x, y); g.scale(o.dir, 1);
    // wings hinge at the shoulders (top of the body, just under the head), not at the tail end
    if (fly) { const f = Math.sin(o.ph); for (const sd of [-1, 1]) { const tipX = sd * 21, tipY = -13 - f * 9;
        g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(sd * 3, -12); g.quadraticCurveTo(sd * 11, -19 - f * 8, tipX, tipY); g.quadraticCurveTo(sd * 15, -6 - f * 3, sd * 4, -5); g.closePath(); g.fill();
        g.strokeStyle = '#5e4630'; g.lineWidth = 1; for (let q = 1; q <= 3; q++) { const u = q / 4; g.beginPath(); g.moveTo(sd * (4 + 9 * u), -9 - f * 2 * u); g.lineTo(sd * (6 + 12 * u), -5 - f * 4 * u); g.stroke(); } }
      g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, 5); g.lineTo(3, 0); g.fill(); }
    g.fillStyle = '#a0805a'; U.ellipse(g, 0, -6, 6, 8); g.fill();
    if (!fly) { g.fillStyle = '#8a6a4a'; for (const sd of [-1, 1]) { U.ellipse(g, sd * 4.6, -6, 2.6, 6.5, -sd * 0.15); g.fill(); } } g.fillStyle = '#e8d8b8'; U.ellipse(g, 0.5, -4, 3.6, 5); g.fill(); g.fillStyle = '#a0805a'; U.circle(g, 0, -15, 5.5); g.fill(); g.beginPath(); g.moveTo(-5, -18); g.lineTo(-4, -22); g.lineTo(-2, -19); g.moveTo(5, -18); g.lineTo(4, -22); g.lineTo(2, -19); g.fill();
    const blink = !fly && Math.sin(t * 0.7 + o.ph) > 0.97; g.fillStyle = '#ffd23f'; if (!blink) { U.circle(g, -2, -15.5, 1.8); g.fill(); U.circle(g, 2.5, -15.5, 1.8); g.fill(); g.fillStyle = '#111'; U.circle(g, -2, -15.5, 0.8); g.fill(); U.circle(g, 2.5, -15.5, 0.8); g.fill(); } else { g.fillRect(-4, -15.5, 8, 1); }
    g.fillStyle = '#e8a030'; g.beginPath(); g.moveTo(0, -14); g.lineTo(1.5, -12); g.lineTo(0, -11); g.fill(); g.restore(); }
  function drawFrame(g, f, t) {
    const { x, y, w, h } = f; g.fillStyle = '#a8862a'; g.fillRect(x - w / 2 - 3, y - 3, w + 6, h + 6); g.fillStyle = '#e8c547'; g.fillRect(x - w / 2 - 3, y - 3, w + 6, 2); g.fillStyle = f.sitter.bg; g.fillRect(x - w / 2, y, w, h);
    const bust = (s, bx, sc) => { g.fillStyle = s.coat; g.beginPath(); g.moveTo(bx - 9 * sc, y + h); g.quadraticCurveTo(bx, y + h - 16 * sc, bx + 9 * sc, y + h); g.fill(); g.fillStyle = s.skin; U.circle(g, bx, y + h - 19 * sc + Math.sin(t * 1.5 + bx) * 0.4, 5 * sc); g.fill(); g.fillStyle = s.hair; g.beginPath(); g.arc(bx, y + h - 20 * sc, 5.2 * sc, Math.PI, 0); g.fill(); if (s.hat) { g.fillStyle = '#1a1626'; g.fillRect(bx - 6 * sc, y + h - 26 * sc, 12 * sc, 2); g.fillRect(bx - 3.5 * sc, y + h - 31 * sc, 7 * sc, 5 * sc); } g.fillStyle = '#111'; g.fillRect(bx - 2 * sc, y + h - 20 * sc, 1, 1); g.fillRect(bx + 1.5 * sc, y + h - 20 * sc, 1, 1); };
    g.save(); g.beginPath(); g.rect(x - w / 2, y, w, h); g.clip();
    if (!f.out) bust(f.sitter, f.guest ? x - 6 : x, 1); if (f.guest) bust(f.guest.s, x + 7, 0.85);
    g.restore();
  }
  function drawSwing(g, s) { const ax = s.x, ay = s.y, ex = ax + Math.cos(Math.PI + s.a) * s.L * 0.9, ey = ay + Math.sin(Math.PI + s.a) * s.L; const n = 9; g.strokeStyle = '#5a3a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#8a6a4a'; for (let k = 1; k < n; k++) { const x = U.lerp(ax, ex, k / n), y = U.lerp(ay, ey, k / n); g.fillRect(x - 4, y - 1.5, 8, 3); } g.fillStyle = '#5a3a22'; g.fillRect(ex - 10, ey - 3, 20, 4); }
  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    if (shoot) { g.strokeStyle = `rgba(255,255,255,${1 - shoot.t})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(shoot.x - shoot.t * 300, shoot.y + shoot.t * 90); g.lineTo(shoot.x - shoot.t * 300 + 60, shoot.y + shoot.t * 90 - 18); g.stroke(); }
    // far wizards: dusky silhouettes (cloak, pointed hat, broom with bristles) with a faint spark trail
    for (const w of farWiz) { const y = w.y + Math.sin(w.ph * 1.6) * 6; for (const q of w.sparks) { g.fillStyle = `rgba(220,210,255,${0.5 * (1 - q.t / 1.2)})`; g.fillRect(q.x, q.y, 1.6, 1.6); }
      g.save(); g.translate(w.x, y); g.scale(w.dir * w.s, w.s); g.rotate(-0.06 + Math.sin(w.ph * 1.6 + 1) * 0.04);
      g.strokeStyle = '#3a2e4a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-26, 6); g.lineTo(22, 2); g.stroke(); g.fillStyle = '#4a3a3a'; g.beginPath(); g.moveTo(-24, 6); g.lineTo(-38, 0); g.lineTo(-40, 7); g.lineTo(-37, 13); g.closePath(); g.fill();
      const fl = Math.sin(w.ph * 7) * 2; g.fillStyle = '#221c3c'; g.beginPath(); g.moveTo(4, -12); g.quadraticCurveTo(-6, -6, -16 + fl, 4); g.lineTo(-4, 6); g.lineTo(8, 4); g.quadraticCurveTo(8, -4, 4, -12); g.fill();
      g.fillStyle = '#c8b0a0'; g.beginPath(); g.arc(7, -14, 3.2, 0, TAU); g.fill(); g.fillStyle = '#d8d8e0'; g.beginPath(); g.moveTo(8, -13); g.quadraticCurveTo(10, -6, 6, -4); g.lineTo(5, -11); g.fill();
      g.fillStyle = w.hat; g.beginPath(); g.moveTo(1, -16); g.lineTo(13, -16); g.lineTo(2 - fl * 0.5, -30); g.closePath(); g.fill(); g.fillRect(-1, -17, 16, 2);
      g.restore(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    // flags on the towers
    for (const f of flags) { g.fillStyle = f.col; g.beginPath(); g.moveTo(f.x, f.y); for (let k = 0; k <= 6; k++) g.lineTo(f.x + k * 3.4, f.y + 3 + Math.sin(t * 5 + k * 0.8 + f.x) * 1.6 * k / 6); for (let k = 6; k >= 0; k--) g.lineTo(f.x + k * 3.4, f.y + 9 - k * 0.5 + Math.sin(t * 5 + k * 0.8 + f.x) * 1.6 * k / 6); g.fill(); }
    // animated room things
    const dim = (rm) => draft && draft.room === rm && draft.t < 1.6;
    for (const f of fires) flame(g, f.x, f.y, f.s * (f.hearth ? 1.4 : 1), t, f.ph, dim(f.room));
    for (const c of candles) { const y = c.y + Math.sin(t * 1.3 + c.ph) * 2; g.fillStyle = '#f4ecd8'; g.fillRect(c.x - 1.6, y, 3.2, 9); flame(g, c.x, y - 2, 0.6, t, c.ph, dim(c.room)); }
    for (const c of cauldrons) { const { x, y, R } = c; flame(g, x, y - 3, 1, t, c.ph); g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(x, y - R - 4, R, 0, Math.PI); g.fill(); g.fillRect(x - R - 2, y - R - 7, R * 2 + 4, 4); g.fillStyle = c.col; U.ellipse(g, x, y - R - 6, R * 0.9, 2.5); g.fill(); for (let k = 0; k < 3; k++) { const bt = (t * 0.9 + k / 3 + c.ph) % 1; g.globalAlpha = 1 - bt; g.strokeStyle = c.col; g.lineWidth = 1; U.circle(g, x + Math.sin(k * 2.1 + c.ph) * R * 0.5, y - R - 8 - bt * 12, 1.6 + bt * 2); g.stroke(); } g.globalAlpha = 1; }
    for (const l of ladles) { const a = t * 2.4; g.strokeStyle = '#8a8a9a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(l.x + Math.cos(a) * 5, l.y - 2); g.lineTo(l.x + Math.cos(a) * 3, l.y - 16); g.stroke(); }
    for (const s of snaps) { const o = Math.max(0, Math.sin(t * 1.1 + s.ph)) * 0.6; g.fillStyle = '#4fae4e'; g.save(); g.translate(s.x, s.y); g.rotate(-o); g.beginPath(); g.ellipse(6, 0, 9, 5, 0, Math.PI, TAU); g.fill(); g.restore(); g.save(); g.translate(s.x, s.y); g.rotate(o); g.beginPath(); g.ellipse(6, 0, 9, 5, 0, 0, Math.PI); g.fill(); g.restore(); g.fillStyle = '#ff5a7a'; U.circle(g, s.x + 4, s.y, 2.4 * o + 0.5); g.fill(); }
    for (const s of scopes) { const a = -0.9 + Math.sin(t * 0.15 + s.ph) * 0.3; g.save(); g.translate(s.x, s.y); if (!s.dome) { g.strokeStyle = '#5a3a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(-10, 30); g.moveTo(0, 0); g.lineTo(10, 30); g.moveTo(0, 0); g.lineTo(0, 30); g.stroke(); } g.rotate(a); g.fillStyle = '#c9a43a'; g.fillRect(-6, -4, s.L * 0.75, 8); g.fillStyle = '#a8862a'; g.fillRect(s.L * 0.75 - 6, -5, 8, 10); g.fillStyle = '#e8d87a'; g.fillRect(-4, -4, s.L * 0.75 - 4, 2); g.restore(); }
    for (const o of orreries) { g.strokeStyle = 'rgba(201,164,58,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x, o.room.T); g.lineTo(o.x, o.y); g.stroke(); g.fillStyle = '#ffd23f'; U.glow(g, o.x, o.y, 14, 'rgba(255,220,100,A)', 0.6); U.circle(g, o.x, o.y, 4); g.fill(); [[0.35, 1.2, '#6ad8ff'], [0.6, 0.7, '#ff8a5a'], [0.9, 0.4, '#c08aff']].forEach(([k, sp, c]) => { const a = t * sp + k * 5, rx = o.R * k, ry = rx * 0.3; g.strokeStyle = 'rgba(201,164,58,.35)'; U.ellipse(g, o.x, o.y, rx, ry); g.stroke(); g.fillStyle = c; U.circle(g, o.x + Math.cos(a) * rx, o.y + Math.sin(a) * ry, 2.6); g.fill(); }); }
    for (const s of swings) drawSwing(g, s);
    for (const l of ladders) { const { sh } = l; g.strokeStyle = '#7a5a3a'; g.lineWidth = 2; const top = sh.y0 + 4; g.beginPath(); g.moveTo(l.x - 5, sh.y1); g.lineTo(l.x - 2, top); g.moveTo(l.x + 5, sh.y1); g.lineTo(l.x + 8, top); g.stroke(); g.lineWidth = 1.2; for (let y = sh.y1 - 8; y > top; y -= 9) { const f = (sh.y1 - y) / (sh.y1 - top); g.beginPath(); g.moveTo(l.x - 5 + f * 3, y); g.lineTo(l.x + 5 + f * 3, y); g.stroke(); } }
    for (const d of drips) { const u = d.t / 2.4, y = U.lerp(d.y0, d.y1, u * u); if (!U.onIcon(E.icons, d.x, y, 4)) { g.fillStyle = 'rgba(160,200,255,.7)'; U.ellipse(g, d.x, y, 1.2, 2.2); g.fill(); } }
    for (const f of frames) drawFrame(g, f, t);
    for (const o of owls) drawOwl(g, o, t);
    for (const b of books) { const f = Math.sin(t * 16) * 0.8; g.fillStyle = b.col; g.save(); g.translate(b.x, b.y + Math.sin(t * 9 + b.hx) * 1.5); g.beginPath(); g.moveTo(0, 0); g.lineTo(-8, -3 - f * 4); g.lineTo(-8, 3 - f * 4); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(8, -3 - f * 4); g.lineTo(8, 3 - f * 4); g.closePath(); g.fill(); g.fillStyle = '#f4ecd8'; g.fillRect(-1, -3, 2, 6); g.restore(); }
    for (const p of puffs) { const a = Math.min(1, p.t * 3, (p.dur - p.t) / 1.2) * 0.6; g.fillStyle = `rgba(${p.col},${a})`; U.circle(g, p.x, p.y, p.r); g.fill(); }
    for (const c of cauldrons) if (c.boom > 0) U.glow(g, c.x, c.y - c.R, 60, 'rgba(255,255,255,A)', c.boom * 0.4);
    for (const w of walkers) (w.kind === 'keeper' ? drawKeeper : w.kind === 'cat' ? drawCat : drawStudent)(g, w, t);
    if (duel) { for (const s of [-1, 1]) { const x = s < 0 ? duel.x0 : duel.x1; drawStudent(g, { x, y: duel.rm.F, dir: -s, ph: 0, path: null, wait: 1, col: s < 0 ? '#c0392b' : '#2e5fa8', hat: true }, t); U.glow(g, x - s * 9, duel.rm.F - 20, 12, s < 0 ? 'rgba(255,120,80,A)' : 'rgba(120,200,255,A)', 0.8); } }
    for (const b of bolts) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, b.x, b.y, 22, `rgba(${b.col},A)`, 0.9); g.strokeStyle = `rgba(${b.col},.9)`; g.lineWidth = 2.5; g.beginPath(); g.moveTo(b.x, b.y); for (let k = 1; k < 5; k++) g.lineTo(b.x - b.dir * k * 10, b.y + (Math.random() - 0.5) * 6); g.stroke(); g.restore(); }
    for (const gh of ghosts) { const x = gh.x, y = gh.y + Math.sin(gh.ph * 1.7) * 6; g.globalAlpha = gh.a; g.fillStyle = '#dff4ff'; g.beginPath(); g.moveTo(x - 12, y + 16); g.lineTo(x - 12, y - 4); g.arc(x, y - 4, 12, Math.PI, 0); g.lineTo(x + 12, y + 16); for (let k = 0; k < 4; k++) g.quadraticCurveTo(x + 12 - k * 6 - 3, y + 11 + Math.sin(gh.ph * 4 + k) * 2, x + 12 - (k + 1) * 6, y + 16); g.fill(); g.fillStyle = '#334'; U.circle(g, x - 4 + gh.dir * 2, y - 5, 1.8); g.fill(); U.circle(g, x + 4 + gh.dir * 2, y - 5, 1.8); g.fill(); g.globalAlpha = 1; }
    for (const k of rockets) { const u = Math.min(1, k.t / 1.1), x = U.lerp(k.x, k.tx, u), y = U.lerp(k.y, k.ty, u * (2 - u)); U.glow(g, x, y, 8, 'rgba(255,230,180,A)', 0.9); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const s of sparks) { const a = 1 - s.t / s.dur; g.fillStyle = `rgba(${s.col},${a})`; const z = s.big ? 4 : 3; g.fillRect(s.x - z / 2, s.y - z / 2, z, z); } g.restore();
    if (dragon) drawDragon(g, t); // after every room prop, person and spell: the gryphon is the frontmost thing
    // the wand: light trail, glowing tip, spell bursts
    g.save(); g.globalCompositeOperation = 'lighter'; for (const p of trail) { const a = (1 - p.t / 0.9) * m.power; g.fillStyle = `rgba(${p.c},${a})`; U.circle(g, p.x, p.y, 2.2 * (1 - p.t / 0.9) + 0.5); g.fill(); }
    for (const b of bursts) { const u = b.t; g.strokeStyle = `rgba(${b.col},${1 - u})`; g.lineWidth = 3 * (1 - u) + 0.5; U.circle(g, b.x, b.y, 10 + u * 70); g.stroke(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + b.rot, r1 = 8 + u * 50, r2 = r1 + 12; g.beginPath(); g.moveTo(b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1); g.lineTo(b.x + Math.cos(a) * r2, b.y + Math.sin(a) * r2); g.stroke(); } U.glow(g, b.x, b.y, 40 * (1 - u) + 10, `rgba(${b.col},A)`, 1 - u); }
    g.restore();
    drawSpells(g);
    if (m.power > 0.05 && !U.onIcon(E.icons, m.x, m.y, 0)) drawRider(g, m);
  }
  // ------------------------------------------------------------ big event: a GRYPHON (kept on the old `dragon` key/timing)
  // Side view in full flight: a long tawny lion body stretched out, lion hind legs, eagle forelegs with talons ready
  // below, a cream-feathered eagle head with pointed tufted ears, a hooked golden beak and a feather ruff spilling over the chest, a tufted
  // tail streaming behind, and big brown-gold wings beating (coverts, a row of secondaries, splayed primary "fingers").
  // The wing flap flips the wing through the body plane (classic 2D flap), far wing a beat behind and darker.
  // Moonlight rims the upper edges. Its position, facing and size come from flyDragon().
  function drawDragon(g, t) {
    const { x, y, dir, sc } = dragon;
    const OUT = '#1c1208', RIM = 'rgba(205,218,255,.45)', ph = t * 4.4, bob = -Math.sin(ph) * 4;
    g.save(); g.translate(x, y + bob); g.scale(dir * sc, sc); g.lineJoin = 'round'; g.lineCap = 'round';
    const feather = (fx, fy, ang, len, wid, fill, tip) => { g.save(); g.translate(fx, fy); g.rotate(ang);
      g.beginPath(); g.moveTo(0, -wid * 0.5); g.quadraticCurveTo(len * 0.6, -wid * 0.62, len, 0); g.quadraticCurveTo(len * 0.6, wid * 0.62, 0, wid * 0.5); g.closePath();
      g.fillStyle = fill; g.fill(); g.strokeStyle = OUT; g.lineWidth = 0.9; g.stroke();
      if (tip) { g.save(); g.clip(); g.fillStyle = tip; g.fillRect(len * 0.7, -wid, len * 0.4, wid * 2); g.restore(); }
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(1, 0); g.lineTo(len * 0.9, 0); g.stroke(); g.restore(); };
    // a wing drawn pointing up-and-back from the shoulder; `s` (1 = fully up, -0.75 = fully down) squashes/flips it
    const wing = (far) => {
      const f = Math.cos(ph + (far ? 0.35 : 0)), s = 0.12 + f * 0.88, curl = (1 - f) * 0.12;
      const C1 = far ? '#7a5428' : '#a8783a', C2 = far ? '#5a3c1c' : '#7c5428', C3 = far ? '#3e2812' : '#4e3418', TIP = far ? '#2a1a0c' : '#33210f', COV = far ? '#9a7040' : '#c89a56';
      g.save(); g.translate(far ? 4 : 0, far ? -12 : -10); g.scale(1, s); g.rotate(curl);
      // secondaries along the trailing edge (drawn first: they sit under the coverts)
      for (let k = 0; k < 7; k++) { const u = k / 6; feather(-6 - u * 46, -4 - u * 50, Math.PI * 0.93 - u * 0.25, 30 - u * 4, 11, k % 2 ? C2 : C3, TIP); }
      // primaries: long separated "fingers" splayed from the hand
      for (let k = 0; k < 7; k++) { const u = k / 6; feather(-14 - u * 22, -58 - u * 30, -1.78 - u * 0.82, 44 + Math.sin(u * Math.PI) * 10, 10, k % 2 ? C3 : C2, TIP); }
      // the arm of the wing with its coverts: scalloped rows, lighter toward the leading edge
      g.beginPath(); g.moveTo(4, 2); g.quadraticCurveTo(4, -40, -8, -62); g.quadraticCurveTo(-22, -86, -40, -96); g.lineTo(-44, -76); g.quadraticCurveTo(-42, -40, -30, -6); g.quadraticCurveTo(-12, 6, 4, 2); g.closePath();
      g.fillStyle = C1; g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.2; g.stroke();
      g.save(); g.clip();
      for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) { const u = k / 8, bx = U.lerp(0, -38, u) - row * 9, by = U.lerp(-4, -92, u) + row * 6; g.fillStyle = row === 0 ? COV : row === 1 ? C1 : C2; g.beginPath(); g.ellipse(bx - 4, by + 2, 9 - row, 6, -0.9, 0, Math.PI * 1.1); g.fill(); g.strokeStyle = 'rgba(30,18,8,.45)'; g.lineWidth = 0.7; g.stroke(); }
      g.restore();
      if (!far) { g.strokeStyle = s > 0 ? RIM : 'rgba(205,218,255,.2)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(4, -40, -8, -62); g.quadraticCurveTo(-22, -86, -40, -96); g.stroke(); } // moonlit leading edge
      g.restore(); };
    // a lion hind leg: muscular haunch, stifle forward, the hock jutting back, a long metatarsus and a round clawed paw
    const hind = (far, sw) => { g.save(); g.translate(far ? -22 : -30, far ? -1 : 1); g.rotate((far ? 0.2 : 0.04) + sw * 0.025);
      const shape = () => { g.beginPath(); g.moveTo(0, -11);
        g.bezierCurveTo(12, -9, 17, 4, 12, 14); g.quadraticCurveTo(9, 20, 1, 21); // front of the thigh, round to the stifle
        g.quadraticCurveTo(-6, 22, -11, 26); g.quadraticCurveTo(-13, 31, -13, 37); // shank, then down the front of the metatarsus
        g.quadraticCurveTo(-7, 39, -8, 44); g.quadraticCurveTo(-13, 48, -21, 45); g.quadraticCurveTo(-24, 41, -20, 37); // paw
        g.quadraticCurveTo(-20, 31, -22, 24); g.quadraticCurveTo(-23, 20, -17, 18); // back of the metatarsus up to the point of the hock
        g.quadraticCurveTo(-10, 15, -9, 10); g.bezierCurveTo(-18, 6, -17, -8, 0, -11); g.closePath(); }; // tendon and rump
      const gr = g.createLinearGradient(8, -8, -16, 40); gr.addColorStop(0, far ? '#9a6a30' : '#d2994f'); gr.addColorStop(1, far ? '#6e4a20' : '#a87034');
      g.fillStyle = gr; shape(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.1; g.stroke();
      g.strokeStyle = 'rgba(80,48,18,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(8, -1); g.quadraticCurveTo(8, 12, -3, 17); g.moveTo(-16, 20); g.quadraticCurveTo(-11, 19, -7, 14); g.moveTo(-18, 25); g.lineTo(-17, 35); g.stroke(); // thigh muscle, tendon
      if (!far) { g.fillStyle = 'rgba(245,215,160,.3)'; U.ellipse(g, 2, 2, 6, 9, 0.3); g.fill(); }
      g.strokeStyle = OUT; g.lineWidth = 0.9; for (const x of [-19, -15.5, -12]) { g.beginPath(); g.moveTo(x, 42); g.lineTo(x + 0.8, 46); g.stroke(); } // toes
      g.strokeStyle = '#f0e6cc'; g.lineWidth = 1.1; for (const x of [-20.5, -17, -13.5, -10]) { g.beginPath(); g.moveTo(x, 45); g.quadraticCurveTo(x - 0.5, 48, x - 2.5, 48.5); g.stroke(); } // claws
      g.restore(); };
    // an eagle foreleg, dangling ready to strike: feathered thigh, scaly yellow shank, three toes forward and one back
    const fore = (far, sw) => { g.save(); g.translate(far ? 27 : 17, far ? 5 : 7); g.rotate((far ? -0.22 : -0.04) + sw * 0.025);
      const skin = far ? '#c09422' : '#f0c040', limb = (pts, w) => { for (const [lw, col] of [[w + 2, OUT], [w, skin]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); } };
      const talon = (x, y, dx, dy) => { g.fillStyle = '#140d07'; g.beginPath(); g.moveTo(x - 1.6, y - 1); g.quadraticCurveTo(x + dx + 2, y + dy - 2, x + dx * 0.4, y + dy + 4); g.quadraticCurveTo(x + dx * 0.7, y + dy, x - 0.5, y + 1.8); g.closePath(); g.fill(); };
      const fx = 9, fy = 31;
      limb([fx, fy, 3, fy + 2, -2, fy + 5], 3.2); talon(-2, fy + 5, -2.5, 1); // hind toe
      limb([7, 15, 5, 23, fx, fy], 5.6); // shank
      g.strokeStyle = 'rgba(120,80,10,.7)'; g.lineWidth = 0.8; for (let k = 0; k < 5; k++) { const y = 18 + k * 2.8, x = 6.2 + Math.max(0, k - 2) * 0.9; g.beginPath(); g.moveTo(x - 2.6, y); g.quadraticCurveTo(x, y + 1.6, x + 2.6, y); g.stroke(); } // scutes
      for (const [ex, ey, cx, cy] of [[18, 33, 15, 28], [19, 39, 17, 32], [13, 43, 14, 35]]) { limb([fx, fy, cx, cy, ex, ey], 3.2); talon(ex, ey, 2.5, 1.5); } // three front toes
      // feathered "trousers" over the top of the leg, ragged lower edge
      g.fillStyle = far ? '#a89a80' : '#e6dcc4'; g.strokeStyle = OUT; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -6); g.bezierCurveTo(6, -10, 14, 2, 13, 11); g.lineTo(11, 19); g.lineTo(9, 15); g.lineTo(6, 21); g.lineTo(4, 15); g.lineTo(0, 18); g.lineTo(0, 11); g.quadraticCurveTo(-9, 6, -8, -6); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(90,70,40,.5)'; g.lineWidth = 0.7; for (const [x, y] of [[-1, 0], [5, 2], [2, 8], [8, 9]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y + 4, x + 1, y + 7); g.stroke(); }
      g.restore(); };
    const sw = Math.sin(ph) * 2.5;
    // ---------- far side (behind the body)
    wing(true); hind(true, -sw); fore(true, sw);
    // ---------- tail: a long sinuous lion tail with a dark tuft
    { const tw = Math.sin(t * 2.6) * 6; g.strokeStyle = OUT; g.lineWidth = 7; g.beginPath(); g.moveTo(-42, -4); g.bezierCurveTo(-62, -14 + tw * 0.3, -74, 4 + tw, -92, -2 + tw); g.stroke(); g.strokeStyle = '#b98040'; g.lineWidth = 4.6; g.stroke();
      g.fillStyle = '#3e2812'; g.strokeStyle = OUT; g.lineWidth = 1; g.beginPath(); g.moveTo(-88, -6 + tw); g.quadraticCurveTo(-104, -10 + tw, -108, 0 + tw); g.quadraticCurveTo(-100, 2 + tw, -104, 8 + tw); g.quadraticCurveTo(-94, 4 + tw, -88, 3 + tw); g.closePath(); g.fill(); g.stroke(); }
    // ---------- lion body: deep chest, tucked waist, round rump; lit from above, lighter belly
    const body = () => { g.beginPath(); g.moveTo(26, -10); g.bezierCurveTo(12, -18, -14, -12, -30, -14); g.bezierCurveTo(-44, -16, -50, -2, -44, 8); g.bezierCurveTo(-36, 16, -22, 10, -8, 12); g.bezierCurveTo(8, 16, 24, 16, 30, 6); g.closePath(); };
    { const bg = g.createLinearGradient(0, -16, 0, 16); bg.addColorStop(0, '#d9a45a'); bg.addColorStop(0.55, '#b98040'); bg.addColorStop(1, '#7e5426'); g.fillStyle = bg; body(); g.fill(); }
    g.save(); body(); g.clip(); g.fillStyle = 'rgba(245,225,180,.55)'; U.ellipse(g, -6, 15, 30, 6); g.fill(); g.strokeStyle = 'rgba(90,55,20,.35)'; g.lineWidth = 0.8; for (let k = 0; k < 9; k++) { const bx = -40 + k * 8; g.beginPath(); g.moveTo(bx, -4); g.quadraticCurveTo(bx - 3, 0, bx - 2, 5); g.stroke(); } g.restore(); // belly + fur strokes
    g.strokeStyle = OUT; g.lineWidth = 1.3; body(); g.stroke();
    g.strokeStyle = RIM; g.lineWidth = 1.6; g.beginPath(); g.moveTo(22, -12); g.bezierCurveTo(10, -18, -14, -12, -30, -14); g.quadraticCurveTo(-42, -15, -46, -6); g.stroke(); // moonlit back
    // ---------- near legs, over the body
    hind(false, sw); fore(false, -sw);
    // ---------- feathered neck + ruff spilling over the chest
    { const NK = '#efe6d2', NK2 = '#cfc2a4';
      g.fillStyle = NK; g.strokeStyle = OUT; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, -12); g.quadraticCurveTo(26, -26, 40, -32); g.lineTo(50, -22); g.quadraticCurveTo(40, -6, 32, 8); g.quadraticCurveTo(20, 6, 12, -12); g.closePath(); g.fill(); g.stroke();
      for (let k = 0; k < 9; k++) { const u = k / 8, rx = U.lerp(36, 12, u), ry = U.lerp(4, -10, u) + (k % 2) * 3, L = 9 + (k % 3) * 2; g.fillStyle = k % 2 ? NK : NK2; g.beginPath(); g.moveTo(rx + 3, ry - 5); g.quadraticCurveTo(rx + 2, ry + 4, rx - 5, ry + L); g.quadraticCurveTo(rx - 4, ry + 1, rx - 4, ry - 5); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,28,14,.5)'; g.lineWidth = 0.7; g.stroke(); } }
    // ---------- eagle head: rounded crown, heavy brow, fierce eye, big hooked beak
    { const hx = 48, hy = -32; g.save(); g.translate(hx, hy); g.rotate(0.12);
      // ear tufts of white feathers, like an eagle owl's horns: small, rising off the crown and curving back to a point
      const ear = (x, y, fill) => { g.save(); g.translate(x, y); // (x, y) = middle of the base
        g.fillStyle = fill; g.beginPath(); g.moveTo(4.5, 1); g.bezierCurveTo(2, -6, -4, -10.5, -13, -11); // leading edge sweeping back to the tip
        g.lineTo(-8.5, -8); g.lineTo(-11, -6.5); g.lineTo(-6.5, -5); g.lineTo(-8.5, -2.5); g.quadraticCurveTo(-6, -0.5, -5, 3); // ragged feather edge underneath
        g.fill(); g.strokeStyle = OUT; g.lineWidth = 0.9; g.stroke(); // the base stays open so it grows out of the head
        g.strokeStyle = 'rgba(150,128,92,.7)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(-3, -7, -11, -10); g.moveTo(-1.5, 0.5); g.quadraticCurveTo(-4, -4, -8.5, -6.5); g.moveTo(-3, 1.5); g.lineTo(-6.5, -2); g.stroke(); // feather shafts
        g.restore(); };
      ear(3, -12, '#d8ccae'); // far tuft, behind the crown
      g.fillStyle = '#f3ecdc'; g.strokeStyle = OUT; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-12, 6); g.quadraticCurveTo(-14, -10, -2, -12); g.quadraticCurveTo(10, -13, 13, -3); g.quadraticCurveTo(14, 6, 6, 9); g.quadraticCurveTo(-4, 12, -12, 6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(160,140,105,.45)'; g.beginPath(); g.moveTo(-12, 6); g.quadraticCurveTo(-2, 10, 6, 9); g.quadraticCurveTo(-2, 4, -10, 2); g.closePath(); g.fill(); // shaded jaw
      for (let k = 0; k < 4; k++) { g.fillStyle = '#e6dcc4'; g.beginPath(); g.moveTo(-14 - k * 2, 2 + k * 2); g.lineTo(-20 - k * 2, 0 + k * 3); g.lineTo(-13 - k * 2, 6 + k * 2); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 0.7; g.stroke(); } // ruffled nape feathers
      g.strokeStyle = RIM; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, -4); g.quadraticCurveTo(-8, -12, 2, -12); g.stroke();
      ear(-3.5, -9.5, '#f3ecdc'); // near tuft, the same white as the head
      // beak: upper mandible with a strong downward hook, lower mandible, cere, nostril
      g.fillStyle = '#f2b52e'; g.strokeStyle = OUT; g.lineWidth = 1.1; g.beginPath(); g.moveTo(8, -6); g.quadraticCurveTo(20, -8, 26, -2); g.quadraticCurveTo(29, 4, 24, 10); g.quadraticCurveTo(23, 5, 19, 3); g.lineTo(9, 3); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c98a1a'; g.beginPath(); g.moveTo(9, 3); g.lineTo(19, 3); g.quadraticCurveTo(18, 7, 12, 7); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#e8d070'; g.beginPath(); g.moveTo(8, -6); g.quadraticCurveTo(12, -8, 14, -6); g.lineTo(13, -1); g.lineTo(8, 0); g.closePath(); g.fill(); // cere
      g.fillStyle = 'rgba(255,240,190,.6)'; g.beginPath(); g.moveTo(13, -6); g.quadraticCurveTo(21, -7, 25, -2); g.lineTo(23, -2); g.quadraticCurveTo(19, -5, 13, -5); g.closePath(); g.fill(); // beak sheen
      g.fillStyle = OUT; U.ellipse(g, 13, -3, 1.2, 0.8, 0.3); g.fill();
      // eye under a heavy brow
      g.fillStyle = '#ffc93a'; U.circle(g, 3, -4, 3); g.fill(); g.fillStyle = '#120c06'; U.circle(g, 3.6, -4, 1.6); g.fill(); g.fillStyle = '#fff'; U.circle(g, 2.8, -4.9, 0.7); g.fill();
      g.fillStyle = '#d8ccae'; g.strokeStyle = OUT; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -6); g.quadraticCurveTo(3, -10, 9, -7); g.lineTo(7, -5.5); g.quadraticCurveTo(2, -7.5, -3, -5); g.closePath(); g.fill(); g.stroke(); // brow ridge
      g.restore(); }
    // ---------- near wing, over the body
    wing(false);
    g.restore();
  }

  // ------------------------------------------------------------ the broom rider (cursor) and its spells
  // figure units: the wand tip is (0, 0); the rider sits behind it on the broom, facing +x (mirrored for dir -1)
  const RK = 1.35;
  function bristles(m) { const d = rider.dir; return [m.x - d * 52 * RK, m.y + 20 * RK]; }
  function drawRider(g, m) {
    const t = E.time, d = rider.dir, bob = Math.sin(rider.ph * 3) * 2, cast = rider.cast;
    g.save(); g.globalAlpha = m.power; g.translate(m.x, m.y); g.scale(d * RK, RK); g.rotate(rider.bank * d);
    g.translate(0, bob * 0.3);
    g.fillStyle = 'rgba(0,0,0,.18)'; U.ellipse(g, -22, 34, 22, 3); g.fill();                                                             // faint shadow below
    g.strokeStyle = '#6a4428'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-44, 19); g.lineTo(-4, 13); g.stroke();      // broom handle
    g.fillStyle = '#c9a43a'; g.beginPath(); g.moveTo(-42, 17); g.lineTo(-58, 12 + Math.sin(t * 9) * 1.5); g.lineTo(-60, 20); g.lineTo(-58, 27 + Math.sin(t * 9 + 1) * 1.5); g.lineTo(-42, 22); g.closePath(); g.fill(); // bristles
    g.strokeStyle = '#8a6a2a'; g.lineWidth = 0.8; g.beginPath(); for (const yy of [15, 19.5, 24]) { g.moveTo(-43, yy * 0.9 + 2); g.lineTo(-57, yy * 0.9 + 1 + (yy - 19.5) * 0.6); } g.stroke();
    g.fillStyle = '#5a3a1e'; g.fillRect(-44, 16, 3, 6);                                                                                  // binding
    const flap = Math.sin(t * 10) * 2;
    g.fillStyle = '#2a2238'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(-40 - flap, 6); g.lineTo(-36, 12 + flap * 0.5); g.lineTo(-22, 12); g.closePath(); g.fill(); // cape streaming back
    g.fillStyle = '#231d33'; g.beginPath(); g.moveTo(-30, 15); g.lineTo(-25, -4); g.lineTo(-15, -4); g.lineTo(-12, 15); g.closePath(); g.fill(); // robe on the broom
    g.fillStyle = '#1a1420'; g.fillRect(-16, 14, 3, 6); g.fillRect(-21, 15, 3, 5);                                                       // legs dangling
    g.fillStyle = rider.col; g.fillRect(-25, -4, 10, 3); g.fillRect(-26 - flap * 0.5, -3, 6, 2.4);                                        // house scarf, end flapping
    const reach = cast > 0 ? 0.25 : 0; g.strokeStyle = '#231d33'; g.lineWidth = 4; g.beginPath(); g.moveTo(-17, -1); g.lineTo(-9 + reach * 6, -2 - reach * 6); g.stroke(); // arm to the wand
    g.fillStyle = '#f0c8a0'; U.circle(g, -8 + reach * 6, -3 - reach * 6, 2.2); g.fill();
    g.save(); g.translate(-8 + reach * 6, -3 - reach * 6); g.rotate(Math.atan2(3 + reach * 6, 8 - reach * 6)); g.fillStyle = '#4a2e1a'; g.fillRect(0, -1, Math.hypot(8 - reach * 6, 3 + reach * 6), 2); g.restore(); // wand
    g.fillStyle = '#f0c8a0'; U.circle(g, -20, -9, 4.8); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(-20.5, -10, 5, Math.PI * 0.95, Math.PI * 2.05); g.fill(); // head + hair
    g.fillStyle = '#1a1420'; U.circle(g, -17.6, -9, 0.9); g.fill();                                                                       // eye
    g.fillStyle = '#1a1626'; g.beginPath(); g.moveTo(-28, -11); g.lineTo(-12, -11); g.lineTo(-27 - flap * 0.6, -28); g.closePath(); g.fill(); // hat, tip swept back
    g.fillStyle = rider.col; g.fillRect(-26, -13, 12, 2);
    g.restore();
    const fl = 0.9 + Math.sin(t * 8) * 0.1 + cast; U.glow(g, m.x, m.y, 18 * fl, 'rgba(255,230,150,A)', 0.9 * m.power); g.fillStyle = '#fff8d8'; U.circle(g, m.x, m.y, 2.4); g.fill();
  }
  function drawSpells(g) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of spells) { const u = q.t;
      if (q.k === 'flame') { const a = Math.max(0, 1 - u / 1.2); U.glow(g, q.x, q.y, 30 + u * 60, 'rgba(255,140,40,A)', a); U.glow(g, q.x, q.y - u * 30, 14 + u * 20, 'rgba(255,230,150,A)', a); for (let k = 0; k < 7; k++) { const e = (u * 1.4 + k / 7) % 1; g.fillStyle = `rgba(255,${150 + k * 12},60,${a * (1 - e)})`; U.circle(g, q.x + Math.sin(k * 2.3 + u * 4) * 14 * e, q.y - e * 70, 2.6 * (1 - e) + 0.6); g.fill(); } }
      else if (q.k === 'frost') { const a = Math.max(0, 1 - u / 1.3); U.glow(g, q.x, q.y, 50, 'rgba(140,220,255,A)', a * 0.8); g.strokeStyle = `rgba(200,240,255,${a})`; g.lineWidth = 2; for (let k = 0; k < 12; k++) { const an = k / 12 * TAU, r1 = 8 + u * 60, r2 = r1 + 10 + (k % 2) * 6; g.beginPath(); g.moveTo(q.x + Math.cos(an) * r1, q.y + Math.sin(an) * r1 * 0.8); g.lineTo(q.x + Math.cos(an) * r2, q.y + Math.sin(an) * r2 * 0.8); g.stroke(); }
        g.fillStyle = `rgba(235,248,255,${a})`; for (let k = 0; k < 10; k++) { const fx = q.x + Math.sin(k * 7.1) * 50, fy = q.y + (k * 9) % 30 + u * 40; g.fillRect(fx - 1.2, fy - 1.2, 2.4, 2.4); } }
      else if (q.k === 'bolt') { const a = Math.max(0, 1 - u / 0.6) * (0.6 + 0.4 * Math.abs(Math.sin(u * 40))); if (a > 0) { U.glow(g, q.x, q.y, 50, 'rgba(200,170,255,A)', a); g.lineJoin = 'round'; for (const pts of q.forks) { g.strokeStyle = `rgba(220,200,255,${a})`; g.lineWidth = 2.6; U.poly(g, pts, false); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; U.poly(g, pts, false); g.stroke(); } } }
      else if (q.k === 'rocket' && !q.boom) { const y = q.y - (u / 0.7) * 230; U.glow(g, q.x, y, 12, `rgba(${q.col},A)`, 1); g.fillStyle = 'rgba(255,240,200,.9)'; U.circle(g, q.x, y, 2); g.fill(); for (let k = 1; k < 6; k++) { g.fillStyle = `rgba(${q.col},${0.5 - k * 0.08})`; U.circle(g, q.x + Math.sin(u * 30 + k) * 1.5, y + k * 8, 1.6); g.fill(); } }
    }
    g.restore();
  }
  function cast(x, y) {
    let k = ['flame', 'frost', 'bolt', 'rocket'][rider.next++ % 4];
    if (k === 'rocket' && (y < 260 || [0, 60, 120, 180, 230].some((dy) => U.onIcon(E.icons, x, y - dy, 50)))) k = 'flame'; // the rocket's climb must stay clear of icons
    const q = { k, x, y, t: 0, col: U.pick(['255,200,90', '200,140,255', '120,220,255', '255,120,160', '140,255,170']) };
    if (k === 'bolt') { q.forks = [0, 1, 2, 3].map((i) => { const a = i / 4 * TAU + U.rand(-0.4, 0.4), pts = [[x, y]]; let r = 0; while (r < 62) { r += U.rand(10, 18); const w = a + U.rand(-0.35, 0.35); pts.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); } return pts; }); } // forks crackle out from the wand tip
    spells.push(q); if (spells.length > 6) spells.shift(); rider.cast = 1;
  }
  function click(x, y) {
    cast(x, y);
    const col = U.pick(['255,200,90', '200,140,255', '120,220,255', '255,120,160', '140,255,170']);
    bursts.push({ x, y, t: 0, col, rot: Math.random() * TAU });
    for (let q = 0; q < 26; q++) { const a = Math.random() * TAU, v = U.rand(40, 150); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: U.rand(0.5, 1.1), col, g: 50 }); }
    const near = walkers.filter((w) => w.kind === 'student' && Math.hypot(w.x - x, w.y - y) < 160);
    if (near.length) say(near[0].x, near[0].y - 34, ['Who taught you that spell? Asking for a friend.', 'Careful! You nearly turned the cat into a teapot.', 'That was either brilliant or illegal.']);
    for (const c of candles) if (Math.hypot(c.x - x, c.y - y) < 60) c.ph += 3;
  }
  function init() { makeBg(); ghosts = []; owls = []; books = []; puffs = []; sparks = []; bursts = []; rockets = []; bolts = []; trail = []; dragon = null; fwShow = null; duel = null; version = -1; }
  init();
  return { dbg: () => ({ rooms, routes, towers, walkers, frames, books, puffs, owls, dragon, fwShow, duel, sparks, rockets, summon(k) { fire(k); } }), update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

'use strict';
// MEGA CASTLE - side cutaway of a huge magical castle on a cliff at night. Every icon group is a room cut into the
// castle; its kind follows the group size (great hall, library, potions classroom, greenhouse, kitchens, owlery) and
// its place (the highest small room is the observatory, a low one at the bottom the dungeon). Each room has side
// alcoves for tall furniture, a floor strip under the icon labels for tables and desks, and a band above the icons
// for candles and portraits, so nothing is ever drawn over an icon. Rooms are joined by corridors, stair flights and
// switchback shafts that are checked against every other room; the stone body, curtain walls and cone-roofed towers
// are generated around them and rebuilt whenever the icons move.
// Life: robed students walk between rooms, ghosts drift through walls, portrait sitters visit each other, owls fly to
// the owlery, a cat and a caretaker with a lantern patrol. Cursor = a wand with a light trail, click = a spell burst.
Modes.castle = function (E) {
  const TAU = U.TAU, WALL = 14, HEAD = 40, PAD_S = 72, PAD_T = 58, PAD_B = 42;
  const HOUSE = ['#c0392b', '#1f8a4c', '#2e5fa8', '#d4a017'];
  const ROOF = [['#3b4f8a', '#2c3c6c'], ['#6a3a7a', '#4e2a5c'], ['#2f6a6a', '#22504f'], ['#8a3a3a', '#682a2a']];
  let bg = null, bgKey = '', rooms = [], routes = [], towers = [], castleL = 0, castleR = 0, skyTop = null;
  let candles = [], fires = [], cauldrons = [], frames = [], swings = [], scopes = [], orreries = [], perches = [], flags = [], shelves = [], snaps = [], ladles = [], ladders = [];
  let walkers = [], ghosts = [], owls = [], books = [], puffs = [], sparks = [], trail = [], bursts = [], rockets = [], bolts = [], drips = [];
  let quipCool = 5, tinyT = 3, bigT = 35, dragon = null, duel = null, fwShow = null, draft = null, version = -1, ghostT = 6, owlT = 8, starT = 7, shoot = null;
  const cliffY = (x) => E.h - 40 - Math.sin(x * 0.006 + 0.7) * 8 - Math.sin(x * 0.019) * 4;
  const ST = { hall: 'great hall', library: 'library', potions: 'potions classroom', greenhouse: 'greenhouse', kitchens: 'kitchens', owlery: 'owlery', observatory: 'observatory', dungeon: 'dungeon' };

  // ------------------------------------------------------------ backdrop: night sky, moon, mountains, a lake
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(21);
    bg = U.cache(W, H, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#050816'); sky.addColorStop(0.45, '#141a44'); sky.addColorStop(0.78, '#3a2a62'); sky.addColorStop(1, '#5a3a6a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 2600; i++) { const s = r(); g.fillStyle = `rgba(255,255,${220 + r() * 35},${0.25 + r() * 0.7})`; g.fillRect(r() * W, r() * H * 0.75, s < 0.1 ? 2 : 1, s < 0.1 ? 2 : 1); }
      const mx = W * 0.84, my = H * 0.15; U.glow(g, mx, my, 170, 'rgba(200,210,255,A)', 0.35); g.fillStyle = '#f4f0dc'; U.circle(g, mx, my, 40); g.fill(); g.fillStyle = 'rgba(190,180,150,.35)'; for (const [dx, dy, rr] of [[-12, -8, 9], [10, 6, 7], [-4, 14, 5], [14, -14, 4]]) { U.circle(g, mx + dx, my + dy, rr); g.fill(); }
      g.fillStyle = '#251c48'; U.range(g, W, H * 0.62, H * 0.1, 5, 140, H); g.fill();
      g.fillStyle = '#1c1638'; U.range(g, W, H * 0.72, H * 0.07, 9, 90, H); g.fill();
      const lk = g.createLinearGradient(0, H * 0.8, 0, H); lk.addColorStop(0, '#2a2a5a'); lk.addColorStop(1, '#141634'); g.fillStyle = lk; g.fillRect(0, H * 0.8, W, H * 0.2);
      g.fillStyle = 'rgba(240,236,210,.25)'; for (let i = 0; i < 26; i++) { const y = H * 0.81 + i * 5, w = 30 + r() * 60; g.fillRect(mx - w / 2 + (r() - 0.5) * 20, y, w, 1.5); }
      g.fillStyle = '#0e0c22'; for (let x = 0; x < W; x += 7 + r() * 9) { const h = 10 + r() * 22, y = H * 0.8; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.3, y + 1); g.lineTo(x + h * 0.3, y + 1); g.fill(); }
      for (let i = 0; i < 3; i++) { const y = H * (0.66 + i * 0.06), mg = g.createLinearGradient(0, y - 30, 0, y + 30); mg.addColorStop(0, 'rgba(150,130,200,0)'); mg.addColorStop(0.5, 'rgba(150,130,200,.08)'); mg.addColorStop(1, 'rgba(150,130,200,0)'); g.fillStyle = mg; g.fillRect(0, y - 30, W, 60); }
    });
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
    const PREF = (n) => n >= 9 ? ['hall', 'library', 'potions', 'kitchens'] : n >= 6 ? ['library', 'hall', 'potions', 'greenhouse', 'kitchens'] : n >= 4 ? ['potions', 'greenhouse', 'library', 'kitchens', 'dungeon'] : n === 3 ? ['greenhouse', 'kitchens', 'potions', 'owlery', 'observatory'] : n === 2 ? ['kitchens', 'owlery', 'greenhouse', 'dungeon', 'observatory'] : ['owlery', 'observatory', 'dungeon', 'kitchens', 'greenhouse'];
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
    castleL = Math.max(0, Math.min(...xs) - 30); castleR = Math.min(W, Math.max(...xs) + 30);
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
    drawBack(g); drawCurtain(g);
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
    // ivy climbing the lower walls
    for (let x = castleL + 10; x < castleR; x += 26 + r() * 40) { const yb = cliffY(x), h = 30 + r() * 110; for (let k = 0; k < h; k += 5) { const yy = yb - k, xx = x + Math.sin(k * 0.15 + x) * 6; if (!solidAt(xx, yy) || U.onIcon(E.icons, xx, yy, 6) || inRoom(xx, yy, 6) || inPassage(xx, yy, 6)) break; g.fillStyle = k % 2 ? '#2f5a34' : '#3d7040'; U.ellipse(g, xx, yy, 4, 2.6, k); g.fill(); } }
    // the great gate: in plain wall near the bottom, as central as possible
    { let best = null; for (let x = castleL + 60; x < castleR - 60; x += 10) { const gy = cliffY(x); if ([-40, 0, 40].some((dx) => !solidAt(x + dx, gy - 104) || inRoom(x + dx, gy - 70, 10) || inRoom(x + dx, gy - 10, 10) || inPassage(x + dx, gy - 40, 10) || U.onIcon(E.icons, x + dx, gy - 40, 10))) continue; const sc = -Math.abs(x - (castleL + castleR) / 2); if (!best || sc > best.sc) best = { x, sc }; }
      if (best) { const x = best.x, y = cliffY(x) + 2; g.fillStyle = '#3e3a54'; g.beginPath(); g.moveTo(x - 44, y); g.lineTo(x - 44, y - 58); g.arc(x, y - 58, 44, Math.PI, 0); g.lineTo(x + 44, y); g.fill();
        for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8; g.save(); g.translate(x + Math.cos(a) * 38, y - 58 + Math.sin(a) * 38); g.rotate(a + Math.PI / 2); g.fillStyle = k % 2 ? '#7e7a98' : '#6c6886'; g.fillRect(-5, -6, 10, 12); g.restore(); }
        g.fillStyle = '#2a1a12'; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x - 30, y - 50); g.arc(x, y - 50, 30, Math.PI, 0); g.lineTo(x + 30, y); g.fill(); g.strokeStyle = '#4a2e1a'; g.lineWidth = 2; for (let k = -20; k <= 20; k += 10) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k, y - 50 - Math.sqrt(Math.max(0, 900 - k * k)) + 2); g.stroke(); } g.strokeStyle = '#6a6a74'; g.lineWidth = 2.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x - 30, y - k * 18); g.lineTo(x + 30, y - k * 18); g.stroke(); }
        g.strokeStyle = '#3a3a44'; g.lineWidth = 1.5; for (let k = -24; k <= 24; k += 8) { g.beginPath(); g.moveTo(x + k, y - 70); g.lineTo(x + k, y - 58); g.stroke(); } g.fillStyle = '#c9a43a'; U.circle(g, x + 8, y - 30, 2.5); g.fill();
        for (const s of [-1, 1]) { g.fillStyle = '#2a1e14'; g.fillRect(x + s * 56 - 1.5, y - 66, 3, 10); fires.push({ x: x + s * 56, y: y - 70, s: 0.9, ph: s }); } } }
    // house banners hanging from the shafts under the overhangs
    for (const k of keeps) { if (k.stair) continue; const dep = Math.max(k.sx0 - k.x0, k.x1 - k.sx1, 0) * 1.1; for (const x of [k.sx0 + 16, k.sx1 - 16]) { const y = k.fy + dep + 14, col = HOUSE[(k.seed + (x > k.sx0 + 20 ? 1 : 0)) % 4]; if (k.sx1 - k.sx0 < 80 || [0, 20, 44].some((dy) => !freeFace(x, y + dy, 6))) continue;
      g.fillStyle = '#c9a43a'; g.fillRect(x - 10, y - 2, 20, 3); g.fillStyle = col; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x + 9, y + 50); g.lineTo(x, y + 42); g.lineTo(x - 9, y + 50); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 3, y, 6, 46); g.fillStyle = 'rgba(255,230,150,.85)'; star(g, x, y + 18, 5); } }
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

  // ------------------------------------------------------------ rooms (static interior + positions of animated things)
  function drawRoom(g, rm) {
    const { L, T, R, F, type } = rm, r = U.rng(rm.seed + 3), W2 = R - L, H2 = F - T;
    const WALLC = { hall: ['#6a5248', '#4e3a34'], library: ['#4e3426', '#3a2418'], potions: ['#3e4c44', '#2c3832'], observatory: ['#232a52', '#161a3a'], greenhouse: ['#2e5244', '#1e3a30'], owlery: ['#5c5048', '#463c36'], kitchens: ['#6e3e2c', '#52301e'], dungeon: ['#34343e', '#24242c'] }[type];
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
    const fc = { hall: '#7a5a3a', library: '#5a3a22', kitchens: '#8a6a4a', greenhouse: '#5a4a32', owlery: '#8a7a4a', dungeon: '#3a3a42', potions: '#4a4040', observatory: '#3a3a5a' }[type];
    g.fillStyle = fc; g.fillRect(L, F, W2, 5); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(L, F, W2, 1);
    // alcove furniture, floor strip, top band
    const al = rm.al, ar = rm.ar, aw = (a) => a.x1 - a.x0, tall = Math.min(150, H2 - 16);
    const both = [al, ar].filter((a) => aw(a) >= 34);
    const sconce = (x, y) => { if (U.onIcon(E.icons, x, y, 8)) return; g.fillStyle = '#2a1e14'; g.fillRect(x - 1.5, y, 3, 8); g.fillRect(x - 4, y + 6, 8, 2); fires.push({ x, y: y - 2, s: 0.65, ph: r() * 6, room: rm }); };
    if (type === 'hall') {
      both.forEach((a, i) => { const hasHearth = i === 0 && aw(a) >= 56 && H2 >= 90, bh = Math.min(90, H2 - (hasHearth ? 120 : 60)); if (bh >= 40) banner(g, (a.x0 + a.x1) / 2, T + 10, bh, HOUSE[(rm.seed + i) % 4]); if (hasHearth) hearth(g, a.x0 + aw(a) / 2, F, Math.min(aw(a) - 8, 64), rm); });
      if (rm.walk && !rm.virt || rm.virt) tables(g, rm, r);
      if (rm.band >= 26) for (let x = L + 18; x < R - 12; x += 30) candles.push({ x: x + (r() - 0.5) * 8, y: T + 10 + r() * Math.max(4, rm.band - 26), ph: r() * TAU, room: rm });
      for (const a of both) for (let y = T + 160; y < F - 100; y += 46) candles.push({ x: (a.x0 + a.x1) / 2 + (r() - 0.5) * 12, y, ph: r() * TAU, room: rm });
      if (both.length > 1 && aw(both[1]) >= 60 && H2 >= 130) swings.push(mkSwing(both[1], rm, r));
    } else if (type === 'library') {
      both.forEach((a, i) => { const sh = { x0: a.x0, x1: a.x1, y0: F - tall, y1: F, room: rm }; bookshelf(g, sh, r); shelves.push(sh); if (i === 0 && aw(a) >= 40) ladders.push({ sh, x: a.x0 + 8, tx: a.x0 + 8, t: 0 }); });
      if (both.length && aw(both[both.length - 1]) >= 60 && H2 >= 130) swings.push(mkSwing(both[both.length - 1], rm, r));
      if (rm.walk) readingTables(g, rm, r);
      if (rm.band >= 44) frameRow(rm, T + 8, r);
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
    if (k === 'dragon') { const t = skyTop || towers[0]; const cx = t ? t.x : E.w / 2, cy = t ? t.top - t.roofH - 30 : E.h * 0.2; dragon = { cx: U.clamp(cx, 140, E.w - 140), cy: Math.max((E.safeTop || 0) + 120, cy), a: Math.PI, t: 0, dur: 16, rx: Math.min(E.w * 0.35, 380), ry: 48, fire: 0 }; say(cx, Math.max(60, cy + 40), ['Is that a dragon? Again? On a school night?', 'Everybody stay calm and try to look crunchy-free.', 'Nobody tell it about the kitchens.'], 3.4); }
    if (k === 'fireworks') { const t = skyTop; fwShow = { x: t ? t.x : E.w / 2, y: t ? t.top - t.roofH - 12 : E.h * 0.3, t: 0, dur: 9, next: 0 }; say(fwShow.x, fwShow.y + 30, ['Somebody raided the fireworks cupboard!', 'Best Tuesday ever, honestly.', 'The caretaker is going to love this.'], 3); }
    if (k === 'duel') { const rm = roomOf('hall')[0] || rooms.slice().sort((a, b) => b.R - b.L - (a.R - a.L))[0]; if (rm && rm.R - rm.L > 200) { duel = { rm, t: 0, dur: 7, y: rm.walk ? rm.F - 22 : rm.T + 20, x0: rm.L + 22, x1: rm.R - 22, next: 0 }; say((rm.L + rm.R) / 2, duel.y - 20, ['A duel in the great hall? Detention for the pair of you!', 'Not near the pudding! Never near the pudding!', 'Is this homework or a fight? I genuinely cannot tell.'], 3); } }
  }

  // ------------------------------------------------------------ update
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); if (terrain.version !== version) planAll();
    const t = E.time, m = E.mouse; quipCool -= dt;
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
    if (dragon) { dragon.t += dt; dragon.a += dt * 0.55; dragon.fire = Math.max(0, dragon.fire - dt); if (Math.random() < dt * 0.25) dragon.fire = 1.2; if (dragon.t > dragon.dur) dragon = null; }
    if (fwShow) { fwShow.t += dt; fwShow.next -= dt; if (fwShow.next < 0 && fwShow.t < fwShow.dur - 2) { fwShow.next = U.rand(0.35, 0.8); let tx = fwShow.x + U.rand(-260, 260), ty = U.rand((E.safeTop || 0) + 40, Math.max((E.safeTop || 0) + 60, fwShow.y - 60)); for (let k = 0; k < 8 && U.onIcon(E.icons, tx, ty, 80); k++) { tx = fwShow.x + U.rand(-300, 300); ty = U.rand(30, Math.max(60, fwShow.y - 40)); } rockets.push({ x: fwShow.x, y: fwShow.y, tx, ty, t: 0, col: U.pick(['255,90,90', '255,220,90', '120,200,255', '180,120,255', '120,255,160']) }); } if (fwShow.t > fwShow.dur) fwShow = null; }
    for (let i = rockets.length - 1; i >= 0; i--) { const k = rockets[i]; k.t += dt; if (k.t > 1.1 && !k.boom) { k.boom = true; for (let q = 0; q < 56; q++) { const a = q / 56 * TAU, v = U.rand(90, 170); sparks.push({ x: k.tx, y: k.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: U.rand(1.1, 1.8), col: k.col, g: 40, big: true }); } } if (k.t > 1.2) rockets.splice(i, 1); }
    if (duel) { duel.t += dt; duel.next -= dt; if (duel.next < 0 && duel.t < duel.dur - 1) { duel.next = U.rand(0.4, 0.9); const fromL = Math.random() < 0.5; bolts.push({ x: fromL ? duel.x0 : duel.x1, dir: fromL ? 1 : -1, y: duel.y, t: 0, col: fromL ? '255,120,80' : '120,200,255' }); } if (duel.t > duel.dur) duel = null; }
    for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.t += dt; b.x += b.dir * 420 * dt; const mid = duel ? (duel.x0 + duel.x1) / 2 : E.w / 2; if ((b.dir > 0 && b.x > mid + U.rand(-30, 30)) || (b.dir < 0 && b.x < mid + U.rand(-30, 30)) || b.t > 2) { for (let q = 0; q < 12; q++) { const a = Math.random() * TAU; sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 50 - 20, t: 0, dur: 0.5, col: b.col, g: 60 }); } bolts.splice(i, 1); } }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += s.g * dt; s.vx *= 1 - dt * 1.2; if (s.t > s.dur) sparks.splice(i, 1); }
    // wand trail
    if (m.power > 0.3) { trail.push({ x: m.x + 22, y: m.y - 22, t: 0, vx: U.rand(-10, 10), vy: U.rand(-6, 14), c: Math.random() < 0.5 ? '255,220,120' : '200,150,255' }); }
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
    if (fly) { const f = Math.sin(o.ph) * 0.8; g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(-2, -2); g.quadraticCurveTo(-12, -10 - f * 10, -20, -2 - f * 8); g.quadraticCurveTo(-10, 0, -2, 2); g.fill(); g.beginPath(); g.moveTo(2, -2); g.quadraticCurveTo(12, -10 - f * 10, 20, -2 - f * 8); g.quadraticCurveTo(10, 0, 2, 2); g.fill(); }
    g.fillStyle = '#a0805a'; U.ellipse(g, 0, -6, 6, 8); g.fill(); g.fillStyle = '#e8d8b8'; U.ellipse(g, 0.5, -4, 3.6, 5); g.fill(); g.fillStyle = '#a0805a'; U.circle(g, 0, -15, 5.5); g.fill(); g.beginPath(); g.moveTo(-5, -18); g.lineTo(-4, -22); g.lineTo(-2, -19); g.moveTo(5, -18); g.lineTo(4, -22); g.lineTo(2, -19); g.fill();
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
    const dragonBehind = dragon && Math.sin(dragon.a) < 0; if (dragonBehind) drawDragon(g, t);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    if (dragon && !dragonBehind) drawDragon(g, t);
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
    // the wand: light trail, glowing tip, spell bursts
    g.save(); g.globalCompositeOperation = 'lighter'; for (const p of trail) { const a = (1 - p.t / 0.9) * m.power; g.fillStyle = `rgba(${p.c},${a})`; U.circle(g, p.x, p.y, 2.2 * (1 - p.t / 0.9) + 0.5); g.fill(); }
    for (const b of bursts) { const u = b.t; g.strokeStyle = `rgba(${b.col},${1 - u})`; g.lineWidth = 3 * (1 - u) + 0.5; U.circle(g, b.x, b.y, 10 + u * 70); g.stroke(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + b.rot, r1 = 8 + u * 50, r2 = r1 + 12; g.beginPath(); g.moveTo(b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1); g.lineTo(b.x + Math.cos(a) * r2, b.y + Math.sin(a) * r2); g.stroke(); } U.glow(g, b.x, b.y, 40 * (1 - u) + 10, `rgba(${b.col},A)`, 1 - u); }
    g.restore();
    if (m.power > 0.05) { g.globalAlpha = m.power; g.save(); g.translate(m.x, m.y); g.rotate(-0.78); g.fillStyle = '#4a2e1a'; g.fillRect(-2.5, 0, 5, 30); g.fillStyle = '#6a4428'; g.fillRect(-3, 22, 6, 10); g.fillStyle = '#c9a43a'; g.fillRect(-3, 20, 6, 2); g.restore(); U.glow(g, m.x, m.y, 18 + Math.sin(E.time * 8) * 3, 'rgba(255,230,150,A)', 0.9); g.fillStyle = '#fff8d8'; U.circle(g, m.x, m.y, 2.6); g.fill(); g.globalAlpha = 1; }
  }
  function drawDragon(g, t) {
    const d = dragon, x = d.cx + Math.cos(d.a) * d.rx, y = d.cy + Math.sin(d.a) * d.ry, dir = -Math.sin(d.a) >= 0 ? 1 : -1, sc = 1.05 + Math.sin(d.a) * 0.3, fade = Math.min(1, d.t, d.dur - d.t);
    g.save(); g.globalAlpha = Math.max(0, fade); g.translate(x, y); g.scale(dir * sc, sc);
    const f = Math.sin(t * 5), wing = (s) => { // membrane wing with finger bones, s = +1 near wing / -1 far wing
      const tipx = s > 0 ? 58 : -64, tipy = -38 - f * 24, mx = s > 0 ? 24 : -26;
      g.fillStyle = s > 0 ? '#c0392b' : '#8e2a22'; g.beginPath(); g.moveTo(s > 0 ? 10 : -12, -4); g.quadraticCurveTo(mx, -30 - f * 14, tipx, tipy); g.quadraticCurveTo(tipx * 0.75, -10 - f * 8, tipx * 0.55, -4 - f * 4); g.quadraticCurveTo(tipx * 0.35, -2, s > 0 ? 18 : -20, 2); g.closePath(); g.fill();
      g.strokeStyle = '#f0b43a'; g.lineWidth = 1.6; g.beginPath(); for (const k of [0.55, 0.75, 1]) { g.moveTo(s > 0 ? 12 : -14, -6); g.lineTo(tipx * k, tipy * k + (1 - k) * -4); } g.stroke(); };
    wing(-1);
    g.fillStyle = '#d94a2a'; g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-56, 6, -78, -4 + Math.sin(t * 3) * 6); g.lineTo(-86, 0 + Math.sin(t * 3) * 6); g.lineTo(-76, 4 + Math.sin(t * 3) * 6); g.quadraticCurveTo(-54, 14, -28, 6); g.fill();
    g.fillStyle = '#e8572a'; g.beginPath(); g.ellipse(0, 0, 34, 11, 0, 0, TAU); g.fill();
    g.fillStyle = '#f6c445'; g.beginPath(); g.ellipse(2, 5, 26, 5, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#e8572a'; g.beginPath(); g.moveTo(28, -4); g.quadraticCurveTo(40, -14, 48, -12); g.lineTo(60, -8); g.lineTo(50, -2); g.quadraticCurveTo(40, 2, 28, 6); g.fill();
    g.fillStyle = '#f6c445'; g.beginPath(); g.moveTo(44, -13); g.lineTo(40, -22); g.lineTo(48, -14); g.fill();
    g.fillStyle = '#fff3a0'; U.circle(g, 50, -9, 1.8); g.fill();
    for (let k = -3; k <= 3; k++) { g.fillStyle = '#f6c445'; g.beginPath(); g.moveTo(k * 8 - 3, -10); g.lineTo(k * 8, -16); g.lineTo(k * 8 + 3, -10); g.fill(); }
    g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, 34, 11, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    wing(1);
    if (d.fire > 0) { g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(255,${110 + k * 18},40,${0.75 - k * 0.09})`; U.circle(g, 64 + k * 9, -6 + Math.sin(t * 20 + k) * 2.5, 4 + k * 1.8); g.fill(); } }
    g.restore();
  }
  function click(x, y) {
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

'use strict';
// AUTUMN TREEHOUSES - side view of giant autumn trees above a golden-afternoon valley (castle, lake, village, farms;
// art in ../autumn-art.js). Every icon group is ONE treehouse on a deck high in a
// giant orange/red/gold tree, each one of ten designs painted by ../autumn-houses.js (inn, witch's house, barn, thatched
// cottage, manor, lodge, observatory, school, chalet, upturned boat) with a rope ladder down to the floor. Neighbouring treehouses are joined by sagging rope bridges. Leaves
// flutter down, squirrels race up the trunks, a kid crosses the bridges, geese fly south, a hot-air balloon drifts by,
// a hedgehog snuffles through the leaves, squirrels look out of nest houses and trunk holes. Cursor = a gust of wind (leaves swirl), click = shake the nearest tree.
// Big event: a storm night rolls in - the sky goes dark, rain lashes sideways, lightning flickers behind the trees,
// the kids run indoors and every treehouse window glows warm until it blows over.
Modes.autumn = function (E) {
  const TAU = U.TAU;
  const LEAFC = ['#e8572a', '#f08a24', '#f6c445', '#c9342c', '#a0522d', '#d96f2f'];
  let bg = null, anim = null, sails = [], lights = [], bgKey = '', ground = null, houses = [], bridges = [], leaves = [], smoke = [], squirrels = [], geese = null, geeseT = 25, balloon = null, balloonT = 12, kid = null, kids = [], kidsV = -1, hog = null, acorns = [], quipCool = 6, storm = null, stormT = 70, rain = [];
  const groundY = () => E.h - (E.safeBottom || 0) - 34;
  const leafSpr = LEAFC.map((c) => U.sprite(26, (g) => {
    g.fillStyle = c; g.beginPath(); const pts = [[0, -11], [3, -5], [9, -7], [6, -1], [11, 2], [5, 3], [6, 9], [0, 5], [-6, 9], [-5, 3], [-11, 2], [-6, -1], [-9, -7], [-3, -5]]; pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(80,30,10,.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 11); g.lineTo(0, -8); g.moveTo(0, 2); g.lineTo(7, -4); g.moveTo(0, 2); g.lineTo(-7, -4); g.stroke();
  }));
  // soft contact shadow used only on the ground under a trunk (cached sprite, no per-frame gradient)
  const treeShadow = U.sprite(128, (g) => {
    g.scale(1, 0.34);
    const gr = g.createRadialGradient(0, 0, 4, 0, 0, 62);
    gr.addColorStop(0, 'rgba(26,12,3,.55)'); gr.addColorStop(0.55, 'rgba(26,12,3,.28)'); gr.addColorStop(1, 'rgba(26,12,3,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill();
  });
  // hedgehog body (side view, facing +x, feet at y=0), baked at 2x: layered spine coat, cream face, ear, a leaf caught
  // in the spines. Legs and the twitching nose are drawn per frame.
  const hogSpr = U.sprite(96, (g) => {
    g.scale(2, 2);
    g.fillStyle = '#7a5a40'; U.ellipse(g, -1, -5, 15, 5); g.fill(); // belly fur
    // face: rounded cheek tapering to a pointed snout
    g.fillStyle = '#d9b68c'; g.beginPath(); g.moveTo(1, -13); g.bezierCurveTo(8, -13.5, 13, -9, 17, -6.6); g.quadraticCurveTo(17.6, -5.2, 15.5, -4.6); g.bezierCurveTo(11, -3.2, 6, -1.6, 1, -2.4); g.closePath(); g.fill();
    g.fillStyle = '#b48a60'; g.beginPath(); g.moveTo(15.5, -4.6); g.bezierCurveTo(11, -3.2, 6, -1.6, 1, -2.4); g.lineTo(2, -5); g.bezierCurveTo(7, -5, 11, -5.6, 15.5, -4.6); g.fill(); // jaw shade
    g.strokeStyle = '#6a4a30'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(1, -13); g.bezierCurveTo(8, -13.5, 13, -9, 17, -6.6); g.quadraticCurveTo(17.6, -5.2, 15.5, -4.6); g.bezierCurveTo(11, -3.2, 6, -1.6, 1, -2.4); g.stroke();
    // spine coat: jagged dome, spines sweeping back
    const cx = -4, cy = -6.5, rx = 14, ry = 11.5, a0 = Math.PI * 1.02, a1 = Math.PI * 1.8, n = 22;
    const coat = () => { g.beginPath(); g.moveTo(cx - rx + 1, -2.5); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n), o = i % 2 ? 3.2 : 0, sw = i % 2 ? -0.12 : 0; g.lineTo(cx + Math.cos(a + sw) * (rx + o), cy + Math.sin(a + sw) * (ry + o)); } g.lineTo(5.5, -3); g.quadraticCurveTo(-4, -1.2, cx - rx + 1, -2.5); g.closePath(); };
    g.fillStyle = '#4b3424'; coat(); g.fill(); g.strokeStyle = '#2b1c12'; g.lineWidth = 0.9; coat(); g.stroke();
    // inner spine layers: dark shafts with pale tips, angled back
    const r = U.rng(31);
    for (let L = 0; L < 3; L++) for (let i = 0; i < 16; i++) {
      const a = a0 + 0.12 + (a1 - a0 - 0.2) * ((i + r() * 0.6) / 16), f = 0.45 + L * 0.2, x = cx + Math.cos(a) * rx * f, y = cy + Math.sin(a) * ry * f, d = a - 0.45, len = 3.6 + r() * 1.6;
      g.strokeStyle = L === 2 ? '#6e4d33' : '#5c402b'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len); g.stroke();
      g.strokeStyle = '#d6b58a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + Math.cos(d) * len * 0.7, y + Math.sin(d) * len * 0.7); g.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len); g.stroke();
    }
    // ear, eye
    g.fillStyle = '#a07650'; U.circle(g, 4.6, -11.6, 1.9); g.fill(); g.fillStyle = '#5a3e2a'; U.circle(g, 4.8, -11.4, 0.9); g.fill();
    g.fillStyle = '#1a120c'; U.circle(g, 10.2, -9.2, 1.3); g.fill(); g.fillStyle = '#fff'; U.circle(g, 10.6, -9.6, 0.45); g.fill();
    // a fallen leaf caught on the spines
    g.save(); g.translate(-7, -16.5); g.rotate(-0.5); g.drawImage(leafSpr[1], -6, -6, 12, 12); g.restore();
  });

  // ------------------------------------------------------------ backdrop
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, gy = groundY();
    if (bg) bg.width = bg.height = 0;
    for (const c of sails) c.width = c.height = 0;
    anim = { mills: [], rower: null };
    bg = U.cache(W, H, (g) => { lights = AutumnArt.paint(g, W, H, gy, anim); });
    sails = anim.mills.map((m) => AutumnArt.sailSprite(m.s, anim.rower.u));
    ground = U.cache(W, H - gy + 30, (g, w) => {
      const r2 = U.rng(5); g.translate(0, 30);
      const gr = g.createLinearGradient(0, -6, 0, H - gy); gr.addColorStop(0, '#8a6a2a'); gr.addColorStop(0.25, '#6e4a22'); gr.addColorStop(1, '#3e2814'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 20) g.lineTo(x, -3 + Math.sin(x * 0.02) * 3 + r2() * 2); g.lineTo(w, H); g.fill();
      for (let i = 0; i < w / 4; i++) { g.strokeStyle = U.pick(['#9a8a3a', '#7a7a32', '#b0a050']); g.lineWidth = 1.2; const x = r2() * w, h = 5 + r2() * 12; g.beginPath(); g.moveTo(x, 2); g.lineTo(x + (r2() - 0.5) * 6, -h); g.stroke(); }
      for (let i = 0; i < w / 3; i++) { g.save(); g.translate(r2() * w, -2 + r2() * (H - gy)); g.rotate(r2() * TAU); g.globalAlpha = 0.85; g.drawImage(leafSpr[(r2() * leafSpr.length) | 0], -8, -8, 16, 16); g.restore(); }
      for (let i = 0; i < w / 260; i++) { const x = 40 + r2() * (w - 80), s = 9 + r2() * 7; g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, x + 3, 4, s * 1.2, 3); g.fill(); g.fillStyle = '#e8741e'; for (const dx of [-0.45, 0, 0.45]) { U.ellipse(g, x + dx * s, -s * 0.7, s * 0.6, s * 0.75); g.fill(); } g.strokeStyle = 'rgba(140,60,10,.5)'; g.lineWidth = 1; for (const dx of [-0.25, 0.25]) { g.beginPath(); g.moveTo(x + dx * s, -s * 1.4); g.quadraticCurveTo(x + dx * s * 1.6, -s * 0.7, x + dx * s, 0); g.stroke(); } g.fillStyle = '#4e6a22'; g.fillRect(x - 1.5, -s * 1.6, 3, 5); }
      for (let i = 0; i < w / 500; i++) { const x = r2() * w; g.fillStyle = '#d9b25a'; g.beginPath(); g.roundRect(x, -24, 46, 26, 5); g.fill(); g.strokeStyle = 'rgba(120,80,20,.6)'; g.lineWidth = 1; for (let k = 4; k < 46; k += 5) { g.beginPath(); g.moveTo(x + k, -22); g.lineTo(x + k - 2, 0); g.stroke(); } g.strokeStyle = '#8a5a20'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 14, -24); g.lineTo(x + 14, 2); g.moveTo(x + 32, -24); g.lineTo(x + 32, 2); g.stroke(); }
    }, true);
  }

  // ------------------------------------------------------------ treehouses (cached)
  // the buildings themselves are planned and painted by ../autumn-houses.js. A tree is painted once, full grown: growing
  // only stretches the finished picture, and a tree is painted again only when icons in or near it changed
  function build(g, icons, H) {
    const gy = groundY(), old = houses, groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135).sort((a, b) => a.y1 - b.y1);
    // which design each group gets: its own favourite, or the next one nobody else has
    const taken = new Set(), N = AutumnHouses.STYLES.length, first = new Map();
    for (const c of groups.slice().sort((a, b) => b.n - a.n || a.seed - b.seed)) { let f = (c.seed >>> 3) % N; for (let i = 0; i < N && taken.has(f); i++) f = (f + 3) % N; if (taken.size >= N) taken.clear(); first.set(c, f); taken.add(f); if (c.n > 6) for (let q = 1; q < Math.ceil(c.n / 12); q++) taken.add((f + q) % N); }
    const live = icons.filter((i) => i.grow > 0.05);
    houses = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)), r = U.rng(c.seed), mine = new Set(c.icons), foreign = live.filter((i) => !mine.has(i));
      const plan = AutumnHouses.plan(c, foreign, gy, first.get(c)), { x0, x1, w, y0, y1, roofH, doorSide } = plan;
      return { c, k, plan, x0, x1, w, y0, y1, mid: (x0 + x1) / 2, roofH, doorSide, tw: U.clamp(w * 0.2 + (y1 - y0) * 0.09, 46, 176), lean: (r() - 0.5) * 40, pal: AutumnArt.LEAFSETS[c.seed % 5], seed: c.seed, first: first.get(c), chims: [], lanterns: [], gy, ladder: null };
    });
    houses.filter((h) => gy - h.y1 > 140).sort((a, b) => a.mid - b.mid).forEach((h, i) => { h.den = 1 + i % 3; }); // 1 nest house + owl hole, 2 squirrel hole, 3 owl hole
    const kept = new Set();
    houses.forEach((h, hi) => {
      const back = houses.slice(0, hi), near = live.filter((i) => i.cx > h.x0 - 420 && i.cx < h.x1 + 420 && i.cy > h.y0 - 420 && i.cy < h.y1 + 420);
      h.key = [h.first, h.seed, h.den || 0, gy, E.w, U.bgScale, ...near.map((i) => Math.round(i.cx) + ',' + Math.round(i.cy))].join('|');
      const same = old.find((o) => o.key === h.key && o.cv && !kept.has(o));
      if (same) { kept.add(same); for (const q of ['bb', 'cv', 'tb', 'tbs', 'trunk', 'dens', 'leaf', 'lanterns', 'chims', 'ladder', 'deck']) h[q] = same[q]; return; }
      const { x0, x1, w, y0, y1, mid, roofH, tw, lean, pal } = h, r = U.rng(h.seed + 9), top = y0 - roofH;
      // canopy behind (big clustered blobs around the upper house)
      const HH = y1 - y0, CR = U.clamp(w * 0.3 + HH * 0.2 + 26, 84, 280), RX = w * 0.5 + CR * 0.62, RY = CR * 1.12 + roofH * 0.35, CY = y0 + 6; // the crown is a dome that rises from the eaves and wraps the whole house
      // every tree is painted into its OWN layer (bounding box of canopy, trunk and house), so the live scene can put
      // things that belong to a back tree (ladder climbers, squirrels, lantern glow) between that tree and the trees in front
      const bx0 = Math.max(-40, Math.floor(Math.min(mid - RX - CR * 0.7, mid + lean - tw * 1.6 - 200))), bx1 = Math.min(E.w + 40, Math.ceil(Math.max(mid + RX + CR * 0.7, mid + lean + tw * 1.6 + 200)));
      const by0 = Math.max(-40, Math.floor(Math.min(top - 90, CY - RY - CR * 0.55))), by1 = Math.ceil(gy + 14), S = U.bgScale, BW = bx1 - bx0, BH = by1 - by0;
      h.bb = [bx0, by0, BW, BH]; h.cv = document.createElement('canvas'); h.cv.width = Math.max(1, Math.ceil(BW * S)); h.cv.height = Math.max(1, Math.ceil(BH * S));
      const g = h.cv.getContext('2d'); g.scale(S, S); g.translate(-bx0, -by0);
      const farther = live.filter((i) => back.some((b) => b.c.icons.includes(i))), walls = back.flatMap((b) => b.plan.units.flatMap((u) => u.st.map((q, i) => ({ L: q.L, R: q.R, b: q.b, t: q.t - (i ? 0 : u.H) }))));
      const clear = (x, y, rr) => !farther.some((i) => Math.hypot(x - U.clamp(x, i.cx - 46, i.cx + 46), y - U.clamp(y, i.cy - 40, i.cy + 68)) < rr + 6) && !walls.some((q) => Math.hypot(x - U.clamp(x, q.L, q.R), y - U.clamp(y, q.t - 20, q.b)) < rr * 0.7); // leaves never hang over another tree's icons or rooms
      const crown = clear(mid, top - 6, 34) ? CY - RY * 0.8 : y0 + 8; // no crown over this roof: the trunk ends behind the wall
      // a limb: thick where it grows, thin at its tip, lit from above
      const limb = (x0, y0, cx, cy, x1, y1, w0, w1) => { const a = [], b = []; for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, dx = u * (cx - x0) + t * (x1 - cx), dy = u * (cy - y0) + t * (y1 - cy), l = Math.hypot(dx, dy) || 1, q = U.lerp(w0, w1, Math.pow(t, 0.75)) / 2, nx = -dy / l * q, ny = dx / l * q, up = ny < 0 ? 1 : -1; a.push([x + nx * up, y + ny * up]); b.push([x - nx * up, y - ny * up]); }
        g.fillStyle = '#432a18'; g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = b.length - 1; i >= 0; i--) g.lineTo(b[i][0], b[i][1]); g.closePath(); g.fill(); g.beginPath(); g.ellipse(x1, y1, w1 / 2, w1 / 2, 0, 0, TAU); g.fill();
        g.fillStyle = '#7a5232'; g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = b.length - 1; i >= 0; i--) g.lineTo(U.lerp(a[i][0], b[i][0], 0.34), U.lerp(a[i][1], b[i][1], 0.34)); g.closePath(); g.fill(); };
      const branch = (x0, y0, cx, cy, x1, y1, lw) => { for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1; if (walls.some((q) => x > q.L - 14 && x < q.R + 14 && y > q.t - 10 && y < q.b + 16) || U.onIcon(farther, x, y, lw)) return false; } limb(x0, y0, cx, cy, x1, y1, lw, lw * 0.35); return true; };
      // back of the crown: darker, dusky leaves, so the front clumps stand out against depth
      const dusk = pal.map((c, i) => AutumnHouses.mix(c, '#3a1830', 0.34 - i * 0.03)), seg = U.clamp(CR * 0.34, 34, 74);
      h.leaf = []; const leafy = (x, y, rr, p = pal) => { if (!clear(x, y, rr)) return; h.leaf.push([x, y, rr]); AutumnArt.foliage(g, x, y, rr, p, r); };
      const ring = (f, size, p, low) => { const n = Math.ceil((Math.PI * (RX + RY) / 2 * f) / (size * 1.15)), o = []; for (let i = 0; i <= n; i++) o.push(i / n); o.sort(() => r() - 0.5); for (const q of o) { const a = -Math.PI * (q * (1 + low * 2) - low), x = mid + Math.cos(a) * RX * f, y = CY + Math.sin(a) * RY * f + (r() - 0.5) * size * 0.5; leafy(x + (r() - 0.5) * size * 0.5, y, size * (0.82 + r() * 0.36), p); } };
      for (const f of [0.34, 0.6]) ring(f, seg * 1.16, dusk, 0.02); ring(0.84, seg * 1.12, dusk, 0.05);
      // trunk: swells into roots at the floor, ridged bark, sun on its right side. Wide decks stand on two or three of them
      const tb = mid + lean, deep = gy - y1; h.tb = tb; h.trunk = deep > 130 ? { tb, mid, top: top - 10, ytop: y1 + 24 } : null; h.tbs = [[tb, tw]];
      const trunk = (tb, mid, tw, crown) => { const root = Math.min(tw * 1.12, tw * 0.5 + Math.max(0, deep) * 0.4), tg = g.createLinearGradient(tb - tw * 0.6, 0, tb + tw * 0.6, 0); tg.addColorStop(0, '#2e1c12'); tg.addColorStop(0.42, '#5e3d25'); tg.addColorStop(0.78, '#83583a'); tg.addColorStop(1, '#5a3a24'); g.fillStyle = tg;
        g.beginPath(); const ct = crown < y0 ? 0.13 : 0.36; g.moveTo(mid - tw * ct, crown); g.bezierCurveTo(mid - tw * 0.48, U.lerp(top, gy, 0.5), tb - tw * 0.46, gy - 70, tb - root, gy + 3); const R0 = [-0.62, -0.42, -0.1, 0.14, 0.46, 0.64]; for (let i = 0; i < 6; i += 2) { g.quadraticCurveTo(tb + root * (R0[i] - 0.12), gy - 10, tb + root * R0[i], gy - tw * 0.1); g.quadraticCurveTo(tb + root * R0[i + 1], gy - 6, tb + root * (R0[i + 1] + 0.1), gy + 3); } g.lineTo(tb + root, gy + 3); g.bezierCurveTo(tb + tw * 0.46, gy - 70, mid + tw * 0.48, U.lerp(top, gy, 0.5), mid + tw * ct, crown); g.closePath(); g.fill(); if (deep > 40) { const sh = g.createLinearGradient(0, y1 + 10, 0, y1 + 70); sh.addColorStop(0, 'rgba(20,6,14,.5)'); sh.addColorStop(1, 'rgba(20,6,14,0)'); g.fillStyle = sh; g.save(); g.clip(); g.fillRect(mid - tw, y1 + 10, tw * 2, Math.min(60, deep - 10)); g.restore(); }
        const n = Math.round(U.clamp(tw / 13, 4, 11)); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n - 0.5, fx = f * tw * 0.8, len = 0.35 + r() * 0.4, a = r() * (1 - len), at = (q) => { const u = 1 - q, y3 = Math.max(top, crown); return [u * u * u * gy + 3 * u * u * q * U.lerp(gy, y3, 0.3) + 3 * u * q * q * U.lerp(gy, y3, 0.66) + q * q * q * y3, u * u * u * (tb + f * root * 1.7) + 3 * u * u * q * (tb + fx) + 3 * u * q * q * (mid + fx) + q * q * q * (mid + fx * 0.8)]; }; for (const [c, d, lw] of [['rgba(20,8,6,.42)', 0, 2.4], ['rgba(255,206,146,.13)', 2.6, 1.6]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 10; k++) { const [y, x] = at(a + len * k / 10); k ? g.lineTo(x + d, y) : g.moveTo(x + d, y); } g.stroke(); } } g.lineCap = 'butt'; }; // the deck shades it
      const more = w > 1150 ? [-0.36, 0.36] : w > 640 ? [r() < 0.5 ? -0.33 : 0.33] : [];
      if (deep > 60) for (const f of more) h.tbs.push([mid + f * w + lean * 0.5, tw * 0.62]);
      const loose = (x, y, q) => { if (!clear(x, y, 7)) return; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.drawImage(leafSpr[(r() * 6) | 0], -q / 2, -q / 2, q, q); g.restore(); };
      const clump = (x, y, rr) => { for (let q = 0; q < 4; q++) leafy(x + (r() - 0.5) * rr * 1.2, y + (r() - 0.5) * rr * 0.8, rr * (0.55 + r() * 0.35), q ? pal : dusk); for (let q = 0; q < 6; q++) loose(x + (r() - 0.5) * rr * 2.2, y + (r() - 0.5) * rr * 1.4, 12); };
      // main limbs reach out behind the roof and carry the crown (one that would cross another tree's rooms or icons is left out)
      for (const sd of [-1, 1]) { branch(mid + sd * tw * 0.1, top + 30, mid + sd * RX * 0.3, top - CR * 0.2, mid + sd * RX * 0.62, CY - RY * 0.62, tw * 0.3); branch(mid + sd * tw * 0.2, y0 + 20, mid + sd * RX * 0.5, y0 + 4, mid + sd * (RX + 8), y0 - CR * 0.24, tw * 0.24); }
      if (deep > 200) for (const sd of [-1, 1]) { if (r() < 0.25) continue; const by = U.lerp(y1 + 60, gy - 90, 0.3 + r() * 0.4), bx = U.lerp(mid, tb, (by - top) / (gy - top)) + sd * tw * 0.3, ex = bx + sd * (tw * 0.4 + 56 + r() * 60), ey = by - 44 - r() * 30; if (branch(bx, by, bx + sd * tw * 0.5, by - 4, ex, ey, tw * 0.17)) clump(ex, ey - 6, 32 + tw * 0.12); }
      // forked limbs under the deck, each growing out of the nearest trunk
      const dx0 = x0 - 30, dx1 = x1 + 30; if (deep > 24) { const T = h.tbs.map(([, q], i) => [i ? mid + more[i - 1] * w : mid, q]).sort((a, b) => a[0] - b[0]); T.forEach(([tx, q], i) => { for (const sd of [-1, 1]) { const nb = T[i + sd], end = nb ? U.lerp(tx + sd * q * 0.4, nb[0] - sd * nb[1] * 0.4, 0.46) : sd < 0 ? dx0 + 20 : dx1 - 20, sx = tx + sd * q * 0.3, span = Math.abs(end - sx); if (span < 14) continue; const drop = Math.min(deep * 0.62, 34 + span * 0.42, 150); for (const f of span > 190 ? [1, 0.52] : [1]) { const e = U.lerp(sx, end, f), d = drop * (0.55 + f * 0.45); limb(sx - sd * q * 0.1, y1 + d, U.lerp(sx, e, 0.4), y1 + d * 0.42, e, y1 + 13, U.clamp(q * 0.26, 11, 30), 8); } } }); }
      if (deep > 60) for (const f of more) { const x = mid + f * w; trunk(x + lean * 0.5, x, tw * 0.62, clear(x, top - 6, 30) ? CY - RY * 0.72 : y0 + 8); }
      trunk(tb, mid, tw, crown);
      h.dens = []; if (h.den) { const box = h.den === 1 && deep > 170, at = (y) => trunkX({ tb, gy, trunk: { tb, mid, top: top - 10 } }, y), hole = (y, who) => { const q = U.clamp(tw * 0.13, who === 'owl' ? 7 : 11, 15), x = at(y) + tw * 0.04; g.fillStyle = '#4a2f1c'; U.ellipse(g, x - 0.8, y + 1, q * 1.5, q * 1.86); g.fill(); g.fillStyle = '#8a6040'; U.ellipse(g, x, y, q * 1.4, q * 1.76); g.fill(); g.fillStyle = '#1a0e06'; U.ellipse(g, x - 0.6, y + 0.6, q, q * 1.38); g.fill(); h.dens.push({ x: x - 0.6, y: y + 0.6, q, who, p: 0, ph: r() }); };
        if (h.den === 2) hole(U.lerp(y1, gy, 0.45), 'squirrel'); else if (h.den === 3) hole(U.lerp(y1, gy, 0.45), 'owl');
        else { const y = U.lerp(y1, gy, box ? 0.6 : 0.5), z = U.clamp(tw / 66, 0.86, 1.35), x = at(y); if (deep > 290) hole(U.lerp(y1, gy, 0.3), 'owl'); const n = AutumnHouses.nest(g, x, y, z, h.seed); h.dens.push({ x: n[0], y: n[1], q: n[2], round: true, who: 'squirrel', p: 0, ph: r() }); } }
      // front of the crown: smaller, lighter clumps along the dome and down both sides of the house
      ring(1, seg, pal, 0.1); ring(0.74, seg * 0.86, pal, -0.02);
      for (let i = 0; i < 26 + RX * 0.05; i++) { const a = -Math.PI * r(), d = 0.7 + r() * 0.5; loose(mid + Math.cos(a) * RX * d, CY + Math.sin(a) * RY * d, 13); }
      for (const sd of [-1, 1]) { const ex = sd < 0 ? x0 : x1, n = 1 + Math.round(HH / 105); for (let q = 0; q < n; q++) { const f = (q + 0.5) / n; clump(ex + sd * (4 + (1 - f) * CR * 0.42 + r() * 14), U.lerp(y0 + 6, y1 - 34, f), seg * (1.12 - f * 0.42)); } }
      AutumnHouses.paint(g, h, live);
      // rope ladder down from the deck
      if (gy - y1 > 60) { const lx = (r() < 0.5 ? dx0 + 14 : dx1 - 26); g.strokeStyle = '#a88a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, y1 + 12); g.quadraticCurveTo(lx + 3, (y1 + gy) / 2, lx, gy - 4); g.moveTo(lx + 14, y1 + 12); g.quadraticCurveTo(lx + 17, (y1 + gy) / 2, lx + 14, gy - 4); g.stroke(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; for (let y = y1 + 24; y < gy - 6; y += 16) { const sag = Math.sin((y - y1) / (gy - y1) * Math.PI) * 3; g.beginPath(); g.moveTo(lx + sag, y); g.lineTo(lx + 14 + sag, y); g.stroke(); } h.ladder = lx + 7; }
      h.deck = [dx0, dx1, y1];
    });
    for (const o of old) if (o.cv && !kept.has(o)) o.cv.width = 0; // free the trees that were replaced
    // how high each trunk can be climbed in plain sight: houses later in the list are nearer and paint over earlier ones
    houses.forEach((h, i) => {
      h.climb = 0; if (!h.trunk) return;
      const nearer = houses.slice(i + 1), covered = (x, y) => nearer.some((n) => (x > n.x0 - 34 && x < n.x1 + 34 && y > n.y0 - n.roofH && y < n.y1 + 20) || n.leaf.some(([lx, ly, lr]) => (x - lx) ** 2 + (y - ly) ** 2 < (lr + 4) ** 2));
      let top = h.gy; while (top - 6 >= h.trunk.ytop && !covered(trunkX(h, top - 6), top - 6) && !covered(trunkX(h, top - 26), top - 26)) top -= 6;
      if (h.tb > 10 && h.tb < E.w - 10 && h.gy - top >= 60) h.climb = top;
    });
    // rope bridges between neighbouring decks
    bridges = []; const sorted = houses.slice().sort((a, b) => a.mid - b.mid);
    for (let i = 0; i + 1 < sorted.length; i++) {
      const a = sorted[i], b = sorted[i + 1]; if (b.deck[0] - a.deck[1] < 30 || b.deck[0] - a.deck[1] > 700) continue;
      const ax = a.deck[1], ay = a.gy - (a.gy - a.deck[2]) * a.k, bx = b.deck[0], by = b.gy - (b.gy - b.deck[2]) * b.k, sag = 30 + (bx - ax) * 0.08, pts = []; if (Math.abs(by - ay) > (bx - ax) * 0.35) continue;
      for (let s = 0; s <= 30; s++) { const f = s / 30; pts.push([U.lerp(ax, bx, f), U.lerp(ay, by, f) + Math.sin(f * Math.PI) * sag]); }
      if (pts.some(([x, y]) => U.onIcon(E.icons, x, y, 6))) continue;
      g.strokeStyle = '#a88a5a'; g.lineWidth = 2; U.poly(g, pts.map(([x, y]) => [x, y - 22]), false); g.stroke();
      g.lineWidth = 1; for (let s = 0; s < pts.length; s += 2) { g.beginPath(); g.moveTo(pts[s][0], pts[s][1]); g.lineTo(pts[s][0], pts[s][1] - 22); g.stroke(); }
      for (let s = 0; s < pts.length - 1; s++) { const [x, y] = pts[s], [x2, y2] = pts[s + 1], a2 = Math.atan2(y2 - y, x2 - x); g.save(); g.translate((x + x2) / 2, (y + y2) / 2); g.rotate(a2); g.fillStyle = s % 2 ? '#8a5e34' : '#7a5030'; g.fillRect(-Math.hypot(x2 - x, y2 - y) / 2, -2, Math.hypot(x2 - x, y2 - y) - 1, 6); g.restore(); }
      g.strokeStyle = '#a88a5a'; g.lineWidth = 2; U.poly(g, pts, false); g.stroke();
      bridges.push(pts);
    }
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ life
  function mkLeaf(x, y, burst) { return { x, y, vx: burst ? U.rand(-120, 120) : U.rand(-10, 10), vy: burst ? U.rand(-80, 20) : U.rand(20, 45), rot: Math.random() * TAU, vr: U.rand(-3, 3), ph: Math.random() * TAU, s: U.rand(0.6, 1.1), c: (Math.random() * 6) | 0, land: 0 }; }
  function init() {
    makeBg(); const W = E.w, H = E.h;
    leaves = Array.from({ length: Math.round(W * H / 30000) + 20 }, () => mkLeaf(Math.random() * W, Math.random() * H, false));
    squirrels = [0, 1].map((i) => ({ x: Math.random() * W, y: groundY(), state: 'run', tx: Math.random() * W, dir: 1, ph: 0, wait: 0, house: null, c: i ? '#8a4a22' : '#a0582a' }));
    hog = { x: W * 0.3, dir: 1, ph: 0, wait: 0 };
  }
  init();

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time, gy = groundY(); quipCool -= dt;
    const gust = m.power > 0.3 ? Math.min(1, Math.hypot(m.vx, m.vy) / 600) : 0;
    updStorm(dt); const dark = storm ? storm.dark : 0, wind = dark * (160 + Math.sin(t * 0.7) * 60);
    // leaves: flutter down, drift with breeze, swirl round the cursor, rest on the ground a while
    for (const l of leaves) {
      if (l.land > 0) { l.land -= dt; if (l.land <= 0) Object.assign(l, mkLeaf(Math.random() * W, -20, false)); continue; }
      const d = m.power > 0.3 ? U.dist(l.x, l.y, m.x, m.y) : 1e9;
      if (d < 140) { const a = Math.atan2(l.y - m.y, l.x - m.x) + 1.4; l.vx += Math.cos(a) * 500 * dt * (1 + gust * 2); l.vy += Math.sin(a) * 500 * dt * (1 + gust * 2) - 80 * dt; }
      l.vx += (Math.sin(t * 0.3) * 18 + 8 + wind - l.vx) * dt * 0.8; l.vy += (36 - l.vy) * dt * 0.8;
      l.x += (l.vx + Math.sin(t * 2 + l.ph) * 26) * dt; l.y += l.vy * dt; l.rot += (l.vr + Math.sin(t * 3 + l.ph)) * dt;
      if (l.y > gy + 6) { l.y = gy + 4 + Math.random() * 8; l.land = U.rand(4, 10); } if (l.x > W + 30) l.x = -30; if (l.x < -30) l.x = W + 30;
    }
    if (houses.length && Math.random() < dt * 2) { const h = U.pick(houses); leaves.length < 220 && leaves.push(mkLeaf(h.mid + U.rand(-h.w * 0.6, h.w * 0.6), h.gy - (h.gy - (h.y0 - h.roofH)) * h.k, false)); }
    if (leaves.length > 220) leaves.splice(0, leaves.length - 220);
    // chimney smoke
    for (const h of houses) if (h.chims.length && h.k > 0.98 && Math.random() < dt * 4) { const ch = U.pick(h.chims); smoke.push({ x: ch[0], y: h.gy - (h.gy - ch[1]) * h.k, t: 0, s: U.rand(4, 7), h }); }
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.y -= 22 * dt; s.x += (10 + Math.sin(s.t * 2) * 6) * dt; if (s.t > 4) smoke.splice(i, 1); }
    // squirrels: dash along the floor, climb a ladder/trunk, sit on the deck, come back down
    // lodgers: a squirrel looks out of its door for a while, nibbles, and ducks when the cursor or a storm comes near
    for (const h of houses) for (const d of h.dens || []) if (d.who === 'squirrel') { const c = (E.time * 0.07 + d.ph) % 1, m = E.mouse, near = m.power > 0.05 && Math.hypot(m.x - d.x, m.y - d.y) < 90; d.p += ((c > 0.12 && c < 0.8 && !near && !storm ? 1 : 0) - d.p) * Math.min(1, dt * (near ? 12 : 4)); }
    for (const s of squirrels) {
      s.ph += dt * 14;
      if (s.house && (s.up || s.state === 'up' || s.state === 'down') && (!houses.includes(s.house) || !s.house.climb || s.house.k < 0.9)) { s.y = gy; s.up = false; s.state = 'sit'; s.wait = 0.5; s.house = null; }
      // arrive exactly: a step past the target made long frames (15 fps) flip back and forth forever
      if (s.state === 'run') { const d = s.tx - s.x, step = 180 * dt; s.dir = Math.sign(d) || s.dir; s.y = gy; if (Math.abs(d) > step) s.x += s.dir * step; else { s.x = s.tx; if (s.house && s.house.k > 0.9 && s.house.climb && Math.abs(s.x - s.house.tb) < 8) { s.state = 'up'; } else { s.state = 'sit'; s.wait = U.rand(1, 3); } } }
      else if (s.state === 'up') { const h = s.house, top = h.gy - (h.gy - h.climb) * h.k; s.y -= 110 * dt; if (s.y <= top) { s.y = top; s.state = 'sit'; s.wait = U.rand(3, 7); s.up = true; if (quipCool < 0 && Math.random() < 0.4) { E.say(s.x, s.y - 14, Quip('autumn.squirrel'), 2, s); quipCool = 7; } } }
      else if (s.state === 'down') { s.y += 140 * dt; if (s.y >= gy) { s.y = gy; s.up = false; s.state = 'sit'; s.wait = 0.5; } }
      else { s.wait -= dt; if (s.wait < 0) { if (s.up) s.state = 'down'; else { const acorn = acorns.find((a) => a.land); const trees = houses.filter((h) => h.climb && h.k > 0.9 && h !== s.house); s.house = trees.length && Math.random() < 0.8 ? U.pick(trees) : null; s.tx = acorn ? acorn.x : s.house ? s.house.tb : U.rand(20, W - 20); if (acorn) s.house = null; s.state = 'run'; } } }
      if (s.house && (s.up || s.state === 'up' || s.state === 'down')) s.x = trunkX(s.house, s.house.gy - (s.house.gy - s.y) / s.house.k);
      for (let i = acorns.length - 1; i >= 0; i--) if (acorns[i].land && Math.abs(acorns[i].x - s.x) < 10 && Math.abs(s.y - gy) < 2) { acorns.splice(i, 1); if (quipCool < 0) { E.say(s.x, s.y - 14, Quip('autumn.acorn'), 1.5, s); quipCool = 4; } }
    }
    for (const a of acorns) { if (a.land) continue; a.vy += 700 * dt; a.y += a.vy * dt; a.x += a.vx * dt; if (a.y > gy - 2) { a.y = gy - 2; a.land = true; } }
    // hedgehog snuffles along the floor
    hog.ph += dt; if (hog.wait > 0) hog.wait -= dt; else { hog.x += hog.dir * 16 * dt; if (Math.random() < dt * 0.15) hog.wait = U.rand(1, 4); if (hog.x > W - 30 || hog.x < 30) hog.dir *= -1; }
    // more kids: ladder climber, deck waver, tire swing, leaf-pile jumper (re-cast whenever the treehouses change)
    if (kidsV !== terrain.version && houses.length && houses.every((h) => h.k > 0.9)) {
      kidsV = terrain.version; kids = []; const hs = houses.slice();
      const lad = hs.find((h) => h.ladder); if (lad) kids.push({ kind: 'ladder', h: lad, u: 0, dir: 1, ph: 0, wait: U.rand(1, 4), shirt: '#e8572a', hat: '#2f6db0' });
      const dk = hs[hs.length > 1 ? 1 : 0]; kids.push({ kind: 'deck', h: dk, side: dk.seed % 2 ? 1 : -1, ph: 0, shirt: '#5a8a3a', hat: '#f6c445', jump: 0 });
      const tall = hs.slice().sort((a, b) => (b.gy - b.y1) - (a.gy - a.y1))[0]; if (tall && tall.gy - tall.y1 > 220) kids.push({ kind: 'swing', h: tall, ph: Math.random() * 6, shirt: '#b0428a', hat: null, sd: tall.seed % 2 ? 1 : -1 });
      kids.push({ kind: 'pile', x: U.rand(W * 0.12, W * 0.88), ph: 0, z: 0, vz: 0, wait: 1, shirt: '#3a7ac0', hat: '#c9342c' });
    }
    for (const kd of kids) {
      if (kd.kind === 'ladder') { if (kd.wait > 0) { kd.wait -= dt; continue; } kd.u += kd.dir * dt * 0.22; kd.ph += dt * 8; if (kd.u >= 1 || kd.u <= 0) { kd.u = U.clamp(kd.u, 0, 1); kd.dir *= -1; kd.wait = kd.u >= 1 ? U.rand(3, 6) : U.rand(4, 9); if (kd.u >= 1 && quipCool < 0) { const y = kd.h.gy - (kd.h.gy - kd.h.y1) * kd.h.k; E.say(kd.h.ladder, y - 40, Quip('autumn.climb'), 2.2); quipCool = 8; } } }
      else if (kd.kind === 'deck') { kd.ph += dt; if (kd.jump > 0) kd.jump -= dt; else if (Math.random() < dt * 0.15) { kd.jump = 0.5; if (quipCool < 0 && Math.random() < 0.4) { const d = kd.h.deck, y = kd.h.gy - (kd.h.gy - d[2]) * kd.h.k; E.say(kd.side > 0 ? d[1] - 12 : d[0] + 12, y - 40, Quip('autumn.fort'), 2); quipCool = 8; } } }
      else if (kd.kind === 'swing') { kd.ph += dt * 1.6; if (quipCool < 0 && Math.random() < dt * 0.02) { E.say(kd.h.tb + kd.sd * (kd.h.tw * 0.5 + 70), kd.h.gy - 150, Quip('autumn.swing'), 2); quipCool = 8; } }
      else if (kd.kind === 'pile') { if (kd.wait > 0) { kd.wait -= dt; } else if (kd.z <= 0 && kd.vz <= 0) { kd.vz = 230; } if (kd.z > 0 || kd.vz > 0) { kd.vz -= 600 * dt; kd.z = Math.max(0, kd.z + kd.vz * dt); if (kd.z <= 0) { kd.vz = 0; kd.wait = U.rand(1.5, 4); for (let i = 0; i < 14; i++) leaves.push(mkLeaf(kd.x + U.rand(-20, 20), gy - 8, true)); if (quipCool < 0 && Math.random() < 0.3) { E.say(kd.x, gy - 70, Quip('autumn.leaves'), 1.8); quipCool = 7; } } } kd.ph += dt * 10; }
    }
    // kid crossing a bridge
    if (!kid && !storm && bridges.length && Math.random() < dt * 0.05) { kid = { b: U.pick(bridges), u: 0, dir: Math.random() < 0.5 ? 1 : -1 }; if (kid.dir < 0) kid.u = 1; }
    if (kid) { kid.u += kid.dir * dt * 60 / Math.max(80, Math.abs(kid.b[30][0] - kid.b[0][0])); if (kid.u > 1 || kid.u < 0 || !bridges.includes(kid.b)) kid = null; else if (quipCool < 0 && Math.random() < dt * 0.3) { const p = kid.b[Math.round(kid.u * 30)]; E.say(p[0], p[1] - 30, Quip('autumn.bridge'), 2); quipCool = 8; } }
    // geese flying south
    geeseT -= dt; if (!geese && geeseT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; geese = { x: dir > 0 ? -200 : W + 200, y: U.rand(H * 0.08, H * 0.3), dir, n: 5 + ((Math.random() * 4) | 0) }; if (quipCool < 0) { E.say(W / 2, geese.y + 30, Quip('autumn.geese'), 2.6); quipCool = 6; } }
    if (geese) { geese.x += geese.dir * 90 * dt; if (geese.x < -400 || geese.x > W + 400) { geese = null; geeseT = U.rand(40, 80); } }
    // hot air balloon
    balloonT -= dt; if (!balloon && balloonT < 0) balloon = { x: -80, y: U.rand(H * 0.12, H * 0.35), c: U.pick([['#e8572a', '#f6c445'], ['#c9342c', '#f2e6d0'], ['#3a7ac0', '#f6c445']]) };
    if (balloon) { balloon.x += 18 * dt; if (balloon.x > W + 100) { balloon = null; balloonT = U.rand(50, 90); } }
  }

  // ------------------------------------------------------------ big event: storm night
  // A ~45 s storm: the sky fades to a dark blue night, clouds roll over, rain lashes in on the wind (the leaves go
  // with it), lightning forks down BEHIND the trees with a flash, and the treehouse windows glow through the dark.
  function updStorm(dt) {
    stormT -= dt;
    if (!storm && stormT < 0) {
      storm = { t: 0, dur: U.rand(40, 50), dark: 0, bolt: null, boltT: 4, flash: 0, clouds: Array.from({ length: 7 }, (_, i) => ({ x: (i / 7) * E.w * 1.3 - E.w * 0.15, y: U.rand(0, E.h * 0.18), r: U.rand(90, 170), s: U.rand(14, 26) })) };
      if (rain.length === 0) for (let i = 0; i < 160; i++) rain.push({ x: Math.random() * E.w, y: Math.random() * E.h, v: U.rand(700, 1000), l: U.rand(10, 20) });
      if (quipCool < 0) { E.say(E.w / 2, E.h * 0.2, Quip('autumn.storm'), 3); quipCool = 8; }
    }
    const s = storm; if (!s) return; s.t += dt;
    s.dark = Math.min(1, s.t / 6, Math.max(0, (s.dur - s.t) / 7));
    if (s.t > s.dur) { if (s.deck) { s.deck.width = s.deck.height = 0; } storm = null; stormT = U.rand(120, 200); rain.length = 0; return; } // rain array dropped between storms
    for (const c of s.clouds) { c.x += c.s * dt; if (c.x - c.r > E.w) c.x = -c.r * 1.5; }
    const W = E.w, H = E.h, gy = groundY(), lean = 0.32;
    for (const d of rain) { d.y += d.v * dt; d.x += d.v * lean * dt; if (d.y > gy || d.x > W + 20) { d.y = U.rand(-60, 0); d.x = Math.random() * (W + H * lean) - H * lean; } }
    s.flash = Math.max(0, s.flash - dt * 3);
    if (s.bolt) { s.bolt.t += dt; if (s.bolt.t > 0.45) s.bolt = null; }
    s.boltT -= dt;
    if (s.boltT < 0 && s.dark > 0.7) {
      s.boltT = U.rand(3, 7); s.flash = 1;
      // a forked bolt from the cloud base down towards the horizon line behind the trees
      const x0 = U.rand(W * 0.1, W * 0.9), pts = [[x0, U.rand(H * 0.05, H * 0.12)]], end = gy - U.rand(60, 160); let x = x0, y = pts[0][1];
      while (y < end) { y += U.rand(18, 40); x += U.rand(-26, 26); pts.push([x, Math.min(y, end)]); }
      const fork = pts.slice(0, 1 + ((pts.length * 0.4) | 0)).map((q) => q.slice()), fp = fork[fork.length - 1]; let fx = fp[0], fy = fp[1];
      for (let i = 0; i < 5; i++) { fy += U.rand(16, 30); fx += U.rand(10, 34) * (x0 > W / 2 ? -1 : 1); fork.push([fx, fy]); }
      s.bolt = { pts, fork: fork.slice(fork.length - 6), t: 0 };
      if (quipCool < 0 && Math.random() < 0.35) { E.say(x0, H * 0.18, Quip('autumn.thunder'), 2.6); quipCool = 9; }
    }
  }
  function drawStormSky(g, t) {
    const s = storm, W = E.w, H = E.h, gy = groundY();
    // night sky over the afternoon backdrop (the trees and houses are drawn on top, then dimmed separately)
    const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, `rgba(14,18,40,${0.88 * s.dark})`); sky.addColorStop(0.55, `rgba(24,29,52,${0.76 * s.dark})`); sky.addColorStop(1, `rgba(30,34,58,${0.5 * s.dark})`); g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    // the village, farms and castle below light their windows (painted before the treehouses, so those cover them)
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffcf70'; for (const [x, y, rr] of lights) { U.glow(g, x, y, rr * 1.15, 'rgba(255,176,70,A)', 0.5 * s.dark); g.globalAlpha = 0.7 * s.dark; g.fillRect(x - rr * 0.18, y - rr * 0.2, rr * 0.36, rr * 0.42); g.globalAlpha = 1; } g.restore();
    if (s.flash > 0) { g.fillStyle = `rgba(200,210,255,${0.35 * s.flash * s.dark})`; g.fillRect(0, 0, W, gy); }
    if (s.bolt) { const a = s.bolt.t < 0.08 ? 1 : 1 - (s.bolt.t - 0.08) / 0.37, flick = Math.sin(s.bolt.t * 70) > -0.3 ? 1 : 0.4;
      g.save(); g.globalAlpha = Math.max(0, a) * flick * s.dark; g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [path, w] of [[s.bolt.pts, 1], [s.bolt.fork, 0.55]]) { g.strokeStyle = 'rgba(170,190,255,.45)'; g.lineWidth = 9 * w; g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.strokeStyle = '#f4f6ff'; g.lineWidth = 2.4 * w; g.stroke(); }
      g.restore(); }
    // a heavy storm-cloud deck rolling along the top (one cached sprite per storm, freed afterwards)
    if (!s.deck) s.deck = stormDeck(W, H);
    const dk = s.deck, off = (s.t * 14) % (dk.width / dk.k - W);
    g.save(); g.globalAlpha = Math.min(1, s.dark * 1.15); g.drawImage(dk, 0, 0, dk.width, dk.height, -off, 0, dk.width / dk.k, dk.height / dk.k);
    if (s.flash > 0.05 && s.bolt) { g.globalCompositeOperation = 'lighter'; const bx = s.bolt.pts[0][0]; U.glow(g, bx, dk.height / dk.k * 0.5, 260, 'rgba(170,190,255,A)', 0.55 * s.flash); U.glow(g, bx + 160, dk.height / dk.k * 0.4, 160, 'rgba(170,190,255,A)', 0.3 * s.flash); }
    g.restore();
  }
  function stormDeck(W, H) {
    // A storm-cloud underside seen from below: a dark sheet across the very top, and below it a lumpy ceiling of
    // billows, each lit softly from above and dark underneath, hanging down to different depths (never a straight
    // edge). Under the deepest lobes, soft slanted rain shafts. Built once per storm at half size, then scrolled.
    const DW = W + 600, DH = Math.round(H * 0.42), k = 0.5, c = document.createElement('canvas'); c.width = Math.ceil(DW * k); c.height = Math.ceil(DH * k); c.k = k;
    const g = c.getContext('2d'); g.scale(k, k); const r = U.rng(77);
    const body = document.createElement('canvas'); body.width = c.width; body.height = c.height;
    const b = body.getContext('2d'); b.scale(k, k);
    // a shaded billow sprite: highlight up top, deep blue-grey core, darker rim fading out
    const billow = (lit, mid, dark) => { const p = document.createElement('canvas'); p.width = p.height = 128; const q = p.getContext('2d');
      const gr = q.createRadialGradient(58, 34, 4, 64, 64, 63);
      gr.addColorStop(0, lit); gr.addColorStop(0.38, mid); gr.addColorStop(0.62, dark); gr.addColorStop(0.82, dark.replace(/[\d.]+\)$/, '0.6)')); gr.addColorStop(1, dark.replace(/[\d.]+\)$/, '0)')); // soft edge, no rim
      q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return p; };
    const far = billow('rgba(64,74,104,1)', 'rgba(38,45,70,1)', 'rgba(24,29,48,1)'), near = billow('rgba(92,104,140,1)', 'rgba(44,52,80,1)', 'rgba(20,24,42,1)'), edge = billow('rgba(150,165,205,1)', 'rgba(70,82,116,1)', 'rgba(30,36,58,1)');
    // the solid sheet at the top
    const sheet = b.createLinearGradient(0, 0, 0, DH * 0.42); sheet.addColorStop(0, 'rgba(14,17,32,1)'); sheet.addColorStop(0.6, 'rgba(20,24,42,1)'); sheet.addColorStop(1, 'rgba(24,29,48,0)'); b.fillStyle = sheet; b.fillRect(0, 0, DW, DH * 0.42);
    // how far the cloud hangs down at x: a few slow waves + one random phase each, so lobes sag at irregular spots
    const ph = [r() * 6, r() * 6, r() * 6], depth = (x) => DH * (0.36 + 0.13 * Math.sin(x * 0.0021 + ph[0]) + 0.08 * Math.sin(x * 0.0057 + ph[1]) + 0.05 * Math.sin(x * 0.013 + ph[2]));
    const puffs = [];
    for (let x = -120; x < DW + 120; x += 34 + r() * 40) {
      const d = depth(x);
      // fill from the sheet down to this depth with billows of varying size, plus a big hanging lobe at the bottom
      for (let y = DH * 0.12 + r() * 30; y < d - 30; y += 46 + r() * 40) puffs.push({ x: x + (r() - 0.5) * 50, y, R: 60 + r() * 70, s: far });
      puffs.push({ x: x + (r() - 0.5) * 30, y: d - 20 + r() * 14, R: 55 + r() * 85, s: near });
      if (r() < 0.45) puffs.push({ x: x + (r() - 0.5) * 70, y: d + 6 + r() * 20, R: 26 + r() * 30, s: near }); // small dangling knuckle
    }
    puffs.sort((a, q) => a.y - q.y); // lower (nearer) billows overlap the ones above, so each lit top shows against the shadow
    for (const p of puffs) { b.globalAlpha = 0.9; b.drawImage(p.s, p.x - p.R * 1.25, p.y - p.R * 0.8, p.R * 2.5, p.R * 1.6); } // wide, flattened lobes
    // a few rims catching the light from the breaks in the cloud
    for (let i = 0; i < 26; i++) { const p = puffs[(r() * puffs.length) | 0]; if (p.s !== near) continue; const R = p.R * 0.55; b.globalAlpha = 0.28 + r() * 0.2; b.drawImage(edge, p.x - R * 0.9, p.y - p.R * 0.62 - R * 0.5, R * 1.8, R * 1.2); }
    b.globalAlpha = 1;
    // only the very bottom fades out, under the deepest lobes
    b.globalCompositeOperation = 'destination-in'; const fade = b.createLinearGradient(0, 0, 0, DH); fade.addColorStop(0, '#000'); fade.addColorStop(0.82, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = fade; b.fillRect(0, 0, DW, DH); b.globalCompositeOperation = 'source-over';
    // soft rain shafts falling out of the lowest lobes, slanted with the wind, fading in and out (no hard tops)
    g.save(); g.filter = 'blur(10px)';
    for (let i = 0; i < 9; i++) { const x = r() * DW, w = 70 + r() * 140, y0 = depth(x + w / 2) - 30, len = DH - y0, slant = len * 0.32;
      const gr = g.createLinearGradient(0, y0, 0, DH); gr.addColorStop(0, 'rgba(130,145,190,0)'); gr.addColorStop(0.25, 'rgba(130,145,190,.2)'); gr.addColorStop(1, 'rgba(130,145,190,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w, y0); g.lineTo(x + w + slant, DH); g.lineTo(x + slant * 0.8, DH); g.closePath(); g.fill(); }
    g.restore();
    g.save(); g.filter = 'blur(2.5px)'; g.drawImage(body, 0, 0, body.width, body.height, 0, 0, DW, DH); g.restore();
    body.width = body.height = 0;
    return c;
  }
  function drawStormNight(g, t) {
    const s = storm, W = E.w, H = E.h, gy = groundY();
    // dim the whole scene to night (a lightning flash lifts it for a moment)
    g.fillStyle = `rgba(10,14,34,${(0.42 - 0.25 * s.flash) * s.dark})`; g.fillRect(0, 0, W, H);
    // windows and lanterns shine through the dark
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const h of houses) if (h.k >= 0.8) for (const l of h.lanterns) U.glow(g, l.x, h.gy - (h.gy - l.y) * h.k, l.win ? 44 : l.fairy ? 12 : 30, 'rgba(255,170,70,A)', (l.win ? 0.55 : 0.4) * s.dark * (0.9 + 0.1 * Math.sin(t * 7 + l.x)));
    g.restore();
    // rain, slanted with the wind
    g.save(); g.strokeStyle = '#c4cef0'; for (const [k, a, lw] of [[0, 0.35, 1], [1, 0.75, 1.5]]) { g.globalAlpha = a * s.dark; g.lineWidth = lw; g.beginPath(); for (let i = k; i < rain.length; i += 2) { const d = rain[i], L = d.l * (k ? 1.6 : 0.9); g.moveTo(d.x, d.y); g.lineTo(d.x - L * 0.32, d.y - L); } g.stroke(); }
    // splashes on the leaf litter
    g.fillStyle = '#c8d2f0'; for (let i = 0; i < 26; i++) { const x = (i * 97.3 + t * 40) % W, ph = (t * 3 + i * 0.37) % 1; g.globalAlpha = 0.5 * s.dark * (1 - ph); U.ellipse(g, x, gy + 4, 2 + ph * 5, 1 + ph); g.fill(); }
    g.restore();
  }

  // centre line of the drawn trunk (same bezier as the trunk shape): x at world height y
  function trunkX(h, y) { const T = h.trunk, y0 = h.gy, y3 = T.top, y2 = U.lerp(T.top, h.gy, 0.5), y1 = h.gy - 60; let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, u = 1 - m, yy = u * u * u * y0 + 3 * u * u * m * y1 + 3 * u * m * m * y2 + m * m * m * y3; if (yy > y) lo = m; else hi = m; }
    const t = (lo + hi) / 2, u = 1 - t; return u * u * u * T.tb + 3 * u * u * t * T.tb + 3 * u * t * t * T.mid + t * t * t * T.mid; }
  const onTree = (s) => (s.house && houses.includes(s.house) && (s.state === 'up' || s.state === 'down' || s.up) ? s.house : null);
  // front view of a squirrel at its door (baked at 3x): tail behind, tufted ears, cream cheeks, paws on an acorn or on the sill
  const lodgerSpr = ['#a4532a', '#8a4a22'].flatMap((c) => [0, 1].map((nut) => U.sprite(96, (g) => {
    g.scale(3, 3); const dk = '#6a3216', lt = '#c4713c', cream = '#f0d8b0', E1 = (col, x, y, a, b, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
    E1(dk, 7.4, 0, 4.6, 9, 0.25); E1(lt, 8, -1.4, 2.6, 6.4, 0.25); E1(c, 0, 10, 7, 8); E1(cream, 0, 11, 4.4, 7);
    for (const sd of [-1, 1]) { g.fillStyle = dk; g.beginPath(); g.moveTo(sd * 2.4, -5); g.quadraticCurveTo(sd * 4.6, -9, sd * 6, -13); g.quadraticCurveTo(sd * 7.6, -8, sd * 6.6, -3); g.fill(); E1('#d99a70', sd * 5, -6.4, 1, 2.2, sd * 0.3); }
    E1(c, 0, -1, 7.6, 6.8); E1(lt, 1.2, -3.8, 4.6, 2.8); for (const sd of [-1, 1]) { E1(cream, sd * 2.7, 2, 3.2, 2.6); E1('#23140c', sd * 3.5, -1.3, 1.15, 1.45); E1('#fff', sd * 3.5 + 0.4, -1.8, 0.4, 0.4); } E1('#4a2415', 0, 0.9, 1.2, 0.85);
    if (nut) { E1('#c08a42', 0, 7.2, 2.4, 3); E1('#6e4722', 0, 5.4, 2.9, 1.5); for (const sd of [-1, 1]) E1(lt, sd * 2.7, 7.2, 1.7, 1.3, sd * -0.5); } else for (const sd of [-1, 1]) E1(lt, sd * 4, 8.6, 1.9, 1.4);
  })));
  function drawLodger(g, d, t) {
    if (d.p < 0.03) return; const z = d.q / 11, nut = Math.sin(t * 0.5 + d.ph * 20) > 0, nib = nut ? Math.abs(Math.sin(t * 9)) * 0.7 : 0, look = Math.sin(t * 0.9 + d.ph * 9) * 1.2;
    g.save(); g.beginPath(); g.ellipse(d.x, d.y, d.q, d.round ? d.q : d.q * 1.38, 0, 0, TAU); g.clip(); g.drawImage(lodgerSpr[(d.ph > 0.5 ? 2 : 0) + (nut ? 1 : 0)], d.x + look * z - 16 * z, d.y + (2 + (1 - d.p) * 24 + nib) * z - 16 * z, 32 * z, 32 * z); g.restore();
  }
  function drawSquirrel(g, s) {
    const climb = s.state === 'up' || s.state === 'down' || (s.state === 'sit' && s.up); g.save(); g.translate(s.x, s.y); if (climb) { g.rotate(s.state === 'down' ? Math.PI / 2 : -Math.PI / 2); } g.scale(climb ? 1 : s.dir, 1);
    const hop = s.state !== 'sit' ? Math.abs(Math.sin(s.ph)) * 4 : 0, tw = s.state === 'sit' ? Math.sin(E.time * 6) * 0.2 : 0;
    g.fillStyle = s.c; g.save(); g.translate(-8, -8 - hop); g.rotate(-0.4 + tw); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-14, -2, -16, -22, -4, -26); g.bezierCurveTo(4, -28, 2, -16, -4, -12); g.quadraticCurveTo(0, -4, 4, 2); g.fill(); g.restore();
    U.ellipse(g, 0, -6 - hop, 9, 6); g.fill(); U.circle(g, 8, -11 - hop, 5); g.fill(); g.beginPath(); g.moveTo(6, -15 - hop); g.lineTo(7, -20 - hop); g.lineTo(9, -15 - hop); g.fill();
    g.fillStyle = '#f2d8b0'; U.ellipse(g, 3, -4 - hop, 4, 3); g.fill(); g.fillStyle = '#111'; U.circle(g, 10, -12 - hop, 1.1); g.fill(); g.restore();
  }
  // windmill sails turning and the rower crossing the lake, left to right, fading out before the near shore
  const MILL_SPEED = [0.55, 0.3, 0.85];   // each mill catches its own wind, and gusts come and go out of step
  function drawBackdropLife(g, t, W) {
    const wind = storm ? 2.2 : 1;
    anim.mills.forEach((m, i) => { const c = sails[i], d = c.width; g.save(); g.translate(m.x, m.y); g.rotate(0.35 + i * 1.3 + (t * MILL_SPEED[i % 3] + Math.sin(t * (0.09 + i * 0.05) + i * 2.3) * 1.6) * wind); g.drawImage(c, -d / 2, -d / 2, d, d); g.restore(); });
    const r = anim.rower, span = r.x1 - r.x0, f = (t * 9 * r.u) % span, x = r.x0 + f, a = U.clamp((r.x1 - x) / (span * 0.1), 0, 1);
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; AutumnArt.rower(g, x, r.y + Math.sin(t * 1.3) * 0.7 * r.u, r.u, (t / 2.6) % 1); g.restore();
  }
  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, gy = groundY();
    g.drawImage(bg, 0, 0, W, H);
    drawBackdropLife(g, t, W);
    const kidsOut = !storm || storm.dark < 0.35;
    if (storm) drawStormSky(g, t);
    // balloon + geese far in the sky
    if (balloon) { const b = balloon, y = b.y + Math.sin(t * 0.6) * 6; g.save(); g.translate(b.x, y); for (let i = 0; i < 6; i++) { g.fillStyle = b.c[i % 2]; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-36 + i * 12, 10, -34 + i * 12, -40, (-30 + i * 12) * 0.6, -42); g.lineTo((-30 + (i + 1) * 12) * 0.6, -42); g.bezierCurveTo(-34 + (i + 1) * 12, -40, -36 + (i + 1) * 12, 10, 0, 30); g.fill(); } g.fillStyle = 'rgba(255,255,255,.18)'; U.ellipse(g, -10, -18, 8, 18); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, 28); g.lineTo(-6, 44); g.moveTo(8, 28); g.lineTo(6, 44); g.stroke(); g.fillStyle = '#7a5030'; g.fillRect(-7, 44, 14, 10); g.fillStyle = '#f2d8b0'; U.circle(g, 0, 42, 3); g.fill(); g.restore(); }
    if (geese) for (let i = 0; i < geese.n; i++) { const row = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, x = geese.x - geese.dir * row * 26, y = geese.y + (i ? sd * row * 14 : 0), fl = Math.sin(t * 8 + i) * 5; g.strokeStyle = '#3a3030'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, y - fl); g.quadraticCurveTo(x - 4, y - 3, x, y); g.quadraticCurveTo(x + 4, y - 3, x + 9, y - fl); g.stroke(); }
    const kidFig = (x, y, dir, shirt, hat, legs, arms) => { g.save(); g.translate(x, y); g.scale(dir * 1.3, 1.3); g.strokeStyle = '#2a2a40'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(-legs, 0); g.moveTo(0, -10); g.lineTo(legs, 0); g.stroke(); g.fillStyle = shirt; g.fillRect(-4, -22, 8, 13); g.strokeStyle = shirt; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-3, -20); g.lineTo(-6, -20 + arms); g.moveTo(3, -20); g.lineTo(6, -20 + arms); g.stroke(); g.fillStyle = '#f2c8a0'; U.circle(g, 0, -26, 4.5); g.fill(); if (hat) { g.fillStyle = hat; g.beginPath(); g.arc(0, -27, 5, Math.PI, 0); g.fill(); } else { g.fillStyle = '#6a3a1a'; g.beginPath(); g.arc(0, -27.5, 5, Math.PI * 0.9, Math.PI * 2.1); g.fill(); } g.restore(); };
    const drawKid = (kd) => {
      if (kd.kind === 'ladder' && kd.h.ladder) { const top = kd.h.gy - (kd.h.gy - kd.h.y1) * kd.h.k + 16, y = U.lerp(gy - 2, top, kd.u), cl = Math.sin(kd.ph) * 3; kidFig(kd.h.ladder, y + 10, 1, kd.shirt, kd.hat, kd.wait > 0 ? 3 : cl, kd.wait > 0 ? 8 : -14 - cl); }
      else if (kd.kind === 'deck') { const d = kd.h.deck, y = kd.h.gy - (kd.h.gy - d[2]) * kd.h.k - (kd.jump > 0 ? Math.sin(kd.jump / 0.5 * Math.PI) * 10 : 0), x = kd.side > 0 ? d[1] - 12 : d[0] + 12, wave = Math.sin(kd.ph * 8) * 6; kidFig(x, y, -kd.side, kd.shirt, kd.hat, 2, -16 + wave); }
      else if (kd.kind === 'swing') { const hh = kd.h, by = Math.min(hh.gy - (hh.gy - hh.y1) * hh.k + 90, gy - 150), bx = trunkX(hh, by) + kd.sd * hh.tw * 0.29, ax = bx + kd.sd * 80, ay = by - 4, L = 104, a = Math.sin(kd.ph) * 0.5, tx = ax + Math.sin(a) * L, ty = ay + Math.cos(a) * L;
        g.strokeStyle = '#4a2e18'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by + 6); g.quadraticCurveTo(bx + kd.sd * 50, by - 4, ax + kd.sd * 22, ay - 10); g.stroke();
        g.strokeStyle = '#a88a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(tx, ty - 6); g.stroke(); g.save(); g.translate(tx, ty); g.rotate(-a); g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; U.ellipse(g, 0, 2, 12, 5); g.stroke(); g.restore(); kidFig(tx, ty - 2, Math.cos(kd.ph) > 0 ? 1 : -1, kd.shirt, kd.hat, 5, -8); }
      else if (kd.kind === 'pile') { for (let i = 0; i < 26; i++) { g.save(); g.translate(kd.x + Math.cos(i * 2.4) * (8 + (i % 5) * 6), gy - 4 - Math.abs(Math.sin(i * 1.7)) * 12); g.rotate(i); g.drawImage(leafSpr[i % 6], -6, -6, 12, 12); g.restore(); } kidFig(kd.x, gy - 8 - kd.z, Math.sin(kd.ph * 0.2) > 0 ? 1 : -1, kd.shirt, kd.hat, kd.z > 0 ? 5 : 2, kd.z > 0 ? -18 : -6); }
    };
    const smokeP = (s) => { g.fillStyle = `rgba(200,190,185,${0.4 * (1 - s.t / 4)})`; U.circle(g, s.x, s.y, s.s + s.t * 4); g.fill(); };
    // trees back to front; everything that lives ON a tree is drawn right after it, so nearer trees cover it
    for (const h of houses) {
      if (h.cv && h.cv.width > 1) g.drawImage(h.cv, h.bb[0], h.gy - (h.gy - h.bb[1]) * h.k, h.bb[2], h.bb[3] * h.k);
      if (h.k >= 0.8) { g.save(); g.globalCompositeOperation = 'lighter'; for (const l of h.lanterns) U.glow(g, l.x, h.gy - (h.gy - l.y) * h.k, l.win ? 30 : l.fairy ? 9 : 22, 'rgba(255,190,90,A)', l.fairy ? 0.45 + Math.sin(t * 4 + l.x * 0.7) * 0.25 : 0.35 + Math.sin(t * 3 + l.x) * 0.08); g.restore(); }
      for (const s of smoke) if (s.h === h) smokeP(s);
      if (h.k > 0.95) for (const d of h.dens) { if (d.who === 'squirrel') { drawLodger(g, d, t); continue; } const { x, y } = d, bl = Math.sin(t * 0.7 + h.seed) > 0.96; g.fillStyle = '#7a6a5a'; U.circle(g, x, y + 2, 7); g.fill(); g.fillStyle = bl ? '#7a6a5a' : '#ffd23a'; U.circle(g, x - 3, y, 2.4); g.fill(); U.circle(g, x + 3, y, 2.4); g.fill(); if (!bl) { g.fillStyle = '#111'; U.circle(g, x - 3, y, 1); g.fill(); U.circle(g, x + 3, y, 1); g.fill(); } }
      if (kidsOut) for (const kd of kids) if (kd.h === h) drawKid(kd);
      for (const s of squirrels) if (onTree(s) === h) drawSquirrel(g, s);
    }
    for (const s of smoke) if (!s.h || !houses.includes(s.h)) smokeP(s);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H); // rope bridges
    // kid on a bridge
    if (kid) { const f = kid.u * 30, i = Math.min(29, Math.floor(f)), p = [U.lerp(kid.b[i][0], kid.b[i + 1][0], f - i), U.lerp(kid.b[i][1], kid.b[i + 1][1], f - i)], st = Math.sin(t * 10) * 3; g.save(); g.translate(p[0], p[1]); g.scale(kid.dir, 1); g.strokeStyle = '#2a2a40'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(-st, 0); g.moveTo(0, -10); g.lineTo(st, 0); g.stroke(); g.fillStyle = '#2f6db0'; g.fillRect(-4, -22, 8, 13); g.fillStyle = '#f2c8a0'; U.circle(g, 0, -26, 4.5); g.fill(); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, -27, 5, Math.PI, 0); g.fill(); g.restore(); }
    if (kidsOut) for (const kd of kids) if (!kd.h) drawKid(kd);
    g.drawImage(ground, 0, gy - 30, W, ground.height);
    // trunk contact shadows sit on the leaf litter only (never floating in the air)
    for (const h of houses) for (const [x, q] of h.tbs) { const s = q * 1.7 * h.k; if (s < 4) continue; g.globalAlpha = 0.6 * h.k; g.drawImage(treeShadow, x - s, gy - s, s * 2, s * 2); }
    g.globalAlpha = 1;
    // hedgehog
    { const x = hog.x, y = gy + 2, walk = hog.wait <= 0, st = hog.ph * 13, bob = walk ? Math.abs(Math.sin(st)) * 0.7 : 0;
      g.save(); g.translate(x, y); g.scale(hog.dir, 1);
      g.globalAlpha = 0.45; g.drawImage(treeShadow, -20, -18, 40, 36); g.globalAlpha = 1;
      g.fillStyle = '#3a271a'; for (let i = 0; i < 4; i++) { const lx = [-11, -6, 3, 8][i] + (walk ? Math.sin(st + (i % 2) * Math.PI) * 1.6 : 0); U.ellipse(g, lx, -1.4, 1.8, 2.2); g.fill(); }
      g.translate(0, -bob); g.drawImage(hogSpr, -24, -24, 48, 48);
      const sn = walk ? 0 : Math.sin(E.time * 17) * 0.5 * (Math.sin(E.time * 1.7) > 0 ? 1 : 0); // sniffs while it pauses
      g.fillStyle = '#1a120c'; U.circle(g, 17.2 + sn, -6.1 + sn * 0.4, 1.5); g.fill(); g.restore(); }
    for (const a of acorns) { g.fillStyle = '#8a5a2a'; U.ellipse(g, a.x, a.y, 3.4, 4.2); g.fill(); g.fillStyle = '#5a3a1a'; U.ellipse(g, a.x, a.y - 3, 4, 2); g.fill(); }
    for (const s of squirrels) if (!onTree(s)) drawSquirrel(g, s);
    for (const l of leaves) { g.save(); g.translate(l.x, l.y); g.rotate(l.rot); g.scale(l.s * Math.cos(t * 2.5 + l.ph) * (l.land > 0 ? 0 : 1) + (l.land > 0 ? l.s : 0), l.s); if (l.land > 0) g.globalAlpha = Math.min(1, l.land); g.drawImage(leafSpr[l.c], -13, -13); g.restore(); }
    if (storm) drawStormNight(g, t);
    // gust cursor: a few curling wind strokes
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power * 0.7; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1, r = 16 + i * 7; g.beginPath(); g.arc(m.x, m.y, r, a, a + 1.6); g.stroke(); } g.restore(); }
  }
  function click(x, y) {
    let best = null, bd = 1e9; for (const h of houses) { const d = Math.abs(h.mid - x) + Math.abs((h.y0 + h.y1) / 2 - y) * 0.5; if (d < bd) { bd = d; best = h; } }
    if (!best) return; const top = best.gy - (best.gy - (best.y0 - best.roofH)) * best.k;
    for (let i = 0; i < 40; i++) leaves.push(mkLeaf(best.mid + U.rand(-best.w * 0.7, best.w * 0.7), top + U.rand(-40, 40), true));
    acorns.push({ x: best.mid + U.rand(-best.w * 0.5, best.w * 0.5), y: top, vx: U.rand(-40, 40), vy: -60, land: false });
    for (const s of squirrels) if (s.state === 'sit' && !s.up) s.wait = 0;
    E.say(best.mid, top, Quip('autumn.shake'), 2);
  }
  return { dbg: () => ({ houses, kids, storm, squirrels, summon(k) { if (k === 'storm') stormT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); kidsV = -1; } };
};

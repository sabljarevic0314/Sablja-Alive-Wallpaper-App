'use strict';
// ANT PICNIC - every icon group sits on its own picnic carpet (rugs, quilts, mats, round and square) loaded with snacks. An army of ants marches
// from the nest to the food and back, carrying crumbs. Cursor is a magnifying glass (the cruel kind),
// click drops a sugar cube: the nearest ants swarm it and carry it home piece by piece, and ants leaving the nest join in. Big event: a giant anteater ambles in from the edge, parks beside a busy trail and
// slurps up ants with its tongue (eaten and burnt ants are re-born from the nest a few seconds later).
Modes.ants = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.15 + 20;
  let bugs = [], bg = null, bgKey = '', ants = [], spots = [], puffs = [], nest = { x: 0, y: 0 }, nest2 = { x: 0, y: 0 }, crumbs = [], quipCool = 5, trailPh = 0, fightT = 0, eater = null, eaterT = 50, eaterAsked = 0; // eaterAsked: seconds a summoned visit keeps retrying

  // snacks, turf and ground litter are painted by ../ants-art.js; each snack is { c: canvas (2x), size }
  const FOOD = AntsArt.food();
  const KINDS = Object.keys(FOOD).filter((k) => k !== 'basket');

  function makeBg() {
    bgKey = E.w + 'x' + E.h; bg = U.cache(E.w, E.h, (g) => AntsArt.turf(g, E.w, E.h));
  }
  function mkAnt(red) { const N = red ? nest2 : nest; return { red: !!red, home: N, x: N.x, y: N.y, hole: (Math.random() * 3) | 0, a: Math.random() * TAU, ph: Math.random() * 6, state: 'out', target: null, carry: false, burn: 0, sp: U.rand(46, 66), wob: Math.random() * 6 }; }
  function init() { makeBg(); bugs = [{ k: 'lady', x: E.w * 0.3, y: E.h * 0.3, a: 0, t: 0 }, { k: 'lady', x: E.w * 0.7, y: E.h * 0.6, a: 2, t: 0 }, { k: 'bee', x: -50, y: E.h * 0.4, a: 0, t: 0, wait: 6 }, { k: 'wasp', x: -50, y: E.h * 0.2, a: 0, t: 0, wait: 40 }, { k: 'hop', x: E.w * 0.5, y: E.h * 0.9, a: 0, t: 0, z: 0, vz: 0, vx: 0, vy: 0, cool: 3 }]; // two colonies, fewer ants in total than the old single colony (110 -> ~95 at 1080p): ~60 black + ~35 red
    const nb = Math.round(Math.min(60, 22 + E.w * E.h / 50000)), nr = Math.round(Math.min(36, 12 + E.w * E.h / 90000));
    ants = []; for (let i = 0; i < nb + nr; i++) { const a = mkAnt(i >= nb); a.x += U.rand(-60, 60); a.y += U.rand(-60, 60); ants.push(a); } }
  init();

  let blankets = [], rocks = [], nestsPlaced = false, grains = [];
  function drawHill(g, N, S, cols, grain, seed) {
    const r = U.rng(seed);
    g.fillStyle = 'rgba(40,20,0,.35)'; U.blob(g, N.x + 8 * S, N.y + 10 * S, 78 * S, 7, 0.08, 30); g.fill();
    [76, 62, 46, 30].forEach((R, i) => { g.fillStyle = cols[i]; U.blob(g, N.x - (76 - R) * 0.12 * S, N.y - (76 - R) * 0.15 * S, R * S, 11 + R, 0.08, 30); g.fill(); });
    for (let i = 0; i < 900 * S * S; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 74 * S, x = N.x + Math.cos(a) * d, y = N.y + Math.sin(a) * d; g.fillStyle = r() < 0.5 ? grain[0] : grain[1]; g.fillRect(x, y, 1.6, 1.6); }
    for (let i = 0; i < 7; i++) { const a = r() * TAU, d = (30 + r() * 40) * S; g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(N.x + Math.cos(a) * d, N.y + Math.sin(a) * d); g.lineTo(N.x + Math.cos(a) * d + 10, N.y + Math.sin(a) * d + 4); g.stroke(); }
    N.holes = [[0, 0, 12 * S], [-34 * S, 18 * S, 6 * S], [28 * S, -22 * S, 7 * S]];
    for (const [dx, dy, R] of N.holes) { g.fillStyle = cols[0]; U.circle(g, N.x + dx, N.y + dy, R + 3); g.fill(); g.fillStyle = '#140802'; U.circle(g, N.x + dx, N.y + dy, R); g.fill(); }
  }
  function placeNests() {
    const W = E.w, H = E.h, live = E.icons.filter((i) => i.grow > 0.05);
    const blocked = (x, y, pad) => x < 90 || y < 90 || x > W - 90 || y > H - 110 - (E.safeBottom || 0) || blankets.some((b) => AntsArt.onRug(b, x, y, pad)) || U.onIcon(live, x, y, pad);
    const place = (N, seed, prefY, other) => {
      if (N.x && !blocked(N.x, N.y, 70) && (!other || Math.hypot(N.x - other.x, N.y - other.y) > 280)) return; // still fine: stay put
      const r = U.rng(seed); let best = null, bs = -1e9;
      for (let i = 0; i < 400; i++) { const x = 90 + r() * (W - 180), y = 90 + r() * (H - 200); if (blocked(x, y, 80)) continue; let s = -Math.abs(y - prefY * H) * 0.6; if (other) s += Math.min(700, Math.hypot(x - other.x, y - other.y)); if (s > bs) { bs = s; best = [x, y]; } }
      // crowded screen: a hill may sit on a carpet, but stays off the icons if there is any gap at all
      for (const pad of [60, 35, 10]) for (let i = 0; i < 600 && !best; i++) { const x = 90 + r() * (W - 180), y = 90 + r() * (H - 200); if (!U.onIcon(live, x, y, pad) && (!other || Math.hypot(x - other.x, y - other.y) > 160)) best = [x, y]; }
      if (!best) best = [W * (other ? 0.8 : 0.25), H * prefY];
      N.x = best[0]; N.y = best[1];
    };
    place(nest, 3, 0.78); place(nest2, 9, 0.22, nest);
    if (!nestsPlaced) { nestsPlaced = true; for (const a of ants) { const N = a.red ? nest2 : nest; a.x = N.x + U.rand(-50, 50); a.y = N.y + U.rand(-50, 50); } }
  }
  function build(g, icons, H) {
    blankets = U.ovalGroups(icons, 135, 34).map((o, i) => ({ ...o, ...AntsArt.rugShape(o, i), R: Math.max(o.rx, o.ry) })); spots = [];
    placeNests();
    drawHill(g, nest, 1, ['#7a4a24', '#8a5a30', '#9a6a3a', '#a8743f'], ['rgba(60,30,10,.45)', 'rgba(210,160,100,.4)'], 4);
    drawHill(g, nest2, 0.75, ['#8a3a22', '#a04a2c', '#b45a36', '#c46c42'], ['rgba(80,20,10,.45)', 'rgba(240,160,120,.35)'], 8);
    for (const b of blankets) {
      const R = b.R * U.outCubic(U.clamp(b.grow, 0, 1)); if (R < 4) continue;
      const r = U.rng(b.seed), cx = b.cx, cy = b.cy, sx = b.rx / b.R, sy = b.ry / b.R, k = R / b.R;
      H.layer(0.32, (t) => { t.translate(cx + 6, cy + 9); t.rotate(b.tilt); t.fillStyle = '#1f3d10'; AntsArt.rugPath(t, b, b.hw * k * 1.02, b.hh * k * 1.02); t.fill(); }, 8);
      AntsArt.rug(g, b, b, k);
      // snacks on free spots. The whole snack must be on screen: ants cannot walk past the edge to reach one that is not.
      const off = (x, y) => x < 30 || y < 30 || x > E.w - 30 || y > E.h - 30;
      if (b.n >= 2) for (let k = 0; k < 60; k++) { const a = r() * U.TAU, d = R * (0.3 + r() * 0.5), x = cx + Math.cos(a) * d * sx, y = cy + Math.sin(a) * d * sy; if (off(x, y) || U.onIcon(icons, x, y, 26)) continue; spots.push({ x, y, ic: b.icons[0], b, kind: 'basket', bites: 0 }); break; }
      for (let k = 0; k < 90; k++) { const a = r() * U.TAU, d = R * (0.2 + r() * 0.68), x = cx + Math.cos(a) * d * sx, y = cy + Math.sin(a) * d * sy; if (off(x, y) || U.onIcon(icons, x, y, 8)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < (s.kind === 'basket' ? 56 : 38))) continue; if (spots.filter((s) => s.b === b).length >= 5 + b.n) break; spots.push({ x, y, ic: b.icons[0], b, kind: KINDS[(r() * KINDS.length) | 0], bites: 0 }); }
    }
    // dropped snacks out on the grass
    const gr = U.rng(55 + blankets.length), loose = { grow: 1, dying: false };
    for (let k = 0, n = 0; k < 120 && n < Math.round(E.w * E.h / 260000) + 3; k++) { const x = 60 + gr() * (E.w - 120), y = 60 + gr() * (E.h - 120); if (blankets.some((b) => AntsArt.onRug(b, x, y, 50))) continue; if (U.onIcon(E.icons, x, y, 30) || Math.hypot(x - nest.x, y - nest.y) < 130 || Math.hypot(x - nest2.x, y - nest2.y) < 110 || spots.some((s) => Math.hypot(s.x - x, s.y - y) < 120)) continue; n++; spots.push({ x, y, ic: loose, b: null, kind: U.pick(['apple', 'cookie', 'cheese', 'grapes', 'donut', 'berries', 'banana', 'bread', 'meat', 'baguette']), bites: 0, loose: true });
      g.fillStyle = 'rgba(230,200,140,.85)'; for (let c = 0; c < 9; c++) { const cx2 = x + (gr() - 0.5) * 50, cy2 = y + (gr() - 0.5) * 40; g.fillRect(cx2, cy2, 2 + gr() * 2.5, 2 + gr() * 2); } }
    // faint pheromone trails nest -> food, worn into the grass (static; the marching ants animate them)
    g.save(); g.globalCompositeOperation = 'destination-over'; g.setLineDash([3, 9]); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); for (const s of spots) { const N = Math.hypot(s.x - nest2.x, s.y - nest2.y) < Math.hypot(s.x - nest.x, s.y - nest.y) ? nest2 : nest; g.moveTo(N.x, N.y); g.lineTo(s.x, s.y); } g.stroke(); g.restore();
  }
  // litter and the grass fringe go in last: they need to know where blankets, nests and snacks ended up
  function dress(g, icons) {
    const W = E.w, H = E.h, bk = blankets.map((b) => ({ ...b, k: U.outCubic(U.clamp(b.grow, 0, 1)) }));
    for (const s of spots) if (!s.loose) { const r = U.rng((s.x * 7) | 0); g.fillStyle = '#f2d89c'; for (let i = 0; i < 6; i++) { const a = r() * TAU, d = 20 + r() * 10, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d + 4; if (!U.onIcon(icons, x, y, 2)) { U.circle(g, x, y, 0.8 + r() * 1.3); g.fill(); } } }
    rocks = AntsArt.litter(g, W, H, (x, y, p) => x > 20 && x < W - 20 && y > 20 && y < H - 40 - (E.safeBottom || 0) && !U.onIcon(icons, x, y, p) && !bk.some((b) => AntsArt.onRug(b, x, y, p, b.k)) && Math.hypot(x - nest.x, y - nest.y) > 80 + p && Math.hypot(x - nest2.x, y - nest2.y) > 65 + p && !spots.some((s) => Math.hypot(s.x - x, s.y - y) < 34 + p));
    AntsArt.fringe(g, bk, [[nest, 78], [nest2, 58]], icons);
  }
  const terrain = U.terrain(E, (g, icons, H) => { build(g, icons, H); dress(g, icons); });

  // ants are drawn from pre-rendered sprites (8 walk-cycle frames x carrying / not carrying): one drawImage per ant
  // instead of ~14 separate path strokes, which is what made a full colony expensive.
  const ANT_FR = 8, ANT_SZ = 26, ANT_RES = 2;
  const antFrames = [['#2b1810', '#1a0f0a'], ['#b8321c', '#6a1608']].map(([body, legs]) => [false, true].map((carry) => Array.from({ length: ANT_FR }, (_, f) => U.cache(ANT_SZ * ANT_RES, ANT_SZ * ANT_RES, (g) => {
    g.scale(ANT_RES, ANT_RES); g.translate(ANT_SZ / 2, ANT_SZ / 2); const ph = (f / ANT_FR) * TAU;
    g.fillStyle = 'rgba(0,0,0,.22)'; U.ellipse(g, 1.5, 2, 7, 4); g.fill(); g.strokeStyle = legs; g.lineWidth = 1.2; g.lineCap = 'round';
    g.beginPath(); for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const sw = Math.sin(ph + i * 2.1 + (sd > 0 ? 1.6 : 0)) * 2.4; g.moveTo(-1 + i * 3 - 3, 0); g.lineTo(-1 + i * 3 - 3 + sw, sd * 5); g.lineTo(-1 + i * 3 - 3 + sw * 1.6, sd * 8.5); } g.stroke();
    g.fillStyle = body; U.ellipse(g, -6, 0, 4.4, 3.4); g.fill(); U.circle(g, 0, 0, 2.4); g.fill(); U.circle(g, 4.4, 0, 2.8); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; U.ellipse(g, -6.5, -1.2, 2, 1); g.fill();
    g.strokeStyle = body; g.lineWidth = 0.9; g.beginPath(); g.moveTo(5.6, -1); g.lineTo(9, -3); g.moveTo(5.6, 1); g.lineTo(9, 3); g.stroke();
    if (carry) { g.fillStyle = '#ffb703'; U.circle(g, 7.5, 0, 3.2); g.fill(); g.fillStyle = '#fff3b0'; U.circle(g, 6.8, -0.8, 1.2); g.fill(); }
  }, true))));
  function drawAnts(g) {
    const base = g.getTransform(), h = ANT_SZ / 2;
    for (const a of ants) {
      if (a.gone > 0) continue;
      const fr = antFrames[a.red ? 1 : 0][a.carry && !a.sugar ? 1 : 0][((((a.ph % TAU) + TAU) % TAU) / TAU * ANT_FR | 0) % ANT_FR], c = Math.cos(a.a), s = Math.sin(a.a);
      g.setTransform(base.a * c, base.b * c + base.d * s, -base.a * s, base.d * c - base.b * s, base.a * a.x + base.e, base.d * a.y + base.f);
      g.drawImage(fr, -h, -h, ANT_SZ, ANT_SZ);
      if (a.sugar) { g.fillStyle = '#c9d2de'; g.fillRect(h * 0.52 - 2.6, -2.6, 5.4, 5.4); g.fillStyle = '#fbfdff'; g.fillRect(h * 0.52 - 2.6, -2.6, 4.2, 4.2); } // a sugar grain in its jaws
    }
    g.setTransform(base);
  }

  // ------------------------------------------------------------ other picnic guests
  function updBugs(dt) {
    const W = E.w, H = E.h, m = E.mouse;
    const taken = (x, y) => solid(x, y, 12) || U.onIcon(E.icons, x, y, 14);
    for (const b of bugs) {
      b.t += dt;
      if ((b.k === 'lady' || (b.k === 'hop' && b.z <= 0)) && taken(b.x, b.y)) for (let i = 0; i < 60; i++) { const x = U.rand(40, W - 40), y = U.rand(40, H - 90); if (!taken(x, y)) { b.x = x; b.y = y; break; } }
      if (b.k === 'lady') { if (Math.random() < dt * 0.6) b.ta = U.rand(-Math.PI, Math.PI); b.a = U.turn(b.a, b.ta || 0, dt * 1.5); const nx = b.x + Math.cos(b.a) * 14 * dt, ny = b.y + Math.sin(b.a) * 14 * dt; if (!taken(nx, ny)) { b.x = nx; b.y = ny; } else { b.a += dt * 3; b.ta = b.a + 0.6; } if (b.x < 20 || b.x > W - 20 || b.y < 20 || b.y > H - 20) b.ta = Math.atan2(H / 2 - b.y, W / 2 - b.x); }
      else if (b.k === 'bee') {
        if (b.wait > 0) { b.wait -= dt; continue; }
        if (!b.tgt || b.t > 5) { b.t = 0; b.tgt = spots.length && Math.random() < 0.7 ? U.pick(spots) : { x: Math.random() < 0.5 ? -80 : W + 80, y: U.rand(0, H), away: true }; }
        const dx = b.tgt.x - b.x, dy = b.tgt.y - b.y - 14, d = Math.hypot(dx, dy) || 1; b.a = Math.atan2(dy, dx); const sp = d < 20 ? 0 : 90; b.x += (dx / d) * sp * dt + Math.sin(E.time * 7) * 20 * dt; b.y += (dy / d) * sp * dt + Math.cos(E.time * 9) * 20 * dt;
        if (b.tgt.away && d < 30) { b.wait = U.rand(10, 25); b.tgt = null; }
      } else if (b.k === 'wasp') {
        if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) { b.x = -40; b.y = U.rand(H * 0.1, H * 0.8); b.t = 0; if (quipCool < 0) { E.say(80, b.y, U.pick(['who invited the wasp? Gary. it was Gary.', 'stay calm. it smells fear. and lemonade.', 'it is just here for the soda. probably.']), 2.5); quipCool = 6; } } continue; }
        b.a += Math.sin(E.time * 3) * dt * 3; const tx = m.power > 0.3 ? m.x : W / 2, ty = m.power > 0.3 ? m.y : H / 2; b.a = U.turn(b.a, Math.atan2(ty - b.y, tx - b.x) + Math.sin(b.t * 2) * 1.2, dt * 2.5); b.x += Math.cos(b.a) * 120 * dt; b.y += Math.sin(b.a) * 120 * dt;
        for (const a of ants) if (U.dist(a.x, a.y, b.x, b.y) < 60) { a.a = Math.atan2(a.y - b.y, a.x - b.x); }
        if (b.t > 18) { b.a = Math.atan2(-b.y, W + 100 - b.x); if (b.x > W + 60 || b.x < -60 || b.y < -60 || b.y > H + 60) b.wait = U.rand(50, 90); }
      } else if (b.k === 'hop') {
        b.cool -= dt; if (b.z <= 0 && b.cool < 0) { b.cool = 0.4; for (let i = 0; i < 12; i++) { const a = U.rand(0, U.TAU), x = b.x + Math.cos(a) * 107, y = b.y + Math.sin(a) * 107; if (x < 40 || x > W - 40 || y < 40 || y > H - 90 || taken(x, y) || U.onIcon(E.icons, (b.x + x) / 2, (b.y + y) / 2, 20)) continue; b.vx = Math.cos(a) * 140; b.vy = Math.sin(a) * 140; b.vz = 160; b.a = a; b.cool = U.rand(1.5, 5); break; } }
        if (m.power > 0.3 && b.z <= 0 && U.dist(m.x, m.y, b.x, b.y) < 60) b.cool = -1;
        if (b.z > 0 || b.vz > 0) { b.vz -= 420 * dt; b.z = Math.max(0, b.z + b.vz * dt); b.x += b.vx * dt; b.y += b.vy * dt; if (b.z <= 0) { b.vz = 0; } }
      }
    }
  }
  function drawBugs(g, t) {
    for (const b of bugs) {
      if (b.wait > 0) continue;
      g.save(); g.translate(b.x, b.y - (b.z || 0));
      if (b.k === 'lady') { g.rotate(b.a); g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, 2, 2, 8, 6.5); g.fill(); g.fillStyle = '#111'; U.circle(g, 7, 0, 3.6); g.fill(); g.fillStyle = '#e8202a'; U.ellipse(g, -1, 0, 8, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 1; g.beginPath(); g.moveTo(-9, 0); g.lineTo(6, 0); g.stroke(); g.fillStyle = '#111'; for (const [x, y] of [[-3, -3.5], [-3, 3.5], [2, -4], [2, 4], [-6, -1.5], [-6, 1.5]]) { U.circle(g, x, y, 1.4); g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; U.ellipse(g, 1, -3, 2.5, 1.2, 0.4); g.fill(); g.fillStyle = '#fff'; U.circle(g, 8.5, -1.5, 0.8); g.fill(); U.circle(g, 8.5, 1.5, 0.8); g.fill(); }
      else if (b.k === 'bee' || b.k === 'wasp') { const w = b.k === 'wasp'; g.fillStyle = 'rgba(0,0,0,.15)'; U.ellipse(g, 8, 26, 8, 4); g.fill(); g.rotate(b.a);
        const flap = Math.sin(t * 60) * 0.5; g.fillStyle = 'rgba(220,240,255,.7)'; for (const s of [-1, 1]) { g.save(); g.rotate(s * (0.9 + flap)); U.ellipse(g, -2, s * 8, 8, 4); g.fill(); g.restore(); }
        g.fillStyle = w ? '#ffd400' : '#ffc21a'; U.ellipse(g, -2, 0, w ? 10 : 9, w ? 4.5 : 6.5); g.fill(); g.fillStyle = '#1a1208'; for (const x of [-6, -1, 4]) g.fillRect(x - 1.5, -6.5, 3, 13); g.save(); U.ellipse(g, -2, 0, w ? 10 : 9, w ? 4.5 : 6.5); g.restore();
        g.fillStyle = '#1a1208'; U.circle(g, 8, 0, w ? 3 : 4); g.fill(); if (w) { g.beginPath(); g.moveTo(-12, 0); g.lineTo(-17, -1); g.lineTo(-17, 1); g.fill(); } }
      else if (b.k === 'hop') { const z = b.z || 0; g.restore(); g.save(); g.translate(b.x, b.y); g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, 0, 0, 10 - z * 0.03, 4); g.fill(); g.translate(0, -z); g.rotate(b.a);
        g.fillStyle = '#6cbf3a'; U.ellipse(g, -2, 0, 12, 4.5); g.fill(); g.fillStyle = '#4e9a26'; U.ellipse(g, -6, -3, 9, 2.2, 0.15); g.fill(); U.ellipse(g, -6, 3, 9, 2.2, -0.15); g.fill(); U.circle(g, 10, 0, 3.6); g.fill();
        g.strokeStyle = '#3e7d1e'; g.lineWidth = 1.6; const leg = z > 0 ? 6 : 0; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-2, s * 3); g.lineTo(-8, s * 9); g.lineTo(-16 - leg, s * 5); g.stroke(); } g.lineWidth = 0.8; g.beginPath(); g.moveTo(12, -1); g.lineTo(22, -6); g.moveTo(12, 1); g.lineTo(22, 6); g.stroke(); g.fillStyle = '#111'; U.circle(g, 11, -2, 1); g.fill(); U.circle(g, 11, 2, 1); g.fill(); }
      g.restore();
    }
  }

  // ------------------------------------------------------------ visiting insects: now and then ONE of them wanders (or
  // flutters) in from an edge, spends a while among the ants and leaves again. pad = clearance from icons and labels.
  const ART = AntsArt.critters(), SEGS = 15, SEG = 4.4, OUT = 70;
  const KIT = { centi: [16, 30, 11], scarab: [18, 14, 15], mantis: [24, 11, 19], locust: [20, 0, 16], snail: [15, 7, 12], cater: [15, 9, 10], fly: [17, 46, 0] };
  // anything an insect would clip into: carpets (and all that lies on them), ant hills, snacks, stones, sticks
  const solid = (x, y, p) => blankets.some((b) => AntsArt.onRug(b, x, y, p + 4)) || U.dist(x, y, nest.x, nest.y) < 80 + p || U.dist(x, y, nest2.x, nest2.y) < 62 + p || spots.some((s) => Math.hypot(s.x - x, s.y - y) < FOOD[s.kind].size * 0.42 + p) || rocks.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] + p);
  let crawlers = [], guestT = 12, queue = [], visits = 0;
  const open = (c, x, y) => x > -OUT && y > -OUT && x < E.w + OUT && y < E.h + OUT && !U.onIcon(E.icons, x, y, c.pad) && !(c.body && solid(x, y, c.body));
  const inside = (c, m) => c.x > m && c.y > m && c.x < E.w - m && c.y < E.h - m - (E.safeBottom || 0);
  // appears just beyond a screen edge, heading in
  function visit(k) {
    const [pad, sp, body] = KIT[k], c = { k, pad, sp, body, fade: 1, z: 0, ph: U.rand(0, 6), t: U.rand(2, 5), run: 0, age: 0, stay: U.rand(25, 45), col: visits++ % 2, trail: [] };
    for (let i = 0; i < 40; i++) {
      const side = (Math.random() * 4) | 0, u = U.rand(0.1, 0.9);
      c.x = side === 0 ? -30 : side === 1 ? E.w + 30 : u * E.w; c.y = side === 2 ? -30 : side === 3 ? E.h + 30 : u * E.h;
      c.a = c.ta = [0, Math.PI, Math.PI / 2, -Math.PI / 2][side] + U.rand(-0.5, 0.5);
      if (!open(c, c.x, c.y) || ![30, 60, 90, 130].every((d) => open(c, c.x + Math.cos(c.a) * d, c.y + Math.sin(c.a) * d))) continue;
      for (let q = 0; q < 40; q++) c.trail.push([c.x - Math.cos(c.a) * q * 2.5, c.y - Math.sin(c.a) * q * 2.5]);
      crawlers = [c]; return true;
    }
    // busy desktop, no clear way in from an edge: it slips out of the grass in some open patch instead
    for (let i = 0; i < 300; i++) {
      c.x = U.rand(30, E.w - 30); c.y = U.rand(30, E.h - 60 - (E.safeBottom || 0)); c.a = c.ta = U.rand(-Math.PI, Math.PI);
      if (!open(c, c.x, c.y) || !open(c, c.x + Math.cos(c.a) * 30, c.y + Math.sin(c.a) * 30)) continue;
      c.fade = 0; c.trail = [[c.x, c.y]]; crawlers = [c]; return true;
    }
    return false;
  }
  function spawn() { crawlers = []; guestT = 12; }
  // turn towards the wanted heading, bending round icons; never step into a blocked spot
  function creep(c, dt, sp) {
    const clear = (a) => open(c, c.x + Math.cos(a) * 10, c.y + Math.sin(a) * 10) && open(c, c.x + Math.cos(a) * 24, c.y + Math.sin(a) * 24);
    if (!clear(c.ta)) for (let i = 1; i < 10; i++) { const s = c.ph > 3 ? 1 : -1; if (clear(c.ta + s * i * 0.35)) { c.ta += s * i * 0.35; break; } if (clear(c.ta - s * i * 0.35)) { c.ta -= s * i * 0.35; break; } }
    c.a = U.turn(c.a, c.ta, dt * (clear(c.a) ? 1.8 : 6));
    const x = c.x + Math.cos(c.a) * sp * dt, y = c.y + Math.sin(c.a) * sp * dt;
    if (open(c, x, y)) { c.x = x; c.y = y; c.ph += sp * dt * 0.35; }
  }
  // remembered footsteps: the centipede and caterpillar follow them, the snail leaves slime on them
  function lay(c) {
    const p = c.trail[0];
    if (!p || U.dist(p[0], p[1], c.x, c.y) >= 2) { c.trail.unshift([c.x, c.y]); if (c.trail.length > 48) c.trail.pop(); }
  }
  function updCrawlers(dt) {
    const m = E.mouse, c = crawlers[0];
    if (!c) {
      guestT -= dt; if (guestT > 0) return;
      if (!queue.length) queue = Object.keys(KIT).sort(() => Math.random() - 0.5);
      guestT = visit(queue.pop()) ? U.rand(30, 75) : 4; // guestT = the quiet spell after this visitor has gone
      return;
    }
    c.t -= dt; c.age += dt; c.run = Math.max(0, c.run - dt);
    const leaving = c.age > c.stay || (c.k === 'snail' && c.age > c.stay * 2);
    // gone once well off screen; also if an icon lands on it, or it cannot find a way out
    const lost = U.onIcon(E.icons, c.x, c.y, c.pad - 4) || c.age > c.stay + 40 || !!eater;
    if (lost) c.fade -= dt * 0.8; else c.fade = Math.min(1, c.fade + dt * 0.8);
    if ((c.age > 4 && !inside(c, -45)) || c.fade <= 0) { crawlers = []; return; }
    if (leaving) { const d = [c.x, E.w - c.x, c.y, E.h - c.y], side = d.indexOf(Math.min(...d)); c.ta = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][side]; c.still = false; }
    else if (c.age > 4 && !inside(c, 60)) c.ta = Math.atan2(E.h / 2 - c.y, E.w / 2 - c.x);
    for (const q of crumbs) if (q.t > 0.35 && q.t < 0.5 && U.dist(c.x, c.y, q.x, q.y) < 90) { c.ta = Math.atan2(c.y - q.y, c.x - q.x); c.run = 1; } // the thud startles the visitors
    if (m.power > 0.3 && c.k !== 'snail' && U.dist(c.x, c.y, m.x, m.y) < 70) { c.ta = Math.atan2(c.y - m.y, c.x - m.x); c.run = 1; }
    if (c.k === 'locust') {
      // sits, then leaps: only along a line that stays clear all the way to the landing spot
      if (c.hop) { const h = c.hop; h.u = Math.min(1, h.u + dt * 1.8); c.x = U.lerp(h.x0, h.x1, h.u); c.y = U.lerp(h.y0, h.y1, h.u); c.z = Math.sin(h.u * Math.PI) * 18; if (h.u >= 1) { c.hop = null; c.z = 0; c.t = leaving ? 0.4 : U.rand(2, 6); } }
      else if (c.t < 0 || c.run > 0) { c.t = 0.3; c.run = 0; for (let i = 0; i < 14; i++) { const a = leaving || !inside(c, 20) ? c.ta + U.rand(-0.9, 0.9) : U.rand(-Math.PI, Math.PI), d = U.rand(60, 130), x1 = c.x + Math.cos(a) * d, y1 = c.y + Math.sin(a) * d; let ok = open(c, x1, y1); for (let q = 1; q <= 8 && ok; q++) ok = !U.onIcon(E.icons, U.lerp(c.x, x1, q / 8), U.lerp(c.y, y1, q / 8), c.pad); if (ok) { c.a = a; c.hop = { x0: c.x, y0: c.y, x1, y1, u: 0 }; break; } } }
      return;
    }
    if (c.k === 'mantis') {
      // stalks a little, freezes, and now and then snatches a passing ant
      c.strike = Math.max(0, (c.strike || 0) - dt * 2.5); c.full = (c.full || 0) - dt;
      if (c.full < 0 && !leaving && inside(c, 20)) for (const a of ants) { if (a.gone > 0) continue; const dx = a.x - c.x, dy = a.y - c.y, d = Math.hypot(dx, dy); if (d < 36 && d > 12) { c.a = c.ta = Math.atan2(dy, dx); a.gone = U.rand(5, 10); c.strike = 1; c.full = U.rand(7, 14); c.still = true; c.t = 2; if (quipCool < 0) { E.say(c.x, c.y - 24, U.pick(['I only came for the protein.', 'grace. then snacks.', 'hold still, little one.']), 2.2); quipCool = 7; } break; } }
    }
    if (c.t < 0 && !leaving) { c.still = (c.k === 'mantis' || c.k === 'scarab') && !c.still && inside(c, 20); c.t = c.still ? U.rand(1.5, 4) : U.rand(3, 7); if (!c.still) c.ta = c.a + U.rand(-1.6, 1.6); }
    if (c.k === 'fly') { c.ta += Math.sin(E.time * 3.1) * dt * 3; c.flap = (c.flap || 0) + dt * 18; c.z = 12 + Math.sin(E.time * 5) * 4; }
    if (c.still && !c.run) return;
    const inch = c.k === 'cater' ? 0.35 + Math.max(0, Math.sin(c.ph * 2.2)) * 1.3 : 1;
    creep(c, dt, c.sp * (c.run > 0 ? 2.6 : 1) * inch);
    if (c.k !== 'fly') lay(c);
  }
  // n points spaced gap px apart back along the trail, as [x, y, heading]
  function along(c, n, gap) {
    const out = [[c.x, c.y, c.a]]; let px = c.x, py = c.y, need = gap, a = c.a;
    for (let i = 0; i < c.trail.length && out.length < n; i++) { const [qx, qy] = c.trail[i]; let d = U.dist(px, py, qx, qy); if (d > 0.01) a = Math.atan2(py - qy, px - qx); while (d >= need && out.length < n) { px += (qx - px) * need / d; py += (qy - py) * need / d; d -= need; need = gap; out.push([px, py, a]); } need -= d; px = qx; py = qy; }
    while (out.length < n) { const l = out[out.length - 1]; out.push([l[0], l[1], l[2]]); }
    return out;
  }
  const stamp = (g, s, x, y, a, k = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(s.c, -s.w * k / 2, -s.h * k / 2, s.w * k, s.h * k); g.restore(); };
  const shadow = (g, x, y, a, rx, ry) => { g.fillStyle = 'rgba(0,0,0,.22)'; U.ellipse(g, x + 1.5, y + 2.5, rx, ry, a); g.fill(); };
  const stroke = (g, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); };
  // jointed legs, each [hip x, knee x, knee y, foot x, foot y] mirrored on both sides, in body space
  function legs(g, set, ph, col, w) {
    stroke(g, col, w);
    set.forEach(([hx, kx, ky, fx, fy], i) => { for (const s of [-1, 1]) { const sw = Math.sin(ph + i * 2.1 + (s > 0 ? 2.6 : 0)) * 1.8; g.moveTo(hx, s); g.lineTo(kx + sw * 0.5, s * ky); g.lineTo(fx + sw, s * fy); } });
    g.stroke();
  }
  const body = (g, c, f) => { g.save(); g.translate(c.x, c.y - c.z); g.rotate(c.a); f(); g.restore(); };
  const feelers = (g, x, len, spread, col, t) => { stroke(g, col, 0.8); for (const s of [-1, 1]) { const w = Math.sin(t * 3 + s); g.moveTo(x, s); g.quadraticCurveTo(x + len * 0.6, s * spread * 0.4 + w, x + len, s * spread + w); } g.stroke(); };
  function drawCrawlers(g, t) {
    for (const c of crawlers) {
      g.globalAlpha = U.clamp(c.fade == null ? 1 : c.fade, 0, 1);
      if (c.k === 'centi') {
        const P = along(c, SEGS, SEG), size = (i) => 1 - Math.max(0, i - SEGS + 6) * 0.08;
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); for (const [x, y] of P) { g.moveTo(x + 5.1, y + 2.5); g.arc(x + 1.5, y + 2.5, 3.6, 0, TAU); } g.fill();
        stroke(g, '#8a5418', 1);
        for (let i = 1; i < SEGS; i++) { const [x, y, a] = P[i], k = size(i), ca = Math.cos(a), sa = Math.sin(a); for (const s of [-1, 1]) { const sw = Math.sin(c.ph * 2.4 - i * 0.85 + (s > 0 ? Math.PI : 0)) * 2.2, kx = sw * 0.4, ky = s * 5.4 * k, fx = sw - 1.4, fy = s * 8 * k; g.moveTo(x, y); g.lineTo(x + ca * kx - sa * ky, y + sa * kx + ca * ky); g.lineTo(x + ca * fx - sa * fy, y + sa * fx + ca * fy); } }
        const [tx, ty, ta] = P[SEGS - 1]; for (const s of [-1, 1]) { g.moveTo(tx, ty); g.lineTo(tx - Math.cos(ta + s * 0.45) * 9, ty - Math.sin(ta + s * 0.45) * 9); } g.stroke();
        for (let i = SEGS - 1; i > 0; i--) { const [x, y, a] = P[i]; stamp(g, ART.seg, x, y, a, size(i)); }
        body(g, c, () => { feelers(g, 2, 11, 7, '#6e3410', t); stamp(g, ART.head, 1, 0, 0); });
      } else if (c.k === 'scarab') {
        shadow(g, c.x, c.y, c.a, 13, 7);
        body(g, c, () => { legs(g, [[4, 8, 8, 12, 10], [0, -1, 9, 1, 12], [-4, -9, 8, -13, 11]], c.ph, '#10121c', 1.5); stamp(g, ART.scarab, 0, 0, 0); });
      } else if (c.k === 'mantis') {
        const sway = c.still ? Math.sin(t * 2.2) * 0.8 : 0, k = c.strike || 0;
        shadow(g, c.x, c.y, c.a, 18, 3.5);
        body(g, c, () => { legs(g, [[1, 5, 8, 9, 12], [-3, -8, 9, -12, 12]], c.ph, '#4e4a10', 1.1); g.translate(k * 3, sway); stamp(g, ART.mantis, 0, 0, 0); feelers(g, 13, 10, 7, '#4e4a10', t * 0.4);
          // raptorial arms: folded, or flung forward on a strike
          stroke(g, '#8a8228', 1.8); for (const s of [-1, 1]) { const ex = 12 + k * 6, ey = s * (7 - k * 4), hx = 17 + k * 11, hy = s * (2.5 - k); g.moveTo(7, s); g.lineTo(ex, ey); g.lineTo(hx, hy); g.lineTo(hx - 3.5, hy - s * 0.6); } g.stroke(); });
      } else if (c.k === 'locust') {
        const air = c.z > 1;
        shadow(g, c.x, c.y, c.a, 14 - c.z * 0.2, 3.5);
        body(g, c, () => { legs(g, [[6, 9, 5, 12, 7], [2, 3, 6, 2, 8.5]], c.ph, '#5e4416', 1);
          if (air) { g.fillStyle = 'rgba(225,210,160,.45)'; const f = 0.75 + Math.sin(t * 55) * 0.25; for (const s of [-1, 1]) { U.ellipse(g, -3, s * 6.5 * f, 9, 3, -s * 0.35); g.fill(); } }
          stroke(g, '#6e5020', 2.2); for (const s of [-1, 1]) { g.moveTo(1, s * 2); g.lineTo(air ? -9 : -7, s * (air ? 4.5 : 6.5)); } g.stroke();
          stroke(g, '#5e4416', 1); for (const s of [-1, 1]) { g.moveTo(air ? -9 : -7, s * (air ? 4.5 : 6.5)); g.lineTo(air ? -20 : -14, s * (air ? 3.5 : 6)); } g.stroke();
          stamp(g, ART.locust, 0, 0, 0); feelers(g, 12, 8, 6, '#4a3410', t * 0.5); });
      } else if (c.k === 'snail') {
        if (c.trail.length > 1) { stroke(g, 'rgba(225,245,255,.2)', 3); c.trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
        shadow(g, c.x, c.y, c.a, 10, 5);
        body(g, c, () => { g.fillStyle = '#b4a07a'; U.ellipse(g, Math.sin(c.ph * 2) * 0.6, 0, 9.5, 2.9); g.fill(); stroke(g, '#b4a07a', 1); for (const s of [-1, 1]) { g.moveTo(8, s); g.lineTo(13, s * 4); } g.stroke(); g.fillStyle = '#3a2a14'; for (const s of [-1, 1]) { U.circle(g, 13, s * 4, 0.9); g.fill(); } stamp(g, ART.shell, -2, -0.5, 0); });
      } else if (c.k === 'cater') {
        const P = along(c, 7, 4.2);
        for (let i = P.length - 1; i > 0; i--) { const [x, y, a] = P[i], lift = Math.max(0, Math.sin(c.ph * 2.2 - i * 0.8)) * 1.4; shadow(g, x, y, 0, 3.2, 2.4); stamp(g, ART.cat[i < 2 || i > 4 ? 1 : 0], x, y - lift, a); }
        body(g, c, () => { feelers(g, 2, 4, 3.5, '#2c1c12', t); g.fillStyle = '#2c1c12'; U.circle(g, 1, 0, 2.8); g.fill(); });
      } else {
        const spread = 0.15 + Math.abs(Math.cos(c.flap || 0)) * 0.85, w = ART.wing[c.col];
        shadow(g, c.x + 3, c.y + 6, c.a, 6, 2 + 4 * spread);
        body(g, c, () => { for (const s of [-1, 1]) { g.save(); g.scale(1, s * spread); g.drawImage(w.c, -w.w / 2, -w.h / 2, w.w, w.h); g.restore(); } g.fillStyle = '#1c1008'; U.ellipse(g, -0.5, 0, 5.5, 1.3); g.fill(); U.circle(g, 5, 0, 1.6); g.fill(); feelers(g, 5.5, 5, 4, '#1c1008', t * 0.3); });
      }
    }
    g.globalAlpha = 1;
  }
  spawn();

  // ------------------------------------------------------------ big event: the anteater
  // It walks in from an edge along a straight lane that is clear of every blanket, icon and ant hill, stops with its
  // snout beside a busy trail, flicks its tongue for a while and then backs out the way it came.
  const ES = 1.5, EAT_BODY = 46 * ES; // drawing scale; clearance radius around the body
  function laneClear(x0, y0, x1, y1) {
    const W = E.w, H = E.h, n = Math.max(1, Math.ceil(U.dist(x0, y0, x1, y1) / 20));
    for (let i = 0; i <= n; i++) { const x = U.lerp(x0, x1, i / n), y = U.lerp(y0, y1, i / n);
      if (U.onIcon(E.icons, x, y, EAT_BODY + 10)) return false;
      if (blankets.some((b) => AntsArt.onRug(b, x, y, EAT_BODY + 30))) return false;
      for (const N of [nest, nest2]) if (U.dist(x, y, N.x, N.y) < 80 + EAT_BODY) return false; }
    return true;
  }
  function startEater() {
    const W = E.w, H = E.h, live = ants.filter((a) => !(a.gone > 0) && a.x > 120 && a.y > 120 && a.x < W - 120 && a.y < H - 120);
    for (let i = 0; i < 80 && live.length; i++) {
      let a = null, best = -1; for (let q = 0; q < 10; q++) { const c = U.pick(live); let n = 0; for (const o of live) if (Math.abs(o.x - c.x) < 80 && Math.abs(o.y - c.y) < 80) n++; if (n > best) { best = n; a = c; } } // the busiest bit of trail
      const side = U.rand(0, TAU), face = side + Math.PI, back = side;
      const bx = a.x + Math.cos(side) * 100 * ES, by = a.y + Math.sin(side) * 100 * ES; // body centre: snout tip ~12px short of the ant
      if (bx < 60 || by < 60 || bx > W - 60 || by > H - 60) continue;
      // where the ray behind the animal leaves the screen (+190 so it starts fully off-screen)
      const cx = Math.cos(back), cy = Math.sin(back), out = (m) => { let k = Infinity; for (const [p0, q, lim] of [[bx, cx, -m], [bx, cx, W + m], [by, cy, -m], [by, cy, H + m]]) { if (Math.abs(q) < 1e-6) continue; const kk = (lim - p0) / q; if (kk > 0) k = Math.min(k, kk); } return k; };
      const k = out(280), near = out(150); // it leaves all the way to k; it arrives from `near`, snout just off screen
      if (!isFinite(k)) continue;
      const sx = bx + cx * k, sy = by + cy * k;
      // the whole body (tail to snout) must stay clear along the lane
      if (!laneClear(sx, sy, bx + Math.cos(face) * 40 * ES, by + Math.sin(face) * 40 * ES) || !laneClear(bx - Math.cos(face) * 125 * ES, by - Math.sin(face) * 125 * ES, bx, by)) continue;
      eater = { x: bx + cx * near, y: by + cy * near, sx: 0, sy: 0, x0: sx, y0: sy, x1: bx, y1: by, a: face, state: 'in', t: 0, ph: 0, tongue: 0, tgt: null, ate: 0, eatT: U.rand(10, 14) };
      return true;
    }
    return false;
  }
  function updEater(dt) {
    eaterT -= dt; eaterAsked -= dt;
    if (!eater && eaterT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) eaterT = 3;
    if (!eater && eaterT < 0) { eaterT = startEater() ? U.rand(110, 170) : eaterAsked > 0 ? 0.25 : 10; if (eater && quipCool < 0) { E.say(U.clamp(eater.x1, 80, E.w - 80), U.clamp(eater.y1, 80, E.h - 80) - 60, U.pick(['ANTEATER! Everybody act like a crumb!', 'Is that a vacuum cleaner with legs?!', 'Code brown! Giant nose at the trail!']), 2.6); quipCool = 6; } }
    const e = eater; if (!e) return; e.t += dt;
    if (e.state !== 'out' && (Math.random() < dt * 4) && !laneClear(e.x, e.y, e.x + Math.cos(e.a) * 40 * ES, e.y + Math.sin(e.a) * 40 * ES)) { e.state = 'fade'; e.tgt = null; } // icons moved into its way: it shuffles off into the long grass
    const fx = Math.cos(e.a), fy = Math.sin(e.a);
    if (e.state === 'in' || e.state === 'out') {
      const gx = e.state === 'in' ? e.x1 : e.x0, gy = e.state === 'in' ? e.y1 : e.y0, d = U.dist(e.x, e.y, gx, gy), sp = Math.min(70, d * 2 + 20);
      if (d < 2) { if (e.state === 'in') { e.state = 'eat'; e.t = 0; } else { eater = null; return; } }
      else { e.x += (gx - e.x) / d * sp * dt; e.y += (gy - e.y) / d * sp * dt; e.ph += dt * sp / 9; }
    }
    if (e.state === 'fade') { e.fade = (e.fade == null ? 1 : e.fade) - dt * 1.5; if (e.fade <= 0) { eater = null; return; } }
    e.sx = e.x + fx * 88 * ES; e.sy = e.y + fy * 88 * ES; // snout tip
    if (e.state === 'eat') {
      // tongue: shoots at the nearest ant in reach in front of the snout, every hit = one ant slurped
      if (!e.tgt || e.tgt.gone > 0) { let best = null, bd = 110; for (const a of ants) { if (a.gone > 0) continue; const d = U.dist(a.x, a.y, e.sx, e.sy); if (d < bd && ((a.x - e.sx) * fx + (a.y - e.sy) * fy) > -10) { bd = d; best = a; } } e.tgt = best; }
      const goal = e.tgt ? U.dist(e.tgt.x, e.tgt.y, e.sx, e.sy) : 10 + Math.sin(e.t * 9) * 8;
      e.tongue += (goal - e.tongue) * Math.min(1, dt * 14);
      e.ta = e.tgt ? Math.atan2(e.tgt.y - e.sy, e.tgt.x - e.sx) : e.a;
      if (e.tgt && Math.abs(e.tongue - goal) < 6) { e.tgt.gone = U.rand(5, 10); e.tgt = null; e.ate++; e.tongue *= 0.3; if (e.ate === 6 && quipCool < 0) { E.say(e.x, e.y - 40, U.pick(['Mmm. Crunchy, with a hint of picnic.', 'Six down. I could do this all day.', 'My compliments to the queen.']), 2.4); quipCool = 6; } }
      if (e.t > e.eatT) { e.state = 'out'; e.tgt = null; e.a += Math.PI; } // turn around instead of backing out
    } else e.tongue *= Math.max(0, 1 - dt * 8);
  }
  function drawEater(g, e, t) {
    g.save(); g.globalAlpha = e.fade == null ? 1 : Math.max(0, e.fade); drawEater2(g, e, t); g.restore();
  }
  // giant anteater from above: coarse grey-brown coat, the black sash edged in cream from the chest over the
  // shoulders, pale forelegs with black bands walking on curled knuckles, a long tapering snout and the huge
  // flag-like tail of long coarse hair.
  function drawEater2(g, e, t) {
    const walk = e.state !== 'eat', ph = e.ph, mv = walk ? 1 : 0;
    const COAT = '#76685a', COAT2 = '#5e5246', LIGHT = '#9a8c7a', HAIR = '#4a3f35', CREAM = '#e9e1cf', BLACK = '#1c1916';
    g.save(); g.translate(e.x, e.y); g.rotate(e.a); g.scale(ES, ES); g.lineCap = 'round'; g.lineJoin = 'round';
    const hair = (seed, n, x0, x1, w, col, len, lw) => { const r = U.rng(seed); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const x = U.lerp(x0, x1, r()), y = (r() - 0.5) * 2 * w; g.moveTo(x, y); g.quadraticCurveTo(x - len * 0.5, y * 1.05, x - len, y * 1.12 + (r() - 0.5) * 2); } g.stroke(); };
    // shadow
    g.fillStyle = 'rgba(20,40,10,.26)'; U.ellipse(g, 4, 9, 60, 22); g.fill(); U.ellipse(g, -74, 9, 34, 22); g.fill(); U.ellipse(g, 62, 8, 26, 6); g.fill();
    // the tail: a long flag of coarse hair, swaying
    g.save(); g.translate(-40, 0); g.rotate(Math.sin(t * 1.4) * 0.12 + Math.sin(ph * 0.5) * 0.05 * mv);
    g.fillStyle = HAIR; g.beginPath(); g.moveTo(4, -11); g.bezierCurveTo(-26, -30, -60, -26, -78, -10); g.quadraticCurveTo(-86, 0, -78, 10); g.bezierCurveTo(-60, 26, -26, 30, 4, 11); g.closePath(); g.fill();
    g.fillStyle = COAT2; g.beginPath(); g.moveTo(2, -7); g.bezierCurveTo(-24, -20, -54, -18, -70, -6); g.quadraticCurveTo(-74, 0, -70, 6); g.bezierCurveTo(-54, 18, -24, 20, 2, 7); g.closePath(); g.fill();
    hair(31, 46, -76, 0, 22, 'rgba(25,20,16,.55)', 14, 1.1); hair(32, 26, -70, -4, 14, 'rgba(160,146,128,.45)', 12, 0.9);
    g.restore();
    // legs: hind feet flat, fore feet on curled knuckles with pale legs and a black band
    const leg = (x, sd, phase, front) => { const s = Math.sin(ph + phase) * 7 * mv; g.save(); g.translate(x + s, sd * 15);
      if (front) { g.fillStyle = CREAM; U.ellipse(g, 2, sd * 4, 9, 6); g.fill(); g.fillStyle = BLACK; U.ellipse(g, 6, sd * 5, 3, 5.5); g.fill(); g.fillStyle = CREAM; U.ellipse(g, 11, sd * 6, 4.5, 4); g.fill(); g.strokeStyle = '#3a3028'; g.lineWidth = 1.2; for (const o of [-1.5, 0, 1.5]) { g.beginPath(); g.arc(13.5, sd * 6 + o, 1.6, -1.2, 1.2); g.stroke(); } }
      else { g.fillStyle = COAT2; U.ellipse(g, -1, sd * 4, 10, 7); g.fill(); g.fillStyle = '#3e352c'; U.ellipse(g, 5, sd * 6, 6, 4.5); g.fill(); g.strokeStyle = '#2a231c'; g.lineWidth = 1; for (const o of [-1.8, 0, 1.8]) { g.beginPath(); g.moveTo(9, sd * 6 + o); g.lineTo(11.5, sd * 6 + o); g.stroke(); } }
      g.restore(); };
    leg(22, -1, 0, true); leg(22, 1, Math.PI, true); leg(-24, -1, Math.PI, false); leg(-24, 1, 0, false);
    // body
    const body = () => { g.beginPath(); g.moveTo(32, -9); g.bezierCurveTo(20, -21, -18, -24, -40, -13); g.quadraticCurveTo(-48, 0, -40, 13); g.bezierCurveTo(-18, 24, 20, 21, 32, 9); g.closePath(); };
    const bg = g.createLinearGradient(0, -22, 0, 22); bg.addColorStop(0, COAT2); bg.addColorStop(0.45, LIGHT); bg.addColorStop(0.55, COAT); bg.addColorStop(1, COAT2); g.fillStyle = bg; body(); g.fill();
    g.save(); body(); g.clip();
    hair(e.seed || 41, 60, -46, 30, 22, 'rgba(40,32,26,.38)', 9, 1); hair((e.seed || 41) + 1, 26, -40, 24, 10, 'rgba(190,176,156,.35)', 8, 0.9);
    // the sash: black band edged with cream, running back and inward from each shoulder
    for (const sd of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.moveTo(28, sd * 24); g.quadraticCurveTo(10, sd * 10, -16, sd * 2); g.lineTo(-24, sd * 2); g.quadraticCurveTo(2, sd * 12, 18, sd * 26); g.closePath(); g.fill();
      g.fillStyle = BLACK; g.beginPath(); g.moveTo(25, sd * 24); g.quadraticCurveTo(8, sd * 11, -17, sd * 3.5); g.lineTo(-21, sd * 3.5); g.quadraticCurveTo(4, sd * 12.5, 21, sd * 25); g.closePath(); g.fill(); }
    g.restore();
    // head + the long snout (nods while walking, snuffles while it feeds)
    const nod = walk ? Math.sin(ph * 2) * 0.03 : Math.sin(t * 6) * 0.04;
    g.save(); g.translate(30, 0); g.rotate(nod);
    g.fillStyle = COAT; g.beginPath(); g.moveTo(-6, -11); g.bezierCurveTo(10, -10, 30, -4, 58, -2.4); g.lineTo(58, 2.4); g.bezierCurveTo(30, 4, 10, 10, -6, 11); g.closePath(); g.fill();
    g.fillStyle = 'rgba(200,188,170,.5)'; g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(14, -4, 34, -1.5, 56, -0.8); g.lineTo(30, 0.8); g.closePath(); g.fill(); // light down the bridge
    g.fillStyle = BLACK; U.ellipse(g, 58, 0, 2.2, 2.6); g.fill();
    g.fillStyle = COAT2; for (const sd of [-1, 1]) { U.ellipse(g, 0, sd * 10, 4.5, 3, sd * 0.5); g.fill(); g.fillStyle = '#c8b8a2'; U.ellipse(g, 0.5, sd * 10, 2, 1.3, sd * 0.5); g.fill(); g.fillStyle = COAT2; }
    g.fillStyle = '#0e0c0a'; for (const sd of [-1, 1]) { U.circle(g, 12, sd * 5.2, 1.4); g.fill(); } g.fillStyle = 'rgba(255,255,255,.6)'; for (const sd of [-1, 1]) { U.circle(g, 12.4, sd * 5.2 - 0.5, 0.45); g.fill(); }
    g.restore();
    g.restore();
    // the tongue (world space: it aims at its ant)
    if (e.tongue > 3) { const a = e.ta == null ? e.a : e.ta, L = e.tongue; g.strokeStyle = '#c84d68'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(e.sx, e.sy); g.quadraticCurveTo(e.sx + Math.cos(a) * L * 0.5 + Math.sin(t * 30) * 3, e.sy + Math.sin(a) * L * 0.5 + Math.cos(t * 30) * 3, e.sx + Math.cos(a) * L, e.sy + Math.sin(a) * L); g.stroke(); g.strokeStyle = '#ef8aa0'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#ef8aa0'; U.circle(g, e.sx + Math.cos(a) * L, e.sy + Math.sin(a) * L, 1.9); g.fill(); }
  }
  // ------------------------------------------------------------ collision. Every insect on the ground is a few circles
  // along its body; whatever is flying or mid-leap passes over. [offset along the heading, radius]
  const HULL = { scarab: [[3, 12], [-7, 10]], mantis: [[15, 8], [2, 9], [-12, 10]], locust: [[9, 8], [-4, 9], [-13, 7]], snail: [[7, 8], [-4, 11]], lady: [[0, 9]], hop: [[8, 7], [-6, 8]] };
  const PUSH = 220; // px/s: how fast anyone is shoved clear (eased, never a jump)
  function ground() {
    const out = [], add = (o, x, y, a, list) => { for (const [d, r] of list) out.push({ o, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r }); };
    for (const c of crawlers) {
      if (c.k === 'fly' || c.fade < 0.5) continue;
      if (c.hop) add(c, c.hop.x1, c.hop.y1, c.a, HULL.locust); // clear the landing spot while it is in the air
      else if (c.k === 'centi' || c.k === 'cater') for (const [x, y] of along(c, c.k === 'centi' ? 8 : 4, c.k === 'centi' ? SEG * 2 : 8.4)) out.push({ o: c, x, y, r: 7 });
      else add(c, c.x, c.y, c.a, HULL[c.k]);
    }
    for (const b of bugs) {
      if (b.k === 'lady') add(b, b.x, b.y, b.a, HULL.lady);
      else if (b.k === 'hop') { const left = b.z > 0 || b.vz > 0 ? (b.vz + Math.sqrt(b.vz * b.vz + 840 * b.z)) / 420 : 0; add(b, b.x + (b.vx || 0) * left, b.y + (b.vy || 0) * left, b.a, HULL.hop); }
    }
    return out;
  }
  function collide(dt) {
    const hulls = ground(), step = PUSH * dt, live = ants.filter((a) => !(a.gone > 0));
    // ants never share a spot (except crowding round a snack or a hill entrance, or they could not get in)
    const free = live.filter((a) => {
      const N = a.home || nest;
      return a.state === 'home' ? U.dist(a.x, a.y, N.x, N.y) > 55 : !a.target || U.dist(a.x, a.y, a.target.x, a.target.y) > 24;
    });
    for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
      const a = free[i], b = free[j], dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > 12 || Math.abs(dy) > 12) continue;
      const d = Math.hypot(dx, dy); if (d >= 12) continue;
      const k = Math.min(step, (12 - d) / 2), ux = d > 0.01 ? dx / d : 1, uy = d > 0.01 ? dy / d : 0;
      a.x -= ux * k; a.y -= uy * k; b.x += ux * k; b.y += uy * k;
    }
    // ants go round the bigger insects
    for (const a of live) for (const h of hulls) {
      const dx = a.x - h.x, dy = a.y - h.y, min = h.r + 7; if (Math.abs(dx) > min + 8 || Math.abs(dy) > min + 8) continue;
      const d = Math.hypot(dx, dy) || 0.01; if (d >= min + 8) continue;
      const out = Math.atan2(dy, dx), side = Math.sin(a.a - out) < 0 ? -1 : 1;
      if (Math.cos(a.a - out) < 0.2) a.a = U.turn(a.a, out + side * 1.5, 12 * dt); // slide past on the side it already leans to
      if (d < min) { const k = Math.min(step, min - d); a.x += dx / d * k; a.y += dy / d * k; }
    }
    for (const a of live) { a.x = U.clamp(a.x, 4, E.w - 4); a.y = U.clamp(a.y, 4, E.h - 4); }
    // ladybirds and the little grasshopper give way to the visitor and to each other, never onto an icon
    for (const b of bugs) {
      if ((b.k !== 'lady' && b.k !== 'hop') || b.z > 0) continue;
      for (const h of hulls) {
        if (h.o === b || h.o.k === 'hop' && b.k === 'lady') continue; // between those two only the grasshopper moves
        const dx = b.x - h.x, dy = b.y - h.y, d = Math.hypot(dx, dy) || 0.01, min = h.r + 10; if (d >= min) continue;
        const k = Math.min(step, min - d), x = b.x + dx / d * k, y = b.y + dy / d * k;
        if (!U.onIcon(E.icons, x, y, 14) && x > 10 && y > 10 && x < E.w - 10 && y < E.h - 10) { b.x = x; b.y = y; if (b.k === 'lady') b.a = b.ta = Math.atan2(dy, dx); else b.cool = Math.min(b.cool, 0); }
      }
    }
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) { init(); spawn(); }
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt; trailPh += dt * 60;
    const food = spots.filter((s) => !s.ic.dying);
    for (const a of ants) {
      if (a.gone > 0) { a.gone -= dt; if (a.gone <= 0) Object.assign(a, mkAnt(a.red), { gone: 0 }); continue; } // re-born at the nest
      a.ph += dt * a.sp * 0.28; a.wob += dt * 5;
      let tx, ty;
      if (a.crumb && (a.crumb.left <= 0 || !crumbs.includes(a.crumb))) { // its sugar was replaced or finished: switch to the nearest active cube
        let best = null, bd = 1e9; for (const q of crumbs) { if (q.left <= 0) continue; const d = U.dist(a.x, a.y, q.x, q.y); if (d < bd) { bd = d; best = q; } }
        a.crumb = best;
      }
      if (a.state === 'out' && a.crumb && a.crumb.left > 0) { const c = a.crumb; tx = c.x + Math.cos(a.wob * 0.3 + a.ph) * 6 * (c.left / c.n); ty = c.y + Math.sin(a.ph) * 4 * (c.left / c.n); if (c.t > 0.4 && U.dist(a.x, a.y, c.x, c.y) < 15 + 6 * c.left / c.n) { a.state = 'home'; a.carry = true; a.sugar = true; a.crumb = null; c.left--; c.bump = 1; } }
      else if (a.state === 'out') { a.crumb = null; if (!a.target || a.target.ic.dying || !spots.includes(a.target)) a.target = food.length ? U.pick(food) : null; if (a.target) { tx = a.target.x + U.rand(-6, 6) * 0; ty = a.target.y; if (U.dist(a.x, a.y, tx, ty) < 16) { a.state = 'home'; a.carry = true; a.target.bites++; if (Math.random() < 0.03 && quipCool < 0) { E.say(a.x, a.y, U.pick(['I can lift 50 times my weight. not this crumb though.', 'the queen will hear of this crumb', 'we have a mortgage on that anthill', 'picnics are just free food with extra steps']), 2.2); quipCool = 5; } } } else { tx = a.x + Math.cos(a.a) * 30; ty = a.y + Math.sin(a.a) * 30; } }
      else { const N = a.home || nest, hl = (N.holes || [[0, 0]])[a.hole || 0]; tx = N.x + hl[0]; ty = N.y + hl[1]; if (U.dist(a.x, a.y, tx, ty) < 10) { a.state = 'out'; a.carry = false; a.sugar = false; a.target = null; const c = crumbs.find((q) => q.left > 0 && q.need > 0); if (c && Math.random() < 0.7) { a.crumb = c; c.need--; } } }
      let desired = Math.atan2(ty - a.y, tx - a.x) + Math.sin(a.wob) * 0.35; a.a = U.turn(a.a, desired, 5 * dt);
      let sp = a.sp;
      if (m.power > 0.3) { const d = U.dist(a.x, a.y, m.x, m.y); if (d < 70) { a.a = U.turn(a.a, Math.atan2(a.y - m.y, a.x - m.x), 9 * dt); sp *= 1.8; } if (d < 26) { a.burn += dt; if (Math.random() < dt * 14) puffs.push({ x: a.x, y: a.y, t: 0 }); if (a.burn > 0.7) { puffs.push({ x: a.x, y: a.y, t: 0, big: true }); if (quipCool < 0) { E.say(a.x, a.y, U.pick(['tell the queen I died doing crumbs', 'focused sunlight is a war crime', 'this is why we cannot have nice picnics', 'I am sizzling. respectfully.']), 2); quipCool = 3; } Object.assign(a, mkAnt(a.red)); } } else a.burn = Math.max(0, a.burn - dt); } else a.burn = 0;
      if (a.crumb && a.crumb.t < 0.55) { const d = U.dist(a.x, a.y, a.crumb.x, a.crumb.y); if (d < 40 && a.crumb.t > 0.35) { a.a = Math.atan2(a.y - a.crumb.y, a.x - a.crumb.x); sp = 140; } } // startled by the thud, then back to it
      else if (a.crumb) sp *= 1.35; // hurrying to the sugar
      if (eater && eater.state === 'eat') { const d = U.dist(a.x, a.y, eater.sx, eater.sy); if (d < 150 && d > 40) { a.a = U.turn(a.a, Math.atan2(a.y - eater.sy, a.x - eater.sx), 6 * dt); sp *= 1.6; } }
      a.x += Math.cos(a.a) * sp * dt; a.y += Math.sin(a.a) * sp * dt; a.x = U.clamp(a.x, 4, W - 4); a.y = U.clamp(a.y, 4, H - 4);
    }
    fightT -= dt;
    if (fightT < 0) { fightT = 0.25; for (let k = 0; k < 12; k++) { const a = U.pick(ants), b = U.pick(ants); if (a.gone > 0 || b.gone > 0 || a.red === b.red || U.dist(a.x, a.y, b.x, b.y) > 14) continue; a.a = Math.atan2(a.y - b.y, a.x - b.x); b.a = a.a + Math.PI; puffs.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0.4 }); if (quipCool < 0 && Math.random() < 0.3) { E.say(a.x, a.y, U.pick(['this crumb is red territory now', 'for the queen! which one? ours.', 'get your own picnic, you black-legged fiends', 'border dispute over a bread crumb']), 2); quipCool = 6; } break; } }
    updBugs(dt); updCrawlers(dt); updEater(dt); collide(dt);
    for (let i = crumbs.length - 1; i >= 0; i--) { const c = crumbs[i]; c.t += dt; c.bump = Math.max(0, c.bump - dt * 6); if (c.t > 0.35 && !c.landed) { c.landed = true; for (let k = 0; k < 10; k++) grains.push({ x: c.x, y: c.y, vx: U.rand(-60, 60), vy: U.rand(-50, 10), t: 0 }); }
      if (c.left <= 0) { c.fade = (c.fade || 0) + dt; if (c.fade > 0.4) { crumbs.splice(i, 1); if (quipCool < 1) { E.say(c.x, c.y - 30, U.pick(['sugar secured. the queen is pleased.', 'best picnic ever', 'we are going to need a bigger anthill']), 2); quipCool = 6; } } } }
    for (let i = grains.length - 1; i >= 0; i--) { const q = grains[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 5; q.vy *= 1 - dt * 5; if (q.t > 1.2) grains.splice(i, 1); }
    for (let i = puffs.length - 1; i >= 0; i--) { puffs[i].t += dt; puffs[i].y -= 18 * dt; if (puffs[i].t > 0.9) puffs.splice(i, 1); }
    for (const s of spots) if (s.bites > 25) { s.bites = 0; }
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const s of spots) { const k = U.clamp(s.ic.grow, 0, 1); if (k < 0.1) continue; const f = FOOD[s.kind], z = f.size * 1.08; g.save(); g.translate(s.x, s.y); g.scale(k, k); g.rotate(Math.sin(t * 0.4 + s.x) * 0.05); g.drawImage(f.c, -z / 2, -z / 2, z, z); g.restore(); }
    drawCrumbs(g, t);
    drawAnts(g);
    drawCrawlers(g, t);
    if (eater) drawEater(g, eater, t);
    drawBugs(g, t);
    for (const p of puffs) { g.fillStyle = `rgba(90,90,90,${0.6 * (1 - p.t / 0.9)})`; U.circle(g, p.x, p.y, (p.big ? 7 : 3) + p.t * 8); g.fill(); }
    if (m.power > 0.05) { // magnifying glass
      g.save(); g.translate(m.x, m.y); g.globalAlpha = m.power; g.strokeStyle = '#6b4a2b'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 20); g.lineTo(56, 56); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; U.circle(g, 0, 0, 26); g.fill(); g.strokeStyle = '#d4a017'; g.lineWidth = 5; U.circle(g, 0, 0, 26); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 19, 3.6, 4.6); g.stroke();
      U.glow(g, 0, 0, 34, 'rgba(255,240,120,A)', 0.6); g.fillStyle = '#fff6c0'; U.circle(g, 0, 0, 4 + Math.sin(t * 20) * 1); g.fill(); g.restore(); }
  }
  // a sugar cube seen from above at a slight angle: top face, two shaded sides, sparkling grains; it shrinks as it is carried off
  function drawCrumbs(g, t) {
    for (const q of grains) { g.fillStyle = `rgba(255,255,255,${0.9 * (1 - q.t / 1.2)})`; g.fillRect(q.x - 1, q.y - 1, 2, 2); }
    for (const c of crumbs) {
      const fall = c.t < 0.35 ? 1 - c.t / 0.35 : 0, k = (0.45 + 0.55 * c.left / c.n) * (1 - (c.fade || 0) / 0.4), z = 14 * k, h = fall * fall * 180, sq = c.landed && c.t < 0.5 ? 1 - Math.sin((c.t - 0.35) / 0.15 * Math.PI) * 0.18 : 1;
      if (k <= 0.02) continue;
      g.fillStyle = `rgba(40,25,10,${0.28 * (1 - fall * 0.6)})`; U.ellipse(g, c.x + 4 + h * 0.1, c.y + z * 0.6, z * (1.3 - fall * 0.4), z * 0.55); g.fill();
      g.save(); g.translate(c.x, c.y - h + c.bump * 1.5); g.rotate(c.rot); g.scale(1 / sq * (1 - c.bump * 0.05), sq);
      g.fillStyle = '#c9d2de'; g.beginPath(); g.moveTo(-z, -z * 0.3); g.lineTo(z, -z * 0.3); g.lineTo(z, z * 0.7); g.lineTo(-z, z * 0.7); g.fill();        // front side
      g.fillStyle = '#e4e9f0'; g.beginPath(); g.moveTo(z, -z * 0.3); g.lineTo(z * 1.35, -z * 0.75); g.lineTo(z * 1.35, z * 0.25); g.lineTo(z, z * 0.7); g.fill(); // right side
      g.fillStyle = '#fbfdff'; g.beginPath(); g.moveTo(-z, -z * 0.3); g.lineTo(-z * 0.65, -z * 0.75); g.lineTo(z * 1.35, -z * 0.75); g.lineTo(z, -z * 0.3); g.fill(); // top
      g.fillStyle = 'rgba(150,165,190,.55)'; for (let i = 0; i < 7; i++) { const gx = ((i * 37) % 17) / 17 * 1.8 - 0.9, gy = ((i * 23) % 11) / 11; g.fillRect(gx * z, -z * 0.2 + gy * z * 0.8, 1.6, 1.6); }
      if (c.left < c.n) { g.fillStyle = '#c9d2de'; g.beginPath(); g.arc(z * 0.6, -z * 0.3, z * 0.35 * (1 - c.left / c.n) + 1, 0, Math.PI); g.fill(); } // bitten corner
      const tw = Math.sin(t * 6 + c.rot * 9); if (tw > 0.6) { g.fillStyle = `rgba(255,255,255,${(tw - 0.6) * 2.5})`; g.fillRect(z * 0.4, -z * 0.62, 2, 2); }
      g.restore();
    }
  }
  function click(x, y) {
    if (U.onIcon(E.icons, x, y, 6)) return; // selecting an icon stays quiet
    if (crumbs.length >= 3) crumbs.shift();
    const c = { x, y, t: 0, n: 12, left: 12, need: 0, bump: 0, rot: U.rand(-0.25, 0.25), landed: false }; crumbs.push(c);
    const pool = ants.filter((a) => !(a.gone > 0) && !a.crumb).sort((p, q) => U.dist(p.x, p.y, x, y) - U.dist(q.x, q.y, x, y)).slice(0, 12);
    for (const a of pool) { a.crumb = c; a.state = 'out'; a.carry = false; a.sugar = false; a.target = null; }
    c.need = c.n - pool.length; // the rest get recruited as they come out of the nest
    if (quipCool < 1) { E.say(x, y - 40, U.pick(['SUGAR! everybody, SUGAR!', 'it fell from the sky. it is a sign.', 'form a line, form a line!']), 1.8); quipCool = 4; }
  }
  return { dbg: () => ({ bugs, crawlers, ants, spots, nest, nest2, eater, blankets, summon(k) { if (k === 'anteater') { eaterT = 0; eaterAsked = 8; } else if (KIT[k]) visit(k); } }), update, draw, click, resize() { init(); spawn(); terrain.tick(); } };
};

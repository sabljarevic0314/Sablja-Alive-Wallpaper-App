'use strict';
// LAVA WORLD - icons become glowing obsidian plateaus floating in a sea of magma. Fire imps hop between
// them, magma blobs bob in the lava, a dragon flies over. Cursor is an ice orb that crusts the lava
// (and freezes imps mid-hop); click makes a volcano erupt.
Modes.lava = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.2 + 22;
  let tile = null, vig = null, bgKey = '', imps = [], blobs = [], embers = [], steam = [], crust = [], cracks = [], spots = [], dragon = null, shock = [], quipCool = 6, dragT = 15, crustT = 0;

  function makeBg() { bgKey = E.w + 'x' + E.h;
    tile = U.cache(400, 400, (g) => { const gr = g.createLinearGradient(0, 0, 400, 400); gr.addColorStop(0, '#d8330f'); gr.addColorStop(1, '#ff7a1a'); g.fillStyle = gr; g.fillRect(0, 0, 400, 400); const r = U.rng(5);
      for (let i = 0; i < 26; i++) { const x = r() * 400, y = r() * 400, rad = 20 + r() * 50; for (const ox of [-400, 0, 400]) for (const oy of [-400, 0, 400]) { U.blob(g, x + ox, y + oy, rad, i * 31, 0.4, 14); g.fillStyle = i % 3 ? 'rgba(120,24,8,.3)' : 'rgba(255,200,60,.3)'; g.fill(); } } g.strokeStyle = 'rgba(255,230,120,.45)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { let x = r() * 400, y = r() * 400; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); } });
    vig = U.vignette(E.w, E.h, 0.4, 0.6, '30,0,0'); }
  function newBlob() { return { x: Math.random() * E.w, y: Math.random() * E.h, a: Math.random() * TAU, ph: Math.random() * 6, s: U.rand(0.7, 1.3), frz: 0 }; }
  function init() { makeBg(); blobs = Array.from({ length: 7 }, newBlob); imps = Array.from({ length: 6 }, () => ({ x: -99, y: -99, state: 'sit', wait: U.rand(1, 5), fx: 0, fy: 0, tx: 0, ty: 0, t: 0, jumpH: 0, spot: null, init: false, frz: 0, ph: Math.random() * 6, a: 0 })); }
  init();

  function build(g, icons, H) {
    const D = (c, s, ox = 0, oy = 0) => (t) => { t.translate(ox, oy); U.drawUnion(t, icons, rOf, GAP, c, s, 0.22); };
    H.layer(0.75, D('#ff8a1f', 1.4), 20); H.layer(1, D('#7a2a10', 1.1)); H.layer(1, D('#2a2230', 1.03)); H.layer(1, D('#3b3244', 0.9)); H.layer(0.5, D('#52475c', 0.7), 3);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (const ic of icons) { const r = U.rng(ic.seed), R = rOf(ic); for (let i = 0; i < 24; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.9, x = ic.cx + Math.cos(a) * d, y = ic.cy + Math.sin(a) * d; if (U.insideUnion(icons, rOf, x, y, 0.9)) { U.ellipse(g, x, y, 4 + r() * 5, 3 + r() * 3, r() * 3); g.fill(); } } }
    cracks = []; spots = [];
    for (const ic of icons) { const r = U.rng(ic.seed + 7), R = rOf(ic); for (let k = 0; k < 4; k++) { let a = r() * TAU, x = ic.cx + Math.cos(a) * R * 0.3, y = ic.cy + Math.sin(a) * R * 0.3; const pts = [[x, y]]; for (let q = 0; q < 5; q++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * R * 0.15; y += Math.sin(a) * R * 0.15; if (!U.insideUnion(icons, rOf, x, y, 0.85)) break; pts.push([x, y]); } if (pts.length > 2) cracks.push(pts); }
      for (let i = 0; i < 6; i++) { const a = r() * TAU, d = R * (0.55 + r() * 0.5), x = ic.cx + Math.cos(a) * d, y = ic.cy + Math.sin(a) * d; if (U.onIcon(icons, x, y, -6) || !U.insideUnion(icons, rOf, x, y, 1.0)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 36)) continue; spots.push({ x, y, ic, kind: ['vent', 'skull', 'tree', 'crystal', 'sit', 'sit'][(r() * 6) | 0], ph: r() * 6 }); } }
  }
  const terrain = U.terrain(E, build);

  function drawImp(g, p) { const jh = p.jumpH, fr = p.frz > 0; g.save(); g.translate(p.x, p.y); if (jh > 0) { g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 5, 9, 9, 6); g.fill(); g.translate(0, -jh * 20); } else { g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 3, 4, 11, 8); g.fill(); } g.rotate(p.a);
    g.fillStyle = fr ? '#7fd0ff' : '#ff5a1f'; U.ellipse(g, 0, 0, 10, 8); g.fill(); g.fillStyle = fr ? '#bfe9ff' : '#ff8a3d'; U.ellipse(g, 1, 0, 7, 5); g.fill(); g.fillStyle = fr ? '#5aaee0' : '#ffd23f'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(8, sd * 3); g.lineTo(14, sd * 7); g.lineTo(10, sd * 1); g.fill(); } g.fillStyle = '#fff'; U.circle(g, 7, -3, 2.2); g.fill(); U.circle(g, 7, 3, 2.2); g.fill(); g.fillStyle = '#000'; U.circle(g, 7.6, -3, 1); g.fill(); U.circle(g, 7.6, 3, 1); g.fill(); g.strokeStyle = fr ? '#5aaee0' : '#c43a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-16, 6 * Math.sin(E.time * 6 + p.ph), -21, 2 * Math.cos(E.time * 5)); g.stroke(); g.restore(); }
  function drawDragon(g, d) { const f = Math.sin(E.time * 6), dir = d.dir; for (const [ox, oy, sh] of [[70, 100, true], [0, 0, false]]) { g.save(); g.translate(d.x + ox, d.y + oy); g.scale(dir, 1); const col = sh ? 'rgba(0,0,0,.28)' : '#8b1a2b'; g.fillStyle = col;
      g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-80 - f * 10, -90 - f * 25, -20, -120 - f * 20); g.quadraticCurveTo(-30, -50, 16, -14); g.fill(); g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-80 - f * 10, 90 + f * 25, -20, 120 + f * 20); g.quadraticCurveTo(-30, 50, 16, 14); g.fill();
      U.ellipse(g, 0, 0, 52, 14); g.fill(); g.beginPath(); g.moveTo(-50, 0); g.quadraticCurveTo(-96, 12 * Math.sin(E.time * 2), -130, 4 * Math.sin(E.time * 2 + 1)); g.lineTo(-50, 5); g.fill(); if (!sh) { U.circle(g, 56, 0, 13); g.fill(); g.fillStyle = '#d63a4b'; U.ellipse(g, 0, 0, 40, 8); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(52, -8); g.lineTo(64, -16); g.lineTo(60, -6); g.fill(); g.beginPath(); g.moveTo(52, 8); g.lineTo(64, 16); g.lineTo(60, 6); g.fill(); g.fillStyle = '#ffee58'; U.circle(g, 60, -5, 2.4); g.fill(); U.circle(g, 60, 5, 2.4); g.fill(); } g.restore(); } }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h, t = E.time; quipCool -= dt;
    for (const p of imps) {
      if (!spots.length) continue; if (!p.init) { p.spot = U.pick(spots); p.x = p.spot.x; p.y = p.spot.y; p.init = true; }
      if (p.frz > 0) { p.frz -= dt; continue; } p.t += dt;
      if (m.power > 0.3 && U.dist(p.x, p.y, m.x, m.y) < 60) { p.frz = 2.2; if (quipCool < 0) { E.say(p.x, p.y, U.pick(['WHO TURNED OFF THE HEAT?!', 'brrr?!', 'ice. ICE. I hate ice.']), 2.4); quipCool = 5; } continue; }
      if (p.state === 'sit') { p.wait -= dt; if (p.wait < 0 && spots.length > 1) { const near = spots.filter((s) => s !== p.spot && U.dist(s.x, s.y, p.x, p.y) < 330 && U.dist(s.x, s.y, p.x, p.y) > 30), d = near.length ? U.pick(near) : U.pick(spots); p.fx = p.x; p.fy = p.y; p.tx = d.x; p.ty = d.y; p.dest = d; p.state = 'jump'; p.t = 0; p.a = Math.atan2(p.ty - p.fy, p.tx - p.fx); } }
      else { const q = Math.min(1, p.t / 0.6); p.x = U.lerp(p.fx, p.tx, q); p.y = U.lerp(p.fy, p.ty, q); p.jumpH = Math.sin(q * Math.PI); if (q >= 1) { p.state = 'sit'; p.jumpH = 0; p.spot = p.dest; p.wait = U.rand(2, 6); for (let k = 0; k < 5; k++) embers.push({ x: p.x, y: p.y, vx: U.rand(-30, 30), vy: U.rand(-60, -10), t: 0 }); } }
    }
    for (const b of blobs) { b.ph += dt; b.a += U.rand(-1, 1) * dt; b.x += Math.cos(b.a) * 14 * dt; b.y += Math.sin(b.a) * 14 * dt; if (m.power > 0.3) { const d = U.dist(b.x, b.y, m.x, m.y); if (d < 140) { b.x += ((b.x - m.x) / d) * 90 * dt; b.y += ((b.y - m.y) / d) * 90 * dt; } } if (b.x < -20) b.x = W + 10; if (b.x > W + 20) b.x = -10; if (b.y < -20) b.y = H + 10; if (b.y > H + 20) b.y = -10; }
    for (const s of spots) if (s.kind === 'vent' && Math.random() < dt * 3) steam.push({ x: s.x, y: s.y, t: 0, hot: true });
    dragT -= dt; if (!dragon && dragT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; dragon = { x: dir > 0 ? -200 : W + 200, y: U.rand(H * 0.2, H * 0.8), dir, vy: U.rand(-12, 12), fire: 0 }; E.say(dir > 0 ? 80 : W - 80, dragon.y - 60, 'ROAR (it\'s just a screensaver)', 3); }
    if (dragon) { dragon.x += dragon.dir * 150 * dt; dragon.y += dragon.vy * dt; dragon.fire += dt; if (dragon.fire % 4 < 1.4) for (let k = 0; k < 3; k++) embers.push({ x: dragon.x + dragon.dir * 70, y: dragon.y, vx: dragon.dir * U.rand(120, 260), vy: U.rand(-30, 30), t: 0, big: true }); if (dragon.x < -300 || dragon.x > W + 300) { dragon = null; dragT = U.rand(35, 70); } }
    crustT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 30 && crustT < 0) { crust.push({ x: m.x, y: m.y, t: 0 }); steam.push({ x: m.x, y: m.y, t: 0 }); crustT = 0.06; }
    for (let i = crust.length - 1; i >= 0; i--) { crust[i].t += dt; if (crust[i].t > 4) crust.splice(i, 1); }
    for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += (e.big ? 0 : 40) * dt; if (e.t > (e.big ? 0.9 : 1.2)) embers.splice(i, 1); }
    for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.t += dt; s.y -= 22 * dt; s.x += Math.sin(s.t * 3) * 6 * dt; if (s.t > 1.6) steam.splice(i, 1); }
    for (let i = shock.length - 1; i >= 0; i--) { shock[i].r += dt * 600; shock[i].a -= dt * 1.3; if (shock[i].a <= 0) shock.splice(i, 1); }
    if (Math.random() < dt * 8) embers.push({ x: Math.random() * W, y: H + 5, vx: U.rand(-10, 10), vy: -U.rand(30, 70), t: 0 });
    updMons(dt);
  }
  // ------------------------------------------------------------ occasional lava monsters
  let mons = [], monT = 10, sals = null, bombs = [];
  function lavaPoint() { for (let i = 0; i < 40; i++) { const x = U.rand(120, E.w - 120), y = U.rand(120, E.h - 120); if (!U.onIcon(E.icons, x, y, 110)) return [x, y]; } return [E.w / 2, E.h / 2]; }
  function spawnMon() {
    const k = U.pick(['golem', 'serpent', 'phoenix', 'kraken', 'bombs', 'golem', 'serpent']), W = E.w, H = E.h;
    if (k === 'golem') { const [x, y] = lavaPoint(); mons.push({ k, x, y, t: 0, dur: 13 }); E.say(x, y - 90, U.pick(['I AM MADE OF FLOOR', 'who stepped on me', 'HOT TAKE INCOMING']), 3); }
    else if (k === 'serpent') { const [x, y] = lavaPoint(), a = Math.random() * TAU; mons.push({ k, x, y, a, t: 0, dur: 5.5, len: 380 }); }
    else if (k === 'phoenix') { const dir = Math.random() < 0.5 ? 1 : -1; mons.push({ k, x: dir > 0 ? -150 : W + 150, y: U.rand(H * 0.15, H * 0.75), dir, t: 0, dur: 99 }); E.say(dir > 0 ? 100 : W - 100, mons[mons.length - 1].y - 50, 'reborn. again. ugh.', 2.5); }
    else if (k === 'kraken') { const ic = U.pick(E.icons.filter((i) => i.grow > 0.5)); if (!ic) return; const a = Math.random() * TAU; mons.push({ k, x: ic.cx + Math.cos(a) * 150, y: ic.cy + Math.sin(a) * 150, a: a + Math.PI, t: 0, dur: 8, ph: Math.random() * 9 }); }
    else { for (let i = 0; i < 7; i++) bombs.push({ x: U.rand(60, W - 60), y: U.rand(60, H - 60), t: -i * 0.35 - Math.random() * 0.3, dur: 1.4 }); }
  }
  function updMons(dt) {
    const W = E.w, m = E.mouse;
    monT -= dt; if (monT < 0) { monT = U.rand(14, 30); spawnMon(); }
    for (let i = mons.length - 1; i >= 0; i--) {
      const o = mons[i]; o.t += dt;
      if (o.k === 'phoenix') { o.x += o.dir * 190 * dt; o.y += Math.sin(o.t * 1.4) * 40 * dt; for (let k = 0; k < 2; k++) embers.push({ x: o.x - o.dir * 20, y: o.y + U.rand(-14, 14), vx: -o.dir * U.rand(30, 90), vy: U.rand(-20, 20), t: 0, big: k === 0 }); if (o.x < -250 || o.x > W + 250) mons.splice(i, 1); continue; }
      if (o.k === 'golem' && m.power > 0.3 && U.dist(m.x, m.y, o.x, o.y) < 90 && !o.cold) { o.cold = 1; o.t = Math.max(o.t, o.dur - 2.2); E.say(o.x, o.y - 80, 'COLD!! COLD!!', 1.8); }
      if (o.k === 'golem' && Math.random() < dt * 6) embers.push({ x: o.x + U.rand(-30, 30), y: o.y + U.rand(-20, 20), vx: U.rand(-20, 20), vy: U.rand(-60, -20), t: 0 });
      if (o.t > o.dur) mons.splice(i, 1);
    }
    for (let i = bombs.length - 1; i >= 0; i--) { const b = bombs[i]; b.t += dt; if (b.t >= b.dur) { shock.push({ x: b.x, y: b.y, r: 6, a: 0.7 }); for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, v = U.rand(40, 180); embers.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, big: k % 3 === 0 }); } bombs.splice(i, 1); } }
    // salamanders basking on the plateaus
    if (!sals && spots.length) sals = Array.from({ length: 3 }, () => { const s = U.pick(spots); return { x: s.x, y: s.y, a: Math.random() * TAU, tx: s.x, ty: s.y, ph: Math.random() * 6, wait: U.rand(1, 5) }; });
    if (sals) for (const s of sals) { s.wait -= dt; const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy); if (d > 4) { s.a = U.turn(s.a, Math.atan2(dy, dx), 5 * dt); s.x += Math.cos(s.a) * 30 * dt; s.y += Math.sin(s.a) * 30 * dt; s.ph += dt * 10; } else if (s.wait < 0 && spots.length) { const near = spots.filter((q) => U.dist(q.x, q.y, s.x, s.y) < 160); const q = near.length ? U.pick(near) : U.pick(spots); s.tx = q.x; s.ty = q.y; s.wait = U.rand(3, 9); } }
  }
  function drawMons(g, t) {
    if (sals) for (const s of sals) { g.save(); g.translate(s.x, s.y); g.rotate(s.a); const w = Math.sin(s.ph) * 0.4; g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 2, 3, 14, 5); g.fill();
      g.strokeStyle = '#ff6a1a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-16, w * 10, -24, w * 6); g.stroke();
      g.lineWidth = 2; for (const [x, sd] of [[5, -1], [5, 1], [-5, -1], [-5, 1]]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + Math.sin(s.ph + x) * 3, sd * 7); g.stroke(); }
      g.fillStyle = '#ff7b2a'; U.ellipse(g, 0, 0, 10, 4); g.fill(); U.ellipse(g, 11, 0, 5, 3.6); g.fill(); g.fillStyle = '#2a0a05'; for (const x of [-4, 0, 4]) { U.circle(g, x, 0, 1.3); g.fill(); } g.fillStyle = '#ffd23f'; U.circle(g, 13, -2, 1); g.fill(); U.circle(g, 13, 2, 1); g.fill(); g.restore(); }
    for (const b of bombs) { if (b.t < 0) continue; const p = b.t / b.dur, h = (1 - p) * 300; g.fillStyle = `rgba(0,0,0,${0.15 + p * 0.3})`; U.circle(g, b.x, b.y, 4 + p * 8); g.fill(); g.fillStyle = '#3a2a2a'; U.circle(g, b.x + h * 0.3, b.y - h, 9); g.fill(); g.fillStyle = '#ff8a1a'; U.circle(g, b.x + h * 0.3 - 2, b.y - h - 2, 4); g.fill(); g.strokeStyle = 'rgba(255,140,40,.4)'; g.lineWidth = 6; g.beginPath(); g.moveTo(b.x + h * 0.3, b.y - h); g.lineTo(b.x + h * 0.3 + 20, b.y - h - 60); g.stroke(); }
    for (const o of mons) {
      if (o.k === 'golem') {
        const rise = U.smooth(U.clamp(Math.min(o.t / 2.2, (o.dur - o.t) / 2), 0, 1)), sw = Math.sin(o.t * 2) * 0.1;
        g.save(); g.translate(o.x, o.y);
        g.strokeStyle = `rgba(255,200,90,${0.6 * (1 - rise * 0.5)})`; g.lineWidth = 4; U.circle(g, 0, 0, 40 + Math.sin(o.t * 6) * 4 + rise * 20); g.stroke();
        g.scale(rise, rise); g.rotate(sw);
        for (const sd of [-1, 1]) { g.save(); g.rotate(sd * (0.5 + Math.sin(o.t * 1.5 + sd) * 0.25)); g.fillStyle = '#2b2026'; U.blob(g, sd * 52, 0, 20, 7 + sd, 0.3, 10); g.fill(); g.fillStyle = '#3d2e34'; U.blob(g, sd * 66, 4, 15, 9 + sd, 0.35, 10); g.fill(); g.restore(); }
        g.fillStyle = '#251b20'; U.blob(g, 0, 0, 40, 5, 0.25, 16); g.fill(); g.fillStyle = '#3a2c31'; U.blob(g, -5, -6, 30, 6, 0.3, 14); g.fill();
        g.strokeStyle = `rgba(255,${140 + Math.sin(o.t * 5) * 60},40,.95)`; g.lineWidth = 2.5; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { const a = k * 1.05; g.beginPath(); g.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); g.lineTo(Math.cos(a + 0.3) * 22, Math.sin(a + 0.3) * 22); g.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); g.stroke(); }
        g.fillStyle = '#1b1418'; U.blob(g, 0, -22, 16, 3, 0.2, 10); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, -6, -26, 3); g.fill(); U.circle(g, 6, -26, 3); g.fill(); U.glow(g, 0, -26, 18, 'rgba(255,200,60,A)', 0.6);
        g.restore();
      } else if (o.k === 'serpent') {
        const p = o.t / o.dur, n = 16;
        for (let i = 0; i < n; i++) { const f = i / (n - 1), u = p * 1.6 - f * 0.6; if (u < 0 || u > 1) continue; const h = Math.sin(u * Math.PI), x = o.x + Math.cos(o.a) * (u - 0.5) * o.len + Math.cos(o.a + 1.57) * Math.sin(u * 5) * 30, y = o.y + Math.sin(o.a) * (u - 0.5) * o.len + Math.sin(o.a + 1.57) * Math.sin(u * 5) * 30, r = (i === 0 ? 20 : 17 - f * 9) * (0.4 + h * 0.6);
          g.fillStyle = `rgba(0,0,0,${0.25 * h})`; U.circle(g, x + 10 * h, y + 12 * h, r); g.fill();
          g.fillStyle = i === 0 ? '#5a1a10' : i % 2 ? '#7a2414' : '#93301a'; U.circle(g, x, y - h * 18, r); g.fill(); g.fillStyle = 'rgba(255,150,50,.55)'; U.circle(g, x - r * 0.2, y - h * 18 - r * 0.3, r * 0.45); g.fill();
          if (i === 0) { g.fillStyle = '#ffd23f'; U.circle(g, x - 6, y - h * 18 - 6, 3.4); g.fill(); U.circle(g, x + 6, y - h * 18 - 6, 3.4); g.fill(); g.fillStyle = '#111'; g.fillRect(x - 6.5, y - h * 18 - 9, 1.2, 6); g.fillRect(x + 5.5, y - h * 18 - 9, 1.2, 6); }
          if (u < 0.08 || u > 0.92) { g.strokeStyle = 'rgba(255,200,90,.6)'; g.lineWidth = 3; U.circle(g, x, y, r * 1.5); g.stroke(); } }
      } else if (o.k === 'phoenix') {
        g.save(); g.translate(o.x, o.y); g.scale(o.dir, 1); const f = Math.sin(o.t * 9);
        g.globalCompositeOperation = 'lighter'; U.glow(g, 0, 0, 80, 'rgba(255,120,30,A)', 0.5); g.globalCompositeOperation = 'source-over';
        for (const sd of [-1, 1]) { g.fillStyle = sd < 0 ? '#ff8a1a' : '#ffb02e'; g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(-10, sd * (40 + f * 18), -46, sd * (54 + f * 26)); g.quadraticCurveTo(-24, sd * 20, -16, sd * 4); g.closePath(); g.fill(); g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(2, 0); g.quadraticCurveTo(-10, sd * (24 + f * 10), -30, sd * (32 + f * 14)); g.quadraticCurveTo(-16, sd * 12, -10, sd * 2); g.closePath(); g.fill(); }
        g.fillStyle = '#ff5a1a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-40, (k - 1) * 10 + Math.sin(o.t * 6 + k) * 6, -72 - k * 6, (k - 1) * 16); g.quadraticCurveTo(-40, (k - 1) * 4, -14, 0); g.fill(); }
        g.fillStyle = '#ffcf33'; U.ellipse(g, 0, 0, 18, 7); g.fill(); U.circle(g, 18, 0, 6.5); g.fill(); g.fillStyle = '#ff7b00'; g.beginPath(); g.moveTo(23, -2); g.lineTo(31, 0); g.lineTo(23, 2); g.fill(); g.fillStyle = '#2a0a05'; U.circle(g, 20, -2.5, 1.3); g.fill(); U.circle(g, 20, 2.5, 1.3); g.fill();
        g.restore();
      } else if (o.k === 'kraken') {
        const p = o.t / o.dur, reach = Math.sin(Math.min(1, p * 1.3) * Math.PI) * 120, n = 14;
        g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.strokeStyle = 'rgba(255,200,90,.5)'; g.lineWidth = 3; U.ellipse(g, 0, 0, 28, 18); g.stroke(); g.lineCap = 'round';
        let x = 0, y = 0, ang = 0; for (let i = 0; i < n; i++) { const f = i / n, nx = x + Math.cos(ang) * reach / n, ny = y + Math.sin(ang) * reach / n; g.strokeStyle = i % 2 ? '#5a1830' : '#6e1f3b'; g.lineWidth = 22 * (1 - f * 0.85); g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); if (i > 2 && i % 2 === 0) { g.fillStyle = '#ff9a6b'; U.circle(g, nx, ny + 5 * (1 - f), 2.5 * (1 - f) + 1); g.fill(); } x = nx; y = ny; ang += Math.sin(o.t * 2 + i * 0.5 + o.ph) * 0.25 + f * 0.12; }
        g.restore();
      }
    }
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    const o1 = (t * 14) % 400, o2 = 400 - ((t * 9) % 400);
    for (let x = -400 + o1; x < W; x += 400) for (let y = -400; y < H; y += 400) g.drawImage(tile, x, y + (t * 5) % 400);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22; for (let x = -400 + o2; x < W; x += 400) for (let y = -400; y < H; y += 400) g.drawImage(tile, x, y - (t * 7) % 400); g.restore();
    for (const b of blobs) { const p = (Math.sin(b.ph * 1.5) + 1) / 2; if (p < 0.25) continue; g.fillStyle = `rgba(255,${130 + p * 80},40,${0.8 * p})`; U.circle(g, b.x, b.y, 14 * b.s * p + 4); g.fill(); g.fillStyle = `rgba(255,235,150,${p})`; U.circle(g, b.x - 3, b.y - 3, 4 * b.s * p); g.fill(); if (p > 0.7) { g.fillStyle = '#2a0a05'; U.circle(g, b.x - 4, b.y, 2); g.fill(); U.circle(g, b.x + 4, b.y, 2); g.fill(); } }
    for (const c of crust) { const a = Math.min(1, (4 - c.t) / 1.5) * 0.9; g.fillStyle = `rgba(30,26,40,${a})`; U.circle(g, c.x, c.y, 18); g.fill(); g.fillStyle = `rgba(80,95,125,${a * 0.5})`; U.circle(g, c.x - 3, c.y - 3, 9); g.fill(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    const pulse = 0.55 + 0.35 * Math.sin(t * 2); g.lineCap = 'round'; g.lineJoin = 'round'; for (const pts of cracks) { g.strokeStyle = `rgba(255,120,30,${pulse * 0.35})`; g.lineWidth = 7; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.strokeStyle = `rgba(255,210,90,${pulse})`; g.lineWidth = 2.2; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
    for (const s of spots) { const k = U.clamp(s.ic.grow, 0, 1); if (k < 0.1) continue; g.save(); g.translate(s.x, s.y); g.scale(k, k);
      if (s.kind === 'vent') { g.fillStyle = '#1a1520'; U.circle(g, 0, 0, 11); g.fill(); g.fillStyle = `rgba(255,${100 + 60 * pulse},30,.9)`; U.circle(g, 0, 0, 7); g.fill(); }
      else if (s.kind === 'skull') { g.fillStyle = '#ebe2cc'; U.circle(g, 0, 0, 9); g.fill(); g.fillStyle = '#111'; U.circle(g, -3, -1, 2.2); g.fill(); U.circle(g, 3, -1, 2.2); g.fill(); g.fillRect(-3, 4, 6, 2); }
      else if (s.kind === 'tree') { g.strokeStyle = '#120d14'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = i * 1.3 + s.ph; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a) * 20 + Math.cos(a + 1) * 6, Math.sin(a) * 20 + Math.sin(a + 1) * 6); g.stroke(); } }
      else if (s.kind === 'crystal') { for (let i = 0; i < 4; i++) { const a = i * 1.7 + s.ph; g.fillStyle = i % 2 ? '#ff4d6d' : '#ff8fab'; g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -3); g.lineTo(5, -16 + i * 2); g.lineTo(9, -3); g.fill(); g.restore(); } U.glow(g, 0, 0, 22, 'rgba(255,80,110,A)', 0.4); }
      g.restore(); }
    drawMons(g, t);
    for (const p of imps) if (p.init) drawImp(g, p);
    g.fillStyle = 'rgba(210,220,240,.5)'; for (const s of steam) { g.globalAlpha = 0.5 * (1 - s.t / 1.6); U.circle(g, s.x, s.y, 4 + s.t * 9); g.fill(); } g.globalAlpha = 1;
    if (dragon) drawDragon(g, dragon);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const e of embers) { const a = 1 - e.t / (e.big ? 0.9 : 1.2); g.fillStyle = e.big ? `rgba(255,${120 + 80 * a},30,${a})` : `rgba(255,170,60,${a})`; U.circle(g, e.x, e.y, e.big ? 8 * a + 2 : 2); g.fill(); } g.restore();
    for (const s of shock) { g.strokeStyle = `rgba(255,170,60,${s.a})`; g.lineWidth = 10 * s.a; U.circle(g, s.x, s.y, s.r); g.stroke(); }
    g.drawImage(vig, 0, 0, W, H);
    if (m.power > 0.05) { g.globalAlpha = m.power; U.glow(g, m.x, m.y, 60, 'rgba(120,210,255,A)', 0.6); g.fillStyle = '#bfe9ff'; U.circle(g, m.x, m.y, 11); g.fill(); g.fillStyle = '#fff'; U.circle(g, m.x - 3, m.y - 3, 4); g.fill(); g.strokeStyle = '#7fd0ff'; g.lineWidth = 2; U.circle(g, m.x, m.y, 14 + Math.sin(t * 6) * 2); g.stroke(); g.globalAlpha = 1; }
  }
  function click(x, y) { shock.push({ x, y, r: 10, a: 1 }); for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, v = U.rand(60, 320); embers.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, big: i % 3 === 0 }); } for (const p of imps) if (p.init && p.state === 'sit' && U.dist(p.x, p.y, x, y) < 260) p.wait = 0; E.say(x, y, U.pick(['ERUPTION!', 'the floor is lava (literally)', 'volcano go boom']), 2); }
  return { update, draw, click, resize() { init(); terrain.tick(); } };
};

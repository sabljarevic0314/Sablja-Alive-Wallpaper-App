'use strict';
// ANT PICNIC - every icon group sits on one ROUND gingham picnic blanket loaded with snacks. An army of ants marches
// from the nest to the food and back, carrying crumbs. Cursor is a magnifying glass (the cruel kind),
// click is a giant stomping shoe.
Modes.ants = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.15 + 20;
  let bugs = [], bg = null, bgKey = '', ants = [], spots = [], puffs = [], nest = { x: 0, y: 0 }, stomp = null, quipCool = 5, trailPh = 0;

  const FOOD = {
    cake: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 4, 5, 20); g.fill(); g.fillStyle = '#f5d7a1'; U.circle(g, 0, 0, 19); g.fill(); g.fillStyle = '#ff8fb8'; U.circle(g, 0, 0, 16); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 10; i++) { U.circle(g, Math.cos(i * 0.63) * 14, Math.sin(i * 0.63) * 14, 3); g.fill(); } g.fillStyle = '#e63946'; U.circle(g, 0, 0, 5); g.fill(); }),
    melon: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 4, 5, 22, 12); g.fill(); g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(0, -4, 22, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -4, 19, 0, Math.PI); g.fill(); g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(0, -4, 16, 0, Math.PI); g.fill(); g.fillRect(-16, -8, 32, 4); g.fillStyle = '#222'; for (const x of [-9, 0, 9]) { U.ellipse(g, x, 4, 1.5, 2.6); g.fill(); } }),
    sandwich: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; g.fillRect(-14, -12, 32, 28); g.fillStyle = '#f1c27d'; g.beginPath(); g.roundRect(-18, -16, 34, 30, 6); g.fill(); g.fillStyle = '#7bd36b'; g.fillRect(-16, -8, 30, 4); g.fillStyle = '#ff6b6b'; g.fillRect(-16, -4, 30, 4); g.fillStyle = '#ffd166'; g.fillRect(-16, 0, 30, 3); g.fillStyle = '#f1c27d'; g.beginPath(); g.roundRect(-18, 3, 34, 11, 5); g.fill(); }),
    apple: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 13); g.fill(); g.fillStyle = '#e63946'; U.circle(g, -4, 0, 10); g.fill(); U.circle(g, 4, 0, 10); g.fill(); g.fillStyle = '#ff7a85'; U.circle(g, -5, -3, 3.5); g.fill(); g.strokeStyle = '#6b4a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -8); g.lineTo(2, -14); g.stroke(); g.fillStyle = '#3fae4f'; g.beginPath(); g.ellipse(6, -12, 5, 2.4, -0.4, 0, TAU); g.fill(); }),
    donut: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 16); g.fill(); g.fillStyle = '#d9a066'; U.circle(g, 0, 0, 15); g.fill(); g.fillStyle = '#ff6fb5'; U.circle(g, 0, 0, 13); g.fill(); g.fillStyle = '#d9a066'; U.circle(g, 0, 0, 4.5); g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = ['#fff', '#ffd23f', '#4cc3ff', '#8bea78'][i % 4]; g.save(); g.rotate(i * 0.7); g.fillRect(8, -1, 4, 1.8); g.restore(); } }),
    cookie: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 14); g.fill(); g.fillStyle = '#c98a45'; U.circle(g, 0, 0, 13); g.fill(); g.fillStyle = '#4a2b14'; for (const [x, y] of [[-5, -4], [4, -6], [6, 3], [-3, 5], [0, 0]]) { U.circle(g, x, y, 2.4); g.fill(); } })
  };
  const KINDS = Object.keys(FOOD);

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    bg = U.cache(W, H, (g) => {
      g.fillStyle = '#6cb84a'; g.fillRect(0, 0, W, H); const r = U.rng(4);
      for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H, rad = 60 + r() * 150, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(160,230,90,.22)' : 'rgba(30,100,40,.16)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      for (let i = 0; i < W * H / 500; i++) { const x = r() * W, y = r() * H; g.strokeStyle = r() > 0.5 ? 'rgba(30,110,40,.55)' : 'rgba(170,240,100,.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 7); g.moveTo(x, y); g.lineTo(x + 2, y - 8); g.moveTo(x, y); g.lineTo(x + 5, y - 5); g.stroke(); }
      for (let i = 0; i < W * H / 22000; i++) { g.fillStyle = U.pick(['#fff', '#ffe066', '#ff8fab', '#b8c0ff']); U.circle(g, r() * W, r() * H, 2.6); g.fill(); }
      nest = { x: W * (0.15 + 0.7 * r()), y: H * (0.78 + 0.15 * r()) };
      g.fillStyle = 'rgba(40,20,0,.35)'; U.circle(g, nest.x + 3, nest.y + 4, 32); g.fill(); g.fillStyle = '#8a5a30'; U.circle(g, nest.x, nest.y, 30); g.fill(); g.fillStyle = '#a8743f'; U.circle(g, nest.x - 3, nest.y - 3, 24); g.fill(); g.fillStyle = '#160b04'; U.circle(g, nest.x, nest.y, 11); g.fill();
    });
  }
  function mkAnt() { return { x: nest.x, y: nest.y, a: Math.random() * TAU, ph: Math.random() * 6, state: 'out', target: null, carry: false, burn: 0, sp: U.rand(46, 66), wob: Math.random() * 6 }; }
  function init() { makeBg(); bugs = [{ k: 'lady', x: E.w * 0.3, y: E.h * 0.3, a: 0, t: 0 }, { k: 'lady', x: E.w * 0.7, y: E.h * 0.6, a: 2, t: 0 }, { k: 'bee', x: -50, y: E.h * 0.4, a: 0, t: 0, wait: 6 }, { k: 'wasp', x: -50, y: E.h * 0.2, a: 0, t: 0, wait: 40 }, { k: 'hop', x: E.w * 0.5, y: E.h * 0.9, a: 0, t: 0, z: 0, vz: 0, vx: 0, vy: 0, cool: 3 }]; ants = Array.from({ length: Math.round(Math.min(110, 40 + E.w * E.h / 25000)) }, () => { const a = mkAnt(); a.x += U.rand(-60, 60); a.y += U.rand(-60, 60); return a; }); }
  init();

  let blankets = [];
  const GING = [['#d62839', '#ffffff'], ['#1d6fd1', '#ffffff'], ['#2a9d4b', '#fffbe8'], ['#f4a019', '#fff8e6']];
  function build(g, icons, H) {
    blankets = U.roundGroups(icons, 135, 30, 72); spots = [];
    for (const b of blankets) {
      const R = b.R * U.outCubic(U.clamp(b.grow, 0, 1)); if (R < 4) continue;
      const [c1, c2] = GING[b.seed % GING.length], r = U.rng(b.seed), rot = (r() - 0.5) * 0.8, cx = b.cx, cy = b.cy, sq = 18;
      H.layer(0.32, (t) => { t.fillStyle = '#1f3d10'; U.circle(t, cx + 6, cy + 9, R * 1.02); t.fill(); }, 8);
      g.save(); U.blob(g, cx, cy, R, b.seed, 0.025, 48); g.clip();
      g.fillStyle = c2; g.fillRect(cx - R, cy - R, R * 2, R * 2);
      // gingham: translucent stripes both ways -> dark squares where they cross
      g.translate(cx, cy); g.rotate(rot); g.fillStyle = c1; g.globalAlpha = 0.55;
      for (let x = -R * 1.5; x < R * 1.5; x += sq * 2) g.fillRect(x, -R * 1.5, sq, R * 3);
      for (let y = -R * 1.5; y < R * 1.5; y += sq * 2) g.fillRect(-R * 1.5, y, R * 3, sq);
      g.globalAlpha = 1; g.rotate(-rot); g.translate(-cx, -cy);
      // folds / wrinkles and soft light from the top-left
      for (let i = 0; i < 3 + Math.min(4, b.n); i++) { const a = r() * U.TAU, d = R * r() * 0.8, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, L = 25 + r() * 40, ang = r() * Math.PI;
        g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.quadraticCurveTo(x, y + 8, x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L - 4); g.quadraticCurveTo(x, y + 4, x + Math.cos(ang) * L, y + Math.sin(ang) * L - 4); g.stroke(); }
      const sh = g.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R * 1.1); sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(40,10,0,.25)'); g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.restore();
      // hem + fringe
      g.setLineDash([4, 5]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; U.blob(g, cx, cy, R - 7, b.seed, 0.025, 48); g.stroke(); g.setLineDash([]);
      g.strokeStyle = c1; g.lineWidth = 1.6; for (let k = 0; k < R * 0.9; k++) { const a = k / (R * 0.9) * U.TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.stroke(); }
      // snacks on free spots
      for (let k = 0; k < 22; k++) { const a = r() * U.TAU, d = R * (0.3 + r() * 0.55), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (U.onIcon(b.icons, x, y, 8)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 46)) continue; if (spots.filter((s) => s.b === b).length >= 2 + Math.ceil(b.n / 2)) break; spots.push({ x, y, ic: b.icons[0], b, kind: KINDS[(r() * KINDS.length) | 0], bites: 0 }); }
    }
  }
  const terrain = U.terrain(E, build);

  function drawAnt(g, a) {
    g.save(); g.translate(a.x, a.y); g.rotate(a.a); g.fillStyle = 'rgba(0,0,0,.22)'; U.ellipse(g, 1.5, 2, 7, 4); g.fill(); g.strokeStyle = '#1a0f0a'; g.lineWidth = 1.2; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const ph = a.ph * 1 + i * 2.1 + (sd > 0 ? 1.6 : 0), sw = Math.sin(ph) * 2.4; g.beginPath(); g.moveTo(-1 + i * 3 - 3, 0); g.lineTo(-1 + i * 3 - 3 + sw, sd * 5); g.lineTo(-1 + i * 3 - 3 + sw * 1.6, sd * 8.5); g.stroke(); }
    g.fillStyle = '#2b1810'; U.ellipse(g, -6, 0, 4.4, 3.4); g.fill(); U.circle(g, 0, 0, 2.4); g.fill(); U.circle(g, 4.4, 0, 2.8); g.fill(); g.strokeStyle = '#2b1810'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(5.6, -1); g.lineTo(9, -3); g.moveTo(5.6, 1); g.lineTo(9, 3); g.stroke();
    if (a.carry) { g.fillStyle = '#ffb703'; U.circle(g, 7.5, 0, 3.2); g.fill(); g.fillStyle = '#fff3b0'; U.circle(g, 6.8, -0.8, 1.2); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------ other picnic guests
  function updBugs(dt) {
    const W = E.w, H = E.h, m = E.mouse;
    for (const b of bugs) {
      b.t += dt;
      if (b.k === 'lady') { if (Math.random() < dt * 0.6) b.ta = U.rand(-Math.PI, Math.PI); b.a = U.turn(b.a, b.ta || 0, dt * 1.5); b.x += Math.cos(b.a) * 14 * dt; b.y += Math.sin(b.a) * 14 * dt; if (b.x < 20 || b.x > W - 20 || b.y < 20 || b.y > H - 20) b.ta = Math.atan2(H / 2 - b.y, W / 2 - b.x); }
      else if (b.k === 'bee') {
        if (b.wait > 0) { b.wait -= dt; continue; }
        if (!b.tgt || b.t > 5) { b.t = 0; b.tgt = spots.length && Math.random() < 0.7 ? U.pick(spots) : { x: Math.random() < 0.5 ? -80 : W + 80, y: U.rand(0, H), away: true }; }
        const dx = b.tgt.x - b.x, dy = b.tgt.y - b.y - 14, d = Math.hypot(dx, dy) || 1; b.a = Math.atan2(dy, dx); const sp = d < 20 ? 0 : 90; b.x += (dx / d) * sp * dt + Math.sin(E.time * 7) * 20 * dt; b.y += (dy / d) * sp * dt + Math.cos(E.time * 9) * 20 * dt;
        if (b.tgt.away && d < 30) { b.wait = U.rand(10, 25); b.tgt = null; }
      } else if (b.k === 'wasp') {
        if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) { b.x = -40; b.y = U.rand(H * 0.1, H * 0.8); b.t = 0; if (quipCool < 0) { E.say(80, b.y, U.pick(['WHO INVITED THE WASP', 'nobody panic', 'it\'s just here for the soda']), 2.5); quipCool = 6; } } continue; }
        b.a += Math.sin(E.time * 3) * dt * 3; const tx = m.power > 0.3 ? m.x : W / 2, ty = m.power > 0.3 ? m.y : H / 2; b.a = U.turn(b.a, Math.atan2(ty - b.y, tx - b.x) + Math.sin(b.t * 2) * 1.2, dt * 2.5); b.x += Math.cos(b.a) * 120 * dt; b.y += Math.sin(b.a) * 120 * dt;
        for (const a of ants) if (U.dist(a.x, a.y, b.x, b.y) < 60) { a.a = Math.atan2(a.y - b.y, a.x - b.x); }
        if (b.t > 18) { b.a = Math.atan2(-b.y, W + 100 - b.x); if (b.x > W + 60 || b.x < -60 || b.y < -60 || b.y > H + 60) b.wait = U.rand(50, 90); }
      } else if (b.k === 'hop') {
        b.cool -= dt; if (b.z <= 0 && b.cool < 0) { const a = U.rand(0, U.TAU); b.vx = Math.cos(a) * 140; b.vy = Math.sin(a) * 140; b.vz = 160; b.a = a; b.cool = U.rand(1.5, 5); if (b.x < 60 || b.x > W - 60 || b.y < 60 || b.y > H - 60) { b.a = Math.atan2(H / 2 - b.y, W / 2 - b.x); b.vx = Math.cos(b.a) * 140; b.vy = Math.sin(b.a) * 140; } }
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

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt; trailPh += dt * 60;
    const food = spots.filter((s) => !s.ic.dying);
    for (const a of ants) {
      a.ph += dt * a.sp * 0.28; a.wob += dt * 5;
      let tx, ty;
      if (a.state === 'out') { if (!a.target || a.target.ic.dying || !spots.includes(a.target)) a.target = food.length ? U.pick(food) : null; if (a.target) { tx = a.target.x + U.rand(-6, 6) * 0; ty = a.target.y; if (U.dist(a.x, a.y, tx, ty) < 16) { a.state = 'home'; a.carry = true; a.target.bites++; if (Math.random() < 0.03 && quipCool < 0) { E.say(a.x, a.y, U.pick(['crumb acquired', 'this is MY crumb', 'sir, this is a picnic', 'we have a mortgage']), 2.2); quipCool = 5; } } } else { tx = a.x + Math.cos(a.a) * 30; ty = a.y + Math.sin(a.a) * 30; } }
      else { tx = nest.x; ty = nest.y; if (U.dist(a.x, a.y, tx, ty) < 14) { a.state = 'out'; a.carry = false; a.target = null; } }
      let desired = Math.atan2(ty - a.y, tx - a.x) + Math.sin(a.wob) * 0.35; a.a = U.turn(a.a, desired, 5 * dt);
      let sp = a.sp;
      if (m.power > 0.3) { const d = U.dist(a.x, a.y, m.x, m.y); if (d < 70) { a.a = U.turn(a.a, Math.atan2(a.y - m.y, a.x - m.x), 9 * dt); sp *= 1.8; } if (d < 26) { a.burn += dt; if (Math.random() < dt * 14) puffs.push({ x: a.x, y: a.y, t: 0 }); if (a.burn > 0.7) { puffs.push({ x: a.x, y: a.y, t: 0, big: true }); if (quipCool < 0) { E.say(a.x, a.y, U.pick(['SSSS!', 'my crumb!!', 'tell my queen I tried', 'it burns... with a cruel light']), 2); quipCool = 3; } Object.assign(a, mkAnt()); } } else a.burn = Math.max(0, a.burn - dt); } else a.burn = 0;
      if (stomp && stomp.t > 0.45 && stomp.t < 0.6) { const d = U.dist(a.x, a.y, stomp.x, stomp.y); if (d < 110) { a.a = Math.atan2(a.y - stomp.y, a.x - stomp.x); sp = 260; } }
      a.x += Math.cos(a.a) * sp * dt; a.y += Math.sin(a.a) * sp * dt; a.x = U.clamp(a.x, 4, W - 4); a.y = U.clamp(a.y, 4, H - 4);
    }
    updBugs(dt);
    if (stomp) { stomp.t += dt; if (stomp.t > 1.4) stomp = null; }
    for (let i = puffs.length - 1; i >= 0; i--) { puffs[i].t += dt; puffs[i].y -= 18 * dt; if (puffs[i].t > 0.9) puffs.splice(i, 1); }
    for (const s of spots) if (s.bites > 25) { s.bites = 0; }
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    // faint pheromone trails nest -> food
    g.setLineDash([3, 9]); g.lineDashOffset = -trailPh * 0.2; g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; for (const s of spots) { g.beginPath(); g.moveTo(nest.x, nest.y); g.lineTo(s.x, s.y); g.stroke(); } g.setLineDash([]);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const s of spots) { const k = U.clamp(s.ic.grow, 0, 1); if (k < 0.1) continue; const sp = FOOD[s.kind]; g.save(); g.translate(s.x, s.y); g.scale(k, k); g.rotate(Math.sin(t * 0.4 + s.x) * 0.05); g.drawImage(sp, -sp.width / 2, -sp.height / 2); g.restore(); }
    for (const a of ants) drawAnt(g, a);
    drawBugs(g, t);
    for (const p of puffs) { g.fillStyle = `rgba(90,90,90,${0.6 * (1 - p.t / 0.9)})`; U.circle(g, p.x, p.y, (p.big ? 7 : 3) + p.t * 8); g.fill(); }
    if (stomp) { const p = stomp.t; const drop = p < 0.45 ? 1 - U.smooth(p / 0.45) : 0, sc = 1 + drop * 1.6; g.save(); g.translate(stomp.x, stomp.y);
      g.fillStyle = `rgba(0,0,0,${0.15 + 0.25 * (1 - drop)})`; U.ellipse(g, 6 * drop, 8 * drop, 34, 52); g.fill();
      if (p < 1.0) { g.globalAlpha = p < 0.8 ? 1 : 1 - (p - 0.8) / 0.2; g.translate(-drop * 30, -drop * 60); g.scale(sc, sc); g.rotate(-0.15); g.fillStyle = '#3b3f58'; g.beginPath(); g.roundRect(-24, -44, 48, 84, 18); g.fill(); g.fillStyle = '#4a4f70'; g.beginPath(); g.roundRect(-20, -40, 40, 36, 14); g.fill(); g.fillStyle = '#e8e8f0'; g.fillRect(-24, 22, 48, 8); g.strokeStyle = '#222'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-10, -20 + i * 8); g.lineTo(10, -20 + i * 8); g.stroke(); } }
      g.restore(); }
    if (m.power > 0.05) { // magnifying glass
      g.save(); g.translate(m.x, m.y); g.globalAlpha = m.power; g.strokeStyle = '#6b4a2b'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 20); g.lineTo(56, 56); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; U.circle(g, 0, 0, 26); g.fill(); g.strokeStyle = '#d4a017'; g.lineWidth = 5; U.circle(g, 0, 0, 26); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 19, 3.6, 4.6); g.stroke();
      U.glow(g, 0, 0, 34, 'rgba(255,240,120,A)', 0.6); g.fillStyle = '#fff6c0'; U.circle(g, 0, 0, 4 + Math.sin(t * 20) * 1); g.fill(); g.restore(); }
  }
  function click(x, y) { stomp = { x, y, t: 0 }; E.say(x, y - 70, U.pick(['STOMP!', 'incoming!!', 'RUN']), 1.6); }
  return { update, draw, click, resize() { init(); terrain.tick(); } };
};

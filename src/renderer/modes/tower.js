'use strict';
// TOWER DEFENSE - a fixed winding road leads from a spawn portal to YOUR castle. Every desktop icon is a
// tower (type picked from its name) that shoots the nearest monster in range. Where you put your icons is
// the strategy: ignore them or rearrange. Cursor = fireball, click = meteor.
Modes.tower = function (E) {
  const TAU = U.TAU;
  let bg = null, bgKey = '', path = [], plen = 0, castle = { x: 0, y: 0 }, mons = [], shots = [], parts = [], floats = [], bolts = [], meteors = [];
  let wave = 0, toSpawn = 0, spawnT = 2, breakT = 3, kills = 0, leaks = 0, baseHP = 100, meteorCD = 0, quipCool = 5, shake = 0;
  const TYPES = ['archer', 'cannon', 'mage', 'frost', 'tesla', 'ballista', 'mortar', 'lighthouse'];
  const STAT = { archer: { range: 200, cd: 0.5, dmg: 7 }, cannon: { range: 170, cd: 1.5, dmg: 24 }, mage: { range: 190, cd: 1.1, dmg: 12 }, frost: { range: 150, cd: 1.0, dmg: 4 }, tesla: { range: 140, cd: 1.4, dmg: 10 }, ballista: { range: 270, cd: 2.0, dmg: 34 }, mortar: { range: 300, cd: 2.6, dmg: 30 }, lighthouse: { range: 230, cd: 99, dmg: 0 } };
  const NAME = { archer: 'Archer', cannon: 'Cannon', mage: 'Mage', frost: 'Frost', tesla: 'Tesla coil', ballista: 'Ballista', mortar: 'Mortar', lighthouse: 'Lighthouse' };
  const MON = {
    slime: { hp: 24, sp: 44, r: 11, c: '#5fd35f', gold: 2 }, goblin: { hp: 36, sp: 58, r: 10, c: '#7bb83d', gold: 3 },
    skeleton: { hp: 48, sp: 50, r: 10, c: '#e8e4d4', gold: 4 }, bat: { hp: 14, sp: 90, r: 8, c: '#8a4fd6', gold: 2, fly: true },
    ogre: { hp: 200, sp: 28, r: 20, c: '#b5835a', gold: 15 }, knight: { hp: 120, sp: 34, r: 12, c: '#9aa4b1', gold: 6 }, boss: { hp: 1400, sp: 18, r: 32, c: '#e11d48', gold: 80 }
  };
  const quips = { slime: ['blub', 'blub blub'], goblin: ['For the horde!', 'gimme your RAM'], skeleton: ['no brain, no problem', 'bone to be wild'], ogre: ['ME SMASH TASKBAR', 'ogre? I barely know her'], bat: ['screee'], knight: ['tis but a scratch', 'my armor is +2'], boss: ['I AM THE CAPTCHA', 'ALT+F4 CANNOT SAVE YOU'] };

  // ------------------------------------------------------------ the map
  function buildPath() {
    const W = E.w, H = E.h, pts = [[-0.04, 0.2], [0.2, 0.2], [0.22, 0.78], [0.44, 0.8], [0.46, 0.26], [0.68, 0.24], [0.7, 0.72], [0.78, 0.72]].map(([x, y]) => [x * W, y * H]);
    const P = [pts[0], ...pts, pts[pts.length - 1]]; path = [];
    for (let i = 1; i < P.length - 2; i++) for (let t = 0; t < 1; t += 0.04) {
      const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2], t2 = t * t, t3 = t2 * t;
      path.push({ x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3) });
    }
    plen = 0; path[0].d = 0; for (let i = 1; i < path.length; i++) { plen += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y); path[i].d = plen; }
    castle = { x: pts[pts.length - 1][0] + 70, y: pts[pts.length - 1][1] };
  }
  function posAt(d) { if (d <= 0) return path[0]; if (d >= plen) return path[path.length - 1]; let lo = 0, hi = path.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (path[mid].d < d) lo = mid; else hi = mid; } const a = path[lo], b = path[hi], f = (d - a.d) / (b.d - a.d || 1); return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, a: Math.atan2(b.y - a.y, b.x - a.x) }; }

  function makeBg() {
    bgKey = E.w + 'x' + E.h; buildPath();
    bg = U.cache(E.w, E.h, (g, w, h) => {
      g.fillStyle = '#4fa23f'; g.fillRect(0, 0, w, h); const r = U.rng(21);
      for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rad = 50 + r() * 140, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(20,80,30,.16)' : 'rgba(160,230,90,.15)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      for (let i = 0; i < w * h / 800; i++) { const x = r() * w, y = r() * h; g.strokeStyle = r() > 0.5 ? 'rgba(30,100,35,.5)' : 'rgba(150,230,100,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 5); g.moveTo(x, y); g.lineTo(x + 2, y - 6); g.stroke(); }
      for (let i = 0; i < w * h / 24000; i++) { g.fillStyle = U.pick(['#fff', '#ffe066', '#ff8fab', '#b8c0ff']); U.circle(g, r() * w, r() * h, 2.4); g.fill(); }
      // road
      const stroke = (wd, col) => { g.strokeStyle = col; g.lineWidth = wd; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); path.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); };
      stroke(70, 'rgba(0,40,0,.25)'); stroke(64, '#9a7a45'); stroke(56, '#cfae72'); stroke(44, '#dcc088');
      g.fillStyle = 'rgba(120,90,50,.45)'; for (let i = 0; i < path.length; i += 3) { const p = path[i]; g.fillRect(p.x + r() * 40 - 20, p.y + r() * 40 - 20, 3, 2); }
      for (let d = 20; d < plen; d += 46) { const p = posAt(d); g.fillStyle = 'rgba(255,240,200,.35)'; U.ellipse(g, p.x, p.y, 8, 2.5, p.a); g.fill(); }
      // bushes & rocks off the road
      for (let i = 0; i < w * h / 80000; i++) { const x = r() * w, y = r() * h; if (path.some((p) => Math.hypot(p.x - x, p.y - y) < 60)) continue; if (r() > 0.5) { g.fillStyle = 'rgba(0,40,10,.25)'; U.circle(g, x + 4, y + 5, 14); g.fill(); g.fillStyle = '#2f7d32'; U.circle(g, x, y, 13); g.fill(); g.fillStyle = '#3c9a3f'; U.circle(g, x - 3, y - 3, 8); g.fill(); } else { g.fillStyle = 'rgba(0,0,0,.2)'; U.ellipse(g, x + 3, y + 4, 12, 8); g.fill(); g.fillStyle = '#8d9199'; U.ellipse(g, x, y, 11, 8); g.fill(); g.fillStyle = '#aab0b8'; U.ellipse(g, x - 2, y - 2, 6, 4); g.fill(); } }
      // signposts
      const sp = path[0], sg = (x, y, txt, ang) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = '#6b4a2b'; g.fillRect(-2, -2, 4, 18); g.fillStyle = '#c99a5a'; g.beginPath(); g.roundRect(-34, -14, 68, 20, 4); g.fill(); g.strokeStyle = '#6b4a2b'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#3a2410'; g.font = '700 11px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.fillText(txt, 0, 0); g.restore(); };
      sg(Math.max(60, sp.x + 70), sp.y - 54, 'SPAM  >>', -0.05); sg(castle.x - 130, castle.y + 80, '<< YOUR FILES', 0.05);
      // castle (main building)
      const cx = castle.x, cy = castle.y;
      g.fillStyle = 'rgba(0,30,0,.35)'; g.beginPath(); g.roundRect(cx - 78, cy - 78, 170, 170, 18); g.fill();
      g.fillStyle = '#8d96a6'; g.beginPath(); g.roundRect(cx - 86, cy - 86, 172, 172, 14); g.fill(); g.fillStyle = '#b5bfce'; g.beginPath(); g.roundRect(cx - 74, cy - 74, 148, 148, 10); g.fill();
      g.fillStyle = '#6fb04a'; g.fillRect(cx - 56, cy - 56, 112, 112); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx - 56, cy + k * 20); g.lineTo(cx + 56, cy + k * 20); g.stroke(); }
      g.fillStyle = '#5a4a3a'; g.fillRect(cx - 90, cy - 18, 24, 36); // gate where the road arrives
      for (const [dx, dy] of [[-86, -86], [86, -86], [-86, 86], [86, 86]]) { g.fillStyle = 'rgba(0,0,0,.25)'; U.circle(g, cx + dx + 5, cy + dy + 6, 30); g.fill(); g.fillStyle = '#7a8496'; U.circle(g, cx + dx, cy + dy, 28); g.fill(); g.fillStyle = '#a2adbf'; U.circle(g, cx + dx, cy + dy, 22); g.fill(); g.fillStyle = '#c0392b'; U.circle(g, cx + dx, cy + dy, 14); g.fill(); g.fillStyle = '#e74c3c'; U.circle(g, cx + dx - 2, cy + dy - 2, 9); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(cx - 28, cy - 28 + 8, 62, 62); g.fillStyle = '#c9a56b'; g.fillRect(cx - 32, cy - 32, 64, 64); g.fillStyle = '#b3223f'; g.fillRect(cx - 22, cy - 22, 44, 44); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 12, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 12, cy); g.fill();
    });
  }
  makeBg();

  const towers = () => E.icons.filter((i) => i.grow > 0.5);
  const burst = (x, y, color, n = 8, sp = 70, size = 3) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = Math.random() * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.4 + Math.random() * 0.4, size: size * (0.5 + Math.random()), color }); } };

  function spawn() {
    const types = ['slime', 'slime', 'goblin', 'skeleton', 'bat']; if (wave >= 3) types.push('goblin', 'skeleton'); if (wave >= 4) types.push('ogre'); if (wave >= 2) types.push('knight');
    const type = (wave % 5 === 0 && wave > 0 && !mons.some((q) => q.type === 'boss') && toSpawn === 1) ? 'boss' : U.pick(types), d = MON[type], hp = d.hp * (1 + wave * 0.18), p = path[0];
    mons.push({ type, s: 0, x: p.x, y: p.y - (d.fly ? U.rand(-40, 40) : 0), hp, max: hp, a: 0, ph: Math.random() * 10, slow: 0, burn: 0, d, off: U.rand(-9, 9) });
  }
  function damage(m, dmg, byIcon) {
    m.hp -= dmg;
    if (m.hp <= 0 && !m.dead) {
      m.dead = true; kills++; burst(m.x, m.y, m.type === 'skeleton' ? '#fff' : m.d.c, 10, 90, 3.5); floats.push({ x: m.x, y: m.y - 6, text: '+' + m.d.gold, t: 0, c: '#ffd60a' });
      if (byIcon && byIcon.s) { const s = byIcon.s; s.kills = (s.kills || 0) + 1; const lv = Math.floor(Math.sqrt(s.kills / 3)); if (lv > (s.level || 0) && lv <= 5) { s.level = lv; E.say(byIcon.cx, byIcon.cy - 30, 'Level ' + (lv + 1) + '!', 2); burst(byIcon.cx, byIcon.cy, '#ffd60a', 16, 100, 3); } }
      if (Math.random() < 0.05 && quipCool < 0) { E.say(m.x, m.y, U.pick(quips[m.type]), 2.2); quipCool = 4; }
    }
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    const m = E.mouse, tw = towers(); quipCool -= dt; meteorCD -= dt; shake = Math.max(0, shake - dt * 8);
    if (toSpawn > 0) { spawnT -= dt; if (spawnT <= 0) { spawn(); toSpawn--; spawnT = Math.max(0.35, 1.3 - wave * 0.05) * (0.6 + Math.random() * 0.8); } }
    else if (mons.every((x) => x.dead)) { breakT -= dt; if (breakT <= 0) { wave++; toSpawn = 5 + wave * 3; breakT = 6; E.say(path[0].x + 120, path[0].y - 70, 'Wave ' + wave + (wave % 5 === 0 ? ' - BOSS-ish' : ''), 2.5); } }
    for (const o of mons) {
      if (o.dead) continue; o.slow = Math.max(0, o.slow - dt); o.ph += dt * 8; const sp = o.d.sp * (o.slow > 0 ? 0.45 : 1) * (1 + wave * 0.01);
      if (o.d.fly) { const dx = castle.x - 60 - o.x, dy = castle.y - o.y, d = Math.hypot(dx, dy) || 1; o.x += (dx / d) * sp * dt + Math.sin(o.ph * 0.4) * 30 * dt; o.y += (dy / d) * sp * dt + Math.cos(o.ph * 0.5) * 30 * dt; o.a = U.turn(o.a, Math.atan2(dy, dx), 6 * dt); if (d < 40) { baseHP -= 3; o.dead = true; burst(o.x, o.y, '#ff4d4d', 8, 80); shake = 0.6; } }
      else { o.s += sp * dt; const p = posAt(o.s); const nx = -Math.sin(p.a || 0) * o.off, ny = Math.cos(p.a || 0) * o.off; o.x = p.x + nx; o.y = p.y + ny; o.a = p.a || 0; if (o.s >= plen) { baseHP -= o.type === 'ogre' ? 12 : 4; leaks++; o.dead = true; burst(o.x, o.y, '#ff4d4d', 8, 80); shake = 1; } }
      if (m.power > 0.4) { const md = U.dist(o.x, o.y, m.x, m.y); if (md < 55) { damage(o, 60 * dt * m.power, null); o.burn = 0.3; } }
      if (o.burn > 0) { o.burn -= dt; if (Math.random() < dt * 20) parts.push({ x: o.x, y: o.y, vx: U.rand(-10, 10), vy: U.rand(-25, -8), life: 0, max: 0.4, size: 3, color: '#ff8a00' }); }
    }
    for (const ic of tw) {
      const s = ic.s; if (!s.type) { s.type = TYPES[ic.seed % TYPES.length]; s.idle = 0; s.cd = Math.random(); s.aim = -Math.PI / 2; s.kills = 0; s.level = 0; s.recoil = 0; }
      const st = STAT[s.type]; s.cd -= dt; s.recoil = Math.max(0, s.recoil - dt * 6);
      if (s.type === 'lighthouse') { s.beam = (s.beam || 0) + dt * 0.9; for (const o of mons) { if (o.dead) continue; const d = U.dist(ic.cx, ic.cy, o.x, o.y); if (d < st.range && Math.abs(U.wrapAng(Math.atan2(o.y - ic.cy, o.x - ic.cx) - s.beam)) < 0.18) { o.slow = Math.max(o.slow, 0.6); damage(o, 6 * dt, ic); } } continue; }
      let tgt = null, best = 1e9; for (const o of mons) { if (o.dead) continue; const d = U.dist(ic.cx, ic.cy, o.x, o.y); if (d < st.range && d < best) { best = d; tgt = o; } } // nearest to THIS tower
      if (tgt) {
        s.aim = U.turn(s.aim, Math.atan2(tgt.y - ic.cy, tgt.x - ic.cx), 9 * dt);
        if (s.cd <= 0) {
          s.cd = st.cd * (1 - s.level * 0.07); s.recoil = 1; const dmg = st.dmg * (1 + s.level * 0.2), ox = ic.cx + Math.cos(s.aim) * 42, oy = ic.cy + Math.sin(s.aim) * 42;
          if (s.type === 'mage' || s.type === 'tesla') { const chain = s.type === 'tesla' ? 5 : 3; let cur = tgt, px = ox, py = oy; const hit = new Set(); for (let k = 0; k < chain && cur; k++) { hit.add(cur); bolts.push({ x0: px, y0: py, x1: cur.x, y1: cur.y, t: 0 }); damage(cur, dmg, ic); px = cur.x; py = cur.y; cur = mons.find((q) => !q.dead && !hit.has(q) && U.dist(q.x, q.y, px, py) < 90); } }
          else shots.push({ type: s.type, x: ox, y: oy, tx: tgt, ang: s.aim, sp: s.type === 'cannon' ? 280 : s.type === 'mortar' ? 200 : s.type === 'ballista' ? 760 : 520, dmg, ic, life: 0 });
        }
        s.idle = 0;
      } else { s.aim += Math.sin(E.time * 0.5 + ic.seed) * 0.003; s.idle += dt; if (s.idle > 40 && quipCool < 0 && Math.random() < dt * 0.05) { E.say(ic.cx, ic.cy - 40, U.pick(['*yawn* nothing to shoot here', 'move me closer to the road?', 'I was promised monsters', 'guarding... the grass']), 3); quipCool = 10; s.idle = 0; } }
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const p = shots[i]; p.life += dt; const t = p.tx; if (t && !t.dead) p.ang = U.turn(p.ang, Math.atan2(t.y - p.y, t.x - p.x), 12 * dt);
      p.x += Math.cos(p.ang) * p.sp * dt; p.y += Math.sin(p.ang) * p.sp * dt;
      let hit = null; for (const o of mons) if (!o.dead && U.dist(o.x, o.y, p.x, p.y) < o.d.r + 4) { hit = o; break; }
      if (hit) { if (p.type === 'cannon' || p.type === 'mortar') { const rad = p.type === 'mortar' ? 75 : 48; for (const o of mons) if (!o.dead && U.dist(o.x, o.y, p.x, p.y) < rad) damage(o, p.dmg, p.ic); burst(p.x, p.y, '#ff9f1c', 14, 120, 4); shake = Math.max(shake, 0.4); } else { damage(hit, p.dmg, p.ic); if (p.type === 'frost') { hit.slow = 2.5; burst(hit.x, hit.y, '#9be7ff', 6, 60); } else burst(hit.x, hit.y, '#d9c7a3', 3, 50, 2); } shots.splice(i, 1); }
      else if (p.life > 2 || p.x < -50 || p.y < -50 || p.x > E.w + 50 || p.y > E.h + 50) shots.splice(i, 1);
    }
    for (let i = meteors.length - 1; i >= 0; i--) { const q = meteors[i]; q.t += dt; if (q.t >= 0.9) { for (const o of mons) if (!o.dead && U.dist(o.x, o.y, q.x, q.y) < 95) damage(o, 90, null); burst(q.x, q.y, '#ff7b00', 40, 220, 5); burst(q.x, q.y, '#444', 20, 120, 6); shake = 1; meteors.splice(i, 1); } }
    mons = mons.filter((o) => !o.dead);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; if (p.life > p.max) parts.splice(i, 1); }
    for (let i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; floats[i].y -= 22 * dt; if (floats[i].t > 1) floats.splice(i, 1); }
    for (let i = bolts.length - 1; i >= 0; i--) { bolts[i].t += dt; if (bolts[i].t > 0.18) bolts.splice(i, 1); }
    if (baseHP < 100) baseHP = Math.min(100, baseHP + dt * 1.2);
    if (baseHP <= 0) { E.say(castle.x - 40, castle.y - 60, 'The castle fell. Restoring from backup...', 4); mons.length = 0; shots.length = 0; baseHP = 100; wave = Math.max(0, wave - 2); toSpawn = 0; breakT = 4; }
  }

  function drawMon(g, o) {
    const d = o.d, r = d.r; g.save(); g.translate(o.x, o.y); g.fillStyle = 'rgba(0,30,0,.28)'; U.ellipse(g, 3, 5, r, r * 0.7); g.fill(); g.rotate(o.a); const sq = 1 + Math.sin(o.ph) * 0.08;
    if (o.type === 'bat') { const f = Math.sin(o.ph * 2); g.fillStyle = '#5b2f99'; U.ellipse(g, -2, -9, 4 + f * 2, 11, 0.3); g.fill(); U.ellipse(g, -2, 9, 4 + f * 2, 11, -0.3); g.fill(); g.fillStyle = d.c; U.ellipse(g, 0, 0, 8, 6); g.fill(); }
    else {
      if (o.type === 'ogre') { g.strokeStyle = '#6b4a2b'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 14); g.lineTo(18, 18); g.stroke(); g.fillStyle = '#6b4a2b'; U.circle(g, 19, 18, 6); g.fill(); }
      if (o.type === 'boss') { g.fillStyle = '#ffd23f'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-r * 0.5, k * 8 - 4); g.lineTo(-r - 14, k * 8); g.lineTo(-r * 0.5, k * 8 + 4); g.fill(); } }
      if (o.type === 'knight') { g.fillStyle = '#6b7280'; g.fillRect(-4, -r - 4, 10, 5); g.fillStyle = '#d1d5db'; g.fillRect(r - 2, -2, 14, 4); }
      if (o.type === 'goblin') { g.fillStyle = d.c; g.beginPath(); g.moveTo(-2, -r); g.lineTo(-9, -r - 8); g.lineTo(4, -r + 3); g.moveTo(-2, r); g.lineTo(-9, r + 8); g.lineTo(4, r - 3); g.fill(); }
      g.fillStyle = o.type === 'slime' ? 'rgba(95,211,95,.9)' : d.c; U.ellipse(g, 0, 0, r * sq, r / sq); g.fill();
      if (o.type === 'slime') { g.fillStyle = 'rgba(255,255,255,.35)'; U.ellipse(g, -3, -3, r * 0.4, r * 0.28); g.fill(); }
      if (o.type === 'ogre') { g.fillStyle = '#8c5f3a'; U.circle(g, 2, 0, r * 0.7); g.fill(); }
      if (o.type === 'boss') { g.fillStyle = '#9f1239'; U.circle(g, 0, 0, r * 0.75); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; U.ellipse(g, -6, -8, r * 0.4, r * 0.25); g.fill(); }
      if (o.type === 'knight') { g.strokeStyle = '#4b5563'; g.lineWidth = 1.5; U.circle(g, 0, 0, r * 0.7); g.stroke(); }
    }
    g.fillStyle = o.type === 'skeleton' ? '#222' : '#fff'; U.circle(g, r * 0.45, -r * 0.35, r * 0.24); g.fill(); U.circle(g, r * 0.45, r * 0.35, r * 0.24); g.fill();
    if (o.type !== 'skeleton') { g.fillStyle = '#111'; U.circle(g, r * 0.55, -r * 0.35, r * 0.11); g.fill(); U.circle(g, r * 0.55, r * 0.35, r * 0.11); g.fill(); }
    if (o.slow > 0) { g.fillStyle = 'rgba(150,230,255,.45)'; U.circle(g, 0, 0, r + 2); g.fill(); }
    g.restore();
    if (o.hp < o.max) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(o.x - 12, o.y - r - 9, 24, 4); g.fillStyle = o.hp / o.max > 0.4 ? '#4ade80' : '#ef4444'; g.fillRect(o.x - 11, o.y - r - 8, 22 * Math.max(0, o.hp / o.max), 2); }
  }

  // every tower type has its own footprint shape (top-down)
  function poly(g, n, r, rot = 0) { g.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
  function drawBase(g, type, t, s) {
    g.fillStyle = 'rgba(0,30,0,.3)';
    switch (type) {
      case 'archer': // wooden octagonal palisade
        poly(g, 8, 36, 0.39); g.save(); g.translate(4, 6); g.fill(); g.restore();
        g.fillStyle = '#6b4423'; poly(g, 8, 35, 0.39); g.fill(); g.fillStyle = '#8a5a2e'; poly(g, 8, 30, 0.39); g.fill();
        g.strokeStyle = '#5a381c'; g.lineWidth = 1.2; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a) * 35, Math.sin(a) * 35); g.stroke(); }
        g.fillStyle = '#c99a5a'; U.circle(g, 0, 0, 22); g.fill(); g.strokeStyle = '#a77a40'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-20, k * 8); g.lineTo(20, k * 8); g.stroke(); } break;
      case 'cannon': // stone square bastion with crenellations
        g.save(); g.translate(4, 6); g.fillRect(-36, -36, 72, 72); g.restore();
        g.fillStyle = '#6d7480'; g.fillRect(-36, -36, 72, 72); g.fillStyle = '#9aa2ae'; g.fillRect(-30, -30, 60, 60);
        g.fillStyle = '#6d7480'; for (let i = -3; i <= 3; i++) for (const e of [-1, 1]) { if (i % 2) continue; g.fillRect(i * 9 - 4, e * 36 - (e > 0 ? 6 : 0), 8, 6); g.fillRect(e * 36 - (e > 0 ? 6 : 0), i * 9 - 4, 6, 8); }
        g.fillStyle = '#7e8692'; U.circle(g, 0, 0, 20); g.fill(); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.strokeRect(-30 + i * 15, -30, 15, 60); } break;
      case 'mage': // purple star spire with a floating crystal
        poly(g, 6, 36, 0); g.save(); g.translate(4, 6); g.fill(); g.restore();
        g.fillStyle = '#3b1d6e'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - Math.PI / 2, r = i % 2 ? 22 : 37; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
        g.fillStyle = '#6d28d9'; U.circle(g, 0, 0, 22); g.fill(); g.strokeStyle = 'rgba(233,213,255,.7)'; g.lineWidth = 1.2; U.circle(g, 0, 0, 17); g.stroke(); poly(g, 5, 17, t * 0.5 - Math.PI / 2); g.stroke(); break;
      case 'frost': // ice crystal hexagon
        poly(g, 6, 36, Math.PI / 6); g.save(); g.translate(4, 6); g.fill(); g.restore();
        g.fillStyle = '#7dd3fc'; poly(g, 6, 35, Math.PI / 6); g.fill(); g.fillStyle = '#bae6fd'; poly(g, 6, 27, Math.PI / 6); g.fill();
        g.strokeStyle = '#e0f7ff'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.6)'; U.ellipse(g, -8, -10, 9, 4, -0.6); g.fill(); break;
      case 'tesla': // steel ring + copper coil, crackling
        U.circle(g, 4, 6, 34); g.fill(); g.fillStyle = '#3f4652'; U.circle(g, 0, 0, 34); g.fill(); g.fillStyle = '#5b6474'; U.circle(g, 0, 0, 27); g.fill();
        g.fillStyle = '#ffd23f'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.fillRect(Math.cos(a) * 30 - 2, Math.sin(a) * 30 - 2, 4, 4); }
        g.strokeStyle = '#d97706'; g.lineWidth = 3; for (let r = 8; r <= 20; r += 4) { U.circle(g, 0, 0, r); g.stroke(); }
        g.fillStyle = '#e5e7eb'; U.circle(g, 0, 0, 7); g.fill(); U.glow(g, 0, 0, 24, 'rgba(140,200,255,A)', 0.4 + Math.random() * 0.3);
        if (Math.random() < 0.3) { g.strokeStyle = 'rgba(190,230,255,.9)'; g.lineWidth = 1.5; const a = Math.random() * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 14 + U.rand(-4, 4), Math.sin(a) * 14 + U.rand(-4, 4)); g.lineTo(Math.cos(a) * 28, Math.sin(a) * 28); g.stroke(); } break;
      case 'ballista': // wooden square platform rotated 45°
        g.save(); g.rotate(Math.PI / 4); g.save(); g.translate(5, 4); g.fillRect(-29, -29, 58, 58); g.restore();
        g.fillStyle = '#7a4e2a'; g.fillRect(-29, -29, 58, 58); g.fillStyle = '#9b6a3c'; g.fillRect(-24, -24, 48, 48); g.strokeStyle = '#6b4423'; g.lineWidth = 1.2; for (let k = -18; k <= 18; k += 9) { g.beginPath(); g.moveTo(-24, k); g.lineTo(24, k); g.stroke(); }
        g.fillStyle = '#4a4f57'; for (const [x, y] of [[-24, -24], [24, -24], [-24, 24], [24, 24]]) { U.circle(g, x, y, 3); g.fill(); } g.restore(); break;
      case 'mortar': // sandbag ring
        U.circle(g, 4, 6, 35); g.fill();
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.save(); g.translate(Math.cos(a) * 28, Math.sin(a) * 28); g.rotate(a + Math.PI / 2); g.fillStyle = i % 2 ? '#c2a878' : '#b59b6a'; g.beginPath(); g.roundRect(-10, -6, 20, 12, 5); g.fill(); g.restore(); }
        g.fillStyle = '#7a6a4e'; U.circle(g, 0, 0, 20); g.fill(); g.fillStyle = '#5d6b3f'; U.circle(g, 0, 0, 15); g.fill(); break;
      default: // lighthouse: striped round tower, lamp on top
        U.circle(g, 4, 6, 33); g.fill(); g.fillStyle = '#f2f2f2'; U.circle(g, 0, 0, 32); g.fill();
        for (let i = 0; i < 8; i += 2) { g.fillStyle = '#d62828'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 32, i * TAU / 8, (i + 1) * TAU / 8); g.fill(); }
        g.fillStyle = '#2b2d33'; U.circle(g, 0, 0, 18); g.fill(); g.fillStyle = '#fff4b0'; U.circle(g, 0, 0, 11); g.fill(); U.glow(g, 0, 0, 30, 'rgba(255,240,170,A)', 0.8);
    }
  }
  function drawTurret(g, s, t, rc) {
    switch (s.type) {
      case 'archer': g.strokeStyle = '#5b3a1d'; g.lineWidth = 4; g.beginPath(); g.arc(34 - rc, 0, 18, -1.1, 1.1); g.stroke(); g.strokeStyle = '#eee'; g.lineWidth = 1; g.beginPath(); g.moveTo(34 - rc + Math.cos(1.1) * 18, Math.sin(1.1) * 18); g.lineTo(22 - rc * 1.5, 0); g.lineTo(34 - rc + Math.cos(1.1) * 18, -Math.sin(1.1) * 18); g.stroke(); g.fillStyle = '#ddd'; g.fillRect(22 - rc * 1.5, -1, 22, 2); break;
      case 'cannon': g.fillStyle = '#2b2d33'; g.beginPath(); g.roundRect(4 - rc, -9, 42, 18, 5); g.fill(); g.fillStyle = '#44474f'; g.fillRect(4 - rc, -9, 42, 5); g.fillStyle = '#111'; U.circle(g, 46 - rc, 0, 6); g.fill(); break;
      case 'mage': { const gl = 8 + Math.sin(t * 6) * 1.5 + s.recoil * 4, fy = Math.sin(t * 2) * 3; U.glow(g, 0, fy, 30, 'rgba(216,150,255,A)', 0.9); g.fillStyle = '#e9c3ff'; g.beginPath(); g.moveTo(gl * 1.2, fy); g.lineTo(0, fy - gl * 1.6); g.lineTo(-gl * 1.2, fy); g.lineTo(0, fy + gl * 1.6); g.closePath(); g.fill(); g.fillStyle = '#fff'; U.circle(g, 0, fy - 2, 2.5); g.fill(); break; }
      case 'frost': g.fillStyle = '#e0f7ff'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(10, i * 7); g.lineTo(40 - Math.abs(i) * 6 - rc, i * 3); g.lineTo(10, i * 7 + 4); g.fill(); } break;
      case 'tesla': break;
      case 'ballista': g.strokeStyle = '#4a2f15'; g.lineWidth = 5; g.beginPath(); g.arc(14 - rc, 0, 26, -1.2, 1.2); g.stroke(); g.fillStyle = '#6b4423'; g.fillRect(-18, -4, 44, 8); g.strokeStyle = '#ddd'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(14 - rc + Math.cos(1.2) * 26, Math.sin(1.2) * 26); g.lineTo(-6 - rc * 2, 0); g.lineTo(14 - rc + Math.cos(1.2) * 26, -Math.sin(1.2) * 26); g.stroke(); g.fillStyle = '#c0c4cc'; g.fillRect(-6 - rc * 2, -1.5, 46, 3); g.beginPath(); g.moveTo(44 - rc * 2, -5); g.lineTo(52 - rc * 2, 0); g.lineTo(44 - rc * 2, 5); g.fill(); break;
      case 'mortar': g.fillStyle = '#3a3f47'; U.circle(g, 6 - rc, 0, 13); g.fill(); g.fillStyle = '#111'; U.circle(g, 6 - rc, 0, 8); g.fill(); g.fillStyle = '#555c66'; g.fillRect(-12, -4, 14, 8); break;
      default: { const a = s.beam || 0; g.rotate(a - s.aim); const gr = g.createLinearGradient(0, 0, 230, 0); gr.addColorStop(0, 'rgba(255,245,180,.55)'); gr.addColorStop(1, 'rgba(255,245,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(230, -38); g.lineTo(230, 38); g.closePath(); g.fill(); }
    }
  }

  function drawTower(g, ic) {
    const s = ic.s; if (!s.type) return; const k = U.outBack(U.clamp(ic.grow, 0, 1)), t = E.time;
    g.save(); g.translate(ic.cx, ic.cy); g.scale(k, k);
    drawBase(g, s.type, t, s);
    g.save(); g.rotate(s.aim); const rc = s.recoil * 6;
    drawTurret(g, s, t, rc);
    g.restore();
    const lv = s.level || 0; g.fillStyle = '#ffd60a'; for (let i = 0; i <= lv; i++) { const a = Math.PI * 0.5 + (i - lv / 2) * 0.3; U.circle(g, Math.cos(a) * 33, Math.sin(a) * 33, 2.8); g.fill(); }
    g.restore();
    const hover = E.mouse.power > 0.3 && U.dist(E.mouse.x, E.mouse.y, ic.cx, ic.cy) < 50;
    if (hover) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([6, 6]); g.lineWidth = 1.5; U.circle(g, ic.cx, ic.cy, STAT[s.type].range); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill(); g.font = '700 12px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(NAME[s.type] + ' Lv' + ((s.level || 0) + 1) + '  ·  ' + (s.kills || 0) + ' kills', ic.cx, ic.cy - 52); }
  }

  function draw(g) {
    const t = E.time; g.save(); if (shake > 0) g.translate(U.rand(-3, 3) * shake, U.rand(-3, 3) * shake);
    g.drawImage(bg, 0, 0, E.w, E.h);
    // spawn portal
    const sp = path[0]; for (let i = 0; i < 3; i++) { g.save(); g.translate(sp.x + 30, sp.y); g.rotate(t * (2 - i * 0.5) + i); g.strokeStyle = ['#c084fc', '#7c3aed', '#e9d5ff'][i]; g.lineWidth = 4 - i; g.beginPath(); g.ellipse(0, 0, 38 - i * 8, 20 - i * 3, 0, 0.3, 5.5); g.stroke(); g.restore(); }
    U.glow(g, sp.x + 30, sp.y, 70, 'rgba(180,100,255,A)', 0.5);
    // castle flags + hp
    for (const [dx, dy] of [[-86, -86], [86, -86], [-86, 86], [86, 86]]) { g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(castle.x + dx, castle.y + dy); g.lineTo(castle.x + dx + 12 + Math.sin(t * 5 + dx) * 2, castle.y + dy - 4); g.lineTo(castle.x + dx, castle.y + dy - 8); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(castle.x - 50, castle.y - 108, 100, 9); g.fillStyle = baseHP > 40 ? '#4ade80' : '#ef4444'; g.fillRect(castle.x - 49, castle.y - 107, 98 * baseHP / 100, 7);
    if (baseHP < 60) for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; g.fillStyle = `rgba(60,60,60,${0.5 * (1 - p)})`; U.circle(g, castle.x - 30 + i * 30 + Math.sin(p * 5) * 6, castle.y - 40 - p * 60, 8 + p * 14); g.fill(); }
    for (const ic of E.icons) drawTower(g, ic);
    for (const o of mons) drawMon(g, o);
    for (const p of shots) { g.save(); g.translate(p.x, p.y); g.rotate(p.ang); if (p.type === 'archer') { g.fillStyle = '#eee'; g.fillRect(-8, -0.8, 14, 1.6); g.fillStyle = '#c33'; g.fillRect(-9, -1.5, 3, 3); } else if (p.type === 'cannon') { g.fillStyle = '#1b1b1b'; U.circle(g, 0, 0, 5); g.fill(); } else if (p.type === 'mortar') { const h = Math.sin(Math.min(1, p.life / 1.2) * Math.PI) * 30; g.fillStyle = 'rgba(0,0,0,.25)'; U.circle(g, 0, 0, 5); g.fill(); g.fillStyle = '#222'; U.circle(g, 0, -h, 7); g.fill(); g.fillStyle = '#ff9f1c'; U.circle(g, -6, -h, 2); g.fill(); } else if (p.type === 'ballista') { g.fillStyle = '#6b4423'; g.fillRect(-18, -1.5, 26, 3); g.fillStyle = '#c0c4cc'; g.beginPath(); g.moveTo(8, -4); g.lineTo(15, 0); g.lineTo(8, 4); g.fill(); } else { g.fillStyle = '#bae6fd'; g.beginPath(); g.moveTo(8, 0); g.lineTo(-4, -3); g.lineTo(-4, 3); g.fill(); } g.restore(); }
    for (const b of bolts) { g.strokeStyle = `rgba(230,190,255,${1 - b.t / 0.18})`; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x0, b.y0); const n = 6; for (let i = 1; i < n; i++) { const f = i / n; g.lineTo(U.lerp(b.x0, b.x1, f) + U.rand(-8, 8), U.lerp(b.y0, b.y1, f) + U.rand(-8, 8)); } g.lineTo(b.x1, b.y1); g.stroke(); g.strokeStyle = `rgba(192,132,252,${0.3 * (1 - b.t / 0.18)})`; g.lineWidth = 9; g.stroke(); }
    for (const q of meteors) { const p = q.t / 0.9; g.strokeStyle = `rgba(255,60,60,${0.4 + 0.4 * Math.sin(t * 20)})`; g.lineWidth = 2; U.circle(g, q.x, q.y, 95); g.stroke(); g.fillStyle = 'rgba(255,60,60,.1)'; g.fill(); const h = (1 - p) * 520; g.fillStyle = '#ff7b00'; U.circle(g, q.x + h * 0.4, q.y - h, 16 - p * 4); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, q.x + h * 0.4, q.y - h, 8); g.fill(); g.strokeStyle = 'rgba(255,140,0,.5)'; g.lineWidth = 8; g.beginPath(); g.moveTo(q.x + h * 0.4, q.y - h); g.lineTo(q.x + h * 0.4 + 40, q.y - h - 100); g.stroke(); }
    for (const p of parts) { g.globalAlpha = 1 - p.life / p.max; g.fillStyle = p.color; U.circle(g, p.x, p.y, p.size); g.fill(); } g.globalAlpha = 1;
    const m = E.mouse; if (m.power > 0.05) { g.globalAlpha = m.power; U.glow(g, m.x, m.y, 70, 'rgba(255,140,0,A)', 0.5); g.fillStyle = '#ff6a00'; U.circle(g, m.x, m.y, 15 + Math.sin(t * 15) * 2); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, m.x, m.y, 9); g.fill(); g.fillStyle = '#fff6c9'; U.circle(g, m.x, m.y, 4); g.fill(); g.globalAlpha = 1; if (Math.random() < 0.7) parts.push({ x: m.x + U.rand(-8, 8), y: m.y + U.rand(-8, 8), vx: U.rand(-20, 20), vy: U.rand(-40, -10), life: 0, max: 0.5, size: 4, color: Math.random() > 0.5 ? '#ff8a00' : '#ffd23f' }); }
    for (const f of floats) { g.globalAlpha = 1 - f.t; g.font = '700 14px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(f.text, f.x + 1, f.y + 1); g.fillStyle = f.c; g.fillText(f.text, f.x, f.y); } g.globalAlpha = 1;
    g.restore();
    const txt = `Wave ${Math.max(1, wave)}   ⚔ ${kills} kills   🏰 ${Math.round(baseHP)}%   ${meteorCD > 0 ? '☄ ' + meteorCD.toFixed(1) + 's' : '☄ ready (click)'}`;
    g.font = '600 14px "Segoe UI", sans-serif'; g.textAlign = 'center'; const tw = g.measureText(txt).width + 28; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect(E.w / 2 - tw / 2, E.h - 86, tw, 28, 14); g.fill(); g.fillStyle = '#fff'; g.fillText(txt, E.w / 2, E.h - 67);
  }

  function click(x, y) { if (meteorCD > 0) return; meteorCD = 2.5; meteors.push({ x, y, t: 0 }); E.say(x, y, 'METEOR!', 1.5); }
  return { update, draw, click, resize: makeBg };
};

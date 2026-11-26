'use strict';
// HAUNTED GRAVEYARD - side view, black silhouettes against a huge full moon. Every icon group is a graveyard hill:
// crooked tombstones and crosses along the crest, an iron fence, a gnarled dead tree with an owl, a crypt with a
// glowing door, jack-o'-lanterns. A haunted mansion sits on the far hill, fog rolls along the ground, clouds slide
// over the moon, bats circle, will-o'-wisps bob over the graves and ghosts drift about.
// Cursor = a lantern (ghosts flee it, bats follow it), click = lightning (and a ghost climbs out of the ground).
// Big event: the Headless Horseman gallops across the whole sky at moon height, lantern-pumpkin held high.
Modes.graveyard = function (E) {
  const TAU = U.TAU;
  let bg = null, fog = null, moonSpr = null, moon = null, mansion = [], hills = [], lights = [], wisps = [], ghosts = [], bats = [], crows = [], clouds = [], owl = null;
  let rider = null, riderT = 45, embers = [], riderCv = null, riderRim = null, bolt = null, flash = 0, quipCool = 6, blinkT = 3, graves = [], hands = [], zombie = null, zombieT = 18, dirt = [];
  const groundY = () => E.h - (E.safeBottom || 0) - 40;

  function deadTree(g, x, y, s, q) {
    g.strokeStyle = '#05060d'; g.lineCap = 'round';
    const br = (px, py, a, len, w, d) => { const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a + 0.5) * len * 0.5, py + Math.sin(a + 0.5) * len * 0.5, nx, ny); g.stroke(); if (d < 5) { br(nx, ny, a - 0.35 - q() * 0.5, len * 0.72, w * 0.62, d + 1); if (q() < 0.8) br(nx, ny, a + 0.3 + q() * 0.5, len * 0.68, w * 0.62, d + 1); } };
    g.fillStyle = '#05060d'; g.beginPath(); g.moveTo(x - 10 * s, y + 4); g.quadraticCurveTo(x - 4 * s, y - 30 * s, x - 2 * s, y - 60 * s); g.lineTo(x + 4 * s, y - 60 * s); g.quadraticCurveTo(x + 6 * s, y - 30 * s, x + 12 * s, y + 4); g.fill();
    br(x, y - 56 * s, -Math.PI / 2 - 0.5, 40 * s, 7 * s, 1); br(x, y - 56 * s, -Math.PI / 2 + 0.45, 44 * s, 7 * s, 1); br(x, y - 40 * s, -0.3, 36 * s, 5 * s, 2); br(x, y - 36 * s, Math.PI + 0.25, 32 * s, 5 * s, 2);
    return { x: x - 2 * s, y: y - 62 * s };
  }
  function tomb(g, x, y, s, kind, tilt) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.fillStyle = '#070912';
    if (kind === 0) { g.beginPath(); g.moveTo(-9 * s, 2); g.lineTo(-9 * s, -14 * s); g.arc(0, -14 * s, 9 * s, Math.PI, 0); g.lineTo(9 * s, 2); g.fill(); }
    else if (kind === 1) { g.fillRect(-2.5 * s, -30 * s, 5 * s, 32 * s); g.fillRect(-10 * s, -22 * s, 20 * s, 5 * s); }
    else { g.fillRect(-8 * s, -18 * s, 16 * s, 20 * s); g.beginPath(); g.moveTo(-10 * s, -18 * s); g.lineTo(0, -26 * s); g.lineTo(10 * s, -18 * s); g.fill(); }
    g.restore();
  }

  function makeBg() {
    const W = E.w, H = E.h, gy = groundY(), q = U.rng(13);
    moon = { x: W * 0.43, y: H * 0.27, r: Math.min(W, H) * 0.12 };
    mansion = [];
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, '#04050d'); gr.addColorStop(0.45, '#121736'); gr.addColorStop(0.85, '#2a2552'); gr.addColorStop(1, '#3b2f5c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 4000; i++) { g.fillStyle = `rgba(220,225,255,${0.15 + q() * 0.6})`; const s = q() < 0.95 ? 1 : 2; g.fillRect(q() * W, q() * gy * 0.8, s, s); }
      // far hills, dead forest, haunted mansion
      g.fillStyle = '#1b1a3a'; U.range(g, W, gy - 150, 60, 21, 220, H); g.fill();
      const mx = W * 0.72, my = gy - 175; g.fillStyle = '#121128';
      g.beginPath(); g.moveTo(mx - 260, gy); g.quadraticCurveTo(mx, my - 40, mx + 260, gy); g.fill();
      const hx = mx - 40, hy = my - 6; g.fillRect(hx - 50, hy - 50, 100, 50); g.fillRect(hx - 70, hy - 30, 30, 30); g.fillRect(hx + 40, hy - 70, 26, 70);
      g.beginPath(); g.moveTo(hx - 56, hy - 50); g.lineTo(hx - 10, hy - 84); g.lineTo(hx + 50, hy - 50); g.fill(); g.beginPath(); g.moveTo(hx + 36, hy - 70); g.lineTo(hx + 53, hy - 104); g.lineTo(hx + 70, hy - 70); g.fill(); g.fillRect(hx - 30, hy - 96, 8, 20);
      for (const [wx, wy] of [[-36, -40], [-14, -40], [8, -40], [-36, -20], [20, -20], [48, -58], [48, -34], [-62, -20]]) { g.fillStyle = '#0a0918'; g.fillRect(hx + wx, hy + wy, 7, 9); mansion.push({ x: hx + wx + 3.5, y: hy + wy + 4.5, ph: q() * 6, on: q() < 0.6 }); }
      g.fillStyle = '#0d0c22'; for (let x = 0; x < W; x += 6 + q() * 14) { const h = 20 + q() * 46, y = gy - 70 + Math.sin(x * 0.01) * 14; if (Math.abs(x - mx) < 220) continue; g.beginPath(); g.moveTo(x - 4, y + 60); g.lineTo(x, y - h); g.lineTo(x + 4, y + 60); g.fill(); g.strokeStyle = '#0d0c22'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - h * 0.6); g.lineTo(x + 10, y - h * 0.8); g.moveTo(x, y - h * 0.4); g.lineTo(x - 9, y - h * 0.55); g.stroke(); }
      const hz = g.createLinearGradient(0, gy - 200, 0, gy); hz.addColorStop(0, 'rgba(90,80,150,0)'); hz.addColorStop(1, 'rgba(90,80,150,.35)'); g.fillStyle = hz; g.fillRect(0, gy - 200, W, 200);
    });
    const R = moon.r; moonSpr = U.cache(Math.ceil(R * 12), Math.ceil(R * 12), (g, w, h) => { const c = w / 2; U.glow(g, c, c, R * 6, 'rgba(150,170,255,A)', 0.35); U.glow(g, c, c, R * 2.2, 'rgba(235,235,210,A)', 0.55);
      const mg = g.createRadialGradient(c - R * 0.3, c - R * 0.3, R * 0.1, c, c, R); mg.addColorStop(0, '#fffbe6'); mg.addColorStop(1, '#e6e0bf'); g.fillStyle = mg; U.circle(g, c, c, R); g.fill();
      g.fillStyle = 'rgba(170,160,130,.35)'; for (const [dx, dy, rr] of [[-0.35, -0.2, 0.2], [0.25, 0.15, 0.16], [-0.05, 0.4, 0.12], [0.4, -0.35, 0.09], [-0.5, 0.3, 0.08]]) { U.circle(g, c + dx * R, c + dy * R, rr * R); g.fill(); } }, true);
    fog = U.cache(1600, 240, (g) => { const q2 = U.rng(9); for (let i = 0; i < 70; i++) { const x = 40 + q2() * 1520, y = 70 + q2() * 120, r = 40 + q2() * 100; for (const ox of [-1600, 0, 1600]) U.glow(g, x + ox, y, r, 'rgba(170,185,230,A)', 0.2); } }, true);
    clouds = Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * W, y: moon.y + U.rand(-moon.r, moon.r * 1.2), w: U.rand(160, 300), v: U.rand(6, 14), seed: i * 77 }));
  }
  makeBg();

  const inHill = (o, x, y) => { let c = false; const P = o.pts; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const terrain = U.terrain(E, (g, icons) => {
    const W = E.w, H = E.h, gy = groundY();
    hills = U.landforms(icons).map((p) => ({ ...p, pts: U.massif(E, p, { shape: 'dome', lift: 40, padX: 46, spread: 0.2, rough: 0.5 }) }));
    lights = []; crows = []; owl = null; graves = [];
    { let bx = W * 0.45, bs = -1e9; for (let x = W * 0.12; x <= W * 0.88; x += 20) { let sc = 1e9; for (const h of hills) { const ry = U.ridgeY(h.pts, x); if (ry != null && ry < H * 0.55) sc = Math.min(sc, -1); sc = Math.min(sc, Math.abs(x - (h.x0 + h.x1) / 2) - (h.x1 - h.x0) / 2); } if (sc > bs) { bs = sc; bx = x; } } moon.x = bx; for (const c of clouds) c.y = moon.y + U.rand(-moon.r, moon.r * 1.2); }
    const order = hills.slice().sort((a, b) => b.icons.length - a.icons.length);
    for (const h of hills) {
      const q = U.rng(h.seed + 5), pts = h.pts, cx = (h.x0 + h.x1) / 2, litRight = cx < moon.x;
      const gr = g.createLinearGradient(h.x0 - 200, 0, h.x1 + 200, 0); gr.addColorStop(0, litRight ? '#0b0e1c' : '#1e2442'); gr.addColorStop(0.5, '#10142a'); gr.addColorStop(1, litRight ? '#1e2442' : '#0b0e1c'); g.fillStyle = gr; U.poly(g, pts); g.fill();
      g.save(); U.poly(g, pts); g.clip(); for (let i = 0; i < 40; i++) { const x = U.lerp(h.x0 - 300, h.x1 + 300, q()), y = U.lerp(h.y0, H, q()); g.fillStyle = 'rgba(0,0,0,.18)'; U.ellipse(g, x, y, 20 + q() * 50, 6 + q() * 10); g.fill(); } g.restore();
      g.strokeStyle = 'rgba(190,200,255,.3)'; g.lineWidth = 2; U.poly(g, pts.slice(1, -1), false); g.stroke();
      // grass tufts along the crest
      g.strokeStyle = '#0b0e1c'; g.lineWidth = 1.4; for (let i = 0; i < 90; i++) { const x = U.lerp(pts[0][0], pts[pts.length - 1][0], q()), y = U.ridgeY(pts, x); if (y == null) continue; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + (q() - 0.5) * 6, y - 4 - q() * 7); g.stroke(); }
      // tombstones + crosses on the crest and upper flanks
      for (let i = 0; i < 22; i++) { const x = U.lerp(h.x0 - 90, h.x1 + 90, q()), ry = U.ridgeY(pts, x), rl = U.ridgeY(pts, x - 9), rr2 = U.ridgeY(pts, x + 9); if (ry == null || rl == null || rr2 == null || Math.abs(rr2 - rl) > 9) continue; if (hills.some((o) => o !== h && inHill(o, x, ry - 4))) continue; const y = ry + 3; if (U.onIcon(icons, x, y - 14, 6)) continue; tomb(g, x, y, 0.8 + q() * 0.6, (q() * 3) | 0, (q() - 0.5) * 0.35); if (!U.onIcon(icons, x + 18, y - 30, 8)) graves.push({ x: x + 18, y: y + 1 }); if (q() < 0.18) { lights.push({ x: x + 12, y: y - 5, k: 'pumpkin', s: q() * 6 }); } else if (q() < 0.15 && crows.length < 4) crows.push({ x, y: y - 22, flap: 0, ph: q() * 6 }); }
      // iron fence along part of the crest
      const fx0 = h.x0 - 40 + q() * 40, flat = (x) => { const a = U.ridgeY(pts, x - 6), b = U.ridgeY(pts, x + 6); return a != null && b != null && Math.abs(a - b) < 7; }; for (let x = fx0; x < fx0 + 140; x += 9) { const y = U.ridgeY(pts, x); if (y == null || !flat(x) || U.onIcon(icons, x, y - 10, 4)) continue; g.fillStyle = '#06070f'; g.fillRect(x - 1, y - 18, 2, 20); g.beginPath(); g.moveTo(x - 2.5, y - 18); g.lineTo(x, y - 23); g.lineTo(x + 2.5, y - 18); g.fill(); } g.strokeStyle = '#06070f'; g.lineWidth = 1.6; g.beginPath(); let pen = false; for (let x = fx0; x < fx0 + 140; x += 9) { const y = U.ridgeY(pts, x); if (y == null || !flat(x) || U.onIcon(icons, x, y - 10, 4)) { pen = false; continue; } pen ? g.lineTo(x, y - 12) : g.moveTo(x, y - 12); pen = true; } g.stroke();
      const s = U.summit(pts);
      if (h === order[0]) { const top = deadTree(g, s[0] + 30, s[1] + 4, 1.5, q); owl = { x: top.x + 26, y: top.y + 18 }; }
      else if (h === order[1]) { const x = s[0], y = s[1] + 6; g.fillStyle = '#06070f'; g.fillRect(x - 26, y - 34, 52, 36); g.beginPath(); g.moveTo(x - 32, y - 34); g.lineTo(x, y - 54); g.lineTo(x + 32, y - 34); g.fill(); g.fillRect(x - 3, y - 66, 6, 14); g.fillRect(x - 8, y - 61, 16, 4); g.fillStyle = '#1b2a1e'; g.fillRect(x - 7, y - 20, 14, 22); lights.push({ x, y: y - 8, k: 'crypt', s: 0 }); }
      else if (q() < 0.6) deadTree(g, s[0] + (q() - 0.5) * 40, s[1] + 4, 0.8 + q() * 0.3, q);
    }
    // foreground ground strip with a fence, lamppost and graves
    const q = U.rng(3); g.fillStyle = '#05060d'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, gy - 4 - Math.sin(x * 0.01) * 6 - Math.sin(x * 0.033) * 3); g.lineTo(W, H); g.fill();
    g.strokeStyle = '#05060d'; g.lineWidth = 1.4; for (let x = 0; x < W; x += 3) { const y = gy - 4 - Math.sin(x * 0.01) * 6 - Math.sin(x * 0.033) * 3; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + (q() - 0.5) * 5, y - 3 - q() * 8); g.stroke(); }
    for (let i = 0; i < 14; i++) { const x = q() * W, y = gy - 6 - Math.sin(x * 0.01) * 6; if (U.onIcon(icons, x, y - 16, 4)) continue; tomb(g, x, y, 0.9 + q() * 0.5, (q() * 3) | 0, (q() - 0.5) * 0.4); if (!U.onIcon(icons, x + 20, y - 40, 8)) graves.push({ x: x + 20, y: y + 2, front: true }); if (q() < 0.35) lights.push({ x: x + 14, y: y - 6, k: 'pumpkin', s: q() * 6 }); }
    const lx = W * 0.08 + q() * W * 0.1; g.fillStyle = '#05060d'; g.fillRect(lx - 2, gy - 120, 4, 120); g.fillRect(lx - 9, gy - 132, 18, 14); g.beginPath(); g.moveTo(lx - 11, gy - 132); g.lineTo(lx, gy - 142); g.lineTo(lx + 11, gy - 132); g.fill(); g.fillStyle = '#ffd88a'; g.fillRect(lx - 6, gy - 129, 12, 9); lights.push({ x: lx, y: gy - 125, k: 'lamp', s: 1 });
    for (const l of lights) if (l.k === 'pumpkin') { g.fillStyle = '#d4630f'; U.ellipse(g, l.x, l.y, 8, 6.5); g.fill(); g.fillStyle = '#ffd36b'; g.beginPath(); g.moveTo(l.x - 5, l.y - 2); g.lineTo(l.x - 2, l.y - 4); g.lineTo(l.x - 1, l.y - 1); g.fill(); g.beginPath(); g.moveTo(l.x + 5, l.y - 2); g.lineTo(l.x + 2, l.y - 4); g.lineTo(l.x + 1, l.y - 1); g.fill(); g.fillRect(l.x - 4, l.y + 1.5, 8, 1.8); g.fillStyle = '#2e4a1c'; g.fillRect(l.x - 1, l.y - 9, 2, 4); }
  });

  function placeHands() {
    const pool = graves.slice(); hands = [];
    for (let i = 0; i < Math.min(6, pool.length); i++) { const k = (Math.random() * pool.length) | 0, gp = pool.splice(k, 1)[0]; hands.push({ x: gp.x, y: gp.y, h: 0, target: Math.random() < 0.6 ? 1 : 0, t: U.rand(3, 12), ph: Math.random() * TAU, s: U.rand(0.8, 1.15), dir: Math.random() < 0.5 ? -1 : 1 }); }
  }
  function newGhost(x, y) { return { x: x ?? Math.random() * E.w, y: y ?? U.rand(E.h * 0.3, groundY() - 60), vx: 0, vy: 0, tx: Math.random() * E.w, ty: U.rand(E.h * 0.2, groundY() - 80), ph: Math.random() * 6, s: U.rand(0.9, 1.4), rise: x != null ? 0 : 1 }; }
  function init() {
    ghosts = Array.from({ length: 4 }, () => newGhost());
    wisps = Array.from({ length: 7 }, () => ({ x: Math.random() * E.w, y: groundY() - U.rand(20, 200), ph: Math.random() * 6, vx: U.rand(-12, 12) }));
    bats = Array.from({ length: 12 }, () => ({ x: Math.random() * E.w, y: Math.random() * E.h * 0.5, vx: 0, vy: 0, ph: Math.random() * 6, o: Math.random() * TAU, d: U.rand(50, 130) }));
  }
  init();

  let handsV = -1;
  function update(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, gy = groundY(); quipCool -= dt; flash = Math.max(0, flash - dt * 1.8);
    terrain.tick();
    for (const c of clouds) { c.x += c.v * dt; if (c.x - c.w > W) { c.x = -c.w; c.y = moon.y + U.rand(-moon.r, moon.r * 1.2); } }
    for (const gh of ghosts) {
      gh.rise = Math.min(1, gh.rise + dt * 0.5);
      if (Math.hypot(gh.tx - gh.x, gh.ty - gh.y) < 40 || Math.random() < dt * 0.05) { gh.tx = U.rand(40, W - 40); gh.ty = U.rand(H * 0.2, gy - 80); }
      const a = Math.atan2(gh.ty - gh.y, gh.tx - gh.x); gh.vx += (Math.cos(a) * 30 - gh.vx) * dt; gh.vy += (Math.sin(a) * 22 - gh.vy) * dt;
      if (m.power > 0.3) { const d = Math.hypot(gh.x - m.x, gh.y - m.y); if (d < 200 && d > 1) { gh.vx += ((gh.x - m.x) / d) * 140 * dt; gh.vy += ((gh.y - m.y) / d) * 140 * dt; if (quipCool < 0 && d < 120) { E.say(gh.x, gh.y - 40, U.pick(['lower the lantern, I am in my pyjamas', 'I was haunting here before it was cool', 'the light! it shows my good side!']), 2.2); quipCool = 6; } } }
      gh.x += gh.vx * dt; gh.y += gh.vy * dt * gh.rise;
    }
    for (const w of wisps) { w.x += w.vx * dt + Math.sin(t * 0.7 + w.ph) * 10 * dt; w.y += Math.sin(t * 1.1 + w.ph) * 8 * dt; if (w.x < -20) w.x = W + 20; if (w.x > W + 20) w.x = -20; }
    for (const b of bats) {
      let tx, ty; if (m.power > 0.3) { tx = m.x + Math.cos(t * 1.5 + b.o) * b.d; ty = m.y + Math.sin(t * 2 + b.o) * b.d * 0.7; } else { tx = moon.x + Math.cos(t * 0.35 + b.o) * moon.r * 2.4; ty = moon.y + Math.sin(t * 0.5 + b.o * 1.3) * moon.r * 1.4; }
      b.vx += (tx - b.x) * 1.6 * dt; b.vy += (ty - b.y) * 1.6 * dt; b.vx *= 1 - dt * 1.4; b.vy *= 1 - dt * 1.4; b.x += b.vx * dt; b.y += b.vy * dt; b.ph += dt * 18;
    }
    for (const c of crows) { c.flap = Math.max(0, c.flap - dt); if (m.power > 0.3 && Math.hypot(m.x - c.x, m.y - c.y) < 90 && c.flap <= 0) { c.flap = 1.2; if (quipCool < 0) { E.say(c.x, c.y - 16, U.pick(['caw. how rude.', 'nevermore. ok, maybe once more.']), 1.6); quipCool = 4; } } }
    blinkT -= dt; if (blinkT < -0.18) blinkT = U.rand(2, 6);
    if (terrain.version !== handsV) { handsV = terrain.version; placeHands(); }
    // zombie hands rise, claw at the air and sink back into their graves
    for (const hd of hands) { hd.t -= dt; if (hd.t < 0) { hd.target = hd.target ? 0 : 1; hd.t = hd.target ? U.rand(8, 20) : U.rand(4, 12); if (hd.target) for (let k = 0; k < 6; k++) dirt.push({ x: hd.x + U.rand(-4, 4), y: hd.y, vx: U.rand(-25, 25), vy: U.rand(-60, -20), t: 0 }); }
      const sp = hd.target ? 0.35 : 0.6; hd.h += U.clamp(hd.target - hd.h, -sp * dt, sp * dt);
      if (m.power > 0.3 && hd.h > 0.6 && Math.hypot(m.x - hd.x, m.y - hd.y) < 70 && quipCool < 0) { E.say(hd.x, hd.y - 30, U.pick(['could someone give me a hand? I lost mine.', 'is it Halloween yet? I set an alarm.', 'six feet is a lot of feet']), 2); quipCool = 6; } }
    // a whole zombie claws its way out now and then, shambles about, then goes back to bed
    zombieT -= dt; if (!zombie && zombieT < 0 && graves.length) { const gp = U.pick(graves.filter((q) => q.front).concat(graves.filter((q) => q.front)).concat(graves)); zombie = { x: gp.x, y: gp.y, x0: gp.x, rise: 0, state: 'up', t: 0, dir: Math.random() < 0.5 ? -1 : 1, ph: 0 }; for (let k = 0; k < 16; k++) dirt.push({ x: gp.x + U.rand(-10, 10), y: gp.y, vx: U.rand(-60, 60), vy: U.rand(-140, -40), t: 0 }); }
    if (zombie) { const z = zombie; z.t += dt; z.ph += dt;
      if (z.state === 'up') { z.rise = Math.min(1, z.rise + dt * 0.35); if (Math.random() < dt * 6) dirt.push({ x: z.x + U.rand(-10, 10), y: z.y, vx: U.rand(-40, 40), vy: U.rand(-90, -30), t: 0 }); if (z.rise >= 1) { z.state = 'walk'; z.t = 0; if (quipCool < 0) { E.say(z.x, z.y - 50, U.pick(['brains... or a nice salad', 'uuurgh... it is Monday, isn\'t it', 'who moved my coffin? I had it how I liked it.']), 2.6); quipCool = 5; } } }
      else if (z.state === 'walk') { z.x += z.dir * 5 * dt; if (Math.abs(z.x - z.x0) > 30) z.dir *= -1; if (m.power > 0.3 && Math.hypot(m.x - z.x, m.y - (z.y - 25)) < 140) z.dir = Math.sign(m.x - z.x) || 1; if (z.t > 9) { z.state = 'down'; z.x = z.x0; } }
      else { z.rise -= dt * 0.5; if (z.rise <= 0) { zombie = null; zombieT = U.rand(35, 70); } } }
    for (let i = dirt.length - 1; i >= 0; i--) { const p = dirt[i]; p.t += dt; p.vy += 400 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 0.8) dirt.splice(i, 1); }
    updRider(dt);
    if (bolt) { bolt.t += dt; if (bolt.t > 0.45) bolt = null; }
    for (const mw of mansion) if (Math.random() < dt * 0.15) mw.on = !mw.on;
  }

  // ------------------------------------------------------------ big event: the Headless Horseman
  // He gallops across the night sky on a black horse, lantern-pumpkin held high, hooves striking sparks of ghost-fire:
  // level with the moon, in from one edge of the screen and out of the other, always in front of the hills.
  const RIDER_S = 1.75, RIDE_SECONDS = 11;
  function updRider(dt) {
    riderT -= dt;
    if (!rider && riderT < 0) { riderT = U.rand(110, 170);
      const dir = Math.random() < 0.5 ? 1 : -1, y = Math.max(moon.y + 20, 190), x0 = dir > 0 ? -220 : E.w + 220; // 190: the pumpkin stays on screen
      rider = { x: x0, x0, x1: dir > 0 ? E.w + 220 : -220, y0: y, y, dir, S: RIDER_S, ph: 0, t: 0, dur: RIDE_SECONDS };
      if (quipCool < 0) { E.say(E.w / 2, y + 120, U.pick(['Hoofbeats... in the SKY? Oh no. Not him again.', 'Somebody tell him the party was last night.', 'He is still looking for his head. Nobody has the heart to tell him.']), 3); quipCool = 8; } }
    for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 30 * dt; if (e.t > e.life) embers.splice(i, 1); }
    const r = rider; if (!r) return; r.t += dt; r.ph += dt * 9;
    const k = r.t / r.dur; r.x = U.lerp(r.x0, r.x1, k); r.y = r.y0 + Math.sin(r.ph) * 3;
    if (embers.length < 90) for (let i = 0; i < 2; i++) embers.push({ x: r.x - r.dir * U.rand(10, 30), y: r.y + 30, vx: -r.dir * U.rand(20, 60), vy: U.rand(-20, 10), t: 0, life: U.rand(0.6, 1.2), c: Math.random() < 0.6 ? '120,255,140' : '255,150,50' });
    for (const bt of bats) if (Math.hypot(bt.x - r.x, bt.y - r.y) < 160) { bt.vx += (bt.x - r.x) * 4 * dt; bt.vy += (bt.y - r.y) * 4 * dt; }
    if (k > 1) { rider = null; if (riderCv) { riderCv.width = riderCv.height = 0; riderRim.width = riderRim.height = 0; riderCv = riderRim = null; } } // free the stamp canvases between rides
  }
  // the Headless Horseman: a black silhouette like the rest of the graveyard, rim-lit by the moon. A proper galloping
  // horse (deep chest, arched neck, long head, jointed legs in a flying gallop, wild mane and tail), the rider leaning
  // into the ride with a billowing ragged cape, green ghost-fire smoking from his empty collar and from every hoof,
  // and the carved pumpkin held high as his lantern.
  function drawRider(g, t) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const e of embers) { const a = 1 - e.t / e.life, s = e.s || 1; U.glow(g, e.x, e.y, (6 + a * 10) * s, `rgba(${e.c},A)`, 0.55 * a);
      g.fillStyle = `rgba(${e.c},${0.7 * a})`; g.beginPath(); g.moveTo(e.x, e.y - (5 + a * 6) * s); g.quadraticCurveTo(e.x + 3 * s, e.y, e.x, e.y + 2 * s); g.quadraticCurveTo(e.x - 3 * s, e.y, e.x, e.y - (5 + a * 6) * s); g.fill(); }
    g.restore();
    const r = rider; if (!r) return; const S = r.S, ph = r.ph, al = 1;
    const legPose = (g, a1, a2, x, y, L1, L2, w1, w2) => { const kx = x + Math.sin(a1) * L1, ky = y + Math.cos(a1) * L1, fx = kx + Math.sin(a1 + a2) * L2, fy = ky + Math.cos(a1 + a2) * L2;
      g.lineWidth = w1; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.stroke(); g.lineWidth = w2; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.stroke();
      g.beginPath(); g.ellipse(fx + Math.sin(a1 + a2 + 1.2) * 1.5, fy + 1, 3.4, 2.4, a1 + a2, 0, TAU); g.fill(); return [fx, fy]; };
    const hooves = [];
    const CW = 260, CH = 190, OX = 100, OY = 110, k = 2; // local box -100..160 x -110..80, rendered at 2x
    if (!riderCv) { riderCv = document.createElement('canvas'); riderCv.width = CW * k; riderCv.height = CH * k; riderRim = document.createElement('canvas'); riderRim.width = CW * k; riderRim.height = CH * k; }
    const outer = g; const body = (col) => { const g = riderCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, riderCv.width, riderCv.height); g.setTransform(k, 0, 0, k, OX * k, OY * k);
      g.save(); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
      // tail: a long wild plume streaming back
      g.beginPath(); g.moveTo(-36, -8); g.bezierCurveTo(-54, -22 + Math.sin(ph) * 4, -72, -8 + Math.sin(ph + 1) * 8, -88, -14 + Math.sin(ph + 2) * 10); g.bezierCurveTo(-74, -2 + Math.sin(ph + 1.5) * 6, -60, 6, -38, 2); g.closePath(); g.fill();
      g.lineWidth = 1.4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-60 - k * 5, -8 + k * 2); g.quadraticCurveTo(-76 - k * 4, -4 + Math.sin(ph + k) * 6, -90 - k * 2, 2 + k * 3 + Math.sin(ph * 1.3 + k) * 6); g.stroke(); }
      // far legs (one pair a beat behind the near pair)
      const c = Math.sin(ph), c2 = Math.sin(ph + 0.7), lift = (v) => Math.max(0, v);
      hooves.push(legPose(g, 0.2 + 0.8 * c2, -0.3 - 1.4 * lift(-Math.cos(ph + 0.7)), 26, 8, 16, 16, 5, 3.6));
      hooves.push(legPose(g, -0.25 - 0.75 * c2, 0.4 + 1.1 * lift(Math.cos(ph + 0.7)), -30, 6, 17, 17, 6, 3.6));
      // barrel: deep chest, a dip behind the withers, a round rump
      g.beginPath(); g.moveTo(30, -6); g.bezierCurveTo(26, -17, 2, -15, -20, -13); g.bezierCurveTo(-34, -15, -44, -4, -38, 7); g.bezierCurveTo(-34, 15, -18, 16, 0, 15); g.bezierCurveTo(18, 16, 31, 10, 30, -6); g.fill();
      g.beginPath(); g.ellipse(-30, 2, 13, 12, 0, 0, TAU); g.fill(); // haunch
      // neck + head
      g.beginPath(); g.moveTo(12, -12); g.quadraticCurveTo(24, -30, 34, -40); g.lineTo(44, -34); g.quadraticCurveTo(44, -16, 32, 8); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(31, -40); g.quadraticCurveTo(38, -47, 44, -45); g.quadraticCurveTo(58, -36, 66, -24); g.quadraticCurveTo(67, -16, 59, -17); g.quadraticCurveTo(50, -21, 40, -28); g.closePath(); g.fill();
      for (const o of [0, 3]) { g.beginPath(); g.moveTo(35 + o, -44); g.lineTo(35 + o, -53); g.lineTo(39 + o, -45); g.fill(); } // ears
      // mane: a solid crest along the neck, with flame-like locks flying back off it
      g.beginPath(); g.moveTo(36, -42); g.quadraticCurveTo(22, -36, 6, -12); g.lineTo(18, -9); g.quadraticCurveTo(28, -26, 40, -36); g.closePath(); g.fill();
      for (let k = 0; k < 5; k++) { const bx = 34 - k * 4.6, by = -40 + k * 6, w = Math.sin(ph * 1.2 + k); g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx - 8, by - 6 + w * 2, bx - 15 - k, by - 3 + w * 4); g.quadraticCurveTo(bx - 7, by + 2, bx - 1, by + 5); g.fill(); }
      // near legs
      hooves.push(legPose(g, 0.25 + 0.85 * c, -0.3 - 1.5 * lift(-Math.cos(ph)), 22, 9, 17, 17, 5.5, 3.8));
      hooves.push(legPose(g, -0.3 - 0.8 * c, 0.45 + 1.2 * lift(Math.cos(ph)), -26, 8, 18, 17, 7, 3.8));
      // the rider: leg along the flank, torso leaning into the gallop, broad shoulders, high collar, no head
      g.lineWidth = 6; g.beginPath(); g.moveTo(-6, -16); g.lineTo(8, -6); g.lineTo(4, 10); g.stroke(); g.beginPath(); g.ellipse(6, 11, 5, 2.6, 0.2, 0, TAU); g.fill(); // leg + boot in the stirrup
      g.beginPath(); g.moveTo(-12, -14); g.quadraticCurveTo(-12, -32, -4, -46); g.lineTo(10, -48); g.quadraticCurveTo(10, -30, 6, -14); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-8, -46); g.lineTo(-9, -53); g.lineTo(-3, -48); g.lineTo(4, -54); g.lineTo(7, -48); g.lineTo(13, -52); g.lineTo(11, -45); g.closePath(); g.fill(); // ragged high collar
      // cape: billowing folds behind him, ragged hem
      const cw = (k) => Math.sin(ph * 0.9 + k) * 5;
      g.beginPath(); g.moveTo(-6, -47); g.bezierCurveTo(-24, -52 + cw(0), -44, -44 + cw(1), -66, -38 + cw(2)); g.lineTo(-60, -33 + cw(2.5)); g.lineTo(-70, -28 + cw(3)); g.lineTo(-58, -25 + cw(3.4)); g.lineTo(-64, -18 + cw(4)); g.bezierCurveTo(-42, -22 + cw(4.5), -22, -24, -8, -22); g.closePath(); g.fill();
      // arms: one holds the reins, one raises the lantern
      g.lineWidth = 4.5; g.beginPath(); g.moveTo(6, -40); g.lineTo(22, -30); g.lineTo(40, -32); g.stroke();
      // no reins/stick: the raised arm holds only the pumpkin lantern
      g.lineWidth = 5; g.beginPath(); g.moveTo(4, -44); g.lineTo(17, -50); g.lineTo(27, -62); g.stroke(); g.beginPath(); g.ellipse(28, -64, 3.4, 3, 0, 0, TAU); g.fill(); // shoulder, elbow, gloved fist
      g.restore(); };
    void outer;
    // rim light first (pale moonlight up-left), a faint halo, then the black silhouette over it
    body('#06070e');
    { const rg = riderRim.getContext('2d'); rg.setTransform(1, 0, 0, 1, 0, 0); rg.globalCompositeOperation = 'copy'; rg.drawImage(riderCv, 0, 0); rg.globalCompositeOperation = 'source-in'; rg.fillStyle = 'rgba(180,198,245,.85)'; rg.fillRect(0, 0, riderRim.width, riderRim.height); rg.globalCompositeOperation = 'source-over'; }
    const stamp = (cv, ox, oy) => { g.save(); g.globalAlpha = al; g.translate(r.x + ox, r.y + oy); g.scale(r.dir * S, S); g.drawImage(cv, -OX, -OY, CW, CH); g.restore(); };
    stamp(riderRim, -1.8, -1.8); stamp(riderCv, 0, 0);
    // ghost-fire: from the empty collar and from each hoof
    const nx = r.x + r.dir * 2 * S, ny = r.y - 52 * S;
    g.save(); g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; U.glow(g, nx, ny - 6, 22 * S / 1.5, 'rgba(110,255,150,A)', 0.55);
    for (let k = 0; k < 3; k++) { const f = (t * 2 + k / 3) % 1; g.fillStyle = `rgba(150,255,170,${0.6 * (1 - f)})`; g.beginPath(); const fx = nx - r.dir * f * 18 + Math.sin(t * 9 + k) * 3, fy = ny - f * 26; g.moveTo(fx, fy - 9); g.quadraticCurveTo(fx + 4, fy, fx, fy + 3); g.quadraticCurveTo(fx - 4, fy, fx, fy - 9); g.fill(); }
    for (const [hx, hy] of hooves.slice(0, 4)) { const wx = r.x + r.dir * hx * S, wy = r.y + hy * S; U.glow(g, wx, wy, 14, 'rgba(110,255,150,A)', 0.5); }
    U.glow(g, r.x + r.dir * 50 * S, r.y - 36 * S, 5, 'rgba(255,60,40,A)', 0.9); // the horse's eye
    g.restore();
    // the pumpkin lantern
    const ps = S / 1.15, px = r.x + r.dir * 29 * S, py = r.y - 64 * S - 9 * ps; // held up in his fist, not on a pole
    g.save(); g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; U.glow(g, px, py, 60 * ps, 'rgba(255,140,30,A)', 0.7 + Math.sin(t * 13) * 0.1); g.restore();
    g.save(); g.globalAlpha = al; g.translate(px, py); g.scale(ps, ps);
    g.fillStyle = '#e06a10'; U.ellipse(g, -4, 0, 7, 8.5); g.fill(); U.ellipse(g, 4, 0, 7, 8.5); g.fill(); g.fillStyle = '#ff8a1a'; U.ellipse(g, 0, 0, 7.5, 9); g.fill();
    g.strokeStyle = 'rgba(150,60,0,.6)'; g.lineWidth = 0.8; for (const x of [-4, 4]) { g.beginPath(); g.moveTo(x, -8); g.quadraticCurveTo(x * 1.4, 0, x, 8); g.stroke(); }
    g.fillStyle = '#3a2a10'; g.fillRect(-1, -12, 2, 4.5);
    g.fillStyle = '#fff1a0'; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-3, -6); g.lineTo(-1, -2); g.moveTo(1, -2); g.lineTo(4, -6); g.lineTo(6, -2); g.fill();
    g.beginPath(); g.moveTo(-6, 2); g.lineTo(-3, 5); g.lineTo(0, 3); g.lineTo(3, 5); g.lineTo(6, 2); g.lineTo(3, 3.5); g.lineTo(0, 1.6); g.lineTo(-3, 3.5); g.closePath(); g.fill();
    g.restore();
  }
  function drawHand(g, x, y, h, s, ph, t, dir) {
    if (h < 0.02) return; const K = 0.4; g.fillStyle = '#120f0c'; U.ellipse(g, x, y + 1, 9 * s, 3 * s); g.fill(); g.save(); g.beginPath(); g.rect(x - 20, y - 60, 40, 60); g.clip(); g.translate(x, y + (1 - h) * 70 * s * K); g.scale(s * dir * K, s * K);
    const claw = Math.sin(t * 2.2 + ph), sway = Math.sin(t * 0.9 + ph) * 0.12; g.rotate(sway);
    g.fillStyle = '#3e4a36'; g.beginPath(); g.moveTo(-6, 4); g.lineTo(-5, -38); g.lineTo(5, -40); g.lineTo(7, 4); g.fill();
    g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(-8, -10); g.lineTo(-7, -22); g.lineTo(8, -24); g.lineTo(9, -12); g.lineTo(4, -14); g.lineTo(0, -9); g.lineTo(-4, -13); g.fill();
    g.fillStyle = '#5a6a4c'; g.beginPath(); g.ellipse(0, -46, 8, 9, 0, 0, TAU); g.fill();
    g.strokeStyle = '#5a6a4c'; g.lineWidth = 3.2; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const fx = -6 + i * 4, bend = 0.4 + claw * 0.35; g.beginPath(); g.moveTo(fx, -52); g.quadraticCurveTo(fx + (i - 1.5) * 1.5, -62, fx + (i - 1.5) * 2 + bend * 5, -66 + bend * 4); g.stroke(); }
    g.beginPath(); g.moveTo(7, -46); g.quadraticCurveTo(13, -50, 12 + claw * 2, -56); g.stroke();
    g.strokeStyle = 'rgba(170,200,150,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, -40); g.lineTo(-3, -8); g.stroke();
    g.restore();
  }
  function drawZombie(g, z, t) {
    const ZK = 0.42, lift = (1 - z.rise) * 100, walk = z.state === 'walk', st = walk ? Math.sin(z.ph * 3) * 4 : 0; g.fillStyle = '#120f0c'; U.ellipse(g, z.x0, z.y + 1, 14, 4); g.fill(); g.save(); g.beginPath(); g.rect(z.x - 30, z.y - 90, 60, 90); g.clip(); g.translate(z.x, z.y); g.scale(z.dir * ZK, ZK); g.translate(0, lift);
    const lean = walk ? 0.15 : 0.05 + Math.sin(t * 3) * 0.05; g.rotate(lean);
    g.fillStyle = '#1e1a22'; g.fillRect(-9 + st, -34, 7, 34); g.fillRect(2 - st, -34, 7, 34);
    g.fillStyle = '#3a4a3a'; g.beginPath(); g.moveTo(-13, -36); g.lineTo(-12, -72); g.lineTo(12, -74); g.lineTo(13, -36); g.lineTo(6, -32); g.lineTo(0, -37); g.lineTo(-6, -31); g.closePath(); g.fill();
    g.fillStyle = '#2a3428'; g.fillRect(-12, -60, 25, 3);
    g.strokeStyle = '#6a7a5a'; g.lineWidth = 5; g.lineCap = 'round'; const reach = Math.sin(t * 2) * 3; g.beginPath(); g.moveTo(8, -68); g.lineTo(30, -64 + reach); g.moveTo(-4, -68); g.lineTo(24, -58 - reach); g.stroke();
    g.fillStyle = '#7a8a66'; g.beginPath(); g.ellipse(2, -84, 10, 11, 0.1, 0, TAU); g.fill(); g.fillStyle = '#2a2a22'; g.beginPath(); g.moveTo(-8, -90); g.lineTo(-4, -96); g.lineTo(2, -94); g.lineTo(8, -97); g.lineTo(11, -88); g.lineTo(4, -91); g.fill();
    g.fillStyle = '#d8ff6a'; U.circle(g, 6, -86, 2); g.fill(); U.circle(g, 0, -85, 1.6); g.fill(); g.fillStyle = '#1a1a14'; g.fillRect(-1, -78, 9, 2);
    g.restore();
    if (z.rise > 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, z.x + 1.5 * z.dir, z.y + (lift - 85) * ZK, 8, 'rgba(200,255,100,A)', 0.4); g.restore(); }
  }
  function ghost(g, gh, t, vis) {
    const s = gh.s * (0.3 + gh.rise * 0.7), w = 17 * s, h = 24 * s, bob = Math.sin(t * 1.6 + gh.ph) * 5;
    g.save(); g.translate(gh.x, gh.y + bob); g.globalAlpha = vis * (0.4 + gh.rise * 0.6);
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, 0, w * 3.4, 'rgba(140,220,255,A)', 0.45); g.restore();
    const lean = U.clamp(gh.vx * 0.01, -0.4, 0.4); g.rotate(lean);
    g.fillStyle = 'rgba(232,245,255,.9)'; g.beginPath(); g.moveTo(-w, 0); g.arc(0, -h * 0.35, w, Math.PI, 0); g.lineTo(w, h * 0.6);
    for (let i = 5; i >= 0; i--) { const x = -w + (i / 5) * 2 * w; g.lineTo(x, h * 0.6 + (i % 2 ? 9 : 0) + Math.sin(t * 5 + i) * 3); } g.closePath(); g.fill();
    g.fillStyle = '#121a2e'; U.ellipse(g, -w * 0.36, -h * 0.4, 3, 4.6); g.fill(); U.ellipse(g, w * 0.36, -h * 0.4, 3, 4.6); g.fill(); U.ellipse(g, 0, -h * 0.05, 3, 4 + Math.sin(t * 3 + gh.ph) * 1.2); g.fill();
    g.restore();
  }

  function draw(g) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, gy = groundY();
    g.drawImage(bg, 0, 0, W, H);
    if (moonSpr) g.drawImage(moonSpr, moon.x - moon.r * 6, moon.y - moon.r * 6, moon.r * 12, moon.r * 12);
    // clouds sliding across the moon (dark with moonlit rims)
    for (const c of clouds) { g.save(); g.translate(c.x, c.y); const q = U.rng(c.seed); for (let i = 0; i < 9; i++) { const x = (q() - 0.5) * c.w, y = (q() - 0.5) * 18, r = 22 + q() * 30; U.glow(g, x, y - 6, r * 1.3, 'rgba(170,180,230,A)', 0.18); g.fillStyle = 'rgba(16,18,40,.55)'; U.ellipse(g, x, y, r * 1.8, r * 0.45); g.fill(); } g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const mw of mansion) if (mw.on) U.glow(g, mw.x, mw.y, 14, 'rgba(255,200,90,A)', 0.55 + Math.sin(t * 7 + mw.ph) * 0.1); g.restore();
    g.fillStyle = '#ffd36b'; for (const mw of mansion) if (mw.on) g.fillRect(mw.x - 3.5, mw.y - 4.5, 7, 9);
    for (const b of bats) { const f = Math.sin(b.ph); g.save(); g.translate(b.x, b.y); g.scale(b.vx < 0 ? -1 : 1, 1); g.fillStyle = '#05060d'; U.ellipse(g, 0, 0, 5, 3); g.fill(); g.beginPath(); g.moveTo(-2, 0); g.lineTo(-10, -6 * f); g.lineTo(-14, -2 * f); g.lineTo(-8, 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(2, 0); g.lineTo(10, -6 * f); g.lineTo(14, -2 * f); g.lineTo(8, 2); g.closePath(); g.fill(); g.restore(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    drawRider(g, t); // in front of the hills: he never disappears behind a mountain
    for (const hd of hands) drawHand(g, hd.x, hd.y, hd.h, hd.s, hd.ph, t, hd.dir);
    if (zombie) drawZombie(g, zombie, t);
    g.fillStyle = '#1a1410'; for (const p of dirt) { U.circle(g, p.x, p.y, 2); g.fill(); }
    // owl eyes in the big tree
    if (owl && blinkT > 0) { g.fillStyle = '#ffd84a'; U.circle(g, owl.x - 4, owl.y, 2.6); g.fill(); U.circle(g, owl.x + 4, owl.y, 2.6); g.fill(); g.fillStyle = '#000'; U.circle(g, owl.x - 4, owl.y, 1); g.fill(); U.circle(g, owl.x + 4, owl.y, 1); g.fill(); }
    for (const c of crows) { g.save(); g.translate(c.x, c.y - (c.flap > 0 ? Math.sin((1.2 - c.flap) * Math.PI / 1.2) * 18 : 0)); g.fillStyle = '#04050b'; U.ellipse(g, 0, 0, 6, 4.5); g.fill(); U.circle(g, 5, -4, 3); g.fill(); g.beginPath(); g.moveTo(7, -4); g.lineTo(12, -3); g.lineTo(7, -2); g.fill(); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-12, 4); g.lineTo(-5, 3); g.fill(); if (c.flap > 0) { const f = Math.sin(t * 30); g.beginPath(); g.moveTo(-2, -2); g.lineTo(-8, -12 * f); g.lineTo(4, -2); g.fill(); } g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const l of lights) { const f = 0.8 + Math.sin(t * 9 + l.s * 3) * 0.1 + Math.sin(t * 23 + l.s) * 0.06; if (l.k === 'pumpkin') U.glow(g, l.x, l.y, 34, 'rgba(255,140,40,A)', 0.6 * f); else if (l.k === 'crypt') U.glow(g, l.x, l.y, 46, 'rgba(110,255,170,A)', 0.4 + Math.sin(t * 1.5) * 0.1); else U.glow(g, l.x, l.y, 90, 'rgba(255,200,110,A)', 0.5 * f); }
    for (const w of wisps) { const f = 0.7 + Math.sin(t * 6 + w.ph) * 0.3; U.glow(g, w.x, w.y, 26, 'rgba(90,170,255,A)', 0.6 * f); U.glow(g, w.x, w.y, 8, 'rgba(210,240,255,A)', 0.9 * f); }
    g.restore();
    for (const gh of ghosts) { let vis = 0.45; if (m.power > 0.05) vis += U.clamp(1 - Math.hypot(gh.x - m.x, gh.y - m.y) / 260, 0, 1) * 0.55 * m.power; ghost(g, gh, t, vis); }
    // rolling fog
    const ox = (t * 14) % 1600; g.globalAlpha = 0.9; for (let x = -ox; x < W; x += 1600) g.drawImage(fog, x, gy - 170, 1600, 240); const ox2 = (t * 7) % 1600; g.globalAlpha = 0.55; for (let x = -ox2 - 500; x < W; x += 1600) g.drawImage(fog, x, gy - 300, 1600, 240); g.globalAlpha = 1;
    if (m.power > 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, m.x, m.y, 200, 'rgba(255,200,120,A)', 0.42 * m.power * (0.93 + Math.sin(t * 11) * 0.05)); g.restore(); g.save(); g.globalAlpha = m.power; g.translate(m.x, m.y); g.strokeStyle = '#1a1a22'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -4, 5, Math.PI, 0); g.stroke(); g.fillStyle = '#1a1a22'; g.fillRect(-6, -3, 12, 2.5); g.fillStyle = '#ffdc8f'; g.fillRect(-4.5, -0.5, 9, 9); g.fillStyle = '#1a1a22'; g.fillRect(-6, 8.5, 12, 2.5); g.restore(); }
    if (bolt) { const a = 1 - bolt.t / 0.45; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(200,220,255,${a})`; g.lineWidth = 3.5; g.lineJoin = 'round'; U.poly(g, bolt.pts, false); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.4; U.poly(g, bolt.pts, false); g.stroke(); g.restore(); }
    if (flash > 0) { g.fillStyle = `rgba(200,210,255,${flash * 0.5})`; g.fillRect(0, 0, W, H); }
  }

  function click(x, y) {
    const pts = [[x + U.rand(-120, 120), -10]]; let px = pts[0][0], py = -10; while (py < y) { py += U.rand(30, 60); px += U.rand(-40, 40) + (x - px) * 0.25; pts.push([px, Math.min(py, y)]); } pts.push([x, y]);
    bolt = { pts, t: 0 }; flash = 1; ghosts.push(newGhost(x, y)); if (ghosts.length > 7) ghosts.shift();
    E.say(x, y - 20, U.pick(['something woke up. it is grumpy.', 'who disturbs my eternal nap?', 'the dead would like a word']), 2.4);
  }
  return { dbg: () => ({ rider, summon(k) { if (k === 'horseman') riderT = 0; } }), update, draw, click, resize() { makeBg(); init(); terrain.tick(); } };
};

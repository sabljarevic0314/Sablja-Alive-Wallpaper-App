'use strict';
// NEON CITY - side view of a rainy cyberpunk skyline at night. Every icon group is the upper floors of its own
// skyscraper: the icons sit on a dark glass facade framed by lit windows and neon trim, with a glowing sign
// and antenna on the roof. Behind: two layers of distant skyline under a hazy pink moon. Hover cars cruise
// in lanes, an ad blimp drifts by, searchlights sweep, rain falls, traffic streams along the street.
// Cursor = police drone with a searchlight cone, click = power surge (every sign flickers).
Modes.neon = function (E) {
  const TAU = U.TAU;
  const NEON = ['#ff2bd6', '#00e5ff', '#ffe600', '#7cff4f', '#ff7a2b', '#b56bff'];
  const SIGNS = ['NOODLES', 'BUY RAM', '404 CAFE', 'CTRL+Z', 'HOTEL', 'SABLJA', 'PING 1ms', 'DEFRAG', 'SUSHI', 'NO SIGNAL', 'OPEN 25/7', 'CYBER BAR'];
  const ADS = ['BUY MORE RAM', 'YOUR ICONS DESERVE BETTER', 'NOW WITH 20% MORE RAIN', 'CLEAN YOUR DESKTOP', 'SABLJA CORP: WE OWN THE SKY', 'FREE COOKIES (TRACKING)'];
  let bg = null, bgKey = '', towers = [], cars = [], rain = [], splash = [], street = [], blimp = null, surge = 0, quipCool = 6, drone = { x: 0, y: 0 }, rainC = null;

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(7);
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b0820'); gr.addColorStop(0.45, '#2a1048'); gr.addColorStop(0.78, '#6a1a5e'); gr.addColorStop(1, '#ff5a8a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // hazy moon with scanlines
      const mx = W * 0.7, my = H * 0.3, mr = Math.min(W, H) * 0.16;
      U.glow(g, mx, my, mr * 2.6, 'rgba(255,120,190,A)', 0.35);
      const mg = g.createLinearGradient(0, my - mr, 0, my + mr); mg.addColorStop(0, '#ffe3f1'); mg.addColorStop(1, '#ff7ab8'); g.fillStyle = mg; U.circle(g, mx, my, mr); g.fill();
      g.fillStyle = 'rgba(42,16,72,.85)'; for (let i = 0; i < 7; i++) { const y = my + mr * (0.1 + i * 0.13), h = 2 + i * 1.6; g.fillRect(mx - mr, y, mr * 2, h); }
      // distant skylines (2 layers)
      for (const [col, lit, base, hMin, hMax, wMin, wMax, a] of [['#2a1446', 'rgba(255,170,220,', 0.55, 0.15, 0.45, 30, 70, 0.5], ['#170c2b', 'rgba(140,230,255,', 0.62, 0.1, 0.38, 40, 110, 0.75]]) {
        let x = -20; while (x < W) { const w = wMin + r() * (wMax - wMin), h = H * (hMin + r() * (hMax - hMin)), top = H * base + H * 0.45 - h - H * 0.25; g.fillStyle = col; g.fillRect(x, top, w, H - top);
          if (r() < 0.3) { g.fillRect(x + w / 2 - 1, top - 30 - r() * 40, 2, 40); }
          for (let wy = top + 8; wy < H; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (r() < 0.18) { g.fillStyle = lit + (a * (0.4 + r() * 0.6)) + ')'; g.fillRect(wx, wy, 3, 4); }
          g.fillStyle = col; x += w + r() * 6; }
      }
      const fog = g.createLinearGradient(0, H * 0.55, 0, H); fog.addColorStop(0, 'rgba(255,90,150,0)'); fog.addColorStop(1, 'rgba(255,90,150,.22)'); g.fillStyle = fog; g.fillRect(0, H * 0.55, W, H * 0.45);
    });
    // street lights
    street = []; for (let i = 0; i < Math.round(W / 40); i++) street.push({ x: Math.random() * W, dir: Math.random() < 0.5 ? 1 : -1, sp: U.rand(60, 140), lane: Math.random() });
    cars = Array.from({ length: 7 }, (_, i) => mkCar(true));
    rain = Array.from({ length: Math.round(W * H / 6000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(700, 1000), l: U.rand(12, 24), z: Math.random() }));
    blimp = { x: -400, y: H * 0.18, wait: 6, text: U.pick(ADS) };
  }
  function mkCar(any) { const W = E.w, H = E.h, dir = Math.random() < 0.5 ? 1 : -1, z = Math.random(); return { x: any ? Math.random() * W : (dir > 0 ? -80 : W + 80), y: H * (0.12 + Math.random() * 0.62), dir, z, sp: (90 + z * 160) * dir, c: U.pick(NEON), trail: [], bob: Math.random() * 6 }; }
  makeBg();

  // ------------------------------------------------------------ towers (one per icon group), cached
  function build(g, icons) {
    const H = E.h, groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135);
    towers = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1));
      const x0 = c.x0 - 40 - 34 * k, x1 = c.x1 + 40 + 34 * k, top = c.y0 - 34 - 56 * k;
      return { c, x0, x1, top, col: NEON[c.seed % NEON.length], col2: NEON[(c.seed + 3) % NEON.length], sign: SIGNS[c.seed % SIGNS.length], seed: c.seed, k };
    }).sort((a, b) => a.top - b.top);
    for (const t of towers) {
      const { x0, x1, top, c } = t, w = x1 - x0, r = U.rng(t.seed);
      // body: glass gradient + side shading
      const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#2a2347'); gr.addColorStop(0.5, '#1a1630'); gr.addColorStop(1, '#0e0c1c'); g.fillStyle = gr; g.fillRect(x0, top, w, H - top);
      // setback crown
      g.fillStyle = '#231d3d'; g.fillRect(x0 + w * 0.12, top - 22, w * 0.76, 22); g.fillStyle = '#2d2650'; g.fillRect(x0 + w * 0.3, top - 40, w * 0.4, 18);
      // windows: grid, lit at random, never behind icons (keeps labels readable)
      for (let wy = top + 12; wy < H; wy += 16) for (let wx = x0 + 10; wx < x1 - 12; wx += 13) {
        if (U.onIcon(c.icons, wx + 4, wy + 5, 10)) continue;
        const lit = r() < 0.42; g.fillStyle = lit ? (r() < 0.7 ? 'rgba(255,214,140,.85)' : 'rgba(140,235,255,.8)') : 'rgba(60,55,100,.55)'; g.fillRect(wx, wy, 8, 9);
      }
      // dark glass panel behind the icons
      for (const ic of c.icons) { g.fillStyle = 'rgba(8,6,18,.55)'; g.beginPath(); g.roundRect(ic.cx - 44, ic.cy - 38, 88, 108, 8); g.fill(); }
      // neon trim: vertical edges + roof line
      g.lineWidth = 8; g.strokeStyle = t.col; g.globalAlpha = 0.25; g.beginPath(); g.moveTo(x0 + 3, H); g.lineTo(x0 + 3, top); g.lineTo(x1 - 3, top); g.lineTo(x1 - 3, H); g.stroke();
      g.globalAlpha = 1; g.lineWidth = 2.2; g.stroke();
      // antenna + water tank
      g.fillStyle = '#3a3360'; g.fillRect(x0 + w * 0.5 - 2, top - 90, 4, 52); g.fillRect(x0 + w * 0.2, top - 34, 20, 14); g.fillStyle = '#2b254b'; g.fillRect(x0 + w * 0.2 + 3, top - 22, 3, 6); g.fillRect(x0 + w * 0.2 + 14, top - 22, 3, 6);
      t.ant = [x0 + w * 0.5, top - 90];
    }
  }
  const terrain = U.terrain(E, build);

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse; quipCool -= dt; surge = Math.max(0, surge - dt);
    for (const s of street) { s.x += s.dir * s.sp * dt; if (s.x > W + 20) s.x = -20; if (s.x < -20) s.x = W + 20; }
    for (let i = 0; i < cars.length; i++) { const c = cars[i]; c.x += c.sp * dt; c.bob += dt; c.trail.push([c.x, c.y + Math.sin(c.bob * 2) * 2]); if (c.trail.length > 14) c.trail.shift(); if (c.x < -120 || c.x > W + 120) cars[i] = mkCar(false); }
    for (const p of rain) { p.y += p.v * dt; p.x -= p.v * 0.1 * dt; if (p.y > H) { if (p.z > 0.6) splash.push({ x: p.x, y: H - 6 - Math.random() * 30, t: 0 }); p.y = -30; p.x = Math.random() * (W + 100); } }
    // rain splashes on rooftops
    if (towers.length && Math.random() < dt * 20) { const t = U.pick(towers); splash.push({ x: U.rand(t.x0 + 6, t.x1 - 6), y: t.top - 1, t: 0 }); }
    for (let i = splash.length - 1; i >= 0; i--) { splash[i].t += dt; if (splash[i].t > 0.35) splash.splice(i, 1); } if (splash.length > 80) splash.splice(0, splash.length - 80);
    if (blimp.wait > 0) blimp.wait -= dt; else { blimp.x += 24 * dt; if (blimp.x > W + 400) { blimp.x = -420; blimp.wait = U.rand(30, 60); blimp.y = U.rand(H * 0.08, H * 0.3); blimp.text = U.pick(ADS); } }
    if (m.power > 0.05) { drone.x += (m.x - drone.x) * Math.min(1, dt * 3); drone.y += (m.y - 50 - drone.y) * Math.min(1, dt * 3); } else { drone.x = m.x; drone.y = m.y - 50; }
    if (quipCool < 0 && Math.random() < dt * 0.03 && cars.length) { const c = U.pick(cars); if (c.x > 50 && c.x < W - 50) { E.say(c.x, c.y - 16, U.pick(['beep beep, sky lane!', 'is it ever NOT raining?', 'rent is 9000 credits', 'my car has more RGB than your PC']), 2.6); quipCool = 10; } }
  }

  function drawCar(g, c, t) {
    const s = 0.6 + c.z * 0.7, a = 0.55 + c.z * 0.45;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 1; i < c.trail.length; i++) { g.strokeStyle = c.c; g.globalAlpha = (i / c.trail.length) * 0.5 * a; g.lineWidth = 3 * s * i / c.trail.length; g.beginPath(); g.moveTo(c.trail[i - 1][0], c.trail[i - 1][1]); g.lineTo(c.trail[i][0], c.trail[i][1]); g.stroke(); }
    g.globalAlpha = a; U.glow(g, c.x + c.dir * 18 * s, c.y, 26 * s, 'rgba(255,240,200,A)', 0.5); g.restore();
    g.save(); g.translate(c.x, c.y + Math.sin(c.bob * 2) * 2); g.scale(c.dir * s, s); g.globalAlpha = a;
    g.fillStyle = '#2a2744'; g.beginPath(); g.moveTo(-20, 4); g.lineTo(-16, -4); g.lineTo(-4, -8); g.lineTo(10, -8); g.lineTo(20, 0); g.lineTo(18, 6); g.lineTo(-18, 7); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,220,255,.7)'; g.beginPath(); g.moveTo(-2, -7); g.lineTo(9, -7); g.lineTo(15, -1); g.lineTo(-2, -1); g.fill();
    g.fillStyle = c.c; g.fillRect(-18, 4, 36, 2); g.fillStyle = '#ff2b4a'; g.fillRect(-20, 0, 3, 3); g.fillStyle = '#fff6d0'; g.fillRect(18, 0, 3, 3);
    g.globalAlpha = a * (0.5 + Math.sin(t * 20) * 0.3); g.fillStyle = c.c; g.fillRect(-14, 8, 28, 1.5);
    g.restore();
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    g.drawImage(bg, 0, 0, W, H);
    // searchlights
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) { const bx = W * (0.25 + i * 0.5), a = -Math.PI / 2 + Math.sin(t * 0.25 + i * 2) * 0.55, L = H * 1.1; const gr = g.createLinearGradient(bx, H, bx + Math.cos(a) * L, H + Math.sin(a) * L); gr.addColorStop(0, 'rgba(200,220,255,.16)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(bx - 6, H); g.lineTo(bx + Math.cos(a - 0.05) * L, H + Math.sin(a - 0.05) * L); g.lineTo(bx + Math.cos(a + 0.05) * L, H + Math.sin(a + 0.05) * L); g.lineTo(bx + 6, H); g.fill(); }
    g.restore();
    // far cars (behind towers)
    for (const c of cars) if (c.z < 0.45) drawCar(g, c, t);
    // ad blimp
    if (blimp.wait <= 0) { const bx = blimp.x, by = blimp.y + Math.sin(t * 0.5) * 6; g.save(); g.fillStyle = '#231c3d'; U.ellipse(g, bx, by, 150, 42); g.fill(); g.fillStyle = '#2f2652'; U.ellipse(g, bx, by - 10, 140, 26); g.fill(); g.beginPath(); g.moveTo(bx - 140, by); g.lineTo(bx - 175, by - 30); g.lineTo(bx - 168, by); g.lineTo(bx - 175, by + 30); g.fill();
      const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.2) : 1; g.globalAlpha = fl; g.fillStyle = '#0a0818'; g.fillRect(bx - 110, by - 16, 220, 32); g.font = '800 15px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const hue = (t * 40) % 360; g.fillStyle = `hsl(${hue},100%,65%)`; g.save(); g.beginPath(); g.rect(bx - 108, by - 16, 216, 32); g.clip(); const tw = g.measureText(blimp.text).width; const off = ((t * 50) % (tw + 220)); g.fillText(blimp.text, bx + 110 + tw / 2 - off, by + 1); g.restore(); g.restore(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // rooftop signs + antenna lights (animated)
    g.font = '900 18px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const tw of towers) {
      const on = Math.sin(t * 2.5 + tw.seed) > 0.5; if (on) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, tw.ant[0], tw.ant[1], 16, 'rgba(255,40,60,A)', 0.9); g.restore(); g.fillStyle = '#ff3b4f'; U.circle(g, tw.ant[0], tw.ant[1], 2.4); g.fill(); }
      const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.1) : (Math.sin(t * 13 + tw.seed) > 0.985 ? 0.25 : 1), x = (tw.x0 + tw.x1) / 2 + (tw.x1 - tw.x0) * 0.2, y = tw.top - 56, txt = tw.sign;
      const w = g.measureText(txt).width + 22; g.globalAlpha = 0.9; g.fillStyle = '#120e22'; g.fillRect(x - w / 2, y - 14, w, 28); g.strokeStyle = '#3a3360'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w / 3, y + 14); g.lineTo(x - w / 3, tw.top - 40); g.moveTo(x + w / 3, y + 14); g.lineTo(x + w / 3, tw.top - 40); g.stroke();
      g.globalAlpha = fl; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, w * 0.7, 'rgba(255,255,255,A)', 0.05); g.restore(); g.strokeStyle = tw.col2; g.lineWidth = 2; g.strokeRect(x - w / 2 + 3, y - 11, w - 6, 22); g.fillStyle = tw.col2; g.fillText(txt, x, y + 1); g.globalAlpha = 1;
    }
    // near cars (in front of towers)
    for (const c of cars) if (c.z >= 0.45) drawCar(g, c, t);
    // street with traffic light streams
    g.fillStyle = '#0a0814'; g.fillRect(0, H - 30, W, 30); g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of street) { const y = H - 22 + s.lane * 12; g.fillStyle = s.dir > 0 ? 'rgba(255,240,200,.9)' : 'rgba(255,50,70,.9)'; g.fillRect(s.x, y, 4, 2); U.glow(g, s.x, y, 10, s.dir > 0 ? 'rgba(255,230,180,A)' : 'rgba(255,40,60,A)', 0.4); }
    g.restore();
    // rain
    if (!rainC) rainC = 'rgba(190,210,255,.28)';
    g.strokeStyle = rainC; g.lineWidth = 1; g.beginPath(); for (const p of rain) { g.moveTo(p.x, p.y); g.lineTo(p.x + p.l * 0.1, p.y - p.l); } g.stroke();
    g.strokeStyle = 'rgba(200,220,255,.45)'; for (const s of splash) { const k = s.t / 0.35; g.beginPath(); g.moveTo(s.x - 5 * k, s.y - 4 * k); g.lineTo(s.x, s.y); g.lineTo(s.x + 5 * k, s.y - 4 * k); g.stroke(); }
    // police drone with searchlight cone
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(drone.x, drone.y, drone.x, drone.y + 220); gr.addColorStop(0, 'rgba(210,230,255,.35)'); gr.addColorStop(1, 'rgba(210,230,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(drone.x - 4, drone.y + 6); g.lineTo(drone.x - 70, drone.y + 220); g.lineTo(drone.x + 70, drone.y + 220); g.lineTo(drone.x + 4, drone.y + 6); g.fill();
      const blink = Math.sin(t * 10) > 0; U.glow(g, drone.x - 16, drone.y, 12, blink ? 'rgba(255,40,60,A)' : 'rgba(40,120,255,A)', 0.9); g.globalCompositeOperation = 'source-over';
      g.translate(drone.x, drone.y); g.fillStyle = '#2b2f45'; g.beginPath(); g.roundRect(-12, -5, 24, 10, 4); g.fill(); g.strokeStyle = '#555c80'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -8); g.lineTo(20, -8); g.stroke(); g.fillStyle = 'rgba(200,210,240,.5)'; for (const x of [-20, 20]) { U.ellipse(g, x, -9, 10 * Math.abs(Math.sin(t * 40)), 2); g.fill(); } g.restore(); }
    if (surge > 0) { g.fillStyle = `rgba(170,120,255,${surge * 0.12})`; g.fillRect(0, 0, W, H); }
  }
  function click(x, y) { surge = 1.2; E.say(x, y, U.pick(['POWER SURGE', 'who unplugged the city?', 'blackout speedrun']), 2); }
  return { update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

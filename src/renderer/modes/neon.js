'use strict';
// NEON CITY - a cyberpunk megacity on a clear retrowave night, side view. Every icon group is the upper floors of its own
// skyscraper (obelisk, stacked blocks, sky pod, ziggurat, twin-pylon gate or hourglass): the icons sit on dark
// smart-glass framed by window strips, neon edge trims, vertical katakana signs, a holo-billboard and a rooftop sign.
// Wires strung with paper lanterns hang between the towers. Behind: smog lit magenta from below, a retrowave sun,
// a tall arcology pyramid, a holo globe, neon obelisk spires, two layers of dense skyline, an elevated maglev line, streams of distant air traffic and a giant hologram koi
// swimming through the sky. Up close: flying cars with light trails, a police spinner, an ad blimp, a glossy
// street reflecting the neon, umbrella-carrying pedestrians, steam vents and a ramen stall.
// Cursor = police drone with a searchlight, click = a few paper lanterns drift up.
// Big event: a citywide hack - blackout, then the city lights turn red and grinning evil smileys take over the boards.
Modes.neon = function (E) {
  const TAU = U.TAU;
  const NEON = ['#ff2bd6', '#00e5ff', '#ffe600', '#7cff4f', '#ff5a3c', '#b56bff', '#ff3d7f', '#38ffd1'];
  const RGB = { '#ff2bd6': '255,43,214', '#00e5ff': '0,229,255', '#ffe600': '255,230,0', '#7cff4f': '124,255,79', '#ff5a3c': '255,90,60', '#b56bff': '181,107,255', '#ff3d7f': '255,61,127', '#38ffd1': '56,255,209' };
  const VSIGNS = ['ラーメン', 'ネオン', '電脳街', '酒場', 'ホテル', '寿司', 'カラオケ', '夜市', '未来', 'サイバー', '薬局', '24時間'];
  const HSIGNS = ['NOODLES', 'BUY RAM', '404 CAFE', 'CTRL+Z', 'HOTEL ∞', 'SABLJA', 'PING 1ms', 'DEFRAG', 'SUSHI', 'NO SIGNAL', 'OPEN 25/7', 'CYBER BAR', 'PACHINKO', 'DATA BANK'];
  const ADS = ['BUY MORE RAM', 'YOUR ICONS DESERVE BETTER', 'NOW WITH 20% MORE NEON', 'CLEAN YOUR DESKTOP', 'SABLJA CORP: WE OWN THE SKY', 'FREE COOKIES (TRACKING)', 'UPGRADE YOUR EYES TODAY'];
  const JP = '"Yu Gothic UI", "Yu Gothic", Meiryo, "MS Gothic", sans-serif';
  let bg = null, bgKey = '', towers = [], wires = [], billboards = [], vsigns = [], hsigns = [], cars = [], streams = [], peds = [], vents = [], steam = [], stall = null;
  let blimp = null, train = null, trainT = 8, police = null, policeT = 20, surge = 0, quipCool = 6, drone = { x: 0, y: 0 };
  const streetY = () => E.h - (E.safeBottom || 0) - 34;
  const trackY = () => E.h * 0.6;

  // ------------------------------------------------------------ skyline landmarks
  // retrowave sun, holo globe, obelisk spires and the arcology pyramid; positions are fractions of the screen
  const SKY = { sun: [0.52, 0.4, 0.23], pyr: [0.22, 0.09, 0.15], globe: [0.8, 0.24, 0.11] };
  const near = (x, cx, s) => Math.exp(-(((x - cx) / s) ** 2));
  // the dense skyline dips in front of the landmarks so they stay visible
  const dip = (x, W) => 1 - Math.max(0.42 * near(x, W * SKY.sun[0], W * SKY.sun[2] * 0.55), 0.34 * near(x, W * SKY.pyr[0], W * 0.09), 0.25 * near(x, W * SKY.globe[0], W * 0.08));
  function landmarks(g, tube, r, W, H) {
    const C = SKY;
    const lg = (y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    const poly = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    // ---- retrowave sun
    { const sx = W * C.sun[0], sy = H * C.sun[1], q = H * C.sun[2];
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, sx, sy, q * 2.2, 'rgba(255,60,150,A)', 0.38); g.restore();
      const cv = U.cache(W, H, (s) => { const l = s.createLinearGradient(0, sy - q, 0, sy + q); l.addColorStop(0, '#ffe873'); l.addColorStop(0.48, '#ff7a55'); l.addColorStop(1, '#ff2bb0'); s.fillStyle = l; s.beginPath(); s.arc(sx, sy, q, 0, TAU); s.fill(); s.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 12; i++) s.fillRect(0, sy - q * 0.08 + i * q * 0.097, W, 1.5 + i * 1.35); });
      g.drawImage(cv, 0, 0, W, H); cv.width = cv.height = 0; }
    // ---- holo globe with orbit rings
    { const mx = W * C.globe[0], my = H * C.globe[1], q = H * C.globe[2];
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, mx, my, q * 2.2, 'rgba(0,200,255,A)', 0.22); g.restore();
      const f = g.createLinearGradient(mx - q, my - q, mx + q, my + q); f.addColorStop(0, 'rgba(60,190,255,.34)'); f.addColorStop(1, 'rgba(120,60,220,.14)'); g.fillStyle = f; U.circle(g, mx, my, q); g.fill();
      g.strokeStyle = 'rgba(120,235,255,.55)'; g.lineWidth = 1; for (let i = -4; i <= 4; i++) { const k = i / 5, hw = Math.sqrt(1 - k * k) * q; g.beginPath(); g.ellipse(mx, my + k * q, hw, hw * 0.13, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(mx, my, Math.abs(k) * q, q, 0, 0, TAU); g.stroke(); }
      g.strokeStyle = '#00e5ff'; g.lineWidth = 1.6; U.circle(g, mx, my, q); g.stroke();
      for (const [s, col, a] of [[1.45, '#00e5ff', 0.95], [1.72, '#ff2bd6', 0.75]]) { g.save(); g.translate(mx, my); g.rotate(-0.24); g.strokeStyle = col; g.globalAlpha = a * 0.2; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, q * s, q * s * 0.2, 0, -0.35, Math.PI + 0.35); g.stroke(); g.globalAlpha = a; g.lineWidth = 1.6; g.stroke(); g.fillStyle = col; U.circle(g, Math.cos(s * 1.3) * q * s, Math.sin(s * 1.3) * q * s * 0.2, 4); g.fill(); g.restore(); } }
    // ---- obelisk spires, in the city's own neon-outline language
    for (let i = 0; i < 9; i++) {
      const x = W * (0.035 + i * 0.117) + (r() - 0.5) * W * 0.04; if (Math.abs(x - W * C.pyr[0]) < W * C.pyr[2] * 0.6 || Math.abs(x - W * C.sun[0]) < H * C.sun[2] * 0.95 || Math.abs(x - W * C.globe[0]) < H * C.globe[2] * 0.8) continue;
      const w = 30 + r() * 42, top = H * (0.07 + r() * 0.24), col = U.pick(['#00e5ff', '#ff2bd6', '#38ffd1', '#b56bff']);
      const path = () => { g.beginPath(); g.moveTo(x - w / 2, H); g.lineTo(x - w * 0.36, top + w * 1.5); g.quadraticCurveTo(x - w * 0.24, top + w * 0.4, x, top - w * 0.4); g.quadraticCurveTo(x + w * 0.24, top + w * 0.4, x + w * 0.36, top + w * 1.5); g.lineTo(x + w / 2, H); };
      path(); g.fillStyle = 'rgba(16,18,60,.93)'; g.fill();
      g.save(); path(); g.clip(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, top - w, w, H);
      for (let y = top + w * 0.6; y < H; y += 7) { const band = Math.floor(y / 7) % 9; if (band > 5) continue; g.globalAlpha = band === 0 ? 0.8 : 0.3; g.fillStyle = band === 0 ? '#ff2bd6' : col; g.fillRect(x - w / 2, y, w, 1.5); } g.globalAlpha = 1; g.restore();
      g.save(); g.strokeStyle = col; path(); g.globalAlpha = 0.16; g.lineWidth = 8; g.stroke(); g.globalAlpha = 0.95; g.lineWidth = 1.4; g.stroke(); g.restore();
      tube([[x, top - w * 0.4], [x, H]], col, 0.8);
      g.fillStyle = 'rgba(255,50,70,.9)'; g.fillRect(x - 1, top - w * 0.4 - 26, 2, 26); U.circle(g, x, top - w * 0.4 - 27, 2.2); g.fill();
    }
    // ---- the arcology pyramid
    { const px = W * C.pyr[0], pt = H * C.pyr[1], pb = H * 0.9, pw = W * C.pyr[2], tw = 16;
      const hw = (y) => U.lerp(tw, pw, (y - pt) / (pb - pt));
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, px, pt, H * 0.2, 'rgba(255,60,200,A)', 0.3); g.restore();
      poly(lg(pt, pb, [[0, '#2a1c6c'], [0.6, '#1d1450'], [1, '#3a1458']]), [[px - pw, pb], [px - tw, pt], [px, pt], [px, pb]]);
      poly(lg(pt, pb, [[0, '#170f44'], [0.6, '#100a30'], [1, '#24093a']]), [[px, pb], [px, pt], [px + tw, pt], [px + pw, pb]]);
      let n = 0; for (let y = pt + 9; y < pb; y += 8, n++) { const h = hw(y); let x = px - h + 5; while (x < px + h - 8) { const run = 3 + r() * 15; if (r() < 0.24) { g.fillStyle = `rgba(${U.pick(['255,170,230', '140,230,255', '200,170,255', '255,220,160'])},${0.16 + r() * (x < px ? 0.46 : 0.26)})`; g.fillRect(x, y, Math.min(run, px + h - 5 - x), 3); } x += run + 3; }
        if (n % 9 === 8) { g.fillStyle = '#0a0722'; g.fillRect(px - h - 3, y - 2, h * 2 + 6, 6); tube([[px - h - 2, y + 3], [px + h + 2, y + 3]], (n / 9) % 2 < 1 ? '#00e5ff' : '#ff2bd6', 1.4); } }
      for (const k of [-0.5, 0.5]) tube([[px + tw * k, pt], [px + pw * k, pb]], '#b56bff', 0.8);
      tube([[px - pw, pb], [px - tw, pt], [px + tw, pt], [px + pw, pb]], '#ff2bd6', 1.8); tube([[px, pt], [px, pb]], '#00e5ff', 1.4);
      // floating capstone
      poly('#ffe9ff', [[px - 15, pt - 12], [px, pt - 48], [px + 15, pt - 12]]); poly('#d98cff', [[px, pt - 48], [px + 15, pt - 12], [px, pt - 12]]);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, px, pt - 28, 70, 'rgba(255,150,240,A)', 0.7); g.restore();
      g.save(); g.strokeStyle = '#00e5ff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, pt - 4, 44, 7, 0, 0, TAU); g.stroke(); g.restore(); }
  }

  // ------------------------------------------------------------ static backdrop
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(7), sy = streetY(), ty = trackY();
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04061a'); gr.addColorStop(0.3, '#0b1446'); gr.addColorStop(0.55, '#22176a'); gr.addColorStop(0.76, '#521a82'); gr.addColorStop(0.9, '#9a2a8e'); gr.addColorStop(1, '#3a0c40'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // smog lit from below (pink and cyan)
      for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (0.12 + r() * 0.6), rx = 160 + r() * 420, ry = 20 + r() * 60; const c = r() < 0.6 ? '255,60,170' : '60,200,255'; const sg = g.createRadialGradient(x, y, 0, x, y, rx); sg.addColorStop(0, `rgba(${c},${0.06 + r() * 0.08})`); sg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = sg; g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); U.circle(g, x, y, rx); g.fill(); g.restore(); }
      // neon edge helper: a soft glow pass + a bright tube
      const tube = (pts, col, w = 1.6) => { g.save(); g.lineJoin = 'round'; g.strokeStyle = col; g.globalAlpha = 0.16; g.lineWidth = w * 6; U.poly(g, pts, false); g.stroke(); g.globalAlpha = 0.35; g.lineWidth = w * 2.6; g.stroke(); g.globalAlpha = 0.95; g.lineWidth = w; g.stroke(); g.restore(); };
      landmarks(g, tube, r, W, H);
      // two dense skyline layers
      const layer = (col, base, hMin, hMax, wMin, wMax, lit, dens) => {
        let x = -20; while (x < W) {
          const w = wMin + r() * (wMax - wMin), h = H * (hMin + r() * (hMax - hMin)) * 0.9 * dip(x + w / 2, W), top = H * base - h; g.fillStyle = col; g.fillRect(x, top, w, H - top);
          const q = r();
          if (q < 0.22) { g.fillRect(x + w * 0.15, top - 14, w * 0.7, 14); g.fillRect(x + w * 0.32, top - 26, w * 0.36, 12); }
          else if (q < 0.36) { g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top - w * 0.45); g.lineTo(x + w, top); g.fill(); }
          else if (q < 0.44) { g.beginPath(); g.moveTo(x + w * 0.18, top); g.lineTo(x + w / 2, top - w * 0.8); g.lineTo(x + w * 0.82, top); g.fill(); }
          else if (q < 0.52) { g.beginPath(); g.ellipse(x + w / 2, top, w * 0.4, w * 0.22, 0, Math.PI, 0); g.fill(); }
          if (r() < 0.4) { const ax = x + w * (0.3 + r() * 0.4), ah = 26 + r() * 44; g.fillRect(ax - 1, top - ah, 2, ah); g.fillStyle = 'rgba(255,50,70,.85)'; g.fillRect(ax - 1.5, top - ah - 1, 3, 3); }
          if (r() < 0.3) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + w - Math.min(10, w * 0.2), top, Math.min(10, w * 0.2), H - top); }
          const fh = 6 + ((r() * 3) | 0);
          for (let wy = top + 6; wy < H; wy += fh) { if (r() < 0.22) continue; let wx = x + 3; while (wx < x + w - 4) { const run = 3 + r() * 14; if (r() < dens * 1.3) { g.fillStyle = `rgba(${U.pick(lit)},${0.14 + r() * 0.36})`; g.fillRect(wx, wy, Math.min(run, x + w - 3 - wx), Math.max(2, fh * 0.45)); } wx += run + 2; } }
          const q2 = r(), nc = U.pick(['#00e5ff', '#ff2bd6', '#38ffd1', '#b56bff', '#ff3d7f']);
          if (q2 < 0.38) tube([[x, H], [x, top], [x + w, top], [x + w, Math.min(H, top + 40 + r() * 160)]], nc, 1);
          else if (q2 < 0.55) { g.globalAlpha = 0.5; for (let y = top + 8; y < Math.min(H, top + 60 + r() * 140); y += 5) { g.fillStyle = nc; g.fillRect(x + 2, y, w - 4, 1.2); } g.globalAlpha = 1; }
          else if (q2 < 0.65 && w > 30) { const txt = U.pick(VSIGNS), n = [...txt].length, sx = x + (r() < 0.5 ? 2 : w - 14), sy0 = top + 12 + r() * 40; g.fillStyle = 'rgba(5,4,14,.9)'; g.fillRect(sx, sy0, 12, n * 12 + 6); g.font = `900 10px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = nc; [...txt].forEach((ch, i2) => g.fillText(ch, sx + 6, sy0 + 9 + i2 * 12)); }
          if (r() < 0.15) { const c = U.pick(NEON); g.globalAlpha = 0.45; g.fillStyle = c; g.fillRect(x + 4, top + 16 + r() * 40, w - 8, 10); g.globalAlpha = 1; }
          g.fillStyle = col; x += w + r() * 4;
        }
        const fog = g.createLinearGradient(0, H * base - H * 0.35, 0, H); fog.addColorStop(0, 'rgba(255,70,170,0)'); fog.addColorStop(0.6, 'rgba(255,70,190,.16)'); fog.addColorStop(1, 'rgba(120,60,255,.22)'); g.fillStyle = fog; g.fillRect(0, H * base - H * 0.35, W, H);
      };
      layer('#15153e', 0.74, 0.3, 0.62, 22, 56, ['255,170,230', '140,230,255', '200,170,255'], 0.2);
      { const hz = g.createLinearGradient(0, H * 0.35, 0, H * 0.75); hz.addColorStop(0, 'rgba(60,200,255,0)'); hz.addColorStop(1, 'rgba(60,200,255,.08)'); g.fillStyle = hz; g.fillRect(0, H * 0.35, W, H * 0.4); }
      layer('#1c1236', 0.8, 0.22, 0.5, 24, 60, ['255,170,220', '140,230,255', '255,220,160'], 0.22);
      // maglev track
      g.fillStyle = '#120c22'; for (let x = 40; x < W; x += 220) { g.fillRect(x, ty + 10, 12, H - ty); g.fillRect(x - 10, ty + 8, 32, 6); } g.fillStyle = '#1e1636'; g.fillRect(0, ty, W, 10); g.fillStyle = 'rgba(0,229,255,.5)'; g.fillRect(0, ty + 9, W, 1.5);
      layer('#0e0a1e', 0.9, 0.18, 0.42, 40, 110, ['255,200,140', '140,235,255', '255,120,200'], 0.3);
      // street (polished asphalt)
      const st = g.createLinearGradient(0, sy, 0, H); st.addColorStop(0, '#0d0a18'); st.addColorStop(1, '#05040a'); g.fillStyle = st; g.fillRect(0, sy, W, H - sy);
      g.fillStyle = '#1a1530'; g.fillRect(0, sy, W, 4); g.fillStyle = 'rgba(255,230,0,.35)'; for (let x = 0; x < W; x += 60) g.fillRect(x, sy + 18, 30, 2);
    });
    // street life
    peds = []; const crowd = Math.min(NeonArt.citizens.length, Math.round(W / 120)); for (let i = 0; i < crowd; i++) peds.push(mkPed(true, (i + 0.2 + Math.random() * 0.6) * W / crowd)); peds.sort(byLane);
    vents = Array.from({ length: Math.max(2, Math.round(W / 500)) }, () => ({ x: Math.random() * W, t: Math.random() * 3 }));
    stall = { x: W * (0.2 + Math.random() * 0.6) };
    cars = []; for (let i = 0; i < 9; i++) cars.push(mkCar(true));
    streams = []; for (let lane = 0; lane < 4; lane++) { const y = H * (0.18 + lane * 0.1), dir = lane % 2 ? -1 : 1; for (let i = 0; i < 16; i++) streams.push({ x: Math.random() * W, y: y + (Math.random() - 0.5) * 8, dir, sp: U.rand(60, 110) * (1 - lane * 0.12), c: dir > 0 ? '255,240,210' : '255,60,80' }); }
    makeShops();
    blimp = { x: -400, y: H * 0.16, wait: 4, text: U.pick(ADS) };
  }
  // ------------------------------------------------------------ traffic
  // no two citizens (or vehicles) on screen are the same one
  const spare = (n, list, skip) => { const used = new Set(list.map((o) => o.type)), free = []; for (let i = 0; i < n; i++) if (!used.has(i) && i !== skip) free.push(i); return free.length ? U.pick(free) : (Math.random() * n) | 0; };
  const byLane = (a, b) => a.lane - b.lane;
  // which lanes are free only changes when the icons do
  function layout() { seen = terrain.version; for (const c of cars) c.front = c.z >= 0.45 && laneClear(c.y, vehSize(c.z)); }
  function mkPed(any, at) {
    const W = E.w, type = spare(NeonArt.citizens.length, peds), c = NeonArt.citizens[type], dir = Math.random() < 0.5 ? 1 : -1, s = U.rand(0.98, 1.1), lane = U.rand(8, 24);
    const sp = (c.name === 'Glow skater' ? 78 : c.name === 'Blade sprinter' ? 62 : c.stride * U.rand(3, 3.9)) * s;
    return { type, x: any ? at : (dir > 0 ? -70 : W + 70), dir, s, lane, sp, ph: Math.random() * TAU, step: c.name === 'Glow skater' ? 3.2 : Math.PI * sp / (2 * c.stride * s) };
  }
  // a flight lane is clear when no icon (or its label) sits anywhere at that height
  const laneClear = (y, s) => !E.icons.some((ic) => ic.cy + 72 > y - 38 * s && ic.cy - 40 < y + 24 * s);
  const vehSize = (z) => 0.84 + z * 0.5;
  const POLICE = 4; // flown only by the patrol event
  // flight lanes: everything in one lane shares heading, speed and size, so vehicles never fly through each other
  const LANE = 58;
  function mkCar(any) {
    const W = E.w, type = spare(NeonArt.vehicles.length, cars, POLICE), lanes = Math.max(1, Math.floor((streetY() - 230) / LANE));
    let car = null;
    for (let tries = 0; tries < 24; tries++) {
      const k = (Math.random() * lanes) | 0, y = 60 + k * LANE, dir = k % 2 ? -1 : 1, z = ((k * 0.618) % 1);
      if (z > 0.62 && tries < 20 && /drone/i.test(NeonArt.vehicles[type].name)) continue; // drones potter along, they do not race
      const x = any ? Math.random() * W : (dir > 0 ? -150 : W + 150);
      car = { type, lane: k, x, y, dir, z, front: z >= 0.45 && laneClear(y, vehSize(z)), sp: (75 + z * 140) * dir, bob: k };
      if (!cars.some((c) => c.lane === k && Math.abs(c.x - x) < 300)) return car;
    }
    car.x -= car.dir * 320 * (1 + cars.filter((c) => c.lane === car.lane).length); // lane full at the edge: queue up behind
    return car;
  }
  // sprites: all canvases are made when the render scale is known; walk frames are filled in a few per frame
  let seen = -1, carSpr = [], walkSpr = [], trailSpr = null, sprKey = 0, bakes = 0, baked = 0;
  function makeSprites(rs) {
    for (const c of carSpr.flat()) c.c.width = c.c.height = 0; for (const a of walkSpr) a.c.width = a.c.height = 0;
    sprKey = rs; baked = 0; trailSpr = trailSpr || NeonArt.trailSprite();
    carSpr = NeonArt.vehicles.map((_, i) => [-1, 1].map((dir) => NeonArt.vehicleSprite(i, dir, 1.36 * rs)));
    walkSpr = NeonArt.citizens.map((_, i) => NeonArt.citizenAtlas(i, 1.08 * rs));
  }
  const bake = (type, f) => { NeonArt.citizenFrame(type, f, 1.08 * sprKey, walkSpr[type]); bakes--; };
  const carSprite = (type, dir) => { const sp = carSpr[type][dir > 0 ? 1 : 0]; if (sp.paint) { sp.paint(); sp.paint = null; } return sp; };
  function walkFrame(p) {
    const n = NeonArt.FRAMES, a = walkSpr[p.type]; let f = ((Math.floor(p.ph / TAU * n) % n) + n) % n;
    if (!a.done[f]) { if (bakes > 0) bake(p.type, f); else { let d = 1; while (d < n && !a.done[(f - d + n) % n]) d++; if (d >= n) return null; f = (f - d + n) % n; } }
    return [a, (f % 8) * a.W, Math.floor(f / 8) * a.H];
  }
  // sprites for the vertical signs (pre-rendered, blitted with a flicker)
  const vsCache = {};
  function vsignSpr(text, col) {
    const key = text + col; if (vsCache[key]) return vsCache[key];
    const n = [...text].length, w = 34, h = n * 30 + 16;
    return (vsCache[key] = U.cache(w, h, (g) => { g.fillStyle = 'rgba(10,6,20,.92)'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6); g.font = `900 22px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; [...text].forEach((ch, i) => g.fillText(ch, w / 2, 8 + 15 + i * 30)); g.fillStyle = 'rgba(255,255,255,.35)'; [...text].forEach((ch, i) => g.fillText(ch, w / 2, 8 + 15 + i * 30)); }, true));
  }

  // ------------------------------------------------------------ towers (cached)
  // Each icon group is the top of a megastructure: a glass "icon floor" section, then setback tiers that step out
  // towards the street, cantilevered habitat pods, a glass elevator shaft, pipes, X-bracing, roof terraces,
  // ribbon windows (rooms, blinds, silhouettes), an LED ticker band, shopfronts at street level and a crown
  // cluttered with tanks, dishes, masts or a helipad.
  const MATS = [
    { a: '#1c2052', b: '#0b0d28', side: '#05061a', line: 'rgba(2,3,14,.6)', hi: 'rgba(120,200,255,.16)' },
    { a: '#2a1c58', b: '#120c2c', side: '#08051a', line: 'rgba(5,3,14,.6)', hi: 'rgba(200,150,255,.16)' },
    { a: '#16304e', b: '#081426', side: '#040a16', line: 'rgba(2,6,14,.6)', hi: 'rgba(110,230,255,.16)' },
    { a: '#301a44', b: '#140a22', side: '#0a0512', line: 'rgba(8,2,10,.6)', hi: 'rgba(255,140,220,.14)' },
    { a: '#1a2240', b: '#0a0e1e', side: '#05070f', line: 'rgba(0,0,6,.6)', hi: 'rgba(160,255,240,.12)' }
  ];

  const WIN = ['255,214,150', '130,235,255', '255,120,210', '190,160,255', '255,244,225'];
  // floors of ribbon windows broken into rooms; avoid = icons to keep clear
  function ribbon(g, x0, x1, y0, y1, r, avoid, mat, fh = 15) {
    for (let y = y0 + 5; y < y1 - fh * 0.6; y += fh) {
      g.fillStyle = mat.line; g.fillRect(x0, y + fh - 4, x1 - x0, 2.5);
      const mood = r(); let x = x0 + 4;
      while (x < x1 - 8) {
        const xe = Math.min(x1 - 4, x + 8 + r() * 24);
        if (!(avoid && (U.onIcon(avoid, x + 2, y + 4, 8) || U.onIcon(avoid, xe - 2, y + 4, 8)))) {
          const lit = r() < mood * mood * 0.6 + 0.05, hgt = fh - 7, q0 = r();
          if (lit) { const c = WIN[q0 < 0.68 ? 0 : q0 < 0.86 ? 1 : (2 + r() * 3) | 0]; g.fillStyle = `rgba(${c},${0.28 + r() * 0.5})`; } else g.fillStyle = q0 < 0.5 ? 'rgba(24,20,48,.6)' : 'rgba(36,32,70,.45)';
          g.fillRect(x, y, xe - x - 2, hgt);
          if (lit) {
            const q = r();
            if (q < 0.28) { g.fillStyle = 'rgba(0,0,0,.32)'; for (let k = y + 1; k < y + hgt; k += 2) g.fillRect(x, k, xe - x - 2, 0.8); }
            else if (q < 0.4 && xe - x > 12) { g.fillStyle = 'rgba(8,4,18,.7)'; const px = x + 3 + r() * (xe - x - 10); g.fillRect(px, y + 3.5, 3.4, hgt - 3.5); U.circle(g, px + 1.7, y + 2.6, 1.9); g.fill(); }
            else if (q < 0.48) { g.fillStyle = 'rgba(30,120,60,.55)'; U.circle(g, x + 3, y + hgt - 2, 2.6); g.fill(); }
          }
        }
        x = xe + (r() < 0.18 ? 5 : 0);
      }
    }
  }
  function box(g, x, y, w, h, mat, lightL = true) { const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, lightL ? mat.a : mat.b); gr.addColorStop(1, lightL ? mat.b : mat.a); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  function acUnit(g, x, y, s = 1) { g.fillStyle = '#2c2a44'; g.fillRect(x, y - 9 * s, 14 * s, 9 * s); g.fillStyle = '#3e3b60'; g.fillRect(x, y - 9 * s, 14 * s, 2); g.strokeStyle = '#191730'; g.lineWidth = 1; U.circle(g, x + 7 * s, y - 4 * s, 3 * s); g.stroke(); }
  function tank(g, x, y) { g.fillStyle = '#2a2240'; g.fillRect(x - 1, y - 8, 2, 8); g.fillRect(x + 16, y - 8, 2, 8); g.fillStyle = '#3a2f52'; g.fillRect(x - 3, y - 30, 24, 22); g.beginPath(); g.moveTo(x - 4, y - 30); g.lineTo(x + 9, y - 39); g.lineTo(x + 22, y - 30); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 3; k++) g.fillRect(x - 3, y - 26 + k * 7, 24, 1.2); }
  function dish(g, x, y, a) { g.strokeStyle = '#3a3360'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 10); g.stroke(); g.fillStyle = '#4a4378'; g.beginPath(); g.ellipse(x, y - 14, 10, 4, a, 0, Math.PI); g.fill(); g.strokeStyle = '#6a6298'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + Math.cos(a - 1.3) * 9, y - 14 + Math.sin(a - 1.3) * 9); g.stroke(); }

  // Every icon group is the top of its own tower; neighbours in the list get different silhouettes.
  const PLAN = ['obelisk', 'shift', 'orb', 'ziggurat', 'gate', 'hourglass'];
  const PAIRS = [['#00e5ff', '#ff2bd6'], ['#ff2bd6', '#b56bff'], ['#38ffd1', '#00e5ff'], ['#ff3d7f', '#ffe600'], ['#b56bff', '#00e5ff'], ['#7cff4f', '#ff2bd6']];
  function build(g, icons) {
    const Hs = streetY(), groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135);
    towers = groups.map((c) => { let x0 = c.x0 - 52, x1 = c.x1 + 52; if (x1 - x0 < 176) { const d = (176 - (x1 - x0)) / 2; x0 -= d; x1 += d; } const seed = c.seed >>> 0; return { c, k: U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)), x0, x1, w: x1 - x0, top: c.y0 - 52, seed, mat: MATS[(seed >>> 3) % MATS.length] }; }).sort((a, b) => a.top - b.top);
    billboards = []; vsigns = []; hsigns = []; wires = [];
    towers.forEach((t, i) => {
      [t.col, t.col2] = PAIRS[i % PAIRS.length]; t.i = i; t.kind = PLAN[i % PLAN.length]; t.r = U.rng(t.seed + 5); t.polys = []; t.shafts = []; t.flick = []; t.tickers = []; t.beacons = []; t.foreign = E.icons.filter((ic) => !t.c.icons.includes(ic));
      // a new group's tower rises out of the street: reveal it from the ground up
      const line = t.k < 1 ? Hs - (Hs - t.top + 190) * t.k : -1, n = [billboards.length, vsigns.length, hsigns.length];
      g.save(); if (line > 0) { g.beginPath(); g.rect(0, line, E.w, E.h - line); g.clip(); }
      SHAPES[t.kind](g, t, Hs); extras(g, t, Hs);
      g.restore();
      if (line > 0) {
        billboards = billboards.filter((b, q) => q < n[0] || b.y > line); vsigns = vsigns.filter((v, q) => q < n[1] || v.y > line); hsigns = hsigns.filter((h, q) => q < n[2] || h.y > line + 18);
        for (const key of ['tickers', 'flick']) t[key] = t[key].filter((o) => o.y > line);
        t.shafts = t.shafts.filter((o) => o.y0 > line); t.beacons = t.beacons.filter((o) => o[1] > line); if (t.ant && t.ant[1] < line) t.ant = null; if (t.halo && t.halo[1] < line) t.halo = null;
      }
    });
    if (shopStrip) g.drawImage(shopStrip, 0, Hs - NeonArt.SHOP_H - 2, E.w, NeonArt.SHOP_H + 4);
    stringWires(g, Hs);
    paintStill(g);
    foreground();
    for (const t of towers) t.shafts = t.shafts.filter((o) => (o.y1 = Math.min(o.y1, Hs - NeonArt.SHOP_H - 6)) > o.y0 + 24);
  }
  // is (x, y) on this tower's facade, and where does its silhouette end at height y
  function inside(t, x, y) { return t.polys.some((pts) => { let hit = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [ax, ay] = pts[a], [bx, by] = pts[b]; if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) hit = !hit; } return hit; }); }
  function edgeAt(t, y, dir) { let best = null; for (const pts of t.polys) for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [ax, ay] = pts[a], [bx, by] = pts[b]; if ((ay > y) === (by > y)) continue; const x = ax + (bx - ax) * (y - ay) / (by - ay); if (best === null || x * dir > best * dir) best = x; } return best; }
  // the living details every tower gets: a glass elevator, habitat pods, banded LED floors, TV-lit rooms, rooftop kit
  function extras(g, t, Hs) {
    const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t);
    const taken = (ax, ay, bx, by) => billboards.some((b) => ax < b.x + b.w + 6 && bx > b.x - 6 && ay < b.y + b.h + 6 && by > b.y - 6) || t.tickers.some((k) => ay < k.y + 20 && by > k.y - 4 && ax < k.x + k.w && bx > k.x);
    // glass elevator running up the facade
    for (const dx of [0, -34, 34, -64, 64]) {
      const sx = (t.shaftX ?? mid) + dx - 6; let y0 = d + 40; const y1 = Hs - 32;
      while (y0 < y1 - 70 && !(freeOf(E.icons, sx - 3, y0, sx + 15, y1, 2) && !taken(sx, y0, sx + 12, y1) && inside(t, sx + 6, y0 + 4) && inside(t, sx + 6, (y0 + y1) / 2) && inside(t, sx + 6, y1 - 6))) y0 += 24;
      if (y0 >= y1 - 70) continue;
      g.fillStyle = 'rgba(16,24,66,.72)'; g.fillRect(sx, y0, 12, y1 - y0); g.fillStyle = 'rgba(90,200,255,.2)'; g.fillRect(sx, y0, 12, y1 - y0); g.strokeStyle = 'rgba(110,190,255,.55)'; g.lineWidth = 1.5; g.strokeRect(sx, y0, 12, y1 - y0); g.lineWidth = 1; g.beginPath(); for (let y = y0 + 10; y < y1 - 10; y += 20) { g.moveTo(sx, y); g.lineTo(sx + 12, y + 10); } g.stroke();
      t.shafts.push({ x: sx, y0: y0 + 4, y1: y1 - 4, ph: t.r() * 10, sp: 0.12 + t.r() * 0.1 }); break;
    }
    // cantilevered habitat pods on the straight-sided towers
    if (t.kind === 'obelisk' || t.kind === 'gate' || t.kind === 'shift') for (let p = 0, made = 0; p < 12 && made < 2; p++) {
      const left = t.r() < 0.5, pw = 34 + t.r() * 24, ph = 26 + t.r() * 14, py = d + 40 + t.r() * Math.max(1, Hs - d - 130), edge = edgeAt(t, py + ph / 2, left ? -1 : 1); if (edge === null || py + ph > Hs - 50) continue;
      const px = left ? edge - pw : edge; if (px < 4 || px + pw > E.w - 4 || !freeOf(E.icons, px - 4, py - 4, px + pw + 4, py + ph + 30, 4) || taken(px, py, px + pw, py + ph)) continue;
      g.strokeStyle = '#1c1830'; g.lineWidth = 3; g.beginPath(); g.moveTo(left ? px + pw * 0.2 : px + pw * 0.8, py + ph); g.lineTo(edge, py + ph + 24); g.stroke();
      box(g, px, py, pw, ph, t.mat, !left); g.fillStyle = `rgba(${U.pick(WIN)},.75)`; g.fillRect(px + 4, py + 6, pw - 8, ph * 0.42); g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = px + 10; x < px + pw - 6; x += 9) g.fillRect(x, py + 6, 1.5, ph * 0.42);
      g.strokeStyle = t.col2; g.lineWidth = 1.5; g.strokeRect(px + 1, py + 1, pw - 2, ph - 2); t.flick.push({ x: px + 4, y: py + 6, w: pw - 8, h: ph * 0.42, ph: t.r() * 10 }); made++;
    }
    // a banded LED floor stack with a line crawling down it, then a few rooms lit by a television
    let band = 0, rooms = 0;
    for (let p = 0; p < 60 && (band < 1 || rooms < 5); p++) {
      const big = band < 1 && p < 30, bw = big ? 46 + t.r() * 30 : 12, bh = big ? 34 : 8, x = x0 - 30 + t.r() * (w + 60 - bw), y = d + 26 + t.r() * Math.max(1, Hs - d - 70 - bh);
      if (y + bh > Hs - 36 || !freeOf(E.icons, x, y, x + bw, y + bh, 8) || taken(x, y, x + bw, y + bh) || t.shafts.some((sh) => x < sh.x + 16 && x + bw > sh.x - 4)) continue;
      if (![[0, 0], [1, 0], [0, 1], [1, 1]].every(([u, v]) => inside(t, x + u * bw, y + v * bh))) continue;
      if (big) { g.globalAlpha = 0.45; for (let yy = y; yy < y + bh; yy += 5) { g.fillStyle = yy === y ? '#ffffff' : t.col2; g.fillRect(x, yy, bw, 1.4); } g.globalAlpha = 1; t.flick.push({ x, y, w: bw, h: bh, ph: t.r() * 10, band: t.col2 }); band++; }
      else { t.flick.push({ x, y, w: bw, h: bh, ph: t.r() * 10 }); rooms++; }
    }
  }
  // wires with paper lanterns between neighbouring towers, tied to their real edges
  function stringWires(g, Hs) {
    const byX = towers.slice().sort((a, b) => a.x0 - b.x0);
    for (let i = 0; i + 1 < byX.length; i++) {
      const a = byX[i], b = byX[i + 1]; if (a.k < 1 || b.k < 1) continue;
      for (let n = 0, made = 0; n < 6 && made < 2; n++) {
        const y1 = Math.max(a.top, b.top) + 60 + n * 55 + (a.seed % 40), y2 = y1 + ((b.seed % 30) - 15); if (y1 > Hs - 70 || y2 > Hs - 70) continue;
        const ax = edgeAt(a, y1, 1), bx = edgeAt(b, y2, -1); if (ax === null || bx === null) continue; const gap = bx - ax; if (gap < 40 || gap > 600) continue;
        const pts = []; for (let s = 0; s <= 16; s++) { const f = s / 16; pts.push([U.lerp(ax, bx, f), U.lerp(y1, y2, f) + Math.sin(f * Math.PI) * (16 + gap * 0.06)]); }
        if (pts.some(([x, y]) => y > Hs - 52 || U.onIcon(E.icons, x, y, 4) || U.onIcon(E.icons, x, y + 16, 4))) continue;
        g.strokeStyle = '#05040a'; g.lineWidth = 1.5; U.poly(g, pts, false); g.stroke(); wires.push(pts); made++; n++;
      }
    }
  }
  const freeOf = (list, x0, y0, x1, y1, pad = 6) => { for (let y = y0; ; y += 12) { const yy = Math.min(y, y1); for (let x = x0; ; x += 12) { const xx = Math.min(x, x1); if (U.onIcon(list, xx, yy, pad)) return false; if (xx >= x1) break; } if (yy >= y1) return true; } };
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  function neonLine(g, pts, col, w = 1.7, close = false) { g.save(); g.lineJoin = 'round'; g.strokeStyle = col; if (close) path(g, pts); else { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); } g.globalAlpha = 0.14; g.lineWidth = w * 6; g.stroke(); g.globalAlpha = 0.34; g.lineWidth = w * 2.6; g.stroke(); g.globalAlpha = 0.95; g.lineWidth = w; g.stroke(); g.restore(); }
  // one facade volume in the shipping material: gradient, ribbon windows, fins, pink street bounce
  function volume(g, t, pts, o = {}) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mat = o.mat || t.mat;
    t.polys.push(pts);
    g.save(); path(g, pts); g.clip();
    box(g, a, y0, b - a, y1 - y0, mat, true);
    const vg = g.createLinearGradient(0, y0, 0, y1); vg.addColorStop(0, 'rgba(255,255,255,.06)'); vg.addColorStop(1, 'rgba(255,60,170,.1)'); g.fillStyle = vg; g.fillRect(a, y0, b - a, y1 - y0);
    if (!o.plain) ribbon(g, a, b, y0 + 3, y1, t.r, E.icons, mat, o.fh || 14);
    if (o.shade) { g.fillStyle = 'rgba(2,2,14,.38)'; g.fillRect((a + b) / 2, y0, (b - a) / 2, y1 - y0); }
    if (o.fins) { g.fillStyle = mat.line; for (let x = a + 44; x < b - 20; x += 44) g.fillRect(x, y0, 3, y1 - y0); }
    g.restore();
  }
  function ledge(g, t, a, b, y, col) { if (!freeOf(E.icons, a - 5, y - 4, b + 5, y + 4, 2)) return; g.fillStyle = '#0a0816'; g.fillRect(a - 5, y - 4, b - a + 10, 7); neonLine(g, [[a - 3, y + 3], [b + 3, y + 3]], col, 1.3); }
  // how far a shape may flare past an edge in a horizontal slice without touching another group's icons
  function room(t, edge, dir, y0, y1, want) { let d = 0; while (d + 8 <= want && freeOf(t.foreign, Math.min(edge + dir * d, edge + dir * (d + 8)), y0, Math.max(edge + dir * d, edge + dir * (d + 8)), y1)) d += 8; return d; }
  function flank(t, y0, y1, wantL, wantR, steps = 8) { const L = [], R = []; let pl = Infinity; for (let s = 0; s <= steps; s++) { const f = s / steps, y = U.lerp(y0, y1, f), h = (y1 - y0) / steps; const wl = wantL(f), wr = wantR(f); const dl = wl <= 0 ? wl : room(t, t.x0, -1, y - h / 2, y + h / 2, wl), dr = wr <= 0 ? wr : room(t, t.x1, 1, y - h / 2, y + h / 2, wr); L.push([t.x0 - dl, y]); R.push([t.x1 + dr, y]); } return [L, R]; }
  function bay(g, t) { const p = (m, rad) => { g.beginPath(); for (const ic of t.c.icons) g.roundRect(ic.cx - 47 - m, ic.cy - 40 - m, 94 + m * 2, 112 + m * 2, rad); };
    p(5.5, 9); g.fillStyle = `rgba(${RGB[t.col]},.55)`; g.fill(); p(4, 8); g.fillStyle = '#080616'; g.fill();
    g.save(); p(4, 8); g.clip(); g.strokeStyle = 'rgba(160,150,255,.075)'; g.lineWidth = 1; g.beginPath(); for (let x = t.x0; x < t.x1; x += 22) { g.moveTo(x, t.top); g.lineTo(x, t.c.y1 + 90); } for (let y = t.top; y < t.c.y1 + 90; y += 18) { g.moveTo(t.x0, y); g.lineTo(t.x1, y); } g.stroke(); g.restore(); }
  function ticker(g, t, a, b, y) { if (y + 18 > streetY() - 92 || !freeOf(E.icons, a, y, b, y + 16, 2) || b - a < 90) return false; g.fillStyle = '#030208'; g.fillRect(a, y, b - a, 16); g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = a + 2; x < b - 2; x += 3) g.fillRect(x, y + 1, 1, 14); t.tickers.push({ x: a + 2, y, w: b - a - 4, c: t.col2, text: ['  ◆ SABLJA CORP ◆ BUY MORE RAM ◆ 年中無休 ◆ ', '  ▲ NIKKEI +4.2% ▲ BTC ∞ ▲ NEON 100% ▲ ', '  ◇ NOW HIRING NETRUNNERS ◇ サイバー ◇ ', '  ● LIVE ● NEON DREAMS ● 24/7 ● 電脳 ● '][t.i % 4] }); return true; }
  function boardOn(g, t, a, b, y0, y1) { const bw = Math.min(b - a - 24, 118), bh = 58; if (bw < 70) return; for (let i = 0; i < 30; i++) { const x = a + 12 + t.r() * (b - a - bw - 24), y = y0 + t.r() * Math.max(1, y1 - y0 - bh); if (y + bh > Math.min(y1 + 1, streetY() - 94) || !inside(t, x + bw / 2, y + bh / 2) || !freeOf(E.icons, x, y, x + bw, y + bh, 12) || t.tickers.some((k) => y < k.y + 22 && y + bh > k.y - 6)) continue; billboards.push({ x, y, w: bw, h: bh, kind: t.i % 2 ? 3 : (t.i / 2) % 3 | 0, pat: t.i % 4, ph: t.i * 2.3, c: t.col, c2: t.col2, text: ['日本', 'BUY', '寿司', 'LOVE', 'AI', '夢'][t.i % 6] }); g.fillStyle = '#020108'; g.fillRect(x - 4, y - 4, bw + 8, bh + 8); g.strokeStyle = '#2a2648'; g.lineWidth = 2; g.strokeRect(x - 4, y - 4, bw + 8, bh + 8); return; } }
  function roofSign(t, x, y, base) { const text = ['NOODLES', 'BUY RAM', '404 CAFE', 'CTRL+Z', 'HOTEL ∞', 'SABLJA', 'SUSHI', 'OPEN 25/7'][t.i % 8], hw = text.length * 8 + 14; for (const xx of [x, t.x0 + hw, t.x1 - hw]) if (xx - hw > 4 && xx + hw < E.w - 4 && y > 20 && y + 20 < streetY() - NeonArt.SHOP_H && freeOf(E.icons, xx - hw, y - 18, xx + hw, y + 18, 4)) { hsigns.push({ x: xx, y, text, c: t.col, base, seed: t.seed }); return; } }
  function sideSign(g, t, x, y) { const spr = vsignSpr(VSIGNS[(t.i * 3) % VSIGNS.length], t.col2); for (const yy of [y, y + 80, y + 170]) if (x > 4 && x + 34 < E.w - 4 && yy + spr.height < streetY() - 92 && freeOf(E.icons, x - 3, yy, x + 37, yy + spr.height, 6)) { g.fillStyle = '#2b2642'; g.fillRect(x - 6, yy + 12, 46, 4); g.fillRect(x - 6, yy + spr.height - 16, 46, 4); vsigns.push({ x, y: yy, spr, c: t.col2, seed: t.seed }); return; } }
  function mast(g, t, x, y, h) { if (!freeOf(E.icons, x - 6, y - h - 4, x + 6, y - 2, 2)) return; g.fillStyle = '#2a2350'; g.fillRect(x - 1.5, y - h, 3, h); for (let yy = y - h + 6; yy < y - 6; yy += 9) g.fillRect(x - 5, yy, 10, 1.5); t.ant = [x, y - h]; }
  const deckBottom = (t) => Math.min(streetY() - 34, t.c.y1 + 82);

  const SHAPES = {
    // 1. OBELISK - tapering blade with a pointed, light-banded pyramidion
    obelisk(g, t, Hs) {
      const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t);
      t.shaftX = mid + w * 0.3; let ph = Math.min(150, w * 0.62); while (ph > 30 && !freeOf(E.icons, mid - w * 0.34, top - ph - 8, mid + w * 0.34, top - 4, 2)) ph -= 14;
      const [L, R] = flank(t, top, Hs, (f) => f * 70, (f) => f * 70);
      const body = L.concat(R.slice().reverse());
      volume(g, t, body, { fins: true });
      if (ph > 30) {
        const cap = [[x0, top], [mid - w * 0.14, top - ph * 0.62], [mid, top - ph], [mid + w * 0.14, top - ph * 0.62], [x1, top]];
        volume(g, t, cap, { plain: true, shade: true });
        g.save(); path(g, cap); g.clip(); for (let y = top - 7; y > top - ph; y -= 8) { g.fillStyle = `rgba(${RGB[(y | 0) % 3 ? t.col : t.col2]},.6)`; g.fillRect(x0, y, w, 1.6); } g.restore();
        neonLine(g, cap, t.col, 1.8); neonLine(g, [[mid, top - ph], [mid, top - 2]], t.col2, 1.1); mast(g, t, mid, top - ph + 4, 34);
      }
      neonLine(g, L, t.col); neonLine(g, R, t.col2);
      bay(g, t);
      ledge(g, t, L[1][0], R[1][0], d + 8, t.col2); ticker(g, t, x0 + 6, x1 - 6, d + 18);
      if (d + 50 < Hs - 90) { neonLine(g, [[mid, d + 42], [mid - w * 0.22, Hs - 34]], t.col, 1); neonLine(g, [[mid, d + 42], [mid + w * 0.22, Hs - 34]], t.col, 1); }
      boardOn(g, t, x0, x1, d + 46, Hs - 40);
      roofSign(t, x0 + w * 0.8, top - 30, top - 2); sideSign(g, t, x0 - 52, top + 40);
    },
    // 2. ZIGGURAT - a smaller sibling of the great arcology: terraces stepping out, gardens, capstone
    ziggurat(g, t, Hs) {
      const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t);
      const tiers = [[x0, x1, top, d]]; let a = x0, b = x1, y = d;
      while (y < Hs - 30) { const h = Math.min(Hs - y, 66), na = a - room(t, a, -1, y, y + h, 30), nb = b + room(t, b, 1, y, y + h, 30); tiers.push([na, nb, y, y + h]); a = na; b = nb; y += h; }
      for (let i = tiers.length - 1; i >= 0; i--) { const [p, q, ya, yb] = tiers[i], pts = [[p + (i ? 9 : 0), ya], [q - (i ? 9 : 0), ya], [q, yb], [p, yb]]; volume(g, t, pts, { fins: i > 0 }); neonLine(g, [pts[3], pts[0]], t.col, 1.3); neonLine(g, [pts[1], pts[2]], t.col2, 1.3); ledge(g, t, p + 9, q - 9, ya, i % 2 ? t.col2 : t.col);
        if (i > 0) { const [pa, pb] = tiers[i - 1]; for (const [s0, s1] of [[p + 14, pa - 6], [pb + 6, q - 14]]) { for (let x = s0; x < s1 - 6; x += 11) if (freeOf(E.icons, x - 6, ya - 16, x + 6, ya, 0)) { g.fillStyle = '#145c4a'; U.circle(g, x + 3, ya - 8, 4 + t.r() * 3); g.fill(); g.fillStyle = '#2fae7a'; U.circle(g, x + 1.5, ya - 10, 3); g.fill(); } if (s1 - s0 > 30 && freeOf(E.icons, s0, ya - 14, s0 + 16, ya, 0)) acUnit(g, s0 + 1, ya - 3, 0.9); } } }
      let y2 = top, hw = w * 0.34; for (let i = 0; i < 3; i++) { if (!freeOf(E.icons, mid - hw, y2 - 24, mid + hw, y2 - 3, 2)) break; const pts = [[mid - hw + 8, y2 - 22], [mid + hw - 8, y2 - 22], [mid + hw, y2], [mid - hw, y2]]; volume(g, t, pts, { plain: true, shade: true }); neonLine(g, [pts[3], pts[0], pts[1], pts[2]], i % 2 ? t.col2 : t.col, 1.4); y2 -= 22; hw *= 0.64; }
      if (y2 < top && freeOf(E.icons, mid - 16, y2 - 42, mid + 16, y2, 2)) { g.fillStyle = '#ffe9ff'; path(g, [[mid - 12, y2 - 8], [mid, y2 - 36], [mid + 12, y2 - 8]]); g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, mid, y2 - 20, 44, `rgba(${RGB[t.col]},A)`, 0.8); g.restore(); }
      bay(g, t);
      ticker(g, t, x0 + 4, x1 - 4, d + 12); boardOn(g, t, x0 - 20, x1 + 20, d + 44, Hs - 40);
      roofSign(t, x0 + w * 0.12 + 20, top - 30, top - 2); sideSign(g, t, tiers[0][0] - 46, top + 30);
    },
    // 3. ORB - an octagonal sky pod on a slim ringed stem, crowned with a little holo globe
    orb(g, t, Hs) {
      const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t), cut = 34, sw = Math.max(34, w * 0.2);
      if (d < Hs - 50) {
        const stem = [[mid - sw - 26, d], [mid + sw + 26, d], [mid + sw, d + 54], [mid + sw * 0.72, (d + Hs) / 2], [mid + sw * 1.25, Hs], [mid - sw * 1.25, Hs], [mid - sw * 0.72, (d + Hs) / 2], [mid - sw, d + 54]];
        for (const s of [-1, 1]) { const ex = mid + s * w * 0.42, fx = mid + s * sw * 0.8, fy = Math.min(Hs - 40, d + 110); if (!freeOf(t.foreign, Math.min(ex, fx), d, Math.max(ex, fx), fy)) continue; g.strokeStyle = '#1e1a40'; g.lineWidth = 7; g.beginPath(); g.moveTo(ex, d); g.quadraticCurveTo(ex - s * 8, fy - 30, fx, fy); g.stroke(); neonLine(g, [[ex, d + 4], [fx, fy]], t.col2, 0.9); }
        volume(g, t, stem); neonLine(g, [stem[1], stem[2], stem[3], stem[4]], t.col2, 1.4); neonLine(g, [stem[0], stem[7], stem[6], stem[5]], t.col, 1.4); neonLine(g, [[mid, d + 6], [mid, Hs - 32]], t.col, 1);
        for (let y = d + 84, n = 0; y < Hs - 62; y += 64, n++) { const rw = Math.min(w * 0.4, sw + 46 - (n % 2) * 14); if (!freeOf(E.icons, mid - rw, y - 12, mid + rw, y + 14, 2)) continue; g.fillStyle = '#120e30'; g.beginPath(); g.ellipse(mid, y, rw, 10, 0, 0, TAU); g.fill(); g.fillRect(mid - rw, y - 7, rw * 2, 7); g.fillStyle = '#241c52'; g.beginPath(); g.ellipse(mid, y - 7, rw, 8, 0, 0, TAU); g.fill(); for (let x = mid - rw + 8; x < mid + rw - 6; x += 10) { g.fillStyle = `rgba(${WIN[(x | 0) % 3]},.8)`; g.fillRect(x, y - 1, 5, 4); } g.save(); g.strokeStyle = n % 2 ? t.col2 : t.col; g.lineWidth = 1.5; g.beginPath(); g.ellipse(mid, y + 2, rw, 10, 0, 0, Math.PI); g.stroke(); g.restore(); }
      }
      const pod = [[x0 - 10, top + cut], [x0 + cut, top - 6], [x1 - cut, top - 6], [x1 + 10, top + cut], [x1 + 10, d - cut], [x1 - cut, d + 8], [x0 + cut, d + 8], [x0 - 10, d - cut]];
      volume(g, t, pod, { fins: true }); neonLine(g, pod, t.col, 1.9, true); neonLine(g, [[x0 - 24, (top + d) / 2], [x0 - 10, (top + d) / 2]], t.col2, 1.2);
      bay(g, t);
      let q = Math.min(46, w * 0.22); while (q > 18 && !freeOf(E.icons, mid - q * 1.7, top - 10 - q * 2.4, mid + q * 1.7, top - 8, 2)) q -= 7;
      if (q > 18) { const cy = top - 14 - q * 1.15; g.fillStyle = '#1a1442'; path(g, [[mid - 22, top - 6], [mid - 8, cy + q * 0.8], [mid + 8, cy + q * 0.8], [mid + 22, top - 6]]); g.fill(); const f = g.createLinearGradient(mid - q, cy - q, mid + q, cy + q); f.addColorStop(0, `rgba(${RGB[t.col]},.55)`); f.addColorStop(1, 'rgba(30,16,80,.9)'); g.fillStyle = f; U.circle(g, mid, cy, q); g.fill(); g.strokeStyle = 'rgba(220,245,255,.45)'; g.lineWidth = 1; for (const k of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.ellipse(mid, cy + k * q, Math.sqrt(1 - k * k) * q, 3, 0, 0, TAU); g.stroke(); } for (const k of [0.3, 0.72]) { g.beginPath(); g.ellipse(mid, cy, q * k, q, 0, 0, TAU); g.stroke(); } g.strokeStyle = t.col; g.lineWidth = 1.8; U.circle(g, mid, cy, q); g.stroke(); t.halo = [mid, cy, q * 1.6]; mast(g, t, mid, cy - q, 28); }
      ticker(g, t, x0 + cut, x1 - cut, d - 12); boardOn(g, t, x0 - 20, x1 + 20, d + 24, Hs - 44);
      roofSign(t, x0 + w * 0.1 + 24, top - 34, top + 6); sideSign(g, t, x1 + 22, top + 46);
    },
    // 4. GATE - twin pylons with the icon deck slung between them and open sky underneath
    gate(g, t, Hs) {
      const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t), P = 40;
      const side = [];
      for (const s of [-1, 1]) {
        const edge = s < 0 ? x0 : x1, out = room(t, edge, s, top, Hs, P), inner = edge - s * (P - out), outer = edge + s * out;
        let up = 120; while (up > 16 && !freeOf(E.icons, Math.min(inner, outer), top - up - 6, Math.max(inner, outer), top - 3, 2)) up -= 13;
        const flare = room(t, outer, s, (d + Hs) / 2, Hs, 24);
        const pts = [[inner, top - up * 0.45], [outer, top - up], [outer, (d + Hs) / 2], [outer + s * flare, Hs], [inner, Hs]];
        side.push({ pts, inner, outer, up, s });
      }
      const [l, r2] = side;
      t.shaftX = (l.inner + l.outer) / 2;
      if (d < Hs - 90) {
        // arch under the deck, a lower skybridge
        g.fillStyle = '#140f36'; g.beginPath(); g.moveTo(l.inner, d); g.lineTo(r2.inner, d); g.lineTo(r2.inner, d + 76); g.quadraticCurveTo(mid, d - 6, l.inner, d + 76); g.closePath(); g.fill();
        g.save(); g.strokeStyle = t.col2; g.lineWidth = 1.8; g.beginPath(); g.moveTo(r2.inner, d + 76); g.quadraticCurveTo(mid, d - 6, l.inner, d + 76); g.stroke(); g.globalAlpha = 0.16; g.lineWidth = 10; g.stroke(); g.restore();
        const by = Math.min(Hs - 84, d + 118); if (by > d + 80) { volume(g, t, [[l.inner, by], [r2.inner, by], [r2.inner, by + 30], [l.inner, by + 30]], { fh: 12 }); ledge(g, t, l.inner, r2.inner, by, t.col); ledge(g, t, l.inner, r2.inner, by + 30, t.col2); }
        const wy = d + 92; if (wy < by - 12) { const pts = []; for (let s = 0; s <= 16; s++) { const f = s / 16; pts.push([U.lerp(l.inner, r2.inner, f), wy - 12 + Math.sin(f * Math.PI) * 22]); } if (pts.every(([x, y]) => !U.onIcon(E.icons, x, y, 4))) { g.strokeStyle = '#05040a'; g.lineWidth = 1.5; U.poly(g, pts, false); g.stroke(); wires.push(pts); } }
      }
      volume(g, t, [[l.inner, top], [r2.inner, top], [r2.inner, d], [l.inner, d]], { fins: true });
      ledge(g, t, l.inner, r2.inner, top, t.col); ledge(g, t, l.inner, r2.inner, d, t.col2);
      for (const p of side) { volume(g, t, p.pts, { shade: p.s > 0, fh: 11 }); neonLine(g, p.pts.slice(0, 4), p.s < 0 ? t.col : t.col2, 1.8); neonLine(g, [p.pts[4], p.pts[0], p.pts[1]], p.s < 0 ? t.col : t.col2, 1.1); const mx = (p.inner + p.outer) / 2; if (p.up > 30) { for (let y = top - p.up * 0.4; y < top - 6; y += 9) { g.fillStyle = `rgba(${RGB[t.col]},.75)`; g.fillRect(mx - 9, y, 18, 2); } mast(g, t, mx, top - p.up * 0.72, 40); } }
      bay(g, t);
      ticker(g, t, l.inner + 6, r2.inner - 6, d + 8); boardOn(g, t, l.inner, r2.inner, d + 150, Hs - 36);
      roofSign(t, mid, top - 28, top - 2); sideSign(g, t, l.pts[1][0] - 44, top + 40);
    },
    // 5. STACKED SHIFT - offset blocks balanced on a core, neon on every underside
    shift(g, t, Hs) {
      const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t);
      volume(g, t, [[mid - w * 0.2, d], [mid + w * 0.2, d], [mid + w * 0.2, Hs], [mid - w * 0.2, Hs]], { shade: true });
      let y = d + 16, n = 0;
      while (y < Hs - 56) {
        const h = Math.min(Hs - 40 - y, 54 + t.r() * 30), s = n % 2 ? 1 : -1, off = s * (30 + t.r() * 34), bw = w * (0.62 + t.r() * 0.3);
        let a = mid - bw / 2 + off, b = mid + bw / 2 + off; if (a < x0) a = Math.max(a, x0 - room(t, x0, -1, y, y + h, x0 - a)); if (b > x1) b = Math.min(b, x1 + room(t, x1, 1, y, y + h, b - x1));
        const c1 = n % 2 ? t.col2 : t.col;
        volume(g, t, [[a, y], [b, y], [b, y + h], [a, y + h]], { mat: MATS[(t.i + n) % MATS.length], fins: n % 3 === 1 });
        g.fillStyle = '#05040e'; g.fillRect(a, y + h - 5, b - a, 5); neonLine(g, [[a, y + h], [b, y + h]], c1, 1.6); neonLine(g, [[s < 0 ? a : b, y], [s < 0 ? a : b, y + h]], c1, 1.1); g.fillStyle = 'rgba(190,200,255,.22)'; g.fillRect(a, y, b - a, 1.5);
        y += h + 13; n++;
      }
      const deck = [[x0, top], [x1, top], [x1, d], [x0, d]];
      volume(g, t, deck, { fins: true }); neonLine(g, deck, t.col, 1.8, true);
      let ry = top, a = x0 + w * 0.06, b = x0 + w * 0.7; for (let i = 0; i < 3; i++) { const h = 30 - i * 3; if (!freeOf(E.icons, a, ry - h - 5, b, ry - 4, 2)) break; volume(g, t, [[a, ry - h - 4], [b, ry - h - 4], [b, ry - 4], [a, ry - 4]], { mat: MATS[(t.i + i + 2) % MATS.length], fh: 11 }); neonLine(g, [[a, ry - 4], [b, ry - 4]], i % 2 ? t.col : t.col2, 1.4); ry -= h + 4; const bw = (b - a) * 0.66; a = i % 2 ? a - 18 : a + (b - a) * 0.5; b = a + bw; }
      if (ry < top) mast(g, t, (a + b) / 2 - 10, ry, 40);
      if (freeOf(E.icons, x1 - 62, top - 46, x1 - 4, top - 4, 2)) { tank(g, x1 - 52, top - 4); dish(g, x1 - 14, top - 4, -0.5); }
      bay(g, t);
      ticker(g, t, x0 + 8, x1 - 8, d - 4); boardOn(g, t, x0, x1, d + 30, Hs - 40);
      roofSign(t, x1 - w * 0.16, top - 30, top - 2); sideSign(g, t, x0 - 46, top + 24);
    },
    // 6. HOURGLASS - diagrid tower pinched at the waist, flaring again at the street, with a split fin crown
    hourglass(g, t, Hs) {
      const { x0, x1, w, top } = t, mid = (x0 + x1) / 2, d = deckBottom(t), pinch = w * 0.24;
      const curve = (f) => (f < 0.55 ? -pinch * Math.sin((f / 0.55) * Math.PI / 2) : U.lerp(-pinch, 54, ((f - 0.55) / 0.45) ** 1.7));
      const [L, R] = flank(t, d, Hs, curve, curve, 16);
      const body = L.concat(R.slice().reverse());
      volume(g, t, body, { fh: 13 });
      g.save(); path(g, body); g.clip(); g.strokeStyle = `rgba(${RGB[t.col]},.34)`; g.lineWidth = 1.6; g.beginPath(); for (let x = x0 - 500; x < x1 + 500; x += 38) { g.moveTo(x, d); g.lineTo(x + (Hs - d) * 0.55, Hs); g.moveTo(x, d); g.lineTo(x - (Hs - d) * 0.55, Hs); } g.stroke(); g.restore();
      neonLine(g, L, t.col); neonLine(g, R, t.col2);
      const wy = U.lerp(d, Hs, 0.55); ledge(g, t, L[9][0], R[9][0], wy, t.col2);
      // split fins rising from the shoulders
      for (const s of [-1, 1]) { const e = s < 0 ? x0 : x1; let h = s < 0 ? 128 : 92; while (h > 24 && !freeOf(E.icons, Math.min(e, e - s * 44), top - h - 6, Math.max(e, e - s * 44), top - 3, 2)) h -= 13; if (h <= 24) continue; const pts = [[e, top], [e, top - h], [e - s * 14, top - h * 0.72], [e - s * 44, top]]; volume(g, t, pts, { plain: true }); neonLine(g, pts, s < 0 ? t.col : t.col2, 1.6, true); t.ant = [e, top - h]; }
      const deck = [[x0, top], [x1, top], [x1, d - 22], [x1 - 22, d], [x0 + 22, d], [x0, d - 22]];
      volume(g, t, deck, { fins: true }); neonLine(g, [deck[5], deck[0], deck[1], deck[2]], t.col, 1.7); neonLine(g, [deck[2], deck[3], deck[4], deck[5]], t.col2, 1.7);
      bay(g, t);
      ticker(g, t, x0 + 24, x1 - 24, d + 8); boardOn(g, t, x0 + 30, x1 - 30, d + 40, wy - 8);
      let lift = 28;
      if (freeOf(E.icons, mid - 40, top - 22, mid + 40, top - 3, 2)) { g.fillStyle = '#231d40'; g.beginPath(); g.ellipse(mid, top - 11, 34, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#e8e6ff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(mid, top - 11, 26, 5, 0, 0, TAU); g.stroke(); g.fillStyle = '#e8e6ff'; g.font = '900 8px "Segoe UI"'; g.textAlign = 'center'; g.fillText('H', mid, top - 8); for (let a = 0; a < TAU; a += TAU / 8) t.beacons.push([mid + Math.cos(a) * 34, top - 11 + Math.sin(a) * 7]); lift = 46; }
      roofSign(t, mid, top - lift, top - 16); sideSign(g, t, x0 - 48, top + 44);
    }
  };
  // ------------------------------------------------------------ pre-rendered effects (no gradients or text layout per frame)
  const fx = {};
  const TICK_FONT = '700 11px Consolas, "Courier New", monospace';
  const beamSprite = (rgb, a) => U.cache(64, 256, (g) => { const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(29, 256); g.lineTo(0, 0); g.lineTo(64, 0); g.lineTo(35, 256); g.fill(); });
  function makeFx() {
    if (fx.beam && fx.beam.width) return;
    fx.beam = beamSprite('200,220,255', 0.14); fx.drone = beamSprite('210,230,255', 0.35);
    fx.puff = U.cache(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(220,200,255,1)'); gr.addColorStop(0.65, 'rgba(220,200,255,.7)'); gr.addColorStop(1, 'rgba(220,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    fx.lantern = U.cache(14, 20, (g) => { g.fillStyle = '#e8402a'; U.ellipse(g, 7, 10, 5, 7); g.fill(); g.fillStyle = '#ffcf6a'; g.fillRect(4, 2, 6, 2); g.fillRect(4, 16, 6, 2); });
    fx.train = U.cache(960, 42, (g) => { g.scale(1.5, 1.5); // neon maglev: dark indigo cars, tube-lit edges, pink and cyan windows
      const L = 620; g.translate(L / 2, 6); g.lineJoin = 'round'; g.lineCap = 'round';
      const hull = () => { g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2 - 46, 0); g.quadraticCurveTo(L / 2 + 6, 1, L / 2 + 14, 13); g.quadraticCurveTo(L / 2 + 12, 15, L / 2 + 4, 15); g.lineTo(-L / 2, 15); g.closePath(); };
      const skin = g.createLinearGradient(0, 0, 0, 15); skin.addColorStop(0, '#3a2a6e'); skin.addColorStop(0.5, '#1c1442'); skin.addColorStop(1, '#0c0822'); g.fillStyle = skin; hull(); g.fill();
      const tubeLine = (pts, col) => { for (const [w, a] of [[7, 0.16], [3.4, 0.4], [1.4, 1]]) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts(); g.stroke(); } g.globalAlpha = 1; };
      for (let wx = -L / 2 + 7, n = 0; wx < L / 2 - 78; wx += 28, n++) { g.fillStyle = (n % 4) < 2 ? 'rgba(120,235,255,.92)' : 'rgba(255,130,225,.9)'; g.beginPath(); g.roundRect(wx, 4, 21, 5, 1.5); g.fill(); }
      g.fillStyle = '#9ff6ff'; g.beginPath(); g.moveTo(L / 2 - 38, 3); g.quadraticCurveTo(L / 2 - 10, 3, L / 2 + 1, 10); g.lineTo(L / 2 - 38, 10); g.closePath(); g.fill();
      for (let x = -L / 2 + 124; x < L / 2 - 60; x += 124) { g.fillStyle = '#05030f'; g.fillRect(x - 2.5, 0, 5, 15); g.fillStyle = '#ffe600'; g.fillRect(x - 1, 3, 2, 8); }
      tubeLine(() => { g.moveTo(-L / 2 + 2, 0.5); g.lineTo(L / 2 - 46, 0.5); g.quadraticCurveTo(L / 2 + 6, 1.5, L / 2 + 13, 12.5); }, '#ff2bd6');
      tubeLine(() => { g.moveTo(-L / 2 + 2, 12.5); g.lineTo(L / 2 + 8, 12.5); }, '#00e5ff');
      g.fillStyle = 'rgba(181,107,255,.55)'; for (let x = -L / 2 + 14; x < L / 2 - 20; x += 62) g.fillRect(x, 16.5, 34, 2.5);
      g.fillStyle = '#ff2b4a'; g.fillRect(-L / 2, 3, 3, 8);
    });
    const dot = (rgb) => U.cache(16, 12, (g) => { const gr = g.createRadialGradient(8, 6, 0, 8, 6, 6); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.45, `rgba(${rgb},.7)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 16, 12); });
    fx.lightW = dot('255,240,210'); fx.lightR = dot('255,60,80');
    fx.blueTrail = U.cache(96, 6, (g) => { const gr = g.createLinearGradient(0, 0, 96, 0); gr.addColorStop(0, 'rgba(40,120,255,0)'); gr.addColorStop(1, 'rgba(60,140,255,.75)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 3); g.lineTo(96, 0.5); g.lineTo(96, 5.5); g.fill(); });
    fx.ticks = {};
  }
  // a ticker's text is laid out once into a strip, then scrolled by copying parts of it
  function tickerStrip(tk) {
    const key = tk.text + tk.c; let st = fx.ticks[key];
    if (!st) { const m = document.createElement('canvas').getContext('2d'); m.font = TICK_FONT; const w = Math.ceil(m.measureText(tk.text).width); st = fx.ticks[key] = { w, cv: U.cache(w, 16, (g) => { g.font = TICK_FONT; g.textBaseline = 'middle'; g.fillStyle = tk.c; g.fillText(tk.text, 0, 8.5); }, true) }; }
    return st;
  }
  function signSprite(s) {
    const m = document.createElement('canvas').getContext('2d'); m.font = '900 22px "Segoe UI", sans-serif'; const w = Math.ceil(m.measureText(s.text).width) + 24;
    return { w, cv: U.cache(w + 12, 44, (g) => { const cx = (w + 12) / 2; g.font = m.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = s.c; g.globalAlpha = 0.35; g.lineWidth = 7; g.strokeText(s.text, cx, 23); g.globalAlpha = 1; g.lineWidth = 2.2; g.strokeText(s.text, cx, 23); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(s.text, cx, 23); g.globalAlpha = 0.8; g.lineWidth = 1.6; g.beginPath(); g.roundRect(cx - w / 2, 5, w, 32, 8); g.stroke(); }, true) };
  }
  // everything that glows but never changes is painted into the cached tower layer
  function paintStill(g) {
    const sy = streetY(), H = E.h;
    for (const s of hsigns) { const w = signSprite(s).w; g.strokeStyle = '#2b2642'; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x - w / 3, s.y + 14); g.lineTo(s.x - w / 3, s.base); g.moveTo(s.x + w / 3, s.y + 14); g.lineTo(s.x + w / 3, s.base); g.moveTo(s.x - w / 2, s.y + 15); g.lineTo(s.x + w / 2, s.y + 15); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const tw of towers) {
      U.glow(g, (tw.x0 + tw.x1) / 2, tw.top, tw.w * 0.7, `rgba(${RGB[tw.col]},A)`, 0.12);
      const x = (tw.x0 + tw.x1) / 2, rg = g.createLinearGradient(0, sy, 0, H); rg.addColorStop(0, `rgba(${RGB[tw.col]},.35)`); rg.addColorStop(1, `rgba(${RGB[tw.col]},0)`); g.fillStyle = rg; for (let k = -2; k <= 2; k++) g.fillRect(x + k * tw.w * 0.18, sy + 4, 3, H - sy);
    }
    for (const v of vsigns) { g.fillStyle = `rgba(${RGB[v.c]},.25)`; g.fillRect(v.x + 12, sy + 4, 10, H - sy); }
    g.restore();
  }
  // ------------------------------------------------------------ icons down on the walking path
  // Their building stands in FRONT of the street, so citizens walk behind a building instead of through the icons.
  let fore = [];
  function foreground() {
    const sy = streetY(), low = E.icons.filter((ic) => ic.grow > 0.05 && ic.cy + 72 > sy - 90);
    for (const b of fore) b.cv.width = b.cv.height = 0;
    fore = U.clusters(low, 135).map((c, i) => {
      const own = towers.find((tw) => tw.c.icons.includes(c.icons[0])) || { col: PAIRS[i % PAIRS.length][0], col2: PAIRS[i % PAIRS.length][1], mat: MATS[i % MATS.length], seed: i + 3 };
      const x0 = Math.round(c.x0 - 52), x1 = Math.round(c.x1 + 52), w = x1 - x0;
      let y0 = c.y0 - 52; // the roof stays below the label of any icon standing higher up
      for (const ic of E.icons) if (!c.icons.includes(ic) && ic.cy < c.y0 && ic.cx + 47 > x0 && ic.cx - 47 < x1 && ic.cy + 72 > y0) y0 = Math.min(c.y0 - 38, ic.cy + 72);
      y0 = Math.round(y0);
      const h = Math.max(40, E.h - y0), r = U.rng(own.seed + 11);
      const cv = U.cache(w, h + 4, (g) => {
        g.translate(-x0, -y0 + 4);
        box(g, x0 + 3, y0 + 4, w - 6, h - 4, own.mat);
        ribbon(g, x0 + 7, x1 - 7, y0 + 8, E.h - 12, r, c.icons, own.mat);
        g.fillStyle = own.mat.side; g.fillRect(x1 - 10, y0 + 6, 7, h - 6);
        bay(g, { c, x0, x1, top: y0, col: own.col });
        // doorway, if no icon or label is in the way
        for (const dx of [x0 + 12, x1 - 40, (x0 + x1) / 2 - 14]) if (freeOf(c.icons, dx - 2, E.h - 48, dx + 30, E.h - 8, 2)) {
          g.fillStyle = '#0c0a18'; g.fillRect(dx, E.h - 48, 28, 42); g.fillStyle = `rgba(${RGB[own.col2]},.4)`; g.fillRect(dx + 3, E.h - 45, 22, 39); g.fillStyle = '#0c0a18'; g.fillRect(dx + 13, E.h - 45, 2, 39); neonLine(g, [[dx - 2, E.h - 51], [dx + 30, E.h - 51]], own.col2, 1.1); break;
        }
        g.fillStyle = '#0a0816'; g.fillRect(x0, y0, w, 8); g.fillRect(x0, E.h - 8, w, 8);
        neonLine(g, [[x0 + 2, y0 + 8], [x1 - 2, y0 + 8]], own.col, 1.4);
        neonLine(g, [[x0 + 3, E.h], [x0 + 3, y0 + 2], [x1 - 3, y0 + 2], [x1 - 3, E.h]], own.col, 1.2);
        neonLine(g, [[x0 + 2, E.h - 8], [x1 - 2, E.h - 8]], own.col2, 1.1);
      }, true);
      return { x: x0, y: y0 - 4, w, h: h + 4, cv };
    });
  }
  // ------------------------------------------------------------ the shop street
  // Independent of the icon buildings: places depend only on the screen size. Painted once into its own strip, with a
  // slot kept for the ramen stall.
  let shopStrip = null;
  function makeShops() {
    const W = E.w, r = U.rng(41), H = NeonArt.SHOP_H, STALL = 150, order = NeonArt.shops.map((_, i) => i).sort(() => r() - 0.5);
    const row = []; let used = STALL;
    for (const i of order) { const w = NeonArt.shops[i].w; if (used + w + (row.length + 3) * 14 > W) continue; row.push(i); used += w; }
    row.splice(Math.ceil(row.length / 2), 0, -1);
    const gap = Math.max(6, (W - used) / (row.length + 1));
    if (shopStrip) shopStrip.width = shopStrip.height = 0;
    shopStrip = U.cache(W, H + 4, (g) => {
      let x = gap;
      for (const i of row) {
        if (i < 0) { if (stall) stall.x = x + STALL / 2; x += STALL + gap; continue; }
        NeonArt.drawShop(g, i, x, H + 2); x += NeonArt.shops[i].w + gap;
      }
    });
  }
  const terrain = U.terrain(E, build);
  makeBg();

  // ------------------------------------------------------------ update
  function update(dt) {
    makeFx(); if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); if (seen !== terrain.version) layout(); const W = E.w, H = E.h, m = E.mouse, sy = streetY(); quipCool -= dt; surge = Math.max(0, surge - dt);
    updHack(dt);
    for (let i = sky.length - 1; i >= 0; i--) if ((sky[i].t += dt) > sky[i].life) sky.splice(i, 1);
    for (const s of streams) { s.x += s.dir * s.sp * dt; if (s.x > W + 10) s.x = -10; if (s.x < -10) s.x = W + 10; }
    for (let i = 0; i < cars.length; i++) { const c = cars[i]; c.x += c.sp * dt; c.bob += dt; if (c.dir > 0 ? c.x > W + 200 : c.x < -200) { cars.splice(i, 1); cars.push(mkCar(false)); i--; } }
    for (let i = 0; i < peds.length; i++) { const p = peds[i]; p.x += p.dir * p.sp * dt; p.ph += dt * p.step; if (p.x < -80 || p.x > W + 80) { peds.splice(i, 1); peds.push(mkPed(false)); peds.sort(byLane); i--; continue; } if (stall && Math.abs(p.x - stall.x) < 4 && Math.random() < 0.3 && quipCool < 0) { E.say(p.x, sy - 40, U.pick(['one ramen, extra noodles, hold the dystopia', 'is the soup synthetic? do not answer.', 'the usual. and a reason to live.']), 2.2); quipCool = 8; } }
    for (const v of vents) { v.t -= dt; if (v.t < 0) { v.t = U.rand(0.18, 0.3); steam.push({ x: v.x + U.rand(-6, 6), y: sy + 6, t: 0, s: U.rand(6, 10) }); } }
    for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.t += dt; s.y -= 30 * dt; s.x += Math.sin(s.t * 2 + i) * 10 * dt; if (s.t > 2.4) steam.splice(i, 1); } if (steam.length > 60) steam.splice(0, steam.length - 60);
    if (blimp.wait > 0) blimp.wait -= dt; else { blimp.x += 22 * dt; if (blimp.x > W + 400) { blimp.x = -420; blimp.wait = U.rand(30, 60); blimp.y = U.rand(H * 0.08, H * 0.28); blimp.text = U.pick(ADS); } }
    trainT -= dt; if (!train && trainT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; train = { x: dir > 0 ? -700 : W + 700, dir }; } if (train) { train.x += train.dir * 180 * dt; if (train.x < -800 || train.x > W + 800) { train = null; trainT = U.rand(18, 40); } }
    policeT -= dt; if (!police && policeT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; let y = U.rand(H * 0.2, H * 0.55); for (let k = 0; k < 16 && !laneClear(y, 1.1); k++) y = U.rand(60, sy - 170); police = { x: dir > 0 ? -100 : W + 100, y, dir, trail: [] }; } if (police) { police.x += police.dir * 200 * dt; if (quipCool < 0 && police.x > W * 0.3 && police.x < W * 0.7) { E.say(police.x, police.y - 18, U.pick(['pull over. in the sky. somehow.', 'license, registration, and soul', 'speed limit is 900 km/h, citizen']), 2); quipCool = 8; } if (police.x < -200 || police.x > W + 200) { police = null; policeT = U.rand(30, 60); } }
    if (m.power > 0.05) { drone.x += (m.x - drone.x) * Math.min(1, dt * 3); drone.y += (m.y - 50 - drone.y) * Math.min(1, dt * 3); } else { drone.x = m.x; drone.y = m.y - 50; }
    if (quipCool < 0 && Math.random() < dt * 0.03 && cars.length) { const c = U.pick(cars); if (c.x > 50 && c.x < W - 50) { E.say(c.x, c.y - 16, U.pick(['who turned the sun up so high?', 'rent is 9000 credits. for a closet.', 'my car has more RGB than your PC', 'sky lane jams. the future is the same.']), 2.6); quipCool = 10; } }
  }

  // ------------------------------------------------------------ draw helpers
  function drawCar(g, c, t) {
    if (c.x < -180 || c.x > E.w + 180) return;
    const v = NeonArt.vehicles[c.type], sc = vehSize(c.z), y = c.y + Math.sin(c.bob * 2) * (/drone/i.test(v.name) ? 1 : 2), spr = carSprite(c.type, c.dir);
    g.save(); g.translate(c.x, y); g.globalAlpha = 0.86 + c.z * 0.14;
    if (v.name !== 'Courier drone' && !c.noTrail) { g.save(); g.scale(c.dir, 1); g.globalCompositeOperation = 'lighter'; g.drawImage(trailSpr, -(v.len / 2 - 4 + 92) * sc, -2.5 * sc, 96 * sc, 6 * sc); g.restore(); }
    g.drawImage(spr.c, -spr.ox * sc, -spr.oy * sc, spr.w * sc, spr.h * sc);
    g.restore();
  }
  // citizens walk behind the foreground buildings that carry any low icons
  function drawCrowd(g) {
    const sy = streetY();
    g.save();
    bakes = 4;
    for (const p of peds) {
      if (p.x < -80 || p.x > E.w + 80) continue;
      const spr = walkFrame(p), c = NeonArt.citizens[p.type];
      if (!spr) continue;
      const [a, sx, sy0] = spr, B = a.box;
      g.save(); g.translate(p.x, sy + p.lane); g.scale(p.s * p.dir, p.s);
      g.fillStyle = 'rgba(0,0,0,.5)'; U.ellipse(g, 0, 0, c.wide ? 24 : 12, 2.2); g.fill();
      g.drawImage(a.c, sx, sy0, a.W, a.H, -B.ox, -B.oy, B.w, B.h);
      g.globalAlpha = 0.2; g.scale(1, -0.55); g.drawImage(a.c, sx, sy0, a.W, a.H, -B.ox, -B.oy, B.w, B.h); // glossy-street reflection
      g.restore();
    }
    for (; bakes > 0 && baked < NeonArt.citizens.length * NeonArt.FRAMES; baked++) { const type = baked % NeonArt.citizens.length, f = Math.floor(baked / NeonArt.citizens.length); if (!walkSpr[type].done[f]) bake(type, f); }
    g.restore();
  }
  // dot-matrix screens: the pattern is computed at one pixel per LED into a tiny canvas, blown up without smoothing,
  // then a cached dark grid separates the LEDs (cheap even for big screens)
  const ledMask = {};
  function drawLed(g, b, t) {
    const P = 4.5, cw = Math.max(4, Math.floor(b.w / P)), ch = Math.max(4, Math.floor(b.h / P));
    if (!b.cv) { b.cv = document.createElement('canvas'); b.cv.width = cw; b.cv.height = ch; b.cx = b.cv.getContext('2d'); b.img = b.cx.createImageData(cw, ch); const c1 = RGB[b.c].split(',').map(Number), c2 = RGB[b.c2].split(',').map(Number); b.c1 = c1; b.cc2 = c2; }
    const key = cw + 'x' + ch; if (!ledMask[key]) ledMask[key] = U.cache(cw * P, ch * P, (m) => { m.fillStyle = 'rgba(2,2,8,.82)'; for (let x = 0; x <= cw; x++) m.fillRect(x * P - 0.75, 0, 1.5, ch * P); for (let y = 0; y <= ch; y++) m.fillRect(0, y * P - 0.75, cw * P, 1.5); }, true);
    const fl = surge > 0 && Math.random() < 0.5 ? 0.25 : 1;
    if (b.at === undefined) b.at = t - Math.random() * 0.05;
    if (!(t - b.at < 0.05)) { b.at = t; const d = b.img.data, ph = t * 1.6 + b.ph;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const u = (x - cw / 2) / ch, v = (y - ch / 2) / ch; let k;
      if (b.pat === 0) k = 0.5 + 0.5 * Math.sin(Math.hypot(u, v) * 14 - ph * 2.2);
      else if (b.pat === 1) k = 0.5 + 0.25 * Math.sin(u * 7 + ph) + 0.25 * Math.sin(v * 9 - ph * 1.3 + Math.sin(u * 3 + ph));
      else if (b.pat === 2) { const col = Math.floor(x / 3), hgt = (0.35 + 0.6 * Math.abs(Math.sin(ph * 1.7 + col * 0.9))) * ch; k = (ch - y) < hgt ? 1 : 0.05; }
      else { const hx = u * 1.3, hy = -v * 1.3 + 0.15, hh = (hx * hx + hy * hy - 0.25) ** 3 - hx * hx * hy * hy * hy, beat = 1 + 0.12 * Math.sin(ph * 4); k = hh * beat < 0.002 ? 1 : 0.08 + 0.06 * Math.sin(ph + x * 0.4); }
      const i = (y * cw + x) * 4, m2 = U.clamp(k, 0, 1), mix = 0.5 + 0.5 * Math.sin(u * 3 + ph * 0.5);
      d[i] = (b.c1[0] * mix + b.cc2[0] * (1 - mix)) * m2; d[i + 1] = (b.c1[1] * mix + b.cc2[1] * (1 - mix)) * m2; d[i + 2] = (b.c1[2] * mix + b.cc2[2] * (1 - mix)) * m2; d[i + 3] = 255;
    }
    b.cx.putImageData(b.img, 0, 0); }
    g.save(); g.globalAlpha = fl; g.imageSmoothingEnabled = false; g.drawImage(b.cv, b.x, b.y, cw * P, ch * P); g.imageSmoothingEnabled = true; g.drawImage(ledMask[key], b.x, b.y, cw * P, ch * P);
    g.globalCompositeOperation = 'lighter'; U.glow(g, b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) * 0.8, `rgba(${RGB[b.c]},A)`, 0.16 * fl); g.restore();
  }
  function paintBoard(g, b, t) {
    const ph = t * 0.6 + b.ph;
    if (b.kind === 0) { const gr = g.createLinearGradient(0, 0, b.w, b.h); gr.addColorStop(0, b.c); gr.addColorStop(0.5 + Math.sin(ph) * 0.3, '#1a0a30'); gr.addColorStop(1, b.c2); g.fillStyle = gr; g.fillRect(0, 0, b.w, b.h); }
    else if (b.kind === 1) { g.fillStyle = '#0c0620'; g.fillRect(0, 0, b.w, b.h); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? b.c : b.c2; g.globalAlpha = 0.7; const bh = b.h * (0.3 + 0.6 * Math.abs(Math.sin(ph * 2 + i))); g.fillRect(6 + i * (b.w - 12) / 6, b.h - bh, (b.w - 12) / 6 - 3, bh); } g.globalAlpha = 1; }
    else { g.fillStyle = `hsl(${(ph * 40) % 360},80%,22%)`; g.fillRect(0, 0, b.w, b.h); g.strokeStyle = `hsl(${(ph * 40 + 180) % 360},100%,65%)`; g.lineWidth = 3; U.circle(g, b.w / 2, b.h / 2, Math.min(b.w, b.h) * (0.2 + 0.15 * Math.sin(ph * 3))); g.stroke(); }
    g.font = `900 ${Math.round(b.h * 0.42)}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(b.text, b.w / 2 + Math.sin(ph * 1.3) * 4, b.h / 2 + 1);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < b.h; y += 3) g.fillRect(0, y, b.w, 1);
  }
  function drawBillboard(g, b, t) {
    if (b.kind === 3) return drawLed(g, b, t);
    const fl = surge > 0 && Math.random() < 0.5 ? 0.2 : 1;
    if (!b.face) b.face = U.cache(b.w, b.h, () => {}, true);
    if (b.at === undefined) b.at = t - Math.random() * 0.05; // staggered: boards repaint on different frames
    if (!(t - b.at < 0.05)) { b.at = t; paintBoard(b.face.getContext('2d'), b, t); }
    g.globalAlpha = fl; g.drawImage(b.face, b.x, b.y, b.w, b.h); g.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.75, `rgba(${RGB[b.c]},A)`, 0.12 * fl); g.restore();
  }
  function koiSprite(L) {
    if (fx.koi && fx.koi.width && fx.koiL === L) return fx.koi;
    fx.koiL = L; const hwAt = (u) => L * 0.13 * Math.sin(Math.PI * Math.pow(1 - u, 0.75)) + (u > 0.85 ? (u - 0.85) * L * 0.9 : 0);
    return (fx.koi = U.cache(L + 8, L * 0.5, (g) => {
      g.translate((L + 8) / 2, L * 0.25); const col = 'rgba(80,235,255,'; g.lineWidth = 2;
      for (let lx = -L / 2; lx <= L / 2; lx += 4) { const hw = hwAt((lx + L / 2) / L); g.strokeStyle = col + (0.1 + 0.08 * Math.sin(lx * 0.3)) + ')'; g.beginPath(); g.moveTo(-lx, -hw); g.lineTo(-lx, hw); g.stroke(); }
      g.strokeStyle = col + '.45)'; g.lineWidth = 1.5; g.beginPath(); for (let lx = -L / 2; lx <= L / 2; lx += 6) { const hw = hwAt((lx + L / 2) / L); lx === -L / 2 ? g.moveTo(-lx, -hw) : g.lineTo(-lx, -hw); } g.stroke();
      g.fillStyle = col + '.6)'; U.circle(g, L * 0.36, -L * 0.03, 3); g.fill(); for (const sd of [-1, 1]) { g.strokeStyle = col + '.3)'; g.beginPath(); g.moveTo(L * 0.18, sd * L * 0.1); g.quadraticCurveTo(L * 0.05, sd * L * 0.24, -L * 0.02, sd * L * 0.2); g.stroke(); }
    }, true));
  }
  function holoKoi(g, t) {
    const W = E.w, H = E.h, L = Math.round(Math.min(380, W * 0.22)), x = ((t * 26) % (W + L * 3)) - L * 1.5, y = H * 0.3 + Math.sin(t * 0.25) * H * 0.06, glitch = surge > 0;
    if (x < -L || x > W + L) return;
    const spr = koiSprite(L), n = 14, sw = spr.width / n, dw = (L + 8) / n;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x + (glitch ? U.rand(-12, 12) : 0), y); g.rotate(Math.sin(t * 0.25) * 0.08);
    for (let i = 0; i < n; i++) { const u = 1 - (i + 0.5) / n, wv = Math.sin(t * 2.2 - u * 4) * u * u * L * 0.08; g.drawImage(spr, i * sw, 0, sw, spr.height, -(L + 8) / 2 + i * dw, wv - L * 0.25, dw, L * 0.5); }
    g.restore();
  }

  // ------------------------------------------------------------ big events: the citywide hack, evil (red) or good (green)
  // The city glitches and blacks out, and its lights come back in the hacker's colour: smileys take over the billboards
  // and one big board on a building. Then another blackout and everything reboots.
  const HK = { warn: 1.6, black: 2.8, on: 15, off: 16.2, end: 17.8 }; // seconds into the event
  let hack = null, hackT = 90, evilSpr = null, kindSpr = null, nextGood = Math.random() < 0.5; const loopHack = /event=(good)?hack/.test(location.search); if (/event=goodhack/.test(location.search)) nextGood = true; // --event=hack: replay it for performance tests
  // what the intruder puts up on the screens (two short lines each); a different set of three every time
  const TAUNTS = [['PASSWORD123?', 'REALLY?'], ['I SAW YOUR', 'SEARCH HISTORY'], ['47 TABS OPEN.', 'SEEK HELP.'], ['SMILE.', 'YOUR WEBCAM IS ON'], ['YOU SKIPPED', 'THE UPDATE. TWICE.'], ['I AGREED TO', 'THE TERMS FOR YOU'], ['final_v2_REAL.doc', 'WE NEED TO TALK'], ['YOUR ANTIVIRUS', 'SAYS HI. TO ME.']];
  // an evil smiley as a NEON SIGN: bent glass tubes only (ring, slanted eyes, brows, a fanged grin), each drawn as a
  // wide soft glow, a saturated tube and a hot white core
  const evilFace = () => evilSpr || (evilSpr = U.sprite(256, (g) => {
    const tubes = () => {
      g.beginPath(); g.arc(0, 0, 98, 0, TAU); g.stroke();
      for (const sd of [-1, 1]) {
        g.beginPath(); g.moveTo(sd * 70, -62); g.lineTo(sd * 14, -34); g.stroke(); // brow, diving to the middle
        g.beginPath(); g.moveTo(sd * 62, -40); g.lineTo(sd * 18, -18); g.quadraticCurveTo(sd * 38, 2, sd * 58, -12); g.closePath(); g.stroke(); // eye
        g.beginPath(); g.moveTo(sd * 40, -22); g.lineTo(sd * 38, -14); g.stroke(); // pupil
      }
      g.beginPath(); g.moveTo(-72, 14); g.quadraticCurveTo(0, 44, 72, 14); g.quadraticCurveTo(52, 76, 0, 78); g.quadraticCurveTo(-52, 76, -72, 14); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(-60, 34); for (const [x, y] of [[-44, 52], [-30, 42], [-15, 60], [0, 44], [15, 60], [30, 42], [44, 52], [60, 34]]) g.lineTo(x, y); g.stroke(); // fangs
    };
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, col] of [[22, 'rgba(255,10,40,.16)'], [13, 'rgba(255,20,50,.35)'], [7, '#ff1f3d'], [2.4, '#ffd9de']]) { g.strokeStyle = col; g.lineWidth = w; tubes(); }
  }));
  // the good hacker's smiley: same bent glass, but happy eyes, a wide grin and a little halo
  const kindFace = () => kindSpr || (kindSpr = U.sprite(256, (g) => {
    const tubes = () => {
      g.beginPath(); g.arc(0, 6, 92, 0, TAU); g.stroke();
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 54, -10); g.quadraticCurveTo(sd * 36, -40, sd * 18, -10); g.stroke(); }
      g.beginPath(); g.moveTo(-60, 28); g.quadraticCurveTo(0, 52, 60, 28); g.quadraticCurveTo(40, 78, 0, 78); g.quadraticCurveTo(-40, 78, -60, 28); g.closePath(); g.stroke();
      g.beginPath(); g.ellipse(0, -104, 46, 11, 0, 0, TAU); g.stroke();
    };
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, col] of [[22, 'rgba(20,255,110,.16)'], [13, 'rgba(30,255,120,.35)'], [7, '#22f57a'], [2.4, '#e0ffec']]) { g.strokeStyle = col; g.lineWidth = w; tubes(); }
  }));
  const KINDNESS = [['PATCHED 41', 'SECURITY HOLES'], ['DELETED YOUR', 'SPAM. ALL OF IT.'], ['FREE WIFI', 'FOR EVERYONE'], ['RENT DIVIDED', 'BY TEN. ENJOY.'], ['DRINK WATER.', 'I MEAN IT.'], ['BACKUP DONE.', 'YOU ARE WELCOME.'], ['POP-UP ADS', 'BANNED CITYWIDE'], ['YOUR DESKTOP', 'LOOKS GREAT TODAY']];
  // everything that differs between the two
  const SIDES = {
    evil: { screen: '#12000a', edge: '#ff1f2e', text: '#ff4650', big: '#ff5a62', glow: 'rgba(255,20,40,A)', dark: '2,0,4', sep: '   >:)   ', face: () => evilFace(), lines: TAUNTS, matrix: '1.15 0 0 0 0.04  0.07 0 0 0 0  0.12 0 0 0 0  0 0 0 0 1',
      driver: 'uh... why is my dashboard laughing?', first: ['Relax. I only borrowed the whole city.', 'Your firewall was adorable.', 'Nice city. It would be a shame if someone themed it.'], street: ['My toaster just called me a loser.', 'Do not pay the ransom, it only takes ramen.', 'Have we tried turning the CITY off and on?'], last: ['I will be back. I saved your password.', 'Same time tomorrow? :)'] },
    good: { screen: '#001208', edge: '#22f57a', text: '#5dff9e', big: '#7dffb4', glow: 'rgba(30,255,120,A)', dark: '0,4,2', sep: '   :)   ', face: () => kindFace(), lines: KINDNESS, matrix: '0.08 0 0 0 0  1.1 0 0 0 0.04  0.4 0 0 0 0  0 0 0 0 1',
      driver: 'my dashboard just wished me a nice day?', first: ['Hi! Just fixing your city. Stay seated.', 'The evil one left the door open. I locked it.', 'No ransom. I just like things tidy.'], street: ['My toaster apologised to me!', 'Free noodle code? Is this legal?', 'My implant updated and nothing broke.'], last: ['All done. Change that password though :)', 'Be kind to your icons. Bye!'] }
  };
  // the big board: the largest free stretch of building facade (or, failing that, a billboard on a rooftop)
  function boardSpot() {
    const sy = streetY(), clear = (x, y, w, h) => !E.icons.some((ic) => ic.grow > 0.05 && x < ic.cx + 50 && x + w > ic.cx - 50 && y < ic.cy + 74 && y + h > ic.cy - 42);
    const sizes = [400, 340, 290, 240, 190, 150].map((v) => v * U.clamp(E.h / 1392, 0.7, 1.4));
    // first any size that fits flat on a facade, only then a frame on a rooftop
    for (const bw of sizes.slice(0, 5)) {
      const bh = bw * 0.8; let best = null;
      for (const tw of towers) for (let x = tw.x0 + 8; x <= tw.x1 - bw - 8; x += 20) for (let y = tw.top + 14; y <= sy - bh - 60; y += 20) {
        if (x < 8 || x + bw > E.w - 8 || !clear(x, y, bw, bh) || ![[0.04, 0.04], [0.96, 0.04], [0.04, 0.96], [0.96, 0.96], [0.5, 0.5]].every(([u, v]) => inside(tw, x + u * bw, y + v * bh))) continue;
        const score = -Math.abs(y + bh / 2 - E.h * 0.45) - Math.abs(x + bw / 2 - E.w / 2) * 0.4;
        if (!best || score > best.score) best = { x, y, w: bw, h: bh, score, roof: 0 };
      }
      if (best) return best;
    }
    for (const bw of sizes) {
      const bh = bw * 0.8;
      for (const tw of towers) { const x = (tw.x0 + tw.x1 - bw) / 2, y = tw.top - bh - 40; if (x > 8 && x + bw < E.w - 8 && y > 20 && clear(x, y, bw, bh)) return { x, y, w: bw, h: bh, roof: tw.top }; }
      for (const u of [0.5, 0.25, 0.75, 0.1, 0.9]) { const x = E.w * u - bw / 2, y = E.h * 0.28; if (x > 8 && x + bw < E.w - 8 && clear(x, y, bw, sy - y)) return { x, y, w: bw, h: bh, roof: sy }; }
    }
    return null;
  }
  // Only what is LIT turns red (windows, neon, signs, lamps): an SVG filter picks every pixel whose brightest
  // channel is high and repaints it red at the same brightness; dark walls, sky and smog keep the city's own colours.
  function tintFilter(side) {
    const id = 'neon-hack-' + side;
    if (!document.getElementById(id)) {
      const only = (c) => [0, 1, 2].map(() => c).join(' ') + ' 0 0 0 1 0';
      const box = document.createElement('div'); box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
        + '<feColorMatrix in="SourceGraphic" values="' + only('1 0 0 0 0') + '" result="r"/><feColorMatrix in="SourceGraphic" values="' + only('0 1 0 0 0') + '" result="g"/><feColorMatrix in="SourceGraphic" values="' + only('0 0 1 0 0') + '" result="b"/>'
        + '<feBlend in="r" in2="g" mode="lighten" result="rg"/><feBlend in="rg" in2="b" mode="lighten" result="max"/>'
        + '<feColorMatrix in="max" values="' + SIDES[side].matrix + '" result="red"/>'
        + '<feColorMatrix in="max" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4.5 0 0 0 -1.5" result="bright"/>'
        + '<feColorMatrix in="SourceGraphic" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -6 6 0 0 -0.25" result="greenish"/><feMerge result="lit"><feMergeNode in="bright"/><feMergeNode in="greenish"/></feMerge>'
        + '<feComposite in="red" in2="lit" operator="in" result="redlit"/><feComposite in="redlit" in2="SourceGraphic" operator="in" result="faded"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="faded"/></feMerge></filter></svg>';
      document.body.appendChild(box);
    }
    return 'url(#' + id + ')';
  }
  // The tinted city is made ONCE when the hack starts (and again only if the icons move): copies of the backdrop,
  // the tower layer and the signs, which the normal draw then uses instead. Nothing is filtered per frame.
  const redCopy = (src) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.filter = tintFilter(hack.good ? 'good' : 'evil'); x.drawImage(src, 0, 0); return c; };
  function freeRed() { const r = fx.red; if (!r) return; for (const c of r.all) c.width = c.height = 0; for (const v of vsigns) v.red = null; for (const sg of hsigns) sg.red = null; fx.red = null; }
  function makeRed() {
    freeRed(); if (!bg || !terrain.canvas) return;
    const all = [], copy = (src) => { const c = redCopy(src); all.push(c); return c; };
    fx.red = { ver: terrain.version, all, bg: copy(bg), town: copy(terrain.canvas), fore: fore.map((b) => copy(b.cv)) };
    // the shop street keeps its own colours: paint the original shops back over the tinted layer
    if (shopStrip) { const k = fx.red.town.width / E.w, x = fx.red.town.getContext('2d'); x.filter = 'none'; x.drawImage(shopStrip, 0, (streetY() - NeonArt.SHOP_H - 2) * k, E.w * k, (NeonArt.SHOP_H + 4) * k); }
    for (const v of vsigns) v.red = copy(v.spr);
    for (const sg of hsigns) sg.red = copy((sg.spr || (sg.spr = signSprite(sg))).cv);
  }
  const isRed = () => !!(hack && fx.red && hack.t >= HK.black - 0.2 && hack.t < HK.off);
  function updHack(dt) {
    hackT -= dt;
    if (loopHack && !hack) { hackT = Math.min(hackT, 2); nextGood = /event=goodhack/.test(location.search); }
    if (!hack && hackT < 0) { hackT = U.rand(160, 240); const good = nextGood, mix = SIDES[good ? 'good' : 'evil'].lines.slice().sort(() => Math.random() - 0.5); nextGood = !good; hack = { good, t: 0, board: boardSpot(), seed: Math.random() * 99, taunts: mix.slice(0, 3) }; }
    const k = hack; if (!k) return; const was = k.t, S = SIDES[k.good ? 'good' : 'evil']; k.t += dt;
    const crossed = (at) => was < at && k.t >= at;
    if (k.t < HK.warn) surge = Math.max(surge, 0.2 + k.t / HK.warn * 0.6);
    if (crossed(0.2) && cars.length) { const c = U.pick(cars); E.say(U.clamp(c.x, 80, E.w - 80), c.y - 16, S.driver, 1.6); }
    const bx = k.board ? k.board.x + k.board.w / 2 : E.w / 2, by = k.board ? k.board.y + 20 : E.h * 0.3;
    if (crossed(HK.black + 0.7)) E.say(bx, by, U.pick(S.first), 3.6);
    if (crossed(HK.black + 5.5) && stall) E.say(stall.x, streetY() - 50, U.pick(S.street), 3);
    if (crossed(HK.black + 9)) E.say(bx, by, U.pick(S.last), 2.6);
    if (crossed(HK.off)) surge = 1.1;
    if (k.t > 0.4 && k.t < HK.off && (!fx.red || fx.red.ver !== terrain.version)) makeRed();
    if (k.t > HK.end) { freeRed(); hack = null; surge = Math.max(surge, 0.4); }
  }
  function drawHack(g, t) {
    const k = hack; if (!k) return; const W = E.w, H = E.h, h = k.t, S = SIDES[k.good ? 'good' : 'evil'], face = S.face();
    if (h >= HK.black - 0.2 && h < HK.off) {
      const pop = (i) => U.outBack(U.clamp((h - HK.black - (i % 7) * 0.12) / 0.35, 0, 1)); // screens fall one after another
      const put = (x, y, size, i) => { const s = size * pop(i) * (1 + 0.04 * Math.sin(t * 5 + i)); if (s < 2) return; const jit = Math.sin(t * 1.7 + i * 5 + k.seed) > 0.96 ? Math.sin(t * 60) * 5 : 0; g.drawImage(face, x - s / 2 + jit, y - s / 2, s, s); };
      const screen = (x, y, w, hh) => { g.fillStyle = S.screen; g.fillRect(x, y, w, hh); g.strokeStyle = S.edge; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, hh - 2); };
      billboards.forEach((b, i) => { screen(b.x, b.y, b.w, b.h); put(b.x + b.w / 2, b.y + b.h / 2, b.h * 1.14, i); });
      const msg = { text: k.msg || (k.msg = k.taunts.map((l) => l.join(' ')).join(S.sep) + S.sep), c: S.text }, st = tickerStrip(msg), sk = st.cv.width / st.w;
      for (const tw of towers) for (const tk of tw.tickers || []) { screen(tk.x, tk.y, tk.w, 16); for (let done = 2, sx = (t * 60) % st.w; done < tk.w - 2; sx = 0) { const n = Math.min(st.w - sx, tk.w - 2 - done); if (n < 0.5) break; g.drawImage(st.cv, sx * sk, 0, n * sk, st.cv.height, tk.x + done, tk.y, n, 16); done += n; } }
      const B = k.board;
      if (B) {
        const cx = B.x + B.w / 2, ih = B.h * 0.66;
        if (B.roof) { g.strokeStyle = '#2b2642'; g.lineWidth = 5; g.beginPath(); for (const u of [0.18, 0.82]) { g.moveTo(B.x + B.w * u, B.y + B.h); g.lineTo(B.x + B.w * u, B.roof); } g.moveTo(B.x + B.w * 0.18, B.roof); g.lineTo(B.x + B.w * 0.82, B.y + B.h); g.stroke(); }
        g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, cx, B.y + B.h / 2, B.w * 0.85, S.glow, 0.3); g.restore();
        g.fillStyle = '#1d1736'; g.fillRect(B.x - 8, B.y - 8, B.w + 16, B.h + 16); screen(B.x, B.y, B.w, B.h); // bolted frame + screen
        g.fillStyle = '#6a6488'; for (const [x, y] of [[B.x - 4, B.y - 4], [B.x + B.w + 4, B.y - 4], [B.x - 4, B.y + B.h + 4], [B.x + B.w + 4, B.y + B.h + 4]]) g.fillRect(x - 2, y - 2, 4, 4);
        g.save(); g.beginPath(); g.rect(B.x + 3, B.y + 3, B.w - 6, B.h - 6); g.clip();
        put(cx, B.y + ih / 2 + 4, ih * 1.2, 0);
        { const each = (HK.off - HK.black - 0.4) / k.taunts.length, run = Math.max(0, h - HK.black - 0.4), lines = k.taunts[Math.min(k.taunts.length - 1, Math.floor(run / each))];
          let chars = Math.floor((run % each) * 26); // typed out letter by letter
          const font = (px) => { g.font = '900 ' + px + 'px Consolas, "Courier New", monospace'; };
          let px = Math.round(B.w * 0.105); font(px); while (px > 10 && Math.max(...lines.map((l) => g.measureText(l).width)) > B.w - 22) font(--px);
          g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = S.big;
          lines.forEach((l, q) => { const part = l.slice(0, Math.max(0, chars)), x = cx - g.measureText(l).width / 2, y = B.y + B.h * 0.76 + q * B.h * 0.145; if (part) g.fillText(part, x, y); if (chars >= 0 && chars < l.length && Math.floor(t * 6) % 2) g.fillRect(x + g.measureText(part).width + 2, y - px / 2, px * 0.5, px); chars -= l.length; });
        }
        if (Math.sin(t * 2.3 + k.seed) > 0.85) { const v = (t * 3.7) % 1; g.fillStyle = S.edge; g.globalAlpha = 0.22; g.fillRect(B.x + Math.sin(t * 21) * 14, B.y + v * B.h * 0.93, B.w, B.h * 0.07); g.globalAlpha = 1; } // a picture tear
        g.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = B.y; yy < B.y + B.h; yy += 4) g.fillRect(B.x, yy, B.w, 1.4); // scan lines
        g.restore();
      }
    }
    // the two blackouts: into the hack, and into the reboot
    const dark = Math.max(h < HK.black ? U.clamp((h - HK.warn) / 0.35, 0, 1) * U.clamp((HK.black - h) / 0.4, 0, 1) : 0, U.clamp((h - HK.off + 0.5) / 0.4, 0, 1) * U.clamp((HK.end - h) / 1.1, 0, 1));
    if (dark > 0) { g.fillStyle = 'rgba(' + S.dark + ',' + (dark * 0.96).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, sy = streetY(), ty = trackY();
    const rs = E.canvas.width / W; if (sprKey !== rs) makeSprites(rs);
    const red = isRed(), glowOf = (c) => (red ? SIDES[hack.good ? 'good' : 'evil'].glow : `rgba(${RGB[c]},A)`);
    g.drawImage(red ? fx.red.bg : bg, 0, 0, W, H);
    // searchlights + distant air traffic + hologram koi
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (red ? 0 : 3); i++) { const bx = W * (0.15 + i * 0.35), a = Math.sin(t * 0.22 + i * 2) * 0.6, L = H * 1.2, hw = L * 0.04; g.save(); g.translate(bx, sy); g.rotate(a); g.drawImage(fx.beam, -hw, -L, hw * 2, L); g.restore(); }
    for (const s of streams) g.drawImage(s.dir > 0 ? fx.lightW : fx.lightR, s.x - 3, s.y - 2, 8, 6);
    g.restore();
    holoKoi(g, t);
    // maglev train
    if (train && train.x > -330 && train.x < W + 330) { const x = train.x, y = ty - 16; g.save(); g.translate(x, y); g.scale(train.dir, 1); g.drawImage(fx.train, -310, -6, 640, 28); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x + train.dir * 320, y + 8, 40, 'rgba(0,229,255,A)', 0.7); U.glow(g, x - train.dir * 310, y + 8, 26, 'rgba(255,43,214,A)', 0.7); g.restore(); }
    // far cars, blimp
    for (const c of cars) if (!c.front) drawCar(g, c, t);
    if (blimp.wait <= 0 && blimp.x > -200 && blimp.x < W + 200) { const bx = blimp.x, by = blimp.y + Math.sin(t * 0.5) * 6; g.save(); g.fillStyle = '#1d1736'; U.ellipse(g, bx, by, 160, 44); g.fill(); g.fillStyle = '#2a2250'; U.ellipse(g, bx, by - 12, 150, 26); g.fill(); g.beginPath(); g.moveTo(bx - 150, by); g.lineTo(bx - 190, by - 32); g.lineTo(bx - 180, by); g.lineTo(bx - 190, by + 32); g.fill(); g.fillStyle = '#ff2b4a'; U.circle(g, bx + 158, by, 2.5); g.fill();
      const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.2) : 1; g.globalAlpha = fl; g.fillStyle = '#05030c'; g.fillRect(bx - 115, by - 17, 230, 34); if (blimp.sprText !== blimp.text) { blimp.sprText = blimp.text; const hue = (Math.random() * 360) | 0, rs2 = Math.max(1, E.canvas.width / E.w); g.font = '800 15px "Segoe UI", sans-serif'; const tw0 = Math.ceil(g.measureText(blimp.text).width); blimp.k = rs2; blimp.tw = tw0; blimp.spr = U.cache(Math.ceil((tw0 + 460) * rs2), Math.ceil(34 * rs2), (c) => { c.scale(rs2, rs2); c.font = '800 15px "Segoe UI", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = `hsl(${hue},100%,65%)`; c.fillText(blimp.text, 230, 18); }, true); }
      g.save(); { const off = ((t * 50) % (blimp.tw + 230)); g.drawImage(blimp.spr, off * blimp.k, 0, 226 * blimp.k, 34 * blimp.k, bx - 113, by - 17, 226, 34); } g.fillStyle = 'rgba(0,0,0,.3)'; for (let yy = by - 17; yy < by + 17; yy += 3) g.fillRect(bx - 115, yy, 230, 1); g.restore();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * fl; g.fillStyle = `hsl(${(t * 40) % 360},100%,60%)`; g.beginPath(); g.moveTo(bx - 60, by + 40); g.lineTo(bx - 140, sy); g.lineTo(bx + 140, sy); g.lineTo(bx + 60, by + 40); g.fill(); g.restore(); }
    if (terrain.canvas) g.drawImage(red ? fx.red.town : terrain.canvas, 0, 0, W, H);
    // dynamic neon on the towers
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const tw of towers) { if (tw.halo) { const [hx, hy, hr] = tw.halo; g.strokeStyle = tw.col2; g.globalAlpha = 0.5 + Math.sin(t * 3 + tw.seed) * 0.3; g.lineWidth = 3; g.beginPath(); g.ellipse(hx, hy, hr, 8, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      if (tw.ant && Math.sin(t * 2.5 + tw.seed) > 0.4) { U.glow(g, tw.ant[0], tw.ant[1], 18, 'rgba(255,40,60,A)', 0.9); g.fillStyle = '#ff3b4f'; U.circle(g, tw.ant[0], tw.ant[1], 2.4); g.fill(); }
      for (const sh of tw.shafts || []) { const u = 0.5 + 0.5 * Math.sin(t * sh.sp + sh.ph), y = U.lerp(sh.y0, sh.y1 - 14, u); U.glow(g, sh.x + 6, y + 7, 22, 'rgba(255,220,160,A)', 0.45); g.fillStyle = 'rgba(255,236,200,.95)'; g.fillRect(sh.x + 1.5, y, 9, 14); }
      for (const f of tw.flick || []) { if (f.band) { const yy = f.y + ((t * 30 + f.ph * 10) % f.h); g.fillStyle = f.band; g.globalAlpha = 0.6; g.fillRect(f.x, yy, f.w, 2); g.globalAlpha = 1; continue; } const v = 0.35 + 0.35 * Math.sin(t * 9 + f.ph) * Math.sin(t * 2.3 + f.ph * 2); if (v > 0.05) { g.fillStyle = `rgba(110,170,255,${v})`; g.fillRect(f.x, f.y, f.w, f.h); } }
      if (tw.beacons && tw.beacons.length) { const on = (Math.floor(t * 4) + tw.seed) % tw.beacons.length; for (let i = 0; i < tw.beacons.length; i++) { const [bx, by] = tw.beacons[i]; g.fillStyle = i === on ? '#fff6c8' : 'rgba(255,200,80,.5)'; g.fillRect(bx - 1.2, by - 1.2, 2.4, 2.4); if (i === on) U.glow(g, bx, by, 10, 'rgba(255,220,120,A)', 0.7); } }
    }
    g.restore();
    g.font = '700 11px Consolas, "Courier New", monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
    for (const tw of towers) for (const tk of tw.tickers || []) { if (!tk.tw) tk.tw = g.measureText(tk.text).width; const fl = surge > 0 && Math.random() < 0.5 ? 0.2 : 1;
      // the scrolling text is rasterised ONCE into a strip and scrolled by drawing a moving sub-rectangle of it: no clip
      // region and no text layout per frame (both were costing whole frames on the GPU)
      if (!tk.spr) { const n = Math.ceil(tk.w / tk.tw) + 2, rs2 = Math.max(1, E.canvas.width / E.w); tk.k = rs2; tk.spr = U.cache(Math.ceil(tk.tw * n * rs2), Math.ceil(16 * rs2), (c) => { c.scale(rs2, rs2); c.font = '700 11px Consolas, "Courier New", monospace'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = tk.c; for (let i = 0; i < n; i++) c.fillText(tk.text, i * tk.tw, 8.5); }, true); }
      g.save(); g.globalAlpha = fl; const off = (t * 40) % tk.tw; g.drawImage(tk.spr, off * tk.k, 0, tk.w * tk.k, 16 * tk.k, tk.x, tk.y, tk.w, 16); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * fl; U.glow(g, tk.x + tk.w / 2, tk.y + 8, tk.w * 0.55, `rgba(${RGB[tk.c]},A)`, 0.5); g.restore(); }
    g.globalAlpha = 1;
    for (const b of billboards) drawBillboard(g, b, t);
    for (const v of vsigns) { const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.15) : (Math.sin(t * 9 + v.seed) > 0.97 ? 0.75 : 1); g.save(); g.globalAlpha = fl; g.drawImage((red && v.red) || v.spr, v.x, v.y); g.globalCompositeOperation = 'lighter'; U.glow(g, v.x + 17, v.y + v.spr.height / 2, v.spr.height * 0.6, glowOf(v.c), 0.18); g.restore(); }
    for (const s of hsigns) {
      const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.1) : (Math.sin(t * 13 + s.seed) > 0.985 ? 0.75 : 1), sp = s.spr || (s.spr = signSprite(s));
      g.save(); g.globalAlpha = fl; g.globalCompositeOperation = 'lighter'; U.glow(g, s.x, s.y, sp.w * 0.75, glowOf(s.c), 0.32); g.restore();
      g.globalAlpha = fl; g.drawImage((red && s.red) || sp.cv, Math.round(s.x - (sp.w + 12) / 2), Math.round(s.y - 22), sp.w + 12, 44); g.globalAlpha = 1;
    }
    // paper lanterns on the wires
    for (const w of wires) for (let i = 2; i < w.length - 1; i += 3) { const [x, y] = w[i], sw = Math.sin(t * 1.5 + i + x) * 2; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x + sw, y + 10, 16, 'rgba(255,80,60,A)', 0.5); g.restore(); g.drawImage(fx.lantern, x + sw - 7, y, 14, 20); }
    // near cars + police
    for (const c of cars) if (c.front) drawCar(g, c, t);
    if (police) { const p = police, k = 0.5 + 0.5 * Math.sin(t * 5), tail = p.x - p.dir * 46; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(tail, p.y); g.scale(p.dir, 1); g.drawImage(trailSpr, -130, -7, 130, 5); g.drawImage(fx.blueTrail, -130, 1, 130, 5); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, p.x - 8, p.y - 18, 40, 'rgba(255,40,60,A)', 0.25 + 0.6 * k); U.glow(g, p.x + 10, p.y - 18, 40, 'rgba(40,120,255,A)', 0.85 - 0.6 * k); g.restore(); drawCar(g, { type: POLICE, x: p.x, y: p.y, dir: p.dir, z: 0.9, bob: 0, noTrail: true }, t); }
    // street: stall, vents, pedestrians
    if (stall) { const x = stall.x; g.save(); g.translate(x, sy); g.scale(1.45, 1.45); g.translate(-x, -sy); g.fillStyle = '#1a1020'; g.fillRect(x - 40, sy - 34, 80, 34); g.fillStyle = '#c0283a'; g.beginPath(); g.moveTo(x - 48, sy - 34); g.lineTo(x + 48, sy - 34); g.lineTo(x + 42, sy - 48); g.lineTo(x - 42, sy - 48); g.fill(); g.fillStyle = '#f5e6c8'; for (let i = 0; i < 4; i++) g.fillRect(x - 36 + i * 20, sy - 30, 14, 12); g.fillStyle = '#c0283a'; g.font = `900 9px ${JP}`; g.textAlign = 'center'; for (let i = 0; i < 4; i++) g.fillText('ラーメン'[i], x - 29 + i * 20, sy - 23); g.save(); g.globalCompositeOperation = 'lighter'; for (const lx of [x - 44, x + 44]) { U.glow(g, lx, sy - 40, 20, 'rgba(255,90,60,A)', 0.7); } U.glow(g, x, sy - 20, 60, 'rgba(255,200,120,A)', 0.25); g.restore(); for (const lx of [x - 44, x + 44]) { g.fillStyle = '#ff5a3c'; U.ellipse(g, lx, sy - 40, 5, 7); g.fill(); } g.restore(); }
    for (const p of steam) { const r = (p.s + p.t * 8) * 1.15; g.globalAlpha = 0.34 * (1 - p.t / 2.4); g.drawImage(fx.puff, p.x - r, p.y - r, r * 2, r * 2); }
    g.globalAlpha = 1;
    drawCrowd(g);
    for (let i = 0; i < fore.length; i++) { const b = fore[i]; g.drawImage((red && fx.red.fore[i]) || b.cv, b.x, b.y, b.w, b.h); }
    drawSky(g, t);
    // police drone with searchlight
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; g.globalCompositeOperation = 'lighter'; g.save(); g.translate(drone.x, drone.y + 6); g.scale(1, -1); g.drawImage(fx.drone, -75, -234, 150, 234); g.restore();
      const blink = Math.sin(t * 10) > 0; U.glow(g, drone.x - 16, drone.y, 12, blink ? 'rgba(255,40,60,A)' : 'rgba(40,120,255,A)', 0.9); g.globalCompositeOperation = 'source-over';
      g.translate(drone.x, drone.y); g.fillStyle = '#2b2f45'; g.beginPath(); g.roundRect(-12, -5, 24, 10, 4); g.fill(); g.strokeStyle = '#555c80'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -8); g.lineTo(20, -8); g.stroke(); g.fillStyle = 'rgba(200,210,240,.5)'; for (const x of [-20, 20]) { U.ellipse(g, x, -9, 10, 2); g.fill(); } g.restore(); }
    drawHack(g, t);
    // glitch surge: the buildings tear into offset slices (copied from the cached tower layer, never from the live
    // screen: reading the canvas back nine times a frame stalls the GPU)
    if (surge > 0 && terrain.canvas) {
      const cv = red ? fx.red.town : terrain.canvas, k = cv.width / W;
      for (let i = 0; i < 9; i++) { const h = U.rand(4, 40), y = Math.random() * (H - h); g.drawImage(cv, 0, y * k, cv.width, h * k, U.rand(-40, 40) * surge, y, W, h); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.15 * surge; g.fillStyle = Math.random() < 0.5 ? '#ff00aa' : '#00e5ff'; g.fillRect(0, Math.random() * H, W, U.rand(10, 80)); g.restore();
    }
  }
  let sky = [];
  function click(x, y) {
    if (U.onIcon(E.icons, x, y, 6)) return; // selecting an icon stays quiet
    for (let i = 0; i < 5; i++) sky.push({ x: x + U.rand(-26, 26), y: y + U.rand(-10, 16), v: U.rand(26, 46), s: U.rand(0.8, 1.25), ph: Math.random() * TAU, t: -i * 0.16, life: U.rand(4.5, 6.5) });
    if (sky.length > 30) sky.splice(0, sky.length - 30);
  }
  function drawSky(g, t) {
    for (const l of sky) {
      if (l.t < 0) continue;
      const x = l.x + Math.sin(t * 1.3 + l.ph) * 9, y = l.y - l.v * l.t, a = Math.min(1, l.t * 3, (l.life - l.t) / 1.5);
      if (a <= 0 || U.onIcon(E.icons, x, y, 8)) continue;
      g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, 26 * l.s, 'rgba(255,150,80,A)', 0.55); g.globalCompositeOperation = 'source-over'; g.drawImage(fx.lantern, x - 7 * l.s, y - 10 * l.s, 14 * l.s, 20 * l.s); g.restore();
    }
  }
  return { dbg: () => ({ hack, billboards, towers, vsigns, hsigns, wires, summon(k) { if (k === 'hack' || k === 'goodhack') { nextGood = k === 'goodhack'; hackT = 0; } } }), update, draw, click, resize() { makeFx(); makeBg(); terrain.tick(); if (hack) hack.board = boardSpot(); } };
};

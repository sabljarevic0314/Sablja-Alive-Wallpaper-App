'use strict';
// NEON CITY - a rain-soaked cyberpunk megacity at night, side view. Every icon group is the upper floors of its own
// skyscraper (stepped, slanted, crowned or cantilevered): the icons sit on dark smart-glass framed by window strips,
// neon edge trims, vertical katakana signs, a holo-billboard and a rooftop sign. Wires strung with paper lanterns
// hang between the towers. Behind: smog lit magenta from below, colossal arcology towers lost in the clouds, two
// layers of dense skyline, an elevated maglev line, streams of distant air traffic and a giant hologram koi
// swimming through the sky. Up close: flying cars with light trails, a police spinner, an ad blimp, rain, a wet
// street reflecting the neon, umbrella-carrying pedestrians, steam vents and a ramen stall.
// Cursor = police drone with a searchlight, click = a glitch surge (the whole city stutters).
// Big event: a citywide hack - blackout, then the city lights turn red and grinning evil smileys take over the boards.
Modes.neon = function (E) {
  const TAU = U.TAU;
  const NEON = ['#ff2bd6', '#00e5ff', '#ffe600', '#7cff4f', '#ff5a3c', '#b56bff', '#ff3d7f', '#38ffd1'];
  const RGB = { '#ff2bd6': '255,43,214', '#00e5ff': '0,229,255', '#ffe600': '255,230,0', '#7cff4f': '124,255,79', '#ff5a3c': '255,90,60', '#b56bff': '181,107,255', '#ff3d7f': '255,61,127', '#38ffd1': '56,255,209' };
  const VSIGNS = ['ラーメン', 'ネオン', '電脳街', '酒場', 'ホテル', '寿司', 'カラオケ', '夜市', '未来', 'サイバー', '薬局', '24時間'];
  const HSIGNS = ['NOODLES', 'BUY RAM', '404 CAFE', 'CTRL+Z', 'HOTEL ∞', 'SABLJA', 'PING 1ms', 'DEFRAG', 'SUSHI', 'NO SIGNAL', 'OPEN 25/7', 'CYBER BAR', 'PACHINKO', 'DATA BANK'];
  const ADS = ['BUY MORE RAM', 'YOUR ICONS DESERVE BETTER', 'NOW WITH 20% MORE RAIN', 'CLEAN YOUR DESKTOP', 'SABLJA CORP: WE OWN THE SKY', 'FREE COOKIES (TRACKING)', 'UPGRADE YOUR EYES TODAY'];
  const JP = '"Yu Gothic UI", "Yu Gothic", Meiryo, "MS Gothic", sans-serif';
  let bg = null, bgKey = '', towers = [], wires = [], billboards = [], vsigns = [], hsigns = [], cars = [], streams = [], rain = [], splash = [], peds = [], vents = [], steam = [], stall = null;
  let blimp = null, train = null, trainT = 8, police = null, policeT = 20, surge = 0, quipCool = 6, drone = { x: 0, y: 0 };
  const streetY = () => E.h - (E.safeBottom || 0) - 34;
  const trackY = () => E.h * 0.6;

  // ------------------------------------------------------------ static backdrop
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(7), sy = streetY(), ty = trackY();
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04061a'); gr.addColorStop(0.3, '#0b1446'); gr.addColorStop(0.55, '#22176a'); gr.addColorStop(0.76, '#521a82'); gr.addColorStop(0.9, '#9a2a8e'); gr.addColorStop(1, '#3a0c40'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // smog lit from below (pink and cyan)
      for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (0.12 + r() * 0.6), rx = 160 + r() * 420, ry = 20 + r() * 60; const c = r() < 0.6 ? '255,60,170' : '60,200,255'; const sg = g.createRadialGradient(x, y, 0, x, y, rx); sg.addColorStop(0, `rgba(${c},${0.06 + r() * 0.08})`); sg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = sg; g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); U.circle(g, x, y, rx); g.fill(); g.restore(); }
      // neon edge helper: a soft glow pass + a bright tube
      const tube = (pts, col, w = 1.6) => { g.save(); g.lineJoin = 'round'; g.strokeStyle = col; g.globalAlpha = 0.16; g.lineWidth = w * 6; U.poly(g, pts, false); g.stroke(); g.globalAlpha = 0.35; g.lineWidth = w * 2.6; g.stroke(); g.globalAlpha = 0.95; g.lineWidth = w; g.stroke(); g.restore(); };
      // colossal spires lost in the smog: stacked light bands, glowing edges, holo rings
      for (let i = 0; i < 5; i++) { const x = W * (0.08 + i * 0.21) + (r() - 0.5) * W * 0.08, w = 34 + r() * 60, top = H * (0.03 + r() * 0.14), col = U.pick(['#00e5ff', '#ff2bd6', '#38ffd1', '#b56bff']);
        g.fillStyle = 'rgba(14,16,52,.9)'; g.beginPath(); g.moveTo(x - w / 2, H); g.lineTo(x - w / 2, top + 40); g.lineTo(x - w * 0.18, top); g.lineTo(x + w * 0.18, top); g.lineTo(x + w / 2, top + 40); g.lineTo(x + w / 2, H); g.fill();
        g.fillStyle = 'rgba(255,50,70,.85)'; g.fillRect(x - 1, top - 40, 2, 40);
        const b0 = top + 40 + r() * H * 0.1, b1 = b0 + H * (0.15 + r() * 0.25); g.globalAlpha = 0.55; for (let y = b0; y < b1; y += 6) { g.fillStyle = (Math.floor(y / 6) % 5 === 0) ? '#ff2bd6' : col; g.fillRect(x - w / 2 + 3, y, w - 6, 1.6); } g.globalAlpha = 1;
        for (let y = b1 + 20; y < H; y += 9) for (let k = 0; k < 6; k++) if (r() < 0.28) { g.fillStyle = `rgba(${r() < 0.5 ? '255,160,230' : '140,230,255'},${0.15 + r() * 0.35})`; g.fillRect(x - w / 2 + 4 + k * (w - 8) / 6, y, (w - 8) / 6 - 2, 2.5); }
        tube([[x - w / 2, H], [x - w / 2, top + 40], [x - w * 0.18, top], [x + w * 0.18, top], [x + w / 2, top + 40], [x + w / 2, H]], col, 1.3);
        if (i % 2 === 0) for (let k = 0; k < 2; k++) { const ry = b1 + 30 + k * 26; g.save(); g.strokeStyle = '#ff2bd6'; g.globalAlpha = 0.18; g.lineWidth = 8; g.beginPath(); g.ellipse(x, ry, w * 1.1, 8, 0, 0, TAU); g.stroke(); g.globalAlpha = 0.85; g.lineWidth = 1.6; g.stroke(); g.restore(); } }
      // two dense skyline layers
      const layer = (col, base, hMin, hMax, wMin, wMax, lit, dens) => {
        let x = -20; while (x < W) {
          const w = wMin + r() * (wMax - wMin), h = H * (hMin + r() * (hMax - hMin)), top = H * base - h; g.fillStyle = col; g.fillRect(x, top, w, H - top);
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
      // street (wet asphalt)
      const st = g.createLinearGradient(0, sy, 0, H); st.addColorStop(0, '#0d0a18'); st.addColorStop(1, '#05040a'); g.fillStyle = st; g.fillRect(0, sy, W, H - sy);
      g.fillStyle = '#1a1530'; g.fillRect(0, sy, W, 4); g.fillStyle = 'rgba(255,230,0,.35)'; for (let x = 0; x < W; x += 60) g.fillRect(x, sy + 18, 30, 2);
    });
    // street life
    peds = Array.from({ length: Math.round(W / 110) }, () => mkPed(true));
    vents = Array.from({ length: Math.max(2, Math.round(W / 500)) }, () => ({ x: Math.random() * W, t: Math.random() * 3 }));
    stall = { x: W * (0.2 + Math.random() * 0.6) };
    cars = Array.from({ length: 9 }, () => mkCar(true));
    streams = []; for (let lane = 0; lane < 4; lane++) { const y = H * (0.18 + lane * 0.1), dir = lane % 2 ? -1 : 1; for (let i = 0; i < 16; i++) streams.push({ x: Math.random() * W, y: y + (Math.random() - 0.5) * 8, dir, sp: U.rand(60, 110) * (1 - lane * 0.12), c: dir > 0 ? '255,240,210' : '255,60,80' }); }
    rain = Array.from({ length: Math.round(W * H / 4500) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(800, 1150), l: U.rand(10, 26), z: Math.random() }));
    blimp = { x: -400, y: H * 0.16, wait: 4, text: U.pick(ADS) };
  }
  function mkPed(any) { const W = E.w, dir = Math.random() < 0.5 ? 1 : -1; return { x: any ? Math.random() * W : (dir > 0 ? -20 : W + 20), dir, sp: U.rand(22, 40), ph: Math.random() * TAU, c: U.pick(NEON), umb: Math.random() < 0.75, h: U.rand(0.9, 1.15) }; }
  function mkCar(any) { const W = E.w, H = E.h, dir = Math.random() < 0.5 ? 1 : -1, z = Math.random(); return { x: any ? Math.random() * W : (dir > 0 ? -120 : W + 120), y: H * (0.1 + Math.random() * 0.62), dir, z, sp: (110 + z * 190) * dir, c: U.pick(NEON), trail: [], bob: Math.random() * 6, kind: (Math.random() * 3) | 0 }; }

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
  function sideFace(g, x, y0, y1, d, mat) { g.fillStyle = mat.side; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + d, y0 + d * 0.55); g.lineTo(x + d, y1); g.lineTo(x, y1); g.fill(); g.fillStyle = 'rgba(255,255,255,.04)'; for (let y = y0 + 14; y < y1 - 4; y += 15) g.fillRect(x + 2, y, d - 4, 5); }
  function roofTop(g, x0, x1, y, d, mat) { g.fillStyle = mat.a; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + d, y - d * 0.55); g.lineTo(x1 + d, y - d * 0.55); g.lineTo(x1, y); g.fill(); g.fillStyle = mat.hi; g.fillRect(x0, y - 1, x1 - x0, 1.5); }
  function acUnit(g, x, y, s = 1) { g.fillStyle = '#2c2a44'; g.fillRect(x, y - 9 * s, 14 * s, 9 * s); g.fillStyle = '#3e3b60'; g.fillRect(x, y - 9 * s, 14 * s, 2); g.strokeStyle = '#191730'; g.lineWidth = 1; U.circle(g, x + 7 * s, y - 4 * s, 3 * s); g.stroke(); }
  function tank(g, x, y) { g.fillStyle = '#2a2240'; g.fillRect(x - 1, y - 8, 2, 8); g.fillRect(x + 16, y - 8, 2, 8); g.fillStyle = '#3a2f52'; g.fillRect(x - 3, y - 30, 24, 22); g.beginPath(); g.moveTo(x - 4, y - 30); g.lineTo(x + 9, y - 39); g.lineTo(x + 22, y - 30); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 3; k++) g.fillRect(x - 3, y - 26 + k * 7, 24, 1.2); }
  function dish(g, x, y, a) { g.strokeStyle = '#3a3360'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 10); g.stroke(); g.fillStyle = '#4a4378'; g.beginPath(); g.ellipse(x, y - 14, 10, 4, a, 0, Math.PI); g.fill(); g.strokeStyle = '#6a6298'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + Math.cos(a - 1.3) * 9, y - 14 + Math.sin(a - 1.3) * 9); g.stroke(); }

  function build(g, icons, H) {
    const Hs = streetY(), groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135);
    towers = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)), r = U.rng(c.seed);
      let x0 = c.x0 - 52, x1 = c.x1 + 52; const minW = 176; if (x1 - x0 < minW) { const d = (minW - (x1 - x0)) / 2; x0 -= d; x1 += d; }
      const top = c.y0 - 50;
      return { c, k, x0, x1, w: x1 - x0, top: Hs - (Hs - top) * k, icBot: Hs - (Hs - (c.y1 + 80)) * k, kind: c.seed % 4, col: NEON[c.seed % NEON.length], col2: NEON[(c.seed + 3) % NEON.length], seed: c.seed, r, mat: MATS[(c.seed >>> 3) % MATS.length] };
    }).sort((a, b) => a.top - b.top);
    billboards = []; vsigns = []; hsigns = []; wires = [];
    const others = (t) => E.icons.filter((ic) => !t.c.icons.includes(ic));
    towers.forEach((t, ti) => {
      const { x0, x1, w, top, c, r, kind, mat } = t, mid = (x0 + x1) / 2, D = 18, foreign = others(t);
      t.shafts = []; t.flick = []; t.tickers = []; t.beacons = [];
      const clearRect = (ax, ay, bx, by) => { for (let yy = ay; yy <= by; yy += 16) for (let xx = ax; xx <= bx; xx += 16) if (U.onIcon(foreign, xx, yy, 6)) return false; return true; };
      // --- tiers: the icon section, then setbacks stepping out towards the street
      const tiers = []; let tx0 = x0, tx1 = x1, ty = Math.min(Hs, Math.max(top + 60, t.icBot + 26));
      tiers.push([x0, x1, top, ty]);
      while (ty < Hs - 30) {
        const h = Math.min(Hs - ty, 110 + r() * 190), gl = r() < 0.75 ? 10 + r() * 24 : 0, gr2 = r() < 0.75 ? 10 + r() * 24 : 0;
        const nx0 = clearRect(tx0 - gl - 10, ty, tx0, ty + h) ? tx0 - gl : tx0, nx1 = clearRect(tx1, ty, tx1 + gr2 + D, ty + h) ? tx1 + gr2 : tx1;
        tiers.push([nx0, nx1, ty, ty + h]); tx0 = nx0; tx1 = nx1; ty += h;
      }
      // back-to-front: lower tiers first so their roof terraces show
      for (let i = tiers.length - 1; i >= 0; i--) {
        const [a0, a1, b0, b1] = tiers[i];
        sideFace(g, a1, b0, b1, D, mat);
        box(g, a0, b0, a1 - a0, b1 - b0, mat, true);
        const vg = g.createLinearGradient(0, b0, 0, b1); vg.addColorStop(0, 'rgba(255,255,255,.05)'); vg.addColorStop(1, 'rgba(255,60,170,.06)'); g.fillStyle = vg; g.fillRect(a0, b0, a1 - a0, b1 - b0);
        // neon tubes up the tier corners (the reference look: every building edge glows)
        { const c1 = i % 2 ? t.col2 : t.col; g.save(); g.lineCap = 'butt'; for (const [ex, cc] of [[a0 + 1, c1], [a1 - 1, i % 2 ? t.col : t.col2]]) { g.strokeStyle = cc; g.globalAlpha = 0.14; g.lineWidth = 10; g.beginPath(); g.moveTo(ex, b0); g.lineTo(ex, b1); g.stroke(); g.globalAlpha = 0.9; g.lineWidth = 1.6; g.stroke(); } g.restore(); }
        if (i === 0) {
          // icon section: dark curtain-wall glass with a fine panel grid and vertical fins
          g.fillStyle = 'rgba(6,4,16,.35)'; g.fillRect(a0 + 6, b0 + 6, a1 - a0 - 12, b1 - b0 - 8);
          g.strokeStyle = 'rgba(160,150,255,.07)'; g.lineWidth = 1; g.beginPath(); for (let x = a0 + 12; x < a1 - 6; x += 22) { g.moveTo(x, b0 + 6); g.lineTo(x, b1); } for (let y = b0 + 12; y < b1; y += 18) { g.moveTo(a0 + 6, y); g.lineTo(a1 - 6, y); } g.stroke();
          ribbon(g, a0 + 4, a1 - 4, b0 + 8, b1, r, c.icons, mat, 18);
        } else {
          if (r() < 0.3 && clearRect(a0, b0, a1, b1)) { const bc = r() < 0.5 ? t.col : t.col2; g.globalAlpha = 0.45; for (let y = b0 + 6; y < b1 - 2; y += 5) { g.fillStyle = (Math.floor(y / 5) % 7 === 0) ? '#ffffff' : bc; g.fillRect(a0 + 4, y, a1 - a0 - 8, 1.4); } g.globalAlpha = 1; t.flick.push({ x: a0 + 4, y: b0 + 6, w: a1 - a0 - 8, h: Math.min(40, b1 - b0 - 8), ph: r() * 10, band: bc }); }
          else ribbon(g, a0 + 2, a1 - 2, b0 + 4, b1, r, foreign, mat, 13 + ((t.seed >>> i) % 3) * 2);
          // vertical fins / mullions
          g.fillStyle = mat.line; const fins = Math.max(2, Math.round((a1 - a0) / 46)); for (let f = 1; f < fins; f++) g.fillRect(a0 + (a1 - a0) * f / fins - 1.5, b0, 3, b1 - b0);
          // X-bracing on some tiers
          if (r() < 0.35 && b1 - b0 > 90) { g.strokeStyle = 'rgba(70,62,110,.8)'; g.lineWidth = 3; const n = Math.max(1, Math.round((b1 - b0) / (a1 - a0))); for (let s = 0; s < n; s++) { const ya = b0 + (b1 - b0) * s / n, yb = b0 + (b1 - b0) * (s + 1) / n; g.beginPath(); g.moveTo(a0 + 2, ya); g.lineTo(a1 - 2, yb); g.moveTo(a1 - 2, ya); g.lineTo(a0 + 2, yb); g.stroke(); } g.lineWidth = 1; }
        }
        // ledge / cornice with a light strip at the top of every tier
        g.fillStyle = '#0a0816'; g.fillRect(a0 - 3, b0 - 3, a1 - a0 + 6, 5);
        g.fillStyle = `rgba(${RGB[i % 2 ? t.col2 : t.col]},.75)`; g.fillRect(a0 - 1, b0 + 2, a1 - a0 + 2, 1.5);
        if (i > 0) {
          // roof terrace on the setback: AC units, planters, a railing
          const [p0, p1] = tiers[i - 1];
          roofTop(g, a0, a1, b0, D, mat);
          for (const [s0, s1] of [[a0 + 2, p0 - 4], [p1 + D + 2, a1 + D - 4]]) { if (s1 - s0 < 16) continue; for (let x = s0; x < s1 - 14; x += 18 + r() * 16) { const q = r(); if (q < 0.45) acUnit(g, x, b0 - 2); else if (q < 0.7) { g.fillStyle = '#1e5a3a'; U.circle(g, x + 6, b0 - 6, 5); g.fill(); g.fillStyle = '#2a1e30'; g.fillRect(x + 1, b0 - 4, 10, 4); } } }
        }
      }
      // --- smart-glass panels behind the icons (keeps labels readable)
      for (const ic of c.icons) { g.fillStyle = 'rgba(4,3,12,.72)'; g.beginPath(); g.roundRect(ic.cx - 46, ic.cy - 40, 92, 112, 6); g.fill(); }
      g.strokeStyle = `rgba(${RGB[t.col]},.28)`; g.lineWidth = 1; for (const ic of c.icons) { g.beginPath(); g.roundRect(ic.cx - 46, ic.cy - 40, 92, 112, 6); g.stroke(); }
      // --- corner neon strips on the icon section + the crown
      g.lineCap = 'butt'; for (const [lx, col] of [[x0 + 2, t.col], [x1 - 2, t.col2]]) { g.strokeStyle = col; g.globalAlpha = 0.2; g.lineWidth = 8; g.beginPath(); g.moveTo(lx, top); g.lineTo(lx, tiers[0][3]); g.stroke(); g.globalAlpha = 1; g.lineWidth = 2; g.stroke(); }
      // --- habitat pods cantilevered off the sides
      const pods = 1 + ((r() * 3) | 0);
      for (let p = 0; p < pods; p++) {
        const ti2 = Math.min(tiers.length - 1, 1 + ((r() * Math.max(1, tiers.length - 1)) | 0)), [a0, a1, b0, b1] = tiers[ti2], left = r() < 0.5, pw = 34 + r() * 30, ph = 26 + r() * 18, py = b0 + 20 + r() * Math.max(10, b1 - b0 - ph - 40);
        const px = left ? a0 - pw : a1 + D; if (py + ph > Hs - 40 || !clearRect(px - 6, py - 6, px + pw + 6, py + ph + 14)) continue;
        g.strokeStyle = '#1c1830'; g.lineWidth = 3; g.beginPath(); g.moveTo(left ? px + pw : px, py + ph); g.lineTo(left ? px + pw * 0.3 : px + pw * 0.7, py + ph + 18); g.lineTo(left ? a0 : a1 + D, py + ph + 30); g.stroke();
        box(g, px, py, pw, ph, mat, !left); g.fillStyle = mat.side; g.fillRect(px, py + ph - 4, pw, 4);
        g.fillStyle = `rgba(${U.pick(WIN)},${0.45 + r() * 0.4})`; g.fillRect(px + 4, py + 6, pw - 8, ph * 0.42);
        g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = px + 10; k < px + pw - 6; k += 9) g.fillRect(k, py + 6, 1.5, ph * 0.42);
        g.strokeStyle = t.col2; g.lineWidth = 1.5; g.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
        acUnit(g, left ? px + 3 : px + pw - 17, py + ph + 11, 0.8);
        t.flick.push({ x: px + 4, y: py + 6, w: pw - 8, h: ph * 0.42, ph: r() * 10 });
      }
      // --- glass elevator shaft running down one side
      if (r() < 0.75) {
        const left = r() < 0.5, b0 = tiers.length > 1 ? tiers[1][2] : top + 30, sx = left ? tiers[Math.min(1, tiers.length - 1)][0] - 14 : tiers[Math.min(1, tiers.length - 1)][1] + D + 2;
        if (clearRect(sx - 4, b0, sx + 16, Hs - 10)) { g.fillStyle = 'rgba(90,200,255,.08)'; g.fillRect(sx, b0, 12, Hs - b0); g.strokeStyle = '#2a2650'; g.lineWidth = 2; g.strokeRect(sx, b0, 12, Hs - b0); g.lineWidth = 1; g.beginPath(); for (let y = b0 + 10; y < Hs; y += 20) { g.moveTo(sx, y); g.lineTo(sx + 12, y + 10); } g.stroke(); t.shafts.push({ x: sx, y0: b0 + 4, y1: Hs - 4, ph: r() * 10, sp: 0.12 + r() * 0.1 }); }
      }
      // --- pipes and cables down the side face
      g.strokeStyle = '#1e1a34'; g.lineWidth = 3; for (let k = 0; k < 2; k++) { const px = x1 + 5 + k * 6; g.beginPath(); g.moveTo(px, top + 30 + k * 40); g.lineTo(px, Hs); g.stroke(); } g.fillStyle = '#2a2648'; for (let y = top + 40; y < Hs; y += 46) g.fillRect(x1 + 2, y, 14, 3);
      // --- LED ticker band below the icon section
      { const [a0, a1] = tiers[Math.min(1, tiers.length - 1)], by = tiers[0][3] + 8; if (tiers.length > 1 && by + 18 < Hs - 50 && clearRect(a0, by, a1, by + 16)) { g.fillStyle = '#030208'; g.fillRect(a0 + 4, by, a1 - a0 - 8, 16); g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = a0 + 6; x < a1 - 6; x += 3) g.fillRect(x, by + 1, 1, 14); t.tickers.push({ x: a0 + 6, y: by, w: a1 - a0 - 12, text: U.pick(['  ◆ SABLJA CORP ◆ BUY MORE RAM ◆ 年中無休 ◆ ', '  ▲ NIKKEI +4.2% ▲ BTC ∞ ▲ RAIN 100% ▲ ', '  ◇ NOW HIRING NETRUNNERS ◇ サイバー ◇ ', '  ● LIVE ● NEON DREAMS ● 24/7 ● 電脳 ● ']), c: t.col2 }); } }
      // --- shopfronts at street level
      { const [a0, a1] = tiers[tiers.length - 1]; g.fillStyle = '#05030a'; g.fillRect(a0, Hs - 30, a1 - a0, 30); for (let x = a0 + 6; x < a1 - 30; x += 46 + r() * 20) { const sw = 30 + r() * 14, col = U.pick(NEON); g.fillStyle = `rgba(${U.pick(WIN)},.55)`; g.fillRect(x, Hs - 22, sw, 22); g.fillStyle = col; g.fillRect(x - 2, Hs - 27, sw + 4, 4); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + sw / 2 - 1, Hs - 22, 2, 22); } }
      // --- crown by architecture type + rooftop clutter
      g.fillStyle = '#1a1432';
      if (kind === 0) { g.fillRect(x0 + w * 0.1, top - 26, w * 0.8, 26); g.fillRect(x0 + w * 0.25, top - 50, w * 0.5, 24); g.fillRect(x0 + w * 0.4, top - 70, w * 0.2, 20); g.fillStyle = `rgba(${RGB[t.col]},.8)`; for (const [yy, f] of [[top - 26, 0.1], [top - 50, 0.25], [top - 70, 0.4]]) g.fillRect(x0 + w * f, yy, w * (1 - 2 * f), 1.5); g.fillStyle = '#2a2350'; g.fillRect(mid - 2, top - 130, 4, 60); for (let y = top - 125; y < top - 75; y += 8) g.fillRect(mid - 5, y, 10, 1.5); t.ant = [mid, top - 130]; }
      else if (kind === 1) { const rh = Math.min(90, w * 0.4); g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, top - rh); g.lineTo(x1, top); g.fill(); g.strokeStyle = 'rgba(120,220,255,.18)'; g.lineWidth = 1; g.beginPath(); for (let x = x0 + 14; x < x1; x += 14) { g.moveTo(x, top); g.lineTo(x, top - rh * (x - x0) / w); } g.stroke(); g.strokeStyle = t.col; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, top - rh); g.stroke(); t.ant = [x1 - 6, top - rh - 40]; g.fillStyle = '#2a2350'; g.fillRect(x1 - 8, top - rh - 40, 3, 40); dish(g, x0 + 22, top - 4, 0.4); }
      else if (kind === 2) { g.beginPath(); g.ellipse(mid, top, w * 0.38, 34, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(180,160,255,.15)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(mid, top, w * 0.38 * k / 4, 34, 0, Math.PI, 0); g.stroke(); } g.strokeStyle = t.col2; g.lineWidth = 3; g.beginPath(); g.ellipse(mid, top - 40, w * 0.3, 8, 0, 0, TAU); g.stroke(); g.fillStyle = '#2a2350'; g.fillRect(mid - 2, top - 34, 4, 30); t.ant = [mid, top - 76]; g.fillRect(mid - 1.5, top - 76, 3, 36); t.halo = [mid, top - 40, w * 0.3]; }
      else { const hx = x0 + w * 0.32; g.fillStyle = '#1a1432'; g.fillRect(x0 + 10, top - 10, w - 20, 10); g.fillStyle = '#231d40'; g.beginPath(); g.ellipse(hx, top - 12, 34, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#e8e6ff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(hx, top - 12, 26, 5, 0, 0, TAU); g.stroke(); g.fillStyle = '#e8e6ff'; g.font = '900 8px "Segoe UI"'; g.textAlign = 'center'; g.fillText('H', hx, top - 9); for (let a = 0; a < TAU; a += TAU / 8) t.beacons.push([hx + Math.cos(a) * 34, top - 12 + Math.sin(a) * 7]); tank(g, x0 + w * 0.66, top - 10); dish(g, x1 - 20, top - 10, -0.5); t.ant = [x0 + w * 0.85, top - 70]; g.fillStyle = '#2a2350'; g.fillRect(x0 + w * 0.85 - 1.5, top - 70, 3, 60); }
      for (let k = 0; k < 3; k++) { const ax = x0 + 12 + r() * (w - 40); if (kind === 3 && Math.abs(ax - (x0 + w * 0.32)) < 44) continue; acUnit(g, ax, top - (kind === 0 ? 26 : 1), 0.9); }
      // --- holo-billboard on a free patch of facade
      for (let i = 0; i < 24; i++) { const bw = Math.min(w - 30, 90 + r() * 60), bh = 50 + r() * 30, bx = x0 + 12 + r() * (w - bw - 24), by = top + 20 + r() * Math.max(10, Hs - top - bh - 60); let ok = by + bh < Hs - 40; for (const [px, py] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) if (U.onIcon(E.icons, bx + px * bw, by + py * bh, 12)) ok = false; if (t.tickers.some((tk) => by < tk.y + 22 && by + bh > tk.y - 6)) ok = false; if (!ok) continue; billboards.push({ x: bx, y: by, w: bw, h: bh, kind: r() < 0.55 ? 3 : (r() * 3) | 0, pat: (r() * 4) | 0, ph: r() * 10, c: t.col, c2: t.col2, text: U.pick(['日本', 'BUY', '¥0', 'LOVE', 'AI', '寿司', 'NEW', '夢']) }); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, bx + bw / 2, by + bh / 2, Math.max(bw, bh) * 1.1, `rgba(${RGB[t.col]},A)`, 0.35); g.restore(); g.fillStyle = '#020108'; g.fillRect(bx - 4, by - 4, bw + 8, bh + 8); g.strokeStyle = '#2a2648'; g.lineWidth = 2; g.strokeRect(bx - 4, by - 4, bw + 8, bh + 8); break; }
      // --- vertical sign hanging off the left edge
      if (Hs - top > 220) { const txt = VSIGNS[(t.seed + ti * 5) % VSIGNS.length], spr = vsignSpr(txt, t.col2), sx = x0 - 40, sy = top + 30 + (t.seed % 60); if (!U.onIcon(E.icons, sx + 17, sy + spr.height / 2, 10) && sx > -10) { vsigns.push({ x: sx, y: sy, spr, c: t.col2, seed: t.seed }); g.fillStyle = '#2b2642'; g.fillRect(sx + 30, sy + 10, 12, 4); g.fillRect(sx + 30, sy + spr.height - 14, 12, 4); } }
      hsigns.push({ x: mid + w * 0.12, y: top - (kind === 0 ? 92 : kind === 2 ? 58 : 50), text: HSIGNS[(t.seed + ti * 3) % HSIGNS.length], c: t.col, base: top - (kind === 0 ? 70 : kind === 2 ? 34 : 26), seed: t.seed });
      // TV flicker in a few lit rooms
      for (let k = 0; k < 4; k++) { const tr = tiers[1 + ((r() * Math.max(1, tiers.length - 1)) | 0)] || tiers[0], fx = tr[0] + 8 + r() * Math.max(10, tr[1] - tr[0] - 30), fy = tr[2] + 10 + r() * Math.max(10, tr[3] - tr[2] - 30); if (!U.onIcon(E.icons, fx + 6, fy + 4, 8)) t.flick.push({ x: fx, y: fy, w: 12, h: 8, ph: r() * 10 }); }
    });
    // wires with paper lanterns between neighbouring towers
    const byX = towers.slice().sort((a, b) => a.x0 - b.x0);
    for (let i = 0; i + 1 < byX.length; i++) { const a = byX[i], b = byX[i + 1], gap = b.x0 - (a.x1 + 16); if (gap < 40 || gap > 600) continue; for (let n = 0; n < 2; n++) { const y1 = Math.max(a.top, b.top) + 60 + n * 90 + (a.seed % 40), y2 = y1 + ((b.seed % 30) - 15); if (y1 > Hs - 60) continue; const pts = []; for (let s = 0; s <= 16; s++) { const f = s / 16; pts.push([U.lerp(a.x1 + 16, b.x0, f), U.lerp(y1, y2, f) + Math.sin(f * Math.PI) * (16 + gap * 0.06)]); } if (pts.some(([x, y]) => U.onIcon(E.icons, x, y, 4))) continue; g.strokeStyle = '#05040a'; g.lineWidth = 1.5; U.poly(g, pts, false); g.stroke(); wires.push(pts); } }
  }
  const terrain = U.terrain(E, build);
  makeBg();

  // ------------------------------------------------------------ update
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, sy = streetY(); quipCool -= dt; surge = Math.max(0, surge - dt);
    updHack(dt);
    for (const s of streams) { s.x += s.dir * s.sp * dt; if (s.x > W + 10) s.x = -10; if (s.x < -10) s.x = W + 10; }
    for (let i = 0; i < cars.length; i++) { const c = cars[i]; c.x += c.sp * dt; c.bob += dt; c.trail.push([c.x - c.dir * 22 * (0.6 + c.z * 0.7), c.y + Math.sin(c.bob * 2) * 2]); if (c.trail.length > 18) c.trail.shift(); if (c.x < -160 || c.x > W + 160) cars[i] = mkCar(false); }
    for (const p of rain) { p.y += p.v * dt; p.x -= p.v * 0.12 * dt; if (p.y > sy + 10) { if (p.z > 0.55) splash.push({ x: p.x, y: sy + 2 + Math.random() * 14, t: 0 }); p.y = -30; p.x = Math.random() * (W + 120); } }
    if (towers.length && Math.random() < dt * 24) { const t = U.pick(towers); splash.push({ x: U.rand(t.x0 + 6, t.x1 - 6), y: t.top - 1, t: 0 }); }
    for (let i = splash.length - 1; i >= 0; i--) { splash[i].t += dt; if (splash[i].t > 0.3) splash.splice(i, 1); } if (splash.length > 100) splash.splice(0, splash.length - 100);
    for (let i = 0; i < peds.length; i++) { const p = peds[i]; p.x += p.dir * p.sp * dt; p.ph += dt * 6; if (p.x < -30 || p.x > W + 30) peds[i] = mkPed(false); if (stall && Math.abs(p.x - stall.x) < 4 && Math.random() < 0.3 && quipCool < 0) { E.say(p.x, sy - 40, U.pick(['one ramen, extra noodles, hold the dystopia', 'is the soup synthetic? do not answer.', 'the usual. and a reason to live.']), 2.2); quipCool = 8; } }
    for (const v of vents) { v.t -= dt; if (v.t < 0) { v.t = U.rand(0.05, 0.12); steam.push({ x: v.x + U.rand(-6, 6), y: sy + 6, t: 0, s: U.rand(6, 10) }); } }
    for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.t += dt; s.y -= 30 * dt; s.x += Math.sin(s.t * 2 + i) * 10 * dt; if (s.t > 2.4) steam.splice(i, 1); } if (steam.length > 140) steam.splice(0, steam.length - 140);
    if (blimp.wait > 0) blimp.wait -= dt; else { blimp.x += 22 * dt; if (blimp.x > W + 400) { blimp.x = -420; blimp.wait = U.rand(30, 60); blimp.y = U.rand(H * 0.08, H * 0.28); blimp.text = U.pick(ADS); } }
    trainT -= dt; if (!train && trainT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; train = { x: dir > 0 ? -700 : W + 700, dir }; } if (train) { train.x += train.dir * 520 * dt; if (train.x < -800 || train.x > W + 800) { train = null; trainT = U.rand(18, 40); } }
    policeT -= dt; if (!police && policeT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; police = { x: dir > 0 ? -100 : W + 100, y: U.rand(H * 0.2, H * 0.55), dir, trail: [] }; } if (police) { police.x += police.dir * 480 * dt; police.trail.push([police.x, police.y]); if (police.trail.length > 24) police.trail.shift(); if (quipCool < 0 && police.x > W * 0.3 && police.x < W * 0.7) { E.say(police.x, police.y - 18, U.pick(['pull over. in the sky. somehow.', 'license, registration, and soul', 'speed limit is 900 km/h, citizen']), 2); quipCool = 8; } if (police.x < -200 || police.x > W + 200) { police = null; policeT = U.rand(30, 60); } }
    if (m.power > 0.05) { drone.x += (m.x - drone.x) * Math.min(1, dt * 3); drone.y += (m.y - 50 - drone.y) * Math.min(1, dt * 3); } else { drone.x = m.x; drone.y = m.y - 50; }
    if (quipCool < 0 && Math.random() < dt * 0.03 && cars.length) { const c = U.pick(cars); if (c.x > 50 && c.x < W - 50) { E.say(c.x, c.y - 16, U.pick(['is it ever NOT raining?', 'rent is 9000 credits. for a closet.', 'my car has more RGB than your PC', 'sky lane jams. the future is the same.']), 2.6); quipCool = 10; } }
  }

  // ------------------------------------------------------------ draw helpers
  function drawCar(g, c, t) {
    const s = 0.55 + c.z * 0.75, a = 0.5 + c.z * 0.5, y = c.y + Math.sin(c.bob * 2) * 2;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 1; i < c.trail.length; i++) { const f = i / c.trail.length; g.strokeStyle = '#ff2b4a'; g.globalAlpha = f * 0.55 * a; g.lineWidth = 2.5 * s * f; g.beginPath(); g.moveTo(c.trail[i - 1][0], c.trail[i - 1][1]); g.lineTo(c.trail[i][0], c.trail[i][1]); g.stroke(); }
    g.globalAlpha = a; U.glow(g, c.x + c.dir * 34 * s, y, 34 * s, 'rgba(255,245,210,A)', 0.4); U.glow(g, c.x, y + 9 * s, 26 * s, `rgba(${RGB[c.c]},A)`, 0.5); g.restore();
    g.save(); g.translate(c.x, y); g.scale(c.dir * s, s); g.globalAlpha = a;
    g.fillStyle = '#1c1a30'; g.beginPath(); g.moveTo(-26, 3); g.lineTo(-22, -4); g.lineTo(-8, -6); g.lineTo(-2, -12); g.lineTo(12, -12); g.lineTo(22, -3); g.lineTo(28, 0); g.lineTo(26, 6); g.lineTo(-24, 7); g.closePath(); g.fill();
    g.fillStyle = '#2e2a4c'; g.fillRect(-22, -3, 44, 3);
    g.fillStyle = 'rgba(120,220,255,.75)'; g.beginPath(); g.moveTo(-1, -11); g.lineTo(11, -11); g.lineTo(19, -3); g.lineTo(-4, -3); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(1, -10, 5, 2);
    if (c.kind === 1) { g.fillStyle = '#3a3360'; g.fillRect(-26, -9, 6, 6); } if (c.kind === 2) { g.fillStyle = c.c; g.fillRect(-14, -4, 10, 1.5); }
    g.fillStyle = c.c; g.fillRect(-22, 5, 46, 2); g.fillStyle = '#ff2b4a'; g.fillRect(-26, 0, 4, 3); g.fillStyle = '#fffbe0'; g.fillRect(25, 0, 4, 2.5);
    g.restore();
  }
  // dot-matrix screens: the pattern is computed at one pixel per LED into a tiny canvas, blown up without smoothing,
  // then a cached dark grid separates the LEDs (cheap even for big screens)
  const ledMask = {};
  function drawLed(g, b, t) {
    const P = 4.5, cw = Math.max(4, Math.floor(b.w / P)), ch = Math.max(4, Math.floor(b.h / P));
    if (!b.cv) { b.cv = document.createElement('canvas'); b.cv.width = cw; b.cv.height = ch; b.cx = b.cv.getContext('2d'); b.img = b.cx.createImageData(cw, ch); const c1 = RGB[b.c].split(',').map(Number), c2 = RGB[b.c2].split(',').map(Number); b.c1 = c1; b.cc2 = c2; }
    const key = cw + 'x' + ch; if (!ledMask[key]) ledMask[key] = U.cache(cw * P, ch * P, (m) => { m.fillStyle = 'rgba(2,2,8,.82)'; for (let x = 0; x <= cw; x++) m.fillRect(x * P - 0.75, 0, 1.5, ch * P); for (let y = 0; y <= ch; y++) m.fillRect(0, y * P - 0.75, cw * P, 1.5); }, true);
    const d = b.img.data, ph = t * 1.6 + b.ph, fl = surge > 0 && Math.random() < 0.5 ? 0.25 : 1;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const u = (x - cw / 2) / ch, v = (y - ch / 2) / ch; let k;
      if (b.pat === 0) k = 0.5 + 0.5 * Math.sin(Math.hypot(u, v) * 14 - ph * 2.2);
      else if (b.pat === 1) k = 0.5 + 0.25 * Math.sin(u * 7 + ph) + 0.25 * Math.sin(v * 9 - ph * 1.3 + Math.sin(u * 3 + ph));
      else if (b.pat === 2) { const col = Math.floor(x / 3), hgt = (0.35 + 0.6 * Math.abs(Math.sin(ph * 1.7 + col * 0.9))) * ch; k = (ch - y) < hgt ? 1 : 0.05; }
      else { const hx = u * 1.3, hy = -v * 1.3 + 0.15, hh = (hx * hx + hy * hy - 0.25) ** 3 - hx * hx * hy * hy * hy, beat = 1 + 0.12 * Math.sin(ph * 4); k = hh * beat < 0.002 ? 1 : 0.08 + 0.06 * Math.sin(ph + x * 0.4); }
      const i = (y * cw + x) * 4, m2 = U.clamp(k, 0, 1), mix = 0.5 + 0.5 * Math.sin(u * 3 + ph * 0.5);
      d[i] = (b.c1[0] * mix + b.cc2[0] * (1 - mix)) * m2; d[i + 1] = (b.c1[1] * mix + b.cc2[1] * (1 - mix)) * m2; d[i + 2] = (b.c1[2] * mix + b.cc2[2] * (1 - mix)) * m2; d[i + 3] = 255;
    }
    b.cx.putImageData(b.img, 0, 0);
    g.save(); g.globalAlpha = fl; g.imageSmoothingEnabled = false; g.drawImage(b.cv, b.x, b.y, cw * P, ch * P); g.imageSmoothingEnabled = true; g.drawImage(ledMask[key], b.x, b.y, cw * P, ch * P);
    g.globalCompositeOperation = 'lighter'; U.glow(g, b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) * 0.8, `rgba(${RGB[b.c]},A)`, 0.16 * fl); g.restore();
  }
  function drawBillboard(g, b, t) {
    if (b.kind === 3) return drawLed(g, b, t);
    const fl = surge > 0 && Math.random() < 0.5 ? 0.2 : 1; g.save(); g.globalAlpha = fl; g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
    const ph = t * 0.6 + b.ph;
    if (b.kind === 0) { const gr = g.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h); gr.addColorStop(0, b.c); gr.addColorStop(0.5 + Math.sin(ph) * 0.3, '#1a0a30'); gr.addColorStop(1, b.c2); g.fillStyle = gr; g.fillRect(b.x, b.y, b.w, b.h); }
    else if (b.kind === 1) { g.fillStyle = '#0c0620'; g.fillRect(b.x, b.y, b.w, b.h); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? b.c : b.c2; g.globalAlpha = fl * 0.7; const bh = b.h * (0.3 + 0.6 * Math.abs(Math.sin(ph * 2 + i))); g.fillRect(b.x + 6 + i * (b.w - 12) / 6, b.y + b.h - bh, (b.w - 12) / 6 - 3, bh); } g.globalAlpha = fl; }
    else { g.fillStyle = `hsl(${(ph * 40) % 360},80%,22%)`; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = `hsl(${(ph * 40 + 180) % 360},100%,65%)`; g.lineWidth = 3; U.circle(g, b.x + b.w / 2, b.y + b.h / 2, Math.min(b.w, b.h) * (0.2 + 0.15 * Math.sin(ph * 3))); g.stroke(); }
    g.font = `900 ${Math.round(b.h * 0.42)}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(b.text, b.x + b.w / 2 + Math.sin(ph * 1.3) * 4, b.y + b.h / 2 + 1);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = b.y; y < b.y + b.h; y += 3) g.fillRect(b.x, y, b.w, 1);
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.75, `rgba(${RGB[b.c]},A)`, 0.12 * fl); g.restore();
  }
  function holoKoi(g, t) {
    const W = E.w, H = E.h, L = Math.min(380, W * 0.22), x = ((t * 26) % (W + L * 3)) - L * 1.5, y = H * 0.3 + Math.sin(t * 0.25) * H * 0.06, glitch = surge > 0 || Math.sin(t * 0.7) > 0.995;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x + (glitch ? U.rand(-12, 12) : 0), y); g.rotate(Math.sin(t * 0.25) * 0.08);
    const col = 'rgba(80,235,255,'; g.lineWidth = 2;
    for (let lx = -L / 2; lx <= L / 2; lx += 4) { const u = (lx + L / 2) / L, wv = Math.sin(t * 2.2 - u * 4) * u * u * L * 0.08, hw = L * 0.13 * Math.sin(Math.PI * Math.pow(1 - u, 0.75)) + (u > 0.85 ? (u - 0.85) * L * 0.9 : 0); g.strokeStyle = col + (0.1 + 0.08 * Math.sin(lx * 0.3 + t * 8)) + ')'; g.beginPath(); g.moveTo(-lx, wv - hw); g.lineTo(-lx, wv + hw); g.stroke(); }
    g.strokeStyle = col + '.45)'; g.lineWidth = 1.5; g.beginPath(); for (let lx = -L / 2; lx <= L / 2; lx += 6) { const u = (lx + L / 2) / L, wv = Math.sin(t * 2.2 - u * 4) * u * u * L * 0.08, hw = L * 0.13 * Math.sin(Math.PI * Math.pow(1 - u, 0.75)) + (u > 0.85 ? (u - 0.85) * L * 0.9 : 0); lx === -L / 2 ? g.moveTo(-lx, wv - hw) : g.lineTo(-lx, wv - hw); } g.stroke();
    g.fillStyle = col + '.6)'; U.circle(g, L * 0.36, -L * 0.03, 3); g.fill(); for (const sd of [-1, 1]) { g.strokeStyle = col + '.3)'; g.beginPath(); g.moveTo(L * 0.18, sd * L * 0.1); g.quadraticCurveTo(L * 0.05, sd * L * 0.24, -L * 0.02, sd * L * 0.2); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------ big event: the citywide hack
  // The city glitches and blacks out, and its lights come back bright red: grinning evil smileys take over the billboards
  // and one big board on a building. Then another blackout and everything reboots.
  const HK = { warn: 1.6, black: 2.8, on: 15, off: 16.2, end: 17.8 }; // seconds into the event
  let hack = null, hackT = 90, evilSpr = null;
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
  // the big board: the largest free stretch of building facade (or, failing that, a billboard on a rooftop)
  function boardSpot() {
    const sy = streetY(), clear = (x, y, w, h) => !E.icons.some((ic) => ic.grow > 0.05 && x < ic.cx + 50 && x + w > ic.cx - 50 && y < ic.cy + 74 && y + h > ic.cy - 42);
    for (const bw of [400, 340, 290, 240, 190, 150].map((v) => v * U.clamp(E.h / 1392, 0.7, 1.4))) {
      const bh = bw * 0.8; let best = null;
      for (const tw of towers) for (let x = tw.x0 + 8; x <= tw.x1 - bw - 8; x += 20) for (let y = tw.top + 14; y <= sy - bh - 60; y += 20) {
        if (x < 8 || x + bw > E.w - 8 || !clear(x, y, bw, bh)) continue;
        const score = -Math.abs(y + bh / 2 - E.h * 0.45) - Math.abs(x + bw / 2 - E.w / 2) * 0.4;
        if (!best || score > best.score) best = { x, y, w: bw, h: bh, score, roof: 0 };
      }
      if (best) return best;
      for (const tw of towers) { const x = (tw.x0 + tw.x1 - bw) / 2, y = tw.top - bh - 40; if (x > 8 && x + bw < E.w - 8 && y > 20 && clear(x, y, bw, bh)) return { x, y, w: bw, h: bh, roof: tw.top }; }
      for (const u of [0.5, 0.25, 0.75, 0.1, 0.9]) { const x = E.w * u - bw / 2, y = E.h * 0.28; if (x > 8 && x + bw < E.w - 8 && clear(x, y, bw, sy - y)) return { x, y, w: bw, h: bh, roof: sy }; }
    }
    return null;
  }
  // Only what is LIT turns red (windows, LEDs, neon, signs, lamps): an SVG filter picks every pixel whose brightest
  // channel is high and repaints it red at the same brightness; dark walls, sky and smog keep the city's own colours.
  function redFilter() {
    if (!document.getElementById('neon-hack')) {
      const only = (c) => [0, 1, 2].map(() => c).join(' ') + ' 0 0 0 1 0';
      const box = document.createElement('div'); box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><filter id="neon-hack" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
        + '<feColorMatrix in="SourceGraphic" values="' + only('1 0 0 0 0') + '" result="r"/><feColorMatrix in="SourceGraphic" values="' + only('0 1 0 0 0') + '" result="g"/><feColorMatrix in="SourceGraphic" values="' + only('0 0 1 0 0') + '" result="b"/>'
        + '<feBlend in="r" in2="g" mode="lighten" result="rg"/><feBlend in="rg" in2="b" mode="lighten" result="max"/>'
        + '<feColorMatrix in="max" values="1.15 0 0 0 0.04  0.07 0 0 0 0  0.12 0 0 0 0  0 0 0 0 1" result="red"/>'
        + '<feColorMatrix in="max" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4.5 0 0 0 -1.5" result="bright"/>'
        + '<feColorMatrix in="SourceGraphic" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -6 6 0 0 -0.25" result="greenish"/><feMerge result="lit"><feMergeNode in="bright"/><feMergeNode in="greenish"/></feMerge>'
        + '<feComposite in="red" in2="lit" operator="in" result="redlit"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="redlit"/></feMerge></filter></svg>';
      document.body.appendChild(box);
    }
    return 'url(#neon-hack)';
  }
  function updHack(dt) {
    hackT -= dt;
    if (!hack && hackT < 0) { hackT = U.rand(160, 240); const mix = TAUNTS.slice().sort(() => Math.random() - 0.5); hack = { t: 0, board: boardSpot(), seed: Math.random() * 99, taunts: mix.slice(0, 3) }; }
    const k = hack; if (!k) return; const was = k.t; k.t += dt;
    const crossed = (at) => was < at && k.t >= at;
    if (k.t < HK.warn) surge = Math.max(surge, 0.2 + k.t / HK.warn * 0.6);
    if (crossed(0.2) && cars.length) { const c = U.pick(cars); E.say(U.clamp(c.x, 80, E.w - 80), c.y - 16, 'uh... why is my dashboard laughing?', 1.6); }
    const bx = k.board ? k.board.x + k.board.w / 2 : E.w / 2, by = k.board ? k.board.y + 20 : E.h * 0.3;
    if (crossed(HK.black + 0.7)) E.say(bx, by, U.pick(['Relax. I only borrowed the whole city.', 'Your firewall was adorable.', 'Nice city. It would be a shame if someone themed it.']), 3.6);
    if (crossed(HK.black + 5.5) && stall) E.say(stall.x, streetY() - 50, U.pick(['My toaster just called me a loser.', 'Do not pay the ransom, it only takes ramen.', 'Have we tried turning the CITY off and on?']), 3);
    if (crossed(HK.black + 9)) E.say(bx, by, U.pick(['I will be back. I saved your password.', 'Same time tomorrow? :)']), 2.6);
    if (crossed(HK.off)) surge = 1.1;
    if (k.t > HK.end) { hack = null; surge = Math.max(surge, 0.4); }
  }
  function drawHack(g, t) {
    const k = hack; if (!k) return; const W = E.w, H = E.h, h = k.t, face = evilFace();
    if (h >= HK.black - 0.2 && h < HK.off) {
      // the lights go red (the frame is filtered onto itself, so cars, rain and signs are all included)
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = redFilter(); g.drawImage(E.canvas, 0, 0); g.restore();
      const pop = (i) => U.outBack(U.clamp((h - HK.black - (i % 7) * 0.12) / 0.35, 0, 1)); // screens fall one after another
      const put = (x, y, size, i) => { const s = size * pop(i) * (1 + 0.04 * Math.sin(t * 5 + i)); if (s < 2) return; const jit = Math.sin(t * 1.7 + i * 5 + k.seed) > 0.96 ? Math.sin(t * 60) * 5 : 0; g.drawImage(face, x - s / 2 + jit, y - s / 2, s, s); };
      const screen = (x, y, w, hh) => { g.fillStyle = '#12000a'; g.fillRect(x, y, w, hh); g.strokeStyle = '#ff1f2e'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, hh - 2); };
      billboards.forEach((b, i) => { screen(b.x, b.y, b.w, b.h); put(b.x + b.w / 2, b.y + b.h / 2, b.h * 1.14, i); });
      g.font = '700 11px Consolas, "Courier New", monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
      for (const tw of towers) for (const tk of tw.tickers || []) { g.save(); g.beginPath(); g.rect(tk.x, tk.y, tk.w, 16); g.clip(); screen(tk.x, tk.y, tk.w, 16); g.fillStyle = '#ff4650'; const msg = k.taunts.map((l) => l.join(' ')).join('   >:)   ') + '   >:)   ', mw = g.measureText(msg).width, off = (t * 60) % mw; for (let x = tk.x - off; x < tk.x + tk.w; x += mw) g.fillText(msg, x, tk.y + 8); g.restore(); }
      const B = k.board;
      if (B) {
        const cx = B.x + B.w / 2, ih = B.h * 0.66;
        if (B.roof) { g.strokeStyle = '#2b2642'; g.lineWidth = 5; g.beginPath(); for (const u of [0.18, 0.82]) { g.moveTo(B.x + B.w * u, B.y + B.h); g.lineTo(B.x + B.w * u, B.roof); } g.moveTo(B.x + B.w * 0.18, B.roof); g.lineTo(B.x + B.w * 0.82, B.y + B.h); g.stroke(); }
        g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, cx, B.y + B.h / 2, B.w * 0.85, 'rgba(255,20,40,A)', 0.3); g.restore();
        g.fillStyle = '#1d1736'; g.fillRect(B.x - 8, B.y - 8, B.w + 16, B.h + 16); screen(B.x, B.y, B.w, B.h); // bolted frame + screen
        g.fillStyle = '#6a6488'; for (const [x, y] of [[B.x - 4, B.y - 4], [B.x + B.w + 4, B.y - 4], [B.x - 4, B.y + B.h + 4], [B.x + B.w + 4, B.y + B.h + 4]]) g.fillRect(x - 2, y - 2, 4, 4);
        g.save(); g.beginPath(); g.rect(B.x + 3, B.y + 3, B.w - 6, B.h - 6); g.clip();
        put(cx, B.y + ih / 2 + 4, ih * 1.2, 0);
        { const each = (HK.off - HK.black - 0.4) / k.taunts.length, run = Math.max(0, h - HK.black - 0.4), lines = k.taunts[Math.min(k.taunts.length - 1, Math.floor(run / each))];
          let chars = Math.floor((run % each) * 26); // typed out letter by letter
          const font = (px) => { g.font = '900 ' + px + 'px Consolas, "Courier New", monospace'; };
          let px = Math.round(B.w * 0.105); font(px); while (px > 10 && Math.max(...lines.map((l) => g.measureText(l).width)) > B.w - 22) font(--px);
          g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ff5a62';
          lines.forEach((l, q) => { const part = l.slice(0, Math.max(0, chars)), x = cx - g.measureText(l).width / 2, y = B.y + B.h * 0.76 + q * B.h * 0.145; if (part) g.fillText(part, x, y); if (chars >= 0 && chars < l.length && Math.floor(t * 6) % 2) g.fillRect(x + g.measureText(part).width + 2, y - px / 2, px * 0.5, px); chars -= l.length; });
        }
        if (Math.sin(t * 2.3 + k.seed) > 0.85) { const v = (t * 3.7) % 1, sh = B.h * 0.07; g.drawImage(E.canvas, B.x * E.canvas.width / W, (B.y + v * (B.h - sh)) * E.canvas.width / W, B.w * E.canvas.width / W, sh * E.canvas.width / W, B.x + Math.sin(t * 21) * 14, B.y + v * (B.h - sh), B.w, sh); } // a picture tear
        g.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = B.y; yy < B.y + B.h; yy += 4) g.fillRect(B.x, yy, B.w, 1.4); // scan lines
        g.restore();
      }
    }
    // the two blackouts: into the hack, and into the reboot
    const dark = Math.max(h < HK.black ? U.clamp((h - HK.warn) / 0.35, 0, 1) * U.clamp((HK.black - h) / 0.4, 0, 1) : 0, U.clamp((h - HK.off + 0.5) / 0.4, 0, 1) * U.clamp((HK.end - h) / 1.1, 0, 1));
    if (dark > 0) { g.fillStyle = 'rgba(2,0,4,' + (dark * 0.96).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, sy = streetY(), ty = trackY();
    g.drawImage(bg, 0, 0, W, H);
    // searchlights + distant air traffic + hologram koi
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const bx = W * (0.15 + i * 0.35), a = -Math.PI / 2 + Math.sin(t * 0.22 + i * 2) * 0.6, L = H * 1.2; const gr = g.createLinearGradient(bx, sy, bx + Math.cos(a) * L, sy + Math.sin(a) * L); gr.addColorStop(0, 'rgba(200,220,255,.14)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(bx - 5, sy); g.lineTo(bx + Math.cos(a - 0.04) * L, sy + Math.sin(a - 0.04) * L); g.lineTo(bx + Math.cos(a + 0.04) * L, sy + Math.sin(a + 0.04) * L); g.lineTo(bx + 5, sy); g.fill(); }
    for (const s of streams) { g.fillStyle = `rgba(${s.c},.8)`; g.fillRect(s.x, s.y, 2.5, 1.5); }
    g.restore();
    holoKoi(g, t);
    // maglev train
    if (train) { const L = 620, x = train.x, y = ty - 16; g.save(); g.translate(x, y); g.scale(train.dir, 1); g.fillStyle = '#d8dcec'; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2 - 40, 0); g.quadraticCurveTo(L / 2 + 10, 2, L / 2 + 14, 14); g.lineTo(-L / 2, 14); g.fill(); g.fillStyle = '#20243a'; g.fillRect(-L / 2, 3, L - 50, 6); g.fillStyle = 'rgba(255,240,200,.9)'; for (let wx = -L / 2 + 6; wx < L / 2 - 60; wx += 14) g.fillRect(wx, 4, 9, 4); g.fillStyle = '#00e5ff'; g.fillRect(-L / 2, 12, L, 2); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x + train.dir * (L / 2 + 10), y + 8, 40, 'rgba(255,250,220,A)', 0.6); g.restore(); }
    // far cars, blimp
    for (const c of cars) if (c.z < 0.45) drawCar(g, c, t);
    if (blimp.wait <= 0) { const bx = blimp.x, by = blimp.y + Math.sin(t * 0.5) * 6; g.save(); g.fillStyle = '#1d1736'; U.ellipse(g, bx, by, 160, 44); g.fill(); g.fillStyle = '#2a2250'; U.ellipse(g, bx, by - 12, 150, 26); g.fill(); g.beginPath(); g.moveTo(bx - 150, by); g.lineTo(bx - 190, by - 32); g.lineTo(bx - 180, by); g.lineTo(bx - 190, by + 32); g.fill(); g.fillStyle = '#ff2b4a'; U.circle(g, bx + 158, by, 2.5); g.fill();
      const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.2) : 1; g.globalAlpha = fl; g.fillStyle = '#05030c'; g.fillRect(bx - 115, by - 17, 230, 34); g.font = '800 15px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = `hsl(${(t * 40) % 360},100%,65%)`; g.save(); g.beginPath(); g.rect(bx - 113, by - 17, 226, 34); g.clip(); const tw = g.measureText(blimp.text).width, off = ((t * 50) % (tw + 230)); g.fillText(blimp.text, bx + 115 + tw / 2 - off, by + 1); g.fillStyle = 'rgba(0,0,0,.3)'; for (let yy = by - 17; yy < by + 17; yy += 3) g.fillRect(bx - 115, yy, 230, 1); g.restore();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * fl; g.fillStyle = `hsl(${(t * 40) % 360},100%,60%)`; g.beginPath(); g.moveTo(bx - 60, by + 40); g.lineTo(bx - 140, sy); g.lineTo(bx + 140, sy); g.lineTo(bx + 60, by + 40); g.fill(); g.restore(); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // dynamic neon on the towers
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const tw of towers) { U.glow(g, (tw.x0 + tw.x1) / 2, tw.top, tw.w * 0.7, `rgba(${RGB[tw.col]},A)`, 0.12); if (tw.halo) { const [hx, hy, hr] = tw.halo; g.strokeStyle = tw.col2; g.globalAlpha = 0.5 + Math.sin(t * 3 + tw.seed) * 0.3; g.lineWidth = 3; g.beginPath(); g.ellipse(hx, hy, hr, 8, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      if (tw.ant && Math.sin(t * 2.5 + tw.seed) > 0.4) { U.glow(g, tw.ant[0], tw.ant[1], 18, 'rgba(255,40,60,A)', 0.9); g.fillStyle = '#ff3b4f'; U.circle(g, tw.ant[0], tw.ant[1], 2.4); g.fill(); }
      for (const sh of tw.shafts || []) { const u = 0.5 + 0.5 * Math.sin(t * sh.sp + sh.ph), y = U.lerp(sh.y0, sh.y1 - 14, u); U.glow(g, sh.x + 6, y + 7, 22, 'rgba(255,220,160,A)', 0.45); g.fillStyle = 'rgba(255,236,200,.95)'; g.fillRect(sh.x + 1.5, y, 9, 14); }
      for (const f of tw.flick || []) { if (f.band) { const yy = f.y + ((t * 30 + f.ph * 10) % f.h); g.fillStyle = f.band; g.globalAlpha = 0.6; g.fillRect(f.x, yy, f.w, 2); g.globalAlpha = 1; continue; } const v = 0.35 + 0.35 * Math.sin(t * 9 + f.ph) * Math.sin(t * 2.3 + f.ph * 2); if (v > 0.05) { g.fillStyle = `rgba(110,170,255,${v})`; g.fillRect(f.x, f.y, f.w, f.h); } }
      if (tw.beacons && tw.beacons.length) { const on = (Math.floor(t * 4) + tw.seed) % tw.beacons.length; for (let i = 0; i < tw.beacons.length; i++) { const [bx, by] = tw.beacons[i]; g.fillStyle = i === on ? '#fff6c8' : 'rgba(255,200,80,.5)'; g.fillRect(bx - 1.2, by - 1.2, 2.4, 2.4); if (i === on) U.glow(g, bx, by, 10, 'rgba(255,220,120,A)', 0.7); } }
    }
    g.restore();
    g.font = '700 11px Consolas, "Courier New", monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
    for (const tw of towers) for (const tk of tw.tickers || []) { if (!tk.tw) tk.tw = g.measureText(tk.text).width; const fl = surge > 0 && Math.random() < 0.5 ? 0.2 : 1; g.save(); g.beginPath(); g.rect(tk.x, tk.y, tk.w, 16); g.clip(); g.globalAlpha = fl; g.fillStyle = tk.c; const off = (t * 40) % tk.tw; for (let x = tk.x - off; x < tk.x + tk.w; x += tk.tw) g.fillText(tk.text, x, tk.y + 8.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * fl; U.glow(g, tk.x + tk.w / 2, tk.y + 8, tk.w * 0.55, `rgba(${RGB[tk.c]},A)`, 0.5); g.restore(); }
    for (const b of billboards) drawBillboard(g, b, t);
    for (const v of vsigns) { const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.15) : (Math.sin(t * 9 + v.seed) > 0.97 ? 0.3 : 1); g.save(); g.globalAlpha = fl; g.drawImage(v.spr, v.x, v.y); g.globalCompositeOperation = 'lighter'; U.glow(g, v.x + 17, v.y + v.spr.height / 2, v.spr.height * 0.6, `rgba(${RGB[v.c]},A)`, 0.18); g.restore(); }
    g.font = '900 18px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 22px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const s of hsigns) {
      const fl = surge > 0 ? (Math.random() > 0.5 ? 1 : 0.1) : (Math.sin(t * 13 + s.seed) > 0.985 ? 0.25 : 1), w = (s.tw || (s.tw = g.measureText(s.text).width)) + 24;
      g.strokeStyle = '#2b2642'; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x - w / 3, s.y + 14); g.lineTo(s.x - w / 3, s.base); g.moveTo(s.x + w / 3, s.y + 14); g.lineTo(s.x + w / 3, s.base); g.moveTo(s.x - w / 2, s.y + 15); g.lineTo(s.x + w / 2, s.y + 15); g.stroke();
      g.save(); g.globalAlpha = fl; g.globalCompositeOperation = 'lighter'; U.glow(g, s.x, s.y, w * 0.75, `rgba(${RGB[s.c]},A)`, 0.32); g.restore();
      g.save(); g.globalAlpha = fl; g.lineJoin = 'round'; g.strokeStyle = s.c; g.globalAlpha = 0.35 * fl; g.lineWidth = 7; g.strokeText(s.text, s.x, s.y + 1); g.globalAlpha = fl; g.lineWidth = 2.2; g.strokeText(s.text, s.x, s.y + 1); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(s.text, s.x, s.y + 1);
      g.strokeStyle = s.c; g.globalAlpha = 0.8 * fl; g.lineWidth = 1.6; g.beginPath(); g.roundRect(s.x - w / 2, s.y - 17, w, 32, 8); g.stroke(); g.restore();
    }
    // paper lanterns on the wires
    for (const w of wires) for (let i = 2; i < w.length - 1; i += 3) { const [x, y] = w[i], sw = Math.sin(t * 1.5 + i + x) * 2; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x + sw, y + 10, 16, 'rgba(255,80,60,A)', 0.5); g.restore(); g.fillStyle = '#e8402a'; U.ellipse(g, x + sw, y + 10, 5, 7); g.fill(); g.fillStyle = '#ffcf6a'; g.fillRect(x + sw - 3, y + 2, 6, 2); g.fillRect(x + sw - 3, y + 16, 6, 2); }
    // near cars + police
    for (const c of cars) if (c.z >= 0.45) drawCar(g, c, t);
    if (police) { const p = police, blink = Math.sin(t * 25) > 0; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 1; i < p.trail.length; i++) { g.strokeStyle = i % 2 ? 'rgba(255,40,60,.5)' : 'rgba(40,120,255,.5)'; g.lineWidth = 3 * i / p.trail.length; g.beginPath(); g.moveTo(p.trail[i - 1][0], p.trail[i - 1][1]); g.lineTo(p.trail[i][0], p.trail[i][1]); g.stroke(); } U.glow(g, p.x - 8, p.y - 12, 40, blink ? 'rgba(255,40,60,A)' : 'rgba(40,120,255,A)', 0.9); g.restore(); drawCar(g, { x: p.x, y: p.y, dir: p.dir, z: 1, c: '#00e5ff', trail: [], bob: 0, kind: 1 }, t); }
    // street: neon reflections, stall, vents, pedestrians
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const tw of towers) { const x = (tw.x0 + tw.x1) / 2, rg = g.createLinearGradient(0, sy, 0, H); rg.addColorStop(0, `rgba(${RGB[tw.col]},.35)`); rg.addColorStop(1, `rgba(${RGB[tw.col]},0)`); g.fillStyle = rg; for (let k = -2; k <= 2; k++) g.fillRect(x + k * tw.w * 0.18 + Math.sin(t * 2 + k) * 2, sy + 4, 3, H - sy); }
    for (const v of vsigns) { g.fillStyle = `rgba(${RGB[v.c]},.25)`; g.fillRect(v.x + 12 + Math.sin(t * 3) * 1.5, sy + 4, 10, H - sy); }
    g.restore();
    if (stall) { const x = stall.x; g.fillStyle = '#1a1020'; g.fillRect(x - 40, sy - 34, 80, 34); g.fillStyle = '#c0283a'; g.beginPath(); g.moveTo(x - 48, sy - 34); g.lineTo(x + 48, sy - 34); g.lineTo(x + 42, sy - 48); g.lineTo(x - 42, sy - 48); g.fill(); g.fillStyle = '#f5e6c8'; for (let i = 0; i < 4; i++) g.fillRect(x - 36 + i * 20, sy - 30, 14, 12); g.fillStyle = '#c0283a'; g.font = `900 9px ${JP}`; g.textAlign = 'center'; for (let i = 0; i < 4; i++) g.fillText('ラーメン'[i], x - 29 + i * 20, sy - 23); g.save(); g.globalCompositeOperation = 'lighter'; for (const lx of [x - 44, x + 44]) { U.glow(g, lx, sy - 40, 20, 'rgba(255,90,60,A)', 0.7); } U.glow(g, x, sy - 20, 60, 'rgba(255,200,120,A)', 0.25); g.restore(); for (const lx of [x - 44, x + 44]) { g.fillStyle = '#ff5a3c'; U.ellipse(g, lx, sy - 40, 5, 7); g.fill(); } }
    for (const s of steam) { g.fillStyle = `rgba(220,200,255,${0.22 * (1 - s.t / 2.4)})`; U.circle(g, s.x, s.y, s.s + s.t * 8); g.fill(); }
    for (const p of peds) { const x = p.x, y = sy + 12, st = Math.sin(p.ph) * 3; g.save(); g.translate(x, y); g.scale(p.h, p.h); g.fillStyle = '#05040a'; g.strokeStyle = '#05040a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -12); g.lineTo(-st, 0); g.moveTo(0, -12); g.lineTo(st, 0); g.stroke(); g.beginPath(); g.roundRect(-4, -26, 8, 15, 3); g.fill(); U.circle(g, 0, -30, 4); g.fill();
      if (p.umb) { g.strokeStyle = '#05040a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.dir * 2, -20); g.lineTo(p.dir * 2, -42); g.stroke(); g.fillStyle = `rgba(${RGB[p.c]},.25)`; g.beginPath(); g.arc(p.dir * 2, -40, 15, Math.PI, 0); g.fill(); g.strokeStyle = p.c; g.lineWidth = 1.6; g.beginPath(); g.arc(p.dir * 2, -40, 15, Math.PI, 0); g.stroke(); } g.restore(); }
    // rain + splashes
    g.strokeStyle = 'rgba(190,210,255,.26)'; g.lineWidth = 1; g.beginPath(); for (const p of rain) { g.moveTo(p.x, p.y); g.lineTo(p.x + p.l * 0.12, p.y - p.l); } g.stroke();
    g.strokeStyle = 'rgba(200,220,255,.45)'; g.beginPath(); for (const s of splash) { const k = s.t / 0.3; g.moveTo(s.x - 5 * k, s.y - 4 * k); g.lineTo(s.x, s.y); g.lineTo(s.x + 5 * k, s.y - 4 * k); } g.stroke();
    // police drone with searchlight
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(drone.x, drone.y, drone.x, drone.y + 240); gr.addColorStop(0, 'rgba(210,230,255,.35)'); gr.addColorStop(1, 'rgba(210,230,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(drone.x - 4, drone.y + 6); g.lineTo(drone.x - 75, drone.y + 240); g.lineTo(drone.x + 75, drone.y + 240); g.lineTo(drone.x + 4, drone.y + 6); g.fill();
      const blink = Math.sin(t * 10) > 0; U.glow(g, drone.x - 16, drone.y, 12, blink ? 'rgba(255,40,60,A)' : 'rgba(40,120,255,A)', 0.9); g.globalCompositeOperation = 'source-over';
      g.translate(drone.x, drone.y); g.fillStyle = '#2b2f45'; g.beginPath(); g.roundRect(-12, -5, 24, 10, 4); g.fill(); g.strokeStyle = '#555c80'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -8); g.lineTo(20, -8); g.stroke(); g.fillStyle = 'rgba(200,210,240,.5)'; for (const x of [-20, 20]) { U.ellipse(g, x, -9, 10 * Math.abs(Math.sin(t * 40)), 2); g.fill(); } g.restore(); }
    drawHack(g, t);
    // glitch surge: the frame tears into offset RGB slices
    if (surge > 0) {
      const cv = E.canvas, sc = cv.width / W; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 9; i++) { const h = U.rand(4, 40) * sc, y = Math.random() * (cv.height - h), dx = U.rand(-40, 40) * sc * surge; g.drawImage(cv, 0, y, cv.width, h, dx, y, cv.width, h); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.15 * surge; g.fillStyle = Math.random() < 0.5 ? '#ff00aa' : '#00e5ff'; g.fillRect(0, Math.random() * cv.height, cv.width, U.rand(10, 80) * sc); g.restore();
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1);
    }
  }
  function click(x, y) { surge = 1.3; E.say(x, y, U.pick(['who unplugged the city?', 'have you tried turning it off and on again?', 'blackout speedrun: any%', 'reality.exe has stopped responding']), 2); }
  return { dbg: () => ({ hack, billboards, towers, summon(k) { if (k === 'hack') hackT = 0; } }), update, draw, click, resize() { makeBg(); terrain.tick(); if (hack) hack.board = boardSpot(); } };
};

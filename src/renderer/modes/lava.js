'use strict';
// LAVA WORLD - side view of a volcanic realm at dusk. Every icon group is a black obsidian crag rising out of a sea
// of molten lava: glowing cracks, lava falls pouring off the cliffs, a dark tower with a burning beacon on the
// biggest crag. Behind them a giant volcano smokes and erupts, ash clouds glow from below, embers drift up, a lava
// serpent leaps out of the sea and a dragon patrols the sky.
// Cursor = a frost orb (crusts the lava it passes over, snuffs embers), click = eruption: lava bombs rain on that spot.
Modes.lava = function (E) {
  const TAU = U.TAU;
  let bg = null, clouds = null, volcCv = null, volcKey = '', crags = [], falls = [], cracks = [], lights = [], rivers = [], volc = null, volcVisible = true;
  let embers = [], ash = [], plume = [], fount = [], bombs = [], sparks = [], scorch = [], plates = [], bubbles = [], frost = [], serpent = null, dragon = null;
  let bg2 = null, moonSpr = null, moonR = 60, moon = { x: 0, y: 0 };
  let isles = [], skyIsles = [], seaRocks = [], drips = [], slugs = [], magmites = [], fishes = [], golem = null, fishT = 8, golemT = 40;
  let quipCool = 6, serpT = 10, dragT = 18, eruptT = 22, erupting = 0, crater = null, vRivers = [], craterT = 0, plumeT = 0, frostT = 0, seaGrad = null;
  const seaY = () => E.h - (E.safeBottom || 0) - 74;
  const liveIcons = () => E.icons.filter((i) => i.grow > 0.05);

  function makeBg() {
    const W = E.w, H = E.h, sy = seaY(), r = U.rng(4);
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, sy); gr.addColorStop(0, '#10030a'); gr.addColorStop(0.35, '#2e0910'); gr.addColorStop(0.72, '#771a10'); gr.addColorStop(1, '#e0571c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,220,200,${0.08 + r() * 0.3})`; g.fillRect(r() * W, r() * H * 0.28, 1.5, 1.5); }
      g.fillStyle = '#4c1410'; U.range(g, W, sy - 190, 130, 8, 150, H); g.fill();
      g.fillStyle = '#300c0c'; U.range(g, W, sy - 70, 90, 9, 110, H); g.fill();
      const hz = g.createLinearGradient(0, sy - 280, 0, sy); hz.addColorStop(0, 'rgba(255,110,40,0)'); hz.addColorStop(1, 'rgba(255,110,40,.38)'); g.fillStyle = hz; g.fillRect(0, sy - 280, W, 280);
    });
    // a huge blood-orange moon hanging in the smoke (sprite; placed in the widest open patch of sky by the terrain pass)
    moonR = U.clamp(Math.min(W, H) * 0.075, 46, 110);
    moonSpr = U.sprite(Math.ceil(moonR * 7.2), (g) => {
      { const mx = 0, my = 0, mr = moonR;
        U.glow(g, mx, my, mr * 3.4, 'rgba(255,90,40,A)', 0.35); U.glow(g, mx, my, mr * 1.8, 'rgba(255,140,70,A)', 0.4);
        const mg = g.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.1, mx, my, mr); mg.addColorStop(0, '#ffb27a'); mg.addColorStop(0.55, '#e8622e'); mg.addColorStop(1, '#a8301a');
        g.fillStyle = mg; U.circle(g, mx, my, mr); g.fill();
        g.save(); U.circle(g, mx, my, mr); g.clip(); const mq = U.rng(31);
        for (let i = 0; i < 9; i++) { const a = mq() * TAU, d = mq() * mr * 0.8, cr = mr * (0.07 + mq() * 0.16), cx = mx + Math.cos(a) * d, cy = my + Math.sin(a) * d; g.fillStyle = 'rgba(120,30,15,.35)'; U.circle(g, cx, cy, cr); g.fill(); g.fillStyle = 'rgba(255,190,140,.18)'; U.circle(g, cx - cr * 0.25, cy - cr * 0.25, cr * 0.6); g.fill(); }
        for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(90,20,15,.22)'; U.ellipse(g, mx + (mq() - 0.5) * mr * 1.4, my + (mq() - 0.5) * mr * 1.2, mr * (0.25 + mq() * 0.3), mr * (0.12 + mq() * 0.15), mq() * 3); g.fill(); }
        const sh = g.createLinearGradient(mx - mr, 0, mx + mr, 0); sh.addColorStop(0, 'rgba(60,5,10,0)'); sh.addColorStop(1, 'rgba(60,5,10,.45)'); g.fillStyle = sh; g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
        g.restore(); }
    });
    clouds = U.cache(1600, 340, (g) => {
      const q = U.rng(12);
      for (let i = 0; i < 52; i++) { const x = 40 + q() * 1520, y = 70 + q() * 190, rr = 40 + q() * 85;
        for (const ox of [-1600, 0, 1600]) U.glow(g, x + ox, y + rr * 0.55, rr * 1.35, 'rgba(255,95,35,A)', 0.3); }
      const q2 = U.rng(12);
      for (let i = 0; i < 52; i++) { const x = 40 + q2() * 1520, y = 70 + q2() * 190, rr = 40 + q2() * 85;
        for (const ox of [-1600, 0, 1600]) U.glow(g, x + ox, y, rr * 1.5, 'rgba(24,8,12,A)', 0.75); }
    }, true);
    seaGrad = null; plates = []; embers = []; ash = [];
  }
  makeBg();

  function buildVolcano() {
    const W = E.w, H = E.h, sy = seaY(), v = volc, k = v.x + 'x' + v.y + 'x' + W + 'x' + H; if (k === volcKey) return; volcKey = k;
    const q = U.rng(77); rivers = [];
    volcCv = U.cache(W, H, (g) => {
      const { x, y, w } = v;
      g.beginPath(); g.moveTo(x - w, sy + 20); g.quadraticCurveTo(x - w * 0.22, sy - (sy - y) * 0.22, x - 44, y); g.lineTo(x - 22, y + 10); g.lineTo(x + 22, y + 10); g.lineTo(x + 44, y); g.quadraticCurveTo(x + w * 0.22, sy - (sy - y) * 0.22, x + w, sy + 20); g.closePath();
      const gr = g.createLinearGradient(0, y, 0, sy); gr.addColorStop(0, '#2a0b0d'); gr.addColorStop(1, '#5c1a12'); g.fillStyle = gr; g.fill();
      g.save(); g.clip(); for (let i = 0; i < 40; i++) { const xx = x + (q() - 0.5) * w * 1.6, yy = y + q() * (sy - y); g.fillStyle = q() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,140,80,.05)'; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 20 + q() * 50, yy + 50 + q() * 60); g.lineTo(xx - 20 - q() * 40, yy + 60 + q() * 60); g.fill(); } g.restore();
      // half-width of the cone at height yy (sampled from the same quadratic as the outline)
      const prof = []; for (let i = 0; i <= 40; i++) { const u = i / 40, iu = 1 - u, px = iu * iu * 44 + 2 * iu * u * (w * 0.22) + u * u * w, py = iu * iu * y + 2 * iu * u * (sy - (sy - y) * 0.22) + u * u * (sy + 20); prof.push([py, px]); }
      const halfW = (yy) => { for (let i = 1; i < prof.length; i++) if (prof[i][0] >= yy) { const [y0, x0] = prof[i - 1], [y1, x1] = prof[i]; return U.lerp(x0, x1, (yy - y0) / Math.max(0.001, y1 - y0)); } return w; };
      for (let i = 0; i < 5; i++) { const dir = i < 2 ? -1 : i > 2 ? 1 : (q() < 0.5 ? -1 : 1), f0 = 0.25 + q() * 0.5, ph = q() * 6, line = [];
        for (let yy = y + 10; yy <= sy + 6; yy += 14) { const hw = halfW(yy), f = U.clamp(f0 + Math.sin((yy - y) * 0.02 + ph) * 0.12 + (i === 2 ? -0.2 : 0), 0.08, 0.86); line.push([x + dir * Math.max(10 + i * 2, hw * f), yy]); }
        rivers.push(line); g.strokeStyle = '#8a2a0c'; g.lineWidth = 5; g.lineJoin = 'round'; U.poly(g, line, false); g.stroke(); g.strokeStyle = '#e0601a'; g.lineWidth = 2; U.poly(g, line, false); g.stroke(); }
    });
  }

  function inPoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function tower(g, x, y) {
    g.fillStyle = '#08040a';
    g.beginPath(); g.moveTo(x - 20, y + 10); g.lineTo(x - 11, y - 110); g.lineTo(x - 16, y - 116); g.lineTo(x - 6, y - 124); g.lineTo(x - 4, y - 150); g.lineTo(x, y - 136); g.lineTo(x + 4, y - 150); g.lineTo(x + 6, y - 124); g.lineTo(x + 16, y - 116); g.lineTo(x + 11, y - 110); g.lineTo(x + 20, y + 10); g.closePath(); g.fill();
    g.fillRect(x - 32, y - 40, 12, 50); g.fillRect(x + 20, y - 52, 12, 62); g.beginPath(); g.moveTo(x - 34, y - 40); g.lineTo(x - 26, y - 56); g.lineTo(x - 18, y - 40); g.fill(); g.beginPath(); g.moveTo(x + 18, y - 52); g.lineTo(x + 26, y - 70); g.lineTo(x + 34, y - 52); g.fill();
    for (const [wx, wy] of [[-4, -96], [2, -70], [-5, -44], [24, -36], [-28, -22]]) { g.fillStyle = '#ff6a1f'; g.fillRect(x + wx, y + wy, 3.5, 6); lights.push({ x: x + wx + 2, y: y + wy + 3, k: 'win', s: wx }); }
    lights.push({ x, y: y - 140, k: 'beacon', s: 0 });
  }

  const terrain = U.terrain(E, (g, icons) => {
    const W = E.w, H = E.h, sy = seaY();
    crags = U.landforms(icons).map((p) => ({ ...p, pts: U.massif(E, p, { shape: 'plateau', lift: 46, padX: 44, spread: 0.18, rough: 1.1 }) }));
    let bx = W * 0.5, bs = -1e9; if (crags.length) for (let x = W * 0.18; x <= W * 0.82; x += 20) { let s = 1e9; for (const c of crags) s = Math.min(s, Math.abs(x - (c.x0 + c.x1) / 2) - (c.x1 - c.x0) / 2); if (s > bs) { bs = s; bx = x; } }
    volc = { x: bx, y: sy - Math.min(H * 0.52, 560), w: Math.min(W * 0.3, 600) }; buildVolcano();
    cracks = []; falls = []; lights = []; isles = [];
    { const q = U.rng(5); for (let i = 0; i < 9; i++) { const x = q() * W; if (crags.some((c) => { const ry = U.ridgeY(c.pts, x); return ry != null && ry < sy; })) continue; const w = 30 + q() * 60, h = 20 + q() * 46; g.fillStyle = '#140b0e'; g.beginPath(); g.moveTo(x - w, sy + 12); g.lineTo(x - w * 0.5, sy - h * 0.6); g.lineTo(x - w * 0.1, sy - h); g.lineTo(x + w * 0.3, sy - h * 0.7); g.lineTo(x + w * 0.8, sy - h * 0.3); g.lineTo(x + w, sy + 12); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,140,60,.5)'; g.lineWidth = 1.5; g.stroke(); const lg = g.createLinearGradient(0, sy - h, 0, sy + 10); lg.addColorStop(0, 'rgba(255,100,30,0)'); lg.addColorStop(1, 'rgba(255,110,30,.6)'); g.fillStyle = lg; g.fill(); } }
    // Determine which crags are tucked inside a taller mountain (those become floating lava rocks, never volcanoes).
    for (const c of crags) { const sm = U.summit(c.pts); c.inner = crags.some((o) => o !== c && inPoly(o.pts, sm[0], sm[1] - 4)); }
    const outer = crags.filter((c) => !c.inner);
    const biggest = outer.reduce((a, c) => (!a || c.icons.length > a.icons.length ? c : a), null);
    // One OUTER icon crag becomes a volcano with a crater (never a hidden/inner floating platform, and never occluded
    // behind another crag). Prefer the second-biggest outer group (biggest keeps the dark tower) with room for a crater.
    const byN = outer.slice().sort((a, b) => b.icons.length - a.icons.length);
    const cand = byN.length > 1 ? byN.filter((c) => c !== biggest) : byN;
    const craterClear = (c) => {
      const L = c.x0 - 52, R = c.x1 + 52, mid = (L + R) / 2, sh = c.y0 - 40, top = Math.max(26, Math.min(sh - 24, sh - 34 - 44 * c.k));
      return !outer.some((o) => o !== c && (inPoly(o.pts, mid, top) || inPoly(o.pts, mid, top + 12)));
    };
    const clearCand = cand.filter(craterClear);
    const vc = clearCand.find((c) => c.y0 >= 150) || clearCand.slice().sort((a, b) => b.y0 - a.y0)[0] || null;
    crater = null; vRivers = [];
    if (vc) {
      const L = vc.x0 - 52, R = vc.x1 + 52, mid = (L + R) / 2, sh = vc.y0 - 40, top = Math.max(26, Math.min(sh - 24, sh - 34 - 44 * vc.k)), cw = Math.max(46, (R - L) * 0.26), Hh = E.h + 12, sp = (Hh - sh) * 0.3;
      vc.pts = [[L - sp, Hh], [L - sp * 0.62, U.lerp(Hh, sh, 0.42)], [L - sp * 0.28, U.lerp(Hh, sh, 0.78)], [L, sh], [L + (R - L) * 0.1, top + 34], [mid - cw - 16, top + 9], [mid - cw, top],
        [mid - cw * 0.55, top + 14], [mid, top + 18], [mid + cw * 0.55, top + 14], [mid + cw, top], [mid + cw + 16, top + 9], [R - (R - L) * 0.1, top + 34], [R, sh], [R + sp * 0.28, U.lerp(Hh, sh, 0.78)], [R + sp * 0.62, U.lerp(Hh, sh, 0.42)], [R + sp, Hh]];
      vc.volcano = true; crater = { x: mid, y: top + 9, w: cw };
    }
    const all = (ctx) => { ctx.beginPath(); for (const c of outer) { c.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } };
    const inAny = (x, y) => outer.some((c) => inPoly(c.pts, x, y));
    volcVisible = !!(volc && !inAny(volc.x, volc.y + 8));
    // Each crag is painted on its own, back to front, with a hot glowing rim, so where crags overlap you can see
    // exactly where one ends and the next begins (they used to melt into one dark mass).
    outer.forEach((c, i) => {
      const depth = outer.length > 1 ? i / (outer.length - 1) : 1, haze = 1 - depth, pts = c.pts, q0 = U.rng(c.seed + 17);
      const mix = (a, b) => 'rgb(' + a.map((v, k) => Math.round(v + (b[k] - v) * haze * 0.8)).join(',') + ')';
      const body = g.createLinearGradient(0, c.y0 - 100, 0, sy); body.addColorStop(0, mix([30, 18, 24], [58, 34, 40])); body.addColorStop(1, mix([18, 11, 15], [44, 24, 28]));
      g.fillStyle = body; U.poly(g, pts); g.fill();
      g.save(); U.poly(g, pts); g.clip();
      for (let k = 0; k < 26 + c.icons.length * 6; k++) { const x = U.lerp(pts[0][0], pts[pts.length - 1][0], q0()), y = U.lerp(c.y0 - 120, H, q0()); g.fillStyle = q0() < 0.45 ? 'rgba(255,200,180,.05)' : 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 + q0() * 60, y + 40 + q0() * 90); g.lineTo(x - 12 - q0() * 44, y + 60 + q0() * 90); g.fill(); }
      for (let y = c.y0 - 80 + q0() * 30; y < sy; y += 34 + q0() * 40) { const tilt = (q0() - 0.5) * 0.12; g.strokeStyle = 'rgba(255,170,130,.08)'; g.lineWidth = 2; g.beginPath(); for (let x = pts[0][0] - 20; x <= pts[pts.length - 1][0] + 20; x += 30) { const yy = y + x * tilt * 0.2 + Math.sin(x * 0.05 + y) * 3; x === pts[0][0] - 20 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
      const sm = U.summit(pts), shd = g.createLinearGradient(pts[0][0], 0, sm[0], 0); shd.addColorStop(0, 'rgba(0,0,0,.35)'); shd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = shd; g.fillRect(pts[0][0] - 10, 0, sm[0] - pts[0][0] + 10, H);
      const ml = g.createRadialGradient(volc ? volc.x : W / 2, sy, 0, volc ? volc.x : W / 2, sy, Math.max(W, H)); ml.addColorStop(0, 'rgba(255,110,60,.12)'); ml.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = ml; g.fillRect(0, 0, W, H);
      const ug = g.createLinearGradient(0, sy - 320, 0, sy + 10); ug.addColorStop(0, 'rgba(255,90,20,0)'); ug.addColorStop(1, 'rgba(255,100,25,.55)'); g.fillStyle = ug; g.fillRect(0, sy - 320, W, 420);
      if (c.volcano && crater) { // the crater: a dark bowl with a lava lake glowing in it
        const { x, y, w } = crater; g.fillStyle = '#0c0507'; U.ellipse(g, x, y + 4, w * 0.95, 12); g.fill();
        const lg = g.createRadialGradient(x, y + 6, 2, x, y + 6, w * 0.8); lg.addColorStop(0, '#ffe08a'); lg.addColorStop(0.45, '#ff8a2a'); lg.addColorStop(1, '#8a1c08'); g.fillStyle = lg; U.ellipse(g, x, y + 7, w * 0.72, 7); g.fill();
      }
      g.restore();
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 5; U.poly(g, pts.slice(1, -1), false); g.stroke();
      g.strokeStyle = `rgba(255,110,40,${0.42 - haze * 0.12})`; g.lineWidth = 6; U.poly(g, pts.slice(1, -1), false); g.stroke();
      g.strokeStyle = `rgba(255,185,110,${0.95 - haze * 0.25})`; g.lineWidth = 2; U.poly(g, pts.slice(1, -1), false); g.stroke();
      // lava streams spilling from the crater lip down both flanks
      if (c.volcano && crater) {
        const edgeX = (y, left) => { let best = null; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1]; if ((ay - y) * (by - y) <= 0 && ay !== by) { const x = U.lerp(ax, bx, (y - ay) / (by - ay)); if (best == null || (left ? x < best : x > best)) best = x; } } return best; };
        for (const left of [true, false]) {
          const line = []; let ok = true;
          for (let y = crater.y + 2; y <= sy + 4; y += 10) { const e = edgeX(y, left); if (e == null) { ok = false; break; } const x = e + (left ? 1 : -1) * (12 + (y - crater.y) * 0.06) + Math.sin(y * 0.04 + (left ? 1 : 3)) * 4; if (U.onIcon(icons, x, y, 12)) { ok = false; break; } line.push([x, y]); }
          if (!ok || line.length < 5) continue;
          vRivers.push(line); g.strokeStyle = '#5a1a0c'; g.lineWidth = 9; U.poly(g, line, false); g.stroke(); g.strokeStyle = '#e0601a'; g.lineWidth = 4.5; U.poly(g, line, false); g.stroke(); g.strokeStyle = '#ffc45a'; g.lineWidth = 1.6; U.poly(g, line, false); g.stroke();
        }
      }
    });
    for (const c of crags) {
      const q = U.rng(c.seed + 3), pts = c.pts;
      if (c.inner) { // a floating chunk of lava rock hovering in front of the cliff: the icons stand on its flat top
        const L = c.x0 - 62, R = c.x1 + 62, T = c.y1 + 66, mx = (L + R) / 2, wd = R - L, dep = Math.max(24, Math.min(U.clamp(70 + wd * 0.3, 80, 170), sy - 60 - T));
        const under = []; const n = Math.max(7, Math.round(wd / 26));
        for (let i = 0; i <= n; i++) { const u = i / n, base = Math.pow(Math.sin(u * Math.PI), 0.8), spike = i % 2 ? 1 : 0.62 + q() * 0.2; under.push([U.lerp(L - 10, R + 10, u) + (i && i < n ? (q() - 0.5) * 10 : 0), T + 6 + dep * base * spike + (i === Math.round(n / 2) ? 22 : 0)]); }
        const tip = under.reduce((a, b) => (b[1] > a[1] ? b : a));
        const body = (ctx) => { ctx.beginPath(); ctx.moveTo(L - 10, T + 4); ctx.lineTo(L + 8, T - 12); ctx.lineTo(R - 8, T - 12); ctx.lineTo(R + 10, T + 4); for (let i = under.length - 1; i >= 0; i--) ctx.lineTo(under[i][0], under[i][1]); ctx.closePath(); };
        g.save(); g.globalCompositeOperation = 'source-over'; U.glow(g, mx, T + dep * 0.6, wd * 0.7, 'rgba(255,90,30,A)', 0.25); g.restore();
        const ug = g.createLinearGradient(0, T, 0, T + dep + 20); ug.addColorStop(0, '#3a2026'); ug.addColorStop(0.55, '#1c0d10'); ug.addColorStop(1, '#5a1c0e'); g.fillStyle = ug; body(g); g.fill();
        g.save(); body(g); g.clip();
        for (let k = 0; k < 10 + n; k++) { const x = U.lerp(L, R, q()), y = T + q() * dep; g.fillStyle = q() < 0.4 ? 'rgba(255,200,180,.06)' : 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + q() * 30, y + 20 + q() * 40); g.lineTo(x - 10 - q() * 24, y + 26 + q() * 40); g.fill(); }
        g.lineJoin = 'round'; for (let k = 0; k < 3 + (n >> 2); k++) { let x = U.lerp(L + 20, R - 20, q()), y = T + 4; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (q() - 0.5) * 18; y += 8 + q() * 12; g.lineTo(x, y); } g.strokeStyle = 'rgba(255,90,20,.45)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#ffc45a'; g.lineWidth = 1.3; g.stroke(); }
        const lg = g.createLinearGradient(0, T + dep * 0.4, 0, T + dep + 20); lg.addColorStop(0, 'rgba(255,110,30,0)'); lg.addColorStop(1, 'rgba(255,120,30,.55)'); g.fillStyle = lg; g.fillRect(L - 20, T, wd + 40, dep + 40);
        g.restore();
        // flat top surface (seen slightly from above) with a hot glowing front lip
        g.fillStyle = '#4a2c30'; g.beginPath(); g.moveTo(L - 10, T + 4); g.lineTo(L + 8, T - 12); g.lineTo(R - 8, T - 12); g.lineTo(R + 10, T + 4); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,170,120,.12)'; g.fillRect(L + 8, T - 12, wd - 16, 4);
        g.strokeStyle = 'rgba(255,110,40,.5)'; g.lineWidth = 5; body(g); g.stroke(); g.strokeStyle = 'rgba(255,190,110,.9)'; g.lineWidth = 1.8; body(g); g.stroke();
        g.strokeStyle = '#ff9a3a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(L - 10, T + 4); g.lineTo(R + 10, T + 4); g.stroke();
        for (const ex of [L + 2, R - 2]) for (let s = 0; s < 3; s++) { const x = ex + (s - 1) * 7 + (q() - 0.5) * 4, h = 8 + q() * 14; g.fillStyle = '#140a0c'; g.beginPath(); g.moveTo(x - 4, T); g.lineTo(x + (q() - 0.5) * 4, T - h); g.lineTo(x + 4, T); g.fill(); }
        isles.push({ x: tip[0], y: tip[1], L, R, T, mx });
        c.pts = [[L - 10, T + 4], [L + 8, T - 12], [R - 8, T - 12], [R + 10, T + 4], ...under.slice().reverse()];
        continue;
      }
      // glowing cracks: every point stays inside the rock
      for (let k = 0; k < 9; k++) { let x = U.lerp(c.x0 - 140, c.x1 + 140, q()), y = U.lerp(c.y0 - 20, sy - 40, q()); if (!inAny(x, y)) continue; const line = [[x, y]]; for (let s2 = 0; s2 < 7; s2++) { x += (q() - 0.5) * 36; y += 12 + q() * 22; if (y > sy || !inAny(x, y)) break; line.push([x, y]); } if (line.length < 3 || line.some(([lx, ly]) => U.onIcon(icons, lx, ly, 8))) continue; cracks.push(line); }
      // a lava fall pours from a notch on the OUTER edge only
      for (const side of (q() < 0.5 ? [3, -4] : [-4, 3])) { const fp = side > 0 ? pts[side] : pts[pts.length + side]; if (!fp || fp[1] > sy - 80) continue; if (outer.some((o) => o !== c && inPoly(o.pts, fp[0] + (side > 0 ? -12 : 12), fp[1] + 6))) continue; let ok = true; for (let y = fp[1]; y < sy; y += 18) if (U.onIcon(icons, fp[0], y, 14) || outer.some((o) => o !== c && inPoly(o.pts, fp[0], y))) { ok = false; break; } if (ok) { const left = side > 0, fy = fp[1] + 12, ph = q() * 6, fw = 12 + q() * 5;
          const edgeX = (y) => { let best = null; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay - y) * (by - y) <= 0 && ay !== by) { const x = U.lerp(ax, bx, (y - ay) / (by - ay)); if (best == null || (left ? x < best : x > best)) best = x; } } return best; };
          const path = []; let fx = null; for (let y = fy; y <= sy + 4; y += 8) { const e = edgeX(y); if (e == null) break; const inward = fw * 1.4 + 10 + (y - fy) * 0.04, wob = Math.sin((y - fy) * 0.03 + ph) * 5; const x = left ? e + inward + wob : e - inward + wob; if (fx == null) fx = x; path.push([x, y]); }
          if (path.length > 6 && path.every(([x, y]) => inPoly(pts, x - fw * 0.8, y) && inPoly(pts, x + fw * 0.8, y) || y > sy - 10)) {
            // glowing fissure the lava wells out of
            g.strokeStyle = '#0a0406'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 14, fy - 6); g.lineTo(fx - 5, fy - 1); g.lineTo(fx + 3, fy - 7); g.lineTo(fx + 13, fy - 2); g.stroke(); g.strokeStyle = '#ff8a2a'; g.lineWidth = 2; g.stroke();
            falls.push({ x: fx, y: fy, w: fw, path, ph }); break; } } }
      const sm = U.summit(pts);
      if (c.volcano) { /* crater, no spikes */ }
      else if (c === biggest) tower(g, sm[0], sm[1] + 8);
      else for (let i = 0; i < 6; i++) { const x = sm[0] + (q() - 0.5) * 60, y = U.ridgeY(pts, x) ?? sm[1]; g.fillStyle = '#0a0608'; g.beginPath(); g.moveTo(x - 5, y + 4); g.lineTo(x + (q() - 0.5) * 6, y - 12 - q() * 22); g.lineTo(x + 5, y + 4); g.fill(); g.strokeStyle = 'rgba(255,120,60,.35)'; g.lineWidth = 1; g.stroke(); }
    }
    // small free-floating rock islets drifting in the open sky between the crags (drawn behind them)
    { // moon: the patch of sky with the most room above the crags, away from the volcano plume and icons
      const topAt = (x) => { let y = sy; for (const c of outer) { const ry = U.ridgeY(c.pts, x); if (ry != null) y = Math.min(y, ry); } return y; };
      const my = Math.max(moonR + 34, H * 0.15); let best = -1e9; moon = { x: W * 0.8, y: my };
      for (let x = moonR + 40; x <= W - moonR - 40; x += 16) {
        let room = 1e9; for (let dx = -moonR - 20; dx <= moonR + 20; dx += 10) room = Math.min(room, topAt(x + dx) - (my + moonR));
        if (volc && Math.abs(x - volc.x) < moonR + 140) room -= 400;
        if (U.onIcon(icons, x, my, moonR)) room -= 300;
        const score = Math.min(room, 160) + (x > W * 0.55 ? 20 : 0);
        if (score > best) { best = score; moon = { x, y: my }; }
      } }
    skyIsles = []; { const q = U.rng(91), tries = 80;
      for (let i = 0; i < tries && skyIsles.length < 4; i++) {
        const x = 80 + q() * (W - 160), y = 90 + q() * (sy - 330), s = 0.6 + q() * 0.7;
        const hw = 80 * s;
        if (y < 60 || U.onIcon(icons, x, y, 90) || [[0, -30], [-hw, 0], [hw, 0], [0, 0], [-hw * 0.5, 70 * s], [hw * 0.5, 70 * s], [0, 100 * s]].some(([dx, dy]) => inAny(x + dx, y + dy)) || U.dist(x, y, moon.x, moon.y) < moonR + hw + 30 || skyIsles.some((o) => U.dist(o.x, o.y, x, y) < 220) || (volc && Math.abs(x - volc.x) < 200 && y > volc.y - 200)) continue;
        skyIsles.push({ x, y, s, ph: q() * 6, spr: isleSprite(((q() * 1e6) | 0), s) });
      } }
    // jagged rocks and broken basalt slabs sticking out of the lava sea (drawn over the sea, bases submerged)
    seaRocks = []; { const q = U.rng(23), n = Math.round(W / 260);
      for (let i = 0; i < n * 3 && seaRocks.length < n; i++) {
        const x = 30 + q() * (W - 60), y = sy + 10 + q() * 34, k = 0.55 + (y - sy) / 44 * 0.6, h = (30 + q() * 60) * k, w = (22 + q() * 40) * k;
        if (U.onIcon(icons, x, y - h, 20) || seaRocks.some((o) => Math.abs(o.x - x) < (o.w + w) * 0.8)) continue;
        const pts = [[x - w, y + 4]], m = 3 + ((q() * 3) | 0);
        for (let j = 1; j <= m; j++) { const u = j / (m + 1); pts.push([x - w + u * w * 2 + (q() - 0.5) * w * 0.3, y - h * (j % 2 ? 0.55 + q() * 0.45 : 0.25 + q() * 0.35)]); }
        pts.push([x + w, y + 4]);
        seaRocks.push({ x, y, w, h, pts, slab: q() < 0.4 });
      }
      seaRocks.sort((a, b) => a.y - b.y); }
  });

  function isleSprite(seed, s) {
    const q = U.rng(seed), w = 70 * s, d = 60 * s + q() * 30 * s;
    return { w, d, c: U.cache(Math.ceil(w * 2 + 40), Math.ceil(d + 60), (g) => {
      g.translate(w + 20, 22);
      const under = []; const n = 7; for (let i = 0; i <= n; i++) { const u = i / n; under.push([U.lerp(-w, w, u) + (i && i < n ? (q() - 0.5) * 8 : 0), 6 + d * Math.pow(Math.sin(u * Math.PI), 0.8) * (i % 2 ? 1 : 0.6 + q() * 0.2)]); }
      const path = () => { g.beginPath(); g.moveTo(-w, 4); g.lineTo(-w + 10, -8); g.lineTo(w - 10, -8); g.lineTo(w, 4); for (let i = under.length - 1; i >= 0; i--) g.lineTo(under[i][0], under[i][1]); g.closePath(); };
      const gr = g.createLinearGradient(0, -8, 0, d + 10); gr.addColorStop(0, '#3a1e24'); gr.addColorStop(0.6, '#1a0b0e'); gr.addColorStop(1, '#6a220e'); g.fillStyle = gr; path(); g.fill();
      g.save(); path(); g.clip(); g.strokeStyle = 'rgba(255,150,60,.8)'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { let x = (q() - 0.5) * w, y = 0; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (q() - 0.5) * 12; y += 6 + q() * 8; g.lineTo(x, y); } g.stroke(); } g.restore();
      g.fillStyle = '#4c2a2e'; g.beginPath(); g.moveTo(-w, 4); g.lineTo(-w + 10, -8); g.lineTo(w - 10, -8); g.lineTo(w, 4); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,170,90,.75)'; g.lineWidth = 1.5; path(); g.stroke();
      for (let k = 0; k < 4; k++) { const x = (q() - 0.5) * w * 1.6, h = 6 + q() * 14 * s; g.fillStyle = '#120809'; g.beginPath(); g.moveTo(x - 3, -4); g.lineTo(x, -4 - h); g.lineTo(x + 3, -4); g.fill(); }
      if (q() < 0.6) { g.fillStyle = '#2a1214'; g.fillRect(-4, -26 * s, 8, 20 * s); g.fillStyle = '#ff8a2a'; g.fillRect(-1.5, -22 * s, 3, 4); }
    }) };
  }

  function spawnEmber(atSea) { const sy = seaY(); return { x: Math.random() * E.w, y: atSea ? sy + Math.random() * 30 : Math.random() * E.h, vy: -U.rand(18, 55), ph: Math.random() * 6, s: U.rand(1, 2.4), life: 1 }; }

  function update(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, sy = seaY(); quipCool -= dt;
    terrain.tick();
    if (!embers.length) { embers = Array.from({ length: Math.round(W * H / 9000) }, () => spawnEmber(false)); ash = Array.from({ length: Math.round(W * H / 26000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(8, 20), ph: Math.random() * 6 })); }
    if (!plates.length) plates = Array.from({ length: Math.round(W / 70) }, () => ({ x: Math.random() * W, y: sy + 10 + Math.random() * 54, r: U.rand(10, 30), v: U.rand(4, 12), seed: (Math.random() * 1e6) | 0 }));
    for (const e of embers) { e.y += e.vy * dt; e.x += Math.sin(t * 1.3 + e.ph) * 14 * dt + 6 * dt; if (m.power > 0.3 && Math.hypot(e.x - m.x, e.y - m.y) < 70) e.life -= dt * 4; if (e.y < -10 || e.life <= 0) Object.assign(e, spawnEmber(true)); }
    for (const a of ash) { a.y += a.v * dt; a.x += Math.sin(t * 0.6 + a.ph) * 10 * dt; if (a.y > H) { a.y = -5; a.x = Math.random() * W; } }
    for (const p of plates) { p.x += p.v * dt; if (p.x > W + 40) p.x = -40; }
    // --- lava critters
    if (!slugs.length) slugs = Array.from({ length: Math.max(2, Math.round(W / 650)) }, () => ({ x: Math.random() * W, d: Math.random(), dir: Math.random() < 0.5 ? -1 : 1, v: U.rand(9, 16), ph: Math.random() * 6, scared: 0 }));
    if (!magmites.length) magmites = Array.from({ length: Math.max(1, Math.round(W / 900)) }, () => ({ x: Math.random() * W, d: Math.random(), v: U.rand(5, 10), out: 0, outT: U.rand(2, 8), blink: 0 }));
    for (const s of slugs) {
      s.ph += dt * (s.scared > 0 ? 9 : 3); s.scared = Math.max(0, s.scared - dt);
      if (m.power > 0.3 && U.dist(m.x, m.y, s.x, sy + 10 + s.d * 26) < 90 && s.scared <= 0) { s.dir = s.x > m.x ? 1 : -1; s.scared = 2.5; if (quipCool < 0) { E.say(s.x, sy - 14, U.pick(['ICE?! in THIS economy?', 'cold! cold! cold!', 'take that frost orb back to Narnia', 'I am 90% magma and 100% offended']), 2.2); quipCool = 6; } }
      s.x += s.dir * s.v * (s.scared > 0 ? 4 : 1) * dt; if (s.x < -30) { s.x = -30; s.dir = 1; } if (s.x > W + 30) { s.x = W + 30; s.dir = -1; }
      if (quipCool < 0 && Math.random() < dt * 0.012) { E.say(s.x, sy - 14, U.pick(['slow? I am pacing myself for eternity', 'I leave a trail of excellence. and slag.', 'technically I am a very hot snail', 'my shell melted in 1994. never looked back']), 2.6); quipCool = 9; }
    }
    for (const mg of magmites) {
      mg.x += mg.v * dt; if (mg.x > W + 60) mg.x = -60; mg.outT -= dt; mg.blink -= dt; if (mg.blink < -U.rand(2, 5)) mg.blink = 0.15;
      if (mg.outT < 0) { mg.outT = U.rand(4, 10); mg.want = !mg.want; if (mg.want && quipCool < 0 && Math.random() < 0.35) { E.say(mg.x, sy - 16, U.pick(["I'm not a rock. I just have rock energy.", 'drifting. professionally.', 'is this the express lane?']), 2.6); quipCool = 9; } }
      if (m.power > 0.3 && U.dist(m.x, m.y, mg.x, sy + 12) < 100) mg.want = false;
      mg.out = U.clamp(mg.out + (mg.want ? dt : -dt * 2), 0, 1);
    }
    fishT -= dt; if (fishT < 0) { fishT = U.rand(5, 12); const x0 = U.rand(W * 0.05, W * 0.9), dir = Math.random() < 0.5 ? -1 : 1; fishes.push({ x0, x1: x0 + dir * U.rand(70, 150), h: U.rand(50, 120), t: 0, dur: U.rand(1.1, 1.5) }); for (let k = 0; k < 10; k++) sparks.push({ x: x0, y: sy, vx: U.rand(-60, 60), vy: -U.rand(60, 180), t: 0.2 }); }
    for (let i = fishes.length - 1; i >= 0; i--) { const f = fishes[i]; f.t += dt; if (f.t > f.dur) { for (let k = 0; k < 10; k++) sparks.push({ x: f.x1, y: sy, vx: U.rand(-60, 60), vy: -U.rand(60, 160), t: 0.2 }); fishes.splice(i, 1); } }
    golemT -= dt; if (golemT < 0 && !golem) { golemT = U.rand(45, 80); let gx = null; for (let k = 0; k < 20; k++) { const x = U.rand(80, W - 80); if (!U.onIcon(liveIcons(), x, sy - 80, 60) && !U.onIcon(liveIcons(), x, sy - 140, 60)) { gx = x; break; } } if (gx != null) golem = { x: gx, t: 0, dur: 10, said: false, dir: Math.random() < 0.5 ? -1 : 1 }; }
    if (golem) { golem.t += dt; if (!golem.said && golem.t > 2.6 && quipCool < 0) { golem.said = true; quipCool = 7; E.say(golem.x, sy - 150, U.pick(['just came up to check the icons are still there', 'sorry, wrong desktop', 'who keeps clicking the volcano?', 'I was promised a jacuzzi']), 3); } if (golem.t > golem.dur) golem = null; }
    for (const is of isles) if (Math.random() < dt * 0.9) drips.push({ x: is.x + U.rand(-4, 4), y: is.y, vy: 0 });
    for (const si of skyIsles) if (Math.random() < dt * 0.4) drips.push({ x: si.x + U.rand(-3, 3), y: si.y + si.spr.d + Math.sin(t * 0.8 + si.ph) * 6, vy: 0, behind: true });
    for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i]; d.vy += 520 * dt; d.y += d.vy * dt; if (d.y > sy) { for (let k = 0; k < 4; k++) sparks.push({ x: d.x, y: sy, vx: U.rand(-40, 40), vy: -U.rand(40, 110), t: 0.4 }); drips.splice(i, 1); } }
    eruptT -= dt; if (eruptT < 0) { eruptT = U.rand(28, 50); erupting = 4.5; if (volc && quipCool < 0) { E.say(volc.x, volc.y - 40, U.pick(['scheduled eruption. we apologise for the inconvenience.', 'the mountain had a lot to get off its chest', 'forecast: 1200 °C with a chance of boulders', 'dormant? I was just resting my eyes', 'is it hot in here or is that your GPU?']), 3); quipCool = 8; } }
    erupting = Math.max(0, erupting - dt);
    craterT -= dt; if (crater && craterT < 0) { craterT = erupting > 0 ? 0.06 : 0.3; plume.push({ x: crater.x + U.rand(-crater.w * 0.4, crater.w * 0.4), y: crater.y, r: U.rand(10, 18), vx: U.rand(3, 10), vy: -U.rand(22, 40) * (erupting > 0 ? 2 : 1), t: 0, front: true }); }
    if (erupting > 0 && crater) for (let k = 0; k < 3; k++) fount.push({ x: crater.x + U.rand(-crater.w * 0.4, crater.w * 0.4), y: crater.y + 4, vx: U.rand(-90, 90), vy: -U.rand(200, 430), t: 0, behind: false });
    plumeT -= dt; if (volc && volcVisible && plumeT < 0) { plumeT = erupting > 0 ? 0.05 : 0.22; plume.push({ x: volc.x + U.rand(-14, 14), y: volc.y, r: U.rand(14, 24), vx: U.rand(4, 14), vy: -U.rand(26, 46) * (erupting > 0 ? 2 : 1), t: 0, front: false }); }
    for (let i = plume.length - 1; i >= 0; i--) { const p = plume[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 1 - dt * 0.15; p.r += dt * 9; if (p.t > 11 || p.y < -100) plume.splice(i, 1); }
    if (erupting > 0 && volc && volcVisible) for (let k = 0; k < 4; k++) fount.push({ x: volc.x + U.rand(-10, 10), y: volc.y + 4, vx: U.rand(-110, 110), vy: -U.rand(220, 520), t: 0, behind: true });
    for (let i = fount.length - 1; i >= 0; i--) { const f = fount[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 330 * dt; if (f.t > 3.2 || f.y > sy) fount.splice(i, 1); }
    for (let i = bombs.length - 1; i >= 0; i--) { const b = bombs[i]; b.t += dt; if (b.t < 0) continue; const u = b.t / b.dur; if (u >= 1) { for (let k = 0; k < 22; k++) { const a = Math.random() * TAU, v = U.rand(40, 220); sparks.push({ x: b.x1, y: b.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0 }); } scorch.push({ x: b.x1, y: b.y1, t: 0 }); bombs.splice(i, 1); continue; } b.x = U.lerp(b.x0, b.x1, u); b.y = U.lerp(b.y0, b.y1, u) - Math.sin(u * Math.PI) * b.h; }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt; if (s.t > 1.2) sparks.splice(i, 1); }
    for (let i = scorch.length - 1; i >= 0; i--) { scorch[i].t += dt; if (scorch[i].t > 6) scorch.splice(i, 1); }
    if (Math.random() < dt * 2.5) bubbles.push({ x: Math.random() * W, y: sy + 14 + Math.random() * 50, t: 0, r: U.rand(4, 10) });
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t += dt; if (b.t > 1.4) { for (let k = 0; k < 5; k++) sparks.push({ x: b.x, y: b.y, vx: U.rand(-40, 40), vy: -U.rand(60, 140), t: 0.5 }); bubbles.splice(i, 1); } }
    frostT -= dt; if (m.power > 0.3 && m.y > sy - 90 && frostT < 0) { frostT = 0.04; frost.push({ x: m.x + U.rand(-20, 20), y: U.clamp(m.y, sy + 8, H - (E.safeBottom || 0) - 6) + U.rand(-8, 8), r: U.rand(12, 26), t: 0, seed: (Math.random() * 1e6) | 0 }); }
    for (let i = frost.length - 1; i >= 0; i--) { frost[i].t += dt; if (frost[i].t > 6) frost.splice(i, 1); }
    serpT -= dt; if (serpT < 0 && !serpent) { serpT = U.rand(16, 28); const x0 = U.rand(W * 0.1, W * 0.75); serpent = { x0, x1: x0 + U.rand(260, 420) * (Math.random() < 0.5 ? 1 : -1), h: U.rand(150, 230), t: 0, dur: 3.4, said: false }; }
    if (serpent) { serpent.t += dt; if (!serpent.said && serpent.t > 1.2 && quipCool < 0) { E.say(U.lerp(serpent.x0, serpent.x1, 0.5), sy - serpent.h - 20, U.pick(['swimming? no. marinating.', 'come on in, the lava is lovely', 'I shed my skin. it melted.', 'just commuting. mind the splash.']), 2); serpent.said = true; quipCool = 6; } if (serpent.t > serpent.dur + 1.2) serpent = null; }
    dragT -= dt; if (dragT < 0 && !dragon) { dragT = U.rand(30, 55); const dir = Math.random() < 0.5 ? 1 : -1; dragon = { x: dir > 0 ? -220 : W + 220, y: U.rand(H * 0.1, H * 0.3), dir, ph: 0 }; }
    if (dragon) { dragon.x += dragon.dir * 190 * dt; dragon.ph += dt * 5; dragon.y += Math.sin(t * 0.8) * 12 * dt; if (dragon.x < -300 || dragon.x > W + 300) dragon = null; }
  }

  function drawDragon(g, d) {
    const f = Math.sin(d.ph); g.save(); g.translate(d.x, d.y); g.scale(d.dir * 1.3, 1.3);
    g.fillStyle = '#140607'; g.strokeStyle = 'rgba(255,110,50,.55)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-10, -2); g.lineTo(-30, -26 - f * 34); g.lineTo(-48, -20 - f * 40); g.lineTo(-44, -8 - f * 20); g.lineTo(-66, -12 - f * 30); g.lineTo(-40, 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-80, 6, -104, -6 + Math.sin(d.ph * 0.7) * 8); g.lineTo(-100, 2); g.quadraticCurveTo(-78, 12, -40, 6); g.fill();
    U.ellipse(g, -14, 2, 30, 9); g.fill(); g.beginPath(); g.moveTo(10, -2); g.quadraticCurveTo(26, -12, 36, -10); g.lineTo(48, -8); g.lineTo(36, -2); g.quadraticCurveTo(24, 2, 10, 8); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(34, -10); g.lineTo(30, -20); g.lineTo(38, -12); g.fill();
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, -16 - f * 26); g.lineTo(-4, -30 - f * 34); g.lineTo(-12, -14 - f * 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffb84a'; g.fillRect(38, -10, 2.5, 2); g.restore();
  }

  function drawCritters(g, sy, wave) {
    const t = E.time;
    // magmites: rock-shelled lava turtles drifting with the flow, peeking out now and then
    for (const mg of magmites) { const y = sy + 12 + mg.d * 24 + wave(mg.x) * 0.5, k = 0.8 + mg.d * 0.4; g.save(); g.translate(mg.x, y); g.scale(k, k);
      if (mg.out > 0) { const hx = 22 + mg.out * 10, hy = -6 - mg.out * 4; g.fillStyle = '#6a1c0c'; U.ellipse(g, hx - 6, hy + 4, 8, 5); g.fill(); g.fillStyle = '#8a2a10'; U.ellipse(g, hx, hy, 9, 7); g.fill(); g.fillStyle = mg.blink > 0 ? '#8a2a10' : '#ffe27a'; U.ellipse(g, hx + 3, hy - 2, 2.4, mg.blink > 0 ? 0.5 : 2.4); g.fill(); g.fillStyle = 'rgba(255,200,90,.7)'; g.fillRect(hx + 2, hy + 3, 6, 1.4); }
      g.fillStyle = '#241012'; g.beginPath(); g.moveTo(-30, 2); g.quadraticCurveTo(-26, -22, 0, -24); g.quadraticCurveTo(26, -22, 30, 2); g.closePath(); g.fill();
      g.strokeStyle = '#ff8a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-18, -2); g.lineTo(-10, -16); g.lineTo(4, -18); g.lineTo(14, -8); g.lineTo(20, -1); g.moveTo(-10, -16); g.lineTo(-4, -2); g.moveTo(4, -18); g.lineTo(6, -2); g.stroke();
      for (const sx of [-14, 2, 16]) { g.fillStyle = '#140809'; g.beginPath(); g.moveTo(sx - 4, -18 + Math.abs(sx) * 0.3); g.lineTo(sx, -30 + Math.abs(sx) * 0.4); g.lineTo(sx + 4, -18 + Math.abs(sx) * 0.3); g.fill(); }
      g.fillStyle = 'rgba(255,200,90,.85)'; U.ellipse(g, 0, 3, 32, 3.5); g.fill(); g.restore(); }
    // lava slugs: crusty glowing slugs with eye stalks, crawling on the crust
    for (const s of slugs) { const y = sy + 8 + s.d * 26 + wave(s.x) * 0.5, k = 0.8 + s.d * 0.45, st = Math.sin(s.ph) * 0.12; g.save(); g.translate(s.x, y); g.scale(s.dir * k, k);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -4, 34, 'rgba(255,150,40,A)', 0.4); g.restore();
      g.fillStyle = '#ffb340'; g.beginPath(); g.moveTo(-26 * (1 + st), 2); g.quadraticCurveTo(-20, -10, 0, -12); g.quadraticCurveTo(16, -13, 22, -6); g.quadraticCurveTo(28, 0, 24, 2); g.closePath(); g.fill();
      g.fillStyle = '#4a1a10'; for (const [px, py, r] of [[-14, -6, 4], [-4, -9, 3.5], [6, -9, 3], [14, -7, 2.4], [-20, -2, 2.6]]) { U.ellipse(g, px * (1 + st * 0.5), py, r, r * 0.7); g.fill(); }
      g.fillStyle = '#fff0b0'; U.ellipse(g, 2, 0, 22, 1.6); g.fill();
      g.strokeStyle = '#ff9a32'; g.lineWidth = 2; g.lineCap = 'round'; for (const [ex, ey] of [[26, -20], [32, -16]]) { const wx = ex + Math.sin(t * 2 + ex) * 2; g.beginPath(); g.moveTo(20, -8); g.quadraticCurveTo(22, -14, wx, ey); g.stroke(); g.fillStyle = '#2a0a06'; U.circle(g, wx, ey, 2.6); g.fill(); g.fillStyle = '#ffe27a'; U.circle(g, wx + 0.8, ey - 0.6, 1); g.fill(); }
      g.restore(); }
    // jagged rocks and broken slabs jutting out of the lava
    for (const r of seaRocks) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, r.x, r.y, r.w * 1.6, 'rgba(255,130,40,A)', 0.45); g.restore();
      g.fillStyle = r.slab ? '#2e1a1e' : '#22110f'; U.poly(g, r.pts); g.fill();
      g.fillStyle = 'rgba(255,110,30,.35)'; g.beginPath(); g.rect(r.x - r.w - 2, r.y - r.h * 0.3, r.w * 2 + 4, r.h * 0.3 + 6); g.save(); U.poly(g, r.pts); g.clip(); g.fillRect(r.x - r.w - 2, r.y - r.h * 0.3, r.w * 2 + 4, r.h * 0.3 + 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(r.x, r.y - r.h); g.lineTo(r.x + r.w, r.y + 4); g.lineTo(r.x, r.y + 4); g.fill(); g.restore();
      g.strokeStyle = 'rgba(255,170,90,.75)'; g.lineWidth = 1.4; g.lineJoin = 'round'; U.poly(g, r.pts.slice(0, -1), false); g.stroke();
      if (r.slab) { g.strokeStyle = 'rgba(255,140,50,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(r.x - r.w * 0.3, r.y - r.h * 0.2); g.lineTo(r.x, r.y - r.h * 0.4); g.lineTo(r.x + r.w * 0.2, r.y - r.h * 0.1); g.stroke(); }
      g.fillStyle = '#ffb340'; U.ellipse(g, r.x, r.y + 3, r.w * 1.1, 4 + Math.sin(t * 2 + r.x) * 0.8); g.fill(); g.fillStyle = '#ffe9a0'; U.ellipse(g, r.x, r.y + 2, r.w * 0.8, 1.4); g.fill(); }
    // leaping lava fish
    for (const f of fishes) { const u = f.t / f.dur, x = U.lerp(f.x0, f.x1, u), y = sy - Math.sin(u * Math.PI) * f.h, vx = f.x1 - f.x0, vy = -Math.cos(u * Math.PI) * f.h * Math.PI, a = Math.atan2(vy, vx);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, 22, 'rgba(255,140,40,A)', 0.6); g.restore();
      g.save(); g.translate(x, y); g.rotate(a); if (vx < 0) g.scale(1, -1); g.fillStyle = '#ff7a22'; U.ellipse(g, 0, 0, 12, 5); g.fill(); g.fillStyle = '#ffd36b'; U.ellipse(g, 2, 1, 7, 2); g.fill(); g.fillStyle = '#c23a10'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-18, -6); g.lineTo(-17, 6); g.fill(); g.beginPath(); g.moveTo(-2, -4); g.lineTo(4, -9); g.lineTo(6, -4); g.fill(); g.fillStyle = '#1a0606'; U.circle(g, 7, -1.5, 1.4); g.fill(); g.restore(); }
    // a magma golem rises out of the sea, has a look around, sinks back
    if (golem) { const gm = golem, up = U.smooth(U.clamp(Math.min(gm.t / 2.2, (gm.dur - gm.t) / 2.2), 0, 1)), rise = up * 150, x = gm.x, look = Math.sin(gm.t * 0.9) * 6;
      g.save(); g.beginPath(); g.rect(x - 130, sy - 260, 260, 264); g.clip(); g.translate(x, sy + 150 - rise);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -60, 120, 'rgba(255,110,30,A)', 0.45); g.restore();
      g.fillStyle = '#2a1214'; g.beginPath(); g.moveTo(-70, 20); g.quadraticCurveTo(-78, -60, -46, -86); g.lineTo(-24, -96); g.quadraticCurveTo(0, -102, 24, -96); g.lineTo(46, -86); g.quadraticCurveTo(78, -60, 70, 20); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-26 + look, -92); g.quadraticCurveTo(-30 + look, -140, look, -146); g.quadraticCurveTo(30 + look, -140, 26 + look, -92); g.closePath(); g.fill();
      g.strokeStyle = '#ff8a2a'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-50, -70); g.lineTo(-30, -50); g.lineTo(-36, -20); g.moveTo(40, -76); g.lineTo(28, -40); g.lineTo(44, -10); g.moveTo(-6 + look, -138); g.lineTo(-2 + look, -118); g.lineTo(-10 + look, -100); g.stroke();
      g.strokeStyle = '#ffd36b'; g.lineWidth = 1.2; g.stroke();
      for (const sx of [-60, -40, 40, 60]) { g.fillStyle = '#160809'; g.beginPath(); g.moveTo(sx - 7, -76 + Math.abs(sx) * 0.1); g.lineTo(sx * 1.1, -104 + Math.abs(sx) * 0.3); g.lineTo(sx + 7, -76 + Math.abs(sx) * 0.1); g.fill(); }
      const blink = (gm.t % 3.3) < 0.12; g.fillStyle = '#fff2a0'; for (const ex of [-10, 10]) { U.ellipse(g, ex + look * 1.4, -122, 5, blink ? 0.6 : 3.4); g.fill(); }
      g.save(); g.globalCompositeOperation = 'lighter'; for (const ex of [-10, 10]) U.glow(g, ex + look * 1.4, -122, 14, 'rgba(255,220,120,A)', 0.7); g.restore();
      g.fillStyle = '#ff9a32'; g.fillRect(-12 + look, -106, 24, 2.5);
      g.restore();
      g.fillStyle = '#ffd36b'; U.ellipse(g, x, sy + 2, 80 * up + 4, 5); g.fill(); if (Math.random() < 0.4 * up) sparks.push({ x: x + U.rand(-70, 70), y: sy, vx: U.rand(-40, 40), vy: -U.rand(60, 140), t: 0.3 }); }
  }

  function draw(g) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, sy = seaY();
    g.drawImage(bg, 0, 0, W, H);
    const ox = (t * 7) % 1600; g.globalAlpha = 0.95; for (let x = -ox; x < W; x += 1600) g.drawImage(clouds, x, -40, 1600, 340); const ox2 = (t * 3) % 1600; g.globalAlpha = 0.55; for (let x = -ox2 - 700; x < W; x += 1600) g.drawImage(clouds, x, H * 0.12, 1600, 300); g.globalAlpha = 1;
    if (moonSpr) { const s = Math.ceil(moonR * 7.2); g.drawImage(moonSpr, moon.x - s / 2, moon.y - s / 2, s, s); }
    for (const p of plume) if (!p.front) { const a = U.clamp(1 - p.t / 11, 0, 1); g.fillStyle = `rgba(40,22,26,${0.55 * a})`; U.circle(g, p.x, p.y, p.r); g.fill(); }
    if (volcCv) g.drawImage(volcCv, 0, 0, W, H);
    if (volc) {
      g.save(); g.globalCompositeOperation = 'lighter';
      U.glow(g, volc.x, volc.y + 6, 110 + erupting * 30, 'rgba(255,130,40,A)', 0.55 + Math.sin(t * 2) * 0.1 + erupting * 0.08);
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const ln of rivers) { g.strokeStyle = `rgba(255,120,30,${0.35 + Math.sin(t * 1.7 + ln[0][0]) * 0.12})`; g.lineWidth = 7; U.poly(g, ln, false); g.stroke(); }
      g.restore();
    }
    g.fillStyle = 'rgba(255,170,60,.9)'; for (const f2 of fount) if (f2.behind) g.fillRect(f2.x - 2, f2.y - 2, 4, 4);
    for (const si of skyIsles) { const by = si.y + Math.sin(t * 0.8 + si.ph) * 6; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, si.x, by + si.spr.d * 0.7, si.spr.w * 1.1, 'rgba(255,90,30,A)', 0.22); g.restore(); g.drawImage(si.spr.c, si.x - si.spr.w - 20, by - 22); }
    g.fillStyle = '#ffb347'; for (const d of drips) if (d.behind) g.fillRect(d.x - 1.3, d.y - 4, 2.6, 6);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    for (const p of plume) if (p.front) { const a = U.clamp(1 - p.t / 11, 0, 1); g.fillStyle = `rgba(40,22,26,${0.55 * a})`; U.circle(g, p.x, p.y, p.r); g.fill(); }
    for (const is of isles) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, is.x, is.y, 26 + Math.sin(t * 3 + is.x) * 4, 'rgba(255,140,40,A)', 0.6); g.restore(); }
    for (const d of drips) if (!d.behind) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, d.x, d.y, 9, 'rgba(255,140,40,A)', 0.7); g.restore(); g.fillStyle = '#ffd36b'; U.ellipse(g, d.x, d.y, 2.2, 3.6); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
    for (let i = 0; i < cracks.length; i++) { const p = 0.55 + Math.sin(t * 1.4 + i * 1.7) * 0.35; g.strokeStyle = `rgba(255,90,20,${0.35 * p})`; g.lineWidth = 6; U.poly(g, cracks[i], false); g.stroke(); g.strokeStyle = `rgba(255,200,90,${0.85 * p})`; g.lineWidth = 1.6; U.poly(g, cracks[i], false); g.stroke(); }
    if (crater) { U.glow(g, crater.x, crater.y + 4, crater.w * 1.6 + erupting * 20, 'rgba(255,120,30,A)', 0.5 + Math.sin(t * 2.3) * 0.12 + erupting * 0.1); for (const ln of vRivers) { g.strokeStyle = `rgba(255,140,40,${0.3 + Math.sin(t * 1.9 + ln[0][0]) * 0.12})`; g.lineWidth = 9; U.poly(g, ln, false); g.stroke(); } }
    for (const l of lights) { const f = 0.8 + Math.sin(t * 7 + l.s) * 0.12; if (l.k === 'beacon') { U.glow(g, l.x, l.y, 70 + Math.sin(t * 2.2) * 10, 'rgba(255,90,20,A)', 0.8); U.glow(g, l.x, l.y, 22, 'rgba(255,230,140,A)', 0.9); } else U.glow(g, l.x, l.y, 18, 'rgba(255,110,30,A)', 0.6 * f); }
    g.restore();
    for (const f of falls) {
      const P = f.path, end = P[P.length - 1], n = P.length;
      const ribbon = (k, jit) => { g.beginPath(); for (let i = 0; i < n; i++) { const u = i / (n - 1), hw = f.w * (0.35 + u * 0.75) * k + Math.sin(i * 1.7 + f.ph) * jit; i ? g.lineTo(P[i][0] - hw, P[i][1]) : g.moveTo(P[i][0] - hw * 0.4, P[i][1]); } for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), hw = f.w * (0.35 + u * 0.75) * k + Math.cos(i * 1.3 + f.ph) * jit; g.lineTo(P[i][0] + (i ? hw : hw * 0.4), P[i][1]); } g.closePath(); };
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, f.x, f.y, 30, 'rgba(255,120,30,A)', 0.6); for (let i = 0; i < n; i += 6) U.glow(g, P[i][0], P[i][1], 20 + i * 0.6, 'rgba(255,100,25,A)', 0.18); U.glow(g, end[0], sy, 56, 'rgba(255,170,60,A)', 0.5); g.restore();
      g.fillStyle = '#5a1a0c'; ribbon(1.15, 2.5); g.fill();
      g.fillStyle = '#d8461a'; ribbon(0.85, 1.5); g.fill();
      g.fillStyle = '#ff9a32'; ribbon(0.5, 1); g.fill();
      g.save(); g.lineCap = 'round'; g.setLineDash([18, 30]); g.lineDashOffset = -t * 60; g.strokeStyle = 'rgba(255,240,170,.85)'; g.lineWidth = 2.2; U.poly(g, P, false); g.stroke(); g.setLineDash([8, 40]); g.lineDashOffset = -t * 45 + 13; g.strokeStyle = 'rgba(255,220,140,.6)'; g.lineWidth = 1.5; U.poly(g, P.map(([x, y], i) => [x + f.w * 0.3 * (i / n), y]), false); g.stroke(); g.restore();
      g.fillStyle = '#ffd36b'; for (let k = 0; k < 4; k++) { const a = t * 3 + k * 1.6; U.ellipse(g, end[0] + Math.sin(a) * f.w * 0.9, sy + 2, 6 + (k % 2) * 3, 2.4); g.fill(); }
      if (Math.random() < 0.3) sparks.push({ x: f.path[f.path.length - 1][0] + U.rand(-8, 8), y: sy, vx: U.rand(-50, 50), vy: -U.rand(60, 170), t: 0.3 }); }
    if (!seaGrad) { seaGrad = g.createLinearGradient(0, sy, 0, H); seaGrad.addColorStop(0, '#ffb340'); seaGrad.addColorStop(0.25, '#f2661c'); seaGrad.addColorStop(1, '#8a1c08'); }
    const wave = (x) => Math.sin(x * 0.018 + t * 1.6) * 3 + Math.sin(x * 0.006 - t * 0.7) * 5;
    g.fillStyle = seaGrad; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, sy + wave(x)); g.lineTo(W, H); g.fill();
    g.save(); for (let i = 0; i < 5; i++) { const y = sy + 14 + i * 12; g.setLineDash([40 + i * 12, 70 + i * 10]); g.lineDashOffset = -t * (26 + i * 9); g.strokeStyle = `rgba(255,225,140,${0.35 - i * 0.05})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + t + i) * 2); g.stroke(); } g.restore();
    for (const p of plates) { g.save(); g.translate(p.x, p.y + wave(p.x) * 0.5); g.scale(1, 0.32); U.blob(g, 0, 0, p.r, p.seed, 0.3, 12); g.fillStyle = '#3a1812'; g.fill(); g.strokeStyle = 'rgba(255,190,90,.85)'; g.lineWidth = 4; g.stroke(); g.restore(); }
    for (const fz of frost) { const a = U.clamp(1 - fz.t / 6, 0, 1); g.save(); g.globalAlpha = a; g.translate(fz.x, fz.y); g.scale(1, 0.4); U.blob(g, 0, 0, fz.r, fz.seed, 0.25, 12); g.fillStyle = '#2b3442'; g.fill(); g.strokeStyle = 'rgba(170,225,255,.9)'; g.lineWidth = 3; g.stroke(); g.restore(); }
    for (const b of bubbles) { const k = b.t / 1.4; g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(b.x, b.y, b.r * (0.4 + k), Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(140,30,5,.6)'; g.lineWidth = 1; g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; const hg = g.createLinearGradient(0, sy - 90, 0, sy + 10); hg.addColorStop(0, 'rgba(255,120,40,0)'); hg.addColorStop(1, 'rgba(255,140,50,.28)'); g.fillStyle = hg; g.fillRect(0, sy - 90, W, 100); g.restore();
    if (serpent) { const s = serpent, P = (u) => [U.lerp(s.x0, s.x1, u), sy - Math.sin(u * Math.PI) * s.h], head = s.t / s.dur;
      for (let i = 16; i >= 0; i--) { const u = head - i * 0.035; if (u <= 0 || u >= 1) continue; const [x, y] = P(u); if (y > sy + 4) continue; const r = 13 - i * 0.55; g.fillStyle = i === 0 ? '#5a120c' : '#4a0d0a'; U.circle(g, x, y, r); g.fill(); g.fillStyle = 'rgba(255,140,40,.75)'; U.circle(g, x, y + r * 0.45, r * 0.45); g.fill(); g.fillStyle = '#2a0606'; g.beginPath(); g.moveTo(x - 3, y - r); g.lineTo(x, y - r - 7); g.lineTo(x + 3, y - r); g.fill(); }
      if (head > 0 && head < 1) { const [hx, hy] = P(head), [nx, ny] = P(Math.min(1, head + 0.01)), a = Math.atan2(ny - hy, nx - hx); g.save(); g.translate(hx, hy); g.rotate(a); g.fillStyle = '#5a120c'; U.ellipse(g, 10, 0, 14, 9); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, 14, -4, 2.4); g.fill(); g.fillStyle = '#2a0606'; g.beginPath(); g.moveTo(4, -7); g.lineTo(-6, -16); g.lineTo(8, -9); g.fill(); g.restore(); }
      for (const u of [0.02, 0.98]) if (Math.abs(head - u) < 0.12 || (u > 0.5 && head > 0.95 && head < 1.25)) { const x = P(u)[0]; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, sy, 50, 'rgba(255,180,60,A)', 0.6); g.restore(); if (Math.random() < 0.6) sparks.push({ x: x + U.rand(-10, 10), y: sy, vx: U.rand(-60, 60), vy: -U.rand(90, 220), t: 0 }); } }
    for (const sc of scorch) { const a = U.clamp(1 - sc.t / 6, 0, 1); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, sc.x, sc.y, 40, 'rgba(255,120,30,A)', 0.6 * a); g.restore(); }
    for (const b of bombs) if (b.t >= 0) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, b.x, b.y, 26, 'rgba(255,140,40,A)', 0.9); g.restore(); g.fillStyle = '#ffe08a'; U.circle(g, b.x, b.y, 5); g.fill(); g.fillStyle = 'rgba(40,20,20,.35)'; U.circle(g, b.x - 10, b.y + 4, 7); g.fill(); }
    g.fillStyle = 'rgba(255,170,60,.9)'; for (const f2 of fount) if (!f2.behind) g.fillRect(f2.x - 2, f2.y - 2, 4, 4);
    g.fillStyle = '#ffc45a'; for (const s of sparks) { g.globalAlpha = U.clamp(1 - s.t / 1.2, 0, 1); g.fillRect(s.x - 1.2, s.y - 1.2, 2.6, 2.6); } g.globalAlpha = 1;
    drawCritters(g, sy, wave);
    if (dragon) drawDragon(g, dragon);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < embers.length; i++) { const e = embers[i], fl = 0.55 + Math.sin(t * 6 + e.ph) * 0.45; g.fillStyle = `rgba(255,${150 + (fl * 80) | 0},60,${0.85 * fl * e.life})`; g.fillRect(e.x, e.y, e.s, e.s); if (i % 7 === 0) U.glow(g, e.x, e.y, 9, 'rgba(255,120,40,A)', 0.4 * fl); } g.restore();
    g.fillStyle = 'rgba(70,60,62,.6)'; for (const a of ash) g.fillRect(a.x, a.y, 2, 2);
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; g.globalCompositeOperation = 'lighter'; U.glow(g, m.x, m.y, 70, 'rgba(110,200,255,A)', 0.7); g.restore(); g.save(); g.globalAlpha = m.power; const og = g.createRadialGradient(m.x - 3, m.y - 3, 1, m.x, m.y, 10); og.addColorStop(0, '#ffffff'); og.addColorStop(0.5, '#9fe0ff'); og.addColorStop(1, '#2f86c8'); g.fillStyle = og; U.circle(g, m.x, m.y, 10); g.fill(); g.restore(); }
  }

  function click(x, y) {
    erupting = 3.5;
    const sy = seaY();
    const src = crater || (volcVisible ? volc : null);
    for (let i = 0; i < 4; i++) {
      const sx = src ? src.x : U.clamp(x + U.rand(-160, 160), 60, E.w - 60);
      const sy0 = src ? src.y : sy;
      bombs.push({ x0: sx, y0: sy0, x1: x + U.rand(-50, 50), y1: y + U.rand(-30, 30), h: U.rand(220, 360), t: -i * 0.35, dur: U.rand(1.4, 1.9), x: sx, y: sy0 });
    }
    if (!src) for (let k = 0; k < 14; k++) sparks.push({ x: U.clamp(x + U.rand(-40, 40), 40, E.w - 40), y: sy, vx: U.rand(-70, 70), vy: -U.rand(90, 220), t: 0.1 });
    E.say(x, y - 20, U.pick(['special delivery, extra crispy', 'you clicked. the volcano listened.', 'return to sender: one volcano', 'that is not how you defrost a desktop']), 2.2);
  }
  return { dbg: () => ({ crags, crater, summon(k) { if (k === 'erupt') eruptT = 0; if (k === 'golem') golemT = 0; if (k === 'fish') fishT = 0; if (k === 'serpent') serpT = 0; } }), update, draw, click, resize() { makeBg(); volcKey = ''; terrain.tick(); } };
};

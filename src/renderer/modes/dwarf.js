'use strict';
// DWARF HOLD - a cutaway of a mountain at night. Up top: snowy peaks, pines and stars. Below: layered rock strata
// packed with boulders, ore veins, fossils, geodes and an underground lake, with a magma river glowing at the bottom.
// Every icon group is a grand hall carved into the stone: an arched, brick-lined chamber with carved pillars,
// torches, banners and furniture (forge, barrels, tables, shelves). Halls are joined by timbered rail tunnels;
// a lift rides a shaft down from the surface. Dwarves trudge between halls, miners hack at the rock face, a smith
// hammers at the forge, minecarts full of gold rattle along the rails.
// Cursor = a lantern (reveals hidden gems in the stone), click = a cave-in (rubble + a lucky gem).
Modes.dwarf = function (E) {
  const TAU = U.TAU;
  const STRATA = [['#4a3f45', '#544850', '#3e343a'], ['#5a4636', '#634e3c', '#4c3b2e'], ['#47434f', '#524d5a', '#3b3843'], ['#5b4a3e', '#665445', '#4a3c32'], ['#3f3a44', '#4a4450', '#34303a']];
  const BEARD = ['#c8612a', '#8a4a22', '#d9d2c4', '#3a2a1e', '#e0a040'], TUNIC = ['#2f5a8a', '#8a2f2f', '#3f6e3a', '#6a4a8a', '#8a6a2a'];
  let bg = null, bgKey = '', halls = [], tunnels = [], torches = [], gems = [], dig = [], forges = [], lift = null, dwarves = [], carts = [], rubble = [], dust = [], sparks = [], drips = [], loot = [], quipCool = 6;
  const surf = (x) => E.h * 0.085 + Math.sin(x * 0.004 + 1) * E.h * 0.035 + Math.sin(x * 0.013) * 10;
  const magmaY = () => E.h - (E.safeBottom || 0) - 22;

  // ------------------------------------------------------------ static mountain interior
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(13), my = magmaY();
    bg = U.cache(W, H, (g) => {
      // night sky + peaks above the surface
      const sky = g.createLinearGradient(0, 0, 0, H * 0.2); sky.addColorStop(0, '#0a1024'); sky.addColorStop(1, '#22284a'); g.fillStyle = sky; g.fillRect(0, 0, W, H * 0.25);
      for (let i = 0; i < W / 6; i++) { g.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.6})`; g.fillRect(r() * W, r() * H * 0.14, r() < 0.15 ? 2 : 1, r() < 0.15 ? 2 : 1); }
      g.fillStyle = '#2c3358'; U.range(g, W, H * 0.07, H * 0.05, 3, 120, H * 0.2); g.fill();
      // the great cavern: everything below the surface is one vast hollow, lit amber from the forges far below
      g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, surf(x)); g.lineTo(W, H); g.closePath(); g.clip();
      const cv = g.createLinearGradient(0, surf(0), 0, H); cv.addColorStop(0, '#120e16'); cv.addColorStop(0.45, '#1c1420'); cv.addColorStop(0.8, '#3a1a14'); cv.addColorStop(1, '#7a2a0e'); g.fillStyle = cv; g.fillRect(0, 0, W, H);
      // far wall: tiers of a distant dwarf city, terraces with hundreds of tiny lit windows and doorways
      for (let layer = 0; layer < 3; layer++) { const q = U.rng(40 + layer), base = H * (0.42 + layer * 0.16), col = ['#1a1520', '#211922', '#2a1c1e'][layer];
        g.fillStyle = col; g.beginPath(); g.moveTo(0, H); let x = 0; g.lineTo(0, base); while (x < W) { const w = 40 + q() * 110, top = base - q() * H * 0.12; g.lineTo(x, top); g.lineTo(x + w, top); x += w; } g.lineTo(W, H); g.closePath(); g.fill();
        for (let i = 0; i < W / (10 - layer * 2); i++) { const wx = q() * W, wy = base - q() * H * 0.1 + q() * H * 0.2; if (q() < 0.5) continue; g.fillStyle = `rgba(255,${150 + q() * 60},70,${0.25 + layer * 0.1 + q() * 0.3})`; if (q() < 0.2) { g.fillRect(wx, wy, 3 + layer, 5 + layer * 2); g.fillRect(wx, wy - 1, 3 + layer, 1); } else g.fillRect(wx, wy, 2 + layer * 0.5, 3 + layer); } }
      // a colossal king carved into the far wall, hands resting on a great hammer
      { const cx = W * (0.3 + r() * 0.4), cy = H * 0.46, S = Math.min(W, H) * 0.55; g.save(); g.globalAlpha = 0.5; g.fillStyle = '#2a2026';
        g.beginPath(); g.moveTo(cx - S * 0.32, cy + S * 0.8); g.lineTo(cx - S * 0.3, cy - S * 0.05); g.lineTo(cx - S * 0.18, cy - S * 0.16); g.lineTo(cx - S * 0.12, cy - S * 0.42); g.lineTo(cx + S * 0.12, cy - S * 0.42); g.lineTo(cx + S * 0.18, cy - S * 0.16); g.lineTo(cx + S * 0.3, cy - S * 0.05); g.lineTo(cx + S * 0.32, cy + S * 0.8); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx - S * 0.13, cy - S * 0.42); g.lineTo(cx - S * 0.16, cy - S * 0.52); g.lineTo(cx, cy - S * 0.6); g.lineTo(cx + S * 0.16, cy - S * 0.52); g.lineTo(cx + S * 0.13, cy - S * 0.42); g.fill();
        g.fillStyle = '#342830'; g.beginPath(); g.moveTo(cx - S * 0.12, cy - S * 0.3); g.lineTo(cx, cy + S * 0.12); g.lineTo(cx + S * 0.12, cy - S * 0.3); g.fill();
        g.strokeStyle = '#3e3038'; g.lineWidth = 2; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(cx + k * S * 0.025, cy - S * 0.28); g.lineTo(cx + k * S * 0.012, cy + S * 0.08); g.stroke(); }
        g.fillStyle = '#1a1418'; g.fillRect(cx - S * 0.02, cy - S * 0.02, S * 0.04, S * 0.7); g.fillRect(cx - S * 0.1, cy + S * 0.62, S * 0.2, S * 0.12);
        g.fillStyle = '#ffb04a'; g.globalAlpha = 0.6; g.fillRect(cx - S * 0.07, cy - S * 0.36, S * 0.03, S * 0.012); g.fillRect(cx + S * 0.04, cy - S * 0.36, S * 0.03, S * 0.012); g.restore(); }
      // colossal far pillars, hanging chains with braziers
      for (let i = 0; i < 5; i++) { const x = (i + 0.3 + r() * 0.4) / 5 * W, w = 34 + r() * 30; g.fillStyle = 'rgba(30,22,28,.85)'; g.fillRect(x - w / 2, surf(x), w, H); g.fillStyle = 'rgba(255,170,90,.06)'; g.fillRect(x - w / 2, surf(x), 4, H); for (let y = surf(x) + 60 + r() * 80; y < H; y += 140 + r() * 60) { g.fillStyle = 'rgba(200,150,60,.18)'; g.fillRect(x - w / 2 - 4, y, w + 8, 6); } }
      for (let i = 0; i < 6; i++) { const x = r() * W, L = H * (0.12 + r() * 0.25); g.strokeStyle = 'rgba(70,60,60,.7)'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x, surf(x)); g.lineTo(x, surf(x) + L); g.stroke(); g.setLineDash([]); g.fillStyle = '#3a3036'; g.beginPath(); g.moveTo(x - 9, surf(x) + L); g.lineTo(x + 9, surf(x) + L); g.lineTo(x + 5, surf(x) + L + 9); g.lineTo(x - 5, surf(x) + L + 9); g.fill(); U.glow(g, x, surf(x) + L - 4, 40, 'rgba(255,140,50,A)', 0.4); g.fillStyle = '#ffcf6a'; U.ellipse(g, x, surf(x) + L - 3, 4, 5); g.fill(); }
      // mist bands, then the abyss glowing from the molten river
      for (let i = 0; i < 4; i++) { const y = H * (0.5 + i * 0.12); const mg = g.createLinearGradient(0, y - 40, 0, y + 40); mg.addColorStop(0, 'rgba(120,80,70,0)'); mg.addColorStop(0.5, 'rgba(120,80,70,.12)'); mg.addColorStop(1, 'rgba(120,80,70,0)'); g.fillStyle = mg; g.fillRect(0, y - 40, W, 80); }
      const mg = g.createLinearGradient(0, my, 0, H); mg.addColorStop(0, '#ffb43a'); mg.addColorStop(0.3, '#ff6a1a'); mg.addColorStop(1, '#8a1a08'); g.fillStyle = mg; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, my + Math.sin(x * 0.03) * 3); g.lineTo(W, H); g.fill();
      const heat = g.createLinearGradient(0, my - 220, 0, my); heat.addColorStop(0, 'rgba(255,90,20,0)'); heat.addColorStop(1, 'rgba(255,90,20,.4)'); g.fillStyle = heat; g.fillRect(0, my - 220, W, 220);
      // the cavern roof: a band of rock under the surface with stalactites
      g.fillStyle = '#2a2228'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 10) g.lineTo(x, surf(x) + 34 + Math.sin(x * 0.05) * 6); g.lineTo(W, 0); g.fill();
      for (let x = 6; x < W; x += 14 + r() * 26) { const y = surf(x) + 32, L = 10 + r() * 40; g.fillStyle = r() < 0.5 ? '#2a2228' : '#332a30'; g.beginPath(); g.moveTo(x - 5 - L * 0.1, y); g.lineTo(x + 5 + L * 0.1, y); g.lineTo(x, y + L); g.fill(); }
      g.restore();
      // surface: snowy crust, pines
      g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(0, surf(0) - 3); for (let x = 0; x <= W; x += 10) g.lineTo(x, surf(x) - 3); for (let x = W; x >= 0; x -= 10) g.lineTo(x, surf(x) + 5 + Math.sin(x * 0.2) * 2); g.fill();
      for (let i = 0; i < W / 40; i++) { const x = r() * W, yy = surf(x) - 2, h = 18 + r() * 22; g.fillStyle = '#16203a'; g.beginPath(); g.moveTo(x, yy - h); g.lineTo(x + h * 0.32, yy); g.lineTo(x - h * 0.32, yy); g.fill(); g.fillStyle = 'rgba(230,240,255,.7)'; g.beginPath(); g.moveTo(x, yy - h); g.lineTo(x + h * 0.12, yy - h * 0.6); g.lineTo(x - h * 0.12, yy - h * 0.6); g.fill(); }
    });
    gems = [];
  }

  // ------------------------------------------------------------ halls + tunnels (cached)
  function hallArch(g, h, inset = 0) { const { x0, x1, ceil, floor, arch } = h, c = arch * 0.9; g.beginPath(); g.moveTo(x0 + inset, floor); g.lineTo(x0 + inset, ceil + c); g.lineTo(x0 + c * 0.45 + inset, ceil + c * 0.45 + inset * 0.4); g.lineTo(x0 + c + inset * 0.6, ceil + inset); g.lineTo(x1 - c - inset * 0.6, ceil + inset); g.lineTo(x1 - c * 0.45 - inset, ceil + c * 0.45 + inset * 0.4); g.lineTo(x1 - inset, ceil + c); g.lineTo(x1 - inset, floor); g.closePath(); }
  // furniture sets for a hall's end alcove, drawn between xa and xb standing on the floor line fy
  function alcove(g, kind, xa, xb, fy, r, h) {
    const w = xb - xa, cx = (xa + xb) / 2; if (w < 40) return;
    const plank = (x, y, ww, hh, c = '#6a4428') => { g.fillStyle = c; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + hh - 2, ww, 2); };
    if (kind === 'library') {
      const bw = Math.min(56, w * 0.55), bx = xa + 2; plank(bx, fy - 92, bw, 92, '#5a3a22');
      for (let s = 0; s < 4; s++) { const y = fy - 88 + s * 22; g.fillStyle = '#3a2414'; g.fillRect(bx + 3, y, bw - 6, 18); for (let b = 0; b < (bw - 8) / 6; b++) { g.fillStyle = ['#8a2f2f', '#2f5a8a', '#c9a43a', '#3f6e3a', '#7a5a8a', '#a86a2a'][(b * 7 + s * 3 + h.seed) % 6]; g.fillRect(bx + 5 + b * 6, y + 2 + ((b + s) % 3), 5, 16 - ((b + s) % 3)); } }
      const tx = Math.min(xb - 20, bx + bw + 24); plank(tx - 20, fy - 24, 40, 5, '#7a5030'); g.fillStyle = '#5a3a22'; g.fillRect(tx - 17, fy - 19, 4, 19); g.fillRect(tx + 13, fy - 19, 4, 19);
      g.fillStyle = '#f2e6c8'; g.fillRect(tx - 12, fy - 28, 14, 4); g.fillStyle = '#e8d8b0'; g.fillRect(tx + 4, fy - 30, 3, 6); g.fillStyle = '#ffcf6a'; U.circle(g, tx + 5.5, fy - 33, 2); g.fill();
      torches.push({ x: tx + 5.5, y: fy - 36, h, ph: r() * TAU, small: true });
    } else if (kind === 'armory') {
      plank(xa + 4, fy - 76, w - 8, 6, '#5a3a22'); plank(xa + 4, fy - 46, w - 8, 6, '#5a3a22');
      for (let i = 0; i < Math.floor((w - 16) / 16); i++) { const x = xa + 12 + i * 16, kind2 = (i + h.seed) % 3; g.strokeStyle = '#6a4a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, fy - 8); g.lineTo(x, fy - 82); g.stroke();
        g.fillStyle = '#9aa0aa'; if (kind2 === 0) { g.beginPath(); g.moveTo(x, fy - 80); g.quadraticCurveTo(x + 11, fy - 74, x + 1, fy - 64); g.closePath(); g.fill(); } else if (kind2 === 1) { g.fillRect(x - 6, fy - 84, 12, 8); } else { g.beginPath(); g.moveTo(x, fy - 92); g.lineTo(x - 3, fy - 82); g.lineTo(x + 3, fy - 82); g.fill(); } }
      for (let i = 0; i < 2; i++) { const sx = xa + w * (0.3 + i * 0.4), sy = fy - 100; g.fillStyle = ['#8a1f24', '#1f4a8a'][i]; U.circle(g, sx, sy, 10); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 2; U.circle(g, sx, sy, 10); g.stroke(); g.fillStyle = '#c9a43a'; U.circle(g, sx, sy, 3); g.fill(); }
    } else if (kind === 'kitchen') {
      const hx = xa + 4, hw = Math.min(60, w * 0.6); g.fillStyle = '#6a5a52'; g.fillRect(hx, fy - 62, hw, 62); g.fillStyle = '#140808'; g.beginPath(); g.moveTo(hx + 8, fy); g.lineTo(hx + 8, fy - 30); g.quadraticCurveTo(hx + hw / 2, fy - 50, hx + hw - 8, fy - 30); g.lineTo(hx + hw - 8, fy); g.fill();
      g.fillStyle = '#ff8a2a'; U.ellipse(g, hx + hw / 2, fy - 6, hw * 0.3, 5); g.fill(); g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(hx + hw / 2, fy - 20, 11, 0, Math.PI); g.fill(); g.fillRect(hx + hw / 2 - 13, fy - 22, 26, 3);
      forges.push({ x: hx + hw / 2, y: fy - 10, ax: hx + hw / 2, ay: fy - 22, h, hearth: true });
      g.strokeStyle = '#3a3a40'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const px = hx + hw + 8 + i * 12; if (px > xb - 6) break; g.beginPath(); g.moveTo(px, fy - 80); g.lineTo(px, fy - 66); g.stroke(); g.fillStyle = '#7a7a82'; g.beginPath(); g.arc(px, fy - 62, 5, 0, Math.PI); g.fill(); }
      for (let i = 0; i < 2; i++) { const sx = xb - 12 - i * 16; if (sx < hx + hw + 6) break; g.fillStyle = '#c8b48a'; g.beginPath(); g.roundRect(sx - 7, fy - 20, 14, 20, 5); g.fill(); }
    } else if (kind === 'feast') {
      const tw = Math.min(w - 8, 90), tx = cx - tw / 2; plank(tx, fy - 24, tw, 6, '#7a5030'); g.fillStyle = '#5a3a22'; g.fillRect(tx + 4, fy - 18, 4, 18); g.fillRect(tx + tw - 8, fy - 18, 4, 18);
      plank(tx - 2, fy - 12, tw + 4, 4, '#5a3a22');
      for (let x = tx + 8; x < tx + tw - 8; x += 13) { g.fillStyle = '#c9a43a'; g.fillRect(x, fy - 32, 7, 8); g.fillStyle = '#fff8e0'; g.fillRect(x, fy - 34, 7, 3); }
      g.fillStyle = '#a0522d'; U.ellipse(g, cx, fy - 30, 10, 6); g.fill(); g.fillStyle = '#f3ead8'; g.fillRect(cx + 8, fy - 33, 6, 2);
      for (const dx of [-1, 1]) { const bx = cx + dx * (tw / 2 + 12); if (bx < xa + 10 || bx > xb - 10) continue; g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(bx - 10, fy - 22, 20, 22, 4); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(bx - 10, fy - 17, 20, 2.5); g.fillRect(bx - 10, fy - 7, 20, 2.5); }
    } else if (kind === 'throne') {
      g.fillStyle = '#6a5a52'; g.fillRect(xa + 4, fy - 10, w - 8, 10); g.fillStyle = '#8a7a6e'; g.fillRect(xa + 10, fy - 16, w - 20, 6);
      const tx = cx; g.fillStyle = '#7a6a60'; g.fillRect(tx - 18, fy - 76, 36, 60); g.fillStyle = '#5a4a44'; g.fillRect(tx - 12, fy - 70, 24, 40); g.fillStyle = '#8a1f24'; g.fillRect(tx - 12, fy - 34, 24, 14);
      g.fillStyle = '#c9a43a'; g.beginPath(); g.moveTo(tx - 18, fy - 76); g.lineTo(tx - 12, fy - 88); g.lineTo(tx - 4, fy - 78); g.lineTo(tx, fy - 92); g.lineTo(tx + 4, fy - 78); g.lineTo(tx + 12, fy - 88); g.lineTo(tx + 18, fy - 76); g.fill();
      for (const dx of [-1, 1]) { const bx = tx + dx * Math.min(w / 2 - 10, 34); g.fillStyle = '#4a4a52'; g.fillRect(bx - 3, fy - 40, 6, 24); g.fillRect(bx - 8, fy - 44, 16, 5); torches.push({ x: bx, y: fy - 48, h, ph: r() * TAU }); }
      g.fillStyle = '#e8c547'; for (let i = 0; i < 6; i++) { U.circle(g, xa + 14 + r() * (w - 28), fy - 18 - r() * 3, 2); g.fill(); }
    } else { // toolshed: a plank lean-to with a tool wall, a wheelbarrow and a lantern
      const sx = xa + 2, sw = Math.min(w - 4, 70); g.fillStyle = '#5a3a22'; g.fillRect(sx, fy - 64, sw, 64); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let x = sx + 8; x < sx + sw; x += 9) { g.beginPath(); g.moveTo(x, fy - 64); g.lineTo(x, fy); g.stroke(); }
      g.fillStyle = '#7a5030'; g.beginPath(); g.moveTo(sx - 4, fy - 62); g.lineTo(sx + sw + 4, fy - 72); g.lineTo(sx + sw + 4, fy - 66); g.lineTo(sx - 4, fy - 56); g.fill();
      const tools = ['pick', 'shovel', 'hammer', 'saw', 'pick']; for (let i = 0; i < Math.floor((sw - 10) / 13); i++) { const x = sx + 10 + i * 13, t2 = tools[(i + h.seed) % tools.length]; g.strokeStyle = '#8a6a3a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, fy - 52); g.lineTo(x, fy - 18); g.stroke(); g.fillStyle = '#9aa0aa';
        if (t2 === 'pick') { g.beginPath(); g.moveTo(x - 8, fy - 48); g.quadraticCurveTo(x, fy - 58, x + 8, fy - 48); g.lineTo(x + 6, fy - 46); g.quadraticCurveTo(x, fy - 54, x - 6, fy - 46); g.fill(); } else if (t2 === 'shovel') { g.beginPath(); g.moveTo(x - 4, fy - 22); g.lineTo(x + 4, fy - 22); g.lineTo(x + 3, fy - 12); g.lineTo(x, fy - 9); g.lineTo(x - 3, fy - 12); g.fill(); } else if (t2 === 'hammer') g.fillRect(x - 5, fy - 54, 10, 6); else { g.fillRect(x - 2, fy - 50, 6, 26); g.fillStyle = '#6a6a72'; for (let k = 0; k < 6; k++) g.fillRect(x + 4, fy - 48 + k * 4, 2, 2); } }
      const wx = Math.min(xb - 16, sx + sw + 16); if (wx < xb - 4) { g.fillStyle = '#7a5030'; g.beginPath(); g.moveTo(wx - 14, fy - 16); g.lineTo(wx + 12, fy - 16); g.lineTo(wx + 8, fy - 6); g.lineTo(wx - 10, fy - 6); g.fill(); g.fillStyle = '#5a4a44'; U.circle(g, wx + 6, fy - 4, 4); g.fill(); g.fillStyle = '#8a7a6e'; U.circle(g, wx - 2, fy - 18, 3); g.fill(); U.circle(g, wx + 3, fy - 19, 2.6); g.fill(); }
      torches.push({ x: sx + sw - 6, y: fy - 70, h, ph: r() * TAU, small: true });
    }
  }
  function build(g, icons, H) {
    const groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135);
    // halls get furnished end alcoves: bigger halls widen on both sides (library / armory / kitchen / feast / throne),
    // about half of the small ones widen on one side for a toolshed - only as far as the neighbouring halls allow
    const live = icons.filter((i) => i.grow > 0.05), biggestN = Math.max(0, ...groups.map((c) => c.n));
    const room = (c, side) => { let lim = side < 0 ? c.x0 - 42 - 20 : E.w - 20 - (c.x1 + 42); for (const ic of live) { if (c.icons.includes(ic) || ic.cy + 70 < c.y0 - 60 || ic.cy - 40 > c.y1 + 80) continue; const gap = side < 0 ? (c.x0 - 42) - (ic.cx + 42) : (ic.cx - 42) - (c.x1 + 42); if (gap >= 0) lim = Math.min(lim, gap - 140); } return Math.max(0, lim - 56); };
    halls = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)); let x0 = c.x0 - 56, x1 = c.x1 + 56, extL = 0, extR = 0;
      if (c.n >= 3) { extL = Math.min(100, room(c, -1)); extR = Math.min(100, room(c, 1)); }
      else if (c.seed % 2 === 0) { const s = c.seed % 4 < 2 ? -1 : 1, rm = Math.min(80, room(c, s)); if (s < 0) extL = rm; else extR = rm; }
      if (extL < 50) extL = 0; if (extR < 50) extR = 0; x0 -= extL; x1 += extR;
      if (x1 - x0 < 190) { const d = (190 - (x1 - x0)) / 2; x0 -= d; x1 += d; } const ceil = c.y0 - 56, floor = c.y1 + 76;
      return { c, k, x0, x1, w: x1 - x0, ceil, floor, arch: Math.min(70, (x1 - x0) * 0.18), seed: c.seed, mid: (x0 + x1) / 2, extL, extR, big: c.n >= 3, throne: c.n >= 3 && c.n === biggestN };
    });
    torches = []; dig = []; forges = []; tunnels = []; runes = [];
    // MST of halls -> tunnels between floor-level doors
    const N = halls.length; if (N > 1) { const inT = [0]; while (inT.length < N) { let b = null; for (const i of inT) for (let j = 0; j < N; j++) if (!inT.includes(j)) { const d = U.dist(halls[i].mid, halls[i].floor, halls[j].mid, halls[j].floor); if (!b || d < b.d) b = { i, j, d }; } inT.push(b.j); const A = halls[b.i], B = halls[b.j], L = A.mid < B.mid ? A : B, R = L === A ? B : A;
      let ax = L.x1 - 4, bx = R.x0 + 4; const ay = L.floor - 4, by = R.floor - 4; if (bx - ax < 60) { ax = L.mid + L.w * 0.25; bx = R.mid - R.w * 0.25; }
      const midx = (ax + bx) / 2, pts = [[ax, ay], [U.lerp(ax, midx, 0.4), ay], [U.lerp(midx, bx, 0.6), by], [bx, by]]; tunnels.push({ pts, a: L, b: R }); } }
    // lift shaft from the surface into the topmost hall
    const top = halls.slice().sort((a, b) => a.ceil - b.ceil)[0]; lift = null;
    if (top) { const sx = top.x1 - 40, sy0 = surf(sx) - 4; if (top.ceil - sy0 > 40) lift = { x: sx, y0: sy0, y1: top.floor - 6, p: 0, dir: 1, wait: 2 }; }
    // side galleries: flat tunnels running out of each hall into the rock, ending in a room or a mining face
    galleries = []; shrooms = []; glints = [];
    for (const h of halls) {
      const side = (h.seed % 2) ? -1 : 1, ax = side > 0 ? h.x1 + 2 : h.x0 - 2, y = h.floor - 4, want = 170 + (h.seed % 110); let bx = ax;
      for (let x = ax + side * 20; Math.abs(x - ax) <= want; x += side * 20) { const bad = x < 40 || x > E.w - 40 || U.onIcon(E.icons, x, y - 30, 22) || halls.some((o) => o !== h && x > o.x0 - 40 && x < o.x1 + 40 && y > o.ceil - 70 && y < o.floor + 70) || tunnels.some((t) => t.pts.some(([px, py], i) => i && Math.abs(py - y) < 70 && Math.min(px, t.pts[i - 1][0]) - 30 < x && Math.max(px, t.pts[i - 1][0]) + 30 > x)); if (bad) break; bx = x; }
      if (Math.abs(bx - ax) >= 140) galleries.push({ pts: [[ax, y], [bx, y]], side, h });
    }
    // the hoard cavern: a pocket in the deep rock where something big sleeps on gold
    hoard = null;
    { let best = null, bs = -1; const my = magmaY(), hr = U.rng(77); for (let i = 0; i < 160; i++) { const x = 140 + hr() * (E.w - 280), y = E.h * 0.55 + hr() * Math.max(10, my - 90 - E.h * 0.55); let d = 1e9; for (const ic of E.icons) d = Math.min(d, Math.hypot((ic.cx - x) / 1.6, ic.cy + 20 - y) - 90); for (const h of halls) d = Math.min(d, Math.max(h.x0 - x, x - h.x1, h.ceil - y, y - h.floor) - 140); for (const t of tunnels.concat(galleries)) for (const [px, py] of t.pts) d = Math.min(d, Math.hypot((px - x) / 1.6, py - y) - 80); if (d > bs) { bs = d; best = { x, y }; } } if (best && bs > 10) hoard = { x: best.x, y: best.y, ph: 1.3 }; }
    // ---- colossal stone pillars rise out of the abyss; every hall is carved into the top of one, rock spans carry
    // the tunnels between them. Painted as one mass (lit rim, faceted stone, fluting, gold bands, fog at the foot).
    const Hh = E.h, cols = halls.map((h) => { const q = U.rng(h.seed + 9), L = h.x0 - 74, R = h.x1 + 74, T = h.ceil - 64, fl = (Hh - h.floor) * 0.18;
      const pts = [[L - fl, Hh + 10], [L - fl * 0.4 + (q() - 0.5) * 16, U.lerp(Hh, h.floor, 0.5)], [L + (q() - 0.5) * 10, h.floor + 40], [L, T + 30], [L + 26, T + 8], [L + 40, T], [R - 40, T], [R - 26, T + 8], [R, T + 30], [R + (q() - 0.5) * 10, h.floor + 40], [R + fl * 0.4 + (q() - 0.5) * 16, U.lerp(Hh, h.floor, 0.5)], [R + fl, Hh + 10]];
      return { h, pts, L, R, T }; });
    if (hoard) cols.push({ pts: [[hoard.x - 170, Hh + 10], [hoard.x - 150, hoard.y + 60], [hoard.x - 140, hoard.y - 40], [hoard.x - 60, hoard.y - 80], [hoard.x + 60, hoard.y - 80], [hoard.x + 140, hoard.y - 40], [hoard.x + 150, hoard.y + 60], [hoard.x + 170, Hh + 10]] });
    const spans = tunnels.concat(galleries).map((t) => t.pts);
    const massPath = (t, grow) => { t.beginPath(); for (const c of cols) { c.pts.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.closePath(); } t.fill(); t.lineCap = 'round'; t.lineJoin = 'round'; t.lineWidth = 112 + grow * 2; for (const P of spans) { t.beginPath(); P.forEach(([x, y], i) => (i ? t.lineTo(x, y - 30) : t.moveTo(x, y - 30))); t.stroke(); } if (grow) { t.lineWidth = grow * 2; for (const c of cols) { t.beginPath(); c.pts.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.closePath(); t.stroke(); } } };
    H.layer(0.9, (t) => { t.fillStyle = t.strokeStyle = '#8a5a3a'; massPath(t, 3); }, 3);
    H.layer(1, (t) => {
      t.fillStyle = t.strokeStyle = '#3a3036'; massPath(t, 0);
      t.globalCompositeOperation = 'source-atop'; const q = U.rng(321);
      const sg = t.createLinearGradient(0, 0, 0, Hh); sg.addColorStop(0, '#4a3e42'); sg.addColorStop(0.6, '#2e262c'); sg.addColorStop(1, '#1a1418'); t.fillStyle = sg; t.fillRect(0, 0, E.w, Hh);
      for (let i = 0; i < E.w * Hh / 2600; i++) { const x = q() * E.w, y = q() * Hh, s = 14 + q() * 40; t.fillStyle = q() < 0.45 ? 'rgba(255,225,200,.05)' : 'rgba(0,0,0,.2)'; t.beginPath(); t.moveTo(x, y); t.lineTo(x + s, y + s * (0.4 + q())); t.lineTo(x - s * 0.6, y + s * (0.6 + q())); t.fill(); }
      for (const c of cols) { if (!c.h) continue; const h = c.h; t.strokeStyle = 'rgba(0,0,0,.35)'; t.lineWidth = 2; for (let x = h.x0 - 40; x < h.x1 + 40; x += 26) { t.beginPath(); t.moveTo(x, h.floor + 52); t.lineTo(x + (x - h.mid) * 0.12, Hh); t.stroke(); } t.fillStyle = 'rgba(210,160,70,.55)'; t.fillRect(c.L - 20, h.floor + 40, c.R - c.L + 40, 5); t.fillStyle = 'rgba(210,160,70,.3)'; t.fillRect(c.L - 30, h.floor + 120, c.R - c.L + 60, 3);
        t.fillStyle = 'rgba(0,0,0,.25)'; for (let x = c.L + 44; x < c.R - 44; x += 16) t.fillRect(x, c.T - 2, 8, 6); }
      for (const h of halls) U.glow(t, h.mid, (h.ceil + h.floor) / 2, Math.max(h.w, h.floor - h.ceil) * 1.1, 'rgba(255,150,70,A)', 0.22);
      const fog = t.createLinearGradient(0, Hh * 0.62, 0, Hh); fog.addColorStop(0, 'rgba(26,18,22,0)'); fog.addColorStop(1, 'rgba(60,20,12,.85)'); t.fillStyle = fog; t.fillRect(0, Hh * 0.62, E.w, Hh * 0.38);
    });
    // braziers on the pillar tops, a great gear set into the side of the biggest pillars, a fall of molten gold
    gears = []; braziers = [];
    for (const c of cols) { if (!c.h) continue; for (const bx of [c.L + 52, c.R - 52]) { if (U.onIcon(E.icons, bx, c.T - 20, 20)) continue; g.fillStyle = '#2a2228'; g.fillRect(bx - 4, c.T - 18, 8, 18); g.fillStyle = '#4a3e3a'; g.beginPath(); g.moveTo(bx - 13, c.T - 26); g.lineTo(bx + 13, c.T - 26); g.lineTo(bx + 8, c.T - 16); g.lineTo(bx - 8, c.T - 16); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(bx - 13, c.T - 27, 26, 2); braziers.push({ x: bx, y: c.T - 30, ph: Math.random() * 6 }); }
      if (c.h.big) { const side = c.h.seed % 2 ? 1 : -1, gx = side > 0 ? c.R - 6 : c.L + 6, gy = c.h.floor + 90; if (gy < Hh - 80 && !U.onIcon(E.icons, gx, gy, 50)) gears.push({ x: gx, y: gy, R: 34, dir: side, n: 10 }, { x: gx - side * 40, y: gy + 44, R: 20, dir: -side, n: 7 }); } }
    { let best = E.w * 0.5, bs = -1; for (let x = 60; x < E.w - 60; x += 20) { let d = 1e9; for (const c of cols) d = Math.min(d, Math.max(c.pts[0][0] - x, x - c.pts[c.pts.length - 1][0], 0) + (x > c.L && x < c.R ? -200 : 0)); for (const ic of E.icons) d = Math.min(d, Math.abs(ic.cx - x) - 50); if (d > bs) { bs = d; best = x; } } goldFall = bs > 20 ? { x: best } : null; }
    // hidden gems sit in the stone (the lantern finds them)
    { const q = U.rng(99), inSpan = (x, y) => spans.some((P) => { for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, f = U.clamp(((x - ax) * dx + (y - ay + 30) * dy) / l2, 0, 1); const d = Math.hypot(x - ax - dx * f, y - ay + 30 - dy * f); if (d < 54 && d > 32) return true; } return false; });
      gems = []; for (let i = 0; i < 1400 && gems.length < E.w * Hh / 26000; i++) { const x = q() * E.w, y = surf(x) + 40 + q() * (Hh - 120); const inCol = cols.some((c) => { let k = false; const P = c.pts; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > y) !== (P[b][1] > y) && x < (P[b][0] - P[a][0]) * (y - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) k = !k; return k; });
        if (!(inCol || inSpan(x, y)) || halls.some((h) => x > h.x0 - 20 && x < h.x1 + 20 && y > h.ceil - 20 && y < h.floor + 30)) continue; gems.push({ x, y, c: U.pick(['#ff4d6d', '#4dd2ff', '#7cff4f', '#ffd23f', '#c77dff']), ph: q() * TAU, s: 3 + q() * 3 }); } }
    if (hoard) { const { x, y } = hoard, rr = U.rng(5150);
      g.fillStyle = '#6a5a52'; g.save(); g.translate(x, y); g.scale(1, 0.5); g.translate(-x, -y); U.blob(g, x, y, 128, 4242, 0.12, 40); g.fill(); g.fillStyle = '#160f12'; U.blob(g, x, y, 116, 4242, 0.12, 40); g.fill(); g.restore();
      for (let i = 0; i < 9; i++) { const sx = x - 100 + i * 25 + rr() * 10, L = 8 + rr() * 16; g.fillStyle = '#3a3036'; g.beginPath(); g.moveTo(sx - 5, y - 56 + Math.abs(sx - x) * 0.18); g.lineTo(sx + 5, y - 56 + Math.abs(sx - x) * 0.18); g.lineTo(sx, y - 56 + Math.abs(sx - x) * 0.18 + L); g.fill(); }
      for (const sx of [x - 96, x + 92]) { g.fillStyle = '#3a3036'; g.beginPath(); g.moveTo(sx - 7, y + 40); g.lineTo(sx + 7, y + 40); g.lineTo(sx, y + 14); g.fill(); }
      const gold = g.createLinearGradient(0, y + 4, 0, y + 44); gold.addColorStop(0, '#ffe27a'); gold.addColorStop(1, '#b8861e'); g.fillStyle = gold; g.beginPath(); g.moveTo(x - 92, y + 46); g.quadraticCurveTo(x - 40, y + 6, x, y + 8); g.quadraticCurveTo(x + 48, y + 4, x + 90, y + 46); g.fill();
      for (let i = 0; i < 110; i++) { const a = rr(), gx = x - 84 + a * 168, top = y + 10 + Math.abs(gx - x) * 0.36, gy = top + rr() * (y + 44 - top); g.fillStyle = rr() < 0.5 ? '#ffd23f' : '#e8b22a'; U.ellipse(g, gx, gy, 3, 1.8); g.fill(); if (rr() < 0.15) glints.push({ x: gx, y: gy, ph: rr() * TAU }); }
      for (const [cx, cy] of [[x - 70, y + 30], [x + 66, y + 28]]) { g.fillStyle = '#6a4428'; g.fillRect(cx - 12, cy - 10, 24, 14); g.fillStyle = '#8a5a30'; g.beginPath(); g.ellipse(cx, cy - 10, 12, 6, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(cx - 12, cy - 6, 24, 2); g.fillRect(cx - 2, cy - 9, 4, 5); }
      for (const [cx, cy, c] of [[x - 104, y + 6, '#b06bff'], [x + 100, y - 4, '#4fe0d0'], [x - 30, y - 40, '#b06bff']]) { for (let k = 0; k < 4; k++) { g.fillStyle = c; g.save(); g.translate(cx + (k - 1.5) * 5, cy); g.rotate((k - 1.5) * 0.35); g.beginPath(); g.moveTo(0, -10 - k % 2 * 4); g.lineTo(3, 0); g.lineTo(-3, 0); g.fill(); g.restore(); } shrooms.push({ x: cx, y: cy - 6, c: c === '#b06bff' ? 'rgba(190,120,255,A)' : 'rgba(90,240,220,A)', ph: rr() * TAU }); }
    }
    // tunnels: rock edge, dark bore, timber frames, rails
    for (const t of tunnels.concat(galleries)) {
      const P = t.pts; const path = (ctx, dy = 0) => { ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy))); };
      g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#6a5a52'; g.lineWidth = 64; path(g, -26); g.stroke(); g.strokeStyle = '#1a1214'; g.lineWidth = 56; path(g, -26); g.stroke();
      const tg = g.createLinearGradient(0, 0, 0, 1); g.strokeStyle = 'rgba(255,160,80,.06)'; g.lineWidth = 30; path(g, -30); g.stroke();
      // timber frames every ~70px
      for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], len = Math.hypot(bx - ax, by - ay); for (let d = 30; d < len - 10; d += 70) { const f = d / len, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f); g.fillStyle = '#6a4428'; g.fillRect(x - 3, y - 52, 6, 52); g.fillRect(x - 12, y - 56, 24, 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 1, y - 50, 2, 50); } }
      // rails + sleepers
      g.strokeStyle = '#4a3020'; g.lineWidth = 4; g.setLineDash([3, 6]); path(g, 1); g.stroke(); g.setLineDash([]); g.strokeStyle = '#9aa0aa'; g.lineWidth = 1.5; path(g, -2); g.stroke();
    }
    furnishTunnels(g, icons);
    if (lift) { g.fillStyle = '#6a5a52'; g.fillRect(lift.x - 24, lift.y0, 48, lift.y1 - lift.y0); g.fillStyle = '#140e10'; g.fillRect(lift.x - 20, lift.y0, 40, lift.y1 - lift.y0); g.strokeStyle = '#5a3c22'; g.lineWidth = 3; for (let y = lift.y0 + 20; y < lift.y1; y += 40) { g.beginPath(); g.moveTo(lift.x - 20, y); g.lineTo(lift.x + 20, y); g.stroke(); } g.fillStyle = '#5a3c22'; g.fillRect(lift.x - 30, lift.y0 - 30, 6, 30); g.fillRect(lift.x + 24, lift.y0 - 30, 6, 30); g.fillRect(lift.x - 32, lift.y0 - 34, 64, 6); g.fillStyle = '#8a8a90'; U.circle(g, lift.x, lift.y0 - 31, 6); g.fill(); }
    // halls
    for (const h of halls) {
      const { x0, x1, w, ceil, floor, mid, k, c } = h, r = U.rng(h.seed);
      g.save(); g.globalAlpha = k;
      // massive frame of dark stone with a gold inlay line
      const outer = { ...h, x0: x0 - 16, x1: x1 + 16, ceil: ceil - 30, floor: floor + 18 };
      g.fillStyle = '#241c22'; hallArch(g, outer); g.fill();
      g.strokeStyle = '#c9a43a'; g.lineWidth = 2; hallArch(g, { ...h, x0: x0 - 8, x1: x1 + 8, ceil: ceil - 22, floor: floor + 18 }); g.stroke();
      // rune band over the hall: dark lintel with gold chevrons and a diamond emblem in the middle
      { const by = ceil - 30, bw = w - h.arch * 1.4; g.fillStyle = '#16121a'; g.fillRect(mid - bw / 2, by + 4, bw, 14); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.4; g.beginPath(); for (let x = mid - bw / 2 + 4, k = 0; x < mid + bw / 2 - 4; x += 8, k++) g.lineTo(x, by + (k % 2 ? 7 : 15)); g.stroke();
        g.fillStyle = '#16121a'; g.beginPath(); g.moveTo(mid, by - 6); g.lineTo(mid + 16, by + 11); g.lineTo(mid, by + 28); g.lineTo(mid - 16, by + 11); g.fill(); g.strokeStyle = '#e8c547'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#e8c547'; g.fillRect(mid - 6, by + 6, 12, 4); g.fillRect(mid - 1.5, by + 9, 3, 10); runes.push({ x: mid, y: by + 11, r: 22, h }); }
      // back wall: polished dark stone with a carved diamond lattice, lit warm from the floor
      hallArch(g, h); g.save(); g.clip();
      const wg = g.createLinearGradient(0, ceil, 0, floor); wg.addColorStop(0, '#1c161c'); wg.addColorStop(1, '#36261e'); g.fillStyle = wg; g.fillRect(x0, ceil - 40, w, floor - ceil + 40);
      g.strokeStyle = 'rgba(255,200,140,.07)'; g.lineWidth = 2; const D = 46; for (let k = -Math.ceil((floor - ceil) / D) - 2; k < w / D + 2; k++) { g.beginPath(); g.moveTo(x0 + k * D, floor); g.lineTo(x0 + k * D + (floor - ceil + 40), ceil - 40); g.stroke(); g.beginPath(); g.moveTo(x0 + k * D, ceil - 40); g.lineTo(x0 + k * D + (floor - ceil + 40), floor); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0, ceil - 40, w, 22);
      // glowing rune strips on the wall where no icon sits
      for (let x = x0 + 46; x < x1 - 46; x += 70) { if (c.icons.some((ic) => Math.abs(ic.cx - x) < 50)) continue; const y0 = ceil + h.arch * 0.6, y1 = floor - 40; if (y1 - y0 < 40) continue; g.fillStyle = 'rgba(10,8,12,.6)'; g.fillRect(x - 5, y0, 10, y1 - y0); runes.push({ x, y0, y1, strip: true, h, ph: r() * TAU }); }
      g.fillStyle = 'rgba(8,6,10,.35)'; for (const ic of c.icons) { g.beginPath(); g.roundRect(ic.cx - 46, ic.cy - 40, 92, 112, 10); g.fill(); }
      const vg = g.createRadialGradient(mid, floor - 30, 20, mid, (ceil + floor) / 2, Math.max(w, floor - ceil) * 0.75); vg.addColorStop(0, 'rgba(255,170,90,.16)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(x0, ceil - 40, w, floor - ceil + 40);
      g.restore();
      // square pillars with stepped capitals and gold bands
      for (const px of [x0 + 16, x1 - 16]) { const pt = ceil + h.arch * 0.7; g.fillStyle = '#3e3438'; g.fillRect(px - 12, pt, 24, floor - pt); g.fillStyle = 'rgba(255,220,180,.08)'; g.fillRect(px - 12, pt, 6, floor - pt); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px + 6, pt, 6, floor - pt);
        g.fillStyle = '#4e4246'; g.fillRect(px - 16, pt - 6, 32, 8); g.fillRect(px - 20, pt - 12, 40, 6); g.fillRect(px - 16, floor - 10, 32, 10); g.fillStyle = '#c9a43a'; g.fillRect(px - 20, pt - 13, 40, 2); g.fillRect(px - 12, pt + 24, 24, 3); g.fillRect(px - 12, floor - 30, 24, 3); }
      // chandeliers hanging from the ceiling (between the icons)
      for (let i = 0, n = 0; i < 30 && n < Math.max(1, Math.floor(w / 300)); i++) { const cx = x0 + 60 + r() * (w - 120), cy = ceil + 30; if (U.onIcon(c.icons, cx, cy + 10, 30) || runes.some((q) => q.chand && Math.abs(q.x - cx) < 120)) continue; n++;
        g.strokeStyle = '#5a5054'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, ceil - 8); g.lineTo(cx, cy); g.moveTo(cx, cy - 6); g.lineTo(cx - 16, cy); g.moveTo(cx, cy - 6); g.lineTo(cx + 16, cy); g.stroke(); g.fillStyle = '#6a5a3a'; U.ellipse(g, cx, cy, 18, 3); g.fill(); g.fillStyle = '#c9a43a'; U.ellipse(g, cx, cy - 1, 18, 1.2); g.fill();
        for (const dx of [-15, -5, 5, 15]) { g.fillStyle = '#efe0c0'; g.fillRect(cx + dx - 1.5, cy - 8, 3, 7); torches.push({ x: cx + dx, y: cy - 10, h, ph: r() * TAU, small: true }); } runes.push({ x: cx, chand: true }); }
      // banners between icons (angular, gold-trimmed)
      for (let i = 0, n = 0; i < 20 && n < Math.floor(w / 220) + 1; i++) { const bx = x0 + 50 + r() * (w - 100), by = ceil + h.arch * 0.5 + 6; if (U.onIcon(c.icons, bx, by + 30, 18) || U.onIcon(c.icons, bx, by + 70, 18) || runes.some((q) => q.strip && Math.abs(q.x - bx) < 24)) continue; n++; const col = U.pick(['#8a1f24', '#1f4a8a', '#2a6a2e']); g.fillStyle = '#c9a43a'; g.fillRect(bx - 16, by - 2, 32, 4); g.fillStyle = col; g.beginPath(); g.moveTo(bx - 13, by); g.lineTo(bx + 13, by); g.lineTo(bx + 13, by + 60); g.lineTo(bx, by + 72); g.lineTo(bx - 13, by + 60); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx - 9, by + 4); g.lineTo(bx + 9, by + 4); g.lineTo(bx + 9, by + 56); g.lineTo(bx, by + 64); g.lineTo(bx - 9, by + 56); g.closePath(); g.stroke(); g.fillStyle = '#e0c050'; g.beginPath(); g.moveTo(bx, by + 16); g.lineTo(bx + 7, by + 28); g.lineTo(bx, by + 40); g.lineTo(bx - 7, by + 28); g.fill(); }
      // torches on the wall
      for (let i = 0, n = 0; i < 40 && n < 2 + Math.floor(w / 260); i++) { const tx = x0 + 34 + r() * (w - 68), ty = U.lerp(ceil + h.arch, floor - 40, 0.2 + r() * 0.5); if (U.onIcon(c.icons, tx, ty, 16) || torches.some((q) => U.dist(q.x, q.y, tx, ty) < 90)) continue; n++; g.fillStyle = '#3a2a1a'; g.fillRect(tx - 2, ty, 4, 16); g.fillStyle = '#6a6a72'; g.beginPath(); g.moveTo(tx - 6, ty); g.lineTo(tx + 6, ty); g.lineTo(tx + 3, ty + 5); g.lineTo(tx - 3, ty + 5); g.fill(); torches.push({ x: tx, y: ty - 4, h, ph: r() * TAU }); }
      // floor: thick flagstones
      { const fg = g.createLinearGradient(0, floor, 0, floor + 18); fg.addColorStop(0, '#4a3c3a'); fg.addColorStop(1, '#2a2226'); g.fillStyle = fg; g.fillRect(x0 - 16, floor, w + 32, 18); g.fillStyle = '#c9a43a'; g.fillRect(x0 - 16, floor, w + 32, 2); g.fillStyle = 'rgba(255,200,140,.12)'; for (let x = x0 - 16; x < x1 + 16; x += 30) { g.beginPath(); g.moveTo(x, floor + 3); g.lineTo(x + 15, floor + 10); g.lineTo(x, floor + 17); g.lineTo(x - 15, floor + 10); g.closePath(); g.fill(); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 - 16, floor + 14, w + 32, 4); }
      // furniture on free floor
      const freeX = (x, half) => !c.icons.some((ic) => Math.abs(ic.cx - x) < 46 + half && ic.cy + 70 > floor - 40);
      const items = r() < 0.5 || forges.length ? ['barrels', 'table', 'shelf', 'crates', 'anvil'] : ['forge', 'barrels', 'table', 'crates'];
      for (let i = 0, n = 0; i < 30 && n < Math.max(1, Math.floor(w / 160)); i++) {
        const kind = items[(r() * items.length) | 0], fx = x0 + 40 + r() * (w - 80); if (!freeX(fx, 30)) continue; n++; const fy = floor;
        if (kind === 'barrels') { for (const [dx, dy] of [[-14, 0], [14, 0], [0, -24]]) { g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(fx + dx - 11, fy + dy - 24, 22, 24, 4); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(fx + dx - 11, fy + dy - 19, 22, 2.5); g.fillRect(fx + dx - 11, fy + dy - 7, 22, 2.5); } }
        else if (kind === 'table') { g.fillStyle = '#7a5030'; g.fillRect(fx - 26, fy - 22, 52, 6); g.fillRect(fx - 22, fy - 16, 5, 16); g.fillRect(fx + 17, fy - 16, 5, 16); g.fillStyle = '#c9a43a'; for (const dx of [-14, 2, 14]) { g.fillRect(fx + dx - 3, fy - 30, 7, 8); } g.fillStyle = '#fff8e0'; g.fillRect(fx - 11, fy - 32, 7, 3); g.fillStyle = '#4a3a2a'; g.fillRect(fx - 34, fy - 12, 8, 12); g.fillRect(fx + 26, fy - 12, 8, 12); }
        else if (kind === 'shelf') { g.fillStyle = '#5a3a22'; g.fillRect(fx - 22, fy - 50, 44, 50); g.fillStyle = '#3a2414'; for (const y of [fy - 46, fy - 30, fy - 14]) g.fillRect(fx - 19, y, 38, 12); for (const y of [fy - 46, fy - 30, fy - 14]) for (let b = 0; b < 5; b++) { g.fillStyle = U.pick(['#8a2f2f', '#2f5a8a', '#c9a43a', '#3f6e3a', '#7a7a80']); g.fillRect(fx - 17 + b * 7, y + 2, 5, 10); } }
        else if (kind === 'crates') { g.fillStyle = '#8a6a3a'; g.fillRect(fx - 20, fy - 20, 22, 20); g.fillRect(fx + 2, fy - 16, 18, 16); g.fillRect(fx - 12, fy - 36, 18, 16); g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; g.strokeRect(fx - 20, fy - 20, 22, 20); g.strokeRect(fx + 2, fy - 16, 18, 16); g.strokeRect(fx - 12, fy - 36, 18, 16); g.fillStyle = '#e8c547'; U.circle(g, fx - 4, fy - 38, 3); g.fill(); }
        else if (kind === 'anvil') { g.fillStyle = '#4a4a52'; g.fillRect(fx - 6, fy - 14, 12, 14); g.beginPath(); g.moveTo(fx - 20, fy - 22); g.lineTo(fx + 16, fy - 22); g.lineTo(fx + 12, fy - 14); g.lineTo(fx - 12, fy - 14); g.closePath(); g.fill(); g.beginPath(); g.moveTo(fx - 20, fy - 22); g.lineTo(fx - 28, fy - 19); g.lineTo(fx - 16, fy - 16); g.fill(); }
        else if (kind === 'forge') { g.fillStyle = '#6a5a52'; g.beginPath(); g.moveTo(fx - 30, fy); g.lineTo(fx - 30, fy - 34); g.lineTo(fx - 14, fy - 60); g.lineTo(fx + 14, fy - 60); g.lineTo(fx + 30, fy - 34); g.lineTo(fx + 30, fy); g.fill(); g.fillStyle = '#140808'; g.beginPath(); g.arc(fx, fy - 16, 16, Math.PI, 0); g.lineTo(fx + 16, fy - 4); g.lineTo(fx - 16, fy - 4); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(fx + 36, fy - 14, 12, 14); g.fillRect(fx + 30, fy - 22, 30, 8); forges.push({ x: fx, y: fy - 12, ax: fx + 44, ay: fy - 22, h }); }
      }
      // furnished end alcoves (between the end pillar and the first icon)
      const sets = h.throne ? ['throne', 'feast'] : ['library', 'armory', 'kitchen', 'feast'];
      if (h.extL) alcove(g, h.big ? sets[(h.seed >> 1) % sets.length] : 'toolshed', x0 + 30, c.x0 - 48, floor, r, h);
      if (h.extR) alcove(g, h.big ? (h.throne ? sets[1] : sets[((h.seed >> 1) + 1) % sets.length]) : 'toolshed', c.x1 + 48, x1 - 30, floor, r, h);
      g.restore();
    }
    for (const q of galleries) { if (!niches.some((n) => Math.abs(n.y - q.pts[1][1]) < 10 && Math.abs(n.x - q.pts[1][0]) < 90)) { const ex = q.pts[1][0], y = q.pts[1][1] + 4; dig.push({ x: ex - q.side * 18, y, face: ex + q.side * 4, side: q.side, ph: Math.random() * TAU }); } }
    // dig sites: little alcoves off the tunnels / halls where miners work
    for (const h of halls) { const side = (h.seed % 2) ? 1 : -1, x = side > 0 ? h.x1 + 70 : h.x0 - 70, y = h.floor - 4; if (x < 30 || x > E.w - 30 || U.onIcon(E.icons, x, y - 30, 30)) continue; if (tunnels.concat(galleries).some((t) => t.pts.some(([px, py]) => U.dist(px, py, x, y) < 60))) continue; g.fillStyle = '#6a5a52'; U.blob(g, x - side * 30, y - 24, 40, h.seed, 0.25, 14); g.fill(); g.fillStyle = '#1a1214'; U.blob(g, x - side * 30, y - 24, 34, h.seed, 0.25, 14); g.fill(); g.fillStyle = '#1a1214'; g.fillRect(Math.min(x - side * 30, side > 0 ? h.x1 : h.x0), y - 50, Math.abs(x - side * 30 - (side > 0 ? h.x1 : h.x0)), 50); dig.push({ x: x - side * 10, y, face: x + side * 6, side, ph: Math.random() * TAU }); }
  }
  // ------------------------------------------------------------ tunnel furnishings (cached) + their live bits
  // Hanging lanterns on the beams, barrels/crates/sacks/rope/pickaxes/ore piles on the tunnel floor, glowing cave
  // mushrooms, cobwebs and stalactites, plus wider niches: a bunk room (a snoring dwarf), a rune shrine, an ale
  // cellar and a mushroom farm. Bats hang from the tunnel roof and scatter from the lantern.
  let lamps = [], shrooms = [], niches = [], bats = [], glints = [], galleries = [], hoard = null, gears = [], braziers = [], goldFall = null, runes = [];
  function furnishTunnels(g, icons) {
    lamps = []; niches = []; bats = [];
    const inHall = (x, y) => halls.some((h) => x > h.x0 - 24 && x < h.x1 + 24 && y > h.ceil - 20 && y < h.floor + 24);
    const free = (x, y, pad = 10) => !inHall(x, y) && !U.onIcon(E.icons, x, y - 20, pad) && x > 10 && x < E.w - 10;
    for (const t of tunnels.concat(galleries)) {
      const P = t.pts, r = U.rng(Math.round(P[0][0] * 7 + P[0][1] * 3)); let fi = 0;
      for (let i = 1; i < P.length; i++) {
        const [ax, ay] = P[i - 1], [bx, by] = P[i], len = Math.hypot(bx - ax, by - ay), flat = Math.abs(by - ay) < 4;
        // lanterns hang from every other timber frame
        for (let d = 30; d < len - 10; d += 70, fi++) { const f = d / len, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f); if (fi % 2 || !free(x, y)) continue; g.strokeStyle = '#3a3a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 50); g.lineTo(x, y - 42); g.stroke(); g.fillStyle = '#3a2a1a'; g.fillRect(x - 4, y - 43, 8, 2); g.fillStyle = '#ffd98a'; g.fillRect(x - 3, y - 41, 6, 8); g.fillStyle = '#3a2a1a'; g.fillRect(x - 4, y - 33, 8, 2); lamps.push({ x, y: y - 37, ph: r() * TAU });
          // cobweb in the top corner of the frame
          if (r() < 0.35) { const sd = r() < 0.5 ? -1 : 1, cx = x + sd * 3, cy = y - 50; g.strokeStyle = 'rgba(220,220,230,.28)'; g.lineWidth = 0.8; g.beginPath(); for (let k = 0; k < 4; k++) { const a = (sd > 0 ? 0 : Math.PI) + sd * k * 0.5; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 18, cy + Math.abs(Math.sin(a)) * 18); } for (const rr of [6, 11, 16]) { g.moveTo(cx + sd * rr, cy); g.quadraticCurveTo(cx + sd * rr * 0.6, cy + rr * 0.5, cx, cy + rr); } g.stroke(); } }
        // stalactites on the roof
        for (let d = 10 + r() * 30; d < len - 10; d += 26 + r() * 40) { const f = d / len, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f) - 54; if (inHall(x, y + 30)) continue; const L = 5 + r() * 9; g.fillStyle = '#3a3036'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(x, y + L); g.fill(); }
        // bats roosting
        if (r() < 0.7) { const f = 0.2 + r() * 0.6, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f) - 52; if (free(x, y + 40)) for (let k = 0; k < 2 + ((r() * 3) | 0); k++) bats.push({ hx: x + k * 9 - 9, hy: y + (k % 2) * 2, x: x + k * 9 - 9, y, state: 'hang', t: 0, ph: r() * TAU }); }
        if (!flat) {
          // steep ramps: only glowing mushrooms clinging to the walls
          for (let d = 40; d < len - 20; d += 90) { const f = d / len, x = U.lerp(ax, bx, f) + 6, y = U.lerp(ay, by, f) - 6; if (free(x, y) && r() < 0.6) mushroomPatch(g, x, y, r); }
          continue;
        }
        // a niche (side room) on long flat stretches
        if (len > 150 && r() < 0.85) { const x = U.lerp(ax, bx, 0.5) + (r() - 0.5) * (len - 140) * 0.5, kinds = ['bunk', 'shrine', 'cellar', 'farm'], kind = kinds[(Math.abs(Math.round(x * 13 + ay)) + niches.length) % 4]; if (free(x - 40, ay, 14) && free(x + 40, ay, 14) && free(x, ay - 70, 14) && !niches.some((n) => Math.abs(n.x - x) < 130 && Math.abs(n.y - ay) < 90)) { niche(g, x, ay, kind, r); continue; } }
        // props on the tunnel floor between the frames
        for (let d = 65; d < len - 25; d += 70) { const f = d / len, x = U.lerp(ax, bx, f), y = ay; if (!free(x, y) || r() < 0.25) continue; const k = (r() * 7) | 0;
          if (k === 0) { for (const dx of [-8, 8]) { g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(x + dx - 7, y - 16, 14, 16, 3); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(x + dx - 7, y - 13, 14, 2); g.fillRect(x + dx - 7, y - 5, 14, 2); } }
          else if (k === 1) { g.fillStyle = '#8a6a3a'; g.fillRect(x - 12, y - 18, 18, 18); g.fillRect(x + 6, y - 12, 12, 12); g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.2; g.strokeRect(x - 12, y - 18, 18, 18); g.beginPath(); g.moveTo(x - 12, y - 18); g.lineTo(x + 6, y); g.stroke(); g.strokeRect(x + 6, y - 12, 12, 12); }
          else if (k === 2) { for (const [dx, s] of [[-7, 1], [6, 0.85]]) { g.fillStyle = '#b89a6a'; U.ellipse(g, x + dx, y - 8 * s, 8 * s, 8 * s); g.fill(); g.fillStyle = '#9a7a4a'; g.fillRect(x + dx - 2, y - 17 * s, 4, 3); } }
          else if (k === 3) { g.strokeStyle = '#6a4428'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 8, y - 30); g.stroke(); g.strokeStyle = '#9aa0aa'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y - 32); g.quadraticCurveTo(x + 8, y - 36, x + 16, y - 28); g.stroke(); g.strokeStyle = '#b8864b'; g.lineWidth = 2; for (let q = 0; q < 3; q++) { U.ellipse(g, x + 14, y - 3 - q * 2.5, 7 - q, 2.5); g.stroke(); } }
          else if (k === 4) { g.fillStyle = '#4a4248'; U.blob(g, x, y - 6, 12, (r() * 1e6) | 0, 0.25, 10); g.fill(); g.fillRect(x - 12, y - 4, 24, 4); for (let q = 0; q < 7; q++) { const gx = x + (r() - 0.5) * 18, gy = y - 3 - r() * 10; g.fillStyle = '#e8c547'; g.fillRect(gx, gy, 2.4, 2); glints.push({ x: gx + 1, y: gy + 1, ph: r() * TAU }); } }
          else if (k === 5) mushroomPatch(g, x, y, r);
          else { g.fillStyle = '#5a3a22'; g.fillRect(x - 2, y - 26, 4, 26); g.fillStyle = '#7a5030'; g.beginPath(); g.moveTo(x - 2, y - 26); g.lineTo(x + 18, y - 26); g.lineTo(x + 22, y - 21); g.lineTo(x + 18, y - 16); g.lineTo(x - 2, y - 16); g.fill(); g.fillStyle = '#e8d8a8'; g.font = '700 7px Georgia, serif'; g.textAlign = 'center'; g.fillText(U.pick(['ᚠᚢᚦ', 'MINE', 'ALE →', 'ᚱᚲᚷ']), x + 9, y - 19); }
        }
      }
    }
  }
  function mushroomPatch(g, x, y, r) { const col = r() < 0.5 ? ['#3ad6c8', 'rgba(80,240,220,A)'] : ['#6a9cff', 'rgba(110,160,255,A)']; for (let q = 0; q < 4; q++) { const mx = x + (q - 1.5) * 5 + (r() - 0.5) * 3, h = 5 + r() * 6, cr = 3 + r() * 2; g.fillStyle = '#d8d0c0'; g.fillRect(mx - 0.8, y - h, 1.6, h); g.fillStyle = col[0]; g.beginPath(); g.arc(mx, y - h, cr, Math.PI, 0); g.fill(); } shrooms.push({ x, y: y - 8, c: col[1], ph: r() * TAU }); }
  function niche(g, x, y, kind, r) {
    const w = 104, h = 86;
    g.fillStyle = '#6a5a52'; g.beginPath(); g.moveTo(x - w / 2 - 8, y + 2); g.lineTo(x - w / 2 - 8, y - h + 26); g.quadraticCurveTo(x - w / 2 - 8, y - h - 8, x, y - h - 8); g.quadraticCurveTo(x + w / 2 + 8, y - h - 8, x + w / 2 + 8, y - h + 26); g.lineTo(x + w / 2 + 8, y + 2); g.fill();
    g.fillStyle = '#1e1618'; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + 26); g.quadraticCurveTo(x - w / 2, y - h, x, y - h); g.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y - h + 26); g.lineTo(x + w / 2, y); g.fill();
    g.save(); g.clip(); for (let yy = y - 12, row = 0; yy > y - h - 10; yy -= 12, row++) for (let xx = x - w / 2 - 20 + (row % 2) * 14; xx < x + w / 2; xx += 28) { g.fillStyle = `rgba(${80 + r() * 25},${58 + r() * 16},${48 + r() * 12},.4)`; g.fillRect(xx + 1, yy + 1, 26, 10); } g.restore();
    g.fillStyle = '#5e5048'; g.fillRect(x - w / 2 - 8, y, w + 16, 4);
    g.strokeStyle = '#4a3020'; g.lineWidth = 4; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(x - w / 2 - 8, y + 1); g.lineTo(x + w / 2 + 8, y + 1); g.stroke(); g.setLineDash([]); g.strokeStyle = '#9aa0aa'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w / 2 - 8, y - 2); g.lineTo(x + w / 2 + 8, y - 2); g.stroke();
    if (kind === 'bunk') { g.fillStyle = '#6a4428'; g.fillRect(x - 40, y - 26, 6, 26); g.fillRect(x + 30, y - 26, 6, 26); g.fillRect(x - 40, y - 16, 76, 5); g.fillStyle = '#8a2f2f'; g.beginPath(); g.roundRect(x - 30, y - 24, 58, 9, 3); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(x - 30, y - 21, 58, 1.5); g.fillStyle = '#efe6d6'; g.beginPath(); g.roundRect(x - 36, y - 25, 14, 8, 3); g.fill(); g.fillStyle = '#e8b890'; U.circle(g, x - 26, y - 25, 5); g.fill(); g.fillStyle = '#d9d2c4'; g.beginPath(); g.moveTo(x - 23, y - 26); g.quadraticCurveTo(x - 12, y - 24, x - 14, y - 18); g.quadraticCurveTo(x - 20, y - 20, x - 24, y - 21); g.fill(); g.fillStyle = '#8a2f2f'; g.beginPath(); g.moveTo(x - 31, y - 28); g.quadraticCurveTo(x - 26, y - 38, x - 20, y - 29); g.fill(); g.fillStyle = '#fff'; U.circle(g, x - 18, y - 36, 1.6); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(x + 12, y - 36, 10, 10); g.fillStyle = '#3a2a1a'; g.fillRect(x + 14, y - 46, 14, 2); niches.push({ kind, x, y, zx: x - 20, zy: y - 36 }); }
    else if (kind === 'shrine') { g.fillStyle = '#7a7a84'; g.fillRect(x - 12, y - 10, 24, 10); g.fillStyle = '#8a8a94'; g.beginPath(); g.roundRect(x - 9, y - 44, 18, 34, 4); g.fill(); U.circle(g, x, y - 50, 8); g.fill(); g.fillStyle = '#9a9aa4'; g.beginPath(); g.moveTo(x - 6, y - 48); g.quadraticCurveTo(x, y - 26, x + 6, y - 48); g.fill(); g.fillStyle = '#6a6a72'; g.fillRect(x - 13, y - 58, 26, 4); g.fillRect(x - 8, y - 62, 16, 4); g.fillStyle = '#4a4a52'; for (const dx of [-30, 30]) { g.fillRect(x + dx - 5, y - 16, 10, 16); g.fillRect(x + dx - 7, y - 18, 14, 3); } niches.push({ kind, x, y, b: [[x - 30, y - 22], [x + 30, y - 22]], rune: [x, y - 30] }); }
    else if (kind === 'cellar') { g.fillStyle = '#5a3a22'; g.fillRect(x - 44, y - 50, 4, 50); g.fillRect(x + 40, y - 50, 4, 50); g.fillRect(x - 44, y - 26, 88, 4); g.fillRect(x - 44, y - 52, 88, 4); for (const [dx, dy] of [[-28, -2], [-6, -2], [16, -2], [-17, -28], [5, -28], [27, -28]]) { g.fillStyle = '#6a4428'; U.circle(g, x + dx, y + dy - 11, 10); g.fill(); g.strokeStyle = '#4a4a52'; g.lineWidth = 1.5; U.circle(g, x + dx, y + dy - 11, 7); g.stroke(); g.fillStyle = '#3a2414'; U.circle(g, x + dx, y + dy - 11, 2); g.fill(); } g.fillStyle = '#c9a43a'; for (const dx of [-30, -20, 22, 32]) { g.fillRect(x + dx, y - 62, 6, 9); g.fillStyle = '#fff8e0'; g.fillRect(x + dx, y - 63, 6, 2); g.fillStyle = '#c9a43a'; } niches.push({ kind, x, y }); }
    else { for (const dy of [0, -24]) { g.fillStyle = '#4a3020'; g.fillRect(x - 42, y + dy - 6, 84, 6); for (let q = 0; q < 7; q++) { const mx = x - 36 + q * 12, hh = 6 + ((q * 5 + dy) % 4); g.fillStyle = '#d8d0c0'; g.fillRect(mx - 1, y + dy - 6 - hh, 2, hh); g.fillStyle = q % 2 ? '#3ad6c8' : '#6a9cff'; g.beginPath(); g.arc(mx, y + dy - 6 - hh, 4.5, Math.PI, 0); g.fill(); } shrooms.push({ x, y: y + dy - 14, c: 'rgba(90,220,230,A)', ph: r() * TAU, big: true }); } g.fillStyle = '#5a3a22'; g.fillRect(x - 46, y - 30, 4, 30); g.fillRect(x + 42, y - 30, 4, 30); niches.push({ kind, x, y }); }
  }
  function updTunnels(dt) {
    const m = E.mouse;
    for (const b of bats) {
      b.ph += dt;
      if (b.state === 'hang') { if (m.power > 0.3 && U.dist(m.x, m.y, b.hx, b.hy) < 90) { b.state = 'fly'; b.t = U.rand(5, 9); b.vx = U.rand(-60, 60); b.vy = U.rand(40, 80); if (quipCool < 0 && Math.random() < 0.3) { E.say(b.hx, b.hy + 20, U.pick(['some of us work nights!', 'lights OFF, this is a bat dormitory', 'you woke the whole colony. happy?']), 1.8); quipCool = 6; } } }
      else { b.t -= dt; const tx = b.t > 1.5 ? b.hx + Math.cos(b.ph * 2.3) * 60 : b.hx, ty = b.t > 1.5 ? b.hy + 20 + Math.sin(b.ph * 3.1) * 16 : b.hy; b.vx += (tx - b.x) * 3 * dt; b.vy += (ty - b.y) * 3 * dt; b.vx *= 1 - dt * 1.5; b.vy *= 1 - dt * 1.5; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t < 0 && U.dist(b.x, b.y, b.hx, b.hy) < 6) { b.state = 'hang'; b.x = b.hx; b.y = b.hy; } }
    }
  }
  function drawHoard(g, t) {
    if (!hoard) return; const { x, y } = hoard, br = Math.sin(t * 0.9 + hoard.ph), m = E.mouse, stir = m.power > 0.3 && U.dist(m.x, m.y, x, y) < 140 ? 1 : 0;
    g.save(); g.translate(x + 4, y + 10);
    // tail curling round the hoard
    g.strokeStyle = '#7a1f24'; g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 6); g.quadraticCurveTo(72, 4, 64, -14); g.quadraticCurveTo(58, -26, 44, -20); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(44, -20); g.lineTo(36, -16); g.stroke(); g.fillStyle = '#5a1418'; g.beginPath(); g.moveTo(36, -22); g.lineTo(26, -16); g.lineTo(36, -10); g.fill();
    // body (breathing)
    g.save(); g.scale(1, 1 + br * 0.035); g.fillStyle = '#8e2a2e'; U.ellipse(g, 0, -6, 44, 20); g.fill(); g.fillStyle = '#c0533a'; U.ellipse(g, -2, 4, 36, 9); g.fill(); g.fillStyle = '#6a1a20'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 9 - 4, -24); g.lineTo(i * 9, -32 - (3 - Math.abs(i))); g.lineTo(i * 9 + 4, -24); g.fill(); } g.restore();
    // folded wing
    g.fillStyle = '#6a1a20'; g.beginPath(); g.moveTo(-14, -18); g.quadraticCurveTo(6, -46 - br * 2, 30, -28); g.lineTo(22, -20); g.lineTo(14, -24); g.lineTo(6, -16); g.closePath(); g.fill(); g.strokeStyle = '#4a1014'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-14, -18); g.lineTo(22, -20); g.moveTo(0, -30); g.lineTo(14, -24); g.stroke();
    // head resting on the gold, one eye opens when the lantern comes close
    g.save(); g.translate(-46, 2 - stir * 4); g.rotate(-0.1 - stir * 0.15); g.fillStyle = '#8e2a2e'; U.ellipse(g, 0, 0, 20, 10); g.fill(); U.ellipse(g, -16, 3, 12, 7); g.fill(); g.fillStyle = '#e8dcc0'; for (const [hx, hy] of [[8, -8], [14, -6]]) { g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + 8, hy - 10, hx + 16, hy - 8); g.lineTo(hx + 4, hy + 2); g.fill(); }
    g.fillStyle = '#4a1014'; U.circle(g, -24, 2, 1.4); g.fill(); if (stir) { g.fillStyle = '#ffd23f'; U.ellipse(g, -2, -3, 3.6, 2.4); g.fill(); g.fillStyle = '#111'; g.fillRect(-2.6, -5, 1.2, 4); } else { g.strokeStyle = '#4a1014'; g.lineWidth = 1.2; g.beginPath(); g.arc(-2, -3, 3, 0.2, Math.PI - 0.2); g.stroke(); } g.restore();
    g.restore();
    // smoke from the nostrils + snore
    const u = (t * 0.35) % 1; g.fillStyle = `rgba(150,140,140,${0.35 * Math.sin(u * Math.PI)})`; U.circle(g, x - 70 - u * 18, y + 12 - u * 26, 3 + u * 7); g.fill();
    if (!stir) { g.fillStyle = 'rgba(255,230,200,.8)'; g.font = '700 11px "Segoe UI", sans-serif'; g.textAlign = 'left'; for (let k = 0; k < 3; k++) { const v = ((t * 0.4 + k / 3) % 1); g.globalAlpha = Math.sin(v * Math.PI); g.fillText('Z', x - 40 + v * 20 + k * 3, y - 24 - v * 30); } g.globalAlpha = 1; }
    else if (quipCool < 0) { E.say(x - 46, y - 30, U.pick(['I can smell a burglar. and lantern oil.', 'every coin is counted. twice.', 'touch the gold and you become the gold', 'five more centuries, then I get up']), 2.4); quipCool = 8; }
  }
  function drawTunnelLife(g, t) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const l of lamps) { const f = 0.8 + Math.sin(t * 9 + l.ph) * 0.1 + Math.sin(t * 21 + l.ph) * 0.06; U.glow(g, l.x, l.y, 46 * f, 'rgba(255,170,80,A)', 0.4); U.glow(g, l.x, l.y, 8, 'rgba(255,240,180,A)', 0.8 * f); }
    for (const s of shrooms) U.glow(g, s.x, s.y, s.big ? 50 : 22, s.c, 0.3 + 0.15 * Math.sin(t * 1.6 + s.ph));
    for (const n of niches) { if (n.kind === 'shrine') { for (const [bx, by] of n.b) { const f = 0.8 + Math.sin(t * 11 + bx) * 0.15; U.glow(g, bx, by, 26 * f, 'rgba(255,140,50,A)', 0.7); } const p = 0.5 + 0.5 * Math.sin(t * 1.3); U.glow(g, n.rune[0], n.rune[1], 30, 'rgba(110,200,255,A)', 0.35 + p * 0.4); } else if (n.kind === 'cellar') U.glow(g, n.x, n.y - 40, 60, 'rgba(255,170,90,A)', 0.18); }
    for (const gl of glints) { const s = Math.sin(t * 2.5 + gl.ph); if (s > 0.9) U.glow(g, gl.x, gl.y, 7, 'rgba(255,240,160,A)', (s - 0.9) * 9); }
    g.restore();
    for (const n of niches) { if (n.kind === 'shrine') { for (const [bx, by] of n.b) { const f = Math.sin(t * 13 + bx) * 1.5; g.fillStyle = '#ffb04a'; g.beginPath(); g.moveTo(bx - 4, by + 4); g.quadraticCurveTo(bx - 3, by - 4, bx + f * 0.5, by - 9 - f); g.quadraticCurveTo(bx + 3, by - 4, bx + 4, by + 4); g.fill(); } const p = 0.5 + 0.5 * Math.sin(t * 1.3); g.fillStyle = `rgba(150,225,255,${0.5 + p * 0.5})`; g.font = '700 10px Georgia, serif'; g.textAlign = 'center'; g.fillText('ᚱ', n.rune[0], n.rune[1] + 4); }
      else if (n.kind === 'bunk') { g.fillStyle = 'rgba(230,230,240,.85)'; g.font = '700 9px "Segoe UI", sans-serif'; g.textAlign = 'left'; for (let k = 0; k < 3; k++) { const u = ((t * 0.5 + k / 3) % 1); g.globalAlpha = Math.sin(u * Math.PI); g.fillText('z', n.zx + u * 14 + k * 2, n.zy - u * 22); } g.globalAlpha = 1; } }
    g.fillStyle = '#120c10';
    for (const b of bats) { g.save(); g.translate(b.x, b.y); if (b.state === 'hang') { g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-4, 7, 0, 10); g.quadraticCurveTo(4, 7, 3, 0); g.fill(); g.fillRect(-0.6, -2, 1.2, 2); } else { const f = Math.sin(b.ph * 26); U.ellipse(g, 0, 0, 3, 2.2); g.fill(); g.beginPath(); g.moveTo(-1, 0); g.lineTo(-8, -5 * f); g.lineTo(-10, 1); g.lineTo(-5, 2); g.closePath(); g.moveTo(1, 0); g.lineTo(8, -5 * f); g.lineTo(10, 1); g.lineTo(5, 2); g.closePath(); g.fill(); } g.restore(); }
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ dwarves + carts
  function mkDwarf(i) { return { i, x: 0, y: 0, dir: 1, ph: Math.random() * TAU, beard: BEARD[i % BEARD.length], tunic: TUNIC[(i * 3) % TUNIC.length], tool: i % 3, hall: null, route: null, u: 0, wait: U.rand(0, 3), say: 0 }; }
  function init() { makeBg(); dwarves = Array.from({ length: 7 }, (_, i) => mkDwarf(i)); carts = []; }
  init();
  function routePoint(t, u) { const P = t.pts; let total = 0; const seg = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); total += l; } let d = U.clamp(u, 0, 1) * total; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const f = seg[i] ? d / seg[i] : 0; return [U.lerp(P[i][0], P[i + 1][0], f), U.lerp(P[i][1], P[i + 1][1], f), total]; } d -= seg[i]; } return [P[0][0], P[0][1], total]; }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    const v = terrain.version; terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time; quipCool -= dt;
    if (terrain.version !== v) { for (const d of dwarves) { d.route = null; d.hall = null; } carts = carts.filter((c) => tunnels.includes(c.t)); }
    // dwarves: wander a hall floor, then take a tunnel to a neighbour
    for (const d of dwarves) {
      d.ph += dt * 8; if (!halls.length) continue;
      if (!d.hall && !d.route) { d.hall = halls[d.i % halls.length]; d.x = U.rand(d.hall.x0 + 30, d.hall.x1 - 30); d.tx = d.x; }
      if (d.route) { const [x, y, total] = routePoint(d.route.t, d.u); const sp = 40 / Math.max(1, total); d.u += d.route.dir * sp * dt; d.dir = d.route.dir * (d.route.t.pts[3][0] > d.route.t.pts[0][0] ? 1 : -1); d.x = x; d.y = y; if (d.u > 1 || d.u < 0) { d.hall = d.route.dir > 0 ? d.route.t.b : d.route.t.a; d.route = null; d.tx = U.rand(d.hall.x0 + 30, d.hall.x1 - 30); d.wait = U.rand(1, 4); } continue; }
      const h = d.hall; d.y = h.floor; const dd = d.tx - d.x;
      if (Math.abs(dd) > 3) { d.dir = Math.sign(dd); d.x += d.dir * 34 * dt; }
      else { d.wait -= dt; if (d.wait < 0) { const opts = tunnels.filter((q) => q.a === h || q.b === h); if (opts.length && Math.random() < 0.6) { const q = U.pick(opts), fromA = q.a === h; const [ex] = routePoint(q, fromA ? 0 : 1); d.tx = ex; d.next = { t: q, dir: fromA ? 1 : -1 }; } else { d.tx = U.rand(h.x0 + 30, h.x1 - 30); d.next = null; } d.wait = U.rand(1.5, 5); } }
      if (d.next && Math.abs(d.tx - d.x) <= 3) { d.route = d.next; d.u = d.next.dir > 0 ? 0 : 1; d.next = null; d.hall = null; }
      if (quipCool < 0 && Math.random() < dt * 0.02) { E.say(d.x, d.y - 40, U.pick(['we dug too deep. again. worth it.', 'my beard has its own pension plan', 'who drank my ale? it was me. I forgive me.', 'an honest day of hitting rocks', 'elves would have put a fountain here', 'more halls, more icons']), 2.4); quipCool = 9; }
    }
    // minecarts shuttle on the rails
    if (carts.length < Math.min(3, tunnels.length) && Math.random() < dt * 0.3) { const q = U.pick(tunnels); carts.push({ t: q, u: 0, dir: 1, load: U.pick(['gold', 'gems', 'coal']) }); }
    for (let i = carts.length - 1; i >= 0; i--) { const c = carts[i], [x, y, total] = routePoint(c.t, c.u); c.x = x; c.y = y; c.u += c.dir * 90 / Math.max(1, total) * dt; if (c.u > 1 || c.u < 0) { c.dir *= -1; c.u = U.clamp(c.u, 0, 1); if (Math.random() < 0.3) carts.splice(i, 1); } }
    updTunnels(dt);
    // lift
    if (lift) { if (lift.wait > 0) lift.wait -= dt; else { lift.p += lift.dir * dt * 60 / Math.max(60, lift.y1 - lift.y0); if (lift.p > 1 || lift.p < 0) { lift.dir *= -1; lift.p = U.clamp(lift.p, 0, 1); lift.wait = U.rand(3, 6); } } }
    // miners + smith throw sparks
    for (const s of dig) { const sw = Math.sin(t * 5 + s.ph); if (sw > 0.95 && Math.random() < 0.5) { for (let k = 0; k < 4; k++) sparks.push({ x: s.face, y: s.y - 24, vx: -s.side * U.rand(20, 120), vy: U.rand(-140, -20), t: 0, c: '255,210,120' }); dust.push({ x: s.face, y: s.y - 20, t: 0, r: 6 }); } }
    for (const f of forges) { if (Math.sin(t * 6 + f.x) > 0.96 && Math.random() < 0.6) for (let k = 0; k < 6; k++) sparks.push({ x: f.ax, y: f.ay, vx: U.rand(-110, 110), vy: U.rand(-180, -40), t: 0, c: '255,180,80' }); }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.vy += 400 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > 0.8) sparks.splice(i, 1); } if (sparks.length > 200) sparks.splice(0, sparks.length - 200);
    // drips from hall ceilings
    if (halls.length && Math.random() < dt * 1.2) { const h = U.pick(halls); drips.push({ x: U.rand(h.x0 + 20, h.x1 - 20), y: h.ceil + 8, vy: 0, floor: h.floor }); }
    for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i]; d.vy += 600 * dt; d.y += d.vy * dt; if (d.y > d.floor) drips.splice(i, 1); }
    // rubble / dust / loot
    for (let i = rubble.length - 1; i >= 0; i--) { const p = rubble[i]; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.y > p.floor) { p.y = p.floor; p.vy *= -0.3; p.vx *= 0.6; p.rest += dt; } if (p.rest > 4) rubble.splice(i, 1); }
    for (let i = dust.length - 1; i >= 0; i--) { const p = dust[i]; p.t += dt; p.r += dt * 30; if (p.t > 1.4) dust.splice(i, 1); }
    for (let i = loot.length - 1; i >= 0; i--) { const p = loot[i]; p.t += dt; p.vy += 500 * dt; p.y = Math.min(p.floor, p.y + p.vy * dt); if (p.t > 6) loot.splice(i, 1); }
  }

  function drawDwarf(g, d) {
    const bob = Math.abs(Math.sin(d.ph)) * 1.5, st = Math.sin(d.ph) * 3; g.save(); g.translate(d.x, d.y); g.scale(d.dir, 1);
    g.fillStyle = '#2a1e16'; g.fillRect(-5 + st * 0.5, -8, 4, 8); g.fillRect(1 - st * 0.5, -8, 4, 8); g.fillStyle = '#1a1210'; g.fillRect(-6 + st * 0.5, -2, 6, 3); g.fillRect(0 - st * 0.5, -2, 6, 3);
    g.fillStyle = d.tunic; g.beginPath(); g.roundRect(-8, -24 - bob, 16, 17, 4); g.fill(); g.fillStyle = '#4a3020'; g.fillRect(-8, -12 - bob, 16, 3); g.fillStyle = '#c9a43a'; g.fillRect(-2, -12 - bob, 4, 3);
    g.fillStyle = '#e8b890'; U.circle(g, 1, -29 - bob, 6); g.fill(); g.fillStyle = '#d89a70'; U.circle(g, 6, -29 - bob, 2.2); g.fill();
    g.fillStyle = d.beard; g.beginPath(); g.moveTo(-4, -29 - bob); g.quadraticCurveTo(-3, -14 - bob, 3, -12 - bob); g.quadraticCurveTo(9, -16 - bob, 7, -28 - bob); g.fill();
    g.fillStyle = '#7a7a84'; g.beginPath(); g.arc(1, -32 - bob, 7, Math.PI, 0); g.fill(); g.fillRect(-7, -33 - bob, 16, 2.5); g.fillStyle = '#f2ead8'; g.beginPath(); g.moveTo(-5, -35 - bob); g.quadraticCurveTo(-11, -38 - bob, -10, -44 - bob); g.quadraticCurveTo(-7, -38 - bob, -3, -37 - bob); g.fill();
    g.fillStyle = '#111'; U.circle(g, 4, -30 - bob, 1); g.fill();
    if (d.tool === 0) { g.strokeStyle = '#6a4428'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-6, -14 - bob); g.lineTo(-12, -36 - bob); g.stroke(); g.strokeStyle = '#9aa0aa'; g.lineWidth = 3; g.beginPath(); g.moveTo(-20, -32 - bob); g.quadraticCurveTo(-12, -40 - bob, -4, -36 - bob); g.stroke(); }
    else if (d.tool === 1) { g.fillStyle = '#ffcf6a'; U.circle(g, 10, -14 - bob, 3.5); g.fill(); g.strokeStyle = '#4a4a52'; g.lineWidth = 1.5; g.strokeRect(7, -18 - bob, 6, 8); }
    else { g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(-14, -26 - bob, 9, 16, 3); g.fill(); g.fillStyle = '#9aa0aa'; g.fillRect(-14, -24 - bob, 9, 2); }
    g.restore();
  }
  function drawCart(g, c) {
    g.save(); g.translate(c.x, c.y - 2); g.fillStyle = '#4a4a52'; g.beginPath(); g.moveTo(-15, -18); g.lineTo(15, -18); g.lineTo(12, -4); g.lineTo(-12, -4); g.closePath(); g.fill(); g.fillStyle = '#6a6a72'; g.fillRect(-16, -19, 32, 3); g.fillStyle = '#2a2a30'; U.circle(g, -8, -3, 3.5); g.fill(); U.circle(g, 8, -3, 3.5); g.fill();
    const col = c.load === 'gold' ? '#e8c547' : c.load === 'gems' ? '#c77dff' : '#2a2428'; g.fillStyle = col; for (let i = 0; i < 6; i++) { U.circle(g, -10 + i * 4, -19 - (i % 2) * 3, 3.5); g.fill(); }
    if (c.load !== 'coal' && Math.sin(E.time * 8 + c.x * 0.1) > 0.7) { g.fillStyle = '#fff'; g.fillRect(-4, -26, 2, 2); }
    g.restore();
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, my = magmaY();
    g.drawImage(bg, 0, 0, W, H);
    // magma shimmer + heat glow
    g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += 60) { const a = 0.2 + 0.15 * Math.sin(t * 1.5 + x * 0.05); U.glow(g, x + Math.sin(t + x) * 10, my + 6, 50, 'rgba(255,120,30,A)', a); } g.restore();
    g.fillStyle = 'rgba(255,230,140,.6)'; for (let i = 0; i < 8; i++) { const x = ((i * 197 + t * 14) % W), y = my + 3; U.circle(g, x, y, 2 + Math.sin(t * 3 + i) * 1); g.fill(); }
    // hall glow spilling into the rock
    g.save(); g.globalCompositeOperation = 'lighter'; for (const h of halls) U.glow(g, h.mid, (h.ceil + h.floor) / 2, Math.max(h.w, h.floor - h.ceil) * 0.9, 'rgba(255,150,70,A)', 0.12 * h.k); g.restore();
    if (goldFall) { const x = goldFall.x, y0 = surf(x) + 30; g.save(); g.globalCompositeOperation = 'lighter'; for (let y = y0; y < my; y += 70) U.glow(g, x, y, 46, 'rgba(255,170,50,A)', 0.22); U.glow(g, x, my, 90, 'rgba(255,190,80,A)', 0.6); g.restore();
      g.fillStyle = '#e8902a'; g.fillRect(x - 9, y0, 18, my - y0); g.fillStyle = '#ffcf5a'; g.fillRect(x - 5, y0, 10, my - y0); g.save(); g.setLineDash([22, 36]); g.lineDashOffset = -t * 140; g.strokeStyle = 'rgba(255,245,190,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 2, y0); g.lineTo(x - 2, my); g.stroke(); g.lineDashOffset = -t * 110 + 17; g.beginPath(); g.moveTo(x + 4, y0); g.lineTo(x + 4, my); g.stroke(); g.restore();
      g.fillStyle = '#4a3e3a'; g.beginPath(); g.moveTo(x - 26, y0 - 6); g.lineTo(x + 26, y0 - 6); g.lineTo(x + 14, y0 + 8); g.lineTo(x - 14, y0 + 8); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(x - 26, y0 - 7, 52, 2);
      g.fillStyle = '#ffd36b'; for (let k = 0; k < 5; k++) { const a = t * 4 + k * 1.3; U.ellipse(g, x + Math.sin(a) * 26, my + 2 - Math.abs(Math.cos(a)) * 6, 4, 2); g.fill(); } }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // great gears turning in the pillars
    for (const gr of gears) { const a = t * 0.35 * gr.dir * (34 / gr.R); g.save(); g.translate(gr.x, gr.y); g.rotate(a); g.fillStyle = '#5a4a3a'; g.beginPath(); for (let k = 0; k < gr.n * 2; k++) { const aa = k / (gr.n * 2) * TAU, rr = k % 2 ? gr.R : gr.R + 7; g.lineTo(Math.cos(aa - 0.12) * rr, Math.sin(aa - 0.12) * rr); g.lineTo(Math.cos(aa + 0.12) * rr, Math.sin(aa + 0.12) * rr); } g.closePath(); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 2; U.circle(g, 0, 0, gr.R - 5); g.stroke(); g.fillStyle = '#2a2228'; U.circle(g, 0, 0, gr.R * 0.4); g.fill(); g.strokeStyle = '#6a5a48'; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * TAU / 4) * (gr.R - 6), Math.sin(k * TAU / 4) * (gr.R - 6)); g.stroke(); } g.fillStyle = '#c9a43a'; U.circle(g, 0, 0, 4); g.fill(); g.restore(); }
    // glowing runes + brazier fires
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of runes) { if (q.chand) continue; if (q.strip) { const p = 0.45 + 0.35 * Math.sin(t * 1.3 + q.ph); g.fillStyle = `rgba(90,220,255,${0.55 * p * q.h.k})`; for (let y = q.y0 + 6; y < q.y1 - 6; y += 13) { g.fillRect(q.x - 3, y, 6, 2); g.fillRect(q.x - (y % 2 ? 3 : 0), y + 3, 3, 5); } U.glow(g, q.x, (q.y0 + q.y1) / 2, (q.y1 - q.y0) * 0.6, 'rgba(80,200,255,A)', 0.12 * p * q.h.k); } else U.glow(g, q.x, q.y, q.r * 1.6, 'rgba(255,200,80,A)', (0.3 + 0.15 * Math.sin(t * 2 + q.x)) * q.h.k); }
    for (const b of braziers) { const f = 0.8 + Math.sin(t * 11 + b.ph) * 0.15; U.glow(g, b.x, b.y, 60 * f, 'rgba(255,140,50,A)', 0.5); U.glow(g, b.x, b.y, 14, 'rgba(255,230,140,A)', 0.9); }
    g.restore();
    g.fillStyle = '#ffcf5a'; for (const b of braziers) { const f = Math.sin(t * 13 + b.ph) * 2; g.beginPath(); g.moveTo(b.x - 9, b.y + 4); g.quadraticCurveTo(b.x - 6, b.y - 8, b.x + f, b.y - 16); g.quadraticCurveTo(b.x + 6, b.y - 6, b.x + 9, b.y + 4); g.fill(); }
    // torches
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of torches) { const f = 0.75 + Math.sin(t * 11 + q.ph) * 0.12 + Math.sin(t * 23 + q.ph * 2) * 0.08; U.glow(g, q.x, q.y, 70 * f, 'rgba(255,150,60,A)', 0.4 * q.h.k); U.glow(g, q.x, q.y - 2, 12 * f, 'rgba(255,230,140,A)', 0.9 * q.h.k); }
    for (const f of forges) { const fl = 0.7 + Math.sin(t * 9 + f.x) * 0.2; U.glow(g, f.x, f.y, 60, 'rgba(255,110,30,A)', 0.6 * fl); U.glow(g, f.x, f.y, 14, 'rgba(255,230,120,A)', fl); }
    g.restore();
    g.fillStyle = '#ffd36a'; for (const q of torches) { const f = Math.sin(t * 13 + q.ph) * 1.5; g.beginPath(); g.moveTo(q.x - 4, q.y + 2); g.quadraticCurveTo(q.x - 3, q.y - 6, q.x + f * 0.5, q.y - 11 - f); g.quadraticCurveTo(q.x + 3, q.y - 6, q.x + 4, q.y + 2); g.fill(); }
    drawTunnelLife(g, t); drawHoard(g, t);
    // smith at the forge
    for (const f of forges) { const sw = Math.sin(t * 6 + f.x), d = { x: f.ax - 20, y: f.h.floor, dir: 1, ph: 0, beard: '#3a2a1e', tunic: '#5a3a22', tool: 9 }; drawDwarf(g, d); g.save(); g.translate(f.ax - 14, f.h.floor - 24); g.rotate(-1.2 + (sw > 0 ? sw : 0) * 1.4); g.strokeStyle = '#6a4428'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(16, 0); g.stroke(); g.fillStyle = '#4a4a52'; g.fillRect(14, -4, 7, 8); g.restore(); }
    // miners at dig sites
    for (const s of dig) { const sw = Math.sin(t * 5 + s.ph), d = { x: s.x, y: s.y, dir: s.side, ph: 0, beard: '#c8612a', tunic: '#3f6e3a', tool: 9 }; drawDwarf(g, d); g.save(); g.translate(s.x + s.side * 4, s.y - 24); g.scale(s.side, 1); g.rotate(-1.6 + (sw + 1) * 0.9); g.strokeStyle = '#6a4428'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(20, 0); g.stroke(); g.strokeStyle = '#9aa0aa'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, -8); g.quadraticCurveTo(22, 0, 16, 8); g.stroke(); g.restore(); }
    // lift cage
    if (lift) { const y = U.lerp(lift.y0, lift.y1, lift.p); g.strokeStyle = '#9aa0aa'; g.lineWidth = 1; g.beginPath(); g.moveTo(lift.x, lift.y0 - 30); g.lineTo(lift.x, y - 34); g.stroke(); g.strokeStyle = '#7a5030'; g.lineWidth = 2; g.strokeRect(lift.x - 16, y - 34, 32, 34); g.fillStyle = '#5a3a22'; g.fillRect(lift.x - 17, y - 2, 34, 4); drawDwarf(g, { x: lift.x, y: y - 2, dir: 1, ph: 0, beard: '#d9d2c4', tunic: '#8a2f2f', tool: 1 }); }
    for (const c of carts) if (c.x != null) drawCart(g, c);
    for (const d of dwarves) if (d.hall || d.route) drawDwarf(g, d);
    // drips, sparks, rubble, dust, loot
    g.fillStyle = 'rgba(150,200,255,.7)'; for (const d of drips) { U.ellipse(g, d.x, d.y, 1.4, 3); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const s of sparks) { g.fillStyle = `rgba(${s.c},${1 - s.t / 0.8})`; g.fillRect(s.x, s.y, 2, 2); } g.restore();
    for (const p of rubble) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; U.blob(g, 0, 0, p.s, p.seed, 0.3, 7); g.fill(); g.restore(); }
    for (const p of dust) { g.fillStyle = `rgba(150,130,120,${0.35 * (1 - p.t / 1.4)})`; U.circle(g, p.x, p.y, p.r); g.fill(); }
    for (const p of loot) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, p.x, p.y - 4, 18, p.glow, 0.7); g.restore(); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y - 6); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); }
    // lantern cursor reveals hidden gems
    if (m.power > 0.05) {
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, m.x, m.y, 150, 'rgba(255,210,140,A)', 0.28 * m.power); g.restore();
      for (const gm of gems) { const d = U.dist(gm.x, gm.y, m.x, m.y); if (d > 150) continue; const a = (1 - d / 150) * m.power, tw = 0.6 + 0.4 * Math.sin(t * 4 + gm.ph); g.globalAlpha = a; g.fillStyle = gm.c; g.save(); g.translate(gm.x, gm.y); g.rotate(Math.PI / 4); g.fillRect(-gm.s, -gm.s, gm.s * 2, gm.s * 2); g.restore(); g.fillStyle = '#fff'; g.globalAlpha = a * tw; g.fillRect(gm.x - 0.5, gm.y - gm.s * 1.8, 1, gm.s * 3.6); g.fillRect(gm.x - gm.s * 1.8, gm.y - 0.5, gm.s * 3.6, 1); g.globalAlpha = 1; }
      g.save(); g.globalAlpha = m.power; g.translate(m.x, m.y); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -16, 5, Math.PI, 0); g.stroke(); g.fillStyle = '#4a3420'; g.fillRect(-7, -12, 14, 3); g.fillRect(-6, 8, 12, 3); g.fillStyle = 'rgba(255,215,130,.9)'; g.fillRect(-5, -9, 10, 17); g.fillStyle = '#fff6cc'; U.ellipse(g, 0, 0, 2.4, 4 + Math.sin(t * 13)); g.fill(); g.restore();
    }
  }
  function click(x, y) {
    let floor = magmaY(); for (const h of halls) if (x > h.x0 && x < h.x1 && y < h.floor + 20 && h.floor < floor && h.floor > y - 400) floor = h.floor;
    for (let i = 0; i < 26; i++) rubble.push({ x: x + U.rand(-40, 40), y: y + U.rand(-30, 10), vx: U.rand(-60, 60), vy: U.rand(-80, 40), rot: 0, vr: U.rand(-6, 6), s: U.rand(3, 9), c: U.pick(['#6a5a52', '#544850', '#7a6a60']), seed: (Math.random() * 1e6) | 0, floor, rest: 0 });
    for (let i = 0; i < 6; i++) dust.push({ x: x + U.rand(-50, 50), y: y + U.rand(-20, 30), t: 0, r: U.rand(10, 24) });
    const gc = U.pick([['#ff4d6d', 'rgba(255,80,110,A)'], ['#4dd2ff', 'rgba(80,210,255,A)'], ['#ffd23f', 'rgba(255,210,60,A)']]); loot.push({ x, y, vy: -120, t: 0, c: gc[0], glow: gc[1], floor });
    E.say(x, y - 10, U.pick(['that one was load-bearing', 'roof inspection: failed', 'not my rock, not my problem', 'well, it is a skylight now']), 2);
  }
  return { dbg: () => ({ halls }), update, draw, click, resize() { init(); terrain.tick(); } };
};

'use strict';
// DWARF HOLD - a cutaway of a mountain at night. Up top: snowy peaks, pines and stars. Below: layered rock strata
// packed with boulders, ore veins, fossils, geodes and an underground lake, with a magma river glowing at the bottom.
// Every icon group is a grand hall carved into the stone: an arched, brick-lined chamber with carved pillars,
// torches, banners and furniture (forge, barrels, tables, shelves). Halls are joined by timbered rail tunnels;
// a lift rides a shaft down from the surface. Dwarves trudge between halls, miners hack at the rock face, a smith
// hammers at the forge, minecarts full of gold rattle along the rails.
// Cursor = a lantern (reveals hidden gems in the stone), click = a cave-in (rubble + a lucky gem).
// Big event: a cave troll smashes a hole through the solid rock (only where no hall, tunnel or icon is near), roars at
// the hold, the dwarves rally and light every torch - trolls hate light - and it covers its eyes and retreats.
Modes.dwarf = function (E) {
  const TAU = U.TAU;
  const STRATA = [['#4a3f45', '#544850', '#3e343a'], ['#5a4636', '#634e3c', '#4c3b2e'], ['#47434f', '#524d5a', '#3b3843'], ['#5b4a3e', '#665445', '#4a3c32'], ['#3f3a44', '#4a4450', '#34303a']];
  const BEARD = ['#c8612a', '#8a4a22', '#d9d2c4', '#3a2a1e', '#e0a040'], TUNIC = ['#2f5a8a', '#8a2f2f', '#3f6e3a', '#6a4a8a', '#8a6a2a'];
  let bg = null, bgKey = '', halls = [], tunnels = [], torches = [], gems = [], dig = [], forges = [], lift = null, dwarves = [], carts = [], rubble = [], dust = [], sparks = [], drips = [], loot = [], quipCool = 6, troll = null, trollT = 60, flare = 0, rails = [];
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
  // more things to live with: low pieces for the floor under the icons ([width, height, draw], left edge x, floor y)
  const iron = '#4a4a52', wood = '#6a4428', dark = '#4a2e1a', gold = '#e8c547';
  const bx_ = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + w - 3, y, 3, h); g.fillStyle = 'rgba(255,210,150,.14)'; g.fillRect(x, y, w, 2); };
  const mug = (g, x, y) => { g.fillStyle = '#c9a43a'; g.fillRect(x, y - 8, 7, 8); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 7.5, y - 4, 2.5, -1.4, 1.4); g.stroke(); g.fillStyle = '#fff8e0'; g.fillRect(x, y - 10, 7, 3); };
  const LOW = [
    [52, 40, (g, x, F) => { bx_(g, x, F - 6, 52, 6, dark); for (const c of [14, 38]) { g.fillStyle = wood; U.circle(g, x + c, F - 19, 13); g.fill(); g.strokeStyle = iron; g.lineWidth = 2.5; U.circle(g, x + c, F - 19, 12); g.stroke(); U.circle(g, x + c, F - 19, 6); g.stroke(); g.fillStyle = gold; g.fillRect(x + c - 1.5, F - 16, 3, 6); } mug(g, x + 22, F - 31); }], // ale kegs on a rack
    [56, 30, (g, x, F) => { bx_(g, x + 4, F - 22, 48, 5, '#7a5030'); bx_(g, x + 9, F - 17, 5, 17, dark); bx_(g, x + 42, F - 17, 5, 17, dark); mug(g, x + 11, F - 22); mug(g, x + 36, F - 22); g.fillStyle = '#a0522d'; U.ellipse(g, x + 27, F - 26, 9, 5); g.fill(); g.fillStyle = '#f3ead8'; g.fillRect(x + 34, F - 28, 5, 2); bx_(g, x - 2, F - 10, 10, 10, wood); }], // table with supper
    [44, 30, (g, x, F, r) => { bx_(g, x + 3, F - 14, 38, 14, wood); g.fillStyle = iron; g.fillRect(x + 3, F - 11, 38, 2); for (let k = 0; k < 11; k++) { g.fillStyle = ['#6cf0ff', '#ff6ad5', '#8cff7a', '#e8c547'][(r() * 4) | 0]; const px = x + 7 + r() * 30, py = F - 15 - r() * 7; g.beginPath(); g.moveTo(px, py - 8); g.lineTo(px + 4, py - 2); g.lineTo(px, py + 2); g.lineTo(px - 4, py - 2); g.fill(); } }], // crate of cut gems
    [48, 24, (g, x, F, r) => { for (let k = 0; k < 40; k++) { const u = r(), px = x + 4 + u * 40, py = F - 2 - r() * 16 * Math.sin(u * Math.PI); g.fillStyle = k % 3 ? '#e8c547' : '#ffe58a'; U.ellipse(g, px, py, 4, 2.4); g.fill(); } g.fillStyle = '#c9a43a'; g.fillRect(x + 20, F - 22, 9, 7); g.fillStyle = '#c0392b'; U.circle(g, x + 24, F - 24, 3); g.fill(); }], // gold heap
    [34, 40, (g, x, F) => { bx_(g, x + 2, F - 6, 30, 6, dark); bx_(g, x + 8, F - 22, 4, 16, wood); bx_(g, x + 22, F - 22, 4, 16, wood); g.fillStyle = '#9a9288'; U.circle(g, x + 17, F - 24, 14); g.fill(); g.strokeStyle = '#6a645c'; g.lineWidth = 2; U.circle(g, x + 17, F - 24, 9); g.stroke(); g.fillStyle = iron; U.circle(g, x + 17, F - 24, 3); g.fill(); g.strokeStyle = iron; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 17, F - 24); g.lineTo(x + 30, F - 34); g.stroke(); }], // grindstone
    [36, 34, (g, x, F) => { bx_(g, x + 12, F - 14, 12, 14, iron); g.fillStyle = '#5c5c66'; g.beginPath(); g.moveTo(x, F - 24); g.lineTo(x + 32, F - 24); g.lineTo(x + 27, F - 14); g.lineTo(x + 8, F - 14); g.closePath(); g.fill(); g.strokeStyle = wood; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 20, F - 26); g.lineTo(x + 32, F - 34); g.stroke(); bx_(g, x + 28, F - 37, 9, 6, '#8a8a94'); }], // anvil + hammer
    [30, 34, (g, x, F, r, h) => { bx_(g, x + 3, F - 16, 24, 16, wood); g.fillStyle = iron; g.fillRect(x + 3, F - 12, 24, 2); g.fillStyle = '#efe0c0'; for (const [dx, hh] of [[8, 10], [15, 14], [22, 8]]) { g.fillRect(x + dx - 2, F - 16 - hh, 4, hh); torches.push({ x: x + dx, y: F - 18 - hh, h, ph: r() * TAU, small: true }); } }], // candles on a crate
    [46, 28, (g, x, F) => { for (const [dx, dy] of [[12, 0], [32, 0], [22, 13]]) { g.fillStyle = dy ? '#b89a6a' : '#a8885a'; g.beginPath(); g.moveTo(x + dx - 11, F - dy); g.quadraticCurveTo(x + dx - 12, F - dy - 14, x + dx - 3, F - dy - 14); g.lineTo(x + dx, F - dy - 18); g.lineTo(x + dx + 3, F - dy - 14); g.quadraticCurveTo(x + dx + 12, F - dy - 14, x + dx + 11, F - dy); g.fill(); } }], // grain sacks
    [26, 40, (g, x, F) => { bx_(g, x + 2, F - 40, 18, 28, wood); g.fillStyle = gold; g.fillRect(x + 5, F - 34, 12, 2); bx_(g, x, F - 14, 24, 5, '#8a1f24'); bx_(g, x + 2, F - 9, 4, 9, dark); bx_(g, x + 18, F - 9, 4, 9, dark); }], // high-backed chair
  ];
  // hung on bare wall beside the icons (centre x, y)
  const HUNG = [
    (g, x, y) => { g.strokeStyle = wood; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 14, y + 16); g.lineTo(x + 14, y - 16); g.moveTo(x + 14, y + 16); g.lineTo(x - 14, y - 16); g.stroke(); g.fillStyle = '#9aa0aa'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * 9, y - 19); g.quadraticCurveTo(x + sd * 22, y - 20, x + sd * 17, y - 6); g.lineTo(x + sd * 12, y - 13); g.closePath(); g.fill(); } }, // crossed axes
    (g, x, y) => { g.fillStyle = '#7a1f24'; U.circle(g, x, y, 15); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#c9a43a'; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 7, y); g.lineTo(x, y + 10); g.lineTo(x - 7, y); g.fill(); for (let k = 0; k < 6; k++) { U.circle(g, x + Math.cos(k * 1.047) * 11, y + Math.sin(k * 1.047) * 11, 1.4); g.fill(); } }, // round shield
    (g, x, y, r) => { bx_(g, x - 17, y + 6, 34, 4, wood); for (let k = 0; k < 3; k++) mug(g, x - 15 + k * 11, y + 6); }, // mug shelf
    (g, x, y, r, h) => { g.strokeStyle = '#6a6a72'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x, y - 6); g.stroke(); bx_(g, x - 6, y - 6, 12, 15, iron); g.fillStyle = '#ffcf6a'; g.fillRect(x - 4, y - 4, 8, 11); torches.push({ x, y: y + 1, h, ph: r() * TAU, small: true }); }, // iron lantern
  ];
  function furnishHall(g, h, occupied) {
    const { x0, x1, floor, ceil, c } = h, r = U.rng(h.seed + 23);
    const hit = (a, b, d, e) => c.icons.some((ic) => ic.grow > 0.05 && d > ic.cx - 46 && a < ic.cx + 46 && e > ic.cy - 38 && b < ic.cy + 70);
    const used = occupied.map(([ox, oh]) => [ox - oh - 4, ox + oh + 4]);
    used.push([x0, x0 + 30], [x1 - 30, x1]); // pillars
    if (h.extL) used.push([x0 + 28, c.x0 - 46]); if (h.extR) used.push([c.x1 + 46, x1 - 28]); // the alcove sets
    let n = (r() * LOW.length) | 0;
    // free height above the floor between x0 and x1 (up to the icon labels hanging there)
    const headroom = (a, b) => { let top = ceil + h.arch; for (const ic of c.icons) if (ic.grow > 0.05 && b > ic.cx - 44 && a < ic.cx + 44) top = Math.max(top, ic.cy + 50); return floor - top; }; // labels end about 50 px below an icon centre
    for (let x = x0 + 32; x < x1 - 40; ) {
      let put = null;
      for (let k = 0; k < LOW.length && !put; k++) { const [w, hh, draw] = LOW[(n + k) % LOW.length], s = Math.min(1.25, (headroom(x, x + w * 1.25) - 3) / hh); if (s >= 0.55 && x + w * s < x1 - 30 && !used.some(([a, b]) => x + w * s > a && x < b)) put = [w * s, draw, k, s]; }
      if (!put) { x += 8; continue; }
      { const s = put[3], t0 = torches.length; g.save(); g.translate(x, floor); g.scale(s, s); g.translate(-x, -floor); put[1](g, x, floor, r, h); g.restore(); for (const q of torches.slice(t0)) { q.x = x + (q.x - x) * s; q.y = floor + (q.y - floor) * s; } } // candle flames follow the scaling
      used.push([x, x + put[0]]); n += put[2] + 1; x += put[0] + 10 + r() * 20;
    }
    // two columns of wall pieces, just inside the pillars and above whatever stands on the floor
    let m = (r() * HUNG.length) | 0;
    for (const x of [x0 + 54, x1 - 54]) for (let y = ceil + h.arch + 22; y < floor - 118; y += 52) { if (hit(x - 20, y - 22, x + 20, y + 20) || torches.some((q) => Math.abs(q.x - x) < 26 && Math.abs(q.y - y) < 34)) continue; HUNG[m++ % HUNG.length](g, x, y, r, h); }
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
    // Tunnels run from a door in one hall's side wall to a door in another's and go AROUND rooms: level floor,
    // stairs where the slope is gentle, a ladder where it is steep. Nobody ever crosses a wall, a room or the air.
    const doorX = (h, side) => (side < 0 ? h.x0 + 4 : h.x1 - 4);
    const boxHitsHall = (x, y, h) => x + 14 > h.x0 - 18 && x - 14 < h.x1 + 18 && y > h.ceil - 30 && y - 46 < h.floor + 16;
    const routeOK = (pts, A, B) => pts.every((p, i) => {
      if (!i) return true;
      const q = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 8));
      for (let k = 0; k <= n; k++) { const x = U.lerp(q[0], p[0], k / n), y = U.lerp(q[1], p[1], k / n);
        if (x < 24 || x > E.w - 24 || y > magmaY() - 20 || U.onIcon(icons, x, y - 24, 14)) return false;
        if (halls.some((h) => !(h === A && i === 1) && !(h === B && i === pts.length - 1) && boxHitsHall(x, y, h))) return false; }
      return true;
    });
    const pathLen = (p) => p.reduce((n, q, i) => (i ? n + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
    const routeBetween = (A, B) => {
      const L = A.mid < B.mid ? A : B, R = L === A ? B : A, found = [];
      const add = (pts, sa, sb) => { if (routeOK(pts, L, R)) found.push({ pts, a: L, b: R, sa, sb, len: pathLen(pts) }); };
      const ax = doorX(L, 1), bx = doorX(R, -1), ay = L.floor, by = R.floor, dy = Math.abs(by - ay);
      if (R.x0 - L.x1 >= 76) for (const u of [0.5, 0.3, 0.7, 0.15, 0.85]) {
        const m = U.lerp(L.x1 + 36, R.x0 - 36, u), run = dy / 0.55;
        if (dy < 4) add([[ax, ay], [bx, by]], 1, -1);
        else if (run <= R.x0 - L.x1 - 72) { const m2 = U.clamp(m, L.x1 + 36 + run / 2, R.x0 - 36 - run / 2); add([[ax, ay], [m2 - run / 2, ay], [m2 + run / 2, by], [bx, by]], 1, -1); }
        add([[ax, ay], [m, ay], [m, by], [bx, by]], 1, -1);
      }
      for (const side of [-1, 1]) for (const gap of [48, 90, 150]) { // stacked rooms: round the same side of both
        const m = side < 0 ? Math.min(L.x0, R.x0) - gap : Math.max(L.x1, R.x1) + gap;
        if (dy >= 60) add([[doorX(L, side), ay], [m, ay], [m, by], [doorX(R, side), by]], side, side);
      }
      return found.sort((p, q) => p.len - q.len)[0] || null;
    };
    { const all = []; for (let i = 0; i < halls.length; i++) for (let j = i + 1; j < halls.length; j++) { const t = routeBetween(halls[i], halls[j]); if (t) all.push({ t, i, j }); }
      const root = halls.map((_, i) => i), find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
      for (const { t, i, j } of all.sort((p, q) => p.t.len - q.t.len)) { if (find(i) === find(j)) continue; root[find(i)] = find(j); tunnels.push(t); } }
    for (const h of halls) h.doors = new Set();
    for (const t of tunnels) { t.a.doors.add(t.sa); t.b.doors.add(t.sb); }
    // lift shaft from the surface: BESIDE the topmost hall (it used to drop straight through the room), with its own door
    const top = halls.slice().sort((a, b) => a.ceil - b.ceil)[0]; lift = null;
    if (top) for (const side of [1, -1]) {
      const sx = side > 0 ? top.x1 + 44 : top.x0 - 44, sy0 = surf(sx) - 4;
      if (sx < 40 || sx > E.w - 40 || top.floor - sy0 < 60) continue;
      let ok = true; for (let y = sy0; y <= top.floor && ok; y += 10) if (U.onIcon(icons, sx, y - 10, 18) || halls.some((h) => h !== top && sx + 26 > h.x0 - 18 && sx - 26 < h.x1 + 18 && y > h.ceil - 30 && y < h.floor + 16)) ok = false;
      if (!ok) continue;
      lift = { x: sx, y0: sy0, y1: top.floor - 2, p: 0, dir: 1, wait: 2, hall: top, side }; top.doors.add(side); break;
    }
    // side galleries: flat tunnels running out of each hall into the rock, ending in a room or a mining face
    galleries = []; shrooms = []; glints = [];
    for (const h of halls) {
      const side = (h.seed % 2) ? -1 : 1, ax = side > 0 ? h.x1 + 2 : h.x0 - 2, y = h.floor, want = 170 + (h.seed % 110); let bx = ax;
      for (let x = ax + side * 20; Math.abs(x - ax) <= want; x += side * 20) { const bad = x < 40 || x > E.w - 40 || U.onIcon(E.icons, x, y - 30, 22) || halls.some((o) => o !== h && x > o.x0 - 40 && x < o.x1 + 40 && y > o.ceil - 70 && y < o.floor + 70) || tunnels.some((t) => t.pts.some(([px, py], i) => i && Math.min(py, t.pts[i - 1][1]) - 70 < y && Math.max(py, t.pts[i - 1][1]) + 70 > y && Math.min(px, t.pts[i - 1][0]) - 30 < x && Math.max(px, t.pts[i - 1][0]) + 30 > x)) || (lift && lift.hall !== h && Math.abs(lift.x - x) < 50 && y > lift.y0); if (bad) break; bx = x; }
      if (lift && lift.hall === h && lift.side === side) continue;
      if (Math.abs(bx - ax) >= 140) { galleries.push({ pts: [[ax, y], [bx, y]], side, h }); h.doors.add(side); }
    }
    const wayDist = (x, y, kx = 1) => { let best = 1e9; const seg = (ax, ay, bx, by) => { const dx = (bx - ax) / kx, dy = by - ay, px = (x - ax) / kx, py = y - ay, u = U.clamp((px * dx + py * dy) / (dx * dx + dy * dy || 1), 0, 1); best = Math.min(best, Math.hypot(px - dx * u, py - dy * u)); };
      for (const t of tunnels.concat(galleries)) for (let i = 1; i < t.pts.length; i++) seg(t.pts[i - 1][0], t.pts[i - 1][1] - 26, t.pts[i][0], t.pts[i][1] - 26); if (lift) seg(lift.x, lift.y0, lift.x, lift.y1); return best; };
    // the hoard cavern: a pocket in the deep rock where something big sleeps on gold
    hoard = null;
    { let best = null, bs = -1; const my = magmaY(), hr = U.rng(77); for (let i = 0; i < 160; i++) { const x = 140 + hr() * (E.w - 280), y = E.h * 0.55 + hr() * Math.max(10, my - 90 - E.h * 0.55); let d = 1e9; for (const ic of E.icons) d = Math.min(d, Math.hypot((ic.cx - x) / 1.6, ic.cy + 20 - y) - 90); for (const h of halls) d = Math.min(d, Math.max(h.x0 - x, x - h.x1, h.ceil - y, y - h.floor) - 140); for (const ox of [-110, 0, 110]) d = Math.min(d, wayDist(x + ox, y) - 95); if (d > bs) { bs = d; best = { x, y }; } } if (best && bs > 10) hoard = { x: best.x, y: best.y, ph: 1.3 }; }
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
      for (let i = 1; i < P.length; i++) {
        const [ax, ay] = P[i - 1], [bx, by] = P[i], len = Math.hypot(bx - ax, by - ay);
        if (Math.abs(by - ay) < 4) { // level: timber frames every ~70px, rails on sleepers
          for (let d = 30; d < len - 10; d += 70) { const x = U.lerp(ax, bx, d / len), y = ay; g.fillStyle = '#6a4428'; g.fillRect(x - 3, y - 52, 6, 52); g.fillRect(x - 12, y - 56, 24, 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 1, y - 50, 2, 50); }
          g.strokeStyle = '#4a3020'; g.lineWidth = 4; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(ax, ay + 1); g.lineTo(bx, by + 1); g.stroke(); g.setLineDash([]); g.strokeStyle = '#9aa0aa'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay - 2); g.lineTo(bx, by - 2); g.stroke();
        } else if (Math.abs(bx - ax) < 4) { // shaft: a ladder from the lower floor to just above the upper one, with landings
          const y0 = Math.min(ay, by), y1 = Math.max(ay, by);
          g.strokeStyle = '#7a5030'; g.lineWidth = 3.5; for (const dx of [-9, 9]) { g.beginPath(); g.moveTo(ax + dx, y0 - 30); g.lineTo(ax + dx, y1); g.stroke(); }
          g.lineWidth = 2.5; for (let y = y1 - 7; y > y0 - 30; y -= 9) { g.beginPath(); g.moveTo(ax - 9, y); g.lineTo(ax + 9, y); g.stroke(); }
          g.fillStyle = '#5a3c22'; g.fillRect(ax - 24, y1, 48, 5); g.fillRect(ax - 24, y0, 12, 5); g.fillRect(ax + 12, y0, 12, 5);
        } else { // stairs cut into the slope
          const n = Math.ceil(Math.abs(bx - ax) / 12);
          for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, x = Math.min(U.lerp(ax, bx, u0), U.lerp(ax, bx, u1)), y = Math.max(U.lerp(ay, by, u0), U.lerp(ay, by, u1)) - Math.abs(by - ay) / n / 2; g.fillStyle = '#5a4a44'; g.fillRect(x, y, Math.abs(bx - ax) / n + 1, 9); g.fillStyle = '#8a766a'; g.fillRect(x, y, Math.abs(bx - ax) / n + 1, 2); }
        }
      }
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
      const occupied = [];
      const freeSpot = (x, half) => freeX(x, half) && !occupied.some(([ox, oh]) => Math.abs(ox - x) < oh + half + 10);
      const items = r() < 0.5 || forges.length ? ['barrels', 'table', 'shelf', 'crates', 'anvil'] : ['forge', 'barrels', 'table', 'crates'];
      for (let i = 0, n = 0; i < 30 && n < Math.max(1, Math.floor(w / 160)); i++) {
        const kind = items[(r() * items.length) | 0], fx = x0 + 40 + r() * (w - 80); if (!freeSpot(fx, 30)) continue; n++; occupied.push([fx, 30]); const fy = floor;
        if (kind === 'barrels') { for (const [dx, dy] of [[-14, 0], [14, 0], [0, -24]]) { g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(fx + dx - 11, fy + dy - 24, 22, 24, 4); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(fx + dx - 11, fy + dy - 19, 22, 2.5); g.fillRect(fx + dx - 11, fy + dy - 7, 22, 2.5); } }
        else if (kind === 'table') { g.fillStyle = '#7a5030'; g.fillRect(fx - 26, fy - 22, 52, 6); g.fillRect(fx - 22, fy - 16, 5, 16); g.fillRect(fx + 17, fy - 16, 5, 16); g.fillStyle = '#c9a43a'; for (const dx of [-14, 2, 14]) { g.fillRect(fx + dx - 3, fy - 30, 7, 8); } g.fillStyle = '#fff8e0'; g.fillRect(fx - 11, fy - 32, 7, 3); g.fillStyle = '#4a3a2a'; g.fillRect(fx - 34, fy - 12, 8, 12); g.fillRect(fx + 26, fy - 12, 8, 12); }
        else if (kind === 'shelf') { g.fillStyle = '#5a3a22'; g.fillRect(fx - 22, fy - 50, 44, 50); g.fillStyle = '#3a2414'; for (const y of [fy - 46, fy - 30, fy - 14]) g.fillRect(fx - 19, y, 38, 12); for (const y of [fy - 46, fy - 30, fy - 14]) for (let b = 0; b < 5; b++) { g.fillStyle = U.pick(['#8a2f2f', '#2f5a8a', '#c9a43a', '#3f6e3a', '#7a7a80']); g.fillRect(fx - 17 + b * 7, y + 2, 5, 10); } }
        else if (kind === 'crates') { g.fillStyle = '#8a6a3a'; g.fillRect(fx - 20, fy - 20, 22, 20); g.fillRect(fx + 2, fy - 16, 18, 16); g.fillRect(fx - 12, fy - 36, 18, 16); g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; g.strokeRect(fx - 20, fy - 20, 22, 20); g.strokeRect(fx + 2, fy - 16, 18, 16); g.strokeRect(fx - 12, fy - 36, 18, 16); g.fillStyle = '#e8c547'; U.circle(g, fx - 4, fy - 38, 3); g.fill(); }
        else if (kind === 'anvil') { g.fillStyle = '#4a4a52'; g.fillRect(fx - 6, fy - 14, 12, 14); g.beginPath(); g.moveTo(fx - 20, fy - 22); g.lineTo(fx + 16, fy - 22); g.lineTo(fx + 12, fy - 14); g.lineTo(fx - 12, fy - 14); g.closePath(); g.fill(); g.beginPath(); g.moveTo(fx - 20, fy - 22); g.lineTo(fx - 28, fy - 19); g.lineTo(fx - 16, fy - 16); g.fill(); }
        else if (kind === 'forge') { g.fillStyle = '#6a5a52'; g.beginPath(); g.moveTo(fx - 30, fy); g.lineTo(fx - 30, fy - 34); g.lineTo(fx - 14, fy - 60); g.lineTo(fx + 14, fy - 60); g.lineTo(fx + 30, fy - 34); g.lineTo(fx + 30, fy); g.fill(); g.fillStyle = '#140808'; g.beginPath(); g.arc(fx, fy - 16, 16, Math.PI, 0); g.lineTo(fx + 16, fy - 4); g.lineTo(fx - 16, fy - 4); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(fx + 36, fy - 14, 12, 14); g.fillRect(fx + 30, fy - 22, 30, 8); forges.push({ x: fx, y: fy - 12, ax: fx + 44, ay: fy - 22, h }); }
      }
      // more baked furniture: bookcases, weapon racks, cauldrons, cots, chests and tool piles, on free floor
      // spots only (clear of icons/labels, the existing pieces and the end alcoves)
      const extras = ['bookshelf', 'weaponrack', 'cauldron', 'bed', 'chest', 'minetools'];
      for (let i = 0, n = 0; i < 48 && n < Math.max(1, Math.floor(w / 200)); i++) {
        const kind = extras[(r() * extras.length) | 0], fx = x0 + 50 + r() * (w - 100);
        const half = kind === 'bed' ? 36 : kind === 'weaponrack' ? 30 : kind === 'bookshelf' ? 28 : 27;
        const top = floor - (kind === 'bookshelf' ? 100 : kind === 'weaponrack' ? 84 : kind === 'bed' ? 52 : kind === 'cauldron' ? 46 : kind === 'chest' ? 40 : 70);
        if (!freeSpot(fx, half) || c.icons.some((ic) => Math.abs(ic.cx - fx) < 48 + half && ic.cy + 68 > top)) continue;
        if (h.extL && fx + half > x0 + 26 && fx - half < c.x0 - 44) continue;
        if (h.extR && fx + half > c.x1 + 44 && fx - half < x1 - 26) continue;
        n++; occupied.push([fx, half]); const fy = floor;
        if (kind === 'bookshelf') { g.fillStyle = '#3a2414'; g.fillRect(fx - 26, fy - 94, 52, 94); g.fillStyle = '#5a3a22'; g.fillRect(fx - 26, fy - 94, 52, 5); g.fillRect(fx - 26, fy - 5, 52, 5); g.fillStyle = '#c9a43a'; g.fillRect(fx - 26, fy - 52, 52, 2);
          for (let s = 0; s < 4; s++) { const sy = fy - 88 + s * 21; g.fillStyle = '#2a180c'; g.fillRect(fx - 22, sy, 44, 17); for (let b = 0; b < 7; b++) { g.fillStyle = U.pick(['#8a2f2f', '#2f5a8a', '#c9a43a', '#3f6e3a', '#7a5a8a', '#a86a2a']); g.fillRect(fx - 20 + b * 6, sy + 2 + ((b + s) % 3), 5, 14 - ((b + s) % 3)); } }
          g.fillStyle = '#f2e6c8'; g.fillRect(fx - 16, fy - 100, 18, 5); g.fillStyle = '#e8d8b0'; g.fillRect(fx + 6, fy - 99, 4, 8); }
        else if (kind === 'weaponrack') { g.fillStyle = '#3a2414'; g.fillRect(fx - 26, fy - 80, 4, 80); g.fillRect(fx + 22, fy - 80, 4, 80); g.fillStyle = '#5a3a22'; g.fillRect(fx - 28, fy - 76, 56, 5); g.fillRect(fx - 28, fy - 34, 56, 5);
          for (let i2 = 0; i2 < 3; i2++) { const x = fx - 15 + i2 * 15; g.strokeStyle = '#6a4a2a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, fy - 18); g.lineTo(x, fy - 76); g.stroke(); g.fillStyle = '#9aa0aa';
            if (i2 === 0) { g.beginPath(); g.moveTo(x, fy - 78); g.lineTo(x + 9, fy - 72); g.lineTo(x, fy - 64); g.closePath(); g.fill(); }
            else if (i2 === 1) { g.fillRect(x - 5, fy - 84, 10, 7); g.fillRect(x - 1.5, fy - 76, 3, 14); }
            else { g.beginPath(); g.moveTo(x - 8, fy - 74); g.quadraticCurveTo(x, fy - 84, x + 8, fy - 74); g.lineTo(x + 5, fy - 72); g.quadraticCurveTo(x, fy - 79, x - 5, fy - 72); g.fill(); } }
          g.fillStyle = '#8a1f24'; g.beginPath(); g.moveTo(fx - 12, fy - 32); g.lineTo(fx - 12, fy - 6); g.lineTo(fx - 4, fy - 14); g.lineTo(fx + 4, fy - 6); g.lineTo(fx + 4, fy - 32); g.fill(); }
        else if (kind === 'cauldron') { g.strokeStyle = '#3a3a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx - 17, fy); g.lineTo(fx - 7, fy - 28); g.moveTo(fx + 17, fy); g.lineTo(fx + 7, fy - 28); g.moveTo(fx, fy); g.lineTo(fx, fy - 28); g.stroke();
          g.fillStyle = '#2a2a30'; U.ellipse(g, fx, fy - 26, 19, 19); g.fill(); g.fillStyle = '#1a1a20'; U.ellipse(g, fx, fy - 40, 20, 7); g.fill(); g.fillStyle = '#6cff7a'; U.ellipse(g, fx, fy - 40, 15, 4.5); g.fill();
          g.fillStyle = 'rgba(150,255,160,.7)'; U.circle(g, fx - 5, fy - 42, 2); g.fill(); U.circle(g, fx + 6, fy - 41, 1.5); g.fill(); g.strokeStyle = '#3a3a40'; g.lineWidth = 2; g.beginPath(); g.arc(fx - 19, fy - 27, 5, Math.PI * 0.5, Math.PI * 1.5); g.arc(fx + 19, fy - 27, 5, Math.PI * 1.5, Math.PI * 0.5); g.stroke(); }
        else if (kind === 'bed') { g.fillStyle = '#5a3a22'; g.fillRect(fx - 34, fy - 18, 68, 6); g.fillRect(fx - 30, fy - 12, 5, 12); g.fillRect(fx + 25, fy - 12, 5, 12); g.fillStyle = '#7a5030'; g.fillRect(fx - 34, fy - 52, 6, 34);
          g.fillStyle = '#b8a888'; g.fillRect(fx - 30, fy - 24, 60, 8); g.fillStyle = '#8a1f24'; g.beginPath(); g.roundRect(fx - 6, fy - 26, 36, 12, 3); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(fx - 6, fy - 23, 36, 1.5); g.fillStyle = '#e8dcc0'; g.beginPath(); g.roundRect(fx - 28, fy - 28, 22, 9, 3); g.fill(); }
        else if (kind === 'chest') { g.fillStyle = '#5a3a22'; g.fillRect(fx - 24, fy - 22, 48, 22); g.fillStyle = '#6a4428'; g.beginPath(); g.moveTo(fx - 24, fy - 22); g.quadraticCurveTo(fx, fy - 40, fx + 24, fy - 22); g.fill();
          g.strokeStyle = '#c9a43a'; g.lineWidth = 2; g.strokeRect(fx - 24, fy - 22, 48, 22); g.beginPath(); g.moveTo(fx - 24, fy - 22); g.quadraticCurveTo(fx, fy - 40, fx + 24, fy - 22); g.stroke();
          g.fillStyle = '#c9a43a'; g.fillRect(fx - 3, fy - 24, 6, 9); g.fillStyle = '#3a2a1a'; g.fillRect(fx - 1, fy - 22, 2, 4); g.fillStyle = '#e8c547'; U.circle(g, fx, fy - 12, 2); g.fill(); }
        else { g.strokeStyle = '#6a4a2a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(fx - 20, fy); g.lineTo(fx - 9, fy - 58); g.stroke(); g.fillStyle = '#9aa0aa'; g.beginPath(); g.moveTo(fx - 21, fy - 60); g.quadraticCurveTo(fx - 9, fy - 70, fx + 3, fy - 58); g.lineTo(fx, fy - 56); g.quadraticCurveTo(fx - 9, fy - 64, fx - 18, fy - 57); g.fill();
          g.strokeStyle = '#7a5030'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(fx + 19, fy); g.lineTo(fx + 11, fy - 46); g.stroke(); g.fillStyle = '#9aa0aa'; g.beginPath(); g.moveTo(fx + 7, fy - 48); g.lineTo(fx + 15, fy - 48); g.lineTo(fx + 14, fy - 38); g.lineTo(fx + 11, fy - 35); g.lineTo(fx + 8, fy - 38); g.fill();
          g.fillStyle = '#6a4428'; g.beginPath(); g.moveTo(fx - 7, fy - 2); g.lineTo(fx - 9, fy - 16); g.lineTo(fx + 9, fy - 16); g.lineTo(fx + 7, fy - 2); g.closePath(); g.fill(); g.strokeStyle = '#4a4a52'; g.lineWidth = 1.5; g.beginPath(); g.arc(fx, fy - 16, 8, Math.PI, 0); g.stroke(); g.fillStyle = '#c9a43a'; U.circle(g, fx - 3, fy - 17, 3); g.fill(); U.circle(g, fx + 3, fy - 17, 2.5); g.fill(); }
      }
      furnishHall(g, h, occupied);
      // furnished end alcoves (between the end pillar and the first icon)
      const sets = h.throne ? ['throne', 'feast'] : ['library', 'armory', 'kitchen', 'feast'];
      if (h.extL) alcove(g, h.big ? sets[(h.seed >> 1) % sets.length] : 'toolshed', x0 + 30, c.x0 - 48, floor, r, h);
      if (h.extR) alcove(g, h.big ? (h.throne ? sets[1] : sets[((h.seed >> 1) + 1) % sets.length]) : 'toolshed', c.x1 + 48, x1 - 30, floor, r, h);
      g.restore();
    }
    for (const h of halls) for (const side of h.doors) { // an arched doorway cut right through the wall, door standing open
      const x = side < 0 ? h.x0 - 18 : h.x1 - 26, y = h.floor, w = 44, cx = x + w / 2;
      const arch = (grow) => { g.beginPath(); g.moveTo(x - grow, y); g.lineTo(x - grow, y - 34); g.quadraticCurveTo(x - grow, y - 52 - grow, cx, y - 54 - grow); g.quadraticCurveTo(x + w + grow, y - 52 - grow, x + w + grow, y - 34); g.lineTo(x + w + grow, y); g.closePath(); };
      g.save(); g.globalAlpha = h.k;
      g.fillStyle = '#5a4c50'; arch(5); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.5; arch(2); g.stroke();
      g.fillStyle = '#120c0e'; arch(-2); g.fill();
      const hinge = side < 0 ? x + w - 3 : x + 3, lean = side < 0 ? -9 : 9; // the leaf swung back against the jamb
      g.fillStyle = '#6a4428'; g.beginPath(); g.moveTo(hinge, y); g.lineTo(hinge, y - 45); g.lineTo(hinge + lean, y - 40); g.lineTo(hinge + lean, y - 3); g.closePath(); g.fill();
      g.strokeStyle = '#4a4a52'; g.lineWidth = 2; for (const hy of [10, 32]) { g.beginPath(); g.moveTo(hinge, y - hy); g.lineTo(hinge + lean, y - hy - 1); g.stroke(); }
      g.fillStyle = '#e8c547'; g.fillRect(cx - 3, y - 59, 6, 6);
      g.restore();
    }
    rails = [];
    for (const t of tunnels) for (let i = 1; i < t.pts.length; i++) {
      const [ax, ay] = t.pts[i - 1], [bx, by] = t.pts[i]; if (Math.abs(by - ay) >= 4) continue;
      let run = null;
      for (let x = Math.min(ax, bx) + 18; x <= Math.max(ax, bx) - 18; x += 6) {
        const ok = !halls.some((h) => x + 22 > h.x0 - 20 && x - 22 < h.x1 + 20 && ay > h.ceil - 30 && ay - 30 < h.floor + 16) && !U.onIcon(icons, x, ay - 18, 14);
        if (ok) { if (!run) { run = { x0: x, x1: x, y: ay }; rails.push(run); } run.x1 = x; } else run = null;
      }
    }
    rails = rails.filter((q) => q.x1 - q.x0 >= 60);
    for (const q of galleries) { if (!niches.some((n) => Math.abs(n.y - q.pts[1][1]) < 10 && Math.abs(n.x - q.pts[1][0]) < 90)) { const ex = q.pts[1][0], y = q.pts[1][1] + 4; dig.push({ x: ex - q.side * 18, y, face: ex + q.side * 4, side: q.side, ph: Math.random() * TAU }); } }
    // dig sites: little alcoves off the tunnels / halls where miners work
    for (const h of halls) for (const side of (h.seed % 2) ? [1, -1] : [-1, 1]) { const x = side > 0 ? h.x1 + 70 : h.x0 - 70, y = h.floor - 4; if (h.doors.has(side) || x < 30 || x > E.w - 30 || U.onIcon(E.icons, x, y - 30, 30)) continue; if (wayDist(x - side * 30, y - 24) < 84 || halls.some((o) => o !== h && x > o.x0 - 50 && x < o.x1 + 50 && y > o.ceil - 60 && y < o.floor + 40)) continue; g.fillStyle = '#6a5a52'; U.blob(g, x - side * 30, y - 24, 40, h.seed, 0.25, 14); g.fill(); g.fillStyle = '#1a1214'; U.blob(g, x - side * 30, y - 24, 34, h.seed, 0.25, 14); g.fill(); g.fillStyle = '#1a1214'; g.fillRect(Math.min(x - side * 30, side > 0 ? h.x1 : h.x0), y - 50, Math.abs(x - side * 30 - (side > 0 ? h.x1 : h.x0)), 50); dig.push({ x: x - side * 10, y, face: x + side * 6, side, ph: Math.random() * TAU }); break; }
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
        if (!flat) { for (let d = 40; d < len - 20; d += 90) { const f = d / len, x = U.lerp(ax, bx, f) + 22, y = U.lerp(ay, by, f) - 6; if (free(x, y) && r() < 0.5) mushroomPatch(g, x, y, r); } continue; }
        // lanterns hang from every other timber frame
        for (let d = 30; d < len - 10; d += 70, fi++) { const f = d / len, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f); if (fi % 2 || !free(x, y)) continue; g.strokeStyle = '#3a3a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 50); g.lineTo(x, y - 42); g.stroke(); g.fillStyle = '#3a2a1a'; g.fillRect(x - 4, y - 43, 8, 2); g.fillStyle = '#ffd98a'; g.fillRect(x - 3, y - 41, 6, 8); g.fillStyle = '#3a2a1a'; g.fillRect(x - 4, y - 33, 8, 2); lamps.push({ x, y: y - 37, ph: r() * TAU });
          // cobweb in the top corner of the frame
          if (r() < 0.35) { const sd = r() < 0.5 ? -1 : 1, cx = x + sd * 3, cy = y - 50; g.strokeStyle = 'rgba(220,220,230,.28)'; g.lineWidth = 0.8; g.beginPath(); for (let k = 0; k < 4; k++) { const a = (sd > 0 ? 0 : Math.PI) + sd * k * 0.5; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 18, cy + Math.abs(Math.sin(a)) * 18); } for (const rr of [6, 11, 16]) { g.moveTo(cx + sd * rr, cy); g.quadraticCurveTo(cx + sd * rr * 0.6, cy + rr * 0.5, cx, cy + rr); } g.stroke(); } }
        // stalactites on the roof
        for (let d = 10 + r() * 30; d < len - 10; d += 26 + r() * 40) { const f = d / len, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f) - 54; if (inHall(x, y + 30)) continue; const L = 5 + r() * 9; g.fillStyle = '#3a3036'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(x, y + L); g.fill(); }
        // bats roosting
        if (r() < 0.7) { const f = 0.2 + r() * 0.6, x = U.lerp(ax, bx, f), y = U.lerp(ay, by, f) - 52; if (free(x, y + 40)) for (let k = 0; k < 2 + ((r() * 3) | 0); k++) bats.push({ hx: x + k * 9 - 9, hy: y + (k % 2) * 2, x: x + k * 9 - 9, y, state: 'hang', t: 0, ph: r() * TAU }); }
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
    if (terrain.version !== v) { for (const d of dwarves) { d.route = null; d.hall = null; } carts = []; }
    // dwarves: wander a hall floor, then take a tunnel to a neighbour
    for (const d of dwarves) {
      d.ph += dt * 8; if (!halls.length) continue;
      if (troll && troll.alarm && d.hall) { d.dir = Math.sign(troll.x - d.x) || 1; d.ph += dt * 6; continue; } // rally: face the troll, stamp and shout
      if (!d.hall && !d.route) { d.hall = halls[d.i % halls.length]; d.x = U.rand(d.hall.x0 + 30, d.hall.x1 - 30); d.tx = d.x; }
      if (d.route) { const total = routePoint(d.route.t, d.u)[2]; d.u += d.route.dir * 40 / Math.max(1, total) * dt; const [x, y] = routePoint(d.route.t, d.u); if (Math.abs(x - d.x) > 0.15) d.dir = Math.sign(x - d.x); d.x = x; d.y = y; /* feet stay on the tunnel floor, stairs or ladder */ if (d.u > 1 || d.u < 0) { d.hall = d.route.dir > 0 ? d.route.t.b : d.route.t.a; d.route = null; d.tx = U.rand(d.hall.x0 + 30, d.hall.x1 - 30); d.wait = U.rand(1, 4); } continue; }
      const h = d.hall; d.y = h.floor; const dd = d.tx - d.x;
      if (Math.abs(dd) > 3) { d.dir = Math.sign(dd); d.x += d.dir * 34 * dt; }
      else { d.wait -= dt; if (d.wait < 0) { const opts = tunnels.filter((q) => q.a === h || q.b === h); if (opts.length && Math.random() < 0.6) { const q = U.pick(opts), fromA = q.a === h; const [ex] = routePoint(q, fromA ? 0 : 1); d.tx = ex; d.next = { t: q, dir: fromA ? 1 : -1 }; } else { d.tx = U.rand(h.x0 + 30, h.x1 - 30); d.next = null; } d.wait = U.rand(1.5, 5); } }
      if (d.next && Math.abs(d.tx - d.x) <= 3) { d.route = d.next; d.u = d.next.dir > 0 ? 0 : 1; d.next = null; d.hall = null; }
      if (quipCool < 0 && Math.random() < dt * 0.02) { E.say(d.x, d.y - 40, U.pick(['we dug too deep. again. worth it.', 'my beard has its own pension plan', 'who drank my ale? it was me. I forgive me.', 'an honest day of hitting rocks', 'elves would have put a fountain here', 'more halls, more icons']), 2.4); quipCool = 9; }
    }
    // minecarts shuttle on the level stretches of rail (never up a ladder, never into a hall)
    if (carts.length < Math.min(3, rails.length) && Math.random() < dt * 0.3) { const q = U.pick(rails); if (!carts.some((c) => c.r === q)) carts.push({ r: q, x: U.rand(q.x0, q.x1), y: q.y, dir: Math.random() < 0.5 ? 1 : -1, load: U.pick(['gold', 'gems', 'coal']) }); }
    for (let i = carts.length - 1; i >= 0; i--) {
      const c = carts[i]; if (!rails.includes(c.r)) { carts.splice(i, 1); continue; }
      c.x += c.dir * 70 * dt;
      if (c.x > c.r.x1 || c.x < c.r.x0) { c.x = U.clamp(c.x, c.r.x0, c.r.x1); c.dir *= -1; if (Math.random() < 0.3) carts.splice(i, 1); }
    }
    updTunnels(dt); updTroll(dt);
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

  // ------------------------------------------------------------ big event: the cave troll
  let TR = 96; // hole radius (smaller when the free rock is tight) // hole radius; the troll's arms reach ~1.5x that
  function trollSpot() {
    const my = magmaY(), top = Math.max(...[0, 400, 800].map((x) => surf(x))) + TR * 1.6, clear = TR * 1.75;
    const cands = []; for (let y = top; y < my - TR * 1.3; y += 40) for (let x = clear; x < E.w - clear; x += 40) cands.push([x, y]);
    for (let k = cands.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [cands[k], cands[j]] = [cands[j], cands[k]]; }
    for (const [x, y] of cands) {
      if (U.onIcon(E.icons, x, y, clear + 30)) continue;
      if (halls.some((h) => x + clear > h.x0 - 80 && x - clear < h.x1 + 80 && y + clear > h.ceil - 70 && y - clear < h.floor + 30)) continue;
      if (tunnels.concat(galleries).some((q) => q.pts.some(([px, py], i) => { const n = q.pts[i + 1]; if (!n) return Math.hypot(px - x, py - y) < clear + 30; for (let s = 0; s <= 6; s++) if (Math.hypot(U.lerp(px, n[0], s / 6) - x, U.lerp(py, n[1], s / 6) - y) < clear + 30) return true; return false; }))) continue;
      if (hoard && Math.hypot(hoard.x - x, hoard.y - y) < clear + 120) continue;
      if (gears.some((q) => Math.hypot(q.x - x, q.y - y) < clear + q.R + 10)) continue;
      if (lift && Math.abs(lift.x - x) < clear + 20 && y + clear > lift.y0 && y - clear < lift.y1) continue;
      if (goldFall && Math.abs(goldFall.x - x) < clear + 30) continue;
      return [x, y];
    }
    return null;
  }
  function updTroll(dt) {
    flare = Math.max(0, flare - dt * 0.25);
    trollT -= dt;
    if (!troll && trollT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) trollT = 3;
    if (troll) TR = troll.TR;
    if (!troll && trollT < 0) { let sp = null; for (const tr of [96, 82, 70]) { TR = tr; sp = trollSpot(); if (sp) break; } trollT = sp ? U.rand(150, 230) : 20; if (sp) { troll = { TR, x: sp[0], y: sp[1], t: 0, state: 'crack', alarm: false, seed: (Math.random() * 1e6) | 0, cracks: Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + Math.random() * 0.5, L: U.rand(0.8, 1.5) })) }; } }
    const T = troll; if (!T) return; T.t += dt;
    if (U.onIcon(E.icons, T.x, T.y, TR * 1.75 + 20)) { for (let i = 0; i < 8; i++) dust.push({ x: T.x + U.rand(-TR, TR), y: T.y + U.rand(-TR, TR), t: 0, r: U.rand(14, 30) }); troll = null; T.alarm = false; return; } // icons moved here: it is gone in a puff of dust
    if (T.state === 'crack') { if (Math.random() < dt * 10) dust.push({ x: T.x + U.rand(-TR, TR) * 0.6, y: T.y + U.rand(-TR, TR) * 0.6, t: 0, r: U.rand(4, 10) });
      if (T.t > 2.4) { T.state = 'burst'; T.t = 0; for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, sp2 = U.rand(80, 260); rubble.push({ x: T.x + Math.cos(a) * TR * 0.6, y: T.y + Math.sin(a) * TR * 0.6, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 - 120, rot: 0, vr: U.rand(-6, 6), s: U.rand(4, 11), c: U.pick(['#6a5a52', '#544850', '#7a6a60']), seed: (Math.random() * 1e6) | 0, floor: Math.min(magmaY(), T.y + TR * 1.4), rest: 0 }); } for (let i = 0; i < 12; i++) dust.push({ x: T.x + U.rand(-TR, TR), y: T.y + U.rand(-TR, TR), t: 0, r: U.rand(14, 30) });
        if (quipCool < 0) { E.say(T.x, T.y - TR * 1.3, U.pick(['TROLL! Sound the horn! Grab your axes!', 'Something is knocking. Dwarves do not knock.', 'Who ordered a troll? Nobody? Then it is mine to punch!']), 3); quipCool = 6; } } }
    else if (T.state === 'burst') { T.alarm = T.t > 0.6; if (T.t > 1.2) { T.state = 'roar'; T.t = 0; } }
    else if (T.state === 'roar') { if (Math.random() < dt * 4 && halls.length) { const h = U.pick(halls); drips.push({ x: U.rand(h.x0 + 20, h.x1 - 20), y: h.ceil + 8, vy: 0, floor: h.floor }); }
      if (T.t > 4.5 && !T.lit) { T.lit = true; flare = 1; if (quipCool < 0) { E.say(T.x, T.y - TR * 1.3, U.pick(['Light every torch! Trolls hate a well-lit room!', 'Lanterns UP, lads! Show it some sunshine!', 'All torches! Blind the big lump!']), 3); quipCool = 6; } }
      if (T.t > 6.5) { T.state = 'flinch'; T.t = 0; if (quipCool < 0) { E.say(T.x, T.y - TR * 1.3, U.pick(['Too bright! Who puts this many torches in a MOUNTAIN?', 'My eyes! Fine, keep your gold, shiny little men.', 'Trolls need beauty sleep. In the DARK.']), 3); quipCool = 6; } } }
    else if (T.state === 'flinch') { if (T.t > 2.2) { T.state = 'back'; T.t = 0; } }
    else if (T.state === 'back') { if (T.t > 2) { T.state = 'seal'; T.t = 0; T.alarm = false; if (quipCool < 0) { E.say(T.x, T.y - TR, U.pick(['And STAY out! Ale for everyone!', 'Somebody brick that up before lunch.', 'Worst. Neighbour. Ever.']), 2.6); quipCool = 6; } } }
    else if (T.state === 'seal') { if (T.t > 3.5) troll = null; }
  }
  // the cave troll: a jagged hole with lit broken edges; inside, a hulking rock-hided troll lit orange from below by
  // the magma - craggy plates and moss on massive shoulders, a heavy brow, deep-set ember eyes, tusked underbite -
  // and two huge stony hands curled over the rim (or clamped over its eyes when the torches flare).
  // the cave troll: a jagged hole with lit broken edges; inside, a hulking rock-hided troll lit orange from below by
  // the magma - craggy plates and moss on massive shoulders, a heavy brow, deep-set ember eyes, tusked underbite -
  // and two huge stony hands curled over the rim (or clamped over its eyes when the torches flare).
  // the cave troll: a jagged hole with lit broken edges; inside, a hulking rock-hided troll lit orange from below by
  // the magma - craggy plates and moss on massive shoulders, a heavy brow, deep-set ember eyes, tusked underbite -
  // and two huge stony hands curled over the rim (or clamped over its eyes when the torches flare).
  // the cave troll: a jagged hole with lit broken edges; inside, a hulking rock-hided troll lit orange from below by
  // the magma - craggy plates and moss on massive shoulders, a heavy brow, deep-set ember eyes, tusked underbite -
  // and two huge stony hands curled over the rim (or clamped over its eyes when the torches flare).
  // the cave troll: a jagged hole with lit broken edges; inside, a hulking rock-hided troll lit orange from below by
  // the magma - craggy plates and moss on massive shoulders, a heavy brow, deep-set ember eyes, tusked underbite -
  // and two huge stony hands curled over the rim (or clamped over its eyes when the torches flare).
  // the cave troll: a jagged hole with lit broken edges; inside, a hulking rock-hided troll lit orange from below by
  // the magma - craggy plates and moss on massive shoulders, a heavy brow, deep-set ember eyes, tusked underbite -
  // and two huge stony hands curled over the rim (or clamped over its eyes when the torches flare).
  function drawTroll(g, t) {
    TR = troll.TR || TR;
    const T = troll, open = T.state === 'crack' ? 0 : T.state === 'seal' ? 1 - Math.min(1, T.t / 3.5) : Math.min(1, T.t / 0.3 + (T.state !== 'burst' ? 1 : 0)), R = TR * open;
    if (T.state === 'crack' || T.state === 'seal') { const k = T.state === 'crack' ? Math.min(1, T.t / 2.2) : 1 - T.t / 3.5; g.lineCap = 'round';
      for (const [w, col] of [[5, `rgba(255,140,60,${0.25 * k})`], [2.4, `rgba(18,10,8,${0.9 * k})`]]) { g.strokeStyle = col; g.lineWidth = w; for (const c of T.cracks) { g.beginPath(); g.moveTo(T.x, T.y); let x = T.x, y = T.y; for (let s = 1; s <= 5; s++) { x += Math.cos(c.a + Math.sin(s * 2.3 + c.L) * 0.5) * TR * c.L * k / 5; y += Math.sin(c.a + Math.cos(s * 1.7) * 0.5) * TR * c.L * k / 5; g.lineTo(x, y); } g.stroke(); } } }
    if (R < 2) return;
    const rnd = U.rng(T.seed), crag = (cx, cy, r, n, seed) => { const q = U.rng(seed); g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + q() * 0.4, rr = r * (0.7 + q() * 0.45); i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); };
    void rnd;
    // the hole: broken rock lip (lit top edge, shadowed bottom), then darkness with a faint magma glow deep inside
    // a jagged breach: shattered stone face around it (lit upper edges), then the dark hole itself
    const jag = (k, seed) => { const q = U.rng(seed), n = 24; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = R * k * (0.86 + q() * 0.22) * (i % 2 ? 1 : 0.93); const x = T.x + Math.cos(a) * rr, y = T.y + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    g.save();
    g.fillStyle = 'rgba(0,0,0,.35)'; jag(1.24, T.seed + 3); g.fill();
    g.fillStyle = '#5a4a42'; jag(1.2, T.seed + 3); g.fill();
    g.save(); jag(1.2, T.seed + 3); g.clip(); const lg = g.createLinearGradient(0, T.y - R * 1.2, 0, T.y + R * 1.2); lg.addColorStop(0, 'rgba(255,214,170,.28)'); lg.addColorStop(0.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(255,120,40,.2)'); g.fillStyle = lg; g.fillRect(T.x - R * 1.3, T.y - R * 1.3, R * 2.6, R * 2.6);
      g.strokeStyle = 'rgba(30,20,16,.6)'; g.lineWidth = 1.5; const q = U.rng(T.seed + 8); for (let i = 0; i < 14; i++) { const a = q() * TAU; g.beginPath(); g.moveTo(T.x + Math.cos(a) * R * 0.95, T.y + Math.sin(a) * R * 0.95); g.lineTo(T.x + Math.cos(a + 0.05) * R * 1.22, T.y + Math.sin(a + 0.05) * R * 1.22); g.stroke(); } g.restore();
    { const q = U.rng(T.seed + 5); for (let i = 0; i < 7; i++) { const a = q() * TAU, x = T.x + Math.cos(a) * R * 1.12, y = T.y + Math.sin(a) * R * 1.1, sz = R * (0.06 + q() * 0.05); g.fillStyle = '#3a2e28'; crag(x + 2, y + 2, sz, 6, T.seed + 100 + i); g.fill(); g.fillStyle = '#6e5c50'; crag(x, y, sz, 6, T.seed + 100 + i); g.fill(); } }
    const dg = g.createRadialGradient(T.x, T.y + R * 0.7, R * 0.1, T.x, T.y, R * 1.05); dg.addColorStop(0, '#3a1408'); dg.addColorStop(0.55, '#110806'); dg.addColorStop(1, '#060303'); g.fillStyle = dg; jag(1, T.seed + 4); g.fill();
    g.clip();
    const up = T.state === 'burst' ? Math.min(1, T.t / 0.8) : T.state === 'back' ? 1 - Math.min(1, T.t / 2) : T.state === 'seal' ? 0 : 1, by = T.y + R * 0.2 + (1 - up) * R * 1.7, sway = Math.sin(t * 1.8) * R * 0.025;
    const roar = T.state === 'roar' ? 0.55 + Math.max(0, Math.sin(T.t * 3)) * 0.45 : 0.12, cover = false; // it recoils, but never claps hands over its face
    const SK = '#5d6a55', SK2 = '#47523f', SK3 = '#7c8a6c', MOSS = '#4f6a2c';
    // shoulders + chest: craggy plates and moss
    g.fillStyle = SK2; U.ellipse(g, T.x + sway, by + R * 0.62, R * 1.15, R * 0.7); g.fill();
    g.fillStyle = SK; U.ellipse(g, T.x + sway, by + R * 0.58, R * 1.08, R * 0.64); g.fill();
    for (let i = 0; i < 9; i++) { const q = U.rng(T.seed + 50 + i), x = T.x + sway + (q() - 0.5) * R * 1.6, y = by + R * (0.35 + q() * 0.5); g.fillStyle = i % 3 ? SK3 : SK2; crag(x, y, R * (0.08 + q() * 0.08), 6, T.seed + 70 + i); g.fill(); }
    g.fillStyle = MOSS; for (const sd of [-1, 1]) { U.blob(g, T.x + sway + sd * R * 0.62, by + R * 0.28, R * 0.18, T.seed + 3 + sd, 0.4, 10); g.fill(); }
    // head (a little forward of the shoulders, bobbing with the roar)
    const hx = T.x + sway * 1.6, hy = by - R * 0.14 - roar * R * 0.05;
    g.fillStyle = SK2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(hx + sd * R * 0.26, hy - R * 0.12); g.quadraticCurveTo(hx + sd * R * 0.5, hy - R * 0.52, hx + sd * R * 0.62, hy - R * 0.7); g.quadraticCurveTo(hx + sd * R * 0.42, hy - R * 0.38, hx + sd * R * 0.36, hy + R * 0.04); g.closePath(); g.fill(); } // curved demon horns instead of ears
    g.fillStyle = SK; U.ellipse(g, hx, hy + R * 0.04, R * 0.46, R * 0.4); g.fill(); g.fillStyle = SK2; U.ellipse(g, hx, hy + R * 0.3, R * 0.4, R * 0.16); g.fill(); // wide skull and jowls
    g.fillStyle = SK3; crag(hx - R * 0.12, hy - R * 0.18, R * 0.1, 6, T.seed + 9); g.fill(); crag(hx + R * 0.16, hy - R * 0.12, R * 0.07, 6, T.seed + 10); g.fill();
    g.fillStyle = SK2; g.beginPath(); g.moveTo(hx - R * 0.36, hy - R * 0.1); g.quadraticCurveTo(hx, hy - R * 0.3, hx + R * 0.36, hy - R * 0.1); g.quadraticCurveTo(hx, hy - R * 0.02, hx - R * 0.36, hy - R * 0.1); g.fill(); // heavy brow
    g.strokeStyle = '#2b2a22'; g.lineWidth = Math.max(1.5, R * 0.02); for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(hx + k * R * 0.06, hy - R * 0.32); g.quadraticCurveTo(hx + k * R * 0.08, hy - R * 0.44, hx + k * R * 0.1 + Math.sin(t + k) * 2, hy - R * 0.5); g.stroke(); } // scraggly hair
    if (!cover) { g.fillStyle = '#100806'; for (const sd of [-1, 1]) { U.ellipse(g, hx + sd * R * 0.15, hy - R * 0.06, R * 0.07, R * 0.04); g.fill(); }
      g.save(); g.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) U.glow(g, hx + sd * R * 0.15, hy - R * 0.06, R * 0.12, 'rgba(255,150,40,A)', 0.9); g.restore();
      g.fillStyle = '#ffd36a'; for (const sd of [-1, 1]) { U.circle(g, hx + sd * R * 0.15, hy - R * 0.06, R * 0.022); g.fill(); } }
    g.fillStyle = SK3; g.beginPath(); g.moveTo(hx - R * 0.07, hy - R * 0.02); g.quadraticCurveTo(hx, hy + R * 0.1, hx + R * 0.07, hy - R * 0.02); g.quadraticCurveTo(hx + R * 0.1, hy + R * 0.1, hx, hy + R * 0.12); g.quadraticCurveTo(hx - R * 0.1, hy + R * 0.1, hx - R * 0.07, hy - R * 0.02); g.fill(); // nose
    g.fillStyle = '#1a0a08'; U.ellipse(g, hx, hy + R * 0.22, R * 0.22, R * (0.04 + 0.11 * roar)); g.fill(); // mouth
    g.fillStyle = SK2; U.ellipse(g, hx, hy + R * 0.32 + roar * R * 0.08, R * 0.34, R * 0.1); g.fill(); // jaw
    g.fillStyle = '#e6dcc0'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(hx + sd * R * 0.12, hy + R * 0.3 + roar * R * 0.06); g.quadraticCurveTo(hx + sd * R * 0.17, hy + R * 0.18, hx + sd * R * 0.14, hy + R * 0.08 - roar * R * 0.03); g.lineTo(hx + sd * R * 0.2, hy + R * 0.3 + roar * R * 0.06); g.fill(); }
    // magma light from below + darkness at the top of the hole
    const ml = g.createLinearGradient(0, T.y + R, 0, T.y - R * 0.3); ml.addColorStop(0, 'rgba(255,110,30,.55)'); ml.addColorStop(0.5, 'rgba(255,90,20,.15)'); ml.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = ml; g.fillRect(T.x - R * 1.2, T.y - R, R * 2.4, R * 2);
    const sh = g.createLinearGradient(0, T.y - R, 0, T.y - R * 0.2); sh.addColorStop(0, 'rgba(6,3,3,.85)'); sh.addColorStop(1, 'rgba(6,3,3,0)'); g.fillStyle = sh; g.fillRect(T.x - R * 1.2, T.y - R, R * 2.4, R);
    g.restore();
    // lit rim on the broken lip
    // arms: from the shoulders inside the hole up to the rim, where huge hands hook their fingers over the lip
    if (up > 0.3) { g.save(); g.globalAlpha = Math.min(1, (up - 0.3) * 3); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const sd of [-1, 1]) {
        const sx = T.x + sd * R * 0.66, sy = by + R * 0.3, grip = Math.sin(t * 3 + sd) * 2 * roar;
        const hx2 = cover ? hx + sd * R * 0.14 : T.x + sd * R * 0.8, hy2 = cover ? hy - R * 0.08 : T.y - R * 0.6 + grip, ex = T.x + sd * R * (cover ? 0.62 : 1.02), ey = cover ? by + R * 0.12 : T.y + R * 0.12;
        // tapered, muscled limb: thick at the shoulder, a bulging forearm, narrower at the wrist
        const P = (u) => [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * ex + u * u * hx2, (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * ey + u * u * hy2];
        const W = (u) => R * (0.36 - 0.16 * u + 0.07 * Math.sin(Math.min(1, Math.max(0, (u - 0.45) / 0.45)) * Math.PI));
        const limb = (k, col, ox, oy, i0 = 0) => { g.strokeStyle = col; for (let i = i0; i < 14; i++) { const u0 = i / 14, u1 = (i + 1) / 14, [x0, y0] = P(u0), [x1, y1] = P(u1); g.lineWidth = W((u0 + u1) / 2) * k; g.beginPath(); g.moveTo(x0 + ox, y0 + oy); g.lineTo(x1 + ox, y1 + oy); g.stroke(); } };
        // upper arm stays inside the hole; the forearm comes out over the lip
        g.save(); jag(1, T.seed + 4); g.clip(); limb(1, SK2, 0, 0); limb(0.74, SK, -sd * 2, -3); g.fillStyle = SK; U.ellipse(g, sx - sd * R * 0.08, sy + R * 0.02, R * 0.3, R * 0.2, sd * 0.5); g.fill(); g.restore();
        if (!cover) { limb(1, SK2, 0, 0, 7); limb(0.74, SK, -sd * 2, -3, 7); }
        { const [x, y] = P(0.62); g.fillStyle = 'rgba(140,154,120,.55)'; U.ellipse(g, x - sd * 4, y - 4, R * 0.07, R * 0.11, sd * 0.4); g.fill(); } // forearm muscle light
        // hand
        const out = cover ? -Math.PI / 2 : Math.atan2(hy2 - T.y, hx2 - T.x); // fingers point out over the lip
        g.fillStyle = SK2; U.ellipse(g, hx2, hy2, R * 0.19, R * 0.16, out); g.fill(); g.fillStyle = SK; U.ellipse(g, hx2 - Math.cos(out) * 2, hy2 - Math.sin(out) * 2, R * 0.15, R * 0.12, out); g.fill();
        for (let f = 0; f < 4; f++) { const fa = out + (f - 1.5) * 0.33, fx = hx2 + Math.cos(fa) * R * 0.2, fy = hy2 + Math.sin(fa) * R * 0.2;
          g.strokeStyle = SK2; g.lineWidth = R * 0.085; g.beginPath(); g.moveTo(hx2 + Math.cos(fa) * R * 0.08, hy2 + Math.sin(fa) * R * 0.08); g.lineTo(fx, fy); g.stroke();
          g.strokeStyle = SK3; g.lineWidth = R * 0.04; g.beginPath(); g.moveTo(hx2 + Math.cos(fa) * R * 0.09 - 1, hy2 + Math.sin(fa) * R * 0.09 - 1); g.lineTo(fx - 1, fy - 1); g.stroke();
          g.fillStyle = '#cfc4a8'; U.ellipse(g, fx + Math.cos(fa) * R * 0.03, fy + Math.sin(fa) * R * 0.03, R * 0.026, R * 0.018, fa); g.fill(); }
        // thumb
        const ta = out + sd * (cover ? 1.4 : -1.3); g.strokeStyle = SK2; g.lineWidth = R * 0.08; g.beginPath(); g.moveTo(hx2, hy2); g.lineTo(hx2 + Math.cos(ta) * R * 0.17, hy2 + Math.sin(ta) * R * 0.17); g.stroke();
      }
      g.restore(); }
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
    for (const q of torches) { const f = 0.75 + Math.sin(t * 11 + q.ph) * 0.12 + Math.sin(t * 23 + q.ph * 2) * 0.08; U.glow(g, q.x, q.y, 70 * f * (1 + flare * 0.8), 'rgba(255,150,60,A)', 0.4 * q.h.k * (1 + flare * 1.2)); U.glow(g, q.x, q.y - 2, 12 * f, 'rgba(255,230,140,A)', 0.9 * q.h.k); }
    for (const f of forges) { const fl = 0.7 + Math.sin(t * 9 + f.x) * 0.2; U.glow(g, f.x, f.y, 60, 'rgba(255,110,30,A)', 0.6 * fl); U.glow(g, f.x, f.y, 14, 'rgba(255,230,120,A)', fl); }
    g.restore();
    g.fillStyle = '#ffd36a'; for (const q of torches) { const f = Math.sin(t * 13 + q.ph) * 1.5; g.beginPath(); g.moveTo(q.x - 4, q.y + 2); g.quadraticCurveTo(q.x - 3, q.y - 6, q.x + f * 0.5, q.y - 11 - f); g.quadraticCurveTo(q.x + 3, q.y - 6, q.x + 4, q.y + 2); g.fill(); }
    drawTunnelLife(g, t); drawHoard(g, t);
    if (troll) drawTroll(g, t);
    // smith at the forge
    for (const f of forges) { const sw = Math.sin(t * 6 + f.x), d = { x: f.ax - 20, y: f.h.floor, dir: 1, ph: 0, beard: '#3a2a1e', tunic: '#5a3a22', tool: 9 }; drawDwarf(g, d); g.save(); g.translate(f.ax - 14, f.h.floor - 24); g.rotate(-1.2 + (sw > 0 ? sw : 0) * 1.4); g.strokeStyle = '#6a4428'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(16, 0); g.stroke(); g.fillStyle = '#4a4a52'; g.fillRect(14, -4, 7, 8); g.restore(); }
    // miners at dig sites
    for (const s of dig) { const sw = Math.sin(t * 5 + s.ph), d = { x: s.x, y: s.y, dir: s.side, ph: 0, beard: '#c8612a', tunic: '#3f6e3a', tool: 9 }; drawDwarf(g, d); g.save(); g.translate(s.x + s.side * 4, s.y - 24); g.scale(s.side, 1); g.rotate(-1.6 + (sw + 1) * 0.9); g.strokeStyle = '#6a4428'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(20, 0); g.stroke(); g.strokeStyle = '#9aa0aa'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, -8); g.quadraticCurveTo(22, 0, 16, 8); g.stroke(); g.restore(); }
    // lift cage
    if (lift) { const y = U.lerp(lift.y0, lift.y1, lift.p); g.strokeStyle = '#9aa0aa'; g.lineWidth = 1; g.beginPath(); g.moveTo(lift.x, lift.y0 - 30); g.lineTo(lift.x, y - 34); g.stroke(); g.strokeStyle = '#7a5030'; g.lineWidth = 2; g.strokeRect(lift.x - 16, y - 34, 32, 34); g.fillStyle = '#5a3a22'; g.fillRect(lift.x - 17, y - 2, 34, 4); drawDwarf(g, { x: lift.x, y: y - 2, dir: 1, ph: 0, beard: '#d9d2c4', tunic: '#8a2f2f', tool: 1 }); }
    for (const c of carts) drawCart(g, c);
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
  return { dbg: () => ({ halls, tunnels, dwarves, carts, rails, lift, troll, summon(k) { if (k === 'troll') trollT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

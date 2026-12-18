'use strict';
// DWARF HOLD - inside the Hall of the Mountain King: a colonnade running to a blazing great gate, twin stone kings
// and a lava lake (dwarf-art.js), where a red wyrm sleeps on its hoard.
// Every icon group is a grand hall carved into the stone: an arched, brick-lined chamber with carved pillars,
// torches, banners and furniture (forge, barrels, tables, shelves). Halls are joined by timbered rail tunnels;
// a lift rides a shaft down from the surface. Dwarves trudge between halls, miners hack at the rock face, a smith
// hammers at the forge, minecarts full of gold rattle along the rails.
// Cursor = a pickaxe in lantern light (the light reveals hidden gems in the stone). Click = a swing: chips and sparks fly,
// any gem it strikes pops out and arcs into the nearest minecart; five gems fill a cart and it rattles off along its rails.
// Big event: a magma demon smashes a hole through the solid rock (only where no hall, tunnel or icon is near), roars at
// the hold, the dwarves rally and light every torch - it hates light - and it screws its eyes shut and retreats.
Modes.dwarf = function (E) {
  const TAU = U.TAU;
  const STRATA = [['#4a3f45', '#544850', '#3e343a'], ['#5a4636', '#634e3c', '#4c3b2e'], ['#47434f', '#524d5a', '#3b3843'], ['#5b4a3e', '#665445', '#4a3c32'], ['#3f3a44', '#4a4450', '#34303a']];
  const BEARD = ['#c8612a', '#8a4a22', '#d9d2c4', '#3a2a1e', '#e0a040'], TUNIC = ['#2f5a8a', '#8a2f2f', '#3f6e3a', '#6a4a8a', '#8a6a2a'], HAIR = ['#e07828', '#f2c450', '#c8432a']; // HAIR: the women's, bright enough to read against the rock
  let bg = null, bgKey = '', halls = [], tunnels = [], torches = [], gems = [], flyGems = [], dig = [], forges = [], lift = null, dwarves = [], carts = [], rubble = [], dust = [], sparks = [], drips = [], loot = [], quipCool = 6, fires = [], troll = null, trollT = 60, flare = 0, rails = [];
  const surf = (x) => E.h * 0.085 + Math.sin(x * 0.004 + 1) * E.h * 0.035 + Math.sin(x * 0.013) * 10;
  const magmaY = () => E.h - (E.safeBottom || 0) - 22;

  // ------------------------------------------------------------ static backdrop: the Hall of the Mountain King
  function makeBg() {
    bgKey = E.w + 'x' + E.h;
    bg = U.cache(E.w, E.h, (g) => { fires = DwarfArt.backdrop(g, E.w, E.h); });
    gems = [];
  }

  // ------------------------------------------------------------ halls + tunnels (cached)
  function hallArch(g, h, inset = 0) { const { x0, x1, ceil, floor, arch } = h, c = arch * 0.9; g.beginPath(); g.moveTo(x0 + inset, floor); g.lineTo(x0 + inset, ceil + c); g.lineTo(x0 + c * 0.45 + inset, ceil + c * 0.45 + inset * 0.4); g.lineTo(x0 + c + inset * 0.6, ceil + inset); g.lineTo(x1 - c - inset * 0.6, ceil + inset); g.lineTo(x1 - c * 0.45 - inset, ceil + c * 0.45 + inset * 0.4); g.lineTo(x1 - inset, ceil + c); g.lineTo(x1 - inset, floor); g.closePath(); }
  // furniture sets for a hall's end alcove, drawn between xa and xb standing on the floor line fy
  // activity spots: [kind, x inside the piece, height above the floor, facing]
  const USES = { table: [['eat', 2, 0, 1], ['drink', 110, 0, -1]], keg: [['drink', 40, 0, -1]], vats: [['drink', 44, 0, 1]], bunk: [['sleep', 34, 21, 1]], cot: [['sleep', 30, 16, 1]], locker: [['sit', 20, 0, 1]],
    council: [['read', 14, 0, 1], ['eat', 112, 0, -1]], dais: [['throne', 35, 15, 1]], chairs: [['sit', 12, 0, 1], ['read', 42, 0, 1]], shelves: [['read', 30, 0, 1]], winerack: [['drink', 72, 0, -1]], winebarrels: [['drink', 4, 0, 1]], prep: [['eat', 66, 0, -1]], bard: [['dance', 0, 0, 1]], sacks: [['sit', 26, 0, -1]] };
  let spots = [];
  const addSpot = (kind, x, y, dir, h, prop) => { if (!spots.some((q) => q.h === h && Math.abs(q.x - x) < 26 && Math.abs(q.y - y) < 40)) spots.push({ kind, x, y, dir, h, prop: !!prop }); };
  const RC = { at: (name, x, floor, s, h) => { for (const [kind, dx, up, dir] of USES[name] || []) if (s >= 0.8 || (kind !== 'sleep' && kind !== 'throne')) addSpot(kind, x + dx * s, floor - up * s, dir, h); }, torch: (o) => torches.push(o), forge: (o) => forges.push(o), U, TAU };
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
      forges.push({ x: hx + hw / 2, y: fy - 10, ax: hx + hw / 2, ay: fy - 22, h, hearth: true, noSmith: true });
      g.strokeStyle = '#3a3a40'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const px = hx + hw + 8 + i * 12; if (px > xb - 6) break; g.beginPath(); g.moveTo(px, fy - 80); g.lineTo(px, fy - 66); g.stroke(); g.fillStyle = '#7a7a82'; g.beginPath(); g.arc(px, fy - 62, 5, 0, Math.PI); g.fill(); }
      for (let i = 0; i < 2; i++) { const sx = xb - 12 - i * 16; if (sx < hx + hw + 6) break; g.fillStyle = '#c8b48a'; g.beginPath(); g.roundRect(sx - 7, fy - 20, 14, 20, 5); g.fill(); }
    } else if (kind === 'feast') { // (seats at both ends are activity spots)
      const tw = Math.min(w - 8, 90), tx = cx - tw / 2; plank(tx, fy - 24, tw, 6, '#7a5030'); g.fillStyle = '#5a3a22'; g.fillRect(tx + 4, fy - 18, 4, 18); g.fillRect(tx + tw - 8, fy - 18, 4, 18);
      plank(tx - 2, fy - 12, tw + 4, 4, '#5a3a22');
      for (let x = tx + 8; x < tx + tw - 8; x += 13) { g.fillStyle = '#c9a43a'; g.fillRect(x, fy - 32, 7, 8); g.fillStyle = '#fff8e0'; g.fillRect(x, fy - 34, 7, 3); }
      g.fillStyle = '#a0522d'; U.ellipse(g, cx, fy - 30, 10, 6); g.fill(); g.fillStyle = '#f3ead8'; g.fillRect(cx + 8, fy - 33, 6, 2);
      for (const dx of [-1, 1]) { const bx = cx + dx * (tw / 2 + 12); if (bx < xa + 10 || bx > xb - 10) continue; g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(bx - 10, fy - 22, 20, 22, 4); g.fill(); g.fillStyle = '#4a4a52'; g.fillRect(bx - 10, fy - 17, 20, 2.5); g.fillRect(bx - 10, fy - 7, 20, 2.5); }
      addSpot('eat', cx - tw / 2 - 12, fy, 1, h); addSpot('drink', cx + tw / 2 + 12, fy, -1, h);
    } else if (kind === 'throne') {
      addSpot('throne', cx, fy - 15, 1, h);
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
    const { x0, x1, floor, ceil, c } = h, r = U.rng(h.seed + 23), TH = h.theme && DwarfRooms.THEMES[h.theme];
    const aL = h.extL ? DwarfRooms.fit(h.theme, c.x0 - 46 - (x0 + 28), false) : [], aR = h.extR ? DwarfRooms.fit(h.theme, x1 - 28 - (c.x1 + 46), true) : [];
    const hit = (a, b, d, e) => c.icons.some((ic) => ic.grow > 0.05 && d > ic.cx - 46 && a < ic.cx + 46 && e > ic.cy - 38 && b < ic.cy + 70);
    const used = occupied.map(([ox, oh]) => [ox - oh - 4, ox + oh + 4]);
    used.push([x0, x0 + 30], [x1 - 30, x1]); // pillars
    if (h.extL && (!TH || aL.length)) used.push([x0 + 28, c.x0 - 46]); if (h.extR && (!TH || aR.length)) used.push([c.x1 + 46, x1 - 28]); // the alcove sets
    const pcs = TH ? TH.floor.filter((nm) => !aL.includes(nm) && !aR.includes(nm)).map((nm) => DwarfRooms.P[nm]) : LOW;
    let n = TH ? 0 : (r() * LOW.length) | 0;
    // free height above the floor between x0 and x1 (up to the icon labels hanging there)
    const headroom = (a, b) => { let top = ceil + h.arch; for (const ic of c.icons) if (ic.grow > 0.05 && b > ic.cx - 44 && a < ic.cx + 44) top = Math.max(top, ic.cy + 50); return floor - top; }; // labels end about 50 px below an icon centre
    for (let x = x0 + 32; x < x1 - 40; ) {
      let put = null;
      for (let k = 0; k < pcs.length && !put; k++) { const [w, hh, draw] = pcs[(n + k) % pcs.length], nm = TH && Object.keys(DwarfRooms.P).find((q) => DwarfRooms.P[q] === pcs[(n + k) % pcs.length]); let s = 0; for (const sc of [1.25, 1.1, 0.95, 0.8, 0.68, 0.56, 0.48, 0.42]) if (sc * hh <= headroom(x, x + w * sc) - 3) { s = sc; break; } if (s >= (TH ? 0.42 : 0.55) && x + w * s < x1 - 30 && !used.some(([a, b]) => x + w * s > a && x < b)) put = [w * s, draw, k, s, nm]; }
      if (!put) { x += 8; continue; }
      { const s = put[3], t0 = torches.length, f0 = forges.length; g.save(); g.translate(x, floor); g.scale(s, s); g.translate(-x, -floor); put[1](g, x, floor, r, h, RC); g.restore(); for (const q of torches.slice(t0)) { q.x = x + (q.x - x) * s; q.y = floor + (q.y - floor) * s; } for (const q of forges.slice(f0)) { q.x = x + (q.x - x) * s; q.ax = x + (q.ax - x) * s; q.y = floor + (q.y - floor) * s; q.ay = floor + (q.ay - floor) * s; } if (put[4]) RC.at(put[4], x, floor, s, h); } // candle flames follow the scaling
      used.push([x, x + put[0]]); n += put[2] + 1; x += put[0] + (TH && TH.tight ? 4 + r() * 6 : 10 + r() * 20); // a dormitory packs its beds close
    }
    // one throne in the hold at least, in the first big hall with a free stretch of floor
    if (h.big && !spots.some((q) => q.kind === 'throne')) for (let x = x0 + 40; x < x1 - 110; x += 10) { const s = Math.min(1, (headroom(x, x + 70) - 3) / 84); if (s < 0.8 || used.some(([a, b]) => x + 70 * s > a && x < b)) continue;
      const t0 = torches.length; g.save(); g.translate(x, floor); g.scale(s, s); g.translate(-x, -floor); DwarfRooms.P.dais[2](g, x, floor, r, h, RC); g.restore(); for (const q of torches.slice(t0)) { q.x = x + (q.x - x) * s; q.y = floor + (q.y - floor) * s; } RC.at('dais', x, floor, s, h); used.push([x, x + 70 * s]); break; }
    // two columns of wall pieces, just inside the pillars and above whatever stands on the floor
    const hungs = TH ? TH.hung.map((nm) => DwarfRooms.hang[nm]) : HUNG;
    let m = TH ? 0 : (r() * HUNG.length) | 0;
    for (const x of [x0 + 54, x1 - 54]) for (let y = ceil + h.arch + 22; y < floor - 118; y += 52) { if (hit(x - 20, y - 22, x + 20, y + 20) || torches.some((q) => Math.abs(q.x - x) < 26 && Math.abs(q.y - y) < 34)) continue; hungs[m++ % hungs.length](g, x, y, r, h, RC); }
    // a dormitory also stacks berths up its back wall, wherever icons leave room
    if (TH && TH.tight) for (let y = ceil + h.arch * 0.5 + 100; y < floor - 130; y += 40) for (let x = x0 + 120; x < x1 - 120; x += 76) { if (hit(x - 36, y - 18, x + 36, y + 16) || runes.some((q) => q.banner && q.h === undefined && Math.abs(q.x - x) < 52 && y - 18 < q.y + 80) || torches.some((q) => Math.abs(q.x - x) < 40 && Math.abs(q.y - y) < 30)) continue; DwarfRooms.hang.berth(g, x, y, r); }
    g.__zone = 'hall'; DwarfRooms.upper(g, h, r, RC, hit, torches.concat(runes.filter((q) => q.banner).map((q) => ({ x: q.x, y: q.y + 40 })))); g.__zone = null;
  }

  function ownThings() {
    for (const h of halls) { const r = U.rng(h.seed + 91);
      for (const kind of ['dance', 'sleep', 'drink', 'eat', 'read', 'sit']) { if (spots.some((q) => q.h === h && q.kind === kind)) continue;
        for (let k = 0; k < 24; k++) { const x = h.x0 + 44 + r() * Math.max(1, h.w - 88); if (spots.some((q) => q.h === h && Math.abs(q.x - x) < 30)) continue; spots.push({ kind, x, y: h.floor, dir: r() < 0.5 ? 1 : -1, h, prop: true }); break; } } }
  }
  const LASTS = { eat: [8, 16], drink: [7, 14], sit: [6, 12], sleep: [18, 32], read: [12, 22], throne: [12, 20], dance: [9, 15] };
  const stopDoing = (d) => { d.busy = 0; d.goal = null; };
  // someone who has nothing to do picks an activity in this hall (first the kind, then a free spot for it)
  const findThing = (d, h) => { const free = spots.filter((q) => q.h === h && !dwarves.some((o) => o !== d && (o.goal === q || (o.goal && o.goal.h === h && Math.abs(o.goal.x - q.x) < 24)))); if (!free.length) return null;
    const kind = U.pick([...new Set(free.map((q) => q.kind))]); return U.pick(free.filter((q) => q.kind === kind)); };
  // the first to dance calls the others over
  const party = (h, x) => { let n = 0; for (const o of dwarves) { if (n >= 3 || o.hall !== h || o.route || o.busy || o.goal || o.out) continue; const sx = x + [34, -34, 68][n]; if (sx < h.x0 + 30 || sx > h.x1 - 30) { n++; continue; } o.goal = { kind: 'dance', x: sx, y: h.floor, dir: sx > x ? -1 : 1, h, prop: false }; o.tx = sx; o.next = null; n++; } };

  function build(g, icons, H) {
    const groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135);
    // halls get furnished end alcoves: bigger halls widen on both sides (library / armory / kitchen / feast / throne),
    // about half of the small ones widen on one side for a toolshed - only as far as the neighbouring halls allow
    const live = icons.filter((i) => i.grow > 0.05), biggestN = Math.max(0, ...groups.map((c) => c.n));
    const room = (c, side) => { let lim = side < 0 ? c.x0 - 42 - 20 : E.w - 20 - (c.x1 + 42); for (const ic of live) { if (c.icons.includes(ic) || ic.cy + 70 < c.y0 - 60 || ic.cy - 40 > c.y1 + 80) continue; const gap = side < 0 ? (c.x0 - 42) - (ic.cx + 42) : (ic.cx - 42) - (c.x1 + 42); if (gap >= 0) lim = Math.min(lim, gap - 140); } return Math.max(0, lim - 56); };
    halls = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)); let x0 = c.x0 - 56, x1 = c.x1 + 56, extL = 0, extR = 0;
      extL = Math.min(100, room(c, -1)); extR = Math.min(100, room(c, 1)); // every hall gets its themed end alcoves where the neighbours allow
      if (extL < 50) extL = 0; if (extR < 50) extR = 0; x0 -= extL; x1 += extR;
      if (x1 - x0 < 190) { const d = (190 - (x1 - x0)) / 2; x0 -= d; x1 += d; } const ceil = c.y0 - 56, floor = c.y1 + 76;
      return { c, k, x0, x1, w: x1 - x0, ceil, floor, arch: Math.min(70, (x1 - x0) * 0.18), seed: c.seed, mid: (x0 + x1) / 2, extL, extR, big: c.n >= 3, throne: c.n >= 3 && c.n === biggestN };
    });
    { const cyc = ['mead', 'forge', 'dorm', 'kitchen', 'storage', 'meeting'], hasT = halls.some((q) => q.throne), rest = halls.filter((q) => !q.throne).sort((a, b) => a.c.y0 - b.c.y0 || a.x0 - b.x0); for (const q of halls) if (q.throne) q.theme = 'meeting'; rest.forEach((q, i) => { q.theme = cyc[i % (hasT ? 5 : 6)]; }); }
    // themed halls get a deeper floor (as far as the halls below / the lava allow) so their furniture can stand tall under the icon labels
    for (const q of halls) { let lim = E.h - (E.safeBottom || 0) - 64 - q.floor; for (const o of halls) if (o !== q && o.x1 > q.x0 - 30 && o.x0 < q.x1 + 30 && o.ceil > q.floor - 10) lim = Math.min(lim, o.ceil - 56 - q.floor); q.dep = U.clamp(lim, 0, 40); }
    for (const q of halls) q.floor += q.dep;
    torches = []; dig = []; forges = []; tunnels = []; runes = []; spots = [];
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
    // the way in from above: a ladder shaft down from the top of the screen into the highest hall that has room beside
    // it (where none has, a level road in from the screen edge). It is where the dwarves come from and go back to.
    { const wayClear = (pts, h) => { for (let y = 0; y <= h.floor; y += 8) if (U.onIcon(icons, pts[0][0], y - 24, 14) || halls.some((o) => o !== h && boxHitsHall(pts[0][0], y, o))) return false; return pts[0][0] > 24 && pts[0][0] < E.w - 24; };   // may run below the lava line: the hall itself is there
      const high = halls.slice().sort((p, q) => p.ceil - q.ceil); let entry = null;
      for (const h of high) { const opts = [];
        for (const side of [-1, 1]) for (const gap of [40, 70, 120, 200, 300]) { const dx = doorX(h, side), x = dx + side * gap, pts = [[x, -60], [x, h.floor], [dx, h.floor]]; if (wayClear(pts, h)) { opts.push({ pts, a: null, b: h, sb: side, len: gap }); break; } }
        if (opts.length) { entry = opts.sort((p, q) => p.len - q.len)[0]; break; } }
      if (!entry) for (const h of high) { for (const side of [-1, 1]) { const dx = doorX(h, side), edge = side < 0 ? -40 : E.w + 40; let ok = true;
          for (let x = dx; ok && side * (edge - x) > 0; x += side * 12) ok = !U.onIcon(icons, x, h.floor - 24, 14) && !halls.some((o) => o !== h && boxHitsHall(x, h.floor, o));
          if (ok) { entry = { pts: [[edge, h.floor], [dx, h.floor]], a: null, b: h, sb: side }; break; } }
        if (entry) break; }
      if (entry) tunnels.push(entry); }
    for (const h of halls) h.doors = new Set();
    for (const t of tunnels) { if (t.a) t.a.doors.add(t.sa); t.b.doors.add(t.sb); }
    // lift shaft from the surface: BESIDE the topmost hall (it used to drop straight through the room), with its own door
    const top = halls.slice().sort((a, b) => a.ceil - b.ceil)[0]; lift = null;
    if (top) for (const side of [1, -1]) {
      const sx = side > 0 ? top.x1 + 44 : top.x0 - 44, sy0 = surf(sx) - 4;
      if (sx < 40 || sx > E.w - 40 || top.floor - sy0 < 60 || tunnels.some((t) => !t.a && Math.abs(t.pts[0][0] - sx) < 60)) continue;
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
    // the wyrm's hoard: a basalt outcrop in the lava lake where something big sleeps on gold. It takes the lowest
    // free stretch (rooted to the lake if it has to sit higher), clear of icons, halls, tunnels and the lift
    hoard = null;
    { const s = 0.82 * U.clamp(E.h / 1032, 0.7, 1.4), H0 = E.h;
      const clear = (x, y) => { const a = x - 205 * s, b = x + 205 * s, t = y - 115 * s, u = H0;
        if (E.icons.some((ic) => ic.cx + 46 > a && ic.cx - 46 < b && ic.cy + 70 > t && ic.cy - 40 < u)) return false;
        if (halls.some((h) => h.x1 + 30 > a && h.x0 - 30 < b && h.floor + 30 > t)) return false;
        const hit = (P) => P.some(([px, py], k) => { if (!k) return false; const [qx, qy] = P[k - 1]; return Math.max(px, qx) > a && Math.min(px, qx) < b && Math.max(py, qy) > t && Math.min(py, qy) - 60 < u; });
        return !tunnels.concat(galleries).some((q) => hit(q.pts)) && !(lift && lift.x + 30 > a && lift.x - 30 < b && lift.y1 > t); };
      search: for (const fy of [0.885, 0.84, 0.78, 0.7, 0.62]) for (const fx of [0.83, 0.7, 0.57, 0.43, 0.3, 0.17, 0.9, 0.1]) { const x = U.clamp(E.w * fx, 208 * s, E.w - 198 * s), y = H0 * fy; if (clear(x, y)) { hoard = { x, y, s, base: Math.min(H0 - 18, Math.max(y + 80 * s, H0 * 0.945)), ph: 2, body: DwarfArt.dragon(s) }; break search; } } }
    // ---- colossal stone pillars rise out of the abyss; every hall is carved into the top of one, rock spans carry
    // the tunnels between them. Painted as one mass (lit rim, faceted stone, fluting, gold bands, fog at the foot).
    // below the floor each pillar narrows to a waist, so the great hall and its lake show between them
    const Hh = E.h, cols = halls.map((h) => { const q = U.rng(h.seed + 9), L = h.x0 - 74, R = h.x1 + 74, T = h.ceil - 64, w = R - L, y1 = Math.min(Hh - 40, h.floor + 130), ym = U.lerp(y1, Hh, 0.45);
      const waist = (x0, dir) => [0, 0.25, 0.5, 0.75, 1].map((t) => [x0 + dir * w * 0.27 * Math.sin(t * Math.PI / 2), y1 + (ym - y1) * (1 - Math.cos(t * Math.PI / 2))]);
      const pts = [[L + w * 0.27, Hh + 10], ...waist(L + 6, 1).reverse(), [L + (q() - 0.5) * 8, h.floor + 40], [L, T + 30], [L + 26, T + 8], [L + 40, T], [R - 40, T], [R - 26, T + 8], [R, T + 30], [R + (q() - 0.5) * 8, h.floor + 40], ...waist(R - 6, -1), [R - w * 0.27, Hh + 10]];
      return { h, pts, L, R, T }; });
    const spans = tunnels.concat(galleries).map((t) => t.pts);
    const massPath = (t, grow) => { t.beginPath(); for (const c of cols) { c.pts.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.closePath(); } t.fill(); t.lineCap = 'round'; t.lineJoin = 'round'; t.lineWidth = 112 + grow * 2; for (const P of spans) { t.beginPath(); P.forEach(([x, y], i) => (i ? t.lineTo(x, y - 30) : t.moveTo(x, y - 30))); t.stroke(); } if (grow) { t.lineWidth = grow * 2; for (const c of cols) { t.beginPath(); c.pts.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.closePath(); t.stroke(); } } };
    const bay = (t, grow) => { if (!hoard) return; const { x, y, s } = hoard, a = x - 225 * s - grow, b = x + 220 * s + grow, top = y - 150 * s - grow; t.save(); t.globalCompositeOperation = 'destination-out'; t.fillStyle = '#000'; t.beginPath(); t.moveTo(a, Hh + 20); t.lineTo(a, y - 40 * s); t.quadraticCurveTo(a, top, x, top); t.quadraticCurveTo(b, top, b, y - 40 * s); t.lineTo(b, Hh + 20); t.closePath(); t.fill(); t.restore(); };
    H.layer(0.9, (t) => { DwarfStone.use(t).__zone = 'rock'; t.fillStyle = t.strokeStyle = '#8a5a3a'; massPath(t, 3); bay(t, -3); }, 3);
    H.layer(1, (t) => {
      DwarfStone.use(t).__zone = 'rock'; t.fillStyle = t.strokeStyle = '#3a3036'; massPath(t, 0);
      t.globalCompositeOperation = 'source-atop'; const q = U.rng(321);
      const sg = t.createLinearGradient(0, 0, 0, Hh); sg.addColorStop(0, '#4a3e42'); sg.addColorStop(0.6, '#2e262c'); sg.addColorStop(1, '#1a1418'); t.fillStyle = sg; t.fillRect(0, 0, E.w, Hh);
      for (let i = 0; i < E.w * Hh / 2600; i++) { const x = q() * E.w, y = q() * Hh, s = 14 + q() * 40; t.fillStyle = q() < 0.45 ? 'rgba(255,225,200,.05)' : 'rgba(0,0,0,.2)'; t.beginPath(); t.moveTo(x, y); t.lineTo(x + s, y + s * (0.4 + q())); t.lineTo(x - s * 0.6, y + s * (0.6 + q())); t.fill(); }
      for (const c of cols) { if (!c.h) continue; const h = c.h; t.strokeStyle = 'rgba(0,0,0,.35)'; t.lineWidth = 2; for (let x = h.x0 - 40; x < h.x1 + 40; x += 26) { t.beginPath(); t.moveTo(x, h.floor + 52); t.lineTo(x + (x - h.mid) * 0.12, Hh); t.stroke(); } t.fillStyle = 'rgba(210,160,70,.55)'; t.fillRect(c.L - 20, h.floor + 40, c.R - c.L + 40, 5); t.fillStyle = 'rgba(210,160,70,.3)'; t.fillRect(c.L - 30, h.floor + 120, c.R - c.L + 60, 3);
        t.fillStyle = 'rgba(0,0,0,.25)'; for (let x = c.L + 44; x < c.R - 44; x += 16) t.fillRect(x, c.T - 2, 8, 6); }
      for (const h of halls) U.glow(t, h.mid, (h.ceil + h.floor) / 2, Math.max(h.w, h.floor - h.ceil) * 1.1, 'rgba(255,150,70,A)', 0.07);
      const fog = t.createLinearGradient(0, Hh * 0.62, 0, Hh); fog.addColorStop(0, 'rgba(26,18,22,0)'); fog.addColorStop(0.85, 'rgba(14,16,22,.4)'); fog.addColorStop(1, 'rgba(255,110,30,.28)'); t.fillStyle = fog; t.fillRect(0, Hh * 0.62, E.w, Hh * 0.38);
      bay(t, 0);
    });
    // braziers on the pillar tops, a great gear set into the side of the biggest pillars, a fall of molten gold
    gears = []; braziers = [];
    for (const c of cols) { if (!c.h) continue; for (const bx of [c.L + 52, c.R - 52]) { if (U.onIcon(E.icons, bx, c.T - 20, 20)) continue; g.fillStyle = '#2a2228'; g.fillRect(bx - 4, c.T - 18, 8, 18); g.fillStyle = '#4a3e3a'; g.beginPath(); g.moveTo(bx - 13, c.T - 26); g.lineTo(bx + 13, c.T - 26); g.lineTo(bx + 8, c.T - 16); g.lineTo(bx - 8, c.T - 16); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(bx - 13, c.T - 27, 26, 2); braziers.push({ x: bx, y: c.T - 30, ph: Math.random() * 6 }); }
      if (c.h.big) { const side = c.h.seed % 2 ? 1 : -1, gx = side > 0 ? c.R - 6 : c.L + 6, gy = c.h.floor + 90; if (gy < Hh - 80 && !U.onIcon(E.icons, gx, gy, 50) && !(hoard && Math.abs(gx - hoard.x) < 300 * hoard.s && gy + 80 > hoard.y - 150 * hoard.s)) gears.push({ x: gx, y: gy, R: 34, dir: side, n: 10 }, { x: gx - side * 40, y: gy + 44, R: 20, dir: -side, n: 7 }); } }
    { let best = E.w * 0.5, bs = -1; for (let x = 60; x < E.w - 60; x += 20) { let d = 1e9; for (const c of cols) d = Math.min(d, Math.max(c.L - 20 - x, x - c.R - 20, 0) + (x > c.L && x < c.R ? -200 : 0)); for (const ic of E.icons) d = Math.min(d, Math.abs(ic.cx - x) - 50); if (d > bs) { bs = d; best = x; } } goldFall = bs > 20 ? { x: best } : null; }
    // hidden gems sit in the stone (the lantern finds them)
    { const q = U.rng(99), inSpan = (x, y) => spans.some((P) => { for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, f = U.clamp(((x - ax) * dx + (y - ay + 30) * dy) / l2, 0, 1); const d = Math.hypot(x - ax - dx * f, y - ay + 30 - dy * f); if (d < 54 && d > 32) return true; } return false; });
      gems = []; for (let i = 0; i < 1400 && gems.length < E.w * Hh / 26000; i++) { const x = q() * E.w, y = surf(x) + 40 + q() * (Hh - 120); const inCol = cols.some((c) => { let k = false; const P = c.pts; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > y) !== (P[b][1] > y) && x < (P[b][0] - P[a][0]) * (y - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) k = !k; return k; });
        if (!(inCol || inSpan(x, y)) || halls.some((h) => x > h.x0 - 20 && x < h.x1 + 20 && y > h.ceil - 20 && y < h.floor + 30)) continue; gems.push({ x, y, c: U.pick(['#ff4d6d', '#4dd2ff', '#7cff4f', '#ffd23f', '#c77dff']), ph: q() * TAU, s: 3 + q() * 3 }); } }
    if (hoard) { const { x, y, s } = hoard;
      for (const q of DwarfArt.dais(g, x, y, s, hoard.base)) glints.push({ x: q.x, y: q.y, ph: Math.abs(q.x * 0.13) % TAU });
      for (const [dx, dy, c] of [[-166, 52, 'rgba(190,120,255,A)'], [162, 56, 'rgba(90,240,220,A)']]) { const cx = x + dx * s, cy = y + dy * s; g.fillStyle = c.replace('A', 1); for (let k = 0; k < 4; k++) { g.save(); g.translate(cx + (k - 1.5) * 6 * s, cy); g.rotate((k - 1.5) * 0.35); g.beginPath(); g.moveTo(0, (-14 - (k % 2) * 6) * s); g.lineTo(4 * s, 0); g.lineTo(-4 * s, 0); g.fill(); g.restore(); } shrooms.push({ x: cx, y: cy - 8, c, ph: dx }); }
    }
    DwarfStone.use(g).__zone = 'rock';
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
    g.__zone = null;
    furnishTunnels(g, icons);
    if (lift) { g.fillStyle = '#6a5a52'; g.fillRect(lift.x - 24, lift.y0, 48, lift.y1 - lift.y0); g.fillStyle = '#140e10'; g.fillRect(lift.x - 20, lift.y0, 40, lift.y1 - lift.y0); g.strokeStyle = '#5a3c22'; g.lineWidth = 3; for (let y = lift.y0 + 20; y < lift.y1; y += 40) { g.beginPath(); g.moveTo(lift.x - 20, y); g.lineTo(lift.x + 20, y); g.stroke(); } g.fillStyle = '#5a3c22'; g.fillRect(lift.x - 30, lift.y0 - 30, 6, 30); g.fillRect(lift.x + 24, lift.y0 - 30, 6, 30); g.fillRect(lift.x - 32, lift.y0 - 34, 64, 6); g.fillStyle = '#8a8a90'; U.circle(g, lift.x, lift.y0 - 31, 6); g.fill(); }
    // halls
    for (const h of halls) {
      const { x0, x1, w, ceil, floor, mid, k, c } = h, r = U.rng(h.seed);
      g.save(); g.globalAlpha = k;
      g.__zone = 'hall';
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
      g.__zone = null;
      // chandeliers hanging from the ceiling (between the icons)
      for (let i = 0, n = 0; i < 30 && n < Math.max(1, Math.floor(w / 300)); i++) { const cx = x0 + 60 + r() * (w - 120), cy = ceil + 30; if (U.onIcon(c.icons, cx, cy + 10, 30) || runes.some((q) => q.chand && Math.abs(q.x - cx) < 120)) continue; n++;
        g.strokeStyle = '#5a5054'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, ceil - 8); g.lineTo(cx, cy); g.moveTo(cx, cy - 6); g.lineTo(cx - 16, cy); g.moveTo(cx, cy - 6); g.lineTo(cx + 16, cy); g.stroke(); g.fillStyle = '#6a5a3a'; U.ellipse(g, cx, cy, 18, 3); g.fill(); g.fillStyle = '#c9a43a'; U.ellipse(g, cx, cy - 1, 18, 1.2); g.fill();
        for (const dx of [-15, -5, 5, 15]) { g.fillStyle = '#efe0c0'; g.fillRect(cx + dx - 1.5, cy - 8, 3, 7); torches.push({ x: cx + dx, y: cy - 10, h, ph: r() * TAU, small: true }); } runes.push({ x: cx, chand: true }); }
      // banners between icons (angular, gold-trimmed)
      for (let i = 0, n = 0; i < 20 && n < Math.floor(w / 220) + 1; i++) { const bx = x0 + 50 + r() * (w - 100), by = ceil + h.arch * 0.5 + 6; if (U.onIcon(c.icons, bx, by + 30, 18) || U.onIcon(c.icons, bx, by + 70, 18) || runes.some((q) => q.strip && Math.abs(q.x - bx) < 24)) continue; n++; runes.push({ banner: true, x: bx, y: by }); const col = U.pick(['#8a1f24', '#1f4a8a', '#2a6a2e']); g.fillStyle = '#c9a43a'; g.fillRect(bx - 16, by - 2, 32, 4); g.fillStyle = col; g.beginPath(); g.moveTo(bx - 13, by); g.lineTo(bx + 13, by); g.lineTo(bx + 13, by + 60); g.lineTo(bx, by + 72); g.lineTo(bx - 13, by + 60); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx - 9, by + 4); g.lineTo(bx + 9, by + 4); g.lineTo(bx + 9, by + 56); g.lineTo(bx, by + 64); g.lineTo(bx - 9, by + 56); g.closePath(); g.stroke(); g.fillStyle = '#e0c050'; g.beginPath(); g.moveTo(bx, by + 16); g.lineTo(bx + 7, by + 28); g.lineTo(bx, by + 40); g.lineTo(bx - 7, by + 28); g.fill(); }
      // torches on the wall
      for (let i = 0, n = 0; i < 40 && n < 2 + Math.floor(w / 260); i++) { const tx = x0 + 34 + r() * (w - 68), ty = U.lerp(ceil + h.arch, floor - 40, 0.2 + r() * 0.5); if (U.onIcon(c.icons, tx, ty, 16) || torches.some((q) => U.dist(q.x, q.y, tx, ty) < 90)) continue; n++; g.fillStyle = '#3a2a1a'; g.fillRect(tx - 2, ty, 4, 16); g.fillStyle = '#6a6a72'; g.beginPath(); g.moveTo(tx - 6, ty); g.lineTo(tx + 6, ty); g.lineTo(tx + 3, ty + 5); g.lineTo(tx - 3, ty + 5); g.fill(); torches.push({ x: tx, y: ty - 4, h, ph: r() * TAU }); }
      g.__zone = 'hall';
      // floor: thick flagstones
      { const fg = g.createLinearGradient(0, floor, 0, floor + 18); fg.addColorStop(0, '#4a3c3a'); fg.addColorStop(1, '#2a2226'); g.fillStyle = fg; g.fillRect(x0 - 16, floor, w + 32, 18); g.fillStyle = '#c9a43a'; g.fillRect(x0 - 16, floor, w + 32, 2); g.fillStyle = 'rgba(255,200,140,.12)'; for (let x = x0 - 16; x < x1 + 16; x += 30) { g.beginPath(); g.moveTo(x, floor + 3); g.lineTo(x + 15, floor + 10); g.lineTo(x, floor + 17); g.lineTo(x - 15, floor + 10); g.closePath(); g.fill(); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 - 16, floor + 14, w + 32, 4); }
      g.__zone = null;
      // furniture on free floor
      const freeX = (x, half) => !c.icons.some((ic) => Math.abs(ic.cx - x) < 46 + half && ic.cy + 70 > floor - 40);
      const occupied = [];
      const freeSpot = (x, half) => freeX(x, half) && !occupied.some(([ox, oh]) => Math.abs(ox - x) < oh + half + 10);
      const items = r() < 0.5 || forges.length ? ['barrels', 'table', 'shelf', 'crates', 'anvil'] : ['forge', 'barrels', 'table', 'crates'];
      for (let i = 0, n = 0; i < 30 && !h.theme && n < Math.max(1, Math.floor(w / 160)); i++) {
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
      for (let i = 0, n = 0; i < 48 && !h.theme && n < Math.max(1, Math.floor(w / 200)); i++) {
        const kind = extras[(r() * extras.length) | 0], fx = x0 + 50 + r() * (w - 100);
        const half = kind === 'bed' ? 36 : kind === 'weaponrack' ? 30 : kind === 'bookshelf' ? 28 : 27;
        const top = floor - (kind === 'bookshelf' ? 100 : kind === 'weaponrack' ? 84 : kind === 'bed' ? 52 : kind === 'cauldron' ? 46 : kind === 'chest' ? 40 : 70);
        if (!freeSpot(fx, half) || c.icons.some((ic) => Math.abs(ic.cx - fx) < 48 + half && ic.cy + 68 > top)) continue;
        if (h.extL && fx + half > x0 + 26 && fx - half < c.x0 - 44) continue;
        if (h.extR && fx + half > c.x1 + 44 && fx - half < x1 - 26) continue;
        n++; occupied.push([fx, half]); const fy = floor;
        if (kind === 'bed') addSpot('sleep', fx, fy - 20, 1, h); else if (kind === 'bookshelf') addSpot('read', fx + 4, fy, 1, h); else if (kind === 'chest') addSpot('sit', fx, fy, 1, h); else if (kind === 'cauldron') addSpot('eat', fx - 30, fy, 1, h);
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
      if (h.theme) { if (h.extL) DwarfRooms.alcove(g, h.theme, x0 + 30, c.x0 - 48, floor, r, h, RC, false); if (h.extR) DwarfRooms.alcove(g, h.theme, c.x1 + 48, x1 - 30, floor, r, h, RC, true); }
      else { if (h.extL) alcove(g, h.big ? sets[(h.seed >> 1) % sets.length] : 'toolshed', x0 + 30, c.x0 - 48, floor, r, h);
      if (h.extR) alcove(g, h.big ? (h.throne ? sets[1] : sets[((h.seed >> 1) + 1) % sets.length]) : 'toolshed', c.x1 + 48, x1 - 30, floor, r, h); }
      g.restore();
    }
    g.__zone = 'rock';
    // doorways, seen from the side like everything else: the passage runs straight through the end wall, so there is
    // no arch or gate facing the viewer - only the cut ceiling slab above, the sill below and the dark way between them
    for (const h of halls) for (const side of h.doors) {
      const out = side < 0 ? h.x0 - 24 : h.x1 + 24, inn = side < 0 ? h.x0 + 30 : h.x1 - 30, xa = Math.min(out, inn), w = Math.abs(out - inn), y = h.floor, top = y - 50;
      g.save(); g.globalAlpha = h.k;
      g.fillStyle = '#160f11'; g.fillRect(xa, top, w, y - top);
      const fade = g.createLinearGradient(out, 0, inn, 0); fade.addColorStop(0, 'rgba(255,165,80,0)'); fade.addColorStop(1, 'rgba(255,165,80,.22)'); g.fillStyle = fade; g.fillRect(xa, top, w, y - top); // hall light spilling in
      g.fillStyle = '#5a4c50'; g.fillRect(xa - 2, top - 9, w + 4, 9); g.fillStyle = '#7a686a'; g.fillRect(xa - 2, top - 9, w + 4, 2); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(xa, top, w, 4); // the ceiling slab, cut through
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let x = xa + 13; x < xa + w - 4; x += 17) { g.beginPath(); g.moveTo(x, top - 9); g.lineTo(x, top); g.stroke(); }
      g.fillStyle = '#4a3c3e'; g.fillRect(xa - 2, y - 2, w + 4, 6); g.fillStyle = '#c9a43a'; g.fillRect(xa - 2, y - 2, w + 4, 1.4); // the sill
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
    g.__zone = null;
    ownThings();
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
    if (!hoard) return; const { x, y, s } = hoard, br = Math.sin(t * 0.9 + hoard.ph), m = E.mouse, stir = m.power > 0.3 && U.dist(m.x, m.y, x, y) < 190 * s ? 1 : 0, dy = y - 17 * s;
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y + 10 * s, 170 * s, 'rgba(255,170,60,A)', 0.2 + 0.05 * br); g.restore();
    DwarfArt.drawBody(g, hoard.body, x, dy, s, 1 + br * 0.022);
    // head resting on the gold, one eye opens when the lantern comes close
    const lift_ = stir * 7 * s; DwarfArt.head(g, x, dy - lift_, s, stir);
    DwarfArt.trinkets(g, x, y, s);
    // smoke from the nostrils + snore
    for (let k = 0; k < 2; k++) { const u = (t * 0.35 + k * 0.5) % 1; g.fillStyle = `rgba(235,200,190,${0.32 * Math.sin(u * Math.PI)})`; U.circle(g, x - (162 + u * 30) * s, dy - lift_ + (2 - u * 40) * s, (3 + u * 9) * s); g.fill(); }
    if (!stir) { g.fillStyle = 'rgba(255,230,200,.85)'; g.font = '700 12px "Segoe UI", sans-serif'; g.textAlign = 'left'; for (let k = 0; k < 3; k++) { const v = (t * 0.4 + k / 3) % 1; g.globalAlpha = Math.sin(v * Math.PI); g.fillText('Z', x - (112 - v * 26) * s + k * 3, dy - (36 + v * 46) * s); } g.globalAlpha = 1; }
    else if (quipCool < 0) { E.say(x - 100 * s, dy - 60 * s, U.pick(['I can smell a burglar. and lantern oil.', 'every coin is counted. twice.', 'touch the gold and you become the gold', 'five more centuries, then I get up']), 2.4); quipCool = 8; }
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
  const entry0 = () => tunnels.find((q) => !q.a);
  const isFem = (i) => i % 5 === 1 || i % 5 === 3; // 2 in 5
  // the hold's population follows its size: about 3 per hall, 8 to 18, never more than the floors can hold side by side
  const roomFor = () => halls.reduce((n, h) => n + Math.max(2, Math.floor((h.x1 - h.x0 - 60) / 40)), 0);
  const population = () => Math.max(7, Math.min(18, Math.max(8, halls.length * 3), roomFor()));
  // spacing: how far x is from the nearest other dwarf standing in (or heading to a spot in) hall h
  const clearance = (d, h, x) => { let best = 1e9; for (const o of dwarves) if (o !== d && o.hall === h && !o.route) best = Math.min(best, Math.abs(o.tx - x)); return best; };
  const freeX = (d, h) => { let bx = h.mid, best = -1; for (let k = 0; k < 14 && best < 34; k++) { const x = U.rand(h.x0 + 30, h.x1 - 30), c = clearance(d, h, x); if (c > best) { best = c; bx = x; } } return bx; };
  // a tunnel or ladder carries one direction at a time, one dwarf per doorway, so nobody meets or piles up inside it
  const tunnelFree = (d, q, dir) => !dwarves.some((o) => o !== d && ((o.route && o.route.t === q && o.route.dir !== dir) || (o.next && o.next.t === q)));
  const doorClear = (q, dir) => { const len = routePoint(q, 0)[2]; return !dwarves.some((o) => o.route && o.route.t === q && (dir > 0 ? o.u : 1 - o.u) * len < 44); };
  function mkDwarf(i) { return { i, x: 0, y: 0, dir: 1, ph: Math.random() * TAU, beard: isFem(i) ? HAIR[(i >> 1) % HAIR.length] : BEARD[(i * 2 + (i / 5 | 0)) % BEARD.length], tunic: TUNIC[(i * 3 + (i / 5 | 0)) % TUNIC.length], tool: i % 3, hall: null, route: null, u: 0, wait: U.rand(0, 3), say: 0, fem: isFem(i), a: 0 }; }
  function init() { makeBg(); dwarves = []; carts = []; }
  init();
  function routePoint(t, u) { const P = t.pts; let total = 0; const seg = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); total += l; } let d = U.clamp(u, 0, 1) * total; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const f = seg[i] ? d / seg[i] : 0; return [U.lerp(P[i][0], P[i + 1][0], f), U.lerp(P[i][1], P[i + 1][1], f), total]; } d -= seg[i]; } return [P[0][0], P[0][1], total]; }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    const v = terrain.version; terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time; quipCool -= dt;
    // the hold was rebuilt (icons moved): nobody teleports and nothing blinks out. A dwarf standing in a hall that still
    // exists stays put; one whose floor is gone (or who was in a tunnel) fades out and walks back in elsewhere. Carts
    // keep rolling on a rail that is still there, otherwise they fade.
    if (terrain.version !== v) {
      for (const d of dwarves) stopDoing(d);
      for (const d of dwarves) { const h = halls.find((q) => d.x > q.x0 + 10 && d.x < q.x1 - 10 && Math.abs(q.floor - d.y) < 30);
        if (h && !d.route) { d.hall = h; d.y = h.floor; d.tx = U.clamp(d.tx ?? d.x, h.x0 + 30, h.x1 - 30); d.next = null; } else d.gone = true; }
      for (const c of carts) { const q = rails.find((r) => Math.abs(r.y - c.y) < 4 && c.x >= r.x0 - 2 && c.x <= r.x1 + 2); if (q) c.r = q; else c.out = true; }
    }
    // newcomers fade in; surplus ones (icons removed) fade out where they are
    const want = population();
    while (dwarves.length < want) { const d = mkDwarf(dwarves.length); d.out = !!entry0() && E.time > 8; dwarves.push(d); } // at start-up they are already at home
    dwarves.forEach((d, i) => { d.bye = i >= want; });
    while (dwarves.length > want && dwarves[dwarves.length - 1].a <= 0) dwarves.pop();
    // dwarves: wander a hall floor, then take a tunnel to a neighbour
    const entry = tunnels.find((q) => !q.a);
    for (const d of dwarves) {
      d.moving = false; d.climb = false; if (!halls.length) continue;
      if (d.out) { // outside: waits a while, then comes down the way in, one at a time
        if (d.bye) continue;
        d.wait -= dt; if (!entry) { d.out = false; d.gone = false; }
        else if (d.wait < 0 && tunnelFree(d, entry, 1) && !dwarves.some((o) => o.route && o.route.t === entry)) { d.out = false; d.a = 1; d.route = { t: entry, dir: 1 }; d.u = 0; [d.x, d.y] = entry.pts[0]; }
        continue; }
      // fade: 'gone' dwarves fade out where they stand, then re-enter through a hall door on the other side of the hold
      if (d.bye) { d.a = Math.max(0, d.a - dt * 2.5); continue; }
      if (d.gone || d.bye) stopDoing(d);
      if (d.gone) { d.a = Math.max(0, d.a - dt * 2.5); if (d.a > 0) continue; d.gone = false; d.route = null; d.next = null; if (entry) { d.out = true; d.hall = null; d.wait = U.rand(0, 3); continue; } const h = halls[d.i % halls.length]; const sd = d.i % 2 ? 1 : -1; d.hall = h; d.y = h.floor; d.x = sd > 0 ? h.x1 - 30 : h.x0 + 30; d.tx = freeX(d, h); }
      d.a = Math.min(1, d.a + dt * 1.5);
      const ox = d.x, oy = d.y; d.step = () => { d.ph += Math.min(1.5, Math.hypot(d.x - ox, d.y - oy) * 8 / 34); }; // the stride follows distance walked, never the clock
      // rally: hall dwarves hurry to the end of their hall nearest the demon and hold there facing it (standing, not
      // running on the spot); dwarves in tunnels carry on
      if (troll && troll.alarm && d.hall && !d.route) { stopDoing(d); const h = d.hall, mates = dwarves.filter((o) => o.hall === h && !o.route && !o.bye), side = troll.x > h.mid ? 1 : -1, gap = Math.min(30, (h.x1 - h.x0 - 60) / Math.max(1, mates.length - 1)), tx = (side > 0 ? h.x1 - 30 : h.x0 + 30) - side * gap * mates.indexOf(d), dd = tx - d.x; d.y = h.floor; // a rank, not a pile
        if (Math.abs(dd) > 3) { d.dir = Math.sign(dd); d.x += d.dir * Math.min(Math.abs(dd), 62 * dt); d.moving = true; d.step(); } else d.dir = Math.sign(troll.x - d.x) || d.dir; d.next = null; d.tx = d.x; continue; }
      if (!d.hall && !d.route) { d.hall = halls[d.i % halls.length]; d.x = freeX(d, d.hall); d.tx = d.x; }
      if (d.route) { const total = routePoint(d.route.t, d.u)[2]; d.u += d.route.dir * 40 / Math.max(1, total) * dt; const [x, y] = routePoint(d.route.t, d.u); d.moving = true; if (Math.abs(y - d.y) > Math.abs(x - d.x) * 1.6 && Math.abs(y - d.y) > 0.05) d.climb = true; if (Math.abs(x - d.x) > 0.15) d.dir = Math.sign(x - d.x); d.x = x; d.y = y; d.step(); /* feet stay on the tunnel floor, stairs or ladder */ if (d.u < 0 && !d.route.t.a) { d.route = null; d.out = true; d.a = 0; d.wait = U.rand(5, 15); } else if (d.u > 1 || d.u < 0) { d.hall = d.route.dir > 0 ? d.route.t.b : d.route.t.a; d.route = null; d.tx = freeX(d, d.hall); d.wait = U.rand(1, 4); } continue; }
      const h = d.hall; d.y = h.floor; const dd = d.tx - d.x;
      if (d.busy > 0) { d.busy -= dt; d.ph += dt * (d.goal.kind === 'dance' ? 7 : d.goal.kind === 'eat' || d.goal.kind === 'drink' ? 2.2 : 0); d.y = d.goal.y; if (d.busy <= 0) { stopDoing(d); d.wait = U.rand(0.5, 2); } continue; }
      if (d.goal && Math.abs(dd) <= 3) { d.x = d.goal.x; d.y = d.goal.y; d.dir = d.goal.dir; d.busy = U.rand(...LASTS[d.goal.kind]); continue; }
      if (Math.abs(dd) > 3) { d.dir = Math.sign(dd); d.x += d.dir * Math.min(Math.abs(dd), 34 * dt); d.moving = true; d.step(); }
      else { d.wait -= dt; if (!d.next && !d.goal && clearance(d, h, d.x) < 24) d.wait = Math.min(d.wait, 0); /* someone is standing here: move along */ if (d.wait < 0 && !d.next && !d.goal) { const thing = Math.random() < 0.6 ? findThing(d, h) : null; if (thing) { d.goal = thing; d.tx = thing.x; d.wait = 0; if (thing.kind === 'dance' && Math.random() < 0.7) party(h, thing.x); } }
      if (d.wait < 0 && !d.next && !d.goal) { const opts = tunnels.filter((q) => (q.a === h || q.b === h) && tunnelFree(d, q, q.a === h ? 1 : -1)); if (opts.length && Math.random() < 0.6) { const q = U.pick(opts), fromA = q.a === h; const [ex] = routePoint(q, fromA ? 0 : 1); d.tx = ex; d.next = { t: q, dir: fromA ? 1 : -1 }; } else { d.tx = freeX(d, h); d.next = null; } d.wait = U.rand(1.5, 5); } }
      if (d.next && Math.abs(d.tx - d.x) <= 3 && doorClear(d.next.t, d.next.dir)) { d.route = d.next; d.u = d.next.dir > 0 ? 0 : 1; d.next = null; d.hall = null; }
      if (quipCool < 0 && Math.random() < dt * 0.02) { E.say(d.x, d.y - 40, U.pick(['we dug too deep. again. worth it.', 'my beard has its own pension plan', 'who drank my ale? it was me. I forgive me.', 'an honest day of hitting rocks', 'elves would have put a fountain here', 'more halls, more icons']), 2.4); quipCool = 9; }
    }
    // minecarts shuttle on the level stretches of rail (never up a ladder, never into a hall)
    if (carts.length < Math.min(3, rails.length) && Math.random() < dt * 0.3) { const q = U.pick(rails); if (!carts.some((c) => c.r === q)) carts.push({ r: q, x: U.rand(q.x0, q.x1), y: q.y, dir: Math.random() < 0.5 ? 1 : -1, load: U.pick(['gold', 'gems', 'coal']), a: 0 }); }
    for (let i = carts.length - 1; i >= 0; i--) {
      const c = carts[i]; if (!rails.includes(c.r)) c.out = true;
      // carts fade in when they start and fade out when they leave (never blink in or out)
      if (c.out) { c.a = Math.max(0, (c.a ?? 1) - dt * 1.6); if (c.a <= 0) carts.splice(i, 1); continue; } c.a = Math.min(1, (c.a ?? 1) + dt * 1.2);
      c.x += c.dir * (c.full ? 150 : c.wait > 0 ? 0 : 70) * dt; c.wait = Math.max(0, (c.wait || 0) - dt);
      if (c.full) { c.fade = (c.fade || 0) + dt; if (c.x > c.r.x1 || c.x < c.r.x0 || c.fade > 6) { c.x = U.clamp(c.x, c.r.x0, c.r.x1); c.out = true; } } // a full cart rolls off for good
      else if (c.x > c.r.x1 || c.x < c.r.x0) { c.x = U.clamp(c.x, c.r.x0, c.r.x1); c.dir *= -1; if (Math.random() < 0.3 && !(c.mined || []).length) c.out = true; }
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
    pick.swing = Math.max(0, pick.swing - dt * 3.2);
    for (let i = flyGems.length - 1; i >= 0; i--) { const f = flyGems[i]; f.t += dt; if (f.t >= f.dur) { flyGems.splice(i, 1); const c = f.cart; if (c && carts.includes(c)) { (c.mined = c.mined || []).push(f.c); c.wait = 0.4; if (c.mined.length >= 5 && !c.full) { c.full = true; c.dir = (c.x - c.r.x0 < c.r.x1 - c.x) ? -1 : 1; if (quipCool < 1) { E.say(c.x, c.y - 40, U.pick(['cart full! roll out!', 'that is a dwarf pension right there', 'mind your toes, rich cart coming through']), 2.2); quipCool = 6; } } } else loot.push({ x: f.x1, y: f.y1, vy: -80, t: 0, c: f.c, glow: 'rgba(255,230,160,A)', floor: f.y1 + 30 }); } }
    for (let i = loot.length - 1; i >= 0; i--) { const p = loot[i]; p.t += dt; p.vy += 500 * dt; p.y = Math.min(p.floor, p.y + p.vy * dt); if (p.t > 6) loot.splice(i, 1); }
  }

  // ------------------------------------------------------------ big event: the magma demon
  let TR = 130; // the demon's size unit: its horns reach about 1.5x this above the lava
  const lavaLine = () => magmaY() - 6;
  // it climbs out of the lake, nowhere else: a free stretch of lava clear of icons, halls, tunnels and the wyrm
  function trollSpot() {
    const wl = lavaLine(), top = wl - TR * 1.8, half = TR * 1.45;
    const free = (x) => !E.icons.some((ic) => ic.cx + 46 > x - half && ic.cx - 46 < x + half && ic.cy + 70 > top && ic.cy - 40 < wl)
      && !halls.some((h) => x + half > h.x0 - 16 && x - half < h.x1 + 16 && h.floor + 16 > top)
      && !tunnels.concat(galleries).some((q) => q.pts.some(([px, py], i) => { if (!i) return false; const [qx, qy] = q.pts[i - 1]; return Math.max(px, qx) > x - half && Math.min(px, qx) < x + half && Math.max(py, qy) > top; }))
      && !(hoard && Math.abs(hoard.x - x) < half + 200 * hoard.s) && !(lift && Math.abs(lift.x - x) < half && lift.y1 > top) && !(goldFall && Math.abs(goldFall.x - x) < half);
    const xs = []; for (let x = half; x < E.w - half; x += 40) if (free(x)) xs.push(x);
    return xs.length ? [U.pick(xs), wl - TR * 0.7] : null;
  }
  // a gout of molten rock thrown up from the surface
  const splash = (x, n, sp) => { const wl = lavaLine(); for (let i = 0; i < n; i++) rubble.push({ x: x + U.rand(-TR, TR), y: wl - 4, vx: U.rand(-sp, sp), vy: U.rand(-sp * 2.4, -sp * 0.6), rot: 0, vr: U.rand(-5, 5), s: U.rand(3, 8), c: U.pick(['#ffd45a', '#ff8a26', '#e8501c']), seed: (Math.random() * 1e6) | 0, floor: wl + 6, rest: 0 }); };
  function updTroll(dt) {
    flare = Math.max(0, flare - dt * 0.25);
    trollT -= dt;
    if (!E.icons.some((i) => !i.dying)) { troll = null; trollT = Math.max(trollT, 3); return; } // no icons, no hold to raid
    if (!troll && trollT < 0 &&!E.icons.every((i) => i.dying || i.grow > 0.95)) trollT = 3;
    if (troll) TR = troll.TR;
    if (!troll && trollT < 0) { let sp = null; for (const tr of [150, 125, 100, 80]) { TR = tr; sp = trollSpot(); if (sp) break; } trollT = sp ? U.rand(150, 230) : 20; if (sp) { troll = { TR, x: sp[0], y: sp[1], t: 0, state: 'crack', alarm: false }; DwarfDemon.prepare(TR); } }
    const T = troll; if (!T) return; T.t += dt;
    if (E.icons.some((ic) => !ic.dying && Math.abs(ic.cx - T.x) < TR * 1.3 + 46 && ic.cy + 70 > lavaLine() - TR * 1.75)) { splash(T.x, 14, 90); troll = null; T.alarm = false; DwarfDemon.free(); return; } // icons moved here: it dives back under
    if (T.state === 'crack') { if (Math.random() < dt * (3 + T.t * 4)) splash(T.x, 1, 40); // the lake starts to boil
      if (T.t > 2.8) { T.state = 'burst'; T.t = 0; splash(T.x, 46, 130);
        if (quipCool < 0) { E.say(T.x, T.y - TR * 1.3, U.pick(['DEMON! Sound the horn! Grab your axes!', 'Something is swimming. In the LAVA.', 'Who dug too deep? Nobody? Then who invited THAT?']), 3); quipCool = 6; } } }
    else if (T.state === 'burst') { T.alarm = T.t > 0.6; if (T.t > 1.2) { T.state = 'roar'; T.t = 0; } }
    else if (T.state === 'roar') { if (Math.random() < dt * 4 && halls.length) { const h = U.pick(halls); drips.push({ x: U.rand(h.x0 + 20, h.x1 - 20), y: h.ceil + 8, vy: 0, floor: h.floor }); }
      if (T.t > 4.5 && !T.lit) { T.lit = true; flare = 1; if (quipCool < 0) { E.say(T.x, T.y - TR * 1.3, U.pick(['Light every torch! Demons hate a well-lit room!', 'Lanterns UP, lads! Show it some sunshine!', 'All torches! Blind the big ember!']), 3); quipCool = 6; } }
      if (T.t > 6.5) { T.state = 'flinch'; T.t = 0; if (quipCool < 0) { E.say(T.x, T.y - TR * 1.3, U.pick(['Too bright! Who puts this many torches in a MOUNTAIN?', 'My eyes! Fine, keep your gold, shiny little men.', 'I will return. When it is DARKER.']), 3); quipCool = 6; } } }
    else if (T.state === 'flinch') { if (T.t > 2.2) { T.state = 'back'; T.t = 0; splash(T.x, 24, 80); } }
    else if (T.state === 'back') { if (T.t > 2) { T.state = 'seal'; T.t = 0; T.alarm = false; if (quipCool < 0) { E.say(T.x, T.y - TR, U.pick(['And STAY out! Ale for everyone!', 'Somebody brick that up before lunch.', 'Worst. Neighbour. Ever.']), 2.6); quipCool = 6; } } }
    else if (T.state === 'seal') { if (T.t > 2) { troll = null; DwarfDemon.free(); } }
  }
  // the Pit Beast (dwarf-demon.js) comes up out of the lake: the lava domes and boils, its horns break the surface,
  // it heaves itself out, roars, and sinks back under. Everything below the lava line is hidden.
  function drawTroll(g, t) {
    TR = troll.TR || TR;
    const T = troll, wl = lavaLine(), ease = (u) => { u = U.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    // up: 0 = fully under .. 1 = fully out
    const up = T.state === 'crack' ? 0.16 * ease((T.t - 1.2) / 1.6) : T.state === 'burst' ? 0.16 + 0.84 * ease(T.t / 1.1) : T.state === 'back' ? 1 - ease(T.t / 2) : T.state === 'seal' ? 0 : 1;
    const boil = T.state === 'crack' ? Math.min(1, T.t / 2) : T.state === 'seal' ? 1 - Math.min(1, T.t / 2) : 1;
    const roar = T.state === 'roar' ? 0.7 + Math.max(0, Math.sin(T.t * 3)) * 0.3 : T.state === 'burst' ? ease((T.t - 0.4) / 0.6) : 0, wince = T.state === 'flinch' || T.state === 'back';
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, T.x, wl, TR * 1.9, 'rgba(255,120,30,A)', 0.4 * boil); g.restore();
    if (up > 0.001) {
      const shake = T.state === 'flinch' ? Math.sin(t * 34) * TR * 0.025 : 0;
      g.save(); g.beginPath(); g.rect(T.x - TR * 1.8, wl - TR * 2.6, TR * 3.6, TR * 2.6); g.clip();
      DwarfDemon.draw(g, T.x + shake, T.y + (1 - up) * TR * 1.6 + Math.sin(t * 1.8) * TR * 0.025, TR, t, roar, wince);
      g.restore();
    }
    // the surface closing round it: a glowing swell, ripples and bubbles
    g.save(); g.globalAlpha = boil;
    g.fillStyle = '#ff8a26'; U.ellipse(g, T.x, wl + 4, TR * 1.2, TR * 0.11); g.fill(); g.fillStyle = '#ffd45a'; U.ellipse(g, T.x, wl + 2, TR * 0.85, TR * 0.05); g.fill();
    g.strokeStyle = '#ffb040'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; g.globalAlpha = boil * (1 - u); g.beginPath(); g.ellipse(T.x, wl + 6, TR * (0.9 + u * 0.9), TR * (0.08 + u * 0.08), 0, 0, TAU); g.stroke(); }
    g.globalAlpha = boil; g.fillStyle = '#ffd45a'; for (let i = 0; i < 9; i++) { const u = (t * (0.7 + (i % 3) * 0.2) + i * 0.37) % 1; U.circle(g, T.x + Math.sin(i * 7.3) * TR * 1.05, wl + 2 - u * 5, (2 + (i % 3)) * Math.sin(u * Math.PI) + 0.5); g.fill(); }
    g.restore();
  }
  const ROLE = ['lamp', 'pick', 'mug', 'spear', 'staff', 'lamp', 'pick'];
  function drawDwarf(g, d) { DwarfFolk.draw(g, d); }
  const pick = { swing: 0 };
  function drawCart(g, c) {
    g.save(); g.globalAlpha = c.a ?? 1; g.translate(c.x, c.y - 2); g.fillStyle = '#4a4a52'; g.beginPath(); g.moveTo(-15, -18); g.lineTo(15, -18); g.lineTo(12, -4); g.lineTo(-12, -4); g.closePath(); g.fill(); g.fillStyle = '#6a6a72'; g.fillRect(-16, -19, 32, 3); g.fillStyle = '#2a2a30'; U.circle(g, -8, -3, 3.5); g.fill(); U.circle(g, 8, -3, 3.5); g.fill();
    const col = c.load === 'gold' ? '#e8c547' : c.load === 'gems' ? '#c77dff' : '#2a2428'; g.fillStyle = col; for (let i = 0; i < 6; i++) { U.circle(g, -10 + i * 4, -19 - (i % 2) * 3, 3.5); g.fill(); }
    if (c.load !== 'coal' && Math.sin(E.time * 8 + c.x * 0.1) > 0.7) { g.fillStyle = '#fff'; g.fillRect(-4, -26, 2, 2); }
    (c.mined || []).forEach((col, i) => { const gx = -9 + i * 4.5, gy = -24 - (i % 2) * 2.5; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, gx, gy, 9, 'rgba(255,240,200,A)', 0.4); g.restore(); g.fillStyle = col; g.save(); g.translate(gx, gy); g.rotate(Math.PI / 4); g.fillRect(-2.6, -2.6, 5.2, 5.2); g.restore(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(gx - 1.6, gy - 2, 1.2, 1.2); }); // gems you mined
    g.restore();
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, my = magmaY();
    g.drawImage(bg, 0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const f of fires) U.glow(g, f.x, f.y, f.r * (1 + Math.sin(t * 9 + f.ph) * 0.08), 'rgba(255,160,70,A)', 0.35 + 0.12 * Math.sin(t * 13 + f.ph * 3)); g.restore();
    // magma shimmer + heat glow
    g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += 60) { const a = 0.2 + 0.15 * Math.sin(t * 1.5 + x * 0.05); U.glow(g, x + Math.sin(t + x) * 10, my + 6, 50, 'rgba(255,120,30,A)', a); } g.restore();
    g.fillStyle = 'rgba(255,230,140,.6)'; for (let i = 0; i < 8; i++) { const x = ((i * 197 + t * 14) % W), y = my + 3; U.circle(g, x, y, 2 + Math.sin(t * 3 + i) * 1); g.fill(); }
    // hall glow spilling into the rock
    g.save(); g.globalCompositeOperation = 'lighter'; for (const h of halls) U.glow(g, h.mid, (h.ceil + h.floor) / 2, Math.max(h.w, h.floor - h.ceil) * 0.9, 'rgba(255,150,70,A)', 0.05 * h.k); g.restore();
    if (goldFall) { const x = goldFall.x, y0 = surf(x) + 30; g.save(); g.globalCompositeOperation = 'lighter'; for (let y = y0; y < my; y += 70) U.glow(g, x, y, 46, 'rgba(255,170,50,A)', 0.22); U.glow(g, x, my, 90, 'rgba(255,190,80,A)', 0.6); g.restore();
      g.fillStyle = '#e8902a'; g.fillRect(x - 9, y0, 18, my - y0); g.fillStyle = '#ffcf5a'; g.fillRect(x - 5, y0, 10, my - y0); g.save(); g.setLineDash([22, 36]); g.lineDashOffset = -t * 140; g.strokeStyle = 'rgba(255,245,190,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 2, y0); g.lineTo(x - 2, my); g.stroke(); g.lineDashOffset = -t * 110 + 17; g.beginPath(); g.moveTo(x + 4, y0); g.lineTo(x + 4, my); g.stroke(); g.restore();
      g.fillStyle = '#0c0614'; g.beginPath(); g.moveTo(x - 30, 0); g.lineTo(x + 30, 0); g.lineTo(x + 16, y0 - 4); g.lineTo(x - 16, y0 - 4); g.fill();
      g.fillStyle = '#4a3e3a'; g.beginPath(); g.moveTo(x - 26, y0 - 6); g.lineTo(x + 26, y0 - 6); g.lineTo(x + 14, y0 + 8); g.lineTo(x - 14, y0 + 8); g.fill(); g.fillStyle = '#c9a43a'; g.fillRect(x - 26, y0 - 7, 52, 2);
      g.fillStyle = '#ffd36b'; for (let k = 0; k < 5; k++) { const a = t * 4 + k * 1.3; U.ellipse(g, x + Math.sin(a) * 26, my + 2 - Math.abs(Math.cos(a)) * 6, 4, 2); g.fill(); } }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // great gears turning in the pillars
    for (const gr of gears) { const a = t * 0.35 * gr.dir * (34 / gr.R); g.save(); g.translate(gr.x, gr.y); g.rotate(a); g.fillStyle = '#5a4a3a'; g.beginPath(); for (let k = 0; k < gr.n * 2; k++) { const aa = k / (gr.n * 2) * TAU, rr = k % 2 ? gr.R : gr.R + 7; g.lineTo(Math.cos(aa - 0.12) * rr, Math.sin(aa - 0.12) * rr); g.lineTo(Math.cos(aa + 0.12) * rr, Math.sin(aa + 0.12) * rr); } g.closePath(); g.fill(); g.strokeStyle = '#c9a43a'; g.lineWidth = 2; U.circle(g, 0, 0, gr.R - 5); g.stroke(); g.fillStyle = '#2a2228'; U.circle(g, 0, 0, gr.R * 0.4); g.fill(); g.strokeStyle = '#6a5a48'; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * TAU / 4) * (gr.R - 6), Math.sin(k * TAU / 4) * (gr.R - 6)); g.stroke(); } g.fillStyle = '#c9a43a'; U.circle(g, 0, 0, 4); g.fill(); g.restore(); }
    // glowing runes + brazier fires
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of runes) { if (q.chand || q.banner) continue; if (q.strip) { const p = 0.45 + 0.35 * Math.sin(t * 1.3 + q.ph); g.fillStyle = `rgba(90,220,255,${0.55 * p * q.h.k})`; for (let y = q.y0 + 6; y < q.y1 - 6; y += 13) { g.fillRect(q.x - 3, y, 6, 2); g.fillRect(q.x - (y % 2 ? 3 : 0), y + 3, 3, 5); } U.glow(g, q.x, (q.y0 + q.y1) / 2, (q.y1 - q.y0) * 0.6, 'rgba(80,200,255,A)', 0.12 * p * q.h.k); } else U.glow(g, q.x, q.y, q.r * 1.6, 'rgba(255,200,80,A)', (0.3 + 0.15 * Math.sin(t * 2 + q.x)) * q.h.k); }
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
    // smith at the forge
    for (const f of forges) { if (f.noSmith) continue; const sw = Math.sin(t * 6 + f.x); drawDwarf(g, { x: f.ax - 24, y: f.h.floor, dir: 1, ph: 0, beard: '#3a2a1e', tunic: '#8a5a2a', k: 'hammer', act: 'hammer', f: (1 - sw) / 2 }); }
    // miners at dig sites
    for (const s of dig) { const sw = Math.sin(t * 5 + s.ph); drawDwarf(g, { x: s.x, y: s.y, dir: s.side, ph: 0, beard: s.ph > 3.4 ? '#8a4a2a' : '#c8612a', tunic: '#3f6e3a', k: 'pick', act: 'mine', f: (1 - sw) / 2, fem: s.ph > 3.4 }); }
    // lift cage
    if (lift) { const y = U.lerp(lift.y0, lift.y1, lift.p); g.strokeStyle = '#9aa0aa'; g.lineWidth = 1; g.beginPath(); g.moveTo(lift.x, lift.y0 - 30); g.lineTo(lift.x, y - 34); g.stroke(); g.strokeStyle = '#7a5030'; g.lineWidth = 2; g.strokeRect(lift.x - 16, y - 34, 32, 34); g.fillStyle = '#5a3a22'; g.fillRect(lift.x - 17, y - 2, 34, 4); drawDwarf(g, { x: lift.x, y: y - 2, dir: 1, ph: 0, beard: '#d9d2c4', tunic: '#8a2f2f', tool: 1 }); }
    for (const c of carts) drawCart(g, c);
    for (const d of dwarves) if (d.hall || d.route) { d.k = ROLE[d.i % ROLE.length]; const doing = d.busy > 0 && d.goal; d.act = doing ? d.goal.kind : d.climb ? 'climb' : d.moving ? 'walk' : 'idle'; d.prop = doing ? d.goal.prop : false; if (doing) d.k = 'none'; g.save(); g.globalAlpha = d.a ?? 1; drawDwarf(g, d);
      if (doing && (d.act === 'sleep' || d.act === 'dance')) { g.fillStyle = d.act === 'sleep' ? 'rgba(230,230,240,.85)' : '#ffd36a'; g.font = '700 11px "Segoe UI", sans-serif'; g.textAlign = 'left'; for (let k = 0; k < 2; k++) { const u = (t * 0.5 + k * 0.5 + d.i * 0.13) % 1; g.globalAlpha = 1 - u; g.fillText(d.act === 'sleep' ? 'z' : '\u266a', d.x + (d.act === 'sleep' ? -20 * d.dir : 10) + u * 10, d.y - (d.act === 'sleep' ? 22 : 50) - u * 18); } }
      g.restore(); }
    // drips, sparks, rubble, dust, loot
    g.fillStyle = 'rgba(150,200,255,.7)'; for (const d of drips) { U.ellipse(g, d.x, d.y, 1.4, 3); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const s of sparks) { g.fillStyle = `rgba(${s.c},${1 - s.t / 0.8})`; g.fillRect(s.x, s.y, 2, 2); } g.restore();
    for (const p of rubble) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; U.blob(g, 0, 0, p.s, p.seed, 0.3, 7); g.fill(); g.restore(); }
    for (const p of dust) { g.fillStyle = `rgba(150,130,120,${0.35 * (1 - p.t / 1.4)})`; U.circle(g, p.x, p.y, p.r); g.fill(); }
    for (const p of loot) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, p.x, p.y - 4, 18, p.glow, 0.7); g.restore(); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y - 6); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); }
    for (const f of flyGems) { const u = Math.min(1, f.t / f.dur), x = U.lerp(f.x0, f.tx(), u), y = U.lerp(f.y0, f.ty(), u) - Math.sin(u * Math.PI) * f.h; g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, 16, 'rgba(255,240,200,A)', 0.6); g.restore(); g.fillStyle = f.c; g.save(); g.translate(x, y); g.rotate(u * 9); g.fillRect(-3.4, -3.4, 6.8, 6.8); g.restore(); }
    // the demon is drawn after every dwarf, cart and puff: nothing may ever stand in front of it
    if (troll) drawTroll(g, t);
    // lantern cursor reveals hidden gems
    if (m.power > 0.05) {
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, m.x, m.y, 150, 'rgba(255,210,140,A)', 0.28 * m.power); g.restore();
      for (const gm of gems) { const d = U.dist(gm.x, gm.y, m.x, m.y); if (d > 150) continue; const a = (1 - d / 150) * m.power, tw = 0.6 + 0.4 * Math.sin(t * 4 + gm.ph); g.globalAlpha = a; g.fillStyle = gm.c; g.save(); g.translate(gm.x, gm.y); g.rotate(Math.PI / 4); g.fillRect(-gm.s, -gm.s, gm.s * 2, gm.s * 2); g.restore(); g.fillStyle = '#fff'; g.globalAlpha = a * tw; g.fillRect(gm.x - 0.5, gm.y - gm.s * 1.8, 1, gm.s * 3.6); g.fillRect(gm.x - gm.s * 1.8, gm.y - 0.5, gm.s * 3.6, 1); g.globalAlpha = 1; }
      drawPick(g, m, t);
    }
  }
  // the cursor: a dwarven pickaxe held in the lantern's light; the iron tip is the pointer, it swings on a click
  function drawPick(g, m, t) {
    const sw = pick.swing, a = -0.55 + Math.sin(sw * Math.PI) * -0.9 * (sw > 0.5 ? 1 : sw * 2); // wind back, then strike
    g.save(); g.globalAlpha = m.power; g.translate(m.x, m.y); g.rotate(a);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(18, 22, 4, 20, -0.6, 0, TAU); g.fill();
    g.strokeStyle = '#5a3a1e'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(9, 3); g.lineTo(30, 34); g.stroke();                 // haft
    g.strokeStyle = '#8a5e32'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(10, 2); g.lineTo(30, 32); g.stroke();
    g.strokeStyle = '#3a2410'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(24, 25); g.lineTo(27, 29.5); g.stroke(); g.strokeStyle = '#c9a43a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(23.6, 26.6); g.lineTo(26, 30.2); g.stroke(); // grip wrap + brass band
    g.fillStyle = '#5c5c66'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -5, 18, -4); g.lineTo(22, -1); g.quadraticCurveTo(14, 1, 9, 6); g.quadraticCurveTo(5, 3, 0, 0); g.closePath(); g.fill(); // iron head, pick end at (0,0)
    g.fillStyle = '#8a8a96'; g.beginPath(); g.moveTo(1, -0.4); g.quadraticCurveTo(8, -4.4, 17, -3.6); g.lineTo(16.4, -2.2); g.quadraticCurveTo(8, -2.6, 1, -0.4); g.fill(); // lit top edge
    g.fillStyle = '#44444c'; g.beginPath(); g.moveTo(18, -4); g.lineTo(23, -7); g.lineTo(24, -2); g.lineTo(21, 0); g.closePath(); g.fill();                  // hammer back
    g.fillStyle = 'rgba(255,240,200,.85)'; g.beginPath(); g.arc(0.6, 0, 1, 0, TAU); g.fill();
    g.restore();
  }
  const nearCart = (x, y) => carts.filter((c) => !c.full && (c.mined || []).length < 5).sort((p, q) => U.dist(p.x, p.y, x, y) - U.dist(q.x, q.y, x, y))[0];
  function click(x, y) {
    if (U.onIcon(E.icons, x, y, 0)) return; // selecting an icon stays quiet
    pick.swing = 1;
    // only rock can be mined: inside a hall or an icon room the pick just swishes through the air
    const stone = y < magmaY() - 10 && !halls.some((h) => x > h.x0 && x < h.x1 && y > h.ceil && y < h.floor + 6) && !E.icons.some((ic) => Math.abs(x - ic.cx) < 120 && Math.abs(y - ic.cy) < 120);
    if (!stone) return;
    for (let i = 0; i < 9; i++) rubble.push({ x: x + U.rand(-8, 8), y: y + U.rand(-6, 6), vx: U.rand(-90, 90), vy: U.rand(-140, -30), rot: 0, vr: U.rand(-8, 8), s: U.rand(2, 5), c: U.pick(['#6a5a52', '#544850', '#7a6a60']), seed: (Math.random() * 1e6) | 0, floor: Math.min(magmaY(), y + 140), rest: 0 });
    for (let i = 0; i < 14; i++) sparks.push({ x, y, vx: U.rand(-140, 140), vy: U.rand(-160, -20), t: 0, c: '255,220,150' });
    dust.push({ x, y, t: 0, r: U.rand(10, 16) });
    // strike a gem: the nearest hidden one within reach, or (now and then) a lucky one right under the pick
    let gi = -1, bd = 60; gems.forEach((gm, i) => { const d = U.dist(gm.x, gm.y, x, y); if (d < bd) { bd = d; gi = i; } });
    let col = null; if (gi >= 0) { col = gems[gi].c; gems.splice(gi, 1); } else if (Math.random() < 0.45) col = U.pick(['#ff4d6d', '#4dd2ff', '#7cff4f', '#ffd23f', '#c77dff']);
    if (!col) return;
    let c = nearCart(x, y);
    if (!c && rails.length) { const q = rails.slice().sort((p, r) => Math.abs(p.y - y) + Math.abs((p.x0 + p.x1) / 2 - x) * 0.3 - (Math.abs(r.y - y) + Math.abs((r.x0 + r.x1) / 2 - x) * 0.3))[0]; if (!carts.some((k) => k.r === q && !k.full)) { c = { r: q, x: U.clamp(x, q.x0, q.x1), y: q.y, dir: 1, load: 'coal', mined: [], wait: 2 }; carts.push(c); } else c = carts.find((k) => k.r === q && !k.full); }
    const f = { x0: x, y0: y, x1: x, y1: y + 30, c: col, t: 0, dur: 0.75, h: 70, cart: c || null };
    f.tx = () => (f.cart && carts.includes(f.cart) ? f.cart.x : f.x1); f.ty = () => (f.cart && carts.includes(f.cart) ? f.cart.y - 22 : f.y1);
    flyGems.push(f); if (c) c.wait = Math.max(c.wait || 0, 0.9);
    if (quipCool < 0 && Math.random() < 0.4) { E.say(x, y - 30, U.pick(['ooh, shiny', 'into the cart with you', 'the mountain gives, the dwarf takes']), 1.8); quipCool = 6; }
  }
  return { dbg: () => ({ spots, halls, tunnels, dwarves, carts, rails, lift, troll, summon(k) { if (k === 'troll') trollT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

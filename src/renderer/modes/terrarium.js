'use strict';
// TERRARIUM - side view into a big glass tank. A cork-and-foam back wall, a lamp in the lid, glass reflections and a
// layered substrate cutaway (topsoil, sand, clay) with rat tunnels, roots and pebbles. Every icon group sits in its
// own cushion of moss growing on the cork wall (one rounded panel per icon, all hanging down to a fat mossy ledge under
// the bottom row, with dripping moss, creeping fig and glowing mushrooms). Driftwood branches rise from the soil and
// prop up the ledges, so creatures can climb from the ground up to the icons' ledges. Creatures only ever move along
// surfaces that lie below the icon labels (substrate, ledges, branches, plant stems, tunnels, webs and threads).
// Life: shiny beetles, stick insects, a mantis, pill bugs that roll up, a glowing isopod, dart frogs that hop, croak,
// soak in the dish and snap flies with their tongues, a snail crawling up the glass, springtails, rats in the tunnels,
// spiders that spin webs and drop on threads, flies, spore bursts. Cursor = a magnifying glass, click = releases a live cricket
// there: it drops to the nearest surface and hops about while frogs, the mantis and the beetles hunt it.
// Big events: moulting, feeding time, misting, spore season and a curious house cat watching through the back glass.
Modes.terrarium = function (E) {
  const TAU = U.TAU;
  // Orchid Rainforest art (terrarium-art.js): leaf species, wall epiphytes, cork ledges + trunks, floor plants, the waterfall
  // outcrop and the chameleon / gecko / mantis / morphos. The older draw* functions below are the fallback if it is missing.
  // day cycle (seconds, same rhythm as the pond): the lid lamp switches off at night, the room behind the glass is moonlit
  const T_DAY = 210, T_DUSK = 45, T_NIGHT = 140, T_DAWN = 45, T_ALL = T_DAY + T_DUSK + T_NIGHT + T_DAWN; let cyc = 0;
  function phase() { let c = cyc % T_ALL; if (c < T_DAY) return { n: 0, d: 0 }; c -= T_DAY; if (c < T_DUSK) { const u = c / T_DUSK; return { n: U.smooth(u), d: Math.sin(u * Math.PI) }; } c -= T_DUSK; if (c < T_NIGHT) return { n: 1, d: 0 }; const u = (c - T_NIGHT) / T_DAWN; return { n: 1 - U.smooth(u), d: Math.sin(u * Math.PI) }; }
  const MX = window.TerrArt ? Object.assign({ v: 'A' }, window.TerrArt) : null;
  const mapi = () => ({ E, U, v: MX.v, phase, sy, iconBoxHit, inPatch, nearBranch, decors, branches, plants, dish, openings, strap, strapFree, curveFree, putLeaf, leafFits, glows, lines, at });
  let bgN = null, bg = null, bgKey = '', surf = [], decors = [], lines = [], tunnels = [], openings = [], plants = [], dish = null, webs = [], drops = [], branches = [], junctions = [], glows = [];
  let cork = null, bugs = [], rats = [], spiders = [], flies = [], crickets = [], pellets = [], crumbs = [], shells = [], hand = null, mist = null, fog = null, fogG = null, quipCool = 5, tinyT = 4, bigT = 45, version = -1, flyT = 6;
  let frogs = [], snail = null, springs = [], spores = [], sporeT = 0, kittyWant = 0, kitty = null, prints = [], freeze = 0, motes = [], glassDrops = [];
  const FROG = [{ body: '#2f6fe0', light: '#7ab8ff', spot: '#0b1a3a', leg: '#1f4fb0', belly: '#9ac8ff', band: false }, { body: '#f2c418', light: '#fff07a', spot: '#121212', leg: '#1a1a1a', belly: '#fff2a0', band: true }, { body: '#e0402a', light: '#ff8a6a', spot: '#5a0c08', leg: '#2a4ad0', belly: '#ff9a80', band: false }];
  const SHELL = [['#1fae75', '#7dffcf'], ['#2e5fa8', '#8ac8ff'], ['#8e44ad', '#e0a0ff'], ['#c9a43a', '#fff0a0'], ['#c0392b', '#ff9a8a']];
  const sy = (x) => { const i = U.clamp(x / 8, 0, surf.length - 1.001), a = Math.floor(i); return surf.length ? U.lerp(surf[a], surf[a + 1] != null ? surf[a + 1] : surf[a], i - a) : E.h - 60; };
  const iconBoxHit = (x0, y0, x1, y1, pad = 0, skip) => E.icons.some((ic) => ic.grow > 0.05 && (!skip || !skip.includes(ic)) && x1 > ic.cx - 42 - pad && x0 < ic.cx + 42 + pad && y1 > ic.cy - 34 - pad && y0 < ic.cy + 66 + pad);
  // the moss cushion of an icon group = a union of rounded panels; inPatch = a box touches any of them
  const boxCirc = (x0, y0, x1, y1, c, pad) => Math.hypot(U.clamp(c[0], x0, x1) - c[0], U.clamp(c[1], y0, y1) - c[1]) < c[2] + pad;
  const inPatch = (x0, y0, x1, y1, pad = 0, skip) => decors.some((d) => d !== skip && x1 > d.px0 - pad && x0 < d.px1 + pad && y1 > d.py0 - pad && y0 < d.py1 + pad && (d.circles.some((c) => boxCirc(x0, y0, x1, y1, c, pad)) || (x1 > d.x0d - pad && x0 < d.x1d + pad && y1 > d.lip - 8 - pad && y0 < d.lip + 16 + pad)));
  const nearBranch = (x, y, R) => branches.some((b) => b.c.some((q) => Math.hypot(q[0] - x, q[1] - y) < R));
  // arc length on an x-monotone line at screen x (null when x is off the line)
  const sAtX = (l, x) => { const P = l.pts; if (x < P[0][0] || x > P[P.length - 1][0]) return null; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const u = (x - P[i - 1][0]) / ((P[i][0] - P[i - 1][0]) || 1); return l.cum[i - 1] + U.clamp(u, 0, 1) * (l.cum[i] - l.cum[i - 1]); };

  // ------------------------------------------------------------ backdrop (cached per size)
  // The back of the tank is glass: behind it a cosy living room, out of focus (painted small, then scaled up so it is
  // soft): a sunny window with curtains, a bookshelf, a floor lamp, a framed picture, a sofa and a big houseplant.
  // Over it: a faint green tint of the glass, reflections, smudges, condensation along the top and the silicone seams.
  // the same room at night (cross-faded in by the day cycle): moonlit window - deep sky, stars, the moon, hills - and the floor lamp
  // switched on. Painted brighter than it shows: the night pass multiplies the whole frame down (lighter at the window and the lamp).
  function makeNightBg() {
    const W = E.w, H = E.h, r = U.rng(41), k = 1 / 10, room = document.createElement('canvas'); room.width = Math.ceil(W * k); room.height = Math.ceil(H * k);
    const wx = W * 0.62, wy = H * 0.08, ww = W * 0.26, wh = H * 0.55, lx = W * 0.42;
    { const g = room.getContext('2d'); g.scale(k, k);
      const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#8a8098'); wall.addColorStop(0.6, '#7a7088'); wall.addColorStop(1, '#5a5266'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < W; x += 120) g.fillRect(x, 0, 50, H);
      // window: night sky, a far mountain range, near wooded hills, frame + cross, curtains
      const sky = g.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, '#3c5aa8'); sky.addColorStop(1, '#7a90d0'); g.fillStyle = '#a8a4b8'; g.fillRect(wx - 26, wy - 26, ww + 52, wh + 52); g.fillStyle = sky; g.fillRect(wx, wy, ww, wh);
      g.fillStyle = '#2e3c5e'; U.blob(g, wx + ww * 0.3, wy + wh * 0.95, ww * 0.35, 5, 0.1, 48); g.fill(); U.blob(g, wx + ww * 0.8, wy + wh, ww * 0.3, 6, 0.1, 48); g.fill(); // the same two hills as by day
      g.fillStyle = '#a8a4b8'; g.fillRect(wx + ww / 2 - 8, wy, 16, wh); g.fillRect(wx, wy + wh / 2 - 8, ww, 16);
      g.fillStyle = '#8a4450'; g.fillRect(wx - 110, wy - 50, 120, wh + 140); g.fillRect(wx + ww - 10, wy - 50, 120, wh + 140);
      // bookshelf
      const bx = W * 0.06, by = H * 0.12, bw = W * 0.22, bh = H * 0.75; g.fillStyle = '#6a5040'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#3e2e24'; g.fillRect(bx + 14, by + 14, bw - 28, bh - 28);
      for (let s2 = 0; s2 < 5; s2++) { const y0 = by + 14 + s2 * (bh - 28) / 5, sh = (bh - 28) / 5; g.fillStyle = '#6a5040'; g.fillRect(bx, y0 + sh - 10, bw, 12); let x = bx + 18; while (x < bx + bw - 40) { const w = 14 + r() * 22, h = sh * (0.55 + r() * 0.35); g.fillStyle = ['#a05a5a', '#4a6a98', '#b89a50', '#4a7a5a', '#7a5a90', '#b8b0a8', '#a8703a'][(r() * 7) | 0]; g.fillRect(x, y0 + sh - 10 - h, w, h); x += w + 3; if (r() < 0.1) x += 30; } }
      // floor lamp ON: glowing shade, warm pool of light on the wall and floor
      g.strokeStyle = '#3a302a'; g.lineWidth = 14; g.beginPath(); g.moveTo(lx, H * 0.95); g.lineTo(lx, H * 0.3); g.stroke();
      const lg = g.createRadialGradient(lx, H * 0.28, 10, lx, H * 0.28, W * 0.3); lg.addColorStop(0, 'rgba(255,214,130,.85)'); lg.addColorStop(0.35, 'rgba(255,190,110,.35)'); lg.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff0b8'; g.beginPath(); g.moveTo(lx - 90, H * 0.32); g.lineTo(lx + 90, H * 0.32); g.lineTo(lx + 60, H * 0.18); g.lineTo(lx - 60, H * 0.18); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,220,140,.5)'; g.beginPath(); g.moveTo(lx - 90, H * 0.32); g.lineTo(lx + 90, H * 0.32); g.lineTo(lx + 220, H * 0.95); g.lineTo(lx - 220, H * 0.95); g.closePath(); g.fill(); // light cone down to the floor
      // picture, sofa, big houseplant, floor (+ a cool moonlight patch on it)
      g.fillStyle = '#5a4436'; g.fillRect(W * 0.32, H * 0.2, W * 0.08, H * 0.16); g.fillStyle = '#8a9ab8'; g.fillRect(W * 0.32 + 12, H * 0.2 + 12, W * 0.08 - 24, H * 0.16 - 24);
      g.fillStyle = '#5a6a88'; g.beginPath(); g.roundRect(W * 0.3, H * 0.7, W * 0.3, H * 0.3, 60); g.fill(); g.fillStyle = '#6a7a98'; g.beginPath(); g.roundRect(W * 0.32, H * 0.62, W * 0.26, H * 0.18, 50); g.fill(); g.fillStyle = '#c89050'; U.circle(g, W * 0.38, H * 0.7, 40); g.fill();
      g.fillStyle = '#6a4a38'; g.fillRect(W * 0.9, H * 0.8, W * 0.07, H * 0.2); g.fillStyle = '#3a5a44'; for (let i = 0; i < 9; i++) { U.ellipse(g, W * 0.935 + Math.cos(i) * W * 0.04, H * 0.62 + Math.sin(i * 1.7) * H * 0.12, W * 0.03, H * 0.08, i); g.fill(); }
      g.fillStyle = '#5a4a3c'; g.fillRect(0, H * 0.92, W, H * 0.08); g.fillStyle = 'rgba(170,190,255,.18)'; g.beginPath(); g.moveTo(wx, H * 0.92); g.lineTo(wx + ww, H * 0.92); g.lineTo(wx + ww - 60, H); g.lineTo(wx - 140, H); g.closePath(); g.fill();
    }
    bgN = U.cache(W, H, (g) => {
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(room, 0, 0, W, H);
      // stars + moon are drawn sharp (the sky is far away), only in the open sky between the frame bars
      const sr = U.rng(7), mx = wx + ww * 0.76, my = wy + wh * 0.2, mr = Math.max(14, ww * 0.05);
      for (let i = 0; i < ww * wh / 2600; i++) { const x = wx + 6 + sr() * (ww - 12), y = wy + 6 + sr() * wh * 0.5, R = 0.7 + sr() * 1.3; if (Math.abs(x - (wx + ww / 2)) < 12 || Math.abs(y - (wy + wh / 2)) < 12 || Math.hypot(x - mx, y - my) < mr * 2.2) continue; g.fillStyle = `rgba(255,255,240,${0.55 + sr() * 0.45})`; U.circle(g, x, y, R); g.fill(); }
      const mg = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4); mg.addColorStop(0, 'rgba(230,236,255,.5)'); mg.addColorStop(1, 'rgba(230,236,255,0)'); g.fillStyle = mg; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
      g.fillStyle = '#fbf6e4'; U.circle(g, mx, my, mr); g.fill(); g.fillStyle = 'rgba(190,190,200,.45)'; U.circle(g, mx - mr * 0.3, my - mr * 0.2, mr * 0.22); g.fill(); U.circle(g, mx + mr * 0.25, my + mr * 0.3, mr * 0.16); g.fill();
      // glass: faint tint, soft reflections, droplets + seams like the day version (dimmer)
      g.fillStyle = 'rgba(40,60,70,.18)'; g.fillRect(0, 0, W, H);
      for (const [x0, w, a] of [[W * 0.12, W * 0.08, 0.04], [W * 0.55, W * 0.12, 0.035]]) { g.fillStyle = `rgba(200,215,255,${a})`; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + w, 0); g.lineTo(x0 + w - H * 0.35, H); g.lineTo(x0 - H * 0.35, H); g.closePath(); g.fill(); }
      for (let i = 0; i < W * 0.4; i++) { const x = r() * W, y = Math.pow(r(), 2.2) * H * 0.28, R = 0.8 + r() * 2.4; g.fillStyle = 'rgba(200,215,240,.25)'; U.circle(g, x, y, R); g.fill(); }
      g.fillStyle = 'rgba(14,18,26,.6)'; g.fillRect(0, 0, W, 10); for (const x of [6, W - 14]) { g.fillStyle = 'rgba(20,24,30,.45)'; g.fillRect(x, 0, 8, H); }
    });
    room.width = room.height = 0;
  }
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(41);
    const k = 1 / 10, room = document.createElement('canvas'); room.width = Math.ceil(W * k); room.height = Math.ceil(H * k);
    { const g = room.getContext('2d'); g.scale(k, k);
      const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#c9b79a'); wall.addColorStop(0.6, '#b8a280'); wall.addColorStop(1, '#8a7458'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < W; x += 120) g.fillRect(x, 0, 50, H); // wallpaper stripes
      // window with daylight, frame and curtains
      const wx = W * 0.62, wy = H * 0.08, ww = W * 0.26, wh = H * 0.55;
      const sky = g.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, '#9fd2f5'); sky.addColorStop(1, '#e6f3fb'); g.fillStyle = '#f2ece0'; g.fillRect(wx - 26, wy - 26, ww + 52, wh + 52); g.fillStyle = sky; g.fillRect(wx, wy, ww, wh);
      g.fillStyle = '#7fb56a'; U.blob(g, wx + ww * 0.3, wy + wh * 0.95, ww * 0.35, 5, 0.1, 48); g.fill(); U.blob(g, wx + ww * 0.8, wy + wh, ww * 0.3, 6, 0.1, 48); g.fill(); // trees outside
      g.fillStyle = '#f2ece0'; g.fillRect(wx + ww / 2 - 8, wy, 16, wh); g.fillRect(wx, wy + wh / 2 - 8, ww, 16);
      g.fillStyle = '#c0504a'; g.fillRect(wx - 110, wy - 50, 120, wh + 140); g.fillRect(wx + ww - 10, wy - 50, 120, wh + 140); // curtains
      const sun = g.createRadialGradient(wx + ww / 2, wy + wh / 2, 10, wx + ww / 2, wy + wh / 2, W * 0.5); sun.addColorStop(0, 'rgba(255,250,220,.55)'); sun.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
      // bookshelf with coloured spines
      const bx = W * 0.06, by = H * 0.12, bw = W * 0.22, bh = H * 0.75; g.fillStyle = '#6a4a30'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#3e2a1a'; g.fillRect(bx + 14, by + 14, bw - 28, bh - 28);
      for (let s2 = 0; s2 < 5; s2++) { const y0 = by + 14 + s2 * (bh - 28) / 5, sh = (bh - 28) / 5; g.fillStyle = '#6a4a30'; g.fillRect(bx, y0 + sh - 10, bw, 12); let x = bx + 18; while (x < bx + bw - 40) { const w = 14 + r() * 22, h = sh * (0.55 + r() * 0.35); g.fillStyle = ['#c0504a', '#3a6ea5', '#e0b040', '#4a8a5a', '#8a5aa0', '#e8e0d0', '#d07a3a'][(r() * 7) | 0]; g.fillRect(x, y0 + sh - 10 - h, w, h); x += w + 3; if (r() < 0.1) x += 30; } }
      // floor lamp with a warm glow, framed picture, sofa, big houseplant
      const lx = W * 0.42; g.strokeStyle = '#2a2420'; g.lineWidth = 14; g.beginPath(); g.moveTo(lx, H * 0.95); g.lineTo(lx, H * 0.3); g.stroke(); g.fillStyle = '#f0dca8'; g.beginPath(); g.moveTo(lx - 90, H * 0.32); g.lineTo(lx + 90, H * 0.32); g.lineTo(lx + 60, H * 0.18); g.lineTo(lx - 60, H * 0.18); g.closePath(); g.fill();
      const lg = g.createRadialGradient(lx, H * 0.3, 10, lx, H * 0.3, W * 0.25); lg.addColorStop(0, 'rgba(255,220,150,.6)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      g.fillStyle = '#4a3424'; g.fillRect(W * 0.32, H * 0.2, W * 0.08, H * 0.16); g.fillStyle = '#7aa0c0'; g.fillRect(W * 0.32 + 12, H * 0.2 + 12, W * 0.08 - 24, H * 0.16 - 24); g.fillStyle = '#e0c070'; U.circle(g, W * 0.35, H * 0.25, 20); g.fill();
      g.fillStyle = '#4a6a8a'; g.beginPath(); g.roundRect(W * 0.3, H * 0.7, W * 0.3, H * 0.3, 60); g.fill(); g.fillStyle = '#5a7a9a'; g.beginPath(); g.roundRect(W * 0.32, H * 0.62, W * 0.26, H * 0.18, 50); g.fill(); g.fillStyle = '#e0a040'; U.circle(g, W * 0.38, H * 0.7, 40); g.fill();
      g.fillStyle = '#8a5a3a'; g.fillRect(W * 0.9, H * 0.8, W * 0.07, H * 0.2); g.fillStyle = '#3f7a3a'; for (let i = 0; i < 9; i++) { U.ellipse(g, W * 0.935 + Math.cos(i) * W * 0.04, H * 0.62 + Math.sin(i * 1.7) * H * 0.12, W * 0.03, H * 0.08, i); g.fill(); }
      g.fillStyle = '#7a6046'; g.fillRect(0, H * 0.92, W, H * 0.08); // floor
    }
    bg = U.cache(W, H, (g) => {
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(room, 0, 0, W, H); // soft, out-of-focus room
      // the glass: a faint green tint, the room seen through it a bit muted
      g.fillStyle = 'rgba(70,110,90,.32)'; g.fillRect(0, 0, W, H);
      const vig = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.8); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,20,14,.4)'); g.fillStyle = vig; g.fillRect(0, 0, W, H);
      // reflections: two broad soft diagonal sheens and a few thin bright streaks
      for (const [x0, w, a] of [[W * 0.12, W * 0.08, 0.07], [W * 0.55, W * 0.12, 0.06], [W * 0.78, W * 0.03, 0.1]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + w, 0); g.lineTo(x0 + w - H * 0.35, H); g.lineTo(x0 - H * 0.35, H); g.closePath(); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (const x0 of [W * 0.2, W * 0.21, W * 0.63]) { g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 - H * 0.35, H); g.stroke(); }
      // smudges and a fingerprint or two
      for (let i = 0; i < 7; i++) { const x = r() * W, y = H * (0.2 + r() * 0.5), R = 30 + r() * 60; const sm = g.createRadialGradient(x, y, 2, x, y, R); sm.addColorStop(0, 'rgba(255,255,255,.07)'); sm.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sm; U.ellipse(g, x, y, R, R * 0.7, r() * 3); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { const x = W * (0.3 + i * 0.35), y = H * 0.4; for (let q = 1; q < 7; q++) { g.beginPath(); g.ellipse(x, y, q * 2.2, q * 3, 0.3, 0, TAU); g.stroke(); } }
      // condensation: a band of fine droplets along the top, a few running down
      for (let i = 0; i < W * 0.6; i++) { const x = r() * W, y = Math.pow(r(), 2.2) * H * 0.28, R = 0.8 + r() * (y < H * 0.08 ? 3.2 : 2); g.fillStyle = 'rgba(220,240,235,.35)'; U.circle(g, x, y, R); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; U.circle(g, x - R * 0.35, y - R * 0.35, R * 0.35); g.fill(); }
      g.strokeStyle = 'rgba(220,240,235,.25)'; for (let i = 0; i < 14; i++) { const x = r() * W, L = H * (0.05 + r() * 0.2); g.lineWidth = 1.5 + r() * 1.5; g.beginPath(); g.moveTo(x, H * 0.04); g.quadraticCurveTo(x + (r() - 0.5) * 8, L * 0.5, x + (r() - 0.5) * 6, L); g.stroke(); g.fillStyle = 'rgba(240,250,248,.5)'; U.circle(g, x, L, 2.5); g.fill(); }
      // lamp in the lid (the tank's own light) and the silicone seams at the back corners + top frame
      const lamp = g.createRadialGradient(W * 0.5, -H * 0.05, 10, W * 0.5, -H * 0.05, Math.max(W, H) * 0.7); lamp.addColorStop(0, 'rgba(255,240,200,.22)'); lamp.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(20,30,26,.55)'; g.fillRect(0, 0, W, 10); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, 10, W, 2);
      for (const x of [6, W - 14]) { g.fillStyle = 'rgba(30,40,36,.4)'; g.fillRect(x, 0, 8, H); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 1, 0, 2, H); }
    });
    room.width = room.height = 0;
    if (bgN) bgN.width = bgN.height = 0; bgN = null; // the night room is painted on first need
  }
  // ------------------------------------------------------------ layout: decor per group, substrate, tunnels, plants
  const box = (ic) => [ic.cx - 42, ic.cy - 34, ic.cx + 42, ic.cy + 66];
  function groupsOf(live) {
    let gs = U.clusters(live, 130).map((c) => c.icons);
    const rectOf = (gp) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const ic of gp) { const b = box(ic); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); } return { x0, y0, x1, y1 }; };
    for (let pass = 0; pass < 60; pass++) { // a group whose decor would touch someone else's icon merges with that group
      let merged = false;
      outer: for (let i = 0; i < gs.length; i++) { const b = rectOf(gs[i]), d = [b.x0 - 22, b.y1, b.x1 + 22, b.y1 + 86];
        for (let j = 0; j < gs.length; j++) { if (i === j) continue; if (gs[j].some((ic) => { const q = box(ic); return d[2] > q[0] - 6 && d[0] < q[2] + 6 && d[3] > q[1] - 6 && d[1] < q[3] + 6; })) { gs[i] = gs[i].concat(gs[j]); gs.splice(j, 1); merged = true; break outer; } } }
      if (!merged) break;
    }
    return gs.map((gp) => ({ icons: gp, ...rectOf(gp), n: gp.length, seed: gp.slice().sort((a, b) => (a.id < b.id ? -1 : 1))[0].seed }));
  }
  function layout(icons) {
    const W = E.w, H = E.h, live = icons.filter((i) => i.grow > 0.05);
    // substrate surface: gentle hills, pushed down below any low icon
    const base = H - Math.max(90, Math.min(210, H * 0.2));
    surf = []; for (let x = 0; x <= W + 8; x += 8) surf.push(base + Math.sin(x * 0.004 + 1) * 14 + Math.sin(x * 0.013 + 2) * 6);
    for (const ic of live) { const lim = ic.cy + 66 + 34; for (let i = 0; i < surf.length; i++) { const x = i * 8, d = Math.abs(x - ic.cx); if (d < 90) surf[i] = Math.max(surf[i], U.lerp(lim, surf[i], U.smooth(Math.max(0, d - 40) / 50))); } }
    for (let i = 0; i < surf.length; i++) surf[i] = Math.min(surf[i], H - 8);
    for (let k = 0; k < 3; k++) for (let i = 1; i < surf.length - 1; i++) surf[i] = Math.max(surf[i], (surf[i - 1] + surf[i] + surf[i + 1]) / 3);
    // a gnarled cork-bark & moss shelf under each icon group (keeps the glass & foliage open behind icons)
    decors = groupsOf(live).map((gp) => {
      const lip = gp.y1 + 24, x0d = Math.max(6, gp.x0 - 20), x1d = Math.min(W - 6, gp.x1 + 20);
      const d = { ...gp, kind: 'bark', lip, top: lip - 8, bottom: lip + 22, x0d, x1d, circles: [], px0: x0d, py0: lip - 12, px1: x1d, py1: lip + 28 };
      d.ground = d.bottom >= sy((x0d + x1d) / 2) - 12;
      return d;
    });
    // walk lines: ledge tops + the substrate surface
    lines = [];
    const mk = (pts, kind, extra) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const l = { pts, cum, len: cum[cum.length - 1], kind, ...extra }; lines.push(l); return l; };
    const walkable = (x) => !iconBoxHit(x - 18, sy(x) - 26, x + 18, sy(x), 0);
    let seg = []; const flush = () => { if (seg.length >= 8) mk(seg, 'surface'); seg = []; };
    for (let x = 6; x <= W - 6; x += 8) { if (walkable(x)) seg.push([x, sy(x)]); else flush(); } flush();
    for (const d of decors) {
      const a = d.x0d + 10, b = d.x1d - 10, pts = [];
      for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([U.lerp(a, b, u), d.lip + Math.pow(Math.abs(u - 0.5) * 2, 2.4) * 8]); }
      d.line = mk(pts, 'decor', { decor: d });
    }
    // driftwood: branches rooted in the soil that prop up raised ledges (and free-standing climbing pieces).
    // The walk line runs along the branch's upper side, ordered left to right; junctions join it to the soil and ledge.
    branches = []; junctions = []; const br = U.rng(23), maxB = Math.max(3, Math.round(W / 560));
    const surfAt = (x) => lines.find((l) => l.kind === 'surface' && sAtX(l, x) != null);
    const curve = (xb, yb, cx, cy, xa, ya) => { const c = []; for (let i = 0; i <= 18; i++) { const u = i / 18, iu = 1 - u; c.push([iu * iu * xb + 2 * iu * u * cx + u * u * xa, iu * iu * yb + 2 * iu * u * cy + u * u * ya]); } return c; };
    const branchFree = (c, own, freeTop) => c.every(([x, y], i) => (i >= c.length - 3 && !freeTop) || (x > 14 && x < W - 14 && !iconBoxHit(x - 20, y - 46, x + 20, y + 16, 6) && !inPatch(x - 16, y - 16, x + 16, y + 22, 4, own) && !nearBranch(x, y, 56)));
    const addBranch = (c, d) => {
      const n = c.length, th = (i) => U.lerp(34, 16, i / (n - 1));
      const pts = c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; if (dx < 0) { dx = -dx; dy = -dy; } const L = Math.hypot(dx, dy) || 1; return [x + dy / L * th(i) / 2, y - dx / L * th(i) / 2]; });
      const flip = pts[n - 1][0] < pts[0][0]; if (flip) pts.reverse();
      const l = mk(pts, 'branch'), footS = flip ? l.len : 0, topS = flip ? 0 : l.len;
      branches.push({ c, line: l, d, foot: c[0], top: c[n - 1], seed: (br() * 1e6) | 0 });
      const sl = surfAt(c[0][0]); if (sl) junctions.push({ a: sl, sa: sAtX(sl, c[0][0]), b: l, sb: footS });
      if (d) { const s = sAtX(d.line, c[n - 1][0]); if (s != null) junctions.push({ a: d.line, sa: s, b: l, sb: topS }); }
    };
    for (const d of decors.filter((q) => !q.ground).sort((a, b) => b.n - a.n)) { if (branches.length >= maxB) break;
      for (let k = 0; k < 50; k++) { const xa = U.lerp(d.x0d + 30, d.x1d - 30, br()), ya = d.lip + 4, lean = (br() < 0.5 ? -1 : 1) * (40 + br() * 210), xb = U.clamp(xa + lean, 30, W - 30), yb = sy(xb) + 6;
        if (yb - ya < 70 || Math.abs(xb - xa) < 30 || !walkable(xb) || !surfAt(xb)) continue;
        const c = curve(xb, yb, U.lerp(xb, xa, 0.25 + br() * 0.3), U.lerp(yb, ya, 0.45 + br() * 0.3), xa, ya);
        if (branchFree(c, d, false)) { addBranch(c, d); break; } } }
    for (let k = 0; k < 100 && branches.length < Math.min(maxB, 3); k++) { const xb = 60 + br() * (W - 120), yb = sy(xb) + 6, lean = (br() < 0.5 ? -1 : 1) * (60 + br() * 140), xa = xb + lean, ya = yb - 160 - br() * 200;
      if (xa < 30 || xa > W - 30 || ya < 60 || !walkable(xb) || !surfAt(xb)) continue;
      const c = curve(xb, yb, U.lerp(xb, xa, 0.35), U.lerp(yb, ya, 0.6), xa, ya); if (branchFree(c, null, true)) addBranch(c, null); }
    // tunnels in the dirt (rats): a long gallery with shafts up to openings on the surface
    tunnels = []; openings = [];
    const depthOK = (x) => H - sy(x) >= 64;
    let run = null; const runs = [];
    for (let x = 20; x <= W - 20; x += 8) { if (depthOK(x)) { if (!run) run = [x, x]; run[1] = x; } else if (run) { runs.push(run); run = null; } } if (run) runs.push(run);
    for (const [a, b] of runs) { if (b - a < 260) continue;
      const tr = U.rng(a | 0), ty = (x) => sy(x) + (H - sy(x)) * 0.55 + Math.sin(x * 0.01 + a) * 6, pts = [];
      let oa = a + 40 + tr() * 40, ob = b - 40 - tr() * 40; const okO = (x) => walkable(x) && !branches.some((b) => Math.abs(b.foot[0] - x) < 40); while (oa < ob && !okO(oa)) oa += 8; while (ob > oa && !okO(ob)) ob -= 8; if (ob - oa < 160) continue;
      pts.push([oa, sy(oa) + 1]); pts.push([oa + 18, ty(oa + 18)]); for (let x = oa + 40; x < ob - 40; x += 24) pts.push([x, ty(x)]); pts.push([ob - 18, ty(ob - 18)]); pts.push([ob, sy(ob) + 1]);
      const t = mk(pts, 'tunnel'); t.chamber = { x: (oa + ob) / 2, y: ty((oa + ob) / 2) }; tunnels.push(t); openings.push({ x: oa, y: sy(oa) }, { x: ob, y: sy(ob) }); }
    // water dish on a flat free stretch of the surface
    dish = null;
    for (let x = W * 0.55; x < W - 90; x += 12) { const y = sy(x); if (Math.abs(sy(x - 50) - y) > 8 || Math.abs(sy(x + 50) - y) > 8) continue; if (iconBoxHit(x - 62, y - 50, x + 62, y + 6, 6) || decors.some((d) => d.x1d > x - 70 && d.x0d < x + 70 && d.bottom > y - 40) || openings.some((o) => Math.abs(o.x - x) < 80) || nearBranch(x, y - 20, 75)) continue; dish = { x, y, w: 110 }; break; }
    if (!dish) for (let x = W * 0.45; x > 90; x -= 12) { const y = sy(x); if (iconBoxHit(x - 62, y - 50, x + 62, y + 6, 6) || decors.some((d) => d.x1d > x - 70 && d.x0d < x + 70 && d.bottom > y - 40) || openings.some((o) => Math.abs(o.x - x) < 80) || nearBranch(x, y - 20, 75)) continue; dish = { x, y, w: 110 }; break; }
    // tall plants rooted in the substrate, in gaps clear of icons and decor (stems are walk lines too)
    plants = []; const pr = U.rng(77), KINDS = ['monstera', 'grass', 'brom', 'fern', 'nest', 'calathea'], HW = { monstera: 0.72, grass: 0.5, brom: 0.6, fern: 0.85, nest: 0.55, calathea: 0.55 };
    for (let k = 0; k < 500 && plants.length < Math.max(7, Math.round(W / 180)); k++) {
      const x = 40 + pr() * (W - 80), y = sy(x), kind = KINDS[(plants.length + (pr() < 0.3 ? 1 : 0)) % KINDS.length]; let placed = null;
      for (const f of [1, 0.8, 0.64, 0.5]) { const h = (190 + pr() * 150) * f, w = h * HW[kind];
        if (iconBoxHit(x - w, y - h - 20, x + w, y, 8) || !walkable(x) || decors.some((d) => d.x1d > x - w - 6 && d.x0d < x + w + 6 && d.bottom > y - h - 10 && d.top - 50 < y) || (dish && Math.abs(dish.x - x) < w + 70) || openings.some((o) => Math.abs(o.x - x) < 40) || plants.some((p) => Math.abs(p.x - x) < (p.w + w) * 0.55) || branches.some((b) => b.c.some(([bx, by]) => Math.abs(bx - x) < w * 0.45 + 14 && by > y - h * 0.9))) continue;
        placed = { h, w }; break; }
      if (!placed) continue; const { h, w } = placed, sh = h * (kind === 'brom' || kind === 'grass' ? 0.95 : 0.8);
      const stem = mk([[x, y], [x + (pr() - 0.5) * 6, y - sh * 0.5], [x + (pr() - 0.5) * 10, y - sh]], 'stem');
      plants.push({ x, y, h, w, kind, stem, seed: (pr() * 1e6) | 0 });
    }
    // spider webs: triangles between anchors that enclose no icon, decor or plant
    webs = []; const anchors = [];
    for (const d of decors) if (!d.ground) { anchors.push([d.x0d + 4, d.lip + 18], [d.x1d - 4, d.lip + 18]); }
    for (const b of branches) { const q = b.c[Math.floor(b.c.length * 0.55)]; anchors.push([q[0], q[1] + 5]); }
    for (const p of plants) anchors.push([p.stem.pts[2][0], p.stem.pts[2][1] + 6]);
    anchors.push([14, 14], [W - 14, 14]);
    const clearTri = (A, B, C) => { const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2; if (area < 2500 || area > 26000) return false; for (let i = 1; i < 10; i++) for (let j = 1; j < 10 - i; j++) { const u = i / 10, v = j / 10, x = A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v, y = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v; if (iconBoxHit(x - 4, y - 4, x + 4, y + 4, 8) || inPatch(x - 2, y - 2, x + 2, y + 2, 2) || nearBranch(x, y, 9) || y > sy(x) - 6) return false; } return true; };
    const wr = U.rng(5);
    for (let k = 0; k < 400 && webs.length < 2 && anchors.length >= 2; k++) {
      const A = anchors[(wr() * anchors.length) | 0], B = anchors[(wr() * anchors.length) | 0]; if (A === B || Math.hypot(A[0] - B[0], A[1] - B[1]) < 90 || Math.hypot(A[0] - B[0], A[1] - B[1]) > 260) continue;
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, nx = -(B[1] - A[1]), ny = B[0] - A[0], nl = Math.hypot(nx, ny), C = [mx + nx / nl * 70 * (wr() < 0.5 ? 1 : -1), my + ny / nl * 70 * (wr() < 0.5 ? 1 : -1)];
      if (C[0] < 10 || C[0] > W - 10 || C[1] < 10) continue;
      if (!clearTri(A, B, C) || webs.some((w) => Math.hypot(w.cx - mx, w.cy - my) < 160)) continue;
      webs.push({ pts: [A, B, C], cx: (A[0] + B[0] + C[0]) / 3, cy: (A[1] + B[1] + C[1]) / 3, prog: 0, stuck: [] });
    }
    // columns a spider can drop down from the lid without passing an icon or decor
    drops = []; for (let k = 0; k < 40 && drops.length < 4; k++) { const x = 30 + wr() * (W - 60), L = 90 + wr() * 160; if (iconBoxHit(x - 10, 0, x + 10, L + 14, 10) || inPatch(x - 10, 0, x + 10, L + 14, 12) || branches.some((b) => b.c.some(([bx, by]) => Math.abs(bx - x) < 16 && by < L + 20)) || plants.some((p) => Math.abs(p.x - x) < p.w + 10 && p.y - p.h < L + 20) || drops.some((q) => Math.abs(q.x - x) < 150)) continue; drops.push({ x, L }); }
  }

  // ------------------------------------------------------------ static art (rebuilt with the layout)
  function build(g, icons) {
    const W = E.w, H = E.h; layout(icons); const r = U.rng(9);
    glows = [];
    if (MX) { MX.jungle(mapi(), g, r); MX.wall(mapi(), g, r); } else drawJungle(g, r);
    if (!MX) {
    // hanging vines from the lid, only down columns that stay clear of icons and decor
    for (let x = 24; x < W - 20; x += 54 + r() * 88) { let L = 75 + r() * 250; for (let y = 0; y < L; y += 10) if (iconBoxHit(x - 16, y, x + 16, y + 10, 6) || inPatch(x - 16, y, x + 16, y + 10, 12)) { L = y - 10; break; } if (L < 48) continue;
      g.strokeStyle = '#3f6a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= L; y += 8) g.lineTo(x + Math.sin(y * 0.05 + x) * 5, y); g.stroke();
      for (let y = 14; y < L; y += 14) { const lx = x + Math.sin(y * 0.05 + x) * 5, sd = Math.round(y / 14) % 2 ? 1 : -1; if (iconBoxHit(lx - 26, y - 10, lx + 26, y + 30, 6)) continue; putLeaf(g, 'heart', Math.round(y / 14) % 3 ? 'mid' : 'front', lx, y, sd * 2.3, 0.17 + ((y * 7) % 5) * 0.015); }
      // hanging tropical pitcher plant (Nepenthes) or colorful orchid cluster near the tip of a vine
      if (L > 100 && r() < 0.55) {
        const bx = x + Math.sin(L * 0.05 + x) * 5, by = L;
        if (!iconBoxHit(bx - 18, by - 12, bx + 18, by + 44, 6) && by + 42 < sy(bx) - 10) {
          if (r() < 0.55) { // Nepenthes hanging pitcher
            g.strokeStyle = '#4e7c34'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(bx, by - 4); g.quadraticCurveTo(bx + 10, by + 8, bx + 4, by + 26); g.stroke();
            const pg = g.createLinearGradient(bx - 10, by + 6, bx + 12, by + 34);
            pg.addColorStop(0, '#9bd050'); pg.addColorStop(0.55, '#c8603a'); pg.addColorStop(1, '#8c2824');
            g.fillStyle = pg; g.beginPath(); g.moveTo(bx - 6, by + 10); g.bezierCurveTo(bx - 13, by + 20, bx - 10, by + 35, bx + 2, by + 35); g.bezierCurveTo(bx + 13, by + 35, bx + 13, by + 18, bx + 8, by + 10); g.closePath(); g.fill();
            g.fillStyle = 'rgba(120,20,20,.45)'; for (let q = 0; q < 6; q++) { U.circle(g, bx - 4 + r() * 10, by + 15 + r() * 14, 1.3 + r() * 1.2); g.fill(); }
            g.fillStyle = '#e04838'; U.ellipse(g, bx + 1, by + 10, 8.5, 3.2, -0.08); g.fill(); // peristome lip
            g.fillStyle = '#3a0c10'; U.ellipse(g, bx + 1, by + 10.5, 5.5, 1.8, -0.08); g.fill();
            g.fillStyle = '#9bd050'; U.ellipse(g, bx + 4, by + 4, 6.5, 2.8, -0.35); g.fill(); // pitcher lid
          } else { // bright tropical orchid spray (3 blossoms)
            const col = r() < 0.5 ? '#ff7ac8' : r() < 0.5 ? '#ffd447' : '#f5ecff';
            for (let k = 0; k < 3; k++) {
              const fx = bx + (k - 1) * 9, fy = by - 6 + k * 9;
              g.fillStyle = col; for (let q = 0; q < 5; q++) { U.ellipse(g, fx + Math.cos(q * 1.26) * 5.2, fy + Math.sin(q * 1.26) * 5.2, 4, 2.3, q * 1.26); g.fill(); }
              g.fillStyle = '#ff3b7a'; U.circle(g, fx, fy, 2.1); g.fill();
            }
          }
        }
      } }
    // vibrant tropical epiphytes (air plants, blooming orchids, red anthuriums) on the wall, away from icons
    for (let k = 0; k < W / 64; k++) { const x = 30 + r() * (W - 60), y = 40 + r() * (sy(x) - 130); if (iconBoxHit(x - 24, y - 28, x + 24, y + 12, 10) || inPatch(x - 24, y - 28, x + 24, y + 12, 14) || nearBranch(x, y, 32)) continue;
      const pick = r();
      if (pick < 0.35) { for (let q = 0; q < 9; q++) { const a = -Math.PI / 2 + (q - 4) * 0.32, L = 14 + r() * 12; g.strokeStyle = q % 2 ? '#9ac8a0' : '#b8e0b0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.4, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } g.fillStyle = '#ff5aa8'; U.ellipse(g, x, y - 16, 3.2, 7.5); g.fill(); }
      else if (pick < 0.7) { g.fillStyle = '#3f8a3e'; U.ellipse(g, x - 7, y, 10, 4.5, 0.4); g.fill(); U.ellipse(g, x + 7, y, 10, 4.5, -0.4); g.fill(); g.strokeStyle = '#4a7a30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 16, x + 15, y - 22); g.stroke(); const col = r() < 0.5 ? '#ff8ad0' : '#fff0b8'; for (const [fx, fy] of [[x + 7, y - 15], [x + 15, y - 22]]) { g.fillStyle = col; for (let q = 0; q < 5; q++) { U.ellipse(g, fx + Math.cos(q * 1.26) * 4.5, fy + Math.sin(q * 1.26) * 4.5, 3.3, 2, q * 1.26); g.fill(); } g.fillStyle = '#d83878'; U.circle(g, fx, fy, 1.9); g.fill(); } }
      else { // red/coral anthurium flower with golden spadix
        g.fillStyle = '#2f7a34'; U.ellipse(g, x - 8, y + 4, 11, 5, 0.35); g.fill(); U.ellipse(g, x + 8, y + 4, 11, 5, -0.35); g.fill();
        g.fillStyle = '#e83b4a'; g.beginPath(); g.moveTo(x, y + 2); g.bezierCurveTo(x - 14, y - 4, x - 12, y - 20, x, y - 22); g.bezierCurveTo(x + 12, y - 20, x + 14, y - 4, x, y + 2); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,220,220,.3)'; U.ellipse(g, x - 4, y - 12, 3, 5, -0.3); g.fill();
        g.strokeStyle = '#ffe066'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 2, y - 17); g.stroke();
      } }
    }
    // substrate cutaway: layers, pebbles, roots, tunnels
    const layer = (off, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H + 2); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, sy(x) + off(x)); g.lineTo(W + 8, H + 2); g.closePath(); g.fill(); };
    layer(() => 0, '#3e2616'); layer((x) => (H - sy(x)) * 0.12, '#5a3a22'); layer((x) => (H - sy(x)) * 0.42 + Math.sin(x * 0.02) * 4, '#a8844a'); layer((x) => (H - sy(x)) * 0.5 + Math.sin(x * 0.02) * 4, '#c8a462'); layer((x) => (H - sy(x)) * 0.74 + Math.sin(x * 0.015 + 1) * 4, '#7a6a62'); layer((x) => (H - sy(x)) * 0.86 + Math.sin(x * 0.03) * 3, '#5a5056');
    g.save(); g.beginPath(); g.moveTo(0, H + 2); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, sy(x)); g.lineTo(W + 8, H + 2); g.closePath(); g.clip();
    for (let i = 0; i < W / 5; i++) { const x = r() * W, y = sy(x) + 6 + r() * (H - sy(x)); g.fillStyle = ['#9a8a7a', '#7a6a5a', '#b0a090', '#5a4a3a'][(r() * 4) | 0]; U.ellipse(g, x, y, 2 + r() * 4, 1.5 + r() * 2.5, r() * 3); g.fill(); }
    for (let i = 0; i < W / 90; i++) { const x = r() * W; g.strokeStyle = 'rgba(200,170,120,.5)'; g.lineWidth = 1.2; g.beginPath(); let xx = x, yy = sy(x); g.moveTo(xx, yy); for (let k = 0; k < 6; k++) { xx += (r() - 0.5) * 12; yy += 6 + r() * 8; g.lineTo(xx, yy); } g.stroke(); }
    for (const t of tunnels) { g.strokeStyle = 'rgba(255,220,170,.18)'; g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round'; U.poly(g, t.pts, false); g.stroke(); g.strokeStyle = '#1e140c'; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round'; U.poly(g, t.pts, false); g.stroke(); g.strokeStyle = 'rgba(255,200,140,.06)'; g.lineWidth = 8; U.poly(g, t.pts.map(([x, y]) => [x, y - 4]), false); g.stroke(); g.fillStyle = '#1e140c'; U.ellipse(g, t.chamber.x, t.chamber.y - 6, 54, 22); g.fill(); g.fillStyle = 'rgba(230,200,120,.5)'; g.fillRect(t.chamber.x - 40, t.chamber.y + 6, 80, 3); g.fillStyle = 'rgba(230,200,120,.8)'; for (let k = 0; k < 14; k++) { U.ellipse(g, t.chamber.x - 24 + r() * 48, t.chamber.y + 6 - r() * 4, 2, 1.2, r()); g.fill(); } }
    g.restore();
    // surface: moss clumps, bark chips, leaf litter
    for (let x = 4; x < W; x += 6 + r() * 10) { const y = sy(x); if (iconBoxHit(x - 6, y - 14, x + 6, y, 4)) continue; const k = r(); if (k < 0.45) { g.fillStyle = r() < 0.5 ? '#4f8a3a' : '#6aae4a'; U.blob(g, x, y - 2, 4 + r() * 6, (r() * 1e6) | 0, 0.3, 10); g.fill(); } else if (k < 0.6) { g.fillStyle = '#6a4428'; g.save(); g.translate(x, y - 2); g.rotate((r() - 0.5) * 0.6); g.fillRect(-8, -2, 16, 4); g.restore(); } else if (k < 0.72) { g.fillStyle = ['#c87a2a', '#a85a22', '#d8a040'][(r() * 3) | 0]; U.ellipse(g, x, y - 1, 5, 2, r() * 3); g.fill(); } else if (k < 0.82) { g.fillStyle = ['#b0a090', '#8a8a92', '#d0c8b8'][(r() * 3) | 0]; U.ellipse(g, x, y - 2, 3 + r() * 4, 2 + r() * 2); g.fill(); } }
    for (let k = 0; k < W / 160; k++) { const x = 20 + r() * (W - 40), y = sy(x); if (iconBoxHit(x - 14, y - 24, x + 14, y, 6) || (dish && Math.abs(dish.x - x) < 70) || plants.some((p) => Math.abs(p.x - x) < 30)) continue; for (let q = 0; q < 3 + (r() * 3 | 0); q++) { const mx = x + (q - 1.5) * 7, h = 8 + r() * 12, cr = 4 + r() * 4, c = ['#e8572a', '#f6c445', '#e8e0d0', '#c0392b'][(r() * 4) | 0]; g.fillStyle = '#f0e6d2'; g.fillRect(mx - 1.2, y - h, 2.4, h); g.fillStyle = c; g.beginPath(); g.arc(mx, y - h, cr, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; U.circle(g, mx - cr * 0.3, y - h - cr * 0.5, 0.9); g.fill(); } }
    { let tx = null; for (let x = W * 0.12; x < W * 0.9; x += 30) { const y = sy(x); if (Math.abs(sy(x - 50) - y) > 10 || Math.abs(sy(x + 50) - y) > 10 || iconBoxHit(x - 60, y - 44, x + 60, y, 8) || (dish && Math.abs(dish.x - x) < 130) || openings.some((o) => Math.abs(o.x - x) < 80) || plants.some((p) => Math.abs(p.x - x) < 70) || decors.some((d) => d.x1d > x - 70 && d.x0d < x + 70 && d.bottom > y - 50) || branches.some((b) => Math.abs(b.foot[0] - x) < 90)) continue; tx = x; break; }
      if (tx != null) { const y = sy(tx) + 4, R = 20; g.fillStyle = '#5a3a22'; g.beginPath(); g.roundRect(tx - 52, y - R * 2, 104, R * 2, R); g.fill(); g.strokeStyle = 'rgba(30,18,8,.5)'; g.lineWidth = 1.2; for (let x = tx - 40; x < tx + 40; x += 10) { g.beginPath(); g.moveTo(x, y - R * 2 + 3); g.quadraticCurveTo(x + 3, y - R, x - 1, y - 3); g.stroke(); } g.fillStyle = '#1a100a'; U.ellipse(g, tx + 48, y - R, R * 0.55, R * 0.9); g.fill(); g.fillStyle = '#6aae4a'; for (let x = tx - 44; x < tx + 40; x += 5) { U.circle(g, x, y - R * 2 + 1, 2 + r() * 2); g.fill(); } cork = { x: tx, y }; } }
    for (const o of openings) { g.fillStyle = '#1e140c'; U.ellipse(g, o.x, o.y + 2, 12, 5); g.fill(); g.fillStyle = '#e8c87a'; for (let k = 0; k < 8; k++) { U.ellipse(g, o.x + 18 + r() * 16, o.y - 1 - r() * 3, 2, 1.2, r()); g.fill(); } }
    // water dish
    if (dish && !MX) { const { x, y, w } = dish; g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, x, y + 2, w / 2 + 4, 6); g.fill(); g.fillStyle = '#6a8a9a'; g.beginPath(); g.moveTo(x - w / 2, y - 18); g.lineTo(x + w / 2, y - 18); g.lineTo(x + w / 2 - 10, y); g.lineTo(x - w / 2 + 10, y); g.closePath(); g.fill(); g.fillStyle = '#8aaaba'; g.fillRect(x - w / 2 - 2, y - 20, w + 4, 4); g.fillStyle = '#3a9ad0'; g.fillRect(x - w / 2 + 4, y - 16, w - 8, 3); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - w / 2 + 12, y - 16, 20, 1.5); }
    // driftwood, then the bark shelves (a ledge hides the top of the branch that props it up)
    for (const b of branches) MX ? MX.branch(mapi(), g, b) : drawBranch(g, b);
    for (const d of decors) MX ? MX.holder(mapi(), g, d) : drawPatch(g, d);
    // plants & foreground grass
    for (const p of plants) MX ? MX.plant(mapi(), g, p) : drawPlant(g, p, r);
    if (MX) MX.ground(mapi(), g, r);
    drawGrass(g, r);
    // foreground vivarium hardscape drawn AFTER grass so it stands out cleanly: weathered terracotta pot, mossy river stones, bright toadstools
    if (MX) MX.stones(mapi(), g, r); else for (let k = 0; k < Math.max(3, Math.round(W / 380)); k++) {
      let rx = null, ry = 0;
      for (let t2 = 0; t2 < 24; t2++) {
        const cx = 70 + r() * (W - 140), cy = sy(cx) + 3;
        if (iconBoxHit(cx - 44, cy - 52, cx + 44, cy, 8) || (dish && Math.abs(dish.x - cx) < 95) || openings.some((o) => Math.abs(o.x - cx) < 50)) continue;
        rx = cx; ry = cy; break;
      }
      if (rx == null) continue;
      if (k === 0) { // tilted half-buried terracotta pot with moss & tiny fern spilling out
        g.save(); g.translate(rx, ry); g.rotate(-0.26);
        g.fillStyle = 'rgba(15,8,4,.32)'; U.ellipse(g, 4, 2, 42, 8); g.fill();
        g.fillStyle = '#b45834'; g.beginPath(); g.moveTo(-38, 2); g.lineTo(-32, -34); g.lineTo(28, -28); g.lineTo(36, 2); g.closePath(); g.fill();
        g.fillStyle = '#d27248'; g.beginPath(); g.roundRect(-36, -38, 66, 9, 3); g.fill();
        g.fillStyle = '#2a160c'; U.ellipse(g, -3, -34, 26, 6); g.fill();
        g.fillStyle = 'rgba(40,14,6,.3)'; g.beginPath(); g.moveTo(6, -30); g.lineTo(28, -28); g.lineTo(36, 2); g.lineTo(14, 2); g.closePath(); g.fill();
        g.fillStyle = '#5eb042'; for (let q = -22; q <= 16; q += 6) { U.circle(g, q, -35 + (q % 2) * 2, 3.8 + r() * 2); g.fill(); }
        g.restore();
      } else { // mossy river-stone cairn with a tiny red-capped toadstool beside it
        g.fillStyle = 'rgba(15,8,4,.3)'; U.ellipse(g, rx + 2, ry + 1, 38, 7); g.fill();
        for (const [ox, oy, rw, rh, col] of [[0, -10, 28, 17, '#6f6d68'], [22, -5, 18, 11, '#87847c'], [-20, -4, 16, 10, '#5a5854']]) {
          g.fillStyle = col; U.ellipse(g, rx + ox, ry + oy, rw, rh, (r() - 0.5) * 0.2); g.fill();
          g.fillStyle = 'rgba(255,255,255,.16)'; U.ellipse(g, rx + ox - rw * 0.25, ry + oy - rh * 0.3, rw * 0.5, rh * 0.35, -0.2); g.fill();
        }
        g.fillStyle = '#62b244'; for (let q = -18; q <= 18; q += 6) { U.circle(g, rx + q, ry - 24 + Math.abs(q) * 0.22, 3.6 + r() * 2); g.fill(); }
        // pair of cute red/orange toadstools tucked beside the rock
        for (const [mx, mh, cr] of [[rx - 28, 15, 7], [rx - 20, 10, 5]]) {
          g.fillStyle = '#f2e8d4'; g.fillRect(mx - 1.8, ry - mh, 3.6, mh);
          g.fillStyle = '#e64935'; g.beginPath(); g.arc(mx, ry - mh, cr, Math.PI, 0); g.fill();
          g.fillStyle = '#fff'; U.circle(g, mx - cr * 0.35, ry - mh - cr * 0.45, 1.3); g.fill(); U.circle(g, mx + cr * 0.25, ry - mh - cr * 0.6, 1.1); g.fill();
        }
      }
    }
    // glass: lid rim + mesh, edges, soft diagonal reflections
    g.fillStyle = 'rgba(20,20,24,.85)'; g.fillRect(0, 0, W, 5); g.strokeStyle = 'rgba(200,200,210,.08)'; g.lineWidth = 1; for (let x = 0; x < W; x += 6) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x, 12); g.stroke(); }
    g.fillStyle = 'rgba(20,20,24,.7)'; g.fillRect(0, 0, 4, H); g.fillRect(W - 4, 0, 4, H);
    g.fillStyle = 'rgba(255,255,255,.035)'; for (const [x0, w] of [[W * 0.12, 60], [W * 0.18, 18], [W * 0.66, 90], [W * 0.74, 24]]) { g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + w, 0); g.lineTo(x0 + w - H * 0.35, H); g.lineTo(x0 - H * 0.35, H); g.closePath(); g.fill(); }
    initLife();
  }
  const terrain = U.terrain(E, (g, icons) => build(g, icons));

  // ------------------------------------------------------------ foliage art: leaf sprites (pointing up, base at the bottom) in three depths
  const SHADE = { front: ['#46a443', '#2a7230', 'rgba(215,250,180,.6)', 'rgba(255,255,220,.2)'], mid: ['#327e3a', '#1f5628', 'rgba(170,225,150,.42)', 'rgba(255,255,220,.1)'], back: ['#25502e', '#163820', 'rgba(120,175,115,.3)', 'rgba(255,255,220,.05)'] };
  const heartPath = (g, w, h) => { g.beginPath(); g.moveTo(0, h * 0.42); g.bezierCurveTo(-w * 0.22, h * 0.52, -w * 0.64, h * 0.3, -w * 0.55, -h * 0.05); g.bezierCurveTo(-w * 0.46, -h * 0.36, -w * 0.14, -h * 0.5, 0, -h * 0.5); g.bezierCurveTo(w * 0.14, -h * 0.5, w * 0.46, -h * 0.36, w * 0.55, -h * 0.05); g.bezierCurveTo(w * 0.64, h * 0.3, w * 0.22, h * 0.52, 0, h * 0.42); g.closePath(); };
  function leafSpr(kind, shade) {
    const [ca, cb, vein, hi] = SHADE[shade]; let baseY = 80;
    const s = U.sprite(220, (g) => {
      if (kind === 'monstera') { const w = 176, h = 186; heartPath(g, w, h); const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gr.addColorStop(0, ca); gr.addColorStop(1, cb); g.fillStyle = gr; g.fill();
        g.strokeStyle = vein; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * 0.42); g.lineTo(0, -h * 0.46); g.stroke(); g.lineWidth = 1.4;
        for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { const y = h * 0.3 - i * h * 0.13; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd * w * 0.25, y - 8, sd * w * 0.5, y - 22 + i * 2); g.stroke(); }
        g.fillStyle = hi; g.beginPath(); g.ellipse(-w * 0.2, -h * 0.18, w * 0.18, h * 0.2, -0.4, 0, U.TAU); g.fill();
        g.globalCompositeOperation = 'destination-out'; // the famous splits and holes
        for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const y = h * 0.24 - i * h * 0.14; g.beginPath(); g.moveTo(sd * w * 0.22, y - 1); g.lineTo(sd * w * 0.8, y - 20); g.lineTo(sd * w * 0.8, y - 9); g.lineTo(sd * w * 0.22, y + 2); g.closePath(); g.fill(); if (i % 2) { g.beginPath(); g.ellipse(sd * w * 0.12, y - 6, 3.5, 5, 0, 0, U.TAU); g.fill(); } }
        g.globalCompositeOperation = 'source-over'; baseY = h * 0.42; return; }
      if (kind === 'heart') { const w = 112, h = 176; heartPath(g, w, h); const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, cb); gr.addColorStop(0.5, ca); gr.addColorStop(1, cb); g.fillStyle = gr; g.fill();
        g.strokeStyle = vein; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.42); g.quadraticCurveTo(3, 0, 0, -h * 0.48); g.stroke(); g.lineWidth = 1; for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const y = h * 0.28 - i * h * 0.15; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd * w * 0.2, y - 10, sd * w * 0.36, y - 30); g.stroke(); }
        g.fillStyle = hi; g.beginPath(); g.ellipse(-w * 0.16, -h * 0.12, w * 0.12, h * 0.22, -0.2, 0, U.TAU); g.fill(); baseY = h * 0.42; return; }
      // calathea: long pointed leaf with feathered light marks and a rosy rim
      const w = 84, h = 196, outline = () => { g.beginPath(); g.moveTo(0, h * 0.48); g.bezierCurveTo(-w * 0.7, h * 0.2, -w * 0.6, -h * 0.3, 0, -h * 0.5); g.bezierCurveTo(w * 0.6, -h * 0.3, w * 0.7, h * 0.2, 0, h * 0.48); g.closePath(); };
      outline(); g.fillStyle = shade === 'front' ? '#2f6a40' : cb; g.fill(); g.save(); outline(); g.clip();
      g.fillStyle = shade === 'front' ? 'rgba(170,230,150,.75)' : 'rgba(140,200,130,.35)'; for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const y = h * 0.36 - i * h * 0.095; g.beginPath(); g.ellipse(sd * w * 0.17, y - 4, w * 0.16, 3.2, sd * -0.5, 0, U.TAU); g.fill(); }
      g.restore(); g.strokeStyle = shade === 'front' ? '#c45a8a' : 'rgba(150,70,110,.5)'; g.lineWidth = 2; outline(); g.stroke();
      g.strokeStyle = vein; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, h * 0.48); g.lineTo(0, -h * 0.46); g.stroke(); baseY = h * 0.48;
    });
    s.baseY = baseY; return s;
  }
  const LEAF = {}; for (const k of ['monstera', 'heart', 'calathea']) for (const sh of ['front', 'mid', 'back']) LEAF[k + sh] = leafSpr(k, sh);
  // a leaf sprite with its base at (x, y), tilted by a (0 = straight up), scaled by sc; leafFits = it would not touch an icon
  function leafFits(kind, x, y, a, sc, pad = 6) { const L = 186 * sc * 0.5, cx = x + Math.sin(a) * L, cy = y - Math.cos(a) * L, R = 100 * sc; return !iconBoxHit(cx - R, cy - R, cx + R, cy + R, pad); }
  function putLeaf(g, kind, shade, x, y, a, sc) { const s = LEAF[kind + shade]; g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc); g.drawImage(s, -110, -110 - s.baseY, 220, 220); g.restore(); }
  const curveFree = (x0, y0, cx, cy, x1, y1, pad) => { for (let k = 0; k <= 10; k++) { const u = k / 10, iu = 1 - u, x = iu * iu * x0 + 2 * iu * u * cx + u * u * x1, y = iu * iu * y0 + 2 * iu * u * cy + u * u * y1; if (iconBoxHit(x - 3, y - 3, x + 3, y + 3, pad)) return false; } return true; };
  // strap / blade leaf along a bending centreline (grass, bromeliad, bird's-nest fern, fern rachis)
  function strap(g, x, y, a, L, w0, bend, col, rib, wavy = 0) {
    const n = 14, P = []; let px = x, py = y, ang = a; for (let i = 0; i <= n; i++) { P.push([px, py, ang]); ang += bend / n; px += Math.sin(ang) * L / n; py -= Math.cos(ang) * L / n; }
    const wid = (t, s) => w0 * Math.pow(1 - t, 0.7) * (0.6 + 0.4 * Math.sin(Math.min(1, t * 6) * Math.PI / 2)) + (wavy ? Math.sin(t * 22 + s) * wavy * (1 - t) : 0);
    g.beginPath(); P.forEach(([px2, py2, an], i) => { const w = wid(i / n, 0); i ? g.lineTo(px2 - Math.cos(an) * w, py2 - Math.sin(an) * w) : g.moveTo(px2 - Math.cos(an) * w, py2 - Math.sin(an) * w); });
    for (let i = n; i >= 0; i--) { const [px2, py2, an] = P[i], w = wid(i / n, 1.3); g.lineTo(px2 + Math.cos(an) * w, py2 + Math.sin(an) * w); }
    g.closePath(); g.fillStyle = col; g.fill(); if (rib) { g.strokeStyle = rib; g.lineWidth = 1; g.beginPath(); P.forEach(([px2, py2], i) => (i ? g.lineTo(px2, py2) : g.moveTo(px2, py2))); g.stroke(); }
    return P;
  }
  const strapFree = (x, y, a, L, bend, pad) => { let px = x, py = y, ang = a; for (let i = 0; i <= 10; i++) { if (iconBoxHit(px - 4, py - 4, px + 4, py + 4, pad) || (i > 1 && py > sy(px) - 4)) return false; ang += bend / 10; px += Math.sin(ang) * L / 10; py -= Math.cos(ang) * L / 10; } return true; };
  // the back-wall jungle: dark foliage growing up the cork from the substrate, plus climbing pothos (static, behind everything)
  function drawJungle(g, r) {
    const W = E.w, H = E.h;
    for (const [shade, maxUp, step, nLeaf] of [['back', 0.78, 58, 5], ['mid', 0.4, 90, 3]]) {
      for (let x = 10 + r() * 30; x < W - 10; x += step * (0.7 + r() * 0.6)) { const by = sy(x) + 6;
        for (let k = 0; k < nLeaf; k++) { const kind = r() < 0.45 ? 'monstera' : r() < 0.6 ? 'heart' : 'calathea', up = U.lerp(40, H * maxUp, Math.pow(r(), 1.3)), lx = x + (r() - 0.5) * 90, ly = by - up, a = (lx - x) / 160 + (r() - 0.5) * 0.7;
          let sc = (shade === 'back' ? 0.7 : 0.6) + r() * 0.55; while (sc > 0.35 && !leafFits(kind, lx, ly, a, sc, 10)) sc *= 0.8; if (sc <= 0.35) continue;
          const cx = (x + lx) / 2 + (r() - 0.5) * 30, cy = ly + up * 0.3; if (!curveFree(x, by, cx, cy, lx, ly, 6)) continue;
          g.strokeStyle = shade === 'back' ? '#1c3a22' : '#28552f'; g.lineWidth = shade === 'back' ? 3 : 4; g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(cx, cy, lx, ly); g.stroke();
          putLeaf(g, kind, shade, lx, ly, a, sc); } }
      if (shade === 'back') { const hz = g.createLinearGradient(0, H * 0.3, 0, H); hz.addColorStop(0, 'rgba(30,20,10,0)'); hz.addColorStop(1, 'rgba(30,20,10,.25)'); g.fillStyle = hz; g.fillRect(0, H * 0.3, W, H * 0.7); }
    }
    // pothos climbing the cork: a wandering vine with alternating heart leaves; stops before any icon
    for (let i = 0; i < Math.max(2, W / 500); i++) { let x = 40 + r() * (W - 80), y = sy(x) + 2; const pts = [[x, y]]; for (let k = 0; k < 40; k++) { const nx = x + Math.sin(k * 0.6 + i) * 14, ny = y - 18; if (iconBoxHit(nx - 22, ny - 22, nx + 22, ny + 22, 8) || ny < 30) break; x = nx; y = ny; pts.push([x, y]); }
      if (pts.length < 6) continue; g.strokeStyle = '#3a6a2c'; g.lineWidth = 2.5; U.poly(g, pts, false); g.stroke();
      pts.forEach(([px, py], k) => { if (k < 2 || k % 2) return; const sd = (k / 2) % 2 ? 1 : -1; putLeaf(g, 'heart', 'mid', px, py, sd * 1.1, 0.2 + r() * 0.08); }); }
  }
  // big plants rooted in the substrate (front layer). Every plant has a central stalk = the walk line for stick insects
  function drawPlant(g, p) {
    const { x, y, h, kind } = p, R = U.rng(p.seed), tip = p.stem.pts[2];
    g.strokeStyle = '#4a7432'; g.lineWidth = 3.5; g.lineCap = 'round'; U.poly(g, p.stem.pts, false); g.stroke();
    if (kind === 'monstera') {
      const n = 5 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const a = U.lerp(-1.05, 1.05, i / (n - 1)) + (R() - 0.5) * 0.2, L = h * (0.5 + R() * 0.4), lx = x + Math.sin(a) * L * 0.75, ly = y - Math.cos(a * 0.8) * L, sc = h / 330 * (0.75 + R() * 0.3);
        if (!leafFits('monstera', lx, ly, a * 1.25, sc, 6) || !curveFree(x, y, x + Math.sin(a) * L * 0.2, y - L * 0.75, lx, ly, 4)) continue;
        g.strokeStyle = '#3f6a2e'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * L * 0.2, y - L * 0.75, lx, ly); g.stroke(); putLeaf(g, 'monstera', 'front', lx, ly, a * 1.25, sc); }
    } else if (kind === 'calathea') {
      const n = 6 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const a = U.lerp(-0.9, 0.9, i / (n - 1)) + (R() - 0.5) * 0.25, L = h * (0.35 + R() * 0.35), lx = x + Math.sin(a) * L * 0.5, ly = y - Math.cos(a * 0.6) * L, sc = h / 300 * (0.7 + R() * 0.3);
        if (!leafFits('calathea', lx, ly, a * 1.1, sc, 6)) continue; g.strokeStyle = '#5a7a3a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.stroke(); putLeaf(g, 'calathea', 'front', lx, ly, a * 1.1, sc); }
    } else if (kind === 'fern') {
      const n = 9 + (R() * 4 | 0); for (let i = 0; i < n; i++) { const a = U.lerp(-1.25, 1.25, i / (n - 1)) + (R() - 0.5) * 0.15, L = h * (0.65 + R() * 0.35), bend = Math.sign(a || 1) * (0.7 + R() * 0.6);
        if (!strapFree(x, y, a, L, bend, 6)) continue; const P = strap(g, x, y, a, L, 1.6, bend, '#3f7a30', null);
        for (let k = 2; k < P.length - 1; k++) { const [px, py, an] = P[k], t = k / (P.length - 1), pl = L * 0.15 * Math.sin(t * Math.PI) + 3; for (const sd of [-1, 1]) { g.fillStyle = (k + (sd > 0 ? 1 : 0)) % 2 ? '#5cae46' : '#4a9a3c'; g.save(); g.translate(px, py); g.rotate(an + sd * 1.15); g.beginPath(); g.ellipse(0, -pl / 2, 2.8, pl / 2, 0, 0, U.TAU); g.fill(); g.restore(); } } }
      g.strokeStyle = '#6aae4a'; g.lineWidth = 2; g.beginPath(); g.arc(tip[0] + 5, tip[1] + 4, 6, Math.PI * 0.9, Math.PI * 2.6); g.stroke(); // an unfurling crozier on the stalk
    } else if (kind === 'brom') {
      const n = 12; for (let i = 0; i < n; i++) { const a = U.lerp(-1.35, 1.35, i / (n - 1)) + (R() - 0.5) * 0.1, L = h * (0.38 + (1 - Math.abs(i / (n - 1) - 0.5) * 2) * 0.22) * (0.85 + R() * 0.3), bend = Math.sign(a || 1) * 0.9;
        if (!strapFree(x, y, a, L, bend, 6)) continue; strap(g, x, y, a, L, 9, bend, i % 3 === 0 ? '#b8304a' : i % 2 ? '#2f8a54' : '#3f9a5a', 'rgba(255,255,255,.18)'); }
      g.fillStyle = '#d8304a'; for (let k = 0; k < 7; k++) { g.save(); g.translate(x, y - h * 0.12); g.rotate((k - 3) * 0.35); g.beginPath(); g.ellipse(0, -10, 5, 14, 0, 0, U.TAU); g.fill(); g.restore(); }
      g.fillStyle = '#ff5a8a'; for (let k = 0; k < 8; k++) { U.ellipse(g, tip[0] + (k % 2 ? 4 : -4), tip[1] + 6 + k * 5, 4, 3); g.fill(); } g.fillStyle = '#ffd23f'; U.circle(g, tip[0], tip[1], 3); g.fill();
    } else if (kind === 'nest') {
      const n = 10; for (let i = 0; i < n; i++) { const a = U.lerp(-1.0, 1.0, i / (n - 1)) + (R() - 0.5) * 0.15, L = h * (0.55 + R() * 0.4), bend = Math.sign(a || 1) * 0.5;
        if (!strapFree(x, y, a, L, bend, 6)) continue; strap(g, x, y, a, L, 13, bend, i % 2 ? '#7cc456' : '#6ab84a', '#2f5a24', 2.2); }
    } else { // tall grass clump with seed heads
      const n = 34 + (R() * 12 | 0); for (let i = 0; i < n; i++) { const a = (R() - 0.5) * 1.3, L = h * (0.35 + R() * 0.65), bend = a * (0.6 + R()), c = ['#5aa23e', '#73b84a', '#8fc85a', '#4a8a34', '#a8c860'][(R() * 5) | 0], bx = x + (R() - 0.5) * 16;
        if (!strapFree(bx, y, a, L, bend, 4)) continue; strap(g, bx, y + 2, a, L, 2.6, bend, c, null); }
      for (let k = 0; k < 3; k++) { g.fillStyle = '#d8c88a'; U.ellipse(g, tip[0] + (k - 1) * 10, tip[1] + k * 14, 4, 12, (k - 1) * 0.2); g.fill(); }
    }
  }
  // foreground grass along the substrate edge: dense blades, taller wherever there is room under the icons
  function drawGrass(g, r) {
    for (let x = 2; x < E.w; x += 2 + r() * 4) { const y = sy(x) + 3; let h = 10 + r() * 22; if (r() < 0.12) h += 30 + r() * 40; while (h > 8 && iconBoxHit(x - 6, y - h, x + 6, y, 2)) h *= 0.7; if (h <= 8) continue;
      if (dish && Math.abs(dish.x - x) < dish.w / 2 + 6) continue;
      if (MX && MX.noGrass(x)) continue;
      const a = (r() - 0.5) * 0.7; strap(g, x, y, a, h, 1.4 + r() * 1.4, a * 0.8 + (r() - 0.5) * 0.4, ['#4f8a36', '#6aae46', '#8acb5a', '#3e7a2e', '#a0c860'][(r() * 5) | 0], null); }
  }
  // a gnarled cork-bark shelf under an icon group: textured bark body, velvety emerald moss cap along the top,
  // hanging Spanish moss, creeping fig vines, selaginella sprigs, bracket fungi and glowing mushrooms.
  function drawPatch(g, d) {
    const R = U.rng(((d.seed * 1e6) | 0) + 31), { x0d, x1d, lip } = d, W2 = x1d - x0d;
    const sagAt = (x) => Math.pow(Math.abs(U.clamp((x - x0d) / Math.max(1, W2), 0, 1) - 0.5) * 2, 2.4) * 8;
    // build organic gnarled bark slab outline
    const nPts = Math.max(8, Math.round(W2 / 18)), topPts = [], botPts = [];
    for (let i = 0; i <= nPts; i++) {
      const u = i / nPts, x = U.lerp(x0d, x1d, u), sag = sagAt(x);
      const thick = 16 + Math.sin(u * Math.PI) * 10 + (R() - 0.5) * 5;
      topPts.push([x, lip + sag + (R() - 0.5) * 2]);
      botPts.push([x, lip + sag + thick]);
    }
    const bark = new Path2D();
    bark.moveTo(x0d - 4, lip + sagAt(x0d) + 7);
    for (const [x, y] of topPts) bark.lineTo(x, y);
    bark.lineTo(x1d + 4, lip + sagAt(x1d) + 7);
    for (let i = botPts.length - 1; i >= 0; i--) bark.lineTo(botPts[i][0], botPts[i][1]);
    bark.closePath();

    // soft shadow under the shelf
    g.save(); g.translate(4, 7); g.fillStyle = 'rgba(10,6,2,.38)'; g.fill(bark); g.restore();
    // bark base gradient (warm cork brown -> deep damp umber)
    const gr = g.createLinearGradient(0, lip, 0, lip + 32);
    gr.addColorStop(0, '#7c5738'); gr.addColorStop(0.45, '#593b24'); gr.addColorStop(1, '#342013');
    g.fillStyle = gr; g.fill(bark);

    // bark grain, ridges & knots clipped inside the shelf
    g.save(); g.clip(bark);
    g.lineCap = 'round';
    for (let k = 0; k < Math.max(6, Math.round(W2 / 16)); k++) {
      const x0 = x0d + R() * W2, y0 = lip + 4 + R() * 20, len = 18 + R() * 38;
      g.strokeStyle = R() < 0.5 ? 'rgba(30,16,8,.48)' : 'rgba(180,140,98,.24)';
      g.lineWidth = 1 + R() * 1.8;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + len * 0.5, y0 + (R() - 0.5) * 5, x0 + len, y0 + (R() - 0.5) * 3); g.stroke();
    }
    for (let k = 0; k < Math.max(1, Math.round(W2 / 110)); k++) {
      const kx = U.lerp(x0d + 24, x1d - 24, R()), ky = lip + 12 + sagAt(kx) + (R() - 0.5) * 4;
      g.fillStyle = 'rgba(28,15,8,.55)'; U.ellipse(g, kx, ky, 5 + R() * 3, 2.5 + R() * 1.5, (R() - 0.5) * 0.3); g.fill();
    }
    // damp dark underside edge
    g.strokeStyle = 'rgba(16,8,3,.55)'; g.lineWidth = 4; g.stroke(bark);
    g.restore();

    // tiny orange/tan bracket fungi tucked onto the bark face
    for (let k = 0; k < Math.max(1, Math.round(W2 / 160)); k++) {
      const fx = U.lerp(x0d + 24, x1d - 24, R()), fy = lip + 17 + sagAt(fx);
      for (let q = 0; q < 3; q++) { g.fillStyle = ['#e89838', '#f4c05a', '#c96f28'][q]; g.beginPath(); g.ellipse(fx + (q - 1) * 5, fy + q * 3, 8 - q * 1.8, 3.2, 0, 0, Math.PI); g.fill(); }
    }

    // velvety emerald moss cap along the top rim of the bark (lit from the tank lamp above)
    for (let x = x0d + 1; x <= x1d - 1; x += 4.5) {
      const y = lip + sagAt(x) + 3 + R() * 2.5;
      g.fillStyle = ['#356e28', '#448432', '#2d5c22'][(R() * 3) | 0];
      U.ellipse(g, x, y, 5.5 + R() * 3, 3.8 + R() * 2.2, (R() - 0.5) * 0.3); g.fill();
    }
    for (let x = x0d + 3; x <= x1d - 3; x += 3.5) {
      const y = lip + sagAt(x) + 0.5 + R() * 1.8 + Math.sin(x * 0.08) * 1;
      g.fillStyle = ['#68b848', '#7ecc56', '#92d864', '#58a03e'][(R() * 4) | 0];
      U.circle(g, x, y, 2 + R() * 2.2); g.fill();
    }
    // tiny sunlit dew highlights on the moss rim
    g.fillStyle = 'rgba(220,255,175,.55)';
    for (let x = x0d + 8; x < x1d - 8; x += 10 + R() * 14) { U.circle(g, x, lip + sagAt(x) - 0.5, 1 + R() * 0.8); g.fill(); }

    // spore capsules on hair-thin stalks rising from the moss rim
    for (let x = x0d + 12; x < x1d - 12; x += 7 + R() * 14) {
      if (R() < 0.45) continue;
      const y = lip + sagAt(x), h = 5 + R() * 6;
      g.strokeStyle = '#b8743a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y + 1); g.quadraticCurveTo(x + 1.5, y - h * 0.6, x + 1, y - h); g.stroke();
      g.fillStyle = R() < 0.5 ? '#8a4a2a' : '#c88a48'; U.ellipse(g, x + 1.5, y - h - 1.4, 1.2, 2.1, 0.3); g.fill();
    }

    // hanging Spanish moss curtains draping off the underside of the bark
    for (let x = x0d + 8; x < x1d - 8; x += 5 + R() * 9) {
      const y0 = lip + 20 + sagAt(x);
      let L = 8 + R() * R() * 54;
      while (L > 6 && (iconBoxHit(x - 4, y0, x + 4, y0 + L, 4) || inPatch(x - 2, y0 + 6, x + 2, y0 + L, 0, d) || y0 + L > sy(x) - 4)) L *= 0.7;
      if (L <= 6) continue;
      g.strokeStyle = R() < 0.5 ? 'rgba(155,192,115,.88)' : 'rgba(108,150,78,.88)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x, y0);
      for (let y = 4; y <= L; y += 4) g.lineTo(x + Math.sin(y * 0.34 + x) * 1.7, y0 + y);
      g.stroke();
      if (L > 18) {
        g.lineWidth = 0.8;
        for (let y = 8; y < L; y += 7) { const sx = x + Math.sin(y * 0.34 + x) * 1.7; g.beginPath(); g.moveTo(sx, y0 + y); g.lineTo(sx + (y % 14 ? 3 : -3), y0 + y + 4); g.stroke(); }
      }
    }

    // creeping fig vines trailing gently off the sides/underside
    for (let k = 0; k < Math.min(4, 1 + Math.round(W2 / 140)); k++) {
      let x = U.lerp(x0d + 12, x1d - 12, R()), y = lip + 18 + sagAt(x), ang = Math.PI * 0.5 + (R() - 0.5) * 0.8;
      const pts = [[x, y]];
      for (let s = 0, n = 5 + R() * 8; s < n; s++) {
        ang += (R() - 0.5) * 0.7;
        const nx = x + Math.cos(ang) * 7, ny = y + Math.sin(ang) * 7;
        if (iconBoxHit(nx - 6, ny - 6, nx + 6, ny + 6, 4) || inPatch(nx - 1, ny - 1, nx + 1, ny + 1, 0, d) || ny > sy(nx) - 8 || nx < 6 || nx > E.w - 6) break;
        x = nx; y = ny; pts.push([x, y]);
      }
      if (pts.length < 3) continue;
      g.strokeStyle = '#3f6228'; g.lineWidth = 1.3; U.poly(g, pts, false); g.stroke();
      pts.forEach(([px, py], i) => {
        if (!i) return;
        const a = Math.atan2(py - pts[i - 1][1], px - pts[i - 1][0]) + (i % 2 ? 1.15 : -1.15);
        const lx = px + Math.cos(a) * 4, ly = py + Math.sin(a) * 4;
        g.fillStyle = i % 3 ? '#4f8f3a' : '#68ad4a'; U.ellipse(g, lx, ly, 3.6, 2.6, a); g.fill();
      });
    }

    // selaginella fern sprigs fanning out of both ends of the bark shelf
    for (const [ex, sd] of [[x0d + 3, -1], [x1d - 3, 1]]) for (let q = 0; q < 4; q++) {
      const a = sd * (0.55 + q * 0.32), L = 16 + R() * 16, bend = sd * 0.5, y = lip + 8;
      if (!strapFree(ex, y, a, L, bend, 4)) continue;
      const P = strap(g, ex, y, a, L, 1.1, bend, '#4a8a36', null);
      for (let k = 1; k < P.length - 1; k++) { const [px, py, an] = P[k]; for (const s2 of [-1, 1]) { g.fillStyle = (k + s2) % 2 ? '#6ab84a' : '#58a040'; g.save(); g.translate(px, py); g.rotate(an + s2 * 1.2); U.ellipse(g, 0, -2.4, 1.4, 2.6); g.fill(); g.restore(); } }
    }

    // glowing mushrooms nestled on the bark shelf edge
    for (let k = 0, n = 1 + ((R() * Math.min(3, 1 + d.n / 3)) | 0); k < n; k++) {
      const x = U.lerp(x0d + 16, x1d - 16, R()), y = lip + 12 + sagAt(x);
      for (let q = 0; q < 2 + ((R() * 3) | 0); q++) {
        const mx = x + q * 5 - 4, h = 4 + R() * 6, cr = 2.4 + R() * 2;
        g.fillStyle = '#e8f0d8'; g.fillRect(mx - 0.6, y - h, 1.2, h);
        g.fillStyle = '#c8f8e0'; g.beginPath(); g.arc(mx, y - h, cr, Math.PI, 0); g.fill();
        g.fillStyle = 'rgba(60,160,120,.6)'; g.fillRect(mx - cr * 0.7, y - h - 0.4, cr * 1.4, 0.8);
        glows.push([mx, y - h - 1]);
      }
    }
  }
  // a piece of driftwood: tapering silvery wood, grain, knots, moss, a side twig with an air plant, roots in the soil
  function drawBranch(g, b) {
    const R = U.rng(b.seed), c = b.c, n = c.length, th = (i) => U.lerp(34, 16, i / (n - 1)) * (1 + Math.sin(i * 1.3 + b.seed) * 0.1) + (i < 2 ? (2 - i) * 6 : 0);
    const side = (sg) => c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)], q = c[Math.min(n - 1, i + 1)], dx = q[0] - a[0], dy = q[1] - a[1], L = Math.hypot(dx, dy) || 1; return [x - dy / L * th(i) / 2 * sg, y + dx / L * th(i) / 2 * sg]; });
    const A = side(1), B = side(-1), upper = A.reduce((s, p) => s + p[1], 0) < B.reduce((s, p) => s + p[1], 0) ? A : B, lower = upper === A ? B : A;
    const shape = () => { g.beginPath(); A.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); };
    const along = (P, k, i0, i1) => { g.beginPath(); for (let i = i0; i <= i1; i++) { const x = U.lerp(c[i][0], P[i][0], k), y = U.lerp(c[i][1], P[i][1], k); i === i0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); };
    // roots spreading over the soil
    g.lineCap = 'round'; for (let k = 0; k < 5; k++) { const sd = k % 2 ? 1 : -1, L = 22 + R() * 26, [fx, fy] = c[0]; g.strokeStyle = k % 2 ? '#6a5848' : '#7d6a58'; g.lineWidth = 9 - k * 1.4; g.beginPath(); g.moveTo(fx, fy - 4); g.quadraticCurveTo(fx + sd * L * 0.5, fy - 3, fx + sd * L, fy + 2 + R() * 4); g.stroke(); }
    // a forked prong that also reaches up under the ledge
    if (b.d) { const i = n - 6, [x, y] = c[i], sd = c[n - 1][0] > c[0][0] ? 1 : -1, ex = U.clamp(c[n - 1][0] + sd * (40 + R() * 40), b.d.x0d + 16, b.d.x1d - 16), ey = b.d.lip + 4; let ok = Math.abs(ex - c[n - 1][0]) > 24;
      for (let k = 0; k <= 8 && ok; k++) { const px = U.lerp(x, ex, k / 8), py = U.lerp(y, ey, k / 8); if (iconBoxHit(px - 8, py - 8, px + 8, py + 8, 4)) ok = false; }
      if (ok) { const mx = (x + ex) / 2 + sd * 10, my = (y + ey) / 2 + 6; g.strokeStyle = 'rgba(14,8,2,.28)'; g.lineWidth = 14; g.beginPath(); g.moveTo(x + 6, y + 7); g.quadraticCurveTo(mx + 6, my + 7, ex + 6, ey + 7); g.stroke(); g.strokeStyle = '#74624f'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); g.strokeStyle = 'rgba(235,220,195,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(mx, my - 5, ex, ey - 5); g.stroke(); } }
    g.save(); g.translate(6, 7); g.fillStyle = 'rgba(14,8,2,.28)'; shape(); g.fill(); g.restore();
    g.fillStyle = '#7d6a58'; shape(); g.fill();
    g.lineWidth = 7; g.strokeStyle = 'rgba(40,28,18,.4)'; along(lower, 0.62, 0, n - 1);
    g.lineWidth = 4; g.strokeStyle = 'rgba(235,220,195,.42)'; along(upper, 0.5, 0, n - 1); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,245,225,.5)'; along(upper, 0.75, 1, n - 2);
    g.lineWidth = 1.1; g.strokeStyle = 'rgba(50,36,24,.45)'; for (let k = 0; k < 9; k++) { const i0 = (R() * (n - 6)) | 0; along(R() < 0.5 ? upper : lower, R() * 0.4, i0, Math.min(n - 1, i0 + 4 + ((R() * 6) | 0))); }
    for (let k = 0; k < 2; k++) { const i = 4 + ((R() * (n - 9)) | 0), x = U.lerp(c[i][0], lower[i][0], 0.3), y = U.lerp(c[i][1], lower[i][1], 0.3), t = th(i), an = Math.atan2(c[i + 1][1] - c[i - 1][1], c[i + 1][0] - c[i - 1][0]);
      g.fillStyle = 'rgba(46,32,20,.75)'; U.ellipse(g, x, y, t * 0.3, t * 0.09, an); g.fill(); g.strokeStyle = 'rgba(46,32,20,.4)'; g.lineWidth = 1; U.ellipse(g, x, y, t * 0.46, t * 0.17, an); g.stroke(); U.ellipse(g, x, y, t * 0.62, t * 0.25, an); g.stroke(); }
    // bracket fungi shelving out of the underside
    for (let k = 0; k < 1 + ((R() * 2) | 0); k++) { const i = 3 + ((R() * (n - 8)) | 0), [x, y] = lower[i]; if (y > sy(x) - 10) continue; for (let q = 0; q < 3; q++) { g.fillStyle = ['#f0a040', '#f6c860', '#e8803a'][q]; g.beginPath(); g.ellipse(x + (q - 1) * 5, y + q * 4, 10 - q * 2, 4.2, 0, 0, Math.PI); g.fill(); } g.fillStyle = 'rgba(255,250,220,.45)'; g.fillRect(x - 10, y - 0.5, 18, 1.3); }
    // moss tufts on the upper side
    for (let k = 0; k < 6; k++) { const i = 1 + ((R() * (n - 4)) | 0), [x, y] = upper[i]; for (let q = 0; q < 7; q++) { g.fillStyle = ['#4f8a3a', '#6ab84a', '#5aa040'][(R() * 3) | 0]; U.circle(g, x + (q - 2) * 2.6 + (R() - 0.5) * 2, y + R() * 2, 1.8 + R() * 2); g.fill(); } }
    // a side twig with an air plant on its tip
    { const i = Math.floor(n * (0.4 + R() * 0.25)), [x, y] = c[i], q = c[i + 1], ta = Math.atan2(q[1] - y, q[0] - x), cand = [ta - 0.75, ta + 0.75].sort((a, b2) => Math.sin(a) - Math.sin(b2)), L = 26 + R() * 18;
      for (const a of cand) { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; let ok = ey < sy(ex) - 14 && ex > 10 && ex < E.w - 10; for (let k = 0; k <= 6 && ok; k++) { const px = U.lerp(x, ex, k / 6), py = U.lerp(y, ey, k / 6); if (iconBoxHit(px - 16, py - 26, px + 16, py + 10, 6) || inPatch(px - 4, py - 4, px + 4, py + 4, 2)) ok = false; } if (!ok) continue;
        g.strokeStyle = '#6e5c4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - 4, ex, ey); g.stroke(); g.fillStyle = '#c8b498'; U.circle(g, ex, ey, 1.8); g.fill();
        for (let k = 0; k < 9; k++) { const aa = -Math.PI / 2 + (k - 4) * 0.32, LL = 10 + R() * 9; g.strokeStyle = k % 2 ? '#9ac8a0' : '#b8e0b0'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(ex, ey - 1); g.quadraticCurveTo(ex + Math.cos(aa) * LL * 0.5, ey - 1 + Math.sin(aa) * LL * 0.4, ex + Math.cos(aa) * LL, ey - 1 + Math.sin(aa) * LL); g.stroke(); }
        g.fillStyle = '#ff5aa8'; U.ellipse(g, ex, ey - 13, 2.4, 5.5); g.fill(); break; } }
    // the free end of a standing piece: a weathered stub
    if (!b.d) { const [x, y] = c[n - 1]; g.fillStyle = '#c8b498'; U.ellipse(g, x, y, 3.4, 2.4, Math.atan2(c[n - 1][1] - c[n - 2][1], c[n - 1][0] - c[n - 2][0]) + Math.PI / 2); g.fill(); }
    // glowing mushrooms where the damp wood meets the soil
    if (R() < 0.8) { const [fx, fy] = c[1]; for (let q = 0; q < 3; q++) { const mx = fx + (q - 1) * 6 + 8, my = fy - 2 - q * 2, h = 4 + R() * 4, cr = 2.6 + R() * 1.6; if (iconBoxHit(mx - 4, my - h - 4, mx + 4, my, 4)) continue; g.fillStyle = '#e8f0d8'; g.fillRect(mx - 0.6, my - h, 1.2, h); g.fillStyle = '#c8f8e0'; g.beginPath(); g.arc(mx, my - h, cr, Math.PI, 0); g.fill(); glows.push([mx, my - h - 1]); } }
  }

  // ------------------------------------------------------------ creatures
  const at = (l, s) => { s = U.clamp(s, 0, l.len); let i = 1; while (i < l.cum.length - 1 && l.cum[i] < s) i++; const a = l.pts[i - 1], b = l.pts[i], seg = l.cum[i] - l.cum[i - 1] || 1, u = (s - l.cum[i - 1]) / seg; return { x: U.lerp(a[0], b[0], u), y: U.lerp(a[1], b[1], u), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  const walkLines = () => lines.filter((l) => l.kind === 'surface' || l.kind === 'decor' || l.kind === 'branch');
  // a walker passing a junction may switch to the joined line (soil <-> driftwood <-> ledge)
  function cross(b, s0) {
    if ((b.jc || 0) > 0) return false;
    for (const j of junctions) { let me, ol, os; if (j.a === b.line) { me = j.sa; ol = j.b; os = j.sb; } else if (j.b === b.line) { me = j.sb; ol = j.a; os = j.sa; } else continue;
      const atEnd = me < 1 || me > b.line.len - 1; if (!((s0 - me) * (b.s - me) <= 0 || (atEnd && Math.abs(b.s - me) < 3.5))) continue;
      b.jc = 1.5; if (Math.random() > (atEnd ? 0.85 : 0.4)) return false;
      b.line = ol; b.s = os < 1 ? 2 : os > ol.len - 1 ? ol.len - 2 : os; b.dir = os < 1 ? 1 : os > ol.len - 1 ? -1 : (Math.random() < 0.5 ? 1 : -1); b.wait = 0.25; return true; }
    return false;
  }
  // a column of glass the snail can crawl up without passing an icon (stable for a given screen)
  function snailPath() { const R = U.rng(E.w * 7 + E.h); for (let k = 0; k < 80; k++) { const x = 40 + R() * (E.w - 80), yb = E.h - 26, yt = Math.max(60, yb - 260 - R() * 320); if (iconBoxHit(x - 24, yt - 40, x + 24, yb + 10, 16)) continue; return { x, yb, yt }; } return null; }
  function mkBug(kind, i) { const ls = walkLines().filter((l) => l.len > 40); if (!ls.length) return null; const l = kind === 'stick' || kind === 'mantis' ? (lines.filter((q) => q.kind === 'stem')[i % Math.max(1, lines.filter((q) => q.kind === 'stem').length)] || U.pick(ls)) : U.pick(ls); const c = SHELL[i % SHELL.length]; return { kind, line: l, s: U.rand(10, Math.max(11, l.len - 10)), dir: Math.random() < 0.5 ? -1 : 1, sp: { beetle: 26, pill: 14, iso: 9, stick: 4, mantis: 0 }[kind], state: 'walk', t: 0, wait: 0, c, ph: Math.random() * 6, roll: 0, said: 0, glow: kind === 'iso' }; }
  function initLife() {
    if (version >= 0 && bugs.length) { // keep creatures, re-seat them on the new lines
      const wl = walkLines(); if (!wl.length) bugs = []; for (const b of bugs) { const pool = b.kind === 'stick' || b.kind === 'mantis' ? lines.filter((l) => l.kind === 'stem') : wl.filter((l) => l.kind !== 'branch'); b.line = pool.length ? U.pick(pool) : wl[0]; b.s = U.rand(5, Math.max(6, b.line.len - 5)); b.state = 'walk'; b.fall = null; }
      for (const r of rats) { r.t = tunnels.length ? U.pick(tunnels) : null; r.s = r.t ? U.rand(0, r.t.len) : 0; }
    } else {
      bugs = []; ['beetle', 'beetle', 'beetle', 'beetle', 'beetle', 'pill', 'pill', 'pill', 'iso', 'iso', 'stick', 'mantis'].forEach((k, i) => { if ((k === 'mantis' || k === 'stick') && !lines.some((l) => l.kind === 'stem')) k = 'beetle'; const nb = mkBug(k, i); if (nb) bugs.push(nb); });
      rats = tunnels.length ? Array.from({ length: Math.min(4, tunnels.length * 2) }, (_, i) => ({ t: tunnels[i % tunnels.length], s: U.rand(0, tunnels[i % tunnels.length].len), dir: i % 2 ? 1 : -1, sp: U.rand(55, 80), state: 'run', wait: 0, col: ['#8a8a92', '#c8b8a8', '#5a4a3a', '#e8e0d8'][i % 4], said: 0 })) : [];
    }
    // the stick insect prefers driftwood when there is some
    const stk = bugs.find((b) => b.kind === 'stick'); if (stk && branches.length) { stk.line = U.pick(branches).line; stk.s = U.rand(5, stk.line.len - 5); }
    // frogs, springtails and the glass snail are re-seated whenever the layout changes
    const fl = walkLines().filter((l) => l.kind !== 'branch' && l.len > 60);
    if (!fl.length) frogs = [];
    else { const nF = E.w > 1600 ? 4 : 3; if (frogs.length !== nF) frogs = Array.from({ length: nF }, (_, i) => ({ col: FROG[i % FROG.length], dir: i % 2 ? -1 : 1, said: 0, croak: 0, ph: Math.random() * 6, soakCd: 15 + i * 25 }));
      for (const f of frogs) { f.line = U.pick(fl); f.s = U.rand(10, f.line.len - 10); f.state = 'sit'; f.hop = null; f.tg = null; f.wantDish = null; f.t = U.rand(1, 4); } }
    const sl = walkLines(); springs = sl.length ? Array.from({ length: Math.round(E.w / 40) }, () => { const l = U.pick(sl); return { line: l, s: Math.random() * l.len, t: Math.random() * 3, hop: null }; }) : [];
    const sp = snailPath(); snail = sp ? { ...sp, y: snail && snail.x === sp.x ? U.clamp(snail.y, sp.yt, sp.yb) : U.lerp(sp.yb, sp.yt, 0.2 + Math.random() * 0.5), dir: snail ? snail.dir : -1, state: 'crawl', t: 0, trail: snail && snail.x === sp.x ? snail.trail : [], ext: 1, said: 0, wob: 0 } : null;
    spiders = []; webs.forEach((w, i) => spiders.push({ web: w, x: w.cx, y: w.cy, state: 'spin', t: 0, drop: null }));
    if (!spiders.length && drops.length) spiders.push({ web: null, x: drops[0].x, y: 8, state: 'idle', t: 2, drop: null });
    shells = shells.filter(() => false); crumbs = []; pellets = []; version = terrain.version;
  }

  // ------------------------------------------------------------ events
  function say(x, y, lines2, d = 3) { if (quipCool > 0) return; E.say(x, y, U.pick(lines2), d); quipCool = 4.5; }
  function fire(k) {
    if (k === 'crumb') { const bs = bugs.filter((b) => b.kind === 'beetle' && b.state === 'walk'); for (const b of bs) { const mate = bs.find((q) => q !== b && q.line === b.line); if (!mate) continue; const s = (b.s + mate.s) / 2; crumbs.push({ line: b.line, s, t: 0, bugs: [b, mate] }); for (const q of [b, mate]) { q.state = 'crumb'; q.target = s; q.t = 0; } const p = at(b.line, s); say(p.x, p.y - 20, ['That crumb has my name on it!', 'Finders keepers, shiny-pants.', 'I saw it first. I have six witnesses. They are my legs.']); return; } fire('roll'); }
    if (k === 'roll') { const p = U.pick(bugs.filter((b) => b.kind === 'pill' && b.state === 'walk')); if (!p) return; p.state = 'roll'; p.t = 0; const q = at(p.line, p.s); if (p.line.kind === 'decor') { p.dir = p.s < p.line.len / 2 ? -1 : 1; } else if (p.line.kind === 'branch') { p.dir = at(p.line, 0).y > at(p.line, p.line.len).y ? -1 : 1; } else { p.dir = sy(q.x + 20) > sy(q.x - 20) ? 1 : -1; } say(q.x, q.y - 16, ['Wheee! I meant to do that.', 'Gravity, my old nemesis.', 'Tuck and roll! Mostly roll.']); }
    if (k === 'fly' && webs.length) { const ready = webs.filter((q) => q.prog >= 1), w = U.pick(ready.length ? ready : webs); const side = Math.random() < 0.5 ? -40 : E.w + 40; flies.push({ x: side, y: U.rand(40, E.h * 0.5), web: w, state: 'buzz', t: 0, ph: 0 }); }
    if (k === 'groom' && rats.length >= 2) { const t = U.pick(tunnels); const rs = rats.filter((q) => q.t === t).slice(0, 2); if (rs.length < 2) { rs.length = 0; rs.push(...rats.slice(0, 2)); for (const q of rs) q.t = t; } const cs = t.cum[Math.floor(t.cum.length / 2)]; rs.forEach((q, i) => { q.state = 'groom'; q.goal = cs + (i ? 14 : -14); q.wait = 7; }); say(t.chamber.x, t.chamber.y - 26, ['You missed a spot behind your ear.', 'Best friends groom together. It is the law.', 'Hold still, you have cheese in your whiskers.']); }
    if (k === 'moult') { const b = bugs.find((q) => q.kind === 'beetle' && q.state === 'walk') || bugs.find((q) => q.state === 'walk'); if (!b) return; b.state = 'moult'; b.t = 0; const p = at(b.line, b.s); say(p.x, p.y - 22, ['New me. Same appetite.', 'Excuse me, I am changing.', 'This shell was so last season.'], 3.2); }
    if (k === 'feed') { let x = E.w * U.rand(0.3, 0.7); for (let q = 0; q < 12 && iconBoxHit(x - 60, 0, x + 60, 150, 10); q++) x = E.w * U.rand(0.1, 0.9); hand = { x, t: 0, dur: 5.5 }; for (const b of bugs) b.hype = 12; for (const r of rats) { r.state = 'run'; r.hype = 12; } say(x, 170, ['Dinner time! Everybody act natural!', 'The Giant Hand provides!', 'Crickets! CRICKETS! This is not a drill!'], 3); }
    if (k === 'croak' && frogs.length) { const f = U.pick(frogs.filter((q) => !q.hop && !q.tg)); if (!f) return; f.croak = 1.3; f.t = Math.max(f.t, 1.8); const p = at(f.line, f.s); say(p.x, p.y - 32, ['I am tiny, toxic and frankly fabulous.', 'Ribbit is a cliché. I prefer a refined chirp.', 'Do not lick me. Read the label. There is a label.']); const o = frogs.find((q) => q !== f); if (o) o.answer = 2.4; }
    if (k === 'snail' && snail) say(snail.x, snail.y - 56, ['Top speed: one icon per hour. Please do not tailgate.', 'I have been on this pane since Tuesday. Worth it.', 'Yes, you can see my foot. No, you may not comment.']);
    if (k === 'spores' && glows.length) { sporeT = 11; say(E.w / 2, 80, ['The mushrooms are doing the sparkly thing again!', 'Spore season! Nobody sneeze.', 'Is it a rave? It is a rave. A tiny fungal rave.'], 3.2); }
    if (k === 'cat' && !kitty && !startKitty()) kittyWant = 30; // not possible right now (icons still arriving / no room): keep trying for a while
    if (k === 'mist') { mist = { t: 0, dur: 9 }; if (!fog) { fog = document.createElement('canvas'); fog.width = Math.ceil(E.w / 8); fog.height = Math.ceil(E.h / 8); fogG = fog.getContext('2d'); fogG.clearRect(0, 0, fog.width, fog.height); fog.a = 0; } say(E.w / 2, 60, ['Is it raining? Indoors? Again?', 'Ah, the weekly spa treatment.', 'Somebody fogged up my view of the human.'], 3); }
  }

  // ------------------------------------------------------------ update
  function update(dt) {
    cyc += dt;
    if (bgKey !== E.w + 'x' + E.h) makeBg();
    terrain.tick(); if (terrain.version !== version && lines.length) initLife();
    const t = E.time, m = E.mouse; quipCool -= dt;
    const lens = m.power > 0.3 ? { x: m.x, y: m.y } : null;
    tinyT -= dt; if (tinyT < 0) { tinyT = U.rand(5, 9); fire(U.pick(['crumb', 'roll', 'fly', 'groom', 'crumb', 'croak', 'snail', 'croak'])); }
    updKitty(dt);
    bigT -= dt; if (bigT < 0 && !hand && !mist && !kitty) { bigT = U.rand(50, 90); fire(U.pick(['moult', 'feed', 'mist', 'spores', 'cat', 'cat'])); }
    // bugs
    for (const b of bugs) {
      b.said -= dt; b.jc = (b.jc || 0) - dt; if (b.lastDir != null && b.lastDir !== b.dir && b.state === 'walk') b.wait = Math.max(b.wait || 0, 0.35); b.lastDir = b.dir; /* stop, turn round, then go */ b.hype = Math.max(0, (b.hype || 0) - dt); const p = at(b.line, b.s); b.x = p.x; b.y = p.y; b.a = p.a;
      const near = lens && Math.hypot(lens.x - p.x, lens.y - p.y) < 110;
      if (b.fall) { b.fall.vy += 600 * dt; b.fall.x += b.fall.vx * dt; const ny = b.fall.y + b.fall.vy * dt, hitL = landOn(b.fall.x, b.fall.y, ny); b.fall.y = ny; b.x = b.fall.x; b.y = b.fall.y; if (hitL) { b.line = hitL.l; b.s = hitL.s; b.fall = null; b.state = b.kind === 'pill' ? 'roll' : 'walk'; b.t = 1.6; b.wait = 0.8; } else if (ny > E.h + 30) { const ls = walkLines(); b.line = U.pick(ls); b.s = U.rand(4, Math.max(5, b.line.len - 4)); b.fall = null; b.state = 'walk'; } continue; }
      if (freeze > 0 && b.state === 'walk' && !b.fall) continue; // the cat is watching: nobody move
      if (b.state === 'moult') { b.t += dt; if (b.t > 7) { shells.push({ x: p.x, y: p.y, a: p.a, dir: b.dir, c: b.c, t: 0 }); b.state = 'walk'; b.fresh = 1; } continue; }
      b.fresh = Math.max(0, (b.fresh || 0) - dt / 10);
      if (b.state === 'roll') { b.t += dt; b.s += b.dir * 46 * dt; if (b.s <= 0 || b.s >= b.line.len) { if (b.line.kind === 'decor') { const q = at(b.line, U.clamp(b.s, 0, b.line.len)), fx = q.x + b.dir * 6, drop = landOn(fx + b.dir * 30, q.y + 2, E.h + 40), ly = drop ? drop.y : E.h; if (!iconBoxHit(Math.min(fx, fx + b.dir * 50) - 12, q.y - 16, Math.max(fx, fx + b.dir * 50) + 12, ly, 4)) { b.fall = { x: fx, y: q.y + 1, vx: b.dir * 40, vy: 0 }; continue; } } b.s = U.clamp(b.s, 0, b.line.len); if (b.line.kind === 'branch') { b.state = 'walk'; b.wait = 1; continue; } b.dir *= -1; } if (b.t > 2.6) { b.state = 'walk'; b.wait = 1; } continue; }
      if (b.kind === 'pill' && near && b.state === 'walk') { b.state = 'curl'; b.t = 0; if (Math.random() < 0.3) say(p.x, p.y - 16, ['Nobody here but us pebbles.', 'I am a rock. Rocks are not interesting.']); }
      if (b.state === 'curl') { b.t += dt; if (!near && b.t > 1.5) b.state = 'walk'; continue; }
      if (b.state === 'crumb') { const c = crumbs.find((q) => q.bugs.includes(b)); if (!c) { b.state = 'walk'; continue; } const d = c.s - b.s; if (Math.abs(d) > 12) { b.dir = Math.sign(d); b.s += b.dir * 30 * dt; } else { b.dir = Math.sign(d) || b.dir; b.chew = 0.5 + Math.sin(t * 14 + b.ph) * 0.5; } c.t += dt / 2; if (c.t > 4) { crumbs.splice(crumbs.indexOf(c), 1); for (const q of c.bugs) q.state = 'walk'; say(p.x, p.y - 18, ['Victory! Crumbs for one.', 'We will split it. I get the crumb, you get the memory.']); } continue; }
      if (b.kind === 'mantis') { continue; }
      if (b.kind === 'iso' && near) continue; // freezes under the glass
      let sp = b.sp * (b.hype > 0 ? 2.2 : 1);
      if (near && b.kind === 'beetle') { const away = Math.sign(p.x - lens.x) || 1; b.dir = Math.abs(Math.cos(p.a)) > 0.3 ? away * Math.sign(Math.cos(p.a)) : b.dir; sp *= 2.4; }
      // go for food: pellets / crickets on the same line
      const food = [...pellets.filter((q) => q.line === b.line && q.landed), ...crickets.filter((q) => q.line === b.line && q.landed)].sort((a, c) => Math.abs(a.s - b.s) - Math.abs(c.s - b.s))[0];
      if (food && b.kind !== 'stick') { const d = food.s - b.s; if (Math.abs(d) < 8) { food.bites = (food.bites || 0) + dt; if (food.bites > 2.5) food.gone = true; continue; } b.dir = Math.sign(d); sp *= 1.6; }
      if (b.wait > 0) { b.wait -= dt; continue; }
      const s0 = b.s; b.s += b.dir * sp * dt; if (cross(b, s0)) continue; if (b.s < 3 || b.s > b.line.len - 3) { b.s = U.clamp(b.s, 3, b.line.len - 3); b.dir *= -1; b.wait = U.rand(0.3, 1.5); }
      if (Math.random() < dt * 0.15) { b.wait = U.rand(0.6, 2.5); if (Math.random() < 0.4) b.dir *= -1; }
      if (b.said < 0 && quipCool < 0 && Math.random() < dt * 0.03) { b.said = 25; say(p.x, p.y - 18, b.kind === 'beetle' ? ['I polish my shell every morning. It shows.', 'Is that a giant eye? Rude, honestly.', 'I am not lost, I am foraging with style.'] : b.kind === 'stick' ? ['I am a twig. Carry on.', 'Moving slowly is a lifestyle choice.'] : b.kind === 'iso' ? ['Yes, I glow. No, you cannot borrow it.', 'I am basically a tiny nightlight with legs.'] : ['Rolling is cheaper than therapy.', 'I have fourteen legs and zero plans.']); }
    }
    // legs only move while the bug actually moves (no moonwalking), and it turns round smoothly instead of snapping
    for (const b of bugs) { const mv = b.ps != null && Math.abs(b.s - b.ps) > 0.01 && !b.fall; b.moving = mv; if (mv) b.ph += dt * 11; b.ps = b.s; if (b.face == null) b.face = b.dir; b.face += (b.dir - b.face) * Math.min(1, dt * 9); }
    for (let i = shells.length - 1; i >= 0; i--) { shells[i].t += dt; if (shells[i].t > 25) shells.splice(i, 1); }
    // rats in the tunnels; at an opening they nibble the seed pile
    for (const r of rats) { r.said -= dt; if (!r.t) continue; const T = r.t;
      if (r.state === 'groom') { const d = r.goal - r.s; if (Math.abs(d) > 2) r.s += Math.sign(d) * 60 * dt; else { r.wait -= dt; if (r.wait < 0) r.state = 'run'; } continue; }
      if (r.state === 'nibble') { r.wait -= dt; if (r.wait < 0) { r.state = 'run'; r.dir *= -1; } continue; }
      r.s += r.dir * r.sp * (r.hype > 0 ? 1.6 : 1) * dt; r.hype = Math.max(0, (r.hype || 0) - dt);
      if (r.s <= 0 || r.s >= T.len) { r.s = U.clamp(r.s, 0, T.len); r.state = 'nibble'; r.wait = U.rand(2, 5); if (r.said < 0 && quipCool < 0 && Math.random() < 0.3) { const q = at(T, r.s); r.said = 20; say(q.x, q.y - 18, ['Seeds again? I ordered the cheese platter.', 'Just one more seed. Then six more.', 'This tunnel is rent-controlled, you know.']); } }
      else if (Math.random() < dt * 0.1) r.dir *= -1; }
    // spiders: spin webs, sit, sometimes drop down on a thread from the lid
    for (const s of spiders) { s.t -= dt;
      if (s.web) { if (s.web.prog < 1) s.web.prog = Math.min(1, s.web.prog + dt / 12); const target = s.target || [s.web.cx, s.web.cy]; s.x += (target[0] - s.x) * Math.min(1, dt * 3); s.y += (target[1] - s.y) * Math.min(1, dt * 3); if (s.target && Math.hypot(s.target[0] - s.x, s.target[1] - s.y) < 3 && s.wrap) { s.wrap -= dt; if (s.wrap <= 0) { s.target = null; s.wrap = 0; } } }
      else if (drops.length) { if (s.state === 'idle' && s.t < 0) { s.drop = U.pick(drops); s.x = s.drop.x; s.y = 8; s.state = 'down'; } if (s.state === 'down') { s.y += 40 * dt; if (s.y >= s.drop.L) { s.state = 'hang'; s.t = U.rand(3, 6); if (Math.random() < 0.4) say(s.x, s.y - 14, ['Just hanging around. As one does.', 'Do not mind me, I am inspecting the ceiling.']); } } else if (s.state === 'hang' && s.t < 0) s.state = 'up'; else if (s.state === 'up') { s.y -= 30 * dt; if (s.y <= 8) { s.state = 'idle'; s.t = U.rand(6, 14); } } } }
    // flies buzz around; one blunders into a web
    flyT -= dt; if (flyT < 0) { flyT = U.rand(5, 10); if (flies.length < 3) flies.push({ x: Math.random() < 0.5 ? -30 : E.w + 30, y: U.rand(40, E.h * 0.6), web: null, state: 'buzz', t: 0, ph: 0, life: U.rand(8, 14) }); }
    for (let i = flies.length - 1; i >= 0; i--) { const f = flies[i]; if (f.gone) { flies.splice(i, 1); continue; } f.t += dt; f.ph += dt * 40;
      if (f.state === 'buzz') { const tx = f.web ? f.web.cx + 20 : E.w / 2 + Math.sin(f.t * 0.7) * E.w * 0.4, ty = f.web ? f.web.cy + 10 : E.h * 0.35 + Math.cos(f.t * 0.9) * E.h * 0.2; const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1; f.x += dx / d * 110 * dt + Math.sin(f.t * 13) * 40 * dt; f.y += dy / d * 110 * dt + Math.cos(f.t * 11) * 40 * dt;
        if (f.web && d < 14) { f.state = 'stuck'; f.web.stuck.push(f); const sp = spiders.find((s) => s.web === f.web); if (sp) { sp.target = [f.x, f.y]; sp.wrap = 3; } say(f.x, f.y - 16, ['Dinner is served. It even delivered itself.', 'Ah, a fly. Right on schedule.'], 2.6); }
        if (!f.web && f.t > f.life) { f.x += (f.x < E.w / 2 ? -1 : 1) * 160 * dt; if (f.x < -40 || f.x > E.w + 40) flies.splice(i, 1); } }
      else if (f.state === 'stuck') { f.wrapped = Math.min(1, (f.wrapped || 0) + dt / 4); if (f.t > 40) { flies.splice(i, 1); f.web.stuck = f.web.stuck.filter((q) => q !== f); } } }
    // the feeding hand drops crickets, crickets hop until eaten
    if (hand) { hand.t += dt; if (hand.t > 1.2 && hand.t < 2.6 && Math.random() < dt * 8) { const x = hand.x + U.rand(-30, 30); crickets.push({ x, y: 120, vx: U.rand(-40, 40), vy: 0, line: null, s: 0, landed: false, hop: U.rand(0.5, 1.5) }); } if (hand.t > hand.dur) hand = null; }
    for (let i = crickets.length - 1; i >= 0; i--) { const c = crickets[i]; if (c.gone) { crickets.splice(i, 1); continue; }
      if (!c.landed) { c.vy += 500 * dt; c.x = U.clamp(c.x + c.vx * dt, 8, E.w - 8); const ny = c.y + c.vy * dt; const hitL = landOn(c.x, c.y, ny); c.y = ny; if (hitL) { c.landed = true; c.line = hitL.l; c.s = hitL.s; } }
      else if (c.hopT != null) { c.hopT += dt / 0.42; const u = Math.min(1, c.hopT); c.s = U.lerp(c.h0, c.h1, u); const p = at(c.line, c.s); c.x = p.x; c.y = p.y - Math.sin(u * Math.PI) * 24; if (u >= 1) c.hopT = null; }
      else { c.hop -= dt; const p = at(c.line, c.s); c.x = p.x; c.y = p.y; if (c.hop < 0) { c.hop = U.rand(0.7, 1.8); c.h0 = c.s; c.h1 = U.clamp(c.s + (Math.random() < 0.5 ? -1 : 1) * U.rand(18, 55), 2, c.line.len - 2); c.dir = Math.sign(c.h1 - c.h0) || 1; c.hopT = 0; } } }
    for (let i = pellets.length - 1; i >= 0; i--) { const p = pellets[i]; if (p.gone) { pellets.splice(i, 1); continue; } if (!p.landed) { p.vy += 500 * dt; const ny = p.y + p.vy * dt; const hitL = landOn(p.x, p.y, ny); p.y = ny; if (hitL) { p.landed = true; p.line = hitL.l; p.s = hitL.s; const q = at(p.line, p.s); p.x = q.x; p.y = q.y; } if (p.y > E.h + 20) pellets.splice(i, 1); } else { p.age = (p.age || 0) + dt; if (p.age > 40) p.gone = true; } }
    // mantis strikes at nearby crickets / flies
    for (const b of bugs) if (b.kind === 'mantis') { const p = at(b.line, b.line.len); b.x = p.x; b.y = p.y; b.strike = Math.max(0, (b.strike || 0) - dt * 3); const prey = [...crickets.filter((c) => !c.gone), ...flies.filter((f) => f.state === 'buzz')].find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 60); if (prey && b.strike <= 0) { b.strike = 1; prey.gone = true; say(p.x, p.y - 30, ['Snack acquired. Elegantly.', 'I did not pray for that, but thank you.']); } }
    updateFrogs(dt, lens);
    // the snail on the glass: crawls up its column, rests, crawls back; hides from the magnifier
    if (snail) { const S = snail; S.t -= dt; S.said -= dt; const near = lens && Math.hypot(lens.x - S.x, lens.y - S.y) < 90;
      if (near && S.state === 'crawl') { S.state = 'hide'; S.t = 3; }
      if (S.state === 'crawl') { S.y += S.dir * 6 * dt; S.wob = Math.sin(S.y * 0.025) * 4; const last = S.trail[S.trail.length - 1]; if (!last || Math.abs(last[1] - (S.y - S.dir * 12)) > 4) S.trail.push([S.x + S.wob, S.y - S.dir * 12, E.time]);
        if ((S.dir < 0 && S.y <= S.yt) || (S.dir > 0 && S.y >= S.yb)) { S.state = 'rest'; S.t = U.rand(12, 25); } }
      else if (S.t < 0 && !near) { if (S.state === 'rest') S.dir *= -1; S.state = 'crawl'; }
      S.ext += ((S.state === 'crawl' ? 1 : 0) - S.ext) * Math.min(1, dt * (S.state === 'hide' ? 8 : 1.5));
      while (S.trail.length && E.time - S.trail[0][2] > 120) S.trail.shift(); }
    // springtails: specks that ping about on every surface, faster under the magnifier
    for (const p of springs) { if (p.hop) { p.hop.u += dt / 0.22; if (p.hop.u >= 1) { p.s = p.hop.s1; p.hop = null; } continue; } p.t -= dt; if (lens) { const q = at(p.line, p.s); if (Math.hypot(lens.x - q.x, lens.y - q.y) < 100) p.t -= dt * 6; }
      if (p.t < 0) { p.t = U.rand(0.8, 5); p.hop = { s1: U.clamp(p.s + U.rand(-18, 18), 0, p.line.len), u: 0, h: U.rand(5, 12) }; } }
    // spore bursts from the glowing mushrooms; they settle before reaching an icon
    if (sporeT > 0) { sporeT -= dt; for (let k = 0; k < 3; k++) if (glows.length && spores.length < 220 && Math.random() < dt * 22) { const [gx, gy] = U.pick(glows); spores.push({ x: gx + U.rand(-3, 3), y: gy - 2, vx: U.rand(-6, 6), vy: -U.rand(10, 26), t: 0, life: U.rand(5, 10), ph: Math.random() * 6 }); } }
    for (let i = spores.length - 1; i >= 0; i--) { const p = spores[i]; p.t += dt; p.x += (p.vx + Math.sin(p.t * 1.5 + p.ph) * 10) * dt; p.y += p.vy * dt; if (iconBoxHit(p.x - 3, p.y - 3, p.x + 3, p.y + 3, 22)) p.life = Math.min(p.life, p.t + 0.25); if (p.t > p.life || p.y < 10 || iconBoxHit(p.x - 3, p.y - 3, p.x + 3, p.y + 3, 8)) spores.splice(i, 1); }
    // warm floating dust/pollen motes catching the tank lamp + occasional condensation droplets trickling down the glass
    if (!motes.length) motes = Array.from({ length: Math.max(18, Math.round(E.w / 65)) }, () => ({ x: Math.random() * E.w, y: Math.random() * (E.h - 100), vx: U.rand(-5, 5), vy: U.rand(-3, 4), r: U.rand(0.9, 2.2), ph: Math.random() * TAU, glow: Math.random() < 0.25 }));
    for (const mo of motes) { mo.x += (mo.vx + Math.sin(E.time * 0.6 + mo.ph) * 5) * dt; mo.y += (mo.vy + Math.cos(E.time * 0.5 + mo.ph) * 3) * dt; if (mo.x < 6) mo.x = E.w - 6; if (mo.x > E.w - 6) mo.x = 6; if (mo.y < 14) mo.y = E.h - 110; if (mo.y > E.h - 100) mo.y = 16; }
    if (glassDrops.length < 5 && Math.random() < dt * 0.35) { const gx = 20 + Math.random() * (E.w - 40); if (!iconBoxHit(gx - 8, 12, gx + 8, 90, 6)) glassDrops.push({ x: gx, y: 12 + Math.random() * 60, vy: U.rand(12, 26), r: U.rand(1.8, 3.2), trail: [] }); }
    for (let i = glassDrops.length - 1; i >= 0; i--) { const gd = glassDrops[i]; gd.y += gd.vy * dt; gd.x += Math.sin(gd.y * 0.06) * 4 * dt; gd.vy = Math.min(48, gd.vy + 6 * dt); if (!gd.trail.length || gd.y - gd.trail[gd.trail.length - 1][1] > 5) gd.trail.push([gd.x, gd.y]); if (gd.trail.length > 18) gd.trail.shift(); if (gd.y > sy(gd.x) - 8) glassDrops.splice(i, 1); }
    if (mist) { mist.t += dt; if (mist.t > mist.dur + 14) mist = null; }
    if (fog) { const tgt = mist && mist.t < mist.dur ? 0.3 : 0; fog.a += (tgt - fog.a) * Math.min(1, dt * (tgt > fog.a ? 0.6 : 0.12)); fogG.globalCompositeOperation = 'source-over'; fogG.fillStyle = `rgba(235,240,245,${dt * 0.2})`; fogG.fillRect(0, 0, fog.width, fog.height); if (lens) { fogG.globalCompositeOperation = 'destination-out'; fogG.beginPath(); fogG.arc(lens.x / 8, lens.y / 8, 7, 0, TAU); fogG.fill(); } if (!mist && fog.a < 0.005) { fog.width = 0; fog = null; } }
  }
  // dart frogs: sit and breathe, hop along walk lines (and across junctions), croak, soak in the dish, snap prey
  const FQ = { tongue: ['Fly? Gone. Reflexes? Legendary.', 'That fly wandered into the wrong neighbourhood.', 'Snack acquired. Tongue retracted. Smug mode on.'], soak: ['Ahh, the hot tub. Well, the lukewarm tub.', 'Do not mind me, I am hydrating my entire skin.', 'Spa day. Please hold my calls.'], lens: ['Do I have something on my face? Besides my face?', 'Closer. Admire the colours. Do not touch.'], answer: ['Chirp received. Chirping back. Very important chirp.', 'Inside voice, please. The beetles are napping.', 'Fabulous, yes. Humble, no.'] };
  function updateFrogs(dt, lens) {
    for (const f of frogs) { f.said -= dt; f.croak = Math.max(0, f.croak - dt); f.soakCd -= dt; f.t -= dt;
      if (f.answer != null) { f.answer -= dt; if (f.answer < 0 && !f.hop) { f.answer = null; f.croak = 1.3; const q = at(f.line, f.s); E.say(q.x, q.y - 32, U.pick(FQ.answer), 2.6); } }
      if (f.hop) { const H2 = f.hop; H2.u += dt / H2.dur; if (H2.u >= 1) { f.line = H2.l1; f.s = H2.s1; f.hop = null; f.t = U.rand(1.2, 4.5);
          if (f.wantDish && dish && f.line.kind === 'surface') { const sd = sAtX(f.line, dish.x); if (sd != null && Math.abs(sd - f.s) < 14) { f.state = 'soak'; f.t = U.rand(7, 13); f.wantDish = null; f.soakCd = 70; if (f.said < 0) { f.said = 20; say(dish.x, dish.y - 44, FQ.soak); } } } }
        continue; }
      if (f.tg) { f.tg.t += dt; if (f.tg.t > 0.14 && !f.tg.done) { f.tg.done = true; f.tg.prey.gone = true; if (f.said < 0) { f.said = 15; const q = at(f.line, f.s); say(q.x, q.y - 32, FQ.tongue); } } if (f.tg.t > 0.36) f.tg = null; continue; }
      const p = at(f.line, f.s), mx = p.x + f.dir * 14, my = p.y - 13;
      const prey = [...flies.filter((q) => q.state === 'buzz' && !q.gone), ...crickets.filter((q) => !q.gone && q.landed)].find((q) => Math.hypot(q.x - mx, q.y - my) < 90 && !iconBoxHit(Math.min(q.x, mx) - 2, Math.min(q.y, my) - 2, Math.max(q.x, mx) + 2, Math.max(q.y, my) + 2, 0));
      if (prey) { f.dir = Math.sign(prey.x - p.x) || f.dir; if (f.state === 'soak') f.state = 'sit'; f.tg = { t: 0, prey, x: prey.x, y: prey.y }; continue; }
      if (lens && Math.hypot(lens.x - p.x, lens.y - p.y) < 120) { f.dir = Math.sign(lens.x - p.x) || f.dir; f.t = Math.max(f.t, 0.8); if (f.said < 0 && quipCool < 0 && Math.random() < dt * 0.4) { f.said = 25; say(p.x, p.y - 32, FQ.lens); } continue; }
      if (f.state === 'soak') { if (f.t < 0) { f.state = 'sit'; f.t = 1; } continue; }
      if (f.t > 0) continue;
      if (Math.random() < 0.15) { f.croak = 1.2; f.t = 1.8; continue; }
      planHop(f);
    }
  }
  function planHop(f) {
    let l1 = f.line, s1;
    const js = junctions.filter((j) => (j.a === f.line && Math.abs(j.sa - f.s) < 70) || (j.b === f.line && Math.abs(j.sb - f.s) < 70));
    if (js.length && Math.random() < 0.35) { const j = U.pick(js), mine = j.a === f.line, os = mine ? j.sb : j.sa; l1 = mine ? j.b : j.a; s1 = U.clamp(os + (os < 1 ? 1 : os > l1.len - 1 ? -1 : (Math.random() < 0.5 ? 1 : -1)) * U.rand(14, 30), 4, l1.len - 4); }
    else if (dish && f.soakCd < 0 && f.line.kind === 'surface' && sAtX(f.line, dish.x) != null && Math.random() < 0.5) { const sd = sAtX(f.line, dish.x), d = sd - f.s; f.wantDish = 1; s1 = Math.abs(d) < 70 ? sd : f.s + Math.sign(d) * U.rand(40, 70); }
    else { let d = (Math.random() < 0.7 ? f.dir : -f.dir) * U.rand(28, 75); if (f.s + d < 4 || f.s + d > f.line.len - 4) d = -d; s1 = U.clamp(f.s + d, 4, f.line.len - 4); }
    const a = at(f.line, f.s), b = at(l1, s1); if (Math.hypot(b.x - a.x, b.y - a.y) < 4) { f.t = 1; return; }
    let h = 28; const hx = (a.x + b.x) / 2, hy = Math.min(a.y, b.y); while (h > 2 && iconBoxHit(hx - 18, hy - 26 - h, hx + 18, hy - h, 2)) h -= 4;
    f.dir = Math.sign(b.x - a.x) || f.dir; f.hop = { l0: f.line, s0: f.s, l1, s1, u: 0, dur: 0.35 + Math.hypot(b.x - a.x, b.y - a.y) / 300, h: Math.max(2, h) };
  }
  // first walk line crossed when falling from y0 to y1 at x
  function landOn(x, y0, y1) {
    let best = null;
    for (const l of lines) { if (l.kind !== 'surface' && l.kind !== 'decor') continue; const P = l.pts; if (x < P[0][0] || x > P[P.length - 1][0]) continue; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i], u = (x - a[0]) / ((b[0] - a[0]) || 1), ly = U.lerp(a[1], b[1], u); if (ly >= y0 - 1 && ly <= y1 + 1 && (!best || ly < best.y)) best = { l, s: l.cum[i - 1] + u * (l.cum[i] - l.cum[i - 1]), y: ly }; }
    return best;
  }

  // ------------------------------------------------------------ draw
  function drawBug(g, b, t) {
    const x = b.x, y = b.y, d = b.dir, fc = b.face == null ? d : b.face; g.save(); g.translate(x, y); g.rotate(b.a || 0); g.scale(1.5 * (Math.abs(fc) < 0.15 ? (fc < 0 ? -0.15 : 0.15) : fc), 1.5);
    const fresh = b.fresh || 0;
    if (b.kind === 'beetle') { const moult = b.state === 'moult' ? b.t / 7 : 0; const step = b.moving ? Math.sin(b.ph) * 2 : 0; g.strokeStyle = '#1a1410'; g.lineWidth = 1.2; for (const k of [-5, 0, 5]) { g.beginPath(); g.moveTo(k, -4); g.lineTo(k + step * (k ? 1 : -1), 0); g.stroke(); } const gr = g.createLinearGradient(-9, -12, 6, -2); gr.addColorStop(0, b.c[1]); gr.addColorStop(1, b.c[0]); g.fillStyle = gr; g.globalAlpha = 1 - fresh * 0.4; g.beginPath(); g.ellipse(-1, -7, 9, 6, 0, Math.PI, TAU); g.fill(); g.fillStyle = '#1a1410'; g.beginPath(); g.ellipse(-1, -4, 9, 2.5, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; U.ellipse(g, -4, -10, 3, 1.4, -0.3); g.fill(); g.fillStyle = '#1a1410'; U.circle(g, 8.5, -5.5, 3); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(10, -7); g.lineTo(14, -11); g.moveTo(10, -6); g.lineTo(15, -8); g.stroke(); g.globalAlpha = 1;
      if (moult > 0) { g.strokeStyle = '#fff6c8'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, -13); g.lineTo(-1 + Math.sin(t * 30) * 0.5, -7); g.stroke(); if (moult > 0.4) { g.fillStyle = `rgba(250,240,220,${(moult - 0.4) * 1.6})`; g.beginPath(); g.ellipse(-1 + (moult - 0.4) * 14, -9, 7, 5, 0, Math.PI, TAU); g.fill(); } } }
    else if (b.kind === 'pill') { if (b.state === 'curl' || b.state === 'roll' || b.fall) { g.rotate((b.state === 'roll' || b.fall ? t * 10 * d : 0)); g.fillStyle = '#6a6a78'; U.circle(g, 0, -6, 6); g.fill(); g.strokeStyle = '#4a4a56'; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.beginPath(); g.arc(0, -6, 6, k * 0.9 - 0.3, k * 0.9 + 0.3); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.35)'; U.circle(g, -2, -8.5, 1.6); g.fill(); }
      else { g.fillStyle = '#6a6a78'; g.beginPath(); g.ellipse(0, -3.5, 8, 4.2, 0, Math.PI, TAU); g.fill(); g.strokeStyle = '#4a4a56'; g.lineWidth = 1; for (let k = -5; k <= 5; k += 2.5) { g.beginPath(); g.moveTo(k, -7.5); g.lineTo(k, -3.5); g.stroke(); } g.strokeStyle = '#2a2a30'; g.lineWidth = 0.8; for (let k = -6; k <= 6; k += 3) { g.beginPath(); g.moveTo(k, -3); g.lineTo(k + (b.moving ? Math.sin(b.ph + k) * 1.5 : 0), 0); g.stroke(); } } }
    else if (b.kind === 'iso') { U.glow(g, 0, -4, 18, 'rgba(90,240,220,A)', 0.55 + Math.sin(t * 2 + b.ph) * 0.15); g.fillStyle = '#5ae8d8'; g.beginPath(); g.ellipse(0, -3, 9, 3.6, 0, Math.PI, TAU); g.fill(); g.strokeStyle = 'rgba(20,80,90,.7)'; g.lineWidth = 0.8; for (let k = -6; k <= 6; k += 2) { g.beginPath(); g.moveTo(k, -6.4); g.lineTo(k, -3); g.stroke(); } g.strokeStyle = '#3ab8a8'; g.beginPath(); g.moveTo(9, -4); g.lineTo(13, -8); g.moveTo(-9, -3); g.lineTo(-12, -6); g.stroke(); }
    else if (b.kind === 'stick') { g.rotate(-Math.PI / 2 * 0); g.strokeStyle = '#7a8a3a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, -3); g.lineTo(16, -3); g.stroke(); g.lineWidth = 1; const sw = Math.sin(t * 1.4 + b.ph) * 1.5; for (const [k, s] of [[-10, 1], [0, -1], [9, 1]]) { g.beginPath(); g.moveTo(k, -3); g.lineTo(k - 5 + sw, 2); g.moveTo(k, -3); g.lineTo(k + 5 - sw, 2); g.stroke(); } g.beginPath(); g.moveTo(16, -3); g.lineTo(26, -9); g.stroke(); }
    else if (b.kind === 'mantis') { g.restore(); g.save(); g.translate(x, y); g.scale(1.5, 1.5); const sway = Math.sin(t * 1.2 + b.ph) * 0.12, look = E.mouse.power > 0.3 ? U.clamp((E.mouse.x - x) / 200, -1, 1) : 0, st = b.strike || 0; g.rotate(sway); g.fillStyle = '#6ad04a'; g.beginPath(); g.ellipse(0, -14, 4, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#8ae06a'; g.beginPath(); g.ellipse(look * 2, -30, 5, 4, 0, 0, TAU); g.fill(); g.fillStyle = '#e8ff8a'; U.circle(g, look * 2 - 3, -31, 1.8); g.fill(); U.circle(g, look * 2 + 3, -31, 1.8); g.fill(); g.strokeStyle = '#4ab03a'; g.lineWidth = 2; g.lineCap = 'round'; const reach = 6 + st * 14; g.beginPath(); g.moveTo(0, -24); g.lineTo(look * 4 + reach * 0.6, -20 - reach * 0.4); g.lineTo(look * 6 + reach, -26 + st * 4); g.stroke(); g.beginPath(); g.moveTo(0, -22); g.lineTo(-reach * 0.4, -16); g.lineTo(-reach * 0.2 - 4, -22); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, -6); g.lineTo(-7, 2); g.moveTo(1, -6); g.lineTo(7, 2); g.stroke(); }
    g.restore();
  }
  function drawRat(g, r, t) { if (!r.t) return; const p = at(r.t, r.s), mv = r.ps != null ? r.s - r.ps : 0; r.ps = r.s;
    if (Math.abs(mv) > 0.02) r.face = mv > 0 ? 1 : -1; else if (r.face == null) r.face = r.dir; const moving = Math.abs(mv) > 0.02;
    g.save(); g.translate(p.x, p.y); g.rotate(Math.abs(p.a) > 1.2 && Math.abs(p.a) < 1.95 ? p.a * 0.35 : p.a); if (r.face < 0) g.scale(-1, 1); g.scale(1.3, 1.3);
    const step = moving ? Math.sin(t * 26 + r.s * 0.3) : 0, bob = moving ? Math.abs(step) * 0.8 : 0, sniff = moving ? 0 : Math.sin(t * 14) * 0.6;
    g.lineCap = 'round'; g.strokeStyle = '#d4949c'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-9, -4); g.quadraticCurveTo(-18, -1 + Math.sin(t * 5 + r.s) * 2, -27, -4 + Math.sin(t * 3) * 2); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(-26, -4 + Math.sin(t * 3) * 2); g.lineTo(-31, -7); g.stroke();
    g.fillStyle = '#e8aab0'; for (const [fx, ph] of [[-5, 1], [5, -1]]) { U.ellipse(g, fx + step * 1.6 * ph, -0.6, 2, 1); g.fill(); }
    g.fillStyle = r.col; g.beginPath(); g.moveTo(-11, -3); g.bezierCurveTo(-13, -13 - bob, 2, -15 - bob, 7, -10 - bob); g.quadraticCurveTo(13, -9 - bob, 16 + sniff, -5.5); g.quadraticCurveTo(11, -2.2, 4, -2); g.quadraticCurveTo(-6, -1.4, -11, -3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-1, -3.6, 8, 1.8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(-2, -11 - bob, 8, 2.6, -0.1, 0, TAU); g.fill();
    g.fillStyle = r.col; U.circle(g, 5, -12.5 - bob, 3.8); g.fill(); g.fillStyle = '#f0a8b4'; U.circle(g, 5.2, -12.3 - bob, 2.4); g.fill();
    g.fillStyle = '#1a1010'; U.circle(g, 10.4, -8.6 - bob, 1.35); g.fill(); g.fillStyle = '#fff'; U.circle(g, 10.8, -9.1 - bob, 0.45); g.fill();
    g.fillStyle = '#ff8a9a'; U.circle(g, 16 + sniff, -5.6, 1.4); g.fill(); g.strokeStyle = 'rgba(60,40,40,.45)'; g.lineWidth = 0.5; for (const dy of [-1.4, 0, 1.4]) { g.beginPath(); g.moveTo(15 + sniff, -5.4); g.lineTo(21 + sniff, -5.4 + dy * 2); g.stroke(); }
    g.restore(); }
  function drawWeb(g, w) {
    const [A, B, C] = w.pts, p = w.prog; g.strokeStyle = 'rgba(235,240,250,.55)'; g.lineWidth = 0.9;
    g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.closePath(); g.stroke();
    const n = 9; for (let k = 0; k < n * Math.min(1, p * 2); k++) { const u = k / n, e = u < 1 / 3 ? [A, B, u * 3] : u < 2 / 3 ? [B, C, (u - 1 / 3) * 3] : [C, A, (u - 2 / 3) * 3], ex = U.lerp(e[0][0], e[1][0], e[2]), ey = U.lerp(e[0][1], e[1][1], e[2]); g.beginPath(); g.moveTo(w.cx, w.cy); g.lineTo(ex, ey); g.stroke(); }
    if (p > 0.5) { const rings = Math.floor((p - 0.5) * 2 * 7); for (let r2 = 1; r2 <= rings; r2++) { const f = r2 / 8; g.beginPath(); for (const [i, P] of [A, B, C, A].entries()) { const x = U.lerp(w.cx, P[0], f), y = U.lerp(w.cy, P[1], f); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
  }
  function drawSpider(g, s0, t) { g.save(); g.translate(s0.x, s0.y); g.scale(1.4, 1.4); const s = { x: 0, y: 0 }, leg = Math.sin(t * 9) * 1.5; g.strokeStyle = '#1a1416'; g.lineWidth = 1.2; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(s.x, s.y); g.quadraticCurveTo(s.x + sd * 7, s.y - 6 + k * 3, s.x + sd * (10 + k), s.y - 2 + k * 3 + (k % 2 ? leg : -leg)); g.stroke(); } g.fillStyle = '#2a1e22'; U.circle(g, s.x, s.y + 3, 5); g.fill(); U.circle(g, s.x, s.y - 2, 3); g.fill(); g.fillStyle = '#e84a3a'; U.circle(g, s.x, s.y + 3, 1.6); g.fill(); g.restore(); }
  function drawFrog(g, f, t) {
    let x, y, a = 0, hopU = -1; const soak = f.state === 'soak' && dish && !f.hop;
    if (f.hop) { const H2 = f.hop, u = Math.min(1, H2.u), A = at(H2.l0, H2.s0), B = at(H2.l1, H2.s1); x = U.lerp(A.x, B.x, u); y = U.lerp(A.y, B.y, u) - Math.sin(u * Math.PI) * H2.h; hopU = u; }
    else if (soak) { x = dish.x + (f.dir > 0 ? -10 : 10); y = dish.y - 5; }
    else { const p = at(f.line, f.s); x = p.x; y = p.y; a = U.clamp(p.a, -0.5, 0.5); }
    const c = f.col, K = 1.25, ext = hopU >= 0 ? Math.sin(Math.min(1, hopU * 1.4) * Math.PI) : 0, br = Math.sin(t * 3 + f.ph) * 0.4, croak = f.croak > 0 ? Math.sin(Math.min(1, (1.3 - f.croak) / 1.3) * Math.PI) : 0;
    if (f.tg) { const mx = x + f.dir * 14 * K, my = y - 11 * K, e = f.tg.t < 0.14 ? f.tg.t / 0.14 : Math.max(0, 1 - (f.tg.t - 0.14) / 0.22), ex = U.lerp(mx, f.tg.x, e), ey = U.lerp(my, f.tg.y, e); g.strokeStyle = '#ff7a9a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx, my); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#ff5a80'; U.circle(g, ex, ey, 3); g.fill(); if (f.tg.done) { g.fillStyle = '#1a1a22'; U.circle(g, ex, ey, 1.8); g.fill(); } }
    g.save(); g.translate(x, y); g.rotate(a); g.scale(K * f.dir, K); g.lineCap = 'round';
    g.strokeStyle = c.leg; g.fillStyle = c.leg;
    if (ext > 0.1) { g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -6); g.lineTo(-13 - ext * 5, -3 + ext * 2); g.lineTo(-18 - ext * 8, ext * 4); g.stroke(); }
    else { U.ellipse(g, -6, -4.5, 6.5, 4, -0.35); g.fill(); g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -1.5); g.lineTo(2, 0); g.stroke(); U.circle(g, 2.6, 0, 1.3); g.fill(); }
    const bgr = g.createLinearGradient(0, -16, 0, -2); bgr.addColorStop(0, c.light); bgr.addColorStop(1, c.body); g.fillStyle = bgr;
    g.beginPath(); g.ellipse(0, -8.5, 10.5, 6.8 + br * 0.4, -0.12, 0, TAU); g.fill(); g.beginPath(); g.ellipse(8, -11, 6, 5, 0.15, 0, TAU); g.fill();
    g.fillStyle = c.spot; if (c.band) { for (const [bx, bw] of [[-5, 2.4], [1.5, 2]]) { g.beginPath(); g.ellipse(bx, -9.5, bw, 6.2, 0.25, 0, TAU); g.fill(); } } else for (const [sx2, sy2, sr] of [[-5, -11, 1.7], [-1, -13.5, 1.2], [2, -8, 1.4], [-7.5, -7, 1.1], [5, -14, 1], [-3, -6, 1]]) { U.circle(g, sx2, sy2, sr); g.fill(); }
    if (croak > 0) { g.fillStyle = c.belly; U.circle(g, 10, -6, 2 + croak * 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; U.circle(g, 9, -8, 1 + croak); g.fill(); g.lineWidth = 1; for (let k = 0; k < 2; k++) { const q = (t * 1.6 + k * 0.5) % 1; g.strokeStyle = `rgba(255,255,255,${0.55 * (1 - q) * croak})`; g.beginPath(); g.arc(13, -8, 6 + q * 9, -0.6, 0.6); g.stroke(); } }
    g.strokeStyle = c.leg; g.lineWidth = 2; g.beginPath(); g.moveTo(6, -6); g.lineTo(8 + ext * 3, -ext * 2); g.stroke(); g.fillStyle = c.leg; U.circle(g, 8.6 + ext * 3, -ext * 2, 1.3); g.fill();
    const blink = ((t + f.ph * 3) % 5) < 0.12; g.fillStyle = '#0a0a10'; if (blink) g.fillRect(7, -15, 6, 1.4); else { U.circle(g, 10, -14.5, 2.9); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; U.circle(g, 10.8, -15.5, 1); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(13.5, -10); g.quadraticCurveTo(10, -8.5, 6, -9.5); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; U.ellipse(g, -2, -13.2, 4, 1.4, -0.2); g.fill();
    g.restore();
    if (soak) { const { x: dx, y: dy, w } = dish; g.fillStyle = 'rgba(58,154,208,.8)'; g.fillRect(dx - w / 2 + 5, dy - 15, w - 10, 3); g.fillStyle = '#6a8a9a'; g.beginPath(); g.moveTo(dx - w / 2 + 3, dy - 12); g.lineTo(dx + w / 2 - 3, dy - 12); g.lineTo(dx + w / 2 - 10, dy); g.lineTo(dx - w / 2 + 10, dy); g.closePath(); g.fill();
      g.lineWidth = 1; for (let k = 0; k < 3; k++) { const q = (t * 0.5 + k / 3) % 1; g.strokeStyle = `rgba(210,240,255,${0.6 * (1 - q)})`; U.ellipse(g, x, dy - 14, 10 + q * 28, 1.5 + q * 2.5); g.stroke(); } }
  }
  function drawSnail(g, S, t) {
    g.lineCap = 'round'; g.lineWidth = 9; for (let i = 1; i < S.trail.length; i++) { const [x0, y0, t0] = S.trail[i - 1], [x1, y1] = S.trail[i], a = Math.max(0, 1 - (E.time - t0) / 120); g.strokeStyle = `rgba(215,232,242,${0.15 * a})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    // drawn in profile, climbing: a soft foot along the glass, tentacles in front, a spiral shell on its back
    const e = S.ext, L = 6 + e * 12; g.save(); g.translate(S.x + (S.wob || 0), S.y); if (S.dir > 0) g.rotate(Math.PI); g.scale(1.35, 1.35);
    g.fillStyle = '#d8c6a2'; g.beginPath(); g.roundRect(-4, -L - 6, 8.5, L + 22, 4.2); g.fill(); g.fillStyle = 'rgba(150,120,80,.35)'; g.fillRect(-4, -L - 2, 2, L + 16);
    g.strokeStyle = 'rgba(120,96,64,.45)'; g.lineWidth = 0.8; for (let y = -L - 2; y < 14; y += 3.5) { g.beginPath(); g.moveTo(-3, y); g.lineTo(-0.5, y + 1.2); g.stroke(); }
    if (e > 0.2) { g.strokeStyle = '#c8b28c'; g.lineWidth = 1.7; g.lineCap = 'round'; for (const [bx, len, ang] of [[2.5, 11, 0.4], [-1, 9, 0.05]]) { const wg = Math.sin(t * 1.7 + bx) * 0.12, tx = bx + Math.sin(ang + wg) * len * e, ty = -L - 5 - Math.cos(ang + wg) * len * e; g.beginPath(); g.moveTo(bx, -L - 4); g.lineTo(tx, ty); g.stroke(); g.fillStyle = '#2a2418'; U.circle(g, tx, ty, 1.5); g.fill(); }
      g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, -L - 3); g.lineTo(-4.5, -L - 6 - 3 * e); g.stroke(); }
    const sg = g.createRadialGradient(5, 1, 1, 7, 4, 11); sg.addColorStop(0, '#e0a860'); sg.addColorStop(0.6, '#a8642c'); sg.addColorStop(1, '#6a3a18'); g.fillStyle = sg; U.circle(g, 7, 4, 10.5); g.fill();
    g.strokeStyle = 'rgba(70,36,14,.85)'; g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k < 44; k++) { const an = -k * 0.3 + 1.2, rr = 9.6 - k * 0.2, px = 7 + Math.cos(an) * rr, py = 4 + Math.sin(an) * rr; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    g.strokeStyle = 'rgba(255,240,210,.45)'; g.lineWidth = 1.6; g.beginPath(); g.arc(7, 4, 8, -2.4, -1.2); g.stroke();
    g.restore();
  }
  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    const ph = phase(); if (ph.n > 0.003) { if (!bgN || !bgN.width) makeNightBg(); g.globalAlpha = ph.n; g.drawImage(bgN, 0, 0, E.w, E.h); g.globalAlpha = 1; } // the room at night: moon + floor lamp
    if (kitty || prints.length) drawKitty(g, t); // the house cat is OUTSIDE, behind the back glass: drawn before the tank contents, which hide it
    if (snail) drawSnail(g, snail, t); // the snail crawls on the back glass BEHIND the leaves, branches and shelves
    if (MX && MX.under) MX.under(mapi(), g, t);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    if (MX && MX.frame) MX.frame(mapi(), g, t);
    // warm sunlit dust/pollen motes floating in the air
    for (const mo of motes) { const a = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.4 + mo.ph)); if (mo.glow) U.glow(g, mo.x, mo.y, mo.r * 5, 'rgba(220,255,190,A)', a * 0.7); g.fillStyle = `rgba(255,250,215,${a})`; U.circle(g, mo.x, mo.y, mo.r); g.fill(); }
    for (let i = 0; i < glows.length; i++) { const [x, y] = glows[i]; U.glow(g, x, y, 11, 'rgba(140,255,200,A)', (0.2 + 0.09 * Math.sin(t * 1.2 + i * 1.7)) * (sporeT > 0 ? 2.2 : 1)); }
    for (const w of webs) drawWeb(g, w);
    for (const s of spiders) { if (!s.web && s.state !== 'idle') { g.strokeStyle = 'rgba(235,240,250,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(s.x, 6); g.lineTo(s.x, s.y); g.stroke(); } if (s.web || s.state !== 'idle') drawSpider(g, s, t); }
    for (const f of flies) { if (f.state === 'stuck') { g.fillStyle = `rgba(240,240,240,${0.4 + (f.wrapped || 0) * 0.6})`; U.ellipse(g, f.x, f.y, 4, 6); g.fill(); continue; } g.fillStyle = 'rgba(220,230,255,.55)'; U.ellipse(g, f.x - 2, f.y - 3 + Math.sin(f.ph) * 1.5, 3, 1.6, -0.5); g.fill(); U.ellipse(g, f.x + 2, f.y - 3 - Math.sin(f.ph) * 1.5, 3, 1.6, 0.5); g.fill(); g.fillStyle = '#1a1a22'; U.ellipse(g, f.x, f.y, 3, 2); g.fill(); }
    for (const sh of shells) { g.save(); g.globalAlpha = Math.min(1, (25 - sh.t) / 6) * 0.65; g.translate(sh.x, sh.y); g.rotate(sh.a); if (sh.dir < 0) g.scale(-1, 1); g.fillStyle = 'rgba(240,225,190,.9)'; g.beginPath(); g.ellipse(-1, -7, 9, 6, 0, Math.PI, TAU); g.fill(); g.strokeStyle = 'rgba(150,120,80,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, -13); g.lineTo(-1, -7); g.stroke(); g.restore(); }
    for (const r of rats) drawRat(g, r, t);
    for (const p of pellets) { g.fillStyle = '#a0603a'; U.circle(g, p.x, p.y - 3, 3.4 * (1 - Math.min(0.8, (p.bites || 0) / 3))); g.fill(); g.fillStyle = '#d8905a'; U.circle(g, p.x - 1, p.y - 4, 1.2); g.fill(); }
    for (const c of crickets) { if (c.gone) continue; const air = c.hopT != null || !c.landed, kick = air ? 1 : 0; g.save(); g.translate(c.x, c.y); g.scale(1.5 * (c.dir || 1), 1.5); // a cricket, side view, head to +x
      g.fillStyle = 'rgba(0,0,0,.18)'; if (!air) { g.beginPath(); g.ellipse(0, 0, 7, 1.2, 0, 0, TAU); g.fill(); }
      g.strokeStyle = '#4a2e14'; g.lineWidth = 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(1, -2.5); g.lineTo(2, 0); g.moveTo(3.5, -2.6); g.lineTo(5, 0); g.stroke(); // front + middle legs
      g.fillStyle = '#6e4420'; g.beginPath(); g.moveTo(-6.5, -3); g.quadraticCurveTo(-3, -6.2, 3, -5.4); g.lineTo(6.5, -4.4); g.quadraticCurveTo(7.2, -2, 5.6, -1.4); g.quadraticCurveTo(0, -0.8, -6, -1.6); g.closePath(); g.fill(); // body
      g.fillStyle = '#8a5a2a'; g.beginPath(); g.moveTo(-6.8, -3.4); g.quadraticCurveTo(-2, -6.6, 3, -5.6); g.lineTo(2.6, -4.2); g.quadraticCurveTo(-2, -4.6, -6.8, -2.6); g.closePath(); g.fill(); // folded wings
      g.strokeStyle = 'rgba(40,20,8,.6)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-5, -3.6); g.lineTo(1.5, -5); g.stroke();
      g.fillStyle = '#5a3618'; g.beginPath(); g.ellipse(6.4, -3.6, 1.9, 1.7, 0, 0, TAU); g.fill(); g.fillStyle = '#1a0e06'; g.beginPath(); g.arc(7, -4, 0.55, 0, TAU); g.fill(); // head, eye
      g.strokeStyle = '#5a3a1a'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(7.6, -4.6); g.quadraticCurveTo(11, -9, 15, -8 + Math.sin(E.time * 7 + c.x) * 1); g.moveTo(7.4, -4.8); g.quadraticCurveTo(9, -10, 12.5, -11.5); g.stroke(); // antennae
      g.strokeStyle = '#7a4a1e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-1.5, -3.6); g.lineTo(-5 - kick * 2, -7.4 + kick * 3); g.stroke();        // big jumping thigh
      g.lineWidth = 0.8; g.beginPath(); g.moveTo(-5 - kick * 2, -7.4 + kick * 3); g.lineTo(-7 - kick * 5, 0 + kick * 1); g.stroke();                       // shin, flicks out mid-hop
      g.fillStyle = '#4a2e14'; g.beginPath(); g.moveTo(-6.6, -2.4); g.lineTo(-9.6, -1.6); g.lineTo(-6.4, -1.8); g.fill();                              // cerci
      g.restore(); }
    for (const b of bugs) drawBug(g, b, t);
    for (const f of frogs) drawFrog(g, f, t);
    g.fillStyle = 'rgba(236,238,226,.9)'; for (const p of springs) { const q = at(p.line, p.hop ? U.lerp(p.s, p.hop.s1, p.hop.u) : p.s), y = q.y - 1.5 - (p.hop ? Math.sin(p.hop.u * Math.PI) * p.hop.h : 0); g.fillRect(q.x - 1.3, y - 0.8, 2.6, 1.6); }
    for (const p of spores) { const a = Math.min(1, p.t * 2, (p.life - p.t) * 1.5); U.glow(g, p.x, p.y, 7, 'rgba(170,255,215,A)', a * 0.8); g.fillStyle = `rgba(230,255,240,${a})`; U.circle(g, p.x, p.y, 1.1); g.fill(); }
    for (const c of crumbs) { const p = at(c.line, c.s); g.fillStyle = '#e8c87a'; U.circle(g, p.x, p.y - 2.5, 3); g.fill(); }
    if (hand) { const u = hand.t < 1 ? U.outCubic(hand.t) : hand.t > hand.dur - 1 ? U.outCubic(hand.dur - hand.t) : 1, y = -260 + u * 300, x = hand.x; g.save(); g.translate(x, y); g.scale(1.7, 1.7); g.rotate(-0.25 + (hand.t > 1.2 && hand.t < 2.6 ? Math.sin(hand.t * 6) * 0.08 : 0)); g.fillStyle = '#3a5a8a'; g.fillRect(-26, -120, 52, 90); g.fillStyle = '#f0c8a0'; g.beginPath(); g.roundRect(-24, -34, 48, 44, 14); g.fill(); g.fillStyle = '#e8b890'; for (let k = 0; k < 4; k++) { g.beginPath(); g.roundRect(-22 + k * 12, 4, 10, 18, 5); g.fill(); } g.fillStyle = '#e0e8ee'; g.beginPath(); g.moveTo(20, -10); g.lineTo(46, 0); g.lineTo(46, 20); g.lineTo(24, 16); g.closePath(); g.fill(); g.restore(); }
    // subtle condensation droplets trickling down the front glass
    for (const gd of glassDrops) {
      if (gd.trail.length > 1) { g.strokeStyle = 'rgba(225,245,240,.18)'; g.lineWidth = gd.r * 0.7; g.lineCap = 'round'; U.poly(g, gd.trail, false); g.stroke(); }
      g.fillStyle = 'rgba(220,245,240,.42)'; U.ellipse(g, gd.x, gd.y, gd.r * 0.85, gd.r * 1.25); g.fill();
      g.fillStyle = 'rgba(255,255,255,.78)'; U.circle(g, gd.x - gd.r * 0.3, gd.y - gd.r * 0.35, gd.r * 0.32); g.fill();
    }
    // misting rain + fogged glass
    if (mist && mist.t < mist.dur) { g.strokeStyle = 'rgba(200,225,255,.45)'; g.lineWidth = 1; for (let k = 0; k < 90; k++) { const x = ((k * 97.3 + t * 40) % E.w), y = ((k * 53.1 + t * 380) % E.h); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.5, y + 9); g.stroke(); } for (const x of [10, E.w - 10]) { g.fillStyle = 'rgba(220,235,255,.25)'; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + (x < 50 ? 160 : -160), 90); g.lineTo(x + (x < 50 ? 100 : -100), 120); g.closePath(); g.fill(); } }
    if (fog && fog.a > 0.005) { g.save(); g.globalAlpha = fog.a; g.imageSmoothingEnabled = true; g.drawImage(fog, 0, 0, E.w, E.h); g.restore(); g.fillStyle = `rgba(210,230,250,${fog.a * 1.4})`; for (let k = 0; k < 40; k++) { const x = (k * 131.7) % E.w, y = ((k * 71.3 + t * (6 + (k % 5) * 3)) % E.h); U.ellipse(g, x, y, 1.6, 2.6); g.fill(); } }
    if (MX && (ph.n > 0.003 || ph.d > 0.003)) MX.night(mapi(), g, t, ph); // darkness, moonlight, fireflies, glowing fungi
    // magnifying glass
    if (m.power > 0.05) { const R = 58, k = E.canvas.width / E.w; g.save(); g.globalAlpha = m.power; g.beginPath(); g.arc(m.x, m.y, R, 0, TAU); g.clip(); const sw = R * 2 / 1.8; g.drawImage(E.canvas, (m.x - sw / 2) * k, (m.y - sw / 2) * k, sw * k, sw * k, m.x - R, m.y - R, R * 2, R * 2); g.fillStyle = 'rgba(200,230,255,.08)'; g.fillRect(m.x - R, m.y - R, R * 2, R * 2); g.restore(); g.save(); g.globalAlpha = m.power; g.strokeStyle = '#2a2a30'; g.lineWidth = 7; g.beginPath(); g.arc(m.x, m.y, R, 0, TAU); g.stroke(); g.strokeStyle = '#c9a43a'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#3a2418'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(m.x + R * 0.72, m.y + R * 0.72); g.lineTo(m.x + R * 1.45, m.y + R * 1.45); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, R - 10, -2.6, -1.8); g.stroke(); g.restore(); }
  }
  // ------------------------------------------------------------ big event: the house cat finds the tank
  // A curious house cat in the room OUTSIDE the tank. It pops up behind the back glass - in the spot where the most bare
  // glass shows between the plants - watches the vegetation, taps the glass, fogs it with its breath and ducks
  // away. It is solid (never see-through) and EVERYTHING of it (paw prints and fog too) is drawn BEHIND the plants,
  // moss, wood and soil, so the vegetation hides whatever it covers. Bugs freeze meanwhile.
  // glassProbe() -> (cx, cy, R) => how much of a face there the tank's contents would hide, 0..1 (alpha of the static layer)
  function glassProbe() {
    const src = terrain.canvas; if (!src) return null;
    const k = 1 / 16, c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(E.w * k)); c.height = Math.max(1, Math.ceil(E.h * k));
    const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(src, 0, 0, c.width, c.height);
    const d = q.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height; c.width = c.height = 0;
    return (cx, cy, R) => { let hit = 0, n = 0;
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) { const u = i / 5, v = j / 4; if (u * u + v * v > 1.05) continue;
        const x = U.clamp(Math.round((cx + u * R) * k), 0, W - 1), y = U.clamp(Math.round((cy + v * R * 0.86) * k), 0, H - 1), w = Math.abs(v) < 0.45 && Math.abs(u) < 0.75 ? 2.5 : 1; // eyes + nose matter most
        n += w; if (d[(y * W + x) * 4 + 3] > 150) hit += w; }
      return hit / n; };
  }
  function startKitty() {
    if (!E.icons.every((i) => i.dying || i.grow > 0.95)) return false;
    const probe = glassProbe(); if (!probe) return false;
    const W = E.w, H = E.h; let best = null;
    for (const R of [270, 230, 195, 165, 135].map((v) => Math.min(v, H * 0.22, W * 0.2)))
      for (let cx = R * 1.15; cx <= W - R * 1.15; cx += 32) for (let cy = R * 1.3; cy <= H * 0.68; cy += 32) {
        const cover = probe(cx, cy, R), score = cover - R / 1100 + (cy / H) * 0.04;
        if (!best || score < best.score) best = { cx, cy, R, cover, score };
      }
    if (!best || best.cover > 0.75) return false;
    const fur = U.pick([['#e8a050', '#c8742a', '#fff3e0'], ['#8a8f9a', '#5f6470', '#eef0f4'], ['#f2ece2', '#d6c8b4', '#ffffff']]);
    kitty = { cx: best.cx, cy: best.cy, R: best.R, cover: best.cover, side: best.cx > W / 2 ? 1 : -1, fur, t: 0, dur: 18, taps: [4, 5.2, 6.2], tap: 0, paw: null, breath: 0, eyeX: 0, eyeY: 0 };
    freeze = 18; say(best.cx, best.cy - best.R * 0.9, ['Nobody move. It can only see you if you move.', 'GIANT EYES. Giant, hungry eyes.', 'Stay calm. We are decorative. We are just decorations.'], 3);
    return true;
  }
  function updKitty(dt) {
    if (kittyWant > 0 && !kitty) { kittyWant -= dt; if (((kittyWant * 2) | 0) !== (((kittyWant + dt) * 2) | 0) && startKitty()) kittyWant = 0; }
    freeze = Math.max(0, freeze - dt);
    for (let i = prints.length - 1; i >= 0; i--) { prints[i].t += dt; if (prints[i].t > 9) prints.splice(i, 1); }
    const k = kitty; if (!k) return; k.t += dt;
    // watch the cursor, else let the eyes wander over the vegetation
    let tx = k.cx + Math.sin(k.t * 0.7) * 400, ty = k.cy + 120 + Math.sin(k.t * 1.3) * 160; if (E.mouse.power > 0.3) { tx = E.mouse.x; ty = E.mouse.y; }
    const a = Math.atan2(ty - k.cy, tx - k.cx); k.eyeX += (Math.cos(a) * k.R * 0.07 - k.eyeX) * Math.min(1, dt * 4); k.eyeY += (Math.sin(a) * k.R * 0.04 - k.eyeY) * Math.min(1, dt * 4);
    while (k.taps.length && k.t > k.taps[0]) { k.taps.shift(); k.tap = 0.5; k.paw = { x: k.cx - k.side * k.R * U.rand(0.55, 0.85), y: k.cy + k.R * U.rand(0.55, 0.85) }; prints.push({ x: k.paw.x, y: k.paw.y, t: 0, a: U.rand(-0.3, 0.3), R: k.R }); if (!k.taps.length) say(k.paw.x, k.paw.y - 30, ['Tap. Tap. TAP. Why is the water box not opening?', 'I just want to say hello.', 'Is that a frog? Can I have the frog?'], 3); }
    k.tap = Math.max(0, k.tap - dt);
    k.breath = k.t > 8 && k.t < 12 ? Math.min(1, k.breath + dt * 0.8) : Math.max(0, k.breath - dt * 0.25);
    if (k.t > k.dur) kitty = null;
  }
  // how far below its resting place the cat still is: it rises from behind the soil and ducks back down
  const kittyDrop = (k) => (1 - U.smooth(U.clamp(Math.min(k.t / 2.4, (k.dur - k.t) / 2), 0, 1))) * (E.h - k.cy + k.R * 1.4);
  const catPaw = (g, x, y, R, fur) => { g.fillStyle = fur; U.ellipse(g, x, y, R * 0.2, R * 0.21); g.fill(); g.fillStyle = '#f2a6b4'; U.ellipse(g, x, y + R * 0.045, R * 0.085, R * 0.068); g.fill(); for (let q = 0; q < 4; q++) { U.ellipse(g, x + (q - 1.5) * R * 0.075, y - R * (q === 1 || q === 2 ? 0.105 : 0.07), R * 0.032, R * 0.04); g.fill(); } };
  function drawKitty(g, t) {
    const k = kitty;
    if (k) {
      const R = k.R, [c1, c2, c3] = k.fur, drop = kittyDrop(k), cx = k.cx, cy = k.cy + drop + Math.sin(t * 0.8) * 3, foot = Math.max(E.h + 40, cy + R * 2);
      // shoulders, chest and front legs, running down behind the plants
      g.fillStyle = c2; g.beginPath(); g.moveTo(cx - R * 0.55, cy + R * 0.4); g.bezierCurveTo(cx - R * 1.05, cy + R * 0.9, cx - R * 1.2, cy + R * 1.8, cx - R * 1.15, foot); g.lineTo(cx + R * 1.15, foot); g.bezierCurveTo(cx + R * 1.2, cy + R * 1.8, cx + R * 1.05, cy + R * 0.9, cx + R * 0.55, cy + R * 0.4); g.closePath(); g.fill();
      g.fillStyle = c1; U.ellipse(g, cx, cy + R * 1.5, R * 0.9, R * 1.05); g.fill();
      g.fillStyle = c3; g.beginPath(); g.moveTo(cx - R * 0.42, cy + R * 0.6); for (let q = 0; q <= 6; q++) g.lineTo(cx - R * 0.42 + q * R * 0.14, cy + R * (1.35 + (q % 2) * 0.2 - Math.abs(q - 3) * 0.12)); g.lineTo(cx + R * 0.42, cy + R * 0.6); g.closePath(); g.fill();
      g.strokeStyle = c2; g.lineWidth = R * 0.035; g.lineCap = 'round'; for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(cx + sd * R * 0.92, cy + R * (1.15 + q * 0.28)); g.quadraticCurveTo(cx + sd * R * 0.7, cy + R * (1.2 + q * 0.28), cx + sd * R * 0.6, cy + R * (1.34 + q * 0.28)); g.stroke(); }
      drawKittyHead(g, t, cx, cy);
      // a paw resting on the glass on each side; one of them reaches out to knock
      for (const sd of [-1, 1]) { const tapping = k.tap > 0 && k.paw && sd === -k.side, u = tapping ? Math.sin(k.tap / 0.5 * Math.PI) : 0, hx = cx + sd * R * 0.68, hy = cy + R * 0.9, px = tapping ? U.lerp(hx, k.paw.x, u) : hx, py = tapping ? U.lerp(hy, k.paw.y + drop, u) : hy;
        g.strokeStyle = c2; g.lineWidth = R * 0.29; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + sd * R * 0.62, cy + R * 1.55); g.quadraticCurveTo(cx + sd * R * 0.9, cy + R * 1.22, px, py + R * 0.08); g.stroke();
        g.strokeStyle = c1; g.lineWidth = R * 0.24; g.stroke();
        catPaw(g, px, py, R * (1 + u * 0.18), c3); }
    }
    // marks on the back glass: paw smudges and breath fog (behind the plants as well)
    for (const p of prints) { const a = 0.4 * Math.min(1, p.t * 4) * (1 - p.t / 9), s = p.R / 230; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(s, s); g.fillStyle = `rgba(240,246,250,${a})`; U.ellipse(g, 0, 8, 20, 16); g.fill(); for (let q = 0; q < 4; q++) { U.ellipse(g, (q - 1.5) * 14, -17 - (q === 1 || q === 2 ? 6 : 0), 7, 9); g.fill(); } g.restore(); }
    if (k && k.breath > 0) { g.save(); g.globalAlpha = 0.4 * k.breath; U.glow(g, k.cx, k.cy + kittyDrop(k) + k.R * 0.42, k.R * (0.45 + k.breath * 0.2), 'rgba(235,242,250,A)', 1); g.restore(); }
  }
  function drawKittyHead(g, t, cx, cy) {
    const k = kitty, R = k.R, [c1, c2, c3] = k.fur;
    g.save(); g.translate(cx, cy); g.rotate(k.side * -0.07 + Math.sin(t * 0.55) * 0.09); // a curious head tilt
    // ears
    for (const sd of [-1, 1]) { g.fillStyle = c1; g.beginPath(); g.moveTo(sd * R * 0.25, -R * 0.75); g.lineTo(sd * R * 0.7, -R * 1.2 + Math.sin(t * 0.6 + sd) * 4); g.lineTo(sd * R * 0.88, -R * 0.42); g.closePath(); g.fill(); g.fillStyle = '#f2a6b4'; g.beginPath(); g.moveTo(sd * R * 0.38, -R * 0.72); g.lineTo(sd * R * 0.69, -R * 1.06); g.lineTo(sd * R * 0.78, -R * 0.5); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, R * 0.008); for (const sd of [-1, 1]) for (let q = 0; q < 6; q++) { const bx = sd * R * (0.5 + q * 0.04), by = -R * (0.6 + q * 0.02); g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + sd * R * 0.04, by - R * 0.12, bx + sd * R * (0.08 + q * 0.01), by - R * (0.24 + q * 0.03)); g.stroke(); } // ear tufts
    // a smooth round head with soft shading
    g.fillStyle = c1; U.ellipse(g, 0, 0, R, R * 0.86); g.fill();
    { const sh = g.createRadialGradient(-R * 0.25, -R * 0.4, R * 0.1, 0, 0, R * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = sh; U.ellipse(g, 0, 0, R, R * 0.86); g.fill(); }
    { const r2 = U.rng(17); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = Math.max(1, R * 0.007); g.beginPath(); for (let q = 0; q < 70; q++) { const a = r2() * TAU, d = Math.sqrt(r2()) * 0.95, x = Math.cos(a) * R * d, y = Math.sin(a) * R * 0.82 * d; if (Math.abs(x) < R * 0.5 && y > -R * 0.2 && y < R * 0.7) continue; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 0.05, y + Math.sin(a) * R * 0.05); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); for (let q = 0; q < 40; q++) { const a = r2() * TAU, d = 0.5 + r2() * 0.45, x = Math.cos(a) * R * d, y = Math.sin(a) * R * 0.82 * d; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 0.04, y + Math.sin(a) * R * 0.04); } g.stroke(); } // fur
    g.fillStyle = c2; for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(q * R * 0.12 - R * 0.03, -R * 0.84); g.lineTo(q * R * 0.1, -R * 0.5); g.lineTo(q * R * 0.12 + R * 0.03, -R * 0.84); g.fill(); } // forehead stripes
    g.fillStyle = c3; U.ellipse(g, 0, R * 0.42, R * 0.5, R * 0.36); g.fill(); // muzzle
    // eyes: big, glassy, pupils dilate and follow the bugs
    const dil = 0.35 + 0.3 * (k.tap > 0 ? 1 : Math.max(0, Math.sin(t * 0.7))), blink = (t % 4.3) < 0.14;
    for (const sd of [-1, 1]) { const ex = sd * R * 0.38, ey = -R * 0.1; if (blink) { g.strokeStyle = c2; g.lineWidth = R * 0.025; g.beginPath(); g.moveTo(ex - R * 0.17, ey); g.quadraticCurveTo(ex, ey + 8, ex + R * 0.17, ey); g.stroke(); continue; }
      g.fillStyle = '#2a2a1e'; U.ellipse(g, ex, ey, R * 0.205, R * 0.175); g.fill(); { const ig = g.createRadialGradient(ex, ey + R * 0.05, R * 0.02, ex, ey, R * 0.19); ig.addColorStop(0, '#e8f88a'); ig.addColorStop(0.55, '#9ad34a'); ig.addColorStop(1, '#4e7a22'); g.fillStyle = ig; U.ellipse(g, ex, ey, R * 0.19, R * 0.16); g.fill(); }
      g.fillStyle = '#111'; U.ellipse(g, ex + k.eyeX, ey + k.eyeY, R * 0.06 * (0.5 + dil), R * 0.14); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; U.circle(g, ex + k.eyeX * 0.4 - R * 0.06, ey - R * 0.06, R * 0.035); g.fill(); U.circle(g, ex + k.eyeX * 0.4 + R * 0.05, ey + R * 0.06, R * 0.015); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = R * 0.012; g.beginPath(); g.arc(ex, ey, R * 0.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    // nose, mouth (always closed), whiskers
    g.fillStyle = '#e88a9a'; g.beginPath(); g.moveTo(-R * 0.08, R * 0.19); g.quadraticCurveTo(0, R * 0.16, R * 0.08, R * 0.19); g.quadraticCurveTo(R * 0.03, R * 0.26, 0, R * 0.29); g.quadraticCurveTo(-R * 0.03, R * 0.26, -R * 0.08, R * 0.19); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; U.ellipse(g, -R * 0.02, R * 0.2, R * 0.025, R * 0.012); g.fill();
    g.fillStyle = 'rgba(0,0,0,.22)'; for (const sd of [-1, 1]) for (let q = 0; q < 6; q++) { U.circle(g, sd * R * (0.12 + (q % 3) * 0.05), R * (0.34 + ((q / 3) | 0) * 0.05), R * 0.008); g.fill(); } // whisker pads
    g.strokeStyle = '#3a2a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, R * 0.29); g.lineTo(0, R * 0.36); g.quadraticCurveTo(-R * 0.08, R * 0.44, -R * 0.15, R * 0.37); g.moveTo(0, R * 0.36); g.quadraticCurveTo(R * 0.08, R * 0.44, R * 0.15, R * 0.37); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6; for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(sd * R * 0.2, R * (0.3 + q * 0.05)); g.quadraticCurveTo(sd * R * 0.6, R * (0.22 + q * 0.08), sd * R * 0.95, R * (0.18 + q * 0.12) + Math.sin(t * 2 + q) * 3); g.stroke(); }
    g.restore();
  }
  function click(x, y) {
    if (U.onIcon(E.icons, x, y, 0)) return; // selecting an icon stays quiet
    const mine = crickets.filter((c) => c.mine && !c.gone); if (mine.length >= 4) mine[0].gone = true;
    crickets.push({ x, y, vx: U.rand(-60, 60), vy: -140, line: null, s: 0, landed: false, hop: U.rand(0.4, 1), mine: true, dir: Math.random() < 0.5 ? -1 : 1 });
    const near = bugs.filter((b) => Math.hypot((b.x || 0) - x, (b.y || 0) - y) < 260);
    if (near.length) say(near[0].x, near[0].y - 18, ['Live food! Somebody hold my antennae.', 'It hops. Why does it always hop?', 'Mine! Unless somebody bigger wants it.']);
  }
  function init() { makeBg(); frogs = []; snail = null; springs = []; spores = []; sporeT = 0; bugs = []; rats = []; spiders = []; flies = []; crickets = []; pellets = []; crumbs = []; shells = []; hand = null; mist = null; if (fog) { fog.width = 0; fog = null; } version = -1; }
  init();
  return { dbg: () => ({ kitty, prints, decors, lines, branches, junctions, frogs, snail, springs, spores, glows, bugs, rats, spiders, webs, flies, crickets, pellets, plants, dish, tunnels, hand, mist, summon(k) { const at = { day: 0, dusk: T_DAY + T_DUSK * 0.5, night: T_DAY + T_DUSK + 20, dawn: T_DAY + T_DUSK + T_NIGHT + T_DAWN * 0.5 }; if (k in at) { cyc = at[k]; return; } fire(k); }, phase }), update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

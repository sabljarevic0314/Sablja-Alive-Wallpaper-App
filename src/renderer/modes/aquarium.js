'use strict';
// AQUARIUM - a side-view reef tank. Every icon group floats inside ONE wobbly glass air bubble that fish swim
// around and nose at. A thin seabed at the bottom with anemones (clownfish live in them), sea fans, sponges.
// Creatures: tetra schools, tangs, clownfish, angelfish, bettas, a pufferfish that inflates at the cursor,
// jellyfish, seahorses, an octopus that changes colour and inks, a moray eel in its den, a squid, a hermit
// crab, a manta, a turtle, a shark and a whale shark gliding far in the background.
Modes.aquarium = function (E) {
  const TAU = U.TAU;
  let reef = [], snow = [], octo = null, eel = null, squid = null, whale = null, hermit = null, ink = [], caves = [], bigShark = null, bigT = 45, farSub = null;
  // rare visitors: a colossal kraken / sea serpent deep in the background, and a scuba diver up front
  let monster = null, monsterT = U.rand(70, 130), monsterKind = Math.random() < 0.5 ? 'kraken' : 'serpent', diver = null, diverT = U.rand(35, 70);
  let bg = null, rays = null, vig = null, caustic = null, bgKey = '', fish = [], jelly = [], food = [], bubbles = [], rings = [], crabs = [], extras = [], bubT = 0, quipCool = 6, tapT = 0;
  const floorY = (x) => E.h - 74 + Math.sin(x * 0.006) * 12 + Math.sin(x * 0.017 + 1) * 5;

  // ------------------------------------------------------------ fish sprites (drawn once, facing right)
  const SP = {};
  function fishSprite(o) {
    const L = o.L, h = o.h, S = Math.ceil(Math.max(L, h) * 2.1);
    return U.sprite(S, (g) => {
      const tl = o.tail || 0.32;
      g.fillStyle = o.c2; g.beginPath(); g.moveTo(-L * 0.38, 0); g.quadraticCurveTo(-L * 0.55, -h * 0.5, -L * (0.55 + tl), -h * (o.tailH || 0.55)); g.quadraticCurveTo(-L * (0.45 + tl * 0.5), 0, -L * (0.55 + tl), h * (o.tailH || 0.55)); g.quadraticCurveTo(-L * 0.55, h * 0.5, -L * 0.38, 0); g.fill();
      g.fillStyle = o.fin || o.c2; g.globalAlpha = 0.92;
      g.beginPath(); g.moveTo(L * 0.2, -h * 0.4); g.quadraticCurveTo(-L * 0.05, -h * (o.dorsal || 0.95), -L * 0.36, -h * 0.28); g.lineTo(-L * 0.1, -h * 0.3); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(L * 0.05, h * 0.4); g.quadraticCurveTo(-L * 0.1, h * (o.belly || 0.75), -L * 0.28, h * 0.3); g.lineTo(-L * 0.02, h * 0.3); g.closePath(); g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.moveTo(L * 0.5, 0); g.bezierCurveTo(L * 0.38, -h * 0.62, -L * 0.2, -h * 0.58, -L * 0.4, -h * 0.1); g.lineTo(-L * 0.4, h * 0.1); g.bezierCurveTo(-L * 0.2, h * 0.58, L * 0.38, h * 0.62, L * 0.5, 0); g.closePath();
      g.fillStyle = o.c1; g.fill();
      g.save(); g.clip();
      const sh = g.createLinearGradient(0, -h * 0.6, 0, h * 0.6); sh.addColorStop(0, 'rgba(0,0,40,.28)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.4)'); g.fillStyle = sh; g.fillRect(-L, -h, L * 2, h * 2);
      if (o.stripes) for (const [x, w, col] of o.stripes) { g.fillStyle = col; g.fillRect(L * x - L * w / 2, -h, L * w, h * 2); }
      if (o.band) { g.fillStyle = o.band[0]; g.fillRect(-L * 0.4, -h * 0.12, L * 0.8, h * 0.2); if (o.band[1]) { g.fillStyle = o.band[1]; g.fillRect(-L * 0.4, h * 0.08, L * 0.4, h * 0.16); } }
      if (o.spots) { g.fillStyle = o.spots; for (let i = 0; i < 9; i++) { U.circle(g, -L * 0.3 + (i * 0.37 % 1) * L * 0.7, -h * 0.3 + (i * 0.61 % 1) * h * 0.6, h * 0.07); g.fill(); } }
      if (o.mark) { g.fillStyle = o.mark; g.beginPath(); g.moveTo(-L * 0.35, 0); g.quadraticCurveTo(-L * 0.1, -h * 0.55, L * 0.2, -h * 0.2); g.quadraticCurveTo(L * 0.05, h * 0.05, -L * 0.15, h * 0.25); g.quadraticCurveTo(-L * 0.3, h * 0.2, -L * 0.35, 0); g.fill(); }
      g.restore();
      g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; g.beginPath(); g.arc(L * 0.22, 0, h * 0.42, 1.9, 4.3); g.stroke();
      g.fillStyle = '#fff'; U.circle(g, L * 0.33, -h * 0.1, Math.max(2, h * 0.14)); g.fill(); g.fillStyle = '#05080f'; U.circle(g, L * 0.345, -h * 0.1, Math.max(1.2, h * 0.085)); g.fill(); g.fillStyle = '#fff'; U.circle(g, L * 0.355, -h * 0.14, Math.max(0.6, h * 0.03)); g.fill();
      g.fillStyle = o.c2; U.ellipse(g, L * 0.1, h * 0.18, L * 0.1, h * 0.07, 0.5); g.fill();
    });
  }
  const KINDS = {
    tetra: { L: 26, h: 8, c1: '#d6e6ee', c2: '#ff4d4d', band: ['#1ee3ff', '#ff3b3b'], tail: 0.25, dorsal: 0.6, belly: 0.4 },
    yellow: { L: 40, h: 22, c1: '#ffd60a', c2: '#ffee70', dorsal: 1.05, belly: 0.9, tail: 0.28 },
    blue: { L: 46, h: 25, c1: '#1f74ff', c2: '#ffd60a', fin: '#0b2f8a', mark: '#0a1a50', dorsal: 1.0, belly: 0.9, tail: 0.32 },
    clown: { L: 34, h: 16, c1: '#ff7a00', c2: '#ff9a2a', fin: '#ff7a00', stripes: [[0.22, 0.15, '#fff'], [-0.12, 0.13, '#fff'], [-0.34, 0.07, '#fff']], tail: 0.22, dorsal: 0.7 },
    angel: { L: 44, h: 46, c1: '#f3f5d8', c2: '#c9d6a0', fin: '#e3e7b4', stripes: [[0.12, 0.08, '#2a2a30'], [-0.12, 0.08, '#2a2a30'], [-0.3, 0.07, '#2a2a30']], dorsal: 1.7, belly: 1.6, tail: 0.3 },
    gold: { L: 50, h: 28, c1: '#ff8c00', c2: '#ffb347', fin: '#ff9f1c', tail: 0.5, tailH: 0.95, dorsal: 0.9, belly: 0.9 },
    puffer: { L: 36, h: 28, c1: '#e8d86e', c2: '#b8a73a', spots: '#6b5d12', tail: 0.18, dorsal: 0.5, belly: 0.5 },
    betta: { L: 38, h: 15, c1: '#c1185b', c2: '#7c1fd1', fin: '#ff4081', tail: 0.7, tailH: 1.5, dorsal: 1.6, belly: 1.6 }
  };
  const spr = (k) => SP[k] || (SP[k] = fishSprite(KINDS[k]));
  const puffed = U.sprite(90, (g) => { g.fillStyle = '#e8d86e'; U.circle(g, 0, 0, 32); g.fill(); g.fillStyle = '#b8a73a'; U.circle(g, -4, 14, 18); g.fill(); g.fillStyle = '#f3e98f'; U.circle(g, 2, -6, 22); g.fill(); g.strokeStyle = '#8a7a1f'; g.lineWidth = 2; for (let i = 0; i < 18; i++) { const a = i * TAU / 18; g.beginPath(); g.moveTo(Math.cos(a) * 31, Math.sin(a) * 31); g.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); g.stroke(); } g.fillStyle = '#fff'; U.circle(g, 14, -8, 6); g.fill(); g.fillStyle = '#111'; U.circle(g, 15, -8, 3.2); g.fill(); g.fillStyle = '#e57373'; U.ellipse(g, 30, 6, 4, 2.4); g.fill(); g.fillStyle = '#b8a73a'; g.beginPath(); g.moveTo(-30, 0); g.lineTo(-44, -10); g.lineTo(-44, 10); g.fill(); });
  const horse = U.sprite(90, (g) => {
    g.scale(1.15, 1.15);
    const body = g.createLinearGradient(-10, -30, 14, 30); body.addColorStop(0, '#ffd166'); body.addColorStop(0.6, '#f9a03f'); body.addColorStop(1, '#e76f1a');
    // curled tail (tapering dots along a spiral)
    for (let i = 0; i <= 40; i++) { const f = i / 40, x = f < 0.55 ? U.lerp(0, -3, f / 0.55) : -3 + Math.sin((f - 0.55) / 0.45 * 4.2) * 7 * ((f - 0.55) / 0.45) + ((f - 0.55) / 0.45) * 4, y = f < 0.55 ? U.lerp(10, 26, f / 0.55) : 26 + (1 - Math.cos((f - 0.55) / 0.45 * 4.2)) * 4 - ((f - 0.55) / 0.45) * 6; g.fillStyle = body; U.circle(g, x, y, 5.2 * (1 - f * 0.78)); g.fill(); }
    // trunk: S-shaped with belly bulging forward
    g.fillStyle = body; g.beginPath(); g.moveTo(-3, -24); g.bezierCurveTo(-11, -16, -10, -2, -6, 6); g.bezierCurveTo(-4, 12, 2, 14, 4, 10); g.bezierCurveTo(12, 2, 12, -12, 6, -20); g.closePath(); g.fill();
    // head + crown + tube snout
    g.beginPath(); g.ellipse(1, -27, 7.5, 6, -0.2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-3, -32); g.lineTo(-1, -38); g.lineTo(2, -33); g.lineTo(4, -37); g.lineTo(5, -31); g.fill();
    g.beginPath(); g.moveTo(5, -29); g.lineTo(19, -27); g.quadraticCurveTo(22, -25.5, 19, -24); g.lineTo(5, -23); g.fill();
    // body rings
    g.strokeStyle = 'rgba(150,70,10,.45)'; g.lineWidth = 1; for (let k = 0; k < 7; k++) { const y = -18 + k * 4.2; g.beginPath(); g.moveTo(-9 + Math.abs(k - 3) * 0.6, y); g.quadraticCurveTo(0, y + 2, 9 - Math.abs(k - 4) * 0.8, y - 1); g.stroke(); }
    // dorsal fin (translucent fan on the back)
    g.fillStyle = 'rgba(255,240,200,.65)'; g.beginPath(); g.moveTo(-9, -10); g.quadraticCurveTo(-19, -4, -9, 3); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-9, -8 + k * 3); g.lineTo(-16 + Math.abs(k - 1.5), -7 + k * 3.5); g.stroke(); }
    // little spines
    g.fillStyle = '#e76f1a'; for (let k = 0; k < 5; k++) { U.circle(g, -9 + (k === 0 ? 1 : 0), -18 + k * 6, 1.4); g.fill(); }
    // eye
    g.fillStyle = '#fff'; U.circle(g, 2.5, -28, 2.6); g.fill(); g.fillStyle = '#1a1208'; U.circle(g, 3, -28, 1.5); g.fill(); g.fillStyle = '#fff'; U.circle(g, 3.4, -28.6, 0.5); g.fill();
  });
  const shark = U.sprite(220, (g) => { g.fillStyle = '#3a5772'; g.beginPath(); g.moveTo(88, 0); g.bezierCurveTo(60, -26, -20, -24, -70, -6); g.lineTo(-70, 6); g.bezierCurveTo(-20, 24, 60, 26, 88, 0); g.fill(); g.fillStyle = '#8fa8bd'; g.beginPath(); g.moveTo(80, 4); g.bezierCurveTo(40, 22, -30, 18, -66, 5); g.lineTo(-66, 8); g.bezierCurveTo(-20, 26, 50, 28, 80, 4); g.fill(); g.fillStyle = '#2c4660'; g.beginPath(); g.moveTo(20, -20); g.lineTo(-6, -52); g.lineTo(-16, -20); g.fill(); g.beginPath(); g.moveTo(-68, 0); g.lineTo(-100, -40); g.lineTo(-86, 0); g.lineTo(-96, 24); g.fill(); g.beginPath(); g.moveTo(30, 14); g.lineTo(5, 40); g.lineTo(-5, 14); g.fill(); g.fillStyle = '#fff'; U.circle(g, 66, -6, 3); g.fill(); g.fillStyle = '#000'; U.circle(g, 67, -6, 1.8); g.fill(); g.strokeStyle = '#1d2f40'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(52 - i * 3, -4 + i * 2); g.lineTo(52 - i * 3, 4 + i * 2); g.stroke(); } });
  const turtle = U.sprite(110, (g) => { g.fillStyle = '#5fae5a'; g.beginPath(); g.ellipse(34, 4, 12, 9, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-26, 6, 14, 5, 0.5, 0, TAU); g.fill(); g.fillStyle = '#7a5a2a'; g.beginPath(); g.ellipse(0, -4, 32, 20, 0, Math.PI, 0); g.fill(); g.fillStyle = '#a07a3a'; g.beginPath(); g.ellipse(0, -4, 26, 14, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#5c4119'; g.lineWidth = 1.5; for (const x of [-14, 0, 14]) { g.beginPath(); g.moveTo(x, -4); g.lineTo(x * 0.8, -18); g.stroke(); } g.fillStyle = '#e8d9a8'; g.beginPath(); g.ellipse(0, -2, 30, 6, 0, 0, Math.PI); g.fill(); g.fillStyle = '#4e9a4a'; g.beginPath(); g.ellipse(10, 6, 20, 5, 0.3, 0, TAU); g.fill(); g.fillStyle = '#fff'; U.circle(g, 38, 1, 2.4); g.fill(); g.fillStyle = '#111'; U.circle(g, 38.6, 1, 1.2); g.fill(); });

  // ------------------------------------------------------------ static decor sprites
  const decorSpr = {};
  function decor(kind) {
    if (decorSpr[kind]) return decorSpr[kind];
    return (decorSpr[kind] = U.cache(170, 130, (g) => {
      g.translate(85, 124);
      switch (kind) {
        case 0:
          for (const [x, w, hh, c] of [[-46, 30, 70, '#a9b4c6'], [46, 30, 70, '#a9b4c6'], [0, 56, 92, '#bcc6d6']]) { g.fillStyle = c; g.fillRect(x - w / 2, -hh, w, hh); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x + w / 4, -hh, w / 4, hh); for (let k = 0; k < 3; k++) { g.fillStyle = c; g.fillRect(x - w / 2 + k * w / 2.3, -hh - 9, w / 4, 10); } g.fillStyle = '#e24b4b'; g.beginPath(); g.moveTo(x, -hh - 9); g.lineTo(x, -hh - 28); g.lineTo(x + 15, -hh - 22); g.lineTo(x, -hh - 18); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, -hh - 9); g.lineTo(x, -hh - 30); g.stroke(); }
          g.fillStyle = '#4a5160'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-12, -30); g.arc(0, -30, 12, Math.PI, 0); g.lineTo(12, 0); g.fill(); g.fillStyle = '#1d2330'; for (const x of [-46, 46, 0]) g.fillRect(x - 3, -56, 6, 14); g.fillStyle = 'rgba(70,160,90,.55)'; g.fillRect(-60, -6, 120, 6); break;
        case 1:
          g.fillStyle = '#7a4a22'; g.beginPath(); g.roundRect(-42, -42, 84, 42, 4); g.fill(); g.fillStyle = '#9a6330'; g.fillRect(-42, -42, 84, 10); g.strokeStyle = '#ffcf33'; g.lineWidth = 6; g.strokeRect(-36, -40, 72, 36); g.fillStyle = '#ffcf33'; g.fillRect(-6, -30, 12, 14); g.fillStyle = '#3a2410'; U.circle(g, 0, -23, 2.4); g.fill();
          g.fillStyle = '#ffd23f'; for (let i = 0; i < 9; i++) { U.circle(g, -34 + i * 8.5, -46 - (i % 3) * 3, 5); g.fill(); } g.fillStyle = '#fff'; U.circle(g, -10, -52, 4); g.fill(); g.fillStyle = '#e63946'; U.circle(g, 20, -50, 4); g.fill(); break;
        case 2:
          g.save(); g.rotate(-0.22); g.fillStyle = '#6b4526'; g.beginPath(); g.moveTo(-70, -20); g.quadraticCurveTo(-30, 6, 50, -6); g.lineTo(76, -42); g.lineTo(60, -30); g.lineTo(-68, -34); g.closePath(); g.fill(); g.strokeStyle = '#3d2814'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-60 + k * 20, -32); g.lineTo(-56 + k * 20, -4); g.stroke(); }
          g.fillStyle = '#5a3a20'; g.fillRect(-4, -92, 7, 66); g.fillStyle = 'rgba(230,230,230,.75)'; g.beginPath(); g.moveTo(3, -88); g.quadraticCurveTo(26, -70, 18, -46); g.lineTo(3, -50); g.fill(); g.fillStyle = 'rgba(60,150,90,.5)'; g.fillRect(-60, -12, 90, 6); g.restore(); break;
        default:
          for (const [x, hh] of [[-44, 78], [44, 56]]) { g.fillStyle = '#d7d3c4'; g.fillRect(x - 11, -hh, 22, hh); g.fillStyle = '#b8b3a0'; g.fillRect(x - 11, -hh, 6, hh); g.fillRect(x - 15, -hh - 6, 30, 8); g.fillRect(x - 15, -6, 30, 6); g.fillStyle = 'rgba(70,170,90,.55)'; g.fillRect(x - 11, -22, 22, 22); }
          g.fillStyle = '#d7d3c4'; g.beginPath(); g.moveTo(-44, -78); g.quadraticCurveTo(0, -112, 44, -62); g.lineTo(44, -56); g.lineTo(-44, -72); g.fill(); g.fillStyle = '#ffe28a'; U.circle(g, 0, -20, 7); g.fill(); g.fillStyle = '#ff8fab'; for (let i = 0; i < 4; i++) { U.circle(g, -20 + i * 12, -4, 5); g.fill(); }
      }
    }));
  }
  const coralSpr = {};
  function coral(kind) {
    if (coralSpr[kind]) return coralSpr[kind];
    return (coralSpr[kind] = U.cache(150, 130, (g) => {
      g.translate(75, 126); const r = U.rng(kind * 77 + 3);
      if (kind % 3 === 0) {
        // sea anemone: stubby column + a crown of fat tentacles with pale tips (home of the clownfish)
        const hue = [330, 280, 20, 160][kind % 4];
        g.fillStyle = `hsl(${hue},45%,38%)`; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-18, -18, -12, -26); g.lineTo(12, -26); g.quadraticCurveTo(18, -18, 16, 0); g.fill();
        for (let k = 0; k < 34; k++) { const a = -Math.PI + (k / 33) * Math.PI + (r() - 0.5) * 0.2, len = 26 + r() * 22, bx = Math.cos(a) * 10, by = -26;
          const ex = bx + Math.cos(a) * len * 0.8 + (r() - 0.5) * 8, ey = by + Math.sin(a) * len - 6;
          g.strokeStyle = `hsl(${hue},${60 + r() * 20}%,${55 + r() * 12}%)`; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * len * 0.4, by - len * 0.5, ex, ey); g.stroke();
          g.fillStyle = `hsl(${hue},80%,88%)`; U.circle(g, ex, ey, 3.4); g.fill(); }
      } else if (kind % 3 === 1) {
        for (const [x, rad, c] of [[-28, 30, '#e8d36f'], [14, 40, '#f29ac0'], [48, 22, '#8ee0b0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 0, rad, rad * 0.8, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(120,60,60,.35)'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x, 0, rad * (0.25 + k * 0.17), Math.PI, 0); g.stroke(); } }
      } else {
        g.strokeStyle = '#7a2fb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-10, -22); g.stroke(); g.fillStyle = 'rgba(190,80,230,.85)'; g.beginPath(); g.moveTo(-10, -20); g.bezierCurveTo(-60, -50, -50, -105, -10, -110); g.bezierCurveTo(30, -105, 40, -50, -10, -20); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(-10, -22); g.lineTo(-52 + k * 11, -98); g.stroke(); }
        for (const [x, h2, c] of [[40, 38, '#ffd23f'], [52, 28, '#ff9f1c'], [62, 44, '#ffe066']]) { g.fillStyle = c; g.beginPath(); g.roundRect(x - 5, -h2, 10, h2, 4); g.fill(); g.fillStyle = '#ff5d8f'; for (let k = -1; k <= 1; k++) { g.beginPath(); g.ellipse(x + k * 3, -h2 - 3, 2, 6, k * 0.4, 0, TAU); g.fill(); } }
      }
    }));
  }

  // ------------------------------------------------------------ background
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2fe0f0'); gr.addColorStop(0.35, '#1aa8e6'); gr.addColorStop(0.75, '#0d63c2'); gr.addColorStop(1, '#083a8a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const r = U.rng(3);
      for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H * 0.8, rad = 120 + r() * 220, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, 'rgba(130,240,255,.10)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      for (const [off, col, amp] of [[0.55, 'rgba(14,70,140,.7)', 38], [0.35, 'rgba(32,100,160,.75)', 26]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, H - 130 + Math.sin(x * 0.004 + off * 9) * amp + off * 20); g.lineTo(W, H); g.fill(); }
      const fg = g.createLinearGradient(0, H - 100, 0, H); fg.addColorStop(0, '#f6e7b8'); fg.addColorStop(1, '#cfae6a'); g.fillStyle = fg; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, floorY(x)); g.lineTo(W, H); g.fill();
      g.strokeStyle = 'rgba(160,120,50,.28)'; g.lineWidth = 2; for (let y = 14; y < 90; y += 14) { g.beginPath(); for (let x = 0; x <= W; x += 14) { const yy = floorY(x) + y + Math.sin(x * 0.03 + y) * 3; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      reef = []; const rr = U.rng(21), n = Math.max(5, Math.round(W / 240)); for (let i = 0; i < n; i++) { const x = (i + 0.2 + rr() * 0.6) * W / n, k = i % 3 === 0 ? (i % 2 ? 3 : 0) : (rr() * 6) | 0; reef.push({ x, k }); }
      // rock piles with dark caves (small fish hide in them when something big shows up)
      caves = []; const nc = Math.max(2, Math.round(W / 650)); for (let i = 0; i < nc; i++) { let x = (i + 0.5) * W / nc + (rr() - 0.5) * 120; for (const rf of reef) if (Math.abs(rf.x - x) < 90) x = rf.x + (x < rf.x ? -95 : 95); const fy = floorY(x), R = 46 + rr() * 22;
        g.fillStyle = 'rgba(0,20,60,.35)'; U.ellipse(g, x + 8, fy + 4, R * 1.5, 14); g.fill();
        for (const [dx, dy, rad, c] of [[-R * 0.7, -R * 0.35, R * 0.62, '#4e5672'], [R * 0.75, -R * 0.3, R * 0.58, '#565e7c'], [0, -R * 0.85, R * 0.7, '#5e6788'], [-R * 0.25, -R * 1.25, R * 0.45, '#68729a'], [R * 0.4, -R * 1.1, R * 0.4, '#626c92']]) { g.fillStyle = c; U.blob(g, x + dx, fy + dy, rad, (rr() * 1e6) | 0, 0.18, 14); g.fill(); g.fillStyle = 'rgba(200,230,255,.12)'; U.blob(g, x + dx - rad * 0.2, fy + dy - rad * 0.35, rad * 0.5, (rr() * 1e6) | 0, 0.2, 10); g.fill(); }
        const oy = fy - R * 0.45; g.fillStyle = '#081530'; U.blob(g, x, oy, R * 0.42, (rr() * 1e6) | 0, 0.12, 14); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, x, oy + R * 0.1, R * 0.38, R * 0.2); g.fill();
        for (let k = 0; k < 14; k++) { const a = -Math.PI * rr(), d = R * (0.6 + rr() * 0.6); g.fillStyle = U.pick(['#3fae6a', '#7ac85a', '#c84a7a', '#e8a040']); U.circle(g, x + Math.cos(a) * d * 1.2, fy - R * 0.5 + Math.sin(a) * d, 2 + rr() * 3); g.fill(); }
        caves.push({ x, y: oy, r: R * 0.42 }); }
      for (const rf of reef) g.drawImage(coral(rf.k), rf.x - 75, floorY(rf.x) - 106);
    });
    rays = U.cache(W, H, (g) => { for (let i = 0; i < 7; i++) { const x = (i + 0.3) * W / 6, w = 50 + (i % 3) * 30; const gr = g.createLinearGradient(x, 0, x - 140, H); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 200, H); g.lineTo(x - 140, H); g.fill(); } });
    vig = U.vignette(W, H, 0.45, 0.45, '0,15,70');
    caustic = U.cache(300, 300, (g) => { const r = U.rng(5); g.filter = 'blur(1.4px)'; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.4; for (let i = 0; i < 40; i++) { const x = r() * 300, y = r() * 300, rad = 12 + r() * 30; for (const ox of [-300, 0, 300]) for (const oy of [-300, 0, 300]) { g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU, rr2 = rad * (0.7 + 0.5 * Math.sin(k * 2.3 + i)); const px = x + ox + Math.cos(a) * rr2, py = y + oy + Math.sin(a) * rr2 * 0.8; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } } });
  }

  function mkFish(kind, n, o = {}) {
    for (let i = 0; i < n; i++) { const z = 0.6 + Math.random() * 0.4, d = Math.random() < 0.5 ? 1 : -1; fish.push({ kind, x: Math.random() * E.w, y: 50 + Math.random() * (E.h - 200), vx: d * U.rand(20, 40), vy: 0, dir: d, flip: d, ph: Math.random() * TAU, z, school: o.school || kind, inflate: 1, sc: (o.sc || 1) * (0.85 + Math.random() * 0.3) * z, ate: 0 }); }
  }
  function init() {
    makeBg(); fish = [];
    mkFish('tetra', 30, { school: 'tetra' }); mkFish('yellow', 8); mkFish('blue', 6); mkFish('clown', 6); mkFish('angel', 5); mkFish('gold', 4, { sc: 1.1 }); mkFish('puffer', 2); mkFish('betta', 3);
    for (let i = 0; i < 3; i++) fish.push({ kind: 'horse', x: Math.random() * E.w, y: E.h - 200 - Math.random() * 120, vx: 0, vy: 0, dir: 1, flip: 1, ph: Math.random() * TAU, z: 0.9, sc: 1, school: 'horse', inflate: 1 });
    fish.push({ kind: 'shark', x: E.w * 0.3, y: E.h * 0.35, vx: 22, vy: 0, dir: 1, flip: 1, ph: 0, z: 0.55, sc: 1.2, school: 'shark', inflate: 1 }, { kind: 'turtle', x: E.w * 0.7, y: E.h * 0.5, vx: -18, vy: 0, dir: -1, flip: -1, ph: 0, z: 1, sc: 1, school: 'turtle', inflate: 1 });
    jelly = Array.from({ length: 6 }, () => ({ x: Math.random() * E.w, y: 80 + Math.random() * (E.h - 300), ph: Math.random() * TAU, s: 0.7 + Math.random() * 0.7, hue: [300, 190, 330, 260][(Math.random() * 4) | 0] }));
    crabs = [{ x: E.w * 0.25, dir: 1, ph: 0, k: 'crab' }, { x: E.w * 0.6, dir: -1, ph: 2, k: 'crab' }, { x: E.w * 0.8, dir: 1, ph: 1, k: 'star' }, { x: E.w * 0.45, dir: 1, ph: 4, k: 'star' }];
    extras = [{ kind: 'manta', x: -200, y: E.h * 0.3, vx: 40, t: 0, wait: 8 }];
    const W = E.w, H = E.h;
    snow = Array.from({ length: Math.round(W * H / 25000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(3, 9), s: U.rand(0.8, 2) }));
    octo = { x: W * 0.35, y: 0, vx: 12, hue: 20, th: 20, ht: 0, swim: 0, vy: 0, ph: 0, cool: 0 };
    const den = reef.length ? (reef[reef.length - 1].x + 90) % W : W * 0.7;
    eel = { x: den, out: 0, target: 0.6, t: 0, jaw: 0 };
    squid = { x: -100, y: H * 0.4, vx: 0, vy: 0, a: 0, pulse: 0, wait: 15 };
    whale = { x: -700, y: H * 0.42, wait: 20, type: 'shark' };
    farSub = { x: -200, y: H * 0.3, dir: 1, wait: 35 };
    hermit = { x: W * 0.55, dir: 1, hide: 0, ph: 0, wait: 0 };
  }
  const whaleSpr = U.cache(640, 240, (g) => { g.translate(320, 120);
    g.fillStyle = '#21486e'; g.beginPath(); g.moveTo(250, 0); g.bezierCurveTo(240, -50, 120, -70, -40, -50); g.bezierCurveTo(-140, -36, -200, -20, -240, -6); g.lineTo(-300, -70); g.lineTo(-282, 0); g.lineTo(-300, 60); g.lineTo(-240, 8); g.bezierCurveTo(-180, 30, -60, 56, 60, 50); g.bezierCurveTo(170, 46, 246, 30, 250, 0); g.fill();
    g.beginPath(); g.moveTo(30, -56); g.lineTo(-10, -110); g.lineTo(-40, -52); g.fill(); g.beginPath(); g.moveTo(80, 40); g.lineTo(30, 100); g.lineTo(10, 46); g.fill();
    g.fillStyle = '#d8e8f2'; const r = U.rng(4); for (let i = 0; i < 120; i++) { const x = -230 + r() * 470, y = -50 + r() * 80; if (Math.abs(y) > 46 - Math.abs(x) * 0.12) continue; U.circle(g, x, y, 2 + r() * 2.5); g.fill(); }
    g.strokeStyle = 'rgba(200,225,240,.5)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-120 + i * 70, -40); g.lineTo(-100 + i * 70, 30); g.stroke(); }
    g.fillStyle = '#16324f'; g.beginPath(); g.moveTo(250, 6); g.quadraticCurveTo(200, 18, 180, 8); g.lineTo(250, 0); g.fill(); });
  init();

  // ------------------------------------------------------------ icons -> glass air bubbles
  // One bubble per (round) icon group. Fish avoid them, nose at them, and they shed little bubbles.
  let domes = [], domeT = 0;
  const humpSpr = U.cache(720, 280, (g) => { g.translate(360, 140);
    g.fillStyle = '#2a3a52'; g.beginPath(); g.moveTo(290, -4); g.bezierCurveTo(280, -50, 150, -66, -20, -50); g.bezierCurveTo(-140, -38, -230, -16, -280, -4); g.lineTo(-340, -46); g.quadraticCurveTo(-320, -6, -300, 0); g.quadraticCurveTo(-320, 6, -340, 46); g.lineTo(-280, 6); g.bezierCurveTo(-200, 34, -60, 58, 80, 50); g.bezierCurveTo(200, 42, 290, 26, 290, -4); g.fill();
    g.fillStyle = '#c8d4e0'; g.beginPath(); g.moveTo(270, 14); g.bezierCurveTo(200, 40, 80, 52, -60, 42); g.bezierCurveTo(60, 30, 190, 22, 270, 14); g.fill();
    g.strokeStyle = 'rgba(40,55,75,.6)'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(250 - k * 8, 16 + k * 3); g.quadraticCurveTo(120, 34 + k * 2, -20, 40 + k * 0.5); g.stroke(); }
    g.fillStyle = '#b8c6d4'; g.beginPath(); g.moveTo(120, 30); g.quadraticCurveTo(60, 110, -40, 130); g.quadraticCurveTo(40, 90, 80, 30); g.fill();
    g.fillStyle = '#2a3a52'; g.beginPath(); g.moveTo(-60, -48); g.lineTo(-90, -66); g.lineTo(-100, -44); g.fill();
    g.fillStyle = '#4a5a72'; for (const [x, y] of [[260, -20], [240, -30], [270, -10], [220, -38]]) { U.circle(g, x, y, 4); g.fill(); }
    g.fillStyle = '#0a1420'; U.circle(g, 220, 4, 4); g.fill(); });

  function drawDome(g, d, t) {
    const k = U.outBack(U.clamp(d.grow, 0, 1)); if (k < 0.03) return;
    const R = d.R * k, w1 = Math.sin(t * 1.3 + d.seed) * 0.025, w2 = Math.cos(t * 1.7 + d.seed * 0.3) * 0.025 + d.poke;
    g.save(); g.translate(d.cx, d.cy + Math.sin(t * 0.6 + d.seed) * 3); g.scale(1 + w1 - w2 * 0.5, 1 - w1 + w2);
    g.fillStyle = 'rgba(190,240,255,.10)'; U.circle(g, 0, 0, R); g.fill();
    // rim: brighter at the bottom-right (refraction) and top-left (reflection)
    g.lineWidth = 2.2; g.strokeStyle = 'rgba(220,250,255,.55)'; U.circle(g, 0, 0, R); g.stroke();
    g.lineWidth = 6; g.strokeStyle = 'rgba(140,220,255,.18)'; g.beginPath(); g.arc(0, 0, R - 4, 0.1, 1.9); g.stroke();
    g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(0, 0, R * 0.86, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; U.ellipse(g, -R * 0.5, -R * 0.62, R * 0.07, R * 0.04, -0.7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * 0.9, Math.PI * 0.15, Math.PI * 0.55); g.stroke();
    g.restore();
  }
  function updDomes(dt) {
    domeT -= dt;
    if (domeT < 0) { domeT = 0.25; const old = domes; domes = U.roundGroups(E.icons, 135, 22, 64); for (const d of domes) { const o = old.find((q) => Math.hypot(q.cx - d.cx, q.cy - d.cy) < 40); d.poke = o ? o.poke : 0; d.pv = o ? o.pv : 0; } }
    for (const d of domes) { d.pv += (-d.poke * 60 - d.pv * 4) * dt; d.poke += d.pv * dt; if (Math.random() < dt * 0.5 * d.grow) bubbles.push({ x: d.cx + U.rand(-d.R * 0.4, d.R * 0.4), y: d.cy - d.R + 4, r: U.rand(2, 5), ph: Math.random() * 6 }); }
  }

  function drawFish(g, f) {
    if (f.kind === 'shark' || f.kind === 'turtle' || f.kind === 'horse') {
      const s = f.kind === 'shark' ? shark : f.kind === 'turtle' ? turtle : horse;
      g.save(); g.translate(f.x, f.y); g.scale(f.flip * f.sc, f.sc); if (f.kind === 'shark') { g.globalAlpha = 0.5; g.rotate(Math.sin(f.ph) * 0.03); } else if (f.kind === 'turtle') g.rotate(Math.sin(f.ph * 0.5) * 0.12); else g.rotate(Math.sin(f.ph) * 0.08);
      g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); return;
    }
    const s = f.kind === 'puffer' && f.inflate > 1.4 ? puffed : spr(f.kind);
    g.save(); g.translate(f.x, f.y); g.rotate(U.clamp(f.vy / 90, -0.4, 0.4) * f.flip); g.scale(f.flip * f.sc, f.sc);
    const wig = Math.sin(f.ph) * 0.07; g.rotate(wig); g.transform(1, 0, wig * 0.6, 1, 0, 0);
    if (f.z < 0.8) g.globalAlpha = 0.7 + (f.z - 0.6) * 1.5;
    g.drawImage(s, -s.width / 2, -s.height / 2);
    if (f.ate > 0) { g.globalAlpha = f.ate; g.fillStyle = '#fff'; U.circle(g, 16, 0, 3); g.fill(); }
    g.restore();
  }
  function drawJelly(g, j) {
    const t = E.time, p = Math.sin(t * 1.6 + j.ph), s = j.s * 28, w = s * (1 + p * 0.12), h = s * (0.8 - p * 0.1);
    g.save(); g.translate(j.x, j.y);
    g.strokeStyle = `hsla(${j.hue},90%,80%,.55)`; g.lineWidth = 2; g.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * w * 0.3, 0); for (let k = 1; k <= 7; k++) g.lineTo(i * w * 0.3 + Math.sin(t * 2 + k * 0.7 + i) * 5 * k * 0.4, k * s * 0.55); g.stroke(); }
    g.fillStyle = `hsla(${j.hue},95%,70%,.07)`; U.circle(g, 0, h * 0.2, w * 1.9); g.fill();
    g.fillStyle = `hsla(${j.hue},90%,72%,.6)`; g.beginPath(); g.ellipse(0, 0, w, h, 0, Math.PI, 0); g.quadraticCurveTo(w * 0.5, h * 0.4, 0, h * 0.2); g.quadraticCurveTo(-w * 0.5, h * 0.4, -w, 0); g.fill();
    g.fillStyle = `hsla(${j.hue},100%,92%,.5)`; g.beginPath(); g.ellipse(-w * 0.25, -h * 0.4, w * 0.3, h * 0.25, -0.4, 0, TAU); g.fill();
    g.restore();
  }
  function drawManta(g, m) {
    const f = Math.sin(E.time * 2 + m.t); g.save(); g.translate(m.x, m.y); g.globalAlpha = 0.85; g.fillStyle = '#26364d';
    g.beginPath(); g.moveTo(60, 0); g.bezierCurveTo(30, -12 - f * 14, -10, -50 - f * 26, -60, -34 - f * 30); g.bezierCurveTo(-30, -14, -22, -6, -40, 0); g.bezierCurveTo(-22, 8, -30, 18, -60, 34 + f * 6); g.bezierCurveTo(-10, 30, 30, 12, 60, 0); g.fill();
    g.fillStyle = '#e8eef5'; U.ellipse(g, 6, 0, 30, 5); g.fill(); g.strokeStyle = '#26364d'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-110, Math.sin(E.time * 3) * 8); g.stroke(); g.fillStyle = '#fff'; U.circle(g, 48, -3, 2); g.fill(); g.restore();
  }

  // ------------------------------------------------------------ bottom dwellers & big visitors
  function scare() { octo.th = 0; octo.ht = 4; octo.swim = Math.max(octo.swim, 1); octo.vy = -160; octo.vx = (Math.random() < 0.5 ? -1 : 1) * 120; for (let i = 0; i < 14; i++) ink.push({ x: octo.x + U.rand(-14, 14), y: floorY(octo.x) - 30 - octo.swim + U.rand(-10, 10), r: U.rand(8, 18), t: 0, vx: U.rand(-20, 20), vy: U.rand(-10, 20) }); if (quipCool < 0) { E.say(octo.x, floorY(octo.x) - 80 - octo.swim, U.pick(['eight arms, zero chill', 'ink is my love language', 'you saw nothing. you saw ink.']), 2); quipCool = 5; } }
  function updCritters(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse;
    for (const p of snow) { p.y += p.v * dt; p.x += Math.sin(t * 0.3 + p.y * 0.01) * 3 * dt; if (p.y > H) { p.y = 0; p.x = Math.random() * W; } }
    // octopus: crawls, changes colour, jets up and sinks back
    const o = octo; o.ph += dt; o.ht -= dt; if (o.ht < 0) { o.th = U.pick([20, 300, 190, 40, 340, 160]); o.ht = U.rand(4, 9); }
    o.hue += U.wrapAng((o.th - o.hue) / 57.3) * 57.3 * Math.min(1, dt * 1.5);
    if (o.swim > 0) { o.vy += 70 * dt; o.swim = Math.max(0, o.swim - o.vy * dt); o.x += o.vx * dt; o.vx *= 1 - dt * 0.8; if (o.swim <= 0) { o.vy = 0; o.vx = (Math.random() < 0.5 ? -1 : 1) * 12; } }
    else { o.x += o.vx * dt; if (Math.random() < dt * 0.1) o.vx = U.rand(-16, 16); if (Math.random() < dt * 0.03) { o.swim = 1; o.vy = -120; o.vx = U.rand(-60, 60); } }
    if (o.x < 60) o.vx = Math.abs(o.vx); if (o.x > W - 60) o.vx = -Math.abs(o.vx);
    o.cool -= dt; if (m.power > 0.3 && o.cool < 0 && U.dist(m.x, m.y, o.x, floorY(o.x) - 30 - o.swim) < 80) { scare(); o.cool = 6; }
    for (let i = ink.length - 1; i >= 0; i--) { const q = ink[i]; q.t += dt; q.r += dt * 16; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > 4) ink.splice(i, 1); }
    // moray eel in its den
    const e = eel; e.t -= dt; if (e.t < 0) { e.target = U.pick([0, 0.4, 0.7, 1]); e.t = U.rand(3, 7); }
    if (m.power > 0.3 && U.dist(m.x, m.y, e.x, floorY(e.x) - 50) < 120) e.target = 0;
    e.out += (e.target - e.out) * Math.min(1, dt * (e.target < e.out ? 5 : 1.2)); e.jaw = Math.max(0, Math.sin(t * 1.3 + 1)) * 0.6;
    if (e.out > 0.9 && quipCool < 0 && Math.random() < dt * 0.05) { E.say(e.x + 30, floorY(e.x) - 110, U.pick(['I live here. rent free.', 'what are YOU looking at? the glass works both ways.', 'I bite. mostly emails.']), 2.5); quipCool = 8; }
    // squid: jet pulses
    const q = squid; if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) { q.x = Math.random() < 0.5 ? -80 : W + 80; q.y = U.rand(H * 0.2, H * 0.6); q.dir = q.x < 0 ? 1 : -1; } }
    else { q.pulse -= dt; if (q.pulse < 0) { q.pulse = U.rand(1.2, 2.2); q.vx += q.dir * 150; q.vy += U.rand(-40, 40); } q.vx *= 1 - dt * 1.4; q.vy *= 1 - dt * 1.4; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < -150 || q.x > W + 150) q.wait = U.rand(20, 45); }
    // whale shark far away
    if (whale.wait > 0) whale.wait -= dt; else { whale.x += 16 * dt; if (whale.x > W + 700) { whale.x = -700; whale.wait = U.rand(45, 90); whale.y = U.rand(H * 0.25, H * 0.55); whale.type = whale.type === 'shark' ? 'hump' : 'shark'; } else if (whale.type === 'hump' && quipCool < 0 && whale.x > W * 0.4 && whale.x < W * 0.45) { E.say(whale.x, whale.y - 60, U.pick(['~ a 40-minute whale ballad ~', 'just passing through. it takes a while.', 'my song has no chorus. only feelings.']), 3); quipCool = 8; } }
    // far-off research submarine
    if (farSub.wait > 0) farSub.wait -= dt; else { farSub.x += farSub.dir * 14 * dt; if (farSub.x > W + 220 || farSub.x < -220) { farSub.dir = Math.random() < 0.5 ? 1 : -1; farSub.x = farSub.dir > 0 ? -200 : W + 200; farSub.y = U.rand(H * 0.18, H * 0.5); farSub.wait = U.rand(60, 120); } }
    // a big shark cruises right past the glass now and then - small fish bolt for the caves
    bigT -= dt; if (!bigShark && bigT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; bigShark = { x: dir > 0 ? -300 : W + 300, y: U.rand(H * 0.3, H * 0.6), dir, ph: 0, said: false }; }
    if (bigShark) { const b = bigShark; b.x += b.dir * 75 * dt; b.ph += dt * 2; b.y += Math.sin(b.ph * 0.3) * 10 * dt; if (!b.said && b.x > W * 0.15 && b.x < W * 0.85 && quipCool < 0) { b.said = true; const f = fish.find((q) => !q.hidden && q.kind === 'yellow') || fish[0]; E.say(f.x, f.y, U.pick(['shark! act natural. look like a rock.', 'everybody to the caves! not you, Kevin, you are a rock.', 'he is vegan. he SAYS he is vegan.']), 2.4); quipCool = 5; } if (b.x < -360 || b.x > W + 360) { bigShark = null; bigT = U.rand(50, 100); } }
    // hermit crab
    const h = hermit; h.ph += dt; const near = m.power > 0.3 && U.dist(m.x, m.y, h.x, floorY(h.x) - 14) < 90; h.hide += ((near ? 1 : 0) - h.hide) * Math.min(1, dt * 6);
    if (h.hide < 0.3) { h.wait -= dt; if (h.wait < 0) { h.x += h.dir * 9 * dt; if (Math.random() < dt * 0.2) { h.wait = U.rand(1, 4); if (Math.random() < 0.4) h.dir *= -1; } } if (h.x < 40) h.dir = 1; if (h.x > W - 40) h.dir = -1; }
  }
  function drawCritters(g, t) {
    // eel den + eel
    const e = eel, fy = floorY(e.x);
    g.fillStyle = '#5a4526'; U.ellipse(g, e.x, fy + 4, 30, 12); g.fill(); g.fillStyle = '#1b1208'; U.ellipse(g, e.x, fy + 6, 22, 8); g.fill();
    if (e.out > 0.03) {
      const L = 95 * e.out; g.save(); g.beginPath(); g.rect(e.x - 200, 0, 400, fy + 6); g.clip();
      g.lineCap = 'round'; const pts = []; for (let i = 0; i <= 12; i++) { const f = i / 12; pts.push([e.x + Math.sin(t * 1.5 + f * 3) * 8 * f + f * 14, fy + 8 - f * L]); }
      for (const [w, c] of [[24, '#3f5a1c'], [20, '#6f8f2a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
      g.fillStyle = '#d8d24a'; for (let i = 2; i < 12; i++) { const [x, y] = pts[i]; U.circle(g, x + ((i * 7) % 5) - 2, y, 2); g.fill(); }
      const [hx, hy] = pts[12]; g.translate(hx, hy); g.rotate(-0.2);
      g.fillStyle = '#6f8f2a'; g.beginPath(); g.ellipse(6, -2, 20, 11, 0, 0, TAU); g.fill();
      g.fillStyle = '#2a1010'; g.beginPath(); g.moveTo(4, 2); g.lineTo(28, -2 - e.jaw * 4); g.lineTo(28, 6 + e.jaw * 10); g.closePath(); g.fill();
      g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(10 + k * 4.5, 0); g.lineTo(12 + k * 4.5, 3); g.lineTo(14 + k * 4.5, 0); g.fill(); }
      g.fillStyle = '#fff6a0'; U.circle(g, 12, -7, 3.4); g.fill(); g.fillStyle = '#000'; U.circle(g, 13, -7, 1.8); g.fill();
      g.restore();
    }
    // hermit crab
    const h = hermit, hy2 = floorY(h.x) - 4; g.save(); g.translate(h.x, hy2); g.scale(h.dir, 1);
    if (h.hide < 0.7) { const k = 1 - h.hide; g.strokeStyle = '#c0502a'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(10, -6); g.lineTo(18 + i * 3, 2 + Math.sin(h.ph * 8 + i) * 2 * k); g.stroke(); } g.fillStyle = '#e06a3a'; U.ellipse(g, 14 * k + 4, -8, 7 * k, 5 * k); g.fill(); U.circle(g, 20 * k + 4, -12, 4 * k); g.fill(); g.strokeStyle = '#7a2e15'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(14, -12); g.lineTo(15, -20 * k); g.moveTo(17, -12); g.lineTo(19, -19 * k); g.stroke(); g.fillStyle = '#111'; U.circle(g, 15, -20 * k, 1.6); g.fill(); U.circle(g, 19, -19 * k, 1.6); g.fill(); }
    g.fillStyle = '#e9d3b0'; g.beginPath(); g.ellipse(-4, -12, 16, 12, -0.3, 0, TAU); g.fill(); g.strokeStyle = '#b48a5a'; g.lineWidth = 2; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = 13 - a; g.lineTo(-4 + Math.cos(a) * r * 0.95, -12 + Math.sin(a) * r * 0.75); } g.stroke(); g.restore();
    // octopus
    const o = octo, oy = floorY(o.x) - 12 - o.swim, col = (l, a = 1) => `hsla(${o.hue},62%,${l}%,${a})`;
    g.save(); g.translate(o.x, oy); g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const base = (i < 4 ? -1 : 1) * (0.35 + (i % 4) * 0.32), dir = base > 0 ? 1 : -1; let x = Math.cos(base) * 6 * dir, y = 0, a = o.swim > 0 ? Math.PI / 2 + base * 0.25 : dir > 0 ? 0.1 : Math.PI - 0.1;
      for (let s = 0; s < 8; s++) { const nx = x + Math.cos(a) * 6, ny = y + Math.sin(a) * 6; g.strokeStyle = col(48 - s * 2); g.lineWidth = 7 - s * 0.75; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); if (s > 1 && s % 2 === 0) { g.fillStyle = col(82); U.circle(g, nx, ny + 1.5, 1.2); g.fill(); } x = nx; y = ny; a += Math.sin(t * 2.4 + i * 1.3 + s * 0.6) * 0.35 - (o.swim > 0 ? 0 : dir * 0.12); }
    }
    g.fillStyle = col(50); g.beginPath(); g.ellipse(0, -18, 16, 20, Math.sin(t) * 0.1, 0, TAU); g.fill();
    g.fillStyle = col(62, 0.8); g.beginPath(); g.ellipse(-5, -26, 7, 9, -0.3, 0, TAU); g.fill();
    g.fillStyle = col(30, 0.5); for (let k = 0; k < 6; k++) { U.circle(g, Math.sin(k * 2.1) * 10, -22 + Math.cos(k * 1.7) * 10, 1.6); g.fill(); }
    for (const sx of [-8, 8]) { g.fillStyle = col(70); U.circle(g, sx, -4, 5); g.fill(); g.fillStyle = '#fff6d0'; U.circle(g, sx, -4, 3.4); g.fill(); g.fillStyle = '#111'; g.fillRect(sx - 2.4, -4.8, 4.8, 1.6); }
    g.restore();
    for (const q of ink) { g.fillStyle = `rgba(15,10,25,${0.5 * (1 - q.t / 4)})`; U.circle(g, q.x, q.y, q.r); g.fill(); }
    // squid
    const q = squid;
    if (q.wait <= 0) {
      const a = Math.atan2(q.vy, q.vx || q.dir); g.save(); g.translate(q.x, q.y); g.rotate(Math.abs(q.vx) > 5 ? a : (q.dir > 0 ? 0 : Math.PI)); const sq = 1 - Math.max(0, q.pulse - 0.9) * 0.4;
      g.strokeStyle = 'rgba(255,190,200,.7)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-8, i * 1.6); g.quadraticCurveTo(-26, i * 4 + Math.sin(t * 6 + i) * 3, -36 - Math.abs(i) * 2, i * 5); g.stroke(); }
      g.lineWidth = 1.6; for (const i of [-1, 1]) { g.beginPath(); g.moveTo(-8, i * 2); g.quadraticCurveTo(-40, i * 8 + Math.sin(t * 4) * 6, -62, i * 4); g.stroke(); }
      g.fillStyle = 'rgba(255,170,185,.88)'; g.beginPath(); g.ellipse(14, 0, 26 * sq, 9 / sq, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(34, 0); g.lineTo(46, -10); g.lineTo(42, 0); g.lineTo(46, 10); g.fill();
      g.fillStyle = 'rgba(200,70,110,.5)'; for (let k = 0; k < 6; k++) { U.circle(g, 2 + k * 6, Math.sin(k) * 3, 1.5); g.fill(); }
      g.fillStyle = '#fff'; U.circle(g, -4, -4, 3); g.fill(); g.fillStyle = '#111'; U.circle(g, -4, -4, 1.7); g.fill(); g.restore();
    }
  }

  const HIDERS = { tetra: 1, yellow: 1, blue: 1, gold: 1, betta: 1, angel: 1 };
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    const m = E.mouse, t = E.time, W = E.w, H = E.h; quipCool -= dt;
    updDomes(dt); updCritters(dt);
    for (const f of fish) {
      if (f.kind === 'shark') { f.vx = f.dir * 24; f.x += f.vx * dt; f.y = H * 0.3 + Math.sin(t * 0.1) * 80; f.ph += dt * 1.2; if (f.x > W + 200) f.dir = -1; if (f.x < -200) f.dir = 1; f.flip += (f.dir - f.flip) * Math.min(1, dt * 0.8); continue; }
      if (f.kind === 'turtle') { f.vx = f.dir * 22; f.x += f.vx * dt; f.y += Math.sin(t * 0.3) * 14 * dt; f.ph += dt * 3; if (f.x > W + 100) f.dir = -1; if (f.x < -100) f.dir = 1; f.flip += (f.dir - f.flip) * Math.min(1, dt * 2); if (quipCool < 0 && Math.random() < dt * 0.01) { E.say(f.x, f.y, U.pick(['been swimming since the 90s, dude', 'I have no keys. or hands. or worries.', 'the current knows where we are going']), 3); quipCool = 8; } continue; }
      if (f.kind === 'horse') { f.ph += dt * 3; f.y += Math.sin(t * 0.8 + f.ph) * 6 * dt; f.x += Math.sin(t * 0.3 + f.ph) * 4 * dt; f.y = U.clamp(f.y, 160, floorY(f.x) - 40); continue; }
      let ax = 0, ay = 0, n = 0, cx = 0, cy = 0, nx = 0, ny = 0, sx = 0, sy = 0;
      for (const o of fish) { if (o === f || o.kind === 'shark' || o.kind === 'turtle') continue; const dx = o.x - f.x, dy = o.y - f.y, d2 = dx * dx + dy * dy; if (d2 > 9000) continue; const d = Math.sqrt(d2) || 1; if (d < 26 * f.sc + 10) { sx -= dx / d; sy -= dy / d; } if (o.school === f.school) { n++; cx += o.x; cy += o.y; nx += o.vx; ny += o.vy; } }
      if (n) { ax += (cx / n - f.x) * 0.015 + (nx / n - f.vx) * 0.05; ay += (cy / n - f.y) * 0.012 + (ny / n - f.vy) * 0.04; }
      ax += sx * 90; ay += sy * 60;
      for (const d of domes) { const dx = f.x - d.cx, dy = f.y - d.cy, dd = Math.hypot(dx, dy) || 1, edge = d.R * d.grow + 18; if (dd < edge + 30) { const push = (edge + 30 - dd) * 4; ax += (dx / dd) * push; ay += (dy / dd) * push; if (dd < edge + 12 && Math.random() < dt * 0.3) { d.pv += 0.6; if (quipCool < 0 && Math.random() < 0.3) { E.say(f.x, f.y, U.pick(['is this a snow globe for fish?', 'hello? the desktop is calling', 'free air, limited time only']), 2); quipCool = 7; } } } }
      // hide in the rock caves when a big shark (or your finger) gets too close
      if (caves.length && HIDERS[f.kind]) { const threat = (bigShark && U.dist(f.x, f.y, bigShark.x, bigShark.y) < 420) || (monster && Math.abs(monster.x - f.x) < 520) || (m.power > 0.2 && U.dist(f.x, f.y, m.x, m.y) < 90); if (threat) f.hideT = 4 + Math.random() * 3; f.hideT = Math.max(0, (f.hideT || 0) - dt);
        if (f.hideT > 0) { if (!f.cave) { let bc = null, bd = 1e9; for (const c of caves) { const d = U.dist(f.x, f.y, c.x, c.y); if (d < bd) { bd = d; bc = c; } } f.cave = bc; } const c = f.cave, d = U.dist(f.x, f.y, c.x, c.y); ax += (c.x - f.x) * 3; ay += (c.y - f.y) * 3; if (d < c.r * 0.8) { f.vx *= 0.8; f.vy *= 0.8; } f.hidden = Math.min(1, (f.hidden || 0) + (d < c.r * 0.9 ? dt * 3 : 0)); f.flee = 2.6; }
        else { f.cave = null; f.hidden = Math.max(0, (f.hidden || 0) - dt * 2); f.flee = 1; } }
      if (f.kind === 'clown' && reef.length) { let home = null, hd = 1e9; for (const r of reef) if (r.k % 3 === 0) { const d = Math.abs(r.x - f.x); if (d < hd) { hd = d; home = r; } } if (home) { const hy = floorY(home.x) - 70; ax += (home.x - f.x) * 0.25; ay += (hy - f.y) * 0.25; } }
      const mg = 70; if (f.x < mg) ax += 120; if (f.x > W - mg) ax -= 120; if (f.y < 50) ay += 160; const fl = floorY(f.x) - 40; if (f.y > fl) ay -= (f.y - fl) * 3;
      ax += Math.cos(t * 0.3 + f.ph * 7) * 8; ay += Math.sin(t * 0.4 + f.ph * 5) * 5; ay *= 0.75;
      let boost = f.flee || 1, nearest = null, nd = 300; for (const fd of food) { const d = U.dist(f.x, f.y, fd.x, fd.y); if (d < nd) { nd = d; nearest = fd; } }
      if (nearest && f.kind !== 'puffer') { ax += (nearest.x - f.x) * 0.9; ay += (nearest.y - f.y) * 0.9; boost = 1.7; if (nd < 14) { nearest.eaten = true; f.ate = 1; if (quipCool < 0 && Math.random() < 0.25) { E.say(f.x, f.y, U.pick(['five-star flake', 'compliments to the chef', 'I was promised shrimp']), 1.2); quipCool = 3; } } }
      let md = 9999; if (m.power > 0.2) { md = U.dist(f.x, f.y, m.x, m.y); if (md < 190) { const k = (1 - md / 190) * m.power; ax += ((f.x - m.x) / md) * k * 1100; ay += ((f.y - m.y) / md) * k * 900; boost = 1 + k * 1.6; } }
      if (f.kind === 'puffer') { f.inflate += ((md < 170 ? 1.9 : 1) - f.inflate) * Math.min(1, dt * 5); if (md < 120 && quipCool < 0 && Math.random() < dt * 2) { E.say(f.x, f.y, U.pick(['personal space, please', 'I am not fat, I am defensively round', 'puffing is a reasonable response']), 2.5); quipCool = 7; } }
      f.vx += ax * dt; f.vy += ay * dt;
      const base = { tetra: 55, yellow: 48, blue: 44, clown: 36, angel: 30, gold: 32, puffer: 26, betta: 30 }[f.kind] || 40, sp = Math.hypot(f.vx, f.vy), mx = base * boost;
      if (sp > mx) { f.vx *= mx / sp; f.vy *= mx / sp; } else if (sp < base * 0.45) { f.vx *= 1.04; }
      f.x += f.vx * dt; f.y += f.vy * dt; if (Math.abs(f.vx) > 6) f.dir = f.vx > 0 ? 1 : -1; f.flip += (f.dir - f.flip) * Math.min(1, dt * 7);
      f.ph += dt * (5 + sp * 0.1); f.ate = Math.max(0, f.ate - dt * 1.5);
      if (f.kind === 'angel' && quipCool < 0 && Math.random() < dt * 0.012) { E.say(f.x, f.y, U.pick(['I am a fish. the horse thing is a rumour.', 'my husband is pregnant. long story.', 'I swim upright out of principle']), 3); quipCool = 8; }
      if (f.kind === 'clown' && quipCool < 0 && Math.random() < dt * 0.01) { E.say(f.x, f.y, U.pick(['I am a clownfish and I have never told a joke', 'the anemone is my landlord', 'stinging hugs only']), 3); quipCool = 8; }
    }
    for (const j of jelly) { const p = Math.sin(t * 1.6 + j.ph); j.y -= (p > 0.4 ? 26 : -6) * dt; j.x += Math.sin(t * 0.3 + j.ph) * 8 * dt; if (m.power > 0.2) { const d = U.dist(j.x, j.y, m.x, m.y); if (d < 150) { j.x += ((j.x - m.x) / d) * 60 * dt; j.y += ((j.y - m.y) / d) * 60 * dt; } } for (const d of domes) { const dx = j.x - d.cx, dy = j.y - d.cy, dd = Math.hypot(dx, dy) || 1, edge = d.R * d.grow + 50; if (dd < edge) { j.x += (dx / dd) * (edge - dd) * 2 * dt; j.y += (dy / dd) * (edge - dd) * 2 * dt; } } if (j.y < 70) j.y = 70; if (j.y > floorY(j.x) - 90) j.y = floorY(j.x) - 90; }
    for (const e of extras) { e.t += dt; if (e.wait > 0) { e.wait -= dt; continue; } e.x += e.vx * dt; e.y += Math.sin(e.t * 0.5) * 12 * dt; if (e.x > W + 250) { e.x = -250; e.wait = U.rand(25, 50); e.y = U.rand(H * 0.15, H * 0.5); } }
    for (const c of crabs) { c.ph += dt * 4; if (c.k === 'crab') { c.x += c.dir * 16 * dt; if (c.x > W - 40) c.dir = -1; if (c.x < 40) c.dir = 1; } }
    for (let i = food.length - 1; i >= 0; i--) { const f = food[i]; f.t += dt; f.x += Math.sin(f.t * 2 + f.ph) * 6 * dt; f.y = Math.min(floorY(f.x) - 4, f.y + 22 * dt); if (f.eaten || f.t > 25) food.splice(i, 1); }
    bubT -= dt; if (bubT < 0) { bubT = 0.3; for (const ic of E.icons) if (ic.grow > 0.5 && floorY(ic.cx) - ic.cy < 150 && ic.seed % 4 === 1) bubbles.push({ x: ic.cx + U.rand(-10, 10), y: floorY(ic.cx) - 40, r: U.rand(2, 5), ph: Math.random() * 6 }); if (Math.random() < 0.8) { const x = Math.random() * W; bubbles.push({ x, y: floorY(x) - 6, r: U.rand(1.5, 4), ph: Math.random() * 6 }); } }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.y -= (40 + b.r * 8) * dt; b.x += Math.sin(t * 3 + b.ph) * 10 * dt; if (b.y < 18) { rings.push({ x: b.x, y: 18, r: 2, m: 12, a: 0.5 }); bubbles.splice(i, 1); } }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += dt * r.m * 1.3; if (r.r > r.m) rings.splice(i, 1); }
    tapT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 60 && tapT < 0) { rings.push({ x: m.x, y: m.y, r: 2, m: 50, a: 0.4 }); tapT = 0.3; }
    updVisitors(dt, W, H);
  }
  function updVisitors(dt, W, H) {
    // the deep one: slow, huge, far behind everything (every ~2.5-5 min, kraken and serpent take turns)
    monsterT -= dt;
    if (!monster && monsterT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; monster = { kind: monsterKind, dir, x: dir > 0 ? -900 : W + 900, y: U.rand(H * 0.3, H * 0.5), ph: 0, said: false }; monsterKind = monsterKind === 'kraken' ? 'serpent' : 'kraken';
      if (monster.kind === 'serpent') { monster.x = dir > 0 ? -270 * levScale() : W + 270 * levScale(); monster.y = U.rand(H * 0.3, H * 0.44); } }
    if (monster) {
      const mo = monster; mo.x += mo.dir * (mo.kind === 'serpent' ? W / 48 : 34) * dt; mo.ph += dt; mo.y += Math.sin(mo.ph * 0.25) * 8 * dt;
      if (!mo.said && mo.x > W * 0.3 && mo.x < W * 0.7 && quipCool < 0) { mo.said = true; const f = fish.find((q) => !q.hidden && q.kind !== 'shark') || fish[0]; if (f) E.say(f.x, f.y, U.pick(['nobody move. it hunts by movement. and by eating.', 'did the water just get colder?', 'that is not a submarine', 'I would like to unsubscribe from the deep']), 3); quipCool = 8; }
      const tail = mo.kind === 'serpent' ? 1100 * levScale() : 1100; if (mo.x < -tail || mo.x > W + tail) { monster = null; monsterT = U.rand(150, 300); }
    }
    // a scuba diver swims across now and then (about every 2 min)
    diverT -= dt;
    if (!diver && diverT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; diver = { dir, x: dir > 0 ? -120 : W + 120, y: U.rand(H * 0.2, H * 0.55), ph: 0, bub: 0, said: false, wave: 0 }; }
    if (diver) {
      const d = diver; d.ph += dt; d.x += d.dir * 38 * dt; d.y += Math.sin(d.ph * 0.6) * 12 * dt;
      // stay clear of the icon bubbles
      for (const dm of domes) { const dx = d.x - dm.cx, dy = d.y - dm.cy, dd = Math.hypot(dx, dy) || 1, lim = dm.R + 50; if (dd < lim) d.y += (dy >= 0 ? 1 : -1) * Math.min(80, (lim - dd)) * dt * 2.5; }
      d.y = U.clamp(d.y, 60, floorY(d.x) - 90);
      d.bub -= dt; if (d.bub < 0) { d.bub = U.rand(0.8, 1.6); for (let k = 0; k < 3; k++) bubbles.push({ x: d.x + d.dir * 22 + U.rand(-3, 3), y: d.y - 12 - k * 6, r: U.rand(2, 4.5), ph: Math.random() * 6 }); }
      if (!d.said && d.x > W * 0.35 && d.x < W * 0.65 && quipCool < 0) { d.said = true; d.wave = 2.5; E.say(d.x, d.y - 20, U.pick(['air 40%, vibes 100%', 'hello fish, I come in peace', 'nice tank. who does your rocks?', 'is that a desktop icon? down HERE?']), 3); quipCool = 7; }
      if (d.wave > 0) d.wave -= dt;
      if (d.x < -160 || d.x > W + 160) { diver = null; diverT = U.rand(90, 150); }
    }
  }
  // ------------------------------------------------------------ the leviathan
  // One enormous sea serpent far out in the blue: a single continuous body (finned sail, paddle flippers, forked fluke,
  // long toothed jaws, swept horns). It is painted at low resolution and hazed with the colour of the water, so it
  // reads as one soft shape a long way off. Units: neck base at (0, 0), head towards +x, tail 900 behind.
  const levScale = () => Math.max(0.8, E.w / 1400);
  const LV = { x0: -1100, y0: -310, w: 1390, h: 640 };
  let levCv = null;
  function paintLeviathan(q, t, ph) {
    const DEEP = '#05294f', MID = '#0a3c69', LIGHT = '#16598a', FIN = '#0d4677';
    const N = 64, pts = [], rad = [];
    for (let i = 0; i < N; i++) { const u = i / (N - 1), x = -900 * u; pts.push([x, Math.sin(ph * 0.9 + x * 0.0072) * 62 * Math.min(1, u * 3)]);
      rad.push(u < 0.22 ? U.lerp(52, 80, U.smooth(u / 0.22)) : U.lerp(80, 7, Math.pow((u - 0.22) / 0.78, 0.8))); }
    const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }); // points up
    const at = (i, k) => [pts[i][0] + nrm[i][0] * rad[i] * k, pts[i][1] + nrm[i][1] * rad[i] * k];
    const run = (k, from = 0, to = N - 1, first = true) => { const step = from <= to ? 1 : -1; for (let i = from; ; i += step) { const [x, y] = at(i, k); if (first && i === from) q.moveTo(x, y); else q.lineTo(x, y); if (i === to) break; } };
    const slope = (i) => Math.atan2(nrm[i][0], -nrm[i][1]); // body angle (0 = level, head to the right)
    const flipper = (i, len, wide, col, back, beat) => { const [x, y] = at(i, -0.55); q.save(); q.translate(x - back, y); q.rotate(slope(i) + Math.sin(ph * 1.1 + beat) * 0.22); q.fillStyle = col;
      q.beginPath(); q.moveTo(34, -8); q.bezierCurveTo(18, len * 0.5, -len * 0.45, len * 0.92, -len * 0.95, len); q.quadraticCurveTo(-len * 0.62, len * 0.7, -len * 0.58, len * 0.46); q.quadraticCurveTo(-wide, len * 0.2, -wide, -6); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(120,200,235,.22)'; q.lineWidth = 3; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(8 - k * 14, 6); q.quadraticCurveTo(-len * 0.2 - k * 12, len * (0.5 - k * 0.08), -len * (0.8 - k * 0.12), len * (0.9 - k * 0.14)); q.stroke(); } q.restore(); };
    q.lineJoin = 'round'; q.lineCap = 'round';
    flipper(13, 150, 46, FIN, -46, 1.6); flipper(35, 92, 30, FIN, -30, 3.1); // far side, a beat behind
    // forked fluke
    { const [x, y] = pts[N - 1]; q.save(); q.translate(x, y); q.rotate(slope(N - 4) + Math.sin(ph * 1.2) * 0.18); q.fillStyle = FIN;
      q.beginPath(); q.moveTo(34, -5); q.bezierCurveTo(-30, -14, -80, -52, -150, -112); q.quadraticCurveTo(-100, -38, -72, 0); q.quadraticCurveTo(-100, 38, -140, 100); q.bezierCurveTo(-76, 48, -30, 14, 34, 5); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(120,200,235,.2)'; q.lineWidth = 2.5; for (const sd of [-1, 1]) for (let k = 1; k <= 3; k++) { q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-45, sd * k * 8, -70 - k * 22, sd * k * 29); q.stroke(); } q.restore(); }
    // the sail: tall spines joined by sagging membrane, shrinking towards the tail
    const spines = []; for (let i = 1; i + 8 < N - 6; i += 6) { const [bx, by] = at(i, 0.8), [mx, my] = at(i + 5, 1), h = 82 * (1 - i / N) + 18; spines.push([bx, by, mx + nrm[i + 5][0] * h, my + nrm[i + 5][1] * h, i]); }
    q.fillStyle = FIN; q.beginPath(); q.moveTo(spines[0][0], spines[0][1]);
    for (let k = 0; k < spines.length; k++) { const [bx, by, tx, ty, i] = spines[k], [nx, ny] = at(Math.min(N - 1, i + 6), 0.95); q.quadraticCurveTo(bx - 4, by - 26, tx, ty); q.quadraticCurveTo(nx + 10, ny - 12, nx, ny); }
    run(0.5, Math.min(N - 1, spines[spines.length - 1][4] + 6), 1, false); q.closePath(); q.fill();
    q.strokeStyle = DEEP; q.lineWidth = 5; for (const [bx, by, tx, ty] of spines) { q.beginPath(); q.moveTo(bx, by); q.quadraticCurveTo(bx - 4, by - 26, tx, ty); q.stroke(); }
    // body: one outline, shaded from a dark back to a paler belly
    const gr = q.createLinearGradient(0, -90, 0, 100); gr.addColorStop(0, DEEP); gr.addColorStop(0.5, MID); gr.addColorStop(1, LIGHT);
    q.fillStyle = gr; q.beginPath(); run(1); run(-1, N - 1, 0, false); q.closePath(); q.fill();
    // belly plates, a lateral ridge and overlapping scale rows
    q.fillStyle = 'rgba(90,170,210,.28)'; q.beginPath(); run(-0.5, 0, N - 6); run(-0.97, N - 6, 0, false); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(4,30,60,.55)'; q.lineWidth = 3; for (let i = 2; i < N - 8; i += 2) { const [ax, ay] = at(i, -0.52), [bx, by] = at(i, -0.96); q.beginPath(); q.moveTo(ax, ay); q.quadraticCurveTo((ax + bx) / 2 - 10, (ay + by) / 2, bx, by); q.stroke(); }
    q.strokeStyle = 'rgba(120,200,235,.16)'; q.lineWidth = 3; q.beginPath(); run(0.04, 4, N - 8); q.stroke();
    for (const [k, off] of [[0.62, 0], [0.32, 1], [-0.22, 0]]) for (let i = 4 + off; i < N - 12; i += 3) { const [x, y] = at(i, k), r = rad[i] * 0.16, a = slope(i); q.beginPath(); q.moveTo(x + Math.cos(a - 1.4) * r, y + Math.sin(a - 1.4) * r); q.quadraticCurveTo(x - Math.cos(a) * r * 1.5, y - Math.sin(a) * r * 1.5, x + Math.cos(a + 1.4) * r, y + Math.sin(a + 1.4) * r); q.stroke(); }
    flipper(13, 172, 52, MID, 0, 0); flipper(35, 105, 34, MID, 0, 1.5);
    // head
    const head = { x: pts[0][0], y: pts[0][1], a: slope(2) * 0.6 };
    q.save(); q.translate(head.x, head.y); q.rotate(head.a);
    const horn = (x, y, tx, ty, w, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(x + w, y); q.bezierCurveTo(x - w, y - 36, tx + 50, ty - 12, tx, ty); q.bezierCurveTo(tx + 44, ty + 8, x - w * 1.4, y - 8, x - w, y + 10); q.closePath(); q.fill(); };
    horn(66, -50, -50, -128, 16, FIN);
    // thick neck running into the back of the skull and jaw, with gill slits
    q.fillStyle = gr; q.beginPath(); q.moveTo(-74, -50); q.quadraticCurveTo(-20, -62, 30, -62); q.lineTo(64, 20); q.quadraticCurveTo(10, 52, -74, 54); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(4,30,60,.65)'; q.lineWidth = 6; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(-14 - k * 20, -26); q.quadraticCurveTo(2 - k * 20, 6, -22 - k * 20, 36); q.stroke(); }
    const jaw = 0.13 + Math.max(0, Math.sin(ph * 0.55)) * 0.2;
    const tooth = (x, y, h) => { q.beginPath(); q.moveTo(x - 5, y); q.quadraticCurveTo(x - 1, y + h * 0.7, x - 5, y + h); q.quadraticCurveTo(x + 5, y + h * 0.5, x + 6, y); q.closePath(); q.fill(); };
    q.save(); q.translate(36, 20); q.rotate(jaw); q.translate(-36, -20);
    q.fillStyle = MID; q.beginPath(); q.moveTo(10, 14); q.bezierCurveTo(90, 28, 150, 28, 204, 22); q.quadraticCurveTo(214, 31, 198, 38); q.bezierCurveTo(140, 62, 60, 66, -16, 50); q.closePath(); q.fill();
    q.fillStyle = '#a9d8ee'; for (let k = 0; k < 7; k++) tooth(80 + k * 19, 27 - (k > 4 ? 2 : 0), -(k % 2 ? 11 : 17));
    q.restore();
    q.fillStyle = '#a9d8ee'; for (let k = 0; k < 8; k++) tooth(78 + k * 20, 12 - k * 0.6, k % 3 === 0 ? 22 : 13);
    q.fillStyle = gr; q.beginPath(); q.moveTo(-24, -54); q.bezierCurveTo(30, -76, 86, -66, 122, -44); q.bezierCurveTo(160, -30, 204, -34, 238, -14); q.quadraticCurveTo(252, -2, 234, 9); q.bezierCurveTo(180, 4, 120, 18, 42, 22); q.quadraticCurveTo(10, 36, -20, 50); q.closePath(); q.fill();
    q.strokeStyle = 'rgba(120,200,235,.35)'; q.lineWidth = 4; q.beginPath(); q.moveTo(-20, -53); q.bezierCurveTo(30, -74, 86, -64, 122, -43); q.bezierCurveTo(160, -29, 204, -33, 236, -14); q.stroke(); // light from above
    q.strokeStyle = 'rgba(4,30,60,.6)'; q.lineWidth = 4; q.beginPath(); q.moveTo(40, 6); q.quadraticCurveTo(70, -6, 130, -4); q.moveTo(150, -16); q.quadraticCurveTo(190, -20, 222, -8); q.stroke(); // cheek + snout creases
    q.fillStyle = DEEP; q.beginPath(); q.moveTo(70, -42); q.quadraticCurveTo(108, -62, 142, -34); q.quadraticCurveTo(108, -42, 70, -42); q.fill(); // heavy brow
    horn(40, -54, -108, -112, 20, DEEP);
    q.strokeStyle = MID; for (const [x, y, len, w] of [[196, 36, 130, 7], [156, 44, 100, 5]]) { q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x - 10, y + 50, x - len * 0.6, y + 40 + Math.sin(ph * 1.3 + x) * 16, x - len, y + 74 + Math.sin(ph + x) * 18); q.stroke(); } // barbels
    q.restore();
    return head;
  }
  function drawLeviathan(g, mo, t) {
    const sc = levScale(), k = sc * 0.42, cw = Math.ceil(LV.w * k), ch = Math.ceil(LV.h * k);
    if (!levCv) levCv = document.createElement('canvas');
    if (levCv.width !== cw || levCv.height !== ch) { levCv.width = cw; levCv.height = ch; }
    const q = levCv.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cw, ch); q.setTransform(k, 0, 0, k, -LV.x0 * k, -LV.y0 * k);
    const head = paintLeviathan(q, t, mo.ph);
    // distance: wash it with the colour of the water
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(24,128,204,.22)'; q.fillRect(LV.x0, LV.y0, LV.w, LV.h); q.globalCompositeOperation = 'source-over';
    g.save(); g.translate(mo.x, mo.y); g.scale(mo.dir * sc, sc); g.globalAlpha = 0.74; g.drawImage(levCv, LV.x0, LV.y0, LV.w, LV.h);
    // the one thing that carries across the distance: a narrow glowing eye
    g.translate(head.x, head.y); g.rotate(head.a); g.globalAlpha = 0.95; g.fillStyle = '#b8fff0'; g.beginPath(); g.moveTo(88, -29); g.quadraticCurveTo(108, -42, 132, -30); g.quadraticCurveTo(108, -22, 88, -29); g.fill();
    g.fillStyle = '#06324a'; U.ellipse(g, 112, -31, 2.2, 6); g.fill();
    g.restore();
  }
  function drawMonster(g, t) {
    const mo = monster; if (!mo) { if (levCv) { levCv.width = levCv.height = 0; levCv = null; } return; }
    if (mo.kind === 'serpent') { drawLeviathan(g, mo, t); return; }
    const S = 1.4; g.save(); g.translate(mo.x, mo.y); g.scale(mo.dir * S, S); g.globalAlpha = 0.55;
    const body = '#0a2238', body2 = '#0d2b46';
    // mantle goes first, arms trail behind (-x)
    g.fillStyle = body; g.beginPath(); g.moveTo(230, 0); g.quadraticCurveTo(200, -70, 40, -64); g.quadraticCurveTo(-60, -58, -90, -20); g.lineTo(-90, 20); g.quadraticCurveTo(-60, 58, 40, 64); g.quadraticCurveTo(200, 70, 230, 0); g.fill();
    g.beginPath(); g.moveTo(170, -30); g.lineTo(260, -90); g.lineTo(220, 0); g.lineTo(260, 90); g.lineTo(170, 30); g.fill(); // fins
    g.fillStyle = body2; for (let k = 0; k < 7; k++) { U.circle(g, 140 - k * 30, -30 + (k % 3) * 22, 8 + (k % 2) * 4); g.fill(); }
    g.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const long = i >= 8, len = long ? 620 : 300 + (i % 4) * 40, y0 = -34 + (i % 8) * 10, segs = 18;
      let px = -90, py = y0;
      for (let s = 1; s <= segs; s++) {
        const f = s / segs, x = -90 - f * len, y = y0 * (1 + f * 1.8) + Math.sin(t * 1.3 + i * 0.9 - f * 5) * 26 * f;
        g.strokeStyle = body; g.lineWidth = (long ? 9 : 16) * (1 - f * 0.85) + 1; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y;
      }
      if (long) { g.fillStyle = body; U.ellipse(g, px, py, 22, 11); g.fill(); }
    }
    // a single glowing eye
    g.globalAlpha = 0.9; g.globalCompositeOperation = 'lighter'; U.glow(g, -60, -18, 34, 'rgba(255,190,70,A)', 0.55); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#ffcf6a'; U.circle(g, -60, -18, 11); g.fill(); g.fillStyle = '#1a0c00'; U.ellipse(g, -60, -18, 2.5, 9); g.fill();
    g.restore();
  }
  function drawDiver(g, t) {
    const d = diver; if (!d) return;
    const kick = Math.sin(d.ph * 5);
    g.save(); g.translate(d.x, d.y); g.scale(d.dir * 1.4, 1.4); g.rotate(Math.sin(d.ph * 0.8) * 0.05);
    // torch beam
    g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(30, 0, 220, 0); lg.addColorStop(0, 'rgba(255,250,210,.32)'); lg.addColorStop(1, 'rgba(255,250,210,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(30, 4); g.lineTo(220, -40); g.lineTo(220, 50); g.closePath(); g.fill(); g.restore();
    g.lineCap = 'round';
    // legs + fins
    for (const [sy, k] of [[-3, kick], [5, -kick]]) { g.strokeStyle = '#1d2a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, sy); g.lineTo(-34, sy + k * 5); g.stroke(); g.fillStyle = '#f2c94c'; g.beginPath(); g.moveTo(-34, sy + k * 5 - 4); g.lineTo(-58, sy + k * 9 - 8); g.lineTo(-56, sy + k * 9 + 6); g.lineTo(-34, sy + k * 5 + 4); g.fill(); }
    // body (wetsuit), tank, arm with torch
    g.fillStyle = '#22334a'; g.beginPath(); g.roundRect(-16, -9, 36, 18, 9); g.fill();
    g.fillStyle = '#e8743b'; g.beginPath(); g.roundRect(-12, -17, 28, 9, 4); g.fill(); g.fillStyle = '#9aa5b1'; g.fillRect(14, -16, 4, 7);
    g.fillStyle = '#3d8bd9'; g.fillRect(-6, -9, 4, 18);
    const wave = d.wave > 0 ? Math.sin(t * 10) * 0.6 - 0.9 : 0.2;
    g.strokeStyle = '#22334a'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 2); g.lineTo(14 + Math.cos(wave) * 18, 2 + Math.sin(wave) * 18); g.stroke();
    if (d.wave <= 0) { g.fillStyle = '#555'; g.fillRect(28, 4, 10, 5); g.fillStyle = '#fff6c0'; U.circle(g, 38, 6.5, 2.4); g.fill(); }
    // head, mask, regulator hose
    g.fillStyle = '#22334a'; U.circle(g, 26, -6, 8); g.fill();
    g.fillStyle = '#8fd8ff'; g.beginPath(); g.roundRect(26, -11, 9, 7, 3); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(31, 0); g.quadraticCurveTo(22, 10, 10, -12); g.stroke();
    g.restore();
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h;
    g.drawImage(bg, 0, 0, W, H);
    if (whale.wait <= 0) { g.save(); g.globalAlpha = whale.type === 'hump' ? 0.36 : 0.28; g.translate(whale.x, whale.y + Math.sin(t * 0.3) * 10); g.rotate(Math.sin(t * 0.4) * 0.02); if (whale.type === 'hump') g.drawImage(humpSpr, -360, -140); else g.drawImage(whaleSpr, -320, -120); g.restore(); }
    if (farSub.wait <= 0) { const s = farSub; g.save(); g.translate(s.x, s.y + Math.sin(t * 0.4) * 4); g.scale(s.dir, 1); g.globalAlpha = 0.5;
      g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(50, 0, 260, 0); lg.addColorStop(0, 'rgba(255,250,200,.35)'); lg.addColorStop(1, 'rgba(255,250,200,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(50, 2); g.lineTo(260, -40); g.lineTo(260, 50); g.closePath(); g.fill(); g.restore();
      g.fillStyle = '#c8a83a'; g.beginPath(); g.ellipse(0, 0, 56, 16, 0, 0, TAU); g.fill(); g.fillRect(-14, -26, 30, 14); g.fillRect(2, -36, 3, 12); g.fillStyle = '#9a8028'; g.beginPath(); g.moveTo(-54, 0); g.lineTo(-70, -14); g.lineTo(-70, 14); g.fill();
      g.fillStyle = '#fff6c0'; for (const x of [-26, -8, 10, 28]) { U.circle(g, x, -2, 3.4); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; const pr = (t * 10) % TAU; g.beginPath(); g.moveTo(-72, -6 * Math.cos(pr)); g.lineTo(-72, 6 * Math.cos(pr)); g.stroke(); g.restore(); }
    drawMonster(g, t);
    g.fillStyle = 'rgba(230,250,255,.35)'; for (const p of snow) g.fillRect(p.x, p.y, p.s, p.s);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1 + 0.03 * Math.sin(t * 0.5); g.translate(Math.sin(t * 0.15) * 40, 0); g.drawImage(rays, -40, 0, W + 80, H); g.restore();
    g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, floorY(x) + 6); g.lineTo(W, H); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22;
    const ox = (t * 18) % 300; for (let x = -300 + ox; x < W; x += 300) g.drawImage(caustic, x, H - 130); g.restore();
    for (const s of fish) if ((s.z < 0.7 || s.kind === 'shark') && !(s.hidden > 0.8)) drawFish(g, s);
    for (const e of extras) if (e.wait <= 0) drawManta(g, e);
    drawCritters(g, t);
    for (const c of crabs) { const y = floorY(c.x) - 5; g.save(); g.translate(c.x, y); if (c.k === 'star') { g.fillStyle = '#ff7f50'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 13, a = k * TAU / 10 - 1.57; g.lineTo(Math.cos(a) * r, Math.sin(a) * r - 6); } g.closePath(); g.fill(); } else { g.strokeStyle = '#d9482b'; g.lineWidth = 2; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(-9, -4); g.lineTo(-15 - k * 2, 2 + Math.sin(c.ph + k) * 3); g.moveTo(9, -4); g.lineTo(15 + k * 2, 2 - Math.sin(c.ph + k) * 3); g.stroke(); } g.fillStyle = '#ef5a2a'; U.ellipse(g, 0, -8, 12, 8); g.fill(); U.circle(g, -13, -16 + Math.sin(c.ph * 0.5) * 2, 4); g.fill(); U.circle(g, 13, -16 - Math.sin(c.ph * 0.5) * 2, 4); g.fill(); g.fillStyle = '#fff'; U.circle(g, -4, -14, 2); g.fill(); U.circle(g, 4, -14, 2); g.fill(); } g.restore(); }
    for (const j of jelly) drawJelly(g, j);
    if (bigShark) { const b = bigShark; g.save(); g.translate(b.x, b.y); g.scale(b.dir * 2.1, 2.1); g.rotate(Math.sin(b.ph) * 0.03); g.drawImage(shark, -110, -110); g.restore(); }
    // eyes peeking out of the caves
    for (const f of fish) if (f.hidden > 0.8 && f.cave) { const c = f.cave; if (Math.sin(t * 2 + f.ph * 3) > 0.95) continue; const ex = c.x + Math.sin(f.ph * 11) * c.r * 0.5, ey = c.y + Math.cos(f.ph * 7) * c.r * 0.25; g.fillStyle = '#fff'; U.circle(g, ex - 2.5, ey, 1.8); g.fill(); U.circle(g, ex + 2.5, ey, 1.8); g.fill(); g.fillStyle = '#000'; U.circle(g, ex - 2.2, ey + 0.4, 0.9); g.fill(); U.circle(g, ex + 2.8, ey + 0.4, 0.9); g.fill(); }
    for (const s of fish) if (s.z >= 0.7 && s.kind !== 'shark' && !(s.hidden > 0.8)) drawFish(g, s);
    drawDiver(g, t);
    for (const d of domes) drawDome(g, d, t);
    for (const f of food) { g.fillStyle = f.c; U.ellipse(g, f.x, f.y, 3, 2, f.t); g.fill(); }
    for (const b of bubbles) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.2; U.circle(g, b.x, b.y, b.r); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; U.circle(g, b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 16) g.lineTo(x, 12 + Math.sin(x * 0.03 + t * 1.5) * 4 + Math.sin(x * 0.011 - t) * 3); g.lineTo(W, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 16) { const y = 12 + Math.sin(x * 0.03 + t * 1.5) * 4 + Math.sin(x * 0.011 - t) * 3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (const r of rings) { g.strokeStyle = `rgba(255,255,255,${r.a * (1 - r.r / r.m)})`; g.lineWidth = 2; if (r.y < 25) { g.beginPath(); g.ellipse(r.x, r.y, r.r * 1.6, r.r * 0.4, 0, 0, TAU); g.stroke(); } else { U.circle(g, r.x, r.y, r.r); g.stroke(); } }
    const m = E.mouse; if (m.power > 0.05) { g.fillStyle = `rgba(255,255,255,${0.1 * m.power})`; U.circle(g, m.x, m.y, 22); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.35 * m.power})`; g.lineWidth = 1.5; U.circle(g, m.x, m.y, 22); g.stroke(); }
    g.drawImage(vig, 0, 0, W, H);
  }

  function click(x, y) { for (const d of domes) if (Math.hypot(x - d.cx, y - d.cy) < d.R) { d.pv += 2.5; E.say(x, y, U.pick(['please do not tap the glass', 'this bubble is load-bearing', 'jelly physics, engaged']), 1.6); return; } if (octo && U.dist(x, y, octo.x, floorY(octo.x) - 30 - octo.swim) < 90) scare(); rings.push({ x, y, r: 2, m: 80, a: 0.6 }); for (let i = 0; i < 12; i++) food.push({ x: x + U.rand(-30, 30), y: Math.max(24, y + U.rand(-30, 30)), t: 0, ph: Math.random() * 6, c: U.pick(['#ffb703', '#fb8500', '#ffd166', '#e76f51']) }); E.say(x, y, U.pick(['dinner is served', 'flakes from the heavens', 'all-you-can-eat, terms apply']), 1.8); }
  return { dbg: () => ({ monster, diver, summon(kind) { if (kind === 'diver') diverT = 0; else { monsterKind = kind || monsterKind; monsterT = 0; } } }), update, draw, click, resize: init };
};

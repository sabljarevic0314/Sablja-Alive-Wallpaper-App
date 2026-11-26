'use strict';
// ANT PICNIC - every icon group sits on one ROUND gingham picnic blanket loaded with snacks. An army of ants marches
// from the nest to the food and back, carrying crumbs. Cursor is a magnifying glass (the cruel kind),
// click is a giant stomping shoe. Big event: a giant anteater ambles in from the edge, parks beside a busy trail and
// slurps up ants with its tongue (eaten and burnt ants are re-born from the nest a few seconds later).
Modes.ants = function (E) {
  const TAU = U.TAU, GAP = 135;
  const rOf = (ic) => ic.r * 1.15 + 20;
  let bugs = [], bg = null, bgKey = '', ants = [], spots = [], puffs = [], nest = { x: 0, y: 0 }, nest2 = { x: 0, y: 0 }, stomp = null, quipCool = 5, trailPh = 0, fightT = 0, eater = null, eaterT = 50;

  const FOOD = {
    cake: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 4, 5, 20); g.fill(); g.fillStyle = '#f5d7a1'; U.circle(g, 0, 0, 19); g.fill(); g.fillStyle = '#ff8fb8'; U.circle(g, 0, 0, 16); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 10; i++) { U.circle(g, Math.cos(i * 0.63) * 14, Math.sin(i * 0.63) * 14, 3); g.fill(); } g.fillStyle = '#e63946'; U.circle(g, 0, 0, 5); g.fill(); }),
    melon: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 4, 5, 22, 12); g.fill(); g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(0, -4, 22, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -4, 19, 0, Math.PI); g.fill(); g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(0, -4, 16, 0, Math.PI); g.fill(); g.fillRect(-16, -8, 32, 4); g.fillStyle = '#222'; for (const x of [-9, 0, 9]) { U.ellipse(g, x, 4, 1.5, 2.6); g.fill(); } }),
    sandwich: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; g.fillRect(-14, -12, 32, 28); g.fillStyle = '#f1c27d'; g.beginPath(); g.roundRect(-18, -16, 34, 30, 6); g.fill(); g.fillStyle = '#7bd36b'; g.fillRect(-16, -8, 30, 4); g.fillStyle = '#ff6b6b'; g.fillRect(-16, -4, 30, 4); g.fillStyle = '#ffd166'; g.fillRect(-16, 0, 30, 3); g.fillStyle = '#f1c27d'; g.beginPath(); g.roundRect(-18, 3, 34, 11, 5); g.fill(); }),
    apple: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 13); g.fill(); g.fillStyle = '#e63946'; U.circle(g, -4, 0, 10); g.fill(); U.circle(g, 4, 0, 10); g.fill(); g.fillStyle = '#ff7a85'; U.circle(g, -5, -3, 3.5); g.fill(); g.strokeStyle = '#6b4a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -8); g.lineTo(2, -14); g.stroke(); g.fillStyle = '#3fae4f'; g.beginPath(); g.ellipse(6, -12, 5, 2.4, -0.4, 0, TAU); g.fill(); }),
    donut: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 16); g.fill(); g.fillStyle = '#d9a066'; U.circle(g, 0, 0, 15); g.fill(); g.fillStyle = '#ff6fb5'; U.circle(g, 0, 0, 13); g.fill(); g.fillStyle = '#d9a066'; U.circle(g, 0, 0, 4.5); g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = ['#fff', '#ffd23f', '#4cc3ff', '#8bea78'][i % 4]; g.save(); g.rotate(i * 0.7); g.fillRect(8, -1, 4, 1.8); g.restore(); } }),
    cookie: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 14); g.fill(); g.fillStyle = '#c98a45'; U.circle(g, 0, 0, 13); g.fill(); g.fillStyle = '#4a2b14'; for (const [x, y] of [[-5, -4], [4, -6], [6, 3], [-3, 5], [0, 0]]) { U.circle(g, x, y, 2.4); g.fill(); } })
  };
  Object.assign(FOOD, {
    pizza: U.sprite(60, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; g.beginPath(); g.moveTo(4, -16); g.lineTo(24, 18); g.lineTo(-14, 18); g.fill(); g.fillStyle = '#e9b765'; g.beginPath(); g.moveTo(0, -20); g.lineTo(20, 15); g.lineTo(-20, 15); g.closePath(); g.fill(); g.fillStyle = '#ffd35a'; g.beginPath(); g.moveTo(0, -14); g.lineTo(15, 11); g.lineTo(-15, 11); g.fill(); g.fillStyle = '#c0392b'; for (const [x, y] of [[-4, 0], [5, 6], [-7, 8], [2, -6]]) { U.circle(g, x, y, 2.8); g.fill(); } g.fillStyle = '#c98a45'; g.fillRect(-20, 12, 40, 5); }),
    cupcake: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 13); g.fill(); g.fillStyle = '#e8a0c8'; U.circle(g, 0, 0, 12); g.fill(); g.strokeStyle = '#c86fa0'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { U.circle(g, 0, 0, 3 + i * 3); g.stroke(); } g.fillStyle = '#e63946'; U.circle(g, 0, 0, 3); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(Math.cos(i) * 7, Math.sin(i * 2) * 7, 2, 1); }),
    grapes: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 3, 5, 11, 14); g.fill(); for (const [x, y] of [[0, -9], [-5, -4], [5, -4], [-7, 2], [0, 2], [7, 2], [-4, 8], [4, 8], [0, 13]]) { g.fillStyle = '#7b3fa0'; U.circle(g, x, y, 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; U.circle(g, x - 1.5, y - 1.5, 1.4); g.fill(); } g.strokeStyle = '#4a7a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -12); g.lineTo(3, -18); g.stroke(); }),
    cheese: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; g.fillRect(-12, -6, 28, 18); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-15, 10); g.lineTo(15, 10); g.lineTo(15, -2); g.lineTo(-15, -12); g.closePath(); g.fill(); g.fillStyle = '#e6b800'; for (const [x, y, r] of [[-6, 2, 2.6], [5, 4, 2], [8, -1, 1.6], [-10, -5, 1.6]]) { U.circle(g, x, y, r); g.fill(); } }),
    juice: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 10); g.fill(); g.fillStyle = '#d9ecff'; U.circle(g, 0, 0, 9.5); g.fill(); g.fillStyle = '#ff9f1c'; U.circle(g, 0, 0, 7.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; U.ellipse(g, -3, -3, 3, 1.6, -0.6); g.fill(); g.strokeStyle = '#ff4d6d'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -2); g.lineTo(10, -12); g.stroke(); }),
    berries: U.sprite(50, (g) => { g.fillStyle = 'rgba(60,30,0,.25)'; U.circle(g, 3, 4, 14); g.fill(); g.fillStyle = '#f4f4f8'; U.circle(g, 0, 0, 14); g.fill(); g.fillStyle = '#e0e4ee'; U.circle(g, 0, 0, 10); g.fill(); for (const [x, y] of [[-4, -3], [4, -2], [0, 4], [-5, 5], [6, 5]]) { g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(x - 3.5, y - 2); g.quadraticCurveTo(x, y + 6, x + 3.5, y - 2); g.closePath(); g.fill(); g.fillStyle = '#3fae4f'; g.fillRect(x - 2, y - 3.5, 4, 1.6); } })
  });
  Object.assign(FOOD, {
    // wicker picnic basket, lid flipped open, gingham napkin spilling out
    basket: U.sprite(96, (g) => {
      g.fillStyle = 'rgba(60,30,0,.28)'; U.ellipse(g, 6, 18, 40, 14); g.fill();
      g.fillStyle = '#b07636'; g.beginPath(); g.moveTo(-34, -12); g.lineTo(-28, 26); g.lineTo(28, 26); g.lineTo(34, -12); g.closePath(); g.fill();
      g.save(); g.clip(); for (let y = -12; y < 28; y += 6) for (let x = -36 + ((y / 6) % 2) * 6; x < 36; x += 12) { g.fillStyle = '#c98a45'; g.beginPath(); g.roundRect(x, y + 0.6, 10, 4.8, 2); g.fill(); } g.restore();
      g.strokeStyle = '#7a4a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -12); g.lineTo(-28, 26); g.lineTo(28, 26); g.lineTo(34, -12); g.stroke();
      g.fillStyle = '#d62839'; g.beginPath(); g.moveTo(-26, -12); g.quadraticCurveTo(-8, -24, 6, -14); g.lineTo(16, -6); g.lineTo(-20, -6); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 5; k++) g.fillRect(-22 + k * 8, -16 + (k % 2) * 3, 4, 4);
      g.fillStyle = '#8a5a24'; g.fillRect(-36, -15, 72, 5);
      g.fillStyle = '#9a6430'; g.beginPath(); g.moveTo(-34, -15); g.lineTo(-24, -42); g.lineTo(38, -42); g.lineTo(34, -15); g.closePath(); g.fill();
      g.strokeStyle = '#7a4a1c'; g.lineWidth = 1.2; for (let x = -26; x < 36; x += 7) { g.beginPath(); g.moveTo(x - 6, -15); g.lineTo(x + 2, -42); g.stroke(); }
      g.strokeStyle = '#6a3e16'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -12); g.quadraticCurveTo(0, -30, 20, -12); g.stroke();
      g.fillStyle = '#e63946'; U.circle(g, 20, -6, 6); g.fill(); g.fillStyle = '#ffd23f'; U.circle(g, -24, -8, 5); g.fill(); }),
    meat: U.sprite(60, (g) => { // roast drumstick
      g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 5, 6, 20, 11); g.fill();
      g.fillStyle = '#f3ead8'; g.save(); g.rotate(-0.5); g.fillRect(10, -2.5, 16, 5); U.circle(g, 27, -3.5, 3.6); g.fill(); U.circle(g, 27, 3.5, 3.6); g.fill(); g.restore();
      g.fillStyle = '#8a3c14'; U.ellipse(g, -4, 4, 17, 13, -0.5); g.fill(); g.fillStyle = '#b8571e'; U.ellipse(g, -6, 1, 13, 9, -0.5); g.fill();
      g.fillStyle = 'rgba(255,220,160,.5)'; U.ellipse(g, -9, -2, 5, 2.4, -0.5); g.fill(); g.fillStyle = '#5a2208'; for (const [x, y] of [[-12, 6], [-2, 9], [2, 0]]) { U.circle(g, x, y, 1.2); g.fill(); } }),
    steak: U.sprite(60, (g) => {
      g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 4, 6, 22, 14); g.fill(); g.fillStyle = '#fff'; U.ellipse(g, 0, 2, 22, 15); g.fill(); g.strokeStyle = '#ccd'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#7a2a18'; U.blob(g, -1, 1, 15, 4, 0.15, 16); g.fill(); g.fillStyle = '#f0d6b8'; U.blob(g, 6, -4, 4, 9, 0.2, 10); g.fill();
      g.strokeStyle = 'rgba(30,10,0,.6)'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-10 + k * 5, -8); g.lineTo(-2 + k * 5, 10); g.stroke(); } }),
    banana: U.sprite(60, (g) => { // a bunch of three
      g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 4, 8, 20, 10); g.fill();
      for (const [dy, rot] of [[6, 0.25], [0, 0], [-6, -0.25]]) { g.save(); g.translate(0, dy); g.rotate(rot); g.fillStyle = '#e8c21a'; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(0, 14, 18, -2); g.quadraticCurveTo(0, 6, -18, -6); g.closePath(); g.fill(); g.fillStyle = '#ffe14d'; g.beginPath(); g.moveTo(-16, -3); g.quadraticCurveTo(0, 8, 16, -1); g.quadraticCurveTo(0, 4, -16, -5); g.fill(); g.fillStyle = '#4a3410'; U.circle(g, 18, -2, 1.6); g.fill(); g.restore(); }
      g.fillStyle = '#6a8a2a'; g.fillRect(-22, -6, 6, 12); }),
    bread: U.sprite(60, (g) => { // round country loaf
      g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 4, 6, 21, 14); g.fill(); g.fillStyle = '#b8742c'; U.ellipse(g, 0, 0, 21, 15); g.fill(); g.fillStyle = '#d99a48'; U.ellipse(g, -2, -2, 17, 11); g.fill();
      g.strokeStyle = '#f2d39a'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(-10 + k * 8, -8); g.quadraticCurveTo(-4 + k * 8, 0, -8 + k * 8, 8); g.stroke(); } }),
    baguette: U.sprite(70, (g) => {
      g.save(); g.rotate(-0.4); g.fillStyle = 'rgba(60,30,0,.25)'; U.ellipse(g, 4, 6, 30, 7); g.fill(); g.fillStyle = '#c4822f'; U.ellipse(g, 0, 0, 30, 7); g.fill(); g.fillStyle = '#e0a552'; U.ellipse(g, -1, -1.5, 27, 4.5); g.fill();
      g.strokeStyle = '#f5dca8'; g.lineWidth = 2; for (let x = -18; x <= 18; x += 9) { g.beginPath(); g.moveTo(x - 3, 2); g.lineTo(x + 3, -3); g.stroke(); } g.restore(); })
  });
  const KINDS = Object.keys(FOOD).filter((k) => k !== 'basket');

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    bg = U.cache(W, H, (g) => {
      g.fillStyle = '#6cb84a'; g.fillRect(0, 0, W, H); const r = U.rng(4);
      for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H, rad = 60 + r() * 150, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(160,230,90,.22)' : 'rgba(30,100,40,.16)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      for (let i = 0; i < W * H / 500; i++) { const x = r() * W, y = r() * H; g.strokeStyle = r() > 0.5 ? 'rgba(30,110,40,.55)' : 'rgba(170,240,100,.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 7); g.moveTo(x, y); g.lineTo(x + 2, y - 8); g.moveTo(x, y); g.lineTo(x + 5, y - 5); g.stroke(); }
      for (let i = 0; i < W * H / 22000; i++) { g.fillStyle = U.pick(['#fff', '#ffe066', '#ff8fab', '#b8c0ff']); U.circle(g, r() * W, r() * H, 2.6); g.fill(); }
      // fallen leaves
      for (let i = 0; i < W * H / 70000; i++) { const x = r() * W, y = r() * H, L = 14 + r() * 14, a = r() * TAU, c = U.pick(['#c98a2a', '#a8642a', '#d9b040', '#7a9a3a', '#b85a2a']); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(30,60,10,.25)'; U.ellipse(g, 3, 4, L, L * 0.45); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(-L, 0); for (let k = 0; k <= 10; k++) { const f = k / 10, w = Math.sin(f * Math.PI) * L * 0.45 * (1 + (k % 2) * 0.12); g.lineTo(-L + f * 2 * L, -w); } for (let k = 10; k >= 0; k--) { const f = k / 10, w = Math.sin(f * Math.PI) * L * 0.45 * (1 + (k % 2) * 0.12); g.lineTo(-L + f * 2 * L, w); } g.fill(); g.strokeStyle = 'rgba(80,40,10,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L - 4, 0); g.lineTo(L, 0); for (let k = -0.6; k < 0.8; k += 0.3) { g.moveTo(k * L, 0); g.lineTo(k * L + L * 0.25, -L * 0.3); g.moveTo(k * L, 0); g.lineTo(k * L + L * 0.25, L * 0.3); } g.stroke(); g.restore(); }
      // pebbles + a few bigger stones
      for (let i = 0; i < W * H / 45000; i++) { const x = r() * W, y = r() * H, R = r() < 0.2 ? 14 + r() * 12 : 4 + r() * 6; g.fillStyle = 'rgba(30,60,10,.3)'; U.blob(g, x + R * 0.3, y + R * 0.35, R, (r() * 1e6) | 0, 0.2, 10); g.fill(); g.fillStyle = U.pick(['#9a9a92', '#8a867c', '#a8a69c', '#7c7a74']); U.blob(g, x, y, R, (r() * 1e6) | 0, 0.2, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; U.blob(g, x - R * 0.3, y - R * 0.3, R * 0.45, (r() * 1e6) | 0, 0.2, 8); g.fill(); }
      // flower clumps: daisies, dandelions, clover
      for (let i = 0; i < W * H / 40000; i++) { const cx = r() * W, cy = r() * H, kind = (r() * 3) | 0; for (let k = 0; k < 3 + ((r() * 4) | 0); k++) { const x = cx + (r() - 0.5) * 40, y = cy + (r() - 0.5) * 30;
        g.strokeStyle = '#3f8a30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 8); g.stroke();
        if (kind === 0) { g.fillStyle = '#fff'; for (let p = 0; p < 10; p++) { const a = p / 10 * TAU; U.ellipse(g, x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 3.4, 1.4, a); g.fill(); } g.fillStyle = '#ffd23f'; U.circle(g, x, y, 2.4); g.fill(); }
        else if (kind === 1) { g.fillStyle = '#ffd23f'; for (let p = 0; p < 14; p++) { const a = p / 14 * TAU; U.ellipse(g, x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5, 2.6, 1, a); g.fill(); } g.fillStyle = '#f0b020'; U.circle(g, x, y, 2.2); g.fill(); }
        else { g.fillStyle = '#3f9a3a'; for (let p = 0; p < 3; p++) { const a = p / 3 * TAU; U.circle(g, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.6); g.fill(); } g.fillStyle = '#e88ab0'; U.circle(g, x + 6, y - 5, 3.2); g.fill(); g.fillStyle = '#f4b0cc'; U.circle(g, x + 5, y - 6, 1.6); g.fill(); } } }
      // tall grass tufts + twigs
      for (let i = 0; i < W * H / 30000; i++) { const x = r() * W, y = r() * H; g.fillStyle = 'rgba(30,60,10,.22)'; U.ellipse(g, x + 6, y + 4, 14, 5); g.fill(); for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.6, L = 14 + r() * 22; g.strokeStyle = U.pick(['#2f7a2a', '#4a9a38', '#6ab84a', '#3a8a30']); g.lineWidth = 2; g.beginPath(); g.moveTo(x + (r() - 0.5) * 8, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.6, x + Math.cos(a) * L + (r() - 0.5) * 6, y + Math.sin(a) * L); g.stroke(); } }
      for (let i = 0; i < W * H / 120000; i++) { const x = r() * W, y = r() * H, a = r() * TAU, L = 20 + r() * 30; g.strokeStyle = '#6a4a28'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.moveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5); g.lineTo(x + Math.cos(a + 0.6) * L * 0.85, y + Math.sin(a + 0.6) * L * 0.85); g.stroke(); }
    });
  }
  function mkAnt(red) { const N = red ? nest2 : nest; return { red: !!red, home: N, x: N.x, y: N.y, hole: (Math.random() * 3) | 0, a: Math.random() * TAU, ph: Math.random() * 6, state: 'out', target: null, carry: false, burn: 0, sp: U.rand(46, 66), wob: Math.random() * 6 }; }
  function init() { makeBg(); bugs = [{ k: 'lady', x: E.w * 0.3, y: E.h * 0.3, a: 0, t: 0 }, { k: 'lady', x: E.w * 0.7, y: E.h * 0.6, a: 2, t: 0 }, { k: 'bee', x: -50, y: E.h * 0.4, a: 0, t: 0, wait: 6 }, { k: 'wasp', x: -50, y: E.h * 0.2, a: 0, t: 0, wait: 40 }, { k: 'hop', x: E.w * 0.5, y: E.h * 0.9, a: 0, t: 0, z: 0, vz: 0, vx: 0, vy: 0, cool: 3 }]; // two colonies, fewer ants in total than the old single colony (110 -> ~95 at 1080p): ~60 black + ~35 red
    const nb = Math.round(Math.min(60, 22 + E.w * E.h / 50000)), nr = Math.round(Math.min(36, 12 + E.w * E.h / 90000));
    ants = []; for (let i = 0; i < nb + nr; i++) { const a = mkAnt(i >= nb); a.x += U.rand(-60, 60); a.y += U.rand(-60, 60); ants.push(a); } }
  init();

  let blankets = [], nestsPlaced = false;
  function drawHill(g, N, S, cols, grain, seed) {
    const r = U.rng(seed);
    g.fillStyle = 'rgba(40,20,0,.35)'; U.blob(g, N.x + 8 * S, N.y + 10 * S, 78 * S, 7, 0.08, 30); g.fill();
    [76, 62, 46, 30].forEach((R, i) => { g.fillStyle = cols[i]; U.blob(g, N.x - (76 - R) * 0.12 * S, N.y - (76 - R) * 0.15 * S, R * S, 11 + R, 0.08, 30); g.fill(); });
    for (let i = 0; i < 900 * S * S; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 74 * S, x = N.x + Math.cos(a) * d, y = N.y + Math.sin(a) * d; g.fillStyle = r() < 0.5 ? grain[0] : grain[1]; g.fillRect(x, y, 1.6, 1.6); }
    for (let i = 0; i < 7; i++) { const a = r() * TAU, d = (30 + r() * 40) * S; g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(N.x + Math.cos(a) * d, N.y + Math.sin(a) * d); g.lineTo(N.x + Math.cos(a) * d + 10, N.y + Math.sin(a) * d + 4); g.stroke(); }
    N.holes = [[0, 0, 12 * S], [-34 * S, 18 * S, 6 * S], [28 * S, -22 * S, 7 * S]];
    for (const [dx, dy, R] of N.holes) { g.fillStyle = cols[0]; U.circle(g, N.x + dx, N.y + dy, R + 3); g.fill(); g.fillStyle = '#140802'; U.circle(g, N.x + dx, N.y + dy, R); g.fill(); }
  }
  function placeNests() {
    const W = E.w, H = E.h, live = E.icons.filter((i) => i.grow > 0.05);
    const blocked = (x, y, pad) => x < 90 || y < 90 || x > W - 90 || y > H - 110 - (E.safeBottom || 0) || blankets.some((b) => Math.hypot((x - b.cx) / (b.rx + pad), (y - b.cy) / (b.ry + pad)) < 1) || U.onIcon(live, x, y, pad);
    const place = (N, seed, prefY, other) => {
      if (N.x && !blocked(N.x, N.y, 70) && (!other || Math.hypot(N.x - other.x, N.y - other.y) > 280)) return; // still fine: stay put
      const r = U.rng(seed); let best = null, bs = -1e9;
      for (let i = 0; i < 400; i++) { const x = 90 + r() * (W - 180), y = 90 + r() * (H - 200); if (blocked(x, y, 80)) continue; let s = -Math.abs(y - prefY * H) * 0.6; if (other) s += Math.min(700, Math.hypot(x - other.x, y - other.y)); if (s > bs) { bs = s; best = [x, y]; } }
      if (!best) best = [W * (other ? 0.8 : 0.25), H * prefY];
      N.x = best[0]; N.y = best[1];
    };
    place(nest, 3, 0.78); place(nest2, 9, 0.22, nest);
    if (!nestsPlaced) { nestsPlaced = true; for (const a of ants) { const N = a.red ? nest2 : nest; a.x = N.x + U.rand(-50, 50); a.y = N.y + U.rand(-50, 50); } }
  }
  const GING = [['#d62839', '#ffffff'], ['#1d6fd1', '#ffffff'], ['#2a9d4b', '#fffbe8'], ['#f4a019', '#fff8e6']];
  function build(g, icons, H) {
    blankets = U.ovalGroups(icons, 135, 34).map((o) => ({ ...o, R: Math.max(o.rx, o.ry) })); spots = [];
    placeNests();
    drawHill(g, nest, 1, ['#7a4a24', '#8a5a30', '#9a6a3a', '#a8743f'], ['rgba(60,30,10,.45)', 'rgba(210,160,100,.4)'], 4);
    drawHill(g, nest2, 0.75, ['#8a3a22', '#a04a2c', '#b45a36', '#c46c42'], ['rgba(80,20,10,.45)', 'rgba(240,160,120,.35)'], 8);
    for (const b of blankets) {
      const R = b.R * U.outCubic(U.clamp(b.grow, 0, 1)); if (R < 4) continue;
      const [c1, c2] = GING[b.seed % GING.length], r = U.rng(b.seed), rot = (r() - 0.5) * 0.8, cx = b.cx, cy = b.cy, sq = 18;
      const sx = b.rx / b.R, sy = b.ry / b.R; H.layer(0.32, (t) => { t.fillStyle = '#1f3d10'; U.ellipse(t, cx + 6, cy + 9, R * sx * 1.02, R * sy * 1.02); t.fill(); }, 8);
      g.save(); g.translate(cx, cy); g.scale(sx, sy); g.translate(-cx, -cy);
      g.save(); U.blob(g, cx, cy, R, b.seed, 0.025, 48); g.clip();
      g.fillStyle = c2; g.fillRect(cx - R, cy - R, R * 2, R * 2);
      // gingham: translucent stripes both ways -> dark squares where they cross
      g.translate(cx, cy); g.rotate(rot); g.fillStyle = c1; g.globalAlpha = 0.55;
      for (let x = -R * 1.5; x < R * 1.5; x += sq * 2) g.fillRect(x, -R * 1.5, sq, R * 3);
      for (let y = -R * 1.5; y < R * 1.5; y += sq * 2) g.fillRect(-R * 1.5, y, R * 3, sq);
      g.globalAlpha = 1; g.rotate(-rot); g.translate(-cx, -cy);
      // folds / wrinkles and soft light from the top-left
      for (let i = 0; i < 3 + Math.min(4, b.n); i++) { const a = r() * U.TAU, d = R * r() * 0.8, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, L = 25 + r() * 40, ang = r() * Math.PI;
        g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.quadraticCurveTo(x, y + 8, x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L - 4); g.quadraticCurveTo(x, y + 4, x + Math.cos(ang) * L, y + Math.sin(ang) * L - 4); g.stroke(); }
      const sh = g.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R * 1.1); sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(40,10,0,.25)'); g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.restore();
      // hem + fringe
      g.setLineDash([4, 5]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; U.blob(g, cx, cy, R - 7, b.seed, 0.025, 48); g.stroke(); g.setLineDash([]);
      g.strokeStyle = c1; g.lineWidth = 1.6; for (let k = 0; k < R * 0.9; k++) { const a = k / (R * 0.9) * U.TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.stroke(); }
      // snacks on free spots
      g.restore();
      if (b.n >= 2) for (let k = 0; k < 60; k++) { const a = r() * U.TAU, d = R * (0.3 + r() * 0.5), x = cx + Math.cos(a) * d * sx, y = cy + Math.sin(a) * d * sy; if (U.onIcon(b.icons, x, y, 26)) continue; spots.push({ x, y, ic: b.icons[0], b, kind: 'basket', bites: 0 }); break; }
      for (let k = 0; k < 90; k++) { const a = r() * U.TAU, d = R * (0.2 + r() * 0.68), x = cx + Math.cos(a) * d * sx, y = cy + Math.sin(a) * d * sy; if (U.onIcon(b.icons, x, y, 8)) continue; if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < (s.kind === 'basket' ? 56 : 38))) continue; if (spots.filter((s) => s.b === b).length >= 5 + b.n) break; spots.push({ x, y, ic: b.icons[0], b, kind: KINDS[(r() * KINDS.length) | 0], bites: 0 }); }
    }
    // dropped snacks out on the grass
    const gr = U.rng(55 + blankets.length), loose = { grow: 1, dying: false };
    for (let k = 0, n = 0; k < 120 && n < Math.round(E.w * E.h / 260000) + 3; k++) { const x = 60 + gr() * (E.w - 120), y = 60 + gr() * (E.h - 120); if (blankets.some((b) => Math.hypot((x - b.cx) / (b.rx + 50), (y - b.cy) / (b.ry + 50)) < 1)) continue; if (U.onIcon(E.icons, x, y, 30) || Math.hypot(x - nest.x, y - nest.y) < 130 || Math.hypot(x - nest2.x, y - nest2.y) < 110 || spots.some((s) => Math.hypot(s.x - x, s.y - y) < 120)) continue; n++; spots.push({ x, y, ic: loose, b: null, kind: U.pick(['apple', 'cookie', 'cheese', 'grapes', 'donut', 'berries', 'banana', 'bread', 'meat', 'baguette']), bites: 0, loose: true });
      g.fillStyle = 'rgba(230,200,140,.85)'; for (let c = 0; c < 9; c++) { const cx2 = x + (gr() - 0.5) * 50, cy2 = y + (gr() - 0.5) * 40; g.fillRect(cx2, cy2, 2 + gr() * 2.5, 2 + gr() * 2); } }
    // faint pheromone trails nest -> food, worn into the grass (static; the marching ants animate them)
    g.save(); g.globalCompositeOperation = 'destination-over'; g.setLineDash([3, 9]); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); for (const s of spots) { const N = Math.hypot(s.x - nest2.x, s.y - nest2.y) < Math.hypot(s.x - nest.x, s.y - nest.y) ? nest2 : nest; g.moveTo(N.x, N.y); g.lineTo(s.x, s.y); } g.stroke(); g.restore();
  }
  const terrain = U.terrain(E, build);

  // ants are drawn from pre-rendered sprites (8 walk-cycle frames x carrying / not carrying): one drawImage per ant
  // instead of ~14 separate path strokes, which is what made a full colony expensive.
  const ANT_FR = 8, ANT_SZ = 26, ANT_RES = 2;
  const antFrames = [['#2b1810', '#1a0f0a'], ['#b8321c', '#6a1608']].map(([body, legs]) => [false, true].map((carry) => Array.from({ length: ANT_FR }, (_, f) => U.cache(ANT_SZ * ANT_RES, ANT_SZ * ANT_RES, (g) => {
    g.scale(ANT_RES, ANT_RES); g.translate(ANT_SZ / 2, ANT_SZ / 2); const ph = (f / ANT_FR) * TAU;
    g.fillStyle = 'rgba(0,0,0,.22)'; U.ellipse(g, 1.5, 2, 7, 4); g.fill(); g.strokeStyle = legs; g.lineWidth = 1.2; g.lineCap = 'round';
    g.beginPath(); for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const sw = Math.sin(ph + i * 2.1 + (sd > 0 ? 1.6 : 0)) * 2.4; g.moveTo(-1 + i * 3 - 3, 0); g.lineTo(-1 + i * 3 - 3 + sw, sd * 5); g.lineTo(-1 + i * 3 - 3 + sw * 1.6, sd * 8.5); } g.stroke();
    g.fillStyle = body; U.ellipse(g, -6, 0, 4.4, 3.4); g.fill(); U.circle(g, 0, 0, 2.4); g.fill(); U.circle(g, 4.4, 0, 2.8); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; U.ellipse(g, -6.5, -1.2, 2, 1); g.fill();
    g.strokeStyle = body; g.lineWidth = 0.9; g.beginPath(); g.moveTo(5.6, -1); g.lineTo(9, -3); g.moveTo(5.6, 1); g.lineTo(9, 3); g.stroke();
    if (carry) { g.fillStyle = '#ffb703'; U.circle(g, 7.5, 0, 3.2); g.fill(); g.fillStyle = '#fff3b0'; U.circle(g, 6.8, -0.8, 1.2); g.fill(); }
  }, true))));
  function drawAnts(g) {
    const base = g.getTransform(), h = ANT_SZ / 2;
    for (const a of ants) {
      if (a.gone > 0) continue;
      const fr = antFrames[a.red ? 1 : 0][a.carry ? 1 : 0][((((a.ph % TAU) + TAU) % TAU) / TAU * ANT_FR | 0) % ANT_FR], c = Math.cos(a.a), s = Math.sin(a.a);
      g.setTransform(base.a * c, base.b * c + base.d * s, -base.a * s, base.d * c - base.b * s, base.a * a.x + base.e, base.d * a.y + base.f);
      g.drawImage(fr, -h, -h, ANT_SZ, ANT_SZ);
    }
    g.setTransform(base);
  }

  // ------------------------------------------------------------ other picnic guests
  function updBugs(dt) {
    const W = E.w, H = E.h, m = E.mouse;
    for (const b of bugs) {
      b.t += dt;
      if (b.k === 'lady') { if (Math.random() < dt * 0.6) b.ta = U.rand(-Math.PI, Math.PI); b.a = U.turn(b.a, b.ta || 0, dt * 1.5); b.x += Math.cos(b.a) * 14 * dt; b.y += Math.sin(b.a) * 14 * dt; if (b.x < 20 || b.x > W - 20 || b.y < 20 || b.y > H - 20) b.ta = Math.atan2(H / 2 - b.y, W / 2 - b.x); }
      else if (b.k === 'bee') {
        if (b.wait > 0) { b.wait -= dt; continue; }
        if (!b.tgt || b.t > 5) { b.t = 0; b.tgt = spots.length && Math.random() < 0.7 ? U.pick(spots) : { x: Math.random() < 0.5 ? -80 : W + 80, y: U.rand(0, H), away: true }; }
        const dx = b.tgt.x - b.x, dy = b.tgt.y - b.y - 14, d = Math.hypot(dx, dy) || 1; b.a = Math.atan2(dy, dx); const sp = d < 20 ? 0 : 90; b.x += (dx / d) * sp * dt + Math.sin(E.time * 7) * 20 * dt; b.y += (dy / d) * sp * dt + Math.cos(E.time * 9) * 20 * dt;
        if (b.tgt.away && d < 30) { b.wait = U.rand(10, 25); b.tgt = null; }
      } else if (b.k === 'wasp') {
        if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) { b.x = -40; b.y = U.rand(H * 0.1, H * 0.8); b.t = 0; if (quipCool < 0) { E.say(80, b.y, U.pick(['who invited the wasp? Gary. it was Gary.', 'stay calm. it smells fear. and lemonade.', 'it is just here for the soda. probably.']), 2.5); quipCool = 6; } } continue; }
        b.a += Math.sin(E.time * 3) * dt * 3; const tx = m.power > 0.3 ? m.x : W / 2, ty = m.power > 0.3 ? m.y : H / 2; b.a = U.turn(b.a, Math.atan2(ty - b.y, tx - b.x) + Math.sin(b.t * 2) * 1.2, dt * 2.5); b.x += Math.cos(b.a) * 120 * dt; b.y += Math.sin(b.a) * 120 * dt;
        for (const a of ants) if (U.dist(a.x, a.y, b.x, b.y) < 60) { a.a = Math.atan2(a.y - b.y, a.x - b.x); }
        if (b.t > 18) { b.a = Math.atan2(-b.y, W + 100 - b.x); if (b.x > W + 60 || b.x < -60 || b.y < -60 || b.y > H + 60) b.wait = U.rand(50, 90); }
      } else if (b.k === 'hop') {
        b.cool -= dt; if (b.z <= 0 && b.cool < 0) { const a = U.rand(0, U.TAU); b.vx = Math.cos(a) * 140; b.vy = Math.sin(a) * 140; b.vz = 160; b.a = a; b.cool = U.rand(1.5, 5); if (b.x < 60 || b.x > W - 60 || b.y < 60 || b.y > H - 60) { b.a = Math.atan2(H / 2 - b.y, W / 2 - b.x); b.vx = Math.cos(b.a) * 140; b.vy = Math.sin(b.a) * 140; } }
        if (m.power > 0.3 && b.z <= 0 && U.dist(m.x, m.y, b.x, b.y) < 60) b.cool = -1;
        if (b.z > 0 || b.vz > 0) { b.vz -= 420 * dt; b.z = Math.max(0, b.z + b.vz * dt); b.x += b.vx * dt; b.y += b.vy * dt; if (b.z <= 0) { b.vz = 0; } }
      }
    }
  }
  function drawBugs(g, t) {
    for (const b of bugs) {
      if (b.wait > 0) continue;
      g.save(); g.translate(b.x, b.y - (b.z || 0));
      if (b.k === 'lady') { g.rotate(b.a); g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, 2, 2, 8, 6.5); g.fill(); g.fillStyle = '#111'; U.circle(g, 7, 0, 3.6); g.fill(); g.fillStyle = '#e8202a'; U.ellipse(g, -1, 0, 8, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 1; g.beginPath(); g.moveTo(-9, 0); g.lineTo(6, 0); g.stroke(); g.fillStyle = '#111'; for (const [x, y] of [[-3, -3.5], [-3, 3.5], [2, -4], [2, 4], [-6, -1.5], [-6, 1.5]]) { U.circle(g, x, y, 1.4); g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; U.ellipse(g, 1, -3, 2.5, 1.2, 0.4); g.fill(); g.fillStyle = '#fff'; U.circle(g, 8.5, -1.5, 0.8); g.fill(); U.circle(g, 8.5, 1.5, 0.8); g.fill(); }
      else if (b.k === 'bee' || b.k === 'wasp') { const w = b.k === 'wasp'; g.fillStyle = 'rgba(0,0,0,.15)'; U.ellipse(g, 8, 26, 8, 4); g.fill(); g.rotate(b.a);
        const flap = Math.sin(t * 60) * 0.5; g.fillStyle = 'rgba(220,240,255,.7)'; for (const s of [-1, 1]) { g.save(); g.rotate(s * (0.9 + flap)); U.ellipse(g, -2, s * 8, 8, 4); g.fill(); g.restore(); }
        g.fillStyle = w ? '#ffd400' : '#ffc21a'; U.ellipse(g, -2, 0, w ? 10 : 9, w ? 4.5 : 6.5); g.fill(); g.fillStyle = '#1a1208'; for (const x of [-6, -1, 4]) g.fillRect(x - 1.5, -6.5, 3, 13); g.save(); U.ellipse(g, -2, 0, w ? 10 : 9, w ? 4.5 : 6.5); g.restore();
        g.fillStyle = '#1a1208'; U.circle(g, 8, 0, w ? 3 : 4); g.fill(); if (w) { g.beginPath(); g.moveTo(-12, 0); g.lineTo(-17, -1); g.lineTo(-17, 1); g.fill(); } }
      else if (b.k === 'hop') { const z = b.z || 0; g.restore(); g.save(); g.translate(b.x, b.y); g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, 0, 0, 10 - z * 0.03, 4); g.fill(); g.translate(0, -z); g.rotate(b.a);
        g.fillStyle = '#6cbf3a'; U.ellipse(g, -2, 0, 12, 4.5); g.fill(); g.fillStyle = '#4e9a26'; U.ellipse(g, -6, -3, 9, 2.2, 0.15); g.fill(); U.ellipse(g, -6, 3, 9, 2.2, -0.15); g.fill(); U.circle(g, 10, 0, 3.6); g.fill();
        g.strokeStyle = '#3e7d1e'; g.lineWidth = 1.6; const leg = z > 0 ? 6 : 0; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-2, s * 3); g.lineTo(-8, s * 9); g.lineTo(-16 - leg, s * 5); g.stroke(); } g.lineWidth = 0.8; g.beginPath(); g.moveTo(12, -1); g.lineTo(22, -6); g.moveTo(12, 1); g.lineTo(22, 6); g.stroke(); g.fillStyle = '#111'; U.circle(g, 11, -2, 1); g.fill(); U.circle(g, 11, 2, 1); g.fill(); }
      g.restore();
    }
  }

  // ------------------------------------------------------------ big event: the anteater
  // It walks in from an edge along a straight lane that is clear of every blanket, icon and ant hill, stops with its
  // snout beside a busy trail, flicks its tongue for a while and then backs out the way it came.
  const ES = 1.5, EAT_BODY = 46 * ES; // drawing scale; clearance radius around the body
  function laneClear(x0, y0, x1, y1) {
    const W = E.w, H = E.h, n = Math.max(1, Math.ceil(U.dist(x0, y0, x1, y1) / 20));
    for (let i = 0; i <= n; i++) { const x = U.lerp(x0, x1, i / n), y = U.lerp(y0, y1, i / n);
      if (U.onIcon(E.icons, x, y, EAT_BODY + 10)) return false;
      if (blankets.some((b) => Math.hypot((x - b.cx) / (b.rx + EAT_BODY + 30), (y - b.cy) / (b.ry + EAT_BODY + 30)) < 1)) return false;
      for (const N of [nest, nest2]) if (U.dist(x, y, N.x, N.y) < 80 + EAT_BODY) return false; }
    return true;
  }
  function startEater() {
    const W = E.w, H = E.h, live = ants.filter((a) => !(a.gone > 0) && a.x > 120 && a.y > 120 && a.x < W - 120 && a.y < H - 120);
    for (let i = 0; i < 80 && live.length; i++) {
      let a = null, best = -1; for (let q = 0; q < 10; q++) { const c = U.pick(live); let n = 0; for (const o of live) if (Math.abs(o.x - c.x) < 80 && Math.abs(o.y - c.y) < 80) n++; if (n > best) { best = n; a = c; } } // the busiest bit of trail
      const side = U.rand(0, TAU), face = side + Math.PI, back = side;
      const bx = a.x + Math.cos(side) * 100 * ES, by = a.y + Math.sin(side) * 100 * ES; // body centre: snout tip ~12px short of the ant
      if (bx < 60 || by < 60 || bx > W - 60 || by > H - 60) continue;
      // where the ray behind the animal leaves the screen (+190 so it starts fully off-screen)
      let k = Infinity; const cx = Math.cos(back), cy = Math.sin(back);
      for (const [p0, q, lim] of [[bx, cx, -280], [bx, cx, W + 280], [by, cy, -280], [by, cy, H + 280]]) { if (Math.abs(q) < 1e-6) continue; const kk = (lim - p0) / q; if (kk > 0) k = Math.min(k, kk); }
      if (!isFinite(k)) continue;
      const sx = bx + cx * k, sy = by + cy * k;
      // the whole body (tail to snout) must stay clear along the lane
      if (!laneClear(sx, sy, bx + Math.cos(face) * 40 * ES, by + Math.sin(face) * 40 * ES) || !laneClear(bx - Math.cos(face) * 125 * ES, by - Math.sin(face) * 125 * ES, bx, by)) continue;
      eater = { x: sx, y: sy, sx: 0, sy: 0, x0: sx, y0: sy, x1: bx, y1: by, a: face, state: 'in', t: 0, ph: 0, tongue: 0, tgt: null, ate: 0, eatT: U.rand(10, 14) };
      return true;
    }
    return false;
  }
  function updEater(dt) {
    eaterT -= dt;
    if (!eater && eaterT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) eaterT = 3;
    if (!eater && eaterT < 0) { eaterT = startEater() ? U.rand(110, 170) : 10; if (eater && quipCool < 0) { E.say(U.clamp(eater.x1, 80, E.w - 80), U.clamp(eater.y1, 80, E.h - 80) - 60, U.pick(['ANTEATER! Everybody act like a crumb!', 'Is that a vacuum cleaner with legs?!', 'Code brown! Giant nose at the trail!']), 2.6); quipCool = 6; } }
    const e = eater; if (!e) return; e.t += dt;
    if (e.state !== 'out' && (Math.random() < dt * 4) && !laneClear(e.x, e.y, e.x + Math.cos(e.a) * 40 * ES, e.y + Math.sin(e.a) * 40 * ES)) { e.state = 'fade'; e.tgt = null; } // icons moved into its way: it shuffles off into the long grass
    const fx = Math.cos(e.a), fy = Math.sin(e.a);
    if (e.state === 'in' || e.state === 'out') {
      const gx = e.state === 'in' ? e.x1 : e.x0, gy = e.state === 'in' ? e.y1 : e.y0, d = U.dist(e.x, e.y, gx, gy), sp = Math.min(70, d * 2 + 20);
      if (d < 2) { if (e.state === 'in') { e.state = 'eat'; e.t = 0; } else { eater = null; return; } }
      else { e.x += (gx - e.x) / d * sp * dt; e.y += (gy - e.y) / d * sp * dt; e.ph += dt * sp / 9; }
    }
    if (e.state === 'fade') { e.fade = (e.fade == null ? 1 : e.fade) - dt * 1.5; if (e.fade <= 0) { eater = null; return; } }
    e.sx = e.x + fx * 88 * ES; e.sy = e.y + fy * 88 * ES; // snout tip
    if (e.state === 'eat') {
      // tongue: shoots at the nearest ant in reach in front of the snout, every hit = one ant slurped
      if (!e.tgt || e.tgt.gone > 0) { let best = null, bd = 110; for (const a of ants) { if (a.gone > 0) continue; const d = U.dist(a.x, a.y, e.sx, e.sy); if (d < bd && ((a.x - e.sx) * fx + (a.y - e.sy) * fy) > -10) { bd = d; best = a; } } e.tgt = best; }
      const goal = e.tgt ? U.dist(e.tgt.x, e.tgt.y, e.sx, e.sy) : 10 + Math.sin(e.t * 9) * 8;
      e.tongue += (goal - e.tongue) * Math.min(1, dt * 14);
      e.ta = e.tgt ? Math.atan2(e.tgt.y - e.sy, e.tgt.x - e.sx) : e.a;
      if (e.tgt && Math.abs(e.tongue - goal) < 6) { e.tgt.gone = U.rand(5, 10); e.tgt = null; e.ate++; e.tongue *= 0.3; if (e.ate === 6 && quipCool < 0) { E.say(e.x, e.y - 40, U.pick(['Mmm. Crunchy, with a hint of picnic.', 'Six down. I could do this all day.', 'My compliments to the queen.']), 2.4); quipCool = 6; } }
      if (e.t > e.eatT) { e.state = 'out'; e.tgt = null; e.a += Math.PI; } // turn around instead of backing out
    } else e.tongue *= Math.max(0, 1 - dt * 8);
  }
  function drawEater(g, e, t) {
    g.save(); g.globalAlpha = e.fade == null ? 1 : Math.max(0, e.fade); drawEater2(g, e, t); g.restore();
  }
  // giant anteater from above: coarse grey-brown coat, the black sash edged in cream from the chest over the
  // shoulders, pale forelegs with black bands walking on curled knuckles, a long tapering snout and the huge
  // flag-like tail of long coarse hair.
  function drawEater2(g, e, t) {
    const walk = e.state !== 'eat', ph = e.ph, mv = walk ? 1 : 0;
    const COAT = '#76685a', COAT2 = '#5e5246', LIGHT = '#9a8c7a', HAIR = '#4a3f35', CREAM = '#e9e1cf', BLACK = '#1c1916';
    g.save(); g.translate(e.x, e.y); g.rotate(e.a); g.scale(ES, ES); g.lineCap = 'round'; g.lineJoin = 'round';
    const hair = (seed, n, x0, x1, w, col, len, lw) => { const r = U.rng(seed); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const x = U.lerp(x0, x1, r()), y = (r() - 0.5) * 2 * w; g.moveTo(x, y); g.quadraticCurveTo(x - len * 0.5, y * 1.05, x - len, y * 1.12 + (r() - 0.5) * 2); } g.stroke(); };
    // shadow
    g.fillStyle = 'rgba(20,40,10,.26)'; U.ellipse(g, 4, 9, 60, 22); g.fill(); U.ellipse(g, -74, 9, 34, 22); g.fill(); U.ellipse(g, 62, 8, 26, 6); g.fill();
    // the tail: a long flag of coarse hair, swaying
    g.save(); g.translate(-40, 0); g.rotate(Math.sin(t * 1.4) * 0.12 + Math.sin(ph * 0.5) * 0.05 * mv);
    g.fillStyle = HAIR; g.beginPath(); g.moveTo(4, -11); g.bezierCurveTo(-26, -30, -60, -26, -78, -10); g.quadraticCurveTo(-86, 0, -78, 10); g.bezierCurveTo(-60, 26, -26, 30, 4, 11); g.closePath(); g.fill();
    g.fillStyle = COAT2; g.beginPath(); g.moveTo(2, -7); g.bezierCurveTo(-24, -20, -54, -18, -70, -6); g.quadraticCurveTo(-74, 0, -70, 6); g.bezierCurveTo(-54, 18, -24, 20, 2, 7); g.closePath(); g.fill();
    hair(31, 46, -76, 0, 22, 'rgba(25,20,16,.55)', 14, 1.1); hair(32, 26, -70, -4, 14, 'rgba(160,146,128,.45)', 12, 0.9);
    g.restore();
    // legs: hind feet flat, fore feet on curled knuckles with pale legs and a black band
    const leg = (x, sd, phase, front) => { const s = Math.sin(ph + phase) * 7 * mv; g.save(); g.translate(x + s, sd * 15);
      if (front) { g.fillStyle = CREAM; U.ellipse(g, 2, sd * 4, 9, 6); g.fill(); g.fillStyle = BLACK; U.ellipse(g, 6, sd * 5, 3, 5.5); g.fill(); g.fillStyle = CREAM; U.ellipse(g, 11, sd * 6, 4.5, 4); g.fill(); g.strokeStyle = '#3a3028'; g.lineWidth = 1.2; for (const o of [-1.5, 0, 1.5]) { g.beginPath(); g.arc(13.5, sd * 6 + o, 1.6, -1.2, 1.2); g.stroke(); } }
      else { g.fillStyle = COAT2; U.ellipse(g, -1, sd * 4, 10, 7); g.fill(); g.fillStyle = '#3e352c'; U.ellipse(g, 5, sd * 6, 6, 4.5); g.fill(); g.strokeStyle = '#2a231c'; g.lineWidth = 1; for (const o of [-1.8, 0, 1.8]) { g.beginPath(); g.moveTo(9, sd * 6 + o); g.lineTo(11.5, sd * 6 + o); g.stroke(); } }
      g.restore(); };
    leg(22, -1, 0, true); leg(22, 1, Math.PI, true); leg(-24, -1, Math.PI, false); leg(-24, 1, 0, false);
    // body
    const body = () => { g.beginPath(); g.moveTo(32, -9); g.bezierCurveTo(20, -21, -18, -24, -40, -13); g.quadraticCurveTo(-48, 0, -40, 13); g.bezierCurveTo(-18, 24, 20, 21, 32, 9); g.closePath(); };
    const bg = g.createLinearGradient(0, -22, 0, 22); bg.addColorStop(0, COAT2); bg.addColorStop(0.45, LIGHT); bg.addColorStop(0.55, COAT); bg.addColorStop(1, COAT2); g.fillStyle = bg; body(); g.fill();
    g.save(); body(); g.clip();
    hair(e.seed || 41, 60, -46, 30, 22, 'rgba(40,32,26,.38)', 9, 1); hair((e.seed || 41) + 1, 26, -40, 24, 10, 'rgba(190,176,156,.35)', 8, 0.9);
    // the sash: black band edged with cream, running back and inward from each shoulder
    for (const sd of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.moveTo(28, sd * 24); g.quadraticCurveTo(10, sd * 10, -16, sd * 2); g.lineTo(-24, sd * 2); g.quadraticCurveTo(2, sd * 12, 18, sd * 26); g.closePath(); g.fill();
      g.fillStyle = BLACK; g.beginPath(); g.moveTo(25, sd * 24); g.quadraticCurveTo(8, sd * 11, -17, sd * 3.5); g.lineTo(-21, sd * 3.5); g.quadraticCurveTo(4, sd * 12.5, 21, sd * 25); g.closePath(); g.fill(); }
    g.restore();
    // head + the long snout (nods while walking, snuffles while it feeds)
    const nod = walk ? Math.sin(ph * 2) * 0.03 : Math.sin(t * 6) * 0.04;
    g.save(); g.translate(30, 0); g.rotate(nod);
    g.fillStyle = COAT; g.beginPath(); g.moveTo(-6, -11); g.bezierCurveTo(10, -10, 30, -4, 58, -2.4); g.lineTo(58, 2.4); g.bezierCurveTo(30, 4, 10, 10, -6, 11); g.closePath(); g.fill();
    g.fillStyle = 'rgba(200,188,170,.5)'; g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(14, -4, 34, -1.5, 56, -0.8); g.lineTo(30, 0.8); g.closePath(); g.fill(); // light down the bridge
    g.fillStyle = BLACK; U.ellipse(g, 58, 0, 2.2, 2.6); g.fill();
    g.fillStyle = COAT2; for (const sd of [-1, 1]) { U.ellipse(g, 0, sd * 10, 4.5, 3, sd * 0.5); g.fill(); g.fillStyle = '#c8b8a2'; U.ellipse(g, 0.5, sd * 10, 2, 1.3, sd * 0.5); g.fill(); g.fillStyle = COAT2; }
    g.fillStyle = '#0e0c0a'; for (const sd of [-1, 1]) { U.circle(g, 12, sd * 5.2, 1.4); g.fill(); } g.fillStyle = 'rgba(255,255,255,.6)'; for (const sd of [-1, 1]) { U.circle(g, 12.4, sd * 5.2 - 0.5, 0.45); g.fill(); }
    g.restore();
    g.restore();
    // the tongue (world space: it aims at its ant)
    if (e.tongue > 3) { const a = e.ta == null ? e.a : e.ta, L = e.tongue; g.strokeStyle = '#c84d68'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(e.sx, e.sy); g.quadraticCurveTo(e.sx + Math.cos(a) * L * 0.5 + Math.sin(t * 30) * 3, e.sy + Math.sin(a) * L * 0.5 + Math.cos(t * 30) * 3, e.sx + Math.cos(a) * L, e.sy + Math.sin(a) * L); g.stroke(); g.strokeStyle = '#ef8aa0'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#ef8aa0'; U.circle(g, e.sx + Math.cos(a) * L, e.sy + Math.sin(a) * L, 1.9); g.fill(); }
  }
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h; quipCool -= dt; trailPh += dt * 60;
    const food = spots.filter((s) => !s.ic.dying);
    for (const a of ants) {
      if (a.gone > 0) { a.gone -= dt; if (a.gone <= 0) Object.assign(a, mkAnt(a.red), { gone: 0 }); continue; } // re-born at the nest
      a.ph += dt * a.sp * 0.28; a.wob += dt * 5;
      let tx, ty;
      if (a.state === 'out') { if (!a.target || a.target.ic.dying || !spots.includes(a.target)) a.target = food.length ? U.pick(food) : null; if (a.target) { tx = a.target.x + U.rand(-6, 6) * 0; ty = a.target.y; if (U.dist(a.x, a.y, tx, ty) < 16) { a.state = 'home'; a.carry = true; a.target.bites++; if (Math.random() < 0.03 && quipCool < 0) { E.say(a.x, a.y, U.pick(['I can lift 50 times my weight. not this crumb though.', 'the queen will hear of this crumb', 'we have a mortgage on that anthill', 'picnics are just free food with extra steps']), 2.2); quipCool = 5; } } } else { tx = a.x + Math.cos(a.a) * 30; ty = a.y + Math.sin(a.a) * 30; } }
      else { const N = a.home || nest, hl = (N.holes || [[0, 0]])[a.hole || 0]; tx = N.x + hl[0]; ty = N.y + hl[1]; if (U.dist(a.x, a.y, tx, ty) < 10) { a.state = 'out'; a.carry = false; a.target = null; } }
      let desired = Math.atan2(ty - a.y, tx - a.x) + Math.sin(a.wob) * 0.35; a.a = U.turn(a.a, desired, 5 * dt);
      let sp = a.sp;
      if (m.power > 0.3) { const d = U.dist(a.x, a.y, m.x, m.y); if (d < 70) { a.a = U.turn(a.a, Math.atan2(a.y - m.y, a.x - m.x), 9 * dt); sp *= 1.8; } if (d < 26) { a.burn += dt; if (Math.random() < dt * 14) puffs.push({ x: a.x, y: a.y, t: 0 }); if (a.burn > 0.7) { puffs.push({ x: a.x, y: a.y, t: 0, big: true }); if (quipCool < 0) { E.say(a.x, a.y, U.pick(['tell the queen I died doing crumbs', 'focused sunlight is a war crime', 'this is why we cannot have nice picnics', 'I am sizzling. respectfully.']), 2); quipCool = 3; } Object.assign(a, mkAnt(a.red)); } } else a.burn = Math.max(0, a.burn - dt); } else a.burn = 0;
      if (stomp && stomp.t > 0.45 && stomp.t < 0.6) { const d = U.dist(a.x, a.y, stomp.x, stomp.y); if (d < 110) { a.a = Math.atan2(a.y - stomp.y, a.x - stomp.x); sp = 260; } }
      if (eater && eater.state === 'eat') { const d = U.dist(a.x, a.y, eater.sx, eater.sy); if (d < 150 && d > 40) { a.a = U.turn(a.a, Math.atan2(a.y - eater.sy, a.x - eater.sx), 6 * dt); sp *= 1.6; } }
      a.x += Math.cos(a.a) * sp * dt; a.y += Math.sin(a.a) * sp * dt; a.x = U.clamp(a.x, 4, W - 4); a.y = U.clamp(a.y, 4, H - 4);
    }
    fightT -= dt;
    if (fightT < 0) { fightT = 0.25; for (let k = 0; k < 12; k++) { const a = U.pick(ants), b = U.pick(ants); if (a.gone > 0 || b.gone > 0 || a.red === b.red || U.dist(a.x, a.y, b.x, b.y) > 14) continue; a.a = Math.atan2(a.y - b.y, a.x - b.x); b.a = a.a + Math.PI; puffs.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0.4 }); if (quipCool < 0 && Math.random() < 0.3) { E.say(a.x, a.y, U.pick(['this crumb is red territory now', 'for the queen! which one? ours.', 'get your own picnic, you black-legged fiends', 'border dispute over a bread crumb']), 2); quipCool = 6; } break; } }
    updBugs(dt); updEater(dt);
    if (stomp) { stomp.t += dt; if (stomp.t > 1.4) stomp = null; }
    for (let i = puffs.length - 1; i >= 0; i--) { puffs[i].t += dt; puffs[i].y -= 18 * dt; if (puffs[i].t > 0.9) puffs.splice(i, 1); }
    for (const s of spots) if (s.bites > 25) { s.bites = 0; }
  }

  function draw(g) {
    const t = E.time, m = E.mouse;
    g.drawImage(bg, 0, 0, E.w, E.h);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const s of spots) { const k = U.clamp(s.ic.grow, 0, 1); if (k < 0.1) continue; const sp = FOOD[s.kind]; g.save(); g.translate(s.x, s.y); g.scale(k, k); g.rotate(Math.sin(t * 0.4 + s.x) * 0.05); g.drawImage(sp, -sp.width / 2, -sp.height / 2); g.restore(); }
    drawAnts(g);
    if (eater) drawEater(g, eater, t);
    drawBugs(g, t);
    for (const p of puffs) { g.fillStyle = `rgba(90,90,90,${0.6 * (1 - p.t / 0.9)})`; U.circle(g, p.x, p.y, (p.big ? 7 : 3) + p.t * 8); g.fill(); }
    if (stomp) { const p = stomp.t; const drop = p < 0.45 ? 1 - U.smooth(p / 0.45) : 0, sc = 1 + drop * 1.6; g.save(); g.translate(stomp.x, stomp.y);
      g.fillStyle = `rgba(0,0,0,${0.15 + 0.25 * (1 - drop)})`; U.ellipse(g, 6 * drop, 8 * drop, 34, 52); g.fill();
      if (p < 1.0) { g.globalAlpha = p < 0.8 ? 1 : 1 - (p - 0.8) / 0.2; g.translate(-drop * 30, -drop * 60); g.scale(sc, sc); g.rotate(-0.15); g.fillStyle = '#3b3f58'; g.beginPath(); g.roundRect(-24, -44, 48, 84, 18); g.fill(); g.fillStyle = '#4a4f70'; g.beginPath(); g.roundRect(-20, -40, 40, 36, 14); g.fill(); g.fillStyle = '#e8e8f0'; g.fillRect(-24, 22, 48, 8); g.strokeStyle = '#222'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-10, -20 + i * 8); g.lineTo(10, -20 + i * 8); g.stroke(); } }
      g.restore(); }
    if (m.power > 0.05) { // magnifying glass
      g.save(); g.translate(m.x, m.y); g.globalAlpha = m.power; g.strokeStyle = '#6b4a2b'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 20); g.lineTo(56, 56); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; U.circle(g, 0, 0, 26); g.fill(); g.strokeStyle = '#d4a017'; g.lineWidth = 5; U.circle(g, 0, 0, 26); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 19, 3.6, 4.6); g.stroke();
      U.glow(g, 0, 0, 34, 'rgba(255,240,120,A)', 0.6); g.fillStyle = '#fff6c0'; U.circle(g, 0, 0, 4 + Math.sin(t * 20) * 1); g.fill(); g.restore(); }
  }
  function click(x, y) { stomp = { x, y, t: 0 }; E.say(x, y - 70, U.pick(['the sky is falling! it is a shoe.', 'giant foot! scatter!', 'someone call ant insurance']), 1.6); }
  return { dbg: () => ({ ants, spots, nest, nest2, eater, blankets, summon(k) { if (k === 'anteater') eaterT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

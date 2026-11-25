'use strict';
// DARKNESS - a black forest at night. Moonlight breaks through the canopy only where your icons are; your cursor is a flashlight. Fog drifts. Things live in the dark:
// watching eyes that vanish when lit, a stalker that only moves when NOT in light (and creeps closer
// every blackout), spiders, a ghost girl, tentacles that reach into the light edge, a grin with no face.
Modes.dark = function (E) {
  const TAU = U.TAU;
  let floor = null, mask = null, mg = null, lightSpr = null, vig = null, redVig = null, bgKey = '';
  let lurk = [], stalkers = [], spiders = [], ghost = null, tent = [], whispers = [], giant = null, grin = null;
  let caught = [], fogSpr = null, leaves = [], flash = 0, blackout = 0, blackT = 25, giantT = 35, whisperT = 6, grinT = 50, quipCool = 5, fear = 0, flick = 1, lastFlick = 1;
  const EYE = ['#ff2a2a', '#ffd21f', '#3dff5c', '#f2f7ff', '#ff7a00'];
  const hexA = (h) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},A)`;
  const whisperText = ['behind you', 'it is 3 AM', 'did you save?', 'you have 214 unread emails', 'this isn\'t your wallpaper', 'close some tabs', 'we can see your downloads folder', 'don\'t look at the Recycle Bin', 'hello?', 'it moved when you blinked', 'git commit -m "fix"', 'it\'s in the walls', 'turn the light on', 'you are not alone on this desktop'];

  function makeAssets() {
    bgKey = E.w + 'x' + E.h;
    floor = U.cache(E.w, E.h, (g, w, h) => {
      // forest floor: dark earth, moss, fallen leaves, roots, twigs, a few bones
      g.fillStyle = '#2b2a20'; g.fillRect(0, 0, w, h); const r = U.rng(66);
      for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, rad = 80 + r() * 220, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(70,90,45,.35)' : 'rgba(15,12,8,.4)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      g.lineCap = 'round';
      for (let i = 0; i < w * h / 26000; i++) { let x = r() * w, y = r() * h, a = r() * TAU, wd = 10 + r() * 10; g.strokeStyle = 'rgba(48,34,22,.9)'; for (let k = 0; k < 7; k++) { g.lineWidth = wd * (1 - k / 7); g.beginPath(); g.moveTo(x, y); a += (r() - 0.5) * 0.7; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); g.stroke(); } } // roots
      for (let i = 0; i < w * h / 450; i++) { const x = r() * w, y = r() * h; g.fillStyle = ['#4a3218', '#55391c', '#3b4722', '#5e4620', '#33271a', '#6a3a18'][(r() * 6) | 0]; g.globalAlpha = 0.35 + r() * 0.35; U.ellipse(g, x, y, 3 + r() * 4, 1.6 + r() * 2, r() * TAU); g.fill(); } g.globalAlpha = 1; // leaves
      g.strokeStyle = 'rgba(70,52,34,.9)'; for (let i = 0; i < w * h / 30000; i++) { const x = r() * w, y = r() * h, a = r() * TAU, L = 20 + r() * 40; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.lineTo(x + Math.cos(a) * L + Math.cos(a + 0.7) * 10, y + Math.sin(a) * L + Math.sin(a + 0.7) * 10); g.stroke(); } // twigs
      for (let i = 0; i < w * h / 90000; i++) { const x = r() * w, y = r() * h; g.fillStyle = '#d8ccb0'; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.fillRect(-10, -1.6, 20, 3.2); U.circle(g, -10, -1.6, 2.4); g.fill(); U.circle(g, -10, 1.6, 2.4); g.fill(); U.circle(g, 10, -1.6, 2.4); g.fill(); U.circle(g, 10, 1.6, 2.4); g.fill(); g.restore(); } // bones
      for (let i = 0; i < w * h / 70000; i++) { const x = r() * w, y = r() * h; for (let k = 0; k < 3; k++) { g.fillStyle = '#c9b9a0'; U.circle(g, x + k * 7, y + (k % 2) * 4, 4); g.fill(); g.fillStyle = '#7a2a2a'; g.beginPath(); g.arc(x + k * 7, y + (k % 2) * 4 - 1, 5, Math.PI, 0); g.fill(); } } // mushrooms
      for (let i = 0; i < w * h / 200000; i++) { g.fillStyle = 'rgba(20,30,40,.7)'; U.blob(g, r() * w, r() * h, 20 + r() * 30, (r() * 1e5) | 0, 0.3, 16); g.fill(); } // puddles
    });
    vig = U.vignette(E.w, E.h, 0.3, 0.55); redVig = U.vignette(E.w, E.h, 0.35, 0.9, '170,0,0');
    mask = document.createElement('canvas'); mask.width = Math.ceil(E.w / 2); mask.height = Math.ceil(E.h / 2); mg = mask.getContext('2d');
    lightSpr = U.cache(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.95)'); gr.addColorStop(0.8, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  }

  const rndDark = () => ({ x: U.rand(40, E.w - 40), y: U.rand(40, E.h - 40) });
  function spawnLurker() { const p = rndDark(); return { x: p.x, y: p.y, vx: 0, vy: 0, eye: U.pick(EYE), es: U.rand(2.6, 4.6), sp: U.rand(5.5, 9), fade: 0, want: 1, blinkT: U.rand(1, 5), blink: 0, tx: p.x, ty: p.y, picked: 0, ph: Math.random() * 9, hide: 0, big: Math.random() < 0.1 }; }
  function init() {
    makeAssets();
    lurk = Array.from({ length: Math.round(E.w * E.h / 60000) }, spawnLurker);
    stalkers = [mkStalker(), mkStalker()]; spiders = Array.from({ length: 4 }, mkSpider); ghost = mkGhost();
    tent = Array.from({ length: 6 }, (_, i) => { const side = i % 4, f = Math.random(); return { x: side === 0 ? 0 : side === 1 ? E.w : f * E.w, y: side === 2 ? 0 : side === 3 ? E.h : f * E.h, side, reach: 0.4, ph: Math.random() * 9, len: U.rand(260, 380) }; });
  }
  function mkStalker() { const p = rndDark(); return { x: p.x, y: p.y, ph: Math.random() * 9, stepT: 0, frozen: 0, fade: 0 }; }
  function mkSpider() { const side = Math.random() < 0.5; return { x: side ? -20 : E.w + 20, y: U.rand(40, E.h - 40), a: side ? 0 : Math.PI, ph: Math.random() * 9, sp: 0, dash: 0, tx: U.rand(0, E.w), ty: U.rand(0, E.h) }; }
  function mkGhost() { const p = rndDark(); return { x: p.x, y: p.y, ph: 0, fade: 0, active: false, t: U.rand(20, 40) }; }
  init();

  // ------------------------------------------------------------ more horrors
  let prints = null, hands = [], crawler = null, doll = null, scratches = [], snuffT = 30, printT = 30, crawlT = 20, scratchT = 15, iconNoteT = 70, iconNote = null;
  function initMore() {
    hands = Array.from({ length: 4 }, (_, i) => mkHand(i));
    doll = null; crawler = null; prints = null; scratches = [];
  }
  function mkHand(i) { const side = i % 4, f = U.rand(0.15, 0.85); return { side, f, reach: 0, want: 0, t: U.rand(5, 25), ph: Math.random() * 9 }; }
  function handBase(h) { const W = E.w, H = E.h; return h.side === 0 ? { x: -10, y: h.f * H, a: 0 } : h.side === 1 ? { x: W + 10, y: h.f * H, a: Math.PI } : h.side === 2 ? { x: h.f * W, y: -10, a: Math.PI / 2 } : { x: h.f * W, y: H + 10, a: -Math.PI / 2 }; }
  function updMore(dt, L) {
    const m = E.mouse, t = E.time; if (!hands.length) initMore();
    // wet footprints that walk up behind the cursor and stop
    printT -= dt;
    if (!prints && printT < 0 && m.power > 0.3) { printT = U.rand(40, 75); const p = rndDark(); prints = { x: p.x, y: p.y, steps: [], stepT: 0, side: 1, done: 0 }; }
    if (prints) {
      const P = prints; P.stepT -= dt;
      const tx = m.power > 0.3 ? m.x - Math.cos(Math.atan2(m.vy || 1, m.vx || 0)) * 60 : P.x, ty = m.power > 0.3 ? m.y - Math.sin(Math.atan2(m.vy || 1, m.vx || 0)) * 60 : P.y;
      const d = Math.hypot(tx - P.x, ty - P.y);
      if (!P.done && P.stepT < 0) { P.stepT = 0.55; if (d > 50) { const a = Math.atan2(ty - P.y, tx - P.x); P.x += Math.cos(a) * 34; P.y += Math.sin(a) * 34; P.side *= -1; P.steps.push({ x: P.x + Math.cos(a + Math.PI / 2) * 7 * P.side, y: P.y + Math.sin(a + Math.PI / 2) * 7 * P.side, a, t: 0 }); } else if (P.steps.length > 4) { P.done = 1; if (quipCool < 0) { E.say(m.x, m.y - 40, U.pick(['...the footsteps stopped.', 'it was right behind you. now it is not.', 'do not turn around. too late.']), 3); quipCool = 8; } } }
      for (const s of P.steps) s.t += dt; if (P.steps.length > 40) P.steps.shift();
      if (P.done) { P.done += dt; if (P.done > 9) prints = null; }
    }
    // pale hands creeping in from the edges, snapping back when lit
    for (const h of hands) {
      h.t -= dt; if (h.t < 0) { h.want = h.want ? 0 : 1; h.t = h.want ? U.rand(6, 14) : U.rand(10, 30); }
      const b = handBase(h), tip = { x: b.x + Math.cos(b.a) * 260 * h.reach, y: b.y + Math.sin(b.a) * 260 * h.reach }, lit = lightAt(L, tip.x, tip.y);
      if (lit > 0.1) h.want = 0;
      h.reach += (h.want - h.reach) * Math.min(1, dt * (h.want ? 0.25 : 4));
      if (h.reach < 0.02 && !h.want && h.t > 3) { const n = mkHand(h.side); h.f = n.f; }
    }
    // crawler: on all fours, darts between dark places, flees light
    crawlT -= dt;
    if (!crawler && crawlT < 0) { crawlT = U.rand(35, 70); const p = rndDark(); crawler = { x: p.x, y: p.y, a: Math.random() * TAU, sp: 0, ph: 0, life: 0, tx: p.x, ty: p.y, pause: 0 }; }
    if (crawler) {
      const c = crawler; c.life += dt; c.ph += dt * (2 + c.sp * 0.08);
      const lit = lightAt(L, c.x, c.y);
      if (lit > 0.1) { let bx = 0, by = 0; for (const l of L) { const dx = c.x - l.x, dy = c.y - l.y, dd = Math.hypot(dx, dy) || 1; if (dd < l.r) { bx += dx / dd; by += dy / dd; } } c.a = U.turn(c.a, Math.atan2(by, bx), 10 * dt); c.sp = 320; c.pause = 0; }
      else { c.pause -= dt; if (c.pause < 0) { if (c.sp > 0) { c.sp = 0; c.pause = U.rand(0.6, 2.5); } else { const p = rndDark(); c.tx = p.x; c.ty = p.y; c.sp = U.rand(160, 260); c.pause = U.rand(0.5, 1.4); } } c.a = U.turn(c.a, Math.atan2(c.ty - c.y, c.tx - c.x), 6 * dt); }
      c.x += Math.cos(c.a) * c.sp * dt; c.y += Math.sin(c.a) * c.sp * dt;
      if (c.life > 30 || c.x < -100 || c.y < -100 || c.x > E.w + 100 || c.y > E.h + 100) crawler = null;
    }
    // the doll: sits in the dark, head follows you, moves closer every blackout
    if (!doll && t > 12) { const p = rndDark(); doll = { x: p.x, y: p.y, head: 0 }; }
    if (doll) { const want = Math.atan2(m.y - doll.y, m.x - doll.x); doll.head = U.turn(doll.head, want, dt * 1.2); if (blackout > 0 && flick === 0 && !doll.moved) { doll.moved = 1; const tx = m.power > 0.3 ? m.x : E.w / 2, ty = m.power > 0.3 ? m.y : E.h / 2, d = Math.hypot(tx - doll.x, ty - doll.y) || 1; if (d > 150) { doll.x += (tx - doll.x) / d * Math.min(160, d - 150); doll.y += (ty - doll.y) / d * Math.min(160, d - 150); } } if (blackout <= 0) doll.moved = 0; }
    // a campfire gets snuffed out for a moment
    snuffT -= dt;
    if (snuffT < 0 && E.icons.length) { snuffT = U.rand(35, 70); const ic = U.pick(E.icons.filter((i) => i.grow > 0.5)); if (ic) { ic.s.snuff = 5; whispers.push({ x: ic.cx, y: ic.cy - 70, t: 0, text: U.pick(['shhh...', 'let it sleep', 'darker. better.']) }); } }
    for (const ic of E.icons) if (ic.s.snuff > 0) ic.s.snuff -= dt;
    // scratch marks slowly appear on the floor (only seen in light)
    scratchT -= dt; if (scratchT < 0) { scratchT = U.rand(12, 25); const p = rndDark(); scratches.push({ x: p.x, y: p.y, a: Math.random() * TAU, t: 0 }); if (scratches.length > 14) scratches.shift(); }
    for (const s of scratches) s.t += dt;
    // rare note next to an icon
    iconNoteT -= dt; if (iconNoteT < 0 && E.icons.length && E.settings.humor) { iconNoteT = U.rand(80, 160); const ic = U.pick(E.icons); iconNote = { x: ic.cx, y: ic.cy + 80, t: 0, text: U.pick(['you left one open', 'this one knows', 'it was here before you', 'don\'t double-click']) }; }
    if (iconNote) { iconNote.t += dt; if (iconNote.t > 7) iconNote = null; }
  }
  function drawUnder(g) {
    // under the darkness mask: only visible where lit
    g.strokeStyle = 'rgba(30,8,4,.7)'; g.lineCap = 'round';
    for (const s of scratches) { const k = Math.min(1, s.t / 4); g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-40 * k, i * 9 - 13); g.quadraticCurveTo(0, i * 9 - 10, 40 * k, i * 9 - 16); g.stroke(); } g.restore(); }
  }
  function drawOver(g, L, t) {
    const m = E.mouse;
    // footprints: wet, faintly glistening even in the dark
    if (prints) for (const s of prints.steps) { const fade = prints.done ? Math.max(0, 1 - (prints.done - 1) / 8) : 1, a = (0.22 + lightAt(L, s.x, s.y) * 0.5) * Math.min(1, s.t * 3) * fade; g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.fillStyle = `rgba(120,20,20,${a})`; U.ellipse(g, 3, 0, 8, 4.2); g.fill(); U.ellipse(g, -8, 0, 4, 3.4); g.fill(); for (let k = -2; k <= 2; k++) { U.circle(g, 12, k * 2.2, 1.3); g.fill(); } g.restore(); }
    // hands
    for (const h of hands) {
      if (h.reach < 0.03) continue; const b = handBase(h), L2 = 260 * h.reach, wig = Math.sin(t * 2 + h.ph) * 0.08;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a + wig); g.globalAlpha = 0.5 * Math.min(1, h.reach * 3);
      g.fillStyle = '#b9b2a6'; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(L2 * 0.5, -6, L2, -7); g.lineTo(L2, 7); g.quadraticCurveTo(L2 * 0.5, 6, 0, 9); g.fill();
      g.translate(L2, 0); g.fillStyle = '#c9c2b6'; U.ellipse(g, 6, 0, 13, 11); g.fill();
      g.strokeStyle = '#c9c2b6'; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const y = (k - 1.5) * 5.5, curl = Math.sin(t * 3 + k + h.ph) * 4; g.lineWidth = 3.4; g.beginPath(); g.moveTo(14, y); g.lineTo(32, y * 1.3 + curl * 0.3); g.lineTo(46 - Math.abs(k - 1.5) * 3, y * 1.4 + curl); g.stroke(); g.fillStyle = '#3a2a24'; U.circle(g, 46 - Math.abs(k - 1.5) * 3, y * 1.4 + curl, 1.4); g.fill(); }
      g.lineWidth = 3.4; g.beginPath(); g.moveTo(4, 10); g.lineTo(18, 20); g.lineTo(26, 22); g.stroke();
      g.restore();
    }
    // crawler: pale, spidery limbs, face down
    if (crawler) { const c = crawler, a = Math.max(0.25, 0.65 - lightAt(L, c.x, c.y) * 0.5); g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.globalAlpha = a; g.strokeStyle = '#a9a29a'; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [bx, sd, ph] of [[10, -1, 0], [10, 1, Math.PI], [-12, -1, Math.PI], [-12, 1, 0]]) { const s = Math.sin(c.ph + ph) * 7; g.beginPath(); g.moveTo(bx, sd * 4); g.lineTo(bx + 6 + s, sd * 22); g.lineTo(bx + 16 + s * 1.4, sd * 26); g.stroke(); }
      g.fillStyle = '#9c958d'; U.ellipse(g, -2, 0, 20, 7); g.fill(); g.fillStyle = '#b3aca3'; U.circle(g, 22, 0, 7.5); g.fill();
      g.strokeStyle = '#0a0a0a'; g.lineWidth = 1.8; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(20, i * 1.6); g.quadraticCurveTo(10, i * 2.6, 2, i * 3 + Math.sin(t * 9 + i) * 2); g.stroke(); }
      g.restore(); }
    // doll
    if (doll) { const d = doll, a = 0.35 + lightAt(L, d.x, d.y) * 0.65; g.save(); g.translate(d.x, d.y); g.globalAlpha = a;
      g.fillStyle = '#6b1f2a'; g.beginPath(); g.moveTo(-14, 18); g.lineTo(0, -4); g.lineTo(14, 18); g.closePath(); g.fill(); g.fillStyle = '#e8e0d4'; g.fillRect(-11, 16, 5, 9); g.fillRect(6, 16, 5, 9);
      g.save(); g.translate(0, -10); g.rotate(d.head * 0.15); g.fillStyle = '#efe7da'; U.circle(g, 0, 0, 10); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(0, -2, 11, Math.PI, 0); g.fill();
      const lx = Math.cos(d.head) * 2.5, ly = Math.sin(d.head) * 2.5; g.fillStyle = '#111'; U.circle(g, -3.5 + lx, 1 + ly, 2); g.fill(); U.circle(g, 3.5 + lx, 1 + ly, 2); g.fill(); g.strokeStyle = 'rgba(60,20,20,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(3, -4); g.lineTo(6, 2); g.lineTo(4, 7); g.stroke(); g.fillStyle = '#8b1e2a'; g.fillRect(-2, 5, 4, 1.4);
      g.restore(); g.restore(); }
    if (iconNote) { const a = Math.min(1, iconNote.t, (7 - iconNote.t)) * 0.45; g.save(); g.font = 'italic 600 15px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = `rgba(200,40,40,${a})`; g.fillText(iconNote.text, iconNote.x, iconNote.y); g.restore(); }
  }

  // ------------------------------------------------------------ bigger horrors
  // wendigo: an antlered, skull-faced thing that waits right at the edge of a light pool and backs off from the torch
  // rats: a swarm pours across the floor, only seen where it crosses the light (and by its eyes)
  // jaws: the light was a lure - a ring of teeth rises around a light pool and bites
  // burrower: a mound trail chases your torch under the floor, then a ring-mouthed worm bursts out
  let wen = null, wenT = 22, rats = null, ratT = 30, jaws = null, jawT = 45, worm = null, wormT = 34;
  function updHorrors(dt, L) {
    const m = E.mouse, iconL = L.filter((l) => l.ic && l.r > 60);
    // wendigo
    wenT -= dt;
    if (!wen && wenT < 0 && iconL.length) {
      // stand just outside a light pool, whole body on screen, feet below the pool's middle so the skull peers in
      for (let i = 0; i < 30 && !wen; i++) { const l = U.pick(iconL), a = U.rand(-0.15, Math.PI + 0.15), x = l.x + Math.cos(a) * l.r * 1.05, y = l.y + Math.sin(a) * l.r * 0.5 + 150; if (x < 60 || x > E.w - 60 || y < 260 || y > E.h - 10) continue; wen = { l, a, x, y, t: 0, fade: 0, flee: 0, dir: x < l.x ? 1 : -1, ph: Math.random() * 9 }; }
      if (!wen) wenT = 10;
    }
    if (wen) {
      const w = wen; w.t += dt; w.ph += dt;
      const torch = L.find((l) => l.mouse), hit = torch && Math.hypot(torch.x - w.x, torch.y - (w.y - 90)) < torch.r * 0.6;
      if (hit && !w.flee) { w.flee = 1; if (quipCool < 0) { whispers.push({ x: w.x, y: w.y - 190, t: 0, text: U.pick(['it saw you see it', 'don\'t follow it', 'it is hungry']) }); quipCool = 6; } }
      if (w.flee || w.t > 16) { const a = Math.atan2(w.y - w.l.y, w.x - w.l.x); w.x += Math.cos(a) * 55 * dt; w.y += Math.sin(a) * 55 * dt; w.fade -= dt * 0.5; if (w.fade <= 0) { wen = null; wenT = U.rand(45, 90); } }
      else w.fade = Math.min(1, w.fade + dt * 0.35);
    }
    // rat swarm
    ratT -= dt;
    if (!rats && ratT < 0) { const side = (Math.random() * 4) | 0, W = E.w, H = E.h, s = [[-40, U.rand(0.2, 0.8) * H], [W + 40, U.rand(0.2, 0.8) * H], [U.rand(0.2, 0.8) * W, -40], [U.rand(0.2, 0.8) * W, H + 40]][side], e = [[W + 60, U.rand(0.2, 0.8) * H], [-60, U.rand(0.2, 0.8) * H], [U.rand(0.2, 0.8) * W, H + 60], [U.rand(0.2, 0.8) * W, -60]][side]; rats = { s, e, t: 0, dur: Math.hypot(e[0] - s[0], e[1] - s[1]) / 150, list: Array.from({ length: 34 }, () => ({ lag: Math.random() * 3.2, off: (Math.random() - 0.5) * 90, ph: Math.random() * 9, sp: U.rand(0.9, 1.15) })) }; }
    if (rats) { rats.t += dt; if (rats.t > rats.dur * 1.2 + 3.5) { rats = null; ratT = U.rand(40, 80); } }
    // jaws around a light pool
    jawT -= dt;
    if (!jaws && jawT < 0 && iconL.length) { const l = U.pick(iconL); jaws = { l, t: 0, n: 30 + ((Math.random() * 8) | 0) }; whispers.push({ x: l.x, y: l.y - l.r - 20, t: 0, text: U.pick(['it was never a campfire', 'the light is bait', 'stay in the light. please.']) }); }
    if (jaws) { jaws.t += dt; if (jaws.t > 4.6) { jaws = null; jawT = U.rand(60, 110); } }
    // burrower
    wormT -= dt;
    if (!worm && wormT < 0) { const p = rndDark(); worm = { x: p.x, y: p.y, a: Math.random() * TAU, trail: [], t: 0, state: 'dig', bt: 0 }; }
    if (worm) {
      const w = worm; w.t += dt;
      if (w.state === 'dig') {
        const tx = m.power > 0.3 ? m.x : (iconL[0] ? iconL[0].x : E.w / 2), ty = m.power > 0.3 ? m.y : (iconL[0] ? iconL[0].y : E.h / 2), d = Math.hypot(tx - w.x, ty - w.y);
        w.a = U.turn(w.a, Math.atan2(ty - w.y, tx - w.x) + Math.sin(w.t * 2.2) * 0.6, 2.2 * dt); w.x += Math.cos(w.a) * 85 * dt; w.y += Math.sin(w.a) * 85 * dt;
        if (!w.trail.length || Math.hypot(w.x - w.trail[w.trail.length - 1].x, w.y - w.trail[w.trail.length - 1].y) > 9) w.trail.push({ x: w.x, y: w.y, t: 0, s: U.rand(0.8, 1.2) });
        if (d < 60 || w.t > 14) { w.state = 'burst'; w.bt = 0; if (quipCool < 0) { E.say(w.x, w.y - 70, U.pick(['something is under the floor. it is hungry.', 'that was not the house settling', 'the floor is breathing']), 2); quipCool = 5; } }
      } else { w.bt += dt; if (w.bt > 3.4) { worm = null; wormT = U.rand(50, 95); } }
      if (worm) for (const p of w.trail) p.t += dt; if (worm && w.trail.length > 90) w.trail.shift();
    }
  }
  function drawHorrorsUnder(g) {
    // only visible where light falls: rat bodies, burrow mounds
    if (rats) { const R = rats, dx = R.e[0] - R.s[0], dy = R.e[1] - R.s[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, a = Math.atan2(dy, dx);
      for (const r of R.list) { const u = (R.t - r.lag) / R.dur * r.sp; if (u < 0 || u > 1.05) continue; const x = R.s[0] + dx * u - uy * (r.off + Math.sin(R.t * 3 + r.ph) * 14), y = R.s[1] + dy * u + ux * (r.off + Math.sin(R.t * 3 + r.ph) * 14), wob = Math.sin(R.t * 30 + r.ph) * 0.15;
        g.save(); g.translate(x, y); g.rotate(a + wob); g.strokeStyle = '#6a5a52'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-16, Math.sin(R.t * 14 + r.ph) * 5, -22, 2); g.stroke(); g.fillStyle = '#3a302c'; U.ellipse(g, 0, 0, 9, 4.6); g.fill(); g.fillStyle = '#4a3e38'; U.ellipse(g, 8, 0, 4.4, 3); g.fill(); g.fillStyle = '#7a5a5a'; U.circle(g, 6, -3.2, 1.4); g.fill(); U.circle(g, 6, 3.2, 1.4); g.fill(); g.restore(); } }
    if (worm) for (const p of worm.trail) { const k = Math.max(0, 1 - p.t / 7); if (k <= 0) continue; g.fillStyle = `rgba(20,14,8,${0.55 * k})`; U.ellipse(g, p.x + 2, p.y + 3, 13 * p.s, 9 * p.s); g.fill(); g.fillStyle = `rgba(96,72,46,${0.9 * k})`; U.ellipse(g, p.x, p.y, 12 * p.s, 8 * p.s); g.fill(); g.fillStyle = `rgba(140,110,76,${0.6 * k})`; U.ellipse(g, p.x - 3, p.y - 3, 5 * p.s, 3 * p.s); g.fill(); }
  }
  function drawHorrorsOver(g, L, t) {
    // rat eyes glint in the dark
    if (rats) { const R = rats, dx = R.e[0] - R.s[0], dy = R.e[1] - R.s[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,60,40,.7)';
      for (const r of R.list) { const u = (R.t - r.lag) / R.dur * r.sp; if (u < 0 || u > 1.05) continue; const x = R.s[0] + dx * u - uy * (r.off + Math.sin(R.t * 3 + r.ph) * 14) + ux * 10, y = R.s[1] + dy * u + ux * (r.off + Math.sin(R.t * 3 + r.ph) * 14) + uy * 10; if (Math.sin(t * 7 + r.ph) > -0.3) { g.fillRect(x - uy * 2.5 - 0.8, y + ux * 2.5 - 0.8, 1.6, 1.6); g.fillRect(x + uy * 2.5 - 0.8, y - ux * 2.5 - 0.8, 1.6, 1.6); } } g.restore(); }
    // burrower bursting out: ring mouth of teeth, dirt flying
    if (worm && worm.state === 'burst') { const w = worm, b = w.bt, k = b < 0.35 ? U.outBack(b / 0.35) : b < 2.6 ? 1 : Math.max(0, 1 - (b - 2.6) / 0.8), R = 46 * k, a = 0.35 + lightAt(L, w.x, w.y) * 0.65;
      if (R > 1) { g.save(); g.globalAlpha = a; g.translate(w.x, w.y);
        for (let i = 0; i < 14; i++) { const ang = i / 14 * TAU + i, d = R * (1.1 + ((b * 3 + i * 0.37) % 1) * 1.4); g.fillStyle = '#4a3a26'; U.circle(g, Math.cos(ang) * d, Math.sin(ang) * d - b * 10, 3 + (i % 3)); g.fill(); }
        g.fillStyle = '#2a1f16'; U.circle(g, 0, 0, R * 1.25); g.fill(); g.fillStyle = '#c9b8a2'; U.circle(g, 0, 0, R); g.fill(); g.strokeStyle = 'rgba(120,96,80,.6)'; g.lineWidth = 2; for (let rr = R * 0.9; rr > R * 0.6; rr -= 6) { U.circle(g, 0, 0, rr); g.stroke(); }
        g.fillStyle = '#3a0a10'; U.circle(g, 0, 0, R * 0.62); g.fill(); g.fillStyle = '#080204'; U.circle(g, 0, 0, R * 0.42); g.fill();
        const n = 22, chew = Math.sin(t * 14) * 0.08; g.fillStyle = '#f2ead6'; for (let i = 0; i < n; i++) { const ang = i / n * TAU + chew, r0 = R * 0.62, r1 = R * (0.3 + (i % 2) * 0.06); g.beginPath(); g.moveTo(Math.cos(ang - 0.11) * r0, Math.sin(ang - 0.11) * r0); g.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1); g.lineTo(Math.cos(ang + 0.11) * r0, Math.sin(ang + 0.11) * r0); g.fill(); }
        g.restore(); } }
    // jaws closing around a light pool
    if (jaws) { const J = jaws, l = J.l, jt = J.t, rise = U.smooth(U.clamp(jt / 1.2, 0, 1)), bite = jt > 2.2 && jt < 2.6 ? Math.sin((jt - 2.2) / 0.4 * Math.PI) : 0, sink = U.clamp((jt - 3.4) / 1.2, 0, 1), k = rise * (1 - sink); if (k > 0.01) {
      const R = l.r * (0.98 - bite * 0.22), L2 = 26 + 10 * k; g.save(); g.globalAlpha = k;
      g.strokeStyle = '#2a0508'; g.lineWidth = 22; U.circle(g, l.x, l.y, R + 12); g.stroke(); g.strokeStyle = '#5a1018'; g.lineWidth = 8; U.circle(g, l.x, l.y, R + 4); g.stroke();
      for (let i = 0; i < J.n; i++) { const ang = i / J.n * TAU + (i % 2) * 0.05, h = L2 * (0.65 + ((i * 7) % 5) / 10) * k, w = (TAU * R / J.n) * 0.46, cx = l.x + Math.cos(ang) * R, cy = l.y + Math.sin(ang) * R, nx = -Math.cos(ang), ny = -Math.sin(ang);
        g.fillStyle = '#efe6cf'; g.beginPath(); g.moveTo(cx - ny * w, cy + nx * w); g.quadraticCurveTo(cx + nx * h * 0.6 - ny * w * 0.4, cy + ny * h * 0.6 + nx * w * 0.4, cx + nx * h, cy + ny * h); g.quadraticCurveTo(cx + nx * h * 0.6 + ny * w * 0.4, cy + ny * h * 0.6 - nx * w * 0.4, cx + ny * w, cy - nx * w); g.fill(); g.fillStyle = 'rgba(120,90,60,.35)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + nx * h, cy + ny * h); g.lineTo(cx + ny * w, cy - nx * w); g.fill(); }
      g.restore(); } }
    // wendigo at the edge of the light
    if (wen) { const w = wen, lit = lightAt(L, w.x, w.y - 90), a = w.fade, sw = Math.sin(w.ph * 0.9) * 2, breathe = Math.sin(w.ph * 1.6) * 1.5; g.save(); g.translate(w.x, w.y); g.scale(w.dir, 1);
      // body: a black silhouette (shows only against lit ground), pale ribs and bone
      g.globalAlpha = a * 0.92; g.fillStyle = '#060508'; g.strokeStyle = '#060508'; g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = 6; g.beginPath(); g.moveTo(-6, -70); g.lineTo(-9, -36); g.lineTo(-7, 0); g.moveTo(6, -70); g.lineTo(10, -36); g.lineTo(8, 0); g.stroke();
      g.beginPath(); g.moveTo(-14, -150); g.quadraticCurveTo(-18, -110, -9, -68); g.lineTo(9, -68); g.quadraticCurveTo(18, -110, 14, -150); g.quadraticCurveTo(0, -160 + breathe, -14, -150); g.fill();
      g.lineWidth = 4; g.beginPath(); g.moveTo(-13, -146); g.quadraticCurveTo(-30 + sw, -100, -26 + sw, -42); g.moveTo(13, -146); g.quadraticCurveTo(30 - sw, -100, 28 - sw, -40); g.stroke();
      g.lineWidth = 1.6; for (const [bx, sd] of [[-26 + sw, -1], [28 - sw, 1]]) for (let f = 0; f < 4; f++) { g.beginPath(); g.moveTo(bx, -42); g.lineTo(bx + (f - 1.5) * 3 * sd, -24); g.stroke(); }
      g.globalAlpha = a * (0.14 + lit * 0.86);
      g.strokeStyle = '#cfc3ad'; g.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const y = -138 + i * 11 + breathe * 0.3; g.beginPath(); g.moveTo(-1, y); g.quadraticCurveTo(-11, y + 2, -13, y + 7); g.moveTo(1, y); g.quadraticCurveTo(11, y + 2, 13, y + 7); g.stroke(); }
      g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -146); g.lineTo(0, -72); g.stroke();
      // deer skull + antlers
      g.translate(0, -160); g.rotate(0.12 + Math.sin(w.ph * 0.5) * 0.06);
      g.strokeStyle = '#d9cfbb'; g.lineWidth = 3.2; const antler = (sd) => { g.beginPath(); g.moveTo(sd * 6, -10); g.quadraticCurveTo(sd * 20, -30, sd * 18, -58); g.moveTo(sd * 15, -26); g.lineTo(sd * 30, -38); g.lineTo(sd * 36, -54); g.moveTo(sd * 19, -42); g.lineTo(sd * 8, -56); g.moveTo(sd * 30, -38); g.lineTo(sd * 44, -40); g.moveTo(sd * 18, -58); g.lineTo(sd * 26, -70); g.moveTo(sd * 18, -58); g.lineTo(sd * 10, -72); g.stroke(); };
      antler(-1); antler(1);
      g.fillStyle = '#e6dcc6'; g.beginPath(); g.moveTo(-10, -12); g.quadraticCurveTo(-12, 2, -6, 12); g.lineTo(-3, 26); g.lineTo(3, 26); g.lineTo(6, 12); g.quadraticCurveTo(12, 2, 10, -12); g.quadraticCurveTo(0, -18, -10, -12); g.fill();
      g.fillStyle = '#0a0806'; U.ellipse(g, -5, -2, 3.4, 4.2, 0.3); g.fill(); U.ellipse(g, 5, -2, 3.4, 4.2, -0.3); g.fill(); g.fillRect(-1.5, 16, 3, 5);
      g.strokeStyle = 'rgba(60,40,30,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-2, -12); g.lineTo(1, -4); g.lineTo(-1, 4); g.stroke();
      g.restore();
      // pinprick eyes are visible even in the dark
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const ex = w.x + w.dir * 0.5, ey = w.y - 162; U.glow(g, ex, ey, 14, 'rgba(255,250,230,A)', 0.5); g.fillStyle = '#fffbe6'; U.circle(g, ex - 5 * w.dir, ey, 1.1); g.fill(); U.circle(g, ex + 5 * w.dir, ey, 1.1); g.fill(); g.restore(); }
  }

  // ---------------------------------------------------------------- the forest itself: trunks that cast shadows away from every light,
  // a canopy overhead, an abandoned campsite by the biggest icon group, and a thunderstorm now and then
  let trees = [], treeKey = '', canopy = null, canopyKey = '', camp = null, storm = null, stormT = U.rand(70, 120), smoke = [];
  function placeTrees() {
    const live = E.icons.filter((i) => i.grow > 0.3), key = E.w + 'x' + E.h + '|' + live.map((i) => Math.round(i.cx / 40) + ',' + Math.round(i.cy / 40)).join(';');
    if (key === treeKey) return; treeKey = key;
    const old = camp; camp = null;
    const groups = U.clusters(live, 150).sort((a, b) => b.n - a.n);
    if (groups.length && groups[0].n >= 2) {
      const c = groups[0];
      for (const [x, y] of [[c.x1 + 130, c.cy + 20], [c.x0 - 130, c.cy + 20], [c.cx, c.y1 + 160], [c.cx, c.y0 - 120]]) if (x > 90 && x < E.w - 90 && y > 90 && y < E.h - 130 && !U.onIcon(live, x, y, 75)) { camp = old && Math.hypot(old.x - x, old.y - y) < 5 ? old : { x, y, fire: 1, lowT: U.rand(40, 80), low: 0, said: false }; break; }
    }
    const r = U.rng(77), n = Math.round(E.w * E.h / 60000); trees = [];
    for (let i = 0; i < n * 10 && trees.length < n; i++) {
      const x = r() * E.w, y = r() * E.h, rad = 13 + r() * 15;
      if (U.onIcon(live, x, y, 30) || trees.some((q) => Math.hypot(q.x - x, q.y - y) < 140) || (camp && Math.hypot(camp.x - x, camp.y - y) < 170)) continue;
      trees.push({ x, y, r: rad, roots: Array.from({ length: 5 + ((r() * 3) | 0) }, () => [r() * TAU, rad * (1.3 + r() * 1.5)]) });
    }
  }
  function drawTreeShadows(g, L) {
    for (const tr of trees) for (const l of L) {
      if (l.flash) continue;
      const dx = tr.x - l.x, dy = tr.y - l.y, d = Math.hypot(dx, dy); if (d > l.r + tr.r || d < tr.r + 2) continue;
      const ux = dx / d, uy = dy / d, px = -uy, py = ux, len = l.r * 1.2, spread = tr.r * (1 + len / d) * 0.8;
      const gr = g.createLinearGradient(tr.x, tr.y, tr.x + ux * len, tr.y + uy * len); gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(tr.x + px * tr.r, tr.y + py * tr.r); g.lineTo(tr.x + ux * len + px * spread, tr.y + uy * len + py * spread); g.lineTo(tr.x + ux * len - px * spread, tr.y + uy * len - py * spread); g.lineTo(tr.x - px * tr.r, tr.y - py * tr.r); g.closePath(); g.fill();
    }
  }
  function drawTrees(g) {
    g.lineCap = 'round';
    for (const tr of trees) {
      for (const [a, len] of tr.roots) {
        const ex = tr.x + Math.cos(a) * len, ey = tr.y + Math.sin(a) * len, cx = tr.x + Math.cos(a + 0.35) * len * 0.55, cy = tr.y + Math.sin(a + 0.35) * len * 0.55;
        g.strokeStyle = '#3a2a1c'; g.lineWidth = tr.r * 0.55; g.beginPath(); g.moveTo(tr.x, tr.y); g.quadraticCurveTo(cx, cy, (cx + ex) / 2, (cy + ey) / 2); g.stroke();
        g.lineWidth = tr.r * 0.25; g.beginPath(); g.moveTo((cx + ex) / 2, (cy + ey) / 2); g.lineTo(ex, ey); g.stroke();
      }
      g.fillStyle = '#4a3826'; U.circle(g, tr.x, tr.y, tr.r); g.fill();
      g.strokeStyle = 'rgba(140,110,78,.6)'; g.lineWidth = 1.2; for (let k = 1; k <= 3; k++) { U.circle(g, tr.x + k * 0.6, tr.y - k * 0.4, tr.r * k / 4); g.stroke(); }
      g.fillStyle = 'rgba(60,80,40,.5)'; U.ellipse(g, tr.x - tr.r * 0.4, tr.y - tr.r * 0.5, tr.r * 0.35, tr.r * 0.2, 0.6); g.fill(); // moss
    }
  }
  // branches overhead: black leaf masses creeping in from the edges, swaying (silhouetted against every light)
  function drawCanopy(g, t) {
    const key = E.w + 'x' + E.h;
    if (canopyKey !== key) {
      canopyKey = key;
      canopy = U.cache(E.w + 80, E.h + 80, (c, w, h) => {
        const r = U.rng(31); c.fillStyle = '#020302'; c.strokeStyle = '#020302'; c.lineCap = 'round';
        const edge = (x, y, ix, iy) => { // a branch reaching inward with leaf clumps
          const len = 70 + r() * 110, a = Math.atan2(iy, ix) + (r() - 0.5) * 0.9; let px = x, py = y;
          for (let s = 1; s <= 5; s++) { const nx = x + Math.cos(a + Math.sin(s) * 0.3) * len * s / 5, ny = y + Math.sin(a + Math.sin(s) * 0.3) * len * s / 5; c.lineWidth = 8 - s * 1.3; c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke(); px = nx; py = ny; if (s > 1) for (let k = 0; k < 3; k++) { const lx = nx + (r() - 0.5) * 30, ly = ny + (r() - 0.5) * 30; c.save(); c.translate(lx, ly); c.rotate(r() * TAU); c.beginPath(); c.ellipse(0, 0, 9 + r() * 7, 4 + r() * 3, 0, 0, TAU); c.fill(); c.restore(); } }
        };
        for (let x = 0; x < w; x += 220 + r() * 260) edge(x, -10, 0, 1);
        for (let y = 0; y < h; y += 300 + r() * 300) { edge(-10, y, 1, 0); edge(w + 10, y + 120, -1, 0); }
        for (const [x, y] of [[0, 0], [w, 0]]) for (let k = 0; k < 4; k++) { U.blob(c, x + (r() - 0.5) * 160, y + (r() - 0.5) * 120, 50 + r() * 40, (r() * 1e6) | 0, 0.3, 18); c.fill(); }
      }, true);
    }
    g.save(); g.globalAlpha = 0.88; g.drawImage(canopy, -40 + Math.sin(t * 0.35) * 8, -40 + Math.cos(t * 0.27) * 6, E.w + 80, E.h + 80); g.restore();
  }
  function updForest(dt, L, t, m) {
    if (camp) {
      const c = camp; c.lowT -= dt;
      if (c.lowT < 0 && c.low <= 0) { c.low = U.rand(9, 14); c.lowT = U.rand(60, 110); c.said = false; }
      if (c.low > 0) { c.low -= dt; if (c.low <= 0 && quipCool < 0) { E.say(c.x, c.y - 30, U.pick(['who relit the fire?', 'the fire is back. the camper is not.', 'warm. inviting. definitely a trap.']), 2.6); quipCool = 8; } }
      c.fire += ((c.low > 0 ? 0.18 : 1) - c.fire) * Math.min(1, dt * (c.low > 0 ? 0.8 : 2.5));
      // somebody sits down at the dying fire. Get close with the flashlight and they are gone.
      if (c.low > 0 && !c.said && m.power > 0.3 && Math.hypot(m.x - c.x, m.y - c.y) < 200) { c.said = true; c.low = Math.min(c.low, 0.6); whispers.push({ x: c.x, y: c.y - 70, t: 0, text: U.pick(['you found my camp', 'sit with me', 'it was warm here once']) }); }
      if (Math.random() < dt * 6 * c.fire) smoke.push({ x: c.x + U.rand(-4, 4), y: c.y - 4, vx: U.rand(4, 14), vy: U.rand(-22, -12), t: 0, r: U.rand(4, 8) });
    }
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 9; if (s.t > 4) smoke.splice(i, 1); }
    // thunderstorm: rain, and every lightning strike shows the figures standing between the trees - a little closer each time
    stormT -= dt;
    if (!storm && stormT < 0) storm = { t: 0, dur: U.rand(40, 55), next: U.rand(3, 6), step: 0, flick: 0 };
    if (storm) {
      const s = storm; s.t += dt; s.next -= dt;
      if (s.flick > 0) { s.flick -= dt; if (s.flick <= 0) flash = Math.max(flash, 0.75); }
      if (s.next < 0 && s.t < s.dur - 4) {
        s.next = U.rand(6, 11); s.step++; flash = 1; s.flick = 0.16;
        const cx = m.power > 0.3 ? m.x : E.w / 2, cy = m.power > 0.3 ? m.y : E.h / 2, R = Math.max(150, 640 - s.step * 110);
        caught = [];
        for (let k = 0; k < 40 && caught.length < 4; k++) {
          const a = Math.random() * TAU, x = cx + Math.cos(a) * R * U.rand(0.85, 1.15), y = cy + Math.sin(a) * R * U.rand(0.85, 1.15) + 120;
          if (x < 30 || x > E.w - 30 || y < 160 || y > E.h + 40 || caught.some((q) => Math.hypot(q.x - x, q.y - y) < 120)) continue;
          caught.push({ x, y, s: U.rand(0.9, 1.35), arm: Math.random() });
        }
        if (s.step >= 3 && quipCool < 0) { whispers.push({ x: cx, y: cy - 150, t: 0, text: U.pick(['closer', 'we see you', 'one more flash...']) }); quipCool = 6; }
      }
      if (s.t > s.dur) { storm = null; stormT = U.rand(150, 260); }
    }
  }
  function stormRain() { return storm ? U.clamp(Math.min(storm.t / 6, (storm.dur - storm.t) / 6), 0, 1) : 0; }
  function drawRain(g, t) {
    const k = stormRain(); if (k <= 0.01) return;
    g.save(); g.fillStyle = `rgba(0,0,10,${0.25 * k})`; g.fillRect(0, 0, E.w, E.h); // the storm swallows what little light there is
    g.strokeStyle = `rgba(170,185,210,${0.32 * k})`; g.lineWidth = 1.1; g.beginPath();
    const n = Math.round(E.w * E.h / 9000 * k), seed = Math.floor(t * 30); const r = U.rng(seed);
    for (let i = 0; i < n; i++) { const x = r() * (E.w + 100) - 50, y = r() * E.h, l = 10 + r() * 14; g.moveTo(x, y); g.lineTo(x - l * 0.35, y + l); }
    g.stroke();
    g.strokeStyle = `rgba(170,185,210,${0.25 * k})`; for (let i = 0; i < n / 6; i++) { const x = r() * E.w, y = r() * E.h, rr = 1 + r() * 4; g.beginPath(); g.ellipse(x, y, rr * 1.6, rr * 0.7, 0, 0, TAU); g.stroke(); }
    g.restore();
  }
  function drawCamp(g, t) {
    const c = camp; if (!c) return;
    g.save(); g.translate(c.x, c.y);
    // tent (top-down A-frame), flap open toward the fire
    g.save(); g.translate(-70, -46); g.rotate(-0.25); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-30, -20, 66, 46);
    g.fillStyle = '#4a5a3a'; g.beginPath(); g.moveTo(-34, -24); g.lineTo(30, -24); g.lineTo(34, 0); g.lineTo(30, 24); g.lineTo(-34, 24); g.lineTo(-30, 0); g.closePath(); g.fill();
    g.fillStyle = '#3a4a2c'; g.beginPath(); g.moveTo(-30, 0); g.lineTo(34, 0); g.lineTo(30, 24); g.lineTo(-34, 24); g.closePath(); g.fill();
    g.strokeStyle = '#26301c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-32, 0); g.lineTo(34, 0); g.stroke();
    g.fillStyle = '#1a1a14'; g.beginPath(); g.moveTo(34, 0); g.lineTo(46, -10); g.lineTo(46, 12); g.closePath(); g.fill(); g.restore();
    // log seat + backpack
    g.fillStyle = '#4a3420'; g.beginPath(); g.roundRect(-34, 30, 58, 13, 6); g.fill(); g.strokeStyle = '#2e2014'; g.lineWidth = 1.2; U.ellipse(g, -34, 36.5, 3, 6); g.stroke();
    g.fillStyle = '#7a2a22'; g.beginPath(); g.roundRect(38, 18, 16, 20, 4); g.fill();
    // stone ring + embers + flames
    g.fillStyle = '#5a5650'; for (let k = 0; k < 9; k++) { U.circle(g, Math.cos(k * 0.7) * 16, Math.sin(k * 0.7) * 16, 4.5); g.fill(); }
    g.fillStyle = '#2a1a10'; U.circle(g, 0, 0, 12); g.fill();
    g.strokeStyle = '#3a2414'; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, -6); g.lineTo(10, 6); g.moveTo(-10, 6); g.lineTo(10, -6); g.stroke();
    const fl = c.fire, j = Math.sin(t * 17) * 1.4 + Math.sin(t * 29) * 0.8;
    g.fillStyle = `rgba(255,90,20,${0.5 + fl * 0.5})`; U.circle(g, 0, 0, 4 + fl * 6 + j); g.fill();
    if (fl > 0.3) { g.fillStyle = '#ffb02e'; U.circle(g, j * 0.4, -1, 3 + fl * 4); g.fill(); g.fillStyle = '#fff2a8'; U.circle(g, 0, -1.5, 1.5 + fl * 2); g.fill(); }
    g.restore();
  }
  function drawCampOver(g, t, L) {
    if (!camp) return; const c = camp;
    for (const s of smoke) { g.fillStyle = `rgba(120,115,110,${0.18 * (1 - s.t / 4)})`; U.circle(g, s.x, s.y, s.r); g.fill(); }
    // the guest at the dying fire: only a shape on the log and two eyes
    if (c.low > 0 && c.fire < 0.5) {
      const a = Math.min(1, (0.5 - c.fire) * 3) * Math.max(0, 1 - lightAt(L.filter((l) => l.mouse), c.x, c.y + 34) * 2);
      if (a > 0.02) { g.save(); g.globalAlpha = a * 0.9; g.fillStyle = '#030304'; U.ellipse(g, c.x - 4, c.y + 30, 15, 11); g.fill(); U.circle(g, c.x - 4, c.y + 16, 9); g.fill(); g.restore(); stalkerEyes(g, { x: c.x - 4, y: c.y + 126 }, a); }
    }
  }

  function lights() {
    const L = [], mul = blackout > 0 ? flick : 1;
    for (const ic of E.icons) if (ic.grow > 0.02) L.push({ x: ic.cx, y: ic.cy, r: (ic.s.snuff > 0 ? 0.12 : 1) * (135 + 12 * Math.sin(E.time * 7 + ic.seed) + 8 * Math.sin(E.time * 13.3 + ic.seed * 2)) * U.outCubic(ic.grow) * (mul ? 1 : 0.15), ic });
    const m = E.mouse; if (m.power > 0.03) L.push({ x: m.x, y: m.y, r: (220 + (m.down ? 40 : 0)) * m.power * (mul ? 1 : 0.1), mouse: true });
    if (camp) L.push({ x: camp.x, y: camp.y, r: (150 + 10 * Math.sin(E.time * 9) + 6 * Math.sin(E.time * 23)) * camp.fire * (mul ? 1 : 0.3), fire: true });
    if (flash > 0) L.push({ x: E.w / 2, y: E.h / 2, r: Math.max(E.w, E.h) * 0.9 * flash, flash: true });
    return L;
  }
  function lightAt(L, x, y) { let s = 0; for (const l of L) { const d = Math.hypot(x - l.x, y - l.y); if (d < l.r) { const f = 1 - d / l.r; s += f * f * 1.6; } } return Math.min(1, s); }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    const t = E.time, m = E.mouse; quipCool -= dt; flash = Math.max(0, flash - dt * 3);
    // blackout event: lights stutter, the stalkers creep closer each time they go out
    blackT -= dt; if (blackT < 0 && blackout <= 0) { blackout = 1.8; blackT = U.rand(28, 55); }
    if (blackout > 0) { blackout -= dt; flick = Math.sin(t * 38) + Math.sin(t * 61) > -0.2 ? 1 : 0; if (flick === 0 && lastFlick === 1) for (const s of stalkers) { const tx = m.power > 0.3 ? m.x : E.w / 2, ty = m.power > 0.3 ? m.y : E.h / 2, d = Math.hypot(tx - s.x, ty - s.y) || 1; if (d > 110) { s.x += (tx - s.x) / d * 45; s.y += (ty - s.y) / d * 45; } } lastFlick = flick; } else { flick = 1; lastFlick = 1; }
    const L = lights();
    // lurkers: smooth gliding eyes that vanish when lit
    for (const c of lurk) {
      const light = lightAt(L, c.x, c.y);
      if (light > 0.1) { c.fade = Math.max(0, c.fade - dt * 4); if (c.fade <= 0 && !c.hide) { c.hide = U.rand(1.5, 5); } }
      if (c.hide > 0) { c.hide -= dt; if (c.hide <= 0) { const p = rndDark(); c.x = p.x; c.y = p.y; c.tx = p.x; c.ty = p.y; c.fade = 0; } continue; }
      c.fade = Math.min(1, c.fade + dt * 0.7);
      if (Math.hypot(c.tx - c.x, c.ty - c.y) < 18 || c.picked < t - 9) { c.picked = t; const ls = L.filter((l) => !l.flash); if (ls.length && Math.random() < 0.75) { const l = U.pick(ls), a = Math.random() * TAU, rr = l.r * U.rand(1.1, 1.5); c.tx = l.x + Math.cos(a) * rr; c.ty = l.y + Math.sin(a) * rr; } else { c.tx = Math.random() * E.w; c.ty = Math.random() * E.h; } }
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy) || 1; c.vx += (dx / d) * 14 * dt; c.vy += (dy / d) * 14 * dt; c.vx *= 1 - dt * 1.4; c.vy *= 1 - dt * 1.4;
      const sp = Math.hypot(c.vx, c.vy); if (sp > c.sp * 4) { c.vx *= c.sp * 4 / sp; c.vy *= c.sp * 4 / sp; }
      c.x += c.vx * dt; c.y += c.vy * dt + Math.sin(t * 0.9 + c.ph) * 4 * dt; c.blinkT -= dt; if (c.blinkT < 0) { c.blink = 0.28; c.blinkT = U.rand(2, 8); } c.blink = Math.max(0, c.blink - dt);
    }
    // stalkers: move ONLY while unlit (and in stuttering steps)
    for (const s of stalkers) {
      const lit = lightAt(L, s.x, s.y); s.fade = Math.min(1, s.fade + dt * 0.4);
      if (lit > 0.08) { s.frozen = 0.35; } else s.frozen = Math.max(0, s.frozen - dt);
      if (s.frozen <= 0) { s.stepT += dt; const cycle = s.stepT % 1.1; if (cycle < 0.35) { const tx = m.power > 0.3 ? m.x : (E.icons[0] ? E.icons[0].cx : E.w / 2), ty = m.power > 0.3 ? m.y : (E.icons[0] ? E.icons[0].cy : E.h / 2), d = Math.hypot(tx - s.x, ty - s.y) || 1; if (d > 70) { s.x += (tx - s.x) / d * 38 * dt; s.y += (ty - s.y) / d * 38 * dt; } } }
    }
    fear = 0; for (const s of stalkers) if (m.power > 0.3) fear = Math.max(fear, 1 - Math.hypot(m.x - s.x, m.y - s.y) / 260);
    // spiders: skitter in dashes, bolt from light
    for (const sp of spiders) {
      const light = lightAt(L, sp.x, sp.y); sp.ph += dt * (4 + sp.sp * 0.12);
      if (light > 0.1) { let bx = 0, by = 0; for (const l of L) { const dx = sp.x - l.x, dy = sp.y - l.y, d = Math.hypot(dx, dy) || 1; if (d < l.r) { bx += dx / d; by += dy / d; } } sp.a = U.turn(sp.a, Math.atan2(by, bx), 12 * dt); sp.sp = 230; }
      else { sp.dash -= dt; if (sp.dash < 0) { sp.dash = U.rand(0.5, 2.2); sp.sp = Math.random() < 0.6 ? U.rand(90, 170) : 0; if (Math.random() < 0.5) { sp.tx = Math.random() * E.w; sp.ty = Math.random() * E.h; } sp.a = Math.atan2(sp.ty - sp.y, sp.tx - sp.x) + U.rand(-0.5, 0.5); } sp.sp *= 1 - dt * 0.4; }
      sp.x += Math.cos(sp.a) * sp.sp * dt; sp.y += Math.sin(sp.a) * sp.sp * dt;
      if (sp.x < -60 || sp.x > E.w + 60 || sp.y < -60 || sp.y > E.h + 60) { Object.assign(sp, mkSpider()); }
    }
    // ghost girl: drifts toward the cursor, fades out in light
    const gh = ghost; gh.ph += dt; gh.t -= dt;
    if (!gh.active && gh.t < 0) { gh.active = true; const p = rndDark(); gh.x = p.x; gh.y = p.y; gh.fade = 0; gh.life = 0; }
    if (gh.active) { gh.life += dt; const light = lightAt(L, gh.x, gh.y); gh.fade += ((light > 0.08 ? 0 : 1) - gh.fade) * Math.min(1, dt * 3); const tx = m.power > 0.3 ? m.x : E.w / 2, ty = m.power > 0.3 ? m.y : E.h / 2, d = Math.hypot(tx - gh.x, ty - gh.y) || 1; if (d > 140) { gh.x += (tx - gh.x) / d * 20 * dt; gh.y += (ty - gh.y) / d * 20 * dt; } else if (quipCool < 0 && Math.random() < dt) { E.say(gh.x, gh.y - 40, U.pick(['...will you play with me?', 'why did you close the tab?', 'I live in your recycle bin now']), 3); quipCool = 8; } if (gh.life > 28) { gh.active = false; gh.t = U.rand(25, 55); } }
    // tentacles reach in; retract from light
    for (const te of tent) { const tip = tentTip(te); const lit = lightAt(L, tip.x, tip.y); te.reach += ((lit > 0.12 ? 0.3 : 1) - te.reach) * Math.min(1, dt * (lit > 0.12 ? 2.2 : 0.25)); }
    // whispers / watcher / grin
    whisperT -= dt; if (whisperT < 0 && E.settings.humor) { whisperT = U.rand(10, 24); for (let i = 0; i < 12; i++) { const x = U.rand(80, E.w - 80), y = U.rand(60, E.h - 100); if (lightAt(L, x, y) < 0.02) { whispers.push({ x, y, t: 0, text: U.pick(whisperText) }); break; } } }
    for (let i = whispers.length - 1; i >= 0; i--) { whispers[i].t += dt; if (whispers[i].t > 6) whispers.splice(i, 1); }
    giantT -= dt; if (!giant && giantT < 0) { giantT = U.rand(50, 100); const side = (Math.random() * 4) | 0; giant = { x: side === 0 ? 50 : side === 1 ? E.w - 50 : U.rand(200, E.w - 200), y: side === 2 ? 50 : side === 3 ? E.h - 130 : U.rand(150, E.h - 250), t: 0, ox: 0, oy: 0 }; }
    if (giant) { giant.t += dt; if (giant.t > 8) giant = null; else { const a = Math.atan2(m.y - giant.y, m.x - giant.x); giant.ox += (Math.cos(a) * 9 - giant.ox) * Math.min(1, dt * 2); giant.oy += (Math.sin(a) * 9 - giant.oy) * Math.min(1, dt * 2); } }
    grinT -= dt; if (!grin && grinT < 0) { grinT = U.rand(55, 110); for (let i = 0; i < 20; i++) { const x = U.rand(160, E.w - 160), y = U.rand(120, E.h - 160); if (lightAt(L, x, y) < 0.02) { grin = { x, y, t: 0 }; break; } } }
    if (grin) { grin.t += dt; if (grin.t > 5) grin = null; }
    updMore(dt, L); updHorrors(dt, L);
    placeTrees(); updForest(dt, L, t, m);
    if (!leaves.length) leaves = Array.from({ length: 18 }, () => ({ x: Math.random() * E.w, y: Math.random() * E.h, a: Math.random() * TAU, c: U.pick(['#8a4a1e', '#a0642a', '#6e4a22', '#9a7a2a']), v: U.rand(12, 26), ph: Math.random() * 9 }));
    for (const lf of leaves) { lf.ph += dt; lf.y += lf.v * dt; lf.x += Math.sin(lf.ph * 1.3) * 22 * dt; lf.a += dt * 1.6; if (lf.y > E.h + 10) { lf.y = -10; lf.x = Math.random() * E.w; } }
  }

  function tentTip(te) { const dx = E.w / 2 - te.x, dy = E.h / 2 - te.y, d = Math.hypot(dx, dy) || 1; return { x: te.x + (dx / d) * te.len * te.reach, y: te.y + (dy / d) * te.len * te.reach, dx: dx / d, dy: dy / d }; }
  function drawTent(g, te) {
    const tip = tentTip(te), n = 14, t = E.time, px = -tip.dy, py = tip.dx; let lx = te.x, ly = te.y;
    for (let k = 1; k <= n; k++) {
      const f = k / n, sway = Math.sin(t * 1.3 + k * 0.55 + te.ph) * 26 * f + Math.sin(t * 2.1 + k * 0.9) * 6 * f, x = te.x + (tip.x - te.x) * f + px * sway, y = te.y + (tip.y - te.y) * f + py * sway, w = 16 * (1 - f) + 2.5;
      g.strokeStyle = '#1c0b24'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, ly); g.lineTo(x, y); g.stroke();
      g.strokeStyle = 'rgba(150,90,170,.35)'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(lx - px * w * 0.2, ly - py * w * 0.2); g.lineTo(x - px * w * 0.2, y - py * w * 0.2); g.stroke();
      if (k % 2 === 0 && f < 0.9) { g.fillStyle = 'rgba(205,170,200,.55)'; U.circle(g, x + px * w * 0.35, y + py * w * 0.35, w * 0.16); g.fill(); }
      lx = x; ly = y;
    }
  }
  function drawStalker(g, s) {
    const sw = Math.sin(E.time * 0.8 + s.ph) * 2; g.save(); g.translate(s.x, s.y); g.globalAlpha = Math.min(1, s.fade * 1.5);
    g.fillStyle = 'rgba(0,0,0,.45)'; U.ellipse(g, 0, 4, 20, 6); g.fill(); g.fillStyle = '#040406'; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.2;
    g.fillRect(-6, -48, 4, 50); g.fillRect(2, -48, 4, 50); g.beginPath(); g.moveTo(-9, -96); g.lineTo(9, -96); g.lineTo(6, -46); g.lineTo(-6, -46); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#040406'; g.beginPath(); g.moveTo(-9, -92); g.quadraticCurveTo(-26 + sw, -60, -22 + sw, -14); g.moveTo(9, -92); g.quadraticCurveTo(26 - sw, -60, 22 - sw, -14); g.stroke();
    g.lineWidth = 1.4; for (const sd of [-1, 1]) for (let f = 0; f < 4; f++) { g.beginPath(); g.moveTo(sd * (22 - sw * sd), -14); g.lineTo(sd * (22 + (f - 1.5) * 2.6 - sw * sd), -2); g.stroke(); }
    g.fillStyle = '#040406'; g.beginPath(); g.ellipse(0, -108, 7.5, 12, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.stroke();
    g.restore();
  }
  function stalkerEyes(g, s, a) { if (a <= 0.02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; U.glow(g, s.x, s.y - 110, 30, 'rgba(255,255,255,A)', 0.55); g.fillStyle = '#fff'; U.ellipse(g, s.x - 3.5, s.y - 110, 2.2, 3.4); g.fill(); U.ellipse(g, s.x + 3.5, s.y - 110, 2.2, 3.4); g.fill(); g.restore(); }
  function drawSpider(g, sp) {
    g.save(); g.translate(sp.x, sp.y); g.rotate(sp.a); g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 2, 3, 16, 12); g.fill();
    g.strokeStyle = '#1d0f26'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, k = i % 4, base = (k - 1.5) * 0.55, ph = sp.ph + i * 1.7, step = Math.sin(ph) * 5, lift = Math.max(0, Math.cos(ph)) * 3; const ax = (k - 1.5) * 3.2, tx = Math.cos(base) * 22 + step, ty = sd * (18 + Math.abs(k - 1.5) * 2) + Math.sin(base) * 6, kx = ax + (tx - ax) * 0.45, ky = sd * 14 - lift * sd; g.beginPath(); g.moveTo(ax, sd * 4); g.lineTo(kx, ky); g.lineTo(tx - 6 + (k - 1.5) * 4, ty); g.stroke(); }
    g.fillStyle = '#26112e'; U.ellipse(g, -6, 0, 9, 7); g.fill(); g.fillStyle = '#3a1c45'; U.ellipse(g, -6, -1, 6, 4); g.fill(); g.fillStyle = '#26112e'; U.circle(g, 5, 0, 5); g.fill(); g.restore();
  }
  function spiderEyes(g, sp, a) { if (a <= 0.02) return; g.save(); g.translate(sp.x, sp.y); g.rotate(sp.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; U.glow(g, 8, 0, 18, 'rgba(255,40,40,A)', 0.5); g.fillStyle = '#ff3030'; for (const [x, y, r] of [[7, -1.8, 1.1], [7, 1.8, 1.1], [8.5, -3.4, 0.8], [8.5, 3.4, 0.8], [5.6, -2.8, 0.7], [5.6, 2.8, 0.7]]) { U.circle(g, x, y, r); g.fill(); } g.restore(); }
  function drawGhost(g, gh, a) {
    if (a <= 0.02) return; g.save(); g.translate(gh.x, gh.y + Math.sin(E.time * 1.2) * 4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.5;
    const hem = (x) => Math.sin(E.time * 2 + x * 0.3) * 4; U.glow(g, 0, -40, 70, 'rgba(180,200,255,A)', 0.4);
    g.fillStyle = 'rgba(215,225,250,.6)'; g.beginPath(); g.moveTo(-10, -84); g.quadraticCurveTo(-34, -30, -30, 18 + hem(-30)); for (let x = -30; x <= 30; x += 10) g.lineTo(x, 18 + hem(x) + (x % 20 ? 6 : 0)); g.quadraticCurveTo(34, -30, 10, -84); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(215,225,250,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -60); g.quadraticCurveTo(-34, -30, -26 + Math.sin(E.time) * 3, -4); g.moveTo(14, -60); g.quadraticCurveTo(34, -30, 26 - Math.sin(E.time) * 3, -4); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.85; g.fillStyle = '#050505'; g.beginPath(); g.ellipse(0, -96, 14, 17, 0, 0, TAU); g.fill();
    for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 2.4, -100); g.quadraticCurveTo(i * 3.4 + Math.sin(E.time * 1.5 + i) * 3, -60, i * 2.8 + Math.sin(E.time + i) * 4, -28); g.lineWidth = 3; g.strokeStyle = '#050505'; g.stroke(); }
    g.restore();
  }
  function eyes(g, x, y, size, spacing, color, a, blink, look) {
    if (a <= 0.02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const gc = hexA(color);
    for (const sd of [-1, 1]) {
      const ex = x + sd * spacing, open = blink > 0 ? 0.12 : 0.5 + 0.1 * Math.sin(E.time * 2 + x);
      U.glow(g, ex, y, size * 5, gc, 0.5); g.fillStyle = color; g.beginPath(); g.ellipse(ex, y, size * 1.5, Math.max(0.5, size * open), sd * -0.12, 0, TAU); g.fill();
      if (!blink) { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.beginPath(); g.ellipse(ex + look[0] * size * 0.5, y + look[1] * size * 0.2, size * 0.2, size * open * 0.95, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; }
    }
    g.restore();
  }

  function draw(g) {
    const t = E.time, L = lights(), m = E.mouse;
    g.drawImage(floor, 0, 0, E.w, E.h);
    drawUnder(g); drawHorrorsUnder(g);
    drawTreeShadows(g, L); drawTrees(g); drawCamp(g, t);
    for (const te of tent) drawTent(g, te);
    for (const s of stalkers) drawStalker(g, s);
    for (const sp of spiders) drawSpider(g, sp);
    // darkness mask
    mg.globalCompositeOperation = 'source-over'; mg.fillStyle = 'rgba(0,0,0,0.972)'; mg.fillRect(0, 0, mask.width, mask.height);
    mg.globalCompositeOperation = 'destination-out';
    for (const l of L) { mg.globalAlpha = l.flash ? Math.min(1, flash * 1.3) : 1; mg.drawImage(lightSpr, (l.x - l.r) / 2, (l.y - l.r) / 2, l.r, l.r); } mg.globalAlpha = 1;
    g.drawImage(mask, 0, 0, E.w, E.h);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const l of L) { if (l.mouse) { g.globalAlpha = 0.1 * m.power; U.glow(g, l.x, l.y, l.r * 0.9, 'rgba(235,240,255,A)', 1); } else if (l.ic) { g.globalAlpha = 0.17; U.glow(g, l.x, l.y, l.r * 0.85, 'rgba(150,190,255,A)', 0.8); } else if (l.fire) { g.globalAlpha = 0.32; U.glow(g, l.x, l.y, l.r * 0.9, 'rgba(255,130,40,A)', 0.9); } }
    g.restore();
    // fog drifting over everything
    if (!fogSpr) fogSpr = U.cache(600, 600, (fg) => { const q = U.rng(9); for (let i = 0; i < 26; i++) { const x = q() * 600, y = q() * 600, rad = 60 + q() * 140; for (const ox of [-600, 0, 600]) for (const oy of [-600, 0, 600]) U.glow(fg, x + ox, y + oy, rad, 'rgba(190,200,220,A)', 0.22); } }, true);
    g.save(); g.globalAlpha = 0.2; const fx = (t * 12) % 600, fy = (t * 4) % 600; for (let x = -600 + fx; x < E.w; x += 600) for (let y = -600 + fy; y < E.h; y += 600) g.drawImage(fogSpr, x, y); g.restore();
    // falling leaves drifting through the moonbeams
    for (const lf of leaves) { g.save(); g.translate(lf.x, lf.y); g.rotate(lf.a); g.fillStyle = lf.c; g.globalAlpha = 0.25 + lightAt(L, lf.x, lf.y) * 0.75; U.ellipse(g, 0, 0, 5, 2.4 * Math.abs(Math.cos(lf.a * 2))); g.fill(); g.restore(); }
    // things that only show in the dark
    const look = (x, y) => { if (m.power < 0.3) return [0, 0]; const d = Math.hypot(m.x - x, m.y - y) || 1; return [(m.x - x) / d, (m.y - y) / d]; };
    for (const c of lurk) if (!c.hide) eyes(g, c.x, c.y, c.es * (c.big ? 1.9 : 1), 6.5 * (c.big ? 1.9 : 1), c.eye, c.fade * Math.max(0, 1 - lightAt(L, c.x, c.y) * 1.6), c.blink > 0, look(c.x, c.y));
    for (const s of stalkers) stalkerEyes(g, s, Math.max(0.1, 1 - lightAt(L, s.x, s.y) * 1.2) * s.fade);
    for (const sp of spiders) spiderEyes(g, sp, Math.max(0, 1 - lightAt(L, sp.x, sp.y) * 1.5));
    if (ghost.active) drawGhost(g, ghost, ghost.fade);
    g.save(); g.font = 'italic 600 20px Georgia, serif'; g.textAlign = 'center';
    for (const w of whispers) { const a = Math.min(1, w.t / 1.5, (6 - w.t) / 1.5) * 0.3; g.fillStyle = `rgba(190,30,30,${a})`; g.fillText(w.text, w.x + Math.sin(w.t * 3) * 1.5, w.y); } g.restore();
    drawOver(g, L, t); drawHorrorsOver(g, L, t); drawCampOver(g, t, L);
    drawCanopy(g, t); drawRain(g, t);
    if (giant) { const a = Math.min(1, giant.t / 1.8, (8 - giant.t) / 1.8) * 0.85, bl = (giant.t % 3.4) < 0.25; eyes(g, giant.x + giant.ox, giant.y + giant.oy, 24, 44, '#ff2020', a, bl, [giant.ox / 9, giant.oy / 9]); }
    if (grin) { const a = Math.min(1, grin.t / 1, (5 - grin.t) / 1.2) * 0.9; g.save(); g.globalAlpha = a; eyes(g, grin.x, grin.y - 42, 5, 22, '#fff6c0', 1, false, [0, 0]); g.globalAlpha = a; g.fillStyle = '#f7f3e8'; g.beginPath(); g.moveTo(grin.x - 52, grin.y - 6); g.quadraticCurveTo(grin.x, grin.y + 62, grin.x + 52, grin.y - 6); g.quadraticCurveTo(grin.x, grin.y + 22, grin.x - 52, grin.y - 6); g.fill(); g.strokeStyle = 'rgba(40,0,0,.85)'; g.lineWidth = 2; for (let i = -4; i <= 4; i++) { const x = grin.x + i * 11.5, yy = grin.y + 2 + (1 - Math.abs(i) / 4.5) * 14; g.beginPath(); g.moveTo(x, yy - 3); g.lineTo(x, yy + 12); g.stroke(); } g.restore(); }
    g.drawImage(vig, 0, 0, E.w, E.h);
    if (fear > 0.05) { g.globalAlpha = fear * 0.55 * (0.55 + 0.45 * Math.sin(t * (6 + fear * 6))); g.drawImage(redVig, 0, 0, E.w, E.h); g.globalAlpha = 1; }
    // the camera flash catches what was watching: tall silhouettes, gone by the time your eyes adjust
    if (flash > 0) { for (const c of caught) { const a = Math.min(1, flash * 1.6) * 0.85; g.save(); g.globalAlpha = a; g.translate(c.x, c.y); g.scale(c.s, c.s); g.fillStyle = '#050407'; g.beginPath(); g.ellipse(0, -118, 9, 12, 0, 0, U.TAU); g.fill(); g.beginPath(); g.moveTo(-8, -104); g.quadraticCurveTo(-14, -60, -9, 0); g.lineTo(-3, 0); g.lineTo(0, -46); g.lineTo(3, 0); g.lineTo(9, 0); g.quadraticCurveTo(14, -60, 8, -104); g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#050407'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, -98); g.quadraticCurveTo(-20 - c.arm * 6, -60, -16 - c.arm * 10, -26); g.moveTo(9, -98); g.quadraticCurveTo(20 + c.arm * 6, -60, 16 + c.arm * 10, -26); g.stroke(); g.fillStyle = `rgba(255,255,255,${a})`; U.circle(g, -3, -120, 1.4); g.fill(); U.circle(g, 3, -120, 1.4); g.fill(); g.restore(); }
      g.fillStyle = `rgba(235,240,255,${flash * 0.28})`; g.fillRect(0, 0, E.w, E.h); }
  }

  function click(x, y) { flash = 1; caught = lurk.filter((c) => U.dist(c.x, c.y, x, y) < 900).slice(0, 4).map((c) => ({ x: c.x, y: c.y + 120, s: U.rand(0.8, 1.3) * (c.big ? 1.5 : 1), arm: Math.random() })); E.say(x, y, U.pick(['...how many were there?', 'delete that photo. please.', 'did the flash make them angrier?']), 1.6); for (const c of lurk) if (U.dist(c.x, c.y, x, y) < 700) { c.fade = 0; c.hide = U.rand(2, 5); } for (const sp of spiders) { sp.sp = 260; sp.a = Math.atan2(sp.y - y, sp.x - x); } }
  return { dbg: () => ({ trees, camp, storm, summon(k) { if (k === 'storm') stormT = 0; if (k === 'guest' && camp) { camp.lowT = 0; } } }), update, draw, click, resize() { init(); treeKey = ''; canopyKey = ''; } };
};

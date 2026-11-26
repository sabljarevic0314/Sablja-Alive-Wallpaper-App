'use strict';
// Engine: canvas loop, desktop-icon tracking (grow/shrink/glide), mouse state,
// speech bubbles and crossfades between wallpaper modes.
(function () {
  const canvas = document.getElementById('c');
  const g = canvas.getContext('2d', { alpha: false });
  // count unmatched save()s: if a world throws mid-draw, its translate/rotate/clip would pile up frame after frame
  // (the wallpaper spins and smears). frame() unwinds whatever is left over.
  let depth = 0;
  { const save = g.save.bind(g), restore = g.restore.bind(g); g.save = () => { depth++; save(); }; g.restore = () => { if (depth > 0) depth--; restore(); }; }
  const snap = document.createElement('canvas');
  const sg = snap.getContext('2d');

  const E = {
    g, canvas, w: 0, h: 0, time: 0, dt: 0.016,
    icons: [],            // live + dying icons (see below)
    mouse: { x: -999, y: -999, rx: -999, ry: -999, vx: 0, vy: 0, power: 0, active: false, down: false },
    settings: { mode: 'islands', fps: 30, scale: 0.75, mouse: true, humor: true },
    paused: false,
    bubbles: [],
    modeId: null, mode: null,
    transition: 0,
    say(x, y, text, dur = 3.2, color = '#fff') {
      if (!E.settings.humor) return;
      if (E.bubbles.length > 6) return;
      E.bubbles.push({ x, y, text, t: 0, dur, color });
    }
  };
  window.E = E;

  // ------------------------------------------------------------ icons
  const iconMap = new Map();
  let nameCount = new Map();
  function setIcons(list) {
    const seen = new Set();
    nameCount = new Map();
    for (const raw of list) {
      const c = (nameCount.get(raw.name) || 0) + 1; nameCount.set(raw.name, c);
      const id = c > 1 ? raw.name + '#' + c : raw.name;
      seen.add(id);
      let ic = iconMap.get(id);
      const tx = raw.x + raw.w / 2, ty = raw.y + raw.h / 2;
      if (!ic) {
        ic = { id, name: raw.name, seed: U.hash(id), cx: tx, cy: ty, tx, ty, w: raw.w, h: raw.h, r: Math.max(raw.w, raw.h) / 2, grow: 0, dying: false, born: E.time, md: {}, s: null, gone: 0 };
        ic.s = ic.md[E.modeId] = {};
        iconMap.set(id, ic);
      }
      ic.tx = tx; ic.ty = ty; ic.w = raw.w; ic.h = raw.h; ic.r = Math.max(raw.w, raw.h) / 2; ic.dying = false;
    }
    for (const [id, ic] of iconMap) if (!seen.has(id)) ic.dying = true;
  }
  function updateIcons(dt) {
    for (const [id, ic] of iconMap) {
      ic.grow = U.clamp(ic.grow + (ic.dying ? -dt * 1.2 : dt * 0.9), 0, 1);
      const k = 1 - Math.exp(-dt * 9);
      ic.cx += (ic.tx - ic.cx) * k; ic.cy += (ic.ty - ic.cy) * k;
      if (ic.dying && ic.grow <= 0) iconMap.delete(id);
    }
    E.icons = Array.from(iconMap.values());
  }

  // ------------------------------------------------------------ mouse
  function setInput(m) {
    const ms = E.mouse;
    if (m.inside) { ms.rx = m.x; ms.ry = m.y; ms.active = true; } else ms.active = false;
    ms.down = !!m.down;
    if (m.click && m.inside && E.mode && E.mode.click) E.mode.click(m.x, m.y);
  }
  function updateMouse(dt) {
    const ms = E.mouse;
    if (ms.x < -900) { ms.x = ms.rx; ms.y = ms.ry; }
    const k = 1 - Math.exp(-dt * 18);
    const px = ms.x, py = ms.y;
    ms.x += (ms.rx - ms.x) * k; ms.y += (ms.ry - ms.y) * k;
    ms.vx = (ms.x - px) / Math.max(dt, 0.001); ms.vy = (ms.y - py) / Math.max(dt, 0.001);
    ms.power += ((ms.active && E.settings.mouse ? 1 : 0) - ms.power) * (1 - Math.exp(-dt * 4));
  }

  // ------------------------------------------------------------ modes
  function setMode(id) {
    if (!Modes[id] || id === E.modeId) return;
    if (E.mode) {
      snap.width = canvas.width; snap.height = canvas.height;
      sg.drawImage(canvas, 0, 0);
      E.transition = 1;
      if (E.mode.dispose) E.mode.dispose();
      E.mode = null;
      U.releaseOwned(); // free the old world's cached canvases (GPU textures) right away
    }
    U.tracking = true;
    E.modeId = id;
    E.bubbles.length = 0;
    for (const ic of iconMap.values()) ic.s = ic.md[id] || (ic.md[id] = {});
    E.mode = Modes[id](E);
  }

  function resize() {
    const sc = U.clamp(E.settings.scale || 0.75, 0.4, 1); // never above 1 backing pixel per CSS px
    U.bgScale = Math.max(0.5, sc); // big cached backdrops/terrain follow the render scale (saves GPU memory)
    if (window.innerWidth < 64 || window.innerHeight < 64) return; // hidden / minimised: keep last good size
    // Taskbar: a world only gets the area ABOVE a bottom taskbar (E.h = work-area height), so nothing a world draws can
    // end up hidden behind it, at any resolution. The strip behind the taskbar shows a dimmed mirror of the band above
    // (Windows taskbars can be translucent). Insets: Test Lab override > main process (exact, per monitor) > window.screen.
    const fullH = window.innerHeight;
    const ins = E.insetOverride || E.insets || { top: Math.max(0, screen.availTop - (screen.top || 0)), bottom: Math.max(0, (screen.top || 0) + screen.height - screen.availTop - screen.availHeight) };
    E.barBottom = U.clamp(Math.round(ins.bottom || 0), 0, Math.round(fullH * 0.2)); E.safeTop = U.clamp(Math.round(ins.top || 0), 0, Math.round(fullH * 0.2));
    E.safeBottom = 0; // already excluded from E.h (kept for worlds that still subtract it)
    E.w = window.innerWidth; E.h = fullH - E.barBottom; E.fullH = fullH;
    canvas.width = Math.round(E.w * sc); canvas.height = Math.round(fullH * sc);
    canvas.style.width = E.w + 'px'; canvas.style.height = fullH + 'px';
    g.setTransform(sc, 0, 0, sc, 0, 0);
    if (E.mode && E.mode.resize) E.mode.resize();
  }
  window.addEventListener('resize', resize);

  function drawBubbles(dt) {
    g.save();
    g.font = '600 13px "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = E.bubbles.length - 1; i >= 0; i--) {
      const b = E.bubbles[i]; b.t += dt;
      if (b.t > b.dur) { E.bubbles.splice(i, 1); continue; }
      const a = Math.min(1, b.t * 5, (b.dur - b.t) * 3);
      const tw = g.measureText(b.text).width + 18, th = 24, x = U.clamp(b.x - tw / 2, 6, Math.max(6, E.w - tw - 6)), y = U.clamp(b.y - 34 - b.t * 6, 6 + (E.safeTop || 0), E.h - th - 10); // always fully on screen
      g.globalAlpha = a * 0.95;
      g.fillStyle = '#fffdf3'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(x, y, tw, th, 9); g.fill(); g.stroke();
      const tx = U.clamp(b.x, x + 12, x + tw - 12); g.beginPath(); g.moveTo(tx - 5, y + th - 1); g.lineTo(tx, y + th + 7); g.lineTo(tx + 5, y + th - 1); g.fillStyle = '#fffdf3'; g.fill();
      g.fillStyle = '#222'; g.fillText(b.text, x + tw / 2, y + th / 2 + 1);
    }
    g.restore();
  }

  // ------------------------------------------------------------ main loop
  // vsync-aligned loop, capped by frame skipping. (A setTimeout loop is NOT smooth on Windows: timers tick at
  // ~15.6 ms, so a 33 ms target lands on 31/47 ms and drifts against the monitor refresh = judder.)
  // The accumulator keeps the average exactly at the cap; when paused no rAF is scheduled at all (zero cost).
  let last = performance.now(), prevRaf = 0, acc = 0, looping = false;
  const perf = { frames: 0, draw: 0, worst: 0, t: performance.now(), raf: 0 };
  function loop(now) {
    if (E.paused) { looping = false; return; }
    requestAnimationFrame(loop);
    perf.raf++;
    const el = prevRaf ? Math.min(100, now - prevRaf) : 16.7; prevRaf = now; acc += el;
    const interval = 1000 / U.clamp(E.settings.fps || 30, 5, 120);
    if (acc < interval - 2) return;           // 2 ms slack so 30fps on 60Hz renders every 2nd vsync, not every 3rd
    acc = Math.min(acc - interval, interval);
    const t0 = performance.now();
    step(now);
    const d = performance.now() - t0; perf.frames++; perf.draw += d; if (d > perf.worst) perf.worst = d;
    if (now - perf.t > 5000 && window.wp && /perf=1/.test(location.search)) {
      const s = (now - perf.t) / 1000;
      wp.reportError(`perf mode=${E.modeId} fps=${(perf.frames / s).toFixed(1)} vsync=${(perf.raf / s).toFixed(0)}Hz avgDraw=${(perf.draw / perf.frames).toFixed(1)}ms worst=${perf.worst.toFixed(0)}ms size=${E.w}x${E.h}@${canvas.width} icons=${E.icons.length}`);
      perf.frames = perf.draw = perf.worst = perf.raf = 0; perf.t = now;
    }
  }
  E.wake = function () { if (looping || E.paused) return; looping = true; prevRaf = 0; acc = 0; last = performance.now(); requestAnimationFrame(loop); };
  function step(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    frame(dt);
  }
  // the same error every frame would grow the log by megabytes: report each one once a minute
  const reported = new Map();
  function reportOnce(err) {
    const key = String(err && err.message || err), now = performance.now();
    if (!window.wp || now - (reported.get(key) ?? -1e9) < 60000) return;
    reported.set(key, now); wp.reportError(String(err && err.stack || err));
  }
  function frame(dt) {
    E.dt = dt; E.time += dt;
    updateMouse(dt); updateIcons(dt);
    if (E.w < 64 || E.h < 64) { resize(); if (E.w < 64 || E.h < 64) return; } // no real size yet (hidden / display change): wait
    if (E.mode) {
      g.save();
      try { E.mode.update(dt); E.mode.draw(g); } catch (err) { console.error(err); reportOnce(err); }
      while (depth > 0) g.restore();
      drawBubbles(dt);
      if (E.barBottom > 0) { // mirror the band above the taskbar into the strip behind it, dimmed
        const sc = canvas.width / E.w, bh = E.barBottom;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        g.translate(0, 2 * E.h * sc); g.scale(1, -1);
        g.drawImage(canvas, 0, Math.round((E.h - bh) * sc), canvas.width, Math.round(bh * sc), 0, Math.round((E.h - bh) * sc), canvas.width, Math.round(bh * sc));
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(E.h * sc), canvas.width, canvas.height);
        g.restore();
      }
    }
    if (E.transition > 0) {
      E.transition = Math.max(0, E.transition - dt / 0.9);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = U.smooth(E.transition); g.drawImage(snap, 0, 0, canvas.width, canvas.height); g.restore();
      if (E.transition <= 0) { snap.width = 0; snap.height = 0; } // crossfade done: drop the full-screen snapshot
    }
  }

  function applySettings(s) {
    const scaleChanged = s.scale !== E.settings.scale;
    Object.assign(E.settings, s);
    if (scaleChanged) resize();
    setMode(E.settings.mode);
  }

  window.addEventListener('error', (e) => { if (window.wp) wp.reportError(e.message + ' @' + e.filename + ':' + e.lineno); });

  E.start = async function () {
    resize();
    if (window.wp) {
      const init = await wp.getInit();
      if (init.insets) { E.insets = init.insets; resize(); }
      applySettings(init.settings);
      wp.onSettings(applySettings);
      wp.onIcons(setIcons);
      wp.onInput(setInput);
      wp.onPaused((p) => { E.paused = p; if (!p) E.wake(); });
      if (wp.onBigEvent) wp.onBigEvent(() => E.bigEvent());
    }
    E.wake();
  };
  // Ctrl+Alt+Up: start the current world's big event right away (worlds expose it through dbg().summon)
  const BIG = { ants: ['anteater'], autumn: ['storm'], cats: ['dog'], dwarf: ['troll'], graveyard: ['horseman'], islands: ['turtle'], pond: ['heron'], sky: ['serpent'], space: ['jelly'], zen: ['dragon'], terrarium: ['cat'],
    winter: ['yeti'], lava: ['erupt', 'golem', 'serpent'], mushroom: ['leshen'], dark: ['storm'], castle: ['dragon', 'duel', 'fireworks'], aquarium: [undefined], oasis: ['worm'], village: ['dragon'], neon: ['hack'] };
  const turn = {};
  E.bigEvent = function () { const d = E.mode && E.mode.dbg && E.mode.dbg(), ks = BIG[E.modeId]; if (!d || !d.summon || !ks) return; const i = turn[E.modeId] || 0; turn[E.modeId] = i + 1; d.summon(ks[i % ks.length]); };
  E.setIcons = setIcons; E.setInput = setInput; E.applySettings = applySettings; E.setMode = setMode; E.updateIcons = updateIcons;
  // test hooks (tools/tester): advance one frame by hand, read/reset perf counters, wipe icons instantly
  E.frame = (dt) => { const t0 = performance.now(); frame(dt); return performance.now() - t0; };
  E.perf = perf; E.resize = resize; E.resetIcons = () => { iconMap.clear(); E.icons = []; };
})();

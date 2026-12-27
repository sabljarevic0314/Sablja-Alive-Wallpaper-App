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

  const MODE_META = {
    aquarium: ['🐠', 'Aquarium', '#68e8ff'], dark: ['👁️', 'Darkness', '#b8c4ff'],
    sky: ['☁️', 'Sky Islands', '#fff2b2'], space: ['🪐', 'Space', '#a78bfa'], pond: ['🐸', 'Frog Pond', '#86efac'],
    cats: ['🐱', 'Cat Laser', '#ff6b6b'], winter: ['⛄', 'Winter Night', '#bae6fd'], lava: ['🌋', 'Lava World', '#fb923c'],
    ants: ['🐜', 'Ant Picnic', '#fde047'], neon: ['🌃', 'Neon City', '#22d3ee'], zen: ['🪷', 'Zen Garden', '#f9a8d4'],
    dwarf: ['⛏️', 'Dwarf Hold', '#fbbf24'], graveyard: ['🪦', 'Haunted Graveyard', '#c4b5fd'],
    mushroom: ['🍄', 'Mushroom Forest', '#a7f3d0'], autumn: ['🍂', 'Autumn Treehouses', '#fdba74'],
    castle: ['🏰', 'Mega Castle', '#e9d5ff'], terrarium: ['🪲', 'Terrarium', '#bef264'], oasis: ['🐪', 'Desert Oasis', '#fcd34d'],
    library: ['🪄', "Wizard's Library", '#c4a8ff'], city: ['🏙️', 'Wallpaper City', '#7dd3fc'],
    
  };

  const E = {
    g, canvas, w: 0, h: 0, time: 0, dt: 0.016,
    icons: [],            // live + dying icons (see below)
    mouse: { x: -999, y: -999, rx: -999, ry: -999, vx: 0, vy: 0, power: 0, active: false, down: false },
    settings: { mode: 'aquarium', fps: 60, scale: 0.75, mouse: true, humor: true },
    paused: false,
    bubbles: [],
    bursts: [],
    toast: null,
    modeId: null, mode: null,
    transition: 0,
    // who: the one speaking ({ x, y }, the bubble goes along) or a paper colour
    say(x, y, text, dur = 3.2, who = null) {
      if (!E.settings.humor || !text) return;
      if (E.bubbles.length > 6) return;
      // long enough to be read: a Chinese or Japanese sign takes about as long as two and a half letters
      let n = 0; for (const c of text) n += Text.wide(c) ? 2.5 : 1;
      const o = who && typeof who === 'object' && Number.isFinite(who.x) && Number.isFinite(who.y) ? who : null;
      E.bubbles.push({ x, y, text, t: 0, dur: Math.max(dur, 1.3 + n * 0.055), paper: typeof who === 'string' ? who : '#fffdf5', who: o, wx: o && o.x, wy: o && o.y });
    },
    showToast(label, accent = '#ffe14d', dur = 2.4) {
      E.toast = { label, accent, t: 0, dur };
    },
    spawnBurst(x, y, accent) {
      if (E.bursts.length > 10) E.bursts.shift();
      const col = accent || (MODE_META[E.modeId] && MODE_META[E.modeId][2]) || '#ffe14d';
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * U.TAU + Math.random() * 0.5;
        pts.push({ a, sp: 42 + Math.random() * 48, sz: 1.8 + Math.random() * 1.8 });
      }
      E.bursts.push({ x, y, col, t: 0, dur: 0.55, pts });
    }
  };
  window.E = E;

  // ------------------------------------------------------------ icons
  const iconMap = new Map();
  let nameCount = new Map(), firstIcons = true;
  function setIcons(list) {
    // icons that were there before the app started are simply there: growing them in repaints the whole landscape ten times
    const grown = firstIcons ? 1 : 0;
    if (list.length) firstIcons = false;
    const seen = new Set();
    nameCount = new Map();
    for (const raw of list) {
      const c = (nameCount.get(raw.name) || 0) + 1; nameCount.set(raw.name, c);
      const id = c > 1 ? raw.name + '#' + c : raw.name;
      seen.add(id);
      let ic = iconMap.get(id);
      const tx = raw.x + raw.w / 2, ty = raw.y + raw.h / 2;
      if (!ic) {
        ic = { id, name: raw.name, seed: U.hash(id), cx: tx, cy: ty, tx, ty, w: raw.w, h: raw.h, r: Math.max(raw.w, raw.h) / 2, grow: grown, dying: false, born: E.time, md: {}, s: null, gone: 0 };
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
    if (m.click && m.inside) {
      E.spawnBurst(m.x, m.y);
      if (E.mode && E.mode.click) E.mode.click(m.x, m.y);
    }
  }
  function updateMouse(dt) {
    const ms = E.mouse;
    if (ms.x < -900) { ms.x = ms.rx; ms.y = ms.ry; }
    const k = 1 - Math.exp(-dt * 36);   // follows the real cursor closely (it was a visible ~55 ms trail)
    const px = ms.x, py = ms.y;
    ms.x += (ms.rx - ms.x) * k; ms.y += (ms.ry - ms.y) * k;
    ms.vx = (ms.x - px) / Math.max(dt, 0.001); ms.vy = (ms.y - py) / Math.max(dt, 0.001);
    ms.power += ((ms.active && E.settings.mouse ? 1 : 0) - ms.power) * (1 - Math.exp(-dt * 4));
  }

  // ------------------------------------------------------------ modes
  function setMode(id) {
    if (!Modes[id] || id === E.modeId) return;
    const switched = !!E.mode;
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
    E.bursts.length = 0;
    for (const ic of iconMap.values()) ic.s = ic.md[id] || (ic.md[id] = {});
    E.mode = Modes[id](E);
    if (E.renderScale !== undefined && scaleFor() !== E.renderScale) resize();
    if (switched && MODE_META[id]) {
      const [em, nm, acc] = MODE_META[id];
      E.showToast(`${em}  ${(E.settings.names && E.settings.names[id]) || nm}`, acc, 2.2);
    }
  }

  // backing pixels per CSS px: the user's quality setting, which a heavy world may cap (maxScale, like maxFps).
  // At full quality a world that has the headroom may supersample (superScale, e.g. 1.15 = 15% more detail, smoother edges)
  function scaleFor() {
    if (E.settings.scale > 1) return Math.min(1.5, E.settings.scale); // only the exe's --scale= debug switch goes above 1
    const user = U.clamp(E.settings.scale || 0.75, 0.4, 1), m = E.mode || {};
    return user >= 1 && m.superScale ? m.superScale : Math.min(user, m.maxScale || 1);
  }
  function resize() {
    const sc = scaleFor(); E.renderScale = sc;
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

  function drawBursts(dt) {
    if (!E.bursts.length) return;
    g.save();
    for (let i = E.bursts.length - 1; i >= 0; i--) {
      const b = E.bursts[i]; b.t += dt;
      if (b.t >= b.dur) { E.bursts.splice(i, 1); continue; }
      const p = b.t / b.dur, ease = U.outCubic(p), fade = 1 - p;
      g.globalAlpha = fade * 0.72;
      g.strokeStyle = b.col; g.lineWidth = Math.max(0.8, 2.4 * fade);
      U.circle(g, b.x, b.y, 6 + ease * 36); g.stroke();
      g.globalAlpha = fade * 0.45;
      g.lineWidth = Math.max(0.6, 1.4 * fade);
      U.circle(g, b.x, b.y, 3 + ease * 20); g.stroke();
      g.fillStyle = b.col;
      g.globalAlpha = fade * 0.85;
      for (const pt of b.pts) {
        const d = ease * pt.sp;
        U.circle(g, b.x + Math.cos(pt.a) * d, b.y + Math.sin(pt.a) * d, Math.max(0.4, pt.sz * fade));
        g.fill();
      }
    }
    g.restore();
  }

  function drawToast(dt) {
    const o = E.toast; if (!o) return;
    o.t += dt;
    if (o.t >= o.dur) { E.toast = null; return; }
    const enter = U.outBack(U.clamp(o.t / 0.28, 0, 1));
    const exit = U.clamp((o.dur - o.t) / 0.35, 0, 1);
    const alpha = Math.min(1, o.t * 6, exit);
    g.save();
    g.font = '600 14px ' + Text.font;
    const tw = g.measureText(o.label).width + 32, th = 34;
    const x = (E.w - tw) / 2, y = (E.safeTop || 0) + 18 - (1 - enter) * 14;
    g.globalAlpha = alpha * 0.92;
    g.fillStyle = 'rgba(10, 18, 30, 0.78)';
    g.beginPath(); g.roundRect(x, y + 3, tw, th, 999); g.fill();
    g.fillStyle = 'rgba(14, 24, 40, 0.88)';
    g.strokeStyle = o.accent || 'rgba(255,255,255,0.35)';
    g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(x, y, tw, th, 999); g.fill(); g.stroke();
    g.fillStyle = '#f5f9ff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.label, x + tw / 2, y + th / 2 + 0.5);
    g.restore();
  }

  // ---- speech bubbles: up to three short lines, beside the speaker where no icon is covered
  const LINE = 18, bubbleFont = () => '600 13px ' + Text.font;
  function wrap(text, max) {
    // Chinese and Japanese break between any two signs, but never in front of a closing one
    const parts = Text.lang === 'zh' || Text.lang === 'ja' ? text.match(/[A-Za-z0-9+.%'"-]+\s?|[^]/gu).reduce((a, c) => { if (a.length && /^[、。，．！？!?…」』）)：:；;ー～ぁぃぅぇぉっゃゅょァィゥェォッャュョ”·.\s]/.test(c)) a[a.length - 1] += c; else a.push(c); return a; }, []) : text.match(/\S+\s*/g) || [text];
    const w = (q) => g.measureText(q.trimEnd()).width, all = w(text), n = Math.min(3, Math.ceil(all / max));
    if (n < 2) return [text];
    const fit = (lim) => { const out = ['']; for (const p of parts) { const l = out[out.length - 1]; if (l && w(l + p) > lim) out.push(p); else out[out.length - 1] = l + p; } return out; };
    // lines of about the same length look better than a full one and a leftover word
    let lim = all / n, out = fit(lim); while (out.length > n && lim < max * 1.6) out = fit(lim *= 1.06);
    return out.map((l) => l.trim());
  }
  const overIcons = (x, y, w, h) => { let a = 0; for (const i of E.icons) { const X = Math.min(x + w, i.cx + i.w / 2) - Math.max(x, i.cx - i.w / 2), Y = Math.min(y + h, i.cy + i.h / 2 + 22) - Math.max(y, i.cy - i.h / 2); if (X > 0 && Y > 0) a += X * Y; } return a; };
  function placeBubble(b) {
    b.lines = wrap(b.text, 230); b.w = Math.max(...b.lines.map((l) => g.measureText(l).width)) + 22; b.h = b.lines.length * LINE + 9;
    const top = 6 + (E.safeTop || 0);
    let best = null;
    for (const [dx, up, cost] of [[0, 1, 0], [b.w * 0.38, 1, 40], [-b.w * 0.38, 1, 40], [0, 2.1, 90], [b.w * 0.38, 2.1, 130], [-b.w * 0.38, 2.1, 130], [0, -1, 160], [b.w * 0.38, -1, 200], [-b.w * 0.38, -1, 200]]) {
      const x = U.clamp(b.x - b.w / 2 + dx, 6, Math.max(6, E.w - b.w - 6)), y0 = up < 0 ? b.y + 26 : b.y - 10 - b.h - (up - 1) * 44, y = U.clamp(y0, top, Math.max(top, E.h - b.h - 14));
      const over = overIcons(x - 3, y - 12, b.w + 6, b.h + 18), others = E.bubbles.some((q) => q !== b && q.lines && x < q.px + q.w + 6 && x + b.w + 6 > q.px && y < q.py + q.h + 8 && y + b.h + 8 > q.py) ? 900 : 0;
      const c = cost + over + others + Math.abs(y - y0) * 3; if (!best || c < best.c) best = { c, x, y, below: up < 0 };
    }
    b.px = best.x; b.py = best.y; b.below = best.below;
  }
  function drawBubbles(dt) {
    if (!E.bubbles.length) return;
    g.save();
    g.font = bubbleFont(); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = E.bubbles.length - 1; i >= 0; i--) {
      const b = E.bubbles[i]; b.t += dt;
      if (b.t > b.dur) { E.bubbles.splice(i, 1); continue; }
      if (!b.lines) placeBubble(b);
      if (b.who) { // along with the speaker, unless it jumped (off to its next round) or would drag the bubble over an icon
        const dx = b.who.x - b.wx, dy = b.who.y - b.wy; b.wx = b.who.x; b.wy = b.who.y;
        if (!(Math.abs(dx) < 60 && Math.abs(dy) < 60)) b.who = null;
        else { const x = U.clamp(b.px + dx, 6, Math.max(6, E.w - b.w - 6)), y = U.clamp(b.py + dy, 6 + (E.safeTop || 0), Math.max(6, E.h - b.h - 14)); b.x += dx; b.y += dy; if ((dx || dy) && overIcons(x, y, b.w, b.h) > overIcons(b.px, b.py, b.w, b.h)) { /* waits beside the icon */ } else { b.px = x; b.py = y; } }
      }
      const pop = U.outBack(U.clamp(b.t / 0.22, 0, 1));
      const exit = U.clamp((b.dur - b.t) / 0.3, 0, 1);
      const a = Math.min(1, b.t * 6, exit);
      const sc = Math.max(0.05, pop * (0.85 + 0.15 * exit));
      const w = b.w, h = b.h, x = b.px, y = b.py - U.outCubic(U.clamp(b.t / b.dur, 0, 1)) * (b.below ? 0 : 6);
      const tx = U.clamp(b.x, x + 13, x + w - 13), ty = b.below ? y : y + h, s = b.below ? -1 : 1;
      g.save();
      g.translate(tx, ty); g.scale(sc, sc); g.translate(-tx, -ty);
      g.globalAlpha = a * 0.24;
      g.fillStyle = '#000'; g.beginPath(); g.roundRect(x + 2, y + 4, w, h, 11); g.fill();
      g.globalAlpha = a * 0.97;
      g.fillStyle = b.paper; g.strokeStyle = 'rgba(20,25,35,.45)'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(x, y, w, h, 11); g.fill(); g.stroke();
      const lean = U.clamp((b.x - tx) * 0.3, -9, 9); // the tail points at the speaker
      g.beginPath(); g.moveTo(tx - 6, ty - s); g.lineTo(tx + lean, ty + 8 * s); g.lineTo(tx + 6, ty - s); g.fill(); g.beginPath(); g.moveTo(tx - 6, ty); g.lineTo(tx + lean, ty + 8 * s); g.lineTo(tx + 6, ty); g.stroke();
      g.fillStyle = '#1e2430'; b.lines.forEach((l, k) => g.fillText(l, x + w / 2, y + 5 + LINE * (k + 0.5)));
      g.restore();
    }
    g.restore();
  }

  // ------------------------------------------------------------ main loop
  // vsync-aligned loop, capped by frame skipping. (A setTimeout loop is NOT smooth on Windows: timers tick at
  // ~15.6 ms, so a 33 ms target lands on 31/47 ms and drifts against the monitor refresh = judder.)
  // The accumulator keeps the average exactly at the cap; when paused no rAF is scheduled at all (zero cost).
  // Frames land on whole vsync steps (every n-th refresh) so motion is even: 60 fps on a 144 Hz screen would
  // otherwise alternate 2- and 3-refresh frames (judder); it becomes a steady 72 (every 2nd refresh) instead.
  let last = performance.now(), prevRaf = 0, looping = false, vsync = 16.7, ticks = 0;
  const UNCAPPED = /strip=[^&]*uncapped/.test(location.search); // perf tests only (with --disable-gpu-vsync --disable-frame-rate-limit): fps = GPU throughput
  const perf = { frames: 0, draw: 0, worst: 0, t: performance.now(), raf: 0, late: 0, lastF: 0, gap: 0 };
  function loop(now) {
    if (E.paused) { looping = false; return; }
    requestAnimationFrame(loop);
    perf.raf++;
    const el = prevRaf ? Math.min(100, now - prevRaf) : vsync; prevRaf = now;
    if (el > 3) vsync += (el - vsync) * (el < vsync ? .25 : .01);   // follows the refresh period, ignores missed frames
    const interval = 1000 / Math.min(U.clamp(E.settings.fps || 30, 5, 120), (E.mode && E.mode.maxFps) || 120); // a world may cap itself
    const every = Math.max(1, Math.round(interval / vsync));
    ticks += Math.max(1, Math.round(el / vsync));
    if (ticks < every && !UNCAPPED) return;
    ticks = 0;
    const t0 = performance.now();
    if (perf.lastF) { const gap = now - perf.lastF; if (gap > interval * 1.4) perf.late++; if (gap > perf.gap) perf.gap = gap; } perf.lastF = now;
    step(now);
    const d = performance.now() - t0; perf.frames++; perf.draw += d; if (d > perf.worst) perf.worst = d;
    if (now - perf.t > (/event=/.test(location.search) ? 2000 : 5000) && window.wp && /perf=1/.test(location.search)) {
      const s = (now - perf.t) / 1000;
      wp.reportError(`perf mode=${E.modeId} fps=${(perf.frames / s).toFixed(1)} vsync=${(perf.raf / s).toFixed(0)}Hz avgDraw=${(perf.draw / perf.frames).toFixed(1)}ms worst=${perf.worst.toFixed(0)}ms late=${perf.late} gap=${perf.gap.toFixed(0)}ms${E.mode && E.mode.perfTag ? ' ' + E.mode.perfTag() : ''} size=${E.w}x${E.h}@${canvas.width} cv=${U.canvasStats()} churn=${U.churn.made}/${U.churn.resized}/${U.churn.imgdata} ops=${Object.entries(U.ops || {}).map(([k, v]) => k.replace(/^create|Gradient$/g, '') + ':' + Math.round(v / perf.frames)).join(',')} icons=${E.icons.length}`);
      perf.frames = perf.draw = perf.worst = perf.raf = perf.late = perf.gap = 0; perf.t = now; U.churn.made = U.churn.resized = U.churn.imgdata = 0; U.ops = {};
    }
  }
  E.wake = function () { if (looping || E.paused) return; looping = true; prevRaf = 0; ticks = 0; last = performance.now(); requestAnimationFrame(loop); };
  function step(now) {
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = Math.max(last, now); // rAF stamps can predate a performance.now() taken after a slow world build: never step time backwards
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
      drawBursts(dt);
      drawBubbles(dt);
      drawToast(dt);
      if (E.barBottom > 0 && !/strip=[^&]*mirror/.test(location.search)) { // mirror the band above the taskbar into the strip behind it, dimmed
        const sc = canvas.width / E.w, bh = E.barBottom;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        g.translate(0, 2 * E.h * sc); g.scale(1, -1);
        g.drawImage(canvas, 0, Math.round((E.h - bh) * sc), canvas.width, Math.round(bh * sc), 0, Math.round((E.h - bh) * sc), canvas.width, Math.round(bh * sc));
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Math.round(E.h * sc), canvas.width, canvas.height);
        g.restore();
      }
    }
    if (E.transition > 0) {
      // a world that is still being built keeps the last picture of the old one on show
      if (!(E.mode && E.mode.waiting && E.mode.waiting())) E.transition = Math.max(0, E.transition - dt / 0.85);
      const tSmooth = U.smooth(E.transition), z = 1 + (1 - tSmooth) * 0.025;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = tSmooth;
      g.translate(canvas.width / 2, canvas.height / 2); g.scale(z, z); g.translate(-canvas.width / 2, -canvas.height / 2);
      g.drawImage(snap, 0, 0, canvas.width, canvas.height); g.restore();
      if (E.transition <= 0) { snap.width = 0; snap.height = 0; } // crossfade done: drop the full-screen snapshot
    }
  }

  function applySettings(s) {
    const scaleChanged = s.scale !== E.settings.scale;
    Object.assign(E.settings, s);
    // a new language repaints the world: its signs are part of the picture
    if (Text.set(s.lang || Text.lang) && E.mode) E.modeId = null;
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
  const BIG = { ants: ['anteater'], autumn: ['storm'], cats: ['dog'], dwarf: ['troll'], graveyard: ['horseman'], pond: ['heron'], sky: ['serpent'], space: ['jelly'], zen: ['dragon'], terrarium: ['cat'],
    winter: ['yeti'], lava: ['erupt', 'golem', 'serpent'], mushroom: ['leshen'], dark: ['storm'], castle: ['dragon', 'duel', 'fireworks'], aquarium: [undefined], neon: ['hack', 'goodhack'], library: ['tome', 'ink'],
    oasis: ['skiffs', 'colossus', 'storm'], city: ['festival', 'fire'] };
  const turn = {};
  E.bigEvent = function () {
    const d = E.mode && E.mode.dbg && E.mode.dbg(), ks = BIG[E.modeId];
    if (!d || !d.summon || !ks) return;
    const i = turn[E.modeId] || 0; turn[E.modeId] = i + 1;
    d.summon(ks[i % ks.length]);
    const meta = MODE_META[E.modeId];
    E.showToast(`✨ Big Event — ${meta ? meta[1] : E.modeId}`, meta ? meta[2] : '#ffe14d', 2.4);
  };
  E.setIcons = setIcons; E.setInput = setInput; E.applySettings = applySettings; E.setMode = setMode; E.updateIcons = updateIcons;
  // test hooks (tools/tester): advance one frame by hand, read/reset perf counters, wipe icons instantly
  E.frame = (dt) => { const t0 = performance.now(); frame(dt); return performance.now() - t0; };
  E.perf = perf; E.resize = resize; E.resetIcons = () => { iconMap.clear(); E.icons = []; };
})();

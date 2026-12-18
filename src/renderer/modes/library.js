'use strict';
// Wizard's Library: a star-dome hall whose great window opens onto an endless archive. Every icon group gets its own
// holder from library-holders.js (never the same one twice, never overlapping another icon or holder),
// and now and then a forbidden tome breaks its chains, or a spilled inkwell rises, and wrecks the lot (library-events.js).
Modes.library = function (E) {
  const A = window.LibraryArt, hallArt = A.make().hall, Lib = window.LibraryHolders, Events = window.LibraryEvents;
  const YOFF = 8;                       // holder anchor sits a little below the icon centre (image above, label below)
  const QUIPS = ['Shhh. Library.', 'That book bites.', 'Not that potion!', 'Return your scrolls.', 'The owl saw that.', 'Mind the wisps.', 'Who moved my wand?'];
  let sizeKey = '', view = null, back = null, hold = null, planKey = '', planAt = -9, holders = [], avoid = [];
  // big events stay off until they match the hall (the Test Lab can still summon them)
  const AUTO_EVENTS = false;
  const [LOOP_EVENT, LOOP_AT] = (new URLSearchParams(location.search).get('event') || '').split('@');   // debug: --event=tome|ink[@sec] loops that event (or holds 4 s from sec)
  const STRIP = new Set((new URLSearchParams(location.search).get('strip') || '').split(',')); // perf tests only
  let spells = [], trail = [], trailT = 0;
  let ev = null, show = null, kind = '', next = Math.random() < .5 ? 0 : 1, nextEv = LOOP_EVENT ? 4 : 200 + Math.random() * 120, quipCool = 0;

  const free = (c) => { if (c) { c.width = 0; c.height = 0; } };
  let darkBack = null;   // the hall backdrop darkened once per event: drawn opaque, so dimming costs nothing per frame
  const dropShow = () => { if (show) show.free(); show = null; free(darkBack); darkBack = null; };
  const stopEvent = () => { dropShow(); ev = null; };
  function startEvent(k) {
    stopEvent(); if (!view) init();
    kind = k || Events.kinds[next++ % Events.kinds.length];
    show = Events.make(kind, view, holders); ev = 0;
  }
  function init() {
    dropShow();                                       // a running event carries on, rebuilt for the new size
    sizeKey = E.w + 'x' + E.h + '@' + U.bgScale;
    const s = Math.max(E.w / 1920, E.h / 1032);
    view = { s, dx: (E.w - 1920 * s) / 2, dy: E.h - 1032 * s };
    free(back); free(hold);
    back = U.cache(E.w, E.h, (g) => { g.translate(view.dx, view.dy); g.scale(view.s, view.s); hallArt.paint(g); });
    hold = null; planKey = ''; planAt = -9; holders = []; avoid = [];
  }

  // ------------------------------------------------------------ icon groups -> holders
  function axis(vals) { const s = vals.slice().sort((a, b) => a - b), out = []; for (const v of s) { const l = out[out.length - 1]; if (l && v - l.v / l.n < 30) { l.v += v; l.n++; } else out.push({ v, n: 1 }); } return out.map((a) => Math.round(a.v / a.n)); }
  const step = (v, d, lo, hi) => { const s = v.slice(1).map((a, i) => a - v[i]).sort((a, b) => a - b); return s.length ? U.clamp(s[s.length >> 1], lo, hi) : d; };
  function unit(ics) {
    const xs = axis(ics.map((i) => i.cx)), ys = axis(ics.map((i) => i.cy + YOFF)), cols = xs.length, rows = ys.length;
    const cw = step(xs, 88, 76, 124), rh = step(ys, 94, 88, 128);
    const x0 = xs[0] - 44, x1 = xs[cols - 1] + 44, top = ys[0] - 46, bot = ys[rows - 1] + 48;
    const seed = ics.slice().sort((p, q) => (p.id < q.id ? -1 : 1))[0].seed;
    return { cols, rows, cw, rh, xs, ys, x0, x1, x: (x0 + x1) / 2, y: ys[0], top, bot, seed, icons: ics.map((i) => [i.cx, i.cy + YOFF]), off: (seed % 140) / 10 };
  }
  // ------------------------------------------------------------ which holder may take which group
  // [min cols, max cols, min rows, max rows]; null = only the exact sizes it was drawn for
  const FIT = {
    1: null, 2: [1, 5, 1, 2], 3: [1, 6, 1, 3], 4: [1, 3, 1, 3], 5: [1, 3, 2, 6], 6: [1, 5, 1, 4], 7: [2, 10, 1, 2], 8: [2, 8, 1, 2], 9: [2, 10, 1, 2], 10: [1, 8, 1, 2],
    11: [2, 7, 1, 3], 12: [2, 7, 1, 2], 13: [2, 9, 1, 2], 15: [2, 7, 1, 2], 16: null, 17: [1, 5, 2, 14], 19: [1, 3, 1, 14], 20: [1, 5, 1, 14], 21: [2, 7, 1, 4], 22: null,
    23: [1, 7, 1, 6], 24: [2, 7, 1, 3], 25: [2, 6, 2, 6], 26: [2, 7, 1, 7], 27: [2, 5, 2, 4], 29: [2, 8, 1, 6], 30: [3, 5, 1, 2], 31: [1, 5, 1, 4], 32: [1, 7, 1, 7],
    33: [2, 4, 1, 2], 34: [1, 4, 2, 5], 35: [1, 3, 1, 3], 36: [2, 12, 2, 14], 37: [2, 7, 1, 2], 38: [2, 5, 2, 4], 39: [2, 6, 2, 3], 40: [2, 5, 1, 3], 41: [2, 5, 1, 2],
    42: [1, 4, 2, 14], 43: [2, 5, 1, 3],
    44: [1, 4, 1, 2], 45: [1, 4, 1, 2], 46: [1, 24, 1, 2], 47: [1, 4, 1, 2], 48: [1, 6, 1, 2], 49: [2, 24, 1, 1], 50: [1, 3, 1, 2], 51: [1, 4, 1, 1], 52: [1, 5, 1, 3], 53: [3, 10, 3, 10], 54: [2, 7, 2, 7], 55: [3, 12, 2, 8], 56: [3, 9, 2, 7], 57: [2, 8, 2, 8],
    80: [1, 2, 1, 2], 81: [1, 2, 1, 2], 82: [1, 3, 1, 1], 83: [2, 3, 1, 2], 85: [1, 3, 1, 3], 86: [1, 3, 2, 3],   // library-holders-small.js
  };
  // how far the solid paint of each piece reaches beyond its icon cells: left, right, up, down (measured)
  const REACH = {
    1: [36, 54, 110, 76], 2: [82, 82, 60, 122], 3: [94, 94, 72, 104], 4: [52, 50, 72, 62], 5: [106, 86, 142, 32], 6: [72, 54, 98, 44], 7: [100, 100, 20, 112], 8: [158, 160, 112, 132],
    9: [56, 88, 48, 60], 10: [68, 66, 26, 106], 11: [74, 78, 114, 54], 12: [80, 94, 68, 40], 13: [114, 106, 92, 94], 15: [92, 92, 94, 64], 16: [90, 66, 182, 48], 17: [50, 52, 88, 94],
    19: [128, 138, 88, 68], 20: [74, 80, 80, 90], 21: [114, 114, 122, 50], 22: [156, 82, 100, 48], 23: [132, 130, 98, 94], 24: [120, 138, 148, 52], 25: [106, 96, 112, 62],
    26: [94, 140, 86, 116], 27: [116, 70, 136, 76], 29: [76, 166, 154, 96], 30: [100, 94, 86, 106], 31: [122, 90, 140, 72], 32: [94, 138, 96, 78], 33: [122, 118, 44, 116],
    34: [112, 110, 50, 68], 35: [112, 106, 82, 90], 36: [110, 100, 140, 48], 37: [98, 96, 86, 98], 38: [228, 198, 144, 44], 39: [124, 126, 144, 52], 40: [98, 108, 82, 132],
    41: [186, 186, 106, 120], 42: [96, 108, 66, 124], 43: [188, 90, 74, 72],
    44: [70, 70, 62, 14], 45: [60, 60, 86, 54], 46: [72, 72, 30, 42], 47: [70, 66, 66, 22], 48: [62, 64, 46, 46], 49: [52, 52, 10, 40], 50: [58, 58, 52, 44], 51: [66, 66, 44, 32], 52: [22, 22, 26, 24], 53: [84, 84, 84, 84], 56: [184, 172, 82, 100], 57: [82, 82, 82, 82], 54: [48, 50, 150, 98], 55: [70, 70, 34, 186],
    80: [89, 89, 183, 106], 81: [142, 117, 155, 120], 82: [101, 92, 32, 111], 83: [103, 102, 212, 119], 85: [106, 105, 92, 147], 86: [118, 114, 58, 93],
  };
  const ODD = [29, 30];                    // made for irregular groups
  const LOOSE = [3, 6, 17, 20, 25, 26, 31, 32, 36, 44, 45, 46, 47, 50, 52]; // these also wrap a loose group by its bounding box
  const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // where the hall's floor begins under screen x
  const floorY = (x) => view.dy + (716 + Math.pow(((x - view.dx) / view.s - 960) / 960, 2) * 112) * view.s;

  function shapeCost(def, q) {
    if (q.odd && ODD.includes(def.n)) return 0;
    if (q.odd && !LOOSE.includes(def.n)) return Infinity;
    const near = Math.min(...def.shapes.filter(Array.isArray).map(([c, r]) => Math.abs(q.cols - c) + Math.abs(q.rows - r) * 1.4));
    const f = FIT[def.n];
    if (!f) return near === 0 ? 0 : Infinity;
    return q.cols >= f[0] && q.cols <= f[1] && q.rows >= f[2] && q.rows <= f[3] ? Math.min(near, 5) * .8 + (q.odd ? 1 : 0) : Infinity;
  }
  // best piece for a group that stays off every other icon and holder; null if none can
  function pick(q, others, taken, used, keep) {
    let best = null;
    for (const def of Lib.list) {
      const again = used.get(def.n) || 0;
      if (again && !def.repeat) continue;              // only the small open-air pieces may come back (re-coloured), and only when needed
      const cost0 = shapeCost(def, q); if (cost0 === Infinity) continue;
      const cost = cost0 + again * 6 + (def.last ? 8 : 0);  // the bell jar only when nothing else fits
      const [l, r, u, d] = REACH[def.n];
      for (const k of def.small ? [1, .86, .74, .62, .52] : [1, .86, .74, .62]) {
        const onFloor = def.where !== 'float' && q.bot + d * k <= E.h + 10 && q.bot + d * k >= floorY(q.x) + 24;
        if (def.where === 'floor' && !onFloor) continue;
        const x0 = q.x0 - l * k, x1 = q.x1 + r * k, y0 = q.top - u * k, y1 = q.bot + d * k;
        // side and top props may leave the screen a little, since icons often hug the edges
        const out = [-x0, x1 - E.w, (E.safeTop || 0) - y0, y1 - E.h];
        if (out[0] > 90 || out[1] > 90 || out[2] > (q.rows >= 4 ? 120 : 80) || out[3] > (onFloor ? 10 : def.small ? 64 : 36)) continue;
        if (others.some(([x, y]) => x + 36 > x0 && x - 36 < x1 && y + 36 > y0 && y - 30 < y1)) continue;
        if (taken.some(([a, b, c, e]) => x0 < c - 6 && x1 > a + 6 && y0 < e - 6 && y1 > b + 6)) continue;
        // leave every other group room for at least a bell jar
        if (def.n !== 52 && keep.some(([a, b, c, e]) => x0 < c && x1 > a && y0 < e && y1 > b)) continue;
        const score = cost + out.reduce((s, v, i) => s + Math.max(0, v) / (i === 2 ? 60 : 25), 0) +   // a little cropped at the top edge is fine
           (1 - k) * 10 + rnd(q.seed % 997, def.n) * 3.5 + (!onFloor && q.low ? 3 : 0);
        if (!best || score < best.score) best = { def, k, score, float: !onFloor, rect: [x0, y0, x1, y1] };
      }
    }
    return best;
  }
  // the piece's own coordinates: drawn at scale k about the middle of its group
  function boxFor(q, k, float) {
    const ax = q.x, ay = (q.top + q.bot) / 2, X = (v) => ax + (v - ax) / k, Y = (v) => ay + (v - ay) / k;
    const box = { cols: q.cols, rows: q.rows, cw: q.cw / k, rh: q.rh / k, float, icons: q.icons.map(([x, y]) => [X(x), Y(y)]), x0: X(q.x0), x1: X(q.x1), x: X(q.x), y: Y(q.y), top: Y(q.top), bot: Y(q.bot) };
    return { box, ax, ay, k };
  }
  function makePlan() {
    const live = E.icons.filter((i) => i.grow > 0.05), groups = [];
    for (const ics of U.clusters(live, 135).map((c) => c.icons)) {
      const q = unit(ics), near = (v, a) => Math.min(...v.map((b) => Math.abs(a - b)));
      // a cluster stays one group even when it is ragged: splitting it would put a mark around every icon
      q.odd = !(ics.length === 1 || (ics.every((i) => near(q.xs, i.cx) < 16 && near(q.ys, i.cy + YOFF) < 16) && ics.length / (q.cols * q.rows) >= 0.55));
      groups.push({ q, ics });
    }
    groups.sort((a, b) => b.ics.length - a.ics.length || a.q.seed - b.q.seed);
    const taken = [], used = new Map(), room = new Map(groups.map(({ q }) => [q, [q.x0 - 24, q.top - 28, q.x1 + 24, q.bot + 26]]));
    holders = groups.map(({ q, ics }) => {
      const mine = new Set(ics), others = live.filter((i) => !mine.has(i)).map((i) => [i.cx, i.cy + YOFF]);
      q.low = q.bot + 140 >= floorY(q.x) && E.h - q.bot < 240;
      const best = pick(q, others, taken, used, groups.filter((o) => o.q !== q && !o.q.rect).map((o) => room.get(o.q)));
      const rect = best ? best.rect : [q.x0 - 14, q.top - 14, q.x1 + 14, q.bot + 14];
      taken.push(rect);
      const again = best ? used.get(best.def.n) || 0 : 0;
      if (best) used.set(best.def.n, again + 1);
      q.piece = Object.assign(boxFor(q, best ? best.k : 1, best ? best.float : true), { def: best && best.def, seed: 101 + (best ? best.def.n * 77 + again * 1013 : Math.floor(q.seed) % 500) });
      q.floating = best ? best.float : true;
      q.rect = rect;
      q.fam = q.kind = 'holder';
      q.ground = q.floating ? q.bot + 70 : Math.max(q.bot + 30, rect[3] - 6);
      return q;
    }).sort((a, b) => a.bot - b.bot);
    // the hall's own props keep clear of these (design coordinates)
    const back_ = (x, y) => [(x - view.dx) / view.s, (y - view.dy) / view.s];
    avoid = holders.map((h) => {
      const [x0, top] = back_(h.x0, h.top), [x1, bot] = back_(h.x1, h.bot);
      const [ex0, ey0] = back_(h.rect[0], h.rect[1]), [ex1, ey1] = back_(h.rect[2], h.floating ? h.rect[3] : E.h);
      return { x0, x1, top, bot, ext: [ex0, ey0, ex1, ey1], icons: h.icons.map(([x, y]) => back_(x, y)), name: h.piece.def ? h.piece.def.name : null };
    });
    free(hold);
    hold = holders.length ? U.cache(E.w, E.h, (g) => { for (const h of holders) if (h.piece.def) { try { Lib.base(g, h.piece); } catch (e) { h.broken = true; console.error('library holder ' + (h.piece.def.n || '') + ' ' + (h.piece.def.name || '') + ' failed: ' + (e && e.stack || e)); } } }) : null;
  }
  function update(dt) {
    if (sizeKey !== E.w + 'x' + E.h + '@' + U.bgScale) init();
    quipCool -= dt;
    for (let i = spells.length - 1; i >= 0; i--) if ((spells[i].t += dt) > 4.4) spells.splice(i, 1);
    const m = E.mouse; for (let i = trail.length - 1; i >= 0; i--) if ((trail[i].t += dt) > .55) trail.splice(i, 1);
    if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 90 && (trailT -= dt) <= 0 && trail.length < 14) { trailT = .04; const a = Math.random() * U.TAU; trail.push({ x: m.x, y: m.y, t: 0, dx: Math.cos(a), dy: Math.sin(a) }); }
    const key = E.icons.filter((i) => i.grow > 0.05).map((i) => Math.round(i.cx / 4) + ',' + Math.round(i.cy / 4)).sort().join(';');
    if (key !== planKey && E.time - planAt > 0.4) { planAt = E.time; planKey = key; makePlan(); }
    if (ev !== null && !show && view) show = Events.make(kind, view, holders);
    if (show && !darkBack && back) { const tint = show.kind === 'ink' ? '#08031a' : '#14062c'; darkBack = U.cache(E.w, E.h, (q) => { q.drawImage(back, 0, 0, E.w, E.h); q.globalAlpha = .43; q.fillStyle = tint; q.fillRect(0, 0, E.w, E.h); }); const sc = document.createElement('canvas'); sc.width = sc.height = 4; const sq = sc.getContext('2d'); sq.drawImage(darkBack, 0, 0, 4, 4); sq.getImageData(0, 0, 1, 1); return; }
    const ready = !show || show.prep();               // a new event paints its images over a few frames first
    if (ev !== null) { if (ready && LOOP_AT && (ev < +LOOP_AT || ev > +LOOP_AT + 4)) ev = +LOOP_AT; if (ready) { ev += dt; if (ev >= Events.LEN) { stopEvent(); nextEv = LOOP_EVENT ? 3 : 300 + Math.random() * 180; } } } else if ((AUTO_EVENTS || LOOP_EVENT) && (nextEv -= dt) <= 0) startEvent(LOOP_EVENT || undefined);
  }
  // the hall: cached backdrop, then its moving parts (and big events) straight on top, every frame
  const live = () => (show && show.ready ? show : null);
  function paintHall(g, t) {
    // during an event the hall is the pre-darkened backdrop, drawn opaque (any translucent full-screen pass halved the fps)
    const dk = live() && darkBack ? live().dimOf(ev) : 0;
    if (dk > .995) g.drawImage(darkBack, 0, 0, E.w, E.h);
    else if (!STRIP.has('back')) { g.drawImage(back, 0, 0, E.w, E.h); if (dk > .005) { g.globalAlpha = dk; g.drawImage(darkBack, 0, 0, E.w, E.h); g.globalAlpha = 1; } }
    g.save(); g.translate(view.dx, view.dy); g.scale(view.s, view.s);
    if (!STRIP.has('dyn')) hallArt.dyn(g, t, live() ? show.gone(ev) : null);
    if ((ev === null || ev < 3 || ev > 56) && !STRIP.has('life')) { A.life(g, t, avoid); for (const q of A.takeSay()) if (quipCool <= 0) { quipCool = 6; E.say(q.x * view.s + view.dx, q.y * view.s + view.dy, q.text, 3); } }
    if (live()) show.back(g, holders, ev, t);
    g.restore();
  }
  function draw(g) {
    if (!view) init();
    const t = E.time + 20;
    paintHall(g, t);
    if (live()) show.mid(g, holders, ev, t);
    if (hold && !STRIP.has('hold')) g.drawImage(hold, 0, 0, E.w, E.h);
    // moving parts straight onto the screen: a separate canvas per piece cost a GPU render pass each (halved the fps)
    if (!STRIP.has('holders')) for (const h of holders) { if (h.broken) continue; g.save(); try { if (h.piece.def) Lib.life(g, h.piece, t); else Lib.veil(g, h.piece, t); } catch (e) { h.broken = true; console.error('library holder life failed: ' + (e && e.stack || e)); } finally { g.restore(); } }
    if (live()) show.front(g, holders, ev, t, E.icons);
    for (const s of spells) A.spell(g, s, t, E.icons);
    const m = E.mouse;
    if (m.power > 0.05 && !U.onIcon(E.icons, m.x, m.y, 0)) A.cursor(g, m.x, m.y, t, m.power, trail);
  }
  // click = a spell: a ring of gold, and a few books wake up, flap round the spot and fly off to their shelves
  function click(x, y) {
    if (U.onIcon(E.icons, x, y, 0)) return; // selecting an icon stays quiet
    spells.push({ x, y, t: 0, books: A.spellBooks(4 + ((Math.random() * 3) | 0)) }); if (spells.length > 3) spells.shift();
    if (quipCool <= 0 && Math.random() < .4) { quipCool = 8; E.say(x, y - 70, U.pick(QUIPS), 2.5); }
  }

  return {
maxFps: 120, superScale: 1.1, perfTag: () => (ev === null ? 'ev=-' : 'ev=' + ev.toFixed(0)), update, draw, click, resize() { init(); },
    dbg: () => ({ plan: holders.map((h) => ({ type: h.piece.def ? h.piece.def.n + ' ' + h.piece.def.name : 'veil', c: h.cols, r: h.rows, k: h.piece.k, floating: h.floating, rect: h.rect.map(Math.round) })), event: ev, summon(k) { if (Events.kinds.includes(k)) startEvent(k); else if (k === 'breach') startEvent(); else if (typeof k === 'string' && k.startsWith('at')) { if (!show) startEvent(); ev = +k.slice(2); } } }),
    dispose() { stopEvent(); free(back); free(hold); },
  };
};

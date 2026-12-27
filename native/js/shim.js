'use strict';
// The slice of the browser that the worlds use, on top of the Rust host.
// Canvas calls do not cross into Rust one by one: they are written as numbers into one shared command buffer and
// replayed by src/canvas.rs when the frame ends (or when something has to be read back). All canvases share that one
// stream, so the order of draws between canvases is exactly the order the world made them in.
(function () {
  const W = globalThis;
  W.window = W; W.self = W;
  const host = W.__host; delete W.__host;
  const F = new Float32Array(host.buffer), I = new Int32Array(host.buffer), CAP = F.length - 4096, PART = 1 << 18;
  let p = 0, cur = 0;
  const flush = () => { if (p) { const n = p; p = 0; host.flush(n); } };
  host.takeCommands = () => { const n = p; p = 0; return n; };

  // ------------------------------------------------------------------ colours -> 0xAARRGGBB (as int32)
  const NAMED = { transparent: 0, black: 0xff000000, white: 0xffffffff, red: 0xffff0000, green: 0xff008000, blue: 0xff0000ff, yellow: 0xffffff00, orange: 0xffffa500, gray: 0xff808080, grey: 0xff808080, silver: 0xffc0c0c0, gold: 0xffffd700, cyan: 0xff00ffff, aqua: 0xff00ffff, magenta: 0xffff00ff, fuchsia: 0xffff00ff, pink: 0xffffc0cb, purple: 0xff800080, brown: 0xffa52a2a, navy: 0xff000080, teal: 0xff008080, lime: 0xff00ff00, maroon: 0xff800000, olive: 0xff808000, crimson: 0xffdc143c, tomato: 0xffff6347, coral: 0xffff7f50, salmon: 0xfffa8072, khaki: 0xfff0e68c, violet: 0xffee82ee, indigo: 0xff4b0082, beige: 0xfff5f5dc, ivory: 0xfffffff0, tan: 0xffd2b48c, skyblue: 0xff87ceeb, darkred: 0xff8b0000, darkgreen: 0xff006400, darkblue: 0xff00008b, lightblue: 0xffadd8e6, lightgreen: 0xff90ee90, lightgray: 0xffd3d3d3, darkgray: 0xffa9a9a9, whitesmoke: 0xfff5f5f5 };
  const byte = (v) => (v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v));
  const pack = (r, g, b, a) => (byte(a * 255) << 24) | (byte(r) << 16) | (byte(g) << 8) | byte(b);
  function parseColor(s) {
    s = s.trim();
    if (s.charCodeAt(0) === 35) {
      const n = s.length - 1, v = parseInt(s.slice(1), 16);
      if (v !== v || /[^0-9a-f]/i.test(s.slice(1))) return null;
      if (n === 6) return (0xff000000 | v) | 0;
      if (n === 3) return (0xff000000 | ((v >> 8) * 17 << 16) | ((v >> 4 & 15) * 17 << 8) | (v & 15) * 17) | 0;
      if (n === 8) return ((v & 255) << 24) | ((v / 256) & 0xffffff);
      if (n === 4) return ((v & 15) * 17 << 24) | ((v >> 12) * 17 << 16) | ((v >> 8 & 15) * 17 << 8) | (v >> 4 & 15) * 17;
      return null;
    }
    const m = /^(rgb|hsl)a?\(([^)]*)\)$/i.exec(s);
    if (m) {
      const q = m[2].split(/[\s,\/]+/).filter((x) => x !== '');
      if (q.length < 3) return null;
      const num = (t, full) => { const v = parseFloat(t); return t.endsWith('%') ? v / 100 * full : v; };
      const a = q.length > 3 ? num(q[3], 1) : 1;
      let r, g, b;
      if (m[1].toLowerCase() === 'rgb') { r = num(q[0], 255); g = num(q[1], 255); b = num(q[2], 255); }
      else {
        const h = ((parseFloat(q[0]) % 360) + 360) % 360, S = Math.min(1, Math.max(0, parseFloat(q[1]) / 100)), L = Math.min(1, Math.max(0, parseFloat(q[2]) / 100)), k = S * Math.min(L, 1 - L);
        const f = (n) => { const t = (n + h / 30) % 12; return (L - k * Math.max(-1, Math.min(t - 3, 9 - t, 1))) * 255; };
        r = f(0); g = f(8); b = f(4);
      }
      if (r !== r || g !== g || b !== b || a !== a) return null; // like the browser: a colour it can't read is ignored
      return pack(r, g, b, a);
    }
    const v = NAMED[s.toLowerCase()];
    return v === undefined ? null : v | 0;
  }
  let colours = new Map();
  function colour(s) {
    let v = colours.get(s);
    if (v === undefined) { if (colours.size > 6000) colours = new Map(); v = parseColor(s); colours.set(s, v); }
    return v;
  }
  function colourText(v) {
    const a = v >>> 24, r = v >> 16 & 255, g = v >> 8 & 255, b = v & 255;
    return a === 255 ? '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1) : `rgba(${r}, ${g}, ${b}, ${Math.round(a / 255 * 1000) / 1000})`;
  }

  class CanvasGradient {
    constructor(kind, a, b, c, d, e, f) { this.k = kind; this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = f; this.s = []; }
    addColorStop(o, c) {
      if (!(o >= 0 && o <= 1)) throw new Error('addColorStop: offset ' + o + ' is out of range');
      const v = colour(String(c)); if (v === null) throw new Error('addColorStop: bad colour ' + c);
      const s = this.s; let i = s.length; while (i > 0 && s[i - 2] > o) i -= 2; // stops stay sorted, later ones after equal ones
      if (i === s.length) s.push(o, v); else s.splice(i, 0, o, v);
    }
  }

  // ------------------------------------------------------------------ objects living in Rust are freed with their JS side
  let nextId = 2, nextPath = 1;
  const gone = new FinalizationRegistry((id) => { if (p > PART) flush(); if (id > 0) { I[p++] = 2; I[p++] = id; I[p++] = 0; I[p++] = 0; I[p++] = 0; if (cur === id) cur = 0; } else { I[p++] = 71; I[p++] = -id; } });

  // ------------------------------------------------------------------ Path2D
  class Path2D {
    constructor(d) { this.id = 0; this.v = []; this.dirty = true; this.svg = null; if (typeof d === 'string') this.svg = d; else if (d instanceof Path2D) this.addPath(d); }
    moveTo(x, y) { this.v.push(31, x, y); this.dirty = true; }
    lineTo(x, y) { this.v.push(32, x, y); this.dirty = true; }
    quadraticCurveTo(a, b, x, y) { this.v.push(33, a, b, x, y); this.dirty = true; }
    bezierCurveTo(a, b, c, d, x, y) { this.v.push(34, a, b, c, d, x, y); this.dirty = true; }
    closePath() { this.v.push(35); this.dirty = true; }
    arc(x, y, r, a0, a1, ccw) { this.v.push(37, x, y, r, r, 0, a0, a1, ccw ? 1 : 0); this.dirty = true; }
    ellipse(x, y, rx, ry, rot, a0, a1, ccw) { this.v.push(37, x, y, rx, ry, rot, a0, a1, ccw ? 1 : 0); this.dirty = true; }
    rect(x, y, w, h) { this.v.push(38, x, y, w, h); this.dirty = true; }
    roundRect(x, y, w, h, r) { const q = radii(r); this.v.push(39, x, y, w, h, q[0], q[1], q[2], q[3]); this.dirty = true; }
    arcTo(a, b, c, d, r) { this.v.push(40, a, b, c, d, r); this.dirty = true; }
    addPath(o, m) { sendPath(o); this.v.push(41, o.id, m ? m.a : 1, m ? m.b : 0, m ? m.c : 0, m ? m.d : 1, m ? m.e : 0, m ? m.f : 0); (this.keep || (this.keep = [])).push(o); this.dirty = true; }
  }
  function sendPath(o) {
    if (!o.dirty) return;
    if (!o.id) { o.id = nextPath++; gone.register(o, -o.id); }
    const n = o.v.length;
    if (o.svg !== null) host.svgPath(o.id, o.svg);
    if (p + n + 8 > CAP) flush();
    I[p++] = 70; I[p++] = o.id; I[p++] = o.svg !== null ? 1 : 0; I[p++] = n;
    if (p + n > CAP) throw new Error('Path2D too long');
    for (let i = 0; i < n; i++) F[p++] = o.v[i];
    o.dirty = false;
  }
  const R4 = [0, 0, 0, 0];
  function radii(r) {
    if (typeof r === 'number') { R4[0] = R4[1] = R4[2] = R4[3] = r; return R4; }
    if (r === undefined || r === null) { R4[0] = R4[1] = R4[2] = R4[3] = 0; return R4; }
    const v = (q) => (typeof q === 'number' ? q : q.x), n = r.length;
    R4[0] = v(r[0]); R4[1] = n > 1 ? v(r[1]) : R4[0]; R4[2] = n > 2 ? v(r[2]) : R4[0]; R4[3] = n > 3 ? v(r[3]) : R4[1];
    return R4;
  }

  // ------------------------------------------------------------------ 2D context
  const COMP = { 'source-over': 0, lighter: 1, 'source-atop': 2, 'destination-out': 3, 'source-in': 4, multiply: 5, screen: 6, 'destination-in': 7, copy: 8, 'destination-over': 9, 'source-out': 10, 'destination-atop': 11, xor: 12, overlay: 13, darken: 14, lighten: 15, 'color-dodge': 16, 'color-burn': 17, 'hard-light': 18, 'soft-light': 19, difference: 20, exclusion: 21, hue: 22, saturation: 23, color: 24, luminosity: 25 };
  const CAPS = { butt: 0, round: 1, square: 2 }, JOINS = { miter: 0, round: 1, bevel: 2 };
  const ALIGN = { start: 0, left: 0, center: 1, right: 2, end: 2 }, BASE = { alphabetic: 0, top: 1, hanging: 2, middle: 3, ideographic: 4, bottom: 5 };
  const QUAL = { low: 0, medium: 1, high: 2 };
  const DEFAULT_FONT = '10px sans-serif';
  const fonts = new Map(); // css font -> host id
  const fontId = (s) => { let i = fonts.get(s); if (i === undefined) { i = host.font(s); fonts.set(s, i); } return i; };
  let texts = new Map(), measured = new Map();
  const textId = (s) => { let i = texts.get(s); if (i === undefined) { if (texts.size > 2000) { flush(); host.clearTexts(); texts = new Map(); } i = host.text(s); texts.set(s, i); } return i; };

  // everything save()/restore() keeps, except the transform and clip (those live in Skia)
  class St {
    constructor() { this.reset(); }
    reset() { this.fs = '#000000'; this.fv = -16777216; this.ss = '#000000'; this.sv = -16777216; this.al = 1; this.gco = 'source-over'; this.lw = 1; this.cap = 'butt'; this.join = 'miter'; this.ml = 10; this.dash = NODASH; this.doff = 0; this.sm = true; this.q = 'low'; this.flt = 'none'; this.font = DEFAULT_FONT; this.ta = 'start'; this.tb = 'alphabetic'; }
    copy(o) { this.fs = o.fs; this.fv = o.fv; this.ss = o.ss; this.sv = o.sv; this.al = o.al; this.gco = o.gco; this.lw = o.lw; this.cap = o.cap; this.join = o.join; this.ml = o.ml; this.dash = o.dash; this.doff = o.doff; this.sm = o.sm; this.q = o.q; this.flt = o.flt; this.font = o.font; this.ta = o.ta; this.tb = o.tb; }
  }
  const NODASH = [];

  class CanvasRenderingContext2D {
    constructor(canvas) { this.canvas = canvas; this._c = canvas._id; this._s = new St(); this._k = []; this._n = 0; }
    _reset() { this._s.reset(); this._n = 0; }

    save() { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 3; const k = this._k; let t = k[this._n]; if (!t) t = k[this._n] = new St(); t.copy(this._s); this._n++; }
    restore() { if (!this._n) return; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 4; const t = this._k[--this._n]; this._k[this._n] = this._s; this._s = t; }
    translate(x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 7; F[p + 1] = x; F[p + 2] = y; p += 3; }
    scale(x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 8; F[p + 1] = x; F[p + 2] = y; p += 3; }
    rotate(a) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 9; F[p + 1] = a % 6.283185307179586; p += 2; }
    transform(a, b, c, d, e, f) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 5; F[p + 1] = a; F[p + 2] = b; F[p + 3] = c; F[p + 4] = d; F[p + 5] = e; F[p + 6] = f; p += 7; }
    setTransform(a, b, c, d, e, f) {
      if (typeof a === 'object' && a) { f = a.f; e = a.e; d = a.d; c = a.c; b = a.b; a = a.a; } else if (a === undefined) { a = d = 1; b = c = e = f = 0; }
      if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 6; F[p + 1] = a; F[p + 2] = b; F[p + 3] = c; F[p + 4] = d; F[p + 5] = e; F[p + 6] = f; p += 7;
    }
    resetTransform() { this.setTransform(1, 0, 0, 1, 0, 0); }
    getTransform() { if (p > PART) flush(); if (cur !== this._c) aim(this); flush(); const m = host.getTransform(this._c); return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5], is2D: true }; }

    get fillStyle() { const v = this._s.fs; return typeof v === 'string' ? colourText(this._s.fv) : v; }
    set fillStyle(v) {
      const s = this._s;
      if (typeof v === 'string') { if (v === s.fs) return; const c = colour(v); if (c === null) return; s.fs = v; s.fv = c; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 10; I[p++] = c; }
      else if (v instanceof CanvasGradient) { s.fs = v; grad(this, 12, v); }
    }
    get strokeStyle() { const v = this._s.ss; return typeof v === 'string' ? colourText(this._s.sv) : v; }
    set strokeStyle(v) {
      const s = this._s;
      if (typeof v === 'string') { if (v === s.ss) return; const c = colour(v); if (c === null) return; s.ss = v; s.sv = c; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 11; I[p++] = c; }
      else if (v instanceof CanvasGradient) { s.ss = v; grad(this, 13, v); }
    }
    get globalAlpha() { return this._s.al; }
    set globalAlpha(v) { v = +v; if (!(v >= 0 && v <= 1) || v === this._s.al) return; this._s.al = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 14; F[p + 1] = v; p += 2; }
    get globalCompositeOperation() { return this._s.gco; }
    set globalCompositeOperation(v) { if (v === this._s.gco) return; const c = COMP[v]; if (c === undefined) return; this._s.gco = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 15; I[p++] = c; }
    get lineWidth() { return this._s.lw; }
    set lineWidth(v) { v = +v; if (!(v > 0 && v < Infinity) || v === this._s.lw) return; this._s.lw = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 16; F[p + 1] = v; p += 2; }
    get lineCap() { return this._s.cap; }
    set lineCap(v) { if (v === this._s.cap) return; const c = CAPS[v]; if (c === undefined) return; this._s.cap = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 17; I[p++] = c; }
    get lineJoin() { return this._s.join; }
    set lineJoin(v) { if (v === this._s.join) return; const c = JOINS[v]; if (c === undefined) return; this._s.join = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 18; I[p++] = c; }
    get miterLimit() { return this._s.ml; }
    set miterLimit(v) { v = +v; if (!(v > 0) || v === this._s.ml) return; this._s.ml = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 19; F[p + 1] = v; p += 2; }
    getLineDash() { return this._s.dash.slice(); }
    setLineDash(d) {
      const n = d.length; if (!n && !this._s.dash.length) return;
      for (let i = 0; i < n; i++) if (!(d[i] >= 0)) return;
      const q = n & 1 ? [...d, ...d] : [...d]; this._s.dash = q;
      if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 20; I[p++] = q.length; for (let i = 0; i < q.length; i++) F[p++] = q[i];
    }
    get lineDashOffset() { return this._s.doff; }
    set lineDashOffset(v) { v = +v; if (v !== v || v === this._s.doff) return; this._s.doff = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 21; F[p + 1] = v; p += 2; }
    get imageSmoothingEnabled() { return this._s.sm; }
    set imageSmoothingEnabled(v) { v = !!v; if (v === this._s.sm) return; this._s.sm = v; this._smooth(); }
    get imageSmoothingQuality() { return this._s.q; }
    set imageSmoothingQuality(v) { if (v === this._s.q || QUAL[v] === undefined) return; this._s.q = v; this._smooth(); }
    _smooth() { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 22; I[p++] = this._s.sm ? 1 + QUAL[this._s.q] : 0; }
    get filter() { return this._s.flt; }
    set filter(v) {
      if (v === this._s.flt) return;
      let kind = 0, m, arg = 0, mat = null;
      if (v === 'none' || v === '') v = 'none';
      else if ((m = /^blur\(([\d.]+)px\)$/.exec(v))) { kind = 1; arg = +m[1]; }
      else if ((m = /^url\(#(.+)\)$/.exec(v)) && litFilters.has(m[1])) { kind = 2; mat = litFilters.get(m[1]); }
      else { host.log('canvas filter not supported: ' + v); return; }
      this._s.flt = v; if (p > PART) flush(); if (cur !== this._c) aim(this);
      I[p++] = 23; I[p++] = kind; F[p++] = arg; for (let i = 0; i < 20; i++) F[p++] = mat ? mat[i] : 0;
    }
    get font() { return this._s.font; }
    set font(v) { if (v === this._s.font) return; const i = fontId(v); if (i < 0) return; this._s.font = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 24; I[p++] = i; }
    get textAlign() { return this._s.ta; }
    set textAlign(v) { if (v === this._s.ta) return; const c = ALIGN[v]; if (c === undefined) return; this._s.ta = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 25; I[p++] = c; }
    get textBaseline() { return this._s.tb; }
    set textBaseline(v) { if (v === this._s.tb) return; const c = BASE[v]; if (c === undefined) return; this._s.tb = v; if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 26; I[p++] = c; }

    beginPath() { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 30; }
    moveTo(x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 31; F[p + 1] = x; F[p + 2] = y; p += 3; }
    lineTo(x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 32; F[p + 1] = x; F[p + 2] = y; p += 3; }
    quadraticCurveTo(a, b, x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 33; F[p + 1] = a; F[p + 2] = b; F[p + 3] = x; F[p + 4] = y; p += 5; }
    bezierCurveTo(a, b, c, d, x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 34; F[p + 1] = a; F[p + 2] = b; F[p + 3] = c; F[p + 4] = d; F[p + 5] = x; F[p + 6] = y; p += 7; }
    closePath() { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 35; }
    arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
    ellipse(x, y, rx, ry, rot, a0, a1, ccw) {
      if (rx < 0 || ry < 0) throw new Error('ellipse: negative radius ' + rx + ', ' + ry);
      if (p > PART) flush(); if (cur !== this._c) aim(this);
      I[p] = 37; F[p + 1] = x; F[p + 2] = y; F[p + 3] = rx; F[p + 4] = ry; F[p + 5] = rot; F[p + 6] = a0; F[p + 7] = a1; F[p + 8] = ccw ? 1 : 0; p += 9;
    }
    rect(x, y, w, h) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 38; F[p + 1] = x; F[p + 2] = y; F[p + 3] = w; F[p + 4] = h; p += 5; }
    roundRect(x, y, w, h, r) { const q = radii(r); if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 39; F[p + 1] = x; F[p + 2] = y; F[p + 3] = w; F[p + 4] = h; F[p + 5] = q[0]; F[p + 6] = q[1]; F[p + 7] = q[2]; F[p + 8] = q[3]; p += 9; }
    arcTo(a, b, c, d, r) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 40; F[p + 1] = a; F[p + 2] = b; F[p + 3] = c; F[p + 4] = d; F[p + 5] = r; p += 6; }

    fill(a, b) { this._area(50, a, b); }
    clip(a, b) { this._area(52, a, b); }
    _area(op, a, b) {
      if (a instanceof Path2D) { sendPath(a); if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = op + 3; I[p++] = a.id; I[p++] = b === 'evenodd' ? 1 : 0; }
      else { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = op; I[p++] = a === 'evenodd' ? 1 : 0; }
    }
    stroke(a) {
      if (a instanceof Path2D) { sendPath(a); if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 54; I[p++] = a.id; }
      else { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p++] = 51; }
    }
    fillRect(x, y, w, h) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 60; F[p + 1] = x; F[p + 2] = y; F[p + 3] = w; F[p + 4] = h; p += 5; }
    strokeRect(x, y, w, h) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 61; F[p + 1] = x; F[p + 2] = y; F[p + 3] = w; F[p + 4] = h; p += 5; }
    clearRect(x, y, w, h) { if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 62; F[p + 1] = x; F[p + 2] = y; F[p + 3] = w; F[p + 4] = h; p += 5; }
    drawImage(im, a, b, c, d, e, f, g, h) {
      if (!im || !im._id) throw new TypeError('drawImage: not a canvas');
      const iw = im._w, ih = im._h; if (!iw || !ih) throw new Error('drawImage: the source canvas has no size');
      if (p > PART) flush(); if (cur !== this._c) aim(this);
      I[p] = 63; I[p + 1] = im._id;
      if (e !== undefined) { F[p + 2] = a; F[p + 3] = b; F[p + 4] = c; F[p + 5] = d; F[p + 6] = e; F[p + 7] = f; F[p + 8] = g; F[p + 9] = h; }
      else { F[p + 2] = 0; F[p + 3] = 0; F[p + 4] = iw; F[p + 5] = ih; F[p + 6] = a; F[p + 7] = b; F[p + 8] = c === undefined ? iw : c; F[p + 9] = d === undefined ? ih : d; }
      p += 10;
    }
    // not in browsers: many pieces of one canvas in one go. d holds nine numbers for each of the n pieces:
    // x, y, w, h in the source, then cos * scale, sin * scale, the place of its top left corner, opacity
    sprites(im, d, n) {
      if (!n || !im._w || !im._h) return; const l = n * 9; if (p > PART || p + l + 8 > CAP) flush(); if (cur !== this._c) aim(this);
      I[p] = 65; I[p + 1] = im._id; I[p + 2] = n; F.set(l === d.length ? d : d.subarray(0, l), p + 3); p += 3 + l;
    }
    fillText(s, x, y, mw) { this._text(0, s, x, y, mw); }
    strokeText(s, x, y, mw) { this._text(1, s, x, y, mw); }
    _text(k, s, x, y, mw) { s = String(s); if (!s) return; const i = textId(s); if (p > PART) flush(); if (cur !== this._c) aim(this); I[p] = 64; I[p + 1] = i; I[p + 2] = k; F[p + 3] = x; F[p + 4] = y; F[p + 5] = mw === undefined ? 0 : mw; p += 6; }
    measureText(s) {
      s = String(s); const f = this._s.font, key = f + '\n' + s; let w = measured.get(key);
      if (w === undefined) { if (measured.size > 2000) measured = new Map(); w = host.measure(fontId(f), s); measured.set(key, w); }
      return { width: w[0], actualBoundingBoxAscent: w[1], actualBoundingBoxDescent: w[2], fontBoundingBoxAscent: w[1], fontBoundingBoxDescent: w[2], actualBoundingBoxLeft: 0, actualBoundingBoxRight: w[0] };
    }

    createLinearGradient(a, b, c, d) { return new CanvasGradient(0, fin(a), fin(b), 0, fin(c), fin(d), 0); }
    createRadialGradient(a, b, r0, c, d, r1) { if (r0 < 0 || r1 < 0) throw new Error('createRadialGradient: negative radius'); return new CanvasGradient(1, fin(a), fin(b), fin(r0), fin(c), fin(d), fin(r1)); }

    createImageData(w, h) { if (typeof w === 'object') { h = w.height; w = w.width; } return new ImageData(Math.abs(w | 0), Math.abs(h | 0)); }
    getImageData(x, y, w, h) { if (p > PART) flush(); if (cur !== this._c) aim(this); flush(); return new ImageData(new Uint8ClampedArray(host.read(this._c, x | 0, y | 0, w | 0, h | 0)), w | 0, h | 0); }
    putImageData(im, x, y) { if (p > PART) flush(); if (cur !== this._c) aim(this); flush(); host.write(this._c, im.data, im.width, im.height, x | 0, y | 0); }
    getContextAttributes() { return { alpha: true }; }
  }
  const fin = (v) => { v = +v; if (v - v !== 0) throw new TypeError('gradient: non-finite value'); return v; };
  // make this context's canvas the one being drawn on
  function aim(c) { const v = c.canvas; cur = c._c; I[p++] = 1; I[p++] = cur; I[p++] = v._w; I[p++] = v._h; I[p++] = v._soft ? 1 : 0; }
  function grad(c, op, v) {
    const s = v.s, n = s.length; if (p + n + 16 > CAP) flush(); if (cur !== c._c) aim(c);
    I[p] = op; I[p + 1] = v.k; F[p + 2] = v.a; F[p + 3] = v.b; F[p + 4] = v.c; F[p + 5] = v.d; F[p + 6] = v.e; F[p + 7] = v.f; I[p + 8] = n / 2; p += 9;
    for (let i = 0; i < n; i += 2) { F[p++] = s[i]; I[p++] = s[i + 1]; }
  }

  class ImageData {
    constructor(a, b, c) { if (typeof a === 'number') { this.width = a; this.height = b; this.data = new Uint8ClampedArray(a * b * 4); } else { this.data = a; this.width = b; this.height = c === undefined ? a.length / 4 / b : c; } }
  }

  // ------------------------------------------------------------------ elements
  class HTMLElement { constructor(tag) { this.tagName = tag.toUpperCase(); this.style = {}; this.innerHTML = ''; } appendChild(e) { return e; } remove() {} addEventListener() {} }
  class HTMLCanvasElement extends HTMLElement {
    constructor(id) { super('canvas'); this._id = id || nextId++; this._w = 300; this._h = 150; this._g = null; this._soft = false; if (this._id !== 1) gone.register(this, this._id); }
    get width() { return this._w; }
    set width(v) { this._w = Math.max(0, Math.min(16384, v | 0)); this._sized(); }
    get height() { return this._h; }
    set height(v) { this._h = Math.max(0, Math.min(16384, v | 0)); this._sized(); }
    // setting either side wipes the canvas and its state, as in the browser
    _sized() { if (this._g) { this._g._reset(); if (p > PART) flush(); I[p++] = 2; I[p++] = this._id; I[p++] = this._w; I[p++] = this._h; I[p++] = this._soft ? 1 : 0; if (cur === this._id) cur = 0; } }
    getContext(kind, o) { if (kind !== '2d') return null; if (!this._g) { this._soft = !!(o && o.willReadFrequently); this._g = new CanvasRenderingContext2D(this); } return this._g; }
  }
  Object.assign(W, { CanvasRenderingContext2D, CanvasGradient, Path2D, ImageData, HTMLElement, HTMLCanvasElement });

  // Neon City's "only what is lit turns red" SVG filter: the page builds it as markup; keep its red matrix by id.
  const litFilters = new Map();
  const main = new HTMLCanvasElement(1);
  W.document = {
    createElement: (tag) => (String(tag).toLowerCase() === 'canvas' ? new HTMLCanvasElement() : new HTMLElement(String(tag))),
    getElementById: (id) => (id === 'c' ? main : litFilters.has(id) ? {} : null),
    body: { appendChild(e) { const m = /<filter id="([^"]+)"/.exec(e.innerHTML), r = /<feColorMatrix in="max" values="([^"]+)" result="red"/.exec(e.innerHTML); if (m && r) litFilters.set(m[1], r[1].trim().split(/\s+/).map(Number)); return e; } },
    addEventListener() {}, hidden: false
  };

  // ------------------------------------------------------------------ window, timers, clock, console
  const listeners = {};
  W.addEventListener = (t, f) => { (listeners[t] || (listeners[t] = [])).push(f); };
  W.removeEventListener = (t, f) => { listeners[t] = (listeners[t] || []).filter((x) => x !== f); };
  W.performance = { now: host.now };
  const say = (a) => a.map((x) => (x instanceof Error ? x.stack || String(x) : typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ');
  W.console = { log: (...a) => host.log(say(a)), info: (...a) => host.log(say(a)), debug() {}, warn: (...a) => host.log('warn: ' + say(a)), error() {} }; // the engine reports errors itself (once a minute)
  let raf = [], timers = [], tid = 1, rid = 1;
  W.requestAnimationFrame = (f) => { raf.push(f); return rid++; };
  W.cancelAnimationFrame = () => {};
  const runTimers = (now) => {
    if (timers.length) for (const t of timers.slice()) if (t.at <= now && timers.includes(t)) { if (t.every) t.at = now + t.every; else timers = timers.filter((x) => x !== t); t.f(); }
  };
  W.setTimeout = (f, ms) => { timers.push({ id: tid, at: performance.now() + (ms || 0), f }); return tid++; };
  W.setInterval = (f, ms) => { const id = tid, t = { id, at: performance.now() + ms, f, every: Math.max(4, ms) }; timers.push(t); tid++; return id; };
  W.clearTimeout = W.clearInterval = (id) => { timers = timers.filter((t) => t.id !== id); };

  W.URLSearchParams = class { // just enough for reading ?key=value switches
    constructor(q) { this.m = new Map(String(q || '').replace(/^\?/, '').split('&').filter(Boolean).map((x) => { const i = x.indexOf('='); return i < 0 ? [x, ''] : [x.slice(0, i), decodeURIComponent(x.slice(i + 1))]; })); }
    get(k) { return this.m.has(k) ? this.m.get(k) : null; }
    has(k) { return this.m.has(k); }
  };
  const init = JSON.parse(host.init);
  W.innerWidth = init.width; W.innerHeight = init.height; W.devicePixelRatio = 1;
  W.screen = { width: init.width, height: init.height, top: 0, left: 0, availTop: 0, availLeft: 0, availWidth: init.width, availHeight: init.height };
  W.location = { search: init.search, href: '', hash: '' };
  if (init.seed) { // reproducible runs for the picture comparison (native/tools)
    let s = init.seed >>> 0, clock = 0;
    Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    performance.now = () => clock; W.__tick = (ms) => { clock += ms; runTimers(clock); };
  }

  const on = {};
  const hook = (ch) => (f) => { on[ch] = f; };
  W.wp = {
    getInit: () => Promise.resolve({ settings: init.settings, insets: init.insets, modes: [], displays: [] }),
    onIcons: hook('icons'), onInput: hook('input'), onSettings: hook('settings'), onPaused: hook('paused'), onBigEvent: hook('big-event'),
    reportError: (m) => host.log(String(m)), setMode() {}, stepMode() {}, triggerBigEvent() {}, updateSettings() {}, openKofi() {}
  };
  // called by Rust
  host.message = (ch, json) => { if (on[ch]) on[ch](json ? JSON.parse(json) : undefined); };
  host.frame = (now) => {
    runTimers(now);
    if (raf.length) { const q = raf; raf = []; for (const f of q) f(now); }
    return raf.length > 0;
  };
})();

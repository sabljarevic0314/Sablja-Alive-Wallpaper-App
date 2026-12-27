//! Replays the command stream written by js/shim.js onto Skia surfaces, with the rules of the browser's 2D canvas.
use crate::text::Fonts;
use skia_safe::{RSXform, 
    canvas::{SaveLayerRec, SrcRectConstraint},
    dash_path_effect,
    gpu::{self, DirectContext},
    gradient::{self, shaders, Colors, Gradient},
    image_filters, AlphaType, BlendMode, Canvas, Color, Color4f, ColorType, CubicResampler, FilterMode, Image, ImageFilter, ImageInfo, Matrix, MipmapMode, Paint, PaintCap, PaintJoin, PaintStyle, Path,
    PathBuilder, PathDirection, PathFillType, RRect, Rect, RuntimeEffect, SamplingOptions, Shader, Surface, SurfaceProps, SurfacePropsFlags, TileMode,
};
use std::{collections::HashMap, rc::Rc};

const TAU: f32 = std::f32::consts::TAU;

#[derive(Clone)]
enum Ink {
    Color(Color4f),
    Shader(Shader),
}

#[derive(Clone, Copy, PartialEq)]
enum Comp {
    /// only touches pixels under the shape: a plain Skia blend mode
    Plain(BlendMode),
    /// also changes pixels outside the shape (source-in...): needs a layer
    Layer(BlendMode),
    /// "copy": wipe the clip, then draw
    Copy,
}

#[derive(Clone)]
struct State {
    fill: Ink,
    stroke: Ink,
    alpha: f32,
    comp: Comp,
    width: f32,
    cap: PaintCap,
    join: PaintJoin,
    miter: f32,
    dash: Option<Rc<Vec<f32>>>,
    dash_off: f32,
    /// 0 = nearest, 1 low, 2 medium, 3 high
    smooth: i32,
    filter: Option<Filter>,
    font: usize,
    align: i32,
    base: i32,
    m: Matrix,
}

#[derive(Clone)]
enum Filter {
    Blur(f32),
    Image(ImageFilter),
}

impl State {
    fn new() -> Self {
        State { fill: Ink::Color(Color4f::new(0., 0., 0., 1.)), stroke: Ink::Color(Color4f::new(0., 0., 0., 1.)), alpha: 1., comp: Comp::Plain(BlendMode::SrcOver), width: 1., cap: PaintCap::Butt, join: PaintJoin::Miter, miter: 10., dash: None, dash_off: 0., smooth: 1, filter: None, font: 0, align: 0, base: 0, m: Matrix::new_identity() }
    }
}

struct Cv {
    w: i32,
    h: i32,
    /// kept in normal memory because the world reads its pixels back
    soft: bool,
    surface: Option<Surface>,
    /// snapshot for drawing this canvas onto others; dropped before the canvas is drawn on again
    snap: Option<Image>,
    st: State,
    stack: Vec<State>,
    path: PathBuilder,
    /// transform the points in `path` are relative to
    path_m: Matrix,
    /// save level at which a clip from the shape sheet was set
    sheet_clip: Option<usize>,
}

impl Cv {
    fn new(w: i32, h: i32, soft: bool) -> Self {
        Cv { w, h, soft, surface: None, snap: None, st: State::new(), stack: vec![], path: PathBuilder::new(), path_m: Matrix::new_identity(), sheet_clip: None }
    }
    fn bytes(&self) -> i64 {
        if self.surface.is_some() { self.w as i64 * self.h as i64 * 4 } else { 0 }
    }
}

pub struct Stage {
    pub gpu: Option<DirectContext>,
    pub device: Option<windows::Win32::Graphics::Direct3D12::ID3D12Device>,
    pub masks: Option<crate::masks::Masks>,
    pub fonts: Fonts,
    canvases: HashMap<i32, Cv>,
    paths: HashMap<i32, Path>,
    svg: HashMap<i32, Path>,
    texts: Vec<String>,
    cur: i32,
    pub samples: usize,
    pub dmsaa: bool,
    /// pixels held by canvases, so V8 can be told how heavy its small canvas objects really are
    pub held: i64,
    /// bytes of canvases thrown away since the last clean-up: many at once = an old world went away
    pub freed: i64,
    /// draw calls since the last reset (perf log)
    pub draws: u64,
}

fn argb(c: u32) -> Color4f {
    Color4f::from(Color::from(c))
}

/// A canvas arc: `start`/`end` in radians, joined to the current point by a line.
fn arc(b: &mut PathBuilder, v: &[f32]) {
    let (x, y, rx, ry, rot, a0, a1, ccw) = (v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7] != 0.);
    let sweep = if !ccw {
        if a1 - a0 >= TAU - 1e-4 { TAU } else if a0 > a1 { TAU - (a0 - a1) % TAU } else { a1 - a0 }
    } else if a0 - a1 >= TAU - 1e-4 {
        -TAU
    } else if a0 < a1 {
        -(TAU - (a1 - a0) % TAU)
    } else {
        a1 - a0
    };
    let start = a0 % TAU;
    if rx <= 0. || ry <= 0. {
        // a line to the start (and end) of the collapsed arc
        let at = |a: f32| { let (px, py) = (rx * a.cos(), ry * a.sin()); (x + px * rot.cos() - py * rot.sin(), y + px * rot.sin() + py * rot.cos()) };
        if b.is_empty() { b.move_to(at(a0)); } else { b.line_to(at(a0)); }
        b.line_to(at(a1));
        return;
    }
    let oval = Rect::from_ltrb(x - rx, y - ry, x + rx, y + ry);
    let full = sweep.abs() >= TAU;
    if full && b.is_empty() && start == 0. && rot == 0. {
        // a lone whole circle stays an oval, which the GPU draws without building a path
        b.add_oval(oval, if ccw { PathDirection::CCW } else { PathDirection::CW }, 1);
        return;
    }
    let run = |b: &mut PathBuilder| {
        let (s, w) = (start.to_degrees(), sweep.to_degrees());
        if full {
            b.arc_to(oval, s, w / 2., false);
            b.arc_to(oval, s + w / 2., w / 2., false);
        } else {
            b.arc_to(oval, s, w, false);
        }
    };
    if rot == 0. {
        run(b);
    } else {
        let mut m = Matrix::translate((x, y));
        m.pre_rotate(rot.to_degrees(), None).pre_translate((-x, -y));
        if let Some(inv) = m.invert() {
            b.transform(&inv);
            run(b);
            b.transform(&m);
        }
    }
}

fn round_rect(b: &mut PathBuilder, v: &[f32]) {
    let (mut x, mut y, mut w, mut h) = (v[0], v[1], v[2], v[3]);
    let mut r = [v[4].max(0.), v[5].max(0.), v[6].max(0.), v[7].max(0.)]; // tl tr br bl
    if w < 0. { x += w; w = -w; r.swap(0, 1); r.swap(2, 3); }
    if h < 0. { y += h; h = -h; r.swap(0, 3); r.swap(1, 2); }
    let k = [w / (r[0] + r[1]), w / (r[3] + r[2]), h / (r[0] + r[3]), h / (r[1] + r[2])].into_iter().filter(|k| k.is_finite()).fold(1f32, f32::min);
    let p = |i: usize| skia_safe::Point::new(r[i] * k, r[i] * k);
    b.add_rrect(RRect::new_rect_radii(Rect::from_xywh(x, y, w, h), &[p(0), p(1), p(2), p(3)]), PathDirection::CW, None);
}

/// One path verb shared by contexts and Path2D. Returns false for a verb it does not know.
fn verb(b: &mut PathBuilder, op: i32, v: &[f32]) -> bool {
    if v.iter().any(|x| !x.is_finite()) { return (31..=40).contains(&op); }
    match op {
        31 => { b.move_to((v[0], v[1])); }
        32 => { if b.is_empty() { b.move_to((v[0], v[1])); } else { b.line_to((v[0], v[1])); } }
        33 => { if b.is_empty() { b.move_to((v[0], v[1])); } b.quad_to((v[0], v[1]), (v[2], v[3])); }
        34 => { if b.is_empty() { b.move_to((v[0], v[1])); } b.cubic_to((v[0], v[1]), (v[2], v[3]), (v[4], v[5])); }
        35 => { if !b.is_empty() { b.close(); } }
        37 => arc(b, v),
        38 => { b.move_to((v[0], v[1])).line_to((v[0] + v[2], v[1])).line_to((v[0] + v[2], v[1] + v[3])).line_to((v[0], v[1] + v[3])).close(); }
        39 => round_rect(b, v),
        40 => { if b.is_empty() { b.move_to((v[0], v[1])); } b.arc_to_tangent((v[0], v[1]), (v[2], v[3]), v[4]); }
        _ => return false,
    }
    true
}
fn verb_len(op: i32) -> usize {
    match op { 31 | 32 => 2, 33 | 38 => 4, 34 => 6, 35 => 0, 37 | 39 => 8, 40 => 5, 41 => 7, _ => 0 }
}

const BLENDS: [Comp; 26] = {
    use BlendMode::*;
    use Comp::*;
    [Plain(SrcOver), Plain(Plus), Plain(SrcATop), Plain(DstOut), Layer(SrcIn), Plain(Multiply), Plain(Screen), Layer(DstIn), Copy, Plain(DstOver), Layer(SrcOut), Layer(DstATop), Plain(Xor), Plain(Overlay), Plain(Darken), Plain(Lighten), Plain(ColorDodge), Plain(ColorBurn), Plain(HardLight), Plain(SoftLight), Plain(Difference), Plain(Exclusion), Plain(Hue), Plain(Saturation), Plain(BlendMode::Color), Plain(Luminosity)]
};

/// Neon City's "only what is lit turns red" filter (an SVG filter chain in the page) as one shader.
const LIT: &str = "uniform float4 r0; uniform float4 r1; uniform float4 r2; uniform float4 r3; uniform float4 r4;
half4 main(half4 c) {
  float a = c.a; float3 u = a > 0.0 ? float3(c.rgb) / a : float3(0.0);
  float m = max(u.r, max(u.g, u.b));
  float4 v = float4(m, m, m, 1.0);
  float4 red = clamp(float4(dot(r0, v) + r4.x, dot(r1, v) + r4.y, dot(r2, v) + r4.z, dot(r3, v) + r4.w), 0.0, 1.0);
  float br = clamp(4.5 * m - 1.5, 0.0, 1.0), gr = clamp(-6.0 * u.r + 6.0 * u.g - 0.25, 0.0, 1.0);
  float k = red.a * (gr + br * (1.0 - gr)) * a;
  return half4(half3(red.rgb * k + float3(c.rgb) * (1.0 - k)), a);
}";

fn lit_filter(m: &[f32]) -> Option<ImageFilter> {
    let e = RuntimeEffect::make_for_color_filter(LIT, None).map_err(|e| crate::log(&format!("lit filter: {e}"))).ok()?;
    let rows: [[f32; 4]; 5] = [[m[0], m[1], m[2], m[3]], [m[5], m[6], m[7], m[8]], [m[10], m[11], m[12], m[13]], [m[15], m[16], m[17], m[18]], [m[4], m[9], m[14], m[19]]];
    let bytes: Vec<u8> = rows.iter().flatten().flat_map(|f| f.to_ne_bytes()).collect();
    let f = e.make_color_filter(skia_safe::Data::new_copy(&bytes), None)?;
    image_filters::color_filter(f, None, None)
}

impl Stage {
    pub fn new(gpu: Option<DirectContext>) -> Self {
        Stage { gpu, device: None, masks: None, fonts: Fonts::new(), canvases: HashMap::new(), paths: HashMap::new(), svg: HashMap::new(), texts: vec![], cur: 0, samples: 0, dmsaa: false, held: 0, freed: 0, draws: 0 }
    }

    pub fn add_text(&mut self, s: String) -> usize { self.texts.push(s); self.texts.len() - 1 }
    pub fn clear_texts(&mut self) { self.texts.clear(); }
    pub fn svg_path(&mut self, id: i32, d: &str) {
        let p = Path::from_svg(d).unwrap_or_else(|| { crate::log(&format!("bad svg path: {}", &d[..d.len().min(80)])); Path::default() });
        self.svg.insert(id, p);
    }
    pub fn transform_of(&self, id: i32) -> [f32; 6] { self.canvases.get(&id).and_then(|c| c.st.m.to_affine()).unwrap_or([1., 0., 0., 1., 0., 0.]) }

    fn props(&self) -> SurfaceProps {
        SurfaceProps::new(if self.dmsaa { SurfacePropsFlags::DYNAMIC_MSAA } else { SurfacePropsFlags::empty() }, skia_safe::PixelGeometry::Unknown)
    }
    fn make_surface(&mut self, w: i32, h: i32, soft: bool) -> Option<Surface> {
        if w <= 0 || h <= 0 { return None; }
        let info = ImageInfo::new((w, h), ColorType::BGRA8888, AlphaType::Premul, None);
        let props = self.props();
        let s = match (&mut self.gpu, soft) {
            (Some(g), false) if self.device.is_some() => crate::gfx::canvas_texture(self.device.as_ref().unwrap(), g, w, h, &props),
            (Some(g), false) => gpu::surfaces::render_target(g, gpu::Budgeted::No, &info, self.samples, gpu::SurfaceOrigin::TopLeft, Some(&props), false, false),
            _ => skia_safe::surfaces::raster(&info, None, Some(&props)),
        };
        if s.is_none() { crate::log(&format!("no surface for a {w}x{h} canvas")); }
        s.map(|mut s| { s.canvas().clear(Color::TRANSPARENT); s })
    }
    fn target(&mut self, id: i32, w: i32, h: i32, soft: bool) {
        self.cur = id;
        if !self.canvases.contains_key(&id) { self.canvases.insert(id, Cv::new(w, h, soft)); }
        if self.canvases[&id].surface.is_none() && w > 0 && h > 0 {
            let s = self.make_surface(w, h, soft);
            let c = self.canvases.get_mut(&id).unwrap();
            c.w = w; c.h = h; c.surface = s;
            self.held += c.bytes();
        }
    }
    fn resize(&mut self, id: i32, w: i32, h: i32, soft: bool) {
        if let Some(c) = self.canvases.remove(&id) {
            self.held -= c.bytes();
            if w == 0 || h == 0 { self.freed += c.bytes(); }
            // same size again: keep the surface, just wipe it (saves a GPU allocation)
            if c.w == w && c.h == h && c.soft == soft && c.surface.is_some() {
                let mut s = c.surface.unwrap();
                drop(c.snap);
                { let k = s.canvas(); k.restore_to_count(1); k.reset_matrix(); k.clear(Color::TRANSPARENT); }
                let mut n = Cv::new(w, h, soft); n.surface = Some(s);
                self.held += n.bytes();
                self.canvases.insert(id, n);
                return;
            }
        }
        if w > 0 && h > 0 { self.canvases.insert(id, Cv::new(w, h, soft)); }
    }

    /// Everything drawn so far goes to the GPU, shapes first.
    pub fn flush(&mut self) {
        self.upload();
        if let Some(g) = self.gpu.as_mut() { g.flush_and_submit().ok(); }
    }
    /// The same, and waits until the GPU is done, so that its buffers are free for what comes next.
    pub fn hand_over(&mut self) {
        self.upload();
        if let Some(g) = self.gpu.as_mut() { g.flush_submit_and_sync_cpu().ok(); }
    }
    /// For a caller that flushes Skia right after.
    pub fn upload(&mut self) {
        if let Some(m) = self.masks.as_mut() { m.upload(self.canvases.values().any(|c| c.sheet_clip.is_some())); }
    }
    /// Between frames, every few seconds: gives back GPU memory nobody uses.
    pub fn tidy(&mut self) {
        let gone = std::mem::take(&mut self.freed) > 8 << 20;
        self.flush();
        if let Some(m) = self.masks.as_mut() { m.trim(); }
        if let Some(g) = self.gpu.as_mut() {
            if gone { g.flush_submit_and_sync_cpu().ok(); g.purge_unlocked_resources(gpu::PurgeResourceOptions::AllResources); } else { crate::gfx::tidy(g); }
        }
    }
    pub fn snapshot(&mut self, id: i32) -> Option<Image> {
        let c = self.canvases.get_mut(&id)?;
        if c.snap.is_none() {
            c.snap = Some(c.surface.as_mut()?.image_snapshot());
        }
        c.snap.clone()
    }
    /// The canvas the world shows on screen.
    pub fn screen(&mut self) -> Option<Surface> { self.canvases.get(&1)?.surface.clone() }
    pub fn read(&mut self, id: i32, x: i32, y: i32, w: i32, h: i32) -> Vec<u8> {
        self.flush();
        let mut out = vec![0u8; (w.max(0) * h.max(0) * 4) as usize];
        if let Some(s) = self.canvases.get_mut(&id).and_then(|c| c.surface.as_mut()) {
            let info = ImageInfo::new((w, h), ColorType::RGBA8888, AlphaType::Unpremul, None);
            s.read_pixels(&info, &mut out, (w * 4) as usize, (x, y));
        }
        out
    }
    pub fn write(&mut self, id: i32, data: &[u8], w: i32, h: i32, x: i32, y: i32) {
        if data.len() < (w * h * 4) as usize { return; }
        self.flush();
        if let Some(c) = self.canvases.get_mut(&id) {
            c.snap = None;
            if let Some(s) = c.surface.as_mut() {
                let info = ImageInfo::new((w, h), ColorType::RGBA8888, AlphaType::Unpremul, None);
                s.canvas().write_pixels(&info, data, (w * 4) as usize, (x, y));
            }
        }
    }
    /// Drops everything the GPU holds (paused for a while, or the device is going away).
    pub fn count(&self) -> usize { self.canvases.values().filter(|c| c.surface.is_some()).count() }

    pub fn exec(&mut self, words: &[u32]) {
        let mut i = 0;
        let f = |i: usize| f32::from_bits(words[i]);
        while i < words.len() {
            let op = words[i] as i32;
            i += 1;
            match op {
                1 => { let (id, w, h, s) = (words[i] as i32, words[i + 1] as i32, words[i + 2] as i32, words[i + 3] != 0); i += 4; self.target(id, w, h, s); continue; }
                2 => { let (id, w, h, s) = (words[i] as i32, words[i + 1] as i32, words[i + 2] as i32, words[i + 3] != 0); i += 4; self.resize(id, w, h, s); continue; }
                70 => {
                    let (id, svg, n) = (words[i] as i32, words[i + 1] != 0, words[i + 2] as usize);
                    i += 3;
                    let end = i + n;
                    let mut b = match (svg, self.svg.get(&id)) { (true, Some(p)) => PathBuilder::new_path(p), _ => PathBuilder::new() };
                    while i < end {
                        let o = f(i) as i32; i += 1;
                        let n = verb_len(o);
                        let mut v = [0f32; 8];
                        for k in 0..n { v[k] = f(i + k); }
                        i += n;
                        if o == 41 {
                            if let Some(p) = self.paths.get(&(v[0] as i32)) { let m = Matrix::from_affine(&[v[1], v[2], v[3], v[4], v[5], v[6]]); let p = p.with_transform(&m); b.add_path(&p, None); }
                        } else { verb(&mut b, o, &v[..n]); }
                    }
                    self.paths.insert(id, b.detach());
                    continue;
                }
                71 => { let id = words[i] as i32; i += 1; self.paths.remove(&id); self.svg.remove(&id); continue; }
                _ => {}
            }
            // everything below belongs to the current canvas
            let Some(c) = self.canvases.get_mut(&self.cur) else { crate::log("draw without a canvas"); return; };
            let k: Option<*const Canvas> = c.surface.as_mut().map(|s| s.canvas() as *const Canvas);
            // SAFETY: the canvas lives inside c.surface, which is neither moved nor dropped while `k` is used
            let k: Option<&Canvas> = k.map(|p| unsafe { &*p });
            match op {
                3 => { c.stack.push(c.st.clone()); if let Some(k) = k { k.save(); } }
                4 => { if let Some(s) = c.stack.pop() { c.st = s; if let Some(k) = k { k.restore(); } if c.sheet_clip.is_some_and(|d| c.stack.len() < d) { c.sheet_clip = None; } } }
                5 | 7 | 8 | 9 => {
                    let (m, n) = match op {
                        5 => (Matrix::from_affine(&[f(i), f(i + 1), f(i + 2), f(i + 3), f(i + 4), f(i + 5)]), 6),
                        7 => (Matrix::translate((f(i), f(i + 1))), 2),
                        8 => (Matrix::scale((f(i), f(i + 1))), 2),
                        _ => (Matrix::rotate_rad(f(i)), 1),
                    };
                    let ok = (i..i + n).all(|q| f(q).is_finite());
                    i += n;
                    if ok { c.st.m.pre_concat(&m); if let Some(k) = k { k.concat(&m); } }
                }
                6 => {
                    let v = [f(i), f(i + 1), f(i + 2), f(i + 3), f(i + 4), f(i + 5)]; i += 6;
                    if v.iter().all(|x| x.is_finite()) { c.st.m = Matrix::from_affine(&v); if let Some(k) = k { k.reset_matrix(); k.concat(&c.st.m); } }
                }
                10 => { c.st.fill = Ink::Color(argb(words[i])); i += 1; }
                11 => { c.st.stroke = Ink::Color(argb(words[i])); i += 1; }
                12 | 13 => {
                    let (kind, a, n) = (words[i], [f(i + 1), f(i + 2), f(i + 3), f(i + 4), f(i + 5), f(i + 6)], words[i + 7] as usize);
                    i += 8;
                    let mut cols = Vec::with_capacity(n + 1); let mut pos = Vec::with_capacity(n + 1);
                    for q in 0..n { pos.push(f(i + q * 2)); cols.push(argb(words[i + q * 2 + 1])); }
                    i += n * 2;
                    let ink = make_gradient(kind, &a, cols, pos);
                    if op == 12 { c.st.fill = ink } else { c.st.stroke = ink }
                }
                14 => { c.st.alpha = f(i); i += 1; }
                15 => { c.st.comp = BLENDS[words[i] as usize]; i += 1; }
                16 => { c.st.width = f(i); i += 1; }
                17 => { c.st.cap = [PaintCap::Butt, PaintCap::Round, PaintCap::Square][words[i] as usize]; i += 1; }
                18 => { c.st.join = [PaintJoin::Miter, PaintJoin::Round, PaintJoin::Bevel][words[i] as usize]; i += 1; }
                19 => { c.st.miter = f(i); i += 1; }
                20 => { let n = words[i] as usize; i += 1; let v: Vec<f32> = (0..n).map(|q| f(i + q)).collect(); i += n; c.st.dash = if n > 0 && v.iter().sum::<f32>() > 0. { Some(Rc::new(v)) } else { None }; }
                21 => { c.st.dash_off = f(i); i += 1; }
                22 => { c.st.smooth = words[i] as i32; i += 1; }
                23 => {
                    let (kind, v) = (words[i], f(i + 1)); i += 2;
                    let m: Vec<f32> = (0..20).map(|q| f(i + q)).collect(); i += 20;
                    c.st.filter = match kind { 1 if v > 0. => Some(Filter::Blur(v)), 2 => lit_filter(&m).map(Filter::Image), _ => None };
                }
                24 => { c.st.font = words[i] as usize; i += 1; }
                25 => { c.st.align = words[i] as i32; i += 1; }
                26 => { c.st.base = words[i] as i32; i += 1; }
                30 => { c.path.reset(); c.path_m = c.st.m; }
                31..=40 => {
                    let n = verb_len(op);
                    let mut v = [0f32; 8];
                    for q in 0..n { v[q] = f(i + q); }
                    i += n;
                    settle(c);
                    verb(&mut c.path, op, &v[..n]);
                }
                50 | 51 | 52 | 53 | 54 | 55 => {
                    let own = op <= 52;
                    let id = if own { 0 } else { i += 1; words[i - 1] as i32 };
                    let even = if op == 51 || op == 54 { false } else { i += 1; words[i - 1] != 0 };
                    let Some(k) = k else { continue };
                    let p = if own { settle(c); c.path.snapshot() } else { match self.paths.get(&id) { Some(p) => p.clone(), None => continue } };
                    let p = if even { p.with_fill_type(PathFillType::EvenOdd) } else { p };
                    match op {
                        52 | 55 => {
                            if let (false, Some(g), Some(ms)) = (c.soft || p.is_rect().is_some() || p.is_oval().is_some() || p.is_rrect().is_some(), self.gpu.as_mut(), self.masks.as_mut()) {
                                match ms.add(g, &p, None, &c.st.m, k.device_clip_bounds()) {
                                    Ok(Some(q)) => { q.clip(k, &c.st.m); if c.sheet_clip.is_none() { c.sheet_clip = Some(c.stack.len()); } continue; }
                                    Ok(None) => { k.clip_rect(Rect::new_empty(), None, false); continue; }
                                    Err(()) => {}
                                }
                            }
                            k.clip_path(&p, None, true);
                        }
                        50 | 53 => {
                            if p.is_empty() { continue; }
                            c.snap = None; self.draws += 1;
                            let mut q = paint(&c.st, false);
                            if !c.soft && c.st.filter.is_none() && !p.is_convex() && p.is_rect().is_none() {
                                if let (Some(g), Some(ms)) = (self.gpu.as_mut(), self.masks.as_mut()) {
                                    if let Ok(a) = ms.add(g, &p, None, &c.st.m, k.device_clip_bounds()) {
                                        if a.is_some() || !matches!(c.st.comp, Comp::Plain(_)) { composite(k, &c.st, &mut q, |k, q| if let Some(a) = a { a.draw(k, &c.st.m, q) }); }
                                        continue;
                                    }
                                }
                            }
                            composite(k, &c.st, &mut q, |k, q| { k.draw_path(&p, q); });
                        }
                        _ => {
                            if p.is_empty() { continue; }
                            c.snap = None; self.draws += 1;
                            let mut q = paint(&c.st, true);
                            // lines, circles, boxes and hairlines are cheap for the GPU as they are
                            let thick = c.st.width * c.st.m.scale_x().hypot(c.st.m.skew_y()).max(c.st.m.scale_y().hypot(c.st.m.skew_x())) > 1.;
                            if thick && !c.soft && c.st.filter.is_none() && p.is_line().is_none() && p.is_oval().is_none() && p.is_rect().is_none() {
                                if let (Some(g), Some(ms)) = (self.gpu.as_mut(), self.masks.as_mut()) {
                                    // sharp corners stick out by an unknown length: outline those here, the rest on the shape threads
                                    let outline = if c.st.join == PaintJoin::Miter {
                                        let mut b = PathBuilder::new();
                                        if skia_safe::path_utils::fill_path_with_paint(&p, &q, &mut b, None, c.st.m) { Some((b.detach(), None)) } else { None }
                                    } else {
                                        let mut pen = q.clone();
                                        pen.set_shader(None);
                                        Some((p.clone(), Some(pen)))
                                    };
                                    if let Some((o, pen)) = outline {
                                        if let Ok(a) = ms.add(g, &o, pen.as_ref(), &c.st.m, k.device_clip_bounds()) {
                                            if a.is_some() || !matches!(c.st.comp, Comp::Plain(_)) { composite(k, &c.st, &mut q, |k, q| if let Some(a) = a { a.draw(k, &c.st.m, q) }); }
                                            continue;
                                        }
                                    }
                                }
                            }
                            composite(k, &c.st, &mut q, |k, q| { k.draw_path(&p, q); });
                        }
                    }
                }
                60 | 61 | 62 => {
                    let v = [f(i), f(i + 1), f(i + 2), f(i + 3)]; i += 4;
                    if v.iter().any(|x| !x.is_finite()) { continue; }
                    let Some(k) = k else { continue };
                    let r = Rect::from_ltrb(v[0].min(v[0] + v[2]), v[1].min(v[1] + v[3]), v[0].max(v[0] + v[2]), v[1].max(v[1] + v[3]));
                    c.snap = None; self.draws += 1;
                    match op {
                        60 => { if v[2] != 0. && v[3] != 0. { let mut q = paint(&c.st, false); composite(k, &c.st, &mut q, |k, q| { k.draw_rect(r, q); }); } }
                        61 => { let mut q = paint(&c.st, true); composite(k, &c.st, &mut q, |k, q| { k.draw_rect(r, q); }); }
                        _ => { let mut q = Paint::default(); q.set_blend_mode(BlendMode::Clear).set_anti_alias(true); k.draw_rect(r, &q); }
                    }
                }
                63 => {
                    let src = words[i] as i32;
                    let v = [f(i + 1), f(i + 2), f(i + 3), f(i + 4), f(i + 5), f(i + 6), f(i + 7), f(i + 8)];
                    i += 9;
                    if v.iter().any(|x| !x.is_finite()) { continue; }
                    let Some(k) = k else { continue };
                    let cur = self.cur;
                    let (st, st_soft) = (c.st.clone(), c.soft);
                    if src == cur { self.canvases.get_mut(&cur).unwrap().snap = None; }
                    // onto a canvas in normal memory: Skia reads the picture back right here, so its shapes must be on the GPU by now
                    if st_soft { self.flush(); }
                    // whole canvas at normal quality: straight from its own memory. A snapshot is a full copy, because the memory is ours
                    // and not Skia's (gfx::canvas_texture), and would stay around as long as the canvas.
                    let plain = src != cur && !st_soft && st.smooth <= 1 && v[4..].iter().all(|x| x.is_finite());
                    if let (true, Some(o)) = (plain, self.canvases.get_mut(&src).filter(|o| !o.soft && o.snap.is_none() && v[0] == 0. && v[1] == 0. && v[2] == o.w as f32 && v[3] == o.h as f32 && v[6] > 0. && v[7] > 0.)) {
                        if let Some(o) = o.surface.as_mut() {
                            self.draws += 1;
                            let sampling = SamplingOptions::new(if st.smooth == 0 { FilterMode::Nearest } else { FilterMode::Linear }, MipmapMode::None);
                            let mut p = Paint::default();
                            p.set_anti_alias(true).set_alpha_f(st.alpha);
                            composite(k, &st, &mut p, |k, p| {
                                k.save();
                                k.translate((v[4], v[5])).scale((v[6] / v[2], v[7] / v[3]));
                                o.draw(k, (0., 0.), sampling, Some(p));
                                k.restore();
                            });
                        }
                        self.canvases.get_mut(&cur).unwrap().snap = None;
                        continue;
                    }
                    // drawn onto itself: that does need a copy
                    let img = if src == cur { self.canvases.get_mut(&cur).and_then(|c| c.surface.as_mut()).map(|s| s.image_snapshot()) } else { self.snapshot(src) };
                    let Some(img) = img else { continue };
                    if src != cur { self.canvases.get_mut(&cur).unwrap().snap = None; }
                    self.draws += 1;
                    draw_image(k, &st, &img, &v);
                    if src == cur { self.canvases.get_mut(&cur).unwrap().snap = None; }
                }
                65 => {
                    let (src, n) = (words[i] as i32, words[i + 1] as usize);
                    i += 2;
                    let at = i;
                    i += n * 9;
                    let Some(k) = k else { continue };
                    let cur = self.cur;
                    let st = c.st.clone();
                    if src == cur { continue; }
                    let Some(img) = self.snapshot(src) else { continue };
                    self.canvases.get_mut(&cur).unwrap().snap = None;
                    let (mut form, mut tex, mut tint) = (Vec::with_capacity(n), Vec::with_capacity(n), Vec::with_capacity(n));
                    for q in 0..n {
                        let v: [f32; 9] = std::array::from_fn(|j| f(at + q * 9 + j));
                        if v.iter().any(|x| !x.is_finite()) { continue; }
                        form.push(RSXform::new(v[4], v[5], (v[6], v[7])));
                        tex.push(Rect::from_xywh(v[0], v[1], v[2], v[3]));
                        tint.push(Color::from_argb((v[8].clamp(0., 1.) * 255.).round() as u8, 255, 255, 255));
                    }
                    self.draws += 1;
                    let mut p = Paint::default();
                    p.set_alpha_f(st.alpha);
                    let see_through = tint.iter().any(|t| t.a() < 255);
                    let sampling = SamplingOptions::new(if st.smooth == 0 { FilterMode::Nearest } else { FilterMode::Linear }, MipmapMode::None);
                    composite(k, &st, &mut p, |k, p| { k.draw_atlas(&img, &form, &tex, see_through.then_some(&tint[..]), BlendMode::Modulate, sampling, None, p); });
                }
                64 => {
                    let (id, stroke, x, y, mw) = (words[i] as usize, words[i + 1] != 0, f(i + 2), f(i + 3), f(i + 4)); i += 5;
                    let Some(k) = k else { continue };
                    let Some(t) = self.texts.get(id) else { continue };
                    if !(x.is_finite() && y.is_finite()) { continue; }
                    c.snap = None; self.draws += 1;
                    let mut q = paint(&c.st, stroke);
                    let (font, align, base) = (c.st.font, c.st.align, c.st.base);
                    let fonts = &mut self.fonts;
                    composite(k, &c.st, &mut q, |k, q| fonts.draw(k, font, t, x, y, mw, align, base, q));
                }
                _ => { crate::log(&format!("unknown canvas command {op} at {i}")); return; }
            }
        }
    }
}

/// Brings the points already in the path into the current transform (the page changed it half way through a path).
fn settle(c: &mut Cv) {
    if c.path_m == c.st.m { return; }
    if !c.path.is_empty() {
        let Some(inv) = c.st.m.invert() else { return };
        let m = Matrix::concat(&inv, &c.path_m);
        c.path.transform(&m);
    }
    c.path_m = c.st.m;
}

fn make_gradient(kind: u32, a: &[f32; 6], mut cols: Vec<Color4f>, mut pos: Vec<f32>) -> Ink {
    let none = Ink::Color(Color4f::new(0., 0., 0., 0.));
    if cols.is_empty() { return none; }
    if cols.len() == 1 { cols.push(cols[0]); pos.push(1.); }
    let g = Gradient::new(Colors::new(&cols, Some(&pos), TileMode::Clamp, None), gradient::Interpolation::from_flags(0));
    let s = if kind == 0 {
        if a[0] == a[3] && a[1] == a[4] { return none; }
        shaders::linear_gradient(((a[0], a[1]), (a[3], a[4])), &g, None)
    } else {
        if a[0] == a[3] && a[1] == a[4] && a[2] == a[5] { return none; }
        if a[0] == a[3] && a[1] == a[4] && a[2] == 0. { shaders::radial_gradient(((a[0], a[1]), a[5]), &g, None) } else { shaders::two_point_conical_gradient(((a[0], a[1]), a[2]), ((a[3], a[4]), a[5]), &g, None) }
    };
    s.map(Ink::Shader).unwrap_or(none)
}

fn paint(s: &State, stroke: bool) -> Paint {
    let mut p = Paint::default();
    p.set_anti_alias(true);
    match if stroke { &s.stroke } else { &s.fill } {
        Ink::Color(c) => { let mut c = *c; c.a *= s.alpha; p.set_color4f(c, None); }
        Ink::Shader(h) => { p.set_shader(h.clone()); p.set_alpha_f(s.alpha); p.set_dither(false); }
    }
    if stroke {
        p.set_style(PaintStyle::Stroke).set_stroke_width(s.width).set_stroke_cap(s.cap).set_stroke_join(s.join).set_stroke_miter(s.miter);
        if let Some(d) = &s.dash { p.set_path_effect(dash_path_effect::new(d, s.dash_off)); }
    }
    p
}

fn composite(k: &Canvas, s: &State, p: &mut Paint, draw: impl FnOnce(&Canvas, &Paint)) {
    match &s.filter {
        Some(Filter::Blur(px)) => {
            // canvas filters are in canvas pixels, Skia's scale with the transform
            let sc = (s.m.scale_x().hypot(s.m.skew_y())).max(1e-6);
            p.set_image_filter(image_filters::blur((px / sc, px / sc), TileMode::Decal, None, None));
        }
        Some(Filter::Image(f)) => { p.set_image_filter(f.clone()); }
        None => {}
    }
    match s.comp {
        Comp::Plain(b) => { p.set_blend_mode(b); draw(k, p); }
        Comp::Copy => { k.draw_color(Color::TRANSPARENT, BlendMode::Src); draw(k, p); }
        Comp::Layer(b) => {
            let mut l = Paint::default();
            l.set_blend_mode(b);
            k.save_layer(&SaveLayerRec::default().paint(&l));
            draw(k, p);
            k.restore();
        }
    }
}

fn draw_image(k: &Canvas, s: &State, img: &Image, v: &[f32; 8]) {
    let (mut sx, mut sy, mut sw, mut sh, mut dx, mut dy, mut dw, mut dh) = (v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7]);
    if sw < 0. { sx += sw; sw = -sw; }
    if sh < 0. { sy += sh; sh = -sh; }
    if dw < 0. { dx += dw; dw = -dw; }
    if dh < 0. { dy += dh; dh = -dh; }
    if sw == 0. || sh == 0. || dw == 0. || dh == 0. { return; }
    let (iw, ih) = (img.width() as f32, img.height() as f32);
    // the part of the source outside the image is cut off, with the same share of the destination
    let (kx, ky) = (dw / sw, dh / sh);
    if sx < 0. { dx -= sx * kx; dw += sx * kx; sw += sx; sx = 0.; }
    if sy < 0. { dy -= sy * ky; dh += sy * ky; sh += sy; sy = 0.; }
    if sx + sw > iw { let o = sx + sw - iw; sw -= o; dw -= o * kx; }
    if sy + sh > ih { let o = sy + sh - ih; sh -= o; dh -= o * ky; }
    if sw <= 0. || sh <= 0. || dw <= 0. || dh <= 0. { return; }
    let shrink = { let t = s.m.scale_x().hypot(s.m.skew_y()); t * kx < 0.999 };
    let sampling = match s.smooth {
        0 => SamplingOptions::new(FilterMode::Nearest, MipmapMode::None),
        1 => SamplingOptions::new(FilterMode::Linear, MipmapMode::None),
        3 if !shrink => SamplingOptions::from(CubicResampler::mitchell()),
        _ => SamplingOptions::new(FilterMode::Linear, MipmapMode::Linear),
    };
    let mut p = Paint::default();
    p.set_anti_alias(true).set_alpha_f(s.alpha);
    let (src, dst) = (Rect::from_xywh(sx, sy, sw, sh), Rect::from_xywh(dx, dy, dw, dh));
    let whole = sx == 0. && sy == 0. && sw == iw && sh == ih;
    composite(k, s, &mut p, |k, p| { k.draw_image_rect_with_sampling_options(img, Some((&src, if whole { SrcRectConstraint::Fast } else { SrcRectConstraint::Strict })), dst, sampling, p); });
}


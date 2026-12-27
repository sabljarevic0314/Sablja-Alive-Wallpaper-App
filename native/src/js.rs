//! One JavaScript world (V8 isolate + context) with the browser stand-in from js/shim.js and all world scripts loaded.
use crate::{canvas::Stage, scripts};
use std::{cell::Cell, ptr, time::Instant};

const PART: usize = 1 << 18; // where the shim flushes
const WORDS: usize = 1 << 20; // 4 MB command buffer; longer frames are flushed in parts

pub struct Ctx {
    pub stage: Stage,
    words: *mut u32,
    /// commands since the frame began
    sent: usize,
    t0: Instant,
    told: i64,
    tag: String,
    /// milliseconds spent replaying commands since the last reset (perf log)
    pub replay_ms: f64,
}
thread_local! { static CTX: Cell<*mut Ctx> = const { Cell::new(ptr::null_mut()) }; }
/// SAFETY: set once per render thread by World::new and only used from callbacks on that thread
fn ctx() -> &'static mut Ctx { unsafe { &mut *CTX.with(|c| c.get()) } }

pub struct World {
    // dropped first: the globals point into the isolate
    frame: v8::Global<v8::Function>,
    message: v8::Global<v8::Function>,
    take: v8::Global<v8::Function>,
    context: v8::Global<v8::Context>,
    isolate: v8::OwnedIsolate,
    pub ctx: Box<Ctx>,
}

pub fn init_v8() {
    v8::V8::set_flags_from_string("--single-threaded-gc --max-lazy --stack-size=900");
    if let Some(f) = crate::arg("v8") { v8::V8::set_flags_from_string(&f.replace(',', " ")); }
    let platform = v8::new_default_platform(1, false).make_shared();
    v8::V8::initialize_platform(platform);
    v8::V8::initialize();
}

type Args<'s> = v8::FunctionCallbackArguments<'s>;
type Ret<'s> = v8::ReturnValue<'s>;
fn int(s: &mut v8::PinScope, a: &Args, i: i32) -> i32 { a.get(i).int32_value(s).unwrap_or(0) }
fn text(s: &mut v8::PinScope, a: &Args, i: i32) -> String { a.get(i).to_rust_string_lossy(s) }
fn floats<'s>(s: &mut v8::PinScope<'s, '_>, v: &[f32]) -> v8::Local<'s, v8::Value> {
    let items: Vec<v8::Local<v8::Value>> = v.iter().map(|x| v8::Number::new(s, *x as f64).into()).collect();
    v8::Array::new_with_elements(s, &items).into()
}

fn run_words(n: usize) {
    let c = ctx();
    let t = Instant::now();
    // SAFETY: the buffer is WORDS long and the shim never reports more than it wrote
    let words = unsafe { std::slice::from_raw_parts(c.words, n.min(WORDS)) };
    c.stage.exec(words);
    // a burst (a world that paints itself in one go): on to the GPU in parts. Kept back until the end of the frame, the
    // recorded drawing and its upload buffers grew to hundreds of MB, and the process never gave them back
    c.sent += n;
    if c.sent > WORDS && n > PART { c.stage.hand_over(); }
    c.replay_ms += t.elapsed().as_secs_f64() * 1000.;
}
fn cb_flush(s: &mut v8::PinScope, a: Args, _: Ret) { let n = int(s, &a, 0); run_words(n as usize); }
fn cb_log(s: &mut v8::PinScope, a: Args, _: Ret) { let t = text(s, &a, 0); crate::log(&format!("{}{}", ctx().tag, t)); }
fn cb_now(_: &mut v8::PinScope, _: Args, mut r: Ret) { r.set_double(ctx().t0.elapsed().as_secs_f64() * 1000.); }
fn cb_font(s: &mut v8::PinScope, a: Args, mut r: Ret) { let t = text(s, &a, 0); r.set_int32(ctx().stage.fonts.parse(&t)); }
fn cb_text(s: &mut v8::PinScope, a: Args, mut r: Ret) { let t = text(s, &a, 0); r.set_int32(ctx().stage.add_text(t) as i32); }
fn cb_clear_texts(_: &mut v8::PinScope, _: Args, _: Ret) { ctx().stage.clear_texts(); }
fn cb_measure<'s>(s: &mut v8::PinScope<'s, '_>, a: Args<'s>, mut r: Ret<'s>) {
    let (f, t) = (int(s, &a, 0), text(s, &a, 1));
    let m = ctx().stage.fonts.measure(f.max(0) as usize, &t);
    r.set(floats(s, &m));
}
fn cb_svg(s: &mut v8::PinScope, a: Args, _: Ret) { let (i, d) = (int(s, &a, 0), text(s, &a, 1)); ctx().stage.svg_path(i, &d); }
fn cb_transform<'s>(s: &mut v8::PinScope<'s, '_>, a: Args<'s>, mut r: Ret<'s>) { let i = int(s, &a, 0); let m = ctx().stage.transform_of(i); r.set(floats(s, &m)); }
fn cb_read<'s>(s: &mut v8::PinScope<'s, '_>, a: Args<'s>, mut r: Ret<'s>) {
    let v: Vec<i32> = (0..5).map(|i| int(s, &a, i)).collect();
    let px = ctx().stage.read(v[0], v[1], v[2], v[3], v[4]);
    let store = v8::ArrayBuffer::new_backing_store_from_vec(px).make_shared();
    r.set(v8::ArrayBuffer::with_backing_store(s, &store).into());
}
fn cb_write(s: &mut v8::PinScope, a: Args, _: Ret) {
    let Ok(view) = v8::Local::<v8::ArrayBufferView>::try_from(a.get(1)) else { return };
    let mut data = vec![0u8; view.byte_length()];
    view.copy_contents(&mut data);
    let (id, w, h, x, y) = (int(s, &a, 0), int(s, &a, 2), int(s, &a, 3), int(s, &a, 4), int(s, &a, 5));
    ctx().stage.write(id, &data, w, h, x, y);
}

impl World {
    /// `init` is the JSON the shim reads: size, settings, insets, search, seed.
    pub fn new(stage: Stage, init: &str, tag: &str) -> Result<World, String> {
        let mut c = Box::new(Ctx { stage, words: ptr::null_mut(), sent: 0, t0: Instant::now(), told: 0, tag: tag.to_string(), replay_ms: 0. });
        CTX.with(|p| p.set(&mut *c));
        let mut isolate = v8::Isolate::new(v8::CreateParams::default().heap_limits(0, 160 << 20));
        isolate.set_microtasks_policy(v8::MicrotasksPolicy::Explicit);
        let (context, frame, message, take);
        {
            v8::scope!(let hs, &mut isolate);
            let cx = v8::Context::new(hs, Default::default());
            let s = &mut v8::ContextScope::new(hs, cx);
            let global = cx.global(s);
            let host = v8::Object::new(s);
            let store = v8::ArrayBuffer::new_backing_store(s, WORDS * 4).make_shared();
            c.words = store.data().ok_or("no command buffer")?.as_ptr() as *mut u32;
            let buf = v8::ArrayBuffer::with_backing_store(s, &store);
            put(s, host, "buffer", buf.into());
            let t = v8::String::new(s, init).ok_or("init string")?;
            put(s, host, "init", t.into());
            macro_rules! f { ($n:expr, $f:expr) => { let v = v8::Function::new(s, $f).ok_or("function")?; put(s, host, $n, v.into()); }; }
            f!("flush", cb_flush); f!("log", cb_log); f!("now", cb_now); f!("font", cb_font); f!("text", cb_text); f!("clearTexts", cb_clear_texts); f!("measure", cb_measure);
            f!("svgPath", cb_svg); f!("getTransform", cb_transform); f!("read", cb_read); f!("write", cb_write);
            put(s, global, "__host", host.into());
            for (name, code) in scripts::all() { eval(s, name, &code)?; }
            let get = |s: &mut v8::PinScope, n: &str| -> Result<v8::Global<v8::Function>, String> {
                let k = v8::String::new(s, n).unwrap();
                let v = host.get(s, k.into()).ok_or("host function")?;
                let v = v8::Local::<v8::Function>::try_from(v).map_err(|_| format!("host.{n} is not a function"))?;
                Ok(v8::Global::new(s, v))
            };
            frame = get(s, "frame")?; message = get(s, "message")?; take = get(s, "takeCommands")?;
            context = v8::Global::new(s, cx);
        }
        let mut w = World { frame, message, take, context, isolate, ctx: c };
        w.eval("start", "E.start();")?;
        Ok(w)
    }

    pub fn now(&self) -> f64 { self.ctx.t0.elapsed().as_secs_f64() * 1000. }

    /// Runs `f`, then the promise jobs, then replays whatever was drawn. Returns true if anything was.
    fn with<R>(&mut self, f: impl FnOnce(&mut v8::PinScope, &World0) -> R) -> (R, bool) {
        let out;
        let n;
        {
            let g = World0 { frame: &self.frame, message: &self.message };
            v8::scope!(let hs, &mut self.isolate);
            let cx = v8::Local::new(hs, &self.context);
            let s = &mut v8::ContextScope::new(hs, cx);
            out = f(s, &g);
            s.perform_microtask_checkpoint();
            let t = v8::Local::new(s, &self.take);
            let u = v8::undefined(s).into();
            n = t.call(s, u, &[]).and_then(|v| v.int32_value(s)).unwrap_or(0) as usize;
            if n > 0 { run_words(n); }
            ctx().sent = 0;
        }
        (out, n > 0)
    }
    pub fn eval(&mut self, name: &str, code: &str) -> Result<String, String> { self.with(|s, _| eval(s, name, code)).0 }
    pub fn message(&mut self, ch: &str, json: &str) {
        self.with(|s, g| {
            let f = v8::Local::new(s, g.message);
            let (a, b) = (v8::String::new(s, ch).unwrap().into(), v8::String::new(s, json).unwrap().into());
            call(s, f, &[a, b]);
        });
    }
    /// One screen refresh. Returns true if the world drew a frame.
    pub fn frame(&mut self, now: f64) -> bool {
        self.with(|s, g| {
            let f = v8::Local::new(s, g.frame);
            let a = v8::Number::new(s, now).into();
            call(s, f, &[a]);
        }).1
    }
    /// Garbage collector housekeeping between frames.
    pub fn idle(&mut self) {
        let held = self.ctx.stage.held;
        if (held - self.ctx.told).abs() > 1 << 20 { self.isolate.adjust_amount_of_external_allocated_memory(held - self.ctx.told); self.ctx.told = held; }
        self.isolate.clear_kept_objects(); // WeakRefs are only released between turns
        let mut pumped = false;
        {
            v8::scope!(let hs, &mut self.isolate);
            let cx = v8::Local::new(hs, &self.context);
            let s = &mut v8::ContextScope::new(hs, cx);
            while v8::Platform::pump_message_loop(&v8::V8::get_current_platform(), s, false) { pumped = true; }
        }
        if pumped { self.with(|_, _| ()); }
    }
    pub fn low_memory(&mut self) { self.isolate.low_memory_notification(); self.idle(); }
    pub fn heap_mb(&mut self) -> f64 { self.isolate.get_heap_statistics().used_heap_size() as f64 / 1048576. }
}
struct World0<'a> { frame: &'a v8::Global<v8::Function>, message: &'a v8::Global<v8::Function> }

fn put<'s>(s: &mut v8::PinScope<'s, '_>, o: v8::Local<'s, v8::Object>, k: &str, v: v8::Local<'s, v8::Value>) {
    let k = v8::String::new(s, k).unwrap();
    o.set(s, k.into(), v);
}
fn call<'s>(s: &mut v8::PinScope<'s, '_>, f: v8::Local<'s, v8::Function>, a: &[v8::Local<'s, v8::Value>]) {
    v8::tc_scope!(let t, s);
    let u = v8::undefined(t).into();
    if f.call(t, u, a).is_none() {
        let m = t.stack_trace().or_else(|| t.exception()).map(|e| e.to_rust_string_lossy(t)).unwrap_or_default();
        crate::log(&format!("script error: {m}"));
    }
}
fn eval(s: &mut v8::PinScope, name: &str, code: &str) -> Result<String, String> {
    v8::tc_scope!(let t, s);
    let src = v8::String::new(t, code).ok_or("source too long")?;
    let n = v8::String::new(t, name).unwrap().into();
    let origin = v8::ScriptOrigin::new(t, n, 0, 0, false, 0, None, false, false, false, None);
    let r = v8::Script::compile(t, src, Some(&origin)).and_then(|c| c.run(t));
    match r {
        Some(v) => Ok(v.to_rust_string_lossy(t)),
        None => {
            let line = t.message().and_then(|m| m.get_line_number(t)).unwrap_or(0);
            Err(format!("{name}:{line}: {}", t.stack_trace().or_else(|| t.exception()).map(|e| e.to_rust_string_lossy(t)).unwrap_or_default()))
        }
    }
}

/// Runs a `module.exports = ...` file in a throwaway engine and returns the value as JSON.
pub fn json_of(code: &str) -> String {
    let mut iso = v8::Isolate::new(Default::default());
    v8::scope!(let hs, &mut iso);
    let cx = v8::Context::new(hs, Default::default());
    let s = &mut v8::ContextScope::new(hs, cx);
    eval(s, "json", &format!("var module = {{}};\n{code}\n;JSON.stringify(module.exports)")).unwrap_or_else(|e| { crate::log(&e); "[]".into() })
}

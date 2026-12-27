//! `--shot=WORLD[,WORLD]|all --out=DIR`: runs worlds without a window at a fixed clock and random seed and saves pictures.
use crate::{arg, canvas::Stage, flag, gfx::Gpu, js::World, scripts};
use skia_safe::{image::CachingHint, AlphaType, ColorType, ImageInfo};
use std::time::Instant;

pub fn run() -> i32 {
    let which = arg("shot").unwrap();
    let out = arg("out").unwrap_or_else(|| ".".into());
    let (w, h) = arg("size").and_then(|s| s.split_once('x').and_then(|(a, b)| Some((a.parse().ok()?, b.parse().ok()?)))).unwrap_or((1920, 1080));
    let scale: f64 = arg("scale").and_then(|s| s.parse().ok()).unwrap_or(1.);
    let secs: f64 = arg("seconds").and_then(|s| s.parse().ok()).unwrap_or(8.);
    let icons = arg("icons").and_then(|p| std::fs::read_to_string(p).ok()).unwrap_or_else(|| "[]".into());
    let extra = arg("eval").unwrap_or_default();
    crate::lang::set(&arg("lang").unwrap_or_else(|| "en".into()));
    let worlds: Vec<String> = if which == "all" { scripts::FILES.iter().filter_map(|(n, _)| n.strip_prefix("modes/")?.strip_suffix(".js").map(str::to_string)).collect() } else { which.split(',').map(str::to_string).collect() };
    std::fs::create_dir_all(&out).ok();
    let gpu = if flag("cpu") { None } else { Some(Gpu::new().expect("no Direct3D 12 GPU")) };
    let mut bad = 0;
    for id in worlds {
        let t = Instant::now();
        let ctx = gpu.as_ref().map(|g| g.context().unwrap());
        let (dc, q) = match ctx { Some((c, q)) => (Some(c), Some(q)), None => (None, None) };
        let mut stage = Stage::new(dc);
        if !flag("skiamem") { stage.device = gpu.as_ref().map(|g| g.device.clone()); } // same canvas memory as on the desktop
        if let (Some(g), Some(q), false) = (gpu.as_ref(), q.as_ref(), flag("nomasks")) { stage.masks = crate::masks::Masks::new(&g.device, q); }
        stage.dmsaa = flag("dmsaa");
        let init = format!(r#"{{"width":{w},"height":{h},"search":"","seed":12345,"insets":{{"top":0,"bottom":0,"left":0,"right":0}},"settings":{{"mode":"{id}","fps":60,"scale":{scale},"mouse":true,"humor":true,"lang":"{}","names":{}}}}}"#, crate::lang::id(), crate::lang::names());
        let mut world = match World::new(stage, &init, &format!("[{id}] ")) { Ok(w) => w, Err(e) => { println!("{id}: FAILED {e}"); bad += 1; continue; } };
        if let Err(e) = world.eval("icons", &format!("E.setIcons({icons});{extra}")) { println!("{id}: {e}"); bad += 1; }
        let boot = t.elapsed().as_secs_f64();
        let n = (secs * 30.) as usize;
        let t = Instant::now();
        let (mut js, mut sub, mut rest) = (0f64, 0f64, 0f64);
        let (mut worst, mut half, mut half_replay) = (0f64, Instant::now(), 0.);
        let mut prof = None;
        for i in 0..n {
            if i == (if flag("hitches") { 0 } else { n / 2 }) && (flag("prof") || flag("hitches")) { prof = Some(crate::prof::start()); }
            if i == n / 2 { half = Instant::now(); half_replay = world.ctx.replay_ms; world.ctx.stage.draws = 0; }
            let f = Instant::now();
            if let Err(e) = world.eval("frame", "__tick(1000/30);E.frame(1/30);") { println!("{id}: {e}"); bad += 1; break; }
            let a = f.elapsed().as_secs_f64();
            world.ctx.stage.flush();
            if i % 90 == 89 { world.ctx.stage.tidy(); }
            if let Some(g) = world.ctx.stage.gpu.as_mut() { if i % 4 == 3 { g.flush_submit_and_sync_cpu().ok(); } }
            let b = f.elapsed().as_secs_f64();
            world.idle();
            if i >= n / 2 { js += a * 1000.; sub += (b - a) * 1000.; rest += f.elapsed().as_secs_f64() * 1000. - b * 1000.; }
            if flag("hitches") && f.elapsed().as_secs_f64() > 0.02 { println!("   frame {i}: script+replay {:.0} ms, submit {:.0} ms", a * 1000., (b - a) * 1000.); }
            if i > 5 { worst = worst.max(f.elapsed().as_secs_f64() * 1000.); }
        }
        if let Some(p) = prof { p.report(); }
        let k = (n - n / 2).max(1) as f64;
        let per = half.elapsed().as_secs_f64() * 1000. / k;
        println!("{id}: boot {boot:.2}s, {n} frames in {:.1}s, later frames {per:.2} ms (script {:.2}, replay {:.2}, submit {:.2}, idle {:.2} ms, {:.0} draws), worst {worst:.0} ms, {} canvases {} MB, js heap {:.0} MB", t.elapsed().as_secs_f64(), (js - world.ctx.replay_ms + half_replay) / k, (world.ctx.replay_ms - half_replay) / k, sub / k, rest / k, world.ctx.stage.draws as f64 / k, world.ctx.stage.count(), world.ctx.stage.held >> 20, world.heap_mb());
        if let Some(g) = world.ctx.stage.gpu.as_ref() { let u = g.resource_cache_usage(); println!("   skia cache {} items {} MB, purgeable {} MB, vram {} MB", u.resource_count, u.resource_bytes >> 20, g.resource_cache_purgeable_bytes() >> 20, crate::gfx::vram(&gpu.as_ref().unwrap().adapter)); }
        if let Some(m) = &world.ctx.stage.masks { println!("   shape sheets {} MB", m.mb()); }
        let Some(img) = world.ctx.stage.snapshot(1) else { println!("{id}: nothing drawn"); bad += 1; continue };
        let info = ImageInfo::new((img.width(), img.height()), ColorType::RGBA8888, AlphaType::Unpremul, None);
        let mut px = vec![0u8; (img.width() * img.height() * 4) as usize];
        img.read_pixels_with_context(world.ctx.stage.gpu.as_mut(), &info, &mut px, (img.width() * 4) as usize, (0, 0), CachingHint::Disallow);
        let raster = skia_safe::images::raster_from_data(&info, skia_safe::Data::new_copy(&px), (img.width() * 4) as usize).unwrap();
        let png = raster.encode(None, skia_safe::EncodedImageFormat::PNG, None).unwrap();
        std::fs::write(format!("{out}/{id}.png"), png.as_bytes()).unwrap();
    }
    if bad > 0 { 1 } else { 0 }
}

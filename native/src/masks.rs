//! Irregular shapes. Skia smooths these on the CPU and then makes a new GPU texture for every single one, every frame.
//! Here the same CPU code paints them side by side into one sheet (on several threads, see pool.rs), which is uploaded once per frame.
use skia_safe::{canvas::SrcRectConstraint, gpu::{self, d3d::TextureResourceInfo, DirectContext, Protected, SurfaceOrigin}, AlphaType, Canvas, ClipOp, ColorType, FilterMode, IRect, Image, Matrix, MipmapMode, Paint, Path, Rect, SamplingOptions, Shader, TileMode};
use windows::{core::{Interface, Result}, Win32::{Graphics::{Direct3D12::*, Dxgi::Common::*}}};

const SIZE: i32 = 2048;
const PAGES: usize = 4;

struct Page { cpu: Vec<u8>, tex: ID3D12Resource, img: Image, shelves: Vec<(i32, i32, i32)>, top: i32, used: bool } // shelf: y, height, used width
struct Upload { alloc: ID3D12CommandAllocator, list: ID3D12GraphicsCommandList, buf: ID3D12Resource, ptr: *mut u8, rows: i32, done: u64 }
pub struct Masks { jobs: crate::pool::Jobs, dev: ID3D12Device, queue: ID3D12CommandQueue, pages: Vec<Page>, ups: Vec<Upload>, fence: ID3D12Fence, tick: u64 }

fn nearest() -> SamplingOptions { SamplingOptions::new(FilterMode::Nearest, MipmapMode::None) }

/// A shape that has been painted into a sheet: where it is there, and where it belongs on the canvas.
pub struct Mask { img: Image, src: IRect, dst: IRect }

impl Mask {
    /// Fills the shape with the paint's colour or gradient (`m` = the canvas transform).
    pub fn draw(&self, k: &Canvas, m: &Matrix, p: &Paint) {
        let mut q = p.clone();
        q.set_style(skia_safe::PaintStyle::Fill).set_path_effect(None).set_anti_alias(false);
        if let Some(s) = p.shader() { q.set_shader(s.with_local_matrix(m)); }
        k.save();
        k.reset_matrix();
        k.draw_image_rect_with_sampling_options(&self.img, Some((&Rect::from(self.src), SrcRectConstraint::Fast)), Rect::from(self.dst), nearest(), &q);
        k.restore();
    }
    pub fn clip(&self, k: &Canvas, m: &Matrix) {
        let at = Matrix::translate((self.dst.left - self.src.left, self.dst.top - self.src.top));
        k.reset_matrix();
        k.clip_rect(Rect::from(self.dst), None, false);
        if let Some(s) = self.img.to_shader((TileMode::Clamp, TileMode::Clamp), nearest(), &at) { let s: Shader = s; k.clip_shader(s, ClipOp::Intersect); }
        k.concat(m);
    }
}

impl Masks {
    pub fn new(dev: &ID3D12Device, queue: &ID3D12CommandQueue) -> Option<Masks> {
        let fence = unsafe { dev.CreateFence(0, D3D12_FENCE_FLAG_NONE) }.ok()?;
        Some(Masks { jobs: Default::default(), dev: dev.clone(), queue: queue.clone(), pages: vec![], ups: vec![], fence, tick: 0 })
    }

    fn page(&self, ctx: &mut DirectContext) -> Option<Page> {
        let desc = D3D12_RESOURCE_DESC { Dimension: D3D12_RESOURCE_DIMENSION_TEXTURE2D, Width: SIZE as u64, Height: SIZE as u32, DepthOrArraySize: 1, MipLevels: 1, Format: DXGI_FORMAT_R8_UNORM, SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 }, ..Default::default() };
        let heap = D3D12_HEAP_PROPERTIES { Type: D3D12_HEAP_TYPE_DEFAULT, ..Default::default() };
        let mut r: Option<ID3D12Resource> = None;
        unsafe { self.dev.CreateCommittedResource(&heap, D3D12_HEAP_FLAG_NONE, &desc, D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE, None, &mut r) }.ok()?;
        let tex = r?;
        let info = TextureResourceInfo { resource: tex.clone(), alloc: None, resource_state: D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE, format: DXGI_FORMAT_R8_UNORM, sample_count: 1, level_count: 1, sample_quality_pattern: 0, protected: Protected::No };
        let t = unsafe { gpu::backend_textures::make_d3d((SIZE, SIZE), &info, "masks") };
        let img = gpu::images::borrow_texture_from(ctx, &t, SurfaceOrigin::TopLeft, ColorType::Alpha8, AlphaType::Premul, None)?;
        let cpu = vec![0u8; (SIZE * SIZE) as usize];
        Some(Page { cpu, tex, img, shelves: vec![], top: 0, used: true })
    }

    fn place(p: &mut Page, w: i32, h: i32) -> Option<(i32, i32)> {
        let (w, h) = (w + 1, h + 1);
        let mut best: Option<usize> = None;
        for (i, s) in p.shelves.iter().enumerate() {
            if s.1 >= h && s.1 <= h * 3 / 2 + 8 && SIZE - s.2 >= w && best.is_none_or(|b| p.shelves[b].1 > s.1) { best = Some(i); }
        }
        let i = match best {
            Some(i) => i,
            None => {
                let tall = (h + 7) & !7;
                let tall = if p.top + tall <= SIZE { tall } else { h };
                if p.top + tall > SIZE { return None; }
                p.shelves.push((p.top, tall, 0));
                p.top += tall;
                p.shelves.len() - 1
            }
        };
        let s = &mut p.shelves[i];
        s.2 += w;
        Some((s.2 - w, s.0))
    }

    /// Has `path` (`m` = transform) painted into a sheet, filled or with the pen of `stroke` (not for sharp corners). Err = does not fit, Ok(None) = nothing visible.
    pub fn add(&mut self, ctx: &mut DirectContext, path: &Path, stroke: Option<&Paint>, m: &Matrix, visible: Option<IRect>) -> std::result::Result<Option<Mask>, ()> {
        let Some(v) = visible else { return Ok(None) };
        let mut b = *path.bounds();
        if let Some(s) = stroke { let r = s.stroke_width() * if s.stroke_cap() == skia_safe::PaintCap::Square { 0.71 } else { 0.5 }; b.outset((r, r)); }
        let b = m.map_rect(b).0;
        if !(b.left.is_finite() && b.right.is_finite() && b.top.is_finite() && b.bottom.is_finite()) { return Err(()); }
        let d = IRect::new((b.left.floor().max(-1e6) as i32 - 1).max(v.left), (b.top.floor().max(-1e6) as i32 - 1).max(v.top), (b.right.ceil().min(1e6) as i32 + 1).min(v.right), (b.bottom.ceil().min(1e6) as i32 + 1).min(v.bottom));
        let (w, h) = (d.right - d.left, d.bottom - d.top);
        if w <= 0 || h <= 0 { return Ok(None); }
        if w >= SIZE || h >= SIZE || w * h > 400_000 { return Err(()); } // huge ones cost less the usual way
        let mut n = 0;
        let (x, y) = loop {
            if n == self.pages.len() {
                if n >= PAGES { return Err(()); }
                let p = self.page(ctx).ok_or(())?;
                self.pages.push(p);
            }
            if let Some(at) = Self::place(&mut self.pages[n], w, h) { break at; }
            n += 1;
        };
        let src = IRect::from_xywh(x, y, w, h);
        let p = &mut self.pages[n];
        p.used = true;
        let mut at = Matrix::translate((-d.left, -d.top));
        at.pre_concat(m);
        let to = unsafe { p.cpu.as_mut_ptr().add((y * SIZE + x) as usize) };
        self.jobs.add(crate::pool::Job { path: path.clone(), stroke: stroke.cloned(), ctm: *m, m: at, to, row: SIZE as usize, w, h });
        Ok(Some(Mask { img: p.img.clone(), src, dst: d }))
    }

    /// Sends the sheets to the GPU. Must come right before Skia's own flush. `keep` = something still uses what is in them.
    pub fn upload(&mut self, keep: bool) {
        self.jobs.finish();
        if self.pages.iter().all(|p| p.top == 0) { return; }
        if let Err(e) = self.copy() { crate::log(&format!("shape upload: {e}")); }
        if !keep { for p in &mut self.pages { p.top = 0; p.shelves.clear(); } }
    }
    fn copy(&mut self) -> Result<()> {
        unsafe {
            let rows: i32 = self.pages.iter().map(|p| p.top).sum();
            let done = self.fence.GetCompletedValue();
            // the smallest finished buffer that is large enough
            let mut at = (0..self.ups.len()).filter(|i| self.ups[*i].done <= done && self.ups[*i].rows >= rows).min_by_key(|i| self.ups[*i].rows);
            if at.is_none() {
                if let Some(i) = (0..self.ups.len()).find(|i| self.ups[*i].done <= done) { self.ups.swap_remove(i); } // too small: replace it
                let rows = (rows + 255) / 256 * 256;
                let heap = D3D12_HEAP_PROPERTIES { Type: D3D12_HEAP_TYPE_UPLOAD, ..Default::default() };
                let desc = D3D12_RESOURCE_DESC { Dimension: D3D12_RESOURCE_DIMENSION_BUFFER, Width: (rows * SIZE) as u64, Height: 1, DepthOrArraySize: 1, MipLevels: 1, SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 }, Layout: D3D12_TEXTURE_LAYOUT_ROW_MAJOR, ..Default::default() };
                let mut r: Option<ID3D12Resource> = None;
                self.dev.CreateCommittedResource(&heap, D3D12_HEAP_FLAG_NONE, &desc, D3D12_RESOURCE_STATE_GENERIC_READ, None, &mut r)?;
                let buf = r.unwrap();
                let mut ptr = std::ptr::null_mut();
                buf.Map(0, None, Some(&mut ptr))?;
                let alloc: ID3D12CommandAllocator = self.dev.CreateCommandAllocator(D3D12_COMMAND_LIST_TYPE_DIRECT)?;
                let list: ID3D12GraphicsCommandList = self.dev.CreateCommandList(0, D3D12_COMMAND_LIST_TYPE_DIRECT, &alloc, None)?;
                list.Close()?;
                self.ups.push(Upload { alloc, list, buf, ptr: ptr as *mut u8, rows, done: 0 });
                at = Some(self.ups.len() - 1);
            }
            let u = &mut self.ups[at.unwrap()];
            u.alloc.Reset()?;
            u.list.Reset(&u.alloc, None)?;
            let mut row = 0;
            for p in self.pages.iter_mut().filter(|p| p.top > 0) {
                std::ptr::copy_nonoverlapping(p.cpu.as_ptr(), u.ptr.add((row * SIZE) as usize), (p.top * SIZE) as usize);
                let turn = |a, b| D3D12_RESOURCE_BARRIER { Type: D3D12_RESOURCE_BARRIER_TYPE_TRANSITION, Flags: D3D12_RESOURCE_BARRIER_FLAG_NONE, Anonymous: D3D12_RESOURCE_BARRIER_0 { Transition: std::mem::ManuallyDrop::new(D3D12_RESOURCE_TRANSITION_BARRIER { pResource: std::mem::transmute_copy(&p.tex), Subresource: 0, StateBefore: a, StateAfter: b }) } };
                u.list.ResourceBarrier(&[turn(D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE, D3D12_RESOURCE_STATE_COPY_DEST)]);
                let to = D3D12_TEXTURE_COPY_LOCATION { pResource: std::mem::transmute_copy(&p.tex), Type: D3D12_TEXTURE_COPY_TYPE_SUBRESOURCE_INDEX, Anonymous: D3D12_TEXTURE_COPY_LOCATION_0 { SubresourceIndex: 0 } };
                let from = D3D12_TEXTURE_COPY_LOCATION { pResource: std::mem::transmute_copy(&u.buf), Type: D3D12_TEXTURE_COPY_TYPE_PLACED_FOOTPRINT, Anonymous: D3D12_TEXTURE_COPY_LOCATION_0 { PlacedFootprint: D3D12_PLACED_SUBRESOURCE_FOOTPRINT { Offset: (row * SIZE) as u64, Footprint: D3D12_SUBRESOURCE_FOOTPRINT { Format: DXGI_FORMAT_R8_UNORM, Width: SIZE as u32, Height: p.top as u32, Depth: 1, RowPitch: SIZE as u32 } } } };
                u.list.CopyTextureRegion(&to, 0, 0, 0, &from, None);
                u.list.ResourceBarrier(&[turn(D3D12_RESOURCE_STATE_COPY_DEST, D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE)]);
                row += p.top;
            }
            u.list.Close()?;
            self.queue.ExecuteCommandLists(&[Some(u.list.cast()?)]);
            self.tick += 1;
            u.done = self.tick;
            self.queue.Signal(&self.fence, self.tick)
        }
    }
    /// Every few seconds: drops sheets and buffers that only the start of a world needed.
    pub fn trim(&mut self) {
        while self.pages.last().is_some_and(|p| !p.used && p.top == 0) { self.pages.pop(); }
        for p in &mut self.pages { p.used = false; }
        let (done, most) = (unsafe { self.fence.GetCompletedValue() }, self.pages.len() as i32 * SIZE);
        self.ups.retain(|u| u.done > done || (u.done + 600 > done && u.rows <= most));
    }
    /// Gives the memory back; only when the GPU is idle.
    pub fn free(&mut self) { self.jobs.finish(); self.pages.clear(); self.ups.clear(); }
    pub fn mb(&self) -> i32 { self.pages.len() as i32 * 8 + self.ups.iter().map(|u| u.rows * SIZE).sum::<i32>() / (1 << 20) }
}
impl Drop for Masks {
    fn drop(&mut self) { crate::gfx::idle(&self.queue); }
}

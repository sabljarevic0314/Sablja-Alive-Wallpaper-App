//! Direct3D 12 + DirectComposition. One device for the whole app; every monitor has its own queue, Skia context and swap chain.
use skia_safe::{
    gpu::{self, d3d::{BackendContext, TextureResourceInfo}, BackendRenderTarget, DirectContext, FlushInfo, Protected, SurfaceOrigin},
    BlendMode, ColorType, Paint, Surface,
};
use windows::{
    core::{Interface, Result},
    Win32::{
        Foundation::{CloseHandle, HANDLE, HWND, RECT},
        Graphics::{
            Direct3D::D3D_FEATURE_LEVEL_11_0,
            Direct3D12::*,
            DirectComposition::*,
            Dxgi::{Common::*, *},
        },
        System::Threading::WaitForSingleObjectEx,
    },
};

#[derive(Clone)]
pub struct Gpu {
    pub factory: IDXGIFactory4,
    pub adapter: IDXGIAdapter1,
    pub device: ID3D12Device,
    pub name: String,
}
// SAFETY: D3D12 devices, DXGI factories and adapters are free-threaded
unsafe impl Send for Gpu {}
unsafe impl Sync for Gpu {}

impl Gpu {
    pub fn new() -> Result<Gpu> {
        unsafe {
            let factory: IDXGIFactory4 = CreateDXGIFactory1()?;
            let mut i = 0;
            loop {
                // adapter 0 is the one Windows picked for this app (the power-saving one on laptops, unless the user chose otherwise)
                let adapter = factory.EnumAdapters1(i)?;
                i += 1;
                let d = adapter.GetDesc1()?;
                if DXGI_ADAPTER_FLAG(d.Flags as _) & DXGI_ADAPTER_FLAG_SOFTWARE != DXGI_ADAPTER_FLAG_NONE { continue; }
                let mut device: Option<ID3D12Device> = None;
                if D3D12CreateDevice(&adapter, D3D_FEATURE_LEVEL_11_0, &mut device).is_ok() {
                    let name = String::from_utf16_lossy(&d.Description).trim_end_matches('\0').to_string();
                    return Ok(Gpu { factory, adapter, device: device.unwrap(), name });
                }
            }
        }
    }
    pub fn context(&self) -> Result<(DirectContext, ID3D12CommandQueue)> {
        unsafe {
            let queue: ID3D12CommandQueue = self.device.CreateCommandQueue(&D3D12_COMMAND_QUEUE_DESC { Type: D3D12_COMMAND_LIST_TYPE_DIRECT, ..Default::default() })?;
            let b = BackendContext { adapter: self.adapter.clone(), device: self.device.clone(), queue: queue.clone(), memory_allocator: None, protected_context: Protected::No };
            let mut o = gpu::ContextOptions::default();
            o.disable_distance_field_paths = true; // its small-shape cache thrashes with hundreds of moving shapes; see masks.rs
            let mut c = gpu::direct_contexts::make_d3d(&b, Some(&o)).ok_or_else(|| windows::core::Error::from_hresult(windows::core::HRESULT(-1)))?;
            // never reached: Skia would flush in the middle of a frame, before the shapes are uploaded. `tidy` keeps the cache small.
            c.set_resource_cache_limit(512 << 20);
            Ok((c, queue))
        }
    }
    /// The output showing this part of the desktop, on whichever adapter drives it. Used to wait for its refresh.
    pub fn output_for(&self, r: RECT) -> Option<IDXGIOutput> {
        unsafe {
            let factory: IDXGIFactory4 = CreateDXGIFactory1().ok()?; // a fresh one: an old factory does not see monitors plugged in later
            let (cx, cy) = ((r.left + r.right) / 2, (r.top + r.bottom) / 2);
            let mut a = 0;
            while let Ok(ad) = factory.EnumAdapters1(a) {
                a += 1;
                let mut o = 0;
                while let Ok(out) = ad.EnumOutputs(o) {
                    o += 1;
                    let Ok(d) = out.GetDesc() else { continue };
                    let q = d.DesktopCoordinates;
                    if cx >= q.left && cx < q.right && cy >= q.top && cy < q.bottom { return Some(out); }
                }
            }
            None
        }
    }
}

/// Two frames may be on their way, so processor and graphics card work at the same time instead of waiting for each other.
const BUFFERS: u32 = 3;

/// What one wallpaper window shows: a swap chain at render scale that the compositor stretches to the window.
pub struct Screen {
    queue: ID3D12CommandQueue,
    swap: IDXGISwapChain3,
    wait: HANDLE,
    back: Vec<(Surface, BackendRenderTarget)>,
    dcomp: IDCompositionDevice,
    _target: IDCompositionTarget,
    visual: IDCompositionVisual,
    size: (i32, i32),
    window: (i32, i32),
}

impl Screen {
    pub fn new(gpu: &Gpu, queue: &ID3D12CommandQueue, ctx: &mut DirectContext, hwnd: HWND, window: (i32, i32), size: (i32, i32)) -> Result<Screen> {
        unsafe {
            let desc = DXGI_SWAP_CHAIN_DESC1 {
                Width: size.0 as u32,
                Height: size.1 as u32,
                Format: DXGI_FORMAT_B8G8R8A8_UNORM,
                SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 },
                BufferUsage: DXGI_USAGE_RENDER_TARGET_OUTPUT,
                BufferCount: BUFFERS,
                Scaling: DXGI_SCALING_STRETCH,
                SwapEffect: DXGI_SWAP_EFFECT_FLIP_DISCARD,
                AlphaMode: DXGI_ALPHA_MODE_IGNORE,
                Flags: DXGI_SWAP_CHAIN_FLAG_FRAME_LATENCY_WAITABLE_OBJECT.0 as u32,
                ..Default::default()
            };
            let swap: IDXGISwapChain3 = gpu.factory.CreateSwapChainForComposition(queue, &desc, None)?.cast()?;
            swap.SetMaximumFrameLatency(2)?;
            let wait = swap.GetFrameLatencyWaitableObject();
            let dcomp: IDCompositionDevice = DCompositionCreateDevice(None::<&IDXGIDevice>)?;
            let target = dcomp.CreateTargetForHwnd(hwnd, true)?;
            let visual = dcomp.CreateVisual()?;
            visual.SetContent(&swap)?;
            visual.SetBitmapInterpolationMode(DCOMPOSITION_BITMAP_INTERPOLATION_MODE_LINEAR)?;
            target.SetRoot(&visual)?;
            let mut s = Screen { queue: queue.clone(), swap, wait, back: vec![], dcomp, _target: target, visual, size, window };
            s.wrap(ctx)?;
            s.place()?;
            Ok(s)
        }
    }
    fn place(&self) -> Result<()> {
        unsafe {
            let m = windows_numerics::Matrix3x2 { m11: self.window.0 as f32 / self.size.0 as f32, m12: 0., m21: 0., m22: self.window.1 as f32 / self.size.1 as f32, m31: 0., m32: 0. };
            self.visual.SetTransform2(&m)?;
            self.dcomp.Commit()
        }
    }
    fn wrap(&mut self, ctx: &mut DirectContext) -> Result<()> {
        for i in 0..BUFFERS {
            let resource: ID3D12Resource = unsafe { self.swap.GetBuffer(i)? };
            let info = TextureResourceInfo { resource, alloc: None, resource_state: D3D12_RESOURCE_STATE_PRESENT, format: DXGI_FORMAT_B8G8R8A8_UNORM, sample_count: 1, level_count: 1, sample_quality_pattern: 0, protected: Protected::No };
            let rt = gpu::backend_render_targets::make_d3d(self.size, &info);
            let s = gpu::surfaces::wrap_backend_render_target(ctx, &rt, SurfaceOrigin::TopLeft, ColorType::BGRA8888, None, None).ok_or_else(|| windows::core::Error::from_hresult(windows::core::HRESULT(-1)))?;
            self.back.push((s, rt));
        }
        Ok(())
    }
    /// Waits while two frames are still on their way to the screen, so they never queue up.
    pub fn ready(&self) { unsafe { WaitForSingleObjectEx(self.wait, 100, false); } }

    pub fn show(&mut self, ctx: &mut DirectContext, mut img: Surface) -> Result<()> {
        let size = (img.width(), img.height());
        if size != self.size {
            ctx.flush_submit_and_sync_cpu().ok();
            idle(&self.queue);
            self.back.clear();
            ctx.free_gpu_resources();
            unsafe { self.swap.ResizeBuffers(BUFFERS, size.0 as u32, size.1 as u32, DXGI_FORMAT_UNKNOWN, DXGI_SWAP_CHAIN_FLAG_FRAME_LATENCY_WAITABLE_OBJECT)?; }
            self.size = size;
            self.wrap(ctx)?;
            self.place()?;
        }
        let i = unsafe { self.swap.GetCurrentBackBufferIndex() } as usize;
        let s = &mut self.back[i].0;
        let mut p = Paint::default();
        p.set_blend_mode(BlendMode::Src);
        img.draw(s.canvas(), (0, 0), skia_safe::SamplingOptions::default(), Some(&p));
        drop(img);
        ctx.flush_surface_with_access(s, skia_safe::surface::BackendSurfaceAccess::Present, &FlushInfo::default());
        ctx.submit(None);
        unsafe { self.swap.Present(1, DXGI_PRESENT(0)).ok() }
    }
}
impl Drop for Screen {
    fn drop(&mut self) {
        unsafe {
            let _ = self.visual.SetContent(None::<&windows::core::IUnknown>);
            let _ = self.dcomp.Commit();
            idle(&self.queue); // the last Present may still be running: DXGI aborts the process if its buffers go first
            self.back.clear();
            let _ = CloseHandle(self.wait);
        }
    }
}
/// A canvas in video memory of its own. Skia would carve it out of 64 MB blocks, and one small canvas that lives on
/// keeps a whole block: after a few world changes that was over 1 GB. The caller clears it.
pub fn canvas_texture(d: &ID3D12Device, ctx: &mut DirectContext, w: i32, h: i32, props: &skia_safe::SurfaceProps) -> Option<Surface> {
    let desc = D3D12_RESOURCE_DESC {
        Dimension: D3D12_RESOURCE_DIMENSION_TEXTURE2D, Alignment: 0, Width: w as u64, Height: h as u32, DepthOrArraySize: 1, MipLevels: 1, Format: DXGI_FORMAT_B8G8R8A8_UNORM,
        SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 }, Layout: D3D12_TEXTURE_LAYOUT_UNKNOWN, Flags: D3D12_RESOURCE_FLAG_ALLOW_RENDER_TARGET,
    };
    let heap = D3D12_HEAP_PROPERTIES { Type: D3D12_HEAP_TYPE_DEFAULT, ..Default::default() };
    let clear = D3D12_CLEAR_VALUE { Format: DXGI_FORMAT_B8G8R8A8_UNORM, Anonymous: D3D12_CLEAR_VALUE_0 { Color: [0.; 4] } };
    let mut r: Option<ID3D12Resource> = None;
    unsafe { d.CreateCommittedResource(&heap, D3D12_HEAP_FLAG_CREATE_NOT_ZEROED, &desc, D3D12_RESOURCE_STATE_RENDER_TARGET, Some(&clear), &mut r) }.ok()?;
    let info = TextureResourceInfo { resource: r?, alloc: None, resource_state: D3D12_RESOURCE_STATE_RENDER_TARGET, format: DXGI_FORMAT_B8G8R8A8_UNORM, sample_count: 1, level_count: 1, sample_quality_pattern: 0, protected: Protected::No };
    let t = unsafe { gpu::backend_textures::make_d3d((w, h), &info, "canvas") };
    gpu::surfaces::wrap_backend_texture(ctx, &t, SurfaceOrigin::TopLeft, 0, ColorType::BGRA8888, None, Some(props))
}
/// Drops cached GPU memory that was not used lately. Between frames only.
pub fn tidy(c: &mut DirectContext) {
    c.perform_deferred_cleanup(std::time::Duration::from_secs(2), None);
    let over = c.resource_cache_usage().resource_bytes.saturating_sub(48 << 20);
    if over > 0 { c.purge_unlocked_resource_bytes(over, true); }
}
/// Waits until everything given to this queue is finished, presents included.
pub fn idle(q: &ID3D12CommandQueue) {
    unsafe {
        let mut d: Option<ID3D12Device> = None;
        if q.GetDevice(&mut d).is_err() { return; }
        let Some(d) = d else { return };
        let Ok(f) = d.CreateFence::<ID3D12Fence>(0, D3D12_FENCE_FLAG_NONE) else { return };
        if q.Signal(&f, 1).is_err() { return; }
        for _ in 0..500 { if f.GetCompletedValue() >= 1 { return; } std::thread::sleep(std::time::Duration::from_millis(2)); }
    }
}
/// Video memory this process uses on the adapter, in MB.
pub fn vram(a: &IDXGIAdapter1) -> u64 {
    let mut i = DXGI_QUERY_VIDEO_MEMORY_INFO::default();
    a.cast::<IDXGIAdapter3>().ok().and_then(|a| unsafe { a.QueryVideoMemoryInfo(0, DXGI_MEMORY_SEGMENT_GROUP_LOCAL, &mut i) }.ok()).map(|_| i.CurrentUsage >> 20).unwrap_or(0)
}

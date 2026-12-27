//! Skia writes its GPU programs as text and has Windows compile them the moment a new kind of shape appears: 5-50 ms each,
//! in the middle of the animation, again for every monitor and every start. This stands in for D3DCompile: programs the
//! worlds are known to use come ready-made with the app (shaders.bin), new ones are compiled once and kept on disk.
//!   refresh shaders.bin after a Skia update:  node tools/shaders.js
use std::{collections::HashMap, ffi::{c_char, c_void, CStr}, io::Write, path::PathBuf, sync::{Mutex, OnceLock}};
use windows::{core::{s, w, HRESULT}, Win32::System::LibraryLoader::{GetProcAddress, LoadLibraryExW, LOAD_LIBRARY_SEARCH_SYSTEM32}};

type Compile = unsafe extern "system" fn(*const c_void, usize, *const c_char, *const c_void, *mut c_void, *const c_char, *const c_char, u32, u32, *mut *mut c_void, *mut *mut c_void) -> HRESULT;
type CreateBlob = unsafe extern "system" fn(usize, *mut *mut c_void) -> HRESULT;

static SHIPPED: &[u8] = include_bytes!("../shaders.bin");
const MOST: u64 = 4 << 20; // the file on disk starts over beyond this

struct Dll { compile: Compile, blob: CreateBlob }
fn dll() -> Option<&'static Dll> {
    static D: OnceLock<Option<Dll>> = OnceLock::new();
    D.get_or_init(|| unsafe {
        let h = LoadLibraryExW(w!("d3dcompiler_47.dll"), None, LOAD_LIBRARY_SEARCH_SYSTEM32).ok()?;
        Some(Dll { compile: std::mem::transmute::<_, Compile>(GetProcAddress(h, s!("D3DCompile"))?), blob: std::mem::transmute::<_, CreateBlob>(GetProcAddress(h, s!("D3DCreateBlob"))?) })
    }).as_ref()
}

fn hash(seed: u64, parts: &[&[u8]]) -> u64 {
    let mut h = seed;
    for p in parts { for b in p.iter().chain(&[0xff]) { h = (h ^ *b as u64).wrapping_mul(0x100000001b3); } }
    h ^ (h >> 29)
}

/// Records: key (16 bytes), length (4), check sum (8), program.
fn parse(mut d: &[u8], into: &mut HashMap<[u8; 16], Vec<u8>>) {
    while d.len() >= 28 {
        let n = u32::from_le_bytes(d[16..20].try_into().unwrap()) as usize;
        if d.len() < 28 + n { break; }
        let code = &d[28..28 + n];
        // a damaged file must never reach the graphics driver
        if hash(1, &[code]).to_le_bytes() != d[20..28] { break; }
        into.insert(d[..16].try_into().unwrap(), code.to_vec());
        d = &d[28 + n..];
    }
}
fn record(key: &[u8; 16], code: &[u8]) -> Vec<u8> { [&key[..], &(code.len() as u32).to_le_bytes(), &hash(1, &[code]).to_le_bytes(), code].concat() }

fn file() -> PathBuf { crate::arg("shaders-out").map(PathBuf::from).unwrap_or_else(|| crate::settings::dir().join("shaders.bin")) }
fn known() -> &'static Mutex<HashMap<[u8; 16], Vec<u8>>> {
    static K: OnceLock<Mutex<HashMap<[u8; 16], Vec<u8>>>> = OnceLock::new();
    K.get_or_init(|| {
        let mut m = HashMap::new();
        // when collecting for a new shaders.bin, everything counts as new
        if crate::arg("shaders-out").is_none() { parse(SHIPPED, &mut m); }
        if let Ok(d) = std::fs::read(file()) { if d.len() as u64 > MOST { std::fs::remove_file(file()).ok(); } else { parse(&d, &mut m); } }
        Mutex::new(m)
    })
}

/// Takes the place of the import from d3dcompiler_47.dll for everything linked into this exe.
/// # Safety
/// Same contract as the Windows function.
#[no_mangle]
pub unsafe extern "system" fn D3DCompile(src: *const c_void, len: usize, name: *const c_char, defines: *const c_void, include: *mut c_void, entry: *const c_char, target: *const c_char, f1: u32, f2: u32, code: *mut *mut c_void, err: *mut *mut c_void) -> HRESULT {
    const FAIL: HRESULT = HRESULT(0x80004005u32 as i32);
    let Some(d) = dll() else { return FAIL };
    let plain = !src.is_null() && !code.is_null() && defines.is_null() && include.is_null() && !entry.is_null() && !target.is_null();
    if !plain { return (d.compile)(src, len, name, defines, include, entry, target, f1, f2, code, err); }
    let parts: [&[u8]; 5] = [std::slice::from_raw_parts(src as *const u8, len), CStr::from_ptr(entry).to_bytes(), CStr::from_ptr(target).to_bytes(), &f1.to_le_bytes(), &f2.to_le_bytes()];
    let mut key = [0u8; 16];
    key[..8].copy_from_slice(&hash(0xcbf29ce484222325, &parts).to_le_bytes());
    key[8..].copy_from_slice(&hash(0x9e3779b97f4a7c15, &parts).to_le_bytes());
    if let Some(c) = known().lock().unwrap().get(&key) {
        let mut b = std::ptr::null_mut();
        if (d.blob)(c.len(), &mut b).is_ok() {
            std::ptr::copy_nonoverlapping(c.as_ptr(), bytes(b).0, c.len());
            *code = b;
            if !err.is_null() { *err = std::ptr::null_mut(); }
            return HRESULT(0);
        }
    }
    let r = (d.compile)(src, len, name, defines, include, entry, target, f1, f2, code, err);
    if r.is_ok() && !(*code).is_null() {
        let (p, n) = bytes(*code);
        let c = std::slice::from_raw_parts(p, n).to_vec();
        let mut k = known().lock().unwrap();
        if !k.contains_key(&key) {
            if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(file()) { let _ = f.write_all(&record(&key, &c)); }
            k.insert(key, c);
        }
    }
    r
}

/// ID3DBlob: GetBufferPointer and GetBufferSize follow the three IUnknown methods.
unsafe fn bytes(b: *mut c_void) -> (*mut u8, usize) {
    let t = *(b as *const *const usize);
    let ptr: unsafe extern "system" fn(*mut c_void) -> *mut u8 = std::mem::transmute(*t.add(3));
    let len: unsafe extern "system" fn(*mut c_void) -> usize = std::mem::transmute(*t.add(4));
    (ptr(b), len(b))
}

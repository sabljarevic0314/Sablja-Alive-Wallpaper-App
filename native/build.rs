// Packs the world scripts (../src/renderer, in the order index.html loads them) and the world list into the exe.
use std::{env, fs, path::Path};

fn main() {
    let root = Path::new(&env::var("CARGO_MANIFEST_DIR").unwrap()).parent().unwrap().to_path_buf();
    let dir = root.join("src").join("renderer");
    let html = fs::read_to_string(dir.join("index.html")).expect("src/renderer/index.html");
    println!("cargo:rerun-if-changed={}", dir.join("index.html").display());
    let mut out = String::from("pub const FILES: &[(&str, &str)] = &[\n");
    for part in html.split("<script src=\"").skip(1) {
        let name = part.split('"').next().unwrap();
        if name == "preview.js" { continue; } // browser-only harness
        let path = dir.join(name);
        println!("cargo:rerun-if-changed={}", path.display());
        out += &format!("({name:?}, include_str!({:?})),\n", path.display().to_string());
    }
    out += "];\n";
    fs::write(Path::new(&env::var("OUT_DIR").unwrap()).join("scripts.rs"), out).unwrap();
    // what the settings window shows
    let mut files = vec!["src/renderer/settings.html".to_string(), "assets/icon.png".to_string()];
    let mut thumbs: Vec<String> = fs::read_dir(root.join("assets").join("thumbs")).unwrap().map(|f| format!("assets/thumbs/{}", f.unwrap().file_name().to_string_lossy())).filter(|f| f.ends_with(".webp")).collect();
    thumbs.sort();
    files.append(&mut thumbs);
    let mut out = String::from("const ASSETS: &[(&str, &[u8])] = &[\n");
    for f in files { let p = root.join(&f); println!("cargo:rerun-if-changed={}", p.display()); out += &format!("({f:?}, include_bytes!({:?})),\n", p.display().to_string()); }
    fs::write(Path::new(&env::var("OUT_DIR").unwrap()).join("assets.rs"), out + "];\n").unwrap();
    println!("cargo:rerun-if-changed=build.rs");
    let mut r = winresource::WindowsResource::new();
    r.set_icon(&root.join("assets").join("icon.ico").display().to_string());
    r.set("ProductName", "Sablja Alive Wallpaper").set("FileDescription", "Sablja Alive Wallpaper").set("CompanyName", "Sablja").set("OriginalFilename", "SabljaAliveWallpaper.exe");
    // newer Windows heap (faster for many small blocks, gives memory back sooner), per-monitor DPI
    r.set_manifest(r#"<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0"><application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings>
<dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2</dpiAwareness>
<heapType xmlns="http://schemas.microsoft.com/SMI/2020/WindowsSettings">SegmentHeap</heapType>
</windowsSettings></application>
<compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/></application></compatibility></assembly>"#);
    r.compile().expect("icon + version resource");
    // V8 brings its own C++ library, Skia uses Microsoft's: both define std::terminate (nothing else clashes). Keep the first.
    println!("cargo:rustc-link-arg-bins=/FORCE:MULTIPLE");
    println!("cargo:rustc-link-arg-bins=/IGNORE:4006,4088");
    // V8 is built for the static C runtime, Rust and Skia for the shared one: use a single one (one heap) for all
    println!("cargo:rustc-link-arg-bins=/NODEFAULTLIB:libcmt");
}

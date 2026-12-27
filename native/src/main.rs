// no console window; `--shot` and `--selftest` still print when started from a terminal that captures output
#![windows_subsystem = "windows"]
mod app;
mod canvas;
mod desktop;
mod gfx;
mod js;
mod lang;
mod masks;
mod pace;
mod pool;
mod prof;
mod scripts;
mod settings;
mod shaders;
mod shot;
mod text;
mod ui;
mod wall;

pub fn arg(name: &str) -> Option<String> {
    let p = format!("--{name}=");
    std::env::args().find_map(|a| a.strip_prefix(&p).map(str::to_string))
}
pub fn flag(name: &str) -> bool { let p = format!("--{name}"); std::env::args().any(|a| a == p) }
pub fn log(s: &str) {
    if arg("shot").is_some() { println!("{s}"); } else { settings::write_log(s); }
}

fn main() {
    std::panic::set_hook(Box::new(|p| log(&format!("crash: {p}"))));
    js::init_v8();
    let code = if arg("shot").is_some() { shot::run() } else { app::run() };
    // everything is saved and closed by now; skip the C++ libraries' own exit handlers (DirectX aborts in them)
    unsafe { let _ = windows::Win32::System::Threading::TerminateProcess(windows::Win32::System::Threading::GetCurrentProcess(), code as u32); }
}

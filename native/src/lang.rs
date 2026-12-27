//! Languages of the settings window, tray menu and worlds. Texts: src/text/*.json (app) and src/renderer/text/*.js (worlds).
use serde_json::{json, Map, Value};
use std::sync::{atomic::{AtomicU32, AtomicUsize, Ordering::Relaxed}, OnceLock};

macro_rules! packs { ($($id:literal)*) => { &[$(($id, include_str!(concat!("../../src/text/", $id, ".json")))),*] } }
const PACKS: &[(&str, &str)] = packs!("en" "de" "fr" "es" "pt" "it" "pl" "tr" "ru" "sh" "zh" "ja" "ko");
static NOW: AtomicUsize = AtomicUsize::new(0);
/// Goes up with every change, so that font caches notice.
pub static TURN: AtomicU32 = AtomicU32::new(0);

fn all() -> &'static Vec<Value> {
    static P: OnceLock<Vec<Value>> = OnceLock::new();
    P.get_or_init(|| PACKS.iter().map(|p| serde_json::from_str(p.1).unwrap_or_else(|e| { crate::log(&format!("text {}: {e}", p.0)); json!({}) })).collect())
}
pub fn known(id: &str) -> bool { PACKS.iter().any(|p| p.0 == id) }
pub fn id() -> &'static str { PACKS[NOW.load(Relaxed)].0 }
/// For fonts and the settings page: Chinese, Japanese and Korean draw the same characters differently.
pub fn tag() -> &'static str { match id() { "zh" => "zh-Hans", "sh" => "sr-Latn", l => l } }

/// "auto" = the first Windows display language that there is a translation for.
pub fn set(want: &str) {
    let find = |l: &str| PACKS.iter().position(|p| p.0 == l);
    let new = find(want).or_else(|| windows_languages().iter().find_map(|l| find(match l.split('-').next().unwrap_or("") { "sr" | "hr" | "bs" => "sh", l => l }))).unwrap_or(0);
    if NOW.swap(new, Relaxed) != new { TURN.fetch_add(1, Relaxed); }
}
fn windows_languages() -> Vec<String> {
    use windows::{core::PWSTR, Win32::Globalization::*};
    unsafe {
        let (mut n, mut len) = (0u32, 0u32);
        if GetUserPreferredUILanguages(MUI_LANGUAGE_NAME, &mut n, None, &mut len).is_err() || len == 0 { return vec![]; }
        let mut b = vec![0u16; len as usize];
        if GetUserPreferredUILanguages(MUI_LANGUAGE_NAME, &mut n, Some(PWSTR(b.as_mut_ptr())), &mut len).is_err() { return vec![]; }
        String::from_utf16_lossy(&b).split('\0').filter(|s| !s.is_empty()).map(str::to_lowercase).collect()
    }
}

pub fn tr(key: &str) -> &'static str { let p = all(); p[NOW.load(Relaxed)]["ui"][key].as_str().or_else(|| p[0]["ui"][key].as_str()).unwrap_or("") }
fn world(id: &str, i: usize) -> Option<&'static str> { all()[NOW.load(Relaxed)]["worlds"][id][i].as_str() }
pub fn world_name<'a>(id: &str, english: &'a str) -> &'a str { world(id, 0).unwrap_or(english) }

/// World names for the wallpapers.
pub fn names() -> Value { Value::Object(all()[NOW.load(Relaxed)]["worlds"].as_object().map(|w| w.iter().map(|(k, v)| (k.clone(), v[0].clone())).collect()).unwrap_or_else(Map::new)) }

/// Everything the settings page shows; `modes` is the English world list.
pub fn page(modes: &Value) -> Value {
    let mut ui = all()[0]["ui"].clone();
    if let (Some(a), Some(b)) = (ui.as_object_mut(), all()[NOW.load(Relaxed)]["ui"].as_object()) { for (k, v) in b { a.insert(k.clone(), v.clone()); } }
    let modes: Vec<Value> = modes.as_array().into_iter().flatten().map(|m| {
        let mut m = m.clone();
        let id = m["id"].as_str().unwrap_or("").to_string();
        m["en"] = m["name"].clone(); // the search box finds the English name in every language
        if let Some(t) = world(&id, 0) { m["name"] = json!(t); }
        if let Some(t) = world(&id, 1) { m["desc"] = json!(t); }
        m
    }).collect();
    json!({ "ui": ui, "tag": tag(), "modes": modes, "langs": PACKS.iter().zip(all()).map(|(p, v)| json!([p.0, v["name"]])).collect::<Vec<_>>() })
}

//! The world scripts, packed into the exe by build.rs. `--js=DIR` reads them from disk instead (no rebuild while editing a world).
use std::borrow::Cow;

include!(concat!(env!("OUT_DIR"), "/scripts.rs"));

pub fn all() -> Vec<(&'static str, Cow<'static, str>)> {
    let dir = crate::arg("js");
    let mut v = vec![("shim.js", Cow::Borrowed(include_str!("../js/shim.js")))];
    for (name, code) in FILES {
        let code = dir.as_ref().and_then(|d| std::fs::read_to_string(std::path::Path::new(d).join(name)).ok()).map(Cow::Owned).unwrap_or(Cow::Borrowed(*code));
        v.push((name, code));
    }
    v
}

//! Canvas text: CSS font strings, per-character font fallback (emoji, Chinese/Japanese/Korean, runes) and alignment.
use skia_safe::{font::Edging, font_style::{Slant, Weight, Width}, Canvas, Font, FontHinting, FontMgr, FontStyle, GlyphId, Paint, Point, Typeface};
use std::collections::HashMap;

struct Face {
    families: Vec<Typeface>,
    style: FontStyle,
    size: f32,
}

struct Run {
    font: Font,
    glyphs: Vec<GlyphId>,
    pos: Vec<Point>,
}
struct Line {
    runs: Vec<Run>,
    width: f32,
}

pub struct Fonts {
    mgr: FontMgr,
    faces: Vec<Face>,
    fallback: HashMap<(char, bool, i32), Option<Typeface>>,
    lines: HashMap<(usize, String), Line>,
    turn: u32,
}

impl Fonts {
    pub fn new() -> Self {
        let mut f = Fonts { mgr: FontMgr::new(), faces: vec![], fallback: HashMap::new(), lines: HashMap::new(), turn: 0 };
        f.parse("10px sans-serif"); // id 0 = the canvas default
        f
    }

    /// `italic 700 13px "Segoe UI", sans-serif` -> font id, or -1 when it can't be read
    pub fn parse(&mut self, css: &str) -> i32 {
        let Some(px) = css.find("px") else { return -1 };
        let head = &css[..px];
        let mut words: Vec<&str> = head.split_whitespace().collect();
        let Some(size) = words.pop().and_then(|s| s.parse::<f32>().ok()) else { return -1 };
        let (mut weight, mut slant) = (400, Slant::Upright);
        for w in words {
            match w { "italic" | "oblique" => slant = Slant::Italic, "bold" => weight = 700, "normal" => {} _ => if let Ok(n) = w.parse::<i32>() { weight = n } }
        }
        let style = FontStyle::new(Weight::from(weight), Width::NORMAL, slant);
        let mut families = vec![];
        for name in css[px + 2..].split(',') {
            let name = name.trim().trim_matches(|c| c == '"' || c == '\'');
            let real = match name { "sans-serif" => "Arial", "serif" => "Times New Roman", "monospace" => "Consolas", "system-ui" => "Segoe UI", n => n };
            if real.is_empty() { continue; }
            if let Some(t) = self.mgr.match_family_style(real, style) { families.push(t); }
        }
        if families.is_empty() { if let Some(t) = self.mgr.match_family_style("Segoe UI", style) { families.push(t); } }
        self.faces.push(Face { families, style, size });
        self.faces.len() as i32 - 1
    }

    fn face_for(&mut self, id: usize, c: char, emoji: bool) -> Option<Typeface> {
        let f = &self.faces[id];
        if !emoji { if let Some(t) = f.families.iter().find(|t| t.unichar_to_glyph(c as i32) != 0) { return Some(t.clone()); } }
        let (style, key) = (f.style, (c, emoji, *f.style.weight()));
        if let Some(t) = self.fallback.get(&key) { return t.clone(); }
        let mut t = None;
        if emoji { t = self.mgr.match_family_style("Segoe UI Emoji", style).filter(|t| t.unichar_to_glyph(c as i32) != 0); }
        if t.is_none() { t = self.mgr.match_family_style_character("", style, &[crate::lang::tag()], c as i32); }
        self.fallback.insert(key, t.clone());
        t
    }

    fn line(&mut self, id: usize, s: &str) -> &Line {
        let turn = crate::lang::TURN.load(std::sync::atomic::Ordering::Relaxed);
        if turn != self.turn { self.turn = turn; self.fallback.clear(); self.lines.clear(); } // other language, other shapes for the same characters
        let key = (id, s.to_string());
        if self.lines.len() > 1500 { self.lines.clear(); }
        if !self.lines.contains_key(&key) {
            let size = self.faces[id].size;
            let mut runs: Vec<(u32, Run)> = vec![];
            let mut x = 0.;
            let chars: Vec<char> = s.chars().collect();
            for (i, &c) in chars.iter().enumerate() {
                if matches!(c, '\u{fe0f}' | '\u{fe0e}' | '\u{200d}') { continue; } // variation selectors, joiners
                let emoji = c as u32 >= 0x1f300 || chars.get(i + 1) == Some(&'\u{fe0f}') || matches!(c, '⛄' | '✨' | '⚡' | '☕');
                let Some(t) = self.face_for(id, c, emoji) else { continue };
                let uid: u32 = t.unique_id().into();
                if runs.last().map(|r| r.0) != Some(uid) {
                    let mut f = Font::new(t.clone(), size);
                    f.set_subpixel(true).set_edging(Edging::AntiAlias).set_hinting(FontHinting::None);
                    runs.push((uid, Run { font: f, glyphs: vec![], pos: vec![] }));
                }
                let r = &mut runs.last_mut().unwrap().1;
                let g = t.unichar_to_glyph(c as i32);
                let mut w = [0f32];
                r.font.get_widths(&[g], &mut w);
                r.glyphs.push(g); r.pos.push(Point::new(x, 0.));
                x += w[0];
            }
            self.lines.insert(key.clone(), Line { runs: runs.into_iter().map(|r| r.1).collect(), width: x });
        }
        &self.lines[&key]
    }

    fn metrics(&self, id: usize) -> (f32, f32) {
        let f = &self.faces[id];
        match f.families.first() { Some(t) => { let m = Font::new(t.clone(), f.size).metrics().1; (-m.ascent, m.descent) } None => (f.size, f.size * 0.25) }
    }

    /// width, ascent, descent
    pub fn measure(&mut self, id: usize, s: &str) -> [f32; 3] {
        let w = self.line(id, s).width;
        let (a, d) = self.metrics(id);
        [w, a, d]
    }

    #[allow(clippy::too_many_arguments)]
    pub fn draw(&mut self, k: &Canvas, id: usize, s: &str, x: f32, y: f32, max: f32, align: i32, base: i32, p: &Paint) {
        let (a, d) = self.metrics(id);
        // like Chrome: top/middle/bottom are those of the em square, not of the taller line box
        let size = self.faces[id].size;
        let (ea, ed) = (a / (a + d) * size, d / (a + d) * size);
        let dy = match base { 1 => ea, 2 => a * 0.8, 3 => (ea - ed) / 2., 4 => -d, 5 => -ed, _ => 0. };
        let l = self.line(id, s);
        let sx = if max > 0. && l.width > max { max / l.width } else { 1. };
        let w = l.width * sx;
        let x = match align { 1 => x - w / 2., 2 => x - w, _ => x };
        if sx != 1. { k.save(); k.translate((x, y + dy)); k.scale((sx, 1.)); }
        let o = if sx != 1. { Point::new(0., 0.) } else { Point::new(x, y + dy) };
        for r in &l.runs { k.draw_glyphs_at(&r.glyphs, r.pos.as_slice(), o, &r.font, p); }
        if sx != 1. { k.restore(); }
    }
}

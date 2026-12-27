//! Keeps motion even. The world gets times that sit exactly on screen refreshes, a frame that ran a little long does not
//! cost a second refresh, and a PC that cannot keep up gets an even lower rate instead of jumping between two rates.
use std::time::{Duration, Instant};

const LOOK: usize = 40; // drawn frames between decisions

pub struct Pace {
    t0: Instant,
    /// length of one refresh, ms (0 = not measured yet)
    period: f64,
    seen: Vec<f64>,
    /// the last refresh as it really came, and the smooth clock the world gets; ms
    real: f64,
    stamp: f64,
    waited: bool,
    /// draw at most every n-th refresh
    every: u32,
    drawn: f64,
    begun: f64,
    costs: Vec<f64>,
    calm: u32,
    patience: u32,
    raised: Instant,
}

fn middle(v: &mut [f64]) -> f64 { v.sort_by(f64::total_cmp); v[v.len() / 2] }

impl Pace {
    pub fn new() -> Pace {
        Pace { t0: Instant::now(), period: 0., seen: vec![], real: -1e9, stamp: -1e9, waited: false, every: 1, drawn: -1e9, begun: 0., costs: vec![], calm: 0, patience: 3, raised: Instant::now() }
    }
    fn now(&self) -> f64 { self.t0.elapsed().as_secs_f64() * 1000. }

    /// Times a few refreshes in a row; 60 Hz when the screen gives no answer.
    fn measure(&mut self, vblank: &impl Fn() -> bool) {
        let (mut last, mut v) = (0., vec![]);
        for i in 0..10 {
            if !vblank() { break; }
            let t = self.now();
            if i > 0 { v.push(t - last); }
            last = t;
        }
        let m = if v.len() == 9 { middle(&mut v) } else { 0. };
        self.period = if (2.5..60.).contains(&m) { m } else { 1000. / 60. };
        self.seen.clear();
        self.waited = false;
    }

    /// Waits for the next refresh with `vblank` (false = it cannot tell) and returns its time. None = not this one.
    pub fn next(&mut self, vblank: impl Fn() -> bool) -> Option<f64> {
        if self.period == 0. { self.measure(&vblank); }
        let before = self.now();
        let behind = before - self.real;
        if behind > self.period * 1.02 && behind < self.period * 8. {
            // the last frame ran past a refresh: that one is missed, start on the next right away
            let n = (behind / self.period).floor() * self.period;
            self.real += n;
            self.stamp += n;
            self.waited = false;
        } else {
            let mut t = before;
            for _ in 0..3 {
                let from = self.now();
                // no output, or the wait returns at once (screen asleep): pace by hand
                if !vblank() { std::thread::sleep(Duration::from_millis(16)); }
                t = self.now();
                if t - self.real > self.period * 0.5 { break; } // else: still the same refresh
                if t - from < 0.5 { std::thread::sleep(Duration::from_millis(1)); }
            }
            let el = t - self.real;
            self.real = t;
            if el > 200. { self.stamp = self.stamp.max(t); } // first frame, or back from a pause
            else {
                if self.waited { self.seen.push(el); }
                self.stamp += (el / self.period).round().max(1.) * self.period;
                self.stamp += (t - self.stamp) * 0.1;
                if self.seen.len() == 61 {
                    let m = middle(&mut self.seen);
                    self.seen.clear();
                    // laptops change their refresh rate on the fly
                    if (m / self.period - 1.).abs() < 0.08 { self.period = m; } else { self.measure(&vblank); }
                }
            }
            self.waited = true;
        }
        self.begun = self.now();
        (self.stamp - self.drawn > (self.every as f64 - 0.5) * self.period).then_some(self.stamp)
    }

    /// A frame was drawn and handed over. Returns a line for the log when the rate changes.
    pub fn done(&mut self) -> Option<String> {
        self.drawn = self.stamp;
        self.costs.push(self.now() - self.begun);
        if self.costs.len() < LOOK { return None; }
        let mut c = std::mem::take(&mut self.costs);
        let (mid, high) = (middle(&mut c), c[LOOK * 9 / 10]);
        let was = self.every;
        if mid > self.period * self.every as f64 * 1.03 && self.period * (self.every as f64 + 1.) < 55. {
            // a step up that did not hold: wait longer before the next try
            self.patience = if self.raised.elapsed() < Duration::from_secs(20) { (self.patience * 2).min(200) } else { 3 };
            self.every += 1;
            self.calm = 0;
        } else if self.every > 1 && high < self.period * (self.every as f64 - 1.) * 0.85 {
            self.calm += 1;
            if self.calm >= self.patience { self.every -= 1; self.calm = 0; self.raised = Instant::now(); }
        } else { self.calm = 0; }
        (was != self.every).then(|| format!("a frame takes {mid:.1} ms (slowest tenth {high:.1}), a refresh {:.1}: drawing every {} refreshes", self.period, self.every))
    }
}

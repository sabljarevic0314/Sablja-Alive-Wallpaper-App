'use strict';
// Every word the worlds show: speech bubbles, neon signs, shop fronts. One file per language beside this one; the settings
// window and the tray menu have theirs in src/text/*.json.
//   Quip('ants.wasp')  a line for a bubble, never the same one twice in a row
//   Text.list('neon.ads')  all lines of a key        Sign('CINEMA')  a word painted in a world (English is the key)
// Language files are plain text: "key: line | line | line" and "ENGLISH = translation". A missing key falls back to English.
window.Text = (function () {
  const packs = {}, bags = new Map();
  let en = null, cur = null, lastDesk = -1e9;
  const table = (s, cut) => { const m = new Map(); for (const l of s.split('\n')) { const i = l.indexOf(cut); if (i > 0) m.set(l.slice(0, i).trim(), l.slice(i + cut.length).trim()); } return m; };
  const load = (id) => { const p = packs[id](), q = table(p.quips, ':'); for (const [k, v] of q) q.set(k, v.split('|').map((s) => s.trim()).filter(Boolean)); return { quips: q, signs: table(p.signs || '', '=') }; };
  const WIDE = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uff60]/;
  const T = {
    lang: 'en',
    add(id, make) { packs[id] = make; },
    langs: () => Object.keys(packs),
    // true when the language really changed
    set(id) {
      if (!packs[id]) id = 'en';
      if (cur && id === T.lang) return false;
      en = en || load('en'); cur = id === 'en' ? en : load(id); T.lang = id; bags.clear();
      if (document.documentElement) document.documentElement.lang = { zh: 'zh-Hans', sh: 'sr-Latn' }[id] || id; // the browser picks the right Chinese / Japanese letter shapes by this
      return true;
    },
    get cjk() { return T.lang === 'zh' || T.lang === 'ja' || T.lang === 'ko'; },
    // letters for signs: the East Asian families do not have good Latin or Cyrillic letters, so they only lead where they are at home
    get font() { return { zh: '"Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", sans-serif', ja: '"Yu Gothic UI", "Yu Gothic", Meiryo, "Segoe UI", sans-serif', ko: '"Malgun Gothic", "Segoe UI", sans-serif' }[T.lang] || '"Segoe UI", Arial, sans-serif'; },
    list(k) { if (!cur) T.set('en'); return cur.quips.get(k) || en.quips.get(k) || []; },
    has: (k) => T.list(k).length > 0,
    sign(s) { if (!cur) T.set('en'); return cur.signs.get(s) || s.split('|')[0]; },
    // width in letters: a Chinese, Japanese or Korean one takes about the room of 1.5 capitals
    len(s) { let n = 0; for (const c of String(s)) n += WIDE.test(c) ? 1.5 : 1; return n; },
    wide: (c) => WIDE.test(c),
    quip(k) {
      const d = IDLE.has(k) && deskLine(); if (d) return d;
      const l = T.list(k); if (l.length < 2) return l[0] || '';
      let b = bags.get(k); if (!b || !b.left.length) { b = { last: b ? b.last : -1, left: l.map((_, i) => i) }; if (b.last >= 0) b.left.splice(b.last, 1); bags.set(k, b); }
      b.last = b.left.splice((Math.random() * b.left.length) | 0, 1)[0]; return l[b.last];
    }
  };
  // ---- now and then somebody with nothing better to do has an opinion about the desktop itself
  const IDLE = new Set(['ants.carry', 'aquarium.diver', 'aquarium.turtle', 'aquarium.eel', 'autumn.squirrel', 'autumn.fort', 'castle.student', 'castle.ghost', 'castle.keeper', 'cats.sofa', 'cats.wardrobe', 'cats.desk', 'cats.tree', 'city.say', 'city.night',
    'dwarf.miner', 'graveyard.ghost', 'graveyard.zombie', 'lava.slug', 'lava.golem', 'library.quip', 'elder.any', 'mushroom.goblin', 'mushroom.gobold', 'mushroom.leshen', 'neon.traffic', 'oasis.herders', 'oasis.traders', 'pond.frog', 'sky.shop', 'sky.airship', 'space.ferry', 'space.naut', 'terrarium.beetle', 'terrarium.snail', 'winter.yeti', 'winter.santa', 'zen.calm']);
  // what an icon is, by its name (the Recycle Bin is called something else in every Windows language)
  const KINDS = [
    ['bin', /recycle bin|corbeille|papelera|papierkorb|lixeira|cestino|kosz|geri dönüşüm|корзина|кошик|korpa za otpatke|koš za smeće|smeće|korpa|回收站|資源回收筒|ごみ箱|휴지통/i],
    ['folder', /^(new folder|nouveau dossier|nueva carpeta|neuer ordner|nova pasta|nuova cartella|nowy folder|yeni klasör|новая папка|nova fascikla|nova mapa|新建文件夹|新增資料夾|新しいフォルダー|새 폴더)|final.*(v\d|final)|copy|kopie|copie/i],
    ['game', /steam|epic games|battle\.net|diablo|minecraft|fortress|gog galaxy|roblox|valorant|league of legends|counter-strike|dota|witcher|cyberpunk|baldur|skyrim|elden|xbox|heroes/i],
    ['browser', /chrome|firefox|edge$|brave|opera|vivaldi|browser/i],
    ['chat', /discord|whatsapp|telegram|slack|teams|zoom|signal|wechat|微信|kakaotalk|카카오톡|^line$|viber|skype/i],
    ['code', /visual studio|vs ?code|cursor|github|godot|unity|unreal|intellij|pycharm|notepad\+\+|terminal|sublime/i],
    ['music', /spotify|winamp|foobar|itunes|vlc|audacity|deezer|tidal/i]
  ];
  function deskLine() {
    const E = window.E, now = E ? E.time : 0; if (!E || now - lastDesk < 90 || Math.random() > 0.22) return null;
    const c = [], names = E.icons.map((i) => i.name || ''), d = new Date(), h = d.getHours();
    for (const [k, re] of KINDS) if (names.some((n) => re.test(n))) c.push(k);
    if (names.length > 40) c.push('many', 'many'); else if (names.length && names.length < 7) c.push('few');
    if (h < 5) c.push('late', 'late', 'late'); if (d.getDay() === 1 && h < 13) c.push('monday', 'monday'); if (d.getDay() === 5 && h > 14) c.push('friday', 'friday');
    if (!c.length) return null;
    lastDesk = now; return T.quip('desk.' + c[(Math.random() * c.length) | 0]);
  }
  return T;
})();
window.Quip = window.Text.quip;
window.Sign = window.Text.sign;

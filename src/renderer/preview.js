'use strict';
// Browser-only dev harness: fake draggable desktop icons + real mouse. Inactive inside Electron.
if (!window.wp && !/[?&]tester(=|&|$)/.test(location.search)) { // ?tester: tools/tester drives the page instead
  const names = ['Recycle Bin', 'Discord', 'Spotify', 'Brave', 'Blender 5.3', 'Krita', 'OBS Studio', 'Diablo IV', 'Winamp', 'VLC media player', 'Godot', 'Stremio', 'Dwarf Fortress', 'WizTree'];
  const params = new URLSearchParams(location.search);
  // dense grid blocks like a real desktop + a few loners (tests merged islands/planets)
  let pos = [[40, 30], [40, 130], [115, 30], [115, 130], [190, 30], [190, 130], [700, 90], [775, 90], [700, 190], [775, 190], [850, 190], [420, 430], [330, 560], [880, 520]];
  // ?layout=2: like a real desktop - one big block in the middle, a few singles/pairs near the edges
  if (params.get('layout') === '2') pos = [[600, 500], [675, 500], [750, 500], [825, 500], [600, 600], [825, 600], [675, 600], [230, 115], [900, 115], [10, 710], [85, 710], [1450, 40], [1450, 140], [1300, 700]];
  const icons = names.map((name, i) => ({ name, x: pos[i][0], y: pos[i][1], w: 74, h: 52 }));
  const sync = () => E.setIcons(icons.map((i) => ({ ...i })));
  E.applySettings({ mode: params.get('mode') || 'aquarium', fps: 60, lang: params.get('lang') || 'en' });
  sync();
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none';
  document.body.appendChild(layer);
  const els = icons.map((ic) => {
    const d = document.createElement('div');
    d.textContent = ic.name;
    d.style.cssText = 'position:absolute;width:74px;height:52px;pointer-events:auto;cursor:grab;font:10px sans-serif;color:#fff;text-shadow:0 0 3px #000;text-align:center;border:1px dashed rgba(255,255,255,.35);border-radius:6px;overflow:hidden;background:rgba(255,255,255,.08)';
    layer.appendChild(d);
    let drag = null;
    d.onmousedown = (e) => { drag = [e.clientX - ic.x, e.clientY - ic.y]; e.stopPropagation(); };
    window.addEventListener('mousemove', (e) => { if (drag) { ic.x = e.clientX - drag[0]; ic.y = e.clientY - drag[1]; sync(); } });
    window.addEventListener('mouseup', () => { drag = null; });
    return [ic, d];
  });
  (function place() { for (const [ic, d] of els) { d.style.left = ic.x + 'px'; d.style.top = ic.y + 'px'; } requestAnimationFrame(place); })();
  window.addEventListener('mousemove', (e) => E.setInput({ x: e.clientX, y: e.clientY, inside: true, down: false, click: false }));
  window.addEventListener('mousedown', (e) => E.setInput({ x: e.clientX, y: e.clientY, inside: true, down: true, click: true }));
  window.addEventListener('mouseleave', () => E.setInput({ x: 0, y: 0, inside: false }));
  const order = ['aquarium', 'dark', 'sky', 'space', 'pond', 'cats', 'winter', 'lava', 'ants', 'neon', 'zen', 'graveyard', 'dwarf', 'mushroom', 'autumn'];
  window.addEventListener('keydown', (e) => { const i = '1234567890-=qwertyu'.indexOf(e.key); if (i >= 0 && i < order.length) E.setMode(order[i]); });
  // step(n): advance n frames by hand (the browser pane may be hidden, which throttles rAF)
  const step = (n = 90) => { for (let i = 0; i < n; i++) { E.time += 0.033; E.updateIcons(0.033); for (const ic of E.icons) ic.grow = Math.min(1, ic.grow + 0.04); E.mode.update(0.033); } E.time += 0.3; E.mode.update(0.01); E.transition = 0; E.g.save(); E.mode.draw(E.g); E.g.restore(); return 'ok'; };
  window.preview = { icons, sync, step };
}

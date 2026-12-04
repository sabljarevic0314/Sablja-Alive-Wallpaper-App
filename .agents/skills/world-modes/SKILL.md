---
name: world-modes
description: >-
  Use this skill when adding, changing or visually debugging a wallpaper world in src/renderer/modes/.
---

# Sablja Alive Wallpaper — World Modes

## Contract
- A world is `Modes.<id> = function (E) { ... return { update(dt), draw(g), click(x, y), resize(), dbg() }; }`; optional `dispose()`.
- `E` (`engine.js`): `w`, `h` (area above the taskbar), `time`, `icons`, `mouse` (`x, y, power`), `say(x, y, text, secs)`. Helpers live on `U` (`util.js`): `cache`, `sprite`, `terrain`, `ovalGroups`, `onIcon`, `rng`.
- Copy patterns from `modes/pond.js` (one of the smaller worlds); read only the functions you need.
- Rebuild cached backdrops in `resize()` / when `E.w`/`E.h` change.

## Registering a New World
1. `src/renderer/modes/<id>.js`
2. `<script>` tag in `src/renderer/index.html`
3. Entry in `src/modes-meta.js` (tray + settings) and in `MODE_META` in `engine.js` (switch toast)
4. Grep an existing id (e.g. `terrarium`) in `tools/tester/` for per-world lists
5. Thumbnail `assets/thumbs/<id>.webp`: `npx electron tools/make-thumbs.js`
6. World table in `README.md`

## Verify
```powershell
node --check src/renderer/modes/<id>.js
npm run smoketest -- --quick --world=<id>
npx electron tools/tester/run-smoke.js --shots=C:/Temp/world_check --world=<id> --icons --pretty
```
- Open the saved PNG with the Read tool: nothing may cover an icon or its label.
- Failures are listed in `tools/tester/last-smoke-report.md`.

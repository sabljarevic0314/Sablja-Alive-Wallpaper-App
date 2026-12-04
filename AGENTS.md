# Sablja Alive Wallpaper — Agent Instructions

## Token, Output & Git Rules
- **Replies:** after code work, 1–3 lines (changed files, check result, bug/blocker); no tool narration or diffs. Questions get a direct, complete answer.
- **Quiet commands:** cap output (`| Select-Object -Last 20`). Don't re-read a file just edited. No subagents unless asked.
- **Read narrowly:** `src/renderer/modes/*.js` are large (up to ~135 KB). **Never read whole mode files or browse several modes**—grep the function/keyword and read ±60 lines. Never open `node_modules/`, `build/`, `dist/`, `assets/`. `README.md` is for end users.
- **Fast quiet verification:** Run `node --check <edited_file.js>` by default. When editing world rendering/canvas logic, run targeted headless smoke check (`npm run smoketest -- --quick --world=<mode>`) to catch `NaN`/`Infinity` canvas calls and frame regressions on try #1. **Never** run `npm run build`, `npm run installer`, or `npm run msix` unless explicitly asked.
- **Git:** Commit with the configured git author; never change it. Always ask before committing or releasing.

## Architecture Map (Electron + koffi, Windows 11; free/donation on itch.io, Microsoft Store, GitHub; proprietary license)
- `src/main.js` — Main process: tray, multi-monitor wallpaper windows, settings window (created on demand, destroyed on close), idle pause when desktop covered/locked/asleep, icon/mouse polling backoff
- `src/native.js` — `koffi` Win32 bindings: parents window to `Progman` -> `WorkerW` (Win11 24H2 compatible), reads desktop icon rects + labels from `SysListView32`, global cursor/click polling
- `src/preload.js` & `src/modes-meta.js` — IPC bridge & world metadata registry (20 worlds)
- `src/renderer/engine.js`, `util.js`, `index.html`, `preview.js`, `settings.html` — Vsync `requestAnimationFrame` loop (15/20/30/60/120 fps), merged icon clustering (<135 px -> single organic shape), speech bubbles, settings UI
- `src/renderer/modes/*.js` — Procedural 2D canvas worlds (`ants`, `aquarium`, `autumn`, `castle`, `cats`, `dark`, `dwarf`, `graveyard`, `islands`, `lava`, `mushroom`, `neon`, `oasis`, `pond`, `sky`, `space`, `terrarium`, `village`, `winter`, `zen`)
- `tools/tester/` — Browser Test Lab (`Test Lab.bat` / `npm run tester`) + headless smoke runner (`run-smoke.js`)

## Performance & Rendering Invariants (Non-Negotiable)
- **Zero expensive per-frame canvas ops:** Pre-render static backdrops, sprites, glows, and vignettes to offscreen canvases at current render scale (default 75%, max 1 DPR). **Never** use `ctx.shadowBlur`, per-frame glow gradients, or canvas `filter` blur (use down/up-sampling instead; JS heap is capped at 128 MB).
- **Icon respect:** Close icons (<135 px) merge into one shape; props/creatures/corridors must **never** cover an icon or its text label.
- **Runtime config:** `%APPDATA%\sablja-alive-wallpaper\settings.json` (`log.txt` alongside).

## On-Demand Task Guides (Read ONLY When Needed)
- Adding or visually debugging a wallpaper world mode -> `.agents/skills/world-modes/SKILL.md`
- Packaging Electron `.exe` / Inno Setup installer / MSIX -> `.agents/skills/release/SKILL.md`

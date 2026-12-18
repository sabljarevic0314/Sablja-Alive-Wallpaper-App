# Sablja Alive Wallpaper

A live wallpaper for Windows that **reacts to your real desktop icons and your mouse**.
Every icon becomes part of the world (a cloud, a treehouse, a giant mushroom, a planet...). Built with Electron.

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/sabljarevic)

## What's new in 2.0

- New world: **Wizard's Library**
- Redesigned worlds with richer backdrops, creatures and events
- New cursors and click effects for each world
- Updated world previews in Settings

## Features

- 19 animated worlds that react to your desktop icons and mouse
- Multi-monitor support, with an optional different world per monitor
- Favorite worlds and automatic rotation
- Pauses when the desktop is covered, locked or asleep
- Low power mode, Battery saver, adjustable frame rate and render quality

## Install

**Sablja Alive Wallpaper** is available for **free (with an optional donation)** on:
- **[Microsoft Store](https://apps.microsoft.com/detail/9NVF7TD24LMP)**
- **itch.io**
- **GitHub Releases** — download **`SabljaAliveWallpaper-Setup.exe`** (or **`SabljaAliveWallpaper.msix`**) from the [latest release](../../releases/latest) and run it.

## Run from source

```powershell
npm install                              # first time only
node node_modules/electron/install.js    # first time only (downloads the Electron binary)
npm run build                            # packages dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe
```

Then run `Test Wallpaper.bat --build` (rebuilds and launches the packaged exe; without `--build` it runs the live source). The packaged build shows up in
**Task Manager as "Sablja Alive Wallpaper"** with its own icon (not "Electron"). `npm start` runs the dev build instead.
A tray icon (the Sablja cat peeking over the S) appears: right-click to switch worlds, double-click for settings. `Ctrl+Alt+→` / `←` cycles worlds.

## Merged units (no more stacked sprites)

Icons that sit close together (centres < ~135 px apart) are merged into ONE shape that hugs them (an oval, not a giant circle): one planetoid, one lily-pad
raft, one sofa, one picnic blanket, one mountain... A lone icon is a small round version. Props (palms, beach stuff, cabins, frogs,
food) are placed only on free spots, never on top of an icon or its label. Drag icons around and the shapes re-form live.

## Worlds (19)

Every world has a rare big event. Press `Ctrl+Alt+Up` to play the current one right away, and `Ctrl+Alt+Left` / `Right` to switch worlds.

| World | Your icons are in... | Cursor is... | Click |
|------|------|------|------|
| 🐠 Aquarium | glass air bubbles over a side-view reef with a broken galleon, a rock arch and a far volcano; octopus, eel, seahorses, squid, a scuba diver and now and then something huge in the deep | a finger on the glass | drop fish food |
| 👁️ Darkness | patches of moonlight in a black forest; eyes, stalkers, rat swarms, a burrowing worm, thunderstorms and an abandoned campsite | a flashlight | camera flash |
| ☁️ Sky Islands | inside fluffy clouds among floating isles, a world tree and a pagoda mountain; winged folk, cloud-sea fishers, airships, balloons and a storm serpent | wind | lightning |
| 🪐 Space | round planets; an orbital ring station, quasars, comets, shuttles, UFOs and a planet-sized cosmic jellyfish | a black hole | supernova |
| 🐸 Frog Pond | mossy boulders in a clear spring; lily pads, koi, a turtle, frogs, a mallard with ducklings and a heron that comes fishing | a fishing lure | pebble |
| 🐱 Cat Laser | plush cat beds; cats chase the dot, one rides the robot vacuum, and sometimes the dog gets in | a laser pointer | zoomies |
| ⛄ Winter Night | snowy summits at polar dusk; a train on a viaduct over a mirror lake, a ski piste, penguins, deer, a yeti, aurora and a sleigh | leaves boot prints | build a snowman |
| 🌋 Lava World | obsidian crags and floating rocks over a magma sea; lava slugs, leaping lava fish, a magma golem, a serpent and a dragon | an ice orb | eruption |
| 🐜 Ant Picnic | gingham picnic blankets; rival ant colonies, a wasp and a giant anteater | a magnifying glass | stomp |
| 🌃 Neon City | neon-edged skyscrapers before a retrowave sun; flying traffic, a hologram koi and a busy shop street | a police drone | release paper lanterns |
| 🪷 Zen Garden | misty karst pillars over a mirror lake at dusk; waterfalls, a pagoda, cherry blossoms, cranes and a koi that becomes a dragon | wind | temple bell |
| 🪦 Haunted Graveyard | moonlit hills under a haunted mansion; ghosts, bats, crows, zombies and the Headless Horseman | a lantern | lightning |
| ⛏️ Dwarf Hold | gold-trimmed halls carved into stone pillars; rail tunnels, a molten-gold fall, dwarves at work, a sleeping dragon and a magma demon | a lantern | cave-in |
| 🍄 Mushroom Forest | giant glowing mushroom caps; goblins, a leshen, fireflies, fairies, snails, a fox and rain showers | a firefly lantern | spore puff |
| 🏜️ Desert Oasis | oases in a twin-sun alien desert; haulers, lizard riders, traders, sand-sail skiffs, a riding colossus and sandstorms | a shade cloud | dust devil |
| 🍂 Autumn Treehouses | treehouses in giant autumn trees, linked by rope bridges; kids, squirrels, geese, a hot-air balloon and stormy nights | wind | shake the tree |
| 🏰 Mega Castle | rooms of a magical castle cutaway: great hall, library, potions class, observatory; students, ghosts, owls and a cat | a wand | spell burst |
| 🪄 Wizard's Library | enchanted holders in a star-dome library (alchemy towers, hearths, grimoires, book stacks, crystal spires); apprentices, imps, flying books and now and then a forbidden tome breaking loose | a glowing wand light | a library quip |
| 🪲 Terrarium | moss cushions on the cork wall of a glass tank; dart frogs, a snail, beetles, pill bugs, a mantis, spiders and the house cat peering in | a magnifying glass | food pellet |

## System requirements

| | Minimum | Recommended |
|---|---|---|
| OS | Windows 10 version 1809, 64-bit | Windows 11, 64-bit |
| Processor | 64-bit dual-core, 2 GHz | Quad-core, 2.5 GHz or better |
| Memory | 4 GB | 8 GB or more |
| Graphics | DirectX 11 integrated | DirectX 12 integrated or dedicated |
| Disk space | 500 MB | 500 MB |
| Display | 1280x720 | 1920x1080 or higher |

## Performance (lightweight by design)

- **60 fps default** (15 / 20 / 30 / 60 / 120 in settings). The loop is vsync-aligned (`requestAnimationFrame` + frame skipping to hit the cap exactly).
  A `setTimeout` loop looks choppy on Windows (15.6 ms timer ticks drift against the refresh), and 30 fps looks choppy on 120 Hz screens.
  Measured on a 120 Hz display: exactly 60.0 fps, ~1-2 ms draw time per frame, ~6 % of one core in total. Idle (zero cost) when paused.
- **Render quality 75% of screen resolution by default**, never above 1 backing pixel per CSS pixel.
- **Fully idle** (no drawing, ~no polling) while a maximised/fullscreen window covers the desktop, the PC is locked, or it is asleep.
- Icons polled ~1 s, backing off to 4 s while nothing changes, and only re-sent to the renderer when they change.
  Mouse is polled only while rendering is active, slower at low fps, and only forwarded while the cursor is over the desktop.
- Static backgrounds, sprites, glows and vignettes are pre-rendered to offscreen canvases. No `shadowBlur`, no per-frame gradients for glows.
- **Low power mode** (tray or settings): 15 fps at half resolution. **Battery saver** (on by default): caps to 30 fps / 60% resolution on battery.
- Only the wallpaper windows (one per monitor) stay alive; the settings window is created on demand and destroyed on close.
  Chromium background networking, component updates and sync are disabled; JS heap is capped at 128 MB.

**Measured** (Windows 11, 2 monitors, one covered by a maximised window so only one was rendering; 30 fps, 75% scale,
`app.getAppMetrics()` after ~25 s of running; CPU is % of one core, RAM is the summed working set of all Electron processes,
which over-counts memory shared between them):

| Mode | CPU (all processes) | RAM |
|------|--------------------|-----|
| Darkness | ~1.1 % | ~570 MB |

Those runs rendered an empty monitor (your icons were on the covered one), so a desktop full of icons will cost somewhat more.
RAM is the weak spot: an Electron app costs a few hundred MB. If that matters, use Low power mode or ask for a native renderer.

## Memory: is ~200 MB good?

Measured on the packaged exe, **2 monitors (2560x1440 + 1920x1080) both rendering**, summing *private* bytes of every
`SabljaAliveWallpaper.exe` process after ~25 s: **~360-420 MB** (Darkness 376, Sky 363, Space 387,
Aquarium ~590 because of its many fish/decor sprites). Roughly half of that is the GPU process holding the screen-sized
backdrops, the rest is Chromium itself (browser ~45 MB, utility ~12 MB, renderer ~50 MB).
For a **single monitor** expect roughly 250-300 MB. So 200 MB total is not realistic for an Electron app with two big
canvases; for comparison Lively / Wallpaper Engine web wallpapers sit in the same 150-400 MB range.
What was done to shrink it: big cached backdrops + terrain are stored at the render scale (default 75%), blur is done by
down/up-sampling instead of canvas `filter` (which allocated hundreds of MB of temporaries), JS heap capped at 128 MB,
unused Chromium services disabled. Lower **Render quality** or enable **Low power mode** to save more. A native (non-Chromium)
renderer would be the only way to get under ~100 MB.

## How it works

- `src/native.js` (koffi, no compiling): parents the window to Progman's `WorkerW` so it sits behind the
  icons (Windows 11 24H2 layout supported), reads icon rectangles + names from Explorer's `SysListView32`
  via cross-process memory, and polls the global cursor / mouse button.
- One wallpaper window per monitor; each monitor only gets the icons that sit on it.
- Rendering pauses automatically while a maximised / fullscreen window covers the desktop.
- Mouse only reacts while the cursor is over the actual desktop (not over other windows).
- `src/renderer/modes/*.js` — one file per world, drawn procedurally on a 2D canvas (no asset downloads).

## Dev tools

```powershell
node tools/dump-icons.js     # print desktop icons (name + position)
npm run preview              # http://localhost:5173/index.html?mode=aquarium  (fake draggable icons, keys 1-0, -, = switch mode)
npm run selftest             # attach to the real desktop for 8 seconds, then quit
```

Settings live in `%APPDATA%\sablja-alive-wallpaper\settings.json`; log in `log.txt` next to it.

## Testing

**Test Lab** (double-click `Test Lab.bat`, or `npm run tester`) opens http://localhost:5173/tester/ in your browser. It runs the real
renderer with fake desktop icons and lets you:

- switch worlds (`1`-`9 0 - = q`-`o`, `[` / `]`), restart one (`R`), pause (`Space`), step one frame (`.`);
- pick a screen size (laptop, 4K, ultrawide, portrait, tiny...) and an icon layout (crowded, corners/off-screen, duplicates, long names...);
  drag icons, right-click to delete, Shift+click to add;
- change fps / quality / mouse / speech bubbles; auto-move the mouse, fast-forward 10 s - 10 min, run switch / icon / resize "storms";
- see every error and every NaN/Infinity canvas call (shapes that silently vanish) with file and line, plus live fps, frame time and canvas churn;
- **Reload code** (`F5`) after editing a mode: same world, icons and settings come back;
- **Save bug report**: a .md (setup, errors, stats, your note) + screenshot, also copied to the clipboard; **Load setup** restores it.

**Smoke test** runs every world through 10 scenarios (normal, no icons, one icon, crowded, edges, icon churn, resizes, settings changes,
lag spikes, long run) plus a world-switch storm, and flags errors, NaN draws, blank or frozen screens, slow frames, slowdowns and canvas churn.
Run it from the Test Lab (▶ Run smoke test - click a cell to load that case) or headless in Electron:

```powershell
npm run smoketest                          # all worlds, report in tools/tester/last-smoke-report.md, exit code 1 on errors
npm run smoketest -- --quick --world=lava  # shorter, one world
```

`Test Wallpaper.bat` launches the real app (live source) for desktop-level testing: icon reading, multi-monitor, pause when covered.

## Adding a world

Create `src/renderer/modes/foo.js` that sets `Modes.foo = function (E) { return { update(dt), draw(g), click(x, y), resize() }; }`,
add it to `index.html` and `src/modes-meta.js`. `E.icons` has every icon (`cx, cy, r, grow, dying, seed, s` per-mode state),
`E.mouse` has the cursor (`x, y, vx, vy, power`), and `E.say(x, y, text)` pops a speech bubble.

## Build the installer

Needs Inno Setup 6.

```powershell
npm run build        # packages the app
npm run installer    # -> dist\SabljaAliveWallpaper-Setup.exe
npm run msix         # -> dist\SabljaAliveWallpaper.msix (needs the Windows SDK)
```

## Licence

Proprietary software, available for **free with an optional donation** on **itch.io** and the **Microsoft Store**. Personal use on all of your own computers is permitted; reselling, sharing, or redistributing the software is not permitted. Full terms in [LICENSE](LICENSE), which the installer also shows before installing.

# Sablja Alive Wallpaper

A live wallpaper for Windows that **reacts to your real desktop icons and your mouse**.
Every icon becomes part of the world (a cloud, a treehouse, a giant mushroom, a planet...). A small native app written in Rust.

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/sabljarevic)

## What's new in 3.1

- New world: Wallpaper City, a modern city that builds itself around your icons
- 13 languages: English, German, French, Spanish, Portuguese (Brazil), Italian, Polish, Turkish, Russian, Serbo-Croatian, Chinese (Simplified), Japanese and Korean, also in the speech bubbles and on the signs inside the worlds
- Autumn Treehouses: ten different house designs. Mushroom Forest: 20 different mushroom species
- Render quality is 100% by default (was 75%)
- Evener motion, and moved icons are picked up faster
- "Start with Windows" works in the Microsoft Store version

3.0 was the rewrite as a native app: one process instead of eight, every monitor at its own refresh rate, a much smaller download.

## Features

- 20 animated worlds that react to your desktop icons and mouse
- Multi-monitor support, with an optional different world per monitor
- Favorite worlds and automatic rotation
- Pauses when the desktop is covered, locked or asleep
- 13 languages (follows Windows, or pick one in Settings)
- Low power mode, Battery saver, adjustable frame rate and render quality

## Install

**Sablja Alive Wallpaper** is available for **free (with an optional donation)** on:
- **[Microsoft Store](https://apps.microsoft.com/detail/9NVF7TD24LMP)**
- **itch.io**
- **GitHub Releases** — download **`SabljaAliveWallpaper-Setup.exe`** from the [latest release](../../releases/latest) and run it. It updates an older version in place.

## Run from source

Needs [Rust](https://rustup.rs), the Visual Studio Build Tools (C++) and Windows 10 or 11.

```powershell
cd native
cargo run --release
```

A tray icon (the Sablja cat peeking over the S) appears: right-click to switch worlds, click for settings. `Ctrl+Alt+→` / `←` cycles worlds.

World files live in `src/renderer/`; develop and test them in the browser with the Test Lab below (`npm install` first).

## Merged units (no more stacked sprites)

Icons that sit close together (centres < ~135 px apart) are merged into ONE shape that hugs them (an oval, not a giant circle): one planetoid, one lily-pad
raft, one sofa, one picnic blanket, one mountain... A lone icon is a small round version. Props (palms, beach stuff, cabins, frogs,
food) are placed only on free spots, never on top of an icon or its label. Drag icons around and the shapes re-form live.

## Worlds (20)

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
| 🏙️ Wallpaper City | districts of a modern city seen from above: stadiums, schools, hospitals, parks, an airport; traffic, a river, and street lamps at night | a camera drone | flash photo |
| 🪲 Terrarium | moss cushions on the cork wall of a glass tank; dart frogs, a snail, beetles, pill bugs, a mantis, spiders and the house cat peering in | a magnifying glass | food pellet |

## System requirements

| | Minimum | Recommended |
|---|---|---|
| OS | Windows 10 version 1809, 64-bit | Windows 11, 64-bit |
| Processor | 64-bit dual-core, 2 GHz | Quad-core, 2.5 GHz or better |
| Memory | 4 GB | 8 GB or more |
| Graphics | Any with DirectX 12 support | DirectX 12 integrated or dedicated |
| Disk space | 150 MB | 150 MB |
| Display | 1280x720 | 1920x1080 or higher |

The settings window uses the Microsoft Edge WebView2 Runtime, which is part of Windows 11 and of most Windows 10 PCs. Without it, everything is still in the tray menu.

## Performance

- **60 fps by default** (15 / 20 / 30 / 60 / 120 in settings), in step with each monitor's refresh rate.
- **Render quality 100% of screen resolution by default.** Lower it to save graphics power and memory.
- **Fully idle** while a maximised or fullscreen window covers the desktop, the PC is locked, or it is asleep.
- **Low power mode** (tray or settings): 15 fps at half resolution. **Battery saver** (on by default): caps to 30 fps / 60% resolution on battery.
- The settings window only exists while it is open.

Measured on Windows 11 with a Radeon RX 6700 XT, 2560x1440 at 144 Hz + 1920x1080 at 60 Hz, both drawing, 60 fps setting, 75% quality
(CPU is % of one core):

| World | CPU 2.0 → 3.0 | GPU 2.0 → 3.0 | RAM 2.0 → 3.0 | Video memory 2.0 → 3.0 |
|------|------|------|------|------|
| Aquarium | 118 → 66 % | 34 → 18 % | 294 → 220 MB | 501 → 419 MB |
| Wizard's Library | 57 → 26 % | 18 → 12 % | 293 → 220 MB | 440 → 277 MB |
| Cat Laser | 116 → 108 % | 28 → 22 % | 314 → 211 MB | 388 → 159 MB |

Part of the saving is that 2.0 drew 72 fps on the 60 Hz monitor.

## How it works

- `src/renderer/modes/*.js` — one file per world, drawn procedurally on a 2D canvas (no asset downloads).
- `native/` — the app: runs those files in V8 and draws their canvas commands with Skia on Direct3D 12. No browser.
- One wallpaper window per monitor, parented to Progman's `WorkerW` so it sits behind the icons (Windows 11 24H2 layout supported).
  Icon rectangles and names are read from Explorer's `SysListView32`; each monitor only gets the icons that sit on it.
- Mouse only reacts while the cursor is over the actual desktop (not over other windows).

## Dev tools

```powershell
npm run preview              # http://localhost:5173/index.html?mode=aquarium  (fake draggable icons, keys 1-0, -, = switch mode)
```

Settings live in `%APPDATA%\Sablja Alive Wallpaper\settings.json`; log in `log.txt` next to it.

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

For desktop-level testing (icon reading, multi-monitor, pause when covered) run the app itself: `cargo run --release` in `native/`.

## Adding a world

Create `src/renderer/modes/foo.js` that sets `Modes.foo = function (E) { return { update(dt), draw(g), click(x, y), resize() }; }`,
add it to `index.html` and `src/modes-meta.js`. `E.icons` has every icon (`cx, cy, r, grow, dying, seed, s` per-mode state),
`E.mouse` has the cursor (`x, y, vx, vy, power`), and `E.say(x, y, text)` pops a speech bubble.

## Build the installer

Needs Inno Setup 6. The version comes from `native/Cargo.toml`.

```powershell
npm run installer    # -> native\target\installer\SabljaAliveWallpaper-Setup.exe
npm run msix         # -> dist\SabljaAliveWallpaper.msix (Microsoft Store package, needs the Windows SDK)
```

## Licence

Proprietary software, available for **free with an optional donation** on **itch.io** and the **Microsoft Store**. Personal use on all of your own computers is permitted; reselling, sharing, or redistributing the software is not permitted. Full terms in [LICENSE](LICENSE), which the installer also shows before installing.

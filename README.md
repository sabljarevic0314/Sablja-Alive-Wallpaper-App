# Sablja Alive Wallpaper

A live, top-down wallpaper for Windows that **reacts to your real desktop icons and your mouse**.
Every icon becomes part of the world (an island, a tower, a campfire, a planet...). Built with Electron.

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/sabljarevic)

## Install

Download **`SabljaAliveWallpaper-Setup.exe`** from the [latest release](../../releases/latest) and run it.

## Run from source

```powershell
npm install                              # first time only
node node_modules/electron/install.js    # first time only (downloads the Electron binary)
npm run build                            # packages dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe
```

Then double-click `Start Wallpaper.bat` (uses the packaged exe, falls back to dev Electron). The packaged build shows up in
**Task Manager as "Sablja Alive Wallpaper"** with its own icon (not "Electron"). `npm start` runs the dev build instead.
A tray icon (blue circle, yellow ring) appears: right-click to switch worlds, double-click for settings. `Ctrl+Alt+→` / `←` cycles worlds.

## Merged units (no more stacked sprites)

Icons that sit close together (centres < ~135 px apart) are merged into ONE shape: one big island, one planetoid, one lily-pad
raft, one sofa, one picnic blanket, one village... A lone icon is a small round version. Props (palms, beach stuff, cabins, frogs,
food) are placed only on free spots, never on top of an icon or its label. Drag icons around and the shapes re-form live.

## Worlds (13)

| Mode | Icons are... | Cursor is... | Click |
|------|--------------|--------------|-------|
| 🏝️ Sea Islands | one merged island per icon group: sand, grass, palms, umbrellas, deck chairs, tiki huts, sandcastles. Dolphins jump, a yellow submarine surfaces, sharks, turtles, pirate vs navy | a rubber duck sharks distrust | splash, sharks dive for "food" |
| 🐠 Aquarium | (side view) each icon group floats in a wobbly glass air bubble. Anemones with clownfish, octopus (changes colour, inks), moray eel, squid, hermit crab, seahorses, manta, turtle, shark, far-off whale shark | a finger on the glass | drops fish food / pokes a bubble |
| 🏰 Tower Defense | 8 tower types with their own shapes: archer, cannon, mage, frost, tesla coil, ballista, mortar, lighthouse (beam slows). Knights and a boss every 5th wave. Fixed road, portal and castle | a fireball | meteor |
| 👁️ Darkness | campfires (sometimes snuffed out). Lurking eyes, a stalker that moves only in the dark, spiders, ghost girl, tentacles, pale hands from the edges, a crawler, a doll that turns its head, wet footprints that stop behind your cursor, scratch marks | a flashlight | camera flash |
| ☁️ Sky Islands | (side view) icons sit INSIDE fluffy shaded cumulus clouds; a few houses / windmills on top. Airships, banner plane, paper planes, sky whale, balloons | wind | lightning |
| 🪐 Space | one perfectly round 3D-shaded planet per group, moons, satellites. Starfield, galaxies, pulsar, asteroid belt; quasars, comets, shuttle launches, space station, astronaut, a red convertible, UFOs | a black hole | supernova |
| 🐸 Frog Pond | merged lily-pad rafts with lotus flowers; frogs hop between free spots, koi, duck family | a fishing lure | pebble |
| 🐱 Cat Laser | round plush donut cat beds; cats nap on free cushions, chase yarn; a cat rides the robot vacuum | a laser pointer | zoomies |
| ⛄ Winter Night | moonlit round snow hills under an aurora, warm-lit cabins, snowy pine forest, skaters on a frozen lake, penguins, reindeer sleigh | leaves boot prints | builds a snowman |
| 🌋 Lava World | obsidian plateaus in magma; imps, salamanders, dragon; events: magma golem, lava serpent, phoenix, kraken tentacle, lava-bomb rain | an ice orb that crusts lava | eruption |
| 🐜 Ant Picnic | round gingham blankets with snacks; ants, ladybugs, a bee, a party-crashing wasp, a grasshopper | a magnifying glass (cruel) | giant stomping shoe |
| 🚂 Toy Train Set | wooden train table; icon groups are stations on a looping track, trains stop and people wave | a conductor whistle | everyone toots |
| 🌃 Neon City | rainy cyberpunk rooftops with neon trim and signs; traffic streams, flying cars | a police drone | power surge |

In Tower Defense the castle sits at the end of the road; towers are wherever your icons are.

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
| Sea Islands | ~2.7 % | ~600 MB |
| Darkness | ~1.1 % | ~570 MB |
| Tower Defense | ~1.1 % | ~470 MB |

Those runs rendered an empty monitor (your icons were on the covered one), so a desktop full of icons will cost somewhat more.
RAM is the weak spot: an Electron app costs a few hundred MB. If that matters, use Low power mode or ask for a native renderer.

## Memory: is ~200 MB good?

Measured on the packaged exe, **2 monitors (2560x1440 + 1920x1080) both rendering**, summing *private* bytes of every
`SabljaAliveWallpaper.exe` process after ~25 s: **~360-420 MB** (Islands 416, Darkness 376, Sky 363, Space 387, Tower 384,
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
npm run preview              # http://localhost:5173/index.html?mode=islands  (fake draggable icons, keys 1-0, -, = switch mode)
npm run selftest             # attach to the real desktop for 8 seconds, then quit
```

Settings live in `%APPDATA%\sablja-alive-wallpaper\settings.json`; log in `log.txt` next to it.

## Adding a world

Create `src/renderer/modes/foo.js` that sets `Modes.foo = function (E) { return { update(dt), draw(g), click(x, y), resize() }; }`,
add it to `index.html` and `src/modes-meta.js`. `E.icons` has every icon (`cx, cy, r, grow, dying, seed, s` per-mode state),
`E.mouse` has the cursor (`x, y, vx, vy, power`), and `E.say(x, y, text)` pops a speech bubble.

## Build the installer

Needs Inno Setup 6.

```powershell
npm run build        # packages the app
npm run installer    # -> dist\SabljaAliveWallpaper-Setup.exe
```

## Licence

Free for personal, non-commercial use - see [LICENSE](LICENSE).

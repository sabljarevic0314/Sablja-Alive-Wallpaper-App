# Sablja Alive Wallpaper

A live, top-down wallpaper for Windows that **reacts to your real desktop icons and your mouse**.
Every icon becomes part of the world (an island, a treehouse, a giant mushroom, a planet...). Built with Electron.

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/sabljarevic)

## Install

Download **`SabljaAliveWallpaper-Setup.exe`** from the [latest release](../../releases/latest) and run it.

## Run from source

```powershell
npm install                              # first time only
node node_modules/electron/install.js    # first time only (downloads the Electron binary)
npm run build                            # packages dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe
```

Then run `Test Wallpaper.bat --build` (rebuilds and launches the packaged exe; without `--build` it runs the live source). The packaged build shows up in
**Task Manager as "Sablja Alive Wallpaper"** with its own icon (not "Electron"). `npm start` runs the dev build instead.
A tray icon (blue circle, yellow ring) appears: right-click to switch worlds, double-click for settings. `Ctrl+Alt+→` / `←` cycles worlds.

## Merged units (no more stacked sprites)

Icons that sit close together (centres < ~135 px apart) are merged into ONE shape that hugs them (an oval, not a giant circle): one big island, one planetoid, one lily-pad
raft, one sofa, one picnic blanket, one village... A lone icon is a small round version. Props (palms, beach stuff, cabins, frogs,
food) are placed only on free spots, never on top of an icon or its label. Drag icons around and the shapes re-form live.

## Worlds (18)

| Mode | Icons are... | Cursor is... | Click |
|------|--------------|--------------|-------|
| 🏝️ Sea Islands | one merged island per icon group: sand, grass, and a mix of palms, broadleaf trees, banana plants and flowering bushes (each island has its own style). Beach props sit only on the sand (umbrella + deck chair sets, sandcastles, surfboards, crabs, starfish), huts/campfires/treasure on the grass. Dolphins jump, a yellow submarine surfaces, a whale blows, manta rays and a fish school glide below, sharks, turtles, pirate vs navy, cloud banks roll over now and then | a rubber duck sharks distrust | splash, sharks dive for "food" |
| 🐠 Aquarium | (side view) each icon group floats in a wobbly glass air bubble. Anemones with clownfish, octopus (changes colour, inks), moray eel, squid, hermit crab, seahorses, manta, turtle. Rock piles with caves: small fish bolt into them (eyes peeking out) when a big shark cruises past the glass. A whale shark or a humpback glides far behind, a research submarine with a searchlight passes in the distance | a finger on the glass (fish hide from it too) | drops fish food / pokes a bubble |
| 👁️ Darkness | pools of moonlight on a dark forest floor (sometimes a cloud covers one). Drifting fog, falling leaves. Lurking eyes, a stalker that moves only in the dark, spiders, ghost girl, tentacles, pale hands from the edges, a crawler, a doll that turns its head, wet footprints that stop behind your cursor, scratch marks | a flashlight | camera flash: for a moment you see the tall things that were watching |
| ☁️ Sky Islands | (side view) icons sit INSIDE fluffy shaded cumulus clouds; a few houses / windmills on top. Airships, banner plane, paper planes, sky whale, balloons | wind | lightning |
| 🪐 Space | one perfectly round 3D-shaded planet per group, moons, satellites. Starfield, galaxies, pulsar, asteroid belt; quasars, comets, shuttle launches, space station, astronaut, a red convertible, UFOs | a black hole | supernova |
| 🐸 Frog Pond | merged lily-pad rafts with lotus flowers; frogs hop between free spots, koi, duck family. A big dragonfly zips in and perches (frogs try their luck), butterflies, and a heron glides down to fish from a leaf | a fishing lure | pebble |
| 🐱 Cat Laser | round plush donut cat beds; cats nap on free cushions, chase yarn; a cat rides the robot vacuum | a laser pointer | zoomies |
| ⛄ Winter Night | moonlit mountains under an aurora. Neighbouring mountains merge into one range; a group on a bigger mountain's flank sits on a snowy shelf. Gondolas on clearly visible cables between pylons, penguins and skiers slide down, a sleigh crosses the sky. The village below mixes cabins, A-frames, two-storey houses, chalets, a barn, a shop, a church and an igloo | leaves boot prints | builds a snowman |
| 🌋 Lava World | obsidian plateaus in magma (overlapping ones merge into one rock mass, a group on a bigger crag's face gets a basalt ledge); glowing cracks, lava falls from the cliff edges, a dark tower, an erupting volcano; imps, salamanders, dragon, lava serpent, lava-bomb rain | an ice orb that crusts lava | eruption |
| 🐜 Ant Picnic | round gingham blankets with snacks; a big anthill with three entrances, fallen leaves, stones, flower clumps, tall grass, twigs and dropped snacks out on the grass. Ants raid it all, ladybugs, a bee, a party-crashing wasp, a grasshopper | a magnifying glass (cruel) | giant stomping shoe |
| 🌃 Neon City | rain-soaked cyberpunk megacity: each icon group is a skyscraper (stepped, slanted, crowned or cantilevered) with window strips, neon trims, vertical katakana signs, a holo-billboard and a rooftop sign; wires with paper lanterns between towers. Smog lit from below, colossal arcologies, an elevated maglev, streams of air traffic, a giant hologram koi. Flying cars with light trails, a police spinner, an ad blimp, wet street reflections, umbrella pedestrians, steam vents, a ramen stall | a police drone | glitch surge (the city tears into RGB slices) |
| 🪷 Zen Garden | mossy stone islands in raked sand with ripples around them; koi pond, cherry tree and falling petals, a monk raking lines | a rake that draws in the sand | drop a pebble |
| 🪦 Haunted Graveyard | fenced grave plots with tombstones, dead trees, a crypt, glowing pumpkins; ghosts only show in lantern light, bats, crows. Zombie hands claw out of the graves, and now and then a whole zombie climbs out, shambles about and sinks back | a lantern | lightning + a ghost |
| 🏘️ Medieval Village | bird's-eye map: each icon group is a cobbled town square (well, market stalls, a tree) ringed by thatched, tiled and slate-roofed houses, the biggest with a church. Dirt roads link the towns to a moated castle and a windmill; a river winds through patchwork fields with stone bridges. Villagers, carts and knights travel the roads, sheep and a sheepdog, chickens, chimney smoke, cloud shadows, birds | the royal banner (villagers gather and cheer) | a dragon swoops in and sets a roof on fire |
| ⛏️ Dwarf Hold | cutaway mountain at night: rock strata packed with boulders, ore pockets, fossils, geodes, an underground lake, a magma river below. Each icon group is a carved hall (arched brick chamber, pillars, torches, banners, forge/barrels/tables/shelves); timbered rail tunnels join the halls, a lift rides a shaft from the surface. Dwarves walk between halls, miners dig, a smith hammers, minecarts haul gold | a lantern that reveals hidden gems | cave-in (and a lucky gem) |
| 🍄 Mushroom Forest | twilight fairy forest: each icon group sits on a giant mushroom cap (fly agaric, glowing violet, teal, amber, blue) on a tall stem. Misty trunks, hanging moss, fireflies, fairies with sparkle trails, snails leaving slime trails, a fox, a frog, spores, rain showers dripping off the caps | a lantern (fireflies gather) | spore puff |
| 🐪 Desert Oasis | top-down dunes: each icon group is a palm oasis with a spring, reeds, lily pads, a Bedouin tent, rugs, pots, a campfire and resting camels. Caravan trails link the oases and a camel caravan travels them; tumbleweeds, vultures, a lizard, mirages, sandstorms, a sand worm | a little cloud (the lizard loves its shade) | dust devil |
| 🍂 Autumn Treehouses | each icon group is a treehouse in a giant autumn tree (plank cabin, shingle roof, chimney, lit windows, lanterns, rope ladder), rope bridges between them. Falling leaves, squirrels, an owl in a hollow, a kid crossing the bridges, geese flying south, a hot-air balloon, a hedgehog | a gust of wind (leaves swirl) | shake the tree (leaves + an acorn the squirrels race for) |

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

Those runs rendered an empty monitor (your icons were on the covered one), so a desktop full of icons will cost somewhat more.
RAM is the weak spot: an Electron app costs a few hundred MB. If that matters, use Low power mode or ask for a native renderer.

## Memory: is ~200 MB good?

Measured on the packaged exe, **2 monitors (2560x1440 + 1920x1080) both rendering**, summing *private* bytes of every
`SabljaAliveWallpaper.exe` process after ~25 s: **~360-420 MB** (Islands 416, Darkness 376, Sky 363, Space 387,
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

## Testing

**Test Lab** (double-click `Test Lab.bat`, or `npm run tester`) opens http://localhost:5173/tester/ in your browser. It runs the real
renderer with fake desktop icons and lets you:

- switch worlds (`1`-`9 0 - = q`-`u`, `[` / `]`), restart one (`R`), pause (`Space`), step one frame (`.`);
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
```

## Licence

Free for personal, non-commercial use - see [LICENSE](LICENSE).

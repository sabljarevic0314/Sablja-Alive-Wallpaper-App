# Sablja Alive Wallpaper

A live, top-down wallpaper for Windows that **reacts to your real desktop icons and your mouse**.
Every icon becomes part of the world (an island, a treehouse, a giant mushroom, a planet...). Built with Electron.

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/sabljarevic)

## Install

**Sablja Alive Wallpaper** is available for **free (with an optional donation)** on:
- **Microsoft Store** (search for *Sablja Alive Wallpaper*)
- **itch.io**
- **GitHub Releases** — download **`SabljaAliveWallpaper-Setup.exe`** (or **`SabljaAliveWallpaper.msix`**) from the [latest release](../../releases/latest) and run it.
- **Microsoft Store** - https://apps.microsoft.com/detail/9NVF7TD24LMP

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

Icons that sit close together (centres < ~135 px apart) are merged into ONE shape that hugs them (an oval, not a giant circle): one big island, one planetoid, one lily-pad
raft, one sofa, one picnic blanket, one village... A lone icon is a small round version. Props (palms, beach stuff, cabins, frogs,
food) are placed only on free spots, never on top of an icon or its label. Drag icons around and the shapes re-form live.

## Worlds (20)

Every world has a rare big event (a sea turtle, a sand worm, a citywide hack...). Press `Ctrl+Alt+Up` to play the current one right away.

| Mode | Icons are... | Cursor is... | Click |
|------|--------------|--------------|-------|
| 🏝️ Sea Islands | one merged island per icon group: sand, grass, and a mix of palms, broadleaf trees, banana plants and flowering bushes (each island has its own style). Beach props sit only on the sand (umbrella + deck chair sets, sandcastles, surfboards, crabs, starfish), huts/campfires/treasure on the grass. Dolphins jump, a yellow submarine surfaces, a whale blows, manta rays and a fish school glide below, sharks, turtles, pirate vs navy, cloud banks roll over now and then | a rubber duck sharks distrust | splash, sharks dive for "food" |
| 🐠 Aquarium | (side view) each icon group floats in a wobbly glass air bubble. Anemones with clownfish, octopus (changes colour, inks), moray eel, squid, hermit crab, seahorses, manta, turtle. Rock piles with caves: small fish bolt into them (eyes peeking out) when a big shark cruises past the glass. A whale shark or a humpback glides far behind, a research submarine with a searchlight passes in the distance | a finger on the glass (fish hide from it too) | drops fish food / pokes a bubble |
| 👁️ Darkness | pools of moonlight on a dark forest floor (sometimes a cloud covers one). Drifting fog, falling leaves. Lurking eyes, a stalker that moves only in the dark, spiders, ghost girl, tentacles, pale hands from the edges, a crawler, a doll that turns its head, wet footprints that stop behind your cursor, scratch marks | a flashlight | camera flash: for a moment you see the tall things that were watching |
| ☁️ Sky Islands | (side view) icons sit INSIDE fluffy shaded cumulus clouds; a few houses / windmills on top. Airships, banner plane, paper planes, sky whale, balloons | wind | lightning |
| 🪐 Space | one perfectly round 3D-shaded planet per group, moons, satellites. Starfield, galaxies, pulsar, asteroid belt; quasars, comets, shuttle launches, space station, astronaut, a red convertible, UFOs | a black hole | supernova |
| 🐸 Frog Pond | merged lily-pad rafts with lotus flowers; frogs hop between free spots, koi, duck family. A big dragonfly zips in and perches (frogs try their luck), butterflies, and a heron glides down to fish from a leaf | a fishing lure | pebble |
| 🐱 Cat Laser | round plush donut cat beds; cats path around your icons (never over them or each other), nap on free cushions, chase yarn; a mouse that is faster than any cat sneaks out of the skirting and races home; a cat rides the robot vacuum | a laser pointer | zoomies |
| ⛄ Winter Night | moonlit mountains under an aurora; a group on a bigger mountain's flank stands on a floating icy platform with icicles and lanterns (plank bridges join close ones). A zigzag ski piste that runs all the way down to the valley, with skiers, gondolas, sliding penguins, glowing deer grazing in the village, a yeti who peeks out and waves, fireworks, shooting stars and a sleigh | leaves boot prints | builds a snowman |
| 🌋 Lava World | obsidian crags in magma under a blood-orange moon; a group on a bigger crag's face stands on a floating lava rock. Rock islets drift in the sky dripping lava, jagged rocks jut out of the lava sea, lava slugs crawl, rock-shelled magmites drift, lava fish leap, a magma golem rises now and then; volcano, serpent, dragon | an ice orb that crusts lava (and offends slugs) | eruption |
| 🐜 Ant Picnic | round gingham blankets with snacks; a big anthill with three entrances, fallen leaves, stones, flower clumps, tall grass, twigs and dropped snacks out on the grass. Ants raid it all, ladybugs, a bee, a party-crashing wasp, a grasshopper | a magnifying glass (cruel) | giant stomping shoe |
| 🌃 Neon City | rain-soaked cyberpunk megacity: each icon group is a skyscraper (stepped, slanted, crowned or cantilevered) with window strips, neon trims, vertical katakana signs, a holo-billboard and a rooftop sign; wires with paper lanterns between towers. Smog lit from below, colossal arcologies, an elevated maglev, streams of air traffic, a giant hologram koi. Flying cars with light trails, a police spinner, an ad blimp, wet street reflections, umbrella pedestrians, steam vents, a ramen stall | a police drone | glitch surge (the city tears into RGB slices) |
| 🪷 Zen Garden | mossy stone islands in raked sand with ripples around them; koi pond, cherry tree and falling petals, a monk raking lines | a rake that draws in the sand | drop a pebble |
| 🪦 Haunted Graveyard | fenced grave plots with tombstones, dead trees, a crypt, glowing pumpkins; ghosts only show in lantern light, bats, crows. Zombie hands claw out of the graves, and now and then a whole zombie climbs out, shambles about and sinks back | a lantern | lightning + a ghost |
| 🏘️ Medieval Village | bird's-eye map: the biggest group is a castle town (moat + drawbridge, crenellated walls, cone-roofed towers, houses built against the walls, lawns, a keep); town squares have patterned paving, planters, lamps, benches and a centrepiece (fountain, maypole with dancers, old oak or statue) with townsfolk chatting. Arena, market, a moated castle, windmill, river, fields | the royal banner | a dragon sets a roof on fire |
| ⛏️ Dwarf Hold | a vast underground dwarf city: each icon group is a gold-trimmed hall (rune lintel, glowing rune strips, square pillars, chandeliers, banners) carved into a colossal stone pillar rising from a glowing abyss; rail tunnels span between them. A distant city of lit windows, a colossal carved king, a molten-gold fall, turning gears, braziers; dwarves, miners, minecarts, a lift, a dragon asleep on its hoard | a lantern that reveals hidden gems | cave-in (and a lucky gem) |
| 🍄 Mushroom Forest | twilight fairy forest: each icon group sits on a giant mushroom cap (fly agaric, glowing violet, teal, amber, blue) on a tall stem. Misty trunks, hanging moss, fireflies, fairies with sparkle trails, snails leaving slime trails, a fox, a frog, goblins who skulk about and flee your lantern, a leshen stalking through the mist, spores, rain showers dripping off the caps | a lantern (fireflies gather) | spore puff |
| 🐪 Desert Oasis | top-down dunes: each icon group is a palm oasis with a spring, reeds, lily pads, a Bedouin tent, rugs, pots and resting camels. Caravan trails link the oases and a camel caravan travels them; tumbleweeds, vultures, a lizard, mirages, sandstorms, a sand worm | a little cloud (the lizard loves its shade) | dust devil |
| 🍂 Autumn Treehouses | each icon group is a treehouse in a giant autumn tree (plank cabin, shingle roof, chimney, lit windows, lanterns, rope ladder), rope bridges between them. Falling leaves, squirrels, an owl in a hollow, a kid crossing the bridges, geese flying south, a hot-air balloon, a hedgehog | a gust of wind (leaves swirl) | shake the tree (leaves + an acorn the squirrels race for) |
| 🏰 Mega Castle | (side cutaway) a huge magical castle on a cliff at night: each icon group is a room whose kind follows the group size (great hall with floating candles and long tables, library with swinging staircases and a rolling ladder, potions classroom with bubbling cauldrons, greenhouse, kitchens, owlery); the highest small room is the observatory with a domed tower, a low one becomes the dungeon. Rooms are joined by corridors, stair flights and switchback shafts (never through another room or an icon), with cone-roofed towers above. Robed students, a caretaker with a lantern, a cat, ghosts drifting through walls, portrait sitters visiting each other, owls, flying books, coloured cauldron smoke; now and then a dragon circles the towers, fireworks or a duel in the great hall | a wand with a light trail | spell burst |
| 🪲 Terrarium | (side view into a glass tank) each icon group sits in a cushion of moss growing on the cork back wall, with a mossy ledge under it, dripping moss, creeping fig and glowing mushrooms; thick driftwood branches rise from the soil to prop up the ledges. Vines, orchids, air plants, ferns, bromeliads, bracket fungi, a water dish and a cork tube on a layered substrate with rat tunnels. Shiny beetles fight over crumbs and climb the driftwood between soil and ledges, pill bugs roll up and roll off ledges, dart frogs hop, croak to each other, soak in the dish and snap flies with their tongues, a snail crawls up the glass leaving a slime trail, springtails ping about, a glowing isopod, a stick insect, a mantis, rats nibbling seeds and grooming, spiders spinning webs and dropping on threads, flies; feeding time (crickets!), a beetle moulting, misting showers that fog the glass and glowing spore bursts | a magnifying glass (bugs freeze or scatter, the snail hides, frogs stare back, it wipes the fog) | drops a food pellet |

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
```

## Licence

Proprietary software, available for **free with an optional donation** on **itch.io** and the **Microsoft Store**. Personal use on all of your own computers is permitted; reselling, sharing, or redistributing the software is not permitted. Full terms in [LICENSE](LICENSE), which the installer also shows before installing.

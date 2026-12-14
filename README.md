# Death Race '97 (0.1.7 beta)

**A web-based racing game inspired by the film Death Race 2000 (1975).**
From source, open index.html in your browser to play offline. Landscape works best on a mobile phone.
> **Disclaimer:** Death Race '97 is an independent, non-commercial fan tribute and love letter to classic 1970s satirical cinema and 1990s vehicular combat games. It is not affiliated with or endorsed by any film or game studio in any way, and is not intended to infringe upon any intellectual property. [License: AGPL v3](https://gnu.org)

<p align="center"><br><a href="https://x87e.github.io/death-race-97/">Play it now on Github!</a></p>

## Keyboard settings

Open **Settings** on the starting grid, in the field manual or while paused. The game saves changes automatically in this browser.

- **Standard** keeps WASD and the arrow keys for driving.
- **Alternative** uses only the arrow keys for driving. Other actions keep their Standard keys.
- **Custom** starts with a copy of the active preset the first time you select it. Select a key and press its replacement. The second key in each row is optional. Select **+** to add one or select an extra key and press Backspace to clear it. Escape cancels a pending change and always works for pausing or going back.

Assigning an occupied key swaps the two bindings. If you try to put another action’s main key into an empty slot, the game asks you to choose a different key. Switching between presets preserves your Custom layout. **Reset custom** restores the Standard keys in the Custom layout without changing your career.

The field manual, radar and pause menu use the active bindings. The controls listed below describe Standard. Bindings use physical keyboard positions, so labels can differ on non-QWERTY keyboards. Some shortcuts may be reserved by your operating system or browser.

## Racing

You start in fifth place in a field of 14, growing to 16 as you unlock Sable and Zero. Choose two, three or five laps on the starting grid. Hull strength and armour upgrades are doubled from V11. All five starting drivers are available on new and existing profiles. If the last two rivals are more than 50 metres from you and you have not hit them in the past 12 seconds, they survive otherwise lethal damage from scenery or other rivals. A rival can still win on laps.

Driving into three pedestrians within 12 seconds or repeatedly damaging other cars starts a free-for-all. One pedestrian hit alone leaves everyone racing. The last two opponents prioritise you in combat. Avoid further aggression for 22 seconds to return to racing. Only you can take down the last pedestrian.

## Lives and repairs

You get three lives per race. The first two wrecks trigger a camera orbit as the driver escapes. Race time pauses for just over four seconds. You return near your last position on the course with a fresh car, your starting equipment and 3.5 seconds of shielding. The game retains your gates, lap, haul and opponents. Your last wreck ends the race after the explosion.

As a car loses hull integrity, doors, bonnet panels, top equipment and bumper pieces detach. Smoke starts at 15% hull, with flames at 5%. A red heart restores 24% of maximum hull integrity and replaces missing panels according to the new health level. Free roam remains invulnerable.

## Difficulty and district hazards

Select Difficulty beside Starting weapon or change Next start in Settings. Normal is the default. Selections apply at the next start, including a rematch. Pickup density covers the entire map, including scrap. Hull multipliers apply to the player's own upgraded vehicle. Opponents keep their original stats.

| Difficulty | Tagline | Supplies | Player hull |
| --- | --- | --- | --- |
| Easy | You're a shy little mouse | 100% | 115% |
| Normal | You like a blast out | 70% | 100% |
| Hard | You're a glutton for punishment | 60%, about one repair per seven non-scrap pickups | 100% |
| Insane | You love to lose and die | 55%, no heart or wrench pickups | 85% |

Every equipment type still appears at least once. The permanent repair upgrade still works. Free Roam keeps its unlimited hull.

Each run has one of each hazard. The map labels them. A new race rolls new sites, and respawning preserves the current layout.

- Acid rain marks a green pool. Driving through it costs grip and hull.
- A seven-second sand or ash storm starts when you approach. Follow taillights and radar.
- After three crossings the bridge gives way. Approach straight at 80 km/h or faster for the jump, or follow the cyan dirt bypass.
- Yellow radiation zones reverse steering briefly. Boost through above 69 km/h to stay in control.
- A Refuse Wagon hunts vehicles off the circuit. Return to the road to break contact.
- A heavy scavenger truck crosses the course. Let it pass or dodge around it.

Hover over an equipment choice or focus it with the keyboard to preview it. Click or tap to fit it. The two front attachments deploy for ten seconds when activated during a race.

## Driver selection and rival recovery

Press Next beside Drivers to open Special Vehicles. Select Time Smasher, Black Death or Reliant Wrecker for free. Each has a fixed livery, shares fleet upgrades and remembers your regular respray for when you switch back. Prev returns to the five starters. Further pages appear when you hire drivers in Garage → Contracts. Browsing alone never switches cars.

Kilo drives Dog Star, number 84. Its raised cockpit, paired turbines and swept fins distinguish it from Nyx’s Static Kiss, number 23, even with the same custom paint. Existing selections and purchases carry over.

Rivals now manoeuvre out of traffic and drive back to their current section after a chase. The manual Recover key still works for the player.

## Districts

Choose a map on the starting grid. Both race and Free roam use the same district. The new radius is 736 metres, twice the previous radius. The playable area is four times as large. Each of the original laps covers twice the previous distance. Nine gates still mark a lap.

| District | Lap | Look for |
| --- | ---: | --- |
| Ash Basin | 1.88 km | Foundry and refinery stacks |
| Flood Zone | 2.20 km | Wet streets and the Dry Dock |
| Red Signal | 2.56 km | Rock cuts and relay towers |
| Moon Base | 2.51 km | Abandoned pressure domes, solar arrays and longer airtime |
| Area 52 | 2.39 km | A wrecked carrier spanning the first straight, with a drive-through deck and grounded scouts |

Open **Settings → Pedestrians** to set Race and Free roam independently. Changes take effect on the next start. Sparse has 52 adults, Standard has 104 and Crowded has 156. Free roam also offers Off. Eight dogs are separate from the human count when pedestrians are on.

| Road marking | Effect |
| --- | --- |
| Orange spikes | The car sinks and sticks for just over two seconds. Press Recover (R by default) to escape sooner. |
| Violet streaks | Oil cuts traction for about two seconds. Ease off and steer gently. |
| Turquoise chevrons | A launch pad flips the car. The bonnet view switches to chase for the jump. |

Tap the handbrake (X or SKID) while steering at speed. Release and countersteer to catch the drift, then accelerate out. Holding it longer scrubs speed and turns the car more sharply. S or Down still brakes and reverses.

The loading sign changes at each stage of district setup. Blood off keeps the crossing silhouette intact.


## Street scoring

The standard race has 104 adults in 26 groups. They have different movement speeds. Only your hits affect your scrap.

| Category | Scrap |
| --- | ---: |
| Fast adult runner | +18 |
| Worker | +12 |
| Senior | +8 |
| Dog | −4 |

The eight dogs wear pink collars and appear in pink on the map. They do not count towards the human total, the free-for-all threshold or street clearance. Every dog you hit deducts half a senior's reward from that race's haul. The results screen shows each category separately. The in-race scrap display includes scores and deductions. Wreck, position and victory bonuses are added at the finish.

The Blood option in the field manual and pause menu controls screen splashes, vehicle stains, blood decals and breakup on high-speed or explosive impacts. Electrical hits give a brief X-ray effect in WebGL. Burning characters run before they fall. The Low setting simplifies these effects.

## Race equipment

Choose Starting weapon on the grid to select any of the 19 options. Everyone also starts with 120 machine gun rounds. Drive through a weapon icon to refill and fit that weapon. Your other ammunition stays with you until that car is wrecked. Equipment respawns after 16 seconds. Rivals have separate pickup timers. Garage purchases for Blast, Mines and Jammer give you a starting reserve. Both race and Free Roam have all 19 equipment pickups around the circuit. Fuel cans replenish nitro and grant turbo, red wrenches repair the car and fix flats, and ammunition crates refill the current slot.

| Key | Equipment | Full supply |
| --- | --- | --- |
| 1 | Machine gun | 120 rounds |
| 2 | Blast | 4 charges |
| 3 | Mines | 4 mines |
| 4 | Jammer | 3 pulses |
| 5 | Rockets | 5 rockets |
| 6 | Homing | 3 missiles |
| 7 | Flamethrower | Fuel gauge |
| 8 | Arc coil | Charge gauge |
| 9 | Cryo burst | 6 pulses |
| 0 | Water cannon | Water gauge |
| E | EMP pulse | 3 pulses |
| F | Harpoon tether | 4 hooks |
| G | Junk magnet | 3 tags |
| H | Napalm trails | 4 walls |
| J | Tyre strips | 5 strips |
| K | Bulldozer | 2 activations |
| L | RampLauncher | 2 activations |
| B | Scavenger drone | 2 flights |
| T | Hydraulic hop | 6 jumps |

Hold the water cannon on a rival to push it into a slide. The EMP cuts steering, boost and HUD for 2.4 seconds within 35 metres. Aim the tether or magnet at a car ahead. The tether swings a car sideways and stops it. The magnet collects loose roadside objects for ten seconds, increasing drag with each piece.

Fire lines last eight seconds. Tyre strips last 30 seconds or until triggered. Repair a flat with a heart, wrench or replacement car. The plough and ramp each last ten seconds and replace each other. The drone collects supplies within six metres for 15 seconds. The hop requires ground contact. Trigger it before reaching a hazard.

Hold Shift and accelerate for twin exhaust flames. The gauge shows BOOST during use and REGEN while it recovers. Release boost to use a partial recharge. If held after depletion it restarts at full charge.

Press Space to activate a device. Hold it for continuous fire. Q cycles through stocked equipment. Empty equipment switches automatically when another weapon has ammunition.

## Driving and navigation

The radar follows the car with your forward direction pointing up. Use + and −, scroll over the radar, or tap its zoom controls. Press M or tap the map to see the whole district with north at the top. Cream dots mark pedestrians, red dots are rivals and the turquoise number points to the next gate. Your zoom setting persists with your career.

V switches between chase, wide and bonnet cameras. Hold C to look behind. X breaks rear grip, particularly in the wet or off-road. Braking transfers weight forward. A hard landing compresses the suspension and an oblique collision can spin the car. Vehicles use mass, sideways slip and a damped suspension model with four ground samples. This is an arcade simulation. Damage uses four persistent crush zones and shader deformation. Repair pickups straighten some of the damage. Poles, signs, fences, wrecks, bridge supports, rocks and structures block your car. You can break through posts, drums and barricades at speed. Collision shapes approximate large irregular structures. Small debris and grass are decorative.

The pause menu and field manual include a Blood on/off control. The HD modes use articulated pedestrian models, ground splashes and vehicle stains. Low uses simplified effects. Free roam omits rivals. Optional pedestrians earn the usual street scores when you bank your haul.

The automated checks include radar coverage, direction and zoom, localised damage, momentum transfer, suspension settling, impact effects, cameras, all five circuits and all victory conditions. These checks run with mocked browser APIs.

## HD edition

Set graphics quality on the grid or in the pause menu. New profiles start on High. Previous low-detail saves stay on Low until changed.

| Mode | Renderer | Longest edge | Detail |
| --- | --- | --- | --- |
| Low | Canvas | 700 px | Simplified geometry and scenery |
| Balanced | WebGL | 1366 px | Adaptive resolution and reduced detail range |
| High | WebGL | 2048 px | 1024 shadow map, reflected scenery, bloom, edge smoothing, smoke and dust |
| Ultra | WebGL | 3840 px | High effects with a 2048 shadow map, greater detail range and more debris |

These are caps. Viewport and display pixel ratio also determine resolution. The HD engine generates its models and textures locally. When WebGL is unavailable, the game falls back to Canvas.

## Leaving the road

Pass nine gates per lap in the race direction. The orange arrow points to the next gate, marked in turquoise on the radar. Take any path between gates. A circular boundary encloses each district.

Select Free roam to explore without opponents or a countdown. Pedestrians default to Off. Press M or tap the radar to expand the map. Look for scrap at the three named sites and try the ramps on the connecting trails. Pause and select Bank scrap & exit to add your haul to the garage.

## The circuit

The year is 1997. Eleven winters after the grid went dark, a district can win a night of power by sponsoring a driver. Choose Rook, Nyx, Flint, Torque or Siren. Nyx handles tight turns well and Flint has the highest starting hull strength. Torque drives the armoured Night Freight van. Siren drives Sunstrike, the fastest starter. Rook balances speed and armour.

Win by finishing the selected number of laps first, outlasting every other vehicle or clearing the last pedestrian while still running. Rivals can reduce the shared pedestrian count. Only your own hits earn scrap. A rival crossing the finish first or the loss of your last life ends the round.

Steer with A/D, accelerate with W and brake or reverse with S. The arrow keys also work. Shift boosts, X applies the handbrake, C looks behind, R resets to the last recorded section, and P or Escape pauses. Touch controls provide steering, recovery, gear selection, firing, boost, handbrake (SKID), reverse and throttle.

Follow the orange arrow through the striped road edges. On the radar, white marks your car, turquoise marks the next section, red marks competitors and amber marks pedestrians.

Collect orange scrap crates. Red hearts repair your vehicle. Green chevrons grant turbo, violet shields prevent damage and orange lightning doubles machine gun damage for seven seconds. The garage spends scrap on permanent fleet upgrades, drivers and cosmetics. Sable and Zero join at 980 and 1350 lifetime scrap or when hired.

## Sound

Use Settings to balance Engines, Effects, Ambience and Alerts. Test mix plays a short sequence using the current levels. Sound on / Muted affects all channels. A muted game can be played without starting an audio context.

The build embeds all 20 mono samples. Keep the original filenames when replacing files in `audio/sfx` and export plain 16-bit PCM WAV at 22,050 Hz in mono. Run `node build.cjs` after a change. See [credits and sources](audio/CREDITS.md) for the audio terms and edits.

## Dox Warehouse and installation

Choose Dox Warehouse on the grid for the standalone information page with the FAQ, installation, source and contact links. The single HTML download includes a copy of the page. When hosting the PWA, keep these files together in one directory on an HTTPS site or localhost.

- `index.html` and `dox.html`
- `manifest.webmanifest` and `sw.js`
- `icon-192.png` and `icon-512.png`

Open the hosted game, then Dox Warehouse → Install PWA. On iPhone or iPad, use Safari’s Share → Add to Home Screen. After the first online load, check for “Offline game files ready” before disconnecting. Close old tabs to finish updating an existing installation. Direct file downloads play offline without a service worker.

Touch controls appear on touchscreens and narrow displays. Hold ▲ while steering with ◀ / ▶. Press SKID for the handbrake, N₂O for boost, FIRE for equipment, ↻ to cycle, ↺ to recover, CAM to change camera and REAR to look back. Tap the map to enlarge it. The pause control remains accessible during an EMP.

[Public source](https://github.com/x87e/death-race-97) · [AGPLv3 licence](https://www.gnu.org/licenses/agpl-3.0.html) · [Contact](mailto:hello@bozki.co)

## Performance and saves

Use Balanced for adaptive resolution or Low for the simplest renderer. The WebGL vehicle and district generators are carMesh(), district(), landmark(), dressing() and salvage(). Update routes() to change the off-road network and district names. The software renderer uses vehicle() and scenery().

The save key is deathRace97v1 in browser local storage. Keep the same browser, profile and file location. Private browsing, restricted local files or clearing site data may lose progress. To host on a website, serve index.html as a static file. Hosted and offline saves are separate.

## Extending the source

Run `node verify-devices.cjs` for the equipment, HUD, binding migration and multi-touch checks. Run `node verify-pwa.cjs` for the simulated offline cache, installation and handbook checks. These use mock browser APIs.

`source/devices.js` contains equipment rules and `source/effects.js` supplies world geometry to both renderers. Edit `dox.html` for the handbook, `source/worker.js` for offline caching, and `icons.cjs` for the generated icons. The build embeds a local copy of the handbook and updates the worker cache version.

Run `node verify-encounters.cjs` for the four difficulty settings, equipment previews and all six hazards. The new rules live in `source/difficulty.js` and `source/encounters.js`. Shared geometry is in `source/models.js`.

Run `node verify-roster.cjs` to check selection for five to sixteen drivers, saved paint and ownership, close-range rival recovery, vehicle draw calls and Dog Star geometry.

Run `node verify-controls.cjs` to check keyboard events, touch input, conflict handling, pause and resume, saved preferences across simulated reloads, existing career data and blocked storage.

Run `node verify-render.cjs` for a separate check of saved profile migration, pickup and HUD drawing, mesh data and the three-life sequence on all four quality settings. It uses mocked browser APIs and does not test display drivers or compile the shaders.

Edit the files in `source/` and then run `node build.cjs` from the project folder. This assembles the CSS, shell and ordered scripts into a standalone index.html. No dependencies or install step are required. Rebuilding overwrites index.html. Append new drivers and tracks to preserve existing save indexes.

- `specials.js` supplies shared car geometry for WebGL and Canvas, and the three selection icons. Special IDs are separate from contracts and replace a regular entrant to preserve the grid size.
- `game.js` defines the roster, district palettes, route points and saved defaults. `circuits.js` interpolates the track and `world.js` builds the off-road routes, obstacles and radar.
- `handling.js` manages vehicle physics and road hazards. `simulation.js` runs the race logic, `crowds.js` controls pedestrians and `race.js` handles loading and wrecks.
- `scenery.js` draws the shared district features. `shaders.js` and `renderer.js` handle WebGL. `software.js` and `hud.js` include the Canvas fallback.
- Run `node verify-districts.cjs` to exercise population settings, banking, both loading sequences, the carrier tunnel, handbrake handling and all three hazards.

- Each drivers row contains a name, vehicle, body style, six-digit hex paint, speed, turn rate, hull, contract price and biography. Reuse coupe, sport, truck or van. Add body geometry in carMesh() and vehicle(), and helmet art in portrait(). Entries 6 and 7 (zero-based) have lifetime thresholds in start() and finish(). Additional drivers start as rivals and can be hired.
- Each maps row contains a name, upper sky, horizon, ground, road, an array of [x,z] points in two-metre units and a location label. Start near [0,0] facing positive z. Use a non-intersecting loop with generous turns. build() interpolates and closes the course. Adjust routeIcon() bounds for larger layouts. scenery() contains district-specific building details. For many new maps, change the menu map row to a scrolling list.
- armory defines equipment names, capacity, cooldown, HUD colours and SVG paths. rig() draws the mounts and supply() distributes pickups. gear defines the upgrade catalogue. Effects are applied in start(), drive(), shoot() and tick(). Save migration is needed if adding new upgrade slots. The fixed simulation runs at 60 steps per second independently of drawing.
- Optional development check with Node.js from this directory runs via `node verify.cjs`. It uses mock drawing and storage APIs, drives a scripted race on each track, checks combat and street victory logic with staged game states, and exercises upgrades, lap lengths, impact handling, ammo counts, gear selection, delayed combat and the last two rivals. It also tests the full three-life sequence, score accounting, crowd effects, every starting loadout and reversing away from the back and sides of each ramp. It does not measure frame rates or test browser input, audio or persistence.

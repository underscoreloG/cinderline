# Cinderline

An incremental game about a train that rides into an endless night. Its fire is its light: steer, let the wagons shoot, bring the haul home, upgrade, go further. Seven regions with their own rule, seven beacons to relight (about two hours for a bot that plays well), then nights where the whole line is about as hard as the last region.

## Play

**https://underscorelog.github.io/cinderline/**

Or download `index.html` and open it in a browser. One file, no install, no network. Progress is saved in that browser.

![A ride through Hollow Pines, the first region](screenshots/hollow-pines.png)

| | |
|---|---|
| ![Frostglass, the frozen region](screenshots/frostglass.png) | ![Overgrowth, where everything grows back](screenshots/overgrowth.png) |
| ![The line map with its seven regions](screenshots/line-map.png) | ![The upgrade tree](screenshots/upgrade-tree.png) |

## Inspiration

Cinderline is inspired by [Trainatic](https://store.steampowered.com/app/3208560/Trainatic/), an incremental train game on Steam.

## Controls

| | Mouse and keyboard | Touch |
|---|---|---|
| Steer, aim the lamp | Move the mouse, or the left and right arrows (also A / D on QWERTY, Q / D on AZERTY) | Drag anywhere |
| Stoke (faster, hits harder, burns twice the fuel) | Hold the mouse button, Space or Up | Hold STOKE |
| Pause, head home, erase the save | Esc or P | Pause button |
| At the station | Enter departs, U upgrades, T wagons, L line map | Buttons |
| Sound, fullscreen | M, F | Buttons |
| Pause by itself when you switch windows, on or off | Button at the top right | Button |

## Chance finds

From the second ride on, something turns up off your route every 20 to 34 seconds. A framed icon at the edge of the screen shows where. Going there is your choice.

| Find | What you do | What you get |
|---|---|---|
| Stranded crew | Pass close | One of six people who change a rule for the ride: slower fire, faster guns, more pay, longer lamp, harmless moths, tighter turns |
| Coal stage | Pass close | 30% of your tank |
| Lost wagon | Bring your last wagon close | It hooks on for the ride, two at most |
| Moth nest | Go near and all its moths wake up | Once they are gone, a quarter of what this ride brought so far |
| Fallen star | Run over it within 15 seconds | An ember and a tenth of the haul so far |

How often each one comes, how close you must pass and all the texts are in `FINDS` and `CREW` in `src/data.js`; what each one does is in `src/sim.js` (`stepFinds`, and every use of `S.crew`). They use their own random numbers, so a ride without finds plays as it always did. `NOEVENTS=1` or `NOFINDS=1` before a bot command turns them off or makes the bot ignore them.

## Code

`node build.mjs` glues `src/` into `index.html`.
`node cut-train.mjs` re-cuts the train sounds in `src/sfx` from the full recordings in `originals/` (needs ffmpeg).

| File | What it does |
|---|---|
| `src/data.js` | Every balance number, region, wagon, coupling and upgrade |
| `src/sim.js` | The rules, no DOM, seeded |
| `src/vox.js`, `src/models.js` | Voxel shapes for nature, train and buildings |
| `src/render.js`, `src/fx.js` | WebGL2 pixel renderer, smoke, fire, debris |
| `src/scenes.js` | The drawing on each line map card, made from the game's own models |
| `src/ui.js`, `src/icons.js`, `font.mjs` | Input, screens, sound, icons, the pixel font |

Bots check the balance: `node test/bot.mjs 1` plays a whole campaign, `node test/guns.mjs 0` compares weapons in a region, `node test/pairs.mjs 0` measures what each coupling is worth, `node test/worth.mjs 4` measures what each special upgrade is worth in a region, and `node test/sweep.mjs 1 '{"hp":[20,140,800]}'` tries other pay, beacon or cost numbers for the last three regions without editing the game.

## Sound credits

All recordings are CC0: Kenney (kenney.nl), BigSoundBank (bigsoundbank.com) and qubodup.

The train itself is real steam engines:

- Chuffs: [South Australian Railways Garratt 406 starts off](https://commons.wikimedia.org/wiki/File:South_Australian_Railways_Garratt_406_starts_off.ogg) by SCHolar44, Wikimedia Commons.
- Rail clacks and rolling: BigSoundBank [s3020](https://bigsoundbank.com/steam-locomotive-between-2-wagons-s3020.html).
- Whistles: BigSoundBank [s3011](https://bigsoundbank.com/hiss-of-steam-train-3-s3011.html), [s3013](https://bigsoundbank.com/hiss-of-steam-train-4-s3013.html), [s3014](https://bigsoundbank.com/hiss-of-steam-train-5-s3014.html).
- Departure steam: BigSoundBank [s3021](https://bigsoundbank.com/locomotive-a-vapeur-starting-s3021.html).
- Fire out: BigSoundBank [s3015](https://bigsoundbank.com/steam-locomotive-stop-s3015.html).

BigSoundBank recordings by Joseph Sardin.

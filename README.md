# TWIN TIDES OF PORT SABLE — 6 harbors, 49 differences, 5 trick types, 3 lantern hints, 1 rising tide

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muhamadyusufseptian6-lab/makefun-best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muhamadyusufseptian6-lab/makefun-best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two harbors that should match. One of them is lying.

**Mirror-Tide** is the rule of Port Sable: every trick you spot rings in
**both** pictures at once and banks **+3 seconds**; a wrong click lets the
tide steal **5 seconds**. Chain finds to build a combo (100, 125, 150…),
spend one of **3 lantern hints** per harbor when the lying gets subtle, and
beat each harbor's named deadline — the ferry, the market bell, the midnight
chime, the fireworks, the turning tide.

## The six harbors

| Harbor | Keeper | Tricks | Deadline |
| --- | --- | ---: | --- |
| 1 · Harbor Dawn | Wren the ferrygirl | 7 | Ferry leaves in 2:30 |
| 2 · Night Market | Old Tam the lantern-mender | 7 | Market closes in 2:30 |
| 3 · Botanical Glasshouse | Pru the orchid keeper | 8 | Glasshouse locks in 2:45 |
| 4 · Clockmaker's Workshop | Master Ivo, who winds the town | 8 | Midnight chime in 2:45 |
| 5 · Festival Square | Mayor Brindle, first dancer | 9 | Fireworks in 3:00 |
| 6 · Lighthouse Cove, Midnight | The Keeper, name unknown | 10 | Tide turns in 3:15 |

**49 differences** in **5 trick types**: vanished, recoloured, moved,
resized, and sneaked-in. Every scene is painted procedurally on canvas from
an object list, so each trick is exact and fair — no two harbors lie the
same way twice. Earn up to **3 stars** per harbor for finishing with the
tide still high.

## How to play

- **Mouse:** click a trick in either picture.
- **Keyboard:** arrow keys move the ring (it crosses between panels),
  **Enter**/**Space** marks, **H** lantern hint, **M** harbors, **R** restart,
  **Esc** title, **1–6** pick a harbor on the map.
- Found tricks stay ringed in gold on both panels; the medallion between
  the pictures counts the tricks left.

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in a desktop browser.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` out and writes `dossier.json` via `vendor/makefun-game.ts`.

## Source layout

- `game/src/config.js` — title pitch, panel geometry, scoring rules
- `game/src/scenes.js` — the six harbors: object lists and trick lists
- `game/src/paint.js` — procedural canvas art for every object and backdrop
- `game/src/differences.js` — builds the lying panel and the click zones
- `game/src/state.js` — clock, score, combo, hints, stars
- `game/src/effects.js` — ring bursts, miss ripples, confetti
- `game/src/audio.js` — WebAudio chimes, no audio files
- `game/src/main.js` — screens, HUD, mouse + keyboard input

MIT licensed. Built for the make.fun spot-the-difference bounty —
join with referral `515temp1`.

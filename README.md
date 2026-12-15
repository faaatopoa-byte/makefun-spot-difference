[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/faaatopoa-byte/makefun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/faaatopoa-byte/makefun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Mirrorlight — Spot the Difference

Two pictures. One is the original, the other is its twin — with a handful of
small changes hidden inside. Find them all before the clock runs out.

Six hand-drawn-by-code scenes, from a harbor at dawn to a lantern-lit night
market and a coral reef. Every scene is painted with canvas code (no image
assets, no network), every difference is authored by design, and each
playthrough picks a seeded subset from a pool of ten per scene, so replays
hide different changes. Difficulty climbs: more differences, less time per
find.

## How to play

- Click a change in **either** picture to mark it with a green ring.
- Wrong clicks cost one heart and 5 seconds. Three hearts per level.
- Fast finds in a row build a combo multiplier up to ×5.
- You have 3 hints per run; a hint rings one hidden change for a few seconds.
- Finish a level for 1–3 stars and a time bonus. Clear all six scenes to win.

## Controls

- **Mouse** — click either picture; hold **Z** (or the ZOOM button) for a 1.8× magnifier lens.
- **Keyboard** — arrow keys / WASD move the ring, **Space** marks, **Tab** switches picture.
- **H** hint · **P** pause · **R** restart level · **M** mute · **Esc** level menu · **1–6** pick a level.

Sound is synthesized with WebAudio — chimes that rise with your combo, a buzz
for mistakes, a sparkle for hints, and a ticking clock under 20 seconds.

## Run it

Static files, no build step: `node serve.ts` then open http://localhost:8080,
or open `game/index.html` in a desktop browser. `node playtest.mjs` runs the
automated logic tests. `node main.ts` writes the make.fun dossier (with
`MAKEFUN_OUTPUT_DIR` set outside the grader).

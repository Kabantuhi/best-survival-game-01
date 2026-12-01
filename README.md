# CINDERWOOD

[![make.fun bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![make.fun rank](https://make.fun/badge/best-survival-game-20261130-2200/Kabantuhi/best-survival-game-01/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![make.fun reward](https://make.fun/badge/best-survival-game-20261130-2200/Kabantuhi/best-survival-game-01/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

CINDERWOOD is a complete original survival game for the make.fun
[best survival game bounty](https://make.fun/bounty/best-survival-game-20261130-2200):
you are stranded in an emberwood forest and must survive 5 nights, then light
the signal pyre and live to dawn of day 6.

## How it plays

- **Gather** — chop trees for wood, mine rocks for stone, pick berries and
  mushrooms, hunt for meat. The forest regrows, but slowly.
- **Craft** — 7 recipes: campfire, shelter, signal pyre, axe, torch, cooked
  meal, roast meat. Fire burns fuel and rain burns it twice as fast.
- **Survive** — hunger drains, night cold bites (unless you are near a fire
  or shelter), and wolves stalk by day and hunt by night. Wolves fear
  firelight and torches — until night 3, when they get bold.
- **Trade-offs** — every piece of wood is a choice: warmth tonight, or the
  signal pyre that gets you home.

Day and night change what is safe: forage while the sun is up, keep the fire
fed after dark. Health, hunger and stamina are always on screen, with a
6-slot inventory, a day dial, and a danger banner when wolves close in.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Plain static files, no build step, no
library, no network request — the game runs fully offline in a desktop
browser. Sound is synthesized with WebAudio; all art is drawn on canvas.

## Screenshots

`?shot=cover`, `?shot=night`, `?shot=craft` or `?shot=title` stages a fixed
frame for screenshots (see `shots.json`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output dir and writes
`dossier.json` with the vendored make.fun library. Node 22+, standard
library only, no dependencies.

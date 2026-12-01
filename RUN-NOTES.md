# CINDERWOOD — run notes

Entry for make.fun "Make the best survival game"
(best-survival-game-20261130-2200): $100 pool, 50 winners, fee $0,
deadline 2 Dec 2026 06:00 WITA (2026-12-01T22:00:00Z).
Repo: https://github.com/Kabantuhi/best-survival-game-01

## Top-5 note (TOP5-NOTE.md)

Blind rounds: 6,936 submissions, 0 carry a score, board hidden — no top-5
entry can be read. The known baseline is the kit starter (house game #2,
"Block Dodger"), which fails judge criterion 1 outright: no day/night, no
hunger, no inventory, nothing gathered or built. CINDERWOOD beats it on
every criterion: a real gather → craft → survive loop, day/night rhythm
that changes what is safe, and resource trade-offs (wood for fire warmth
vs. wood for the signal pyre).

## The game

Top-down 2D canvas survival, plain static files, no library, no network.
Gather wood/stone/berries/mushrooms in a seeded 72×72 forest, craft 7
recipes (campfire, shelter, signal pyre, axe, torch, cooked meal, roast
meat), survive 5 nights against hunger, cold and wolves. Win at dawn of
day 6, or light the signal pyre and live to the next dawn. 15 modules,
74,732 bytes (game/ 74,813 bytes with the config fix).

## Fixes made in this continuation (game code as first built did not boot)

- `config.js`: added the missing `export const SEED` (main.js imported it;
  the game failed to load in any browser without it).
- `random.js`: added `mulberry32` as an alias of `createRandom` (main.js
  imported it; the file only exported `createRandom`).
- `main.js`: `CRAFT_IDS` reordered to match the RECIPES display order
  (campfire, shelter, axe, torch, meal, roast, pyre). Before the fix the
  HUD showed "3 Woodsman Axe" but key 3 built the pyre.
- `hud.js`: craft panel widened 262 → 300 px (recipe lines ran off the
  right edge of the canvas); toasts moved from above the inventory to
  under the day dial (long toasts overlapped the wider panel); hint
  corrected: pyre is 12 wood + 6 stone (key 7), not "20 wood"; axe hint
  (3), not (4).
- `shots.js`: staged toasts said Day 2 / Night 2 while the staged scenes
  are day 1 / night 1 — corrected.

## Verification (all after the fixes)

- Headless full playthrough (`survival-game-01-shots/playtest-node.mjs`,
  real key events, stubbed DOM): WIN via the signal pyre at dawn of day 4,
  hp 100 the whole run, 0 wolves slain — the shelter strategy works as
  designed (wolves will not enter its circle, health regens inside).
  An earlier run also won via dawn of day 6 (19 wolves slain, hp 32).
  Two intermediate runs died at night 1 / night 4: the first chased
  wolves away from the fire; the second never built the shelter because
  the harness starved stone gathering. Both were harness mistakes, not
  game bugs; the fixed harness (build-goal planner + shelter anchor) wins.
- Pyre path unit test (`pyre-test.mjs`): build → light with F → win at
  next dawn with reason "the signal pyre". OK.
- Screenshots (`shoot.mjs`, headless Chromium, 1280×720): 4 JPEGs,
  54–66 KiB each (≤256 KiB), 0 console errors, 0 external requests.
  Visually verified: cover (day, fire, shelter, full HUD), night
  (darkness, firelight, torch, wolves), craft (all 7 recipes readable),
  title.
- `main.ts` with MAKEFUN_OUTPUT_DIR: 0.53 s (60 s limit), dossier.json
  written, no refusals. game/ 74,813 bytes, screenshots/ 242,590 bytes.
- Kit `check` (level-82 kit, --worktree, no transcripts): 4 passed,
  1 failed (transcripts_present — expected; the parent bundles the
  transcripts), 15 skipped, 5 at-submission checks pending push.

## Kit

Competition kit refreshed from level 80 to level 82 on 1 Dec 15:44 WITA:
downloaded the tarball as a file (sha256
8108eafe07fd4811f115bdeefc999f0340abdb8a4d9150f7214768348227c76b),
extracted, compared — only RULES.txt, cli/makefun.mjs and harness files
changed; `vendor/makefun-game.ts` is byte-identical in both kits
(dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
Old kit kept at `../best-survival-game-20261130-2200-kit-level80/`.

## Submit

Do NOT submit from here. The parent bundles the transcripts and submits
only after the user's "Ya, kirim saja" tap. No claim code was generated
yet (it comes from the bundle/submit steps).

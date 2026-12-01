# TOP-5 NOTE — best-survival-game-20261130-2200 (written 1 Dec 2026, ~15:00 WITA)

## What the leaderboard actually shows: NOTHING (blind rounds)

- 6,936 submissions at fetch time; **0 carry a score**; rounds API: 1 round
  judged (5,597 entries), board **hidden**, resultsOut false.
- Blind rounds hide every rank/score until results publish, so no top-5 entry
  can be read: no repos, no screenshots, no rates. Any "top 5" claim from the
  public board would be invented.
- What CAN be known: the kit starter (= house game #2 of 4 fixed house games,
  weak → strong) and the judge's 5 sealed criteria (RULES.txt lines 32-50).

## The known baseline: the kit starter (house game #2)

- "Block Dodger": a paddle dodges falling blocks, collects coins, 3 lives,
  score, levels. ~800 lines, 7 source files.
- It FAILS criterion 1 as a survival game: no day/night, no hunger, no
  inventory, nothing gathered, nothing built, no crafting. Only "character"
  and "threat" are present. It is a dodge game with a survival label.
- Its screenshots therefore cannot show a complete survival game. Any real
  survival game beats it on criterion 1 alone — and the judge decides on the
  FIRST criterion where two entries differ.

## The judge's 5 criteria (most important first)

1. Complete survival game, shown in screenshots: character, world with
   day/night, health + hunger readouts, small inventory, something gathered,
   something built, a threat on screen. Not playable loses.
2. Fun and depth: gathering → crafting that answers a danger, day-night
   rhythm changing what is safe, choices spending one resource to save another.
3. Feel and polish: responsive input, hits/pickups read instantly, camera
   shows danger before it arrives.
4. Look and originality: weather, light, mood; distinguishable creatures;
   HUD in the same art as the world. No copying commercial games.
5. Structure: source split into files with one clear job each, named for
   what they do. (The judge sees the outline: file paths + first
   declarations. Names are most of what it sees of the code.)
- The judge sees the game MOSTLY through the screenshots (contact sheet:
  cover large on top, others small beneath; 1,536-token judge view, the
  sheet takes most of it). Screenshots decide; the source outline is short.

## TARGET (strictly above the starter, on every criterion)

Build "CINDERWOOD": a real top-down survival game, not a dodge reskin.
- C1 (screenshots): cover shot shows, in ONE frame, the character, a day
  world, health + hunger bars, a small inventory bar, wood/stone/berries
  gathered, a campfire + shelter built, and wolves on screen. Night shot
  shows the same world dark with torch/campfire light and wolves closing in.
- C2 (depth): gather wood/stone/berries → craft campfire (light+warmth),
  shelter (safe rest), axe (faster gathering), torch, cooked food; night
  brings wolves + cold; wood is spent on fire vs shelter — one resource,
  two needs. Win = survive 5 nights and light the signal pyre.
- C3 (feel): WASD/arrows + mouse, camera follows the player with look-ahead,
  instant pickup feedback (floating +1 text, particles), hit flash + knockback.
- C4 (look): day/night lighting, rain weather, fireflies, animated fire,
  fog; original pixel-art style drawn in code; HUD in the same style.
- C5 (structure): ~12 source files, one job each, named for what they do
  (world, player, survival, crafting, enemies, daynight, render, hud…).
- EXACT CHANGE THAT BEATS THE BASELINE: the starter has no survival systems
  at all; Cinderwood implements the full gather → craft → survive loop with
  a day/night threat rhythm and a win condition, and stages screenshots so
  every criterion-1 element is visible at a glance. Nothing in the starter
  is reused except the hand-in layout (main.ts/vendor pattern) — the game
  code is written fresh in this session.

## Live facts (verified 1 Dec 2026 ~14:52 WITA)

- Deadline 2 Dec 2026 06:00 WITA (2026-12-01T22:00Z). Fee $0. Pot $100.
  Paid places 50: 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1.
- submission_rule: Force_Last, max/day 10, max total 20, transcripts
  required, OSI license, repo created after opening. Authorship threshold 12.
- Program: main.ts (Node 22, stdlib only), runs twice, ≤10 s per run,
  1 CPU / 1024 MB. Game ≤48 MiB / ≤993 files, index.html ≤1 MiB,
  dossier ≤1.5 MiB, screenshots 3–4, each ≤256 KiB, long side ≤1280,
  short side ≥480. Dossier source text cap 160 KiB.
- Final heat: top 200 dev-board entrants → 3 Swiss rounds → playoff top 40.
  Places 1–40 by playoff, 41–50 by final rate. Ties: playoff head-to-head,
  then earlier receipt.

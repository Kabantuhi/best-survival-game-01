// The clock: one day is 150 seconds, 100 of light and 50 of dark. Dawn and
// dusk are short crossings; rain comes and goes with the days; fireflies
// rise when the dark does. Nights spawn the wolves.

import { DAY_LENGTH, DAYLIGHT, WIN_DAY } from './config.js';
import { spawnWolves, wolvesForNight } from './enemies.js';

export function updateDayNight(game, dt) {
  game.time += dt;
  game.dayTime += dt;
  if (game.dayTime >= DAY_LENGTH) {
    game.dayTime -= DAY_LENGTH;
    game.day += 1;
    game.rain = 0;
    game.rainTimer = 20 + game.random() * 40;
    if (game.day >= WIN_DAY) {
      game.endGame(true, 'five nights in the emberwood');
      return;
    }
    if (game.world.state.pyre && game.world.state.pyre.lit) {
      game.endGame(true, 'the signal pyre');
      return;
    }
    game.addToast(`Dawn of day ${game.day} — ${WIN_DAY - game.day} night${WIN_DAY - game.day === 1 ? '' : 's'} to survive`);
    game.sfx.dawn();
  }

  const wasNight = game.isNight;
  game.isNight = game.dayTime >= DAYLIGHT;
  if (game.isNight && !wasNight) {
    const count = wolvesForNight(game.day);
    spawnWolves(game, count);
    game.addToast(`Night ${game.day} falls — ${count} wolves hunt in the dark`);
    game.sfx.nightfall();
  }
  if (!game.isNight && wasNight) {
    game.wolves = [];
    game.addToast(`Dawn breaks — the wolves melt back into the trees`);
  }

  // Rain: it gathers, falls a while, then clears.
  game.rainTimer -= dt;
  if (game.rainTimer <= 0) {
    if (game.rain > 0) {
      game.rain = 0;
      game.rainTimer = 30 + game.random() * 50;
    } else {
      game.rain = 0.4 + game.random() * 0.6;
      game.rainTimer = 15 + game.random() * 25;
      game.addToast('Rain moves in — fires burn twice as fast');
    }
  }
}

/** 0 at noon, 1 at deep night: how dark the world is drawn. */
export function darkness(game) {
  const t = game.dayTime;
  if (t < DAYLIGHT - 12) return 0;
  if (t < DAYLIGHT) return (t - (DAYLIGHT - 12)) / 12 * 0.35;
  if (t < DAYLIGHT + 8) return 0.35 + ((t - DAYLIGHT) / 8) * 0.45;
  if (t < DAY_LENGTH - 10) return 0.8;
  return 0.8 - ((t - (DAY_LENGTH - 10)) / 10) * 0.8;
}

/** Where the sun or moon sits on the day dial (0..1 around the clock). */
export function dialPosition(game) {
  return game.dayTime / DAY_LENGTH;
}

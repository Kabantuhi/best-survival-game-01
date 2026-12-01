// The wolves: shy shadows by day, hunters by night. They circle the player,
// close in when they smell weakness, and keep their distance from firelight
// — until the later nights, when hunger makes them bold.

import {
  WOLF_BITE, WOLF_BITE_COOLDOWN, WOLF_FEAR_RADIUS, WOLF_HP,
  WOLF_SPAWN_NIGHT, WOLF_SPEED_DAY, WOLF_SPEED_NIGHT,
} from './config.js';

export function spawnWolves(game, count) {
  const player = game.player;
  for (let i = 0; i < count; i += 1) {
    const angle = game.random() * Math.PI * 2;
    const dist = 420 + game.random() * 260;
    const x = Math.max(40, Math.min(game.world.width - 40, player.x + Math.cos(angle) * dist));
    const y = Math.max(40, Math.min(game.world.height - 40, player.y + Math.sin(angle) * dist));
    game.wolves.push({
      x, y, hp: WOLF_HP, maxHp: WOLF_HP, state: 'stalk',
      attackCd: 0, flash: 0, howl: 0, seed: game.random() * Math.PI * 2,
    });
  }
  if (count > 0) game.sfx.howl();
}

/** How many wolves tonight: 2 on night one, one more each night, at most 5. */
export function wolvesForNight(day) {
  return Math.min(5, WOLF_SPAWN_NIGHT + Math.max(0, day - 1));
}

function nearestFireDistance(game, x, y) {
  let best = Infinity;
  for (const fire of game.world.state.fires) {
    if (fire.fuel <= 0) continue;
    const dx = fire.x - x;
    const dy = fire.y - y;
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
}

function insideShelter(game, x, y) {
  for (const shelter of game.world.state.shelters) {
    const dx = shelter.x - x;
    const dy = shelter.y - y;
    if (dx * dx + dy * dy < 130 * 130) return true;
  }
  return false;
}

export function updateWolves(game, dt) {
  const player = game.player;
  const night = game.isNight;
  const speed = night ? WOLF_SPEED_NIGHT : WOLF_SPEED_DAY;
  const bold = game.day >= 3; // from night three, hunger beats fear of fire

  for (const wolf of game.wolves) {
    if (wolf.hp <= 0) continue;
    if (wolf.attackCd > 0) wolf.attackCd -= dt;
    if (wolf.flash > 0) wolf.flash -= dt;
    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const dist = Math.hypot(dx, dy) || 1;
    const fireDist = nearestFireDistance(game, wolf.x, wolf.y);
    const torchNear = player.torchTime > 0 && dist < 170;

    let moveX = 0;
    let moveY = 0;
    if (wolf.state === 'stalk') {
      // Circle at a distance, closing in when the player is weak or alone.
      const want = player.health < 40 || player.hunger < 25 ? 90 : 190;
      if (dist > want + 30) {
        moveX = dx / dist;
        moveY = dy / dist;
      } else if (dist < want - 40) {
        moveX = -dx / dist;
        moveY = -dy / dist;
      } else {
        // Strafe sideways around the player.
        const side = Math.sin(game.time * 0.7 + wolf.seed) > 0 ? 1 : -1;
        moveX = (-dy / dist) * side;
        moveY = (dx / dist) * side;
      }
      if (dist < 120 || (night && dist < 220)) wolf.state = 'hunt';
    } else {
      // Hunt: straight at the player, unless firelight holds the line.
      if (!bold && (fireDist < WOLF_FEAR_RADIUS || torchNear)) {
        moveX = -dx / dist;
        moveY = -dy / dist;
        wolf.state = 'stalk';
      } else if (insideShelter(game, wolf.x, wolf.y)) {
        moveX = -dx / dist;
        moveY = -dy / dist;
        wolf.state = 'stalk';
      } else {
        moveX = dx / dist;
        moveY = dy / dist;
      }
      if (dist > 320) wolf.state = 'stalk';
    }
    const step = speed * (wolf.state === 'hunt' ? 1 : 0.55) * dt;
    wolf.x = Math.max(30, Math.min(game.world.width - 30, wolf.x + moveX * step));
    wolf.y = Math.max(30, Math.min(game.world.height - 30, wolf.y + moveY * step));

    // A bite lands when the wolf reaches the player.
    if (dist < 34 && wolf.attackCd <= 0 && player.invulnerable <= 0) {
      wolf.attackCd = WOLF_BITE_COOLDOWN;
      player.health -= WOLF_BITE;
      player.invulnerable = 0.8;
      player.x += (dx / dist) * 18;
      player.y += (dy / dist) * 18;
      game.hurtFlash = 0.4;
      game.sfx.hurt();
      game.addParticles(player.x, player.y, '#e0483e', 10);
      game.addToast('A wolf bit you! (-10 health)');
      if (player.health <= 0) {
        player.health = 0;
        game.endGame(false, 'the wolves of the emberwood');
      }
    }
  }
  // The dead leave the pack.
  game.wolves = game.wolves.filter((wolf) => wolf.hp > 0);
}

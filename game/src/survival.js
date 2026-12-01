// The body keeps score: hunger always drains, the cold bites at night away
// from light, and fire and shelter put health back. Nothing here draws or
// listens to keys; it only moves the numbers and reports what changed.

import {
  COLD_DAMAGE, COLD_GRACE, FIRE_LIGHT_RADIUS, HUNGER_DRAIN, MAX_HEALTH,
  MAX_HUNGER, MAX_STAMINA, REGEN_NEAR_FIRE, SHELTER_RADIUS, STARVE_DAMAGE,
  STAMINA_REGEN,
} from './config.js';

/** Is the player warm right now: near a lit fire, a shelter, or a torch? */
export function isWarm(game) {
  const player = game.player;
  if (player.torchTime > 0) return true;
  for (const fire of game.world.state.fires) {
    if (fire.fuel <= 0) continue;
    const dx = fire.x - player.x;
    const dy = fire.y - player.y;
    if (dx * dx + dy * dy < FIRE_LIGHT_RADIUS * FIRE_LIGHT_RADIUS) return true;
  }
  for (const shelter of game.world.state.shelters) {
    const dx = shelter.x - player.x;
    const dy = shelter.y - player.y;
    if (dx * dx + dy * dy < SHELTER_RADIUS * SHELTER_RADIUS) return true;
  }
  return false;
}

/** Is the player resting somewhere health comes back? */
export function isResting(game) {
  const player = game.player;
  for (const fire of game.world.state.fires) {
    if (fire.fuel <= 0) continue;
    const dx = fire.x - player.x;
    const dy = fire.y - player.y;
    if (dx * dx + dy * dy < FIRE_LIGHT_RADIUS * FIRE_LIGHT_RADIUS) return true;
  }
  for (const shelter of game.world.state.shelters) {
    const dx = shelter.x - player.x;
    const dy = shelter.y - player.y;
    if (dx * dx + dy * dy < SHELTER_RADIUS * SHELTER_RADIUS) return true;
  }
  return false;
}

export function updateSurvival(game, dt) {
  const player = game.player;
  if (game.screen !== 'play') return;

  player.hunger = Math.max(0, player.hunger - HUNGER_DRAIN * dt);
  if (!player.sprinting && player.cooldown <= 0) {
    player.stamina = Math.min(MAX_STAMINA, player.stamina + STAMINA_REGEN * dt);
  }

  let damage = 0;
  let damageWhy = '';
  if (player.hunger <= 0) {
    damage += STARVE_DAMAGE * dt;
    damageWhy = 'Starving! Eat something (Q)';
  }
  if (game.isNight && !isWarm(game)) {
    player.coldTimer += dt;
    if (player.coldTimer > COLD_GRACE) {
      damage += COLD_DAMAGE * dt;
      damageWhy = 'Freezing! Get to a fire, torch or shelter';
    }
  } else {
    player.coldTimer = 0;
  }
  if (damage > 0) {
    player.health -= damage;
    game.hurtFlash = Math.max(game.hurtFlash, 0.25);
    if (damageWhy !== game.warnText) {
      game.warnText = damageWhy;
      game.addToast(damageWhy);
    }
  } else {
    game.warnText = '';
  }
  if (isResting(game) && player.hunger > 30 && player.health < MAX_HEALTH) {
    player.health = Math.min(MAX_HEALTH, player.health + REGEN_NEAR_FIRE * dt);
  }
  if (player.health <= 0) {
    player.health = 0;
    game.endGame(false, player.hunger <= 0 ? 'starved' : 'the cold and the wolves');
  }
  if (player.hunger <= 25 && player.hunger > 0 && !game.lowHungerWarned) {
    game.lowHungerWarned = true;
    game.addToast('Hunger is low — eat berries or cook a meal (Q)');
  }
  if (player.hunger > 40) game.lowHungerWarned = false;
}

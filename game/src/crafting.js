// Crafting and building: what a recipe costs, where it can go, and what a
// campfire burns. Structures are placed on open ground near the player;
// food is cooked only beside a lit fire, which is the choice the game asks
// you to make: wood for warmth, or wood for the pyre.

import {
  FIRE_FUEL_MAX, FIRE_REFUEL, RECIPES, SHELTER_RADIUS,
} from './config.js';

export function recipeById(id) {
  return RECIPES.find((recipe) => recipe.id === id);
}

/** What is missing for a recipe: an empty list means it can be made. */
export function missingFor(player, recipe) {
  const missing = [];
  for (const [key, amount] of Object.entries(recipe.cost)) {
    if ((player.inv[key] ?? 0) < amount) missing.push(`${amount - (player.inv[key] ?? 0)} more ${key}`);
  }
  return missing;
}

/** A fire close enough to cook at, or null. */
export function nearestLitFire(game, range = 130) {
  let best = null;
  let bestD = range * range;
  for (const fire of game.world.state.fires) {
    if (fire.fuel <= 0) continue;
    const dx = fire.x - game.player.x;
    const dy = fire.y - game.player.y;
    const d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = fire; }
  }
  return best;
}

/** Is this ground free to build on: inside the world, clear of nodes and fires? */
export function groundIsFree(game, x, y) {
  if (x < 60 || y < 60 || x > game.world.width - 60 || y > game.world.height - 60) return false;
  if (game.world.solidAt(x, y, 34)) return false;
  for (const fire of game.world.state.fires) {
    const dx = fire.x - x;
    const dy = fire.y - y;
    if (dx * dx + dy * dy < 70 * 70) return false;
  }
  for (const shelter of game.world.state.shelters) {
    const dx = shelter.x - x;
    const dy = shelter.y - y;
    if (dx * dx + dy * dy < 90 * 90) return false;
  }
  return true;
}

/** Try to make a recipe. Returns a short message for the toast line. */
export function craft(game, id) {
  const player = game.player;
  const recipe = recipeById(id);
  if (!recipe) return '';
  const missing = missingFor(player, recipe);
  if (missing.length > 0) return `Need ${missing.join(', ')} for ${recipe.name}`;
  if ((recipe.id === 'meal' || recipe.id === 'roast') && !nearestLitFire(game)) {
    return 'Cook at a lit campfire — stand beside one first';
  }
  if (recipe.id === 'axe' && player.hasAxe) return 'You already carry the axe';
  for (const [key, amount] of Object.entries(recipe.cost)) player.inv[key] -= amount;

  if (recipe.id === 'campfire') {
    const spot = findBuildSpot(game);
    if (!spot) {
      for (const [key, amount] of Object.entries(recipe.cost)) player.inv[key] += amount;
      return 'No clear ground here — step into the open';
    }
    game.world.state.fires.push({ x: spot.x, y: spot.y, fuel: FIRE_FUEL_MAX });
    game.stats.crafted += 1;
    game.sfx.build();
    game.addParticles(spot.x, spot.y, '#ffb347', 12);
    return 'Campfire built — light and warmth, and a place to cook';
  }
  if (recipe.id === 'shelter') {
    const spot = findBuildSpot(game);
    if (!spot) {
      for (const [key, amount] of Object.entries(recipe.cost)) player.inv[key] += amount;
      return 'No clear ground here — step into the open';
    }
    game.world.state.shelters.push({ x: spot.x, y: spot.y });
    game.stats.crafted += 1;
    game.sfx.build();
    game.addParticles(spot.x, spot.y, '#c98f5a', 12);
    return 'Shelter built — rest here to heal, wolves will not enter';
  }
  if (recipe.id === 'pyre') {
    const spot = findBuildSpot(game);
    if (!spot) {
      for (const [key, amount] of Object.entries(recipe.cost)) player.inv[key] += amount;
      return 'No clear ground here — step into the open';
    }
    game.world.state.pyre = { x: spot.x, y: spot.y, lit: false };
    game.stats.crafted += 1;
    game.sfx.build();
    game.addParticles(spot.x, spot.y, '#ffd27d', 14);
    return 'Signal pyre built — light it with F and survive to dawn!';
  }
  if (recipe.id === 'axe') {
    player.hasAxe = true;
    game.stats.crafted += 1;
    game.sfx.craft();
    return 'Woodsman Axe — chopping and fighting, twice as strong';
  }
  if (recipe.id === 'torch') {
    player.inv.torch += 1;
    player.torchTime = Math.max(player.torchTime, 90);
    game.stats.crafted += 1;
    game.sfx.craft();
    return 'Torch lit — 90 seconds of carried light';
  }
  if (recipe.id === 'meal') {
    player.inv.cooked += 1;
    game.stats.crafted += 1;
    game.sfx.craft();
    return 'Cooked meal ready (+40 hunger when eaten)';
  }
  if (recipe.id === 'roast') {
    player.inv.cooked += 1;
    game.stats.crafted += 1;
    game.sfx.craft();
    return 'Roast meat ready (+50 hunger when eaten)';
  }
  return '';
}

/** A free patch of ground just in front of the player, or null. */
function findBuildSpot(game) {
  const player = game.player;
  for (const angle of [0, 0.6, -0.6, 1.2, -1.2, Math.PI]) {
    const x = player.x + Math.cos(player.facing + angle) * 64;
    const y = player.y + Math.sin(player.facing + angle) * 64;
    if (groundIsFree(game, x, y)) return { x, y };
  }
  return null;
}

/** Fires burn down; rain burns them twice as fast. */
export function updateFires(game, dt) {
  const burn = game.rain > 0.4 ? 2 : 1;
  for (const fire of game.world.state.fires) {
    if (fire.fuel <= 0) continue;
    fire.fuel -= dt * burn;
    if (fire.fuel <= 0) {
      fire.fuel = 0;
      game.addToast('A campfire has gone out — refuel it with wood (F)');
    }
  }
}

/** Feed one wood to the nearest fire (or light the pyre). */
export function refuelNearest(game) {
  const player = game.player;
  const pyre = game.world.state.pyre;
  if (pyre && !pyre.lit) {
    const dx = pyre.x - player.x;
    const dy = pyre.y - player.y;
    if (dx * dx + dy * dy < 130 * 130) {
      pyre.lit = true;
      game.sfx.build();
      game.addParticles(pyre.x, pyre.y - 30, '#ffd27d', 20);
      game.addToast('The signal pyre burns! Survive to dawn and rescue comes.');
      return;
    }
  }
  let best = null;
  let bestD = 130 * 130;
  for (const fire of game.world.state.fires) {
    const dx = fire.x - player.x;
    const dy = fire.y - player.y;
    const d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = fire; }
  }
  if (!best) {
    game.addToast('No campfire near — build one first (key 1)');
    return;
  }
  if (player.inv.wood < 1) {
    game.addToast('No wood to feed the fire — chop a tree first');
    return;
  }
  player.inv.wood -= 1;
  best.fuel = Math.min(FIRE_FUEL_MAX, best.fuel + FIRE_REFUEL);
  game.sfx.craft();
  game.addToast('Fed the fire (+60 s of light and warmth)');
}

export function shelterRadius() {
  return SHELTER_RADIUS;
}

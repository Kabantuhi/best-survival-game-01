// The survivor: where they stand, how they move, and what their hands do.
// Movement is axis-separated so a trunk stops one axis, not both. Gathering
// and swinging share one cooldown: a chop is a chop, whether it lands on a
// tree or a wolf.

import {
  ATTACK_ARC, ATTACK_RANGE, AXE_CHOP_BONUS, CHOP_STAMINA, CHOP_TIME,
  FOOD, GATHER_RANGE, MAX_HEALTH, MAX_HUNGER, MAX_STAMINA, NODE_YIELD,
  PLAYER_RADIUS, PLAYER_SPEED, PLAYER_SPRINT, SPRINT_DRAIN, WOLF_HP,
} from './config.js';

export function createPlayer(x, y) {
  return {
    x, y, facing: -Math.PI / 2, moving: false, sprinting: false,
    health: MAX_HEALTH, hunger: MAX_HUNGER, stamina: MAX_STAMINA,
    torchTime: 0, hasAxe: false, swing: 0, swingArc: 0,
    cooldown: 0, invulnerable: 0, coldTimer: 0,
    inv: { wood: 0, stone: 0, berry: 0, mushroom: 0, cooked: 0, meat: 0, torch: 0 },
  };
}

/** Eat the best food in the pack: cooked first, then meat, berries, mushrooms. */
export function eatBestFood(player, addToast) {
  const order = [['cooked', FOOD.cooked], ['meat', FOOD.meat], ['berry', FOOD.berry], ['mushroom', FOOD.mushroom]];
  for (const [key, value] of order) {
    if (player.inv[key] > 0) {
      player.inv[key] -= 1;
      player.hunger = Math.min(MAX_HUNGER, player.hunger + value);
      addToast(`Ate ${key === 'cooked' ? 'a cooked meal' : key} (+${value} hunger)`);
      return true;
    }
  }
  addToast('Nothing to eat — gather berries or mushrooms');
  return false;
}

export function updatePlayer(game, input, dt) {
  const player = game.player;
  const world = game.world;
  if (player.cooldown > 0) player.cooldown -= dt;
  if (player.invulnerable > 0) player.invulnerable -= dt;
  if (player.swing > 0) player.swing -= dt;

  const dir = input.direction();
  const wantSprint = input.sprinting() && player.stamina > 1 && (dir.x !== 0 || dir.y !== 0);
  const speed = wantSprint ? PLAYER_SPRINT : PLAYER_SPEED;
  player.sprinting = wantSprint;
  player.moving = dir.x !== 0 || dir.y !== 0;
  if (player.moving) player.facing = Math.atan2(dir.y, dir.x);
  if (wantSprint) player.stamina = Math.max(0, player.stamina - SPRINT_DRAIN * dt);

  const stepX = dir.x * speed * dt;
  const stepY = dir.y * speed * dt;
  // Axis-separated movement: a trunk stops the blocked axis only.
  if (!world.solidAt(player.x + stepX, player.y, PLAYER_RADIUS)) player.x += stepX;
  if (!world.solidAt(player.x, player.y + stepY, PLAYER_RADIUS)) player.y += stepY;
  player.x = Math.max(PLAYER_RADIUS, Math.min(world.width - PLAYER_RADIUS, player.x));
  player.y = Math.max(PLAYER_RADIUS, Math.min(world.height - PLAYER_RADIUS, player.y));

  if (player.torchTime > 0) player.torchTime -= dt;
}

/** Chop or pick the nearest node in range. Returns what was gathered. */
export function gatherNearest(game) {
  const player = game.player;
  if (player.cooldown > 0) return null;
  const node = game.world.nearestNode(player.x, player.y, GATHER_RANGE);
  if (!node) {
    game.addToast('Nothing to gather here — walk to a tree, rock or bush');
    return null;
  }
  player.cooldown = CHOP_TIME;
  player.swing = CHOP_TIME;
  player.swingArc = Math.atan2(node.y - player.y, node.x - player.x);
  player.stamina = Math.max(0, player.stamina - CHOP_STAMINA);
  const hits = 1 + (player.hasAxe ? AXE_CHOP_BONUS : 0);
  node.hits -= hits;
  game.sfx.chop();
  game.addParticles(node.x, node.y, node.kind === 'rock' ? '#9aa3ad' : '#7ec850', 5);
  if (node.hits > 0) {
    game.addToast(`${node.kind} ${node.hits}/${node.maxHits}`);
    return { kind: node.kind, partial: true };
  }
  const gained = NODE_YIELD[node.kind];
  for (const [key, amount] of Object.entries(gained)) {
    player.inv[key] += amount;
    game.stats.gathered += amount;
    game.addFloatText(node.x, node.y - 18, `+${amount} ${key}`, '#ffe9a8');
  }
  game.sfx.pickup();
  if (node.kind === 'bush' || node.kind === 'mushroom') game.world.scheduleRegrow(node);
  else node.alive = false;
  game.addToast(`Gathered ${Object.entries(gained).map(([k, v]) => `${v} ${k}`).join(', ')}`);
  return { kind: node.kind, gained };
}

/** Swing the axe: hurts wolves in the arc, or chops the node in front. */
export function swingAxe(game) {
  const player = game.player;
  if (player.cooldown > 0) return false;
  player.cooldown = CHOP_TIME;
  player.swing = CHOP_TIME;
  player.swingArc = player.facing;
  player.stamina = Math.max(0, player.stamina - CHOP_STAMINA);
  game.sfx.swing();
  let hitWolf = false;
  for (const wolf of game.wolves) {
    if (wolf.hp <= 0) continue;
    const dx = wolf.x - player.x;
    const dy = wolf.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > ATTACK_RANGE + 14) continue;
    let angle = Math.atan2(dy, dx) - player.facing;
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    if (Math.abs(angle) > ATTACK_ARC / 2) continue;
    wolf.hp -= player.hasAxe ? 2 : 1;
    wolf.flash = 0.15;
    wolf.x += (dx / (dist || 1)) * 26;
    wolf.y += (dy / (dist || 1)) * 26;
    game.addParticles(wolf.x, wolf.y, '#e0483e', 8);
    hitWolf = true;
    if (wolf.hp <= 0) {
      wolf.hp = 0;
      game.stats.slain += 1;
      player.inv.meat += 1;
      game.addFloatText(wolf.x, wolf.y - 20, '+1 meat', '#ffb08a');
      game.addToast('Wolf slain — +1 meat (cook it at a fire)');
      game.sfx.wolfDown();
    }
  }
  if (!hitWolf) {
    // No wolf in the arc: the swing lands on whatever stands in front.
    const node = game.world.nearestNode(
      player.x + Math.cos(player.facing) * 30,
      player.y + Math.sin(player.facing) * 30,
      GATHER_RANGE,
    );
    if (node) gatherNearest(game);
  }
  return hitWolf;
}

export function wolfCount() {
  return WOLF_HP;
}

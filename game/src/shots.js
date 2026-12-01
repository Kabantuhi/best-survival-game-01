// Staging for screenshots: `?shot=cover`, `night`, `craft` or `title` puts the
// game into a fixed, ready frame and sets `window.__shotReady` when it is
// safe to capture. Nothing here changes how the game plays; it only sets
// the scene so a screenshot shows the whole loop at once.

import { RECIPES } from './config.js';

const SHOTS = {
  // The full loop in one frame: day, fire lit, axe in hand, pack half full.
  cover(game) {
    game.screen = 'play';
    game.dayTime = 40;
    game.isNight = false;
    const p = game.player;
    p.inv.wood = 12;
    p.inv.stone = 6;
    p.inv.berry = 5;
    p.inv.mushroom = 3;
    p.inv.cooked = 2;
    p.inv.meat = 1;
    p.hasAxe = true;
    p.health = 82;
    p.hunger = 64;
    game.world.state.fires.push({ x: p.x + 70, y: p.y + 40, fuel: 120 });
    game.world.state.shelters.push({ x: p.x - 90, y: p.y + 50 });
    game.addToast('Day 1 — the forest provides, if you work for it');
    game.centerCamera();
  },
  // Night: darkness, torch lit, wolves closing in, firelight on the trees.
  night(game) {
    game.screen = 'play';
    game.dayTime = 115;
    game.isNight = true;
    const p = game.player;
    p.inv.wood = 8;
    p.inv.stone = 4;
    p.inv.berry = 2;
    p.hasAxe = true;
    p.torchTime = 60;
    p.health = 70;
    p.hunger = 55;
    game.world.state.fires.push({ x: p.x + 60, y: p.y - 30, fuel: 150 });
    game.wolves.push(
      { x: p.x + 150, y: p.y - 90, hp: 3, maxHp: 3, state: 'hunt', attackCd: 0, flash: 0, howl: 0, seed: 1 },
      { x: p.x - 170, y: p.y + 60, hp: 3, maxHp: 3, state: 'stalk', attackCd: 0, flash: 0, howl: 0, seed: 2 },
    );
    game.addToast('Night 1 falls — the wolves are hunting');
    game.centerCamera();
  },
  // The craft list with a full pack, so every recipe reads affordable.
  craft(game) {
    game.screen = 'play';
    game.dayTime = 55;
    game.isNight = false;
    const p = game.player;
    p.inv.wood = 24;
    p.inv.stone = 10;
    p.inv.berry = 6;
    p.inv.mushroom = 4;
    p.inv.meat = 2;
    p.inv.cooked = 1;
    p.hasAxe = false;
    game.addToast('Press 1–7 to craft — fire, shelter, pyre, axe, torch, meals');
    game.centerCamera();
  },
  // The title screen, untouched.
  title(game) {
    game.screen = 'title';
  },
};

export function applyShot(game, name) {
  const stage = SHOTS[name];
  if (!stage) return false;
  stage(game);
  return true;
}

export function shotNames() {
  return Object.keys(SHOTS);
}

export function recipeCount() {
  return RECIPES.length;
}

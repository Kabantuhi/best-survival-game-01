// Cinderwood tuning: one place for every number the game runs on.
// The world is a tile forest; a day is 150 s (100 s of light, 50 s of dark).
// Win by surviving to the dawn of day 6, or by lighting the signal pyre and
// living to the next dawn. Lose when health reaches zero.

export const SEED = 20261201; // fixed world seed: the title backdrop always shows the same forest

export const TILE = 32;
export const WORLD_W = 72; // tiles
export const WORLD_H = 72; // tiles
export const WORLD_PX_W = WORLD_W * TILE;
export const WORLD_PX_H = WORLD_H * TILE;

export const DAY_LENGTH = 150; // seconds per full day
export const DAYLIGHT = 100; // seconds of day before night falls
export const WIN_DAY = 6; // dawn of this day wins (five nights survived)

export const PLAYER_SPEED = 175; // px per second walking
export const PLAYER_SPRINT = 265; // px per second sprinting
export const PLAYER_RADIUS = 14;

export const MAX_HEALTH = 100;
export const MAX_HUNGER = 100;
export const MAX_STAMINA = 100;
export const HUNGER_DRAIN = 0.55; // hunger lost per second
export const STARVE_DAMAGE = 2; // health lost per second while hunger is 0
export const COLD_DAMAGE = 1.5; // health lost per second in the cold at night
export const COLD_GRACE = 10; // seconds of night before the cold bites
export const REGEN_NEAR_FIRE = 2; // health gained per second near fire/shelter
export const SPRINT_DRAIN = 20; // stamina per second sprinting
export const STAMINA_REGEN = 12; // stamina per second at rest
export const CHOP_STAMINA = 6; // stamina per chop/swing

export const GATHER_RANGE = 52; // px: how close you must stand to gather
export const CHOP_TIME = 0.45; // seconds per chop or swing
export const ATTACK_RANGE = 56; // px: axe reach against wolves
export const ATTACK_ARC = 1.9; // radians of the swing arc

// What a node gives when it breaks, and how many hits it takes.
export const NODE_YIELD = { tree: { wood: 2 }, rock: { stone: 2 }, bush: { berry: 3 }, mushroom: { mushroom: 1 } };
export const NODE_HITS = { tree: 3, rock: 4, bush: 1, mushroom: 1 };
export const AXE_CHOP_BONUS = 1; // the axe removes one extra hit

// Food values (hunger restored).
export const FOOD = { berry: 15, mushroom: 12, cooked: 40, meat: 50, rawMeat: 8 };

// Crafting recipes: id, name, cost, what it needs, one-line help.
export const RECIPES = [
  { id: 'campfire', name: 'Campfire', cost: { wood: 5, stone: 3 }, needs: 'open ground', help: 'Light and warmth. Cook food here. Wolves fear it.' },
  { id: 'shelter', name: 'Shelter', cost: { wood: 8, stone: 2 }, needs: 'open ground', help: 'A safe roof. Rest here to heal. Wolves will not enter.' },
  { id: 'axe', name: 'Woodsman Axe', cost: { wood: 3, stone: 2 }, needs: 'hands', help: 'Chop twice as fast, hit twice as hard.' },
  { id: 'torch', name: 'Torch', cost: { wood: 2 }, needs: 'hands', help: 'Carry light into the dark for 90 seconds.' },
  { id: 'meal', name: 'Cooked Meal', cost: { berry: 2 }, needs: 'campfire', help: 'Roast berries at a fire. Restores 40 hunger.' },
  { id: 'roast', name: 'Roast Meat', cost: { meat: 1 }, needs: 'campfire', help: 'Roast wolf meat at a fire. Restores 50 hunger.' },
  { id: 'pyre', name: 'Signal Pyre', cost: { wood: 12, stone: 6 }, needs: 'open ground', help: 'Light it and survive to dawn: rescue comes.' },
];

export const FIRE_FUEL_MAX = 120; // seconds a campfire burns
export const FIRE_REFUEL = 60; // seconds one wood adds
export const FIRE_LIGHT_RADIUS = 230;
export const TORCH_TIME = 90; // seconds a torch burns
export const TORCH_LIGHT_RADIUS = 155;
export const SHELTER_RADIUS = 130; // wolves will not enter this circle

// Wolves: shy by day, hunters by night.
export const WOLF_HP = 4;
export const WOLF_SPEED_DAY = 145;
export const WOLF_SPEED_NIGHT = 188;
export const WOLF_BITE = 10; // health per bite
export const WOLF_BITE_COOLDOWN = 1.2; // seconds between bites
export const WOLF_FEAR_RADIUS = 150; // keeps this far from firelight (nights 1-2)
export const WOLF_SPAWN_NIGHT = 2; // wolves per night, +1 each later night (cap 5)

// World counts (seeded, so every world has the same shape of plenty).
export const COUNT_TREES = 90;
export const COUNT_ROCKS = 46;
export const COUNT_BUSHES = 36;
export const COUNT_MUSHROOMS = 22;
export const BUSH_REGROW = 60; // seconds before a picked bush bears again

export const BEST_KEY = 'cinderwood-best-day';
export const STEP = 1 / 60; // fixed simulation step

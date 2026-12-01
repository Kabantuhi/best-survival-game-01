// The forest itself: seeded terrain, resource nodes and the pond. The world
// knows where things stand and what blocks a step; it holds no drawing and
// no clock, so a screenshot can stage it exactly.

import {
  BUSH_REGROW, COUNT_BUSHES, COUNT_MUSHROOMS, COUNT_ROCKS, COUNT_TREES,
  NODE_HITS, TILE, WORLD_H, WORLD_PX_H, WORLD_PX_W, WORLD_W,
} from './config.js';
import { randomInt } from './random.js';

const MARGIN = 3 * TILE; // nothing spawns within this of the world's edge

function scatter(random, count, minGap, placed) {
  const spots = [];
  let guard = 0;
  while (spots.length < count && guard < count * 40) {
    guard += 1;
    const x = MARGIN + random() * (WORLD_PX_W - MARGIN * 2);
    const y = MARGIN + random() * (WORLD_PX_H - MARGIN * 2);
    let clear = true;
    for (const other of placed) {
      const dx = other.x - x;
      const dy = other.y - y;
      if (dx * dx + dy * dy < minGap * minGap) { clear = false; break; }
    }
    if (clear) {
      spots.push({ x, y });
      placed.push({ x, y });
    }
  }
  return spots;
}

export function createWorld(random) {
  const placed = [];
  const trees = scatter(random, COUNT_TREES, 46, placed).map((spot) => ({
    kind: 'tree', x: spot.x, y: spot.y, hits: NODE_HITS.tree, maxHits: NODE_HITS.tree,
    alive: true, sway: random() * Math.PI * 2, shade: 0.85 + random() * 0.3,
  }));
  const rocks = scatter(random, COUNT_ROCKS, 52, placed).map((spot) => ({
    kind: 'rock', x: spot.x, y: spot.y, hits: NODE_HITS.rock, maxHits: NODE_HITS.rock,
    alive: true, size: 0.8 + random() * 0.5, shade: 0.85 + random() * 0.3,
  }));
  const bushes = scatter(random, COUNT_BUSHES, 48, placed).map((spot) => ({
    kind: 'bush', x: spot.x, y: spot.y, hits: NODE_HITS.bush, maxHits: NODE_HITS.bush,
    alive: true, berries: 3, regrow: 0, shade: 0.85 + random() * 0.3,
  }));
  const mushrooms = scatter(random, COUNT_MUSHROOMS, 44, placed).map((spot) => ({
    kind: 'mushroom', x: spot.x, y: spot.y, hits: NODE_HITS.mushroom, maxHits: NODE_HITS.mushroom,
    alive: true, regrow: 0, shade: 0.9 + random() * 0.2,
  }));
  // One still pond, clear of nodes, for the world to gather around.
  const pond = {
    x: WORLD_PX_W * (0.3 + random() * 0.4),
    y: WORLD_PX_H * (0.3 + random() * 0.4),
    radius: 90 + random() * 50,
  };
  // A clearing at the pond's shore where the player wakes up.
  const spawn = { x: pond.x + pond.radius + 70, y: pond.y };
  const grassSeeds = [];
  for (let i = 0; i < 260; i += 1) {
    grassSeeds.push({
      x: random() * WORLD_PX_W, y: random() * WORLD_PX_H,
      shade: 0.9 + random() * 0.25, phase: random() * Math.PI * 2,
    });
  }

  const state = {
    trees, rocks, bushes, mushrooms, pond, spawn, grassSeeds,
    fires: [], shelters: [], pyre: null,
  };

  function nodes() {
    return [...state.trees, ...state.rocks, ...state.bushes, ...state.mushrooms];
  }

  /** The nearest living node within range of a point, or null. */
  function nearestNode(x, y, range) {
    let best = null;
    let bestD = range * range;
    for (const node of nodes()) {
      if (!node.alive) continue;
      const dx = node.x - x;
      const dy = node.y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = node; }
    }
    return best;
  }

  /** A node a point overlaps (used to keep the player out of trunks). */
  function solidAt(x, y, radius) {
    for (const node of [...state.trees, ...state.rocks]) {
      if (!node.alive) continue;
      const dx = node.x - x;
      const dy = node.y - y;
      const r = (node.kind === 'tree' ? 13 : 16 * node.size) + radius;
      if (dx * dx + dy * dy < r * r) return node;
    }
    return null;
  }

  /** Regrow picked bushes and mushrooms as the seconds pass. */
  function regrow(dt) {
    for (const bush of state.bushes) {
      if (bush.alive || bush.regrow <= 0) continue;
      bush.regrow -= dt;
      if (bush.regrow <= 0) {
        bush.alive = true;
        bush.hits = NODE_HITS.bush;
        bush.berries = 3;
      }
    }
    for (const cap of state.mushrooms) {
      if (cap.alive || cap.regrow <= 0) continue;
      cap.regrow -= dt;
      if (cap.regrow <= 0) {
        cap.alive = true;
        cap.hits = NODE_HITS.mushroom;
      }
    }
  }

  /** A picked bush or mushroom comes back after its regrow time. */
  function scheduleRegrow(node) {
    node.alive = false;
    node.regrow = BUSH_REGROW;
  }

  return {
    state, nodes, nearestNode, solidAt, regrow, scheduleRegrow,
    width: WORLD_PX_W, height: WORLD_PX_H, tile: TILE, cols: WORLD_W, rows: WORLD_H,
  };
}

/** A stable per-tile shade so the grass reads as meadow, not flat paint. */
export function tileShade(col, row) {
  const hash = (col * 374761393 + row * 668265263) ^ 0x5bf03635;
  const value = ((hash ^ (hash >> 13)) >>> 0) % 100;
  return value < 12 ? 0.92 : value < 30 ? 0.97 : 1.0;
}

export function randomSpawn(random) {
  return { x: randomInt(random, 200, 400), y: randomInt(random, 200, 400) };
}

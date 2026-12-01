// A small seeded random generator (mulberry32) so a world, a night and a
// screenshot are the same every time a seed is given, and different otherwise.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Alias: the seeded generator above is the mulberry32 algorithm. */
export const mulberry32 = createRandom;

/** An integer in [min, max] from a random function. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** Pick one item from an array with a random function. */
export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}

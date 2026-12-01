// Starlight Salvage — small seeded random generator (mulberry32) so the
// screenshot poses are deterministic: the same seed always deals the
// same sky, which is what makes a posed shot a real render of the game.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an item from a weighted table: [[weight, value], ...].
export function weightedPick(rng, table) {
  let total = 0;
  for (const [weight] of table) total += weight;
  let roll = rng() * total;
  for (const [weight, value] of table) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return table[table.length - 1][1];
}

// A random number in [min, max).
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

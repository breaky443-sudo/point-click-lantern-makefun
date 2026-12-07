// A tiny seeded random generator (mulberry32), so the painted scene — stars, fireflies, the
// sway of the lantern strings — is identical on every load with the same seed. The game never
// asks Math.random for anything the player can see.

/** Return a function that yields the next number in [0, 1) for this seed, deterministically. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

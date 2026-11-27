// A small seeded random generator (mulberry32), so a screenshot seed always
// replays the same farmyard, the same barn and the same kitchen.

export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    /** A float in [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    /** An integer in [min, max]. */
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    /** A float in [min, max). */
    range(min, max) {
      return min + this.next() * (max - min);
    },
    /** One element of `items`, picked uniformly. */
    pick(items) {
      return items[Math.floor(this.next() * items.length)];
    },
    /** A fresh generator continuing this one's sequence, for a sub-stream. */
    fork() {
      return createRandom(Math.floor(this.next() * 4294967296));
    },
    /** True with probability `p` (0 to 1). */
    chance(p) {
      return this.next() < p;
    },
  };
}

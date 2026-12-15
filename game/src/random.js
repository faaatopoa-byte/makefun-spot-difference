// Deterministic seeded randomness: the same seed always picks the same
// differences, so screenshots and playtests are reproducible.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffledCopy(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Stable 0..1 hash for decorative scatter (stars, speckles, leaves).
// Identical in both panels because it depends only on the index.
export function scatter01(index, salt = 0) {
  const v = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

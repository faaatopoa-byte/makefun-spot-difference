// Scene registry: maps each level to its painter and difference pool,
// and picks the seeded subset of differences for one playthrough.
import { LEVELS, PANEL_W, PANEL_H } from './config.js';
import { makeRng, shuffledCopy } from './random.js';
import { drawHarborScene, HARBOR_DIFFERENCES } from './scenes-harbor.js';
import { drawBakeryScene, BAKERY_DIFFERENCES } from './scenes-indoor.js';
import { drawParkScene, PARK_DIFFERENCES, drawCabinScene, CABIN_DIFFERENCES } from './scenes-outdoor.js';
import { drawMarketScene, MARKET_DIFFERENCES, drawReefScene, REEF_DIFFERENCES } from './scenes-night.js';

export const SCENES = {
  harbor: { draw: drawHarborScene, differences: HARBOR_DIFFERENCES },
  bakery: { draw: drawBakeryScene, differences: BAKERY_DIFFERENCES },
  park: { draw: drawParkScene, differences: PARK_DIFFERENCES },
  market: { draw: drawMarketScene, differences: MARKET_DIFFERENCES },
  cabin: { draw: drawCabinScene, differences: CABIN_DIFFERENCES },
  reef: { draw: drawReefScene, differences: REEF_DIFFERENCES },
};

export function levelById(levelId) {
  return LEVELS.find((level) => level.id === levelId) || LEVELS[0];
}

export function differencePoolForLevel(levelId) {
  return SCENES[levelById(levelId).scene].differences;
}

// Pick `diffCount` differences for this level+seed. Picks are spread out:
// candidates too close to an already-picked difference are skipped first,
// so markers never crowd each other.
export function pickDifferences(levelId, seed) {
  const level = levelById(levelId);
  const pool = differencePoolForLevel(levelId);
  const rng = makeRng(seed * 7919 + levelId * 104729);
  const shuffled = shuffledCopy(pool, rng);
  const picked = [];
  for (const candidate of shuffled) {
    if (picked.length >= level.diffCount) break;
    const crowded = picked.some((other) => Math.hypot(other.x - candidate.x, other.y - candidate.y) < 104);
    if (!crowded) picked.push(candidate);
  }
  for (const candidate of shuffled) {
    if (picked.length >= level.diffCount) break;
    if (!picked.includes(candidate)) picked.push(candidate);
  }
  return picked;
}

export function differenceInsidePanel(difference) {
  return difference.x >= 24 && difference.x <= PANEL_W - 24
    && difference.y >= 24 && difference.y <= PANEL_H - 24;
}

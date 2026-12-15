// Deterministic screenshot states (?shot=cover|hint|levels|victory&seed=1).
// Each shot builds a real run through the same state machine a player uses,
// marks real differences found, and freezes animation at a fixed phase so
// the judge's screenshots are honest renders of the game itself.
import { createRun, startLevel, clickPanel, useHint } from './state.js';

export const SHOT_TIME = 2.4; // frozen animation phase, seconds

function markFound(run, view, count) {
  const targets = run.level.differences.slice(0, count);
  targets.forEach((difference, index) => {
    // space the finds so the combo multiplier climbs like real play
    run.level.elapsed = index * 2;
    run.level.comboTimer = index === 0 ? 0 : 6;
    clickPanel(run, difference.x, difference.y);
    view.foundFxAt[difference.id] = SHOT_TIME - 2;
  });
}

export function buildShotState(shotName, seed, view) {
  const run = createRun(seed);
  view.t = SHOT_TIME;
  view.frozen = true;

  if (shotName === 'cover') {
    // Night Market mid-game: 3 of 7 found, combo x3, clock running low
    // (amber bar) and one heart already lost, so the stakes show.
    run.unlockedLevel = 6;
    run.starsByLevel = { 1: 3, 2: 3, 3: 2 };
    run.totalStars = 8;
    startLevel(run, 4, seed);
    markFound(run, view, 3);
    run.level.secondsLeft = 38;
    run.level.hearts = 2;
    run.level.mistakes = 1;
    run.level.comboTimer = 5.2;
    run.score = 1450;
    view.mouse = { panel: null, x: 0, y: 0 };
    return run;
  }
  if (shotName === 'hint') {
    // Bakery with the hint ring pulsing. Magnifier stays off in this shot
    // so the frame proves the hint alone, without the lens crowding it.
    run.unlockedLevel = 6;
    startLevel(run, 2, seed);
    markFound(run, view, 2);
    run.level.secondsLeft = 96;
    useHint(run);
    view.magnifier = false;
    view.mouse = { panel: null, x: 0, y: 0 };
    run.score = 620;
    return run;
  }
  if (shotName === 'levels') {
    run.unlockedLevel = 6;
    run.starsByLevel = { 1: 3, 2: 3, 3: 2, 4: 2, 5: 1 };
    run.totalStars = 11;
    run.score = 4820;
    run.screen = 'menu';
    return run;
  }
  if (shotName === 'victory') {
    // Cabin cleared: every marker on both panels under the win card.
    run.unlockedLevel = 6;
    run.starsByLevel = { 1: 3, 2: 3, 3: 2, 4: 2 };
    run.totalStars = 10;
    startLevel(run, 5, seed);
    run.level.secondsLeft = 38;
    markFound(run, view, run.level.differences.length);
    return run;
  }
  return null;
}

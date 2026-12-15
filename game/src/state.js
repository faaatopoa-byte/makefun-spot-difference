// Pure game state machine — no DOM, no canvas. The browser shell and the
// Node playtest both drive this same logic: start a level, click a panel,
// use a hint, tick the timer, win or lose.
import {
  LEVELS, CLICK_RADIUS, HINTS_PER_RUN, HEARTS_PER_LEVEL,
  COMBO_WINDOW_SECONDS, WRONG_TIME_PENALTY,
} from './config.js';
import { levelById, pickDifferences } from './scenes.js';

export function createRun(seed = 1) {
  return {
    seed,
    screen: 'menu', // menu | playing | paused | level-won | level-lost | run-won
    levelId: 1,
    score: 0,
    hintsLeft: HINTS_PER_RUN,
    unlockedLevel: 1,
    starsByLevel: {},
    totalStars: 0,
    level: null,
    lastResult: null,
  };
}

export function startLevel(run, levelId, seed = run.seed) {
  const definition = levelById(levelId);
  const differences = pickDifferences(levelId, seed).map((difference) => ({
    ...difference,
    found: false,
    foundAt: null,
  }));
  run.levelId = levelId;
  run.screen = 'playing';
  run.level = {
    definition,
    differences,
    foundCount: 0,
    secondsLeft: definition.seconds,
    secondsTotal: definition.seconds,
    hearts: HEARTS_PER_LEVEL,
    mistakes: 0,
    combo: 0,
    comboTimer: 0,
    multiplier: 1,
    hintDifferenceId: null,
    hintSecondsLeft: 0,
    elapsed: 0,
    loseReason: null,
    stars: 0,
    timeBonus: 0,
  };
  return run.level;
}

export function differencesLeft(level) {
  return level.differences.length - level.foundCount;
}

export function findDifferenceAt(level, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const difference of level.differences) {
    const distance = Math.hypot(difference.x - x, difference.y - y);
    if (distance <= CLICK_RADIUS && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  return best;
}

// One panel click in scene coordinates. Returns an event describing what
// happened so the shell can play sounds and spawn particles.
export function clickPanel(run, x, y) {
  const level = run.level;
  if (!level || run.screen !== 'playing') return { type: 'ignored' };
  const hit = findDifferenceAt(level, x, y);
  if (hit && hit.found) return { type: 'already-found', difference: hit };
  if (hit) {
    hit.found = true;
    hit.foundAt = level.elapsed;
    level.foundCount += 1;
    level.combo = level.comboTimer > 0 ? level.combo + 1 : 1;
    level.comboTimer = COMBO_WINDOW_SECONDS;
    level.multiplier = Math.min(5, level.combo);
    const points = 100 * level.multiplier;
    run.score += points;
    if (level.hintDifferenceId === hit.id) {
      level.hintDifferenceId = null;
      level.hintSecondsLeft = 0;
    }
    const event = { type: 'found', difference: hit, points, multiplier: level.multiplier };
    if (differencesLeft(level) === 0) finishLevelWon(run);
    return event;
  }
  level.mistakes += 1;
  level.hearts -= 1;
  level.combo = 0;
  level.comboTimer = 0;
  level.multiplier = 1;
  level.secondsLeft = Math.max(0, level.secondsLeft - WRONG_TIME_PENALTY);
  run.score = Math.max(0, run.score - 25);
  const event = { type: 'wrong', x, y, heartsLeft: level.hearts };
  if (level.hearts <= 0) finishLevelLost(run, 'hearts');
  else if (level.secondsLeft <= 0) finishLevelLost(run, 'time');
  return event;
}

export function useHint(run) {
  const level = run.level;
  if (!level || run.screen !== 'playing') return { type: 'ignored' };
  if (run.hintsLeft <= 0) return { type: 'no-hints' };
  const remaining = level.differences.filter((difference) => !difference.found);
  if (remaining.length === 0) return { type: 'ignored' };
  run.hintsLeft -= 1;
  run.score = Math.max(0, run.score - 50);
  // Hint the remaining difference nearest the panel centre-last-found area:
  // simply the first unfound in authored order, ringed for 2.5 seconds.
  const target = remaining[0];
  level.hintDifferenceId = target.id;
  level.hintSecondsLeft = 2.5;
  level.combo = 0;
  level.comboTimer = 0;
  level.multiplier = 1;
  return { type: 'hint', difference: target, hintsLeft: run.hintsLeft };
}

export function tickLevel(run, dtSeconds) {
  const level = run.level;
  if (!level || run.screen !== 'playing') return { type: 'ignored' };
  level.elapsed += dtSeconds;
  level.secondsLeft -= dtSeconds;
  if (level.comboTimer > 0) {
    level.comboTimer -= dtSeconds;
    if (level.comboTimer <= 0) {
      level.combo = 0;
      level.multiplier = 1;
    }
  }
  if (level.hintSecondsLeft > 0) {
    level.hintSecondsLeft -= dtSeconds;
    if (level.hintSecondsLeft <= 0) level.hintDifferenceId = null;
  }
  if (level.secondsLeft <= 0) {
    level.secondsLeft = 0;
    finishLevelLost(run, 'time');
    return { type: 'lost', reason: 'time' };
  }
  return { type: 'ticking', secondsLeft: level.secondsLeft };
}

export function starsForResult(secondsLeft, secondsTotal, mistakes) {
  const fraction = secondsTotal > 0 ? secondsLeft / secondsTotal : 0;
  if (fraction >= 0.38 && mistakes === 0) return 3;
  if (fraction >= 0.18 && mistakes <= 1) return 3;
  if (fraction >= 0.08 || mistakes <= 1) return 2;
  return 1;
}

function finishLevelWon(run) {
  const level = run.level;
  level.timeBonus = Math.round(level.secondsLeft) * 5;
  run.score += level.timeBonus;
  level.stars = starsForResult(level.secondsLeft, level.secondsTotal, level.mistakes);
  const previous = run.starsByLevel[run.levelId] || 0;
  run.starsByLevel[run.levelId] = Math.max(previous, level.stars);
  run.totalStars = Object.values(run.starsByLevel).reduce((sum, stars) => sum + stars, 0);
  run.unlockedLevel = Math.max(run.unlockedLevel, Math.min(LEVELS.length, run.levelId + 1));
  run.lastResult = {
    levelId: run.levelId,
    stars: level.stars,
    timeBonus: level.timeBonus,
    secondsLeft: Math.round(level.secondsLeft),
    mistakes: level.mistakes,
    score: run.score,
  };
  run.screen = run.levelId >= LEVELS.length && Object.keys(run.starsByLevel).length >= LEVELS.length
    ? 'run-won'
    : 'level-won';
}

function finishLevelLost(run, reason) {
  run.level.loseReason = reason;
  run.lastResult = {
    levelId: run.levelId,
    stars: 0,
    timeBonus: 0,
    secondsLeft: Math.round(run.level.secondsLeft),
    mistakes: run.level.mistakes,
    score: run.score,
    reason,
  };
  run.screen = 'level-lost';
}

export function nextLevelId(run) {
  return run.levelId < LEVELS.length ? run.levelId + 1 : null;
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

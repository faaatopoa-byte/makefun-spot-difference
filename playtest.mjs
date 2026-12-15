// Automated playtest: drives the pure state machine and scene registry
// in Node. Every check prints PASS/FAIL; exit code 1 on any failure.
import { LEVELS, PANEL_W, PANEL_H } from './game/src/config.js';
import { SCENES, pickDifferences, differenceInsidePanel } from './game/src/scenes.js';
import {
  createRun, startLevel, clickPanel, useHint, tickLevel, differencesLeft,
} from './game/src/state.js';

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
}

// Registry shape
check('six levels registered', LEVELS.length === 6);
check('every level has a scene painter', LEVELS.every((level) => typeof SCENES[level.scene].draw === 'function'));
for (const level of LEVELS) {
  const pool = SCENES[level.scene].differences;
  check(`level ${level.id} pool has at least 10 differences`, pool.length >= 10);
  check(`level ${level.id} pool ids unique`, new Set(pool.map((d) => d.id)).size === pool.length);
  check(`level ${level.id} differences inside panel`, pool.every(differenceInsidePanel));
  check(`level ${level.id} differences have labels`, pool.every((d) => typeof d.label === 'string' && d.label.length > 4));
}

// Seeded subset selection across many seeds
let subsetsOk = true;
for (const level of LEVELS) {
  for (let seed = 1; seed <= 60; seed++) {
    const picked = pickDifferences(level.id, seed);
    if (picked.length !== level.diffCount) subsetsOk = false;
    if (new Set(picked.map((d) => d.id)).size !== picked.length) subsetsOk = false;
  }
}
check('seeded subsets match level counts without duplicates (360 picks)', subsetsOk);
check('same seed picks same differences',
  JSON.stringify(pickDifferences(4, 7).map((d) => d.id)) === JSON.stringify(pickDifferences(4, 7).map((d) => d.id)));
check('different seeds vary the picks',
  new Set([1, 2, 3, 4, 5, 6].map((s) => pickDifferences(4, s).map((d) => d.id).join(','))).size > 3);

// Difficulty ramp
check('difference counts rise across levels',
  LEVELS.every((level, i) => i === 0 || level.diffCount >= LEVELS[i - 1].diffCount)
  && LEVELS[5].diffCount > LEVELS[0].diffCount);
check('seconds per difference fall across levels',
  LEVELS.every((level, i) => i === 0
    || level.seconds / level.diffCount < LEVELS[i - 1].seconds / LEVELS[i - 1].diffCount));

// Finding, scoring, combo
{
  const run = createRun(11);
  startLevel(run, 1, 11);
  const [first, second] = run.level.differences;
  const event1 = clickPanel(run, first.x, first.y);
  check('click on a difference finds it', event1.type === 'found' && first.found);
  check('first find scores 100', event1.points === 100 && run.score === 100);
  const event2 = clickPanel(run, second.x, second.y);
  check('fast second find raises combo multiplier', event2.multiplier === 2 && event2.points === 200);
  check('counter tracks remaining', differencesLeft(run.level) === run.level.differences.length - 2);
  const repeat = clickPanel(run, first.x, first.y);
  check('re-clicking a found difference does not double count',
    repeat.type === 'already-found' && run.level.foundCount === 2);
  const nearMiss = run.level.differences.find((d) => !d.found);
  const edge = clickPanel(run, nearMiss.x + 30, nearMiss.y);
  check('click within accept radius still finds', edge.type === 'found');
}

// Wrong clicks, hearts, time penalty
{
  const run = createRun(3);
  startLevel(run, 2, 3);
  const before = run.level.secondsLeft;
  // find a point far from every difference
  let wrongPoint = null;
  outer: for (let x = 30; x < PANEL_W; x += 24) {
    for (let y = 30; y < PANEL_H; y += 24) {
      if (run.level.differences.every((d) => Math.hypot(d.x - x, d.y - y) > 70)) {
        wrongPoint = { x, y };
        break outer;
      }
    }
  }
  const event = clickPanel(run, wrongPoint.x, wrongPoint.y);
  check('wrong click reported', event.type === 'wrong');
  check('wrong click costs a heart', run.level.hearts === 2);
  check('wrong click costs 5 seconds', Math.abs((before - run.level.secondsLeft) - 5) < 0.001);
  check('wrong click resets combo', run.level.multiplier === 1);
  clickPanel(run, wrongPoint.x, wrongPoint.y);
  const third = clickPanel(run, wrongPoint.x, wrongPoint.y);
  check('third wrong click loses by hearts', third.type === 'wrong' && run.screen === 'level-lost'
    && run.lastResult.reason === 'hearts');
}

// Hints
{
  const run = createRun(5);
  startLevel(run, 3, 5);
  run.score = 500;
  const event = useHint(run);
  check('hint targets an unfound difference', event.type === 'hint' && !event.difference.found);
  check('hint consumes one hint and 50 points', run.hintsLeft === 2 && run.score === 450);
  check('hint ring is active', run.level.hintDifferenceId === event.difference.id);
  tickLevel(run, 3);
  check('hint ring expires', run.level.hintDifferenceId === null);
  useHint(run); useHint(run);
  check('hints run out', useHint(run).type === 'no-hints' && run.hintsLeft === 0);
}

// Timer loss
{
  const run = createRun(9);
  startLevel(run, 1, 9);
  const event = tickLevel(run, LEVELS[0].seconds + 1);
  check('timer expiry loses the level', event.type === 'lost' && run.screen === 'level-lost'
    && run.lastResult.reason === 'time');
}

// Full clear: win, stars, bonus, unlock
{
  const run = createRun(21);
  startLevel(run, 1, 21);
  run.level.secondsLeft = 70;
  for (const difference of [...run.level.differences]) {
    run.level.comboTimer = 6;
    clickPanel(run, difference.x, difference.y);
  }
  check('finding all differences wins the level', run.screen === 'level-won');
  check('win awards 1-3 stars', run.lastResult.stars >= 1 && run.lastResult.stars <= 3);
  check('win pays a time bonus', run.lastResult.timeBonus === 350);
  check('win unlocks the next level', run.unlockedLevel === 2);
  check('stars recorded for the level', run.starsByLevel[1] === run.lastResult.stars);
}

// Clearing the final level after the rest wins the run
{
  const run = createRun(31);
  for (const level of LEVELS) {
    startLevel(run, level.id, 31 + level.id);
    for (const difference of [...run.level.differences]) clickPanel(run, difference.x, difference.y);
  }
  check('clearing all six levels wins the run', run.screen === 'run-won');
  check('total stars accumulate', run.totalStars >= 6 && run.totalStars <= 18);
}

// Combo expiry
{
  const run = createRun(41);
  startLevel(run, 4, 41);
  const [first] = run.level.differences;
  clickPanel(run, first.x, first.y);
  tickLevel(run, 9);
  check('combo expires after its window', run.level.combo === 0 && run.level.multiplier === 1);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);

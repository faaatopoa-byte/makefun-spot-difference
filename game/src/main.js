// Boot + game loop: wires state, renderer, input and sound together,
// spawns celebration particles/floaters, and handles screenshot mode.
import { PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y, LEVELS } from './config.js';
import { createRun, startLevel, clickPanel, useHint, tickLevel, nextLevelId } from './state.js';
import { drawFrame } from './render.js';
import { attachInput, moveCrosshair } from './input.js';
import { buildShotState } from './shots.js';
import {
  ensureAudio, toggleMute, playFoundChime, playWrongBuzz, playHintSparkle,
  playTick, playUiClick, playWinFanfare, playLoseTone,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const view = {
  t: 0,
  frozen: false,
  particles: [],
  floaters: [],
  wrongMarks: [],
  foundFxAt: {},
  shakeSeconds: 0,
  mouse: { panel: null, x: 0, y: 0 },
  crosshair: { visible: false, panel: 'right', x: 304, y: 270 },
  magnifier: false,
  magnifierHeld: false,
  magnifierToggled: false,
};

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shotName = params.get('shot');
let run = createRun(seed);
if (shotName) {
  const shotRun = buildShotState(shotName, seed, view);
  if (shotRun) run = shotRun;
}

let lastTickSecond = null;

function panelOriginX(panel) {
  return panel === 'left' ? PANEL_LEFT_X : PANEL_RIGHT_X;
}

function burstParticles(panel, x, y) {
  const colors = ['rgba(46,230,107,A)', 'rgba(255,201,77,A)', 'rgba(255,143,163,A)', 'rgba(127,212,255,A)'];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 70 + Math.random() * 150;
    view.particles.push({
      x: panelOriginX(panel) + x,
      y: PANEL_Y + y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      r: 3 + Math.random() * 4.5,
      color: colors[i % colors.length],
      at: view.t,
      life: 0.75,
    });
  }
}

function handlePanelClick(panel, x, y) {
  if (run.screen !== 'playing') return;
  view.crosshair = { visible: false, panel, x, y };
  const event = clickPanel(run, x, y);
  if (event.type === 'found') {
    view.foundFxAt[event.difference.id] = view.t;
    burstParticles(panel, event.difference.x, event.difference.y);
    burstParticles(panel === 'left' ? 'right' : 'left', event.difference.x, event.difference.y);
    view.floaters.push({
      text: `+${event.points}${event.multiplier > 1 ? `  ×${event.multiplier}` : ''}`,
      x: panelOriginX(panel) + event.difference.x,
      y: PANEL_Y + event.difference.y - 52,
      color: '#2ee66b',
      px: 32,
      at: view.t,
    });
    playFoundChime(event.multiplier);
    if (run.screen === 'level-won' || run.screen === 'run-won') playWinFanfare();
  } else if (event.type === 'wrong') {
    view.wrongMarks.push({ panel, x, y, at: view.t });
    view.shakeSeconds = 0.35;
    view.floaters.push({
      text: '−1 ♥  −5s', x: panelOriginX(panel) + x, y: PANEL_Y + y - 44,
      color: '#ff8a7a', px: 27, at: view.t,
    });
    playWrongBuzz();
    if (run.screen === 'level-lost') playLoseTone();
  }
}

function handleHint() {
  const event = useHint(run);
  if (event.type === 'hint') {
    playHintSparkle();
    view.floaters.push({
      text: 'hint −50', x: 640, y: 120, color: '#ffc94d', px: 26, at: view.t,
    });
  } else if (event.type === 'no-hints') {
    playWrongBuzz();
  }
}

function goToMenu() {
  run.screen = 'menu';
  view.magnifierToggled = false;
}

function beginLevel(levelId) {
  startLevel(run, levelId, run.seed + Math.floor(Math.random() * 100000));
  view.foundFxAt = {};
  view.wrongMarks = [];
  view.particles = [];
  view.floaters = [];
  view.crosshair.visible = false;
  lastTickSecond = null;
}

function handleButton(id) {
  playUiClick();
  if (id.startsWith('level-')) {
    const levelId = Number(id.slice('level-'.length));
    if (levelId <= run.unlockedLevel) beginLevel(levelId);
    return;
  }
  switch (id) {
    case 'hint': handleHint(); break;
    case 'zoom': view.magnifierToggled = !view.magnifierToggled; break;
    case 'pause': if (run.screen === 'playing') run.screen = 'paused'; break;
    case 'resume': if (run.screen === 'paused') run.screen = 'playing'; break;
    case 'menu': goToMenu(); break;
    case 'next': {
      const next = nextLevelId(run);
      if (next) beginLevel(next);
      break;
    }
    case 'replay': beginLevel(run.levelId); break;
    default: break;
  }
}

function handleKey(key) {
  const step = 26;
  if (key === 'm') { toggleMute(); return; }
  if (run.screen === 'menu') {
    const levelId = Number(key);
    if (levelId >= 1 && levelId <= LEVELS.length && levelId <= run.unlockedLevel) {
      playUiClick();
      beginLevel(levelId);
    }
    return;
  }
  if (key === 'escape') { goToMenu(); return; }
  if (key === 'p') {
    if (run.screen === 'playing') run.screen = 'paused';
    else if (run.screen === 'paused') run.screen = 'playing';
    return;
  }
  if (key === 'r' && run.level) { beginLevel(run.levelId); return; }
  if ((run.screen === 'level-won' || run.screen === 'run-won') && (key === 'enter' || key === ' ')) {
    const next = nextLevelId(run);
    if (next && run.screen === 'level-won') beginLevel(next);
    else goToMenu();
    return;
  }
  if (run.screen !== 'playing') return;
  switch (key) {
    case 'arrowleft': case 'a': moveCrosshair(view, -step, 0); break;
    case 'arrowright': case 'd': moveCrosshair(view, step, 0); break;
    case 'arrowup': case 'w': moveCrosshair(view, 0, -step); break;
    case 'arrowdown': case 's': moveCrosshair(view, 0, step); break;
    case 'tab':
      view.crosshair.visible = true;
      view.crosshair.panel = view.crosshair.panel === 'left' ? 'right' : 'left';
      view.mouse = { panel: view.crosshair.panel, x: view.crosshair.x, y: view.crosshair.y };
      break;
    case ' ': case 'enter':
      handlePanelClick(view.crosshair.panel, view.crosshair.x, view.crosshair.y);
      view.crosshair.visible = true;
      break;
    case 'h': handleHint(); break;
    default: break;
  }
}

attachInput(canvas, view, {
  onFirstInteraction: () => ensureAudio(),
  onButton: handleButton,
  onPanelClick: handlePanelClick,
  onKey: handleKey,
});

let previousTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - previousTimestamp) / 1000);
  previousTimestamp = timestamp;
  if (!view.frozen) {
    view.t += dt;
    if (view.shakeSeconds > 0) view.shakeSeconds = Math.max(0, view.shakeSeconds - dt);
    view.magnifier = view.magnifierHeld || view.magnifierToggled;
    if (run.screen === 'playing') {
      const event = tickLevel(run, dt);
      const wholeSecond = Math.ceil(run.level.secondsLeft);
      if (run.level.secondsLeft < 20 && wholeSecond !== lastTickSecond && wholeSecond > 0) {
        lastTickSecond = wholeSecond;
        playTick();
      }
      if (event.type === 'lost') playLoseTone();
    }
    view.particles = view.particles.filter((particle) => view.t - particle.at < particle.life + 0.1);
    view.floaters = view.floaters.filter((floater) => view.t - floater.at < 1.3);
    view.wrongMarks = view.wrongMarks.filter((mark) => view.t - mark.at < 1);
  }
  drawFrame(ctx, run, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

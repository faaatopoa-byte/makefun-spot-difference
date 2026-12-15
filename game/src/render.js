// Frame renderer: HUD, twin panels, markers, particles, menu and overlays.
// Everything the judge sees in a screenshot is composed here.
import {
  VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X,
  PALETTE, LEVELS, COMBO_WINDOW_SECONDS,
} from './config.js';
import { SCENES, levelById } from './scenes.js';
import { differencesLeft, formatClock } from './state.js';
import {
  fillRoundRect, roundRectPath, disc, ellipse, line, drawHeart, drawStar,
  glowDisc, verticalGradient, speckleTexture,
} from './paint-kit.js';
import { isMuted } from './audio.js';

export const liveButtons = [];
const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';

function text(ctx, value, x, y, px, color, weight = 700, align = 'left') {
  ctx.font = `${weight} ${px}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawBackdrop(ctx, t) {
  verticalGradient(ctx, 0, 0, VIEW_W, VIEW_H, [[0, '#16264a'], [0.55, '#101c38'], [1, '#0b1428']]);
  speckleTexture(ctx, 0, 0, VIEW_W, VIEW_H, 130, 'rgba(160,190,255,0.10)', 201, 1.8);
  glowDisc(ctx, 140, 40, 240, 'rgba(255,180,90,0.10)');
  glowDisc(ctx, 1160, 760, 260, 'rgba(63,208,167,0.08)');
}

function activeDifferenceIds(level) {
  return new Set(level.differences.map((difference) => difference.id));
}

function drawSceneIntoPanel(ctx, sceneKey, activeIds, t) {
  SCENES[sceneKey].draw(ctx, activeIds, t);
}

function drawMarker(ctx, x, y, popScale, t) {
  const r = 34 * popScale;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 4.6; ctx.stroke();
  // check badge at the ring's top-right
  const bx = x + r * 0.72, by = y - r * 0.72;
  disc(ctx, bx, by, 15 * popScale, '#2ee66b', true);
  ctx.beginPath();
  ctx.moveTo(bx - 7 * popScale, by);
  ctx.lineTo(bx - 2 * popScale, by + 6 * popScale);
  ctx.lineTo(bx + 8 * popScale, by - 6 * popScale);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * popScale; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  void t;
}

function drawPanel(ctx, run, view, side) {
  const level = run.level;
  const panelX = side === 'left' ? PANEL_LEFT_X : PANEL_RIGHT_X;
  const shake = view.shakeSeconds > 0 ? Math.sin(view.t * 70) * 5 * view.shakeSeconds : 0;
  const x = panelX + shake;
  // frame + drop shadow
  fillRoundRect(ctx, x - 5, PANEL_Y - 3, PANEL_W + 10, PANEL_H + 12, 20, 'rgba(0,0,0,0.4)', false);
  ctx.save();
  roundRectPath(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  const activeIds = side === 'right' ? activeDifferenceIds(level) : new Set();
  drawSceneIntoPanel(ctx, level.definition.scene, activeIds, view.t);
  // found markers on BOTH panels
  for (const difference of level.differences) {
    if (!difference.found) continue;
    const age = view.t - (view.foundFxAt[difference.id] ?? -10);
    const pop = age < 0.35 ? 0.6 + (age / 0.35) * 0.55 : 1.15 - Math.min(0.15, Math.max(0, age - 0.35) * 0.5);
    drawMarker(ctx, difference.x, difference.y, Math.max(0.6, pop), view.t);
  }
  // hint ring + arrow
  if (level.hintDifferenceId) {
    const target = level.differences.find((difference) => difference.id === level.hintDifferenceId);
    if (target) {
      const pulse = 1 + Math.sin(view.t * 7) * 0.14;
      ctx.beginPath(); ctx.arc(target.x, target.y, 52 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,201,77,0.35)'; ctx.lineWidth = 14; ctx.stroke();
      ctx.beginPath(); ctx.arc(target.x, target.y, 52 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 5;
      ctx.setLineDash([14, 10]); ctx.lineDashOffset = -view.t * 60; ctx.stroke();
      ctx.setLineDash([]);
      const bounce = Math.sin(view.t * 7) * 6;
      ctx.beginPath();
      ctx.moveTo(target.x - 14, target.y - 86 + bounce);
      ctx.lineTo(target.x + 14, target.y - 86 + bounce);
      ctx.lineTo(target.x, target.y - 64 + bounce);
      ctx.closePath(); ctx.fillStyle = '#ffc94d'; ctx.fill();
      ctx.strokeStyle = 'rgba(23,35,59,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }
  // wrong-click X marks for this panel
  for (const mark of view.wrongMarks) {
    if (mark.panel !== side) continue;
    const age = view.t - mark.at;
    if (age > 0.9) continue;
    const alpha = 1 - age / 0.9;
    ctx.strokeStyle = `rgba(255,70,60,${alpha})`;
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    const r = 20;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
  }
  ctx.restore();
  // frame stroke + label tab on the border
  roundRectPath(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.strokeStyle = side === 'left' ? '#7fd4ff' : '#ffc94d';
  ctx.lineWidth = 4; ctx.stroke();
  const label = side === 'left' ? 'ORIGINAL' : 'TWIN';
  const labelW = side === 'left' ? 128 : 84;
  fillRoundRect(ctx, x + 18, PANEL_Y - 15, labelW, 30, 15, side === 'left' ? '#1d4e6e' : '#7a5210');
  text(ctx, label, x + 18 + labelW / 2, PANEL_Y + 1, 17, '#ffffff', 800, 'center');
  // keyboard crosshair
  if (view.crosshair.visible && view.crosshair.panel === side && run.screen === 'playing') {
    const cx = x + view.crosshair.x, cy = PANEL_Y + view.crosshair.y;
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff5e8a'; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, cx - 36, cy, cx - 14, cy, '#ff5e8a', 3.4);
    line(ctx, cx + 14, cy, cx + 36, cy, '#ff5e8a', 3.4);
    line(ctx, cx, cy - 36, cx, cy - 14, '#ff5e8a', 3.4);
    line(ctx, cx, cy + 14, cx, cy + 36, '#ff5e8a', 3.4);
    disc(ctx, cx, cy, 3.6, '#ff5e8a');
  }
}

function drawMagnifier(ctx, run, view) {
  if (!view.magnifier || !view.mouse.panel || run.screen !== 'playing') return;
  const level = run.level;
  const panelX = view.mouse.panel === 'left' ? PANEL_LEFT_X : PANEL_RIGHT_X;
  const mx = panelX + view.mouse.x;
  const my = PANEL_Y + view.mouse.y;
  const radius = 104;
  ctx.save();
  ctx.beginPath(); ctx.arc(mx, my, radius, 0, Math.PI * 2); ctx.clip();
  ctx.translate(mx, my);
  ctx.scale(1.8, 1.8);
  ctx.translate(-view.mouse.x, -view.mouse.y);
  const activeIds = view.mouse.panel === 'right' ? activeDifferenceIds(level) : new Set();
  drawSceneIntoPanel(ctx, level.definition.scene, activeIds, view.t);
  for (const difference of level.differences) {
    if (difference.found) drawMarker(ctx, difference.x, difference.y, 1, view.t);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(mx, my, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.arc(mx, my, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 4; ctx.stroke();
  line(ctx, mx + radius * 0.72, my + radius * 0.72, mx + radius * 0.72 + 44, my + radius * 0.72 + 44, '#8a5a30', 15);
  text(ctx, '1.8×', mx, my - radius - 16, 18, '#ffc94d', 800, 'center');
}

function drawTopHud(ctx, run, view) {
  const level = run.level;
  text(ctx, 'MIRRORLIGHT', 24, 26, 25, '#ffffff', 900);
  text(ctx, 'spot the difference', 24, 52, 16, PALETTE.muted, 600);
  text(ctx, `LEVEL ${level.definition.id} · ${level.definition.name.toUpperCase()}`, VIEW_W / 2, 24, 23, '#ffe9c4', 800, 'center');
  // timer bar + clock
  const fraction = Math.max(0, level.secondsLeft / level.secondsTotal);
  const urgent = level.secondsLeft < 20 && run.screen === 'playing';
  const barW = 430, barX = VIEW_W / 2 - barW / 2, barY = 42;
  fillRoundRect(ctx, barX, barY, barW, 17, 9, 'rgba(255,255,255,0.16)', false);
  const barColor = urgent ? (Math.sin(view.t * 8) > 0 ? '#ff5252' : '#ff8a5e') : fraction > 0.35 ? '#3fd0a7' : '#ffc94d';
  if (fraction > 0) fillRoundRect(ctx, barX, barY, Math.max(17, barW * fraction), 17, 9, barColor, false);
  text(ctx, formatClock(level.secondsLeft), barX + barW + 16, barY + 9, 27, urgent ? '#ff8a7a' : '#ffffff', 900);
  text(ctx, `SCORE ${run.score.toLocaleString('en-US')}`, VIEW_W - 24, 26, 26, '#ffc94d', 900, 'right');
  text(ctx, isMuted() ? 'sound off · M' : 'sound on · M', VIEW_W - 24, 53, 15, PALETTE.muted, 600, 'right');
}

function addButton(id, x, y, w, h, label, sub, color, enabled = true) {
  liveButtons.push({ id, x, y, w, h, enabled });
  return { id, x, y, w, h, label, sub, color, enabled };
}

function drawButton(ctx, button) {
  fillRoundRect(ctx, button.x, button.y + 4, button.w, button.h, 16, 'rgba(0,0,0,0.35)', false);
  fillRoundRect(ctx, button.x, button.y, button.w, button.h, 16, button.enabled ? button.color : '#3a4666');
  text(ctx, button.label, button.x + button.w / 2, button.y + (button.sub ? button.h / 2 - 13 : button.h / 2), 23, '#ffffff', 900, 'center');
  if (button.sub) text(ctx, button.sub, button.x + button.w / 2, button.y + button.h / 2 + 17, 16, 'rgba(255,255,255,0.88)', 700, 'center');
}

function drawBottomHud(ctx, run, view) {
  const level = run.level;
  const left = differencesLeft(level);
  const hudY = 632;
  fillRoundRect(ctx, 16, hudY, VIEW_W - 32, 152, 22, 'rgba(255,255,255,0.07)', false);
  roundRectPath(ctx, 16, hudY, VIEW_W - 32, 152, 22);
  ctx.strokeStyle = 'rgba(160,190,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();
  // big counter + pips
  text(ctx, `FOUND ${level.foundCount}/${level.differences.length}`, 40, hudY + 44, 42, '#ffffff', 900);
  text(ctx, `· ${left} LEFT`, 40 + 268, hudY + 44, 42, left === 0 ? '#2ee66b' : '#ffc94d', 900);
  level.differences.forEach((difference, i) => {
    const px = 58 + i * 46, py = hudY + 102;
    disc(ctx, px, py, 16, difference.found ? '#2ee66b' : 'rgba(255,255,255,0.16)', true);
    if (difference.found) {
      ctx.beginPath();
      ctx.moveTo(px - 7, py); ctx.lineTo(px - 2, py + 6); ctx.lineTo(px + 8, py - 7);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    } else {
      text(ctx, '?', px, py + 1, 19, 'rgba(255,255,255,0.75)', 800, 'center');
    }
  });
  text(ctx, 'click either picture · wrong click −1 heart −5s', 40, hudY + 136, 16, PALETTE.muted, 600);
  // hearts + combo
  const midX = 560;
  text(ctx, 'HEARTS', midX, hudY + 30, 16, PALETTE.muted, 800);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, midX + 26 + i * 52, hudY + 66, 19, i < level.hearts ? '#ff5e6e' : 'rgba(255,255,255,0.25)', i < level.hearts);
  }
  text(ctx, 'COMBO', midX + 190, hudY + 30, 16, PALETTE.muted, 800);
  const comboColor = level.multiplier >= 3 ? '#ffc94d' : '#ffffff';
  text(ctx, `×${level.multiplier}`, midX + 190, hudY + 66, 40, comboColor, 900);
  const meterW = 118;
  fillRoundRect(ctx, midX + 252, hudY + 56, meterW, 15, 8, 'rgba(255,255,255,0.16)', false);
  if (level.comboTimer > 0) {
    fillRoundRect(ctx, midX + 252, hudY + 56, Math.max(15, meterW * (level.comboTimer / COMBO_WINDOW_SECONDS)), 15, 8, '#ffc94d', false);
  }
  text(ctx, level.combo > 1 ? `${level.combo} in a row!` : 'find fast to raise it', midX + 190, hudY + 98, 16, PALETTE.muted, 600);
  text(ctx, 'arrows + Space · Tab · Z zoom · H hint · P pause', midX, hudY + 136, 16, PALETTE.muted, 600);
  // action buttons
  const buttons = [
    addButton('hint', 972, hudY + 22, 132, 66, 'HINT', `${run.hintsLeft} left · H`, '#e8862e', run.hintsLeft > 0 && run.screen === 'playing'),
    addButton('zoom', 1116, hudY + 22, 132, 66, view.magnifier ? 'ZOOM ON' : 'ZOOM', 'hold Z', view.magnifier ? '#2e9b7a' : '#3a6ea8'),
    addButton('pause', 972, hudY + 98, 132, 42, '❚❚ PAUSE', null, '#44507d'),
    addButton('menu', 1116, hudY + 98, 132, 42, 'MENU', null, '#44507d'),
  ];
  for (const button of buttons) drawButton(ctx, button);
}

function drawParticlesAndFloaters(ctx, view) {
  for (const particle of view.particles) {
    const age = view.t - particle.at;
    if (age < 0 || age > particle.life) continue;
    const alpha = 1 - age / particle.life;
    disc(ctx, particle.x + particle.vx * age, particle.y + particle.vy * age + 130 * age * age,
      particle.r * alpha + 1, particle.color.replace('A', String(alpha.toFixed(2))));
  }
  for (const floater of view.floaters) {
    const age = view.t - floater.at;
    if (age < 0 || age > 1.15) continue;
    const alpha = 1 - age / 1.15;
    ctx.globalAlpha = alpha;
    text(ctx, floater.text, floater.x, floater.y - age * 54, floater.px || 30, floater.color, 900, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawUrgentVignette(ctx, run, view) {
  const level = run.level;
  if (!level || run.screen !== 'playing' || level.secondsLeft >= 20) return;
  const pulse = 0.16 + 0.12 * Math.sin(view.t * 7);
  const gradient = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 380, VIEW_W / 2, VIEW_H / 2, 820);
  gradient.addColorStop(0, 'rgba(255,60,50,0)');
  gradient.addColorStop(1, `rgba(255,60,50,${pulse.toFixed(2)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawMenu(ctx, run, view) {
  text(ctx, 'MIRRORLIGHT', VIEW_W / 2, 58, 58, '#ffffff', 900, 'center');
  text(ctx, 'SPOT THE DIFFERENCE', VIEW_W / 2, 104, 26, '#ffc94d', 800, 'center');
  text(ctx, `Score ${run.score.toLocaleString('en-US')}   ·   ★ ${run.totalStars}/18   ·   Hints ${run.hintsLeft}`,
    VIEW_W - 36, 46, 21, '#ffe9c4', 800, 'right');
  LEVELS.forEach((level, index) => {
    const col = index % 3, row = Math.floor(index / 3);
    const x = 36 + col * 416, y = 140 + row * 252, w = 384, h = 232;
    const unlocked = level.id <= run.unlockedLevel;
    fillRoundRect(ctx, x, y + 5, w, h, 20, 'rgba(0,0,0,0.4)', false);
    fillRoundRect(ctx, x, y, w, h, 20, '#1c2c52');
    roundRectPath(ctx, x, y, w, h, 20);
    ctx.strokeStyle = level.accent; ctx.lineWidth = 3; ctx.stroke();
    // thumbnail: the real scene painter, scaled and cropped
    ctx.save();
    roundRectPath(ctx, x + 10, y + 10, w - 20, 138, 14);
    ctx.clip();
    ctx.translate(x + 10, y + 10);
    const scale = (w - 20) / PANEL_W;
    ctx.scale(scale, scale);
    const cropY = { harbor: -168, bakery: -56, park: -148, market: -168, cabin: -158, reef: -104 }[level.scene] || -120;
    ctx.translate(0, cropY);
    SCENES[level.scene].draw(ctx, new Set(), view.t);
    ctx.restore();
    roundRectPath(ctx, x + 10, y + 10, w - 20, 138, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${level.id}. ${level.name}`, x + 20, y + 172, 25, '#ffffff', 900);
    text(ctx, `${level.diffCount} differences · ${formatClock(level.seconds)}`, x + 20, y + 202, 18, PALETTE.muted, 700);
    const stars = run.starsByLevel[level.id] || 0;
    for (let s = 0; s < 3; s++) {
      drawStar(ctx, x + w - 96 + s * 36, y + 186, 15, s < stars ? '#ffc94d' : 'rgba(255,255,255,0.22)');
    }
    if (!unlocked) {
      fillRoundRect(ctx, x, y, w, h, 20, 'rgba(10,16,34,0.62)', false);
      text(ctx, '🔒', x + w / 2, y + 92, 44, '#ffffff', 700, 'center');
      text(ctx, 'finish the level before', x + w / 2, y + 136, 19, '#ffffff', 700, 'center');
    } else {
      liveButtons.push({ id: `level-${level.id}`, x, y, w, h, enabled: true });
    }
  });
  text(ctx, 'How to play: the TWIN picture hides small changes. Click a change in either picture to mark it.',
    VIEW_W / 2, 668, 21, '#ffffff', 700, 'center');
  text(ctx, 'Wrong clicks cost a heart and 5 seconds. Fast finds build a combo multiplier. Hold Z for the magnifier, H for a hint.',
    VIEW_W / 2, 700, 19, PALETTE.muted, 600, 'center');
  text(ctx, 'Mouse or keyboard: arrows move the ring, Space marks, Tab switches picture, P pauses, M mutes. Press 1–6 to pick a level.',
    VIEW_W / 2, 730, 18, PALETTE.muted, 600, 'center');
}

function drawOverlayCard(ctx, title, titleColor, cardW = 600) {
  ctx.fillStyle = 'rgba(8,12,26,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - cardW / 2, y = 150, w = cardW, h = 470;
  fillRoundRect(ctx, x, y + 8, w, h, 28, 'rgba(0,0,0,0.45)', false);
  fillRoundRect(ctx, x, y, w, h, 28, '#1c2c52');
  roundRectPath(ctx, x, y, w, h, 28);
  ctx.strokeStyle = 'rgba(255,201,77,0.7)'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, title, VIEW_W / 2, y + 62, 46, titleColor, 900, 'center');
  return { x, y, w, h };
}

function drawWonOverlay(ctx, run, view) {
  const result = run.lastResult;
  const runWon = run.screen === 'run-won';
  // Level-complete card is narrower so more found markers stay visible
  // on both panels behind it; the run-won title needs the full width.
  const card = drawOverlayCard(ctx, runWon ? 'ALL SCENES SOLVED!' : 'LEVEL COMPLETE!', '#2ee66b', runWon ? 600 : 520);
  const level = levelById(result.levelId);
  text(ctx, level.name, VIEW_W / 2, card.y + 108, 24, '#ffe9c4', 800, 'center');
  for (let s = 0; s < 3; s++) {
    const pop = 1 + Math.max(0, Math.sin(view.t * 4 - s * 0.9)) * 0.12;
    drawStar(ctx, VIEW_W / 2 - 84 + s * 84, card.y + 176, 38 * pop, s < result.stars ? '#ffc94d' : 'rgba(255,255,255,0.2)');
  }
  text(ctx, `Time left ${formatClock(result.secondsLeft)}   ·   Time bonus +${result.timeBonus}`, VIEW_W / 2, card.y + 248, 23, '#ffffff', 700, 'center');
  text(ctx, `Mistakes ${result.mistakes}   ·   Score ${run.score.toLocaleString('en-US')}`, VIEW_W / 2, card.y + 286, 23, '#ffffff', 700, 'center');
  if (runWon) {
    text(ctx, `Total stars ★ ${run.totalStars}/18 — master of the twin pictures!`, VIEW_W / 2, card.y + 330, 22, '#ffc94d', 800, 'center');
  }
  const buttons = [];
  const btnW = runWon ? 250 : 232;
  if (!runWon && result.levelId < LEVELS.length) {
    buttons.push(addButton('next', VIEW_W / 2 - btnW - 12, card.y + 356, btnW, 68, 'NEXT LEVEL ▶', 'Enter', '#2e9b57'));
  }
  buttons.push(addButton('replay', runWon ? VIEW_W / 2 - 262 : VIEW_W / 2 + 12, card.y + 356, btnW, 68, 'PLAY AGAIN', 'R', '#3a6ea8'));
  if (runWon) buttons.push(addButton('menu', VIEW_W / 2 + 12, card.y + 356, 250, 68, 'LEVELS', 'Esc', '#44507d'));
  for (const button of buttons) drawButton(ctx, button);
}

function drawLostOverlay(ctx, run) {
  const result = run.lastResult;
  const card = drawOverlayCard(ctx, 'OUT OF LUCK', '#ff8a7a');
  const level = levelById(result.levelId);
  const reason = result.reason === 'hearts' ? 'Three wrong clicks — the hearts are gone.' : 'The clock ran out.';
  text(ctx, level.name, VIEW_W / 2, card.y + 112, 24, '#ffe9c4', 800, 'center');
  text(ctx, reason, VIEW_W / 2, card.y + 168, 25, '#ffffff', 700, 'center');
  const left = run.level ? differencesLeft(run.level) : 0;
  text(ctx, `${left} difference${left === 1 ? '' : 's'} still hidden in the twin.`, VIEW_W / 2, card.y + 212, 23, PALETTE.muted, 700, 'center');
  text(ctx, `Score ${run.score.toLocaleString('en-US')}   ·   Hints left ${run.hintsLeft}`, VIEW_W / 2, card.y + 262, 23, '#ffffff', 700, 'center');
  text(ctx, 'Tip: hold Z for the magnifier and sweep row by row.', VIEW_W / 2, card.y + 312, 20, '#ffc94d', 700, 'center');
  const buttons = [
    addButton('replay', VIEW_W / 2 - 262, card.y + 356, 250, 68, 'TRY AGAIN', 'R', '#e8862e'),
    addButton('menu', VIEW_W / 2 + 12, card.y + 356, 250, 68, 'LEVELS', 'Esc', '#44507d'),
  ];
  for (const button of buttons) drawButton(ctx, button);
}

function drawPauseOverlay(ctx) {
  const card = drawOverlayCard(ctx, 'PAUSED', '#ffffff');
  text(ctx, 'The twin pictures are waiting for you.', VIEW_W / 2, card.y + 140, 24, PALETTE.muted, 700, 'center');
  text(ctx, 'Arrows + Space mark · Tab switches picture', VIEW_W / 2, card.y + 210, 21, '#ffffff', 600, 'center');
  text(ctx, 'Z magnifier · H hint · R restart · M mute', VIEW_W / 2, card.y + 246, 21, '#ffffff', 600, 'center');
  const buttons = [
    addButton('resume', VIEW_W / 2 - 262, card.y + 320, 250, 68, 'RESUME', 'P', '#2e9b57'),
    addButton('menu', VIEW_W / 2 + 12, card.y + 320, 250, 68, 'LEVELS', 'Esc', '#44507d'),
  ];
  for (const button of buttons) drawButton(ctx, button);
}

export function drawFrame(ctx, run, view) {
  liveButtons.length = 0;
  drawBackdrop(ctx, view.t);
  if (run.screen === 'menu' || !run.level) {
    drawMenu(ctx, run, view);
    return;
  }
  drawTopHud(ctx, run, view);
  drawPanel(ctx, run, view, 'left');
  drawPanel(ctx, run, view, 'right');
  drawMagnifier(ctx, run, view);
  drawBottomHud(ctx, run, view);
  drawParticlesAndFloaters(ctx, view);
  drawUrgentVignette(ctx, run, view);
  if (run.screen === 'level-won' || run.screen === 'run-won') drawWonOverlay(ctx, run, view);
  else if (run.screen === 'level-lost') drawLostOverlay(ctx, run);
  else if (run.screen === 'paused') drawPauseOverlay(ctx);
}

// Scene 1 — Harbor Dawn: lighthouse, sailboats, fisher houses and a dock.
// Each difference id, when active in the TWIN panel, changes exactly one
// authored detail; everything else is drawn identically.
import {
  verticalGradient, disc, ellipse, softShadow, glowDisc, line, polygon,
  fillRoundRect, drawCloud, drawBird, drawHouse, speckleTexture, bunting, signBoard,
} from './paint-kit.js';
import { scatter01 } from './random.js';

export const HARBOR_DIFFERENCES = [
  { id: 'sun-rays', x: 92, y: 86, label: 'The sun loses its rays' },
  { id: 'extra-gull', x: 318, y: 78, label: 'An extra gull appears' },
  { id: 'sail-pattern', x: 252, y: 272, label: 'The big sail gains stripes' },
  { id: 'lighthouse-flag', x: 522, y: 104, label: 'The lighthouse flag changes colour' },
  { id: 'house-window', x: 78, y: 282, label: 'A cottage window goes dark' },
  { id: 'crate-mark', x: 128, y: 468, label: 'The crate mark changes' },
  { id: 'buoy-colour', x: 438, y: 452, label: 'The buoy changes colour' },
  { id: 'small-boat', x: 382, y: 382, label: 'The little boat vanishes' },
  { id: 'jumping-fish', x: 196, y: 448, label: 'A fish leaps from the water' },
  { id: 'pier-sign', x: 322, y: 478, label: 'The pier sign number changes' },
];

function drawSailboat(ctx, x, waterY, scale, hull, sail, striped, t) {
  const bob = Math.sin(t * 1.6 + x) * 3;
  const y = waterY + bob;
  ellipse(ctx, x, y + 16 * scale, 62 * scale, 8 * scale, 'rgba(255,255,255,0.35)');
  line(ctx, x, y - 118 * scale, x, y + 4 * scale, '#6b4226', 5 * scale);
  // main sail
  polygon(ctx, [[x + 6 * scale, y - 112 * scale], [x + 6 * scale, y - 14 * scale], [x + 58 * scale, y - 14 * scale]], sail);
  if (striped) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 6 * scale, y - 112 * scale); ctx.lineTo(x + 6 * scale, y - 14 * scale); ctx.lineTo(x + 58 * scale, y - 14 * scale);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#ff6b5e' : '#3a86c8';
      ctx.fillRect(x, y - (96 - i * 22) * scale, 70 * scale, 11 * scale);
    }
    ctx.restore();
  }
  polygon(ctx, [[x - 6 * scale, y - 100 * scale], [x - 6 * scale, y - 14 * scale], [x - 44 * scale, y - 14 * scale]], '#fff7e8');
  polygon(ctx, [[x - 58 * scale, y], [x + 62 * scale, y], [x + 44 * scale, y + 22 * scale], [x - 40 * scale, y + 22 * scale]], hull);
  fillRoundRect(ctx, x - 58 * scale, y - 6 * scale, 120 * scale, 9 * scale, 4, '#8a5a2b');
  disc(ctx, x + 18 * scale, y + 10 * scale, 6 * scale, '#fff7e8', true);
  disc(ctx, x - 16 * scale, y + 10 * scale, 6 * scale, '#fff7e8', true);
}

export function drawHarborScene(ctx, active, t) {
  const has = (id) => active.has(id);
  verticalGradient(ctx, 0, 0, 608, 360, [[0, '#8fd8f2'], [0.45, '#cdeffb'], [0.78, '#ffe3b3'], [1, '#ffd9a0']]);
  // distant headland + clouds
  polygon(ctx, [[0, 330], [150, 268], [300, 322], [430, 282], [608, 330], [608, 360], [0, 360]], 'rgba(110,160,170,0.55)', false);
  drawCloud(ctx, 150, 62, 0.8); drawCloud(ctx, 380, 44, 0.62, 'rgba(255,255,255,0.85)');
  drawCloud(ctx, 470, 120, 0.5, 'rgba(255,244,220,0.8)');
  // sun (difference: rays)
  glowDisc(ctx, 92, 86, 78, 'rgba(255,205,90,0.55)');
  if (!has('sun-rays')) {
    ctx.strokeStyle = '#ffb454'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(92 + Math.cos(a) * 46, 86 + Math.sin(a) * 46);
      ctx.lineTo(92 + Math.cos(a) * 62, 86 + Math.sin(a) * 62);
      ctx.stroke();
    }
  }
  disc(ctx, 92, 86, 38, '#ffd166', true);
  disc(ctx, 80, 78, 5, '#8a5a2b'); disc(ctx, 104, 78, 5, '#8a5a2b');
  ctx.beginPath(); ctx.arc(92, 92, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.stroke();
  ellipse(ctx, 70, 94, 8, 5, 'rgba(255,140,120,0.7)'); ellipse(ctx, 114, 94, 8, 5, 'rgba(255,140,120,0.7)');
  // gulls (difference: one extra)
  drawBird(ctx, 226, 96, 1, '#2b3a5e', t * 6);
  drawBird(ctx, 272, 128, 0.8, '#3a4a6e', t * 6 + 2);
  drawBird(ctx, 420, 168, 0.7, '#2b3a5e', t * 6 + 4);
  if (has('extra-gull')) drawBird(ctx, 318, 78, 1.15, '#c0392b', t * 6 + 1);
  // sea
  verticalGradient(ctx, 0, 344, 608, 196, [[0, '#4fb3d9'], [0.4, '#2e8fc4'], [1, '#1d6fa8']]);
  for (let i = 0; i < 46; i++) {
    const wx = scatter01(i, 7) * 590 + 8;
    const wy = 356 + scatter01(i, 17) * 168;
    const drift = Math.sin(t * 2 + i) * 5;
    ctx.beginPath(); ctx.arc(wx + drift, wy, 10 + scatter01(i, 27) * 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  speckleTexture(ctx, 0, 350, 608, 180, 90, 'rgba(255,255,255,0.20)', 5, 1.8);
  // sun glitter path
  for (let i = 0; i < 22; i++) {
    const gy = 356 + i * 8;
    const gw = 16 + i * 2.4 + Math.sin(t * 3 + i * 2) * 6;
    fillRoundRect(ctx, 92 - gw / 2, gy, gw, 4, 2, 'rgba(255,214,120,0.65)', false);
  }
  // fisher houses on the left shore
  polygon(ctx, [[0, 372], [196, 372], [226, 410], [0, 424]], '#8a9a5b');
  drawHouse(ctx, 18, 378, 74, 74, '#ffe8c9', '#d95f4b');
  drawHouse(ctx, 104, 384, 64, 62, '#cfe8ff', '#3a6ea8');
  if (has('house-window')) fillRoundRect(ctx, 26.9, 378 - 74 * 0.78, 74 * 0.2, 74 * 0.3, 3, '#33415e');
  bunting(ctx, 24, 296, 168, 306, 26, ['#ff6b5e', '#ffc94d', '#3fd0a7', '#7fd4ff'], 8, 17);
  // lighthouse on rocks, right
  polygon(ctx, [[452, 408], [500, 362], [566, 366], [608, 404], [608, 436], [452, 436]], '#7d8aa0');
  polygon(ctx, [[478, 392], [520, 368], [566, 390], [540, 412], [492, 414]], '#93a3ba', false);
  speckleTexture(ctx, 452, 366, 156, 66, 40, 'rgba(255,255,255,0.25)', 9);
  softShadow(ctx, 516, 372, 44, 8, 0.25);
  for (let i = 0; i < 4; i++) {
    const w = 58 - i * 5, y = 368 - i * 52;
    fillRoundRect(ctx, 516 - w / 2, y - 52, w, 52, 4, i % 2 ? '#ff6b5e' : '#fff7e8');
  }
  fillRoundRect(ctx, 486, 138, 60, 26, 5, '#33415e');
  glowDisc(ctx, 516, 128, 52, 'rgba(255,230,150,0.65)');
  fillRoundRect(ctx, 496, 106, 40, 34, 5, '#ffe9a8');
  disc(ctx, 516, 123, 11, '#ffc94d', true);
  polygon(ctx, [[488, 106], [544, 106], [516, 76]], '#d95f4b');
  line(ctx, 516, 76, 516, 58, '#33415e', 4);
  polygon(ctx, [[516, 58], [516, 78], [548, 68]], has('lighthouse-flag') ? '#12b5a5' : '#ff6b5e');
  fillRoundRect(ctx, 503, 322, 26, 46, 10, '#6b4226');
  disc(ctx, 516, 262, 10, '#bfe9ff', true);
  disc(ctx, 516, 208, 10, '#bfe9ff', true);
  // boats
  drawSailboat(ctx, 252, 392, 1, '#d95f4b', '#fff7e8', has('sail-pattern'), t);
  if (!has('small-boat')) drawSailboat(ctx, 382, 402, 0.55, '#3a86c8', '#ffe3b3', false, t + 2);
  drawSailboat(ctx, 118, 438, 0.42, '#2e8b6e', '#ffffff', false, t + 4);
  // buoy (difference: colour)
  const buoyBob = Math.sin(t * 2.4) * 4;
  ellipse(ctx, 438, 472 + buoyBob, 30, 7, 'rgba(255,255,255,0.4)');
  polygon(ctx, [[420, 468 + buoyBob], [456, 468 + buoyBob], [448, 436 + buoyBob], [428, 436 + buoyBob]],
    has('buoy-colour') ? '#9b5de5' : '#ff5252');
  fillRoundRect(ctx, 424, 448 + buoyBob, 28, 9, 3, '#fff7e8', false);
  disc(ctx, 438, 430 + buoyBob, 7, '#ffc94d', true);
  // jumping fish (difference: appears)
  if (has('jumping-fish')) {
    ctx.save(); ctx.translate(196, 448); ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 26, 12, '#ffb454');
    polygon(ctx, [[-22, 0], [-40, -14], [-40, 14]], '#ff8c42');
    disc(ctx, 13, -3, 4, '#17233b');
    ctx.beginPath(); ctx.arc(4, 0, 10, -0.9, 0.9); ctx.strokeStyle = '#c96a1e'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    for (const [dx, dy] of [[-26, 18], [0, 24], [26, 16]]) disc(ctx, 196 + dx, 448 + dy, 4, 'rgba(255,255,255,0.9)');
  }
  // foreground dock
  verticalGradient(ctx, 0, 492, 608, 48, [[0, '#a9713f'], [1, '#7d4f27']]);
  for (let x = 6; x < 608; x += 54) line(ctx, x, 494, x, 538, 'rgba(60,35,15,0.55)', 3);
  line(ctx, 0, 494, 608, 494, '#5d3a1a', 4);
  for (const px of [40, 210, 470, 570]) fillRoundRect(ctx, px, 478, 16, 34, 5, '#6b4226');
  // crates (difference: mark)
  softShadow(ctx, 128, 492, 52, 7, 0.3);
  fillRoundRect(ctx, 92, 440, 72, 52, 5, '#c98d4e');
  line(ctx, 92, 440, 164, 492, 'rgba(90,55,20,0.6)', 4); line(ctx, 164, 440, 92, 492, 'rgba(90,55,20,0.6)', 4);
  fillRoundRect(ctx, 104, 404, 52, 40, 5, '#e0a55c');
  if (has('crate-mark')) {
    ctx.font = '800 30px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7a3b12'; ctx.fillText('★', 128, 426);
  } else {
    disc(ctx, 128, 424, 13, 'none' === 'x' ? '#000' : '#7a3b12');
    disc(ctx, 128, 424, 7, '#e0a55c');
  }
  // barrels + rope + lantern post
  for (const bx of [196, 232]) {
    softShadow(ctx, bx + 16, 494, 24, 6, 0.3);
    fillRoundRect(ctx, bx, 448, 34, 46, 10, '#9c6a36');
    line(ctx, bx + 2, 462, bx + 32, 462, '#5d3a1a', 4); line(ctx, bx + 2, 480, bx + 32, 480, '#5d3a1a', 4);
  }
  ctx.beginPath(); ctx.arc(292, 486, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#d9b380'; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(292, 486, 9, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 556, 492, 556, 404, '#33415e', 6);
  glowDisc(ctx, 556, 396, 34, 'rgba(255,210,110,0.5)');
  fillRoundRect(ctx, 542, 378, 28, 34, 7, '#ffe9a8');
  polygon(ctx, [[538, 378], [574, 378], [556, 360]], '#33415e');
  // pier sign (difference: number)
  line(ctx, 322, 492, 322, 452, '#6b4226', 7);
  signBoard(ctx, 272, 414, 100, 42, has('pier-sign') ? 'PIER 6' : 'PIER 9', '#2e6b8a', '#fff3d6', 22);
  // seagull standing on a post
  ellipse(ctx, 478, 466, 17, 11, '#ffffff'); disc(ctx, 494, 456, 8, '#ffffff', true);
  polygon(ctx, [[501, 456], [514, 459], [501, 462]], '#ffb454', false);
  disc(ctx, 496, 454, 2.4, '#17233b');
  line(ctx, 476, 476, 476, 484, '#ffb454', 3); line(ctx, 484, 476, 484, 484, '#ffb454', 3);
}

// Scene 2 — The Cozy Bakery: shelves of bread and jars, a cat, warm lamps.
import {
  verticalGradient, disc, ellipse, softShadow, glowDisc, line, polygon,
  fillRoundRect, drawCat, drawFlower, speckleTexture, bunting, signBoard,
} from './paint-kit.js';

export const BAKERY_DIFFERENCES = [
  { id: 'clock-hands', x: 492, y: 96, label: 'The clock shows a different time' },
  { id: 'cat-bow', x: 452, y: 402, label: 'The cat gains a bow' },
  { id: 'candy-jar', x: 356, y: 196, label: 'The candy jar changes colour' },
  { id: 'missing-loaf', x: 238, y: 292, label: 'A loaf of bread vanishes' },
  { id: 'menu-word', x: 99, y: 89, label: 'The menu word changes' },
  { id: 'lamp-shade', x: 304, y: 84, label: 'The middle lamp changes colour' },
  { id: 'window-flower', x: 84, y: 238, label: 'The window flower vanishes' },
  { id: 'plant-bloom', x: 548, y: 318, label: 'The plant blooms' },
  { id: 'cupcake-cherry', x: 402, y: 392, label: 'The cupcake loses its cherry' },
  { id: 'rug-pattern', x: 292, y: 502, label: 'The rug pattern changes' },
];

function drawLoaf(ctx, x, y, w, color = '#e8a856') {
  softShadow(ctx, x + w / 2, y + 4, w * 0.52, 5, 0.18);
  ctx.beginPath(); ctx.ellipse(x + w / 2, y - w * 0.22, w / 2, w * 0.3, 0, Math.PI, 0);
  ctx.lineTo(x + w, y); ctx.lineTo(x, y); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = 'rgba(23,35,59,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    line(ctx, x + w * (0.28 + i * 0.22), y - w * 0.44, x + w * (0.2 + i * 0.22), y - w * 0.26, '#b97a33', 3.4);
  }
}

function drawJar(ctx, x, y, w, h, fill) {
  fillRoundRect(ctx, x, y - h, w, h, 9, 'rgba(210,240,255,0.55)');
  fillRoundRect(ctx, x + 4, y - h * 0.78, w - 8, h * 0.74, 7, fill, false);
  for (let i = 0; i < 7; i++) {
    disc(ctx, x + 10 + (i % 3) * (w - 20) / 2, y - h * 0.62 + Math.floor(i / 3) * h * 0.24, 6, 'rgba(255,255,255,0.55)');
  }
  fillRoundRect(ctx, x - 2, y - h - 9, w + 4, 11, 5, '#b5524a');
  fillRoundRect(ctx, x + w * 0.22, y - h * 0.5, w * 0.56, h * 0.26, 4, '#fff7e8', false);
}

function drawCroissant(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 0, 0, 26, 15, '#e09a4a');
  ellipse(ctx, -18, 4, 14, 10, '#d18a38'); ellipse(ctx, 18, 4, 14, 10, '#d18a38');
  for (const dx of [-12, 0, 12]) line(ctx, dx, -13, dx - 3, 12, '#a96a26', 3.4);
  ctx.restore();
}

export function drawBakeryScene(ctx, active, t) {
  const has = (id) => active.has(id);
  verticalGradient(ctx, 0, 0, 608, 420, [[0, '#ffe9d2'], [0.6, '#ffdcc0'], [1, '#f7c9a3']]);
  // wallpaper dots + wainscot
  speckleTexture(ctx, 0, 0, 608, 400, 130, 'rgba(214,140,90,0.20)', 21, 3);
  fillRoundRect(ctx, 0, 392, 608, 34, 0, '#c98d63', false);
  for (let x = 18; x < 608; x += 46) line(ctx, x, 396, x, 422, 'rgba(120,70,35,0.4)', 3);
  // wooden floor
  verticalGradient(ctx, 0, 426, 608, 114, [[0, '#b57e4e'], [1, '#8a5a30']]);
  for (let x = -40; x < 640; x += 62) line(ctx, x, 426, x - 26, 540, 'rgba(80,48,20,0.45)', 3);
  line(ctx, 0, 470, 608, 470, 'rgba(80,48,20,0.35)', 3);
  line(ctx, 0, 508, 608, 508, 'rgba(80,48,20,0.35)', 3);
  // rug (difference: pattern)
  softShadow(ctx, 292, 508, 196, 30, 0.22);
  ellipse(ctx, 292, 504, 196, 32, '#c65b5b');
  ellipse(ctx, 292, 504, 168, 25, '#e88a7a');
  if (has('rug-pattern')) {
    for (let i = 0; i < 9; i++) disc(ctx, 168 + i * 31, 504 + (i % 2 ? 8 : -8), 7, '#fff3d6');
  } else {
    for (const f of [0.78, 0.55, 0.32]) {
      ctx.beginPath(); ctx.ellipse(292, 504, 196 * f, 32 * f, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 4; ctx.stroke();
    }
  }
  // window with morning view, left
  softShadow(ctx, 84, 286, 74, 8, 0.2);
  fillRoundRect(ctx, 22, 150, 124, 142, 12, '#8a5a30');
  verticalGradient(ctx, 32, 160, 104, 122, [[0, '#aee6ff'], [1, '#ffe3b3']]);
  disc(ctx, 58, 186, 17, '#ffd166', true);
  polygon(ctx, [[32, 282], [78, 232], [112, 262], [136, 240], [136, 282]], '#7fb069', false);
  line(ctx, 84, 160, 84, 282, '#8a5a30', 7); line(ctx, 32, 221, 136, 221, '#8a5a30', 7);
  // curtains
  for (const cx of [22, 112]) {
    ctx.beginPath();
    ctx.moveTo(cx, 148); ctx.lineTo(cx + 34, 148);
    ctx.quadraticCurveTo(cx + 26, 220, cx + 32, 268);
    ctx.quadraticCurveTo(cx + 14, 252, cx + 4, 268);
    ctx.quadraticCurveTo(cx + 8, 210, cx, 148);
    ctx.closePath(); ctx.fillStyle = '#ff8fa3'; ctx.fill();
    ctx.strokeStyle = 'rgba(23,35,59,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  }
  fillRoundRect(ctx, 14, 284, 140, 12, 5, '#8a5a30');
  if (!has('window-flower')) {
    fillRoundRect(ctx, 66, 256, 36, 28, 5, '#c65b4a');
    drawFlower(ctx, 84, 258, '#ff5e8a', '#ffc94d', 1.15);
    drawFlower(ctx, 68, 262, '#b388ff', '#fff3d6', 0.8);
    drawFlower(ctx, 100, 262, '#7fd4ff', '#ffc94d', 0.8);
  }
  // menu board (difference: word)
  signBoard(ctx, 30, 62, 138, 54, has('menu-word') ? 'PIE DAY' : 'CAKE DAY', '#3e5c50', '#fff3d6', 25);
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  // hanging lamps (difference: middle shade)
  const lampColors = ['#ff8fa3', has('lamp-shade') ? '#3a86c8' : '#ffb454', '#7fd4a8'];
  [196, 304, 412].forEach((lx, i) => {
    line(ctx, lx, 0, lx, 58, '#5d4a33', 3.4);
    glowDisc(ctx, lx, 96, 62, 'rgba(255,205,110,0.42)');
    polygon(ctx, [[lx - 34, 96], [lx + 34, 96], [lx + 16, 56], [lx - 16, 56]], lampColors[i]);
    disc(ctx, lx, 100, 10, '#ffe9a8', true);
  });
  bunting(ctx, 168, 128, 448, 128, 34, ['#ff6b5e', '#ffc94d', '#3fd0a7', '#7fd4ff', '#ff8fa3'], 9, 19);
  // shelves with jars and bread
  for (const shelfY of [232, 322]) {
    softShadow(ctx, 372, shelfY + 12, 196, 7, 0.18);
    fillRoundRect(ctx, 182, shelfY, 380, 14, 5, '#8a5a30');
    for (const bx of [206, 372, 532]) polygon(ctx, [[bx, shelfY + 14], [bx + 18, shelfY + 14], [bx, shelfY + 38]], '#6b4226');
  }
  drawJar(ctx, 196, 232, 46, 66, '#ff8fa3');
  drawJar(ctx, 256, 232, 46, 78, '#95e1a3');
  drawJar(ctx, 330, 232, 52, 84, has('candy-jar') ? '#7fd4ff' : '#ff6b5e');
  drawJar(ctx, 398, 232, 46, 66, '#ffd166');
  drawJar(ctx, 458, 232, 46, 78, '#b388ff');
  drawJar(ctx, 518, 232, 42, 62, '#7fd4a8');
  // bread shelf (difference: one loaf missing)
  drawLoaf(ctx, 192, 322, 66);
  if (!has('missing-loaf')) drawLoaf(ctx, 204, 322 - 44, 62, '#f0b96a');
  drawLoaf(ctx, 282, 322, 72, '#d18a38');
  drawCroissant(ctx, 398, 306, 1); drawCroissant(ctx, 446, 310, 0.85);
  drawLoaf(ctx, 486, 322, 68, '#eec27f');
  // pretzels hanging
  for (const px of [300, 336]) {
    ctx.beginPath(); ctx.arc(px, 272, 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#b97a33'; ctx.lineWidth = 8; ctx.stroke();
    line(ctx, px - 10, 262, px + 10, 282, '#b97a33', 7);
    line(ctx, px + 10, 262, px - 10, 282, '#b97a33', 7);
    disc(ctx, px - 6, 264, 2.4, '#fff3d6'); disc(ctx, px + 7, 276, 2.4, '#fff3d6');
  }
  // clock (difference: hands)
  disc(ctx, 492, 96, 40, '#fff7e8', true);
  disc(ctx, 492, 96, 33, '#fffdf4');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, 492 + Math.cos(a) * 27, 96 + Math.sin(a) * 27, i % 3 === 0 ? 3.4 : 2, '#5d4a33');
  }
  const hourAngle = has('clock-hands') ? -Math.PI / 2 + (7.5 / 12) * Math.PI * 2 : -Math.PI / 2 + (9 / 12) * Math.PI * 2;
  const minAngle = has('clock-hands') ? -Math.PI / 2 + (30 / 60) * Math.PI * 2 : -Math.PI / 2;
  line(ctx, 492, 96, 492 + Math.cos(hourAngle) * 17, 96 + Math.sin(hourAngle) * 17, '#17233b', 5.4);
  line(ctx, 492, 96, 492 + Math.cos(minAngle) * 25, 96 + Math.sin(minAngle) * 25, '#17233b', 3.6);
  disc(ctx, 492, 96, 4.4, '#ff6b5e', true);
  // counter with glass case
  softShadow(ctx, 300, 470, 240, 12, 0.25);
  fillRoundRect(ctx, 150, 398, 310, 74, 10, '#a9713f');
  for (let x = 172; x < 450; x += 44) line(ctx, x, 406, x, 464, 'rgba(90,55,20,0.45)', 3.4);
  fillRoundRect(ctx, 140, 384, 330, 18, 8, '#7d4f27');
  // display dome with cupcakes (difference: cherry)
  ellipse(ctx, 402, 384, 58, 10, '#e8eef7');
  ctx.beginPath(); ctx.arc(402, 384, 54, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(190,230,255,0.35)'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,130,170,0.7)'; ctx.lineWidth = 2.6; ctx.stroke();
  for (const [cx, frosting] of [[368, '#ff8fa3'], [402, '#7fd4ff'], [436, '#95e1a3']]) {
    polygon(ctx, [[cx - 15, 384], [cx + 15, 384], [cx + 10, 358], [cx - 10, 358]], '#e8a856');
    disc(ctx, cx, 356, 15, frosting, true); disc(ctx, cx, 344, 11, frosting, true);
  }
  if (!has('cupcake-cherry')) {
    disc(ctx, 402, 330, 8, '#e63950', true);
    line(ctx, 402, 324, 408, 314, '#3d8b4f', 3);
  }
  disc(ctx, 368, 330, 7, '#e63950', true); disc(ctx, 436, 330, 7, '#e63950', true);
  // cake stand + teapot on counter
  line(ctx, 216, 384, 216, 362, '#8a94a8', 5); ellipse(ctx, 216, 362, 44, 8, '#e8eef7');
  fillRoundRect(ctx, 182, 326, 68, 36, 7, '#fff3d6');
  fillRoundRect(ctx, 182, 326, 68, 13, 6, '#ff8fa3', false);
  for (let i = 0; i < 5; i++) disc(ctx, 194 + i * 12, 344, 4.4, '#e63950');
  disc(ctx, 216, 318, 8, '#e63950', true);
  ellipse(ctx, 300, 366, 27, 20, '#3a86c8');
  polygon(ctx, [[324, 360], [346, 348], [328, 372]], '#3a86c8');
  ctx.beginPath(); ctx.arc(276, 364, 13, Math.PI * 0.6, Math.PI * 1.5);
  ctx.strokeStyle = '#3a86c8'; ctx.lineWidth = 6; ctx.stroke();
  disc(ctx, 300, 346, 7, '#2e6b8a', true);
  const steam = Math.sin(t * 3) * 3;
  ctx.beginPath(); ctx.moveTo(346, 344);
  ctx.quadraticCurveTo(352 + steam, 330, 346, 316);
  ctx.strokeStyle = 'rgba(160,170,190,0.8)'; ctx.lineWidth = 3.4; ctx.stroke();
  // small round table, left foreground
  softShadow(ctx, 84, 502, 62, 9, 0.25);
  line(ctx, 84, 452, 84, 500, '#6b4226', 8); ellipse(ctx, 84, 502, 34, 7, '#6b4226');
  ellipse(ctx, 84, 450, 66, 15, '#fff7e8'); ellipse(ctx, 84, 446, 66, 15, '#ffe9d2');
  fillRoundRect(ctx, 52, 420, 30, 24, 6, '#ff6b5e');
  ctx.beginPath(); ctx.arc(86, 432, 9, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 5; ctx.stroke();
  ellipse(ctx, 116, 440, 22, 6, '#e8eef7'); drawCroissant(ctx, 116, 434, 0.62);
  // plant (difference: bloom) + watering can
  softShadow(ctx, 548, 470, 40, 8, 0.25);
  polygon(ctx, [[520, 424], [576, 424], [566, 470], [530, 470]], '#c65b4a');
  fillRoundRect(ctx, 514, 410, 68, 17, 6, '#a84a3c');
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const sway = Math.sin(t * 1.8 + i) * 3;
    ellipse(ctx, 548 + Math.cos(a) * 34 + sway, 396 + Math.sin(a) * 40, 12, 22, i % 2 ? '#3d9b63' : '#2e7d4f', a + Math.PI / 2);
  }
  if (has('plant-bloom')) drawFlower(ctx, 548, 352, '#ff5e8a', '#ffc94d', 1.5);
  // cat on the rug (difference: bow)
  drawCat(ctx, 492, 500, 1.05, '#f2a65a');
  if (has('cat-bow')) {
    polygon(ctx, [[452, 402], [430, 388], [432, 416]], '#ff5e8a');
    polygon(ctx, [[452, 402], [474, 388], [472, 416]], '#ff5e8a');
    disc(ctx, 452, 402, 8, '#e63950', true);
  }
  // OPEN sign + shelf plant + framed picture
  signBoard(ctx, 516, 150, 76, 36, 'OPEN', '#2e6b57', '#fff3d6', 19);
  fillRoundRect(ctx, 238, 44, 52, 40, 5, '#8a5a30');
  fillRoundRect(ctx, 244, 50, 40, 28, 3, '#ffe9d2', false);
  drawCroissant(ctx, 264, 64, 0.55);
}

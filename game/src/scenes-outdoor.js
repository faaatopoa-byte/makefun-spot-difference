// Scenes 3 & 5 — Autumn Park and Mountain Cabin.
import {
  verticalGradient, disc, ellipse, softShadow, glowDisc, line, polygon,
  fillRoundRect, drawCloud, drawBird, drawTree, drawPineTree, drawFlower,
  speckleTexture, drawGrassTufts, signBoard, drawStar,
} from './paint-kit.js';
import { scatter01 } from './random.js';

export const PARK_DIFFERENCES = [
  { id: 'kite-pattern', x: 448, y: 96, label: 'The kite pattern changes' },
  { id: 'extra-duck', x: 356, y: 442, label: 'An extra duck joins the pond' },
  { id: 'bench-book', x: 148, y: 386, label: 'The book on the bench changes colour' },
  { id: 'lamp-glow', x: 532, y: 286, label: 'The park lamp lights up' },
  { id: 'bike-flowers', x: 486, y: 428, label: 'The bicycle basket loses its flowers' },
  { id: 'tree-fruit', x: 104, y: 226, label: 'The tree fruit changes colour' },
  { id: 'bridge-flag', x: 322, y: 332, label: 'The bridge flag changes colour' },
  { id: 'squirrel', x: 222, y: 330, label: 'A squirrel appears on the path' },
  { id: 'blanket-pattern', x: 428, y: 496, label: 'The picnic blanket pattern changes' },
  { id: 'mushrooms', x: 64, y: 474, label: 'A third mushroom sprouts' },
];

function drawDuck(ctx, x, y, scale, t, phase = 0) {
  const bob = Math.sin(t * 2.2 + phase) * 2.4;
  ellipse(ctx, x, y + 12 * scale + bob, 30 * scale, 6 * scale, 'rgba(255,255,255,0.45)');
  ellipse(ctx, x, y + bob, 26 * scale, 16 * scale, '#fff7e8');
  polygon(ctx, [[x - 22 * scale, y - 4 * scale + bob], [x - 38 * scale, y - 16 * scale + bob], [x - 30 * scale, y + 6 * scale + bob]], '#f2e3c2');
  disc(ctx, x + 22 * scale, y - 16 * scale + bob, 13 * scale, '#3d9b63', true);
  polygon(ctx, [[x + 33 * scale, y - 18 * scale + bob], [x + 48 * scale, y - 13 * scale + bob], [x + 33 * scale, y - 9 * scale + bob]], '#ffb454', false);
  disc(ctx, x + 26 * scale, y - 19 * scale + bob, 3 * scale, '#17233b');
  ellipse(ctx, x - 2 * scale, y - 2 * scale + bob, 15 * scale, 9 * scale, '#e8d9b8', -0.3);
}

export function drawParkScene(ctx, active, t) {
  const has = (id) => active.has(id);
  verticalGradient(ctx, 0, 0, 608, 340, [[0, '#8fd8f2'], [0.55, '#cdeffb'], [1, '#ffe9c4']]);
  glowDisc(ctx, 540, 66, 70, 'rgba(255,205,90,0.5)');
  disc(ctx, 540, 66, 32, '#ffd166', true);
  drawCloud(ctx, 60, 58, 0.75); drawCloud(ctx, 300, 40, 0.55, 'rgba(255,255,255,0.88)');
  drawBird(ctx, 196, 92, 0.85, '#2b3a5e', t * 6);
  drawBird(ctx, 240, 120, 0.65, '#3a4a6e', t * 6 + 2);
  // distant treeline
  for (let i = 0; i < 9; i++) {
    const tx = 20 + i * 72;
    const colors = ['#e07a3f', '#d95f4b', '#e8a856', '#c96a4a'];
    disc(ctx, tx, 318 - scatter01(i, 3) * 26, 44, colors[i % 4]);
    fillRoundRect(ctx, tx - 5, 318, 10, 34, 4, '#7a4a2b', false);
  }
  // grass
  verticalGradient(ctx, 0, 336, 608, 204, [[0, '#8fbf6a'], [0.5, '#6fa653'], [1, '#55853f']]);
  speckleTexture(ctx, 0, 340, 608, 196, 150, 'rgba(255,240,190,0.22)', 31, 2.4);
  drawGrassTufts(ctx, 8, 452, 590, 42, '#4c7a38', 12);
  // winding path
  ctx.beginPath();
  ctx.moveTo(238, 540); ctx.quadraticCurveTo(268, 448, 300, 396);
  ctx.quadraticCurveTo(322, 360, 316, 336); ctx.lineTo(372, 336);
  ctx.quadraticCurveTo(376, 380, 352, 424); ctx.quadraticCurveTo(330, 476, 344, 540);
  ctx.closePath(); ctx.fillStyle = '#ecd9ae'; ctx.fill();
  speckleTexture(ctx, 250, 350, 110, 186, 60, 'rgba(160,120,70,0.35)', 44, 2.6);
  // big autumn trees (difference: fruit colour on the left tree)
  drawTree(ctx, 104, 404, 236, '#e07a3f');
  drawTree(ctx, 212, 386, 168, '#d95f4b');
  const fruit = has('tree-fruit') ? '#7fd4ff' : '#e63950';
  for (let i = 0; i < 10; i++) {
    const a = scatter01(i, 61) * Math.PI * 2, d = 26 + scatter01(i, 62) * 58;
    disc(ctx, 104 + Math.cos(a) * d, 404 - 170 + Math.sin(a) * d * 0.78, 7.5, fruit, true);
  }
  // falling leaves, identical phase in both panels
  for (let i = 0; i < 18; i++) {
    const fall = ((t * 26 + i * 67) % 300);
    const lx = 30 + scatter01(i, 71) * 548 + Math.sin(t * 2 + i * 2.1) * 14;
    const ly = 150 + fall;
    ellipse(ctx, lx, ly, 8, 5, ['#ff8c42', '#e63950', '#ffc94d'][i % 3], t * 2 + i);
  }
  // kite (difference: pattern)
  const kiteSway = Math.sin(t * 1.7) * 10;
  const kx = 448 + kiteSway, ky = 96 + Math.cos(t * 2.1) * 7;
  ctx.beginPath(); ctx.moveTo(486, 392);
  ctx.quadraticCurveTo(470, 260, kx, ky + 44);
  ctx.strokeStyle = 'rgba(23,35,59,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  polygon(ctx, [[kx, ky - 48], [kx + 38, ky], [kx, ky + 52], [kx - 38, ky]], has('kite-pattern') ? '#3a86c8' : '#ff6b5e');
  if (has('kite-pattern')) {
    polygon(ctx, [[kx, ky - 48], [kx + 38, ky], [kx, ky]], '#ffd166', false);
    polygon(ctx, [[kx, ky], [kx - 38, ky], [kx, ky + 52]], '#ff8fa3', false);
  } else {
    disc(ctx, kx, ky, 15, '#ffd166', true); disc(ctx, kx, ky, 7, '#fff7e8');
  }
  line(ctx, kx - 38, ky, kx + 38, ky, 'rgba(23,35,59,0.5)', 2.4);
  line(ctx, kx, ky - 48, kx, ky + 52, 'rgba(23,35,59,0.5)', 2.4);
  for (let i = 0; i < 4; i++) {
    const ty = ky + 58 + i * 22, tx = kx + Math.sin(t * 3 + i * 1.4) * 12;
    polygon(ctx, [[tx - 11, ty], [tx + 11, ty], [tx, ty + 13]], ['#ffc94d', '#3fd0a7', '#ff8fa3', '#7fd4ff'][i]);
  }
  // pond with bridge
  softShadow(ctx, 322, 470, 178, 44, 0.2);
  ellipse(ctx, 322, 456, 178, 52, '#7fd4e8');
  ellipse(ctx, 322, 450, 162, 44, '#a8e6f5');
  for (let i = 0; i < 14; i++) {
    const wx = 190 + scatter01(i, 81) * 264, wy = 424 + scatter01(i, 82) * 58;
    ctx.beginPath(); ctx.arc(wx + Math.sin(t * 2 + i) * 4, wy, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  for (const [lx, ly] of [[218, 470], [420, 478], [268, 492]]) {
    ellipse(ctx, lx, ly, 17, 8, '#3d9b63');
    disc(ctx, lx + 6, ly - 5, 6, '#ff8fa3', true);
  }
  // arched bridge over the pond neck
  ctx.beginPath(); ctx.arc(322, 436, 86, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = '#a9713f'; ctx.lineWidth = 17; ctx.stroke();
  ctx.beginPath(); ctx.arc(322, 436, 104, Math.PI * 1.12, Math.PI * 1.88);
  ctx.strokeStyle = '#7d4f27'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.14 + i * 0.12);
    line(ctx, 322 + Math.cos(a) * 86, 436 + Math.sin(a) * 86, 322 + Math.cos(a) * 104, 436 + Math.sin(a) * 104, '#7d4f27', 5);
  }
  line(ctx, 322, 332, 322, 296, '#6b4226', 5);
  polygon(ctx, [[322, 296], [322, 318], [354, 307]], has('bridge-flag') ? '#3fd0a7' : '#ff6b5e');
  drawDuck(ctx, 258, 452, 0.95, t, 0);
  drawDuck(ctx, 300, 478, 0.55, t, 2);
  if (has('extra-duck')) drawDuck(ctx, 356, 442, 0.8, t, 4);
  // bench with a book (difference: book colour)
  softShadow(ctx, 128, 424, 86, 10, 0.25);
  for (const by of [362, 380]) fillRoundRect(ctx, 52, by, 152, 13, 6, '#9c6a36');
  fillRoundRect(ctx, 52, 398, 152, 14, 6, '#a9713f');
  for (const lx of [66, 186]) { fillRoundRect(ctx, lx, 352, 11, 66, 5, '#33415e'); }
  fillRoundRect(ctx, 128, 378, 40, 12, 3, has('bench-book') ? '#9b5de5' : '#2e8b6e');
  fillRoundRect(ctx, 132, 374, 34, 7, 3, '#fff7e8', false);
  line(ctx, 148, 374, 148, 390, 'rgba(23,35,59,0.5)', 2.4);
  // lamp post (difference: lit)
  softShadow(ctx, 532, 446, 30, 7, 0.25);
  line(ctx, 532, 444, 532, 306, '#33415e', 8);
  fillRoundRect(ctx, 516, 436, 32, 12, 5, '#33415e');
  if (has('lamp-glow')) glowDisc(ctx, 532, 286, 58, 'rgba(255,210,110,0.65)');
  disc(ctx, 532, 286, 21, has('lamp-glow') ? '#ffe9a8' : '#dfe9f5', true);
  polygon(ctx, [[506, 270], [558, 270], [532, 244]], '#33415e');
  disc(ctx, 532, 240, 6, '#ffc94d', true);
  // bicycle with flower basket (difference: flowers)
  softShadow(ctx, 500, 492, 76, 9, 0.25);
  for (const wx of [452, 540]) {
    ctx.beginPath(); ctx.arc(wx, 462, 29, 0, Math.PI * 2);
    ctx.strokeStyle = '#33415e'; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, wx, 462, wx + Math.cos(a) * 27, 462 + Math.sin(a) * 27, 'rgba(51,65,94,0.55)', 2.2);
    }
    disc(ctx, wx, 462, 5, '#8a94a8', true);
  }
  line(ctx, 452, 462, 492, 424, '#d95f4b', 6); line(ctx, 492, 424, 540, 462, '#d95f4b', 6);
  line(ctx, 452, 462, 500, 462, '#d95f4b', 6); line(ctx, 492, 424, 500, 462, '#d95f4b', 6);
  line(ctx, 540, 462, 528, 418, '#33415e', 5);
  ctx.beginPath(); ctx.arc(528, 414, 13, Math.PI, Math.PI * 1.9);
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 5; ctx.stroke();
  fillRoundRect(ctx, 470, 410, 34, 10, 5, '#6b4226');
  polygon(ctx, [[468, 424], [504, 424], [498, 452], [474, 452]], '#c98d4e');
  line(ctx, 470, 436, 502, 436, 'rgba(90,55,20,0.6)', 3);
  if (!has('bike-flowers')) {
    drawFlower(ctx, 478, 428, '#ff5e8a', '#ffc94d', 0.9);
    drawFlower(ctx, 494, 426, '#b388ff', '#fff3d6', 0.9);
    drawFlower(ctx, 486, 420, '#ffd166', '#ff8c42', 0.8);
  }
  // picnic blanket (difference: pattern) + basket
  softShadow(ctx, 428, 512, 92, 16, 0.22);
  polygon(ctx, [[348, 482], [508, 482], [528, 524], [330, 524]], '#ff8fa3');
  ctx.save();
  ctx.beginPath(); ctx.moveTo(348, 482); ctx.lineTo(508, 482); ctx.lineTo(528, 524); ctx.lineTo(330, 524); ctx.closePath(); ctx.clip();
  if (has('blanket-pattern')) {
    for (let i = 0; i < 14; i++) disc(ctx, 356 + (i % 7) * 24, 492 + Math.floor(i / 7) * 20, 6.5, '#fff7e8');
  } else {
    for (let x = 348; x < 530; x += 26) fillRoundRect(ctx, x, 478, 13, 50, 0, 'rgba(255,247,232,0.85)', false);
    for (let y = 482; y < 528; y += 16) fillRoundRect(ctx, 326, y, 206, 8, 0, 'rgba(255,247,232,0.55)', false);
  }
  ctx.restore();
  fillRoundRect(ctx, 386, 462, 56, 34, 7, '#c98d4e');
  ctx.beginPath(); ctx.arc(414, 462, 26, Math.PI, 0);
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 6; ctx.stroke();
  fillRoundRect(ctx, 382, 456, 64, 12, 6, '#a9713f');
  disc(ctx, 470, 502, 15, '#fff7e8', true); disc(ctx, 470, 502, 8, '#ffd166');
  disc(ctx, 502, 494, 7, '#e63950', true);
  // mushrooms (difference: a third)
  const mushroom = (x, y, s) => {
    fillRoundRect(ctx, x - 6 * s, y - 16 * s, 12 * s, 16 * s, 5, '#fff3d6');
    ctx.beginPath(); ctx.arc(x, y - 14 * s, 17 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#e63950'; ctx.fill();
    ctx.strokeStyle = 'rgba(23,35,59,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, x - 7 * s, y - 22 * s, 3.4 * s, '#fff7e8'); disc(ctx, x + 6 * s, y - 26 * s, 2.8 * s, '#fff7e8');
  };
  mushroom(46, 492, 1); mushroom(84, 498, 0.72);
  if (has('mushrooms')) mushroom(64, 474, 0.9);
  // squirrel (difference: appears)
  if (has('squirrel')) {
    const sx = 222, sy = 344;
    ctx.beginPath(); ctx.moveTo(sx + 12, sy - 8);
    ctx.quadraticCurveTo(sx + 38, sy - 34, sx + 24, sy - 58);
    ctx.strokeStyle = '#b96a35'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
    ellipse(ctx, sx, sy - 18, 19, 22, '#d98a4a');
    disc(ctx, sx - 8, sy - 44, 14, '#d98a4a', true);
    polygon(ctx, [[sx - 19, sy - 53], [sx - 17, sy - 70], [sx - 8, sy - 56]], '#b96a35');
    polygon(ctx, [[sx - 4, sy - 56], [sx + 2, sy - 70], [sx + 5, sy - 52]], '#b96a35');
    disc(ctx, sx - 13, sy - 46, 3.2, '#17233b');
    ellipse(ctx, sx - 20, sy - 38, 6, 4.4, '#fff3d6');
    ellipse(ctx, sx - 14, sy - 20, 8, 6, '#8a5a30'); // held acorn
    disc(ctx, sx - 14, sy - 26, 5, '#6b4226', true);
    ellipse(ctx, sx - 10, sy - 2, 11, 6, '#b96a35'); ellipse(ctx, sx + 12, sy - 2, 11, 6, '#b96a35');
  }
  drawFlower(ctx, 36, 446, '#ff5e8a', '#ffc94d', 1);
  drawFlower(ctx, 574, 500, '#b388ff', '#fff3d6', 1);
  drawFlower(ctx, 160, 512, '#ffd166', '#ff8c42', 0.9);
}

export const CABIN_DIFFERENCES = [
  { id: 'smoke-rings', x: 196, y: 150, label: 'The chimney smoke changes shape' },
  { id: 'deer-scarf', x: 470, y: 356, label: 'The deer gains a scarf' },
  { id: 'sled-colour', x: 118, y: 462, label: 'The sled changes colour' },
  { id: 'woodpile-log', x: 316, y: 404, label: 'A log vanishes from the pile' },
  { id: 'cabin-window', x: 128, y: 330, label: 'A cabin window goes dark' },
  { id: 'aurora-band', x: 330, y: 84, label: 'An aurora band vanishes' },
  { id: 'snowman-hat', x: 520, y: 448, label: 'The snowman loses its hat' },
  { id: 'lake-fish', x: 408, y: 492, label: 'A fish appears under the ice' },
  { id: 'pine-star', x: 566, y: 250, label: 'The tall pine gains a star' },
  { id: 'door-wreath', x: 224, y: 366, label: 'The door wreath bow changes colour' },
];

export function drawCabinScene(ctx, active, t) {
  const has = (id) => active.has(id);
  verticalGradient(ctx, 0, 0, 608, 360, [[0, '#1d2a52'], [0.5, '#3a4a7d'], [0.82, '#8a6a9e'], [1, '#e8a37c']]);
  for (let i = 0; i < 70; i++) {
    const sx = scatter01(i, 91) * 600 + 4, sy = scatter01(i, 92) * 210 + 6;
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9);
    disc(ctx, sx, sy, 1.4 + tw * 1.6, `rgba(255,246,207,${0.45 + tw * 0.55})`);
  }
  // aurora ribbons (difference: middle band)
  const aurora = (baseY, color, phase) => {
    ctx.beginPath();
    for (let x = 0; x <= 608; x += 16) {
      const y = baseY + Math.sin(x / 90 + phase + t * 0.4) * 16;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = 608; x >= 0; x -= 16) {
      const y = baseY + 44 + Math.sin(x / 90 + phase + t * 0.4) * 16;
      ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  aurora(36, 'rgba(63,208,167,0.30)', 0);
  if (!has('aurora-band')) aurora(84, 'rgba(127,212,255,0.34)', 2.2);
  aurora(128, 'rgba(179,136,255,0.22)', 4.1);
  // moon
  glowDisc(ctx, 84, 76, 62, 'rgba(255,243,200,0.4)');
  disc(ctx, 84, 76, 30, '#fff3d6', true);
  disc(ctx, 74, 66, 6, '#e8d9ae'); disc(ctx, 94, 86, 4.4, '#e8d9ae'); disc(ctx, 92, 62, 3.4, '#e8d9ae');
  // snowy mountains
  polygon(ctx, [[-20, 360], [120, 196], [250, 360]], '#5a6b96');
  polygon(ctx, [[82, 244], [120, 196], [160, 246], [138, 232], [120, 248], [102, 230]], '#ffffff', false);
  polygon(ctx, [[330, 360], [470, 214], [628, 360]], '#4a5a86');
  polygon(ctx, [[434, 258], [470, 214], [508, 260], [488, 246], [470, 262], [452, 244]], '#ffffff', false);
  polygon(ctx, [[170, 360], [300, 248], [430, 360]], '#6678a6');
  polygon(ctx, [[268, 282], [300, 248], [334, 284], [316, 270], [300, 286], [284, 268]], '#ffffff', false);
  // snow ground
  verticalGradient(ctx, 0, 348, 608, 192, [[0, '#eef5ff'], [1, '#c9dcf5']]);
  ellipse(ctx, 130, 420, 190, 42, 'rgba(255,255,255,0.75)');
  ellipse(ctx, 500, 400, 170, 36, 'rgba(255,255,255,0.6)');
  speckleTexture(ctx, 0, 356, 608, 180, 110, 'rgba(255,255,255,0.9)', 95, 2);
  // frozen lake, foreground right
  softShadow(ctx, 420, 502, 168, 30, 0.16);
  ellipse(ctx, 420, 496, 168, 34, '#a8d8f0');
  ellipse(ctx, 420, 492, 150, 27, '#c4e8fa');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.6;
  for (const [x1, y1, x2, y2] of [[330, 486, 392, 500], [392, 500, 452, 488], [452, 488, 510, 502], [392, 500, 404, 518]]) {
    line(ctx, x1, y1, x2, y2, 'rgba(255,255,255,0.85)', 2.6);
  }
  if (has('lake-fish')) {
    ctx.save(); ctx.translate(408, 492); ctx.rotate(0.12);
    ellipse(ctx, 0, 0, 27, 12, 'rgba(58,110,168,0.85)');
    polygon(ctx, [[-24, 0], [-42, -13], [-42, 13]], 'rgba(58,110,168,0.85)', false);
    disc(ctx, 14, -3, 4, '#ffffff');
    ctx.restore();
  }
  // pine forest edges (difference: star on the tall pine)
  drawPineTree(ctx, 36, 430, 190, '#2e6b57', true);
  drawPineTree(ctx, 566, 438, 216, '#27604e', true);
  drawPineTree(ctx, 512, 412, 140, '#2e6b57', true);
  drawPineTree(ctx, 386, 396, 118, '#35755e', true);
  if (has('pine-star')) {
    glowDisc(ctx, 566, 250, 36, 'rgba(255,220,120,0.6)');
    drawStar(ctx, 566, 250, 19, '#ffc94d');
  }
  // cabin
  softShadow(ctx, 196, 444, 150, 14, 0.25);
  fillRoundRect(ctx, 84, 300, 224, 140, 8, '#8a5a36');
  for (let y = 318; y < 440; y += 20) line(ctx, 88, y, 304, y, 'rgba(70,42,18,0.5)', 3.4);
  polygon(ctx, [[64, 308], [328, 308], [196, 214]], '#6b4226');
  polygon(ctx, [[64, 308], [328, 308], [300, 286], [92, 286]], '#ffffff', false);
  polygon(ctx, [[150, 248], [196, 214], [242, 248], [220, 236], [196, 252], [172, 236]], '#ffffff', false);
  // chimney + smoke (difference: rings vs puffs)
  fillRoundRect(ctx, 252, 196, 34, 62, 4, '#9c5a4a');
  for (let y = 210; y < 254; y += 15) line(ctx, 254, y, 284, y, 'rgba(90,45,35,0.55)', 3);
  fillRoundRect(ctx, 246, 188, 46, 13, 4, '#ffffff');
  if (has('smoke-rings')) {
    for (let i = 0; i < 3; i++) {
      const ry = 168 - i * 30 - Math.sin(t * 2 + i) * 3;
      ctx.beginPath(); ctx.ellipse(269 + i * 12, ry, 17 + i * 7, 10 + i * 4, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(240,246,255,0.95)'; ctx.lineWidth = 7; ctx.stroke();
    }
  } else {
    for (let i = 0; i < 4; i++) {
      const py = 172 - i * 26 - Math.sin(t * 2 + i * 1.6) * 3;
      disc(ctx, 269 + i * 13, py, 13 + i * 5, 'rgba(240,246,255,0.92)');
    }
  }
  // windows (difference: left window dark) + door with wreath
  const windowGlow = (x, lit) => {
    if (lit) glowDisc(ctx, x + 24, 348, 46, 'rgba(255,205,110,0.5)');
    fillRoundRect(ctx, x, 322, 48, 52, 6, lit ? '#ffe9a8' : '#33415e');
    line(ctx, x + 24, 322, x + 24, 374, '#6b4226', 4);
    line(ctx, x, 348, x + 48, 348, '#6b4226', 4);
    fillRoundRect(ctx, x - 4, 374, 56, 9, 4, '#ffffff');
  };
  windowGlow(104, !has('cabin-window'));
  windowGlow(252, true);
  fillRoundRect(ctx, 196, 330, 56, 110, 9, '#5d3a1f');
  disc(ctx, 240, 388, 4.6, '#ffc94d');
  ctx.beginPath(); ctx.arc(224, 366, 21, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 11; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    disc(ctx, 224 + Math.cos(a) * 21, 366 + Math.sin(a) * 21, 4.4, '#e63950');
  }
  const bow = has('door-wreath') ? '#3a86c8' : '#e63950';
  polygon(ctx, [[224, 388], [204, 376], [206, 400]], bow);
  polygon(ctx, [[224, 388], [244, 376], [242, 400]], bow);
  disc(ctx, 224, 388, 6.4, bow, true);
  // string lights along the eaves
  for (let i = 0; i < 9; i++) {
    const lx = 84 + i * 28, ly = 316 + Math.sin(i / 8 * Math.PI) * 9;
    glowDisc(ctx, lx, ly + 8, 16, 'rgba(255,205,110,0.4)');
    disc(ctx, lx, ly + 8, 5.6, ['#ffd166', '#ff8fa3', '#7fd4ff'][i % 3], true);
  }
  signBoard(ctx, 118, 396, 92, 34, 'CABIN', '#5d3a1f', '#ffe9c4', 19);
  // woodpile (difference: top log missing)
  softShadow(ctx, 338, 442, 52, 9, 0.22);
  const log = (x, y) => {
    disc(ctx, x, y, 15, '#c98d4e', true);
    disc(ctx, x, y, 9, '#e0b878'); disc(ctx, x, y, 4, '#b97a33');
  };
  log(306, 426); log(338, 426); log(370, 426);
  log(322, 400); log(354, 400);
  if (!has('woodpile-log')) log(316, 376);
  log(352, 376);
  // sled (difference: colour)
  softShadow(ctx, 118, 492, 74, 10, 0.22);
  const sled = has('sled-colour') ? '#3a86c8' : '#e63950';
  for (let i = 0; i < 4; i++) fillRoundRect(ctx, 58, 448 + i * 11, 122, 8, 4, sled);
  ctx.beginPath(); ctx.moveTo(48, 496); ctx.lineTo(196, 496);
  ctx.quadraticCurveTo(218, 494, 216, 474);
  ctx.strokeStyle = '#8a94a8'; ctx.lineWidth = 6; ctx.stroke();
  for (const lx of [76, 160]) line(ctx, lx, 486, lx, 496, '#8a94a8', 6);
  ctx.beginPath(); ctx.moveTo(180, 452); ctx.quadraticCurveTo(214, 462, 228, 488);
  ctx.strokeStyle = '#d9b380'; ctx.lineWidth = 4.4; ctx.stroke();
  // deer (difference: scarf)
  const dx = 470, dy = 404;
  softShadow(ctx, dx, dy + 42, 62, 9, 0.22);
  for (const [lx, bend] of [[-34, 4], [-16, -4], [26, 4], [42, -4]]) {
    line(ctx, dx + lx, dy + 8, dx + lx + bend, dy + 40, '#a9713f', 8);
    fillRoundRect(ctx, dx + lx + bend - 6, dy + 38, 13, 7, 3, '#6b4226', false);
  }
  ellipse(ctx, dx, dy - 8, 52, 30, '#c98a52', -0.06);
  ellipse(ctx, dx - 6, dy + 2, 34, 18, '#e8c39a', -0.06);
  for (const [ox, oy] of [[-26, -20], [-4, -26], [18, -18], [-16, -6], [8, -8]]) {
    disc(ctx, dx + ox, dy + oy, 5.4, 'rgba(255,247,232,0.9)');
  }
  polygon(ctx, [[dx - 50, dy - 18], [dx - 68, dy - 34], [dx - 44, dy - 2]], '#e8c39a');
  line(ctx, dx + 42, dy - 24, dx + 62, dy - 58, '#c98a52', 17);
  ellipse(ctx, dx + 72, dy - 66, 21, 15, '#d9a05e', 0.35);
  ellipse(ctx, dx + 90, dy - 58, 11, 8, '#e8c39a', 0.35);
  disc(ctx, dx + 98, dy - 60, 4.6, '#5d3a1f');
  disc(ctx, dx + 74, dy - 70, 4.2, '#17233b');
  ellipse(ctx, dx + 56, dy - 78, 12, 6, '#d9a05e', -0.7);
  // antlers
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dx + 64 + s * 6, dy - 80);
    ctx.quadraticCurveTo(dx + 56 + s * 16, dy - 104, dx + 48 + s * 22, dy - 122); ctx.stroke();
    line(ctx, dx + 58 + s * 13, dy - 98, dx + 44 + s * 20, dy - 106, '#8a6a42', 4);
    line(ctx, dx + 52 + s * 19, dy - 112, dx + 40 + s * 24, dy - 124, '#8a6a42', 4);
  }
  if (has('deer-scarf')) {
    fillRoundRect(ctx, dx + 38, dy - 52, 42, 15, 7, '#e63950');
    fillRoundRect(ctx, dx + 64, dy - 40, 14, 34, 6, '#e63950');
    line(ctx, dx + 64, dy - 16, dx + 78, dy - 16, '#fff3d6', 4);
    line(ctx, dx + 44, dy - 52, dx + 44, dy - 37, '#fff3d6', 4);
    line(ctx, dx + 58, dy - 52, dx + 58, dy - 37, '#fff3d6', 4);
  }
  // snowman (difference: hat)
  softShadow(ctx, 520, 500, 48, 9, 0.2);
  disc(ctx, 520, 478, 30, '#ffffff', true);
  disc(ctx, 520, 432, 22, '#ffffff', true);
  disc(ctx, 520, 398, 16, '#ffffff', true);
  disc(ctx, 514, 394, 3, '#17233b'); disc(ctx, 526, 394, 3, '#17233b');
  polygon(ctx, [[520, 398], [520, 406], [542, 402]], '#ff8c42', false);
  for (const by of [426, 440, 470, 486]) disc(ctx, 520, by, 3.6, '#33415e');
  line(ctx, 500, 430, 468, 410, '#7a4a2b', 5);
  line(ctx, 540, 430, 570, 414, '#7a4a2b', 5);
  fillRoundRect(ctx, 502, 410, 36, 11, 5, '#3a86c8');
  fillRoundRect(ctx, 524, 418, 13, 30, 5, '#3a86c8');
  if (!has('snowman-hat')) {
    fillRoundRect(ctx, 494, 382, 52, 9, 4, '#33415e');
    fillRoundRect(ctx, 504, 350, 32, 34, 5, '#33415e');
    fillRoundRect(ctx, 504, 374, 32, 9, 3, '#e63950', false);
  }
  // falling snow, identical phase
  for (let i = 0; i < 42; i++) {
    const fall = ((t * 34 + i * 53) % 540);
    const sx = scatter01(i, 101) * 608 + Math.sin(t * 1.6 + i * 2.4) * 10;
    disc(ctx, sx, fall, 2 + scatter01(i, 102) * 2.6, 'rgba(255,255,255,0.9)');
  }
}

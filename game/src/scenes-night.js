// Scenes 4 & 6 — Night Market (the cover scene) and Coral Reef.
import {
  verticalGradient, disc, ellipse, softShadow, glowDisc, line, polygon,
  fillRoundRect, drawCat, drawLantern, stringLights, speckleTexture,
  signBoard, drawStar, roundRectPath,
} from './paint-kit.js';
import { scatter01 } from './random.js';

export const MARKET_DIFFERENCES = [
  { id: 'grand-lantern', x: 304, y: 158, label: 'The grand lantern changes colour' },
  { id: 'awning-pattern', x: 108, y: 292, label: 'The left awning pattern changes' },
  { id: 'moon-bite', x: 532, y: 72, label: 'The moon becomes a crescent' },
  { id: 'roof-cat', x: 138, y: 196, label: 'The roof cat changes colour' },
  { id: 'stall-sign', x: 304, y: 322, label: 'The middle stall sign changes' },
  { id: 'fruit-pile', x: 486, y: 404, label: 'The fruit pile changes colour' },
  { id: 'bulb-colour', x: 196, y: 108, label: 'A string-light bulb changes colour' },
  { id: 'pinwheel', x: 548, y: 300, label: 'A pinwheel appears on the stall' },
  { id: 'steamer-stack', x: 176, y: 424, label: 'A steamer basket vanishes' },
  { id: 'balloon-bunch', x: 66, y: 352, label: 'A balloon changes colour' },
];

function drawStall(ctx, x, groundY, w, awningA, awningB, pattern, bodyColor) {
  softShadow(ctx, x + w / 2, groundY + 6, w * 0.58, 10, 0.35);
  fillRoundRect(ctx, x + 8, groundY - 118, w - 16, 118, 8, bodyColor);
  for (const px of [x + 12, x + w - 20]) fillRoundRect(ctx, px, groundY - 196, 9, 196, 4, '#6b4226');
  // counter
  fillRoundRect(ctx, x - 4, groundY - 92, w + 8, 16, 6, '#8a5a30');
  fillRoundRect(ctx, x + 2, groundY - 76, w - 4, 76, 6, '#7a4a2b');
  for (let px = x + 22; px < x + w - 10; px += 34) line(ctx, px, groundY - 70, px, groundY - 6, 'rgba(60,35,15,0.5)', 3.4);
  // scalloped awning
  const awY = groundY - 196;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 14, awY + 44);
  ctx.lineTo(x + 10, awY); ctx.lineTo(x + w - 10, awY); ctx.lineTo(x + w + 14, awY + 44);
  for (let sx = x + w + 14; sx > x - 14; sx -= 28) {
    ctx.arc(sx - 14, awY + 44, 14, 0, Math.PI, false);
  }
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = awningA; ctx.fillRect(x - 16, awY - 4, w + 32, 76);
  ctx.fillStyle = awningB;
  if (pattern === 'dots') {
    for (let i = 0; i < 22; i++) {
      disc(ctx, x + scatter01(i, x) * w, awY + 6 + scatter01(i, x + 5) * 52, 8, awningB);
    }
  } else {
    for (let sx = x - 10; sx < x + w + 16; sx += 36) {
      polygon(ctx, [[sx, awY + 66], [sx + 18, awY + 66], [sx + 30, awY - 4], [sx + 12, awY - 4]], awningB, false);
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x - 14, awY + 44); ctx.lineTo(x + 10, awY); ctx.lineTo(x + w - 10, awY); ctx.lineTo(x + w + 14, awY + 44);
  ctx.strokeStyle = 'rgba(15,20,40,0.65)'; ctx.lineWidth = 2.6; ctx.stroke();
}

function drawPerson(ctx, x, groundY, scale, coat, skin = '#f2c49b', hat = null) {
  softShadow(ctx, x, groundY + 4, 26 * scale, 6, 0.35);
  fillRoundRect(ctx, x - 17 * scale, groundY - 74 * scale, 34 * scale, 62 * scale, 13 * scale, coat);
  fillRoundRect(ctx, x - 15 * scale, groundY - 20 * scale, 12 * scale, 22 * scale, 5, '#33415e');
  fillRoundRect(ctx, x + 4 * scale, groundY - 20 * scale, 12 * scale, 22 * scale, 5, '#33415e');
  disc(ctx, x, groundY - 92 * scale, 17 * scale, skin, true);
  ctx.beginPath(); ctx.arc(x, groundY - 96 * scale, 17 * scale, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#3a2a20'; ctx.fill();
  if (hat) {
    ellipse(ctx, x, groundY - 104 * scale, 24 * scale, 7 * scale, hat);
    fillRoundRect(ctx, x - 14 * scale, groundY - 124 * scale, 28 * scale, 22 * scale, 7, hat);
  }
  disc(ctx, x - 6 * scale, groundY - 90 * scale, 2.4 * scale, '#17233b');
  disc(ctx, x + 6 * scale, groundY - 90 * scale, 2.4 * scale, '#17233b');
  ctx.beginPath(); ctx.arc(x, groundY - 84 * scale, 6 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2.2 * scale; ctx.stroke();
  ellipse(ctx, x - 12 * scale, groundY - 83 * scale, 5 * scale, 3.4 * scale, 'rgba(255,140,120,0.75)');
  ellipse(ctx, x + 12 * scale, groundY - 83 * scale, 5 * scale, 3.4 * scale, 'rgba(255,140,120,0.75)');
}

export function drawMarketScene(ctx, active, t) {
  const has = (id) => active.has(id);
  verticalGradient(ctx, 0, 0, 608, 430, [[0, '#131c3f'], [0.45, '#27356b'], [0.78, '#5a4478'], [1, '#8a5a72']]);
  for (let i = 0; i < 90; i++) {
    const sx = scatter01(i, 111) * 600 + 4, sy = scatter01(i, 112) * 240 + 4;
    const tw = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 2.3);
    disc(ctx, sx, sy, 1.2 + tw * 1.7, `rgba(255,246,207,${0.4 + tw * 0.6})`);
  }
  // moon (difference: crescent bite)
  glowDisc(ctx, 532, 72, 66, 'rgba(255,243,200,0.42)');
  disc(ctx, 532, 72, 31, '#fff3d6', true);
  disc(ctx, 521, 62, 6, '#e8d9ae'); disc(ctx, 543, 83, 4.6, '#e8d9ae');
  if (has('moon-bite')) disc(ctx, 552, 60, 26, '#1b2752');
  // rooftop silhouettes with lit windows
  const roofline = [[0, 252], [70, 218], [150, 240], [226, 206], [318, 236], [402, 212], [486, 240], [608, 222], [608, 300], [0, 300]];
  polygon(ctx, roofline, '#1c2447', false);
  for (let i = 0; i < 26; i++) {
    const wx = 14 + scatter01(i, 121) * 576, wy = 238 + scatter01(i, 122) * 46;
    fillRoundRect(ctx, wx, wy, 11, 14, 2, i % 3 ? 'rgba(255,217,140,0.95)' : 'rgba(140,170,220,0.7)', false);
  }
  // cat on the left roof (difference: fur colour)
  drawCat(ctx, 138, 238, 0.72, has('roof-cat') ? '#8a94b8' : '#f2a65a');
  // string lights, three swags (difference: one bulb colour, drawn over)
  stringLights(ctx, -6, 66, 300, 44, 58, 11, t);
  stringLights(ctx, 300, 44, 614, 70, 58, 11, t + 1);
  stringLights(ctx, -6, 150, 304, 128, 52, 11, t + 2);
  stringLights(ctx, 304, 128, 614, 152, 52, 11, t + 3);
  if (has('bulb-colour')) {
    glowDisc(ctx, 196, 108, 24, 'rgba(120,255,190,0.55)');
    disc(ctx, 196, 108, 9.5, '#2ee66b', true);
  }
  // hanging lanterns row
  const sway = Math.sin(t * 1.9) * 4;
  drawLantern(ctx, 86, 196, 21, '#ff8fa3', sway);
  drawLantern(ctx, 196, 178, 17, '#ffd166', -sway);
  drawLantern(ctx, 420, 180, 18, '#7fd4ff', sway * 0.8);
  drawLantern(ctx, 522, 198, 21, '#95e1a3', -sway);
  line(ctx, 86, 150, 86, 172, 'rgba(15,20,40,0.8)', 2.4);
  line(ctx, 522, 152, 522, 174, 'rgba(15,20,40,0.8)', 2.4);
  // grand centre lantern (difference: colour)
  line(ctx, 304, 96, 304, 118, 'rgba(15,20,40,0.85)', 3);
  drawLantern(ctx, 304, 158, 34, has('grand-lantern') ? '#3fd0a7' : '#ff5e5e', Math.sin(t * 1.6) * 3);
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,243,214,0.95)';
  ctx.fillText('福', 304 + Math.sin(t * 1.6) * 3, 160);
  // cobblestone ground
  verticalGradient(ctx, 0, 452, 608, 88, [[0, '#4a3f63'], [1, '#322a4a']]);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 13; i++) {
      const cx = 26 + i * 48 + (row % 2) * 24, cy = 466 + row * 20;
      ellipse(ctx, cx, cy, 21, 8, row % 2 ? 'rgba(255,220,190,0.13)' : 'rgba(255,220,190,0.08)');
    }
  }
  speckleTexture(ctx, 0, 456, 608, 80, 70, 'rgba(255,214,150,0.20)', 131, 2);
  // three stalls
  drawStall(ctx, 24, 478, 168, '#ff6b5e', '#fff3d6', has('awning-pattern') ? 'dots' : 'stripes', '#5a4478');
  drawStall(ctx, 220, 486, 168, '#3a86c8', '#fff3d6', 'stripes', '#44507d');
  drawStall(ctx, 416, 478, 168, '#2e9b7a', '#ffe9a8', 'stripes', '#5a4478');
  // left stall goods: steamer baskets (difference: stack height) + jars
  const baskets = has('steamer-stack') ? 2 : 3;
  for (let i = 0; i < baskets; i++) {
    const by = 424 - i * 26;
    ellipse(ctx, 176, by + 16, 34, 10, '#c98d4e');
    fillRoundRect(ctx, 144, by - 8, 64, 24, 8, '#e0b878');
    line(ctx, 146, by + 2, 206, by + 2, 'rgba(120,80,35,0.6)', 3);
  }
  ellipse(ctx, 176, 424 - baskets * 26 + 12, 30, 9, '#a9713f');
  for (let i = 0; i < 4; i++) disc(ctx, 158 + i * 12, 424 - baskets * 26 + 8, 6, '#fff7e8', true);
  for (const [jx, jc] of [[56, '#ff8fa3'], [92, '#ffd166'], [124, '#95e1a3']]) {
    fillRoundRect(ctx, jx, 356, 28, 38, 7, jc);
    fillRoundRect(ctx, jx - 2, 348, 32, 10, 4, '#7a4a2b', false);
    disc(ctx, jx + 14, 376, 7, 'rgba(255,255,255,0.6)');
  }
  // balloons at the left stall corner (difference: one colour)
  line(ctx, 66, 420, 58, 372, 'rgba(255,255,255,0.6)', 2);
  line(ctx, 66, 420, 78, 366, 'rgba(255,255,255,0.6)', 2);
  line(ctx, 66, 420, 66, 360, 'rgba(255,255,255,0.6)', 2);
  ellipse(ctx, 56, 352, 17, 21, '#ff5e8a'); ellipse(ctx, 80, 346, 17, 21, '#7fd4ff');
  ellipse(ctx, 66, 330, 18, 22, has('balloon-bunch') ? '#2ee66b' : '#ffd166');
  ellipse(ctx, 60, 322, 6, 9, 'rgba(255,255,255,0.65)');
  // middle stall: sign (difference: word), noodle bowls, lantern pair
  signBoard(ctx, 238, 302, 132, 40, has('stall-sign') ? 'DUMPLING' : 'NOODLES', '#8a3b2e', '#ffe9c4', 21);
  for (const bx of [258, 304, 350]) {
    ctx.beginPath(); ctx.arc(bx, 398, 24, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = '#fff7e8'; ctx.fill();
    ctx.strokeStyle = 'rgba(23,35,59,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
    ellipse(ctx, bx, 398, 24, 7, '#ffb454');
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(bx - 10 + i * 10, 396, 6, Math.PI, 0);
      ctx.strokeStyle = '#ffe3b3'; ctx.lineWidth = 3.4; ctx.stroke();
    }
    line(ctx, bx + 8, 392, bx + 30, 366, '#8a5a30', 3.4);
    line(ctx, bx + 14, 394, bx + 36, 372, '#8a5a30', 3.4);
    const steam = Math.sin(t * 3 + bx) * 3;
    ctx.beginPath(); ctx.moveTo(bx - 6, 384);
    ctx.quadraticCurveTo(bx - 12 + steam, 368, bx - 6, 354);
    ctx.strokeStyle = 'rgba(230,238,255,0.75)'; ctx.lineWidth = 3.2; ctx.stroke();
  }
  drawLantern(ctx, 238, 372, 14, '#ff8fa3', sway * 0.6);
  drawLantern(ctx, 372, 372, 14, '#ffd166', -sway * 0.6);
  // right stall: fruit piles (difference: colour), crates, pinwheel
  const fruitColors = has('fruit-pile') ? ['#95e1a3', '#6fce7e', '#b5e8a3'] : ['#ffb454', '#ff8c42', '#ffc94d'];
  for (const [px, py] of [[452, 404], [486, 404], [520, 404]]) {
    polygon(ctx, [[px - 30, py + 18], [px + 30, py + 18], [px + 22, py - 2], [px - 22, py - 2]], '#8a5a30');
    for (let i = 0; i < 7; i++) {
      const fx = px - 16 + (i % 4) * 11, fy = py - 8 - Math.floor(i / 4) * 12;
      disc(ctx, fx, fy, 8.4, fruitColors[i % 3], true);
      disc(ctx, fx - 3, fy - 3, 2.6, 'rgba(255,255,255,0.7)');
    }
  }
  for (const [cx, cc] of [[446, '#e63950'], [552, '#9b5de5']]) {
    fillRoundRect(ctx, cx - 24, 428, 48, 34, 6, '#a9713f');
    for (let i = 0; i < 4; i++) disc(ctx, cx - 14 + i * 10, 428, 7.6, cc, true);
  }
  if (has('pinwheel')) {
    line(ctx, 548, 352, 548, 292, '#8a5a30', 4.4);
    ctx.save(); ctx.translate(548, 286); ctx.rotate(t * 2.6);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      polygon(ctx, [[0, 0], [30, -9], [30, 9]], ['#ff5e8a', '#ffd166', '#3fd0a7'][i % 3]);
    }
    ctx.restore();
    disc(ctx, 548, 286, 6.4, '#fff7e8', true);
  }
  // shoppers in front
  drawPerson(ctx, 206, 532, 0.92, '#ff8fa3', '#f2c49b', '#ffd166');
  drawPerson(ctx, 404, 536, 1, '#3a86c8');
  drawPerson(ctx, 96, 538, 0.78, '#2e9b7a', '#c98a5e');
  // shopping bags
  fillRoundRect(ctx, 226, 486, 30, 36, 5, '#ffd166');
  ctx.beginPath(); ctx.arc(241, 486, 11, Math.PI, 0);
  ctx.strokeStyle = '#b97a33'; ctx.lineWidth = 4; ctx.stroke();
  fillRoundRect(ctx, 368, 492, 28, 34, 5, '#ff8fa3');
  // warm light pools on the ground
  glowDisc(ctx, 108, 500, 110, 'rgba(255,180,90,0.20)');
  glowDisc(ctx, 304, 506, 120, 'rgba(255,180,90,0.22)');
  glowDisc(ctx, 500, 500, 110, 'rgba(255,180,90,0.20)');
}

export const REEF_DIFFERENCES = [
  { id: 'turtle-star', x: 300, y: 250, label: 'A star appears on the turtle shell' },
  { id: 'chest-gems', x: 470, y: 452, label: 'The treasure chest opens' },
  { id: 'seahorse-colour', x: 96, y: 330, label: 'The seahorse changes colour' },
  { id: 'extra-starfish', x: 302, y: 464, label: 'An extra starfish appears' },
  { id: 'striped-fish', x: 452, y: 150, label: 'A fish gains stripes' },
  { id: 'coral-colour', x: 556, y: 380, label: 'The tall coral changes colour' },
  { id: 'wreck-flag', x: 128, y: 150, label: 'The wreck flag changes colour' },
  { id: 'clam-pearl', x: 356, y: 486, label: 'The clam reveals a pearl' },
  { id: 'anemone-colour', x: 238, y: 420, label: 'The anemone changes colour' },
  { id: 'crab', x: 548, y: 486, label: 'A crab appears on the sand' },
];

function drawFish(ctx, x, y, scale, body, fin, flip = 1, striped = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * scale, scale);
  ellipse(ctx, 0, 0, 26, 15, body);
  polygon(ctx, [[-22, 0], [-42, -16], [-42, 16]], fin);
  polygon(ctx, [[-4, -13], [10, -24], [14, -11]], fin);
  ellipse(ctx, 4, 6, 11, 7, fin, 0.5);
  if (striped) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2); ctx.clip();
    for (const sx of [-12, 0, 12]) fillRoundRect(ctx, sx - 4, -16, 8, 32, 0, '#17233b', false);
    ctx.restore();
  }
  disc(ctx, 15, -4, 4.6, '#ffffff'); disc(ctx, 16, -4, 2.6, '#17233b');
  ctx.beginPath(); ctx.arc(20, 4, 5, 0.2, 2.2);
  ctx.strokeStyle = 'rgba(23,35,59,0.6)'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();
}

function drawCoralBranch(ctx, x, groundY, h, color, lean = 0) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  const branch = (bx, by, len, angle, width, depth) => {
    const ex = bx + Math.cos(angle) * len, ey = by + Math.sin(angle) * len;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey);
    ctx.lineWidth = width; ctx.stroke();
    disc(ctx, ex, ey, width * 0.62, color);
    if (depth <= 0) return;
    branch(ex, ey, len * 0.72, angle - 0.5, width * 0.72, depth - 1);
    branch(ex, ey, len * 0.72, angle + 0.46, width * 0.72, depth - 1);
  };
  branch(x, groundY, h * 0.42, -Math.PI / 2 + lean, 13, 3);
}

export function drawReefScene(ctx, active, t) {
  const has = (id) => active.has(id);
  verticalGradient(ctx, 0, 0, 608, 540, [[0, '#7fd8f2'], [0.35, '#3aa8d8'], [0.75, '#1d7ab8'], [1, '#14608f']]);
  // sun rays through water
  for (let i = 0; i < 6; i++) {
    const rx = 40 + i * 104 + Math.sin(t * 0.8 + i) * 8;
    polygon(ctx, [[rx, 0], [rx + 44, 0], [rx + 110, 420], [rx + 30, 420]], 'rgba(255,255,220,0.10)', false);
  }
  speckleTexture(ctx, 0, 0, 608, 470, 110, 'rgba(255,255,255,0.22)', 141, 2);
  // distant rock silhouettes + kelp
  polygon(ctx, [[0, 470], [90, 380], [190, 440], [300, 392], [430, 446], [540, 386], [608, 430], [608, 540], [0, 540]], 'rgba(20,80,120,0.45)', false);
  for (let i = 0; i < 7; i++) {
    const kx = 26 + i * 92;
    ctx.beginPath(); ctx.moveTo(kx, 500);
    ctx.quadraticCurveTo(kx + Math.sin(t * 1.6 + i * 2) * 16, 420, kx + Math.sin(t * 1.6 + i * 2 + 1) * 20, 348);
    ctx.strokeStyle = 'rgba(46,139,110,0.75)'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
  }
  // sandy floor
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.quadraticCurveTo(160, 458, 320, 480);
  ctx.quadraticCurveTo(480, 500, 608, 472);
  ctx.lineTo(608, 540); ctx.lineTo(0, 540); ctx.closePath();
  const sand = ctx.createLinearGradient(0, 460, 0, 540);
  sand.addColorStop(0, '#f7e3ae'); sand.addColorStop(1, '#e8c98a');
  ctx.fillStyle = sand; ctx.fill();
  speckleTexture(ctx, 0, 478, 608, 58, 90, 'rgba(180,140,80,0.4)', 151, 2.2);
  // shipwreck, left background (difference: flag colour)
  ctx.save(); ctx.translate(128, 330); ctx.rotate(-0.1);
  polygon(ctx, [[-96, 60], [96, 60], [66, 118], [-60, 118]], '#7a5a3a');
  for (let i = 0; i < 4; i++) line(ctx, -84 + i * 8, 78 + i * 12, 84 - i * 8, 78 + i * 12, 'rgba(60,40,20,0.55)', 3.4);
  for (const px of [-44, 0, 44]) disc(ctx, px, 88, 11, '#3a2c1c', true);
  line(ctx, 0, 62, 0, -150, '#6b4a2c', 8);
  polygon(ctx, [[4, -146], [4, -60], [66, -60]], 'rgba(255,247,232,0.92)');
  polygon(ctx, [[-4, -132], [-4, -66], [-52, -66]], 'rgba(255,232,200,0.85)');
  disc(ctx, 24, -98, 13, 'rgba(200,120,90,0.55)');
  ctx.restore();
  line(ctx, 128, 176, 128, 146, '#6b4a2c', 5);
  polygon(ctx, [[128, 146], [128, 168], [162, 157]], has('wreck-flag') ? '#3fd0a7' : '#e63950');
  // turtle, centre hero (difference: star on shell)
  const swim = Math.sin(t * 1.4) * 7;
  const tx = 300, ty = 250 + swim;
  ellipse(ctx, tx - 74, ty + 30, 34, 15, '#5da87a', 0.7);
  ellipse(ctx, tx + 66, ty + 38, 36, 16, '#5da87a', -0.6);
  ellipse(ctx, tx - 30, ty + 52, 30, 14, '#4c9468', 0.3);
  ellipse(ctx, tx, ty, 86, 58, '#3d8b63');
  ellipse(ctx, tx, ty - 6, 72, 47, '#57a773');
  for (const [ox, oy, r] of [[-40, -22, 17], [0, -30, 19], [40, -20, 17], [-22, 6, 16], [24, 8, 16], [0, -4, 15]]) {
    ctx.beginPath(); ctx.ellipse(tx + ox, ty + oy, r, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(46,110,72,0.65)'; ctx.fill();
    ctx.strokeStyle = 'rgba(23,60,40,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  if (has('turtle-star')) drawStar(ctx, tx, ty - 4, 24, '#ffc94d');
  disc(ctx, tx + 96, ty - 14, 24, '#6fbf8a', true);
  disc(ctx, tx + 104, ty - 20, 5, '#17233b'); disc(ctx, tx + 106, ty - 22, 1.8, '#ffffff');
  ctx.beginPath(); ctx.arc(tx + 104, ty - 6, 8, 0.2, 2.0);
  ctx.strokeStyle = '#2e6b4a'; ctx.lineWidth = 2.8; ctx.stroke();
  ellipse(ctx, tx + 88, ty - 2, 7, 4.6, 'rgba(255,140,120,0.8)');
  ellipse(ctx, tx + 58, ty - 44, 34, 15, '#5da87a', -0.55);
  // fish school (difference: stripes on the leader)
  const schoolX = Math.sin(t * 0.9) * 14;
  drawFish(ctx, 452 + schoolX, 150, 1.05, '#ffb454', '#ff8c42', -1, has('striped-fish'));
  drawFish(ctx, 516 + schoolX, 116, 0.8, '#ff8fa3', '#ff5e8a', -1);
  drawFish(ctx, 508 + schoolX, 196, 0.7, '#7fd4ff', '#3a86c8', -1);
  drawFish(ctx, 120 - schoolX, 96, 0.85, '#b388ff', '#8a5fd6', 1);
  drawFish(ctx, 190 - schoolX, 64, 0.62, '#95e1a3', '#3d9b63', 1);
  drawFish(ctx, 556, 262 + Math.sin(t * 2) * 6, 0.66, '#ffd166', '#e8a856', -1);
  // seahorse (difference: colour)
  const shColor = has('seahorse-colour') ? '#3fd0c9' : '#ffb454';
  ctx.save(); ctx.translate(96, 330 + Math.sin(t * 1.8) * 6);
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(30, -44, 26, -12);
  ctx.quadraticCurveTo(22, 18, -2, 30);
  ctx.quadraticCurveTo(-26, 42, -14, 62);
  ctx.quadraticCurveTo(-4, 76, 14, 68);
  ctx.strokeStyle = shColor; ctx.lineWidth = 21; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, 8, -56, 19, 13, shColor, 0.3);
  polygon(ctx, [[22, -62], [44, -56], [22, -48]], shColor, false);
  disc(ctx, 12, -60, 4.4, '#17233b');
  for (let i = 0; i < 5; i++) polygon(ctx, [[-8 - i * 2, -40 + i * 18], [-26 - i * 2, -30 + i * 18], [-6 - i * 2, -22 + i * 18]], shColor, false);
  ellipse(ctx, -16, -16, 15, 8, 'rgba(255,255,255,0.55)', -0.7);
  ctx.restore();
  // corals (difference: tall coral colour)
  drawCoralBranch(ctx, 556, 486, 150, has('coral-colour') ? '#9b5de5' : '#ff7a9e', -0.12);
  drawCoralBranch(ctx, 44, 500, 108, '#ff9d76', 0.14);
  drawCoralBranch(ctx, 500, 506, 84, '#ffb454', 0.1);
  // brain coral + tube sponges
  disc(ctx, 150, 492, 34, '#e88ab0', true);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(150, 492, 26 - i * 5, Math.PI * 0.9, Math.PI * 2.05);
    ctx.strokeStyle = 'rgba(150,60,100,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const [sx, sh, sc] of [[206, 58, '#ffd166'], [228, 42, '#ff8fa3'], [420, 50, '#b388ff']]) {
    fillRoundRect(ctx, sx - 11, 508 - sh, 22, sh, 9, sc);
    ellipse(ctx, sx, 508 - sh, 11, 6, 'rgba(90,50,20,0.55)');
  }
  // anemone (difference: colour)
  const anem = has('anemone-colour') ? '#3fd0c9' : '#ff5e8a';
  ellipse(ctx, 238, 448, 34, 16, anem);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    const sway = Math.sin(t * 2.6 + i * 1.3) * 5;
    line(ctx, 238 + Math.cos(a) * 24, 442, 238 + Math.cos(a) * 38 + sway, 420 + Math.sin(a) * 16, anem, 6);
    disc(ctx, 238 + Math.cos(a) * 38 + sway, 420 + Math.sin(a) * 16, 5, '#fff3d6');
  }
  // treasure chest (difference: open with gems)
  softShadow(ctx, 470, 506, 66, 12, 0.28);
  fillRoundRect(ctx, 414, 452, 112, 52, 9, '#8a5a30');
  for (const px of [436, 470, 504]) fillRoundRect(ctx, px - 7, 452, 14, 52, 4, '#6b4226', false);
  if (has('chest-gems')) {
    ctx.save(); ctx.translate(414, 452); ctx.rotate(-0.85);
    fillRoundRect(ctx, 0, -34, 112, 36, 14, '#a9713f');
    ctx.restore();
    glowDisc(ctx, 470, 446, 58, 'rgba(255,220,120,0.55)');
    for (let i = 0; i < 9; i++) disc(ctx, 432 + i * 10, 448 - (i % 3) * 6, 8, '#ffd166', true);
    polygon(ctx, [[452, 428], [464, 414], [476, 428], [464, 442]], '#3fd0c9');
    polygon(ctx, [[486, 432], [496, 420], [506, 432], [496, 444]], '#ff5e8a');
  } else {
    ctx.beginPath(); ctx.arc(470, 452, 56, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#a9713f'; ctx.fill();
    ctx.strokeStyle = 'rgba(23,35,59,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
    for (const px of [436, 470, 504]) line(ctx, px, 404, px, 452, 'rgba(70,42,18,0.55)', 9);
  }
  fillRoundRect(ctx, 458, 442, 24, 30, 6, '#ffc94d');
  disc(ctx, 470, 454, 5.4, '#8a5a1a');
  // clam (difference: pearl)
  ellipse(ctx, 356, 500, 40, 17, '#b388d9');
  ctx.save(); ctx.translate(356, 494); ctx.rotate(has('clam-pearl') ? -0.62 : -0.14);
  ellipse(ctx, 0, -12, 40, 18, '#c9a3e8');
  for (let i = -2; i <= 2; i++) line(ctx, 0, 0, i * 16, -24, 'rgba(120,80,170,0.6)', 3.4);
  ctx.restore();
  if (has('clam-pearl')) {
    glowDisc(ctx, 356, 486, 34, 'rgba(255,240,220,0.7)');
    disc(ctx, 356, 486, 13, '#fff7ec', true);
    disc(ctx, 351, 481, 4.4, '#ffffff');
  }
  // starfish (difference: extra) + shells
  const starfish = (x, y, r, color, rot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    drawStar(ctx, 0, 0, r, color);
    disc(ctx, 0, 0, r * 0.3, 'rgba(255,255,255,0.5)');
    ctx.restore();
  };
  starfish(96, 512, 21, '#ff8c42', 0.4);
  starfish(292, 516, 17, '#ff5e8a', 1.1);
  if (has('extra-starfish')) starfish(302, 464, 20, '#ffd166', 0.8);
  for (const [sx, sy] of [[250, 500], [398, 520], [66, 478]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 13, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#ffd9e8'; ctx.fill();
    ctx.strokeStyle = 'rgba(170,90,130,0.7)'; ctx.lineWidth = 2.2; ctx.stroke();
    for (let i = -2; i <= 2; i++) line(ctx, sx, sy, sx + i * 6, sy - 12, 'rgba(170,90,130,0.6)', 2);
  }
  // crab (difference: appears)
  if (has('crab')) {
    const cx = 548, cy = 494;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        line(ctx, cx + s * 22, cy + 6 + i * 4, cx + s * 44, cy + 14 + i * 6, '#e05252', 6);
      }
      disc(ctx, cx + s * 36, cy - 20, 15, '#ff6b5e', true);
      polygon(ctx, [[cx + s * 36, cy - 34], [cx + s * 50, cy - 44], [cx + s * 44, cy - 26]], '#ff6b5e');
    }
    ellipse(ctx, cx, cy, 30, 20, '#ff6b5e');
    line(ctx, cx - 10, cy - 16, cx - 12, cy - 32, '#e05252', 5);
    line(ctx, cx + 10, cy - 16, cx + 12, cy - 32, '#e05252', 5);
    disc(ctx, cx - 12, cy - 35, 6.4, '#ffffff', true); disc(ctx, cx + 12, cy - 35, 6.4, '#ffffff', true);
    disc(ctx, cx - 12, cy - 35, 3, '#17233b'); disc(ctx, cx + 12, cy - 35, 3, '#17233b');
    ctx.beginPath(); ctx.arc(cx, cy + 2, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#8a2a2a'; ctx.lineWidth = 3; ctx.stroke();
  }
  // rising bubbles, identical phase
  for (let i = 0; i < 26; i++) {
    const rise = ((t * 42 + i * 97) % 500);
    const bx = 24 + scatter01(i, 161) * 560 + Math.sin(t * 2 + i * 2.7) * 8;
    const by = 520 - rise;
    const br = 3 + scatter01(i, 162) * 7;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, bx - br * 0.35, by - br * 0.35, br * 0.28, 'rgba(255,255,255,0.9)');
  }
  // seaweed foreground tufts
  for (const gx of [170, 330, 590]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(gx + i * 10 - 14, 540);
      ctx.quadraticCurveTo(gx + i * 10 - 20 + Math.sin(t * 2 + i) * 7, 506, gx + i * 10 - 12 + Math.sin(t * 2 + i + 1) * 9, 478);
      ctx.strokeStyle = '#2e9b6e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
}

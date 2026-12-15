// Paint kit: shared hand-drawn primitives every scene is built from.
// All art is code — gradients, soft shadows, speckled textures, outlines.
import { scatter01 } from './random.js';

export const OUTLINE = 'rgba(23,35,59,0.55)';

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRoundRect(ctx, x, y, w, h, r, color, stroke = true) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke(); }
}

export function disc(ctx, x, y, r, color, stroke = false) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  if (stroke) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke(); }
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}

export function softShadow(ctx, x, y, rx, ry = 8, alpha = 0.22) {
  ellipse(ctx, x, y, rx, ry, `rgba(20,30,55,${alpha})`);
}

export function glowDisc(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

export function polygon(ctx, points, color, stroke = true) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  if (stroke) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(); }
}

export function speckleTexture(ctx, x, y, w, h, count, color, salt = 1, maxR = 2.2) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const px = x + scatter01(i, salt) * w;
    const py = y + scatter01(i, salt + 40) * h;
    const r = 0.8 + scatter01(i, salt + 80) * maxR;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawCloud(ctx, x, y, scale, color = 'rgba(255,255,255,0.92)') {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [30, -8, 32], [64, 0, 24], [32, 8, 28]]) {
    ctx.beginPath(); ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2); ctx.fill();
  }
  ellipse(ctx, x + 32 * scale, y + 12 * scale, 52 * scale, 14 * scale, color);
}

export function drawBird(ctx, x, y, scale, color = '#2b3a5e', flap = 0) {
  const lift = Math.sin(flap) * 5 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 16 * scale, y + lift);
  ctx.quadraticCurveTo(x - 6 * scale, y - 9 * scale, x, y);
  ctx.quadraticCurveTo(x + 6 * scale, y - 9 * scale, x + 16 * scale, y + lift);
  ctx.strokeStyle = color; ctx.lineWidth = 3 * scale; ctx.lineCap = 'round'; ctx.stroke();
}

export function drawStar(ctx, x, y, r, color = '#fff6cf') {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

export function drawHeart(ctx, x, y, size, color, filled = true) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.85);
  ctx.bezierCurveTo(x - size * 1.25, y + size * 0.1, x - size * 0.7, y - size * 0.95, x, y - size * 0.3);
  ctx.bezierCurveTo(x + size * 0.7, y - size * 0.95, x + size * 1.25, y + size * 0.1, x, y + size * 0.85);
  ctx.closePath();
  if (filled) { ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke(); }
  else { ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke(); }
}

export function drawTree(ctx, x, groundY, h, foliage, trunk = '#7a4a2b') {
  softShadow(ctx, x + 6, groundY + 4, h * 0.34, 7, 0.18);
  fillRoundRect(ctx, x - 6, groundY - h * 0.42, 12, h * 0.42, 5, trunk);
  line(ctx, x, groundY - h * 0.4, x - h * 0.2, groundY - h * 0.58, trunk, 6);
  line(ctx, x, groundY - h * 0.44, x + h * 0.22, groundY - h * 0.62, trunk, 6);
  const blobs = [[0, -0.78, 0.34], [-0.26, -0.62, 0.26], [0.27, -0.64, 0.27], [0, -0.56, 0.3], [-0.14, -0.88, 0.22], [0.16, -0.86, 0.2]];
  for (const [dx, dy, r] of blobs) disc(ctx, x + dx * h, groundY + dy * h, r * h, foliage, true);
  // dappled light + fruit-like speckles for texture
  for (let i = 0; i < 14; i++) {
    const a = scatter01(i, x) * Math.PI * 2, d = scatter01(i, x + 9) * h * 0.3;
    disc(ctx, x + Math.cos(a) * d, groundY - h * 0.72 + Math.sin(a) * d * 0.8, 3.2, 'rgba(255,255,255,0.28)');
  }
}

export function drawPineTree(ctx, x, groundY, h, color = '#2e6b57', snow = false) {
  softShadow(ctx, x + 5, groundY + 3, h * 0.26, 6, 0.2);
  fillRoundRect(ctx, x - 5, groundY - h * 0.16, 10, h * 0.16, 4, '#6b4226');
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.52 - tier * 0.12);
    const topY = groundY - h * (0.34 + tier * 0.26);
    const baseY = groundY - h * (0.08 + tier * 0.26);
    polygon(ctx, [[x - w / 2, baseY], [x + w / 2, baseY], [x, topY]], color);
    if (snow) {
      ctx.beginPath();
      ctx.moveTo(x - w * 0.3, baseY - (baseY - topY) * 0.42);
      ctx.quadraticCurveTo(x, baseY - (baseY - topY) * 0.3, x + w * 0.3, baseY - (baseY - topY) * 0.42);
      ctx.lineTo(x, topY + 4); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    }
  }
}

export function drawHouse(ctx, x, groundY, w, h, wall, roof) {
  softShadow(ctx, x + w / 2, groundY + 4, w * 0.58, 8, 0.2);
  fillRoundRect(ctx, x, groundY - h, w, h, 4, wall);
  polygon(ctx, [[x - 10, groundY - h], [x + w + 10, groundY - h], [x + w / 2, groundY - h - w * 0.42]], roof);
  fillRoundRect(ctx, x + w * 0.4, groundY - h * 0.52, w * 0.2, h * 0.52, 6, '#6b4226');
  disc(ctx, x + w * 0.55, groundY - h * 0.26, 3, '#ffc94d');
  for (const wx of [x + w * 0.12, x + w * 0.68]) {
    fillRoundRect(ctx, wx, groundY - h * 0.78, w * 0.2, h * 0.3, 3, '#ffe9a8');
    line(ctx, wx + w * 0.1, groundY - h * 0.78, wx + w * 0.1, groundY - h * 0.48, OUTLINE, 2);
  }
}

export function drawFlower(ctx, x, y, petal, center = '#ffc94d', scale = 1) {
  line(ctx, x, y, x, y - 14 * scale, '#3d8b4f', 3);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    disc(ctx, x + Math.cos(a) * 7 * scale, y - 18 * scale + Math.sin(a) * 7 * scale, 6 * scale, petal, true);
  }
  disc(ctx, x, y - 18 * scale, 5 * scale, center, true);
}

export function drawGrassTufts(ctx, x, y, w, count, color, salt = 3) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const gx = x + scatter01(i, salt) * w;
    const gy = y + scatter01(i, salt + 31) * 26;
    for (const lean of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + lean * 0.5, gy - 9, gx + lean, gy - 15 - scatter01(i, salt + lean) * 6);
      ctx.stroke();
    }
  }
}

export function drawLantern(ctx, x, y, r, color, sway = 0) {
  const lx = x + sway;
  glowDisc(ctx, lx, y, r * 2.6, 'rgba(255,190,90,0.30)');
  ellipse(ctx, lx, y, r * 0.82, r, color);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(lx, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.stroke();
  for (const f of [-0.45, 0, 0.45]) {
    ctx.beginPath(); ctx.ellipse(lx, y, Math.abs(f) * r + 2, r, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(23,35,59,0.30)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  fillRoundRect(ctx, lx - r * 0.4, y - r - 6, r * 0.8, 7, 3, '#8a5a2b', false);
  fillRoundRect(ctx, lx - r * 0.4, y + r - 1, r * 0.8, 7, 3, '#8a5a2b', false);
  line(ctx, lx, y + r + 6, lx, y + r + 20, '#ffc94d', 3);
  disc(ctx, lx, y + r + 24, 4, '#ffc94d');
}

export function drawCat(ctx, x, y, scale, fur = '#f2a65a', sitting = true) {
  softShadow(ctx, x, y + 4, 30 * scale, 6, 0.2);
  // tail
  ctx.beginPath();
  ctx.moveTo(x + 22 * scale, y - 6 * scale);
  ctx.quadraticCurveTo(x + 44 * scale, y - 4 * scale, x + 40 * scale, y - 34 * scale);
  ctx.strokeStyle = fur; ctx.lineWidth = 9 * scale; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, x, y - 22 * scale, 26 * scale, 24 * scale, fur);
  disc(ctx, x - 4 * scale, y - 52 * scale, 19 * scale, fur, true);
  polygon(ctx, [[x - 20 * scale, y - 64 * scale], [x - 16 * scale, y - 84 * scale], [x - 4 * scale, y - 68 * scale]], fur);
  polygon(ctx, [[x + 2 * scale, y - 68 * scale], [x + 12 * scale, y - 84 * scale], [x + 15 * scale, y - 62 * scale]], fur);
  // stripes, closed happy eyes, nose, whiskers
  for (const dx of [-14, 0, 14]) line(ctx, x + dx * scale, y - 44 * scale, x + dx * scale, y - 30 * scale, 'rgba(120,60,20,0.45)', 3 * scale);
  ctx.strokeStyle = '#17233b'; ctx.lineWidth = 2.4 * scale;
  for (const dx of [-11, 4]) {
    ctx.beginPath(); ctx.arc(x + dx * scale, y - 52 * scale, 5 * scale, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  polygon(ctx, [[x - 6 * scale, y - 44 * scale], [x - 1 * scale, y - 44 * scale], [x - 3.5 * scale, y - 40 * scale]], '#ff8fa3', false);
  for (const s of [-1, 1]) for (const dy of [-2, 3]) {
    line(ctx, x - 3 * scale + s * 8 * scale, y + (dy - 42) * scale, x - 3 * scale + s * 24 * scale, y + (dy - 44) * scale, 'rgba(23,35,59,0.5)', 1.6);
  }
  ellipse(ctx, x - 16 * scale, y - 3 * scale, 11 * scale, 6 * scale, fur);
  ellipse(ctx, x + 12 * scale, y - 3 * scale, 11 * scale, 6 * scale, fur);
}

export function signBoard(ctx, x, y, w, h, text, board = '#7a4a2b', ink = '#fff3d6', fontPx = 19) {
  fillRoundRect(ctx, x, y, w, h, 8, board);
  ctx.strokeStyle = 'rgba(255,243,214,0.55)'; ctx.lineWidth = 2;
  roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 6); ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `800 ${fontPx}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors, count = 9, flagH = 20) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(23,35,59,0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    polygon(ctx, [[px - 11, py], [px + 11, py], [px, py + flagH]], colors[i % colors.length]);
  }
}

export function stringLights(ctx, x1, y1, x2, y2, sag, count, t = 0, colors = ['#ffd166', '#ff8fa3', '#7fd4ff', '#95e1a3']) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(15,20,40,0.8)'; ctx.lineWidth = 2.2; ctx.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    const twinkle = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
    line(ctx, px, py, px, py + 7, 'rgba(15,20,40,0.8)', 2);
    glowDisc(ctx, px, py + 14, 17 * twinkle, 'rgba(255,205,110,0.35)');
    disc(ctx, px, py + 14, 6.5, colors[i % colors.length], true);
  }
}

// Mouse + keyboard input: panel clicks, buttons, crosshair, magnifier.
// Translates raw events into game actions via callbacks from main.js.
import { PANEL_W, PANEL_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X, VIEW_W, VIEW_H } from './config.js';
import { liveButtons } from './render.js';

export function panelAtPoint(canvasX, canvasY) {
  if (canvasY < PANEL_Y || canvasY > PANEL_Y + PANEL_H) return null;
  if (canvasX >= PANEL_LEFT_X && canvasX <= PANEL_LEFT_X + PANEL_W) {
    return { panel: 'left', x: canvasX - PANEL_LEFT_X, y: canvasY - PANEL_Y };
  }
  if (canvasX >= PANEL_RIGHT_X && canvasX <= PANEL_RIGHT_X + PANEL_W) {
    return { panel: 'right', x: canvasX - PANEL_RIGHT_X, y: canvasY - PANEL_Y };
  }
  return null;
}

export function buttonAtPoint(canvasX, canvasY) {
  for (let i = liveButtons.length - 1; i >= 0; i--) {
    const button = liveButtons[i];
    if (!button.enabled) continue;
    if (canvasX >= button.x && canvasX <= button.x + button.w
      && canvasY >= button.y && canvasY <= button.y + button.h) return button;
  }
  return null;
}

function toCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function attachInput(canvas, view, actions) {
  canvas.addEventListener('pointermove', (event) => {
    const point = toCanvasPoint(canvas, event);
    const hit = panelAtPoint(point.x, point.y);
    view.mouse = hit ? { panel: hit.panel, x: hit.x, y: hit.y } : { panel: null, x: point.x, y: point.y };
    canvas.style.cursor = buttonAtPoint(point.x, point.y) ? 'pointer' : 'crosshair';
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toCanvasPoint(canvas, event);
    actions.onFirstInteraction();
    const button = buttonAtPoint(point.x, point.y);
    if (button) {
      actions.onButton(button.id);
      return;
    }
    const hit = panelAtPoint(point.x, point.y);
    if (hit) actions.onPanelClick(hit.panel, hit.x, hit.y);
  });
  canvas.addEventListener('pointerleave', () => {
    view.mouse = { panel: null, x: 0, y: 0 };
  });

  const heldKeys = new Set();
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) event.preventDefault();
    actions.onFirstInteraction();
    if (key === 'z') view.magnifierHeld = true;
    if (event.repeat) return;
    heldKeys.add(key);
    actions.onKey(key, event);
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    heldKeys.delete(key);
    if (key === 'z') view.magnifierHeld = false;
  });
  return { heldKeys };
}

export function moveCrosshair(view, dx, dy) {
  view.crosshair.visible = true;
  view.crosshair.x = Math.max(16, Math.min(PANEL_W - 16, view.crosshair.x + dx));
  view.crosshair.y = Math.max(16, Math.min(PANEL_H - 16, view.crosshair.y + dy));
  // keep the magnifier following the ring when zooming by keyboard
  view.mouse = { panel: view.crosshair.panel, x: view.crosshair.x, y: view.crosshair.y };
}

// input.js — how the player touches the workshop: mouse hover that names
// what will happen, click-to-walk, the verb bar (Look / Talk / Take / Use),
// right-click to look, and full keyboard play (arrows or WASD to walk,
// 1–4 for verbs, E or Enter to act, number keys for dialogue choices).

import { VERBS, hitTestHotspot, nearestHotspot } from './hotspots.js';
import { inventorySlotRects } from './inventory.js';

export const UI = {
  bandY: 640,
  verbBar: { x: 24, y: 652, buttonW: 96, buttonH: 54, gap: 10 },
  inventoryCenterX: 800,
  inventoryY: 648,
  objective: { x: 18, y: 14 },
  hoverLabel: { y: 612 },
};

export function verbButtonRects() {
  const { x, y, buttonW, buttonH, gap } = UI.verbBar;
  return VERBS.map((verb, i) => ({
    x: x + i * (buttonW + gap), y, w: buttonW, h: buttonH, verb: verb.id, label: verb.label,
  }));
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// The input controller translates raw events into game intents through the
// hooks main.js provides: onWalkTo, onHotspotAction, onVerbChange,
// onItemSelect, onDialogueAdvance, onDialogueChoice, onKeyWalk.
export function createInputController(canvas, state, hooks) {
  const mouse = { x: 640, y: 400, inside: false };
  const keysDown = new Set();

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    hooks.onMouseMove(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    hooks.onMouseMove(-1, -1);
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const p = canvasPoint(event);
    hooks.onRightClick(p.x, p.y);
  });

  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const p = canvasPoint(event);
    hooks.onClick(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keysDown.add(key);
    if (key === '1') hooks.onVerbChange('look');
    else if (key === '2') hooks.onVerbChange('talk');
    else if (key === '3') hooks.onVerbChange('take');
    else if (key === '4') hooks.onVerbChange('use');
    else if (key === 'escape') hooks.onEscape();
    else if (key === 'e' || key === 'enter') hooks.onInteractKey();
    else if (['5', '6', '7', '8'].includes(key)) hooks.onChoiceKey(Number(key) - 5);
    else if (key === 'tab') {
      event.preventDefault();
      hooks.onCycleHotspot();
    }
  });
  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.key.toLowerCase());
  });

  // Keyboard walking: returns a velocity for this frame, or null. Mira's
  // lane is the floor band; up/down nudge her a little nearer or farther.
  function keyboardWalkVector() {
    let dx = 0, dy = 0;
    if (keysDown.has('arrowleft') || keysDown.has('a')) dx -= 1;
    if (keysDown.has('arrowright') || keysDown.has('d')) dx += 1;
    if (keysDown.has('arrowup') || keysDown.has('w')) dy -= 1;
    if (keysDown.has('arrowdown') || keysDown.has('s')) dy += 1;
    if (dx === 0 && dy === 0) return null;
    return { dx, dy };
  }

  return { mouse, keyboardWalkVector };
}

// What is under the cursor right now, in priority order: dialogue choices,
// verb buttons, inventory slots, hotspots, then plain floor.
export function pickAtPoint(state, x, y, choiceRects) {
  if (choiceRects) {
    for (let i = 0; i < choiceRects.length; i++) {
      if (pointInRect(x, y, choiceRects[i])) return { kind: 'choice', index: i, choice: choiceRects[i].choice };
    }
    return { kind: 'dialogue' };
  }
  if (state.dialogue.active) return { kind: 'dialogue' };
  for (const button of verbButtonRects()) {
    if (pointInRect(x, y, button)) return { kind: 'verb', verb: button.verb };
  }
  const slots = inventorySlotRects(state, UI.inventoryCenterX, UI.inventoryY);
  for (const slot of slots) {
    if (pointInRect(x, y, slot)) return { kind: 'item', item: slot.item };
  }
  if (y < UI.bandY) {
    const hotspot = hitTestHotspot(state, x, y);
    if (hotspot) return { kind: 'hotspot', hotspot };
    return { kind: 'floor' };
  }
  return { kind: 'band' };
}

export function drawVerbBar(ctx, state, hoveredVerb) {
  for (const button of verbButtonRects()) {
    const active = state.verb === button.verb && !state.selectedItem;
    const hovered = hoveredVerb === button.verb;
    ctx.fillStyle = active ? '#7a5230' : '#3a2a1c';
    ctx.strokeStyle = active ? '#f2c14e' : (hovered ? '#d8b98a' : '#241812');
    ctx.lineWidth = active ? 3 : 2;
    roundRectPath(ctx, button.x, button.y, button.w, button.h, 9);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#ffe9b0' : '#e8d9c0';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + 30);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(232,217,192,0.55)';
    const keyHint = { look: '1', talk: '2', take: '3', use: '4' }[button.verb];
    ctx.fillText(`key ${keyHint}`, button.x + button.w / 2, button.y + 47);
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function floorWalkTarget(x, y) {
  // Clicks anywhere in the room send Mira to that spot on the floor lane;
  // clicks high on the wall walk her underneath the point.
  return {
    x: Math.max(48, Math.min(1232, x)),
    y: Math.max(548, Math.min(612, y < 540 ? 584 : y)),
  };
}

export function hotspotNearMira(state) {
  return nearestHotspot(state, state.mira.x, state.mira.y, 170);
}

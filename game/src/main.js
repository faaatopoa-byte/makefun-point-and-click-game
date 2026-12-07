// main.js — boot and heartbeat of The Clockmaker's Cat. Wires the painted
// workshop, the characters, the puzzle engine and the input together:
// Mira walks to what you click, acts when she arrives, and the room, the
// dialogue box, the verb bar and the inventory strip redraw every frame.

import { drawWorkshopScene, CAT_SPOT } from './scene-workshop.js';
import { drawMira, drawBram, drawCat } from './characters.js';
import { hotspotById, describeHoverAction, activeHotspots } from './hotspots.js';
import { createGameState, interactWithHotspot, applyDialogueChoice, storyProgress } from './puzzles.js';
import { drawDialogueBox, advanceDialogue, showingChoices, sayLine } from './dialogue.js';
import { drawInventoryStrip, itemName } from './inventory.js';
import { createInputController, pickAtPoint, drawVerbBar, floorWalkTarget, hotspotNearMira, UI } from './input.js';
import * as sounds from './audio.js';
import { shotFromQuery, stageShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createGameState();
state.stats.startedAt = 0;

const shotName = shotFromQuery();
let shotMouse = null;
if (shotName) {
  shotMouse = stageShot(state, shotName);
}

let hoveredHotspotId = null;
let hoveredItem = null;
let hoveredVerb = null;
let hoveredChoice = -1;
let choiceRects = null;
let lastTickSecond = -1;
let endingShownAt = -1;
let playAgainRect = null;

const WALK_SPEED = 300;

// --- events from the puzzle engine ------------------------------------------

function applyEvents(events) {
  for (const event of events) {
    if (event.type === 'sound') playNamedSound(event.name, event.delay || 0);
    if (event.type === 'ending') endingShownAt = state.clockTime + 1.6;
  }
}

function playNamedSound(name, delay) {
  const play = () => {
    if (name === 'click') sounds.playClick();
    else if (name === 'pickup') sounds.playPickup();
    else if (name === 'meow') sounds.playCatMeow();
    else if (name === 'slap') sounds.playCatSlap();
    else if (name === 'purr') sounds.playPurr();
    else if (name === 'wind') sounds.playCrankWind();
    else if (name === 'chime') sounds.playClockChime();
    else if (name === 'bells') sounds.playTowerBells();
    else if (name === 'drawer') sounds.playDrawerPop();
    else if (name === 'key') sounds.playKeyJingle();
    else if (name === 'door') sounds.playDoorCreak();
    else if (name === 'tea') sounds.playTeaPour();
  };
  if (delay > 0) setTimeout(play, delay * 1000);
  else play();
}

// --- walking ------------------------------------------------------------------

function sendMiraTo(x, y, hotspotId) {
  state.mira.targetX = x;
  state.mira.targetY = y;
  state.pendingHotspot = hotspotId || null;
}

function arriveAndAct() {
  const hotspotId = state.pendingHotspot;
  state.pendingHotspot = null;
  if (!hotspotId) return;
  const hotspot = hotspotById(hotspotId);
  if (hotspot) state.mira.facing = hotspot.facing;
  // The verb and carried object are the ones chosen at click time, even if
  // the player fiddled with the verb bar while Mira was walking.
  const verbAtClick = state.verb;
  const itemAtClick = state.selectedItem;
  if (state.pendingVerb) state.verb = state.pendingVerb;
  if (state.pendingItem !== undefined) state.selectedItem = state.pendingItem;
  applyEvents(interactWithHotspot(state, hotspotId));
  state.verb = verbAtClick;
  state.selectedItem = itemAtClick;
  state.pendingVerb = null;
  state.pendingItem = undefined;
}

function updateMira(dt, keyboardVector) {
  const mira = state.mira;
  if (keyboardVector && !state.dialogue.active && !state.flags.ended) {
    state.pendingHotspot = null;
    mira.x += keyboardVector.dx * WALK_SPEED * dt;
    mira.y += keyboardVector.dy * 120 * dt;
    mira.x = Math.max(48, Math.min(1232, mira.x));
    mira.y = Math.max(548, Math.min(612, mira.y));
    mira.targetX = mira.x;
    mira.targetY = mira.y;
    if (keyboardVector.dx !== 0) mira.facing = keyboardVector.dx > 0 ? 1 : -1;
    mira.walking = true;
    mira.walkPhase += dt * 11;
    return;
  }
  const dx = mira.targetX - mira.x;
  const dy = mira.targetY - mira.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 4) {
    if (mira.walking) {
      mira.walking = false;
      arriveAndAct();
    }
    return;
  }
  const step = Math.min(distance, WALK_SPEED * dt);
  mira.x += (dx / distance) * step;
  mira.y += (dy / distance) * step;
  if (Math.abs(dx) > 2) mira.facing = dx > 0 ? 1 : -1;
  mira.walking = true;
  mira.walkPhase += dt * 11;
  if (Math.floor(mira.walkPhase / Math.PI) !== Math.floor((mira.walkPhase - dt * 11) / Math.PI)) {
    sounds.playFootstep();
  }
}

// --- input hooks ----------------------------------------------------------------

function refreshHover(x, y) {
  hoveredHotspotId = null;
  hoveredItem = null;
  hoveredVerb = null;
  hoveredChoice = -1;
  if (x < 0) return;
  const pick = pickAtPoint(state, x, y, showingChoices(state.dialogue) ? choiceRects : null);
  if (pick.kind === 'hotspot') hoveredHotspotId = pick.hotspot.id;
  else if (pick.kind === 'item') hoveredItem = pick.item;
  else if (pick.kind === 'verb') hoveredVerb = pick.verb;
  else if (pick.kind === 'choice') hoveredChoice = pick.index;
  canvas.style.cursor = (pick.kind === 'hotspot' || pick.kind === 'verb' || pick.kind === 'item' || pick.kind === 'choice')
    ? 'pointer' : 'default';
}

function actOnHotspot(hotspot) {
  if (state.dialogue.active) return;
  state.pendingVerb = state.verb;
  state.pendingItem = state.selectedItem;
  sendMiraTo(hotspot.walkTo.x, hotspot.walkTo.y, hotspot.id);
  const distance = Math.hypot(hotspot.walkTo.x - state.mira.x, hotspot.walkTo.y - state.mira.y);
  if (distance < 6) {
    state.mira.walking = false;
    arriveAndAct();
  }
}

const input = createInputController(canvas, state, {
  onMouseMove(x, y) {
    refreshHover(x, y);
  },
  onClick(x, y) {
    sounds.ensureAudioStarted();
    if (state.shotMode) return;
    if (state.flags.ended && endingShownAt > 0 && state.clockTime >= endingShownAt) {
      if (playAgainRect && x >= playAgainRect.x && x <= playAgainRect.x + playAgainRect.w
        && y >= playAgainRect.y && y <= playAgainRect.y + playAgainRect.h) {
        restartGame();
      }
      return;
    }
    const pick = pickAtPoint(state, x, y, showingChoices(state.dialogue) ? choiceRects : null);
    if (pick.kind === 'choice') {
      sounds.playClick();
      applyEvents(applyDialogueChoice(state, pick.choice));
      return;
    }
    if (pick.kind === 'dialogue') {
      advanceDialogue(state.dialogue);
      return;
    }
    if (pick.kind === 'verb') {
      state.verb = pick.verb;
      state.selectedItem = null;
      sounds.playClick();
      refreshHover(x, y);
      return;
    }
    if (pick.kind === 'item') {
      if (pick.item) {
        state.selectedItem = state.selectedItem === pick.item ? null : pick.item;
        sounds.playClick();
        refreshHover(x, y);
      }
      return;
    }
    if (pick.kind === 'hotspot') {
      actOnHotspot(pick.hotspot);
      return;
    }
    if (pick.kind === 'floor') {
      const target = floorWalkTarget(x, y);
      sendMiraTo(target.x, target.y, null);
    }
  },
  onRightClick(x, y) {
    sounds.ensureAudioStarted();
    if (state.shotMode || state.dialogue.active) return;
    const pick = pickAtPoint(state, x, y, null);
    if (pick.kind === 'hotspot') {
      const keepVerb = state.verb;
      const keepItem = state.selectedItem;
      state.verb = 'look';
      state.selectedItem = null;
      actOnHotspot(pick.hotspot);
      state.verb = keepVerb;
      state.selectedItem = keepItem;
    }
  },
  onVerbChange(verb) {
    state.verb = verb;
    state.selectedItem = null;
    sounds.playClick();
    refreshHover(input.mouse.x, input.mouse.y);
  },
  onEscape() {
    state.selectedItem = null;
    if (state.dialogue.active && !showingChoices(state.dialogue)) advanceDialogue(state.dialogue);
  },
  onInteractKey() {
    sounds.ensureAudioStarted();
    if (state.shotMode) return;
    if (state.flags.ended && endingShownAt > 0 && state.clockTime >= endingShownAt) {
      restartGame();
      return;
    }
    if (state.dialogue.active) {
      if (!showingChoices(state.dialogue)) advanceDialogue(state.dialogue);
      return;
    }
    const hotspot = hotspotNearMira(state);
    if (hotspot) actOnHotspot(hotspot);
  },
  onChoiceKey(index) {
    if (showingChoices(state.dialogue) && state.dialogue.choices[index]) {
      applyEvents(applyDialogueChoice(state, state.dialogue.choices[index]));
    }
  },
  onCycleHotspot() {
    const list = activeHotspots(state);
    if (list.length === 0) return;
    const current = list.findIndex((h) => h.id === hoveredHotspotId);
    const next = list[(current + 1) % list.length];
    hoveredHotspotId = next.id;
    input.mouse.x = next.rect.x + next.rect.w / 2;
    input.mouse.y = next.rect.y + next.rect.h / 2;
  },
});

function restartGame() {
  const fresh = createGameState();
  fresh.stats.startedAt = 0;
  Object.assign(state, fresh);
  endingShownAt = -1;
  sayLine(state.dialogue, 'narrator', 'The great clock has stopped at five fifty-seven. The tower bells ring at six.');
  sayLine(state.dialogue, 'mira', 'Master Bram? The clock—');
}

// Opening lines for a fresh playthrough (not in shot mode, which stages its own).
if (!shotName) {
  sayLine(state.dialogue, 'narrator', 'The great clock has stopped at five fifty-seven. The tower bells ring at six.');
  sayLine(state.dialogue, 'mira', 'Master Bram? The clock—');
  sayLine(state.dialogue, 'bram', 'I know, Mira. Talk to me properly — click me, or press E nearby. And mind Miso.');
}

// --- rendering --------------------------------------------------------------------

function catMood() {
  const f = state.flags;
  const sinceSlap = state.clockTime - state.slapAt;
  if (state.slapAt > 0 && sinceSlap < 0.55) return 'slapping';
  if (f.catFed) return 'fed';
  return 'guarding';
}

// Miso's spot: the bench all game, then the tower threshold for the ending.
function catPosition() {
  if (state.flags.ended) return { x: 1078, y: 592 };
  return { x: CAT_SPOT.x, y: CAT_SPOT.benchY };
}

function drawCharacters() {
  const f = state.flags;
  // Bram stands right of the clock; Mira walks the floor lane. Draw order
  // follows depth: whoever stands lower on screen is nearer the viewer.
  const bramY = 584;
  const order = [
    { y: bramY, draw: () => drawBram(ctx, 928, bramY, state.clockTime, state.dialogue.active) },
    {
      y: state.mira.y,
      draw: () => drawMira(ctx, state.mira.x, state.mira.y, state.mira.facing, state.mira.walkPhase, state.mira.walking, state.clockTime),
    },
  ].sort((a, b) => a.y - b.y);
  for (const entry of order) entry.draw();

  const mood = catMood();
  const slapProgress = state.slapAt > 0 ? Math.min(1, (state.clockTime - state.slapAt) / 0.55) : 0;
  const cat = catPosition();
  drawCat(ctx, cat.x, cat.y, state.clockTime, mood, slapProgress);
  if (f.ended) drawCatRibbon(cat);
}

function drawCatRibbon(cat) {
  // Miso's reward for a trade well made: a red ribbon, slightly crooked.
  const x = cat.x + 13, y = cat.y - 88;
  ctx.fillStyle = '#c9403d';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 12, y - 7);
  ctx.lineTo(x - 11, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 12, y - 8);
  ctx.lineTo(x + 11, y + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a83230';
  ctx.beginPath();
  ctx.arc(x, y, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotGlow() {
  if (!hoveredHotspotId) return;
  const hotspot = hotspotById(hoveredHotspotId);
  if (!hotspot) return;
  const r = hotspot.rect;
  const pulse = 0.5 + 0.5 * Math.sin(state.clockTime * 4);
  ctx.save();
  ctx.strokeStyle = `rgba(255,233,168,${0.55 + pulse * 0.3})`;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.roundRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, 12);
  ctx.stroke();
  ctx.restore();
}

function drawObjectivePill() {
  ctx.save();
  ctx.font = '600 16.5px Georgia, serif';
  const text = `✦ ${state.objective}`;
  const width = ctx.measureText(text).width + 30;
  ctx.fillStyle = 'rgba(24,14,10,0.82)';
  ctx.strokeStyle = 'rgba(201,163,95,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(UI.objective.x, UI.objective.y, width, 34, 17);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e7cf';
  ctx.textAlign = 'left';
  ctx.fillText(text, UI.objective.x + 15, UI.objective.y + 23);
  ctx.restore();
}

function drawHoverLabel() {
  if (showingChoices(state.dialogue)) return;
  let text = null;
  if (hoveredHotspotId) text = describeHoverAction(state, hoveredHotspotId);
  else if (hoveredItem) text = state.selectedItem === hoveredItem
    ? `${itemName(hoveredItem)} — click a hotspot to use it`
    : `Take out the ${itemName(hoveredItem)}`;
  else if (state.selectedItem) text = `Use ${itemName(state.selectedItem)} with…`;
  if (!text) return;
  ctx.save();
  ctx.font = '700 20px Georgia, serif';
  const width = ctx.measureText(text).width + 36;
  const x = 640 - width / 2;
  const y = state.dialogue.active ? 484 : 600;
  ctx.fillStyle = 'rgba(24,14,10,0.9)';
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 36, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, y + 25);
  ctx.restore();
}

function drawUiBand() {
  // wooden band under the room
  const grad = ctx.createLinearGradient(0, UI.bandY, 0, 720);
  grad.addColorStop(0, '#4c3120');
  grad.addColorStop(1, '#33200f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, UI.bandY, 1280, 80);
  ctx.fillStyle = '#c9a35f';
  ctx.fillRect(0, UI.bandY, 1280, 3);
  drawVerbBar(ctx, state, hoveredVerb);
  drawInventoryStrip(ctx, state, UI.inventoryCenterX, UI.inventoryY, hoveredItem);
  // controls reminder, quiet in the corner
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(232,217,192,0.55)';
  ctx.fillText('click to walk · right-click looks · WASD + E plays too', 1264, 714);
}

function drawEndingCard() {
  if (!state.flags.ended || endingShownAt < 0 || state.clockTime < endingShownAt) return;
  ctx.save();
  ctx.fillStyle = 'rgba(16,8,12,0.45)';
  ctx.fillRect(0, 0, 1280, 640);
  const card = { x: 230, y: 130, w: 560, h: 330 };
  ctx.fillStyle = 'rgba(28,17,12,0.96)';
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(card.x, card.y, card.w, card.h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  const centerX = card.x + card.w / 2;
  ctx.font = '700 34px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('The Bells at Six', centerX, card.y + 52);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f3e7cf';
  const lines = [
    'The tower bells roll over the rooftops,',
    'right on the light.',
    'Master Bram hangs his apron.',
    '"Six o\'clock, Mira. You did that."',
    'Miso wears her ribbon like she planned it all.',
    'She probably did.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, centerX, card.y + 94 + i * 27));
  const minutes = Math.max(1, Math.round((state.stats.endedAt - state.stats.startedAt) / 60));
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(243,231,207,0.75)';
  ctx.fillText(`Solved in about ${minutes} minute${minutes === 1 ? '' : 's'} · Miso slapped you ${state.stats.slaps} time${state.stats.slaps === 1 ? '' : 's'}`, centerX, card.y + 268);
  playAgainRect = { x: centerX - 100, y: card.y + 284, w: 200, h: 44 };
  ctx.fillStyle = '#7a5230';
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(playAgainRect.x, playAgainRect.y, playAgainRect.w, playAgainRect.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Play again', centerX, playAgainRect.y + 29);
  ctx.restore();
}

function drawTitleTag() {
  ctx.save();
  ctx.font = 'italic 600 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(243,231,207,0.75)';
  ctx.fillText('The Clockmaker\'s Cat', 1264, 34);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  drawWorkshopScene(ctx, state, state.clockTime);
  drawCharacters();
  drawHotspotGlow();
  drawObjectivePill();
  drawTitleTag();
  choiceRects = drawDialogueBox(ctx, state.dialogue, hoveredChoice);
  drawHoverLabel();
  drawUiBand();
  drawEndingCard();
}

// --- main loop ----------------------------------------------------------------------

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (state.shotMode) {
    state.clockTime = SHOT_TIME;
    if (shotMouse) {
      hoveredHotspotId = shotMouse.hoverHotspot || null;
      hoveredItem = null;
      hoveredVerb = null;
      hoveredChoice = shotMouse.hoverChoice !== undefined ? shotMouse.hoverChoice : -1;
    }
    if (state.flags.ended && endingShownAt < 0) endingShownAt = SHOT_TIME - 1;
  } else {
    state.clockTime += dt;
    updateMira(dt, input.keyboardWalkVector());
    // the repaired clock ticks softly once a second
    if (state.flags.crankInstalled) {
      const second = Math.floor(state.clockTime);
      if (second !== lastTickSecond) {
        lastTickSecond = second;
        sounds.playTickTock(second % 2 === 0);
      }
    }
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated playtests and curious players.
window.__clockmakersCat = { state, interactWithHotspot, applyDialogueChoice };

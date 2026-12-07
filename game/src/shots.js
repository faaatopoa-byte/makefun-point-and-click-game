// shots.js — screenshot staging. Opening the game with ?shot=cover,
// ?shot=dialogue, ?shot=chime or ?shot=ending poses the workshop at that
// exact story moment, with a frozen clock so the capture is deterministic.
// These are the game's own renders, staged the way a player would reach
// them: same state machine, same drawing code.

import { playScript, advanceDialogue } from './dialogue.js';

export const SHOT_TIME = 12.0;

export function shotFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['cover', 'dialogue', 'chime', 'ending'].includes(shot) ? shot : null;
}

export function stageShot(state, shotName) {
  state.shotMode = true;
  state.clockTime = SHOT_TIME;
  if (shotName === 'cover') return stageCoverShot(state);
  if (shotName === 'dialogue') return stageDialogueShot(state);
  if (shotName === 'chime') return stageChimeShot(state);
  if (shotName === 'ending') return stageEndingShot(state);
  return { mouseX: 640, mouseY: 400 };
}

// The cover: mid-story. Mira has traded nothing yet — fish and a spare gear
// in her pockets, the fish selected, Miso guarding the crank on the bench,
// Bram mid-warning, the stopped clock behind them all.
function stageCoverShot(state) {
  const f = state.flags;
  f.talkedToBram = true;
  f.knowsCatTookCrank = true;
  f.knowsFishTrade = true;
  f.fishTaken = true;
  f.gearTaken = true;
  state.inventory = ['fish', 'gear'];
  state.selectedItem = 'fish';
  state.verb = 'use';
  state.objective = 'Miso took the winding crank. Trade her a fish for it.';
  // Mira stands by the tower door, clear of the dialogue box (x 150..1130),
  // facing back toward Miso and Bram so she reads whole in the cover.
  placeMira(state, 1170, 584, -1);
  playScript(state.dialogue, 'cover_moment');
  return { mouseX: 518, mouseY: 372, hoverHotspot: 'cat' };
}

// The dialogue shot: Bram's conversation tree open, three choices on show.
function stageDialogueShot(state) {
  const f = state.flags;
  f.talkedToBram = true;
  f.knowsCatTookCrank = true;
  f.gearTaken = true;
  state.inventory = ['gear'];
  state.objective = 'Miso took the winding crank. Get it back — she trades for fish.';
  placeMira(state, 838, 582, 1);
  playScript(state.dialogue, 'bram_first_talk');
  while (state.dialogue.lines.length > 0) advanceDialogue(state.dialogue);
  return { mouseX: 640, mouseY: 520, hoverChoice: 0 };
}

// The chime: crank installed, six strikes ringing out in light, the bench
// drawer sprung open with the tower key gleaming inside.
function stageChimeShot(state) {
  const f = state.flags;
  f.talkedToBram = true;
  f.knowsCatTookCrank = true;
  f.knowsFishTrade = true;
  f.knowsDrawerMechanism = true;
  f.fishTaken = true;
  f.gearTaken = true;
  f.catFed = true;
  f.crankDropped = true;
  f.crankTaken = true;
  f.crankInstalled = true;
  f.clockChimed = true;
  f.drawerOpen = true;
  state.chimeAt = SHOT_TIME - 1.15;
  state.inventory = ['gear'];
  state.verb = 'take';
  state.objective = 'The bench drawer clicked open. Take the tower key.';
  placeMira(state, 560, 584, 1);
  return { mouseX: 365, mouseY: 500, hoverHotspot: 'drawer' };
}

// The ending: tower door open on the sunset, bells ringing, Miso wearing
// her ribbon, and the play-again card.
function stageEndingShot(state) {
  const f = state.flags;
  f.talkedToBram = true;
  f.knowsCatTookCrank = true;
  f.knowsFishTrade = true;
  f.knowsDrawerMechanism = true;
  f.fishTaken = true;
  f.gearTaken = true;
  f.gearGiven = true;
  f.teaPoured = true;
  f.catSlappedMira = true;
  f.catFed = true;
  f.crankDropped = true;
  f.crankTaken = true;
  f.crankInstalled = true;
  f.clockChimed = true;
  f.drawerOpen = true;
  f.keyTaken = true;
  f.doorOpen = true;
  f.ended = true;
  state.chimeAt = SHOT_TIME - 30;
  state.stats.slaps = 1;
  state.stats.endedAt = SHOT_TIME;
  state.inventory = ['key', 'gear'];
  state.objective = 'The tower bells ring over the rooftops.';
  placeMira(state, 985, 584, 1);
  return { mouseX: 640, mouseY: 400 };
}

function placeMira(state, x, y, facing) {
  state.mira.x = x;
  state.mira.y = y;
  state.mira.targetX = x;
  state.mira.targetY = y;
  state.mira.facing = facing;
  state.mira.walking = false;
  state.mira.walkPhase = 0;
}

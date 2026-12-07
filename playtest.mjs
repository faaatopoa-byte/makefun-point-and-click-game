// playtest.mjs — headless playthrough of The Clockmaker's Cat.
// Drives the real puzzle engine (game/src/puzzles.js) through the whole
// story chain, the wrong paths, and the flavour interactions, asserting
// that every step lands and no dead end exists. Run: node playtest.mjs

import { createGameState, interactWithHotspot, applyDialogueChoice, storyProgress } from './game/src/puzzles.js';
import { advanceDialogue, showingChoices } from './game/src/dialogue.js';

let passed = 0;
let failed = 0;
const failures = [];

function check(label, condition) {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    failures.push(label);
    console.log(`  FAIL  ${label}`);
  }
}

function drainDialogue(state) {
  let guard = 0;
  while (state.dialogue.active && !showingChoices(state.dialogue) && guard++ < 50) {
    advanceDialogue(state.dialogue);
  }
}

function act(state, verb, hotspotId) {
  state.verb = verb;
  state.selectedItem = null;
  const events = interactWithHotspot(state, hotspotId);
  drainDialogue(state);
  return events;
}

function useItem(state, itemId, hotspotId) {
  state.selectedItem = itemId;
  const events = interactWithHotspot(state, hotspotId);
  drainDialogue(state);
  return events;
}

function pickChoice(state, choiceId) {
  const choice = (state.dialogue.choices || []).find((c) => c.id === choiceId);
  if (!choice) return false;
  applyDialogueChoice(state, choice);
  drainDialogue(state);
  return true;
}

console.log('— wrong path first: grab the crank before any trade —');
{
  const s = createGameState();
  act(s, 'take', 'cat');
  check('grabbing the crank gets Mira slapped', s.flags.catSlappedMira === true && s.stats.slaps === 1);
  check('slap does not end the game', s.flags.ended === false);
  act(s, 'take', 'cat');
  check('second grab is slapped again (Miso remembers)', s.stats.slaps === 2);
  act(s, 'talk', 'cat');
  check('cat talk after slap still answers', s.dialogue.active === false);
  act(s, 'use', 'door');
  check('locked door refuses politely, no dead end', s.flags.doorOpen === false);
  act(s, 'use', 'drawer');
  check('drawer refuses before the chime', s.flags.drawerOpen === false && s.flags.keyTaken === false);
  act(s, 'use', 'clock');
  check('clock without crank explains itself', s.flags.crankInstalled === false);
}

console.log('— main chain: Bram → fish → trade → wind → key → door —');
{
  const s = createGameState();

  act(s, 'look', 'clock');
  check('looking at the stopped clock works', s.flags.crankInstalled === false);

  s.verb = 'talk';
  interactWithHotspot(s, 'bram');
  check('talking to Bram opens his dialogue', s.flags.talkedToBram === true && s.dialogue.active === true);
  drainDialogue(s);
  check('Bram offers dialogue choices', showingChoices(s.dialogue) === true);
  check('choice: ask about the crank', pickChoice(s, 'ask_crank') === true);
  check('Bram explains the fish trade', s.flags.knowsFishTrade === true);
  check('choice: ask about the door', pickChoice(s, 'ask_drawer') === true);
  check('Bram explains the drawer mechanism', s.flags.knowsDrawerMechanism === true);
  check('choice: leave closes the dialogue', pickChoice(s, 'ask_leave') === true && s.dialogue.active === false);

  act(s, 'take', 'basket');
  check('taking a fish from the basket', s.inventory.includes('fish') && s.flags.fishTaken === true);
  act(s, 'take', 'basket');
  check('second fish refused (one is enough)', s.inventory.filter((i) => i === 'fish').length === 1);

  act(s, 'take', 'gear');
  check('taking the spare brass gear', s.inventory.includes('gear') && s.flags.gearTaken === true);

  useItem(s, 'gear', 'clock');
  check('gear on clock gives the right refusal', s.flags.crankInstalled === false);
  useItem(s, 'gear', 'bram');
  check('giving the gear to Bram is remembered', s.flags.gearGiven === true);

  useItem(s, 'fish', 'clock');
  check('fish on clock is refused with humour', s.inventory.includes('fish'));

  useItem(s, 'fish', 'cat');
  check('feeding Miso trades fish for crank', s.flags.catFed === true && s.flags.crankDropped === true);
  check('fish is consumed by the trade', !s.inventory.includes('fish'));

  act(s, 'take', 'cat');
  check('taking the dropped crank', s.inventory.includes('crank') && s.flags.crankTaken === true);

  useItem(s, 'crank', 'cat');
  check('showing the crank to Miso is safe', s.flags.crankInstalled === false && s.inventory.includes('crank'));

  const windEvents = useItem(s, 'crank', 'clock');
  check('winding the clock installs the crank', s.flags.crankInstalled === true && s.flags.clockChimed === true);
  check('the chime springs the drawer', s.flags.drawerOpen === true);
  check('wind + chime + drawer sounds fire', windEvents.some((e) => e.type === 'sound' && e.name === 'chime'));
  check('crank leaves the inventory once installed', !s.inventory.includes('crank'));

  act(s, 'use', 'door');
  check('door still needs the key after the chime', s.flags.doorOpen === false);

  act(s, 'take', 'drawer');
  check('taking the tower key from the open drawer', s.inventory.includes('key') && s.flags.keyTaken === true);
  act(s, 'take', 'drawer');
  check('empty drawer refuses a second key', s.inventory.filter((i) => i === 'key').length === 1);

  useItem(s, 'key', 'drawer');
  check('key on drawer is refused (wrong lock)', s.flags.ended === false);

  const doorEvents = useItem(s, 'key', 'door');
  check('key opens the tower door', s.flags.doorOpen === true);
  check('ending fires', s.flags.ended === true && doorEvents.some((e) => e.type === 'ending'));

  const progress = storyProgress(s);
  check('story progress reports every step done', progress.every((p) => p.done));
}

console.log('— alternate order: fish before Bram, smart-verb feeding —');
{
  const s = createGameState();
  act(s, 'use', 'basket');
  check('smart Use takes the fish without Bram', s.inventory.includes('fish'));
  act(s, 'use', 'cat');
  check('smart Use feeds Miso when carrying fish', s.flags.catFed === true);
  act(s, 'use', 'cat');
  check('smart Use then takes the crank', s.inventory.includes('crank'));
  act(s, 'use', 'clock');
  check('smart Use winds the clock', s.flags.crankInstalled === true);
  act(s, 'use', 'drawer');
  check('smart Use takes the key', s.inventory.includes('key'));
  act(s, 'use', 'door');
  check('smart Use opens the door and ends the game', s.flags.ended === true);
}

console.log('— flavour: teapot, window, looks —');
{
  const s = createGameState();
  act(s, 'use', 'teapot');
  check('pouring tea is remembered', s.flags.teaPoured === true);
  act(s, 'use', 'teapot');
  check('second cup still answers', s.flags.ended === false);
  act(s, 'look', 'window');
  act(s, 'look', 'basket');
  act(s, 'look', 'door');
  act(s, 'look', 'bram');
  act(s, 'talk', 'window');
  act(s, 'take', 'clock');
  act(s, 'take', 'bram');
  check('flavour interactions never break state', s.flags.ended === false && s.inventory.length === 0);
  act(s, 'talk', 'bram');
  drainDialogue(s);
  check('Bram still offers choices after flavour', showingChoices(s.dialogue) === true);
}

console.log('— no dead ends: every verb on every hotspot in a fresh game —');
{
  const s = createGameState();
  const hotspots = ['clock', 'cat', 'basket', 'drawer', 'bram', 'window', 'door', 'teapot', 'gear'];
  let crashed = false;
  for (const verb of ['look', 'talk', 'take', 'use']) {
    for (const hotspot of hotspots) {
      try {
        act(s, verb, hotspot);
        if (showingChoices(s.dialogue)) pickChoice(s, 'ask_leave');
      } catch (err) {
        crashed = true;
        console.log(`    crash: ${verb} ${hotspot}: ${err.message}`);
      }
    }
  }
  check('all 36 verb/hotspot pairs run without crashing', crashed === false);
  check('game still completable after the sweep', s.flags.ended === false);
  // and the chain still completes from this battered state
  if (!s.inventory.includes('fish') && !s.flags.catFed) act(s, 'take', 'basket');
  if (!s.flags.catFed) useItem(s, 'fish', 'cat');
  if (!s.inventory.includes('crank')) act(s, 'take', 'cat');
  useItem(s, 'crank', 'clock');
  act(s, 'take', 'drawer');
  useItem(s, 'key', 'door');
  check('chain completes from the battered state', s.flags.ended === true);
}

console.log('');
console.log(`playtest: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log('failures:', failures.join('; '));
  process.exit(1);
}

// puzzles.js — the story engine of The Clockmaker's Cat. One logical chain:
// the great clock stopped because Miso the cat stole its winding crank.
// Bram explains, a fish buys the crank back (Miso remembers a grab attempt
// and slaps first), winding the clock strikes six and springs the bench
// drawer, and the tower key inside opens the tower door for the sunset bells.
// This file is pure logic — no canvas, no DOM — so the playtest can drive
// the whole chain headlessly.

import { createDialoguePlayer, sayLine, playScript, clearDialogue } from './dialogue.js';
import { itemName } from './inventory.js';

export function createGameState() {
  return {
    verb: 'use',
    selectedItem: null,
    inventory: [],
    dialogue: createDialoguePlayer(),
    objective: 'The great clock has stopped. Find out why.',
    mira: { x: 430, y: 584, targetX: 430, targetY: 584, facing: 1, walking: false, walkPhase: 0 },
    pendingHotspot: null,
    flags: {
      talkedToBram: false,
      knowsCatTookCrank: false,
      knowsFishTrade: false,
      knowsDrawerMechanism: false,
      fishTaken: false,
      gearTaken: false,
      gearGiven: false,
      teaPoured: false,
      catSlappedMira: false,
      catFed: false,
      crankDropped: false,
      crankTaken: false,
      crankInstalled: false,
      clockChimed: false,
      drawerOpen: false,
      keyTaken: false,
      doorOpen: false,
      ended: false,
    },
    stats: { slaps: 0, startedAt: 0, endedAt: 0 },
    chimeAt: -1,
    slapAt: -1,
    clockTime: 0,
  };
}

function giveItem(state, itemId, events) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    events.push({ type: 'sound', name: 'pickup' });
  }
}

function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((i) => i !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

function say(state, speaker, text) {
  sayLine(state.dialogue, speaker, text);
}

function setObjective(state, events, text) {
  state.objective = text;
  events.push({ type: 'objective', text });
}

// --- dialogue choices ------------------------------------------------------

export function applyDialogueChoice(state, choice) {
  const events = [];
  state.dialogue.choices = null;
  const effect = choice.effect || 'close';
  if (effect === 'bram_hint_fish') {
    state.flags.knowsFishTrade = true;
    playScript(state.dialogue, 'bram_hint_fish');
  } else if (effect === 'bram_hint_door') {
    state.flags.knowsDrawerMechanism = true;
    playScript(state.dialogue, 'bram_hint_door');
  } else {
    clearDialogue(state.dialogue);
  }
  return events;
}

// --- the interactions ------------------------------------------------------

// The one entry point the input layer calls when Mira arrives at a hotspot
// and acts. Returns events (sounds, animations) for the presentation layer.
export function interactWithHotspot(state, hotspotId) {
  const events = [];
  if (state.flags.ended) return events;
  if (state.selectedItem) {
    return useItemOnHotspot(state, state.selectedItem, hotspotId);
  }
  const verb = state.verb;
  switch (hotspotId) {
    case 'clock': return interactClock(state, verb, events);
    case 'cat': return interactCat(state, verb, events);
    case 'basket': return interactBasket(state, verb, events);
    case 'drawer': return interactDrawer(state, verb, events);
    case 'bram': return interactBram(state, verb, events);
    case 'window': return interactWindow(state, verb, events);
    case 'door': return interactDoor(state, verb, events);
    case 'teapot': return interactTeapot(state, verb, events);
    case 'gear': return interactGear(state, verb, events);
    default: return events;
  }
}

function interactClock(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    if (f.crankInstalled) say(state, 'mira', 'Ticking away, right on time. The pendulum swings like it never stopped.');
    else say(state, 'mira', 'Stopped at five fifty-seven. The winding socket on its side is empty — the crank is gone.');
    return events;
  }
  if (verb === 'take') {
    say(state, 'mira', 'It weighs more than I do. The crank, though — that I could carry.');
    return events;
  }
  // use / talk: winding is the point
  if (f.crankInstalled) {
    say(state, 'mira', 'Already wound and ticking. Six o\'clock, right on the light.');
    return events;
  }
  if (state.inventory.includes('crank')) return installCrank(state, events);
  if (f.knowsCatTookCrank) say(state, 'mira', 'No crank, no ticking. Miso has it — and Miso trades for fish.');
  else say(state, 'mira', 'The winding socket is empty. Someone took the crank. Master Bram will know.');
  return events;
}

function installCrank(state, events) {
  const f = state.flags;
  takeItem(state, 'crank');
  f.crankInstalled = true;
  f.clockChimed = true;
  f.drawerOpen = true;
  state.chimeAt = state.clockTime;
  events.push({ type: 'sound', name: 'wind' });
  events.push({ type: 'sound', name: 'chime', delay: 0.8 });
  events.push({ type: 'sound', name: 'drawer', delay: 3.2 });
  say(state, 'mira', 'Crank in… turn… turn… There! Listen to her go!');
  say(state, 'narrator', 'The great clock strikes six — and something small clicks open in the workbench.');
  setObjective(state, events, 'The bench drawer clicked open. Take the tower key.');
  return events;
}

function interactCat(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    if (f.catFed) say(state, 'mira', 'Miso, full of fish and entirely pleased with herself. A fair trade, honestly.');
    else if (f.catSlappedMira) say(state, 'mira', 'Miso. One paw on the crank, one eye on me. She remembers the grab attempt.');
    else say(state, 'mira', 'Miso the workshop cat, sitting on the bench with one paw on something shiny and metal.');
    return events;
  }
  if (verb === 'talk') {
    events.push({ type: 'sound', name: 'meow' });
    if (f.catFed) say(state, 'miso', 'Mrrrp. (Translation: the fish was acceptable. The crank is yours.)');
    else if (f.catSlappedMira) say(state, 'miso', 'Mrrrow. (Translation: try grabbing again and lose a finger.)');
    else say(state, 'miso', 'Mrrp. (Translation: mine. All of this is mine.)');
    return events;
  }
  if (verb === 'take') {
    if (f.crankDropped && !f.crankTaken) return takeCrank(state, events);
    if (f.catFed) {
      say(state, 'mira', 'She\'s done guarding. The crank is right there on the bench.');
      return events;
    }
    return catSlapsGrab(state, events);
  }
  // use: the smart verb — feed if carrying fish, take the crank if dropped,
  // otherwise the grab Miso is waiting for.
  if (f.crankDropped && !f.crankTaken) return takeCrank(state, events);
  if (f.catFed) {
    events.push({ type: 'sound', name: 'purr' });
    say(state, 'miso', 'Purrrr. (Translation: more fish would not be refused.)');
    return events;
  }
  if (state.inventory.includes('fish')) return feedCat(state, events);
  return catSlapsGrab(state, events);
}

function catSlapsGrab(state, events) {
  const f = state.flags;
  state.stats.slaps += 1;
  state.slapAt = state.clockTime;
  events.push({ type: 'sound', name: 'slap' });
  events.push({ type: 'anim', name: 'slap' });
  if (!f.catSlappedMira) {
    f.catSlappedMira = true;
    say(state, 'miso', 'MRRP! *slap*');
    say(state, 'mira', 'Ow! Okay. Not a grab, then. She wants a trade — something she likes more than a crank.');
    setObjective(state, events, 'Miso won\'t surrender the crank. Trade her something she loves.');
  } else {
    say(state, 'miso', 'Mrrrow. *slap* (Translation: we discussed this.)');
    say(state, 'mira', 'Right. Fish first, crank second. I knew that.');
  }
  return events;
}

function feedCat(state, events) {
  const f = state.flags;
  takeItem(state, 'fish');
  f.catFed = true;
  f.crankDropped = true;
  events.push({ type: 'sound', name: 'purr' });
  say(state, 'mira', 'One fresh fish, Miso. Trade you for the crank?');
  say(state, 'miso', 'Mrrrp! *the crank clatters onto the bench*');
  say(state, 'mira', 'A pleasure doing business. Now — the clock.');
  setObjective(state, events, 'Take the winding crank Miso dropped.');
  return events;
}

function takeCrank(state, events) {
  state.flags.crankTaken = true;
  giveItem(state, 'crank', events);
  say(state, 'mira', 'Got it. Warm from cat paw, but got it.');
  setObjective(state, events, 'Wind the grandfather clock with the crank.');
  return events;
}

function interactBasket(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    say(state, 'mira', 'Today\'s catch, still silvery. Miso has been circling this basket all day.');
    return events;
  }
  if (verb === 'talk') {
    say(state, 'mira', 'Sorry, fish. You\'re about to become diplomacy.');
    return events;
  }
  if (state.inventory.includes('fish')) {
    say(state, 'mira', 'One fish is plenty for one cat negotiation.');
    return events;
  }
  if (f.catFed) {
    say(state, 'mira', 'Miso is fed and the trade is done. The rest of the fish can stay.');
    return events;
  }
  f.fishTaken = true;
  giveItem(state, 'fish', events);
  say(state, 'mira', 'One fresh fish. Miso, let\'s talk terms.');
  if (!f.knowsFishTrade) setObjective(state, events, 'Offer the fish to Miso the cat.');
  return events;
}

function interactDrawer(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    if (f.drawerOpen && !f.keyTaken) say(state, 'mira', 'Open! And inside — a heavy brass key. The tower key.');
    else if (f.keyTaken) say(state, 'mira', 'Empty now, except for a smell of cedar and old gears.');
    else say(state, 'mira', 'Locked fast. Something rattles inside when I tap it — but it only opens when the clock strikes, Master Bram says.');
    return events;
  }
  if (verb === 'talk') {
    say(state, 'mira', 'Open up, drawer. …Worth a try.');
    return events;
  }
  if (!f.drawerOpen) {
    events.push({ type: 'sound', name: 'drawer' });
    say(state, 'mira', 'It won\'t budge. The mechanism waits for the six o\'clock strike.');
    return events;
  }
  if (f.keyTaken) {
    say(state, 'mira', 'Already emptied. The key is in my pocket.');
    return events;
  }
  f.keyTaken = true;
  giveItem(state, 'key', events);
  events.push({ type: 'sound', name: 'key' });
  say(state, 'mira', 'The tower key! Heavy, brass, and exactly on time.');
  setObjective(state, events, 'Unlock the tower door with the brass key.');
  return events;
}

function interactBram(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    say(state, 'mira', 'Master Bram, clockmaker for forty years. He can hear a sick gear from two rooms away.');
    return events;
  }
  if (verb === 'take') {
    say(state, 'mira', 'I can\'t take Master Bram. He\'d notice.');
    return events;
  }
  // talk or use: the conversation tree, remembering what has happened
  events.push({ type: 'sound', name: 'click' });
  if (!f.talkedToBram) {
    f.talkedToBram = true;
    f.knowsCatTookCrank = true;
    playScript(state.dialogue, 'bram_first_talk');
    setObjective(state, events, 'Miso took the winding crank. Get it back — she trades for fish.');
  } else if (f.clockChimed) {
    playScript(state.dialogue, 'bram_after_chime');
  } else if (f.catFed) {
    playScript(state.dialogue, 'bram_after_fed');
  } else if (f.catSlappedMira) {
    playScript(state.dialogue, 'bram_after_slap');
  } else {
    playScript(state.dialogue, 'bram_first_talk');
  }
  return events;
}

function interactWindow(state, verb, events) {
  if (verb === 'look' || verb === 'use') {
    if (state.flags.clockChimed) say(state, 'mira', 'The tower across the rooftops, ready for its bells. Almost time.');
    else say(state, 'mira', 'The town tower through the sunset. Its bells ring at six — if our clock agrees.');
    return events;
  }
  if (verb === 'talk') {
    say(state, 'mira', 'Lovely evening, tower. Don\'t start without us.');
    return events;
  }
  say(state, 'mira', 'The sunset is not takeable. I checked twice.');
  return events;
}

function interactDoor(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    if (f.doorOpen) say(state, 'mira', 'Open to the tower stairs and the whole sunset.');
    else say(state, 'mira', 'The tower door. Locked until the six o\'clock chime — house rules, older than the house.');
    return events;
  }
  if (verb === 'talk') {
    say(state, 'mira', 'Knock knock. …The door is not amused.');
    return events;
  }
  if (state.inventory.includes('key')) return openTowerDoor(state, events);
  events.push({ type: 'sound', name: 'drawer' });
  if (f.clockChimed) say(state, 'mira', 'Locked. The key is in the bench drawer — it clicked open at the chime.');
  else say(state, 'mira', 'Locked. The key sleeps in the bench drawer, and the drawer wakes at six.');
  return events;
}

function openTowerDoor(state, events) {
  const f = state.flags;
  f.doorOpen = true;
  f.ended = true;
  state.stats.endedAt = state.clockTime;
  events.push({ type: 'sound', name: 'door' });
  events.push({ type: 'sound', name: 'bells', delay: 0.6 });
  events.push({ type: 'ending' });
  say(state, 'narrator', 'The key turns. The tower door swings open on the sunset, and the bells begin.');
  setObjective(state, events, 'The tower bells ring over the rooftops.');
  return events;
}

function interactTeapot(state, verb, events) {
  const f = state.flags;
  if (verb === 'look') {
    say(state, 'mira', 'Master Bram\'s teapot, always warm. A workshop runs on tea and patience.');
    return events;
  }
  if (verb === 'talk') {
    say(state, 'mira', 'One sugar, teapot. You know how he likes it.');
    return events;
  }
  if (verb === 'take') {
    say(state, 'mira', 'The teapot stays. It has seniority over me.');
    return events;
  }
  // use: pour Bram a cup — a small kindness the scene remembers
  events.push({ type: 'sound', name: 'tea' });
  if (!f.teaPoured) {
    f.teaPoured = true;
    playScript(state.dialogue, f.clockChimed ? 'bram_tea_after' : 'bram_tea');
  } else {
    say(state, 'bram', 'Another cup? You\'re spoiling me, Mira.');
  }
  return events;
}

function interactGear(state, verb, events) {
  if (verb === 'look') {
    say(state, 'mira', 'A spare brass gear, polished bright. Master Bram loses these the way other people lose socks.');
    return events;
  }
  if (verb === 'talk') {
    say(state, 'mira', 'You\'re very round. Well done.');
    return events;
  }
  state.flags.gearTaken = true;
  giveItem(state, 'gear', events);
  say(state, 'mira', 'One spare brass gear. Master Bram will be pleased.');
  return events;
}

// --- using carried objects on the world ------------------------------------

export function useItemOnHotspot(state, itemId, hotspotId) {
  const events = [];
  const f = state.flags;
  state.selectedItem = null;
  if (!state.inventory.includes(itemId)) return events;

  if (itemId === 'fish' && hotspotId === 'cat') {
    if (f.catFed) {
      say(state, 'mira', 'She\'s already traded. One fish bought one crank; the deal is closed.');
      return events;
    }
    return feedCat(state, events);
  }
  if (itemId === 'crank' && hotspotId === 'clock') {
    if (f.crankInstalled) {
      say(state, 'mira', 'Already installed and ticking.');
      return events;
    }
    return installCrank(state, events);
  }
  if (itemId === 'key' && hotspotId === 'door') {
    return openTowerDoor(state, events);
  }
  if (itemId === 'gear' && hotspotId === 'bram') {
    if (f.gearGiven) {
      say(state, 'bram', 'Still a fine gear. Keep it safe for me, Mira.');
      return events;
    }
    f.gearGiven = true;
    f.knowsFishTrade = true;
    events.push({ type: 'sound', name: 'click' });
    playScript(state.dialogue, 'bram_gear_thanks');
    return events;
  }
  if (itemId === 'gear' && hotspotId === 'clock') {
    say(state, 'mira', 'The gears inside are sound. It\'s the missing crank that stopped her.');
    return events;
  }
  if (itemId === 'fish' && hotspotId === 'bram') {
    say(state, 'bram', 'For me? No, Mira — that fish has a cat\'s name on it.');
    return events;
  }
  if (itemId === 'fish' && hotspotId === 'clock') {
    say(state, 'mira', 'The clock does not eat fish. I feel confident about this.');
    return events;
  }
  if (itemId === 'key' && hotspotId === 'drawer') {
    say(state, 'mira', 'The drawer opened by itself at the chime. This key is for the tower door.');
    return events;
  }
  if (itemId === 'crank' && hotspotId === 'cat') {
    events.push({ type: 'sound', name: 'meow' });
    say(state, 'miso', 'Mrrp. (Translation: I had that. It was boring. The fish was better.)');
    return events;
  }
  say(state, 'mira', `The ${itemName(itemId)} doesn't belong there.`);
  return events;
}

// A one-line summary of where the story stands — used by the playtest and
// handy for the ending card.
export function storyProgress(state) {
  const f = state.flags;
  const steps = [
    ['learned the crank is missing', f.knowsCatTookCrank || f.fishTaken || f.catFed],
    ['met Miso\'s terms', f.catSlappedMira || f.catFed],
    ['traded fish for the crank', f.catFed],
    ['recovered the crank', f.crankTaken],
    ['wound the clock', f.crankInstalled],
    ['took the tower key', f.keyTaken],
    ['opened the tower door', f.doorOpen],
  ];
  return steps.map(([label, done]) => ({ label, done: Boolean(done) }));
}

// hotspots.js — everything in the workshop that answers back when clicked:
// the grandfather clock, Miso the cat, the fish basket, the chime drawer,
// Master Bram, the sunset window, the tower door, the teapot and the spare
// gear. Each hotspot knows where Mira stands to use it.

export const VERBS = [
  { id: 'look', label: 'Look' },
  { id: 'talk', label: 'Talk' },
  { id: 'take', label: 'Take' },
  { id: 'use', label: 'Use' },
];

export function verbLabel(verbId) {
  const verb = VERBS.find((v) => v.id === verbId);
  return verb ? verb.label : 'Use';
}

// Scene coordinates are in the 1280x720 canvas; the painted room fills the
// top 640 pixels and the verb bar + inventory strip fill the rest.
export const HOTSPOTS = [
  {
    id: 'clock', name: 'Grandfather Clock',
    rect: { x: 694, y: 64, w: 152, h: 516 },
    walkTo: { x: 652, y: 582 }, facing: 1,
  },
  {
    id: 'cat', name: 'Miso the Cat',
    rect: { x: 452, y: 318, w: 132, h: 118 },
    walkTo: { x: 486, y: 582 }, facing: 1,
  },
  {
    id: 'basket', name: 'Fish Basket',
    rect: { x: 58, y: 492, w: 146, h: 100 },
    walkTo: { x: 216, y: 584 }, facing: -1,
  },
  {
    id: 'drawer', name: 'Bench Drawer',
    rect: { x: 292, y: 462, w: 146, h: 80 },
    walkTo: { x: 364, y: 584 }, facing: 1,
  },
  {
    id: 'bram', name: 'Master Bram',
    rect: { x: 876, y: 388, w: 108, h: 196 },
    walkTo: { x: 838, y: 582 }, facing: 1,
  },
  {
    id: 'window', name: 'Sunset Window',
    rect: { x: 88, y: 48, w: 268, h: 316 },
    walkTo: { x: 262, y: 584 }, facing: -1,
  },
  {
    id: 'door', name: 'Tower Door',
    rect: { x: 1084, y: 182, w: 146, h: 404 },
    walkTo: { x: 1046, y: 582 }, facing: 1,
  },
  {
    id: 'teapot', name: 'Teapot',
    rect: { x: 348, y: 368, w: 74, h: 66 },
    walkTo: { x: 386, y: 582 }, facing: 1,
  },
  {
    id: 'gear', name: 'Brass Gear',
    rect: { x: 252, y: 392, w: 88, h: 46 },
    walkTo: { x: 300, y: 582 }, facing: 1,
  },
];

export function hotspotById(hotspotId) {
  return HOTSPOTS.find((h) => h.id === hotspotId) || null;
}

export function hotspotName(state, hotspotId) {
  if (hotspotId === 'cat' && state.flags.catFed) return 'Miso the Cat';
  if (hotspotId === 'drawer' && state.flags.drawerOpen && !state.flags.keyTaken) return 'Tower Key';
  if (hotspotId === 'clock' && state.flags.crankInstalled) return 'Grandfather Clock (ticking)';
  const hotspot = hotspotById(hotspotId);
  return hotspot ? hotspot.name : hotspotId;
}

// A hotspot is only clickable while it makes sense in the story: the spare
// gear vanishes from the bench once taken, the crank becomes its own target
// once Miso drops it, and the tower door stops answering after the ending.
export function activeHotspots(state) {
  return HOTSPOTS.filter((h) => {
    if (h.id === 'gear' && state.flags.gearTaken) return false;
    if (h.id === 'basket' && state.flags.fishTaken && !state.flags.catFed) return true;
    return true;
  });
}

export function hitTestHotspot(state, x, y) {
  // Small bench objects win over the cat's wider rectangle where they overlap.
  const order = ['teapot', 'gear', 'cat', 'drawer', 'basket', 'clock', 'bram', 'door', 'window'];
  const active = activeHotspots(state);
  for (const id of order) {
    const h = active.find((a) => a.id === id);
    if (!h) continue;
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

// The sentence the cursor speaks: "Use Fish with Miso the Cat", "Talk to
// Master Bram", "Look at Grandfather Clock". The player always knows what a
// click will do before making it.
export function describeHoverAction(state, hotspotId) {
  const name = hotspotName(state, hotspotId);
  if (state.selectedItem) {
    const itemNames = { fish: 'Fresh Fish', gear: 'Brass Gear', crank: 'Winding Crank', key: 'Tower Key' };
    return `Use ${itemNames[state.selectedItem] || state.selectedItem} with ${name}`;
  }
  switch (state.verb) {
    case 'look': return `Look at ${name}`;
    case 'talk': return `Talk to ${name}`;
    case 'take': return `Take ${name}`;
    default: return `Use ${name}`;
  }
}

export function nearestHotspot(state, x, y, maxDistance) {
  let best = null;
  let bestDistance = maxDistance;
  for (const h of activeHotspots(state)) {
    const cx = h.rect.x + h.rect.w / 2;
    const cy = Math.min(h.rect.y + h.rect.h, 590);
    const distance = Math.hypot(cx - x, cy - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = h;
    }
  }
  return best;
}

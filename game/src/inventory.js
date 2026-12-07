// inventory.js — the objects Mira can carry, their painted icons, and the
// inventory strip along the bottom of the screen.

export const ITEMS = {
  fish: { id: 'fish', name: 'Fresh Fish', hint: 'A silvery fish from the basket. Someone furry would love this.' },
  gear: { id: 'gear', name: 'Brass Gear', hint: 'A spare gear from the bench, polished bright.' },
  crank: { id: 'crank', name: 'Winding Crank', hint: 'The grandfather clock\'s winding crank. Miso guarded it well.' },
  key: { id: 'key', name: 'Tower Key', hint: 'A heavy brass key, still warm from the drawer.' },
};

export function itemName(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}

export function drawItemIcon(ctx, itemId, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 40;
  ctx.scale(s, s);
  if (itemId === 'fish') drawFishIcon(ctx);
  else if (itemId === 'gear') drawGearIcon(ctx);
  else if (itemId === 'crank') drawCrankIcon(ctx);
  else if (itemId === 'key') drawKeyIcon(ctx);
  ctx.restore();
}

function drawFishIcon(ctx) {
  ctx.fillStyle = '#9fc6d8';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fa9bd';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(19, -8);
  ctx.lineTo(19, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d8496';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-4, 0, 5, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#20303a';
  ctx.beginPath();
  ctx.arc(-11, -1.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawGearIcon(ctx) {
  ctx.fillStyle = '#d9a84e';
  ctx.strokeStyle = '#9a7226';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x1 = Math.cos(a) * 10, y1 = Math.sin(a) * 10;
    const x2 = Math.cos(a + 0.28) * 15, y2 = Math.sin(a + 0.28) * 15;
    const x3 = Math.cos(a + 0.5) * 15, y3 = Math.sin(a + 0.5) * 15;
    const x4 = Math.cos(a + 0.78) * 10, y4 = Math.sin(a + 0.78) * 10;
    if (i === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a5a1e';
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrankIcon(ctx) {
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(2, 10);
  ctx.lineTo(2, -8);
  ctx.lineTo(13, -8);
  ctx.stroke();
  ctx.strokeStyle = '#8d939e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(2, 10);
  ctx.lineTo(2, -8);
  ctx.lineTo(13, -8);
  ctx.stroke();
  ctx.fillStyle = '#6e4a2f';
  ctx.beginPath();
  ctx.ellipse(13, -8, 4.5, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a4f58';
  ctx.fillRect(-18, 6, 6, 8);
}

function drawKeyIcon(ctx) {
  ctx.strokeStyle = '#e3b959';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-10, 0, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(11, 6);
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 8);
  ctx.stroke();
}

// The strip: a row of wooden slots. Returns the slot rectangles so input
// handling and rendering always agree on where each object sits.
export function inventorySlotRects(state, stripX, stripY) {
  const rects = [];
  const slotW = 86, slotH = 62, gap = 10;
  const totalW = Math.max(4, state.inventory.length) * (slotW + gap) - gap;
  const startX = stripX - totalW / 2;
  for (let i = 0; i < Math.max(4, state.inventory.length); i++) {
    rects.push({ x: startX + i * (slotW + gap), y: stripY, w: slotW, h: slotH, item: state.inventory[i] || null });
  }
  return rects;
}

export function drawInventoryStrip(ctx, state, stripX, stripY, hoveredItem) {
  const rects = inventorySlotRects(state, stripX, stripY);
  for (const r of rects) {
    const selected = r.item && r.item === state.selectedItem;
    const hovered = r.item && r.item === hoveredItem;
    ctx.fillStyle = selected ? '#5a3d22' : '#3a2a1c';
    ctx.strokeStyle = selected ? '#f2c14e' : (hovered ? '#d8b98a' : '#241812');
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    if (r.item) {
      drawItemIcon(ctx, r.item, r.x + r.w / 2, r.y + 24, 40);
      ctx.font = '600 12.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = selected ? '#ffe9b0' : '#e8d9c0';
      ctx.fillText(itemName(r.item), r.x + r.w / 2, r.y + 54);
    } else {
      ctx.fillStyle = 'rgba(232,217,192,0.16)';
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return rects;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

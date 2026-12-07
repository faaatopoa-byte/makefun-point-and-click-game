// scene-workshop.js — the painted room: a clockmaker's workshop at dusk.
// Layered canvas painting with one clear focal point (the grandfather clock
// in warm lamplight), an arched window onto the town tower, a workbench of
// gears, and the tower door. The scene reacts to the story: the pendulum
// swings once wound, the drawer springs at the chime, the door opens onto
// the sunset at the end.

export const SCENE = { width: 1280, height: 640 };
export const CLOCK = { x: 694, y: 64, w: 152, h: 516, faceX: 770, faceY: 176, faceR: 60 };
export const BENCH = { x: 230, topY: 430, w: 390, frontY: 446, bottomY: 562 };
export const CAT_SPOT = { x: 518, benchY: 432 };
export const DOOR = { x: 1084, y: 182, w: 146, h: 404 };

function gradientRect(ctx, x, y, w, h, stops, vertical = true) {
  const grad = vertical ? ctx.createLinearGradient(x, y, x, y + h) : ctx.createLinearGradient(x, y, x + w, y);
  for (const [offset, color] of stops) grad.addColorStop(offset, color);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWorkshopScene(ctx, state, time) {
  drawRoomShell(ctx);
  drawSunsetWindow(ctx, time);
  drawWallShelf(ctx);
  drawBlueprintFrame(ctx);
  drawTowerDoor(ctx, state, time);
  drawGrandfatherClock(ctx, state, time);
  drawWorkbench(ctx, state, time);
  drawFishBasket(ctx, state);
  drawCrankOnBench(ctx, state, time);
  drawHangingLamp(ctx, time);
  drawLightShaftAndDust(ctx, time);
  if (state.flags.crankInstalled) drawChimeGlow(ctx, state, time);
}

function drawRoomShell(ctx) {
  // plaster wall, warm in the lamplight, cooler toward the corners
  gradientRect(ctx, 0, 0, 1280, 640, [[0, '#7d563c'], [0.55, '#6b4630'], [1, '#54341f']]);
  const vignette = ctx.createRadialGradient(640, 300, 220, 640, 320, 900);
  vignette.addColorStop(0, 'rgba(255,190,110,0.10)');
  vignette.addColorStop(1, 'rgba(16,6,10,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 640);
  // wainscot panels
  ctx.fillStyle = '#4c3120';
  ctx.fillRect(0, 462, 1280, 104);
  ctx.strokeStyle = 'rgba(20,10,4,0.5)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 1280; x += 118) {
    ctx.strokeRect(x, 476, 92, 74);
  }
  ctx.fillStyle = '#5d3d26';
  ctx.fillRect(0, 456, 1280, 8);
  // floorboards
  gradientRect(ctx, 0, 566, 1280, 74, [[0, '#6e4a2e'], [1, '#4a2e1a']]);
  ctx.strokeStyle = 'rgba(24,12,4,0.55)';
  ctx.lineWidth = 2;
  [586, 606, 626].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  });
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 96 + (i % 3) * 17;
    ctx.beginPath();
    ctx.moveTo(x, 566 + (i % 2) * 20);
    ctx.lineTo(x - 8, 566 + (i % 2) * 20 + 20);
    ctx.stroke();
  }
  // worn rug under the bench
  ellipse(ctx, 480, 608, 270, 30, '#7a3b3b');
  ellipse(ctx, 480, 606, 238, 24, '#8a4640');
  ellipse(ctx, 480, 604, 150, 15, '#7a3b3b');
  ctx.strokeStyle = 'rgba(242,193,78,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(480, 606, 238, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawSunsetWindow(ctx, time) {
  const x = 88, y = 48, w = 268, h = 316;
  ctx.save();
  // arched opening
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  // sunset sky
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#4a2c5e');
  sky.addColorStop(0.42, '#a24a6e');
  sky.addColorStop(0.72, '#e8763e');
  sky.addColorStop(1, '#f7b955');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // low sun
  const sun = ctx.createRadialGradient(x + 150, y + 238, 4, x + 150, y + 238, 66);
  sun.addColorStop(0, 'rgba(255,230,160,0.95)');
  sun.addColorStop(0.35, 'rgba(255,180,90,0.55)');
  sun.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(x, y, w, h);
  ellipse(ctx, x + 150, y + 238, 21, 21, '#ffe9a8');
  // town tower silhouette with its own little clock
  ctx.fillStyle = '#33203a';
  ctx.fillRect(x + 176, y + 128, 44, 190);
  ctx.beginPath();
  ctx.moveTo(x + 170, y + 130);
  ctx.lineTo(x + 198, y + 92);
  ctx.lineTo(x + 226, y + 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + 196, y + 78, 4, 18);
  ellipse(ctx, x + 198, y + 158, 12, 12, '#f7d98a');
  ctx.strokeStyle = '#33203a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 198, y + 158);
  ctx.lineTo(x + 198, y + 150);
  ctx.moveTo(x + 198, y + 158);
  ctx.lineTo(x + 204, y + 161);
  ctx.stroke();
  ellipse(ctx, x + 198, y + 196, 6, 9, '#f7b955');
  // rooftops
  ctx.fillStyle = '#40264a';
  ctx.beginPath();
  ctx.moveTo(x, y + 300);
  ctx.lineTo(x + 52, y + 268);
  ctx.lineTo(x + 110, y + 292);
  ctx.lineTo(x + 160, y + 262);
  ctx.lineTo(x + 220, y + 296);
  ctx.lineTo(x + w, y + 274);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  [[40, 296], [128, 300], [238, 306]].forEach(([dx, dy]) => ctx.fillRect(x + dx, y + dy, 7, 9));
  // birds drifting home
  ctx.strokeStyle = 'rgba(40,20,40,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const bx = x + 40 + i * 46 + Math.sin(time * 0.35 + i * 2) * 6;
    const by = y + 84 + i * 22 + Math.cos(time * 0.5 + i) * 3;
    const flap = Math.sin(time * 6 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by - flap);
    ctx.quadraticCurveTo(bx, by + 2, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by + 2, bx + 10, by - flap);
    ctx.stroke();
  }
  ctx.restore();
  // frame + muntins
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 178);
  ctx.lineTo(x + w - 4, y + 178);
  ctx.stroke();
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(x - 10, y + h, w + 20, 10);
  // curtains
  ctx.fillStyle = '#6e3550';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 30);
  ctx.quadraticCurveTo(x + 30, y + 130, x + 16, y + 240);
  ctx.quadraticCurveTo(x + 8, y + 290, x + 22, y + 320);
  ctx.lineTo(x - 4, y + 320);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w + 4, y + 30);
  ctx.quadraticCurveTo(x + w - 30, y + 130, x + w - 16, y + 240);
  ctx.quadraticCurveTo(x + w - 8, y + 290, x + w - 22, y + 320);
  ctx.lineTo(x + w + 4, y + 320);
  ctx.closePath();
  ctx.fill();
}

function drawWallShelf(ctx) {
  const y = 196;
  ctx.fillStyle = '#4c3120';
  ctx.fillRect(866, y, 208, 9);
  ctx.fillRect(882, y + 9, 8, 16);
  ctx.fillRect(1050, y + 9, 8, 16);
  // jars of screws and springs
  [[886, 30, '#7fa9bd'], [918, 24, '#b0894e'], [946, 34, '#8a9a6a']].forEach(([x, h, color]) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x, y - h, 22, h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#3a2414';
    ctx.fillRect(x - 1, y - h - 5, 24, 5);
  });
  // books
  const bookColors = ['#7a3b3b', '#2e5f6e', '#6e5a2e', '#4a3a6e'];
  bookColors.forEach((color, i) => {
    const x = 984 + i * 17;
    ctx.fillStyle = color;
    ctx.fillRect(x, y - 38 - (i % 2) * 5, 14, 38 + (i % 2) * 5);
    ctx.fillStyle = 'rgba(242,193,78,0.7)';
    ctx.fillRect(x + 2, y - 32 - (i % 2) * 5, 10, 2);
  });
  // a tiny mantel clock, also stopped — Bram's whole shop waits for six
  ellipse(ctx, 1046, y - 16, 15, 15, '#efe3c8');
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1046, y - 16, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1046, y - 16);
  ctx.lineTo(1046, y - 26);
  ctx.moveTo(1046, y - 16);
  ctx.lineTo(1053, y - 13);
  ctx.stroke();
}

function drawBlueprintFrame(ctx) {
  const x = 428, y = 80, w = 152, h = 132;
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = '#e6d7b8';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 1.6;
  // gear sketches: circles with teeth ticks and centre lines
  [[x + 42, y + 48, 26], [x + 104, y + 40, 18], [x + 76, y + 92, 22]].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5));
      ctx.stroke();
    }
  });
  ctx.strokeStyle = 'rgba(138,106,62,0.6)';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 16);
  ctx.lineTo(x + w - 30, y + h - 16);
  ctx.moveTo(x + 12, y + h - 8);
  ctx.lineTo(x + w - 52, y + h - 8);
  ctx.stroke();
}

function drawTowerDoor(ctx, state, time) {
  const { x, y, w, h } = DOOR;
  const open = state.flags.doorOpen;
  // stone arch surround
  ctx.fillStyle = '#5d4a3a';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h);
  ctx.lineTo(x - 14, y + 60);
  ctx.quadraticCurveTo(x - 14, y - 16, x + w / 2, y - 16);
  ctx.quadraticCurveTo(x + w + 14, y - 16, x + w + 14, y + 60);
  ctx.lineTo(x + w + 14, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(24,12,4,0.5)';
  ctx.lineWidth = 2;
  [70, 150, 230, 310].forEach((dy) => {
    ctx.beginPath();
    ctx.moveTo(x - 14, y + dy);
    ctx.lineTo(x + w + 14, y + dy);
    ctx.stroke();
  });
  // opening
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 56);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 56);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  if (open) {
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#a24a6e');
    sky.addColorStop(0.5, '#e8763e');
    sky.addColorStop(1, '#f7b955');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    ellipse(ctx, x + w / 2, y + 210, 26, 26, '#ffe9a8');
    // tower steps climbing into the light
    ctx.fillStyle = '#4a2c3a';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x + 8 + i * 4, y + h - 26 - i * 30, w - 16 - i * 8, 12);
    }
    // bell silhouette at the top
    ctx.fillStyle = '#33203a';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 16, y + 96);
    ctx.quadraticCurveTo(x + w / 2 - 16, y + 66, x + w / 2, y + 62);
    ctx.quadraticCurveTo(x + w / 2 + 16, y + 66, x + w / 2 + 16, y + 96);
    ctx.lineTo(x + w / 2 + 20, y + 104);
    ctx.lineTo(x + w / 2 - 20, y + 104);
    ctx.closePath();
    ctx.fill();
  } else {
    // closed door: vertical planks, iron bands, ring handle, keyhole
    gradientRect(ctx, x, y, w, h, [[0, '#5d3d26'], [1, '#452a18']], false);
    ctx.strokeStyle = 'rgba(20,10,4,0.65)';
    ctx.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y + 10);
      ctx.lineTo(x + (w / 4) * i, y + h);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c2c30';
    [90, 210, 330].forEach((dy) => ctx.fillRect(x + 2, y + dy, w - 4, 13));
    ctx.fillStyle = '#45454c';
    [90, 210, 330].forEach((dy) => {
      [14, w / 2, w - 14].forEach((dx) => ellipse(ctx, x + dx, y + dy + 6.5, 3, 3, '#45454c'));
    });
    // ring handle + keyhole plate
    ctx.strokeStyle = '#8d939e';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(x + w - 26, y + 226, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d9a84e';
    ctx.fillRect(x + w - 34, y + 246, 16, 26);
    ctx.fillStyle = '#241812';
    ellipse(ctx, x + w - 26, y + 255, 3.4, 3.4, '#241812');
    ctx.fillRect(x + w - 28, y + 256, 4, 8);
  }
  ctx.restore();
  if (open) {
    // the swung-open door leaf, resting against the wall
    ctx.fillStyle = '#4c3120';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h);
    ctx.lineTo(x - 34, y + h - 14);
    ctx.lineTo(x - 30, y + 120);
    ctx.lineTo(x - 4, y + 90);
    ctx.closePath();
    ctx.fill();
    // light spill on the floor
    const spill = ctx.createLinearGradient(x, 0, x - 160, 0);
    spill.addColorStop(0, 'rgba(247,185,85,0.4)');
    spill.addColorStop(1, 'rgba(247,185,85,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + h);
    ctx.lineTo(x - 170, y + h + 44);
    ctx.lineTo(x + w - 10, y + h + 44);
    ctx.lineTo(x + w - 4, y + h);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGrandfatherClock(ctx, state, time) {
  const { x, y, w, h, faceX, faceY, faceR } = CLOCK;
  const running = state.flags.crankInstalled;
  // case
  gradientRect(ctx, x, y, w, h, [[0, '#5d3423'], [0.5, '#4c2a1a'], [1, '#3a1f12']], false);
  ctx.strokeStyle = '#2c1709';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  // hood arch + finials
  ctx.fillStyle = '#5d3423';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 26);
  ctx.quadraticCurveTo(x + w / 2, y - 26, x + w + 8, y + 26);
  ctx.lineTo(x + w + 8, y + 40);
  ctx.lineTo(x - 8, y + 40);
  ctx.closePath();
  ctx.fill();
  // finials sitting on the hood: tall in the middle, short at the corners
  ellipse(ctx, x + 2, y + 16, 5, 7, '#d9a84e');
  ellipse(ctx, x + w / 2, y - 16, 6, 9, '#d9a84e');
  ellipse(ctx, x + w - 2, y + 16, 5, 7, '#d9a84e');
  // base plinth
  ctx.fillStyle = '#452617';
  ctx.fillRect(x - 8, y + h - 34, w + 16, 34);
  ctx.fillStyle = '#d9a84e';
  ctx.fillRect(x - 8, y + h - 34, w + 16, 3);

  // face
  ellipse(ctx, faceX, faceY, faceR + 8, faceR + 8, '#d9a84e');
  ellipse(ctx, faceX, faceY, faceR, faceR, '#f3e7cf');
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(faceX, faceY, faceR - 9, 0, Math.PI * 2);
  ctx.stroke();
  // hour marks: long at the quarters
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const long = i % 3 === 0;
    ctx.strokeStyle = '#4a3421';
    ctx.lineWidth = long ? 3.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(faceX + Math.sin(a) * (faceR - (long ? 16 : 11)), faceY - Math.cos(a) * (faceR - (long ? 16 : 11)));
    ctx.lineTo(faceX + Math.sin(a) * (faceR - 5), faceY - Math.cos(a) * (faceR - 5));
    ctx.stroke();
  }
  // hands: stopped at 5:57; after the chime they sweep to six and keep time
  let hourAngle, minuteAngle;
  if (!running) {
    hourAngle = ((5 + 57 / 60) / 12) * Math.PI * 2;
    minuteAngle = (57 / 60) * Math.PI * 2;
  } else {
    const sinceChime = Math.max(0, time - state.chimeAt);
    const sweep = Math.min(1, sinceChime / 2.2);
    const ease = 1 - Math.pow(1 - sweep, 3);
    const fromMin = (57 / 60) * Math.PI * 2;
    minuteAngle = fromMin + ease * (Math.PI * 2 - fromMin) + Math.max(0, sinceChime - 2.2) * 0.004;
    hourAngle = Math.PI + minuteAngle / 12;
  }
  ctx.strokeStyle = '#33241a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(faceX, faceY);
  ctx.lineTo(faceX + Math.sin(hourAngle) * 30, faceY - Math.cos(hourAngle) * 30);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(faceX, faceY);
  ctx.lineTo(faceX + Math.sin(minuteAngle) * 46, faceY - Math.cos(minuteAngle) * 46);
  ctx.stroke();
  ellipse(ctx, faceX, faceY, 4.5, 4.5, '#d9a84e');

  // pendulum door: glass with the bob behind it
  const doorX = x + 30, doorY = y + 196, doorW = w - 60, doorH = 240;
  ctx.fillStyle = '#2c1709';
  ctx.fillRect(doorX, doorY, doorW, doorH);
  ctx.strokeStyle = '#6e4526';
  ctx.lineWidth = 3;
  ctx.strokeRect(doorX, doorY, doorW, doorH);
  const swing = running ? Math.sin(time * 2.4) * 0.32 : 0.06;
  const pivotX = faceX, pivotY = doorY + 14;
  const rodLength = 150;
  const bobX = pivotX + Math.sin(swing) * rodLength;
  const bobY = pivotY + Math.cos(swing) * rodLength;
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  ellipse(ctx, bobX, bobY + 12, 17, 17, '#d9a84e');
  ellipse(ctx, bobX - 5, bobY + 6, 5, 5, '#f2d98a');
  // weights
  ctx.fillStyle = '#8d939e';
  ctx.fillRect(doorX + 10, doorY + 60, 9, 44);
  ctx.fillRect(doorX + doorW - 19, doorY + 78, 9, 44);
  // glass sheen
  ctx.fillStyle = 'rgba(200,220,240,0.10)';
  ctx.beginPath();
  ctx.moveTo(doorX + 8, doorY + doorH);
  ctx.lineTo(doorX + 34, doorY);
  ctx.lineTo(doorX + 52, doorY);
  ctx.lineTo(doorX + 26, doorY + doorH);
  ctx.closePath();
  ctx.fill();

  // winding socket on the right side of the case, crank when installed
  const socketX = x + w + 2, socketY = y + 236;
  ctx.fillStyle = '#241812';
  ctx.fillRect(socketX - 3, socketY - 5, 8, 10);
  if (running) {
    const sinceChime = Math.max(0, time - state.chimeAt);
    const crankAngle = sinceChime < 2 ? sinceChime * Math.PI * 3 : 0.6;
    const hx = socketX + 16 + Math.cos(crankAngle) * 11;
    const hy = socketY + Math.sin(crankAngle) * 11;
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(socketX + 2, socketY);
    ctx.lineTo(socketX + 16, socketY);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ellipse(ctx, hx, hy, 5, 6.5, '#6e4a2f');
  }
}

function drawWorkbench(ctx, state, time) {
  const { x, topY, w, frontY, bottomY } = BENCH;
  // bench top with a worn edge
  gradientRect(ctx, x - 8, topY, w + 16, 16, [[0, '#8a5f3a'], [1, '#6e4526']]);
  ctx.fillStyle = '#a3744a';
  ctx.fillRect(x - 8, topY, w + 16, 3);
  // front + legs
  gradientRect(ctx, x, frontY, w, bottomY - frontY, [[0, '#5d3d26'], [1, '#452a18']]);
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(x + 6, bottomY, 14, 24);
  ctx.fillRect(x + w - 20, bottomY, 14, 24);
  // cupboard doors under the right half
  ctx.strokeStyle = 'rgba(20,10,4,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 216, frontY + 16, 72, 84);
  ctx.strokeRect(x + 296, frontY + 16, 72, 84);
  ellipse(ctx, x + 282, frontY + 58, 4, 4, '#d9a84e');
  ellipse(ctx, x + 302, frontY + 58, 4, 4, '#d9a84e');

  drawBenchDrawer(ctx, state, time);
  drawBenchClutter(ctx, state);
}

function drawBenchDrawer(ctx, state, time) {
  const dx = 292, dy = 462, dw = 146, dh = 80;
  const open = state.flags.drawerOpen;
  if (!open) {
    ctx.fillStyle = '#6e4526';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#3a2414';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(dx, dy, dw, dh);
    ctx.strokeRect(dx + 10, dy + 10, dw - 20, dh - 20);
    ellipse(ctx, dx + dw / 2, dy + dh / 2, 7, 5, '#d9a84e');
    return;
  }
  // open: the drawer box slides toward the viewer, key gleaming inside
  const slide = 26;
  ctx.fillStyle = '#2c1709';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.moveTo(dx + 6, dy + dh);
  ctx.lineTo(dx + 16, dy + dh + slide);
  ctx.lineTo(dx + dw - 16, dy + dh + slide);
  ctx.lineTo(dx + dw - 6, dy + dh);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5f3a';
  ctx.fillRect(dx + 6, dy + dh - 26, dw - 12, 26);
  ctx.fillStyle = '#5d3d26';
  ctx.fillRect(dx + 14, dy + dh - 20, dw - 28, 14);
  if (!state.flags.keyTaken) {
    // the tower key, catching the lamplight
    const kx = dx + dw / 2, ky = dy + dh - 13;
    ctx.strokeStyle = '#e3b959';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(kx - 14, ky, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kx - 8, ky);
    ctx.lineTo(kx + 18, ky);
    ctx.moveTo(kx + 12, ky);
    ctx.lineTo(kx + 12, ky + 6);
    ctx.moveTo(kx + 18, ky);
    ctx.lineTo(kx + 18, ky + 7);
    ctx.stroke();
    const gleam = 0.5 + 0.5 * Math.sin(time * 3.2);
    ctx.strokeStyle = `rgba(255,233,168,${0.35 + gleam * 0.5})`;
    ctx.lineWidth = 2;
    const gx = kx + 2, gy = ky - 8;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy);
    ctx.lineTo(gx + 8, gy);
    ctx.moveTo(gx, gy - 8);
    ctx.lineTo(gx, gy + 8);
    ctx.stroke();
  }
  // drawer front resting below the opening
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(dx - 2, dy + dh + slide - 4, dw + 4, 22);
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 2;
  ctx.strokeRect(dx - 2, dy + dh + slide - 4, dw + 4, 22);
}

function drawBenchClutter(ctx, state) {
  // gear pile and tools on the left of the bench
  drawBenchGear(ctx, 268, 420, 13, 0.4, '#b0894e');
  drawBenchGear(ctx, 286, 426, 9, 1.2, '#8a6a3e');
  if (!state.flags.gearTaken) drawBenchGear(ctx, 306, 414, 15, 0.2, '#d9a84e');
  // screwdriver + pliers
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(330, 428);
  ctx.lineTo(356, 420);
  ctx.stroke();
  ctx.strokeStyle = '#7a3b3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(322, 430);
  ctx.lineTo(332, 427);
  ctx.stroke();
  // open notebook with a gear sketch
  ctx.fillStyle = '#e6d7b8';
  ctx.beginPath();
  ctx.moveTo(236, 432);
  ctx.lineTo(262, 426);
  ctx.lineTo(262, 432);
  ctx.lineTo(236, 436);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(250, 430, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  drawTeapot(ctx);
}

function drawBenchGear(ctx, x, y, r, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x1 = Math.cos(a) * r * 0.7, y1 = Math.sin(a) * r * 0.7;
    const x2 = Math.cos(a + 0.3) * r, y2 = Math.sin(a + 0.3) * r;
    const x3 = Math.cos(a + 0.55) * r, y3 = Math.sin(a + 0.55) * r;
    const x4 = Math.cos(a + 0.8) * r * 0.7, y4 = Math.sin(a + 0.8) * r * 0.7;
    if (i === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#452a18';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTeapot(ctx) {
  const x = 384, y = 430;
  // steam curls
  ctx.strokeStyle = 'rgba(240,230,210,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 44);
  ctx.quadraticCurveTo(x - 8, y - 56, x - 1, y - 66);
  ctx.stroke();
  // body
  ctx.fillStyle = '#7a8a99';
  ctx.beginPath();
  ctx.ellipse(x, y - 16, 24, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#93a5b5';
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 22, 13, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // lid + knob
  ctx.fillStyle = '#5d6d7a';
  ctx.beginPath();
  ctx.ellipse(x, y - 31, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, x, y - 36, 3.4, 3.4, '#3a4652');
  // spout + handle
  ctx.fillStyle = '#7a8a99';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 22);
  ctx.lineTo(x - 34, y - 32);
  ctx.lineTo(x - 30, y - 24);
  ctx.lineTo(x - 18, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d6d7a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 24, y - 18, 10, -1.2, 1.2);
  ctx.stroke();
  // a poured cup beside it
  ctx.fillStyle = '#efe3c8';
  ctx.fillRect(x + 34, y - 10, 16, 10);
  ctx.strokeStyle = '#efe3c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 52, y - 5, 4, -1.2, 1.2);
  ctx.stroke();
}

function drawFishBasket(ctx, state) {
  const x = 128, y = 592;
  ellipse(ctx, x, y + 2, 66, 9, 'rgba(20,8,4,0.35)');
  // fish tails above the rim, unless the basket is emptied by the trade
  if (!state.flags.catFed) {
    ctx.fillStyle = '#9fc6d8';
    [[-26, -46, -0.4], [2, -54, 0.15], [28, -44, 0.5]].forEach(([dx, dy, tilt]) => {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(-8, -6);
      ctx.lineTo(0, -1);
      ctx.lineTo(8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }
  // woven basket
  ctx.fillStyle = '#a3744a';
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 42);
  ctx.lineTo(x + 58, y - 42);
  ctx.lineTo(x + 44, y);
  ctx.lineTo(x - 44, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 2.4;
  [-32, -20, -8].forEach((dy) => {
    ctx.beginPath();
    ctx.moveTo(x - 54, y + dy);
    ctx.lineTo(x + 54, y + dy);
    ctx.stroke();
  });
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 14, y - 42);
    ctx.lineTo(x + i * 11, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5f3a';
  ctx.fillRect(x - 62, y - 48, 124, 8);
  // handle
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y - 44, 34, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

function drawCrankOnBench(ctx, state, time) {
  const f = state.flags;
  if (f.crankTaken || f.crankInstalled) return;
  ctx.save();
  if (!f.crankDropped) {
    // pinned under Miso's paw, handle poking out beside her, catching light
    ctx.translate(CAT_SPOT.x + 38, CAT_SPOT.benchY - 6);
    ctx.rotate(0.35);
    ctx.scale(1.35, 1.35);
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.6);
    ctx.fillStyle = `rgba(255,233,168,${0.10 + pulse * 0.12})`;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // dropped on the bench, waiting to be picked up, with a soft gleam
    ctx.translate(CAT_SPOT.x + 58, CAT_SPOT.benchY - 2);
    ctx.rotate(1.35);
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(255,233,168,${0.12 + pulse * 0.14})`;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.lineTo(2, 8);
  ctx.lineTo(2, -10);
  ctx.lineTo(14, -10);
  ctx.stroke();
  ellipse(ctx, 14, -10, 5, 7, '#6e4a2f');
  ctx.fillStyle = '#4a4f58';
  ctx.fillRect(-21, 3, 7, 10);
  ctx.restore();
}

function drawHangingLamp(ctx, time) {
  const sway = Math.sin(time * 0.6) * 3;
  const x = 636 + sway, y = 92;
  ctx.strokeStyle = '#2c2c30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(636, 0);
  ctx.lineTo(x, y - 18);
  ctx.stroke();
  // glow
  const glow = ctx.createRadialGradient(x, y + 16, 6, x, y + 16, 240);
  glow.addColorStop(0, 'rgba(255,205,120,0.34)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 240, y - 120, 480, 380);
  // shade + bulb
  ctx.fillStyle = '#2e5f4a';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 8);
  ctx.lineTo(x - 12, y - 20);
  ctx.lineTo(x + 12, y - 20);
  ctx.lineTo(x + 34, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a7560';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 8);
  ctx.lineTo(x, y - 20);
  ctx.lineTo(x + 4, y + 8);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y + 14, 9, 11, '#ffe9a8');
  ellipse(ctx, x, y + 14, 16, 18, 'rgba(255,220,140,0.25)');
}

function drawLightShaftAndDust(ctx, time) {
  // sunset light spilling from the window across the bench
  const shaft = ctx.createLinearGradient(120, 120, 640, 520);
  shaft.addColorStop(0, 'rgba(247,160,80,0.20)');
  shaft.addColorStop(1, 'rgba(247,160,80,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(120, 130);
  ctx.lineTo(350, 150);
  ctx.lineTo(660, 540);
  ctx.lineTo(300, 560);
  ctx.closePath();
  ctx.fill();
  // dust motes drifting in the light, placed by a fixed pattern
  ctx.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 26; i++) {
    const px = 150 + ((i * 137) % 460) + Math.sin(time * 0.4 + i * 1.7) * 7;
    const py = 170 + ((i * 89) % 330) + Math.cos(time * 0.3 + i * 2.3) * 6;
    const r = 1.2 + (i % 3) * 0.7;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChimeGlow(ctx, state, time) {
  const sinceChime = time - state.chimeAt;
  if (sinceChime < 0 || sinceChime > 4.2) return;
  const { faceX, faceY } = CLOCK;
  // expanding rings from the clock face, one per strike
  for (let i = 0; i < 6; i++) {
    const ringAge = sinceChime - i * 0.42;
    if (ringAge < 0 || ringAge > 1.6) continue;
    const radius = 70 + ringAge * 130;
    ctx.strokeStyle = `rgba(255,217,138,${0.55 * (1 - ringAge / 1.6)})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(faceX, faceY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  // notes drifting up from the clock
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < 5; i++) {
    const noteAge = sinceChime - i * 0.5;
    if (noteAge < 0 || noteAge > 2.6) continue;
    const nx = faceX - 60 + i * 30 + Math.sin(noteAge * 3 + i) * 8;
    const ny = faceY - 40 - noteAge * 46;
    ctx.fillStyle = `rgba(255,233,168,${0.9 * (1 - noteAge / 2.6)})`;
    ctx.fillText(i % 2 ? '♫' : '♪', nx, ny);
  }
  // warm pulse over the whole case
  const pulse = Math.max(0, 1 - sinceChime / 3);
  ctx.fillStyle = `rgba(255,200,110,${pulse * 0.12})`;
  ctx.fillRect(CLOCK.x - 20, CLOCK.y - 20, CLOCK.w + 40, CLOCK.h + 40);
}

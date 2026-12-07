// characters.js — the three souls of the workshop, drawn to read by
// silhouette: Mira the apprentice (teal dress, hair bun, walking legs),
// Master Bram (tall, white beard, apron, spectacles) and Miso the orange
// cat (sitting guard on the bench, tail and ears alive, paw ready to slap).

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function capsule(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// --- Mira -------------------------------------------------------------------
// Drawn around (x, groundY). walkPhase drives the legs and the little bob;
// facing is -1 (left) or 1 (right). Height about 152px.
export function drawMira(ctx, x, groundY, facing, walkPhase, walking, time) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(time * 1.6) * 0.8;
  const top = groundY - 152 - bob;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);

  // soft shadow
  ellipse(ctx, 0, groundY + 4, 30, 6, 'rgba(20,8,4,0.35)');

  // legs: two strides out of phase while walking, still when idle
  const stride = walking ? Math.sin(walkPhase) * 13 : 3;
  capsule(ctx, -3, top + 108, -3 + stride, groundY - 2, 9, '#5a4632');
  capsule(ctx, 5, top + 108, 5 - stride, groundY - 2, 9, '#4c3a29');
  // shoes
  ellipse(ctx, -3 + stride + 3, groundY - 2, 8, 3.5, '#33241a');
  ellipse(ctx, 5 - stride + 3, groundY - 2, 8, 3.5, '#33241a');

  // dress: teal skirt flaring to the knees, apron over it
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-13, top + 52);
  ctx.lineTo(13, top + 52);
  ctx.lineTo(22, top + 112);
  ctx.lineTo(-20, top + 112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#256b66';
  ctx.beginPath();
  ctx.moveTo(2, top + 52);
  ctx.lineTo(13, top + 52);
  ctx.lineTo(22, top + 112);
  ctx.lineTo(4, top + 112);
  ctx.closePath();
  ctx.fill();
  // apron
  ctx.fillStyle = '#efe3c8';
  ctx.beginPath();
  ctx.moveTo(-8, top + 62);
  ctx.lineTo(10, top + 62);
  ctx.lineTo(14, top + 104);
  ctx.lineTo(-12, top + 104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9c9a4';
  ctx.fillRect(-8, top + 62, 18, 4);
  // apron pocket with a tiny gear peeking out
  ctx.fillStyle = '#e3d3ae';
  ctx.fillRect(-2, top + 86, 11, 9);

  // arms: swing opposite the legs while walking
  const armSwing = walking ? Math.sin(walkPhase) * 8 : Math.sin(time * 1.6) * 1.5;
  capsule(ctx, -10, top + 56, -16 - armSwing, top + 88, 8, '#2e7f7a');
  capsule(ctx, 11, top + 56, 17 + armSwing, top + 88, 8, '#256b66');
  ellipse(ctx, -16 - armSwing, top + 90, 4.5, 4.5, '#eec39a');
  ellipse(ctx, 17 + armSwing, top + 90, 4.5, 4.5, '#eec39a');

  // head: warm skin, chestnut hair in a bun, determined little face
  ellipse(ctx, 1, top + 30, 15, 17, '#eec39a');
  ctx.fillStyle = '#6e4026';
  ctx.beginPath();
  ctx.arc(0, top + 22, 16, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ellipse(ctx, -11, top + 8, 7, 7, '#6e4026'); // bun
  ctx.fillStyle = '#8a5530';
  ctx.beginPath();
  ctx.arc(2, top + 20, 13, Math.PI * 1.05, Math.PI * 1.9);
  ctx.fill();
  // face
  ctx.fillStyle = '#33241a';
  ellipse(ctx, 7, top + 31, 1.8, 2.4, '#33241a');
  ctx.strokeStyle = '#8a5530';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(8, top + 38, 3.4, 0.15 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ellipse(ctx, 11, top + 36, 3, 2, 'rgba(232,134,46,0.35)'); // cheek warmth
  // collar
  ctx.fillStyle = '#efe3c8';
  ctx.beginPath();
  ctx.moveTo(-7, top + 48);
  ctx.lineTo(9, top + 48);
  ctx.lineTo(2, top + 56);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// --- Master Bram --------------------------------------------------------------
// Taller and stiller than Mira: he mostly stands by the clock, polishing a
// gear, beard swaying a little. Height about 190px.
export function drawBram(ctx, x, groundY, time, talking) {
  const sway = Math.sin(time * 0.9) * 1.2;
  const top = groundY - 192;
  ctx.save();
  ctx.translate(x + sway, 0);

  ellipse(ctx, 0, groundY + 4, 36, 7, 'rgba(20,8,4,0.35)');

  // boots and trousers
  capsule(ctx, -9, top + 140, -10, groundY - 4, 12, '#3d2f22');
  capsule(ctx, 10, top + 140, 11, groundY - 4, 12, '#362a1e');
  ellipse(ctx, -8, groundY - 3, 10, 4, '#241812');
  ellipse(ctx, 13, groundY - 3, 10, 4, '#241812');

  // long coat
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(-20, top + 58);
  ctx.lineTo(20, top + 58);
  ctx.lineTo(24, top + 146);
  ctx.lineTo(-24, top + 146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4c3a29';
  ctx.beginPath();
  ctx.moveTo(4, top + 58);
  ctx.lineTo(20, top + 58);
  ctx.lineTo(24, top + 146);
  ctx.lineTo(6, top + 146);
  ctx.closePath();
  ctx.fill();
  // leather apron with tool pockets
  ctx.fillStyle = '#7a5a38';
  ctx.beginPath();
  ctx.moveTo(-13, top + 70);
  ctx.lineTo(13, top + 70);
  ctx.lineTo(16, top + 138);
  ctx.lineTo(-16, top + 138);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#66492b';
  ctx.fillRect(-12, top + 108, 10, 16);
  ctx.fillRect(3, top + 108, 10, 16);
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, top + 108);
  ctx.lineTo(-7, top + 100);
  ctx.moveTo(8, top + 108);
  ctx.lineTo(8, top + 101);
  ctx.stroke();
  // buttons
  ctx.fillStyle = '#d9a84e';
  [78, 92, 106].forEach((dy) => ellipse(ctx, 0, top + dy, 2.2, 2.2, '#d9a84e'));

  // arms: one holds a gear up to the light, the other rests
  capsule(ctx, -18, top + 62, -26, top + 100, 10, '#5a4632');
  ellipse(ctx, -26, top + 102, 5, 5, '#e0b285');
  const lift = talking ? Math.sin(time * 5) * 2 : Math.sin(time * 0.7) * 1.5;
  capsule(ctx, 18, top + 62, 30, top + 88 + lift, 10, '#4c3a29');
  ellipse(ctx, 31, top + 90 + lift, 5, 5, '#e0b285');
  drawSmallGear(ctx, 38, top + 84 + lift, 9, time * 0.4);

  // head: bald crown, white beard, spectacles
  ellipse(ctx, 0, top + 34, 16, 18, '#e0b285');
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-14, top + 38);
  ctx.quadraticCurveTo(-16, top + 66, 0, top + 74);
  ctx.quadraticCurveTo(16, top + 66, 14, top + 38);
  ctx.quadraticCurveTo(7, top + 48, 0, top + 48);
  ctx.quadraticCurveTo(-7, top + 48, -14, top + 38);
  ctx.fill();
  // side hair
  ellipse(ctx, -15, top + 30, 5, 9, '#e8e2d4');
  ellipse(ctx, 15, top + 30, 5, 9, '#e8e2d4');
  // spectacles
  ctx.strokeStyle = '#8d939e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-6, top + 33, 5.5, 0, Math.PI * 2);
  ctx.arc(7, top + 33, 5.5, 0, Math.PI * 2);
  ctx.moveTo(-0.5, top + 33);
  ctx.lineTo(1.5, top + 33);
  ctx.stroke();
  ctx.fillStyle = '#33241a';
  ellipse(ctx, -6, top + 34, 1.6, 2, '#33241a');
  ellipse(ctx, 7, top + 34, 1.6, 2, '#33241a');
  // eyebrows + moustache over the beard line
  ctx.strokeStyle = '#d8d2c2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, top + 26);
  ctx.lineTo(-2, top + 25);
  ctx.moveTo(3, top + 25);
  ctx.lineTo(12, top + 26);
  ctx.stroke();
  ctx.restore();
}

function drawSmallGear(ctx, x, y, r, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = '#d9a84e';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x1 = Math.cos(a) * r * 0.68, y1 = Math.sin(a) * r * 0.68;
    const x2 = Math.cos(a + 0.3) * r, y2 = Math.sin(a + 0.3) * r;
    const x3 = Math.cos(a + 0.55) * r, y3 = Math.sin(a + 0.55) * r;
    const x4 = Math.cos(a + 0.8) * r * 0.68, y4 = Math.sin(a + 0.8) * r * 0.68;
    if (i === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a1e';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- Miso the cat ---------------------------------------------------------------
// Sitting on the bench at (x, benchY). moods: 'guarding' (paw on the crank),
// 'slapping' (paw mid-swipe), 'fed' (purring, eyes closed, crank dropped).
export function drawCat(ctx, x, benchY, time, mood, slapProgress) {
  ctx.save();
  ctx.translate(x, benchY);

  // shadow on the bench
  ellipse(ctx, 0, 2, 44, 7, 'rgba(20,8,4,0.3)');

  // tail: curls around the side, tip flicking — faster when guarding
  const flick = Math.sin(time * (mood === 'guarding' ? 5.2 : 2.2)) * 6;
  ctx.strokeStyle = '#d97726';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -6);
  ctx.quadraticCurveTo(52, -2, 50 + flick * 0.4, -18 + flick);
  ctx.stroke();
  ctx.strokeStyle = '#b85f1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(50 + flick * 0.4, -18 + flick);
  ctx.lineTo(47 + flick * 0.3, -12 + flick * 0.7);
  ctx.stroke();

  // body: a round sitting loaf with haunches
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-38, -44, -14, -58);
  ctx.quadraticCurveTo(6, -68, 22, -56);
  ctx.quadraticCurveTo(36, -42, 34, 0);
  ctx.closePath();
  ctx.fill();
  // chest patch
  ctx.fillStyle = '#f7c98a';
  ctx.beginPath();
  ctx.ellipse(2, -26, 12, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes on the back
  ctx.strokeStyle = '#c96f1e';
  ctx.lineWidth = 3.4;
  [-46, -36, -26].forEach((dy, i) => {
    ctx.beginPath();
    ctx.moveTo(-24 + i * 3, dy);
    ctx.quadraticCurveTo(-8, dy - 5, 8, dy);
    ctx.stroke();
  });

  // head
  const headY = -72;
  ellipse(ctx, 0, headY, 21, 18, '#e8862e');
  // ears, slightly flattened when guarding
  const earTilt = mood === 'guarding' ? 5 : 0;
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(-18, headY - 10);
  ctx.lineTo(-15 - earTilt, headY - 26);
  ctx.lineTo(-4, headY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, headY - 10);
  ctx.lineTo(15 + earTilt, headY - 26);
  ctx.lineTo(4, headY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7c98a';
  ctx.beginPath();
  ctx.moveTo(-14.5, headY - 13);
  ctx.lineTo(-13 - earTilt, headY - 21);
  ctx.lineTo(-7, headY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14.5, headY - 13);
  ctx.lineTo(13 + earTilt, headY - 21);
  ctx.lineTo(7, headY - 14);
  ctx.closePath();
  ctx.fill();

  // face: eyes blink; closed and content when fed; narrowed when guarding
  const blink = (time % 3.7) < 0.12;
  ctx.strokeStyle = '#4a2a10';
  ctx.fillStyle = '#4a2a10';
  ctx.lineWidth = 2.2;
  if (mood === 'fed' || blink) {
    ctx.beginPath();
    ctx.arc(-8, headY + 1, 3.4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.arc(8, headY + 1, 3.4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    const eyeH = mood === 'guarding' ? 2 : 3.4;
    ellipse(ctx, -8, headY, 2.6, eyeH, '#4a2a10');
    ellipse(ctx, 8, headY, 2.6, eyeH, '#4a2a10');
    ctx.fillStyle = '#fff3e0';
    ellipse(ctx, -7.2, headY - 1, 0.9, 0.9, '#fff3e0');
    ellipse(ctx, 8.8, headY - 1, 0.9, 0.9, '#fff3e0');
  }
  // nose + mouth
  ctx.fillStyle = '#c95f6e';
  ctx.beginPath();
  ctx.moveTo(-2.4, headY + 6);
  ctx.lineTo(2.4, headY + 6);
  ctx.lineTo(0, headY + 9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a2a10';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-2.4, headY + 9.5, 2.6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.arc(2.4, headY + 9.5, 2.6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  // whiskers
  ctx.strokeStyle = 'rgba(255,243,224,0.75)';
  ctx.lineWidth = 1.3;
  [[-1, 0], [-1, 3], [1, 0], [1, 3]].forEach(([side, dy]) => {
    ctx.beginPath();
    ctx.moveTo(side * 10, headY + 6 + dy * 0.4);
    ctx.lineTo(side * 26, headY + 4 + dy);
    ctx.stroke();
  });

  // front paws: the right one pins the crank while guarding, swipes when
  // slapping, and rests when fed
  if (mood === 'slapping') {
    const swipe = Math.sin(Math.min(1, slapProgress) * Math.PI);
    capsule(ctx, 12, -34, 12 - swipe * 30, -34 - swipe * 16, 9, '#e8862e');
    ellipse(ctx, 12 - swipe * 32, -35 - swipe * 17, 6, 5, '#f7c98a');
    capsule(ctx, -12, -34, -14, -6, 9, '#e8862e');
  } else if (mood === 'guarding') {
    capsule(ctx, -12, -34, -14, -6, 9, '#e8862e');
    capsule(ctx, 12, -34, 22, -8, 9, '#e8862e');
    ellipse(ctx, 24, -6, 7, 5, '#f7c98a');
  } else {
    capsule(ctx, -12, -34, -13, -6, 9, '#e8862e');
    capsule(ctx, 12, -34, 13, -6, 9, '#e8862e');
    ellipse(ctx, -13, -5, 6, 4.5, '#f7c98a');
    ellipse(ctx, 13, -5, 6, 4.5, '#f7c98a');
  }
  ctx.restore();
}

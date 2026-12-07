// dialogue.js — the words of the workshop: Master Bram's conversation tree,
// Miso's meows, Mira's observations, and the dialogue box that shows them
// with clickable choices. The puzzle engine decides when each script plays;
// this file owns the text and the box.

export const SPEAKERS = {
  mira: { name: 'Mira', color: '#7fd4c9' },
  bram: { name: 'Master Bram', color: '#f2c14e' },
  miso: { name: 'Miso', color: '#f09a4e' },
  narrator: { name: '', color: '#e8d9c0' },
};

// A script is a list of lines, optionally ending in choices. Each choice
// carries an `effect` key the puzzle engine understands, so the words and
// the world state never drift apart.
export const DIALOGUE_SCRIPTS = {
  bram_first_talk: {
    lines: [
      ['bram', 'Mira! Good, you\'re here. The old clock stopped at five fifty-seven, and the tower bells ring at six.'],
      ['mira', 'What stopped it, Master?'],
      ['bram', 'Nothing broken. Its winding crank is missing — and I\'d bet my best gear Miso took it. She\'s up on the bench, guarding something shiny.'],
    ],
    choices: [
      { id: 'ask_crank', label: 'How do I get the crank back from Miso?', effect: 'bram_hint_fish' },
      { id: 'ask_drawer', label: 'Why does the tower door matter?', effect: 'bram_hint_door' },
      { id: 'ask_leave', label: 'I\'ll sort it out. (leave)', effect: 'close' },
    ],
  },
  bram_hint_fish: {
    lines: [
      ['bram', 'Miso trades, she doesn\'t surrender. There\'s a basket of fresh fish by the window — she\'ll swap the crank for one, if you ask nicely.'],
      ['mira', 'Fish for a crank. Fair trade.'],
    ],
    choices: [
      { id: 'ask_drawer', label: 'And the tower door?', effect: 'bram_hint_door' },
      { id: 'ask_leave', label: 'On my way. (leave)', effect: 'close' },
    ],
  },
  bram_hint_door: {
    lines: [
      ['bram', 'The tower key sleeps in the bench drawer, and that drawer only opens when the clock strikes six. Old mechanism, older than me.'],
      ['bram', 'Wind the clock, take the key, open the tower door before the light goes. That\'s the whole job, Mira.'],
    ],
    choices: [
      { id: 'ask_crank', label: 'How do I get the crank back from Miso?', effect: 'bram_hint_fish' },
      { id: 'ask_leave', label: 'Understood. (leave)', effect: 'close' },
    ],
  },
  bram_after_slap: {
    lines: [
      ['bram', 'Ha! She slapped you, didn\'t she? Miso has guarded that crank all afternoon. Fish, Mira. Fish is the only key she accepts.'],
    ],
    choices: [
      { id: 'ask_leave', label: 'Fish. Got it. (leave)', effect: 'close' },
    ],
  },
  bram_after_fed: {
    lines: [
      ['bram', 'There we are — crank recovered, cat bribed, nobody bleeding. Now wind the old clock before the sun gives up on us.'],
    ],
    choices: [
      { id: 'ask_leave', label: 'Right away. (leave)', effect: 'close' },
    ],
  },
  bram_after_chime: {
    lines: [
      ['bram', 'Six o\'clock, right on the light! Did you hear the drawer click? The tower key is yours, Mira.'],
    ],
    choices: [
      { id: 'ask_leave', label: 'To the tower! (leave)', effect: 'close' },
    ],
  },
  bram_gear_thanks: {
    lines: [
      ['bram', 'My spare gear! I\'ve been looking for that all week. You have good eyes, Mira.'],
      ['bram', 'Now — about Miso and that crank. She only trades for fish from the basket. Remember that.'],
    ],
    choices: [
      { id: 'ask_leave', label: 'Glad to help. (leave)', effect: 'close' },
    ],
  },
  bram_tea: {
    lines: [
      ['bram', 'Ahh. Tea at sunset, a ticking clock — nearly a perfect evening. Nearly. Miso still has my crank, you know.'],
    ],
    choices: [
      { id: 'ask_leave', label: 'Working on it. (leave)', effect: 'close' },
    ],
  },
  bram_tea_after: {
    lines: [
      ['bram', 'Tea, a ticking clock, and the bells about to ring. You\'ve earned your apron today, Mira.'],
    ],
    choices: [
      { id: 'ask_leave', label: 'Thank you, Master. (leave)', effect: 'close' },
    ],
  },
  cover_moment: {
    lines: [
      ['bram', 'Careful, Mira — Miso guards that crank like it\'s her own kitten. She only trades for fish.'],
    ],
    choices: null,
  },
};

// The dialogue player: a small queue. `say` appends one line, `playScript`
// loads a whole conversation. The box advances on click or Enter.
export function createDialoguePlayer() {
  return { lines: [], choices: null, active: false };
}

export function sayLine(player, speaker, text) {
  player.lines.push({ speaker, text });
  player.active = true;
}

export function playScript(player, scriptId) {
  const script = DIALOGUE_SCRIPTS[scriptId];
  if (!script) return;
  for (const [speaker, text] of script.lines) sayLine(player, speaker, text);
  player.choices = script.choices ? script.choices.map((c) => ({ ...c })) : null;
}

export function currentLine(player) {
  return player.lines.length > 0 ? player.lines[0] : null;
}

export function showingChoices(player) {
  return player.active && player.lines.length === 0 && player.choices && player.choices.length > 0;
}

export function advanceDialogue(player) {
  if (player.lines.length > 0) player.lines.shift();
  if (player.lines.length === 0 && !player.choices) player.active = false;
}

export function clearDialogue(player) {
  player.lines = [];
  player.choices = null;
  player.active = false;
}

// --- rendering ------------------------------------------------------------

// The box hugs the bottom of the room: short for a spoken line so the
// characters stay readable above it, taller and narrower for choices so
// Mira and Bram remain on show beside their conversation.
export const DIALOGUE_BOX = { x: 150, y: 524, w: 980, h: 72 };
export const CHOICE_BOX = { x: 110, y: 452, w: 660, h: 144 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function drawDialogueBox(ctx, player, hoveredChoice) {
  if (!player.active) return null;
  const box = showingChoices(player) ? CHOICE_BOX : DIALOGUE_BOX;
  ctx.save();
  ctx.fillStyle = 'rgba(24, 14, 10, 0.92)';
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,163,95,0.35)';
  ctx.lineWidth = 1;
  roundRectPath(ctx, box.x + 6, box.y + 6, box.w - 12, box.h - 12, 10);
  ctx.stroke();

  const line = currentLine(player);
  let choiceRects = null;
  if (line) {
    const speaker = SPEAKERS[line.speaker] || SPEAKERS.narrator;
    if (speaker.name) {
      ctx.font = '700 17px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = speaker.color;
      ctx.fillText(speaker.name, box.x + 26, box.y + 20);
    }
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = 'rgba(243,231,207,0.55)';
    ctx.textAlign = 'right';
    ctx.fillText('click or Enter ▸', box.x + box.w - 24, box.y + 20);
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f3e7cf';
    const wrapped = wrapText(ctx, line.text, box.w - 52);
    wrapped.slice(0, 2).forEach((textLine, i) => {
      ctx.fillText(textLine, box.x + 26, box.y + 45 + i * 22);
    });
  } else if (showingChoices(player)) {
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7fd4c9';
    ctx.fillText('Mira says…', box.x + 26, box.y + 30);
    choiceRects = [];
    player.choices.forEach((choice, i) => {
      const cy = box.y + 58 + i * 32;
      const rect = { x: box.x + 18, y: cy - 23, w: box.w - 36, h: 30, choice };
      choiceRects.push(rect);
      if (hoveredChoice === i) {
        ctx.fillStyle = 'rgba(242,193,78,0.16)';
        roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
        ctx.fill();
      }
      ctx.font = '20px Georgia, serif';
      ctx.fillStyle = hoveredChoice === i ? '#ffe9b0' : '#f3e7cf';
      ctx.fillText(`${i + 1}.  ${choice.label}`, box.x + 30, cy);
    });
  }
  ctx.restore();
  return choiceRects;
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

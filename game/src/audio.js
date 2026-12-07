// audio.js — every sound in The Clockmaker's Cat is synthesized with WebAudio.
// No audio files: bells, clicks, a cat's purr and the tower chime are all built
// from oscillators and filtered noise, started on the player's first gesture.

let audioContext = null;
let masterGain = null;
let purrNodes = null;

export function ensureAudioStarted() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioContext.destination);
  return audioContext;
}

function tone({ type = 'sine', from = 440, to = null, at = 0, length = 0.2, gain = 0.2 }) {
  if (!audioContext) return;
  const t0 = audioContext.currentTime + at;
  const osc = audioContext.createOscillator();
  const env = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + length);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(env).connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

function noiseBurst({ at = 0, length = 0.12, gain = 0.2, frequency = 1800, q = 0.8 }) {
  if (!audioContext) return;
  const t0 = audioContext.currentTime + at;
  const frames = Math.max(1, Math.floor(audioContext.sampleRate * length));
  const buffer = audioContext.createBuffer(1, frames, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const env = audioContext.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  source.connect(filter).connect(env).connect(masterGain);
  source.start(t0);
}

// A struck bell: a few inharmonic partials decaying at different rates.
function bellNote(baseFrequency, at, length, gain) {
  const partials = [
    [1.0, 1.0], [2.02, 0.55], [2.74, 0.32], [3.76, 0.18], [5.4, 0.08],
  ];
  for (const [ratio, weight] of partials) {
    tone({ type: 'sine', from: baseFrequency * ratio, at, length: length * (0.55 + 0.45 / ratio), gain: gain * weight });
  }
  noiseBurst({ at, length: 0.03, gain: gain * 0.35, frequency: baseFrequency * 6, q: 1.4 });
}

export function playClick() {
  tone({ type: 'triangle', from: 880, to: 660, length: 0.06, gain: 0.12 });
}

export function playFootstep() {
  noiseBurst({ length: 0.05, gain: 0.05, frequency: 420, q: 0.6 });
}

export function playPickup() {
  tone({ type: 'triangle', from: 520, to: 780, length: 0.12, gain: 0.16 });
  tone({ type: 'sine', from: 1040, at: 0.05, length: 0.1, gain: 0.08 });
}

export function playCatMeow() {
  tone({ type: 'sawtooth', from: 620, to: 340, length: 0.32, gain: 0.05 });
  tone({ type: 'sine', from: 1240, to: 680, length: 0.3, gain: 0.06 });
}

export function playCatSlap() {
  noiseBurst({ length: 0.07, gain: 0.3, frequency: 2600, q: 0.7 });
  tone({ type: 'square', from: 300, to: 140, length: 0.09, gain: 0.1 });
  playCatMeow();
}

export function playPurr() {
  if (!audioContext || purrNodes) return;
  const t0 = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.value = 52;
  const lfo = audioContext.createOscillator();
  lfo.frequency.value = 23;
  const lfoGain = audioContext.createGain();
  lfoGain.gain.value = 0.05;
  const env = audioContext.createGain();
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(0.09, t0 + 0.25);
  env.gain.setValueAtTime(0.09, t0 + 1.6);
  env.gain.linearRampToValueAtTime(0, t0 + 2.2);
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  lfo.connect(lfoGain).connect(env.gain);
  osc.connect(filter).connect(env).connect(masterGain);
  osc.start(t0);
  lfo.start(t0);
  osc.stop(t0 + 2.3);
  lfo.stop(t0 + 2.3);
  purrNodes = { osc, lfo };
  osc.onended = () => { purrNodes = null; };
}

export function playCrankWind() {
  for (let i = 0; i < 5; i++) {
    noiseBurst({ at: i * 0.14, length: 0.05, gain: 0.12, frequency: 900 + i * 120, q: 2.2 });
  }
}

export function playClockChime() {
  // Six strikes of the workshop clock, warm and close.
  for (let i = 0; i < 6; i++) bellNote(392, i * 0.42, 1.5, 0.16);
}

export function playTowerBells() {
  // The ending: the town tower answers, brighter and farther away.
  const notes = [523.25, 659.25, 783.99, 659.25, 523.25, 392];
  notes.forEach((f, i) => bellNote(f, i * 0.55, 2.4, 0.13));
}

export function playDrawerPop() {
  noiseBurst({ length: 0.06, gain: 0.18, frequency: 700, q: 1.2 });
  tone({ type: 'triangle', from: 240, to: 160, length: 0.14, gain: 0.12 });
}

export function playKeyJingle() {
  [1568, 2093, 2637].forEach((f, i) => tone({ type: 'sine', from: f, at: i * 0.05, length: 0.16, gain: 0.07 }));
}

export function playDoorCreak() {
  tone({ type: 'sawtooth', from: 110, to: 170, length: 0.7, gain: 0.04 });
  noiseBurst({ at: 0.1, length: 0.5, gain: 0.05, frequency: 500, q: 3 });
}

export function playTeaPour() {
  noiseBurst({ length: 0.6, gain: 0.06, frequency: 2400, q: 0.5 });
  tone({ type: 'sine', from: 1318, at: 0.55, length: 0.2, gain: 0.05 });
}

export function playTickTock(alternate) {
  noiseBurst({ length: 0.03, gain: 0.045, frequency: alternate ? 1500 : 1100, q: 2.5 });
}

// audio.js — procedural WebAudio sounds: plucks, chimes, buzzes and whooshes.
// The context is created on the first user interaction, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  ctx = new AudioCtor();
  return ctx;
}

function tone(freq, start, duration, type = 'sine', gainValue = 0.16) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

// Tile pluck: pitch climbs as the word grows.
export function playPluck(wordLength) {
  if (!ensureAudio()) return;
  const base = 392 * Math.pow(2, Math.min(wordLength, 8) / 6);
  tone(base, ctx.currentTime, 0.14, 'triangle', 0.2);
}

// Forge success: a bright little arpeggio, taller for longer words.
export function playForge(wordLength) {
  if (!ensureAudio()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  const count = Math.min(3 + Math.max(0, wordLength - 3), notes.length);
  for (let i = 0; i < count; i++) {
    tone(notes[i], ctx.currentTime + i * 0.07, 0.22, 'triangle', 0.18);
  }
}

// Invalid forge: low buzz.
export function playBuzz() {
  if (!ensureAudio()) return;
  tone(130, ctx.currentTime, 0.25, 'sawtooth', 0.1);
  tone(98, ctx.currentTime, 0.25, 'square', 0.06);
}

// Tide shift: filtered noise whoosh.
export function playWhoosh() {
  if (!ensureAudio()) return;
  const duration = 0.7;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(320, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + duration * 0.5);
  filter.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + duration * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

// Harbor complete / victory fanfare.
export function playFanfare() {
  if (!ensureAudio()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => tone(freq, ctx.currentTime + i * 0.11, 0.32, 'triangle', 0.18));
}

export function playClick() {
  if (!ensureAudio()) return;
  tone(660, ctx.currentTime, 0.06, 'triangle', 0.12);
}

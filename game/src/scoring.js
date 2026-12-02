// scoring.js — word validity, letter scoring, length bonus and combo rules.

import { LETTER_VALUES } from './letters.js';
import { isValidWord } from './dictionary.js';

export function letterScore(tile) {
  const value = LETTER_VALUES[tile.letter] || 1;
  return tile.pearl ? value * 3 : value;
}

export function lengthBonus(length) {
  if (length >= 7) return 5;
  if (length === 6) return 3;
  if (length === 5) return 2;
  if (length === 4) return 1.5;
  return 1;
}

export function comboMultiplier(streak) {
  if (streak >= 4) return 3;
  if (streak === 3) return 2;
  if (streak === 2) return 1.5;
  return 1;
}

// Full score breakdown for the tiles currently selected.
export function scoreSelection(tiles, streak) {
  const base = tiles.reduce((sum, tile) => sum + letterScore(tile), 0);
  const lenBonus = lengthBonus(tiles.length);
  const combo = comboMultiplier(streak);
  const total = Math.round(base * lenBonus * combo);
  return { base, lenBonus, combo, total };
}

// Why a forge attempt may not count. Returns { ok, reason }.
export function judgeWord(word, forgedWords) {
  if (word.length < 3) return { ok: false, reason: 'Too short — 3+ letters' };
  if (forgedWords.has(word)) return { ok: false, reason: 'Already forged' };
  if (!isValidWord(word)) return { ok: false, reason: 'Not in the dictionary' };
  return { ok: true, reason: '' };
}

export function isForgable(word, forgedWords) {
  return word.length >= 3 && !forgedWords.has(word) && isValidWord(word);
}

export function formatMultiplier(value) {
  return 'x' + (Number.isInteger(value) ? String(value) : value.toFixed(1));
}

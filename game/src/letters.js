// letters.js — letter values, the weighted letter bag, and vowel-safe refills.

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 8, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

// Bag weights: vowel-heavy so boards stay playable, rare letters stay rare.
const BAG_WEIGHTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1,
  K: 1, L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6,
  U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

const BAG = Object.entries(BAG_WEIGHTS).flatMap(([letter, count]) => Array(count).fill(letter));

// Small deterministic RNG (mulberry32) so staged screenshots repeat exactly.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

export function drawVowel(rng) {
  return VOWELS[Math.floor(rng() * VOWELS.length)];
}

export function countVowels(board) {
  return board.reduce((n, tile) => n + (VOWELS.includes(tile.letter) ? 1 : 0), 0);
}

// Guarantee at least minVowels vowels on the board by swapping plain
// consonants (never pearls, never selected tiles) for fresh vowels.
export function ensureVowels(board, rng, minVowels = 5, protectedIds = new Set()) {
  let vowels = countVowels(board);
  if (vowels >= minVowels) return board;
  const candidates = board.filter((t) => !VOWELS.includes(t.letter) && !t.pearl && !protectedIds.has(t.id));
  for (const tile of candidates) {
    if (vowels >= minVowels) break;
    tile.letter = drawVowel(rng);
    vowels++;
  }
  return board;
}

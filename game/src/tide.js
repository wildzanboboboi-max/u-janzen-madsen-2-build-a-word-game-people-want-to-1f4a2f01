// tide.js — board state: creation, refills after a forge, and the tide shift
// that sinks the bottom row and washes a fresh row in on top.

import { drawLetter, ensureVowels } from './letters.js';

export const COLS = 5;
export const ROWS = 4;
export const BOARD_SIZE = COLS * ROWS;

let nextTileId = 1;

export function makeTile(letter, pearl = false) {
  return { id: nextTileId++, letter, pearl };
}

export function resetTileIds(start = 1) {
  nextTileId = start;
}

// Keep gold pearls special: never more than 3 on the board at once.
export function capPearls(board, max = 3) {
  let seen = 0;
  for (const tile of board) {
    if (!tile.pearl) continue;
    seen++;
    if (seen > max) tile.pearl = false;
  }
  return board;
}

// A fresh board with 1-3 gold pearls and at least 5 vowels.
export function createBoard(rng, pearlChance = 0.08) {
  const board = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    board.push(makeTile(drawLetter(rng), rng() < pearlChance));
  }
  ensureVowels(board, rng, 5);
  capPearls(board, 3);
  if (!board.some((t) => t.pearl)) {
    board[Math.floor(rng() * BOARD_SIZE)].pearl = true;
  }
  return board;
}

// Replace forged tiles in place with fresh letters; pearls spawn occasionally.
export function refillTiles(board, positions, rng, pearlChance = 0.08, protectedIds = new Set()) {
  for (const pos of positions) {
    board[pos] = makeTile(drawLetter(rng), rng() < pearlChance);
  }
  ensureVowels(board, rng, 5, protectedIds);
  capPearls(board, 3);
  return board;
}

export function bottomRowPositions() {
  const start = (ROWS - 1) * COLS;
  return Array.from({ length: COLS }, (_, i) => start + i);
}

// The tide shift: bottom row sinks, every row drops one, a fresh row washes
// in on top. Returns the ids of the tiles that sank.
export function shiftTide(board, rng, pearlChance = 0.08, protectedIds = new Set()) {
  const sunkIds = bottomRowPositions().map((pos) => board[pos].id);
  for (let row = ROWS - 1; row > 0; row--) {
    for (let col = 0; col < COLS; col++) {
      board[row * COLS + col] = board[(row - 1) * COLS + col];
    }
  }
  for (let col = 0; col < COLS; col++) {
    board[col] = makeTile(drawLetter(rng), rng() < pearlChance);
  }
  ensureVowels(board, rng, 5, protectedIds);
  capPearls(board, 3);
  return sunkIds;
}

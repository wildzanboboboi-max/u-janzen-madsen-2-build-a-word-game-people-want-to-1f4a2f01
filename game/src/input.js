// input.js — mouse and keyboard forging: tile clicks, typing, Enter to forge.

import { ensureAudio, playPluck, playClick } from './audio.js';
import { renderBoard, renderWordBar, setMessage } from './render.js';

// Clicking a fresh tile appends it; clicking a selected tile drops it and
// everything picked after it, so the word always reads in pick order.
export function handleTileClick(state, pos) {
  if (state.screen !== 'playing' || state.paused || state.animating) return;
  ensureAudio();
  const tile = state.board[pos];
  const existing = state.selection.indexOf(tile.id);
  if (existing >= 0) {
    state.selection = state.selection.slice(0, existing);
    playClick();
  } else {
    state.selection.push(tile.id);
    playPluck(state.selection.length);
  }
  renderBoard(state);
  renderWordBar(state);
}

export function handleKey(state, event, actions) {
  if (state.screen !== 'playing' || state.paused || state.animating) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    actions.forge();
    return;
  }
  if (event.key === 'Backspace') {
    event.preventDefault();
    state.selection.pop();
    playClick();
    renderBoard(state);
    renderWordBar(state);
    return;
  }
  if (event.key === 'Escape') {
    actions.clear();
    return;
  }
  if (/^[a-zA-Z]$/.test(event.key)) {
    ensureAudio();
    const letter = event.key.toUpperCase();
    const tile = state.board.find((t) => t.letter === letter && !state.selection.includes(t.id));
    if (tile) {
      state.selection.push(tile.id);
      playPluck(state.selection.length);
      renderBoard(state);
      renderWordBar(state);
    } else {
      setMessage('No free ' + letter + ' on the board', 'bad');
    }
  }
}

export function attachKeyboard(state, actions) {
  window.addEventListener('keydown', (event) => handleKey(state, event, actions));
}

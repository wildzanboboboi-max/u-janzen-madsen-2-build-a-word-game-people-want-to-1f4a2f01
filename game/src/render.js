// render.js — all DOM drawing: board tiles, word bar, HUD, log and popups.

import { LETTER_VALUES } from './letters.js';
import { COLS, bottomRowPositions } from './tide.js';
import { scoreSelection, isForgable, formatMultiplier } from './scoring.js';

const el = (id) => document.getElementById(id);

export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return minutes + ':' + String(rest).padStart(2, '0');
}

export function buildBoard(onTileClick) {
  const board = el('board');
  board.innerHTML = '';
  for (let pos = 0; pos < 20; pos++) {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.dataset.pos = String(pos);
    tile.style.animationDelay = ((pos * 0.37) % 3.2).toFixed(2) + 's';
    tile.innerHTML = '<span class="order-badge"></span><span class="letter"></span><span class="value"></span>';
    tile.addEventListener('click', () => onTileClick(pos));
    board.appendChild(tile);
  }
}

export function renderBoard(state) {
  const tiles = el('board').children;
  const warning = state.tideLeft <= 3 && state.screen === 'playing';
  const bottom = new Set(bottomRowPositions());
  const orderById = new Map(state.selection.map((id, i) => [id, i + 1]));
  for (let pos = 0; pos < state.board.length; pos++) {
    const data = state.board[pos];
    const tile = tiles[pos];
    tile.querySelector('.letter').textContent = data.letter;
    tile.querySelector('.value').textContent = String(LETTER_VALUES[data.letter]);
    tile.classList.toggle('pearl', data.pearl);
    tile.classList.toggle('selected', orderById.has(data.id));
    tile.classList.toggle('tide-warning', warning && bottom.has(pos));
    const badge = tile.querySelector('.order-badge');
    badge.textContent = orderById.has(data.id) ? String(orderById.get(data.id)) : '';
  }
}

export function selectedTiles(state) {
  const byId = new Map(state.board.map((t) => [t.id, t]));
  return state.selection.map((id) => byId.get(id)).filter(Boolean);
}

export function selectedWord(state) {
  return selectedTiles(state).map((t) => t.letter).join('');
}

export function renderWordBar(state) {
  const bar = el('word-bar');
  const lettersEl = el('word-letters');
  const previewEl = el('word-preview');
  const tiles = selectedTiles(state);
  const word = tiles.map((t) => t.letter).join('');
  lettersEl.innerHTML = '';
  if (tiles.length === 0) {
    lettersEl.innerHTML = '<span class="word-placeholder">Pick letters to forge a word</span>';
    previewEl.textContent = '';
    bar.className = 'word-bar';
    return;
  }
  for (const tile of tiles) {
    const chip = document.createElement('span');
    chip.className = 'word-chip' + (tile.pearl ? ' pearl-chip' : '');
    chip.textContent = tile.letter;
    lettersEl.appendChild(chip);
  }
  const used = state.forgedWords.has(word);
  const forgable = isForgable(word, state.forgedWords);
  bar.className = 'word-bar' + (forgable ? ' valid' : used ? ' used' : '');
  if (forgable) {
    const score = scoreSelection(tiles, state.streak);
    previewEl.textContent = '+' + score.total + '  FORGE IT!';
  } else if (used) {
    previewEl.textContent = 'Already forged';
  } else if (word.length < 3) {
    previewEl.textContent = '3+ letters';
  } else {
    previewEl.textContent = 'Keep going…';
  }
}

export function renderHud(state) {
  const harbor = state.harbors[state.harborIndex];
  el('hud-harbor').textContent = harbor.name;
  el('hud-score').textContent = String(state.score);
  el('hud-target').textContent = String(harbor.target);
  el('hud-progress').style.width = Math.min(100, (state.score / harbor.target) * 100) + '%';
  const timer = el('hud-timer');
  timer.textContent = formatTime(state.timeLeft);
  timer.classList.toggle('urgent', state.timeLeft <= 15);
  const mult = state.streak >= 4 ? 3 : state.streak === 3 ? 2 : state.streak === 2 ? 1.5 : 1;
  el('hud-combo-mult').textContent = formatMultiplier(mult);
  const pips = Math.min(state.streak, 5);
  el('hud-pips').textContent = '●'.repeat(pips) + '○'.repeat(5 - pips);
  const tidePct = Math.max(0, Math.min(100, (state.tideLeft / harbor.tideSeconds) * 100));
  const fill = el('tide-fill');
  fill.style.width = tidePct + '%';
  fill.classList.toggle('warning', state.tideLeft <= 3);
  el('tide-note').innerHTML = state.tideLeft <= 3
    ? 'The bottom row is sinking — forge now!'
    : 'Bottom row sinks in <b>' + Math.max(0, Math.ceil(state.tideLeft)) + 's</b>';
}

export function renderLog(state) {
  const log = el('word-log');
  log.innerHTML = '';
  if (state.wordLog.length === 0) {
    log.innerHTML = '<li class="empty">No words yet — forge your first!</li>';
    return;
  }
  for (const entry of state.wordLog.slice(0, 6)) {
    const li = document.createElement('li');
    li.innerHTML = '<span>' + entry.word + '</span><span class="pts">+' + entry.points + '</span>';
    log.appendChild(li);
  }
}

export function setMessage(text, kind = '') {
  const line = el('message-line');
  line.textContent = text;
  line.className = 'message-line' + (kind ? ' ' + kind : '');
}

export function shakeWordBar() {
  const bar = el('word-bar');
  bar.classList.remove('shake');
  void bar.offsetWidth;
  bar.classList.add('shake');
}

// Floating "+NNN" score popup over the board. In shot mode it stays put.
export function showPopup(text, { big = false, left = '42%', top = '30%', sticky = false } = {}) {
  const layer = el('popup-layer');
  const popup = document.createElement('div');
  popup.className = 'popup' + (big ? ' big' : '');
  popup.textContent = text;
  popup.style.left = left;
  popup.style.top = top;
  layer.appendChild(popup);
  if (!sticky) {
    setTimeout(() => popup.remove(), 1300);
  }
  return popup;
}

export function markTilesSinking(positions) {
  const tiles = el('board').children;
  for (const pos of positions) tiles[pos].classList.add('sinking');
}

export function markTilesSplashing(positions) {
  const tiles = el('board').children;
  for (const pos of positions) tiles[pos].classList.add('splashing');
}

export function clearTileFx() {
  for (const tile of el('board').children) {
    tile.classList.remove('sinking', 'splashing');
  }
}

export function renderSampleTiles(letters, pearlIndex) {
  const wrap = el('sample-tiles');
  wrap.innerHTML = '';
  letters.forEach((letter, i) => {
    const tile = document.createElement('div');
    tile.className = 'sample-tile' + (i === pearlIndex ? ' pearl' : '');
    tile.textContent = letter;
    wrap.appendChild(tile);
  });
}

export function renderVictory(state, stats) {
  el('victory-grade').textContent = stats.grade;
  el('stat-total').textContent = String(stats.totalScore);
  el('stat-words').textContent = String(stats.wordsForged);
  el('stat-best').textContent = stats.bestWord ? stats.bestWord + ' +' + stats.bestPoints : '—';
  el('stat-longest').textContent = stats.longestWord || '—';
  el('stat-accuracy').textContent = stats.accuracy + '%';
  el('stat-grade').textContent = stats.grade;
}

// Celebratory dots for the victory screen, placed by the seeded RNG.
export function renderConfetti(rng) {
  const wrap = el('confetti');
  wrap.innerHTML = '';
  const colors = ['#ffd75e', '#37e0a0', '#1fb6ff', '#ff8ab5', '#ffffff'];
  for (let i = 0; i < 46; i++) {
    const dot = document.createElement('div');
    dot.className = 'confetti-dot';
    const size = 7 + Math.floor(rng() * 11);
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    dot.style.left = (rng() * 96) + '%';
    dot.style.top = (rng() * 92) + '%';
    dot.style.background = colors[Math.floor(rng() * colors.length)];
    wrap.appendChild(dot);
  }
}

export function showScreen(name) {
  const screens = ['title', 'play', 'howto', 'banner', 'retry', 'victory'];
  for (const s of screens) {
    const node = el('screen-' + s);
    if (!node) continue;
    if (s === 'play') {
      node.classList.toggle('hidden', !(name === 'play' || name === 'howto' || name === 'banner' || name === 'retry' || name === 'victory'));
    } else {
      node.classList.toggle('hidden', s !== name);
    }
  }
}

export { COLS };

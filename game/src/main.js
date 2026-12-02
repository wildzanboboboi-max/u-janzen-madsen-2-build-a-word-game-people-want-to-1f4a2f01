// main.js — TIDEWORDS boot, screens, round flow, tide timing and forging.

import { makeRng } from './letters.js';
import { createBoard, refillTiles, shiftTide, bottomRowPositions } from './tide.js';
import { judgeWord, scoreSelection } from './scoring.js';
import {
  buildBoard, renderBoard, renderWordBar, renderHud, renderLog,
  setMessage, shakeWordBar, showPopup, markTilesSinking, markTilesSplashing,
  clearTileFx, renderSampleTiles, renderVictory, renderConfetti, showScreen,
  selectedTiles, selectedWord,
} from './render.js';
import { handleTileClick, attachKeyboard } from './input.js';
import { ensureAudio, playForge, playBuzz, playWhoosh, playFanfare, playClick, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

export const HARBORS = [
  { name: 'Calm Cove', target: 300, tideSeconds: 14, pearlChance: 0.08 },
  { name: 'Brisk Bay', target: 650, tideSeconds: 11, pearlChance: 0.10 },
  { name: 'Storm Reef', target: 1100, tideSeconds: 8, pearlChance: 0.14 },
];

const ROUND_SECONDS = 90;

function freshStats() {
  return { forged: 0, attempts: 0, bestWord: '', bestPoints: 0, longestWord: '' };
}

function createState(rng) {
  return {
    rng,
    harbors: HARBORS,
    screen: 'title',
    paused: false,
    animating: false,
    harborIndex: 0,
    score: 0,
    totalScore: 0,
    timeLeft: ROUND_SECONDS,
    tideLeft: HARBORS[0].tideSeconds,
    streak: 0,
    board: [],
    selection: [],
    forgedWords: new Set(),
    wordLog: [],
    stats: freshStats(),
  };
}

function renderAll(state) {
  renderBoard(state);
  renderWordBar(state);
  renderHud(state);
  renderLog(state);
}

function startHarbor(state, index) {
  const harbor = HARBORS[index];
  state.harborIndex = index;
  state.score = 0;
  state.timeLeft = ROUND_SECONDS;
  state.tideLeft = harbor.tideSeconds;
  state.streak = 0;
  state.board = createBoard(state.rng, harbor.pearlChance);
  state.selection = [];
  state.forgedWords = new Set();
  state.wordLog = [];
  state.screen = 'playing';
  state.paused = false;
  state.animating = false;
  showScreen('play');
  renderAll(state);
  setMessage('Welcome to ' + harbor.name + ' — reach ' + harbor.target + ' before the tide wins!');
}

function startGame(state) {
  state.totalScore = 0;
  state.stats = freshStats();
  startHarbor(state, 0);
}

function gradeFor(totalScore) {
  if (totalScore >= 2700) return 'S';
  if (totalScore >= 2400) return 'A';
  if (totalScore >= 2150) return 'B';
  return 'C';
}

function showVictory(state) {
  state.screen = 'victory';
  const stats = state.stats;
  const accuracy = stats.attempts > 0 ? Math.round((stats.forged / stats.attempts) * 100) : 100;
  renderVictory(state, {
    totalScore: state.totalScore,
    wordsForged: stats.forged,
    bestWord: stats.bestWord,
    bestPoints: stats.bestPoints,
    longestWord: stats.longestWord,
    accuracy,
    grade: gradeFor(state.totalScore),
  });
  renderConfetti(state.rng);
  showScreen('victory');
  playFanfare();
}

function harborComplete(state) {
  if (state.screen !== 'playing') return;
  state.totalScore += state.score;
  playFanfare();
  if (state.harborIndex >= HARBORS.length - 1) {
    showVictory(state);
    return;
  }
  state.screen = 'banner';
  const harbor = HARBORS[state.harborIndex];
  const next = HARBORS[state.harborIndex + 1];
  document.getElementById('banner-title').textContent = harbor.name;
  document.getElementById('banner-score').textContent = 'Score ' + state.score + ' / ' + harbor.target;
  document.getElementById('banner-note').textContent =
    'The tide quickens — next harbor: ' + next.name + ' (target ' + next.target + ', tide every ' + next.tideSeconds + 's).';
  showScreen('banner');
}

function roundFailed(state) {
  if (state.screen !== 'playing') return;
  state.screen = 'retry';
  const harbor = HARBORS[state.harborIndex];
  document.getElementById('retry-title').textContent = harbor.name;
  document.getElementById('retry-score').textContent = 'Score ' + state.score + ' / ' + harbor.target;
  showScreen('retry');
  playBuzz();
}

function doTideShift(state) {
  const harbor = HARBORS[state.harborIndex];
  state.animating = true;
  markTilesSinking(bottomRowPositions());
  playWhoosh();
  setTimeout(() => {
    const protectedIds = new Set(state.selection);
    const sunkIds = shiftTide(state.board, state.rng, harbor.pearlChance, protectedIds);
    state.selection = state.selection.filter((id) => !sunkIds.includes(id));
    state.tideLeft = harbor.tideSeconds;
    state.animating = false;
    clearTileFx();
    renderBoard(state);
    renderWordBar(state);
    renderHud(state);
    setMessage('The tide took the bottom row — fresh letters washed in!');
  }, 380);
}

function forge(state) {
  if (state.screen !== 'playing' || state.paused || state.animating) return;
  const tiles = selectedTiles(state);
  const word = tiles.map((t) => t.letter).join('');
  if (word.length === 0) {
    setMessage('Pick some letters first', 'bad');
    return;
  }
  const verdict = judgeWord(word, state.forgedWords);
  state.stats.attempts++;
  if (!verdict.ok) {
    state.streak = 0;
    shakeWordBar();
    playBuzz();
    setMessage(verdict.reason + ' — streak reset', 'bad');
    renderHud(state);
    return;
  }
  const harbor = HARBORS[state.harborIndex];
  const scored = scoreSelection(tiles, state.streak);
  state.streak++;
  state.score += scored.total;
  state.forgedWords.add(word);
  state.wordLog.unshift({ word, points: scored.total });
  state.stats.forged++;
  if (scored.total > state.stats.bestPoints) {
    state.stats.bestPoints = scored.total;
    state.stats.bestWord = word;
  }
  if (word.length > state.stats.longestWord.length) state.stats.longestWord = word;
  const positions = tiles.map((tile) => state.board.indexOf(tile));
  state.selection = [];
  state.animating = true;
  markTilesSplashing(positions);
  playForge(word.length);
  showPopup('+' + scored.total, { big: scored.total >= 100, left: '42%', top: '26%' });
  renderWordBar(state);
  renderHud(state);
  renderLog(state);
  setTimeout(() => {
    refillTiles(state.board, positions, state.rng, harbor.pearlChance);
    state.animating = false;
    clearTileFx();
    renderBoard(state);
    renderWordBar(state);
    setMessage(word + ' forged +' + scored.total + '!', 'good');
    if (state.score >= harbor.target) harborComplete(state);
  }, 240);
}

function clearSelection(state) {
  if (state.screen !== 'playing' || state.paused || state.animating) return;
  state.selection = [];
  playClick();
  renderBoard(state);
  renderWordBar(state);
}

function tick(state, dt) {
  if (state.screen !== 'playing' || state.paused) return;
  state.timeLeft -= dt;
  state.tideLeft -= dt;
  if (state.tideLeft <= 0 && !state.animating) {
    doTideShift(state);
  }
  renderHud(state);
  renderBoard(state);
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    renderHud(state);
    const harbor = HARBORS[state.harborIndex];
    if (state.score >= harbor.target) harborComplete(state);
    else roundFailed(state);
  }
}

function wireButtons(state) {
  const on = (id, fn) => document.getElementById(id).addEventListener('click', fn);
  on('btn-start', () => { ensureAudio(); playClick(); startGame(state); });
  on('btn-next-harbor', () => { playClick(); startHarbor(state, state.harborIndex + 1); });
  on('btn-retry', () => { playClick(); startHarbor(state, state.harborIndex); });
  on('btn-retry-title', () => { playClick(); state.screen = 'title'; showScreen('title'); });
  on('btn-again', () => { playClick(); startGame(state); });
  on('btn-victory-title', () => { playClick(); state.screen = 'title'; showScreen('title'); });
  on('btn-help', () => { playClick(); state.paused = true; showScreen('howto'); });
  on('btn-resume', () => { playClick(); state.paused = false; showScreen('play'); });
  on('btn-forge', () => forge(state));
  on('btn-clear', () => clearSelection(state));
  on('btn-mute', (event) => {
    ensureAudio();
    setMuted(!isMuted());
    event.currentTarget.textContent = isMuted() ? 'SOUND OFF' : 'SOUND ON';
    if (!isMuted()) playClick();
  });
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
  const rng = makeRng(shot ? seed : (Date.now() % 2147483647) + 1);
  const state = createState(rng);

  buildBoard((pos) => handleTileClick(state, pos));
  attachKeyboard(state, { forge: () => forge(state), clear: () => clearSelection(state) });
  wireButtons(state);

  // The pause modal reuses the title screen's how-to panels.
  const panels = document.getElementById('howto-panels');
  document.getElementById('howto-modal-panels').appendChild(panels.cloneNode(true));

  renderSampleTiles(['T', 'I', 'D', 'E', 'W', 'O', 'R', 'D', 'S'], 5);
  state.board = createBoard(rng, HARBORS[0].pearlChance);
  renderAll(state);
  showScreen('title');

  if (shot) {
    stageShot(shot, state);
    return;
  }

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(state, dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

boot();

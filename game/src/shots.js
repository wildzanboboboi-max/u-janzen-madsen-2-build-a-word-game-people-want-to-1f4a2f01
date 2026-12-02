// shots.js — deterministic screenshot staging (?shot=<name>&seed=7).
// Exact boards, selections and HUD values; animations freeze via body.shot.

import { makeTile, resetTileIds } from './tide.js';
import { makeRng } from './letters.js';
import {
  renderBoard, renderWordBar, renderHud, renderLog, setMessage,
  showPopup, showScreen, renderSampleTiles, renderVictory, renderConfetti,
} from './render.js';

function boardFromRows(rows, pearlPositions) {
  resetTileIds(1);
  const board = [];
  rows.join('').split('').forEach((letter, pos) => {
    board.push(makeTile(letter, pearlPositions.includes(pos)));
  });
  return board;
}

function selectPositions(state, positions) {
  state.selection = positions.map((pos) => state.board[pos].id);
}

function renderPlay(state) {
  showScreen('play');
  renderBoard(state);
  renderWordBar(state);
  renderHud(state);
  renderLog(state);
}

// Cover: mid-round Calm Cove, HARBOR picked with a gold pearl, ready to forge.
function stageForgeMoment(state) {
  state.harborIndex = 0;
  state.score = 214;
  state.timeLeft = 47;
  state.tideLeft = 5.6;
  state.streak = 3;
  state.board = boardFromRows(['STORM', 'HABOR', 'LETTE', 'WAVES'], [6]);
  selectPositions(state, [5, 6, 9, 7, 8, 3]);
  state.forgedWords = new Set(['LETTER', 'PEARL', 'OCEAN']);
  state.wordLog = [
    { word: 'LETTER', points: 96 },
    { word: 'PEARL', points: 72 },
    { word: 'OCEAN', points: 46 },
  ];
  renderPlay(state);
  setMessage('LETTER forged! Streak x2 — HARBOR is ready to forge', 'good');
  showPopup('+96', { big: true, left: '33%', top: '8%', sticky: true });
}

// Title screen with the twist, rules and scoring panels.
function stageHowToPlay(state) {
  showScreen('title');
  renderSampleTiles(['T', 'I', 'D', 'E', 'W', 'O', 'R', 'D', 'S'], 5);
}

// Storm Reef finale: CRYSTAL just forged, STORM picked to clear the harbor.
function stageStormReef(state) {
  state.harborIndex = 2;
  state.score = 1040;
  state.timeLeft = 12;
  state.tideLeft = 2.4;
  state.streak = 5;
  state.board = boardFromRows(['THUND', 'ERWAV', 'STORM', 'CLOUD'], [14]);
  selectPositions(state, [10, 11, 12, 13, 14]);
  state.forgedWords = new Set(['CRYSTAL', 'THUNDER', 'HARBOR', 'LETTER', 'OCEAN']);
  state.wordLog = [
    { word: 'CRYSTAL', points: 180 },
    { word: 'THUNDER', points: 165 },
    { word: 'HARBOR', points: 78 },
    { word: 'LETTER', points: 96 },
    { word: 'OCEAN', points: 46 },
  ];
  renderPlay(state);
  setMessage('CRYSTAL +180! One more word clears Storm Reef!', 'good');
  showPopup('+180', { big: true, left: '35%', top: '10%', sticky: true });
}

// Victory results over the final board.
function stageVictory(state) {
  stageStormReef(state);
  document.querySelectorAll('.popup').forEach((node) => node.remove());
  showScreen('victory');
  renderVictory(state, {
    totalScore: 2847,
    wordsForged: 34,
    bestWord: 'CRYSTAL',
    bestPoints: 180,
    longestWord: 'CRYSTAL',
    accuracy: 92,
    grade: 'S',
  });
  renderConfetti(makeRng(7));
}

export function stageShot(name, state) {
  document.body.classList.add('shot');
  state.screen = 'playing';
  state.paused = true;
  state.animating = false;
  if (name === 'forge-moment') stageForgeMoment(state);
  else if (name === 'how-to-play') stageHowToPlay(state);
  else if (name === 'storm-reef') stageStormReef(state);
  else if (name === 'victory') stageVictory(state);
  else stageHowToPlay(state);
}

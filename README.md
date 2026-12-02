[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/wildzanboboboi-max/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/wildzanboboboi-max/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# TIDEWORDS: Letters on the Water

A complete word game that plays offline in a desktop browser from static
files. Letter tiles float on the sea in a 5×4 grid — but the tide keeps
sinking the bottom row and washing fresh letters in on top, so your letters
are temporary. Forge words before they wash away, chase gold pearls, build
combo streaks, and clear three harbors before time runs out.

## The twist: the tide

- A **tide bar** counts down (14s in Calm Cove, 11s in Brisk Bay, 8s in
  Storm Reef). At zero, the **bottom row sinks**, rows drop, and a fresh row
  washes in on top. The bottom row shimmers as a warning 3 seconds early.
- **Gold pearl tiles** score ×3 for their letter and glow on the water.
- Every forged word grows a **combo streak** (×1.5 at 2, ×2 at 3, ×3 at 4+).
  A bad forge resets it. Each word counts once per round.

## How to forge

- **Click tiles** or **type letters** to build a word of 3+ letters. Each
  tile can be used once per word; clicking a picked tile drops it and
  everything picked after it.
- **FORGE button / Enter** submits. The word bar glows green with your exact
  score preview when the word is real; **Backspace** removes a letter,
  **Esc / CLEAR** empties the bar.
- Reach the harbor target in **90 seconds**: Calm Cove 300, Brisk Bay 650,
  Storm Reef 1100. Clear all three for a graded victory screen (S/A/B/C).
- **?** pauses with the full rules; **SOUND ON/OFF** toggles the WebAudio
  plucks, chimes, buzzes and tide whooshes.

## Scoring

Word score = letter values (pearls ×3) × length bonus (3:×1, 4:×1.5, 5:×2,
6:×3, 7+:×5) × combo multiplier. Rare letters J Q X Z K are worth 8–10.
The built-in dictionary holds 4,000+ common words and also accepts regular
plurals and verb endings, so *letters*, *playing* and *happier* all forge.

## Run it

Serve the `game/` folder with any static file server, or use the bundled one:

```
node serve.ts
```

then open http://localhost:8080 in a desktop browser. No network requests,
no build step, no dependencies — every tile is drawn in CSS and every sound
is synthesized with WebAudio.

To produce the hand-in output (`game/`, `screenshots/` and `dossier.json`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game (index.html + ES modules under `game/src/`:
  dictionary, letters, tide, scoring, render, audio, input, shots, main)
- `screenshots/` — renders of the game staged by its own `?shot=` URLs
- `main.ts` — the entry program that writes the dossier
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

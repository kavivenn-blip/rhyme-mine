// Deterministic staging for the four screenshots. Every shot is derived
// from ONE real playthrough through the state.js API — words are typed and
// submitted, misses cost oil, hints are bought — so the score, streak, oil,
// feedback and hint on screen are numbers a real game could actually
// produce. Nothing here is set by hand; the history is written out below
// each shot so anyone can replay it and check the numbers.
//
// Scoring reminder (config.js + state.js): a found rhyme pays
// length x 10 x streak multiplier (1 + 0.25 x streak-before, capped at
// x2.0, rounded per word); a wrong guess costs 15 oil and resets the
// streak; a hint costs 10 oil; clearing a seam pays +100 and banks +20 oil.

import { SCREEN, createGame, startGame, submitWord, useHint } from './state.js';
import { typeLetter } from './grid.js';

/** Spell a word on the grid and submit it, exactly as a player would. */
function playWord(game, word) {
  for (const ch of word) typeLetter(game.grid, ch);
  submitWord(game);
}

/** Spell a word and submit it as a wrong guess (it must not rhyme). */
function playMiss(game, word) {
  playWord(game, word);
}

function spellWord(game, word) {
  // Select the tiles for a word, in order, without submitting it.
  game.grid.selected.length = 0;
  const used = new Set();
  for (const ch of word) {
    for (let i = 0; i < game.grid.letters.length; i += 1) {
      if (game.grid.letters[i] === ch && !used.has(i)) {
        used.add(i);
        game.grid.selected.push(i);
        break;
      }
    }
  }
}

/**
 * Stage one shot. `name` is start | play | decision | end.
 * Returns the game state the renderer draws.
 */
export function stageShot(name) {
  const game = createGame();
  switch (name) {
    case 'start':
      game.screen = SCREEN.TITLE;
      game.feedback = null;
      return game;

    case 'play': {
      // History: BRIGHT ok (+60, streak 1), STAR miss (-15 oil, streak 0),
      // NIGHT ok (+50, streak 1), STAR miss (-15, streak 0), RIGHT ok
      // (+50, streak 1), WHITE ok (+63 at x1.25, streak 2).
      // Score 60+50+50+63 = 223, oil 100-30 = 70, streak 2 (x1.5).
      // The player is now spelling FLIGHT.
      startGame(game);
      playWord(game, 'BRIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'NIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'RIGHT');
      playWord(game, 'WHITE');
      spellWord(game, 'FLIGHT');
      return game;
    }

    case 'decision': {
      // History: BRIGHT ok (+60, streak 1), STAR miss (-15, streak 0),
      // NIGHT ok (+50, streak 1), STAR miss (-15, streak 0), FLIGHT ok
      // (+60, streak 1), STAR miss (-15, streak 0), RIGHT ok (+50,
      // streak 1), SIGHT ok (+63 at x1.25, streak 2), STAR miss (-15,
      // streak 0), TIGHT ok (+50, streak 1), STAR miss (-15, streak 0),
      // WHITE ok (+50, streak 1), then a hint (-10 oil).
      // Score 60+50+60+50+63+50+50 = 383, oil 100-75-10 = 15, streak 1
      // (x1.25). Only MIGHT is left, so the hint names it: the player must
      // choose between the hint they just bought and guessing on 15 oil.
      startGame(game);
      playWord(game, 'BRIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'NIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'FLIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'RIGHT');
      playWord(game, 'SIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'TIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'WHITE');
      useHint(game);
      return game;
    }

    case 'end': {
      // History: BRIGHT ok (+60, streak 1), STAR miss (-15, streak 0),
      // NIGHT ok (+50, streak 1), STAR miss (-15, streak 0), FLIGHT ok
      // (+60, streak 1), hint (-10 oil), STAR miss (-15, streak 0),
      // RIGHT ok (+50, streak 1), SIGHT ok (+63 at x1.25, streak 2),
      // TIGHT ok (+75 at x1.5, streak 3), WHITE ok (+88 at x1.75,
      // streak 4), MIGHT ok (+100 at x2.0, streak 5) — seam cleared.
      // Word points 60+50+60+50+63+75+88+100 = 546, +100 bonus = 646.
      // Oil 100-45-10 = 45, carried on 45+20 = 65.
      startGame(game);
      playWord(game, 'BRIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'NIGHT');
      playMiss(game, 'STAR');
      playWord(game, 'FLIGHT');
      useHint(game);
      playMiss(game, 'STAR');
      playWord(game, 'RIGHT');
      playWord(game, 'SIGHT');
      playWord(game, 'TIGHT');
      playWord(game, 'WHITE');
      playWord(game, 'MIGHT');
      return game;
    }

    default:
      throw new Error(`unknown shot: ${name}`);
  }
}

// The game state machine and the rules of play. One seam at a time: read
// the seam word, hunt its rhymes in the grid, spell one, light a gem.
// Oil is the only resource: hints cost 10, wrong guesses cost 15, and a
// cleared seam banks 20 oil into the next one. No clock — oil is the clock.
import { LANTERN, OIL, SCORE, SEAM_BOARD } from './config.js';
import { SEAMS } from './words.js';
import { validateGuess, REJECT } from './rhymes.js';
import { createGrid, currentWord, clearSelection } from './grid.js';

export const SCREEN = {
  TITLE: 'title',
  PLAY: 'play',
  SEAM_CLEAR: 'seam-clear',
  GAME_OVER: 'game-over',
  WIN: 'win',
};

export function createGame() {
  return {
    screen: SCREEN.TITLE,
    seamIndex: 0,
    seam: SEAMS[0],
    grid: createGrid(SEAMS[0].grid),
    found: [],
    score: 0,
    streak: 0,
    oil: OIL.start,
    hint: null, // { text, for } — the hint currently shown, or null
    feedback: null, // { kind, text } — last message, or null
    seamScore: 0, // points earned in the current seam
    totalFound: 0,
    submitted: [], // history of guesses, for the end screens
  };
}

export function streakMultiplier(streak) {
  return Math.min(1 + SCORE.streakStep * streak, SCORE.streakMax);
}

function setFeedback(game, kind, text) {
  game.feedback = { kind, text };
}

function payOil(game, amount) {
  game.oil = Math.max(0, game.oil - amount);
  return game.oil;
}

function startSeam(game, index, oilCarry) {
  const seam = SEAMS[index];
  game.seamIndex = index;
  game.seam = seam;
  game.grid = createGrid(seam.grid);
  game.found = [];
  game.hint = null;
  game.seamScore = 0;
  game.screen = SCREEN.PLAY;
  game.oil = Math.min(OIL.max, oilCarry);
  setFeedback(game, 'info', `Dig the words that rhyme with ${seam.word}.`);
}

/** Begin a run from the title screen. */
export function startGame(game) {
  game.score = 0;
  game.streak = 0;
  game.totalFound = 0;
  game.submitted = [];
  startSeam(game, 0, OIL.start);
}

/** Submit the word currently spelled on the grid. */
export function submitWord(game) {
  const word = currentWord(game.grid);
  if (word.length < 2) {
    setFeedback(game, 'info', 'Spell a word first — click or type letters.');
    return;
  }
  const check = validateGuess(game.seam, game.grid.letters, game.found, word);
  game.submitted.push({ word, ok: check.ok, reason: check.reason || null });
  if (check.ok) {
    const mult = streakMultiplier(game.streak);
    const points = Math.round(word.length * SCORE.perLetter * mult);
    game.score += points;
    game.seamScore += points;
    game.streak += 1;
    game.totalFound += 1;
    game.found.push(word);
    game.hint = null;
    setFeedback(game, 'good', `${word}! +${points} — gem mined.`);
    clearSelection(game.grid);
    if (game.found.length >= 8) clearSeam(game);
    return;
  }
  // The seam word itself is a free mistake: no oil, no streak loss.
  if (check.reason === REJECT.SEAM_WORD) {
    setFeedback(game, 'info', "That's the seam word — find words that rhyme with it!");
    clearSelection(game.grid);
    return;
  }
  const message =
    check.reason === REJECT.ALREADY_FOUND
      ? `${word} is already mined.`
      : check.reason === REJECT.NOT_SPELLABLE
        ? 'Those letters are not on the grid.'
        : `${word} does not rhyme with ${game.seam.word}.`;
  payOil(game, OIL.wrongCost);
  game.streak = 0;
  setFeedback(game, 'bad', `${message} −${OIL.wrongCost} oil.`);
  clearSelection(game.grid);
  if (game.oil <= 0) game.screen = SCREEN.GAME_OVER;
}

/** A seam is cleared when 8 rhymes are found. */
function clearSeam(game) {
  game.score += SCORE.seamClearBonus;
  game.seamScore += SCORE.seamClearBonus;
  const carry = Math.min(OIL.max, game.oil + OIL.seamClearBonus);
  game.screen = SCREEN.SEAM_CLEAR;
  game._nextOil = carry; // consumed by nextSeam()
  setFeedback(game, 'good', `${game.seam.word} cleared! +${SCORE.seamClearBonus} bonus.`);
}

/** Move on to the next seam, or to the win screen after CLOUD. */
export function nextSeam(game) {
  if (game.seamIndex + 1 >= SEAMS.length) {
    game.screen = SCREEN.WIN;
    return;
  }
  startSeam(game, game.seamIndex + 1, game._nextOil ?? game.oil);
}

/** Spend oil on a hint: the first letter of one unfound target rhyme,
 *  plus its length, shown as blanks. */
export function useHint(game) {
  if (game.screen !== SCREEN.PLAY) return;
  if (game.oil <= OIL.hintCost) {
    setFeedback(game, 'bad', 'Not enough oil for a hint — guess or dig on.');
    return;
  }
  const remaining = game.seam.targets.filter((w) => !game.found.includes(w));
  if (remaining.length === 0) {
    setFeedback(game, 'info', 'No target rhymes left to hint at.');
    return;
  }
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  payOil(game, OIL.hintCost);
  const blanks = pick.slice(1).split('').map(() => '_').join(' ');
  // Two lines on purpose ('\n' is a hard break in the renderer): the
  // letter pattern on one line, the length on the next.
  game.hint = { text: `HINT: ${pick[0]} ${blanks}\n(${pick.length} letters)`, for: pick };
  setFeedback(game, 'info', `Hint −${OIL.hintCost} oil.`);
  if (game.oil <= 0) game.screen = SCREEN.GAME_OVER;
}

/** The lantern is the hint button — clicking it buys a hint. There is no
 *  keyboard shortcut: H is a letter in the grid, so it must always type. */
export function lanternAt(x, y) {
  const dx = x - LANTERN.cx;
  const dy = y - LANTERN.cy;
  return dx * dx + dy * dy <= LANTERN.r * LANTERN.r;
}

/** Where the "NEXT SEAM" / "PLAY AGAIN" buttons live (shared by the
 *  end screens). */
export function endButtonRect() {
  return { x: SEAM_BOARD.x + 140, y: 500, w: 400, h: 64 };
}

// Mouse + keyboard input. One job: turn events into game actions.
// Coordinates arrive in logical 1280x720 space (the caller scales them).
import { tileAt, toggleTile, typeLetter, backspace } from './grid.js';
import { SCREEN, startGame, submitWord, useHint, nextSeam, lanternAt, endButtonRect } from './state.js';

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function handlePointer(game, x, y) {
  if (game.screen === SCREEN.TITLE) {
    startGame(game);
    return;
  }
  if (game.screen === SCREEN.SEAM_CLEAR || game.screen === SCREEN.GAME_OVER || game.screen === SCREEN.WIN) {
    if (inRect(x, y, endButtonRect())) {
      if (game.screen === SCREEN.SEAM_CLEAR) nextSeam(game);
      else startGame(game);
    }
    return;
  }
  if (game.screen !== SCREEN.PLAY) return;
  if (lanternAt(x, y)) {
    useHint(game);
    return;
  }
  const tile = tileAt(game.grid, x, y);
  if (tile >= 0) toggleTile(game.grid, tile);
}

export function handleKey(game, key) {
  if (key === ' ' && game.screen === SCREEN.TITLE) {
    startGame(game);
    return;
  }
  if (key === 'Enter') {
    if (game.screen === SCREEN.SEAM_CLEAR) nextSeam(game);
    else if (game.screen === SCREEN.GAME_OVER || game.screen === SCREEN.WIN) startGame(game);
    else if (game.screen === SCREEN.PLAY) submitWord(game);
    return;
  }
  if (game.screen !== SCREEN.PLAY) return;
  if (key === 'Backspace') {
    backspace(game.grid);
    return;
  }
  // Note: there is no keyboard shortcut for hints — H is a letter in the
  // grid (BRIGHT, HEIGHT...), so it must always type. Hints come from
  // clicking the lantern.
  if (/^[a-zA-Z]$/.test(key)) {
    typeLetter(game.grid, key.toUpperCase());
  }
}

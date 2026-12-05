// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds (the game has no real-time motion, but
 *  the loop still steps at 60 Hz so feedback animations stay smooth). */
export const STEP = 1 / 60;

export const GRID = { cols: 5, rows: 5, x: 380, y: 240, cell: 80, gap: 12 };

export const SEAM_BOARD = { x: 300, y: 36, width: 680, height: 136 };
export const WORD_BAR = { x: 380, y: 180, width: 448, height: 52 };
export const GEMS = { x: 1000, y: 260, cols: 4, rows: 2, dx: 63, dy: 58, size: 24 };
export const SCORE_PANEL = { x: 1000, y: 36, width: 252, height: 84 };
export const LANTERN = { cx: 220, cy: 560, r: 68 };
export const RAILS = { x0: 46, x1: 1234, y1: 660, y2: 688 };

/** Lantern oil: the one resource that pays for hints and for wrong guesses. */
export const OIL = {
  start: 100,
  hintCost: 10,
  wrongCost: 15,
  seamClearBonus: 20,
  max: 100,
};

/** Scoring: a found rhyme pays its length x 10, times the streak multiplier. */
export const SCORE = {
  perLetter: 10,
  streakStep: 0.25,
  streakMax: 2,
  seamClearBonus: 100,
};

export const PALETTE = {
  stoneDark: '#14161f',
  stoneMid: '#2a2f3d',
  stoneLight: '#3a4152',
  gold: '#f2b544',
  lantern: '#ff7a3d',
  teal: '#3ec6b8',
  cream: '#f5efe0',
  muted: '#9aa1b0',
  danger: '#e5534b',
  tile: '#e8dcc0',
  tileUsed: '#6b7280',
};

export const FONTS = {
  display: '"Fredoka", "Nunito", sans-serif',
  body: '"Nunito", sans-serif',
};

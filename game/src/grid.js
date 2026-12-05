// The 5x5 letter grid: tiles, selection, and the word being spelled.
// Pure model — no drawing and no input here.
import { GRID } from './config.js';

export function createGrid(letters) {
  return {
    letters: letters.slice(),
    // Indexes of the selected tiles, in the order the player picked them.
    selected: [],
  };
}

/** Position of a tile (row, col) in logical pixels. */
export function tileRect(index) {
  const row = Math.floor(index / GRID.cols);
  const col = index % GRID.cols;
  return {
    x: GRID.x + col * (GRID.cell + GRID.gap),
    y: GRID.y + row * (GRID.cell + GRID.gap),
    w: GRID.cell,
    h: GRID.cell,
  };
}

/** Index of the tile under a point, or -1. */
export function tileAt(grid, x, y) {
  for (let i = 0; i < grid.letters.length; i += 1) {
    const r = tileRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

/** The word spelled by the current selection. */
export function currentWord(grid) {
  return grid.selected.map((i) => grid.letters[i]).join('');
}

/** Toggle a tile: a fresh tile appends its letter; the last selected tile
 *  is removed when clicked again. Tiles already used mid-word stay put. */
export function toggleTile(grid, index) {
  const pos = grid.selected.indexOf(index);
  // NOTE (bug L4): the old test `pos === selected.length - 1` also matched
  // pos === -1 on an empty selection, so the first click on any tile
  // returned early and no tile could ever be selected by mouse. The
  // deselect branch must only run for a tile that is actually selected.
  if (pos !== -1 && pos === grid.selected.length - 1) {
    grid.selected.splice(pos, 1);
    return;
  }
  if (pos === -1) grid.selected.push(index);
}

/** Pick the first unused tile showing this letter (for keyboard typing). */
export function typeLetter(grid, letter) {
  for (let i = 0; i < grid.letters.length; i += 1) {
    if (grid.letters[i] === letter && !grid.selected.includes(i)) {
      grid.selected.push(i);
      return true;
    }
  }
  return false;
}

/** Drop the last letter of the word being spelled. */
export function backspace(grid) {
  grid.selected.pop();
}

export function clearSelection(grid) {
  grid.selected.length = 0;
}

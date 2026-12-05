// Rhyme validation. A guess is accepted when it is in the seam's rhyme
// family, it can be spelled from the grid tiles (each tile once), it is not
// the seam word itself, and it has not been found yet.
import { isSeamWord } from './words.js';

/** Count of each letter in a word. */
export function letterCounts(word) {
  const counts = {};
  for (const ch of word) counts[ch] = (counts[ch] || 0) + 1;
  return counts;
}

/** True when the word can be spelled from the grid's letters (each tile
 *  used at most once). */
export function canSpell(grid, word) {
  const have = letterCounts(grid.join(''));
  const need = letterCounts(word);
  return Object.keys(need).every((ch) => (have[ch] || 0) >= need[ch]);
}

/** True when the word belongs to the seam's rhyme family. */
export function isRhyme(seam, word) {
  return seam.family.includes(word);
}

export const REJECT = {
  TOO_SHORT: 'too-short',
  SEAM_WORD: 'seam-word',
  NOT_RHYME: 'not-rhyme',
  ALREADY_FOUND: 'already-found',
  NOT_SPELLABLE: 'not-spellable',
};

/**
 * Validate a guess against the seam, the grid and the found list.
 * Returns { ok: true } or { ok: false, reason } where reason is one of
 * REJECT above. The seam word itself is a special case: it is rejected as
 * 'seam-word' and the caller must not charge oil for it.
 */
export function validateGuess(seam, grid, found, word) {
  if (word.length < 2) return { ok: false, reason: REJECT.TOO_SHORT };
  if (isSeamWord(seam, word)) return { ok: false, reason: REJECT.SEAM_WORD };
  if (found.includes(word)) return { ok: false, reason: REJECT.ALREADY_FOUND };
  if (!canSpell(grid, word)) return { ok: false, reason: REJECT.NOT_SPELLABLE };
  if (!isRhyme(seam, word)) return { ok: false, reason: REJECT.NOT_RHYME };
  return { ok: true };
}

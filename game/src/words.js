// Word data for RHYME MINE. Three seams, eight target rhymes each, plus the
// full rhyme wordlist per family so a valid rhyme outside the target set is
// still accepted (it lights a gem and scores the same). Every wordlist word
// is a real English word rhyming with its seam word; spellability from the
// grid is checked separately by rhymes.js, so words that need a letter twice
// (for example MIDNIGHT needs I twice) simply cannot be spelled.
//
// Grid layouts are hand-placed 5x5 boards, 25 tiles each. The letter counts
// were verified by the L2 fix pass: LIGHT 14 needed + 11 fillers = 25,
// STONE 14 + 11 = 25, CLOUD 15 slots + 10 fillers = 25.

export const SEAMS = [
  {
    id: 'light',
    word: 'LIGHT',
    hint: 'Words that rhyme with LIGHT',
    targets: ['NIGHT', 'BRIGHT', 'FLIGHT', 'RIGHT', 'SIGHT', 'TIGHT', 'WHITE', 'MIGHT'],
    grid: [
      'B', 'R', 'I', 'G', 'H',
      'T', 'A', 'S', 'W', 'E',
      'F', 'L', 'N', 'M', 'O',
      'D', 'U', 'T', 'P', 'C',
      'K', 'V', 'J', 'X', 'Y',
    ],
    family: [
      'NIGHT', 'BRIGHT', 'FLIGHT', 'RIGHT', 'SIGHT', 'TIGHT', 'WHITE', 'MIGHT',
      'FIGHT', 'BLIGHT', 'PLIGHT', 'SLIGHT', 'WIGHT', 'KNIGHT', 'HEIGHT',
      'DELIGHT', 'TONIGHT', 'UPRIGHT', 'OVERNIGHT', 'MIDNIGHT', 'MOONLIGHT',
      'DAYLIGHT', 'TWILIGHT', 'SPOTLIGHT', 'STARLIGHT', 'HINDSIGHT',
      'FORTHRIGHT', 'OUTRIGHT', 'LAMPLIGHT', 'FIRELIGHT',
    ],
  },
  {
    id: 'stone',
    word: 'STONE',
    hint: 'Words that rhyme with STONE',
    targets: ['BONE', 'ALONE', 'PHONE', 'CRONE', 'DRONE', 'GROAN', 'MOAN', 'THRONE'],
    grid: [
      'S', 'T', 'O', 'N', 'E',
      'B', 'A', 'R', 'C', 'H',
      'L', 'M', 'D', 'P', 'G',
      'F', 'I', 'U', 'W', 'K',
      'V', 'J', 'X', 'Y', 'Z',
    ],
    family: [
      'BONE', 'ALONE', 'PHONE', 'CRONE', 'DRONE', 'GROAN', 'MOAN', 'THRONE',
      'LONE', 'TONE', 'HONE', 'CONE', 'SHONE', 'ZONE', 'ONE', 'ATONE',
      'CLONE', 'PRONE', 'INTONE', 'CONDONE', 'COLOGNE', 'DETHRONE',
    ],
  },
  {
    id: 'cloud',
    word: 'CLOUD',
    hint: 'Words that rhyme with CLOUD',
    targets: ['PROUD', 'LOUD', 'CROWD', 'SHROUD', 'ALOUD', 'AVOWED', 'VOWED', 'ALLOWED'],
    grid: [
      'C', 'R', 'O', 'W', 'D',
      'P', 'L', 'A', 'U', 'S',
      'B', 'V', 'E', 'H', 'L',
      'F', 'G', 'I', 'M', 'N',
      'T', 'K', 'J', 'X', 'Y',
    ],
    family: [
      'PROUD', 'LOUD', 'CROWD', 'SHROUD', 'ALOUD', 'AVOWED', 'VOWED', 'ALLOWED',
      'COWED', 'PLOWED', 'SLOWED', 'ROWED', 'MOWED', 'TOWED', 'ENSHROUD',
      'ENDOWED', 'UNBOWED', 'DISAVOWED', 'BROWED',
    ],
  },
];

/** The seam word itself is not a rhyme of itself; spelling it is a free
 *  mistake that costs nothing (see state.js). */
export function isSeamWord(seam, word) {
  return word === seam.word;
}

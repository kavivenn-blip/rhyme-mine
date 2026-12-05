// All Canvas drawing for RHYME MINE. One job: draw the game. Layout follows
// the locked sketch (konsep.md, corrected coordinates): seam board
// (300,36,980,172), grid (380,240,828,688) with 80px cells, gem wall
// (1000,260,1252,376), lantern centre (220,560) r 68, rails at y 660-672 and
// 688-696. Text uses the embedded OFL fonts (Fredoka display, Nunito body).
import {
  FIELD, GRID, SEAM_BOARD, WORD_BAR, GEMS, SCORE_PANEL, LANTERN, RAILS,
  PALETTE, FONTS,
} from './config.js';
import { tileRect } from './grid.js';
import { SCREEN, streakMultiplier, endButtonRect } from './state.js';

/** Deterministic shade in [0,1) from integer coords — keeps the stone wall
 *  identical on every render (no Math.random in drawing). */
function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return (((h ^ (h >> 16)) >>> 0) % 1000) / 1000;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function diamond(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - s);
  ctx.lineTo(cx + s * 0.7, cy);
  ctx.lineTo(cx, cy + s);
  ctx.lineTo(cx - s * 0.7, cy);
  ctx.closePath();
}

function drawFrame(ctx) {
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Stone courses across the wall.
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      const v = hash2(col, row);
      const x = col * 80 + (row % 2 ? 40 : 0) - 40;
      const y = row * 80;
      ctx.fillStyle = v < 0.5 ? PALETTE.stoneMid : PALETTE.stoneLight;
      ctx.globalAlpha = 0.5 + v * 0.25;
      ctx.fillRect(x + 3, y + 3, 74, 74);
      ctx.globalAlpha = 1;
    }
  }
  // Side walls, darker.
  ctx.fillStyle = '#0e1017';
  ctx.fillRect(0, 0, 46, FIELD.height);
  ctx.fillRect(1234, 0, 46, FIELD.height);
  // Mine rails along the floor.
  ctx.fillStyle = '#7a5c2e';
  ctx.fillRect(RAILS.x0, RAILS.y1, RAILS.x1 - RAILS.x0, 12);
  ctx.fillRect(RAILS.x0, RAILS.y2, RAILS.x1 - RAILS.x0, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(RAILS.x0, RAILS.y1, RAILS.x1 - RAILS.x0, 3);
  ctx.fillRect(RAILS.x0, RAILS.y2, RAILS.x1 - RAILS.x0, 2);
}

function drawSeamBoard(ctx, game) {
  const b = SEAM_BOARD;
  ctx.fillStyle = '#6b4a2f';
  roundRect(ctx, b.x, b.y, b.width, b.height, 14);
  ctx.fill();
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#54371f';
  for (let i = 1; i < 4; i += 1) {
    const x = b.x + (b.width / 4) * i;
    ctx.fillRect(x - 2, b.y + 6, 4, b.height - 12);
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 22px ${FONTS.body}`;
  ctx.textAlign = 'center';
  ctx.fillText('RHYME WITH', b.x + b.width / 2, b.y + 38);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 72px ${FONTS.display}`;
  ctx.fillText(game.seam.word, b.x + b.width / 2, b.y + 112);
}

function drawWordBar(ctx, game) {
  const w = WORD_BAR;
  ctx.fillStyle = '#232733';
  roundRect(ctx, w.x, w.y, w.width, w.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 2;
  ctx.stroke();
  const word = game.grid.selected.map((i) => game.grid.letters[i]).join('');
  ctx.fillStyle = word ? PALETTE.gold : PALETTE.muted;
  ctx.font = `700 34px ${FONTS.display}`;
  ctx.textAlign = 'center';
  ctx.fillText(word || '— spell a rhyme —', w.x + w.width / 2, w.y + 37);
}

function drawGrid(ctx, game, dim) {
  for (let i = 0; i < game.grid.letters.length; i += 1) {
    const r = tileRect(i);
    const selected = game.grid.selected.includes(i);
    ctx.fillStyle = selected ? PALETTE.gold : PALETTE.tile;
    if (dim) ctx.globalAlpha = 0.45;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#b8a97f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = selected ? PALETTE.stoneDark : '#1e212b';
    ctx.font = `700 44px ${FONTS.display}`;
    ctx.textAlign = 'center';
    ctx.fillText(game.grid.letters[i], r.x + r.w / 2, r.y + 55);
  }
}

function drawGems(ctx, game) {
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 20px ${FONTS.body}`;
  ctx.textAlign = 'left';
  ctx.fillText(`GEMS  ${game.found.length}/8`, GEMS.x, GEMS.y - 14);
  for (let i = 0; i < 8; i += 1) {
    const col = i % GEMS.cols;
    const row = Math.floor(i / GEMS.cols);
    const cx = GEMS.x + 12 + col * GEMS.dx;
    const cy = GEMS.y + 12 + row * GEMS.dy;
    const lit = i < game.found.length;
    ctx.fillStyle = lit ? PALETTE.teal : PALETTE.stoneLight;
    diamond(ctx, cx, cy, GEMS.size);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      diamond(ctx, cx - 4, cy - 5, 7);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#4a5160';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function drawFoundList(ctx, game) {
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 20px ${FONTS.body}`;
  ctx.textAlign = 'left';
  ctx.fillText('MINED', GEMS.x, 420);
  ctx.font = `600 20px ${FONTS.body}`;
  game.found.forEach((word, i) => {
    ctx.fillStyle = PALETTE.teal;
    ctx.fillText(word, GEMS.x, 448 + i * 26);
  });
  if (game.found.length === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('— none yet —', GEMS.x, 448);
  }
}

function drawScorePanel(ctx, game) {
  const p = SCORE_PANEL;
  ctx.fillStyle = '#232733';
  roundRect(ctx, p.x, p.y, p.width, p.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 16px ${FONTS.body}`;
  ctx.fillText('SCORE', p.x + 16, p.y + 26);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 34px ${FONTS.display}`;
  ctx.fillText(String(game.score), p.x + 16, p.y + 64);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 20px ${FONTS.body}`;
  ctx.textAlign = 'right';
  ctx.fillText(`STREAK ×${streakMultiplier(game.streak).toFixed(2).replace(/0$/, '')}`, p.x + p.width - 14, p.y + 26);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 16px ${FONTS.body}`;
  ctx.fillText(`${game.totalFound} rhymes mined`, p.x + p.width - 14, p.y + 62);
}

function drawLantern(ctx, game, time) {
  const oilFrac = game.oil / 100;
  // Warm glow, shrinking with the oil.
  const glowR = 40 + oilFrac * 90;
  const glow = ctx.createRadialGradient(LANTERN.cx, LANTERN.cy, 8, LANTERN.cx, LANTERN.cy, glowR);
  glow.addColorStop(0, 'rgba(255, 122, 61, 0.55)');
  glow.addColorStop(1, 'rgba(255, 122, 61, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(LANTERN.cx, LANTERN.cy, glowR, 0, Math.PI * 2);
  ctx.fill();
  // Lantern body.
  ctx.fillStyle = '#1e212b';
  ctx.beginPath();
  ctx.arc(LANTERN.cx, LANTERN.cy, LANTERN.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Flame: a teardrop that shrinks as oil drops, flickering gently.
  const flick = 1 + Math.sin(time * 3.1) * 0.06 + Math.sin(time * 7.7) * 0.04;
  const flameH = 12 + oilFrac * 34 * flick;
  const flameW = 8 + oilFrac * 12;
  ctx.fillStyle = oilFrac > 0.2 ? PALETTE.lantern : PALETTE.danger;
  ctx.beginPath();
  ctx.moveTo(LANTERN.cx, LANTERN.cy - flameH);
  ctx.bezierCurveTo(LANTERN.cx + flameW, LANTERN.cy - flameH * 0.3, LANTERN.cx + flameW * 0.7, LANTERN.cy + flameH * 0.5, LANTERN.cx, LANTERN.cy + flameH * 0.5);
  ctx.bezierCurveTo(LANTERN.cx - flameW * 0.7, LANTERN.cy + flameH * 0.5, LANTERN.cx - flameW, LANTERN.cy - flameH * 0.3, LANTERN.cx, LANTERN.cy - flameH);
  ctx.fill();
  // Oil gauge: the number sits inside the lantern, under the flame, so no
  // label ever crosses the floor rails (y 660+).
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 26px ${FONTS.display}`;
  ctx.textAlign = 'center';
  ctx.fillText(`OIL ${game.oil}`, LANTERN.cx, LANTERN.cy + 48);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 15px ${FONTS.body}`;
  ctx.fillText('HINT −10 OIL', LANTERN.cx, LANTERN.cy + LANTERN.r + 20);
}

function drawSideText(ctx, game) {
  // Feedback + hint live in the left column, under the seam board. The
  // wrap width (260) keeps every line clear of the end-screen panels
  // (which start at x 340); the hint starts below the feedback's actual
  // last line, never on top of it.
  const x = 60;
  let y = 300;
  ctx.textAlign = 'left';
  if (game.feedback) {
    ctx.fillStyle =
      game.feedback.kind === 'good' ? PALETTE.teal
        : game.feedback.kind === 'bad' ? PALETTE.danger : PALETTE.cream;
    ctx.font = `700 21px ${FONTS.body}`;
    y += wrapText(ctx, game.feedback.text, x, y, 260, 26) * 26 + 12;
  }
  if (game.hint) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 22px ${FONTS.body}`;
    wrapText(ctx, game.hint.text, x, y, 260, 28);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  // '\n' in the text is a hard line break (the hint uses it on purpose);
  // anything longer than maxWidth wraps on word boundaries.
  let yy = y;
  let lines = 0;
  for (const segment of text.split('\n')) {
    const words = segment.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineHeight;
        lines += 1;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, yy);
      yy += lineHeight;
      lines += 1;
    } else {
      yy += lineHeight;
      lines += 1;
    }
  }
  return lines;
}

function drawPlayfield(ctx, game, time, dim) {
  drawFrame(ctx);
  drawSeamBoard(ctx, game);
  drawWordBar(ctx, game);
  drawGrid(ctx, game, dim);
  drawGems(ctx, game);
  drawFoundList(ctx, game);
  drawScorePanel(ctx, game);
  drawLantern(ctx, game, time);
  drawSideText(ctx, game);
}

function dimOverlay(ctx) {
  ctx.fillStyle = 'rgba(10, 11, 16, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#232733';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function button(ctx, rect, label, enabled) {
  ctx.fillStyle = enabled ? PALETTE.gold : PALETTE.stoneLight;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.font = `700 26px ${FONTS.display}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 41);
}

function drawTitle(ctx, game) {
  // Title backdrop: the mine frame + the seam board (LIGHT, at its locked
  // coordinates) + score panel + lantern, all dimmed by the overlay. The
  // grid is NOT drawn here: the old cover had the start prompt sitting on
  // top of the dimmed grid tiles, and the board was hidden entirely, so the
  // cover lost its centrepiece. The title block sits below the board
  // (board ends y 172; title baseline 232), so no text touches the board.
  drawFrame(ctx);
  drawSeamBoard(ctx, game);
  drawScorePanel(ctx, game);
  drawLantern(ctx, game, 0);
  dimOverlay(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 64px ${FONTS.display}`;
  ctx.fillText('RHYME MINE', FIELD.width / 2, 232);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 26px ${FONTS.body}`;
  ctx.fillText('Dig the words that sound alike.', FIELD.width / 2, 268);
  panel(ctx, 340, 290, 600, 250);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 24px ${FONTS.body}`;
  ctx.fillText('HOW TO PLAY', FIELD.width / 2, 322);
  ctx.font = `600 21px ${FONTS.body}`;
  const lines = [
    '1. Read the seam word on the board.',
    '2. Click or type letters to spell a rhyme.',
    '3. Each rhyme you mine lights a gem.',
    '4. Click the lantern for a hint (−10 oil).',
    '    Wrong guesses cost −15 oil.',
    '    Empty lantern, game over.',
    '5. Mine 8 rhymes to clear the seam.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 352 + i * 28));
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 24px ${FONTS.display}`;
  ctx.fillText('CLICK OR PRESS SPACE TO START', FIELD.width / 2, 580);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 18px ${FONTS.body}`;
  ctx.fillText('3 seams: LIGHT · STONE · CLOUD', FIELD.width / 2, 612);
}

function drawSeamClear(ctx, game) {
  drawPlayfield(ctx, game, 0, true);
  dimOverlay(ctx);
  panel(ctx, 340, 160, 600, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `700 54px ${FONTS.display}`;
  ctx.fillText('SEAM CLEARED!', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 30px ${FONTS.body}`;
  ctx.fillText(`${game.seam.word} — 8/8 rhymes mined`, FIELD.width / 2, 292);
  ctx.font = `600 24px ${FONTS.body}`;
  ctx.fillText(`Seam score: ${game.seamScore}   ·   Total: ${game.score}`, FIELD.width / 2, 338);
  ctx.fillText(`Oil carried on: ${game._nextOil ?? game.oil}`, FIELD.width / 2, 374);
  const next = game.seamIndex + 1 < 3 ? `NEXT SEAM: ${['LIGHT', 'STONE', 'CLOUD'][game.seamIndex + 1]}` : 'SEE RESULTS';
  button(ctx, endButtonRect(), next, true);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 18px ${FONTS.body}`;
  ctx.fillText('Click the button or press Enter.', FIELD.width / 2, 600);
}

function drawGameOver(ctx, game) {
  drawPlayfield(ctx, game, 0, true);
  dimOverlay(ctx);
  panel(ctx, 340, 160, 600, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = `700 48px ${FONTS.display}`;
  ctx.fillText('THE LANTERN WENT OUT', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 24px ${FONTS.body}`;
  ctx.fillText(`You ran out of oil on the ${game.seam.word} seam.`, FIELD.width / 2, 292);
  ctx.fillText(`Score: ${game.score}   ·   Rhymes mined: ${game.totalFound}`, FIELD.width / 2, 338);
  button(ctx, endButtonRect(), 'PLAY AGAIN', true);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 18px ${FONTS.body}`;
  ctx.fillText('Click the button or press Enter.', FIELD.width / 2, 600);
}

function drawWin(ctx, game) {
  drawPlayfield(ctx, game, 0, true);
  dimOverlay(ctx);
  panel(ctx, 340, 140, 600, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 52px ${FONTS.display}`;
  ctx.fillText('ALL SEAMS MINED!', FIELD.width / 2, 220);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 24px ${FONTS.body}`;
  ctx.fillText('LIGHT · STONE · CLOUD — every rhyme dug out.', FIELD.width / 2, 272);
  ctx.font = `700 30px ${FONTS.body}`;
  ctx.fillText(`Final score: ${game.score}`, FIELD.width / 2, 330);
  ctx.font = `600 22px ${FONTS.body}`;
  ctx.fillText(`${game.totalFound} rhymes mined in total`, FIELD.width / 2, 370);
  button(ctx, endButtonRect(), 'PLAY AGAIN', true);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 18px ${FONTS.body}`;
  ctx.fillText('Click the button or press Enter.', FIELD.width / 2, 600);
}

/** Draw the whole game for the given state. `time` is seconds; pass 0 for a
 *  deterministic screenshot frame. */
export function drawGame(ctx, game, time) {
  switch (game.screen) {
    case SCREEN.TITLE:
      drawTitle(ctx, game);
      break;
    case SCREEN.SEAM_CLEAR:
      drawSeamClear(ctx, game);
      break;
    case SCREEN.GAME_OVER:
      drawGameOver(ctx, game);
      break;
    case SCREEN.WIN:
      drawWin(ctx, game);
      break;
    default:
      drawPlayfield(ctx, game, time, false);
  }
}

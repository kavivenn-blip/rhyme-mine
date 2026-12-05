// Boot + main loop. ?shot=start|play|decision|end stages a deterministic
// screenshot frame (and sets window.__shotReady once it is painted); without
// a shot parameter the game runs interactively.
import { FIELD } from './config.js';
import { createGame } from './state.js';
import { drawGame } from './render.js';
import { handlePointer, handleKey } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let game = shotName ? stageShot(shotName) : createGame();

// Test handle for automated playtests (read-only state inspection).
window.__game = game;

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function frame(timeMs) {
  const seconds = timeMs / 1000;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawGame(ctx, game, shotName ? 0 : seconds);
  if (!shotName) requestAnimationFrame(frame);
}

async function boot() {
  // Load the embedded fonts before the first paint so screenshots never
  // catch a fallback face.
  try {
    await Promise.all([
      document.fonts.load('700 72px Fredoka'),
      document.fonts.load('700 44px Fredoka'),
      document.fonts.load('700 34px Fredoka'),
      document.fonts.load('600 21px Nunito'),
      document.fonts.load('700 22px Nunito'),
    ]);
  } catch (err) {
    // Fonts fall back to sans-serif; the game still plays.
    console.warn('font load failed, using fallback', err);
  }
  resize();
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    handlePointer(game, p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
    handleKey(game, event.key);
  });
  if (shotName) {
    frame(0);
    window.__shotReady = true;
  } else {
    requestAnimationFrame(frame);
  }
}

boot();

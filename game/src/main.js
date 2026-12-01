// Starlight Salvage — bootstrap: wire the canvas, input, game, renderer and
// HUD together and run the frame loop. With ?shot=... in the URL the page
// poses a deterministic screenshot instead of waiting for a player.
import { ARENA } from './config.js';
import { createInput } from './input.js';
import { createGame, PHASE } from './game.js';
import { createRenderer } from './render.js';
import { drawTopBar, drawBanner, drawTitleScreen, drawGameOverScreen } from './hud.js';
import { poseShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);

const input = createInput(canvas);
const game = createGame(seed);
const renderer = createRenderer(canvas);
const ctx = renderer.context;

const shotKind = params.get('shot');
if (shotKind === 'start' || shotKind === 'play' || shotKind === 'action' || shotKind === 'end') {
  poseShot(game, shotKind);
}

// Exposed for automated play-testing only (the game never reads it back).
window.__starlightSalvage = game;

let lastTimeMs = performance.now();

function frame(nowMs) {
  const dtSec = Math.min((nowMs - lastTimeMs) / 1000, 1 / 30);
  lastTimeMs = nowMs;
  const state = game.state;

  if (!state.frozen) {
    game.update(dtSec, input);
    input.consumeEdges();
  }

  renderer.drawScene(state, state.timeSec);
  if (state.phase === PHASE.TITLE) {
    drawTitleScreen(ctx, state.bestScore);
  } else {
    drawTopBar(ctx, state);
    if (state.bannerTimerSec > 0 && state.phase !== PHASE.GAME_OVER) {
      drawBanner(ctx, state.bannerText, state.bannerSubtext, state.bannerColor);
    }
    if (state.phase === PHASE.GAME_OVER) {
      drawGameOverScreen(ctx, state);
    }
  }
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);

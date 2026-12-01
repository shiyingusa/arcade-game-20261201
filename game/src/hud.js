// Starlight Salvage — the HUD and the menu screens, all drawn on the same
// canvas as the game so every screenshot shows them: score across the top,
// lives counted in the top-left corner, the wave number top-right, and a
// game-over screen that shows the final score and why the run ended.
import { ARENA, SCORING } from './config.js';

function roundedPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(4, 10, 30, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(94, 242, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawTopBar(ctx, state) {
  ctx.save();
  ctx.textBaseline = 'middle';
  // Lives, top-left corner, as hearts plus a number.
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let hearts = '';
  for (let i = 0; i < state.lives; i++) hearts += '♥ ';
  ctx.fillStyle = '#ff7ad9';
  ctx.fillText(hearts.trim() || '—', 16, 28);
  ctx.fillStyle = '#cfe6ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`LIVES ${state.lives}`, 16, 52);

  // Score, top centre, big and impossible to miss.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), ARENA.width / 2, 26);
  ctx.fillStyle = '#8fb8e8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SCORE', ARENA.width / 2, 50);
  if (state.comboStep > 1) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`COMBO x${Math.min(state.comboStep, SCORING.maxCombo)}`, ARENA.width / 2, 72);
  }

  // Wave number, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`WAVE ${state.wave}`, ARENA.width - 16, 28);
  ctx.fillStyle = '#8fb8e8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`${state.catchesThisWave}/${state.catchesToClear} CAUGHT`, ARENA.width - 16, 52);
  ctx.restore();
}

// A short floating message under the top bar ("Wave 2!", "Mine! -1 life").
export function drawBanner(ctx, text, subtext, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  roundedPanel(ctx, ARENA.width / 2 - 260, 150, 520, subtext ? 96 : 64);
  ctx.fillStyle = color ?? '#ffd94d';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(text, ARENA.width / 2, subtext ? 178 : 182);
  if (subtext) {
    ctx.fillStyle = '#cfe6ff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(subtext, ARENA.width / 2, 212);
  }
  ctx.restore();
}

export function drawTitleScreen(ctx, bestScore) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 24, 0.62)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5ef2ff';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('STARLIGHT', ARENA.width / 2, 150);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('SALVAGE', ARENA.width / 2, 214);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Catch the falling starlight. Dodge — or blast — the void mines.', ARENA.width / 2, 278);
  ctx.fillStyle = '#cfe6ff';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('← → or mouse to fly    •    SPACE or click to fire', ARENA.width / 2, 316);
  ctx.fillText('Catch starlight in a row to raise your combo up to x5.', ARENA.width / 2, 344);
  ctx.fillText('A missed starlight resets the combo. A mine costs one life.', ARENA.width / 2, 372);
  if (bestScore > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE  ${bestScore}`, ARENA.width / 2, 414);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press SPACE or click to launch', ARENA.width / 2, 462);
  ctx.restore();
}

export function drawGameOverScreen(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 4, 12, 0.72)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff4d6d';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('GAME OVER', ARENA.width / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(state.deathReason, ARENA.width / 2, 200);
  ctx.fillStyle = '#8fb8e8';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', ARENA.width / 2, 258);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(String(state.score), ARENA.width / 2, 312);
  ctx.fillStyle = '#cfe6ff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`Reached WAVE ${state.wave}  •  Best combo x${state.bestCombo}`, ARENA.width / 2, 372);
  if (state.score >= state.bestScore && state.score > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('★ NEW BEST SCORE ★', ARENA.width / 2, 410);
  } else {
    ctx.fillStyle = '#8fb8e8';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best score  ${state.bestScore}`, ARENA.width / 2, 410);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press R or click to play again', ARENA.width / 2, 470);
  ctx.restore();
}

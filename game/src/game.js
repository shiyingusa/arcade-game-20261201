// Starlight Salvage — the game itself: the state machine (title, playing,
// wave clear, game over), the scoring and combo rules, and every collision.
// It owns no drawing and no input; render.js and hud.js draw what it holds.
import { ARENA, SCORING, SHIP, wavePlan, starlightPoints } from './config.js';
import { makeRng } from './random.js';
import { createShip } from './player.js';
import { createFallingField, createBolts, circlesHit } from './entities.js';
import { createParticles } from './particles.js';
import { createAudio } from './audio.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  WAVE_CLEAR: 'wave-clear',
  GAME_OVER: 'game-over',
};

export function createGame(seed) {
  const rng = makeRng(seed ?? (Date.now() % 2147483647));
  const audio = createAudio();
  const ship = createShip();
  const field = createFallingField(rng);
  const bolts = createBolts();
  const particles = createParticles();

  const state = {
    phase: PHASE.TITLE,
    score: 0,
    bestScore: 0,
    lives: SHIP.startLives,
    wave: 1,
    comboStep: 1,
    bestCombo: 1,
    catchesThisWave: 0,
    catchesToClear: wavePlan(1).catchesToClear,
    deathReason: '',
    bannerText: '',
    bannerSubtext: '',
    bannerColor: '#ffd94d',
    bannerTimerSec: 0,
    waveClearTimerSec: 0,
    timeSec: 0,
    frozen: false, // set by the screenshot poser: render one frame, advance none
    ship,
    field,
    bolts,
    particles,
    audio,
  };

  function showBanner(text, subtext, color, seconds) {
    state.bannerText = text;
    state.bannerSubtext = subtext ?? '';
    state.bannerColor = color ?? '#ffd94d';
    state.bannerTimerSec = seconds ?? 1.6;
  }

  function startRun() {
    state.score = 0;
    state.lives = SHIP.startLives;
    state.wave = 1;
    state.comboStep = 1;
    state.bestCombo = 1;
    state.catchesThisWave = 0;
    state.catchesToClear = wavePlan(1).catchesToClear;
    state.deathReason = '';
    ship.reset();
    field.setWave(1);
    field.clear();
    bolts.clear();
    particles.clear();
    state.phase = PHASE.PLAYING;
    showBanner('WAVE 1', 'Catch the starlight — dodge the mines', '#5ef2ff', 2);
  }

  function loseLife(reason) {
    state.lives -= 1;
    state.comboStep = 1;
    audio.hurt();
    particles.burst(ship.x, ship.y, '#ff4d6d', 26, 260);
    if (state.lives <= 0) {
      endRun(reason);
    } else {
      showBanner(reason, `Lives left: ${state.lives}`, '#ff4d6d', 1.6);
      field.clear();
    }
  }

  function endRun(reason) {
    state.deathReason = reason;
    state.phase = PHASE.GAME_OVER;
    if (state.score > state.bestScore) state.bestScore = state.score;
    audio.gameOver();
  }

  function catchObject(obj) {
    if (obj.kind === 'starlight') {
      const points = starlightPoints(state.comboStep);
      state.score += points;
      state.catchesThisWave += 1;
      state.bestCombo = Math.max(state.bestCombo, Math.min(state.comboStep, SCORING.maxCombo));
      state.comboStep += 1;
      audio.catchStarlight(state.comboStep);
      particles.burst(obj.x, obj.y, '#5ef2ff', 12, 180);
    } else if (obj.kind === 'nova') {
      state.score += SCORING.nova;
      state.catchesThisWave += 1;
      audio.catchNova();
      particles.burst(obj.x, obj.y, '#ffd94d', 22, 240);
      showBanner('SUPERNOVA! +50', '', '#ffd94d', 1.1);
    } else if (obj.kind === 'heart') {
      if (state.lives < SHIP.maxLives) {
        state.lives += 1;
        showBanner('+1 LIFE', '', '#ff7ad9', 1.2);
      } else {
        state.score += 25;
        showBanner('+25 (lives full)', '', '#ff7ad9', 1.2);
      }
      audio.heart();
      particles.burst(obj.x, obj.y, '#ff7ad9', 16, 200);
    }
  }

  // One simulation step. `input` is the snapshot from input.js.
  function update(dtSec, input) {
    state.timeSec += dtSec;
    if (state.bannerTimerSec > 0) state.bannerTimerSec -= dtSec;

    if (state.phase === PHASE.TITLE) {
      if (input.startPressed) {
        audio.unlock();
        startRun();
      }
      return;
    }
    if (state.phase === PHASE.GAME_OVER) {
      if (input.restartPressed || input.startPressed) {
        audio.unlock();
        startRun();
      }
      return;
    }
    if (state.phase === PHASE.WAVE_CLEAR) {
      state.waveClearTimerSec -= dtSec;
      particles.update(dtSec);
      if (state.waveClearTimerSec <= 0) {
        state.wave += 1;
        state.catchesThisWave = 0;
        state.catchesToClear = wavePlan(state.wave).catchesToClear;
        field.setWave(state.wave);
        field.clear();
        state.phase = PHASE.PLAYING;
        showBanner(`WAVE ${state.wave}`, 'Faster now — watch the mines', '#5ef2ff', 2);
      }
      return;
    }

    // PLAYING
    ship.update(input, dtSec);
    if ((input.fire || input.firePressed) && ship.canFire()) {
      ship.markFired();
      bolts.fire(ship.x, ship.y - SHIP.height / 2);
      audio.shoot();
    }
    bolts.update(dtSec);

    const landed = field.update(dtSec);
    for (const obj of landed) {
      if (obj.kind === 'starlight') {
        // A starlight that hits the deck is a miss: the combo resets.
        if (state.comboStep > 1) {
          state.comboStep = 1;
          showBanner('Missed starlight — combo lost', '', '#8fb8e8', 1.1);
        }
      } else if (obj.kind === 'mine') {
        particles.burst(obj.x, ARENA.floorY, '#ff4d6d', 8, 120);
      }
    }

    // Bolts vs mines.
    for (const bolt of [...bolts.list]) {
      for (const obj of [...field.objects]) {
        if (obj.kind === 'mine' && circlesHit(bolt, obj)) {
          state.score += SCORING.mineShot;
          audio.mineDestroyed();
          particles.burst(obj.x, obj.y, '#ff8fa3', 18, 220);
          field.objects = field.objects.filter((o) => o !== obj);
          bolts.list = bolts.list.filter((b) => b !== bolt);
          break;
        }
      }
    }

    // Ship vs falling objects.
    const shipCircle = { x: ship.x, y: ship.y, radius: ship.radius };
    for (const obj of [...field.objects]) {
      if (!circlesHit(shipCircle, obj)) continue;
      field.objects = field.objects.filter((o) => o !== obj);
      if (obj.kind === 'mine') {
        loseLife('Struck by a void mine');
        if (state.phase !== PHASE.PLAYING) return;
      } else {
        catchObject(obj);
      }
    }

    particles.update(dtSec);

    if (state.catchesThisWave >= state.catchesToClear) {
      state.score += SCORING.waveClearBonus;
      state.phase = PHASE.WAVE_CLEAR;
      state.waveClearTimerSec = 2.2;
      audio.waveClear();
      showBanner(
        `WAVE ${state.wave} CLEAR!`,
        `Bonus +${SCORING.waveClearBonus} — next wave incoming`,
        '#ffd94d',
        2.2,
      );
    }
  }

  return { state, update, startRun, endRun, loseLife, showBanner };
}

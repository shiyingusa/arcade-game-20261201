// Starlight Salvage — deterministic screenshot poses. The page reads
// ?shot=start|play|action|end&seed=N and poses the game with its own
// update loop and a simple autopilot, so every screenshot is a real render
// of the game's code: the title screen, mid-play with score/lives/wave
// visible, a busy action frame, and game over with the final score.
import { PHASE } from './game.js';

// The autopilot flies like a player: chase the catchable nearest the deck,
// fire when a mine lines up above the skiff.
function autopilotInput(state) {
  const input = {
    left: false,
    right: false,
    fire: false,
    firePressed: false,
    mouseX: null,
    pointerActive: true,
    startPressed: false,
    restartPressed: false,
  };
  let target = null;
  for (const obj of state.field.objects) {
    if (obj.kind === 'mine') continue;
    if (!target || obj.y > target.y) target = obj;
  }
  if (target) input.mouseX = target.x;
  for (const obj of state.field.objects) {
    if (obj.kind !== 'mine') continue;
    if (Math.abs(obj.x - state.ship.x) < 46 && obj.y < state.ship.y - 30) {
      input.fire = true;
      break;
    }
  }
  return input;
}

// Run the real update loop with the autopilot until `stopWhen` says the
// frame is worth photographing, or the frame budget runs out.
function simulate(game, stopWhen, maxFrames) {
  const dtSec = 1 / 60;
  for (let frame = 0; frame < maxFrames; frame++) {
    game.update(dtSec, autopilotInput(game.state));
    if (game.state.phase === PHASE.GAME_OVER) break;
    if (stopWhen(game.state)) break;
  }
}

export function poseShot(game, kind) {
  const state = game.state;
  if (kind === 'start') {
    return; // the title screen is the pose
  }
  game.startRun();
  if (kind === 'play') {
    simulate(
      game,
      (s) => s.phase === PHASE.PLAYING && s.score >= 120 && s.field.objects.length >= 5,
      1500,
    );
  } else if (kind === 'action') {
    simulate(
      game,
      (s) => s.phase === PHASE.PLAYING && s.score >= 60 && s.bolts.list.length > 0,
      1500,
    );
    // Make sure a bolt is in the air for the action frame.
    if (state.bolts.list.length === 0 && state.phase === PHASE.PLAYING) {
      state.bolts.fire(state.ship.x, state.ship.y - 20);
    }
  } else if (kind === 'end') {
    simulate(game, (s) => s.phase === PHASE.PLAYING && s.score >= 150, 1800);
    if (state.phase === PHASE.PLAYING) {
      state.lives = 1;
      game.loseLife('Struck by a void mine');
    }
  }
  // Freeze the simulation: the page keeps rendering this exact frame.
  state.frozen = true;
}

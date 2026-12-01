// Starlight Salvage — the salvage skiff the player flies. It hugs the deck
// at the bottom of the arena, steers with arrows / A-D or follows the mouse,
// and fires pulse bolts with Space or a click.
import { ARENA, SHIP } from './config.js';

export function createShip() {
  const ship = {
    x: ARENA.width / 2,
    y: ARENA.floorY - SHIP.height / 2 - 6,
    radius: 22, // collision circle, a little tighter than the drawn hull
    fireTimerSec: 0,
    tilt: 0, // visual banking, -1 (left) to 1 (right)
  };

  ship.reset = () => {
    ship.x = ARENA.width / 2;
    ship.fireTimerSec = 0;
    ship.tilt = 0;
  };

  ship.canFire = () => ship.fireTimerSec <= 0;

  ship.markFired = () => {
    ship.fireTimerSec = SHIP.fireCooldownSec;
  };

  // `input` is the snapshot from input.js; `dtSec` is the frame step.
  ship.update = (input, dtSec) => {
    ship.fireTimerSec = Math.max(0, ship.fireTimerSec - dtSec);
    let moved = 0;
    if (input.left) moved -= 1;
    if (input.right) moved += 1;
    if (moved !== 0) {
      ship.x += moved * SHIP.speed * dtSec;
      ship.tilt += (moved - ship.tilt) * 0.25;
    } else if (input.pointerActive && input.mouseX !== null) {
      const target = Math.max(SHIP.width / 2, Math.min(ARENA.width - SHIP.width / 2, input.mouseX));
      const delta = target - ship.x;
      ship.x += delta * Math.min(1, SHIP.mouseSpeed * dtSec);
      ship.tilt += (Math.max(-1, Math.min(1, delta / 60)) - ship.tilt) * 0.2;
    } else {
      ship.tilt *= 0.85;
    }
    ship.x = Math.max(SHIP.width / 2, Math.min(ARENA.width - SHIP.width / 2, ship.x));
  };

  return ship;
}

// Starlight Salvage — the things that fall and the bolts the skiff fires.
// A falling object is a plain record { kind, x, y, vy, radius, spin, ... };
// this module only moves them, spawns them and tests collisions.
import { ARENA, FALLING, wavePlan } from './config.js';
import { range, weightedPick } from './random.js';

// Kinds: 'starlight' (catch for points), 'nova' (rare, big points),
// 'mine' (shoot it or dodge it — it costs a life), 'heart' (rare, +1 life).
export function createFallingField(rng) {
  const field = {
    objects: [],
    spawnTimerSec: 0.6,
    wave: 1,
  };

  function spawnOne() {
    const plan = wavePlan(field.wave);
    const kind = weightedPick(rng, [
      [1 - plan.mineShare - plan.novaShare - plan.heartShare, 'starlight'],
      [plan.novaShare, 'nova'],
      [plan.mineShare, 'mine'],
      [plan.heartShare, 'heart'],
    ]);
    const speed = Math.min(
      FALLING.maxFallSpeed,
      FALLING.baseFallSpeed + (field.wave - 1) * FALLING.fallSpeedPerWave + range(rng, -20, 40),
    );
    const radius =
      kind === 'nova' ? FALLING.novaRadius
      : kind === 'mine' ? FALLING.mineRadius
      : kind === 'heart' ? FALLING.heartRadius
      : FALLING.starlightRadius;
    field.objects.push({
      kind,
      x: range(rng, 30, ARENA.width - 30),
      y: -radius - 4,
      vy: speed,
      radius,
      spin: range(rng, -2.4, 2.4),
      angle: range(rng, 0, Math.PI * 2),
      wobblePhase: range(rng, 0, Math.PI * 2),
      caught: false,
    });
  }

  field.setWave = (wave) => {
    field.wave = wave;
  };

  field.clear = () => {
    field.objects.length = 0;
    field.spawnTimerSec = 0.6;
  };

  // Advance the field one frame. Returns the objects that reached the deck.
  field.update = (dtSec) => {
    const plan = wavePlan(field.wave);
    field.spawnTimerSec -= dtSec;
    if (field.spawnTimerSec <= 0) {
      spawnOne();
      field.spawnTimerSec = plan.spawnEverySec * range(rng, 0.75, 1.25);
    }
    const landed = [];
    for (const obj of field.objects) {
      obj.y += obj.vy * dtSec;
      obj.angle += obj.spin * dtSec;
      obj.x += Math.sin(obj.y * 0.01 + obj.wobblePhase) * 12 * dtSec;
      if (obj.y - obj.radius > ARENA.floorY) landed.push(obj);
    }
    field.objects = field.objects.filter((obj) => !landed.includes(obj));
    return landed;
  };

  return field;
}

// The skiff's pulse bolts: straight up, fast, gone off the top of the sky.
export function createBolts() {
  const bolts = { list: [] };

  bolts.fire = (x, y) => {
    bolts.list.push({ x, y, vy: -620, radius: 4 });
  };

  bolts.update = (dtSec) => {
    for (const bolt of bolts.list) bolt.y += bolt.vy * dtSec;
    bolts.list = bolts.list.filter((bolt) => bolt.y > -12);
  };

  bolts.clear = () => {
    bolts.list.length = 0;
  };

  return bolts;
}

// Circle-vs-circle test shared by catches, shots and crashes.
export function circlesHit(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const reach = a.radius + b.radius;
  return dx * dx + dy * dy < reach * reach;
}

// Starlight Salvage — tuning constants. One place for every number the
// designers (us) tweak: speeds, spawn rates, scoring and wave escalation.
export const ARENA = {
  width: 960,
  height: 600,
  floorY: 556, // top of the salvage deck the skiff flies above
};

export const SHIP = {
  width: 64,
  height: 26,
  speed: 460, // pixels per second, keyboard
  mouseSpeed: 14, // lerp factor toward the pointer each frame
  fireCooldownSec: 0.22,
  startLives: 3,
  maxLives: 5,
};

export const FALLING = {
  starlightRadius: 13,
  novaRadius: 16,
  mineRadius: 17,
  heartRadius: 13,
  baseFallSpeed: 120,
  fallSpeedPerWave: 26,
  maxFallSpeed: 420,
};

export const SCORING = {
  starlight: 10,
  nova: 50,
  mineShot: 15,
  heart: 0,
  maxCombo: 5, // combo multiplier caps at x5
  waveClearBonus: 100,
};

// How a wave is built. Each wave asks for `catchesToClear` starlight
// catches; the spawn clock and mine share both grow with the wave number.
export function wavePlan(wave) {
  return {
    catchesToClear: 14 + wave * 2,
    spawnEverySec: Math.max(0.42, 0.95 - wave * 0.07),
    mineShare: Math.min(0.42, 0.16 + wave * 0.03),
    novaShare: 0.06,
    heartShare: 0.02,
  };
}

// Points for catching one starlight at the current combo step.
export function starlightPoints(comboStep) {
  return SCORING.starlight * Math.min(comboStep, SCORING.maxCombo);
}

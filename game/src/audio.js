// Starlight Salvage — all sound is synthesised live with WebAudio, so the
// game ships no audio files and makes no network request. Every effect is
// one short oscillator blip; the wave-clear arpeggio is three of them.
export function createAudio() {
  let context = null;

  function ensureContext() {
    if (context) return context;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    return context;
  }

  // A single tone: frequency slides from `fromHz` to `toHz` over `seconds`.
  function blip(fromHz, toHz, seconds, type, gainValue) {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(fromHz, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + seconds);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  return {
    // Call on the first user gesture so the browser lets audio start.
    unlock() {
      ensureContext();
    },
    catchStarlight(comboStep) {
      blip(520 + comboStep * 60, 920 + comboStep * 60, 0.09, 'sine', 0.12);
    },
    catchNova() {
      blip(660, 1320, 0.22, 'triangle', 0.16);
    },
    shoot() {
      blip(880, 320, 0.08, 'square', 0.05);
    },
    mineDestroyed() {
      blip(220, 60, 0.18, 'sawtooth', 0.1);
    },
    hurt() {
      blip(180, 55, 0.35, 'sawtooth', 0.16);
    },
    heart() {
      blip(523, 784, 0.16, 'sine', 0.12);
    },
    waveClear() {
      const ctx = ensureContext();
      if (!ctx) return;
      [523, 659, 784].forEach((hz, i) => {
        window.setTimeout(() => blip(hz, hz * 1.5, 0.14, 'triangle', 0.12), i * 90);
      });
    },
    gameOver() {
      [392, 330, 262, 196].forEach((hz, i) => {
        window.setTimeout(() => blip(hz, hz * 0.8, 0.22, 'triangle', 0.12), i * 130);
      });
    },
  };
}

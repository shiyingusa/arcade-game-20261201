// Starlight Salvage — spark bursts when a catch, a shot or a crash lands.
// Particles are pure decoration: they never change the score or a life.
export function createParticles() {
  const particles = { list: [] };

  particles.burst = (x, y, color, count, speed) => {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
      const v = speed * (0.4 + Math.random() * 0.8);
      particles.list.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 40,
        lifeSec: 0.45 + Math.random() * 0.25,
        ageSec: 0,
        radius: 2 + Math.random() * 3,
        color,
      });
    }
  };

  particles.update = (dtSec) => {
    for (const p of particles.list) {
      p.ageSec += dtSec;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      p.vy += 260 * dtSec;
    }
    particles.list = particles.list.filter((p) => p.ageSec < p.lifeSec);
  };

  particles.draw = (ctx) => {
    for (const p of particles.list) {
      ctx.globalAlpha = 1 - p.ageSec / p.lifeSec;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  particles.clear = () => {
    particles.list.length = 0;
  };

  return particles;
}

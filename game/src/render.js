// Starlight Salvage — everything drawn on the canvas: the night sky, the
// salvage deck, the skiff, the falling objects and the pulse bolts. The HUD
// (score, lives, wave) and the menu screens live in hud.js.
import { ARENA, SHIP } from './config.js';

const COLORS = {
  starlight: '#5ef2ff',
  nova: '#ffd94d',
  mine: '#ff4d6d',
  heart: '#ff7ad9',
  bolt: '#ffe66d',
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // A fixed field of background stars so the sky never looks empty.
  const stars = Array.from({ length: 90 }, (_, i) => ({
    x: ((i * 137.5) % ARENA.width) + 8,
    y: ((i * 89.3) % (ARENA.floorY - 40)) + 8,
    radius: 0.6 + ((i * 7) % 3) * 0.5,
    twinkle: (i % 5) * 0.7,
  }));

  function drawBackground(timeSec) {
    const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
    sky.addColorStop(0, '#070b24');
    sky.addColorStop(0.7, '#0e1a3d');
    sky.addColorStop(1, '#132a4d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);

    // A low amber horizon glow behind the deck.
    const glow = ctx.createRadialGradient(
      ARENA.width / 2, ARENA.floorY, 40,
      ARENA.width / 2, ARENA.floorY, 420,
    );
    glow.addColorStop(0, 'rgba(255, 170, 60, 0.20)');
    glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);

    for (const star of stars) {
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(timeSec * 1.6 + star.twinkle);
      ctx.fillStyle = '#cfe6ff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // The salvage deck: a lit platform the skiff flies above.
    ctx.fillStyle = '#1b2f55';
    ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(0, ARENA.floorY, ARENA.width, 3);
    ctx.fillStyle = 'rgba(94, 242, 255, 0.25)';
    for (let x = 20; x < ARENA.width; x += 60) {
      ctx.fillRect(x, ARENA.floorY + 14, 30, 2);
    }
  }

  function drawShip(ship) {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.tilt * 0.18);
    // Hull: a chunky wedge with a glowing canopy and twin engines.
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(0, -SHIP.height / 2);
    ctx.lineTo(SHIP.width / 2, SHIP.height / 2);
    ctx.lineTo(10, SHIP.height / 2 - 4);
    ctx.lineTo(-10, SHIP.height / 2 - 4);
    ctx.lineTo(-SHIP.width / 2, SHIP.height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5ef2ff';
    ctx.beginPath();
    ctx.arc(0, -4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(-SHIP.width / 2 + 4, SHIP.height / 2 - 6, 12, 4);
    ctx.fillRect(SHIP.width / 2 - 16, SHIP.height / 2 - 6, 12, 4);
    ctx.restore();
  }

  function drawStarlight(obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate(obj.angle);
    ctx.fillStyle = COLORS.starlight;
    ctx.shadowColor = COLORS.starlight;
    ctx.shadowBlur = 14;
    // A four-point star: two crossed diamonds.
    ctx.beginPath();
    ctx.moveTo(0, -obj.radius);
    ctx.lineTo(obj.radius * 0.35, -obj.radius * 0.35);
    ctx.lineTo(obj.radius, 0);
    ctx.lineTo(obj.radius * 0.35, obj.radius * 0.35);
    ctx.lineTo(0, obj.radius);
    ctx.lineTo(-obj.radius * 0.35, obj.radius * 0.35);
    ctx.lineTo(-obj.radius, 0);
    ctx.lineTo(-obj.radius * 0.35, -obj.radius * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawNova(obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate(obj.angle * 0.5);
    ctx.fillStyle = COLORS.nova;
    ctx.shadowColor = COLORS.nova;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? obj.radius : obj.radius * 0.45;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMine(obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate(obj.angle * 0.4);
    ctx.fillStyle = '#3a0d18';
    ctx.strokeStyle = COLORS.mine;
    ctx.lineWidth = 3;
    ctx.shadowColor = COLORS.mine;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, obj.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spikes and a blinking core: the danger is readable at a glance.
    ctx.strokeStyle = COLORS.mine;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * obj.radius, Math.sin(angle) * obj.radius);
      ctx.lineTo(Math.cos(angle) * (obj.radius + 7), Math.sin(angle) * (obj.radius + 7));
      ctx.stroke();
    }
    ctx.fillStyle = '#ff8fa3';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.fillStyle = COLORS.heart;
    ctx.shadowColor = COLORS.heart;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, obj.radius * 0.8);
    ctx.bezierCurveTo(-obj.radius * 1.2, -obj.radius * 0.2, -obj.radius * 0.6, -obj.radius, 0, -obj.radius * 0.3);
    ctx.bezierCurveTo(obj.radius * 0.6, -obj.radius, obj.radius * 1.2, -obj.radius * 0.2, 0, obj.radius * 0.8);
    ctx.fill();
    ctx.restore();
  }

  function drawObject(obj) {
    if (obj.kind === 'starlight') drawStarlight(obj);
    else if (obj.kind === 'nova') drawNova(obj);
    else if (obj.kind === 'mine') drawMine(obj);
    else drawHeart(obj);
  }

  function drawBolts(bolts) {
    ctx.fillStyle = COLORS.bolt;
    ctx.shadowColor = COLORS.bolt;
    ctx.shadowBlur = 10;
    for (const bolt of bolts.list) {
      ctx.fillRect(bolt.x - 2, bolt.y - 12, 4, 16);
    }
    ctx.shadowBlur = 0;
  }

  return {
    drawScene(state, timeSec) {
      drawBackground(timeSec);
      for (const obj of state.field.objects) drawObject(obj);
      drawBolts(state.bolts);
      state.particles.draw(ctx);
      drawShip(state.ship);
    },
    // Exposed for the HUD module, which shares this context.
    context: ctx,
  };
}

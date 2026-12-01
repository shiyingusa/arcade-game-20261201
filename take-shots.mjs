// Play-test + screenshot script for Starlight Salvage.
// Serves game/ with serve.ts, drives it in Playwright Chromium, checks the
// game is actually playable, and takes the four posed screenshots.
import { chromium } from '/tmp/pwtest/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';

const PORT = 8091;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = [
  { name: '1-start.jpg', query: '?shot=start&seed=7' },
  { name: '2-play.jpg', query: '?shot=play&seed=7' },
  { name: '3-action.jpg', query: '?shot=action&seed=7' },
  { name: '4-end.jpg', query: '?shot=end&seed=7' },
];

const server = spawn('node', ['serve.ts', '--port', String(PORT)], {
  cwd: '/home/hatch/workspace/makefun/arcade-game-20261201',
  stdio: 'ignore',
});
await new Promise((resolve) => setTimeout(resolve, 1200));

const results = [];
try {
  const browser = await chromium.launch({
    executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // ---- Interactive play test (no ?shot= pose) ----
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const phaseAtTitle = await page.evaluate(() => window.__starlightSalvage.state.phase);
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  const phaseAfterStart = await page.evaluate(() => window.__starlightSalvage.state.phase);
  // Fly around and shoot for a few seconds.
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowRight');
  await page.mouse.move(640, 400);
  await page.waitForTimeout(400);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(4000);
  const mid = await page.evaluate(() => {
    const s = window.__starlightSalvage.state;
    return { phase: s.phase, score: s.score, lives: s.lives, wave: s.wave, objects: s.field.objects.length, bolts: s.bolts.list.length };
  });
  // Force the last life away, check game over, then instant restart.
  await page.evaluate(() => {
    const g = window.__starlightSalvage;
    g.state.lives = 1;
    g.loseLife('Play-test: struck by a void mine');
  });
  await page.waitForTimeout(300);
  const over = await page.evaluate(() => {
    const s = window.__starlightSalvage.state;
    return { phase: s.phase, score: s.score, reason: s.deathReason };
  });
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(300);
  const afterRestart = await page.evaluate(() => window.__starlightSalvage.state.phase);
  results.push({ playTest: { phaseAtTitle, phaseAfterStart, mid, over, afterRestart, jsErrors: errors } });

  // ---- Posed screenshots ----
  for (const shot of SHOTS) {
    await page.goto(`${BASE}/${shot.query}`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const path = `/home/hatch/workspace/makefun/arcade-game-20261201/screenshots/${shot.name}`;
    await page.screenshot({ path, type: 'jpeg', quality: 85 });
    const size = statSync(path).size;
    const info = await page.evaluate(() => {
      const s = window.__starlightSalvage.state;
      return { phase: s.phase, score: s.score, lives: s.lives, wave: s.wave };
    });
    results.push({ shot: shot.name, bytes: size, ...info });
  }
  await browser.close();
} finally {
  server.kill();
}

console.log(JSON.stringify(results, null, 2));

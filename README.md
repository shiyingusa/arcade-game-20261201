# Starlight Salvage

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![make.fun rank](https://make.fun/badge/best-arcade-game-20261201-2000/shiyingusa/arcade-game-20261201/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![make.fun reward](https://make.fun/badge/best-arcade-game-20261201-2000/shiyingusa/arcade-game-20261201/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000).
Try make.fun yourself with my referral link: https://make.fun/r/4yvngmf0

## The game

You fly a salvage skiff over a night deck while the sky rains starlight.
Catch the glowing starlight for points, blast the spiked void mines out of
the sky — or dodge them — and grab the rare golden supernovas and pink
repair hearts. Every wave falls faster and throws more mines at you.

- **Catch starlight** (+10 × combo) and chain catches without missing one
  to raise the combo up to **x5**. A starlight that hits the deck resets
  the combo.
- **Void mines** cost one life on contact — shoot them (+15) or dodge them.
- **Supernovas** are rare and worth +50. **Hearts** restore one life.
- Clear a wave's catch quota for a +100 bonus and a faster next wave.
- You have 3 lives. The game tells you exactly why each life was lost,
  and the game-over screen shows your final score, the wave you reached,
  and your best combo.

## Controls

| Input | Action |
| --- | --- |
| ← → or A / D | Fly left / right |
| Mouse | The skiff follows your pointer |
| Space or left click | Fire a pulse bolt (also starts the game) |
| R or Enter | Instant restart after game over |

## How to play

Serve the `game/` folder with any static server — no build step, no network
requests, everything is local files — and open `game/index.html` in a
desktop browser:

```sh
node serve.ts
# then open http://localhost:8080
```

Deterministic screenshot poses (the same seed always deals the same sky):

- `?shot=start&seed=7` — title screen
- `?shot=play&seed=7` — mid-play, score / lives / wave visible
- `?shot=action&seed=7` — a busy action frame
- `?shot=end&seed=7` — game over with the final score

## Layout

- `game/index.html` — the page and its canvas
- `game/src/main.js` — bootstrap and the frame loop
- `game/src/game.js` — state machine, scoring, combos, collisions
- `game/src/config.js` — every tuning number in one place
- `game/src/random.js` — seeded RNG for deterministic poses
- `game/src/input.js` — keyboard and mouse input
- `game/src/player.js` — the salvage skiff
- `game/src/entities.js` — falling objects and pulse bolts
- `game/src/particles.js` — spark bursts
- `game/src/render.js` — the night sky, deck, ship and objects
- `game/src/hud.js` — score bar, banners, title and game-over screens
- `game/src/audio.js` — synthesised WebAudio sound effects
- `game/src/shots.js` — the deterministic screenshot poser
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`
- `serve.ts` — a tiny local static server for play-testing

All art is drawn in code and all sound is synthesised live with WebAudio —
no copied sprites, music, names or levels from any other game.

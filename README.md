# Ember Hollow

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Moustakimm/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Moustakimm/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Ember Hollow** is an original top-down 2D survival game. You are Wren, a forager
alone in a valley that turns hostile after dark. Gather wood, stone, berries and
fibre by day, build a campfire, palisade and torch before dusk, and survive the
grey wolves that hunt at night — while hunger quietly drains away.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome.
No network requests, no libraries, no build step — plain canvas and vanilla JS.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move Wren |
| Mouse click (or E) | Gather a nearby tree, rock or berry bush — or swing the axe at a wolf |
| Q | Eat a berry (+18 hunger) |
| 5 | Eat a cooked meal (+40 hunger) |
| 1 | Build a campfire (5 wood + 3 stone) — light and safety at night |
| 2 | Raise a palisade (4 wood) — wolves must go around |
| 3 | Light a torch (2 wood + 1 fibre) — carry light with you |
| 4 | Cook a meal at a lit campfire (2 berries) |
| R | Restart after game over |

## Features

- A living valley: procedurally placed pines, oaks, rocks, berry bushes, a pond,
  flowers and grass, under a full day/night cycle — dawn, day, dusk and deep night.
- Survival pressure from two sides: hunger drains over time (starving drains
  health) and wolves spawn at night, circle your firelight and bite when they
  reach you. Campfire glow keeps them at bay; dawn sends them fleeing.
- Gathering leads to crafting that answers the danger: wood and stone become a
  campfire, walls and torches; berries become cooked meals at the fire.
- Weather: passing rain showers drift across the valley.
- HUD in the same art as the world: hearts, a hunger bar, a day counter with a
  sun/moon dial, inventory slots, a craft menu and a wolf warning banner.
- Days-survived counter, game-over screen and instant restart.

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (tuning), `random.js` (seeded RNG), `world.js` (valley + gathering),
  `input.js` (keyboard + mouse), `player.js` (Wren), `creatures.js` (wolves),
  `craft.js` (recipes), `render.js` (drawing + HUD), `shots.js` (screenshot
  scenes), `main.js` (the loop).
- `screenshots/` — real renders of the game in Chromium.
- `main.ts` — hands the game in with the vendored make.fun library.

# makefun-turkey-escape-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/wayangprint/makefun-turkey-escape-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/wayangprint/makefun-turkey-escape-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Run — The Great Turkey Escape. Thanksgiving morning, and Farmer Jed is coming with the carving knife. Run the turkey 1000 metres from the farmyard, through the barn, into the kitchen — jump the fences, hay bales and glowing ovens, slide under the swinging carving knives and low beams, grab corn, pumpkins and gravy boats, and do NOT become dinner. Three lives: every stumble lets the farmer gain on you, and when he catches you, it's over. Escape all 1000 metres and you're free in the woods.

A complete, original 2D canvas game: title screen, HUD (score, distance, lives, stage, farmer chase bar), pause, caught and escaped end screens with restart, keyboard + mouse controls, synthesised WebAudio sound, and a fixed-step simulation with a seeded world — no network requests, no build step, no library.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Space / click to jump, Down to slide, P to pause, M to mute, Enter to start again.

## How it plays

| Control | Does |
| --- | --- |
| Space / Up / W / click | Jump (also starts and restarts) |
| Down / S | Slide under swinging knives and low beams |
| Left / Right | Lean back or surge forward a little |
| P / Esc | Pause |
| M | Mute the synthesised sound |
| Enter | Start / restart / resume |

Run 1000 m through three stages — Farmyard, The Barn, The Kitchen — while Farmer Jed chases you from behind. Every stumble lets him gain; grab corn (+10), pumpkins (+25) and gravy boats (+50) to pull away. Lose all 3 lives and you're caught; reach 1000 m and you escape to the woods.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game, staged deterministically with `?shot=start|play|kitchen|end&seed=7` (see `game/src/shots.js` and `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=tkv25np3&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

# The Last Lantern of Willow Lane

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/breaky443-sudo/point-click-lantern-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/breaky443-sudo/point-click-lantern-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). It runs in a desktop browser from static files, with no network request.

Tonight is the Willow Lantern Festival — and the great crane lantern is dark. You are Momo, a young lantern-maker. Talk to Grandma Lin at her tea stall, draw firefly oil from the old well, wake the ember at the shrine of embers, and light the lantern before the moon sets. Grandma Lin remembers what you did; the cat knows more than it says.

## How to play

- **Click a hotspot** — the festival lantern, Grandma Lin, the old well, the shrine of embers, the sleepy cat. Each answers at once, and the cursor names what it will do.
- **Read the dialogue** — Lin's lines change with what you have already done.
- **Use the inventory strip** — click an object to look at it. The lantern drinks the oil first, then the spark.
- **M** toggles sound. **R** plays again after the festival is saved.

## The game

- `game/` — the playable game as static files: `index.html` plus ES modules under `game/src/`, one file per job (scene painting, world and puzzle, dialogue, rendering, input, sound, screenshot staging). All art is drawn in code; all sound is synthesised with WebAudio. Nothing is loaded over the network.
- `screenshots/` — four real renders of the game's own code, taken in desktop Chrome.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in (outside the grader)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).

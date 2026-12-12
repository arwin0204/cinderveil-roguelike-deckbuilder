# cinderveil-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arwin0204/cinderveil-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arwin0204/cinderveil-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Cinderveil** is a complete roguelike deckbuilder in the browser. Climb fifteen
floors of the Hollow Deep on a branching map of battles, elites, campfires,
shops, mysteries and treasure, building your deck card by card until the Veil
Warden opens its eye at the top. Every foe telegraphs its intent, so each turn
is a puzzle of energy, block, poison, weak and vulnerable. Thirty-plus cards,
eight relics, five potions, powers that bend the rules, seeded runs
(`?seed=7` replays a run exactly), keyboard and mouse, no build step and no
network requests — plain static files under `game/`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Layout

- `game/` — the game itself (`index.html`, `style.css`, `src/` modules:
  cards, world, engine, ui, rng, main)
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`
- `screenshots/` — four real renders of the game (combat, map, reward, boss)
- `screenshots.mjs` — retakes them in headless Chrome via the game's
  `?shot=` poses

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

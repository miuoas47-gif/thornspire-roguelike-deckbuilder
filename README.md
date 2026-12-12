# thornspire-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miuoas47-gif/thornspire-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miuoas47-gif/thornspire-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Thornspire** is a complete roguelike deckbuilder that runs in the browser with no dependencies and no network calls. Climb 16 floors of a living tower along a branching map of fights, elites, rests, shops, events and treasure; draft 1 of 3 cards after every victory (or skip to stay lean); collect relics and potions; upgrade and thin your deck; then cut down the Verdant Tyrant at the crown.

Combat is turn-based card play: 3 Energy, draw 5, draw/discard/exhaust piles, Block, and stacking statuses — Poison, Weak, Vulnerable, Strength, Thorns, Plated Armor and Regen. Enemy intents are always telegraphed, so every turn is a puzzle. The card pool spans common, uncommon and rare cards across attacks, skills and powers, each with an upgraded form. Runs are seeded: add `?seed=anything` to the address to replay or share the exact same tower. Keyboard (`1`–`9`, `E`, `D`) and mouse both work, sound is synthesized with WebAudio (mutable), and victory/death screens summarize the run.

## Run it

```sh
node main.ts
```

That writes `index.html`, `game.js` and `style.css` into `$MAKEFUN_OUTPUT_DIR` (or `./out`). Open the written `index.html` — or the one in this repo — in any modern browser. No server, build step or install needed.

## Screenshots

![Title screen](screenshots/title.png)
![The tower map](screenshots/map.png)
![Card combat](screenshots/combat.png)
![Drafting a reward card](screenshots/reward.png)

---

<sub>Entered on [make.fun](https://make.fun/?ref=6gvkzysc&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

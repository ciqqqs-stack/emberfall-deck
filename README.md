# Emberfall Deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ciqqqs-stack/emberfall-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ciqqqs-stack/emberfall-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)


A complete, self-contained **roguelike deckbuilder** that runs in the browser.
Climb 15 floors of a burning spire, forge your deck card by card, collect
relics and potions, and slay **the Pyre Sovereign** — or fall trying.

No build step, no dependencies, no network assets: open the game and play.
All art is hand-layered inline SVG/CSS, and all music and sound effects are
synthesised live with WebAudio.

![Title](screenshots/1-title.jpg)
![Combat](screenshots/2-combat.jpg)

## How to play

```bash
node serve.ts           # serves the game at http://localhost:8080
# or simply open game/index.html in a browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```

1. Pick a **seed** (runs are fully deterministic from it) and an
   **Ascension** level (A0–A5: tougher enemies, less starting HP).
2. Choose your path up the map each floor: ⚔ battle, 💀 elite (drops a
   relic), 🔥 rest site, 🛒 shop, ❓ mystery event — and the 👑 boss on
   floor 15.
3. In combat you have **3 Energy** and draw **5 cards** per turn. Click a
   card to play it; targeted cards then ask you to click an enemy. Watch
   enemy **intents** (⚔ attack, 🛡 defend, ⬆ buff, ✦ debuff) and plan around
   them.
4. After each victory, take **1 of 3** card rewards (or skip). Spend gold in
   shops on cards, relics, potions, or removing weak cards from your deck.
   Rest sites let you heal 30% or **upgrade** a card.
5. Beat the boss for victory; your score and best run are saved locally.

### Controls

| Input | Action |
|---|---|
| Mouse click | Play card / choose target / pick nodes, rewards, shop items |
| `1`–`9` | Play the card in that hand slot |
| `E` / `Enter` | End turn |
| `Esc` | Cancel targeting |
| `M` / 🔊 button | Mute music + SFX |

## Features

- **34 distinct cards** across starter/common/uncommon/rare, every one with
  an upgraded version — attacks, skills and powers (Demon Form, Barricade,
  Juggernaut, Metallicize…), multi-hit, AoE, exhaust and draw engines.
- **Full combat system**: energy, draw/discard/exhaust piles, block,
  Strength, Poison, Weak and Vulnerable with durations, enemy intents,
  thorns, retained block, floating damage numbers and screen shake.
- **14 enemy types** (slimes, cultists, sentries, wraiths, knights…),
  **3 elites** and a **boss** with a five-move pattern; enemies scale with
  floor and Ascension.
- **10 relics** with real effects (Burning Blood, Vajra, Anchor, Lantern,
  Happy Flower, Ornamental Fan…) and **7 potions** in 3 slots.
- **Map with node choices**, shops (buy/remove), rest sites (heal/upgrade),
  and 4 branching mystery events.
- **Seeded RNG** — same seed, same run. Best run saved in `localStorage`.
- **Rich presentation**: layered parallax mountains and moon, drifting ember
  particles, rarity-framed illustrated cards, animated SVG fighters,
  hit-flash and bobbing idle animations.
- **Procedural audio**: ambient chord-pad + pentatonic pluck music loop and
  synthesised SFX for attacks, blocks, powers, potions, victory and defeat —
  starts on first interaction, fully toggleable.
- Win/lose screens with a full **run summary** and score.

## Project layout

```
game/index.html      page shell + all CSS
game/src/main.js     the entire game (data, engine, rendering, audio)
main.ts              Node 22 entry: static server + headless sim
screenshots/         title / map / combat / boss at 1280×720
```

Add `?demo=title|map|combat|boss|reward` to the URL to jump straight into a
showcase state (used for the screenshots).

## License

MIT — see [LICENSE](LICENSE).

# ASHDECK — 30-card deck is your HP, damage burns it, 12 floors, 48 cards, 3 bosses

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?utm_source=badge&utm_medium=readme)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/msgoone/ashdeck-v3/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=badge&utm_medium=readme)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/msgoone/ashdeck-v3/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=badge&utm_medium=readme)

Your deck is your health. Every point of damage that gets past your block
**burns cards out of your deck for the rest of the run** — named in the Ash
Ledger, gone until you restore them. A thin deck hits harder (ash scaling,
razor-thin bonuses) but dies faster. That tension is the whole game.

## The run

- **12 floors** on a visible map: fights, elites, shops, forges, and bosses
  on floors 4, 8 and 12 (phase 2 at half HP, intent +4).
- **48-card pool**, three archetypes: ash-burn scaling, block-thorns, and
  thin-deck combo. Draft 1 of 3 after every fight — or skip to stay thin.
- **5 energy**, 5-card hand, telegraphed enemy intent with the exact burn
  math on screen: `INTENT 14 vs BLOCK 7 → 7 CARDS BURN`.
- **12 relics** with counted triggers, gold shop (cards are health *and*
  weapons), forge upgrades (+3) or restore 4 burned cards.
- Enrage after turn 6, vulnerable, strength, thorns, powers, counterfire,
  S/A/B/C rank, seeded runs, best-floor save, procedural WebAudio
  (card snap, burn crackle, hit thud), particles and screen shake.

## Controls

Click a card or press `1`–`8` to play it. `E` / Enter ends the turn.
`R` starts a new run, `M` mutes. Screenshot states: `?shot=hero|boss|draft|win|shop`.

## Run it

Static files, no build step, no network: serve `game/` with any static
server and open `index.html`. Source is split by job:
`game/src/cards.js` (pool, relics, enemies), `game/src/render.js`
(chunky readable drawing), `game/src/audio.js` (procedural sound),
`game/src/main.js` (combat, burn ledger, draft/shop/forge, fuzz bot).

MIT licensed. Original names, art and sounds.

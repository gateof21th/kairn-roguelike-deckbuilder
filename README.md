# Last Light — Keeper of the Drowned Coast

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gateof21th/kairn-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gateof21th/kairn-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entered in [the make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600):
"Make the best roguelike deckbuilder game".

The fog is climbing your lighthouse. You are its keeper, armed with a deck of
weather, lamp oil and stubbornness. Chart a branching path up 8 floors of
fights, elites, rests, shops and strange events, draft new cards after every
battle, salvage relics — and silence **The Drowned Bell** at the top before
the coast goes dark.

## How to play

Serve the `game/` folder with any static HTTP server and open `index.html`
in a desktop browser. No build step, no network requests, no dependencies.

- **Map:** click a glowing room to climb. ⚔️ fights draft a card, 👑 elites
  also drop a relic, 🔥 rests heal / upgrade / remove, 🛒 shops spend salvage,
  ❓ events are the coast being strange, 🔔 is the boss. Health, gold, relics
  and your deck persist between rooms; death ends the run.
- **Combat:** 3 Energy and 5 cards per turn, draw/discard/exhaust piles, and
  the badge above each foe is its exact next intent — plan around it.
- **Statuses:** 🔥 Ignite burns through Block every enemy turn, 💧 Drenched
  takes +50% damage, 🌫️ Dimmed deals 25% less, Kindled makes your attacks
  hit harder, 🛡️ Block absorbs damage and fades each turn.
- **Drafting:** 30 cards across common/uncommon/rare, all upgradeable.
  Hunt synergies: Bucket of Sea → Harpoon, Lamp Oil → Backdraft → The Beam
  Itself, Storm Glass + Sandbags to turtle, Angry Gull loves Kindled.

## Controls

- **Mouse:** click cards, foes, rooms and buttons.
- **Keyboard:** `1`–`9` play/select the card in that hand slot, `←`/`→` cycle
  targets, `Enter` confirms a target or ends the turn, `Esc` cancels/closes.

## Design notes

- Original setting and names: a lighthouse keeper defending the light with
  weather cards against Knife Gulls, Lantern Crabs, the Tide Widow and the
  Drowned Bell. All art is hand-drawn inline SVG; sound is a tiny WebAudio
  synth. Zero external assets.
- Source is split by job under `game/src/`: `cards.js` (pool + effect
  vocabulary), `foes.js` (enemies, relics, events), `mapgen.js` (branching
  ascent), `art.js` (SVG), `main.js` (run state, combat engine, screens).
- `main.ts` (Node 22, standard library only) hands the entry in: it copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json` via the
  kit's `vendor/makefun-game.ts`. Locally:
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
- Screenshot staging: `game/index.html?shot=combat|map|reward|shop&seed=1`
  renders deterministic mid-run states for the dossier screenshots.

## License

MIT — see `LICENSE`.

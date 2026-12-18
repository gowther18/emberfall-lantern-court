# EMBERFALL — The Lantern Court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/gowther18/emberfall-lantern-court/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/gowther18/emberfall-lantern-court/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Built for make.fun's [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000) bounty.

An original card battler for the desktop browser. The Lantern Court scouts
openly: **both hands are face-up**, so every duel is a puzzle of perfect
information. Spend lanterns, summon courtiers, and dim the rival court's
hero to zero life.

## Honest counts

- **8 modes** — Campaign, Quick Duel, Draft Arena, Puzzle Trials,
  Endless Siege, Boss Rush, Mirror Match, Daily Lantern
- **12 factions** (Ember Court, Frostveil, Thornwild, Tidecallers, Gilded
  Syndicate, Umbral Veil, Stormforge, Bloomwardens, Ashen Legion, Crystal
  Choir, Mire Coven, Starbound), each with its own hero power
- **84 unique cards** — 72 faction cards + 12 neutral, 8 keywords
  (Guard, Swift, Shield, Siphon, Ember, Bloom, Frost, Venom)
- **16 rival courts** with named opponents and 5 AI skill tiers
- **40 campaign nodes** across 4 acts, **12 puzzle trials** (lethal in one turn)

## Play

Open `game/index.html` in a desktop browser, or `node serve.ts` then
http://localhost:8080. No network, no dependencies; all art is drawn in
code (SVG) and all sound is synthesized (WebAudio).

Mouse: click a card to play it, click a glowing courtier then a red target.
Keyboard: 1–9 play cards, ←→ choose attacker, ↑↓ choose target, Enter
attack, E end turn, P hero power, H help, M mute, Esc back.

## Hand-in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json` via the vendored
`vendor/makefun-game.ts`. Screenshot states: `?shot=title|battle|win|loss`.

MIT licensed. Original idea, art, sounds, and names.

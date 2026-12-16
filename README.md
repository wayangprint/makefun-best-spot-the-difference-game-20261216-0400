# makefun-best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/wayangprint/makefun-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/wayangprint/makefun-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**The Glass Reef — Spot the Shifted Tide.** A spot-the-difference hunt through
six glass reef chambers, every picture drawn in code as SVG: Coral Nursery,
Kelp Cathedral, Pearl Grotto, the Sunken Observatory, the Jellyfish Ballroom,
and the boss chamber — the Leviathan Trench, where one difference is the
leviathan opening its eye. Three modes (Campaign with unlocks and stars,
90-second Blitz chains, Endless Drift), pearls to earn, four relics to buy
and spend (Pearl Lens hint, Chrono Shell +15s, Tide Compass, Bubble Shield),
combo scoring, wrong-click penalties, synthesized sound, and a full keyboard
hunt (arrows + Enter). Click either panel — calm tide or shifted tide.

## Run it

```sh
node serve.ts
# then open the printed address in a desktop browser
```

Hand in / verify the entry bundle (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node test/logic.test.mjs
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library. The game itself is static
files under `game/` and plays offline with no network request.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tkv25np3&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>

![Tidal Post 207: database puzzles across thirteen ports](assets/cover.jpg)

[Play with English guide](https://sh1rany.github.io/tidal-post-database-game/guide.html)  ·  [直接开始游戏](https://sh1rany.github.io/tidal-post-database-game/)  ·  [中文说明](README.zh-CN.md)

# Tidal Post 207

**Two harbours both have a mailbox numbered 07.** Which columns are enough to deliver the letter? At Salt Quay, try the number by itself, then pair it with the port. Adding another column can keep the result unique while losing minimality.

[Start with the English guide](https://sh1rany.github.io/tidal-post-database-game/guide.html). It follows the first voyage and candidate-key puzzle. The main game is in Chinese. Use the arrow keys or swipe to collect mail. To jump straight to the sorting desk choose **代航靠岸**.

## Inside the game

| At sea | On shore |
| --- | --- |
| Navigate three lanes, avoid hazards and collect mail. Assisted navigation is available. | Manipulate keys, joins, schedules, recovery logs and XML trees across 13 ports and 39 main puzzles. |
| Revisit a port to earn a manual sailing star. | Open the ledger for 26 additional bottle missions and [13 local field notes](src/ports.js). |

[Three SQL mechanisms](src/labs/query.js) use in-memory SQLite via [sql.js](src/engine.js) when WebAssembly is available. The game has a local fallback for its fixed inputs. Suggestions and checks are specific to these tasks. This is not a general SQL interpreter. Three.js renders the sea, with a 2D fallback.

Progress stays in the current browser. Export a `.tide` save to move devices. For offline play, [download the project](https://github.com/sh1ranY/tidal-post-database-game/archive/refs/heads/main.zip) and open `docs/index.html`.

## Reproducible checks

Use Node.js 24 from the repository root.

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run playtest
node qa/book.mjs d 1280 792
node qa/compat.mjs
node qa/rotate.mjs
```

- [Rule tests](qa/rules.mjs) ran 72 SQL checks and 11,220 interaction checks. [Independent tests](qa/invariants.mjs) also exercise generated challenges and recovery orderings.
- A clean [Chrome campaign](qa/campaign.mjs) finished **13 voyages and 39 puzzles in 282 moves**, including trial play, save export/import and replay. Assisted sailing earned 26 of 39 stars. All 26 bottle missions were exercised separately.
- The [layout sample](qa/rotate.mjs) covered 13 viewport sizes and eight screens. Browser emulation cannot establish physical-device performance or educational impact.

The bundle carries the Three.js and sql.js notices. All scenarios and example records are fictional.

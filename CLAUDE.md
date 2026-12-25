# Albion Tides: where things are

A static game: plain ES modules and three.js, no build step. A push to `main` publishes https://bmbred550.github.io/albion-tides/ .

## Read only what the task needs

| Task | Read |
|---|---|
| New sea, town, find, quest, crossing | `docs/ADDING_CONTENT.md`, and the newest pack of the same kind as the pattern |
| Engine, chart, sheets, saving | `docs/ARCHITECTURE.md` |
| Rules, balance, what is real and what is invented | the one section of `docs/GAME_DESIGN.md` (search its headings with `grep -n '^#'`) |

- `js/core/geo.js` worlds and charts; `js/game/data/seas/*` finds, people, goods; `js/world/seas/*` their shapes at sea; `js/city/*` towns; `js/ui/*` sheets, chart, HUD; `js/game/data/rowen.js` test starts (`?rowen=<id>`); `js/ui/review.js` single views (`?review`).

## Many lines are very long

About 4,500 lines have more than 400 characters. Cut what a search prints: `grep -n word js/... | cut -c1-200 | head -20`, and `sed -n 20,40p file | cut -c1-400`.

## Checking

- `node tools/check.mjs` runs all rule tests side by side (about 4 minutes) and prints only failures; `node tools/check.mjs game crossings` runs single files.
- `node tools/check.mjs --e2e="chart"` runs the browser checks with that in their name, `--e2e` alone runs all of them. It brings its own server.
- After a failure run only what failed. Run everything once, before the release.

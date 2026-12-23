# Albion Tides

A single-player 3D exploration game for the browser. Walk the streets of London in 1588, then sail
the seas around England: find landmarks, barter with passing ships, and outfight or outrun pirates.
London is the only port that is open in this version.

It works on phones and computers, needs no installation, and keeps your voyage in the browser's own storage.

## Play

**On the web:** once GitHub Pages is on, the game is at `https://<owner>.github.io/albion-tides/`.
To turn it on: Settings → Pages → Deploy from a branch → `main`, folder `/ (root)` → Save.

**On a computer:** install Node.js, then run `npm start` and open http://localhost:8080.

| | Phone | Keyboard and mouse |
|---|---|---|
| Walk, steer | Drag in the lower left | W A S D or arrows |
| Look around | Drag elsewhere, pinch to zoom | Drag, wheel |
| Talk, enter, hail, dock | The button that appears | E |
| Sails up, down | Sail buttons | R, Q |
| Spyglass | Glass button | F |
| Fire a broadside | Cannon button | Space |
| Chart, journal, menu | Buttons at the top | M, J, Esc |

## For developers

Plain JavaScript modules and three.js (in `vendor/`), with no build step.

- `docs/ARCHITECTURE.md`: how the parts fit together
- `docs/GAME_DESIGN.md`: rules and balance numbers
- `docs/ART_BRIEF.md`: how to replace the built-in art with models and pictures
- `npm test`: rules and balance tests
- `tests/e2e/`: a robot that plays the game in a browser at phone size (needs Playwright)

Coastline from [Natural Earth](https://www.naturalearthdata.com/) (public domain). three.js is MIT licensed.

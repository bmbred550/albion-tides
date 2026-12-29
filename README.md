# Albion Tides

A single-player 3D exploration game for the browser. Walk the streets of London in 1588, then sail
the seas around England: find landmarks, barter with passing ships, and outfight or outrun pirates.
Choose who your captain was, roll the dice for what they dare, and look for the things that other ships sail straight past.
London is the home port. East of the Bosphorus lies the Black Sea, with the coat of a ram at the end of it. A captain who is ready can cross the ocean to the Caribbean, and walk about Santiago de Cuba, Havana, Santo Domingo, Cartagena and a Kalinago village on Dominica. The same map goes on, north to Veracruz, Croatoan, Tadoussac and Saint John's, and south to Salvador, Rio de Janeiro and Buenos Aires, round Cape Horn or through the Strait of Magellan to Lima and Panama, and up to Acapulco and the fogs of California. Turn left at Gibraltar instead, and an easier passage leads to West Africa: Ribeira Grande, Elmina, Benin's river port, Mpinda in Kongo, and a camp under Table Mountain by the Cape of Good Hope. The coast goes on from there, to Sofala, Kilwa, Mombasa, Malindi and Muscat, and from there one can cross the open sea to Asia: to Calicut, Goa and Colombo, and on through the Strait of Malacca to Malacca, Ayutthaya, Banten, Manila and the Spice Islands, and north to Macau, Yuegang, Naha, Nagasaki, Sakai and Busan. Eleven ways lead over the Pacific: through the ice of the Bering Strait between Asia and America, and by the stars, the winds, the birds and the reefs to and from Oceania, with its islands and six harbours: Humåtak on Guam, Kealakekua, Matavai on Tahiti, Muʻa in Tonga, Ūawa in Aotearoa and Hanuabada in New Guinea. South of Cape Horn, over the waves of the Drake Passage, lies Antarctica: coast and ice, and so far nothing else.

It works on phones and computers, needs no installation, and keeps your voyage in the browser's own storage.

## Play

**Waterfront previews** · [Venice](https://bmbred550.github.io/albion-tides/?review=shore-venice) · [Sakai](https://bmbred550.github.io/albion-tides/?review=shore-sakai) · [Nagasaki](https://bmbred550.github.io/albion-tides/?review=shore-nagasaki) · [Matavai](https://bmbred550.github.io/albion-tides/?review=shore-matavai) · [Amsterdam](https://bmbred550.github.io/albion-tides/?review=shore-amsterdam)

Choose a port to look ashore, then select **Sail** to take the helm with a temporary captain. Open the regular game to return to your saved voyage. The new exteriors are visible from the sea in regular play too. These are artistic interpretations based on the V4 studies around 1650, adapted to the game's 1588 setting.

**On the web:** https://bmbred550.github.io/albion-tides/

**On a computer:** install Node.js, then run `npm start` and open http://localhost:8080.

| | Phone | Keyboard and mouse |
|---|---|---|
| Walk, steer | Drag in the lower left | W A S D or arrows |
| Look around | Drag elsewhere, pinch to zoom | Drag, wheel |
| Talk, enter, hail, dock | The button that appears | E |
| Sails up, down | Sail buttons | R, Q |
| Spyglass | Glass button | F |
| Fire a broadside | Cannon button | Space |
| Chart, journal, Rutter, menu | Buttons at the top | M, J, B, Esc |

Tap any point on the chart and the helmsman sails there. The game lasts as long as the captain does: at the end it writes the story of the life.

## For developers

Plain JavaScript modules and three.js (in `vendor/`), with no build step.

- `docs/ARCHITECTURE.md`: how the parts fit together
- `docs/GAME_DESIGN.md`: rules and balance numbers
- `docs/ADDING_CONTENT.md`: how to add a discovery, a quest, a tool or a place, mostly without code
- `docs/ART_BRIEF.md`: how to replace the built-in art with models and pictures
- `npm test`: rules and balance tests; `node tools/check.mjs` runs them side by side and prints only failures
- `?review` after the address: a list that opens each part of the game at once, with a made-up captain and without touching the saved voyage (`js/ui/review.js`)
- `?rowen` after the address: play as Rowen, a test captain who starts ready for one part of the game (`js/game/data/rowen.js`)
- `tests/e2e/`: a robot that plays the game in a browser at phone size (needs Playwright)

Coastline from [Natural Earth](https://www.naturalearthdata.com/) (public domain). three.js is MIT licensed.

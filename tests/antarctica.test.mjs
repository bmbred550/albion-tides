/** Antarctica: the map from above the pole, the page that is still blank, and the Drake Passage with its game. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { WORLDS, chartOf, climateOf, northAt, portNear, shutAt, toGeo, toWorld, worldAt, worldBox, worldOf } from '../js/core/geo.js';
import { CROSSINGS } from '../js/game/data/crossings.js';
import { DOORS, SEASON, WAVES } from '../js/game/data/antarctic.js';
import { ROUTES } from '../js/game/data/west.js';
import { POINTS } from '../js/game/data/rowen.js';
import { REGIONS, regionAt } from '../js/game/data/seas.js';
import { ANTARCTICA } from '../js/game/data/seas/antarctica.js';
import { ICONS } from '../js/ui/icons.js';
import { setUp } from '../js/game/rowen.js';
import { GAMES, badTime } from '../js/game/pacific.js';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { dayOf } from '../js/game/calendar.js';
import { heavens, turned } from '../js/world/heavens.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { loadWays } from '../js/world/ways.js';
import { createHelm } from '../js/world/helm.js';

const W = WORLDS.antarctica, near = (a, b, d, m) => assert.ok(Math.abs(a - b) < d, `${m}: ${a}, not ${b}`), WAYS = CROSSINGS.filter((c) => c.side === 'antarctic');
const start = (id, seed = 3) => { const t = rig(seed, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; return t; };

test('a round map: every place comes back where it was, the pole lies in the middle, and north is outwards', () => {
  for (let lon = -175; lon <= 180; lon += 23) for (const lat of [-57.5, -63, -71.4, -84, -89]) { const p = toWorld(lon, lat), g = toGeo(p.x, p.z); near(((g.lon - lon + 540) % 360) - 180, 0, 1e-6, 'lon'); near(g.lat, lat, 1e-6, 'lat'); assert.equal(worldAt(p.x), W); assert.equal(worldOf(lon, lat), W); assert.equal(chartOf(lon, lat).id, 'antarctica'); assert.equal(climateOf(lon, lat), 'ice'); }
  const at = (lon, lat) => toWorld(lon, lat), pole = at(0, -90); near(pole.x, W.x0, 1e-6, 'pole'); assert.ok(at(0, -70).z < pole.z && at(90, -70).x > pole.x && at(180, -70).z > pole.z, 'Greenwich is up, and the east is on the right');
  for (const lon of [-120, -63, 10, 95, 170]) { const p = at(lon, -66), q = at(lon, -65.9), a = Math.atan2(q.x - p.x, -(q.z - p.z)); near(Math.cos(a - northAt(p.x, p.z)), 1, 1e-6, `north at ${lon}`); const e = at(lon + 0.1, -66), b = Math.atan2(e.x - p.x, -(e.z - p.z)); near(Math.cos(b - a - Math.PI / 2), 1, 1e-4, `east at ${lon}`); }
  const m = at(-60, -57.05), r = at(-60, -56.9 + 0); assert.ok(!shutAt(W, m.x, m.z)); assert.equal(worldAt(r.x).id, 'indies', 'Cape Horn stays in America'); assert.equal(northAt(0, 0), 0);
  const boxes = Object.values(WORLDS).map((w) => [worldBox(w, 0.7, 0.5), w]).sort((a, b) => a[0].x0 - b[0].x0); boxes.forEach(([b, w], i) => { if (i) assert.ok(boxes[i - 1][0].x1 < b.x0, `${w.id} lies on another map`); assert.equal(worldAt(b.x0), w); assert.equal(worldAt(b.x1), w); });
});

test('the sky turns with the map: the sun of the south stands in the north, wherever that is', () => {
  const day = dayOf(1592, 11, 21) + 0.5; for (const lon of [-120, 0, 77]) { const p = toWorld(lon, -66), n = northAt(p.x, p.z), s = turned(heavens(Math.floor(day) + 0.5, -66, lon), n).sun; near(Math.cos(Math.atan2(s[0], -s[2]) - n), 1, 0.01, `noon at ${lon}`); near(Math.hypot(...s), 1, 1e-6, 'length'); }
});

test('nothing stands there yet: no harbour, no find, no landing, and no other ship', async () => {
  assert.equal(W.harbours.length, 0); for (const k of ['sights', 'wildlife', 'landings', 'fishing', 'relics']) assert.equal(ANTARCTICA[k], undefined, k);
  await loadCoast(JSON.parse(readFileSync(new URL(`../data/${W.coast}`, import.meta.url))), 'antarctica');
  const t = start('antarctica'), G = t.game.G, s = G.state; assert.equal(G.chart().id, 'antarctica'); assert.equal(t.game.spawnNpc(Math.random, s.pos), null); assert.equal(t.game.placesOn('antarctica').sights.length, 0); assert.ok(G.abroad());
  const o = t.game.objective(); assert.equal(o.title, 'Antarctica'); assert.equal(worldOf(o.target.lon, o.target.lat), W); assert.equal(portNear(s.pos.x, s.pos.z).open, true);
  for (const [id, r] of Object.entries(REGIONS)) if (r.chart === 'antarctica') for (const [lon, lat] of [r.at, ...r.haunts]) { const p = toWorld(lon, lat); assert.equal(regionAt(p.x, p.z), id, `${id} ${lon} ${lat}`); assert.ok(shoreDist(p.x, p.z) > 30, `${r.name} lies on land: ${lon} ${lat}`); }
  for (const [lon, lat] of [[0, -75], [-62.5, -66], [90, -80], [170, -79], [-50, -78]]) { const p = toWorld(lon, lat); assert.ok(shoreDist(p.x, p.z) < 0, `${lon} ${lat} is water`); }
});

test('a ship can sail all the way round, and the helmsman knows the way', async () => {
  await loadCoast(JSON.parse(readFileSync(new URL(`../data/${W.coast}`, import.meta.url))), 'antarctica'); await loadWays(readFileSync(new URL(`../data/${W.ways}`, import.meta.url)), 'antarctica'); const helm = createHelm([], W), from = toWorld(-63, -60);
  for (const [lon, lat] of [[-40, -76], [175, -77], [0, -66], [110, -64], [-100, -69], [72, -67.4], [150, -64]]) { const p = toWorld(lon, lat), way = helm.to(p.x, p.z, from); assert.ok(way && Number.isFinite(way.left(from.x, from.z)), `${lon} ${lat}`); assert.ok(Math.hypot(way.x - p.x, way.z - p.z) < 200, `${lon} ${lat}: she stops short`); }
});

test('a ship that is lost there comes to Buenos Aires, and near the ice nobody is thirsty', () => {
  const t = start('antarctica'), G = t.game.G, s = G.state; assert.equal(G.refuge().id, 'buenosaires');
  s.ship.water = G.dailyUse(); t.game.seaTick(0.01, { x: s.pos.x, z: s.pos.z, nearLand: true, weather: 'clear', windSpeed: 0.5 }); assert.ok(G.supplyDays().water > 10, 'no ice was melted');
  G.towHome('Test.'); assert.equal(worldAt(s.pos.x).id, 'indies'); assert.equal(portNear(s.pos.x, s.pos.z).id, 'buenosaires');
});

/** At one end of the passage, in a good or a bad month. */
const ready = (c, seed, bad) => {
  const t = start('drake', seed), R = ROUTES[DOORS[c.id].route], G = t.game.G, s = G.state, m = Array.from({ length: 12 }, (_, i) => i).find((i) => badTime(R, dayOf(1592, i, 15)) === bad);
  s.day = dayOf(1592, m, 15) + 0.4; s.life.day = s.day; Object.assign(s.flags, { freshDay: s.day, departDay: s.day, outDay: s.day }); Object.assign(s.pos, toWorld(c.gate.lon, c.gate.lat)); return { t, G, s, R };
};
const words = (p) => JSON.stringify([p.title, p.text, p.choices?.map((q) => [q.label, q.hint, q.note])]);
/** choose: which button of the game. */
function sail(c, seed, bad, choose, speech = 30) {
  const { t, G, s } = ready(c, seed, bad), d0 = s.day, hull = s.ship.hull; s.captain.speech.spanish = speech; let n = 0, played = 0; G.openOcean();
  while (t.panels.length) { assert.ok(++n < 200, 'it never ends'); const p = t.panels.shift(); assert.ok(!/undefined|NaN|\[object|%/.test(words(p)), words(p)); if (!p.choices) { p.done?.(); continue; } for (const q of p.choices) if (q.icon) assert.ok(ICONS[q.icon], q.icon); const on = p.choices.filter((q) => !q.disabled), v = s.west.voyage?.play, move = p.board && Number.isFinite(v?.wave) && on.find((q) => q.label === WAVES.ways[choose(v, G)][0]); if (move) played++; (move || on.find((q) => !/Turn|Not today/.test(q.label)) || on[0]).run(); }
  return { s, days: s.day - d0, hurt: hull - s.ship.hull, played, there: worldAt(s.pos.x).id === c.to };
}
const best = (v) => ['run', 'shoulder', 'lie'][v.wave], any = (v, G) => ['run', 'shoulder', 'lie'][Math.floor(G.rng() * 3)];

test('the Drake Passage: it can be crossed both ways, in summer and in winter, and he who reads the waves comes off better', () => {
  assert.equal(WAYS.length, 2); let good = 0, wild = 0;
  for (const c of WAYS) for (const bad of [false, true]) {
    let there = 0; for (let k = 0; k < 6; k++) { const a = sail(c, k * 13 + 5, bad, best), b = sail(c, k * 13 + 5, bad, any, 0); good += a.hurt; wild += b.hurt; if (a.there) { there++; assert.equal(a.played, WAVES.count); assert.ok(a.days > 5 && a.days < 40, `${a.days} days`); assert.ok(a.s.antarctic.crossings >= 1 && a.s.antarctic.ways.includes(DOORS[c.id].route)); assert.equal(a.s.west.voyage, null); } }
    assert.ok(there >= 3, `${c.id}, ${bad ? 'winter' : 'summer'}: only ${there} of 6 arrive`);
  }
  assert.ok(good < wild, `reading the waves does not pay: ${good} against ${wild}`);
});

test('the Drake Passage: the game survives a reload, and the journal and the maps remember the voyage', () => {
  const { t, G, s } = ready(WAYS[0], 5, false); G.openOcean(); let n = 0; while (!t.panels[0]?.board && n++ < 60) { const p = t.panels.shift(); if (!p.choices) { p.done?.(); continue; } (p.choices.find((q) => !q.disabled && !/Turn|Not today/.test(q.label)) || p.choices[0]).run(); }
  const was = JSON.parse(JSON.stringify(s.west.voyage.play)); assert.equal(was.id, 'waves'); assert.ok(GAMES.waves.sane(was)); t.game.save(); const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load()); assert.deepEqual(g.state.west.voyage.play, was); assert.ok(!GAMES.waves.sane({ ...was, wave: 7 }));
  assert.ok(t.game.westInfo().pages.some((p) => /Horn|Drake|rock/.test(p.text + p.title)), 'nothing in the journal');
  const old = rig(3, { storage: memStore() }), G2 = old.game.G; delete G2.state.antarctic; old.game.save(); const h = createGame({ bus: createBus(), storage: old.storage }); assert.ok(h.load()); assert.equal(h.state.antarctic.crossings, 0, 'an older save has no page for it');
});

test('the guide says what is true, and the texts do not give away what makes it easier', () => {
  const { G, R } = ready(WAYS[0], 5, true), v = GAMES.waves.begin(G, R); for (let i = 0; i < 3; i++) for (const speech of [0, 30]) { G.state.captain.speech.spanish = speech; const x = GAMES.waves.show(G, { ...v, wave: i, hid: true }, R); assert.ok(x.text.includes(WAVES.words[i])); assert.equal(x.text.includes(WAVES.means[i]), speech > 0); assert.equal(x.board.wave, 'hidden'); }
  assert.ok(SEASON.waves.bad.includes(6)); const said = JSON.stringify([...['drake', 'drakeback'].map((r) => [ROUTES[r].name, ROUTES[r].hint, ROUTES[r].legs]), WAVES, Object.values(DOORS).map((d) => d.text(30))]); assert.ok(!/season|need a pilot|understand her|speak Spanish|winter|summer/i.test(said)); assert.ok(!/—/.test(said));
});

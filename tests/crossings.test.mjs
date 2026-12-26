/** The crossings between the maps: where they start, what the chart says about them, and what happens there. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig, memStore } from './helpers.mjs';
import { CROSSINGS } from '../js/game/data/crossings.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { WORLDS, shutAt, toWorld, worldAt, worldBox, worldOf } from '../js/core/geo.js';
import { loadCoast } from '../js/world/coast.js';
import { createHelm } from '../js/world/helm.js';
import { loadWays } from '../js/world/ways.js';

const file = (n) => readFileSync(new URL(`../data/${n}`, import.meta.url)), put = (t, c) => Object.assign(t.game.state.pos, toWorld(c.gate.lon, c.gate.lat));
const start = (id) => { const t = rig(3, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; return t; };

test('crossings: each lies in open water on its own map, and the helmsman finds the way there from every harbour', async () => {
  for (const world of Object.values(WORLDS)) {
    const list = CROSSINGS.filter((c) => c.from === world.id); assert.ok(list.length, `no way off ${world.name}`);
    await loadCoast(JSON.parse(file(world.coast)), world.id); await loadWays(file(world.ways), world.id); const helm = createHelm([], world);
    for (const c of list) {
      const { lon, lat } = c.gate, p = toWorld(lon, lat), b = world.bounds; assert.equal(worldOf(lon, lat), world, c.id); assert.ok(WORLDS[c.to] && (c.to !== c.from || c.sea), c.id);
      assert.ok(lon > b.west && lon < b.east && lat > b.south && lat < b.north, `${c.id} is off the map`); const e = worldBox(world); assert.ok(Math.min(p.x - e.x0, e.x1 - p.x, p.z - e.z0, e.z1 - p.z) > 100 && !(world.polar && shutAt(world, world.x0 + (p.x - world.x0) * 1.02, p.z * 1.02)), `${c.id}: the ship is turned round before she is there`);
      for (const d of world.harbours) { const q = toWorld(d.lon, d.lat), way = helm.to(p.x, p.z, q); assert.ok(way && Number.isFinite(way.left(q.x, q.z)), `${d.id} to ${c.id}`); assert.ok(Math.hypot(way.x - p.x, way.z - p.z) < 30, `${c.id} is on land`); assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > c.gate.r, `${d.id} lies inside ${c.id}`); }
    }
  }
});
test('crossings: once a captain has heard of the place, the mark is there, and says what is missing', () => {
  const t = rig(3), G = t.game; assert.equal(G.crossings().length, 0); G.G.learnLand('indies'); G.G.learnLand('africa'); assert.equal(G.crossings().length, 2); assert.ok(G.crossings().every((c) => !c.ok && /Still needed/.test(c.lack)));
  put(t, CROSSINGS[0]); assert.equal(G.crossingAt(G.state.pos).id, 'atlantic'); assert.equal(G.oceanGate(G.state.pos), 'Cross to America'); t.panels.length = 0; G.openOcean(); assert.equal(t.panels.length, 1); assert.match(t.panels[0].text, /not ready/); assert.match(t.panels[0].choices[0].label, /what it takes/); assert.ok(G.westInfo(), 'nothing in the journal'); assert.equal(G.state.west.voyage, null);
  put(t, CROSSINGS[1]); assert.equal(G.oceanGate(G.state.pos), 'Cross to Africa'); t.panels.length = 0; G.openOcean(); assert.match(t.panels[0].choices.at(-1).label, /Turn back|Not today/); assert.ok(G.southInfo());
});
test('crossings: every one of them offers its voyage to a ship that is ready', () => {
  for (const [c, point] of [['atlantic', 'west'], ['canary', 'south'], ['sargasso', 'cuba'], ['banks', 'cuba'], ['brazil', 'cuba'], ['nombre', 'cuba'], ['pearls', 'cuba'], ['tropic', 'southhome'], ['southatlantic', 'southhome']]) {
    const t = start(point), X = CROSSINGS.find((q) => q.id === c); put(t, X); assert.equal(worldAt(t.game.state.pos.x).id, X.from); const own = t.game.crossings().find((q) => q.id === c); assert.ok(own.ok || !X.out, `${c}: ${own.lack}`);
    t.game.openOcean(); assert.equal(t.panels.length, 1, c); assert.ok(!/undefined|NaN/.test(JSON.stringify(t.panels[0].text))); t.panels[0].choices.find((q) => !q.disabled && !q.cancel).run(); assert.ok(t.game.state.west.voyage, `${c}: she does not leave`);
  }
});

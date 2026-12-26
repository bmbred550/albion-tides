/** The great rivers: a ship can sail each of them from the sea to its end, they run downhill, and a voyage notices them. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig } from './helpers.mjs';
import { WORLDS, chartAt, harbourById, toWorld, worldAt } from '../js/core/geo.js';
import { HEADS, RIVERS, RIVER_IDS, currentAt, lengthOf, pointOn, riverAt, riversOf } from '../js/core/rivers.js';
import { WAYS } from '../js/core/river-ways.js';
import { ON_RIVERS } from '../js/game/data/seas/rivers.js';
import { REGIONS, regionAt } from '../js/game/data/seas.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { loadWays } from '../js/world/ways.js';
import { createHelm } from '../js/world/helm.js';
import { seaRoad } from '../js/game/roads.js';
import { repairState } from '../js/game/game.js';

const read = (p, how) => readFileSync(new URL(`../data/${p}`, import.meta.url), how);
for (const w of Object.values(WORLDS)) { await loadCoast(JSON.parse(read(w.coast, 'utf8')), w.id); await loadWays(read(w.ways), w.id); }
const NEAR = { amazon: 'salvador', negro: 'salvador', orinoco: 'cartagena', mississippi: 'havana', stlawrence: 'tadoussac', parana: 'buenosaires', nile: 'alexandria', danube: 'varna', rhine: 'amsterdam', niger: 'elmina', zambezi: 'sofala', yellow: 'busan', yangtze: 'nagasaki', mekong: 'malacca', irrawaddy: 'malacca', ganges: 'colombo', indus: 'goa' };

test('rivers: water all the way from the sea to the end, on every one of them', () => {
  assert.deepEqual(Object.keys(WAYS).sort(), [...RIVER_IDS].sort());
  for (const id of RIVER_IDS) for (let s = 0; s <= lengthOf(id); s += 12) { const p = pointOn(id, s); assert.ok(shoreDist(p.x, p.z) > 14, `${id} is shut ${Math.round(s)} units up`); assert.ok(REGIONS[regionAt(p.x, p.z)] && chartAt(p.x, p.z), id); if (s > 100) assert.ok(riverAt(p.x, p.z), id); }
});
test('rivers: the helmsman finds the way up, and "Where next?" guesses its length', () => {
  const helms = {}; for (const id of HEADS) { const e = pointOn(id, lengthOf(id) - 8), h = harbourById[NEAR[id]], H = toWorld(h.lon, h.lat), W = worldAt(e.x), way = (helms[W.id] ||= createHelm([], W)).to(e.x, e.z, H), left = way.left(H.x, H.z), road = seaRoad(H, e); assert.ok(Math.hypot(way.x - e.x, way.z - e.z) < 40, id); assert.ok(road > left * 0.6 && road < left * 1.4, `${id}: ${Math.round(road)} guessed, ${Math.round(left)} sailed`); assert.equal(Math.round(seaRoad(e, H)), Math.round(road)); }
});
test('rivers: the water runs to the sea, quicker in flood, and is still at sea', () => {
  for (const id of HEADS) { const s = lengthOf(id) / 2, p = pointOn(id, s), R = RIVERS[id], dry = [...Array(12).keys()].find((m) => !R.flood.includes(m)), a = currentAt(p.x, p.z, dry), b = currentAt(p.x, p.z, R.flood[0]), V = (c) => Math.hypot(c.x, c.z); assert.ok(V(b) > V(a) * 1.4 && V(a) > 1 && V(b) < 6, id);
    const r = riverAt(p.x, p.z), q = riverAt(p.x + a.x * 4, p.z + a.z * 4); assert.ok(q.s < r.s, `${id} runs uphill`); }
  const sea = toWorld(-30.5, 0); assert.equal(currentAt(sea.x, sea.z, 3), null);
});
test('rivers: sweet water fills the casks, and the end of a river is written down once', () => {
  const t = rig(4), { game } = t, G = game.G, s = game.state; s.mode = 'sea'; s.story.step = 7; const put = (id, up) => { const p = pointOn(id, up); Object.assign(s.pos, { x: p.x, z: p.z }); game.seaTick(0.001, { x: p.x, z: p.z, weather: 'clear' }); };
  s.ship.water = 1; s.ship.cargo = []; put('amazon', 20); assert.ok(s.ship.water < 2, 'salt at the mouth'); put('amazon', 900); assert.ok(s.ship.water / G.dailyUse() > 8);
  const fame = s.player.fame; put('amazon', lengthOf('amazon') - 5); assert.ok(s.rivers.amazon != null && s.player.fame > fame); const f = s.player.fame; put('amazon', lengthOf('amazon') - 9); assert.equal(s.player.fame, f);
  for (const id of HEADS) put(id, lengthOf(id) - 5); G.checkHonours(); assert.ok(s.honours.won.rivers != null); const raw = JSON.parse(JSON.stringify(s)); raw.rivers.styx = 4; assert.deepEqual(Object.keys(repairState(raw).rivers).sort(), [...HEADS].sort()); delete raw.rivers; assert.deepEqual(repairState(raw).rivers, {});
});
test('rivers: every one has something to find, and its name stands on a chart', () => {
  const at = new Set(); for (const P of Object.values(ON_RIVERS)) for (const o of [...(P.sights || []), ...(P.wildlife || []).flatMap((w) => w.haunts)]) { const w = toWorld(o.lon, o.lat), id = RIVER_IDS.filter((r) => { for (let s = 0; s < lengthOf(r); s += 20) { const p = pointOn(r, s); if (Math.hypot(p.x - w.x, p.z - w.z) < 60) return true; } return false; }); assert.ok(id.length, `${o.id} is on no river`); id.forEach((r) => at.add(r)); }
  for (const id of RIVER_IDS) assert.ok(at.has(id), `nothing to find on ${id}`); assert.equal(Object.keys(WORLDS).flatMap((w) => riversOf(w)).length, RIVER_IDS.length);
  for (const w of ['europe', 'indies', 'africa', 'india', 'oceania']) { const d = JSON.parse(read(`rivers-${w}.json`, 'utf8')); assert.ok(d.big.length + d.small.length > 5, w); for (const l of [...d.big, ...d.small]) assert.ok(l.length >= 4 && l.length % 2 === 0 && l.every(Number.isInteger)); }
});

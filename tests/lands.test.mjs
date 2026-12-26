/** Which continents the captain has heard of: what opens each one, what happens before that, and that nobody loses one. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { LEADS, ERRANDS, WHISPERS, EDGE } from '../js/game/data/lands.js';
import { CROSSINGS } from '../js/game/data/crossings.js';
import { JOURNAL } from '../js/game/data/west.js';
import { GOODS } from '../js/game/data/goods.js';
import { TOWNS, townOf } from '../js/game/data/towns/index.js';
import { WILDLIFE } from '../js/game/data/wildlife.js';
import { RELICS } from '../js/game/data/relics.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { WORLDS, harbourById, toWorld, worldAt } from '../js/core/geo.js';

const FAR = Object.keys(WORLDS).filter((id) => id !== 'europe'), known = (G) => FAR.filter((id) => G.landKnown(id));
const start = (id, store = memStore()) => { const t = rig(3, { storage: store }); setUp(t.game, POINTS.find((p) => p.id === id)); t.panels.length = 0; return t; };
const at = (t, c) => Object.assign(t.game.state.pos, toWorld(c.gate.lon, c.gate.lat));
const worldOfTown = (id) => { const h = harbourById[id]; return worldAt(toWorld(h.lon, h.lat).x).id; };
const draw = (s, id, tier) => { if (RELICS.some((x) => x.id === id)) s.secrets[id] = { ...s.secrets[id], found: 1 }; else if (WILDLIFE.some((x) => x.id === id)) s.wild[id] = 1; else s.discoveries[id] = 1; s.ident[id] = tier; };
const find = (t, id) => { const s = t.game.state; draw(s, id, 2); t.panels.length = 0; t.game.G.checkLinks(); };

test('lands: every map that can be reached from another one has two ways to hear of it there, and somebody who talks', () => {
  for (const c of CROSSINGS) {
    if (c.to === 'europe' || c.to === c.from || !Object.values(harbourById).some((h) => worldAt(toWorld(h.lon, h.lat).x).id === c.from)) continue;   // on the ice nobody says anything assert.ok(EDGE[c.to], c.id); assert.ok(WHISPERS[c.from]?.[c.to]?.length >= 2, `nobody in ${c.from} speaks of ${c.to}`);
    assert.ok(ERRANDS.filter((e) => e.to === c.to && worldOfTown(e.town) === c.from).length + LEADS.filter((x) => x.to === c.to).length >= 2, `${c.from} to ${c.to}`);
    assert.ok(ERRANDS.some((e) => e.to === c.to && worldOfTown(e.town) === c.from), `no favour in ${c.from} leads to ${c.to}`);
  }
  for (const x of LEADS) assert.ok(x.needs && x.title && x.text && WORLDS[x.to], x.id); assert.equal(new Set(LEADS.map((x) => x.id)).size, LEADS.length);
});
test('lands: a favour is asked for in a house that stands, and can be done without leaving the map', () => {
  for (const e of ERRANDS) {
    const town = townOf[e.town], w = worldOfTown(e.town); assert.ok(town?.places?.[e.house] || town?.houses?.[e.house] || JSON.stringify(town).includes(`"${e.house}"`), `${e.town}: ${e.house}`); assert.ok(GOODS[e.good], e.good);
    assert.ok(!town.market.sells[e.good], `${e.good} is for sale next door in ${e.town}`);
    assert.ok(e.good === 'pewter' || TOWNS.some((t) => t.id !== e.town && worldOfTown(t.id) === w && t.market?.sells?.[e.good]), `${e.good} is not sold near ${e.town}`);
  }
  assert.ok(rig(3).game.G.marketList().some((x) => x.id === 'pewter' && x.buy), 'London has no pewter');
});
test('lands: a new captain knows only Europe, and turns round at the edge of it', () => {
  const t = rig(3), G = t.game; assert.deepEqual(known(G), []); assert.equal(G.crossings().length, 0); assert.equal(G.hasNews(), false); assert.equal(G.westInfo(), null); assert.equal(G.southInfo(), null);
  for (const c of CROSSINGS.filter((q) => q.from === 'europe')) { at(t, c); assert.equal(G.oceanGate(G.state.pos), 'Look beyond the chart'); t.panels.length = 0; G.openOcean(); assert.equal(t.panels.length, 1); assert.deepEqual(t.panels[0].choices.map((x) => x.label), ['Turn back']); t.panels[0].choices[0].run(); assert.equal(G.state.west.voyage, null); }
  assert.deepEqual(known(G), [], 'the edge must not teach anything');
});
test('lands: any one find opens its continent, once, and a half-seen one does not', () => {
  for (const x of LEADS.filter((q) => q.needs.found?.length === 1 && Object.keys(q.needs).length === 1)) {
    const t = rig(3), G = t.game, id = x.needs.found[0]; draw(G.state, id, 0); G.G.checkLands(); assert.equal(G.landKnown(x.to), false, `${x.id} at a glimpse`);
    find(t, id); assert.ok(G.landKnown(x.to), x.id); const p = t.panels.find((q) => q.title === x.title); assert.ok(p, `${x.id}: nobody says so`); assert.ok(!/undefined/.test(JSON.stringify(p))); p.choices.at(-1).run(); t.panels.length = 0; G.G.checkLinks(); assert.ok(!t.panels.some((q) => q.title === x.title));
  }
});
test('lands: whoever does the favour is told, and its marks come on the chart', () => {
  for (const e of ERRANDS) {
    const t = rig(3), G = t.game.G, s = t.game.state, h = harbourById[e.town]; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.ship.level = s.ship.level; s.ship.cargo.length = 0; const [offer] = G.landChoice(e.town, e.house); assert.ok(offer, e.id); t.panels.length = 0; offer.run();
    assert.equal(t.panels[0].choices[0].disabled, true); assert.ok(t.game.landNews().some((x) => x.text.includes(e.title))); t.panels.length = 0; s.ship.cargo.push({ id: e.good, qty: e.qty, cost: 1 }); G.landChoice(e.town, e.house)[0].run(); t.panels[0].choices[0].run();
    assert.equal(G.have(e.good), 0); assert.ok(t.game.landKnown(e.to), e.id); assert.equal(t.game.landNews().length, 0); assert.deepEqual(G.landChoice(e.town, e.house), []); assert.ok(t.game.crossings().some((c) => c.to === e.to) || e.to === 'antarctica', e.id);
  }
});
test('lands: taverns hint, each hint once, and it stays in the journal until the place is known', () => {
  const t = rig(3), G = t.game.G, s = t.game.state; s.story.step = 9; const roll = G.rng; G.rng = () => 0.01; const said = new Set(); for (let i = 0; i < 40; i++) { const x = G.rumour(); if (WHISPERS.europe.africa.includes(x) || WHISPERS.europe.indies.includes(x)) { assert.ok(!said.has(x)); said.add(x); } } G.rng = roll;
  assert.equal(said.size, WHISPERS.europe.africa.length + WHISPERS.europe.indies.length); assert.equal(t.game.landNews().length, said.size); G.learnLand('africa'); assert.equal(t.game.landNews().length, WHISPERS.europe.indies.length);
});
test('lands: a save from before keeps every continent that it had, and an untouched one starts with Europe', () => {
  const store = memStore(), t = rig(3, { storage: store }), s = t.game.state; s.west.open = 4; t.game.save(); const key = [...store.m.keys()].find((k) => { try { return JSON.parse(store.m.get(k)).lands; } catch { return false; } }); assert.ok(key);
  const old = JSON.parse(store.m.get(key)); delete old.lands; store.m.set(key, JSON.stringify(old)); const u = rig(3, { storage: memStore() }); u.storage.m.set(key, JSON.stringify(old)); assert.ok(u.game.load()); assert.deepEqual(known(u.game), ['indies']); assert.equal(u.game.state.lands.old, 0);
  old.west.open = null; u.storage.m.set(key, JSON.stringify(old)); assert.ok(u.game.load()); assert.deepEqual(known(u.game), []);
});
test('lands: whoever has been to a far map keeps the marks that were on it, and an heir keeps them all', () => {
  const t = start('havana'), G = t.game; assert.ok(G.landKnown('indies') && G.crossings().length >= 5); const before = known(G);
  const h = start('heir'), H = h.game; H.G.learnLand('africa'); H.die('test'); assert.ok(H.succeed(H.heirs()[0].id).ok); assert.ok(H.landKnown('africa')); assert.ok(before.length >= 1);
});
test('lands: Rowen\'s start for this knows only Europe, and has the fish aboard', () => {
  const t = start('lands'), G = t.game, e = ERRANDS.find((x) => x.town === 'lisbon'); assert.deepEqual(known(G), []); assert.ok(G.G.have(e.good) >= e.qty); assert.ok(G.G.landChoice(e.town, e.house).length);
  for (const k of Object.values(JOURNAL)) assert.equal(G.state[k].open, null, k);
});

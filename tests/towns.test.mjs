/** Every town of js/game/data/towns and every way between the charts. A new town or passage is tested here without a line of its own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { rig } from './helpers.mjs';
import { TOWNS } from '../js/game/data/towns/index.js';
import { GOODS } from '../js/game/data/goods.js';
import { SPEECH } from '../js/game/data/speech.js';
import { FIELDS } from '../js/game/data/fields.js';
import { ICONS } from '../js/ui/icons.js';
import { CHARTS, WORLDS, harbourById, toWorld, chartAt, chartOf, worldAt } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { createHelm } from '../js/world/helm.js';
import { seaRoad } from '../js/game/roads.js';
import { loadWays } from '../js/world/ways.js';
import { entryById } from '../js/game/discoveries.js';
import { WORDS, BY_ICON, placeWord } from '../js/game/data/places.js';

for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
for (const w of Object.values(WORLDS)) await loadWays(readFileSync(new URL(`../data/${w.ways}`, import.meta.url)), w.id);
const helms = {};
const words = (p) => JSON.stringify([p.title, p.text, p.rewards, p.note, p.choices?.map((c) => [c.label, c.hint])]), open = (p) => p.choices.filter((c) => !c.disabled);
const at = (id, seed = 5, gold = 900) => { const t = rig(seed), s = t.game.state, h = harbourById[id]; s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = gold; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; t.panels.length = 0; return t; };

const signIcons = [...readFileSync(new URL('../js/gfx/textures.js', import.meta.url), 'utf8').matchAll(/^  (\w+)\(g\) \{/gm)].map((m) => m[1]);
for (const T of TOWNS) {
  test(`${T.id}: the data is whole, and the town has a door and a sign for each house`, () => {
    const src = readFileSync(new URL(`../js/city/${T.id}.js`, import.meta.url), 'utf8'), kinds = Object.values(T.houses).map((h) => h.kind); assert.ok(harbourById[T.id]); assert.ok(kinds.includes('quay') && kinds.includes('market')); assert.ok(!T.speech || SPEECH[T.speech]);
    for (const [id, h] of Object.entries(T.houses)) { assert.ok(ICONS[h.icon], h.icon); if (h.sign) assert.ok(signIcons.includes(h.sign[2]), `${id}: no sign is drawn for "${h.sign[2]}"`); assert.ok(T.say[id], `${id} has no text`); assert.ok(h.sign ? src.includes(`place('${id}'`) && src.includes('v.sign') : [...src.matchAll(new RegExp(`\\b${id}: |\\bplace\\('${id}'`, 'g'))].length >= 2, `${id} has no house or no sign`); assert.ok(T.folk.some((p) => p.id === h.who && p.building === id), h.who); if (h.study) assert.ok(FIELDS[h.study]); }
    for (const g of [...Object.keys(T.market.sells), ...T.market.guests, ...T.market.wants]) assert.ok(GOODS[g], g); for (const g of T.market.wants) assert.ok(!T.market.sells[g], `${g} is both sold and wanted`);
    for (const p of T.folk) assert.ok(p.lines.some((l) => !l.if), p.id); for (const id of T.tells || []) assert.ok(entryById[id], id); assert.ok(T.say.first && T.say.again && T.say.towed);
  });
  test(`${T.id}: every house and every person answers`, () => {
    for (const id of Object.keys(T.houses)) for (let k = 0; k < 9; k++) {
      const t = at(T.id, k + 1, k > 5 ? 0 : 900); t.game.openBuilding(id); const p = t.panels.shift(); assert.ok(p, id); if (!p.choices) { assert.equal(p.type, 'market'); continue; } for (const c of p.choices) if (c.icon) assert.ok(ICONS[c.icon], c.icon); const list = open(p); assert.ok(list.length, id);
      if (k < list.length) { list[k].run(); for (let n = 0; t.panels.length && n < 9; n++) { const q = t.panels.shift(); assert.ok(!/undefined|NaN|\[object/.test(words(q)), words(q)); if (!q.choices) { q.done?.(); continue; } (q.choices.find((c) => c.cancel) || open(q)[0]).run(); } } assert.ok(t.game.state.player.gold >= 0); assert.ok(!t.game.state.life.ended);
    }
    for (const n of T.folk) { const t = at(T.id); for (let i = 0; i < 4; i++) { t.game.talkTo(n.id); assert.ok(t.panels[0]?.choices?.length && !/undefined/.test(words(t.panels[0])), n.id); t.panels.length = 0; } }
  });
  test(`${T.id}: coming in, casting off, a wreck near by, and trade that pays a little`, () => {
    const h = harbourById[T.id], t = at(T.id), s = t.game.state, w = toWorld(h.lon, h.lat); delete s.towns[T.id]; s.mode = 'sea'; t.game.arrivePort(); assert.equal(s.mode, 'city'); assert.equal(t.game.port(), T.id); assert.ok(t.panels[0]?.text, 'nobody says anything'); t.drain(); assert.equal(s.towns[T.id].ashore, 1); assert.ok(t.game.objective().text);
    s.ship.food = s.ship.water = 0; s.ship.food = s.ship.water = Math.floor(t.game.G.cargoFree() / 2); s.ship.crew = Math.max(s.ship.crew, t.game.G.shipStats().crewMin); const r = t.game.departPort(); assert.ok(r.ok, String(r.reasons)); assert.ok(Math.hypot(s.pos.x - w.x, s.pos.z - w.z) < 60);
    const u = at(T.id); u.game.state.mode = 'sea'; u.game.G.towHome('The ship is lost.'); u.drain(); assert.equal(u.game.state.mode, 'city'); if (chartOf(h.lon, h.lat).id !== 'home') assert.equal(chartAt(u.game.state.pos.x, u.game.state.pos.z).id, chartOf(h.lon, h.lat).id);
    const v = at(T.id), id = Object.keys(T.houses).find((k) => T.houses[k].kind === 'market'); v.game.openBuilding(id); const first = v.panels[0]; if (first.choices) first.choices[0].run(); const p = v.panels.at(-1); assert.equal(p.type, 'market'); assert.equal(p.id, T.id); const list = v.game.marketList(T.id), own = list.filter((m) => m.role === 'own'), want = list.filter((m) => m.wanted); assert.ok(own.length >= 3 && want.length >= 3); for (const m of own) if (m.buy) { const u = m.buy / m.index * 100; assert.ok(u < GOODS[m.id].base * 0.8 + 1, `${m.id} costs ${u}`); assert.ok(m.sell < m.buy, m.id); } for (const m of want) { const u = m.sell / m.index * 100, b = GOODS[m.id].base; assert.ok(u > b * (m.english ? 1.2 : 0.9) && u < b * 2, `${m.id} brings ${u}`); }   // London wares pay best abroad
    const c = JSON.parse(JSON.stringify(v.game.state)); assert.ok(c.market.towns[T.id]);
  });
  test(`${T.id}: its water can be reached from the open sea`, () => {
    const h = harbourById[T.id], p = toWorld(h.lon, h.lat), W = worldAt(p.x), L = toWorld(W.port.lon, W.port.lat); assert.ok(shoreDist(p.x, p.z) > 5, `${T.id} lies on land`);
    const helm = helms[W.id] ||= createHelm([], W), way = helm.to(p.x, p.z, L); assert.ok(way && Math.hypot(way.x - p.x, way.z - p.z) < h.dockRadius); const left = way.left(L.x, L.z); assert.ok(left < 80000, 'no way to the first harbour');
    const road = seaRoad(L, p); if (!W.far) assert.ok(road > left * 0.7 - 300 && road < left * 1.4 + 300, `the road is ${Math.round(road)}, the helmsman says ${Math.round(left)}`);
  });
}

test('nobody simply sails to the New World', () => {
  const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat); assert.equal(seaRoad(at('london'), at('santiago')), Infinity); assert.ok(seaRoad(at('venice'), at('stockholm')) < 60000);
});

test('the town maps show plain words, never the own name of a house', () => {
  const dirs = ['../js/city/', '../js/game/data/towns/', '../js/gfx/'], plain = new Set(Object.values(WORDS)), art = readFileSync(new URL('../js/gfx/textures.js', import.meta.url), 'utf8').split('export const icons = {')[1].split('\n};')[0], drawn = new Set([...art.matchAll(/^  (\w+)\(g\)/gm)].map((m) => m[1])); let n = 0;
  for (const w of Object.values(BY_ICON)) assert.ok(WORDS[w], w);
  for (const d of dirs) for (const f of readdirSync(new URL(d, import.meta.url)).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(new URL(d + f, import.meta.url), 'utf8');
    for (const m of src.matchAll(/(?:(\w+): )?\[('(?:\\.|[^'\\])*'|"[^"]*"), '#[0-9a-f]{6}'(?:, '(\w+)')?(?:, '(\w+)')?\]/g)) {
      const [, id, name, icon, word] = m; if (name[1] === '#' || !icon && f !== 'textures.js') continue; n++;
      assert.ok(!word || WORDS[word], `${f}: "${word}" is not a key of WORDS`); assert.ok(plain.has(placeWord([name.slice(1, -1), '', icon, word], id)), `${f}: ${name} has no plain word`); assert.ok(f === 'textures.js' || drawn.has(icon || id), `${f}: no picture for the sign "${icon}"`);
    }
  }
  assert.ok(n >= TOWNS.length * 5 + 24, `only ${n} signs were read`);
});

test('trip times are honest: the road between two harbours goes round the land, as the helmsman does', async () => {
  const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat), helm = createHelm([], WORLDS.europe);
  for (const [a, b] of [['hamburg', 'luebeck'], ['london', 'paris'], ['constantinople', 'varna'], ['bergen', 'hamburg'], ['venice', 'livorno']]) { const q = at(a), way = helm.to(at(b).x, at(b).z, q), left = way.left(q.x, q.z), road = seaRoad(q, at(b)); assert.ok(road > left * 0.65 && road < left * 1.4, `${a} to ${b}: ${Math.round(road)}, the helmsman says ${Math.round(left)}`); }
});
test('a ship that cannot carry enough for the whole way is told where to fill her casks', () => {
  const t = rig(3), { game } = t, s = game.state, G = game.G, v = harbourById.venice, l = harbourById.lisbon; Object.assign(s.ship, { classId: 'galleon', crew: 76, food: 0, water: 0, cargo: [] });
  const stop = G.stopOver(v.lon, v.lat); assert.ok(['Lisbon', 'Seville', 'Algiers'].includes(stop), stop); assert.equal(G.stopOver(l.lon, l.lat), null); s.ship.classId = 'surveyor'; s.ship.crew = 12; assert.equal(G.stopOver(v.lon, v.lat), null);
});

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
import { CHARTS, harbourById, toWorld, chartAt, chartOf } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { createHelm } from '../js/world/helm.js';
import { PASSAGES } from '../js/game/data/passages.js';
import { chain, crossings, comeOut, passageNear, passageById, firstLeg, voyageLength } from '../js/game/passages.js';
import { entryById } from '../js/game/discoveries.js';
import { WORDS, BY_ICON, placeWord } from '../js/game/data/places.js';

for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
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
      const t = at(T.id, k + 1, k > 5 ? 0 : 900); t.game.openBuilding(id); const p = t.panels.shift(); assert.ok(p, id); if (!p.choices) { assert.equal(p.type, 'barter'); continue; } for (const c of p.choices) if (c.icon) assert.ok(ICONS[c.icon], c.icon); const list = open(p); assert.ok(list.length, id);
      if (k < list.length) { list[k].run(); for (let n = 0; t.panels.length && n < 9; n++) { const q = t.panels.shift(); assert.ok(!/undefined|NaN|\[object/.test(words(q)), words(q)); if (!q.choices) { q.done?.(); continue; } (q.choices.find((c) => c.cancel) || open(q)[0]).run(); } } assert.ok(t.game.state.player.gold >= 0); assert.ok(!t.game.state.life.ended);
    }
    for (const n of T.folk) { const t = at(T.id); for (let i = 0; i < 4; i++) { t.game.talkTo(n.id); assert.ok(t.panels[0]?.choices?.length && !/undefined/.test(words(t.panels[0])), n.id); t.panels.length = 0; } }
  });
  test(`${T.id}: coming in, casting off, a wreck near by, and trade that pays a little`, () => {
    const h = harbourById[T.id], t = at(T.id), s = t.game.state, w = toWorld(h.lon, h.lat); delete s.towns[T.id]; s.mode = 'sea'; t.game.arrivePort(); assert.equal(s.mode, 'city'); assert.equal(t.game.port(), T.id); assert.ok(t.panels[0]?.text, 'nobody says anything'); t.drain(); assert.equal(s.towns[T.id].ashore, 1); assert.ok(t.game.objective().text);
    s.ship.food = s.ship.water = 0; s.ship.food = s.ship.water = Math.floor(t.game.G.cargoFree() / 2); s.ship.crew = Math.max(s.ship.crew, t.game.G.shipStats().crewMin); const r = t.game.departPort(); assert.ok(r.ok, String(r.reasons)); assert.ok(Math.hypot(s.pos.x - w.x, s.pos.z - w.z) < 60);
    const u = at(T.id); u.game.state.mode = 'sea'; u.game.G.towHome('The ship is lost.'); u.drain(); assert.equal(u.game.state.mode, 'city'); if (chartOf(h.lon, h.lat).id !== 'home') assert.equal(chartAt(u.game.state.pos.x).id, chartOf(h.lon, h.lat).id);
    const v = at(T.id), id = Object.keys(T.houses).find((k) => T.houses[k].kind === 'market'); v.game.openBuilding(id); const first = v.panels[0]; if (first.choices) first.choices[0].run(); const npc = v.panels.at(-1).npc; assert.ok(npc.goods.length >= 3 && npc.wants.length >= 3); for (const g of npc.goods) assert.ok(g.price < GOODS[g.id].base * 0.75, g.id); for (const g of npc.wants) assert.ok(g.price > GOODS[g.id].base * (GOODS[g.id].english ? 1.2 : 0.9) && g.price < GOODS[g.id].base * 2, g.id);   // London wares pay best abroad
    const c = JSON.parse(JSON.stringify(v.game.state)); assert.ok(c.towns[T.id].stall);
  });
  test(`${T.id}: its water can be reached from the open sea`, () => {
    const h = harbourById[T.id], c = chartOf(h.lon, h.lat), p = toWorld(h.lon, h.lat), out = chain(c.id, 'home') ?? []; assert.ok(shoreDist(p.x, p.z) > 5, `${T.id} lies on land`); const helm = createHelm([], c), way = helm.to(p.x, p.z, p); assert.ok(way);
    if (out.length) assert.ok(crossings(out[0], c.id).some((q) => Number.isFinite(way.left(q.x, q.z))), 'no way to the next chart'); else assert.ok(Number.isFinite(way.left(...Object.values(toWorld(0.05, 51.5)))));
  });
}

test('the ways between the charts: every one can be entered, comes out in water, and leads back', () => {
  for (const p of PASSAGES.filter((q) => passageById[q.id])) for (const from of p.charts) {
    const c = crossings(p, from), to = p.charts.find((x) => x !== from); assert.ok(c.some((q) => shoreDist(q.x, q.z) > 6), `${p.id} from ${from}`); assert.ok(p.ask[from] && p.names[to]);
    for (const q of c) for (const h of [0, 1.57, 3.14, -1.57]) { const o = comeOut(p, q.x, q.z, h); assert.equal(chartAt(o.x).id, to); if (p.seam) assert.ok(!passageNear(o.x, o.z, o.heading, 60) || shoreDist(o.x, o.z) < 20, `${p.id}: she comes out on the line at ${Math.round(o.x)}, ${Math.round(o.z)}`); }
  }
  const a = toWorld(harbourById.london.lon, harbourById.london.lat); for (const T of TOWNS) { const h = harbourById[T.id], b = toWorld(h.lon, h.lat); assert.ok(Number.isFinite(voyageLength(a, b)), T.id); if (chartAt(b.x) !== chartAt(a.x)) assert.ok(passageById[firstLeg(a, b).passage]); }
  assert.equal(chain('home', 'indies'), null, 'nobody simply sails to the New World');
});

test('the town maps show plain words, never the own name of a house', () => {
  const dirs = ['../js/city/', '../js/game/data/towns/', '../js/gfx/'], plain = new Set(Object.values(WORDS)); let n = 0;
  for (const w of Object.values(BY_ICON)) assert.ok(WORDS[w], w);
  for (const d of dirs) for (const f of readdirSync(new URL(d, import.meta.url)).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(new URL(d + f, import.meta.url), 'utf8');
    for (const m of src.matchAll(/(?:(\w+): )?\[('(?:\\.|[^'\\])*'|"[^"]*"), '#[0-9a-f]{6}'(?:, '(\w+)')?(?:, '(\w+)')?\]/g)) {
      const [, id, name, icon, word] = m; if (name[1] === '#' || !icon && f !== 'textures.js') continue; n++;
      assert.ok(!word || WORDS[word], `${f}: "${word}" is not a key of WORDS`); assert.ok(plain.has(placeWord([name.slice(1, -1), '', icon, word], id)), `${f}: ${name} has no plain word`);
    }
  }
  assert.ok(n >= TOWNS.length * 5 + 24, `only ${n} signs were read`);
});

/** The monsoon sea: language and season make the way to India easy or hard, and never forbid it. Robots sail it, always with the best choice on the page. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { harbourById, toWorld, worldAt } from '../js/core/geo.js';
import { CROSSINGS } from '../js/game/data/crossings.js';
import { PILOTS, CALLS, TOWARDS } from '../js/game/data/monsoon.js';
import { ROUTES } from '../js/game/data/west.js';
import { SPEECH } from '../js/game/data/speech.js';
import { TUNE } from '../js/game/data/tuning.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { dayOf } from '../js/game/calendar.js';
import { seaRoad } from '../js/game/roads.js';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';

const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat);
/** Rowen in Africa or India, with a month, a pilot, and so much of every language. */
function ready(gate, { month = 3, pilot = null, words = 0, seed = 3 } = {}) {
  const c = CROSSINGS.find((x) => x.id === gate), t = rig(seed, { storage: memStore() }); setUp(t.game, POINTS.find((p) => p.id === (c.from === 'india' ? 'calicut' : 'malindi')));
  const s = t.game.state; s.day = s.life.day = s.flags.freshDay = s.flags.departDay = s.flags.outDay = dayOf(1590, month, 10); s.mode = 'sea'; for (const k of Object.keys(SPEECH)) if (k !== 'spanish') s.captain.speech[k] = words; s.monsoon.pilot = pilot; Object.assign(s.pos, toWorld(c.gate.lon, c.gate.lat)); t.panels.length = 0; return { t, s, from: c.from };
}
function sail(gate, route, o) {
  const { t, s, from } = ready(gate, o), day = s.day; t.game.openOcean(); let n = 0;
  while (t.panels.length) { assert.ok(++n < 400, 'it never ends'); const p = t.panels.shift(); assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify([p.title, p.text, p.choices?.map((c) => [c.label, c.hint])])), p.title); if (p.type === 'life') break; if (!p.choices) { p.done?.(); continue; }
    const list = p.choices.filter((c) => !c.disabled); assert.ok(list.length, `dead end: ${p.title}`); if (n === 1) { const go = list.find((c) => c.label.startsWith(route)); assert.ok(go, `${route} is not offered`); go.run(); continue; }
    const on = list.filter((c) => !/Turn back/i.test(c.label)); // when the crew have turned the ship round there is nothing else to press
    [...(on.length ? on : list)].sort((a, b) => (b.check?.p ?? 0.6) - (a.check?.p ?? 0.6))[0].run(); }
  return { ok: !s.life.ended && worldAt(s.pos.x).id !== from, days: s.day - day, dead: !!s.life.ended };
}
const many = (gate, route, o, n = 40) => { let ok = 0, days = 0; for (let i = 0; i < n; i++) { const r = sail(gate, route, { ...o, seed: i * 7 + 1 }); if (r.ok) { ok++; days += r.days; } } return { share: ok / n, days: days / Math.max(1, ok) }; };

test('the monsoon sea: easy with the right wind and a pilot, hard without, and never shut', () => {
  const out = {}; const run = (k, ...a) => { out[k] = many(...a); };
  run('best', 'indian', 'Straight', { month: 3, pilot: 'bakari', words: 13 }); run('mute', 'indian', 'Straight', { month: 3, pilot: 'bakari' }); run('alone', 'indian', 'Straight', { month: 3 }); run('liar', 'indian', 'Straight', { month: 3, pilot: 'juma' });
  run('against', 'indian', 'Straight', { month: 10 }); run('coast', 'indian', 'The long', { month: 10 }); run('storm', 'arabian', 'Straight', { month: 5 }); run('over', 'arabian', 'Straight', { month: 3, pilot: 'sulayma', words: 13 }); run('home', 'laccadive', 'Straight', { month: 0, pilot: 'koya', words: 13 }); run('gama', 'laccadive', 'Straight', { month: 8 }); run('coasthome', 'laccadive', 'The long', { month: 8 });
  console.log('  ' + Object.entries(out).map(([k, v]) => `${k} ${Math.round(v.share * 100)}% ${Math.round(v.days)}d`).join(', '));
  for (const k of ['best', 'over', 'home']) assert.ok(out[k].share >= 0.97, `${k} ${out[k].share}`); for (const k of Object.keys(out)) assert.ok(out[k].share >= 0.5, `${k} ${out[k].share}`);
  assert.ok(out.best.days < 30 && out.against.days > out.best.days * 1.6 && out.gama.days > out.home.days * 1.6); assert.ok(out.coast.share >= out.against.share); assert.ok(out.liar.days > out.best.days);
});
test('pilots: every bench has a true one, what he shouts gets clearer with the language, and a liar can be seen through', () => {
  for (const id of ['malindi', 'mombasa', 'kilwa', 'sofala', 'muscat', 'calicut', 'goa', 'colombo']) assert.ok(PILOTS.some((p) => p.kind !== 'false' && p.at.includes(id)), id);
  for (const p of PILOTS) { for (const k of Object.keys(CALLS)) assert.ok(CALLS[k][p.speech]?.length === 2, `${k} in ${p.speech}`); if (p.kind === 'false') assert.ok(p.lie); } for (const l of Object.values(TOWARDS)) assert.equal(l.length, 12);
  const says = (words, pilot = 'bakari') => ready('indian', { pilot, words }).t.game.G.pilotSays('left'); assert.match(says(0), /do not understand/); assert.match(says(3), /or else/); assert.match(says(13), /"Left", that means/); assert.match(says(13, 'juma'), /hoping to be right/);
  const { t, s } = ready('indian', { words: 0 }), G = t.game.G; s.mode = 'city'; Object.assign(s.pos, at('malindi')); s.towns.malindi = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; const gold = s.player.gold, day = s.day;
  t.game.openBuilding('pilots'); let p = t.panels.shift(); assert.ok(p.choices.length >= 4); p.choices[0].run(); p = t.panels.shift(); assert.ok(!p.choices.some((c) => /Take him on/.test(c.label)), 'hired without a word'); s.captain.speech.swahili = 13; t.panels.length = 0; t.game.openBuilding('pilots'); p = t.panels.shift(); p.choices[0].run(); p = t.panels.shift(); p.choices.find((c) => /Take him on/.test(c.label)).run(); assert.ok(G.pilot()); assert.ok(s.player.gold < gold);
  t.panels.length = 0; t.game.openBuilding('pilots'); t.panels.shift().choices.find((c) => /Stay for a month/.test(c.label)).run(); assert.ok(Math.abs(s.day - day - 30) < 1.5, `${s.day - day}`);
});
test('Africa is one sea from the desert to Arabia, and India is another map', () => {
  for (const [a, b] of [['elmina', 'muscat'], ['hoerikwa', 'malindi'], ['muscat', 'sofala']]) assert.ok(Number.isFinite(seaRoad(at(a), at(b))), `${a} ${b}`); assert.ok(seaRoad(at('malindi'), at('muscat')) > 14000, 'over the horn of Africa'); assert.ok(seaRoad(at('ribeira'), at('muscat')) > 55000, 'over the Sahara'); assert.equal(seaRoad(at('muscat'), at('goa')), Infinity);
  assert.equal(worldAt(at('muscat').x).id, 'africa'); assert.equal(worldAt(at('goa').x).id, 'india'); for (const r of Object.values(ROUTES)) assert.ok(r.legs.length);
});
test('a game saved on the old map of West Africa wakes up in the same water', () => {
  const box = memStore(), t = rig(3, { storage: box }); setUp(t.game, POINTS.find((p) => p.id === 'elmina')); const s = t.game.state; assert.equal(s.geo, 4); s.mode = 'sea'; Object.assign(s.pos, toWorld(-1.4, 4.6)); t.game.save(); const now = { ...s.pos };
  const key = [...box.m.keys()].find((k) => /"geo":4/.test(box.m.get(k))), old = JSON.parse(box.m.get(key)); old.geo = 2; old.pos.x += 18000; delete old.monsoon; box.setItem(key, JSON.stringify(old));   // until 1.10 the map lay 18000 further east
  const other = createGame({ bus: createBus(), storage: box }); assert.ok(other.load()); assert.ok(Math.hypot(other.state.pos.x - now.x, other.state.pos.z - now.z) < 1); assert.equal(other.state.geo, 4); assert.equal(other.state.monsoon.pilot, null);
});

test('every flag at sea has ships with names, and a language that somebody speaks', async () => {
  const { MERCHANT_FLAGS, SHIP_NAMES, REGIONS } = await import('../js/game/data/seas.js'), { SPEECH } = await import('../js/game/data/speech.js'), { ANTARCTICA } = await import('../js/game/data/seas/antarctica.js');
  for (const r of Object.keys(REGIONS)) if (!ANTARCTICA.regions[r]) for (const f of MERCHANT_FLAGS[r] || assert.fail(`${r} has no flags`)) assert.ok(SHIP_NAMES[f]?.length, `${r}: no ships under ${f}`);
  for (const f of ['zanj', 'arab', 'gujarat', 'malabar', 'chola']) assert.ok(Object.values(SPEECH).some((s) => s.flags?.includes(f)), `nobody speaks under ${f}`);
});

test('the game itself does not give away that season and pilot matter', async () => {
  const { CHAPTER, ROUTES, WORDS } = await import('../js/game/data/east.js'), told = [...Object.values(CHAPTER), ...Object.values(ROUTES).flatMap((r) => [r.name, r.hint]), WORDS.log.opened, WORDS.log.storyHome];
  for (const t of told) assert.doesNotMatch(t, /pilot|season|month|winter|summer|wind|weeks/i);
});

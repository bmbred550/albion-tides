/** South America on the map of America, and the knots that remember: solved as a player would, and told to Doña Inés Sisa in Lima. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { harbourById, toWorld, worldOf, chartOf } from '../js/core/geo.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';
import { PERU } from '../js/game/data/seas/peru.js';
import { TOWNS } from '../js/game/data/towns/index.js';
import { seaRoad } from '../js/game/roads.js';

const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat), HERE = ['panama', 'callao', 'buenosaires', 'rio', 'salvador'];
const put = (s, id) => { Object.assign(s.pos, at(id)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; };

test('the two oceans of South America meet at the bottom: a ship sails from Salvador to Lima and Panama without a gate', () => {
  for (const id of HERE) { const h = harbourById[id]; assert.equal(worldOf(h.lon, h.lat).name, 'America'); assert.equal(chartOf(h.lon, h.lat).id, 'peru'); assert.ok(TOWNS.some((t) => t.id === id)); }
  const L = ['havana', 'salvador', 'rio', 'buenosaires', 'callao', 'panama', 'acapulco'].map(at); for (let i = 1; i < L.length; i++) assert.ok(seaRoad(L[i - 1], L[i]) < 60000, `leg ${i}`);
});

test('the knots: from the Reader in Lima to the town above the bend and back', () => {
  const t = rig(12), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; put(s, 'callao'); t.panels.length = 0;
  for (const id of ['candelabra', 'chanchan']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { relics: 90, folk: 60 });
  const r = game.takeSeek('knotletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.sunknot, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'chanchan').ok); assert.ok(game.answerRiddle(id, 'candelabra').ok); t.drain();
  s.mode = 'sea'; const spot = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(spot).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('roadsong'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'sunknot');
  const D = SITES.sunknot, go = (...l) => { for (const n of l) { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); } }, touch = (k) => { const x = game.siteTouch(k); assert.ok(x, `${k} is not here`); return x; };
  go('meadow'); assert.match(game.siteMove('house').text, /First the water/); go('stair'); assert.match(game.siteMove('round').text, /counted/); assert.equal(touch('watercord').page, 'watercord'); for (const n of [1, 2, 3]) touch(`sluice${n}`); assert.ok(!touch('sluice4').solved); // from the top down is wrong
  for (const n of [3, 1, 4]) touch(`sluice${n}`); assert.ok(touch('sluice2').solved); assert.ok(v().done.water);
  go('meadow', 'post'); assert.equal(touch('shadow').page, 'noshadow'); assert.equal(touch('redcord').page, 'redcord'); go('meadow', 'house'); assert.equal(touch('greencord').page, 'greencord'); assert.equal(touch('mother').page, 'mothercord');
  const set = (n) => { for (const [k, d] of Object.entries({ hundreds: n / 100 | 0, tens: (n / 10 | 0) % 10, ones: n % 10 })) game.siteDial(k, d - v().dial[k]); }; set(127); assert.match(touch('tie').text, /yellow/); assert.ok(!v().done.total);
  go('meadow'); assert.equal(touch('yellowcord').page, 'yellowcord'); go('house'); set(190); assert.ok(!touch('tie').solved); // whoever overlooks the gap reads 70 for 7
  set(127); assert.ok(touch('tie').solved); go('stair', 'round'); assert.ok(!v().finished); touch('sun'); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.sunknot.found != null); t.drain();
  s.mode = 'city'; const gold = s.player.gold; game.taleReport('knots').run(); t.panels.shift().choices[2].run(); t.drain(); assert.ok(s.quests.done.includes('seek:knotletter')); assert.ok(s.player.gold > gold);
});

test('the answers stand in the notebook: three cords, read by the rule of the Reader, make a hundred and twenty-seven', () => {
  const P = PERU.pages, D = SITES.sunknot, N = { four: 4, five: 5, seven: 7 }, read = (k) => { const m = P[k].text; const tens = /middle there are (\w+) small/.exec(m), ones = /with (\w+) turns/.exec(m); return (tens ? N[tens[1]] * 10 : 0) + N[ones[1]]; };
  assert.deepEqual(['redcord', 'greencord', 'yellowcord'].map(read), [45, 7, 75]); const { hundreds, tens, ones } = D.answer; assert.equal(hundreds * 100 + tens * 10 + ones, 127); assert.match(P.noshadow.text, /red, then comes green, then yellow, one after another/);
  assert.match(P.watercord.text, /first a long knot with three turns\. On the second a knot like an eight\. On the third four turns, and on the fourth two/); assert.deepEqual(D.tune, [2, 0, 3, 1]);
});

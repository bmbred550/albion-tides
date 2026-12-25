/** North America on the map of America, and the night on which the snake comes down: solved as a player would, and told to Don Tomás in Veracruz. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { harbourById, toWorld, worldOf, chartOf } from '../js/core/geo.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';
import { NORUMBEGA } from '../js/game/data/seas/norumbega.js';
import { TOWNS } from '../js/game/data/towns/index.js';
import { seaRoad } from '../js/game/roads.js';

const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat), HERE = ['stjohns', 'tadoussac', 'croatoan', 'veracruz', 'acapulco'];
const put = (s, id) => { Object.assign(s.pos, at(id)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; };

test('America is one map: a ship sails from Havana to Newfoundland and Veracruz without a gate, and round the south to Acapulco', () => {
  for (const id of HERE) { const h = harbourById[id]; assert.equal(worldOf(h.lon, h.lat).name, 'America'); assert.equal(chartOf(h.lon, h.lat).id, 'norumbega'); assert.ok(TOWNS.some((t) => t.id === id)); }
  for (const id of HERE.slice(0, 4)) assert.ok(seaRoad(at('havana'), at(id)) < 24000, id); const round = seaRoad(at('havana'), at('acapulco')); assert.ok(round > 24000 && round < 100000, `the way round the Horn: ${round}`);
});

test('the snake: from the notary to the old town and back', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; put(s, 'veracruz'); t.panels.length = 0;
  for (const id of ['tulum', 'orizaba']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { relics: 90, globe: 60 });
  const r = game.takeSeek('snakeletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.snakeday, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'orizaba').ok); assert.ok(game.answerRiddle(id, 'tulum').ok); t.drain();
  s.mode = 'sea'; const spot = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(spot).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('cerritos'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'snakeday');
  const D = SITES.snakeday, go = (...l) => { for (const n of l) { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); } }, touch = (k) => { const x = game.siteTouch(k); assert.ok(x, `${k} is not here`); return x; };
  go('tower'); assert.match(game.siteMove('chamber').text, /called/); go('court', 'voices'); for (const k of ['conch', 'gourd', 'logdrum']) touch(k); assert.ok(!touch('hands').solved); // the gourd too early
  for (const k of ['conch', 'logdrum', 'gourd']) touch(k); assert.ok(touch('hands').solved); assert.ok(v().done.voices2);
  go('foot'); assert.equal(touch('steps').page, 'onestair'); assert.ok(!v().things.includes('light')); go('court', 'tower', 'chamber'); assert.equal(touch('window').page, 'shortestday'); touch('names'); assert.ok(r.quest.pages.includes('twentynames'));
  // from the mark in the window one stair further on: the days are counted out, as with the beans
  const name = (D.things.name.names.indexOf('Jaguar') + 91) % 20, number = (3 - 1 + 91) % 13; for (const [k, n] of Object.entries({ name, number })) game.siteDial(k, n - v().dial[k]); assert.deepEqual({ number, name }, D.answer); assert.match(touch('call').text, /With what are you counting/);
  go('tower', 'court', 'ring'); assert.equal(touch('whisper').page, 'whisper'); assert.equal(touch('beans').page, 'beans'); go('court', 'tower', 'chamber'); game.siteDial('name', 1); assert.match(touch('call').text, /family wrong/); game.siteDial('name', -1); assert.ok(touch('call').solved); assert.ok(!v().finished);
  go('tower', 'court', 'foot'); touch('light'); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.snakeday.found != null); t.drain();
  s.mode = 'city'; const gold = s.player.gold; game.taleReport('notary').run(); t.panels.shift().choices[2].run(); t.drain(); assert.ok(s.quests.done.includes('seek:snakeletter')); assert.ok(s.player.gold > gold);
});

test('the answers stand in the notebook', () => {
  const P = NORUMBEGA.pages, D = SITES.snakeday; assert.match(P.fourvoices2.text, /without bones[\s\S]*was a tree[\s\S]*own children[\s\S]*nothing alone/); assert.match(P.onestair.text, /Ninety-one steps[\s\S]*shortest day one goes up one stair\. Then he comes/); assert.match(P.shortestday.text, /3 Jaguar/);
  assert.deepEqual(P.twentynames.text.match(/Crocodile.*Lord/)[0].split(', '), D.things.name.names); assert.equal(D.things.number.names[D.answer.number], 'Three'); assert.equal(D.things.name.names[D.answer.name], 'Snake');
});

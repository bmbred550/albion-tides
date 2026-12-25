/** Northeast Asia on the map of Asia, and the room on Mount Toham: solved as a player would, and told to Madam Yun in Busan. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { harbourById, toWorld, worldOf, chartOf } from '../js/core/geo.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';
import { CATHAY } from '../js/game/data/seas/cathay.js';
import { TOWNS } from '../js/game/data/towns/index.js';
import { seaRoad } from '../js/game/roads.js';

const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat), HERE = ['macau', 'yuegang', 'naha', 'nagasaki', 'sakai', 'busan'];
const put = (s, id) => { Object.assign(s.pos, at(id)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; };

test('Asia is one map: a ship sails from Calicut and Malacca to China, Korea and Japan without a gate', () => {
  for (const id of HERE) { const h = harbourById[id]; assert.equal(worldOf(h.lon, h.lat).name, 'Asia'); assert.equal(chartOf(h.lon, h.lat).id, 'cathay'); assert.ok(TOWNS.some((t) => t.id === id)); for (const from of ['calicut', 'malacca']) assert.ok(seaRoad(at(from), at(id)) < 60000, `${from} to ${id}`); }
});

test('the flute: from London to the mountain, and Madam Yun hears of it', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; bus.on('site:enter', (d) => seen.push(d)); s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = 500; put(s, 'busan'); t.panels.length = 0;
  for (const id of ['jejudivers', 'openbuddha']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { folk: 60, globe: 60 });
  const r = game.takeSeek('fluteletter'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.calmflute, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'openbuddha').ok); assert.ok(game.answerRiddle(id, 'jejudivers').ok); t.drain();
  s.mode = 'sea'; const spot = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(spot).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('kingsrock'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.equal(seen.at(-1).id, 'calmflute');
  const D = SITES.calmflute, go = (...l) => { for (const n of l) { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); } }, touch = (k) => { const x = game.siteTouch(k); assert.ok(x, `${k} is not here`); return x; };
  assert.ok(!game.siteMove('hall').ok); go('drums'); touch('bell'); touch('drum'); go('gongs'); touch('fish'); assert.ok(!touch('cloud').solved); // the bell too early
  go('drums'); touch('drum'); go('gongs'); touch('fish'); touch('cloud'); go('drums'); assert.ok(touch('bell').solved); assert.ok(v().open.hall);
  go('court', 'ledge'); touch('beasts'); assert.ok(r.quest.pages.includes('twelvebeasts')); assert.ok(!touch('blow').solved, 'half a flute makes no sound'); go('court', 'hall'); assert.equal(touch('nightline').page, 'nightline'); go('round', 'side', 'behind'); assert.equal(touch('otherhalf').page, 'otherhalf');
  go('side', 'round', 'hall', 'court', 'ledge'); assert.ok(!touch('blow').solved); for (const k of ['way', 'height']) game.siteDial(k, D.answer[k] - v().dial[k]); assert.ok(touch('blow').solved); assert.ok(!v().finished);
  go('court', 'hall', 'round'); touch('light'); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.calmflute.found != null); t.drain();
  s.mode = 'city'; const gold = s.player.gold; game.taleReport('kiwa').run(); t.panels.shift().choices[2].run(); t.drain(); assert.ok(s.quests.done.includes('seek:fluteletter')); assert.ok(s.player.gold > gold);
});

test('the answers stand in the notebook', () => {
  const P = CATHAY.pages; assert.match(P.fourvoices.text, /have a coat[\s\S]*never been dry[\s\S]*no floor[\s\S]*no morning/); assert.match(P.nightline.text, /two by day, and one by night[\s\S]*one the longest[\s\S]*morning after/); assert.match(P.twelvebeasts.text, /^Rat, ox, tiger, rabbit, dragon/); assert.equal(SITES.calmflute.things.way.names[SITES.calmflute.answer.way], 'To the dragon'); assert.equal(SITES.calmflute.things.height.names[SITES.calmflute.answer.height], 'After the longest night');
});

/** The Black Sea: the way in and its castle, the Ram's Coat solved as a player would, and the stories of its four towns. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig } from './helpers.mjs';
import { WORLDS, harbourById, toWorld } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { BLACK } from '../js/game/data/seas/black.js';
import { TALES } from '../js/game/data/tales.js';
import { seaRoad } from '../js/game/roads.js';
import { BOSPHORUS } from '../tools/coast-black.mjs';

for (const w of Object.values(WORLDS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${w.coast}`, import.meta.url))), w.id);
const town = (id, { gold = 3000, seed = 5, rng = 0.5 } = {}) => { const t = rig(seed), s = t.game.state, h = harbourById[id]; t.game.G.rng = () => rng; s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = gold; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; t.panels.length = 0; return t; };
const press = (t, re) => { const p = t.panels.at(-1), c = p.choices.find((x) => re.test(x.label)); assert.ok(c && !c.disabled, `${re} in ${p.title}: ${p.choices.map((x) => x.label)}`); t.panels.length = 0; c.run(); return t.panels.at(-1); };
const go = (t, id) => { t.panels.length = 0; t.game.openBuilding(id); return t.panels.at(-1); };
const has = (t, re) => t.panels.at(-1).choices.some((c) => re.test(c.label) && !c.disabled);

test('the Bosphorus is open water from Constantinople to the Black Sea, and the roads lead through it', () => {
  for (const [lon, lat] of BOSPHORUS) { const p = toWorld(lon, lat); assert.ok(shoreDist(p.x, p.z) > 11, `${lon}, ${lat} is too narrow`); }
  const at = (id) => toWorld(harbourById[id].lon, harbourById[id].lat); for (const id of ['varna', 'sinope', 'trebizond', 'caffa']) { const d = seaRoad(at('constantinople'), at(id)); assert.ok(Number.isFinite(d) && d > 100, id); assert.ok(seaRoad(at('london'), at(id)) > d, id); }
});

test('the castle speaks once, every way leads on, and the paper from Yusuf Aga opens it', () => {
  for (let way = 0; way < 4; way++) for (const rng of [0.02, 0.98]) { const t = town('varna', { rng }), s = t.game.state, G = t.game.G; s.mode = 'sea'; assert.ok(G.hailCastle('mouth')); const p = t.panels.at(-1), open = p.choices.filter((c) => !c.disabled); assert.equal(open.length, 4); t.panels.length = 0; open[way].run(); t.drain(); assert.ok(s.flags.blackpass); assert.ok(!G.hailCastle('mouth')); }
  const t = town('constantinople'), G = t.game.G, gold = t.game.state.player.gold; go(t, 'iskele'); press(t, /leave to sail into the Black Sea/); assert.ok(G.hasTool('firman')); assert.equal(gold - t.game.state.player.gold, 120); go(t, 'iskele'); assert.ok(!has(t, /leave to sail/));
  t.game.state.mode = 'sea'; assert.ok(G.hailCastle('mouth')); assert.equal(t.panels.at(-1).choices.length, 5); assert.ok(!t.game.G.hailCastle('lions'));
});

test('the ram\'s coat: from the boy\'s copy-book to the wall behind the door, and home again', () => {
  const t = rig(11), { game } = t, s = game.state, G = game.G; assert.ok(!game.seekOffers().some((o) => o.id === 'ramscoat' && !o.locked)); for (const id of ['rocks', 'phasis', 'ares']) { s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { folk: 40, relics: 40 });
  const r = game.takeSeek('ramscoat'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.fleece, D = BLACK.sites.sataplia; t.drain(); assert.ok(!game.answerRiddle(id, 'phasis').ok); assert.ok(game.answerRiddle(id, 'rocks').ok); t.drain();
  s.mode = 'sea'; const at = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(at).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('oar'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding(T.steps[3].place); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run();
  const walk = (n) => { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); }, v = () => game.siteView();
  walk('hall'); assert.equal(game.siteTouch('rule').page, 'guestrule'); assert.equal(game.siteTouch('timon').page, 'smithsprings'); assert.ok(!game.siteMove('trail').ok); walk('spouts');
  for (const k of ['goat', 'vine', 'olive']) game.siteTouch(k); assert.ok(!game.siteTouch('sisters').solved); for (const k of ['sisters', 'olive', 'vine']) game.siteTouch(k); assert.ok(game.siteTouch('goat').solved);
  walk('hall'); walk('trail'); game.siteTouch('feet'); walk('door'); game.siteTouch('jaw'); assert.ok(!game.siteMove('chamber').ok); walk('trail'); assert.ok(game.siteTouch('bronze').solved); walk('door');
  game.siteTouch('jaw'); assert.ok(!v().open.chamber); game.siteDial('toes', D.things.toes.names.indexOf('III') - v().dial.toes); game.siteDial('paces', D.things.paces.names.indexOf('IIIIIII') - v().dial.paces); assert.ok(game.siteTouch('jaw').solved);
  walk('chamber'); assert.ok(game.siteTouch('coat').solved); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.fleece.found != null); t.drain(); game.taleReport('library').run(); t.panels.shift().choices[0].run(); t.drain(); assert.ok(s.quests.done.includes('seek:ramscoat'));
});

test('Caffa: four people are set free, the wells give their words, and Oksana finds her grandfather in Varna', () => {
  const t = town('caffa'), G = t.game.G, s = t.game.state, w = s.towns.caffa, gold = s.player.gold;
  for (let i = 0; i < 4; i++) { go(t, 'gate'); press(t, /^Pay for/); } assert.equal(w.freed, 4); assert.ok(w.oksana); assert.equal(gold - s.player.gold, 80 + 120 + 150 + 30); go(t, 'gate'); assert.ok(!has(t, /^Pay for|old drain/));
  const words = ['Turkish', 'Greek', 'Armenian', 'Genoese', 'Slavonic', 'Circassian', 'Hebrew']; go(t, 'wells'); press(t, /water/); press(t, /Genoese/); assert.ok(!w.words); go(t, 'wells'); assert.ok(!has(t, /water/)); s.day += 1;
  for (const x of words) { go(t, 'wells'); press(t, /water|Go on to well/); press(t, new RegExp(`^${x}$`)); } assert.equal(w.words, 7); assert.ok(G.hasTool('sevenbeads'));
  const v = town('varna'); go(v, 'bath'); assert.ok(!has(v, /who is singing/)); v.game.state.towns.caffa = { oksana: 1 }; go(v, 'bath'); press(v, /who is singing/); assert.ok(v.game.state.towns.varna.oksana);
});

test('Caffa: the old drain works once, or shuts the Gate for ten days', () => {
  for (const [rng, ok] of [[0.02, true], [0.98, false]]) { const t = town('caffa', { rng }), s = t.game.state, w = s.towns.caffa; go(t, 'gate'); press(t, /old drain/); t.drain(); assert.equal(!!w.freed, ok); go(t, 'gate'); assert.ok(!has(t, /old drain/)); assert.equal(has(t, /^Pay for/), ok); if (!ok) { s.day += 11; go(t, 'gate'); assert.ok(has(t, /^Pay for/)); } }
});

test('the gifts of Varna, Sinope and Trebizond can be won', () => {
  let t = town('varna', { rng: 0.02 }); for (let i = 0; i < 3; i++) { go(t, 'bath'); press(t, /Tell him a story/); t.game.state.day += 1; } go(t, 'bath'); press(t, /Smoke his pipe/); t.drain(); assert.ok(t.game.G.hasTool('bulava'));
  t = town('trebizond', { rng: 0.02 }); go(t, 'honey'); press(t, /which hill/); go(t, 'honey'); press(t, /red thread/); t.drain(); assert.ok(t.game.state.towns.trebizond.mad); go(t, 'garden'); press(t, /join the ring/); press(t, /shoulders/); t.drain(); assert.ok(t.game.G.hasTool('hazelcharm'));
  t = town('sinope'); for (let i = 0; i < 40 && !t.game.G.hasTool('dogstar'); i++) { go(t, 'barrel'); const p = t.panels.at(-1), c = p.choices.filter((x) => !x.disabled); t.panels.length = 0; c[0].run(); if (t.panels.at(-1)?.choices?.length > 1) { const q = t.panels.at(-1).choices; t.panels.length = 0; q[i % q.length].run(); } t.drain(); t.game.state.day += 1; } assert.ok(t.game.G.hasTool('dogstar'));
});

/** The Middle Sea: the Sunken Palace solved as a player would, the towns' own stories, and a way to every place from the Pillars of Hercules. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig } from './helpers.mjs';
import { CHARTS, harbourById, toWorld } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { MED } from '../js/game/data/seas/med.js';
import { SITES } from '../js/game/data/sites.js';
import { TALES } from '../js/game/data/tales.js';

for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
const town = (id, gold = 2000, seed = 5) => { const t = rig(seed), s = t.game.state, h = harbourById[id]; s.story.step = 6; s.captain.past = 'fisher'; s.pending = []; s.mode = 'city'; s.player.gold = gold; Object.assign(s.pos, toWorld(h.lon, h.lat)); s.towns[id] = { ashore: 1, left: s.day, stall: null, played: -99, read: 0 }; t.panels.length = 0; return t; };
const press = (t, re) => { const p = t.panels.at(-1), c = p.choices.find((x) => re.test(x.label)); assert.ok(c && !c.disabled, `${re} in ${p.title}: ${p.choices.map((x) => x.label)}`); t.panels.length = 0; c.run(); return t.panels.at(-1); };

test('fish from the cellar: from the clerk\'s letter to the face, and home again', () => {
  const t = rig(11), { game, bus } = t, s = game.state, G = game.G, seen = []; for (const n of ['site', 'site:enter', 'site:leave']) bus.on(n, (d) => seen.push([n, d]));
  assert.ok(!game.seekOffers().some((o) => o.id === 'carp' && !o.locked)); for (const id of ['olympia', 'andromeda']) { if (id === 'olympia') s.secrets[id] = { clues: 3, found: 1 }; else s.discoveries[id] = 1; s.ident[id] = 2; } Object.assign(s.captain.study, { relics: 40, globe: 40 });
  const r = game.takeSeek('carp'); assert.ok(r.ok, r.msg); const id = r.quest.id, T = TALES.sunken, v = () => game.siteView(); t.drain(); assert.ok(!game.answerRiddle(id, 'olympia').ok); assert.ok(game.answerRiddle(id, 'andromeda').ok); t.drain();
  s.mode = 'sea'; const at = toWorld(T.steps[1].lon, T.steps[1].lat); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(at).find((x) => x.id === `tale:${id}`); assert.ok(o); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('gilles'));
  assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok); t.drain(); game.openLanding('stablegate'); t.panels.shift().choices.find((c) => c.label === T.steps[3].hook).run(); assert.deepEqual(seen.at(-1), ['site:enter', { id: 'sunken', quest: id }]);
  const D = SITES.sunken, go = (n) => { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); }, chain = (n) => game.siteTouch(['sun', 'stag', 'eagle', 'lion', 'lamp'][n]);
  go('hole'); assert.equal(game.siteTouch('grandmother').page, 'grandmother'); go('middle'); go('weep'); assert.ok(!game.siteMove('heads').ok); assert.equal(game.siteTouch('marks').page, 'marks'); go('middle'); go('chains');
  chain(3); chain(4); assert.match(chain(0).text, /run up again/); chain(0); chain(1); assert.ok(chain(2).solved); assert.ok(v().open.heads); go('middle'); go('weep'); go('heads'); go('door'); assert.match(game.siteTouch('turn').text, /forearm/); assert.ok(!game.siteMove('chamber').ok);
  go('heads'); assert.ok(game.siteTouch('crank').solved); go('door'); assert.match(game.siteTouch('turn').text, /not the row/); game.siteDial('row', D.things.row.names.indexOf('Δ') - v().dial.row); assert.match(game.siteTouch('turn').text, /row is right/); game.siteDial('place', D.things.place.names.indexOf('ΚΓ') - v().dial.place); assert.ok(game.siteTouch('turn').solved);
  assert.ok(!v().finished); go('chamber'); assert.ok(game.siteTouch('face').solved); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.sunken.found != null); t.drain(); s.mode = 'city'; Object.assign(s.pos, { x: 0, z: 0 }); assert.match(game.objective().text, /Dr Bewick/);
  game.taleReport('library').run(); t.panels.shift().choices[0].run(); t.drain(); assert.ok(s.quests.done.includes('seek:carp'));
});

test('the gifts of the four towns can all be won, and each is given once', () => {
  let t = town('venice'), G = t.game.G; t.game.openBuilding('vetri'); press(t, /Two glasses/); let p = press(t, /full one in front, and a full one/); assert.ok(!G.hasTool('twinglass')); press(t, /Go on/); press(t, /Two glasses/); press(t, /full one in front, and a hollow/); assert.ok(G.hasTool('twinglass')); assert.ok(G.fx('sight') > 0.07);
  t.panels.length = 0; t.game.openBuilding('bocca'); press(t, /paper sticking/); press(t, /eat it/); t.panels.length = 0; t.game.openBuilding('bocca'); assert.ok(!t.panels[0].choices.some((c) => /paper/.test(c.label)));
  for (const [i, id] of ['colossus', 'mausoleum', 'ephesus', 'olympia', 'alexlight', 'pyramids'].entries()) { t.game.state.secrets[id] = { clues: 3, found: 1 }; if (i % 2) { t.panels.length = 0; t.game.openBuilding('marciana'); p = press(t, /list of the Seven/); assert.match(p.title, /of the Seven/); } } assert.ok(G.hasTool('philokey'));
  t = town('constantinople'); G = t.game.G; t.game.openBuilding('elci'); press(t, /safe-conduct/); assert.ok(t.game.state.towns.constantinople.letter); Object.assign(t.game.state.captain.study, { globe: 40 }); for (let i = 0; i < 40 && !G.hasTool('brassarc'); i++) { t.panels.length = 0; t.game.state.day += 2; t.game.openBuilding('rasat'); press(t, /brass arc/); t.drain(); } assert.ok(G.hasTool('brassarc'));
  t = town('algiers'); G = t.game.G; t.game.state.towns.constantinople = { ashore: 1, left: 0, stall: null, played: -99, read: 0, letter: 1 }; t.game.openBuilding('jenina'); press(t, /Hand him the letter/); assert.ok(G.hasTool('conduct')); for (let i = 0; i < 5; i++) { t.panels.length = 0; t.game.openBuilding('bagno'); press(t, /^Pay for/); } assert.ok(G.hasTool('prayers'));
  const w = toWorld(4, 38.3); t.game.state.mode = 'sea'; Object.assign(t.game.state.pos, w); let npc; for (let i = 0; i < 400 && npc?.kind !== 'pirate'; i++) { G.rt.pirates = []; G.rt.pirateDay = -9; let k = (i * 7919 % 1000) / 1000; npc = t.game.spawnNpc(() => (k = (k * 16807 + 0.137) % 1), w); } assert.equal(npc.kind, 'pirate'); if (npc.flag === 'algiers') { t.panels.length = 0; t.game.challenged(npc); press(t, /left half/); assert.equal(npc.hostile, false); }
});

test('a ship can come from the Pillars of Hercules to every find, landing and harbour', () => {
  const S = 12, start = toWorld(-6.6, 36.0), key = (i, j) => i * 100000 + j, seen = new Set([key(0, 0)]), list = [[0, 0]], B = CHARTS.med.bounds; assert.ok(B);
  const wet = (x, z) => shoreDist(x, z) > 7; for (let n = 0; n < list.length && n < 400000; n++) { const [i, j] = list[n]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, k = key(I, J); if (seen.has(k) || Math.abs(J) > 420 || I < -60 || I > 1100 || !wet(start.x + I * S, start.z + J * S)) continue; seen.add(k); list.push([I, J]); } }
  const near = (lon, lat, r) => { const w = toWorld(lon, lat), i0 = Math.round((w.x - start.x) / S), j0 = Math.round((w.z - start.z) / S), n = Math.ceil(r / S); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * S <= r && seen.has(key(i0 + i, j0 + j))) return true; return false; };
  const lost = []; for (const x of [...MED.sights, ...MED.relics.filter((r) => !r.quest)]) if (!near(x.lon, x.lat, (x.radius || 45) + 12)) lost.push(x.id); for (const l of MED.landings) if (!near(l.lon, l.lat, 60)) lost.push(l.id); for (const h of CHARTS.med.harbours || []) if (!near(h.lon, h.lat, 45)) lost.push(h.id); for (const f of MED.fishing) if (!near(f.lon, f.lat, 50)) lost.push(f.id || f.lon); for (const w of MED.wildlife) for (const h of w.haunts || []) if (!near(h.lon ?? h[0], h.lat ?? h[1], (h.radius || 60) + 20)) lost.push(w.id);
  assert.deepEqual(lost, []);
});

test('Livorno: two answers for Galileo, three rowers set free, and a boy in Algiers who hears of it', () => {
  const t = town('livorno'), G = t.game.G, s = t.game.state, w = s.towns.livorno, go = (id) => { t.panels.length = 0; t.game.openBuilding(id); };
  go('professor'); press(t, /iron balls/); press(t, /Both together/); assert.equal(w.fall, 1);
  go('professor'); press(t, /look at the lamp/); press(t, /wide swing takes longer/); assert.ok(!w.lamp && !G.hasTool('pulsestring')); go('professor'); assert.ok(t.panels.at(-1).choices.find((c) => /look at the lamp/.test(c.label)).disabled);
  s.day += 1; go('professor'); press(t, /look at the lamp/); press(t, /same time/); assert.ok(w.lamp && G.hasTool('pulsestring'));
  const gold = s.player.gold; for (let i = 0; i < 3; i++) { go('fortress'); press(t, /^Pay for/); } assert.equal(w.freed, 3); assert.equal(gold - s.player.gold, 70 + 120 + 70); go('fortress'); assert.ok(!t.panels.at(-1).choices.some((c) => /^Pay for/.test(c.label)));
  const a = town('algiers'), A = a.game.G; a.game.talkTo?.('yunes'); assert.ok(!a.panels.some((p) => p.choices?.some((c) => /with the socks/.test(c.label)))); a.game.state.towns.livorno = { freed: 3 };
  a.panels.length = 0; (a.game.talkTo ?? a.game.talk)('yunes'); press(a, /with the socks/); assert.ok(a.game.state.towns.algiers.father && A.hasTool('conduct'));
});

test('Ragusa: three cases, one a day, whatever is decided; and a tree that takes its time', () => {
  for (let way = 0; way < 3; way++) {
    const t = town('ragusa'), G = t.game.G, s = t.game.state, go = (id) => { t.panels.length = 0; t.game.openBuilding(id); };
    for (let i = 0; i < 3; i++) { go('rector'); press(t, /^Sit beside him/); const p = t.panels.at(-1); t.panels.length = 0; p.choices[way].run(); assert.equal(s.towns.ragusa.cases, i + 1); go('rector'); if (i < 2) assert.ok(t.panels.at(-1).choices.find((c) => /^Sit beside him/.test(c.label)).disabled); s.day += 1; }
    assert.ok(G.hasTool('libertas'));
    go('boat'); press(t, /Plant something/); press(t, /acorn/); go('boat'); press(t, /Look at your slate/); assert.ok(!s.towns.ragusa.green); s.day += 61; go('boat'); press(t, /Look at your slate/); assert.ok(s.towns.ragusa.green); go('boat'); press(t, /Sit beside your oak/);
  }
});

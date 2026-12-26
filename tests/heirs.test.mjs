/** After the last page: who can go on, what passes on, growing up, and the next last page. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { createGame, repairState } from '../js/game/game.js';
import { TUNE } from '../js/game/data/tuning.js';
import { girlById } from '../js/game/data/hearts.js';

const start = (id = 'heir') => { const t = rig(3, { storage: memStore() }); setUp(t.game, POINTS.find((x) => x.id === id)); t.panels.length = 0; return t; };
const die = (t) => { t.game.die('storm'); t.panels.length = 0; return t.game.state; };

test('a captain without a party has nobody to pass the ship to', () => {
  const t = rig(1); t.game.die('test'); assert.deepEqual(t.game.heirs(), []); assert.equal(t.game.succeed('ingrid').ok, false);
});
test('nobody takes over while the captain lives', () => { const t = start(); assert.deepEqual(t.game.heirs(), []); assert.equal(t.game.succeed('ingrid').ok, false); });

test('a companion takes the ship, the Rutter and a part of the money, and is somebody else', () => {
  const t = start(), G = t.game.G, s0 = t.game.state, before = { ship: s0.ship.classId, found: Object.keys(s0.discoveries).length, gold: s0.player.gold + s0.bank.deposit, fame: s0.player.fame, name: s0.player.name, day: s0.day }; s0.honours.won.lives = 5;
  const s = die(t), list = t.game.heirs(); assert.ok(list.length >= 2 && list.every((x) => x.name && x.person && x.gold > 0 && x.gold < before.gold));
  assert.ok(t.game.succeed('ingrid').ok); assert.equal(s.player.name, 'Ingrid Skaar'); assert.equal(s.life.ended, null); assert.equal(s.day, before.day);
  assert.equal(s.ship.classId, before.ship); assert.equal(Object.keys(s.discoveries).length, before.found); assert.ok(s.player.gold + s.bank.deposit < before.gold); assert.ok(s.player.fame < before.fame);
  assert.equal(G.age(), list.find((x) => x.id === 'ingrid').age); assert.ok(G.language('danish').level >= 4); assert.ok(!s.party.crew.some((m) => m.id === 'ingrid') && s.party.crew.length === list.length - 1);
  assert.equal(s.honours.won.lives, undefined); assert.ok(s.honours.line.includes('lives')); G.checkHonours(true); assert.equal(s.honours.won.lives, undefined);
  assert.equal(t.game.pastLives()[0].heir, 'Ingrid Skaar'); assert.equal(t.game.partyInfo().gone.length, 0);
  assert.ok(t.game.captainInfo().pastName === 'Cliff climber');
  t.game.resume(); assert.equal(t.panels[0].title, 'Captain Ingrid Skaar'); t.drain(); assert.equal(s.line.fresh, 0);
});

test('the heir\'s own last page tells of the heir only, and can pass the ship on again', () => {
  const t = start(), s = die(t); t.game.succeed('ingrid'); s.day += 12; s.life.day = Math.floor(s.day); s.discoveries.beachy = s.day; s.flags.voyages++;
  const r = t.game.die('storm'), stat = Object.fromEntries(r.stats); assert.match(r.words, /cliff climber/); assert.match(r.words, /The ship came from Rowen/); assert.equal(stat['Drawn in this life'], 1); assert.ok(stat.Voyages <= 2); assert.equal(r.after, 'Rowen');
  assert.ok(r.years.every((y) => y.items.every((x) => !/Rowen died/.test(x.text)))); const id = t.game.heirs()[0].id; assert.ok(t.game.succeed(id).ok); assert.equal(s.line.past.length, 2); assert.ok(!t.game.heirs().length);
});

test('it is saved: the choice after a reload, and the new captain', () => {
  const store = memStore(), t = rig(3, { storage: store }); setUp(t.game, POINTS.find((x) => x.id === 'heir')); die(t);
  const g = createGame({ storage: store, bus: t.bus }); assert.ok(g.peekSave().heirs > 0); g.load(); assert.ok(g.heirs().length); assert.ok(g.succeed('ingrid').ok);
  const g2 = createGame({ storage: store, bus: t.bus }); assert.equal(g2.peekSave().ended, null); g2.load(); assert.equal(g2.state.player.name, 'Ingrid Skaar'); assert.equal(g2.state.line.past[0].name, 'Rowen'); assert.equal(g2.state.line.fresh, 1);
});

test('somebody too young grows up first, in London, and the others do not wait', () => {
  const t = start(), s = t.game.state; s.party.crew.push({ id: 'pip', post: null, joined: s.day - 9, days: 9, hp: 8 }); const day = s.day; die(t); const p = t.game.heirs().find((x) => x.id === 'pip'); assert.ok(p.years >= 3);
  assert.ok(t.game.succeed('pip').ok); assert.ok(t.game.G.age() === TUNE.heirs.age); assert.ok(s.day - day > 1000); assert.equal(s.mode, 'city'); assert.equal(t.game.G.port(), 'london'); assert.equal(s.party.crew.length, 0); assert.ok(!s.life.dying && !s.life.ill);
  t.game.resume(); t.drain();
});

test('the House stays in the family, and a companion does not get it', () => {
  for (const bond of [null, 'child']) { const t = start(), s = t.game.state; s.patrons.house = { name: 'House of Rowen', field: 'azure', charge: 'ship', day: 1, kin: [], seat: null, barony: null }; if (bond) Object.assign(s.party.crew[0], { bond }); const id = s.party.crew[0].id, gold = s.player.gold + s.bank.deposit; die(t); if (bond) assert.equal(t.game.heirs()[0].id, id); t.game.succeed(id); assert.equal(!!s.patrons.house, !!bond); assert.equal(s.player.gold + s.bank.deposit === gold, !!bond); }
});

test('a captain lost in the middle of the ocean: the heir finishes the crossing', () => {
  const t = start('west-horn'), s = t.game.state; s.party.crew.push({ id: 'ingrid', post: null, joined: s.day, days: 0, hp: 8 }); s.west.voyage = { route: 'north', leg: 0, told: false, at: 'leg', scene: null, left: 0, used: [], tries: 0, from: s.day };
  die(t); t.game.succeed('ingrid'); assert.ok(s.pending.some((p) => p.type === 'west')); t.game.resume(); assert.ok(t.panels.length >= 2);
});

const tieOf = (t) => Object.fromEntries(t.game.partyInfo().crew.map((c) => [c.id, c.tie]));
const back = (t) => JSON.parse(JSON.stringify(t.game.state));
test('the wife takes over: the children are hers, and nobody calls her married to herself', () => {
  const t = start('heirs'), s = die(t), list = t.game.heirs(); assert.deepEqual(list.map((x) => x.id), ['child1', 'child2', 'child3', 'casilda', 'ingrid']); const w = list[3]; assert.equal(w.bond, 'wife'); assert.equal(w.years, 0); assert.equal(w.gold, s.player.gold + s.bank.deposit);
  assert.ok(t.game.succeed('casilda').ok); assert.equal(s.player.name, 'Casilda Vela'); assert.equal(s.mode, 'sea'); assert.equal(t.game.captainInfo().pastName, 'Widow of Rowen');
  assert.deepEqual(tieOf(t), { ingrid: null, child1: 'Your daughter', child2: 'Your son', child3: 'Your daughter' }); assert.equal(t.game.G.family().children.length, 3); assert.equal(t.game.G.family().wife, null);
  const r = t.game.die('storm'); assert.match(r.words, /^Casilda Vela, widow of Rowen, was born/); assert.match(r.words, /were born aboard/); assert.equal(t.game.heirs()[0].bond, 'child');
});
test('a small child takes over: the years pass until sixteen, the family waits and the companion does not', () => {
  const t = start('heirs'), s = die(t), G = t.game.G, year = s.day, c = t.game.heirs().find((x) => x.id === 'child3'); assert.ok(c.years >= 12 && c.years <= 14);
  assert.ok(t.game.succeed('child3').ok); assert.equal(G.age(), 16); assert.ok(s.day - year > 12 * 365); assert.equal(s.mode, 'city'); assert.ok(Object.values(s.captain.skills).some((n) => n > 0));
  assert.deepEqual(tieOf(t), { casilda: 'Your mother', child1: 'Your sister', child2: 'Your brother' }); assert.equal(t.game.partyInfo().crew.find((x) => x.id === 'casilda').role, 'Widow of Rowen'); assert.equal(G.family().children.length, 0);
  t.game.resume(); assert.match(t.panels[0].title, /^Captain /); t.drain(); t.panels.length = 0; s.day += 30; s.life.day = Math.floor(s.day); G.flushEdge(); assert.ok(!t.panels.some((p) => / is \d+$/.test(p.title || '')), 'a grown brother is taught like a child');
  assert.equal(repairState(back(t)).party.people.casilda.kin, 'parent');
});
test('the next heir but one: brothers stay brothers, and everybody else is of the family', () => {
  const t = start('heirs'), s = die(t); t.game.succeed('child1'); t.game.die('storm'); const h = t.game.heirs(); assert.ok(h.every((x) => x.id === 'ingrid' || x.gold === s.player.gold + s.bank.deposit)); assert.equal(h.find((x) => x.id === 'child2').tie, 'Your brother');
  t.game.succeed('casilda'); assert.deepEqual(tieOf(t), { ingrid: null, child2: 'Your son', child3: 'Your daughter' }); t.game.die('storm'); t.game.succeed('child2'); assert.deepEqual(tieOf(t), { child3: 'Your sister' });
});
test('a companion takes over from a family: they stay, and are the last captain\'s', () => {
  const t = start('heirs'); die(t); t.game.succeed('ingrid'); assert.ok(Object.values(tieOf(t)).every((x) => x === 'The last captain\'s family')); assert.equal(t.game.G.family().children.length, 0);
});
test('whoever is aboard, or was married to an earlier captain, does not stand behind the bar as well', () => {
  const t = start('heirs'), s = die(t), G = t.game.G; t.game.succeed('child1'); s.story.step = 9; const g = girlById.casilda, port = G.port; s.mode = 'city'; G.port = () => g.town; try { assert.equal(G.girlDoor(g.house), null); s.party.crew = s.party.crew.filter((m) => m.id !== 'casilda'); assert.equal(G.girlDoor(g.house), null); delete s.party.people.casilda; assert.ok(G.girlDoor(g.house)); } finally { G.port = port; }
});

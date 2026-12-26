/** After the last page: who can go on, what passes on, growing up, and the next last page. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp } from '../js/game/rowen.js';
import { createGame } from '../js/game/game.js';
import { TUNE } from '../js/game/data/tuning.js';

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
  for (const bond of [null, 'child']) { const t = start(), s = t.game.state; s.patrons.house = { name: 'House of Rowen', field: 'azure', charge: 'ship', day: 1, kin: [], seat: null, barony: null }; if (bond) Object.assign(s.party.crew[0], { bond, born: s.day - 18 * 365.25 }); const id = s.party.crew[0].id, gold = s.player.gold + s.bank.deposit; die(t); if (bond) assert.equal(t.game.heirs()[0].id, id); t.game.succeed(id); assert.equal(!!s.patrons.house, !!bond); assert.equal(s.player.gold + s.bank.deposit === gold, !!bond); if (bond) assert.equal(t.game.G.age(), 18); }
});

test('a captain lost in the middle of the ocean: the heir finishes the crossing', () => {
  const t = start('west-horn'), s = t.game.state; s.party.crew.push({ id: 'ingrid', post: null, joined: s.day, days: 0, hp: 8 }); s.west.voyage = { route: 'north', leg: 0, told: false, at: 'leg', scene: null, left: 0, used: [], tries: 0, from: s.day };
  die(t); t.game.succeed('ingrid'); assert.ok(s.pending.some((p) => p.type === 'west')); t.game.resume(); assert.ok(t.panels.length >= 2);
});

/** The systems of the game know of one another: what one of them changes, the others notice. Add a line here with every new system. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { POINTS } from '../js/game/data/rowen.js';
import { setUp, change, CHANGES } from '../js/game/rowen.js';
import { FAR } from '../js/game/data/life.js';
import { PATRON_OF } from '../js/game/data/nations.js';
import { patronById } from '../js/game/data/patrons.js';
import { entryById, sideOf } from '../js/game/discoveries.js';
import { WORLDS, harbourById, toWorld } from '../js/core/geo.js';
import { TUNE } from '../js/game/data/tuning.js';

const at = (P = {}) => { const storage = memStore(), t = rig(4, { storage }), told = []; t.bus.on('honour', (d) => told.push(...d.list.map((x) => x.id))); setUp(t.game, { id: 'x', title: 'x', tests: 'x', at: 'city', levels: 9, skills: 5, study: 9, gold: 9000, ship: 'barque', ...P }); t.panels.length = 0; return { ...t, storage, told, G: t.game.G, s: t.game.state }; };
/** Achievements whose goal is reached, and which nobody has given. */
const owed = (game) => game.honours().filter((x) => x.day == null && !x.late && x.part && x.part[0] >= x.part[1]).map((x) => x.id);

test('together: no starting point and no change of Rowen leaves an achievement reached and not earned', () => {
  for (const P of POINTS) { const t = at(P); assert.deepEqual(owed(t.game), [], P.id); }
  for (const C of CHANGES) for (const [v] of C.list) { const t = at(); change(t.game, C.id, v); assert.deepEqual(owed(t.game), [], `${C.id} ${v}`); }
  const t = at(POINTS.find((p) => p.id === 'all')); for (const id of ['orbis', 'harbours', 'noah', 'scholar', 'three']) assert.ok(t.told.includes(id), `${id} is told`);
  for (const [v, id] of [['round', 'elcano'], ['pirates', 'scourge'], ['nobles', 'courts'], ['tongues', 'babel'], ['wonders', 'wonders']]) { change(t.game, 'done', v); assert.ok(t.s.honours.won[id] != null, id); }
  change(t.game, 'pages', 5); assert.ok(t.s.honours.won.rutter != null && t.s.honours.won.riddles != null);
});

test('together: every way of saving looks for achievements, and so does an old save when it goes on', () => {
  const t = at(); t.s.player.gold = 100000; t.game.save(); assert.ok(t.s.honours.won.gold != null);
  const raw = JSON.parse(t.storage.getItem('albion-tides-save')); delete raw.honours; t.storage.setItem('albion-tides-save', JSON.stringify(raw)); const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load()); assert.equal(g.state.honours.won.gold, undefined); g.save(); assert.ok(g.state.honours.won.gold != null);
});

test('together: whoever comes to a coast by a way round has its chapter, its pages and its patrons', () => {
  const t = at({ pages: ['dover'] }), { G, s } = t; assert.equal(s.south.open, null); assert.ok(!G.beenOn('zanj')); s.flags.maps = ['africa']; Object.assign(s.pos, toWorld(harbourById.mombasa.lon, harbourById.mombasa.lat)); G.openCoast(); assert.ok(s.south.open != null && !s.south.crossings);
  assert.ok(G.beenOn('africa') && G.beenOn('zanj') && !G.beenOn('india')); assert.ok(G.rutter().some((e) => sideOf(entryById[e.id]) === 'zanj'));
  t.game.save(); const raw = JSON.parse(t.storage.getItem('albion-tides-save')); raw.south.open = null; t.storage.setItem('albion-tides-save', JSON.stringify(raw)); const g = createGame({ bus: createBus(), storage: t.storage }); assert.ok(g.load()); assert.ok(g.state.south.open != null, 'an older save that lies there');
});

test('together: what is left undone is only what was not done', () => {
  const far = Object.values(FAR), undone = (t) => t.G.lifeRecord('test').undone.filter((x) => far.includes(x)); let t = at(); assert.equal(undone(t).length, 1);
  t.s.honours.trail.laps = 1; t.s.flags.maps = ['indies']; assert.deepEqual(undone(t), [FAR.antarctica]); t.s.flags.maps = Object.keys(WORLDS); assert.deepEqual(undone(t), []);
});

test('together: every patron with a friend in a government is worth trust there, merchants too', () => {
  for (const [id, n] of Object.entries(PATRON_OF)) { const t = at(), was = t.G.trust(n).n; t.s.patrons.trust[id] = TUNE.patrons.honour; if (patronById[id].side === 'noble') t.s.patrons.honours[id] = 1; assert.equal(t.G.trust(n).n, was + TUNE.careers.friend, id); }
});

test('together: a crown knows its own people, and hears of its own ships', () => {
  const t = at({ pos: [harbourById.santiago.lon, harbourById.santiago.lat] }), { G, s } = t; s.west.watch = 8; const patrol = () => { t.panels.length = 0; G.meetPatrol({ name: 'San Juan', kind: 'navy', flag: 'spain' }); return t.panels[0].choices.some((c) => /seal/.test(c.label)); }, guarded = () => { t.panels.length = 0; s.west.warned = null; G.openBuilding('taberna'); return t.panels[0].title === 'It has been noticed'; };
  assert.ok(!patrol()); assert.ok(guarded()); s.service.job = 'pilotmajor'; assert.ok(patrol()); assert.ok(!guarded());
  const take = (flag, job) => { const u = at(); u.s.service.job = job; u.s.player.fame = 500; u.G.battleEnd({ npc: { id: 'n', kind: 'merchant', name: 'x', flag, gold: 10, goods: [] }, result: 'sunk' }); return { fame: u.s.player.fame, spain: u.s.service.trust.spain, england: u.s.service.trust.england }; };
  const plain = take('spain', null), letter = take('spain', 'seadog'); assert.equal(plain.spain, -TUNE.careers.taken); assert.ok(plain.fame < 500); assert.equal(letter.fame, 500); assert.ok(letter.england > plain.england); assert.equal(take('denmark', null).spain, 0);
  s.service.trust.venice = 90; s.service.trust.holland = 90; assert.match(G.lifeRecord('test').words, /The Netherlands and Venice counted this captain as one of their own/);
});

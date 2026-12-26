import test from 'node:test';
import { HEADS } from '../js/core/rivers.js';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { createGame } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { HONOURS, GRADES } from '../js/game/data/honours.js';
import { VILLAINS } from '../js/game/data/seas.js';
import { PROFESSIONS } from '../js/game/data/professions.js';
import { NATION_IDS } from '../js/game/data/nations.js';
import { PATRONS } from '../js/game/data/patrons.js';
import { SPEECH_IDS } from '../js/game/data/speech.js';
import { SHIPS } from '../js/game/data/ships.js';
import { ENTRIES } from '../js/game/discoveries.js';
import { givePage } from '../js/game/rowen.js';
import { ICONS } from '../js/ui/icons.js';
import { harbourById, toWorld, WORLDS } from '../js/core/geo.js';
import { TUNE } from '../js/game/data/tuning.js';

const start = (o) => { const t = rig(5, o), told = []; t.bus.on('honour', (d) => told.push(...d.list.map((x) => x.id))); const s = t.game.state; s.story.step = 20; return { ...t, G: t.game.G, s, told, won: (id) => s.honours.won[id] != null }; };
const at = (t, lon, lat, days = 0, mode = 'sea') => { const p = toWorld(lon, lat); Object.assign(t.s.pos, { x: p.x, z: p.z }); t.s.mode = mode; t.s.day += days; t.G.autosave(); };
const london = (t, days = 5) => at(t, harbourById.london.lon, harbourById.london.lat, days, 'city');
const WEST = [[-10.7, 49.7], [-70, 20], [-100, 14], [141.4, 14.6], [127.4, 13.2], [75, 12], [45, -2.8], [18, -34], [-10, 31]];

test('honours: the list is whole, and a new captain has none of them', () => {
  assert.equal(new Set(HONOURS.map((x) => x.id)).size, HONOURS.length); assert.equal(new Set(HONOURS.map((x) => x.title)).size, HONOURS.length);
  for (const x of HONOURS) { assert.ok(x.name && x.goal && x.title && ICONS[x.icon] && GRADES[x.grade], x.id); assert.ok(!!x.is !== !!x.of, x.id); }
  const t = start(); t.G.autosave(); assert.deepEqual(t.s.honours.won, {}); const list = t.game.honours(); assert.equal(list.length, HONOURS.length);
  for (const x of list) { assert.ok(!/undefined|NaN/.test(JSON.stringify(x)), x.id); if (x.part) assert.ok(x.part[1] > 0 && x.part[0] < x.part[1], x.id); } assert.ok(!/seven/i.test(list.find((x) => x.id === 'strange').goal));
});

test('honours: round the world, either way, and only the whole way', () => {
  for (const way of [WEST, [...WEST].reverse()]) { const t = start(); t.s.ship.classId = 'pinnace'; london(t); for (const p of way) at(t, ...p, 40); assert.ok(!t.won('elcano')); london(t); assert.ok(t.won('elcano') && t.won('cavendish') && !t.won('haybarge')); assert.equal(t.s.honours.trail.laps, 1); london(t); assert.equal(t.s.honours.trail.laps, 1); }
  let t = start(); london(t); for (const p of [...WEST.slice(0, 5), ...WEST.slice(0, 5).reverse()]) at(t, ...p, 30); london(t); assert.ok(!t.won('elcano'), 'there and back is not round');
  t = start(); t.s.ship.classId = 'hoy'; london(t); for (const p of WEST) at(t, ...p, 90); london(t); assert.ok(t.won('elcano') && !t.won('cavendish') && t.won('haybarge'));
  t = start(); t.s.ship.classId = 'hoy'; london(t); for (const [i, p] of WEST.entries()) { t.s.ship.classId = i === 4 ? 'pinnace' : 'hoy'; at(t, ...p, 40); } london(t); assert.ok(!t.won('haybarge'), 'she changed ships on the way');
  t = start(); london(t); at(t, -65.4, -56.1, 60); for (const lon of [-60, 0, 90, 179, -90, -63]) at(t, lon, -66, 10); at(t, -65.4, -56.1, 5); london(t, 60); assert.ok(!t.won('elcano'), 'round the pole is not round the world');
  t = start(); london(t); for (const p of WEST.slice(0, 7)) at(t, ...p, 40); t.G.towHome('Enough.'); t.drain(); london(t); assert.ok(!t.won('elcano'), 'towed home');
});

test('honours: every other one can be earned, and by what it says', () => {
  const pages = (f) => (t) => { for (const e of ENTRIES) if (f(e)) givePage(t.s, e.id); }, GREAT = Object.keys(PROFESSIONS).filter((id) => PROFESSIONS[id].great);
  const HOW = {
    orbis: (t) => { t.s.flags.maps = Object.keys(WORLDS); }, harbours: (t) => { for (const id of Object.keys(harbourById)) t.s.towns[id] = { ashore: 1 }; t.s.low.ashore = t.s.west.ashore = 1; }, wonders: pages((e) => ['colossus', 'mausoleum', 'ephesus', 'olympia', 'alexlight', 'pyramids', 'babylon'].includes(e.id)), riddles: pages((e) => e.stars === 5), noah: pages((e) => e.kind === 'wild'), rutter: pages(() => true),
    rivers: (t) => { for (const id of HEADS) t.s.rivers[id] = 1; },
    strange: (t) => { t.s.flags.strange = 5; }, babel: (t) => { for (const id of SPEECH_IDS.slice(0, 10)) t.s.captain.speech[id] = 20; }, scholar: (t) => { for (const f of Object.keys(t.s.captain.study)) t.s.captain.study[f] = 35; }, three: (t) => { t.s.player.lvl = { adventure: 15, trade: 15, battle: 15 }; }, papers: (t) => { for (const id of Object.keys(PROFESSIONS)) if (!PROFESSIONS[id].nation) t.s.service.mastered[id] = 1; },
    courts: (t) => { for (const p of PATRONS) if (p.side === 'noble') t.s.patrons.honours[p.id] = 1; }, dynasty: (t) => { t.s.patrons.house = { name: 'x', field: 'azure', charge: 'ship', day: 1, kin: ['a', 'b', 'c'], seat: 'cliff', barony: 'x' }; }, peace: (t) => { for (const n of NATION_IDS) t.s.service.trust[n] = 70; }, turncoat: (t) => { t.s.service.crowned = { eastindia: 1, silverfleet: 2 }; },
    tycoon: (t) => { t.s.patrons.company = { name: 'x', day: 0, till: 20000, ripe: 0, stakes: {}, posts: {}, seen: t.s.day, shared: 0, best: 3, news: [] }; }, gold: (t) => { t.s.player.gold = 60000; t.s.bank.deposit = 40000; }, scourge: (t) => { for (const id of Object.keys(VILLAINS)) t.s.flags[`beat_${id}`] = true; },
    gentle: (t) => { t.s.player.fame = 2800; t.s.flags.wins = 2; }, lives: (t) => { t.s.honours.saved = 5; }, patience: (t) => { t.G.age(); t.s.life.born.y -= 80; }, dozen: (t) => { for (const x of HONOURS.slice(0, 12)) t.s.honours.won[x.id] = 1; },
    sling: (t) => { t.s.ship.classId = 'balinger'; t.s.mode = 'sea'; t.G.battleEnd({ npc: { id: 'n', kind: 'pirate', villain: 'sorley', name: 'x', tier: 4, gold: 10 }, result: 'sunk' }); },
  };
  for (const x of HONOURS) { if (['elcano', 'cavendish', 'haybarge'].includes(x.id)) continue; assert.ok(HOW[x.id], x.id); const t = start(); HOW[x.id](t); t.G.autosave(); assert.ok(t.won(x.id), x.id); assert.ok(t.told.includes(x.id)); t.told.length = 0; t.G.autosave(); assert.deepEqual(t.told, [], `${x.id} is told twice`); }
  const late = start(); late.s.day = TUNE.honours.maps + 2; HOW.orbis(late); late.G.autosave(); assert.ok(!late.won('orbis')); assert.ok(late.game.honours().find((x) => x.id === 'orbis').late);
  const foe = start(); foe.s.service.crowned = { eastindia: 1, voc: 1 }; foe.G.autosave(); assert.ok(!foe.won('turncoat'), 'England and the Netherlands are no enemies here'); assert.ok(SHIPS.hoy && SHIPS.balinger);
});

test('honours: worn, kept in the save, on the last page, and remembered after it', () => {
  const storage = memStore(), t = start({ storage }); t.s.player.fame = 3000; t.G.autosave(); assert.equal(t.game.honourTitle(), 'Gentle Captain'); t.s.honours.saved = 5; t.G.autosave(); assert.equal(t.game.honourTitle(), 'Unsinkable Captain');
  assert.ok(t.game.wearHonour('gentle').ok); assert.equal(t.game.honourTitle(), 'Gentle Captain'); assert.ok(!t.game.wearHonour('elcano').ok);
  const g = createGame({ bus: createBus(), storage }); assert.ok(g.load()); assert.equal(g.honourTitle(), 'Gentle Captain');
  t.s.flags.strange = 3; const life = t.game.die('test'); assert.deepEqual(life.honours.map((x) => x.id).sort(), ['gentle', 'lives', 'strange'], 'the last day counts too'); assert.ok(life.honour && life.honours.every((x) => x.title && x.date));
  assert.equal(t.game.pastLives()[0].honours.length, 3); t.game.newGame({ name: 'Next One' }); assert.deepEqual(t.game.state.honours.won, {}); assert.equal(t.game.honours().find((x) => x.id === 'gentle').before.name, 'Test Captain');
});

test('honours: a save from before, and a damaged one', () => {
  const storage = memStore(), t = start({ storage }); t.game.save(); const raw = JSON.parse(storage.getItem('albion-tides-save')); delete raw.honours; raw.life.scars = [{ id: 'eye', day: 1 }]; storage.setItem('albion-tides-save', JSON.stringify(raw));
  let g = createGame({ bus: createBus(), storage }); assert.ok(g.load()); assert.equal(g.state.honours.saved, 1); g.G.autosave(); assert.deepEqual(g.state.honours.won, {});
  raw.honours = { won: { nonsense: 1, gentle: 'x' }, worn: 'nonsense', trail: { at: 'q', laps: -2 } }; storage.setItem('albion-tides-save', JSON.stringify(raw)); g = createGame({ bus: createBus(), storage }); assert.ok(g.load()); assert.deepEqual(g.state.honours.won, {}); assert.equal(g.honourTitle(), ''); assert.equal(g.state.honours.trail.laps, 0);
});

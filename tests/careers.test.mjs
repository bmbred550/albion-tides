/** Professions and governments: data that fits together, the tree, errands, offices, stations, councils, and saves from before. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { repairState } from '../js/game/game.js';
import { setUp } from '../js/game/rowen.js';
import { PROFESSIONS, PROFESSION_IDS, NOVICE } from '../js/game/data/professions.js';
import { NATIONS, NATION_IDS } from '../js/game/data/nations.js';
import { STATIONS, DONE, COUNCIL } from '../js/game/data/service.js';
import { SKILLS } from '../js/game/data/skills.js';
import { FIELDS } from '../js/game/data/fields.js';
import { SPEECH } from '../js/game/data/speech.js';
import { GOODS } from '../js/game/data/goods.js';
import { LEANS } from '../js/game/data/skills.js';
import { PATRON_OF } from '../js/game/data/nations.js';
import { patronById } from '../js/game/data/patrons.js';
import { ICONS } from '../js/ui/icons.js';
import { townOf } from '../js/game/data/towns/index.js';
import { HOUSES } from '../js/game/data/amsterdam.js';
import { ENTRIES } from '../js/game/discoveries.js';

const at = (o = {}) => { const t = rig(5); setUp(t.game, { id: 'x', at: 'city', levels: 10, skills: 6, study: 10, gold: 9000, ...o }); t.panels.length = 0; return { ...t, G: t.game.G, s: t.game.state }; };
/** Opens a choice of the panel on top by its label. */
const press = (t, label) => { const p = t.panels.shift(), c = p.choices.find((x) => x.label.startsWith(label)); assert.ok(c, `${label} is not among ${p.choices.map((x) => x.label).join(' | ')}`); assert.ok(!c.disabled, `${label}: ${c.hint}`); c.run(); return t.panels[0]; };

test('the data of professions, governments and offices fits together', () => {
  for (const [id, p] of Object.entries(PROFESSIONS)) {
    assert.ok(ICONS[p.icon], `${id}: icon ${p.icon}`); for (const k of p.after || []) assert.ok(PROFESSIONS[k] && !PROFESSIONS[k].nation, `${id} after ${k}`);
    for (const k of Object.keys(p.dice)) assert.ok(SKILLS[k] || FIELDS[k], `${id}: ${k}`); if (p.nation) assert.ok(NATIONS[p.nation].offices.includes(id)); else assert.ok(p.tier === 0 || p.after.length);
  }
  assert.equal(NATION_IDS.length, 6);
  for (const [n, N] of Object.entries(NATIONS)) {
    assert.equal(N.offices.length, 2); assert.ok(PROFESSIONS[N.offices[1]].great && !PROFESSIONS[N.offices[0]].great); const { port, house } = N.seat;
    if (port === 'amsterdam') assert.ok(HOUSES[house]); else if (port !== 'london') assert.ok(townOf[port].houses[house], n);
    for (const g of N.goods) assert.ok(GOODS[g], `${n}: ${g}`); for (const f of N.fields) assert.ok(ENTRIES.filter((e) => e.field === f).length > 5, `${n}: ${f}`); for (const x of N.letters) assert.ok(townOf[x], `${n}: ${x}`); for (const r of N.rivals) assert.ok(NATIONS[r]);
    for (const id of N.offices) {
      assert.equal(STATIONS[id].length, 3); assert.equal(DONE[id].length, 3); if (PROFESSIONS[id].great) assert.ok(COUNCIL[id].length >= 2);
      for (const [town, , , ways] of STATIONS[id]) { assert.ok(Object.values(townOf[town].houses).some((h) => h.kind === 'quay'), town); assert.equal(ways.length, 2); for (const w of ways) { assert.ok(ICONS[w.icon], w.icon); assert.ok(SKILLS[w.check.skill]); if (w.check.study) assert.ok(FIELDS[w.check.study]); if (w.check.speech) assert.ok(SPEECH[w.check.speech], w.check.speech); if (w.lean) assert.ok(LEANS[w.lean]); assert.ok(w.win && w.lose); } }
      for (const q of COUNCIL[id] || []) for (const w of q.ways) { assert.ok(ICONS[w.icon], w.icon); assert.ok(LEANS[w.lean]); assert.ok(Number.isFinite(w.trust) && Number.isFinite(w.share)); }
    }
  }
});

test('every profession of the tree can be reached, one after the other', () => {
  const t = at({ levels: 15, fame: 2000, gold: 90000 }), { G, s } = t; const got = new Set();
  for (let round = 0; round < 5; round++) for (const id of PROFESSION_IDS) { if (PROFESSIONS[id].nation || got.has(id)) continue; if (G.takeJob(id).ok) { got.add(id); G.addXp(PROFESSIONS[id].branch, 5000); assert.ok(s.service.mastered[id] != null, id); } }
  assert.equal(got.size, PROFESSION_IDS.filter((id) => !PROFESSIONS[id].nation).length);
});

test('a profession helps while it is worn, and a part of it stays', () => {
  const t = at(), { G, s } = t; s.service.mastered.novexplorer = 1; const was = G.fx('sight'), odds = G.odds({ skill: 'eyes', dc: 12 }).mod;
  assert.ok(G.takeJob('explorer').ok); assert.ok(Math.abs(G.fx('sight') - was - 0.08) < 1e-9); assert.equal(G.odds({ skill: 'eyes', dc: 12 }).mod, odds + 1); G.addXp('adventure', 999);
  assert.ok(G.takeJob('surveyor').ok); const left = G.fx('sight') - was; assert.ok(left > 0 && left < 0.08); assert.equal(G.odds({ skill: 'eyes', dc: 12 }).mod, odds);
});

test('experience from before a profession is not lost, and the first step is open to a new captain', () => {
  const t = rig(2), { G, state: s } = t.game; for (const id of Object.values(NOVICE)) assert.equal(G.jobTree(PROFESSIONS[id].branch)[0].status, 'ready');
  assert.equal(G.jobTree('trade')[1].status, 'later'); G.addXp('trade', 220); G.takeJob('novmerchant'); assert.ok(s.service.mastered.novmerchant != null); assert.equal(s.service.credit.trade, 10);
});

test('errands of all four kinds can be done, and make trust', () => {
  const t = at(), { G, s } = t, E = (o) => { s.service.errand.venice = { nation: 'venice', gold: 100, trust: 8, from: s.day, ...o }; }, line = () => G.errandLine('venice'), hand = () => { const was = G.trust('venice').n; t.panels.length = 0; G.openSeat('venice'); press(t, 'Report'); assert.equal(G.trust('venice').n, was + 8); assert.equal(s.service.errand.venice, undefined); };
  s.day += 5; E({ kind: 'charts', field: 'globe', n: 1 }); assert.match(line(), /0 of 1/); const e = ENTRIES.find((x) => x.field === 'globe' && x.kind === 'sight' && !G.isFound(x.id)); s.day += 1; s.discoveries[e.id] = s.day; s.ident[e.id] = 2; hand();
  E({ kind: 'goods', good: 'tin', n: 3 }); G.addCargo('tin', 5); hand(); assert.equal(G.have('tin'), 2);
  E({ kind: 'hunt', n: 1 }); G.questEvent('win', { kind: 'merchant' }); assert.match(line(), /0 of 1/); G.questEvent('win', { kind: 'pirate' }); hand();
  E({ kind: 'letter', to: 'ragusa' }); s.service.errand.venice.given = 1; hand();
});

test('a sealed letter is handed over where it belongs, sealed or not', () => {
  for (const [way, luck] of [['Hand', 0.5], ['Read', 0.001], ['Read', 0.9999]]) {
    const t = at({ pos: [18.1, 42.64] }), { G, s } = t; assert.equal(G.port(), 'ragusa'); s.service.errand.england = { kind: 'letter', to: 'ragusa', gold: 100, trust: 7, from: 0 }; G.arrivePort();
    const i = t.panels.findIndex((p) => p.title === 'The sealed letter'); assert.ok(i >= 0); t.panels.splice(0, i); G.rng = () => luck; press(t, way); t.stand(); t.drain(); assert.equal(s.service.errand.england.given, 1); t.panels.length = 0; G.arrivePort(); assert.ok(!t.panels.some((p) => p.title === 'The sealed letter'));
  }
});

test('all twelve offices: signed at the seat, three stations, and the crown of it', () => {
  for (const [n, N] of Object.entries(NATIONS)) for (const id of N.offices) {
    const t = at({ service: { mastered: 'all', trust: { [n]: 80 } }, speech: Object.fromEntries(Object.keys(SPEECH).map((k) => [k, 30])) }), { G, s } = t; G.company = () => ({ name: 'Test', rank: 1, value: 500 });
    G.openSeat(n); press(t, 'Ask for an office'); press(t, PROFESSIONS[id].name); press(t, 'Sign'); assert.equal(s.service.job, id); t.drain(); for (const r of N.rivals) assert.ok(G.trust(r).n < NATIONS[r].start, r);
    G.rng = () => 0.001; for (const [town, title] of STATIONS[id]) { const house = Object.keys(townOf[town].houses).find((h) => townOf[town].houses[h].kind === 'quay'); G.openBuilding = () => {}; const c = G.serviceChoices(town, house).find((x) => x.label === title); assert.ok(c, `${id} in ${town}`); t.panels.length = 0; c.run(); t.panels.shift().choices[0].run(); t.stand(); t.drain(); assert.ok(!G.serviceChoices(town, house).some((x) => x.label === title)); }
    assert.ok(s.service.crowned[id] != null, id); assert.ok(s.log.some((l) => l.text === DONE[id][2]));
    if (PROFESSIONS[id].great) for (let i = 0; i < COUNCIL[id].length * 2; i++) { t.panels.length = 0; s.day += 100; G.openSeat(n); const p = press(t, 'Take your chair'); assert.equal(p.title, COUNCIL[id][i % COUNCIL[id].length].title); p.choices[i % 2].run(); t.panels.length = 0; G.openSeat(n); assert.ok(!t.panels[0].choices.some((c) => /chair/.test(c.label))); }
  }
});

test('the highest office takes trust, rank and a company', () => {
  const t = at({ service: { mastered: ['spicer'], trust: { england: 60 } } }), { G, s } = t; G.company = () => null; assert.ok(!G.takeJob('eastindia').ok); s.service.trust.england = 90; assert.ok(!G.takeJob('eastindia').ok); G.company = () => ({ rank: 0 }); assert.ok(G.takeJob('eastindia').ok);
  s.player.lvl.trade = 5; s.service.job = null; assert.ok(!G.takeJob('eastindia').ok);
});

test('the patrons count: a real company opens the East India Company, and an honour is worth trust at home', () => {
  const t = at({ service: { mastered: ['spicer'], trust: { england: 90 } } }), { G, s } = t; assert.equal(G.company(), null); assert.ok(!G.takeJob('eastindia').ok);
  s.patrons.company = { name: 'Test & Company', day: 1, till: 0, ripe: 0, stakes: {}, posts: { london: 1 }, seen: s.day, shared: 1, best: 0, news: [] }; assert.ok(G.company()); assert.ok(G.takeJob('eastindia').ok);
  const was = G.trust('france').n; s.patrons.honours.diane = 1; assert.ok(G.trust('france').n > was); for (const id of Object.keys(PATRON_OF)) assert.ok(patronById[id], id);
});

test('a government that has had enough shuts the door, and opens it for money', () => {
  const t = at(), { G, s } = t; G.addTrust('spain', -100); assert.equal(G.trust('spain').n, -30); G.openSeat('spain'); press(t, 'Pay it'); assert.equal(G.trust('spain').n, 0); assert.ok(s.player.gold < 9000);
});

test('leaving a service costs trust, and pay stops growing', () => {
  const t = at({ service: { mastered: 'all', trust: { venice: 50 }, job: 'dragoman' } }), { G, s } = t; s.day += 5000; G.openSeat('venice'); const c = t.panels[0].choices.find((x) => x.label === 'Draw your pay'); assert.equal(c.hint, '420 crowns'); assert.ok(G.takeJob('explorer').ok); assert.ok(G.trust('venice').n < 50);
});

test('older and damaged saves', () => {
  const t = at(), raw = JSON.parse(JSON.stringify(t.s)); delete raw.service; const s = repairState(raw); assert.equal(s.service.job, null); assert.equal(s.service.credit.adventure, s.player.xp.adventure); assert.equal(s.service.trust.england, 10);
  const bad = JSON.parse(JSON.stringify(t.s)); Object.assign(bad.service, { job: 'pope', worn: { pope: 4, explorer: 'x' }, trust: { england: 'many', mars: 5 }, errand: { spain: { kind: 'dance' }, france: 7 }, offers: { spain: 3 }, council: { voc: 1 } }); const b = repairState(bad).service;
  assert.equal(b.job, null); assert.deepEqual(b.worn, {}); assert.equal(b.trust.mars, undefined); assert.ok(b.trust.england <= 100); assert.deepEqual(b.errand, {}); assert.deepEqual(b.offers, {}); assert.deepEqual(b.council, {});
});

import { ENTRIES } from '../js/game/discoveries.js';
import { lastYears } from '../js/game/life.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { createGame, repairState } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { ILLS, ILL_IDS, CARE, SCARS, CAUSES, SEASONS_ASHORE, PLAGUE_YEARS, BODY } from '../js/game/data/life.js';
import { SKILLS, PASTS } from '../js/game/data/skills.js';
import { ICONS } from '../js/ui/icons.js';
import { TUNE } from '../js/game/data/tuning.js';
import { dayOf } from '../js/game/calendar.js';
import { harbourById, LONDON, toWorld } from '../js/core/geo.js';

const T = TUNE.life, SAVE = 'albion-tides-save';
/** A captain whose opening story is over, so that the world is allowed to hurt them. */
const grown = (seed = 3, opts) => { const t = rig(seed, opts), s = t.game.state; s.captain.past = 'fisher'; t.game.G.childhood(); s.story.step = 5; s.player.gold = 900; s.flags.voyages = 4; return t; };
/** Makes the die fall as told; every other chance stays at a half. */
const dice = (G, faces) => { const list = [...faces]; G.throwDie = ((old) => (c) => { const f = list.shift(); if (f == null) return old(c); const rng = G.rng; G.rng = () => (20.5 - f) / 20; try { return old(c); } finally { G.rng = rng; } })(G.throwDie); };
const first = (t) => t.panels.shift();
const go = (p, label) => { const c = label ? p.choices.find((x) => x.label.startsWith(label)) : p.choices.find((x) => x.cancel); assert.ok(c, `${p.title}: ${label}`); c.run(); };

test('life data: everything has its words, its picture and its scars', () => {
  for (const id of ILL_IDS) { const I = ILLS[id]; assert.ok(I.text.length > 60 && I.tip && I.better && /^of /.test(I.of) && ICONS[I.icon], id); for (const sea of [true, false]) for (let month = 0; month < 12; month++) { const p = I.p({ sea, month, year: 1590, fresh: 5, out: 5, tired: 20 }); assert.ok(p >= 0 && p < 0.1, `${id} ${p}`); } }
  for (const [k, c] of Object.entries(CAUSES)) { assert.ok(c.of && ICONS[c.icon], k); if (k !== 'test') assert.ok(c.at.length > 60 && SCARS.some((x) => x.on.includes(c.kind)), k); }
  for (const s of SCARS) { assert.ok(s.text && s.on.length); for (const k of Object.keys(s.skill)) assert.ok(SKILLS[k], s.id); } for (const x of Object.values(SEASONS_ASHORE)) assert.ok(ICONS[x.icon] && x.label && x.log); for (const p of Object.keys(PASTS)) assert.ok(BODY[p], p); assert.equal(Object.keys(CARE)[0], 'bunk');
});

test('the opening story hurts nobody for good, and afterwards it is another matter', () => {
  const t = rig(3), { game } = t, s = game.state, G = game.G; s.story.step = 0; assert.ok(G.tender()); assert.equal(game.hurt(99, 'shot') > 0, true); assert.equal(s.life.hp, 1); assert.equal(s.life.dying, null); s.day += 400; G.live({ quiet: true }); assert.equal(s.life.ill, null); assert.ok(!s.life.ended); assert.ok(s.life.hp > 1, 'time heals'); assert.equal(t.panels.length, 0);
  s.story.step = T.from; assert.ok(!G.tender()); game.hurt(99, 'shot'); assert.ok(s.life.dying);
});

test('at the edge: three good rolls and the captain lives, with a scar and less health', () => {
  const t = grown(), { game } = t, s = game.state, G = game.G, most = G.maxHealth(); s.mode = 'sea'; s.life.day = Math.floor(s.day);
  G.panel({ type: 'event', title: 'A hit', text: 'x', choices: [{ label: 'On', cancel: true, run() {} }] }); game.hurt(99, 'shot'); G.flushEdge(); assert.equal(t.panels.length, 2, 'first what happened, then the edge'); first(t);
  let p = first(t); assert.equal(p.type, 'dying'); assert.equal(p.roll, null); assert.ok(p.odds.p > 0.4 && p.odds.p < 0.7); dice(G, [15, 4, 12, 18]);
  for (const [good, bad] of [[1, 0], [1, 1], [2, 1]]) { go(p, 'Hold on'); p = first(t); assert.deepEqual([p.good, p.bad], [good, bad]); assert.ok(p.roll); }
  go(p, 'Hold on'); p = first(t); assert.equal(p.good, 3); go(p); p = first(t); assert.equal(p.title, 'You live'); assert.equal(s.life.dying, null); assert.equal(s.life.hp, 1); assert.equal(s.life.scars.length, 1); assert.ok(SCARS.find((x) => x.id === s.life.scars[0].id).on.includes('wound')); assert.equal(G.maxHealth(), Math.max(T.leastHealth, most - 1)); go(p);
  assert.ok(s.life.story.some((x) => /^Nearly died/.test(x.text))); assert.equal(G.wound(8, 'shot'), '', 'no second wound while in the bunk'); assert.equal(t.panels.length, 0);
});

test('at the edge: a 20 is up at once, a 1 counts twice, and Fortune listens once', () => {
  let t = grown(), G = t.game.G, p; t.game.hurt(99, 'storm'); G.flushEdge(); dice(G, [20]); go(first(t), 'Hold on'); p = first(t); assert.equal(p.good, 3); go(p); assert.equal(first(t).title, 'You live');
  t = grown(); G = t.game.G; const s = t.game.state; s.captain.fortune = 3; t.game.hurt(99, 'storm'); G.flushEdge(); dice(G, [1, 11, 2, 3]); go(first(t), 'Hold on'); p = first(t); assert.equal(p.bad, 2); go(p, 'Spend Fortune'); p = first(t); assert.deepEqual([p.good, p.bad], [1, 0], 'the 1 is taken back'); assert.equal(s.captain.fortune, 2); go(p, 'Hold on'); p = first(t); assert.equal(p.bad, 1); assert.ok(!p.choices.some((c) => /Fortune/.test(c.label)), 'only once');
});

test('three bad rolls end the life, and write it down', () => {
  const storage = memStore(), t = grown(3, { storage }), { game } = t, s = game.state, G = game.G; let told = null; t.bus.on('died', (l) => { told = l; }); s.discoveries.dover = 10.2; s.ident.dover = 2; G.mark('Did a thing.', 'fame'); s.day = 420.5; s.life.day = 420; s.pending = [{ type: 'x' }];
  game.hurt(99, 'board'); G.flushEdge(); dice(G, [3, 4, 5]); let p = first(t); for (let i = 0; i < 3; i++) { go(p, 'Hold on'); p = first(t); } assert.equal(p.bad, 3); s.captain.fortune = 0; go(p, 'Let go'); p = first(t); assert.equal(p.type, 'life'); const L = p.life; assert.equal(told, L);
  assert.match(L.words, /was born on .* and died sword in hand/); assert.equal(L.found, 1); assert.equal(L.age, game.lifeInfo().age); assert.ok(L.stats.length === 9 && L.stats.every(([k, v]) => k && v != null && !/undefined|NaN/.test(String(v)))); assert.ok(!/undefined|NaN|null/.test(JSON.stringify(L.words + L.last + L.undone))); assert.ok(L.undone.length >= 3);
  const lines = L.years.flatMap((y) => y.items.map((i) => i.text)); assert.ok(lines.includes('Did a thing.')); assert.ok(!lines.some((x) => /^Drew /.test(x)), 'an easy find is not told again'); assert.ok(L.years.every((y) => y.age > 10 && y.items.every((i) => ICONS[i.icon])));
  // nothing goes on after it
  const day = s.day; assert.equal(game.hurt(5, 'shot'), 0); s.mode = 'sea'; game.seaTick(0.5, { x: 2100, z: 1900, sail: 1, weather: 'clear', windSpeed: 0.5 }); assert.equal(s.day, day); assert.deepEqual(s.pending, []); assert.equal(game.die('test'), L, 'nobody dies twice');
  // and it is there after a reload, and after the next captain has begun
  assert.match(L.born, /^\d+ \w+ \d{4}$/); const g = createGame({ bus: createBus(), storage }), got = []; assert.equal(g.peekSave().ended.name, L.name); g.G.panel = (x) => got.push(x); assert.ok(g.load()); assert.equal(g.state.life.ended.words, L.words); g.G.resumeLife(); assert.equal(got[0].type, 'life'); assert.equal(g.pastLives()[0].words, L.words); g.newGame({ name: 'Next' }); assert.equal(g.state.life.ended, null); assert.equal(g.pastLives().length, 1); assert.equal(g.peekSave()?.ended ?? null, null);
});

test('the last page tells again only of the finds with five stars, also in lives kept from before', () => {
  const t = grown(), { game } = t, s = game.state, G = game.G; for (const e of ENTRIES) { if (e.kind === 'sight') { s.discoveries[e.id] = 10; s.ident[e.id] = 2; } if (e.stars === 5) { s.secrets[e.id] = { found: 800 }; s.ident[e.id] = 2; } } G.mark('Did a thing.', 'fame'); s.day = 1200.5; s.life.day = 1200;
  const five = ENTRIES.filter((e) => e.stars === 5).length, all = G.chronicle(), L = G.lifeRecord('test'), drawn = (years) => years.flatMap((y) => y.items).filter((x) => /^Drew /.test(x.text)); assert.ok(all.length > five + 50, 'the diary keeps them all'); assert.ok(L.found > five + 50);
  assert.equal(drawn(L.years).length, five); assert.ok(drawn(L.years).every((x) => x.stars === 5)); assert.ok(L.years.some((y) => y.items.some((x) => x.text === 'Did a thing.'))); assert.deepEqual(lastYears(L), L.years);
  const old = { years: [{ year: 1590, age: 24, items: all.slice(0, 3).filter((x) => /^Drew/.test(x.text)).map(({ text, icon }) => ({ date: '1 Jan', text, icon })) }, { year: 1592, age: 26, items: [...drawn(L.years).map(({ date, text, icon }) => ({ date, text, icon })), { date: '2 Jan', text: 'Did a thing.', icon: 'fame' }] }] };
  const cut = lastYears(old); assert.equal(cut.length, 1, 'a year with nothing left is not shown'); assert.equal(cut[0].items.length, five + 1);
});

test('closing the game does not cheat death', () => {
  const storage = memStore(), t = grown(3, { storage }), G = t.game.G; t.game.hurt(99, 'fall'); G.flushEdge(); dice(G, [4]); go(first(t), 'Hold on'); const g = createGame({ bus: createBus(), storage }), got = []; assert.ok(g.load()); assert.equal(g.state.life.dying.bad, 1); g.bus?.on?.('panel', () => {}); g.G.panel = (p) => got.push(p); g.G.resumeLife(); assert.equal(got[0].type, 'dying'); assert.equal(got[0].bad, 1);
});

test('sickness comes, is cared for, and ends one way or the other', () => {
  for (const id of ILL_IDS.filter((x) => x !== 'scurvy')) { let lived = 0, died = 0; for (let seed = 0; seed < (id === 'plague' ? 400 : 90); seed++) { const t = grown(seed), { game } = t, s = game.state, G = game.G; s.life.hp = null; G.maxHealth(); G.fallIll(id); const p = first(t); assert.equal(p.title, ILLS[id].name); assert.equal(p.choices.filter((c) => c.cancel).length, 1); assert.ok(!p.choices.some((c) => /willow/.test(c.label)), 'herbs have to be learned'); p.choices[seed % 2].run(); t.panels.length = 0; assert.ok(G.odds({ skill: 'nerve', dc: 12 }).parts.some((x) => x.label === ILLS[id].name && x.n < 0)); for (let d = 0; d < 60 && s.life.ill && !s.life.dying; d++) { s.day += 1; G.live(); } if (s.life.dying) died++; else { assert.equal(s.life.ill, null); assert.equal(s.life.had[id], 1); lived++; } } assert.ok(lived > died, `${id}: ${lived} lived`); }
  // scurvy waits for fresh food, and goes ashore
  const t = grown(), { game } = t, s = game.state, G = game.G; s.mode = 'sea'; G.fallIll('scurvy'); t.panels.length = 0; s.life.ill.care = 'bunk'; s.flags.freshDay = s.day - 40; s.life.hp = 40; for (let i = 0; i < 6; i++) { s.day++; G.live(); } assert.ok(s.life.ill); s.flags.freshDay = s.day + 1; s.day++; G.live(); assert.equal(s.life.ill, null);
  // the plague years are the city's
  const sick = (year, sea) => { let n = 0; for (let seed = 0; seed < 60; seed++) { const u = grown(seed), g = u.game.G, q = u.game.state; q.day = dayOf(year, 5, 1); q.life.day = Math.floor(q.day); q.mode = sea ? 'sea' : 'city'; q.flags.freshDay = q.day + 200; q.day += 120; g.live({ quiet: true }); if (q.life.had.plague || q.life.ill?.id === 'plague' || q.life.dying?.ill === 'plague') n++; } return n; }; const bad = sick(PLAGUE_YEARS[0], false); assert.ok(bad >= 4 && bad < 40, `${bad} of 60`); assert.equal(sick(PLAGUE_YEARS[0], true), 0); assert.ok(sick(1590, false) < bad);
});

test('years pass: a dock after each voyage, seasons ashore, and an old body', () => {
  const t = grown(), { game } = t, s = game.state, G = game.G; assert.equal(G.refit(1).days, 0); const d0 = s.day, r = G.refit(9); assert.equal(Math.round(s.day - d0), r.days); assert.ok(r.days >= T.refit.least && r.days <= T.refit.most);
  for (const id of Object.keys(SEASONS_ASHORE)) { const at = s.day, gold = s.player.gold; s.life.dying = s.life.ill = null; s.life.hp = G.maxHealth(); const q = game.seasonPlans(); assert.ok(q.ok && q.until && q.fields.length >= 5); assert.ok(game.spendSeason(id, 'nature').ok); t.drain(); if (s.life.ended) return; assert.ok(s.day - at >= T.season.days, id); assert.ok(s.player.gold !== gold); } assert.ok(s.life.story.filter((x) => /for a season\.$/.test(x.text)).length >= 5); s.player.gold = 0; assert.ok(!game.spendSeason('mend').ok); assert.ok(!game.spendSeason('dance').ok);
  // nobody lives for ever: the birthdays see to that
  let oldest = 0; for (let seed = 0; seed < 20; seed++) { const u = grown(seed), g = u.game.G, q = u.game.state; let n = 0; while (!q.life.dying && !q.life.ended && ++n < 120) { q.life.ill = null; q.day += 365; g.live({ quiet: true, nursed: true, sea: false }); } assert.ok(q.life.dying, 'somebody lived for ever'); oldest = Math.max(oldest, g.age()); } assert.ok(oldest > 45 && oldest < 105, String(oldest));
});

test('nursing heals for money, and the hurt show in the journal', () => {
  const t = grown(), { game } = t, s = game.state, G = game.G; assert.ok(!game.nurse().ok); game.hurt(5, 'mishap'); const q = game.nursePlan(); assert.ok(q.days >= 5 && q.ok && q.cost === q.days * T.nurse.price); const r = game.nurse(); assert.ok(r.ok); t.drain(); assert.equal(game.lifeInfo().hp, game.lifeInfo().max); assert.equal(s.player.gold, 900 - r.days * T.nurse.price); s.player.gold = 0; s.life.hp = 1; assert.ok(!game.nurse().ok); assert.ok(G.lifeInfo().born);
});

test('the test button ends any life at once, and nothing in it says how', () => {
  const t = rig(5, { raw: true }), { game } = t; t.panels.length = 0; const L = game.die('test'); assert.equal(first(t).life, L); assert.match(L.words, /for a reason that nobody wrote down/); assert.equal(L.found, 0); assert.ok(L.years.length <= 1);
});

test('saves from before captains could die are given a life, and damaged ones are mended', () => {
  const t = grown(), old = JSON.parse(JSON.stringify(t.game.state)); delete old.life; old.log = [{ day: 90, text: 'Bought a Thames Hoy.' }, { day: 20, text: 'Sailed from London.' }]; const s = repairState(old); assert.ok(s.life); assert.equal(s.life.ended, null); assert.equal(s.life.day, Math.floor(s.day), 'the years before do not come at once'); assert.deepEqual(s.life.story.map((x) => x.text), ['Bought a Thames Hoy.']);
  for (const life of [{}, { hp: 'x', ill: { id: 'nonsense' }, scars: [{ id: 'no' }, null], story: [null, { day: 1 }], dying: { good: 'a' }, ended: { stats: 1 } }, { born: { y: 'a' }, dying: 7, ended: true, story: 'x', scars: 4 }]) { const m = repairState({ ...JSON.parse(JSON.stringify(t.game.state)), life }); assert.equal(m.life.ill, null); assert.deepEqual(m.life.scars, []); assert.equal(m.life.dying, null); assert.equal(m.life.ended, null); assert.ok(Array.isArray(m.life.story)); }
  const st = memStore({ 'albion-tides-lives': '{"oops' }); assert.deepEqual(createGame({ bus: createBus(), storage: st }).pastLives(), []);
});

test('past captains can be deleted one at a time or all at once, and nothing else goes with them', () => {
  const storage = memStore(), game = createGame({ bus: createBus(), storage }), names = () => game.pastLives().map((x) => x.name);
  for (const name of ['One', 'Two', 'Three']) { game.newGame({ name }); game.die('test'); } game.G.keepHonours([{ id: 'gentle' }], 'One', 1589); game.newGame({ name: 'Alive' }); game.save();
  assert.deepEqual(names(), ['Three', 'Two', 'One']); const two = game.pastLives()[1].id; game.forgetLives('nobody'); assert.equal(names().length, 3);
  assert.equal(game.forgetLives(two).length, 2); assert.deepEqual(names(), ['Three', 'One']); assert.deepEqual(createGame({ bus: createBus(), storage }).pastLives().map((x) => x.name), ['Three', 'One']);
  assert.deepEqual(game.forgetLives(), []); assert.equal(storage.getItem('albion-tides-lives'), null); assert.equal(game.G.everEarned().gentle.name, 'One'); assert.equal(game.peekSave().name, 'Alive');
});

test('time ashore abroad: a captain who never goes home grows older as well, and pays no wages for it', () => {
  const t = rig(12), { game } = t, s = game.state, G = game.G, h = harbourById.bergen; s.story.step = 6; s.player.gold = 5000; assert.ok(game.departLondon().ok); s.day += 6; s.life.day = Math.floor(s.day); G.rng = () => 0.5;
  Object.assign(s.pos, toWorld(h.lon, h.lat)); const d0 = s.day; game.arrivePort(); const n = Math.round(s.day - d0); assert.ok(n >= T.layUp.least && n <= T.layUp.most, `${n} days`); assert.equal(s.flags.laidUp, n);
  const d1 = s.day; s.ship.food = s.ship.water = 12; assert.ok(game.departPort().ok); s.day += 1; game.arrivePort(); assert.equal(s.day, d1 + 1, 'a turn round the harbour is no voyage');
  assert.ok(game.departPort().ok); s.day += 5; s.mode = 'sea'; Object.assign(s.pos, toWorld(LONDON.lon, LONDON.lat)); const gold = s.player.gold, crew = s.ship.crew; game.arrivePort(); const bill = gold - s.player.gold; assert.ok(bill <= Math.ceil(crew * 12 * TUNE.sea.wage), `wages of ${bill} for twelve days at sea`);
});

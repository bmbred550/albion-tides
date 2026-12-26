/** The party: who comes, who fits, posts, wages, years, death, and saves from the time of the single shipmate. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig, memStore } from './helpers.mjs';
import { FOLK, FOLK_IDS, TEN_IDS, POSTS, FORMS, GROWTH, LEANING } from '../js/game/data/party.js';
import { SKILLS, PASTS, LEANS } from '../js/game/data/skills.js';
import { FIELDS } from '../js/game/data/fields.js';
import { SPEECH } from '../js/game/data/speech.js';
import { NATIONS } from '../js/game/data/nations.js';
import { personById } from '../js/game/data/people.js';
import { ICONS } from '../js/ui/icons.js';
import { createGame, SAVE_KEY } from '../js/game/game.js';
import { harbourById, toWorld } from '../js/core/geo.js';
import { TUNE } from '../js/game/data/tuning.js';

const N = TUNE.party, text = (p) => JSON.stringify([p.title, p.text, p.rewards, p.choices?.map((c) => [c.label, c.hint])]);
const go = (t, town) => { const h = harbourById[town], w = toWorld(h.lon, h.lat), s = t.game.state; s.mode = 'city'; s.pos.x = w.x; s.pos.z = w.z; t.panels.length = 0; };
/** Far enough into the game to meet people. form: 'company' or 'crown' */
function at(town = 'london', form = null, seed = 3) {
  const t = rig(seed), s = t.game.state, G = t.game.G; s.story.step = 6; s.discoveries = { dover: 1, tilbury: 1 }; s.player.gold = 5000; s.player.fame = 100; s.captain.skills.tongue = 1; go(t, town);
  if (form === 'company') s.patrons.company = { name: 'Test & Company', day: 1, till: 0, ripe: 0, stakes: {}, posts: {}, seen: s.day, shared: s.day, best: 2, news: [] }; if (form === 'crown') s.service.trust.england = 60; return { ...t, G, s };
}
const press = (t, re) => { t.stand(); const p = t.panels.shift(); assert.ok(p?.choices, `no panel for ${re}`); assert.ok(!/undefined|NaN|\[object/.test(text(p)), text(p)); const c = p.choices.find((x) => re.test(x.label)); assert.ok(c && !c.disabled, `${re} not in: ${p.choices.map((x) => x.label).join(' | ')}`); c.run(); return p; };
const board = (t, ...ids) => { for (const id of ids) { t.s.party.crew.push({ id, post: null, joined: t.s.day, days: 0, hp: N.health }); t.s.captain.mates[id] = 0; t.s.party.known[id] = 1; } };

test('the ten: every word, skill, language, post and picture exists', () => {
  assert.equal(TEN_IDS.length, 10); for (const s of ['adventure', 'trade', 'crown']) assert.ok(TEN_IDS.filter((id) => FOLK[id].side === s).length >= 3, s);
  for (const x of [...Object.values(POSTS), ...Object.values(FORMS)]) assert.ok(ICONS[x.icon], x.icon); assert.equal(new Set(TEN_IDS.map((id) => FOLK[id].zh)).size, 10);
  for (const id of FOLK_IDS) {
    const p = FOLK[id]; assert.ok(personById[id]?.look, id); assert.ok(harbourById[p.home], p.home); assert.ok(p.born > 1520 && p.born < 1580 && p.grade >= 1 && p.grade <= 3); assert.ok(FIELDS[p.field], p.field); assert.ok(LEANS[p.likes] && LEANS[p.dislikes]); assert.ok(!p.nation || NATIONS[p.nation]);
    for (const k of Object.keys(p.skills)) assert.ok(SKILLS[k], k); for (const k of Object.keys(p.speaks || {})) assert.ok(SPEECH[k], `${id}: ${k}`); for (const k of p.pasts) assert.ok(PASTS[k], `${id}: ${k}`); for (const k of p.posts) assert.ok(POSTS[k], k); assert.ok(p.posts.length); for (const k of p.as) assert.ok(k === 'gunner' || FOLK[k]?.london, k);
    for (const k of ['join', 'full', 'leave', 'last', 'role', 'zh']) assert.ok(p[k]?.length > 1, `${id}.${k}`); assert.ok(p.sea.length > 1);
    if (!p.london) { assert.ok(p.meet.length > 60); assert.equal(p.ways.length, 2); for (const w of p.ways) { assert.ok(w.label && w.win && w.lose && SKILLS[w.skill], id); if (w.study) assert.ok(FIELDS[w.study], w.study); if (w.lean) assert.ok(LEANS[w.lean], w.lean); } }
  }
});

test('berths: alone one or two, more for a company, most under a flag', () => {
  const t = at(), room = () => t.game.partyInfo().room; assert.equal(room(), 1); t.s.player.fame = N.known; assert.equal(room(), 2); t.s.player.fame = 0; t.s.captain.skills.tongue = 5; assert.equal(room(), 2);
  assert.equal(at('london', 'company').game.partyInfo().room, 4); const c = at('london', 'crown'); assert.equal(c.game.partyInfo().room, 3); assert.ok(c.game.partyInfo().forms.find((f) => f.id === 'crown').now);
  board(c, 'ingrid', 'joost', 'ama'); assert.equal(c.game.setForm('alone').ok, false); assert.equal(c.game.setForm('company').ok, false); c.game.leaveParty('ama'); c.game.leaveParty('joost'); assert.ok(c.game.setForm('alone').ok); assert.equal(c.game.partyInfo().room, 1);
  c.s.service.trust.england = 0; assert.ok(c.game.partyInfo().forms.find((f) => f.id === 'alone').now); c.s.mode = 'sea'; assert.equal(c.game.setForm('alone').ok, false);
});

test('who is in the taverns depends on whom the captain sails for, and on the captain', () => {
  const count = (form, town = 'london', change) => { const n = {}; for (let i = 0; i < 900; i++) { const t = counted[form + town] ||= at(town, form); if (change) change(t.s); t.s.party.heard = {}; const g = t.game.strangerAt(); n[g ? FOLK[g.id].side : 'nobody'] = (n[g ? FOLK[g.id].side : 'nobody'] || 0) + 1; if (g) { n[g.id] = (n[g.id] || 0) + 1; n[`g${FOLK[g.id].grade}`] = (n[`g${FOLK[g.id].grade}`] || 0) + 1; } } return n; }, counted = {};
  const a = count(null), b = count('company'), c = count('crown'), of = (n, k) => n[k] / (900 - n.nobody); assert.ok(a.nobody > b.nobody && b.nobody > c.nobody);
  assert.ok(of(b, 'trade') > 0.6 && of(b, 'trade') > of(a, 'trade') * 1.5, `${of(a, 'trade')} ${of(b, 'trade')}`); assert.ok(of(c, 'crown') > 0.45 && of(c, 'crown') > of(a, 'crown') * 2, `${of(a, 'crown')} ${of(c, 'crown')}`);
  assert.ok(of(c, 'g3') > of(a, 'g3') * 2, `better people under a flag: ${of(a, 'g3')} ${of(c, 'g3')}`); assert.ok(TEN_IDS.every((id) => a[id] && b[id] && c[id]), 'everybody can turn up');
  const kind = count(null, 'london', (s) => { s.captain.traits = { heart: 'kind' }; s.captain.past = 'scholar'; for (const k of Object.keys(s.captain.lean)) s.captain.lean[k] = 0; for (const [k, L] of Object.entries(LEANS)) if (k === 'kind') { s.captain.traits = { [L.axis]: 'kind' }; } }); assert.ok(kind.yusuf > a.yusuf * 2, `${a.yusuf} ${kind.yusuf}`);
  assert.ok(count('company', 'venice').marietta > b.marietta * 1.3, 'near home more often');
});

test('a stranger stays for some days, is won or lost by a roll, and signs on for money', () => {
  const t = at('london', 'crown'), { s, game, G } = t; s.party.heard.london = { day: s.day, id: 'jeanne' }; assert.equal(game.strangerAt().id, 'jeanne'); s.day += 5; assert.equal(game.strangerAt().id, 'jeanne');
  G.rng = () => 0.999; game.strangerAt().run(); assert.ok(t.panels[0].choices.filter((c) => c.check).length === 2); press(t, /guns/); t.stand(); t.drain(); assert.ok(s.party.tried.jeanne); assert.equal(game.strangerAt(), null); assert.equal(s.party.crew.length, 0);
  s.party.tried = {}; s.party.heard.london = { day: s.day, id: 'jeanne' }; G.rng = () => 0.001; const gold = s.player.gold; game.strangerAt().run(); press(t, /guns/); press(t, /Go on/); press(t, /Shake hands/); t.drain(); assert.deepEqual(s.party.crew.map((m) => [m.id, m.post]), [['jeanne', 'gunner']]); assert.equal(s.player.gold, gold - N.sign[1]);
  assert.ok(G.fx('gun') >= 0.04 && G.standIn('gunner') === 'Jeanne Morel'); game.leaveParty('jeanne'); s.party.heard.london = { day: s.day, id: 'jeanne' }; game.strangerAt().run(); press(t, /again/); t.drain(); assert.ok(G.aboard('jeanne'), 'an old companion needs no roll');
  const a = at(); board(a, 'ingrid'); a.s.party.heard.london = { day: a.s.day, id: 'joost' }; a.game.strangerAt().run(); assert.ok(a.panels[0].choices.filter((c) => c.check).every((c) => c.disabled), 'no berth');
  const poor = at(); poor.s.player.gold = 5; poor.s.party.heard.london = { day: poor.s.day, id: 'ingrid' }; poor.G.rng = () => 0.001; poor.game.strangerAt().run(); press(poor, /climb/); press(poor, /Go on/); assert.ok(poor.panels[0].choices[0].disabled); press(poor, /Not after all/);
});

test('every one of the ten can be met, won and lost in every kind of inn', () => {
  for (const town of ['london', 'amsterdam', 'santiago', 'venice', 'goa']) for (const id of TEN_IDS) for (const luck of [0.001, 0.999]) for (const way of [0, 1]) {
    const t = at(town, 'crown'); t.s.party.heard[town] = { day: t.s.day, id }; t.G.rng = () => luck; const g = t.game.strangerAt(); assert.equal(g.id, id); g.run(); const p = t.panels.shift(); p.choices.filter((c) => c.check)[way].run(); let guard = 0;
    while (t.panels.length && guard++ < 6) { t.stand(); const q = t.panels.shift(); assert.ok(!/undefined|NaN|\[object/.test(text(q)), text(q)); (q.choices?.find((c) => /Go on|Shake/.test(c.label)) || q.choices?.find((c) => c.cancel))?.run(); if (q.type === 'building') break; } assert.equal(t.G.aboard(id), luck < 0.5, `${id} in ${town}`);
  }
});

test('posts, skills and interpreters: only the best counts, and an old hand is worth more', () => {
  const t = at('london', 'crown'), { s, game, G } = t, base = G.skill('wits').total; board(t, 'yusuf', 'joost'); assert.equal(G.skill('wits').total, base + 3); assert.equal(G.interpreter('latin').name, 'Yusuf ibn Harun'); assert.ok(G.language('arabic').total === 5);
  assert.ok(game.setPost('joost', 'purser')); assert.equal(game.setPost('joost', 'gunner'), false); const w = G.fx('wage'); s.party.crew[1].days = 400; assert.ok(G.fx('wage') > w); board(t, 'ama'); game.setPost('ama', 'purser'); assert.equal(s.party.crew[1].post, null);
  for (const m of s.party.crew) m.joined = s.day - 20; assert.equal(G.partyWages(10), 15 + 5 + 10); G.lean('kind'); G.lean('hard'); t.drain(); assert.ok(Number.isFinite(s.captain.mates.yusuf)); for (let i = 0; i < 9; i++) G.lean('kind'); t.drain(); assert.equal(s.captain.mates.yusuf, 5); assert.equal(G.skill('wits').parts.find((x) => /Yusuf/.test(x.label)).n, 4);
});

test('a companion can be saved or lost, once, and is remembered', () => {
  for (const [luck, lives] of [[0.001, true], [0.999, false]]) {
    const t = at('london', 'crown'), { s, game, G } = t; board(t, 'tome', 'pip'); s.mode = 'sea'; s.captain.fortune = 0; s.party.crew[0].hp = 0; s.party.edge = { id: 'tome', why: 'wound' }; G.rng = () => luck; const notes = G.state.captain.study.globe; G.flushEdge(); G.flushEdge(); assert.equal(t.panels.length, 1);
    press(t, /can be done/); t.stand(); t.drain(); assert.equal(G.aboard('tome'), lives); assert.equal(s.party.edge, null); assert.equal(!!s.party.gone.tome, !lives); if (!lives) { assert.ok(G.state.captain.study.globe > notes); assert.match(G.partyWords(), /Pip.*Tomé Vaz had gone ahead/); assert.equal(game.partyInfo().gone[0].name, 'Tomé Vaz'); assert.ok(game.canJoin('tome')); }
    s.party.edge = { id: 'pip', why: 'ill' }; G.flushEdge(); press(t, /keep talking/); t.stand(); t.drain(); if (!lives) { assert.equal(s.party.gone.pip.home, 1, 'a child goes home'); assert.ok(!/Pip/.test(G.partyWords())); assert.ok(!game.cityFolk.some((p) => p.id === 'pip')); game.talkTo('pip'); assert.equal(t.panels.length, 0); }
  }
});

test('years at sea: some die, most do not, hunger is worse, and a surgeon helps', () => {
  const run = (o = {}) => { let dead = 0; for (let i = 0; i < 60; i++) { const t = at('london', 'crown', i + 1), { s, G } = t; board(t, 'wayra', ...(o.doc ? ['yusuf'] : [])); if (o.doc) s.party.crew[1].post = 'surgeon'; s.mode = 'sea'; for (let d = 0; d < 300; d += 10) { s.ship.food = s.ship.water = o.hungry ? 0 : 50; s.life.dying = null; s.life.ill = null; s.life.hp = 12; s.day += 10; G.live({ sea: true, quiet: true }); } if (s.party.gone.wayra || s.party.edge?.id === 'wayra') dead++; assert.ok(s.party.crew.every((m) => m.hp >= 0 && m.hp <= N.health)); } return dead / 60; };
  const plain = run(), hungry = run({ hungry: true }), doc = run({ doc: true }); assert.ok(plain < 0.2, `${plain}`); assert.ok(hungry > 0.25 && hungry > plain * 1.5, `${hungry}`); assert.ok(doc <= plain + 0.05);
  const t = at('london', 'crown'); board(t, 'yusuf'); let y = 0; for (; y < 60 && !t.s.party.edge; y++) { t.s.day += 365; t.s.life.day = Math.floor(t.s.day) - 365; t.s.life.dying = null; t.s.life.hp = 12; t.G.live({ quiet: true }); } assert.ok(y < 60, 'nobody lives for ever');
});

test('they learn beside the captain: quickly at first, then slowly, and the seasoned more slowly', () => {
  for (const c of Object.values(GROWTH)) { assert.ok(c.steps.every((x, i) => !i || x - c.steps[i - 1] > (c.steps[i - 1] - (c.steps[i - 2] || 0)))); assert.equal(c.pace[0][0], 0); } for (const l of Object.values(LEANING)) for (const k of l) assert.ok(SKILLS[k]);
  const t = at('london', 'crown'), { s, game, G } = t; board(t, 'ingrid', 'tome'); const lv = (id) => s.party.grown[id].level, seen = []; for (let i = 0; i < 40; i++) { G.addXp('trade', 30); if (lv('ingrid') > seen.length) seen.push(i); } t.drain(); assert.ok(lv('ingrid') > lv('tome') && lv('tome') >= 1, `${lv('ingrid')} ${lv('tome')}`); assert.ok(seen[1] - seen[0] > seen[0], seen.join());
  G.partyXp('ingrid', 1e6); G.partyXp('tome', 1e6); const card = (id) => game.partyInfo().crew.find((m) => m.id === id); for (const id of ['ingrid', 'tome']) { assert.equal(card(id).next, null); assert.ok(card(id).skills.every((k) => k.n >= 1 && k.n <= 4), JSON.stringify(card(id).skills)); } assert.ok(G.skill('craft').parts.some((x) => /Ingrid/.test(x.label)));
  const was = JSON.stringify(s.party.grown.ingrid); game.leaveParty('ingrid'); G.addXp('trade', 500); assert.equal(JSON.stringify(s.party.grown.ingrid), was, 'nobody learns ashore, and nobody forgets');
  const mix = (branch) => { const n = {}; for (let i = 0; i < 60; i++) { const u = at('london', 'crown', i + 1); board(u, 'jeanne'); u.G.addXp(branch, 500); for (const k of Object.keys(u.s.party.grown.jeanne.skills)) n[k] = (n[k] || 0) + 1; } return n; }; const a = mix('trade'), b = mix('adventure'); assert.ok((a.tongue || 0) > (b.tongue || 0) && (b.craft || 0) > (a.craft || 0), JSON.stringify([a, b]));
});

test('somebody made in play: a wife takes a berth, a child does not, both stay, and both are saved', () => {
  const t = at(), { s, game, G } = t, look = { coat: 0x334455 }, wife = { id: 'made-1', name: 'Ann Test', role: 'Of the tavern', born: 1565, home: 'london', skills: { tongue: 2 }, posts: ['purser'], speaks: { french: 3 }, look }, child = { id: 'made-2', name: 'Tom Test', born: 1589, child: true, look };
  assert.ok(G.berthFree()); assert.equal(G.enrol(wife, { bond: 'wife', growth: 'fresh' }).post, 'purser'); assert.ok(!G.berthFree()); assert.ok(G.enrol(child, { bond: 'child', free: true, xp: 200 })); assert.equal(G.enrol(child), null, 'only once'); assert.equal(G.enrol({ id: 'x' }), null); assert.equal(G.enrol({ ...wife, id: 'pip' }), null);
  const i = game.partyInfo(); assert.deepEqual([i.taken, i.room, i.crew.length], [1, 1, 2]); assert.equal(i.crew[1].from, null); assert.ok(i.crew.every((m) => m.person.look && m.wage === 0 && m.bond)); assert.equal(G.partyWages(100), 0); assert.equal(game.leaveParty('made-1'), false); s.captain.mates['made-1'] = -3; G.partyAshore(); assert.ok(G.aboard('made-1')); G.lean('kind'); G.live({ sea: true });
  const g = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(s) }) }); assert.ok(g.load()); assert.deepEqual(g.state.party, JSON.parse(JSON.stringify(s.party))); assert.equal(g.partyInfo().crew[0].name, 'Ann Test'); assert.equal(g.state.captain.mates['made-1'], -2);
  const dead = []; t.bus.on('partydied', (x) => dead.push(x)); s.captain.fortune = 0; G.rng = () => 0.999; for (const id of ['made-1', 'made-2']) { s.party.edge = { id, why: 'ill' }; G.flushEdge(); press(t, /can be done/); t.stand(); t.drain(); } assert.deepEqual(dead, [{ id: 'made-1', bond: 'wife', home: false }, { id: 'made-2', bond: 'child', home: true }]); assert.equal(game.partyInfo().gone.length, 2); assert.match(G.partyWords(), /Ann Test had gone ahead/);
  const bad = JSON.parse(JSON.stringify(s)); bad.party.people = { a: null, b: { name: 3 }, 'made-3': { name: 'Half', born: 1570, skills: { magic: 4, eyes: 'x' }, posts: 'no' } }; bad.party.crew = [{ id: 'a' }, { id: 'made-3', bond: 'king', growth: 'weed' }]; bad.party.grown = { 'made-3': { xp: 'z', skills: { magic: 1 } }, zorro: {} }; const h = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(bad) }) }); assert.ok(h.load()); assert.equal(h.state.party.crew.length, 1); assert.deepEqual(h.state.party.grown['made-3'], { xp: 0, level: 0, skills: {}, by: {} }); h.partyInfo();
});

test('saves: the shipmate of before comes along, and nonsense is thrown out', () => {
  const load = (fn) => { const t = at(), raw = JSON.parse(JSON.stringify(t.s)); fn(raw); const g = createGame({ storage: memStore({ [SAVE_KEY]: JSON.stringify(raw) }) }); assert.ok(g.load()); return g; };
  let g = load((r) => { delete r.party; r.captain.mate = 'kit'; r.captain.mates = { kit: 4, pip: 2 }; }); assert.deepEqual(g.state.party.crew.map((m) => [m.id, m.post]), [['kit', 'purser']]); assert.equal(g.state.captain.mates.kit, 4); assert.ok(!('mate' in g.state.captain)); assert.ok(g.hasMet()); assert.equal(g.partyInfo().ashore[0].id, 'pip');
  g = load((r) => { r.party = { form: 'x', crew: [{ id: 'tome', post: 'king', hp: 'a' }, { id: 'tome' }, null, { id: 'nobody' }, { id: 'ama', post: 'purser' }, { id: 'joost', post: 'purser' }, { id: 'kit' }], heard: { atlantis: {}, london: { day: 1, id: 'zorro' } }, tried: { x: 1 }, gone: { kit: { day: 3, age: 20, place: 'at sea' } }, edge: { id: 'virji' } }; });
  assert.deepEqual(g.state.party.crew.map((m) => [m.id, m.post, m.hp]), [['tome', null, N.health], ['ama', 'purser', N.health], ['joost', null, N.health]]); assert.equal(g.state.party.edge, null); assert.deepEqual(g.state.party.heard, {}); assert.deepEqual(JSON.parse(JSON.stringify(g.state)), g.state);
});

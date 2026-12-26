/** Version 0.5: knowledge, linked finds, sealed letters, the tale of the sea-clock, tools. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rig } from './helpers.mjs';
import { createGame, repairState } from '../js/game/game.js';
import { createBus } from '../js/core/bus.js';
import { toWorld, CHARTS } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';
import { ENTRIES, entryById, farAway } from '../js/game/discoveries.js';
import { STARS } from '../js/game/data/stars.js';
import { NAMES, LOOKS } from '../js/game/data/names.js';
import { FIELDS, LESSONS, PAST_NOTES } from '../js/game/data/fields.js';
import { CATEGORIES } from '../js/game/data/catalog.js';
import { RELICS } from '../js/game/data/relics.js';
import { SEEKS } from '../js/game/data/seeks.js';
import { TALES, PAGES } from '../js/game/data/tales.js';
import { SITES } from '../js/game/data/sites.js';
import { TOOLS, BRANCHES } from '../js/game/data/workshop.js';
import { SHIPS } from '../js/game/data/ships.js';
import { ADVENTURES } from '../js/game/data/adventures.js';
import { SKILLS, PASTS, MATES, LEANS } from '../js/game/data/skills.js';
import { SEA_EVENTS, LANDING_ACTIONS } from '../js/game/data/events.js';
import { LANDINGS } from '../js/game/data/sights.js';
import { TUNE } from '../js/game/data/tuning.js';
import { SPEECH, SPEECH_IDS, FLUENCY, PAST_SPEECH } from '../js/game/data/speech.js';

const okCheck = (c, where) => { if (c.skill) assert.ok(SKILLS[c.skill], `${where}: skill ${c.skill}`); if (c.study) assert.ok(FIELDS[c.study], `${where}: study ${c.study}`); if (c.speech) assert.ok(SPEECH[c.speech], `${where}: speech ${c.speech}`); if (c.past) assert.ok(PASTS[c.past], `${where}: past ${c.past}`); if (c.mate) assert.ok(MATES[c.mate], `${where}: mate ${c.mate}`); if (c.lean) assert.ok(LEANS[c.lean], `${where}: lean ${c.lean}`); };
const master = (s, n = 40) => { for (const f of Object.keys(FIELDS)) s.captain.study[f] = n; };

test('content: every find has its words, its field and its category, and every need can be read', () => {
  const { game } = rig(1), G = game.G; assert.equal(new Set(ENTRIES.map((e) => e.id)).size, ENTRIES.length, 'ids are unique');
  for (const e of ENTRIES) {
    const N = NAMES[e.id]; assert.ok(N, `${e.id} has no words for people who know less`); assert.ok(FIELDS[N.field] && CATEGORIES[e.cat], e.id);
    assert.ok(N.at[0] <= N.at[1] && N.at[1] <= 10, e.id); if (N.at[0] > 0) assert.ok(N.seen[1].length > 20, `${e.id} seen`); assert.ok(N.kind[1].length > 20, `${e.id} kind`); if (N.folk) assert.ok(N.folk.less > 0 && N.folk.say.length > 20, e.id);
    if (e.kind !== 'sight') assert.ok(N.seen[0] && N.kind[0] && N.seen[0] !== e.name && N.kind[0] !== e.name, `${e.id} gives its name away`); assert.ok(LOOKS[e.cat]);
  }
  const needs = [...RELICS, ...SEEKS, ...Object.values(TOOLS), ...Object.values(SHIPS), ...ADVENTURES.flatMap((a) => Object.values(a.nodes).flatMap((n) => n.choices)), ...SEA_EVENTS.flatMap((e) => e.panel?.choices || [])].map((x) => x.needs).filter(Boolean);
  for (const n of needs) { const m = G.meets(n); assert.ok(m.list.every((x) => typeof x.ok === 'boolean' && x.text && !/undefined/.test(x.text)), JSON.stringify(n)); }
  for (const a of ADVENTURES) for (const [k, n] of Object.entries(a.nodes)) { assert.ok(n.choices.filter((c) => !c.needs).length >= 2, `${a.id}.${k} needs two ways that are open to anybody`); for (const c of n.choices) okCheck(c, `${a.id}.${k}`); }
  for (const a of Object.values(LANDING_ACTIONS)) okCheck(a, a.label); for (const f of Object.keys(FIELDS)) assert.ok(LESSONS[f]?.length); for (const [p, o] of Object.entries(PAST_NOTES)) { assert.ok(PASTS[p]); for (const f of Object.keys(o)) assert.ok(FIELDS[f]); }
  for (const s of Object.values(SHIPS)) for (const k of Object.keys(s.dice || {})) assert.ok(SKILLS[k], s.name);
});

test('what you know decides the name, the words and the pay of a page, and learning more opens it up', () => {
  const t = rig(4), { game } = t, s = game.state, G = game.G; s.captain.study.nature = 0; s.captain.skills.craft = s.captain.skills.tongue = -20;
  game.spotWild('minke'); const p = t.panels[0]; assert.equal(p.sight.name, 'A Breath and a Black Back'); assert.equal(p.sight.lore, null); assert.equal(p.sight.when, null); assert.ok(!JSON.stringify(p.page).includes('Minke')); assert.equal(p.looks.length, 2); const full = p.reward.full; assert.ok(p.reward.report < full); t.drain();
  const e = game.entry('minke'); assert.equal(e.tier, 0); assert.ok(e.need.rank > 0); assert.ok(game.submitReports().gold < full); assert.equal(game.unreported().length, 0);
  G.learn('nature', 3); assert.equal(game.tierOf('minke'), 1); assert.equal(game.nameOf('minke'), 'A Whale'); G.learn('nature', 30); assert.equal(game.nameOf('minke'), 'A Whale', 'there is nothing to compare it with'); assert.match(game.entry('minke').need.also[0].text, /blank page/i);
  s.ident.porpoise = 1; s.wild.porpoise = 1; G.checkNames(); assert.equal(game.nameOf('minke'), 'Minke Whale'); assert.ok(game.entry('minke').lore); delete s.wild.porpoise; delete s.ident.porpoise;
  const rest = game.unreported(); assert.equal(rest.length, 1); assert.ok(rest[0].again); const g = s.player.gold; game.submitReports(); assert.ok(s.player.gold > g); assert.equal(game.unreported().length, 0); t.drain();
  // places keep their names, but not their stories
  s.captain.study.globe = 0; game.discoverAt('race'); const q = t.panels.find((x) => x.type === 'discovery'); assert.equal(q.sight.name, entryById.race.name); assert.equal(q.sight.lore, null); assert.match(q.sight.short, /boiling/); t.drain();
  // a common thing needs hardly anything
  assert.ok(NAMES.gull.at[1] <= 1); G.learn('nature', 1); game.spotWild('gull'); assert.equal(game.tierOf('gull'), 2); t.drain();
});

test('every discovery keeps to the ladder of stars', () => {
  const tales = new Set(SEEKS.filter((x) => TALES[x.tale]).map((x) => x.find)), before = {}, count = [0, 0, 0, 0, 0, 0]; assert.deepEqual(Object.keys(STARS).sort(), ENTRIES.map((e) => e.id).sort());
  for (const e of ENTRIES) {
    const [stars, more = {}] = STARS[e.id], N = NAMES[e.id], seek = tales.has(e.id) ? SEEKS.find((x) => x.find === e.id).needs : {}, all = [more, e.def.needs || {}, seek]; count[stars]++;
    const skills = new Set([...(N.at[1] > 0 ? [N.field] : []), ...all.flatMap((n) => [...Object.keys(n.study || {}), ...Object.keys(n.skill || {})])]), pages = new Set(all.flatMap((n) => n.found || []).map((x) => [].concat(x)[0])); before[e.id] = [...pages];
    const [k, p] = [skills.size, pages.size], rule = { 1: k === 0 && p === 0, 2: k === 1 && p === 0, 3: k >= 1 && p >= 1 && !(k > 1 && p > 1), 4: k > 1 && p > 1, 5: k > 1 && p > 1 }[stars];
    assert.ok(rule, `${e.id}: ${stars} stars, ${k} studies, ${p} pages`); assert.equal(stars === 5, tales.has(e.id) || !!e.def.site, `${e.id}: a place to solve is for five stars, and only for them`); if (stars === 1) assert.deepEqual(N.at, [0, 0]);
  }
  const walk = (id, way = []) => { assert.ok(!way.includes(id), `${[...way, id].join(' > ')} goes round in a circle`); for (const x of before[id]) { assert.ok(entryById[x].stars <= entryById[id].stars, `${x} is harder than ${id}`); walk(x, [...way, id]); } }; for (const e of ENTRIES) walk(e.id);
  assert.ok(count[1] >= 6 && count[2] >= count[4] && count[4] >= 5 && count[5] >= 1, count.join()); console.log(`  stars: ${count.slice(1).join(', ')}`);
});

test('stars are told only of what has been found, or of what a letter asks for', () => {
  const t = rig(4), { game } = t, s = game.state, G = game.G; for (const f in s.captain.study) s.captain.study[f] = 40; assert.equal(game.starsOf('tilbury'), null); s.known.tilbury = 1; assert.equal(game.entry('tilbury').stars, null); assert.ok(!game.searchAreas().some((a) => 'stars' in a));
  game.discoverAt('tilbury'); t.drain(); assert.equal(game.starsOf('tilbury'), 1); assert.equal(game.tierOf('tilbury'), 2); assert.equal(game.starsOf('porpoise'), null); const r = game.takeSeek('puffing'); assert.ok(r.ok); assert.equal(game.starsOf('porpoise'), 2); assert.equal(game.seekView(r.quest.id).stars, 2);
  // a page that lacks an earlier one stays half understood, however much is known, and no die and no doctor changes that
  s.captain.skills.craft = s.captain.skills.tongue = 40; game.spotWild('shark'); const p = t.panels.find((x) => x.type === 'discovery'); assert.equal(p.page.tier, 1); assert.equal(p.looks.length, 0); assert.equal(p.page.need.also.length, 2); assert.equal(game.namePrice('shark'), null); t.drain();
  game.spotWild('seafire'); t.drain(); assert.equal(game.tierOf('shark'), 1); game.spotWild('porpoise'); t.drain(); assert.equal(game.tierOf('shark'), 2, 'now there is something to compare it with');
});

test('knowing the people who tell stories about a creature makes it easier to name', () => {
  const { game } = rig(4), s = game.state; for (const f in s.captain.study) s.captain.study[f] = 0; const bare = game.nameNeed('brent', 1).rank; s.captain.study.folk = 8; assert.equal(game.nameNeed('brent', 1).rank, bare - NAMES.brent.folk.less); assert.ok(NAMES.brent.folk.less >= 2);
});

test('looking closer, or asking, can make sense of a find on the spot, once', () => {
  let better = 0; for (let seed = 0; seed < 30; seed++) { const t = rig(seed), { game } = t, s = game.state; for (const f in s.captain.study) s.captain.study[f] = 0; s.captain.skills.craft = s.captain.skills.tongue = 4; game.spotWild('minke'); const p = t.panels.find((x) => x.type === 'discovery'); assert.equal(p.looks.length, 2); t.panels.length = 0; p.looks[seed % 2].run(); t.stand(); const was = t.panels.length; assert.ok(was); if (game.tierOf('minke') > 0) { better++; t.panels[0].choices[0].run(); const again = t.panels.find((x) => x.type === 'discovery'); assert.equal(again.state, 'known'); assert.equal(again.looks.length, 0); assert.equal(again.reward.fame, 0); } t.drain(); }
  assert.ok(better > 6 && better < 27, `${better} of 30`);
});

test('linked finds open only when the pages before them are found and understood well enough', () => {
  for (const x of RELICS.filter((r) => !r.quest)) {
    assert.equal(x.clues.length, 3); assert.ok(x.from.length && x.link.length > 100 && (x.site ? !x.ways && x.enter : x.ways.length === 3), x.id); for (const w of x.ways || []) okCheck(w, x.id);
    const t = rig(4), { game } = t, s = game.state, G = game.G; for (const f in s.captain.study) s.captain.study[f] = 0;
    const all = () => { for (const y of x.needs.found || []) { const [id] = [].concat(y); const e = entryById[id]; if (e.kind === 'sight') s.discoveries[id] ??= 1; else if (e.kind === 'wild') s.wild[id] ??= 1; else s.secrets[id] = { ...s.secrets[id], clues: 3, found: 1 }; } for (const k of x.needs.tool || []) s.tools[k] = 1; for (const a of x.needs.scene || []) s.captain.scenes[a] = 1; };
    all(); for (const [f, n] of Object.entries(x.needs.study || {})) s.captain.study[f] = TUNE.study.ranks[n]; s.day = Math.max(s.day, x.needs.since || 0);
    for (const y of x.needs.found) s.ident[[].concat(y)[0]] = 0; G.checkLinks(); if (x.needs.found.some((y) => NAMES[[].concat(y)[0]].at[0] > 0)) assert.equal(s.secrets[x.id]?.open, undefined, `${x.id}: "a black and white bird" is not enough`);
    for (const y of x.needs.found) { const [id, n = 1] = [].concat(y); s.ident[id] = n; } t.panels.length = 0; G.checkLinks(); assert.ok(s.secrets[x.id].open != null, `${x.id} opens`); const p = t.panels[0]; assert.equal(p.type, 'link'); p.choices[0].run(); assert.equal(s.quests.tracked, `secret:${x.id}`); s.mode = 'sea'; assert.ok(game.objective().target); G.checkLinks(); t.panels.length = 0; G.checkLinks(); assert.equal(t.panels.length, 0, 'said once');
  }
});

test('a page that hides more says that something about it is odd', () => {
  const { game } = rig(4), s = game.state; for (const f in s.captain.study) s.captain.study[f] = 0; s.discoveries.orford = 1; s.ident.orford = 0; assert.ok(game.entry('orford').nags); s.ident.orford = 1; assert.ok(!game.entry('orford').nags); s.discoveries.tilbury = 1; assert.ok(!game.entry('tilbury').nags);
});

test('linked finds stand in water that a ship can reach, and can be won', async () => {
  for (const c of Object.values(CHARTS)) await loadCoast(JSON.parse(readFileSync(new URL(`../data/${c.coast}`, import.meta.url))), c.id);
  for (const x of RELICS.filter((r) => !r.quest)) {
    const at = toWorld(x.lon, x.lat); let wet = 0; for (let i = 0; i < 24; i++) for (const r of [0.3, 0.6, 0.9]) wet += shoreDist(at.x + Math.cos(i / 3.82) * x.radius * r, at.z + Math.sin(i / 3.82) * x.radius * r) > 8; assert.ok(wet > 14, `${x.id} has ${wet} of 72 water`);
    const t = rig(4), { game } = t, s = game.state, G = game.G; s.mode = 'sea'; s.day = 1; G.rt.wx = { weather: x.sky[0], wind: 0.6 }; if (x.months) { while (!x.months.includes(new Date(Date.UTC(1588, 3, 1 + Math.floor(s.day))).getUTCMonth())) s.day += 5; s.day = Math.floor(s.day) + 0.5; } if (x.hours && x.hours[0] < x.hours[1]) s.day = Math.floor(s.day) + (x.hours[0] + x.hours[1]) / 48;
    assert.ok(!game.secretsNow(at).some((o) => o.id === x.id), `${x.id} is not there for a stranger`); s.secrets[x.id] = { clues: 3, open: 1 }; assert.ok(game.secretsNow(at).some((o) => o.id === x.id), x.id);
    if (x.site) continue; // solved on foot: wonders.test.mjs
    let n = 0; while (s.secrets[x.id].found == null) { assert.ok(++n < 30); s.secrets[x.id].tried = null; s.captain.uneasy = 0; game.openSecret(x.id); t.drain((p) => (p.type === 'event' && p.story ? n % 3 : -1)); }
    assert.ok(game.countFound(entryById[x.id].cat) >= 1); assert.ok(s.notes[x.id]);
  }
});

test('sealed letters: each can be taken when its needs are met, is answered by its find, and gives its hints one by one', () => {
  for (const x of SEEKS.filter((o) => !o.tale)) {
    const t = rig(6), { game } = t, s = game.state, G = game.G; assert.equal(x.hints.length, 3); assert.ok(entryById[x.find]); master(s); s.discoveries = Object.fromEntries(ENTRIES.filter((e) => e.kind === 'sight').map((e) => [e.id, 1])); for (const e of ENTRIES) if (e.kind === 'wild') s.wild[e.id] = 1; for (const e of ENTRIES) s.ident[e.id] = 2; delete s.ident[x.find]; delete s.wild[x.find]; delete s.discoveries[x.find];
    s.quests.done = SEEKS.filter((o) => o !== x).map((o) => `seek:${o.id}`); assert.ok(game.seekOffers().some((o) => o.id === x.id && !o.locked), x.id); const r = game.takeSeek(x.id); assert.ok(r.ok); game.track(r.quest.id); assert.ok(game.objective().text); assert.equal(game.objective().sheet, r.quest.id);
    G.seeksHome(); G.seeksHome(); G.seeksHome(); assert.equal(game.seekView(r.quest.id).hints.length, 3); assert.ok(!game.claimQuest(r.quest.id).ok);
    s.captain.study = Object.fromEntries(Object.keys(FIELDS).map((f) => [f, 0])); const e = entryById[x.find]; if (e.kind === 'wild') game.spotWild(x.find); else if (e.kind === 'sight') game.discoverAt(x.find); else game.findSecret(x.find); t.drain();
    if (game.tierOf(x.find) < 1) { assert.ok(!r.quest.ready, 'seen is not known'); assert.match(game.objective().text, /cannot say what it is/); } master(s); G.checkNames(); assert.ok(r.quest.ready, x.id); assert.ok(game.claimQuest(r.quest.id).ok); assert.ok(s.quests.done.includes(`seek:${x.id}`)); assert.ok(!game.seekOffers().some((o) => o.id === x.id)); t.drain();
  }
});

test('tools: each can be bought in its turn, and changes the dice or the ship', () => {
  const t = rig(6), { game } = t, s = game.state; s.player.gold = 1e5; assert.ok(!game.buyTool('spades').ok); master(s); s.player.lvl.adventure = 10; for (const e of ENTRIES) if (e.kind === 'sight') s.discoveries[e.id] = 1; s.secrets.seaclock = { found: 1 }; let left = Object.keys(TOOLS), n = 0;
  while (left.length) { assert.ok(++n < 12, `never: ${left}`); left = left.filter((k) => !game.buyTool(k).ok); } for (const b of game.toolTree()) assert.ok(b.name && b.nodes.length >= 3); assert.equal(Object.keys(BRANCHES).length, game.toolTree().length);
  s.mode = 'sea'; assert.ok(game.odds({ skill: 'hand', dc: 12 }).parts.some((p) => p.label === TOOLS.lead.name)); assert.ok(!game.odds({ skill: 'hand', dc: 12, ashore: true }).parts.some((p) => p.label === TOOLS.lead.name)); assert.ok(game.odds({ skill: 'eyes', study: 'nature', dc: 12 }).parts.some((p) => p.label === FIELDS.nature.name)); assert.ok(game.G.seaRank() >= SHIPS.balinger.sea + 0.5);
  s.ship.classId = 'surveyor'; assert.ok(game.odds({ skill: Object.keys(SHIPS.surveyor.dice)[0], dc: 12 }).parts.some((p) => p.label.startsWith(SHIPS.surveyor.name)));
});

test('lessons: one a day, dearer as you know more, and they teach', () => {
  const t = rig(6), { game } = t, s = game.state; s.player.gold = 1000; const c = game.lessonCost('folk'), n = game.study('folk').notes; assert.ok(game.takeLesson('folk').ok); assert.ok(game.study('folk').notes > n); assert.ok(!game.takeLesson('folk').ok); s.day += 1; assert.ok(game.takeLesson('folk').ok); assert.ok(game.lessonCost('folk') >= c); t.drain();
});

test('the tale of the sea-clock: from the burnt leaf to the last choice, solved as a player would', () => {
  const t = rig(11), { game, bus, storage } = t, s = game.state, G = game.G, seen = [], opened = []; for (const n of ['site', 'site:enter', 'site:leave']) bus.on(n, (d) => seen.push([n, d])); bus.on('open', (d) => opened.push(d));
  assert.ok(!game.seekOffers().some((o) => o.id === 'seaclock' && !o.locked)); for (const id of ['tilbury', 'reculver', 'dover']) { s.discoveries[id] = 1; s.ident[id] = 1; } s.secrets.pharos = { clues: 3, found: 1 }; s.ident.pharos = 1; Object.assign(s.captain.study, { relics: 5, globe: 3 }); s.player.gold = 200;
  const r = game.takeSeek('seaclock'); assert.ok(r.ok); const id = r.quest.id; t.drain(); assert.equal(opened.at(-1).id, id); assert.equal(s.quests.tracked, id); const T = TALES.seaclock;
  assert.ok(!game.answerRiddle(id, 'dover').ok); assert.ok(!game.answerRiddle(id, 'lyme').ok, 'only with a page that you have'); for (let i = 0; i < 3; i++) { let n = 0; while (game.seekView(id).hints.length <= i) { assert.ok(++n < 12); game.think(id); t.drain(); } } assert.equal(game.thinkOdds(id), null); assert.ok(game.answerRiddle(id, 'reculver').ok);
  s.mode = 'sea'; const at = toWorld(entryById.reculver.def.lon, entryById.reculver.def.lat); assert.ok(game.objective().target); G.rt.wx = { weather: 'clear', wind: 0.5 }; const o = game.secretsNow(at).find((x) => x.id === `tale:${id}`); assert.ok(o.ready && o.look); game.openSecret(o.id); t.drain((p) => (p.story ? 0 : -1)); assert.ok(r.quest.pages.includes('table'));
  const st = game.seekView(id).now; assert.equal(st.kind, 'name'); assert.ok(!JSON.stringify(st).includes('"ok"'), 'the answer is not given away'); assert.ok(!game.answerName(id, 0).ok); assert.ok(game.answerName(id, T.steps[2].options.findIndex((x) => x.ok)).ok);
  const step = T.steps[3]; assert.ok(LANDINGS.some((l) => l.id === step.place)); t.drain(); game.openLanding(step.place); const beach = t.panels.shift(), way = beach.choices.find((c) => c.label === step.hook); assert.ok(way); way.run(); assert.deepEqual(seen.at(-1), ['site:enter', { id: 'binham', quest: id }]);
  const D = SITES.binham, v = () => game.siteView(), go = (n) => { const x = game.siteMove(n); assert.ok(x.ok, `${n}: ${x.text}`); };
  go('vault'); assert.equal(game.siteTouch('painting').page, 'painting'); assert.ok(game.siteTouch('slab').page); assert.equal(game.siteTouch('key'), null, 'out of reach'); go('gateway'); assert.ok(!game.siteMove('tunnel').ok);
  const rope = (note) => game.siteTouch(Object.keys(D.things).find((k) => D.things[k].group === 'bells' && D.things[k].value === note)); for (let i = 0; i < 5; i++) rope(0); assert.ok(!v().open.tunnel); assert.ok(seen.some(([, d]) => d.what === 'wrong')); for (const n of D.tune.slice(0, 4)) assert.ok(!rope(n).solved); assert.ok(rope(D.tune[4]).solved); assert.ok(v().open.tunnel);
  go('tunnel'); go('fork'); game.save(); const other = createGame({ bus: createBus(), storage }); assert.ok(other.load()); assert.equal(other.state.mode, 'sea', 'a reload comes back to the ship'); other.G.enterSite(id); assert.equal(other.siteView().at, 'fork'); assert.ok(other.siteView().open.tunnel, 'and the gate is still open');
  assert.ok(game.siteTouch('prints').page); go('door'); go('clock'); assert.equal(game.siteTouch('wind').text, D.things.wind.no); assert.match(game.siteTouch('lever').text, /wound/); go('door'); go('fork'); go('fiddler'); assert.ok(game.siteTouch('key').solved); assert.equal(game.siteTouch('key').text, D.things.key.gone);
  go('fork'); go('door'); go('clock'); assert.ok(game.siteTouch('wind').solved); assert.match(game.siteTouch('lever').text, /not the night/); game.siteDial('moon', D.answer.moon - v().dial.moon); assert.match(game.siteTouch('lever').text, /The sea is not/); game.siteDial('tide', 1); game.siteDial('tide', -1); game.siteDial('tide', D.answer.tide); let n = 0; while (v().stage.hints.length < 3) { assert.ok(++n < 40); game.siteThink(); t.drain(); }
  const end = game.siteTouch('lever'); assert.ok(end.finished); assert.ok(v().finished); assert.ok(game.siteOver()); assert.ok(s.secrets.seaclock.found != null); assert.equal(seen.at(-1)[1].done, true); t.drain(); assert.equal(s.pending.filter((p) => p.type === 'secret').length, 0);
  assert.match(game.objective().text, /Dr Bewick/); s.mode = 'city'; const rep = game.taleReport('library'); assert.ok(rep); rep.run(); t.panels.shift().choices[2].run(); assert.ok(t.panels.find((x) => x.type === 'talk').rewards.length > 2); t.drain(); assert.ok(s.quests.done.includes('seek:seaclock')); assert.equal(game.taleReport('library'), null); assert.ok(!s.quests.active.length); assert.ok(game.buyTool('lead').ok);
});

test('the answers of the sea-clock follow from the clues that a player can see', () => {
  const D = SITES.binham, tide = 3 + (D.answer.moon * 48) / 60; assert.equal(tide, D.answer.tide, 'the flood is at three on the new moon, and 48 minutes later each day'); assert.match(D.things.slab.text, /low, high, middle, high, low/); assert.deepEqual(D.tune, [0, 2, 1, 2, 0]);
  for (const [k, n] of Object.entries(D.nodes)) for (const to of n.to) assert.ok(D.nodes[to].to.includes(k), `${k} and ${to} join both ways`); for (const x of Object.values(D.things)) { assert.ok(x.near.every((k) => D.nodes[k])); if (x.page) assert.ok(PAGES[x.page]); }
});

test('people talk about creatures without naming them, and a rumour is kept on its blank page', () => {
  const t = rig(5), { game } = t, s = game.state, G = game.G; let n = 0; for (let i = 0; i < 40; i++) { const h = G.hearsay(); if (h) n++; } const live = ENTRIES.filter((e) => e.kind === 'wild' && !farAway(e)); assert.equal(n, live.length); for (const e of live) { const x = game.entry(e.id); assert.equal(x.status, 'rumour'); assert.equal(x.name, undefined); assert.ok(!x.text.toLowerCase().includes(e.name.toLowerCase().replace('the ', '')), e.id); } assert.equal(Object.keys(s.wild).length, 0);
  assert.ok(game.rutter('living').every((x) => x.status !== 'found' || x.name)); assert.equal(game.rutter().length, ENTRIES.filter((e) => !farAway(e)).length); // the New World is not listed before its chapter opens
});

test('the right knowledge opens a way that others never see, and it leads somewhere', () => {
  let n = 0; for (const a of ADVENTURES) for (const [k, node] of Object.entries(a.nodes)) for (const c of node.choices.filter((x) => x.needs)) {
    n++; const t = rig(5), { game } = t, s = game.state; s.mode = 'sea'; s.player.gold = 100; for (const f in s.captain.study) s.captain.study[f] = 0; game.G.openScene(a.id, null, { node: k, marks: [] }); assert.ok(!t.panels[0].choices.some((x) => x.label === c.label)); t.panels.length = 0;
    master(s); for (const l of SPEECH_IDS) s.captain.speech[l] = 30; s.tools.lead = 1; s.secrets.aurora = { clues: 3, found: 1 }; game.G.openScene(a.id, null, { node: k, marks: [] }); const o = t.panels.shift().choices.find((x) => x.label === c.label); assert.ok(o?.opened, c.label); o.run(); assert.ok(t.panels.some((x) => x.text === c.out.text), c.label); t.drain();
  } assert.ok(n >= 10, `${n}`);
});

test('languages: not a study, begun by a lesson or by hearing them, and better with every use', () => {
  const t = rig(5), { game } = t, s = game.state, G = game.G; assert.equal(FLUENCY.length, TUNE.speech.levels.length); for (const f in s.captain.study) s.captain.study[f] = 0; s.captain.speech = {}; s.captain.mate = null; s.player.gold = 500;
  assert.ok(!Object.values(FIELDS).some((f) => /^languages?$/i.test(f.name))); assert.equal(FIELDS.tongues.name, 'Linguistics'); for (const [p, o] of Object.entries(PAST_SPEECH)) { assert.ok(PASTS[p]); for (const l of Object.keys(o)) assert.ok(SPEECH[l]); } for (const m of Object.values(MATES)) for (const l of Object.keys(m.speaks || {})) assert.ok(SPEECH[l]);
  assert.equal(game.languages().length, 0); const day = s.day; assert.ok(game.takeLanguage('latin').ok); assert.ok(s.day > day); assert.equal(game.language('latin').level, 1); assert.ok(!game.takeLanguage('latin').ok, 'one lesson a day'); s.day += 1; game.takeLanguage('latin'); s.day += 1; game.takeLanguage('latin'); s.day += 1; assert.equal(game.language('latin').level, 2); assert.equal(game.languageCost('latin'), null, 'the rest comes from use');
  // knowing how languages work is no help on a foreign deck, except that you learn faster there
  s.captain.study.tongues = 999; assert.equal(game.odds({ skill: 'tongue', speech: 'danish', dc: 10 }).parts.some((p) => p.label === 'Danish'), false); const fast = G.quickEar(); s.captain.study.tongues = 0; assert.ok(fast > G.quickEar());
  s.mode = 'sea'; const ship = (id, flag) => ({ id, kind: 'merchant', flag, name: 'X', goods: [], wants: [], stubborn: 0 }), dane = ship('a', 'denmark'); game.hailShip(dane); assert.equal(game.language('danish').points, 1); game.hailShip(dane); assert.equal(game.language('danish').points, 1, 'once for each ship'); assert.ok(!game.canChat(dane).ok); assert.ok(!game.chat(dane).ok);
  let n = 0; while (game.language('danish').level < 2) { assert.ok(++n < 12); const d = ship(`d${n}`, 'denmark'); game.hailShip(d); game.haggle(d, 'flatter'); } const d = ship('e', 'denmark'); assert.ok(game.canChat(d).ok); assert.ok(game.chat(d).text.length > 10); assert.equal(game.canChat(d), null); assert.ok(game.haggleOptions(d)[0].check.parts.some((p) => p.label === 'Danish' && p.n === game.language('danish').level));
  assert.equal(game.shipSpeech(ship('g', 'england')), null); s.party.crew = [{ id: 'griet', post: null, joined: 0, days: 0, hp: 8 }]; assert.equal(game.language('flemish').total, MATES.griet.speaks.flemish); assert.match(game.odds({ skill: 'wits', speech: 'flemish', dc: 12 }).parts.map((p) => p.label).join(), /Flemish, by Griet/); t.drain();
  // a day among people who speak it
  const cornwall = LANDINGS.find((l) => G.speechOf(l) === 'cornish'), wales = LANDINGS.find((l) => G.speechOf(l) === 'welsh'); assert.ok(cornwall && wales); for (const l of LANDINGS) if (l.lon > -3 && l.lon < 2.5) assert.equal(G.speechOf(l), null, l.id); assert.equal(G.speechOf(LANDINGS.find((l) => l.id === 'marken')), 'flemish'); game.openLanding(cornwall.id); t.drain(); const c = game.language('cornish').points; assert.ok(c >= 1); game.openLanding(cornwall.id); t.drain(); assert.equal(game.language('cornish').points, c);
  // a roll that used it teaches, won or lost
  const w = game.language('welsh').points; G.attempt({ title: 'x', check: { skill: 'tongue', speech: 'welsh', dc: 10 }, settle: () => ({ text: 'x' }) }); t.stand(); t.drain(); assert.ok(game.language('welsh').points > w);
});

test('an older captain gets the languages of their past, once', () => {
  const t = rig(5), raw = JSON.parse(JSON.stringify(t.game.state)); raw.captain.past = 'merchant'; delete raw.captain.speech; const s = repairState(raw); assert.equal(s.captain.speech.flemish, PAST_SPEECH.merchant.flemish); s.captain.speech = { klingon: 4, welsh: 3 }; const again = repairState(JSON.parse(JSON.stringify(s))); assert.deepEqual(again.captain.speech, { welsh: 3 });
});

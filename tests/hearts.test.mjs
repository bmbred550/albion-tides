/** Tavern girls: every talk, gift, page, keepsake and wish; what taverns keep to themselves; the wedding and the family. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './helpers.mjs';
import { GIRLS, girlById, KEPT, STEPS } from '../js/game/data/hearts.js';
import { GOODS } from '../js/game/data/goods.js';
import { SKILLS, LEANS } from '../js/game/data/skills.js';
import { SPEECH } from '../js/game/data/speech.js';
import { ICONS } from '../js/ui/icons.js';
import { entryById } from '../js/game/discoveries.js';
import { townOf } from '../js/game/data/towns/index.js';
import { repairState } from '../js/game/game.js';
import { freshHearts } from '../js/game/hearts.js';
import { harbourById, toWorld } from '../js/core/geo.js';
import { TUNE } from '../js/game/data/tuning.js';

const N = TUNE.hearts;
function go(t, town) { const h = harbourById[town], w = toWorld(h.lon, h.lat), s = t.game.state; s.mode = 'city'; s.pos.x = w.x; s.pos.z = w.z; t.panels.length = 0; }
function at(id, o = {}) { const t = rig(o.seed || 5), s = t.game.state, G = t.game.G; s.story.step = 6; s.player.gold = 5000; Object.assign(s.ship, { food: 6, water: 6, cargo: [] }); go(t, girlById[id].town); G.rng = () => o.rng ?? 0.3; return { ...t, G, s, g: girlById[id] }; }
const texts = (p) => JSON.stringify([p.title, p.text, p.rewards, p.choices?.map((c) => [c.label, c.hint])]);
const look = (t) => { t.stand(); const p = t.panels.shift(); assert.ok(p, 'no panel'); assert.ok(!/undefined|NaN|\{n\}|\[object/.test(texts(p)), texts(p)); return p; };
const pickOne = (t, re) => { const p = look(t), c = p.choices.find((x) => re.test(x.label)); assert.ok(c && !c.disabled, `${re} not in: ${p.choices.map((x) => x.label).join(' | ')}`); c.run(); return p; };
const open = (t) => { t.panels.length = 0; const d = t.game.girlDoor(t.g.house); assert.ok(d, t.g.id); d.run(); };
const has = (t, re) => t.panels[0].choices.some((c) => re.test(c.label));
const find = (t, id, tier = 2) => { const s = t.s, e = entryById[id]; if (e.kind === 'sight') s.discoveries[id] = s.day; else if (e.kind === 'wild') s.wild[id] = s.day; else s.secrets[id] = { clues: 3, found: s.day }; s.ident[id] = tier; };

test('the people: grown up, in a real inn, with words for everything', () => {
  assert.equal(GIRLS.length, 12); assert.equal(new Set(GIRLS.map((g) => g.id)).size, 12); assert.equal(new Set(GIRLS.map((g) => g.town)).size, 12);
  for (const g of GIRLS) {
    assert.ok(g.age >= 21, g.id); assert.ok(harbourById[g.town], g.town); if (townOf[g.town]) assert.equal(townOf[g.town].houses[g.house]?.kind, 'inn', g.id);
    assert.ok(SKILLS[g.skill] && SKILLS[g.second] && g.skill !== g.second && LEANS[g.temper], g.id); if (g.speech) assert.ok(SPEECH[g.speech], g.speech);
    for (const x of [...g.loves, ...g.likes]) assert.ok(GOODS[x], `${g.id} ${x}`); assert.ok(g.loves.length > 1 && g.likes.length > 2);
    assert.equal(g.talks.length, 3); for (const t of g.talks) assert.deepEqual(t.answers.map((a) => a.n).sort(), [0, 1, 2], `${g.id}: ${t.ask}`);
    assert.equal(entryById[g.page.find]?.kind, 'sight', g.page.find); if (g.wish.good) assert.ok(GOODS[g.wish.good]); else { assert.ok(entryById[g.wish.find], g.wish.find); assert.notEqual(g.wish.find, g.page.find); assert.ok(!KEPT[g.wish.find], 'a wish that only somebody else knows about'); }
    for (const k of ['meet', 'idle', 'story', 'yes', 'wed', 'role']) assert.ok(g[k]?.length > 5, `${g.id}.${k}`); assert.ok(g.wish.ask && g.wish.wait && g.wish.done && g.keep.name && g.keep.text && g.gift.love && g.gift.like && g.gift.dull); assert.equal(g.girls.length + g.boys.length, 6);
  }
  assert.equal(new Set(Object.keys(KEPT)).size, 12); assert.equal(STEPS.length, N.at.length + 1); assert.ok(ICONS.heart && ICONS.gift);
});

test('nobody looks up before the story has begun, and every inn on the list has a door to her', () => {
  const t = at('nan'); t.s.story.step = 1; assert.equal(t.game.girlDoor('tavern'), null);
  for (const g of GIRLS) { const u = at(g.id); assert.ok(u.game.girlDoor(g.house), g.id); if (g.town !== 'london') { u.game.openBuilding(g.house); let n = 0; while (u.panels.length && !u.panels[0].choices?.some((c) => c.icon === 'heart') && n++ < 5) look(u).choices.at(-1).run(); assert.ok(u.panels[0]?.choices.some((c) => c.icon === 'heart'), `${g.id}: no choice in the inn`); } }
});

test('from the first evening to the wish: the right answers, gifts and stories win her, and wrong ones do not', () => {
  for (const g of GIRLS) {
    const t = at(g.id, { rng: 0.02 }), H = t.s.hearts; for (const id of ['dover', 'goodwin', 'durdle', 'race', 'scilly']) find(t, id); open(t); pickOne(t, /Until/); assert.equal(H.warm[g.id], N.meet);
    let visits = 0; while ((H.warm[g.id] || 0) < N.at[3] && visits++ < 12) {
      t.s.day += 6; open(t); assert.equal(has(t, /marry/), false); t.G.addCargo(g.loves[visits % 2], 1); open(t);
      pickOne(t, /^Stay and talk/); const p = t.panels[0], best = visits <= 3 && g.talks[visits - 1].answers.find((a) => a.n === 2).label; if (best) look(t).choices.find((c) => c.label === best).run(); pickOne(t, /Go on/); assert.equal(has(t, /^Stay and talk/), false, 'once a visit'); assert.ok(p);
      if (has(t, /^Give her/)) { pickOne(t, /^Give her/); pickOne(t, new RegExp(GOODS[g.loves[visits % 2]].name)); pickOne(t, /Go on/); }
      if (has(t, /^Tell her about/)) { pickOne(t, /^Tell her about/); pickOne(t, /Go on/); }
      if (has(t, /^What have you/)) { pickOne(t, /^What have you/); pickOne(t, /Go on/); } if (has(t, /something to tell/)) { pickOne(t, /something to tell/); assert.ok(t.s.areas[g.page.find] || t.G.isFound(g.page.find), g.page.find); pickOne(t, /.*/); } if (has(t, /something for you/)) { pickOne(t, /something for you/); pickOne(t, /pocket/); }
    }
    assert.ok(visits >= 3 && visits <= 7, `${g.id}: ${visits} visits`); assert.ok(H.page[g.id] != null && H.keep[g.id] != null);
    t.s.day += 1; open(t); pickOne(t, /would like most/); pickOne(t, /.*/); assert.equal(H.wish[g.id], 'asked'); H.warm[g.id] = 89; t.s.day += 6; open(t); pickOne(t, /^Stay/); assert.ok(H.warm[g.id] < N.at[4], 'the last heart is the wish'); t.panels.length = 0;
    if (g.wish.good) t.G.addCargo(g.wish.good, 1); else find(t, g.wish.find, 1); open(t); const p = look(t); assert.equal(p.text, g.wish.done); assert.equal(H.wish[g.id], 'done'); assert.equal(t.game.girlDoor(g.house).hearts, 5); p.choices[0].run(); assert.ok(has(t, /marry/));
  }
  const t = at('nan'), H = t.s.hearts; open(t); pickOne(t, /^Stay/); const was = H.warm.nan; look(t).choices.find((c) => c.label === t.g.talks[0].answers.find((a) => a.n === 0).label).run(); assert.ok(H.warm.nan < was);
  t.G.addCargo('coal', 3); t.G.addCargo('copper', 1); open(t); pickOne(t, /^Give her/); assert.equal(has(t, /coal/i), false, 'coal is no present'); pickOne(t, /copper/i); assert.equal(t.G.have('copper'), 0); assert.equal(t.panels[0].text, t.g.gift.dull);
});

test('what only she knows is not told anywhere else, until she has told it', () => {
  for (const g of GIRLS) { const id = g.page.find, t = at(g.id); assert.equal(t.G.keptBy(id), g); for (let i = 0; i < 60; i++) { t.G.rng = Math.random; t.G.rumour(); } assert.equal(t.s.areas[id], undefined, `${id} was told in ${g.town}`); t.s.hearts.page[g.id] = 1; assert.equal(t.G.keptBy(id), null); }
  // She helps with a letter that is in the captain's pocket.
  const t = at('nan'); t.G.takeSeek('puffing'); t.panels.length = 0; const q = t.s.quests.active.find((x) => x.seek === 'puffing'); if (q) { t.s.hearts.met.nan = 1; t.s.hearts.warm.nan = 12; open(t); pickOne(t, /^What have you/); assert.equal(q.hints, 2); assert.match(look(t).text, /letter/); }
});

test('an old save has nobody in it, and a damaged one is mended', () => {
  const t = at('nan'), raw = JSON.parse(JSON.stringify(t.s)); delete raw.hearts; assert.deepEqual(repairState(raw).hearts, freshHearts());
  const bad = JSON.parse(JSON.stringify(t.s)); Object.assign(bad.hearts, { warm: { nan: 400, nobody: 3 }, last: { nan: 'cheesecake' }, told: { nan: 4 }, wish: { nan: 'maybe' }, wed: { id: 'nobody', day: 3 }, was: [{ id: 'x' }], cradle: { day: 'soon' } });
  const H = repairState(bad).hearts; assert.deepEqual([H.warm, H.last, H.told, H.wish, H.wed, H.was, H.cradle], [{ nan: 100 }, {}, {}, {}, null, [], null]);
});

// ---- the wedding, and what comes of it ---------------------------------------------------------------------------
const wed = (id, o) => { const t = at(id, o), h = t.s.hearts; t.s.party.crew = []; h.met[id] = 1; h.warm[id] = 100; h.wish[id] = 'done'; t.G.rng = () => 0.3; open(t); pickOne(t, /marry/); pickOne(t, /Will you marry/); pickOne(t, /priest/); return t; };
/** Lives on, a month at a time, taking the choice that `how` picks. Nobody falls ill meanwhile. */
function live(t, years, how = () => 0) {
  const seen = []; for (let i = 0; i < years * 12; i++) { t.s.day += 365.25 / 12; Object.assign(t.s.life, { hp: 10, ill: null, dying: null, day: Math.floor(t.s.day) - 1 }); for (const m of t.s.party.crew) m.hp = TUNE.party.health; t.s.party.edge = null; t.G.live({ sea: false }); let n = 0; while (t.panels.length && n++ < 12) { const p = look(t); seen.push(p); p.choices[Math.min(p.choices.length - 1, how(p))].run(); } } return seen;
}

test('every one of them can be married, sails along, and is told of on the last page', () => {
  for (const g of GIRLS) {
    const t = wed(g.id), p = look(t); assert.match(p.title, /and/); assert.equal(t.s.player.gold, 5000 - N.ring); assert.equal(t.s.hearts.wed.id, g.id); assert.ok(t.G.aboard(g.id)); assert.equal(t.game.girlDoor(g.house), null, 'she is aboard now');
    const m = t.game.partyInfo().crew.find((x) => x.id === g.id); assert.equal(m.age, g.age); assert.ok(m.person.look && m.posts.length && m.skills[0].n > 0, g.id); assert.match(t.G.familyWords(), new RegExp(g.name));
    const s = repairState(JSON.parse(JSON.stringify(t.s))); assert.equal(s.hearts.wed.id, g.id); assert.ok(s.party.crew.some((x) => x.id === g.id && x.bond === 'wife'));
  }
});

test('no wedding without a ring, a berth, or while there is a wife; the others stay friends', () => {
  const t = at('nan'), h = t.s.hearts; h.met.nan = 1; h.warm.nan = 100; h.wish.nan = 'done'; t.s.player.gold = 10; open(t); pickOne(t, /marry/); assert.ok(look(t).choices[0].disabled);
  t.s.player.gold = 5000; t.s.party.crew = []; for (const id of ['ingrid', 'yusuf', 'tome', 'wayra', 'hayato']) if (!t.game.canJoin(id)) t.game.joinParty(id); open(t); pickOne(t, /marry/); assert.ok(look(t).choices[0].disabled, 'there is no berth');
  const u = wed('nan'); u.panels.length = 0; go(u, 'lisbon'); u.s.hearts.met.filipa = 1; u.s.hearts.warm.filipa = 69; u.s.day += 9; u.g = girlById.filipa; open(u); pickOne(u, /^Stay/); look(u).choices.find((c) => c.label === u.g.talks[0].answers.find((a) => a.n === 2).label).run(); assert.ok(u.s.hearts.warm.filipa < N.at[3]);
});

test('children: at most one a year, named, without a berth, and like both of their parents', () => {
  const F = TUNE.family, t = wed('filipa'); t.panels.length = 0; let r = 3; t.G.rng = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; t.s.captain.skills.nerve = 5; const room = t.game.partyForms().find((x) => x.now).room;
  const seen = live(t, 22, (p) => (p.choices.length === 3 ? 1 : 0)), born = seen.filter((p) => /^A (son|daughter)$/.test(p.title)); assert.ok(born.length >= 2 && born.length <= F.most, `${born.length} births`); for (const p of born) assert.equal(new Set(p.choices.map((c) => c.label)).size, 3);
  const kids = t.G.family().children, all = kids.map((k) => t.s.party.people[k.id]); assert.equal(kids.length, born.length); assert.equal(new Set(kids.map((k) => k.name)).size, kids.length); const days = all.map((c) => c.bornDay); days.slice(1).forEach((d, i) => assert.ok(d - days[i] >= F.every));
  for (const c of all) { assert.equal(c.root.sire, 'nerve'); assert.equal(c.root.dam, girlById.filipa.skill); assert.ok(!['nerve', 'craft'].includes(c.root.own)); assert.ok(c.skills.craft > 1, 'the mother taught'); for (const sh of [16, 8, 0]) { const [a, b, x] = [t.s.player.avatar.skin, girlById.filipa.look.skin, c.look.skin].map((n) => (n >> sh) & 255); assert.ok(x >= Math.min(a, b) && x <= Math.max(a, b)); } }
  const eldest = t.game.partyInfo().crew.find((m) => m.id === kids[0].id); assert.ok(kids[0].age >= 16 && eldest.skills[0].n > 0 && eldest.posts.length); assert.equal(all[0].child, false); assert.equal(t.game.partyForms().find((x) => x.now).room, room); assert.ok(seen.some((p) => p.outcome && p.title.startsWith(all[0].name)));
  const s = repairState(JSON.parse(JSON.stringify(t.s))); assert.equal(s.party.crew.filter((m) => m.bond === 'child').length, kids.length); assert.deepEqual(s.party.people[kids[0].id].root, all[0].root); assert.match(t.G.familyWords(), /born aboard/);
});

test('small children are safe, and what happens on a quiet voyage is told afterwards', () => {
  const t = wed('haru'); t.panels.length = 0; t.s.hearts.cradle = { day: Math.floor(t.s.day), girl: true, mother: 'haru' }; t.G.live({ quiet: true }); assert.equal(t.panels.length, 0); t.G.flushEdge(); pickOne(t, /.*/); const c = t.s.party.crew.find((m) => m.bond === 'child'); assert.ok(c.free);
  t.G.rng = () => 0.0001; t.s.ship.crew = 30; for (let i = 0; i < 40; i++) { t.G.loseCrew(1); t.s.party.crew.filter((m) => m !== c).forEach((m) => { m.hp = 8; }); t.s.party.edge = t.s.party.edge?.id === c.id ? assert.fail('a baby is dying') : null; t.G.rt.partyEdge = null; t.panels.length = 0; } assert.ok(c.hp > 0);
});

test('a widowed captain can court again, and the children stay', () => {
  const t = wed('nan'); t.panels.length = 0; t.G.bear({ day: Math.floor(t.s.day), girl: false, mother: 'nan' }, 'Ned'); t.s.party.gone.nan = { day: Math.floor(t.s.day), age: 25, place: 'at sea' }; t.G.leaveParty('nan', true); t.G.live({}); t.panels.length = 0;
  assert.equal(t.s.hearts.wed, null); assert.equal(t.s.hearts.was[0].id, 'nan'); assert.equal(t.G.wifeOf(), null); assert.equal(t.G.family().children.length, 1); assert.match(t.G.familyWords(), /had been married to Nan Fairlie/); go(t, 'london'); assert.equal(t.game.girlDoor('tavern'), null);
  go(t, 'lisbon'); t.g = girlById.filipa; Object.assign(t.s.hearts, { met: { filipa: 1 }, warm: { filipa: 100 }, wish: { filipa: 'done' } }); open(t); assert.ok(has(t, /marry/));
});

test('the next captain: a grown child takes over, brothers and sisters are not its children, and nobody is married to the past', () => {
  const t = wed('nan'); t.panels.length = 0; const day = Math.floor(t.s.day); for (const [n, age] of [['Alice', 17], ['Hugh', 8]]) t.G.bear({ day: day - Math.ceil(age * 365.25), girl: n === 'Alice', mother: 'nan' }, n); t.G.keepFamily();
  t.game.die('test'); t.panels.length = 0; const h = t.G.heirs(), a = h.find((x) => /Alice/.test(x.name)); assert.ok(a.ok && a.bond === 'child' && h.some((x) => x.bond === 'wife')); assert.ok(t.G.succeed(a.id).ok); assert.match(t.s.player.name, /Alice/);
  assert.equal(t.s.hearts.wed, null); assert.equal(t.G.family().children.length, 0); assert.ok(t.G.aboard('nan')); t.panels.length = 0; t.s.day += 800; t.G.flushEdge(); assert.ok(!t.panels.some((p) => /^A (son|daughter)/.test(p.title))); assert.equal(repairState(JSON.parse(JSON.stringify(t.s))).hearts.wed, null);
});

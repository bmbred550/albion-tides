/**
 * Review mode: ?review lists the parts of the game, ?review=<id> opens one of them at once, and &way=<n> presses its nth button.
 * It plays with a made-up captain whose game is kept in memory (see main.js), so a saved voyage is never read and never written.
 * To add a stop, add an entry to STOPS: at: 'city' or 'sea' (with pos: [lon, lat]), and ways: [{ label, note, run({ game, G, s, ui }) }].
 */
import { h, icon } from './dom.js';
import { buildingSheet } from './buildings.js';
import { ENTRIES, entryById } from '../game/discoveries.js';
import { RELICS } from '../game/data/relics.js';
import { SEEKS } from '../game/data/seeks.js';
import { TALES } from '../game/data/tales.js';
import { STARS } from '../game/data/stars.js';
import { SEA_EVENTS } from '../game/data/events.js';
import { freshLife } from '../game/life.js';
import { TITLES } from '../game/data/careers.js';
import { dayOf } from '../game/calendar.js';
import { seasonSheet } from './life.js';
import { FIELD_IDS } from '../game/data/fields.js';
import { SITES } from '../game/data/sites.js';
import { TUNE } from '../game/data/tuning.js';
import { toWorld } from '../core/geo.js';
import { NATIONS } from '../game/data/nations.js';
import { freshService } from '../game/careers.js';
import { freshParty } from '../game/party.js';
import { FOLK, TEN_IDS } from '../game/data/party.js';
import { GIRLS } from '../game/data/hearts.js';
import { freshHearts } from '../game/hearts.js';
import { harbourById } from '../core/geo.js';
import { freshHonours } from '../game/honours.js';

/** For createGame({ storage }): forgets everything when the page is closed. */
export const forgetful = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };

const ranks = (s, o = {}) => { for (const f of FIELD_IDS) s.captain.study[f] = TUNE.study.ranks[o[f] ?? 0]; };
const quietly = (G, fn) => { const { panel, toast } = G; G.panel = G.toast = () => {}; try { return fn(); } finally { G.panel = panel; G.toast = toast; } };
const know = (s, ids, tier = 2) => { for (const id of ids) { const e = entryById[id]; if (e.kind === 'sight') s.discoveries[id] = 1; else if (e.kind === 'wild') s.wild[id] = 1; else s.secrets[id] = { clues: 3, found: 1 }; s.ident[id] = tier; } };
/** What the long quest asks for. */
const ready = (s) => { know(s, ['dover', 'reculver', 'pharos']); ranks(s, { relics: 4, globe: 2 }); };
const forget = (s, id) => { delete s.discoveries[id]; delete s.wild[id]; delete s.secrets[id]; delete s.ident[id]; delete s.paid[id]; };
/** The earlier pages that a hard find takes, gone except for those named. */
const only = (s, id, pages) => { for (const x of STARS[id][1]?.found || []) forget(s, x); know(s, pages, 1); };
const creature = (id, study, pages = []) => ({ G, s }) => { ranks(s, study); forget(s, id); only(s, id, pages); G.spotWild(id); };
const place = (id, study, pages = []) => ({ game, G, s }) => { ranks(s, study); forget(s, id); only(s, id, pages); G.rt.lastFind = -9; /* or a second find on one day gets no card */ game.discoverAt(id); };
/** The long quest, as it stands at a step. */
const tale = (step, pages, then, seek = 'seaclock') => (x) => {
  const { game, G, s } = x; s.quests.active = []; s.quests.done = []; const need = SEEKS.find((o) => o.id === seek); forget(s, need.find); ready(s); know(s, need.needs.found); ranks(s, { relics: 4, globe: 2, ...need.needs.study });
  const q = quietly(G, () => game.takeSeek(seek)).quest; q.step = step; q.pages = [...TALES[need.tale || seek].start, ...pages]; s.quests.tracked = q.id; then ? then(q, x) : G.emit('open', { sheet: 'quest', id: q.id });
};
/** The same for the quest of the Baltic. Step -1 is the letter. */
const star = (step, pages, then) => (x) => {
  const { game, G, s } = x; s.quests.active = []; s.quests.done = []; forget(s, 'stjerneborg'); know(s, ['kullen', 'uraniborg', 'amber', 'frauenburg']); ranks(s, { globe: 7, relics: 5 }); G.giveGift('kingletter'); if (step < 0) return void game.takeSeek('newstar');
  const q = quietly(G, () => game.takeSeek('newstar')).quest; q.step = step; q.pages = ['sophie', ...pages]; s.quests.tracked = q.id; then ? then(q, x) : G.emit('open', { sheet: 'quest', id: q.id });
};
const under = (at, got, done, open = {}) => (q, { G }) => { const T = SITES.stjerneborg.things; q.site = { at, got, open, dial: { pole: T.pole.start, height: T.height.start }, rung: [], think: {}, bad: 0, done }; G.enterSite(q.id); };
const below = (at, got, done, open = {}) => (q, { G }) => { const T = SITES.binham.things; q.site = { at, got, open, dial: { moon: T.moon.start, tide: T.tide.start }, rung: [], think: {}, bad: 0, done }; G.enterSite(q.id); };
/** The same for the Sunken Palace: at step, with pages; at: where one stands in it, and what is done. */
const sunk = (step, pages, at, done = [], dial = {}) => ({ G, s, game }) => {
  s.quests.active = []; s.quests.done = []; forget(s, 'sunken'); know(s, ['olympia', 'andromeda']); ranks(s, { relics: 5, globe: 4 }); const q = quietly(G, () => game.takeSeek('carp')).quest, D = SITES.sunken; q.step = step; q.pages = ['lausus', ...pages]; s.quests.tracked = q.id;
  if (!at) return G.emit('open', { sheet: 'quest', id: q.id }); const open = {}; for (const [k, g] of Object.entries(D.gates)) if (done.includes(g.until)) open[k] = true;
  q.site = { at, got: Object.fromEntries([...pages, ...done].map((x) => [x, true])), open, dial: { row: D.things.row.start, place: D.things.place.start, ...dial }, rung: [], think: {}, bad: 0, done: Object.fromEntries(done.map((x) => [x, true])) }; G.enterSite(q.id);
};
/** In a place to solve: at a node, with stages done and dials set. */
const inside = (at, done = {}, got = {}, dial = {}, open = {}) => (q, { G }) => { const D = SITES[G.taleStep(q.id).site]; q.site = { at, got, open, dial: { ...Object.fromEntries(Object.entries(D.things).filter(([, t]) => t.kind === 'dial').map(([k, t]) => [k, t.start])), ...dial }, rung: [], think: {}, bad: 0, done }; G.enterSite(q.id); };
const deck = (flag, name, speech) => ({ game, G, s }) => { s.captain.speech = { ...speech }; s.party.crew = []; game.hailShip(Object.assign(quietly(G, () => game.spawnNpc(Math.random, { x: 0, z: 0 })), { kind: 'merchant', flag, name, hostile: false, mood: 'calm', heard: false })); };
const letter = (tier) => ({ G, s }) => { ranks(s, { nature: 3 }); forget(s, 'garefowl'); s.quests.active = []; s.quests.done = SEEKS.filter((x) => x.id !== 'elder').map((x) => `seek:${x.id}`); know(s, ['puffin'], tier); G.openBuilding('adventurers'); };
const scene = (id, node, study, speech, mate = null) => ({ G, s }) => { ranks(s, study); s.captain.speech = { ...speech }; s.party.crew = mate ? [{ id: mate, post: null, joined: s.day, days: 0, hp: 8 }] : []; delete s.captain.scenes[id]; s.pending = []; G.openScene(id, null, { node, marks: [] }); };

/** A captain in good health, with an empty past. */
const reborn = (s, G, hp) => { s.life = { ...freshLife(), day: Math.floor(s.day) }; s.pending = []; s.captain.fortune = 2; G.maxHealth(); G.childhood(); if (hp) s.life.hp = hp; };
const event = (id, study) => ({ G, s }) => { reborn(s, G); ranks(s, study); G.eventPanel(SEA_EVENTS.find((e) => e.id === id).panel); };
/** A life of so many years, made up from the Rutter. */
const lived = (years, pages, cause, more) => ({ game, G, s, ui }) => {
  const day = s.day, all = ENTRIES.slice().sort((a, b) => a.stars - b.stars).slice(0, pages); reborn(s, G); for (const e of ENTRIES) forget(s, e.id); know(s, all.map((e) => e.id)); s.day = years * 365 + 40.5;
  for (const a of [30, 40, 50, 60]) { const b = s.life.born, d = dayOf(b.y + a, b.m, b.d); if (d < s.day) s.life.story.push({ day: d, text: `Turned ${a}.`, icon: 'sun' }); }
  all.forEach((e, i) => { const at = 3 + ((i + 1) / (pages + 1)) * (s.day - 9) + (i % 3) * 7; if (e.kind === 'sight') s.discoveries[e.id] = at; else if (e.kind === 'wild') s.wild[e.id] = at; else s.secrets[e.id].found = at; });
  const was = { player: { fame: s.player.fame, gold: s.player.gold, title: s.player.title }, voyages: s.flags.voyages, wins: s.flags.wins }; s.life.day = Math.floor(s.day); more(s, G); s.player.title = TITLES.filter((t) => t.fame <= s.player.fame).at(-1).name; game.die(cause); Object.assign(s.player, was.player); s.flags.voyages = was.voyages; s.flags.wins = was.wins; s.day = day; for (const e of ENTRIES) forget(s, e.id); ui.rebirth = () => reborn(s, G);
};

/** With these people aboard, trusted by England, and with a company. */
const sailing = (s, ids) => { s.story.step = 6; s.player.gold = 3000; s.service = { ...freshService() }; s.service.trust.england = 60; s.service.job = 'seadog'; s.patrons.company = { name: 'Reed & Company', day: 90, till: 400, ripe: 380, stakes: { sanderson: 0.25 }, posts: { london: 2 }, seen: s.day - 5, shared: s.day - 200, best: 1, news: [] }; s.party = { ...freshParty(), form: 'crown' }; if (s.ident.dover == null) know(s, ['dover', 'tilbury']);
  ids.forEach((id, i) => { s.party.crew.push({ id, post: FOLK[id].posts.find((k) => !s.party.crew.some((m) => m.post === k)) || null, joined: Math.floor(s.day) - 100 * (i + 1), days: 60 + 130 * i, hp: 8 - i }); s.party.grown[id] = { xp: 90 + 240 * i, level: i > 1 ? 2 : i, skills: i ? { hand: 1, ...(i > 1 ? { eyes: 1 } : {}) } : {}, by: {} }; s.captain.mates[id] = 5 - i; s.party.known[id] = 1; }); };
/** In the tavern of a girl, with so many hearts. */
const beside = (g, n) => ({ s, G, game }) => { s.story.step = 6; s.player.gold = 3000; s.party = { ...freshParty() }; const at = harbourById[g.town], p = toWorld(at.lon, at.lat), H = s.hearts = freshHearts(); s.pos.x = p.x; s.pos.z = p.z; if (n) { H.met[g.id] = 1; H.warm[g.id] = n > 4 ? 100 : TUNE.hearts.at[n - 1]; } if (n > 4) { H.wish[g.id] = 'done'; H.page[g.id] = H.keep[g.id] = 2; } G.addCargo(g.loves[0], 2); game.girlDoor(g.house).run(); };
/** Four honours, one of them worn. */
const honoured = (s) => { s.honours = { ...freshHonours(), won: { scourge: 600, wonders: 1900, elcano: 2900, babel: 3300 }, worn: 'elcano', saved: 2 }; };
/** At the seat of a government, or in the guild: with professions, trust and an office as Rowen's points write them. */
const serve = (o, then) => (x) => { const { G, s } = x; reborn(s, G); ranks(s, { nature: 5, folk: 5, globe: 6, tongues: 4, relics: 5 }); s.service = freshService(); for (const b of ['adventure', 'trade', 'battle']) s.player.lvl[b] = 10; const v = s.service; for (const id of o.mastered || []) v.mastered[id] = 1; Object.assign(v.trust, o.trust); v.job = o.job || null; then(x); };

// A still lookout in the real sea scene. Offsets are relative to the berth.
// The ship starts behind the camera so the player can take the helm immediately.
const shores = [
  ['london','London',55,0,-0.65,5],
  ['venice','Venice',-22,-143,0,6],
  ['sakai','Sakai',-3,4,.72,4],
  ['matavai','Matavai',0,-5,2.81,4],
  ['amsterdam','Amsterdam',19,-12,Math.PI,6],
];
function lookout(ctx, s, shore) {
  const [id, , dx, dz, heading, height] = shore;
  const {lon,lat} = harbourById[id], p = toWorld(lon,lat);
  Object.assign(s.pos, {x:p.x+dx,z:p.z+dz,heading});
  const hud = document.getElementById('ui');
  const bar = h('nav.shore-bar', null, ...shores.map(([key,name]) =>
    h('a', {href:'?review=shore-'+key, class:key===id?'active':''}, name)),
    h('button', {onClick:()=>{ctx.shoreView=null; hud.style.visibility=''; bar.remove(); ctx.input.clear(); }}, 'Sail'));
  hud.style.visibility='hidden';
  document.body.append(bar);
  ctx.shoreView = camera => {
    const x=Math.sin(heading), z=-Math.cos(heading);
    camera.position.set(s.pos.x+x*9, height, s.pos.z+z*9);
    camera.lookAt(s.pos.x+x*30, height-.6, s.pos.z+z*30);
    camera.fov = camera.aspect<1 ? 65 : 42;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
}

export const STOPS = [
  { id: 'heir', icon: 'ship', title: 'Pass on the ship', at: 'sea', pos: [1.36, 51.1],
    ways: [{ label: 'The last page, with three aboard', note: 'Choose who goes on', run: ({ game, s, G }) => { sailing(s, ['yusuf', 'ingrid', 'griet']); reborn(s, G); game.die('storm'); } }] },
  { id: 'party', icon: 'crew', title: 'The party', at: 'city',
    ways: [{ label: 'Four aboard, under a flag', run: ({ s, ui }) => { sailing(s, ['yusuf', 'tome', 'jeanne', 'joost']); s.party.gone = { wayra: { day: Math.floor(s.day) - 90, age: 25, place: 'at sea' } }; ui.openJournal('party'); } },
      ...TEN_IDS.map((id) => ({ label: `${FOLK[id].name}, at the corner table`, run: ({ s, G }) => { sailing(s, []); s.party.heard[G.port()] = { day: Math.floor(s.day), id }; G.strangerAt().run(); } })),
      { label: 'The tavern, with somebody in the corner', run: ({ s, G }) => { sailing(s, []); s.party.heard[G.port()] = { day: Math.floor(s.day), id: 'ingrid' }; G.openBuilding('tavern'); } },
      { label: 'Tom\u00e9 Vaz is dying', run: ({ s, G }) => { sailing(s, ['tome', 'yusuf']); s.party.edge = { id: 'tome', why: 'ill' }; G.rt.partyEdge = null; G.flushEdge(); } }] },
  { id: 'hearts', icon: 'heart', title: 'Tavern girls', at: 'city',
    text: 'Twelve women in twelve taverns. A friendship is worth something, and may end in a wedding.',
    ways: [...GIRLS.map((g) => ({ label: `${g.name}, ${harbourById[g.town].short || harbourById[g.town].name}`, run: beside(g, 0) })), { label: 'A friend, with a page and a keepsake', run: beside(GIRLS[0], 3) }, { label: 'What she wishes for', run: beside(GIRLS[1], 4) }, { label: 'The proposal', run: beside(GIRLS[6], 5) }],
    answers: GIRLS.map((g) => `${g.first}: ${g.talks.map((x) => `"${x.answers.find((a) => a.n === 2).label}"`).join(', ')}.`) },
  { id: 'honours', icon: 'fame', title: 'Achievements', at: 'city',
    text: 'Twenty-six of them, and none is easy. Each gives an honour, which can be worn, and which stands on the last page.',
    ways: [{ label: 'The list, with four earned', run: ({ s, G, ui }) => { reborn(s, G); honoured(s); ui.openHonours(); } },
      { label: 'The last page, with its honours', run: lived(31, 260, 'age', (s) => { s.player.fame = 2100; s.flags.voyages = 88; s.flags.wins = 24; honoured(s); }) }],
    answers: ['The lap of the world counts from London to London, whichever way round. Being towed home breaks it.', 'Whatever has already been earned is noticed the next time that the game saves itself.', 'An old captain who is nursed ashore and keeps Fortune in hand can reach eighty.'] },
  { id: 'careers', icon: 'quill', title: 'Professions', at: 'city',
    text: 'Three trees of professions, after Uncharted Waters Online. One is worn at a time, learnt by working in it, and opens the next.',
    ways: [{ label: 'The papers in the guild, at the beginning', run: serve({}, ({ G }) => G.emit('open', { sheet: 'careers', tab: 'adventure' })) },
      { label: 'The same, with four mastered', run: serve({ mastered: ['novexplorer', 'explorer', 'surveyor', 'excavator'], job: 'surveyor' }, ({ G }) => G.emit('open', { sheet: 'careers', tab: 'adventure' })) },
      { label: 'The merchant\'s tree', run: serve({ mastered: ['novmerchant', 'provisioner'], job: 'provisioner' }, ({ G }) => G.emit('open', { sheet: 'careers', tab: 'trade' })) }] },
  { id: 'governments', icon: 'flag', title: 'Six governments', at: 'city',
    text: 'Each government has a man at a desk, errands, and two offices that no other country has.',
    ways: Object.entries(NATIONS).map(([n, N]) => ({ label: `${N.name}: ${N.place}`, run: serve({ trust: { [n]: 75 } }, ({ G }) => G.openSeat(n)) })),
    answers: ['An errand is worth 5 to 11 trust; a letter to another ocean is worth most.', 'The first office of a country is given at 25, the highest at 70.', 'Entering a service costs 15 with each rival. England is the rival of Spain and Portugal, for example.', 'A sealed letter can be read on the way. It teaches Linguistics; when it goes wrong it costs 6 trust, and a rival pays for what is in it.', 'The East India Company and the Dutch company want a trading company of your own first.'] },
  { id: 'chart', icon: 'chart', title: 'Tap the chart, and sail there', at: 'sea', pos: [1.36, 51.1],
    text: 'Tap any point on the chart. A dotted line shows the way round the land, and the helmsman takes the ship there. Tap London to go home. Touching the steering wheel gives you the ship back at any time.',
    ways: [{ label: 'Open the chart', note: 'Then tap a point, and "Sail here"', free: true, run: ({ ui }) => ui.openMap() }] },
  { id: 'life', icon: 'health', title: 'A captain can die', at: 'sea', pos: [1.36, 51.1],
    text: 'Wounds and sickness take health, and it comes back slowly. At nothing, the dice decide: three good rolls before three bad ones.',
    ways: [{ label: 'A choice that can cost health', run: event('bigsea', { globe: 2 }) }, { label: 'Somebody has to go up the mast', run: event('topmast', {}) }, { label: 'Ship\'s fever', note: 'With herbs, for a captain who knows plants', run: ({ G, s }) => { reborn(s, G); ranks(s, { nature: 3 }); G.fallIll('fever'); } },
      { label: 'Between life and death', note: 'Roll it out: you may live, or see the last page', run: ({ game, G, s }) => { reborn(s, G); game.hurt(99, 'board'); G.flushEdge(); } },
      { label: 'The last page of a short life', run: lived(1, 6, 'storm', (s, G) => { s.player.fame = 60; s.flags.voyages = 8; s.flags.wins = 1; G.maxHealth(); s.life.sea = 71; s.life.story.push({ day: 130, text: 'Fell ill: ship\'s fever.', icon: 'flame' }, { day: 137, text: 'Got over ship\'s fever.', icon: 'health' }); }) },
      { label: 'The last page of a long life', run: lived(38, 41, 'age', (s) => { s.player.fame = 2300; s.player.gold = 6400; s.flags.voyages = 131; s.flags.wins = 24; s.life.sea = 1460; s.life.scars = [{ id: 'eye', day: 900 }, { id: 'chest', day: 9000 }]; ranks(s, { nature: 9, relics: 6, globe: 7, folk: 5 }); s.captain.speech = { french: 21, flemish: 13 };
        for (const [day, text, icon] of [[24, 'Fell ill: ship\'s fever.', 'flame'], [31, 'Got over ship\'s fever.', 'health'], [300, 'Bought a Thames Hoy.', 'ship'], [900, 'Nearly died of a wound, in a fight at sea, and kept one eye.', 'health'], [1500, 'Read natural history at Gresham College for a season.', 'book'], [4100, 'Captured the Black Joan.', 'pirate'], [9000, 'Nearly died of a fever on the lungs, and kept a short breath.', 'health']]) s.life.story.push({ day, text, icon }); }) }] },
  { id: 'years', icon: 'sun', title: 'Years go by', at: 'city',
    text: 'Time is part of the price of everything. The ship lies in dock after a voyage, a season ashore takes three months, and the calendar keeps your diary.',
    ways: [{ label: 'A season ashore', run: ({ s, G, ui }) => { reborn(s, G, 5); ranks(s, { nature: 2, relics: 1 }); ui.open(seasonSheet(ui)); } }, { label: 'A bed with the sisters', note: 'At St Paul\'s, when you are hurt or ill', run: ({ s, G }) => { reborn(s, G, 3); G.openBuilding('church'); } },
      { label: 'The calendar and the diary', run: ({ s, G, ui }) => { reborn(s, G); half(s); const d = Math.floor(s.day); s.discoveries.beachy = d - 9; s.wild.porpoise = d - 6; s.life.story.push({ day: d - 14, text: 'Fell ill: marsh ague.', icon: 'rat' }, { day: d - 10, text: 'Got over marsh ague.', icon: 'health' }); ui.openCalendar(); } },
      { label: 'Your health, in the journal', run: ({ s, G, ui }) => { reborn(s, G, 6); s.life.scars = [{ id: 'eye', day: 30 }, { id: 'rib', day: 90 }]; ui.openJournal('captain'); } }] },
  { id: 'stars', icon: 'star', title: 'Stars: how hard a discovery is', at: 'sea', pos: [1.3, 50.85],
    text: 'One star is known at a glance. Two take a study. Three take a study and an earlier page. Four take several of both. Five add a place to solve. The stars stay hidden until you find the thing, or a letter asks for it.',
    ways: [{ label: '1 star: a gull, no studies', run: creature('gull', {}) }, { label: '2 stars: a puffin, no studies', run: creature('puffin', {}) }, { label: '2 stars: the same, Natural history 3', run: creature('puffin', { nature: 3 }) },
      { label: '3 stars: a dolphin, with the study', note: 'But nothing to compare it with', run: creature('dolphin', { nature: 5 }) }, { label: '3 stars: the same, with an earlier page', run: creature('dolphin', { nature: 5 }, ['porpoise']) },
      { label: '4 stars: one of two studies and pages', run: creature('shark', { nature: 7 }, ['porpoise']) }, { label: '4 stars: everything it takes', run: creature('shark', { nature: 7, globe: 2 }, ['porpoise', 'seafire']) },
      { label: '5 stars: the letter that asks for it', run: tale(0, []) }] },
  { id: 'names', icon: 'leaf', title: 'What you know changes what you see', at: 'sea', pos: [1.3, 50.85],
    text: 'The same discovery, seen by captains who know different things. The name, the description, the pay and the hint about what to study all change.',
    ways: [
      { label: 'A whale: no studies at all', run: creature('minke', {}) }, { label: 'A whale: Natural history 3', run: creature('minke', { nature: 3 }) }, { label: 'A whale: Natural history 10', note: 'And a page on a porpoise to compare it with', run: creature('minke', { nature: 10 }, ['porpoise']) },
      { label: 'A goose: Natural history 1', run: creature('brent', { nature: 1 }) }, { label: 'The same goose: customs 3 as well', note: 'Knowing the stories lowers what you need', run: creature('brent', { nature: 1, folk: 3 }) },
      { label: 'A castle: no studies at all', run: place('tintagel', {}) }, { label: 'The same castle: Antiquities 5, customs 3', note: 'And two other castles of the west in the Rutter', run: place('tintagel', { relics: 5, folk: 3 }, ['mount', 'caernarfon']) }] },
  { id: 'letters', icon: 'letter', title: 'Sealed letters, and what counts as a prerequisite', at: 'city',
    text: 'The letter about the garefowl needs a puffin in your Rutter. A bird that you could not name does not count. A bird that you half know does.',
    ways: [{ label: 'You drew "something", and cannot say what', run: letter(0) }, { label: 'You know roughly what it is', run: letter(1) }, { label: 'All the letters at the guild', run: ({ G, s }) => { s.quests.active = []; s.quests.done = []; ranks(s, { nature: 3, folk: 2, relics: 2 }); G.openBuilding('adventurers'); } }] },
  { id: 'sunken', icon: 'letter', title: 'The Sunken Palace, step by step', at: 'sea', pos: [28.99, 40.96],
    text: 'Fish from the Cellar, the five-star quest of the Middle Sea. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. The lady in the bag', run: sunk(0, []) }, { label: '2. The Frenchman\'s papers', run: sunk(1, []) }, { label: '3. Whose cellar?', run: sunk(2, ['gilles', 'margin']) }, { label: '4. Under the street of Lausus', free: true, run: sunk(3, ['gilles', 'margin'], 'stair') },
      { label: '4b. The lake has sunk: the pillar that weeps', free: true, run: sunk(3, ['gilles', 'margin', 'grandmother', 'chains', 'falls'], 'weep', ['water']) }, { label: '4c. At the door, with the crank', free: true, run: sunk(3, ['gilles', 'margin', 'grandmother', 'chains', 'falls', 'marks', 'crank'], 'door', ['water', 'crank']) }, { label: '4d. The door is open', free: true, run: sunk(3, ['gilles', 'margin', 'grandmother', 'chains', 'falls', 'marks', 'crank'], 'door', ['water', 'crank', 'lock'], { row: 3, place: 22 }) }],
    answers: ['The lady in the bag is Medusa, so the page is Andromeda\'s Rock at Jaffa.', 'The papers are on the island of Djerba. Any of the three ways gives the sheet, and a good roll gives the note on the back as well.', 'The house is the one behind Hagia Sophia, with a cat on the step.', 'The chains: sun, stag, eagle, in the order in which the Colossus, the temple of Artemis and the Zeus fell. The lion and the lamp stay up, because the Mausoleum and the Pharos were still standing.', 'The crank is in the mouth of the head that stands on its head.', 'The mark on the weeping pillar has to be read in the water: Delta, and Kappa Gamma. Left wheel Δ, right wheel ΚΓ. Then turn the crank.', 'At home, all three endings pay. The boldest brings the most fame.'] },
  { id: 'links', icon: 'book', title: 'Discoveries that open others', at: 'sea', pos: [1.36, 51.1],
    text: 'These discoveries appear only when the right pages are together. Each button shows the card first, and then the find itself.',
    ways: RELICS.filter((x) => x.link).map((x) => ({ label: x.name, note: `From ${x.from.map((id) => entryById[id].name).join(', ')}`, run: ({ G, s }) => { ranks(s, { nature: 5, relics: 5, folk: 5, globe: 5 }); know(s, x.from); forget(s, x.id); s.secrets[x.id] = { clues: 3, open: 1 }; G.openLink(x.id); return () => G.openSecret(x.id); } })) },
  { id: 'riddle', icon: 'letter', title: 'The riddle quest, step by step', at: 'sea', pos: [0.95, 53.03],
    text: 'The Abbot\'s Sea-Clock. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: 'The start: Dr Bewick\'s story', run: ({ game, s }) => { s.quests.active = []; s.quests.done = []; forget(s, 'seaclock'); ready(s); game.takeSeek('seaclock'); } },
      { label: '1. Two sisters', run: tale(0, []) }, { label: '2. What hangs with the sisters', run: tale(1, [], (q, { G }) => G.openTaleSearch(q.id)) }, { label: '3. Which harbour?', run: tale(2, ['table', 'worked']) },
      { label: '4. Under Binham Priory', free: true, run: tale(3, ['table', 'worked'], below('stair', {}, {})) },
      { label: '4b. The gate is open: the two ways', free: true, run: tale(3, ['table', 'worked', 'slab', 'painting'], below('fork', { slab: true, painting: true }, { bells: true }, { tunnel: true })) },
      { label: '4c. At the clock, with the key', free: true, run: tale(3, ['table', 'worked', 'slab', 'painting', 'prints', 'key'], below('clock', { slab: true, painting: true, prints: true, key: true }, { bells: true, key: true }, { tunnel: true })) },
      { label: '5. Who should know?', run: tale(4, ['table', 'worked', 'slab', 'painting', 'prints', 'key'], (q, { G }) => G.taleReport('library').run()) }],
    answers: ['The two sisters are the Reculver Towers.', 'At the towers, any of the three ways works. A good roll also gives the note on the back of the lead sheet.', 'The harbour is Blakeney.', 'The bells: right, middle, left, middle, right rope. The holes in the stone are the tune, low, high, middle, high, low.', 'At the fork, go left. The key is under the fiddler\'s hand.', 'At the clock: put the key in the keyhole and turn it, set the moon to day 5 and the sea to 7, and pull the lever.', 'Why 5 and 7: there are five strokes beside the painted moon. The flood is at 3 at new moon and 48 minutes later each day, so four hours later after five days.', 'The last choice has no wrong answer.'] },
  { id: 'howe', icon: 'letter', title: 'The second riddle quest, step by step', at: 'sea', pos: [-3.33, 58.945],
    text: 'The House of the Shortest Day, in Orkney. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. The guests who stayed', run: tale(0, [], null, 'shortday') }, { label: '2. What the garrison left', run: tale(1, [], (q, { G }) => G.openTaleSearch(q.id), 'shortday') }, { label: '3. Where to go ashore', run: tale(2, ['stick', 'count'], null, 'shortday') },
      { label: '4. Inside the howe', free: true, run: tale(3, ['stick', 'count'], inside('middle'), 'shortday') },
      { label: '4b. The chest is open: the light', free: true, run: tale(3, ['stick', 'count', 'trees', 'northwest', 'high', 'hakon'], inside('middle', { chest: true }, {}, { ring1: 10, ring2: 3, ring3: 14 }), 'shortday') },
      { label: '4c. At the door, with the mirror', free: true, run: tale(3, ['stick', 'trees', 'northwest', 'high', 'hakon', 'mirror', 'faint'], inside('door', { chest: true, light: true }, { mirror: true }, { ring1: 10, ring2: 3, ring3: 14, turn: 6, tilt: 3 }, { crawl: true }), 'shortday') },
      { label: '5. What nobody can carry', run: tale(4, ['stick', 'trees', 'northwest', 'high', 'hakon', 'mirror', 'faint'], (q, { G }) => G.taleReport('library').run(), 'shortday') }],
    answers: ['The guests are the giants of the Ring of Brodgar, between its two lochs.', 'At Mousa, any of the three ways gives the carved stick. A good roll also gives the note that explains it.', 'The harbour is Hamnavoe.', 'The chest: S, O, L. Left ring S, middle ring O, right ring L. The little trees over the cell count it: twigs on the left are the row on the stick, twigs on the right the place in the row. 2 and 5, 3 and 4, 1 and 4.', 'The mirror: turn it to the left cell, and tip it as high as a man on a man.', 'Why: the treasure is "in the north-west" and "high up". Master Rollo writes that the passage looks at the midwinter sunset, which is south-west, so the left cell is north-west.', 'Take the mirror from the stone, crawl to the end of the passage, and push.', 'The last choice has no wrong answer.'] },
  { id: 'choices', icon: 'journal', title: 'More ways through a story', at: 'sea', pos: [-4.9, 50.0],
    text: 'One scene, three captains. Choices with a gold tag are only there for those who know something. The rest show their odds, and what helps.',
    ways: [{ label: 'Knows nothing special', run: scene('cipher', 'oak', {}, {}) }, { label: 'Linguistics 4, and some Spanish', run: scene('cipher', 'oak', { tongues: 4 }, { spanish: 12 }) },
      { label: 'A family in the wall: Flemish and Linguistics', run: scene('empty', 'wall', { tongues: 5 }, { flemish: 14 }) }, { label: 'A silent ship, with Griet to interpret', run: scene('empty', 'start', {}, {}, 'griet') }] },
  { id: 'languages', icon: 'speech', title: 'Languages on a foreign deck', at: 'sea', pos: [1.3, 50.85],
    text: 'Languages are not a study. They grow each time they are used, and a master who understands you tells you the news.',
    ways: [{ label: 'French ship: not a word yet', run: deck('france', 'Belle Poule', {}) }, { label: 'French ship: enough to buy bread', run: deck('france', 'Belle Poule', { french: 7 }) }, { label: 'Flemish ship: fluent', run: deck('flanders', 'Witte Zwaan', { flemish: 21 }) },
      { label: 'The list in your journal', run: ({ s, ui }) => { ranks(s, { nature: 3, relics: 2, tongues: 4, globe: 2 }); s.captain.speech = { latin: 7, french: 13, flemish: 3, cornish: 1 }; ui.openJournal('learn'); } }] },
  { id: 'rutter', icon: 'book', title: 'The Rutter, and the Library', at: 'city',
    text: 'The catalogue has its own tab and six groups. Pages that you do not understand yet are drawn as silhouettes, and Dr Bewick can explain the common ones.',
    ways: [{ label: 'The Rutter, half full', run: ({ s, ui }) => { ranks(s, { nature: 1, relics: 2, globe: 2 }); half(s); ui.openJournal('sights'); } }, { label: 'The Rutter, complete', run: ({ s, ui }) => { know(s, ENTRIES.map((e) => e.id)); ui.openJournal('sights'); } },
      { label: 'The Library: pages to hand in, and lessons', run: library() }, { label: 'The Library: "What is this?"', run: library('pages') }] },
  { id: 'workshop', icon: 'globe', title: 'The tech tree for explorers', at: 'city',
    text: 'At the shipyard, under Workshop: four branches of tools and ships. Each tool opens the next and stays with you.',
    ways: [{ label: 'A new captain', run: ({ ui, s }) => { s.tools = {}; ranks(s, {}); ui.open(buildingSheet(ui, 'shipyard', 'tools')); } }, { label: 'An experienced captain', run: ({ ui, s }) => { s.tools = { lead: 1, staff: 1, tallow: 1, glass: 1 }; ranks(s, { nature: 6, relics: 6, globe: 6, folk: 4, tongues: 4 }); s.player.lvl.adventure = 8; ui.open(buildingSheet(ui, 'shipyard', 'tools')); } }] },
  { id: 'amsterdam', icon: 'harbour', title: 'Amsterdam: the shop that buys coasts', at: 'city', pos: [4.905, 52.396],
    text: 'The chart shop copies the pages you understand and pays for each. You keep the page, and the Library in London still pays for it. After 5, 12 and 24 true coasts, Geertrui Pauwels gives you something that no other shop sells.',
    ways: [{ label: 'The chart shop, with five true coasts', note: 'Let her copy them, and see her first present', run: ashore((s) => know(s, ['dover', 'dunwich']), 'kaart') }, { label: 'Three captains and a printer\'s daughter', run: ashore((s) => { s.low.sold = { dover: 100 }; }, null, 'mayken') },
      { label: 'The weigh house: all the trade there is', run: ashore(null, 'waag') }, { label: 'The Dry Herring', run: ashore(null, 'herberg') }, { label: 'The Old Church, with ships cut into the floor', run: ashore(null, 'kerk') }, { label: 'The shipyard', run: ashore(null, 'werf') }] },
  { id: 'holland', icon: 'spyglass', title: 'Eight discoveries in the Low Countries', at: 'sea', pos: [4.99, 52.41],
    text: 'Two take one glance. Two take a study. Three take a study and an earlier page. One takes several of both. The same place reads differently to a captain who knows less.',
    ways: [{ label: 'Coming in: the man who counts piles', run: ({ game, s }) => { s.low.ashore = 0; s.low.toll = 0; game.arrivePort(); } }, { label: '1 star: the Tower of Brill', run: place('brill', {}) },
      { label: '2 stars: the spoonbills, no studies', run: place('spoonbill', {}) }, { label: '2 stars: the same, with the study', run: place('spoonbill', { nature: 5 }) },
      { label: '3 stars: the Mermaid of Edam, with the study', note: 'But without an earlier page', run: place('edam', { folk: 6 }) }, { label: '3 stars: the same, with an earlier page', run: place('edam', { folk: 6 }, ['orford']) },
      { label: '4 stars: the blunt tower, half ready', run: place('plompe', { folk: 7, relics: 7 }, ['edam']) }, { label: '4 stars: everything it takes', run: place('plompe', { folk: 7, relics: 7, globe: 4 }, ['edam', 'dunwich']) }] },
  { id: 'baltic', icon: 'gem', title: 'Discoveries of the Baltic', at: 'sea', pos: [18.98, 57.95],
    text: 'From the Sound to Narva: five take one glance, six take a study, and the rest want earlier pages, some of them from the old chart. Four appear only when two pages belong together.',
    ways: [{ label: '1 star: Kronborg', run: place('kronborg', {}) }, { label: '2 stars: the stone men, no studies', run: place('raukar', {}) }, { label: '2 stars: the same, with the study', run: place('raukar', { nature: 5 }) },
      { label: '3 stars: Ale\'s Stones, with the study', note: 'But without an earlier page', run: place('ales', { relics: 7 }) }, { label: '3 stars: the same, with an earlier page', run: place('ales', { relics: 7 }, ['picturestone']) },
      { label: '4 stars: the tower at Frauenburg, everything it takes', run: place('frauenburg', { globe: 8, relics: 6 }, ['uraniborg', 'amber']) }, { label: 'A creature: the swimming elk', run: creature('elk', { nature: 6 }) }] },
  { id: 'newstar', icon: 'moonstar', title: 'The second riddle quest: the star that was not there', at: 'sea', pos: [12.65, 55.87],
    text: 'Five stars. A letter from Tycho Brahe\'s sister, a canon\'s window-sill, and an observatory under a field. Start at the beginning, or jump to a step. The answers are below.',
    ways: [{ label: 'The start: Dr Bewick\'s story', run: star(-1, []) }, { label: '1. The man who did not move', run: star(0, []) }, { label: '2. What the canon left', run: star(1, [], (q, { G }) => G.openTaleSearch(q.id)) }, { label: '3. Where the wind does not come', run: star(2, ['middle', 'chair']) },
      { label: '4. Under the grass', free: true, run: star(3, ['middle', 'chair'], under('steps', {}, {})) },
      { label: '4b. At the great rings, with the sight', free: true, run: star(3, ['middle', 'chair', 'lintel', 'heavens', 'belt', 'starlog', 'sight'], under('rings', { jepp: true, lintel: true, heavens: true, belt: true, starlog: true }, { wanderers: true, jepp: true }, { warm: true })) },
      { label: '5. What is not there', run: star(4, ['middle', 'chair'], (q, { G }) => G.taleReport('library').run()) }],
    answers: ['The man who did not move is Copernicus: the page is the Tower at the End of the World, Frauenburg.', 'At the tower, any of the three ways works. A good roll also gives the second sum.', 'The place is the five green humps south of the garden.', 'The lions: press Mercury, Venus, Mars, Jupiter, Saturn. The rings round the Sun on the painted wall give the order.', 'The sight is with Jepp, under the table in the east room. Put it in the bracket at the great rings.',
      'The star stands highest at 84 and lowest at 28. Half-way is the Pole: 56. From there to the star it is 28, and 90 less 28 is 62. First ring 56, second ring 62, then pull the rope.', 'Each of the three endings with Dr Bewick is good. They pay in fame, in calm or in gold.'] },
  { id: 'med', icon: 'gem', title: 'Discoveries of the Middle Sea', at: 'sea', pos: [26.3, 36.9],
    text: 'From the Pillars of Hercules to Jaffa: four take one glance, eight take a study, and the rest want earlier pages. The old wonders of the world open one another.',
    ways: [{ label: '1 star: the Pillars of Hercules', run: place('gibraltar', {}) }, { label: '2 stars: the columns of Sunium, no studies', run: place('sounion', {}) }, { label: '2 stars: the same, with the study', run: place('sounion', { relics: 6, folk: 6 }) },
      { label: '3 stars: Delos, with the study', note: 'But without an earlier page', run: place('delos', { relics: 7, folk: 7 }) }, { label: '3 stars: the same, with an earlier page', run: place('delos', { relics: 7, folk: 7 }, ['sounion']) },
      { label: '3 stars: the island that blew away, everything it takes', run: place('santorini', { nature: 7, globe: 7, relics: 7 }, ['stromboli']) }, { label: 'A creature: the turtle of Zante', run: creature('loggerhead', { nature: 7 }, ['delos']) }] },
  { id: 'black', icon: 'gem', title: 'Discoveries of the Black Sea', at: 'sea', pos: [29.4, 41.45],
    text: 'From the Bosphorus to Colchis, on the track of the Argo: five take one glance, eight take a study, and the rest want earlier pages.',
    ways: [{ label: '1 star: the Clashing Rocks', run: place('rocks', {}) }, { label: '2 stars: the Swallow\'s wall at Sudak, no studies', run: place('sudak', {}) }, { label: '2 stars: the same, with the study', run: place('sudak', { relics: 6, folk: 6 }) },
      { label: '3 stars: the island of Ares, with the study', note: 'But without an earlier page', run: place('ares', { folk: 7, relics: 7 }) }, { label: '3 stars: the same, with an earlier page', run: place('ares', { folk: 7, relics: 7 }, ['phasis']) }, { label: 'A creature: the pheasant of the Phasis', run: creature('pheasant', { nature: 7 }, ['phasis']) }] },
  { id: 'fleece', icon: 'letter', title: 'The Ram\'s Coat, step by step', at: 'sea', pos: [41.3, 42.05],
    text: 'The five-star quest of the Black Sea. Start at the beginning, or jump to a step. The answers are below.',
    ways: [{ label: '1. Two brothers', run: tale(0, [], null, 'ramscoat') }, { label: '2. The man who steered', run: tale(1, [], null, 'ramscoat') }, { label: '3. By the bee', run: tale(2, ['oar', 'steersman'], null, 'ramscoat') },
      { label: '4. In the place of honey', free: true, run: tale(3, ['oar', 'steersman'], inside('hall'), 'ramscoat') }, { label: '4b. The curtain is down: the feet', free: true, run: tale(3, ['oar', 'steersman', 'guestrule', 'smithsprings'], inside('trail', { water: true }, {}, {}, { trail: true }), 'ramscoat') },
      { label: '4c. At the door, with the tooth', free: true, run: tale(3, ['oar', 'steersman', 'guestrule', 'smithsprings', 'dragonwalk', 'bronzetooth'], inside('door', { water: true, bronze: true }, { bronze: true }, {}, { trail: true }), 'ramscoat') },
      { label: '4d. The door is open', free: true, run: tale(3, ['oar', 'steersman', 'guestrule', 'smithsprings', 'dragonwalk', 'bronzetooth'], inside('door', { water: true, bronze: true, lock: true }, { bronze: true }, { toes: 2, paces: 6 }, { trail: true, chamber: true }), 'ramscoat') },
      { label: '5. What Jason did not get', run: tale(4, ['oar', 'steersman', 'goldcoat'], (q, { G }) => G.taleReport('library').run(), 'ramscoat') }],
    answers: ['The brothers are the Clashing Rocks at the mouth of the Bosphorus. The lady who left her tail is the dove.', 'The oar hangs in a chapel at Heraclea, on the south coast. Any of the three ways gives the drawing, and a good roll gives the words on the handle as well.', 'The hill that they call the place of honey: Sataplia. The bee on the blade says so.',
      'The faces: water, oil, wine, milk, as in the rule of the house. The water is the seven stars, the oil the olive, the wine the vine, the milk the goat. Leave the bee alone.', 'The tooth of bronze stands in the last of the large footprints, on the right.', 'The door asks how he stood and how far he went: three toes, and seven large footprints from wall to wall. Left wheel 3, right wheel 7. Then put in the tooth.', 'At home, all three endings pay: in fame, in calm, or in gold.'] },
  { id: 'iberia', icon: 'castle', title: 'Discoveries of France, Spain and Portugal', at: 'sea', pos: [-9.2, 38.62],
    text: 'From the Seine to the Strait: three take one glance, four take a study, and the rest want earlier pages, some of them from the English shore.',
    ways: [{ label: '1 star: the Abbey in the Tide', run: place('saintmichel', {}) }, { label: '2 stars: the Tower with a Rhinoceros, no studies', run: place('belem', {}) }, { label: '2 stars: the same, with the study', run: place('belem', { relics: 6, folk: 6, globe: 6 }) },
      { label: '3 stars: the Saucy Castle, with the study', note: 'But without an earlier page', run: place('gaillard', { relics: 7, folk: 7 }) }, { label: '3 stars: the same, with an earlier page', run: place('gaillard', { relics: 7, folk: 7 }, ['saintmichel']) }, { label: 'A creature: the lynx', run: creature('lynx', { nature: 8 }) }] },
  { id: 'ochrecave', icon: 'letter', title: 'The First Mark, step by step', at: 'sea', pos: [21.0, -34.9],
    text: 'The red stone, the five-star quest of Africa. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. A name in the rock', run: tale(0, [], null, 'ochreletter') }, { label: '2. The people who talk like nuts', run: tale(1, [], null, 'ochreletter') }, { label: '3. Two suns beyond the needle', run: tale(2, ['hands', 'oldhand'], null, 'ochreletter') }, { label: '4. The cave, from the ledge', free: true, run: tale(3, ['hands', 'oldhand'], inside('ledge'), 'ochreletter') },
      { label: '4b. The mat is open', free: true, run: tale(3, ['hands', 'oldhand'], inside('hearth', { paint: true }, {}, {}, { nook: true }), 'ochreletter') }, { label: '4c. The moon and the stick', free: true, run: tale(3, ['hands', 'oldhand', 'water', 'crayon'], inside('ledge', { paint: true, crayon: true }, { crayon: true }, {}, { nook: true }), 'ochreletter') },
      { label: '4d. The sea has gone home', free: true, run: tale(3, ['hands', 'oldhand', 'water', 'crayon'], inside('back', { paint: true, crayon: true, tide: true }, { crayon: true }, { moon: 4, stick: 1 }, { nook: true, under: true }), 'ochreletter') }],
    answers: ['The page is the rock at the rapids of the Nzadi, where Captain Cão\'s men cut their names, with small crosses for the dead.', 'The painted hands are on the west coast at about 32 degrees and a third south. Any of the three ways gives the drawing, and a good roll shows the older mark under it.', 'The needle is Cape Agulhas, and two days beyond it lies the Bay of Still Water, with walls of stone for the fish.', 'The paint: the red stone, the bone, the charcoal, and the water out of the ostrich egg, as in the song. The bee may not come in: no honey.', 'Behind the mat, take the crayon and look at the painted wall: a round moon, and a shadow as long as the stick while the sun is still climbing.', 'So the pebble goes to the round moon, and the bone to "as long as the stick, to the west". Then show the old woman your hands and point at the sea.', 'Under the lip of the rock lies the first mark. All three endings pay, in London or at Table Bay. The boldest brings the most fame.'] },
  { id: 'africa', icon: 'gem', title: 'Discoveries of Africa', at: 'sea', pos: [18.0, -34.2],
    text: 'From the bank of birds to the Cape of Needles: of the 29 finds, six take one glance, thirteen take a study, and the rest want earlier pages.',
    ways: [{ label: '1 star: the Table', run: place('tablemountain', {}) }, { label: '2 stars: the Cape of Good Hope, no studies', run: place('goodhope', {}) }, { label: '2 stars: the same, with the study', run: place('goodhope', { globe: 6, folk: 6, relics: 6 }) },
      { label: '3 stars: the Cape of Needles, with the study', note: 'But without an earlier page', run: place('agulhas', { globe: 7 }) }, { label: '3 stars: the same, with an earlier page', run: place('agulhas', { globe: 7 }, ['goodhope']) }, { label: 'A creature: the great white shark', run: creature('whiteshark', { nature: 8 }, ['crosscape']) }] },
  { id: 'zanj', icon: 'gem', title: 'Discoveries of East Africa and Arabia', at: 'sea', pos: [40.3, -3.4],
    text: 'From the Place of Thunder to the Jewel in the Ring: the finds beyond the Cape of Good Hope, some for one glance and some for a long study.',
    ways: [{ label: '1 star: the Place of Thunder', run: place('holewall', {}) }, { label: '2 stars: the Pillar at Malindi, no studies', run: place('gamapillar', {}) }, { label: '2 stars: the same, with the study', run: place('gamapillar', { globe: 6, folk: 6, relics: 6 }) }, { label: 'The Trees That Bleed', run: place('dragontrees', { globe: 8, folk: 8, nature: 8, relics: 8 }) }, { label: 'A creature: the dodo', run: creature('dodo', { nature: 9 }, ['landtortoise']) }] },
  { id: 'india', icon: 'gem', title: 'Discoveries of India and Ceylon', at: 'sea', pos: [75.5, 11.0],
    text: 'From the fort at Diu to the forest of the tiger: the finds beyond the monsoon sea.',
    ways: [{ label: '1 star: the Bridge That the Monkeys Built', run: place('monkeybridge', {}) }, { label: '2 stars: the Fishing Machines, no studies', run: place('spidernets', {}) }, { label: '2 stars: the same, with the study', run: place('spidernets', { globe: 6, folk: 6, relics: 6 }) }, { label: 'The Chariot of the Sun', run: place('blackpagoda', { globe: 8, folk: 8, relics: 8 }, ['sevenpagodas']) }, { label: 'A creature: the great whale', run: creature('bluewhale', { nature: 9 }) }] },
  { id: 'stonelotus', icon: 'letter', title: 'The Mountain That Somebody Made, step by step', at: 'sea', pos: [110.2, -8.3],
    text: 'Five hands on a palm leaf, the five-star quest of Asia. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. The one who gave his hair away', run: tale(0, [], null, 'handsletter') }, { label: '2. A ship on a doorstep', run: tale(1, [], null, 'handsletter') }, { label: '3. Between husband and wife', run: tale(2, ['stoneship', 'shipback'], null, 'handsletter') }, { label: '4. The hill, from the foot of the stairs', free: true, run: tale(3, ['stoneship', 'shipback'], inside('stairs'), 'handsletter') },
      { label: '4b. The four lamps burn', free: true, run: tale(3, ['stoneship', 'shipback'], inside('se', { lamps: true }, {}, {}, { foot: true }), 'handsletter') }, { label: '4c. Among the bells, with the small bell', free: true, run: tale(3, ['stoneship', 'shipback', 'deeds', 'handbell'], inside('bells', { lamps: true, handbell: true }, { handbell: true }, {}, { foot: true, bells: true }), 'handsletter') },
      { label: '4d. The mist has gone', free: true, run: tale(3, ['stoneship', 'shipback', 'deeds', 'handbell'], inside('top', { lamps: true, handbell: true, friend: true }, { handbell: true }, { ring: 1, side: 1 }, { foot: true, bells: true, top: true }), 'handsletter') }],
    answers: ['The hill of gold without a door is the Shwedagon: two merchants brought the eight hairs home, for which they had paid with honey cake.', 'The stone ship is a doorstep at Jepara, on the north shore of Java. Any of the three ways gives the drawing, and a good roll shows the plan on the back.', 'The Lady who keeps her green is the Queen of the South Sea: land on the south shore of Java, at the mouth of the Progo.', 'The lamps: begin in the east, and keep the hill at your right hand. East (the earth), south (the gift), west (the lap), north (do not be afraid). Leave out the one at the north-east corner, who talks.', 'The south-east corner is open now. Take the small bell out of the ash, and read the hidden pictures.', 'The friend has as many neighbours as a day and a night have hours: the middle ring, of twenty-four. He sits between the earth (east) and "do not be afraid" (north): to the north-east. Then ring the small bell.', 'On top, look at the one in the open bell. The great bell is empty, and that is the point.'] },
  { id: 'spice', icon: 'gem', title: 'Discoveries of Southeast Asia', at: 'sea', pos: [105.6, -6.0],
    text: 'From the Hill of Gold to the birds of paradise: the finds between the Bay of Bengal and the Spice Islands.',
    ways: [{ label: '1 star: Krakatoa', run: place('krakatoa', {}) }, { label: '2 stars: the bay of green towers, no studies', run: place('halong', {}) }, { label: '2 stars: the same, with the study', run: place('halong', { globe: 6, folk: 6, nature: 6, relics: 6 }) }, { label: '3 stars: the oldest clove tree', run: place('afoclove', { globe: 8, folk: 8, nature: 8, relics: 8 }, ['banda']) }, { label: 'A creature: the dragon of Komodo', run: creature('komododragon', { nature: 9, folk: 6 }, ['proboscis', 'krakatoa']) }] },
  { id: 'calmflute', icon: 'letter', title: 'The flute that calms ten thousand waves, step by step', at: 'sea', pos: [129.6, 35.7],
    text: 'Half a flute, the five-star quest of the northern seas. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. The flute without a hole', run: tale(0, [], null, 'fluteletter') }, { label: '2. A king under water', run: tale(1, [], null, 'fluteletter') }, { label: '3. Who looks at him', run: tale(2, ['kingsrock', 'twelvebeasts'], null, 'fluteletter') }, { label: '4. The room on the mountain, before the door', free: true, run: tale(3, ['kingsrock', 'twelvebeasts'], inside('court'), 'fluteletter') },
      { label: '4b. The house is awake', free: true, run: tale(3, ['kingsrock', 'twelvebeasts'], inside('hall', { voices: true }, {}, {}, { hall: true }), 'fluteletter') }, { label: '4c. The mirror, with both halves', free: true, run: tale(3, ['kingsrock', 'twelvebeasts', 'nightline', 'otherhalf'], inside('ledge', { voices: true, otherhalf: true }, { otherhalf: true }, {}, { hall: true }), 'fluteletter') },
      { label: '4d. The sun is in', free: true, run: tale(3, ['kingsrock', 'twelvebeasts', 'nightline', 'otherhalf'], inside('round', { voices: true, otherhalf: true, dawn: true }, { otherhalf: true }, { way: 4, height: 7 }, { hall: true }), 'fluteletter') }],
    answers: ['The flute without a hole is a breath: the page about the divers of Jeju.', 'The king lies between rocks north of Busan, on the east side of Korea. Any of the three ways gives the drawing, and a good roll shows the ring of twelve beasts.', 'The one who looks at him sits on top of the mountain, where the sun gets to first: land below Mount Toham.', 'The voices call whom they are made of: the drum (hide, for the beasts), the wooden fish (for those in the water), the iron cloud (for those in the air), the bell (for those below). Strike them in that order.', 'Go in, and round behind him. The other half lies at the feet of the one with eleven faces.', 'The mirror: turn it to the dragon, which is what the king wished to become, and set it to "after the longest night", when the two halves have been one the longest. Then blow.', 'Go back in and look at the light on his forehead.'] },
  { id: 'cathay', icon: 'gem', title: 'Discoveries of Northeast Asia', at: 'sea', pos: [139.0, 34.6],
    text: 'From the cliffs of Formosa to the dancing cranes: the finds along the coasts of China, Korea and Japan.',
    ways: [{ label: '1 star: Mount Fuji', run: place('fuji', {}) }, { label: '2 stars: the wall in the sea, no studies', run: place('dragonhead', {}) }, { label: '2 stars: the same, with the study', run: place('dragonhead', { globe: 6, folk: 6, nature: 6, relics: 6 }) }, { label: 'The silver dragon in the river', run: place('silverdragon', { globe: 8, folk: 8, nature: 8, relics: 8 }, ['whirlpools', 'stayingkuanyin']) }, { label: 'A creature: the dancing crane', run: creature('tancho', { nature: 9 }) }] },
  { id: 'snakeday', icon: 'letter', title: 'The night the snake comes down, step by step', at: 'sea', pos: [-88.62, 21.68],
    text: 'A strip of bark paper that did not burn, the five-star quest of North America. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. The invitation', run: tale(0, [], null, 'snakeletter') }, { label: '2. A wall in the sea', run: tale(1, [], null, 'snakeletter') }, { label: '3. Where the road goes', run: tale(2, ['cerritos', 'twentynames'], null, 'snakeletter') }, { label: '4. The old town, by moonlight', free: true, run: tale(3, ['cerritos', 'twentynames'], inside('court'), 'snakeletter') },
      { label: '4b. He has heard it', free: true, run: tale(3, ['cerritos', 'twentynames'], inside('ring', { voices2: true }, {}, {}, { chamber: true }), 'snakeletter') }, { label: '4c. Up in the Snail, with the beans', free: true, run: tale(3, ['cerritos', 'twentynames', 'onestair', 'whisper', 'beans'], inside('chamber', { voices2: true, beans: true }, { beans: true }, {}, { chamber: true }), 'snakeletter') },
      { label: '4d. He comes', free: true, run: tale(3, ['cerritos', 'twentynames', 'onestair', 'whisper', 'beans', 'shortestday'], inside('foot', { voices2: true, beans: true, dayname: true }, { beans: true }, { number: 2, name: 4 }, { chamber: true }), 'snakeletter') }],
    answers: ['She with the two eyes is Tulum: the page about the lamp in the two windows.', 'The round island with the wall lies on the north shore of Yucatan, a little west of its corner. Any of the three ways gives the drawing, and a good roll gives the twenty days as well.', 'One waits at the foot of the great stair: a year set down in steps.', 'The four who call: the one without bones is the conch, the one who was a tree is the log drum, the one full of his own children is the gourd, and the two who can do nothing alone are your hands.', 'The beans lie under the ring in the long court. The window in the tower says that the shortest day was 3 Jaguar, and the stair says that he comes one stair later: 91 days. The numbers go round every 13 days, and 7 times 13 is 91, so it is 3 again. The names go round every 20: four rounds are 80, and 11 more names on from Jaguar comes Snake. So the day is 3 Snake.', 'Then go down to the foot of the stair and look at its side.'] },
  { id: 'norumbega', icon: 'gem', title: 'Discoveries of North America', at: 'sea', pos: [-64.0, 48.4],
    text: 'From the icebergs of Labrador to the otters of California: the finds of the northern half of America, on both oceans.',
    ways: [{ label: '1 star: the pierced rock', run: place('perce', {}) }, { label: '2 stars: Tulum, no studies', run: place('tulum', {}) }, { label: '2 stars: the same, with the study', run: place('tulum', { globe: 6, folk: 6, nature: 6, relics: 6 }) }, { label: 'The gap in the fog', run: place('goldengate', { globe: 8, folk: 8, nature: 8, relics: 8 }, ['novalbion']) }, { label: 'A creature: the great auk', run: creature('greatauk', { nature: 9 }) }] },
  { id: 'sunknot', icon: 'letter', title: 'The knots that remember, step by step', at: 'sea', pos: [-74.55, -16.1],
    text: 'A letter made of wool, the five-star quest of South America. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. The invitation', run: tale(0, [], null, 'knotletter') }, { label: '2. A road for fish', run: tale(1, [], null, 'knotletter') }, { label: '3. What nobody mentions', run: tale(2, ['roadsong'], null, 'knotletter') }, { label: '4. The town in the clouds, before sunrise', free: true, run: tale(3, ['roadsong'], inside('gate'), 'knotletter') },
      { label: '4b. The water is running', free: true, run: tale(3, ['roadsong', 'watercord'], inside('meadow', { water: true }, {}, {}, { house: true }), 'knotletter') }, { label: '4c. In the house of the cords, with all three', free: true, run: tale(3, ['roadsong', 'watercord', 'noshadow', 'redcord', 'greencord', 'yellowcord'], inside('house', { water: true, yellowcord: true }, { yellowcord: true }, {}, { house: true }), 'knotletter') },
      { label: '4d. He comes over the ridge', free: true, run: tale(3, ['roadsong', 'watercord', 'noshadow', 'redcord', 'greencord', 'yellowcord', 'mothercord'], inside('round', { water: true, yellowcord: true, total: true }, { yellowcord: true }, { hundreds: 1, tens: 2, ones: 7 }, { house: true, round: true }), 'knotletter') }],
    answers: ['Three arms and no light, in the sand: the page about the candlestick on the hill of Paracas.', 'The road for fish comes down to a small bay on the coast of Peru, south of the plain with the lines, at about 16 degrees south. Any of the three ways gives the drawing.', 'Not Cusco, where the gold hung, and not Vilcabamba, where the last king was caught: the town above the bend of the river.', 'The small cord by the steps has four cords with the knots three, one, four, two. Lift the third stone, then the first, the fourth, the second.', 'The red cord is round the foot of the post: 45. The green one hangs in the house: 7, with a gap where the tens would be, so it is not 70. The yellow one is round the neck of the llama on the green square: 75. She has to give it up, or the last knot does not hold.', 'The mother cord says what they are all together: 45 and 7 and 75 are 127. One knot at the top, two in the middle, a long one with seven turns at the bottom.', 'Then go into the round house and look at the rock under the window.'] },
  { id: 'nanmadol', icon: 'letter', title: 'The city that came through the air, step by step', at: 'sea', pos: [158.62, 6.84],
    text: 'Kepuha\'s cord, the five-star quest of Oceania. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. Twelve with bowls on their heads', run: tale(0, [], null, 'cupletter') }, { label: '2. The small one', run: tale(1, [], null, 'cupletter') }, { label: '3. Where the large one stands', run: tale(2, ['fourbeasts', 'laststep'], null, 'cupletter') }, { label: '4. The city, from the canoe', free: true, run: tale(3, ['fourbeasts', 'laststep'], inside('boat'), 'cupletter') },
      { label: '4b. The stones have rung', free: true, run: tale(3, ['fourbeasts', 'laststep', 'foursteps'], inside('pool', { song: true }, {}, {}, { inner: true }), 'cupletter') }, { label: '4c. Before the seven beams, with the cup', free: true, run: tale(3, ['fourbeasts', 'laststep', 'foursteps', 'sakaucup'], inside('inner', { song: true, cup: true }, { cup: true }, {}, { inner: true }), 'cupletter') },
      { label: '4d. The door is open', free: true, run: tale(3, ['fourbeasts', 'laststep', 'foursteps', 'sakaucup'], inside('inner', { song: true, cup: true, door: true }, { cup: true }, { beam: 4, tide: 3 }, { inner: true, crypt: true }), 'cupletter') }],
    answers: ['Twelve pillars with a bowl on each: the page about the House of Taga, on Tinian.', 'The island where the sun gets up is Kosrae, at the eastern end of the Carolines. All three ways give the drawing of the five signs, and a good talk gives what the old woman added.', 'The next high island to the west, with a cloud on it and a reef on the sunrise side: Pohnpei.', 'The stones are struck in the order of the cup: turtle, bird, flower, and the turtle again. The eel sleeps, and the crab would only like to be on it.', 'After that the cup stands on the edge of the pool in the north-east.', 'The cord is counted from the shell upwards: the fifth beam from below. One goes in with the eel, when one step is left: three quarters up, and rising. Then pour out the cup.', 'In the room of the kings there is a leaf on the floor. Take it.'] },
  { id: 'oceania', icon: 'gem', title: 'Discoveries of Oceania', at: 'sea', pos: [208.0, -16.9],
    text: 'From the pillars of Guam to the marbles of Moeraki: the finds of the islands, on one map from New Guinea to the Marquesas.',
    ways: [{ label: '1 star: the drowned mountain', run: place('borabora', {}) }, { label: '2 stars: the House of Taga, no studies', run: place('tagahouse', {}) }, { label: '2 stars: the same, with the study', run: place('tagahouse', { globe: 6, folk: 6, nature: 6, relics: 6 }) }, { label: 'The navel of the ocean', run: place('taputapuatea', { globe: 8, folk: 8, nature: 8, relics: 8 }, ['haamonga']) }, { label: 'A creature: the bird with its nose in front', run: creature('kiwi', { nature: 9 }) }] },
  { id: 'peru', icon: 'gem', title: 'Discoveries of South America', at: 'sea', pos: [-42.7, -23.4],
    text: 'From the sweet sea before the Amazon round Cape Horn to the stone men and the isles of the tortoises: the finds of the southern half of America, on both oceans.',
    ways: [{ label: '1 star: the loaf of sugar', run: place('sugarloaf', {}) }, { label: '2 stars: the candlestick, no studies', run: place('candelabra', {}) }, { label: '2 stars: the same, with the study', run: place('candelabra', { globe: 6, folk: 6, nature: 6, relics: 6 }) }, { label: 'The last rock', run: place('capehorn', { globe: 8, folk: 8, nature: 8, relics: 8 }, ['landoffires']) }, { label: 'A creature: the condor', run: creature('condor', { nature: 9 }) }] },
  { id: 'suncradle', icon: 'letter', title: 'Where the Sun was born, step by step', at: 'sea', pos: [-74.02, 20.05],
    text: 'The friar\'s page, the five-star quest of the Caribbean. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: '1. Those who sat still', run: tale(0, [], null, 'sunletter') }, { label: '2. The island with holes in it', run: tale(1, [], null, 'sunletter') }, { label: '3. The snout of the land', run: tale(2, ['fingers', 'plura'], null, 'sunletter') }, { label: '4. The cave, from the door', free: true, run: tale(3, ['fingers', 'plura'], inside('mouth'), 'sunletter') },
      { label: '4b. The pool has gone', free: true, run: tale(3, ['fingers', 'plura', 'guard'], inside('hall', { story: true }, {}, {}, { nook: true }), 'sunletter') }, { label: '4c. The two brothers, with the gourd', free: true, run: tale(3, ['fingers', 'plura', 'guard', 'quarter', 'bowl'], inside('twinroom', { story: true, bowl: true }, { bowl: true }, {}, { nook: true }), 'sunletter') },
      { label: '4d. The light is in', free: true, run: tale(3, ['fingers', 'plura', 'guard', 'quarter', 'bowl', 'marohu', 'cups'], inside('twinroom', { story: true, bowl: true, light: true }, { bowl: true }, { rain: 3, cup: 3 }, { nook: true, sunroom: true }), 'sunletter') }],
    answers: ['The page is the Cave of the Circles on the Isle of Pines: rings that count the days of the year.', 'The island is Mona, between Hispaniola and San Juan. Any of the three ways gives the drawing, and a good roll gives the Latin beside it as well.', 'The land like a snout is the Cape of Maisí, the eastern end of Cuba, which the sun touches first.', 'The ringing stones: bone, gourd, fish, wave, in the order of the friar\'s story. The frog belongs to another story and stays silent.', 'Behind the pool stands the gourd bowl, and the painting on the roof shows how the brothers sit.', 'The dry brother looks to the north-east, and the wet one a quarter farther to the right: south-east. The cup is the one with the frog, because the frogs ask for rain. Then set the gourd down.', 'At the end, all three choices pay, in London or in Santo Domingo. The boldest brings the most fame.'] },
  { id: 'carib', icon: 'gem', title: 'Discoveries of the Caribbean', at: 'sea', pos: [-65.6, 17.2],
    text: 'From Havana to the Lantern of Maracaibo: of the 28 new finds, five take one glance, seven take a study, and the rest want earlier pages.',
    ways: [{ label: '1 star: the Giants\' Marbles', run: place('baths', {}) }, { label: '2 stars: the Stones with Faces, no studies', run: place('faces', {}) }, { label: '2 stars: the same, with the study', run: place('faces', { relics: 5 }) },
      { label: '3 stars: the Sea That Boils, with the study', note: 'But without an earlier page', run: place('kickem', { globe: 6 }) }, { label: '3 stars: the same, with an earlier page', run: place('kickem', { globe: 6 }, ['pitons']) },
      { label: '4 stars: the City That Nobody Lost, everything it takes', run: ({ G, s }) => { ranks(s, { folk: 8, globe: 8, relics: 8, nature: 8 }); know(s, ['santamarta', 'silverroad']); forget(s, 'lostcity'); s.secrets.lostcity = { clues: 3, open: 1 }; G.openSecret('lostcity'); } }, { label: 'A creature: the sea wolf', run: creature('seawolf', { nature: 8 }, ['manatee']) }] },
  { id: 'norse', icon: 'wave', title: 'Discoveries of the Norse Seas', at: 'sea', pos: [-2.55, 59.2],
    text: 'From the Hebrides to the Elbe: five take one glance, six take a study, and the rest want earlier pages, some of them from the old chart.',
    ways: [{ label: '1 star: the Cave of the Columns', run: place('staffa', {}) }, { label: '2 stars: the bird-people, no studies', run: place('kilda', {}) }, { label: '2 stars: the same, with the study', run: place('kilda', { nature: 5 }) },
      { label: '3 stars: the Swelkie, with the study', note: 'But without an earlier page', run: place('swelkie', { folk: 6 }) }, { label: '3 stars: the same, with an earlier page', run: place('swelkie', { folk: 6 }, ['race']) },
      { label: '3 stars: the carved church, everything it takes', run: place('urnes', { relics: 7 }, ['lindisfarne']) }, { label: 'A creature: the grampus', run: creature('orca', { nature: 7 }, ['porpoise']) }] },
  { id: 'ashore', icon: 'lantern', title: 'Short adventures of the Norse Seas', at: 'sea', pos: [-2.55, 59.2],
    text: 'Six landing places have a story each, played once. Every way through leads to an end, and a captain who has studied the right thing sees one way more.',
    ways: [['winds', 'Three knots of wind, in Orkney'], ['fair', 'Five hundred ships and a stocking, in Shetland'], ['sheep', 'The parliament of one sheep, in the Faroes'], ['arm', 'The arm of Saint Swithun, at Stavanger'], ['masks', 'The women in masks, on Fanø'], ['watchman', 'The last pirate of Neuwerk']]
      .map(([id, label]) => ({ label, run: ({ G, s }) => { ranks(s, { nature: 5, folk: 5, globe: 5, tongues: 5, relics: 5 }); s.captain.speech = { latin: 21 }; s.player.gold = 100; delete s.captain.scenes[id]; G.openScene(id); } })) },
  { id: 'fight', icon: 'pirate', title: 'Trade and battle, kept simple', at: 'sea', pos: [1.5, 51.6],
    text: 'A pirate can be paid, talked round, outrun or left to the master gunner, who settles the whole fight with one roll.',
    ways: [{ label: 'A pirate comes alongside', run: ({ game, G }) => game.challenged(Object.assign(quietly(G, () => game.spawnNpc(Math.random, { x: 0, z: 0 })), { kind: 'pirate', cls: 'balinger', name: 'Test Rogue', flag: 'black', hostile: true, mood: 'angry', tier: 1, guns: 4, crew: 9, maxCrew: 9, hull: 60, maxHull: 60, villain: null, greeted: false, fought: false, done: false })) }] },
];
/** Ashore in Amsterdam, with free piles: into a house, or up to somebody. */
function ashore(set, house, person) { return ({ G, s }) => { ranks(s, { globe: 4, relics: 5, folk: 5, nature: 4 }); s.low.ashore = 1; s.low.sold = {}; s.low.rung = 0; s.low.plates = null; know(s, ['reculver', 'tilbury', 'beachy']); set?.(s); if (person) G.talkTo(person); else G.openBuilding(house); }; }
function library(tab) { return ({ ui, s }) => { for (const e of ENTRIES) forget(s, e.id); ranks(s, { nature: 1, relics: 2, globe: 2 }); half(s); ui.open(buildingSheet(ui, 'library', tab)); }; }
function half(s) { know(s, ['dover', 'tilbury', 'beachy', 'reculver', 'gull', 'porpoise'], 2); know(s, ['minke', 'brent', 'orford'], 1); know(s, ['puffin', 'goodwin', 'dunwich'], 0); }

const link = (id) => `?review${id ? `=${id}` : ''}`;
export function startReview(ctx, id, way) {
  const { ui, game, bus } = ctx, G = game.G, shore = shores.find(([key]) => id === 'shore-'+key);
  const plantTown = ['london','matavai'].find(key => id === 'vegetation-'+key);
  const stop = shore ? {at:'sea'} : plantTown ? {at:'city',pos:[harbourById[plantTown].lon,harbourById[plantTown].lat]} : STOPS.find((x) => x.id === id);
  if (!stop) return ui.open({ kind: 'menu', cls: 'review', icon: 'book', kicker: 'For looking, not for playing', title: 'Gameplay review', closable: false, cancel() {},
    build: () => ({ body: [h('p.note', null, 'Each button opens one part of the game at once, with a made-up captain. Your own saved voyage is not touched.'), h('ul.stops', null, STOPS.map((x) => h('li', null, h('a.btn.wide', { href: link(x.id), data: { k: `rv-${x.id}` } }, icon(x.icon), h('b', null, x.title)))))], foot: h('a.btn.wide', { href: './' }, 'Go to the real game') }) });
  const s = game.newGame({ name: 'Robin Thorne', past: 'fisher' }); s.story.step = 5; s.player.gold = 2000; s.captain.rolls = 1; s.day = 150.5; s.life.day = 150; s.mode = stop.at; Object.assign(s.flags, { letterRead: true, voyages: 3 }); s.settings.hints = false; s.ship.food = s.ship.water = 12; know(s, ['tilbury', 'beachy', 'reculver']); s.pending = [];
  if (stop.pos) Object.assign(s.pos, toWorld(...stop.pos));
  if (plantTown) {
    ui.sandbox = true;
    bus.emit('game:start', {resume:true});
    return;
  }
  if (shore) {
    ui.sandbox = true;
    lookout(ctx,s,shore);
    bus.emit('game:start', {resume:true});
    return;
  }
  ui.sandbox = true; ui.erase = () => { (ui.rebirth || (() => reborn(s, G)))(); ui.rebirth = null; ui.closeAll(); }; // the last page leads back to the list, not to a new game
  let open = false, wait = null, next = null, free = false, t = 0;
  const pick = (i) => {
    const w = stop.ways[i]; if (!w) return card();
    if (ui.mode !== stop.at) return location.assign(`${link(stop.id)}&way=${i + 1}`); // from inside a place to solve: start afresh
    ui.closeAll(); free = !!w.free; const then = w.run({ game, G, s: game.state, ui }); next = typeof then === 'function' ? then : null; wait = !free; t = performance.now();
  };
  const card = () => { open = true; ui.open({ kind: 'menu', cls: 'review', icon: stop.icon, kicker: 'Gameplay review', title: stop.title, onClose() { open = false; },
    build: () => ({ body: [h('p.story', null, stop.text), h('ul.stops', null, stop.ways.map((w, i) => h('li', null, h('button.btn.wide', { data: { k: `rw-${i}` }, onClick: () => pick(i) }, h('b', null, w.label), w.note ? h('small', null, w.note) : null)))),
      stop.answers ? h('details.answers', null, h('summary', null, 'Show the answers'), h('ol', null, stop.answers.map((a) => h('li', null, a)))) : null], foot: h('a.btn.wide', { href: link() }, 'Back to the list') }) }); };
  document.getElementById('ui').prepend(h('button.review-tab', { data: { k: 'review' }, onClick: () => { if (!open) { ui.closeAll(); card(); } } }, icon('book'), 'Review'));
  // When the last sheet of a way is closed, the card comes back, unless the player has been let loose.
  setInterval(() => { if (!wait || ui.paused || performance.now() - t < 900) { if (ui.paused) t = performance.now() - 500; return; } if (next) { const n = next; next = null; t = performance.now(); return n(); } wait = null; card(); }, 200);
  bus.emit('game:start', { resume: true });
  const ready = setInterval(() => { if (ui.mode !== stop.at) return; clearInterval(ready); setTimeout(() => { ui.closeAll(); if (way) pick(way - 1); else card(); }, 500); }, 200);
}

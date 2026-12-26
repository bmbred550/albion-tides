/** Sets up Rowen, the test captain, at one of the points of data/rowen.js, and changes him while he is played. No DOM. */
import { ROWEN } from './data/rowen.js';
import { girlById, girlIn } from './data/hearts.js';
import { YEARS_OF } from './data/family.js';
import { STORY } from './data/story.js';
import { SHIPS } from './data/ships.js';
import { TOOLS } from './data/workshop.js';
import { SKILL_IDS } from './data/skills.js';
import { FIELD_IDS } from './data/fields.js';
import { CAREERS, TITLES, xpForLevel } from './data/careers.js';
import { PROFESSIONS, PROFESSION_IDS } from './data/professions.js';
import { NATION_IDS } from './data/nations.js';
import { TUNE } from './data/tuning.js';
import { ENTRIES, entryById, sideOf } from './discoveries.js';
import { dateOf, dayOf } from './calendar.js';
import { PATRONS } from './data/patrons.js';
import { REGIONS, VILLAINS } from './data/seas.js';
import { SEVEN } from './data/strange.js';
import { SPEECH_IDS } from './data/speech.js';
import { JOURNAL } from './data/west.js';
import { FOLK, TEN_IDS } from './data/party.js';
import { WORLDS, chartOf, portNear, toWorld, worldAt, harbourById } from '../core/geo.js';
import { HEADS } from '../core/rivers.js';
import { freshLands } from './lands.js';
import { clamp } from './util.js';

/** A number for all of them, or { id: number }. */
const each = (ids, v, put, rest = 0) => { for (const id of ids) put(id, typeof v === 'number' ? v : v?.[id] ?? rest); };
/** Runs fn without cards, words and sounds. */
export const quietly = (G, fn) => { const { panel, toast, sfx } = G; G.panel = G.toast = G.sfx = () => {}; try { return fn(); } finally { Object.assign(G, { panel, toast, sfx }); } };

/** Puts a page into the Rutter, paid for, so that the Library does not pour gold over a test. */
export function givePage(s, id, tier = 2, day = s.day - 30) {
  const e = entryById[id]; if (e.kind === 'sight') s.discoveries[id] = day; else if (e.kind === 'wild') s.wild[id] = day; else s.secrets[id] = { clues: 3, found: day };
  s.ident[id] = tier; s.paid[id] = TUNE.study.paid[tier]; delete s.areas[id];
}
export function takePage(s, id) { for (const m of [s.discoveries, s.wild, s.secrets, s.ident, s.paid, s.notes]) delete m[id]; }
/** All finds with up to that many stars. Those of Africa and India only where a point lies on that side of the world, or where everything is found. */
const REACH = { africa: ['africa'], zanj: ['africa', 'zanj'], india: ['africa', 'zanj', 'india'], spice: ['africa', 'zanj', 'india', 'spice'], cathay: ['africa', 'zanj', 'india', 'spice', 'cathay'], norumbega: ['norumbega'], peru: ['norumbega', 'peru'], oceania: ['oceania'], antarctica: ['norumbega', 'peru'] };
const upTo = (stars, P) => { const reach = (P.pos && REACH[chartOf(...P.pos).id]) || []; return ENTRIES.filter((e) => e.stars <= stars && (stars > 3 || !REACH[sideOf(e)] || reach.includes(sideOf(e)))).map((e) => e.id); };

/** He has walked ashore there, so that the chart, the towns and the achievements agree about it. */
function ashore(s, id) {
  if (id === 'amsterdam') s.low.ashore ||= 1; else if (id === 'santiago') { s.west.ashore ||= 1; s.west.left ??= s.day; } else if (id !== 'london') { const w = (s.towns[id] ||= { ashore: 0, left: 0, stall: null, played: -99, read: 0 }); if (!w.ashore) { w.ashore = 1; w.left = s.day; } }
}
/** What he can have done before he is played, for data/rowen.js (`done`) and for the sheet. */
const DONE = {
  maps(s) { s.flags.maps = Object.keys(WORLDS); for (const k of new Set(Object.values(JOURNAL))) s[k].open ??= Math.max(1, Math.floor(s.day) - 60); },
  ports(s) { DONE.maps(s); for (const id of Object.keys(harbourById)) ashore(s, id); },
  round(s) { s.honours.trail.laps ||= 1; },
  rivers(s) { DONE.maps(s); for (const id of HEADS) s.rivers[id] ??= Math.floor(s.day); },
  pirates(s) { for (const id of Object.keys(VILLAINS)) if (!s.flags[`beat_${id}`]) { s.flags[`beat_${id}`] = true; s.flags.wins++; } },
  nobles(s) { const P = s.patrons, d = Math.max(1, Math.floor(s.day) - 40), f = (s.flags.patronFriend ||= {}); for (const { id, side } of PATRONS) if (side === 'noble') { P.met[id] ??= d; P.trust[id] = Math.max(P.trust[id] || 0, TUNE.patrons.honour); P.honours[id] ??= d; f[id] = 1; } },
  tongues(s) { for (const id of SPEECH_IDS) s.captain.speech[id] = Math.max(s.captain.speech[id] || 0, 20); },
  wonders(s) { for (const e of ENTRIES) if (SEVEN.includes(e.def.gift)) { givePage(s, e.id); s.tools[e.def.gift] ??= s.day; } },
};

const set = {
  levels(s, v) { each(Object.keys(CAREERS), v, (c, n) => { s.player.lvl[c] = Math.max(1, n); s.player.xp[c] = xpForLevel(s.player.lvl[c]); s.service.credit[c] = s.player.xp[c]; }, 3); },
  /** { job, mastered: [ids] or 'all', trust: { nation: n }, stations: ['office:town'] }: professions and governments (careers.js). */
  service(s, o) { const v = s.service, d = Math.floor(s.day) - 40; for (const id of o.mastered === 'all' ? PROFESSION_IDS.filter((k) => !PROFESSIONS[k].nation) : o.mastered || []) v.mastered[id] = d; for (const [n, x] of Object.entries(o.trust || {})) { v.trust[n] = x; v.met[n] ||= 1; } if (o.job !== undefined) { v.job = o.job; v.worn[o.job] ||= 0; v.paid = d; } for (const k of o.stations || []) v.stations[k] = d; },
  skills(s, v) { each(SKILL_IDS, v, (k, n) => { s.captain.skills[k] = n; }); },
  study(s, v) { each(FIELD_IDS, v, (f, n) => { s.captain.study[f] = TUNE.study.ranks[n]; }); },
  fame(s, n) { s.player.fame = n; s.player.titleIdx = TITLES.filter((t) => t.fame <= n).length - 1; s.player.title = TITLES[s.player.titleIdx].name; },
  ship(G, s, id, up, days, crew) {
    const C = SHIPS[id], h = s.ship; h.classId = id; if (up != null) each(Object.keys(h.upgrades), up, (k, n) => { h.upgrades[k] = n; });
    Object.assign(h, { crew: crew ?? Math.round(C.crewMin + (C.crewMax - C.crewMin) * 0.6), sails: 1, fatigue: 0, morale: 85, food: 0, water: 0 }); h.hull = G.shipStats().maxHull; set.stores(G, s, days);
  },
  stores(G, s, days) { const n = Math.floor(Math.min(days * G.dailyUse(), G.shipStats().cargo * 0.48)); s.ship.food = s.ship.water = Math.max(4, n); },
  hearts(s, v) { const h = s.hearts; for (const [id, n] of Object.entries(v)) { h.met[id] = Math.floor(s.day) - 90; h.warm[id] = n ? (n > 4 ? 100 : TUNE.hearts.at[n - 1]) : TUNE.hearts.meet; if (n > 4) { h.wish[id] = 'done'; h.page[id] = h.keep[id] = h.met[id]; } } },
  /** Married long enough for the children to be as old as they are said to be. */
  family(G, s, { wife, ages, due }) {
    const g = girlById[wife], h = s.hearts, day = Math.floor(s.day), names = { girl: [...g.girls], boy: [...g.boys] }; set.hearts(s, { [wife]: 5 }); h.wed = { id: wife, day: day - 400 - Math.max(0, ...ages) * 366, next: day + 200 }; s.life.dying = null; G.weds(g);
    ages.forEach((n, i) => { const girl = i % 2 === 0, c = G.bear({ day: day - Math.ceil(n * 365.25) - 1, girl, mother: wife }, names[girl ? 'girl' : 'boy'].shift()); c.step = YEARS_OF.filter((y) => y.age < n).length; YEARS_OF.slice(0, c.step).forEach((y, j) => { if (y.teach) c.taught[['sire', 'dam', 'own'][(i + j) % 3]]++; }); });
    G.keepFamily(); if (due) h.cradle = { day, girl: true, mother: wife };
  },
  /** Moves the clock without living through the days between. */
  clock(G, s, day) { s.day = day; Object.assign(s.flags, { freshDay: day, departDay: day, outDay: day, laidUp: 0, month: dateOf(day).month }); s.life.day = Math.floor(day); G.rt.lastEvent = day; G.refreshMarket(true); G.refreshBoards(true); },
  age(G, s, n) { G.maxHealth(); s.life.born.y -= n - G.age(); },
  place(s, pos, heading = 1.2) { const p = toWorld(...pos); s.mode = 'sea'; Object.assign(s.pos, { x: p.x, z: p.z, heading }); },
};

/** Starts a new game as Rowen at a point of data/rowen.js. The saved game goes to whatever storage the game has. */
export function setUp(game, P) {
  const G = game.G;
  return quietly(G, () => {
    const s = game.newGame({ name: ROWEN.name, shipName: ROWEN.ship, avatar: ROWEN.look, past: P.past || 'fisher' }), c = s.captain;
    s.story.step = P.step ?? STORY.length; if (P.step == null) { s.flags.ending = true; s.bank.debt = 0; }
    Object.assign(s.flags, { letterRead: P.step !== 0, voyages: P.voyages ?? 12 }); c.rolls = P.step === 0 ? 0 : 1; c.points = P.step === 0 ? c.points : 0; s.settings.hints = P.step === 0;
    const [y, m, d, hour] = P.date || (P.step === 0 ? [1588, 4, 1, 9] : [1589, 6, 1, 10]); set.clock(G, s, dayOf(y, m - 1, d) + hour / 24);
    if (P.step !== 0) { set.skills(s, P.skills ?? 2); set.study(s, P.study ?? 2); set.levels(s, P.levels ?? 4); set.age(G, s, P.age ?? 24); set.fame(s, P.fame ?? 200); }
    if (P.service) set.service(s, P.service); Object.assign(c.speech, P.speech); for (const id of P.party || []) aboard(s, id); if (P.hearts) set.hearts(s, P.hearts); for (const t of P.tools === 'all' ? Object.keys(TOOLS) : P.tools || []) s.tools[t] = s.day;
    let n = 0; for (const x of P.pages || []) for (const id of x.stars ? upTo(x.stars, P) : [[].concat(x)[0]]) givePage(s, id, Array.isArray(x) ? x[1] : 2, Math.max(1, s.day * (0.2 + 0.7 * ((n++ * 0.618) % 1)))); for (const id of P.without || []) takePage(s, id);
    if (P.step !== 0) { set.ship(G, s, P.ship || 'hoy', P.upgrades ?? 0, P.days ?? 14, P.crew); s.player.gold = P.gold ?? 1500; }
    G.checkLinks(true); // quietly, or a letter would interrupt whatever is to be tested
    for (const id of P.letters || []) { const r = game.takeSeek(id); if (!r.ok) throw new Error(`Rowen cannot have the letter ${id}: ${r.msg}`); if (P.tale) { r.quest.step = P.tale.step; r.quest.pages.push(...(P.tale.pages || [])); } s.quests.tracked = r.quest.id; }
    G.rt.pirateDay = s.day; /* no stranger spoils the first hours */
    s.life.hp = P.hp ?? G.maxHealth(); if (P.ill) s.life.ill = { id: P.ill, good: 0, days: 1, care: 'bunk' };
    if (P.pos) { set.place(s, P.pos); if (chartOf(...P.pos).far) s.flags.maps = Object.keys(WORLDS); /* out there he has been everywhere, so every map can be unrolled */ } s.mode = P.at; if (P.at === 'city') ashore(s, portNear(s.pos.x, s.pos.z).id); for (const k of P.done || []) DONE[k](s); for (const [id, n] of Object.entries(P.cargo || {})) G.addCargo(id, n); if (P.family) set.family(G, s, P.family); s.pending = []; s.log = []; P.set?.(G, s); s.lands.old = 1; G.settleLands(); game.save(); return s;
  });
}

/** Somebody has been aboard for two months. */
function aboard(s, id) { s.party.crew.push({ id, post: FOLK[id].posts.find((k) => !s.party.crew.some((m) => m.post === k)) || null, joined: Math.floor(s.day) - 60, days: 60, hp: TUNE.party.health }); s.captain.mates[id] = 3; s.party.known[id] = 1; }

const next = (s, month) => { const t = dateOf(s.day), d = dayOf(t.year + (month < t.month || (month === t.month && t.d > 10) ? 1 : 0), month, 10) + 0.45; return d > s.day ? d : d + 365; };
const hourTo = (s, h) => { const n = Math.floor(s.day) + h / 24; return n > s.day ? n : n + 1; };
/** What can be changed while he is played. again: the scene has to be set up again, for a new place, ship or time. */
export const CHANGES = [
  { id: 'gold', label: 'Crowns', list: [[1000, '+1,000'], [10000, '+10,000'], [0, 'None']], run: (G, s, v) => { s.player.gold = v ? s.player.gold + v : 0; } },
  { id: 'study', label: 'All studies', list: [0, 3, 6, 10].map((n) => [n, String(n)]), now: (G) => { const r = FIELD_IDS.map((f) => G.study(f).rank); return r.every((x) => x === r[0]) ? r[0] : null; }, run: (G, s, v) => { set.study(s, v); G.checkNames(); } },
  { id: 'skills', label: 'All skills', list: [0, 2, 4, 6].map((n) => [n, String(n)]), now: (G, s) => { const r = SKILL_IDS.map((k) => s.captain.skills[k]); return r.every((x) => x === r[0]) ? r[0] : null; }, run: (G, s, v) => set.skills(s, v) },
  { id: 'levels', label: 'Levels', list: [1, 5, 10, 15].map((n) => [n, String(n)]), now: (G, s) => { const r = Object.values(s.player.lvl); return r.every((x) => x === r[0]) ? r[0] : null; }, run: (G, s, v) => set.levels(s, v) },
  { id: 'jobs', label: 'Professions', list: [['all', 'All mastered']], run: (G, s) => set.service(s, { mastered: 'all' }) },
  { id: 'trust', label: 'Trust of all six governments', list: [0, 30, 75].map((n) => [n, String(n)]), now: (G, s) => { const r = NATION_IDS.map((n) => s.service.trust[n]); return r.every((x) => x === r[0]) ? r[0] : null; }, run: (G, s, v) => set.service(s, { trust: Object.fromEntries(NATION_IDS.map((n) => [n, v])) }) },
  { id: 'pages', label: 'Pages found', list: [[0, 'None'], [1, '1 star'], [2, 'To 2 stars'], [3, 'To 3 stars'], [4, 'To 4 stars'], [5, 'All']], again: true, run: (G, s, v) => { for (const e of ENTRIES) if (e.stars > v) takePage(s, e.id); else if (!G.isFound(e.id)) givePage(s, e.id); G.checkLinks(true); } },
  { id: 'done', label: 'Already done', list: [['round', 'Round the world'], ['maps', 'Every map'], ['ports', 'Every harbour'], ['rivers', 'Every river'], ['pirates', 'Every pirate'], ['nobles', 'Every noble'], ['tongues', 'Every language'], ['wonders', 'Seven wonders, seven things']], run: (G, s, v) => { DONE[v](s); G.checkLinks(true); } },
  { id: 'lands', label: 'Continents heard of', list: [['none', 'Only this one'], ['all', 'All']], run: (G, s, v) => {
    if (v === 'all') { DONE.maps(s); return; } s.lands = freshLands(); s.flags.maps = []; s.pacific.maps = []; for (const k of new Set(Object.values(JOURNAL))) Object.assign(s[k], { open: null, crossings: 0, returns: 0 }); G.openCoast(); if (String(s.quests.tracked) in s) s.quests.tracked = null; } },
  { id: 'health', label: 'Health', list: [['full', 'Full'], ['low', '1 left'], ['ill', 'Ship\'s fever'], ['cut', 'Dying']], run: (G, s, v) => { const l = s.life; l.dying = l.ill = null; l.hp = v === 'full' ? G.maxHealth() : v === 'low' ? 1 : Math.max(1, l.hp || 1); return v === 'ill' ? () => G.fallIll('fever') : v === 'cut' ? () => { s.story.step = Math.max(s.story.step, TUNE.life.from); G.hurt(999, 'mishap'); G.flushEdge(); } : null; } },
  { id: 'age', label: 'Age', list: [25, 45, 65, 80].map((n) => [n, String(n)]), now: (G) => G.age(), run: (G, s, v) => { set.age(G, s, v); s.life.hp = Math.min(s.life.hp, G.maxHealth()); } },
  { id: 'guest', label: 'At the corner table of the tavern', list: TEN_IDS.map((id) => [id, FOLK[id].name]), run: (G, s, v) => { delete s.party.gone[v]; delete s.party.tried[v]; s.party.crew = s.party.crew.filter((m) => m.id !== v); s.party.heard[G.port()] = { day: Math.floor(s.day), id: v }; } },
  { id: 'party', label: 'Party', list: [['learn', 'They live through a lot'], ['wound', 'One is dying of a wound'], ['age', 'One is dying of old age']], run: (G, s, v) => { if (!s.party.crew.length) aboard(s, 'ingrid'); if (v === 'learn') { for (const m of s.party.crew) G.partyXp(m.id, 500, 'adventure'); return null; } const m = s.party.crew[0]; m.hp = 0; s.party.edge = { id: m.id, why: v }; return () => G.flushEdge(); } },
  { id: 'girl', label: 'The girl in this tavern', list: [0, 2, 3, 4, 5].map((n) => [n, n === 5 ? 'Her wish is done' : `${n} hearts`]), run: (G, s, v) => { const g = girlIn(G.port()); if (g && s.hearts.wed?.id !== g.id) { const h = s.hearts; for (const k of ['sat', 'gave', 'tale', 'news', 'page', 'keep', 'wish']) delete h[k][g.id]; set.hearts(s, { [g.id]: v }); } } },
  { id: 'family', label: 'Family', list: [['wed', 'Married to Nan'], ['birth', 'A birth'], ['older', 'Children 3 years older']], run: (G, s, v) => { const h = s.hearts; if (!h.wed) set.family(G, s, { wife: 'nan', ages: v === 'older' ? [7] : [] }); if (v === 'birth') h.cradle ||= { day: Math.floor(s.day), girl: G.rng() < 0.5, mother: h.wed.id }; if (v === 'older') { for (const c of Object.values(s.party.people)) if (c.root) { c.bornDay -= 1096; c.born -= 3; } G.keepFamily(); } return v === 'wed' ? null : () => G.flushEdge(); } },
  { id: 'ship', label: 'Ship', list: Object.entries(SHIPS).map(([id, x]) => [id, x.name]), now: (G, s) => s.ship.classId, again: true, run: (G, s, v) => { s.ship.cargo = []; set.ship(G, s, v, null, 20); G.emit('shipchange', v); } },
  { id: 'stores', label: 'Food and water', list: [[30, 'Full'], [2, '2 days']], run: (G, s, v) => { set.stores(G, s, v); s.flags.freshDay = s.day; } },
  { id: 'month', label: 'Go on to', list: [[0, 'January'], [3, 'April'], [6, 'July'], [9, 'October']], now: (G, s) => dateOf(s.day).month, again: true, run: (G, s, v) => set.clock(G, s, next(s, v)) },
  { id: 'hour', label: 'Time of day', list: [[6, 'Dawn'], [12, 'Noon'], [19, 'Dusk'], [23.5, 'Night']], again: true, run: (G, s, v) => set.clock(G, s, hourTo(s, v)) },
  { id: 'place', label: 'Go to', list: [...Object.values(harbourById).map((h) => [h.id, h.town || h.name]), ...Object.entries(REGIONS).map(([id, r]) => [id, r.name.replace(/^The /, '')])], again: true, run: (G, s, v) => { const seen = () => { s.flags.maps = [...new Set([...(s.flags.maps || []), worldAt(s.pos.x).id])]; }; seen(); s.course = null; const port = harbourById[v]; if (port) { const p = toWorld(port.lon, port.lat); s.mode = 'city'; Object.assign(s.pos, p); ashore(s, v); } else set.place(s, REGIONS[v].at); seen(); G.openCoast(); } },
];
/** Applies a change. Returns what has to happen when the sheet is closed, or null. */
export function change(game, id, value) {
  const C = CHANGES.find((x) => x.id === id), G = game.G; if (!C || !G.state || G.state.life.ended) return null;
  const then = quietly(G, () => C.run(G, G.state, value)); G.state.ship.hull = clamp(G.state.ship.hull, 1, G.shipStats().maxHull); game.save(); return then || null;
}

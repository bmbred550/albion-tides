/**
 * The ways over the Pacific, and over the Drake Passage: the season, the language, and the six little games in the middle of the voyages (words: data/antarctic.js for the last one, and else data/pacific.js, data/pacific-games.js; drawings: ../ui/board.js).
 * state.pacific = { ..., ways: [routes that have been sailed], maps: [worlds that she has come to this way] }
 * The voyage itself is told by west.js. When it comes to a leg with `play`, its game is kept in state.west.voyage.play, one plain object that a save can hold:
 *   { id, bad: mistakes so far, said: what the last move brought, ... }
 * A game is { begin(G, R), show(G, v, R), move(G, v, choice, R), sane(v) }. begin gives the object; show gives { title, text, board, choices: [{ id, label, hint, icon }] };
 * move changes the object and gives { text, gain, done, good }. gain is what a choice brings in data/west.js.
 * Nothing here can stop a ship: a mistake costs days, bread, or planks. How well the guide is understood (G.speakLevel) decides how much of what he says is translated.
 */
import * as OCEAN from './data/pacific.js';
import * as POLAR from './data/antarctic.js';
import { BIRDS, BREAD, END, ICE, PATH, PITY, REEF, STARS, WINDS } from './data/pacific-games.js';
import { monthOf } from './calendar.js';
import { clamp, pick, randInt } from './util.js';

const { N } = OCEAN, { WAVES } = POLAR, DOORS = { ...OCEAN.DOORS, ...POLAR.DOORS }, SEASON = { ...OCEAN.SEASON, ...POLAR.SEASON };
export const freshPacific = () => ({ open: null, crossings: 0, returns: 0, tries: 0, pages: [], seen: [], ways: [], maps: [] });
export function repairPacific(s, routes) { for (const side of ['pacific', 'antarctic']) { const o = s[side] = { ...freshPacific(), ...s[side] }; o.ways = Array.isArray(o.ways) ? [...new Set(o.ways.filter((r) => routes[r]?.side === side))] : []; o.maps = Array.isArray(o.maps) ? o.maps.filter((m) => typeof m === 'string') : []; } }

/** Is this a hard time of year for that way? */
export const badTime = (R, day) => SEASON[R.season].bad.includes(monthOf(day));
const bad = (G, R) => badTime(R, G.state.day), level = (G, R) => G.speakLevel(R.lang), chance = (G, p) => G.rng() < p;
export const pacificMods = (G, R) => { const b = bad(G, R), l = N.talk[level(G, R)]; return [{ label: SEASON[R.season].say[b ? 1 : 0], n: b ? N.bad : N.good }, ...(l ? [{ label: l > 0 ? 'You understand your guide' : 'You do not understand your guide', n: l }] : [])]; };
export const pacificPace = (G, R) => (bad(G, R) ? N.badPace : 1) * N.talkPace[level(G, R)];
export const pacificHarsh = (G, R) => (bad(G, R) ? N.badHarsh : 1);
/** Which way the hidden choice is given away in words: only the foreign word for beginners, with its meaning for those who know a little of the language. */
const KNOWS = 2;

// ---- through the ice: read the sky ---------------------------------------------------------------
/** Three ways ahead: 0 open water, 1 young ice, 2 old ice. One of them is always open or nearly so. */
function floes(G, v, R) {
  const b = bad(G, R), one = () => { const x = G.rng(); return x < (b ? 0.18 : 0.34) ? 0 : x < (b ? 0.45 : 0.62) ? 1 : 2; }, l = [one(), one(), one()];
  if (!l.includes(0)) l[randInt(G.rng, 0, 2)] = b && chance(G, 0.3) ? 1 : 0; if (l.every((x) => x === 0)) l[randInt(G.rng, 0, 2)] = 2;
  v.next = l; v.mist = l.map(() => chance(G, b ? 0.5 : 0.24)); const hid = [0, 1, 2].filter((i) => v.mist[i]); v.word = level(G, R) >= 4 ? [0, 1, 2] : [pick(G.rng, hid.length ? hid : [0, 1, 2])];
}
const ice = {
  begin(G, R) { const v = { id: 'ice', row: 0, bad: 0, said: '', trail: [] }; floes(G, v, R); return v; },
  sane: (v) => Array.isArray(v.next) && v.next.length === 3 && Array.isArray(v.mist) && Array.isArray(v.word) && Array.isArray(v.trail),
  show(G, v, R) {
    const t = level(G, R) >= KNOWS, says = v.word.map((i) => (t ? ICE.says.told(ICE.words[v.next[i]], ICE.means[v.next[i]], ICE.sides[i]) : ICE.says.word(ICE.words[v.next[i]], ICE.sides[i])));
    return { title: ICE.title, text: [v.said || ICE.intro, [v.mist.some(Boolean) && ICE.mist, ...says].filter(Boolean).join(' ')].join('\n\n'), board: { kind: 'ice', sky: v.next.map((x, i) => (v.mist[i] ? 'mist' : ['dark', 'grey', 'bright'][x])), row: v.row, rows: ICE.rows, trail: v.trail },
      choices: [...ICE.ways.map(([id, label]) => ({ id, label })), ...(v.mist.some(Boolean) ? [{ id: 'wait', label: ICE.wait[0], hint: ICE.wait[1], icon: 'sun' }] : [])] };
  },
  move(G, v, id, R) {
    if (id === 'wait') { v.mist = v.mist.map(() => false); v.said = pick(G.rng, ICE.waited); return { text: v.said, gain: { days: bad(G, R) ? 3 : 2 } }; }
    const i = Math.max(0, ICE.ways.findIndex((w) => w[0] === id)), x = v.next[i]; v.row++; v.trail.push([i, x]); if (x === 2) v.bad++; G.practise(R.lang, 1); v.said = pick(G.rng, ICE.went[x]); const done = v.row >= ICE.rows; if (!done) floes(G, v, R);
    return { text: v.said, good: x < 2, done, gain: [{ days: 1 }, { days: 2, hull: -4 }, { days: 3, hull: -11, morale: -3 }][x] };
  },
  end: ICE,
};

// ---- the star path: take the one that has just risen ---------------------------------------------
/** The stars that come up in the course of a night in that month, in their order. */
export function starsOf(month) { const sun = ((month - 2.2) * 2 + 24) % 24, after = (s) => (s.ra - sun + 24) % 24; return STARS.filter((s) => after(s) > 11.5 && after(s) < 23.5).sort((a, b) => after(a) - after(b)); }
const star = (id) => STARS.find((s) => s.id === id);
function heavens(G, v, R) {
  const now = v.path[v.watch], last = v.path[v.watch - 1], others = STARS.filter((s) => s.id !== now && s.id !== last), l = [{ id: now, up: false }];
  if (last) l.push({ id: last, up: true }); while (l.length < 4) { const o = pick(G.rng, others.filter((s) => !l.some((q) => q.id === s.id))); l.push({ id: o.id, up: false }); }
  for (let i = 3; i > 0; i--) { const j = randInt(G.rng, 0, i); [l[i], l[j]] = [l[j], l[i]]; } v.sky = l.map((q) => ({ ...q, veil: chance(G, bad(G, R) ? 0.5 : 0.12) })); v.told = false;
}
const stars = {
  begin(G, R) { const all = starsOf(monthOf(G.state.day)).map((s) => s.id), path = all.slice(0, PATH.watches); const v = { id: 'stars', watch: 0, bad: 0, said: '', path }; heavens(G, v, R); return v; },
  sane: (v) => Array.isArray(v.path) && v.path.every(star) && v.path.length === PATH.watches && Array.isArray(v.sky) && v.sky.length === 4 && v.sky.every((q) => star(q?.id)) && v.path[v.watch],
  show(G, v, R) {
    const s = star(v.path[v.watch]), l = level(G, R), hint = v.told || l >= KNOWS ? PATH.told(s.says) : s.sign;
    return { title: PATH.title, text: [v.said || PATH.intro, `${PATH.sung(v.watch).replace('%', s.name)} ${hint}${v.sky.some((q) => q.veil) ? ` ${PATH.cloud}` : ''}`].join('\n\n'), board: { kind: 'stars', sky: v.sky, watch: v.watch, watches: PATH.watches, path: v.path.slice(0, v.watch) },
      choices: [...v.sky.map((q, i) => ({ id: `s${i}`, label: `Steer for star ${'ABCD'[i]}`, hint: q.up ? 'It stands high in the sky' : 'It stands low over the sea', icon: 'star' })), ...(v.told || l >= KNOWS ? [] : [{ id: 'again', label: PATH.again[0], hint: PATH.again[1], icon: 'speech' }])] };
  },
  move(G, v, id, R) {
    if (id === 'again') { v.told = true; G.practise(R.lang, 1); v.said = '"Aaa", says Repung, and begins again, and this time he paints it in the air with his finger, until even the mate has understood.'; return { text: v.said, gain: { days: 1 } }; }
    const q = v.sky[+id[1]] || v.sky[0], right = q.id === v.path[v.watch]; v.said = right ? pick(G.rng, PATH.right) : q.up ? PATH.high : pick(G.rng, PATH.wrong); if (right) G.practise(R.lang, 1); else v.bad++;
    v.watch++; const done = v.watch >= PATH.watches; if (!done) heavens(G, v, R); return { text: v.said, good: right, done, gain: right ? { days: 1 } : { days: 3, morale: -4 } };
  },
  end: PATH,
};

// ---- round the wind: find the latitude -----------------------------------------------------------
/** What blows on that latitude: `belt` is the middle of the west wind. */
export const windOn = (lat, belt) => (lat < belt - 8 ? 'trade' : lat < belt - 3 ? 'calm' : lat <= belt + 5 ? 'west' : 'gale');
const RUN = { trade: 0, calm: 1, west: 3, gale: 3 };
const winds = {
  begin(G, R) { return { id: 'winds', row: WINDS.start, run: 0, week: 0, bad: 0, said: '', belt: (bad(G, R) ? 39 : 31) + randInt(G.rng, -1, 1), seen: [], track: [[WINDS.start, 0]] }; },
  sane: (v) => Number.isFinite(v.belt) && Number.isFinite(v.run) && WINDS.lats[v.row] && Array.isArray(v.seen) && Array.isArray(v.track),
  show(G, v, R) {
    const n = R.lang === 'spanish' ? 0 : 1, w = windOn(WINDS.lats[v.row], v.belt), to = w === 'west' ? 'stay' : w === 'gale' ? 'down' : 'up', word = WINDS.words[R.lang][to];
    const says = `${WINDS.who[R.lang]}. "${word}", he says.${level(G, R) >= KNOWS ? ` That means ${WINDS.means[to][n]}.` : ''}`, thin = Math.min(...Object.values(G.supplyDays())) < 14 ? ` ${WINDS.thin}` : '';
    return { title: WINDS.title, text: [v.said || WINDS.intro(n === 0), `You are on the latitude of ${WINDS.lats[v.row]} degrees. ${says}${thin}`].join('\n\n'), board: { kind: 'winds', lats: WINDS.lats, row: v.row, run: v.run, need: WINDS.need, seen: v.seen, track: v.track, south: n === 1 },
      choices: [...(v.row < WINDS.lats.length - 1 ? [['up', 'wind']] : []), ['stay', 'ship'], ...(v.row > 0 ? [['down', 'sun']] : [])].map(([id, icon]) => ({ id, icon, label: WINDS.moves[id][n] })) };
  },
  move(G, v, id, R) {
    v.row = clamp(v.row + (id === 'up' ? 1 : id === 'down' ? -1 : 0), 0, WINDS.lats.length - 1); const w = windOn(WINDS.lats[v.row], v.belt); v.run = Math.max(0, v.run + RUN[w]); v.week++; if (w === 'trade' || w === 'gale') v.bad++; if (v.week % 2) G.practise(R.lang, 1);
    v.seen = [...v.seen.filter(([r]) => r !== v.row), [v.row, w]]; v.track.push([v.row, v.run]); v.said = pick(G.rng, WINDS.blew[w]); if (v.week >= 10) v.run = WINDS.need;   // the sea is large, and not endless
    return { text: v.said, good: w === 'west', done: v.run >= WINDS.need, gain: { trade: { days: 4, morale: -2 }, calm: { days: 4 }, west: { days: 4, morale: 2 }, gale: { days: 4, hull: -9, morale: -4 } }[w] };
  },
  end: WINDS,
};

// ---- the birds: who sleeps on land? ----------------------------------------------------------------
function flock(G, v) { const b = pick(G.rng, BIRDS.filter((x) => x.id !== v.bird)); v.bird = b.id; v.dusk = chance(G, 0.5); v.dir = randInt(G.rng, 0, 3); }
const birdOf = (id) => BIRDS.find((b) => b.id === id);
const bread = {
  begin(G) { const v = { id: 'bread', week: 0, bad: 0, said: '', half: false, bird: null, seen: [] }; flock(G, v); return v; },
  sane: (v) => !!birdOf(v.bird) && BREAD.dirs[v.dir] && Array.isArray(v.seen),
  show(G, v, R) {
    const b = birdOf(v.bird), i = b.land ? 0 : 1, word = BREAD.words[R.lang][i], who = BREAD.names[R.end] || BREAD.who[R.lang];
    return { title: BREAD.title, text: [v.said || BREAD.intro, `${BREAD.sees(b.text, v.dusk ? 'dusk' : 'dawn', BREAD.dirs[v.dir])} ${who}. "${word}", he says.${level(G, R) >= KNOWS ? ` That means ${BREAD.means[i]}.` : ''}`].join('\n\n'), board: { kind: 'bread', bird: b.id, dusk: v.dusk, dir: v.dir, week: v.week, weeks: BREAD.weeks, seen: v.seen, half: v.half },
      choices: [...['follow', 'against', 'hold'].map((id, k) => ({ id, label: BREAD.ways[id][0], hint: BREAD.ways[id][1], icon: ['sight', 'wind', 'ship'][k] })), { id: 'share', label: BREAD[v.half ? 'full' : 'half'][0], hint: BREAD[v.half ? 'full' : 'half'][1], icon: 'food' }] };
  },
  move(G, v, id, R) {
    if (id === 'share') { v.half = !v.half; v.said = BREAD.shared[v.half ? 0 : 1]; return { text: v.said, gain: v.half ? {} : { morale: 4 } }; }
    const b = birdOf(v.bird), want = !b.land ? 'hold' : v.dusk ? 'follow' : 'against', ok = id === want, days = bad(G, R) ? 5 : 4, saved = v.half ? { stores: 2, morale: -5 } : {}; let gain = { days, ...saved };
    if (ok && b.land) { v.said = pick(G.rng, BREAD.found); G.state.flags.freshDay = G.state.day; gain = { days, stores: 9 + (v.half ? 2 : 0), morale: v.half ? 5 : 10 }; } else if (ok) v.said = pick(G.rng, BREAD.held);
    else { v.bad++; v.said = pick(G.rng, b.land ? (id === 'hold' ? BREAD.missed : BREAD.backwards) : BREAD.lost); if (id !== 'hold') gain = { ...gain, days: days + 3, morale: (gain.morale || 0) - 4 }; }
    if (ok) G.practise(R.lang, 1); v.seen.push([b.id, ok && b.land ? 1 : 0]); v.week++; const done = v.week >= BREAD.weeks; if (!done) flock(G, v); return { text: v.said, good: ok, done, gain };
  },
  end: BREAD,
};

// ---- between the reefs: read the water ---------------------------------------------------------------
/** Rows of 0 deep, 1 sand, 2 coral, with one deep way through. */
function carpet(G) {
  const rows = []; let c = randInt(G.rng, 1, REEF.cols - 2); for (let r = 0; r < REEF.rows; r++) { c = clamp(c + randInt(G.rng, -1, 1), 0, REEF.cols - 1); rows.push(Array.from({ length: REEF.cols }, (_, i) => (i === c ? 0 : (() => { const x = G.rng(); return x < 0.16 ? 0 : x < 0.42 ? 1 : 2; })()))); } return rows;
}
/** East in the morning and west in the evening one has the sun in one's eyes. */
const glare = (v) => (v.east ? v.hour < 10.5 : v.hour > 14.5);
/** The tide: high for six hours, low for six. */
const high = (v) => Math.floor(v.hour / 3) % 2 === 1;
const reef = {
  begin(G, R) { return { id: 'reef', row: 0, col: 2, bad: 0, said: '', map: carpet(G), hour: 8, east: R.end === 'reefeast', trail: [[-1, 2]], word: randInt(G.rng, 0, 2) }; },
  sane: (v) => Array.isArray(v.map) && v.map.length === REEF.rows && v.map.every((r) => Array.isArray(r) && r.length === REEF.cols) && Number.isFinite(v.hour) && v.map[v.row] && Array.isArray(v.trail),
  show(G, v, R) {
    const muddy = bad(G, R), dim = glare(v), see = dim ? 0 : muddy ? 1 : 3, l = level(G, R), cells = [-1, 0, 1].map((d) => v.map[v.row][v.col + d]), ok = [0, 1, 2].filter((i) => cells[i] != null), tell = l >= 3 ? ok : [ok.includes(v.word) ? v.word : ok[0]];
    const calls = REEF.calls(tell.map((i) => `"${REEF.words[cells[i]]}" ${REEF.sides[i]}${l >= KNOWS ? `, that is ${REEF.means[cells[i]]}` : ''}`).join('; ')), hour = Math.floor(v.hour);
    return { title: REEF.title, text: [v.said || REEF.intro, `It is ${hour > 12 ? hour - 12 : hour} ${hour < 12 ? 'in the morning' : 'in the afternoon'}. ${dim ? REEF.glare : muddy ? REEF.muddy : REEF.bright} ${REEF.tide[high(v) ? 0 : 1]}. ${calls}`].join('\n\n'), board: { kind: 'reef', map: v.map.map((r, i) => r.map((x) => (i < v.row || i < v.row + see ? x : null))), row: v.row, col: v.col, trail: v.trail, glare: dim, east: v.east, hour: v.hour, high: high(v) },
      choices: [...ok.map((i) => ({ id: `d${i}`, label: REEF.ways[i] })), ...(dim || muddy ? [{ id: 'wait', label: REEF.wait[0], hint: REEF.wait[1], icon: 'anchor' }] : [])] };
  },
  move(G, v, id, R) {
    if (id === 'wait') { const g = glare(v); v.hour = g && v.east ? 11 : g ? 8 : clamp(v.hour + 2, 8, 17); if (!g) v.word = (v.word + 1) % 3; v.said = REEF.waited; return { text: v.said, gain: { days: 1 } }; }
    const c = clamp(v.col + (+id[1] || 0) - 1, 0, REEF.cols - 1), x = v.map[v.row][c], dry = x === 1 && !high(v); v.col = c; v.trail.push([v.row, c]); v.row++; v.hour += 1.5; v.word = randInt(G.rng, 0, 2); if (x === 2) v.bad++; if (v.row % 2) G.practise(R.lang, 1); v.said = pick(G.rng, REEF.went[x]);
    const done = v.row >= REEF.rows; let days = x === 2 ? 1 : 0; if (!done && v.hour > 17.5) { v.hour = 8; days++; v.said += ` ${REEF.night}`; } return { text: v.said, good: x < 2, done, gain: { days, ...(x === 2 ? { hull: -13, morale: -3 } : dry ? { hull: -3 } : {}) } };
  },
  end: REEF,
};
// ---- the great swell: read the wave ------------------------------------------------------------------
/** What becomes of each kind of wave (long, steep, breaking), by what the captain does. bad: a mistake; east: how far she is carried off her road. */
const SWELL = {
  run: [{ days: 0, morale: 3 }, { days: 1, hull: -9, morale: -2, bad: true }, { days: 1, hull: -15, morale: -5, bad: true }],
  shoulder: [{ days: 1 }, { days: 0, morale: 3 }, { days: 1, hull: -8, morale: -3, bad: true }],
  lie: [{ days: 1, east: 2 }, { days: 1, east: 1 }, { days: 1, east: 1, morale: 2 }],
};
function roller(G, v, R) {
  const x = G.rng(), b = bad(G, R); v.wave = x < (b ? 0.28 : 0.4) ? 0 : x < (b ? 0.6 : 0.72) ? 1 : 2; v.hid = chance(G, b ? 0.62 : 0.34); v.look = randInt(G.rng, 0, 2); v.call = randInt(G.rng, 0, WAVES.calls.length - 1);
}
const waves = {
  begin(G, R) { const v = { id: 'waves', row: 0, bad: 0, east: 0, said: '', trail: [] }; roller(G, v, R); return v; },
  sane: (v) => Array.isArray(v.trail) && WAVES.types[v.wave] && WAVES.hid[v.look] && WAVES.calls[v.call] && Number.isFinite(v.row) && Number.isFinite(v.east),
  show(G, v, R) {
    const says = `${WAVES.calls[v.call].replace('%', WAVES.words[v.wave])}${level(G, R) >= KNOWS ? WAVES.that.replace('%', WAVES.means[v.wave]) : ''}`;
    return { title: WAVES.title, text: [v.said || WAVES.intro, `${v.hid ? WAVES.hid[v.look] : WAVES.sees[v.wave]} ${says}`].join('\n\n'), board: { kind: 'waves', wave: v.hid ? 'hidden' : WAVES.types[v.wave], row: v.row, rows: WAVES.count, east: v.east, dark: v.look === 1, trail: v.trail },
      choices: Object.entries(WAVES.ways).map(([id, [label, hint]], i) => ({ id, label, hint, icon: ['wind', 'ship', 'anchor'][i] })) };
  },
  move(G, v, id, R) {
    const way = SWELL[id] ? id : 'lie', { bad: wrong, east = 0, ...gain } = SWELL[way][v.wave]; v.said = pick(G.rng, WAVES.went[way][v.wave]); v.trail.push([way, v.wave]); v.row++; v.east += east; if (wrong) v.bad++; else if (v.row % 2) G.practise(R.lang, 1);
    const done = v.row >= WAVES.count; if (v.east >= 5) { v.east -= 5; v.said += ` ${WAVES.east}`; gain.days = (gain.days || 0) + 3; } if (!done) roller(G, v, R); return { text: v.said, good: !wrong, done, gain };
  },
  end: WAVES,
};
export const GAMES = { ice, stars, winds, bread, reef, waves };
export const sanePlay = (v, leg) => !!v && v.id === leg?.play && Array.isArray(v.trail || v.track || v.seen || v.sky) && Number.isFinite(v.bad) && !!GAMES[v.id].sane(v);
/** The last page of a game. */
export const endOf = (G, v) => { const E = GAMES[v.id].end; return { title: E.title, text: `${pick(G.rng, E.done)}${v.bad ? '' : ` ${E.clean}`}`, label: END.done, gain: v.bad ? {} : { morale: 10, fortune: 1, xp: END.good } }; };
/** Once on each voyage, when the casks are nearly dry, the sky takes pity. */
export const pity = (G, v) => (v.pity || Math.min(...Object.values(G.supplyDays())) >= 3 ? null : (v.pity = true, { text: PITY.text, gain: { stores: PITY.stores, morale: 6 } }));
export const didIt = (R) => (R.side === 'antarctic' ? POLAR : OCEAN).WORDS.did[R.game];
export { DOORS };

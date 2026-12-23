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
import { FIELD_IDS } from '../game/data/fields.js';
import { SITES } from '../game/data/sites.js';
import { TUNE } from '../game/data/tuning.js';
import { toWorld } from '../core/geo.js';

/** For createGame({ storage }): forgets everything when the page is closed. */
export const forgetful = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };

const ranks = (s, o = {}) => { for (const f of FIELD_IDS) s.captain.study[f] = TUNE.study.ranks[o[f] ?? 0]; };
const quietly = (G, fn) => { const { panel, toast } = G; G.panel = G.toast = () => {}; try { return fn(); } finally { G.panel = panel; G.toast = toast; } };
const know = (s, ids, tier = 2) => { for (const id of ids) { const e = entryById[id]; if (e.kind === 'sight') s.discoveries[id] = 1; else if (e.kind === 'wild') s.wild[id] = 1; else s.secrets[id] = { clues: 3, found: 1 }; s.ident[id] = tier; } };
const forget = (s, id) => { delete s.discoveries[id]; delete s.wild[id]; delete s.secrets[id]; delete s.ident[id]; delete s.paid[id]; };
const creature = (id, study) => ({ G, s }) => { ranks(s, study); forget(s, id); G.spotWild(id); };
const place = (id, study) => ({ game, G, s }) => { ranks(s, study); forget(s, id); G.rt.lastFind = -9; /* or a second find on one day gets no card */ game.discoverAt(id); };
/** The long quest, as it stands at a step. */
const tale = (step, pages, then) => (x) => {
  const { game, G, s } = x; s.quests.active = []; s.quests.done = []; forget(s, 'seaclock'); ranks(s, { relics: 4 });
  const q = quietly(G, () => game.takeSeek('seaclock')).quest; q.step = step; q.pages = ['leaf', ...pages]; s.quests.tracked = q.id; then ? then(q, x) : G.emit('open', { sheet: 'quest', id: q.id });
};
const below = (at, got, done, open = {}) => (q, { G }) => { const T = SITES.binham.things; q.site = { at, got, open, dial: { moon: T.moon.start, tide: T.tide.start }, rung: [], think: {}, bad: 0, done }; G.enterSite(q.id); };
const deck = (flag, name, speech) => ({ game, G, s }) => { s.captain.speech = { ...speech }; s.captain.mate = null; game.hailShip(Object.assign(quietly(G, () => game.spawnNpc(Math.random, { x: 0, z: 0 })), { kind: 'merchant', flag, name, hostile: false, mood: 'calm', heard: false })); };
const letter = (tier) => ({ G, s }) => { ranks(s, { nature: 3 }); forget(s, 'garefowl'); s.quests.active = []; s.quests.done = SEEKS.filter((x) => x.id !== 'elder').map((x) => `seek:${x.id}`); know(s, ['puffin'], tier); G.openBuilding('adventurers'); };
const scene = (id, node, study, speech, mate = null) => ({ G, s }) => { ranks(s, study); s.captain.speech = { ...speech }; s.captain.mate = mate; if (mate) s.captain.mates[mate] = 1; delete s.captain.scenes[id]; s.pending = []; G.openScene(id, null, { node, marks: [] }); };

export const STOPS = [
  { id: 'names', icon: 'leaf', title: 'What you know changes what you see', at: 'sea', pos: [1.3, 50.85],
    text: 'The same discovery, seen by captains who know different things. The name, the description, the pay and the hint about what to study all change.',
    ways: [
      { label: 'A whale: no studies at all', run: creature('minke', {}) }, { label: 'A whale: Natural history 3', run: creature('minke', { nature: 3 }) }, { label: 'A whale: Natural history 10', run: creature('minke', { nature: 10 }) },
      { label: 'A goose: Natural history 1', run: creature('brent', { nature: 1 }) }, { label: 'The same goose: customs 3 as well', note: 'Knowing the stories lowers what you need', run: creature('brent', { nature: 1, folk: 3 }) },
      { label: 'A castle: no studies at all', run: place('tintagel', {}) }, { label: 'The same castle: Antiquities 5', run: place('tintagel', { relics: 5 }) }] },
  { id: 'letters', icon: 'letter', title: 'Sealed letters, and what counts as a prerequisite', at: 'city',
    text: 'The letter about the garefowl needs a puffin in your Rutter. A bird that you could not name does not count. A bird that you half know does.',
    ways: [{ label: 'You drew "something", and cannot say what', run: letter(0) }, { label: 'You know roughly what it is', run: letter(1) }, { label: 'All the letters at the guild', run: ({ G, s }) => { s.quests.active = []; s.quests.done = []; ranks(s, { nature: 3, folk: 2, relics: 2 }); G.openBuilding('adventurers'); } }] },
  { id: 'links', icon: 'book', title: 'Discoveries that open others', at: 'sea', pos: [1.36, 51.1],
    text: 'Seven discoveries appear only when the right pages are together. Each button shows the card first, and then the find itself.',
    ways: RELICS.filter((x) => x.link).map((x) => ({ label: x.name, note: `From ${x.from.map((id) => entryById[id].name).join(', ')}`, run: ({ G, s }) => { ranks(s, { nature: 5, relics: 5, folk: 5, globe: 5 }); know(s, x.from); forget(s, x.id); s.secrets[x.id] = { clues: 3, open: 1 }; G.openLink(x.id); return () => G.openSecret(x.id); } })) },
  { id: 'riddle', icon: 'letter', title: 'The riddle quest, step by step', at: 'sea', pos: [0.95, 53.03],
    text: 'The Abbot\'s Sea-Clock. Start at the beginning, or jump to a step. The answers are below.',
    ways: [
      { label: 'The start: Dr Bewick\'s story', run: ({ game, s }) => { s.quests.active = []; s.quests.done = []; forget(s, 'seaclock'); game.takeSeek('seaclock'); } },
      { label: '1. Two sisters', run: tale(0, []) }, { label: '2. What hangs with the sisters', run: tale(1, [], (q, { G }) => G.openTaleSearch(q.id)) }, { label: '3. Which harbour?', run: tale(2, ['table', 'worked']) },
      { label: '4. Under Binham Priory', free: true, run: tale(3, ['table', 'worked'], below('stair', {}, {})) },
      { label: '4b. The gate is open: the two ways', free: true, run: tale(3, ['table', 'worked', 'slab', 'painting'], below('fork', { slab: true, painting: true }, { bells: true }, { tunnel: true })) },
      { label: '4c. At the clock, with the key', free: true, run: tale(3, ['table', 'worked', 'slab', 'painting', 'prints', 'key'], below('clock', { slab: true, painting: true, prints: true, key: true }, { bells: true, key: true }, { tunnel: true })) },
      { label: '5. Who should know?', run: tale(4, ['table', 'worked', 'slab', 'painting', 'prints', 'key'], (q, { G }) => G.taleReport('library').run()) }],
    answers: ['The two sisters are the Reculver Towers.', 'At the towers, any of the three ways works. A good roll also gives the note on the back of the lead sheet.', 'The harbour is Blakeney.', 'The bells: right, middle, left, middle, right rope. The holes in the stone are the tune, low, high, middle, high, low.', 'At the fork, go left. The key is under the fiddler\'s hand.', 'At the clock: put the key in the keyhole and turn it, set the moon to day 5 and the sea to 7, and pull the lever.', 'Why 5 and 7: there are five strokes beside the painted moon. The flood is at 3 at new moon and 48 minutes later each day, so four hours later after five days.', 'The last choice has no wrong answer.'] },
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
  { id: 'fight', icon: 'pirate', title: 'Trade and battle, kept simple', at: 'sea', pos: [1.5, 51.6],
    text: 'A pirate can be paid, talked round, outrun or left to the master gunner, who settles the whole fight with one roll.',
    ways: [{ label: 'A pirate comes alongside', run: ({ game, G }) => game.challenged(Object.assign(quietly(G, () => game.spawnNpc(Math.random, { x: 0, z: 0 })), { kind: 'pirate', cls: 'balinger', name: 'Test Rogue', flag: 'black', hostile: true, mood: 'angry', tier: 1, guns: 4, crew: 9, maxCrew: 9, hull: 60, maxHull: 60, villain: null, greeted: false, fought: false, done: false })) }] },
];
function library(tab) { return ({ ui, s }) => { for (const e of ENTRIES) forget(s, e.id); ranks(s, { nature: 1, relics: 2, globe: 2 }); half(s); ui.open(buildingSheet(ui, 'library', tab)); }; }
function half(s) { know(s, ['dover', 'tilbury', 'reculver', 'gull', 'porpoise'], 2); know(s, ['beachy', 'minke', 'brent', 'orford'], 1); know(s, ['puffin', 'goodwin', 'dunwich'], 0); }

const link = (id) => `?review${id ? `=${id}` : ''}`;
export function startReview(ctx, id, way) {
  const { ui, game, bus } = ctx, G = game.G, stop = STOPS.find((x) => x.id === id);
  if (!stop) return ui.open({ kind: 'menu', cls: 'review', icon: 'book', kicker: 'For looking, not for playing', title: 'Gameplay review', closable: false, cancel() {},
    build: () => ({ body: [h('p.note', null, 'Each button opens one part of the game at once, with a made-up captain. Your own saved voyage is not touched.'), h('ul.stops', null, STOPS.map((x) => h('li', null, h('a.btn.wide', { href: link(x.id), data: { k: `rv-${x.id}` } }, icon(x.icon), h('b', null, x.title)))))], foot: h('a.btn.wide', { href: './' }, 'Go to the real game') }) });
  const s = game.newGame({ name: 'Robin Thorne', past: 'fisher' }); s.story.step = 5; s.player.gold = 2000; s.captain.rolls = 1; s.day = 150.5; s.mode = stop.at; Object.assign(s.flags, { letterRead: true, voyages: 3 }); s.settings.hints = false; s.ship.food = s.ship.water = 12; know(s, ['tilbury', 'beachy', 'reculver']); s.pending = [];
  if (stop.pos) Object.assign(s.pos, toWorld(...stop.pos));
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

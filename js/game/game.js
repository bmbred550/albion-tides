/**
 * Albion Tides game rules. Pure logic: no DOM, no three.js.
 * createGame({ bus, rng?, storage? }) returns the API in docs/ARCHITECTURE.md plus the
 * methods the panels need. Each module adds functions to the shared object G.
 */
import { LONDON, WORLDS, chartOf, worldOf, toWorld, fromOld, fromNarrow, fromIndies } from '../core/geo.js';
import { makeRng, clamp, num } from './util.js';
import { SHIPS, UPGRADES } from './data/ships.js';
import { installSantiago } from './santiago.js';
import { installAmsterdam, freshLow, repairLow } from './amsterdam.js';
import { installTowns, repairTowns } from './town.js';
import { installCastle } from './castle.js';
import { installMonsoon, freshMonsoon } from './monsoon.js';
import { freshPacific } from './pacific.js';
import { installWest, freshWest, freshSouth, freshIsthmus, repairWest } from './west.js';
import { GOODS } from './data/goods.js';
import { SIGHTS, LANDINGS, FISHING, WORLD_SIGHTS, WORLD_LANDINGS, WORLD_FISHING } from './data/sights.js';
import { PEOPLE, DEFAULT_LOOK } from './data/people.js';
import { REGIONS, VILLAINS } from './data/seas.js';
import { PERKS, CAREERS, MAX_LEVEL, xpForLevel, TITLES } from './data/careers.js';
import { installEconomy } from './economy.js';
import { installMarket, repairMarket } from './market.js';
import { installQuests } from './quests.js';
import { installVoyage } from './voyage.js';
import { installBattle } from './battle.js';
import { installCity } from './city.js';
import { installExplore } from './explore.js';
import { installNature } from './nature.js';
import { installDice, freshCaptain, repairCaptain } from './dice.js';
import { installScenes } from './scenes.js';
import { installSecrets } from './secrets.js';
import { installDiscoveries, entryById, ENTRIES } from './discoveries.js';
import { installStudies, repairStudies } from './studies.js';
import { installExpeditions, okSeek } from './expeditions.js';
import { installSite } from './site.js';
import { installStrange } from './strange.js';
import { PAST_NOTES } from './data/fields.js';
import { installSpeech, repairSpeech } from './speech.js';
import { installLife, freshLife, repairLife } from './life.js';
import { TUNE } from './data/tuning.js';
import { installCareers, freshService, repairService } from './careers.js';
import { wildById } from './data/wildlife.js';
import { SETS } from './data/lore.js';
import { installHeirs, freshLine, repairLine } from './heirs.js';
import { installParty, freshParty, repairParty } from './party.js';
import { installHonours, freshHonours, repairHonours } from './honours.js';
import { installLands, freshLands, repairLands } from './lands.js';
import { installRivers, repairRivers } from './rivers.js';
import { installHearts, freshHearts, repairHearts } from './hearts.js';
import { installFamily } from './family.js';
import { freshSociety, repairSociety, installSociety } from './society.js';
import { installPatrons, freshPatrons, repairPatrons } from './patrons.js';

export const SAVE_KEY = 'albion-tides-save';
export const SETTINGS_KEY = 'albion-tides-settings';
export const LIVES_KEY = 'albion-tides-lives'; // the last pages of past captains, newest first
export const HONOURS_KEY = 'albion-tides-honours'; // what any captain has ever earned: { id: { name, year } }
export const SAVE_VERSION = 2; // older saves are set aside, see readSave
export const BROKEN_KEY = `${SAVE_KEY}-unread`;
export const FOOD_PER_HAND = TUNE.sea.foodPerHand; // casks for each sailor and day, and the same for water

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function safeStorage(given) {
  const mem = memoryStorage();
  let real = given, works = false;
  try { real ||= globalThis.localStorage; } catch { /* blocked by the browser */ }
  try { real.setItem('albion-tides-test', '1'); real.removeItem('albion-tides-test'); works = true; } catch { /* full, or not allowed */ }
  const attempt = (fn, back) => { try { return real ? fn(real) : back(); } catch { return back(); } };
  return {
    getItem: (k) => attempt((s) => s.getItem(k), () => null) ?? mem.getItem(k),
    /** true when it is really on disk, not only in memory */
    setItem: (k, v) => { mem.setItem(k, v); try { real.setItem(k, v); return (works = true); } catch { return (works = false); } },
    get works() { return works; },
    removeItem: (k) => { mem.removeItem(k); attempt((s) => s.removeItem(k), () => {}); },
  };
}
export function freshState({ name, avatar, shipName } = {}) {
  const p = toWorld(LONDON.lon, LONDON.lat), T = TUNE.start;
  return {
    v: SAVE_VERSION, geo: 4, day: T.hour, mode: 'city', society: freshSociety(T.hour),
    player: { name: String(name || 'Robin Thorne').trim().slice(0, 24) || 'Robin Thorne', avatar: { ...DEFAULT_LOOK, ...(avatar || {}) }, gold: T.gold, fame: 0,
      xp: { adventure: 0, trade: 0, battle: 0 }, lvl: { adventure: 1, trade: 1, battle: 1 }, title: TITLES[0].name, titleIdx: 0 },
    ship: { classId: 'balinger', name: shipName || 'Patient Griselda', hull: 100, sails: 1, crew: T.crew, food: T.food, water: T.water, fatigue: 0, morale: T.morale, cargo: [], upgrades: { sails: 0, hull: 0, guns: 0, hold: 0 } },
    pos: { x: p.x, z: p.z, heading: Math.PI / 2 }, course: null,   // course: where the helmsman was told to sail: { x, z, name, home? }
    captain: freshCaptain(), life: freshLife(), tools: {}, secrets: {},
    // What is known of finds: ident: how well it is understood (0-2), notes: where and when, paid: the share the Library has paid, heard: day of a rumour.
    ident: {}, notes: {}, paid: {}, heard: {},
    discoveries: {}, wild: {}, known: {}, areas: {}, sets: {}, pending: [],
    quests: { active: [], done: [], board: {}, boardDay: -99, tracked: null, serial: 1 },
    story: { step: 0 }, market: {}, bank: { deposit: 0, loan: 0, insured: 0, debt: T.debt, advance: 0 },
    west: freshWest(), south: freshSouth(), monsoon: freshMonsoon(), isthmus: freshIsthmus(), pacific: freshPacific(), antarctic: freshPacific(), low: freshLow(), patrons: freshPatrons(), service: freshService(), honours: freshHonours(), party: freshParty(), hearts: freshHearts(), line: freshLine(), rivers: {}, lands: freshLands(), towns: {}, // towns: what happened in each town of data/towns, by its id (town.js)
    log: [], flags: { voyages: 0, seaSales: 0, wins: 0, luck: 0 }, settings: { sound: 0.7, music: 0.5, quality: 'auto' },
  };
}
/** Fills holes in an older or damaged save; throws when it is beyond repair. */
export function repairState(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== SAVE_VERSION || !raw.player || !raw.ship) throw new Error('unusable save');
  const base = freshState({ name: raw.player.name });
  const merge = (def, val) => {
    if (Array.isArray(def)) return Array.isArray(val) ? val : def;
    if (def && typeof def === 'object') {
      if (!val || typeof val !== 'object' || Array.isArray(val)) return def;
      const out = { ...val };
      for (const k of Object.keys(def)) out[k] = merge(def[k], val[k]);
      return out;
    }
    if (typeof def === 'number') return num(val, def);
    return val === undefined ? def : typeof def === 'string' && typeof val !== 'string' ? def : val;
  };
  const s = merge(base, raw);
  s.v = SAVE_VERSION;
  s.society = repairSociety(raw.society, s.day);
  if (num(raw.geo) < 2) { fromOld(s.pos); if (Number.isFinite(s.course?.x)) fromOld(s.course); }   // until 1.6 every sea lay on a chart of its own
  const move = (f) => { f(s.pos); if (Number.isFinite(s.course?.x)) f(s.course); for (const q of s.quests.active) for (const p of [q?.point, ...(Array.isArray(q?.points) ? q.points : [])]) if (Number.isFinite(p?.x)) f(p); };
  if (num(raw.geo) < 3) move(fromNarrow);
  if (num(raw.geo) < 4) move(fromIndies); s.geo = 4;
  if (!SHIPS[s.ship.classId]) s.ship.classId = 'balinger';
  s.ship.cargo = s.ship.cargo.filter((c) => c && GOODS[c.id] && num(c.qty) > 0).map((c) => ({ id: c.id, qty: Math.floor(c.qty), cost: num(c.cost) }));
  for (const c of Object.keys(CAREERS)) s.player.lvl[c] = clamp(Math.round(num(s.player.lvl[c], 1)), 1, MAX_LEVEL);
  s.player.gold = Math.max(0, Math.round(s.player.gold));
  s.ship.crew = clamp(Math.round(s.ship.crew), 0, SHIPS[s.ship.classId].crewMax);
  s.mode = s.mode === 'sea' ? 'sea' : 'city';
  if (s.discoveries.whales != null) s.wild.minke ??= num(s.discoveries.whales); // whales were once a fixed sight
  for (const id of Object.keys(s.wild)) if (!wildById[id] || !Number.isFinite(s.wild[id])) delete s.wild[id];
  for (const id of Object.keys(s.discoveries)) if (entryById[id]?.kind !== 'sight') delete s.discoveries[id];
  repairCaptain(s.captain, s.player.lvl, !raw.captain); repairMarket(s); repairStudies(s); repairSpeech(s.captain, !raw.captain?.speech); repairLife(s, !raw.life); repairWest(s); repairLow(s); repairTowns(s); repairPatrons(s); repairService(s, !raw.service); repairHonours(s, !raw.honours); repairParty(s); repairHearts(s); repairLine(s); repairRivers(s); repairLands(s, !raw.lands);
  for (const [id, x] of Object.entries(s.secrets)) if (!['secret', 'relic'].includes(entryById[id]?.kind) || !x || typeof x !== 'object') delete s.secrets[id]; else x.clues = clamp(Math.round(num(x.clues)), 0, 3);
  const okQuest = (q) => q && typeof q === 'object' && q.id && q.title && Number.isFinite(q.reward?.gold) && Array.isArray(q.reward.xp) && ({ find: () => SIGHTS.some((x) => x.id === q.sight), deliver: () => GOODS[q.good] && q.qty > 0, survey: () => Array.isArray(q.points) && q.points.every((p) => p && Number.isFinite(p.x)), rescue: () => Number.isFinite(q.point?.x), seek: () => okSeek(q), fish: () => q.count > 0, hunt: () => q.villain ? VILLAINS[q.villain] : REGIONS[q.region] && Number.isFinite(q.target?.lon) }[q.type]?.());
  s.quests.active = s.quests.active.filter(okQuest);
  for (const g of Object.keys(s.quests.board)) s.quests.board[g] = Array.isArray(s.quests.board[g]) ? s.quests.board[g].filter(okQuest) : [];
  oldPages(s, raw);
  s.log = s.log.filter((l) => l && typeof l.text === 'string' && Number.isFinite(l.day));
  s.pending = s.pending.filter((p) => p && typeof p.type === 'string' && (p.type !== 'prize' || Number.isFinite(p.gold)));
  for (const [id, a] of Object.entries(s.areas)) if (!WORLD_SIGHTS.some((x) => x.id === id) || !Number.isFinite(a?.lon) || !Number.isFinite(a?.lat) || !(a.radius > 0)) delete s.areas[id];
  for (const id of Object.keys(s.sets)) if (!SETS.some((x) => x.id === id)) delete s.sets[id];
  s.ship.upgrades = Object.fromEntries(Object.keys(UPGRADES).map((k) => [k, clamp(Math.round(num(s.ship.upgrades[k])), 0, 3)]));
  if (!Number.isFinite(s.course?.x) || !Number.isFinite(s.course?.z)) s.course = null; else s.course.name = String(s.course.name || 'the open sea').slice(0, 60);
  if (typeof s.quests.tracked !== 'string' || /^wild:/.test(s.quests.tracked)) s.quests.tracked = null;
  // A ship that is towed is towed once: only the waiting panel may still know about it.
  if (!s.pending.some((p) => p.type === 'towed')) s.flags.towed = null;
  return s;
}

/** Saves from before there were fields of study: old pages have been read in full, and have taught what they teach now. */
function oldPages(s, raw) {
  const found = (e) => (e.kind === 'sight' ? s.discoveries[e.id] : e.kind === 'wild' ? s.wild[e.id] : s.secrets[e.id]?.found) != null, was = raw.reported || {};
  for (const m of [s.ident, s.notes, s.paid, s.heard]) for (const id of Object.keys(m)) if (!entryById[id]) delete m[id];
  if (raw.captain?.study) return; const study = s.captain.study;
  for (const [f, n] of Object.entries(PAST_NOTES[s.captain.past] || {})) study[f] += n;
  for (const e of ENTRIES) { if (!found(e)) continue; s.ident[e.id] = 2; study[e.field] += e.kind === 'secret' ? TUNE.study.great : TUNE.study.find; if (was[e.id] || was[`${e.kind}:${e.id}`] || (e.id === 'minke' && was.whales)) s.paid[e.id] = 1; }
  delete s.reported;
}

export function createGame({ bus, rng, storage } = {}) {
  bus ||= { on() {}, emit() {} };
  const store = safeStorage(storage);
  const G = {
    bus, public: [], state: null, rng: rng || makeRng(), rt: { battle: null, lastEvent: 0, warned: {}, spawned: {} },
    emit: (n, d) => bus.emit(n, d),
    panel: (p) => bus.emit('panel', p),
    toast: (text, kind = 'info') => bus.emit('toast', { text, kind }),
    sfx: (n) => bus.emit('sfx', n),
    /** A line in the log. With an icon it is also kept for the last page of the captain's life. */
    log(text, icon) { const s = G.state; s.log.unshift({ day: s.day, text }); s.log.length = Math.min(s.log.length, 80); if (icon) G.mark(text, icon); },
    /** Sum of a perk effect over all three careers. */
    fx(key) {
      let v = 0;
      for (const c of Object.keys(CAREERS)) for (let l = 2; l <= G.state.player.lvl[c]; l++) v += PERKS[c][l].fx[key] || 0;
      for (const x of SETS) if (G.state.sets?.[x.id]) v += x.fx[key] || 0;
      return v + G.toolFx(key) + (G.houseFx?.(key) || 0);
    },
    /** A risky action succeeds with chance p, nudged by luck. */
    chance: (p) => clamp(p + G.fx('luck') + G.state.flags.luck + (G.state.flags.blessed > G.state.day ? 0.08 : 0), 0.03, 0.97),
    roll: (p) => G.rng() < G.chance(p),
    addGold(n) { const p = G.state.player; p.gold = Math.max(0, Math.round(p.gold + n)); if (n > 0) G.sfx('coin'); return n; },
    addFame(n) { G.state.player.fame = Math.max(0, Math.round(G.state.player.fame + n)); },
    addXp(career, n) {
      const p = G.state.player; n = Math.round(n);
      if (!(n > 0) || !CAREERS[career]) return;
      p.xp[career] += n;
      while (p.lvl[career] < MAX_LEVEL && p.xp[career] >= xpForLevel(p.lvl[career] + 1)) {
        p.lvl[career]++;
        const perk = PERKS[career][p.lvl[career]];
        const d = { career, level: p.lvl[career], perk: { name: perk.name, text: perk.text }, point: G.levelPoint() };
        G.log(`${CAREERS[career].name} level ${d.level}: ${perk.name}.`);
        bus.emit('levelup', d);
        G.panel({ type: 'levelup', ...d });
      }
    },
    addMorale(n) { const s = G.state.ship; s.morale = clamp(s.morale + n, 0, 100); },
    hurtHull(n) { const s = G.state.ship; s.hull = Math.max(1, s.hull - n); bus.emit('shake', Math.min(1, n / 20)); },
    loseCrew(n) { const s = G.state.ship; const l = Math.min(n, Math.max(0, s.crew - 1)); s.crew -= l; return l; },
    know(id) { if (!G.state.known[id]) { G.state.known[id] = true; return true; } return false; },
    maxLvl: () => Math.max(...Object.values(G.state.player.lvl)),
  };

  G.shipStats = (classId, upgrades) => {
    const s = G.state?.ship || { classId: 'balinger', upgrades: {}, sails: 1, crew: 8, fatigue: 0, morale: 75, name: '' };
    const own = !classId, c = SHIPS[classId || s.classId], u = upgrades || (own ? s.upgrades : {}) || {};
    const up = (k) => u[k] || 0, fx = (k) => (G.state ? G.fx(k) : 0);
    let speed = c.speed * (1 + 0.06 * up('sails') - 0.015 * up('hull') - 0.015 * up('hold')) * (1 + fx('speed'));
    let reload = (c.reload * (1 - 0.05 * up('guns'))) / (1 + fx('reload'));
    let turn = c.turn * (1 + fx('turn'));
    const cargo = Math.round(c.cargo * (1 + 0.12 * up('hold')) * (1 + fx('cargo')));
    if (own && G.state) {
      const hands = clamp(s.crew / (c.crewMin * 1.25), 0.4, 1);
      const load = clamp(G.cargoUsed() / cargo, 0, 1.2);
      speed *= (0.55 + 0.45 * s.sails) * (0.7 + 0.3 * hands) * (1 - 0.1 * load) * (1 - 0.0012 * s.fatigue) * (s.morale > 80 ? 1.03 : s.morale < 25 ? 0.93 : 1);
      reload *= (1.35 - 0.35 * hands) * (1 + 0.0015 * s.fatigue);
      turn *= 1 - 0.1 * load;
    }
    return { classId: classId || s.classId, className: c.name, name: s.name, maxHull: Math.round(c.hull * (1 + 0.14 * up('hull'))), speed, turn, cargo,
      crewMax: c.crewMax, crewMin: c.crewMin, cannons: c.cannons, gunDamage: c.gunDamage * (1 + 0.12 * up('guns')) * (1 + fx('gun')), gunRange: c.gunRange, reload };
  };
  G.cargoUsed = () => { const s = G.state.ship; return s.cargo.reduce((n, c) => n + c.qty, 0) + Math.ceil(s.food) + Math.ceil(s.water); };
  G.cargoFree = () => Math.max(0, G.shipStats().cargo - G.cargoUsed());
  G.have = (id) => G.state.ship.cargo.find((c) => c.id === id)?.qty || 0;
  G.addCargo = (id, qty, cost = 0) => {
    qty = Math.min(Math.floor(qty), G.cargoFree());
    if (qty <= 0) return 0;
    const cargo = G.state.ship.cargo, c = cargo.find((x) => x.id === id);
    if (c) { c.cost = (c.cost * c.qty + cost * qty) / (c.qty + qty); c.qty += qty; } else cargo.push({ id, qty, cost });
    return qty;
  };
  G.takeCargo = (id, qty) => {
    const cargo = G.state.ship.cargo, i = cargo.findIndex((x) => x.id === id);
    if (i < 0) return 0;
    const n = Math.min(cargo[i].qty, qty);
    if ((cargo[i].qty -= n) <= 0) cargo.splice(i, 1);
    return n;
  };
  /** Casks of food (or water) the whole crew uses in a day. */
  G.dailyUse = () => Math.max(1, G.state.ship.crew) * FOOD_PER_HAND * (1 - G.fx('water'));

  let erased = false;
  G.autosave = () => { if (G.playing) api.save(); };
  installStudies(G);
  installSpeech(G);
  installDiscoveries(G);
  installEconomy(G);
  installMarket(G);
  installExplore(G);
  installNature(G);
  installDice(G);
  installLife(G);
  installScenes(G);
  installSecrets(G);
  installQuests(G);
  installExpeditions(G);
  installSite(G); installStrange(G);
  installVoyage(G);
  installRivers(G); installMonsoon(G); installWest(G);
  installBattle(G);
  installCity(G);
  installSantiago(G);   // after installCity and installVoyage: it answers for them abroad
  installAmsterdam(G);
  installTowns(G);      // every other town, from data
  installLands(G);      // after the crossings and the towns: what lies beyond them has to be heard of first
  installCareers(G);    // after everything that it listens to
  installCastle(G);     // whoever asks a stranger what he wants here
  installPatrons(G);    // after the towns: patrons answer for themselves wherever they live
  installParty(G);      // after patrons and governments: they decide who wants to come along
  installHeirs(G);      // after the party: they are the heirs
  installHearts(G);     // after the party: a wife is one of them
  installFamily(G);
  installSociety(G);
  installHonours(G);    // last: it looks at all the others whenever the game saves itself

  let trouble = null; // 'old' | 'unreadable'
  const readSave = () => {
    const raw = store.getItem(SAVE_KEY); if (!raw) return null;
    try { return repairState(JSON.parse(raw)); } catch (e) {
      let v = null; try { v = JSON.parse(raw)?.v; } catch { /* not even JSON */ }
      trouble = v > 0 && v < SAVE_VERSION ? 'old' : 'unreadable';
      if (store.getItem(BROKEN_KEY) !== raw) store.setItem(BROKEN_KEY, raw); // the raw text is kept
      throw e;
    }
  };
  const api = {
    get state() { return G.state; },
    sights: SIGHTS.map((s) => ({ ...s })), get cityFolk() { return PEOPLE.filter((p) => !G.state?.party.gone[p.id]); },
    landings: LANDINGS.map((s) => ({ ...s })), fishing: FISHING.map((s) => ({ ...s })),
    /** Everything that stands on the coasts of one world (WORLDS in core/geo.js), for the sea scene. */
    placesOn: (id) => { const world = WORLDS[id]?.id || 'europe', on = (list) => list.filter((o) => worldOf(o.lon, o.lat).id === world).map((o) => ({ ...o })); return { sights: on(WORLD_SIGHTS), landings: on(WORLD_LANDINGS), fishing: on(WORLD_FISHING) }; },
    /** What the title screen should own up to: null | 'blocked' | 'old' | 'unreadable'. */
    get saveTrouble() { return !store.works ? 'blocked' : trouble; },
    hasSave() { try { return !!readSave(); } catch { return false; } },
    peekSave() { try { const s = readSave(); return s && { ended: s.life.ended, heirs: s.life.ended && !s.life.ended.heir ? s.party.crew.filter((m) => m.id !== s.party.edge?.id).length : 0, name: s.player.name, title: s.player.title, day: s.day, gold: s.player.gold, found: ENTRIES.filter((e) => (e.kind === 'sight' ? s.discoveries[e.id] : e.kind === 'wild' ? s.wild[e.id] : s.secrets[e.id]?.found) != null).length, mode: s.mode }; } catch { return null; } },
    newGame(opts = {}) {
      erased = false; trouble = null; G.playing = true;
      const settings = G.state?.settings;
      G.state = freshState(opts);
      if (opts.past) G.setPast(opts.past); for (const k of opts.points || []) G.spendPoint(k);
      if (settings) G.state.settings = { ...settings };
      G.rt = { battle: null, lastEvent: 0, warned: {}, spawned: {} };
      G.refreshMarket(true); G.refreshBoards(true); G.checkLinks(true);
      api.save();
      return G.state;
    },
    load() {
      let s = null;
      try { s = readSave(); } catch { /* the title screen says so, see saveTrouble */ }
      if (!s) return false;
      G.state = s; G.playing = true;
      G.rt = { battle: null, lastEvent: s.day, warned: {}, spawned: {} };
      G.refreshMarket();
      if (!s.quests.board.adventurers) G.refreshBoards(true);
      G.newSeeks(true); if (!s.west.voyage) G.openCoast(); G.settleLands();
      try { Object.assign(s.settings, JSON.parse(store.getItem(SETTINGS_KEY) || '{}')); } catch { /* keep */ }
      s.ship.hull = clamp(s.ship.hull, 1, G.shipStats().maxHull);
      return true;
    },
    save() { if (G.state && !erased) { try { G.syncSociety(); G.beforeSave?.(); } catch (e) { console.warn('Achievements could not be checked:', e); /* the voyage is kept all the same */ } try { return store.setItem(SAVE_KEY, JSON.stringify(G.state)); } catch { /* cannot be written */ } } return false; },
    /** The last pages of the captains who came before, newest first. */
    pastLives() { try { const l = JSON.parse(store.getItem(LIVES_KEY) || '[]'); return Array.isArray(l) ? l.filter((x) => x?.name && Array.isArray(x.stats) && Array.isArray(x.years)) : []; } catch { return []; } },
    /** Takes one past captain off that list by id, or all of them without one. What they achieved is kept elsewhere and stays. */
    forgetLives(id = null) { try { const left = id === null ? [] : api.pastLives().filter((x) => x.id !== id); if (left.length) store.setItem(LIVES_KEY, JSON.stringify(left)); else store.removeItem(LIVES_KEY); } catch { /* blocked */ } return api.pastLives(); },
    /** Also stops the page from saving the old game again on its way out. */
    deleteSave() { store.removeItem(SAVE_KEY); erased = true; },
    ships: SHIPS, upgrades: UPGRADES, goods: GOODS,
    G, // internals, for tests and panels
  };
  G.keepLife = (life) => { try { store.setItem(LIVES_KEY, JSON.stringify([life, ...api.pastLives().filter((x) => x.id !== life.id)].slice(0, 12))); } catch { /* full */ } };
  G.everEarned = () => { try { const o = JSON.parse(store.getItem(HONOURS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
  G.keepHonours = (list, name, year) => { const o = G.everEarned(); for (const x of list) o[x.id] ||= { name, year }; try { store.setItem(HONOURS_KEY, JSON.stringify(o)); } catch { /* full */ } };
  for (const k of G.public) api[k] = (...a) => G[k](...a);
  // state is never null: the saved game if there is one, else an unsaved fresh one.
  if (!(api.hasSave() && api.load())) { G.state = freshState(); G.refreshMarket(true); G.refreshBoards(true); }
  try { Object.assign(G.state.settings, JSON.parse(store.getItem(SETTINGS_KEY) || '{}')); } catch { /* defaults */ }
  G.playing = false;
  G.setSetting = (k, v) => { G.state.settings[k] = v; try { store.setItem(SETTINGS_KEY, JSON.stringify(G.state.settings)); } catch { /* full */ } };
  return api;
}

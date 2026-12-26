/**
 * Achievements and the honours that they give (data/honours.js). No DOM.
 * Everything is looked at whenever the game saves itself: after every find, deal, fight, crossing and landfall. Nothing here changes the game.
 * state.honours = { won: { id: day }, worn: the one that is worn or null, saved: times back from the edge of death, sling: 1 when Sorley was beaten from a balinger,
 *   trail: the way since London. { at: longitude, counted on past 180, so that whoever comes home round the world is a whole turn off; null: begin again where she lies,
 *            left: day of the last time in London, small: 1 as long as she has been a hoy or a balinger, laps, best: days of the fastest lap, barges: laps in so small a ship },
 *   line: [ids] that captains before this one earned on the same ship: an heir does not earn them again (heirs.js) }
 * What any captain has ever earned is kept beside the past lives: { id: { name, year } }.
 */
import { HONOURS, honourById } from './data/honours.js';
import { NATIONS, NATION_IDS } from './data/nations.js';
import { PROFESSIONS, PROFESSION_IDS } from './data/professions.js';
import { PATRONS } from './data/patrons.js';
import { VILLAINS } from './data/seas.js';
import { MAX_LEVEL } from './data/careers.js';
import { TUNE } from './data/tuning.js';
import { MASTERY } from './studies.js';
import { ENTRIES } from './discoveries.js';
import { dateOf, MONTHS } from './calendar.js';
import { LONDON, WORLDS, harbourById, toGeo, worldAt } from '../core/geo.js';
import { HEADS } from '../core/rivers.js';
import { num } from './util.js';

const N = TUNE.honours, WONDERS = ['colossus', 'mausoleum', 'ephesus', 'olympia', 'alexlight', 'pyramids', 'babylon'], SMALL = ['balinger', 'hoy'], HARBOURS = Object.keys(harbourById), GUILDS = PROFESSION_IDS.filter((id) => !PROFESSIONS[id].nation), GREAT = PROFESSION_IDS.filter((id) => PROFESSIONS[id].great), NOBLES = PATRONS.filter((p) => p.side === 'noble');
const freshTrail = () => ({ at: null, left: null, small: 0, laps: 0, best: null, barges: 0 });
export const freshHonours = () => ({ won: {}, worn: null, saved: 0, sling: 0, trail: freshTrail(), line: [] });
/** old: the save is from before there were honours. */
export function repairHonours(s, old) {
  const o = s.honours, t = o.trail; for (const id of Object.keys(o.won)) if (!honourById[id] || !Number.isFinite(o.won[id])) delete o.won[id];
  if (o.won[o.worn] == null) o.worn = null; o.line = (Array.isArray(o.line) ? o.line : []).filter((id) => honourById[id]); if (old) o.saved = s.life.scars.length;
  for (const k of ['at', 'left', 'best']) if (!Number.isFinite(t[k])) t[k] = null; for (const k of ['laps', 'barges']) t[k] = Math.max(0, Math.round(num(t[k])));
}

export function installHonours(G) {
  G.public.push('honours', 'wearHonour', 'honourTitle');
  const S = () => G.state, H = () => G.state.honours, part = (list, ok) => [list.filter(ok).length, list.length], found = (list) => part(list, (e) => G.isFound(e.id));
  const ashore = (id) => id === 'london' || !!(id === 'amsterdam' ? S().low.ashore : id === 'santiago' ? S().west.ashore : S().towns[id]?.ashore);

  // ---- once round ---------------------------------------------------------------------------
  function track() {
    const s = S(), t = H().trail, world = worldAt(s.pos.x).id, home = s.mode === 'city' && G.port() === 'london'; if (world === 'antarctica') return;   // a walk round the pole is not a voyage round the world
    let lon = home ? LONDON.lon : toGeo(s.pos.x, s.pos.z).lon; lon = ((lon + 540) % 360) - 180;
    if (t.at == null) { t.at = lon; t.left = null; } else { const d = ((lon - t.at) % 360 + 540) % 360 - 180; t.at += d; }
    const small = SMALL.includes(s.ship.classId); if (!small) t.small = 0; if (!home) return;
    if (Math.abs(t.at - lon) > 180) { t.laps++; if (t.left != null) { t.best = Math.min(t.best ?? Infinity, s.day - t.left); if (t.small) t.barges++; } }
    t.at = lon; t.left = s.day; t.small = small ? 1 : 0;
  }
  const towElse = G.towHome; G.towHome = (...a) => { H().trail.at = null; const r = towElse(...a); H().trail.at = null; return r; };   // being fetched home is not sailing
  G.cheatedDeath = () => { H().saved++; };

  // ---- the facts, and what follows from them --------------------------------------------------
  function facts() {
    const s = S(), v = s.service, h = s.patrons.house, c = G.company(), t = H().trail, crowned = GREAT.filter((id) => v.crowned[id] != null).map((id) => PROFESSIONS[id].nation);
    return { trail: t, maps: G.mapsSeen().length, allMaps: Object.keys(WORLDS).length, day: s.day, harbours: part(HARBOURS, ashore), rivers: part(HEADS, (id) => s.rivers[id] != null), wonders: found(ENTRIES.filter((e) => WONDERS.includes(e.id))), riddles: found(ENTRIES.filter((e) => e.stars === 5)), creatures: found(ENTRIES.filter((e) => e.kind === 'wild')), pages: found(ENTRIES),
      strange: s.flags.strange != null, tongues: G.languages().filter((l) => l.level >= N.fluent).length, studies: part(G.studies(), (x) => x.rank >= MASTERY), levels: part(Object.values(s.player.lvl), (n) => n >= MAX_LEVEL), professions: part(GUILDS, (id) => v.mastered[id] != null),
      nobles: part(NOBLES, (p) => G.isHonoured(p.id)), dynasty: !!(h?.barony && h.seat && h.kin.length >= 3), friends: part(NATION_IDS, (n) => G.trust(n).n >= N.trust), turncoat: crowned.some((a) => crowned.some((b) => NATIONS[a].rivals.includes(b))),
      tycoon: !!c && c.rank >= 3 && c.stake >= 0.999, gold: Math.floor(s.player.gold + s.bank.deposit), villains: part(Object.keys(VILLAINS), (id) => s.flags[`beat_${id}`]), sling: !!H().sling, fame: s.player.fame, wins: s.flags.wins - s.line.base.wins, saved: H().saved, age: G.age(), won: Object.keys(H().won).filter((id) => id !== 'dozen').length };
  }
  const earned = (x, f) => (x.by == null || f.day <= x.by) && (x.of ? x.of(f)[0] >= x.of(f)[1] : x.is(f));
  /** Looks whether anything has been earned. quiet: at the very end, when nobody can be told any more. */
  G.checkHonours = (quiet = false) => {
    const s = S(), o = H(); if (s.life.ended) return []; track(); const news = [], f = facts();
    for (const x of HONOURS) if (o.won[x.id] == null && !o.line?.includes(x.id) && earned(x, f)) { f.won++; o.won[x.id] = Math.floor(s.day); o.worn = x.id; news.push(x); G.log(`Earned an honour: ${x.title}.`, 'fame'); }
    if (news.length) { G.keepHonours(news, s.player.name, dateOf(s.day).year); if (!quiet) G.emit('honour', { list: news.map(({ id, name, title, icon }) => ({ id, name, title, icon })) }); } return news;
  };
  G.beforeSave = () => { if (G.playing) G.checkHonours(); };   // every save, also those of the menu, a new scene and the test captain
  // The last page must not miss what came true on the last day.
  const recordElse = G.lifeRecord; G.lifeRecord = (...a) => { G.checkHonours(true); const r = recordElse(...a), o = H(), day = (d) => { const t = dateOf(d); return `${t.d} ${MONTHS[t.month]} ${t.year}`; };
    const list = HONOURS.filter((x) => o.won[x.id] != null).sort((a, b) => b.grade - a.grade || o.won[a.id] - o.won[b.id]).map((x) => ({ id: x.id, name: x.name, title: x.title, icon: x.icon, grade: x.grade, date: day(o.won[x.id]) })); return { ...r, honours: list, honour: G.honourTitle() }; };

  // ---- for the screens ------------------------------------------------------------------------
  /** The title that is worn, or ''. */
  G.honourTitle = () => honourById[H().worn]?.title || '';
  /** Puts on an honour that has been earned, or takes it off again. */
  G.wearHonour = (id) => { const o = H(); if (id != null && o.won[id] == null) return { ok: false }; o.worn = id == null || o.worn === id ? null : id; G.autosave(); return { ok: true }; };
  /** Every achievement: { id, name, goal, title, icon, grade, day: when it was earned or null, worn, late: its time is over, part: [done, all] or null, before: { name, year } of an earlier captain }. */
  G.honours = () => {
    const f = facts(), o = H(), ever = G.everEarned();
    return HONOURS.map((x) => { const day = o.won[x.id] ?? null, before = ever[x.id] || null; return { id: x.id, name: x.name, title: x.title, icon: x.icon, grade: x.grade, goal: day == null && !before && x.secret ? x.secret : x.goal, day, worn: o.worn === x.id, late: day == null && x.by != null && f.day > x.by, part: day == null && x.of ? x.of(f) : null, before }; });
  };
}

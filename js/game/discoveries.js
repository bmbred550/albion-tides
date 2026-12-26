/**
 * One register of everything that can be discovered, whatever its kind, and the three things built on it:
 *   needs   one language of conditions for finds, quests, tools, ships and choices: G.meets({ found, any, count, study, skill, tool, scene, lvl, fame })
 *   links   linked finds and sealed letters open by themselves when their needs are met: G.checkLinks()
 *   names   what the captain makes of a thing: G.tierOf(id) 0 seen, 1 half known, 2 rightly known. It decides the name and the text of
 *           the page (G.describe), what the Library pays, and whether the page is good enough for what follows from it (needs.found)
 *   stars   how hard it is, 1 to 5 (data/stars.js): what a page takes besides its own field. G.starsOf(id) is null until it is found or a letter speaks of it
 * To add a kind of discovery, add a line to KINDS.
 */
import { JOURNAL } from './data/west.js';
import { CHARTS, chartOf, toWorld } from '../core/geo.js';
import { WORLD_SIGHTS } from './data/sights.js';
import { WILDLIFE } from './data/wildlife.js';
import { SECRETS } from './data/secrets.js';
import { RELICS } from './data/relics.js';
import { sightCat, sortOf, CATEGORIES, SORTS } from './data/catalog.js';
import { NAMES, NAMELESS, LOOKS, LOOK_SAYS, TIERS } from './data/names.js';
import { STARS } from './data/stars.js';
import { FIELDS } from './data/fields.js';
import { SKILLS } from './data/skills.js';
import { CAREERS } from './data/careers.js';
import { GIFTS } from './data/gifts.js';
import { TOOLS } from './data/workshop.js';
import { adventureById } from './data/adventures.js';
import { regionAt, REGIONS } from './data/seas.js';
import { TUNE } from './data/tuning.js';
import { clamp, pick } from './util.js';

const KINDS = {
  sight: { list: WORLD_SIGHTS, cat: sightCat, day: (s, id) => s.discoveries[id] },
  wild: { list: WILDLIFE, cat: () => 'living', day: (s, id) => s.wild[id] },
  secret: { list: SECRETS, cat: () => 'wonders', day: (s, id) => s.secrets[id]?.found },
  relic: { list: RELICS, cat: (x) => x.cat, day: (s, id) => s.secrets[id]?.found },
};
/** { id, kind, cat (where it belongs), sorted (what it is), field, name, def } for every discovery in the game. */
export const ENTRIES = Object.entries(KINDS).flatMap(([kind, K]) => K.list.map((def) => ({ id: def.id, kind, cat: K.cat(def), sorted: sortOf(def), field: NAMES[def.id].field, name: def.name, stars: STARS[def.id][0], def })));
export const entryById = Object.fromEntries(ENTRIES.map((e) => [e.id, e]));
/** On the other side of the ocean: a page of the New World, or a creature that lives only there. */
export const farAway = (e) => !!CATEGORIES[e.cat]?.far || (e.kind === 'wild' && e.def.haunts.every((h) => chartOf(h.lon, h.lat).far));
/** Which far waters it belongs to, 'indies', 'africa', 'zanj' or 'india', or null at home. */
export const sideOf = (e) => (!farAway(e) ? null : CATEGORIES[e.cat]?.far ? CATEGORIES[e.cat].side || 'indies' : chartOf(e.def.haunts[0].lon, e.def.haunts[0].lat).id);
const low = (t) => t.replace(/^(The|A|An) /, (m) => m.toLowerCase());

export function installDiscoveries(G) {
  G.public.push('isFound', 'countFound', 'total', 'meets', 'rutter', 'entry', 'nameOf', 'tierOf', 'describe', 'nameNeed', 'askName', 'namePrice', 'unreported', 'starsOf');
  const S = () => G.state;
  G.foundOn = (id) => { const e = entryById[id]; return e ? KINDS[e.kind].day(S(), id) ?? null : null; };
  G.isFound = (id) => G.foundOn(id) != null;
  /** Where the Rutter keeps it. A sealed page, or one that others lead to, gives nothing away until it is found. */
  G.sortNow = (e) => ((e.kind === 'secret' || e.kind === 'relic') && !G.isFound(e.id) ? 'sealed' : e.sorted);
  /** key: one of SORTS or CATEGORIES, or nothing for everything. */
  const under = (e, key) => !key || (SORTS[key] ? G.sortNow(e) === key : e.cat === key);
  G.countFound = (key) => ENTRIES.reduce((n, e) => n + (under(e, key) && G.isFound(e.id) ? 1 : 0), 0);
  /** Pages that nobody has heard of yet are not counted and not shown: the New World, Africa and India, each until its chapter opens. */
  const heardOf = (side) => side == null || G.landKnown(CHARTS[side].world.id);
  const listed = (e) => heardOf(sideOf(e)) || G.isFound(e.id);
  G.total = (key) => ENTRIES.reduce((n, e) => n + (under(e, key) && listed(e) ? 1 : 0), 0);

  // ---- needs --------------------------------------------------------------------------
  /** Has the player heard of it by name? */
  const named = (e) => G.isFound(e.id) || (e.kind === 'sight' && (S().known[e.id] || S().areas[e.id]));
  const NEED = {
    /** ids, or [id, tier]: a page counts only when it is understood well enough, half known (1) unless it says otherwise. */
    found: (ids) => ids.map((x) => { const [id, tier] = [].concat(x, 1), e = entryById[id], has = G.isFound(id), ok = has && G.tierOf(id) >= tier; return { ok, icon: 'book', id, shallow: has && !ok, text: named(e) ? `${G.nameOf(id)}${has && !ok ? ': you have seen it, but you do not understand it yet' : ''}` : `A blank page: ${CATEGORIES[e.cat].far && JOURNAL[sideOf(e)] === 'west' ? 'the New World' : CATEGORIES[e.cat].name.toLowerCase()}` }; }),
    any: (ids) => [{ ok: ids.some(G.isFound), icon: 'book', text: 'One of several pages' }],
    count: (n) => [{ ok: G.countFound() >= n, icon: 'journal', text: `${n} discoveries` }],
    study: (o) => Object.entries(o).map(([f, n]) => ({ ok: G.study(f).rank >= n, icon: FIELDS[f].icon, text: `${FIELDS[f].name} ${n}` })),
    speech: (o) => Object.entries(o).map(([k, n]) => { const l = G.language(k); return { ok: l.total >= n, icon: 'speech', text: `${l.name}${l.helper && l.total >= n ? `, by ${l.helper}` : ''}` }; }),
    skill: (o) => Object.entries(o).map(([k, n]) => ({ ok: G.skill(k).total >= n, icon: SKILLS[k].icon, text: `${SKILLS[k].name} ${n}` })),
    tool: (ids) => ids.map((t) => ({ ok: G.hasTool(t), icon: TOOLS[t].icon, text: TOOLS[t].name })),
    gift: (ids) => ids.map((t) => ({ ok: G.hasTool(t), icon: GIFTS[t].icon, text: GIFTS[t].name })),
    scene: (ids) => ids.map((a) => ({ ok: S().captain.scenes[a] != null, icon: 'spade', text: `An adventure ashore${S().captain.scenes[a] != null ? `: ${low(adventureById[a].title)}` : ''}` })),
    lvl: (o) => Object.entries(o).map(([c, n]) => ({ ok: S().player.lvl[c] >= n, icon: c, text: `${CAREERS[c].name} level ${n}` })),
    fame: (n) => [{ ok: S().player.fame >= n, icon: 'fame', text: `${n} fame` }],
    /** A thing that has not happened yet: days since the first of April 1588. */
    since: (n) => [{ ok: S().day >= n, icon: 'sun', text: 'News that has not come yet' }],
    mate: (id) => [{ ok: !!G.standIn(id), icon: 'crew', text: 'The right shipmate' }],
    past: (id) => [{ ok: S().captain.past === id, icon: 'crew', text: 'The right past' }],
    quest: (id) => [{ ok: S().quests.done.includes(`seek:${id}`), icon: 'letter', text: 'A quest' }],
  };
  /** { ok, list: [{ ok, icon, text }] }. An unknown word is a mistake in the data, and the tests say so. */
  G.meets = (needs = {}) => { const list = Object.entries(needs || {}).flatMap(([k, v]) => NEED[k](v)); return { ok: list.every((x) => x.ok), list }; };
  G.needWords = () => Object.keys(NEED);
  /** What opened a choice, for its tag: 'Natural history 3'. null when there was nothing to open. */
  G.openedBy = (needs) => (needs ? G.meets(needs).list.map((n) => n.text).join(', ') : null);

  // ---- what the captain makes of it ---------------------------------------------------------
  const less = (N) => (N.folk ? Math.min(N.folk.less, G.study('folk').rank) : 0);
  const knows = (f) => G.study(f).rank + G.toolDice(f, true);
  /** What the page takes besides its field, to be fully understood: earlier pages, a second study. */
  const besides = (id) => G.meets(STARS[id][1]);
  /** As far as looking closer and asking people can bring it: they do not stand in for an earlier page. */
  const cap = (id) => (besides(id).ok ? 2 : 1);
  G.starsOf = (id) => (G.isFound(id) || S().quests.active.some((q) => q.type === 'seek' && G.seekFind(q) === id) ? entryById[id].stars : null);
  /** What it takes to know more: { field, name, rank, now, folk, also } or null when there is nothing more to know. also: what else is missing. */
  G.nameNeed = (id, tier = G.tierOf(id)) => { const N = NAMES[id]; return tier >= 2 ? null : { field: N.field, name: FIELDS[N.field].name, icon: FIELDS[N.field].icon, rank: Math.max(0, N.at[tier] - less(N)), now: knows(N.field), folk: !!N.folk && less(N) < N.folk.less, also: tier === 1 ? besides(id).list.filter((n) => !n.ok) : [] }; };
  /** How much the captain would know of it at sight. */
  const judge = (id) => { let t = 0; while (t < 2 && knows(NAMES[id].field) >= G.nameNeed(id, t).rank) t++; return Math.min(t, cap(id)); };
  G.tierOf = (id) => Math.max(S().ident[id] ?? 0, G.isFound(id) ? 0 : judge(id));
  const face = (id, tier) => { const e = entryById[id], [name, text] = tier >= 2 ? [e.name, e.def.short] : NAMES[id][tier ? 'kind' : 'seen']; return { name: name || e.name, text: text || e.def.short }; };
  G.nameOf = (id) => (entryById[id] ? face(id, G.tierOf(id)).name : '');
  /** Everything a page may show, and nothing that the captain does not know. */
  G.describe = (id, tier = G.tierOf(id)) => { const e = entryById[id], full = tier >= 2, w = TIERS[e.cat === 'living' ? 'living' : 'other']; return { id, kind: e.kind, cat: e.cat, field: e.field, ...face(id, tier), sort: full ? e.def.kind || SORTS[e.sorted].name : w[tier], lore: full ? e.def.lore : null, when: full ? e.def.when || (e.def.fits ? `Seen ${e.def.fits}` : null) : null, tier, stars: G.starsOf(id), need: G.nameNeed(id, tier) }; };
  /** Keeps the best that has been known of a found thing. */
  const setTier = (id, tier) => { const s = S(), was = s.ident[id] ?? 0; s.ident[id] = clamp(Math.max(was, tier), 0, 2); if (s.ident[id] > was) G.questEvent('named', id); return s.ident[id]; };
  /** After learning something: old drawings may suddenly make sense. */
  G.checkNames = () => {
    for (const e of ENTRIES) { if (!G.isFound(e.id)) continue; const was = G.nameOf(e.id), t = judge(e.id); if (t <= G.tierOf(e.id)) continue; setTier(e.id, t); const now = G.nameOf(e.id);
      G.toast(was === now ? `You read your page on ${low(now)} again, and ${t >= 2 ? 'now it all makes sense' : 'see more in it than before'}.` : `You look again at "${was}". Now you know better: ${now}.`, 'good'); G.log(was === now ? `Understood more of ${low(now)}.` : `Named an old drawing: ${now}.`); }
  };
  G.namePrice = (id) => { const N = NAMES[id], T = TUNE.study.namer, t = G.tierOf(id); return t < 2 && N.at[1] <= T.rank && cap(id) === 2 ? T.gold * N.at[1] + 10 : null; };
  /** Dr Bewick explains a page, for a fee. */
  G.askName = (id) => { const c = G.isFound(id) ? G.namePrice(id) : null; if (c == null) return { ok: false, msg: 'He turns the page round, and round again, and shakes his head.' }; if (S().player.gold < c) return { ok: false, msg: 'Dr Bewick has expenses, Captain.' }; G.addGold(-c); setTier(id, 2); G.log(`Dr Bewick explained ${low(entryById[id].name)}.`); G.checkLinks(); return { ok: true, name: entryById[id].name }; };

  // ---- the page of a new find ---------------------------------------------------------------
  /** Ways to understand it better while it is in front of you: the eye that knows, and the people who tell stories. One try for each find. */
  const looks = (id, card, again) => {
    const e = entryById[id], N = NAMES[id], L = LOOKS[e.cat], tier = G.tierOf(id); if (tier >= cap(id) || !L || e.kind === 'secret' || e.kind === 'relic') return [];
    const gap = Math.max(1, G.nameNeed(id, tier).rank - knows(N.field)), eye = { skill: L.look.skill, study: N.field, dc: Math.min(19, 10 + 2 * gap), past: L.look.past, mate: L.look.mate };
    const ear = N.folk && { skill: L.folk.skill, study: 'folk', speech: e.cat === 'living' ? null : G.speechOf(e.def), dc: 15 - N.folk.less, past: L.folk.past, mate: L.folk.mate };
    const go = (o, check, win, lose) => ({ label: o.label, hint: o.hint, check: G.odds(check), run: () => G.attempt({ title: o.label, icon: L.icon, check, settle: (r) => { if (r.ok) setTier(id, Math.min(cap(id), tier + (r.crit ? 2 : 1))); return { text: r.ok ? win : G.oneOf(lose), label: r.ok ? 'Write it down' : 'Leave it at that', then: () => again(r.ok) }; } }) });
    return [go(L.look, eye, LOOK_SAYS.win[e.cat], LOOK_SAYS.lose[e.cat]), ...(ear ? [go(L.folk, ear, N.folk.say, LOOK_SAYS.nofolk)] : [])];
  };
  /** Shows the page. more: { lead, set, extra, fame, xp, quick }. */
  G.pageCard = (id, more = {}, state = 'new') => {
    const e = entryById[id], d = G.describe(id), end = () => { G.checkNames(); G.checkLinks(); }, again = (ok) => (ok ? G.pageCard(id, {}, 'known') : end());
    const list = state === 'new' ? looks(id, more, again) : [];
    G.panel({ type: 'discovery', id, state, kind: e.kind, sight: { ...e.def, name: d.name, short: d.text, lore: d.lore, kind: d.sort, when: d.when }, page: d, ask: LOOKS[e.cat]?.ask, looks: list, quick: more.quick && !list.length, lead: more.lead || null, set: more.set || (state === 'new' && e.kind !== 'sight' ? G.setStep(id) : null), extra: more.extra || [], note: d.tier ? null : pick(G.rng, NAMELESS),
      reward: { fame: more.fame || 0, xp: more.xp || 0, report: G.duePay(id), full: G.fullPay(id) }, count: G.countFound(e.sorted), total: G.total(e.sorted), sorted: SORTS[e.sorted].name, done: end });
  };
  /** What the Library gives for a page depends on how much is in it. The rest is paid when you understand more. */
  G.fullPay = (id) => { const e = entryById[id]; return Math.round((e.kind === 'sight' ? TUNE.find[e.def.rank].gold : e.def.pay) * TUNE.stars.pay[e.stars] * (1 + G.fx('reward'))); };
  G.duePay = (id) => Math.max(0, Math.round(G.fullPay(id) * (TUNE.study.paid[G.tierOf(id)] - (S().paid[id] || 0))));
  G.unreported = () => ENTRIES.filter((e) => G.isFound(e.id) && G.duePay(e.id) > 0).map((e) => ({ ...e.def, id: e.id, name: G.nameOf(e.id), pay: G.duePay(e.id), again: !!S().paid[e.id] }));
  G.markPaid = (id) => { S().paid[id] = TUNE.study.paid[G.tierOf(id)]; };

  // ---- after any find -------------------------------------------------------------------------
  /** One hook for every kind: field notes, learning, quests. Call it when the find is in the state, and G.pageCard after it. boost: the way it was found taught something. */
  G.onFound = (id, boost = 0) => {
    const s = S(), e = entryById[id], w = G.rt.wx;
    s.notes[id] = { day: s.day, sky: w?.weather || null, sea: e.def.quest || !s.pos ? null : REGIONS[regionAt(s.pos.x, s.pos.z)].name };
    if (s.quests.tracked === `secret:${id}`) s.quests.tracked = null;
    s.ident[id] = 0; G.learn(NAMES[id].field, e.kind === 'secret' || e.kind === 'relic' ? TUNE.study.great : TUNE.study.find, true);
    s.ident[id] = clamp(judge(id) + boost, 0, Math.max(judge(id), cap(id))); G.questEvent('found', id);
  };
  /** Opens whatever has just become possible: linked finds with a card, sealed letters with a word. */
  G.checkLinks = (quiet) => {
    const s = S(), out = [];
    for (const x of RELICS) { if (x.quest) continue; const q = s.secrets[x.id]; if (q?.open != null || q?.found != null || !G.meets(x.needs).ok) continue; s.secrets[x.id] = { ...q, clues: Math.max(2, q?.clues || 0), open: s.day }; out.push(x.id); G.log(`Pages that belong together: ${x.from.map(G.nameOf).join(', ')}.`); if (!quiet) G.openLink(x.id); }
    G.newSeeks?.(quiet); return out;
  };
  G.openLink = (id) => {
    const x = entryById[id].def, done = G.pend({ type: 'link', id });
    G.panel({ type: 'link', pic: `link-${id}`, title: x.from.length > 1 ? 'Pages that belong together' : 'A page with something behind it', from: x.from, text: x.link, clue: x.clues[1], choices: [
      { label: 'Follow it', icon: 'pin', run() { done(); G.track(`secret:${id}`); } }, { label: 'Keep it for later', hint: 'It is in your Rutter', cancel: true, quiet: true, run: done }] });
  };

  // ---- the Rutter ---------------------------------------------------------------------------------
  /** What the book knows of one entry. status: found | lead (its name is known) | clue | rumour | blank */
  G.entry = (id) => {
    const e = entryById[id], s = S(), day = G.foundOn(id), base = { id, kind: e.kind, cat: e.cat, sorted: G.sortNow(e), field: e.field, stars: G.starsOf(id), def: e.def, found: day, note: s.notes[id] || null };
    const links = RELICS.filter((x) => x.from?.includes(id));
    if (day != null) return { ...base, status: 'found', ...G.describe(id), kind: e.kind, opens: links.filter((x) => s.secrets[x.id]?.open != null).map((x) => x.id), // `nags`: something would follow from this page, if it were understood
      nags: links.some((x) => s.secrets[x.id]?.open == null && s.secrets[x.id]?.found == null && G.meets({ found: x.needs.found }).list.some((n) => n.id === id && n.shallow)) };
    if (e.kind === 'sight') return s.known[id] || s.areas[id] ? { ...base, status: 'lead', name: e.name, text: e.def.hint, track: s.areas[id] ? `area:${id}` : null } : { ...base, status: 'blank' };
    if (e.kind === 'wild') return s.heard[id] != null ? { ...base, status: 'rumour', text: e.def.rumour } : { ...base, status: 'blank' };
    const q = s.secrets[id], n = Math.min(q?.clues || 0, TUNE.hidden.clues);
    if (e.kind === 'relic' && q?.open == null) return { ...base, status: 'blank' };
    return n ? { ...base, status: 'clue', clues: e.def.clues.slice(0, n), left: TUNE.hidden.clues - n, track: n >= 2 ? `secret:${id}` : null } : { ...base, status: 'blank' };
  };
  const ORDER = { found: 0, clue: 1, lead: 2, rumour: 3, blank: 4 };
  G.rutter = (key = null) => ENTRIES.filter((e) => under(e, key) && listed(e)).map((e) => G.entry(e.id)).sort((a, b) => ORDER[a.status] - ORDER[b.status] || (b.found ?? 0) - (a.found ?? 0));
  /** What people say about a creature that you have not seen. Those that are about now are talked of first. */
  G.hearsay = () => {
    const s = S(), now = new Set(G.wildNow().map((w) => w.id)), told = (w) => { const side = sideOf(entryById[w.id]); return G.abroad?.() ? side === G.chart().id : heardOf(side); }, list = WILDLIFE.filter((w) => s.wild[w.id] == null && s.heard[w.id] == null && told(w)); if (!list.length) return null;
    const soon = list.filter((w) => now.has(w.id)), w = pick(G.rng, soon.length ? soon : list); s.heard[w.id] = s.day; return w.rumour;
  };
  /** Distance by water, for sorting. */
  G.entryPlace = (id) => { const d = entryById[id].def; return Number.isFinite(d.lon) ? toWorld(d.lon, d.lat) : null; };
}

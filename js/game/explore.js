/**
 * Exploring: search areas, warmer and colder, leads from one sight to the next, named sets,
 * diversions, and "Where next?". Search areas live in state.areas[sightId] = { lon, lat, radius, src }.
 * state.quests.tracked is the followed goal: a commission id, 'area:<sight>', 'trade:<region>:<good>', or null for the story.
 */
import { LONDON, SANTIAGO, AMSTERDAM, chartAt, chartOf, worldAt, worldBox, toWorld, toGeo, harbourById } from '../core/geo.js';
import { seaRoad, sameSea } from './roads.js';
import { LOW_IDS } from './data/holland.js';
import { shoreDist } from '../world/coast.js';
import { SIGHTS, WORLD_SIGHTS } from './data/sights.js';
import { LEADS, SETS, SET_BONUS, setOf } from './data/lore.js';
import { DIVERSIONS } from './data/diversions.js';
import { STORY } from './data/story.js';
import { GOODS } from './data/goods.js';
import { REGIONS, VILLAINS, PIRATE_TIERS, regionAt, isHome } from './data/seas.js';
import { SHIPS } from './data/ships.js';
import { TUNE } from './data/tuning.js';
import { clamp, pick, rand } from './util.js';

const CRUISE = TUNE.sea.cruise, REAL_DAY = TUNE.day.sea;
const byId = Object.fromEntries(WORLD_SIGHTS.map((s) => [s.id, s]));
const low = (t) => t.replace(/^The /, 'the ');
const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const bearingWord = (dx, dz) => POINTS[Math.round(((Math.atan2(dx, -dz) + 6.2832) % 6.2832) / 0.7854) % 8];

// Sailing routes out of the Thames, used to estimate distances round the coast.
const LINE = {
  south: [[0.05, 51.5], [1.5, 51.44], [1.5, 51.08], [0.2, 50.64], [-1.3, 50.45], [-2.45, 50.38], [-5.2, 49.85], [-5.95, 50.05], [-4.9, 51.1], [-5.6, 51.8], [-4.95, 53.2], [-4.95, 54.1], [-5.45, 54.7], [-6.4, 55.35]],
  north: [[0.05, 51.5], [1.5, 51.55], [1.95, 52.4], [1.4, 53.2], [0.2, 54.1], [-0.6, 54.65], [-1.3, 55.5], [-2.4, 56.12]],
  east: [[0.05, 51.5], [1.5, 51.55], [2.9, 52.1], [4.3, 52.75], [4.6, 52.98], [5.0, 53.0], [5.25, 52.75], [5.1, 52.42], [4.905, 52.396]],
  zeeland: [[0.05, 51.5], [1.5, 51.44], [3.2, 51.62]],
};
const ROUTE = Object.values(LINE).flatMap((l) => { let sum = 0, last = null; return l.map(([lon, lat]) => { const p = toWorld(lon, lat); if (last) sum += Math.hypot(p.x - last.x, p.z - last.z); last = p; return { ...p, sum }; }); });
const CUBA = toWorld(SANTIAGO.lon, SANTIAGO.lat), IJ = toWorld(AMSTERDAM.lon, AMSTERDAM.lat);
const isLow = (x, z) => LOW_IDS.includes(regionAt(x, z));
const fromLondon = (x, z) => Math.min(...ROUTE.map((n) => n.sum + Math.hypot(n.x - x, n.z - z) * 1.1));
/** Distance by water to a point, in world units (see roads.js): from London (in the Caribbean from Santiago), or from the harbour with the id `from`. */
export const routeLength = (x, z, from) => { if (from === 'amsterdam' && isLow(x, z)) return Math.hypot(IJ.x - x, IJ.z - z) * 1.25; const c = chartAt(x, z); if (c.world.id === 'africa') return Math.min(...c.harbours.filter((p) => !from || p.id === from || chartOf(harbourById[from]?.lon ?? 0, harbourById[from]?.lat ?? 51) !== c).map((p) => seaRoad(toWorld(p.lon, p.lat), { x, z }))); if (c.world.id === 'india') return Math.min(...c.harbours.map((p) => seaRoad(toWorld(p.lon, p.lat), { x, z }))); if (c.port.open) { const p = toWorld(c.port.lon, c.port.lat); return Math.hypot(p.x - x, p.z - z) * 1.2; } if (c.far) return Math.hypot(CUBA.x - x, CUBA.z - z) * 1.2; const h = harbourById[from] || LONDON; return seaRoad(toWorld(h.lon, h.lat), { x, z }); };

export function installExplore(G) {
  G.public.push('searchAreas', 'spyHint', 'sightRange', 'nextDiversion', 'openDiversion', 'raceEnd', 'whereNext', 'takeNext', 'track', 'sets', 'tripTo', 'clue', 'roughFor', 'goalList', 'crewAdvice');
  const S = () => G.state;
  G.sightRange = () => Math.max(1, 1 + G.fx('sight'));

  // ---- search areas ------------------------------------------------------
  /** Rings the water round a sight. The sight is always inside and never at the centre. */
  G.openArea = (id, src = 'rumour') => {
    const s = S(), x = byId[id];
    if (!x || s.discoveries[id] || s.known[id] || s.areas[id]) return null;
    const p = toWorld(x.lon, x.lat), radius = TUNE.search.radius[x.rank];
    const C = worldAt(p.x), B = worldBox(C);
    let best = null, score = -1e9;
    for (let i = 0; i < 24; i++) {
      const a = rand(G.rng, 0, 6.2832), d = radius * rand(G.rng, 0.38, 0.72), cx = p.x + Math.cos(a) * d, cz = p.z + Math.sin(a) * d;
      const v = Math.min(70, shoreDist(cx, cz)) + (cx > B.x0 + 80 && cx < B.x1 - 80 && cz > B.z0 + 80 && cz < B.z1 - 80 ? 0 : -500) + G.rng() * 25 + [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => shoreDist(cx + Math.cos(k * 0.785) * radius * 0.7, cz + Math.sin(k * 0.785) * radius * 0.7) > 8).length * 6; // and most of the ring should be water
      if (v > score) { score = v; best = { cx, cz }; }
    }
    const g = toGeo(best.cx, best.cz);
    return (s.areas[id] = { lon: g.lon, lat: g.lat, radius, src });
  };
  /** The clue in words: a landmark, never the spot. */
  G.clue = (id) => byId[id]?.hint || '';
  /** The rings on all waters that a ship can simply sail to from here. */
  G.searchAreas = () => Object.entries(S().areas).filter(([id, a]) => byId[id] && !S().discoveries[id] && sameSea(S().pos, toWorld(a.lon, a.lat)))
    .map(([id, a]) => ({ id, sight: id, name: byId[id].name, lon: a.lon, lat: a.lat, radius: a.radius, hint: byId[id].hint, src: a.src, rank: byId[id].rank }));

  G.spyHint = ({ x, z } = {}) => {
    if (!Number.isFinite(x)) return null;
    const list = G.searchAreas().map((a) => { const c = toWorld(a.lon, a.lat), p = toWorld(byId[a.sight].lon, byId[a.sight].lat); return { a, c, p, dc: Math.hypot(c.x - x, c.z - z), d: Math.hypot(p.x - x, p.z - z) }; });
    const inside = list.filter((o) => o.dc < o.a.radius * 1.15).sort((m, n) => m.d - n.d)[0];
    if (!inside) {
      const near = list.filter((o) => o.dc < 900).sort((m, n) => m.dc - n.dc)[0];
      return near ? { text: `Nothing here. The water ringed for ${low(near.a.name)} lies to the ${bearingWord(near.c.x - x, near.c.z - z)}.` } : null;
    }
    const id = inside.a.sight, r = byId[id].radius, look = ((G.rt.looks ||= {})[id] ||= { n: 0, d: null }), was = look.d;
    look.n++; look.d = inside.d;
    const heat = inside.d < r * 1.8 ? 'Very warm. The boy at the masthead has stopped eating.' : inside.d < r * 3 ? 'Warm. The gulls know something.' : inside.d < inside.a.radius ? 'Lukewarm. There is only sea, but it is the right sort of sea.' : 'Cold. Water, sky and one gull with opinions.';
    const turn = was == null ? '' : inside.d < was - 10 ? 'Warmer! ' : inside.d > was + 10 ? 'Colder. ' : '';
    const point = look.n >= 3 || inside.d < r * 1.8 ? ` He points ${bearingWord(inside.p.x - x, inside.p.z - z)}.` : ` Look ${byId[id].hint}.`;
    return { text: turn ? `${turn}${turn.startsWith('W') && inside.d < r * 1.8 ? heat.replace('Very warm. ', '') : heat.replace(/^(Warm|Cold|Lukewarm|Very warm)\. /, '')}${point}` : heat + point };
  };

  /** Opens a fresh lead and says so. Used by rumours, bottles and odd strangers. */
  G.lead = (intro = '') => {
    if (G.chart().id !== 'home') return `${intro} ${G.rumour()}`.trim();
    const s = S(), sea = G.seaRank(), free = SIGHTS.filter((x) => x.id !== 'halcyon' && !s.discoveries[x.id] && !s.known[x.id] && !s.areas[x.id]);
    const p = (x) => toWorld(x.lon, x.lat), fit = free.filter((x) => { const q = p(x); return REGIONS[regionAt(q.x, q.z)].rough <= sea + 1 && x.rank <= 2 + Math.floor(s.player.lvl.adventure / 3); });
    const x = pick(G.rng, fit.length ? fit : free.length ? free : [null]);
    if (!x) { G.addGold(25); return `${intro} You have seen it all before, so you sell it to the purser for 25 crowns.`.trim(); }
    G.openArea(x.id, 'bottle');
    return `${intro} It shows ${low(x.name)}, ${x.hint}. The water to search is ringed on your chart.`.trim();
  };
  const follow = (id) => {
    const [to, hook] = LEADS[id] || [], s = S(); if (!to) return null;
    if (!byId[to] || s.discoveries[to] || s.known[to]) return null;
    const fresh = !!G.openArea(to, 'lead');
    return { to, name: byId[to].name, text: hook, fresh };
  };
  /** After a discovery: the next lead and a finished set. */
  G.afterFind = (id) => {
    const s = S(), lead = follow(id);
    delete s.areas[id]; if (s.quests.tracked === `area:${id}`) s.quests.tracked = null;
    return { lead, set: G.setStep(id) };
  };
  /** How far the named set of a find has come, and the prize when it is whole. */
  G.setStep = (id) => {
    const s = S(), set = setOf[id]; if (!set) return null;
    const got = set.sights.filter(G.isFound).length, out = { id: set.id, name: set.name, got, of: set.sights.length };
    if (got === set.sights.length && !s.sets[set.id]) {
      s.sets[set.id] = s.day; G.addGold(SET_BONUS.gold); G.addFame(SET_BONUS.fame); G.log(`Finished the set: ${set.name}.`, 'book');
      out.done = { ...SET_BONUS, perk: set.perk };
    }
    return out;
  };
  G.sets = () => SETS.map((x) => ({ ...x, got: x.sights.filter(G.isFound).length, done: !!S().sets[x.id], bonus: SET_BONUS }));

  // ---- rough water ---------------------------------------------------------
  /** How rough a sea the ship can stand: 1 to 5. Oak doubling adds a half for each grade. */
  G.seaRank = () => SHIPS[S().ship.classId].sea + 0.5 * (S().ship.upgrades.hull || 0) + G.fx('sea');
  G.roughFor = (region) => Math.max(0, (REGIONS[region]?.rough || 1) - G.seaRank());

  /** How far she is from the nearest harbour of another chart, or from London by water. */
  const offing = (x, z) => { const c = chartAt(x, z); return c.id === 'home' ? fromLondon(x, z) : Math.min(...c.harbours.map((h) => { const p = toWorld(h.lon, h.lat); return Math.hypot(p.x - x, p.z - z); })); };
  // ---- diversions ------------------------------------------------------------
  G.nextDiversion = ({ x, z, homeward } = {}) => {
    if (G.abroad()) return null;
    const s = S(), seen = (s.flags.divs ||= []);
    if (G.rt.battle || s.story.step < 2 || s.day - (G.rt.lastDiv ?? -9) < TUNE.sea.diversionGap || !Number.isFinite(x) || offing(x, z) < 230) return null;
    const tales = offing(x, z) > 520 && s.story.step >= 3 ? G.seaScenes() : []; // a longer adventure now and then
    if (tales.length && G.rng() < TUNE.sea.taleChance) { const a = pick(G.rng, tales); G.rt.lastDiv = s.day; return { id: `scene:${a.id}`, kind: a.id === 'doctor' ? 'castaway' : 'signal', label: a.hook, hail: { empty: 'A silent ship', coop: 'A great noise of hens', doctor: 'A man and a cow' }[a.id] }; }
    const river = G.chart().id === 'home' && fromLondon(x, z) < 480, fits = (d) => (river ? d.river : !d.river) && (!d.home || homeward);
    let pool = DIVERSIONS.filter((d) => !seen.includes(d.id) && fits(d));
    if (!pool.length) { s.flags.divs = seen.filter((id) => !fits(DIVERSIONS.find((d) => d.id === id) || {})).concat(seen.filter((id) => fits(DIVERSIONS.find((d) => d.id === id) || {})).slice(-2)); pool = DIVERSIONS.filter((d) => !s.flags.divs.includes(d.id) && fits(d)); }
    const d = pick(G.rng, pool); G.rt.lastDiv = s.day; s.flags.divs.push(d.id);
    return { id: d.id, kind: d.kind, label: d.label };
  };
  G.openDiversion = (d) => {
    if (/^scene:/.test(d?.id)) { G.rt.lastEvent = G.rt.lastDiv = S().day; return G.openScene(d.id.slice(6)); }
    const def = DIVERSIONS.find((o) => o.id === d?.id); if (!def) return;
    G.rt.lastEvent = G.rt.lastDiv = S().day; S().flags.diversions = (S().flags.diversions || 0) + 1;
    if (def.kind !== 'race') return G.savedPanel('div', def.id, def);
    const start = (stake) => () => { G.rt.race = { stake }; G.toast(stake ? `${stake} crowns on it. First to the marker!` : 'For honour, then. First to the marker!', 'battle'); };
    G.panel({ type: 'event', icon: def.icon, pic: `sail-${def.id}`, theme: 'sea', title: def.title, text: def.text, choices: [
      { label: `Race for ${def.stake} crowns`, hint: 'Winner takes the stake', disabled: S().player.gold < def.stake, run: start(def.stake) },
      { label: 'Race for honour', hint: 'Costs nothing to lose', cancel: true, run: start(0) }] });
  };
  G.raceEnd = ({ won, cancelled } = {}) => {
    if (!G.rt.race) return; // one race, one result
    const r = G.rt.race; G.rt.race = null; G.rt.lastEvent = S().day; if (cancelled) return;
    if (won) { if (r.stake) G.addGold(r.stake); G.addFame(4); G.addMorale(8); G.addXp('adventure', 14); G.toast(`You win the race! ${r.stake ? `${r.stake} crowns, f` : 'F'}ame +4, morale +8`, 'good'); } else { if (r.stake) G.addGold(-Math.min(r.stake, S().player.gold)); G.addMorale(-3); G.toast(r.stake ? `Beaten. ${r.stake} crowns change hands, and so do some remarks.` : 'Beaten, but only at racing.', 'info'); }
  };

  // ---- where next --------------------------------------------------------------
  /** Estimates for a voyage to a place and back. */
  G.tripTo = (lon, lat) => {
    const p = toWorld(lon, lat), region = regionAt(p.x, p.z), st = G.shipStats(), port = S().mode === 'city' && G.port() !== 'london' ? G.port() : null, days = (routeLength(p.x, p.z, port) * 2) / (st.speed * CRUISE * 0.75) / REAL_DAY;
    const h = harbourById[port] || LONDON, from = toWorld(h.lon, h.lat);
    return { days: Math.max(1, Math.round(days + 1)), minutes: Math.max(3, Math.round((days * REAL_DAY) / 60 + 2)), region, rough: G.roughFor(region), far: chartAt(from.x, from.z) !== chartAt(p.x, p.z) };
  };
  /** Days of food and water worth taking on such a trip. In another sea there are other harbours, so the way out is enough. */
  G.tripStores = (t) => (t.far ? clamp(Math.ceil(t.days * 0.75) + 3, 7, 45) : clamp(Math.ceil(t.days * 1.5) + 3, 7, 26));
  /** A harbour to fill the casks in on the way to a place that is too far for one hold: its name, or null when she can carry enough. The one that makes the longer half shortest. */
  G.stopOver = (lon, lat) => {
    const to = toWorld(lon, lat), at = harbourById[S().mode === 'city' ? G.port() : 'london'] || LONDON, a = toWorld(at.lon, at.lat), st = G.shipStats(), days = (w) => w / (st.speed * CRUISE * 0.75) / REAL_DAY, whole = seaRoad(a, to);
    if (!Number.isFinite(whole) || chartAt(to.x, to.z).far || days(whole) * 1.2 <= G.provision(60, Infinity).days) return null; let best = null, bd = days(whole) * 0.85;
    for (const h of Object.values(harbourById)) { const p = toWorld(h.lon, h.lat), one = days(seaRoad(a, p)), two = days(seaRoad(p, to)); if (!(one > 1 && two > 1) || one + two > days(whole) * 1.25) continue; const d = Math.max(one, two); if (d < bd) { bd = d; best = h; } }
    return best && (best.short || best.name);
  };
  G.public.push('tripStores', 'stopOver');
  const danger = (tier) => { const st = G.shipStats(), t = PIRATE_TIERS[tier], us = (st.maxHull * st.cannons * st.gunDamage) / st.reload, them = (t.hull * t.guns * t.gunDamage) / 5.6; return us > them * 2.4 ? 1 : us > them * 1.15 ? 2 : 3; };
  const strong = (c, tier) => { const t = PIRATE_TIERS[tier]; return (c.hull * c.cannons * c.gunDamage) / c.reload > ((t.hull * t.guns * t.gunDamage) / 5.6) * 1.15; };
  /** Names the cheapest ship that would do, so that the player knows what to save for. */
  const better = (ok) => { const c = Object.values(SHIPS).filter((x) => x.price > SHIPS[S().ship.classId].price && ok(x) && G.meets(x.needs).ok).sort((a, b) => a.price - b.price)[0]; return c ? `${/^[AEIOU]/.test(c.name) ? 'An' : 'A'} ${c.name} would do: ${c.price.toLocaleString('en-GB')} crowns, level ${c.lvl}` : 'Better guns and more hands would help'; };
  /** Hands worth hiring before a fight: boarding is won by numbers. */
  G.crewAdvice = () => { const st = G.shipStats(), n = Math.floor(st.crewMax * 0.85) - S().ship.crew, can = Math.min(n, Math.floor((S().player.gold * 0.3) / 6)); return can >= 2 ? { n: can, cost: can * 6 } : null; };
  const RISK = [null, 'Low risk', 'Some risk', 'Dangerous'];
  const sentence = (t) => t.split(/(?<=[.!?])\s/)[0];
  const card = (o) => {
    const t = o.target || { lon: LONDON.lon, lat: LONDON.lat }, trip = G.tripTo(t.lon, t.lat);
    let risk = o.tier ? danger(o.tier) : trip.region === 'estuary' || trip.region === 'dover' ? 1 : 2;
    if (trip.rough > 0) risk = Math.min(3, risk + (trip.rough > 1 ? 2 : 1));
    // Stops take time too: a search, hails, a fight.
    trip.minutes += o.career === 'trade' ? 2 + Math.round(trip.days / 4) : o.career === 'battle' ? 2 : 1;
    const advance = o.career === 'trade' && (o.story || o.track?.startsWith('trade:') || o.outlay > 0) ? G.advanceFor() : 0;
    return { ...o, ...trip, risk, advance, riskText: RISK[risk], warn: trip.rough > 0 ? `Too rough for a ${SHIPS[S().ship.classId].name} in ${low(REGIONS[trip.region].name)}. ${better((c) => c.sea >= REGIONS[trip.region].rough)}` : o.tier && risk === 3 ? `Too strong for you now. ${better((c) => strong(c, o.tier))}` : null };
  };
  /** What it costs to buy the goods that a commission still needs. */
  const outlay = (q) => (q.type === 'deliver' ? Math.round(Math.max(0, q.qty - G.have(q.good)) * GOODS[q.good].base * 0.6) : 0);
  const questCard = (q, career, offer) => card({ outlay: outlay(q), id: `${career}:${q.id}`, career, title: q.title, hook: sentence(q.text), pay: q.reward.gold + (q.sight && !S().discoveries[q.sight] ? G.reportPay(byId[q.sight]) : 0) + (q.type === 'hunt' ? Math.round((q.villain ? VILLAINS[q.villain].gold || PIRATE_TIERS[q.tier].gold * 1.6 : PIRATE_TIERS[q.tier].gold * q.count) * 0.7) : 0) - outlay(q), tier: q.type === 'hunt' ? q.tier : 0,
    target: q.sight && S().areas[q.sight] ? S().areas[q.sight] : q.target, offer: offer || null, track: q.id, tag: offer ? 'Commission' : 'In hand' });
  const STORY_CAREER = { cliffs: 'adventure', wreck: 'adventure', beacon: 'adventure', trade: 'trade', pike: 'battle', magpie: 'battle' };
  const value = (c) => (c.seek ? 6 : c.pay / (c.minutes + 9)) * [1, 1, 0.65, 0.12][c.risk] * (c.outlay > S().player.gold + G.advanceFor() - 25 ? 0.3 : 1);
  /** Best trade run the market suggests today. */
  const run = () => {
    const lvl = S().player.lvl.trade, sea = G.seaRank(), room = G.shipStats().cargo * 0.55; let best = null;
    for (const m of G.marketList()) { const g = GOODS[m.id]; if (g.english || m.id === 'oysters' || (g.lvl && lvl < g.lvl)) continue;
      for (const r of g.from) { if (REGIONS[r].rough > sea || !isHome(r)) continue; const n = Math.min(Math.round(g.depth * 0.3), room, Math.max(3, (S().player.gold + G.advanceFor() - 25) / (g.base * 0.59))), gain = Math.round(G.marketQuote(m.id, Math.floor(n), 'sell').total - Math.floor(n) * g.base * 0.59); const c = card({ id: `trade:${r}:${m.id}`, career: 'trade', title: `A run for ${g.name}`, hook: `Buy at about ${Math.round(g.base * 0.59)}, sell at ${m.sell}. Every merchant in ${low(REGIONS[r].name)} has some.`, pay: gain, target: { lon: REGIONS[r].at[0], lat: REGIONS[r].at[1] }, track: `trade:${r}:${m.id}`, tag: m.trend > 0 ? 'Dear in London' : 'Trade run' }); if (!best || value(c) > value(best)) best = c; } }
    return best;
  };
  /** What is written on a sealed letter, as a card. No figures for the way: finding it is the point. */
  const seekCard = (q, offer) => ({ id: `seek:${q.seek || q.id}`, career: 'adventure', seek: true, title: q.title, hook: sentence(q.text.replace(/^"/, '')).replace(/"?$/, ''), pay: q.reward.gold, minutes: 0, risk: 0, riskText: null, warn: null, offer: offer ? { seek: q.id } : null, track: offer ? null : q.id, tag: offer ? 'A sealed letter' : q.ready ? 'Answered' : 'A riddle in hand' });
  /** { cards: up to three adventures, the story first; side: one trade run and one hunt, for whoever wants them; talk } */
  G.whereNext = () => {
    const s = S(), st = STORY[s.story.step], sc = st && STORY_CAREER[st.id], room = s.quests.active.length < TUNE.work.active, cards = [], side = [];
    if (sc) { const o = G.storyGoal(st); cards.push(card({ id: `story:${st.id}`, career: sc, story: true, title: st.title, hook: G.storyText(st), pay: (st.reward?.gold || 0) + (st.sight && !s.discoveries[st.sight] ? G.reportPay(byId[st.sight]) : 0) + (st.villain ? VILLAINS[st.villain].gold || 0 : 0) || 60, tier: st.villain ? VILLAINS[st.villain].tier : 0, target: o.target, track: null, tag: 'The Albion Rutter' })); }
    const work = (career, guild) => [...s.quests.active.filter((q) => q.guild === guild && q.type !== 'seek' && !q.ready).map((q) => questCard(q, career)),
      ...(room ? G.commissions(guild).filter((q) => !q.sight || !s.discoveries[q.sight]).map((q) => questCard(q, career, { guild, id: q.id })) : [])];
    // What is already followed stays on offer; then the best pay for the time and risk.
    const best = (list) => list.sort((a, b) => (b.track === s.quests.tracked && !!b.track) - (a.track === s.quests.tracked && !!a.track) || value(b) - value(a));
    const hidden = HIDDEN_KINDS().map((e) => card({ id: `secret:${e.id}`, career: 'adventure', title: e.kind === 'relic' ? 'Where the pages point' : 'A sealed page', hook: e.clues[e.clues.length - 1], pay: e.def.pay, target: Number.isFinite(e.def.lon) ? { lon: e.def.lon, lat: e.def.lat } : null, track: e.track, tag: e.kind === 'relic' ? 'A linked find' : 'Barnaby\'s secret' }));
    const letters = [...s.quests.active.filter((q) => q.type === 'seek' && !q.ready).map((q) => seekCard(q)), ...(room ? G.seekOffers().filter((o) => !o.locked).map((o) => seekCard(o, true)) : [])];
    const sights = best([...work('adventure', 'adventurers'), ...G.searchAreas().filter((a) => !s.quests.active.some((q) => q.sight === a.sight)).map((a) => card({ id: `area:${a.sight}`, career: 'adventure', title: `Look for ${low(a.name)}`, hook: `It lies ${a.hint}.`, pay: G.reportPay(byId[a.sight]), target: a, track: `area:${a.sight}`, tag: 'A lead' }))]);
    const port = !s.low.ashore && s.story.step >= 5 && G.countFound() >= TUNE.amsterdam.call ? card({ id: 'port:amsterdam', career: 'adventure', title: 'The woman who buys coasts', hook: 'In Amsterdam somebody pays for a true coast, and prints it.', pay: G.chartShop().gold, target: { lon: AMSTERDAM.lon, lat: AMSTERDAM.lat }, track: 'port:amsterdam', tag: 'A new harbour' }) : null;
    const call = port || G.townCall?.(card);
    const odd = best([...hidden, ...letters]); // stranger things beside the plain sights
    for (const c of [sights[0], call, odd[0], odd[1], sights[1], sights[2]]) if (c && cards.length < 3) cards.push(c);
    if (sc !== 'trade') { const list = work('trade', 'merchants'), r = run(); if (r) list.push(r); const c = best(list)[0]; if (c) side.push(c); }
    if (sc !== 'battle') { const c = best(work('battle', 'admiralty'))[0]; if (c) side.push(c); }
    const talk = st && !sc && st.id !== 'cast' ? { title: st.title, text: G.storyText(st), building: st.building } : null;
    return { cards, side, talk };
  };
  const HIDDEN_KINDS = () => [...G.rutter('wonders'), ...G.rutter().filter((e) => e.kind === 'relic')].filter((e) => e.status === 'clue' && e.track);
  /** The player tapped a card: takes the commission if there is one, and follows it. */
  G.takeNext = (c) => {
    let track = c.track;
    if (c.offer) { const r = c.offer.seek ? G.takeSeek(c.offer.seek) : G.acceptQuest(c.offer.guild, c.offer.id); if (!r.ok) return r; track = r.quest.id; }
    G.track(track); return { ok: true };
  };
  G.track = (id) => { S().quests.tracked = id || null; G.emit('objective', G.objective()); };
  /** Everything that can be followed, for the journal. */
  G.goalList = () => G.searchAreas().map((a) => ({ track: `area:${a.sight}`, title: a.name, text: `Somewhere ${a.hint}.`, pay: G.reportPay(byId[a.sight]), ...G.tripTo(a.lon, a.lat) })).sort((a, b) => a.minutes - b.minutes);
  /** Resolves the followed goal when it is not a commission. */
  G.goalObjective = (id, sea) => {
    const [kind, a, b] = String(id).split(':');
    if (kind === 'west') return G.westGoal(sea); if (kind === 'south') return G.southGoal(sea); if (kind === 'monsoon') return G.monsoonGoal(sea); if (kind === 'pacific') return G.pacificGoal(sea); if (kind === 'secret') return G.secretGoal(a, sea);
    if (kind === 'area' && S().areas[a]) return { title: byId[a].name, ...G.areaGoal(a, sea), building: sea ? null : G.quayDoor() };
    if (id === 'port:amsterdam') return { title: 'The woman who buys coasts', text: sea ? 'Sail to Amsterdam, in past Texel and south over the Zuiderzee' : 'Set sail for Amsterdam. The way in is past Texel, and south over the Zuiderzee', target: { lon: AMSTERDAM.lon, lat: AMSTERDAM.lat }, building: sea ? null : 'harbour' };
    if (kind === 'port') { const o = G.townGoal?.(a, sea); if (o) return o; }
    if (kind === 'trade' && REGIONS[a] && GOODS[b]) {
      const n = G.have(b);
      if (sea) return n >= Math.max(4, G.shipStats().cargo * 0.2) ? { title: `A run for ${GOODS[b].name}`, text: `${n} aboard. Take them home, or buy more`, target: { lon: LONDON.lon, lat: LONDON.lat }, building: null } : { title: `A run for ${GOODS[b].name}`, text: `Hail merchants in ${low(REGIONS[a].name)}${n ? `. ${n} aboard` : ''}`, target: { lon: REGIONS[a].at[0], lat: REGIONS[a].at[1] }, building: null };
      return { title: `A run for ${GOODS[b].name}`, text: n ? `Sell your ${n} at the market` : `Set sail and hail merchants in ${low(REGIONS[a].name)}`, target: { lon: REGIONS[a].at[0], lat: REGIONS[a].at[1] }, building: n ? 'market' : 'harbour' };
    }
    return null;
  };
  /** Target and text for a sight that is only known as a ring on the chart. */
  G.areaGoal = (id, sea) => {
    const a = S().areas[id], x = byId[id], c = toWorld(a.lon, a.lat), here = sea && Math.hypot(S().pos.x - c.x, S().pos.z - c.z) < a.radius;
    return { text: here ? `Search here, ${x.hint}. The spyglass says warmer or colder` : `Search the ringed water, ${x.hint}`, target: { lon: a.lon, lat: a.lat, radius: a.radius } };
  };
}

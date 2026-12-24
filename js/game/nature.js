/**
 * Wildlife by season, and the one clock that the sea and the city share.
 * Notes are kept in state.wild[id] = day of the first sighting. A creature is found by its place and season, and the game never
 * says which: no mark, no list of months. People talk (G.hearsay), and the rest is looking. Its page tells everything once it is understood.
 */
import { toWorld, toGeo, chartOf, CHARTS } from '../core/geo.js';
import { sunHeight } from '../world/heavens.js';
import { WILDLIFE, wildById, monthsOf } from './data/wildlife.js';
import { MONTHS, monthOf, hourOf, between, dateOf, dayOf } from './calendar.js';
import { TUNE } from './data/tuning.js';

export const CITY_DAY = TUNE.day.city; // seconds in a day on foot in London
const livesIn = (c) => WILDLIFE.filter((w) => w.haunts.some((h) => chartOf(h.lon, h.lat) === c));
const STAY = 5;                        // days before they move
const mix = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };

export function installNature(G) {
  G.public.push('sunHeight', 'wildDef', 'wildNow', 'spotWild', 'cityTick', 'lodgePlans', 'lodge');
  const S = () => G.state;
  /** Height of the sun over this place now: the sine of its angle. Below DARK of js/world/heavens.js it is night, whatever the clock says. */
  G.sunHeight = () => { const s = S(), at = toGeo(s.pos.x, s.pos.z); return sunHeight(s.day, at.lat, at.lon); };
  const haunt = (w, day, here) => { const m = monthOf(day), list = w.haunts.map((h, i) => ({ ...h, i })).filter((h) => h.months.includes(m) && around(h, here)); return list; };
  /** Those of these waters, and those just over the line. */
  const around = (h, here) => { if (chartOf(h.lon, h.lat) === here) return true; const p = toWorld(h.lon, h.lat), q = S().pos; return Math.hypot(p.x - q.x, p.z - q.z) < 2600; };
  /** Where it is in these days: near its haunt, never twice in quite the same place. */
  const place = (w, h, day) => { const k = Math.floor(day / STAY) * 97 + h.i * 31 + w.id.length * 7 + w.id.charCodeAt(0), p = toWorld(h.lon, h.lat), still = w.model === 'thrift' || w.model === 'pups' ? 0 : 1, a = mix(k) * 6.2832, r = 52 * Math.sqrt(mix(k + 1)) * still; return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }; };

  /** Everything alive on the coast now: [{ id, key, name, model, x, z, seen, awake }]. */
  G.wildDef = (id) => wildById[id];
  /** Shy creatures show themselves only to a captain with the eye for it, or after a search. */
  const hidden = (w, key) => { if (!w.shy || S().wild[w.id] != null || S().day - (G.rt.noticed?.[key] ?? -9) < 1.5) return false; const k = G.skill('eyes').total > G.skill('craft').total ? 'eyes' : 'craft', env = G.conditions(k, { glow: !!w.hours }).reduce((n, p) => n + p.n, 0); if (G.passive(k, env) < w.shy) return true; (G.rt.noticed ||= {})[key] = S().day; return false; };
  G.wildNow = () => { const here = G.chart(),  day = S().day, hr = hourOf(day), out = [];
    for (const w of WILDLIFE) for (const h of haunt(w, day, here)) out.push({ id: w.id, key: `${w.id}${h.i}`, name: G.nameOf(w.id), model: w.model, ...place(w, h, day), seen: S().wild[w.id] != null, awake: !w.hours || between(hr, w.hours), hidden: hidden(w, `${w.id}${h.i}`) });
    return out; };
  G.spotWild = (id) => {
    const s = S(), w = wildById[id]; if (!w || s.wild[id] != null) return false;
    s.wild[id] = s.day; delete s.heard[id];
    const fame = 6 + Math.round(w.pay / 10), xp = Math.round(w.pay * 0.55);
    G.addFame(fame); G.addMorale(8); G.sfx('discover'); G.calm(1); G.onFound(id); G.log(`Saw ${G.nameOf(id).replace(/^(A|An|The) /, (m) => m.toLowerCase())}.`);
    G.pageCard(id, { fame, xp }); G.addXp('adventure', xp);
    // Every sea has its own drawer in the Library: the prize is for all the living things of one of them.
    for (const c of Object.values(CHARTS)) { const all = livesIn(c), last = all.includes(w) && all.every((x) => s.wild[x.id] != null); if (!last) continue; const gold = Math.min(300, all.length * 27); G.addGold(gold); G.addFame(gold / 5 | 0); G.toast(`You have drawn everything that lives in ${c.name.replace(/^The /, 'the ')}. The Library pays ${gold} crowns, and asks to copy them.`, 'good'); }
    G.autosave(); return true;
  };
  /** Is anything about in a month that was not there the month before, and that has not been drawn yet? */
  const stirs = (month) => WILDLIFE.some((w) => { const m = monthsOf(w); return S().wild[w.id] == null && m.includes(month) && !m.includes((month + 11) % 12); });

  // ---- the clock ------------------------------------------------------------------
  let last = null;
  /** Says that the month has changed, and perhaps something on the coast with it. Called whenever the clock has moved. */
  G.turnMonth = () => {
    const s = S(), m = monthOf(s.day), was = s.flags.month; if (was === m) return; s.flags.month = m; if (was == null) return;
    G.toast(`${MONTHS[m]}.${stirs(m) ? ' Something on the coast is not where it was last month.' : ''}`, 'place');
  };
  G.cityTick = (seconds) => { const s = S(); if (!(seconds > 0) || !s) return; s.day += Math.min(seconds, 1) / CITY_DAY; G.flushEdge(); const m = Math.floor(s.day * 4); if (m !== last) { last = m; G.turnMonth(); G.live(); G.flushEdge(); } };

  // ---- lodgings: a cheap way to see another season ------------------------------------
  const price = (days) => Math.ceil(S().ship.crew * 0.28 * days + 4);
  /** A week, or the first day of one of the next months. */
  G.lodgePlans = () => { const s = S(), d = dateOf(s.day), out = [{ id: 'week', label: 'One week', days: 7 }];
    for (let i = 1; i <= 6; i++) { const m = (d.month + i) % 12, y = d.year + (d.month + i > 11 ? 1 : 0); out.push({ id: `m${m}`, label: `Until ${MONTHS[m]}`, month: m, days: dayOf(y, m) - Math.floor(s.day) }); }
    return out.map((p) => ({ ...p, cost: price(p.days), ok: s.player.gold >= price(p.days) })); };
  G.lodge = (id) => {
    const p = G.lodgePlans().find((x) => x.id === id), s = S(); if (!p) return { ok: false };
    if (!p.ok) return { ok: false, msg: `Bed and board for everybody would cost ${p.cost} crowns.` };
    s.player.gold -= p.cost; s.day = Math.floor(s.day) + p.days + 0.33; s.ship.fatigue = 0; G.calm(3); G.addMorale(10); G.refreshMarket(true); G.refreshBoards(true); G.log(`Lodged at the Mermaid's Elbow for ${p.days} days.`); G.turnMonth(); const text = G.spell(); G.autosave(); G.flushEdge();
    return { ok: true, days: p.days, text };
  };
}

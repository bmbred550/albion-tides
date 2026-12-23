/**
 * Wildlife by season, and the one clock that the sea and the city share.
 * Notes are kept in state.wild[id] = day of the first sighting. A creature is found by its place and season, so it has no mark:
 * following it (state.quests.tracked = 'wild:<id>') rings the water where it is now.
 */
import { toWorld, toGeo } from '../core/geo.js';
import { WILDLIFE, wildById, monthsOf } from './data/wildlife.js';
import { MONTHS, monthOf, hourOf, between, dateOf, dayOf } from './calendar.js';

export const CITY_DAY = 360;          // seconds in a day on foot in London
const RING = 130, STAY = 5;           // radius of the ring, days before they move
const mix = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };

export function installNature(G) {
  G.public.push('wildDef', 'wildNow', 'spotWild', 'wildNotes', 'wildSoon', 'cityTick', 'lodgePlans', 'lodge');
  const S = () => G.state;
  const haunt = (w, day) => { const m = monthOf(day), list = w.haunts.map((h, i) => ({ ...h, i })).filter((h) => h.months.includes(m)); return list; };
  /** Where it is in these days: near its haunt, never twice in quite the same place. */
  const place = (w, h, day) => { const k = Math.floor(day / STAY) * 97 + h.i * 31 + w.id.length * 7 + w.id.charCodeAt(0), p = toWorld(h.lon, h.lat), still = w.model === 'thrift' || w.model === 'pups' ? 0 : 1, a = mix(k) * 6.2832, r = 52 * Math.sqrt(mix(k + 1)) * still; return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }; };

  /** Everything alive on the coast now: [{ id, key, name, model, x, z, seen, awake }]. */
  G.wildDef = (id) => wildById[id];
  /** Shy creatures show themselves only to a captain with the eye for it, or after a search. */
  const hidden = (w, key) => { if (!w.shy || S().wild[w.id] != null || S().day - (G.rt.noticed?.[key] ?? -9) < 1.5) return false; const k = G.skill('eyes').total > G.skill('craft').total ? 'eyes' : 'craft', env = G.conditions(k, { glow: !!w.hours }).reduce((n, p) => n + p.n, 0); if (G.passive(k, env) < w.shy) return true; (G.rt.noticed ||= {})[key] = S().day; return false; };
  G.wildNow = () => { const day = S().day, hr = hourOf(day), out = [];
    for (const w of WILDLIFE) for (const h of haunt(w, day)) out.push({ id: w.id, key: `${w.id}${h.i}`, name: w.name, model: w.model, ...place(w, h, day), seen: S().wild[w.id] != null, awake: !w.hours || between(hr, w.hours), hidden: hidden(w, `${w.id}${h.i}`) });
    return out; };
  G.wildPay = (w) => Math.round(w.pay * (1 + G.fx('reward')));
  G.spotWild = (id) => {
    const s = S(), w = wildById[id]; if (!w || s.wild[id] != null) return false;
    s.wild[id] = s.day; if (s.quests.tracked === `wild:${id}`) s.quests.tracked = null;
    const fame = 6 + Math.round(w.pay / 10), xp = Math.round(w.pay * 0.55), n = Object.keys(s.wild).length;
    G.addFame(fame); G.addMorale(8); G.sfx('discover'); G.calm(1); G.log(`Saw ${w.name.toLowerCase()} ${w.where.split(',')[0]}.`);
    G.panel({ type: 'discovery', wild: true, sight: { ...w }, reward: { fame, xp, report: G.wildPay(w) }, count: n, total: WILDLIFE.length, lead: null, set: null });
    G.addXp('adventure', xp);
    if (n === WILDLIFE.length) { G.addGold(300); G.addFame(60); G.toast('Every page of your nature notes is full. The Library pays 300 crowns, and asks to copy them.', 'good'); }
    G.autosave(); return true;
  };
  /** The notebook: every creature, with its season and whether it is about now. */
  G.wildNotes = (month = monthOf(S().day)) => WILDLIFE.map((w) => ({ ...w, months: monthsOf(w), now: monthsOf(w).includes(month), seen: S().wild[w.id] ?? null, track: `wild:${w.id}`, worth: G.wildPay(w), reported: !!S().reported[`wild:${w.id}`] }));
  /** What arrives in a month that was not there the month before. */
  G.wildSoon = (month) => WILDLIFE.filter((w) => { const m = monthsOf(w); return m.includes(month) && !m.includes((month + 11) % 12); });

  // ---- following ---------------------------------------------------------------
  /** The haunt to steer for: the nearest by sea when aboard, else the nearest to London. */
  G.wildGoal = (id, sea) => {
    const w = wildById[id]; if (!w) return null; const day = S().day, list = haunt(w, day);
    if (!list.length) { const m = monthsOf(w), now = monthOf(day); let next = now; while (!m.includes(next)) next = (next + 1) % 12; return { title: w.name, text: `Not here until ${MONTHS[next]}. ${sea ? 'Come back then' : 'You can take lodgings at the tavern and wait'}`, building: sea ? null : 'tavern' }; }
    const from = sea ? S().pos : toWorld(0.05, 51.5), best = list.map((h) => ({ ...place(w, h, day), w: sea && hidden(w, `${w.id}${h.i}`) })).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z))[0];
    const k = Math.floor(day / STAY) + w.id.length, a = mix(k * 13) * 6.2832, g = toGeo(best.x + Math.cos(a) * 45, best.z + Math.sin(a) * 45), asleep = w.hours && !between(hourOf(day), w.hours);
    const here = sea && Math.hypot(S().pos.x - best.x, S().pos.z - best.z) < RING;
    return { title: w.name, text: here ? (asleep ? 'Here, but not at this hour. Wait for dark' : best.w ? 'It is shy. Search the water with the spyglass' : 'Look about you, then use the spyglass') : `Look ${w.where}`, target: { lon: g.lon, lat: g.lat, radius: RING }, building: sea ? null : 'harbour' };
  };

  // ---- the clock ------------------------------------------------------------------
  let last = null;
  /** Says what the new month brings. Called whenever the clock has moved. */
  G.turnMonth = () => {
    const s = S(), m = monthOf(s.day), was = s.flags.month; if (was === m) return; s.flags.month = m; if (was == null) return;
    const come = G.wildSoon(m).filter((w) => s.wild[w.id] == null).map((w) => w.name.toLowerCase());
    G.toast(`${MONTHS[m]}.${come.length ? ` New about the coast: ${come.join(', ')}.` : ''}`, 'place');
  };
  G.cityTick = (seconds) => { const s = S(); if (!(seconds > 0) || !s) return; s.day += Math.min(seconds, 1) / CITY_DAY; const m = Math.floor(s.day * 4); if (m !== last) { last = m; G.turnMonth(); } };

  // ---- lodgings: a cheap way to see another season ------------------------------------
  const price = (days) => Math.ceil(S().ship.crew * 0.28 * days + 4);
  /** A week, or the first day of one of the next months. */
  G.lodgePlans = () => { const s = S(), d = dateOf(s.day), out = [{ id: 'week', label: 'One week', days: 7 }];
    for (let i = 1; i <= 6; i++) { const m = (d.month + i) % 12, y = d.year + (d.month + i > 11 ? 1 : 0); out.push({ id: `m${m}`, label: `Until ${MONTHS[m]}`, month: m, days: dayOf(y, m) - Math.floor(s.day), brings: G.wildSoon(m).filter((w) => s.wild[w.id] == null).map((w) => w.name) }); }
    return out.map((p) => ({ ...p, cost: price(p.days), ok: s.player.gold >= price(p.days) })); };
  G.lodge = (id) => {
    const p = G.lodgePlans().find((x) => x.id === id), s = S(); if (!p) return { ok: false };
    if (!p.ok) return { ok: false, msg: `Bed and board for everybody would cost ${p.cost} crowns.` };
    s.player.gold -= p.cost; s.day = Math.floor(s.day) + p.days + 0.33; s.ship.fatigue = 0; G.calm(3); G.addMorale(10); G.refreshMarket(true); G.refreshBoards(true); G.log(`Lodged at the Mermaid's Elbow for ${p.days} days.`); G.turnMonth(); G.autosave();
    return { ok: true, days: p.days };
  };
}

/**
 * The sealed pages (data/secrets.js): noticing, clues and finding. state.secrets[id] = { clues 0-3, found: day, tried: day }.
 * The sea scene asks secretsNow() once a second. A secret is `here` when the ship is in its water in the right season, hour and
 * weather, and `noticed` when the captain is sharp enough. Unnoticed ones can be searched for with the spyglass.
 */
import { toWorld, toGeo } from '../core/geo.js';
import { SECRETS, secretById } from './data/secrets.js';
import { MONTHS, monthOf, hourOf, between } from './calendar.js';

const HOLD = 0.7;        // days that a noticed secret stays, so that nobody loses it by turning the ship
const hold = (x) => (x.hours && x.hours[0] > x.hours[1] ? 0.16 : HOLD);        // lights in the night do not outlast the dawn
const RETRY = 0.8;       // days before a failed attempt can be made again
export function installSecrets(G) {
  G.public.push('secretsNow', 'openSecret', 'findSecret', 'searchHidden', 'secretPages', 'weatherWish', 'canSearch');
  const S = () => G.state, rec = (id) => (S().secrets[id] ||= { clues: 0 });
  const seen = (id) => S().secrets[id]?.found != null;
  const season = (x) => !x.months || x.months.includes(monthOf(S().day)), hour = (x) => !x.hours || between(hourOf(S().day), x.hours), sky = (x) => x.sky.includes(G.rt.wx?.weather || 'clear');
  const inside = (x, p) => { if (x.anywhere) return true; if (x.north) return toGeo(p.x, p.z).lat > x.north; const w = toWorld(x.lon, x.lat); return Math.hypot(w.x - p.x, w.z - p.z) < x.radius; };
  /** What a captain notices without trying: 10 + skill + whatever the clues have taught. */
  G.passive = (k, more = 0) => 10 + G.skill(k).total + more;
  const sharp = (x) => G.passive(x.notice, 2 * (S().secrets[x.id]?.clues || 0)) >= x.dc;

  G.secretsNow = (p = S().pos) => {
    const now = S().day, memo = (G.rt.noticed ||= {}), out = [];
    for (const x of SECRETS) {
      if (seen(x.id) || !inside(x, p)) continue;
      const fit = season(x) && hour(x) && sky(x), held = now - (memo[x.id] ?? -9) < hold(x); if (!fit && !held) continue;
      if (fit && !held && sharp(x)) { memo[x.id] = now; if (!(now - (rec(x.id).tried ?? -9) < RETRY)) { G.toast(x.sign, 'place'); G.sfx('bell'); } }
      const noticed = now - (memo[x.id] ?? -9) < hold(x);
      if (!noticed && !(now - (G.rt.hunch ?? -9) < 1.2)) { G.rt.hunch = now; G.toast('The lookout rubs his eyes. Something was there, he says, and then it was not. Search with the spyglass.', 'info'); }
      const w = x.anywhere ? p : toWorld(x.lon, x.lat);
      out.push({ id: x.id, key: `s-${x.id}`, name: x.name, model: x.model, x: w.x, z: w.z, noticed, look: x.look, ready: noticed && !(now - (rec(x.id).tried ?? -9) < RETRY), anywhere: !!(x.anywhere || x.north) });
    }
    return out;
  };
  /** Once the captain is in the right water and season, and knows what to wait for, the weather is not unkind. */
  G.weatherWish = (p = S().pos) => { for (const x of SECRETS) { const wanted = S().quests.tracked === `secret:${x.id}`; if (seen(x.id) || !(wanted || (S().secrets[x.id]?.clues || 0) >= 3) || !season(x) || !inside(x, p) || sky(x)) continue; if (x.anywhere && !(wanted && between(hourOf(S().day), [18, 2]))) continue; /* nobody wants a storm every hour of the day */ return x.sky[0]; } return null; };

  // ---- searching the water -------------------------------------------------------------
  G.canSearch = (key) => !(S().day - (G.rt.searched?.[key] ?? -9) < 0.3);
  /** A deliberate look for a hidden secret or a shy creature. key: 's-<secret>' or the key of a creature. */
  G.searchHidden = ({ key, id, wild }) => {
    if (!G.canSearch(key)) return G.toast('The lookout\'s eyes are watering. Give him a little time.', 'info');
    (G.rt.searched ||= {})[key] = S().day; const x = wild ? null : secretById[id], w = wild ? G.wildDef(id) : null;
    const skill = wild ? (G.skill('eyes').total > G.skill('craft').total ? 'eyes' : 'craft') : x.notice;
    G.attempt({ title: 'Search the water', icon: 'spyglass', check: { skill, dc: wild ? w.shy : x.dc, outdoors: !!wild, mods: wild ? [] : [{ label: 'Clues', n: 2 * rec(id).clues }] }, settle: (r) => {
      if (!r.ok) return { text: G.oneOf(['Water, sky and one gull. The gull seems to know something.', 'Something moves at the edge of your eye. When you turn, it is only the edge of your eye.', 'Nothing. But it is a very particular sort of nothing, and you do not believe in it.']) };
      (G.rt.noticed ||= {})[wild ? key : id] = S().day; return { text: wild ? `There! ${w.sign || 'Something breaks the water.'} Bring the ship closer and use the spyglass.` : x.sign };
    } });
  };

  // ---- the meeting ------------------------------------------------------------------------
  G.openSecret = (id) => {
    const x = secretById[id]; if (!x || seen(id)) return; const clues = rec(id).clues, mods = clues ? [{ label: 'Clues', n: clues }] : [];
    G.panel({ type: 'event', icon: 'spyglass', title: 'Something out of the ordinary', story: true, text: x.scene, choices: [
      ...x.ways.map((c) => { const check = { skill: c.skill, dc: c.dc, past: c.past, mate: c.mate, mods }; return { label: c.label, lean: c.lean, check: G.odds(check), run() {
        if (c.lean) G.lean(c.lean);
        G.attempt({ title: c.label, icon: 'spyglass', check, settle: (r) => {
          if (r.ok) { G.pend({ type: 'secret', id }); return { text: c.win, label: 'Look', then: () => { if (!G.rt.reveal?.(id)) G.findSecret(id); } }; }
          const q = rec(id); q.tried = S().day; const more = q.clues < 3 ? G.secretClue(id) : null;
          return { text: `${c.lose} It may come again.`, rewards: more ? [more] : [] };
        } }); } }; }),
      { label: 'Leave it alone', quiet: true, cancel: true, run() { rec(id).tried = S().day; } }] });
  };
  G.findSecret = (id) => {
    const x = secretById[id], s = S(); s.pending = s.pending.filter((p) => !(p.type === 'secret' && p.id === id)); if (!x || seen(id)) return false;
    rec(id).found = s.day; if (s.quests.tracked === `secret:${id}`) s.quests.tracked = null;
    const n = SECRETS.filter((o) => seen(o.id)).length, xp = Math.round(x.pay * 0.6), fame = 12 + Math.round(x.pay / 10), extra = []; if (G.addFortune(1)) extra.push('Fortune +1'); if (G.calm(3)) extra.push('No longer uneasy');
    G.addFame(fame); G.addMorale(12); G.sfx('discover'); G.log(`Saw ${x.name.replace(/^The /, 'the ')}.`);
    G.panel({ type: 'discovery', secret: true, sight: { ...x, kind: 'A sealed page', when: `Seen ${x.fits}` }, reward: { fame, xp, report: G.secretPay(x) }, extra, count: n, total: SECRETS.length, lead: null, set: null });
    G.addXp('adventure', xp);
    if (n === SECRETS.length) { S().captain.points += 2; G.addFame(80); G.toast('Every sealed page is open. Barnaby\'s last note reads: "Now you see it too." Two skill points, fame +80', 'good'); }
    G.autosave(); return true;
  };
  G.secretPay = (x) => Math.round(x.pay * (1 + G.fx('reward')));

  // ---- clues ------------------------------------------------------------------------------
  /** Learns one more thing about a secret and returns it in words, or null when there is nothing left to learn. */
  G.secretClue = (id = null) => {
    const s = S(), open = SECRETS.filter((x) => !seen(x.id) && rec(x.id).clues < 3); if (!open.length) return null;
    // Unfinished ones first, then those whose season is on.
    const score = (x) => (x.id === id ? 9 : 0) + (rec(x.id).clues ? 2 : 0) + (season(x) ? 1 : 0) + (x.id === 'wisps' ? 1 : 0) + G.rng();
    const x = open.sort((a, b) => score(b) - score(a))[0], q = rec(x.id), n = q.clues++; if (q.clues === 3 && !s.quests.tracked) s.quests.tracked = `secret:${x.id}`;
    return `Clue: ${x.clues[n]}`;
  };
  /** For the book: what is known of each sealed page. */
  G.secretPages = () => SECRETS.map((x) => { const q = S().secrets[x.id] || { clues: 0 }; return { id: x.id, found: q.found ?? null, clues: x.clues.slice(0, q.clues), left: 3 - q.clues, name: q.found != null ? x.name : null, sight: x, track: q.found == null && q.clues >= 2 ? `secret:${x.id}` : null, now: season(x), pay: G.secretPay(x) }; });
  G.secretGoal = (id, sea) => {
    const x = secretById[id], q = S().secrets[id]; if (!x || !q || q.found != null) return null; const here = sea && !x.anywhere && inside(x, S().pos);
    const when = q.clues < 3 ? 'You do not know when to look' : !season(x) ? `Wait for ${MONTHS[nextMonth(x)]}` : !hour(x) ? `Look ${x.fits}. This is not the hour` : !sky(x) ? `Look ${x.fits}. The weather is wrong` : 'The season, the hour and the sky are right';
    const out = { title: 'A sealed page', text: here || x.anywhere ? when : `${q.clues < 3 ? 'Search the ringed water' : when}`, building: sea ? null : season(x) ? 'harbour' : 'tavern' };
    if (!x.anywhere && (sea || season(x))) out.target = { lon: x.lon, lat: x.lat, radius: x.radius }; return out;
  };
  const nextMonth = (x) => { let m = monthOf(S().day); for (let i = 0; i < 12 && !x.months.includes(m); i++) m = (m + 1) % 12; return m; };
}

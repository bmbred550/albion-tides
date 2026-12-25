/**
 * Hidden things: the sealed pages (data/secrets.js) and the linked finds (data/relics.js), which exist only once their pages have led there.
 * Noticing, clues and finding. state.secrets[id] = { clues 0-3, open: day (linked finds), found: day, tried: day }.
 * The sea scene asks secretsNow() once a second. A secret is `here` when the ship is in its water in the right season, hour and
 * weather, and `noticed` when the captain is sharp enough. Unnoticed ones can be searched for with the spyglass.
 */
import { toWorld, toGeo } from '../core/geo.js';
import { SECRETS } from './data/secrets.js';
import { RELICS, relicById } from './data/relics.js';
import { TUNE } from './data/tuning.js';
import { monthOf, hourOf, between } from './calendar.js';

const H = TUNE.hidden, FULL = H.clues, RETRY = H.retry; // days before a failed attempt can be made again
const hold = (x) => (x.hours && x.hours[0] > x.hours[1] ? H.night : H.hold); // a noticed thing stays, so that nobody loses it by turning the ship; lights in the night do not outlast the dawn
const HIDDEN = [...SECRETS, ...RELICS.filter((x) => !x.quest)], byId = Object.fromEntries(HIDDEN.map((x) => [x.id, x]));
export function installSecrets(G) {
  G.public.push('secretsNow', 'openSecret', 'findSecret', 'searchHidden', 'weatherWish', 'canSearch');
  const S = () => G.state, rec = (id) => (S().secrets[id] ||= { clues: 0 });
  /** A linked find is not there for anybody who has not read the pages before it. */
  const open = (x) => !x.needs || S().secrets[x.id]?.open != null;
  G.hiddenDef = (id) => byId[id];
  const seen = (id) => S().secrets[id]?.found != null;
  const season = (x) => !x.months || x.months.includes(monthOf(S().day)), hour = (x) => !x.hours || between(hourOf(S().day), x.hours), sky = (x) => x.sky.includes(G.rt.wx?.weather || 'clear');
  const inside = (x, p) => { if (x.anywhere) return true; if (x.north) return toGeo(p.x, p.z).lat > x.north; const w = toWorld(x.lon, x.lat); return Math.hypot(w.x - p.x, w.z - p.z) < x.radius; };
  /** What a captain notices without trying: 10 + skill + whatever the clues have taught. */
  G.passive = (k, more = 0) => 10 + G.skill(k).total + more;
  const sharp = (x) => G.passive(x.notice, H.clue * (S().secrets[x.id]?.clues || 0)) >= x.dc;

  G.secretsNow = (p = S().pos) => {
    const now = S().day, memo = (G.rt.noticed ||= {}), out = [];
    const task = G.taleSpot?.(p); if (task) out.push(task);
    for (const x of HIDDEN) {
      if (!inside(x, p)) continue;
      if (seen(x.id)) { if (x.gift && !G.hasTool(x.gift)) { const w = toWorld(x.lon, x.lat); out.push({ id: x.id, key: `s-${x.id}`, name: G.nameOf(x.id), model: x.model, x: w.x, z: w.z, noticed: true, ready: true, look: 'Go back to the place', anywhere: false, again: true }); } continue; }
      if (!open(x)) continue;
      const fit = season(x) && hour(x) && sky(x), held = now - (memo[x.id] ?? -9) < hold(x); if (!fit && !held) continue;
      if (fit && !held && sharp(x)) { memo[x.id] = now; if (!(now - (rec(x.id).tried ?? -9) < RETRY)) { G.toast(x.sign, 'place'); G.sfx('bell'); } }
      const noticed = now - (memo[x.id] ?? -9) < hold(x);
      if (!noticed && !(now - (G.rt.hunch ?? -9) < 1.2)) { G.rt.hunch = now; G.toast('The lookout rubs his eyes. Something was there, he says, and then it was not.', 'info'); }
      const w = x.anywhere ? p : toWorld(x.lon, x.lat);
      out.push({ id: x.id, key: `s-${x.id}`, name: G.nameOf(x.id), model: x.model, x: w.x, z: w.z, noticed, look: x.look, ready: noticed && !(now - (rec(x.id).tried ?? -9) < RETRY), anywhere: !!(x.anywhere || x.north) });
    }
    return out;
  };
  /** Once the captain is in the right water and season, and knows what to wait for, the weather is not unkind. */
  G.weatherWish = (p = S().pos) => { for (const x of HIDDEN) { const wanted = S().quests.tracked === `secret:${x.id}`; if (seen(x.id) || !open(x) || !(wanted || (S().secrets[x.id]?.clues || 0) >= FULL) || !season(x) || !inside(x, p) || sky(x)) continue; if (x.anywhere && !(wanted && between(hourOf(S().day), [18, 2]))) continue; /* nobody wants a storm every hour of the day */ return x.sky[0]; } return null; };

  // ---- searching the water -------------------------------------------------------------
  G.canSearch = (key) => !(S().day - (G.rt.searched?.[key] ?? -9) < H.again);
  /** A deliberate look for a hidden secret or a shy creature. key: 's-<secret>' or the key of a creature. */
  G.searchHidden = ({ key, id, wild }) => {
    if (!G.canSearch(key)) return G.toast('The lookout\'s eyes are watering. Give him a little time.', 'info');
    (G.rt.searched ||= {})[key] = S().day; const x = wild ? null : byId[id], w = wild ? G.wildDef(id) : null;
    const skill = wild ? (G.skill('eyes').total > G.skill('craft').total ? 'eyes' : 'craft') : x.notice;
    G.attempt({ title: 'Search the water', icon: 'spyglass', check: { skill, study: wild ? 'nature' : null, dc: wild ? w.shy : x.dc, outdoors: !!wild, mods: wild ? [] : [{ label: 'Clues', n: H.clue * rec(id).clues }] }, settle: (r) => {
      if (!r.ok) return { text: G.oneOf(['Water, sky and one gull. The gull seems to know something.', 'Something moves at the edge of your eye. When you turn, it is only the edge of your eye.', 'Nothing. But it is a very particular sort of nothing, and you do not believe in it.']) };
      (G.rt.noticed ||= {})[wild ? key : id] = S().day; return { text: wild ? `There! ${w.sign || 'Something breaks the water.'} Bring the ship closer and use the spyglass.` : x.sign };
    } });
  };

  // ---- the meeting ------------------------------------------------------------------------
  G.openSecret = (id) => {
    if (/^tale:/.test(id)) return G.openTaleSearch(id.slice(5));
    const x = byId[id]; if (x?.site) return G.openWonder(x); if (!x || seen(id)) return; const clues = rec(id).clues, mods = clues ? [{ label: 'Clues', n: clues }] : [];
    G.panel({ type: 'event', icon: 'spyglass', pic: `find-${id}`, theme: x.needs ? 'shore' : 'sea', title: 'Something out of the ordinary', story: true, text: x.scene, choices: [
      ...x.ways.map((c) => { const check = { skill: c.skill, study: c.study, speech: c.speech, dc: c.dc, past: c.past, mate: c.mate, mods }; return { label: c.label, lean: c.lean, check: G.odds(check), run() {
        if (c.lean) G.lean(c.lean);
        G.attempt({ title: c.label, icon: 'spyglass', check, settle: (r) => {
          if (r.ok) { G.pend({ type: 'secret', id, boost: c.study ? 1 : 0 }); return { text: c.win, label: 'Look', then: () => { if (!G.rt.reveal?.(id)) G.findSecret(id); } }; }
          const q = rec(id); q.tried = S().day; const more = q.clues < FULL ? G.secretClue(id) : null;
          return { text: `${c.lose} It may come again.`, rewards: more ? [more] : [] };
        } }); } }; }),
      { label: 'Leave it alone', quiet: true, cancel: true, run() { rec(id).tried = S().day; } }] });
  };
  /** One of the seven wonders: no die opens it, only the place itself does (./site.js). */
  G.openWonder = (x) => { if (!open(x) && !seen(x.id)) return; G.panel({ type: 'event', icon: 'spyglass', pic: `find-${x.id}`, theme: 'ruin', title: seen(x.id) ? G.nameOf(x.id) : 'Something out of the ordinary', story: true, text: x.scene, choices: [{ label: x.enter, star: true, run() { G.enterWonder(x.id); } }, { label: 'Leave it for now', quiet: true, cancel: true, run() { if (!seen(x.id)) rec(x.id).tried = S().day; } }] }); };
  /** It is found: by a sealed page, a linked find, or a quest. */
  G.findSecret = (id) => {
    const x = byId[id] || relicById[id], s = S(), was = s.pending.find((p) => p.type === 'secret' && p.id === id); s.pending = s.pending.filter((p) => p !== was); if (!x || seen(id)) return false;
    rec(id).found = s.day;
    const xp = Math.round(x.pay * 0.6), fame = 12 + Math.round(x.pay / 10), extra = []; if (G.addFortune(1)) extra.push('Fortune +1'); if (G.calm(3)) extra.push('No longer uneasy');
    G.addFame(fame); G.addMorale(12); G.sfx('discover'); G.onFound(id, was?.boost || (x.quest ? 1 : 0)); G.log(`Saw ${G.nameOf(id).replace(/^(The|A|An) /, (m) => m.toLowerCase())}.`);
    G.pageCard(id, { fame, xp, extra }); G.addXp('adventure', xp);
    if (!x.needs && SECRETS.every((o) => seen(o.id))) { S().captain.points += 2; G.addFame(80); G.toast('Every sealed page is open. Barnaby\'s last note reads: "Now you see it too." Two skill points, fame +80', 'good'); }
    G.autosave(); return true;
  };

  // ---- clues ------------------------------------------------------------------------------
  /** Learns one more thing about a secret and returns it in words, or null when there is nothing left to learn. */
  G.secretClue = (id = null) => {
    const s = S(), list = HIDDEN.filter((x) => !seen(x.id) && open(x) && (S().secrets[x.id]?.clues || 0) < FULL); if (!list.length) return null;
    // Unfinished ones first, then those whose season is on.
    const score = (x) => (x.id === id ? 9 : 0) + (S().secrets[x.id]?.clues ? 2 : 0) + (season(x) ? 1 : 0) + (x.id === 'wisps' ? 1 : 0) + G.rng();
    const x = list.sort((a, b) => score(b) - score(a))[0], q = rec(x.id), n = q.clues++; if (q.clues === FULL && !s.quests.tracked) s.quests.tracked = `secret:${x.id}`;
    return `Clue: ${x.clues[n]}`;
  };
  /** Is there anything left to learn from old books? */
  G.cluesLeft = () => HIDDEN.some((x) => !seen(x.id) && open(x) && (S().secrets[x.id]?.clues || 0) < FULL);
  G.secretGoal = (id, sea) => {
    const x = byId[id], q = S().secrets[id]; if (!x || !q || q.found != null || !open(x)) return null; const here = sea && !x.anywhere && inside(x, S().pos);
    const known = q.clues >= FULL || (!!x.needs && !x.months), when = known ? `Look ${x.fits}` : 'You do not know when to look';
    const out = { title: x.needs ? 'Where the pages point' : 'A sealed page', text: here || x.anywhere ? when : `${known ? when : 'Search the ringed water'}`, building: sea ? null : season(x) ? 'harbour' : 'tavern' };
    if (!x.anywhere && (sea || season(x))) out.target = { lon: x.lon, lat: x.lat, radius: x.radius }; return out;
  };
}

/**
 * After the last page: somebody who sailed with the captain takes the ship, and the game goes on. No DOM. Numbers: TUNE.heirs.
 * The world stays as it was: the ship, the Rutter, the tools, the letters and the company. What belonged to the person does not: the heir has an age,
 * skills and a name of their own, and only a part of what the captain knew. The family keeps all the money and the House; a companion gets a part of the money.
 * Somebody who is too young grows up first: the years pass, and the ship waits in London.
 * state.line = { past: [{ name, avatar, age, year, kin }] captains before this one, from: day on which this one took over, or null for the first,
 *   id: who this one is in the party's lists, base: { voyages, wins } counted before that day, role: what they were called before, kin: what the last captain was to them, fresh: 1 until they have been greeted }
 */
import { freshHearts } from './hearts.js';
import { FOLK } from './data/party.js';
import { NATIONS, NATION_IDS } from './data/nations.js';
import { LEANS, SKILLS, SKILL_IDS, MAX_RANK, TRAIT_AT } from './data/skills.js';
import { CAREERS, TITLES, MAX_LEVEL, xpForLevel } from './data/careers.js';
import { SPEECH } from './data/speech.js';
import { SHIPS } from './data/ships.js';
import { DEFAULT_LOOK } from './data/people.js';
import { TUNE } from './data/tuning.js';
import { LONDON, toWorld } from '../core/geo.js';
import { freshCaptain, pointsFor } from './dice.js';
import { freshLife } from './life.js';
import { freshService } from './careers.js';
import { freshHonours } from './honours.js';
import { dateOf, dayOf } from './calendar.js';
import { clamp, num, plural } from './util.js';

const N = TUNE.heirs;
/** What somebody aboard is to the captain: their own child or wife, or from the family that an heir has grown up in (kin, on the person: sibling, parent, or family for all others), or null. ward: the family of a captain who was no relation. */
const tie = (m, p) => p.kin || (m.bond === 'child' || m.bond === 'wife' ? m.bond : null), family = (t) => !!t && t !== 'ward';
/** Where somebody comes from who has no past of the six: by what they do best. */
const PAST_OF = { eyes: 'warrener', craft: 'warrener', wits: 'scholar', hand: 'fisher', tongue: 'merchant', nerve: 'privateer' };
export const freshLine = () => ({ past: [], from: null, id: '', base: { voyages: 0, wins: 0 }, role: '', kin: '', fresh: 0 });
export function repairLine(s) {
  const l = s.line; l.past = l.past.filter((x) => x && typeof x.name === 'string').slice(-40); if (!Number.isFinite(l.from)) l.from = null;
  for (const k of ['voyages', 'wins']) l.base[k] = Math.max(0, Math.round(num(l.base[k])));
}

export function installHeirs(G) {
  G.public.push('heirs', 'succeed', 'line');
  const S = () => G.state, who = (id) => FOLK[id] || S().party.people?.[id] || null;
  const shareOf = (m) => N.share[tie(m, who(m.id)) || 'mate'] || N.share.mate, stage = (m) => TUNE.party.stages.filter((d) => m.days >= d).length - 1;
  /** Days until somebody may command, 0 for all who are old enough. */
  const wait = (born) => { const now = dateOf(S().day), y = now.year - born.y - (now.month < born.m || (now.month === born.m && now.d < born.d) ? 1 : 0); return y >= N.age ? 0 : Math.max(1, dayOf(born.y + N.age, born.m, born.d) - Math.floor(S().day)); };
  /** A birthday: of those born during the game the day is known, of the others only the year. */
  const birth = (p) => { if (!Number.isFinite(p.bornDay)) return { y: p.born, m: 0, d: 1 }; const t = dateOf(p.bornDay); return { y: t.year, m: t.month, d: t.d }; };

  /** Everybody who could go on: { id, name, person, role, age, bond, skills, years: that they need to grow up, ok, why, gold, house }. The family first. */
  G.heirs = () => {
    const s = S(); if (!s.life.ended || s.life.ended.heir) return []; const purse = s.player.gold + s.bank.deposit;
    return G.partyInfo().crew.map((c) => { const m = s.party.crew.find((x) => x.id === c.id), p = who(c.id), days = wait(birth(p)), ill = s.party.edge?.id === c.id, share = shareOf(m); return { ...c, bond: tie(m, p), years: Math.ceil(days / 365), days, ok: !ill, why: ill ? 'Too ill to stand' : null, gold: Math.round(purse * share.gold), house: share.house && s.patrons.house ? s.patrons.house.name : null }; })
      .sort((a, b) => (b.bond === 'child') - (a.bond === 'child') || family(b.bond) - family(a.bond) || b.ok - a.ok);
  };
  G.line = () => S().line;

  // ---- what is left of the captain in somebody else ------------------------------------------------
  function person(c, m, p, share) {
    const s = S(), old = s.captain, k = Math.min(0.9, share.learn + N.stage[stage(m)]), n = freshCaptain(); const best = c.skills[0]?.id || 'hand';
    n.past = p.pasts?.[0] || (m.bond === 'child' ? old.past : null) || PAST_OF[best];
    for (const x of c.skills) if (SKILLS[x.id]) n.skills[x.id] = clamp(Math.round(x.n) + 1, 0, MAX_RANK);
    for (const b of Object.keys(CAREERS)) { const l = clamp(1 + Math.round((s.player.lvl[b] - 1) * k), 1, MAX_LEVEL); s.player.lvl[b] = l; s.player.xp[b] = xpForLevel(l); }
    n.points = Math.min(N.points, n.points + pointsFor(s.player.lvl) + (p.grade || 1) - 1);
    for (const f of Object.keys(n.study)) n.study[f] = Math.round((old.study[f] || 0) * k); if (p.field) n.study[p.field] = Math.max(n.study[p.field], TUNE.study.ranks[N.field + (p.grade || 1)]);
    for (const id of Object.keys(old.speech)) n.speech[id] = Math.round(old.speech[id] * k); for (const [id, l] of Object.entries(p.speaks || {})) if (SPEECH[id]) n.speech[id] = Math.max(n.speech[id] || 0, TUNE.speech.levels[Math.min(l, TUNE.speech.levels.length - 1)]);
    const L = LEANS[p.likes]; if (L) { n.lean[L.axis] = TRAIT_AT * L.sign; n.traits[L.axis] = p.likes; }   // what they liked in others is what they are
    n.fortune = Math.max(n.fortune, 1) + (c.friend ? 1 : 0); n.rolls = 1; n.scenes = old.scenes;
    for (const [id, v] of Object.entries(old.mates)) if (id !== c.id) n.mates[id] = clamp(v, TUNE.dice.leaveAt + 1, TUNE.dice.friendAt - 1);   // they stay for the ship, and have yet to make up their minds
    return n;
  }
  /** Trust in a name is lent to whoever carries it on; a quarrel is forgotten sooner. */
  function standing(share) {
    const s = S(), was = s.service, v = s.service = freshService(), P = s.patrons; v.met = was.met;
    for (const n of NATION_IDS) { const at = NATIONS[n].start; v.trust[n] = Math.round(at + (num(was.trust[n], at) - at) * (was.trust[n] > at ? share.trust : 0.5)); }
    for (const b of Object.keys(CAREERS)) v.credit[b] = s.player.xp[b];
    for (const id of Object.keys(P.trust)) P.trust[id] = Math.floor(P.trust[id] * share.trust); P.honours = {}; P.rest = {}; s.flags.patronFriend = {}; if (!share.house) P.house = null;
  }
  /** The years until a child can command: the others go their own ways, and the ship lies in London. */
  function growUp(days, id) {
    const s = S(), sh = s.ship, st = SHIPS[sh.classId], w = toWorld(LONDON.lon, LONDON.lat); s.day = Math.floor(s.day + days) + TUNE.start.hour % 1;
    for (const m of [...s.party.crew]) if (m.id !== id && !tie(m, who(m.id))) G.leaveParty(m.id, true); s.party.edge = null; s.west.voyage = null; s.mode = 'city'; s.pos = { x: w.x, z: w.z, heading: LONDON.heading ?? Math.PI / 2 }; s.flags.towed = null;
    sh.hull = G.shipStats().maxHull; sh.sails = 1; sh.crew = Math.max(sh.crew, st.crewMin); s.party.heard = {}; G.keepFamily?.();
  }
  /** Nobody takes over a wreck without water: there is always a little more than the captain said. */
  function makeReady() {
    const s = S(), sh = s.ship, st = G.shipStats(); sh.crew = Math.max(sh.crew, st.crewMin); sh.hull = Math.max(sh.hull, Math.round(st.maxHull * N.hull)); sh.sails = Math.max(num(sh.sails), 0.5); sh.morale = Math.max(sh.morale, N.morale); sh.fatigue = Math.min(sh.fatigue, 50);
    const least = Math.ceil(G.dailyUse() * N.stores); for (const k of ['food', 'water']) sh[k] = Math.max(sh[k], least);
  }

  /** Puts one of them in the captain's place. The page of the dead captain has been kept already. */
  G.succeed = (id) => {
    const s = S(), ended = s.life.ended, h = G.heirs().find((x) => x.id === id); if (!h?.ok) return { ok: false };
    const m = s.party.crew.find((x) => x.id === id), p = who(id), share = shareOf(m), old = s.player, kin = h.bond, born = birth(p), last = s.day, before = { age: ended.age, year: dateOf(s.day).year }; ended.heir = h.name; G.keepLife(ended);
    for (const x of [...s.party.crew]) if (x.bond === 'wife' && !who(x.id).kin) who(x.id).role = `Widow of ${old.name}`;
    if (h.days) growUp(h.days, id); const c = { ...h, ...G.partyInfo().crew.find((x) => x.id === id) }, look = { ...DEFAULT_LOOK, ...(who(id).look || {}) };
    const loan = s.bank; for (const [o, k] of [[old, 'gold'], [loan, 'deposit']]) o[k] = Math.round(o[k] * share.gold);
    const L = s.line; L.past.push({ name: old.name, avatar: old.avatar, ...before, kin: kin || 'mate' }); L.past = L.past.slice(-40); L.id = id; L.role = c.role || ''; L.kin = kin === 'child' ? 'parent' : kin === 'wife' ? 'spouse' : family(kin) ? 'family' : 'captain'; L.base = { voyages: s.flags.voyages, wins: s.flags.wins }; L.fresh = 1;
    s.captain = person(c, m, p, share); standing(share);
    old.name = String(c.name).slice(0, 24); old.avatar = look; old.fame = Math.round(old.fame * share.fame); old.titleIdx = TITLES.filter((t) => t.fame <= old.fame).length - 1; old.title = TITLES[old.titleIdx].name;
    const won = Object.keys(s.honours.won).concat(s.honours.line || []); s.honours = { ...freshHonours(), line: [...new Set(won)] };
    G.leaveParty(id, true); s.party.form = null; s.party.gone[id] = { day: Math.floor(s.day), age: c.age, place: '', home: 1, captain: 1 }; L.from = s.day;
    for (const x of s.party.crew) { const q = who(x.id), t = tie(x, q); if (!t || FOLK[x.id]) continue; q.kin = q.mother === id ? undefined : !family(kin) ? 'ward' : (kin === 'child' && t === 'child') || (kin === 'sibling' && t === 'sibling') ? 'sibling' : q.id === who(id).mother ? 'parent' : 'family'; }   // the others are the same to the ship, and something else to the new captain
    if (!FOLK[id]) who(id).kin = 'self'; s.hearts = freshHearts(); // whom the last captain courted, and married, is not this one's business
    // what was told of the last captain stays in the calendar, but it is not this captain's life
    const story = s.life.story.map((x) => ({ ...x, old: 1 })), day = Math.floor(s.day); s.life = { ...freshLife(), born, day, abed: s.day + TUNE.life.abed, story: [...story, { day: last, text: `${ended.name} died ${ended.cause}.`, icon: 'moonstar', old: 1 }] };
    G.mark(`Took command of the ${s.ship.name}.`, 'ship'); s.life.hp = Math.max(Math.ceil(G.maxHealth() / 2), Math.round(G.maxHealth() * num(m.hp, TUNE.party.health) / TUNE.party.health)); if (c.days) s.life.hp = G.maxHealth();
    for (const k of ['blessed', 'inChar', 'lesson']) delete s.flags[k]; Object.assign(s.flags, { freshDay: s.day, outDay: s.day, laidUp: 0, month: dateOf(s.day).month });
    s.log.unshift({ day: s.day, text: `${c.name} is the captain now.` }); s.pending = s.west.voyage ? [{ type: 'west', id: 'west' }] : [];
    G.rt = { battle: null, lastEvent: s.day, pirateDay: s.day, warned: {}, spawned: {} }; makeReady(); if (c.days) { G.refreshMarket(true); G.refreshBoards(true); }
    G.playing = true; G.emit('shipchange', s.ship); G.autosave(); return { ok: true };
  };

  // ---- the first morning --------------------------------------------------------------------------
  const resumeElse = G.resumeLife; G.resumeLife = () => { if (resumeElse()) return true; if (S().line.fresh) greet(); return false; };
  function greet() {
    const s = S(), L = s.line, was = L.past.at(-1), sea = s.mode === 'sea', grown = was.year < dateOf(s.day).year - 1, name = was.name;
    const text = grown ? `The ${s.ship.name} has lain in the river for ${plural(dateOf(s.day).year - was.year, 'year')}, and somebody has kept her dry. In the cabin is a chair that you used to be too small for.`
      : sea ? `They put ${name} over the side at first light, with a round shot at the feet and the good hat on. Then nobody moves. It takes you a while to see that they are all looking at you.` : `They have buried ${name} within sight of the masts. When you come back aboard, somebody has put the Rutter on the table, open at the first blank page.`;
    G.panel({ type: 'event', icon: 'ship', pic: 'heir', theme: sea ? 'sea' : 'city', title: `Captain ${s.player.name}`, good: true, outcome: true, text, rewards: [`The ${s.ship.name}`, 'The Albion Rutter', ...(s.captain.points ? [`${plural(s.captain.points, 'skill point')} to place, in the journal under Captain`] : [])], choices: [{ label: 'Take command', cancel: true, run() { L.fresh = 0; G.autosave(); } }] });
  }

  // ---- in the journal, and on the next last page -----------------------------------------------------
  const infoElse = G.captainInfo; G.captainInfo = () => { const x = infoElse(), L = S().line; return L.from == null ? x : { ...x, pastName: L.role || x.pastName, pastText: `Took over from ${L.past.at(-1).name} in ${dateOf(L.from).year}.` }; };
  /** What somebody of the family is to this captain, for those whom party.js has no word for. */
  const word = (p) => (!p.kin ? null : p.kin === 'sibling' ? (p.girl ? 'Your sister' : 'Your brother') : p.kin === 'parent' ? 'Your mother' : p.kin === 'ward' ? 'The last captain\'s family' : 'Of your family');
  const party = G.partyInfo; G.partyInfo = () => { const x = party(); return { ...x, crew: x.crew.map((c) => ({ ...c, tie: c.tie || word(who(c.id)) })), gone: x.gone.filter((g) => !g.captain) }; };
}

/**
 * The captain's family aboard: the wife as a member of the party, a child perhaps every year, and what becomes of them. Words: data/family.js. Numbers: TUNE.family. No DOM.
 * They are members like all others (party.js), with bond 'wife' or 'child'. A person made here is kept in state.party.people[id]; besides what everybody has, a child has
 *   mother: id of the woman    girl    bornDay    root: { sire, dam, own }, the three skills that it can have: the captain's best, the mother's, and one of its own
 *   kin: 'sibling' once a brother or sister is the captain (heirs.js): then it still grows up, but is no child of the captain
 *   taught: { sire, dam, own }, how often it learned from each    gifts: what that comes to when it is grown; skills are what there is of it by now    step: how many of YEARS_OF have been told
 * state.hearts.wed.next is the day on which the next year of the marriage is over; state.hearts.cradle is a birth that has not been told yet.
 */
import { girlById } from './data/hearts.js';
import { ABOARD, AGES, GROWN, BENT, YEARS_OF, TEACH, BORN, CAPTAINS, SMALL, TALL, CHILD_FULL, CHILD_LAST } from './data/family.js';
import { SKILLS, SKILL_IDS } from './data/skills.js';
import { SPEECH } from './data/speech.js';
import { TUNE } from './data/tuning.js';
import { dateOf } from './calendar.js';
import { harbourById } from '../core/geo.js';
import { clamp, pick } from './util.js';

const N = TUNE.family, ROOTS = ['sire', 'dam', 'own'];
const put = (text, n, m) => text.replace(/\{n\}/g, n).replace(/\{m\}/g, m || '');
const mix = (a, b, t = 0.5) => [16, 8, 0].reduce((n, sh) => n | (Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) << sh), 0);

/** The woman of data/hearts.js as somebody who can be in the party. */
export function wifePerson(g) {
  const w = ABOARD[g.id], bent = [...new Set([...BENT[g.skill].posts, ...BENT[g.second].posts])];
  return { id: g.id, name: g.name, role: 'Married to you', born: dateOf(0).year - g.age, home: g.town, side: 'adventure', grade: 1, skill: g.skill, skills: { [g.skill]: N.wife[0], [g.second]: N.wife[1] }, posts: bent, as: g.skill === 'nerve' || g.second === 'nerve' ? ['gunner'] : [], speaks: g.speech ? { [g.speech]: 5 } : {}, field: BENT[g.skill].field, likes: g.temper, dislikes: TUNE.hearts.against[g.temper], pasts: [], look: { ...g.look, apron: null }, join: g.yes, full: w.full, leave: w.full, sea: w.sea, last: w.last };
}
/** What a child can do when it is grown: one point for each of the three roots, one more each time it learned from it. */
export function childSkills(c) { const out = {}; for (const k of ROOTS) out[c.root[k]] = clamp((out[c.root[k]] || 0) + 1 + c.taught[k], 0, N.best); return out; }
/** Brings everything about a child that follows from its age and its lessons up to date. */
export function shapeChild(c, age) {
  c.gifts = Object.fromEntries(Object.entries(childSkills(c)).sort((a, b) => b[1] - a[1])); c.skill = Object.keys(c.gifts)[0]; const grown = age >= N.grown, share = N.share.filter(([from]) => age >= from).at(-1)[1];
  c.skills = Object.fromEntries(Object.entries(c.gifts).map(([k, n]) => [k, Math.round(n * share)]).filter(([, n]) => n));
  const tongue = girlById[c.mother]?.speech; c.speaks = SPEECH[tongue] && age >= 3 ? { [tongue]: age < 10 ? 2 : 4 } : {}; c.child = !grown; c.role = grown ? GROWN[c.skill] : AGES.filter(([from]) => age >= from).at(-1)[1]; c.field = BENT[c.skill].field;
  c.posts = age < N.useful ? [] : [...new Set(Object.keys(c.gifts).slice(0, 2).flatMap((k) => BENT[k].posts))].filter((p) => grown || p !== 'gunner'); c.as = !grown ? [] : c.gifts.nerve ? ['gunner'] : [];
  c.sea = age < 3 ? [`*${c.name} is asleep, and so nobody drops anything*`] : age < 12 ? SMALL : TALL; c.look.build = age < 13 ? 'child' : c.tall; return c;
}

export function installFamily(G) {
  G.public.push('family');
  const S = () => G.state, H = () => S().hearts, P = () => S().party, people = () => P().people || {}, ageNow = (c, day = S().day) => Math.max(0, Math.floor((day - c.bornDay) / 365.25));
  const born = () => Object.values(people()).filter((c) => c.root), kids = () => born().filter((c) => !c.kin), alive = () => born().filter((c) => !P().gone[c.id] && G.aboard(c.id)), calm = () => !S().life.dying && !S().life.ended && !P().edge && (!G.rt.battle || G.rt.battle.done);

  G.roomForWife = () => (G.berthFree() ? null : 'Every berth is taken. Somebody would have to stay ashore');
  G.weds = (g) => { const m = G.enrol(wifePerson(g), { bond: 'wife', growth: 'spouse' }); if (m) S().captain.mates[g.id] = TUNE.dice.friendAt; return m; };
  const face = (c) => ({ id: c.id, name: c.name, role: c.role, building: null, look: c.look, lines: [] });

  /** Brings all children up to date. */
  G.keepFamily = () => { for (const c of alive()) shapeChild(c, ageNow(c)); };

  /** The three things that a child can turn out to be good at. */
  function roots(g) {
    const c = S().captain.skills, sire = [...SKILL_IDS].sort((a, b) => c[b] - c[a])[0], dam = g.skill === sire ? g.second : g.skill, left = SKILL_IDS.filter((k) => k !== sire && k !== dam); return { sire, dam, own: pick(G.rng, left) };
  }
  const chance = (g) => { const age = dateOf(S().day).year - dateOf(0).year + g.age, n = alive().filter((c) => !c.kin).length; return age > N.until || n >= N.most ? 0 : N.chance[n]; };
  /** The years of the marriage that are over. */
  function years() {
    const h = H(), w = h.wed; if (!w) return; if (P().gone[w.id] || !G.aboard(w.id)) { h.was.push({ id: w.id, from: w.day, to: P().gone[w.id]?.day ?? Math.floor(S().day) }); h.wed = null; return; }
    while (S().day >= w.next) { const day = w.next; w.next += N.every; if (!h.cradle && G.rng() < chance(girlById[w.id])) h.cradle = { day, girl: G.rng() < 0.5, mother: w.id }; }
  }
  const names = (g, girl) => { const had = new Set(born().map((c) => c.first)), left = (list) => list.filter((n) => !had.has(n)), own = left(girl ? g.girls : g.boys), ours = left(CAPTAINS[girl ? 'girl' : 'boy']); return [...own.slice(0, 2), ...ours.slice((kids().length * 2) % Math.max(1, ours.length)).slice(0, 1), ...own.slice(2)].slice(0, 3); };
  function birth() {
    const h = H(), b = h.cradle, g = girlById[b.mother]; if (!g || G.rt.cradle) return !!G.rt.cradle; G.rt.cradle = true; const late = S().day - b.day > 60;
    const name = (first) => { G.rt.cradle = false; if (h.cradle !== b) return; h.cradle = null; const c = G.bear(b, first); G.sfx('fanfare'); G.addMorale(N.joy); G.addFortune(1); G.log(`${c.name} was born, to you and ${g.first}.`, 'heart'); G.autosave(); next(); };
    G.panel({ type: 'event', icon: 'heart', pic: 'cradle', theme: S().mode === 'sea' ? 'sea' : 'city', title: b.girl ? 'A daughter' : 'A son', good: true, text: `${BORN[kids().length % BORN.length]} ${late ? 'That was some time ago, and there is still no name.' : `${g.first} asks what the name is going to be.`}`, choices: names(g, b.girl).map((n, i) => ({ label: n, icon: 'quill', cancel: i === 0, run: () => name(n) })) }); return true;
  }
  /** A child, made from both. */
  G.bear = (b, first) => {
    const s = S(), g = girlById[b.mother], me = s.player.avatar, hers = g.look, r = G.rng, id = `child${born().length + 1}`, last = s.player.name.split(' ').at(-1), dress = b.girl ? pick(r, [0x7a3a4a, 0x4f6b8a, 0x6b7a4a]) : null, coat = dress ?? pick(r, [0x2f5a7a, 0x7a4a2a, 0x4f6b4a]);
    const likes = r() < 0.5 ? Object.values(s.captain.traits)[0] || g.temper : g.temper;
    const c = { id, first, name: `${first} ${last}`, girl: b.girl, mother: g.id, bornDay: b.day, born: dateOf(b.day).year, home: s.mode === 'city' && harbourById[G.port()] ? G.port() : null, side: 'adventure', grade: 1, pasts: [], speaks: {}, root: roots(g), taught: { sire: 0, dam: 0, own: 0 }, step: 0, likes, dislikes: TUNE.hearts.against[likes], tall: r() < 0.5 ? me.build || 'slim' : hers.build,
      look: { ...hers, skin: mix(me.skin, hers.skin, 0.35 + 0.3 * r()), hair: r() < 0.5 ? me.hair : hers.hair, hairStyle: b.girl ? 'long' : 'short', beard: 'none', coat, dress, apron: null, cloak: null, trim: me.trim ?? hers.trim, hatStyle: 'none', ruff: false, build: 'child' }, join: 'Here I am.', full: CHILD_FULL, leave: CHILD_FULL, last: put(CHILD_LAST, first) };
    G.enrol(shapeChild(c, ageNow(c)), { bond: 'child', free: true, growth: 'child' }); S().captain.mates[id] = 2; return people()[id];
  };

  /** The next year of a child that the ship has noticed, and that has not been told. */
  function growing() {
    for (const c of alive()) { const y = YEARS_OF[c.step], nth = born().indexOf(c), line = y && put(y.text[nth % y.text.length], c.first); if (!y || ageNow(c) < y.age) continue; if (G.rt.growing) return true;
      if (ageNow(c) >= y.age + N.missed) { if (y.teach) c.taught[pick(G.rng, ROOTS)]++; c.step++; shapeChild(c, ageNow(c)); return growing(); } // nobody was there to ask: the child has found its own way
      const mum = girlById[c.mother], here = G.aboard(c.mother);
      if (!y.teach && y.age < N.grown) { c.step++; G.toast(line, 'good'); G.log(line); continue; }
      G.rt.growing = true; const over = (text, r) => { G.rt.growing = false; c.step++; shapeChild(c, ageNow(c)); G.autosave(); G.panel({ type: 'talk', person: face(c), narrated: true, text, rewards: r, choices: [{ label: 'Go on', cancel: true, run: next }] }); };
      const told = born().reduce((n, x) => n + x.taught.sire + x.taught.dam + x.taught.own, 0), lesson = (k) => () => { c.taught[k]++; over(put(TEACH[k].reply[told % TEACH[k].reply.length], c.first, mum.first), [`${c.first} is learning: ${SKILLS[c.root[k]].name}`]); };
      if (y.teach) G.panel({ type: 'event', icon: 'crew', pic: `child-${y.age}`, theme: S().mode === 'sea' ? 'sea' : 'city', title: `${c.first} is ${ageNow(c)}`, good: true, text: line, choices: ROOTS.filter((k) => k !== 'dam' || here).map((k, i) => ({ label: put(TEACH[k].label, c.first, mum.first), icon: SKILLS[c.root[k]].icon, cancel: i === 0, run: lesson(k) })) });
      else { G.log(`${c.name} came of age.`, 'crew'); G.sfx('fanfare'); G.rt.growing = false; c.step++; shapeChild(c, ageNow(c)); G.autosave(); G.panel({ type: 'event', icon: 'crew', pic: 'child-16', theme: S().mode === 'sea' ? 'sea' : 'city', title: `${c.name}, ${c.role.toLowerCase()}`, good: true, outcome: true, text: line, rewards: Object.entries(c.gifts).map(([k, n]) => `${SKILLS[k].name} ${n}`), choices: [{ label: 'Shake hands, as one does with a sailor', cancel: true, run: next }] }); }
      return true; }
    return false;
  }
  /** One thing at a time, and only while the ship is at peace. */
  function next() { years(); if (!calm()) return false; G.keepFamily(); return H().cradle ? birth() : growing(); }
  const liveElse = G.live; G.live = (o = {}) => { liveElse(o); if (!H()) return; years(); if (!o.quiet) next(); };
  const flushElse = G.flushEdge; G.flushEdge = () => { flushElse(); next(); };
  const resumeElse = G.resumeLife; G.resumeLife = () => { G.rt.cradle = G.rt.growing = false; return resumeElse() || next(); };

  const and = (l) => l.join(', ').replace(/, ([^,]*)$/, ' and $1');
  /** { wife, since, children } for the journal and the last page. */
  G.family = () => ({ wife: H().wed ? girlById[H().wed.id].name : null, since: H().wed ? dateOf(H().wed.day).year : null, children: kids().map((c) => ({ id: c.id, name: c.name, age: ageNow(c), mother: girlById[c.mother]?.name, gone: !!P().gone[c.id] })) });
  G.familyWords = () => { const f = G.family(), was = H().was.map((x) => girlById[x.id].name), left = f.children.filter((c) => !c.gone).map((c) => c.name); return [f.wife ? `The captain was married to ${f.wife}.` : was.length ? `The captain had been married to ${and(was)}, and never said much about it.` : '', left.length ? `${and(left)} ${left.length > 1 ? 'were born aboard, and call' : 'was born aboard, and calls'} the ship home.` : ''].filter(Boolean).join(' '); };
}

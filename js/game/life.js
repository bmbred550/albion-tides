/**
 * The captain's own life: age, health, sickness, wounds, the rolls at the edge of death, and the last page.
 * Health is small and comes back slowly. At nothing, the captain rolls as in the old games: a d20 against 10, three good ones before
 * three bad ones. A 20 is up at once, a 1 counts twice, and Fortune can be spent once. Who comes back keeps a scar.
 * State lives in state.life (see freshLife). What happened is kept in life.story, for the last page.
 * Until the opening story is over nobody falls ill and nobody dies.
 */
import { harbourById } from '../core/geo.js';
import { BODY, YEARS, ILLS, ILL_IDS, CARE, SCARS, CAUSES, REMEMBERED, FAR, SEASONS_ASHORE, BIRTHDAYS } from './data/life.js';
import { TUNE } from './data/tuning.js';
import { MONTHS, dateOf } from './calendar.js';
import { PASTS, LEANS, SKILLS } from './data/skills.js';
import { FIELDS } from './data/fields.js';
import { REGIONS, VILLAINS, regionAt } from './data/seas.js';
import { ENTRIES } from './discoveries.js';
import { clamp, num, pick, plural } from './util.js';

const T = TUNE.life;
export const freshLife = () => ({ born: null, hp: null, mend: 0, day: 0, ill: null, rot: null, had: {}, scars: [], wear: 0, sea: 0, abed: 0, seasons: 0, drill: 0, drilled: 0, story: [], dying: null, ended: null });
/** Makes a loaded life safe. old: the save is from before captains could die; its log becomes the first pages of the story. */
export function repairLife(s, old) {
  const l = s.life; if (old) { l.day = Math.floor(s.day); l.story = s.log.filter((x) => x && KEEP.test(x.text)).map((x) => ({ day: x.day, text: x.text })).reverse(); }
  if (!l.born || ![l.born.y, l.born.m, l.born.d].every(Number.isFinite) || l.born.d < 1) l.born = null;
  l.hp = Number.isFinite(l.hp) ? l.hp : null; if (!ILLS[l.ill?.id]) l.ill = null; else Object.assign(l.ill, { good: num(l.ill.good), days: num(l.ill.days), care: CARE[l.ill.care] ? l.ill.care : null });
  l.scars = l.scars.filter((x) => SCARS.some((c) => c.id === x?.id)).slice(0, T.maxScars); l.story = l.story.filter((x) => x && typeof x.text === 'string' && Number.isFinite(x.day)).slice(-400);
  if (l.dying && !(num(l.dying.good, -1) >= 0 && num(l.dying.bad, -1) >= 0)) l.dying = null; if (l.ended && !(Array.isArray(l.ended.stats) && Array.isArray(l.ended.years))) l.ended = null;
  return l;
}
/** Lines of an old log that are worth a place in a life. */
const KEEP = /^(Bought a|Captured|Named|Story:|Paid|Became known|Finished|Answered a sealed|Spoke to everybody|The Albion Rutter|Towed)|has become a true friend/;
const hash = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const long = (day) => { const d = dateOf(day); return `${d.d} ${MONTHS[d.month]} ${d.year}`; };

/** A life holds too many finds to go through them all again, so the last page tells of the hardest ones only. Everything else that happened stays. */
const onLastPage = (x) => !x.stars || x.stars >= T.lastPageStars;
/** The years of a kept life, for the last page. Lives written down before 1.9.3 hold every find, without its stars: those go by their name. */
export const lastYears = (life) => life.years.map((y) => ({ ...y, items: y.items.map((x) => (x.stars || x.icon !== 'sight' || !/^Drew /.test(x.text) ? x : { ...x, stars: ENTRIES.find((e) => x.text.toLowerCase() === `drew ${e.name.toLowerCase()}.`)?.stars || 1 })).filter(onLastPage) })).filter((y) => y.items.length);

export function installLife(G) {
  G.public.push('lifeInfo', 'hurt', 'die', 'seasonPlans', 'spendSeason', 'nursePlan', 'nurse', 'edge', 'chronicle');
  const S = () => G.state;
  /** The life, with a birthday. The day comes from the name, so that it is always the same one. */
  const L = () => { const l = S().life; if (!l.born) beBorn(l); if (l.hp == null) l.hp = most(l); return l; };
  const beBorn = (l) => { const k = hash(S().player.name), B = BODY[S().captain.past] || { age: 22 }, m = (k >>> 9) % 12, d = 1 + (k >>> 4) % 28, now = dateOf(0); l.born = { y: now.year - B.age - (m > now.month || (m === now.month && d > now.d) ? 1 : 0), m, d }; };
  /** A new past means another childhood. */
  G.childhood = () => { const l = S().life; l.born = null; l.hp = null; L(); };
  const ageAt = (day) => { const b = L().born, t = dateOf(day); return t.year - b.y - (t.month < b.m || (t.month === b.m && t.d < b.d) ? 1 : 0); };
  G.age = () => ageAt(S().day);
  const hardy = () => BODY[S().captain.past]?.hardy || 0;
  const most = (l, raw) => { const n = T.health + hardy() + Math.floor((Object.values(S().player.lvl).reduce((a, b) => a + b, 0) - 3) / T.perLevels) - l.scars.length - l.wear; return raw ? n : Math.max(T.leastHealth, n); };
  G.maxHealth = () => most(L());
  /** The opening story is gentle: no sickness, and no wound takes the last of anybody's health. */
  G.tender = () => S().story.step < T.from;
  const dieOf = (n) => 1 + Math.floor(G.rng() * n);
  G.mark = (text, icon) => { const l = S().life; l.story.push({ day: S().day, text, icon }); if (l.story.length > 400) l.story.splice(0, l.story.length - 400); };

  // ---- what years, scars and sickness do to the dice ------------------------------------
  G.lifeParts = (skill) => {
    const l = L(), a = G.age(), y = (YEARS[skill] || []).filter(([from]) => a >= from).at(-1), out = y ? [{ label: y[1] > 0 ? 'Experience' : 'Years', n: y[1] }] : [];
    for (const x of l.scars) { const c = SCARS.find((q) => q.id === x.id); if (c.skill[skill]) out.push({ label: c.name, n: c.skill[skill] }); } return out;
  };
  G.illPart = () => { const i = S().life.ill; return i ? { label: ILLS[i.id].name, n: CARE[i.care]?.odds ?? CARE.deck.odds } : null; };
  /** The body, as the dice see it: for saves against sickness and years. */
  G.body = () => {
    const parts = [], add = (label, n) => { if (n) parts.push({ label, n }); }, a = G.age(), sh = S().ship, c = S().captain, sea = S().mode === 'sea';
    add('Hardy', hardy()); add('Years', -Math.max(0, Math.floor((a - 40) / 8))); if (sea) { add('Worn out', sh.fatigue > 60 ? -2 : 0); add('Hungry', sh.food <= 0 || sh.water <= 0 ? -3 : 0); const w = G.partyNurse(); if (w) add(`${w.name} looks after you`, 1 + w.n); }
    return { name: 'Health', icon: 'health', parts };
  };
  const save = (dc, mods = [], body = true) => G.throwDie({ body, dc, mods });
  const against = (r) => `${r.total} against ${r.dc}`;

  // ---- the days ------------------------------------------------------------------------
  const world = (day, o) => {
    const s = S(), d = dateOf(day), sea = o.sea ?? s.mode === 'sea', w = G.rt.wx?.weather || 'clear';
    return { sea, abroad: G.abroad(), month: d.month, year: d.year, fresh: Math.max(0, day - (s.flags.freshDay ?? day)), out: Math.max(0, day - (s.flags.outDay ?? s.flags.departDay ?? day)), tired: s.ship.fatigue, hungry: sea && (s.ship.food <= 0 || s.ship.water <= 0), crowded: s.ship.crew > G.shipStats().crewMax * 0.8,
      storm: sea && w === 'storm', wet: sea && (w === 'storm' || w === 'rain'), marsh: sea && regionAt(s.pos.x, s.pos.z) === 'estuary', ...o };
  };
  /** Lives through every day that has passed since it was last called. o: { sea, nursed, quiet } */
  G.live = (o = {}) => {
    const l = L(), to = Math.floor(S().day); if (l.ended || l.dying) return; if (l.day > to) l.day = to;
    for (let n = 0; l.day < to && !l.ended && !l.dying && n < 4000; n++) { l.day++; aDay(l, l.day, o); }
  };
  function aDay(l, day, o) {
    const w = world(day, o), d = dateOf(day), say = (t, k) => { if (!o.quiet) G.toast(t, k); }; if (w.sea) l.sea++;
    if (d.month === l.born.m && d.d === l.born.d) birthday(l, day, say); if (l.dying) return;
    if (l.ill) sickDay(l, w, o, say);
    else {
      l.mend += o.nursed ? T.mend.nursed : w.sea ? (w.hungry ? 0 : T.mend.sea) : T.mend.shore; while (l.mend >= 1) { l.mend--; l.hp = Math.min(most(l), l.hp + 1); }
      if (!G.tender()) catching(l, w, o, say);
    }
    if (w.hungry && !G.tender() && !l.dying) { const n = G.hurt(1 + dieOf(2), 'hunger'); if (n) say(`You are weak with ${S().ship.water <= 0 ? 'thirst' : 'hunger'}. Health -${n}`, 'bad'); }
  }
  function catching(l, w, o, say) {
    if (l.rot != null && l.day >= l.rot) { l.rot = null; if (!save(ILLS.rot.dc(w)).ok) return fallIll('rot', o); }
    const list = ILL_IDS.map((id) => [id, ILLS[id].p(w)]).filter((x) => x[1] > 0); let r = G.rng();
    for (const [id, p] of list) {
      if ((r -= p * T.sickly) >= 0) continue; const x = save(ILLS[id].dc(w), was(l, id)); if (!x.ok) return fallIll(id, o);
      say(`${ILLS[id].name} comes near you, and passes on: ${against(x)}.`, 'info'); return;
    }
  }
  const was = (l, id) => (l.had[id] ? [{ label: 'You have had it before', n: T.immune }] : []);
  function fallIll(id, o = {}) {
    const l = L(); if (l.ill || l.ended) return; l.ill = { id, good: 0, days: 0, care: o.quiet ? 'bunk' : null }; S().life.story.push({ day: l.day, text: `Fell ill: ${ILLS[id].name.toLowerCase()}.`, icon: ILLS[id].icon }); G.emit('hurt', { n: 0 });
    if (!o.quiet) askCare();
  }
  G.fallIll = fallIll;
  function askCare() {
    const i = L().ill, I = i && ILLS[i.id]; if (!I) return;
    G.panel({ type: 'event', icon: I.icon, pic: `ill-${i.id}`, theme: S().mode === 'sea' ? 'sea' : 'city', title: I.name, good: false, text: `${I.text} ${I.tip}`, sick: true, choices: Object.entries(CARE).filter(([, c]) => !c.needs || G.meets(c.needs).ok).map(([id, c]) => ({ label: c.label, hint: c.hint, lean: c.lean, opened: G.openedBy(c.needs), cancel: id === 'bunk', run() {
      i.care = id; if (c.lean) G.lean(c.lean); if (c.morale) G.addMorale(c.morale); G.panel({ type: 'event', icon: I.icon, title: I.name, outcome: true, good: true, text: `${c.text} Every day that it lasts, the dice decide whether you hold on.`, choices: [{ label: 'Carry on', cancel: true, run() {} }] }); } })) });
  }
  function sickDay(l, w, o, say) {
    const i = l.ill, I = ILLS[i.id]; if (I.cure?.(w) || (i.id === 'scurvy' && !w.sea)) return better(l, say);
    const r = save(I.dc(w), [{ label: 'Care', n: o.nursed ? 6 : CARE[i.care]?.care || 0 }, ...was(l, i.id)]); i.days++;
    if (r.ok) { if (++i.good >= I.need) return better(l, say); return say(`${I.name}, day ${i.days}: ${against(r)}. You hold on.`, 'info'); }
    const n = G.hurt(dieOf(I.hurt), null, i.id); say(`${I.name}, day ${i.days}: ${against(r)}. Health -${n}`, 'bad');
  }
  function better(l, say) { const { id } = l.ill; l.ill = null; l.had[id] = (l.had[id] || 0) + 1; l.story.push({ day: l.day, text: `Got over ${ILLS[id].name.toLowerCase().replace(/^the /, 'the ')}.`, icon: 'health' }); say(ILLS[id].better, 'good'); }
  function birthday(l, day, say) {
    const a = ageAt(day), was = G.maxHealth(); if (a % 10 === 0) l.story.push({ day, text: `Turned ${a}.`, icon: 'sun' }); say(BIRTHDAYS[a] || `You are ${a} today.`, 'info');
    if (a < T.old.from || G.tender()) return; const r = save(T.old.dc + Math.floor((a - T.old.from) / T.old.each)); if (r.ok) return;
    l.wear += r.crit === 'low' ? 2 : 1; l.hp = Math.min(l.hp, most(l)); if (most(l) < was) say(`The year has cost you something. Most health is now ${most(l)}.`, 'bad');
    if (most(l, true) < T.leastHealth || r.total <= r.dc - 10) { l.hp = 0; toEdge(l, 'age'); }
  }

  // ---- wounds -----------------------------------------------------------------------------
  /** Takes health. cause: a key of CAUSES, or null with `ill`. Returns what was lost. At nothing, the edge follows after the panel that is up. */
  G.hurt = (n, cause, ill = null) => {
    const l = L(); if (l.ended || l.dying || !(n > 0)) return 0; const was = l.hp;
    l.hp = Math.max(G.tender() ? 1 : 0, l.hp - Math.round(n)); G.emit('hurt', { n: was - l.hp });
    if (l.hp <= 0) toEdge(l, cause, ill); else if (n >= T.rot.from && CAUSES[cause]?.kind === 'wound' && !l.ill && G.rng() < T.rot.p) l.rot = l.day + 2;
    return was - l.hp;
  };
  /** A wound rolled with a die, for texts: ' Health -3', or nothing. */
  G.wound = (die, cause) => { if (S().day < L().abed || !die) return ''; const n = G.hurt(dieOf(die), cause); return n ? ` Health -${n}` : ''; };
  /** The die of health that a choice may cost: its own, or that of any bold and bodily deed. */
  G.riskOf = (c) => (G.tender() || !c.skill ? 0 : c.hurt ?? (c.lean === 'bold' && ['nerve', 'hand', 'craft'].includes(c.skill) ? T.bold : 0));
  G.pain = (c, r) => { const die = G.riskOf(c); if (r.ok || !die || !(c.hurt || r.crit === 'low' || r.total <= r.dc - T.badly)) return ''; return G.wound(die, c.cause || 'mishap'); };

  // ---- the edge ------------------------------------------------------------------------------
  const where = () => (S().west.voyage ? 'far out on the ocean' : S().mode === 'sea' ? `in ${REGIONS[regionAt(S().pos.x, S().pos.z)].name.replace(/^The /, 'the ')}` : `in ${harbourById[G.port()].town || harbourById[G.port()].name}`);
  function toEdge(l, cause, ill) { l.hp = 0; l.dying = { cause: cause || null, ill: ill || null, good: 0, bad: 0, place: where() }; G.rt.due = true; }
  // The panel that tells how it happened comes first, then this one.
  const show = G.panel; G.panel = (p) => { show(p); if (G.rt.due && p.type !== 'dying') G.flushEdge(); };
  G.flushEdge = () => { if (!G.rt.due) return; G.rt.due = false; if (S().life.dying) G.edge(); };
  const why = (d) => (d.ill ? ILLS[d.ill] : CAUSES[d.cause] || CAUSES.mishap);
  /** Opens the rolls at the edge, or goes on with them after a reload. */
  G.edge = () => {
    const l = L(), d = l.dying; if (!d) return; const mate = G.partyNurse(), W = why(d), mods = S().mode === 'sea' && mate ? [{ label: `${mate.name} holds your hand`, n: T.mateHelps + mate.n }] : [], check = { body: 'edge', dc: T.save, mods };
    const card = (roll, text, choices) => G.panel({ type: 'dying', icon: W.icon, pic: d.ill ? `ill-${d.ill}` : `edge-${d.cause}`, title: 'Between life and death', good: d.good, bad: d.bad, turns: T.turns, roll, odds: G.odds(check), text, choices });
    const spare = () => { const g = G.reprieve(); return g && { text: g.text, choices: [{ label: 'Open your eyes', cancel: true, run() { g.spend(); wake(true); } }] }; };
    const end = (roll) => { const g = d.good < T.turns && spare(); return g ? card(roll, g.text, g.choices) : (d.good >= T.turns ? card(roll, 'There is a light, and somebody swearing at it. It is a lantern, and the ship\'s cook.', [{ label: 'Open your eyes', cancel: true, run: () => wake(roll?.crit === 'high') }]) : card(roll, 'It stops hurting. It is very quiet, and there is a smell of tar and oranges.', [...again(roll), { label: 'Let go', cancel: true, run: () => G.die(d.cause, d.ill, d.place) }])); };
    const again = (r) => (r && !r.ok && !d.spent && S().captain.fortune > 0 ? [{ label: 'Spend Fortune and roll again', icon: 'coin', hint: 'It listens only once, here', run() { S().captain.fortune--; d.spent = true; Object.assign(d, r.from); roll(); } }] : []);
    const roll = () => {
      const r = G.throwDie(check); r.from = { good: d.good, bad: d.bad }; G.sfx('dice'); if (r.crit === 'high') d.good = T.turns; else if (r.ok) d.good++; else d.bad += r.crit === 'low' ? 2 : 1; d.good = Math.min(d.good, T.turns); d.bad = Math.min(d.bad, T.turns); G.autosave();
      if (d.good >= T.turns || d.bad >= T.turns) return end(r); const left = T.turns - d.bad;
      card(r, r.ok ? pick(G.rng, ['You hear your own name, from a long way up.', 'Something in you is too stubborn to go. It was always there. People have complained about it.', 'You find a rope in the dark, and it holds.']) : pick(G.rng, ['The voices get smaller.', 'You are very tired, and it would be easy.', left === 1 ? 'There is not much left to hold on with.' : 'The dark comes up one more step.']), [...again(r), { label: 'Hold on', cancel: true, run: roll }]);
    };
    if (d.good >= T.turns || d.bad >= T.turns) return end(null);
    card(null, `${d.ill ? `${ILLS[d.ill].name} has taken all the strength that you had.` : W.at} Three good rolls and you live. Three bad ones, and you do not.`, [{ label: 'Hold on', cancel: true, run: roll }]);
  };
  function wake(strong) {
    G.cheatedDeath?.(); const l = L(), d = l.dying, W = why(d), kind = d.ill ? 'ill' : W.kind; l.dying = null; l.hp = strong ? Math.min(G.maxHealth(), 1 + dieOf(4)) : 1; l.abed = S().day + T.abed; if (l.ill) { l.had[l.ill.id] = (l.had[l.ill.id] || 0) + 1; l.ill = null; }
    const list = l.scars.length < T.maxScars ? SCARS.filter((c) => c.on.includes(kind) && !l.scars.some((x) => x.id === c.id)) : [], scar = list.length ? pick(G.rng, list) : null;
    if (scar) l.scars.push({ id: scar.id, day: S().day }); l.story.push({ day: l.day, text: `Nearly died ${W.of}${scar ? `, and kept ${scar.name.replace(/^A /, 'a ').replace(/^The /, 'the ').replace(/^(One|Three|White)/, (m) => m.toLowerCase())}` : ''}.`, icon: 'health' });
    if (G.rt.battle) { G.breakOff(G.rt.battle); G.rt.battle = null; } G.sfx('bell'); G.autosave();
    const gives = scar ? Object.entries(scar.skill).map(([k, n]) => `${SKILLS[k].name} ${n > 0 ? '+' : ''}${n}`) : [];
    G.panel({ type: 'event', icon: 'health', title: 'You live', good: true, outcome: true, text: `The crew are standing round the bunk, pretending to need something from the shelf behind it. You are as weak as water, and you are here.${scar ? ` You keep something to remember it by. ${scar.name}: ${scar.text}` : ''}`, rewards: [`Health ${l.hp} of ${G.maxHealth()}`, ...(scar ? ['Most health -1', ...gives] : [])], choices: [{ label: 'Ask what day it is', cancel: true, run() { G.live({ quiet: true }); G.resumeWest(); } }] });
  }

  // ---- the last page ---------------------------------------------------------------------------
  /** Ends the life, and writes it up. */
  G.die = (cause, ill = null, place = where()) => {
    const l = L(); if (l.ended) return l.ended; l.dying = null; l.hp = 0; G.rt.due = false; G.rt.battle = null; S().pending = [];
    l.ended = G.lifeRecord(cause, ill, place); G.keepLife(l.ended); G.autosave(); G.emit('died', l.ended); G.panel({ type: 'life', life: l.ended }); return l.ended;
  };
  /** The diary: every find and every turn of the life, in order. The calendar shows it month by month. The last page keeps only its greatest finds (see lastYears). */
  G.chronicle = () => [...G.rutter().filter((e) => e.status === 'found').map((e) => ({ day: e.found, stars: e.stars, text: `Drew ${e.kind === 'wild' && e.tier === 2 ? 'the ' : ''}${e.name.replace(/^(The|A|An) /, (m) => m.toLowerCase())}.`, icon: 'sight' })),
    ...L().story.map((x) => ({ day: x.day, text: x.text.replace(/^Story: /, ''), icon: x.icon || 'quest', ...(x.old ? { old: 1 } : {}) }))].sort((a, z) => a.day - z.day);
  /** Everything that the last page shows, as plain data: it is also kept in the list of past captains. */
  G.lifeRecord = (cause = 'test', ill = null, place = where()) => {
    const s = S(), l = L(), p = s.player, c = s.captain, day = Math.min(s.day, l.day + 1), age = ageAt(day), W = ill ? ILLS[ill] : CAUSES[cause] || CAUSES.test, sea = s.mode === 'sea';
    const line = s.line, mine = (at) => line.from == null || at >= line.from, all = G.rutter().filter((e) => e.status === 'found'), pages = all.filter((e) => mine(e.found)), total = G.total(), years = new Map();   // an heir's page tells of the heir
    for (const x of G.chronicle()) { const y = dateOf(x.day).year; if (x.day > day + 1 || !onLastPage(x) || x.old || !mine(x.day)) continue; if (!years.has(y)) years.set(y, []); years.get(y).push(x); }
    const best = G.studies().reduce((a, b) => (b.notes > a.notes ? b : a)), tongues = G.languages().filter((x) => x.level > 0), known = Object.values(c.traits).map((t) => LEANS[t].name.toLowerCase()), friend = G.friends();
    const b = l.born, born = `${b.d} ${MONTHS[b.m]} ${b.y}`, fame = p.fame, last = REMEMBERED.filter(([n]) => fame >= n).at(-1)[1], loose = Object.entries(VILLAINS).find(([id, v]) => !v.story && !s.flags[`beat_${id}`]);
    const hard = pages.filter((e) => e.stars > 1).sort((a, b) => b.stars - a.stars || b.tier - a.tier)[0];
    const words = [`${p.name}${line.role ? `, ${line.role.replace(/^[A-Z]/, (x) => x.toLowerCase())}` : PASTS[c.past] ? `, ${PASTS[c.past].name.toLowerCase()}` : ''}, was born on ${born}, and died ${W.of}, ${place}, on ${long(day)}, at the age of ${age}.`,
      line.past.length ? `The ship came from ${line.past.at(-1).name}, ${line.kin === 'parent' ? 'the parent of this captain' : line.kin === 'spouse' ? 'who had married this captain' : line.kin === 'family' ? 'of the same family' : 'the captain before'}.` : '',
      known.length ? `People said that this was a ${known.join(' and ')} captain.` : 'People could not agree what kind of captain this was, and had enjoyed trying.',
      best.rank > 0 ? `Nobody aboard knew more about ${FIELDS[best.id].name.toLowerCase()}, and everybody aboard had been told.` : '', G.houseWords?.() || '', G.serviceWords?.() || '', G.partyWords(), G.familyWords(), hard ? `The hardest page has ${hard.stars} stars: ${G.nameOf(hard.id)}.` : '', tongues.length ? `The captain could be rude in ${tongues.map((x) => x.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : '', friend.length ? `${friend.join(' and ')} kept the captain's hat.` : ''].filter(Boolean).join(' ');
    const maps = G.mapsSeen(), far = Object.keys(FAR).filter((k) => (k === 'round' ? !s.honours.trail.laps : !maps.includes(k))).map((k) => FAR[k]);
    const undone = [s.flags.ending ? null : 'The Albion Rutter, which Barnaby had wanted finished.', all.length < total ? `${plural(total - all.length, 'blank page')} in the Rutter.` : null, loose ? `${loose[1].name}, who is still at large.` : null, far.length ? far[hash(p.name + s.flags.voyages) % far.length] : null].filter(Boolean);
    return { id: `${hash(p.name)}-${Math.round(day * 100)}`, name: p.name, avatar: { ...p.avatar }, title: G.styling?.() || p.title, ship: s.ship.name, born, died: long(day), age, cause: W.of, place, words, last, fame, found: all.length, total, ...(line.past.length ? { after: line.past.at(-1).name } : {}),
      stats: [['Voyages', Math.max(0, s.flags.voyages - line.base.voyages) + (sea ? 1 : 0)], ['Days at sea', l.sea], ['Pages in the Rutter', `${all.length} of ${total}`], ...(line.from == null ? [] : [['Drawn in this life', pages.length]]), ['Stars', pages.reduce((n, e) => n + e.stars, 0)], ['Fame', fame], ['Fights won', s.flags.wins - line.base.wins], ['Profession', G.job()?.name || 'None'], ['Best study', best.rank ? `${best.name} ${best.rank}` : 'None'], ['Crowns left behind', Math.round(p.gold + s.bank.deposit)]],
      scars: l.scars.map((x) => SCARS.find((q) => q.id === x.id).name), undone, years: [...years].map(([year, items]) => ({ year, age: year - b.y, items: items.map(({ day: d, text, icon, stars }) => ({ date: `${dateOf(d).d} ${MONTHS[dateOf(d).month].slice(0, 3)}`, text, icon, ...(stars ? { stars } : {}) })) })) };
  };
  /** For the journal, the HUD and the hospital. */
  G.lifeInfo = () => { const l = L(), i = l.ill, b = l.born; return { age: G.age(), born: `${b.d} ${MONTHS[b.m]} ${b.y}`, hp: l.hp, max: G.maxHealth(), ill: i ? { ...i, name: ILLS[i.id].name, need: ILLS[i.id].need, tip: ILLS[i.id].tip, care: CARE[i.care]?.label || CARE.deck.label } : null, scars: l.scars.map((x) => SCARS.find((c) => c.id === x.id)), wear: l.wear, sea: l.sea, tender: G.tender(), ended: l.ended, plague: plague() }; };
  const plague = () => { const d = dateOf(S().day); return ILLS.plague.p({ sea: false, month: d.month, year: d.year }) > 0.001; };

  // ---- time ashore: healing, and years ----------------------------------------------------------
  const pass = (days, o = {}) => { const s = S(); s.day += days; s.ship.fatigue = 0; G.live({ sea: false, quiet: true, ...o }); s.flags.freshDay = s.day; G.refreshMarket(true); G.refreshBoards(true); G.calm(3); s.flags.month = dateOf(s.day).month; };
  /** What became of the captain in days that passed at one stroke: a sentence, or ''. */
  G.spell = (o) => {
    const l = L(), hp = l.hp, had = { ...l.had }; G.live({ quiet: true, ...o }); if (l.dying) return ''; const over = ILL_IDS.filter((id) => (l.had[id] || 0) > (had[id] || 0)).map((id) => ILLS[id].name.toLowerCase());
    return l.ill ? `You have fallen ill: ${ILLS[l.ill.id].name.toLowerCase()}.` : over.length ? `You were ill with ${over.join(' and ')}, and got over it.` : l.hp > hp ? `You are stronger for the rest. Health ${l.hp} of ${G.maxHealth()}.` : '';
  };
  /** The ship lies in dock after a voyage. Returns { days, text }. */
  G.refit = (days) => { if (G.tender() || days < 1.5) return { days: 0, text: '' }; const n = Math.round(clamp(T.refit.least + days * T.refit.perDay, T.refit.least, T.refit.most)); S().day += n; return { days: n, text: G.spell({ sea: false }) }; };
  /** The same in a port abroad, after `days` at sea. Without it a captain who never goes home would hardly grow older. */
  G.layUp = (days) => { if (G.tender() || days < 1.5) return { days: 0, text: '' }; const s = S(), n = Math.round(clamp(T.layUp.least + days * T.layUp.perDay, T.layUp.least, T.layUp.most)); s.day += n; s.flags.laidUp = (s.flags.laidUp || 0) + n; const text = G.spell({ sea: false }); s.flags.freshDay = s.day; s.flags.month = dateOf(s.day).month; return { days: n, text }; };
  /** Nursing at St Bartholomew's: days and crowns that it will about take. */
  G.nursePlan = () => { const l = L(), n = Math.min(T.nurse.most, Math.ceil((G.maxHealth() - l.hp) / T.mend.nursed) + (l.ill ? ILLS[l.ill.id].need + 3 : 0)); return { days: n, cost: n * T.nurse.price, needed: n > 0, ok: S().player.gold >= T.nurse.price }; };
  G.nurse = () => {
    const q = G.nursePlan(), s = S(), l = L(); if (!q.needed) return { ok: false, msg: 'There is nothing wrong with you, says the sister, that hard work would not cure.' }; if (!q.ok) return { ok: false, msg: 'A day costs 3 crowns.' };
    let n = 0; const ill = l.ill && ILLS[l.ill.id].name; while (n < T.nurse.most && (l.ill || l.hp < G.maxHealth()) && !l.dying && s.player.gold >= T.nurse.price) { n++; s.player.gold -= T.nurse.price; s.day += 1; G.live({ sea: false, quiet: true, nursed: true }); }
    G.refreshMarket(true); G.refreshBoards(true); G.autosave(); G.panel({ type: 'event', icon: 'health', title: 'St Bartholomew\'s', outcome: true, good: !l.dying, text: l.dying ? 'The sisters do all that can be done, and then they light a candle.' : `Clean sheets, thin soup and thick opinions. After ${plural(n, 'day')} they let you go.${ill && !l.ill ? ` ${ill} is behind you.` : ''}`, rewards: [`Health ${l.hp} of ${G.maxHealth()}`, `-${n * T.nurse.price} crowns`], choices: [{ label: 'Thank the sisters', cancel: true, run() {} }] });
    return { ok: true, days: n };
  };
  G.seasonPlans = () => { const l = L(), need = l.drilled + 1, d = dateOf(S().day + T.season.days); return { days: T.season.days, price: T.season.price, ok: S().player.gold >= T.season.price, until: `${MONTHS[d.month]} ${d.year}`, plague: plague(), fields: G.studies(),
    list: Object.entries(SEASONS_ASHORE).map(([id, x]) => ({ id, label: x.label, icon: x.icon, hint: id === 'drill' ? (need > 1 ? `Season ${l.drill + 1} of ${need} for your next skill point` : 'One season, one skill point') : x.hint, check: x.check ? G.odds(x.check) : null })) }; };
  /** Three months ashore. what: a key of SEASONS_ASHORE, field: for reading. */
  G.spendSeason = (what, field) => {
    const X = SEASONS_ASHORE[what], s = S(), l = L(); if (!X || (what === 'read' && !FIELDS[field])) return { ok: false }; if (s.player.gold < T.season.price) return { ok: false, msg: `A season in London costs ${T.season.price} crowns.` };
    G.addGold(-T.season.price); l.seasons++; const go = () => { const was = l.hp, at = s.day; pass(T.season.days, { nursed: what === 'mend' }); if (!l.dying) G.addMorale(20); l.story.push({ day: at, text: `${X.log}${what === 'read' ? ` ${FIELDS[field].name.toLowerCase()} at Gresham College` : ''} for a season.`, icon: X.icon }); G.autosave(); return l.dying ? [] : [`Health ${l.hp} of ${G.maxHealth()}${l.hp > was ? ` (+${l.hp - was})` : ''}`]; };
    const tell = (text, rewards) => G.panel({ type: 'event', icon: X.icon, title: X.label, outcome: true, good: !l.dying, text: l.dying ? `${text} Then you fall ill, and it does not pass.` : text, rewards, choices: [{ label: 'Three months later', cancel: true, run() {} }] });
    if (X.check) { G.attempt({ title: X.label, icon: X.icon, check: X.check, settle: (r) => {
      const out = go(), gain = what === 'river' ? (r.ok ? { gold: r.crit ? 320 : 220 } : { gold: 90 }) : r.ok ? { fame: r.crit ? 30 : 18, morale: 5 } : { fame: 4 };
      const text = what === 'river' ? (r.ok ? 'Forty ships up, forty ships down, and not one of them touched the bridge.' : 'One of them touched the bridge. It was not the bridge\'s fault, and it was not cheap.') : r.ok ? 'In the first month they ask for the one about the whale. By the third, other people are telling it.' : 'You tell the one about the whale. There was somebody at the table who had also met a whale.';
      return { text: l.dying ? `${text} Then you fall ill, and it does not pass.` : text, rewards: [...G.applyGain(gain), ...out], label: 'Three months later' }; } }); return { ok: true }; }
    const out = go(); if (what === 'read' && !l.dying) { G.learn(field, T.season.notes); out.unshift(`${FIELDS[field].name}: ${T.season.notes} notes`); }
    if (what === 'drill' && !l.dying) { l.drill++; if (l.drill > l.drilled) { l.drill = 0; l.drilled++; s.captain.points++; out.unshift('A skill point, to place in the journal'); } else out.unshift(`Season ${l.drill} of ${l.drilled + 1} for a skill point`); }
    if (what === 'mend' && !l.dying && G.addFortune(1)) out.unshift('Fortune +1');
    tell(X.text, out); return { ok: true };
  };
  /** After a reload: what was still open. */
  G.resumeLife = () => { const l = L(); if (l.ended) { G.panel({ type: 'life', life: l.ended }); return true; } if (l.dying) { G.edge(); return true; } if (l.ill && !l.ill.care) askCare(); return false; };
}

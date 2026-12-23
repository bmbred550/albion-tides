/**
 * Dice, skills, temper and shipmates. A check: d20 + skill + field of study + tools + ship + what helps or hinders, against a difficulty.
 * The player sees every number before choosing. What keeps chance fair, and not cruel:
 *  - Fortune: a few tokens that roll a failed die again. Earned by finds, by a natural 1 and by staying in character.
 *  - After two failures in a row the next roll gets +3. The very first roll of a voyage has two dice.
 *  - A failure within 2 of the difficulty is a near miss, which adventures treat kindly.
 * State lives in state.captain; see freshCaptain().
 */
import { SKILLS, SKILL_IDS, PASTS, LEANS, TEMPERS, TRAIT_AT, MATES, MATE_IDS, MAX_RANK } from './data/skills.js';
import { personById } from './data/people.js';
import { hourOf } from './calendar.js';
import { clamp, num, randInt, pick } from './util.js';
import { TUNE } from './data/tuning.js';
import { FIELDS } from './data/fields.js';
import { freshNotes } from './studies.js';

const D = TUNE.dice; export const MAX_FORTUNE = D.maxFortune, MAX_UNEASY = D.maxUneasy, START_POINTS = D.points;
export const freshCaptain = () => ({ past: null, skills: Object.fromEntries(SKILL_IDS.map((k) => [k, 0])), study: freshNotes(), speech: {}, points: START_POINTS, fortune: D.fortune, uneasy: 0, bad: 0, rolls: 0, lean: { daring: 0, heart: 0, mind: 0 }, traits: {}, mate: null, mates: {}, scenes: {} });
/** Skill points that levels have given: one for every two levels gained in any career. */
export const pointsFor = (lvl) => Math.floor((Object.values(lvl).reduce((n, l) => n + l, 0) - 3) / 2);
/** Makes a loaded captain safe. `old`: the save is from before there were skills. */
export function repairCaptain(c, lvl, old) {
  for (const k of Object.keys(c.skills)) if (!SKILLS[k]) delete c.skills[k]; else c.skills[k] = clamp(Math.round(num(c.skills[k])), 0, MAX_RANK);
  if (!PASTS[c.past]) c.past = null;
  c.points = clamp(Math.round(c.points), 0, 40); c.fortune = clamp(Math.round(c.fortune), 0, MAX_FORTUNE); c.uneasy = clamp(Math.round(c.uneasy), 0, MAX_UNEASY); c.bad = Math.max(0, Math.round(c.bad)); c.rolls = Math.max(0, Math.round(num(c.rolls)));
  for (const a of Object.keys(c.lean)) if (!TEMPERS[a]) delete c.lean[a]; else c.lean[a] = clamp(Math.round(num(c.lean[a])), -6, 6);
  for (const a of Object.keys(c.traits)) if (!TEMPERS[a]?.[c.traits[a]]) delete c.traits[a];
  for (const m of Object.keys(c.mates)) if (!MATES[m] || !Number.isFinite(c.mates[m])) delete c.mates[m];
  if (!MATES[c.mate]) c.mate = null; if (old) c.points += pointsFor(lvl);
  return c;
}
/** Older choices give a plain chance. This is the difficulty that means the same for a captain of modest skill. */
export const dcFor = (p) => clamp(Math.round(22 - 20 * p), 2, 25);
export const dcWord = (dc) => (dc <= 6 ? 'Easy' : dc <= 10 ? 'Fair' : dc <= 14 ? 'Hard' : dc <= 18 ? 'Very hard' : 'Heroic');

export function installDice(G) {
  G.public.push('skill', 'odds', 'setPast', 'spendPoint', 'mateInfo', 'takeMate', 'canMate', 'captainInfo');
  const C = () => G.state.captain, S = () => G.state;

  // ---- skills ---------------------------------------------------------------------
  /** { total, parts: [{ label, n }] } */
  G.skill = (k) => {
    const c = C(), parts = [], add = (label, n) => { if (n) parts.push({ label, n }); };
    add(SKILLS[k].name, c.skills[k] || 0);
    for (const t of Object.values(c.traits)) if (LEANS[t].skill === k) add(LEANS[t].name, LEANS[t].n);
    if (c.mate && MATES[c.mate].skill === k) add(MATES[c.mate].name, G.mateBonus()); parts.push(...G.lifeParts(k));
    return { id: k, ...SKILLS[k], rank: c.skills[k] || 0, total: parts.reduce((n, p) => n + p.n, 0), parts };
  };
  /** Weather and hour as they bear on eyes, ears and small boats. `glow`: the dark helps. */
  G.conditions = (k, { glow } = {}) => {
    const w = G.rt.wx || { weather: 'clear', wind: 0.5 }, h = hourOf(S().day), dark = h < 5 || h >= 21, out = [], add = (label, n) => out.push({ label, n });
    if (S().mode !== 'sea') return out;
    if (k === 'eyes' || k === 'craft') { if (w.weather === 'fog') add('Fog', -4); else if (w.weather === 'storm') add('Storm', -3); else if (w.weather === 'rain') add('Rain', -2); else if (w.wind < 0.62) add('Calm sea', 1); if (dark && !glow) add('Darkness', -2); }
    if (k === 'hand' && w.weather === 'storm') add('Storm', -2);
    return out;
  };
  /** Everything about a check before it is rolled. c: { skill, dc | p, study?, speech?, mods?, past?, mate?, adv?, glow?, outdoors?, ashore? }
   *  body: true for a save of the captain's own health, 'edge' for the rolls between life and death. */
  G.odds = (c) => {
    const cap = C(), parts = [], add = (label, n) => { if (n) parts.push({ label, n }); }, dc = c.dc ?? dcFor(c.p);
    const sk = c.body === 'edge' ? { name: 'Holding on', icon: 'health', parts: [] } : c.body ? G.body() : c.skill ? G.skill(c.skill) : null; if (sk) parts.push(...sk.parts);
    const st = c.study ? G.study(c.study) : null; if (st) add(st.name, st.bonus); const sp = c.speech ? G.language(c.speech) : null; if (sp) add(sp.helper ? `${sp.name}, by ${sp.helper}` : sp.name, sp.total); parts.push(...G.gear(c));
    if (c.outdoors) parts.push(...G.conditions(c.skill, c));
    add('Luck', Math.round((G.fx('luck') + (S().flags.luck || 0)) * 20)); if (S().flags.blessed > S().day) add('Candle at St Paul\'s', 2);
    if (!c.body) { if (cap.uneasy) add('Uneasy', -cap.uneasy); if (cap.bad >= D.pityAfter) add('Due some luck', D.pity); const ill = G.illPart(); if (ill) add(ill.label, ill.n); }
    for (const m of c.mods || []) add(m.label, m.n);
    const why = c.past && c.past === cap.past ? PASTS[c.past].name : c.mate && c.mate === cap.mate ? MATES[c.mate].name : c.adv || (cap.rolls || c.body ? null : 'Beginner\'s luck');
    const mod = parts.reduce((n, p) => n + p.n, 0), one = clamp((21 - (dc - mod)) / 20, 0.05, 0.95);
    return { skill: c.skill || null, study: st ? c.study : null, studyName: st?.name || null, studyIcon: st ? FIELDS[c.study].icon : null, speech: sp ? c.speech : null, speechName: sp?.name || null, skillName: sk?.name || 'Luck', icon: sk?.icon || 'coin', dc, word: dcWord(dc), mod, parts, adv: why, p: why ? 1 - (1 - one) ** 2 : one };
  };
  /** Throws the die. rng near 0 is a high roll, as with G.roll. */
  G.throwDie = (c) => {
    const o = G.odds(c), cap = C(), d = () => 20 - Math.min(19, Math.floor(G.rng() * 20)), dice = o.adv ? [d(), d()] : [d()], die = Math.max(...dice), total = die + o.mod;
    const crit = die === 20 ? 'high' : die === 1 ? 'low' : null, ok = crit ? crit === 'high' : total >= o.dc;
    return { ...o, dice, die, total, crit, ok, near: !ok && !crit && total >= o.dc - D.near, gain: cap.fortune };
  };
  const settleDie = (r) => { const c = C(); c.rolls++; c.bad = r.ok ? 0 : c.bad + 1; if (r.crit === 'low') { G.addFortune(1); r.owed = true; } if (r.ok && r.study) G.learn(r.study, TUNE.study.check); if (r.speech) G.practise(r.speech, r.ok ? TUNE.speech.win : TUNE.speech.use); };
  /**
   * A whole check with its card. settle(r) runs once, when the die stands: it returns { text, good?, rewards?, choices? }
   * to print on the card, or { then } to run when the player goes on.
   */
  G.attempt = ({ title, icon, check, settle, done }) => {
    const finish = (r) => {
      settleDie(r); done?.(); const out = settle(r) || {}, go = out.then || (() => {});
      G.panel({ type: 'roll', icon, title, roll: r, text: out.text || '', rewards: out.rewards, good: r.ok, outcome: true, choices: out.choices || [{ label: out.label || 'Carry on', cancel: true, run: go }] });
    };
    const roll = (again) => {
      const r = G.throwDie(check); r.again = again; G.sfx('dice');
      if (r.ok || C().fortune < 1 || again >= D.rerolls) return finish(r);
      G.panel({ type: 'roll', icon, title, roll: r, open: true, good: false, choices: [
        { label: 'Spend Fortune and roll again', icon: 'coin', hint: `You have ${C().fortune}`, run() { C().fortune--; roll(again + 1); } },
        { label: r.near ? 'Let it stand: a near miss' : 'Let it stand', cancel: true, quiet: true, run() { r.settled = true; finish(r); } }] });
    };
    roll(0);
  };
  G.addFortune = (n) => { const c = C(), was = c.fortune; c.fortune = clamp(c.fortune + n, 0, MAX_FORTUNE); return c.fortune - was; };
  G.calm = (n = 1) => { const c = C(), was = c.uneasy; c.uneasy = Math.max(0, c.uneasy - n); return was - c.uneasy; };

  // ---- temper ---------------------------------------------------------------------
  /** The captain has chosen in a certain spirit. In character earns Fortune now and then; against it sits badly. */
  G.lean = (word) => {
    const L = LEANS[word], c = C(), s = S(); if (!L) return; const had = c.traits[L.axis];
    if (had === word) { if (!(s.day - (s.flags.inChar ?? -9) < 2)) { s.flags.inChar = s.day; if (G.addFortune(1)) G.toast(`${L.name}, as ever. Fortune +1`, 'good'); } G.calm(1); }
    else if (had === L.other) { c.uneasy = Math.min(MAX_UNEASY, c.uneasy + 1); G.toast(`That sat badly with a ${LEANS[had].name.toLowerCase()} captain. You are uneasy: -${c.uneasy} on every roll until you find something new, or rest at the tavern.`, 'bad'); }
    c.lean[L.axis] = clamp(c.lean[L.axis] + L.sign, -6, 6); const at = c.lean[L.axis] * L.sign;
    if (had && had !== word && c.lean[L.axis] === 0) { delete c.traits[L.axis]; G.log(`No longer known as ${LEANS[had].name.toLowerCase()}.`); G.toast(`Nobody calls you ${LEANS[had].name.toLowerCase()} now.`, 'info'); }
    if (!c.traits[L.axis] && at >= TRAIT_AT) { c.traits[L.axis] = word; G.log(`Became known as ${L.name.toLowerCase()}.`, SKILLS[L.skill].icon); G.panel({ type: 'trait', word, name: L.name, text: L.text, bonus: `${SKILLS[L.skill].name} +${L.n}`, icon: SKILLS[L.skill].icon }); }
    if (c.mate) { const m = MATES[c.mate]; if (m.likes === word) G.mateFeels(1); else if (m.dislikes === word) G.mateFeels(-1); }
  };

  // ---- shipmates --------------------------------------------------------------------
  const FULL = D.friendAt, LEAVE = D.leaveAt;
  G.mateBonus = () => { const c = C(); return c.mate ? ((c.mates[c.mate] || 0) >= FULL ? D.friend : D.mate) : 0; };
  G.mateFeels = (n) => {
    const c = C(), id = c.mate, m = MATES[id]; if (!m) return; const was = c.mates[id] || 0, now = c.mates[id] = clamp(was + n, LEAVE, FULL);
    if (now === was) return; G.toast(`${m.name} ${n > 0 ? 'likes' : 'does not like'} that.`, n > 0 ? 'good' : 'bad');
    if (now === FULL) { G.addFortune(1); G.log(`${m.name} has become a true friend.`, 'crew'); G.panel({ type: 'talk', person: personById[id], text: m.full, rewards: [`${SKILLS[m.skill].name} +3 with ${m.name} aboard`, 'Fortune +1'], choices: [{ label: 'You too', cancel: true, run() {} }] }); }
  };
  /** Said when the ship comes home: a shipmate who has had enough goes ashore. */
  G.matesAshore = () => { const c = C(), id = c.mate; if (!id || (c.mates[id] || 0) > LEAVE) return; c.mate = null; c.mates[id] = 0; G.log(`${MATES[id].name} left the ship.`); G.panel({ type: 'talk', person: personById[id], text: MATES[id].leave, choices: [{ label: 'So be it', cancel: true, run() {} }] }); };
  /** null when they would come, else the reason. */
  G.canMate = (id) => (Object.keys(S().discoveries).length < 2 ? 'Come back when you have found two sights' : (S().flags.said?.[id] || 0) < 1 ? 'You have only just met' : null);
  G.takeMate = (id) => { const c = C(); if (id && (!MATES[id] || G.canMate(id))) return false; c.mate = id || null; if (id) { c.mates[id] ??= 0; G.log(`${MATES[id].name} joined the ship.`); } return true; };
  G.mateInfo = () => MATE_IDS.map((id) => ({ id, ...MATES[id], person: personById[id], skillName: SKILLS[MATES[id].skill].name, aboard: C().mate === id, met: C().mates[id] != null, feels: C().mates[id] || 0, bonus: (C().mates[id] || 0) >= FULL ? D.friend : D.mate }));

  // ---- the captain's past, and points ---------------------------------------------------
  G.setPast = (id) => { const c = C(), p = PASTS[id]; if (!p || c.past) return false; c.past = id; for (const [k, n] of Object.entries(p.skills)) c.skills[k] = Math.min(MAX_RANK, (c.skills[k] || 0) + n); if (p.fortune) G.addFortune(p.fortune); G.childhood(); G.pastNotes(id); G.pastSpeech(); return true; };
  G.spendPoint = (k) => { const c = C(); if (!SKILLS[k] || c.points < 1 || c.skills[k] >= MAX_RANK) return false; c.points--; c.skills[k]++; return true; };
  /** Called when a career level is gained. */
  G.levelPoint = () => { const gained = Object.values(S().player.lvl).reduce((a, b) => a + b, 0) - 3; if (gained % 2) return false; C().points++; return true; };
  G.captainInfo = () => { const c = C(); return { ...c, pastName: PASTS[c.past]?.name || null, pastText: PASTS[c.past]?.text || '', skills: SKILL_IDS.map(G.skill), tempers: Object.entries(TEMPERS).map(([axis, e]) => ({ axis, ends: Object.keys(e).map((k) => ({ id: k, ...e[k] })), at: c.lean[axis], trait: c.traits[axis] || null })), maxFortune: MAX_FORTUNE }; };

  // ---- plain rewards, for adventures and secrets --------------------------------------------
  /** Applies a gain and says what it was: ['12 crowns', 'fame +4', ...]. Numbers may be [low, high]. */
  G.applyGain = (g = {}) => {
    const s = S(), out = [], v = (x) => (Array.isArray(x) ? randInt(G.rng, x[0], x[1]) : x), sg = (n) => (n > 0 ? `+${n}` : `${n}`);
    if (g.gold) { let n = v(g.gold); if (n < 0) n = -Math.min(-n, s.player.gold); if (n) { G.addGold(n); out.push(`${sg(n)} crowns`); } }
    if (g.fame) { G.addFame(g.fame); out.push(`Fame ${sg(g.fame)}`); }
    if (g.xp) { const [k, n] = g.xp; out.push(`${n} ${k} experience`); G.addXp(k, n); }
    if (g.morale) { G.addMorale(g.morale); out.push(`Morale ${sg(g.morale)}`); }
    if (g.tired) { G.tired(g.tired); out.push(`Fatigue +${g.tired}`); }
    if (g.hull) { if (g.hull < 0) G.hurtHull(-g.hull); else s.ship.hull = Math.min(G.shipStats().maxHull, s.ship.hull + g.hull); out.push(`Hull ${sg(g.hull)}`); }
    if (g.crew) { const n = g.crew < 0 ? -G.loseCrew(-g.crew) : Math.min(g.crew, G.shipStats().crewMax - s.ship.crew); if (n > 0) s.ship.crew += n; if (n) out.push(`Crew ${sg(n)}`); }
    if (g.hurt) { const n = G.wound(v(g.hurt), g.cause || 'mishap'); if (n) out.push(n.trim()); }
    if (g.food) { const n = Math.min(g.food, G.cargoFree()); s.ship.food += n; s.flags.freshDay = s.day; if (n) out.push(`Food +${n}`); }
    if (g.cargo) { const n = G.addCargo(g.cargo[0], g.cargo[1], 0); if (n) out.push(`${n} ${G.goodName(g.cargo[0])}`); else { G.addGold(20); out.push('+20 crowns, for want of room'); } }
    if (g.fortune && G.addFortune(g.fortune)) out.push(`Fortune +${g.fortune}`);
    if (g.calm && G.calm(g.calm)) out.push('Your mind is easier');
    if (g.days) G.passDays(g.days);
    if (g.bless) { s.flags.blessed = Math.max(s.flags.blessed || 0, s.day + g.bless); out.push(`Better luck for ${g.bless} days`); }
    if (g.lead) out.push(G.lead(''));
    if (g.clue) { const t = G.secretClue?.(g.clue === true ? null : g.clue); if (t) out.push(t); }
    return out;
  };
  G.oneOf = (list) => pick(G.rng, list);
}

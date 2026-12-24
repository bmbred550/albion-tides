/**
 * Sealed letters (data/seeks.js): a quest for each hidden discovery, with hints; and tales (data/tales.js): letters with several steps.
 * In state.quests.active a letter is { type: 'seek', seek: <id>, hints: 1-3, ready }. A tale adds
 *   { step, pages: [notebook pages], think: hints given for this step, bad: failures at thinking, site: see site.js }.
 */
import { toWorld, harbourById } from '../core/geo.js';
import { SEEKS, seekById } from './data/seeks.js';
import { TALES, PAGES } from './data/tales.js';
import { WORLD_LANDINGS } from './data/sights.js';
import { personById } from './data/people.js';
import { TUNE } from './data/tuning.js';
import { townOf } from './data/towns/index.js';
import { entryById } from './discoveries.js';

const isRight = (o) => !!o.ok;
export function installExpeditions(G) {
  G.public.push('seekOffers', 'takeSeek', 'seekView', 'askSeekHint', 'canAskSeek', 'taleStep', 'answerRiddle', 'answerName', 'think', 'thinkOdds', 'taleReport', 'pageDef');
  const S = () => G.state, Q = () => S().quests, active = (seek) => Q().active.find((q) => q.type === 'seek' && q.seek === seek);
  const get = (id) => Q().active.find((q) => q.id === id && q.type === 'seek');
  const known = (x) => G.isFound(x.find) && G.tierOf(x.find) >= 1;
  G.pageDef = (id) => PAGES[id];

  // ---- letters on offer -----------------------------------------------------------------
  const left = () => SEEKS.filter((x) => !Q().done.includes(`seek:${x.id}`) && !active(x.id) && !(G.isFound(x.find) && !x.tale));
  /** The letters that can be taken now, the long quest first, and one that still has to wait. */
  G.seekOffers = () => {
    const all = left().map((x) => ({ ...x, stars: entryById[x.find].stars, need: G.meets(x.needs) })), ready = all.filter((x) => x.need.ok).sort((a, b) => !!b.tale - !!a.tale).slice(0, TUNE.work.seeks), later = all.find((x) => !x.need.ok);
    return [...ready.map((x) => ({ ...x, locked: false })), ...(later ? [{ ...later, locked: true }] : [])];
  };
  /** Says so once when a new letter can be had. */
  G.newSeeks = (quiet) => { const told = (S().flags.letters ||= {}); for (const x of left()) { if (told[x.id] || !G.meets(x.needs).ok) continue; told[x.id] = 1; if (!quiet && Object.keys(S().discoveries).length > 1) G.toast(`A sealed letter is waiting in London: "${x.title}".`, 'info'); } };
  /** A quest that somebody in a town can give as well as the guild: `also` in its tale. house: where it was begun. */
  G.taleOffer = (house) => {
    const x = left().find((o) => house && TALES[o.tale]?.also?.house === house); if (!x) return null; const need = G.meets(x.needs), full = Q().active.length >= TUNE.work.active;
    return need.ok && !full ? { title: `Ask about "${x.title}"`, hint: 'A quest with five stars', run: () => G.takeSeek(x.id, house) } : null;
  };
  /** The person who tells it: Dr Bewick, or the one in the town. */
  const teller = (T, house) => (T.also && T.also.house === house ? townOf[T.also.town].folk.find((p) => p.id === T.also.person) : personById[T.person]);
  G.takeSeek = (id, house) => {
    const x = seekById[id]; if (!x || !left().includes(x) || !G.meets(x.needs).ok) return { ok: false, msg: 'That letter is not for you yet.' };
    if (Q().active.length >= TUNE.work.active) return { ok: false, msg: `You can hold ${TUNE.work.active} commissions at a time.` };
    const T = TALES[x.tale], q = { id: `q${Q().serial++}`, type: 'seek', guild: T ? 'library' : 'adventurers', seek: x.id, key: `seek:${x.id}`, title: x.title, giver: x.giver, text: x.text, reward: { ...x.reward }, hints: 1, ready: false, day: S().day, ...(T ? { step: 0, pages: [...T.start], think: 0, bad: 0 } : {}) };
    Q().active.push(q); G.log(`Took a sealed letter: ${x.title}.`); G.sfx('page');
    if (T) G.panel({ type: 'letter', who: teller(T, house).id, person: teller(T, house), pic: `tale-${x.tale}`, title: T.title, told: true, pages: T.also && T.also.house === house ? T.also.intro : T.intro, choices: [{ label: 'Take the page', cancel: true, run() { G.track(q.id); G.emit('open', { sheet: 'quest', id: q.id }); } }] });
    return { ok: true, quest: q };
  };
  /** A find, or a better understanding of one, may answer a letter. */
  G.seekEvent = (id) => { for (const q of Q().active) if (q.type === 'seek' && !q.ready && !TALES[seekById[q.seek]?.tale] && seekById[q.seek].find === id && known(seekById[q.seek])) { q.ready = true; G.toast(`The letter is answered: ${q.title}. Claim it in London.`, 'good'); G.sfx('bell'); G.emit('objective', G.objective()); } };

  // ---- hints --------------------------------------------------------------------------------
  /** Coming home without an answer brings another line. */
  G.seeksHome = () => { for (const q of Q().active) { const x = q.type === 'seek' && seekById[q.seek]; if (!x || x.tale || q.ready || q.hints >= 3 || G.isFound(x.find)) continue; q.hints++; G.toast(`Another line has come about "${q.title}".`, 'info'); } };
  const askCheck = (x) => ({ skill: 'wits', study: x.field, dc: 11, past: 'scholar' });
  G.canAskSeek = (id) => { const q = get(id); return !!q && !q.ready && !seekById[q.seek].tale && q.hints < 3 && !(S().day - (q.asked ?? -9) < 1) ? G.odds(askCheck(seekById[q.seek])) : null; };
  G.askSeekHint = (id) => { if (!G.canAskSeek(id)) return; const q = get(id), x = seekById[q.seek]; q.asked = S().day; G.attempt({ title: q.title, icon: 'letter', check: askCheck(x), settle: (r) => { if (!r.ok) return { text: '"I had it a moment ago", says Dr Bewick, and looks under the cat.' }; const t = x.hints[q.hints++]; return { text: `He reads the letter, reads it upside down, and says: "${t}"`, rewards: ['A new line in the letter'] }; } }); };

  // ---- for the HUD and the journal -------------------------------------------------------------
  G.seekLine = (q) => {
    const x = seekById[q.seek], T = TALES[x.tale]; if (q.ready) return 'Answered. Claim your reward'; if (T) return T.steps[q.step].goal;
    return G.isFound(x.find) ? `You have seen it, but you cannot say what it is. Learn more ${entryById[x.find] ? G.nameNeed(x.find)?.name || '' : ''}, or ask Dr Bewick` : 'Read the letter again, and go where it points';
  };
  G.seekGoal = (q, sea) => {
    const x = seekById[q.seek], T = TALES[x.tale], base = { title: q.title, text: G.seekLine(q), target: null, building: sea ? null : 'harbour', sheet: q.id }, home = { lon: 0.05, lat: 51.5 };
    if (q.ready) return { ...base, text: sea ? 'Return to London to claim your reward' : 'Claim your reward', target: sea ? home : null, building: q.guild };
    if (!T) { if (G.isFound(x.find)) return { ...base, building: sea ? null : 'library' }; const g = entryById[x.find].kind === 'relic' && G.secretGoal(x.find, sea); return g ? { ...base, text: g.text, target: g.target || null, building: g.building } : base; }
    const st = T.steps[q.step];
    if (st.kind === 'search') { const p = spot(st); return { ...base, target: { lon: p.lon, lat: p.lat } }; }
    if (st.kind === 'site') { const l = WORLD_LANDINGS.find((o) => o.id === st.place); return { ...base, target: { lon: l.lon, lat: l.lat } }; }
    if (st.kind === 'report') { const h = G.abroad() && T.also && harbourById[T.also.town]; return { ...base, target: sea ? (h ? { lon: h.lon, lat: h.lat } : home) : null, building: sea ? null : h && G.port() === T.also.town ? T.also.house : st.building }; }
    return { ...base, building: null };
  };
  /** Everything the notebook shows. */
  /** The id of the discovery that a letter asks for. */
  G.seekFind = (q) => seekById[q.seek]?.find;
  G.seekView = (id) => {
    const q = get(id); if (!q) return null; const x = seekById[q.seek], T = TALES[x.tale];
    const base = { id, title: q.title, giver: q.giver, text: q.text, field: x.field, reward: q.reward, ready: q.ready, line: G.seekLine(q), tale: !!T, stars: entryById[x.find].stars, seen: G.isFound(x.find) };
    if (!T) return { ...base, hints: x.hints.slice(0, q.hints), more: 3 - q.hints };
    const st = T.steps[q.step]; return { ...base, step: q.step, steps: T.steps.map((s) => s.title), now: { ...st, answer: undefined, options: st.options?.map((o) => o.label) }, pages: q.pages.map((p) => ({ id: p, ...PAGES[p] })), hints: st.hints.slice(0, q.think), more: st.hints.length - q.think };
  };

  // ---- the steps of a tale ------------------------------------------------------------------------
  G.taleStep = (id) => { const q = get(id), T = q && TALES[seekById[q.seek].tale]; return T ? T.steps[q.step] : null; };
  const give = (q, page) => { if (page && !q.pages.includes(page)) { q.pages.push(page); return true; } return false; };
  G.givePage = (q, page) => give(q, page);
  G.taleNext = (q) => {
    const T = TALES[seekById[q.seek].tale]; q.step++; q.think = 0; q.bad = 0; const st = T.steps[q.step]; if (!st) return;
    G.log(`${q.title}: ${st.title}.`); G.track(q.id); G.autosave(); return st;
  };
  const nod = (q, text) => { G.sfx('discover'); G.addXp('adventure', 25); G.learn(TALES[seekById[q.seek].tale].field, 1); return { ok: true, text }; };
  /** A riddle is answered with a page of the Rutter. */
  G.answerRiddle = (id, entry) => { const q = get(id), st = G.taleStep(id); if (st?.kind !== 'riddle' || !G.isFound(entry)) return { ok: false, text: '' }; if (st.answer.includes(entry)) { G.taleNext(q); return nod(q, st.right); } q.bad++; return { ok: false, text: st.wrong[(q.bad - 1) % st.wrong.length] }; };
  G.answerName = (id, i) => { const q = get(id), st = G.taleStep(id), o = st?.options?.[i]; if (st?.kind !== 'name' || !o) return { ok: false, text: '' }; if (isRight(o)) { G.taleNext(q); return nod(q, o.reply); } q.bad++; return { ok: false, text: o.reply }; };
  /** Think it over: a roll for the next hint. It gets easier each time that it fails, so nobody is ever stuck. */
  const thought = (q) => ({ skill: 'wits', study: TALES[seekById[q.seek].tale].field, dc: 9 + 2 * q.think, past: 'scholar', mods: q.bad ? [{ label: 'You have looked at it for a while', n: Math.min(12, 3 * q.bad) }] : [], ashore: true });
  G.thinkOdds = (id) => { const q = get(id), st = G.taleStep(id); return st && q.think < st.hints.length ? G.odds(thought(q)) : null; };
  G.think = (id) => { const q = get(id), st = G.taleStep(id); if (!G.thinkOdds(id)) return; G.attempt({ title: 'Think it over', icon: 'book', check: thought(q), settle: (r) => { const back = { then: () => G.emit('open', { sheet: 'quest', id }) }; if (!r.ok) { q.bad++; return { text: G.oneOf(['You think about it until it stops being a word.', 'You have half an idea. It is the wrong half.', 'You walk round the deck nine times. The answer walks round behind you.']), ...back }; } return { text: st.hints[q.think++], label: 'Of course', ...back }; } }); };

  // a search at sea: it stands in the list of hidden things as 'tale:<quest>', see secrets.js
  const spot = (st) => { const e = entryById[st.at]?.def; return { lon: st.lon ?? e.lon, lat: st.lat ?? e.lat }; };
  G.taleSpot = (p) => {
    for (const q of Q().active) { const st = q.type === 'seek' && G.taleStep(q.id); if (st?.kind !== 'search') continue; const g = spot(st), w = toWorld(g.lon, g.lat);
      if (Math.hypot(w.x - p.x, w.z - p.z) < st.radius) return { id: `tale:${q.id}`, key: `t-${q.id}-${q.step}`, name: st.title, model: null, x: w.x, z: w.z, noticed: true, ready: true, look: st.look, anywhere: false, star: true }; }
    return null;
  };
  G.openTaleSearch = (id) => {
    const q = get(id), st = G.taleStep(id); if (st?.kind !== 'search') return;
    G.panel({ type: 'event', icon: 'spyglass', pic: `step-${q.seek}-${q.step}`, theme: 'ruin', story: true, title: st.title, text: st.scene, choices: [...st.ways.map((c) => { const check = { skill: c.skill, study: c.study, dc: c.dc, past: c.past, mate: c.mate, ashore: true }; return { label: c.label, lean: c.lean, check: G.odds(check), run() {
      if (c.lean) G.lean(c.lean);
      G.attempt({ title: st.title, icon: 'spyglass', check, settle: (r) => { give(q, st.page); const rewards = [`Page: ${PAGES[st.page].name}`]; if (r.ok && c.bonus && give(q, c.bonus)) rewards.push(`Page: ${PAGES[c.bonus].name}`); G.taleNext(q); G.addXp('adventure', 25); return { text: r.ok ? c.win : c.lose, rewards, label: 'Open the notebook', then: () => G.emit('open', { sheet: 'quest', id }) }; } });
    } }; }), { label: 'Come back another time', quiet: true, cancel: true, run() {} }] });
  };
  /** The way from a landing place to the site of a tale, as a choice on the beach. */
  G.taleLanding = (place) => {
    for (const q of Q().active) { const st = q.type === 'seek' && G.taleStep(q.id); if (st?.kind === 'site' && st.place === place) return { label: st.hook, icon: 'castle', hint: st.tease, star: true, run: () => G.enterSite(q.id) }; } return null;
  };
  /** Is somebody in this building waiting for the end of a tale? */
  G.taleReport = (building) => {
    const q = Q().active.find((o) => o.type === 'seek' && G.taleStep(o.id)?.kind === 'report' && (G.taleStep(o.id).building === building || (building && G.taleStep(o.id).also?.house === building))); if (!q) return null;
    const T = TALES[seekById[q.seek].tale], st = G.taleStep(q.id), also = st.building !== building && st.also, who = teller(T, building);
    return { title: st.title, run: () => G.panel({ type: 'letter', who: who.id, person: who, pic: `tale-${q.seek}`, title: T.title, told: true, pages: also ? also.pages : st.pages, choices: st.choices.map((c, i) => ({ label: c.label, lean: c.lean, cancel: i === 0, run() {
      if (!Q().active.includes(q)) return; G.lean(c.lean); Q().active = Q().active.filter((o) => o !== q); Q().done.push(q.key); if (Q().tracked === q.id) Q().tracked = null; S().flags.commissions = (S().flags.commissions || 0) + 1; (S().flags.told ||= {})[q.seek] = i;
      const rewards = [...G.applyGain(c.gain), ...G.giveReward(q.reward)]; G.log(`Finished: ${T.title}.`, 'letter'); G.autosave();
      G.panel({ type: 'talk', person: who, text: also ? also.texts[i] : c.text, rewards, choices: [{ label: also ? T.also.bye : 'Good day, Doctor', cancel: true, run() { G.checkLinks(); } }] });
    } })) }) };
  };
}
/** Is a letter from a save still usable? */
export const okSeek = (q) => { const x = seekById[q.seek], T = x && TALES[x.tale]; if (!x) return false; q.hints = Math.min(3, Math.max(1, Math.round(q.hints) || 1)); if (!T) return true; q.pages = Array.isArray(q.pages) ? q.pages.filter((p) => PAGES[p]) : [...T.start]; q.think = Math.round(q.think) || 0; q.bad = Math.round(q.bad) || 0; return Number.isInteger(q.step) && !!T.steps[q.step]; };

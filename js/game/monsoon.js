/**
 * The monsoon and the pilots: how the wind stands, who may be hired on a quay and what the captain understands of him, and what all of this does to a crossing (west.js).
 * Words and numbers: data/monsoon.js. No DOM. state.monsoon = { open, crossings, returns, tries, pages, seen, pilot: id | null, heard: { pilot id: day that he was last listened to } }
 * The rule of the whole thing: language and season decide how hard a crossing is, and never whether it is allowed.
 */
import { TOWARDS, VIOLENT, N, PILOTS, pilotById, CALLS, TALK } from './data/monsoon.js';
import { SPEECH } from './data/speech.js';
import { ROUTES } from './data/west.js';
import { monthOf, dateOf, MONTHS } from './calendar.js';
import { WORLDS } from '../core/geo.js';

export const freshMonsoon = () => ({ open: null, crossings: 0, returns: 0, tries: 0, pages: [], seen: [], pilot: null, heard: {} });
export function repairMonsoon(s) {
  const w = s.monsoon; if (!pilotById[w.pilot]) w.pilot = null; if (!w.heard || typeof w.heard !== 'object') w.heard = {}; for (const k of Object.keys(w.heard)) if (!pilotById[k] || !Number.isFinite(w.heard[k])) delete w.heard[k];
}
/** How the wind stands for somebody who is going to `to` ('india' | 'africa') in a month: -3 to 3. */
export const windTo = (to, month) => TOWARDS[to][month];
/** 'good' | 'soon' | 'bad' | 'violent': what the harbour and the sky say about it. */
export const windWord = (to, month) => (VIOLENT.includes(month) ? 'violent' : windTo(to, month) >= 2 ? 'good' : windTo(to, month) >= 0 || windTo(to, (month + 1) % 12) >= 2 ? 'soon' : 'bad');
/** A false pilot shouts the wrong thing. */
const WRONG = { left: 'right', right: 'left', lower: 'wait', wait: 'left' };

export function installMonsoon(G) {
  const S = () => G.state, M = () => S().monsoon, month = () => monthOf(S().day), level = (p) => G.language(p.speech).total, cap = (l) => Math.min(5, l);
  const route = () => ROUTES[S().west.voyage?.route];
  G.monsoonTo = (to) => windTo(to, month());
  G.windWord = (to) => windWord(to, month());
  /** The same for the voyage that the ship is on. */
  G.monsoonNow = () => (route()?.to ? G.monsoonTo(route().to) : 0); G.windNow = () => (route()?.to ? G.windWord(route().to) : 'soon');
  G.pilot = () => { const p = pilotById[M().pilot]; return p ? { ...p, level: level(p) } : null; };

  // ---- what it does to a crossing ----------------------------------------------------------
  const bonus = (p) => N.bonus[p.kind][cap(p.level)];
  /** On every roll of the way. By the coast the season counts for half. */
  G.monsoonMods = (R) => {
    const p = G.pilot(), wind = G.monsoonTo(R.to), n = R.shy ? Math.trunc(wind / 2) : wind, out = [], b = p ? bonus(p) : R.shy ? 0 : N.alone;
    if (n) out.push({ label: n > 0 ? 'The wind is with you' : VIOLENT.includes(month()) ? 'The great wind' : 'The wind is against you', n }); if (b) out.push({ label: p ? (b > 0 ? `${p.name} knows the way` : `${p.name} does not know the way`) : 'A strange sea', n: b });
    if (G.isFound('starstring')) out.push({ label: 'The string of knots', n: N.string }); return out;
  };
  const pace = () => { const p = G.pilot(), l = N.pace[p?.kind || 'none']; return l[Math.min(l.length - 1, cap(p?.level || 0))]; };
  G.monsoonPace = (R) => (R.shy ? N.against : N.slow)(G.monsoonTo(R.to)) * (R.shy ? Math.min(1.1, pace()) : pace());
  G.monsoonHarsh = () => (VIOLENT.includes(month()) ? N.rough : 1);
  /** What the pilot shouts, and as much of it as the captain understands. */
  G.pilotSays = (call) => {
    const p = G.pilot(); if (!p) return ''; const real = p.kind === 'false' ? WRONG[call] : call, [words, means] = CALLS[real][p.speech], other = CALLS[WRONG[real]][p.speech][1];
    const l = p.speech === 'spanish' ? 5 : p.level; return `"${words}" ${l >= N.hears.words ? (p.kind === 'false' && l >= N.hears.lie ? `"${means}", that means. He shouts it as people shout who are hoping to be right.` : p.speech === 'spanish' ? '' : `"${means}", that means.`) : l >= N.hears.quay ? `You have heard that in the harbour. It means "${[means, other].sort().join('", or else "')}".` : 'You do not understand a word of it, and he does not have the time to draw it.'}`.trim();
  };
  /** An order has been carried out. ok: it was the right one. Being shouted at teaches a language faster than any book. */
  G.obey = (ok) => { const p = G.pilot(); if (p) G.practise(p.speech, ok ? 3 : 2); return ok; };
  /** One sentence for the edge of the chart. Without a pilot there is none: that one is missing is for the player to notice. */
  G.pilotLine = () => { const p = G.pilot(); return !p ? '' : p.kind === 'poor' ? 'Old Gomes looks at the sea, and it looks as if they had met somewhere.' : p.level >= N.hears.words ? `${p.name} stands in the bow, and tells you what he sees.` : `${p.name} stands in the bow, and talks. You nod, when it seems to be the right moment.`; };
  G.pilotLeaves = () => { const p = G.pilot(); if (!p) return null; M().pilot = null; const n = p.kind === 'poor' ? 0 : 4; if (n) G.practise(p.speech, n); return p.kind === 'false' ? `${p.name} goes ashore first, and quickly` : p.kind === 'poor' ? 'Old Gomes kisses the beach' : `${p.name} goes ashore. Your ${SPEECH[p.speech].name} is better for the time with him`; };

  // ---- the pilots' bench ----------------------------------------------------------------------
  /** Choices for a house of a town (town.js): who sits there, what is said about the wind, and waiting for it. to: where people cross to from here. */
  G.pilotBench = (T, house, to) => {
    const s = S(), w = M(), here = PILOTS.filter((p) => p.at.includes(T.town.id)), mine = G.pilot(), tongue = T.town.speech, l = tongue === 'spanish' ? Math.max(2, G.language(tongue).total) : G.language(tongue).total, word = G.windWord(to);
    const talk = () => { G.practise(tongue); T.back(house, 'What they say about the wind', l >= N.hears.words ? TALK[to][word] : l >= N.hears.quay ? TALK.half[word === 'violent' ? 'bad' : word] : TALK.none); };
    const meet = (p) => () => {
      const lv = p.speech === 'spanish' ? 5 : level(p), fresh = s.day - (w.heard[p.id] ?? -9) >= 0.9; if (fresh) { w.heard[p.id] = s.day; if (p.speech !== 'spanish') G.practise(p.speech); }
      const news = lv >= N.hears.quay && G.learnLand(to) ? [`${WORLDS[to].name}: a new mark on your chart`] : undefined;   // whoever is understood names the place that he comes from
      const said = lv >= N.hears.words ? p.says : lv >= N.hears.quay ? `He talks for a long time. You understand "${p.half.join('", "')}". He seems to be sure of it.` : 'You ask him whether he knows the way. He answers, for a long time, and with both hands. You do not understand one word. He sees that, and pats you on the arm, and goes back to what he was doing.';
      T.event({ icon: p.icon, rewards: news, title: lv >= N.hears.quay ? p.name : 'A pilot, perhaps', text: `${p.look}\n\n${said}${lv >= N.hears.lie && p.lie ? `\n\n${p.lie}` : ''}`, choices: [
        lv >= N.hears.quay && { label: `Take him on, for ${p.price} crowns`, icon: 'coin', hint: mine ? `${mine.name} would have to go ashore again` : 'He stays until you are across', disabled: T.poor(p.price), run() { T.pay(p.price); w.pilot = p.id; T.back(house, p.name, p.kind === 'poor' ? 'He spits into his hand, and gives it to you. Then he asks where the bunk is.' : 'He goes home and fetches a mat, a small brass pot, and a bag that nobody may touch. Then he sits down in the bow, and stays there.', [`-${p.price} crowns`, `${p.name} comes with you`]); } },
        { label: lv >= N.hears.quay ? 'Not this one' : 'Thank him, and go on', cancel: true, quiet: true, run: () => T.open(house) }].filter(Boolean) });
    };
    const bed = Math.ceil(s.ship.crew * N.bed * N.wait), until = dateOf(s.day + N.wait);
    return [...here.filter((p) => p.id !== w.pilot).map((p) => { const lv = p.speech === 'spanish' ? 5 : level(p); return { label: lv >= N.hears.quay ? `Speak to ${p.name}` : `Speak to ${p.look.split(/[.,]/)[0].replace(/^An? /, (m) => m.toLowerCase())}`, icon: p.icon, hint: lv >= N.hears.quay ? `${p.price} crowns, as far as you understand it. In ${SPEECH[p.speech].name === 'Spanish' ? 'a sort of English' : SPEECH[p.speech].name}` : `He only speaks ${SPEECH[p.speech].name}`, run: meet(p) }; }),
      { label: 'Ask how the wind stands', icon: 'wind', hint: l >= N.hears.words ? 'They have been waiting for somebody to ask' : 'They will tell you, with their hands', run: talk },
      { label: 'Stay for a month', icon: 'moonstar', hint: `Until ${until.d} ${MONTHS[until.month]}. ${bed} crowns for the crew`, disabled: T.poor(bed), run() {
        T.pay(bed); for (let i = 0; i < N.wait && !s.life.dying; i++) { s.day += 1; s.flags.freshDay = s.day; G.live({ nursed: true, quiet: true }); } T.w.left = s.flags.outDay = s.flags.departDay = s.day; G.practise(tongue, 3); G.addMorale(6);
        T.back(house, 'A month ashore', `You learn how to sit in the shade, which is harder than it looks. By the end of it the children no longer run after you. ${l >= N.hears.words ? TALK[to][G.windWord(to)] : 'You look up at the flags on the roofs every morning, like everybody else.'}`, [`-${bed} crowns`, `Your ${SPEECH[tongue].name} is better`, 'Morale +6']); G.flushEdge(); } }];
  };
}

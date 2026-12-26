/**
 * Which continents the captain has heard of. Europe is always known; every other one has to be learnt of first, by a find or by a favour (data/lands.js), or by having been there.
 * Until then its crossings are not on any chart, and at the place itself the crew turn round. No DOM.
 * state.lands = { known: { world: day }, errands: { id: 'asked' | 'done' }, heard: { 'here:there': how many whispers }, old: 1 for a save from before there was any of this }
 */
import { LEADS, ERRANDS, WHISPERS, EDGE, REFUSE, CLOSER } from './data/lands.js';
import { CROSSINGS } from './data/crossings.js';
import { JOURNAL } from './data/west.js';
import { GOODS } from './data/goods.js';
import { TUNE } from './data/tuning.js';
import { WORLDS, harbourById, worldAt } from '../core/geo.js';
import { num } from './util.js';

const leadById = Object.fromEntries(LEADS.map((x) => [x.id, x])), low = (t) => t.replace(/^The /, 'the '), FAR = Object.keys(WORLDS).filter((id) => id !== 'europe');
export const freshLands = () => ({ known: {}, errands: {}, heard: {}, old: 0 });
/** old: the save is from before captains had to hear of a continent. */
export function repairLands(s, old) {
  const l = s.lands; for (const id of Object.keys(l.known)) if (!FAR.includes(id) || !Number.isFinite(l.known[id])) delete l.known[id];
  for (const id of Object.keys(l.errands)) if (!ERRANDS.some((e) => e.id === id) || !['asked', 'done'].includes(l.errands[id])) delete l.errands[id];
  for (const k of Object.keys(l.heard)) { const [a, b] = k.split(':'), all = WHISPERS[a]?.[b]; if (!all) delete l.heard[k]; else l.heard[k] = Math.min(all.length, Math.max(0, Math.round(num(l.heard[k])))); } if (old) l.old = 1;
}

export function installLands(G) {
  G.public.push('landKnown', 'landNews', 'hasNews');
  const S = () => G.state, L = () => G.state.lands, here = () => worldAt(S().pos.x).id;
  G.landKnown = (id) => id === 'europe' || L().known[id] != null || G.mapsSeen().includes(id);
  /** The journals of the ways that lead there from where she is, or the one that it belongs to. */
  const books = (id) => { const from = CROSSINGS.filter((c) => c.from === here() && c.to === id).map((c) => c.side); return from.length ? [...new Set(from)] : [JOURNAL[id]]; };

  /** From now on it is on the chart. Returns false when it was known already. */
  G.learnLand = (id) => {
    if (G.landKnown(id)) return false; L().known[id] = Math.floor(S().day); for (const k of books(id)) S()[k].open ??= S().day;
    G.log(`Heard of ${low(WORLDS[id].name)}.`, 'globe'); return true;
  };
  const after = (id, done = () => {}) => {
    const book = books(id)[0], page = book !== 'antarctic';   // Antarctica has no page of its own in the journal, only its mark on the chart
    return [...(page ? [{ label: 'See what it will take', icon: 'globe', run() { done(); G.track(book); G.emit('west', book); } }] : []), { label: page ? 'Not yet' : 'Write it down', hint: page ? 'It is in your journal, under Crossings' : null, cancel: true, quiet: page, run: done }];
  };
  G.landPanel = (lead, done) => { const x = leadById[lead]; if (!x) return done?.(); G.panel({ type: 'event', icon: 'globe', pic: x.pic, theme: 'sea', title: x.title, text: x.text, rewards: [`${WORLDS[x.to].name}: a new mark on your chart`], choices: after(x.to, done) }); };
  /** Opens every continent that the pages speak of. */
  G.checkLands = (quiet) => { for (const x of LEADS) if (!G.landKnown(x.to) && G.meets(x.needs).ok && G.learnLand(x.to) && !quiet) G.landPanel(x.id, G.pend({ type: 'land', id: x.id })); };
  const links = G.checkLinks; G.checkLinks = (quiet) => { const out = links(quiet); G.checkLands(quiet); return out; };
  /** After loading. Whoever sailed before this rule keeps what they had heard of, and all that was on the charts of the far waters where they have been. */
  G.settleLands = () => {
    const l = L(); if (l.old) { const been = G.mapsSeen(), know = (id) => { if (!G.landKnown(id)) l.known[id] = Math.floor(S().day); }; for (const id of FAR) if (S()[JOURNAL[id]].open != null) know(id); for (const c of CROSSINGS) if (c.from !== 'europe' && been.includes(c.from)) know(c.to); l.old = 0; }
    G.checkLands(true);
  };

  // ---- the edge ------------------------------------------------------------------------------
  /** She lies in waters that lead to a place that nobody aboard has heard of. */
  G.landEdge = (cross) => G.panel({ type: 'event', icon: 'globe', pic: 'land-edge', theme: 'sea', place: true, title: cross.name, text: `${EDGE[cross.to]}\n\n${L().heard[`${cross.from}:${cross.to}`] ? CLOSER : REFUSE}`, choices: [{ label: 'Turn back', cancel: true, run() {} }] });

  // ---- what people say --------------------------------------------------------------------------
  const unsaid = () => { const w = here(); return S().story.step < TUNE.lands.from ? [] : Object.keys(WHISPERS[w] || {}).filter((id) => !G.landKnown(id) && (L().heard[`${w}:${id}`] || 0) < WHISPERS[w][id].length); };
  const rumour = G.rumour; G.rumour = () => {
    const list = unsaid(); if (!list.length || G.rng() >= TUNE.lands.whisper) return rumour(); const w = here(), id = list.sort((a, b) => (L().heard[`${w}:${a}`] || 0) - (L().heard[`${w}:${b}`] || 0))[0], k = `${w}:${id}`, n = L().heard[k] || 0;
    L().heard[k] = n + 1; return WHISPERS[w][id][n];
  };
  const goods = (e) => `${GOODS[e.good].name} (${e.qty})`, open = (e) => L().errands[e.id] === 'asked';
  /** For the journal: what has been said about places that she does not know, and who is waiting for something. */
  G.landNews = () => [
    ...Object.entries(L().heard).flatMap(([k, n]) => { const [w, id] = k.split(':'); return G.landKnown(id) ? [] : WHISPERS[w][id].slice(0, n).map((text) => ({ icon: 'cup', text })); }),
    ...ERRANDS.filter(open).map((e) => ({ icon: 'letter', text: `${e.title}, in ${harbourById[e.town].name}, would like ${goods(e)}.` }))];
  G.hasNews = () => G.landNews().length > 0;

  // ---- favours -----------------------------------------------------------------------------------
  /** Somebody in the inn of a town who has been further than the map, for the choices of that house. */
  G.landChoice = (town, house) => ERRANDS.filter((e) => e.town === town && e.house === house && L().errands[e.id] !== 'done' && (open(e) || !G.landKnown(e.to))).map((e) => ({ label: `Sit down with ${e.who}`, icon: e.icon, star: !open(e), hint: open(e) ? goods(e) : null, run: () => sit(e) }));
  function sit(e) {
    const first = !open(e), has = G.have(e.good) >= e.qty; L().errands[e.id] = 'asked'; if (first) { G.log(`${e.title} would like ${goods(e)}.`); G.autosave(); }
    G.panel({ type: 'event', icon: e.icon, pic: `land-${e.id}`, theme: 'tavern', title: e.title, text: first ? e.ask : has ? '"Is that what I think it is?"' : e.wait, choices: [
      { label: `Hand over ${goods(e)}`, icon: 'hand', disabled: !has, hint: has ? null : `You have ${G.have(e.good)}`, run: () => tell(e) }, { label: first ? 'I shall see what I can do' : 'Another time', cancel: true, quiet: true, run: () => G.openBuilding(e.house) }] });
  }
  function tell(e) {
    if (G.takeCargo(e.good, e.qty) < e.qty) return; L().errands[e.id] = 'done'; const fresh = G.learnLand(e.to), rewards = [`${GOODS[e.good].name} -${e.qty}`, ...G.applyGain({ morale: 6, xp: ['adventure', TUNE.lands.xp] }), ...(fresh ? [`${WORLDS[e.to].name}: a new mark on your chart`] : [])]; G.sfx('page'); G.autosave();
    G.panel({ type: 'event', icon: e.icon, pic: `land-${e.id}`, theme: 'tavern', title: e.title, text: e.told, rewards, outcome: true, good: true, choices: fresh ? after(e.to) : [{ label: 'Thank you', cancel: true, run() {} }] });
  }
}

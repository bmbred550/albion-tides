/**
 * The New World: getting ready, crossing the ocean, and coming home. The words and the numbers of the legs are in data/west.js.
 * state.west = { open: day the chapter opened, voyage, crossings, returns, tries, pages: of the journal [{ text, title, day }], seen: legs that have been sailed, stall, watch }
 * voyage = { route, leg, told: the days of this leg have passed, at: 'leg' | 'scene' | 'stop' | 'land' | 'council' | 'next', scene, left: scenes to come on this leg, used: [ids], tries, from: day }
 * The crossing is one saved step at a time: every panel comes from state.west.voyage, so a reload opens the same page again.
 */
import { OPENS, READY, HORN, GATE, CHAPTER, ROUTES, LANDFALL, STOPS, COUNCIL, SCENES, ENDS, sceneById } from './data/west.js';
import { chartAt, toWorld } from '../core/geo.js';
import { TUNE } from './data/tuning.js';
import { monthOf, MONTHS } from './calendar.js';
import { clamp, num, pick, plural } from './util.js';
import { entryById } from './discoveries.js';

export const freshWest = () => ({ open: null, voyage: null, crossings: 0, returns: 0, tries: 0, pages: [], seen: [], stall: null, watch: 0, news: 0 });
/** Throws away what a damaged save says about a crossing; the ship is then still where it began. */
export function repairWest(s) {
  const w = s.west, v = w.voyage; for (const k of ['crossings', 'returns', 'tries', 'watch', 'news']) w[k] = Math.max(0, Math.round(num(w[k])));
  w.pages = w.pages.filter((p) => p && p.text && Number.isFinite(p.day)).slice(-60);
  w.seen = Array.isArray(w.seen) ? w.seen.filter((x) => { const [r, id] = String(x).split(':'); return ROUTES[r]?.legs.some((l) => l.id === id); }) : [];
  if (v && !(ROUTES[v.route]?.legs[v.leg] && Array.isArray(v.used) && ['leg', 'scene', 'stop', 'land', 'council', 'next'].includes(v.at) && (v.at !== 'scene' || sceneById[v.scene]))) w.voyage = null;
  if (w.stall && !(Array.isArray(w.stall.goods) && Array.isArray(w.stall.wants))) w.stall = null;
}
const W = TUNE.west;

export function installWest(G) {
  G.public.push('westInfo', 'oceanGate', 'openOcean', 'abroad', 'chart');
  const S = () => G.state, west = () => S().west, near = (p, g) => { const w = toWorld(g.lon, g.lat); return Math.hypot(w.x - p.x, w.z - p.z) < g.r; };
  /** Is the ship on the other side of the ocean? */
  G.abroad = () => !!G.chart().far;
  /** The waters that the ship is on (CHARTS in core/geo.js). */
  G.chart = () => chartAt(S().pos.x, S().pos.z);

  // ---- the chapter -----------------------------------------------------------------------
  G.openChapter = () => {
    if (west().open != null || !G.meets(OPENS).ok) return; west().open = S().day; G.log('Turned to the last blank page of the Rutter.', 'globe');
    const done = G.pend({ type: 'chapter' }); G.chapterPanel(done);
  };
  G.chapterPanel = (done) => G.panel({ type: 'event', icon: 'globe', pic: 'west-open', theme: 'sea', title: CHAPTER.title, text: CHAPTER.link, choices: [
    { label: 'See what it will take', icon: 'globe', run() { done(); G.track('west'); G.emit('west'); } }, { label: 'Not yet', hint: 'It is in your journal, under West', cancel: true, quiet: true, run: done }] });
  const horn = () => (G.isFound(HORN.id) ? { plus: HORN.plus + (G.tierOf(HORN.id) >= 2 ? HORN.more : 0), full: G.tierOf(HORN.id) >= 2 } : null);
  const stores = () => Math.floor(Math.min(...Object.values(G.supplyDays())));
  /** What it takes, one line each, and whether it is there. */
  G.westReady = () => {
    const { sea, days, ...needs } = READY, list = [...G.meets(needs).list], d = stores();
    list.push({ ok: G.seaRank() >= sea, icon: 'ship', text: 'A ship that can stand rough seas: a pinnace, or better' }, { ok: d >= days, icon: 'barrel', text: `Food and water for ${days} days${d < days ? `. You have ${Math.max(0, d)}. Fewer hands eat less` : ''}` });
    return { ok: list.every((x) => x.ok), list };
  };
  /** The legs that have been sailed, 'route:leg'. A captain who has crossed knows at least one whole way. */
  const seen = () => { const w = west(); return w.crossings && !w.seen.some((k) => !k.startsWith('home:')) ? [...w.seen, ...ROUTES.south.legs.map((l) => `south:${l.id}`)] : w.seen; };
  /** Everything for the journal. */
  G.westInfo = () => {
    const w = west(), v = w.voyage, h = horn(), lead = S().secrets[HORN.id]; if (w.open == null && !w.pages.length) return null;
    return { ...G.westReady(), goal: CHAPTER.goal, crossings: w.crossings, returns: w.returns, tries: w.tries, pages: w.pages, seen: seen(), abroad: G.abroad(), voyage: v && { route: v.route, leg: v.leg }, horn: h ? { found: true, plus: h.plus, full: h.full, name: G.nameOf(HORN.id) } : { found: false, heard: lead?.open != null }, tracked: S().quests.tracked === 'west' };
  };
  /** What the journal and the red marker say about it. */
  G.westGoal = (sea) => {
    if (west().open == null) return null; const title = G.abroad() ? 'The way home' : 'The New World';
    if (G.abroad()) return { title, text: sea ? 'Sail east, out past the islands, to the edge of the chart' : 'Fill the hold and the casks at the quay, then sail east past the islands', target: { lon: GATE.home.lon, lat: GATE.home.lat }, building: sea ? null : G.quayDoor() };
    const r = G.westReady(), lack = r.list.filter((x) => !x.ok); if (r.ok) return { title, text: sea ? CHAPTER.goal : 'Everything is ready. Cast off, and sail to the western edge of the chart', target: { lon: GATE.out.lon, lat: GATE.out.lat }, building: sea ? null : 'harbour' };
    return { title, text: `Still needed: ${lack.slice(0, 2).map((x) => x.text.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())).join('; ')}${lack.length > 2 ? `; and ${lack.length - 2} more in the journal` : ''}`, target: null, building: null };
  };

  // ---- the edge of the chart ------------------------------------------------------------------
  G.oceanGate = (p) => {
    if (west().voyage || G.rt.battle) return null;
    if (G.abroad()) return near(p, GATE.home) ? 'Steer for home' : null;
    return west().open != null && G.chart().id === 'home' && near(p, GATE.out) ? 'Stand out into the west' : null;
  };
  const listText = (r) => r.list.filter((x) => !x.ok).map((x) => x.text).join('. ');
  G.openOcean = () => {
    if (west().voyage) return; const s = S(), h = horn(), away = G.abroad(), left = stores();
    const go = (route) => () => { west().voyage = { route, leg: 0, told: false, at: 'leg', scene: null, left: ROUTES[route].legs[0].scenes, used: [], tries: 0, from: s.day }; west().tries += away ? 0 : 1; s.course = null; page(away ? 'You turn her head to the north and east.' : 'You stand out into the west.', away ? 'Leaving the islands' : 'Leaving Scilly'); step(); };
    if (away) return G.panel({ type: 'event', icon: 'home', pic: 'cross-home', theme: 'sea', place: true, title: 'The long way home', stats: true, text: `Nothing lies east of here but wind, and it is blowing the wrong way. You go north until it changes its mind, and then it takes you home. It will be about 36 days. You have food and water for ${left}.${left < 30 ? ' That is not enough, and everybody aboard can count.' : ''}`, choices: [
      { label: 'Steer for home', icon: 'home', hint: ROUTES.home.hint, run: go('home') }, { label: 'Not yet', cancel: true, quiet: true, run() {} }] });
    const r = G.westReady(); if (!r.ok) return G.panel({ type: 'event', icon: 'globe', pic: 'west-edge', theme: 'sea', place: true, title: 'The edge of the chart', stats: true, text: `Scilly is behind you, and there is nothing in front. The crew look at the nothing, and then at you. You are not ready for this. ${listText(r)}.`, choices: [{ label: 'Turn back, for now', cancel: true, run() {} }] });
    const month = monthOf(s.day), open = ROUTES.north.months.includes(month), hard = month >= 9 || month <= 1;
    G.panel({ type: 'event', icon: 'globe', pic: 'west-edge', theme: 'sea', place: true, title: 'The edge of the chart', stats: true, text: `Scilly is behind you, and there is nothing in front. You have food and water for ${left} days. Half of the crew are looking forward, and half of them are looking back.${h ? ' You take the old horn out of its cloth. It is warm, which it has no reason to be.' : ''}${hard ? ' It is late in the year for this, and the sea says so.' : ''}`, choices: [
      { label: 'South, with the trade wind', icon: 'sun', hint: ROUTES.south.hint, run: go('south') },
      ...(h ? [{ label: 'North, by the marks on the horn', icon: 'moonstar', star: true, hint: open ? ROUTES.north.hint : `Shut by ice until ${MONTHS[ROUTES.north.months[0]]}`, disabled: !open, run: go('north') }] : []),
      { label: 'Not today', cancel: true, quiet: true, run() {} }] });
  };

  // ---- one page after another -------------------------------------------------------------------
  const page = (text, title) => { west().pages.push({ title, text, day: S().day }); if (west().pages.length > 60) west().pages.shift(); };
  const mods = () => { const h = horn(), m = monthOf(S().day), out = []; if (h && west().voyage.route !== 'home') out.push({ label: 'The Vinland horn', n: h.plus }); else if (h) out.push({ label: 'The Vinland horn', n: 1 }); if (m >= 9 || m <= 1) out.push({ label: 'Winter on the ocean', n: -W.winter }); return out; };
  const check = (c) => ({ skill: c.skill, study: c.study, speech: c.speech, dc: c.dc + W.harder[west().voyage.route], past: c.past, mate: c.mate, mods: mods() });
  const scale = () => G.shipStats().maxHull / 160;                                // losses are written for an average ship
  /** Days at sea, all at once: stores, tempers, health. Returns what the captain should know. */
  function sail(days) {
    const s = S(), sh = s.ship, crew = sh.crew, was = s.life.ill?.id, m = sh.morale; let left = Math.max(0, days);
    while (left > 0 && !s.life.dying) { const d = Math.min(1, left); left -= d; G.passDays(d); G.live({ sea: true, quiet: true }); sh.fatigue = Math.min(sh.fatigue, 88); }
    sh.morale = clamp(m - days * W.gloom * ease(), 0, 100); if (sh.food <= 0 || sh.water <= 0) sh.morale = Math.max(0, sh.morale - 14);
    const out = [`${plural(Math.round(days), 'day')}`]; if (sh.crew < crew) out.push(`Crew -${crew - sh.crew}`); if (s.life.ill && s.life.ill.id !== was) out.push(`You fall ill: ${G.lifeInfo().ill.name.toLowerCase()}`); if (sh.food <= 0) out.push('No food left'); if (sh.water <= 0) out.push('No water left'); return out;
  }
  const ease = () => (horn() ? HORN.ease : 1);
  /** What a choice brings. stores: days of food and water. */
  function gain(g = {}) {
    const { days = 0, stores: st = 0, ...rest } = g, out = [], use = G.dailyUse(), sh = S().ship; if (rest.hull < 0) rest.hull = Math.round(rest.hull * scale() * W.harsh); if (rest.morale < 0) rest.morale = Math.round(rest.morale * ease() * W.harsh);
    if (st) { const n = Math.round(st * use); sh.food = Math.max(0, sh.food + n); sh.water = Math.max(0, sh.water + n); out.push(`Food and water for ${plural(Math.abs(st), 'day')} ${st > 0 ? 'more' : 'less'}`); }
    if (days > 0) out.push(...sail(days)); else if (days < 0) { S().west.voyage.saved = (S().west.voyage.saved || 0) - days; out.push(`${plural(-days, 'day')} saved`); }
    out.push(...G.applyGain(rest)); if (sh.hull < 6) sh.hull = 6; return out;
  }
  /** Fills the casks up to so many days, for money, as far as the hold and the purse allow. */
  function fill(days) { if (!days) return []; const p = G.provision(days); if (!p.casks) return []; G.addGold(-p.cost); S().ship.food += p.food; S().ship.water += p.water; return [`Food and water for ${plural(stores(), 'day')}`, `-${p.cost} crowns`]; }
  const mapOf = (outcome) => { const v = west().voyage; return v && !outcome && (v.at === 'leg' || v.at === 'land') ? { voyage: { route: v.route, leg: v.leg }, seen: seen() } : null; };
  const put = (o) => G.panel({ type: 'event', theme: 'sea', stats: true, pic: ROUTES[west().voyage?.route]?.pic, ocean: mapOf(o.outcome), ...o });
  const saved = () => { const p = S().pending ||= []; if (!p.some((x) => x.type === 'west')) p.push({ type: 'west', id: 'west' }); G.autosave(); };
  const over = () => { west().voyage = null; S().pending = (S().pending || []).filter((x) => x.type !== 'west'); };

  /** Shows the page that the voyage has come to. The days of a leg pass when it is opened for the first time. */
  function step() {
    const s = S(), v = west().voyage; if (!v || s.life.ended || s.life.dying) return;                       // it goes on when the captain wakes: G.resumeWest
    const R = ROUTES[v.route], leg = R.legs[v.leg]; if (v.at !== 'leg' || v.told) saved();
    if (v.at === 'leg') {
      let rewards = []; if (!v.told) { const cut = Math.min(v.saved || 0, leg.days - 1); v.saved = 0; v.told = true; rewards = sail(leg.days - cut); page(leg.text, leg.title); const k = `${v.route}:${leg.id}`; if (!west().seen.includes(k)) west().seen.push(k); saved(); }
      return put({ icon: R.icon, title: leg.title, text: leg.text, rewards, choices: [{ label: leg.find ? 'Go ashore' : leg.stop ? 'Look for a landing' : leg.land && !v.left ? 'Look for the land' : 'Sail on', run() { if (leg.find && !G.isFound(leg.find)) { G.discoverAt(leg.find); G.addMorale(14); forage(); } onward(); } }, ...turnBack(leg)] });
    }
    if (v.at === 'council') return council();
    if (v.at === 'scene') {
      const x = sceneById[v.scene]; const end = (o) => { page(o.text, x.title); v.at = 'next'; return o; };
      return put({ icon: x.icon, pic: `west-${x.id}`, title: x.title, text: x.text, choices: x.choices.filter((c) => !c.needs || G.meets(c.needs).ok).map((c) => {
        const ck = c.skill && check(c); return { label: c.label, hint: c.hint, lean: c.lean, opened: G.openedBy(c.needs), check: ck && G.odds(ck), risk: c.hurt || 0, run() {
          if (c.lean) G.lean(c.lean);
          if (!ck) { const o = end(c.out); G.spoke(c.needs); return put({ icon: x.icon, title: x.title, text: o.text, rewards: gain(o.gain), outcome: true, good: true, choices: [{ label: 'Sail on', cancel: true, run: onward }] }); }
          G.attempt({ title: x.title, icon: x.icon, check: ck, settle: (r) => { const o = end(r.ok ? c.win : c.lose), more = gain({ ...o.gain, ...(!r.ok && c.hurt ? { hurt: c.hurt, cause: c.cause } : {}) }); return { text: o.text, rewards: more, label: 'Sail on', then: onward }; } });
        } }; }) });
    }
    if (v.at === 'stop') {
      const x = STOPS[leg.stop], done = (o) => { page(o.text, x.title); v.at = 'next'; if (o.fresh) s.flags.freshDay = s.day; const out = [...fill(o.fill), ...gain(o.gain)]; if (o.fresh) { G.live({ sea: true, quiet: true }); if (s.life.ill?.id === 'scurvy') s.life.ill = null; } return out; };
      return put({ icon: x.icon, pic: `west-${leg.stop}`, theme: 'shore', title: x.title, text: x.text, choices: [...x.choices.filter((c) => !c.needs || G.meets(c.needs).ok).map((c) => { const ck = c.skill && check(c); return { label: c.label, hint: c.hint, opened: G.openedBy(c.needs), check: ck && G.odds(ck), run() {
        if (c.lean) G.lean(c.lean); if (!ck) return put({ icon: x.icon, title: x.title, text: c.out.text, rewards: done(c.out), outcome: true, good: true, choices: [{ label: 'Sail on', cancel: true, run: onward }] });
        G.attempt({ title: x.title, icon: x.icon, check: ck, settle: (r) => { const o = r.ok ? c.win : c.lose; return { text: o.text, rewards: done(o), label: 'Sail on', then: onward }; } }); } }; }), ...turnBack(leg)] });
    }
    if (v.at === 'land') {
      const L = LANDFALL[v.route === 'home' ? 'home' : 'out'], dc = Math.max(8, L.dc - v.tries * L.easier);
      return put({ icon: 'spyglass', title: L.title, text: v.tries ? 'You are closer than you were. You know at least where it is not.' : 'Everybody who is awake is looking forward, and everybody who is asleep has been told to dream forward.', choices: [...L.choices.map((c) => { const ck = check({ ...c, dc }); return { label: c.label, hint: c.hint, check: G.odds(ck), run: () => G.attempt({ title: L.title, icon: 'spyglass', check: ck, settle: (r) => {
        if (r.ok) return { text: v.route === 'home' ? '"There", you say, and point at some rain. The rain moves over, and there it is.' : '"There", you say, and point at a cloud. The cloud does not move. There is something green underneath it.', label: 'Land!', then: arrive };
        const t = L.miss[v.tries % L.miss.length]; v.tries++; page(t, L.title); return { text: t, rewards: gain({ days: L.again, morale: -6 }), label: 'Try again', then: onward }; } }) }; })] });
    }
  }
  function forage() { S().flags.freshDay = S().day; const n = Math.min(Math.round(G.dailyUse() * W.vinland), Math.floor(G.cargoFree() / 2)); S().ship.food += Math.max(0, n); S().ship.water += Math.max(0, n); }
  const turnBack = (leg) => (leg.back ? [{ label: 'Turn back to Scilly', quiet: true, hint: 'There is still time', run: goBack }] : []);

  /** Decides what comes next: trouble first, then what is left of this leg, then the next one. */
  function onward() {
    const s = S(), v = west().voyage; if (!v || s.life.ended || s.life.dying) return; const legs = ROUTES[v.route].legs, leg = legs[v.leg], sh = s.ship, frac = sh.hull / G.shipStats().maxHull; const was = v.at;
    if (v.route === 'home') { if (frac < W.sinking || sh.crew < 2) { over(); const p = toWorld(GATE.back.lon, GATE.back.lat); Object.assign(s.pos, { x: p.x, z: p.z }); return G.towHome('The pumps have stopped keeping up. A Bristol ship with a hold full of cod finds you low in the water, and passes a rope without being asked.'); } }
    else if ((sh.morale < W.mutiny || frac < W.sinking || sh.crew < 2) && !(v.calm > 0)) { v.at = 'council'; return step(); }
    if (v.calm > 0) v.calm--;
    if (was === 'land') { v.at = 'land'; return step(); }
    if (v.left > 0) { const pool = SCENES.filter((x) => leg.pool.includes(x.pool) && !v.used.includes(x.id)); if (pool.length) { const x = pick(G.rng, pool); v.left--; v.used.push(x.id); v.at = 'scene'; v.scene = x.id; return step(); } v.left = 0; }
    if (leg.stop && was === 'leg') { v.at = 'stop'; return step(); }
    if (leg.land) { v.at = 'land'; return step(); }
    v.leg++; v.at = 'leg'; v.told = false; v.left = legs[v.leg].scenes; step();
  }
  function council() {
    const v = west().voyage, C = COUNCIL, wreck = S().ship.hull / G.shipStats().maxHull < W.sinking || S().ship.crew < 2, ck = check({ ...C.stay }), loud = { ...ck, adv: 'The Vinland horn' };
    const stay = (text) => { v.calm = 2; page(text, C.title); G.addMorale(12); return text; };
    put({ icon: 'crew', title: C.title, text: wreck ? 'The carpenter does not say anything. He opens the hatch, and lets you look. There is more sea in the ship than there ought to be, and not enough ship round it. She may get home. She will not get any further.' : C.text, choices: [
      ...(wreck ? [] : [...(horn() ? [{ label: C.horn, icon: 'moonstar', star: true, hint: 'You roll two dice, and keep the better one', check: G.odds(loud), run: () => G.attempt({ title: C.title, icon: 'moonstar', check: loud, settle: (r) => (r.ok ? (v.at = 'next', { text: stay(C.hornWin), rewards: ['Morale +12'], label: 'Sail on', then: onward }) : { text: C.hornLose, label: 'Turn back', then: goBack }) }) }] : [
        { label: C.stay.label, hint: C.stay.hint, check: G.odds(ck), run: () => G.attempt({ title: C.title, icon: 'crew', check: ck, settle: (r) => (r.ok ? (v.at = 'next', { text: stay(C.stay.win), rewards: ['Morale +12'], label: 'Sail on', then: onward }) : { text: C.stay.lose, label: 'Turn back', then: goBack }) }) }])]),
      { ...C.turn, quiet: !wreck, run: goBack }] });
  }
  const shift = (g, text) => { const s = S(), p = toWorld(g.lon, g.lat); Object.assign(s.pos, { x: p.x, z: p.z, heading: g.heading }); s.mode = 'sea'; G.rt.region = null; G.rt.battle = null; G.rt.warned = {}; G.rt.lastEvent = s.day; G.autosave(); G.emit('ocean', { text }); };
  /** The crossing has failed, and the ship has not. The way back takes as long as the way out, less the time spent looking. */
  function goBack() {
    const s = S(), v = west().voyage, gone = Math.max(2, (s.day - v.from) * W.back), far = v.leg > 0 || gone > 6; over(); const sh = s.ship, use = G.dailyUse() * gone;
    sh.food = Math.max(sh.food, use * 0.75); sh.water = Math.max(sh.water, use * 0.85); /* the wind and the rain are kind to those who go home */ s.flags.freshDay = Math.max(s.flags.freshDay || 0, s.day - 6); const lost = far ? sail(gone) : [];
    sh.morale = Math.max(sh.morale, 30); sh.hull = Math.max(sh.hull, G.shipStats().maxHull * 0.2); G.learn('globe', W.lesson); page(COUNCIL.back, 'Back to Scilly'); G.log('Stood out into the west, and turned back.', 'globe'); if (s.life.dying) { shift(GATE.back, 'Coming back into home water…'); return G.flushEdge(); }
    G.panel({ type: 'event', icon: 'home', pic: 'west-back', theme: 'sea', title: 'Back to Scilly', text: far ? COUNCIL.back : 'You turn her round while you can still see where you came from. There is no shame in it, says the bosun, and he says it a little too often.', rewards: [...lost, `Geography: ${W.lesson} notes`], outcome: true, good: false, choices: [{ label: 'England', cancel: true, run() { shift(GATE.back, 'Coming back into home water…'); } }] });
  }
  function arrive() {
    const s = S(), v = west().voyage, home = v.route === 'home', first = home ? !west().returns : !west().crossings, E = ENDS[home ? 'home' : 'out'], days = Math.round(s.day - v.from); over();
    if (home) west().returns++; else west().crossings++; const rewards = [`${days} days from land to land`];
    if (first) { rewards.push(...G.applyGain(home ? W.reward.home : W.reward.out)); s.life.story.push({ day: Math.floor(s.day), text: home ? 'Came home from the New World.' : `Crossed the ocean in ${days} days, and saw the New World.`, icon: 'globe' }); } else G.addMorale(20); G.log(home ? `Came home from the New World in ${days} days.` : `Crossed the ocean to the New World in ${days} days.`, 'globe');
    if (!home) s.ship.water += Math.min(Math.round(G.dailyUse() * 6), G.cargoFree()); s.ship.morale = Math.max(s.ship.morale, 55); page(E.text.split('\n\n')[0], E.title); if (S().quests.tracked === 'west') S().quests.tracked = null;
    G.panel({ type: 'event', icon: 'globe', pic: home ? 'west-home' : 'west-land', theme: home ? 'sea' : 'shore', title: E.title, text: `${E.text}${first ? `\n\n${E.first}` : ''}`, rewards, outcome: true, good: true, choices: [{ label: home ? 'Take her in' : 'Sail in among the islands', cancel: true, run() { shift(home ? GATE.back : GATE.land, home ? 'Coming into home water…' : 'Coming into warm water…'); } }] });
  }

  /** After a reload, or when the captain has come back from the edge. */
  G.resumeWest = () => { const v = west().voyage; if (!v) return; if (v.at === 'next') onward(); else step(); };
  // A new page may open the chapter; a voyage survives being told that the captain is dying.
  const links = G.checkLinks; G.checkLinks = (quiet) => { const out = links(quiet); if (!quiet) G.openChapter(); return out; };
}
export const isWestPage = (id) => entryById[id]?.cat === 'west';

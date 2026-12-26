/**
 * The New World, Africa and India: getting ready, crossing the ocean, and coming home. The words and the numbers of the legs are in data/west.js, data/south.js and data/east.js.
 * There is one voyage at a time, in state.west.voyage. state.south = { open, crossings, returns, tries, pages, seen } is the journal of the way to Africa, and state.monsoon that of the way to India (monsoon.js).
 * state.west = { open: day the chapter opened, voyage, crossings, returns, tries, pages: of the journal [{ text, title, day }], seen: legs that have been sailed, stall, watch }
 * state.pacific is that of the ways over the Pacific (pacific.js), with ways: [routes that have been sailed], and state.antarctic that of the Drake Passage, in the same form. GUIDED names these two.
 * voyage = { route, leg, told: the days of this leg have passed, at: 'leg' | 'scene' | 'stop' | 'play' | 'land' | 'council' | 'next', scene, play: the little game of a leg (pacific.js), played: the leg whose game is over, left: scenes to come on this leg, used: [ids], tries, from: day }
 * The crossing is one saved step at a time: every panel comes from state.west.voyage, so a reload opens the same page again.
 */
import { OPENS, READY, HORN, GATE, CHAPTER, GUIDED, JOURNAL, ROUTES, SIDES, STOPS, SCENES, sceneById, sideOfRoute } from './data/west.js';
import * as SOUTH from './data/south.js';
import * as EAST from './data/east.js';
import { DOOR, isWet, N as NECK } from './data/isthmus.js';
import { freshMonsoon, repairMonsoon } from './monsoon.js';
import { DOORS, GAMES, didIt, endOf, freshPacific, pacificHarsh, pacificMods, pacificPace, pity, repairPacific, sanePlay } from './pacific.js';
import { GOAL as OVER_THERE } from './data/pacific.js';
import { CROSSINGS } from './data/crossings.js';
import { CHARTS, WORLDS, chartAt, toWorld, worldAt } from '../core/geo.js';
import { TUNE } from './data/tuning.js';
import { monthOf, MONTHS } from './calendar.js';
import { clamp, num, pick, plural } from './util.js';
import { entryById } from './discoveries.js';

export const freshWest = () => ({ open: null, voyage: null, crossings: 0, returns: 0, tries: 0, pages: [], seen: [], stall: null, watch: 0, news: 0 });
export const freshIsthmus = () => ({ open: null, crossings: 0, returns: 0, tries: 0, pages: [], seen: [] });
export const freshSouth = () => ({ open: null, crossings: 0, returns: 0, tries: 0, pages: [], seen: [] });
/** Throws away what a damaged save says about a crossing; the ship is then still where it began. */
export function repairWest(s) {
  const w = s.west, v = w.voyage; for (const k of ['crossings', 'returns', 'tries', 'watch', 'news']) w[k] = Math.max(0, Math.round(num(w[k])));
  s.monsoon = { ...freshMonsoon(), ...s.monsoon }; repairMonsoon(s); s.isthmus = { ...freshIsthmus(), ...s.isthmus }; repairPacific(s, ROUTES);
  for (const o of [s.south, s.monsoon, s.isthmus, s.pacific, s.antarctic]) { for (const k of ['crossings', 'returns', 'tries']) o[k] = Math.max(0, Math.round(num(o[k]))); if (!Number.isFinite(o.open)) o.open = null; }
  for (const [side, o] of [['west', w], ['south', s.south], ['monsoon', s.monsoon], ['isthmus', s.isthmus], ['pacific', s.pacific], ['antarctic', s.antarctic]]) {
    o.pages = Array.isArray(o.pages) ? o.pages.filter((p) => p && p.text && Number.isFinite(p.day)).slice(-60) : [];
    o.seen = Array.isArray(o.seen) ? o.seen.filter((x) => { const [r, id] = String(x).split(':'); return sideOfRoute(r) === side && ROUTES[r]?.legs.some((l) => l.id === id); }) : [];
  }
  if (v && !(ROUTES[v.route]?.legs[v.leg] && Array.isArray(v.used) && ['leg', 'scene', 'stop', 'land', 'council', 'next', 'play'].includes(v.at) && (v.at !== 'scene' || sceneById[v.scene]) && (!v.play && v.at !== 'play' || sanePlay(v.play, ROUTES[v.route].legs[v.leg])))) w.voyage = null;
  if (w.stall && !(Array.isArray(w.stall.goods) && Array.isArray(w.stall.wants))) w.stall = null;
}

export function installWest(G) {
  G.public.push('westInfo', 'southInfo', 'monsoonInfo', 'pacificInfo', 'oceanGate', 'crossings', 'crossingAt', 'openOcean', 'abroad', 'chart', 'mapsSeen');
  const S = () => G.state, west = () => S().west, south = () => S().south, near = (p, g) => { const w = toWorld(g.lon, g.lat); return Math.hypot(w.x - p.x, w.z - p.z) < g.r; };
  /** The ocean that is being crossed, its journal, its numbers and its words. */
  const side = () => sideOfRoute(west().voyage?.route), book = () => S()[side()], T = () => TUNE[side()], X = (id = side()) => SIDES[id];
  const said = (t) => (typeof t === 'function' ? t(G) : t), india = () => S().monsoon, inAfrica = () => worldAt(S().pos.x).id === 'africa';
  /** Where this voyage ends, and where the ship is again when it has turned back. */
  const landOf = (R) => R.land || (R.back ? X().gate.back : X().gate.land), startOf = (R) => R.from || X().gate.back;
  /** Is the ship on the other side of an ocean? */
  G.abroad = () => !!G.chart().far;
  /** The waters that the ship is on (CHARTS in core/geo.js). */
  G.chart = () => chartAt(S().pos.x, S().pos.z);

  // ---- the chapter -----------------------------------------------------------------------
  G.openChapter = () => {
    if (west().open != null || !G.meets(OPENS).ok) return; west().open = S().day; G.log('Turned to the last blank page of the Rutter.', 'globe');
    const done = G.pend({ type: 'chapter' }); G.chapterPanel(done);
  };
  /** Africa: when the Pillars are drawn, or when somebody simply sails there. */
  G.openSouth = (quiet) => {
    if (south().open != null || !quiet && !G.meets(SOUTH.OPENS).ok) return false; south().open = S().day; G.log(SOUTH.WORDS.log.opened, 'globe'); if (quiet) return true;
    G.panel({ type: 'event', icon: 'globe', pic: 'south-open', theme: 'sea', title: SOUTH.CHAPTER.title, text: SOUTH.CHAPTER.link, choices: [
      { label: 'See what it will take', icon: 'globe', run() { G.track('south'); G.emit('west', 'south'); } }, { label: 'Not yet', hint: 'It is in your journal, under Crossings', cancel: true, quiet: true, run() {} }] }); return true;
  };
  G.chapterPanel = (done) => G.panel({ type: 'event', icon: 'globe', pic: 'west-open', theme: 'sea', title: CHAPTER.title, text: CHAPTER.link, choices: [
    { label: 'See what it will take', icon: 'globe', run() { done(); G.track('west'); G.emit('west'); } }, { label: 'Not yet', hint: 'It is in your journal, under Crossings', cancel: true, quiet: true, run: done }] });
  const horn = () => (side() === 'west' && G.isFound(HORN.id) ? { plus: HORN.plus + (G.tierOf(HORN.id) >= 2 ? HORN.more : 0), full: G.tierOf(HORN.id) >= 2 } : null);
  const stores = () => Math.floor(Math.min(...Object.values(G.supplyDays())));
  const shipLines = (sea, days, what) => { const d = stores(); return [{ ok: G.seaRank() >= sea, icon: 'ship', text: what }, { ok: d >= days, icon: 'barrel', text: `Food and water for ${days} days${d < days ? `. You have ${Math.max(0, d)}.` : ''}` }]; };
  const ready = (list) => ({ ok: list.every((x) => x.ok), list });
  G.southReady = () => ready(shipLines(SOUTH.READY.sea, SOUTH.READY.days, 'Any ship but the very smallest: a Thames hoy, or better'));
  G.monsoonReady = () => ready(shipLines(2, 24, 'Any ship but the very smallest: a Thames hoy, or better'));   // what is wise; nobody is stopped
  /** Pages that nobody has named to her all read the same. They become one line, which says where to look. */
  const blanks = (list) => { const blank = (x) => !x.ok && /^A blank page/.test(x.text), some = list.filter(blank); return some.length ? [{ ok: false, icon: 'book', text: `Draw ${some.length === 1 ? 'one more landmark' : `${some.length} more landmarks`} in the far west of Cornwall and beyond it` }, ...list.filter((x) => !blank(x))] : list; };
  /** What it takes, one line each, and whether it is there. */
  G.westReady = () => {
    const { sea, days, ...needs } = READY; return ready([...blanks(G.meets(needs).list), ...shipLines(sea, days, 'A ship that can stand rough seas: a pinnace, or better')]);
  };
  /** The legs that have been sailed, 'route:leg'. A captain who has crossed knows at least one whole way. */
  const seen = () => { const w = west(); return w.crossings && !w.seen.some((k) => !ROUTES[k.split(':')[0]]?.back) ? [...w.seen, ...ROUTES.south.legs.map((l) => `south:${l.id}`)] : w.seen; };
  /** Everything for the journal. */
  G.westInfo = () => {
    const w = west(), v = w.voyage, h = horn(), lead = S().secrets[HORN.id]; if (w.open == null && !w.pages.length) return null;
    return { ...G.westReady(), goal: CHAPTER.goal, crossings: w.crossings, returns: w.returns, tries: w.tries, pages: [...w.pages, ...S().isthmus.pages, ...S().antarctic.pages].sort((a, b) => a.day - b.day), seen: seen(), abroad: G.chart().world.id === 'indies', voyage: v && side() === 'west' ? { route: v.route, leg: v.leg } : null, horn: h ? { found: true, plus: h.plus, full: h.full, name: G.nameOf(HORN.id) } : { found: false, heard: lead?.open != null }, tracked: S().quests.tracked === 'west' };
  };
  G.southInfo = () => {
    const w = south(), v = west().voyage; if (w.open == null && !w.pages.length) return null;
    return { ...G.southReady(), goal: SOUTH.CHAPTER.goal, crossings: w.crossings, returns: w.returns, tries: w.tries, pages: w.pages, seen: w.seen, abroad: inAfrica(), voyage: v && side() === 'south' ? { route: v.route, leg: v.leg } : null, tracked: S().quests.tracked === 'south' };
  };
  G.monsoonInfo = () => {
    const w = india(), v = west().voyage; if (w.open == null && !w.pages.length) return null;
    return { ...G.monsoonReady(), crossings: w.crossings, returns: w.returns, tries: w.tries, pages: w.pages, seen: w.seen, abroad: G.chart().world.id === 'india', pilot: G.pilot(), voyage: v && side() === 'monsoon' ? { route: v.route, leg: v.leg } : null, tracked: S().quests.tracked === 'monsoon' };
  };
  G.monsoonGoal = (sea) => {
    if (india().open == null || !G.abroad() || G.chart().world.id === 'indies') return null; const back = G.chart().world.id === 'india', p = S().pos, C = EAST.CHAPTER, far = (o) => { const w = toWorld(o.lon, o.lat); return Math.hypot(w.x - p.x, w.z - p.z); };
    const door = CROSSINGS.filter((c) => c.side === 'monsoon' && !c.out === back).map((c) => c.gate).sort((a, b) => far(a) - far(b))[0]; return { title: back ? 'The way back to Africa' : 'The way to India', text: sea ? (back ? C.away : C.goal) : 'Fill the casks, and cast off', target: { lon: door.lon, lat: door.lat }, building: sea ? null : G.quayDoor() };
  };
  G.pacificInfo = () => {
    const w = S().pacific, v = west().voyage; if (w.open == null && !w.pages.length) return null;
    return { crossings: w.crossings, tries: w.tries, pages: w.pages, seen: w.seen, ways: w.ways, there: G.chart().world.id === 'oceania', voyage: v && side() === 'pacific' ? { route: v.route, leg: v.leg } : null, tracked: S().quests.tracked === 'pacific' };
  };
  /** The nearest water on this map from which one can cross the Pacific. */
  G.pacificGoal = (sea) => {
    const p = S().pos, far = (c) => { const w = toWorld(c.gate.lon, c.gate.lat); return Math.hypot(w.x - p.x, w.z - p.z); }, c = CROSSINGS.filter((q) => q.side === 'pacific' && q.from === worldAt(p.x).id).sort((a, b) => far(a) - far(b))[0];
    return S().pacific.open == null || !c ? null : { title: OVER_THERE.title, text: sea ? `${OVER_THERE.text}. The nearest is ${c.name.replace(/^The /, 'the ')}` : 'Fill the casks, and cast off', target: { lon: c.gate.lon, lat: c.gate.lat }, building: sea ? null : G.quayDoor() };
  };
  const lackText = (lack) => `Still needed: ${lack.slice(0, 2).map((x) => x.text.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())).join('; ')}${lack.length > 2 ? `; and ${lack.length - 2} more in the journal` : ''}`;
  G.southGoal = (sea) => {
    if (south().open == null) return null; const A = SOUTH.WORDS, away = inAfrica(), spot = (g) => ({ lon: g.lon, lat: g.lat }), g = SOUTH.GATE;
    if (away) { const p = S().pos, far = (o) => { const w = toWorld(o.lon, o.lat); return Math.hypot(w.x - p.x, w.z - p.z); }; return { title: A.homeGoal.title, text: sea ? A.homeGoal.sea : A.homeGoal.town, target: spot(far(g.home) < far(g.helena) ? g.home : g.helena), building: sea ? null : G.quayDoor() }; }
    const lack = G.southReady().list.filter((x) => !x.ok); if (!lack.length) return { title: A.goal.title, text: sea ? SOUTH.CHAPTER.goal : A.goal.ready, target: spot(g.out), building: sea ? null : G.quayDoor() };
    return { title: A.goal.title, text: lackText(lack), target: null, building: null };
  };
  /** Of the three ways home over the ocean, the one on this side of America that begins nearest. */
  G.nearestWayHome = () => { const p = S().pos, far = (c) => { const w = toWorld(c.gate.lon, c.gate.lat); return Math.hypot(w.x - p.x, w.z - p.z); }; return CROSSINGS.filter((c) => c.side === 'west' && c.from === 'indies').sort((a, b) => far(a) - far(b))[0]; };
  /** What the journal and the red marker say about it. */
  G.westGoal = (sea) => {
    if (west().open == null) return null; const away = G.chart().world.id === 'indies', title = away ? 'The way home' : 'The New World';
    if (away) {
      const c = G.nearestWayHome(); return { title, text: sea ? `Sail to ${c.name.replace(/^The /, 'the ')}, the blue mark on the chart` : `Cast off for ${c.name.replace(/^The /, 'the ')}`, target: { lon: c.gate.lon, lat: c.gate.lat }, building: sea ? null : G.quayDoor() };
    }
    const r = G.westReady(), lack = r.list.filter((x) => !x.ok); if (r.ok) return { title, text: sea ? CHAPTER.goal : 'Cast off for the North Atlantic Ocean', target: { lon: GATE.out.lon, lat: GATE.out.lat }, building: sea ? null : 'harbour' };
    return { title, text: lackText(lack), target: null, building: null };
  };

  // ---- the edge of the chart ------------------------------------------------------------------
  /** The crossings of a world (data/crossings.js), with their place, the name of the other side, and what is still missing for them. */
  G.crossings = (world = worldAt(S().pos.x).id) => CROSSINGS.filter((c) => c.from === world).map((c) => {
    const left = Math.max(0, stores()), r = c.out ? G[`${c.side}Ready`]() : { ok: left >= c.days, list: [{ ok: left >= c.days, text: `Food and water for ${c.days} days. You have ${left}` }] };
    return { ...c, ...toWorld(c.gate.lon, c.gate.lat), r: c.gate.r, toName: c.sea || WORLDS[c.to].name.replace(/^The /, 'the '), ok: r.ok, lack: r.ok ? '' : lackText(r.list.filter((x) => !x.ok)).replace(S()[c.side].open == null ? ' in the journal' : '', '') };
  });
  /** The maps that she may unroll: Europe, where she is, and every one that she has come to, whichever way she came. */
  G.mapsSeen = () => {
    const s = S(), seen = new Set(['europe', worldAt(s.pos.x).id, ...(s.flags.maps || []), ...s.pacific.maps]); if (s.west.crossings) seen.add('indies'); if (s.south.crossings || s.monsoon.returns) seen.add('africa'); if (s.monsoon.crossings) seen.add('india'); if (s.antarctic.crossings) seen.add('antarctica');
    return Object.keys(WORLDS).filter((id) => seen.has(id));
  };
  /** The chapter of the coast that she lies off is open, however she came there. */
  G.openCoast = () => { const o = S()[JOURNAL[G.chart().id]]; if (o) o.open ??= Math.floor(S().day); };
  /** Has she been in those waters (a key of JOURNAL), whichever way she came? */
  G.beenOn = (side) => S()[JOURNAL[side]].open != null && G.mapsSeen().includes(CHARTS[side].world.id);
  /** The crossing whose waters a ship at p is in. */
  G.crossingAt = (p) => { const world = worldAt(p.x).id; return CROSSINGS.find((c) => c.from === world && near(p, c.gate)) || null; };
  /** The words on the button there. */
  G.oceanGate = (p) => { if (west().voyage || G.rt.battle) return null; const c = G.crossingAt(p); return c && `Cross to ${c.sea || WORLDS[c.to].name.replace(/^The /, 'the ')}`; };
  const set = (route, words) => { west().voyage = { route, leg: 0, told: false, at: 'leg', scene: null, left: ROUTES[route].legs[0].scenes, used: [], tries: 0, from: S().day }; if (!ROUTES[route].back) book().tries++; S().course = null; page(words[1], words[0]); step(); };
  const listText = (r) => r.list.filter((x) => !x.ok).map((x) => x.text).join('. ');
  const needs = (tab) => ({ label: 'See what it takes', hint: 'It is in your journal, under Crossings', icon: 'globe', run: () => G.emit('west', tab) });
  G.openOcean = () => {
    if (west().voyage) return; const s = S(), h = horn(), away = G.abroad(), left = stores(), way = G.crossingAt(s.pos)?.route || 'home', cross = G.crossingAt(s.pos), side = cross?.side; if (side === 'monsoon') return openDoor(cross.gate, left); if (GUIDED.includes(side)) return openGuided(cross, left); if (side === 'isthmus') return openForest(cross.id === 'nombre' ? DOOR.north : DOOR.south, left); if (inAfrica() || side === 'south') return openSouthward(left);
    const go = (route) => () => set(route, away ? [route === 'home' ? 'Leaving the islands' : 'Leaving America', 'You turn her head to the north and east.'] : ['Leaving Scilly', 'You stand out into the west.']);
    if (away) return G.panel({ type: 'event', icon: 'home', pic: 'cross-home', theme: 'sea', place: true, title: 'The long way home', stats: true, text: `${{ home: 'Nothing lies east of here but wind, and it is blowing the wrong way. You go north until it changes its mind, and then it takes you home. It will be about 36 days.', bankshome: 'Fog, cod, and two hundred ships that cannot see one another and shout. East of here there is nothing until Ireland. The wind is going there anyway. It will be about 21 days.', brazilhome: 'A blue stream runs south here, and you have to go north. There is no land in front of you, and there will not be any until the Azores. It will be about 48 days.' }[way]} You have food and water for ${left}.${left < (cross?.days || 30) * 0.8 ? ' That is not enough, and everybody aboard can count.' : ''}`, choices: [
      { label: 'Steer for home', icon: 'home', hint: ROUTES[way].hint, run: go(way) }, { label: 'Not yet', cancel: true, quiet: true, run() {} }] });
    west().open ??= s.day;   // whoever comes here has found the page by sailing to it
    const r = G.westReady(); if (!r.ok) return G.panel({ type: 'event', icon: 'globe', pic: 'west-edge', theme: 'sea', place: true, title: 'The edge of the chart', stats: true, text: `Scilly is behind you, and there is nothing in front. The crew look at the nothing, and then at you. You are not ready for this. ${listText(r)}.`, choices: [needs('west'), { label: 'Turn back, for now', cancel: true, run() {} }] });
    const month = monthOf(s.day), open = ROUTES.north.months.includes(month), hard = month >= 9 || month <= 1;
    G.panel({ type: 'event', icon: 'globe', pic: 'west-edge', theme: 'sea', place: true, title: 'The edge of the chart', stats: true, text: `Scilly is behind you, and there is nothing in front. You have food and water for ${left} days. Half of the crew are looking forward, and half of them are looking back.${h ? ' You take the old horn out of its cloth. It is warm, which it has no reason to be.' : ''}${hard ? ' It is late in the year for this, and the sea says so.' : ''}`, choices: [
      { label: 'South, with the trade wind', icon: 'sun', hint: ROUTES.south.hint, run: go('south') },
      ...(h ? [{ label: 'North, by the marks on the horn', icon: 'moonstar', star: true, hint: open ? ROUTES.north.hint : 'Shut by ice', disabled: !open, run: go('north') }] : []),
      { label: 'Not today', cancel: true, quiet: true, run() {} }] });
  };

  /** To India and back. Whoever comes here may go: the season, the pilot and the stores only say how hard it will be. */
  function openDoor(d, left) {
    const w = india(); if (w.open == null) { w.open = S().day; G.log(EAST.WORDS.log.opened, 'globe'); }
    G.panel({ type: 'event', icon: d.icon, pic: d.pic, theme: 'sea', place: true, stats: true, title: d.title, text: `${d.text(left, G)}${left < 14 ? ' That is a little thin.' : ''}`, choices: [
      ...d.routes.map((id) => ({ label: ROUTES[id].name, icon: ROUTES[id].icon, hint: ROUTES[id].hint, run: () => set(id, d.first) })), { label: 'Not today', cancel: true, quiet: true, run() {} }] });
  }

  /** Over the Isthmus of Panama. Here too nobody is stopped. What the season and the language do to it: data/isthmus.js. */
  function openForest(d, left) {
    const w = S().isthmus; if (w.open == null) { w.open = S().day; G.log(X('isthmus').words.log.opened, 'globe'); }
    G.panel({ type: 'event', icon: 'crew', pic: 'cross-isthmus', theme: 'shore', place: true, stats: true, title: d.title, text: `${d.text(left)}${left < 20 ? ' That is a little thin.' : ''}`, choices: [{ label: ROUTES[d.route].name, icon: 'crew', hint: ROUTES[d.route].hint, run: () => set(d.route, DOOR.first) }, { label: 'Not today', cancel: true, quiet: true, run() {} }] });
  }
  /** Out over the Pacific, or through the ice in its north, or south from Cape Horn (data/antarctic.js). Nobody is stopped here either. What the season and the language do to it: data/pacific.js. */
  function openGuided(cross, left) {
    const w = S()[cross.side], d = DOORS[cross.id], R = ROUTES[d.route]; if (w.open == null) { w.open = S().day; G.log(X(cross.side).words.log.opened, 'globe'); }
    G.panel({ type: 'event', icon: d.icon, pic: R.pic, theme: 'sea', place: true, stats: true, title: d.title, text: `${d.text(left)}${left < cross.days * 0.8 ? ' That is a little thin.' : ''}`, choices: [{ label: R.name, icon: R.icon, hint: R.hint, run: () => set(d.route, d.first) }, { label: 'Not today', cancel: true, quiet: true, run() {} }] });
  }
  G.isthmusWet = () => isWet(monthOf(S().day)); G.speakLevel = (id) => clamp(G.language(id).total, 0, 5);
  const isthmusMods = () => { const l = NECK.talk[G.speakLevel('spanish')], wet = G.isthmusWet(); return [{ label: wet ? 'Rain, and mud to the knee' : 'Dry paths', n: wet ? NECK.wet : NECK.dry }, ...(l ? [{ label: l > 0 ? 'They understand you' : 'They do not understand you', n: l }] : [])]; };

  /** The three gates of the way to Africa. */
  function openSouthward(left) {
    const A = SOUTH.WORDS, away = G.abroad(), R = (id, words) => ({ label: ROUTES[id].name, icon: ROUTES[id].icon, hint: ROUTES[id].hint, run: () => set(id, words) }), not = { label: 'Not today', cancel: true, quiet: true, run() {} };
    if (away) { const k = near(S().pos, SOUTH.GATE.home) ? 'home' : 'helena', w = A[k]; return G.panel({ type: 'event', icon: 'home', pic: 'cross-volta', theme: 'sea', place: true, stats: true, title: w.title, text: w.text(left), choices: [{ ...R(k === 'home' ? 'volta' : 'helena', w.first), label: 'Steer for home' }, not] }); }
    G.openSouth(true); const r = G.southReady(), base = { type: 'event', icon: A.out.icon, pic: A.out.pic, theme: 'sea', place: true, stats: true, title: A.out.title };
    if (!r.ok) return G.panel({ ...base, text: `${A.out.no} You are not ready for it. ${listText(r)}.`, choices: [needs('south'), { label: 'Turn back, for now', cancel: true, run() {} }] });
    G.panel({ ...base, text: A.out.text(left), choices: [R('shore', A.out.first), R('isles', A.out.first), not] });
  }

  // ---- one page after another -------------------------------------------------------------------
  const on = () => X().words.on || 'Sail on';
  const page = (text, title) => { const l = book().pages; l.push({ title, text, day: S().day }); if (l.length > 60) l.shift(); };
  const guided = () => GUIDED.includes(side());
  const mods = () => { const h = horn(), m = monthOf(S().day), out = []; if (h && !ROUTES[west().voyage.route].back) out.push({ label: 'The Vinland horn', n: h.plus }); else if (h) out.push({ label: 'The Vinland horn', n: 1 }); if (side() === 'monsoon') return G.monsoonMods(ROUTES[west().voyage.route]); if (side() === 'isthmus') return isthmusMods(); if (guided()) return pacificMods(G, ROUTES[west().voyage.route]); if (T().winter && (m >= 9 || m <= 1)) out.push({ label: 'Winter on the ocean', n: -T().winter }); return out; };
  const check = (c) => ({ skill: c.skill, study: c.study, speech: c.speech, dc: c.dc + (T().harder[west().voyage.route] || 0), past: c.past, mate: c.mate, mods: mods() });
  const scale = () => G.shipStats().maxHull / 160;                                // losses are written for an average ship
  /** Days at sea, all at once: stores, tempers, health. Returns what the captain should know. */
  function sail(days, gloom = T().gloom) {
    const s = S(), sh = s.ship, crew = sh.crew, was = s.life.ill?.id, m = sh.morale; let left = Math.max(0, days);
    while (left > 0 && !s.life.dying) { const d = Math.min(1, left); left -= d; G.passDays(d); G.live({ sea: true, quiet: true }); sh.fatigue = Math.min(sh.fatigue, 88); }
    sh.morale = clamp(m - days * gloom * ease(), 0, 100); if (sh.food <= 0 || sh.water <= 0) sh.morale = Math.max(0, sh.morale - 14);
    const out = [`${plural(Math.round(days), 'day')}`]; if (sh.crew < crew) out.push(`Crew -${crew - sh.crew}`); if (s.life.ill && s.life.ill.id !== was) out.push(`You fall ill: ${G.lifeInfo().ill.name.toLowerCase()}`); if (sh.food <= 0) out.push('No food left'); if (sh.water <= 0) out.push('No water left'); return out;
  }
  /** How long a leg takes. Over the monsoon sea that depends on the wind and on the pilot. */
  const daysOf = (leg) => (side() === 'monsoon' ? Math.max(1, Math.round(leg.days * G.monsoonPace(ROUTES[west().voyage.route]))) : side() === 'isthmus' ? Math.max(1, Math.round(leg.days * (G.isthmusWet() ? NECK.wetPace : 1) * NECK.talkPace[G.speakLevel('spanish')])) : guided() ? Math.max(1, Math.round(leg.days * pacificPace(G, ROUTES[west().voyage.route]))) : leg.days), harsh = () => T().harsh * (side() === 'monsoon' ? G.monsoonHarsh() : side() === 'isthmus' && G.isthmusWet() ? NECK.wetHarsh : guided() ? pacificHarsh(G, ROUTES[west().voyage.route]) : 1);
  const ease = () => (horn() ? HORN.ease : 1);
  /** What a choice brings. stores: days of food and water. */
  function gain(g = {}) {
    const { days = 0, stores: st = 0, ...rest } = g, out = [], use = G.dailyUse(), sh = S().ship; if (rest.hull < 0) rest.hull = Math.round(rest.hull * scale() * harsh()); if (rest.morale < 0) rest.morale = Math.round(rest.morale * ease() * harsh());
    if (st) { const n = Math.round(st * use); sh.food = Math.max(0, sh.food + n); sh.water = Math.max(0, sh.water + n); out.push(`Food and water for ${plural(Math.abs(st), 'day')} ${st > 0 ? 'more' : 'less'}`); }
    if (days > 0) out.push(...sail(days)); else if (days < 0) { S().west.voyage.saved = (S().west.voyage.saved || 0) - days; out.push(`${plural(-days, 'day')} saved`); }
    out.push(...G.applyGain(rest)); if (sh.hull < 6) sh.hull = 6; return out;
  }
  /** Fills the casks up to so many days, for money, as far as the hold and the purse allow. */
  function fill(days) { if (!days) return []; const p = G.provision(days); if (!p.casks) return []; G.addGold(-p.cost); S().ship.food += p.food; S().ship.water += p.water; return [`Food and water for ${plural(stores(), 'day')}`, `-${p.cost} crowns`]; }
  const mapOf = (outcome) => { const v = west().voyage; return v && !outcome && !['isthmus', 'antarctic'].includes(side()) && (v.at === 'leg' || v.at === 'land') ? { side: side(), voyage: { route: v.route, leg: v.leg }, seen: side() === 'west' ? seen() : book().seen } : null; };
  const put = (o) => G.panel({ type: 'event', theme: side() === 'isthmus' ? 'shore' : 'sea', stats: true, pic: ROUTES[west().voyage?.route]?.pic, ocean: mapOf(o.outcome), ...o });
  const saved = () => { const p = S().pending ||= []; if (!p.some((x) => x.type === 'west')) p.push({ type: 'west', id: 'west' }); G.autosave(); };
  const over = () => { west().voyage = null; S().pending = (S().pending || []).filter((x) => x.type !== 'west'); };

  /** Shows the page that the voyage has come to. The days of a leg pass when it is opened for the first time. */
  function step() {
    const s = S(), v = west().voyage; if (!v || s.life.ended || s.life.dying) return;                       // it goes on when the captain wakes: G.resumeWest
    const R = ROUTES[v.route], leg = R.legs[v.leg]; if (v.at !== 'leg' || v.told) saved();
    if (v.at === 'leg') {
      let rewards = [], more = ''; if (!v.told) { const cut = Math.min(v.saved || 0, daysOf(leg) - 1); v.saved = 0; v.told = true; rewards = sail(daysOf(leg) - cut); page(said(leg.text), leg.title); const k = `${v.route}:${leg.id}`; if (!book().seen.includes(k)) book().seen.push(k); const help = guided() && pity(G, v); if (help) { rewards.push(...gain(help.gain)); more = `\n\n${help.text}`; } saved(); }
      return put({ icon: R.icon, title: leg.title, text: said(leg.text) + more, rewards, choices: [{ label: leg.go || (leg.find ? 'Go ashore' : leg.stop ? 'Look for a landing' : leg.land && !v.left ? X().words.look || 'Look for the land' : on()), run() { if (leg.find && !G.isFound(leg.find)) { G.discoverAt(leg.find); G.addMorale(14); forage(); } onward(); } }, ...turnBack(leg)] });
    }
    if (v.at === 'council') return council();
    if (v.at === 'play') {
      const g = GAMES[leg.play], o = g.show(G, v.play, R); return put({ icon: R.icon, title: o.title, text: o.text, board: o.board, rewards: v.play.last, choices: o.choices.map(({ id, ...c }) => ({ ...c, run() {
        const m = g.move(G, v.play, id, R), rewards = gain(m.gain); if (!m.done) { const help = pity(G, v); if (help) { rewards.push(...gain(help.gain)); v.play.said += `\n\n${help.text}`; } v.play.last = rewards; return onward(); }
        const E = endOf(G, v.play); v.play = null; v.played = v.leg; v.at = 'next'; page(E.text, E.title); put({ icon: R.icon, title: E.title, text: `${m.text}\n\n${E.text}`, rewards: [...rewards, ...gain(E.gain)], outcome: true, good: true, choices: [{ label: E.label, cancel: true, run: onward }] });
      } })) });
    }
    if (v.at === 'scene') {
      const x = sceneById[v.scene]; const end = (o) => { page(o.text, x.title); v.at = 'next'; return o; };
      return put({ icon: x.icon, pic: `west-${x.id}`, title: x.title, text: said(x.text), choices: x.choices.filter((c) => !c.needs || G.meets(c.needs).ok).map((c) => {
        const ck = c.skill && check(c); return { label: c.label, hint: c.hint, lean: c.lean, opened: G.openedBy(c.needs), check: ck && G.odds(ck), risk: c.hurt || 0, run() {
          if (c.lean) G.lean(c.lean);
          if (c.order) { const ok = G.obey(c.order === c.does), o = end(ok ? c.out : c.bad); return put({ icon: x.icon, title: x.title, text: o.text, rewards: gain(o.gain), outcome: true, good: ok, choices: [{ label: on(), cancel: true, run: onward }] }); }
          if (!ck) { const o = end(c.out); G.spoke(c.needs); return put({ icon: x.icon, title: x.title, text: o.text, rewards: gain(o.gain), outcome: true, good: true, choices: [{ label: on(), cancel: true, run: onward }] }); }
          G.attempt({ title: x.title, icon: x.icon, check: ck, settle: (r) => { const o = end(r.ok ? c.win : c.lose), more = gain({ ...o.gain, ...(!r.ok && c.hurt ? { hurt: c.hurt, cause: c.cause } : {}) }); return { text: o.text, rewards: more, label: on(), then: onward }; } });
        } }; }) });
    }
    if (v.at === 'stop') {
      const x = STOPS[leg.stop], done = (o) => { page(o.text, x.title); v.at = 'next'; if (o.fresh) s.flags.freshDay = s.day; const out = [...fill(o.fill), ...gain(o.gain)]; if (o.fresh) { G.live({ sea: true, quiet: true }); if (s.life.ill?.id === 'scurvy') s.life.ill = null; } return out; };
      return put({ icon: x.icon, pic: `west-${leg.stop}`, theme: 'shore', title: x.title, text: x.text, choices: [...x.choices.filter((c) => !c.needs || G.meets(c.needs).ok).map((c) => { const ck = c.skill && check(c); return { label: c.label, hint: c.hint, opened: G.openedBy(c.needs), check: ck && G.odds(ck), run() {
        if (c.lean) G.lean(c.lean); if (!ck) return put({ icon: x.icon, title: x.title, text: c.out.text, rewards: done(c.out), outcome: true, good: true, choices: [{ label: on(), cancel: true, run: onward }] });
        G.attempt({ title: x.title, icon: x.icon, check: ck, settle: (r) => { const o = r.ok ? c.win : c.lose; return { text: o.text, rewards: done(o), label: on(), then: onward }; } }); } }; }), ...turnBack(leg)] });
    }
    if (v.at === 'land') {
      const L = X().landfall[R.back ? 'home' : 'out'], dc = Math.max(8, L.dc - v.tries * L.easier);
      return put({ icon: 'spyglass', title: L.title, text: L.text ? L.text[Math.min(v.tries, L.text.length - 1)] : v.tries ? 'You are closer than you were. You know at least where it is not.' : 'Everybody who is awake is looking forward, and everybody who is asleep has been told to dream forward.', choices: [...L.choices.map((c) => { const ck = check({ ...c, dc }); return { label: c.label, hint: c.hint, check: G.odds(ck), run: () => G.attempt({ title: L.title, icon: 'spyglass', check: ck, settle: (r) => {
        if (r.ok) return { text: L.seen, label: X().words.land || 'Land!', then: arrive };
        const t = L.miss[v.tries % L.miss.length]; v.tries++; page(t, L.title); return { text: t, rewards: gain({ days: L.again, morale: -6 }), label: 'Try again', then: onward }; } }) }; })] });
    }
  }
  function forage() { S().flags.freshDay = S().day; const n = Math.min(Math.round(G.dailyUse() * TUNE.west.vinland), Math.floor(G.cargoFree() / 2)); S().ship.food += Math.max(0, n); S().ship.water += Math.max(0, n); }
  const turnBack = (leg) => (leg.back ? [{ label: X().words.turnBack, quiet: true, hint: 'There is still time', run: goBack }] : []);

  /** Decides what comes next: trouble first, then what is left of this leg, then the next one. */
  function onward() {
    const s = S(), v = west().voyage; if (!v || s.life.ended || s.life.dying) return; const W = T(), R = ROUTES[v.route], g = landOf(R), legs = R.legs, leg = legs[v.leg], sh = s.ship, frac = sh.hull / G.shipStats().maxHull; const was = v.at;
    if (R.back) { if (frac < W.sinking || sh.crew < 2) { const text = X().words.rescue; over(); const p = toWorld(g.lon, g.lat); Object.assign(s.pos, { x: p.x, z: p.z }); return G.towHome(text); } }
    else if ((sh.morale < W.mutiny || frac < W.sinking || sh.crew < 2) && !(v.calm > 0)) { v.at = 'council'; return step(); }
    if (v.calm > 0) v.calm--;
    if (was === 'land') { v.at = 'land'; return step(); }
    if (v.play) { v.at = 'play'; return step(); }
    if (v.left > 0) { const pool = SCENES.filter((x) => leg.pool.includes(x.pool) && !v.used.includes(x.id) && (!x.when || x.when(G))); if (pool.length) { const x = pick(G.rng, pool); v.left--; v.used.push(x.id); v.at = 'scene'; v.scene = x.id; return step(); } v.left = 0; }
    if (leg.stop && was === 'leg') { v.at = 'stop'; return step(); }
    if (leg.play && v.played !== v.leg) { v.play = GAMES[leg.play].begin(G, R); v.at = 'play'; return step(); }
    if (leg.land) { if (!X().landfall) return arrive(); v.at = 'land'; return step(); }   // who has played her way over the sea does not have to look for the land as well
    v.leg++; v.at = 'leg'; v.told = false; v.left = legs[v.leg].scenes; step();
  }
  function council() {
    const v = west().voyage, C = X().council, wreck = S().ship.hull / G.shipStats().maxHull < T().sinking || S().ship.crew < 2, ck = check({ ...C.stay }), loud = { ...ck, adv: 'The Vinland horn' };
    const stay = (text) => { v.calm = 2; page(text, C.title); G.addMorale(12); return text; };
    put({ icon: 'crew', title: C.title, text: wreck ? C.wreck : C.text, choices: [
      ...(wreck ? [] : [...(horn() ? [{ label: C.horn, icon: 'moonstar', star: true, check: G.odds(loud), run: () => G.attempt({ title: C.title, icon: 'moonstar', check: loud, settle: (r) => (r.ok ? (v.at = 'next', { text: stay(C.hornWin), rewards: ['Morale +12'], label: on(), then: onward }) : { text: C.hornLose, label: 'Turn back', then: goBack }) }) }] : [
        { label: C.stay.label, hint: C.stay.hint, check: G.odds(ck), run: () => G.attempt({ title: C.title, icon: 'crew', check: ck, settle: (r) => (r.ok ? (v.at = 'next', { text: stay(C.stay.win), rewards: ['Morale +12'], label: on(), then: onward }) : { text: C.stay.lose, label: 'Turn back', then: goBack }) }) }])]),
      { ...C.turn, quiet: !wreck, run: goBack }] });
  }
  const shift = (g, text) => { const s = S(), p = toWorld(g.lon, g.lat); Object.assign(s.pos, { x: p.x, z: p.z, heading: g.heading }); s.mode = 'sea'; G.rt.region = null; G.rt.battle = null; G.rt.warned = {}; G.rt.lastEvent = s.day; G.autosave(); G.emit('ocean', { text }); };
  /** The crossing has failed, and the ship has not. The way back takes as long as the way out, less the time spent looking. */
  function goBack() {
    const s = S(), v = west().voyage, W = T(), A = X(), w = A.words, start = startOf(ROUTES[v.route]), back = () => shift(start, w.into), gone = Math.max(2, (s.day - v.from) * W.back), far = v.leg > 0 || gone > 6, text = far ? A.council.back : A.council.soon; page(A.council.back, w.backTitle); over(); const sh = s.ship, use = G.dailyUse() * gone;
    sh.food = Math.max(sh.food, use * 0.75); sh.water = Math.max(sh.water, use * 0.85); /* the wind and the rain are kind to those who go home */ s.flags.freshDay = Math.max(s.flags.freshDay || 0, s.day - 6); const lost = far ? sail(gone, W.gloom) : [];
    sh.morale = Math.max(sh.morale, 30); sh.hull = Math.max(sh.hull, G.shipStats().maxHull * 0.2); G.learn('globe', W.lesson); G.log(w.log.turned, 'globe'); if (s.life.dying) { back(); return G.flushEdge(); }
    G.panel({ type: 'event', icon: 'home', pic: A.pics[2], theme: 'sea', title: w.backTitle, text, rewards: [...lost, `Geography: ${W.lesson} notes`], outcome: true, good: false, choices: [{ label: w.backTo, cancel: true, run: back }] });
  }
  function arrive() {
    const s = S(), v = west().voyage, home = !!ROUTES[v.route].back, goal = landOf(ROUTES[v.route]),  W = T(), A = X(), w = A.words, B = book(), at = side(), route = v.route, pacific = guided(), first = pacific ? !B.ways.includes(route) : home ? !B.returns : !B.crossings, E = A.ends[ROUTES[v.route].end || (home ? 'home' : 'out')], days = Math.round(s.day - v.from); page(E.text.split('\n\n')[0], E.title); over();
    if (B.open == null) B.open = s.day; if (home) B.returns++; else B.crossings++; if (pacific && first) B.ways.push(route); const rewards = [A.words.took ? A.words.took(days) : `${days} days from land to land`];
    if (first) { rewards.push(...G.applyGain(home ? W.reward.home : W.reward.out)); s.life.story.push({ day: Math.floor(s.day), text: pacific ? `Sailed ${didIt(ROUTES[route])}.` : home ? w.log.storyHome : w.log.storyOut(days), icon: 'globe' }); } else G.addMorale(20); G.log(pacific ? `Sailed ${didIt(ROUTES[route])}, in ${days} days.` : home ? w.log.home(days) : w.log.out(days), 'globe');
    if (!home) s.ship.water += Math.min(Math.round(G.dailyUse() * 6), G.cargoFree()); s.ship.morale = Math.max(s.ship.morale, 55); if (at === 'monsoon') { const word = G.pilotLeaves(home); if (word) rewards.push(word); } if (S().quests.tracked === at) S().quests.tracked = null;
    G.panel({ type: 'event', icon: 'globe', pic: A.pics[home ? 1 : 0], theme: home ? 'sea' : 'shore', title: E.title, text: `${E.text}${first ? `\n\n${E.first}` : ''}`, rewards, outcome: true, good: true, choices: [{ label: w.button[home ? 1 : 0], cancel: true, run() { shift(goal, home ? w.homeIn : w.arrive); G.openCoast(); if (pacific) { const M = B.maps, id = G.chart().world.id; if (!M.includes(id)) M.push(id); } } }] });   // she may come by a way round to a coast whose chapter nobody has opened
  }

  /** After a reload, or when the captain has come back from the edge. */
  G.resumeWest = () => { const v = west().voyage; if (!v) return; if (v.at === 'next') onward(); else step(); };
  // A new page may open the chapter; a voyage survives being told that the captain is dying.
  const links = G.checkLinks; G.checkLinks = (quiet) => { const out = links(quiet); if (!quiet) { G.openChapter(); G.openSouth(); } return out; };
}
export const isWestPage = (id) => entryById[id]?.cat === 'west';

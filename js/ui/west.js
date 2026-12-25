/**
 * The New World, Africa and India in the journal: a map of the ocean that is drawn as the captain sails it, what a crossing needs, and the pages
 * written on the way. What lies in the west is blank paper until somebody has been there.
 */
import { h, svg, icon, dateText } from './dom.js';
import { LAND, LAND_SOUTH, LAND_EAST, LAND_PACIFIC } from './ocean-land.js';
import { ROUTES as ALL, GATE, sideOfRoute } from '../game/data/west.js';
import { GATE as SOUTH } from '../game/data/south.js';
import { SHORES as OVER } from '../game/data/pacific.js';
import { CHAPTER as EAST, LANDS } from '../game/data/east.js';

const X = (lon) => (lon + 90) * 3, Y = (lat) => (70 - lat) * 4, INK = '#27333a', RED = '#b0321a';
const spot = (g) => [g.lon, g.lat], M = Object.fromEntries(Object.entries(LANDS).map(([k, g]) => [k, spot(g)])), START = [GATE.out.lon, GATE.out.lat], END = { south: [GATE.land.lon, GATE.land.lat], north: spot(GATE.vinland), bankshome: spot(GATE.back), brazilhome: spot(GATE.back), home: [GATE.back.lon, GATE.back.lat], shore: spot(SOUTH.land), isles: spot(SOUTH.land), volta: spot(SOUTH.back), helena: spot(SOUTH.back), ride: M.calicut, coast: M.goa, over: M.goa, back: M.malindi, coastback: M.muscat }, BEGIN = { south: START, north: START, home: spot(GATE.home), bankshome: spot(GATE.banks), brazilhome: spot(GATE.brazil), shore: spot(SOUTH.out), isles: spot(SOUTH.out), volta: spot(SOUTH.home), helena: spot(SOUTH.helena), ride: M.malindi, coast: M.malindi, over: M.muscat, back: M.calicut, coastback: M.calicut };
/** Bends of the course between two legs, where a straight line would run over land: before leg -> points. */
const BENDS = { 'south:biscay': [[-10.5, 47]], 'south:canaries': [[-14.5, 33]], 'north:faroe': [[-12, 53], [-10.5, 59]], 'north:vinland': [[-50, 56]], 'brazilhome:line': [[-31, 0]], 'brazilhome:approach': [[-20, 46]], 'home:approach': [[-20, 46]], 'shore:bojador': [[-13.6, 28.6]], 'volta:faial': [[-31, 34]], 'helena:line': [[-24, 4]], 'helena:faial': [[-33, 32]], 'volta:approach': [[-20, 38.4]], 'helena:approach': [[-20, 38.4]],
  'coast:horn': [[47, 1.4], [52.2, 9]], 'coast:arabia': [[58, 16.4], [60.4, 19.6]], 'coastback:arabia': [[64, 23.6]] };
/** Known shores at the start: circles of paper that are already drawn, [lon, lat, radius in map units]. */
const KNOWN = [[2, 50, 78], [-4, 37, 60], [6, 62, 60], [-8, 30, 34]], KNOWN_SOUTH = [[-4, 40, 70], [10, 40, 60], [-7, 33.5, 26]], KNOWN_EAST = [[22, -34, 30], [34, -24, 30], [38, -8, 34], [44, 6, 32], [50, 18, 34], [57, 22, 26]];
/** The Pacific lies in the middle of its own map: longitudes go on past 180, and America's are counted from the other side. */
const round = ([lon, lat]) => [lon < 0 ? lon + 360 : lon, lat]; for (const [r, R] of Object.entries(ALL)) if (R.side === 'pacific') { BEGIN[r] = round(spot(R.from)); END[r] = round(spot(R.land)); }
Object.assign(BENDS, { 'anian:strait': [[186, 63.6]], 'anian:alaska': [[190.6, 63], [192, 54]], 'anianback:strait': [[192, 54], [190.6, 63]], 'anianback:kamchatka': [[186, 63.6]] });
const KNOWN_PACIFIC = [[118, 6, 70], [128, 30, 50], [280, -6, 54], [262, 16, 48]], ISLES = [['Guam', 144.8, 10.4], ['Hawaiʻi', 204, 22.4], ['Tahiti', 211, -21.6], ['Aotearoa', 176, -50], ['The Marquesas', 221, -5.4], ['Tonga', 185, -25], ['Rapa Nui', 251, -31], ['Carolines', 151, 4.4]];
const line = (route, upTo) => { const pts = [BEGIN[route]]; ALL[route].legs.slice(0, upTo + 1).forEach((l) => pts.push(...(BENDS[`${route}:${l.id}`] || []), l.at)); return pts; };
/** A smooth line through the points. */
const curve = (pts) => pts.map(([a, b], i) => { const x = X(a), y = Y(b); if (!i) return `M${x} ${y}`; const p = pts[i - 1], px = X(p[0]), py = Y(p[1]), q = pts[i + 1] || pts[i], o = pts[i - 2] || p, k = 0.17; return `C${px + (x - X(o[0])) * k} ${py + (y - Y(o[1])) * k} ${x - (X(q[0]) - px) * k} ${y - (Y(q[1]) - py) * k} ${x} ${y}`; }).join('');
let serial = 0;

/** seen: ids of legs that have been sailed, 'south:trades'. voyage: { route, leg } while the ship is out. strip: only a band of the map, with the ship in it. */
export function oceanMap({ side = 'west', seen = [], voyage = null, strip = false } = {}) {
  const ROUTES = Object.fromEntries(Object.entries(ALL).filter(([r]) => sideOfRoute(r) === side)), down = side === 'south', east = side === 'monsoon', wide = side === 'pacific', W = wide ? 1180 : east ? 600 : down ? 420 : 300, H = wide ? 520 : down || east ? 480 : 260, land = wide ? LAND_PACIFIC : east ? LAND_EAST : down ? LAND_SOUTH : LAND, known = wide ? KNOWN_PACIFIC : east ? KNOWN_EAST : down ? KNOWN_SOUTH : KNOWN;
  const id = `sea${++serial}`, been = [], all = Object.entries(ROUTES).flatMap(([r, R]) => R.legs.map((l, i) => ({ r, l, i }))).filter((x) => seen.includes(`${x.r}:${x.l.id}`));
  for (const x of all) { been.push([...x.l.at, wide ? 52 : down ? 32 : 38]); if (wide) { if (x.l.land && voyage?.route !== x.r) been.push([...END[x.r], 50]); } else if (east) { if (x.l.land && voyage?.route !== x.r && !ALL[x.r].back) been.push([74, 20, 40], [78, 11, 44], [82, 16, 40]); } else if (x.l.land && voyage?.route !== x.r && down) been.push(...(ALL[x.r].back ? [[...END[x.r], 30]] : [[-12, 14, 56], [0, 3, 50], [9, -6, 52], [13, -22, 50], [17, -33, 40]])); else if (x.l.land && voyage?.route !== x.r) been.push(ALL[x.r].back ? [...END.home, 30] : [...END[x.r], 46], ...(x.r === 'south' ? [[-74, 20, 54]] : x.r === 'north' ? [[-60, 46, 40]] : [])); }
  const west = all.some((x) => x.r === 'south' && x.l.land) && !(voyage && !ALL[voyage.route].back);
  const mask = svg('mask', { id: `${id}m`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, svg('g', { filter: `url(#${id}b)` }, [...known, ...been].map(([a, b, r]) => svg('circle', { cx: X(a), cy: Y(b), r, fill: '#fff' }))));
  const done = (r) => all.filter((x) => x.r === r).reduce((n, x) => Math.max(n, x.i), -1), tracks = [];
  for (const r of Object.keys(ROUTES)) { const now = voyage?.route === r, n = now ? voyage.leg : done(r); if (n < 0) continue; const pts = line(r, n); if (!now && ROUTES[r].legs[n].land) pts.push(END[r]); tracks.push(svg('path', { d: curve(pts), fill: 'none', stroke: now ? RED : INK, 'stroke-width': now ? 2 : 1.3, 'stroke-dasharray': '5 3.4', 'stroke-linecap': 'round', opacity: now || !voyage ? 1 : 0.4 })); }
  const dots = all.filter((x) => !voyage || x.r === voyage.route).map((x) => svg('circle', { cx: X(x.l.at[0]), cy: Y(x.l.at[1]), r: 1.9, fill: '#f8f0da', stroke: INK, 'stroke-width': 1 }));
  const at = voyage && ROUTES[voyage.route]?.legs[voyage.leg]?.at, text = (t, lon, lat, size = 9, more = {}) => svg('text', { x: X(lon), y: Y(lat), 'font-size': size, fill: '#4d4a3a', 'font-style': 'italic', 'text-anchor': 'middle', ...more }, document.createTextNode(t));
  const label = wide ? [text('Asia', 121, 36, 15), text('New Guinea', 141, -9.4, 9), text('Nova Hollandia', 134, -25, 12), text('America', 259, 38, 15), text('Peru', 287, -11, 11), all.some((x) => x.l.play === 'ice') ? text('The Strait of Anian', 194, 68.4, 11) : null, all.length ? ISLES.filter(([, a, b]) => been.some(([m, n, r]) => Math.hypot(X(a) - X(m), Y(b) - Y(n)) < r)).map(([t, a, b]) => [svg('circle', { cx: X(a), cy: Y(b) - 14, r: 2.2, fill: INK }), text(t, a, b, 10)]).flat() : text('nobody has drawn this', 200, 2, 16, { opacity: 0.55 })].flat() : east ? [text('Africa', 30, 4, 14), text('Arabia', 48, 21.6, 12), all.some((x) => x.l.land && !ALL[x.r].back) && !(voyage && !ALL[voyage.route].back) ? text('India', 78, 19, 14) : text('it goes on', 72, 12, 12, { opacity: 0.55 }), ['ride:islands', 'back:islands'].some((k) => seen.includes(k)) ? text('The flat islands', 65, 9, 8) : null, seen.includes('coast:socotra') ? text('Socotra', 56.5, 10.4, 8) : null] : down ? [text('Portugal', -13, 41.5, 11, { 'text-anchor': 'end' }), text('Barbary', 1, 31, 11), all.some((x) => x.l.land && !ALL[x.r].back) && !(voyage && !ALL[voyage.route].back) ? [text('Guinea', -3, 9, 13), text('Congo', 19, -5, 12), text('The Cape', 5, -36, 12)] : been.length ? null : text('it goes on', 4, 5, 14, { opacity: 0.55 }), seen.includes('isles:madeira') ? text('Madeira', -26, 33, 10) : null, seen.includes('helena:helena') ? text('Saint Helena', -6, -20, 11) : null].flat() : [text('England', 7.8, 56.3, 8, { 'text-anchor': 'end' }), text('Spain', -4, 39.4, 8), west ? text('The Caribbean', -71, 13.4, 9) : been.length ? null : text('nothing drawn here', -58, 40, 10, { opacity: 0.55 }), seen.includes('north:iceland') ? text('Iceland', -19, 66.9, 8) : null, seen.includes('north:vinland') ? text('Vinland', -63, 52.5, 9) : null, seen.includes('home:azores') ? text('Azores', -27, 36.4, 8) : null, seen.includes('south:canaries') ? text('Canaries', -22, 25.4, 8) : null];
  return h('div.oceanmap', { role: 'img', 'aria-label': voyage ? `A map of the ocean. The ship is on the way: ${ROUTES[voyage.route].legs[voyage.leg].title}` : 'A map of the ocean, as far as you have drawn it' }, svg('svg', { viewBox: wide ? (strip && at ? `${Math.max(606, Math.min(816, X(at[0]) - 165))} ${Math.max(4, Math.min(320, Y(at[1]) - 74))} 330 148` : '606 6 540 450') : strip && at ? `${east ? 318 : down ? 80 : 18} ${Math.max(east ? 146 : 4, Math.min(east ? 226 : down ? 320 : 112, Y(at[1]) - 62))} ${east ? 236 : 278} ${east ? 105 : 124}` : east ? '318 146 236 230' : down ? '30 104 372 310' : '18 4 278 232', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
    svg('defs', {}, svg('filter', { id: `${id}b`, x: '-30%', y: '-30%', width: '160%', height: '160%' }, svg('feGaussianBlur', { stdDeviation: 9 })), mask),
    svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#ecdfba' }),
    svg('g', { mask: `url(#${id}m)` }, svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#c3d4c8' }), svg('path', { d: land, fill: 'none', stroke: '#9dbbb4', 'stroke-width': 5, 'stroke-linejoin': 'round' }), svg('path', { d: land, fill: '#f1e5c3', stroke: INK, 'stroke-width': 1, 'stroke-linejoin': 'round' })),
    (wide ? [120, 150, 180, 210, 240, 270] : east ? [30, 60, 90] : down ? [-60, -30, 0, 30] : [-60, -30, 0]).map((l) => svg('path', { d: `M${X(l)} 0V${H}`, stroke: INK, 'stroke-width': 0.4, opacity: 0.25 })), (wide ? [60, 40, 20, 0, -20, -40] : east ? [20, 0, -20] : down ? [40, 20, 0, -20] : [60, 40, 20]).map((l) => svg('path', { d: `M0 ${Y(l)}H${W}`, stroke: INK, 'stroke-width': 0.4, opacity: 0.25 })),
    tracks, dots, label,
    at ? svg('g', { transform: `translate(${X(at[0])} ${Y(at[1])})` }, svg('circle', { r: 10, fill: '#f8f0da', opacity: 0.75 }), svg('path', { d: 'M-7 3h14l-3 4.500h-8.500zM0 2v-10M1-7q6 3 6 8H1zM-1-6q-5 3-5 7h5z', fill: RED, stroke: INK, 'stroke-width': 0.8, 'stroke-linejoin': 'round' })) : null));
}

const leaves = (pages, st, key, refresh) => { const some = st[key] ? pages : pages.slice(0, 5); return pages.length ? [h('h3', null, 'Pages from the ocean'), h('ol.seapages', null, some.map((p) => { const d = dateText(p.day); return h('li', null, h('small', null, `${d.date} ${d.year}`), h('b', null, p.title), h('p', null, p.text)); })), pages.length > some.length ? h('button.linky', { data: { k: key }, onClick: () => { st[key] = true; refresh(); } }, `Show ${pages.length - some.length} more`) : null] : null; };
const needs = (w) => [h('h3', null, 'What it takes', h('span.h-note', null, w.ok ? 'All ready' : `${w.list.filter((x) => x.ok).length} of ${w.list.length}`)), h('ul.ready', null, w.list.map((x) => h('li', { class: x.ok ? 'ok' : '' }, icon(x.ok ? 'check' : 'close'), h('span', null, x.text))))];
/** The ways over the sea that the captain has heard of, all on one tab of the journal: [id, name, icon, page, what is known]. A new ocean needs a line here. */
const WAYS = [['west', 'New World', 'globe', (...a) => westPage(...a), (g) => g.westInfo()], ['south', 'Africa', 'sun', (...a) => southPage(...a), (g) => g.southInfo()], ['monsoon', 'Asia', 'wind', (...a) => monsoonPage(...a), (g) => g.monsoonInfo()], ['pacific', 'Pacific', 'wave', (...a) => pacificPage(...a), (g) => g.pacificInfo()]];
export const isWay = (id) => WAYS.some(([w]) => w === id);
export const openWays = (game) => WAYS.filter(([, , , , info]) => info(game));
/** The tab "Crossings". It opens at the crossing that she is on, or that is followed, or where she is. */
export function crossingsPage(ui, st, refresh) {
  const { game } = ui, list = openWays(game).map(([id, name, ic, page, info]) => ({ id, name, ic, page, w: info(game) })); if (!list.length) return [];
  const on = list.find((x) => x.id === st.way) || list.find((x) => x.w.voyage) || list.find((x) => x.w.tracked) || list.find((x) => x.w.abroad || x.w.there) || list[0];
  return [list.length > 1 ? h('div.cats.ways', { role: 'tablist', 'aria-label': 'Crossings' }, list.map((x) => h('button.cat', { role: 'tab', 'aria-selected': String(x === on), data: { k: `way-${x.id}` }, onClick: () => { st.way = x.id; ui.audio.play('page'); refresh(); } }, icon(x.ic), h('span', null, x.name)))) : null, on.page(ui, st, refresh)];
}
/** "Africa" on the tab "Crossings". */
export function southPage(ui, st, refresh) {
  const { game } = ui, w = game.southInfo();
  return [oceanMap({ side: 'south', seen: w.seen, voyage: w.voyage }),
    h('article.storycard', null, h('p.kicker', null, w.abroad ? 'You are on the coast of Africa' : w.crossings ? `You have been there${w.crossings > 1 ? ` ${w.crossings} times` : ''}` : 'The page behind the Pillars'), h('h3.plain', null, w.abroad ? 'The two ways home' : 'Africa'), h('p', null, w.abroad ? 'From the desert in the north of the map, out to the west and home with the west wind: 18 days. Or from the Cape, by Saint Helena: 40 days, with three landings. Fill the casks first.' : `${w.goal}.`),
      w.voyage ? null : h('button.btn.small', { 'aria-pressed': String(w.tracked), data: { k: 'tr-south' }, onClick: () => { game.track(w.tracked ? null : 'south'); refresh(); } }, w.tracked ? 'Following' : 'Follow this')),
    w.abroad ? null : needs(w), leaves([...w.pages].reverse(), st, 'allSouth', refresh)];
}

/** "Asia" on the tab "Crossings". */
export function monsoonPage(ui, st, refresh) {
  const { game } = ui, w = game.monsoonInfo(), P = w.pilot;
  return [oceanMap({ side: 'monsoon', seen: w.seen, voyage: w.voyage }),
    h('article.storycard', null, h('p.kicker', null, w.abroad ? 'You are in Asia' : w.crossings ? `You have been there${w.crossings > 1 ? ` ${w.crossings} times` : ''}` : EAST.kicker), h('h3.plain', null, w.abroad ? 'The way back' : EAST.title), h('p', null, w.abroad ? EAST.away : `${EAST.goal}.`),
      w.voyage ? null : h('button.btn.small', { 'aria-pressed': String(w.tracked), data: { k: 'tr-monsoon' }, onClick: () => { game.track(w.tracked ? null : 'monsoon'); refresh(); } }, w.tracked ? 'Following' : 'Follow this')),
    P ? h('p.callout.pilotline', null, icon('moonstar'), h('span', null, `${P.name} is on board as your pilot.`)) : null,
    needs(w), leaves([...w.pages].reverse(), st, 'allMonsoon', refresh)];
}

/** "Pacific" on the tab "Crossings". */
export function pacificPage(ui, st, refresh) {
  const { game } = ui, w = game.pacificInfo(), n = w.ways.length;
  return [oceanMap({ side: 'pacific', seen: w.seen, voyage: w.voyage }),
    h('article.storycard', null, h('p.kicker', null, w.there ? 'You are among the islands' : n ? `You have sailed ${n === 1 ? 'one way' : `${n} ways`} over it` : 'The largest thing in the world'), h('h3.plain', null, 'The Pacific'), h('p', null, 'It is wider than all of the lands together, and it has more than one door. In the north Asia and America nearly touch. In the middle one follows the stars, or the birds, or the wind, according to where one is and whom one asks. Every way begins at a blue mark near the edge of a chart.'),
      w.voyage ? null : h('button.btn.small', { 'aria-pressed': String(w.tracked), data: { k: 'tr-pacific' }, onClick: () => { game.track(w.tracked ? null : 'pacific'); refresh(); } }, w.tracked ? 'Following' : 'Follow this')),
    leaves([...w.pages].reverse(), st, 'allPacific', refresh)];
}

/** "West" on the tab "Crossings". */
export function westPage(ui, st, refresh) {
  const { game } = ui, w = game.westInfo(), pages = [...w.pages].reverse(), H = w.horn;
  const state = w.abroad ? 'You are on the other side of the ocean' : w.returns ? `${w.returns === 1 ? 'You have been there, and come home' : `You have been there and come home ${w.returns} times`}` : w.crossings ? 'You have been there' : 'Nobody in London has drawn this page';
  return [oceanMap({ seen: w.seen, voyage: w.voyage }),
    h('article.storycard', null, h('p.kicker', null, state), h('h3.plain', null, w.abroad ? 'The way home' : 'The New World'), h('p', null, w.abroad ? 'Three ways lead home over the ocean, and each is a blue mark near the eastern edge of the chart: the Grand Banks in the north, 21 days; the Sargasso Sea, 36 days; and the Brazil Current in the south, 48 days. Fill the casks first.' : `${w.goal}.`),
      w.voyage ? null : h('button.btn.small', { 'aria-pressed': String(w.tracked), data: { k: 'tr-west' }, onClick: () => { game.track(w.tracked ? null : 'west'); refresh(); } }, w.tracked ? 'Following' : 'Follow this')),
    w.abroad ? null : needs(w),
    h('p.callout.hornline', null, icon('moonstar'), h('span', null, H.found ? `${H.name}. ${H.full ? 'You can read every mark on it. It is worth +2 on each roll of the way out' : 'You can read some of the marks. It is worth +1 on each roll of the way out, and more if you understood it better'}. It knows a way by the north, open from April to August, and the crew are calmer when they hear it.`
      : H.heard ? 'People on the Isle of Man tell of a ship in a hill, and of a horn that knew the way west. You can go without it. It would be easier with it.' : 'The old Norse went west before anybody, and left no chart. If they left anything else, you have not heard of it. You can go without.')),
    leaves(pages, st, 'allWest', refresh)];
}

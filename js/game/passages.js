/** Ways from one chart to the next: where to cross, how far it is, and where the ship comes out. Pure logic; the data is in data/passages.js. */
import { CHARTS, chartAt, chartOf, toWorld, toGeo, headingVec } from '../core/geo.js';
import { PASSAGES } from './data/passages.js';

/** The chart that takes over at a point, if the point is on its sheet. */
const taker = (g) => { const c = chartOf(g.lon, g.lat), B = c.bounds; return g.lon > B.west && g.lon < B.east && g.lat > B.south && g.lat < B.north ? c.id : null; };
const live = PASSAGES.filter((p) => p.charts.every((c) => CHARTS[c]));
export const passageById = Object.fromEntries(live.map((p) => [p.id, p]));
export const otherSide = (p, chart) => p.charts[p.charts[0] === chart ? 1 : 0];
/** The passages from one chart to another, in order: [] on the same chart, null when no ship can simply sail there (the New World). */
export function chain(from, to) {
  if (from === to) return []; const came = { [from]: null }, queue = [from];
  while (queue.length) { const c = queue.shift(); for (const p of live) { if (!p.charts.includes(c)) continue; const o = otherSide(p, c); if (o in came) continue; came[o] = { p, c }; if (o === to) { const out = []; for (let q = to; came[q]; q = came[q].c) out.unshift(came[q].p); return out; } queue.push(o); } }
  return null;
}
/** Where a passage can be entered from a chart: [{ x, z, out: { x, z } }], out being the same place on the other side. */
export const crossings = (p, chart) => (p.seam ? p.at.map(([lon, lat]) => ({ ...toWorld(lon, lat, CHARTS[chart]), out: toWorld(lon, lat, CHARTS[otherSide(p, chart)]) }))
  : [{ ...toWorld(...p.ends[chart].at, CHARTS[chart]), out: toWorld(...p.ends[otherSide(p, chart)].at, CHARTS[otherSide(p, chart)]) }]);

const straight = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) * 1.2;
/** Distance by water between two world positions, over the charts between them. leg(a, b): the distance on one chart. Infinity when there is no way. */
export function voyageLength(a, b, leg = straight) {
  const way = chain(chartAt(a.x).id, chartAt(b.x).id); if (!way) return Infinity; if (!way.length) return leg(a, b);
  return Math.min(...crossings(way[0], chartAt(a.x).id).map((c) => leg(a, c) + voyageLength(c.out, b, leg)));
}
/** Days that go by in the passages between two world positions, on top of the sailing. */
export const passageDays = (a, b) => (chain(chartAt(a.x).id, chartAt(b.x).id) || []).reduce((n, p) => n + (p.days || 0), 0);
/** The point on this chart to steer for, on the way to a place on another one: { x, z, passage }, or null. here(c): the distance from the ship to a crossing, if it is known better. */
export function firstLeg(from, to, here = (c) => straight(from, c)) {
  const id = chartAt(from.x).id, way = chain(id, chartAt(to.x).id); if (!way?.length) return null; let best = null, bd = Infinity;
  for (const c of crossings(way[0], id)) { const d = here(c) + voyageLength(c.out, to); if (d < bd) { bd = d; best = { x: c.x, z: c.z, passage: way[0].id }; } }
  return best;
}
/** Where a marker for a place should point: the place itself, or the way out to its chart. null when no ship can simply sail there. */
export const pointTo = (from, to) => (to && (chartAt(from.x) === chartAt(to.x) ? to : firstLeg(from, to)));

/** The passage that lies ahead within `reach` world units, from a ship at x, z on a chart. ahead: only where she is heading, else all round. */
export function passageNear(x, z, heading, reach, ahead = true) {
  const chart = chartAt(x), g = toGeo(x, z);
  for (const p of live) {
    if (!p.charts.includes(chart.id)) continue; const o = otherSide(p, chart.id);
    if (!p.seam) { const e = p.ends[chart.id], w = toWorld(...e.at, chart); if (Math.hypot(w.x - x, w.z - z) < e.r) return p; continue; }
    if (taker(g) === o) return p;
    for (const a of ahead ? [0, 0.5, -0.5] : [0, 0.8, 1.6, 2.4, 3.1, -0.8, -1.6, -2.4]) { const v = headingVec(heading + a), q = toGeo(x + v.x * reach, z + v.z * reach); if (taker(q) === o) return p; }
  }
  return null;
}
/** Where a ship comes out that takes a passage from x, z: { x, z, heading } on the other chart. */
export function comeOut(p, x, z, heading) {
  const chart = chartAt(x), to = CHARTS[otherSide(p, chart.id)];
  if (!p.seam) { const e = p.ends[to.id]; return { ...toWorld(...e.at, to), heading: e.heading }; }
  const g = toGeo(x, z), B = to.bounds, inside = (q) => q.lon > B.west && q.lon < B.east && q.lat > B.south && q.lat < B.north;
  const clear = (q) => [0, 1, 2, 3, 4, 5, 6, 7].every((i) => { const v = headingVec(i * Math.PI / 4), n = toGeo(q.x + v.x * 130, q.z + v.z * 130), o = chartOf(n.lon, n.lat); return o === to || o !== chart; });   // the line is well away on every side
  for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) { // on along her course until the line is behind her, and then a good way more, so that she does not stand on it
    const v = headingVec(heading + a), s = toWorld(g.lon, g.lat, to); let past = 0;
    for (let i = 0; i < 60; i++) { const q = { x: s.x + v.x * i * 20, z: s.z + v.z * i * 20 }, geo = toGeo(q.x, q.z); if (chartOf(geo.lon, geo.lat) === to && inside(geo)) { if (++past > 5 && clear(q)) return { ...q, heading: heading + a }; } else if (past) break; }
  }
  const c = crossings(p, chart.id).sort((m, n) => Math.hypot(m.x - x, m.z - z) - Math.hypot(n.x - x, n.z - z))[0]; return { ...c.out, heading };
}

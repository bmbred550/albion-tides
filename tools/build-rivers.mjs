#!/usr/bin/env node
/**
 * Works out the great rivers from Natural Earth 10m river centrelines (public domain):
 *   curl -O https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson
 *   node tools/build-rivers.mjs ways  <that file>     writes js/core/river-ways.js: the reaches that a ship can sail (SAILED below)
 *   node tools/build-coast.mjs; node tools/build-ways.mjs      afterwards, because the coast is cut open along them
 *   node tools/build-rivers.mjs lines <that file>     writes data/rivers-<world>.json: every other large river, for the chart only. It needs the finished coast
 * To open another river: a line in SAILED, an entry in js/core/rivers.js, and all four steps.
 */
import fs from 'node:fs';
import { WORLDS, toWorld, toGeo } from '../js/core/geo.js';
import { loadCoast, shoreDist } from '../js/world/coast.js';

const [what, file] = process.argv.slice(2), root = new URL('..', import.meta.url);
/**
 * id: { world, via: [[lon, lat], ...] from the sea to where the ships turn round. Between two points of `via` the way follows the river of the source,
 * and a point with a third number 1 is reached in a straight line from the one before it: where the source has none, or a modern one. w: half width in world units }
 */
const SAILED = {
  amazon: { world: 'indies', via: [[-51.7, -1.0], [-52.2, -1.45, 1], [-52.71, -1.58, 1], [-59.9, -3.14], [-60.35, -3.28]], w: 25 },
  negro: { world: 'indies', via: [[-59.9, -3.14], [-60.15, -3.02]], w: 24 },
  orinoco: { world: 'indies', via: [[-60.3, 8.75], [-60.75, 8.72, 1], [-61.11, 8.95, 1], [-61.6, 8.63, 1], [-62.14, 8.67, 1], [-63.55, 8.14]], w: 23 },
  mississippi: { world: 'indies', via: [[-89.38, 28.8], [-89.41, 28.94, 1], [-90.13, 38.82]], w: 23 },
  stlawrence: { world: 'indies', via: [[-69.75, 47.98], [-70.2, 47.55, 1], [-70.65, 47.15, 1], [-71.0, 46.9, 1], [-71.25, 46.76, 1], [-71.65, 46.64, 1], [-72.1, 46.55, 1], [-72.5, 46.34, 1], [-72.85, 46.18, 1], [-73.1, 46.0, 1], [-73.32, 45.78, 1], [-73.48, 45.58, 1], [-73.52, 45.46, 1]], w: 24 },
  parana: { world: 'indies', via: [[-58.1, -34.35], [-58.45, -34.01, 1], [-60.41, -33.17], [-58.6, -27.31], [-54.6, -25.6]], w: 24 },
  nile: { world: 'europe', via: [[30.36, 31.6], [30.39, 31.42, 1], [30.55, 31.2, 1], [30.75, 30.95, 1], [30.8, 30.65, 1], [30.95, 30.4, 1], [31.12, 30.2, 1], [31.23, 30.06, 1], [31.24, 29.92, 1]], w: 24 },
  danube: { world: 'europe', via: [[29.9, 45.15], [29.6, 45.17, 1], [28.75, 45.23, 1], [22.2, 44.5]], w: 23 },
  rhine: { world: 'europe', via: [[4.0, 51.96], [4.25, 51.9, 1], [4.6, 51.83, 1], [4.99, 51.82, 1], [7.75, 50.09]], w: 22 },
  niger: { world: 'africa', via: [[6.05, 4.2], [6.08, 4.45, 1], [6.77, 7.82]], w: 23 },
  zambezi: { world: 'africa', via: [[36.6, -18.7], [36.47, -18.56, 1], [32.71, -15.58]], w: 23 },
  yellow: { world: 'india', via: [[120.75, 34.4], [120.2, 34.25, 1], [119.75, 34.05, 1], [119.35, 33.85, 1], [119.0, 33.62, 1], [118.6, 33.72, 1], [118.25, 33.98, 1], [117.85, 34.05, 1], [117.55, 34.25, 1], [117.2, 34.3, 1], [116.75, 34.45, 1], [116.3, 34.62, 1], [115.8, 34.72, 1], [115.3, 34.8, 1], [114.84, 34.95, 1], [111.4, 34.83]], w: 24 },
  yangtze: { world: 'india', via: [[121.2, 31.78], [120.7, 31.98, 1], [120.2, 31.95, 1], [119.61, 32.2, 1], [109.5, 31.02]], w: 24 },
  mekong: { world: 'india', via: [[106.05, 10.3], [104.95, 11.59], [105.95, 13.9]], w: 22 },
  irrawaddy: { world: 'india', via: [[96.1, 16.78], [95.45, 17.8], [95.95, 21.85]], w: 22 },
  ganges: { world: 'india', via: [[88.1, 22.0], [88.05, 22.4, 1], [88.4, 22.75, 1], [88.41, 22.95, 1], [87.94, 24.81], [81.95, 25.4]], w: 22 },
  indus: { world: 'india', via: [[67.2, 23.9], [67.53, 24.06, 1], [67.68, 24.13, 1], [68.87, 27.7]], w: 22 },
};
/** Not as they were in 1588: today's mouth of the Yellow River, dug in 1855. */
const modern = (f, lon, lat) => /Huang|Yellow/.test(`${f.name}${f.name_en}`) && lon > 114.84;

const src = JSON.parse(fs.readFileSync(file, 'utf8')).features.filter((f) => f.geometry && /River|Lake Centerline/.test(f.properties.featurecla)).map((f) => ({ ...f.properties, lines: f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates }));
/** Douglas-Peucker on points [x, z, ...]. */
const thin = (P, tol) => { if (P.length < 3) return P; let k = -1, bd = tol; const [ax, az] = P[0], [bx, bz] = P.at(-1), dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9; for (let i = 1; i < P.length - 1; i++) { const t = Math.max(0, Math.min(1, ((P[i][0] - ax) * dx + (P[i][1] - az) * dz) / L)), d = Math.hypot(P[i][0] - ax - dx * t, P[i][1] - az - dz * t); if (d > bd) { bd = d; k = i; } } return k < 0 ? [P[0], P.at(-1)] : [...thin(P.slice(0, k + 1), tol).slice(0, -1), ...thin(P.slice(k), tol)]; };
const flat = (W) => ([lon, lat]) => { const p = toWorld(lon, lat, W); return [p.x, p.z]; }, round = ([x, z], n = 3) => { const g = toGeo(x, z), k = 10 ** n; return [Math.round(g.lon * k) / k, Math.round(g.lat * k) / k]; };

function follow(from, to, W) {   // the shortest way along the lines of the source; two ends that nearly touch are joined
  const box = [Math.min(from[0], to[0]) - 5, Math.min(from[1], to[1]) - 5, Math.max(from[0], to[0]) + 5, Math.max(from[1], to[1]) + 5], V = [], E = [], ends = [];
  for (const f of src) for (const l of f.lines) { let was = -1; l.forEach(([x, y], i) => { if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) { was = -1; return; } V.push([x, y]); E.push([]); const k = V.length - 1; if (was >= 0) { E[k].push(was); E[was].push(k); } if (!i || i === l.length - 1) ends.push(k); was = k; }); }
  const d = (a, b) => Math.hypot((a[0] - b[0]) * Math.cos(a[1] * Math.PI / 180), a[1] - b[1]);
  for (const k of ends) for (let m = 0; m < V.length; m++) if (m !== k && d(V[k], V[m]) < 0.05) { E[k].push(m); E[m].push(k); }
  const near = (p) => V.reduce((b, v, i) => (d(v, p) < d(V[b], p) ? i : b), 0), s = near(from), t = near(to), far = new Float64Array(V.length).fill(Infinity), prev = new Int32Array(V.length).fill(-1), done = new Uint8Array(V.length), todo = new Set([s]); far[s] = 0;
  while (todo.size) { let k = -1; for (const q of todo) if (k < 0 || far[q] < far[k]) k = q; todo.delete(k); if (k === t) break; done[k] = 1; for (const m of E[k]) if (!done[m] && far[k] + d(V[k], V[m]) + 1e-6 < far[m]) { far[m] = far[k] + d(V[k], V[m]) + 1e-6; prev[m] = k; todo.add(m); } }
  if (far[t] === Infinity) throw new Error(`no river from ${from} to ${to}`); const out = []; for (let k = t; k >= 0; k = prev[k]) out.unshift(V[k]); return out;
}
if (what === 'ways') {
  const out = {};
  for (const [id, r] of Object.entries(SAILED)) {
    const W = WORLDS[r.world], pts = [r.via[0].slice(0, 2)]; for (let i = 1; i < r.via.length; i++) { const p = r.via[i]; if (p[2]) pts.push(p.slice(0, 2)); else pts.push(...follow(pts.at(-1), p, W)); }
    // steps of ten units, and then the small bends are eased, which are narrower than a ship is long on this map
    const P = pts.map(flat(W)), S = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [S.at(-1), P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 10); for (let k = 1; k <= n; k++) S.push([a[0] + (b[0] - a[0]) * k * 10 / l, a[1] + (b[1] - a[1]) * k * 10 / l]); }
    const G = 3.2, soft = S.map((_, i) => { let x = 0, z = 0, w = 0; for (let k = -9; k <= 9; k++) { const q = S[Math.max(0, Math.min(S.length - 1, i + k))], g = Math.exp(-k * k / (2 * G * G)); x += q[0] * g; z += q[1] * g; w += g; } return [x / w, z / w]; });
    out[id] = thin(soft, 3).map((p) => round(p)); let len = 0; for (let i = 1; i < soft.length; i++) len += Math.hypot(soft[i][0] - soft[i - 1][0], soft[i][1] - soft[i - 1][1]); console.log(id, out[id].length, 'points', Math.round(len), 'units');
    out[id] = { w: r.w, way: out[id] };
  }
  fs.writeFileSync(new URL('js/core/river-ways.js', root), `/** Made by tools/build-rivers.mjs from Natural Earth (public domain). The reaches of the great rivers that a ship can sail, from the sea upwards: way [lon, lat], w half width in world units. */\nexport const WAYS = {\n${Object.entries(out).map(([id, r]) => `  ${id}: { w: ${r.w}, way: ${JSON.stringify(r.way)} },`).join('\n')}\n};\n`);
} else {
  for (const W of Object.values(WORLDS)) {
    if (W.polar) continue; await loadCoast(JSON.parse(fs.readFileSync(new URL(`data/${W.coast}`, root), 'utf8')), W.id); const B = W.bounds, lines = []; let n = 0;
    for (const f of src) if (f.scalerank <= (W.id === 'europe' ? 6 : 5)) for (const l of f.lines) {
      let run = []; const end = () => { if (run.length > 1) { const t = thin(run, W.id === 'europe' ? 5 : 3); let len = 0; for (let i = 1; i < t.length; i++) len += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (len > 30) { lines.push({ k: f.scalerank <= 3 ? 1 : 0, p: t }); n += t.length; } } run = []; };
      for (let [lon, lat] of l) { if (W.id === 'oceania' && lon < 0) lon += 360; const here = lon > B.west && lon < B.east && lat > B.south && lat < B.north && !modern(f, lon, lat) && !(W.shut && lon < W.shut.east && lat > W.shut.south); if (!here) { end(); continue; } const p = flat(W)([lon, lat]); if (shoreDist(...p) > 1) { run.push(p); end(); continue; } run.push(p); } end();
    }
    // as in the coast files: whole numbers, each point as the step from the one before
    const q = (p) => { let a = 0, b = 0; return p.flatMap(([x, z]) => { const u = Math.round(x - W.x0), v = Math.round(z), s = [u - a, v - b]; a = u; b = v; return s; }); }, out = { source: 'Natural Earth 10m rivers, public domain', big: lines.filter((l) => l.k).map((l) => q(l.p)), small: lines.filter((l) => !l.k).map((l) => q(l.p)) };
    const text = JSON.stringify(out); fs.writeFileSync(new URL(`data/rivers-${W.id}.json`, root), text); console.log(W.id, lines.length, 'lines', n, 'points', Math.round(text.length / 1024), 'KB');
  }
}

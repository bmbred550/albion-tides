#!/usr/bin/env node
/**
 * Builds js/ui/ocean-land.js, the small outlines behind the maps of the oceans in the journal, from Natural Earth 110m land
 * (public domain) in the world-atlas TopoJSON packaging.
 *   node tools/build-ocean.mjs path/to/land-110m.json
 * Output: one SVG path in the units of js/ui/west.js: x = (lon + 90) * 3, y = (70 - lat) * 4.
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const topo = JSON.parse(fs.readFileSync(process.argv[2])), { scale, translate } = topo.transform;
const arcs = topo.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); });
function clip(ring, box) {
  const EDGES = [[0, box.w, 1], [0, box.e, -1], [1, box.s, 1], [1, box.n, -1]];
  for (const [ax, v, sg] of EDGES) {
    const res = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], ia = (a[ax] - v) * sg >= 0, ib = (b[ax] - v) * sg >= 0; if (ia) res.push(a);
      if (ia !== ib) { const t = (v - a[ax]) / (b[ax] - a[ax]); res.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    ring = res;
  }
  return ring;
}
function draw(box, turns = [0]) {
let path = '';
for (const g of topo.objects.land.geometries || [topo.objects.land]) for (const poly of g.type === 'Polygon' ? [g.arcs] : g.arcs) {
  const ring = []; for (const i of poly[0]) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; ring.push(...(ring.length ? a.slice(1) : a)); }
  ring.pop(); for (let i = 1; i < ring.length; i++) { const d = ring[i][0] - ring[i - 1][0]; if (Math.abs(d) > 180) ring[i] = [ring[i][0] - Math.sign(d) * 360, ring[i][1]]; } // Asia goes on past 180 degrees
  const mid = Math.round(ring.reduce((n, q) => n + q[0], 0) / ring.length / 360) * 360; ring.forEach((q, i) => { ring[i] = [q[0] - mid, q[1]]; });
  for (const turn of turns) { const c = clip(ring.map(([lon, lat]) => [lon + turn, lat]), box); if (c.length > 2) path += `M${c.map(([lon, lat]) => `${((lon + 90) * 3).toFixed(1)} ${((70 - lat) * 4).toFixed(1)}`).join('L')}z`; }
}
return path;
}
const path = draw({ w: -92, e: 12, s: 2, n: 72 }), south = draw({ w: -80, e: 60, s: -46, n: 48 }), east = draw({ w: 8, e: 108, s: -44, n: 36 }), pacific = draw({ w: 104, e: 300, s: -58, n: 71 }, [0, 360]);
const out = fileURLToPath(new URL('../js/ui/ocean-land.js', import.meta.url));
fs.writeFileSync(out, `/** The lands round the North Atlantic, made by tools/build-ocean.mjs from Natural Earth (public domain). */\nexport const LAND = '${path}';\nexport const LAND_SOUTH = '${south}';\nexport const LAND_EAST = '${east}';\nexport const LAND_PACIFIC = '${pacific}';\n`);
console.log(`${path.length + south.length + east.length} characters`);

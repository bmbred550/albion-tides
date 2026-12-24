#!/usr/bin/env node
/** Makes data/ways-<world>.bin, the helmsman's grid, from the coast files. Run it after every change of a coast, a cliff (js/world/land.js) or a projection:  node tools/build-ways.mjs [world] */
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { WORLDS, toWorld } from '../js/core/geo.js';
import { loadCoast, coastBox } from '../js/world/coast.js';
import { makeWays, stampOf } from '../js/world/ways.js';

for (const W of Object.values(WORLDS)) {
  if (process.argv[2] && process.argv[2] !== W.id) continue;
  const text = fs.readFileSync(new URL(`../data/${W.coast}`, import.meta.url), 'utf8'), t0 = Date.now(); await loadCoast(JSON.parse(text), W.id);
  const { bytes, lost } = makeWays(coastBox(W.id), toWorld(W.port.lon, W.port.lat), stampOf(text));
  const packed = gzipSync(bytes, { level: 9 }); fs.writeFileSync(new URL(`../data/${W.ways}`, import.meta.url), packed); console.log(`${W.ways}: ${(packed.length / 1024 | 0)} KB, ${lost} squares of water left out, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

// Run from the repository root with the V4 kit/scripts directory and the
// unpacked sample root (one manifest.json under each city). No runtime modelling.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { WATERFRONT_PACKS } from '../js/world/waterfront-assets.js';
const [kit, samples] = process.argv.slice(2);
const { building } = await import(pathToFileURL(resolve(kit, 'building.js')));
for (const [port, { sourceStudy: city, assetIds }] of Object.entries(WATERFRONT_PACKS)) {
  const { assets } = JSON.parse(readFileSync(resolve(samples, city, 'manifest.json')));
  if (Object.keys(assets).length !== assetIds.length) throw Error('Unexpected design count for ' + port);
  const chunks = [];
  for (const { spec } of Object.values(assets)) {
    const { lods, warnings } = building(spec, [0, 2]);
    if (warnings.length) throw Error(warnings.join(', '));
    for (const l of lods) {
      const n = l.layer.length;
      if (n > 65535) throw Error('Index overflow');
      const quantize = a => Int16Array.from(a, x => {
        if (!Number.isFinite(x) || Math.abs(x) >= 32) throw Error('Coordinate overflow');
        return Math.round(x * 1024);
      });
      // One header followed by contiguous attributes. V4 faces have four vertices.
      for (const a of [new Uint32Array([n,l.index.length]), quantize(l.position), quantize(l.uv),
        l.normal, l.color, l.layer, Uint16Array.from(l.index)]) chunks.push(Buffer.from(a.buffer));
    }
  }
  writeFileSync('art/waterfronts/'+port+'.bin', gzipSync(Buffer.concat(chunks), {level:9}));
}

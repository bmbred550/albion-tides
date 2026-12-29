/** Exercise both shipped town-kit geometry and the procedural fallback with
 * the same weathering recipe. No WebGL required: compare the actual batches. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { registerHooks } from 'node:module';
import { buildingLayers, withBuildingLayers } from '../js/city/building-layers.js';
const map = JSON.parse(fs.readFileSync('index.html', 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve: (name, at, next) => map[name] ? { url: new URL(map[name], new URL('../', import.meta.url)).href, format: 'module', shortCircuit: true } : next(name, at) });
const { Batch } = await import('../js/gfx/batch.js');
const { createWorks, house } = await import('../js/city/kit.js');
const { openPack, readPack } = await import('../js/city/pack.js');
const { rng } = await import('../js/gfx/textures.js');
const manifest = JSON.parse(fs.readFileSync('art/manifest.json','utf8'));
const recipe = buildingLayers({ culture:'english', town:'london', x:0, z:0, condition:'worn' });
function compare(before, after) {
  assert.equal(before.tris, after.tris);
  assert.deepEqual([...before.bufs.keys()], [...after.bufs.keys()]);
  let changed = 0;
  for (const [mat, A] of before.bufs) {
    const B = after.bufs.get(mat);
    for (const k of ['p','n','i','u','count']) assert.deepEqual(A[k], B[k], mat + ':' + k);
    for (let i = 0; i < A.c.length; i++) { assert.ok(Number.isFinite(B.c[i])); if (A.c[i] !== B.c[i]) changed++; }
  }
  assert.ok(changed > 0, 'weathering must actually alter vertex colour');
}
for (const high of [false,true]) test('procedural house weathering preserves geometry (' + high + ')', () => {
  function build(wear) {
    const b = new Batch(0), W = createWorks(b, rng(1588), high), draw = () => house(W, { w:6, d:9, floors:2, sides:'lr', shop:true });
    if (wear) withBuildingLayers(b, recipe, draw); else draw();
    return {b,W};
  }
  const a = build(false), b = build(true); compare(a.b,b.b);
  for (const k of ['solids','lamps','smokes','doors']) assert.deepEqual(a.W[k], b.W[k], k);
});
for (const kit of ['timber-houses','dutch-houses']) for (const suffix of ['','-light']) test('packed ' + kit + suffix + ' weathering preserves geometry', () => {
  const raw = gunzipSync(fs.readFileSync('art/' + manifest['kit-' + kit + suffix]));
  const pack = openPack(readPack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)));
  const name = pack.names[0], a = new Batch(0), b = new Batch(0);
  pack.put(a,name); withBuildingLayers(b, recipe, () => pack.put(b,name)); compare(a,b);
});

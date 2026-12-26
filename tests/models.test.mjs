/** The model files in art/: whole, light enough for a phone, and made as docs/ART_BRIEF.md asks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const manifest = JSON.parse(fs.readFileSync('art/manifest.json', 'utf8')), models = Object.entries(manifest).filter(([, f]) => f.endsWith('.glb'));
const read = (f) => { const b = fs.readFileSync(`art/${f}`); assert.equal(b.toString('latin1', 0, 4), 'glTF', f); assert.equal(b.readUInt32LE(8), b.length, `${f} is cut short`); return { size: b.length, j: JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))) }; };
const LIMIT = { hull: 20000, wild: 12000 };
for (const [slot, file] of models) test(`${slot} is a model that the game can use`, () => {
  const { size, j } = read(file), prims = j.meshes.flatMap((m) => m.primitives), tris = prims.reduce((n, p) => n + j.accessors[p.indices ?? p.attributes.POSITION].count / 3, 0), kind = slot.split('-')[0];
  assert.ok(tris <= (LIMIT[kind] || 20000), `${tris} triangles`); assert.ok(size < 2e6, `${size} bytes`);
  assert.ok(!(j.extensionsRequired || []).some((e) => /draco|meshopt|basisu/i.test(e)), 'packed in a way that the game cannot read');
  if (kind === 'wild') { const p = j.accessors[prims[0].attributes.POSITION], long = p.max[2] - p.min[2]; assert.ok(long > (p.max[1] - p.min[1]), 'nose towards +z'); assert.ok((j.animations || []).some((a) => /swim|fly|sit|idle/i.test(a.name)), 'no clip that the game looks for'); }
});
test('the ship\'s hull has the size of the one it takes the place of', () => {
  const p = read(manifest['hull-balinger']).j, a = p.accessors[p.meshes[0].primitives[0].attributes.POSITION];
  assert.ok(Math.abs((a.max[0] + a.min[0])) < 0.2, 'not in the middle'); assert.ok(a.max[2] > 5 && a.max[2] < 6 && a.min[2] < -7 && a.min[2] > -8.5, `from ${a.min[2]} to ${a.max[2]}`); assert.ok(a.min[1] > -1.2 && a.max[1] > 9 && a.max[1] < 10.5, `from ${a.min[1]} up to ${a.max[1]}`);
});

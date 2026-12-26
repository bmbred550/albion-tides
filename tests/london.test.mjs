/** London's models, made in Blender by tools/blender/london.py: whole, light enough, and standing where the game's own code puts lamps, doors and walls. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { registerHooks } from 'node:module';
// the town is drawn with three.js, which the browser finds through the import map of index.html
const map = JSON.parse(fs.readFileSync('index.html', 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve: (name, at, next) => (map[name] ? { url: new URL(map[name], new URL('../', import.meta.url)).href, format: 'module', shortCircuit: true } : next(name, at)) });
const { openPack } = await import('../js/city/pack.js'), { LONDON_PLAN } = await import('../js/city/town.js');
const manifest = JSON.parse(fs.readFileSync('art/manifest.json', 'utf8')), LIMIT = { 'london-city': [340e3, 4.2e6], 'london-city-light': [150e3, 1.8e6] };
const ctx = (quality) => ({ quality: { level: quality }, art: { has: () => false }, signs: { uv: () => [0, 0, 1, 1] } });
for (const [slot, [faces, bytes]] of Object.entries(LIMIT)) {
  const file = fs.readFileSync(`art/${manifest[slot]}`), raw = zlib.gunzipSync(file), pack = openPack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  test(`${slot}: whole and light enough`, () => {
    let sum = 0; for (const n of pack.names) for (const q of pack.of(n).parts) { sum += q.f; assert.equal(q.I.length, q.f * 3); assert.ok(q.I.every((i) => i < q.n), `${n} ${q.mat}`); }
    assert.ok(sum > 50e3 && sum < faces, `${sum} triangles`); assert.ok(file.length < bytes, `${file.length} bytes`);
    for (const k of ['row', 'corner', 'bridge', 'cottage']) assert.ok(pack.names.some((n) => pack.of(n).kind === k), k);
  });
  test(`${slot}: faces look the way their light falls`, () => {
    for (const n of pack.names) for (const q of pack.of(n).parts) { if (q.mat === 'leaf') continue; let wrong = 0, all = 0; const p = (i) => [q.P[i], q.P[q.n + i], q.P[2 * q.n + i]];
      for (let f = 0; f < q.f; f++) { const [i, j, k] = [q.I[f * 3], q.I[f * 3 + 1], q.I[f * 3 + 2]], a = p(i), b = p(j), c = p(k), u = b.map((v, m) => v - a[m]), w = c.map((v, m) => v - a[m]), g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = [i, j, k].reduce((n, m) => n + g[0] * q.N[m] + g[1] * q.N[q.n + m] + g[2] * q.N[2 * q.n + m], 0), l = Math.hypot(...g); if (l < 400) continue; all += l; if (d < 0) wrong += l; }
      assert.ok(wrong <= all * 0.02, `${n} ${q.mat}: ${(wrong / all * 100).toFixed(1)}% inside out`); }
  });
  test(`${slot}: the town stands, with doors, lamps and walls as when it is built by code`, () => {
    const high = slot === 'london-city', A = LONDON_PLAN.build(ctx(high ? 'high' : 'low'), high).W, B = LONDON_PLAN.build(ctx(high ? 'high' : 'low'), high, pack).W;
    assert.deepEqual(Object.keys(B.doors), Object.keys(A.doors)); for (const k in A.doors) for (const v of ['x', 'z', 'doorX', 'doorZ']) assert.ok(Math.abs(A.doors[k][v] - B.doors[k][v]) < 1e-6, k);
    assert.equal(B.lamps.length, A.lamps.length); const boxes = (W) => W.solids.filter((s) => !s.r && s.h > 3).length; assert.equal(boxes(B), boxes(A));   // crates, gravestones and trees fall by dice
    assert.ok(B.solids.every((s) => Number.isFinite(s.x + s.z + s.h)));
    const known = new Set(['plaster', 'lime', 'timber', 'beam', 'brick', 'stone', 'roof', 'thatch', 'cobble', 'planks', 'lead', 'dirt', 'grassland', 'flat', 'cloth', 'flag', 'winLit', 'winDark', 'gothic', 'sign', 'glow', 'leaf', 'hedge']);
    for (const b of B.b.bufs.values()) { assert.ok(known.has(b.mat), b.mat); assert.equal(b.p.length, b.count * 3); assert.equal(b.u.length, b.count * 2); assert.ok(b.p.every(Number.isFinite)); }
  });
}

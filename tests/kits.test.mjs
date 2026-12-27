/** The kits made in Blender (tools/blender/town_kits.py, people.py): whole, light enough, and standing where the game's own code puts lamps, doors and walls. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { registerHooks } from 'node:module';
// the town is drawn with three.js, which the browser finds through the import map of index.html
const map = JSON.parse(fs.readFileSync('index.html', 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve: (name, at, next) => (map[name] ? { url: new URL(map[name], new URL('../', import.meta.url)).href, format: 'module', shortCircuit: true } : next(name, at)) });
const { openPack, readPack } = await import('../js/city/pack.js'), { LONDON_PLAN } = await import('../js/city/town.js'), { PLAN: AMSTERDAM_PLAN } = await import('../js/city/amsterdam.js');
const { openPeople, outfit, tailor } = await import('../js/gfx/people.js'), { LONDON_FOLK } = await import('../js/city/londoners.js'), { PEOPLE, DEFAULT_LOOK } = await import('../js/game/data/people.js');
const manifest = JSON.parse(fs.readFileSync('art/manifest.json', 'utf8')), unzip = (slot) => { const raw = zlib.gunzipSync(fs.readFileSync(`art/${manifest[slot]}`)); return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length); };
const ctx = (quality) => ({ quality: { level: quality }, art: { has: () => false }, signs: { uv: () => [0, 0, 1, 1] } });
const KITS = Object.keys(manifest).filter((k) => k.startsWith('kit-') && !k.endsWith('-light')).map((k) => k.slice(4)), PLANS = [LONDON_PLAN, AMSTERDAM_PLAN, ...(await Promise.all(['danzig', 'luebeck', 'hamburg', 'seville'].map((t) => import(`../js/city/${t}.js`)))).map((m) => m.PLAN)];
for (const [light, faces, bytes] of [['', 380e3, 4.6e6], ['-light', 160e3, 1.8e6]]) {
  const heads = Object.fromEntries(KITS.map((k) => [k, readPack(unzip(`kit-${k}${light}`))]));
  test(`kits${light}: whole and light enough`, () => {
    const seen = new Set(), sum = {}, size = {}; for (const [kit, head] of Object.entries(heads)) { sum[kit] = 0; size[kit] = fs.statSync(`art/${manifest[`kit-${kit}${light}`]}`).size; for (const n in head) { assert.ok(!seen.has(n), `${n} is in two kits`); seen.add(n); for (const q of head[n].parts) { sum[kit] += q.f; assert.equal(q.I.length, q.f * 3); assert.ok(q.I.every((i) => i < q.n), `${n} ${q.mat}`); } } }
    for (const plan of PLANS) { const all = (o) => plan.pack.reduce((n, k) => n + o[k], 0); assert.ok(all(sum) > 10e3 && all(sum) < faces, `${plan.id}: ${all(sum)} triangles`); assert.ok(all(size) < bytes, `${plan.id}: ${all(size)} bytes`); }   // a town loads only its own kits
    for (const k of ['row', 'corner', 'bridge', 'cottage']) assert.ok(Object.values(heads['timber-houses']).some((o) => o.kind === k), k);
  });
  test(`kits${light}: faces look the way their light falls`, () => {
    for (const [kit, head] of Object.entries(heads)) { const pack = openPack(head);
    for (const n of pack.names) for (const q of pack.of(n).parts) { if (q.mat === 'leaf') continue; let wrong = 0, all = 0; const p = (i) => [q.P[i], q.P[q.n + i], q.P[2 * q.n + i]];
      for (let f = 0; f < q.f; f++) { const [i, j, k] = [q.I[f * 3], q.I[f * 3 + 1], q.I[f * 3 + 2]], a = p(i), b = p(j), c = p(k), u = b.map((v, m) => v - a[m]), w = c.map((v, m) => v - a[m]), g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = [i, j, k].reduce((n, m) => n + g[0] * q.N[m] + g[1] * q.N[q.n + m] + g[2] * q.N[2 * q.n + m], 0), l = Math.hypot(...g); if (l < 400) continue; all += l; if (d < 0) wrong += l; }
      assert.ok(wrong <= all * 0.02, `${kit} ${n} ${q.mat}: ${(wrong / all * 100).toFixed(1)}% inside out`); }
    }
  });
  for (const plan of PLANS) test(`${plan.name || plan.id}${light}: stands on its kits, with doors, lamps and walls as when it is built by code`, () => {
    for (const k of plan.pack) assert.ok(heads[k], `no kit ${k}`); const high = !light, q = ctx(high ? 'high' : 'low'), A = plan.build(q, high).W, B = plan.build(q, high, openPack(...plan.pack.map((k) => heads[k]))).W;
    assert.deepEqual(Object.keys(B.doors), Object.keys(A.doors)); for (const k in A.doors) for (const v of ['x', 'z', 'doorX', 'doorZ']) assert.ok(Math.abs(A.doors[k][v] - B.doors[k][v]) < 1e-6, k);
    assert.equal(B.lamps.length, A.lamps.length); const boxes = (W) => W.solids.filter((s) => !s.r && s.h > 3).length; assert.equal(boxes(B), boxes(A));   // crates, gravestones and trees may fall by dice
    for (const [n, X, Y] of [['lamp', A.lamps, B.lamps], ['wall', A.solids.filter((s) => !s.r && s.h > 3), B.solids]]) for (const p of X) assert.ok(Y.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 7), `${n} at ${p.x.toFixed(1)}, ${p.z.toFixed(1)} is lost`);
    assert.ok(B.solids.every((s) => Number.isFinite(s.x + s.z + s.h)));
    const known = new Set(['plaster', 'lime', 'timber', 'beam', 'brick', 'stone', 'roof', 'thatch', 'cobble', 'planks', 'lead', 'dirt', 'grassland', 'flat', 'cloth', 'flag', 'winLit', 'winDark', 'gothic', 'sign', 'glow', 'leaf', 'hedge']);
    for (const b of B.b.bufs.values()) { assert.ok(known.has(b.mat), b.mat); assert.equal(b.p.length, b.count * 3); assert.equal(b.u.length, b.count * 2); assert.ok(b.p.every(Number.isFinite)); }
  });
}
for (const slot of ['people', 'people-light']) test(`${slot}: everybody in London finds clothes, and nothing is torn`, () => {
  const head = openPeople(unzip(slot)); let die = 5; const r = () => (die = (die * 16807) % 2147483647) / 2147483647;
  for (const [n, q] of Object.entries(head)) { assert.ok(q.I.every((i) => i < q.n), n); for (let i = 0; i < q.n; i++) assert.equal(q.W[i * 3] + q.W[i * 3 + 1] + q.W[i * 3 + 2], 255, `${n}: weights`); }
  const looks = [{ boots: true, ...DEFAULT_LOOK, captain: true }, ...PEOPLE.map((p) => p.look), LONDON_FOLK.guard, ...Array.from({ length: 60 }, (_, i) => LONDON_FOLK.look(r, i % 9))]; let dressed = 0;
  for (const L of looks) { if (!outfit(L)) continue; dressed++; const g = tailor(head, L); assert.ok(g, JSON.stringify(outfit(L).map((o) => o[0]))); const p = g.attributes.position, k = g.index.count / 3; assert.ok(p.array.every(Number.isFinite)); assert.ok(k < (slot === 'people' ? 17e3 : 4600), `${k} triangles`); }
  assert.ok(dressed > looks.length * 0.8, `${dressed} of ${looks.length}`); assert.equal(outfit({ ...DEFAULT_LOOK, robe: true }), null);
});
const plans = fs.readdirSync('js/city').filter((f) => /^export const PLAN\b/m.test(fs.readFileSync(`js/city/${f}`, 'utf8')));
test('every town can be built, with and without fine detail', async () => {
  assert.ok(plans.length > 40, `${plans.length} towns`);
  for (const f of plans) { const { PLAN } = await import(`../js/city/${f}`); for (const high of [true, false]) { let W; assert.doesNotThrow(() => { ({ W } = PLAN.build(ctx(high ? 'high' : 'low'), high, null)); }, f); assert.ok(Object.keys(W.doors).length, f); } }
});

for (const [who, slot] of Object.entries(LONDON_FOLK.guests)) test(`${slot}: a whole person with bones and clips, light enough`, () => {
  if (who !== 'stall' && who !== 'walker') assert.ok(PEOPLE.some((p) => p.id === who), who);
  for (const [s, most] of [[slot, 17e3], [`${slot}-light`, 4600]]) {
    const b = fs.readFileSync(`art/${manifest[s]}`), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), p = j.meshes[0].primitives, bin = b.subarray(28 + n); assert.equal(j.meshes.length, 1); assert.equal(p.length, 1, 'one draw call');
    const k = j.accessors[p[0].indices].count / 3; assert.ok(k > 1000 && k <= most, `${s}: ${k} triangles`); assert.deepEqual(j.animations.map((a) => a.name).sort(), ['idle', 'run', 'talk', 'walk']); assert.ok(j.nodes.some((q) => q.name === 'head'));
    const at = j.accessors[p[0].attributes.POSITION], tall = at.max[1] - at.min[1]; assert.ok(Math.abs(at.min[1]) < 0.03 && tall > 1.6 && tall < 2.15, `${s}: ${at.min[1]} to ${at.max[1]} m`);
    const w = j.accessors[p[0].attributes.WEIGHTS_0], v = j.bufferViews[w.bufferView]; for (let i = 0; i < w.count; i++) { let sum = 0; for (let c = 0; c < 4; c++) sum += bin[v.byteOffset + i * 4 + c]; assert.equal(sum, 255, `${s}: weights of point ${i}`); }
  }
});

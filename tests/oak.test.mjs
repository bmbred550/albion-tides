import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
const map = JSON.parse(fs.readFileSync('index.html', 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve: (name, at, next) => map[name] ? { url: new URL(map[name], new URL('../', import.meta.url)).href, format: 'module', shortCircuit: true } : next(name, at) });
const THREE = await import('three'), { grow, build, createStand, LEVELS } = await import('../js/gfx/flora.js'), { OAK, oak } = await import('../js/gfx/oak.js');
const tris = (g) => (g.wood.index.count + g.leaf.index.count) / 3, box = (g) => { g.computeBoundingBox(); return g.boundingBox; };
const sound = (g) => { for (const part of [g.wood, g.leaf]) { const n = part.attributes.position.count; for (const [k, a] of Object.entries(part.attributes)) { assert.equal(a.count, n, k); assert.ok(a.array.every(Number.isFinite), k); } assert.ok(part.index.array.every((i) => i < n)); } };

test('an oak grows the same from the same seed, and another from another', () => {
  const a = grow(OAK, 19), b = grow(OAK, 19), c = grow(OAK, 23); assert.deepEqual(a.P, b.P); assert.deepEqual(a.shoots, b.shoots); assert.notDeepEqual(a.P, c.P);
  a.chains.forEach((q) => q.nodes.slice(1).forEach((n, i) => assert.ok(a.rad[n] <= a.rad[q.nodes[i]] + 1e-6 || i === 0, 'a limb never gets thicker towards its tip')));
});
test('every level is sound, lighter than the one before, and keeps the crown', () => {
  for (const seed of [19, 23]) { let before = Infinity; LEVELS.forEach((_, l) => {
    const g = build(oak(seed), l); sound(g); const n = tris(g), q = box(g.leaf), w = max(q.max.x - q.min.x, q.max.z - q.min.z); assert.ok(n < before && n <= [54000, 11500, 3600, 900][l], `level ${l}: ${n}`); before = n;
    assert.ok(q.max.y > 6.6 && q.max.y < 8, `height ${q.max.y}`); assert.ok(w > 6.8 && w < 9.8, `an oak that stands alone is about as wide as high: ${w}`); assert.ok(q.min.y > .6, `leaves near the ground: ${q.min.y}`);
    const u = g.leaf.attributes.uv.array; assert.ok(u.every((v) => v > 0 && v < 1)); const y = box(g.wood).min.y; assert.ok(y > -.4 && y < 0, `stands in the ground: ${y}`); g.wood.dispose(); g.leaf.dispose();
  }); }
  assert.throws(() => build(oak(19), 4), RangeError); assert.throws(() => build(oak(19), 0, 0), RangeError);
});
const { max } = Math;
test('a different recipe grows a different tree on the same engine', () => {
  const slim = { ...OAK, height: 8, crown: { ...OAK.crown, base: .15, spread: .26, widest: .25, dome: 1.5, boughs: 80, bough: .07 }, trunk: { ...OAK.trunk, leader: .8, limbs: 16, girth: .02 } }, g = build(grow(slim, 5), 1), q = box(g.leaf); sound(g); assert.ok((q.max.x - q.min.x) / q.max.y < .85, 'slender');
});
test('a stand gives detail to the trees that are near, once per change', () => {
  const m = new THREE.MeshBasicMaterial(), scene = new THREE.Scene(), items = [0, 20, 50, 200].map((x) => ({ x, z: 0, size: 1, variant: 0 })), s = createStand(scene, [oak(19)], items, { wood: m, leaf: m }, { height: 7.1, reach: [12, 30, 75] }), at = (x) => ({ position: new THREE.Vector3(x, 2, 0) });
  assert.equal(s.update(at(0)), true); assert.deepEqual([...s.level], [0, 1, 2, 3]); assert.equal(s.update(at(.3)), false); s.update(at(200)); assert.deepEqual([...s.level], [3, 3, 3, 0]); assert.equal(scene.children.filter((o) => o.visible).reduce((n, o) => n + o.count, 0), 8); s.dispose(); assert.equal(scene.children.length, 0);
});
test('the oaks of London stay within what a phone can carry, wherever the captain stands', async () => {
  const { LONDON_PLAN } = await import('../js/city/town.js'), { cityPlant } = await import('../js/gfx/vegetation.js'), cost = LEVELS.map((_, l) => tris(build(oak(19), l)));
  const m = new THREE.MeshBasicMaterial();
  for (const [high, reach, many, limit] of [[false, [0, 10, 28], [0, 2], 45000], [true, [12, 30, 75], [2, 5], 190000]]) {
    const { W } = LONDON_PLAN.build({ quality: { level: high ? 'high' : 'low' }, art: { has: () => false }, signs: { uv: () => [0, 0, 1, 1] } }, high, null), items = W.trees.filter(([k]) => cityPlant('london', k) === 'oak').map(([, x, z, size]) => ({ x, z, size, variant: 0 })); let worst = 0;
    const s = createStand(new THREE.Scene(), [oak(19)], items, { wood: m, leaf: m }, { height: 7.1, reach, most: many });
    for (let x = -126; x < 127; x += 6) for (let z = -98; z < 60; z += 6) { s.update({ position: new THREE.Vector3(x, 1.7, z) }); worst = max(worst, [...s.level].reduce((n, l) => n + cost[l], 0)); }
    console.log(`London ${high ? 'high' : 'light'}: ${items.length} oaks, at most ${worst} triangles`); assert.ok(items.length && worst < limit, String(worst)); s.dispose();
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDING_LAYERS, buildingLayers, weatherTint, withBuildingLayers } from '../js/city/building-layers.js';
test('layered recipes are stable per plot, distinct between towns, and preserve existing structure', () => {
  const spec = { culture: 'english', town: 'london', x: 4, z: -2 };
  const a = buildingLayers(spec);
  assert.deepEqual(a, buildingLayers(spec));
  assert.notEqual(a.id, buildingLayers({ ...spec, town: 'amsterdam' }).id);
  assert.deepEqual(a.layers, BUILDING_LAYERS); assert.equal(a.version, 5);
});
test('wear is deterministic, continuous, stronger at the foot, limited to exterior materials', () => {
  const spec = { culture: 'english', town: 'london', x: 1, z: 1 };
  const worn = { ...buildingLayers({ ...spec, condition: 'worn' }), baseY: 0 };
  const newish = { ...buildingLayers({ ...spec, condition: 'maintained' }), baseY: 0 };
  const a = weatherTint(worn, 'brick', 1, 0, 1);
  assert.ok(a >= .58 && a < weatherTint(worn, 'brick', 1, 5, 1));
  assert.ok(a < weatherTint(newish, 'brick', 1, 0, 1));
  assert.equal(weatherTint(worn, 'winLit', 1, 0, 1), 1);
  assert.equal(weatherTint(null, 'brick', 1, 0, 1), 1);
});
test('placement weathering scope is restored even when drawing fails', () => {
  const b = { m: { elements: Array(16).fill(0) }, buildingWear: null };
  const recipe = buildingLayers({ culture: 'dutch', town: 'amsterdam', x: 8, z: 2 });
  assert.throws(() => withBuildingLayers(b, recipe, () => { assert.equal(b.buildingWear.id, recipe.id); throw Error('test'); }), /test/);
  assert.equal(b.buildingWear, null);
});

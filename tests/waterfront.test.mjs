import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { harbourById } from '../js/core/geo.js';
import { WATERFRONT_PACKS, WATERFRONT_ASSETS, WATERFRONT_CITIES, waterfrontAssets, loadWaterfrontAssets } from '../js/world/waterfront-assets.js';

for (const [port, { assetIds }] of Object.entries(WATERFRONT_PACKS)) {
  const count = assetIds.length;
  test(port + ' has complete indexed waterfront pairs', () => {
    assert.ok(harbourById[port]);
    const data = gunzipSync(readFileSync(new URL('../art/waterfronts/'+port+'.bin', import.meta.url)));
    let p = 0;
    for (let i=0; i<count; i++) {
      let last = Infinity;
      for (const limit of [12000,700]) {
        const n = data.readUInt32LE(p), size = data.readUInt32LE(p+4);
        assert.equal(n%4,0);
        assert.equal(size%3,0);
        assert.ok(size>0 && size<last && size<=3*limit);
        last = size;
        p += 8 + n*17;
        for (let j=0; j<n; j++) assert.ok(data[p++]<16);
        for (let j=0; j<size; j++,p+=2) assert.ok(data.readUInt16LE(p)<n);
      }
    }
    assert.equal(p,data.length);
  });
}

test('each released asset has a unique stable ID and each city retains its original slot order', () => {
  assert.equal(Object.keys(WATERFRONT_ASSETS).length, 14);
  for (const [port, count] of Object.entries({ venice: 3, sakai: 4, matavai: 3, amsterdam: 4 })) {
    assert.equal(WATERFRONT_CITIES[port].length, count);
    assert.deepEqual(waterfrontAssets(port), WATERFRONT_PACKS[port].assetIds);
    for (const [index, id] of waterfrontAssets(port).entries()) {
      assert.equal(WATERFRONT_ASSETS[id].packId, port);
      assert.equal(WATERFRONT_ASSETS[id].index, index);
    }
  }
});

test('another city can select existing Japanese models in its own order without another binary', async () => {
  const source = waterfrontAssets('sakai');
  const pilot = [source[2], source[0], source[2]];
  const loaded = [];
  const mockPack = source.map(id => [{ id, lod: 0 }, { id, lod: 2 }]);
  const result = await loadWaterfrontAssets(pilot, async packId => {
    loaded.push(packId);
    return mockPack;
  });
  assert.deepEqual(loaded, ['sakai']);
  assert.equal(result[0], mockPack[2]);
  assert.equal(result[1], mockPack[0]);
  assert.equal(result[0], result[2]);
});

test('asset resolver can combine packs and rejects invalid references or incomplete packs', async () => {
  const ids = [waterfrontAssets('amsterdam')[1], waterfrontAssets('venice')[0]];
  const loaded = [];
  const result = await loadWaterfrontAssets(ids, async packId => {
    loaded.push(packId);
    return WATERFRONT_PACKS[packId].assetIds;
  });
  assert.deepEqual(loaded, ['amsterdam', 'venice']);
  assert.deepEqual(result, ids);
  assert.throws(() => waterfrontAssets('unregistered'), /Unknown waterfront city/);
  await assert.rejects(loadWaterfrontAssets(['missing'], () => assert.fail('invalid asset should not download')), /Unknown waterfront asset/);
  await assert.rejects(loadWaterfrontAssets(ids, async () => []), /Wrong design count/);
  await assert.rejects(loadWaterfrontAssets(ids, async () => { throw Error('offline'); }), /offline/);
});

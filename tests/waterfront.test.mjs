import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { harbourById } from '../js/core/geo.js';

for (const [port, count] of Object.entries({ venice:3, sakai:4, matavai:3, amsterdam:4 })) {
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

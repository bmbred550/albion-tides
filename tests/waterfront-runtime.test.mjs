// Exercise real vendored Three.js geometry and packed data in Node without a
// GPU. Only the browser image request and file fetch transport are replaced.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

const root = new URL('../', import.meta.url);
const three = new URL('vendor/three/three.module.js', root).href;
const addons = new URL('vendor/three/addons/', root).href;
register('data:text/javascript,' + encodeURIComponent(`
  export function resolve(id, context, next) {
    if (id === 'three') return {url: ${JSON.stringify(three)}, shortCircuit:true};
    if (id.startsWith('three/addons/')) return {url:new URL(id.slice('three/addons/'.length), ${JSON.stringify(addons)}).href, shortCircuit:true};
    return next(id, context);
  }
`), import.meta.url);
const THREE = await import('three');
const { harbourById, toWorld, worldAt } = await import('../js/core/geo.js');
const { loadCoast, shoreDist } = await import('../js/world/coast.js');
const { groundHeight } = await import('../js/world/land.js');
const { TOWNS: cathay } = await import('../js/world/seas/cathay.js');
const { TOWNS: med } = await import('../js/world/seas/med.js');
const { TOWNS: oceania } = await import('../js/world/seas/oceania.js');
const { buildAmsterdam } = await import('../js/world/amsterdam.js');

const builds = {
  nagasaki: [cathay.nagasaki, 6, 'sakai'],
  sakai: [cathay.sakai, 9, 'sakai'],
  venice: [med.venice, 3, 'venice'],
  matavai: [oceania.matavai, 3, 'matavai'],
  amsterdam: [buildAmsterdam, 8, 'amsterdam'],
};
const waitFor = async fn => {
  for (let i=0; i<200; i++) {
    const result=fn();
    if (result) return result;
    await new Promise(r => setTimeout(r, 10));
  }
  assert.fail('waterfront did not settle');
};

test('real waterfront builders resolve five cities to four original packs and preserve unavailable-asset fallback', async t => {
  const loadImage = THREE.TextureLoader.prototype.loadAsync, fetch = globalThis.fetch, warn = console.warn;
  t.after(() => {
    THREE.TextureLoader.prototype.loadAsync=loadImage;
    globalThis.fetch=fetch;
    console.warn=warn;
    delete globalThis.document;
  });
  globalThis.document={};
  THREE.TextureLoader.prototype.loadAsync=async () => new THREE.Texture();
  let downloads=[], fail=false, warned=false;
  globalThis.fetch=async url => {
    downloads.push(new URL(url).pathname.split('/').at(-1));
    if (fail) throw Error('test: unavailable asset');
    return new Response(readFileSync(url));
  };
  for (const [id,[build,count,pack]] of Object.entries(builds)) {
    const harbour=harbourById[id], p=toWorld(harbour.lon,harbour.lat), world=worldAt(p.x);
    await loadCoast(JSON.parse(readFileSync(new URL('data/'+world.coast,root))),world.id);
    downloads=[];
    const {mesh}=build(new THREE.MeshLambertMaterial({vertexColors:true}),harbour);
    const fallback=mesh.children[0];
    const row=await waitFor(() => mesh.getObjectByName('waterfront-'+id));
    assert.deepEqual(downloads,[pack+'.bin']);
    assert.equal(row.children.length,count,id);
    assert.ok(!mesh.children.includes(fallback));
    for (const lod of row.children) {
      assert.equal(lod.levels.length,2);
      assert.ok(lod.levels[0].object.geometry.index.count > lod.levels[1].object.geometry.index.count);
      if (id==='nagasaki') {
        const {x,y,z}=lod.position;
        assert.ok(shoreDist(x,z)<=-5 && shoreDist(x,z)>=-22);
        assert.ok(Math.abs(y-groundHeight(x,z))<.01);
      }
    }
    if(id==='nagasaki') {
      const triangles=level=>row.children.reduce((n,lod)=>n+lod.levels[level].object.geometry.index.count/3,0);
      assert.equal(triangles(0),29348);
      assert.equal(triangles(1),1644);
      assert.equal(new Set(row.children.map(lod=>lod.levels[0].object.geometry)).size,3);
      for (let i=0;i<count;i++) for(let j=0;j<i;j++) {
        assert.ok(row.children[i].position.distanceTo(row.children[j].position)>5.6);
      }
    }
  }
  // A genuine failed model request leaves the original fallback and the town.
  fail=true;
  console.warn=(msg)=>{ if(String(msg).includes('Using simple waterfront at nagasaki')) warned=true; else warn(msg); };
  const {mesh}=cathay.nagasaki(new THREE.MeshLambertMaterial({vertexColors:true}),harbourById.nagasaki);
  const fallback=mesh.children[0];
  await waitFor(()=>warned);
  assert.ok(fallback.geometry.attributes.position.count>0);
  assert.ok(mesh.children.includes(fallback));
  assert.equal(mesh.getObjectByName('waterfront-nagasaki'),undefined);
});

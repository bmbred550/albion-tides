import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
const map = JSON.parse(fs.readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve: (name, at, next) => map[name] ? {url:new URL(map[name],new URL('../',import.meta.url)).href,format:'module',shortCircuit:true}:next(name,at)});
const { VEGETATION, plantGeometry, drawPlant, cityPlant, cityPlantLevel } = await import('../js/gfx/vegetation.js');
const { Kit } = await import('../js/world/kit.js');
const n = g => g.attributes.position.count / 3;
for (const species of Object.keys(VEGETATION)) test(species + ': four finite, deterministic, ground-aligned levels with falling triangle counts', () => {
  let prev = Infinity;
  for (let lod=0;lod<4;lod++) {
    const a=plantGeometry(species,lod,19,1), b=plantGeometry(species,lod,19,1), c=plantGeometry(species,lod,23,1);
    assert.ok(n(a)<prev && n(a)<[16000,8000,2000,240][lod], species+' L'+lod+': '+n(a)); prev=n(a);
    for(const [key,attr] of Object.entries(a.attributes)) {
      assert.ok(attr.array.every(Number.isFinite), species+' '+key);
      assert.equal(attr.count,a.attributes.position.count);
      assert.deepEqual(attr.array,b.attributes[key].array);
    }
    assert.notDeepEqual(a.attributes.position.array,c.attributes.position.array);
    a.computeBoundingBox(); const {min,max}=a.boundingBox;
    assert.ok(min.y>-.025&&min.y<.025 && max.y>.9&&max.y<1.07);
    assert.ok(max.x-min.x>.42 && max.z-min.z>.35);
    a.dispose(); b.dispose(); c.dispose();
  }
});
test('plants use the caller frame; the next object keeps its placement',()=>{
  const k=new Kit(); k.at(17,4,-21,.6,8); drawPlant(k,'clove',2,19);
  assert.deepEqual([k.x,k.y,k.z,k.s],[17,4,-21,8]);
  const g=k.geometry();g.computeBoundingBox();
  assert.ok(g.boundingBox.min.y>3.8&&g.boundingBox.max.y>11);
  assert.throws(()=>drawPlant(k,'unlisted',1),RangeError);
  assert.throws(()=>drawPlant(k,'oak',4),RangeError);
});
test('city pilot is scoped and has explicit detail ceilings',()=>{
  assert.equal(cityPlant('london',0),'oak');
  assert.equal(cityPlant('matavai',1),'coconut-palm');
  for(const [id,kind] of [['london',1],['matavai',0],['amsterdam',0],['ternate',1]]) assert.equal(cityPlant(id,kind),null);
  for(const [id,z] of [['london',0],['matavai',20]]) {
    assert.equal(cityPlantLevel(id,0,z,true),1);
    assert.equal(cityPlantLevel(id,0,z,false),2);
    assert.equal(cityPlantLevel(id,200,z,true),3);
  }
});
test('actual pilot town plan populations fit a bounded native vegetation budget',async()=>{
  const plans=[(await import('../js/city/town.js')).LONDON_PLAN,(await import('../js/city/matavai.js')).PLAN];
  for(const plan of plans) for(const high of [false,true]) {
    const ctx={quality:{level:high?'high':'low'},art:{has:()=>false},signs:{uv:()=>[0,0,1,1]}};
    const {W}=plan.build(ctx,high,null), cache=new Map();let total=0,count=0;
    for(const [kind,x,z] of W.trees) {
      const species=cityPlant(plan.id,kind); if(!species) continue; count++;
      const lod=cityPlantLevel(plan.id,x,z,high);
      if(!cache.has(lod)){const g=plantGeometry(species,lod);cache.set(lod,n(g));g.dispose();}
      total+=cache.get(lod);
    }
    assert.ok(count>0 && total<(high?45000:14000), plan.id+': '+total+' triangles');
  }
});
test('the sailing towns and existing Rutter specimen build finite native meshes',async()=>{
  const { WORLDS, harbourById, toWorld }=await import('../js/core/geo.js');
  const {loadCoast,shoreDist}=await import('../js/world/coast.js');
  const {MeshBasicMaterial}=await import('three');
  const material=new MeshBasicMaterial({vertexColors:true});
  for(const id of ['europe','oceania']) await loadCoast(JSON.parse(fs.readFileSync('data/'+WORLDS[id].coast)),id);
  const {buildLondon}=await import('../js/world/towns.js');
  const {TOWNS}=await import('../js/world/seas/oceania.js');
  const {LIVE}=await import('../js/world/seas/spice.js');
  const p=toWorld(harbourById.london.lon,harbourById.london.lat);
  assert.ok(shoreDist(p.x+55,p.z)>6, 'London review lookout is in water');
  const london=buildLondon(material).mesh, matavai=TOWNS.matavai(material,harbourById.matavai).mesh, clove=LIVE.clovetree({x:0,z:0},material).object;
  for(const [object,max] of [[london,340000],[matavai,70000],[clove,20000]]){
    let total=0;object.traverse(o=>{if(!o.geometry)return;total+=n(o.geometry);for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));o.geometry.dispose();});
    assert.ok(total>5000&&total<max,'scene triangles '+total);
  }
  material.dispose();
});

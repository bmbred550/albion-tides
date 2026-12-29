import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
const map=JSON.parse(fs.readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve:(name,at,next)=>map[name]?{url:new URL(map[name],new URL('../',import.meta.url)).href,format:'module',shortCircuit:true}:next(name,at)});
const {oakLayers}=await import('../js/gfx/oak.js');
test('layered oak: stable variants, real UV foliage, tapered wood and bounded LODs',()=>{
  let previous=Infinity;
  for(let lod=0;lod<4;lod++){
    const a=oakLayers(lod,19,7.1),b=oakLayers(lod,19,7.1),c=oakLayers(lod,23,7.1);
    assert.deepEqual(a.map(p=>p.material),['timber','leaf']);
    let total=0;
    for(let i=0;i<2;i++){
      const g=a[i].geometry;total+=g.index.count/3;
      for(const [name,attr] of Object.entries(g.attributes)){
        assert.ok(attr.array.every(Number.isFinite), name);
        assert.equal(attr.count,g.attributes.position.count);
        assert.deepEqual(attr.array,b[i].geometry.attributes[name].array);
      }
      assert.notDeepEqual(g.attributes.position.array,c[i].geometry.attributes.position.array);
      assert.ok(g.index.array.every(v=>v<g.attributes.position.count));
      g.computeBoundingBox();
      if(i===0) assert.ok(g.boundingBox.min.y>-.2&&g.boundingBox.min.y<.03&&g.boundingBox.max.y>4);
      else{
        assert.ok(Math.abs(g.boundingBox.max.y-7.1)<.001);
        assert.ok(g.boundingBox.min.y>1.3);
        assert.ok(g.boundingBox.max.x-g.boundingBox.min.x>4&&g.boundingBox.max.z-g.boundingBox.min.z>4);
        for(let j=0;j<g.attributes.uv.count;j++){
          assert.ok(g.attributes.uv.getX(j)>0&&g.attributes.uv.getX(j)<.5);
          assert.ok(g.attributes.uv.getY(j)>.5&&g.attributes.uv.getY(j)<1);
        }
      }
    }
    assert.ok(total<previous && total<=[2100,1588,680,290][lod], 'triangles: '+total);previous=total;
    for(const x of [...a,...b,...c])x.geometry.dispose();
  }
  assert.throws(()=>oakLayers(4),RangeError);
});
test('London actual placements stay within existing vegetation budget',async()=>{
  const {LONDON_PLAN}=await import('../js/city/town.js');
  const {cityPlant,cityPlantLevel}=await import('../js/gfx/vegetation.js');
  for(const high of [false,true]){
    const ctx={quality:{level:high?'high':'low'},art:{has:()=>false},signs:{uv:()=>[0,0,1,1]}};
    const {W}=LONDON_PLAN.build(ctx,high,null), cache=new Map();
    let total=0,count=0;
    for(const [kind,x,z] of W.trees){
      if(cityPlant('london',kind)!=='oak') continue;
      const lod=cityPlantLevel('london',x,z,high);
      if(!cache.has(lod)){
        const parts=oakLayers(lod);cache.set(lod,parts.reduce((n,p)=>n+p.geometry.index.count/3,0));
        for(const p of parts)p.geometry.dispose();
      }
      total+=cache.get(lod);count++;
    }
    assert.ok(count>0&&total<(high?18896:10044),'city oak triangles: '+total);
    console.log('London '+(high?'high':'light')+': '+count+' oaks, '+total+' triangles');
  }
});

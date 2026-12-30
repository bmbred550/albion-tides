import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
const map=JSON.parse(fs.readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve:(name,at,next)=>map[name]?{url:new URL(map[name],new URL('../',import.meta.url)).href,format:'module',shortCircuit:true}:next(name,at)});
const {Kit}=await import('../js/world/kit.js');
const {tudorExterior}=await import('../js/world/london-exteriors.js');
const {buildLondon}=await import('../js/world/towns.js');
const {loadCoast,shoreDist}=await import('../js/world/coast.js');
const {WORLDS}=await import('../js/core/geo.js');
const {MeshBasicMaterial}=await import('three');
const n=g=>g.attributes.position.count/3;
test('Tudor distant shell preserves the detailed silhouette at much lower cost',()=>{
 for(const front of [true,false]) {
  const a=new Kit(),b=new Kit();
  tudorExterior(a,4,5,3,'#e3cfaa','#885645',true,true,front);
  tudorExterior(b,4,5,3,'#e3cfaa','#885645',true,false,front);
  const A=a.geometry(),B=b.geometry();A.computeBoundingBox();B.computeBoundingBox();
  assert.ok(n(B)<n(A)*.4);
  assert.ok(Math.abs(A.boundingBox.max.y-B.boundingBox.max.y)<.2);
  assert.ok(Math.abs(A.boundingBox.max.x-B.boundingBox.max.x)<.2);
  assert.ok(A.attributes.position.array.every(Number.isFinite));A.dispose();B.dispose();
 }
});
test('London sailing mesh stays under 75k triangles; existing review water and bridge anchor remain',async()=>{
 await loadCoast(JSON.parse(fs.readFileSync('data/'+WORLDS.europe.coast)),'europe');
 const m=new MeshBasicMaterial();const l=buildLondon(m);assert.equal(l.bridgeX,996);assert.ok(shoreDist(l.center.x+55,l.center.z)>6);
 const count=n(l.mesh.geometry);assert.ok(count>10000&&count<75000,String(count));
 assert.ok(l.mesh.geometry.attributes.position.array.every(Number.isFinite));l.mesh.geometry.dispose();m.dispose();
});

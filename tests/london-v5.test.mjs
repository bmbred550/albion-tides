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

test('Tudor chimney is seated within both roof shapes, not above the slope',()=>{
 for(const front of [true,false])for(const w of [2,3.8,5]){
  const k=new Kit(),boxes=[],box=k.box.bind(k);k.box=(...args)=>{boxes.push(args);return box(...args);};
  tudorExterior(k,w,4,2.9,'#e3cfaa','#885645',true,true,front);
  const [x,y,z,ww,hh,dd]=boxes.find(b=>b[6]==='#885645'), W=w+.17,D=2.9+.17,rise=(front?W:D)*.64;
  const roofLow=4+rise*(1-(front?(Math.abs(x)+ww/2)/(W/2):(Math.abs(z)+dd/2)/(D/2)));
  assert.ok(y<roofLow,`chimney does not penetrate ${w}, gable ${front}`);
  assert.ok(y+hh>4+rise,'chimney extends above ridge');
 }
});
test('bridge arch visible surfaces face outwards and soffit faces water',async()=>{
 const {bridgeArch}=await import('../js/world/london-exteriors.js');
 const k=new Kit();bridgeArch(k,0,3.8,'#b3a992');
 const g=k.geometry(),nrm=g.attributes.normal.array;
 // Three quads per segment, each with six vertices and three components.
 for(let i=0;i<8;i++){const j=i*54;assert.ok(nrm[j]>.99);assert.ok(nrm[j+18]<-.99);assert.ok(nrm[j+37]<0);}
 g.dispose();
});

test('London review captains can save and reload without changing a regular voyage',async()=>{
 const {forgetful}=await import('../js/ui/review.js');
 const {rig,memStore}=await import('./helpers.mjs');
 const {SAVE_KEY,createGame}=await import('../js/game/game.js');
 const regular=memStore(),live=rig(3,{storage:regular});live.game.save();
 const original=regular.getItem(SAVE_KEY);assert.ok(original);
 const isolated=forgetful(),preview=rig(7,{storage:isolated});preview.game.state.player.gold+=1234;
 assert.ok(preview.game.save());assert.notEqual(isolated.getItem(SAVE_KEY),original);
 const restored=createGame({storage:isolated});assert.ok(restored.load());assert.equal(restored.state.player.gold,preview.game.state.player.gold);
 assert.equal(regular.getItem(SAVE_KEY),original);assert.equal(forgetful().getItem(SAVE_KEY),null);
});
test('London review lookout has a navigable route to the original dock',async()=>{
 const {loadWays}=await import('../js/world/ways.js');
 const {createHelm}=await import('../js/world/helm.js');
 const {toWorld,LONDON}=await import('../js/core/geo.js');
 const world=WORLDS.europe;
 await loadCoast(JSON.parse(fs.readFileSync('data/'+world.coast)),world.id);
 await loadWays(fs.readFileSync('data/'+world.ways),world.id);
 const m=new MeshBasicMaterial(),l=buildLondon(m),at={x:l.center.x+55,z:l.center.z};
 const dock=toWorld(LONDON.lon,LONDON.lat),way=createHelm([],world).to(dock.x,dock.z,at);
 assert.ok(way&&Number.isFinite(way.left(at.x,at.z)));assert.ok(Math.hypot(way.x-dock.x,way.z-dock.z)<LONDON.dockRadius);
 l.mesh.geometry.dispose();m.dispose();
});

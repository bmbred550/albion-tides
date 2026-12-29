import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { registerHooks } from 'node:module';
const out=path.resolve(process.argv[2]||'oak-review'); fs.mkdirSync(out,{recursive:true});
const map=JSON.parse(fs.readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve:(n,a,next)=>map[n]?{url:new URL(map[n],new URL('file://'+process.cwd()+'/')).href,format:'module',shortCircuit:true}:next(n,a)});
const {Batch}=await import('../../js/gfx/batch.js'),{LONDON_PLAN}=await import('../../js/city/town.js'),{openPack,readPack}=await import('../../js/city/pack.js');
const {plantGeometry}=await import('../../js/gfx/vegetation.js'),{oakLayers}=await import('../../js/gfx/oak.js');
const manifest=JSON.parse(fs.readFileSync('art/manifest.json','utf8'));
const pack=openPack(...LONDON_PLAN.pack.map(k=>{const b=zlib.gunzipSync(fs.readFileSync('art/'+manifest['kit-'+k]));return readPack(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))}));
const batch=new Batch(0); pack.put(batch,'tree-0');
const old=[...batch.bufs.values()].map(q=>({mat:q.mat,p:q.p,c:q.c,n:q.n,i:q.i,u:q.u}));
const part=(g,mat)=>({mat,p:Array.from(g.attributes.position.array),c:Array.from(g.attributes.color.array),n:Array.from(g.attributes.normal.array),i:g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i),u:g.attributes.uv?Array.from(g.attributes.uv.array):[]});
const v1=[part(plantGeometry('oak',1,19,7.1),'flat')];
const v2=oakLayers(1,19,7.1).map(({geometry,material})=>part(geometry,material));
for(let lod=0;lod<4;lod++){const parts=oakLayers(lod); console.log('lod',lod,parts.map(x=>[x.material,x.geometry.index.count/3]));}
console.log('old',old.map(p=>[p.mat,p.i.length/3]));fs.writeFileSync(path.join(out,'models.json'),JSON.stringify([old,v1,v2]));

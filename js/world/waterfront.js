/** V4 exteriors. Keep the low-cost local silhouettes until both downloads succeed.
 * Only waterfront ports request data. Identical buildings share their geometry. */
import * as THREE from 'three';
import { Kit } from './kit.js';
import { seaMaterial } from './shade.js';
import { waterfrontAssets, loadWaterfrontAssets } from './waterfront-assets.js';

const root = new URL('../../art/waterfronts/', import.meta.url);
let shared;
async function surface() {
  const atlas = await new THREE.TextureLoader().loadAsync(new URL('surfaces.webp', root).href);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.flipY = false;
  return seaMaterial(new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide}), {
    key:'v4-port', uniforms:{ uTiles:{value:atlas} },
    vHead:'attribute float layer; varying vec3 vTile;',
    vBegin:'vTile = vec3(uv, layer);',
    fHead:'uniform sampler2D uTiles; varying vec3 vTile;',
    fColor:`
      float tileId = floor(vTile.z + 0.5);
      vec2 tile = vec2(mod(tileId,4.0), floor(tileId/4.0));
      vec2 repeatUV = vec2(vTile.x, -vTile.y);
      vec2 st = (tile + mix(vec2(.005),vec2(.995),fract(repeatUV))) * .25;
      diffuseColor.rgb *= textureGrad(uTiles,st,dFdx(repeatUV)*.25,dFdy(repeatUV)*.25).rgb;`,
    fEmissive:'if (vTile.z > 10.5 && vTile.z < 13.5) totalEmissiveRadiance += uNight * vec3(.6,.32,.1);',
  });
}

async function models(packId) {
  const response = await fetch(new URL(packId + '.bin', root));
  if (!response.ok) throw Error(response.statusText);
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  let offset = 0;
  function read(Type, count) {
    const a = new Type(buffer, offset, count);
    offset += a.byteLength;
    return a;
  }
  function geometry() {
    const [n, count] = read(Uint32Array, 2);
    const g = new THREE.BufferGeometry();
    for (const [name, size] of [['position',3], ['uv',2]]) {
      const values = Float32Array.from(read(Int16Array, n*size), x => x/1024);
      g.setAttribute(name, new THREE.BufferAttribute(values, size));
    }
    g.setAttribute('normal', new THREE.BufferAttribute(read(Int8Array,n*3),3,true));
    const rgba = read(Uint8Array,n*4), tint = new Float32Array(n*3);
    const c = new THREE.Color();
    for (let i=0; i<n; i++) {
      const j = 4*i;
      c.setRGB(rgba[j]/255,rgba[j+1]/255,rgba[j+2]/255,THREE.SRGBColorSpace)
        .multiplyScalar(.45+.55*rgba[j+3]/255).toArray(tint,i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(tint,3));
    g.setAttribute('layer',new THREE.BufferAttribute(read(Uint8Array,n),1));
    g.setIndex(new THREE.BufferAttribute(read(Uint16Array,count),1));
    return g;
  }
  const designs = [];
  while (offset < buffer.byteLength) designs.push([geometry(),geometry()]);
  return designs;
}

// Capture the shore-following frame while the rest of the town is still being built.
export function frontage(k, index, scale, width, depth, fallback, { ground = false } = {}) {
  const { x, z, cs, sn } = k, y = ground ? k.y : Math.max(1.45, k.y);
  const simple = k.frontages ??= { kit:new Kit(), plots:[] };
  const angle = Math.atan2(sn,cs);
  simple.plots.push({x,y,z,angle,index,scale});
  fallback(simple.kit.at(x,y,z,angle));
  k.at(x,y,z,angle).box(0,ground ? -1.4 : -4,0,width,ground ? 1.4 : 4,depth,'#746354');
}

export function finishTown(k, material, port) {
  const mesh = new THREE.Mesh(k.geometry(),material);
  mesh.name = port;
  if (!k.frontages) return { mesh };
  const { kit, plots } = k.frontages;
  const fallback = new THREE.Mesh(kit.geometry(),material);
  mesh.add(fallback);
  if (typeof document === 'undefined' || typeof DecompressionStream === 'undefined') return { mesh };
  shared ??= surface().catch(e => { shared = null; throw e; });
  Promise.all([shared, Promise.resolve().then(() => loadWaterfrontAssets(waterfrontAssets(port), models))]).then(([mat, designs]) => {
    if (plots.some(p => !Number.isInteger(p.index) || p.index < 0 || p.index >= designs.length)) throw Error('Invalid frontage index');
    const row = new THREE.Group();
    row.name = 'waterfront-' + port;
    for (const p of plots) {
      const lod = new THREE.LOD();
      lod.position.set(p.x,p.y,p.z);
      lod.rotation.y = p.angle;
      lod.scale.setScalar(p.scale);
      const [near, far] = designs[p.index];
      lod.addLevel(new THREE.Mesh(near,mat),0);
      lod.addLevel(new THREE.Mesh(far,mat),105,.12);
      row.add(lod);
    }
    mesh.remove(fallback);
    fallback.geometry.dispose();
    mesh.add(row);
  }).catch(e => console.warn('Using simple waterfront at '+port,e));
  return { mesh };
}

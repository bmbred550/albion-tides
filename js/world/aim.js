/**
 * Aiming bands on the water: a fan on each broadside, from the hull to gun range. The rim shows the arc, the fill grows
 * while that side reloads, and the fan turns gold when an enemy stands inside it and the guns are ready.
 */
import * as THREE from 'three';
import { SKY_GLSL } from './shade.js';
import { WAVE_GLSL } from './waves.js';

export const ARC = 0.9; // half angle; the guns can be trained this far off the beam
export function createAim(scene, water) {
  const A = 18, R = 6, pos = [], ix = [];
  for (const s of [-1, 1]) { const o = pos.length / 3; for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) pos.push(s, i / A * 2 - 1, j / R); for (let j = 0; j < R; j++) for (let i = 0; i < A; i++) { const k = o + j * (A + 1) + i; ix.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const u = { ...water.uniforms, uAt: { value: new THREE.Vector3() }, uDim: { value: new THREE.Vector3(5, 34, ARC) }, uLoad: { value: new THREE.Vector2(1, 1) }, uHot: { value: new THREE.Vector2() }, uShow: { value: new THREE.Vector2() } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60,
    vertexShader: `uniform float uTime; uniform vec3 uAt; uniform vec3 uDim; varying vec3 vK; varying float vSide; ${WAVE_GLSL}
      void main(){ float a = uAt.z + position.x * 1.5708 + position.y * uDim.z; float r = mix(uDim.x, uDim.y, position.z); vK = vec3(position.y, position.z, r); vSide = position.x;
        vec3 w = vec3(uAt.x + sin(a) * r, 0.0, uAt.y - cos(a) * r); vec2 p = w.xz - uOrg; w += waveOffset(p, waveAmp(p, shoreAt(w.xz)), 0.0); w.y += 0.35; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `uniform vec2 uLoad; uniform vec2 uHot; uniform vec2 uShow; uniform vec3 uDim; varying vec3 vK; varying float vSide; ${SKY_GLSL}
      void main(){ bool st = vSide > 0.0; float load = st ? uLoad.y : uLoad.x, hot = st ? uHot.y : uHot.x, show = st ? uShow.y : uShow.x; if (show < 0.01) discard;
        float ed = (1.0 - abs(vK.x)) * uDim.z * vK.z, rim = max(smoothstep(1.1, 0.35, (1.0 - vK.y) * (uDim.y - uDim.x)), smoothstep(0.8, 0.2, ed) * smoothstep(0.1, 0.5, vK.y));
        float ready = step(0.999, load), fill = smoothstep(load, load - 0.03, vK.y), front = smoothstep(0.05, 0.0, abs(vK.y - load)) * (1.0 - ready);
        float beat = 0.8 + 0.2 * sin(uTime * 7.0);
        vec3 c = mix(vec3(0.93, 0.9, 0.78), vec3(1.0, 0.70, 0.16), max(hot * ready, 0.0)); if (ready < 0.5) c = vec3(0.95, 0.52, 0.34);
        float a = rim * mix(0.46, 0.95 * beat, hot * ready) + fill * (0.09 + 0.17 * vK.y) * mix(0.8, 2.0 * beat, hot * ready) + front * 0.5;
        gl_FragColor = vec4(c * (0.75 + 0.45 * (uAmb.g + uKeyCol.g * 0.25)), a * show);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 14; mesh.visible = false; scene.add(mesh);
  const show = u.uShow.value, hot = u.uHot.value, ease = (v, to, k) => v + (to - v) * k;
  return {
    mesh, uniforms: u,
    /** foe: { side: -1|1, inArc, inRange } or null */
    update(dt, pl, half, range, loadPort, loadStar, foe) {
      const k = 1 - Math.exp(-dt * 5), on = foe ? 1 : 0;
      show.x = ease(show.x, on * (foe?.side < 0 ? 1 : 0.35), k); show.y = ease(show.y, on * (foe?.side > 0 ? 1 : 0.35), k);
      const lit = foe && foe.inArc && foe.inRange ? 1 : 0; hot.x = ease(hot.x, foe?.side < 0 ? lit : 0, k * 1.6 > 1 ? 1 : k * 1.6); hot.y = ease(hot.y, foe?.side > 0 ? lit : 0, k * 1.6 > 1 ? 1 : k * 1.6);
      mesh.visible = show.x > 0.01 || show.y > 0.01; if (!mesh.visible) return;
      u.uAt.value.set(pl.x, pl.z, pl.heading); u.uDim.value.set(half * 0.75, range, ARC); u.uLoad.value.set(loadPort, loadStar);
    },
  };
}

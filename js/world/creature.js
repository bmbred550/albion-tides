/**
 * Room for lifelike animals. A file in the art slot `wild-<id>` (art/manifest.json) takes the place of the built-in shape.
 * docs/ART_BRIEF.md, "Wildlife", says how the file must be made: +Y up, nose or bill towards +Z, clips named swim, fly, sit or idle.
 *   slots of a built creature: { holder, own: [built-in meshes], size, axis: 'z' length | 'x' wingspan, foot, clip }
 * The game keeps its own paths and timing, so a model only has to look right and move its own body.
 */
import * as THREE from 'three';
import { seaMaterial } from './shade.js';

// Wet skin: the sky lies on it like a thin sheet, more towards the edges.
const WET = 'vec3 wN = normalize((vec4(normal, 0.0) * viewMatrix).xyz), wV = normalize(vToPoint), wR = reflect(wV, wN); float wF = 0.03 + 0.55 * pow(1.0 - max(0.0, -dot(wN, wV)), 4.0); totalEmissiveRadiance += wF * skyBase(vec3(wR.x, max(wR.y, 0.02), wR.z)) * mix(0.3, 1.0, smoothstep(-0.35, 0.2, wR.y)) * (1.0 - 0.6 * roughnessFactor);';
const box = new THREE.Box3(), size = new THREE.Vector3(), mid = new THREE.Vector3();
export function createCreatures(art) {
  const files = new Map(); let copyOf = null;
  async function load(id) {
    const m = await art.model(`wild-${id}`); if (!m) return null;
    copyOf ||= (await import('three/addons/utils/SkeletonUtils.js')).clone;
    m.traverse((o) => { o.userData.art = true; if (o.isMesh) { o.frustumCulled = false; for (const q of [].concat(o.material)) seaMaterial(q, { fEmissive: q.isMeshStandardMaterial ? WET : '', key: `wild${q.map ? 'm' : ''}${o.isSkinnedMesh ? 's' : ''}` }); } });
    m.updateMatrixWorld(true); box.setFromObject(m); box.getSize(size); box.getCenter(mid); return { m, clips: m.animations || [], x: size.x || 1, z: size.z || 1, cx: mid.x, cy: mid.y, cz: mid.z, low: box.min.y };
  }
  const clipOf = (f, names) => { for (const n of names) { const c = f.clips.find((q) => q.name.toLowerCase().includes(n)); if (c) return c; } return null; };
  function put(f, s, i) {
    const g = new THREE.Group(), m = copyOf(f.m); m.position.set(-f.cx, s.foot ? -f.low : -f.cy, -f.cz); g.add(m); g.scale.setScalar(s.size / f[s.axis || 'z']); g.userData.art = true;
    for (const o of s.own) o.visible = false; s.holder.add(g);
    const c = clipOf(f, s.clip || ['swim', 'idle']); if (!c) return null; const mixer = new THREE.AnimationMixer(m), a = mixer.clipAction(c); a.play(); a.time = (i * 0.37) % 1 * c.duration; mixer.timeScale = 0.92 + (i * 7 % 5) * 0.04; return mixer;
  }
  return {
    has: (id) => !!art?.has?.(`wild-${id}`),
    /** Dresses a built creature. Nothing happens when the file is missing or broken. */
    async dress(id, built) {
      if (!this.has(id) || !built.slots) return; if (!files.has(id)) files.set(id, load(id).catch((e) => { console.warn(`[art] could not use wild-${id}`, e); return null; }));
      const f = await files.get(id); if (!f || built.gone) return;
      built.slots.forEach((s, i) => { if (s.only && !clipOf(f, s.only)) { for (const o of s.own) o.visible = false; return; } const mx = put(f, s, i); if (mx) (built.mixers ||= []).push(mx); });
    },
  };
}

/** Fits delivered GLB models into the slots of the built-in art. */
import * as THREE from 'three';
const box = new THREE.Box3(), size = new THREE.Vector3(), mid = new THREE.Vector3();
function prepare(m, shadows) { m.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = shadows; if (o.material && 'metalness' in o.material) o.material.metalness = Math.min(o.material.metalness, 0.4); } if (o.isLight || o.isCamera) o.visible = false; }); }

/** Uniform scale so that the model fills w x d (and is not far taller than h); front face on the slot's front line. */
export function fitModel(m, w, d, h, shadows) {
  prepare(m, shadows); m.updateMatrixWorld(true); box.setFromObject(m); box.getSize(size); box.getCenter(mid);
  const s = Math.min(w / size.x, d / size.z, (h * 1.3) / size.y), g = new THREE.Group(), inner = new THREE.Group();
  m.position.sub(new THREE.Vector3(mid.x, box.min.y, mid.z)); inner.add(m); inner.scale.setScalar(s); inner.position.z = (d - size.z * s) / 2; g.add(inner); return g;
}

/** Like ctx.art.model, but keeps the animation clips, which live beside the scene in a GLB. */
export async function loadPerson(art, slot) {
  try { const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), g = await new GLTFLoader().loadAsync(art.url(slot)); g.scene.animations = g.animations; return g.scene; } catch (e) { console.warn(`[art] could not load ${slot}`, e); return null; }
}

/** The surface of a person, lit like everybody else in the street (people.js) and without the cost of a glossy one. */
function matt(o) { const q = o.material; if (!q.isMeshStandardMaterial) return; o.material = new THREE.MeshLambertMaterial({ map: q.map, normalMap: q.normalMap, normalScale: q.normalScale, alphaTest: q.alphaTest, side: q.side }); q.dispose(); }

/** A person from a GLB with optional clips named idle / walk / run / talk. Same interface as createCharacter. height null: the model is in metres and stands on its own zero. */
export function createActor(m, height, shadows) {
  prepare(m, shadows); let s = 1, mesh = null, head = null; const object = new THREE.Group(), inner = new THREE.Group();
  if (height) { m.updateMatrixWorld(true); box.setFromObject(m); box.getSize(size); box.getCenter(mid); s = height / size.y; m.position.sub(new THREE.Vector3(mid.x, box.min.y, mid.z)); } else m.traverse((o) => { if (o.isSkinnedMesh) { mesh = o; matt(o); o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7); } else if (o.isBone && o.name === 'head') head = o; });
  inner.add(m); inner.scale.setScalar(s); object.add(inner);
  const clips = m.animations || [], find = (...n) => clips.find((c) => n.some((q) => c.name.toLowerCase().includes(q))), mixer = clips.length ? new THREE.AnimationMixer(m) : null, act = {};
  if (mixer) { for (const [k, c] of [['idle', find('idle', 'stand')], ['walk', find('walk')], ['run', find('run', 'jog')], ['talk', find('talk')]]) if (c) { act[k] = mixer.clipAction(c); act[k].play(); act[k].setEffectiveWeight(k === 'idle' ? 1 : 0); } if (!act.idle && !act.walk && clips[0]) { act.idle = mixer.clipAction(clips[0]); act.idle.play(); } }
  let phase = 0, mv = 0, rn = 0, talkT = 0, tk = 0, yaw = 0; const up = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion(), rest = new THREE.Quaternion(), plain = head ? head.quaternion.clone() : null;
  const api = { object, mesh, look: {}, step: 0, clips: Object.keys(act), gesture(name, secs = 2) { talkT = secs; }, update(dt, { speed = 0, headTo = null } = {}) {
    const k = Math.min(1, dt * 9); mv += (Math.min(1, speed / 1.2) - mv) * k; rn += (THREE.MathUtils.clamp((speed - 5.5) / 1.8, 0, 1) - rn) * k; phase += dt * speed / (0.62 + speed * 0.2) * Math.PI; api.step = Math.floor(phase / Math.PI);
    if (mixer) { const r = act.run ? rn : 0; talkT -= dt; tk += ((act.talk && talkT > 0 ? 1 : 0) - tk) * Math.min(1, dt * 5); act.idle?.setEffectiveWeight((1 - mv) * (1 - tk)); act.talk?.setEffectiveWeight((1 - mv) * tk); act.walk?.setEffectiveWeight(mv * (1 - r)); act.run?.setEffectiveWeight(mv * r); if (act.walk) act.walk.timeScale = Math.max(0.5, speed / 2.2); if (act.run) act.run.timeScale = Math.max(0.6, speed / 6); if (head) head.quaternion.copy(plain); mixer.update(dt); if (head) plain.copy(head.quaternion); }
    // the head follows whoever comes near, on top of the clip
    if (head) { yaw += (THREE.MathUtils.clamp(headTo || 0, -1, 1) - yaw) * Math.min(1, dt * 4); if (Math.abs(yaw) > 0.01) { m.updateWorldMatrix(true, false); head.parent.updateWorldMatrix(true, false); head.parent.getWorldQuaternion(rest).premultiply(m.getWorldQuaternion(turn).invert()); head.quaternion.premultiply(turn.setFromAxisAngle(up.set(0, 1, 0).applyQuaternion(rest.invert()), yaw)); } }
    // models without clips still get a lively hop
    if (!act.walk) { inner.position.y = Math.abs(Math.sin(phase)) * 0.07 * mv; inner.rotation.z = Math.sin(phase) * 0.05 * mv; inner.rotation.x = 0.08 * mv; }
  } };
  api.update(0); return api;
}

/**
 * Swappable art. The game draws everything itself, then replaces any item whose
 * file is listed in art/manifest.json ({"slot-name": "file.png|webp|jpg|glb"}).
 * docs/ART_BRIEF.md lists every slot. Missing or broken files fall back silently.
 */
import * as THREE from 'three';

export async function loadArt() {
  let manifest = {};
  try { manifest = await (await fetch('./art/manifest.json')).json(); } catch { /* built-in art only */ }
  const texLoader = new THREE.TextureLoader();
  let gltf;
  return {
    has: (slot) => typeof manifest[slot] === 'string',
    /** URL for <img> use, or null. */
    url: (slot) => (manifest[slot] ? `./art/${manifest[slot]}` : null),
    /** Swaps material.map when a replacement texture exists. */
    applyTexture(material, slot, repeat) {
      if (!manifest[slot]) return;
      texLoader.load(`./art/${manifest[slot]}`, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = material.map?.anisotropy ?? 4; // as sharp as the tile it replaces, or ground seen aslant turns to a blur
        if (repeat) t.repeat.set(repeat[0], repeat[1]);
        material.map = t; material.needsUpdate = true;
      }, undefined, () => console.warn(`[art] could not load ${slot}`));
    },
    /** Resolves to a THREE.Group, or null when there is no replacement model. */
    async model(slot) {
      if (!manifest[slot]) return null;
      try {
        gltf ||= new (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader();
        const file = await gltf.loadAsync(`./art/${manifest[slot]}`);
        file.scene.animations = file.animations;
        return file.scene;
      } catch (e) { console.warn(`[art] could not load ${slot}`, e); return null; }
    },
  };
}

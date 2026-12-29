/** V5 pilot layer contract. The shell, construction and opening/roof assemblies
 * remain in the existing kit/recipe. This adds one visible, seeded surface wear
 * layer to those assemblies without new geometry, textures or draw calls. */
export const BUILDING_LAYERS = Object.freeze(['shape', 'construction', 'openings-roof', 'surface', 'weathering']);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const hash = (s) => { let n = 2166136261; for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return n >>> 0; };
export function buildingLayers({ culture, town, x, z, functionId = 'dwelling', condition }) {
  const id = [town, functionId, Math.round(x * 10), Math.round(z * 10)].join(':');
  const seed = hash(id), wear = condition === 'maintained' ? .26 : condition === 'worn' ? .82 : .28 + (seed % 101) / 100 * .48;
  return { version: 5, id, culture, function: functionId, seed, wear, layers: BUILDING_LAYERS };
}
/** Apply on a placement, not the source asset. Restore scope even on error.
 * Both packed and procedural geometry use the same final vertex colour path. */
export function withBuildingLayers(batch, recipe, draw) {
  const previous = batch.buildingWear;
  batch.buildingWear = { ...recipe, baseY: batch.m.elements[13] };
  try { return draw(); } finally { batch.buildingWear = previous; }
}
/** Multiplier in linear colour space. Darker damp ground courses, rain/shade
 * variation and muted exposed timber. No baked directional sun/shadows. */
export function weatherTint(layer, mat, x, y, z, normalY = 0) {
  if (!layer || !['plaster','lime','brick','stone','timber','beam','planks','roof','thatch','lead'].includes(mat)) return 1;
  const h = Math.max(0, y - layer.baseY), damp = Math.exp(-h * 1.65);
  // Low-frequency continuous variation avoids per-triangle random speckle.
  const wave = .5 + .5 * Math.sin(x * .44 + z * .32 + (layer.seed % 6283) / 1000);
  const masonry = ['plaster','lime','brick','stone'].includes(mat);
  const roof = ['roof','thatch','lead'].includes(mat);
  const amount = roof ? .12 + .14 * wave : masonry ? .05 + .12 * wave + .30 * damp * (1 - Math.abs(normalY)) : .07 + .13 * wave + .12 * damp;
  return clamp(1 - layer.wear * amount, .58, 1);
}

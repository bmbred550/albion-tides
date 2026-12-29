// Canonical V4 asset IDs, independent of the harbour using them.
// Existing packed pairs retain their original order. Never renumber IDs or
// reorder a released pack; add a new pack/version for incompatible changes.
const pack = (sourceStudy, culture, functionType, ids) => Object.freeze({
  sourceStudy, culture, functionType, sourceYear: 1650,
  historicalStatus: 'artistic-interpretation; further 1588 review required',
  assetIds: Object.freeze(ids),
});
export const WATERFRONT_PACKS = Object.freeze({
  venice: pack('Venice', 'venetian', 'palace', ['v4-venetian-01', 'v4-venetian-02', 'v4-venetian-03']),
  amsterdam: pack('Amsterdam', 'dutch', 'merchant-house', ['v4-dutch-01', 'v4-dutch-02', 'v4-dutch-03', 'v4-dutch-04']),
  sakai: pack('Japan', 'japanese', 'shop-house', ['v4-japanese-01', 'v4-japanese-02', 'v4-japanese-03', 'v4-japanese-04']),
  matavai: pack('Tahiti', 'tahitian', 'fare', ['v4-tahitian-01', 'v4-tahitian-02', 'v4-tahitian-03']),
});
export const WATERFRONT_ASSETS = Object.freeze(Object.fromEntries(
  Object.entries(WATERFRONT_PACKS).flatMap(([packId, p]) => p.assetIds.map((id, index) => [id, Object.freeze({
    id, packId, index, culture: p.culture, functionType: p.functionType,
    sourceStudy: p.sourceStudy, sourceYear: p.sourceYear, historicalStatus: p.historicalStatus,
    formatVersion: 1, levels: Object.freeze([0, 2]), atlas: 'surfaces.webp',
  })]))
));

// A harbour's frontage slots select stable asset IDs, not binary filenames.
// New city configs may reference a subset of another pack or mix approved packs.
// Existing order preserves every original frontage placement.
export const WATERFRONT_CITIES = Object.freeze({
  venice: WATERFRONT_PACKS.venice.assetIds,
  amsterdam: WATERFRONT_PACKS.amsterdam.assetIds,
  sakai: WATERFRONT_PACKS.sakai.assetIds,
  // A deliberately smaller 1588 study frontage; no additional binary.
  nagasaki: Object.freeze(['v4-japanese-03', 'v4-japanese-01', 'v4-japanese-04']),
  matavai: WATERFRONT_PACKS.matavai.assetIds,
});

export function waterfrontAssets(city) {
  if (!Object.hasOwn(WATERFRONT_CITIES, city)) throw Error('Unknown waterfront city: ' + city);
  return WATERFRONT_CITIES[city];
}

// A load is scoped to one town: no global geometry cache that could retain
// distant ports or share disposed geometries across scenes. One load per pack
// even when several slots reference that pack or the same model.
export async function loadWaterfrontAssets(ids, loadPack) {
  const refs = ids.map(id => {
    if (!Object.hasOwn(WATERFRONT_ASSETS, id)) throw Error('Unknown waterfront asset: ' + id);
    return WATERFRONT_ASSETS[id];
  });
  const packs = new Map();
  for (const { packId } of refs) if (!packs.has(packId)) {
    packs.set(packId, Promise.resolve().then(() => loadPack(packId)).then(designs => {
      if (designs.length !== WATERFRONT_PACKS[packId].assetIds.length) throw Error('Wrong design count in ' + packId);
      return designs;
    }));
  }
  await Promise.all(packs.values());
  return Promise.all(refs.map(async ({ packId, index }) => (await packs.get(packId))[index]));
}

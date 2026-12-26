/**
 * What the seas beyond the first chart look like from the ship. One file each, in the form of ./north.js:
 *   RULE, HIT, BUILD, LIVE: models for finds, as in ../sights.js    TOWNS: { harbour id: (material, harbour) => { mesh } }, the towns seen from the sea
 *   RELICS: { shore: { model: distance }, build: { model: (spot, material, player) => ... } }, as in ../relics.js    OPEN: models round which the cliffs open
 *   CUE: how a model shows itself from afar (../sea.js)
 *   WILD: { model: (spot, material) => { object, update } }, animals of that sea, as in ../wildlife.js    WILD_WATER: { model: least distance from the shore }
 */
import { buildLondon } from '../towns.js';
import { buildAmsterdam } from '../amsterdam.js';
import { buildSantiago } from '../santiago.js';
import * as north from './north.js';
import * as baltic from './baltic.js';
import * as med from './med.js';
import * as iberia from './iberia.js';
import * as black from './black.js';
import * as indies from './indies.js';
import * as africa from './africa.js';
import * as zanj from './zanj.js';
import * as india from './india.js';
import * as spice from './spice.js';
import * as cathay from './cathay.js';
import * as norumbega from './norumbega.js';
import * as peru from './peru.js';
import * as oceania from './oceania.js';
import * as rivers from './rivers.js';

const LOOKS = [north, baltic, med, black, iberia, indies, africa, zanj, india, spice, cathay, norumbega, peru, oceania, rivers], merge = (k) => Object.assign({}, ...LOOKS.map((m) => m[k] || {}));
export const SEA_RULE = merge('RULE'), SEA_HIT = merge('HIT'), SEA_BUILD = merge('BUILD'), SEA_LIVE = merge('LIVE'), SEA_CUE = merge('CUE'), SEA_WILD = merge('WILD'), SEA_WILD_WATER = merge('WILD_WATER');
/** Models that must stand low by the water: the cliffs open round them. */
export const SEA_OPEN = LOOKS.flatMap((m) => m.OPEN || []);
export const SEA_RELICS = { shore: Object.assign({}, ...LOOKS.map((m) => m.RELICS?.shore)), build: Object.assign({}, ...LOOKS.map((m) => m.RELICS?.build)) };
export const TOWN_VIEWS = { london: buildLondon, amsterdam: buildAmsterdam, santiago: buildSantiago, ...merge('TOWNS') };

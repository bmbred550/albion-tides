/**
 * What the seas beyond the first chart look like from the ship. One file each, in the form of ./north.js:
 *   RULE, HIT, BUILD, LIVE: models for finds, as in ../sights.js    TOWNS: { harbour id: (material, harbour) => { mesh } }, the towns seen from the sea
 *   RELICS: { shore: { model: distance }, build: { model: (spot, material, player) => ... } }, as in ../relics.js    CUE: how a model shows itself from afar (../sea.js)
 */
import { buildLondon } from '../towns.js';
import { buildAmsterdam } from '../amsterdam.js';
import { buildSantiago } from '../santiago.js';
import * as north from './north.js';
import * as med from './med.js';

const LOOKS = [north, med], merge = (k) => Object.assign({}, ...LOOKS.map((m) => m[k] || {}));
export const SEA_RULE = merge('RULE'), SEA_HIT = merge('HIT'), SEA_BUILD = merge('BUILD'), SEA_LIVE = merge('LIVE'), SEA_CUE = merge('CUE');
export const SEA_RELICS = { shore: Object.assign({}, ...LOOKS.map((m) => m.RELICS?.shore)), build: Object.assign({}, ...LOOKS.map((m) => m.RELICS?.build)) };
/** Animals: WILD: { model: (spot, material, seed) => ({ object, update }) }, WILD_WATER: { model: the least water under them }, as in ../wildlife.js. */
export const SEA_WILD = merge('WILD'), SEA_WILD_WATER = merge('WILD_WATER');
export const TOWN_VIEWS = { london: buildLondon, amsterdam: buildAmsterdam, santiago: buildSantiago, ...merge('TOWNS') };

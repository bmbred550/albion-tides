/**
 * English oak, Quercus robur: a grown tree that stands alone, in midsummer leaf. Sizes are shares of its height.
 * From photographs (see docs/VEGETATION.md): a short bole that soon divides into several winding limbs, the lowest reaching out almost level and sagging at the end;
 * a crown wider than high, of many separate tufts with dark between them; a spreading, buttressed foot.
 */
import { grow } from './flora.js';

export const OAK = Object.freeze({
  species: 'oak', botanical: 'Quercus robur', height: 7.1,
  crown: { base: .265, spread: .485, widest: .34, skirt: .74, dome: 2.2, uneven: .13, heart: .56, boughs: 125, bough: .082, apart: .58 },
  trunk: { limbs: 11, fork: .225, leader: .48, girth: .039, lean: .019, flare: .95, roots: 7, burrs: 5 },
  limbs: { step: .019, marks: 17, reach: .023, inertia: .55, gnarl: .20, wander: .0065, sag: .10, pipe: 2.25, slim: 1.22, thin: .0006 },
  shoots: { wood: .0040, tip: 4, along: .75, size: .056, rise: .20, dense: .50 },
  bark: { wide: .75, long: 1.3 },
  leaf: { tint: [1.46, 1.26, 1.18], deep: .42, open: 1.4, vary: .13, lean: .55 },
});
const GROWN = new Map();
export function oak(seed = 19) { if (!GROWN.has(seed)) GROWN.set(seed, grow(OAK, seed)); return GROWN.get(seed); }

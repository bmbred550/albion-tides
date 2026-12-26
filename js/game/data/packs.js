/**
 * The seas beyond the first chart, one file each in ./seas. A pack is plain data and holds everything that is said and found on its
 * chart; the shared lists (REGIONS, SIGHTS, NAMES, GOODS and so on) read every pack from here. To add a sea: write ./seas/<id>.js in the
 * form of ./seas/north.js, add it to PACKS, and add its chart to CHARTS in js/core/geo.js. docs/ADDING_CONTENT.md has the whole list.
 * A pack must not import the shared data files, because they import it.
 */
import { NORTH } from './seas/north.js';
import { BALTIC } from './seas/baltic.js';
import { MED } from './seas/med.js';
import { IBERIA } from './seas/iberia.js';
import { BLACK } from './seas/black.js';
import { INDIES } from './seas/indies.js';
import { AFRICA } from './seas/africa.js';
import { ZANJ } from './seas/zanj.js';
import { SPICE } from './seas/spice.js';
import { INDIA } from './seas/india.js';
import { CATHAY } from './seas/cathay.js';
import { NORUMBEGA } from './seas/norumbega.js';
import { PERU } from './seas/peru.js';
import { OCEANIA } from './seas/oceania.js';
import { ANTARCTICA } from './seas/antarctica.js';
import { ON_RIVERS } from './seas/rivers.js';

export const PACKS = [NORTH, BALTIC, MED, IBERIA, BLACK, INDIES, AFRICA, ZANJ, INDIA, SPICE, CATHAY, NORUMBEGA, PERU, OCEANIA, ANTARCTICA];
// what lies along the great rivers belongs to the chart that the river runs through
for (const p of PACKS) for (const [k, v] of Object.entries(ON_RIVERS[p.chart] || {})) p[k] = Array.isArray(v) ? [...(p[k] || []), ...v] : { ...p[k], ...v };
/** One list out of all packs: all('sights'). */
export const all = (key) => PACKS.flatMap((p) => p[key] || []);
/** One object out of all packs: merged('names'). */
export const merged = (key) => Object.assign({}, ...PACKS.map((p) => p[key] || {}));
/** The pack of a chart, or null. */
export const packOf = (chart) => PACKS.find((p) => p.chart === chart) || null;

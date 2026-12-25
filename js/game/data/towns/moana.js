/** What the towns of Oceania have in common: the looks of the people. The small games in their yards come from ./east.js. Not a town itself. */
import { L } from './look.js';
const plain = { hairStyle: 'long', hatStyle: 'none', beard: 'none', ruff: false, tunic: true, hair: 0x14100e };
/** People of the Marianas and the Carolines. */
export const chamoru = (o) => L({ ...plain, skin: 0x9a6640, coat: 0xd8c49a, trim: 0xf4efe0, hose: 0x9a6640, hairStyle: 'bun', ...o });
/** People of Polynesia: bark cloth, and flowers where one can put them. */
export const moana = (o) => L({ ...plain, skin: 0x9c643e, coat: 0xe8d8b0, trim: 0x7a3a24, hose: 0x9c643e, ...o });
/** People of the south coast of New Guinea. */
export const papua = (o) => L({ ...plain, skin: 0x5f3a26, coat: 0xc9a45c, trim: 0xb5402f, hose: 0x5f3a26, hairStyle: 'short', ...o });

/** What the towns of North and South America have in common: the looks of the people. The small games in their yards come from ./east.js. Not a town itself. */
import { L } from './look.js';
const plain = { hairStyle: 'long', hatStyle: 'none', beard: 'none', ruff: false, tunic: true, hair: 0x14100e };
/** People of the northern woods and of the sand banks of Virginia. */
export const woods = (o) => L({ ...plain, skin: 0xb57d54, coat: 0xb08a5c, trim: 0xf0e6cc, hose: 0x9a7448, ...o });
/** People of New Spain, of the Andes, and of the coast of Brazil. */
export const mexica = (o) => L({ ...plain, skin: 0xb0764c, coat: 0xf4efe0, trim: 0xb5402f, hose: 0xf4efe0, hairStyle: 'short', ...o });
export const andean = (o) => L({ ...plain, skin: 0xa86e48, coat: 0xa83a32, trim: 0xe8b84a, hose: 0x4a3a34, hairStyle: 'bun', ...o });
export const tupi = (o) => L({ ...plain, skin: 0xb0744a, coat: 0xe8dcc0, trim: 0xc8402c, hose: 0xb0744a, ...o });
/** People from Spain and Portugal, and people from Africa, who live here now. */
export const iberian = (o) => L({ skin: 0xcf9c74, hair: 0x2b1e16, beard: 'short', coat: 0x3a3436, trim: 0xf4efe0, hose: 0x3a322c, hatStyle: 'brim', hat: 0x2b2622, ruff: true, ...o });
export const african = (o) => L({ ...plain, skin: 0x55341f, hairStyle: 'short', coat: 0xf0e8d4, trim: 0xe0a62e, hose: 0xe0d4b8, ...o });
export const fisherman = (o) => L({ skin: 0xe0ac84, hair: 0x8a5a34, beard: 'full', coat: 0x4a5a64, trim: 0xe8dcc0, hose: 0x5a4a3a, hatStyle: 'cap', hat: 0x9a3a2c, ...o });

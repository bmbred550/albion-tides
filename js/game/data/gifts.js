/**
 * Things that cannot be bought: people in the towns beyond the first chart give them, once (G.giveGift). They are kept with the tools and
 * help in the same way. In a pack: gifts: { id: { name, icon, text, dice?, at?, fx?, opens?, saves? } }
 *   dice, at, fx: as for a tool in workshop.js. opens: a word on what else it is good for. needs: { gift: ['id'] } asks for one.
 *   saves: said at the edge of death. The captain gets up again, once, and the gift is gone.
 */
import { merged } from './packs.js';
export const GIFTS = merged('gifts');

/**
 * The great rivers (js/core/rivers.js) and what they do to a voyage: sweet water for the casks, calm for a small ship, and a line in the log for whoever comes to the end of one.
 * The current itself pushes the ship in js/world/sea.js. No DOM. state.rivers = { id: day on which she came to the head of it }.
 * None of it is explained to the player: the rivers are there to be found out.
 */
import { HEADS, RIVERS, currentAt, riverAt } from '../core/rivers.js';
import { monthOf } from './calendar.js';
import { TUNE } from './data/tuning.js';

const N = TUNE.rivers;
export function repairRivers(s) { for (const id of Object.keys(s.rivers)) if (!HEADS.includes(id) || !Number.isFinite(s.rivers[id])) delete s.rivers[id]; }

export function installRivers(G) {
  G.public.push('currentHere');
  const S = () => G.state;
  /** The current at a place today, { x, z } in world units a second, or null. */
  G.currentHere = (x, z) => currentAt(x, z, monthOf(S().day));
  /** Called while she sails. Gives the river that she is on, or null. */
  G.onRiver = () => {
    const s = S(), sh = s.ship, r = riverAt(s.pos.x, s.pos.z), id = r?.id || null, was = G.rt.river; G.rt.river = id;
    if (!r) return null; if (id !== was && was !== undefined && G.rt.riverTold !== id) { G.rt.riverTold = id; G.toast(RIVERS[id].name, 'place'); }
    if (r.s > N.sweet && sh.water / G.dailyUse() < N.low) { const more = Math.min(Math.max(0, G.cargoFree()), Math.ceil(G.dailyUse() * N.days - sh.water)); if (more >= 1) { sh.water += more; G.toast('The cook lets down a bucket, and tastes it, and lets down the casks as well.', 'good'); G.sfx('splash'); } }
    if (r.left < N.head && RIVERS[id].head && s.rivers[id] == null) {
      s.rivers[id] = Math.floor(s.day); G.addFame(N.fame); G.addXp('adventure', N.xp); G.toast(RIVERS[id].head, 'place'); G.sfx('bell'); G.log(`Sailed up ${RIVERS[id].name.replace(/^The /, 'the ')} as far as a ship can go.`, 'fame'); G.autosave();
    }
    return r;
  };
}

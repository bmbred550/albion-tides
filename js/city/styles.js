/**
 * Houses of the city styles made in Blender (tools/blender/town_styles.py): 'dutch', 'hanse' and 'spanish', each a kit of its own (`<style>-houses`).
 * A town that names the kit in its `pack` gets them in its rows; without the kit, or for a style that it lacks, the house is built by code as before.
 */
import { quietly } from './pack.js';
import { wall, windowAt, lantern, awning, goods } from './kit.js';

const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), FRAME = { dutch: '#efe6d2', hanse: '#e6d8ba', spanish: '#8a6a44' };
const STOREYS = { dutch: (n) => Math.min(3, n), hanse: (n) => (n > 2 ? 4 : 3), spanish: (n) => Math.min(3, n) };
const CLOTH = [['#b5402f', '#f3e2bd'], ['#2f6070', '#efe0bb'], ['#c98a2c', '#f6ead0']];

/**
 * o: { w, d, floors, sides, shop, stoop (a terrace before the door) }. code() builds the house without a model and returns { dx: x of its door, c: colour of the walls, roof, shop };
 * it always runs, so that walls to bump into and the dice of the town stay the same. The model is turned so that its door is on the same side.
 */
export function styled(W, style, o, code) {
  const { pack, b, r } = W, all = pack ? pack.names.filter((n) => pack.of(n).kind === style) : []; if (!all.length) return code();
  const lamps = W.lamps.length, smokes = W.smokes.length, at = quietly(W, code), lit = W.lamps.splice(lamps), smoking = W.smokes.splice(smokes).length, [X, , Z] = W.world(0, 0, 0); let die = (Math.abs(Math.sin(X * 12.9898 + Z * 78.233) * 43758.5453) % 1) * 2147483646 + 1 | 0;
  const own = () => (die = (die * 16807) % 2147483647) / 2147483647, { w, d } = o, n = STOREYS[style](o.floors);   // dice of its own: the same house in the same place
  const cost = (m) => Math.abs(Math.log(w / m.w)) * 4 + (m.floors === n ? 0 : 1) + (!!m.terrace === !!o.stoop ? 0 : 5) + own() * 0.5, m = all.map((k) => [cost(pack.of(k)), k]).sort((p, q) => p[0] - q[0])[0][1], M = pack.of(m);
  const mx = (M.doorX * at.dx < 0 ? -1 : 1) * w / M.w, f = d / 2; pack.put(b, m, { sx: Math.abs(mx), sz: d / M.d, mirror: mx < 0, tint: { brick: lin(at.c), lime: lin(at.c), roof: lin(at.roof) } });
  if (M.terrace) W.solid(0, f + M.terrace / 2, w, M.terrace, 0.9);
  W.r = own; try {
    if (lit.length) b.at(0, 0, f, 0, () => lantern(W, M.lamp[0] * mx, M.lamp[1], M.lamp[2], true)); W.lamps.push(...lit.slice(1)); if (smoking && M.smoke) W.smoke(M.smoke[0] * mx, M.smoke[1], M.smoke[2] * d / M.d);
    if (at.shop) b.at(0, 0, f, 0, () => { const x = (Math.sign(at.dx) || 1) * -1.15, q = w - 2.7; b.box('planks', x, 0.85, 0.45, q, 0.09, 0.8, '#c49a68', { skip: '', turn: true }); for (const e of [-1, 1]) b.box('timber', x + e * (q / 2 - 0.1), 0, 0.75, 0.1, 0.85, 0.1, '#7a6650'); goods(W, x, 0.94, 0.45, q - 0.2, 0.5, 5); awning(b, x, 3, 0.1, q + 0.3, 1.25, 0.6, CLOTH[own() * 3 | 0]); });
    for (const s of o.sides || '') wall(b, s, w, d, (q) => { for (let y = 1.3; y < M.wall - 2 && y < 9; y += 2.9) for (const x of [-q * 0.26, q * 0.18]) if (own() < 0.7) windowAt(W, x, y, 0.85, 1.3, { frame: FRAME[style] }); });
  } finally { W.r = r; }
  return at;
}

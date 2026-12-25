/**
 * What the villages of Oceania are built of: canoes with an outrigger or with two hulls, oval houses that are open all round, grass houses,
 * houses on latte stones, houses with a carved gable and stores on legs, platforms of stone, palisades, and wooden people who look out to sea.
 */
import { wall, hipRoof, gableRoof, mul } from './kit.js';
import { TREES } from './caribbean.js';
import { THATCH, fire, jar, mat, pick, shade, stool } from './guinea.js';

export const POLE = '#7a5a3a', P2 = Math.PI / 2, DARK = '#1d120d', BASALT = '#5c5854', CORALSTONE = '#d8cfb8', RED = '#a83a2a';

/** A long narrow hull, sharp at both ends. */
export function hull(W, l, c = '#8a5a36', { high = 0.5, w = l * 0.07, h = 0.85, stern = high } = {}) {
  const { b } = W, n = 10, P = (t, e, k) => { const s = t * 2 - 1, q = Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 3)), up = Math.abs(s) ** 3 * (s > 0 ? high : stern); return [e * (w / 2 * q * [0.25, 0.85, 1][k] + 0.03), [0, 0.45, 1][k] * h + up, s * l / 2]; };
  for (let i = 0; i < n; i++) for (const e of [-1, 1]) for (let k = 0; k < 2; k++) { const Q = [P(i / n, e, k), P((i + 1) / n, e, k), P((i + 1) / n, e, k + 1), P(i / n, e, k + 1)]; b.quad('planks', ...(e > 0 ? [...Q].reverse() : Q), mul(c, 0.7 + k * 0.2), mul(c, 0.9 + k * 0.25)); b.quad('planks', ...(e > 0 ? Q : [...Q].reverse()), mul(c, 0.4)); }
  for (let i = 1; i < 6; i++) b.box('planks', 0, h * 0.86, -l * 0.33 + i * l * 0.11, w * 0.96, 0.06, 0.22, mul(c, 1.15), { skip: '' });
}
/** A sail like a crab's claw, its point at the foot. */
export function clawSail(W, x, y, z, h, c = '#e8d3a0', turn = 0) {
  const { b } = W; b.at(x, y, z, turn, () => { const n = 7, A = (t) => [0, t * h, -t * h * 0.1 - Math.sin(t * 3.1) * h * 0.08], B = (t) => [0.02, t * h * 0.9 - Math.sin(t * 3.1) * h * 0.08, t * h * 0.52]; for (let i = 0; i < n; i++) { const Q = [A(i / n), B(i / n), B((i + 1) / n), A((i + 1) / n)]; b.quad('cloth', ...Q, mul(c, i % 2 ? 0.94 : 1.04)); b.quad('cloth', ...Q.reverse(), mul(c, 0.8)); b.pole('timber', A(i / n), A((i + 1) / n), 0.07, 0.07, 5, POLE); b.pole('timber', B(i / n), B((i + 1) / n), 0.06, 0.06, 5, POLE); } });
}
/** An outrigger canoe. */
export function vaka(W, l, { c = '#8a5a36', sail = 0, side = 1, solid = true, ...o } = {}) {
  const { b } = W, w = l * 0.07; hull(W, l, c, o); for (const z of [-l * 0.2, l * 0.2]) b.pole('timber', [-w * 0.6 * side, 0.92, z], [(w + l * 0.16) * side, 0.5, z], 0.06, 0.05, 5, POLE); b.pole('timber', [(w + l * 0.16) * side, 0.28, -l * 0.3], [(w + l * 0.16) * side, 0.34, l * 0.3], 0.13, 0.1, 6, mul(c, 1.2)); if (sail) { b.pole('timber', [0, 0.6, 0.3], [0, sail * 0.8, 0], 0.09, 0.07, 6, POLE); clawSail(W, 0.05, 0.9, -l * 0.24, sail); } if (solid) W.solid(l * 0.08 * side, 0, l * 0.26, l, 1.2);
}
/** Two hulls with a deck across them, and a hut on it. */
export function tongiaki(W, l, { c = '#8a5a36', sail = 0, hut = true, high = 1, solid = true } = {}) {
  const { b } = W, g = l * 0.13; for (const e of [-1, 1]) b.at(e * g, 0, 0, 0, () => hull(W, l * (e > 0 ? 1 : 0.94), c, { high })); b.box('planks', 0, 0.98, 0, g * 2.7, 0.12, l * 0.5, '#c49a68', { skip: '', turn: true });
  if (hut) b.at(0, 1.1, -l * 0.1, 0, () => { b.box('thatch', 0, 0, 0, g * 1.5, 1.1, l * 0.16, '#c9ae76'); hipRoof(W, g * 1.5, l * 0.16, 1.1, 0.7, { mat: 'thatch', c: THATCH[0], eave: 0.25 }); }); if (sail) { b.pole('timber', [0, 1, l * 0.12], [0, 1 + sail * 0.86, 0], 0.13, 0.09, 6, POLE); clawSail(W, 0.08, 1.1, -l * 0.16, sail); } if (solid) W.solid(0, 0, g * 3, l, 1.6);
}
/** An oval house: posts, no walls, and a roof with round ends. */
export function fale(W, S, o) {
  const { b, r, high } = W, { w, d, h = 2.5 } = o, R = d / 2, sx = w / d, n = high ? 22 : 14, c = pick(r, THATCH); b.lathe('stone', 0, -0.05, 0, [[R * 1.02, 0], [R * 0.98, 0.26, S.trim]], n, mul(S.trim, 0.8), { sx }); b.lathe('cloth', 0, 0.23, 0, [[R * 0.9, 0]], n, '#d9c08a', { sx });
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.283; b.cyl('timber', Math.sin(a) * R * 0.94 * sx, 0.2, Math.cos(a) * R * 0.94, 0.12, 0.1, h, 5, POLE); } if (o.blinds) for (let i = 0; i < n; i++) { const a = i / n * 6.283, e = (i + 1) / n * 6.283; if (Math.cos((a + e) / 2) > 0.45) continue; const p = (q, y) => [Math.sin(q) * R * 0.92 * sx, y, Math.cos(q) * R * 0.92], Q = [p(a, 0.25), p(e, 0.25), p(e, h), p(a, h)]; b.quad('thatch', ...Q, '#a98a58', '#cdb27a'); b.quad('thatch', ...Q.reverse(), '#4a3826'); }
  b.lathe('thatch', 0, h, 0, [[R * 1.16, -0.35, mul(c, 0.7)], [R * 0.96, 0.75, mul(c, 0.9)], [R * 0.6, d * 0.32, c], [R * 0.14, d * 0.46, mul(c, 1.08)]], n, c, { sx }); b.lathe('thatch', 0, h - 0.36, 0, [[0.2, 0], [R * 1.16, 0.02]], n, '#3b2a1a', { sx, cap: false });
  b.lathe('timber', 0, h + d * 0.46, 0, [[R * 0.17, -0.08], [R * 0.12, 0.2], [0.02, 0.3]], n, POLE, { sx }); if (o.collide !== false && !o.open) W.solid(0, 0, w * 0.86, d * 0.86, 4, 0.3);
}
/** A house of grass whose roof comes nearly to the ground. */
export function hale(W, S, o) {
  const { b, r } = W, w = o.w - 0.6, d = o.d - 0.4, h = 1.1, c = pick(r, ['#d8c088', '#c9ae76', '#b8a066']); b.box('stone', 0, 0, 0, w + 1, 0.22, d + 1, BASALT); for (const s of 'fbrl') wall(b, s, w, d, (q) => b.box('thatch', 0, 0.2, 0, q, h, 0.14, mul(c, 0.8), { skip: 'd' }));
  gableRoof(W, w, d, h, d * 0.78, { mat: 'thatch', c, over: 0.25, eave: 0.35, sag: 0.05, barge: POLE, gable: (gw, gh) => b.tri('thatch', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], mul(c, 0.86)) }); wall(b, 'f', w, d, () => { b.quad('flat', [-0.5, 0.2, 0.42], [0.5, 0.2, 0.42], [0.42, 1.5, 0.1], [-0.42, 1.5, 0.1], DARK, '#33221a'); for (const e of [-1, 1]) b.box('timber', e * 0.62, 0.2, 0.36, 0.14, 1.35, 0.14, POLE, { skip: '' }); b.box('timber', 0, 1.5, 0.34, 1.5, 0.14, 0.2, POLE, { skip: '' }); }); if (o.collide !== false) W.solid(0, 0, w, d, 4, 0.4);
}
/** A pillar of stone with half a ball on it. */
export function latteStone(b, x, z, h = 1.7, r = Math.random) { b.lathe('stone', x, 0, z, [[h * 0.3, 0, '#b8ab90'], [h * 0.19, h, '#e6dcc4']], 5, '#d8ccb0', { flat: true }); b.lathe('stone', x, h, z, [[h * 0.16, 0, '#b0a488'], [h * 0.36, h * 0.2, '#d8ccb0'], [h * 0.4, h * 0.42, '#f3ead2']], 9, '#e6dcc4'); }
/** A house on two rows of latte stones. */
export function latteHouse(W, S, o) {
  const { b, r } = W, { w, d, h = 1.7 } = o, n = o.pairs || 4, y = h * 1.42, c = pick(r, THATCH); for (let i = 0; i < n; i++) for (const e of [-1, 1]) latteStone(b, -w / 2 + 0.7 + i * (w - 1.4) / (n - 1), e * (d / 2 - 0.8), h); b.box('planks', 0, y, 0, w, 0.2, d, '#a8784c', { skip: '', turn: true });
  b.at(0, y + 0.2, 0, 0, () => gableRoof(W, w, d - 0.6, 0.15, d * 0.92, { mat: 'thatch', c, over: 0.8, eave: 0.6, sag: 0.4, barge: POLE, gable: (gw, gh) => { b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#bd9a5e'); b.quad('flat', [-0.45, 0, 0.05], [0.45, 0, 0.05], [0.4, 1.5, 0.05], [-0.4, 1.5, 0.05], DARK); } }));
  for (let i = 0; i < 7; i++) b.box('timber', w * 0.28, i * y / 7, d / 2 + 1.5 - i * 0.18, 0.9, 0.09, 0.2, POLE, { skip: '' }); if (o.collide !== false) W.solid(0, 0, w, d, 5, 0.3);
}
/** A house of the Māori: low, a porch, and carved boards on the gable. kind 'store' stands on legs. */
export function whare(W, S, o) {
  const { b, r } = W, w = Math.min(o.w, o.wide || 5.2), d = o.d - 0.6, store = o.kind2 === 'store', y = store ? 1.7 : 0, h = store ? 1.1 : 1.35, rh = w * 0.4, c = pick(r, ['#c9ae76', '#b8a066', '#a8935c']), red = o.red ?? r() < 0.45, bc = red ? RED : POLE;
  if (store) { for (const x of [-1, 1]) for (const z of [-1, 1]) { b.cyl('timber', x * w * 0.36, 0, z * d * 0.36, 0.15, 0.12, y, 6, POLE); b.lathe('timber', x * w * 0.36, y - 0.4, z * d * 0.36, [[0.14, 0], [0.36, 0.08], [0.14, 0.2]], 8, RED); } b.box('planks', 0, y - 0.1, 0, w + 0.3, 0.16, d + 0.3, '#8a6440', { skip: '' }); }
  b.at(0, y, 0, 0, () => {
    for (const s of 'brl') wall(b, s, w, d, (q) => { b.box('thatch', 0, 0, 0, q, h, 0.16, c, { skip: 'd' }); for (let i = 0; i <= Math.round(q / 1.2); i++) b.box('timber', -q / 2 + q * i / Math.round(q / 1.2), 0, 0.1, 0.12, h, 0.06, bc, { skip: 'b' }); }); const f = d / 2 - (store ? 0.3 : 1.3);
    b.quad('thatch', [-w / 2, 0, f], [w / 2, 0, f], [w / 2, h, f], [-w / 2, h, f], '#a8935c', '#c9ae76'); b.tri('thatch', [-w / 2, h, f], [w / 2, h, f], [0, h + rh, f], '#b8a066'); b.quad('flat', [-0.42, 0, f + 0.04], [0.42, 0, f + 0.04], [0.42, 1.15, f + 0.04], [-0.42, 1.15, f + 0.04], DARK); for (const e of [-1, 1]) b.box('timber', e * 0.52, 0, f + 0.06, 0.16, 1.2, 0.12, bc, { skip: '' }); b.box('timber', 0, 1.18, f + 0.06, 1.5, 0.24, 0.12, bc, { skip: '' }); if (!store) b.box('timber', w * 0.3, 0.45, f + 0.05, 0.7, 0.5, 0.08, bc, { skip: '' });
    for (const e of [-1, 1]) { const D = d / 2 + 0.25, Q = [[e * (w / 2 + 0.4), h - 0.3, D], [e * (w / 2 + 0.4), h - 0.3, -D], [0, h + rh, -D], [0, h + rh, D]]; b.quad('thatch', ...(e > 0 ? Q : [...Q].reverse()), mul(c, 0.8), mul(c, 1.1)); b.quad('thatch', ...(e > 0 ? [...Q].reverse() : Q), '#4a3826'); b.beam('timber', e * (w / 2 + 0.6), h - 0.45, 0, h + rh + 0.08, 0.34, 0.14, bc, D); for (let i = 1; i < 6; i++) { const t = i / 6, x = e * (w / 2 + 0.6) * (1 - t), Y = h - 0.45 + (rh + 0.53) * t; b.blob('flat', x, Y + 0.02, D + 0.16, 0.08, 0.08, 0.05, '#f4ead0', '#ffffff', r, 0, 6, 4); } b.box('timber', e * (w / 2 - 0.05), 0, d / 2 + 0.1, 0.3, h, 0.2, bc, { skip: '' }); }
    tikiFace(b, 0, h + rh + 0.2, d / 2 + 0.36, 0.34, bc);
  }); if (o.collide !== false) W.solid(0, 0, w, d, 3, 0.4);
}
/** A carved face with eyes of shell. */
export function tikiFace(b, x, y, z, s = 0.4, c = RED) { b.box('timber', x, y - s, z, s * 1.5, s * 2, s * 0.6, c, { skip: '' }); for (const e of [-1, 1]) b.at(x + e * s * 0.36, y + s * 0.34, z + s * 0.32, 0, () => { b.box('flat', 0, -s * 0.2, 0, s * 0.42, s * 0.42, 0.03, '#d8f0e4', { skip: '' }); b.box('flat', 0, -s * 0.1, 0.02, s * 0.18, s * 0.2, 0.03, '#1a1210', { skip: '' }); }); b.box('flat', x, y - s * 0.62, z + s * 0.31, s * 0.9, s * 0.4, 0.04, '#2a1410', { skip: '' }); b.box('flat', x, y - s * 0.46, z + s * 0.34, s * 0.74, s * 0.1, 0.03, '#f4ead0', { skip: '' }); }
/** A wooden god, taller than a man. */
export function tiki(W, x, z, turn = 0, h = 2.6, c = '#6a4a30') { const { b } = W; b.at(x, 0, z, turn, () => { b.cyl('timber', 0, 0, 0, h * 0.13, h * 0.1, h * 0.32, 7, c); b.lathe('timber', 0, h * 0.3, 0, [[h * 0.09, 0], [h * 0.17, h * 0.08], [h * 0.14, h * 0.28], [h * 0.07, h * 0.32]], 8, mul(c, 1.15)); for (const e of [-1, 1]) b.pole('timber', [e * h * 0.16, h * 0.52, 0], [e * h * 0.1, h * 0.34, h * 0.13], h * 0.04, h * 0.035, 5, c); tikiFace(b, 0, h * 0.8, 0, h * 0.19, mul(c, 1.1)); for (let i = -2; i < 3; i++) b.box('timber', i * h * 0.06, h * 0.99, 0, h * 0.045, h * (0.2 - Math.abs(i) * 0.03), h * 0.08, c, { skip: '' }); }); W.round(x, z, h * 0.16, h); }
/** Steps of stone, one on the other. */
export function steps(W, { w, d, n = 3, h = 0.7, inset = 1.1, c = BASALT, solid = true }) { const { b, r } = W; for (let i = 0; i < n; i++) { const X = w - i * inset * 2, D = d - i * inset * 2; b.box('stone', 0, i * h, 0, X, h, D, mul(c, 0.92 + (i % 2) * 0.12)); for (let k = 0; k < X / 1.6; k++) b.box('stone', -X / 2 + 0.8 + k * 1.6, i * h + 0.04, D / 2 + 0.02, 1.4, h * 0.86, 0.08, mul(c, 0.9 + r() * 0.35), { skip: 'b' }); } if (solid) W.solid(0, 0, w, d, n * h); }
/** Posts side by side, some with a head on them. */
export function palisade(W, x0, z0, x1, z1, carved = 6) { const { b, r } = W, L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.55); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, big = i % carved === 0, h = big ? 3 : 2.1 + r() * 0.3; b.pole('timber', [x, 0, z], [x, h, z], big ? 0.19 : 0.12, big ? 0.17 : 0.07, 6, big ? '#7a4a30' : '#8a7050'); if (big) { b.spot(x, z); b.blob('timber', x, h + 0.2, z, 0.26, 0.34, 0.26, '#7a2a1c', '#c05a40', r, 0.05, 7, 5); } } W.solid((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.3, Math.abs(z1 - z0) + 0.3, 2.4); }
/** Taro, yams or sweet potatoes on little mounds. */
export function garden(W, X, Z, nx = 5, nz = 4, c = ['#3f6a28', '#8fb84a'], free = () => true) { const { b, r } = W; for (let i = 0; i < nx * nz; i++) { const x = X + (i % nx - (nx - 1) / 2) * 1.6, z = Z + (((i / nx) | 0) - (nz - 1) / 2) * 1.6; if (!free(x, z, 0.5)) continue; b.blob('flat', x, 0, z, 0.66, 0.3, 0.66, '#4a3524', '#7f6040', r, 0.1, 7, 4); for (let k = 0; k < 4; k++) { const a = k * 1.57 + r(); b.blob('flat', x + Math.cos(a) * 0.3, 0.42 + r() * 0.2, z + Math.sin(a) * 0.3, 0.3, 0.08, 0.24, ...c, r, 0.2, 6, 4); } } }
/** Cloth of beaten bark, spread out to dry. */
export function tapa(b, x, z, w, d, turn = 0, c = '#e8d8b0') { b.at(x, 0, z, turn, () => { b.box('cloth', 0, 0.02, 0, w, 0.04, d, c, { skip: 'd' }); const n = Math.round(w / 1), m = Math.max(2, Math.round(d / 1)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = -w / 2 + (i + 0.5) * w / n, Z = -d / 2 + (j + 0.5) * d / m, q = 0.34; if ((i + j) % 2) b.quad('flat', [X - q, 0.08, Z], [X, 0.08, Z + q], [X + q, 0.08, Z], [X, 0.08, Z - q], '#7a3a24'); else b.quad('flat', [X - q, 0.08, Z + 0.07], [X + q, 0.08, Z + 0.07], [X + q, 0.08, Z - 0.07], [X - q, 0.08, Z - 0.07], '#3b2418'); } }); }
/** Things that all of these places share: the common form of a village on a beach without a street. */
export const VILLAGE = { rows: [], square: null, stalls: false, bare: true, jetty: false, berth: { x: 22, z: 100 }, flag: null, lamps: [], guards: [], spawn: { x: 5, z: 53, yaw: Math.PI }, walkers: 24, hens: null,
  streets: [[-60, 51, 60, 51, 12], [0, 48, 0, -20, 5], [-2, 0, 0, 0, 32], [0, 20, -44, 26, 3.4], [0, 20, 44, 26, 3.4], [-20, -6, -46, -20, 3], [20, -6, 46, -20, 3], [-40, 48, -46, -40, 3.4], [40, 48, 46, -40, 3.4], [-46, -40, 46, -40, 3]], street: [[-8, 53.4], [-4, -13], [8, 12], [-10, 4]] };
export const SPOTS = [[-34, 38, 0.1], [-46, 35, 0.3], [-57, 39, 0.2], [-37, 13, 1.4], [-53, 11, 1.3], [-36, -15, 1.3], [-55, -18, 1.4], [-37, -49, 0.3], [-25, 27, 0.2], [36, 37, -0.1], [48, 36, -0.3], [59, 34, -0.3], [37, 12, -1.3], [53, 11, -1.4], [36, -16, -1.3], [55, -14, -1.4], [39, -49, -0.3], [26, 28, -0.2], [-22, -53, 0.1], [23, -53, -0.1]];
/** Houses here and there, each turned a little. */
export const village = (h, o = {}, skip = []) => SPOTS.forEach(([x, z, ry], i) => { if (!skip.includes(i)) h.home(x, z, ry, { w: 6.6 + h.r() * 1.4, d: 5.4 + h.r(), force: true, ...o }); });
export const LAGOON = { deep: [0.01, 0.22, 0.34], shallow: [0.16, 0.56, 0.54] };
export const GREEN = { list: TREES, wild: [1, 1, 0, 2, 3, 1], n: 170, bushes: 120, bushColours: ['#2a5a2a', ['#6f9a3c', '#8fb858', '#a4bd4a', '#c86a5a']] };
/** Palms along the beach and trees round the green. */
export const PALMTREES = [[1, -8, 55, 0.9], [1, 9, 56, 1], [1, -30, 54, 0.95], [1, 36, 55, 1], [1, 52, 53, 0.9], [1, -52, 53, 1], [1, 18, 14, 0.85], [1, -18, 15, 0.9], [3, 12, 14, 0.9], [2, 30, -26, 1], [2, -30, -28, 1], [0, 55, -4, 1], [2, 57, -34, 1], [0, -58, -32, 1], [3, 26, 40, 0.9], [3, -26, 40, 0.9], [1, 62, 24, 1.1], [1, -62, 24, 1.1]];
/** Somebody's skins and clothes. */
export const people = (skins, coats, o = {}) => ({ skins, hairs: [0x14100e, 0x1c1512, 0x241812], coats, women: ['none'], men: ['none'], cloaks: 0, aprons: 0, beards: ['none', 'none', 'short'], items: 0.35, tunic: true, ...o });
export { THATCH, TREES, fire, jar, mat, pick, shade, stool };

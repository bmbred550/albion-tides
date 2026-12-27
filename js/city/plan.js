/**
 * A walkable town from a short description. makeTown(spec) returns the PLAN that createCity (./city.js) needs, so a new town is mostly
 * a list of what makes it itself. The frame is London's: x east, z south, metres, the quay at z = 60 and water beyond it.
 *
 * spec: {
 *   id, name, seed, houses (the HOUSES of js/game/data/towns/<id>.js), signs: { house: [short name, colour, icon, word on the map? (js/game/data/places.js)] },
 *   style: { mat, walls: [...], roofs: [...], roofMat, shutters: [...], frame, gable: 'steps' | 'plain' | 'boards' | 'bell' | 'flat', face: 'gable' | 'side', floors: [least, most], jetty, stairs (0..1), shop (0..1), width, trim, house: (W, S, o) => ... (another common house than townHouse) },
 *   sites: { house: { at: a name out of SLOTS or [x, z, turn], w, d, kind: 'house' | 'hall' | 'church' | 'shed' | 'tower' | 'arcade', ... } }, every house of the town once,
 *   church (options of a site with kind 'church'), rows: null (the common streets) or [[from, to, line, side, options], ...], streets, skip: [[x0, z0, x1, z1], ...] (no houses here),
 *   square: 'cross' | 'well' | 'pump' | null, jetty: bool, ground: { tint, paved: 0..1, grass: bool, yards: false (green up to the paths) }, water, trees: { list: TREES, town: [[kind, x, z, size], ...], wild: [kinds], n, bushes },
 *   ridges: [[angle0, angle1, distance, height, depth, seed, foot]], hills: [low, middle, high colours], labels: [[text, x, z, size, colour]],
 *   flag: [colour, ...] (stripes) | { ground, cross }, look(r, i), people, barks, guard, at, cannons: n, extras(W, K, help), boats,
 *   style.model: 'dutch' | 'hanse' | 'spanish' (houses made in Blender, js/city/styles.js; name the kit in `pack` too),
 *   pack: ['street', 'harbour', ...] (kits of models made in Blender, see docs/ART_BRIEF.md),
 *   beach: colour (sand instead of a quay), berth: { x, z } (where the ship lies at anchor), bare: true (no benches, carts, barrels or cranes that the plan would set),
 * }
 * help: { place, home, row, tree, r, b, flagOn, free }, the tools of ./santiago.js and ./amsterdam.js, for whatever a town has that no other has.
 */
import { hills } from '../gfx/hills.js';
import * as THREE from 'three';
import { Batch, mul } from '../gfx/batch.js';
import { rng, canvas, toTexture } from '../gfx/textures.js';
import { createWorks, gableRoof, gableRoofZ, hipRoof, chimney, lantern, lampPost, door, wall, panel, goods, windowAt, awning, battlements } from './kit.js';
import { styled } from './styles.js';
import { sign } from './landmarks.js';
import { AREA, QUAY } from './town.js';
import * as K from './props.js';

const P2 = Math.PI / 2, N = Math.PI, pick = (r, a) => a[(r() * a.length) | 0], STONE = '#efe2c8', TAR = '#3b3029';
/** Places that the common streets leave free: [x, z, turn]. The front looks along the turn: 0 is south, to the water. */
export const SLOTS = { quayWest: [-14, 37.4, 0], quayEast: [19, 37.2, 0], shoreWest: [-54, 37.2, 0], shoreEast: [54, 37.2, 0], squareWest: [-29, -6, P2], squareEast: [29, -6, -P2], north: [0, -40, 0], west: [-49.5, 6, P2], east: [49.5, 6, -P2], northWest: [-49.5, -30, P2], northEast: [49.5, -30, -P2] };
const STREETS = [[-66, 51, 66, 51, 17], [0, 44, 0, 20, 9], [-62, 22, 62, 22, 8], [0, 16, 0, -22, 42], [-40, 46, -40, -52, 7], [40, 46, 40, -52, 7], [-60, -54, 60, -54, 7], [-40, -30, -20, -24, 6], [40, -30, 20, -24, 6]];
export const ROWS = [[-66, -44, 42, 's'], [-36, -5, 42, 's'], [5, 36, 42, 's'], [44, 66, 42, 's'], [-62, -44, 26.4, 'n', { d: 6 }], [-36, -5, 26.4, 'n', { d: 6 }], [5, 36, 26.4, 'n', { d: 6 }], [44, 62, 26.4, 'n', { d: 6 }], [-62, -44, 17.6, 's', { d: 7 }], [-36, -22, 17.6, 's', { d: 7 }], [22, 36, 17.6, 's', { d: 7 }], [44, 62, 17.6, 's', { d: 7 }],
  [9.8, -46, -43.8, 'e'], [9.8, -46, 43.8, 'w'], [9.8, -26, -36.2, 'w', { d: 6 }], [9.8, -26, 36.2, 'e', { d: 6 }], [9.8, -20, -21.6, 'e', { d: 7 }], [9.8, -20, 21.6, 'w', { d: 7 }], [-21, -9.4, -26.4, 's'], [9.4, 21, -26.4, 's'], [-36, -10, -49.8, 'n'], [10, 36, -49.8, 'n'], [-58, 58, -58, 's']];
const NODES = { a: [-56, 50], b: [-40, 50], c: [-24, 50], d: [0, 50], e: [14, 50.6], f: [30, 50], g: [40, 49], h: [56, 50], i: [0, 34], j: [0, 22], k: [-40, 22], l: [40, 22], m: [-58, 22], n: [58, 22], o: [-40, 0], p: [40, 0], q: [-40, -28], r: [40, -28], s: [-40, -53], t: [40, -53], u: [0, -54], v: [0, 12], w: [-13, 0], x: [13, -9], y: [0, -20], z: [-15, -16], aa: [56, -54], ab: [-56, -54] };
const WAYS = 'a-b b-c c-d d-e e-f f-g g-h d-i i-j j-k j-l k-m l-n b-k g-l k-o l-p o-q p-r q-s r-t s-u u-t s-ab t-aa j-v v-w v-x w-z z-y x-y w-y'.split(' ').map((s) => s.split('-'));

/* ------------------------------------------------------------------ houses */
/** A tall window with a stone or a beam over it. In a wall frame. */
function light(W, S, x, y, w, h, plain) {
  const { b } = W; windowAt(W, x, y, w, h, { frame: S.frame, sill: true, z: 0.04 }); if (plain) return; if (S.mat !== 'planks') b.box('stone', x, y + h + 0.04, 0.05, w + 0.3, 0.2, 0.1, S.trim, { skip: 'b' });
  if (S.shutters && W.r() < 0.6) { const c = pick(W.r, S.shutters); for (const s of [-1, 1]) b.at(x + s * (w / 2 + 0.03), y, 0.05, s * -0.35, () => b.box('planks', s * w * 0.22, 0, 0, w * 0.42, h, 0.05, c, { skip: '' })); }
}
/** What closes the end of a roof, in a wall frame with its foot at y: rh high, w wide. */
function gableEnd(W, S, w, y, rh, c, front) {
  const { b } = W, mat = S.mat;
  if (S.gable === 'steps') {
    const n = Math.max(4, Math.round(w / 1.05)), sh = (rh + 0.5) / n; for (let i = 0; i < n; i++) { const q = Math.max(0.9, w * (1 - i / n) + 0.1); b.box(mat, 0, y + i * sh, -0.18, q, sh + 0.02, 0.42, i % 2 ? c : mul(c, 1.05), { skip: 'd' }); const nx = i === n - 1 ? 0 : Math.max(0.9, w * (1 - (i + 1) / n) + 0.1), s = (q - nx) / 2; for (const e of nx ? [-1, 1] : [0]) b.box('stone', e * (q / 2 - s / 2), y + (i + 1) * sh, -0.18, nx ? s + 0.1 : q + 0.12, 0.12, 0.54, S.trim, { skip: '' }); }
    if (front && rh > 2.4) light(W, S, 0, y + rh * 0.16, 0.95, 1.15, true);
  } else if (S.gable === 'bell') {
    const h = rh * 1.04, P = [[1, 0], [0.92, 0.22], [0.66, 0.34], [0.6, 0.62], [0.3, 0.76], [0.24, 0.94], [0, 1.04]]; for (let i = 0; i < P.length - 1; i++) { const [u, a] = P[i], [v, t] = P[i + 1]; b.quad(mat, [-w / 2 * u, y + a * h, 0.04], [w / 2 * u, y + a * h, 0.04], [w / 2 * v, y + t * h, 0.04], [-w / 2 * v, y + t * h, 0.04], c); b.quad(mat, [w / 2 * u, y + a * h, -0.3], [-w / 2 * u, y + a * h, -0.3], [-w / 2 * v, y + t * h, -0.3], [w / 2 * v, y + t * h, -0.3], mul(c, 0.8)); for (const e of [-1, 1]) b.beam('stone', e * w / 2 * u, y + a * h, e * w / 2 * v, y + t * h, 0.16, 0.44, S.trim, -0.14); }
    if (front) light(W, S, 0, y + rh * 0.2, 1, 1.2, true);
  } else {
    b.tri(mat, [-w / 2, y, 0.03], [w / 2, y, 0.03], [0, y + rh, 0.03], c, mul(c, 1.05)); if (front && w > 3.4) { if (S.gable === 'boards') { b.quad('planks', [-0.6, y + rh * 0.12, 0.07], [0.6, y + rh * 0.12, 0.07], [0.6, y + rh * 0.12 + 1.3, 0.07], [-0.6, y + rh * 0.12 + 1.3, 0.07], mul(c, 0.55), mul(c, 0.7)); b.box('timber', 0, y + rh * 0.72, 0.6, 0.2, 0.22, 1.4, TAR, { skip: '' }); } else light(W, S, 0, y + rh * 0.14, 0.9, 1.1, true); }
  }
}
/** A town house in the style of its town, front at +d/2. */
export function townHouse(W, S, o) {
  const { b, r } = W, { w, d, sides = '', collide = true, plain = false } = o, c = o.c || pick(r, S.walls), roof = o.roof || pick(r, S.roofs), floors = o.floors ?? S.floors[0] + ((r() * (S.floors[1] - S.floors[0] + 1)) | 0), h0 = S.h0 || 3.1, h1 = S.h1 || 2.7, h = h0 + h1 * (floors - 1), jet = S.jetty || 0, shut = pick(r, S.doors || ['#7a3b2c', '#3f5f70', '#4d6a46', '#6b4a2e']);
  const dx = o.doorX ?? (r() < 0.5 ? -1 : 1) * Math.max(0, w / 2 - 1.2), gab = (o.face || S.face) === 'gable', rh = gab ? w * (S.pitch || 0.72) : Math.min(4.6, d * 0.5 * (S.pitch ? S.pitch * 1.25 : 0.95)), stair = !plain && floors > 1 && w > 4.4 && r() < (S.stairs || 0), shop = !plain && w > 5 && r() < (o.shop ?? S.shop ?? 0);
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, S.mat, 0, 0, q, h, c, 0.74, 0.92); if (S.mat !== 'planks') b.box('stone', 0, 0, 0.04, q, 0.4, 0.08, mul(S.trim, 0.82), { skip: 'bd' }); });
  wall(b, 'f', w, d, () => {
    if (jet) for (let f = 1; f < floors; f++) { const y = h0 + h1 * (f - 1), e = jet * f; b.box(S.mat, 0, y, e / 2, w, h1, e + 0.1, c, { skip: '' }); b.box('timber', 0, y - 0.1, e + 0.08, w + 0.08, 0.22, 0.22, mul(c, 0.6), { skip: '' }); }
    const side = -Math.sign(dx) || 1, room = w - 2.4, n0 = Math.max(1, Math.round(room / 1.9));
    if (shop) { const x = side * 1.15; windowAt(W, x, 1, room, 1.6, { frame: S.frame, z: 0.05 }); b.box('planks', x, 0.85, 0.4, room, 0.09, 0.8, '#c49a68', { skip: '', turn: true }); goods(W, x, 0.94, 0.42, room - 0.2, 0.5, 5); awning(b, x, 2.8, 0.05, room + 0.2, 1.2, 0.55, pick(r, S.awnings || [['#b5402f', '#f3e2bd'], ['#2f6070', '#efe0bb'], ['#c98a2c', '#f6ead0']])); W.solid(x, d / 2 + 0.4, room, 0.8, 1); }
    else if (room > 0.9) for (let i = 0; i < n0; i++) light(W, S, dx + side * (1.15 + room * (i + 0.5) / n0), 0.95, Math.min(1.1, room / n0 - 0.4), 1.4, plain);
    if (stair) { // up to the first floor from the street, with a dark door below
      const n = 7; for (let i = 0; i < n; i++) b.box('stone', dx + side * (n - i - 0.5) * 0.44, 0, 0.62, 0.46, (i + 1) * h0 / n, 1.1, mul(S.trim, 0.84 + (i % 2) * 0.05), { skip: '' }); b.box('stone', dx - side * 0.7, 0, 0.62, 1.4, h0, 1.1, mul(S.trim, 0.84), { skip: '' }); door(W, dx - side * 0.65, 1.05, 2, { c: shut, frame: S.frame, lamp: false, z: 0.04 + jet }); b.at(0, h0, jet, 0, () => door(W, dx - side * 0.65, 1.05, 2, { c: shut, frame: S.frame, lamp: false })); W.solid(dx + side * 1, d / 2 + 0.62, 4.6, 1.1, 2);
    } else door(W, dx, 1.12, Math.min(2.3, h0 - 0.5), { c: shut, frame: S.frame, arch: !!S.arch, stone: !!S.arch, steps: S.mat === 'planks' ? 0 : 1, lamp: !plain && r() < 0.4 });
    for (let f = 1; f < floors; f++) b.at(0, 0, jet * f + (jet ? 0.05 : 0), 0, () => { const n = Math.max(1, Math.round(w / 2.1)); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + 0.5) / n; if (stair && f === 1 && Math.abs(x - dx + side * 0.65) < 1.2) continue; light(W, S, x, h0 + h1 * (f - 1) + 0.7, Math.min(1, w / n - 0.7), 1.4); } });
    if (gab) b.at(0, 0, jet * (floors - 1) + (jet ? 0.05 : 0), 0, () => gableEnd(W, S, w, h, rh, c, true));
  });
  for (const s of sides) wall(b, s, w, d, (q) => { for (let f = 0; f < floors; f++) for (const x of [-q * 0.24, q * 0.2]) if (r() < 0.7) windowAt(W, x, (f ? h0 + h1 * (f - 1) : 0.2) + 0.75, 0.8, 1.15, { frame: S.frame }); });
  const roofs = { mat: S.roofMat || 'roof', c: roof, eave: 0.25, sag: S.mat === 'planks' ? 0.12 : 0.03, barge: S.barge || TAR };
  if (gab) { wall(b, 'b', w, d, () => gableEnd(W, S, w, h, rh, mul(c, 0.9), false)); const e = jet * (floors - 1), in_ = S.gable === 'steps' || S.gable === 'bell' ? 0.36 : 0; b.at(0, 0, e / 2, 0, () => gableRoofZ(W, w, d + e - in_ * 2, h, rh, { ...roofs, over: in_ ? 0 : 0.25, gable: () => {} })); }
  else gableRoof(W, w, d, h, rh, { ...roofs, over: S.gable === 'steps' ? 0 : 0.12, eave: 0.4, gable: (gw, gh, vis) => { if (S.gable === 'steps' && (vis || sides)) gableEnd(W, S, gw, 0, gh, c, false); else b.tri(S.mat, [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c); } });
  chimney(W, gab ? (r() < 0.5 ? -1 : 1) * w * 0.22 : (r() < 0.5 ? -1 : 1) * (w / 2 - 0.8), gab ? -d * 0.22 : 0, h + rh * 0.45, rh * 0.7 + 0.5, { w: 0.65, d: 0.8, c: S.stack || '#d8c4b4', mat: S.mat === 'stone' ? 'stone' : 'brick', pots: 1, smoke: r() < 0.3 }); if (collide) W.solid(0, 0, w, d, h + 2.5, 0.5); return { dx, c, roof, floors, shop };
}
/** The same house from the kit that the town's style names (`model`), where it is loaded. */
function modelled(W, S, o) { const floors = o.floors ?? S.floors[0] + ((W.r() * (S.floors[1] - S.floors[0] + 1)) | 0); return styled(W, S.model, { ...o, floors }, () => townHouse(W, S, { ...o, floors })); }
const lancet = (b, x, y, w, h) => b.quad('gothic', [x - w / 2, y, 0.06], [x + w / 2, y, 0.06], [x + w / 2, y + h, 0.06], [x - w / 2, y + h, 0.06], '#e8eef0', '#fff', [0, 0, 1, 1]);

/** A church, its tower to the front. o: { w, d, h, mat, c, roof, top: 'spire' | 'crown' | 'square' | 'dome' | 'twin' | 'stave', tower, high, lead } */
export function churchOf(W, S, o) {
  const { b, r } = W, { w, d, h = 8.5, mat = S.mat, c = S.walls[0], roof = '#8f98a4', top = 'spire', tower = 6.4, high = 18, lead = '#a7cdc6', sharp = 14 } = o, roofMat = o.roofMat || 'roof';
  if (top === 'stave') { // one roof over another, all of tarred wood, with a dragon at every end
    let W0 = w, D0 = d, y = 0; for (let i = 0; i < 4; i++) { const hh = [3, 2.6, 2.2, 2.4][i], rh = [2.2, 2, 2.4, 2.6][i], q = W0; b.at(0, y, 0, 0, () => { for (const s of 'fbrl') wall(b, s, W0, D0, (k) => panel(b, 'planks', 0, 0, k, hh, c, 0.7, 0.9)); if (i > 1) gableRoofZ(W, W0, D0, hh, rh * 1.25, { mat: 'planks', c: mul(c, 0.82), over: 0.5, eave: 0.5, sag: 0, n: 2, barge: mul(c, 0.6), gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }); else hipRoof(W, W0, D0, hh, rh, { mat: 'planks', c: mul(c, 0.82), eave: 0.6 }); if (i > 1) for (const e of [-1, 1]) for (const k of [0, 1]) b.pole('timber', [0, hh + rh * 1.15 + k * 0.9, e * (D0 / 2 + 0.4 + k * 0.5)], [0, hh + rh * 1.15 + 0.9 + k * 0.5, e * (D0 / 2 + 0.9 + k * 0.8)], 0.12, 0.07, 5, mul(c, 0.6)); }); y += hh + rh * (i > 1 ? 0.75 : 0.55); W0 = q * 0.64; D0 = D0 * (i ? 0.62 : 0.74); }
    wall(b, 'f', w, d, () => door(W, 0, 1.5, 2.4, { arch: true, c: '#7a4a2c', frame: '#3a2a1c', steps: 1, lamp: false })); W.solid(0, 0, w, d, y + 6, 0.8); return;
  }
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, mat, 0, 0, q, h, c, 0.72, 0.94); b.box('stone', 0, 0, 0.06, q, 0.7, 0.12, mul(S.trim, 0.85), { skip: 'bd' }); });
  for (const s of 'lr') wall(b, s, w, d, (q) => { const n = Math.max(2, Math.round(q / 5.4)); for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n; lancet(b, x, 2.2, 2, h - 4); b.box(mat, x + q / n / 2, 0, 0.45, 0.8, h - 1.2, 0.9, mul(c, 0.95), { skip: 'b' }); } });
  gableRoofZ(W, w, d, h, w * (o.pitch || 0.6), { mat: roofMat, c: roof, over: 0.1, eave: 0.4, sag: 0, n: 2, barge: S.trim, gable: (gw, gh) => b.tri(mat, [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) });
  const cap = (t, y) => {
    if (top === 'crown') { battlements(b, t, t, y, S.trim); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39, R = t * 0.62, p = (u) => [Math.sin(a) * R * (1 - u), y + 0.6 + Math.sin(u * P2) * 5, Math.cos(a) * R * (1 - u)]; for (let k = 0; k < 4; k++) b.pole('stone', p(k / 4), p((k + 1) / 4), 0.3, 0.26, 5, S.trim); b.lathe('stone', Math.sin(a) * R, y + 0.4, Math.cos(a) * R, [[0.35, 0], [0.3, 1], [0.05, 2.4]], 5, S.trim, { flat: true }); } b.lathe('stone', 0, y + 5.4, 0, [[0.9, 0], [0.8, 0.8], [0.5, 1.2], [0.4, 2.6], [0.06, 4.6]], 8, S.trim, { flat: true }); b.blob('flat', 0, y + 10.1, 0, 0.2, 0.2, 0.2, '#c99a35', '#ffe28d', r, 0, 7, 5); }
    else if (top === 'square') { battlements(b, t, t, y, S.trim); hipRoof(W, t - 1.2, t - 1.2, y, 2.4, { mat: roofMat, c: roof, eave: 0 }); }
    else if (top === 'dome') { b.lathe('lead', 0, y, 0, [[t * 0.52, 0], [t * 0.54, 0.5], [t * 0.5, 2], [t * 0.34, 3.6], [t * 0.14, 4.4], [t * 0.14, 5.6], [t * 0.2, 6], [0.06, 8.4]], 10, lead, { flat: true }); }
    else { const f = t * 0.56; b.lathe('lead', 0, y, 0, [[f, 0], [f * 0.72, sharp * 0.18], [f * 0.42, sharp * 0.52], [0.05, sharp]], 8, lead, { flat: true }); b.box('flat', 0, y + sharp - 0.1, 0, 0.08, 1.4, 0.08, '#c99a35', { skip: '' }); b.box('flat', 0.3, y + sharp + 0.9, 0, 0.9, 0.4, 0.05, '#d8a83c', { skip: '' }); }
  };
  const one = (x, z, t, H) => b.at(x, 0, z, 0, () => { for (const s of 'fblr') wall(b, s, t, t, (q) => { panel(b, mat, 0, 0, q, H, c, 0.72, 0.98); for (const y of [H * 0.42, H - 0.3]) b.box('stone', 0, y, 0.08, q + 0.2, 0.3, 0.2, S.trim, { skip: 'b' }); lancet(b, 0, H * 0.62, t * 0.3, H * 0.24); }); cap(t, H); W.solid(0, 0, t, t, H + 8, 0.2); });
  const front = d / 2 + tower / 2 - 0.6; if (top === 'twin') for (const e of [-1, 1]) one(e * (w / 2 - tower / 2 + 0.6), front - tower * 0.4, tower, high); else one(0, front, tower, high);
  b.at(0, 0, top === 'twin' ? d / 2 : front + tower / 2, 0, () => door(W, 0, 2, 2.8, { arch: true, stone: true, c: o.door || '#5a3a2a', steps: 1 })); W.solid(0, 0, w + 1.4, d, h + 6, 0.3);
}
/** Where the door of a church is, from the middle of the nave. */
const porch = (o) => (o.kind === 'church' && o.top !== 'stave' && o.top !== 'twin' ? (o.tower || 6.4) - 0.6 : 0);
/** A public building: two storeys, a row of windows, an arcade or a stair, and a little tower. o: { w, d, mat, c, roof, floors, turret, arcade, steps } */
export function hallOf(W, S, o) {
  const { b } = W, { w, d, mat = S.mat, c = S.walls[0], roof = S.roofs[0], floors = 2 } = o, h0 = o.h0 || 4, h1 = o.h1 || 3.4, h = h0 + h1 * (floors - 1), rh = o.rh || 3.6;
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, mat, 0, 0, q, h, c, 0.76, 0.94); b.box('stone', 0, 0, 0.06, q, 0.5, 0.12, mul(S.trim, 0.85), { skip: 'bd' }); for (let f = 1; f <= floors; f++) b.box('stone', 0, h0 + h1 * (f - 1) - 0.14, 0.07, q + 0.1, 0.28, 0.16, S.trim, { skip: 'b' }); const n = Math.max(2, Math.round(q / 2.7)); for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n; if (!f && s === 'f' && (o.arcade || Math.abs(x - (o.doorX || 0)) < 1.7)) continue; light(W, { ...S, shutters: o.shutters ?? S.shutters }, x, f ? h0 + h1 * (f - 1) + 0.7 : 1.1, 1.2, f ? 1.9 : 1.7); } });
  wall(b, 'f', w, d, () => { if (o.arcade) { const n = Math.round(w / 3); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + 0.5) / n; b.quad('flat', [x - 1.05, 0.05, 0.05], [x + 1.05, 0.05, 0.05], [x + 1.05, 2.7, 0.05], [x - 1.05, 2.7, 0.05], '#241a14', '#3a2b20'); b.quad('flat', [x - 1.05, 2.7, 0.05], [x + 1.05, 2.7, 0.05], [x + 0.55, 3.4, 0.05], [x - 0.55, 3.4, 0.05], '#3a2b20'); b.lathe('stone', x + w / n / 2, 0, 0.3, [[0.34, 0], [0.26, 0.4], [0.24, 2.6], [0.4, 3]], 8, S.trim, { cap: false }); } b.box('stone', 0, 3.4, 0.2, w, 0.4, 0.5, S.trim, { skip: 'b' }); } door(W, o.doorX || 0, 1.8, 2.7, { arch: true, stone: true, c: o.door || '#5a2f22', steps: o.arcade ? 0 : 2, z: 0.07 }); });
  if (S.gable === 'steps' || o.gable) gableRoof(W, w, d, h, rh * 1.3, { mat: o.roofMat || S.roofMat || 'roof', c: roof, over: 0, eave: 0.4, sag: 0, barge: TAR, gable: (gw, gh) => gableEnd(W, { ...S, mat, gable: o.gable || S.gable }, gw, 0, gh, c, true) }); else hipRoof(W, w, d, h, rh, { mat: o.roofMat || S.roofMat || 'roof', c: roof, eave: 0.6 });
  if (o.turret) { b.box(mat === 'planks' ? 'planks' : 'stone', 0, h + rh * 0.7, 0, 2, 2.4, 2, S.trim, { skip: '' }); b.lathe('lead', 0, h + rh * 0.7 + 2.4, 0, [[1.4, 0], [1.2, 0.8], [0.5, 1.5], [0.4, 2.2], [0.05, 4.6]], 8, o.lead || '#a7cdc6', { flat: true }); } W.solid(0, 0, w, d, h + 3, 0.6); for (const x of [-1.6, 1.6]) lantern(W, (o.doorX || 0) + x, 2.6, d / 2 + 0.35, true);
}
/** An open roof on posts: a yard, a fish market. o: { w, d, c, open } */
export function shedOf(W, S, o) {
  const { b, r, high } = W, { w, d, h = 3.5 } = o, c = o.c || '#6a5642', n = Math.max(2, Math.round(w / 4.6)); for (let i = 0; i <= n; i++) for (const z of [-d / 2 + 0.2, d / 2 - 0.2]) { const x = -w / 2 + 0.2 + (w - 0.4) * i / n; b.box('timber', x, 0, z, 0.3, h, 0.3, TAR); if (z > 0) W.round(x, z, 0.24, 3, false); }
  if (!o.open) { wall(b, 'b', w, d, (q) => b.box('planks', 0, 0, 0, q, h, 0.14, c, { turn: true, skip: 'd' })); for (const s of 'lr') wall(b, s, w, d, (q) => b.box('planks', 0, 0, 0, q, h, 0.14, mul(c, 1.1), { turn: true, skip: 'd' })); W.solid(0, -d / 2 + 0.2, w, 0.6, 4); for (const x of [-w / 2, w / 2]) W.solid(x, 0, 0.4, d, 4); }
  gableRoof(W, w, d, h, d * 0.42, { mat: o.roofMat || S.roofMat || 'roof', c: o.roof || S.roofs[0], over: 0.4, eave: 0.7, sag: 0.14, barge: TAR, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) });
  b.box('planks', w * 0.2, 0.8, -d * 0.2, w * 0.4, 0.12, 1.3, '#bf935f', { skip: '', turn: true }); for (const x of [w * 0.04, w * 0.36]) b.box('timber', x, 0, -d * 0.2, 0.16, 0.8, 1, TAR); goods(W, w * 0.2, 0.92, -d * 0.2, w * 0.36, 0.8, high ? 9 : 5); W.solid(w * 0.2, -d * 0.2, w * 0.4, 1.4, 1);
  if (o.timber !== false) { for (let i = 0; i < 9; i++) b.box('timber', -w * 0.3 + (i % 3) * 0.42, 0.02 + ((i / 3) | 0) * 0.34, -0.6, 0.38, 0.3, d * 0.6, i % 2 ? '#c9a070' : '#b98c5c', { skip: '' }); W.solid(-w * 0.3 + 0.4, -0.6, 1.4, d * 0.6, 1.4); } else for (let i = 0; i < 4; i++) K.barrel(W, -w * 0.36 + i * 1.1, -d * 0.2 + r() * 0.6); lantern(W, 0, 2.6, d / 2 - 0.4); W.feet.push({ x: W.world(0, 0, 0)[0], z: W.world(0, 0, 0)[2], hw: w / 2, hd: d / 2, rot: W.yaw(), light: true });
}
/** A strong square or round tower. o: { w, high, round, mat, c, roof } */
export function towerOf(W, S, o) {
  const { b } = W, { w, d, high: H = 13, mat = 'stone', c = S.walls[0] } = o; if (o.round) { b.lathe(mat, 0, 0, 0, [[w / 2 + 0.3, 0], [w / 2, 1.2], [w / 2 - 0.2, H]], 14, c, { cap: false }); W.round(0, 0, w / 2 + 0.2, H); b.lathe('lead', 0, H, 0, [[w / 2 + 0.5, 0], [w * 0.3, 2.6], [0.05, 6]], 14, o.roof || '#8f98a4', { flat: true }); b.at(0, 0, w / 2 - 0.02, 0, () => { door(W, 0, 1.4, 2.4, { arch: true, stone: true, c: '#4a3a30' }); for (const y of [4.6, 8.4]) windowAt(W, 0, y, 0.8, 1.3, { frame: S.trim }); }); return; }
  for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, mat, 0, 0, q, H, c, 0.7, 0.96); for (let y = 4; y < H - 2; y += 3.6) for (const x of [-q * 0.24, q * 0.24]) light(W, S, x, y, 0.9, 1.5); b.box('stone', 0, H - 0.3, 0.1, q + 0.3, 0.4, 0.3, S.trim, { skip: 'b' }); }); wall(b, 'f', w, d, () => door(W, 0, 1.6, 2.6, { arch: true, stone: true, c: '#4a3a30', steps: 1 })); battlements(b, w, d, H, S.trim); if (o.cap !== false) hipRoof(W, w - 1.6, d - 1.6, H, 3.4, { mat: S.roofMat || 'roof', c: o.roof || S.roofs[0], eave: 0 }); W.solid(0, 0, w, d, H + 3, 0.3);
}
const DRAW = { church: churchOf, hall: hallOf, shed: shedOf, tower: towerOf, house: (W, S, o) => townHouse(W, S, { plain: true, sides: 'lr', shop: 0, ...o }) };
const SIZE = { church: [14, 22], hall: [16, 11], shed: [14, 8.4], tower: [9, 9], house: [10, 8.6] };

/** What lies about on every working quay. */
function quayside(W, spec, r) {
  for (const x of [-60, -48, -36, -8, 8, 16, 28, 44, 56]) K.bollard(W, x, 58.6); K.crane(W, 35, 55.6, 0.2); K.netRack(W, -44, 55.4, 0.1); K.anchorProp(W, 48, 54.4, 0.6); for (let i = 0; i < (spec.cannons || 0); i++) K.cannon(W, (i % 2 ? -1 : 1) * (62 - (i >> 1) * 3), 56.6, 0);
  [[2, 56.8], [2.9, 57.1], [2.4, 57.9], [-27, 55.8], [-26.1, 56.2]].forEach(([x, z]) => K.barrel(W, x, z)); [[30, 56.6, 0.9], [31.1, 56.9, 0.8]].forEach(([x, z, s]) => K.crate(W, x, z, s, 0, r())); for (const [x, z] of [[-4.6, 56.6], [-5.3, 57], [10.8, 56.6]]) K.sack(W, x, z); K.ropeCoil(W, 13, 57.6);
}

/* ------------------------------------------------------------------ the town */
export function makeTown(spec) {
  const S = { mat: 'plaster', walls: ['#f3e2c4'], roofs: ['#e4c8b0'], frame: '#efe6d2', gable: 'plain', face: 'gable', floors: [2, 3], trim: STONE, shop: 0.2, ...spec.style }, G = { tint: [1, 1, 1], paved: 0.7, grass: true, ...spec.ground }, T = { list: K.TREES, town: [], wild: [0, 1], n: 120, bushes: 60, ...spec.trees }, streets = [...(spec.streets || STREETS), ...(spec.lanes || [])];
  const walk = spec.walk || [{ x0: -66, x1: 66, z0: -62, z1: 59.1 }, ...(spec.jetty === false ? [] : [{ x0: -20.4, x1: -17.6, z0: 50, z1: 83.4 }])], nodes = { ...NODES, ...spec.nodes }, ways = [...WAYS, ...(spec.ways || [])]; if (spec.jetty !== false) { nodes.ac = [-19, 64]; nodes.ad = [-19, 78]; ways.push(['c', 'ac'], ['ac', 'ad']); }

  function build(ctx, high, pack = null) {
    const r = rng(spec.seed || 1588), b = new Batch(high ? 92 : 140), W = createWorks(b, r, high, pack), trees = W.trees = [], atlas = W.atlas = ctx.signs; W.plan = []; W.mill = null;
    const tree = (k, x, z, s = 1, solid = true) => { trees.push([k, x, z, s * (0.85 + r() * 0.3), r() * 6.28]); if (solid) W.round(x, z, 0.4, 4, false); };
    const free = (x, z, q) => !W.solids.some((s) => { const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), dx = x - s.x, dz = z - s.z; return s.r ? Math.hypot(dx, dz) < s.r + q : Math.abs(dx * c - dz * n) < s.hw + q && Math.abs(dx * n + dz * c) < s.hd + q; });
    /** A house with a door that opens. draw(w, d) in its own frame, front at +d/2. */
    const place = (id, x, z, ry, { w, d, doorX = 0, trigger = 1.6, doorZ = 0, top = 6, s = {} }, draw) => {
      b.at(x, 0, z, ry, () => {
        draw(w, d); const q = { x: w / 2 - 0.4, y: 3.6, board: false, ...s }; sign(W, atlas, id, q.x, q.y, d / 2 + (q.z ?? 0.05), { ...q, bz: d / 2 + (q.bz ?? 0.05) }); const t = W.world(doorX, 0, d / 2 + trigger), p = W.world(doorX, 0, d / 2 + doorZ);
        W.doors[id] = { id, x: t[0], z: t[2], doorX: p[0], doorZ: p[2], yaw: ry, top, spots: [[3, 2.6], [-3, 2.6], [4.2, 3.2], [-4.2, 3.2], [2.2, 4], [-2.2, 4]].map(([a, c]) => W.world(doorX + a, 0, d / 2 + doorZ + c)) };
      }); W.plan.push({ x, z, w, d: d + doorZ, rot: ry, id });
    };
    const box = (x, z, w, d, ry) => { const t = Math.abs(Math.sin(ry)) > 0.5; return [x - (t ? d : w) / 2, z - (t ? w : d) / 2, x + (t ? d : w) / 2, z + (t ? w : d) / 2]; }, clash = (a, q) => a[0] < q[2] - 0.05 && a[2] > q[0] + 0.05 && a[1] < q[3] - 0.05 && a[3] > q[1] + 0.05;
    const home = (x, z, ry, o) => { const me = box(x, z, o.w, o.d, ry); if (!o.force && (W.plan.some((p) => clash(me, box(p.x, p.z, p.w + 0.6, p.d + (p.id ? 5.5 : 0.2), p.rot))) || (spec.skip || []).some((q) => clash(me, q)))) return false; b.at(x, 0, z, ry, () => (o.draw ? o.draw(W, S, o) : S.house ? S.house(W, S, o) : S.model ? modelled(W, S, o) : townHouse(W, S, o))); W.plan.push({ x, z, w: o.w, d: o.d, rot: ry, kind: 'house' }); return true; };
    /** A row of houses from a to e along a street: at = the line of the fronts, side = where they look. */
    const row = (a, e, at, side, { d = S.deep || 7.6, w = S.width || 6, gap = S.gap || 0, ...o } = {}) => {
      const L = Math.abs(e - a), n = Math.max(1, Math.round(L / w)), dir = Math.sign(e - a), raw = Array.from({ length: n }, () => 0.85 + r() * 0.3), sum = raw.reduce((p, q) => p + q, 0); let p = a;
      raw.forEach((q, i) => { const k = q / sum * L, m = p + dir * k / 2, h = { w: k - 0.06 - gap, d, sides: gap || i === 0 || i === n - 1 ? 'lr' : '', ...o }; p += dir * k; if (side === 's') home(m, at - d / 2, 0, h); if (side === 'n') home(m, at + d / 2, N, h); if (side === 'e') home(at - d / 2, m, P2, h); if (side === 'w') home(at + d / 2, m, -P2, h); });
    };
    /** The flag of the town on a pole: stripes from the foot up, or a cross on a ground. */
    const flagOn = (x, y, z, h, L = 2.8, H = 1.7) => {
      const f = spec.flag; if (!f) return; const y0 = y + h - H - 0.1, n = 7, q = (u, v, a, t, c, o = 0) => b.quad('flag', [x + 0.05 + L * u, y0 + H * a, z + o], [x + 0.05 + L * v, y0 + H * a, z + o], [x + 0.05 + L * v, y0 + H * t, z + o], [x + 0.05 + L * u, y0 + H * t, z + o], c, undefined, [u, a, v, t]);
      b.cyl('flat', x, y, z, 0.08, 0.04, h, 5, '#8a6a48'); b.blob('flat', x, y + h, z, 0.12, 0.12, 0.12, '#c99a35', '#ffe28d', r, 0, 6, 4);
      for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; if (Array.isArray(f)) f.forEach((c, k) => q(u, v, k / f.length, (k + 1) / f.length, c)); else { q(u, v, 0, 1, f.ground); if (f.cross) { q(u, v, 0.4, 0.6, f.cross, 0.015); q(u, v, 0.4, 0.6, f.cross, -0.015); if (i === 2) { q(0.28, 0.42, 0, 1, f.cross, 0.02); q(0.28, 0.42, 0, 1, f.cross, -0.02); } } } }
    };
    const help = { place, home, row, tree, free, flagOn, r, b, S, high };

    for (const [id, o] of Object.entries(spec.sites)) {
      const [x, z, ry] = typeof o.at === 'string' ? SLOTS[o.at] : o.at, kind = o.kind || 'house', [w, d] = [o.w || SIZE[kind][0], o.d || SIZE[kind][1]], out = porch(o), q = { ...o, w, d };
      place(id, x, z, ry, { w, d, doorX: o.doorX || 0, doorZ: out + 0.1, trigger: out + (kind === 'house' ? 1.5 : 1.8), top: o.top2 || 8, s: { ...(kind === 'church' ? { z: out, x: (o.tower || 6.4) / 2 + 0.6, y: 3.2 } : {}), ...o.s } }, () => { (o.draw || DRAW[kind])(W, S, { doorX: 0, ...q }); o.more?.(W, K, help, q); });
    }
    spec.before?.(W, K, help);
    for (const [a, e, at, side, o] of spec.rows || ROWS) row(a, e, at, side, o); for (const [a, e, at, side, o] of spec.more || []) row(a, e, at, side, o);

    /* the square */
    const mid = spec.square === undefined ? 'cross' : spec.square; if (mid === 'cross') b.at(0, 0, 2, 0, () => { b.lathe('stone', 0, 0, 0, [[2.2, 0], [2.2, 0.3], [1.6, 0.3], [1.6, 0.6], [1, 0.6], [1, 0.9]], 8, S.trim, { flat: true }); b.lathe('stone', 0, 0.9, 0, [[0.34, 0], [0.26, 0.4], [0.2, 4], [0.42, 4.3], [0.1, 5.2]], 8, S.trim); W.round(0, 0, 2, 4); });
    if (mid === 'well') { K.conduit(W, 0, 2); } if (mid === 'pump') b.at(0, 0, 2, 0, () => { b.lathe('stone', 0, 0, 0, [[1.7, 0], [1.7, 0.9], [1.4, 0.9], [1.4, 0.35]], 12, S.trim, { cap: false }); b.box('timber', 0, 0, 0, 0.4, 2.6, 0.4, '#6b4a30'); b.box('timber', 0.8, 2, 0, 1.6, 0.12, 0.12, '#4a3324', { skip: '' }); W.round(0, 0, 1.7, 2); });
    if (spec.stalls !== false) (spec.stalls || [[-13, 9, 0.35, 0], [-8, 13, 0.1, 4], [13, -15, -0.8, 2], [12, 10, -0.3, 1]]).forEach(([x, z, t, i]) => { if (free(x, z, 1.4)) K.stall(W, x, z, t, i); });
    for (const [x, z] of spec.lamps || [[-18, 14], [18, -18], [-6, 18.6], [6, 18.6], [-36, 23], [36, 24.5], [-7, 45.2], [11, 45], [-30, 57.6], [6, 57.8], [38, 57.8], [58, 57.6], [-54, 57.6], [-43, -26], [43, -26]]) if (free(x, z, 0.4)) lampPost(W, x, z, 2.9);
    if (!spec.bare) for (const [x, z] of [[-10, -4.6], [9, 4]]) if (free(x, z, 1)) K.bench(W, x, z); if (!spec.bare && free(16, 2, 1.6)) K.cart(W, 16, 2.4, 0.5, 'sacks');

    /* the quay */
    if (spec.beach) for (let x = -140; x < 140; x += 10) { const at = (q, z) => [q, 0.03 - ((z - 57) / 17) ** 1.5 * 4, z + (z > 60 ? Math.sin(q * 0.21) * 0.8 : 0)]; for (const [z0, z1] of [[57, 60], [60, 64], [64, 69], [69, 75]]) b.quad('flat', at(x, z1), at(x + 10, z1), at(x + 10, z0), at(x, z0), mul(spec.beach, z0 > 60 ? 0.8 : 1), mul(spec.beach, z0 > 60 ? 0.9 : 1)); }
    else for (let x = -140; x < 140; x += 20) b.at(x + 10, 0, QUAY, 0, () => { b.quad('stone', [-10, -6, 0], [10, -6, 0], [10, 0, 0], [-10, 0, 0], '#5c6a5c', mul(S.trim, 0.9)); if (Math.abs(x + 10) < 70) { if (spec.woodQuay) b.box('planks', 0, -0.14, -0.6, 20, 0.2, 1.7, '#a98a62', { skip: 'b', turn: true }); else b.box('stone', 0, -0.1, -0.4, 20, 0.22, 1, S.trim, { skip: 'b' }); for (let i = 0; i < 4; i++) b.box('timber', -7.5 + i * 5, -5, 0.2, 0.34, 5.4, 0.34, '#6d5238'); } });
    if (spec.jetty !== false) { b.at(-19, 0, 71.5, 0, () => { b.box('planks', 0, -0.2, 0, 3.4, 0.24, 25, '#b18f62', { skip: '' }); for (let z = -10; z <= 12; z += 3.2) for (const s of [-1, 1]) b.cyl('timber', s * 1.65, -6, z, 0.2, 0.17, 7, 7, '#6d5238'); }); K.crate(W, -18, 81.8, 0.8, 0, 0.2); K.barrel(W, -20, 82); lampPost(W, -17.7, 74, 2.7); }
    if (!spec.bare) quayside(W, spec, r);

    spec.extras?.(W, K, help);
    for (const [k, x, z, s = 1] of T.town) if (free(x, z, 0.7)) tree(k, x, z, s);
    for (let i = 0; i < (high ? T.n : T.n * 0.45); i++) { const a = r() * N, far = 74 + r() * 80, x = Math.cos(a) * far * 1.25, z = 30 - Math.sin(a) * far * 1.15; if ((Math.abs(x) < 69 && z > -66) || z > 54) continue; trees.push([pick(r, T.wild), x, z, 0.85 + r() * 0.5, r() * 6.28]); }
    const [lo, hi] = T.bushColours || ['#33502a', ['#7d9a4a', '#93a955', '#6f8f3e']]; for (let i = 0; i < (high ? T.bushes : T.bushes * 0.4); i++) { const s = pick(r, [-1, 1]), x = r() < 0.5 ? s * (70 + r() * 60) : -70 + r() * 140, z = Math.abs(x) > 69 ? -80 + r() * 130 : -72 - r() * 34; b.blob('flat', x, 0.4, z, 0.9 + r() * 1.5, 0.7 + r(), 0.9 + r() * 1.5, lo, pick(r, hi), r, 0.25, 7, 4); }
    return { W, swapped: {} };
  }

  function groundMask(W, high) { // red: stone paving, green: grass, blue: the dark at the foot of the walls
    const k = high ? 4 : 2.5, wd = Math.round((AREA.maxX - AREA.minX) * k), ht = Math.round((AREA.maxZ - AREA.minZ) * k), [c, g] = canvas(wd, ht), r = rng(78); g.fillStyle = '#000'; g.fillRect(0, 0, wd, ht); g.scale(k, k); g.translate(-AREA.minX, -AREA.minZ); const soft = (col, blur) => { g.fillStyle = g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * k; };
    if (G.grass) { soft('rgb(0,235,0)', 5); g.fillRect(-140, -110, 280, 170); } soft('rgb(0,0,0)', 3); g.lineCap = g.lineJoin = 'round'; if (G.grass && G.yards !== false) { g.fillRect(-66, -60, 132, 118); } const lines = () => { for (const [x0, z0, x1, z1, w] of streets) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); } }; lines();
    if (G.paved) { soft(`rgb(${Math.round(255 * G.paved)},0,0)`, 1.5); lines(); g.fillRect(-66, 43, 132, 17); } for (const [x0, z0, x1, z1] of G.lawns || []) { soft('rgb(0,235,0)', 2); g.fillRect(x0, z0, x1 - x0, z1 - z0); }
    soft('rgb(0,130,0)', 2); for (let i = 0; i < 130; i++) { g.globalAlpha = 0.22; g.beginPath(); g.ellipse(-62 + r() * 124, -56 + r() * 96, 0.6 + r() * 1.8, 0.4 + r(), r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; g.shadowBlur = 0; g.globalCompositeOperation = 'lighter';
    for (const f of W.feet) { g.save(); g.translate(f.x, f.z); g.rotate(-(f.rot || 0)); for (const [grow, a] of f.r ? [[0.7, 60], [0.3, 50]] : [[1.9, 28], [1.1, 34], [0.5, 50]]) { g.fillStyle = `rgb(0,0,${f.light ? a * 0.6 : a})`; if (f.r) { g.beginPath(); g.arc(0, 0, f.r + grow, 0, 7); g.fill(); } else g.fillRect(-f.hw - grow, -f.hd - grow, f.hw * 2 + grow * 2, f.hd * 2 + grow * 2); } g.restore(); }
    const t = toTexture(c, { repeat: false, srgb: false }); t.flipY = false; t.generateMipmaps = true; return t;
  }

  function townMap(W) {
    const B = { minX: -74, maxX: 74, minZ: -74, maxZ: 94 }, k = 6, w = (B.maxX - B.minX) * k, h = (B.maxZ - B.minZ) * k, [c, g] = canvas(w, h), r = rng(6), P = { paper: '#ecd9a8', street: '#f8ecca', water: '#8fb4b4', house: '#c98a68', door: '#dcae48', ...spec.map };
    g.fillStyle = P.paper; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(255,246,212,.18)' : 'rgba(150,105,50,.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
    g.save(); g.scale(k, k); g.translate(-B.minX, -B.minZ); g.strokeStyle = P.street; g.lineCap = 'round'; for (const [x0, z0, x1, z1, wd] of streets) { g.lineWidth = wd; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); }
    g.fillStyle = P.water; g.fillRect(-90, 60, 180, 60); g.strokeStyle = 'rgba(38,80,100,.45)'; g.lineWidth = 0.35; for (let i = 0; i < 60; i++) { const x = -72 + r() * 140, z = 64 + r() * 28; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 1.5, z - 1.2, x + 3, z); g.quadraticCurveTo(x + 4.5, z + 1.2, x + 6, z); g.stroke(); }
    if (spec.jetty !== false) { g.fillStyle = '#c2a16c'; g.fillRect(-20.6, 60, 3.2, 24); } spec.mapWater?.(g); g.strokeStyle = '#4d3520'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-74, 60); g.lineTo(74, 60); g.stroke();
    for (const p of W.plan) { g.save(); g.translate(p.x, p.z); g.rotate(-p.rot); g.lineWidth = 0.4; g.strokeStyle = '#5a3b22'; g.fillStyle = p.id ? P.door : P.house; g.fillRect(-p.w / 2, -p.d / 2, p.w, p.d); g.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d); if (!p.id) { g.lineWidth = 0.25; g.beginPath(); g.moveTo(-p.w / 2, 0); g.lineTo(p.w / 2, 0); g.stroke(); } g.restore(); }
    for (const [, x, z, s] of W.trees) { if (Math.abs(x) > 72 || z < -72) continue; g.strokeStyle = '#42592c'; g.fillStyle = 'rgba(92,120,58,.8)'; g.lineWidth = 0.35; g.beginPath(); g.arc(x, z, 1.8 * s, 0, 7); g.fill(); g.stroke(); }
    g.textAlign = 'center'; for (const [t, x, z, s, col] of spec.labels || []) { g.fillStyle = col || '#1f4a60'; g.font = `italic ${s}px Georgia, serif`; g.fillText(t, x, z); } g.restore();
    g.strokeStyle = '#6b4826'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); return { image: c, bounds: B };
  }

  /** What stands behind the town and across the water: hills too big for the batches. */
  function scenery(scene, high) {
    hills(scene, high, spec.ridges || [], spec.hills || ['#6f8a4c', '#5c7a52', '#6f7f7c']);
    const e = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).rotateX(-P2).translate(0, -0.35, -292), new THREE.MeshLambertMaterial({ color: spec.plain || '#6f8a4c' })); e.name = 'plain'; scene.add(e); spec.view?.(scene, high);
  }

  const folk = { nodes, ways, barks: spec.barks, look: spec.look, guard: spec.guard || { coat: 0x4a4f5c, trim: 0x8a2f2a, hose: 0x3a3a40, hatStyle: 'helmet', beard: 'short', hair: 0x6a4a2c, skin: 0xe8c0a0, item: 'halberd', boots: true, build: 'broad' }, people: spec.people, street: spec.street || [[-8, 53.4], [-4, -13], [8, 12], [-10, 4]], at: spec.at || {}, guards: spec.guards || [[4.4, -24.6, 0], [57.6, 54.4, 0]], chat: spec.chat || [[-6.6, -4.4, 0.6], [-5.4, -3.4, -2.4], [9.4, 47.6, 1], [10.6, 48.2, -2.2]],
    place: spec.placeOf || ((w) => (w.z > 40 ? 'quay' : w.kind === 'stall' ? 'square' : w.z < -14 && Math.abs(w.x) < 22 ? 'church' : 'any')), walkers: spec.walkers || 30, pigeons: [[6, -12], [-12, 4]], hens: spec.hens || [-14, -14], dog: [6, 51] };
  return {
    pack: spec.pack,
    id: spec.id, name: spec.name, SIGNS: spec.signs, prompts: Object.fromEntries(Object.entries(spec.houses).map(([k, v]) => [k, v.prompt])), build, groundMask, townMap, WALK: walk, SPAWN: spec.spawn || { x: 5, z: 51, yaw: Math.PI }, GATE: !!spec.spawn, STREETS: streets, SHIP_BERTH: spec.berth || { x: 22, z: 66.3 }, anchored: !!spec.berth, TREES: T.list, mill: null, scenery, folk,
    ground: { tint: G.tint }, water: { far: 420, deep: [0.03, 0.12, 0.17], shallow: [0.10, 0.27, 0.30], lamps: 0.25, ...spec.water }, boats: spec.boats || [(b) => { K.rowBoat(b, -23.4, 68, 0.2, '#8a5a3a', 0); K.rowBoat(b, -14.4, 76, -0.3, '#4a6a78', 0); }, (b) => { K.rowBoat(b, -46, 64, 1.5, '#a87245', 0); K.rowBoat(b, 48, 66, 1.2, '#5f7a5a', 0); K.rowBoat(b, 8, 96, 2.2, '#8a4a32', 0); }],
  };
}

/** Townspeople for the streets of a cold sea: look(r, i). colours: coats; hats: { women: [...], men: [...] }. */
export const peopleOf = ({ skins = [0xf0c8a4, 0xe8bc98, 0xf4d2b2], hairs = [0xb88a50, 0x7a5030, 0x4a3020, 0xd8b070], coats, women = ['hood', 'coif', 'hood', 'none'], men = ['flat', 'brim', 'flat', 'none'], aprons = 0.35, cloaks = 0.25, beards = ['none', 'full', 'short', 'moustache'], items = 0.3, tunic = false }) => (r, i) => {
  const gown = r() < 0.46, child = i % 9 === 8, coat = pick(r, coats); return { build: child ? 'child' : pick(r, ['slim', 'slim', 'broad']), skin: pick(r, skins), hair: pick(r, hairs), hairStyle: pick(r, gown ? ['bun', 'long', 'bun'] : ['short', 'long', 'short']), beard: child || gown ? 'none' : pick(r, beards), coat, trim: pick(r, [0xf4efe2, 0xcfc4aa, 0x2b2a2e]), hose: pick(r, [0x4a4238, 0x5d5040, 0x2f3a44, 0x6a5a48]), dress: gown ? coat : null, apron: r() < aprons ? pick(r, [0xf4efe2, 0xd8cdb4]) : null, cloak: r() < cloaks ? pick(r, coats) : null, hatStyle: pick(r, gown ? women : men), hat: pick(r, gown ? [0xf8f4ea, 0xe8e0cc, 0x5a4a3c] : [0x3a3028, 0x4a5058, 0x6a3a2c, 0x2b2a2e]), ruff: false, tunic, item: r() < items ? 'basket' : null };
};

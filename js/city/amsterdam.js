/**
 * Amsterdam on foot, 1588. The same frame as London (js/city/town.js): x east, z south, metres, the harbour beyond z = 60.
 * The Damrak runs up from the harbour between two rows of gabled houses, under a drawbridge and a plank bridge, to the Dam with the weigh
 * house and the old town hall. The Old Church stands to the east, the yards of the Lastage to the west. Everything is flat.
 */
import * as THREE from 'three';
import { Batch, mul } from '../gfx/batch.js';
import { rng, canvas, toTexture } from '../gfx/textures.js';
import { createWorks, gableRoof, gableRoofZ, hipRoof, lantern, lampPost, door, wall, panel, goods, windowAt, chimney, awning } from './kit.js';
import { styled } from './styles.js';
import { buildingLayers, withBuildingLayers } from './building-layers.js';
import { sign } from './landmarks.js';
import { AREA, QUAY, newMill } from './town.js';
import * as K from './props.js';
import { HOUSES, TOWNSFOLK } from '../game/data/amsterdam.js';

const P2 = Math.PI / 2, N = Math.PI, pick = (r, a) => a[(r() * a.length) | 0];
const BRICKS = ['#e4d6c8', '#cdbfb2', '#f0dcc0', '#b3a7a0', '#dcc8bc', '#c9b8a2', '#a49892'], STONE = '#f6ead0', TILES = ['#e6cfc0', '#cfb9ae', '#b4a4a0', '#8f98a4', '#dcc6ac'];
const SHUT = ['#2f5a4a', '#7a2f2a', '#2f4f6b', '#8a6a2c', '#3f3a44'], TAR = '#4a3b30', WATER = '#3f6466';

/** The Damrak: from the harbour to the Dam, and the two bridges over it. */
const CANAL = { x: 6, z0: 6, z1: QUAY }, BRIDGES = [{ z: 45, w: 5 }, { z: 20, w: 4.6 }];
const WALK = [{ x0: -66, x1: 66, z0: -60, z1: 59.1 }, { x0: 36.4, x1: 39.6, z0: 50, z1: 80.4 }];
const SPAWN = { x: 11, z: 52, yaw: Math.PI };
const SHIP_BERTH = { x: 22, z: 66.3 };
const STREETS = [[-66, 51, 66, 51, 17], [-10, 50, -10, 0, 8], [10, 50, 10, 0, 8], [-60, 20, 60, 20, 7], [0, 4, 0, -28, 48], [-38, 46, -38, -52, 7], [38, 46, 38, -52, 7], [0, -26, 0, -56, 8], [-60, -17, 60, -17, 7], [-60, -55, 60, -55, 7]];
const SIGNS = { kade: ['Pile Money', '#1f4f6b', 'harbour'], waag: ['Weigh House', '#8a3b26', 'market'], kaart: ['Open Compass', '#23405a', 'library', 'maps'], herberg: ['Dry Herring', '#7a4a1f', 'tavern'], kerk: ['Old Church', '#5b5344', 'church'], werf: ['The Lastage', '#4a5a36', 'shipyard'] };

/* ------------------------------------------------------------------ houses */
/** A tall window with small panes above and a wooden shutter below, as the Dutch built them. In a wall frame. */
function kozijn(W, x, y, w, h, c) {
  const { b } = W; windowAt(W, x, y, w, h, { frame: '#efe6d2', sill: true, z: 0.04 }); b.beam('timber', x - w / 2, y + h * 0.48, x + w / 2, y + h * 0.48, 0.1, 0.12, '#efe6d2'); b.box('stone', x, y + h + 0.05, 0.05, w + 0.3, 0.22, 0.1, STONE, { skip: 'b' });
  if (W.r() < 0.6) b.box('planks', x, y + 0.02, 0.1, w * 0.96, h * 0.44, 0.06, c, { skip: 'b' });
  else for (const s of [-1, 1]) b.at(x + s * (w / 2 + 0.04), y, 0.05, s * -0.35, () => b.box('planks', s * w * 0.2, 0, 0, w * 0.4, h * 0.46, 0.05, c, { skip: '' }));
}
/** A gable that climbs to the ridge in steps, with a stone on each. In a wall frame, foot at y. */
function steps(W, w, y, rh, c, { mat = 'brick', n = Math.max(4, Math.round(w / 1.05)), deep = 0.42, hatch = true } = {}) {
  const { b } = W, sh = (rh + 0.55) / n, c2 = mul(c, 1.05);
  for (let i = 0; i < n; i++) { const q = Math.max(0.9, w * (1 - i / n) + 0.12), Y = y + i * sh; b.box(mat, 0, Y, -deep / 2 + 0.03, q, sh + 0.02, deep, i % 2 ? c : c2, { skip: 'd' }); const nx = i === n - 1 ? 0 : Math.max(0.9, w * (1 - (i + 1) / n) + 0.12), s = (q - nx) / 2; if (nx) for (const e of [-1, 1]) b.box('stone', e * (q / 2 - s / 2), Y + sh, -deep / 2 + 0.03, s + 0.12, 0.13, deep + 0.12, STONE, { skip: '' }); else b.box('stone', 0, Y + sh, -deep / 2 + 0.03, q + 0.14, 0.15, deep + 0.12, STONE, { skip: '' }); if (i && i < n - 1) b.box('stone', 0, Y - 0.05, 0.05, q, 0.1, 0.05, STONE, { skip: 'b' }); }
  if (hatch) { const y0 = y + rh * 0.2; b.quad('planks', [-0.55, y0, 0.06], [0.55, y0, 0.06], [0.55, y0 + 1.25, 0.06], [-0.55, y0 + 1.25, 0.06], '#3f3a2c', '#6d5a3c'); b.box('stone', 0, y0 + 1.25, 0.06, 1.5, 0.18, 0.1, STONE, { skip: 'b' });
    b.box('timber', 0, y + rh * 0.68, 0.6, 0.2, 0.22, 1.5, TAR, { skip: '' }); b.pole('flat', [0, y + rh * 0.68, 1.2], [0, y + rh * 0.68 - 0.9, 1.2], 0.02, 0.02, 3, '#3a2c1d'); b.blob('flat', 0, y + rh * 0.68 - 0.95, 1.2, 0.1, 0.12, 0.1, '#2b2723', '#4a443c', W.r, 0, 5, 3); }
}
/** A town house, narrow and high, with its gable to the street. kind: 'brick' | 'wood' (the old kind, tarred, each floor leaning out a little). */
function pand(W, { w, d, floors = 2, c, tile, kind = 'brick', sides = '', shop = false, collide = true, plain = false, doorX }) {
  const { b, r } = W, brick = c || pick(r, BRICKS), roof = tile || pick(r, TILES), sh = pick(r, SHUT), h0 = 3.5, h1 = 2.85, h = h0 + h1 * (floors - 1), rh = w * 0.78, dx = doorX ?? (r() < 0.5 ? -1 : 1) * (w / 2 - 1.15);
  if (kind === 'wood') {
    const wc = pick(r, ['#6d4c36', '#58443a', '#7d5a40', '#4d5a50']); for (const s of 'brl') wall(b, s, w, d, (q) => panel(b, 'brick', 0, 0, q, h, brick, 0.7, 0.85));
    wall(b, 'f', w, d, () => { b.box('planks', 0, 0, 0.06, w, h0, 0.12, wc, { skip: 'bd' }); door(W, dx, 1.15, 2.4, { c: sh, lamp: !plain && r() < 0.6, z: 0.14 }); const x = -Math.sign(dx) * (w / 2 - (w - 1.7) / 2 - 0.2); windowAt(W, x, 0.95, Math.max(1.1, w - 3), 1.8, { frame: '#e9dcc0', z: 0.15 });
      for (let f = 1; f < floors; f++) { const y = h0 + h1 * (f - 1), o = 0.28 * f; b.box('planks', 0, y, o / 2, w, h1, o + 0.16, wc, { skip: '' }); b.box('timber', 0, y - 0.1, o + 0.1, w + 0.1, 0.24, 0.24, mul(wc, 0.7), { skip: '' }); b.at(0, 0, o + 0.09, 0, () => { const n = Math.max(2, Math.round(w / 1.7)); for (let i = 0; i < n; i++) windowAt(W, -w / 2 + w * (i + 0.5) / n, y + 0.75, Math.min(1.1, w / n - 0.35), 1.45, { frame: '#e9dcc0' }); }); }
      const o = 0.28 * floors; b.at(0, 0, o, 0, () => { b.tri('planks', [-w / 2, h, 0.05], [w / 2, h, 0.05], [0, h + rh, 0.05], mul(wc, 0.9), wc); b.box('timber', 0, h - 0.1, 0.04, w + 0.1, 0.24, 0.24, mul(wc, 0.7), { skip: '' }); windowAt(W, 0, h + rh * 0.18, 0.95, 1.05, { frame: '#e9dcc0', z: 0.09 }); for (const s of [-1, 1]) b.beam('timber', s * (w / 2 + 0.15), h - 0.15, 0, h + rh + 0.12, 0.26, 0.14, mul(wc, 0.6), 0.02); }); });
    b.at(0, 0, 0.14 * floors, 0, () => gableRoofZ(W, w, d + 0.28 * floors, h, rh, { c: roof, over: 0, eave: 0.18, sag: 0.03, barge: TAR, gable: () => {} })); wall(b, 'b', w, d, () => b.tri('brick', [-w / 2, h, 0], [w / 2, h, 0], [0, h + rh, 0], brick));
  } else {
    for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'brick', 0, 0, q, h, brick, 0.72, 0.92); });
    wall(b, 'f', w, d, () => {
      b.box('stone', 0, 0, 0.04, w, 0.5, 0.08, '#cfc3ac', { skip: 'bd' }); for (let f = 1; f <= floors; f++) b.box('stone', 0, h0 + h1 * (f - 1) - 0.12, 0.05, w, 0.18, 0.1, STONE, { skip: 'b' }); for (const e of [-1, 1]) for (let y = 0.9; y < h - 0.4; y += 1.15) b.box('stone', e * (w / 2 - 0.2), y, 0.03, 0.4, 0.24, 0.06, STONE, { skip: 'bd' });
      if (shop) { const q = w - 2.6, x = -Math.sign(dx) * 1.15; windowAt(W, x, 1.0, q, 1.9, { frame: '#efe6d2', z: 0.05 }); b.box('planks', x, 0.85, 0.4, q + 0.1, 0.09, 0.8, '#c49a68', { skip: '', turn: true }); goods(W, x, 0.94, 0.42, q - 0.2, 0.5, 5); awning(b, x, 3.05, 0.05, q + 0.3, 1.25, 0.6, pick(r, [['#b5402f', '#f3e2bd'], ['#2f6070', '#efe0bb'], ['#c98a2c', '#f6ead0']])); W.solid(x, d / 2 + 0.4, q, 0.8, 1); }
      else { const n = Math.max(1, Math.round((w - 1.9) / 1.6)), a = -Math.sign(dx), x0 = dx + a * 1.05, q = w - 1.15 - 1.05; for (let i = 0; i < n; i++) kozijn(W, x0 + a * q * (i + 0.5) / n, 0.95, Math.min(1.1, q / n - 0.35), 1.95, sh); }
      door(W, dx, 1.15, 2.35, { c: sh, frame: '#e9dcc0', steps: 2, lamp: !plain && r() < 0.5 });
      for (let f = 1; f < floors; f++) { const n = Math.max(2, Math.round(w / 1.8)); for (let i = 0; i < n; i++) kozijn(W, -w / 2 + w * (i + 0.5) / n, h0 + h1 * (f - 1) + 0.6, Math.min(1.05, w / n - 0.5), 1.75, sh); }
      steps(W, w, h, rh, brick);
    });
    wall(b, 'b', w, d, () => b.tri('brick', [-w / 2, h, 0], [w / 2, h, 0], [0, h + rh, 0], mul(brick, 0.9))); b.at(0, 0, -0.2, 0, () => gableRoofZ(W, w, d - 0.4, h, rh, { c: roof, over: 0, eave: 0.12, sag: 0, barge: TAR, n: 1, gable: () => {} }));
  }
  for (const s of sides) wall(b, s, w, d, (q) => { for (let f = 0; f < floors; f++) for (const x of [-q * 0.26, q * 0.18]) if (r() < 0.75) windowAt(W, x, (f ? h0 + h1 * (f - 1) : 0.5) + 0.75, 0.85, 1.35, { frame: '#e9dcc0' }); });
  chimney(W, (r() < 0.5 ? -1 : 1) * w * 0.22, -d * 0.25, h + rh * 0.45, rh * 0.75 + 0.4, { w: 0.6, d: 0.8, c: mul(brick, 1.1), pots: 1, smoke: r() < 0.25 }); if (collide) W.solid(0, 0, w, d, h + 3, 0.5); return { dx, c: brick, roof, shop };
}
/** The flag of the Prince's men: orange, white and blue. */
function prince(W, x, y, z, h, L = 2.8, H = 1.7) {
  const { b } = W, y0 = y + h - H - 0.1, n = 7; b.cyl('flat', x, y, z, 0.08, 0.04, h, 5, '#8a6a48'); b.blob('flat', x, y + h, z, 0.12, 0.12, 0.12, '#c99a35', '#ffe28d', W.r, 0, 6, 4);
  for (let i = 0; i < n; i++) for (const [k, c] of ['#2f5a94', '#f7f0e0', '#e8842c'].entries()) { const u = i / n, v = (i + 1) / n; b.quad('flag', [x + 0.05 + L * u, y0 + H * k / 3, z], [x + 0.05 + L * v, y0 + H * k / 3, z], [x + 0.05 + L * v, y0 + H * (k + 1) / 3, z], [x + 0.05 + L * u, y0 + H * (k + 1) / 3, z], c, undefined, [u, k / 3, v, (k + 1) / 3]); }
}
/** A pointed church window in a wall frame. */
const lancet = (b, x, y, w, h) => { b.quad('gothic', [x - w / 2, y, 0.05], [x + w / 2, y, 0.05], [x + w / 2, y + h, 0.05], [x - w / 2, y + h, 0.05], '#e8eef0', '#fff', [0, 0, 1, 1]); };

/* ------------------------------------------------------------------ the town */
function build(ctx, high, pack = null) {
  const r = rng(1578), b = new Batch(high ? 92 : 140), W = createWorks(b, r, high, pack), trees = W.trees = []; W.plan = []; const atlas = W.atlas = ctx.signs;
  const tree = (k, x, z, s = 1, solid = true) => { trees.push([k, x, z, s * (0.85 + r() * 0.3), r() * 6.28]); if (solid) W.round(x, z, 0.4, 4, false); };
  /** A house with a door that opens. draw(w, d) in its own frame, front at +d/2. */
  const place = (id, x, z, ry, { w, d, doorX = 0, trigger = 1.6, doorZ = 0, top = 6, s }, draw) => {
    b.at(x, 0, z, ry, () => {
      draw(w, d); sign(W, atlas, id, s.x, s.y, d / 2 + (s.z ?? 0.05), { ...s, bz: d / 2 + (s.bz ?? 0.05) });
      const t = W.world(doorX, 0, d / 2 + trigger), p = W.world(doorX, 0, d / 2 + doorZ);
      W.doors[id] = { id, x: t[0], z: t[2], doorX: p[0], doorZ: p[2], yaw: ry, top, spots: [[3, 2.6], [-3, 2.6], [4.2, 3.2], [-4.2, 3.2], [2.2, 4], [-2.2, 4]].map(([a, c]) => W.world(doorX + a, 0, d / 2 + doorZ + c)) };
    }); W.plan.push({ x, z, w, d, rot: ry, id });
  };
  const home = (x, z, ry, o) => { b.at(x, 0, z, ry, () => withBuildingLayers(b, buildingLayers({ culture: 'dutch', town: 'amsterdam', x, z, functionId: o.shop ? 'shop-house' : 'dwelling' }), () => (o.kind === 'wood' ? pand(W, o) : styled(W, 'dutch', o, () => pand(W, o))))); W.plan.push({ x, z, w: o.w, d: o.d, rot: ry, kind: 'house' }); };
  /** A row of houses from a to b along a street: at = the line of the fronts, side = where they look. */
  const row = (a, e, at, side, { d = 8.5, tall = 0.45, wood = 0.2, shop = 0.2, ends = true } = {}) => {
    const L = Math.abs(e - a), n = Math.max(1, Math.round(L / 6)), dir = Math.sign(e - a), raw = Array.from({ length: n }, () => 0.85 + r() * 0.3), sum = raw.reduce((p, q) => p + q, 0); let p = a;
    raw.forEach((q, i) => { const w = q / sum * L, m = p + dir * w / 2, o = { w: w - 0.06, d, floors: r() < tall ? 3 : 2, kind: r() < wood ? 'wood' : 'brick', shop: r() < shop && w > 5.2, sides: ends && (i === 0 || i === n - 1) ? 'lr' : '' }; p += dir * w; if (side === 's') home(m, at - d / 2, 0, o); if (side === 'n') home(m, at + d / 2, N, o); if (side === 'e') home(at - d / 2, m, P2, o); if (side === 'w') home(at + d / 2, m, -P2, o); });
  };

  /* the six houses */
  place('kade', -23, 55.4, N, { w: 9, d: 5.6, doorZ: 0.1, trigger: 1.4, s: { x: 5.2, y: 3.5, z: -0.2, bx: -2.9, by: 1.0, bz: 0.12, board: false } }, (w, d) => {
    for (const s of 'fbrl') wall(b, s, w, d, (q) => { b.box('planks', 0, 0.3, 0, q, 2.7, 0.12, '#5f7f8a', { turn: true, skip: 'bd' }); b.box('timber', 0, 0, 0.02, q, 0.3, 0.16, TAR, { skip: 'bd' }); }); wall(b, 'f', w, d, () => { door(W, 0, 1.3, 2.35, { c: '#8a3b26', frame: '#efe6d2', z: 0.1 }); for (const x of [-2.8, 2.8]) windowAt(W, x, 1.1, 1.5, 1.2, { frame: '#efe6d2', z: 0.1, lit: true }); });
    for (const s of 'lr') wall(b, s, w, d, () => windowAt(W, 0, 1.1, 1.5, 1.2, { frame: '#efe6d2', z: 0.1 })); wall(b, 'b', w, d, () => { for (const x of [-2.6, 2.6]) windowAt(W, x, 1.1, 1.5, 1.2, { frame: '#efe6d2', z: 0.1 }); }); gableRoof(W, w, d, 3, 2.5, { c: '#e4d6c8', over: 0.3, eave: 0.6, sag: 0.05, barge: '#efe6d2', gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#5f7f8a') });
    chimney(W, -2.8, -0.6, 3.6, 2.6, { w: 0.6, d: 0.7, c: BRICKS[0], pots: 1, smoke: true }); W.solid(0, 0, w, d, 5, 0.4); prince(W, 3.6, 3.2, -1, 4.6); K.barrel(W, -3.6, d / 2 + 0.8); K.ropeCoil(W, 3.4, d / 2 + 0.9);
  });
  place('herberg', 31.5, 37.2, 0, { w: 12.4, d: 9.6, doorX: -1.2, doorZ: 0.1, trigger: 1.7, top: 9, s: { x: 5.4, y: 4.3, bx: -4.4, by: 3.1, board: false } }, (w, d) => {
    b.at(-w / 4, 0, 0, 0, () => pand(W, { w: w / 2, d, floors: 2, c: '#cdbfb2', tile: '#cfb9ae', collide: false, plain: true, doorX: w / 4 - 1.2 })); b.at(w / 4, 0, 0, 0, () => pand(W, { w: w / 2, d, floors: 3, c: '#ead8c0', tile: '#b4a4a0', sides: 'r', collide: false, shop: false, plain: true, doorX: 1.6 })); W.solid(0, 0, w, d, 11, 0.6);
    lantern(W, -2.6, 2.5, d / 2 + 0.4, true); for (const x of [-4.7, 5]) b.at(x, 0, d / 2 + 2.1, 0, () => K.bench(W, 0, 0, true)); K.barrel(W, 2.4, d / 2 + 0.8); K.barrel(W, 3.2, d / 2 + 0.9);
  });
  place('kaart', 28.6, -6, -P2, { w: 8.4, d: 9, doorX: -2.6, doorZ: 0.1, trigger: 1.7, top: 10, s: { x: 4.9, y: 4.2, board: false } }, (w, d) => {
    pand(W, { w, d, floors: 3, c: '#b3a7a0', tile: '#8f98a4', sides: 'lr', shop: true, plain: true, doorX: -2.6 }); // sheets drying in the window, and a globe over the door
    for (let i = 0; i < 4; i++) { const x = -0.4 + i * 1.02; b.quad('cloth', [x, 1.45, d / 2 + 0.32], [x + 0.8, 1.45, d / 2 + 0.32], [x + 0.8, 2.35, d / 2 + 0.28], [x, 2.35, d / 2 + 0.28], '#f7ecca', '#fff8e0'); b.quad('flat', [x + 0.12, 1.6, d / 2 + 0.34], [x + 0.55, 1.7, d / 2 + 0.34], [x + 0.62, 2.2, d / 2 + 0.31], [x + 0.2, 2.1, d / 2 + 0.31], ['#8fb0a4', '#c9a878', '#9ab0c0', '#b8b484'][i]); }
    b.box('flat', -2.6, 3.55, d / 2 + 0.35, 0.08, 0.08, 0.9, '#2d2622', { skip: '' }); b.blob('flat', -2.6, 3.95, d / 2 + 0.75, 0.42, 0.42, 0.42, '#2f5a72', '#7fb0b8', r, 0, 12, 8); b.at(-2.6, 3.95, d / 2 + 0.75, 0.4, () => b.lathe('flat', 0, -0.03, 0, [[0.52, 0], [0.52, 0.06]], 16, '#d8a83c', { cap: false }), 0.4);
  });
  place('waag', 0, -13, 0, { w: 13, d: 11, doorZ: 0.5, trigger: 2, top: 10, s: { x: 6.9, y: 4.6, board: false } }, (w, d) => {
    for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'stone', 0, 0, q, 4.4, '#f3e6c8', 0.78, 0.95); b.box('stone', 0, 4.3, 0.08, q + 0.3, 0.3, 0.24, STONE, { skip: 'b' }); panel(b, 'brick', 0, 4.6, q, 3.2, '#e4d6c8', 0.95, 0.9); b.box('stone', 0, 7.6, 0.12, q + 0.5, 0.36, 0.34, STONE, { skip: 'b' }); const n = q > 12 ? 4 : 3; for (let i = 0; i < n; i++) kozijn(W, -q / 2 + q * (i + 0.5) / n, 5.2, 1.2, 1.9, '#7a2f2a'); });
    for (const s of 'fblr') wall(b, s, w, d, (q) => { for (const x of s === 'f' || s === 'b' ? [-3.9, 0, 3.9] : [-2.6, 2.6]) { door(W, x, 2.2, 2.9, { arch: true, stone: true, c: x ? '#4a5a46' : '#7a2f2a', lamp: false }); b.box('timber', x, 4.45, 0.6, 0.2, 0.22, 1.5, TAR, { skip: '' }); if (x) { const y = 1.5; b.pole('flat', [x, 4.4, 1.2], [x, 3.4, 1.2], 0.03, 0.03, 4, '#2b2723'); b.box('flat', x, 3.36, 1.2, 1.7, 0.08, 0.08, '#2b2723', { skip: '' }); for (const e of [-0.8, 0.8]) { for (const z of [-0.25, 0.25]) b.pole('flat', [x + e, 3.36, 1.2], [x + e + z, y, 1.2 + z], 0.015, 0.015, 3, '#3a2c1d'); b.box('planks', x + e, y - 0.1, 1.2, 0.75, 0.1, 0.75, '#b98a55', { skip: '' }); } b.lathe('flat', x + 0.8, y, 1.2, [[0.3, 0], [0.34, 0.12], [0.3, 0.24]], 12, '#f0b83c'); b.lathe('flat', x - 0.8, y, 1.2, [[0.16, 0], [0.2, 0.2], [0.1, 0.34]], 8, '#3b3d42'); } } });
    hipRoof(W, w, d, 7.9, 4.2, { c: '#8f98a4', eave: 0.6 }); b.lathe('lead', 0, 11.6, 0, [[1.1, 0], [1.1, 1.2], [1.3, 1.3], [0.8, 1.9], [0.15, 2.6], [0.04, 3.6]], 8, '#a7cdc6', { flat: true }); W.solid(0, 0, w, d, 13, 0.6); lantern(W, 1.7, 2.6, d / 2 + 0.4, true); lantern(W, -1.7, 2.6, d / 2 + 0.4, true);
    for (const [x, z] of [[-8.6, 3.4], [-9.2, 4.6], [8.8, 3]]) { b.box('planks', x, 0.35, z, 1.6, 0.1, 1.1, '#c79a63', { skip: '' }); for (let i = 0; i < 6; i++) b.lathe('flat', x - 0.48 + (i % 3) * 0.48, 0.45 + (i > 2 ? 0.25 : 0), z - 0.1, [[0.2, 0], [0.25, 0.12], [0.2, 0.24]], 10, i % 2 ? '#e8a92e' : '#c8402e'); W.round(x, z, 0.9, 1); }
  });
  place('kerk', 50, -38, 0, { w: 17, d: 30, doorZ: 6.6, trigger: 8.2, top: 9, s: { x: 5.4, y: 3.2, z: 6.05, board: false } }, (w, d) => {
    const h = 9.5, c = '#cbbcb0'; for (const s of 'fbrl') wall(b, s, w, d, (q) => { panel(b, 'brick', 0, 0, q, h, c, 0.7, 0.92); b.box('stone', 0, 0, 0.06, q, 0.8, 0.12, '#cfc3ac', { skip: 'bd' }); });
    for (const s of 'lr') wall(b, s, w, d, () => { for (const x of [-11, -5.5, 0, 5.5, 11]) { lancet(b, x, 2.4, 2.4, 6); b.box('brick', x + 2.75, 0, 0.5, 0.9, h - 1.2, 1, mul(c, 0.95), { skip: 'b' }); b.box('stone', x + 2.75, h - 1.2, 0.5, 1, 0.3, 1.1, STONE, { skip: 'b' }); } });
    b.at(0, 0, 0, 0, () => gableRoofZ(W, w, d, h, 10.5, { c: '#8f98a4', over: 0.1, eave: 0.5, sag: 0, barge: STONE, n: 2, gable: (gw, gh) => b.tri('brick', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }));
    b.at(0, 0, d / 2 + 2.6, 0, () => { // the tower: brick, then stone, then an open crown of lead and bells
      const t = 7; for (const s of 'frl') wall(b, s, t, t, (q) => { panel(b, 'brick', 0, 0, q, 21, c, 0.72, 0.98); for (const y of [6.4, 13, 20.8]) b.box('stone', 0, y, 0.08, q + 0.2, 0.35, 0.2, STONE, { skip: 'b' }); lancet(b, 0, 8, 1.8, 4); lancet(b, 0, 14.6, 2, 5); }); wall(b, 'b', t, t, (q) => panel(b, 'brick', 0, 0, q, 21, c)); wall(b, 'f', t, t, () => door(W, 0, 2.4, 3.2, { arch: true, stone: true, c: '#4a3a30', steps: 1 }));
      b.box('stone', 0, 21, 0, 7.4, 0.5, 7.4, STONE, { skip: '' }); b.lathe('stone', 0, 21.4, 0, [[3, 0], [2.8, 4.2], [3.2, 4.5]], 8, '#f0e2c4', { flat: true }); for (let i = 0; i < 4; i++) b.at(0, 21.4, 0, i * P2, () => { b.at(0, 1.9, 2.72, 0, () => { b.lathe('flat', 0, 0, 0, [[1.05, 0], [1.0, 0.1]], 18, '#26364a'); b.lathe('flat', 0, 0.08, 0, [[0.16, 0], [0.1, 0.06]], 8, '#e0b040'); for (let k = 0; k < 12; k++) b.at(0, 0.11, 0, k * 0.5236, () => b.box('flat', 0, 0, 0.78, 0.07, 0.03, 0.2, '#e8c050', { skip: '' })); }, P2); });
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; b.cyl('stone', Math.sin(a) * 2.2, 25.9, Math.cos(a) * 2.2, 0.24, 0.2, 3.4, 6, '#f0e2c4'); } for (const [x, z] of [[-0.8, 0], [0.8, 0.3], [0, -0.8]]) b.lathe('flat', x, 26.6, z, [[0.5, 0], [0.36, 0.3], [0.26, 0.8], [0.05, 1]], 9, '#b98a35');
      b.lathe('lead', 0, 29.2, 0, [[2.8, 0], [2.9, 0.5], [2.2, 1.6], [1.0, 2.6], [0.8, 3.2], [1.1, 3.9], [0.7, 4.8], [0.2, 6], [0.06, 10.5]], 8, '#a7cdc6', { flat: true }); b.blob('flat', 0, 39.6, 0, 0.3, 0.3, 0.3, '#c99a35', '#ffe28d', r, 0, 8, 5); b.box('flat', 0, 39.8, 0, 0.08, 1.8, 0.08, '#c99a35', { skip: '' }); b.box('flat', 0.35, 41.2, 0, 1.1, 0.5, 0.05, '#d8a83c', { skip: '' });
    }); W.solid(0, 0, w + 2, d, 20, 0.3); W.solid(0, d / 2 + 2.6, 7, 7, 40, 0.3);
    for (const [x, z] of [[-5.9, 17], [6.1, 17]]) { b.box('planks', x, 0, z, 4.2, 2.6, 3.4, '#7f6a52', { skip: '' }); b.at(x, 0, z, 0, () => gableRoof(W, 4.2, 3.4, 2.6, 1.6, { c: '#cfb9ae', over: 0.15, eave: 0.2, sag: 0, n: 1, barge: TAR, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#7f6a52') })); b.at(x, 0, z + 1.72, 0, () => windowAt(W, 0, 0.9, 1.6, 1.1, { frame: '#e9dcc0' })); W.solid(x, z, 4.2, 3.4, 5); } // the little shops that lean on every Dutch church
  });
  place('werf', -54, 37.4, 0, { w: 15, d: 9, doorZ: 0.4, trigger: 1.6, s: { x: 8.2, y: 3.6, z: 0, board: false } }, (w, d) => {
    for (const x of [-7.3, -2.4, 2.4, 7.3]) for (const z of [-4.3, 4.3]) { b.box('timber', x, 0, z, 0.34, 3.7, 0.34, TAR); if (z > 0) W.round(x, z, 0.26, 3, false); } wall(b, 'b', w, d, (q) => b.box('planks', 0, 0, 0, q, 3.7, 0.14, '#5b4a3c', { turn: true, skip: 'd' })); for (const s of 'lr') wall(b, s, w, d, (q) => b.box('planks', 0, 0, 0, q, 3.7, 0.14, '#66543f', { turn: true, skip: 'd' }));
    gableRoof(W, w, d, 3.7, 4.2, { c: '#cfb9ae', over: 0.4, eave: 0.7, sag: 0.16, barge: TAR, gable: (gw, gh) => b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#5b4a3c') }); b.box('planks', 3.4, 0.8, -1.6, 5.6, 0.12, 1.3, '#bf935f', { skip: '', turn: true }); for (const x of [1, 5.8]) b.box('timber', x, 0, -1.6, 0.16, 0.8, 1, TAR); goods(W, 3.4, 0.92, -1.6, 5, 0.8, 6);
    for (let i = 0; i < 9; i++) b.box('timber', -4.6 + (i % 3) * 0.42, 0.02 + ((i / 3) | 0) * 0.34, -1.4, 0.38, 0.3, 5.4, i % 2 ? '#c9a070' : '#b98c5c', { skip: '' }); W.solid(-4.2, -1.4, 1.5, 5.6, 1.4); W.solid(3.4, -1.6, 5.6, 1.4, 1); W.solid(0, -4.2, w, 0.6, 4); for (const x of [-7.3, 7.3]) W.solid(x, 0, 0.4, d, 4); lantern(W, 0, 2.7, 3.6); W.feet.push({ x: -54, z: 37.4, hw: 7.5, hd: 4.5, rot: 0, light: true });
  });

  /* the ship on the stocks: a round Dutch hull with half its planks on */
  b.at(-54, 0, 51.6, P2 + 0.06, () => {
    const L = 15, half = (t) => 2.5 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) ** 0.55, at = (t, u, s) => { const a = half(t); return [s * a * (0.25 + 0.75 * Math.sin(u * P2)), 0.8 + u * 3.1 + Math.abs(t - 0.5) ** 2 * 3.2, (t - 0.5) * L]; }, n = 12;
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const t = i / n, e = (i + 1) / n, u = k / 5, v = (k + 1) / 5; if (k > 2 && (i + k) % 5 < 2 + (s > 0)) continue; const q = [at(t, u, s), at(e, u, s), at(e, v, s), at(t, v, s)]; b.quad('planks', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), mul('#c79a63', 0.8 + ((i + k) % 3) * 0.1)); b.quad('planks', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), '#6d4c30'); }
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) b.pole('timber', at(i / n, k / 5, s), at(i / n, (k + 1) / 5, s), 0.1, 0.09, 4, '#a5794a'); b.box('timber', 0, 0.55, 0, 0.35, 0.4, L, '#7a5535', { skip: '' }); for (let i = 0; i < 6; i++) { b.box('timber', 0, 0, -6 + i * 2.4, 1.4, 0.6, 0.5, TAR); for (const s of [-1, 1]) b.pole('timber', [s * 3.6, 0, -6 + i * 2.4], [s * 2.1, 2.5, -6 + i * 2.4], 0.1, 0.08, 5, '#8a6240'); } W.solid(0, 0, 6.2, 16, 5, 0.3);
  }); K.hay(W, -43.4, 47.4, 0.5); for (let i = 0; i < 8; i++) b.box('timber', -40.8 + (i % 4) * 0.45, 0.02 + ((i / 4) | 0) * 0.36, 54.6, 0.4, 0.33, 6, i % 2 ? '#c9a070' : '#b98c5c', { skip: '' }); W.solid(-40.1, 54.6, 2, 6, 1);

  /* the streets */
  row(33, 24, -14, 'e', { d: 9 }); row(33, 24, 14, 'w', { d: 9 }); row(42, 33, -14, 'e', { d: 9, tall: 0.8, wood: 0 }); row(42, 33, 14, 'w', { d: 9, tall: 0.8, wood: 0 }); row(16, 4.6, -14, 'e', { d: 9, shop: 0.5 }); row(16, 4.6, 14, 'w', { d: 9, shop: 0.5 });
  row(-34, -24, 42, 's', { d: 8 }); row(42, 56, 42, 's', { d: 9 });
  row(33, 24, -34.4, 'w', { d: 8 }); row(16, -13, -34.4, 'w', { d: 8 }); row(32, 24, 34.4, 'e', { d: 8, ends: false }); row(16, 0.4, 34.4, 'e', { d: 5.6 });
  row(32, 24, -41.6, 'e', { d: 9 }); row(16, -13, -41.6, 'e', { d: 9 }); row(-21, -51, -41.6, 'e', { d: 9 }); row(33, 24, 41.6, 'w', { d: 9 }); row(16, -13, 41.6, 'w', { d: 9 }); row(-51, -21, -34.4, 'w', { d: 8 }); row(-51, -21, 34.4, 'e', { d: 8 });
  row(-24, -5, -28, 's', { d: 8, tall: 0.8 }); row(5, 24, -28, 's', { d: 8, tall: 0.8 }); row(-24, -5, -51, 'n', { d: 7 }); row(5, 24, -51, 'n', { d: 7 }); row(-60, 34, -58.6, 's', { d: 7 }); row(52, 60, 16, 's', { d: 7 }); row(-60, -52, 24, 'n', { d: 7 }); row(52, 60, 24, 'n', { d: 7 });
  /* the old town hall on the west side of the Dam: gothic, patched, and leaning a little */
  b.at(-29.2, 0, -7.6, P2, () => { const w = 11.6, d = 9, h = 8.4, c = '#e6d3ac'; for (const s of 'fbrl') wall(b, s, w, d, (q) => panel(b, 'stone', 0, 0, q, h, c, 0.72, 0.9)); wall(b, 'f', w, d, () => { for (const x of [-3.9, 0, 3.9]) { b.lathe('stone', x - 1.95, 0, 0.6, [[0.4, 0], [0.32, 0.4], [0.32, 3]], 8, STONE); b.quad('flat', [x - 1.6, 0, 0.04], [x + 1.6, 0, 0.04], [x + 1.6, 3.1, 0.04], [x - 1.6, 3.1, 0.04], '#241a14', '#3a2c20'); lancet(b, x, 4.4, 1.8, 3.2); } b.box('stone', 0, 3.2, 0.5, w, 0.6, 1.1, STONE, { skip: 'b' }); }); hipRoof(W, w, d, h, 5, { c: '#8f98a4', eave: 0.4 }); W.solid(0, 0, w, d + 1.4, 10, 0.4);
    b.at(4.2, 0, 2.6, 0, () => { b.box('stone', 0, 0, 0, 4, 15.5, 4, '#dcc79c', { grad: 0.75 }); for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) b.lathe('stone', x, 15.4, z, [[0.4, 0], [0.4, 1.3], [0.05, 3]], 6, STONE, { flat: true }); b.box('timber', 0, 15.5, 0, 2.6, 2.6, 2.6, TAR); b.at(0, 0, 2.02, 0, () => lancet(b, 0, 10.6, 1.4, 3)); hipRoof(W, 3, 3, 18, 2.6, { c: '#8f98a4', eave: 0.2 }); W.solid(0, 0, 4, 4, 18); }); }); W.plan.push({ x: -29.2, z: -7.6, w: 11.6, d: 9, rot: P2, kind: 'hall' });

  /* the canal: brimming, with stone edges, boats and two bridges. The ground is one plane, so the water lies on it, behind a kerb. */
  { const { x: cx, z0, z1 } = CANAL, len = z1 - z0; for (let z = z0; z < z1; z += 6) b.quad('flat', [-cx, 0.05, z + 6], [cx, 0.05, z + 6], [cx, 0.05, z], [-cx, 0.05, z], mul(WATER, 0.92 + ((z * 7) % 5) * 0.035), mul(WATER, 1.04));
    for (let i = 0; i < 60; i++) { const x = -5.2 + r() * 10.4, z = z0 + 1 + r() * (len - 2), q = 0.4 + r() * 1.3; b.quad('flat', [x - q, 0.065, z + 0.05], [x + q, 0.065, z + 0.05], [x + q * 0.8, 0.065, z - 0.05], [x - q * 0.8, 0.065, z - 0.05], pick(r, ['#86aaa6', '#6d9696', '#a9c4b8'])); }
    const gaps = BRIDGES.map((q) => [q.z - q.w / 2, q.z + q.w / 2]).sort((p, q) => p[0] - q[0]); let a = z0; const runs = []; for (const [p, q] of gaps) { runs.push([a, p]); a = q; } runs.push([a, z1]);
    for (const [p, q] of runs) { for (const s of [-1, 1]) b.box('stone', s * (cx + 0.2), 0, (p + q) / 2, 0.55, 0.42, q - p, '#d9cbae', { skip: 'd' }); W.solid(0, (p + q) / 2, cx * 2 + 0.9, q - p, 0.5, 0, false); for (const s of [-1, 1]) for (let z = p + 3; z < q - 1; z += 7.5) K.bollard(W, s * (cx + 1.3), z); } b.box('stone', 0, 0, z0 - 0.25, cx * 2 + 0.9, 0.42, 0.55, '#d9cbae', { skip: 'd' });
    for (const [x, z, t, c] of [[-4.2, 52.5, 0.05, '#7f8a4c'], [4, 38, N + 0.04, '#a5563c'], [-4.1, 33, 0, '#a87245'], [4.1, 28.4, 0.06, '#4f7a86'], [-4, 13.4, N, '#8a6a3c'], [4.1, 11, 0.02, '#a87245']]) K.rowBoat(b, x, z, t, c, 0.62);
    // plank bridge
    const q = BRIDGES[1]; b.box('planks', 0, 0.02, q.z, cx * 2 + 1.4, 0.1, q.w, '#c79f6c', { skip: 'd', turn: true }); for (const s of [-1, 1]) { const z = q.z + s * (q.w / 2 - 0.12); for (let x = -6; x <= 6; x += 2) b.box('timber', x, 0, z, 0.16, 1.15, 0.16, TAR); b.box('timber', 0, 1.1, z, 12.6, 0.12, 0.2, '#efe6d2', { skip: '' }); b.box('timber', 0, 0.6, z, 12.6, 0.08, 0.1, '#efe6d2', { skip: '' }); W.solid(0, z, 12.6, 0.3, 1.1, 0, false); }
    // drawbridge: two posts and the balance beams that lift the deck
    const d = BRIDGES[0]; b.box('planks', 0, 0.02, d.z, cx * 2 + 1.4, 0.1, d.w, '#b98f5e', { skip: 'd', turn: true }); for (const s of [-1, 1]) { const z = d.z + s * (d.w / 2 - 0.15); for (let x = -6; x <= 6; x += 2.4) b.box('timber', x, 0, z, 0.14, 1.1, 0.14, '#efe6d2'); b.box('timber', 0, 1.05, z, 12.6, 0.1, 0.16, '#efe6d2', { skip: '' }); W.solid(0, z, 12.6, 0.3, 1.1, 0, false); b.box('timber', 4.4, 0, z, 0.36, 6.2, 0.36, '#efe6d2'); b.pole('timber', [8.6, 6.4, z], [-2.4, 7.6, z], 0.2, 0.13, 6, '#efe6d2'); b.pole('flat', [-2.3, 7.5, z], [-2.3, 0.2, z], 0.035, 0.035, 4, '#3a3630'); b.pole('timber', [4.4, 5, z], [6, 6.6, z], 0.1, 0.1, 5, '#efe6d2'); }
    b.box('timber', 4.4, 6, d.z, 0.4, 0.4, d.w, '#efe6d2', { skip: '' }); b.box('timber', 8.4, 6.05, d.z, 0.9, 0.7, d.w + 0.2, TAR, { skip: '' }); }

  /* the quay, the jetty and the double row of piles with its gate */
  for (let x = -140; x < 140; x += 20) b.at(x + 10, 0, QUAY, 0, () => { b.quad('brick', [-10, -6, 0], [10, -6, 0], [10, 0, 0], [-10, 0, 0], '#7a6a58', '#e8c4a4'); if (Math.abs(x + 10) < 70) { b.box('stone', 0, -0.2, -0.3, 20, 0.28, 1, '#e4d6b8', { skip: 'd' }); for (let i = 0; i < 5; i++) b.box('timber', -8 + i * 4, -5, 0.25, 0.36, 5.8, 0.36, TAR); } });
  b.at(38, 0, 70, 0, () => { b.box('planks', 0, -0.2, 0, 3.6, 0.24, 22, '#b98f5e', { skip: '' }); for (let z = -9; z <= 10.6; z += 3.2) for (const s of [-1, 1]) b.cyl('timber', s * 1.75, -6, z, 0.24, 0.2, 7.2, 7, TAR); }); K.crate(W, 39, 79, 0.8, 0, 0.2); lampPost(W, 36.8, 72, 2.7); K.barrel(W, 37, 79.6);
  for (const z of [104, 107]) for (let x = -138; x < 138; x += high ? 1.9 : 3.2) { if (Math.abs(x + 14) < 9) continue; b.cyl('timber', x + r() * 0.5, -7, z + r() * 0.5, 0.3, 0.24, 5.4 + r() * 0.7, high ? 6 : 5, r() < 0.3 ? '#5f5346' : TAR); } for (const x of [-24, -4]) { b.box('planks', x, -5, 105.5, 3, 7.2, 3.6, '#7a5f48', { skip: '' }); b.at(x, 2.2, 105.5, 0, () => hipRoof(W, 3, 3.6, 0, 2, { c: '#cfb9ae', eave: 0.3 })); lantern(W, x, 1, 103.4); } b.beam('timber', -22.5, -2.4, -5.5, -2.4, 0.4, 0.4, TAR, 105.5);
  K.crane(W, -13, 54.8, 0); for (const x of [-58, -36, 14, 28, 34, 46, 58]) K.bollard(W, x, 58.6); K.netRack(W, 47, 55.4, 0.1); K.netRack(W, 54, 54.8, -0.15); K.anchorProp(W, 31, 55.6, 0.7); [[16.4, 56.8], [17.3, 57.1], [16.8, 57.9], [42.4, 56.4], [43.2, 56.9]].forEach(([x, z]) => K.barrel(W, x, z)); [[24.6, 56.4, 0.9], [25.7, 56.8, 0.8], [25, 57.7, 0.7]].forEach(([x, z, s]) => K.crate(W, x, z, s, 0, r())); for (const [x, z] of [[20, 57], [20.8, 57.4], [51, 57.4]]) K.sack(W, x, z); K.ropeCoil(W, 11.6, 57.6);
  /* a round tower of the old wall at the water: wives stood here to watch the ships go */
  b.at(62, 0, 52.5, 0, () => { b.lathe('brick', 0, 0, 0, [[4.4, 0], [4.1, 3], [4, 11.6]], high ? 18 : 12, '#c9b8a2', { cap: false }); for (const y of [3.6, 11.3]) b.lathe('stone', 0, y, 0, [[4.25, 0], [4.25, 0.35]], high ? 18 : 12, STONE); b.lathe('roof', 0, 11.6, 0, [[4.7, 0], [0.12, 8.6]], high ? 18 : 12, '#8f98a4'); b.lathe('flat', 0, 20, 0, [[0.12, 0], [0.03, 2.4]], 5, '#c99a35'); for (let i = 0; i < 7; i++) b.at(0, 0, 0, -2.4 + i * 0.8, () => b.at(0, 0, 4.05, 0, () => { windowAt(W, 0, 7.4, 0.8, 1.4, { frame: '#efe6d2' }); })); W.round(0, 0, 4.4, 14); }); W.plan.push({ x: 62, z: 52.5, w: 8, d: 8, rot: 0, kind: 'tower' });

  /* the Dam: a market in front of the weigh house */
  [[-15, 0.4, 0.2, 3], [-19, -18.6, 0.9, 0], [15.4, 0.6, -0.15, 1], [18.6, -20.4, -0.8, 2], [-9.4, 1.8, 0, 4]].forEach(([x, z, t, i]) => K.stall(W, x, z, t, i)); K.cart(W, 13.4, -10, 1.4, 'barrels'); K.horse(W, -12.8, -14.4, 1.2, '#8a6a48'); K.bench(W, 19.6, 1.8); for (const [x, z] of [[-3.4, 2.4], [3.6, 2]]) K.barrel(W, x, z);
  for (const [x, z] of [[-7.6, 40], [7.6, 40.4], [-7.8, 27], [7.8, 26], [-7.7, 9.4], [7.7, 9], [-14, 50.4], [28, 50.6], [44.6, 57.4], [-34, 57.4], [10.8, -3], [-11.6, -3.4], [38, -13], [-38, -13], [5, -34], [-5, -46], [41.6, -17.4], [-34.4, 20], [34.2, 23.4]]) if (free(W, x, z, 0.3)) lampPost(W, x, z, 3);
  for (let z = 13; z < 58; z += 7.4) for (const s of [-1, 1]) { if (BRIDGES.some((q) => Math.abs(q.z - z) < 4.4)) continue; tree(0, s * 7.9, z, 0.72); } for (const [x, z] of [[-21, -23.6], [21.5, -24], [-16.8, -8.6]]) if (free(W, x, z, 0.8)) tree(0, x, z, 0.9);
  for (const [x, z] of [[36, -26], [61.4, -30], [62, -44], [38.6, -40], [60, -20.6], [57.6, 1]]) if (free(W, x, z, 1)) tree(0, x, z, 1); for (let i = 0; i < 16; i++) { const x = 60.4 + r() * 5, z = -52 + r() * 28; if (free(W, x, z, 0.5)) K.gravestone(W, x, z); }
  K.laundry(W, -23.6, 28, -26.4, 28.4, 5); K.laundry(W, -34, 5, -41.6, 5.4, 5.4); K.laundry(W, 34, 28, 41.6, 27.6, 5.4); K.cart(W, 35.8, 9, 0.1, 'sacks'); K.cart(W, -35.4, -24, 3, 'hay', true);
  windmill(-88, -20, 0.5, true); windmill(96, 6, -0.6); windmill(-96, -74, 0.4); windmill(30, -98, 0.2); windmill(112, -70, -0.4);
  /** A post mill on the wall. The first one turns. */
  function windmill(x, z, yaw, live) {
    b.at(x, 0, z, yaw, () => { b.lathe('flat', 0, -0.5, 0, [[9, 0, '#6f8a3e'], [5, 3.6, '#8aa850']], 14, '#7f9c48'); b.lathe('brick', 0, 3, 0, [[3.4, 0], [2.7, 2]], 8, '#c9b8a2', { flat: true }); b.lathe('thatch', 0, 5, 0, [[2.9, 0], [2.0, 6.6]], 8, '#d8c08a', { flat: true }); b.lathe('planks', 0, 11.6, 0, [[2.2, 0], [2.1, 0.8], [0.3, 2.6]], 8, '#6b5a44', { flat: true }); if (!live) b.at(0, 12, 2.5, 0, () => newMill(b), 0, 0.5); W.round(0, 0, 9, 14); });
    if (live) W.mill = { x: x + Math.sin(yaw) * 2.7, y: 12, z: z + Math.cos(yaw) * 2.7, yaw };
  }
  /* outside: ditches, willows and cows on land as flat as a table */
  for (let i = 0; i < (high ? 90 : 40); i++) { const s = pick(r, [-1, 1]), x = r() < 0.6 ? s * (72 + r() * 62) : -70 + r() * 140, z = Math.abs(x) > 70 ? -104 + r() * 150 : -72 - r() * 36; if (Math.abs(x) < 70 && z > -70) continue; if (r() < 0.5) trees.push([pick(r, [0, 1]), x, z, 0.7 + r() * 0.5, r() * 6]); else b.blob('flat', x, 0.4, z, 0.9 + r() * 1.3, 0.7 + r() * 0.8, 0.9 + r() * 1.3, '#4a6a2c', '#93b050', r, 0.25, 7, 4); }
  for (let i = 0; i < 14; i++) { const x = pick(r, [-1, 1]) * (76 + r() * 50), z = -90 + r() * 110, c = pick(r, ['#2f2a28', '#f2ece0', '#8a4a30']); b.at(x, 0, z, r() * 6, () => { b.blob('flat', 0, 1.1, 0, 0.5, 0.52, 1.05, mul(c, 0.7), c, r, 0.05, 8, 5); b.blob('flat', 0, 1.2, 1.25, 0.24, 0.26, 0.36, mul(c, 0.7), c, r, 0, 6, 4); for (const [p, q] of [[-0.3, 0.7], [0.3, 0.7], [-0.3, -0.7], [0.3, -0.7]]) b.cyl('flat', p, 0, q, 0.09, 0.08, 0.8, 5, c); }); }
  /* other ships: flutes and herring boats behind the piles */
  W.ships = [{ cls: 'hoy', flag: 'flanders', x: -34, z: 86, ry: 0.4 }, { cls: 'barque', flag: 'flanders', x: 66, z: 128, ry: -0.7 }, { cls: 'hoy', flag: 'hansa', x: -78, z: 124, ry: 1.2 }, { cls: 'balinger', flag: 'flanders', look: 'fisher', x: 84, z: 82, ry: 0.2 }].slice(0, high ? 4 : 2);
  return { W, swapped: {} };
}
const free = (W, x, z, q) => !W.solids.some((s) => { const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), dx = x - s.x, dz = z - s.z; return s.r ? Math.hypot(dx, dz) < s.r + q : Math.abs(dx * c - dz * n) < s.hw + q && Math.abs(dx * n + dz * c) < s.hd + q; });

/** Behind the last house: meadows to the edge of the sky, and the line of a dyke. */
function scenery(scene, high) {
  const field = new THREE.Mesh(new THREE.PlaneGeometry(1600, 800).rotateX(-P2).translate(0, -0.35, -342), new THREE.MeshLambertMaterial({ color: '#8cab52' })); field.name = 'polder'; scene.add(field);
  const n = high ? 60 : 30, r = rng(12), c = new THREE.Color(), P = [], C = []; const put = (g, x, y, z, col) => { g = g.toNonIndexed(); g.translate(x, y, z); P.push(...g.attributes.position.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); g.dispose(); }, box = (x, z, w, h, d, col) => put(new THREE.BoxGeometry(w, h, d), x, h / 2 - 0.3, z, col);
  for (let i = 0; i < n; i++) { const a = -1.5 + 3 * i / n, d = 230 + r() * 150; box(Math.sin(a) * d, 20 - Math.cos(a) * d, 26 + r() * 40, 2 + r() * 5, 4, pick(r, ['#5f7f4a', '#6d8c56', '#557548'])); if (r() < 0.3) { const x = Math.sin(a) * d + 8, z = 24 - Math.cos(a) * d; const h = 8 + r() * 4; box(x, z, 3, h, 3, '#8d9a86'); put(new THREE.ConeGeometry(2.3, 9 + r() * 4, 4, 1).rotateY(P2 / 2), x, h + 4.4, z, '#7f929a'); box(x + 5.5, z, 9, 4.5, 4, '#93937f'); } }
  for (let i = 0; i < 18; i++) box(-420 + r() * 840, 420 + r() * 30, 30 + r() * 60, 1.6 + r() * 3, 8, '#6a8a60'); // the other side of the IJ
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.name = 'horizon'; m.frustumCulled = false; scene.add(m);
}

/** Brick and cobble everywhere inside, grass outside. */
function groundMask(W, high) {
  const k = high ? 4 : 2.5, wd = Math.round((AREA.maxX - AREA.minX) * k), ht = Math.round((AREA.maxZ - AREA.minZ) * k), [c, g] = canvas(wd, ht);
  g.fillStyle = '#000'; g.fillRect(0, 0, wd, ht); g.scale(k, k); g.translate(-AREA.minX, -AREA.minZ); const soft = (col, blur) => { g.fillStyle = g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * k; };
  soft('rgb(0,235,0)', 4); g.fillRect(-140, -110, 280, 170); soft('rgb(0,0,0)', 2); g.fillRect(-66, -62, 132, 122); soft('rgb(0,190,0)', 2); g.fillRect(57, -54, 9, 34); g.fillRect(-26, -42, 20, 6); g.fillRect(6, -42, 20, 6);
  soft('rgb(235,0,0)', 1); g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [x0, z0, x1, z1, w] of STREETS) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); } g.fillRect(-24, -28, 48, 32); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter';
  for (const f of W.feet) { g.save(); g.translate(f.x, f.z); g.rotate(-(f.rot || 0)); for (const [grow, a] of f.r ? [[0.7, 60], [0.3, 50]] : [[1.9, 28], [1.1, 34], [0.5, 50]]) { g.fillStyle = `rgb(0,0,${f.light ? a * 0.6 : a})`; if (f.r) { g.beginPath(); g.arc(0, 0, f.r + grow, 0, 7); g.fill(); } else g.fillRect(-f.hw - grow, -f.hd - grow, f.hw * 2 + grow * 2, f.hd * 2 + grow * 2); } g.restore(); }
  const t = toTexture(c, { repeat: false, srgb: false }); t.flipY = false; t.generateMipmaps = true; return t;
}

function townMap(W) {
  const B = { minX: -74, maxX: 74, minZ: -70, maxZ: 114 }, k = 5.4, w = (B.maxX - B.minX) * k, h = (B.maxZ - B.minZ) * k, [c, g] = canvas(w, h), r = rng(6);
  g.fillStyle = '#ecd9a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(255,246,212,.18)' : 'rgba(150,105,50,.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.save(); g.scale(k, k); g.translate(-B.minX, -B.minZ); g.strokeStyle = '#f8ecca'; g.lineCap = 'round'; for (const [x0, z0, x1, z1, wd] of STREETS) { g.lineWidth = wd; g.beginPath(); g.moveTo(x0, z0); g.lineTo(x1, z1); g.stroke(); }
  g.fillStyle = '#93b9b4'; g.fillRect(-90, 60, 180, 60); g.fillRect(-CANAL.x, CANAL.z0, CANAL.x * 2, 60); g.strokeStyle = 'rgba(38,86,96,.45)'; g.lineWidth = 0.35; for (let i = 0; i < 70; i++) { const x = -72 + r() * 140, z = 64 + r() * 46; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 1.5, z - 1.2, x + 3, z); g.quadraticCurveTo(x + 4.5, z + 1.2, x + 6, z); g.stroke(); }
  g.strokeStyle = '#4d3520'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-74, 60); g.lineTo(-CANAL.x, 60); g.lineTo(-CANAL.x, CANAL.z0); g.lineTo(CANAL.x, CANAL.z0); g.lineTo(CANAL.x, 60); g.lineTo(74, 60); g.stroke(); g.fillStyle = '#c2a16c'; for (const q of BRIDGES) { g.fillRect(-7, q.z - q.w / 2, 14, q.w); g.strokeRect(-7, q.z - q.w / 2, 14, q.w); } g.fillRect(36.2, 60, 3.6, 21);
  g.fillStyle = '#5a4632'; for (let x = -73; x < 74; x += 1.9) if (Math.abs(x + 14) > 9) for (const z of [104, 107]) { g.beginPath(); g.arc(x, z, 0.45, 0, 7); g.fill(); }
  for (const p of W.plan) { g.save(); g.translate(p.x, p.z); g.rotate(-p.rot); g.lineWidth = 0.4; g.strokeStyle = '#5a3b22'; g.fillStyle = p.id ? '#dcae48' : p.kind === 'house' ? '#c98a72' : '#b8a68c'; if (p.kind === 'tower') { g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.stroke(); } else { g.fillRect(-p.w / 2, -p.d / 2, p.w, p.d); g.strokeRect(-p.w / 2, -p.d / 2, p.w, p.d); if (!p.id) { g.lineWidth = 0.25; g.beginPath(); g.moveTo(0, -p.d / 2); g.lineTo(0, p.d / 2); g.stroke(); } } g.restore(); }
  for (const [, x, z, s] of W.trees) { if (Math.abs(x) > 72 || z < -68) continue; g.strokeStyle = '#42692c'; g.fillStyle = 'rgba(92,130,58,.85)'; g.lineWidth = 0.3; g.beginPath(); g.arc(x, z, 1.5 * s, 0, 7); g.fill(); g.stroke(); }
  g.textAlign = 'center'; const label = (t, x, z, s) => { g.font = `italic ${s}px Georgia, serif`; g.fillText(t, x, z); }; g.fillStyle = '#1f5560'; label('T H E   H A R B O U R', 34, 92, 6.5); g.save(); g.translate(1.2, 33); g.rotate(-P2); label('Canal', 0, 0, 3.6); g.restore(); g.fillStyle = '#6d4c2c'; label('Square', 15.5, -16, 3.4); g.restore();
  g.strokeStyle = '#6b4826'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); return { image: c, bounds: B };
}

/* ------------------------------------------------------------------ the people: black cloth, white linen, and sailors in every colour that there is */
const SKINS = [0xf4d2b0, 0xf0c8a4, 0xe8b890, 0xdca87c, 0xf4d2b0, 0x8d5a3b], DARK = [0x2b2a2e, 0x26303c, 0x3a3038, 0x2f3a34, 0x4a3a30, 0x2b2a2e], BRIGHT = [0x8a3b2c, 0x2f5a72, 0x7a6a3a, 0x9a6a2c, 0x5a6f4a, 0x6a4a6a];
function look(r, i) {
  const gown = r() < 0.46, child = i % 9 === 8, plain = r() < 0.45, coat = pick(r, plain ? BRIGHT : DARK);
  return { build: child ? 'child' : pick(r, ['slim', 'slim', 'broad']), skin: pick(r, SKINS), hair: pick(r, [0x9a7444, 0xc09a5c, 0x5b3a22, 0xe0c078, 0x8a4a2a]), hairStyle: pick(r, gown ? ['bun', 'bun', 'long'] : ['short', 'long']), beard: child || gown ? 'none' : pick(r, ['none', 'short', 'moustache', 'full']), coat, trim: pick(r, [0xf4f0e6, 0xf4f0e6, 0xd9c08a]), hose: pick(r, [0x2b2a2e, 0x5d5040, 0x3a3a44, 0x7a6a50]), dress: gown ? coat : null, apron: gown ? (r() < 0.65 ? 0xf4efe2 : null) : r() < 0.2 ? 0x7a5a3a : null, cloak: r() < 0.2 ? 0x26242a : null, hatStyle: pick(r, gown ? ['coif', 'coif', 'hood'] : plain ? ['flat', 'hood', 'flat', 'none'] : ['tall', 'tall', 'flat']), hat: gown ? 0xf8f4ea : plain ? pick(r, [0x8a3b2c, 0x4a3a2c, 0x2f5a72]) : 0x26242a, ruff: !plain && !child && r() < 0.7, item: r() < 0.3 ? 'basket' : null };
}
const FOLK = {
  nodes: { a: [-32, 50], b: [-18, 49.4], c: [-10, 45], d: [10, 45], e: [18, 51], f: [30, 51.6], g: [38, 50], h: [54, 50], i: [-10, 32], j: [10, 32], k: [-10, 20], l: [10, 20], m: [-38, 20], n: [38, 20], o: [-10, 6], p: [10, 6], q: [-12, 1.6], r: [11, -5.4], s: [-15, -22.8], t: [12, -23], u: [0, -26], v: [0, -42], w: [0, -55], x: [-38, -17], y: [38, -17], z: [-38, -55], aa: [38, -55], ab: [-38, 44], ac: [55, 20], ad: [-56, 20], ae: [38, 40], af: [38, 62], ag: [38, 76], ah: [-20, -16.6], ai: [23, -17], aj: [50, -14.8] },
  ways: 'a-b b-c c-d d-e e-f f-g g-h c-i d-j i-k j-l k-l k-m l-n k-o l-p o-q p-r q-ah ah-s s-u t-u r-ai ai-t u-v v-w w-z w-aa ah-x ai-y y-aj x-z y-aa m-ab a-ab m-ad n-ac n-ae ae-g g-af af-ag m-x n-y'.split(' ').map((s) => s.split('-')),
  barks: {
    any: ['Mind the step. Mind the other step.', 'Dry today. It will not last.', 'Is he English? He looks damp.', 'My house is on two hundred piles. Hers is on a hundred and ninety.', 'They say the Spanish fleet is the size of a town. Whose town?', 'Two stuivers! For that?', 'In Antwerp we had chairs with backs.', 'The neighbour has a new gable. We are building a newer one.'],
    quay: ['Herring! New herring! He was swimming on Tuesday!', 'Danzig rye, going up!', 'Is that one from Lisbon? But we are at war with Lisbon. How much?', 'Forty days from the Sound. I still walk crooked.', 'Pay the pile-master first. Then breathe.'],
    square: ['Edam! Red outside, gold inside!', 'It weighs what it weighs, madam.', 'Make way! Cheese!', 'Pepper! Real pepper! Do not ask from where!', 'Buttons, thread, news from Brussels!'],
    church: ['It leans. It has always leaned. It leans the other way now.', 'Master Jan is playing tonight. By accident.', 'Take your hat off. No, only for the music.'],
    night: ['Ten o\'clock, and all is wet!', 'Put the cover on the fire, Griet.', 'Who left a boat in the street?', 'Listen. That is the water, thinking.'],
  },
  look, guard: { coat: 0xd9792c, trim: 0xf4f0e6, hose: 0x2f5a72, hatStyle: 'helmet', beard: 'short', hair: 0x9a7444, skin: 0xf0c8a4, item: 'halberd', boots: true, build: 'broad' },
  people: TOWNSFOLK, street: [[12, 40], [-18, 2]], at: { pietertje: [9.4, 0, 40.6], mayken: [21.4, 0, -13.4] }, guards: [[-3.4, 2.4 - 8.6, 0], [56.4, 57, 0]], chat: [[-9.6, 15, 0.8], [-8.6, 15.8, -2.2], [20, 52.4, 1], [21.2, 53, -2.2], [40, -19.6, 0.4]],
  place: (w) => (w.z > 44 ? 'quay' : w.kind === 'stall' ? 'square' : w.x > 30 && w.z < -8 ? 'church' : 'any'), walkers: 30, pigeons: [[-6, 0], [14, -22]], hens: [-26, 21], dog: [24, 52],
};

export const PLAN = {
  id: 'amsterdam', name: 'Amsterdam', SIGNS, prompts: Object.fromEntries(Object.entries(HOUSES).map(([k, v]) => [k, v.prompt])),
  pack: ['street', 'harbour', 'dutch-houses'], build, groundMask, townMap, WALK, SPAWN, STREETS, SHIP_BERTH, TREES: K.TREES, mill: newMill, scenery, folk: FOLK,
  ground: { tint: [1.12, 0.98, 0.9] }, water: { far: 460, deep: [0.030, 0.085, 0.080], shallow: [0.085, 0.165, 0.140], lamps: 0.8, bank: [0.34, 0.27, 0.22] },
  boats: [(b) => { K.rowBoat(b, 13, 63, 1.4, '#a5563c', 0); K.rowBoat(b, 42.6, 68, 0.2, '#4f7a86', 0); }, (b) => { K.rowBoat(b, -36, 63.4, 1.5, '#a87245', 0); K.rowBoat(b, 33.6, 74, 0.1, '#7f8a4c', 0); K.rowBoat(b, -14, 92, 2.9, '#a87245', 0); K.rowBoat(b, 6, 82, 2.2, '#8a3b2c', 0); }],
};

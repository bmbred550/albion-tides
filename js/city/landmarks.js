/** The twelve buildings the player can enter, and the great sights. Front is +Z, origin on the ground. */
import { dressTavern, dressMarket, dressShipyard, dressHarbour } from './dressing.js';
import { mul, col } from '../gfx/batch.js';
import { wall, panel, windowAt, door, framed, gableRoof, gableRoofZ, hipRoof, chimney, dormer, timberGable, ivy, battlements, flagPole, flag, lantern, goods, awning, lampPost } from './kit.js';
import { barrel, crate, bench, cannon, anchorProp, topiary, sack, clothBolts, fenceRun, ropeCoil } from './props.js';

const STONE = '#f6ead2', PALE = '#fff6e2';

/* ----------------------------------------------------------- shared bits */
/** Hanging sign, plus a name board flat on the wall over the door. */
export function sign(W, atlas, id, x, y, z, { side = 1, board = true, bx = 0, by = 2.9, bz = z, scale = 1 } = {}) {
  const { b } = W, uv = atlas.uv(id), w = 2.1 * scale, h = 1.4 * scale, iron = '#2b2421';
  b.at(x, y, z, 0.8, () => { // hung on the diagonal, so it reads from the front and from both ways along the street
    b.box('flat', 0, 0.12, w / 2 + 0.15, 0.08, 0.08, w + 0.5, iron, { skip: '' });
    b.at(0, 0, 0, -Math.PI / 2, () => b.beam('flat', 0, -0.7, w * 0.6, 0.12, 0.06, 0.06, iron, -0.03));
    for (const k of [0.25, w + 0.05]) b.box('flat', 0, -0.13, k + 0.02, 0.03, 0.26, 0.03, iron);
    b.box('timber', 0, -h - 0.13, w / 2 + 0.15, 0.1, h, w, '#5a3d25', { skip: '' });
    b.quad('sign', [0.06, -h - 0.11, w + 0.13], [0.06, -h - 0.11, 0.17], [0.06, -0.15, 0.17], [0.06, -0.15, w + 0.13], '#fff', '#fff', uv);
    b.quad('sign', [-0.06, -h - 0.11, 0.17], [-0.06, -h - 0.11, w + 0.13], [-0.06, -0.15, w + 0.13], [-0.06, -0.15, 0.17], '#fff', '#fff', uv);
  });
  if (board) {
    const bw = 2.7 * scale, bh = 1.8 * scale;
    b.box('timber', bx, by - 0.08, bz + 0.07, bw + 0.16, bh + 0.16, 0.12, '#4c3320', { skip: 'b' });
    b.quad('sign', [bx - bw / 2, by, bz + 0.14], [bx + bw / 2, by, bz + 0.14], [bx + bw / 2, by + bh, bz + 0.14], [bx - bw / 2, by + bh, bz + 0.14], '#fff', '#fff', uv);
  }
}
/** Dressed corner stones. */
function quoins(b, w, d, h, c = PALE, s = 0.62) {
  for (let y = 0, i = 0; y < h - 0.3; y += 0.5, i++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const lx = i % 2 ? s : s * 0.6, lz = i % 2 ? s * 0.6 : s;
    b.box('stone', sx * (w / 2 - lx / 2 + 0.06), y, sz * (d / 2 - lz / 2 + 0.06), lx, 0.47, lz, c, { skip: 'td' });
  }
}
function band(b, w, d, y, h = 0.28, t = 0.16, c = PALE, mat = 'stone') { b.box(mat, 0, y, 0, w + t * 2, h, d + t * 2, c, { skip: '' }); }
/** Four plain walls. */
function walls(b, mat, w, d, y, h, c, foot = 0.75) { for (const s of 'fbrl') wall(b, s, w, d, (q) => panel(b, mat, 0, 0, q, h, c, foot), y); }
function column(b, x, z, y, h, r = 0.32, c = PALE) {
  b.box('stone', x, y, z, r * 2.7, 0.24, r * 2.7, c); b.lathe('stone', x, y + 0.24, z, [[r * 1.15, 0], [r, 0.16], [r * 0.86, h - 0.7]], 10, c, { cap: false });
  b.lathe('stone', x, y + h - 0.46, z, [[r * 0.86, 0], [r * 1.3, 0.24]], 10, c, { cap: false }); b.box('stone', x, y + h - 0.24, z, r * 2.8, 0.24, r * 2.8, c, { skip: '' });
}
function archRow(W, x0, w, n, y, h, { mat = 'stone', c = PALE, t = 0.45, dark = '#2b2018' } = {}) {
  const { b } = W, s = w / n, R = s / 2 - 0.28;
  for (let i = 0; i < n; i++) {
    const cx = x0 + s * (i + 0.5);
    const top = y + h - R - 0.35;
    // spandrel built from slices so that the arch is a true opening
    const k = 8;
    for (let j = 0; j < k; j++) {
      const a = Math.PI - j / k * Math.PI, a2 = Math.PI - (j + 1) / k * Math.PI, X = cx + Math.cos(a) * R, X2 = cx + Math.cos(a2) * R, Y = top + Math.sin(a) * R, Y2 = top + Math.sin(a2) * R;
      b.quad(mat, [X, Y, 0], [X2, Y2, 0], [X2, y + h, 0], [X, y + h, 0], mul(c, 0.92), c);
      b.quad(mat, [X, Y, -t], [X2, Y2, -t], [X2, Y2, 0], [X, Y, 0], mul(c, 0.55));
    }
    for (const sx of [-1, 1]) {
      const px = cx + sx * (s / 2 - 0.14); b.box(mat, px, y, -t / 2, 0.281, h, t, c, { grad: 0.75 });
      b.box(mat, px, top - 0.2, -t / 2 + 0.02, 0.42, 0.2, t + 0.12, mul(c, 1.05), { skip: '' });
    }
  }
  b.quad('flat', [x0, y, -2.2], [x0 + w, y, -2.2], [x0 + w, y + h, -2.2], [x0, y + h, -2.2], dark, '#17110d');
}
function gothicWin(b, x, y, w, h, z = 0.05) { b.quad('gothic', [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], '#fff', '#fff', [0, 0, 1, 1]); b.box('stone', x, y - 0.16, z + 0.05, w + 0.3, 0.18, 0.34, PALE, { skip: 'b' }); }
function buttress(b, x, y, h, w = 0.8, d = 1.1, c = STONE) {
  b.box('stone', x, y, d / 2, w, h * 0.6, d, c, { skip: 'bdt', grad: 0.75 });
  b.quad('stone', [x - w / 2, y + h * 0.6, d], [x + w / 2, y + h * 0.6, d], [x + w / 2, y + h * 0.68, d * 0.55], [x - w / 2, y + h * 0.68, d * 0.55], mul(c, 1.1));
  b.box('stone', x, y + h * 0.6, d * 0.275, w, h * 0.32, d * 0.55, c, { skip: 'bdt' });
  b.quad('stone', [x - w / 2, y + h * 0.92, d * 0.55], [x + w / 2, y + h * 0.92, d * 0.55], [x + w / 2, y + h, 0], [x - w / 2, y + h, 0], mul(c, 1.1));
  b.tri('stone', [x + w / 2, y + h * 0.92, d * 0.55], [x + w / 2, y + h * 0.92, 0], [x + w / 2, y + h, 0], c); b.tri('stone', [x - w / 2, y + h * 0.92, 0], [x - w / 2, y + h * 0.92, d * 0.55], [x - w / 2, y + h, 0], c);
}
function pinnacle(b, x, y, z, s = 1) { b.box('stone', x, y, z, 0.7 * s, 1.5 * s, 0.7 * s, STONE, { skip: 'd' }); b.lathe('stone', x, y + 1.5 * s, z, [[0.62 * s, 0], [0.04, 2.1 * s]], 4, PALE, { flat: true, a0: Math.PI / 4 }); }
function clock(b, x, y, z, r) {
  b.at(x, y, z, 0, () => {
    b.at(0, 0, 0, 0, () => b.cyl('flat', 0, 0, 0, r * 1.16, r * 1.16, 0.12, 20, '#c89a3c'), Math.PI / 2);
    b.at(0, 0, 0.04, 0, () => b.cyl('flat', 0, 0, 0, r, r, 0.12, 20, '#1f3d63'), Math.PI / 2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.beam('flat', Math.sin(a) * r * 0.76, Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93, 0.07, 0.02, '#ffe3a0', 0.16); }
    b.beam('flat', 0, 0, r * 0.28, r * 0.5, 0.09, 0.02, '#ffe3a0', 0.17); b.beam('flat', 0, 0, -r * 0.72, r * 0.2, 0.06, 0.02, '#ffe3a0', 0.18);
  });
}
function cupola(W, x, y, z, s, { c = '#fff', roofC = '#fff', bell = true } = {}) {
  const { b } = W;
  b.box('timber', x, y, z, 1.9 * s, 0.4 * s, 1.9 * s, c);
  for (const i of [-1, 1]) for (const j of [-1, 1]) b.box('timber', x + i * 0.8 * s, y + 0.4 * s, z + j * 0.8 * s, 0.2 * s, 1.5 * s, 0.2 * s, c);
  if (bell) b.lathe('flat', x, y + 0.8 * s, z, [[0.42 * s, 0], [0.32 * s, 0.14 * s], [0.24 * s, 0.5 * s], [0.06 * s, 0.68 * s]], 9, '#c08d34');
  b.box('timber', x, y + 1.85 * s, z, 2 * s, 0.16 * s, 2 * s, c, { skip: '' });
  b.lathe('lead', x, y + 2 * s, z, [[1.25 * s, 0], [1.0 * s, 0.42 * s], [0.62 * s, 0.85 * s], [0.2 * s, 1.3 * s], [0.05 * s, 2.1 * s]], 8, roofC, { a0: Math.PI / 8 });
  b.blob('flat', x, y + 4.15 * s, z, 0.14 * s, 0.14 * s, 0.14 * s, '#c99a35', '#ffe28d', W.r, 0, 6, 4);
}
/** Curved Dutch gable outline as stepped scrolls. */
function dutchGable(W, w, h, mat, c, z = 0) {
  const { b } = W, pts = [[w / 2, 0], [w / 2, h * 0.2], [w * 0.4, h * 0.26], [w * 0.36, h * 0.42], [w * 0.29, h * 0.52], [w * 0.27, h * 0.66], [w * 0.17, h * 0.72], [w * 0.13, h * 0.86], [0, h]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if (y1 > y0) b.quad(mat, [-x0, y0, z], [x0, y0, z], [x1, y1, z], [-x1, y1, z], c), b.quad(mat, [x0, y0, z - 0.4], [-x0, y0, z - 0.4], [-x1, y1, z - 0.4], [x1, y1, z - 0.4], mul(c, 0.8));
    for (const s of [-1, 1]) b.beam('stone', s * x0, y0, s * x1, y1, 0.2, 0.56, PALE, z - 0.46);
  }
  b.blob('stone', 0, h + 0.3, z - 0.2, 0.28, 0.32, 0.28, PALE, PALE, W.r, 0, 8, 5);
}
function crowGable(W, w, h, mat, c, z = 0, n = 5) {
  const { b } = W;
  for (let i = 0; i < n; i++) { const y0 = h * i / n, x = w / 2 * (1 - i / (n + 0.35)); b.box(mat, 0, y0, z - 0.2, x * 2, h / n, 0.4, c, { skip: 'd' }); for (const s of [-1, 1]) b.box('stone', s * (x - 0.25), y0 + h / n, z - 0.2, 0.62, 0.13, 0.52, PALE, { skip: 'd' }); }
}

/* --------------------------------------------------------- the buildings */
export const BUILDINGS = {
  harbour: { w: 17, d: 11, h: 11.5, build(W) {
    const { b } = W, w = 17, d = 11;
    walls(b, 'stone', w, d, 0, 4, STONE); quoins(b, w, d, 4);
    b.at(0, 0, d / 2, 0, () => {
      b.at(-5.4, 0, 0.55, 0, () => { archRow(W, -2.8, 5.6, 2, 0, 3.8); b.box('stone', 0, 3.8, -0.25, 5.7, 0.25, 0.7, PALE); });
      b.at(5.4, 0, 0.55, 0, () => { archRow(W, -2.8, 5.6, 2, 0, 3.8); b.box('stone', 0, 3.8, -0.25, 5.7, 0.25, 0.7, PALE); });
      door(W, 0, 1.9, 2.3, { arch: false, stone: true, c: '#2f5f7a', steps: 1 });
    });
    band(b, w, d, 3.95);
    const pl = '#fbe9c6', tm = '#7a5537';
    for (const s of 'fbrl') wall(b, s, w, d, (q) => framed(W, q, 3.2, { plaster: pl, timber: tm, bays: Math.round(q / 2.4), pattern: 'cross', winH: 1.4, win: 1 }), 4.2);
    band(b, w, d, 7.35, 0.22, 0.2, '#e9f0ee', 'timber');
    hipRoof(W, w, d, 7.55, 3.2, { eave: 0.7, c: '#e6d3c6' });
    for (const x of [-4.4, 4.4]) dormer(W, x, 8, d / 2 - 1.2, { w: 1.8, h: 1.3, plaster: pl, timber: tm, depth: 2.4 });
    chimney(W, -5.5, -1.5, 8.2, 3.4, { smoke: true }); chimney(W, 5.5, -1.5, 8.2, 3.2);
    cupola(W, 0, 10.5, 0, 1.05, { c: '#f3f6f2', roofC: '#a9d1cf' }); flagPole(W, 0, 14.6, 0, 3, '#f7f0e0', '#b3272d', { len: 2.2, tall: 1.3 });
    anchorProp(W, 7.3, d / 2 + 2, 0.5); barrel(W, -7.7, d / 2 + 1.5); barrel(W, -6.9, d / 2 + 1.7); barrel(W, -7.3, d / 2 + 1.55, 0.93); crate(W, -5.8, d / 2 + 1.5, 0.9, 0, 0.2); crate(W, -5.75, d / 2 + 1.5, 0.6, 0.9, 0.5); ropeCoil(W, -5, d / 2 + 2);
    b.at(0, 0, d / 2, 0, () => { ivy(W, -8, 0, 1.2, 6.6, 22); ivy(W, 8, 0, 1, 5, 14); }); dressHarbour(W, d);
  }, sign: { x: -8.2, y: 4.1, z: 0.6, bz: 0.05, bx: 0, by: 2.88 } },

  tavern: { w: 15, d: 12, h: 13, build(W) {
    const { b } = W, w = 15, d = 12, pl = '#f4bf6b', tm = '#67412a';
    walls(b, 'stone', w, d, 0, 3.1, '#ecd9b8');
    b.at(0, 0, d / 2, 0, () => {
      door(W, 0, 1.7, 2.3, { arch: false, c: '#8c2f2c', frame: tm, steps: 1 }); lantern(W, -1.4, 2.35, 0.42, true, 1.2);
      for (const x of [-4.7, 4.7]) windowAt(W, x, 0.95, 3.4, 1.55, { lit: true, frame: tm, box: true });
    });
    b.at(0, 3.1, 0.4, 0, () => {
      const D = d + 0.8;
      b.quad('planks', [-w / 2, 0, D / 2 - 0.8], [w / 2, 0, D / 2 - 0.8], [w / 2, 0, D / 2], [-w / 2, 0, D / 2], '#4a3423'); b.box('timber', 0, -0.05, D / 2, w + 0.1, 0.36, 0.26, tm, { turn: true, skip: '' });
      for (const s of 'fbrl') wall(b, s, w, D, (q) => framed(W, q, 2.9, { plaster: pl, timber: tm, bays: Math.round(q / 2.1), pattern: 'herring', win: 1, shutters: null }));
      // a gallery bay
      b.at(0, 0, D / 2, 0, () => { b.box('plaster', 0, 0.25, 0.5, 3.2, 2.5, 1, pl); b.at(0, 0.25, 1, 0, () => framed(W, 3.2, 2.5, { plaster: pl, timber: tm, bays: 2, pattern: 'diamond', win: 1, winH: 1.3 })); for (const s of [-1, 1]) b.at(s * 1.6, 0.25, 0.5, s * Math.PI / 2, () => windowAt(W, 0, 0.75, 0.6, 1.3, { frame: tm, sill: false })); });
      gableRoof(W, w, D, 2.9, 4.6, { over: 0.7, eave: 0.8, thick: 0.3, sag: 0.45, n: 6, barge: tm, gable: (gw, gh) => timberGable(W, gw, gh, pl, tm) });
      for (const x of [-4.6, 0, 4.6]) b.at(x, 2.9, D / 2 - 1.55, 0, () => {
        const q = x ? 3.2 : 3.6, dh = x ? 2.6 : 3; b.at(0, 0, x ? 1.6 : 2.55, 0, () => timberGable(W, q, dh, pl, tm));
        b.at(0, 0, 0, 0, () => gableRoofZ(W, q, x ? 3.2 : 5.1, 0, dh, { over: 0.35, eave: 0.35, thick: 0.24, sag: 0, n: 1, barge: tm, gable: () => {} }));
      });
      chimney(W, -5.7, -1.5, 5.6, 4.2, { w: 1.1, d: 1.5, pots: 3, smoke: true }); chimney(W, 5.9, -1.5, 5.6, 3.6, { w: 1, d: 1.2, smoke: true });
    });
    b.at(0, 0, d / 2, 0, () => { ivy(W, -6.6, 0, 2.2, 5.2, 22); ivy(W, 6.9, 0, 1.4, 6.4, 20); ivy(W, -2.6, 0, 0.8, 3.2, 9); });
    for (const x of [-5.2, 5.2]) { bench(W, x, d / 2 + 2.3, true); }
    barrel(W, 2.9, d / 2 + 0.75); barrel(W, 3.6, d / 2 + 0.8); barrel(W, 3.25, d / 2 + 0.75, 0.93); dressTavern(W, d);
  }, sign: { x: 2.0, y: 4.75, z: 1.05, bx: 0, by: 2.62, board: false, scale: 1.12 } },

  shipyard: { w: 18, d: 12, h: 11, build(W) {
    const { b, r } = W, w = 18, d = 12, tm = '#7e5a3c', wd = '#c7a377';
    for (const s of 'brl') wall(b, s, w, d, (q) => { panel(b, 'planks', 0, 0, q, 5.6, wd, 0.62); for (let x = -q / 2; x <= q / 2 + 0.1; x += q / Math.round(q / 3)) b.beam('timber', x, 0, x, 5.6, 0.24, 0.1, tm); b.beam('timber', -q / 2, 2.8, q / 2, 2.8, 0.2, 0.1, tm); if (s !== 'b') for (const x of [-2.6, 2.6]) windowAt(W, x, 3.4, 1.4, 1.3, { frame: tm }); });
    // open mouth on the left, office on the right
    b.box('dirt', 0, 0.0, 0, w - 0.3, 0.06, d - 0.3, '#fff');
    b.at(0, 0, d / 2, 0, () => {
      b.at(5.6, 0, 0, 0, () => { panel(b, 'planks', 0, 0, 6.8, 5.6, '#d5b489', 0.65); });
      door(W, 4.4, 1.6, 2.3, { c: '#5d7a4c', frame: tm }); windowAt(W, 7, 1.1, 1.9, 1.3, { frame: tm, lit: true });
      for (const x of [-8.8, -3.4, 2.2, 8.85]) b.box('timber', x, 0, 0, 0.42, 5.6, 0.42, tm);
      b.box('timber', 0, 5.2, 0.02, w + 0.3, 0.5, 0.44, tm, { turn: true, skip: '' });
      for (const [x, s] of [[-8.8, 1], [-3.4, -1], [-3.4, 1], [2.2, -1]]) b.beam('timber', x, 3.6, x + s * 1.5, 5.3, 0.26, 0.26, tm, -0.13);
    });
    b.quad('planks', [2.2, 0, -d / 2 + 0.1], [2.2, 0, d / 2], [2.2, 5.5, d / 2], [2.2, 5.5, -d / 2 + 0.1].slice(), mul(wd, 0.7));
    b.quad('planks', [2.21, 0, d / 2], [2.21, 0, -d / 2 + 0.1], [2.21, 5.5, -d / 2 + 0.1], [2.21, 5.5, d / 2], mul(wd, 0.7));
    for (const s of [-1, 1]) wall(b, s < 0 ? 'l' : 'r', w - 0.3, d - 0.3, (q) => b.quad('planks', [q / 2, 0, 0], [-q / 2, 0, 0], [-q / 2, 5.5, 0], [q / 2, 5.5, 0], mul(wd, 0.62)));
    b.quad('planks', [-w / 2, 0, -d / 2 + 0.12], [w / 2, 0, -d / 2 + 0.12], [w / 2, 5.5, -d / 2 + 0.12], [-w / 2, 5.5, -d / 2 + 0.12], mul(wd, 0.66));
    for (let i = 0; i < 4; i++) b.box('planks', -6.5, 0.5 + i * 0.24, -1 + i * 0.1, 3.6, 0.2, 2.4 - i * 0.3, '#dcb988', { skip: '' }); // timber stack
    b.box('planks', -0.6, 0.85, 1.5, 1.2, 0.12, 3.4, '#a87c4d', { skip: '' }); for (const z of [0.2, 2.8]) b.box('timber', -0.6, 0, z, 1, 0.85, 0.2, tm); goods(W, -0.6, 0.97, 1.4, 0.8, 0.4, 2);
    lantern(W, -3.4, 4, 5.2); gableRoof(W, w, d, 5.6, 4.6, { c: '#d8cbbf', over: 0.8, eave: 0.8, sag: 0.3, n: 6, barge: tm, gable: (gw, gh) => { b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], wd); windowAt(W, 0, 1, 1.6, 1.4, { frame: tm }); } });
    b.at(-5.8, 5.6, d / 2 + 0.1, 0, () => { gableRoofZ(W, 4.4, 5.4, 0, 2.5, { c: '#d8cbbf', over: 0.3, eave: 0.3, sag: 0, n: 1, barge: tm, gable: (gw, gh) => { b.tri('planks', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], '#d5b489'); b.box('flat', 0, 0.2, 0.05, 1.1, 1.1, 0.06, '#2b1d14', { skip: 'bd' }); b.box('timber', 0, 1.5, 0.9, 0.22, 0.22, 2, tm, { skip: '' }); } }); });
    b.rope([-5.8, 7.2, d / 2 + 4], [-5.8, 2, d / 2 + 4], 0, '#8a6f49', 0.03, 1); b.box('flat', -5.8, 1.6, d / 2 + 4, 0.3, 0.42, 0.12, '#2b2421', { skip: '' });
    b.box('timber', -5.8, 6.95, d / 2 + 3.2, 0.22, 0.25, 2, tm, { skip: '' }); dressShipyard(W, d);
  }, door: 4.4, sign: { x: -8.8, y: 4.9, bx: 4.4, by: 2.75, scale: 1.05 } },

  market: { w: 24, d: 12, h: 15, solid: 'posts', build(W) {
    const { b } = W, w = 24, d = 12, tm = '#805639', pl = '#fff0cf';
    b.box('stone', 0, 0, 0, w + 1, 0.12, d + 1, '#dccdb2');
    const nx = 7, nz = 3;
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      if (i > 0 && i < nx && j > 0 && j < nz) continue;
      if (i >= 3 && i <= 4 && j > 0) continue; // porch
      const x = -w / 2 + 0.35 + (w - 0.7) * i / nx, z = -d / 2 + 0.35 + (d - 0.7) * j / nz;
      b.box('stone', x, 0.1, z, 0.7, 0.55, 0.7, STONE); b.box('timber', x, 0.65, z, 0.42, 3.4, 0.42, tm);
      if (j === 0 || j === nz) for (const s of [-1, 1]) if (x + s < w / 2 && x + s > -w / 2) b.beam('timber', x, 2.9, x + s * 1.15, 3.95, 0.2, 0.2, tm, z - 0.1);
      W.round(x, z, 0.36, 4, false);
    }
    // central stair-house holds the door
    b.at(0, 0, d / 2 - 2.6, 0, () => { b.box('plaster', 0, 0.1, 0, 5.4, 3.95, 4.6, pl, { skip: 'fd' }); b.at(0, 0.1, 2.3, 0, () => { framed(W, 5.4, 3.95, { plaster: pl, timber: tm, bays: 3, doorBay: 1, pattern: 'cross', winW: 0.9, winH: 1.2 }); door(W, 0, 1.8, 2.4, { c: '#a13d29', frame: tm }); lantern(W, -1.45, 2.3, 0.42, true); }); W.solid(0, 0, 5.4, 4.6, 5, 0, false); });
    b.quad('planks', [-w / 2, 4.05, -d / 2], [w / 2, 4.05, -d / 2], [w / 2, 4.05, d / 2], [-w / 2, 4.05, d / 2], '#57402c');
    for (let i = 0; i <= 7; i++) b.box('timber', -w / 2 + 0.3 + (w - 0.6) * i / 7, 3.85, 0, 0.26, 0.3, d, tm, { skip: 'tfb' });
    b.at(0, 4.05, 0, 0, () => {
      band(b, w, d, 0, 0.34, 0.22, tm, 'timber');
      for (const s of 'fbrl') wall(b, s, w + 0.3, d + 0.3, (q) => framed(W, q, 3.3, { plaster: pl, timber: tm, bays: Math.round(q / 2), pattern: 'diamond', win: 0.95, winH: 1.5, box: 0.3 }), 0.3);
      gableRoof(W, w, d + 0.3, 3.6, 4.6, { over: 0.7, eave: 0.8, n: 6, sag: 0.18, barge: tm, gable: (gw, gh) => timberGable(W, gw, gh, pl, tm) });
      b.at(0, 3.6, d / 2 - 1.6, 0, () => { b.at(0, 0, 1.95, 0, () => { timberGable(W, 6.4, 4.4, pl, tm, true, false); clock(b, 0, 1.25, 0.05, 0.95); }); gableRoofZ(W, 6.4, 3.9, 0, 4.4, { over: 0.5, eave: 0.4, sag: 0, n: 1, barge: tm, gable: () => {} }); });
      for (const x of [-7.6, 7.6]) dormer(W, x, 4.2, d / 2 - 1, { w: 2, h: 1.4, plaster: pl, timber: tm, depth: 2.6 });
      cupola(W, 0, 7.6, 0, 1.2, { c: '#f8ecd2', roofC: '#a9d1cf' });
      for (const x of [-1, 1]) chimney(W, x * 10, -2, 4.6, 4, { smoke: x > 0 });
    });
    for (const [x, z] of [[-8.6, 0], [8.6, 0]]) { b.box('planks', x, 0.1, z, 4, 0.9, 1.4, '#b98d5b', { grad: 0.7 }); goods(W, x, 1, z, 3.6, 0.6, 8); W.solid(x, z, 4, 1.4, 1.2, 0, false); lantern(W, x, 3.2, z); }
    sack(W, -10.4, 2.5); sack(W, -9.8, 2.9); barrel(W, 10.4, 2.8); crate(W, 9.6, -3.2, 0.9); b.at(0, 0, d / 2 + 0.1, 0, () => { ivy(W, -11.7, 0.5, 0.9, 7, 20); ivy(W, 11.7, 0.5, 0.8, 5.4, 14); }); dressMarket(W, d);
  }, sign: { x: 3.1, y: 4.05, z: 0.25, bx: 0, by: 2.62, scale: 1.05, board: false }, doorZ: -0.3 },

  adventurers: { w: 15, d: 11, h: 14, build(W) {
    const { b } = W, w = 15, d = 11, tm = '#574438', pl = '#e9dfb9';
    walls(b, 'stone', w, d, 0, 3.6, '#e3d6b8'); quoins(b, w, d, 3.6, '#fff2d6');
    b.at(0, 0, d / 2, 0, () => { door(W, 0, 1.9, 2.1, { arch: true, stone: true, c: '#2f5d3d', steps: 1 }); lantern(W, -1.75, 2.3, 0.42, true); for (const x of [-5, 5]) windowAt(W, x, 1.1, 2.4, 1.6, { frame: '#6b5240', shutters: '#3b6b48', box: true }); });
    b.at(0, 3.6, 0.3, 0, () => {
      const D = d + 0.6; b.box('timber', 0, -0.08, D / 2, w + 0.1, 0.34, 0.24, tm, { turn: true, skip: '' }); b.quad('planks', [-w / 2, 0, D / 2 - 0.6], [w / 2, 0, D / 2 - 0.6], [w / 2, 0, D / 2], [-w / 2, 0, D / 2], '#4a3423');
      for (const s of 'fbrl') wall(b, s, w, D, (q) => framed(W, q, 3.1, { plaster: pl, timber: tm, bays: Math.round(q / 1.9), pattern: 'cross', winH: 1.45 }));
      gableRoof(W, w, D, 3.1, 4.5, { c: '#c9d6c0', over: 0.5, eave: 0.6, n: 5, sag: 0.2, barge: tm, gable: (gw, gh) => timberGable(W, gw, gh, pl, tm) });
      // round stair turret with an armillary sphere on top
      b.lathe('stone', w / 2 - 0.6, -3.6, D / 2 - 0.6, [[1.9, 0], [1.75, 0.6], [1.75, 9.6], [2.05, 9.9], [2.05, 10.4]], 14, '#efe2c4', { cap: true });
      for (const y of [-1.2, 1.8, 4.6]) b.at(w / 2 - 0.6 + Math.sin(0.5) * 1.73, y, D / 2 - 0.6 + Math.cos(0.5) * 1.73, 0.5, () => windowAt(W, 0, 0, 0.7, 1.2, { frame: '#6b5240' }));
      b.lathe('lead', w / 2 - 0.6, 6.8, D / 2 - 0.6, [[2.25, 0], [1.7, 0.9], [0.8, 1.9], [0.15, 2.9]], 14, '#a7c9b8');
      const gx = w / 2 - 0.6, gz = D / 2 - 0.6, gold = '#e8b84a';
      b.cyl('flat', gx, 9.6, gz, 0.09, 0.05, 1, 6, gold);
      for (const [rx, ry] of [[0, 0], [1.57, 0], [0.5, 0.8]]) b.at(gx, 11.2, gz, ry, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, a2 = (i + 1) / 16 * 6.283; b.beam('flat', Math.sin(a) * 0.95, Math.cos(a) * 0.95, Math.sin(a2) * 0.95, Math.cos(a2) * 0.95, 0.08, 0.08, gold, -0.04); } }, rx);
      b.blob('flat', gx, 11.2, gz, 0.4, 0.4, 0.4, '#2f6b7a', '#7fc0a5', W.r, 0, 9, 6);
      b.at(-3.2, 3.1, D / 2 - 1.4, 0, () => { b.at(0, 0, 1.55, 0, () => timberGable(W, 4.6, 3.4, pl, tm)); gableRoofZ(W, 4.6, 3.1, 0, 3.4, { c: '#c9d6c0', over: 0.4, eave: 0.3, sag: 0, n: 1, barge: tm, gable: () => {} }); });
      chimney(W, -5.8, -1.6, 5, 4, { smoke: true });
    });
    b.at(-6.4, 0, d / 2, 0, () => ivy(W, 0, 0, 2.2, 6.2, 18)); crate(W, -3, d / 2 + 0.7, 0.9); barrel(W, 2.7, d / 2 + 0.7);
  }, sign: { x: 2.2, y: 4.9, z: 0.6, bx: 0, by: 2.9, board: false, scale: 1.1 } },

  tailor: { w: 9, d: 11, h: 12, build(W) {
    const { b } = W, w = 9, d = 11, tm = '#7c4a5a', pl = '#f7c9c4';
    walls(b, 'plaster', w, d, 0, 3, '#f9d7cf');
    b.at(0, 0, d / 2, 0, () => {
      door(W, 0, 1.4, 2.25, { c: '#7d2f5c', frame: tm, steps: 0 });
      for (const s of [-1, 1]) b.at(s * 2.75, 0, 0, 0, () => { // display bays
        b.box('timber', 0, 0, 0.5, 2.7, 0.85, 1, tm, { grad: 0.8 }); b.box('timber', 0, 2.55, 0.5, 2.8, 0.18, 1.1, tm, { skip: '' });
        for (const x of [-1.28, 0, 1.28]) b.box('timber', x, 0.85, 0.93, 0.13, 1.72, 0.13, tm);
        clothBolts(W, 0, 0.86, 0.42, 2.3); b.quad('glow', [-1.3, 0.85, 0.04], [1.3, 0.85, 0.04], [1.3, 2.55, 0.04], [-1.3, 2.55, 0.04], '#7a4a26', '#c98645');
      });
      awning(b, 0, 3.15, 0.1, 8.7, 1.7, 0.55, ['#b04b7c', '#fbeed6']);
    });
    let y = 3; const D0 = d;
    for (let i = 0; i < 2; i++) { const e = (i + 1) * 0.45, D = D0 + e; b.at(0, y, e / 2, 0, () => { b.box('timber', 0, -0.05, D / 2, w + 0.1, 0.3, 0.22, tm, { turn: true, skip: '' }); b.quad('planks', [-w / 2, 0, D / 2 - 0.45], [w / 2, 0, D / 2 - 0.45], [w / 2, 0, D / 2], [-w / 2, 0, D / 2], '#4a3423'); for (const s of 'fbrl') wall(b, s, w, D, (q) => framed(W, q, 2.7, { plaster: pl, timber: tm, bays: Math.round(q / 1.9), pattern: i ? 'diamond' : 'herring', box: s === 'f' ? 0.9 : 0 })); }); y += 2.7; }
    b.at(0, y, 0.45, 0, () => gableRoofZ(W, w, d + 0.9, 0, 4.9, { c: '#f2c9c6', over: 0.55, eave: 0.45, barge: tm, gable: (gw, gh) => timberGable(W, gw, gh, pl, tm) })); chimney(W, 2.6, -2, y + 1.6, 3.6, { smoke: true });
  }, sign: { x: 1.5, y: 5.1, z: 0.5, bx: 0, by: 2.6, board: false, scale: 1 } },

  merchants: { w: 16, d: 12, h: 15, build(W) {
    const { b } = W, w = 16, d = 12;
    walls(b, 'stone', w, d, 0, 4.2, PALE); quoins(b, w, d, 4.2);
    for (const s of 'fbrl') wall(b, s, w, d, (q) => { const n = Math.round(q / 2.6); panel(b, 'brick', 0, 0, q, 4.4, '#fff'); for (let i = 0; i < n; i++) { const x = -q / 2 + q * (i + 0.5) / n; b.box('stone', x, 0.55, 0.05, 1.85, 2.9, 0.12, PALE, { skip: 'bd' }); windowAt(W, x, 0.9, 1.4, 2.2, { frame: '#efe2c6', z: 0.13 }); } }, 4.4);
    band(b, w, d, 4.15, 0.3, 0.2); band(b, w, d, 8.7, 0.4, 0.3);
    b.at(0, 0, d / 2, 0, () => {
      door(W, 0, 2.2, 2.3, { arch: true, stone: true, c: '#264d80', steps: 2 }); for (const s of [-1, 1]) { column(b, s * 1.95, 0.75, 0, 4.1, 0.3); lantern(W, s * 2.6, 2.4, 0.42, true); }
      b.box('stone', 0, 4.1, 0.55, 5, 0.35, 1.3, PALE, { skip: '' });
      b.beam('stone', -2.5, 4.5, 0, 5.6, 0.24, 1.1, PALE); b.beam('stone', 0, 5.6, 2.5, 4.5, 0.24, 1.1, PALE); b.tri('stone', [-2.4, 4.45, 0.9], [2.4, 4.45, 0.9], [0, 5.5, 0.9], '#e9dcc0');
      for (const x of [-5.6, 5.6]) windowAt(W, x, 1.1, 2.6, 1.9, { frame: '#efe2c6' });
    });
    b.at(0, 9.1, 0, 0, () => {
      gableRoof(W, w, d, 0, 4.6, { mat: 'lead', c: '#a8c0d6', over: 0, eave: 0.5, sag: 0, n: 2, gable: (gw, gh) => dutchGable(W, gw + 0.4, gh + 1, 'brick', '#fff', 0.1) });
      for (const x of [-4, 4]) b.at(x, 0, d / 2 + 0.15, 0, () => { dutchGable(W, 5, 4.6, 'brick', '#fff', 0.1); windowAt(W, 0, 0.7, 1.5, 1.7, { frame: '#efe2c6', z: 0.14 }); b.at(0, 0, -2.3, 0, () => gableRoofZ(W, 4.4, 4.2, 0, 3.6, { mat: 'lead', c: '#a8c0d6', over: 0, eave: 0.1, sag: 0, n: 1, gable: () => {} })); });
      cupola(W, 0, 4.2, 0, 1.15, { c: '#fff4da', roofC: '#b5d3cf' });
      chimney(W, -6.6, -2.6, 1.6, 4.8, { smoke: true }); chimney(W, 6.6, -2.6, 1.6, 4.8);
    });
    for (const x of [-7.2, 7.2]) topiary(W, x, d / 2 + 1, 0.9);
  }, sign: { x: 3.9, y: 4.1, z: 0.05, board: false, scale: 1.1 }, sold: 0.3 },

  bank: { w: 13, d: 12, h: 12, build(W) {
    const { b } = W, w = 13, d = 12, D = 9.4, zc = -1.3;
    b.box('stone', 0, 0, 0, w, 0.5, d, STONE, { grad: 0.8 });
    b.box('stone', 0, 0, d / 2 + 0.35, 6, 0.34, 0.7, PALE, { skip: 'bd' }); b.box('stone', 0, 0, d / 2 + 0.85, 7, 0.17, 0.9, PALE, { skip: 'bd' });
    b.at(0, 0.5, zc, 0, () => {
      walls(b, 'stone', w - 0.6, D, 0, 7, '#f3ead9'); quoins(b, w - 0.6, D, 7, '#fff8e6', 0.8);
      b.at(0, 0, D / 2, 0, () => { door(W, 0, 2.1, 2.7, { stone: true, c: '#4c4d62' }); for (let i = 0; i < 24; i++) b.box('flat', -0.75 + (i % 4) * 0.5, 0.25 + ((i / 4) | 0) * 0.42, 0.06, 0.09, 0.09, 0.06, '#e2b557', { skip: 'b' }); lantern(W, -1.65, 2.6, 0.42, true); for (const x of [-4.1, 4.1]) { windowAt(W, x, 1.3, 1.5, 2, { frame: '#e4d7bd', lit: true }); for (let k = -2; k < 3; k++) b.box('flat', x + k * 0.27, 1.3, 0.16, 0.06, 2, 0.06, '#26232a'); windowAt(W, x, 4.6, 1.5, 1.5, { frame: '#e4d7bd' }); } });
      for (const s of 'brl') wall(b, s, w - 0.6, D, (q) => { for (const x of [-q / 4, q / 4]) windowAt(W, x, 4.4, 1.3, 1.6, { frame: '#e4d7bd' }); });
      hipRoof(W, w - 0.6, D, 7.9, 2.2, { mat: 'lead', c: '#b9b5cf', eave: 0.2 });
    });
    for (const x of [-5.3, -2.1, 2.1, 5.3]) column(b, x, d / 2 - 0.75, 0.5, 6.6, 0.45, '#fff8e6');
    b.box('stone', 0, 7.1, 0, w + 0.3, 0.9, d + 0.3, '#fff3da', { skip: '' }); b.box('stone', 0, 8, 0, w + 0.8, 0.22, d + 0.8, PALE, { skip: '' });
    b.at(0, 8.2, d / 2 - 0.1, 0, () => { b.tri('stone', [-w / 2, 0, 0], [w / 2, 0, 0], [0, 2.5, 0], '#efe2c8'); b.beam('stone', -w / 2 - 0.4, 0.1, 0, 2.7, 0.34, 0.6, PALE, -0.1); b.beam('stone', 0, 2.7, w / 2 + 0.4, 0.1, 0.34, 0.6, PALE, -0.1); b.at(0, 1.05, 0.05, 0, () => b.cyl('flat', 0, 0, 0, 0.62, 0.62, 0.12, 16, '#e2b04a'), Math.PI / 2); b.box('flat', 0, 0.72, 0.17, 0.62, 0.62, 0.05, '#8d6423', { skip: 'bd' }); });
    b.at(0, 8.2, d / 2 - 2.3, 0, () => gableRoofZ(W, w, 4.2, 0, 2.5, { mat: 'lead', c: '#b9b5cf', over: 0, eave: 0.2, sag: 0, n: 1, gable: () => {} }));
  }, sign: { x: 3.3, y: 4.5, z: 0.1, board: false, scale: 1.05 }, doorZ: -2.5, solidD: [9.4, -1.3], open: 'steps' },

  admiralty: { w: 14, d: 11, h: 15, build(W) {
    const { b } = W, w = 14, d = 11;
    walls(b, 'brick', w, d, 0, 8.4, '#f6d9cc'); quoins(b, w, d, 8.4, PALE, 0.8); band(b, w, d, 0, 0.6, 0.12); band(b, w, d, 4.0, 0.3, 0.18); band(b, w, d, 8.2, 0.4, 0.3);
    b.at(0, 0, d / 2, 0, () => {
      door(W, 0, 2, 2.2, { arch: true, stone: true, c: '#1d3c61', steps: 1 }); lantern(W, -1.9, 2.4, 0.42, true);
      b.box('stone', 0, 4.05, 0.85, 5.4, 0.28, 1.7, PALE, { skip: '' }); for (const x of [-2.3, 2.3]) b.at(x, 4.05, 0, Math.PI / 2, () => b.beam('stone', 0, -0.9, -1.4, -0.05, 0.3, 0.3, PALE, -0.15));
      for (let i = 0; i < 12; i++) b.lathe('stone', -2.5 + i * 5 / 11, 4.33, 1.58, [[0.07, 0], [0.13, 0.25], [0.06, 0.55], [0.09, 0.75]], 6, PALE); b.box('stone', 0, 5.06, 1.58, 5.4, 0.16, 0.28, PALE, { skip: '' });
      for (const x of [-4.8, 4.8]) { b.box('stone', x, 1.05, 0.04, 2.3, 2.3, 0.1, PALE, { skip: 'bd' }); windowAt(W, x, 1.25, 1.8, 1.8, { frame: '#efe2c6', z: 0.11 }); }
      for (const x of [-4.8, 0, 4.8]) { b.box('stone', x, 4.6, 0.04, 2.1, 3, 0.1, PALE, { skip: 'bd' }); windowAt(W, x, 4.9, 1.6, 2.3, { frame: '#efe2c6', z: 0.11 }); }
      for (const x of [-2.4, 2.4]) flag(b, x - 0.45, 5.2, 0.35, 0.9, 2.2, '#8e2230', '#e2b557');
      for (const x of [-3.7, 3.7]) cannon(W, x, 2.4, 0);
    });
    for (const s of 'brl') wall(b, s, w, d, (q) => { for (const y of [1.3, 4.9]) for (const x of [-q / 4, q / 4]) windowAt(W, x, y, 1.5, 1.9, { frame: '#efe2c6' }); });
    battlements(b, w + 0.5, d + 0.5, 8.6, '#f9d9c9', 'brick', 0.75, 0.7); b.box('lead', 0, 8.55, 0, w, 0.1, d, '#b9c4cc');
    hipRoof(W, w - 3, d - 3, 8.65, 2.8, { mat: 'lead', c: '#a9bccd', eave: 0 });
    chimney(W, -5, -2.6, 8.6, 3.2, { smoke: true }); chimney(W, 5, -2.6, 8.6, 3.2); flagPole(W, 0, 11, 0, 6.4, '#f7f0e0', '#b3272d', { len: 3.6, tall: 2.2 });
  }, sign: { x: 2.7, y: 3.95, z: 0.05, board: false, scale: 1.1 } },

  library: { w: 18, d: 11, h: 17, build(W) {
    const { b } = W, w = 18, d = 11, c = '#f1e5c8';
    walls(b, 'stone', w, d, 0, 7.2, c); band(b, w, d, 0, 0.7, 0.2, '#e4d6b7'); band(b, w, d, 7.1, 0.3, 0.2);
    for (const s of 'fb') wall(b, s, w, d, () => { for (const x of [-7.1, -4.3, 4.3, 7.1]) gothicWin(b, x, 1.6, 1.7, 4.4); for (const x of [-8.7, -5.7, -2.7, 2.7, 5.7, 8.7]) buttress(b, x, 0, 7.4, 0.7, 1); if (s === 'b') gothicWin(b, 0, 1.6, 1.7, 4.4); });
    for (const s of 'lr') wall(b, s, w, d, () => { gothicWin(b, 0, 1.6, 3, 5); for (const x of [-4.9, 4.9]) buttress(b, x, 0, 7.4, 0.7, 1); });
    b.at(0, 7.4, 0, 0, () => gableRoof(W, w, d, 0, 5.4, { mat: 'lead', c: '#b7c9b4', over: 0.1, eave: 0.4, sag: 0, n: 2, barge: '#d9ccb0', gable: (gw, gh) => { b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c); b.box('stone', 0, gh * 0.9, 0, 0.4, 1.6, 0.4, PALE); } }));
    b.at(0, 0, d / 2 + 0.2, 0, () => { // gabled porch-tower
      b.box('stone', 0, 0, 0, 4.4, 10.2, 2.4, c, { skip: 'd', grad: 0.8 }); battlements(b, 4.6, 2.6, 10.2, c, 'stone', 0.4, 0.5, 0.3);
      b.at(0, 0, 1.2, 0, () => { door(W, 0, 1.8, 2, { arch: true, stone: true, c: '#5c4a2a', steps: 1 }); lantern(W, -1.7, 2.2, 0.42, true); gothicWin(b, 0, 5.2, 1.9, 3.7); });
      for (const s of [-1, 1]) for (const z of [-1, 1]) pinnacle(b, s * 2, 10.3, z * 1.05, 0.62);
    });
    b.at(-6.4, 12, 0, 0, () => { b.box('stone', 0, -0.9, 0, 1.8, 2.2, 1.8, c); b.lathe('lead', 0, 1.3, 0, [[1.4, 0], [0.7, 1.6], [0.05, 5]], 8, '#a9bfae'); });
    b.at(0, 0, d / 2, 0, () => { ivy(W, 7.2, 0, 3.2, 6, 20); ivy(W, -8, 0, 1.8, 4, 10); }); bench(W, -5.6, d / 2 + 2.2); bench(W, 5.6, d / 2 + 2.2);
  }, sign: { x: 2.6, y: 4.5, z: 0.1, board: false, scale: 1.05 }, doorZ: 1.4, porch: [4.4, 2.6] },
};

/** Old St Paul's: long nave, transepts, and the square tower left without its spire. Front (south door) is +Z. */
export function stPauls(W) {
  const { b, high } = W, c = '#efe3c9', L = 60, lead = '#b6c3c9';
  const aisleH = 9, naveH = 17, A = 22, N = 11;
  b.at(0, 0, 0, 0, () => {
    b.box('stone', 0, 0, 0, L + 1, 0.5, A + 1, '#d9ccb0');
    walls(b, 'stone', L, A, 0, aisleH, c); walls(b, 'stone', L, N, aisleH, naveH - aisleH, c, 0.85);
    for (const s of [-1, 1]) { b.at(0, 0, 0, s < 0 ? Math.PI : 0, () => { // lean-to aisle roofs, buttresses, windows
      b.quad('lead', [-L / 2, aisleH, A / 2 + 0.3], [L / 2, aisleH, A / 2 + 0.3], [L / 2, aisleH + 2.6, N / 2], [-L / 2, aisleH + 2.6, N / 2], lead);
      b.box('stone', 0, aisleH - 0.3, A / 2 + 0.15, L + 0.4, 1.1, 0.4, PALE, { skip: 'd' });
      for (let i = 0; i <= 12; i++) {
        const x = -L / 2 + L * i / 12; if (Math.abs(x) < 7) continue;
        b.at(x, 0, A / 2, 0, () => { buttress(b, 0, 0, aisleH + 0.5, 1, 1.7, c); pinnacle(b, 0, aisleH + 0.4, 0.4, 0.9); });
        // flying buttress
        b.at(x, 0, 0, Math.PI / 2, () => b.beam('stone', -(A / 2 - 0.4), aisleH + 1.2, -(N / 2), naveH - 2.4, 0.5, 0.5, c, -0.25));
      }
      for (let i = 0; i < 12; i++) { const x = -L / 2 + L * (i + 0.5) / 12; if (Math.abs(x) < 8) continue; b.at(x, 0, A / 2, 0, () => gothicWin(b, 0, 2.2, 2.5, 5.6)); b.at(x, 0, N / 2, 0, () => gothicWin(b, 0, 12.2, 2.2, 4)); }
      b.box('stone', 0, naveH, N / 2 + 0.1, L + 0.4, 0.9, 0.4, PALE, { skip: 'd' });
    }); }
    b.at(0, naveH, 0, 0, () => gableRoof(W, L, N, 0, 6, { mat: 'lead', c: lead, over: 0.05, eave: 0, sag: 0, n: 2, barge: PALE, gable: (gw, gh) => b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c) }));
    // west and east fronts
    for (const s of 'lr') wall(b, s, L, A, () => { gothicWin(b, 0, 5, 7.2, 13.5, 0.2); for (const x of [-6, 6]) { buttress(b, x, 0, naveH + 2, 1.5, 1.6, c); pinnacle(b, x, naveH + 1.5, 0.6, 1.5); } for (const x of [-8.7, 8.7]) gothicWin(b, x, 2, 2.4, 5.4); });
    wall(b, 'l', L, A, () => door(W, 0, 2.6, 2.6, { arch: true, stone: true, c: '#6b4a2b', lamp: false, z: 0.3 }));
    // transepts
    const TL = 40, TW = 12;
    walls(b, 'stone', TW, TL, 0, naveH, c);
    b.at(0, naveH, 0, 0, () => gableRoofZ(W, TW, TL, 0, 6.2, { mat: 'lead', c: lead, over: 0.05, eave: 0.1, sag: 0, n: 1, barge: PALE, gable: (gw, gh) => { b.tri('stone', [-gw / 2, 0, 0], [gw / 2, 0, 0], [0, gh, 0], c); b.box('stone', 0, gh - 0.3, 0, 0.35, 2, 0.35, PALE); b.box('stone', 0, gh + 0.7, 0, 1.2, 0.35, 0.3, PALE, { skip: '' }); } }));
    for (const s of 'fb') wall(b, s, TW, TL, () => {
      for (const x of [-5.6, 5.6]) { buttress(b, x, 0, naveH + 1, 1.4, 1.9, c); pinnacle(b, x, naveH, 0.7, 1.7); }
      gothicWin(b, 0, 7.4, 7.6, 9.4, 0.12);
      if (s === 'f') { // the great south porch
        door(W, 0, 3, 3, { arch: true, stone: true, c: '#7a4a28', steps: 2, lamp: false, z: 0.25 }); for (const x of [-2.9, 2.9]) { column(b, x, 0.9, 0, 4.6, 0.3); lantern(W, x + Math.sign(x) * 0.8, 2.7, 0.5, true, 1.2); pinnacle(b, x, 4.8, 0.7, 0.9); }
        b.beam('stone', -3.3, 4.7, 0, 7, 0.4, 1.2, PALE); b.beam('stone', 0, 7, 3.3, 4.7, 0.4, 1.2, PALE);
      }
    });
    for (const s of 'lr') wall(b, s, TW, TL, () => { for (const x of [-17, -13.6, 13.6, 17]) gothicWin(b, x, 3, 2.2, 11); });
    // the tower
    const T = 12.4, H = 43; walls(b, 'stone', T, T, 17, H - 17, c, 0.9);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.box('stone', sx * T / 2, 17, sz * T / 2, 2, H - 16.5, 2, c, { skip: 'd' }); pinnacle(b, sx * T / 2, H + 0.4, sz * T / 2, 2); }
    for (const s of 'fbrl') wall(b, s, T, T, () => { for (const x of [-2.8, 0, 2.8]) { gothicWin(b, x, 24.6, 2.1, 7); gothicWin(b, x, 33.6, 2.1, 7.6); } b.box('stone', 0, 32.4, 0.1, T, 0.4, 0.5, PALE, { skip: 'd' }); b.box('stone', 0, H - 0.8, 0.1, T, 0.5, 0.6, PALE, { skip: '' }); if (s === 'f' || s === 'r') clock(b, 0, 23.2, 0.2, 1.3); });
    battlements(b, T + 0.4, T + 0.4, H - 0.3, c, 'stone', 0.9, 1);
    b.lathe('lead', 0, H - 0.4, 0, [[7.6, 0], [0.3, 3.4]], 4, lead, { flat: true, a0: Math.PI / 4 }); // the low cap that replaced the burnt spire
  });
  W.solid(0, 0, L + 3, A + 3, 19); W.solid(0, 0, 14, 42, 21); W.solid(0, 0, 14, 14, 44, 0, false);
}

/** Tudor palace, 44 wide, gatehouse in the middle. */
export function palace(W) {
  const { b, high } = W, w = 44, d = 24, br = '#f2c3b0', H = 8.4;
  const mull = (x, y, ww, h) => { b.box('stone', x, y - 0.2, 0.04, ww + 0.5, h + 0.4, 0.12, PALE, { skip: 'bd' }); windowAt(W, x, y, ww, h, { frame: '#efe2c6', z: 0.12, sill: false }); };
  walls(b, 'brick', w, d, 0, H, br); band(b, w, d, 0, 0.7, 0.15); band(b, w, d, 4.2, 0.26, 0.14); band(b, w, d, H - 0.2, 0.34, 0.22);
  battlements(b, w + 0.4, d + 0.4, H + 0.1, br, 'brick', 0.85, 0.8); b.box('lead', 0, H - 0.05, 0, w, 0.1, d, '#aab7bf');
  for (const s of 'fb') wall(b, s, w, d, () => { for (const x of [-19.4, -16, -12.6, -9.2, 9.2, 12.6, 16, 19.4]) { mull(x, 1.3, 1.9, 2.2); mull(x, 5, 1.9, 2.5); } });
  for (const s of 'lr') wall(b, s, w, d, () => { for (const x of [-9, -5, 5, 9]) { mull(x, 1.3, 1.9, 2.2); mull(x, 5, 1.9, 2.5); } });
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) turret(x * w / 2, z * d / 2, 1.7, 11.5);
  function turret(x, z, R, h) { b.lathe('brick', x, 0, z, [[R, 0], [R, h]], 8, br, { flat: true, a0: Math.PI / 8, cap: false }); for (const y of [4.2, 8.3, h - 0.5]) b.lathe('stone', x, y, z, [[R + 0.16, 0], [R + 0.16, 0.34]], 8, PALE, { flat: true, a0: Math.PI / 8 }); b.lathe('lead', x, h, z, [[R + 0.15, 0], [R * 1.05, 0.9], [R * 0.62, 1.7], [R * 0.24, 2.5], [0.06, 3.7]], 8, '#a7cdc6', { a0: Math.PI / 8 }); b.blob('flat', x, h + 3.8, z, 0.2, 0.2, 0.2, '#c99a35', '#ffe28d', W.r, 0, 6, 4); }
  b.at(0, 0, d / 2, 0, () => { // gatehouse
    const G = 9.4, GH = 14.5; b.box('brick', 0, 0, 0.2, G, GH, 5, br, { skip: 'd', grad: 0.8 }); b.at(0, 0, 0.2, 0, () => battlements(b, G + 0.3, 5.3, GH, br, 'brick', 0.7, 0.8));
    for (const s of [-1, 1]) turret(s * (G / 2 + 0.5), 2.3, 1.75, 17);
    b.at(0, 0, 2.7, 0, () => { door(W, 0, 3.6, 2.9, { arch: true, stone: true, c: '#7c2430', steps: 0, lamp: false }); for (const s of [-1, 1]) lantern(W, s * 2.6, 2.6, 0.5, true, 1.3); mull(0, 6.4, 3.4, 2.4); clock(b, 0, 11.4, 0.05, 1.25); for (const x of [-2.7, 2.7]) mull(x, 10.4, 1, 1.9); for (const s of [-1, 1]) flag(b, s * 3.1 - 0.55, 5.6, 0.3, 1.1, 3.4, '#8a1f2d', '#e7bd57'); });
    flagPole(W, 0, GH, 0, 7, '#f7f0e0', '#b3272d', { len: 4, tall: 2.5 });
  });
  hipRoof(W, w - 8, d - 9, H + 0.05, 3.6, { c: '#e9cbbd', eave: 0 });
  for (const x of [-16, -8, 8, 16]) { b.lathe('brick', x, H + 0.6, -3, [[0.6, 0], [0.5, 0.5], [0.5, 4.6], [0.68, 4.8], [0.68, 5.1]], 8, br, { flat: true }); W.smokes.push(W.world(x, H + 6, -3)); }
  W.solid(0, 0, w + 1.2, d + 1.2, H + 3); W.solid(0, d / 2 + 0.6, 12.8, 5, 16, 0, false); for (const s of [-1, 1]) W.round(s * w / 2, d / 2, 1.9, 12, false);
}

/** The White Tower inside its curtain wall. Origin = centre of the ward, 40 x 46. */
export function towerOfLondon(W) {
  const { b } = W, c = '#fbf0d8', w = 40, d = 46, H = 7.2;
  const wt = 23, TH = 21;
  b.at(1, 0, 0, 0, () => {
    walls(b, 'stone', wt, wt, 0, TH, c, 0.7); band(b, wt, wt, 0, 1.6, 0.3); band(b, wt, wt, 14.4, 0.4, 0.2); b.box('lead', 0, TH - 0.1, 0, wt, 0.1, wt, '#a9b4ba');
    battlements(b, wt + 0.3, wt + 0.3, TH, c, 'stone', 1, 1);
    for (const s of 'fbrl') wall(b, s, wt, wt, () => { for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) { b.box('stone', x, 0, 0.22, 1, TH - 0.4, 0.45, '#efe2c6', { skip: 'bd' }); } for (const y of [4, 9.4, 15.6]) for (const x of [-9.4, -5.7, -1.9, 1.9, 5.7, 9.4]) { b.quad('flat', [x - 0.55, y, 0.04], [x + 0.55, y, 0.04], [x + 0.55, y + 2.1, 0.04], [x - 0.55, y + 2.1, 0.04], '#3c4650', '#26303a'); b.box('stone', x, y + 2.1, 0.1, 1.5, 0.3, 0.3, PALE, { skip: 'b' }); b.box('stone', x, y - 0.2, 0.1, 1.4, 0.2, 0.3, PALE, { skip: 'b' }); } });
    for (const [x, z, k] of [[-1, 1, 0], [1, 1, 0], [-1, -1, 0], [1, -1, 1]]) {
      const X = x * (wt / 2 - 0.4), Z = z * (wt / 2 - 0.4), s = 4.6;
      if (k) b.lathe('stone', X, 0, Z, [[2.9, 0], [2.7, 1], [2.7, 26.4]], 12, c, { cap: true }); else b.box('stone', X, 0, Z, s, 26.4, s, c, { grad: 0.8 });
      if (!k) b.at(X, 0, Z, 0, () => { battlements(b, s + 0.3, s + 0.3, 26.3, c, 'stone', 0.6, 0.7, 0.35); for (const sd of 'fbrl') wall(b, sd, s, s, () => b.quad('flat', [-0.4, 23, 0.03], [0.4, 23, 0.03], [0.4, 25, 0.03], [-0.4, 25, 0.03], '#26303a')); });
      b.lathe('lead', X, 26.7, Z, [[2.3, 0], [2.25, 0.9], [1.7, 2], [0.8, 2.9], [0.3, 3.6], [0.06, 5.2]], 10, '#9fb6c0'); b.blob('flat', X, 32, Z, 0.24, 0.24, 0.24, '#c99a35', '#ffe28d', W.r, 0, 6, 4);
      flag(b, X, 32.2, Z, 1.2, 0.5, '#e2b04a', '#e2b04a', false);
    }
    flagPole(W, 0, TH, 0, 12, '#f7f0e0', '#b3272d', { len: 5, tall: 3 });
  });
  // curtain wall and drum towers
  for (const [x, z, ww, dd] of [[0, d / 2 - 1, w, 2], [0, -d / 2 + 1, w, 2], [w / 2 - 1, 0, 2, d], [-w / 2 + 1, -d / 4 - 1.6, 2, d / 2 - 3.2], [-w / 2 + 1, d / 4 + 1.6, 2, d / 2 - 3.2]]) {
    b.box('stone', x, 0, z, ww, H, dd, '#eadcbf', { grad: 0.7 }); b.at(x, 0, z, 0, () => battlements(b, ww + 0.2, dd + 0.2, H, '#eadcbf', 'stone', 0.9, 0.9, 0.35)); W.solid(x, z, ww, dd, H + 1.2);
  }
  const drum = (x, z, R, h) => {
    b.lathe('stone', x, 0, z, [[R * 1.14, 0], [R, 1.4], [R, h], [R + 0.3, h + 0.35], [R + 0.3, h + 0.9]], 14, '#f0e3c8'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.at(x + Math.sin(a) * (R + 0.05), h + 0.9, z + Math.cos(a) * (R + 0.05), a, () => b.box('stone', 0, 0, 0, R * 0.38, 0.85, 0.4, '#f0e3c8')); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3; b.at(x + Math.sin(a) * (R + 0.02), h * 0.55, z + Math.cos(a) * (R + 0.02), a, () => b.box('flat', 0, 0, 0, 0.2, 1.5, 0.05, '#241f1d', { skip: 'bd' })); }
    W.round(x, z, R * 1.14, h + 1);
  };
  for (const x of [-1, 1]) for (const z of [-1, 1]) drum(x * w / 2, z * d / 2, 3.2, 9.6);
  drum(0, d / 2, 2.8, 9); drum(w / 2, 0, 2.8, 9);
  // gate towards -X (Tower Hill)
  for (const z of [-3.9, 3.9]) drum(-w / 2 - 0.6, z, 2.3, 10.4);
  b.box('stone', -w / 2 + 0.6, 0, 0, 3.4, 9.4, 6.4, '#f0e3c8', { skip: 'd' }); b.at(-w / 2 + 0.6, 0, 0, 0, () => battlements(b, 3.6, 6.6, 9.4, '#f0e3c8', 'stone', 0.7, 0.8, 0.35)); W.solid(-w / 2 + 0.6, 0, 3.4, 6.4, 10);
  b.at(-w / 2 - 1.12, 0, 0, -Math.PI / 2, () => {
    b.quad('flat', [-1.5, 0, 0.03], [1.5, 0, 0.03], [1.5, 3.4, 0.03], [-1.5, 3.4, 0.03], '#1f1914', '#15100d'); for (let i = 0; i < 5; i++) { const x = -1.2 + i * 0.6; b.box('timber', x, 0, 0.1, 0.12, 3.4, 0.1, '#54402f'); } for (let i = 0; i < 5; i++) b.box('timber', 0, 0.4 + i * 0.65, 0.12, 2.9, 0.1, 0.1, '#54402f', { turn: true });
    for (const s of [-1, 1]) b.box('stone', s * 1.7, 0, 0.12, 0.45, 3.5, 0.3, PALE); b.beam('stone', -1.95, 3.55, 0, 4.7, 0.42, 0.3, PALE); b.beam('stone', 0, 4.7, 1.95, 3.55, 0.42, 0.3, PALE);
    b.box('flat', 0, 5.6, 0.06, 1.3, 1.5, 0.08, '#8a1f2d', { skip: 'b' }); b.box('flat', 0, 5.6, 0.1, 0.3, 1.5, 0.08, '#f0cc74', { skip: 'b' }); b.box('flat', 0, 6.2, 0.1, 1.3, 0.3, 0.08, '#f0cc74', { skip: 'b' });
  });
  b.at(-w / 2 - 1.2, 0, 0, 0, () => { for (const z of [-3, 3]) lantern(W, -1.95, 3.3, z * 1.32, false, 1.3); });
  // a green chapel and lodgings against the inner wall
  b.box('brick', 13.5, 0, 14, 8, 9.2, 9, '#fff'); b.at(13.5, 9.2, 14, 0, () => gableRoof(W, 8, 9, 0, 3.6, { c: '#e8d8c8' }));
  b.box('plaster', -9, 0, -17, 13, 8.6, 6, '#f7e2b8'); b.at(-9, 8.6, -17, 0, () => gableRoof(W, 13, 6, 0, 3.2, {}));
}

/** Round open-air playhouse across the river. */
export function playhouse(W) {
  const { b } = W, R = 14, n = 16, tm = '#7e593d', pl = '#fdeccb';
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * 6.283, f = 2 * R * Math.tan(Math.PI / n), hR = R * Math.cos(Math.PI / n);
    b.at(Math.sin(a) * hR, 0, Math.cos(a) * hR, a, () => { panel(b, 'brick', 0, 0, f, 1.2, '#fff'); b.at(0, 1.2, 0, 0, () => framed(W, f, 3.4, { plaster: pl, timber: tm, bays: 2, win: 0.4, pattern: 'brace' })); b.at(0, 4.6, 0, 0, () => framed(W, f, 3.2, { plaster: pl, timber: tm, bays: 2, win: 0.3, pattern: 'cross' })); });
  }
  b.lathe('thatch', 0, 7.6, 0, [[R + 0.8, 0], [R - 2, 3], [R - 4.6, 0.6]], n, '#fff', { cap: false });
  b.at(0, 7.6, -7, 0, () => { b.box('plaster', 0, 0, 0, 7, 4, 5, pl); gableRoof(W, 7, 5, 4, 3, { mat: 'thatch', thick: 0.3 }); flagPole(W, 0, 6.8, 0, 6, '#f7f0e0', '#c24a35', { len: 3.4, tall: 2, }); });
}

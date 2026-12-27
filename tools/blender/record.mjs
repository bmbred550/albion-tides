/**
 * Writes down how the game builds its houses, sights, walls and street furniture, piece by piece and kit by kit, so that town_kits.py can build each piece again in Blender.
 *   node tools/blender/record.mjs work/kits.json
 * A new piece: add a rec(...) line under its kit. A new kit: start(name), its pieces, and name it in the plan of each town that wants it.
 * It runs a copy of js/ in which the pieces that Blender makes better (windows, roofs, doors, chimneys, ivy) are only noted, not drawn.
 */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = path.resolve(import.meta.dirname, '../..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'london-')), out = process.argv[2];
fs.cpSync(`${root}/js`, `${tmp}/js`, { recursive: true }); fs.writeFileSync(`${tmp}/package.json`, '{"type":"module"}');
const three = fs.readdirSync(`${root}/vendor`, { recursive: true }).find((f) => /three\.module(\.min)?\.js$/.test(f));
fs.mkdirSync(`${tmp}/node_modules/three`, { recursive: true }); fs.cpSync(path.dirname(`${root}/vendor/${three}`), `${tmp}/node_modules/three/`, { recursive: true }); fs.writeFileSync(`${tmp}/node_modules/three/package.json`, JSON.stringify({ name: 'three', type: 'module', exports: { '.': `./${path.basename(three)}` } }));
let kit = fs.readFileSync(`${tmp}/js/city/kit.js`, 'utf8');
const note = (head, body) => { const i = kit.indexOf(head); if (i < 0) throw new Error(`kit.js has no "${head}"`); const j = kit.indexOf(' {\n', i + head.length - 3) + 3; kit = kit.slice(0, j) + body + kit.slice(j); };
note('export function windowAt(', '{ const on = lit === null ? W.r() < 0.62 : lit; W.b.note("window", { x, y, w, h, z, on, sill, box, frame: col(frame), shutters: shutters && col(shutters) }); return; }\n');
note('export function door(', '{ W.b.note("door", { x, w, h, c: col(c), frame: col(frame), arch, stone, steps, z }); if (lamp) lantern(W, x + w / 2 + 0.55, Math.min(2.45, h * 0.88), 0.42, true); return; }\n');
note('export function gableRoof(', `{ const { b } = W; b.note('gable', { w, d, y, h, mat, c: col(c), over, eave, sag, barge: col(barge), thick });
  for (const s of [-1, 1]) b.at(s * w / 2, y, 0, s * Math.PI / 2, () => { if (gable) gable(d, h, ends.includes(s < 0 ? 'l' : 'r')); else b.tri('plaster', [-d / 2, 0, 0], [d / 2, 0, 0], [0, h, 0], '#d8c39c', '#f0dcb4'); }); return; }\n`);
note('export function hipRoof(', '{ W.b.note("hip", { w, d, y, h, mat, c: col(c), eave }); return; }\n');
note('export function chimney(', '{ W.b.note("chimney", { x, z, y: y0, h, w, d, c: col(c), pots, mat }); if (smoke) W.smoke(x, y0 + h + 0.45, z); return; }\n');
note('export function ivy(', '{ W.b.note("ivy", { x, y, w, h }); return; }\n');
note('export function panel(', '{ b.note("panel", { mat, x, y, w, h, c: col(c) }); return; }\n');
fs.writeFileSync(`${tmp}/js/city/kit.js`, kit);
const load = (f) => import(pathToFileURL(`${tmp}/js/${f}`)), { Batch, col } = await load('gfx/batch.js'), { rng } = await load('gfx/textures.js'), K = await load('city/kit.js'), L = await load('city/landmarks.js'), Pr = await load('city/props.js'), Wk = await load('city/works.js');

class Notes extends Batch {
  ops = [];
  note(op, o) { this.ops.push([op, this.m.elements.map((v) => +v.toFixed(5)), this.flat ? { ...o, plain: true } : o]); }
  quad(mat, a, b, c, d, cb, ct = cb, uv = null, uOff = 0) { this.note('quad', { mat, p: [a, b, c, d], cb: col(cb), ct: col(ct), uv, uOff }); }
  tri(mat, a, b, c, cb, ct = cb) { this.note('tri', { mat, p: [a, b, c], cb: col(cb), ct: col(ct) }); }
  box(mat, x, y, z, w, h, d, c, { skip = 'd', turn = false, top = null } = {}) { this.note('box', { mat, x, y, z, w, h, d, c: col(c), skip, turn, top: top && col(top) }); }
  beam(mat, x0, y0, x1, y1, wd, t, c, z = 0) { this.note('beam', { mat, x0, y0, x1, y1, wd, t, c: col(c), z }); }
  lathe(mat, x, y, z, prof, seg, c, { flat = false, cap = true, a0 = 0, sx = 1, sz = 1 } = {}) { this.note('lathe', { mat, x, y, z, prof: prof.map(([r, h, k]) => [r, h, col(k || c)]), seg, flat, cap, a0, sx, sz }); }
  blob(mat, x, y, z, rx, ry, rz, cLow, cHigh, r, lump = 0.18, seg = 8, rings = 5) { this.note('blob', { mat, x, y, z, rx, ry, rz, lo: col(cLow), hi: col(cHigh), lump, seg, rings }); }
}
const all = {}, list = (o) => Object.values(o); let kitName = '';
const start = (name) => { kitName = name; };
/** fine: a piece of works.js, noted with all its detail, and once more without it for phones. */
function rec(name, seed, fn, { fine = false, ...extra } = {}) {
  const note = (full) => { const b = new Notes(0), W = K.createWorks(b, rng(seed), true); W.fine = full; const got = fn(W, b) || {}; return { b, W, got }; }, { b, W, got } = note(fine);
  all[name] = { kit: kitName, ops: b.ops, ...(fine ? { light: note(false).b.ops } : {}), meta: { ...extra, ...got, smokes: W.smokes.map((p) => p.map((v) => +v.toFixed(3))), lamps: W.lamps.map((l) => [l.x, l.y, l.z, l.size, l.pool].map((v) => +v.toFixed(3))) } };
}
/* street: for a town anywhere, each piece at the origin */
start('street');
rec('barrel', 1, (W) => Pr.barrel(W, 0, 0)); rec('crate', 1, (W) => Pr.crate(W, 0, 0)); rec('sack', 1, (W) => Pr.sack(W, 0, 0)); rec('bench', 1, (W) => Pr.bench(W, 0, 0)); rec('table', 1, (W) => Pr.bench(W, 0, 0, true));
for (let i = 0; i < 6; i++) rec(`stall-${i}`, 5 + i, (W) => Pr.stall(W, 0, 0, 0, i));
for (const t of [false, true]) rec(t ? 'topiary-tall' : 'topiary', 1, (W) => Pr.topiary(W, 0, 0, 1, t));
rec('conduit', 1, (W) => Pr.conduit(W, 0, 0)); rec('lamp', 1, (W) => K.lampPost(W, 0, 0)); rec('haystack', 1, (W) => Pr.hay(W, 0, 0));
for (const l of ['hay', 'barrels', 'sacks']) rec(`cart-${l}`, 3, (W) => Pr.cart(W, 0, 0, 0, l));
for (let i = 0; i < 3; i++) all[`tree-${i}`] = { kit: kitName, ops: [['tree', [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], { kind: i }]], meta: {} };
/* harbour: for a port anywhere */
start('harbour');
rec('crane', 1, (W) => Pr.crane(W, 0, 0, 0)); rec('bollard', 1, (W) => Pr.bollard(W, 0, 0)); rec('rope-coil', 1, (W) => Pr.ropeCoil(W, 0, 0)); rec('net-rack', 1, (W) => Pr.netRack(W, 0, 0, 0)); rec('anchor', 1, (W) => Pr.anchorProp(W, 0, 0, 0)); rec('cannon', 1, (W) => Pr.cannon(W, 0, 0, 0));
rec('quay', 1, (W) => Wk.quayWall(W, 0, 0), { fine: true, water: true }); rec('slipway', 1, (W) => Wk.slipway(W, 0, 0), { fine: true });
/* walls and stone-bridge: for any walled town, any wide river */
start('walls');
rec('wall', 1, (W) => Wk.wallPiece(W), { fine: true }); rec('drum', 1, (W) => Wk.drum(W, 0, 0), { fine: true }); rec('town-gate', 1, (W) => Wk.townGate(W, 0, 0, 0), { fine: true });
start('stone-bridge');
rec('bridge-span', 1, (W) => Wk.bridgeSpan(W, 0, 0), { fine: true, water: true }); rec('bridge-house', 1, (W) => Wk.overHouse(W, 0, 0), { fine: true }); rec('bridge-gate', 1, (W) => Wk.bridgeGate(W, 0, 0), { fine: true });
/* timber-houses: for the north of Europe. White plaster, oak and tiles are given their colour in the game. */
start('timber-houses');
const base = { plaster: '#ffffff', timber: '#a08468', roofC: '#ffffff', d: 10 };
const H = [
  [5.4, { floors: 3, gz: true, ground: 'plaster', shop: false, pattern: 'brace' }], [5.9, { floors: 2, gz: true, ground: 'stone', shop: false, pattern: 'herring' }],
  [6.3, { floors: 3, gz: true, ground: 'brick', shop: true, pattern: 'studs' }], [6.6, { floors: 2, gz: false, ground: 'plaster', shop: true, pattern: 'cross' }],
  [6.9, { floors: 3, gz: false, ground: 'stone', shop: false, pattern: 'diamond' }], [7.2, { floors: 3, gz: true, ground: 'plaster', shop: true, pattern: 'cross' }],
  [7.6, { floors: 2, gz: false, ground: 'brick', shop: false, pattern: 'studs' }], [6.1, { floors: 3, gz: false, ground: 'plaster', shop: true, pattern: 'herring' }], [8.2, { floors: 2, gz: true, ground: 'stone', shop: true, pattern: 'brace' }],
];
const house = (name, seed, o, extra) => rec(name, seed, (W) => { const q = K.house(W, { ...base, ...o, collide: false }); return { top: +q.top.toFixed(3), ext: +q.ext.toFixed(3), w: o.w, d: o.d || 10 }; }, extra);
H.forEach(([w, o], i) => house(`house-${i}`, 60 + i * 7, { w, ...o }, { kind: 'row' }));
[1, 2, 3, 5, 6].forEach((k, i) => house(`corner-${i}`, 160 + i * 5, { w: H[k][0], ...H[k][1], sides: 'lr' }, { kind: 'corner' }));
for (const [i, w] of [6.4, 7.2].entries()) house(`bridge-${i}`, 210 + i, { w, d: 6.2, shop: true, jetty: 0.3, floors: 3, gz: !!i, ground: 'plaster', sides: i ? '' : 'lr', pattern: i ? 'diamond' : 'brace' }, { kind: 'bridge' });
house('cottage-0', 220, { w: 7.5, d: 5.6, floors: 1, sides: 'lr', gz: false, roofMat: 'thatch', ground: 'plaster', shop: false, h0: 2.7, pitch: 1.5, jetty: 0, lamp: true }, { kind: 'cottage' });
/* london: its own sights. Their footprints, lamps and doors stay with the game's own code. */
start('london');
for (const [id, D] of Object.entries(L.BUILDINGS)) rec(id, 40, (W) => D.build(W));
rec('church', 41, (W) => L.stPauls(W)); rec('palace', 42, (W) => L.palace(W)); rec('tower', 43, (W) => L.towerOfLondon(W));
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(all)); fs.rmSync(tmp, { recursive: true });
const count = {}; for (const { ops } of list(all)) for (const [o] of ops) count[o] = (count[o] || 0) + 1; console.log(Object.keys(all).length, 'models', count, (fs.statSync(out).size / 1e6).toFixed(1), 'MB');

/**
 * Trees grown from a recipe (see oak.js). Layer by layer: roots and trunk, limbs, twigs, shoots of leaves; then the same tree at four levels of detail.
 *   grow(recipe, seed)          the skeleton: where wood and shoots are, in shares of the tree's height
 *   build(tree, level, height)  { wood, leaf } geometries; 0 beside you, 1 near, 2 across a square, 3 on the skyline
 *   floraMaterials(...)         bark and leaves with the pictures from art/flora (made by tools/flora)
 *   createStand(...)            many trees, few draw calls; each one gets its level from how far the camera is
 * Limbs find their way by space colonisation (Runions and others, 2007): marks are strewn where the crown shall be and wood grows to them.
 * Their thickness follows the pipe model: a limb is as thick as all that it carries.
 */
import * as THREE from 'three';
import { rng } from '../world/noise.js';

const TAU = Math.PI * 2, { sqrt, hypot, sin, cos, min, max, exp, pow, abs, floor, PI } = Math;
const mix = (a, b, t) => a + (b - a) * t, clamp = (x) => min(1, max(0, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const unit = (v) => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** Outline of the crown: its radius at height y, looking towards a. */
function envelope({ crown: c }, ph) {
  return (y, a) => {
    const t = (y - c.base) / (1 - c.base); if (t < 0 || t > 1) return 0;
    const body = t < c.widest ? mix(c.skirt, 1, sin(t / c.widest * PI / 2)) : pow(1 - pow((t - c.widest) / (1 - c.widest), c.dome), 1 / c.dome);
    return c.spread * body * (1 + c.uneven * (sin(a * 2 + ph[0]) * .5 + sin(a * 3 + y * 7 + ph[1]) * .6 + sin(a * 5 - y * 11 + ph[2]) * .35));
  };
}

export function grow(recipe, seed = 1) {
  const r = rng(seed * 7919 + 13), g = () => r() + r() + r() - 1.5, { crown, trunk, limbs, shoots } = recipe, ph = [r() * TAU, r() * TAU, r() * TAU, r() * TAU];
  const edge = envelope(recipe, ph), boughs = [];

  /* 1. masses of foliage, more of them near the outside, never too close to one another */
  for (let i = 0; i < 6000 && boughs.length < crown.boughs; i++) {
    const y = mix(crown.base + .02, .97, r()), a = r() * TAU, R = edge(y, a), q = pow(r(), .5), rad = crown.bough * (.78 + r() * .5); if (r() > pow(R / crown.spread, 1.4) * .8 + .22) continue;
    const p = [cos(a) * R * q * .93, y - rad * .3, sin(a) * R * q * .93]; if (p[1] < crown.base + .03 || hypot(p[0], p[2]) < .06 && y < .5) continue;
    if (boughs.every((b) => hypot(b.p[0] - p[0], (b.p[1] - p[1]) * 1.2, b.p[2] - p[2]) > (b.rad + rad) * crown.apart)) boughs.push({ p, rad, tone: r(), warm: r() });
  }
  const marks = [];
  boughs.forEach((b, k) => { const n = floor(limbs.marks * pow(b.rad / crown.bough, 2)); for (let i = 0; i < n; i++) { const d = unit([g(), g() * .8 + .12, g()]), q = b.rad * pow(r(), .42); marks.push([b.p[0] + d[0] * q, b.p[1] + d[1] * q * .72, b.p[2] + d[2] * q, k]); } });

  /* 2. the trunk, with its leader, then wood growing towards the marks */
  const P = [], up = [], kids = [], bough = [], node = (p, parent, k = -1) => { P.push(p); up.push(parent); kids.push([]); bough.push(k); if (parent >= 0) kids[parent].push(P.length - 1); return P.length - 1; };
  const D = limbs.step, stem = floor(trunk.leader / D); let last = -1;
  for (let i = 0; i <= stem; i++) { const y = i * D, k = smooth(.04, .5, y); last = node([(sin(y * 9 + ph[0]) * trunk.lean + sin(y * 21 + ph[1]) * trunk.lean * .4) * k, y, (sin(y * 8 + ph[2]) * trunk.lean + cos(y * 19 + ph[3]) * trunk.lean * .3) * k], last); }
  const first = floor(trunk.fork / D), near = new Int32Array(marks.length), dist = new Float32Array(marks.length).fill(9), open = new Uint8Array(marks.length).fill(1);
  // the great limbs, from their place on the trunk to the rim of the crown: the lowest reach out and level off, the highest climb
  const host = []; for (let i = 0; i < trunk.limbs; i++) {
    const u = (i + .5 + (r() - .5) * .5) / trunk.limbs, from = Math.round(mix(first, stem, pow(u, .8))), a = i * 2.4 + ph[0] + (r() - .5) * .7, p0 = P[from], y = mix(crown.base + .13, .90, pow(u, .85)), R = edge(y, a) * mix(.80, .62, u);
    const p2 = [cos(a) * R, y, sin(a) * R], h = mix(.42, .22, u), rise = mix(.62, .52, u), p1 = [p0[0] + (p2[0] - p0[0]) * h, p0[1] + (y - p0[1]) * rise, p0[2] + (p2[2] - p0[2]) * h], steps = Math.round(hypot(...add(p2, p0, -1)) * 1.08 / D); let n = from;
    for (let j = 1; j <= steps; j++) { const t = j / steps, q = [0, 1, 2].map((c) => (1 - t) ** 2 * p0[c] + 2 * t * (1 - t) * p1[c] + t * t * p2[c]); n = node(q, n); if (t > .22) host.push(n); }
  }
  for (let n = stem - 2; n <= stem; n++) host.push(n);
  let live = marks.map((_, m) => m); const X = Float32Array.from(marks, (q) => q[0]), Y = Float32Array.from(marks, (q) => q[1]), Z = Float32Array.from(marks, (q) => q[2]);
  const offer = (n) => { const [x, y, z] = P[n]; for (let i = 0; i < live.length; i++) { const m = live[i], a = X[m] - x, b = Y[m] - y, c = Z[m] - z, d = a * a + b * b + c * c; if (d < dist[m]) { dist[m] = d; near[m] = n; } } }, close = limbs.reach ** 2;
  const sweep = () => { live = live.filter((m) => open[m] && dist[m] >= close); };
  for (const n of host) offer(n); sweep();
  for (let turn = 0; turn < 160 && live.length; turn++) {
    const pull = new Map(), born = [];
    for (const m of live) { const n = near[m], p = P[n], v = unit([X[m] - p[0], Y[m] - p[1], Z[m] - p[2]]), e = pull.get(n); if (!e) pull.set(n, { v, m }); else { e.v = add(e.v, v); if (dist[m] < dist[e.m]) e.m = m; } }
    for (const [n, { v, m }] of pull) {
      if (kids[n].length > 2) { open[m] = 0; continue; }
      const u = n <= stem ? [0, 0, 0] : unit(add(P[n], P[up[n]], -1)); let d = unit(add(unit(v), u, limbs.inertia)); d = unit([d[0] + g() * limbs.gnarl, d[1] + g() * limbs.gnarl, d[2] + g() * limbs.gnarl]);
      const p = add(P[n], d, D); if (kids[n].some((c) => hypot(P[c][0] - p[0], P[c][1] - p[1], P[c][2] - p[2]) < D * .4)) { open[m] = 0; continue; } born.push(node(p, n, marks[m][3])); // no two shoots in one place
    }
    for (const n of born) offer(n); sweep();
  }
  // old limbs are never straight, and the low ones sag under their weight
  const w = limbs.wander; for (let n = stem + 1; n < P.length; n++) { const p = P[n], o = hypot(p[0], p[2]); p[0] += w * (sin(p[1] * 31 + p[2] * 17 + ph[0]) + .5 * sin(p[1] * 67 + ph[1])); p[2] += w * (sin(p[1] * 29 + p[0] * 19 + ph[2]) + .5 * sin(p[0] * 61 + ph[3])); p[1] += w * .8 * sin(o * 38 + ph[1]) - limbs.sag * o * o * (1 - smooth(crown.base, crown.base + .35, p[1])); }

  /* 3. thickness, from the tips down */
  const rad = new Float32Array(P.length), e = limbs.pipe; let tips = 0;
  for (let n = P.length - 1; n >= 0; n--) { if (!kids[n].length) { rad[n] = 1; tips++; } else rad[n] = pow(kids[n].reduce((s, c) => s + pow(rad[c], e), 0), 1 / e); }
  const k = trunk.girth / rad[first]; for (let n = 0; n < P.length; n++) rad[n] = max(limbs.thin, trunk.girth * pow(rad[n] * k / trunk.girth, limbs.slim));
  for (let n = 0; n < first; n++) rad[n] = trunk.girth * mix(1.10, 1, n / first);

  /* 4. chains: each follows its thickest child to the tip */
  const chains = [], stack = [[0, -1]];
  while (stack.length) { const [from, parent] = stack.pop(); const c = parent < 0 ? [] : [parent]; let n = from; for (;;) { c.push(n); if (!kids[n].length) break; const [a, ...rest] = [...kids[n]].sort((x, y) => (rad[y] - rad[x]) || x - y); for (const q of rest) stack.push([q, n]); n = a; } chains.push({ nodes: c, branch: parent >= 0, r: rad[from], length: c.length * D }); }

  /* 5. shoots of leaves on every thin twig, spread flat to the light. Shuffled, so that the first n are a fair sample of all. */
  const list = [];
  for (let n = stem + 1; n < P.length; n++) {
    if (rad[n] > shoots.wood || bough[n] < 0) continue; const tip = !kids[n].length, times = tip ? shoots.tip : r() < shoots.along ? 1 : 0, b = boughs[bough[n]], t = unit(add(P[n], P[up[n]], -1)); if (!b) continue;
    for (let i = 0; i < times; i++) {
      const out = unit([P[n][0] - b.p[0] + g() * .01, (P[n][1] - b.p[1]) * 1.3, P[n][2] - b.p[2] + g() * .01]), far = unit([P[n][0], (P[n][1] - crown.heart) * 1.1, P[n][2]]);
      const d = unit([t[0] * .5 + out[0] * .7 + far[0] * .35 + g() * .75, t[1] * .4 + out[1] * .6 + far[1] * .2 + shoots.rise + g() * .55, t[2] * .5 + out[2] * .7 + far[2] * .35 + g() * .75]);
      const f = unit([out[0] * .7 + far[0] * .65 + g() * .8, out[1] * .5 + .42 + g() * .6, out[2] * .7 + far[2] * .65 + g() * .8]), side = unit(cross(d, f));
      list.push({ p: add(P[n], d, -shoots.size * .12), d, side, face: cross(side, d), out, far, size: shoots.size * (.78 + r() * .5), kind: tip && i === 0 && r() < .45 ? 2 : r() < .5 ? 0 : 1, flip: r() < .5, tone: r(), b: bough[n], bend: .10 + r() * .28 });
    }
  }
  for (let i = list.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }

  // the highest leaf is the height of the tree
  const fit = 1 / list.reduce((m, s) => max(m, s.p[1] + max(0, s.d[1]) * s.size * .85), 0); for (const p of [...P, ...list.map((s) => s.p), ...boughs.map((b) => b.p)]) for (let i = 0; i < 3; i++) p[i] *= fit; for (const b of boughs) b.rad *= fit;

  /* 6. how much sky each place sees through the leaves above it */
  const G = 26, S = 1.5, cell = new Float32Array(G * G * G), at = (p) => { const i = floor((p[0] / S + .5) * G), j = floor(p[1] / S * G), l = floor((p[2] / S + .5) * G); return i < 0 || j < 0 || l < 0 || i >= G || j >= G || l >= G ? -1 : (l * G + j) * G + i; };
  for (const s of list) { const c = at(add(s.p, s.d, s.size * .5)); if (c >= 0) cell[c] += s.size * s.size; }
  const rays = [[0, 1, 0], ...Array.from({ length: 9 }, (_, i) => unit([cos(i * 2.4), .25 + (i % 3) * .4, sin(i * 2.4)]))], full = S / G * S / G;
  const sky = (p) => { let s = 0; for (const d of rays) { let q = 0; for (let i = 1; i < 9; i++) { const c = at(add(p, d, i * S / G * .9)); if (c >= 0) q += cell[c]; } s += exp(-q / full * shoots.dense); } return s / rays.length; };
  for (const s of list) s.sky = sky(add(s.p, s.d, s.size * .6));
  const roots = Array.from({ length: trunk.roots }, (_, i) => ({ a: (i + (r() - .5) * .7) / trunk.roots * TAU, w: .30 + r() * .22, k: .6 + r() * .7, turn: (r() - .5) * 1.2 })), burrs = Array.from({ length: trunk.burrs }, () => ({ a: r() * TAU, y: mix(.05, trunk.fork, r()), k: .10 + r() * .14, w: .3 + r() * .25 }));
  return { recipe, seed, P, rad, chains, boughs, shoots: list, sky, roots, burrs, ph, stats: { nodes: P.length, tips, chains: chains.length, shoots: list.length } };
}

/** Points along a line that matter: the rest lies within tol of the straight way between them. */
function thin(points, tol) {
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const go = (a, b) => { let far = 0, at = -1; const p = points[a].p, d = add(points[b].p, p, -1), l = hypot(...d) || 1; for (let i = a + 1; i < b; i++) { const c = cross(add(points[i].p, p, -1), d), h = hypot(...c) / l + abs(points[i].r - mix(points[a].r, points[b].r, (i - a) / (b - a))) * 1.5; if (h > far) { far = h; at = i; } } if (far > tol) { keep[at] = 1; go(a, at); go(at, b); } };
  go(0, points.length - 1); return points.filter((_, i) => keep[i]);
}

/** What each level keeps. wood: thinnest limb drawn. tol: how far a limb may stray. sides: of the trunk. leaves: share of the shoots, grow: how much larger they get, bend: folded cards, boughs: whole boughs on a card instead of shoots. */
export const LEVELS = [
  { wood: .0008, tol: .0020, sides: 28, trunk: .010, leaves: 1, grow: 1, bend: true },
  { wood: .0026, tol: .0035, sides: 16, trunk: .022, leaves: .45, grow: 1.36 },
  { wood: .0062, tol: .008, sides: 9, trunk: .05, leaves: .13, grow: 2.0, boughs: 2 },
  { wood: .012, tol: .02, sides: 5, trunk: .12, leaves: 0, grow: 1, boughs: 3 },
];

export function build(tree, level = 0, height = tree.recipe.height) {
  const { recipe, P, rad, chains, boughs, shoots, sky, roots, burrs, ph } = tree, L = LEVELS[level]; if (!L || !(height > 0)) throw new RangeError('no such level or height');
  const { trunk, bark, leaf, crown } = recipe, buf = () => ({ p: [], n: [], c: [], u: [], i: [] }), wood = buf(), green = buf();
  const put = (b, p, n, c, u, v) => { b.p.push(p[0] * height, p[1] * height, p[2] * height); b.n.push(n[0], n[1], n[2]); b.c.push(c[0], c[1], c[2]); b.u.push(u, v); return b.p.length / 3 - 1; };

  /* wood */
  const shape = (a, y) => { // the foot of the trunk: buttresses that run up into flutes, and a few burrs
    let k = .24 * exp(-y / .030); for (const q of roots) { let d = abs(a - q.a) % TAU; d = min(d, TAU - d) / q.w; const w = exp(-d * d); k += q.k * w * (trunk.flare * exp(-y / .026) + .13 * exp(-y / .13)); }
    for (const q of burrs) { let d = abs(a - q.a) % TAU; d = min(d, TAU - d) / q.w; const h = (y - q.y) / .016; k += q.k * exp(-d * d - h * h); } return 1 + k + .035 * sin(a * 3 + y * 20 + ph[0]) + .02 * sin(a * 7 - y * 60 + ph[1]);
  };
  const tube = (pts, sides, { foot = false, shade = 1 } = {}) => {
    const n = pts.length; let ref = null, run = 0; const start = wood.p.length / 3, around = max(1, Math.round(TAU * pts[0].r * height / bark.wide)), reps = foot ? max(2, around) : around, S = sides + 1, ring = [];
    for (let i = 0; i < n; i++) {
      const { p, r } = pts[i], t = unit(add(pts[min(i + 1, n - 1)].p, pts[max(i - 1, 0)].p, -1)); if (i) run += hypot(...add(p, pts[i - 1].p, -1)) * height / max(.35, foot ? 1 : pow(r / pts[0].r, .5));
      if (foot && i) { let far = 0; for (const a of [0, 1.6, 3.1, 4.7]) far += abs(r * shape(a, p[1]) - pts[i - 1].r * shape(a, pts[i - 1].p[1])) / 4; run += far * height; } // the picture is not stretched where the foot spreads
      if (!ref) ref = unit(cross(t, abs(t[1]) > .9 ? [0, 0, 1] : [0, 1, 0])); ref = unit(add(ref, t, -dot(ref, t))); const w = cross(t, ref), see = shade * mix(.42, 1, pow(sky(p), .6)), moss = foot ? exp(-p[1] / .05) : 0;
      for (let j = 0; j <= sides; j++) {
        const a = j % sides / sides * TAU, d = add([ref[0] * cos(a), ref[1] * cos(a), ref[2] * cos(a)], w, sin(a)), k = foot ? shape(a, p[1]) : 1 + .07 * sin(a * 2 + i), q = add(p, d, r * k); ring.push(q);
        const north = clamp(.5 - d[2] * .5), lo = foot ? mix(.55, 1, smooth(-.01, .05, p[1])) : 1, f = see * lo * mix(1, .8 + .4 * sin(a * 3 + p[1] * 40 + ph[2]) ** 2, .35), g = moss * north * .5 + (1 - moss) * north * .16 * smooth(.2, -.4, -d[1]);
        put(wood, q, d, [f * mix(1, .72, g), f * mix(1, 1.04, g), f * mix(1, .50, g)], j / sides * reps, run / bark.long);
      }
    }
    // the foot's true slopes: from its own points, not from a cylinder
    if (foot) for (let i = 0; i < n; i++) for (let j = 0; j <= sides; j++) { const at = (a, b) => ring[min(n - 1, max(0, a)) * S + (b + sides) % sides], m = unit(cross(add(at(i, j + 1), at(i, j - 1), -1), add(at(i + 1, j), at(i - 1, j), -1))), o = (start + i * S + j) * 3, s = dot(m, [wood.n[o], wood.n[o + 1], wood.n[o + 2]]) < 0 ? -1 : 1; wood.n[o] = m[0] * s; wood.n[o + 1] = m[1] * s; wood.n[o + 2] = m[2] * s; }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = start + i * S + j, b = a + S; wood.i.push(a, a + 1, b + 1, a, b + 1, b); }
  };
  chains.forEach((c, k) => {
    if (k && (c.r < L.wood || c.nodes.length < 3 && level)) return;
    let pts = c.nodes.map((n, i) => ({ p: P[n], r: rad[n] }));
    if (c.branch) { const mum = pts[0]; pts[0] = { p: mum.p, r: min(mum.r * .92, c.r * 1.55) }; if (pts.length > 2) pts[1] = { p: pts[1].p, r: min(mum.r * .9, c.r * 1.22) }; }
    pts[pts.length - 1].r *= .4;
    if (!k) { // the trunk gets extra rings where its foot spreads
      const cut = pts.findIndex((q) => q.p[1] >= trunk.fork), low = pts.slice(0, cut + 1), rows = [], at = (y) => { let i = 0; while (i < low.length - 2 && low[i + 1].p[1] < y) i++; const t = clamp((y - low[i].p[1]) / (low[i + 1].p[1] - low[i].p[1])); return { p: low[i].p.map((v, j) => mix(v, low[i + 1].p[j], t)), r: mix(low[i].r, low[i + 1].r, t) }; };
      const top = low.at(-1).p[1]; for (let y = 0; y < top - L.trunk * .5; y += L.trunk * mix(.55, 1.9, smooth(0, .14, y))) rows.push(at(y)); rows[0].p = [rows[0].p[0], -.012, rows[0].p[2]]; tube([...rows, at(top)], L.sides, { foot: true, shade: .95 });
      pts = pts.slice(cut); pts = [{ p: low.at(-1).p, r: low.at(-1).r * 1.03 }, ...pts.slice(1)];
    }
    if (level === 0 || k === 0 || pts[0].r > L.wood) { const q = thin(pts, L.tol); tube(q, max(3, Math.round(min(L.sides * .62, 3 + c.r * height * [90, 60, 36, 18][level] / 1.6)))); }
  });
  if (level < 2) for (const q of roots) { // roots leave the buttresses along the ground, wind a little and dive
    const pts = [], n = level ? 6 : 11, R = trunk.girth, len = 2.2 + q.k * 2.4; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = q.a + q.turn * t * t * .7 + .13 * sin(t * 6 + q.k * 9) * t, d = R * (1.05 + t * len), rr = R * .34 * q.k * pow(1 - t, .75) + .0012; pts.push({ p: [P[0][0] + cos(a) * d, rr * .30 - .006 * t + .0025 * sin(t * 11 + q.k * 5) * (1 - t), P[0][2] + sin(a) * d], r: rr }); }
    tube(pts, level ? 5 : 8, { shade: .8 });
  }

  /* leaves: cards that hold a whole shoot each. Lit as part of their bough and of the crown, not as flat cards */
  const U = [[0, .5], [.5, .5], [0, 0], [.5, 0]], pad = .004, lean = leaf.lean;
  const card = (s, size, kind, tint, n, bend) => {
    const [u0, v0] = U[kind], a = s.flip ? .5 - pad : pad, b = .5 - a, rows = bend ? 3 : 2, half = size * .5, start = green.p.length / 3;
    for (let j = 0; j < rows; j++) {
      const t = j / (rows - 1), c = add(add(s.p, s.d, size * t), s.face, -s.bend * size * t * t), l = mix(.42, 1.12, t);
      for (const e of [-1, 1]) { const q = add(c, s.side, half * e), m = unit(add(add(n, s.side, e * lean), s.d, (t - .4) * lean)); put(green, bend ? add(q, s.face, -.06 * size * (t > .2 ? 1 : 0)) : q, m, [tint[0] * l, tint[1] * l, tint[2] * l], u0 + (e < 0 ? a : b), v0 + mix(pad, .5 - pad, t)); }
      if (j) { const o = start + (j - 1) * 2; green.i.push(o, o + 1, o + 3, o, o + 3, o + 2); }
    }
  };
  const paint = (see, b, tone) => { const s = mix(leaf.deep, 1, pow(clamp(see * leaf.open), .75)) * mix(.86, 1.14, tone) * mix(.90, 1.10, b.tone), y = (b.warm - .5) * leaf.vary + (tone - .5) * leaf.vary * .7; return [s * leaf.tint[0] * (1 + y), s * leaf.tint[1] * (1 + y * .25), s * leaf.tint[2] * (1 - y * .8)]; };
  const count = floor(shoots.length * L.leaves);
  for (let i = 0; i < count; i++) { const s = shoots[i], b = boughs[s.b], n = unit([s.out[0] * .75 + s.far[0] * .55 + s.face[0] * .55, s.out[1] * .75 + s.far[1] * .45 + s.face[1] * .55 + .22, s.out[2] * .75 + s.far[2] * .55 + s.face[2] * .55]); card(s, s.size * L.grow, s.kind, paint(s.sky, b, s.tone), n, L.bend); }
  if (L.boughs) { // far away, a bough is a few cards that each carry a whole one
    const r = rng(tree.seed * 31 + 7), g = () => r() + r() + r() - 1.5;
    for (const b of boughs) for (let i = 0; i < L.boughs; i++) {
      const o = unit([g(), g() * .7 + .3, g()]), far = unit([b.p[0], b.p[1] - crown.heart, b.p[2]]), d = unit([far[0] * .6 + g(), .5 + g() * .7, far[2] * .6 + g()]), f = unit([o[0] * .8 + g() * .6, o[1] * .5 + .25, o[2] * .8 + g() * .6]), side = unit(cross(d, f)), size = b.rad * (level === 2 ? 2.0 : 2.9) * (.88 + r() * .24), c = add(b.p, o, b.rad * .38), p = add(c, d, -size * .5); p[1] -= max(0, max(p[1], p[1] + d[1] * size) + size * .5 * abs(side[1]) - 1.01); // never higher than the tree
      card({ p, d, side, face: cross(side, d), bend: .12, flip: r() < .5 }, size, 3, paint(sky(add(c, o, b.rad * .5)), b, r()), unit([o[0] * .7 + far[0] * .6, o[1] * .6 + far[1] * .5 + .3, o[2] * .7 + far[2] * .6]), false);
    }
  }
  const done = (b) => { const q = new THREE.BufferGeometry(); for (const [k, s, n] of [['position', 'p', 3], ['normal', 'n', 3], ['color', 'c', 3], ['uv', 'u', 2]]) q.setAttribute(k, new THREE.Float32BufferAttribute(b[s], n)); q.setIndex(b.i); q.computeBoundingSphere(); return q; };
  return { wood: done(wood), leaf: done(green) };
}

/** Bark and leaves. tex: { bark, barkN, leaf, leafN }, slopes may be missing on a phone. time: a uniform, for the wind. smoothEdges: with antialiasing, cut-out edges are as soft as any other. */
export function floraMaterials(tex, { time = { value: 0 }, smoothEdges = false, wind = 1 } = {}) {
  const wood = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.bark, normalMap: tex.barkN || null }); if (tex.barkN) wood.normalScale.set(1, 1);
  const leaf = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.leaf, normalMap: tex.leafN || null, alphaTest: .42, side: THREE.DoubleSide, alphaToCoverage: smoothEdges }); if (tex.leafN) leaf.normalScale.set(1.6, 1.6);
  const size = (tex.leaf.image?.width || 1024).toFixed(1);
  leaf.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.vertexShader = `uniform float uTime;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float far = length(position.xz) + position.y * .15, turn = uTime * 1.3 + dot(position, vec3(.9, .5, .7));
        #ifdef USE_INSTANCING
          turn += dot(instanceMatrix[3].xz, vec2(.31, .17));
        #endif
        transformed += vec3(sin(turn), .35 * sin(turn * 1.7 + 1.), cos(turn * .83)) * far * ${(0.0042 * wind).toFixed(5)}; }`);
    s.fragmentShader = s.fragmentShader
      // a card is lit as part of a round bough, alike from both sides
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : -\s*1\.0/, '1.0'))
      .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -.7 )')) // leaves stay crisp
      // cut-outs keep their mass when they get small, and cards seen edge-on fade instead of showing as lines
      .replace('#include <alphatest_fragment>', `{ vec2 px = vMapUv * ${size}, dx = dFdx(px), dy = dFdy(px); float mip = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy))));
        vec3 flatN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); diffuseColor.a = min(1., diffuseColor.a * (1. + mip * .22)) * smoothstep(.10, .48, abs(dot(flatN, normalize(vViewPosition)))) * smoothstep(.45, 1.1, length(vViewPosition)); } // and leaves in your face give way
        #include <alphatest_fragment>`)
      // light goes through a leaf: softer on the shaded side, golden green against the sun
      .replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace(/float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/, `float facing = dot(geometryNormal, directLight.direction);
        float dotNL = saturate(facing * .74 + .26); vec3 irradiance = dotNL * directLight.color;
        float through = pow(saturate(dot(-geometryViewDir, directLight.direction)), 3.) * .38 + saturate(-facing) * .10;
        irradiance += directLight.color * vec3(.80, 1., .34) * through;`));
  };
  leaf.customProgramCacheKey = () => 'flora-leaf'; return { wood, leaf };
}

const LOADED = new Map();
/** Pictures of a species from art/flora. fine: with slopes too. */
export function floraTextures(species, fine) {
  const key = species + !!fine; if (LOADED.has(key)) return LOADED.get(key); const loader = new THREE.TextureLoader();
  const get = async (n, colour, wrap) => { const t = await loader.loadAsync(`./art/flora/${species}-${n}.webp`); if (colour) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = fine ? 8 : 4; return t; };
  const p = Promise.all([get('bark', true, true), get('leaf', true, false), fine ? get('bark-n', false, true) : null, fine ? get('leaf-n', false, false) : null]).then(([bark, leaf, barkN, leafN]) => ({ bark, leaf, barkN, leafN })); LOADED.set(key, p); p.catch(() => LOADED.delete(key)); return p;
}

/**
 * Many trees of one species. trees: grown skeletons (variants). items: [{ x, z, y?, turn, size, tall, light, variant }].
 * most: how many trees may have the finest levels at once, the nearest first. shadeTo: the last level that throws a shadow. reach: up to how many metres each level is used, finest first (0 leaves a level out). Call update(camera) every frame; it returns true when a tree has changed its level.
 */
export function createStand(scene, trees, items, mats, { height, reach = [13, 30, 70], most = [2, 6], shadows = false, shadeTo = 3, name = 'flora' } = {}) {
  const meshes = new Map(), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), size = new THREE.Vector3(), tone = new THREE.Color(), level = new Int8Array(items.length).fill(-1);
  const matrix = items.map((t) => m.compose(pos.set(t.x, t.y || 0, t.z), q.setFromAxisAngle(up, t.turn || 0), size.set(t.size, t.size * (t.tall || 1), t.size)).clone());
  const slot = (v, l) => { // a level is only modelled once some tree needs it
    const key = v * 8 + l; if (meshes.has(key)) return meshes.get(key); const g = build(trees[v], l, height), many = items.filter((t) => t.variant === v).length;
    const pair = ['wood', 'leaf'].map((k) => { const im = new THREE.InstancedMesh(g[k], mats[k], many); im.name = `${name}:L${l}:${k}`; im.count = 0; im.castShadow = !!shadows && l <= shadeTo; im.receiveShadow = !!shadows; im.setColorAt(0, tone.setRGB(1, 1, 1)); scene.add(im); return im; }); meshes.set(key, pair); return pair;
  };
  const fill = () => {
    const lists = new Map(); items.forEach((t, i) => { const k = t.variant * 8 + level[i]; if (!lists.has(k)) lists.set(k, []); lists.get(k).push(i); }); for (const k of lists.keys()) slot(k >> 3, k & 7);
    for (const [k, pair] of meshes) { const l = lists.get(k) || []; for (const im of pair) { im.count = l.length; im.visible = l.length > 0; l.forEach((i, n) => { const c = items[i].light ?? 1; im.setMatrixAt(n, matrix[i]); im.setColorAt(n, tone.setRGB(c, c, c * .97)); }); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; if (l.length) im.computeBoundingSphere(); } }
  };
  return {
    level, meshes,
    update(camera) {
      let changed = false; const c = camera.position, used = [0, 0, 0, 0], order = items.map((t, i) => [hypot(c.x - t.x, c.z - t.z, c.y - height * .5) * (level[i] >= 0 && level[i] < 3 ? .94 : 1), i]).sort((a, b) => a[0] - b[0]); // a little slack for what is fine already, so that nobody at the border sees it flicker
      for (const [d, i] of order) { let l = 0; while (l < 3 && (d > reach[l] || used[l] >= (most[l] ?? Infinity))) l++; used[l]++; if (l !== level[i]) { level[i] = l; changed = true; } }
      if (changed) fill(); return changed;
    },
    triangles: () => { let n = 0; for (const [, pair] of meshes) for (const im of pair) n += im.geometry.index.count / 3 * im.count; return n; },
    dispose() { for (const pair of meshes.values()) for (const im of pair) { scene.remove(im); im.geometry.dispose(); im.dispose(); } meshes.clear(); level.fill(-1); },
  };
}

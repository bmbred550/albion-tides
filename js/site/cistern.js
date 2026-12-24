/**
 * The Sunken Palace: a forest of pillars in black water, five chains, two heads of Medusa, and a door.
 * Positions are those of data/seas/med-tale.js, in metres; x east, z south, the water at 0 until it sinks to LOW.
 * The water is a real looking-glass: everything stands a second time upside down under it (`below`), and the plane of the water lies between, half clear.
 * The stone is cut off at the water by a clipping plane on either side, so that neither half shows through the other.
 */
import { Kit } from '../world/kit.js';
import { draw } from './drawings.js';
import { SIGNS, mark } from './drawings-med.js';
import { SITES } from '../game/data/sites.js';

const TAU = Math.PI * 2, LOW = -0.5, FLOOR = -1.4, SPRING = 6.4, PITCH = 5, MARBLE = ['#b3aa94', '#a89f8b', '#bcb39c'], DARK = '#6e675a', BRONZE = '#8a7440', GREEN = '#5d8069', IRON = '#4a4640', OAK = '#5a432c', ROAD = '#8f8873', BACK = -39.9;
const CHAINS = { lion: 0.9, eagle: 1.7, sun: 2.5, lamp: 3.3, stag: 4.1 }, ORDER = ['sun', 'stag', 'eagle', 'lion', 'lamp'];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createCistern({ THREE, quality }) {
  const def = SITES.sunken, low = quality.level === 'low', group = new THREE.Scene(), junk = []; group.background = new THREE.Color('#071310'); group.fog = new THREE.FogExp2('#071310', 0.03);
  group.onBeforeRender = (r) => { r.localClippingEnabled = true; };
  const keep = (x) => { junk.push(x); return x; }, over = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), under = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const above = new THREE.Group(), below = new THREE.Group(); below.scale.y = -1; group.add(above, below);
  /* every material has a twin for the picture in the water, which is cut off on the other side */
  const twins = new Map(), mat = (Type, o) => { const m = keep(new Type({ ...o, clippingPlanes: [over] })), n = keep(new Type({ ...o, clippingPlanes: [under] })); twins.set(m, n); return m; };
  const solid = mat(THREE.MeshLambertMaterial, { vertexColors: true, side: THREE.DoubleSide });
  const mesh = (k, to = above, m = solid) => { const o = new THREE.Mesh(keep(k.geometry ? k.geometry() : k), m); to.add(o); return o; }, at = (x, y, z, ry = 0, to = above) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; to.add(g); return g; };
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = keep(new THREE.CanvasTexture(c)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };
  /** A picture bent round a pillar: middle at `turn` (0 looks south, a quarter looks east), r from the middle of the pillar. */
  const wrap = (map, x, y, z, r, w, h, turn, to = above) => { const g = keep(new THREE.CylinderGeometry(r, r, h, 18, 1, true, turn - w / r / 2, w / r)), o = new THREE.Mesh(g, mat(THREE.MeshLambertMaterial, { map, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide })); o.position.set(x, y, z); to.add(o); return o; };

  // ---- the forest: twelve rows, and as many pillars in each as the lamp can reach
  const spots = []; for (let r = 0; r < 12; r++) for (let c = 0; c < (low ? 13 : 17); c++) { const x = -35 + c * PITCH, z = -35 + r * PITCH; if (!(x > 0 && x < 5 && z > 4)) spots.push([x, z, (r * 7 + c * 5) % 3]); }
  const pillar = (kind) => {
    const k = new Kit(), c = MARBLE[kind], n = low ? 10 : 16; k.box(0, FLOOR, 0, 1.15, 0.5, 1.15, DARK); k.cyl(0, FLOOR + 0.5, 0, 0.56, 0.48, 0.22, c, n); k.cyl(0, FLOOR + 0.72, 0, 0.42, 0.38, SPRING - 1.2 - FLOOR - 0.72, c, n);
    k.cyl(0, SPRING - 1.2, 0, 0.42, 0.42, 0.1, c, n); if (kind === 0) { k.cyl(0, SPRING - 1.1, 0, 0.4, 0.66, 0.7, '#c2b9a2', 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.tri([Math.cos(a - 0.3) * 0.44, SPRING - 1.08, Math.sin(a - 0.3) * 0.44], [Math.cos(a) * 0.86, SPRING - 0.52, Math.sin(a) * 0.86], [Math.cos(a + 0.3) * 0.44, SPRING - 1.08, Math.sin(a + 0.3) * 0.44], '#cfc6ae'); } } else k.cyl(0, SPRING - 1.1, 0, 0.4, 0.68, 0.7, c, kind === 1 ? 4 : n);
    k.box(0, SPRING - 0.4, 0, 1.2, 0.4, 1.2, DARK); return k.geometry();
  };
  const set = (geo, list, m) => { const o = new THREE.InstancedMesh(keep(geo), m, list.length), M = new THREE.Matrix4(); list.forEach(([x, z], i) => o.setMatrixAt(i, M.makeTranslation(x, 0, z))); o.frustumCulled = false; above.add(o); return o; };
  for (let kind = 0; kind < 3; kind++) set(pillar(kind), spots.filter((s) => s[2] === kind), solid);

  // ---- the brick vaults, one over each square of four pillars, and the walls
  const brick = paint(256, 256, (g) => { g.fillStyle = '#6d6452'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = -1; x < 6; x++) { const v = Math.abs(Math.sin(y * 12.9 + x * 78.2) * 43758) % 1; g.fillStyle = `hsl(${16 + v * 12} ${22 + v * 14}% ${27 + v * 13}%)`; g.fillRect(x * 48 + (y % 2) * 24 + 1.5, y * 16 + 2, 45, 12); } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
  const wall = mat(THREE.MeshLambertMaterial, { map: brick, side: THREE.DoubleSide }), H = PITCH / 2, RISE = 1.9, sheet = (P, U) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; };
  { const n = low ? 8 : 12, P = [], U = [], arch = (q) => RISE * Math.sqrt(Math.max(0, 1 - (q / H) ** 2)), pt = (i, j) => { const x = -H + i / n * PITCH, z = -H + j / n * PITCH; return [x, SPRING + Math.max(arch(x), arch(z)), z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], along = arch(q[0][0] + H / n) > arch(q[0][2] + H / n); for (const e of [0, 1, 2, 0, 2, 3]) { P.push(...q[e]); U.push((along ? q[e][2] : q[e][0]) / 1.6, (along ? q[e][0] : q[e][2]) / 1.6); } }
    const bays = []; for (let r = -1; r < 12; r++) for (let c = 0; c < (low ? 12 : 16); c++) { const x = -32.5 + c * PITCH, z = -32.5 + r * PITCH; if (z < -34) { if (x === -32.5 && r) continue; } if (!(x > 0 && x < 5 && z > 4 && z < 11)) bays.push([x, z]); } set(sheet(P, U), bays, wall); }
  const flat = (x0, z0, x1, z1, y0, y1) => { const l = Math.hypot(x1 - x0, z1 - z0), P = [], U = []; for (const [t, y] of [[0, y0], [1, y0], [1, y1], [0, y0], [1, y1], [0, y1]]) { P.push(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t); U.push(t * l / 1.6, y / 1.6); } mesh(sheet(P, U), above, wall); };
  flat(-37.5, BACK, -8.6, BACK, FLOOR, 9); flat(-6.4, BACK, 47.5, BACK, FLOOR, 9); flat(-8.6, BACK, -6.4, BACK, 2.1, 9); flat(-37.5, BACK, -37.5, 22.5, FLOOR, 9); flat(47.5, BACK, 47.5, 22.5, FLOOR, 9); flat(-37.5, 22.5, 47.5, 22.5, FLOOR, 9);

  // ---- the stairs, the landing, the way out
  const k = new Kit(); k.box(2.5, FLOOR, 3.1, 3, 0.3 - FLOOR, 2.6, ROAD); for (let i = 0; i < 26; i++) k.box(2.5, 0.3 + i * 0.31 - 1.1, 4.6 + i * 0.36, 2.2, 1.42, 0.38, i % 2 ? '#7d7664' : '#87806d'); for (const x of [1.3, 3.7]) k.quad([x, FLOOR, 4.4], [x, FLOOR, 13.6], [x, 7.2, 13.6], [x, -0.6, 4.4], '#6f6858'); k.cyl(1.2, 0.3, 2.1, 0.09, 0.08, 0.7, OAK, 7);
  // ---- the fish hole, the rope, the bucket
  const hole = [2.2, -12.3], light = keep(new THREE.MeshBasicMaterial({ color: '#e8f2e4', fog: false })), dayHole = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.95, 0.95)), light); dayHole.rotation.x = Math.PI / 2; dayHole.position.set(hole[0], SPRING + RISE - 0.06, hole[1]); above.add(dayHole);
  { const q = new Kit(), y = SPRING + RISE - 0.05; for (const e of [-1, 1]) { q.box(hole[0] + e * 0.53, y - 0.12, hole[1], 0.12, 0.14, 1.18, OAK, 1, true); q.box(hole[0], y - 0.12, hole[1] + e * 0.53, 1.18, 0.14, 0.12, OAK, 1, true); } mesh(q);
    const f = at(hole[0] + 0.2, y - 0.1, hole[1] + 0.12), m = new Kit(); m.rock(0, 0, 0, 0.17, '#c99a78', 4, 1.1, 1); m.rock(0, 0.03, -0.07, 0.24, '#7a3b3a', 9, 1, 1); mesh(m, f); }
  const bucket = at(hole[0], 0, hole[1]); { const q = new Kit(); q.cyl(0, 0, 0, 0.15, 0.2, 0.32, '#7a5a38', 10); q.cyl(0, 0.05, 0, 0.17, 0.175, 0.03, IRON, 10); q.cyl(0, 0.25, 0, 0.2, 0.2, 0.03, IRON, 10); q.cyl(0, 0.32, 0, 0.012, 0.012, SPRING + RISE - 1.3, '#cbb68c', 5); mesh(q, bucket); }
  const shaft = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.45, 1.15, SPRING + RISE, 20, 1, true)), keep(new THREE.MeshBasicMaterial({ color: '#cfe4d2', transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); shaft.position.set(hole[0], (SPRING + RISE) / 2, hole[1]); group.add(shaft); shaft.renderOrder = 3;

  // ---- the five chains under their marble slab
  k.box(2.5, 2.28, -25, 5, 0.22, 0.6, DARK); k.box(2.5, 2.5, -25, 3.9, 0.66, 0.34, '#d5cfbd'); k.box(2.5, 3.16, -25, 4.2, 0.12, 0.5, DARK);
  { const map = paint(1024, 170, (g, w, h) => { g.fillStyle = '#d9d3c2'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4337'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 40px Georgia, serif'; ['ΙΟΥΣΤΙΝΙΑΝΟΣ ΤΗΝ ΛΙΜΝΗΝ ΕΠΟΙΗΣΕΝ', 'ΠΕΝΤΕ ΤΩΝ ΘΑΥΜΑΤΩΝ ΚΡΕΜΑΤΑΙ', 'ΤΑ ΠΕΣΟΝΤΑ ΚΑΘΕΣ ΩΣ ΕΠΕΣΕΝ'].forEach((t, i) => g.fillText(t, w / 2, 32 + i * 53)); }); const o = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.8, 0.62)), mat(THREE.MeshLambertMaterial, { map })); o.position.set(2.5, 2.83, -24.81); above.add(o); }
  const chains = {}; for (const [id, x] of Object.entries(CHAINS)) {
    const g = at(x, 0, -24.6), q = new Kit(); for (let i = 0; i < 9; i++) q.box(0, 1.62 + i * 0.075, 0, i % 2 ? 0.05 : 0.018, 0.085, i % 2 ? 0.018 : 0.05, i % 5 ? BRONZE : GREEN); q.cyl(0, 0.62, 0, 0.012, 0.012, 0.5, IRON, 5); q.rock(0, 0.55, 0, 0.09, BRONZE, 3, 1, 1); mesh(q, g);
    const disc = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28)), mat(THREE.MeshLambertMaterial, { color: '#7d6a3a' })); disc.rotation.x = Math.PI / 2; disc.position.y = 1.35; g.add(disc);
    const face = new THREE.Mesh(keep(new THREE.CircleGeometry(0.28, 28)), mat(THREE.MeshLambertMaterial, { map: paint(200, 200, (c) => { c.fillStyle = '#b3985a'; c.fillRect(0, 0, 200, 200); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(80,130,105,${0.05 + (i % 5) * 0.03})`; c.beginPath(); c.arc((i * 73) % 200, (i * 131) % 200, 6 + i % 14, 0, TAU); c.fill(); } c.translate(100, 100); c.strokeStyle = '#2c2412'; c.lineWidth = 6.5; c.lineCap = c.lineJoin = 'round'; SIGNS[id](c, 82); }) })); face.position.set(0, 1.35, 0.032); g.add(face); chains[id] = { g, y: 0, held: false };
  }
  wrap(paint(300, 480, (g, w, h) => draws(g, 'falls', w, h)), 5, 1.45, -25, 0.41, 0.55, 0.9, -Math.PI * 0.12);
  function draws(g, name, w, h) { g.drawImage(draw(name, w, h, { wall: true }), 0, 0); }

  // ---- the pillar that weeps
  wrap(paint(512, 1024, (g, w, h) => { g.fillStyle = '#8d9786'; g.fillRect(0, 0, w, h); for (let y = 0; y < 17; y++) for (let x = 0; x < 9; x++) { const X = (x + (y % 2) / 2) * 64, Y = y * 64; g.strokeStyle = '#59604f'; g.lineWidth = 5; g.beginPath(); g.moveTo(X, Y - 30); g.quadraticCurveTo(X + 34, Y, X, Y + 30); g.quadraticCurveTo(X - 34, Y, X, Y - 30); g.stroke(); g.fillStyle = '#4d5545'; g.beginPath(); g.arc(X, Y, 9, 0, TAU); g.fill(); g.fillStyle = 'rgba(215,235,225,.35)'; g.fillRect(X - 2, Y + 10, 4, 40); } }), -10, 2.6, -20, 0.425, TAU * 0.425, 5.4, 0);
  const signs = paint(512, 210, (g, w, h) => { g.fillStyle = '#b9bda9'; g.fillRect(0, 0, w, h); mark(g, w, h, '#231e15'); }); wrap(signs, -10, 0.5, -20, 0.435, 0.72, 0.3, Math.PI * 0.17);

  // ---- the grating, and the road under the water
  const grate = at(-7.5, 0, -20); { const q = new Kit(); for (let i = 0; i < 17; i++) q.box(-2.08 + i * 0.26, -1.2, 0, 0.05, 3.7, 0.05, i % 4 ? IRON : '#6b4a35'); for (const y of [-0.4, 0.7, 1.8, 2.42]) q.box(0, y, 0, 4.2, 0.07, 0.08, IRON); mesh(q, grate); }
  for (let i = 0; i < 24; i++) { const w = 1.5 + ((i * 37) % 7) * 0.05; k.box(-7.5 - w / 2, FLOOR, -20.7 - i * 0.79, w - 0.03, -0.42 - FLOOR + ((i * 13) % 5) * 0.006, 0.76, i % 3 ? ROAD : '#7e7864'); k.box(-7.5 + w / 2, FLOOR, -20.5 - i * 0.79, w - 0.03, -0.42 - FLOOR + ((i * 11) % 5) * 0.006, 0.76, i % 4 ? '#857e6a' : ROAD); }

  // ---- faces: one shape of head for the two Medusas and the god
  const headOf = (c, o = {}) => {
    const g = keep(new THREE.SphereGeometry(1, low ? 56 : 96, low ? 48 : 84)), p = g.attributes.position, C = [], hue = new THREE.Color(c), dark = new THREE.Color(o.dark || '#4b4538'), t = new THREE.Color(), b = (x, y, X, Y, sx, sy) => Math.exp(-(((x - X) / sx) ** 2) - ((y - Y) / sy) ** 2);
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), f = smooth(0.1, 0.5, Z), ax = Math.abs(X); let d = 0, s = 0;
      d += 0.3 * b(X, Y, 0, -0.08, 0.1, 0.13) + 0.2 * b(X, Y, 0, 0.12, 0.07, 0.2); d += 0.17 * b(ax, Y, 0.3, 0.35, 0.28, 0.06); d -= 0.26 * b(ax, Y, 0.32, 0.17, 0.18, 0.1); d += 0.15 * b(ax, Y, 0.32, 0.16, 0.12, 0.065); d += 0.09 * b(ax, Y, 0.42, -0.1, 0.18, 0.15); d += 0.15 * b(X, Y, 0, -0.35, 0.2, 0.045) + 0.13 * b(X, Y, 0, -0.47, 0.17, 0.045); d -= 0.06 * b(X, Y, 0, -0.41, 0.24, 0.02); d += 0.12 * b(X, Y, 0, -0.7, 0.24, 0.14);
      s += 0.75 * b(X, Y, 0, -0.41, 0.23, 0.022) + 1 * b(ax, Y, 0.32, 0.235, 0.17, 0.028) + 1.1 * b(ax, Y, 0.32, 0.165, 0.055, 0.05) + 0.8 * b(ax, Y, 0.32, 0.09, 0.15, 0.022) + 0.6 * b(ax, Y, 0.06, -0.19, 0.035, 0.025);
      p.setXYZ(i, X * 0.74, Y * 0.98, Z * 0.62 + d * f); t.copy(hue).lerp(dark, Math.min(0.85, s * f)); C.push(t.r, t.g, t.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
  };
  const curl = (to, pts, r, c) => { const g = keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), low ? 12 : 22, r, 7)), o = new THREE.Mesh(g, mat(THREE.MeshLambertMaterial, { color: c })); to.add(o); return o; };
  const medusa = (x, spin) => { const g = at(x, -0.32, -34.62), h2 = new THREE.Group(); h2.rotation.z = spin; h2.scale.setScalar(0.56); g.add(h2); mesh(headOf('#bdb6a2'), h2); { const q = new Kit(); q.box(0, -1.02, -0.75, 2.2, 2.05, 1.2, '#99917d', 1, true); mesh(q, h2); } for (let i = 0; i < 15; i++) { const a = -0.55 + i / 14 * (Math.PI + 1.1), X = Math.cos(a) * 0.72, Y = 0.08 + Math.sin(a) * 0.86, w = i % 2 ? 0.2 : -0.2, d = 0.22 + (i % 3) * 0.07, m = (e, t) => [X * e + Math.sin(a) * w * t, Y * e - Math.cos(a) * w * t, 0.05 + d * (1 - Math.abs(e - 1.15) * 2)]; curl(h2, [m(0.86, 0), m(1.02, 1), m(1.16, -1), m(1.3, 1), m(1.38, 0)], 0.075, i % 2 ? '#aaa38e' : '#c4bda8'); } return h2; };
  const upside = medusa(-10, Math.PI); medusa(-5, Math.PI / 2);
  const crankShape = (q) => { q.box(0, -0.03, 0, 0.42, 0.06, 0.06, BRONZE); q.box(0.2, -0.03, 0, 0.06, 0.3, 0.06, GREEN); q.box(0.27, 0.22, 0, 0.18, 0.06, 0.06, BRONZE); }, toothed = at(0, -0.4, 0.76, 0, upside); { const q = new Kit(); crankShape(q); mesh(q, toothed).scale.setScalar(1.1); }

  // ---- the door with its two wheels, and what lies behind it
  const door = at(-7.5, 0, BACK - 0.12); { const q = new Kit(); q.box(0, -0.5, 0, 2.3, 2.7, 0.18, '#cfc8b4'); q.box(0, -0.25, 0.1, 1.8, 2.2, 0.03, '#bdb59f'); q.box(0, 0.44, 0.13, 0.34, 0.34, 0.04, BRONZE); q.box(0, 0.54, 0.155, 0.12, 0.13, 0.02, '#14110c'); mesh(q, door); }
  k.box(-8.78, -0.45, BACK + 0.08, 0.36, 2.75, 0.3, '#c2baa5'); k.box(-6.22, -0.45, BACK + 0.08, 0.36, 2.75, 0.3, '#c2baa5'); k.box(-7.5, 2.3, BACK + 0.08, 3.1, 0.36, 0.36, '#cbc3ad', 1, true);
  const wheel = (x, id) => { const n = def.things[id].steps, g = at(x, 0.75, BACK + 0.14), disc = at(0, 0, 0, 0, g), names = def.things[id].names, map = paint(512, 512, (c) => { c.fillStyle = '#a58a4c'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.strokeStyle = '#4e3f1c'; c.lineWidth = 8; for (const r of [246, 172, 60]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.fillStyle = '#1f180a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${n > 20 ? 30 : 52}px Georgia, serif`; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); c.fillText(names[i], 0, -210); c.restore(); } for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * TAU); c.fillStyle = '#8b7338'; c.fillRect(-12, -168, 24, 110); c.restore(); } });
    const f = new THREE.Mesh(keep(new THREE.CircleGeometry(0.5, 40)), mat(THREE.MeshLambertMaterial, { map })); f.position.z = 0.03; disc.add(f); const rim = new THREE.Mesh(keep(new THREE.TorusGeometry(0.5, 0.035, 8, 40)), mat(THREE.MeshLambertMaterial, { color: '#7a6530' })); disc.add(rim); const q = new Kit(); q.tri([-0.06, 0.66, 0.08], [0, 0.51, 0.08], [0.06, 0.66, 0.08], '#b8452c'); q.box(0, 0.6, 0, 0.16, 0.1, 0.12, GREEN); mesh(q, g); return { disc, n }; };
  const wheels = { row: wheel(-9.45, 'row'), place: wheel(-5.55, 'place') }, fitted = at(-7.5, 0.6, BACK + 0.24); { const q = new Kit(); crankShape(q); q.box(0, -0.03, -0.12, 0.07, 0.07, 0.24, BRONZE); mesh(q, fitted); }
  { const q = new Kit(), z0 = BACK - 0.25, z1 = -47.4, c = '#7d7461', d = '#6b6352'; q.quad([-11, -0.42, z0], [-4, -0.42, z0], [-4, -0.42, z1], [-11, -0.42, z1], '#847b68'); q.quad([-11, -0.42, z1], [-4, -0.42, z1], [-4, 3.4, z1], [-11, 3.4, z1], c); for (const x of [-11, -4]) q.quad([x, -0.42, z0], [x, -0.42, z1], [x, 3.4, z1], [x, 3.4, z0], d); q.quad([-11, 3.4, z0], [-4, 3.4, z0], [-4, 3.4, z1], [-11, 3.4, z1], '#4f4739'); for (const [a, b] of [[-11, -8.6], [-6.4, -4]]) q.quad([a, -0.42, z0], [b, -0.42, z0], [b, 3.4, z0], [a, 3.4, z0], d); q.quad([-8.6, 2.1, z0], [-6.4, 2.1, z0], [-6.4, 3.4, z0], [-8.6, 3.4, z0], d);
    for (let i = 0; i < 6; i++) q.box(-7.5 + (i - 2.5) * 0.52, -0.42, -45.5, 0.5, 0.42 + (i % 2) * 0.05, 2.6, i % 2 ? '#a89a7c' : '#988a6e', 0.94); for (const [x, z, s] of [[-10.2, -46.6, 1], [-9.7, -45.4, 0.7], [-4.8, -46.5, 0.9]]) { q.box(x, -0.42, z, 0.9 * s, 0.7 * s, 0.7 * s, OAK); q.box(x, -0.42 + 0.7 * s, z, 0.95 * s, 0.08, 0.75 * s, '#3f2e1d'); } for (const x of [-9.2, -5.6]) { q.cyl(x, -0.42, -43.9, 0.16, 0.05, 1.05, BRONZE, 8); q.cyl(x, 0.63, -43.9, 0.14, 0.17, 0.06, BRONZE, 10); q.cyl(x, 0.69, -43.9, 0.05, 0.045, 0.16, '#e9dfc4', 7); } mesh(q); }
  const god = at(-7.5, 1.15, -45.6); god.rotation.x = -0.3; { const big = at(0, 0, 0, 0, god); big.scale.setScalar(1.12); mesh(headOf('#e8d6a4', { dark: '#4a3310' }), big); const GOLD = ['#c89b3c', '#dcb150', '#b3852c']; for (let i = 0; i < 30; i++) { const a = -0.05 + i / 29 * (Math.PI + 0.1), e = i % 2 ? 1.12 : 0.98; const x = Math.cos(a) * 0.76 * e, y = 0.12 + Math.sin(a) * 0.95 * e, r = 0.12; curl(big, [0, 1, 2, 3, 4].map((t) => [x + Math.cos(t * 1.5 + i) * r * (1 - t * 0.17), y + Math.sin(t * 1.5 + i) * r * (1 - t * 0.17), 0.1 + t * 0.05]), 0.045, GOLD[i % 3]); }
    for (let i = 0; i < 34; i++) { const a = Math.PI + 0.12 + (i % 17) / 16 * (Math.PI - 0.24), row = i < 17 ? 0 : 1, x = Math.cos(a) * (0.6 + row * 0.12), y = -0.42 + Math.sin(a) * (0.42 + row * 0.24), z = 0.36 - row * 0.12 - Math.abs(x) * 0.25; curl(big, [[x, y + 0.08, z], [x * 1.05 + 0.05, y - 0.03, z + 0.07], [x * 1.08 - 0.05, y - 0.14, z + 0.05], [x * 1.1 + 0.03, y - 0.24, z]], 0.055, GOLD[(i + 1) % 3]); }
    for (const s of [-1, 1]) curl(big, [[s * 0.03, -0.27, 0.78], [s * 0.16, -0.29, 0.74], [s * 0.29, -0.36, 0.62], [s * 0.37, -0.5, 0.52]], 0.045, GOLD[1]); for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, a = 0.35 + (i >> 1) * 0.14, x = Math.cos(a) * 0.86 * s, y = 0.12 + Math.sin(a) * 1.06, o = curl(big, [[x * 0.95, y * 0.95, 0.24], [x * 1.05, y * 1.03 + 0.05, 0.3], [x * 1.14, y * 1.12, 0.2]], 0.04, '#8ea060'); o.scale.z = 1; } }

  // ---- the boat
  const boat = at(2.5, 0, 0.6, Math.PI); { const q = new Kit(), rib = (z) => { const t = z / 1.75, w = 0.62 * (1 - Math.abs(t) ** 2.6), y = 0.3 + 0.16 * t * t; return [w, y]; }, n = 12; for (let i = 0; i < n; i++) { const a = -1.75 + i / n * 3.5, b = -1.75 + (i + 1) / n * 3.5, [wa, ya] = rib(a), [wb, yb] = rib(b); for (const s of [-1, 1]) { q.quad([s * wa, ya, a], [s * wb, yb, b], [s * wb * 0.7, -0.02, b], [s * wa * 0.7, -0.02, a], i % 2 ? '#6a5034' : '#5f472e'); q.quad([s * wa, ya, a], [s * wb, yb, b], [s * (wb + 0.05), yb + 0.03, b], [s * (wa + 0.05), ya + 0.03, a], '#8a6c48'); } q.quad([-wa * 0.7, -0.0, a], [wa * 0.7, -0.0, a], [wb * 0.7, -0.0, b], [-wb * 0.7, -0.0, b], '#4d3a26'); } q.box(0, 0.18, 0.75, 1.05, 0.05, 0.26, '#8a6c48', 1, true); q.box(0, 0.18, -0.95, 0.95, 0.05, 0.3, '#8a6c48', 1, true); { const X = 0.42, Z = 1.15; q.box(X, 0.2, Z, 0.05, 0.62, 0.05, OAK); q.box(X, 0.8, Z, 0.2, 0.03, 0.2, IRON); q.box(X, 1.03, Z, 0.2, 0.05, 0.2, IRON, 0.4); for (const a of [-0.08, 0.08]) for (const b of [-0.08, 0.08]) q.box(X + a, 0.82, Z + b, 0.015, 0.22, 0.015, IRON); } mesh(q, boat); }
  const flameM = mat(THREE.MeshBasicMaterial, { color: '#ffd58a', fog: false }), flame = (x, y, z, to = above) => { const o = new THREE.Mesh(keep(new THREE.SphereGeometry(0.045, 8, 6)), flameM); o.position.set(x, y, z); to.add(o); return o; }, flames = [flame(0.42, 0.91, 1.15, boat), flame(-9.2, 0.92, -43.9), flame(-5.6, 0.92, -43.9)];
  mesh(k);

  // ---- the picture in the water: a second set of everything, made of the twins. Parts that move are tied in pairs.
  const pairs = []; const twin = (a, b) => { for (const c of a.children) { const d = c.clone(false); if (d.material) d.material = twins.get(c.material) || c.material; b.add(d); pairs.push([c, d]); twin(c, d); } }; twin(above, below);
  const moves = pairs.filter(([a]) => a.isGroup), glass = mat(THREE.MeshPhongMaterial, { color: '#0a1a17', transparent: true, opacity: low ? 0.5 : 0.46, shininess: 90, specular: '#33443c', depthWrite: false }); glass.clippingPlanes = null;
  const water = new THREE.Mesh(keep(new THREE.PlaneGeometry(90, 64)), glass); water.rotation.x = -Math.PI / 2; water.position.set(5, 0, -8.5); water.renderOrder = 1; group.add(water);
  const rings = Array.from({ length: 6 }, (_, i) => { const o = new THREE.Mesh(keep(new THREE.RingGeometry(0.9, 1, 32)), keep(new THREE.MeshBasicMaterial({ color: '#8fae9f', transparent: true, opacity: 0, depthWrite: false }))); o.rotation.x = -Math.PI / 2; o.renderOrder = 2; group.add(o); return { o, t: -i * 0.9 }; });

  // ---- light
  const lamp = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.5); l.position.set(x, y, z); group.add(l); return l; }; group.add(new THREE.HemisphereLight('#6f978a', '#3a3a2c', 0.9));
  const own = lamp('#ffc484', 10, 26, 0, 0, 0), bow = lamp('#ffb468', 13, 34, 0, 0, 0), sun = lamp('#dcefdf', 22, 11, hole[0], 5.6, hole[1]), gold = lamp('#ffc06a', 0, 9, -7.5, 1.7, -43.6);

  const now = { y: 0, door: 0, grate: 0, crank: 0 }, want = { ...now }, turn = { row: 0, place: 0 }, aim = { row: 0, place: 0 }, near = (a, b, s) => a + Math.max(-s, Math.min(s, b - a)), berth = new THREE.Vector3(2.5, 0, 0.6), last = berth.clone(); let jolt = 0, head = Math.PI, seen = false;
  return {
    group, exposure: 1.28, finale: [-7.5, 1.15, -45.2], shutAt: { heads: [-7.5, 0.9, -20], chamber: [-7.5, 1, BACK] },
    sync(v, once) {
      if (!v) return; want.y = v.open.heads ? LOW : 0; want.grate = v.open.heads ? 1 : 0; want.door = v.open.chamber ? 1 : 0; toothed.visible = !v.got.crank; fitted.visible = !!v.got.crank;
      for (const id of ['row', 'place']) { const n = wheels[id].n; aim[id] += v.dial[id] - aim[id] - n * Math.round((v.dial[id] - aim[id]) / n); }
      const all = def.tune.length, down = v.open.heads ? def.tune : v.rung.slice(-(v.rung.length % all) || v.rung.length); for (const [id, c] of Object.entries(chains)) c.held = down.includes(ORDER.indexOf(id)); if (once) { Object.assign(now, want); Object.assign(turn, aim); seen = false; }
    },
    on(e) { if (e.what === 'wrong') for (const c of Object.values(chains)) c.held = false; if (e.what === 'clunk') jolt = 1; if (e.what === 'run') want.crank = now.crank + TAU * 2; },
    update(dt, t, camera, pos) {
      now.y = near(now.y, want.y, dt * 0.13); now.grate = near(now.grate, want.grate, dt * 0.25); if (now.crank >= want.crank - 2 || !seen) now.door = near(now.door, want.door, dt * 0.3); now.crank = near(now.crank, want.crank, dt * 4); jolt = Math.max(0, jolt - dt * 2.4);
      const L = now.y + Math.sin(t * 0.7) * 0.004; water.position.y = L; over.constant = -L; under.constant = L; below.position.y = 2 * L;
      for (const c of Object.values(chains)) { c.y = near(c.y, c.held ? -0.42 : 0, dt * 1.6); c.g.position.y = c.y; } grate.position.y = -now.grate * 3.1; door.position.y = now.door * 2.62; const kick = Math.sin(jolt * 30) * jolt * 0.03;
      for (const id of ['row', 'place']) { turn[id] += (aim[id] - turn[id]) * Math.min(1, dt * 7); wheels[id].disc.rotation.z = turn[id] / wheels[id].n * TAU + kick; } fitted.rotation.z = -now.crank + kick * 4; fitted.position.y = 0.6 + now.door * 2.62; bucket.position.y = 0.95 + Math.sin(t * 0.8) * 0.03; bucket.rotation.y = t * 0.2;
      if (pos.z < 1.2 && pos.x > -6.6 && (pos.x > -5 || pos.z > -17.6)) berth.set(pos.x, 0, pos.z + Math.max(0, Math.min(1, (pos.x + 3) / -3.6)) * 1.1); else if (pos.x <= -6.6) berth.set(-6.6, 0, -16.4); else if (pos.z >= 1.2) berth.set(2.5, 0, 0.6); const X = berth.x - last.x, Z = berth.z - last.z; if (Math.hypot(X, Z) > 0.004 && Math.hypot(X, Z) < 1.5) { const a = Math.atan2(X, Z); head += Math.atan2(Math.sin(a - head), Math.cos(a - head)) * Math.min(1, dt * 1.8); } if (!seen) seen = true; last.copy(berth);
      boat.position.set(berth.x, L - 0.02, berth.z + 0.25); boat.rotation.set(Math.sin(t * 0.9) * 0.012, head, Math.sin(t * 1.2) * 0.016);
      const f = 0.92 + Math.sin(t * 11) * 0.03 + Math.sin(t * 7.3) * 0.04; own.position.set(pos.x + 0.3, pos.y + 0.35, pos.z); own.intensity = 6 * f; bow.position.set(boat.position.x + Math.sin(head) * 2.6, L + 1.5, boat.position.z + Math.cos(head) * 2.6); bow.intensity = 26 * f; gold.intensity = now.door * 8 * f; flames.forEach((o, i) => { o.scale.set(i ? 0.8 : 0.5, (i ? 1 : 0.6) * (1.8 + Math.sin(t * 13 + i * 2) * 0.35), i ? 0.8 : 0.5); });
      for (const r of rings) { r.t += dt; if (r.t > 5.4) { r.t = 0; r.o.position.set(pos.x + (Math.random() - 0.5) * 9, 0, pos.z - 2 - Math.random() * 8); } const q = Math.max(0, r.t) / 2.4; r.o.position.y = L + 0.004; r.o.scale.setScalar(0.05 + q * 0.9); r.o.material.opacity = q > 0 && q < 1 ? (1 - q) * 0.35 : 0; }
      for (const [a, b] of moves) { b.position.copy(a.position); b.rotation.copy(a.rotation); b.visible = a.visible; }
    },
    dispose() { for (const x of junk) x.dispose?.(); },
  };
}

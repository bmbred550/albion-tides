/**
 * Procedural Elizabethan ships. Forward is -z at rotation 0, waterline at y = 0, so
 * object.rotation.y = -heading.
 *   const s = buildShip({ classId, flag, colors, scale, length });
 *   s.object            THREE.Group
 *   s.update(dt, t, { sail: 0..4, windRel, windSpeed, night })   windRel: direction the wind blows TOWARD minus heading
 *   s.half, s.beam      half length and half breadth in world units (after scale)
 *   s.guns              [{ side: -1|1, x, y, z }] muzzle positions in ship space
 *   s.dispose()
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seaMaterial, U } from './shade.js';
import { rng, hashStr, clamp, lerp, smooth } from './noise.js';

/** L length, B half breadth, D freeboard amidships, castles, masts [t from stern 0..1, height, kind, yards], guns per side */
const CLASSES = {
  balinger: { L: 10, B: 1.75, D: 1.05, aft: 0.75, fore: 0.3, guns: 2, masts: [[0.56, 9, 'sq', 2], [0.2, 5.6, 'lat', 1]], paint: ['#7d2f22', '#d8b25a'] },
  pinnace: { L: 11, B: 1.75, D: 1.15, aft: 0.9, fore: 0.35, guns: 3, masts: [[0.76, 7.6, 'sq', 2], [0.48, 9.6, 'sq', 2], [0.17, 6, 'lat', 1]], paint: ['#24506e', '#e0bd62'] },
  caravel: { L: 11.5, B: 2.0, D: 1.3, aft: 1.3, fore: 0.5, guns: 3, masts: [[0.74, 9, 'sq', 2], [0.46, 8.8, 'lat', 1], [0.17, 6.6, 'lat', 1]], paint: ['#2f5b3a', '#dcc070'] },
  merchantman: { L: 13, B: 2.5, D: 1.6, aft: 1.7, fore: 1.0, guns: 4, masts: [[0.78, 9.6, 'sq', 2], [0.5, 12, 'sq', 3], [0.17, 7.6, 'lat', 1]], paint: ['#8a6a2c', '#efe0b0'] },
  galleon: { L: 15, B: 2.55, D: 1.8, aft: 2.5, fore: 1.1, guns: 7, masts: [[0.77, 11, 'sq', 3], [0.51, 14, 'sq', 3], [0.24, 9.4, 'lat', 2], [0.1, 7, 'lat', 1]], paint: ['#1f6b46', '#f3ead0'] },
  race: { L: 14.5, B: 2.25, D: 1.65, aft: 1.5, fore: 0.6, guns: 7, masts: [[0.77, 11, 'sq', 3], [0.5, 13.6, 'sq', 3], [0.2, 8.6, 'lat', 1]], paint: ['#1f6b46', '#f3ead0'] },
  barque: { L: 12.5, B: 2.1, D: 1.45, aft: 1.3, fore: 0.6, guns: 5, masts: [[0.77, 9.2, 'sq', 2], [0.49, 11.2, 'sq', 2], [0.18, 7, 'lat', 1]], paint: ['#2c4a6b', '#e6cf8c'] },
  flyboat: { L: 12.5, B: 2.65, D: 1.5, aft: 1.0, fore: 0.45, guns: 3, masts: [[0.76, 8.6, 'sq', 2], [0.47, 10.8, 'sq', 2], [0.16, 6.6, 'lat', 1]], paint: ['#a8551f', '#efe0b0'] },
  warship: { L: 16, B: 2.75, D: 2.0, aft: 2.6, fore: 1.2, guns: 8, masts: [[0.77, 12, 'sq', 3], [0.51, 15, 'sq', 3], [0.24, 10, 'lat', 2], [0.1, 7.4, 'lat', 1]], paint: ['#8c1f28', '#e8c266'] },
  surveyor: { L: 12, B: 2.1, D: 1.3, aft: 1.1, fore: 0.5, guns: 2, masts: [[0.76, 8.6, 'sq', 2], [0.48, 11, 'sq', 2], [0.17, 7.2, 'lat', 1]], paint: ['#3a2f5c', '#e8d79a'] },
  hoy: { L: 9, B: 1.5, D: 0.85, aft: 0.35, fore: 0.15, guns: 2, masts: [[0.58, 7.8, 'sq', 2]], paint: ['#6b4a2c', '#b99a63'] },
};
const ALIAS = { small: 'balinger', bark: 'barque', carrack: 'merchantman', merchant: 'merchantman', cog: 'merchantman', fluyt: 'flyboat', privateer: 'pinnace', fisher: 'hoy', smack: 'hoy', navy: 'galleon', pirate: 'caravel', greatship: 'warship', flagship: 'warship' };
export function classSpec(id = '') {
  id = String(id).toLowerCase();
  if (CLASSES[id]) return CLASSES[id];
  for (const k in CLASSES) if (id.includes(k)) return CLASSES[k];
  for (const k in ALIAS) if (id.includes(k)) return CLASSES[ALIAS[k]];
  return CLASSES.merchantman;
}

const texCache = new Map();
function cached(key, make) { if (!texCache.has(key)) texCache.set(key, make()); return texCache.get(key); }
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// Atlas (1024 x 512). Top half: hull side. Lower half: deck, stern gallery, plain swatches.
const SW = { white: [900, 300], wood: [900, 340], dark: [900, 380], gold: [900, 420], paint: [900, 460], trim: [900, 495], glass: [980, 300], iron: [980, 340], red: [980, 380], rope: [980, 420] };
const swUV = (n) => [SW[n][0] / 1024, 1 - SW[n][1] / 512];
function hullAtlas(spec, key, paint) {
  return cached(`hull|${key}|${paint}`, () => canvasTex(1024, 512, (g, W) => {
    const r = rng(hashStr(key)), [main, trim] = paint;
    // hull side: v up = girth from keel (y 256) to rail (y 0)
    g.fillStyle = '#946340'; g.fillRect(0, 0, W, 256);
    for (let y = 0; y < 256; y += 8) for (let x = -(r() * 90); x < W;) {
      const l = 70 + r() * 90, v = r(); g.fillStyle = `rgba(${v > 0.5 ? '255,214,150' : '20,8,0'},${0.03 + r() * 0.11})`; g.fillRect(x, y, l, 7);
      g.fillStyle = 'rgba(15,6,0,.5)'; g.fillRect(x, y, 1.2, 7); x += l;
    }
    g.fillStyle = 'rgba(22,10,3,.5)'; for (let y = 7; y < 256; y += 8) g.fillRect(0, y, W, 1);
    g.fillStyle = '#d9cdb4'; g.fillRect(0, 196, W, 60);                    // tallowed bottom
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(60,80,50,${r() * 0.25})`; g.fillRect(r() * W, 196 + r() * 40, 20 + r() * 60, 2 + r() * 5); }
    g.fillStyle = '#241910'; g.fillRect(0, 186, W, 12);
    for (const y of [150, 112]) { g.fillStyle = '#2c1c10'; g.fillRect(0, y, W, 8); g.fillStyle = 'rgba(255,220,160,.25)'; g.fillRect(0, y, W, 1.5); }
    // painted topsides: Tudor geometric bands
    g.fillStyle = main; g.fillRect(0, 20, W, 52);
    g.fillStyle = trim;
    for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 16, 26); g.lineTo(x + 32, 46); g.lineTo(x + 16, 66); g.fill(); }
    g.fillStyle = main; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x + 8, 46); g.lineTo(x + 16, 36); g.lineTo(x + 24, 46); g.lineTo(x + 16, 56); g.fill(); }
    g.fillStyle = trim; g.fillRect(0, 16, W, 4); g.fillRect(0, 72, W, 4); g.fillStyle = '#d9a640'; g.fillRect(0, 0, W, 7); g.fillStyle = '#33200f'; g.fillRect(0, 7, W, 9);
    for (let i = 0; i < spec.guns; i++) {                                 // gunports, lids open
      const x = gunT(spec, i) * W; g.fillStyle = '#8f2a1e'; g.fillRect(x - 12, 84, 24, 7); g.fillStyle = '#d9a640'; g.fillRect(x - 13, 90, 26, 23); g.fillStyle = '#0a0705'; g.fillRect(x - 10, 93, 20, 18);
    }
    const sh = g.createLinearGradient(0, 0, 0, 256); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = sh; g.fillRect(0, 0, W, 256);
    // deck
    g.fillStyle = '#b18a5a'; g.fillRect(0, 256, 512, 256);
    for (let x = 0; x < 512; x += 10) { g.fillStyle = `rgba(${r() > 0.5 ? '255,230,180' : '60,30,10'},${r() * 0.18})`; g.fillRect(x, 256, 9, 256); g.fillStyle = 'rgba(40,22,8,.75)'; g.fillRect(x + 9, 256, 1, 256); }
    // stern gallery
    g.fillStyle = main; g.fillRect(512, 256, 350, 256); g.fillStyle = trim;
    for (let y = 256; y < 512; y += 76) { g.fillStyle = '#d9a640'; g.fillRect(512, y, 350, 7); g.fillStyle = trim; for (let x = 512; x < 862; x += 25) { g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x + 12, y + 8); g.lineTo(x + 25, y + 14); g.fill(); } }
    g.fillStyle = '#6b452a'; g.fillRect(512, 424, 350, 88); g.fillStyle = '#d9a640'; g.fillRect(512, 420, 350, 6);
    for (const y of WIN_Y) for (let i = 0; i < 4; i++) { const x = 547 + i * 75; g.fillStyle = '#d9a640'; g.fillRect(x - 5, y - 5, 64, 60); g.fillStyle = '#c98f3e'; g.fillRect(x, y, 54, 50); g.fillStyle = '#4a2e14'; for (let k = 1; k < 3; k++) g.fillRect(x + k * 18 - 1.5, y, 3, 50); g.fillRect(x, y + 24, 54, 3); }
    const sq = (n, c) => { g.fillStyle = c; g.fillRect(SW[n][0] - 34, SW[n][1] - 18, 74, 40); };
    sq('white', '#ffffff'); sq('wood', '#8a5e37'); sq('dark', '#3a2616'); sq('gold', '#d9a640'); sq('paint', main); sq('trim', trim); sq('glass', '#ffd98a'); sq('iron', '#2b2d30'); sq('red', '#8f2a1e'); sq('rope', '#5a4a34');
  }));
}
const WIN_Y = [276, 352];
const gunT = (s, i) => 0.2 + 0.58 * (s.guns === 1 ? 0.5 : i / (s.guns - 1));

// Cloth atlas (512 x 256): left half sail canvas, right half flag
const FLAG = {
  england: (g) => { g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c21f2a'; g.fillRect(100, 0, 56, 256); g.fillRect(0, 100, 256, 56); },
  navy: (g) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1f7a4a' : '#f6f1e2'; g.fillRect(0, i * 43, 256, 43); } g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 130, 130); g.fillStyle = '#c21f2a'; g.fillRect(50, 0, 30, 130); g.fillRect(0, 50, 130, 30); },
  spain: (g) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b3261e'; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke(); },
  france: (g) => { g.fillStyle = '#24408c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8c04a'; for (const [x, y] of [[70, 80], [186, 80], [128, 180]]) { g.beginPath(); g.ellipse(x, y, 12, 38, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 8, 34, 10, 0, 0, 7); g.fill(); } },
  denmark: (g) => { g.fillStyle = '#c2202c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f6f1e2'; g.fillRect(78, 0, 42, 256); g.fillRect(0, 107, 256, 42); },
  portugal: (g) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b3261e'; g.beginPath(); g.moveTo(64, 40); g.lineTo(192, 40); g.lineTo(192, 150); g.quadraticCurveTo(180, 205, 128, 222); g.quadraticCurveTo(76, 205, 64, 150); g.fill(); g.fillStyle = '#f3efe2'; g.fillRect(90, 66, 76, 100); g.fillStyle = '#24408c'; for (const [x, y] of [[128, 90], [128, 116], [128, 142], [106, 116], [150, 116]]) g.fillRect(x - 8, y - 10, 16, 20); },
  dutch: (g) => { ['#e07b1c', '#f3efe2', '#2a4f94'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 86, 256, 86); }); },
  hanse: (g) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#b3261e'; g.fillRect(0, 128, 256, 128); },
  scotland: (g) => { g.fillStyle = '#2b5aa0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f6f1e2'; g.lineWidth = 40; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke(); },
  ireland: (g) => { g.fillStyle = '#1d6b45'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e8c04a'; g.lineWidth = 14; g.beginPath(); g.arc(120, 120, 60, 0.5, 4.4); g.stroke(); for (let i = 0; i < 5; i++) { g.lineWidth = 5; g.beginPath(); g.moveTo(90 + i * 16, 70); g.lineTo(90 + i * 16, 180); g.stroke(); } },
  pirate: (g) => { g.fillStyle = '#14110f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e9e2cf'; g.beginPath(); g.arc(128, 98, 46, 0, 7); g.fill(); g.fillRect(100, 126, 56, 30); g.fillStyle = '#14110f'; g.beginPath(); g.arc(110, 98, 13, 0, 7); g.arc(146, 98, 13, 0, 7); g.fill(); g.strokeStyle = '#e9e2cf'; g.lineWidth = 15; g.beginPath(); g.moveTo(56, 170); g.lineTo(200, 232); g.moveTo(200, 170); g.lineTo(56, 232); g.stroke(); },
};
const FLAG_ALIAS = { english: 'england', st_george: 'england', spanish: 'spain', french: 'france', netherlands: 'dutch', holland: 'dutch', flanders: 'dutch', flemish: 'dutch', scots: 'scotland', scottish: 'scotland', irish: 'ireland', hansa: 'hanse', hanseatic: 'hanse', royal: 'navy', tudor: 'navy', black: 'pirate', dunkirk: 'pirate', dunkirker: 'pirate', barbary: 'pirate' };
const flagKey = (f) => { f = String(f || 'england').toLowerCase(); return FLAG[f] ? f : FLAG_ALIAS[f] || 'england'; };
function clothAtlas(flag, tint, emblem) {
  return cached(`cloth|${flag}|${tint}|${emblem}`, () => canvasTex(512, 256, (g) => {
    const r = rng(9); g.fillStyle = tint; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) { g.fillStyle = `rgba(90,60,20,${0.03 + r() * 0.1})`; g.fillRect(x, 0, 32, 256); g.fillStyle = 'rgba(90,64,34,.35)'; g.fillRect(x, 0, 2, 256); }
    g.fillStyle = 'rgba(90,64,34,.3)'; for (const y of [48, 60]) for (let x = 6; x < 256; x += 12) g.fillRect(x, y, 2, 9);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(110,80,40,${r() * 0.07})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
    if (emblem === 'cross') { g.fillStyle = 'rgba(176,34,40,.9)'; g.fillRect(112, 62, 32, 140); g.fillRect(58, 114, 140, 32); }
    if (emblem === 'rose') { for (const [c, rr, n] of [['#a9232b', 46, 5], ['#efe3c4', 26, 5], ['#d9a640', 10, 1]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.57, o = n > 1 ? rr * 0.55 : 0; g.beginPath(); g.arc(128 + Math.cos(a) * o, 130 + Math.sin(a) * o, n > 1 ? rr * 0.62 : rr, 0, 7); g.fill(); } } }
    if (emblem === 'saltire') { g.strokeStyle = 'rgba(160,34,30,.85)'; g.lineWidth = 24; g.beginPath(); g.moveTo(60, 60); g.lineTo(196, 200); g.moveTo(196, 60); g.lineTo(60, 200); g.stroke(); }
    if (emblem === 'skull') { g.fillStyle = 'rgba(233,226,207,.95)'; g.beginPath(); g.arc(128, 112, 44, 0, 7); g.fill(); g.fillRect(102, 138, 52, 30); g.fillStyle = tint; for (const x of [111, 145]) { g.beginPath(); g.arc(x, 114, 13, 0, 7); g.fill(); } g.fillRect(124, 146, 8, 22); g.strokeStyle = 'rgba(233,226,207,.95)'; g.lineWidth = 15; g.beginPath(); g.moveTo(52, 176); g.lineTo(204, 222); g.moveTo(204, 176); g.lineTo(52, 222); g.stroke(); }
    if (emblem === 'stripes') { g.fillStyle = 'rgba(150,36,30,.75)'; for (let x = 32; x < 256; x += 64) g.fillRect(x, 0, 32, 256); }
    g.save(); g.translate(256, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); FLAG[flag](g); g.restore();
  }));
}

/* ---------- geometry helpers ---------- */
function setUV(geo, name) { const [u, v] = swUV(name), a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, v); return geo; }
const strip = (geo) => { const g = geo.index ? geo.toNonIndexed() : geo; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
const box = (w, h, d, x, y, z, sw, ry = 0, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); return strip(setUV(g, sw)); };
function pole(r0, r1, a, b, sw, seg = 6) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return strip(setUV(g, sw));
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function gridGeo(nu, nv, fn) {                                  // fn(u, v) -> [x, y, z, tu, tv]
  const p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; ix.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

const hullCache = new Map();
/** Lofted hull, decks, castles, masts and rigging for a class. Shared by every ship of that class. */
function hullGeometry(id, s, detail) {
  const key = `${id}|${detail}`; if (hullCache.has(key)) return hullCache.get(key);
  const { L, B, D } = s, H = L / 2, parts = [], lines = [];
  const zAt = (t) => H - t * L;                                  // t = 0 stern (+z), 1 bow (-z)
  // plan shape: full amidships, tapered stern, rounded then pinched bow
  const plan = (t) => t < 0.45 ? lerp(0.66, 1, smooth(0, 1, t / 0.45)) : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.45) / 0.55, 2.6)));
  // rail height: sheer plus stepped castles
  const step = (t, a, b) => smooth(a, b, t);
  const rail = (t) => D + 0.42 * D * Math.pow(Math.abs(t - 0.52) / 0.5, 2) + s.aft * (0.55 * step(t, 0.37, 0.35) + 0.45 * step(t, 0.2, 0.18)) + s.fore * step(t, 0.7, 0.72);
  const keel = (t) => -(0.62 + 0.10 * B) * (1 - 0.85 * smooth(0.82, 1, t)) * (0.75 + 0.25 * smooth(0, 0.2, t));
  // half breadth at height fraction v of section t. Tumblehome above the wale.
  const half = (t, v) => {
    const belly = v < 0.42 ? Math.pow(Math.sin(v / 0.42 * Math.PI / 2), 0.62) : 1 - 0.24 * Math.pow((v - 0.42) / 0.58, 1.5) * (t < 0.9 ? 1 : 0.5);
    const flare = lerp(1, 0.55 + 0.6 * v, smooth(0.6, 1, t));      // bow sections are V shaped and flare out
    const tuck = lerp(0.35 + 0.65 * smooth(0, 0.5, v), 1, smooth(0, 0.22, t));
    return B * plan(t) * belly * flare * tuck;
  };
  const rake = (t, v) => -(v - 0.35) * 1.5 * smooth(0.75, 1, t) + (v - 0.3) * 0.55 * smooth(0.14, 0, t); // stem and stern lean out
  const NU = detail ? 44 : 22, NV = detail ? 12 : 7;
  const side = (sg) => gridGeo(NU, NV, (a, v) => {
    const t = a, y = lerp(keel(t), rail(t), v), x = half(t, v) * sg;
    // texture v: the bottom covers water line to keel, bands follow the rail
    const rv = rail(t), fromTop = rv - y, tv = 1 - clamp(fromTop / (rv + 0.001) * 0.36 * Math.min(1.6, rv / D * 1.0), 0, 0.5);
    const tvv = y < 0.25 ? lerp(0.5, 0.63, clamp((y - keel(t)) / (0.25 - keel(t)), 0, 1)) : Math.max(0.63, tv);
    return [x, y, zAt(t) + rake(t, v), t, tvv];
  });
  const L1 = side(-1), R1 = side(1); L1.index.array.reverse(); L1.computeVertexNormals();
  // which one faces outwards depends on winding: fix by testing a normal
  for (const [g, sg] of [[L1, -1], [R1, 1]]) { const n = g.attributes.normal, m = ((NV >> 1) * (NU + 1) + (NU >> 1)); if (n.getX(m) * sg < 0) { g.index.array.reverse(); g.computeVertexNormals(); } parts.push(strip(g)); }
  // inner bulwark so the rail has a visible inside
  const deckY = (t) => D * 0.72 + 0.3 * D * Math.pow(Math.abs(t - 0.52) / 0.5, 2) + s.aft * (0.55 * (t < 0.36 ? 1 : 0) + 0.45 * (t < 0.19 ? 1 : 0)) + s.fore * (t > 0.71 ? 1 : 0);
  // transom
  const tn = 8; parts.push(strip(gridGeo(tn, 6, (a, b) => { const y = lerp(keel(0), rail(0), b), x = half(0, b) * (a * 2 - 1); return [x, y, zAt(0) + rake(0, b), (512 + 350 * a) / 1024, Math.max(0.004, 0.498 - (1 - b) / 0.62 * 0.5)]; })));
  // decks in level steps
  const deck = (t0, t1, n) => {
    const g = gridGeo(4, n, (a, b) => { const t = lerp(t0, t1, b), y = deckY((t0 + t1) / 2) + (deckY(t) - deckY((t0 + t1) / 2)) * 0.6; const v = (y - keel(t)) / (rail(t) - keel(t)); const x = half(t, clamp(v, 0, 1)) * 0.985 * (a * 2 - 1); return [x, y, zAt(t) + rake(t, v), (x / 5 + 0.5) * 0.5, 0.02 + 0.46 * ((b * n * 0.3) % 1)]; });
    if (g.attributes.normal.getY(5) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
    parts.push(strip(g));
  };
  deck(0.005, 0.19, 3); deck(0.19, 0.36, 3); deck(0.36, 0.71, 5); deck(0.71, 0.97, 4);
  // bulkheads at the steps, with doors and a lit window row
  const bulk = (t, y0, y1, face) => {
    const v = clamp(((y0 + y1) / 2 - keel(t)) / (rail(t) - keel(t)), 0, 1), w = half(t, v) * 0.97, h = y1 - y0; if (h < 0.12) return;
    parts.push(box(w * 2, h, 0.09, 0, (y0 + y1) / 2, zAt(t), 'paint')); parts.push(box(w * 2, 0.09, 0.16, 0, y1, zAt(t), 'gold'));
    if (h > 0.5) { parts.push(box(0.42, h * 0.8, 0.12, 0, y0 + h * 0.4, zAt(t) + face * 0.02, 'dark')); for (const x of [-0.55, 0.55]) parts.push(box(w * 0.36, h * 0.3, 0.13, x * w, y0 + h * 0.6, zAt(t) + face * 0.02, 'glass')); }
  };
  bulk(0.36, deckY(0.4), deckY(0.3), -1); bulk(0.19, deckY(0.3), deckY(0.1), -1); bulk(0.71, deckY(0.6), deckY(0.8), 1);
  if (detail) {
    // gilded rail cap and a balustrade
    for (const sg of [-1, 1]) for (let i = 0; i < 26; i++) { const a = i / 26, b = (i + 1) / 26 * 0.995; parts.push(pole(0.055, 0.055, V(half(a, 1) * sg, rail(a) + 0.02, zAt(a) + rake(a, 1)), V(half(b, 1) * sg, rail(b) + 0.02, zAt(b) + rake(b, 1)), 'gold', 4)); }
    parts.push(box(0.9, 0.1, 0.8, 0, deckY(0.5) + 0.08, zAt(0.62), 'dark'), box(0.8, 0.12, 0.7, 0, deckY(0.5) + 0.1, zAt(0.42), 'dark'));       // hatches
    parts.push(box(0.55, 0.22, 1.5, 0.35, deckY(0.5) + 0.24, zAt(0.56), 'trim'));                                                          // ship's boat
  }
  // beakhead and bowsprit
  const by = rail(1) - 0.15 - s.fore * 0.45, bz = zAt(1) + rake(1, 0.8);
  parts.push(pole(0.2, 0.06, V(0, by - 0.15, bz + 0.6), V(0, by + 0.35, bz - L * 0.12), 'gold', 5));
  parts.push(pole(0.15, 0.07, V(0, rail(1) - 0.1, bz + 1.4), V(0, rail(1) + L * 0.12, bz - L * 0.22), 'wood', 6));
  const sprit = V(0, rail(1) + L * 0.12, bz - L * 0.22);
  // rudder, stern lantern
  parts.push(box(0.12, D * 0.9 + 0.8, 0.5, 0, 0.1, zAt(0) + 0.2, 'dark'));
  const lamps = [V(0, rail(0) + 0.75, zAt(0) + 0.45)]; if (s.aft > 1.5) lamps.push(V(-half(0, 1) * 0.8, rail(0) + 0.6, zAt(0) + 0.4), V(half(0, 1) * 0.8, rail(0) + 0.6, zAt(0) + 0.4));
  for (const p of lamps) parts.push(pole(0.04, 0.04, V(p.x, p.y - 0.75, p.z - 0.25), V(p.x, p.y - 0.15, p.z), 'gold', 4), pole(0.16, 0.04, V(p.x, p.y + 0.17, p.z), V(p.x, p.y + 0.36, p.z), 'gold', 6), pole(0.09, 0.15, V(p.x, p.y - 0.22, p.z), V(p.x, p.y - 0.14, p.z), 'gold', 6));
  // guns
  const guns = [];
  for (const sg of [-1, 1]) for (let i = 0; i < s.guns; i++) {
    const t = gunT(s, i), y = rail(t) * 0.62 + 0.05, v = (y - keel(t)) / (rail(t) - keel(t)), x = half(t, v) * sg, z = zAt(t);
    if (detail) parts.push(pole(0.11, 0.085, V(x * 0.8, y, z), V(x + sg * 0.32, y + 0.02, z), 'iron', 6));
    guns.push({ side: sg, x: x + sg * 0.4, y, z });
  }
  // masts, tops, shrouds
  const top = [];
  for (const [t, h, kind, yards] of s.masts) {
    const z = zAt(t), y0 = deckY(t) - 0.1, yT = y0 + h, r = 0.07 + h * 0.0095;
    parts.push(pole(r, r * 0.4, V(0, y0, z), V(0, yT, z + h * 0.02), 'wood', detail ? 7 : 5));
    if (kind === 'sq' && h > 7) { const g = new THREE.CylinderGeometry(0.42, 0.24, 0.32, 8, 1); g.translate(0, y0 + h * 0.6, z); parts.push(strip(setUV(g, 'wood'))); }
    const w = half(t, 1);
    for (const sg of [-1, 1]) {
      const n = h > 7 ? 5 : 3, foot = [];
      for (let k = 0; k < n; k++) { const f = V(w * sg, rail(t) - 0.05, z + 0.25 + k * 0.32), q = V(0, y0 + h * (h > 7 ? 0.6 : 0.8), z); foot.push([f, q]); lines.push(f, q); }
      if (detail) for (let k = 1; k < 9; k++) { const a = k / 9.5; lines.push(foot[0][0].clone().lerp(foot[0][1], a), foot[n - 1][0].clone().lerp(foot[n - 1][1], a)); }
      if (h > 7) lines.push(V(0.4 * sg, y0 + h * 0.62, z), V(0, y0 + h * 0.93, z));
    }
    top.push({ t, z, y0, h, yT, kind, yards });
  }
  for (let i = 0; i < top.length; i++) { const a = top[i], b = top[i - 1]; const to = b ? V(0, b.y0 + b.h * 0.25, b.z) : sprit; lines.push(V(0, a.y0 + a.h * 0.93, a.z), b ? V(0, b.y0 + b.h * 0.6, b.z) : sprit, V(0, a.y0 + a.h * 0.6, a.z), to); }
  lines.push(sprit, V(0, by, bz)); lines.push(V(0, top.at(-1).yT, top.at(-1).z), V(0, rail(0), zAt(0) + 0.4));
  const hull = mergeGeometries(parts); hull.computeBoundingSphere();
  const rig = new THREE.BufferGeometry().setFromPoints(lines);
  const lampG = mergeGeometries(lamps.map((p) => { const g = new THREE.CylinderGeometry(0.13, 0.1, 0.34, 6); g.translate(p.x, p.y, p.z); return strip(g); }));
  const res = { hull, rig, lampG, guns, top, sprit, lamps, rail0: rail(0), zStern: zAt(0) + 0.3, bz };
  hullCache.set(key, res); return res;
}

/**
 * Sails, yards and flags in one mesh, animated in the vertex shader.
 * aPiv: mast x-z pivot z, furl height, order (0..1), kind (0 yard, 1 sail, 2 flag); aB: billow weight, flag length
 */
function clothGeometry(id, s, H, detail) {
  const P = [], UV = [], PV = [], BW = [], C = [];
  const N = [];
  const push = (geo, piv, furl, order, kind, bw, shade = 1) => {
    if (kind === 1 || kind === 1.2) {                             // normals of the billowed shape
      const p = geo.attributes.position, c = p.clone();
      for (let i = 0; i < p.count; i++) { const b = bw(p.getX(i), p.getY(i), p.getZ(i)) * 0.85; if (kind === 1) p.setZ(i, p.getZ(i) - b); else p.setX(i, -b); }
      geo.computeVertexNormals(); geo.setAttribute('position', c);
    }
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, u = g.attributes.uv, m = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); UV.push(u.getX(i), u.getY(i)); PV.push(piv, furl, order, kind); const b = bw ? bw(p.getX(i), p.getY(i), p.getZ(i), i) : 0; BW.push(b); C.push(shade); N.push(m.getX(i), m.getY(i), m.getZ(i)); }
  };
  const woodUV = (g) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, 0.45, 0.02); return g; };
  const NU = detail ? 10 : 5, NV = detail ? 8 : 4;
  let order = 0; const total = s.masts.reduce((a, m) => a + m[3], 0) + 1;
  // order: lower course of the main mast first, topgallants last
  const seq = []; H.top.forEach((m, mi) => { for (let k = 0; k < m.yards; k++) seq.push([k * 2 + (m.kind === 'sq' ? 0 : 0.5) + Math.abs(mi - 1) * 0.3, mi, k]); }); seq.sort((a, b) => a[0] - b[0]);
  const orderOf = (mi, k) => seq.findIndex((q) => q[1] === mi && q[2] === k) / total;
  H.top.forEach((m, mi) => {
    if (m.kind === 'sq') {
      const splits = m.yards === 1 ? [0.18, 0.88] : m.yards === 2 ? [0.16, 0.56, 0.9] : [0.14, 0.5, 0.76, 0.95];
      for (let k = 0; k < m.yards; k++) {
        const w1 = m.h * (0.34 - k * 0.065), w0 = k === 0 ? w1 * 0.96 : m.h * (0.34 - (k - 1) * 0.065) * 0.94, yB = m.y0 + m.h * splits[k] + 0.12, yT = m.y0 + m.h * splits[k + 1] - 0.05, zf = m.z - 0.22;
        const o = orderOf(mi, k);
        push(woodUV(pole(0.075, 0.075, V(-w1 * 1.08, yT + 0.04, zf + 0.06), V(w1 * 1.08, yT + 0.04, zf + 0.06), 'wood', 5)), m.z, 0, 0, 0, null, 0.33);
        const hh = yT - yB, em = k === 0 && mi === (H.top[1]?.kind === 'sq' ? 1 : 0);
        const g = gridGeo(NU, NV, (a, b) => { const w = lerp(w0, w1, b), x = (a * 2 - 1) * w, sag = (1 - b) * Math.sin(a * Math.PI) * hh * 0.09; return [x, yB + b * hh + sag, zf, em ? a * 0.5 : (a * 0.5 * 0.999 % 0.5), em ? b : 0.86 + b * 0.13]; });
        push(g, m.z, yT, o, 1, (x, y) => { const b = (y - yB) / hh, a = clamp(x / lerp(w0, w1, b), -1, 1); return (1 - a * a * 0.86) * Math.sin(clamp(b * 0.86 + 0.14, 0, 1) * Math.PI) * hh * 0.42 + (1 - b) * hh * 0.1; });
      }
    } else {
      for (let k = 0; k < m.yards; k++) {
        // lateen: long slanted yard, triangular sail swinging about the mast
        const yb = m.y0 + m.h * (k ? 0.78 : 0.2), len = m.h * (k ? 0.4 : 1.02), a0 = V(0, yb, m.z - len * 0.36), a1 = V(0, yb + len * (k ? 0.5 : 0.72), m.z + len * 0.42), clew = V(0, yb + (k ? 0 : 0.1), m.z + len * 0.52);
        push(woodUV(pole(0.07, 0.04, a0, a1, 'wood', 5)), m.z, 0, 0, 0, null, 0.33);
        const g = gridGeo(NU, NV, (a, b) => { const p = a0.clone().lerp(a1, a), q = a0.clone().lerp(clew, a), r = q.lerp(p, b); return [0, r.y - 0.03, r.z, a * 0.5, 0.86 + b * 0.13]; });
        const o = orderOf(mi, k), yM = yb + len * 0.36;
        push(g, m.z, yM, o, 1.2, (x, y, z) => { const a = clamp((z - a0.z) / (a1.z - a0.z), 0, 1); return -Math.sin(a * Math.PI) * len * 0.13; });
      }
    }
  });
  // spritsail under the bowsprit
  if (s.L > 10.5) { const y = H.sprit.y - 0.7, z = H.sprit.z + 1.1, w = s.L * 0.14, h = s.L * 0.1;
    push(woodUV(pole(0.05, 0.05, V(-w, y, z), V(w, y, z), 'wood', 4)), z, 0, 0, 0, null, 0.33);
    push(gridGeo(NU, NV, (a, b) => [(a * 2 - 1) * w * 0.93, y - h + b * h, z - 0.08, a * 0.5, 0.86 + b * 0.13]), z, y, 1 - 1 / total, 1, (x, yy) => { const b = (yy - y + h) / h, a = x / w; return (1 - a * a) * Math.sin(clamp(b * 0.85 + 0.15, 0, 1) * Math.PI) * h * 0.4; }); }
  // flags: pennants at mast heads, ensign at the stern
  const flag = (y, z, l, h, taper) => push(gridGeo(detail ? 10 : 6, 2, (a, b) => [0, y + (b - 0.5) * h * (1 - a * taper), z + a * l, 0.505 + a * 0.49, 0.01 + b * 0.98]), z, l, 0, 2, (x, yy, zz) => (zz - z) / l);
  H.top.forEach((m, i) => flag(m.yT + 0.1, m.z + m.h * 0.02, i === 1 || H.top.length === 1 ? 3.5 : 2.3, 0.95, 0.75));
  flag(H.rail0 + 2.1, H.zStern + 0.1, 2.6, 1.75, 0);
  push(woodUV(pole(0.05, 0.03, V(0, H.rail0 - 0.1, H.zStern - 0.1), V(0, H.rail0 + 3.1, H.zStern + 0.1), 'wood', 4)), 1e5, 0, 0, 3, null, 0.33);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('aPiv', new THREE.Float32BufferAttribute(PV, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(BW, 1)); g.setAttribute('aShade', new THREE.Float32BufferAttribute(C, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 5, 0), s.L * 1.1);
  return g;
}
const SAILS = { dutch: '#e3c48a', hanse: '#e8d9bd', denmark: '#ead2c0', scotland: '#cdd8de', ireland: '#cfd8b4', portugal: '#f3e6cf', navy: '#f8f3e2' };
const clothCache = new Map();
const CLOTH_V = {
  head: /* glsl */`attribute vec4 aPiv; attribute float aB; attribute float aShade; uniform float uSet; uniform float uBrace; uniform float uBillow; uniform float uFlagA; uniform float uLuff; uniform float uPhase; uniform float uTime; varying float vShade; varying float vCloth;`,
  begin: /* glsl */`
    vShade = aShade; vCloth = aPiv.w;
    vec3 q = position; float kind = aPiv.w;
    if (kind < 1.5) {
      if (kind > 0.5) {
        float s = clamp((uSet - aPiv.z) * 3.2, 0.0, 1.0);
        q.y = mix(aPiv.y - 0.12 - (aPiv.y - q.y) * 0.05, q.y, s);
        float flut = sin(q.y * 2.3 + q.x * 1.7 + q.z * 1.3 + uTime * 9.0 + uPhase) * uLuff * 0.17;
        float bil = aB * (uBillow + flut) * s + (1.0 - s) * 0.10 * sin(q.x * 5.0);
        if (kind > 1.1) q.x += bil * uSideF; else q.z -= bil;
      }
      float c = cos(uBrace), n = sin(uBrace); vec2 r = vec2(q.x, q.z - aPiv.x);
      q.x = c * r.x + n * r.y; q.z = aPiv.x - n * r.x + c * r.y;
    } else if (kind < 2.5) {
      float a = aB; float ph = uTime * 7.0 - a * 7.0 + uPhase; float l = (q.z - aPiv.x);
      float side = sin(ph) * 0.17 * a * (0.5 + uFlap); q.y -= a * a * 0.35 * (1.0 - uFlap);
      q.x = sin(uFlagA) * l + cos(uFlagA) * side; q.z = aPiv.x + cos(uFlagA) * l - sin(uFlagA) * side;
    }
    transformed = q;`,
};
const hullMats = new Map();
let rigMat, lampMat, glowTex;

export function buildShip({ classId = 'balinger', flag = 'england', colors, scale = 1, length, detail = 1, emblem, look, shadows = false } = {}) {
  const s = classSpec(classId), id = Object.keys(CLASSES).find((k) => CLASSES[k] === s), H = hullGeometry(id, s, detail);
  const villain = look === 'villain', fk = flagKey(flag), paint = colors?.length >= 2 ? colors : villain ? ['#1b1718', '#b8892f'] : fk === 'pirate' ? ['#2a2422', '#8f2a1e'] : fk === 'navy' ? ['#1f7a4a', '#f3ead0'] : s.paint;
  const mk = `${id}|${paint}`;
  if (!hullMats.has(mk)) hullMats.set(mk, seaMaterial(new THREE.MeshLambertMaterial({ map: hullAtlas(s, id, paint), side: THREE.DoubleSide }), {
    key: 'hull', fHead: 'varying vec2 vUvG;', vHead: 'varying vec2 vUvG;', vBegin: 'vUvG = uv;',
    // windows glow at night
    fEmissive: `vec2 px = vec2(vUvG.x * 1024.0, (1.0 - vUvG.y) * 512.0); float win = step(946.0, px.x) * step(282.0, px.y) * step(px.y, 320.0);
      if (px.x > 547.0 && px.x < 847.0) { float wx = mod(px.x - 547.0, 75.0); float yy = px.y < 330.0 ? px.y - 276.0 : px.y - 352.0; win += step(wx, 54.0) * step(0.0, yy) * step(yy, 50.0) * step(0.25, diffuseColor.r); }
      totalEmissiveRadiance += win * uNight * vec3(1.7, 0.8, 0.22);`,
  }));
  rigMat ||= seaMaterial(new THREE.LineBasicMaterial({ color: 0x2a2018, transparent: true, opacity: 0.62 }), { key: 'rig' });
  lampMat ||= new THREE.MeshBasicMaterial({ color: 0xffc060, toneMapped: false });
  const ck = `${id}|${detail}`; if (!clothCache.has(ck)) clothCache.set(ck, clothGeometry(id, s, H, detail));
  emblem ??= villain ? 'skull' : look === 'fisher' ? 'none' : fk === 'spain' ? 'saltire' : fk === 'england' ? 'cross' : fk === 'navy' ? 'rose' : fk === 'france' ? 'stripes' : 'none';
  // canvas tells friend from foe a long way off: oxblood for pirates, black for a named villain, tan bark for fishermen
  const tint = villain ? '#262225' : fk === 'pirate' ? '#6b3029' : look === 'fisher' ? '#b26d40' : SAILS[fk] || '#efe4c8';
  const cu = { uSet: { value: 1 }, uBrace: { value: 0 }, uBillow: { value: 1 }, uFlagA: { value: 0 }, uLuff: { value: 0 }, uPhase: { value: Math.random() * 6 }, uSideF: { value: 1 }, uFlap: { value: 1 } };
  const clothMat = seaMaterial(new THREE.MeshLambertMaterial({ map: clothAtlas(fk, tint, emblem), side: THREE.DoubleSide }), {
    key: 'cloth', uniforms: cu, vHead: CLOTH_V.head + 'uniform float uSideF; uniform float uFlap;', vNormal: 'if (aPiv.w > 0.5 && aPiv.w < 1.5) { vec3 m = objectNormal; if (aPiv.w > 1.1) m.x *= uSideF; float c = cos(uBrace), n = sin(uBrace); objectNormal = vec3(c * m.x + n * m.z, m.y, -n * m.x + c * m.z); }', vBegin: CLOTH_V.begin + ' ',
    fHead: 'varying float vShade; varying float vCloth;', fColor: 'if (vShade < 0.5) diffuseColor.rgb = vec3(0.16, 0.085, 0.04);',
    // light shines through the canvas
    fEmissive: 'if (vCloth > 0.5 && vShade > 0.5) { float th = abs(dot(normalize((vec4(normal, 0.0) * viewMatrix).xyz), uKey)); totalEmissiveRadiance += diffuseColor.rgb * (uKeyCol * th * 0.13 + uAmb * 0.10); }',
  });
  const object = new THREE.Group(), body = new THREE.Group(); object.add(body);
  const hull = new THREE.Mesh(H.hull, hullMats.get(mk)), cloth = new THREE.Mesh(clothCache.get(ck), clothMat), lamp = new THREE.Mesh(H.lampG, lampMat);
  hull.castShadow = hull.receiveShadow = shadows; cloth.receiveShadow = false; lamp.visible = false;
  body.add(hull, cloth, lamp);
  let rig = null; if (detail) { rig = new THREE.LineSegments(H.rig, rigMat); body.add(rig); }
  // lantern halo
  glowTex ||= canvasTex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,214,140,1)'); q.addColorStop(0.25, 'rgba(255,170,70,.45)'); q.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  halo.position.copy(H.lamps[0]); halo.scale.setScalar(2.6); halo.visible = false; halo.renderOrder = 20; body.add(halo);
  const k = scale * (length ? length / s.L : 1); object.scale.setScalar(k);

  let set = 0.6, brace = 0, side = 1;
  return {
    object, body, hull, cloth, spec: s, classId: id, half: s.L / 2 * k, beam: s.B * k, height: (H.top[1] || H.top[0]).yT * k,
    guns: H.guns, scale: k,
    setVisual(model) {                                         // art swap: replaces everything procedural
      const b = new THREE.Box3().setFromObject(model), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      const f = s.L * 1.15 / Math.max(sz.x, sz.z), g = new THREE.Group();
      model.position.set(-c.x, -b.min.y, -c.z); g.add(model); g.scale.setScalar(f); if (sz.x > sz.z) g.rotation.y = Math.PI / 2; g.position.y = -s.L * 0.07;
      for (const o of [hull, cloth, rig]) if (o) o.visible = false;
      g.traverse((o) => { if (o.isMesh) { o.castShadow = shadows; for (const m of [].concat(o.material)) seaMaterial(m, { key: 'art' }); } });
      body.add(g); this.art = g;
    },
    update(dt, t, { sail = 4, windRel = 0, windSpeed = 0.6, night = 0 }) {
      const e = 1 - Math.exp(-dt * 2.2); set = lerp(set, sail <= 0 ? -0.2 : sail / 4 * 1.05, e); cu.uSet.value = set;
      const w = Math.atan2(Math.sin(windRel), Math.cos(windRel)), off = Math.PI - Math.abs(w); // off: angle of the bow off the wind's eye
      // yards swing so that the wind strikes the sail from behind
      const want = clamp(w * 0.55, -0.85, 0.85); brace = lerp(brace, want, 1 - Math.exp(-dt * 1.4)); cu.uBrace.value = -brace;
      const eye = smooth(0.95, 0.45, off);                      // luffing in the no-go zone
      cu.uBillow.value = lerp(cu.uBillow.value, lerp(0.2 + windSpeed * 1.0, -0.14, eye) * (1 + 0.05 * Math.sin(t * 1.7 + cu.uPhase.value)), e);
      cu.uLuff.value = eye * 2.2 + 0.1 + Math.max(0, windSpeed - 0.75) * 0.8; side = lerp(side, w >= 0 ? -1 : 1, e); cu.uSideF.value = -side;
      cu.uFlagA.value = Math.PI - w; cu.uFlap.value = clamp(windSpeed * 1.1, 0.3, 1);
      const on = night > 0.25; lamp.visible = on && !this.art; halo.visible = on; halo.material.opacity = clamp((night - 0.2) * 1.4, 0, 1) * (0.85 + 0.15 * Math.sin(t * 11 + cu.uPhase.value));
    },
    dispose() { clothMat.dispose(); halo.material.dispose(); },
  };
}

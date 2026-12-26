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
  balinger: { L: 10, B: 1.75, D: 1.05, aft: 0.75, fore: 0.3, guns: 2, masts: [[0.56, 9, 'sq', 2], [0.2, 5.6, 'lat', 1]], paint: ['#a5362a', '#e0b45a'], planks: '#a4482f' },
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

/*
 * Atlas (1024 x 512 units, drawn finer for the player's own ship). Top half: the hull side, stern at the left. y 0-100 castles above the sheer,
 * 100-206 the side down to the water line, 206-256 the bottom. Lower half: deck, stern gallery, plain swatches.
 */
const SHEER_PX = 100, WATER_PX = 206, WATER = 0.15;
const SW = { glass: [985, 300] };
['white', 'wood', 'dark', 'gold', 'paint', 'trim', 'iron', 'red', 'rope', 'oak', 'skin', 'linen', 'blue', 'green', 'russet', 'hat', 'straw', 'mast'].forEach((n, i) => { SW[n] = [884 + (i % 4) * 34, 344 + ((i / 4) | 0) * 34]; });
const swUV = (n) => [SW[n][0] / 1024, 1 - SW[n][1] / 512];
function hullAtlas(spec, key, paint, fine = 1) {
  return cached(`hull|${key}|${paint}|${fine}`, () => canvasTex(1024 * fine, 512 * fine, (g) => {
    g.scale(fine, fine); const W = 1024;
    const r = rng(hashStr(key)), [main, trim] = paint, GOLD = '#bd8b33';
    const planks = (y0, y1, base, h = 8) => {
      g.fillStyle = base; g.fillRect(0, y0, W, y1 - y0);
      for (let y = y0; y < y1; y += h) for (let x = -(r() * 90); x < W;) {
        const l = 70 + r() * 90, v = r(); g.fillStyle = `rgba(${v > 0.5 ? '255,206,140' : '24,9,0'},${0.04 + r() * 0.13})`; g.fillRect(x, y, l, h - 1);
        g.fillStyle = 'rgba(255,226,176,.16)'; g.fillRect(x, y, l, 1); g.fillStyle = 'rgba(18,8,0,.55)'; g.fillRect(x, y, 1, h - 1);
        g.fillStyle = 'rgba(20,10,4,.6)'; g.fillRect(x + 3, y + 2, 1, 1); g.fillRect(x + 3, y + h - 4, 1, 1); x += l;
      }
      g.fillStyle = 'rgba(18,8,2,.6)'; for (let y = y0 + h - 1; y < y1; y += h) g.fillRect(0, y, W, 1);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,14,4' : '255,214,160'},${r() * 0.1})`; g.fillRect(r() * W, y0 + r() * (y1 - y0), 20 + r() * 70, 0.7); }
    };
    // the side: tarred oak, darker towards the water, and a tallowed bottom
    planks(SHEER_PX, WATER_PX, spec.planks || '#9a673f');
    const wet = g.createLinearGradient(0, 128, 0, WATER_PX); wet.addColorStop(0, 'rgba(30,14,6,0)'); wet.addColorStop(1, 'rgba(24,14,8,.55)'); g.fillStyle = wet; g.fillRect(0, 128, W, WATER_PX - 128);
    planks(WATER_PX, 256, '#c9bc9f', 7);
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(52,78,48,${r() * 0.3})`; g.fillRect(r() * W, 203 + r() * 26, 14 + r() * 50, 2 + r() * 6); }
    g.fillStyle = '#20160e'; g.fillRect(0, WATER_PX - 8, W, 9);
    // painted strake under the rail
    g.fillStyle = main; g.fillRect(0, 103, W, 24); g.fillStyle = trim;
    for (let x = 0; x < W; x += 24) { g.beginPath(); g.moveTo(x, 124); g.lineTo(x + 12, 108); g.lineTo(x + 24, 124); g.lineTo(x + 19, 124); g.lineTo(x + 12, 115); g.lineTo(x + 5, 124); g.fill(); }
    for (const y of [SHEER_PX, 127]) { g.fillStyle = GOLD; g.fillRect(0, y, W, 3.5); g.fillStyle = 'rgba(60,30,0,.5)'; g.fillRect(0, y + 3.5, W, 1.2); }
    // the castles: two painted storeys between gilded mouldings
    g.fillStyle = main; g.fillRect(0, 0, W, SHEER_PX);
    const lozenge = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.lineTo(x - w, y); g.fill(); };
    for (let x = 14; x < W; x += 28) { lozenge(x, 27, 13, 15, trim); lozenge(x, 27, 8.5, 10, main); lozenge(x, 27, 3.5, 4, GOLD); }
    for (let x = 0; x < W; x += 28) { // blind arcade
      g.fillStyle = trim; g.fillRect(x + 1, 55, 26, 41); g.fillStyle = '#4a2c18'; g.beginPath(); g.moveTo(x + 5, 96); g.lineTo(x + 5, 70); g.arc(x + 14, 70, 9, Math.PI, 0); g.lineTo(x + 23, 96); g.fill();
      g.fillStyle = main; g.beginPath(); g.moveTo(x + 7, 96); g.lineTo(x + 7, 71); g.arc(x + 14, 71, 7, Math.PI, 0); g.lineTo(x + 21, 96); g.fill();
    }
    for (const y of [4, 47, 95]) { g.fillStyle = GOLD; g.fillRect(0, y, W, 5); g.fillStyle = 'rgba(255,246,200,.6)'; g.fillRect(0, y, W, 1.2); g.fillStyle = 'rgba(50,24,0,.55)'; g.fillRect(0, y + 5, W, 1.6); }
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(30,16,6,${r() * 0.16})`; g.fillRect(r() * W, r() * 130, 1 + r() * 2, 8 + r() * 28); }   // weather
    for (let i = 0; i < spec.guns; i++) {                                 // gunports
      const x = gunT(spec, i) * W; g.fillStyle = '#8f2a1e'; g.fillRect(x - 13, PORT_PX - 12, 26, 24); g.fillStyle = '#0b0705'; g.fillRect(x - 10, PORT_PX - 9, 20, 18);
      g.fillStyle = 'rgba(20,8,2,.35)'; g.fillRect(x - 9, PORT_PX + 12, 3, 22); g.fillRect(x + 5, PORT_PX + 12, 2, 16);
    }
    // deck: scrubbed pine, darker at the sides
    g.save(); g.beginPath(); g.rect(0, 256, 512, 256); g.clip(); g.fillStyle = '#c39c69'; g.fillRect(0, 256, 512, 256);
    for (let x = 0; x < 512; x += 11) {
      g.fillStyle = `rgba(${r() > 0.5 ? '255,232,186' : '70,36,12'},${r() * 0.2})`; g.fillRect(x, 256, 10, 256); g.fillStyle = 'rgba(40,22,8,.8)'; g.fillRect(x + 10, 256, 1, 256);
      const y = 256 + r() * 256; g.fillRect(x, y, 10, 1.4); g.fillRect(x + 2, y - 4, 1.2, 1.2); g.fillRect(x + 7, y - 4, 1.2, 1.2);
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,54,24' : '255,240,205'},${r() * 0.16})`; g.fillRect(r() * 512, 256 + r() * 256, 1, 10 + r() * 50); }
    g.restore();
    // stern gallery
    g.fillStyle = main; g.fillRect(512, 256, 350, 256);
    for (let y = 256; y < 440; y += 76) { g.fillStyle = trim; for (let x = 512; x < 862; x += 25) { g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + 12.5, y + 8); g.lineTo(x + 25, y + 16); g.fill(); } g.fillStyle = GOLD; g.fillRect(512, y, 350, 7); g.fillStyle = 'rgba(40,20,0,.5)'; g.fillRect(512, y + 7, 350, 1.5); }
    g.fillStyle = '#7d5230'; g.fillRect(512, 424, 350, 88); g.fillStyle = 'rgba(20,8,0,.5)'; for (let y = 432; y < 512; y += 9) g.fillRect(512, y, 350, 1); g.fillStyle = GOLD; g.fillRect(512, 418, 350, 7);
    for (const y of WIN_Y) for (let i = 0; i < 4; i++) {
      const x = 547 + i * 75; g.fillStyle = GOLD; g.fillRect(x - 5, y - 5, 64, 60); g.fillStyle = 'rgba(60,30,0,.5)'; g.fillRect(x - 2, y - 2, 58, 54); const q = g.createLinearGradient(x, y, x + 40, y + 50); q.addColorStop(0, '#e9c77c'); q.addColorStop(1, '#a8702c'); g.fillStyle = q; g.fillRect(x, y, 54, 50);
      g.strokeStyle = '#4a2e14'; g.lineWidth = 1.4; g.beginPath(); for (let k = -50; k < 60; k += 11) { g.moveTo(x + Math.max(0, k), y + Math.max(0, -k)); g.lineTo(x + Math.min(54, k + 50), y + Math.min(50, 54 - k)); g.moveTo(x + Math.min(54, k + 50), y + Math.max(0, k - 4)); g.lineTo(x + Math.max(0, k), y + Math.min(50, k + 50)); } g.stroke(); g.fillStyle = '#4a2e14'; g.fillRect(x + 25, y, 4, 50);
    }
    const sq = (n, c) => { g.fillStyle = c; const big = n === 'glass'; g.fillRect(SW[n][0] - (big ? 36 : 15), SW[n][1] - (big ? 18 : 15), big ? 74 : 30, big ? 40 : 30); };
    for (const [n, c] of Object.entries({ white: '#f4ecd8', wood: '#8a5e37', dark: '#3a2616', gold: GOLD, paint: main, trim, glass: '#b28a48', iron: '#2f3236', red: '#8f2a1e', rope: '#a88a5c', oak: '#6e4627', skin: '#d59b72', linen: '#e9dfc6', blue: '#35597c', green: '#55703a', russet: '#9a4a2a', hat: '#3b2a1e', straw: '#d8b25a', mast: '#8a5a33' })) sq(n, c);
  }));
}
const WIN_Y = [276, 352], PORT_PX = 152;
const gunT = (s, i) => 0.2 + 0.58 * (s.guns === 1 ? 0.5 : i / (s.guns - 1));

// Cloth atlas (512 x 256): left half sail canvas, right half flag
const FLAG = {
  england: (g) => { g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c21f2a'; g.fillRect(100, 0, 56, 256); g.fillRect(0, 100, 256, 56); },
  navy: (g) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1f7a4a' : '#f6f1e2'; g.fillRect(0, i * 43, 256, 43); } g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 130, 130); g.fillStyle = '#c21f2a'; g.fillRect(50, 0, 30, 130); g.fillRect(0, 50, 130, 30); },
  spain: (g) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b3261e'; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke(); },
  france: (g) => { g.fillStyle = '#24408c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8c04a'; for (const [x, y] of [[70, 80], [186, 80], [128, 180]]) { g.beginPath(); g.ellipse(x, y, 12, 38, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 8, 34, 10, 0, 0, 7); g.fill(); } },
  denmark: (g) => { g.fillStyle = '#c2202c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f6f1e2'; g.fillRect(78, 0, 42, 256); g.fillRect(0, 107, 256, 42); },
  sweden: (g) => { g.fillStyle = '#2a5f9e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#eec33f'; g.fillRect(78, 0, 42, 256); g.fillRect(0, 107, 256, 42); },
  portugal: (g) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b3261e'; g.beginPath(); g.moveTo(64, 40); g.lineTo(192, 40); g.lineTo(192, 150); g.quadraticCurveTo(180, 205, 128, 222); g.quadraticCurveTo(76, 205, 64, 150); g.fill(); g.fillStyle = '#f3efe2'; g.fillRect(90, 66, 76, 100); g.fillStyle = '#24408c'; for (const [x, y] of [[128, 90], [128, 116], [128, 142], [106, 116], [150, 116]]) g.fillRect(x - 8, y - 10, 16, 20); },
  dutch: (g) => { ['#e07b1c', '#f3efe2', '#2a4f94'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 86, 256, 86); }); },
  hanse: (g) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#b3261e'; g.fillRect(0, 128, 256, 128); },
  scotland: (g) => { g.fillStyle = '#2b5aa0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f6f1e2'; g.lineWidth = 40; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke(); },
  ireland: (g) => { g.fillStyle = '#1d6b45'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e8c04a'; g.lineWidth = 14; g.beginPath(); g.arc(120, 120, 60, 0.5, 4.4); g.stroke(); for (let i = 0; i < 5; i++) { g.lineWidth = 5; g.beginPath(); g.moveTo(90 + i * 16, 70); g.lineTo(90 + i * 16, 180); g.stroke(); } },
  venice: (g) => { g.fillStyle = '#a3202c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#e0ae40'; g.lineWidth = 10; g.strokeRect(12, 12, 232, 232); g.beginPath(); g.ellipse(118, 146, 58, 26, 0, 0, 7); g.arc(186, 112, 28, 0, 7); g.fill(); for (const x of [74, 96, 152]) g.fillRect(x, 156, 13, 48); g.beginPath(); g.moveTo(150, 128); g.lineTo(40, 52); g.lineTo(78, 60); g.lineTo(62, 34); g.lineTo(104, 54); g.lineTo(100, 30); g.lineTo(164, 112); g.fill(); g.fillStyle = '#f6efdc'; g.fillRect(180, 160, 44, 34); },
  turkey: (g) => { g.fillStyle = '#b3202c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f0dca0'; for (const [x, y, q] of [[84, 128, 46], [188, 66, 26], [188, 190, 26]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.save(); g.fillStyle = '#b3202c'; g.beginPath(); g.arc(x + q * 0.36, y, q * 0.8, 0, 7); g.fill(); g.restore(); g.fillStyle = '#f0dca0'; } },
  zanj: (g) => { g.fillStyle = '#b8322c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f3ead2'; g.fillRect(0, 96, 256, 14); g.fillRect(0, 146, 256, 14); }, // red cotton with a woven edge
  arab: (g) => { g.fillStyle = '#b3202c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f7f2e4'; g.fillRect(0, 0, 58, 256); },
  gujarat: (g) => { g.fillStyle = '#2f6b45'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8c04a'; g.fillRect(0, 0, 256, 26); g.fillRect(0, 230, 256, 26); g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); },
  malabar: (g) => { g.fillStyle = '#f5efdf'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a8322c'; g.lineWidth = 20; g.strokeRect(18, 18, 220, 220); g.fillStyle = '#a8322c'; g.beginPath(); g.arc(128, 128, 34, 0, 7); g.fill(); },
  chola: (g) => { g.fillStyle = '#d98a2c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f7efdc'; g.beginPath(); g.moveTo(30, 60); g.lineTo(226, 128); g.lineTo(30, 196); g.closePath(); g.fill(); },
  malay: (g) => { g.fillStyle = '#e8b83a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f6b45'; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 128); g.lineTo(0, 256); g.fill(); g.fillStyle = '#f7f0dc'; g.beginPath(); g.arc(46, 128, 24, 0, 7); g.fill(); },
  jawa: (g) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#f4ecd6' : '#b3262a'; g.fillRect(0, i * 28.5, 256, 29); } }, // nine stripes, red and white, as the ships of Majapahit had them
  siam: (g) => { g.fillStyle = '#b8282c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f2dca0'; g.lineWidth = 15; g.beginPath(); g.arc(128, 128, 62, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a) * 40 - Math.sin(a) * 14, 128 + Math.sin(a) * 40 + Math.cos(a) * 14, 128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); g.stroke(); } },
  japan: (g) => { g.fillStyle = '#f8f3e6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c1272d'; g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill(); g.fillStyle = '#23304a'; g.fillRect(0, 0, 256, 20); g.fillRect(0, 236, 256, 20); },
  korea: (g) => { g.fillStyle = '#23508a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f4efe2'; g.fillRect(24, 24, 208, 208); g.strokeStyle = '#b5342a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, 170); g.bezierCurveTo(60, 70, 190, 60, 180, 120); g.bezierCurveTo(172, 170, 100, 130, 116, 108); g.stroke(); g.fillStyle = '#e8b43c'; g.beginPath(); g.arc(190, 188, 15, 0, 7); g.fill(); }, // a dragon, or most of one
  ryukyu: (g) => { g.fillStyle = '#6a3f86'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f0c84a'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; g.beginPath(); g.arc(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40, 30, 0, 7); g.fill(); } },
  proa: (g) => { g.fillStyle = '#e8d8ae'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#a8322a'; g.fillRect(0, 0, 256, 74); g.fillRect(0, 182, 256, 74); g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(104, 172); g.lineTo(112, 116); g.lineTo(84, 88); g.lineTo(172, 88); g.lineTo(144, 116); g.lineTo(152, 172); g.fill(); }, // a pillar with a bowl on its head
  vaka: (g) => { g.fillStyle = '#efe2bd'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7a3a1e'; for (let i = 0; i < 8; i++) for (const y of [0, 224]) { g.beginPath(); g.moveTo(i * 32, y); g.lineTo(i * 32 + 32, y); g.lineTo(i * 32 + 16, y + 32); g.fill(); } g.strokeStyle = '#7a3a1e'; g.lineWidth = 13; g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 6 + a * 4.6; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.stroke(); }, // tapa cloth, with a wave that comes back
  lakatoi: (g) => { g.fillStyle = '#d9b06a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#6a4326'; g.lineWidth = 12; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * 56 + 40); g.lineTo(64, i * 56 + 80); g.lineTo(128, i * 56 + 40); g.lineTo(192, i * 56 + 80); g.lineTo(256, i * 56 + 40); g.stroke(); } },
  junk: (g) => { g.fillStyle = '#c23a28'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f0c84a'; g.lineWidth = 18; g.strokeRect(14, 14, 228, 228); g.fillStyle = '#f0c84a'; g.fillRect(60, 62, 136, 18); g.fillRect(118, 50, 20, 158); g.fillRect(74, 118, 108, 16); g.fillRect(56, 178, 144, 18); }, // the sign for luck, more or less
  crimea: (g) => { g.fillStyle = '#7fb6cf'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8c04a'; g.fillRect(74, 66, 100, 20); for (const x of [74, 114, 154]) g.fillRect(x, 66, 20, 96); }, // the comb of the Khans
  cossack: (g) => { g.fillStyle = '#9c2338'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f0e2b8'; g.fillRect(118, 56, 20, 144); g.fillRect(74, 96, 108, 20); g.fillStyle = '#e0ae40'; for (const [x, y] of [[52, 52], [204, 52], [52, 204], [204, 204]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.571, q = i % 2 ? 9 : 22; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } },
  algiers: (g) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#e8c04a' : i === 2 ? '#2f6b45' : '#a8282c'; g.fillRect(0, i * 51.2, 256, 52); } g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(120, 128, 34, 0, 7); g.fill(); g.fillStyle = '#2f6b45'; g.beginPath(); g.arc(134, 128, 27, 0, 7); g.fill(); },
  malta: (g) => { g.fillStyle = '#a8202a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f7f2e4'; g.fillRect(104, 0, 48, 256); g.fillRect(0, 104, 256, 48); },
  genoa: (g) => { g.fillStyle = '#f5efdf'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b3272d'; g.fillRect(104, 0, 48, 256); g.fillRect(0, 104, 256, 48); g.fillStyle = '#c9942f'; g.fillRect(116, 116, 24, 24); },
  tuscany: (g) => { g.fillStyle = '#f5efdf'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b3272d'; for (let i = 0; i < 4; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-40, -92); g.lineTo(0, -74); g.lineTo(40, -92); g.lineTo(8, 0); g.fill(); g.restore(); } g.strokeStyle = '#b3272d'; g.lineWidth = 14; g.strokeRect(9, 9, 238, 238); },
  ragusa: (g) => { g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#a3202c'; g.textAlign = 'center'; g.font = 'bold 52px Georgia, serif'; g.fillText('LIBER', 128, 118); g.fillText('TAS', 128, 172); g.fillStyle = '#c9942f'; g.fillRect(28, 44, 200, 8); g.fillRect(28, 200, 200, 8); },
  pirate: (g) => { g.fillStyle = '#14110f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e9e2cf'; g.beginPath(); g.arc(128, 98, 46, 0, 7); g.fill(); g.fillRect(100, 126, 56, 30); g.fillStyle = '#14110f'; g.beginPath(); g.arc(110, 98, 13, 0, 7); g.arc(146, 98, 13, 0, 7); g.fill(); g.strokeStyle = '#e9e2cf'; g.lineWidth = 15; g.beginPath(); g.moveTo(56, 170); g.lineTo(200, 232); g.moveTo(200, 170); g.lineTo(56, 232); g.stroke(); },
};
const FLAG_ALIAS = { english: 'england', st_george: 'england', spanish: 'spain', french: 'france', netherlands: 'dutch', holland: 'dutch', flanders: 'dutch', flemish: 'dutch', scots: 'scotland', scottish: 'scotland', irish: 'ireland', hansa: 'hanse', hanseatic: 'hanse', swedish: 'sweden', royal: 'navy', tudor: 'navy', black: 'pirate', dunkirk: 'pirate', dunkirker: 'pirate', barbary: 'algiers', ottoman: 'turkey', venetian: 'venice', genoese: 'genoa' };
const flagKey = (f) => { f = String(f || 'england').toLowerCase(); return FLAG[f] ? f : FLAG_ALIAS[f] || 'england'; };
function clothAtlas(flag, tint, emblem, fine = 1) {
  return cached(`cloth|${flag}|${tint}|${emblem}|${fine}`, () => canvasTex(512 * fine, 256 * fine, (g) => {
    g.scale(fine, fine); const r = rng(9); g.save(); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); g.fillStyle = tint; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 256, R = 14 + r() * 46, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(255,250,232,.22)' : 'rgba(120,88,44,.13)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
    if (emblem === 'cross') { g.fillStyle = 'rgba(178,30,38,.92)'; g.fillRect(110, 58, 36, 146); g.fillRect(54, 112, 148, 36); g.strokeStyle = 'rgba(120,14,20,.5)'; g.lineWidth = 2; g.strokeRect(110, 58, 36, 146); g.strokeRect(54, 112, 148, 36); }
    if (emblem === 'rose') { for (const [c, rr, n] of [['#a9232b', 46, 5], ['#efe3c4', 26, 5], ['#d9a640', 10, 1]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.57, o = n > 1 ? rr * 0.55 : 0; g.beginPath(); g.arc(128 + Math.cos(a) * o, 130 + Math.sin(a) * o, n > 1 ? rr * 0.62 : rr, 0, 7); g.fill(); } } }
    if (emblem === 'saltire') { g.strokeStyle = 'rgba(160,34,30,.85)'; g.lineWidth = 24; g.beginPath(); g.moveTo(60, 60); g.lineTo(196, 200); g.moveTo(196, 60); g.lineTo(60, 200); g.stroke(); }
    if (emblem === 'skull') { g.fillStyle = 'rgba(233,226,207,.95)'; g.beginPath(); g.arc(128, 112, 44, 0, 7); g.fill(); g.fillRect(102, 138, 52, 30); g.fillStyle = tint; for (const x of [111, 145]) { g.beginPath(); g.arc(x, 114, 13, 0, 7); g.fill(); } g.fillRect(124, 146, 8, 22); g.strokeStyle = 'rgba(233,226,207,.95)'; g.lineWidth = 15; g.beginPath(); g.moveTo(52, 176); g.lineTo(204, 222); g.moveTo(204, 176); g.lineTo(52, 222); g.stroke(); }
    if (emblem === 'stripes') { g.fillStyle = 'rgba(150,36,30,.75)'; for (let x = 32; x < 256; x += 64) g.fillRect(x, 0, 32, 256); }
    // the weave, the seams between the cloths, reef points and the tabling round the edge lie over the paint
    for (let x = 0; x < 256; x += 25.6) { g.fillStyle = `rgba(${r() < 0.5 ? '255,248,226' : '90,60,20'},${0.03 + r() * 0.08})`; g.fillRect(x, 0, 25.6, 256); g.fillStyle = 'rgba(84,58,28,.42)'; g.fillRect(x, 0, 1.3, 256); g.fillStyle = 'rgba(255,250,232,.35)'; g.fillRect(x + 1.3, 0, 1, 256); }
    for (let y = 0; y < 256; y += 2) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '80,54,24'},${r() * 0.05})`; g.fillRect(0, y, 256, 1); }
    for (const y of [46, 72]) { g.fillStyle = 'rgba(96,68,36,.28)'; g.fillRect(0, y - 1, 256, 3); g.fillStyle = 'rgba(70,46,22,.55)'; for (let x = 6; x < 256; x += 12.8) g.fillRect(x, y, 1.4, 9); }
    g.restore();
    g.save(); g.translate(256, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); FLAG[flag](g); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,24,10,${r() * 0.05})`; g.fillRect(0, r() * 256, 256, 1 + r() * 3); } g.restore();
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
/** Lofted hull, decks, castles, masts, rigging and crew for a class. Shared by every ship of that class. */
function hullGeometry(id, s, detail, heroDetail = false) {
  const key = `${id}|${detail}|${heroDetail ? 1 : 0}`; if (hullCache.has(key)) return hullCache.get(key);
  const { L, B, D } = s, H = L / 2, parts = [], lines = [], r = rng(hashStr(id) + 5);
  const zAt = (t) => H - t * L;                                  // t = 0 stern (+z), 1 bow (-z)
  // plan shape: full amidships, tapered stern, rounded then pinched bow
  const plan = (t) => t < 0.45 ? lerp(0.70, 1, smooth(0, 1, t / 0.45)) : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.45) / 0.55, 2.7)));
  // the sheer is the long curve of the side. The castles stand on it in level steps.
  const Q1 = 0.19, Q2 = 0.36, F1 = 0.71;
  const sheer = (t) => D + 0.40 * D * Math.pow(Math.abs(t - 0.52) / 0.5, 2);
  const castle = (t) => (t < Q1 ? s.aft : t < Q2 ? s.aft * 0.55 : t > F1 ? s.fore : 0), CH = Math.max(s.aft, s.fore, 0.6) + 0.02;
  const rail = (t) => sheer(t) + castle(t) + 0.04;
  const keel = (t) => -(0.62 + 0.10 * B) * (1 - 0.85 * smooth(0.82, 1, t)) * (0.75 + 0.25 * smooth(0, 0.2, t));
  const hAt = (t, y) => (y - keel(t)) / (sheer(t) - keel(t));    // height as a share of the side
  /** Half breadth at height y: full at the wale, then leaning in, the castles most of all. */
  const half = (t, y) => {
    const u = Math.max(0, hAt(t, y)), belly = u < 0.42 ? Math.pow(Math.sin(u / 0.42 * Math.PI / 2), 0.62) : u < 1 ? 1 - 0.13 * Math.pow((u - 0.42) / 0.58, 1.5) : Math.max(0.55, 0.87 - 0.13 * (u - 1));
    return B * plan(t) * belly * lerp(1, 0.55 + 0.6 * Math.min(u, 1.15), smooth(0.6, 1, t)) * lerp(0.35 + 0.65 * smooth(0, 0.5, u), 1, smooth(0, 0.22, t));
  };
  const rakeY = (t, y) => { const u = clamp(hAt(t, y), 0, 1.7); return -(u - 0.35) * 1.4 * smooth(0.75, 1, t) + (u - 0.3) * 0.5 * smooth(0.14, 0, t); }; // stem and stern lean out
  const at = (t, y, sg = 1, out = 0) => V((half(t, y) + out) * sg, y, zAt(t) + rakeY(t, y));
  const px = (t, y) => 1 - (y > sheer(t) ? SHEER_PX - (y - sheer(t)) / CH * SHEER_PX : y > WATER ? lerp(WATER_PX, SHEER_PX, (y - WATER) / (sheer(t) - WATER)) : lerp(256, WATER_PX, (y - keel(t)) / (WATER - keel(t)))) / 512;
  const ts = []; for (let i = 0, n = detail ? 34 : 16; i <= n; i++) { const t = i / n; if (![Q1, Q2, F1].some((q) => Math.abs(q - t) < 0.012)) ts.push(t); } for (const q of [Q1, Q2, F1]) ts.push(q - 0.002, q + 0.002); ts.sort((a, b) => a - b);
  const N1 = detail ? 3 : 2, N2 = detail ? 5 : 2, N3 = detail ? 2 : 1, NV = N1 + N2 + N3;
  const rowY = (t, j) => (j <= N1 ? lerp(keel(t), WATER, j / N1) : j <= N1 + N2 ? lerp(WATER, sheer(t), (j - N1) / N2) : lerp(sheer(t), rail(t), (j - N1 - N2) / N3));
  const turn = (g, ok) => { if (!ok(g)) { g.index.array.reverse(); g.computeVertexNormals(); } return strip(g); };
  const nu = ts.length - 1, mid = (g, n) => (NV >> 1) * (n + 1) + (n >> 1);
  for (const sg of [-1, 1]) {
    parts.push(turn(gridGeo(nu, NV, (a, b) => { const t = ts[Math.round(a * nu)], y = rowY(t, Math.round(b * NV)), p = at(t, y, sg); return [p.x, p.y, p.z, t, px(t, y)]; }), (g) => g.attributes.normal.getX(mid(g, nu)) * sg > 0));
    if (detail) { // the inside of the bulwark, one plank thick, and a cap on top of it
      const inn = gridGeo(nu, 1, (a, b) => { const t = Math.min(0.985, ts[Math.round(a * nu)]), y = b ? rail(t) : Math.min(rail(t), deckY(t)), p = at(t, y, sg, -0.09); return [Math.max(0, p.x * sg) * sg, p.y, p.z, ...swUV('oak')]; });
      parts.push(turn(inn, (g) => g.attributes.normal.getX(nu + 1 + (nu >> 1)) * sg < 0));
    }
  }
  /** A moulding along the side at height y(t), standing out by `out`, h high. */
  const band = (t0, t1, y, h, out, sw, n = detail ? 26 : 10) => { for (const sg of [-1, 1]) parts.push(turn(gridGeo(n, 3, (a, b) => { const t = lerp(t0, t1, a), j = Math.round(b * 3), yy = y(t) + (j < 2 ? h / 2 : -h / 2), p = at(t, yy, sg, j === 1 || j === 2 ? out : -0.1); return [p.x, p.y, p.z, ...swUV(sw)]; }), (g) => g.attributes.normal.getX((n + 1) + (n >> 1)) * sg > 0)); };
  function deckY(t) { const c = t < Q1 ? Q1 / 2 : t < Q2 ? (Q1 + Q2) / 2 : t < F1 ? 0.53 : 0.84; return sheer(c) + castle(t) - (t > Q2 && t < F1 ? Math.min(0.52, D * 0.42) : 0.36) + (sheer(t) - sheer(c)) * 0.35; }
  if (heroDetail) {
    // Individual oak strakes: fine raised seams follow the actual lofted hull rather than a flat texture.
    for (let row = 1; row <= 8; row++) {
      const f = row / 9;
      band(0.025, 0.975, (t) => lerp(WATER + 0.10, sheer(t) - 0.09, f), 0.018, 0.026, 'dark', 48);
    }
    // Treenails and iron fasteners, set in staggered pairs along each strake.
    const pegs = [];
    for (const sg of [-1, 1]) for (let row = 1; row <= 7; row++) {
      const f = row / 9;
      for (let i = 0; i < 10; i++) {
        const t = 0.075 + i * 0.094 + (row % 2) * 0.035;
        const y = lerp(WATER + 0.13, sheer(t) - 0.13, f);
        const p = at(t, y, sg, 0.042);
        const g = new THREE.SphereGeometry(0.022, 5, 4);
        g.translate(p.x, p.y, p.z);
        pegs.push(strip(setUV(g, 'oak')));
      }
    }
    if (pegs.length) parts.push(mergeGeometries(pegs));
    // Narrow deck caulking lines and paired plank pegs, visible from the raised sailing camera.
    for (let i = 1; i <= 15; i++) {
      const t = 0.035 + i * 0.061;
      const y = deckY(t) + 0.012, z = zAt(t), w = half(t, y) * 1.78;
      parts.push(box(w, 0.012, 0.018, 0, y, z, 'dark'));
      for (const sg of [-1, 1]) {
        const g = new THREE.SphereGeometry(0.018, 5, 4);
        g.translate(sg * w * 0.36, y + 0.012, z);
        parts.push(strip(setUV(g, 'iron')));
      }
    }
    // Extra stanchions make the bulwarks read as timber construction, not a solid wall.
    for (const sg of [-1, 1]) for (let i = 1; i < 22; i++) {
      const t = i / 23, y0 = deckY(t) + 0.04, y1 = rail(t) - 0.025;
      if (y1 > y0 + 0.08) parts.push(pole(0.026, 0.022, at(t, y0, sg, -0.015), at(t, y1, sg, -0.015), 'oak', 5));
    }
  }
  if (detail) {
    band(0.0, 0.97, (t) => lerp(WATER, sheer(t), 0.66), 0.10, 0.06, 'dark'); band(0.0, 0.97, (t) => lerp(WATER, sheer(t), 0.30), 0.12, 0.08, 'dark');
    for (const [a, b] of [[0, Q1 - 0.002], [Q1 + 0.002, Q2 - 0.002], [Q2 + 0.002, F1 - 0.002], [F1 + 0.002, 0.99]]) band(a, b, (t) => rail(t) + 0.02, 0.08, 0.07, 'gold', 8);
  }
  // transom
  parts.push(turn(gridGeo(8, 6, (a, b) => { const y = lerp(keel(0), rail(0), b), p = at(0, y); return [p.x * (a * 2 - 1), y, p.z, (512 + 350 * a) / 1024, Math.max(0.004, 0.498 - (1 - b) / 0.62 * 0.5)]; }), (g) => g.attributes.normal.getZ(30) > 0));
  if (detail && s.aft > 0.7) { // a gallery to walk on under the great cabin's windows
    const y = lerp(sheer(0), rail(0), 0.12), p = at(0, y), w = p.x * 2 + 0.1; parts.push(box(w, 0.09, 0.5, 0, y, p.z + 0.2, 'gold'), box(w, 0.07, 0.07, 0, y + 0.42, p.z + 0.42, 'gold'));
    for (let i = 0; i <= 12; i++) parts.push(box(0.045, 0.4, 0.045, (i / 12 - 0.5) * (w - 0.08), y + 0.2, p.z + 0.42, i % 2 ? 'trim' : 'gold'));
    for (const sg of [-1, 1]) { parts.push(pole(0.1, 0.02, V(sg * w * 0.42, y - 0.05, p.z + 0.36), V(sg * w * 0.4, y - 0.5, p.z - 0.02), 'gold', 5)); const q = at(0.07, sheer(0.07) + s.aft * 0.3, sg); parts.push(box(0.2, s.aft * 0.42, L * 0.085, q.x + sg * 0.02, q.y, q.z, 'paint'), box(0.22, s.aft * 0.22, L * 0.05, q.x + sg * 0.03, q.y, q.z, 'glass'), box(0.28, 0.06, L * 0.092, q.x + sg * 0.03, q.y + s.aft * 0.23, q.z, 'gold'), box(0.28, 0.06, L * 0.092, q.x + sg * 0.03, q.y - s.aft * 0.23, q.z, 'gold')); }
  }
  // decks in level steps
  const deck = (t0, t1, n) => parts.push(turn(gridGeo(4, n, (a, b) => { const t = lerp(t0, t1, b), y = deckY(clamp(t, t0 + 0.001, t1 - 0.001)), p = at(t, y, a * 2 - 1, -0.03); return [Math.abs(p.x) * Math.sign(a * 2 - 1), y, p.z, (p.x / 5 + 0.5) * 0.5, 0.02 + 0.46 * ((b * n * 0.3) % 1)]; }), (g) => g.attributes.normal.getY(7) > 0));
  deck(0.004, Q1, 3); deck(Q1, Q2, 3); deck(Q2, F1, 5); deck(F1, 0.97, 5);
  // bulkheads at the steps, with a door and lit windows, a balustrade above and a ladder
  const bulk = (t, y0, y1, face) => {
    const w = half(t, (y0 + y1) / 2) * 0.97, h = y1 - y0, z = zAt(t); if (h < 0.1) return;
    parts.push(box(w * 2, h, 0.09, 0, (y0 + y1) / 2, z, 'paint'), box(w * 2, 0.09, 0.18, 0, y1, z, 'gold'));
    if (h > 0.45) { parts.push(box(0.4, h * 0.82, 0.12, 0, y0 + h * 0.41, z + face * 0.02, 'dark')); for (const x of [-0.6, 0.6]) parts.push(box(w * 0.34, h * 0.36, 0.12, x * w, y0 + h * 0.58, z + face * 0.015, 'gold'), box(w * 0.28, h * 0.28, 0.14, x * w, y0 + h * 0.58, z + face * 0.02, 'glass')); }
    if (!detail) return;
    const n = Math.max(5, Math.round(w * 6)); parts.push(box(w * 2, 0.05, 0.08, 0, y1 + 0.36, z, 'gold')); for (let i = 0; i <= n; i++) if (Math.abs(i / n - 0.82) > 0.08) parts.push(box(0.045, 0.34, 0.045, (i / n * 2 - 1) * w * 0.98, y1 + 0.19, z, i % 2 ? 'trim' : 'gold'));
    if (h > 0.3) for (let i = 0, k = Math.ceil(h / 0.16); i < k; i++) parts.push(box(0.4, 0.05, 0.13, w * 0.64, y0 + h * (i + 0.6) / k, z + face * (0.1 + (k - 1 - i) * 0.1), 'wood'));
  };
  bulk(Q2, deckY(Q2 + 0.01), deckY(Q2 - 0.01), -1); bulk(Q1, deckY(Q1 + 0.01), deckY(Q1 - 0.01), -1); bulk(F1, deckY(F1 - 0.01), deckY(F1 + 0.01), 1);
  if (detail) {
    const y = deckY(0.53);
    for (const [t, w, l] of [[0.64, 0.8, 0.6], [0.41, 0.7, 0.6]]) { parts.push(box(w, 0.14, l, 0, y + 0.05, zAt(t), 'oak')); for (let i = 0; i < 5; i++) parts.push(box(w * 0.86, 0.03, 0.05, 0, y + 0.13, zAt(t) + (i / 4 - 0.5) * l * 0.8, 'dark')); }   // hatches with gratings
    // the ship's boat on her chocks
    const bl = L * 0.1, bz = zAt(0.56), bw = 0.3, bx = B > 1.9 ? 0.42 : 0.36; for (const sg of [-1, 1]) parts.push(turn(gridGeo(8, 3, (a, b) => { const q = Math.pow(Math.sin(Math.PI * clamp(a * 0.86 + 0.1, 0, 1)), 0.7) * bw * Math.sin(b * Math.PI / 2 + 0.05); return [bx + sg * q, y + 0.12 + b * 0.27 + (a - 0.5) ** 2 * 0.2, bz + (a - 0.5) * bl * 2, ...swUV(b > 0.6 ? 'trim' : 'wood')]; }), (g) => g.attributes.normal.getX(22) * sg > 0));
    for (let i = -1; i < 2; i++) parts.push(box(bw * 1.7, 0.04, 0.12, bx, y + 0.34, bz + i * bl * 0.45, 'straw')); parts.push(box(bw * 1.2, 0.05, bl * 1.6, bx, y + 0.2, bz, 'oak'));
    parts.push(pole(0.19, 0.14, V(0, deckY(0.28), zAt(0.24)), V(0, deckY(0.28) + 0.42, zAt(0.24)), 'oak', 8), pole(0.24, 0.24, V(0, deckY(0.28) + 0.42, zAt(0.24)), V(0, deckY(0.28) + 0.5, zAt(0.24)), 'dark', 8));                  // capstan
    for (const [x, t] of [[-0.62, 0.46], [-0.62, 0.5], [-0.42, 0.48]]) { const z = zAt(t), X = x * half(0.48, y) / 1.1; parts.push(pole(0.11, 0.13, V(X, y, z), V(X, y + 0.18, z), 'wood', 7), pole(0.13, 0.1, V(X, y + 0.18, z), V(X, y + 0.36, z), 'wood', 7)); }
    for (const [x, t] of [[0.6, 0.76], [-0.5, 0.8], [0.7, 0.3]]) { const q = deckY(t); parts.push(pole(0.2, 0.17, V(x * half(t, q), q, zAt(t)), V(x * half(t, q), q + 0.09, zAt(t)), 'rope', 8)); }                                           // coils of rope
    for (const sg of [-1, 1]) { // anchors at the cat-heads
      const p = at(0.86, rail(0.86) - 0.05, sg, 0.1); parts.push(pole(0.07, 0.07, at(0.87, rail(0.87), sg, -0.3), at(0.87, rail(0.87) + 0.08, sg, 0.36), 'oak', 4), pole(0.035, 0.035, V(p.x + sg * 0.14, p.y, p.z), V(p.x + sg * 0.02, p.y - 0.8, p.z), 'iron', 5), box(0.07, 0.07, 0.75, p.x + sg * 0.13, p.y - 0.06, p.z, 'oak'));
      for (const f of [-1, 1]) parts.push(pole(0.045, 0.03, V(p.x + sg * 0.02, p.y - 0.8, p.z), V(p.x + sg * 0.04, p.y - 0.58, p.z + f * 0.32), 'iron', 4));
    }
  }
  // beakhead, figurehead and bowsprit
  const nose = at(1, sheer(1)), by = sheer(1) - 0.1, bz = nose.z, tip = V(0, by + 0.38, bz - L * 0.13), sprit = V(0, rail(1) + L * 0.12, bz - L * 0.22);
  if (detail) {
    for (const sg of [-1, 1]) { const a = at(0.93, by - 0.12, sg), b = at(0.93, by + 0.34, sg); parts.push(pole(0.07, 0.05, a, tip, 'gold', 5), pole(0.05, 0.04, b, V(0, tip.y + 0.22, tip.z), 'gold', 5)); for (let i = 1; i < 5; i++) parts.push(pole(0.025, 0.025, a.clone().lerp(tip, i / 5), b.clone().lerp(V(0, tip.y + 0.22, tip.z), i / 5), 'trim', 4)); }
    const w = half(0.94, by); parts.push(strip(gridGeo(2, 3, (a, b) => [(a * 2 - 1) * w * (1 - b * 0.96), lerp(by - 0.08, tip.y, b), lerp(at(0.94, by).z, tip.z, b), ...swUV('wood')])));
    const f = new THREE.SphereGeometry(0.15, 7, 5); f.scale(0.8, 1.1, 1.5); f.translate(0, tip.y + 0.14, tip.z - 0.08); parts.push(strip(setUV(f, 'gold')), pole(0.13, 0.03, V(0, tip.y + 0.12, tip.z - 0.1), V(0, tip.y + 0.3, tip.z - 0.42), 'gold', 5));
  }
  parts.push(pole(0.2, 0.06, V(0, by - 0.35, bz + 0.5), tip, 'oak', 5), pole(0.15, 0.07, V(0, rail(1) - 0.1, bz + 1.4), sprit, 'mast', 6));
  // rudder, stern lanterns
  parts.push(box(0.12, D * 0.9 + 0.8, 0.5, 0, 0.1, zAt(0) + 0.2, 'dark'));
  const zs = at(0, rail(0)).z, w0 = half(0, rail(0)), lamps = [V(0, rail(0) + 0.75, zs + 0.2)]; if (s.aft > 1.5) lamps.push(V(-w0 * 0.85, rail(0) + 0.6, zs + 0.15), V(w0 * 0.85, rail(0) + 0.6, zs + 0.15));
  for (const p of lamps) parts.push(pole(0.04, 0.04, V(p.x, p.y - 0.75, p.z - 0.25), V(p.x, p.y - 0.15, p.z), 'gold', 4), pole(0.16, 0.04, V(p.x, p.y + 0.17, p.z), V(p.x, p.y + 0.36, p.z), 'gold', 6), pole(0.09, 0.15, V(p.x, p.y - 0.22, p.z), V(p.x, p.y - 0.14, p.z), 'gold', 6));
  // guns run out under their open lids
  const guns = [];
  for (const sg of [-1, 1]) for (let i = 0; i < s.guns; i++) {
    const t = gunT(s, i), k = (WATER_PX - PORT_PX) / (WATER_PX - SHEER_PX), y = lerp(WATER, sheer(t), k), x = half(t, y) * sg, z = zAt(t);
    if (detail) { parts.push(pole(0.11, 0.085, V(x * 0.8, y, z), V(x + sg * 0.32, y + 0.02, z), 'iron', 7), pole(0.105, 0.105, V(x + sg * 0.29, y + 0.02, z), V(x + sg * 0.35, y + 0.02, z), 'iron', 7)); const lid = new THREE.BoxGeometry(0.26, 0.03, 0.3); lid.rotateZ(sg * 0.35); lid.translate(x + sg * 0.12, y + 0.23, z); parts.push(strip(setUV(lid, 'red'))); }
    guns.push({ side: sg, x: x + sg * 0.4, y, z });
  }
  // masts with their bands, tops, shrouds down to the channels
  const top = [];
  for (const [t, h, kind, yards] of s.masts) {
    const z = zAt(t), y0 = deckY(t) - 0.1, yT = y0 + h, m = 0.07 + h * 0.0095, big = h > 7;
    parts.push(pole(m, m * 0.4, V(0, y0, z), V(0, yT, z + h * 0.02), 'mast', detail ? 8 : 5));
    if (detail) for (let k = 1; k < 6; k++) { const q = m * (1 - 0.6 * k * 0.09) + 0.012, y = y0 + h * k * 0.09; parts.push(pole(q, q, V(0, y, z + h * 0.02 * k * 0.09), V(0, y + 0.09, z + h * 0.02 * k * 0.09), 'rope', 7)); }
    if (kind === 'sq' && big) {
      const g = new THREE.CylinderGeometry(0.42, 0.22, 0.22, 10, 1); g.translate(0, y0 + h * 0.6, z); parts.push(strip(setUV(g, 'oak')));
      if (detail) { const q = new THREE.CylinderGeometry(0.44, 0.42, 0.16, 10, 1, true); q.translate(0, y0 + h * 0.6 + 0.19, z); parts.push(strip(setUV(q, 'trim'))); }
    }
    const yc = sheer(t) + (castle(t) ? castle(t) * 0.45 : -0.05), n = big ? 5 : 3, foot0 = at(t, yc, 1, 0.24).x;
    for (const sg of [-1, 1]) {
      const foot = [];
      if (detail) parts.push(box(0.26, 0.05, 0.32 * n, (foot0 - 0.1) * sg, yc - 0.03, z + 0.25 + 0.16 * (n - 1), 'oak'));
      for (let k = 0; k < n; k++) { const f = V(foot0 * sg, yc + 0.12, z + 0.25 + k * 0.32), q = V(0, y0 + h * (big ? 0.6 : 0.8), z); foot.push([f, q]); lines.push(f, q); if (detail) parts.push(box(0.07, 0.13, 0.07, f.x, yc + 0.07, f.z, 'dark')); }
      if (detail) for (let k = 1; k < 14; k++) { const a = k / 14.5; lines.push(foot[0][0].clone().lerp(foot[0][1], a), foot[n - 1][0].clone().lerp(foot[n - 1][1], a)); }
      if (big) { const f = V(0.42 * sg, y0 + h * 0.63, z), q = V(0, y0 + h * 0.93, z); lines.push(f, q, V(0.42 * sg, f.y, z + 0.3), q); }
    }
    top.push({ t, z, y0, h, yT, kind, yards });
  }
  for (let i = 0; i < top.length; i++) { const a = top[i], b = top[i - 1]; const to = b ? V(0, b.y0 + b.h * 0.25, b.z) : sprit; lines.push(V(0, a.y0 + a.h * 0.93, a.z), b ? V(0, b.y0 + b.h * 0.6, b.z) : sprit, V(0, a.y0 + a.h * 0.6, a.z), to); }
  lines.push(sprit, V(0, by, bz)); lines.push(V(0, top.at(-1).yT, top.at(-1).z), V(0, rail(0), zs));
  if (detail) { // the crew, about as tall against the ship as people are
    const man = (x, t, yaw, shirt, hat, arm = 0) => {
      const y = deckY(t), g = [], put = (q) => g.push(q), leg = r() < 0.5 ? 'linen' : 'hat'; for (const sg of [-1, 1]) { put(box(0.1, 0.36, 0.11, sg * 0.065, 0.18, 0, leg)); put(pole(0.045, 0.035, V(sg * 0.15, 0.64, 0), sg > 0 && arm ? V(0.24, 0.62 + arm * 0.3, 0.2) : V(sg * 0.2, 0.36, 0.06), shirt, 5)); }
      put(pole(0.11, 0.14, V(0, 0.34, 0), V(0, 0.66, 0), shirt, 7)); put(box(0.23, 0.04, 0.2, 0, 0.37, 0, 'dark')); const h = new THREE.SphereGeometry(0.09, 7, 5); h.translate(0, 0.77, 0); put(strip(setUV(h, 'skin')));
      if (hat === 'red') put(pole(0.095, 0.05, V(0, 0.80, -0.01), V(0, 0.89, -0.03), hat, 7)); else { put(pole(0.17, 0.17, V(0, 0.82, 0), V(0, 0.835, 0), hat, 8)); put(pole(0.09, 0.07, V(0, 0.83, 0), V(0, 0.92, 0), hat, 7)); }
      const G = mergeGeometries(g); G.rotateY(yaw); G.translate(x * half(t, y), y, zAt(t)); parts.push(G);
    };
    man(0, 0.12, Math.PI, 'blue', 'hat', 0.3); man(-0.45, 0.27, 2.2, 'linen', 'straw'); man(-0.62, 0.56, -1.3, 'russet', 'red', 0.5); man(0.5, 0.68, 1.2, 'linen', 'red'); man(0.1, 0.83, Math.PI, 'green', 'straw', 0.7);
    if (L > 11.4) { man(0.55, 0.3, -2, 'green', 'red'); man(-0.5, 0.66, 0.4, 'blue', 'straw', 0.4); } if (L > 13) { man(0.45, 0.1, 2.6, 'russet', 'hat'); man(-0.4, 0.77, 1.5, 'linen', 'red'); }
  }
  const hull = mergeGeometries(parts); hull.computeBoundingSphere();
  const rig = new THREE.BufferGeometry().setFromPoints(lines);
  const lampG = mergeGeometries(lamps.map((p) => { const g = new THREE.CylinderGeometry(0.13, 0.1, 0.34, 6); g.translate(p.x, p.y, p.z); return strip(g); }));
  /** Rail at t (0 stern, 1 bow) in ship space, for gangplanks and mooring ropes. */
  const railAt = (t, sg = 1) => at(t, rail(t), sg);
  const res = { hull, rig, lampG, guns, top, sprit, lamps, rail0: rail(0), zStern: zs - 0.05, bz, railAt };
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
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); UV.push(u.getX(i), u.getY(i)); PV.push(piv, typeof furl === 'function' ? furl(p.getZ(i)) : furl, order, kind); const b = bw ? bw(p.getX(i), p.getY(i), p.getZ(i), i) : 0; BW.push(b); C.push(shade); N.push(m.getX(i), m.getY(i), m.getZ(i)); }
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
        const o = orderOf(mi, k);
        push(g, m.z, (z) => lerp(a0.y, a1.y, clamp((z - a0.z) / (a1.z - a0.z), 0, 1)) + 0.1, o, 1.2, (x, y, z) => { const a = clamp((z - a0.z) / (a1.z - a0.z), 0, 1); return -Math.sin(a * Math.PI) * len * 0.13; });
      }
    }
  });
  // spritsail under the bowsprit
  if (s.L > 10.5) { const y = H.sprit.y - 0.7, z = H.sprit.z + 1.1, w = s.L * 0.14, h = s.L * 0.1;
    push(woodUV(pole(0.05, 0.05, V(-w, y, z), V(w, y, z), 'wood', 4)), z, 0, 0, 0, null, 0.33);
    push(gridGeo(NU, NV, (a, b) => [(a * 2 - 1) * w * 0.93, y - h + b * h, z - 0.08, a * 0.5, 0.86 + b * 0.13]), z, y, 1 - 1 / total, 1, (x, yy) => { const b = (yy - y + h) / h, a = x / w; return (1 - a * a) * Math.sin(clamp(b * 0.85 + 0.15, 0, 1) * Math.PI) * h * 0.4; }); }
  // flags: pennants at mast heads, ensign at the stern
  const flag = (y, z, l, h, taper) => push(gridGeo(detail ? 10 : 6, 2, (a, b) => [0, y + (b - 0.5) * h * (1 - a * taper), z + a * l, 0.505 + a * 0.49, 0.01 + b * 0.98]), z, l, 0, 2, (x, yy, zz) => (zz - z) / l);
  H.top.forEach((m, i) => flag(m.yT + 0.1, m.z + m.h * 0.02, i === 1 || H.top.length === 1 ? 3.1 : 2.0, 0.7, 0.7));
  flag(H.rail0 + 2.1, H.zStern + 0.1, 2.15, 1.4, 0);
  push(woodUV(pole(0.05, 0.03, V(0, H.rail0 - 0.1, H.zStern - 0.1), V(0, H.rail0 + 3.1, H.zStern + 0.1), 'wood', 4)), 1e5, 0, 0, 3, null, 0.33);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('aPiv', new THREE.Float32BufferAttribute(PV, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(BW, 1)); g.setAttribute('aShade', new THREE.Float32BufferAttribute(C, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 5, 0), s.L * 1.1);
  return g;
}
const SAILS = { dutch: '#e3c48a', hanse: '#e8d9bd', denmark: '#ead2c0', sweden: '#dfe0cf', scotland: '#cdd8de', ireland: '#cfd8b4', portugal: '#f3e6cf', navy: '#f8f3e2' };
const clothCache = new Map();
const CLOTH_V = {
  head: /* glsl */`attribute vec4 aPiv; attribute float aB; attribute float aShade; uniform float uSet; uniform float uBrace; uniform float uBillow; uniform float uFlagA; uniform float uLuff; uniform float uPhase; uniform float uTime; varying float vShade; varying float vCloth;`,
  begin: /* glsl */`
    vShade = aShade; vCloth = aPiv.w;
    vec3 q = position; float kind = aPiv.w;
    if (kind < 1.5) {
      if (kind > 0.5) {
        float s = clamp((uSet - aPiv.z) * 3.2, 0.0, 1.0);
        // taken in, the canvas is rolled up under the yard and lashed with gaskets
        float an = min((aPiv.y - q.y) * 3.0, 6.0) + 0.6, th = 0.15 - 0.045 * abs(sin((q.x + (kind > 1.1 ? q.z : 0.0)) * 3.4)); vec2 roll = vec2(1.0 - cos(an), sin(an)) * th;
        q.y = mix(aPiv.y - 0.06 - roll.x, q.y, s); if (kind > 1.1) q.x += roll.y * (1.0 - s); else q.z -= roll.y * (1.0 - s);
        float flut = sin(q.y * 2.3 + q.x * 1.7 + q.z * 1.3 + uTime * 9.0 + uPhase) * uLuff * 0.17;
        float bil = aB * (uBillow + flut) * s;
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
/** The same moving sails, seen from the sun. */
function clothDepth(cu) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, cu, { uTime: U.uTime }); sh.vertexShader = `${CLOTH_V.head}\nuniform float uSideF; uniform float uFlap;\n${sh.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n${CLOTH_V.begin}`); };
  m.customProgramCacheKey = () => 'cloth-depth'; return m;
}
const hullMats = new Map();
let rigMat, lampMat, glowTex;

export function buildShip({ classId = 'balinger', flag = 'england', colors, scale = 1, length, detail = 1, emblem, look, shadows = false, fine = 1, heroDetail = false } = {}) {
  const s = classSpec(classId), id = Object.keys(CLASSES).find((k) => CLASSES[k] === s), H = hullGeometry(id, s, detail, heroDetail);
  const villain = look === 'villain', fk = flagKey(flag), paint = colors?.length >= 2 ? colors : villain ? ['#1b1718', '#b8892f'] : fk === 'pirate' ? ['#2a2422', '#8f2a1e'] : fk === 'navy' ? ['#1f7a4a', '#f3ead0'] : s.paint;
  const mk = `${id}|${paint}|${fine}`;
  if (!hullMats.has(mk)) hullMats.set(mk, seaMaterial(new THREE.MeshLambertMaterial({ map: hullAtlas(s, id, paint, fine), side: THREE.DoubleSide }), {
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
  const tint = villain ? '#262225' : fk === 'pirate' ? '#6b3029' : look === 'fisher' ? '#b26d40' : SAILS[fk] || '#f3e2b8';
  const cu = { uSet: { value: 1 }, uBrace: { value: 0 }, uBillow: { value: 1 }, uFlagA: { value: 0 }, uLuff: { value: 0 }, uPhase: { value: Math.random() * 6 }, uSideF: { value: 1 }, uFlap: { value: 1 } };
  const clothMat = seaMaterial(new THREE.MeshLambertMaterial({ map: clothAtlas(fk, tint, emblem, fine), side: THREE.DoubleSide }), {
    key: 'cloth', uniforms: cu, vHead: CLOTH_V.head + 'uniform float uSideF; uniform float uFlap;', vNormal: 'if (aPiv.w > 0.5 && aPiv.w < 1.5) { vec3 m = objectNormal; if (aPiv.w > 1.1) m.x *= uSideF; float c = cos(uBrace), n = sin(uBrace); objectNormal = vec3(c * m.x + n * m.z, m.y, -n * m.x + c * m.z); }', vBegin: CLOTH_V.begin + ' ',
    fHead: 'varying float vShade; varying float vCloth;', fColor: 'if (vShade < 0.5) diffuseColor.rgb = vec3(0.16, 0.085, 0.04);',
    // light shines through the canvas
    fEmissive: 'if (vCloth > 0.5 && vShade > 0.5) { float th = abs(dot(normalize((vec4(normal, 0.0) * viewMatrix).xyz), uKey)); totalEmissiveRadiance += diffuseColor.rgb * (uKeyCol * th * 0.13 + uAmb * 0.10); }',
  });
  const object = new THREE.Group(), body = new THREE.Group(); object.add(body);
  const hull = new THREE.Mesh(H.hull, hullMats.get(mk)), cloth = new THREE.Mesh(clothCache.get(ck), clothMat), lamp = new THREE.Mesh(H.lampG, lampMat);
  hull.castShadow = hull.receiveShadow = shadows; cloth.castShadow = shadows; cloth.customDepthMaterial = shadows ? clothDepth(cu) : undefined; lamp.visible = false;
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
    guns: H.guns, scale: k, railAt: H.railAt,
    setVisual(model) {                                         // art swap: replaces everything procedural
      const b = new THREE.Box3().setFromObject(model), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      const f = s.L * 1.15 / Math.max(sz.x, sz.z), g = new THREE.Group();
      model.position.set(-c.x, -b.min.y, -c.z); g.add(model); g.scale.setScalar(f); if (sz.x > sz.z) g.rotation.y = Math.PI / 2; g.position.y = -s.L * 0.07;
      for (const o of [hull, cloth, rig, this.hullArt]) if (o) o.visible = false;
      g.traverse((o) => { if (o.isMesh) { o.castShadow = shadows; for (const m of [].concat(o.material)) seaMaterial(m, { key: 'art' }); } });
      body.add(g); this.art = g;
    },
    /** Art swap for the hull alone (slot hull-<class>): decks, masts, gear and crew come from the file, sails, flags and rigging stay the game's own. Same axes and size as hullGeometry(). */
    setHull(model) {
      model.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = shadows; o.frustumCulled = false; seaMaterial(o.material, { key: 'hull-art', fHead: 'const vec4 PANE = vec4(1176.0, 1784.0, 1304.0, 1912.0) / 2048.0;', // tools/blender/balinger.py, GLASS
        fEmissive: 'if (vMapUv.x > PANE.x && vMapUv.x < PANE.z && vMapUv.y > PANE.y && vMapUv.y < PANE.w) totalEmissiveRadiance += uNight * vec3(1.7, 0.8, 0.22) * smoothstep(0.02, 0.10, diffuseColor.r);' }); });
      hull.visible = false; body.add(model); this.hullArt = model;
    },
    update(dt, t, { sail = 4, windRel = 0, windSpeed = 0.6, night = 0 }) {
      const e = 1 - Math.exp(-dt * 2.2); set = lerp(set, sail <= 0 ? -0.2 : sail / 4 * 1.05, e); cu.uSet.value = set;
      const w = Math.atan2(Math.sin(windRel), Math.cos(windRel)), off = Math.PI - Math.abs(w); // off: angle of the bow off the wind's eye
      // yards swing so that the wind strikes the sail from behind
      const want = clamp(w * 0.55, -0.85, 0.85); brace = lerp(brace, want, 1 - Math.exp(-dt * 1.4)); cu.uBrace.value = -brace;
      const eye = smooth(0.95, 0.45, off);                      // luffing in the no-go zone
      cu.uBillow.value = lerp(cu.uBillow.value, lerp(0.42 + windSpeed * 1.05, -0.14, eye) * (1 + 0.05 * Math.sin(t * 1.7 + cu.uPhase.value)), e);
      cu.uLuff.value = eye * 2.2 + 0.1 + Math.max(0, windSpeed - 0.75) * 0.8; side = lerp(side, w >= 0 ? -1 : 1, e); cu.uSideF.value = -side;
      cu.uFlagA.value = Math.PI - w; cu.uFlap.value = clamp(windSpeed * 1.1, 0.3, 1);
      const on = night > 0.25; lamp.visible = on && !this.art; halo.visible = on; halo.material.opacity = clamp((night - 0.2) * 1.4, 0, 1) * (0.85 + 0.15 * Math.sin(t * 11 + cu.uPhase.value));
    },
    dispose() { this.hullArt?.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); for (const k of ['map', 'normalMap', 'roughnessMap']) o.material[k]?.dispose(); o.material.dispose(); }); clothMat.dispose(); cloth.customDepthMaterial?.dispose(); halo.material.dispose(); },
  };
}

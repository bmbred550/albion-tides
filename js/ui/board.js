/**
 * The drawings of the little games on the ways over the Pacific (js/game/pacific.js): what the captain sees, and nothing that the words do not say as well.
 * board(o) gives a picture for an event. o.kind chooses the drawing below; to add one, write a function that gives SVG parts for a space of W by H, and a sentence for those who cannot see it.
 */
import { h, svg } from './dom.js';
import { STARS, BIRDS, BREAD } from '../game/data/pacific-games.js';

const W = 360, H = 190, INK = '#27333a', RED = '#b0321a', PAPER = '#ecdfba';
const p = (d, fill = 'none', more = {}) => svg('path', { d, fill, stroke: INK, 'stroke-width': 1.3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more });
const dot = (cx, cy, r, fill, more = {}) => svg('circle', { cx, cy, r, fill, ...more });
const text = (t, x, y, size = 10, more = {}) => svg('text', { x, y, 'font-size': size, fill: INK, 'font-style': 'italic', 'text-anchor': 'middle', ...more }, document.createTextNode(t));
const at = (x, y, k, ...kids) => svg('g', { transform: `translate(${x} ${y}) scale(${k})` }, kids);
const rect = (x, y, w, hh, fill, more = {}) => svg('rect', { x, y, width: w, height: hh, fill, ...more });
/** The ship from behind, and as a mark on a chart. */
const stern = () => [p('M-12 0q-2-12 0-16h24q2 4 0 16-4 5-12 5t-12-5z', '#8a6137'), p('M0-16v-46M-9-16v-34M9-16v-34'), p('M-17-24q17 6 34 0l-3-20q-14 5-28 0z', '#f8f0da'), p('M-11-47q11 4 22 0l-2-12q-9 3-18 0z', '#f8f0da'), p('M0-62l9 3-9 3z', RED), p('M-6-9h4v4h-4zM2-9h4v4H2z', '#f0c84a', { 'stroke-width': 0.8 })];
const mark = (x, y, turn = 0) => svg('g', { transform: `translate(${x} ${y}) rotate(${turn})` }, dot(0, 0, 9, '#f8f0da', { opacity: 0.85 }), p('M0-7l5 11H-5z', RED, { 'stroke-width': 1 }));
/** The same place always looks the same: small waves and floes that do not jump between two moves. */
const seed = (n) => () => { n = (Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return n / 4294967296; };
const steps = (n, of, y = H - 9) => Array.from({ length: of }, (_, i) => dot(W / 2 + (i - (of - 1) / 2) * 13, y, 3.6, i < n ? RED : '#f8f0da', { stroke: INK, 'stroke-width': 1 }));

/** The outline of a wave, from the left edge of the picture to the right one. */
const SWELLS = { long: 'M0 120C60 116 110 60 180 58S300 116 360 122V190H0z', steep: 'M0 140C40 138 78 128 104 92 118 66 132 40 158 34 196 36 236 108 360 132V190H0z', breaking: 'M0 146C40 146 70 134 92 104 104 74 112 44 140 28 122 30 98 34 84 52 92 30 120 12 156 16 206 24 250 116 360 136V190H0z' };

const DRAW = {
  /** One wave from the side, with the ship at the foot of it, or a wall of hail with something behind it. */
  waves(o) {
    const r = seed(47 + o.row * 13), hid = o.wave === 'hidden', night = hid && o.dark, parts = [rect(0, 0, W, H, night ? '#46596a' : hid ? '#a9b6ba' : '#ccd6d3')];
    for (let i = 0; i < 5; i++) parts.push(p(`M${r() * 300} ${10 + r() * 30}q${24 + r() * 30}-9 ${70 + r() * 40} 0`, 'none', { stroke: night ? '#6c8092' : '#94a5a9', opacity: 0.8 }));
    parts.push(p('M0 104q30-16 60 0t60 0 60 0 60 0 60 0 60 0V190H0z', night ? '#3c5062' : '#8fa9ad', { stroke: 'none' }));
    if (!hid) { parts.push(p(SWELLS[o.wave], '#2f6475')); const c = o.wave === 'long' ? [[120, 92], [176, 84], [230, 100]] : [[126, 92], [160, 76], [200, 104]]; for (const [x, y] of c) parts.push(p(`M${x} ${y}q14-10 30 0`, 'none', { stroke: '#7fa9b2' })); }
    if (o.wave === 'breaking') parts.push(p('M140 28C122 30 98 34 84 52 80 60 78 70 84 78 88 66 94 60 102 58 98 68 98 76 104 82 106 66 116 54 130 48 142 42 156 40 172 44 168 30 160 18 146 15 120 13 94 28 84 52', '#f4f7f3', { 'stroke-width': 1 }), ...[0, 1, 2, 3, 4, 5].map(() => dot(66 + r() * 34, 40 + r() * 50, 1.6 + r() * 1.6, '#f4f7f3', { stroke: 'none' })));
    parts.push(p('M0 164q22-9 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V190H0z', '#24505f'), at(48, 160, 0.62, ...stern()));
    if (hid) { for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * 150; parts.push(p(`M${x} ${y}l-5 ${9 + r() * 9}`, 'none', { stroke: night ? '#8ea3b3' : '#f2f5f2', 'stroke-width': 1.6 })); } parts.push(text('?', 208, 96, 40, { fill: night ? '#cdd8de' : '#5e7278' })); }
    parts.push(text('off to the east', 300, 16, 10, { fill: night ? '#e6ebea' : INK }), rect(262, 21, 76, 6, '#f8f0da', { stroke: INK, 'stroke-width': 1 }), rect(262, 21, 76 * Math.min(1, o.east / 5), 6, RED), ...steps(o.row, o.rows, 184));
    return [parts, `${hid ? 'A wave that cannot be made out, behind hail and dark' : `A ${o.wave} wave`}, the ${['first', 'second', 'third', 'fourth', 'fifth', 'last'][o.row]} of six. The ship has been carried ${o.east ? 'some way' : 'nowhere'} to the east.`];
  },
  /** Three ways through the ice, and the sky above each of them. */
  ice(o) {
    const r = seed(91 + o.row * 7), SKY = { dark: '#5f7488', grey: '#aab6ba', bright: '#fff6da', mist: '#d8dcd6' }, parts = [rect(0, 0, W, 78, '#c3ccca')];
    o.sky.forEach((s, i) => { const x = i * 120; parts.push(rect(x, 0, 120, 78, SKY[s], { opacity: 0.95 })); for (let k = 0; k < 5; k++) parts.push(p(`M${x + 8 + r() * 30} ${12 + k * 14}q${20 + r() * 20}-7 ${60 + r() * 14} 0`, 'none', { stroke: s === 'dark' ? '#40566a' : s === 'bright' ? '#e8cf8a' : '#8f9c9f', 'stroke-width': 1.1, opacity: 0.8 })); });
    parts.push(rect(0, 78, W, 112, '#e9f0ee')); for (let i = 0; i < 34; i++) { const x = r() * W, y = 84 + r() * 96, w = 10 + r() * 20 * (y / 130); parts.push(p(`M${x} ${y}l${w * 0.5}-4 ${w * 0.6} 3-2 5-${w} 2z`, '#ffffff', { stroke: '#9fb4b8', 'stroke-width': 0.8 })); }
    for (const [x, top] of [[-1, 60], [0, 180], [1, 300]]) parts.push(p(`M${180 + x * 16 - 13} 190Q${180 + x * 40 - 9} 130 ${top - 4} 79h8Q${180 + x * 40 + 13} 130 ${180 + x * 16 + 13} 190z`, '#2f5a68', { stroke: '#7f9aa0' }));
    o.sky.forEach((s, i) => { if (s === 'mist') parts.push(...[0, 1, 2].map((k) => p(`M${i * 120 + 4} ${50 + k * 16}q16-9 30 0t30 0 30 0 22 0v11q-14 8-28 0t-28 0-28 0-26 0z`, '#eef0ea', { stroke: 'none', opacity: 0.9 }))); });
    parts.push(at(180, 172, 0.62, ...stern()), ...['left', 'ahead', 'right'].map((t, i) => text(t, 60 + i * 120, 16, 11, { fill: o.sky[i] === 'dark' ? '#f4efdf' : INK })), ...steps(o.row, o.rows, 184));
    return [parts, `Ice with three cracks in it. The sky above the left one is ${o.sky[0]}, above the middle one ${o.sky[1]}, above the right one ${o.sky[2]}.`];
  },
  /** Four figures over the horizon, A to D. The one that was right the last time has climbed. */
  stars(o) {
    const r = seed(17 + o.watch * 5), parts = [rect(0, 0, W, H, '#15243c'), rect(0, 90, W, 60, '#1f3552', { opacity: 0.7 })]; for (let i = 0; i < 46; i++) parts.push(dot(r() * W, r() * 140, 0.4 + r() * 0.5, '#b8c8dc', { opacity: 0.7 }));
    o.sky.forEach((q, i) => { const s = STARS.find((x) => x.id === q.id), x = 48 + i * 88, y = q.up ? 40 : 112; parts.push(...s.dots.map(([a, b, m], k) => dot(x + a * 30, y + b * 26, m * 0.95, k ? '#eef4ff' : s.tint)), dot(x + s.dots[0][0] * 30, y + s.dots[0][1] * 26, s.dots[0][2] * 2.1, s.tint, { opacity: 0.22 }), text('ABCD'[i], x, 166, 14, { fill: '#f0d9a0', 'font-style': 'normal', 'font-weight': 700 })); if (q.veil) parts.push(p(`M${x - 40} ${y + 28}q-6-14 12-15 4-12 20-8 14-6 20 6 18-2 16 12 4 12-14 12h-46q-10 0-8-7z`, '#3b4c62', { stroke: '#556880', opacity: 0.97 })); });
    parts.push(rect(0, 150, W, 40, '#0e1a2c'), p('M0 150h360', 'none', { stroke: '#5f7794' }), ...Array.from({ length: 9 }, (_, i) => p(`M${10 + i * 40} ${174 + (i % 3) * 5}q8-4 16 0`, 'none', { stroke: '#33496a' })), ...o.sky.map((_, i) => text('ABCD'[i], 48 + i * 88, 166, 14, { fill: '#f0d9a0', 'font-style': 'normal', 'font-weight': 700 })), ...steps(o.watch, o.watches, 181));
    const say = o.sky.map((q, i) => `${'ABCD'[i]}: ${STARS.find((x) => x.id === q.id).says}, ${q.up ? 'high' : 'low'}${q.veil ? ', half behind a cloud' : ''}`).join('. '); return [parts, `The night sky above the horizon. ${say}.`];
  },
  /** A piece of chart: the latitudes that have been tried show their wind. */
  winds(o) {
    const top = 18, gap = 18, n = o.lats.length, y = (row) => (o.south ? top + row * gap : top + (n - 1 - row) * gap), x = (run) => 74 + Math.min(run, o.need) / o.need * 236, parts = [rect(0, 0, W, H, PAPER), rect(44, 8, 306, 164, '#c3d4c8', { stroke: INK, 'stroke-width': 1 })];
    parts.push(p('M350 8h-22q-6 20 4 40-10 26 2 52-8 34 2 72h14z', '#f1e5c3')); o.lats.forEach((l, r) => { parts.push(p(`M44 ${y(r)}h290`, 'none', { 'stroke-width': 0.5, opacity: 0.35 }), text(`${l}°`, 24, y(r) + 4, 11, { 'font-weight': r === o.row ? 700 : 400, fill: r === o.row ? RED : INK })); });
    for (const [r, w] of o.seen) for (let i = 0; i < 6; i++) { const a = 66 + i * 44, b = y(r) - 1; if (w === 'calm') parts.push(dot(a + 8, b, 1.6, '#5f7d86')); else { const e = w === 'trade' ? -1 : 1, l = w === 'gale' ? 24 : 16; parts.push(p(`M${a + (e > 0 ? 0 : l)} ${b}h${e * l}m${-e * 5}-3.500l${e * 5} 3.500l${-e * 5} 3.5${w === 'gale' ? `M${a + 4} ${b}l-4-5M${a + 9} ${b}l-4-5` : ''}`, 'none', { stroke: w === 'trade' ? '#8a5a3a' : w === 'gale' ? RED : '#1f6a84', 'stroke-width': 1.5 })); } }
    parts.push(p(o.track.map(([r, run], i) => `${i ? 'L' : 'M'}${x(run)} ${y(r)}`).join(''), 'none', { stroke: RED, 'stroke-dasharray': '5 3', 'stroke-width': 1.7 }), mark(x(o.run), y(o.row), 90), text('America', 339, 100, 11, { transform: 'rotate(90 339 100)' }), text(o.south ? 'south' : 'north', 24, o.south ? 184 : 10, 9, { opacity: 0.7 }));
    const says = { trade: 'against you', calm: 'hardly at all', west: 'towards America', gale: 'much too hard' }; return [parts, `A chart. The ship is on ${o.lats[o.row]} degrees, ${Math.round(o.run / o.need * 100)} percent of the way to America. ${o.seen.map(([r, w]) => `On ${o.lats[r]} degrees the wind blows ${says[w]}`).join('. ')}`];
  },
  /** Birds, the sun low in the sky, and a compass to say which way they fly. */
  bread(o) {
    const r = seed(7 + o.week * 13), B = BIRDS.find((b) => b.id === o.bird), parts = [rect(0, 0, W, 128, o.dusk ? '#f0b98a' : '#f3dcb4'), rect(0, 0, W, 56, o.dusk ? '#9a7f94' : '#a9c6cc', { opacity: 0.75 }), dot(o.dusk ? 64 : 296, 122, 24, o.dusk ? '#d9512c' : '#f6d66a', { stroke: INK, 'stroke-width': 1 }), rect(0, 128, W, 62, '#3f7480'), p('M0 128h360', 'none')];
    for (let i = 0; i < 12; i++) parts.push(p(`M${r() * 340} ${138 + r() * 42}q7-4 14 0`, 'none', { stroke: '#9cc4c4', 'stroke-width': 1 }));
    const bird = { noddy: (k) => [p('M-18-8q10-5 17 4 8-9 20-4-12 2-18 11-8-7-19-11z', '#4a3a30'), dot(3, -1, 3.2, '#e8e2d6', { stroke: INK, 'stroke-width': 0.8 }), p('M6-1l6 1')], fairy: () => [p('M-16-13q10 0 15 9 7-11 17-9-10 4-14 14-8-5-18-14z', '#ffffff'), dot(3, 0, 1.6, INK), p('M6 1l7 2', 'none', { stroke: '#2b3a66' })], booby: () => [p('M-22-8q12-4 21 5 10-9 24-5-14 4-21 12-10-7-24-12z', '#5a4030'), p('M-4 2q6 6 14 2l9 1-8-5q-6-3-15 2z', '#f3ead6')], petrel: () => [p('M-13-6q7-3 12 3 6-6 14-3-9 2-13 8-6-5-13-8z', '#2c2a2c'), p('M-1 5v7M2 5v7', 'none', { 'stroke-width': 1 }), p('M-5-1h4', 'none', { stroke: '#fff', 'stroke-width': 2 })], tropic: () => [p('M-18-9q12-2 18 6 8-9 20-6-13 4-18 12-9-6-20-12z', '#ffffff'), p('M-3 4q-14 5-34 18M-2 5q-12 8-28 24', 'none', { stroke: '#ffffff', 'stroke-width': 2 }), p('M6 2l7 1', 'none', { stroke: RED, 'stroke-width': 2 })], shearwater: () => [p('M-24-4q14-6 23 3 9-8 25-4-16 1-24 8-10-6-24-7z', '#6a5442'), p('M-3 2q6 4 12 0', 'none', { stroke: '#efe4cf', 'stroke-width': 2 })] }[o.bird];
    const flock = { noddy: 7, fairy: 4, booby: 5, petrel: 6, tropic: 1, shearwater: 7 }[o.bird]; for (let i = 0; i < flock; i++) { const low = o.bird === 'petrel' ? 146 : o.bird === 'noddy' ? 96 : o.bird === 'tropic' ? 40 : 66, x = o.bird === 'booby' ? 110 + i * 34 : flock === 1 ? 170 : 96 + (i * 57 + r() * 30) % 190, y = low + (o.bird === 'booby' ? i * -5 : (r() - 0.5) * 34), left = o.dir === 3 || (['petrel', 'shearwater'].includes(o.bird) && i % 2); parts.push(svg('g', { transform: `translate(${x} ${y}) scale(${left ? -0.95 : 0.95} 0.95)` }, bird())); }
    parts.push(at(326, 32, 1, dot(0, 0, 21, '#f8f0da', { stroke: INK, 'stroke-width': 1 }), ...['N', 'E', 'S', 'W'].map((t, i) => text(t, [0, 15, 0, -15][i], [-11, 3.5, 18.5, 3.5][i], 8.5, { 'font-style': 'normal' })), svg('g', { transform: `rotate(${o.dir * 90})` }, p('M0 8V-8M-4-3l4-6 4 6', 'none', { stroke: RED, 'stroke-width': 2.4 }))), ...o.seen.map(([, ok], i) => at(20 + i * 20, 180, 0.6, ok ? p('M-10 6q10-8 20 0zM0 2q1-12 4-16m0 0q-9-2-11 4M4-14q8-3 11 4M4-14q-2-6-9-5', '#8fae72') : p('M-8 0q8-6 16 0', 'none', { stroke: '#f4efdf' }))), text(`week ${o.week + 1} of ${o.weeks}`, 318, 182, 10, { fill: '#f4efdf' }));
    return [parts, `${B.name}, flying ${BREAD.dirs[o.dir]}, ${o.dusk ? 'at sunset' : 'at sunrise'}.`];
  },
  /** The reef from the mast. null: nothing to be seen there. */
  reef(o) {
    const cw = 42, ch = 23, x0 = 75, rows = o.map.length, y = (r) => 160 - (r + 1) * ch + 6, C = ['#1f5f86', '#7fc4a8', '#c39a4a'], g = seed(5), parts = [rect(0, 0, W, H, '#2a6f8c')];
    o.map.forEach((row, r) => row.forEach((c, i) => { const x = x0 + i * cw; parts.push(rect(x, y(r), cw, ch, c == null ? (o.glare ? '#dfe6dc' : '#4f8f9c') : C[c], { stroke: '#eadfbf', 'stroke-width': 0.5, opacity: c == null ? 0.9 : 1 })); if (c === 2) for (let k = 0; k < 4; k++) parts.push(dot(x + 7 + g() * (cw - 14), y(r) + 5 + g() * (ch - 10), 2 + g() * 2.4, '#8a5a2c', { stroke: '#f0dca0', 'stroke-width': 0.7 })); else if (c === 1) parts.push(p(`M${x + 8} ${y(r) + 9}q6-3 12 0M${x + 20} ${y(r) + 15}q6-3 12 0`, 'none', { stroke: '#d8f0d8', 'stroke-width': 1 })); else if (c == null && o.glare) parts.push(p(`M${x + 6 + g() * 8} ${y(r) + 6 + g() * 8}h12M${x + 16 + g() * 8} ${y(r) + 14}h9`, 'none', { stroke: '#ffffff', 'stroke-width': 1.6 })); }));
    const X = (c) => x0 + (c + 0.5) * cw, Y = (r) => y(r) + ch / 2; parts.push(p(o.trail.map(([r, c], i) => `${i ? 'L' : 'M'}${X(c)} ${Y(r)}`).join(''), 'none', { stroke: '#f8f0da', 'stroke-dasharray': '4 3', 'stroke-width': 1.6 }), mark(X(o.col), Y(o.row - 1)));
    const a = Math.PI * Math.min(1, Math.max(0, (o.hour - 6) / 12)), up = o.east ? 1 : -1; parts.push(at(37, 60, 1, p('M-26 0a26 26 0 0 1 52 0z', '#cfe3e2'), dot(up * -Math.cos(a) * -20, -Math.sin(a) * 20, 5.5, '#f6c33a', { stroke: INK, 'stroke-width': 1 }), p('M-30 0h60'), text(o.east ? 'astern   ahead' : 'astern   ahead', 0, 12, 8.5, { fill: '#f4efdf' })), at(323, 60, 1, rect(-11, -30, 22, 60, '#f8f0da', { stroke: INK }), rect(-11, o.high ? -18 : 12, 22, o.high ? 48 : 18, '#5f9aa8', { stroke: INK }), text('tide', 0, 44, 10, { fill: '#f4efdf' })));
    [['deep', 0], ['sand', 1], ['coral', 2]].forEach(([t, c], i) => parts.push(rect(8, 100 + i * 17, 13, 11, C[c], { stroke: '#f4efdf', 'stroke-width': 0.8 }), text(t, 26, 109 + i * 17, 10, { fill: '#f4efdf', 'text-anchor': 'start' })));
    const names = ['deep', 'sand', 'coral']; return [parts, `The reef from the mast, ${rows - o.row} rows still to go. ${o.map.slice(o.row).map((row, i) => (row[0] == null ? '' : `Row ${i + 1}: ${row.map((c) => names[c]).join(', ')}`)).filter(Boolean).join('. ') || 'The sun is on the water, and nothing can be seen'}. The ship is in channel ${o.col + 1} of ${o.map[0].length}.`];
  },
};
export function board(o) { const [parts, says] = DRAW[o.kind](o); return h('div.playboard', { role: 'img', 'aria-label': says, data: { board: o.kind } }, svg('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, parts)); }

/** Bust portraits drawn from a `look` (see js/game/data/people.js). */
import { h, svg, hex } from './dom.js';
const shade = (n, k) => { const c = [16, 8, 0].map((s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)))); return hex((c[0] << 16) | (c[1] << 8) | c[2]); };
export function drawPortrait(look) {
  const L = look, ink = '#1f2a33', skin = hex(L.skin), child = L.build === 'child', broad = L.build === 'broad';
  const p = (d, fill, extra = {}) => svg('path', { d, fill, stroke: ink, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...extra });
  const line = (d, w = 1.6, o = 1) => svg('path', { d, fill: 'none', stroke: ink, 'stroke-width': w, 'stroke-linecap': 'round', opacity: o });
  const g = svg('g'), w = broad ? 46 : child ? 30 : 39, cy = child ? 62 : 54, coat = L.dress != null ? L.dress : L.coat;
  // sea-chart background
  g.append(svg('rect', { width: 120, height: 120, fill: '#d9c794' }));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.append(svg('line', { x1: 60, y1: 52, x2: 60 + Math.cos(a) * 110, y2: 52 + Math.sin(a) * 110, stroke: '#9b8248', 'stroke-width': i % 4 ? 0.5 : 1.1, opacity: 0.55 })); }
  const hair = hex(L.hair), hs = L.hairStyle;
  if (hs === 'long') g.append(p(`M36 ${cy}c-2 18-4 26-8 34h64c-4-8-6-16-8-34z`, hair));
  if (hs === 'curly') g.append(p(`M35 ${cy + 16}c-8-2-7-12-3-15-4-6 0-13 5-14 2-8 11-11 18-9 5-5 15-3 18 3 8 0 12 7 10 13 6 4 5 13 0 16 0 6-5 9-10 8z`, hair));
  if (L.cloak != null) g.append(p(`M${60 - w - 7} 122c0-24 8-34 30-37h34c22 3 30 13 30 37z`, hex(L.cloak)));
  // shoulders
  g.append(p(`M${60 - w} 122c1-22 8-32 27-35h26c19 3 26 13 27 35z`, hex(coat)));
  g.append(p('M53 86h14l-2 36h-10z', shade(coat, 0.8), { 'stroke-width': 1.2 }));
  for (const y of [98, 107, 116]) g.append(svg('circle', { cx: 60, cy: y, r: 2, fill: hex(L.trim), stroke: ink, 'stroke-width': 0.8 }));
  g.append(line(`M${60 - w + 11} 122c1-11 2-17 6-22`, 1.4, 0.6), line(`M${60 + w - 11} 122c-1-11-2-17-6-22`, 1.4, 0.6));
  if (L.apron != null) g.append(p('M44 100c10 4 22 4 32 0l3 22H41z', hex(L.apron), { 'stroke-width': 1.4 }));
  // neck, ruff
  g.append(p(`M52 ${cy + 16}h16v16c-4 5-12 5-16 0z`, shade(L.skin, 0.86), { 'stroke-width': 1.4 }));
  if (L.ruff) { let d = ''; for (let i = 0; i <= 10; i++) { const x = 33 + i * 5.4, y = 84 + Math.sin((i / 10) * Math.PI) * 8; d += i ? `Q${x - 2.700} ${y + (i % 2 ? 6 : 4)} ${x} ${y}` : `M${x} ${y}`; } g.append(p(`${d}Q60 73 33 84z`, '#f8f2e2', { 'stroke-width': 1.5 })); for (let i = 1; i < 10; i++) g.append(line(`M${33 + i * 5.400} ${84 + Math.sin((i / 10) * Math.PI) * 8}L${47 + i * 2.600} 80`, 0.8, 0.5)); }
  else g.append(p('M47 85c4 6 22 6 26 0l3 5c-6 8-26 8-32 0z', hex(L.trim), { 'stroke-width': 1.4 }));
  // head
  g.append(p(`M42 ${cy}c0-14 7-21 18-21s18 7 18 21c0 15-8 26-18 26S42 ${cy + 15} 42 ${cy}z`, skin));
  g.append(svg('path', { d: `M69 ${cy - 14}c7 8 6 26-6 38 9-3 15-12 15-24 0-7-3-12-9-14z`, fill: shade(L.skin, 0.84), opacity: 0.7 }));
  g.append(p(`M42 ${cy - 1}c-4-2-5 7 0 9`, skin, { 'stroke-width': 1.4 }), p(`M78 ${cy - 1}c4-2 5 7 0 9`, skin, { 'stroke-width': 1.4 }));
  // hair on top
  if (hs === 'short') g.append(p(`M41 ${cy + 1}c-2-17 6-25 19-25s21 8 19 25c-2-7-4-10-7-13-8 3-18 3-24 0-3 3-5 6-7 13z`, hair));
  if (hs === 'long' || hs === 'curly' || hs === 'bun') g.append(p(`M41 ${cy + 4}c-3-19 6-28 19-28s22 9 19 28c-3-9-8-14-19-19-11 5-16 10-19 19z`, hair));
  if (hs === 'bun' && L.hatStyle === 'none') g.append(p(`M52 ${cy - 26}a8 7 0 1 1 16 0z`, hair));
  // face
  const eye = (x) => { g.append(svg('ellipse', { cx: x, cy: cy + 2, rx: 2, ry: 2.500, fill: ink })); g.append(line(`M${x - 4} ${cy - 4.500}q4-2.500 8 0`, 1.800)); };
  eye(52.500); eye(67.500);
  g.append(line(`M60 ${cy + 3}c2 4 3 6-1.500 6.500`, 1.500));
  if (!child) g.append(line(`M50 ${cy + 7}q2 1.500 4 .5`, 0.900, 0.5), line(`M66 ${cy + 7.500}q2 1 4-.5`, 0.900, 0.5));
  const beard = L.beard && L.beard !== 'none' ? L.beard : null;
  if (beard === 'full') g.append(p(`M42 ${cy + 6}c1 5 6 7 10 6 5-2 11-2 16 0 4 1 9-1 10-6 1 16-4 30-18 32-14-2-19-16-18-32z`, hair, { 'stroke-width': 1.600 }));
  if (beard === 'short') g.append(p(`M45 ${cy + 11}c5 1 8-1 15-1s10 2 15 1c-1 9-6 18-15 18s-14-9-15-18z`, hair, { 'stroke-width': 1.600 }));
  if (beard === 'moustache') g.append(p(`M60 ${cy + 11}c-4-3-10-1-13 3 5 1 9 1 13-1 4 2 8 2 13 1-3-4-9-6-13-3z`, hair, { 'stroke-width': 1.400 }));
  g.append(line(`M55 ${cy + 16}q5 ${child ? 4 : 2.500} 10 0`, 1.800));
  // hat
  const hat = hex(L.hat), t = cy - 12, band = hex(L.trim);
  const H = {
    flat: () => [p(`M36 ${t}c-1-14 10-19 24-19s26 5 25 19c-12-4-37-4-49 0z`, hat), p(`M38 ${t + 1}c10-5 34-5 44 0l-1 4c-10-4-32-4-42 0z`, shade(L.hat, 1.350), { 'stroke-width': 1.400 })],
    tall: () => [p(`M45 ${t - 2}l3-26c7-3 17-3 24 0l3 26z`, hat), p(`M32 ${t}c16-7 40-7 56 0-14 6-42 6-56 0z`, hat), p(`M45.500 ${t - 7}c9-3 20-3 29 0l.5 5c-9-3-21-3-30 0z`, band, { 'stroke-width': 1 })],
    brim: () => [p(`M43 ${t - 1}c0-15 5-20 17-20s17 5 17 20z`, hat), p(`M26 ${t + 1}c10-9 20-6 34-6s26-4 34 5c-13 7-54 8-68 1z`, hat), p(`M44 ${t - 8}c10-3 22-3 32 0v5c-10-3-22-3-32 0z`, band, { 'stroke-width': 1 }), L.ruff ? p(`M74 ${t - 8}c4-14 14-20 22-17-3 8-10 15-20 19z`, '#f3ead2', { 'stroke-width': 1.400 }) : null],
    coif: () => [p(`M39 ${cy + 8}c-5-24 6-34 21-34s26 10 21 34c-3-13-8-20-21-22-13 2-18 9-21 22z`, hat)],
    hood: () => [p(`M34 ${cy + 26}c-7-34 5-53 26-53s33 19 26 53c-3-4-6-6-9-8 4-22-2-34-17-34s-21 12-17 34c-3 2-6 4-9 8z`, hat)],
    helmet: () => [p(`M41 ${t + 2}c0-16 7-23 19-23s19 7 19 23z`, '#9aa3a8'), p(`M30 ${t + 1}c18 3 42 3 60 0l-6 5c-14 2-34 2-48 0z`, '#b8c0c4'), line(`M60 ${t - 21}v22`)],
    none: () => [],
  };
  for (const e of (H[L.hatStyle] || H.none)()) if (e) g.append(e);
  return svg('svg', { viewBox: '0 0 120 120', class: 'portrait-svg', role: 'img' }, g);
}
/** Portrait element: replacement art when listed in the manifest, else drawn. */
export function portrait(person, art, cls = '') {
  const url = art?.url?.(`portrait-${person.id}`);
  const box = h('div.portrait', { class: cls, 'aria-label': person.name || 'Portrait' });
  if (url) { const img = h('img', { src: url, alt: person.name || '' }); box.classList.add('painted'); img.onerror = () => { img.remove(); box.classList.remove('painted'); box.append(drawPortrait(person.look)); }; box.append(img); } else box.append(drawPortrait(person.look));
  return box;
}

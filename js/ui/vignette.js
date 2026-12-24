/**
 * The picture at the head of an event. Every event names an art slot (`pic`, such as event-fogbank or step-seaclock-1): when
 * art/manifest.json has that picture it is shown, wide. Until then the game draws a small engraving for the event's `theme`,
 * lit by the hour and the weather, so that the space is always used. To add a theme, add a line to SCENES.
 */
import { h, svg } from './dom.js';
import { hourOf } from '../game/calendar.js';

const W = 360, H = 104, INK = '#27333a';
const p = (d, fill = 'none', more = {}) => svg('path', { d, fill, stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more });
const at = (x, y, k, ...kids) => svg('g', { transform: `translate(${x} ${y}) scale(${k})` }, kids);
/** The same event always gets the same picture, and two events seldom do. */
const seed = (t) => { let n = 7; for (const c of String(t)) n = (n * 31 + c.charCodeAt(0)) >>> 0; return () => { n = (Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return n / 4294967296; }; };
const waves = (y, col, r) => { const x0 = -20 * r(); let d = `M${x0} ${y}`; for (let i = 0; i < 20; i++) d += 'c7 0 7-3 11-3s5 3 9 3'; return svg('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.3 }); };
const ship = (flag = '#b0321a') => [p('M10-44v44M30-54v54M50-38v38'), p('M2-40h16q4 14 0 26H2q4-12 0-26z', '#f8f0da'), p('M20-50h20q5 18 0 34H20q5-16 0-34z', '#f8f0da'), p('M44-34h12q3 10 0 18H44q3-8 0-18z', '#f8f0da'), p('M30-54l12 3-12 3z', flag), p('M-12-9l14 2h48l3-7h11l-4 11q-3 8-11 8H4q-12-2-16-14z', '#8a6137')];
const gulls = (r) => Array.from({ length: 3 }, () => p('M0 0q5-6 9 0 4-6 9 0', 'none', { 'stroke-width': 1.2, transform: `translate(${40 + r() * 270} ${14 + r() * 26})` }));
const hill = (y, k, fill) => p(`M-4 ${H + 4}V${y + 18}q60 ${-34 * k} 130 ${-8 * k}t120 ${-6 * k} 118 ${10 * k}V${H + 4}z`, fill);
const SCENES = {
  sea: (r) => [...gulls(r), r() > 0.5 ? at(30 + r() * 30, 68, 0.34, ...ship('#15455a')) : p('M250 70q20-12 44-10t70 10z', '#cbbd92'), at(90 + r() * 130, 82, 0.95, ...ship())],
  shore: (r) => [...gulls(r), p(`M-4 ${H + 4}V46l22-8 18 3 14-10 26 4 12 14 20 8 8 14 30 8 60 6 160-4v30z`, '#e8dcb6'), p('M14 48v26M30 46v32M50 42v36M66 46v34M84 56v24', 'none', { 'stroke-width': 0.8 }), at(196 + r() * 60, 88, 0.75, p('M-20-10h52q-4 13-14 13H-8q-10-2-12-13z', '#8a6137'), p('M4-10v-26l22 24z', '#f8f0da')), ...(r() > 0.5 ? [at(110, 76, 0.8, p('M0 0l5-14 5 14M5-14v-5M2-22a3 3 0 1 1 6 0 3 3 0 0 1-6 0'))] : [])],
  battle: (r) => [at(66, 84, 0.95, ...ship()), at(226, 80, 0.85, ...ship('#1b1b1b')), ...Array.from({ length: 5 }, (_, i) => svg('circle', { cx: 140 + i * 16 + r() * 8, cy: 66 - r() * 14, r: 6 + r() * 9, fill: '#efe6cf', stroke: INK, 'stroke-width': 1, opacity: 0.92 })), p('M136 74l12-2M140 79l14 1', 'none', { stroke: '#b0321a', 'stroke-width': 2.4 })],
  ruin: (r) => [hill(66, 1, '#a9b27a'), at(140 + r() * 60, 90, 1, p('M-40 0v-44l9-5 4 7 8-3V0zM-6 0v-34q14-26 28 0V0h-7v-32q-7-14-14 0V0zM34 0v-22l8-6 6 4V0z', '#d8c58f'), p('M-34-32h7M-34-18h9M-2-14h4M38-10h6', 'none', { 'stroke-width': 0.8 })), at(60, 78, 0.8, p('M0 0v-26M0-16l-9-9M0-19l8-9M0-10l10-6', 'none', { 'stroke-width': 2 }))],
  // a white church between palms, tiled houses, green mountains
  indies: (r) => { const palm = (x, y, k) => at(x, y, k, p('M0 0q3-22 1-42', 'none', { 'stroke-width': 3.2 }), p('M1-42q-14-8-22 4 11-4 22-4zM1-42q14-8 22 4-11-4-22-4zM1-42q-8-14-19-10 11 2 19 10zM1-42q8-14 19-10-11 2-19 10zM1-42q-1-12 5-17 1 10-5 17z', '#6f9a3e', { 'stroke-width': 0.9 })); const house = (x, w, c, y = 66) => at(x, 0, 1, p(`M0 ${H + 4}V${y}h${w}v${H - y + 4}z`, c), p(`M-4 ${y}l8-11h${w - 8}l8 11z`, '#c9683c'), p(`M6 ${y + 12}h7v${H - y}H6zM${w - 14} ${y + 11}h8v13h-8zM${w - 10} ${y + 11}v13`, '#5f8f86', { 'stroke-width': 0.9 }));
    const shift = r() * 40 - 20; return [p(`M-4 ${H}V52l40-20 34 14 44-30 40 26 42-18 50 26 38-22 40 16 40-8v80z`, '#8fae72'), house(8, 50, '#f3d9a4'), house(70, 46, '#bfe0de', 70), palm(64, 104, 1.05), house(248, 52, '#f6c79c', 68), house(306, 58, '#fff0cc'), palm(300, 106, 1.15), palm(136 + shift * 0.3, 104, 0.8),
      at(182 + shift * 0.5, 0, 1, p(`M-26 ${H + 4}V50h8v-7h7v-7h4V20l7-7 7 7v16h4v7h7v7h8v58z`, '#fffaf0'), p(`M-6 ${H + 4}V82a6 6 0 0 1 12 0v26z`, '#7a4a2c'), p('M-4 32v-6a4 4 0 0 1 8 0v6zM0 13V4M-3 7h6', '#5c7682', { 'stroke-width': 1.1 }), svg('circle', { cy: 60, r: 4, fill: '#5c7682', stroke: INK, 'stroke-width': 1 }))]; },
  // stepped gables along a canal, a bridge, and a mill behind them
  holland: (r) => { const C = ['#c98a6a', '#e6d3ab', '#b5705a', '#d9b48a', '#a9614e']; const house = (x, w, y, c) => { const s = w / 8; return at(x, 0, 1, p(`M0 ${H}V${y + 18}h${s}v-6h${s}v-6h${s}v-6h${s * 2}v6h${s}v6h${s}v6h${s}V${H}z`, c), p(`M${w * 0.2} ${y + 26}h${w * 0.2}v9h${-w * 0.2}zM${w * 0.6} ${y + 26}h${w * 0.2}v9h${-w * 0.2}zM${w * 0.2} ${y + 43}h${w * 0.2}v9h${-w * 0.2}zM${w * 0.6} ${y + 43}h${w * 0.2}v9h${-w * 0.2}z`, '#f3e8c8', { 'stroke-width': 0.9 })); };
    let x = -8; const row = Array.from({ length: 13 }, (_, i) => { const w = 24 + r() * 8, o = house(x, w, 16 + r() * 18, C[(i + (r() * 2 | 0)) % C.length]); x += w; return o; }), m = 40 + r() * 260, b = 90 + r() * 150;
    return [at(m, 34, 0.8, p('M-7 40l3-36h8l3 36z', '#8b7443'), p('M0 4l-24-14M0 4l24 14M0 4l14-24M0 4l-14 24', 'none', { 'stroke-width': 3.4 }), p('M0 4l-24-14M0 4l24 14M0 4l14-24M0 4l-14 24', 'none', { stroke: '#f3e8c8', 'stroke-width': 1.4 })), ...row, svg('rect', { x: -2, y: 80, width: W + 4, height: 28, fill: '#6f9ba0', stroke: INK, 'stroke-width': 1.2 }), waves(88, '#c9dfe0', r), waves(97, '#c9dfe0', r),
      p(`M${b - 34} 82q34-22 68 0v-7q-34-22-68 0z`, '#d8c58f'), at(b + 86, 98, 0.62, p('M-22-9h50q-4 12-13 12H-9q-10-2-13-12z', '#8a6137'), p('M2-9v-34l24 30z', '#f8f0da'))]; },
  // one long street climbing to a castle on a rock, and a hill like a lion
  edinburgh: (r) => { let x = -10; const C = ['#b8b0a0', '#a8a294', '#c4b9a4', '#979184'], row = Array.from({ length: 15 }, (_, i) => { const w = 20 + r() * 7, y = 40 + i * 1.7 + r() * 8, o = at(x, 0, 1, p(`M0 ${H + 4}V${y + 10}h3v-4h3v-4h${w - 12}v4h3v4h3v${H}z`, C[(i + (r() * 2 | 0)) % 4]), p(`M${w * 0.25} ${y + 18}h4v7h-4zM${w * 0.62} ${y + 18}h4v7h-4zM${w * 0.25} ${y + 32}h4v7h-4zM${w * 0.62} ${y + 32}h4v7h-4z`, '#f3e8c8', { 'stroke-width': 0.8 })); x += w - 1; return o; });
    return [p(`M210 ${H}q30-60 66-62 22 0 34 22 24-4 60 24v20z`, '#8f9d62'), p(`M-4 ${H}V44l14-14 22-4 10 6 24-2 18 16 20 60z`, '#8a857a'), p('M16 30V16h6v-4h5v4h5v-4h5v4h8V6h4v4h5V6h4v4h5V6h4v24z', '#cfc6b2'), p('M46 6V-2l9 3-9 3', '#2f5a8c', { 'stroke-width': 1 }), ...row, p('M176 48V22l4-6 4 6v26zM170 24q10-14 20 0M174 18l6-8 6 8', '#cfc6b2')]; },
  // wooden gables in a row by the water, a mountain with rain on it
  bergen: (r) => { const C = ['#a8483a', '#c79a4a', '#8a5a3c', '#e0d6bc', '#b5603c']; let x = 20; const row = Array.from({ length: 12 }, (_, i) => { const w = 25 + r() * 4, o = at(x, 0, 1, p(`M0 84V46l${w / 2}-20 ${w / 2} 20v38z`, C[(i * 2 + (r() * 2 | 0)) % 5]), p(`M${w / 2} 34v50M4 56h${w - 8}M4 70h${w - 8}`, 'none', { 'stroke-width': 0.8 }), p(`M${w / 2 - 3} 40h6v7h-6zM5 60h5v7H5zM${w - 10} 60h5v7h-5z`, '#f3e8c8', { 'stroke-width': 0.8 })); x += w; return o; });
    return [p(`M-4 ${H}V40l40-26 34 16 46-28 60 30 40-20 60 26 40-14 50 24v56z`, '#7d8f6a'), p('M60 10l-3 10M80 6l-3 10M230 12l-3 10M250 8l-3 10M310 14l-3 10', 'none', { stroke: '#4d6670', 'stroke-width': 1 }), ...row, svg('rect', { x: -2, y: 84, width: W + 4, height: 24, fill: '#5f8f98', stroke: INK, 'stroke-width': 1.2 }), waves(94, '#c9dfe0', r), at(150 + r() * 120, 98, 0.5, ...ship('#b5351c'))]; },
  // brick, five green steeples, and the crane with men in the wheel
  hamburg: (r) => { const C = ['#a5563f', '#b8684a', '#c98a66', '#8f4a3a']; let x = -8; const row = Array.from({ length: 13 }, (_, i) => { const w = 25 + r() * 7, y = 44 + r() * 10, s = w / 8, o = at(x, 0, 1, p(`M0 ${H}V${y + 18}h${s}v-6h${s}v-6h${s}v-6h${s * 2}v6h${s}v6h${s}v6h${s}V${H}z`, C[(i + (r() * 2 | 0)) % 4]), p(`M${w * 0.22} ${y + 24}h4v7h-4zM${w * 0.6} ${y + 24}h4v7h-4z`, '#f3e8c8', { 'stroke-width': 0.8 })); x += w - 0.5; return o; });
    return [...[[40, 20], [104, 4], [176, 14], [246, 2], [312, 18]].map(([a, y]) => at(a, 0, 1, p(`M-8 ${H}V${y + 26}H8v80z`, '#96503c'), p(`M-10 ${y + 26}L0 ${y - 8 < -2 ? -2 : y - 8}l10 ${y + 26 - (y - 8 < -2 ? -2 : y - 8)}z`, '#7fae9f'))), ...row, svg('rect', { x: -2, y: 86, width: W + 4, height: 22, fill: '#7f9d92', stroke: INK, 'stroke-width': 1.2 }), waves(95, '#d5e2d8', r), at(130 + r() * 110, 88, 1, p('M-14 0v-34l12-8 12 8V0zM-4-40l30-14 2 4-26 14M26-52v24M23-28h6v6h-6z', '#a2835a'), p('M-2-14a8 8 0 1 0 .1 0M-2-14v16M-10-6H6', '#d8c58f', { 'stroke-width': 1 }))]; },
  city: (r) => [...Array.from({ length: 11 }, (_, i) => { const x = -6 + i * 34, y = 34 + r() * 22; return at(x, 0, 1, p(`M0 ${H}V${y + 16}l16-18 16 18v${H}z`, i % 2 ? '#efe3c4' : '#e0cfa2'), p(`M7 ${y + 30}h6v7H7zM19 ${y + 30}h6v7h-6zM4 ${y + 22}h24`, 'none', { 'stroke-width': 0.9 })); }), p(`M176 ${H}V24h18V6l3-5 3 5v18h18v80z`, '#cdbb88')],
};
const SEA = new Set(['sea', 'shore', 'battle']);
function engrave(theme, key, light) {
  const r = seed(key), night = light.night, sky = night ? ['#1a3346', '#3f6272'] : light.low ? ['#f0c98c', '#f6e6c0'] : light.dull ? ['#b9c0b6', '#dcd9c4'] : ['#a9cdd0', '#eee6c8'], id = `sky${Math.floor(r() * 1e9)}`, x = 40 + r() * 280;
  return svg('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true', class: 'vig-svg' },
    svg('defs', {}, svg('linearGradient', { id, x2: 0, y2: 1 }, svg('stop', { offset: 0, 'stop-color': sky[0] }), svg('stop', { offset: 1, 'stop-color': sky[1] }))),
    svg('rect', { width: W, height: H, fill: `url(#${id})` }), light.dull && !night ? null : night ? p(`M${x} 14a10 10 0 1 0 9 15 9 9 0 0 1-9-15z`, '#f6ecd0', { 'stroke-width': 1 }) : svg('circle', { cx: x, cy: light.low ? 58 : 24, r: 10, fill: '#f6d272', stroke: INK, 'stroke-width': 1 }),
    SEA.has(theme) ? svg('rect', { y: 70, width: W, height: 40, fill: night ? '#1d4a5c' : '#7fb0b5' }) : null, svg('g', night ? { style: 'filter:brightness(.62) saturate(.8)' } : {}, (SCENES[theme] || SCENES.sea)(r)), SEA.has(theme) ? [waves(84, night ? '#8fc3d2' : '#15455a', r), waves(95, night ? '#8fc3d2' : '#15455a', r)] : null,
    light.rain ? Array.from({ length: 26 }, () => { const a = r() * W, b = r() * 80; return svg('path', { d: `M${a} ${b}l-5 13`, stroke: '#4d6670', 'stroke-width': 1, fill: 'none' }); }) : null);
}
/** panel: { pic, theme, icon }. Returns a strip for the head of a sheet, or null when the event wants none. */
export function vignette(ui, panel) {
  if (!panel.pic && !panel.theme) return null;
  const url = panel.pic && ui.art?.url?.(panel.pic); if (url) return h('div.vig.painted', { data: { pic: panel.pic } }, h('img', { src: url, alt: '', loading: 'eager' }));
  const hr = hourOf(ui.game.state.day), sky = ui.info?.weather, theme = panel.theme || (ui.mode === 'city' ? 'city' : 'sea');
  return h('div.vig', { data: { pic: panel.pic || '', theme } }, engrave(theme, panel.pic || theme, { night: hr < 5.5 || hr >= 20.5, low: hr < 7.5 || hr >= 18.5, dull: ['fog', 'rain', 'storm'].includes(sky), rain: sky === 'rain' || sky === 'storm' }));
}

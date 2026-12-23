/** Tiny DOM builder. Text always goes through textContent, so names and lore cannot inject markup. */
import { ICONS } from './icons.js';
const NS = 'http://www.w3.org/2000/svg';
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (name === 'button') el.type = 'button';
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className += ` ${v}`;
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
    else if (k === 'data') Object.assign(el.dataset, v);
    else if (k in el && k !== 'list' && k !== 'role') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
/** Typographer's quotes, so that data files can use plain ones. */
export const smart = (t) => t.replace(/(^|[\s([])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|[\s([])'(?!\d\d\b)/g, '$1\u2018').replace(/'/g, '\u2019');
export function add(el, kids) {
  for (const k of kids.flat(9)) if (k != null && k !== false && k !== '') el.append(k.nodeType ? k : document.createTextNode(smart(String(k))));
  return el;
}
export function svg(tag, props = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(props)) if (v != null) el.setAttribute(k, v);
  for (const k of kids.flat(9)) if (k) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
}
/** Line icon by name. Paths starting with "f:" are filled. */
export function icon(name, cls = '') {
  const el = svg('svg', { viewBox: '0 0 24 24', class: `ic ${cls}`, 'aria-hidden': 'true' });
  for (const p of ICONS[name] || ICONS.anchor) el.append(p.startsWith('f:') ? svg('path', { d: p.slice(2), class: 'fill' }) : svg('path', { d: p }));
  return el;
}
export const fmt = (n) => Math.round(n).toLocaleString('en-GB');
export const hex = (n) => `#${(Number(n) >>> 0 & 0xffffff).toString(16).padStart(6, '0')}`;
export const pct = (p) => `${Math.round(p * 100)}%`;
/** Calendar: day 0 is 1 April 1588 (old style, near enough for a game). */
export function dateText(day) {
  const d = new Date(Date.UTC(1588, 3, 1)); d.setUTCDate(d.getUTCDate() + Math.floor(day));
  const hours = Math.floor((day % 1) * 24), bell = `${hours % 12 || 12} ${hours < 12 ? 'am' : 'pm'}`;
  return { date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }), year: d.getUTCFullYear(), time: bell };
}
export const money = (n, cls = '') => h(`span.money${cls ? `.${cls}` : ''}`, null, icon('coin'), fmt(n));

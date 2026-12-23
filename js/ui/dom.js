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
const dates = new Map(); // formatting a date is slow, and the HUD asks eight times a second
export function dateText(day) {
  const n = Math.floor(day); let c = dates.get(n);
  if (!c) { const d = new Date(Date.UTC(1588, 3, 1 + n)); c = { date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }), year: d.getUTCFullYear() }; if (dates.size > 200) dates.clear(); dates.set(n, c); }
  const hours = Math.floor((day % 1) * 24);
  return { ...c, time: `${hours % 12 || 12} ${hours < 12 ? 'am' : 'pm'}` };
}
/**
 * A HUD button that works at once and with a second finger, while the first holds the joystick.
 * A click needs the only touch on the screen; a pointerdown does not. The ghost click that follows a tap is cancelled.
 */
export function press(el, fn) {
  let answered = false; // input.js turns every finished tap into a click; that one has been answered already
  el.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); answered = e.pointerType === 'touch'; fn(e); });
  el.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  el.addEventListener('click', (e) => { if (e.detail === 0 && !answered) fn(e); answered = false; });
  el.addEventListener('pointercancel', () => { answered = false; }); // keyboard and screen readers
  return el;
}
export const money = (n, cls = '') => h(`span.money${cls ? `.${cls}` : ''}`, null, icon('coin'), fmt(n));

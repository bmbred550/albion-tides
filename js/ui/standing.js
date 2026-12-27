/**
 * The Standing tab inside the Party sheet: who pays, who trusts the captain, the House and the company. Rules in game/patrons.js.
 * SECTIONS is the whole page, in order: { id, build(ui, x: game.standing(), st, refresh) -> nodes or null }. Another kind of standing is one more entry.
 * x is null until a patron has been met; an entry with alone: true is shown without one.
 */
import { h, svg, icon, fmt, money } from './dom.js';
import { ICONS } from './icons.js';
import { portrait } from './portrait.js';
import { governments } from './careers.js';
import { heartsPage } from './hearts.js';
import { FIELDS_OF_ARMS, CHARGES, KIN, SEATS, patronById } from '../game/data/patrons.js';

/** A shield, drawn: colour of the field, and the icon of the charge in gold (or in black on gold). */
export function shield(field, charge, cls = '') {
  const ink = field === 'or' ? '#26242a' : '#f0d58a';
  return svg('svg', { viewBox: '0 0 60 70', class: `arms ${cls}`, role: 'img', 'aria-label': `${CHARGES[charge]} on ${FIELDS_OF_ARMS[field][0].toLowerCase()}` },
    svg('path', { d: 'M4 4h52v30c0 17-12 26-26 32C16 60 4 51 4 34z', fill: FIELDS_OF_ARMS[field][1], stroke: '#26201a', 'stroke-width': 2.5 }), svg('path', { d: 'M8 8h44v26c0 14-10 22-22 27.500C18 56 8 48 8 34z', fill: 'none', stroke: ink, 'stroke-width': 1, opacity: 0.6 }),
    svg('g', { transform: 'translate(13 12) scale(1.42)', fill: 'none', stroke: ink, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ICONS[charge].map((p) => (p.startsWith('f:') ? svg('path', { d: p.slice(2), fill: ink }) : svg('path', { d: p })))));
}
const act = (ui, refresh, r, good) => { if (r?.ok) { if (good || r.text) ui.toast(r.text || good, 'good'); } else if (r?.msg) ui.toast(r.msg, 'bad'); refresh(); };
const days = (n) => (n < 0 ? `${-n} days late` : `${n} days left`);

function venture(ui, x) {
  const v = x.venture; if (!v) return null;
  return h('article.storycard.venture', null, h('p.kicker', null, `For ${v.patron.short}, ${v.where}`), h('h3.plain', null, v.title), h('div.row', null, h('span.status', { class: v.days < 0 && !v.done ? 'rough' : '' }, icon(v.done ? 'check' : 'sun'), v.done ? `Found. Bring it to ${v.where}` : days(v.days)), v.ship ? h('span.status', null, icon('ship'), `The ${v.ship} is lent. The ${v.own} waits in ${v.where}`) : null));
}
function people(ui, x) {
  return [h('h3', null, 'Patrons'), h('ul.patrons', null, x.met.map((p) => h('li', null, portrait(p, ui.art), h('div', null, h('b', null, p.name), h('small', null, p.where), h('span', null, p.honour ? [icon(p.honour === x.styling ? 'star' : 'shield'), p.honour] : p.word)))))];
}
function house(ui, x, st, refresh) {
  const { game } = ui, H = x.house; if (!x.arms) return null;
  if (!H) {
    st.field ||= 'azure'; st.charge ||= 'ship';
    return h('section.house', null, h('h3', null, 'A coat of arms'), h('div.armsform', null, shield(st.field, st.charge, 'big'), h('div', null,
      h('div.charges.tinctures', { role: 'group', 'aria-label': 'Colour' }, Object.entries(FIELDS_OF_ARMS).map(([k, [name, c]]) => h('button', { 'aria-label': name, 'aria-pressed': String(st.field === k), data: { k: `f-${k}` }, style: { '--c': c }, onClick: () => { st.field = k; refresh(); } }))),
      h('div.charges', { role: 'group', 'aria-label': 'Figure' }, Object.entries(CHARGES).map(([k, name]) => h('button', { 'aria-label': name, title: name, 'aria-pressed': String(st.charge === k), data: { k: `c-${k}` }, onClick: () => { st.charge = k; refresh(); } }, icon(k)))),
      h('button.btn.primary', { data: { k: 'found' }, onClick: () => { ui.audio.play('fanfare'); act(ui, refresh, game.foundHouse(st.field, st.charge), 'The heralds have written it down'); } }, 'Found a House'))));
  }
  const seat = SEATS.find((s) => s.id === H.seat);
  return h('section.house', null, h('div.housetop', null, shield(H.field, H.charge), h('div', null, h('h3.plain', null, H.name), x.styling ? h('p.note', null, x.styling) : null, seat ? h('p', null, h('b', null, `${seat.name}. `), seat.text) : null)),
    H.seatOpen ? [h('p.note', null, 'Somebody has houses to sell, and has heard of you.'), h('ul.cards', null, SEATS.map((s) => h('li.card', null, h('div.card-main', null, h('b', null, s.name), h('small', null, s.text)), h('button.btn', { disabled: game.state.player.gold < H.seatCost, data: { k: `s-${s.id}` }, onClick: () => act(ui, refresh, game.takeSeat(s.id), 'The key is as long as your arm') }, money(H.seatCost)))))] : null,
    h('h3', null, 'The household', h('span.h-note', null, `${H.kin.length} of ${H.room}`)), h('ul.cards', null, KIN.map((k) => { const on = H.kin.includes(k.id); return h('li.card', { class: on ? 'on' : '' }, icon(k.icon), h('div.card-main', null, h('b', null, k.name), h('small', null, k.role)), h('button.btn.small', { 'aria-pressed': String(on), disabled: !on && H.kin.length >= H.room, data: { k: `k-${k.id}` }, onClick: () => act(ui, refresh, game.joinHouse(k.id)) }, on ? 'Send home' : 'Take in')); })));
}
function company(ui, x, st, refresh) {
  const { game } = ui, C = x.company, P = x.post; if (!C) return null; const pc = (n) => `${Math.round(n * 100)}%`, stakes = Object.entries(game.state.patrons.company.stakes), gold = game.state.player.gold;
  return h('section.company', null, h('h3', null, C.name, h('span.h-note', null, C.title)),
    h('div.specs', null, [['Worth', fmt(C.value)], ['Till', fmt(C.till)], ['In thirty days', `+${fmt(C.monthly)}`], ['Agents', `${Object.keys(C.posts).length} of ${C.room}`]].map(([a, b]) => h('span', null, h('small', null, a), b))),
    h('div.stakes', { role: 'img', 'aria-label': `Yours: ${pc(C.stake)}` }, h('i.own', { style: { flex: String(C.stake) } }, `You ${pc(C.stake)}`), stakes.map(([id, n]) => h('i', { style: { flex: String(n) }, title: patronById[id].name }, `${patronById[id].name.split(' ').at(-1)} ${pc(n)}`))),
    P ? h('div.callout', null, h('b', null, P.level ? `Your agent in ${P.name}` : `An agent in ${P.name}`), h('p', null, P.cost == null ? P.why : `Would bring ${P.gain} crowns more in thirty days.`), P.cost != null ? h('button.btn', { disabled: !!P.why, data: { k: 'post' }, onClick: () => act(ui, refresh, game.openPost(), 'The brass plate goes up') }, P.level ? 'A larger house, ' : 'Open a house, ', money(P.cost)) : null, P.why && P.cost != null ? h('small', null, P.why) : null) : null,
    Object.keys(C.posts).length ? h('p.posts', null, Object.entries(C.posts).map(([id, l]) => h('span', null, icon('home'), `${game.G.townName(id)}${l > 1 ? ` ${'I'.repeat(l)}` : ''}`))) : null,
    h('div.row', null, h('button.btn.primary', { disabled: C.ripe < 20, data: { k: 'share' }, onClick: () => { const r = game.shareOut(); act(ui, refresh, r, `${fmt(r.mine)} crowns are yours`); } }, 'Share out the till'), h('button.btn', { disabled: gold < 200, data: { k: 'put' }, onClick: () => act(ui, refresh, game.putIn(200), null) }, 'Put in ', money(200))),
    C.news.length ? h('ul.conews', null, C.news.slice(0, 3).map((n) => h('li', null, n.text))) : null);
}
export const SECTIONS = [{ id: 'venture', build: venture }, { id: 'people', build: people }, { id: 'house', build: house }, { id: 'company', build: company }, { id: 'hearts', alone: true, build: heartsPage }, { id: 'governments', alone: true, build: governments }];
export function standingPage(ui, st, refresh) { const x = ui.game.standing(); return SECTIONS.map((s) => (x || s.alone ? s.build(ui, x, st, refresh) : null)); }

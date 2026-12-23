/** The almanac: calendar, clock and seasons, and the nature notes that go with them. */
import { h, icon, dateText } from './dom.js';
import { MONTHS, dateOf, dayOf, monthLength, seasonOf, feastOf, watchOf, clockText, hourOf } from '../game/calendar.js';
import { sightPlate } from './panels.js';

const INITIAL = MONTHS.map((m) => m[0]);
/** Twelve small boxes, filled in the months when the creature is here. */
export const seasonBar = (w, now) => h('span.seasonbar', { role: 'img', 'aria-label': w.when }, INITIAL.map((t, m) => h('i', { class: `${w.months.includes(m) ? (w.peak.includes(m) ? 'best' : 'on') : ''} ${m === now ? 'now' : ''}` }, t)));
const follow = (ui, w, refresh) => { const on = ui.game.state.quests.tracked === w.track; return h('button.btn.small', { 'aria-pressed': String(on), data: { k: `w-${w.id}` }, onClick: () => { ui.game.track(on ? null : w.track); refresh(); } }, on ? 'Following' : 'Follow'); };

/** One page for each living thing. Names and seasons are common knowledge; the drawing has to be earned. */
export function natureNotes(ui, st, refresh) {
  const { game } = ui, list = game.wildNotes(), now = dateOf(game.state.day).month, seen = list.filter((w) => w.seen != null).length;
  const row = (w) => h('li.nature', { class: w.seen != null ? 'seen' : w.now ? '' : 'away' }, sightPlate(w, w.seen != null ? 0 : 'outline'), h('div', null, h('b', null, w.name), h('small', null, w.when), seasonBar(w, now),
    st.wild === w.id ? h('p', null, w.seen != null ? w.lore : `Look ${w.where}.`) : null,
    h('div.row', null, h('button.btn.small', { data: { k: `wo-${w.id}` }, 'aria-expanded': String(st.wild === w.id), onClick: () => { st.wild = st.wild === w.id ? null : w.id; refresh(); } }, st.wild === w.id ? 'Close' : w.seen != null ? 'Read' : 'Where?'), w.seen == null ? follow(ui, w, refresh) : h('span.status', null, icon('check'), `Seen ${dateText(w.seen).date}`))));
  return [h('p.note', null, `${seen} of ${list.length} seen. Each lives in its own water and comes in its own season. The Library pays for every page.`), h('ul.natures', null, [...list].sort((a, b) => (a.seen != null) - (b.seen != null) || b.now - a.now).map(row))];
}

export function calendarSheet(ui) {
  const { game } = ui, today = dateOf(game.state.day), st = { y: today.year, m: today.month };
  const turn = (n, refresh) => () => { const t = st.m + n; st.m = (t + 12) % 12; st.y += t < 0 ? -1 : t > 11 ? 1 : 0; refresh(); };
  return { kind: 'place', cls: 'calendar', icon: 'sun', kicker: `${clockText(game.state.day)}, ${watchOf(game.state.day).toLowerCase()}`, title: `${today.d} ${MONTHS[today.month]} ${today.year}`,
    build({ refresh }) {
      const lead = dateOf(dayOf(st.y, st.m)).weekday, n = monthLength(st.y, st.m), here = st.y === today.year && st.m === today.month, notes = game.wildNotes(st.m).filter((w) => w.now), feasts = [], hour = hourOf(game.state.day);
      const cells = [...Array.from({ length: lead }, () => h('span')), ...Array.from({ length: n }, (_, i) => { const f = feastOf(st.m, i + 1); if (f) feasts.push([i + 1, f]); return h('span', { class: `${here && i + 1 === today.d ? 'today' : ''} ${f ? 'feast' : ''}`, 'aria-current': here && i + 1 === today.d ? 'date' : null }, i + 1); })];
      const side = [h('div.clockface', { 'aria-hidden': 'true' }, dial(hour)), h('p.season', null, seasonOf(st.m))];
      return { side, body: [
        h('div.cal-head', null, h('button.step', { 'aria-label': 'Month before', data: { k: 'prev' }, disabled: here, onClick: turn(-1, refresh) }, icon('back')), h('h3', null, `${MONTHS[st.m]} ${st.y}`), h('button.step.next', { 'aria-label': 'Month after', data: { k: 'next' }, disabled: (st.y - today.year) * 12 + st.m - today.month >= 12, onClick: turn(1, refresh) }, icon('back'))),
        h('div.cal', null, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => h('b', null, d)), cells),
        feasts.length ? h('p.note', null, feasts.map(([d, f]) => `${d} ${MONTHS[st.m]}: ${f}`).join('. ')) : null,
        h('h3', null, here ? 'About the coast now' : `About the coast in ${MONTHS[st.m]}`),
        h('ul.about', null, notes.map((w) => h('li', { class: w.seen != null ? 'seen' : '' }, h('div', null, h('b', null, w.name), h('small', null, w.seen != null ? 'In your notes' : `Look ${w.where}${w.hours ? ', by night' : ''}`), seasonBar(w, st.m)), w.seen == null && here ? follow(ui, w, refresh) : w.seen != null ? icon('check') : null))),
        h('p.note', null, 'A day at sea takes under a minute, and a day on foot in London takes six. To wait for another month, take lodgings at the tavern.')],
        foot: h('button.btn.wide', { data: { k: 'notes' }, onClick: () => ui.choose(() => ui.openJournal('nature')) }, icon('book'), 'Nature notes') };
    } };
}
/** Sun by day, moon by night, on their way round. */
export function dial(hour) {
  const a = ((hour - 12) / 24) * 360, NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 60 60');
  const add = (t, p, to = s) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(p)) e.setAttribute(k, v); to.append(e); return e; };
  const day = hour > 5.5 && hour < 19.5; add('circle', { cx: 30, cy: 30, r: 28, fill: day ? '#8cc4d6' : '#12303f', stroke: '#a2731c', 'stroke-width': 2 });
  if (!day) for (const [x, y] of [[16, 18], [42, 14], [25, 11], [48, 25], [12, 28]]) add('circle', { cx: x, cy: y, r: 0.9, fill: '#fff' });
  const g = add('g', { transform: `rotate(${a} 30 34)` }); add('circle', { cx: 30, cy: 13, r: 5.5, fill: '#f0b93a', stroke: '#fff3c9', 'stroke-width': 1.2 }, g); const m = add('g', { transform: 'translate(30 55)' }, g); add('path', { d: 'M3-5a5.500 5.500 0 1 0 0 10 4.600 4.600 0 0 1 0-10z', fill: '#f4efd9' }, m);
  add('path', { d: 'M2.500 36c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 13 0a28 28 0 0 1-55 0z', fill: '#1c5a70' }); return s;
}

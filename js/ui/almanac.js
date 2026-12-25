/** The almanac: calendar, clock, seasons and feasts, the captain's diary for any month gone by, and what lives in it that is already known. It gives nothing away about what lives where. */
import { h, icon } from './dom.js';
import { MONTHS, dateOf, dayOf, monthOf, monthLength, seasonOf, feastOf, watchOf, clockText, hourOf } from '../game/calendar.js';
import { pagePlate } from './plates.js';
import { toGeo } from '../core/geo.js';

export function calendarSheet(ui) {
  const { game } = ui, today = dateOf(game.state.day), st = { y: today.year, m: today.month }, all = game.chronicle().map((x) => ({ ...x, on: dateOf(x.day) })), first = dateOf(Math.min(0, all[0]?.day ?? 0));
  const turn = (n, refresh) => () => { const t = st.m + n; st.m = (t + 12) % 12; st.y += t < 0 ? -1 : t > 11 ? 1 : 0; refresh(); };
  return { kind: 'place', cls: 'calendar', icon: 'sun', kicker: `${clockText(game.state.day)}, ${watchOf(game.state.day, game.sunHeight()).toLowerCase()}`, title: `${today.d} ${MONTHS[today.month]} ${today.year}`,
    build({ refresh }) {
      const lead = dateOf(dayOf(st.y, st.m)).weekday, n = monthLength(st.y, st.m), here = st.y === today.year && st.m === today.month, mine = game.rutter('living').filter((e) => e.status === 'found' && monthOf(e.found) === st.m), feasts = [], hour = hourOf(game.state.day), diary = all.filter((x) => x.on.year === st.y && x.on.month === st.m), wrote = new Set(diary.map((x) => x.on.d)), apart = (st.y - today.year) * 12 + st.m - today.month;
      const cells = [...Array.from({ length: lead }, () => h('span')), ...Array.from({ length: n }, (_, i) => { const f = feastOf(st.m, i + 1); if (f) feasts.push([i + 1, f]); return h('span', { class: `${here && i + 1 === today.d ? 'today' : ''} ${f ? 'feast' : ''} ${wrote.has(i + 1) ? 'wrote' : ''}`, 'aria-current': here && i + 1 === today.d ? 'date' : null }, i + 1); })];
      const side = [h('div.clockface', { 'aria-hidden': 'true' }, dial(hour, game.sunHeight() > -0.03)), h('p.season', null, seasonOf(st.m, toGeo(game.state.pos.x, game.state.pos.z).lat < 0))];
      return { side, body: [
        h('div.cal-head', null, h('button.step', { 'aria-label': 'Month before', data: { k: 'prev' }, disabled: (st.y - first.year) * 12 + st.m - first.month <= 0, onClick: turn(-1, refresh) }, icon('back')), h('h3', null, `${MONTHS[st.m]} ${st.y}`), h('button.step.next', { 'aria-label': 'Month after', data: { k: 'next' }, disabled: apart >= 12, onClick: turn(1, refresh) }, icon('back'))),
        h('div.cal', null, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => h('b', null, d)), cells),
        feasts.length ? h('p.note', null, feasts.map(([d, f]) => `${d} ${MONTHS[st.m]}: ${f}`).join('. ')) : null,
        diary.length ? [h('h3', null, 'Your diary'), h('ul.diary', null, diary.map((x) => h('li', null, h('b', null, x.on.d), icon(x.icon), h('span', null, x.text))))] : apart <= 0 ? [h('h3', null, 'Your diary'), h('p.note', null, 'Nothing is written down for this month.')] : null,
        h('h3', null, `Living things that you know in ${MONTHS[st.m]}`),
        mine.length ? h('ul.pages.small', null, mine.map((e) => h('li', null, pagePlate(e.def, e.tier), h('span', null, e.name)))) : h('p.note', null, 'None yet. The coast changes with the seasons, and nobody has ever kept a list.'),
        h('p.note', null, 'A day at sea takes under a minute, and a day on foot in London takes six. After a voyage the ship lies in dock for some weeks. To wait for another month, take lodgings at the tavern.')],
        foot: [h('button.btn.wide', { data: { k: 'sky' }, onClick: () => ui.choose(() => ui.openSky()) }, icon('moonstar'), 'The sky tonight'), h('button.btn.wide', { data: { k: 'notes' }, onClick: () => ui.choose(() => ui.openRutter('living')) }, icon('book'), 'Living things in your Rutter')] };
    } };
}
/** Sun by day, moon by night, on their way round. */
export function dial(hour, day) {
  const a = ((hour - 12) / 24) * 360, NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 60 60');
  const add = (t, p, to = s) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(p)) e.setAttribute(k, v); to.append(e); return e; };
  add('circle', { cx: 30, cy: 30, r: 28, fill: day ? '#8cc4d6' : '#12303f', stroke: '#a2731c', 'stroke-width': 2 });
  if (!day) for (const [x, y] of [[16, 18], [42, 14], [25, 11], [48, 25], [12, 28]]) add('circle', { cx: x, cy: y, r: 0.9, fill: '#fff' });
  const g = add('g', { transform: `rotate(${a} 30 34)` }); add('circle', { cx: 30, cy: 13, r: 5.5, fill: '#f0b93a', stroke: '#fff3c9', 'stroke-width': 1.2 }, g); const m = add('g', { transform: 'translate(30 55)' }, g); add('path', { d: 'M3-5a5.500 5.500 0 1 0 0 10 4.600 4.600 0 0 1 0-10z', fill: '#f4efd9' }, m);
  add('path', { d: 'M2.500 36c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 13 0a28 28 0 0 1-55 0z', fill: '#1c5a70' }); return s;
}

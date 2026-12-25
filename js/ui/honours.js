/** The achievements on screen: the whole list, and the card in the journal. Rules: ../game/honours.js */
import { h, icon, fmt, dateText } from './dom.js';
import { GRADES } from '../game/data/honours.js';

const bar = ([n, all]) => h('div.part', null, h('em.xpbar', { role: 'img', 'aria-label': `${fmt(n)} of ${fmt(all)}` }, h('i', { style: { width: `${(n / all) * 100}%` } })), h('small', null, `${fmt(n)} of ${fmt(all)}`));
function row(ui, x, live, refresh) {
  const won = live ? x.day != null : !!x.before, d = live && won ? dateText(x.day) : null;
  return h('li', { class: `g-${x.grade} ${won ? 'won' : ''} ${x.worn && live ? 'worn' : ''}` }, h('span.seal', null, icon(x.icon)), h('div', null, h('b', null, x.name), h('span', null, x.goal),
    h('strong', null, x.title), d ? h('small', null, `Earned on ${d.date} ${d.year}`) : live && x.late ? h('small', null, 'Too late for this captain') : null, x.before && !(live && won) ? h('small', null, `Earned by ${x.before.name}, ${x.before.year}`) : null, live && x.part ? bar(x.part) : null),
    live && won ? h('button.btn.small', { 'aria-pressed': String(x.worn), data: { k: `ho-${x.id}` }, onClick: () => { ui.game.wearHonour(x.id); refresh(); } }, x.worn ? 'Worn' : 'Wear') : null);
}
export function honoursSheet(ui) {
  const { game } = ui, live = ui.mode !== 'title' && !game.state.life.ended;
  return { kind: 'place', cls: 'honoursheet', icon: 'fame', kicker: live ? game.honourTitle() || 'No honour yet' : 'All captains in this browser', title: 'Achievements',
    build({ refresh }) {
      const list = game.honours(), won = list.filter((x) => (live ? x.day != null : x.before)).length;
      return { body: [h('p.tally', null, h('b', null, `${won} of ${list.length}`), h('span', null, 'Each one gives an honour, which stands on the last page.')),
        [1, 2, 3].map((g) => [h('h3', null, GRADES[g]), h('ul.honours', null, list.filter((x) => x.grade === g).map((x) => row(ui, x, live, refresh)))])] };
    } };
}
/** In the journal, under Captain. */
export function honourCard(ui) {
  const n = Object.keys(ui.game.state.honours.won).length, title = ui.game.honourTitle();
  return [title ? h('div.callout.jobcard', null, h('b', null, icon('fame'), title), h('p', null, n > 1 ? `And ${n - 1} more in the drawer.` : 'It is read out at every gangway.')) : null, h('button.btn.wide', { data: { k: 'honours' }, onClick: () => ui.openHonours() }, icon('fame'), 'Achievements')];
}

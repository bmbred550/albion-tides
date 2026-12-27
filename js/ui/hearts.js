/** How the captain stands with the tavern girls: the row of hearts, the card in the Mermaid's Elbow, and the part of the journal. Rules in game/hearts.js. */
import { h, icon } from './dom.js';
import { portrait } from './portrait.js';

export const heartRow = (n) => h('span.hearts', { role: 'img', 'aria-label': `${n} of 5 hearts` }, [0, 1, 2, 3, 4].map((i) => { const e = icon('heart'); if (i < n) e.classList.add('full'); return e; }));

/** The one who works in this house, if she has a minute. */
export function girlCall(ui, house) {
  const d = ui.game.girlDoor(house); if (!d) return null;
  return h('div.callout.girl', { class: d.met ? '' : 'star' }, portrait(d.person, ui.art), h('div', null, h('b', null, d.met ? d.name : 'Somebody behind the bar'), h('p', null, `${d.role}.`), d.met ? heartRow(d.hearts) : null), h('button.btn', { data: { k: 'girl' }, onClick: () => ui.choose(d.run) }, d.met ? d.title : 'Say good evening'));
}

/** In the Party sheet, under Standing: everybody whom the captain has met. */
export function heartsPage(ui) {
  const list = ui.game.hearts(); if (!list.length) return null;
  return [h('h3', null, 'Friends in the taverns'), h('ul.patrons.girls', null, list.map((g) => h('li', { class: g.gone ? 'gone' : '' }, portrait(g, ui.art), h('div', null, h('b', null, g.name), h('small', null, g.gone ? 'Remembered' : g.wife ? 'Aboard' : g.where), g.gone ? null : heartRow(g.hearts), h('span', null, g.word), g.wish ? h('span.wish', null, `"${g.wish}"`) : null, g.keep ? h('span', null, icon('gift'), g.keep) : null))))];
}

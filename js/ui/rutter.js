/**
 * The Rutter: every discovery, sorted by what it is (SORTS) in ../game/data/catalog.js. It says what the captain knows and no more:
 * a blank page never tells what belongs on it. New kinds of discoveries show up here by themselves.
 */
import { h, icon, dateText } from './dom.js';
import { CATEGORIES, SORTS, SORT_IDS } from '../game/data/catalog.js';
import { FIELDS } from '../game/data/fields.js';
import { sightPlate, pagePlate } from './plates.js';
import { pips } from './panels.js';
import { needLine, starRow, tierDots } from './discovery.js';

const SHOW = 12; // open pages shown before "Show more"
const SKY = { clear: 'under a clear sky', breeze: 'in a fresh wind', fog: 'in fog', rain: 'in the rain', storm: 'in a storm' };
const follow = (ui, track, refresh) => { const { game } = ui, on = game.state.quests.tracked === track; return h('button.btn.small', { 'aria-pressed': String(on), data: { k: `fo-${track}` }, onClick: () => { game.track(on ? null : track); refresh(); } }, on ? 'Following' : 'Follow'); };

export function rutter(ui, st, refresh) {
  const { game } = ui, cat = SORTS[st.cat] || CATEGORIES[st.cat] ? st.cat : null, go = (x) => () => { Object.assign(st, x); ui.audio.play('page'); refresh(); };
  if (st.page && game.entry(st.page).status === 'found') return page(ui, st, refresh, go);
  const chip = (id, name, ic, n) => h('button.cat', { role: 'tab', 'aria-selected': String((st.cat || null) === id), data: { k: `cat-${id}` }, onClick: go({ cat: id, all: false }) }, icon(ic), h('span', null, name), h('small', null, n));
  const chips = h('div.cats.sorts', { role: 'tablist', 'aria-label': 'Kinds of discovery' }, chip(null, 'All', 'journal', `${game.countFound()}/${game.total()}`), SORT_IDS.filter((id) => game.total(id)).map((id) => chip(id, SORTS[id].name, SORTS[id].icon, `${game.countFound(id)}/${game.total(id)}`)), chip('chapters', 'Chapters', 'flag', `${game.sets().filter((x) => x.done).length}/${game.sets().length}`));
  if (st.cat === 'chapters') return [chips, chapters(game, go)];
  const list = game.rutter(cat), of = (...s) => list.filter((e) => s.includes(e.status)), found = of('found'), hints = of('clue', 'lead', 'rumour'), blank = of('blank').length, some = st.all ? found : found.slice(0, SHOW);
  return [chips, cat ? h('p.note', null, (SORTS[cat] || CATEGORIES[cat]).text) : null,
    found.length ? h('ul.pages', null, some.map((e) => h('li', null, h('button.plate-btn', { data: { k: `p-${e.id}` }, onClick: go({ page: e.id }) }, pagePlate(e.def, e.tier), starRow(e.stars), tierDots(e.tier), h('span', null, e.name), e.nags ? h('em.nag', null, 'There is more here') : null)))) : h('p.empty', null, 'Nothing is drawn here yet.'),
    found.length > some.length ? h('button.linky', { data: { k: 'all' }, onClick: go({ all: true }) }, `Show ${found.length - some.length} more`) : null,
    hints.length ? [h('h3', null, 'Not drawn yet', h('span.h-note', null, 'What you have heard so far')), h('ul.hints', null, hints.map((e) => h('li', null, e.status === 'lead' ? sightPlate(e.def, 'outline') : h('span.wax', { 'aria-hidden': 'true' }, icon(SORTS[e.sorted].icon)), h('div', null, h('b', null, e.status === 'lead' ? e.name : e.status === 'clue' ? (e.kind === 'relic' ? 'Where the pages point' : 'A sealed page') : 'Something people talk about'), (e.clues || [e.text]).map((t) => h('small', null, t)), e.left ? h('small.left', null, `${e.left} more ${e.left === 1 ? 'clue' : 'clues'} to find`) : null), e.track ? follow(ui, e.track, refresh) : null)))] : null,
    blank ? h('p.blanks', null, h('span.leaves', { 'aria-hidden': 'true' }, Array.from({ length: Math.min(5, blank) }, () => h('i'))), `${blank} ${blank === 1 ? 'page is' : 'pages are'} still blank.`) : null];
}

/** One page, open. */
function page(ui, st, refresh, go) {
  const { game } = ui, e = game.entry(st.page), full = e.tier >= 2, day = dateText(e.found), n = e.note, field = FIELDS[e.field];
  return [h('button.linky.backto', { data: { k: 'shut' }, onClick: go({ page: null }) }, icon('back'), 'All pages'),
    h('article.entry', { class: `tier-${e.tier}` }, h('div', null, pagePlate(e.def, e.tier), tierDots(e.tier)), h('div', null, h('p.kicker', null, e.sort), h('h3.plain', null, e.name), starRow(e.stars, { words: true }), h('p', null, full ? e.lore : e.text), e.when ? h('p.note.when', null, icon('sun'), ` ${e.when}`) : null,
      h('p.fieldnote', null, `Drawn on ${day.date} ${day.year}${n?.sea ? `, in ${n.sea.replace(/^The /, 'the ')}` : ''}${SKY[n?.sky] ? `, ${SKY[n.sky]}` : ''}.`), h('p.fieldtag', null, icon(field.icon), field.name),
      needLine(e.need), e.nags ? h('p.callout.cluebox', null, icon('rope'), h('span', null, 'This page belongs with something else. You would see it, if you understood the page better.')) : null,
      e.opens.length ? h('div.opens', null, h('b', null, 'It led you to'), e.opens.map((id) => { const o = game.entry(id); return h('button.linky', { data: { k: `op-${id}` }, onClick: go({ page: o.status === 'found' ? id : null, cat: o.sorted }) }, icon('rope'), o.status === 'found' ? o.name : 'Something you have not found yet'); })) : null))];
}

/** Named sets of sights, with what they give. */
const chapters = (game, go) => h('ul.chapters', null, game.sets().sort((a, b) => a.done - b.done || b.got / b.sights.length - a.got / a.sights.length).map((x) => h('li', { class: x.done ? 'done' : '' }, h('div', null, h('b', null, x.name), h('small', null, x.done ? x.perk : `${x.bonus.gold} crowns, ${x.bonus.fame} fame, and this: ${x.perk}`)), pips(x.got, x.sights.length),
  h('p', null, x.sights.map((id) => { const e = game.entry(id); return e.status === 'found' ? h('button.linky', { data: { k: `ch-${id}` }, onClick: go({ page: id }) }, e.name) : h('span', null, e.status === 'lead' ? e.name : 'Blank'); })))));

/** The captain's own life on screen: health and age in the journal, the rolls at the edge, seasons ashore, and the last page. */
import { h, icon, fmt } from './dom.js';
import { portrait } from './portrait.js';
import { dieFace, sign } from './dice.js';
import { TUNE } from '../game/data/tuning.js';
import { SKILLS } from '../game/data/skills.js';
import { checkEl } from './dice.js';
import { starRow } from './discovery.js';
import { HONOURS } from '../game/data/honours.js';
import { lastYears } from '../game/life.js';
import { heirSheet } from './heirs.js';

const hearts = (n, of, cls = '') => h('span.lifebar', { class: cls, role: 'img', 'aria-label': `Health ${n} of ${of}` }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })));

/** The top of the captain's page in the journal. */
export function lifeCard(ui) {
  const L = ui.game.lifeInfo();
  return h('section.lifecard', null, h('div.life-top', null, icon('health'), h('b', null, `Health ${L.hp} of ${L.max}`), h('small', null, `${L.age} years old, born ${L.born}`)), hearts(L.hp, L.max, L.hp <= L.max / 3 ? 'low' : ''),
    L.ill ? h('p.callout.uneasy', null, h('b', null, `${L.ill.name}: ${L.ill.good} of ${L.ill.need > 20 ? 'many' : L.ill.need} good days`), h('span', null, `${L.ill.care}. ${L.ill.tip}`)) : null,
    L.scars.length ? h('ul.scars', null, L.scars.map((x) => h('li', null, h('b', null, x.name), h('small', null, `${x.text} ${[...Object.entries(x.skill).map(([k, n]) => `${SKILLS[k].name} ${sign(n)}`), 'Most health -1'].join(', ')}.`)))) : null,
    h('p.note', null, L.tender ? 'Nothing can kill you yet. That will change.' : 'The sisters of St Bartholomew\'s nurse captains. Ask at St Paul\'s.'));
}

/** Between life and death: one die at a time, three good ones before three bad ones. */
export function dyingSheet(ui, p, { choices }) {
  const r = p.roll, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches || !r; let landed = quiet, sheet = null, face = null;
  const land = () => { if (landed) return; landed = true; sheet?.el.classList.add('landed'); if (face) face.t.textContent = r.die; ui.audio.play(r.ok ? 'discover' : 'creak'); };
  const row = (label, n, cls) => h('div.saves', { class: cls }, h('span', null, label), h('b', { role: 'img', 'aria-label': `${n} of ${p.turns}` }, Array.from({ length: p.turns }, (_, i) => h('i', { class: i < n ? 'on' : '' }, icon(cls === 'good' ? 'check' : 'close')))));
  const verdict = !r ? null : r.crit === 'high' ? 'A natural 20! You are back.' : r.crit === 'low' ? 'A natural 1. It counts twice.' : r.ok ? 'You hold on' : 'You slip';
  return { kind: 'event', cls: `event narrow rollsheet dying ${r ? (r.ok ? 'good' : 'bad') : ''} ${quiet ? 'landed' : ''}`, icon: p.icon, kicker: r ? `${p.odds.dc} or more` : 'No health left', title: p.title, closable: false, cancel: () => { if (!landed) land(); },
    onOpen(s) {
      sheet = s; ui.audio.play(r ? 'dice' : 'bell'); if (quiet) return; s.el.addEventListener('pointerdown', () => land(), { once: true, capture: true });
      const t0 = performance.now(); let last = 0; const spin = (t) => { if (landed || !s.el.isConnected) return; if (t - t0 > 1000) return land(); if (t - last > 60 + (t - t0) * 0.09) { last = t; face.t.textContent = 1 + Math.floor(Math.random() * 20); } requestAnimationFrame(spin); }; requestAnimationFrame(spin);
    },
    build() {
      face = r ? dieFace(landed ? r.die : 20, 'keep') : null; const extra = (r || p.odds).parts;
      return { body: [face ? h('div.roll.one', null, h('div.dice', null, face.el), h('div.sum', null, h('ul', null, h('li', null, h('span', null, 'Die'), h('b.after', null, r.die)), extra.map((q) => h('li', null, h('span', null, q.label), h('b', null, sign(q.n)))), h('li.total', null, h('span', null, `Total, needs ${r.dc}`), h('b.after', null, r.total))))) : null,
        h('div.after', { 'aria-live': 'polite' }, verdict ? h('p.verdict', { class: r.ok ? 'ok' : 'no' }, verdict) : null, row('Holding on', p.good, 'good'), row('Slipping away', p.bad, 'bad'), h('p.story', null, p.text), !r && extra.length ? h('p.note', null, extra.map((q) => `${q.label} ${sign(q.n)}`).join('. ')) : null, choices(ui, p.choices))] };
    } };
}

/** Three months ashore: what to do with them. */
export function seasonSheet(ui, { then } = {}) {
  const { game } = ui, st = { read: false }, q = game.seasonPlans(), back = () => ui.choose(() => then?.());
  const go = (id, field) => ui.choose(() => { const r = game.spendSeason(id, field); if (!r.ok && r.msg) ui.toast(r.msg, 'bad'); then?.(); });
  return { kind: 'event', cls: 'event narrow season', icon: 'home', kicker: `Until ${q.until}`, title: 'A season ashore', purse: true, cancel: back,
    build({ refresh }) {
      return { body: [h('p.story', null, `Three months in London, for ${q.price} crowns. You heal, the ship is looked after, and you are three months older.`), q.plague ? h('p.callout.uneasy', null, h('b', null, 'There is plague in the city'), h('span', null, 'The playhouses are shut, and there are crosses on the doors. The sea is safer this summer.')) : null,
        st.read ? [h('h3', null, 'What will you read?'), h('div.choices', null, q.fields.map((f) => h('button.choice', { data: { k: `rd-${f.id}` }, onClick: () => go('read', f.id) }, icon(f.icon), h('span.c-main', null, h('b', null, f.name), h('small', null, `Now ${f.rank}`)))))]
          : h('div.choices', null, q.list.map((x) => h('button.choice', { disabled: !q.ok, data: { k: `se-${x.id}` }, onClick: () => { if (x.id === 'read') { st.read = true; refresh(); } else go(x.id); } }, icon(x.icon), h('span.c-main', null, h('b', null, x.label), h('small', null, x.hint)), x.check ? checkEl(x.check) : null)))],
        foot: h('button.btn.wide', { data: { k: 'no' }, onClick: () => { if (st.read) { st.read = false; refresh(); } else back(); } }, st.read ? 'Something else' : 'Not this year') };
    } };
}

/** The last page. life: a record from game.lifeRecord(), which stands on its own. past: opened from the list of past captains. */
export function lifeSheet(ui, life, { past = false } = {}) {
  const fresh = () => { if (!ui.sandbox) try { sessionStorage.setItem('albion-new-life', '1'); } catch { /* the title screen will do */ } ui.erase(); };
  const heirs = !past && ui.game.heirs().some((x) => x.ok), years = lastYears(life), year = (t) => String(t).split(' ').pop();
  return { kind: 'event', cls: 'lifepage', icon: 'book', kicker: `${year(life.born)} to ${year(life.died)}`, title: `The Life of ${life.name}`, closable: past, cancel: past ? () => ui.close() : () => {}, onOpen: () => { if (!past) ui.audio.play('bell'); },
    build: () => ({ side: h('div.host', null, portrait({ id: 'player', name: life.name, look: life.avatar }, null, 'large'), h('p.say', null, h('b', null, life.title), h('br'), life.honour ? [h('b.honour', null, life.honour), h('br')] : null, `Master of the ${life.ship}`), life.scars?.length ? h('ul.marks', null, life.scars.map((x) => h('li', null, x))) : null),
      body: [h('p.story.first', null, life.words), h('p.remembered', null, life.last),
        h('dl.lifestats', null, life.stats.map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, typeof v === 'number' ? fmt(v) : v)))),
        life.honours?.length ? [h('h3', null, 'Honours', h('span.h-note', null, `${life.honours.length} of ${HONOURS.length}`)), h('ul.honours.last', null, life.honours.map((x) => h('li', { class: `g-${x.grade}` }, h('span.seal', null, icon(x.icon)), h('div', null, h('b', null, x.title), h('span', null, x.name), h('small', null, x.date)))))] : null,
        years.length ? [h('h3', null, 'Year by year'), h('ol.years', null, years.map((y) => h('li', null, h('div.y', null, h('b', null, y.year), h('small', null, `aged ${y.age}`)), h('ul', null, y.items.map((x) => h('li', null, icon(x.icon), h('span', null, x.text, x.stars ? ' ' : null, x.stars ? starRow(x.stars) : null), h('small', null, x.date)))))))] : null,
        h('h3', null, 'Left undone'), h('ul.undone', null, life.undone.map((x) => h('li', null, x))), life.heir ? h('p.note', null, `${life.heir} took the ship from here.`) : null],
      foot: past ? h('button.btn.wide', { data: { k: 'back' }, onClick: () => ui.close() }, 'Close the book') : h('div.row', null, heirs ? h('button.btn.primary.grow', { data: { k: 'heir' }, onClick: () => ui.open(heirSheet(ui)) }, 'Pass on the ship') : null, h('button.btn', { class: heirs ? '' : 'primary grow', data: { k: 'again' }, onClick: fresh }, 'Begin a new life'), h('button.btn', { data: { k: 'title' }, onClick: () => ui.erase() }, 'Title')) }) };
}
/** The captains who came before. Each can be deleted, or all at once, and either is asked about first. */
export function livesSheet(ui, { onClose } = {}) {
  let ask = null; // the id of the captain who is asked about, or ALL
  const ALL = '*';
  return { kind: 'menu', cls: 'lives narrow', icon: 'book', kicker: 'Kept in this browser', title: 'Past captains', onClose,
    build({ refresh }) {
      const list = ui.game.pastLives(), put = (v) => { ask = v; refresh(); };
      const remove = (id) => { ask = null; if (ui.game.forgetLives(id).length) refresh(); else ui.close(); };
      const sure = (text, yes, id) => h('div.sure', { role: 'group' }, h('p', null, text), h('div.row', null, h('button.btn.primary', { data: { k: 'del-yes' }, onClick: () => remove(id) }, yes), h('button.btn', { data: { k: 'del-no' }, onClick: () => put(null) }, 'Keep')));
      return { body: h('div.menu-list', null, list.map((x) => (ask === x.id ? sure(`Delete ${x.name}, died aged ${x.age}? This cannot be undone.`, 'Delete', x.id)
        : h('div.life-row', null, h('button.choice', { data: { k: `li-${x.id}` }, onClick: () => ui.open(lifeSheet(ui, x, { past: true })) }, h('span.c-main', null, h('b', null, x.name), h('small', null, `${x.honour || x.title}. Died ${x.cause}, aged ${x.age}. ${x.found} of ${x.total} pages`))),
          h('button.life-del', { 'aria-label': `Delete ${x.name}`, title: 'Delete', data: { k: `del-${x.id}` }, onClick: () => put(x.id) }, icon('bin')))))),
      foot: list.length < 2 ? null : ask === ALL ? sure(`Delete all ${list.length} past captains? This cannot be undone.`, 'Delete all', null) : h('button.btn.wide', { data: { k: 'del-all' }, onClick: () => put(ALL) }, 'Delete all') };
    } };
}
/** The way to Rowen, the test captain, from the Settings. Taken away by setting TUNE.rowen to false. */
export const rowenLink = (ui) => (TUNE.rowen && !ui.sandbox ? h('div.danger', null, h('a.btn', { href: '?rowen', data: { k: 'rowen' } }, 'Test the game as Rowen')) : null);
/** For testing: ends the captain's life from the Settings. Taken away by setting TUNE.life.testEnd to false. */
export function endLifeTest(ui, st, refresh) {
  if (!TUNE.life.testEnd || ui.mode === 'title' || ui.game.state.life.ended) return null;
  return h('div.danger.testend', null, st.end ? [h('p', null, 'The captain\'s story ends here, and the last page opens. This cannot be undone.'), h('div.row', null, h('button.btn.primary', { data: { k: 'end-yes' }, onClick: () => { ui.closeAll(); ui.game.die('test'); } }, 'End it here'), h('button.btn', { data: { k: 'end-no' }, onClick: () => { st.end = false; refresh(); } }, 'Not yet'))] : h('button.btn', { data: { k: 'end' }, onClick: () => { st.end = true; refresh(); } }, 'End this captain\'s life (test)'));
}

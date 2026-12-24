/** Fields of study, lessons with Dr Bewick, and the explorer's workshop (a tree of tools and ships). Rules: ../game/studies.js */
import { h, icon, money } from './dom.js';
import { shipArt } from './buildings.js';
import { SKILLS } from '../game/data/skills.js';
import { FIELDS } from '../game/data/fields.js';

const steps = (n, of = 10) => h('span.rungs', { 'aria-hidden': 'true' }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })));
/** act: (field) => an element for the right side of a row, or null. */
export const fieldRows = (list, act) => h('ul.fields', null, list.map((f) => h('li', null, icon(f.icon), h('div', null, h('b', null, `${f.name} ${f.rank}`), h('small', null, f.text), steps(f.rank), h('small.dim', null, `${f.to == null ? 'There is nothing more to learn' : `${f.notes - f.from} of ${f.to - f.from} notes to the next`}${f.bonus ? `. +${f.bonus} on the dice` : ''}`)), act?.(f) || null)));

/** Languages, once met. act as above. */
export const languageRows = (list, act) => h('ul.fields.tongues', null, list.map((l) => h('li', null, icon('speech'), h('div', null, h('b', null, l.name), h('small', null, `${l.word}. ${l.text}`), steps(l.level, 5), h('small.dim', null, [l.to == null ? 'Nobody can teach you more' : 'Grows each time you use it', l.level ? `+${l.level} on the dice` : null, l.helper ? `${l.helper} interprets: +${l.total}` : null].filter(Boolean).join('. '))), act?.(l) || null)));

export function learningPage(ui) {
  const { game } = ui, own = game.toolTree().flatMap((b) => b.nodes).filter((n) => !n.ship && n.status === 'own');
  const given = game.gifts();
  return [h('p.note', null, 'What you know decides what you see. The same bird is a dark thing, a seabird or a shearwater, and its page is worth more when you can say which. You learn by finding things, by dice that used the field, and in the Library.'), fieldRows(game.studies()),
    h('h3', null, 'Languages', h('span.h-note', null, 'Not a study: you learn them by talking')), game.languages().length ? languageRows(game.languages()) : h('p.empty', null, 'Only English, so far. Listen on foreign decks and far coasts, or ask Dr Bewick for some Latin.'),
    h('h3', null, 'Tools', h('span.h-note', null, 'From the shipyard')), own.length ? h('ul.toolbag', null, own.map((t) => h('li', null, icon(t.icon), h('div', null, h('b', null, t.name), h('small', null, effect(t)))))) : h('p.empty', null, 'None yet. The workshop at the shipyard has the first ones from 60 crowns.'),
    ...(given.length ? [h('h3', null, 'Gifts', h('span.h-note', null, 'They cannot be bought')), h('ul.toolbag', null, given.map((t) => h('li', null, icon(t.icon), h('div', null, h('b', null, t.name), h('small', null, [t.text, effect(t)].filter(Boolean).join(' '))))))] : [])];
}

const FX = { armour: ['Enemy shot does less damage', 1], sight: ['See farther', 1], speed: ['Speed', 1], storm: ['Storms hurt less', 1], turn: ['Turns faster', 1], sea: ['Stands rougher seas', 0] };
/** What a tool does, in words and numbers. */
export const effect = (t) => [...Object.entries(t.dice || {}).map(([k, n]) => `${(SKILLS[k] || FIELDS[k]).name} +${n}${t.at === 'sea' ? ' at sea' : t.at === 'shore' ? ' ashore' : ''}`), ...Object.entries(t.fx || {}).map(([k, n]) => (FX[k] ? `${FX[k][0]}${FX[k][1] ? ` ${Math.round(n * 100)}%` : ''}` : k)), t.opens].filter(Boolean).join('. ');

const WORD = { own: 'Yours', later: 'Later', needs: 'Not yet', poor: 'Too dear' };
/** The tree: four branches, each a chain. Only what comes next is open; the rest shows its name, so that there is something to look forward to. */
export function workshop(ui, { refresh, st, done }) {
  const { game } = ui;
  return [h('p.note', null, 'Tools are yours for good, whatever ship you sail. Each one opens the next.'), h('div.tree', null, game.toolTree().map((b) => h('section.branch', { class: `br-${b.id}` }, h('h3', null, icon(b.icon), b.name), h('small', null, b.text), h('ol', null, b.nodes.map((n) => {
    const open = st.node === n.id, buy = () => { ui.audio.play('hammer'); done(game.buyTool(n.id), `${n.name}: yours`); };
    return h('li.node', { class: `n-${n.status} ${open ? 'open' : ''}` }, h('button.node-head', { 'aria-expanded': String(open), data: { k: `n-${n.id}` }, onClick: () => { st.node = open ? null : n.id; refresh(); } }, h('span.gicon', null, icon(n.status === 'own' ? 'check' : n.icon)), h('span.gname', null, h('b', null, n.name), h('small', null, n.ship ? 'A ship' : effect(n))), n.status === 'own' ? h('span.status', null, WORD.own) : n.status === 'ready' || n.status === 'poor' ? money(n.price) : icon('lock')),
      open ? h('div.node-body', null, n.ship ? shipArt(n.id) : null, h('p', null, n.text), n.afterName && n.status === 'later' ? h('p.need', { class: 'no' }, icon('lock'), `After ${n.afterName}`) : null, n.needs.map((x) => h('p.need', { class: x.ok ? 'ok' : 'no' }, icon(x.ok ? 'check' : x.icon), x.text)),
        n.status === 'own' ? null : n.ship ? h('button.btn.small', { data: { k: `ns-${n.id}` }, onClick: () => { st.tab = 'ships'; refresh(); } }, 'See the ships for sale') : h('button.btn', { class: n.status === 'ready' ? 'primary' : '', disabled: n.status !== 'ready', data: { k: `nb-${n.id}` }, onClick: buy }, n.status === 'ready' ? ['Buy for ', money(n.price)] : WORD[n.status])) : null);
  })))))];
}

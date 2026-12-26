/** The journal tab "Party": for whom the captain sails, who is aboard, who waits ashore, and who is gone. Rules in game/party.js. */
import { h, icon } from './dom.js';
import { portrait } from './portrait.js';
import { dots, sign } from './dice.js';

function forms(ui, x, refresh) {
  const { game } = ui, open = x.forms.filter((f) => f.open), now = x.forms.find((f) => f.now);
  const top = h('h3', null, 'You sail as', h('span.h-note', null, `${x.taken} of ${x.room} ${x.room === 1 ? 'berth' : 'berths'}`));
  if (open.length < 2) return [top, h('div.formcard.on', null, icon(now.icon), h('div', null, h('b', null, now.name), h('small', null, now.text)))];
  return [top, h('div.forms', { role: 'radiogroup', 'aria-label': 'You sail as' }, open.map((f) => h('button.formcard', { class: f.now ? 'on' : '', role: 'radio', 'aria-checked': String(f.now), disabled: ui.mode !== 'city' && !f.now, data: { k: `form-${f.id}` }, onClick: () => { if (f.now) return; const r = game.setForm(f.id); if (r.ok) ui.audio.play('page'); else if (r.msg) ui.toast(r.msg, 'bad'); refresh(); } }, icon(f.icon), h('div', null, h('b', null, f.whose || f.name), h('small', null, f.text)), h('span.berths', null, icon('crew'), f.room))))];
}
const facts = (m) => h('small', null, `${m.tie ? `${m.tie}. ` : ''}${m.role}, ${m.age}${m.from ? `, from ${m.from}` : ''}`);
const skills = (m) => h('p.can', null, m.skills.map((k) => h('span', null, icon(k.icon), `${k.name} ${sign(k.n)}`)), m.speaks.length ? h('span', null, icon('speech'), m.speaks.join(', ')) : null);
function member(ui, m, refresh) {
  const { game } = ui, on = m.posts.find((p) => p.on);
  return h('li.mate.on', { class: m.low ? 'low' : '' }, portrait(m.person, ui.art), h('div', null, h('b', null, m.name), facts(m), skills(m),
    h('p.state', null, h('span', { title: 'What they think of you', 'aria-label': `Liking ${m.feels} of 5` }, dots(Math.max(0, m.feels), 5)), h('span', { class: m.low ? 'bad' : '' }, m.friend ? 'A true friend' : m.feels < 0 ? 'Not happy' : m.bond ? '' : m.stage, `${m.bond && !m.friend && m.feels >= 0 ? '' : '. '}${m.health}`)), m.next == null || (m.bond === 'child' && m.age < 6) ? null : h('em.xpbar', { title: 'What they have learnt' }, h('i', { style: { width: `${Math.round(m.next * 100)}%` } }))),
    h('div.posts', { role: 'group', 'aria-label': `Post of ${m.name}` }, m.posts.map((p) => h('button', { 'aria-pressed': String(p.on), data: { k: `po-${m.id}-${p.id}` }, onClick: () => { game.setPost(m.id, p.on ? null : p.id); refresh(); } }, icon(p.icon), p.name)), ui.mode === 'city' && !m.bond ? h('button.off', { data: { k: `off-${m.id}` }, onClick: () => { game.leaveParty(m.id); refresh(); } }, 'Go ashore') : null),
    on ? h('small.does', null, on.text) : null);
}
export function partyPage(ui, refresh) {
  const { game } = ui, x = game.partyInfo();
  return [forms(ui, x, refresh), h('h3', null, 'Aboard'), x.crew.length ? h('ul.mates.party', null, x.crew.map((m) => member(ui, m, refresh))) : h('p.note', null, 'Nobody with a name yet. People who are looking for a ship sit in taverns.'),
    x.ashore.length ? [h('h3', null, 'Ashore'), h('ul.mates', null, x.ashore.map((m) => h('li', null, portrait(m.person, ui.art), h('div', null, h('b', null, m.name), facts(m), skills(m)), m.london && ui.mode === 'city' && game.port() === 'london' ? h('button.btn.small', { disabled: !!m.why, title: m.why || '', data: { k: `ma-${m.id}` }, onClick: () => { game.joinParty(m.id); refresh(); } }, 'Take aboard') : null)))] : null,
    x.gone.length ? [h('h3', null, 'In memory'), h('ul.gone', null, x.gone.map((m) => h('li', null, icon(m.home ? 'home' : 'moonstar'), h('span', null, h('b', null, m.name), m.home ? `, who went home in ${m.year}` : `, ${m.born} to ${m.year}, ${m.place}`))))] : null];
}

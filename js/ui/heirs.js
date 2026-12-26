/** After the last page: who takes the ship. Rules in game/heirs.js. */
import { h, icon, fmt } from './dom.js';
import { portrait } from './portrait.js';
import { sign } from './dice.js';

const BOND = { child: 'Your child', wife: 'Your wife', sibling: 'Your family', parent: 'Your family', ward: 'The last captain\'s family' };
const skills = (m) => h('p.can', null, m.skills.map((k) => h('span', null, icon(k.icon), `${k.name} ${sign(k.n)}`)), m.speaks.length ? h('span', null, icon('speech'), m.speaks.join(', ')) : null);
const facts = (m) => h('small', null, [BOND[m.bond], m.role, `${m.age}`].filter(Boolean).join(', '));

/** The list, then one of them, then the deck. onDone: called once somebody has taken over. */
export function heirSheet(ui) {
  const { game } = ui; let id = null;
  const take = (m) => { const r = game.succeed(m.id); if (!r.ok) return; ui.closeAll(); ui.audio.unlock?.(); ui.bus.emit('game:start', { resume: true }); };
  return { kind: 'event', cls: 'event narrow heirs', icon: 'ship', kicker: `The ${game.state.ship.name}`, title: 'Who takes the wheel?',
    build({ refresh }) {
      const list = game.heirs(), m = list.find((x) => x.id === id), pick = (x) => { id = x; refresh(); };
      if (!m) return { body: h('ul.mates.party.heirlist', null, list.map((x) => h('li', null, h('button.heir', { disabled: !x.ok, data: { k: `he-${x.id}` }, onClick: () => pick(x.id) }, portrait(x.person, ui.art), h('div', null, h('b', null, x.name), facts(x), skills(x), x.why ? h('small.bad', null, x.why) : x.years ? h('small', null, `In ${x.years} ${x.years === 1 ? 'year' : 'years'}`) : null))))),
        foot: h('button.btn.wide', { data: { k: 'back' }, onClick: () => ui.close() }, 'Not yet') };
      const s = game.state, gold = s.player.gold + s.bank.deposit, line = (ic, text) => h('li', null, icon(ic), h('span', null, text));
      return { body: [h('div.heirtop', null, portrait(m.person, ui.art, 'large'), h('div', null, h('h3', null, m.name), facts(m), skills(m))),
        m.years ? h('p.callout.uneasy', null, h('b', null, `Too young for a ship`), h('span', null, `${m.years} ${m.years === 1 ? 'year passes' : 'years pass'} first. The others will not wait so long.`)) : null,
        h('ul.passes', null, line('ship', `The ${s.ship.name}, and what she carries`), line('book', 'The Albion Rutter, the charts and the tools'), line('coin', m.gold < gold ? `${fmt(m.gold)} of ${fmt(gold)} crowns. The rest goes to your people ashore` : `${fmt(m.gold)} crowns`), s.patrons.company ? line('merchants', s.patrons.company.name) : null, m.house ? line('shield', `The ${m.house}`) : s.patrons.house ? h('li.gone', null, icon('shield'), h('span', null, `The ${s.patrons.house.name} ends here`)) : null),
        h('p.note', null, 'A name has to be earned again. Some of yours will help.')],
      foot: h('div.row', null, h('button.btn.primary.grow', { data: { k: 'take' }, onClick: () => take(m) }, `Go on as ${m.name}`), h('button.btn', { data: { k: 'other' }, onClick: () => pick(null) }, 'Somebody else')) };
    } };
}

/** The page of a new find, and the card that shows which pages belong together. Rules: ../game/discoveries.js */
import { h, icon } from './dom.js';
import { pagePlate, sightPlate } from './plates.js';
import { choices, pips, rewardRow } from './panels.js';
import { FIELDS } from '../game/data/fields.js';
import { LADDER } from '../game/data/stars.js';

/** What it takes to understand a page better: the field, how far the captain is, and the other way in. need: from describe(). */
export function needLine(need, { quiet = false } = {}) {
  if (!need) return null; const left = Math.max(0, need.rank - need.now);
  return h('div.needline', null, icon(need.icon), h('p', null, h('b', null, `${need.name} ${need.rank}`), left ? ` would tell you more. You have ${need.now}.` : need.also.length ? ' is enough, but something is missing.' : ' is enough. Look at the page again.', need.also.length ? h('small', null, 'It also takes: ', need.also.map((n, i) => [i ? ', ' : '', h('b', null, n.text)]), '.') : null, !quiet && need.folk ? h('small', null, `People tell stories about this one. ${FIELDS.folk.name} would help too.`) : null));
}
/** How hard a find is. Shown for what has been found, and in letters. */
export const starRow = (n, { words = false } = {}) => (n ? h('span.stars', { role: 'img', 'aria-label': `${n} of 5 stars. ${LADDER[n]}` }, [1, 2, 3, 4, 5].map((i) => icon('star', i <= n ? 'on' : '')), words ? h('small', null, LADDER[n]) : null) : null);
export const tierDots = (tier) => h('span.tier', { role: 'img', 'aria-label': ['Seen, but not understood', 'Half understood', 'Understood'][tier] }, [0, 1, 2].map((i) => h('i', { class: i <= tier ? 'on' : '' })));

/** Half a sheet, so that the place itself stays in view. The long story waits behind a button. */
export function discoverySheet(ui, p) {
  const { game } = ui; let more = false, on = false; const go = () => ui.choose(p.done), again = p.state === 'known', d = p.page;
  const kicker = again ? 'Now you know better' : p.secret || p.kind === 'secret' ? 'A sealed page is open' : p.kind === 'relic' ? 'A linked find' : d.tier < 2 ? 'Something new' : `Discovery: ${d.sort}`;
  return { kind: 'event', wrap: 'low', cls: `discovery tier-${d.tier}`, closable: false, cancel: go, onOpen: () => ui.audio.play(again ? 'discover' : 'fanfare'),
    build: ({ refresh }) => ({ side: h('div.plate', null, pagePlate(p.sight, d.tier), starRow(d.stars), tierDots(d.tier), h('p.plate-no', null, p.sorted, h('br'), `${p.count} of ${p.total}`)), body: [
      h('p.kicker', null, kicker), h('h2.big', null, d.name), h('p.story', null, more && d.lore ? d.lore : d.text), d.when ? h('p.note.when', null, icon('sun'), ` ${d.when}`) : null,
      d.lore && !more ? h('button.linky', { data: { k: 'more' }, onClick: () => { more = true; ui.audio.play('page'); refresh(); } }, icon('book'), 'Read more') : null,
      p.note ? h('p.note', null, p.note) : null, needLine(d.need),
      p.looks.length ? h('div.looks', null, h('h3', null, p.ask || 'What do you make of it?', h('span.h-note', null, 'One try')), choices(ui, p.looks.map((c) => ({ ...c, quiet: true })))) : null,
      again ? null : rewardRow([p.reward.fame ? ['fame', `+${p.reward.fame} fame`] : null, p.reward.xp ? ['adventurers', `+${p.reward.xp} exp`] : null, ['library', p.reward.report < p.reward.full ? `${p.reward.report} crowns due, ${p.reward.full} if you understood it` : `${p.reward.report} crowns due`], ...p.extra.map((t) => ['coin', t])]),
      p.lead ? h('div.lead', null, icon('spyglass'), h('p', null, p.lead.text, h('small', null, p.lead.fresh ? `${p.lead.name}: ringed on your chart` : `${p.lead.name}: already on your chart`)), h('button.btn.small', { 'aria-pressed': String(on), data: { k: 'lead' }, onClick: () => { on = !on; game.track(on ? `area:${p.lead.to}` : null); refresh(); } }, on ? 'Following' : 'Follow')) : null,
      p.set ? h('div.setline', { class: p.set.done ? 'done' : '' }, h('span', null, h('b', null, p.set.name), p.set.done ? ` is complete! ${p.set.done.gold} crowns, fame +${p.set.done.fame}. ${p.set.done.perk}` : `: ${p.set.got} of ${p.set.of}`), pips(p.set.got, p.set.of)) : null],
      foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: go }, again ? 'Write the name under it' : d.tier < 2 ? 'Draw what you saw' : p.kind === 'secret' ? 'Break the seal' : 'Draw it in the Rutter') }) };
}

/** Pages laid side by side, and what they say together. */
export function linkSheet(ui, p) {
  const { game } = ui, cancel = () => ui.choose(p.choices.find((c) => c.cancel).run);
  return { kind: 'event', cls: 'event good narrow linksheet', icon: 'rope', kicker: 'The Albion Rutter', title: p.title, closable: false, cancel, onOpen: () => ui.audio.play('discover'),
    build: () => ({ body: [h('div.linkrow', { class: p.from.length > 1 ? '' : 'one' }, p.from.flatMap((id, i) => { const e = game.entry(id); return [i ? h('span.knot', { 'aria-hidden': 'true' }, icon('plus')) : null, h('figure', null, pagePlate(e.def, e.tier), h('figcaption', null, e.name))]; }), h('span.knot', { 'aria-hidden': 'true' }, icon('back')), h('figure', null, sightPlate({ id: '?' }, 1), h('figcaption', null, 'Something else'))),
      h('p.story', null, p.text), h('p.callout.cluebox', null, icon('spyglass'), h('span', null, p.clue)), choices(ui, p.choices)] }) };
}

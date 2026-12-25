/** The professions on screen: the tree of a branch, and what the governments think of the captain. Rules: ../game/careers.js */
import { h, icon, money } from './dom.js';
import { CAREERS } from '../game/data/careers.js';
import { SKILLS } from '../game/data/skills.js';
import { FIELDS } from '../game/data/fields.js';

const WORD = { now: 'Yours', later: 'Later', needs: 'Not yet', poor: 'Too dear' }, TIERS = ['The beginning', 'A trade', 'A name', 'A master'];
const bar = (part, label) => h('em.xpbar', { role: 'img', 'aria-label': label }, h('i', { style: { width: `${Math.round(part * 100)}%` } }));
const dice = (n) => Object.entries(n.dice).map(([k, v]) => `${(SKILLS[k] || FIELDS[k]).name} +${v}`).join(', ');

/** at: true where papers can be signed: in a guild, or at the seat of a government. */
function node(ui, n, { st, refresh, at }) {
  const open = st.node === n.id, plus = dice(n);
  return h('li.node', { class: `n-${n.status === 'now' ? 'own' : n.status} ${open ? 'open' : ''}` },
    h('button.node-head', { 'aria-expanded': String(open), data: { k: `j-${n.id}` }, onClick: () => { st.node = open ? null : n.id; refresh(); } }, h('span.gicon', null, icon(n.mastered ? 'check' : n.icon)), h('span.gname', null, h('b', null, n.name), n.status === 'now' || (n.part > 0 && !n.mastered) ? bar(n.part, `${n.name}: ${Math.round(n.part * 100)}%`) : null), h('span.status', null, n.mastered && n.status !== 'now' ? 'Mastered' : WORD[n.status] || (n.price ? money(n.price) : 'Open'))),
    open ? h('div.node-body', null, h('p', null, n.text), plus ? h('p.need.ok', null, icon('coin'), plus) : null, n.status === 'now' ? null : n.needs.map((x) => h('p.need', { class: x.ok ? 'ok' : 'no' }, icon(x.ok ? 'check' : x.icon), x.text)),
      n.status === 'now' || !at ? null : h('button.btn', { class: n.status === 'ready' ? 'primary' : '', disabled: n.status !== 'ready', data: { k: `jt-${n.id}` }, onClick: () => { const r = ui.game.takeJob(n.id); if (r.ok) { ui.audio.play('fanfare'); ui.toast(`You are now: ${n.name}`, 'good'); st.node = null; } else if (r.msg) ui.toast(r.msg, 'bad'); refresh(); } }, 'Take it up', n.price ? [' for ', money(n.price)] : null)) : null);
}
export function jobTree(ui, branch, o) {
  const list = ui.game.jobTree(branch);
  return h('div.tree.jobs', null, [0, 1, 2, 3].map((t) => h('section.branch', null, h('h3', null, icon(branch), TIERS[t]), h('ol', null, list.filter((n) => n.tier === t).map((n) => node(ui, n, o))))));
}
/** The profession that is worn, in a line or two. */
export function jobCard(ui) {
  const j = ui.game.job(), n = j && (j.nation ? null : ui.game.jobTree(j.branch).find((x) => x.id === j.id));
  return h('div.callout.jobcard', null, h('b', null, icon(j ? j.icon : 'quill'), j ? j.name : 'No profession yet'), h('p', null, j ? j.text : 'The guilds in London keep the papers for that.'), n ? bar(n.part, `Learnt: ${Math.round(n.part * 100)}%`) : null);
}
/** What the governments think: a section of the journal. */
export function governments(ui) {
  const list = ui.game.nations(); if (!list.length) return null;
  return [h('h3', null, 'Governments'), ...list.map((g) => h('section.career.gov', null, h('div.career-top', null, icon('flag'), h('b', null, g.name), h('small', null, g.word)), bar(g.part, `${g.name}: ${g.word}`), g.errand ? h('p.note', null, g.errand.line, '.') : null,
    g.offices.length ? h('ul.perks', null, g.offices.map((o) => h('li', { class: o.status === 'now' || o.mastered ? '' : 'notyet' }, h('b', null, o.name), h('small', null, o.status === 'now' || o.mastered ? o.stations.map((s) => `${s.name}${s.done ? ' \u2713' : ''}`).join(', ') : o.text)))) : null))];
}
export function careersSheet(ui, { tab, at = true } = {}) {
  const st = { tab: tab || ui.game.job()?.branch || 'adventure' };
  return { kind: 'place', cls: 'careers', icon: 'quill', kicker: ui.game.job()?.name || 'No profession yet', title: 'Professions',
    build: ({ refresh }) => ({ body: [h('div.tabs', { role: 'tablist' }, Object.entries(CAREERS).map(([k, c]) => h('button', { role: 'tab', 'aria-selected': String(st.tab === k), data: { k: `t-${k}` }, onClick: () => { st.tab = k; st.node = null; refresh(); } }, c.name))), jobTree(ui, st.tab, { st, refresh, at })] }) };
}

/** Everything the player sees of the dice: the tag on a choice, the roll itself, skills, tempers, shipmates and pasts. */
import { h, svg, icon, pct } from './dom.js';
import { portrait } from './portrait.js';
import { SKILLS, SKILL_IDS, PASTS, LEANS, MAX_RANK } from '../game/data/skills.js';

const sign = (n) => (n >= 0 ? `+${n}` : `\u2212${-n}`);
export const tone = (p) => (p > 0.65 ? 'hi' : p > 0.4 ? 'mid' : 'lo');
/** Right side of a choice: the chance, and what it is made of. */
export const checkEl = (c) => h('span.odds.check', { class: tone(c.p), 'aria-label': `${c.skillName} ${sign(c.mod)} against ${c.dc}, ${pct(c.p)}${c.adv ? ', two dice' : ''}` }, h('strong', null, pct(c.p)), h('small', null, icon(c.icon), `${c.skillName} ${sign(c.mod)}`), h('small', null, `${c.word}, ${c.dc}`));
/** Under the label: the temper it shows, and why there are two dice. */
export const tags = (c) => (c.lean || c.check?.adv ? h('span.tags', null, c.lean ? h('i', { class: 'lean' }, LEANS[c.lean].name) : null, c.check?.adv ? h('i', { class: 'adv' }, `Two dice: ${c.check.adv}`) : null) : null);

const HEX = 'M50 3 91 26.500V73.500L50 97 9 73.500V26.500Z', TRI = 'M50 21 78 69H22Z', RIB = 'M50 3V21M91 26.500 78 69M91 26.500 50 21M9 26.500 50 21M9 26.500 22 69M91 73.500 78 69M9 73.500 22 69M50 97 22 69M50 97 78 69';
function die(n, cls) {
  const t = svg('text', { x: 50, y: 60, 'text-anchor': 'middle', class: 'd-n' }, String(n));
  return { el: svg('svg', { viewBox: '0 0 100 100', class: `d20 ${cls}`, 'aria-hidden': 'true' }, svg('path', { d: HEX, class: 'd-body' }), svg('path', { d: TRI, class: 'd-face' }), svg('path', { d: RIB, class: 'd-rib' }), t), t };
}
export function rollSheet(ui, p, { choices, rewardList }) {
  const r = p.roll, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches || r.settled, dc = r.dc; let landed = quiet;
  const verdict = r.crit === 'high' ? 'A natural 20!' : r.crit === 'low' ? 'A natural 1' : r.ok ? (r.total - dc >= 8 ? 'Easily done' : 'Success') : r.near ? 'So close' : 'Not this time';
  const cancel = () => { if (!landed) return land(); const c = p.choices.find((x) => x.cancel); if (c) ui.choose(c.run); };
  let sheet = null, dice = []; const land = () => { if (landed) return; landed = true; sheet?.el.classList.add('landed'); dice.forEach(({ t }, i) => { t.textContent = r.dice[i]; }); if (!p.open) ui.audio.play(r.ok ? 'discover' : 'creak'); };
  return { kind: 'event', cls: `event narrow rollsheet ${r.ok ? 'good' : 'bad'} ${quiet ? 'landed' : ''}`, icon: p.icon, kicker: `${r.skillName} check`, title: p.title, closable: false, cancel,
    onOpen(s) {
      sheet = s; if (quiet) return; s.el.addEventListener('pointerdown', () => land(), { once: true, capture: true });
      const t0 = performance.now(); let last = 0; const spin = (t) => { if (landed || !s.el.isConnected) return; if (t - t0 > 850) return land(); if (t - last > 60 + (t - t0) * 0.08) { last = t; for (const d of dice) d.t.textContent = 1 + Math.floor(Math.random() * 20); } requestAnimationFrame(spin); }; requestAnimationFrame(spin);
    },
    build() {
      const keep = r.dice.indexOf(r.die); dice = r.dice.map((n, i) => die(landed ? n : 20, i === keep ? 'keep' : 'drop'));
      return { body: [h('div.roll', null, h('div.dice', { class: r.dice.length > 1 ? 'two' : '' }, dice.map((d) => d.el)),
        h('div.sum', null, h('ul', null, h('li', null, h('span', null, 'Die'), h('b.after', null, r.die)), r.parts.map((q) => h('li', { class: q.n < 0 ? 'minus' : '' }, h('span', null, q.label), h('b', null, sign(q.n)))), h('li.total', null, h('span', null, 'Total'), h('b.after', null, r.total))), h('p', null, `${r.word}: needs ${dc}`, r.adv ? h('small', null, `Two dice, the better counts: ${r.adv}`) : null))),
      h('div.after', { 'aria-live': 'polite' }, h('p.verdict', { class: r.ok ? 'ok' : r.near ? 'near' : 'no' }, verdict, r.owed ? h('small', null, 'Fortune owes you one: +1') : null), p.text ? h('p.story', null, p.text) : null, rewardList(p.rewards), choices(ui, p.choices))] };
    } };
}
export const traitSheet = (ui, p) => ({ kind: 'event', cls: 'event good narrow', icon: p.icon, kicker: 'What people say of you', title: p.name, closable: false, cancel: () => ui.choose(p.done), onOpen: () => ui.audio.play('fanfare'),
  build: () => ({ body: [h('p.story', null, `You have chosen this way so often that it has a name. ${p.text}`), h('p.note', null, `${p.bonus}. Choices in this spirit now and then earn Fortune. Choices against it will sit badly with you.`)], foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: () => ui.choose(p.done) }, 'So they do') }) });

const dots = (n, of, cls = '') => h('span.pips', { class: cls, 'aria-hidden': 'true' }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })));
/** rows: from game.captainInfo().skills, or a plain draft. add(id) places a point. */
export function skillBoard(rows, points, add) {
  return h('ul.skills', null, rows.map((s) => h('li', null, icon(s.icon), h('div', null, h('b', null, s.name), h('small', null, s.text), s.parts?.length > 1 ? h('small.parts', null, s.parts.map((q) => `${q.label} ${sign(q.n)}`).join(', ')) : null), dots(s.rank, MAX_RANK), h('b.mod', null, sign(s.total)), points > 0 ? h('button.step', { 'aria-label': `Add a point to ${s.name}`, disabled: s.rank >= MAX_RANK, data: { k: `sk-${s.id}` }, onClick: () => add(s.id) }, icon('plus')) : null)));
}
const skillText = (o) => Object.entries(o).map(([k, n]) => `${SKILLS[k].name} +${n}`).join(', ');
export const pastPicker = (now, pick) => h('div.pasts', { role: 'radiogroup', 'aria-label': 'Your past' }, Object.entries(PASTS).map(([id, p]) => h('button.past', { role: 'radio', 'aria-checked': String(now === id), data: { k: `pa-${id}` }, onClick: () => pick(id) }, h('b', null, p.name), h('span', null, skillText(p.skills), p.fortune ? `, Fortune +${p.fortune}` : ''), now === id ? h('small', null, p.text) : null)));
/** What a new captain would have: used by the form before there is a game. form: { past, points: [ids] } */
export const draftSkills = (form) => SKILL_IDS.map((id) => { const n = (PASTS[form.past]?.skills[id] || 0) + form.points.filter((x) => x === id).length; return { id, ...SKILLS[id], rank: n, total: n }; });

/** For voyages that began before the dice did. */
export function pastSheet(ui) {
  const { game } = ui, st = { past: 'fisher' };
  return { kind: 'event', cls: 'newgame narrow', icon: 'book', kicker: 'New aboard: dice, skills and secrets', title: 'Who were you, before the sea?', closable: false, cancel: () => {},
    build: ({ refresh }) => ({ body: [h('p.note', null, 'Your voyage goes on just as it was. Now what you try is decided by a die and your skill, and what you were still helps you. Your levels have earned you points to place in the journal, under Captain.'), pastPicker(st.past, (id) => { st.past = id; refresh(); })],
      foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: () => { game.setPast(st.past); game.save(); ui.choose(() => ui.openJournal('captain')); } }, 'That was me') }) };
}
/** The captain's page of the journal, above the careers. */
export function captainPage(ui, refresh) {
  const { game } = ui, c = game.captainInfo(), aboard = game.mateInfo().filter((m) => m.met || m.aboard);
  const slider = (t) => h('li', null, h('span', { class: t.trait === t.ends[0].id ? 'on' : '' }, t.ends[0].name), h('span.track', { 'aria-hidden': 'true' }, h('i', { style: { left: `${50 - (t.at / 6) * 50}%` } })), h('span', { class: t.trait === t.ends[1].id ? 'on' : '' }, t.ends[1].name));
  const held = c.tempers.filter((t) => t.trait).map((t) => LEANS[t.trait]);
  return [h('div.fortune', null, icon('coin'), h('div', null, h('b', null, 'Fortune'), h('small', null, 'Each one rolls a failed die again')), dots(c.fortune, c.maxFortune, 'big')),
    c.uneasy ? h('p.callout.uneasy', null, h('b', null, `Uneasy: ${sign(-c.uneasy)} on every roll`), h('span', null, 'You acted against your own nature. A discovery eases it, and so does a night at the tavern.')) : null,
    h('h3', null, 'Skills', h('span.h-note', { class: c.points ? 'hot' : '' }, c.points ? `${c.points} ${c.points === 1 ? 'point' : 'points'} to place` : 'A point for every two levels')), skillBoard(c.skills, c.points, (id) => { game.spendPoint(id); ui.audio.play('page'); refresh(); }),
    h('h3', null, 'Temper'), h('ul.tempers', null, c.tempers.map(slider)), h('p.note', null, held.length ? held.map((t) => `${t.name}: ${SKILLS[t.skill].name} +${t.n}.`).join(' ') : 'Your choices move these. Go far enough one way, and people will have a word for you.'),
    h('h3', null, 'Shipmate', h('span.h-note', null, 'One sails with you')), aboard.length ? h('ul.mates', null, aboard.map((m) => h('li', { class: m.aboard ? 'on' : '' }, portrait(m.person, ui.art), h('div', null, h('b', null, m.name), h('small', null, `${m.skillName} +${m.bonus}. Likes ${LEANS[m.likes].name.toLowerCase()} choices, not ${LEANS[m.dislikes].name.toLowerCase()} ones.`), dots(Math.max(0, m.feels), 5)),
      ui.mode === 'city' ? h('button.btn.small', { 'aria-pressed': String(m.aboard), data: { k: `ma-${m.id}` }, onClick: () => { game.takeMate(m.aboard ? null : m.id); refresh(); } }, m.aboard ? 'Aboard' : 'Take aboard') : m.aboard ? h('span.status', null, icon('check'), 'Aboard') : null))) : h('p.note', null, 'Nobody yet. Four people in London would sail with a captain who has found two sights: Pip, Old Cuttle, Kit Merriweather and Griet van der Zee.'),
    h('h3', null, 'Careers')];
}
export const pastLine = (game) => { const c = game.captainInfo(); return c.pastName; };
/** The sealed pages of the Rutter. */
export function sealedPages(ui, st, refresh, sightPlate) {
  const { game } = ui, list = game.secretPages(), n = list.filter((p) => p.found != null).length;
  return h('section.set.sealed', null, h('h3', null, 'The Sealed Pages', h('span.h-note', null, `${n} of ${list.length}`)), h('p.note', null, 'Barnaby left these glued shut. They are things that a ship can sail straight past. A sharp captain may stumble on one. For the rest, gather clues: old tales in the Library, talk in the tavern, and people you help.'),
    h('ul.seals', null, list.map((p, i) => h('li', { class: p.found != null ? 'found' : p.clues.length ? 'known' : '' }, p.found != null ? sightPlate(p.sight, 0) : h('span.wax', { 'aria-hidden': 'true' }, String(i + 1)), h('div', null, h('b', null, p.name || `Sealed page ${i + 1}`), p.found != null ? (st.secret === p.id ? h('p', null, p.sight.lore) : h('small', null, p.sight.short)) : p.clues.length ? p.clues.map((c) => h('small', null, c)) : h('small', null, 'Nothing is known of it.'),
      p.found != null ? h('button.btn.small', { data: { k: `se-${p.id}` }, onClick: () => { st.secret = st.secret === p.id ? null : p.id; refresh(); } }, st.secret === p.id ? 'Close' : 'Read') : p.track ? h('button.btn.small', { 'aria-pressed': String(game.state.quests.tracked === p.track), data: { k: `se-${p.id}` }, onClick: () => { game.track(game.state.quests.tracked === p.track ? null : p.track); refresh(); } }, game.state.quests.tracked === p.track ? 'Following' : 'Follow') : null)))));
}

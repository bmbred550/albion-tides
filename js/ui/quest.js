/**
 * The notebook of a sealed letter or a long quest: what was written, what has been found, and what is asked.
 * It never says more than the captain has earned: hints come home with the ship, from Dr Bewick, or by thinking (a roll).
 */
import { h, icon, money, pct } from './dom.js';
import { pagePlate } from './plates.js';
import { starRow } from './discovery.js';
import { FIELDS } from '../game/data/fields.js';
import { chips } from './buildings.js';
import { hasDrawing, draw } from '../site/drawings.js';

/** A page of a long quest: a painted one (art slot page-<id>), a drawing, or only words. */
export function notePage(ui, p, big) {
  const url = ui.art?.url?.(`page-${p.id}`), pic = url ? h('img', { src: url, alt: '' }) : hasDrawing(p.draw) ? draw(p.draw, 520, 364) : null;
  return h('figure.notepage', { class: `${big ? 'big' : ''} ${pic ? '' : 'words'}` }, pic, h('figcaption', null, h('b', null, p.name), h('span', null, p.text)));
}
/** The strip of pages in a notebook; one of them can be opened. */
export function pageStrip(ui, pages, st, refresh) {
  const open = pages.find((p) => p.id === st.note);
  return [pages.length ? h('div.notestrip', null, pages.map((p) => h('button', { 'aria-pressed': String(st.note === p.id), data: { k: `np-${p.id}` }, onClick: () => { st.note = st.note === p.id ? null : p.id; ui.audio.play('page'); refresh(); } }, icon(hasDrawing(p.draw) ? 'journal' : 'letter'), p.name))) : null, open ? notePage(ui, open, true) : null];
}
/** Roll for the next hint. odds: from thinkOdds. */
export const thinkButton = (odds, more, run) => (odds ? h('button.choice.quiet.think', { data: { k: 'think' }, onClick: run }, icon('book'), h('span.c-main', null, h('b', null, 'Think it over'), h('small', null, `A hint, if the die is kind. ${more} left`)), h('span.odds.check', null, h('strong', null, pct(odds.p)), h('small', null, `${odds.skillName} ${odds.mod >= 0 ? '+' : ''}${odds.mod}`))) : null);

export function questSheet(ui, id) {
  const { game } = ui, st = { said: null, note: null, pick: false };
  return { kind: 'place', cls: 'notebook', icon: 'letter', kicker: () => (game.seekView(id)?.tale ? 'A long quest' : 'A sealed letter'), title: () => game.seekView(id)?.title || 'The notebook',
    build({ refresh }) {
      const v = game.seekView(id); if (!v) return { body: h('p.empty', null, 'This letter has been answered.'), foot: h('button.btn.wide', { data: { k: 'back' }, onClick: () => ui.choose() }, 'Close') };
      const on = game.state.quests.tracked === id, tell = (r) => { st.said = r; st.pick = false; if (r.ok) { ui.audio.play('discover'); st.note = null; } else ui.audio.play('creak'); refresh(); };
      const foot = h('div.row', null, h('button.btn.grow', { 'aria-pressed': String(on), data: { k: 'follow' }, onClick: () => { game.track(on ? null : id); refresh(); } }, icon('pin'), on ? 'Following' : 'Follow this'), h('button.btn', { data: { k: 'back' }, onClick: () => ui.choose() }, 'Close'));
      const pay = chips([['coin', `${v.reward.gold} crowns`], ['fame', `${v.reward.fame} fame`], [FIELDS[v.field].icon, FIELDS[v.field].name]]);
      if (!v.tale) return { foot, body: [starRow(v.stars, { words: true }), h('blockquote.letterbox', null, h('p', null, v.text), h('footer', null, v.giver)), h('h3', null, 'What the letter gives away', h('span.h-note', null, `${v.hints.length} of ${v.hints.length + v.more}`)), h('ol.hintlist', null, v.hints.map((t) => h('li', null, t))),
        v.more > 0 && !v.ready ? h('p.note', null, 'Another line comes each time you bring the ship home, or ask Dr Bewick in the Library.') : null, h('p.callout.cluebox', null, icon(v.ready ? 'check' : 'spyglass'), h('span', null, v.line)), pay] };
      const now = v.now;
      const act = {
        riddle: () => { const found = game.rutter().filter((e) => e.status === 'found' && e.kind === 'sight'); return [h('h3', null, now.ask), st.pick ? h('ul.pages.small', null, found.map((e) => h('li', null, h('button.plate-btn', { data: { k: `an-${e.id}` }, onClick: () => tell(game.answerRiddle(id, e.id)) }, pagePlate(e.def, e.tier), h('span', null, e.name))))) : h('button.btn.primary.wide', { data: { k: 'pick' }, onClick: () => { st.pick = true; st.said = null; refresh(); } }, icon('journal'), 'Open the Rutter and choose a page')]; },
        name: () => [h('h3', null, now.ask), h('div.choices', null, now.options.map((t, i) => h('button.choice.quiet', { data: { k: `nm-${i}` }, onClick: () => tell(game.answerName(id, i)) }, icon('anchor'), h('span.c-main', null, h('b', null, t)))))],
      }[now.kind];
      const odds = now.kind === 'site' ? null : game.thinkOdds(id);
      return { foot, body: [starRow(v.stars, { words: true }),
        h('ol.trail', { 'aria-label': `Step ${v.step + 1} of ${v.steps.length}` }, v.steps.map((t, i) => h('li', { class: i < v.step ? 'done' : i === v.step ? 'now' : '' , title: i <= v.step ? t : null }))),
        st.said ? h('p.callout.said', { class: st.said.ok ? 'ok' : 'no', role: 'status' }, icon(st.said.ok ? 'check' : 'close'), h('span', null, st.said.text)) : null,
        h('h3.plain.stepname', null, now.title), h('p.story', null, now.text), now.verse ? h('blockquote.verse', null, now.verse.map((l) => h('span', null, l))) : null,
        act ? act() : h('p.callout.cluebox', null, icon('pin'), h('span', null, `${v.line}.`)),
        v.hints.length ? [h('h3', null, 'What you have worked out'), h('ol.hintlist', null, v.hints.map((t) => h('li', null, t)))] : null, thinkButton(odds, v.more, () => ui.choose(() => game.think(id))),
        h('h3', null, 'Your notebook', h('span.h-note', null, 'Tap a page to read it')), pageStrip(ui, v.pages, st, refresh)] };
    } };
}
/** One letter on a board, or one that has to wait. */
export function letterCard(ui, x, take) {
  return x.locked ? h('li.quest.seek.locked', null, h('div.q-top', null, h('b', null, 'A letter that is not for you yet'), icon('lock')), x.need.list.filter((n) => !n.ok).map((n) => h('p.need.no', null, icon(n.icon), n.text)))
    : h('li.quest.seek', { class: x.tale ? 'tale' : '' }, h('div.q-top', null, h('b', null, x.title), money(x.reward.gold)), starRow(x.stars, { words: true }), h('small', null, `${x.tale ? 'A long quest. ' : ''}${x.giver}`), h('p', null, x.text), h('div.q-foot', null, chips([['fame', `${x.reward.fame} fame`], [FIELDS[x.field].icon, FIELDS[x.field].name]]), h('button.btn', { class: x.tale ? 'primary' : '', data: { k: `ls-${x.id}` }, onClick: () => take(x) }, 'Break the seal')));
}

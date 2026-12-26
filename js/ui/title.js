/** Title screen over a painting of London (or the living city, when there is no painting), and the new voyage form. */
import { h, svg, icon, fmt } from './dom.js';
import { drawPortrait } from './portrait.js';
import { avatarForm } from './buildings.js';
import { pastPicker, skillBoard, draftSkills } from './dice.js';
import { DEFAULT_LOOK } from '../game/data/people.js';
import { livesSheet, lifeSheet } from './life.js';
import { HONOURS } from '../game/data/honours.js';

const NAMES = ['Robin Thorne', 'Alex Thorne', 'Francis Thorne', 'Marian Thorne', 'Kit Thorne', 'Bess Thorne', 'Jocelyn Thorne'];
export function createTitle(ui) {
  const { game, bus } = ui, menu = h('nav.title-menu', { 'aria-label': 'Main menu' });
  const rose = svg('svg', { viewBox: '-100 -100 200 200', class: 'title-rose', 'aria-hidden': 'true' });
  for (let i = 0; i < 32; i++) rose.append(svg('line', { x1: 0, y1: 0, x2: 0, y2: -98, transform: `rotate(${i * 11.25})`, class: 'rl' }));
  for (const [r, w, off] of [[52, 7, 22.5], [70, 9, 45], [92, 12, 0]]) for (let i = 0; i < (r === 52 ? 8 : 4); i++) { const a = r === 52 ? off + i * 45 : off + i * 90; rose.append(svg('path', { d: `M0 0L${-w} ${-w * 1.4}L0 ${-r}Z`, transform: `rotate(${a})`, class: 'dark' }), svg('path', { d: `M0 0L${w} ${-w * 1.4}L0 ${-r}Z`, transform: `rotate(${a})`, class: 'light' })); }
  const el = h('div.title', null, h('div.title-card', null, rose, h('h1', null, h('span', null, 'Albion'), h('span', null, 'Tides')), h('p.sub', null, 'London and the seas of England, 1588'), menu));
  // the painting takes its place only once it has loaded, so a missing file leaves the living city in view
  const art = ui.art?.url?.('title-bg');
  if (art) { const img = h('img.title-art', { src: art, alt: '', 'aria-hidden': 'true' }); img.onload = () => { el.prepend(img); el.classList.add('painted'); ui.titlePainted = true; if (globalThis.ResizeObserver) new ResizeObserver(() => el.style.setProperty('--menu', `${menu.offsetHeight}px`)).observe(menu); }; img.onerror = () => console.warn('[art] could not load title-bg'); }
  // the one place that holds the number is package.json; without it the line stays empty
  let version = ''; globalThis.fetch?.('./package.json').then((r) => r.json()).then((p) => { version = `Version ${p.version}`; const e = menu.querySelector('.t-ver'); if (e) e.textContent = version; }).catch(() => {});
  const start = () => {
    const a = { ...DEFAULT_LOOK }, form = { past: 'fisher', points: [], name: '', ship: 'Patient Griselda', sure: !game.hasSave() || !!game.peekSave()?.ended }, sug = NAMES[Math.floor(Math.random() * NAMES.length)];
    ui.open({ kind: 'menu', cls: 'newgame', icon: 'ship', title: 'A new voyage',
      build({ refresh }) {
        const go = () => { ui.closeAll(); game.newGame({ past: form.past, points: form.points, name: form.name.trim() || sug, avatar: a, shipName: form.ship.trim() || undefined }); ui.audio.unlock(); bus.emit('game:start', {}); };
        return { side: h('div.host', null, h('div.portrait.large', null, drawPortrait(a))),
          body: [h('label.field', null, h('span', null, 'Captain\'s name'), h('input', { type: 'text', maxLength: 24, value: form.name, placeholder: sug, autocomplete: 'off', data: { k: 'name' }, onInput: (e) => { form.name = e.target.value; }, onKeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } } })),
            h('label.field', null, h('span', null, 'Ship\'s name'), h('input', { type: 'text', maxLength: 24, value: form.ship, autocomplete: 'off', data: { k: 'ship' }, onInput: (e) => { form.ship = e.target.value; } })),
            h('h3', null, 'Who were you, before the sea?'), pastPicker(form.past, (id) => { form.past = id; refresh(); }),
            h('h3', null, 'Your skills', h('span.h-note', { class: form.points.length < 2 ? 'hot' : '' }, form.points.length < 2 ? `${2 - form.points.length} to place, now or later in the journal` : h('button.linky', { data: { k: 'undo' }, onClick: () => { form.points = []; refresh(); } }, 'Place them again'))), skillBoard(draftSkills(form), 2 - form.points.length, (id) => { form.points.push(id); refresh(); }),
            h('h3', null, 'Your looks'), avatarForm(a, refresh)],
          foot: form.sure ? h('button.btn.primary.wide', { data: { k: 'go' }, onClick: go }, 'Begin') : h('div.sure', null, h('p', null, 'You have a voyage under way. A new one replaces it.'), h('div.row', null, h('button.btn.primary', { data: { k: 'rep' }, onClick: go }, 'Replace it and begin'), h('button.btn', { data: { k: 'keep' }, onClick: () => ui.cancel() }, 'Keep the old one'))) };
      } });
  };
  const item = (label, note, fn, cls = '') => h('button.t-item', { class: cls, onClick: () => { ui.audio.unlock(); fn(); } }, h('b', null, label), note ? h('small', null, note) : null);
  const view = { el, refresh() {
    menu.textContent = ''; const s = game.peekSave(), p = s?.ended ? null : s, past = game.pastLives();
    if (p) menu.append(item('Continue', `${p.name}, ${p.title}. ${p.found} ${p.found === 1 ? 'sight' : 'sights'}, ${fmt(p.gold)} crowns`, () => { if (game.load()) bus.emit('game:start', { resume: true }); else ui.setMode('title'); }, 'main'));
    const heir = s?.ended && s.heirs > 0; if (heir) menu.append(item('Pass on the ship', `${s.name} has died, and somebody has to take the wheel`, () => { if (game.load()) ui.open(lifeSheet(ui, game.state.life.ended)); }, 'main'));
    menu.append(item(s?.ended ? 'A new life' : 'New voyage', null, start, p || heir ? '' : 'main'));
    if (past.length) menu.append(item('Past captains', `${past[0].name}, died aged ${past[0].age}${past.length > 1 ? `, and ${past.length - 1} more` : ''}`, () => ui.open(livesSheet(ui, { onClose: () => view.refresh() }))));
    const ever = Object.keys(game.G.everEarned()).length; if (ever) menu.append(item('Achievements', `${ever} of ${HONOURS.length}`, () => ui.openHonours()));
    try { if (sessionStorage.getItem('albion-new-life')) { sessionStorage.removeItem('albion-new-life'); start(); } } catch { /* blocked */ }
    const T = { blocked: 'This browser will not let the game save. Your voyage lasts until you close the page.', old: 'Your last voyage was made with an older version of the game and cannot go on. Its log is kept in this browser.', unreadable: 'Your saved voyage is damaged and cannot be read. A copy is kept in this browser.' }[game.saveTrouble];
    if (T) menu.prepend(h('p.t-note', { role: 'status' }, T));
    menu.append(h('div.t-row2', null, h('button.t-small', { onClick: () => ui.openSettings() }, icon('settings'), 'Settings'), h('button.t-small', { onClick: () => ui.openHelp() }, icon('help'), 'How to play')), h('p.t-ver', null, version));
  } };
  return view;
}

/** The captain's own sheets: menu, journal, ship, settings, help. */
import { h, icon, fmt, dateText, money } from './dom.js';
import { portrait } from './portrait.js';
import { meter, shipArt, chips } from './buildings.js';
import { rutter } from './rutter.js';
import { learningPage } from './learning.js';
import { CAREERS, PERKS, xpForLevel, MAX_LEVEL } from '../game/data/careers.js';
import { captainPage, pastLine } from './dice.js';
import { GOODS } from '../game/data/goods.js';
import { VILLAINS } from '../game/data/seas.js';
import { SEA_WORD } from '../game/data/ships.js';
import { westPage, southPage, monsoonPage, pacificPage } from './west.js';
import { endLifeTest, rowenLink } from './life.js';

const tabs = (st, refresh, list) => h('div.tabs', { class: list.length > 5 ? 'many' : '', role: 'tablist' }, list.map(([id, t]) => h('button', { role: 'tab', 'aria-selected': String(st.tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; refresh(); } }, t)));

export function menuSheet(ui) {
  const { game } = ui, s = game.state;
  return { kind: 'menu', cls: 'menu narrow', icon: 'menu', kicker: `${dateText(s.day).date} ${dateText(s.day).year}`, title: s.player.name,
    build: () => ({ body: h('div.menu-list', null, [['chart', 'Chart', 'openMap', 'M'], ['book', 'The Albion Rutter', 'openRutter', 'B'], ['journal', 'Captain\'s journal', 'openJournal', 'J'], ['ship', 'Ship and hold', 'openShip', 'I'], ['sun', 'Calendar', 'openCalendar'], ['settings', 'Settings', 'openSettings'], ['help', 'How to play', 'openHelp']].map(([ic, t, fn, key]) => h('button.choice', { data: { k: fn }, onClick: () => ui.choose(() => ui[fn]()) }, icon(ic), h('span.c-main', null, h('b', null, t)), key ? h('span.key', null, key) : null)),
      h('button.choice.quiet', { data: { k: 'save' }, onClick: () => { const ok = game.save(); ui.toast(ok ? 'Saved. The game also saves in every port and when you leave' : 'This browser will not let the game save', ok ? 'good' : 'bad'); } }, icon('check'), h('span.c-main', null, h('b', null, 'Save now')))),
      foot: h('button.btn.primary.wide', { data: { k: 'back' }, onClick: () => ui.choose() }, 'Back to the game') }) };
}

export function journalSheet(ui, tab = 'tasks', more = {}) {
  const { game } = ui, st = { tab, ...more };
  return { kind: 'place', cls: 'journal', icon: 'journal', kicker: game.state.player.title, title: 'Captain\'s Journal',
    build({ refresh }) {
      const s = game.state, story = game.story(), Q = s.quests, leads = game.goalList().filter((g) => !Q.active.some((q) => `area:${q.sight}` === g.track)); game.G.checkDeliver();
      const body = {
        tasks: () => [h('article.storycard', null, h('p.kicker', null, story.step ? `The Albion Rutter, chapter ${story.index + 1} of ${story.total}` : 'The Albion Rutter'), h('h3.plain', null, story.title), h('p', null, story.text), h('div.row', null, Q.tracked ? h('button.btn.small', { data: { k: 'trs' }, onClick: () => { game.track(null); refresh(); } }, 'Follow this') : h('span.status', null, icon('pin'), 'Shown on your map'), ui.mode === 'city' && story.index >= 3 ? h('button.btn.small', { data: { k: 'next' }, onClick: () => ui.choose(() => ui.openNext()) }, 'Where next?') : null)),
          /^(trade|secret):/.test(String(Q.tracked)) ? h('article.storycard', null, h('h3.plain', null, game.objective().title), h('p', null, game.objective().text), h('span.status', null, icon('pin'), 'Shown on your map')) : null,
          h('h3', null, 'Commissions', h('span.h-note', null, `${Q.active.length} of 4`)),
          Q.active.length ? h('ul.quests', null, Q.active.map((q) => h('li.quest', { class: `${q.ready ? 'ready' : ''} ${q.type === 'seek' ? 'seek' : ''}` }, h('div.q-top', null, h('b', null, q.title), money(q.reward.gold)), h('p', null, q.villain ? `${q.text} Last seen near ${({ dover: 'the Narrow Seas', northsea: 'the German Ocean', channel: 'the Channel', bristol: 'the Severn Sea', irish: 'the Irish Sea', north: 'the far north' })[VILLAINS[q.villain].region] || 'Essex'}.` : q.text), h('div.q-foot', null, h('span.status', null, game.questLine(q)), q.type === 'seek' ? h('button.btn.small', { data: { k: `nb-${q.id}` }, onClick: () => ui.openQuest(q.id) }, icon('letter'), 'Open') : null, h('button.btn.small', { 'aria-pressed': String(Q.tracked === q.id), data: { k: `tr-${q.id}` }, onClick: () => { game.track(Q.tracked === q.id ? null : q.id); refresh(); } }, Q.tracked === q.id ? 'Following' : 'Follow this'))))) : h('p.empty', null, 'None. The three guilds in London always have work.'),
          leads.length ? [h('h3', null, 'Leads', h('span.h-note', null, 'Ringed on your chart')), h('ul.quests', null, leads.map((g) => h('li.quest', null, h('div.q-top', null, h('b', null, g.title), money(g.pay)), h('p', null, g.text), h('div.q-foot', null, h('span.status', { class: g.rough > 0 ? 'rough' : '' }, g.rough > 0 ? 'Too rough for this ship' : `About ${g.days} days there and back`), h('button.btn.small', { 'aria-pressed': String(Q.tracked === g.track), data: { k: `tr-${g.track}` }, onClick: () => { game.track(Q.tracked === g.track ? null : g.track); refresh(); } }, Q.tracked === g.track ? 'Following' : 'Follow this')))))] : null],
        sights: () => rutter(ui, st, refresh),
        west: () => westPage(ui, st, refresh),
        south: () => southPage(ui, st, refresh),
        monsoon: () => monsoonPage(ui, st, refresh),
        pacific: () => pacificPage(ui, st, refresh),
        learn: () => learningPage(ui),
        captain: () => [h('div.capt', null, portrait({ id: 'player', name: s.player.name, look: s.player.avatar }, null), h('div', null, h('h3.plain', null, s.player.name), h('p.note', null, `${pastLine(game) ? `${pastLine(game)}. ` : ''}${s.player.title}`), chips([['coin', `${fmt(s.player.gold)} crowns`], ['fame', `${s.player.fame} fame`], ['swords', `${s.flags.wins || 0} fights won`], ['anchor', `${s.flags.voyages || 0} voyages`]]))),
          captainPage(ui, refresh),
          Object.entries(CAREERS).map(([k, c]) => { const l = s.player.lvl[k], x = s.player.xp[k]; return h('section.career', null, h('div.career-top', null, icon(k), h('b', null, `${c.name} level ${l}`), h('small', null, l < MAX_LEVEL ? `${x - xpForLevel(l)} / ${xpForLevel(l + 1) - xpForLevel(l)}` : 'Mastered')), h('em.xpbar', null, h('i', { style: { width: `${l < MAX_LEVEL ? ((x - xpForLevel(l)) / (xpForLevel(l + 1) - xpForLevel(l))) * 100 : 100}%` } })),
            h('ul.perks', null, PERKS[k].slice(2, Math.min(MAX_LEVEL + 1, l + 2)).map((p, i) => h('li', { class: i + 2 <= l ? '' : 'next' }, h('b', null, `${i + 2}. ${p.name}`), h('small', null, p.text))))); })],
        log: () => (s.log.length ? h('ol.log', null, s.log.map((l) => h('li', null, h('small', null, dateText(l.day).date), h('span', null, l.text)))) : h('p.empty', null, 'Nothing has happened yet. Go and fix that.')),
      };
      return { body: [tabs(st, refresh, [['tasks', 'Tasks'], ['sights', 'Rutter'], ...(game.westInfo() ? [['west', 'West']] : []), ...(game.southInfo() ? [['south', 'Africa']] : []), ...(game.monsoonInfo() ? [['monsoon', 'Asia']] : []), ...(game.pacificInfo() ? [['pacific', 'Pacific']] : []), ['learn', 'Studies'], ['captain', game.state.captain.points ? 'Captain \u25cf' : 'Captain'], ['log', 'Log']]), body[(st.tab === 'west' && !game.westInfo()) || (st.tab === 'south' && !game.southInfo()) || (st.tab === 'monsoon' && !game.monsoonInfo()) || (st.tab === 'pacific' && !game.pacificInfo()) ? 'tasks' : st.tab]()] };
    } };
}

export function shipSheet(ui) {
  const { game } = ui, st = {};
  return { kind: 'place', cls: 'ship', icon: 'ship', kicker: game.shipStats().className, title: game.state.ship.name,
    build({ refresh }) {
      const s = game.state, sh = s.ship, stat = game.shipStats(), d = game.supplyDays();
      return { body: [h('div.shipcard', null, shipArt(stat.classId), h('div', null, meter('Hull', sh.hull, stat.maxHull), meter('Canvas', sh.sails * 100, 100), meter('Morale', sh.morale, 100), meter('Rested', 100 - sh.fatigue, 100))),
        h('div.specs', null, [['Stands', SEA_WORD[Math.min(5, Math.floor(game.G.seaRank()))]], ['Speed', stat.speed.toFixed(1)], ['Guns', stat.cannons], ['Crew', `${sh.crew} / ${stat.crewMax}`], ['Food', `${Math.floor(d.food)} days`], ['Water', `${Math.floor(d.water)} days`]].map(([a, b]) => h('span', null, h('small', null, a), String(b)))),
        h('h3', null, 'The hold', h('span.h-note', null, `${game.cargoUsed()} of ${stat.cargo} used`)),
        sh.cargo.length ? h('ul.goods', null, sh.cargo.map((c) => h('li.good', null, h('div.good-head', null, h('span.gicon', null, icon(GOODS[c.id].icon)), h('span.gname', null, h('b', null, `${c.qty} ${GOODS[c.id].name}`), h('small', null, c.cost ? `Cost ${Math.round(c.cost)} each` : 'Cost nothing')), ui.mode === 'sea' ? (st.dump === c.id ? h('button.btn.small.primary', { data: { k: `dy-${c.id}` }, onClick: () => { game.dumpCargo(c.id, 1e9); st.dump = null; refresh(); } }, 'Over the side') : h('button.btn.small', { data: { k: `d-${c.id}` }, onClick: () => { st.dump = c.id; refresh(); } }, 'Dump')) : null)))) : h('p.empty', null, 'Nothing but supplies and a faint smell of herring.')] };
    } };
}

export function settingsSheet(ui) {
  const { game } = ui, st = {};
  return { kind: 'menu', cls: 'settings narrow', icon: 'settings', title: 'Settings',
    build({ refresh }) {
      const v = game.state.settings;
      const slider = (k, label) => { const o = h('b', null, `${Math.round((v[k] ?? 0.6) * 100)}%`); return h('label.setting', null, h('span', null, label), h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round((v[k] ?? 0.6) * 100), data: { k }, style: { '--p': `${(v[k] ?? 0.6) * 100}%` }, onInput: (e) => { game.setSetting(k, +e.target.value / 100); e.target.style.setProperty('--p', `${e.target.value}%`); o.textContent = `${e.target.value}%`; ui.audio.setVolume(); } }), o); };
      const seg = (k, label, list, note) => h('div.setting.seg', null, h('span', null, label), h('div.opts', null, h('div', null, list.map(([x, t]) => h('button', { 'aria-pressed': String((v[k] ?? list[0][0]) === x), data: { k: `${k}${x}` }, onClick: () => { game.setSetting(k, x); if (k === 'quality') st.reload = true; ui.audio.setVolume(); refresh(); } }, t)))), note ? h('small', null, note) : null);
      return { body: [seg('mute', 'Sound', [[false, 'On'], [true, 'Off']]), slider('sound', 'Sea and effects'), slider('music', 'Music'),
        seg('quality', 'Picture', [['auto', 'Auto'], ['low', 'Low'], ['high', 'High']], 'Applies the next time the game loads.'),
        st.reload ? h('button.btn', { data: { k: 'rl' }, onClick: () => { if (ui.mode !== 'title') game.save(); location.reload(); } }, 'Reload now') : null,
        seg('hints', 'Tips', [[true, 'On'], [false, 'Off']]),
        game.hasSave() ? h('div.danger', null, st.sure ? [h('p', null, 'This deletes your captain and everything they have found. It cannot be undone.'), h('div.row', null, h('button.btn.primary', { data: { k: 'yes' }, onClick: () => { game.deleteSave(); ui.erase(); } }, 'Delete my voyage'), h('button.btn', { data: { k: 'no' }, onClick: () => { st.sure = false; refresh(); } }, 'Keep it'))] : h('button.btn', { data: { k: 'del' }, onClick: () => { st.sure = true; refresh(); } }, 'Delete saved voyage')) : null, endLifeTest(ui, st, refresh), rowenLink(ui)] };
    } };
}

export function helpSheet(ui) {
  const touch = ui.input.isTouch, row = (a, b) => h('li', null, h('b', null, a), h('span', null, b));
  return { kind: 'menu', cls: 'help', icon: 'help', title: 'How to play', build: () => ({ body: [
    h('p.story', null, 'Take a commission in London, stock the ship, sail out, and come home with goods, notes and stories. The red marker always shows the goal you follow. Change it in the journal, or on the quay when you come home.'),
    h('h3', null, touch ? 'Touch controls' : 'Keys'),
    h('ul.keys', null, touch ? [row('Lower left', 'Drag to walk or steer'), row('Anywhere else', 'Drag to look, pinch to zoom'), row('Bottom button', 'Talk, enter, hail, land, board'), row('Sail buttons', 'More or less canvas'), row('Spyglass', 'Spy a sight when you are near'), row('Cannon', 'Fire the side that faces the enemy')]
      : [row('W A S D', 'Walk. At sea, A and D steer'), row('Shift', 'Run'), row('E', 'Talk, enter, hail, land, board'), row('R and Q', 'More sail, less sail'), row('F', 'Spyglass'), row('Space', 'Fire the broadside that bears'), row('Mouse', 'Drag to look, wheel to zoom'), row('M, J, I', 'Chart, journal, ship'), row('Esc', 'Menu, or close a sheet')]),
    h('h3', null, 'Dice, skills and knowledge'), h('ul.tips', null, ['Risky choices are settled by one twenty-sided die plus your skill. What you have studied, your tools, your ship and your shipmate add to it. You see the chance before you choose.', 'Fortune rolls a failed die again. Discoveries, natural 1s and staying in character earn it, and you never leave London with less than two.', 'After two failures in a row the next roll gets +3. A failure costs you something, but it never ends an adventure.', 'Your choices give you a temper, such as Bold or Kind. It helps you, and it does not like to be crossed.', 'Some things cannot be seen by everybody. They need the right season, hour and weather, and a sharp eye or good clues.', 'What you know decides what you see. If you do not know what you have found, draw it anyway: learn more, and the page will make sense later.', 'Some pages belong together. When you understand them well enough, they lead to something that nobody else is looking for.', 'One shipmate from London can sail with you, lend a skill, and have opinions.'].map((t) => h('li', null, t))),
    h('h3', null, 'At sea'), h('ul.tips', null, ['The pale blue arrow on the compass ring is the wind. The rim turns gold at her best speed, across the wind. Straight into it is slowest.', 'Half sail turns faster and steadies your aim. Full sail in a strong wind wears the canvas.', 'A ring on the chart holds a sight somewhere inside it. Use the spyglass there: the lookout says warmer or colder.', 'Open the chart, tap any place and choose Sail here: the helmsman takes you there, and you can take the wheel at any time. Tap London to come home. A pilot does that at once for a fee.', 'Whales, birds and flowers keep their seasons, and nobody will tell you which. Listen in the tavern, look about you, and write it down. For another season, take lodgings there.', 'Small ships suffer in the Irish Sea and the north. A bigger ship, or oak doubling, stands rougher water.', 'Merchants sell cheaply what London buys dearly. Haggle once with each.', 'Fresh food from a cove keeps scurvy away. Water ashore is free.', 'Cripple a pirate, come alongside and board. A captured ship pays twice what a sunk one does.', 'If you lose a fight you are towed home and lose some gold and cargo, but never your ship.', 'You can die, and then the story of your life is written. Wounds and sickness take your health, and it comes back slowly. At nothing you roll a die: three good rolls before three bad ones, and you live, with a scar.', 'Time is part of the price. The ship lies in dock after every voyage, a season ashore takes three months, and you grow older. Years make you wiser, and later slower.', 'Fresh food, dry clothes, a rested crew and a short voyage keep sickness away. Ask at St Paul\'s for the sisters of St Bartholomew\'s, who nurse you for three crowns a day.'].map((t) => h('li', null, t)))] }) };
}

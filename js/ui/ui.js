/**
 * The whole interface: title screen, HUD, sheets (panels), toasts, hints.
 * Sheets pause the game. Panels sent on the bus wait in a queue behind an open event,
 * or stack on top of a building.
 */
import { honoursSheet } from './honours.js';
import { careersSheet } from './careers.js';
import { h, icon } from './dom.js';
import { createHud } from './hud.js';
import { createTitle } from './title.js';
import { createAudio } from './audio.js';
import { chartSheet, townSheet } from './chart.js';
import { calendarSheet } from './almanac.js';
import { skySheet } from './skychart.js';
import { panelSheet } from './panels.js';
import { usePictures } from './plates.js';
import { questSheet } from './quest.js';
import { createSiteUi } from './site.js';
import { pastSheet } from './dice.js';
import { buildingSheet } from './buildings.js';
import { menuSheet, journalSheet, rutterSheet, partySheet, shipSheet, settingsSheet, helpSheet } from './captain.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,600;0,700;1,400&family=IM+Fell+English+SC&family=IM+Fell+English:ital@0;1&display=swap';

const GUARD = 350, idOf = (b) => b.dataset.g || b.dataset.k || b.textContent;

export function createUI({ bus, game, input, art, ctx }) {
  const root = document.getElementById('ui');
  root.textContent = ''; usePictures(art);
  if (!document.querySelector('link[data-fonts]')) document.head.append(h('link', { rel: 'stylesheet', href: FONTS, data: { fonts: '1' } }));
  document.body.classList.toggle('touch', !!input.isTouch);

  const queue = [], stack = [];
  const layer = h('div.sheets'), toasts = h('div.toasts', { role: 'status', 'aria-live': 'polite' }), hintBox = h('div.hint', { hidden: true }), spotName = h('div.spotname', { hidden: true, role: 'status' });
  let mode = 'title', lastFocus = null, resumed = false, away = false;

  const ui = {
    ctx, game, input, art, bus,
    /** The world waits while a sheet is open. Only behind the sea chart, open alone, the ship sails on (spec.sails). */
    get paused() { return stack.length > 1 || (stack.length === 1 && !(mode === 'sea' && stack[0].spec.sails)); },
    get covered() { return stack.length > 0; },
    get mode() { return mode; },
    get info() { return hud.info; },
  };
  const audio = ui.audio = createAudio({ bus, game });
  const hud = createHud(ui);
  const title = createTitle(ui), site = createSiteUi(ui);
  root.append(hud.el, site.el, hintBox, title.el, spotName, layer, toasts);

  // ---- sheets --------------------------------------------------------------
  /** spec: { kind, title, kicker, icon, host, cls, closable, cancel(), build(api) -> { side?, body, foot? } } */
  ui.open = (spec) => {
    if (!stack.length) { lastFocus = document.activeElement; shelve(); }
    input.clear(); endSpot();
    const s = { spec, notes: h('div.notes', { role: 'status', 'aria-live': 'polite', hidden: true }), keys: new Set() }; stack.push(s);
    s.el = h('section.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': (typeof spec.title === 'function' ? spec.title() : spec.title) || 'Panel', tabindex: '-1', class: typeof spec.cls === 'function' ? spec.cls() : spec.cls || '' });
    s.wrap = h('div.sheet-wrap', { class: spec.wrap || '' }, s.el);
    if (spec.closable !== false) s.wrap.addEventListener('pointerdown', (e) => { if (e.target === s.wrap && performance.now() - s.t > 350) ui.cancel(); });
    s.el.addEventListener('click', (e) => { // a double tap must not fall through to whatever has just appeared
      const b = e.target.closest?.('button'); if (b && performance.now() - s.swap < GUARD && !s.keys.has(idOf(b))) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    s.t = performance.now();
    layer.append(s.wrap);
    s.refresh = () => {
      const active = document.activeElement, key = s.el.contains(active) ? active.dataset.k : null, old = s.el.querySelector('.sheet-body'), top = old?.scrollTop || 0;
      s.keys = s.el.isConnected && !s.fresh ? new Set([...s.el.querySelectorAll('button')].map(idOf)) : new Set(); s.fresh = false; s.swap = performance.now();
      s.el.textContent = '';
      const parts = spec.build({ refresh: s.refresh, close: ui.close });
      const purse = spec.purse ? h('div.purse', { 'aria-label': 'Your gold' }, icon('coin'), Math.round(game.state.player.gold).toLocaleString('en-GB')) : null;
      if (spec.title || spec.closable !== false) s.el.append(h('header.sheet-head', null,
        spec.icon ? h('div.seal', null, icon(spec.icon)) : null,
        h('div.head-text', null, spec.kicker ? h('p.kicker', null, typeof spec.kicker === 'function' ? spec.kicker() : spec.kicker) : null, h('h2', null, (typeof spec.title === 'function' ? spec.title() : spec.title) || '')),
        purse,
        spec.closable !== false ? h('button.x', { 'aria-label': 'Close', onClick: ui.cancel, data: { k: 'x' } }, icon('close')) : null));
      if (typeof spec.cls === 'function') s.el.className = `sheet ${spec.cls()}`;
      const body = h('div.sheet-body', null, parts.body);
      s.el.append(parts.side ? h('div.sheet-cols', null, h('aside.sheet-side', null, parts.side), body) : body);
      s.el.append(s.notes);
      if (parts.foot) s.el.append(h('footer.sheet-foot', null, parts.foot));
      body.scrollTop = top;
      const to = key && s.el.querySelector(`[data-k="${key}"]`);
      if (to && !to.disabled) to.focus({ preventScroll: true }); else s.el.focus({ preventScroll: true });
    };
    s.refresh();
    spec.onOpen?.(s);
    audio.play('page');
    hud.setHidden(mode === 'title');
    return s;
  };
  ui.top = () => stack[stack.length - 1];
  ui.close = () => {
    const s = stack.pop(); if (!s) return;
    s.spec.onClose?.();
    s.wrap.remove(); const now = performance.now(), left = [...s.notes.children].filter((n) => now - n.at < 1500).map((n) => ({ text: n.textContent, kind: n.className.replace('t-', '') }));
    if (stack.length) { const t = stack[stack.length - 1]; t.fresh = true; t.refresh(); }
    else { unshelve(); input.clear(); if (lastFocus?.isConnected && lastFocus !== document.body && mode === 'title') lastFocus.focus({ preventScroll: true }); else document.activeElement?.blur?.(); }
    for (const n of left) ui.toast(n.text, n.kind); // said a moment ago, so it is said again where it can be read
  };
  ui.closeAll = () => { while (stack.length) ui.close(); };
  const later = (p) => mode === 'site' && p.type === 'link'; // two pages that belong together can wait until one is out of the ground
  const pump = () => { // the find itself first, then what it leads to
    const top = stack[stack.length - 1], n = queue.findIndex((p) => p.type !== 'link'), i = n >= 0 ? n : mode === 'site' ? -1 : queue.length - 1; if (!away && i >= 0 && (!top || (top.spec.kind === 'place' && queue[i].type !== 'building'))) ui.show(queue.splice(i, 1)[0]); };
  /** Leaves the port. Sheets close first; panels raised by the departure wait for the open sea. */
  ui.castOff = () => {
    const why = game.whyNot(); if (why.length) return { ok: false, reasons: why };
    ui.closeAll(); away = true; const r = game.departPort();
    if (!r.ok) { away = false; pump(); return r; }
    bus.emit('sail'); return r;
  };
  bus.on('dock', () => { if (ui.top()?.spec.sails) ui.closeAll(); });   // she came in while the captain was reading the chart
  bus.on('west', (tab) => ui.openJournal(tab || 'west'));
  bus.on('castoff', () => { const r = ui.castOff(); if (!r.ok) r.reasons?.forEach((t) => ui.toast(t, 'bad')); });
  // Into a place to solve and out of it: what there is to say waits until the ship, or the place, can be seen.
  for (const e of ['site:enter', 'site:leave']) bus.on(e, () => { ui.closeAll(); away = true; for (const t of [...live]) drop(t, true); });
  /** Esc, back and the close button. */
  ui.cancel = () => {
    const s = stack[stack.length - 1]; if (!s) return;
    if (s.spec.cancel) return s.spec.cancel();
    if (s.spec.closable === false) return;
    ui.close(); pump();
  };
  /** Closes the open sheet, runs the action, then shows whatever is waiting. */
  ui.choose = (fn) => { ui.close(); fn?.(); pump(); };
  ui.show = (p) => {
    const spec = p.type === 'building' ? buildingSheet(ui, p.id) : panelSheet(ui, p);
    if (spec) ui.open(spec); else pump();
  };
  bus.on('panel', (p) => {
    if (p.type === 'life') { queue.length = 0; ui.closeAll(); away = false; ui.show(p); return; }   // nothing comes after the last page
    if (game.state.life.ended || banner(p)) return;
    const top = stack[stack.length - 1];
    if (away || later(p) || top && (top.spec.kind !== 'place' || p.type === 'building')) queue.push(p); else ui.show(p);
  });
  layer.addEventListener('keydown', (e) => {
    const s = stack[stack.length - 1]; if (!s) return;
    if (e.key === 'Escape' && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.stopPropagation(); return ui.cancel(); }
    const go = e.key === 'Enter' || e.key.toLowerCase() === 'e' || e.key === ' ' || /^[1-9]$/.test(e.key), typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (go && !typing) { e.stopPropagation(); if (e.repeat && !e.target.classList?.contains('step')) { e.preventDefault(); return; } } // the key belongs to the sheet, not to the world behind it
    if (e.target === s.el && !e.repeat) { // keyboard: Enter or E goes on, 1-9 picks a choice
      const list = [...s.el.querySelectorAll('.choice')], n = +e.key;
      const b = n >= 1 ? list[n - 1] : e.key === 'Enter' || e.key.toLowerCase() === 'e' ? (list.length === 1 ? list[0] : s.spec.kind !== 'place' && !list.length ? s.el.querySelector('.sheet-foot .btn.primary') : null) : null;
      if (b && !b.disabled && performance.now() - s.swap > 250) { e.preventDefault(); s.swap = 0; b.click(); return; }
    }
    if (e.key !== 'Tab') return;
    const f = [...s.el.querySelectorAll('button:not(:disabled),input,select,textarea,[tabindex="0"]')].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  // ---- toasts and hints ------------------------------------------------------
  const TOAST_ICON = { good: 'check', bad: 'close', battle: 'swords', place: 'chart', info: 'quest' };
  // Over the world: two at most on a phone, and the rest wait their turn. Over a sheet: a strip inside it, so that nothing is covered or lost.
  const waiting = [], live = new Set(), small = matchMedia('(max-width: 640px), (max-height: 500px)');
  const face = (t) => t.big ? h('button.toast.banner', { class: `t-${t.kind} ${t.honour ? 'honour' : ''}`, data: { text: t.text }, onClick: () => drop(t, true) }, h('span.seal', null, icon(t.icon)), h('span.b-text', null, h('small', null, t.kicker), h('b', null, t.title), h('span', null, t.text)))
    : h('div.toast', { class: `t-${t.kind}`, data: { text: t.text } }, icon(TOAST_ICON[t.kind] || 'quest'), h('span', null, t.text));
  const drop = (t, now) => { if (!live.delete(t)) return; clearTimeout(t.timer); const el = t.el; if (now) el.remove(); else { el.classList.add('out'); setTimeout(() => el.remove(), 350); } serve(); };
  function serve() {
    while (waiting.length && !stack.length && !away && live.size < (small.matches ? 2 : 3) && !(waiting[0].big && [...live].some((t) => t.big))) {
      const t = waiting.shift(); t.at = performance.now(); t.el = face(t); live.add(t); toasts.append(t.el); if (t.sfx) audio.play(t.sfx);
      t.timer = setTimeout(() => drop(t), t.big ? 5200 + t.text.length * 30 : Math.max(2800, 1500 + t.text.length * 55));
    }
    document.body.classList.toggle('has-toasts', live.size > 0);
  }
  /** A sheet opens: what has hardly been read comes back when it closes. */
  function shelve() { for (const t of [...live].reverse()) { live.delete(t); clearTimeout(t.timer); t.el.remove(); if (performance.now() - t.at < 1600 || t.big) waiting.unshift(t); } document.body.classList.remove('has-toasts'); }
  function unshelve() { setTimeout(serve, 0); }
  ui.toast = (text, kind = 'info') => {
    const top = stack[stack.length - 1];
    if (top && !away) {
      const n = h('p', { class: `t-${kind}` }, icon(TOAST_ICON[kind] || 'quest'), h('span', null, text)); for (const o of [...top.notes.children]) if (o.textContent === n.textContent) o.remove();
      n.at = performance.now(); top.notes.append(n); while (top.notes.children.length > 2) top.notes.firstChild.remove(); top.notes.hidden = false;
      if (top.spec.kind === 'place' || top.spec.kind === 'barter') setTimeout(() => { n.remove(); if (!top.notes.children.length) top.notes.hidden = true; }, 5000);
      return;
    }
    for (const t of live) if (t.text === text) drop(t, true);
    if (!waiting.some((t) => t.text === text)) waiting.push({ text, kind }); while (waiting.length > 5) { const i = waiting.findIndex((t) => !t.honour); if (i < 0) break; waiting.splice(i, 1); }
    serve();
  };
  // An honour never stops the ship: it waits its turn, and shows itself over the open world.
  bus.on('honour', ({ list }) => {
    const one = (x) => ({ icon: x.icon, kicker: `Achievement: ${x.name}`, title: x.title, text: 'An honour for the last page. It is yours to wear.' }), many = { icon: 'fame', kicker: 'Achievements', title: `${list.length} honours`, text: 'The journal has the list, under Captain.' };
    for (const t of list.length > 2 ? [many] : list.map(one)) waiting.push({ ...t, kind: 'banner', big: true, honour: true, sfx: 'fanfare' }); serve();
  });
  bus.on('toast', ({ text, kind }) => ui.toast(text, kind));
  /** News that does not need to stop the ship: new levels, and sights found soon after the last one. */
  function banner(p) {
    let t = null;
    if (p.type === 'levelup') t = { icon: p.career, kicker: `${{ adventure: 'Adventure', trade: 'Trade', battle: 'Battle' }[p.career]} level ${p.level}`, title: p.perk.name, text: `${p.perk.text}${p.point ? ' And a skill point to place, in the journal under Captain.' : ''}` };
    if (p.type === 'discovery' && p.quick && !p.set?.done) t = { icon: 'sight', kicker: 'Drawn in your Rutter', title: p.page.name, text: `Fame +${p.reward.fame}, ${p.reward.report} crowns due.${p.lead?.fresh ? ' ' + p.lead.text : p.set ? ` ${p.set.name}: ${p.set.got} of ${p.set.of}.` : ''}`, then: p.done };
    if (!t) return false;
    waiting.push({ ...t, kind: 'banner', big: true, sfx: 'fanfare' }); serve(); t.then?.(); return true;
  }
  // The name of a sight, over the view, while the spyglass is on it.
  let spotTimer = 0;
  const endSpot = () => { clearTimeout(spotTimer); spotName.hidden = true; document.body.classList.remove('spotting'); };
  bus.on('spotting', ({ id, name, seconds = 2.5 } = {}) => {
    const x = name ? null : game.sights.find((s) => s.id === id); spotName.textContent = ''; spotName.append(h('span', null, name || x?.name || ''), h('i', { 'aria-hidden': 'true' })); spotName.style.setProperty('--t', `${seconds}s`);
    spotName.hidden = false; document.body.classList.add('spotting'); clearTimeout(spotTimer); spotTimer = setTimeout(endSpot, seconds * 1000 + 700);
  });
  bus.on('game:start', ({ resume } = {}) => { resumed = !!resume; });
  let hintId = null, hintTimer = 0;
  ui.hint = (id, text) => {
    const f = game.state.flags; if (hintId || f.hints?.[id] || game.state.settings.hints === false) return false;
    hintId = id; hintBox.hidden = false; hintBox.textContent = '';
    hintBox.append(h('p', null, text), h('button', { 'aria-label': 'Dismiss this tip', onClick: () => ui.endHint(id) }, icon('check')));
    clearTimeout(hintTimer); hintTimer = setTimeout(() => { if (hintId === id && !stack.length) ui.endHint(id); }, 15000);
    return true;
  };
  ui.endHint = (id) => { if (hintId !== id) return; (game.state.flags.hints ||= {})[id] = 1; hintId = null; hintBox.hidden = true; };
  ui.hintOpen = () => hintId;

  // ---- contract --------------------------------------------------------------
  ui.setMode = (m) => {
    mode = m; document.body.dataset.mode = m; root.dataset.mode = m;
    title.el.hidden = m !== 'title'; hud.setMode(m); site.show(m === 'site');
    if (hintId) { hintId = null; hintBox.hidden = true; }
    if (m === 'title') title.refresh(); else { away = false; endSpot(); if (!game.state.captain.past) ui.open(pastSheet(ui)); if (resumed) { resumed = false; game.resume(); } pump(); serve(); }
    audio.setMode(m);
    if (m === 'city') setTimeout(() => { if (mode === 'city') game.startStory(); }, 350);
  };
  ui.setPrompt = (p) => hud.setPrompt(p);
  ui.updateHud = (dt, info) => {
    if (input.pressed('menu')) { if (stack.length) ui.cancel(); else if (mode !== 'title') ui.openMenu(); }
    if (mode !== 'title' && !stack.length) {
      if (input.pressed('map')) ui.openMap();
      else if (input.pressed('journal')) ui.openJournal();
      else if (input.pressed('book')) ui.openRutter();
      else if (input.pressed('inventory')) ui.openShip();
    }
    if (info?.site) site.update(dt, info.site); else if (info && mode !== 'title') hud.update(dt, info);
    if (stack.length === 1 && info && !ui.paused) stack[0].spec.sails(info);
    audio.update(dt, info, mode, stack.length > 0);
  };
  ui.openMap = (o) => ui.open(chartSheet(ui, o));
  /** The corner map, opened: the streets in London, the waters round the ship at sea. */
  ui.openTown = () => ui.open(townSheet(ui));
  ui.openHere = () => (mode === 'city' && ui.info?.mapImage ? ui.openTown() : ui.open(chartSheet(ui, { local: mode === 'sea' })));
  ui.openCalendar = () => ui.open(calendarSheet(ui));
  ui.openSky = () => ui.open(skySheet(ui));
  // The Rutter and the Party have sheets of their own; old journal-tab names land there.
  ui.openJournal = (tab, more) => (tab === 'sights' ? ui.openRutter(more?.cat) : tab === 'party' || tab === 'standing' ? ui.openParty(tab, more) : ui.open(journalSheet(ui, tab, more)));
  ui.openRutter = (cat) => ui.open(rutterSheet(ui, cat));
  ui.openParty = (tab, more) => ui.open(partySheet(ui, tab, more));
  /** The notebook of a sealed letter or a long quest. */
  ui.openQuest = (id) => ui.open(questSheet(ui, id));
  bus.on('open', ({ sheet, id, tab }) => { if (sheet === 'quest') ui.openQuest(id); if (sheet === 'standing') ui.openParty('standing', { part: id }); if (sheet === 'careers') ui.openCareers({ tab }); });
  /** The professions. at: papers can be signed here. */
  ui.openCareers = (o) => ui.open(careersSheet(ui, o));
  /** The achievements. With no captain at sea: those that any captain in this browser has earned. */
  ui.openHonours = () => { if (ui.mode !== 'title' && !game.state.life.ended) game.save(); ui.open(honoursSheet(ui)); };   // a save looks first: nothing in the list is ever full and not earned
  ui.openNext = () => ui.show({ type: 'next' });
  ui.openMenu = () => ui.open(menuSheet(ui));
  ui.openShip = () => ui.open(shipSheet(ui));
  ui.openSettings = () => ui.open(settingsSheet(ui));
  /** After the save is deleted: a fresh page is the simplest honest title screen. */
  ui.erase = () => { location.reload(); };
  ui.openHelp = () => ui.open(helpSheet(ui));

  bus.on('hurt', ({ n }) => { if (!n) return; hud.flash.style.opacity = 0.75; setTimeout(() => { hud.flash.style.opacity = 0; }, 320); audio.play('hit'); });
  bus.on('shake', (a) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const f = hud.flash; f.style.opacity = Math.min(0.5, 0.15 + a * 0.4); setTimeout(() => { f.style.opacity = 0; }, 90); });
  return ui;
}

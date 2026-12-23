/**
 * The whole interface: title screen, HUD, sheets (panels), toasts, hints.
 * Sheets pause the game. Panels sent on the bus wait in a queue behind an open event,
 * or stack on top of a building.
 */
import { h, icon } from './dom.js';
import { createHud } from './hud.js';
import { createTitle } from './title.js';
import { createAudio } from './audio.js';
import { chartSheet } from './chart.js';
import { panelSheet } from './panels.js';
import { buildingSheet } from './buildings.js';
import { menuSheet, journalSheet, shipSheet, settingsSheet, helpSheet } from './captain.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,600;0,700;1,400&family=IM+Fell+English+SC&family=IM+Fell+English:ital@0;1&display=swap';

export function createUI({ bus, game, input, art, ctx }) {
  const root = document.getElementById('ui');
  root.textContent = '';
  if (!document.querySelector('link[data-fonts]')) document.head.append(h('link', { rel: 'stylesheet', href: FONTS, data: { fonts: '1' } }));
  document.body.classList.toggle('touch', !!input.isTouch);

  const queue = [], stack = [];
  const layer = h('div.sheets'), toasts = h('div.toasts', { role: 'status', 'aria-live': 'polite' }), hintBox = h('div.hint', { hidden: true });
  let mode = 'title', lastFocus = null;

  const ui = {
    ctx, game, input, art, bus,
    get paused() { return stack.length > 0; },
    get mode() { return mode; },
    get info() { return hud.info; },
  };
  const audio = ui.audio = createAudio({ bus, game });
  const hud = createHud(ui);
  const title = createTitle(ui);
  root.append(hud.el, hintBox, title.el, layer, toasts);

  // ---- sheets --------------------------------------------------------------
  /** spec: { kind, title, kicker, icon, host, cls, closable, cancel(), build(api) -> { side?, body, foot? } } */
  ui.open = (spec) => {
    if (!stack.length) { lastFocus = document.activeElement; toasts.textContent = ''; }
    input.clear();
    const s = { spec }; stack.push(s);
    s.el = h('section.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': spec.title || 'Panel', tabindex: '-1', class: spec.cls || '' });
    s.wrap = h('div.sheet-wrap', { class: spec.wrap || '' }, s.el);
    if (spec.closable !== false) s.wrap.addEventListener('pointerdown', (e) => { if (e.target === s.wrap && performance.now() - s.t > 350) ui.cancel(); });
    s.t = performance.now();
    layer.append(s.wrap);
    s.refresh = () => {
      const active = document.activeElement, key = s.el.contains(active) ? active.dataset.k : null, old = s.el.querySelector('.sheet-body'), top = old?.scrollTop || 0;
      s.el.textContent = '';
      const parts = spec.build({ refresh: s.refresh, close: ui.close });
      const purse = spec.purse ? h('div.purse', { 'aria-label': 'Your gold' }, icon('coin'), Math.round(game.state.player.gold).toLocaleString('en-GB')) : null;
      if (spec.title || spec.closable !== false) s.el.append(h('header.sheet-head', null,
        spec.icon ? h('div.seal', null, icon(spec.icon)) : null,
        h('div.head-text', null, spec.kicker ? h('p.kicker', null, spec.kicker) : null, h('h2', null, spec.title || '')),
        purse,
        spec.closable !== false ? h('button.x', { 'aria-label': 'Close', onClick: ui.cancel, data: { k: 'x' } }, icon('close')) : null));
      const body = h('div.sheet-body', null, parts.body);
      s.el.append(parts.side ? h('div.sheet-cols', null, h('aside.sheet-side', null, parts.side), body) : body);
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
    s.wrap.remove();
    if (stack.length) stack[stack.length - 1].refresh();
    else { input.clear(); if (lastFocus?.isConnected && lastFocus !== document.body && mode === 'title') lastFocus.focus({ preventScroll: true }); else document.activeElement?.blur?.(); }
  };
  ui.closeAll = () => { while (stack.length) ui.close(); };
  const pump = () => { const top = stack[stack.length - 1]; if (queue.length && (!top || (top.spec.kind === 'place' && queue[0].type !== 'building'))) ui.show(queue.shift()); };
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
    const top = stack[stack.length - 1];
    if (top && (top.spec.kind !== 'place' || p.type === 'building')) queue.push(p); else ui.show(p);
  });
  layer.addEventListener('keydown', (e) => {
    const s = stack[stack.length - 1]; if (!s) return;
    if (e.key === 'Escape' && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.stopPropagation(); return ui.cancel(); }
    if (e.target === s.el && !e.repeat) { // keyboard: Enter or E goes on, 1-9 picks a choice
      const list = [...s.el.querySelectorAll('.choice')], n = +e.key;
      const b = n >= 1 ? list[n - 1] : e.key === 'Enter' || e.key.toLowerCase() === 'e' ? (list.length === 1 ? list[0] : s.spec.kind !== 'place' && !list.length ? s.el.querySelector('.sheet-foot .btn.primary') : null) : null;
      if (b && !b.disabled && performance.now() - s.t > 250) { e.preventDefault(); b.click(); return; }
    }
    if (e.key !== 'Tab') return;
    const f = [...s.el.querySelectorAll('button:not(:disabled),input,select,textarea,[tabindex="0"]')].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  // ---- toasts and hints ------------------------------------------------------
  const TOAST_ICON = { good: 'check', bad: 'close', battle: 'swords', place: 'chart', info: 'quest' };
  ui.toast = (text, kind = 'info') => {
    const same = [...toasts.children].find((t) => t.dataset.text === text); if (same) same.remove();
    const t = h('div.toast', { class: `t-${kind}`, data: { text } }, icon(TOAST_ICON[kind] || 'quest'), h('span', null, text));
    toasts.append(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, Math.max(2800, 1500 + text.length * 55));
  };
  bus.on('toast', ({ text, kind }) => ui.toast(text, kind));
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
    title.el.hidden = m !== 'title'; hud.setMode(m);
    if (hintId) { hintId = null; hintBox.hidden = true; }
    if (m === 'title') title.refresh();
    audio.setMode(m);
    if (m === 'city') setTimeout(() => { if (mode === 'city') game.startStory(); }, 350);
  };
  ui.setPrompt = (p) => hud.setPrompt(p);
  ui.updateHud = (dt, info) => {
    if (input.pressed('menu')) { if (stack.length) ui.cancel(); else if (mode !== 'title') ui.openMenu(); }
    if (mode !== 'title' && !stack.length) {
      if (input.pressed('map')) ui.openMap();
      else if (input.pressed('journal')) ui.openJournal();
      else if (input.pressed('inventory')) ui.openShip();
    }
    if (info && mode !== 'title') hud.update(dt, info);
    audio.update(dt, info, mode, stack.length > 0);
  };
  ui.openMap = () => ui.open(chartSheet(ui));
  ui.openJournal = (tab) => ui.open(journalSheet(ui, tab));
  ui.openMenu = () => ui.open(menuSheet(ui));
  ui.openShip = () => ui.open(shipSheet(ui));
  ui.openSettings = () => ui.open(settingsSheet(ui));
  /** After the save is deleted: a fresh page is the simplest honest title screen. */
  ui.erase = () => { location.reload(); };
  ui.openHelp = () => ui.open(helpSheet(ui));

  bus.on('shake', (a) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const f = hud.flash; f.style.opacity = Math.min(0.5, 0.15 + a * 0.4); setTimeout(() => { f.style.opacity = 0; }, 90); });
  return ui;
}

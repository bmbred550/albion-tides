/**
 * The overlay of a place to solve: spots to touch, what is said, the notebook, and the wheels.
 * The rules are the game's (siteView, siteMove, siteTouch, siteDial), the picture is js/site/site.js, which says where the spots are and moves the camera (act).
 */
import { h, icon } from './dom.js';
import { pageStrip, thinkButton } from './quest.js';

const NOTE = ['low', 'middle', 'high'];
const SOUND = { open: 'chain', wrong: 'flutter', take: 'latch', turn: 'ratchet', wind: 'winding', clunk: 'clunk', run: 'clockwork' };

/** The notebook as it is read inside the place. */
function notesSheet(ui) {
  const { game } = ui, st = { note: null };
  return { kind: 'place', cls: 'notebook', icon: 'journal', kicker: () => game.siteView()?.name, title: 'Your notebook', build({ refresh }) {
    const v = game.siteView(), q = game.state.quests.active.find((x) => x.id === v?.quest), s = v?.stage;
    return { foot: h('button.btn.wide', { data: { k: 'back' }, onClick: () => ui.choose() }, 'Close'), body: [
      s ? [h('h3.plain.stepname', null, s.title), s.hints.length ? h('ol.hintlist', null, s.hints.map((t) => h('li', null, t))) : h('p.note', null, 'You have worked out nothing yet. Look at everything first. It is all here.'), thinkButton(game.siteThinkOdds(), s.more, () => ui.choose(() => game.siteThink()))] : h('p.story', null, 'There is nothing left to solve here.'),
      h('h3', null, 'Pages', h('span.h-note', null, 'Tap a page to read it')), pageStrip(ui, q ? game.seekView(q.id).pages : [], st, refresh)] };
  } };
}

export function createSiteUi(ui) {
  const { game, bus, audio } = ui, spots = h('div.site-spots'), title = h('span'), small = h('small'), text = h('div.site-text', { hidden: true, role: 'status', 'aria-live': 'polite' }), bar = h('div.site-act');
  const tool = (ic, label, run) => h('button.tool', { 'aria-label': label, title: label, onClick: run }, icon(ic));
  const el = h('div.siteui', { hidden: true }, spots, h('div.site-top', null, h('div.where', null, title, small), tool('journal', 'Your notebook', () => ui.open(notesSheet(ui))), tool('menu', 'Menu', () => ui.openMenu()), tool('home', 'Leave, and come back later', () => game.leaveSite())), text, bar);
  const live = new Map(); let info = null, shown = '', due = null, busy = 0, turned = false;

  function say(t, good = false) { text.textContent = ''; text.hidden = !t; if (!t) return; text.className = `site-text${good ? ' good' : ''}`; text.append(h('span', null, t)); }
  /** What a touch did: words, a page for the notebook, or the end. */
  function told(r) {
    if (!r) return; if (r.finished) info.act.back(); say(r.text, r.solved);
    if (r.page) { audio.play('page'); ui.toast('A new page in your notebook', 'good'); } if (r.solved && !r.finished) audio.play('discover');
  }
  function pick(key) {
    if (!info || info.moving || ui.paused || performance.now() < busy) return; const v = game.siteView(), t = v?.def.things[key]; if (!v) return; shown = ''; due = null;
    if (key === 'out') return game.leaveSite();
    if (!t) { const r = game.siteMove(key); if (!r.ok) { audio.play('clunk'); say(r.text); } else { say(''); info.act.go(key); } return; }
    if (t.kind === 'pulls') { busy = performance.now() + 260; return told(game.siteTouch(key)); }
    say(''); info.act.look(key); due = key;
  }
  /** The camera has arrived in front of a thing. */
  function arrive(key) { const v = game.siteView(), t = v.def.things[key]; if (t.kind === 'lever' && !v.finished && (t.solve || (v.got[t.needs] && !v.got[key]))) return say(t.text || ''); told(game.siteTouch(key)); }
  const dialText = (id, n, t) => (t.names ? t.names[n] : t.by ? `${n * t.by}°` : id === 'moon' ? (n ? `${n} ${n === 1 ? 'day' : 'days'} old` : 'New moon') : `${n || 12} of the clock`);
  const step = (id, by, word) => h('button.step', { 'aria-label': word, data: { k: `d${by}` }, onClick: () => { say(''); game.siteDial(id, by); shown = ''; } }, icon(by < 0 ? 'minus' : 'plus'));
  /** The bar at the bottom: turning round, or whatever the thing in front of us can do. */
  function draw(v) {
    const c = info.close, t = c && v.def.things[c], rope = !c && v.stage?.id && v.things.some((x) => v.def.things[x].group === v.stage.id), sig = [v.at, c, info.moving, info.left, info.right, c && v.dial[c], v.got[c], v.stage?.id, v.finished, rope && v.rung.join()].join('|'); if (sig === shown) return; shown = sig; bar.textContent = '';
    title.textContent = v.name; small.textContent = v.stage ? v.stage.title : 'Solved'; if (info.moving) return;
    if (v.finished) { bar.append(h('button.btn.primary', { data: { k: 'site-end' }, onClick: () => { say(''); game.siteOver(); } }, 'Go up, and write it down')); return; }
    if (!c) { bar.append(h('button.step', { class: info.left ? 'more' : '', 'aria-label': 'Look left', data: { k: 'left' }, onClick: () => { turned = true; info.act.turn(-1); } }, icon('back')), rope && v.rung.length ? h('div.tune', { 'aria-label': `The last notes: ${v.rung.map((n) => (v.def.marks || NOTE)[n]).join(', ')}` }, v.rung.map((n) => h('i', { style: { '--n': v.def.marks ? n / 2 : n } }))) : h('span.site-tip', null, turned ? '' : 'Drag to look round'), h('button.step.flip', { class: info.right ? 'more' : '', 'aria-label': 'Look right', data: { k: 'right' }, onClick: () => { turned = true; info.act.turn(1); } }, icon('back'))); return; }
    if (t.kind === 'dial' && v.things.includes(c)) bar.append(step(c, -1, 'Turn it back'), h('output', null, dialText(c, v.dial[c], t)), step(c, 1, 'Turn it on'));
    if (t.kind === 'lever' && v.things.includes(c) && (t.solve || (v.got[t.needs] && !v.got[c]))) bar.append(h('button.btn.primary', { data: { k: 'pull' }, onClick: () => { if (performance.now() < busy) return; busy = performance.now() + 700; shown = ''; told(game.siteTouch(c)); } }, t.act));
    if (!v.finished) bar.append(h('button.btn', { data: { k: 'stepback' }, onClick: () => { say(''); info.act.back(); } }, icon('back'), 'Back'));
  }
  text.addEventListener('click', () => say('')); // a tap puts the words away
  bus.on('site:pick', pick);
  bus.on('site', (e) => { audio.play(game.siteView()?.def.sounds?.[e.what] || (e.what === 'ring' ? `bell${e.note}` : SOUND[e.what])); if (e.what === 'open') bus.emit('shake', 0.2); });
  return {
    el,
    show(on) { el.hidden = !on; say(''); shown = ''; due = null; for (const b of live.values()) b.remove(); live.clear(); if (on) { const v = game.siteView(); if (v && v.at === v.def.start && !Object.keys(v.got).length) say(v.def.enter); } },
    update(dt, i) {
      if (!i || el.hidden) return; info = i; const v = game.siteView(); if (!v) return; if (due && !i.moving && i.close === due) { const k = due; due = null; arrive(k); }
      const seen = new Set(); for (const s of i.spots) { seen.add(s.key); let b = live.get(s.key); if (!b) { b = h('button.hot', { data: { k: `h-${s.key}` }, onClick: () => pick(s.key) }, h('i'), h('b')); live.set(s.key, b); spots.append(b); } b.className = `hot${s.kind === 'thing' ? '' : ' go'}${s.on ? '' : ' off'}`; if (b.lastChild.textContent !== s.label) { b.lastChild.textContent = s.label; b.setAttribute('aria-label', s.label); } const half = b.lastChild.offsetWidth / 2 + 8; b.lastChild.style.left = `${28 + Math.max(0, half - s.x) - Math.max(0, s.x + half - i.width)}px`; b.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`; }
      for (const [k, b] of live) if (!seen.has(k)) { b.remove(); live.delete(k); } draw(v);
    },
  };
}

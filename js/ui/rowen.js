/** ?rowen: Rowen, the test captain. A list of starting points, a sheet to change him with, and a tab at the edge to come back to it. Rules: ../game/rowen.js */
import { h, icon } from './dom.js';
import { POINTS, SHOWN } from '../game/data/rowen.js';
import { setUp, change, CHANGES } from '../game/rowen.js';

/** For createGame({ storage }): the browser's storage, under names of its own. */
export const ownSlot = () => { let real = null; try { real = localStorage; } catch { return undefined; } const k = (x) => `rowen:${x}`; return { getItem: (x) => real.getItem(k(x)), setItem: (x, v) => real.setItem(k(x), v), removeItem: (x) => real.removeItem(k(x)) }; };
const AT = 'rowen:point';
const store = (v) => { try { if (v) localStorage.setItem(AT, v); return localStorage.getItem(AT); } catch { return v || null; } };

/** After a release a browser may use the files it holds for some minutes more, and then a new point is not known yet. Asks for all of them again, once, and starts over. */
async function renew(id) {
  try { if (sessionStorage.getItem('rowen:renewed') === id) return false; sessionStorage.setItem('rowen:renewed', id); } catch { return false; }
  const here = new URL('./', location.href).href, files = new Set([new URL('../game/data/rowen.js', import.meta.url).href, ...performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(here) && /\.(js|css|json)$/.test(u))]);
  const all = Promise.all([...files].map((u) => fetch(u, { cache: 'no-cache' }).then((r) => r.arrayBuffer()))).then(() => true, () => false);
  if (!await Promise.race([all, new Promise((r) => setTimeout(r, 15000, false))])) return false;
  location.reload(); return true;
}

export function startRowen(ctx, id) {
  const { ui, game, bus } = ctx, G = game.G; let point = POINTS.find((x) => x.id === store()), tab = 'tries', again = false, open = false; ui.sandbox = true;
  const arrive = (then) => { const t = setInterval(() => { if (ui.mode === 'title' || ui.mode !== G.state.mode || window.__game.switching) return; clearInterval(t); setTimeout(then, 700); }, 150); };
  const begin = (P) => {
    ui.closeAll(); setUp(game, P); point = P; store(P.id); again = false; tab = 'tries'; bus.emit('game:start', { resume: true });
    arrive(() => { if (P.step !== 0) ui.closeAll(); sheet({ first: true }); }); // a new captain still has the opening letter to read, under this sheet
  };
  /** What a point has waiting: a chart, a house, a pirate. */
  const waiting = (P) => { if (P.family) G.resumeLife(); /* its panel went away with the others */ if (P.open === 'chart') ui.openMap(); else if (P.open === 'party') ui.openJournal('party'); else if (P.open === 'death') game.die('storm'); else if (P.open) game.openBuilding(P.open); if (P.pirate) setTimeout(() => { if (ui.mode === 'sea') game.challenged(Object.assign(game.spawnNpc(Math.random, { x: G.state.pos.x, z: G.state.pos.z }), { kind: 'pirate', cls: 'balinger', name: 'Black Thursday', flag: 'black', hostile: true, mood: 'angry', tier: 2, guns: 4, crew: 12, maxCrew: 12, hull: 70, maxHull: 70, villain: null, greeted: false, fought: false, done: false })); }, 1500); };

  const list = () => [h('p.note', null, 'Each point starts Rowen afresh, ready for one part of the game. He has his own place in this browser, so your own captain is safe. The other towns are a sail away.'), SHOWN.map((g) => [h('h3', null, g.title), h('ul.stops', null, g.points.map((k) => POINTS.find((x) => x.id === k)).map((P) => h('li', null, h('button.btn.wide', { data: { k: `rp-${P.id}` }, 'aria-current': point?.id === P.id ? 'true' : null, onClick: () => begin(P) }, h('b', null, P.title), h('small', null, P.tests)))))])];
  const tries = () => [h('h3', null, point ? point.title : 'Rowen'), h('p', null, point?.tests || ''), h('ol.tries', null, (point?.tries || []).map((t) => h('li', null, t)))];
  const later = [];
  const dials = (refresh) => [h('p.note', null, 'Changes count at once. A new place, ship or time is there when you close this.'), CHANGES.map((c) => { const now = c.now?.(G, G.state); return h('div.dial', null, h('b', null, c.label), h('div.picks', null, c.list.map(([v, t]) => h('button', { 'aria-pressed': String(now === v), data: { k: `rc-${c.id}-${v}` }, onClick: () => { const then = change(game, c.id, v); if (then) later.push(then); if (c.again) again = true; ui.audio.play('click'); ui.toast(`${c.label}: ${t}`, 'good'); if (then) return ui.close(); refresh(); } }, t)))); })];
  function sheet({ first = false } = {}) {
    if (open) return; open = true; const playing = ui.mode !== 'title'; if (!playing) tab = 'points';
    ui.open({ kind: 'menu', cls: 'review rowen', icon: 'crew', kicker: 'For testing', title: 'Rowen, the test captain',
      onClose() { open = false; const jobs = later.splice(0); if (again && ui.mode !== 'title') { again = false; G.rt.battle = null; bus.emit('game:start', { resume: true }); if (jobs.length) arrive(() => jobs.forEach((f) => f())); } else jobs.forEach((f) => setTimeout(f, 60)); if (first && point) setTimeout(() => { if (ui.mode !== 'title' && !ui.paused) waiting(point); }, 350); },
      build: ({ refresh }) => ({ body: [playing ? h('div.tabs', { role: 'tablist' }, [['tries', 'What to try'], ['change', 'Change'], ['points', 'Start again']].map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(tab === k), data: { k: `rt-${k}` }, onClick: () => { tab = k; refresh(); } }, t))) : null, tab === 'points' ? list() : tab === 'change' ? dials(refresh) : tries()],
        foot: playing ? h('div.row', null, h('button.btn.primary.grow', { data: { k: 'play' }, onClick: () => ui.close() }, 'Play'), h('a.btn', { href: './' }, 'Leave the test')) : h('div.row', null, game.peekSave() && !game.peekSave().ended ? h('button.btn.primary.grow', { data: { k: 'on' }, onClick: () => { ui.closeAll(); if (game.load()) bus.emit('game:start', { resume: true }); } }, `Carry on${point ? `: ${point.title}` : ''}`) : null, h('a.btn', { href: './' }, 'The real game')) }) });
  }
  document.getElementById('ui').prepend(h('button.review-tab', { data: { k: 'rowen' }, onClick: () => { if (open || window.__game.switching) return; ui.closeAll(); sheet(); } }, icon('crew'), 'Rowen'));
  const P = POINTS.find((x) => x.id === id);
  if (P) { const q = new URLSearchParams(location.search); q.set('rowen', ''); history.replaceState(null, '', `?${q}`.replace('rowen=&', 'rowen&').replace(/rowen=$/, 'rowen')); begin(P); } /* a reload goes on, and does not start again */ else if (id) renew(id).then((again) => { if (again) return; ui.toast('This starting point is not known here. Choose one from the list.', 'info'); sheet(); }); else sheet();
}

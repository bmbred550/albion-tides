/** Heads-up display for the city and the sea, plus touch controls. */
import { h, svg, icon, fmt, dateText, press } from './dom.js';
import { drawMini, loadChart } from './chart.js';
import { dial } from './almanac.js';
import { thePlace } from '../game/data/places.js';
import { worldAt, formatGeo, toWorld, toGeo } from '../core/geo.js';

const SAILS = ['Sails furled', 'Quarter sail', 'Half sail', 'Three-quarter sail', 'Full sail'];
/** The sea scene reports sail as 0-4. */
export const sail01 = (s) => Math.max(0, Math.min(1, (s || 0) / 4));

export function createHud(ui) {
  const { game, input } = ui;
  let mode = 'title', prompt = null, acc = 1, tick = 0;
  const btn = (act, ic, label, key, cls = '') => {
    const b = h('button.act', { class: cls, 'aria-label': label, title: label }, icon(ic), h('span.key', null, key));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); input.press(act); input.setHeld(act, true); b.classList.add('down'); });
    const off = () => { input.setHeld(act, false); b.classList.remove('down'); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    b.addEventListener('click', (e) => { if (e.detail === 0) input.press(act); });
    return b;
  };
  // rose + minimap
  const mini = h('canvas.mini'), needle = svg('g'), windArrow = svg('g'), card = svg('g');   // card: the marks of the rim, which turn where north is not up (Antarctica)
  const ring = svg('svg', { viewBox: '0 0 120 120', class: 'rose', 'aria-hidden': 'true' });
  const fav = svg('circle', { cx: 60, cy: 60, r: 57.5, class: 'fav' });
  ring.append(svg('circle', { cx: 60, cy: 60, r: 57, class: 'r1' }), fav, svg('circle', { cx: 60, cy: 60, r: 47, class: 'r2' }));
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r = i % 8 === 0 ? 49 : i % 4 === 0 ? 51 : 53.5; card.append(svg('line', { x1: 60 + Math.sin(a) * r, y1: 60 - Math.cos(a) * r, x2: 60 + Math.sin(a) * 56, y2: 60 - Math.cos(a) * 56, class: 'tick' })); }
  card.append(svg('path', { d: 'M60 1.500l4.500 9.500-4.500-2.500-4.500 2.500z', class: 'north' })); let cardAt = 0;
  windArrow.append(svg('path', { d: 'M60 13.500 53.500 2.500 60 5l6.500-2.500z', class: 'wind' }));
  needle.append(svg('path', { d: 'M60 50l5.500 16-5.500-4-5.500 4z', class: 'me' }));
  ring.append(card, windArrow, needle);
  const roseBtn = press(h('button.rosebox', { 'aria-label': 'Open the map of this place' }, mini, ring), () => ui.openHere());

  const objT = h('strong'), objX = h('span'), obj = press(h('button.objective', { 'aria-label': 'Open the goal' }, objT, objX), () => { const id = ui.game.objective().sheet; if (id) ui.openQuest(id); else ui.openJournal(); });
  const gold = h('span.chip.gold'), place = h('span.chip.place'), well = h('span.chip.well', { hidden: true }), speed = h('span.chip.speed'), windT = h('span.chip.windt');
  const infoRow = h('div.inforow', null, speed, windT, gold, well, place);
  // the clock and calendar, always in sight
  const face = h('span.face'), when = h('b'), day = h('small'), clock = press(h('button.clock', { 'aria-label': 'Open the calendar' }, face, h('span', null, when, day)), () => ui.openCalendar()); let faceAt = -1;
  // who has the wheel, or which house the trail leads to
  const way = press(h('button.way', { hidden: true, 'aria-label': 'Stop' }, icon('anchor'), h('span'), icon('close')), () => { if (mode === 'sea') ui.bus.emit('course', ui.info?.offer ? { to: ui.info.offer } : {}); else ui.bus.emit('way', {}); });
  const vit = {};
  const vitals = h('div.vitals', { role: 'group', 'aria-label': 'Ship condition' }, [['health', 'Your health'], ['hull', 'Hull'], ['crew', 'Crew'], ['food', 'Food'], ['water', 'Water'], ['morale', 'Morale']].map(([k, n]) => {
    const v = h('b'), bar = h('i'); vit[k] = { v, bar, el: h(`div.vit.v-${k}`, { title: n }, icon(k), h('span.vt', null, v, h('em', null, bar)), h('span.sr', null, n)) }; return vit[k].el;
  }));
  const foes = h('div.foes');
  const promptBtn = press(h('button.prompt', { hidden: true }), () => input.press('interact'));
  const foeArrow = h('div.foearrow', { hidden: true, 'aria-hidden': 'true' }, svg('svg', { viewBox: '0 0 44 44' }, svg('path', { d: 'M22 3 37 34 22 27 7 34z' })), h('b'));
  const tools = h('div.tools', null,
    press(h('button.tool', { 'aria-label': 'Menu', title: 'Menu' }, icon('menu'), h('span.key', null, 'Esc')), () => ui.openMenu()),
    press(h('button.tool', { 'aria-label': 'Chart', title: 'Chart' }, icon('chart'), h('span.key', null, 'M')), () => ui.openMap()),
    press(h('button.tool.t-journal', { 'aria-label': 'Journal', title: 'Journal' }, icon('journal'), h('span.key', null, 'J')), () => ui.openJournal()),
    press(h('button.tool', { 'aria-label': 'The Rutter', title: 'The Rutter' }, icon('book'), h('span.key', null, 'B')), () => ui.openRutter()));
  const fire = btn('fire', 'fire', 'Fire broadside', 'Space', 'big fire');
  const load = svg('svg', { viewBox: '0 0 72 72', class: 'reload', 'aria-hidden': 'true' }, svg('circle', { cx: 36, cy: 36, r: 33, pathLength: 100 })); fire.append(load);
  const spy = btn('spyglass', 'spyglass', 'Spyglass', 'F', 'spy');
  const seaActs = h('div.acts.sea', null, h('div.sailset', null, btn('sailUp', 'sailUp', 'More sail', 'R'), h('div.sailbar', null, h('i')), btn('sailDown', 'sailDown', 'Less sail', 'Q')), h('div.guns', null, spy, fire));
  const run = btn('run', 'run', 'Run', 'Shift', 'run'), hand = btn('interact', 'hand', 'Talk or enter', 'E', 'big hand');
  const cityActs = h('div.acts.city', null, run, hand);
  const knob = h('i'), base = h('div.stick', null, knob), zone = h('div.stickzone', { 'aria-hidden': 'true' }, base);
  const flash = h('div.flash');
  const el = h('div.hud', { hidden: true }, flash, h('div.topleft', null, h('div.corner', null, roseBtn, clock), h('div.cards', null, obj, infoRow, way)), tools, vitals, foes, foeArrow, zone, seaActs, cityActs, promptBtn);

  // ---- joystick: starts wherever the thumb lands in the lower left -----------
  let id = null, ox = 0, oy = 0; const R = 46;
  const move = (e) => { let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } knob.style.transform = `translate(${x}px,${y}px)`; const d = Math.hypot(x, y) / R; input.setStick(d < 0.14 ? 0 : x / R, d < 0.14 ? 0 : -y / R); };
  const end = (e) => { if (e.pointerId !== id) return; id = null; base.classList.remove('on'); base.style.left = base.style.top = base.style.bottom = ''; knob.style.transform = ''; input.setStick(0, 0); };
  zone.addEventListener('pointerdown', (e) => {
    if (id !== null) return; e.preventDefault(); id = e.pointerId; ox = e.clientX; oy = e.clientY; try { zone.setPointerCapture(id); } catch { /* synthetic */ }
    const r = zone.getBoundingClientRect(); base.style.left = `${ox - r.left}px`; base.style.top = `${oy - r.top}px`; base.style.bottom = 'auto'; base.classList.add('on'); ui.endHint('walk'); ui.endHint('steer');
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);

  const set = (n, t) => { if (n.textContent !== t) n.textContent = t; };
  const chip = (n, ic, t) => { if (n.dataset.t === t) return; n.dataset.t = t; n.textContent = ''; n.append(icon(ic), h('span', null, t)); };
  const vital = (k, text, v, warn) => { set(vit[k].v, text); vit[k].bar.style.width = `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`; vit[k].el.classList.toggle('low', !!warn); };

  const cityHints = (info) => {
    const s = game.state; if (ui.hintOpen()) return;
    if (!s.flags.letterRead) return;
    ui.hint('walk', input.isTouch ? 'Drag anywhere in the lower left to walk. Drag elsewhere to look around.' : 'Walk with W A S D or the arrow keys, hold Shift to run, and drag the mouse to look around.')
      || (s.story.step < 2 && ui.hint('goal', 'Follow the golden trail on the ground, or the red marker on your map. Both lead to your next goal.'))
      || (prompt && ui.hint('enter', input.isTouch ? 'Tap the button at the bottom to talk or go in.' : 'Press E to talk or go in.'))
      || (s.story.step >= 4 && ui.hint('town', 'The city is worth a walk. People with something to say will tell you rumours, ask favours and remember both.'))
      || (s.story.step >= 4 && ui.hint('streets', 'The round map opens the streets of London. Tap a house there to be shown the way.'))
      || (s.story.step >= 5 && ui.hint('upgrades', 'The shipyard betters your ship from about 340 crowns. Canvas first if you like speed, guns if you do not.'));
  };
  const seaHints = (info) => {
    const s = game.state; if (ui.hintOpen()) return;
    ui.hint('steer', input.isTouch ? 'Drag in the lower left to steer. The sail buttons on the right set your speed.' : 'Steer with A and D. Press R for more sail and Q for less.')
      || (sail01(info.sail) > 0.4 && ui.hint('windy', 'The pale blue arrow on the ring is the wind. Sail across it and the rim shines gold: that is her best speed. The red arrow is your goal.'))
      || (game.objective().target?.radius && ui.hint('ring', input.isTouch ? 'Your goal is a ring on the chart. Sail into it and tap the spyglass: the lookout says warmer or colder.' : 'Your goal is a ring on the chart. Sail into it and press F: the lookout says warmer or colder.'))
      || ((info.battle || info.strain > 0.05 || (sail01(info.sail) > 0.8 && info.windSpeed > 0.9)) && ui.hint('halfsail', 'Half sail turns faster and steadies the guns. Full sail in a strong wind is quick, but it wears the canvas.'))
      || (info.targets?.some((t) => t.kind === 'sight') && ui.hint('spyglass', input.isTouch ? 'Something is in sight. Sail near and tap the spyglass.' : 'Something is in sight. Sail near and press F for the spyglass.'))
      || (info.targets?.some((t) => t.kind === 'merchant') && s.story.step >= 4 && ui.hint('hail', 'That is a merchant ship. Come close and hail her to trade.'))
      || (info.targets?.some((t) => t.kind === 'pirate' || t.kind === 'villain') && ui.hint('pirate', 'A pirate! Your guns are on your sides, so turn side-on, then fire. Or show him your stern and run.'))
      || (Object.keys(s.discoveries).length > 0 && ui.hint('homeward', 'Open the chart and tap any place, London too. Choose Sail here, and the helmsman takes you there.'));
  };

  return {
    el, flash, info: null,
    setHidden() {},
    setMode(m) { mode = m; el.hidden = m === 'title'; el.dataset.mode = m; acc = 1; promptBtn.hidden = true; if (m === 'sea') loadChart(worldAt(game.state.pos.x).id); end({ pointerId: id }); },
    setPrompt(p) {
      prompt = p; promptBtn.hidden = !p; hand.classList.toggle('ready', !!p); document.body.classList.toggle('has-prompt', !!p);
      if (p) { promptBtn.textContent = ''; promptBtn.append(h('span.key', null, 'E'), h('span', null, p.label)); }
    },
    update(dt, info) {
      this.info = info; acc += dt; tick += dt;
      const s = game.state, sea = mode === 'sea';
      needle.setAttribute('transform', `rotate(${((info.heading || 0) * 180) / Math.PI} 60 60)`);
      const turn = sea ? Math.round((info.north || 0) * 573) / 10 : 0; if (turn !== cardAt) { cardAt = turn; card.setAttribute('transform', `rotate(${turn} 60 60)`); }
      if (sea) {
        // windDir is where the wind blows TO; the arrow sits on the rim where it comes from and points inwards.
        const best = Math.max(0, Math.min(1, info.windFavour ?? 0)); fav.style.opacity = best > 0.9 ? 1 : best * best * 0.55; fav.classList.toggle('full', best > 0.9);
        const foe = info.enemy, off = foe && !foe.onScreen; foeArrow.hidden = !off;
        if (off) { const W = innerWidth, H = innerHeight, sx = Math.sin(foe.bearing), cy = -Math.cos(foe.bearing), rx = W / 2 - 40, up = H < 500 ? 0.3 : 0.2, dn = H < 500 ? 0.22 : W < 641 ? 0.23 : 0.2; foeArrow.style.transform = `translate(${W / 2 + sx * rx}px,${H / 2 + cy * H * (cy < 0 ? up : dn)}px)`; foeArrow.firstChild.style.transform = `rotate(${foe.bearing}rad)`; set(foeArrow.lastChild, `${Math.round(foe.dist * 5)} yds`); }
        windArrow.setAttribute('transform', `rotate(${((info.windDir || 0) * 180) / Math.PI + 180} 60 60)`);
        const q = info.reload, r = q && typeof q === 'object' ? Math.max(q.port, q.starboard) : q; fire.style.setProperty('--r', Number.isFinite(r) ? Math.max(0, Math.min(1, r)) * 100 : 100); fire.classList.toggle('loading', Number.isFinite(r) && r < 1);
      }
      if (acc < 0.12) return; acc = 0;
      const o = game.objective(), d = dateText(s.day, toGeo(s.pos.x, s.pos.z).lat < 0);
      set(objT, o.title || ''); set(objX, o.text || '');
      chip(gold, 'coin', fmt(s.player.gold)); const me = s.life, top = game.G.maxHealth(), hp = me.hp ?? top, ail = !sea && (hp < top || !!me.ill);
      well.hidden = !ail; if (ail) { chip(well, 'health', `${hp} of ${top}`); well.classList.toggle('bad', !!me.ill || hp <= top / 3); } set(when, d.time); set(day, `${d.date.replace(/^(\d+ \w{3})\w*/, '$1')}, ${d.season.toLowerCase()}`);
      const hr = Math.floor((s.day % 1) * 48) / 2; if (hr !== faceAt) { faceAt = hr; face.textContent = ''; face.append(dial(hr, ui.game.sunHeight() > -0.03)); }
      const on = sea && !info.helm && info.offer, to = sea ? info.helm || on : info.way && (info.markers || []).find((m) => m.id === info.way); way.hidden = !to; way.classList.toggle('offer', !!on);
      if (to) { way.setAttribute('aria-label', on ? `Sail on to ${on.name}` : sea ? 'Take the wheel' : 'Stop showing the way'); const secs = to.seconds || 0; set(way.children[1], on ? `Sail on to ${on.name}` : sea ? `${secs < 50 ? 'Soon' : `${Math.max(1, Math.round(secs / 60))} min`} ${to.home ? 'home' : `to ${to.to.replace(/^The /, 'the ')}`}` : `To ${thePlace(to.name)}`); }
      const goal = o.target && toWorld(o.target.lon, o.target.lat), way1 = goal && (!sea || worldAt(goal.x) === worldAt(info.x)) ? goal : null, target = way1 && { x: way1.x, z: way1.z, radius: o.target.radius };
      if (sea) {
        const st = game.shipStats(), days = game.supplyDays(), sh = s.ship, lv = Math.round(sail01(info.sail) * 4);
        chip(speed, 'speed', `${(info.knots || 0).toFixed(1)} kn`); speed.title = SAILS[lv];
        chip(windT, 'wind', `${info.windSpeed > 0.92 ? 'Gale' : info.windSpeed > 0.72 ? 'Strong wind' : info.windSpeed > 0.4 ? 'Fair wind' : 'Light wind'}`);
        chip(place, 'pin', `${game.regionName(info.x, info.z).replace(/^The /, '')} ${formatGeo(info.x, info.z)}`);
        vital('health', String(hp), hp / top, hp <= top / 3 || me.ill); vit.health.el.classList.toggle('ill', !!me.ill);
        vital('hull', String(Math.ceil(sh.hull)), sh.hull / st.maxHull, sh.hull < st.maxHull * 0.35);
        vital('crew', String(sh.crew), sh.crew / st.crewMax, sh.crew < st.crewMin);
        vital('food', `${Math.floor(days.food)}d`, days.food / 14, days.food < 3); vital('water', `${Math.floor(days.water)}d`, days.water / 14, days.water < 3);
        vital('morale', String(Math.round(sh.morale)), sh.morale / 100, sh.morale < 30);
        seaActs.querySelector('.sailbar i').style.setProperty('--w', `${sail01(info.sail) * 100}%`);
        const near = (info.targets || []).filter((t) => t.hostile && t.hull01 != null && Math.hypot(t.x - info.x, t.z - info.z) < 280).slice(0, 2);
        const bars = near.map((f) => ['', f.name, f.hull01]); if (info.escape > 0.02) bars.push(['esc', info.escape > 0.98 ? 'Clear away' : 'Getting away', info.escape]);
        if (info.race) bars.push(['esc', `You, ${Math.round(info.race.left)} to go`, info.race.you], ['', 'Your rival', info.race.rival]);
        while (foes.children.length > bars.length) foes.lastChild.remove(); bars.forEach(([c, t, v], i) => { let n = foes.children[i]; if (!n) foes.append(n = h('div.foe', null, h('span'), h('em', null, h('i')))); n.classList.toggle('esc', !!c); set(n.firstChild, t); n.lastChild.firstChild.style.width = `${Math.max(0, Math.min(1, v)) * 100}%`; });
        seaActs.firstChild.classList.toggle('strain', info.strain > 0.05);
        spy.classList.toggle('ready', !!info.targets?.some((t) => t.kind === 'sight' && (t.inRange ?? Math.hypot(t.x - info.x, t.z - info.z) < (t.radius || 60))));
      } else chip(place, 'pin', info.town || 'London');
      drawMini(mini, { mode, info, target, building: info.way || o.building, game });
      if (ui.covered) return;
      sea ? seaHints(info) : cityHints(info);
    },
  };
}

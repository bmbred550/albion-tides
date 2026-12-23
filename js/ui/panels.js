/** Sheets for everything the game sends as a panel: talk, letters, events, barter, battle, rewards. */
import { h, svg, icon, fmt, pct, money } from './dom.js';
import { portrait } from './portrait.js';
import { GOODS } from '../game/data/goods.js';
import { personById } from '../game/data/people.js';
import { departFoot } from './buildings.js';
import { checkEl, tags, rollSheet, traitSheet } from './dice.js';

export const oddsWord = (p) => (p > 0.85 ? 'Almost certain' : p > 0.68 ? 'Likely' : p > 0.5 ? 'Better than even' : p > 0.35 ? 'Doubtful' : p > 0.15 ? 'Unlikely' : 'A prayer');
const oddsEl = (p) => h('span.odds', { class: p > 0.65 ? 'hi' : p > 0.4 ? 'mid' : 'lo' }, `${oddsWord(p)}, ${pct(p)}`);
export function choices(ui, list) {
  return h('div.choices', null, list.map((c, i) => h('button.choice', { disabled: c.disabled, class: `${i === 0 && !c.quiet ? 'primary' : ''} ${c.quiet ? 'quiet' : ''} ${c.star ? 'star' : ''}`, data: { k: `c${i}` }, onClick: () => ui.choose(c.run) },
    c.icon ? icon(c.icon) : null, h('span.c-main', null, h('b', null, c.label), c.hint ? h('small', null, c.hint) : null, tags(c)), c.check ? checkEl(c.check) : c.odds != null ? oddsEl(c.odds) : null)));
}
const cancelOf = (ui, p) => { const c = p.choices?.find((x) => x.cancel && !x.disabled); return c ? () => ui.choose(c.run) : null; };
const bar = (label, v, max, cls = '') => h('div.meter', { class: cls }, h('div.meter-top', null, h('span', null, label), h('b', null, `${fmt(v)}${max ? ` / ${fmt(max)}` : ''}`)), h('em', null, h('i', { style: { width: `${Math.max(0, Math.min(1, v / (max || 1))) * 100}%` } })));
const rewardRow = (items) => h('ul.rewards', null, items.filter(Boolean).map(([ic, t]) => h('li', null, icon(ic), h('span', null, t))));
const REWARD_ICON = (t) => (/crown/.test(t) ? 'coin' : /fame/.test(t) ? 'fame' : /chart/.test(t) ? 'chart' : /experience/.test(t) ? 'adventurers' : /luck/.test(t) ? 'check' : /^Fortune/.test(t) ? 'coin' : /^Clue|^It shows/.test(t) ? 'spyglass' : /^Fame/.test(t) ? 'fame' : /^Hull/.test(t) ? 'hull' : /^Crew/.test(t) ? 'crew' : /^Food/.test(t) ? 'food' : /^Fatigue/.test(t) ? 'fatigue' : 'morale');
export const rewardList = (arr) => (arr?.length ? rewardRow(arr.map((t) => [REWARD_ICON(t), t])) : null);

/** Quantity picker with slider, steppers and a live quote. */
export function trader({ max, quote, action, key, start = 0, unit = 'units', onGo }) {
  let n = Math.min(max, start || Math.min(max, 1));
  const out = h('output.quote'), range = h('input', { type: 'range', min: 0, max, value: n, 'aria-label': `How many ${unit}`, data: { k: `${key}-r` } }), box = h('b.qty'), go = h('button.btn.primary', { data: { k: `${key}-go` }, onClick: () => n > 0 && onGo(n) });
  const upd = () => { n = Math.max(0, Math.min(max, n)); range.value = n; range.style.setProperty('--p', `${max ? (n / max) * 100 : 0}%`); box.textContent = n; const q = quote(n); out.textContent = ''; out.append(money(q.total), q.note ? h('span', { class: q.cls || '' }, q.note) : ''); go.textContent = action; go.disabled = n <= 0 || q.bad; };
  range.addEventListener('input', () => { n = +range.value; upd(); });
  const st = (d, ic, l) => h('button.step', { 'aria-label': l, data: { k: `${key}${d}` }, onClick: () => { n += d; upd(); } }, icon(ic));
  upd();
  return h('div.trader', null, h('div.t-row', null, st(-1, 'minus', 'One less'), range, st(1, 'plus', 'One more'), box, h('button.btn.small', { data: { k: `${key}-m` }, onClick: () => { n = max; upd(); } }, 'Max')), h('div.t-row.t-go', null, out, go));
}
/** A list row that opens to show its trader. */
export function goodRow(state, id, { name, ic, meta, price, badge, disabled, body }, refresh) {
  const open = state.open === id;
  return h('li.good', { class: open ? 'open' : '' },
    h('button.good-head', { disabled, 'aria-expanded': String(open), data: { k: `g-${id}` }, onClick: () => { state.open = open ? null : id; refresh(); } }, h('span.gicon', null, icon(ic)), h('span.gname', null, h('b', null, name), h('small', null, meta)), badge || null, h('span.gprice', null, price)),
    open ? body() : null);
}

function barter(ui, p) {
  const { game } = ui, npc = p.npc, st = { open: npc.goods.find((g) => g.qty > 0)?.id || null, said: null };
  const flagName = { england: 'English', flanders: 'Flemish', france: 'French', denmark: 'Danish', hansa: 'Hanseatic', ireland: 'Irish', scotland: 'Scottish', portugal: 'Portuguese' }[npc.flag] || 'Foreign';
  const greet = { flanders: '"Goedendag, Captain. Everything is for sale except the cat."', france: '"Bonjour! Look with the eyes first, then with the purse."', denmark: '"Good day. Cold day. You buy?"', hansa: '"Honest weights, Captain. We are very boring about it."', ireland: '"You\'re welcome alongside. Mind the goat."', scotland: '"Aye. Prices are on the barrel. So is the dog."', portugal: '"Bom dia! From very far, for you, very cheap."', england: '"Ahoy there! Trading, or only lost?"' }[npc.flag] || '"Good day, Captain."';
  const look = { build: 'broad', skin: 0xd9a27a, hair: 0x5b3a22, hairStyle: 'short', beard: 'full', coat: { flanders: 0x2f6a74, france: 0x54407a, denmark: 0x7d231c, hansa: 0x2c3846, ireland: 0x3f6b3f, scotland: 0x4a5a6b, portugal: 0xb5862c }[npc.flag] || 0x6b4a2f, trim: 0xd9c08a, hat: 0x2b2622, hatStyle: npc.kind === 'fisher' ? 'hood' : 'flat', ruff: npc.kind !== 'fisher' };
  return { kind: 'barter', cls: 'barter', purse: true, icon: npc.kind === 'fisher' ? 'fish' : 'merchants', kicker: npc.kind === 'fisher' ? 'Fishing boat' : `${flagName} merchant`, title: npc.name, cancel: () => ui.choose(),
    build({ refresh }) {
      const say = (r, t) => { if (r.ok) { st.said = t; } else if (r.msg) ui.toast(r.msg, 'bad'); refresh(); };
      const sells = npc.goods.filter((g) => g.qty > 0), wants = (npc.wants || []).filter((w) => w.qty > 0), london = Object.fromEntries(game.marketList().map((m) => [m.id, m]));
      const free = game.cargoFree();
      const body = [h('h3', null, 'She sells', h('span.h-note', null, `Room for ${free} more`)),
        sells.length ? h('ul.goods', null, sells.map((g) => {
          const price = game.npcPrice(npc, g), sellAt = london[g.id].sell, gain = Math.round((sellAt / price - 1) * 100), max = Math.min(g.qty, free, Math.floor(game.state.player.gold / price));
          return goodRow(st, g.id, { name: GOODS[g.id].name, ic: GOODS[g.id].icon, meta: `${g.qty} aboard. London pays ${sellAt}`, price: money(price), badge: h('span.badge', { class: gain > 8 ? 'up' : gain < 0 ? 'down' : '' }, `${gain >= 0 ? '+' : ''}${gain}%`),
            body: () => (max > 0 ? trader({ max, start: max, key: `b-${g.id}`, action: 'Buy', quote: (n) => { const back = game.marketQuote(g.id, n, 'sell').total - n * price; return { total: n * price, note: n ? `About ${fmt(Math.abs(back))} ${back >= 0 ? 'profit' : 'loss'} in London` : '', cls: back >= 0 ? 'up' : 'down' }; }, onGo: (n) => say(game.npcBuy(npc, g.id, n), '"A pleasure. Mind your fingers."') }) : h('p.note', null, free < 1 ? 'Your hold is full.' : 'You cannot afford even one.')) }, refresh);
        })) : h('p.note', null, 'The hold is empty and the master is pleased.'),
        wants.length ? h('h3', null, 'She wants', h('span.h-note', null, 'London goods, at a good price')) : null,
        wants.length ? h('ul.goods', null, wants.map((w) => {
          const price = game.npcOffer(npc, w), have = game.G.have(w.id), max = Math.min(w.qty, have), cost = game.state.ship.cargo.find((c) => c.id === w.id)?.cost || 0;
          return goodRow(st, `w-${w.id}`, { name: GOODS[w.id].name, ic: GOODS[w.id].icon, meta: have ? `You have ${have}. She takes ${w.qty}` : `She takes ${w.qty}. Sold in the London market`, price: money(price), disabled: !have,
            body: () => trader({ max, start: max, key: `s-${w.id}`, action: 'Sell', quote: (n) => ({ total: n * price, note: n ? `${fmt(n * (price - cost))} profit` : '', cls: 'up' }), onGo: (n) => say(game.npcSell(npc, w.id, n), '"Just what my wife told me to find."') }) }, refresh);
        })) : null];
      const opts = game.haggleOptions(npc);
      const side = [h('div.host', null, portrait({ id: `merchant-${npc.flag}`, name: 'The master', look }, ui.art), h('p.say', null, st.said || (npc.haggled ? '"Prices are prices, Captain."' : greet))),
        npc.kind === 'merchant' && !npc.haggled ? h('div.haggle', null, h('h3', null, 'Haggle', h('span.h-note', null, 'One try')), opts.map((o) => h('button.btn.wide', { disabled: !o.ok, data: { k: `h-${o.id}` }, onClick: () => { const r = game.haggle(npc, o.id); st.said = [h('b.rolled', { class: r.won ? 'ok' : 'no' }, `You roll ${r.roll.die}: ${r.roll.total} against ${r.roll.dc}`), h('br'), r.text]; ui.audio.play(r.won ? 'coin' : 'creak'); refresh(); } }, h('b', null, o.label), h('small', null, `${o.check.skillName} ${o.check.mod >= 0 ? '+' : '\u2212'}${Math.abs(o.check.mod)}, needs ${o.check.dc}. ${pct(o.odds)} for ${pct(o.cut)} off`)))) : null];
      return { side, body, foot: h('button.btn.wide', { data: { k: 'leave' }, onClick: () => ui.choose() }, 'Cast off') };
    } };
}

/** Half a sheet, so that the place itself stays in view. The long story waits behind a button. */
function discovery(ui, p) {
  const { game } = ui; let more = false, on = false; const go = () => ui.choose();
  return { kind: 'event', wrap: 'low', cls: 'discovery', closable: false, cancel: go, onOpen: () => ui.audio.play('fanfare'),
    build: ({ refresh }) => ({ side: h('div.plate', null, sightPlate(p.sight), h('p.plate-no', null, `${p.count} of ${p.total}`)), body: [
      h('p.kicker', null, p.secret ? 'A sealed page is open' : `Discovery: ${p.sight.kind}`), h('h2.big', null, p.sight.name), h('p.story', null, more ? p.sight.lore : p.sight.short), p.wild || p.secret ? h('p.note.when', null, icon('sun'), ` ${p.sight.when}`) : null,
      more ? null : h('button.linky', { data: { k: 'more' }, onClick: () => { more = true; ui.audio.play('page'); refresh(); } }, icon('book'), 'Read more'),
      rewardRow([['fame', `+${p.reward.fame} fame`], ['adventurers', `+${p.reward.xp} exp`], ['library', `${p.reward.report} crowns due`], ...(p.extra || []).map((t) => ['coin', t])]),
      p.lead ? h('div.lead', null, icon('spyglass'), h('p', null, p.lead.text, h('small', null, p.lead.fresh ? `${p.lead.name}: ringed on your chart` : `${p.lead.name}: already on your chart`)), h('button.btn.small', { 'aria-pressed': String(on), data: { k: 'lead' }, onClick: () => { on = !on; game.track(on ? `area:${p.lead.to}` : null); refresh(); } }, on ? 'Following' : 'Follow')) : null,
      p.set ? h('div.setline', { class: p.set.done ? 'done' : '' }, h('span', null, h('b', null, p.set.name), p.set.done ? ` is complete! ${p.set.done.gold} crowns, fame +${p.set.done.fame}. ${p.set.done.perk}` : `: ${p.set.got} of ${p.set.of}`), pips(p.set.got, p.set.of)) : null],
      foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: go }, p.wild ? 'Add it to your nature notes' : p.secret ? 'Break the seal' : 'Draw it in the Rutter') }) };
}
export const pips = (n, of) => h('span.pips', { 'aria-hidden': 'true' }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })));

/** Home again: one button settles everything, or tick the lines one by one. */
function arrival(ui, p) {
  const { game } = ui, plan = game.settlePlan(), off = new Set(); let lines = false, said = null;
  const leave = () => ui.choose(p.done), sum = () => plan.reduce((n, l) => n + (off.has(l.id) ? 0 : l.gold), 0), signed = (n) => h('span.sum', { class: n >= 0 ? 'up' : 'down' }, `${n >= 0 ? '+' : '−'}${fmt(Math.abs(n))}`);
  const all = (refresh) => { const r = game.settle(plan.filter((l) => !off.has(l.id)).map((l) => l.id)); ui.audio.play('coin'); said = r; refresh(); };
  return { kind: 'event', cls: 'arrival narrow', icon: 'harbour', kicker: `${p.days > 1 ? `${p.days} days` : 'A day'} at sea`, title: p.towed ? 'Home, on a rope' : 'Home to London', purse: true, closable: false, cancel: leave,
    build({ refresh }) {
      const n = plan.length - off.size;
      return { body: [
        h('p.story', null, `${p.found ? `You found ${p.found} new ${p.found === 1 ? 'sight' : 'sights'}. ` : ''}The crew's wages came to ${fmt(p.wages)} crowns.${p.short ? ' You could not pay them in full, and they noticed.' : ''}`),
        said ? h('p.callout', null, icon('check'), ` All done. Your purse is ${fmt(Math.abs(said.gold))} crowns ${said.gold >= 0 ? 'heavier' : 'lighter'}, and the clerks have gone back to their tea.`)
          : plan.length ? [h('h3', null, 'Clerks on the quay', h('button.linky', { data: { k: 'lines' }, onClick: () => { lines = !lines; if (!lines) off.clear(); refresh(); } }, lines ? 'Do all' : 'Line by line')),
            h('ul.settle', { class: lines ? 'pick' : '' }, plan.map((l) => { const inner = [h('span.gicon', null, icon(l.icon)), h('span.gname', null, h('b', null, l.label), h('small', null, l.note)), signed(l.gold)], on = !off.has(l.id); return h('li', { class: on ? '' : 'off' }, lines ? h('button', { 'aria-pressed': String(on), data: { k: `l-${l.id}` }, onClick: () => { on ? off.add(l.id) : off.delete(l.id); refresh(); } }, h('span.tick', null, on ? icon('check') : null), inner) : inner); }))] : h('p.note', null, 'Nothing to sell, nothing to mend, nothing to claim. The clerks are a little hurt.'),
        h('p.news', null, icon('quest'), h('span', null, p.news))],
        foot: said || !plan.length ? h('button.btn.primary.wide', { data: { k: 'go', g: 'on' }, onClick: leave }, 'Where next?')
          : h('div.row', null, h('button.btn.primary.grow', { disabled: !n, data: { k: 'go' }, onClick: () => all(refresh) }, n === plan.length ? 'Do it all' : `Do these ${n}`, h('b', null, `${sum() >= 0 ? '+' : '−'}${fmt(Math.abs(sum()))}`)), h('button.btn', { data: { k: 'skip' }, onClick: leave }, 'Later')) };
    } };
}

/** Three cards: one adventure, one trade, one fight. The chosen one becomes the goal on the HUD, chart and beacon. */
const NAME = { adventure: 'Explore', trade: 'Trade', battle: 'Fight' };
function nextSheet(ui, p) {
  const { game } = ui, st = {}; let cards, talk, pick;
  const load = () => { ({ cards, talk } = game.whereNext()); const tr = game.state.quests.tracked; pick = (tr && cards.find((c) => c.track === tr)) || (!tr && cards.find((c) => c.story)) || null; }; load();
  const leave = (fn) => { ui.choose(() => { p.done?.(); fn?.(); }); };
  const load2 = () => (pick?.career === 'trade' && !st.noload ? game.loadAdvice(pick.region) : []);
  const crew = () => (pick?.career === 'battle' && !st.nohands ? game.crewAdvice() : null);
  const stow = () => { if (settle() === false) return false; const c = crew(); if (c) game.hire(c.n); st.nohands = true; for (const l of load2()) game.marketBuy(l.id, l.n); st.noload = true; };
  const settle = () => { if (!pick) return true; const r = game.takeNext(pick); if (!r.ok) ui.toast(r.msg || 'That work has gone.', 'bad'); return r.ok; };
  return { kind: 'event', cls: 'nextsheet', icon: 'chart', kicker: 'The chart is out', title: () => (st.work ? 'Work on the boards' : 'Where next?'), purse: true, cancel: () => { settle(); leave(); },
    build({ refresh }) {
      if (st.work) { const list = ['adventurers', 'merchants', 'admiralty'].flatMap((g) => game.commissions(g).map((q) => [g, q]));
        return { body: [h('h3', null, 'Commissions from the three guilds', h('span.h-note', null, `${game.state.quests.active.length} of 4 taken`)), h('ul.quests', null, list.map(([g, q]) => h('li.quest', null, h('div.q-top', null, h('b', null, q.title), money(q.reward.gold)), h('p', null, q.text), h('div.q-foot', null, h('span.tag', null, icon(g), q.giver), h('button.btn', { data: { k: `ac-${q.id}` }, onClick: () => { const r = game.acceptQuest(g, q.id); if (!r.ok) ui.toast(r.msg || 'That work has gone.', 'bad'); else ui.audio.play('page'); refresh(); } }, 'Take it')))))],
          foot: h('button.btn.primary.wide', { data: { k: 'back' }, onClick: () => { st.work = false; load(); refresh(); } }, 'Back to the chart') }; }
      const hands = pick?.career === 'battle' ? game.crewAdvice() : null;
      const ware = pick?.career === 'trade' ? game.loadAdvice(pick.region) : [];
      const days = pick ? Math.min(26, Math.max(7, Math.ceil(pick.days * 1.5) + 3)) : game.goalDays();
      return { body: [
        talk ? h('div.lead.talkline', null, icon(talk.building || 'quest'), h('p', null, talk.text, h('small', null, 'The Albion Rutter, in the city')), h('button.btn.small', { data: { k: 'talk' }, onClick: () => { game.track(null); leave(); } }, 'Walk there')) : null,
        h('div.ways', { role: 'radiogroup', 'aria-label': 'Where next' }, cards.map((c) => h('button.way', { role: 'radio', 'aria-checked': String(pick === c), class: `w-${c.career}`, data: { k: `w-${c.career}` }, onClick: () => { pick = pick === c ? null : c; refresh(); } },
          h('span.w-top', null, icon(c.career), h('b', null, NAME[c.career]), h('small', null, c.tag)), h('strong', null, c.title), h('span.w-hook', null, c.hook),
          h('span.w-facts', null, money(c.pay), h('span', null, `${c.days} days, about ${c.minutes} min`), h('span', { class: `risk r${c.risk}` }, c.riskText)), c.advance ? h('span.w-adv', null, `The guild lends you ${c.advance} for goods, free`) : null, c.warn ? h('span.w-warn', null, c.warn) : null))),
        ware.length ? h('button.ware', { role: 'checkbox', 'aria-checked': String(!st.noload), data: { k: 'ware' }, onClick: () => { st.noload = !st.noload; refresh(); } }, h('span.tick', null, st.noload ? null : icon('check')), h('span', null, h('b', null, `Load ${ware.map((l) => `${l.n} ${l.name}`).join(' and ')}`), h('small', null, 'Foreign ships there pay well for it')), money(ware.reduce((n, l) => n + l.cost, 0))) : null,
        hands ? h('button.ware', { role: 'checkbox', 'aria-checked': String(!st.nohands), data: { k: 'hands' }, onClick: () => { st.nohands = !st.nohands; refresh(); } }, h('span.tick', null, st.nohands ? null : icon('check')), h('span', null, h('b', null, `Hire ${hands.n} more hands`), h('small', null, 'Boarding is won by numbers')), money(hands.cost)) : null,
        h('button.linky', { data: { k: 'work' }, onClick: () => { st.work = true; refresh(); } }, icon('letter'), 'See all the work on the boards')],
        foot: departFoot(ui, st, refresh, { days, before: stow, extra: load2().reduce((n, l) => n + l.cost, 0) + (crew()?.cost || 0), room: load2().reduce((n, l) => n + l.n, 0), after: () => p.done?.(), other: h('button.btn', { data: { k: 'go' }, onClick: () => { settle(); leave(); } }, 'Walk in London') }) };
    } };
}

export function panelSheet(ui, p) {
  const { game } = ui;
  if (p.type === 'barter') return barter(ui, p);
  if (p.type === 'letter') {
    let i = 0; const person = p.person || (p.who && personById[p.who]), last = () => i >= p.pages.length - 1, done = () => ui.choose(p.choices[0].run);
    const all = !person; // letters show whole, talk goes line by line
    return { kind: 'letter', cls: person ? 'talk' : 'letter narrow', icon: person ? null : 'letter', kicker: person ? `${person.name}, ${person.role}` : null, title: p.title, closable: false, cancel: () => { if (all || last()) done(); else { i = p.pages.length - 1; ui.top()?.refresh(); } },
      build({ refresh }) {
        const text = all ? p.pages.map((t) => h('p', null, t)) : [h('p.say.big', { 'aria-live': 'polite' }, `"${p.pages[i]}"`), p.pages.length > 1 ? h('div.dots', { 'aria-hidden': 'true' }, p.pages.map((_, n) => h('i', { class: n === i ? 'on' : '' }))) : null];
        return { side: person ? h('div.host', null, portrait(person, ui.art, 'large')) : null, body: [text, all || last() ? rewardList(p.rewards) : null],
          foot: h('button.btn.primary.wide', { data: { k: 'go', g: `go${i}` }, onClick: () => { if (all || last()) done(); else { i++; ui.audio.play('page'); refresh(); } } }, all || last() ? p.choices[0].label : 'Go on') };
      } };
  }
  if (p.type === 'talk') return { kind: 'talk', cls: 'talk', kicker: p.person.role, title: p.person.name, cancel: cancelOf(ui, p),
    build: () => ({ side: h('div.host', null, portrait(p.person, ui.art, 'large')), body: [h('p.say.big', null, `"${p.text.replace(/^"|"(?= It is marked)/g, '').replace(/"$/, '')}"`), rewardList(p.rewards), choices(ui, p.choices)] }) };
  if (p.type === 'event') return { kind: 'event', cls: `event narrow ${p.good === false ? 'bad' : p.outcome ? 'good' : ''}`, icon: p.icon, title: p.title, closable: !!cancelOf(ui, p), cancel: cancelOf(ui, p),
    build() {
      const s = game.state.ship, d = game.supplyDays(), st = game.shipStats();
      const mate = p.say && personById[p.say.who];
      return { body: [h('p.story', null, p.text), mate ? h('div.matesay', null, portrait(mate, ui.art), h('p', null, h('b', null, p.say.name), `"${p.say.text}"`)) : null, rewardList(p.rewards), p.meter ? bar(p.meter.label, p.meter.value, p.meter.max) : null,
        p.stats ? h('div.ministats', null, [['water', `${Math.floor(d.water)} days`], ['food', `${Math.floor(d.food)} days`], ['hull', `${Math.ceil(s.hull)}/${st.maxHull}`], ['fatigue', `${Math.round(s.fatigue)}% tired`], ['crew', `${s.crew} hands`]].map(([ic, t]) => h('span', null, icon(ic), t))) : null,
        choices(ui, p.choices)] };
    } };
  if (p.type === 'roll') return rollSheet(ui, p, { choices, rewardList });
  if (p.type === 'trait') return traitSheet(ui, p);
  if (p.type === 'boarding') return { kind: 'event', cls: 'event boarding narrow', icon: 'swords', title: p.title, closable: false, cancel: cancelOf(ui, p),
    build: () => ({ body: [h('div.versus', null, bar(p.us.name, p.us.now, p.us.max, 'us'), h('b.vs', null, 'v'), bar(p.them.name, p.them.now, p.them.max, 'them')), h('p.story', null, p.text), choices(ui, p.choices)] }) };
  if (p.type === 'battle') return { kind: 'event', cls: 'event good narrow', icon: p.result === 'captured' ? 'flag' : 'swords', kicker: p.result === 'captured' ? (p.yielded ? 'They yield' : 'Boarded and taken') : 'Victory', title: p.title, closable: false, cancel: cancelOf(ui, p),
    onOpen: () => ui.audio.play('fanfare'),
    build: () => ({ body: [h('p.story', null, p.note || (p.villain ? `${p.captain} will trouble these waters no more.` : p.kind === 'pirate' ? 'The sea is a little quieter tonight. Your crew are not.' : 'An honest ship lies still under your guns. Nobody cheers.')),
      rewardRow([p.gold ? ['coin', `${fmt(p.gold)} crowns${p.result === 'captured' && p.choices.length > 1 ? ' aboard' : ''}`] : null, ['fame', `${p.fame >= 0 ? '+' : ''}${p.fame} fame`], ['admiralty', `${p.xp} battle experience`], p.lost ? ['crew', `${p.lost} of your crew lost`] : null, ...(p.taken ? p.taken.map((t) => ['barrel', t]) : p.goods.map((g) => [GOODS[g.id].icon, `${g.qty} ${g.name}`]))]), choices(ui, p.choices)] }) };
  if (p.type === 'discovery') return discovery(ui, p);
  if (p.type === 'next') return nextSheet(ui, p);
  if (p.type === 'levelup') return { kind: 'event', cls: 'event good narrow levelup', icon: p.career, kicker: `${{ adventure: 'Adventure', trade: 'Trade', battle: 'Battle' }[p.career]} level ${p.level}`, title: p.perk.name, closable: false, cancel: () => ui.choose(), onOpen: () => ui.audio.play('fanfare'),
    build: () => ({ body: [h('p.story', null, p.perk.text), p.point ? h('p.note', null, 'You also have a skill point to place, in the journal under Captain.') : null], foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: () => ui.choose() }, 'Very good') }) };
  if (p.type === 'arrival') return arrival(ui, p);
  if (p.type === 'ending') return { kind: 'event', cls: 'discovery ending', closable: false, cancel: () => ui.choose(), onOpen: () => ui.audio.play('fanfare'),
    build: () => ({ side: h('div.plate', null, h('div.host', null, portrait({ id: 'player', name: game.state.player.name, look: game.state.player.avatar }, null, 'large'))), body: [h('p.kicker', null, 'The end of the story, and not of the voyage'), h('h2.big', null, 'The Albion Rutter'), h('p.story', null, `The book is safe, the debt is paid, and Barnaby has already found fault with your cooking. ${game.state.player.name} is a name that people in London now spell correctly.`), h('p.story', null, `The Rutter holds ${Object.keys(game.state.discoveries).length} of ${game.sights.length} sights. The guilds have work, the shipyard has bigger ships, and Black Sorley is still loose in the north.`)],
      foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: () => ui.choose() }, 'Fill the blank pages') }) };
  console.warn('[ui] unknown panel', p.type); return null;
}

let pictures = null;
/** Painted plates (art slots `plate-<id>`) take the place of the engraved ones when they are installed. */
export const usePictures = (a) => { pictures = a; };
/** A small engraved plate for each kind of sight. */
export function sightPlate(sight, unknown) {
  const url = !unknown && pictures?.url?.(`plate-${sight.id}`); if (url) return h('img.plate-svg.painted', { src: url, alt: '', loading: 'lazy' });
  const s = (d, o = {}) => svg('path', { d, fill: 'none', stroke: '#27333a', 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o });
  const F = '#f3e8c8', S = '#d8c58f';
  const art = {
    cliffs: [s('M8 78V40l8-5 12 2 8-9 16 1 10-6 14 6 12 1 12 12v36z', { fill: F }), s('M18 42v30M28 40v34M37 34v38M46 38v34M56 34v40M66 32v38M76 36v36M86 40v32M94 50v24', { 'stroke-width': 0.8 }), s('M8 39c10-10 18-7 28-12 12-6 24-7 36-1 14 0 22 6 28 16', { 'stroke-width': 2.4 })],
    arch: [s('M10 78V44c12-12 34-22 56-14 14 4 20 14 20 26v22H72c2-16-4-26-16-26S40 62 42 78z', { fill: F }), s('M18 46c14-10 30-14 46-9M16 56c6-5 12-7 18-8M76 50c4 8 4 18 3 26M22 66h12', { 'stroke-width': 0.8 })],
    stack: [s('M12 78V46l10-6 10 6 2 32z', { fill: F }), s('M50 78l3-46 8-8 9 8 4 46z', { fill: F }), s('M84 78l2-22 6-3 5 4 1 21z', { fill: F }), s('M18 46v28M26 46v28M58 34v40M65 34l2 40M90 58v18', { 'stroke-width': 0.8 })],
    castle: [s('M14 78V48h14V34h-3v-7h5v4h5v-4h5v4h5v-4h5v7h-3v14h20V38h-3v-7h5v3h5v-3h5v3h5v-3h5v7h-3v40z', { fill: F }), s('M50 78V66a6 6 0 0 1 12 0v12M37 40v6M80 46v6M20 56h8M70 58h8', { 'stroke-width': 1 }), s('M37 27V14l12 3-12 4', { fill: '#b5351c' })],
    abbey: [s('M20 78V34l8-10 8 10v10h30V30l9-14 9 14v48z', { fill: F }), s('M41 78V60a5 5 0 0 1 10 0v18M56 78V60a5 5 0 0 1 10 0v18M25 40a3 5 0 0 1 6 0v12h-6zM71 38a4 7 0 0 1 8 0v16h-8zM75 16v-7M72 11h6', { 'stroke-width': 1.1 })],
    lighthouse: [s('M44 78l3-48h16l3 48z', { fill: F }), s('M45 30l10-14 10 14z', { fill: S }), s('M52 40h6v8h-6zM51 56h8M50 66h10', { 'stroke-width': 1 }), s('M8 78c14-10 26-12 38-11M64 67c12 0 26 3 38 11', { fill: 'none' })],
    wreck: [s('M16 66l60-14 14-10-4 24-18 12H30z', { fill: S }), s('M44 58L36 18M37 24l20 2 4 16M64 54l10-26', {}), s('M28 66l50-12M34 73l44-10', { 'stroke-width': 0.8 })],
    whale: [s('M12 70c6-24 40-30 62-16 8 5 14 4 18-6l8-6-1 10 5 7-10-1c-6 14-16 20-30 20H20c-6 0-9-3-8-8z', { fill: F }), s('M14 72c12 4 28 4 40 1M40 44c-1-8-6-12-12-12M40 44c1-8 6-12 12-12', { 'stroke-width': 1.1 })],
    seals: [s('M12 78c0-14 6-26 16-30 6-3 12 2 10 8-1 5 6 10 18 12s24 3 30 10z', { fill: F }), s('M58 68c2-10 6-18 14-20 6-1 10 4 8 9-1 5 8 8 14 21', { fill: S }), s('M34 50v1M28 56l-7 1M29 58l-7 3M77 52v1', { 'stroke-width': 1.6 })],
    puffins: [s('M34 78c-8-8-10-24-4-34 4-8 14-10 20-4 6 5 8 24-2 38z', { fill: F }), s('M50 44l16 4-4 6-12 1z', { fill: '#b5351c' }), s('M34 78c-8-8-10-24-4-34 3-6 9-9 14-8-10 10-10 30 0 42z', { fill: '#27333a' }), s('M76 78c-4-6-5-14-1-20 4-5 11-4 13 1 2 6 0 13-4 19z', { fill: F }), s('M46 46v1M40 78v5M46 78v5', { 'stroke-width': 2 })],
    island: [s('M8 78c6-14 14-16 22-18 6-14 14-26 24-26s16 14 22 26c10 2 18 8 26 18z', { fill: F }), s('M44 44c4 8 2 20-4 30M58 40c4 12 10 24 18 34M30 62c4 4 4 10 2 14', { 'stroke-width': 0.8 }), s('M22 30q4-4 7 0 3-4 7 0M76 22q4-4 7 0 3-4 7 0', { 'stroke-width': 1.200 })],
    ruin: [s('M12 78V44l8-4 3 6 7-2v16l12-2V34l6-6 6 4v20l14 2V40l10 4 2 8 8 2v24z', { fill: F }), s('M46 78V62a5 5 0 0 1 10 0v16M18 56h6M72 58h8M34 68h8', { 'stroke-width': 1 })],
    sandbank: [s('M6 74c18-12 34-16 50-15s34 6 48 15c-26 6-70 6-98 0z', { fill: S }), s('M24 68c12-4 22-5 32-5M40 72c14-3 28-3 40-1', { 'stroke-width': 0.8 }), s('M62 60l6-28M64 50l12-4M66 40l-10-4', {})],
    needles: [s('M10 78V38l12-6 8 12 2 34z', { fill: F }), s('M40 78l4-26 6-4 6 6 2 24z', { fill: F }), s('M64 78l3-44 4-6 3 7 3 43z', { fill: F }), s('M86 78l2-20 6-4 4 8 1 16z', { fill: F }), s('M17 40v34M48 54v20M71 40v36M92 60v16', { 'stroke-width': 0.800 })],
    causeway: [s('M10 78V60h12V50h12V42h12V34h12v8h12v8h12v10h12v18z', { fill: F }), s('M22 60v18M34 50v28M46 42v36M58 42v36M70 50v28M82 60v18M10 60l6-4 6 4M22 50l6-4 6 4M34 42l6-4 6 4M46 34l6-4 6 4M58 42l6-4 6 4M70 50l6-4 6 4M82 60l6-4 6 4', { 'stroke-width': 1 })],
    tower: [s('M22 78V30l10-12 10 12v48z', { fill: F }), s('M64 78V30l10-12 10 12v48z', { fill: F }), s('M42 78V54h22v24z', { fill: S }), s('M29 38h6v8h-6zM71 38h6v8h-6zM29 56h6v8h-6zM71 56h6v8h-6zM32 18v-6M74 18v-6', { 'stroke-width': 1 })],
    fossil: [s('M55 78a30 30 0 1 1 28-32c0 14-10 22-20 22-9 0-16-7-16-15 0-7 5-12 11-12s9 4 9 8-3 6-6 6', { fill: F }), s('M55 78l1-10M36 71l6-8M27 56l10-3M28 38l9 5M40 25l5 9M58 20l-1 11M74 29l-7 8M82 44l-10 2', { 'stroke-width': 1 })],
    whirlpool: [s('M6 60c14-14 84-14 98 0-6 18-92 18-98 0z', { fill: F }), s('M18 60c12-9 62-9 74 0-8 11-58 11-66 1 8-6 46-6 54 0-8 6-36 6-40 0 6-3 20-3 26 0', { 'stroke-width': 1.2 }), s('M14 40q6-6 10 0 4-6 10 0M66 34q6-6 10 0 4-6 10 0', { 'stroke-width': 1.200 })],
  };
  const D = '#27333a', thin = { 'stroke-width': 1 };
  Object.assign(art, {
    puffin: art.puffins,
    porpoise: [s('M14 74c8-26 34-38 56-26 10 5 16 14 20 26z', { fill: D }), s('M44 43c4-9 9-12 16-13-2 6-1 11 3 16z', { fill: D }), s('M14 74c10-6 22-7 34 0', { fill: F }), s('M24 60v1', { stroke: F, 'stroke-width': 3 }), s('M22 40c-2-8-6-10-10-10M24 38c1-8 5-12 10-13', thin)],
    dolphin: [s('M8 58c4-3 8-5 13-6 10-16 30-22 50-14 12 5 20 14 24 26l8 8-11-1-8 7-1-11c-12-10-26-13-42-9-10 3-22 4-33 0z', { fill: D }), s('M21 54c14-6 26-5 34 2-8 4-22 6-34-2z', { fill: '#d8b867' }), s('M48 32c2-9 8-14 16-15-2 7-1 13 3 19z', { fill: D }), s('M26 50v1', { stroke: F, 'stroke-width': 2.4 })],
    shark: [s('M6 62c6-14 24-20 48-19 20 1 32 7 42 17l10-14-2 20 3 12-13-9c-14 8-32 10-52 8-18-2-32-6-36-15z', { fill: S }), s('M50 43c2-12 8-18 16-20-2 8 0 14 4 21z', { fill: S }), s('M6 62c10-5 18-4 22 3-6 5-16 6-22-3z', { fill: D }), s('M34 55c-2 5-2 9 0 14M39 54c-2 6-2 10 0 16M44 54c-2 6-2 11 0 17', thin), s('M26 53v1', { 'stroke-width': 2.4 })],
    shearwater: [s('M4 34c20-4 34 0 48 12 4-2 8-2 12 0 12-16 24-22 42-24-14 8-24 18-32 32-4 6-12 9-20 6-8 0-12-4-14-10C32 40 20 35 4 34z', { fill: D }), s('M44 52c6-3 14-3 22 0-4 6-14 8-22 0z', { fill: F }), s('M43 53l-8 1 7 3', {}), s('M10 74q8-5 16 0t16 0 16 0 16 0 16 0', thin)],
    brent: [s('M22 66c4-12 20-18 38-15 12 2 22 6 32 4-2 14-16 23-36 23-18 0-30-4-34-12z', { fill: '#6d665d' }), s('M22 66c6-4 6-14 2-24-3-9 1-17 9-18 7 0 11 6 9 13-2 10-1 16 6 20-8 6-18 10-26 9z', { fill: D }), s('M26 26l-9 4 9 3', { fill: D }), s('M25 45c5 3 9 3 14 1', { stroke: F, 'stroke-width': 3 }), s('M80 58c6 1 10 0 14-2-3 7-8 11-14 13z', { fill: F }), s('M48 62c10 4 20 4 30 0', thin)],
    pups: [s('M10 78c2-14 14-24 30-24 4-10 14-14 23-10 8 4 10 13 6 20 14 0 26 5 32 14z', { fill: '#fffaf0' }), s('M50 56v1M62 56v1', { 'stroke-width': 3.4 }), s('M54 63h5l-2.500 3zM56 66v3M44 62l-9-2M44 66l-9 2M68 62l9-3M68 66l9 1', thin), s('M22 72c6-4 12-4 18 0M78 72c5-2 9-1 13 2', thin)],
    thrift: [s('M6 80c14-12 30-16 50-15s36 5 48 15z', { fill: '#7d8f56' }), ...[[24, 44, 9], [40, 32, 10], [56, 42, 9], [72, 30, 10], [88, 46, 9]].flatMap(([x, y, q]) => [s(`M${x} ${y + q}C${x + 2} ${y + 24} 54 60 ${x > 56 ? x - 8 : x + 8} 70`, thin), s(`M${x - q} ${y}a${q} ${q * 0.8} 0 1 1 ${q * 2} 0q-${q} 8-${q * 2} 0z`, { fill: '#e58bb0' })])],
    seafire: [s('M4 10h102v76H4z', { fill: '#12303f', stroke: 'none' }), s('M8 60q12-9 24 0t24 0 24 0 24 0M10 72q12-8 24 0t24 0 24 0 22 0', { stroke: '#6fdcff', 'stroke-width': 2.6 }), s('M22 48v1M36 52v1M50 46v1M64 53v1M80 47v1M93 53v1M30 66v1M58 66v1M86 66v1', { stroke: '#c9f6ff', 'stroke-width': 3.4 }), s('M20 20v1M44 16v1M70 24v1M92 18v1M56 30v1', { stroke: '#fff', 'stroke-width': 1.8 })],
  });
  const night = (c = '#12303f') => s('M4 10h102v76H4z', { fill: c, stroke: 'none' }), blue = { stroke: '#8fd0ff', fill: '#e9f6ff', 'stroke-width': 1.4 };
  Object.assign(art, {
    wisps: [night(), s('M10 84l4-22M18 84l2-28M26 84l-3-20M38 84l4-26M48 84l-2-18M60 84l3-24M70 84l-1-16M82 84l4-27M92 84l-3-20M100 84l1-14', { stroke: '#7d8f56' }), ...[[28, 40, 6], [52, 28, 8], [78, 44, 5], [92, 24, 4]].map(([x, y, q]) => s(`M${x} ${y - q * 2}c${q} ${q} ${q} ${q * 2} 0 ${q * 2.4}c${-q} ${-q * 0.4} ${-q} ${-q * 1.4} 0 ${-q * 2.4}z`, blue))],
    mirage: [s('M4 44c16-10 24-6 36-10s20-8 32-2 22 4 34 2v12H4z', { fill: F }), s('M26 38v-12M20 20l12 12M32 20L20 32M70 30V16M66 30V18h8v12M66 18l4-7 4 7', { 'stroke-width': 1.1 }), s('M44 50l0-9 6 9zM84 48v-9l6 9z', { fill: '#fffaf0', 'stroke-width': 1 }), s('M10 56h26M46 56h40M20 62h52', { 'stroke-width': 0.8, stroke: '#1c5a70' })],
    bells: [s('M4 30q9-8 17 0t17 0 17 0 17 0 17 0 17 0', { stroke: '#1c5a70', 'stroke-width': 2 }), s('M38 86V46l17-14 17 14v40z', { fill: S }), s('M44 86V54h22v32', { fill: D }), s('M55 56v5M48 74c3-2 3-6 3-9 1-5 7-5 8 0 0 3 0 7 3 9zM54 77h3', { fill: '#d9b45a', stroke: '#d9b45a', 'stroke-width': 1.4 }), s('M30 62c-5 4-5 10 0 14M80 62c5 4 5 10 0 14M24 58c-8 6-8 16 0 22M86 58c8 6 8 16 0 22', { 'stroke-width': 1 })],
    ring: [s('M4 78c18-12 34-14 51-14s33 2 51 14v8H4z', { fill: S, stroke: 'none' }), ...[[20, 62], [28, 56], [38, 52], [50, 50], [62, 50], [74, 53], [84, 57], [91, 63], [24, 70], [36, 75], [50, 78], [64, 78], [77, 75], [87, 70]].map(([x, y]) => s(`M${x} ${y}v-14h5v14z`, { fill: D })), s('M52 70V52h7v18zM55 52l-9-9M55 52l-2-13M56 52l5-12M57 52l10-7', { fill: D })],
    elmo: [night('#17233d'), s('M55 86V30M34 44h42M55 30l-34 56M55 30l34 56', { stroke: '#c9b98a' }), ...[[55, 26, 8], [34, 42, 5], [76, 42, 5]].map(([x, y, q]) => s(`M${x} ${y - q * 2}c${q} ${q} ${q * 0.8} ${q * 2} 0 ${q * 2.2}c${-q * 0.8} ${-q * 0.2} ${-q} ${-q * 1.2} 0 ${-q * 2.2}z`, blue)), s('M92 12l-6 12h6l-5 13', { stroke: '#f7e7a8' })],
    geese: [s('M6 54c30-12 62-12 98-20l1 9c-34 8-66 10-98 21z', { fill: '#8a6f52' }), ...[[18, 58], [30, 54], [42, 52], [54, 50], [66, 48], [78, 45], [90, 42]].map(([x, y], i) => s(`M${x} ${y}v${8 + (i % 3) * 4}m-3 3q3-6 6 0q0 6-3 7q-3-1-3-7z`, { fill: '#fffaf0', 'stroke-width': 1 })), s('M60 84c2-10 14-14 26-10l8-2-6 10c-6 6-22 8-28 2z', { fill: '#9aa3a8' }), s('M62 78c-5-6-3-14-7-18l-7 2', { stroke: D, 'stroke-width': 4 }), s('M54 60l-3 1', { stroke: '#fffaf0', 'stroke-width': 3 })],
    aurora: [night(), s('M10 50c10-20 14-8 24-26s16 2 28-12 22 6 38-4v22c-14 8-22 0-34 14s-18 0-28 18-16 4-28 12z', { fill: '#3fd08a', stroke: 'none', opacity: 0.55 }), s('M18 52V30M28 48V22M40 40V16M52 34V12M64 30V10M76 28V12M88 24V10M98 22V8', { stroke: '#c6ffe0', 'stroke-width': 1 }), s('M10 60c10-6 18-8 28-18s16-2 28-18 20-6 34-14', { stroke: '#e2557e', 'stroke-width': 1.6 }), s('M22 74v1M46 66v1M70 58v1M92 48v1', { stroke: '#fff', 'stroke-width': 2.4 })],
  });
  const g = svg('svg', { viewBox: '0 0 110 96', class: `plate-svg${unknown ? ' unknown' : ''}`, 'aria-hidden': 'true' });
  if (unknown === 'outline') { g.append(...(art[sight.model] || art.island)); for (const q of g.querySelectorAll('path')) { q.setAttribute('fill', '#8d8264'); q.setAttribute('stroke', '#8d8264'); } g.classList.replace('unknown', 'outline'); return g; }
  if (unknown) { const t = svg('text', { x: 55, y: 66, 'text-anchor': 'middle', 'font-size': 44, fill: '#27333a', opacity: 0.4 }); t.textContent = '?'; g.append(t); return g; }
  g.append(...(art[sight.model] || art.island), s('M4 82c8 0 8-4 14-4s8 4 14 4 8-4 14-4 8 4 14 4 8-4 14-4 8 4 14 4 8-4 14-4', { stroke: '#1c5a70' }), s('M12 89c8 0 8-3 14-3s8 3 14 3 8-3 14-3 8 3 14 3 8-3 14-3 8 3 14 3', { stroke: '#1c5a70', 'stroke-width': 1 }));
  return g;
}

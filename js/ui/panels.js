/** Sheets for everything the game sends as a panel: talk, letters, events, barter, battle, rewards. */
import { heartRow } from './hearts.js';
import { h, svg, icon, fmt, pct, money } from './dom.js';
import { portrait } from './portrait.js';
import { GOODS } from '../game/data/goods.js';
import { personById } from '../game/data/people.js';
import { harbourById } from '../core/geo.js';
import { departFoot } from './buildings.js';
import { checkEl, tags, rollSheet, traitSheet } from './dice.js';
import { vignette } from './vignette.js';
import { oceanMap } from './west.js';
import { board } from './board.js';
import { discoverySheet, linkSheet } from './discovery.js';
import { dyingSheet, lifeSheet, seasonSheet } from './life.js';

export const oddsWord = (p) => (p > 0.85 ? 'Almost certain' : p > 0.68 ? 'Likely' : p > 0.5 ? 'Better than even' : p > 0.35 ? 'Doubtful' : p > 0.15 ? 'Unlikely' : 'A prayer');
const oddsEl = (p) => h('span.odds', { class: p > 0.65 ? 'hi' : p > 0.4 ? 'mid' : 'lo' }, `${oddsWord(p)}, ${pct(p)}`);
export function choices(ui, list) {
  return h('div.choices', null, list.map((c, i) => h('button.choice', { disabled: c.disabled, class: `${i === 0 && !c.quiet ? 'primary' : ''} ${c.quiet ? 'quiet' : ''} ${c.star ? 'star' : ''}`, data: { k: `c${i}` }, onClick: () => ui.choose(c.run) },
    c.icon ? icon(c.icon) : null, h('span.c-main', null, h('b', null, c.label), c.hint ? h('small', null, c.hint) : null, tags(c)), c.check ? checkEl(c.check) : c.odds != null ? oddsEl(c.odds) : null)));
}
const cancelOf = (ui, p) => { const c = p.choices?.find((x) => x.cancel && !x.disabled); return c ? () => ui.choose(c.run) : null; };
const bar = (label, v, max, cls = '') => h('div.meter', { class: cls }, h('div.meter-top', null, h('span', null, label), h('b', null, `${fmt(v)}${max ? ` / ${fmt(max)}` : ''}`)), h('em', null, h('i', { style: { width: `${Math.max(0, Math.min(1, v / (max || 1))) * 100}%` } })));
export const rewardRow = (items) => h('ul.rewards', null, items.filter(Boolean).map(([ic, t]) => h('li', null, icon(ic), h('span', null, t))));
const REWARD_ICON = (t) => (/ (likes that|looks away|comes aboard)$/.test(t) ? 'heart' : /easier in your mind/.test(t) ? 'morale' : /^Now open/.test(t) ? 'quill' : /crown/.test(t) ? 'coin' : /fame/.test(t) ? 'fame' : /chart/.test(t) ? 'chart' : /experience/.test(t) ? 'adventurers' : /luck/.test(t) ? 'check' : /^Fortune/.test(t) ? 'coin' : /^Clue|^It shows/.test(t) ? 'spyglass' : /^Fame/.test(t) ? 'fame' : / trusts you /.test(t) ? 'shield' : /bear arms/.test(t) ? 'shield' : /hands aboard|^The .*, (Pinnace|Flyboat|Armed|Discovery|Race|Great)|back aboard/.test(t) ? 'ship' : /^Hull/.test(t) ? 'hull' : /^Crew/.test(t) ? 'crew' : /^Food/.test(t) ? 'food' : /^Fatigue/.test(t) ? 'fatigue' : /ealth/.test(t) ? 'health' : 'morale');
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
  const flagName = { england: 'English', flanders: 'Flemish', france: 'French', denmark: 'Danish', sweden: 'Swedish', hansa: 'Hanseatic', ireland: 'Irish', scotland: 'Scottish', portugal: 'Portuguese', spain: 'Spanish', turkey: 'Turkish', zanj: 'Swahili', arab: 'Arab', gujarat: 'Gujarati', malabar: 'Malabar', chola: 'Tamil', malay: 'Malay', jawa: 'Javanese', siam: 'Siamese', junk: 'Chinese', japan: 'Japanese', korea: 'Korean', ryukyu: 'Lequian', proa: 'Chamorro', vaka: 'Islander', lakatoi: 'Motu' }[npc.flag] || 'Foreign';
  const greet = { flanders: npc.shore ? '"Everything is weighed here, Captain. You may watch. You may not touch the scales."' : '"Goedendag, Captain. Everything is for sale except the cat."', france: '"Bonjour! Look with the eyes first, then with the purse."', denmark: '"Good day. Cold day. You buy?"', sweden: '"Iron, tar and patience, Captain. We have a great deal of all three."', hansa: '"Honest weights, Captain. We are very boring about it."', ireland: '"You\'re welcome alongside. Mind the goat."', scotland: '"Aye. Prices are on the barrel. So is the dog."', portugal: '"Bom dia! From very far, for you, very cheap."', zanj: '"Karibu, karibu! Come nearer. How is the ship? How is the mother?"', arab: '"Peace be upon you. First we drink something. Then we can lie about prices."', gujarat: '"I have added it up already, Captain. Shall I tell you what you will buy?"', malabar: '"Pepper? No? Everybody says no first."', chola: '"Vanakkam, Captain. My uncle\'s prices. I am only the nephew."', malay: '"Have you eaten, Tuan? The price can wait. The rice cannot."', jawa: '"Slowly, slowly. Whoever arrives late has seen more."', siam: '"Smile first, Captain. Then we shall see who has won."', junk: '"Good price. Very good price. For whom, we shall find out."', japan: '"It has become a little cooler, has it not? Yes. And now, perhaps, the price."', korea: '"Have you eaten? Then sit down. If not, sit down all the sooner."', ryukyu: '"Mensore! We buy from everybody and sell to everybody, and so nobody has ever sunk us."', proa: '"Iron? You have got iron? Then you have got everything. Come nearer. Not so near."', vaka: '"Where from? Who is your mother? Good. Now we may trade."', lakatoi: '"Pots, Captain. Every one of them has already survived my wife\'s inspection."', england: '"Ahoy there! Trading, or only lost?"', spain: npc.shore ? '"Good morning! I have not seen you. What would you like?"' : npc.kind === 'fisher' ? '"Turtle? Fresh? Very fresh, he is still angry."' : '"Buenos días. We are not here. You are not here. Shall we begin?"' }[npc.flag] || '"Good day, Captain."', said = (npc.shore && game.G.townGreet?.()) || greet;
  const look = { build: 'broad', skin: 0xd9a27a, hair: 0x5b3a22, hairStyle: 'short', beard: 'full', ...({ zanj: { skin: 0x6f452c, hair: 0x15100d }, arab: { skin: 0xb07a50, hair: 0x1c1410 }, gujarat: { skin: 0x9a6238, hair: 0x15100d }, malabar: { skin: 0x7d4e30, hair: 0x15100d }, chola: { skin: 0x6f452c, hair: 0x15100d }, malay: { skin: 0xa8744a, hair: 0x15100d, beard: 'none' }, jawa: { skin: 0x9a6640, hair: 0x15100d, beard: 'none' }, siam: { skin: 0xb07e52, hair: 0x15100d, beard: 'none' }, junk: { skin: 0xd9aa7c, hair: 0x15100d, beard: 'short' }, japan: { skin: 0xdcb088, hair: 0x15100d, beard: 'none' }, korea: { skin: 0xdfb48c, hair: 0x15100d, beard: 'short' }, ryukyu: { skin: 0xc4926a, hair: 0x15100d, beard: 'short' }, proa: { skin: 0xa8704a, hair: 0x15100d, beard: 'none' }, vaka: { skin: 0xa06a44, hair: 0x15100d, beard: 'none' }, lakatoi: { skin: 0x6f452c, hair: 0x15100d, beard: 'none' } }[npc.flag] || {}), coat: { zanj: 0xf0e8d6, arab: 0xe6dcc4, gujarat: 0xf3ecdc, malabar: 0xefe4c8, chola: 0xd9b25a, malay: 0x2f6f5a, jawa: 0x6a4326, siam: 0xc9862c, junk: 0x2f4a7a, japan: 0x2b3a5a, korea: 0xf0ece0, ryukyu: 0x6a3f86, proa: 0xc9b48a, vaka: 0xd8c49a, lakatoi: 0xa8864e, flanders: 0x2f6a74, france: 0x54407a, denmark: 0x7d231c, sweden: 0x2f4f7a, hansa: 0x2c3846, ireland: 0x3f6b3f, scotland: 0x4a5a6b, portugal: 0xb5862c, spain: 0x8a4a2a }[npc.flag] || 0x6b4a2f, trim: 0xd9c08a, hat: 0x2b2622, hatStyle: npc.kind === 'fisher' ? 'hood' : 'flat', ruff: npc.kind !== 'fisher' };
  const town = npc.shore ? game.G.townIn?.() : null, keeper = town && town.folk.find((p) => town.houses[p.building]?.kind === 'market');
  return { kind: 'barter', cls: 'barter', purse: true, icon: npc.kind === 'fisher' ? 'fish' : 'merchants', kicker: npc.shore ? harbourById[game.G.port()].town || harbourById[game.G.port()].name : npc.kind === 'fisher' ? (npc.flag === 'spain' ? 'Turtle boat' : 'Fishing boat') : `${flagName} merchant`, title: npc.name, cancel: () => ui.choose(),
    build({ refresh }) {
      const say = (r, t) => { if (r.ok) { st.said = t; } else if (r.msg) ui.toast(r.msg, 'bad'); refresh(); };
      const sells = npc.goods.filter((g) => g.qty > 0), wants = (npc.wants || []).filter((w) => w.qty > 0), london = Object.fromEntries(game.marketList().map((m) => [m.id, m]));
      const free = game.cargoFree();
      const body = [h('h3', null, npc.shore ? 'For sale' : 'She sells', h('span.h-note', null, `Room for ${free} more`)),
        sells.length ? h('ul.goods', null, sells.map((g) => {
          const price = game.npcPrice(npc, g), sellAt = london[g.id].sell, gain = Math.round((sellAt / price - 1) * 100), max = Math.min(g.qty, free, Math.floor(game.state.player.gold / price));
          return goodRow(st, g.id, { name: GOODS[g.id].name, ic: GOODS[g.id].icon, meta: `${g.qty} ${npc.shore ? 'in the shed' : 'aboard'}. London pays ${sellAt}`, price: money(price), badge: h('span.badge', { class: gain > 8 ? 'up' : gain < 0 ? 'down' : '' }, `${gain >= 0 ? '+' : ''}${gain}%`),
            body: () => (max > 0 ? trader({ max, start: max, key: `b-${g.id}`, action: 'Buy', quote: (n) => { const back = game.marketQuote(g.id, n, 'sell').total - n * price; return { total: n * price, note: n ? `About ${fmt(Math.abs(back))} ${back >= 0 ? 'profit' : 'loss'} in London` : '', cls: back >= 0 ? 'up' : 'down' }; }, onGo: (n) => say(game.npcBuy(npc, g.id, n), '"A pleasure. Mind your fingers."') }) : h('p.note', null, free < 1 ? 'Your hold is full.' : 'You cannot afford even one.')) }, refresh);
        })) : h('p.note', null, 'The hold is empty and the master is pleased.'),
        wants.length ? h('h3', null, npc.shore ? 'Wanted' : 'She wants', h('span.h-note', null, 'London goods, at a good price')) : null,
        wants.length ? h('ul.goods', null, wants.map((w) => {
          const price = game.npcOffer(npc, w), have = game.G.have(w.id), max = Math.min(w.qty, have), cost = game.state.ship.cargo.find((c) => c.id === w.id)?.cost || 0;
          return goodRow(st, `w-${w.id}`, { name: GOODS[w.id].name, ic: GOODS[w.id].icon, meta: have ? `You have ${have}. She takes ${w.qty}` : `She takes ${w.qty}. Sold in the London market`, price: money(price), disabled: !have,
            body: () => trader({ max, start: max, key: `s-${w.id}`, action: 'Sell', quote: (n) => ({ total: n * price, note: n ? `${fmt(n * (price - cost))} profit` : '', cls: 'up' }), onGo: (n) => say(game.npcSell(npc, w.id, n), npc.shore ? '"Good. That will be gone by Friday."' : '"Just what my wife told me to find."') }) }, refresh);
        })) : null];
      const opts = game.haggleOptions(npc), talk = game.canChat(npc), id = game.shipSpeech(npc), lang = id && game.language(id);
      const side = [h('div.host', null, portrait(keeper || { id: `merchant-${npc.flag}`, name: 'The master', look }, ui.art), h('p.say', null, st.said || (npc.haggled ? '"Prices are prices, Captain."' : said))),
        lang ? h('div.speaks', null, h('p', null, icon('speech'), h('span', null, h('b', null, lang.name), `: ${lang.helper ? `${lang.helper} interprets` : lang.word.toLowerCase()}`)), talk?.ok ? h('button.btn', { data: { k: 'chat' }, onClick: () => { const r = game.chat(npc); if (r.ok) { st.said = r.text; ui.audio.play('page'); } refresh(); } }, 'Ask for news') : talk ? h('small', null, 'With a little more of it, you could ask for news') : null) : null,
        npc.kind === 'merchant' && !npc.haggled ? h('div.haggle', null, h('h3', null, 'Haggle', h('span.h-note', null, 'One try')), opts.map((o) => h('button.btn.wide', { disabled: !o.ok, data: { k: `h-${o.id}` }, onClick: () => { const r = game.haggle(npc, o.id); st.said = [h('b.rolled', { class: r.won ? 'ok' : 'no' }, `You roll ${r.roll.die}: ${r.roll.total} against ${r.roll.dc}`), h('br'), r.text]; ui.audio.play(r.won ? 'coin' : 'creak'); refresh(); } }, h('b', null, o.label), h('small', null, `${o.check.skillName} ${o.check.mod >= 0 ? '+' : '\u2212'}${Math.abs(o.check.mod)}, needs ${o.check.dc}. ${pct(o.odds)} for ${pct(o.cut)} off`)))) : null];
      return { side, body, foot: h('button.btn.wide', { data: { k: 'leave' }, onClick: () => ui.choose() }, npc.shore ? 'Back to the street' : 'Cast off') };
    } };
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
        h('p.story', null, `${p.found ? `You found ${p.found} new ${p.found === 1 ? 'sight' : 'sights'}. ` : ''}The crew's wages came to ${fmt(p.wages)} crowns.${p.short ? ' You could not pay them in full, and they noticed.' : ''}${p.dock ? ` The ship lay in dock for ${p.dock} days. ${p.spell || ''}` : ''}`),
        said ? h('p.callout', null, icon('check'), ` All done. Your purse is ${fmt(Math.abs(said.gold))} crowns ${said.gold >= 0 ? 'heavier' : 'lighter'}, and the clerks have gone back to their tea.`)
          : plan.length ? [h('h3', null, 'Clerks on the quay', h('button.linky', { data: { k: 'lines' }, onClick: () => { lines = !lines; if (!lines) off.clear(); refresh(); } }, lines ? 'Do all' : 'Line by line')),
            h('ul.settle', { class: lines ? 'pick' : '' }, plan.map((l) => { const inner = [h('span.gicon', null, icon(l.icon)), h('span.gname', null, h('b', null, l.label), h('small', null, l.note)), signed(l.gold)], on = !off.has(l.id); return h('li', { class: on ? '' : 'off' }, lines ? h('button', { 'aria-pressed': String(on), data: { k: `l-${l.id}` }, onClick: () => { on ? off.add(l.id) : off.delete(l.id); refresh(); } }, h('span.tick', null, on ? icon('check') : null), inner) : inner); }))] : h('p.note', null, 'Nothing to sell, nothing to mend, nothing to claim. The clerks are a little hurt.'),
        h('p.news', null, icon('quest'), h('span', null, p.news))],
        foot: said || !plan.length ? h('button.btn.primary.wide', { data: { k: 'go', g: 'on' }, onClick: leave }, 'Where next?')
          : h('div.row', null, h('button.btn.primary.grow', { disabled: !n, data: { k: 'go' }, onClick: () => all(refresh) }, n === plan.length ? 'Do it all' : `Do these ${n}`, h('b', null, `${sum() >= 0 ? '+' : '−'}${fmt(Math.abs(sum()))}`)), h('button.btn', { data: { k: 'skip' }, onClick: leave }, 'Later')) };
    } };
}

/** Up to three adventures as cards, and one line each for trade and for a fight. The chosen one becomes the goal on the HUD, chart and beacon. */
const NAME = { adventure: 'Explore', trade: 'Trade', battle: 'Fight' };
function nextSheet(ui, p) {
  const { game } = ui, st = {}; let cards, side, talk, pick;
  const load = () => { ({ cards, side, talk } = game.whereNext()); const tr = game.state.quests.tracked, all = [...cards, ...side]; pick = (tr && all.find((c) => c.track === tr)) || (!tr && all.find((c) => c.story)) || null; }; load();
  const leave = (fn) => { ui.choose(() => { p.done?.(); fn?.(); }); };
  const ware = () => (pick?.career === 'trade' && !st.noload ? game.loadAdvice(pick.region) : []), crew = () => (pick?.career === 'battle' && !st.nohands ? game.crewAdvice() : null);
  const settle = () => { if (!pick) return true; const r = game.takeNext(pick); if (!r.ok) ui.toast(r.msg || 'That work has gone.', 'bad'); return r.ok; };
  const stow = () => { if (settle() === false) return false; const c = crew(); if (c) game.hire(c.n); st.nohands = true; for (const l of ware()) game.marketBuy(l.id, l.n); st.noload = true; };
  const choose = (c, refresh) => () => { pick = pick === c ? null : c; refresh(); }, radio = (c, i, k) => ({ role: 'radio', 'aria-checked': String(pick === c), data: { k: `${k}-${i}` } });
  const facts = (c) => (c.seek ? h('span.w-facts', null, money(c.pay), h('span', null, 'Nobody can say how far')) : h('span.w-facts', null, money(c.pay), h('span', null, `${c.days} days, about ${c.minutes} min`), h('span', { class: `risk r${c.risk}` }, c.riskText)));
  const tick = (key, on, label, note, cost, refresh) => h('button.ware', { role: 'checkbox', 'aria-checked': String(on), data: { k: key }, onClick: () => { st[key === 'ware' ? 'noload' : 'nohands'] = on; refresh(); } }, h('span.tick', null, on ? icon('check') : null), h('span', null, h('b', null, label), h('small', null, note)), money(cost));
  return { kind: 'event', cls: 'nextsheet', icon: 'chart', kicker: 'The chart is out', title: () => (st.work ? 'Work on the boards' : 'Where next?'), purse: true, cancel: () => { settle(); leave(); },
    build({ refresh }) {
      if (st.work) { const list = ['adventurers', 'merchants', 'admiralty'].flatMap((g) => game.commissions(g).map((q) => [g, q]));
        return { body: [h('h3', null, 'Commissions from the three guilds', h('span.h-note', null, `${game.state.quests.active.length} of 4 taken`)), h('ul.quests', null, list.map(([g, q]) => h('li.quest', null, h('div.q-top', null, h('b', null, q.title), money(q.reward.gold)), h('p', null, q.text), h('div.q-foot', null, h('span.tag', null, icon(g), q.giver), h('button.btn', { data: { k: `ac-${q.id}` }, onClick: () => { const r = game.acceptQuest(g, q.id); if (!r.ok) ui.toast(r.msg || 'That work has gone.', 'bad'); else ui.audio.play('page'); refresh(); } }, 'Take it')))))],
          foot: h('button.btn.primary.wide', { data: { k: 'back' }, onClick: () => { st.work = false; load(); refresh(); } }, 'Back to the chart') }; }
      const goods = pick?.career === 'trade' ? game.loadAdvice(pick.region) : [], hands = pick?.career === 'battle' ? game.crewAdvice() : null;
      const days = pick && !pick.seek ? game.tripStores(pick) : game.goalDays();
      return { body: [
        talk ? h('div.lead.talkline', null, icon(talk.building || 'quest'), h('p', null, talk.text, h('small', null, 'The Albion Rutter, in the city')), h('button.btn.small', { data: { k: 'talk' }, onClick: () => { game.track(null); leave(() => ui.bus.emit('stroll')); } }, 'Walk there')) : null,
        h('div.ways', { role: 'radiogroup', 'aria-label': 'Where next' }, cards.map((c, i) => h('button.way', { ...radio(c, i, 'w'), class: `w-${c.seek ? 'seek' : c.career}`, onClick: choose(c, refresh) },
          h('span.w-top', null, icon(c.seek ? 'letter' : c.career), h('b', null, c.seek ? 'Seek' : NAME[c.career]), h('small', null, c.tag)), h('strong', null, c.title), h('span.w-hook', null, c.hook), facts(c), c.warn ? h('span.w-warn', null, c.warn) : null))),
        side.length ? h('div.aside', { role: 'radiogroup', 'aria-label': 'On the side' }, h('h3', null, 'On the side', h('span.h-note', null, 'For the purse')), side.map((c, i) => h('button.sideway', { ...radio(c, i, 's'), class: `w-${c.career}`, onClick: choose(c, refresh) }, icon(c.career), h('span.gname', null, h('b', null, c.title), h('small', null, c.warn || `${c.days} days. ${c.riskText}${c.advance ? `. The guild lends you ${c.advance}` : ''}`)), money(c.pay)))) : null,
        goods.length ? tick('ware', !st.noload, `Load ${goods.map((l) => `${l.n} ${l.name}`).join(' and ')}`, 'Foreign ships there pay well for it', goods.reduce((n, l) => n + l.cost, 0), refresh) : null, hands ? tick('hands', !st.nohands, `Hire ${hands.n} more hands`, 'Boarding is won by numbers', hands.cost, refresh) : null,
        h('button.linky', { data: { k: 'work' }, onClick: () => { st.work = true; refresh(); } }, icon('letter'), 'See all the work on the boards'),
        game.lifeInfo().tender ? null : h('button.linky', { data: { k: 'season' }, onClick: () => { settle(); leave(() => ui.open(seasonSheet(ui, { then: () => ui.game.openNext() }))); } }, icon('home'), 'Stay ashore for a season')],
        foot: departFoot(ui, st, refresh, { days, before: stow, extra: ware().reduce((n, l) => n + l.cost, 0) + (crew()?.cost || 0), room: ware().reduce((n, l) => n + l.n, 0), after: () => p.done?.(), other: h('button.btn', { data: { k: 'go' }, onClick: () => { settle(); leave(); } }, 'Walk in London') }) };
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
        const text = all ? p.pages.map((t) => h('p', null, t)) : [h('p.say.big', { 'aria-live': 'polite' }, p.told ? p.pages[i] : `"${p.pages[i]}"`), p.pages.length > 1 ? h('div.dots', { 'aria-hidden': 'true' }, p.pages.map((_, n) => h('i', { class: n === i ? 'on' : '' }))) : null];
        return { side: person ? h('div.host', null, portrait(person, ui.art, 'large')) : null, body: [text, all || last() ? rewardList(p.rewards) : null],
          foot: h('button.btn.primary.wide', { data: { k: 'go', g: `go${i}` }, onClick: () => { if (all || last()) done(); else { i++; ui.audio.play('page'); refresh(); } } }, all || last() ? p.choices[0].label : 'Go on') };
      } };
  }
  if (p.type === 'talk') return { kind: 'talk', cls: 'talk', kicker: p.person.role, title: p.person.name, cancel: cancelOf(ui, p),
    build: () => ({ side: h('div.host', null, portrait(p.person, ui.art, 'large')), body: [p.hearts != null ? heartRow(p.hearts) : null, h(p.narrated ? 'p.story' : 'p.say.big', null, p.narrated ? p.text : `"${p.text.replace(/^"|"(?= It is marked)/g, '').replace(/"$/, '')}"`), rewardList(p.rewards), choices(ui, p.choices)] }) };
  if (p.type === 'event') return { kind: 'event', cls: `event narrow ${p.good === false ? 'bad' : p.outcome ? 'good' : ''}`, icon: p.icon, title: p.title, closable: !!cancelOf(ui, p), cancel: cancelOf(ui, p),
    build() {
      const s = game.state.ship, d = game.supplyDays(), st = game.shipStats();
      const mate = p.say && personById[p.say.who];
      return { body: [p.board ? board(p.board) : p.ocean ? oceanMap({ ...p.ocean, strip: true }) : vignette(ui, p), h('p.story', null, p.text), mate ? h('div.matesay', null, portrait(mate, ui.art), h('p', null, h('b', null, p.say.name), `"${p.say.text}"`)) : null, rewardList(p.rewards), p.meter ? bar(p.meter.label, p.meter.value, p.meter.max) : null,
        p.stats ? h('div.ministats', null, [['water', `${Math.floor(d.water)} days`], ['food', `${Math.floor(d.food)} days`], ['hull', `${Math.ceil(s.hull)}/${st.maxHull}`], ['fatigue', `${Math.round(s.fatigue)}% tired`], ['crew', `${s.crew} hands`]].map(([ic, t]) => h('span', null, icon(ic), t))) : null,
        choices(ui, p.choices)] };
    } };
  if (p.type === 'roll') return rollSheet(ui, p, { choices, rewardList });
  if (p.type === 'dying') return dyingSheet(ui, p, { choices });
  if (p.type === 'life') return lifeSheet(ui, p.life);
  if (p.type === 'trait') return traitSheet(ui, p);
  if (p.type === 'boarding') return { kind: 'event', cls: 'event boarding narrow', icon: 'swords', title: p.title, closable: false, cancel: cancelOf(ui, p),
    build: () => ({ body: [vignette(ui, p), h('div.versus', null, bar(p.us.name, p.us.now, p.us.max, 'us'), h('b.vs', null, 'v'), bar(p.them.name, p.them.now, p.them.max, 'them')), h('p.story', null, p.text), choices(ui, p.choices)] }) };
  if (p.type === 'battle') return { kind: 'event', cls: 'event good narrow', icon: p.result === 'captured' ? 'flag' : 'swords', kicker: p.result === 'captured' ? (p.yielded ? 'They yield' : 'Boarded and taken') : 'Victory', title: p.title, closable: false, cancel: cancelOf(ui, p),
    onOpen: () => ui.audio.play('fanfare'),
    build: () => ({ body: [vignette(ui, p), h('p.story', null, p.note || (p.villain ? `${p.captain} will trouble these waters no more.` : p.kind === 'pirate' ? 'The sea is a little quieter tonight. Your crew are not.' : 'An honest ship lies still under your guns. Nobody cheers.')),
      rewardRow([p.gold ? ['coin', `${fmt(p.gold)} crowns${p.result === 'captured' && p.choices.length > 1 ? ' aboard' : ''}`] : null, ['fame', `${p.fame >= 0 ? '+' : ''}${p.fame} fame`], ['admiralty', `${p.xp} battle experience`], p.lost ? ['crew', `${p.lost} of your crew lost`] : null, ...(p.taken ? p.taken.map((t) => ['barrel', t]) : p.goods.map((g) => [GOODS[g.id].icon, `${g.qty} ${g.name}`]))]), choices(ui, p.choices)] }) };
  if (p.type === 'discovery') return discoverySheet(ui, p);
  if (p.type === 'link') return linkSheet(ui, p);
  if (p.type === 'next') return nextSheet(ui, p);
  if (p.type === 'levelup') return { kind: 'event', cls: 'event good narrow levelup', icon: p.career, kicker: `${{ adventure: 'Adventure', trade: 'Trade', battle: 'Battle' }[p.career]} level ${p.level}`, title: p.perk.name, closable: false, cancel: () => ui.choose(), onOpen: () => ui.audio.play('fanfare'),
    build: () => ({ body: [h('p.story', null, p.perk.text), p.point ? h('p.note', null, 'You also have a skill point to place, in the journal under Captain.') : null], foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: () => ui.choose() }, 'Very good') }) };
  if (p.type === 'arrival') return arrival(ui, p);
  if (p.type === 'ending') return { kind: 'event', cls: 'discovery ending', closable: false, cancel: () => ui.choose(), onOpen: () => ui.audio.play('fanfare'),
    build: () => ({ side: h('div.plate', null, h('div.host', null, portrait({ id: 'player', name: game.state.player.name, look: game.state.player.avatar }, null, 'large'))), body: [h('p.kicker', null, 'The end of the story, and not of the voyage'), h('h2.big', null, 'The Albion Rutter'), h('p.story', null, `The book is safe, the debt is paid, and Barnaby has already found fault with your cooking. ${game.state.player.name} is a name that people in London now spell correctly.`), h('p.story', null, `The Rutter holds ${game.countFound()} of ${game.total()} pages. The guilds have work, the shipyard has bigger ships, and Black Sorley is still loose in the north.`)],
      foot: h('button.btn.primary.wide', { data: { k: 'go' }, onClick: () => ui.choose() }, 'Fill the blank pages') }) };
  console.warn('[ui] unknown panel', p.type); return null;
}

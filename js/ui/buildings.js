/** The twelve buildings of London. Each returns a sheet spec. */
import { h, svg, icon, fmt, pct, money, hex, dateText } from './dom.js';
import { portrait, drawPortrait } from './portrait.js';
import { jobTree } from './careers.js';
import { girlCall } from './hearts.js';
import { goodRow, trader } from './panels.js';
import { workshop, fieldRows, languageRows } from './learning.js';
import { letterCard } from './quest.js';
import { pagePlate } from './plates.js';
import { hostOf } from '../game/data/people.js';
import { CATS } from '../game/data/goods.js';
import { CAREERS, xpForLevel, PERKS, MAX_LEVEL } from '../game/data/careers.js';
import { PRICE } from '../game/city.js';
import { SEA_WORD } from '../game/data/ships.js';
import { plural } from '../game/util.js';

export const PLACE = { harbour: 'The Harbour', market: 'Leadenhall Market', shipyard: 'Ketteridge\'s Yard', tavern: 'The Mermaid\'s Elbow', adventurers: 'Adventurers\' Guild', merchants: 'Merchants\' Guild', admiralty: 'The Admiralty', bank: 'Crale & Company', church: 'St Paul\'s', library: 'The Library', palace: 'Whitehall Palace', tailor: 'Marchand, Tailor' };
const SAY = {
  harbour: '"Water first, then bread, then bravery."', market: '"Look at the board, love, then look at your hold."', shipyard: '"What does she need? What do you need her for?"', tavern: '"Sit, drink, hire somebody."', adventurers: '"There are holes in the map, Captain. Pick one."', merchants: '"Everybody wants something. Here is a list."', admiralty: '"Names, ships and what we pay for them."', bank: '"Money, Captain, is like the tide. I own the beach."', church: '"Come in out of the weather, whatever sort it is."', library: '"Your notes, please. Dry, if possible."', palace: '"Her Majesty\'s time is short. So is mine."', tailor: '"We can do something. We must do something."' };
export const chips = (list) => h('div.chips', null, list.filter(Boolean).map(([ic, t, cls]) => h('span.tag', { class: cls || '' }, icon(ic), t)));
const act = (ui, refresh) => (r, good) => { if (r?.ok) { if (good) ui.toast(good, 'good'); } else if (r?.msg) ui.toast(r.msg, 'bad'); refresh(); };

const tabBar = (st, refresh, list, on) => h('div.tabs', { role: 'tablist' }, list.map(([id, t]) => h('button', { role: 'tab', 'aria-selected': String(on === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; st.open = null; refresh(); } }, t)));

/**
 * The one obvious button: provision and sail. Whatever stops the ship stands above it, with the cure beside it.
 * before() may refuse, after() runs once the ship has left.
 */
export function departFoot(ui, st, refresh, { days, before, after, other, extra = 0, room = 0 }) {
  const { game } = ui, plan = game.provision(days, game.state.player.gold - extra, game.cargoFree() - room), have = Math.floor(Math.min(...Object.values(game.supplyDays()))), why = game.whyNot(true), done = act(ui, refresh);
  if (Math.max(plan.days, have) < 2) why.push('There is no money or no room for even 2 days of food and water. The poor box at St Paul\'s may help.');
  const fix = why.length ? game.settlePlan().filter((l) => (l.id === 'crew' && game.state.ship.crew < game.shipStats().crewMin) || (l.id === 'mend' && game.state.ship.hull < game.shipStats().maxHull * 0.25)) : [];
  const short = !why.length && plan.days < days ? `The hold and the purse stretch to ${plan.days} days, not ${days}.` : null;
  const go = () => {
    if (before && before() === false) return refresh();
    const p = game.provision(days); if (p.casks) game.stockUp(p.days);
    const r = ui.castOff(); if (r.ok) after?.(); else { ui.audio.play('creak'); r.reasons?.forEach((t) => ui.toast(t, 'bad')); refresh(); }
  };
  return [why.length ? h('div.reasons', { role: 'alert' }, why.map((t) => h('p', null, t)), fix.length ? h('div.fixes', null, fix.map((l) => h('button.btn.small', { data: { k: `fix-${l.id}` }, onClick: () => { const r = game.settle([l.id]); done({ ok: r.did.length > 0, msg: 'You cannot afford it.' }); } }, l.label, ' ', money(-l.gold)))) : null) : short ? h('p.note.tight', null, short) : null,
    h('div.row', null, h('button.btn.primary.grow.sail', { disabled: why.length > 0, data: { k: 'sail' }, onClick: go }, icon('sailUp'), h('span', null, plan.casks ? `Provision for ${plan.days} days and sail` : 'Set sail', h('small', null, plan.casks ? `${fmt(plan.cost)} crowns` : `Stocked for ${have} days`))), other || null)];
}

/** A bed with the sisters, for a captain who is hurt or ill. */
function nursing(game, done) {
  const q = game.nursePlan(), L = game.lifeInfo(); if (!q.needed) return null;
  return h('li.card', null, h('div.card-main', null, h('b', null, 'A bed at St Bartholomew\'s'), h('small', null, `${L.ill ? `${L.ill.name}. ` : ''}Health ${L.hp} of ${L.max}. The sisters nurse you until you are well: about ${plural(q.days, 'day')}`)), h('button.btn', { disabled: !q.ok, data: { k: 'nurse' }, onClick: () => done(game.nurse()) }, 'About ', money(q.cost)));
}

/** What still stands between the captain and a ship. */
const needText = (game, c) => { const n = game.meets(c.needs).list.find((x) => !x.ok); return n ? n.text : `Level ${c.lvl} in any career`; };
const B = {
  harbour(ui, { refresh, st }) {
    const { game } = ui, s = game.state, sh = s.ship, stat = game.shipStats(), days = game.supplyDays(), use = game.dailyUse(), done = act(ui, refresh), tab = st.tab || 'sail', o = game.objective();
    const goal = game.goalDays(), want = (st.days ??= goal), used = game.cargoUsed(), goods = used - Math.ceil(sh.food) - Math.ceil(sh.water);
    const trip = o.target && !o.free ? game.tripTo(o.target.lon, o.target.lat) : null;
    const stop = trip && game.stopOver(o.target.lon, o.target.lat);
    const opts = [...new Set([Math.min(goal, 6), goal, Math.max(goal + 4, 12)])];
    const plans = opts.map((d) => { const p = game.provision(d), ok = p.days >= d; return h('button.btn', { disabled: !ok, 'aria-pressed': String(want === d), data: { k: `p${d}` }, onClick: () => { st.days = d; refresh(); } }, h('b', null, `${d} days`), h('small', null, !ok ? (p.short === 'gold' ? 'Too dear' : 'No room') : p.casks ? `${fmt(p.cost)} crowns` : 'Aboard already')); });
    const sail = [
      h('div.callout', null, h('b', null, o.title || 'The open sea'), h('p', null, o.text), trip ? h('p.facts', null, icon('chart'), h('span', null, `About ${trip.days} days there and back, ${trip.minutes} minutes at the helm.`)) : null, stop ? h('p.facts', null, icon('barrel'), h('span', null, `She cannot carry enough for all of it. Fill the casks at ${stop} on the way.`)) : null, trip?.rough > 0 ? h('p.w-warn', null, `Too rough for a ${stat.className}: the seas will wear her hull and tire the crew. A bigger ship or oak doubling stands more.`) : null,
        s.story.step >= 3 ? h('button.btn.small', { data: { k: 'next' }, onClick: () => ui.choose(() => ui.openNext()) }, 'Choose another goal') : null),
      h('div.ministats', null, [['hull', `Hull ${Math.round((sh.hull / stat.maxHull) * 100)}%`], ['crew', `${sh.crew} hands`], ['food', `Food ${Math.floor(days.food)} days`], ['water', `Water ${Math.floor(days.water)} days`]].map(([ic, t]) => h('span', null, icon(ic), t))),
      h('h3', null, 'Food and water for'), h('div.row.three', null, plans)];
    const row = (k, name, price) => h('div.supply', null, icon(k), h('span.sname', null, h('b', null, name), h('small', null, `${Math.ceil(sh[k])} casks, ${days[k].toFixed(0)} days`)), money(price),
      h('div.stepper', null, h('button.step', { 'aria-label': `Less ${name}`, data: { k: `${k}-` }, onClick: () => done(game.buySupply(k, -1)) }, icon('minus')), h('button.step', { 'aria-label': `More ${name}`, data: { k: `${k}+` }, onClick: () => done(game.buySupply(k, 1)) }, icon('plus')), h('button.btn.small', { data: { k: `${k}5` }, onClick: () => done(game.buySupply(k, 5)) }, '+5')));
    const stores = [h('h3', null, 'The hold', h('span.h-note', null, `${used} of ${stat.cargo} used`)),
      h('div.holdbar', { role: 'img', 'aria-label': `${goods} goods, ${Math.ceil(sh.food)} food, ${Math.ceil(sh.water)} water` }, [['g', goods], ['f', Math.ceil(sh.food)], ['w', Math.ceil(sh.water)]].map(([c, n]) => h('i', { class: c, style: { width: `${(n / Math.max(stat.cargo, used)) * 100}%` } }))),
      chips([['barrel', `Goods ${goods}`, 'k-g'], ['food', `Food ${Math.ceil(sh.food)}`, 'k-f'], ['water', `Water ${Math.ceil(sh.water)}`, 'k-w']]),
      row('water', 'Water', PRICE.water), row('food', 'Food', PRICE.food), h('p.note', null, `${sh.crew} hands use ${use.toFixed(1)} of each a day.`)];
    return { body: [tabBar(st, refresh, [['sail', 'Cast off'], ['stores', 'Stores']], tab), tab === 'sail' ? sail : stores], foot: departFoot(ui, st, refresh, { days: tab === 'stores' ? 0 : want }) };
  },
  market(ui, { refresh, st }) {
    const { game } = ui, list = game.marketList(), tab = st.tab || (list.some((m) => m.have) ? 'sell' : 'buy'), free = game.cargoFree(), done = act(ui, refresh);
    const mine = list.filter((m) => m.have), buy = list.filter((m) => m.buy);
    const tb = (id, t) => h('button', { role: 'tab', 'aria-selected': String(tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; st.open = null; refresh(); } }, t);
    const trend = (m) => (m.trend > 0 ? h('span.badge.up', null, 'Dear') : m.trend < 0 ? h('span.badge.down', null, 'Cheap') : m.glut ? h('span.badge.down', null, 'Glut') : null);
    if (tab === 'sell' && mine.length === 1) st.open ??= mine[0].id;
    const quick = game.settlePlan().filter((l) => l.id.startsWith('sell:')), sum = quick.reduce((n, l) => n + l.gold, 0);
    const all = quick.length ? h('button.btn.primary.wide.sellall', { data: { k: 'all' }, onClick: () => { const r = game.settle(quick.map((l) => l.id)); st.open = null; ui.audio.play('coin'); done({ ok: true }, `Sold for ${fmt(r.gold)} crowns`); } }, `Sell ${quick.length === 1 ? quick[0].label.replace(/^Sell /, '') : 'everything worth selling'}`, money(sum)) : null;
    const sell = mine.length ? [all, h('ul.goods', null, mine.map((m) => goodRow(st, m.id, { name: m.name, ic: m.icon, meta: `${m.have} aboard, ${m.cost ? `cost ${Math.round(m.cost)} each` : 'cost you nothing'}`, price: money(m.sell), badge: trend(m), body: () => trader({ max: m.have, start: m.have, key: `s-${m.id}`, action: 'Sell', quote: (n) => { const q = game.marketQuote(m.id, n, 'sell').total, pr = q - m.cost * n; return { total: q, note: n ? `${fmt(Math.abs(pr))} ${pr >= 0 ? 'profit' : 'loss'}, ${fmt(q / n)} each` : '', cls: pr >= 0 ? 'up' : 'down' }; }, onGo: (n) => { const r = game.marketSell(m.id, n); st.open = null; done(r, r.ok ? `Sold for ${fmt(r.gold)} crowns, ${fmt(Math.abs(r.profit))} ${r.profit >= 0 ? 'profit' : 'loss'}` : null); } }) }, refresh)))] : h('p.empty', null, 'You have nothing to sell.');
    const buyL = [h('p.note', null, `English goods sell well to foreign ships. Room for ${free}.`), h('ul.goods', null, buy.map((m) => goodRow(st, m.id, { name: m.name, ic: m.icon, meta: `${m.have ? `${m.have} aboard. ` : ''}Wanted in ${m.wants.slice(0, 2).map((r) => ({ estuary: 'the estuary', dover: 'the Narrow Seas', northsea: 'the German Ocean', channel: 'the Channel', west: 'the West', bristol: 'the Severn Sea', irish: 'the Irish Sea', north: 'the North' }[r])).join(' and ')}`, price: money(m.buy), badge: trend(m), body: () => { let max = Math.min(free, 60); while (max > 0 && game.marketQuote(m.id, max, 'buy').total > game.state.player.gold) max--; return max ? trader({ max, start: Math.min(max, 5), key: `b-${m.id}`, action: 'Buy', quote: (n) => { const q = game.marketQuote(m.id, n, 'buy').total; return { total: q, note: n ? `${fmt(q / n)} each` : '' }; }, onGo: (n) => { st.open = null; done(game.marketBuy(m.id, n), 'Loaded aboard'); } }) : h('p.note', null, free < 1 ? 'Your hold is full.' : 'You cannot afford even one.'); } }, refresh)))];
    const prices = h('table.prices', null, h('thead', null, h('tr', null, h('th', null, 'Good'), h('th', null, 'London pays'), h('th', null, 'Found in'))), h('tbody', null, list.filter((m) => !m.english).map((m) => h('tr', null, h('td', null, icon(m.icon), m.name), h('td', null, fmt(m.sell), ' ', trend(m)), h('td', null, h('small', null, CATS[m.cat]), ' ', game.goods[m.id].from.map((r) => ({ estuary: 'Estuary', dover: 'Narrow Seas', northsea: 'German Ocean', channel: 'Channel', west: 'West', bristol: 'Severn Sea', irish: 'Irish Sea', north: 'North' }[r])).join(', '))))));
    return { body: [h('p.news', null, icon('quest'), h('span', null, game.marketNews())), h('div.tabs', { role: 'tablist' }, tb('sell', `Sell${mine.length ? ` (${mine.length})` : ''}`), tb('buy', 'Buy'), tb('board', 'Price board')), tab === 'sell' ? sell : tab === 'buy' ? buyL : prices] };
  },
  shipyard(ui, { refresh, st }) {
    const { game } = ui, s = game.state, stat = game.shipStats(), done = act(ui, refresh), tab = st.tab || 'mend', cost = game.repairCost();
    const tb = (id, t) => h('button', { role: 'tab', 'aria-selected': String(tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; refresh(); } }, t);
    const mend = [h('div.shipcard', null, shipArt(stat.classId), h('div', null, h('h3.plain', null, s.ship.name), h('p.note', null, stat.className), meter('Hull', s.ship.hull, stat.maxHull), meter('Canvas', s.ship.sails * 100, 100))),
      cost > 0 ? h('button.btn.primary.wide', { data: { k: 'fix' }, disabled: s.player.gold < 1, onClick: () => { const r = game.repair(); done(r, r.part < 1 ? 'Mended as far as your purse allows' : 'She is as good as new'); } }, `Mend everything for ${fmt(cost)} crowns`) : h('p.note', null, 'She is sound from keel to truck.')];
    const better = [h('p.note', null, 'Three grades of each. They stay with this ship.'), h('ul.cards', null, Object.entries(game.upgrades).map(([k, u]) => { const g = s.ship.upgrades[k] || 0, c = game.upgradeCost(k); return h('li.card', null, h('div.card-main', null, h('b', null, u.name), h('span.pips', { 'aria-label': `Grade ${g} of 3` }, [1, 2, 3].map((i) => h('i', { class: i <= g ? 'on' : '' }))), h('small', null, u.text)), h('button.btn', { disabled: c == null || c > s.player.gold, data: { k: `u-${k}` }, onClick: () => { ui.audio.play('hammer'); done(game.buyUpgrade(k), `${u.name} improved`); } }, c == null ? 'Finest' : money(c))); }))];
    const trade = game.tradeIn(), lent = game.onLoan();
    const no = [h('p.empty', null, `She belongs to ${lent?.short}. Nobody here touches her without a letter.`)];
    const ships = [h('p.note', null, `Your ${stat.className} is worth ${fmt(trade)} crowns in part exchange. ${s.bank.insured ? 'Your insurance names the old ship, and will not cover a new one.' : ''}`), h('ul.ships', null, Object.entries(game.ships).filter(([id]) => id !== s.ship.classId).map(([id, c]) => {
      const price = c.price - trade, ok = game.shipLevelOk(id), a = game.shipStats(id, {}), b = game.shipStats(s.ship.classId, {}), d = (l, v, w, dp = 0) => h('span', { class: v > w * 1.02 ? 'up' : v < w * 0.98 ? 'down' : '' }, h('small', null, l), v.toFixed(dp));
      return h('li.shipitem', { class: ok ? '' : 'locked' }, shipArt(id), h('div.si', null, h('h3.plain', null, c.name), h('p', null, c.text), h('div.specs', null, d('Hold', a.cargo, b.cargo), d('Speed', a.speed, b.speed, 1), d('Hull', a.maxHull, b.maxHull), d('Guns', a.cannons, b.cannons), h('span', null, h('small', null, 'Crew'), `${a.crewMin}-${a.crewMax}`), h('span', { class: c.sea > game.ships[s.ship.classId].sea ? 'up' : c.sea < game.ships[s.ship.classId].sea ? 'down' : '' }, h('small', null, 'Stands'), SEA_WORD[c.sea])),
        st.confirm === id ? h('div.row', null, h('p.note', null, `The ${stat.className} and her improvements stay here.${s.bank.insured ? ' You lose your insurance.' : ''}`), h('button.btn.primary', { data: { k: `y-${id}` }, onClick: () => { st.confirm = null; st.tab = 'mend'; done(game.buyShip(id), 'She is yours. Hire hands and stock her'); } }, 'Shake on it'), h('button.btn', { data: { k: `n-${id}` }, onClick: () => { st.confirm = null; refresh(); } }, 'Think again'))
          : h('button.btn', { disabled: !ok || price > s.player.gold, data: { k: `buy-${id}` }, onClick: () => { st.confirm = id; refresh(); } }, ok ? (price >= 0 ? ['Buy for ', money(price)] : ['Swap, and take ', money(-price)]) : [icon('lock'), needText(game, c)])));
    }))];
    return { body: [h('div.tabs', { role: 'tablist' }, tb('mend', 'Mend'), tb('better', 'Improve'), tb('tools', 'Workshop'), tb('ships', 'Ships')), tab === 'mend' ? mend : tab === 'better' ? (lent ? no : better) : tab === 'tools' ? workshop(ui, { refresh, st, done }) : lent ? no : ships] };
  },
  tavern(ui, { refresh, st }) {
    const { game } = ui, s = game.state, stat = game.shipStats(), done = act(ui, refresh), sh = s.ship, room = stat.crewMax - sh.crew, want = Math.max(0, Math.ceil(stat.crewMin * 1.25) - sh.crew), guest = game.strangerAt();
    return { body: [girlCall(ui, 'tavern'), guest ? h('button.choice.guest', { data: { k: 'guest' }, onClick: () => ui.choose(guest.run) }, icon('crew'), h('span.c-main', null, h('b', null, guest.label), h('small', null, guest.hint))) : null, h('h3', null, 'Your crew', h('span.h-note', null, `${stat.crewMin} needed, ${stat.crewMax} at most`)), meter('Hands', sh.crew, stat.crewMax), meter('Morale', sh.morale, 100),
      want > 0 ? h('button.btn.primary.wide', { disabled: s.player.gold < PRICE.hire, data: { k: 'hands' }, onClick: () => { const n = Math.min(want, Math.floor(s.player.gold / PRICE.hire)); done(game.hire(n), `${n} hired`); } }, `Hire ${want} for a good watch`, money(want * PRICE.hire)) : h('p.note', null, 'You have a good watch.'),
      !st.more ? (room > 0 ? h('button.linky', { data: { k: 'more' }, onClick: () => { st.more = true; refresh(); } }, 'Choose how many hands') : null) : room > 0 ? trader({ max: Math.min(room, Math.floor(s.player.gold / PRICE.hire)), start: want || 1, key: 'hire', unit: 'hands', action: 'Hire', quote: (n) => ({ total: n * PRICE.hire, note: `${sh.crew + n} aboard. More hands tire less and board better, but eat more` }), onGo: (n) => done(game.hire(n), `${n} hired`) }) : h('p.note', null, 'Every hammock is taken.'),
      st.more && sh.crew > stat.crewMin ? h('button.btn.small', { data: { k: 'fire' }, onClick: () => done(game.dismiss(1), 'One hand paid off') }, 'Pay off one hand') : null,
      h('h3', null, 'At the bar'), h('ul.cards', null,
        h('li.card', null, h('div.card-main', null, h('b', null, 'Buy a round'), h('small', null, 'Morale +18')), h('button.btn', { data: { k: 'round' }, onClick: () => done(game.buyRound(), 'Three cheers, more or less in time') }, money(Math.ceil(sh.crew * PRICE.round)))),
        h('li.card', null, h('div.card-main', null, h('b', null, 'Buy a rumour'), h('small', null, 'Water to search, a tip on trade, or something odd that somebody saw')), h('button.btn', { data: { k: 'rum' }, onClick: () => { const r = game.buyRumour(); if (r.ok) st.said = r.text; done(r); } }, money(game.rumourPrice()))),
        h('li.card', null, h('div.card-main', null, h('b', null, 'Stay the night'), h('small', null, 'A day passes. Prices and commissions change')), h('button.btn', { data: { k: 'rest' }, onClick: () => done(game.restNight(), 'Morning. Somebody has moved the floor') }, money(Math.ceil(sh.crew * PRICE.room + 4)))),
        h('li.card', null, h('div.card-main', null, h('b', null, 'Take lodgings'), h('small', null, 'Wait for another month, with bed and board for all')), h('button.btn', { 'aria-expanded': String(!!st.lodge), data: { k: 'lodge' }, onClick: () => { st.lodge = !st.lodge; refresh(); } }, st.lodge ? 'Not now' : 'How long?'))),
      st.lodge ? h('ul.lodge', null, game.lodgePlans().map((p) => h('li', null, h('button.btn.wide', { disabled: !p.ok, data: { k: `lo-${p.id}` }, onClick: () => { const r = game.lodge(p.id); st.lodge = false; done(r, r.ok ? `It is ${dateText(s.day).date}. The crew are rested and rounder.${r.text ? ` ${r.text}` : ''}` : null); } }, p.label, money(p.cost))))) : null], said: st.said };
  },
  adventurers: (ui, o) => guild(ui, o, 'adventurers', 'adventure'), merchants: (ui, o) => guild(ui, o, 'merchants', 'trade'), admiralty: (ui, o) => guild(ui, o, 'admiralty', 'battle'),
  bank(ui, { refresh, st }) {
    const { game } = ui, b = game.bankInfo(), g = game.state.player.gold, done = act(ui, refresh), tab = st.tab || 'vault';
    const tb = (id, t) => h('button', { role: 'tab', 'aria-selected': String(tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; refresh(); } }, t);
    const vault = [h('p.big-num', null, money(b.deposit), h('small', null, 'in the vault. Safe from storms and pirates, and it earns a little')), g > 0 ? [h('h3', null, 'Put in'), trader({ max: g, start: Math.floor(g / 2), key: 'dep', action: 'Deposit', quote: (n) => ({ total: n, note: `${fmt(g - n)} left in your purse` }), onGo: (n) => { game.deposit(n); refresh(); } })] : null, b.deposit >= 1 ? [h('h3', null, 'Take out'), trader({ max: Math.floor(b.deposit), start: Math.floor(b.deposit), key: 'wd', action: 'Withdraw', quote: (n) => ({ total: n }), onGo: (n) => { game.withdraw(n); refresh(); } })] : null];
    const loan = [b.debt > 0 ? h('div.callout', null, h('b', null, 'Barnaby\'s debt: 500 crowns'), h('p', null, 'No interest, only disappointment.'), h('button.btn', { disabled: g < b.debt, data: { k: 'debt' }, onClick: () => done(game.payDebt()) }, 'Pay the debt')) : null,
      b.loan > 0 ? [h('p.big-num', null, money(b.loan), h('small', null, 'still owed on your loan')), trader({ max: Math.min(g, b.loan), start: Math.min(g, b.loan), key: 'rep', action: 'Repay', quote: (n) => ({ total: n, note: `${fmt(b.loan - n)} left to pay` }), onGo: (n) => { game.repay(n); refresh(); } })]
        : [h('h3', null, 'Borrow', h('span.h-note', null, `Up to ${fmt(b.maxLoan)}, for a fee of one tenth`)), trader({ max: b.maxLoan, start: Math.min(200, b.maxLoan), key: 'bor', action: 'Borrow', quote: (n) => ({ total: n, note: `Repay ${fmt(Math.ceil(n * 1.1))} when you like` }), onGo: (n) => done(game.borrow(n), 'Crale counts it out twice') })]];
    const ins = [h('p.story', null, 'Halves what one disaster costs you.'), b.insured ? h('p.callout', null, icon('check'), ' You are insured. Crale has lit a candle for you, at your expense.') : h('button.btn.primary.wide', { disabled: g < b.premium, data: { k: 'ins' }, onClick: () => done(game.buyInsurance(), 'You are insured') }, `Insure ${game.state.ship.name} for ${fmt(b.premium)} crowns`)];
    return { body: [h('div.tabs', { role: 'tablist' }, tb('vault', 'Vault'), tb('loan', 'Loans'), tb('ins', 'Insurance')), tab === 'vault' ? vault : tab === 'loan' ? loan : ins] };
  },
  church(ui, { refresh }) {
    const { game } = ui, s = game.state, done = act(ui, refresh), left = Math.max(0, Math.ceil((s.flags.blessed || 0) - s.day));
    return { body: [h('ul.cards', null, h('li.card', null, h('div.card-main', null, h('b', null, 'Light a candle for the voyage'), h('small', null, left ? `Burning for another ${left} days` : 'Morale +10, and better luck for 12 days')), h('button.btn', { disabled: left > 0, data: { k: 'pray' }, onClick: () => done(game.pray(), 'The candle catches at the first try. A good sign') }, money(PRICE.candle))),
      nursing(game, done),
      h('li.card', null, h('div.card-main', null, h('b', null, 'Ask for the poor box'), h('small', null, game.canHaveCharity() ? '40 crowns, food, water, a patched hull and enough hands to sail' : 'For captains who have nothing left')), h('button.btn', { disabled: !game.canHaveCharity(), data: { k: 'char' }, onClick: () => done(game.charity(), 'The parish sets you on your feet') }, 'Accept')))] };
  },
  library(ui, { refresh, st }) {
    const { game } = ui, list = game.unreported(), gold = list.reduce((n, x) => n + x.pay, 0), done = act(ui, refresh), tab = st.tab || 'desk', tale = game.taleReport('library'), vane = game.assayer();
    const card = (title, text, btn) => h('li.card', null, h('div.card-main', null, h('b', null, title), h('small', null, text)), btn);
    const letters = game.state.quests.active.map((q) => (q.type === 'seek' ? { q, odds: game.canAskSeek(q.id) } : null)).filter((x) => x?.odds);
    const desk = () => [tale ? h('div.callout.star', null, h('b', null, tale.title), h('p', null, 'Dr Bewick has cleared his desk, and is pretending that he did not.'), h('button.btn.primary', { data: { k: 'tale' }, onClick: tale.run }, 'Tell him')) : null,
      vane ? h('div.callout', { class: vane.fresh || (vane.all && !vane.open) ? 'star' : '' }, h('b', null, `${vane.name}, ${vane.role}`), h('p', null, vane.open ? 'There is a light under the door of the back room.' : 'A stranger with a pair of scales has taken the back room. She is looking at your pocket.'), h('button.btn', { class: vane.fresh ? 'primary' : '', data: { k: 'vane' }, onClick: vane.run }, 'Knock')) : null,
      list.length ? h('div.callout', null, h('b', null, `${list.length} ${list.length === 1 ? 'page' : 'pages'} to hand in`), h('p', null, list.map((x) => `${x.name}${x.again ? ' (you know more now)' : ''}`).join(', ')), h('button.btn.primary', { data: { k: 'rep' }, onClick: () => { const r = game.submitReports(); done(r, `The Library pays ${fmt(r.gold)} crowns`); } }, 'Hand in for ', money(gold))) : h('p.note', null, 'Nothing new to hand in.'),
      h('ul.cards', null, card('Read the old tales', game.canReadTales() ? 'Some of them may even be true' : 'Your eyes need a few days of rest', h('button.btn', { disabled: !game.canReadTales(), data: { k: 'study' }, onClick: () => { game.readTales(); refresh(); } }, icon('book'), pct(game.readTalesOdds()))),
        letters.map(({ q, odds }) => card(`Ask about "${q.title}"`, `Another line of the letter, if he can read it. ${odds.skillName} ${odds.mod >= 0 ? '+' : ''}${odds.mod}`, h('button.btn', { data: { k: `as-${q.id}` }, onClick: () => { game.askSeekHint(q.id); refresh(); } }, icon('letter'), pct(odds.p)))))];
    const pages = () => { const open = game.rutter().filter((e) => e.status === 'found' && e.tier < 2); return [h('p.note', null, 'Pages that you do not understand yet.'), open.length ? h('ul.explain', null, open.map((e) => { const c = game.namePrice(e.id); return h('li', null, pagePlate(e.def, e.tier), h('div', null, h('b', null, e.name), h('small', null, c == null ? 'He does not know either' : e.sort)), h('button.btn', { disabled: c == null || c > game.state.player.gold, data: { k: `ex-${e.id}` }, onClick: () => { const r = game.askName(e.id); if (r.ok) ui.audio.play('discover'); done(r, r.ok ? `"${r.name}", he says, as if it were obvious` : null); } }, c == null ? icon('lock') : money(c))); })) : h('p.empty', null, 'You understand every page that you have drawn.')]; };
    const known = game.languages(), latin = game.language('latin'); if (!latin.met) known.unshift(latin);
    const learn = () => [h('p.note', null, game.canLesson() ? 'Half a day each.' : 'Enough for today, he says.'), fieldRows(game.studies(), (f) => { const c = game.lessonCost(f.id); return c == null ? h('span.status', null, 'Mastered') : h('button.btn', { disabled: !game.canLesson() || c > game.state.player.gold, data: { k: `le-${f.id}` }, onClick: () => { const r = game.takeLesson(f.id); if (r.ok) st.said = r.text; done(r); } }, money(c)); }),
      h('h3', null, 'Languages', null), languageRows(known, (l) => { const c = game.languageCost(l.id); return c == null ? null : h('button.btn', { disabled: !game.canLesson() || c > game.state.player.gold, data: { k: `la-${l.id}` }, onClick: () => { const r = game.takeLanguage(l.id); if (r.ok) st.said = r.text; done(r); } }, money(c)); })];
    return { said: st.said, body: [tabBar(st, refresh, [['desk', 'Your pages'], ['learn', 'Lessons'], ['pages', 'What is this?']], tab), { desk, learn, pages }[tab]()] };
  },
  palace(ui, { refresh }) {
    const { game } = ui, p = game.state.player, t = game.titleInfo(), done = act(ui, refresh);
    return { body: [h('p.big-num', null, h('span.money', null, icon('fame'), fmt(p.fame)), h('small', null, 'fame. You are styled ', h('b', null, p.title))),
      t.next ? h('div.callout', null, h('b', null, t.next.name), meter('Fame', Math.min(p.fame, t.next.fame), t.next.fame), h('p', null, `Comes with a gift of ${fmt(t.next.gift)} crowns.`), h('button.btn.primary', { disabled: !t.ready, data: { k: 'title' }, onClick: () => { const r = game.claimTitle(); ui.audio.play('fanfare'); done(r, `Arise, ${r.title?.name}`); } }, t.ready ? 'Receive the title' : `${fmt(t.next.fame - p.fame)} more fame needed`)) : h('p.callout', null, 'There is no higher title. The clerks have run out of parchment.'), h('button.btn.wide', { data: { k: 'seat' }, onClick: () => ui.choose(() => game.openSeat('england')) }, icon('flag'), 'Ask for the Secretary'), patronCall(ui, 'palace')] };
  },
  tailor(ui, { refresh, st }) {
    const a = (st.a ||= { ...ui.game.state.player.avatar });
    return { side: h('div.host', null, h('div.portrait.large', null, drawPortrait(a))), body: avatarForm(a, refresh), foot: h('button.btn.primary.wide', { data: { k: 'wear' }, onClick: () => { ui.game.setAvatar(a); ui.toast('It suits you', 'good'); ui.choose(); } }, 'Wear it out') };
  },
};
/** Somebody with money is in the next room (game/patrons.js). */
function patronCall(ui, house) { const p = ui.game.patronDoor(house); return p && h('div.callout', { class: p.known ? '' : 'star' }, h('b', null, p.name), h('p', null, `${p.role}.`), h('button.btn', { data: { k: 'patron' }, onClick: () => ui.choose(p.run) }, p.title)); }
/** Sealed letters: the ones in hand, the ones to be had, and one to look forward to. */
function letters(ui, refresh, done) {
  const { game } = ui, held = game.state.quests.active.filter((q) => q.type === 'seek' && !q.ready), offers = game.seekOffers(); if (!held.length && !offers.length) return null;
  return [h('h3', null, 'Sealed letters', h('span.h-note', null, 'Each leads to one hidden thing')), h('ul.quests', null, held.map((q) => h('li.quest.seek.held', null, h('div.q-top', null, h('b', null, q.title), money(q.reward.gold)), h('div.q-foot', null, h('span.status', null, 'In your hand'), h('button.btn.small', { data: { k: `lo-${q.id}` }, onClick: () => ui.openQuest(q.id) }, 'Open')))), offers.map((x) => letterCard(ui, x, (l) => { const r = game.takeSeek(l.id); done(r); if (r.ok && !l.tale) { game.track(r.quest.id); ui.openQuest(r.quest.id); } })))];
}
function guild(ui, { refresh, st }, id, career) {
  const { game } = ui, s = game.state, lvl = s.player.lvl[career], xp = s.player.xp[career], done = act(ui, refresh);
  const active = s.quests.active.filter((q) => q.guild === id && (q.type !== 'seek' || q.ready)), board = game.commissions(id);
  const card = (q, mine) => h('li.quest', { class: q.ready ? 'ready' : '' }, h('div.q-top', null, h('b', null, q.title), money(q.reward.gold)), h('small', null, q.giver), h('p', null, q.text), h('div.q-foot', null, chips([['fame', `${q.reward.fame} fame`], [career, `${q.reward.xp[1]} exp`]]),
    mine ? h('div.row', null, q.ready ? h('button.btn.primary', { data: { k: `cl-${q.id}` }, onClick: () => { const r = game.claimQuest(q.id); ui.audio.play('coin'); done(r, r.ok ? `Paid: ${r.rewards.join(', ')}` : null); } }, 'Claim reward') : [h('span.status', null, game.questLine(q)), ...(st.drop === q.id ? [h('button.btn.small.primary', { data: { k: `dy-${q.id}` }, onClick: () => { st.drop = null; game.dropQuest(q.id); refresh(); } }, 'Yes, give it up'), h('button.btn.small', { data: { k: `dn-${q.id}` }, onClick: () => { st.drop = null; refresh(); } }, 'Keep it')] : [h('button.btn.small', { data: { k: `dr-${q.id}` }, onClick: () => { st.drop = q.id; refresh(); } }, 'Give up')])])
      : h('button.btn', { data: { k: `ac-${q.id}` }, onClick: () => { const r = game.acceptQuest(id, q.id); const follow = r.ok && !s.quests.tracked && (!game.story().step || game.objective().building === id); if (follow) game.track(r.quest.id); done(r, r.ok ? (follow ? 'Accepted. It is now your goal' : 'Accepted. Follow it from your journal') : null); } }, 'Accept')));
  game.G.checkDeliver(); const tab = st.tab || 'work', tabs = tabBar(st, refresh, [['work', 'Commissions'], ['jobs', 'Professions']], tab);
  if (tab === 'jobs') return { body: [tabs, jobTree(ui, career, { st, refresh, at: true })] };
  return { body: [tabs, h('div.lvl', null, h('b', null, `${CAREERS[career].name} level ${lvl}`), lvl < MAX_LEVEL ? [h('em.xpbar', null, h('i', { style: { width: `${((xp - xpForLevel(lvl)) / (xpForLevel(lvl + 1) - xpForLevel(lvl))) * 100}%` } })), h('small', null, `Next: ${PERKS[career][lvl + 1].name}. ${PERKS[career][lvl + 1].text}`)] : h('small', null, 'There is nothing more that the guild can teach you.')),
    patronCall(ui, id), id === 'adventurers' ? letters(ui, refresh, done) : null, active.length ? [h('h3', null, 'Your commissions'), h('ul.quests', null, active.map((q) => card(q, true)))] : null, h('h3', null, 'On the board', h('span.h-note', null, `${s.quests.active.length} of 4 taken`)), h('ul.quests', null, board.map((q) => card(q, false)))] };
}
export const meter = (label, v, max) => h('div.meter', { class: v / max < 0.3 ? 'low' : '' }, h('div.meter-top', null, h('span', null, label), h('b', null, `${fmt(v)} / ${fmt(max)}`)), h('em', null, h('i', { style: { width: `${Math.min(1, v / max) * 100}%` } })));

/** Small profile drawing of each class. */
export function shipArt(id) {
  const spec = { balinger: [1, 46, 0], hoy: [1, 54, 0], pinnace: [2, 56, 0], flyboat: [3, 68, 0], barque: [3, 72, 4], race: [3, 82, 7], surveyor: [3, 64, 2], galleon: [4, 90, 9] }[id] || [1, 50, 0];
  const [m, len, guns] = spec, x0 = 60 - len / 2, x1 = 60 + len / 2, hi = id === 'galleon' ? 14 : id === 'race' ? 7 : id === 'barque' ? 8 : 5;
  const g = svg('svg', { viewBox: '0 0 120 96', class: 'ship-svg', 'aria-hidden': 'true' }), p = (d, f = 'none', w = 1.6) => g.append(svg('path', { d, fill: f, stroke: '#27333a', 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  for (let i = 0; i < m; i++) { const x = x0 + (len * (i + 0.8)) / (m + 0.5), top = 72 - (m === 1 ? 56 : 44 + (i === Math.floor((m - 1) / 2) || (m === 4 && i === 1) ? 16 : 4)), sw = len / (m + 1) * (m === 1 ? 0.62 : 0.62); p(`M${x} 74V${top - 4}`, 'none', 2); p(`M${x} ${top - 4}l9 2-9 3`, '#b5351c', 1); if (i === m - 1 && m > 1) p(`M${x - 3} ${top + 4}l${sw + 4} ${34}h${-sw - 2}z`, '#f3e8c8'); else { p(`M${x - sw * 0.7} ${top + 2}h${sw * 1.4}q3 9 0 ${m === 1 ? 32 : 16}h${-sw * 1.4}q3-9 0-${m === 1 ? 32 : 16}z`, '#f3e8c8'); if (m > 1) p(`M${x - sw * 0.9} ${top + 21}h${sw * 1.8}q3 9 0 ${66 - top - 21}h${-sw * 1.8}q3-8 0-${66 - top - 21}z`, '#f3e8c8'); } }
  p(`M${x0 - 8} 62l10 4H${x1 - 12}L${x1 - 8} ${66 - hi}h11l-3 ${hi + 10}q-3 8-9 9H${x0 + 12}q-10-1-13-15z`, '#a9793f'); p(`M${x0 + 4} 72H${x1 - 3}`, 'none', 1);
  for (let i = 0; i < guns; i++) p(`M${x0 + 12 + (i * (len - 24)) / Math.max(1, guns - 1)} 76.500h2.500`, 'none', 2.600);
  p('M4 86c8 0 8-3 14-3s8 3 14 3 8-3 14-3 8 3 14 3 8-3 14-3 8 3 14 3 8-3 14-3 8 3 14 3', 'none', 1.300);
  return g;
}
/** Shared by the tailor and the new voyage form. Mutates `a`. */
export function avatarForm(a, refresh) {
  const sw = (key, label, list) => h('div.swatches', { role: 'group', 'aria-label': label }, h('span', null, label), h('div', null, list.map((c) => h('button', { 'aria-label': `${label} ${hex(c)}`, 'aria-pressed': String(a[key] === c), data: { k: `${key}${c}` }, style: { '--c': hex(c) }, onClick: () => { a[key] = c; if (key === 'coat' && a.dress != null) a.dress = c; refresh(); } }))));
  const op = (key, label, list) => h('div.opts', { role: 'group', 'aria-label': label }, h('span', null, label), h('div', null, list.map(([v, t]) => h('button', { 'aria-pressed': String(a[key] === v), data: { k: `${key}-${v}` }, onClick: () => { a[key] = v; refresh(); } }, t))));
  return [sw('coat', 'Coat', [0x9c3324, 0x28584f, 0x2f4858, 0x5a2f3f, 0xb5862c, 0x3f5a36, 0x54407a, 0x2b2b31]), sw('trim', 'Trim', [0xe7cf8e, 0xf0e9d8, 0xb5452c, 0x8a8a90, 0x6fa3a8]),
    h('div.opts', { role: 'group', 'aria-label': 'Cut' }, h('span', null, 'Cut'), h('div', null, [[false, 'Doublet and hose'], [true, 'Gown']].map(([v, t]) => h('button', { 'aria-pressed': String((a.dress != null) === v), data: { k: `cut${v}` }, onClick: () => { a.dress = v ? a.coat : null; refresh(); } }, t)))),
    sw('hat', 'Hat', [0x232a33, 0x7d231c, 0x28584f, 0xc9a869, 0x54407a, 0xe8dfc8]), op('hatStyle', 'Shape', [['brim', 'Wide'], ['flat', 'Flat'], ['tall', 'Tall'], ['coif', 'Coif'], ['hood', 'Hood'], ['none', 'None']]),
    sw('hair', 'Hair', [0x1f1712, 0x5b3a22, 0xa3491f, 0xd8b26a, 0x8a8178, 0xe2ddd2]), op('hairStyle', 'Hair cut', [['short', 'Short'], ['long', 'Long'], ['curly', 'Curly'], ['bun', 'Bun'], ['bald', 'Bald']]), op('beard', 'Beard', [['none', 'None'], ['short', 'Short'], ['full', 'Full'], ['moustache', 'Moustache']]), sw('skin', 'Skin', [0xf0cfae, 0xe0b48c, 0xc98f66, 0xa8714a, 0x8d5a3b, 0x5f3c28])];
}

export function buildingSheet(ui, id, tab) {
  if (!B[id]) return null;
  const st = { tab }, host = hostOf[id];
  return { kind: 'place', cls: `building b-${id}`, icon: id, kicker: host.name, title: PLACE[id], purse: true,
    build({ refresh }) {
      const r = B[id](ui, { refresh, st });
      r.side ||= h('div.host', null, portrait(host, ui.art), h('p.say', null, r.said || SAY[id]));
      return r;
    } };
}

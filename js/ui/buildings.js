/** The twelve buildings of London. Each returns a sheet spec. */
import { h, svg, icon, fmt, money, hex } from './dom.js';
import { portrait, drawPortrait } from './portrait.js';
import { goodRow, trader, sightPlate } from './panels.js';
import { hostOf } from '../game/data/people.js';
import { CATS } from '../game/data/goods.js';
import { CAREERS, xpForLevel, PERKS, MAX_LEVEL } from '../game/data/careers.js';
import { PRICE } from '../game/city.js';

export const PLACE = { harbour: 'The Harbour', market: 'Leadenhall Market', shipyard: 'Ketteridge\'s Yard', tavern: 'The Mermaid\'s Elbow', adventurers: 'Adventurers\' Guild', merchants: 'Merchants\' Guild', admiralty: 'The Admiralty', bank: 'Crale & Company', church: 'St Paul\'s', library: 'The Library', palace: 'Whitehall Palace', tailor: 'Marchand, Tailor' };
const SAY = {
  harbour: '"Water first, then bread, then bravery."', market: '"Look at the board, love, then look at your hold."', shipyard: '"What does she need? What do you need her for?"', tavern: '"Sit, drink, hire somebody."', adventurers: '"There are holes in the map, Captain. Pick one."', merchants: '"Everybody wants something. Here is a list."', admiralty: '"Names, ships and what we pay for them."', bank: '"Money, Captain, is like the tide. I own the beach."', church: '"Come in out of the weather, whatever sort it is."', library: '"Your notes, please. Dry, if possible."', palace: '"Her Majesty\'s time is short. So is mine."', tailor: '"We can do something. We must do something."' };
export const chips = (list) => h('div.chips', null, list.filter(Boolean).map(([ic, t, cls]) => h('span.tag', { class: cls || '' }, icon(ic), t)));
const act = (ui, refresh) => (r, good) => { if (r?.ok) { if (good) ui.toast(good, 'good'); } else if (r?.msg) ui.toast(r.msg, 'bad'); refresh(); };

const B = {
  harbour(ui, { refresh, st }) {
    const { game } = ui, s = game.state, sh = s.ship, stat = game.shipStats(), days = game.supplyDays(), use = game.dailyUse(), done = act(ui, refresh);
    const used = game.cargoUsed(), goods = used - Math.ceil(sh.food) - Math.ceil(sh.water);
    const row = (k, name, price) => h('div.supply', null, icon(k), h('span.sname', null, h('b', null, name), h('small', null, `${Math.ceil(sh[k])} casks, ${days[k].toFixed(0)} days`)), money(price),
      h('div.stepper', null, h('button.step', { 'aria-label': `Less ${name}`, data: { k: `${k}-` }, onClick: () => done(game.buySupply(k, -1)) }, icon('minus')), h('button.step', { 'aria-label': `More ${name}`, data: { k: `${k}+` }, onClick: () => done(game.buySupply(k, 1)) }, icon('plus')), h('button.btn.small', { data: { k: `${k}5` }, onClick: () => done(game.buySupply(k, 5)) }, '+5')));
    const plans = [6, 10, 16].map((d) => { const p = game.supplyPlan(d); return h('button.btn', { disabled: !p.casks, data: { k: `p${d}` }, onClick: () => done(game.stockUp(d), `Stocked for ${d} days`) }, h('b', null, `${d} days`), h('small', null, p.casks ? `${p.cost} crowns` : 'Aboard already')); });
    return { body: [
      h('h3', null, 'The hold', h('span.h-note', null, `${used} of ${stat.cargo} used`)),
      h('div.holdbar', { role: 'img', 'aria-label': `${goods} goods, ${Math.ceil(sh.food)} food, ${Math.ceil(sh.water)} water` }, [['g', goods], ['f', Math.ceil(sh.food)], ['w', Math.ceil(sh.water)]].map(([c, n]) => h('i', { class: c, style: { width: `${(n / Math.max(stat.cargo, used)) * 100}%` } }))),
      chips([['barrel', `Goods ${goods}`, 'k-g'], ['food', `Food ${Math.ceil(sh.food)}`, 'k-f'], ['water', `Water ${Math.ceil(sh.water)}`, 'k-w']]),
      h('h3', null, 'Provision for', h('span.h-note', null, `${sh.crew} hands use ${use.toFixed(1)} of each a day`)), h('div.row.three', null, plans), row('water', 'Water', PRICE.water), row('food', 'Food', PRICE.food),
      h('p.note', null, 'Dover and back is about 4 days, the Isle of Wight 7, Land\'s End 12. Coves have free water.'),
      st.reasons?.length ? h('ul.reasons', { role: 'alert' }, st.reasons.map((r) => h('li', null, r))) : null],
      foot: h('button.btn.primary.wide.sail', { data: { k: 'sail' }, onClick: () => { const r = game.departLondon(); if (!r.ok) { st.reasons = r.reasons; refresh(); ui.audio.play('creak'); } else { ui.closeAll(); ui.bus.emit('sail'); } } }, icon('sailUp'), 'Set sail') };
  },
  market(ui, { refresh, st }) {
    const { game } = ui, list = game.marketList(), tab = st.tab || (list.some((m) => m.have) ? 'sell' : 'buy'), free = game.cargoFree(), done = act(ui, refresh);
    const mine = list.filter((m) => m.have), buy = list.filter((m) => m.buy);
    const tb = (id, t) => h('button', { role: 'tab', 'aria-selected': String(tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; st.open = null; refresh(); } }, t);
    const trend = (m) => (m.trend > 0 ? h('span.badge.up', null, 'Dear') : m.trend < 0 ? h('span.badge.down', null, 'Cheap') : m.glut ? h('span.badge.down', null, 'Glut') : null);
    if (tab === 'sell' && mine.length === 1) st.open ??= mine[0].id;
    const sell = mine.length ? h('ul.goods', null, mine.map((m) => goodRow(st, m.id, { name: m.name, ic: m.icon, meta: `${m.have} aboard, ${m.cost ? `cost ${Math.round(m.cost)} each` : 'cost you nothing'}`, price: money(m.sell), badge: trend(m), body: () => trader({ max: m.have, start: m.have, key: `s-${m.id}`, action: 'Sell', quote: (n) => { const q = game.marketQuote(m.id, n, 'sell').total, pr = q - m.cost * n; return { total: q, note: n ? `${fmt(Math.abs(pr))} ${pr >= 0 ? 'profit' : 'loss'}, ${fmt(q / n)} each` : '', cls: pr >= 0 ? 'up' : 'down' }; }, onGo: (n) => { const r = game.marketSell(m.id, n); st.open = null; done(r, r.ok ? `Sold for ${fmt(r.gold)} crowns, ${fmt(Math.abs(r.profit))} ${r.profit >= 0 ? 'profit' : 'loss'}` : null); } }) }, refresh))) : h('p.empty', null, 'You have nothing to sell. Buy foreign goods from merchant ships at sea, or go fishing.');
    const buyL = [h('p.note', null, `English goods sell well to foreign ships. Room for ${free}.`), h('ul.goods', null, buy.map((m) => goodRow(st, m.id, { name: m.name, ic: m.icon, meta: `${m.have ? `${m.have} aboard. ` : ''}Wanted in ${m.wants.slice(0, 2).map((r) => ({ estuary: 'the estuary', dover: 'the Narrow Seas', northsea: 'the German Ocean', channel: 'the Channel', west: 'the West', bristol: 'the Severn Sea', irish: 'the Irish Sea', north: 'the North' }[r])).join(' and ')}`, price: money(m.buy), badge: trend(m), body: () => { let max = Math.min(free, 60); while (max > 0 && game.marketQuote(m.id, max, 'buy').total > game.state.player.gold) max--; return max ? trader({ max, start: Math.min(max, 5), key: `b-${m.id}`, action: 'Buy', quote: (n) => { const q = game.marketQuote(m.id, n, 'buy').total; return { total: q, note: n ? `${fmt(q / n)} each` : '' }; }, onGo: (n) => { st.open = null; done(game.marketBuy(m.id, n), 'Loaded aboard'); } }) : h('p.note', null, free < 1 ? 'Your hold is full.' : 'You cannot afford even one.'); } }, refresh)))];
    const prices = h('table.prices', null, h('thead', null, h('tr', null, h('th', null, 'Good'), h('th', null, 'London pays'), h('th', null, 'Found in'))), h('tbody', null, list.filter((m) => !m.english).map((m) => h('tr', null, h('td', null, icon(m.icon), m.name), h('td', null, fmt(m.sell), ' ', trend(m)), h('td', null, h('small', null, CATS[m.cat]), ' ', game.goods[m.id].from.map((r) => ({ estuary: 'Estuary', dover: 'Narrow Seas', northsea: 'German Ocean', channel: 'Channel', west: 'West', bristol: 'Severn Sea', irish: 'Irish Sea', north: 'North' }[r])).join(', '))))));
    return { body: [h('p.news', null, icon('quest'), h('span', null, game.marketNews())), h('div.tabs', { role: 'tablist' }, tb('sell', `Sell${mine.length ? ` (${mine.length})` : ''}`), tb('buy', 'Buy'), tb('board', 'Price board')), tab === 'sell' ? sell : tab === 'buy' ? buyL : prices] };
  },
  shipyard(ui, { refresh, st }) {
    const { game } = ui, s = game.state, stat = game.shipStats(), done = act(ui, refresh), tab = st.tab || 'mend', cost = game.repairCost();
    const tb = (id, t) => h('button', { role: 'tab', 'aria-selected': String(tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; refresh(); } }, t);
    const mend = [h('div.shipcard', null, shipArt(stat.classId), h('div', null, h('h3.plain', null, s.ship.name), h('p.note', null, stat.className), meter('Hull', s.ship.hull, stat.maxHull), meter('Canvas', s.ship.sails * 100, 100))),
      cost > 0 ? h('button.btn.primary.wide', { data: { k: 'fix' }, disabled: s.player.gold < 1, onClick: () => { const r = game.repair(); done(r, r.part < 1 ? 'Mended as far as your purse allows' : 'She is as good as new'); } }, `Mend everything for ${fmt(cost)} crowns`) : h('p.note', null, 'She is sound from keel to truck.'),
      h('h3', null, 'Improvements'), h('ul.cards', null, Object.entries(game.upgrades).map(([k, u]) => { const g = s.ship.upgrades[k] || 0, c = game.upgradeCost(k); return h('li.card', null, h('div.card-main', null, h('b', null, u.name), h('span.pips', { 'aria-label': `Grade ${g} of 3` }, [1, 2, 3].map((i) => h('i', { class: i <= g ? 'on' : '' }))), h('small', null, u.text)), h('button.btn', { disabled: c == null || c > s.player.gold, data: { k: `u-${k}` }, onClick: () => { ui.audio.play('hammer'); done(game.buyUpgrade(k), `${u.name} improved`); } }, c == null ? 'Finest' : money(c))); }))];
    const trade = game.tradeIn();
    const ships = [h('p.note', null, `Your ${stat.className} is worth ${fmt(trade)} crowns in part exchange.`), h('ul.ships', null, Object.entries(game.ships).filter(([id]) => id !== s.ship.classId).map(([id, c]) => {
      const price = c.price - trade, ok = game.shipLevelOk(id), a = game.shipStats(id, {}), b = game.shipStats(s.ship.classId, {}), d = (l, v, w, dp = 0) => h('span', { class: v > w * 1.02 ? 'up' : v < w * 0.98 ? 'down' : '' }, h('small', null, l), v.toFixed(dp));
      return h('li.shipitem', { class: ok ? '' : 'locked' }, shipArt(id), h('div.si', null, h('h3.plain', null, c.name), h('p', null, c.text), h('div.specs', null, d('Hold', a.cargo, b.cargo), d('Speed', a.speed, b.speed, 1), d('Hull', a.maxHull, b.maxHull), d('Guns', a.cannons, b.cannons), h('span', null, h('small', null, 'Crew'), `${a.crewMin}-${a.crewMax}`)),
        st.confirm === id ? h('div.row', null, h('button.btn.primary', { data: { k: `y-${id}` }, onClick: () => { st.confirm = null; st.tab = 'mend'; done(game.buyShip(id), 'She is yours. Hire hands and stock her'); } }, 'Shake on it'), h('button.btn', { data: { k: `n-${id}` }, onClick: () => { st.confirm = null; refresh(); } }, 'Think again'))
          : h('button.btn', { disabled: !ok || price > s.player.gold, data: { k: `buy-${id}` }, onClick: () => { st.confirm = id; refresh(); } }, ok ? (price >= 0 ? ['Buy for ', money(price)] : ['Swap, and take ', money(-price)]) : [icon('lock'), `Level ${c.lvl} in any career`])));
    }))];
    return { body: [h('div.tabs', { role: 'tablist' }, tb('mend', 'Mend and improve'), tb('ships', 'Buy a ship')), tab === 'mend' ? mend : ships] };
  },
  tavern(ui, { refresh, st }) {
    const { game } = ui, s = game.state, stat = game.shipStats(), done = act(ui, refresh), sh = s.ship, room = stat.crewMax - sh.crew, want = Math.max(0, Math.ceil(stat.crewMin * 1.25) - sh.crew);
    return { body: [h('h3', null, 'Your crew', h('span.h-note', null, `${stat.crewMin} needed, ${stat.crewMax} at most`)), meter('Hands', sh.crew, stat.crewMax), meter('Morale', sh.morale, 100),
      room > 0 ? trader({ max: Math.min(room, Math.floor(s.player.gold / PRICE.hire)), start: want || 1, key: 'hire', unit: 'hands', action: 'Hire', quote: (n) => ({ total: n * PRICE.hire, note: `${sh.crew + n} aboard. More hands tire less and board better, but eat more` }), onGo: (n) => done(game.hire(n), `${n} hired`) }) : h('p.note', null, 'Every hammock is taken.'),
      sh.crew > stat.crewMin ? h('button.btn.small', { data: { k: 'fire' }, onClick: () => done(game.dismiss(1), 'One hand paid off') }, 'Pay off one hand') : null,
      h('h3', null, 'At the bar'), h('ul.cards', null,
        h('li.card', null, h('div.card-main', null, h('b', null, 'Buy a round'), h('small', null, 'Morale +18')), h('button.btn', { data: { k: 'round' }, onClick: () => done(game.buyRound(), 'Three cheers, more or less in time') }, money(Math.ceil(sh.crew * PRICE.round)))),
        h('li.card', null, h('div.card-main', null, h('b', null, 'Buy a rumour'), h('small', null, 'A sight for your chart, or a tip on trade')), h('button.btn', { data: { k: 'rum' }, onClick: () => { const r = game.buyRumour(); if (r.ok) st.said = r.text; done(r); } }, money(game.rumourPrice()))),
        h('li.card', null, h('div.card-main', null, h('b', null, 'Stay the night'), h('small', null, 'A day passes. Prices and commissions change')), h('button.btn', { data: { k: 'rest' }, onClick: () => done(game.restNight(), 'Morning. Somebody has moved the floor') }, money(Math.ceil(sh.crew * PRICE.room + 4)))))], said: st.said };
  },
  adventurers: (ui, o) => guild(ui, o, 'adventurers', 'adventure'), merchants: (ui, o) => guild(ui, o, 'merchants', 'trade'), admiralty: (ui, o) => guild(ui, o, 'admiralty', 'battle'),
  bank(ui, { refresh, st }) {
    const { game } = ui, b = game.bankInfo(), g = game.state.player.gold, done = act(ui, refresh), tab = st.tab || 'vault';
    const tb = (id, t) => h('button', { role: 'tab', 'aria-selected': String(tab === id), data: { k: `t-${id}` }, onClick: () => { st.tab = id; refresh(); } }, t);
    const vault = [h('p.big-num', null, money(b.deposit), h('small', null, 'in the vault. Safe from storms and pirates, and it earns a little')), g > 0 ? [h('h3', null, 'Put in'), trader({ max: g, start: Math.floor(g / 2), key: 'dep', action: 'Deposit', quote: (n) => ({ total: n, note: `${fmt(g - n)} left in your purse` }), onGo: (n) => { game.deposit(n); refresh(); } })] : null, b.deposit >= 1 ? [h('h3', null, 'Take out'), trader({ max: Math.floor(b.deposit), start: Math.floor(b.deposit), key: 'wd', action: 'Withdraw', quote: (n) => ({ total: n }), onGo: (n) => { game.withdraw(n); refresh(); } })] : null];
    const loan = [b.debt > 0 ? h('div.callout', null, h('b', null, 'Barnaby\'s debt: 500 crowns'), h('p', null, 'No interest, only disappointment. Clear it whenever you can for fame +40.'), h('button.btn', { disabled: g < b.debt, data: { k: 'debt' }, onClick: () => done(game.payDebt()) }, 'Pay the debt')) : null,
      b.loan > 0 ? [h('p.big-num', null, money(b.loan), h('small', null, 'still owed on your loan')), trader({ max: Math.min(g, b.loan), start: Math.min(g, b.loan), key: 'rep', action: 'Repay', quote: (n) => ({ total: n, note: `${fmt(b.loan - n)} left to pay` }), onGo: (n) => { game.repay(n); refresh(); } })]
        : [h('h3', null, 'Borrow', h('span.h-note', null, `Up to ${fmt(b.maxLoan)}, for a fee of one tenth`)), trader({ max: b.maxLoan, start: Math.min(200, b.maxLoan), key: 'bor', action: 'Borrow', quote: (n) => ({ total: n, note: `Repay ${fmt(Math.ceil(n * 1.1))} when you like` }), onGo: (n) => done(game.borrow(n), 'Crale counts it out twice') })]];
    const ins = [h('p.story', null, 'If you are towed home beaten, an insured captain loses half as much gold and cargo. A policy covers one disaster.'), b.insured ? h('p.callout', null, icon('check'), ' You are insured. Crale has lit a candle for you, at your expense.') : h('button.btn.primary.wide', { disabled: g < b.premium, data: { k: 'ins' }, onClick: () => done(game.buyInsurance(), 'You are insured') }, `Insure ${game.state.ship.name} for ${fmt(b.premium)} crowns`)];
    return { body: [h('div.tabs', { role: 'tablist' }, tb('vault', 'Vault'), tb('loan', 'Loans'), tb('ins', 'Insurance')), tab === 'vault' ? vault : tab === 'loan' ? loan : ins] };
  },
  church(ui, { refresh }) {
    const { game } = ui, s = game.state, done = act(ui, refresh), left = Math.max(0, Math.ceil((s.flags.blessed || 0) - s.day));
    return { body: [h('ul.cards', null, h('li.card', null, h('div.card-main', null, h('b', null, 'Light a candle for the voyage'), h('small', null, left ? `Burning for another ${left} days` : 'Morale +10, and better luck for 12 days')), h('button.btn', { disabled: left > 0, data: { k: 'pray' }, onClick: () => done(game.pray(), 'The candle catches at the first try. A good sign') }, money(PRICE.candle))),
      h('li.card', null, h('div.card-main', null, h('b', null, 'Ask for the poor box'), h('small', null, game.canHaveCharity() ? '40 crowns, food, water, a patched hull and enough hands to sail' : 'For captains who have nothing left')), h('button.btn', { disabled: !game.canHaveCharity(), data: { k: 'char' }, onClick: () => done(game.charity(), 'The parish sets you on your feet') }, 'Accept')))] };
  },
  library(ui, { refresh, st }) {
    const { game } = ui, s = game.state, list = game.unreported(), gold = list.reduce((n, x) => n + x.pay, 0), done = act(ui, refresh);
    return { body: [list.length ? h('div.callout', null, h('b', null, `${list.length} unread ${list.length === 1 ? 'report' : 'reports'}`), h('p', null, list.map((x) => x.name).join(', ')), h('button.btn.primary', { data: { k: 'rep' }, onClick: () => { const r = game.submitReports(); done(r, `The library pays ${fmt(r.gold)} crowns`); } }, 'Hand in for ', money(gold))) : h('p.note', null, 'No new notes to hand in. Every sight you spy at sea is worth a purse here.'), h('h3', null, 'The Albion Rutter', h('span.h-note', null, `${Object.keys(s.discoveries).length} of ${game.sights.length}`)), rutter(ui, st, refresh)] };
  },
  palace(ui, { refresh }) {
    const { game } = ui, p = game.state.player, t = game.titleInfo(), done = act(ui, refresh);
    return { body: [h('p.big-num', null, h('span.money', null, icon('fame'), fmt(p.fame)), h('small', null, 'fame. You are styled ', h('b', null, p.title))),
      t.next ? h('div.callout', null, h('b', null, t.next.name), meter('Fame', Math.min(p.fame, t.next.fame), t.next.fame), h('p', null, `Comes with a gift of ${fmt(t.next.gift)} crowns.`), h('button.btn.primary', { disabled: !t.ready, data: { k: 'title' }, onClick: () => { const r = game.claimTitle(); ui.audio.play('fanfare'); done(r, `Arise, ${r.title?.name}`); } }, t.ready ? 'Receive the title' : `${fmt(t.next.fame - p.fame)} more fame needed`)) : h('p.callout', null, 'There is no higher title. The clerks have run out of parchment.'),
      h('p.note', null, 'Fame comes from discoveries, commissions and beaten pirates. Firing on honest ships costs you fame.')] };
  },
  tailor(ui, { refresh, st }) {
    const a = (st.a ||= { ...ui.game.state.player.avatar });
    return { side: h('div.host', null, h('div.portrait.large', null, drawPortrait(a))), body: avatarForm(a, refresh), foot: h('button.btn.primary.wide', { data: { k: 'wear' }, onClick: () => { ui.game.setAvatar(a); ui.toast('It suits you', 'good'); ui.choose(); } }, 'Wear it out') };
  },
};
function guild(ui, { refresh, st }, id, career) {
  const { game } = ui, s = game.state, lvl = s.player.lvl[career], xp = s.player.xp[career], done = act(ui, refresh);
  const active = s.quests.active.filter((q) => q.guild === id), board = game.commissions(id);
  const card = (q, mine) => h('li.quest', { class: q.ready ? 'ready' : '' }, h('div.q-top', null, h('b', null, q.title), money(q.reward.gold)), h('small', null, q.giver), h('p', null, q.text), h('div.q-foot', null, chips([['fame', `${q.reward.fame} fame`], [career, `${q.reward.xp[1]} exp`]]),
    mine ? h('div.row', null, q.ready ? h('button.btn.primary', { data: { k: `cl-${q.id}` }, onClick: () => { const r = game.claimQuest(q.id); ui.audio.play('coin'); done(r, r.ok ? `Paid: ${r.rewards.join(', ')}` : null); } }, 'Claim reward') : [h('span.status', null, game.questLine(q)), h('button.btn.small', { data: { k: `dr-${q.id}` }, onClick: () => { game.dropQuest(q.id); refresh(); } }, 'Give up')])
      : h('button.btn', { data: { k: `ac-${q.id}` }, onClick: () => { const r = game.acceptQuest(id, q.id); if (r.ok && !s.quests.tracked && !game.story().step) game.trackQuest(r.quest.id); done(r, r.ok ? 'Commission accepted. Track it in your journal' : null); } }, 'Accept')));
  game.G.checkDeliver();
  return { body: [h('div.lvl', null, h('b', null, `${CAREERS[career].name} level ${lvl}`), lvl < MAX_LEVEL ? [h('em.xpbar', null, h('i', { style: { width: `${((xp - xpForLevel(lvl)) / (xpForLevel(lvl + 1) - xpForLevel(lvl))) * 100}%` } })), h('small', null, `Next: ${PERKS[career][lvl + 1].name}. ${PERKS[career][lvl + 1].text}`)] : h('small', null, 'There is nothing more that the guild can teach you.')),
    active.length ? [h('h3', null, 'Your commissions'), h('ul.quests', null, active.map((q) => card(q, true)))] : null, h('h3', null, 'On the board', h('span.h-note', null, `${s.quests.active.length} of 4 taken`)), h('ul.quests', null, board.map((q) => card(q, false)))] };
}
export const meter = (label, v, max) => h('div.meter', { class: v / max < 0.3 ? 'low' : '' }, h('div.meter-top', null, h('span', null, label), h('b', null, `${fmt(v)} / ${fmt(max)}`)), h('em', null, h('i', { style: { width: `${Math.min(1, v / max) * 100}%` } })));

/** Discovery collection. */
export function rutter(ui, st, refresh) {
  const { game } = ui, s = game.state, sel = st.sight && game.sights.find((x) => x.id === st.sight && s.discoveries[x.id]);
  return [sel ? h('article.entry', null, sightPlate(sel), h('div', null, h('p.kicker', null, sel.kind), h('h3.plain', null, sel.name), h('p', null, sel.lore), h('button.btn.small', { data: { k: 'shut' }, onClick: () => { st.sight = null; refresh(); } }, 'Close page'))) : null,
    h('ul.plates', null, game.sights.map((x) => { const f = s.discoveries[x.id] != null, k = s.known[x.id]; return h('li', null, h('button.plate-btn', { disabled: !f, class: f ? '' : 'unk', data: { k: `p-${x.id}` }, onClick: () => { st.sight = x.id; refresh(); } }, sightPlate(x, !f), h('span', null, f ? x.name : k ? x.name : 'Unknown'), !f && k ? h('small', null, x.hint) : null)); }))];
}
/** Small profile drawing of each class. */
export function shipArt(id) {
  const spec = { balinger: [1, 46, 0], hoy: [1, 54, 0], pinnace: [2, 56, 0], flyboat: [3, 68, 0], barque: [3, 72, 4], race: [3, 82, 7], galleon: [4, 90, 9] }[id] || [1, 50, 0];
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

export function buildingSheet(ui, id) {
  if (!B[id]) return null;
  const st = {}, host = hostOf[id];
  return { kind: 'place', cls: `building b-${id}`, icon: id, kicker: host.name, title: PLACE[id], purse: true,
    build({ refresh }) {
      const r = B[id](ui, { refresh, st });
      r.side ||= h('div.host', null, portrait(host, ui.art), h('p.say', null, r.said || SAY[id]));
      return r;
    } };
}

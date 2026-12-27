/** The market sheet, the same in every town: sell, buy, price board; beside it the trader, who can be haggled with and asked for news. The sums are in js/game/market.js. */
import { h, icon, fmt, pct, money } from './dom.js';
import { portrait } from './portrait.js';
import { goodRow, trader } from './panels.js';
import { GOODS, CATS } from '../game/data/goods.js';
import { harbourById } from '../core/geo.js';
import { REGIONS } from '../game/data/seas.js';

const HOME = { estuary: 'Estuary', dover: 'Narrow Seas', northsea: 'German Ocean', channel: 'Channel', west: 'West', bristol: 'Severn Sea', irish: 'Irish Sea', north: 'North' };
const placeName = (r) => HOME[r] || REGIONS[r]?.name.replace(/^The /, '');
const quoted = (t) => (/^["“]/.test(t) ? t : `"${t}"`);

export function marketSheet(ui, id) {
  const { game } = ui, st = { tab: null, open: null, said: null };
  const city = id === 'london' ? 'London' : harbourById[game.marketInfo(id).port].town || harbourById[game.marketInfo(id).port].name;
  return { kind: 'place', cls: 'building barter b-market', icon: 'market', kicker: () => city, title: game.marketInfo(id).name, purse: true, cancel: () => ui.choose(),
    build({ refresh }) {
      const info = game.marketInfo(id), list = game.marketList(id), free = game.cargoFree(), mine = list.filter((m) => m.have), stock = list.filter((m) => m.buy != null), tab = (st.tab ||= mine.length ? 'sell' : 'buy'), G = game.G;
      const say = (t) => { st.said = t; }, done = (r, t) => { if (r.ok) say(t); else if (r.msg) ui.toast(r.msg, 'bad'); st.open = null; refresh(); };
      const badge = (m) => (m.wanted && tab === 'sell' ? h('span.badge.up', null, 'Wanted') : m.trend > 0 ? h('span.badge', { class: tab === 'buy' ? 'down' : 'up' }, 'Dear') : m.trend < 0 ? h('span.badge', { class: tab === 'buy' ? 'up' : 'down' }, 'Cheap') : m.glut ? h('span.badge.down', null, 'Glut') : null);
      /** Rows under the headings of their kinds. */
      const byKind = (rows, draw, head = (t) => h('h3.kind', null, t)) => Object.keys(CATS).flatMap((c) => { const in_ = rows.filter((m) => m.cat === c); return in_.length ? [head(CATS[c]), draw(in_)] : []; });
      const goods = (rows, row) => byKind(rows, (l) => h('ul.goods', null, l.map(row)));

      const sellRow = (m) => goodRow(st, m.id, { name: m.name, ic: m.icon, meta: m.ban || `${m.have} aboard, ${m.cost ? `cost ${Math.round(m.cost)} each` : 'cost you nothing'}`, price: money(m.sell), badge: badge(m), disabled: !!m.ban,
        body: () => trader({ max: m.have, start: m.have, key: `s-${m.id}`, action: 'Sell', quote: (n) => { const q = game.marketQuote(m.id, n, 'sell', id).total, pr = Math.round(q - m.cost * n); return { total: q, note: n ? `${fmt(Math.abs(pr))} ${pr >= 0 ? 'profit' : 'loss'}, ${fmt(q / n)} each` : '', cls: pr >= 0 ? 'up' : 'down' }; }, onGo: (n) => { const r = game.marketSell(m.id, n, id); if (r.ok) ui.audio.play('coin'); done(r, r.ok ? `"Done." ${fmt(r.gold)} crowns, ${fmt(Math.abs(r.profit))} ${r.profit >= 0 ? 'profit' : 'loss'}.` : null); } }) }, refresh);
      const best = mine.map((m) => ({ m, n: game.sellAdvice(m.id, id) })).filter((x) => x.n), sum = best.reduce((n, x) => n + game.marketQuote(x.m.id, x.n, 'sell', id).total, 0);
      const all = best.length ? h('button.btn.primary.wide.sellall', { data: { k: 'all' }, onClick: () => { let gold = 0; for (const x of best) { const r = game.marketSell(x.m.id, x.n, id); if (r.ok) gold += r.gold; } ui.audio.play('coin'); G.autosave(); done({ ok: true }, `"All of it? Give me a moment." ${fmt(gold)} crowns.`); } }, `Sell ${best.length === 1 ? `${best[0].n} ${best[0].m.name}` : 'everything worth selling'}`, money(sum)) : null;
      const asked = list.filter((m) => m.wanted && !m.have);
      const sell = [mine.length ? [all, goods(mine, sellRow)] : h('p.empty', null, 'Your hold is empty.'), asked.length ? h('p.note.asked', null, h('b', null, 'Asked for here: '), asked.map((m) => m.name).join(', '), '.') : null];

      const buyRow = (m) => {
        const home = id === 'london' ? null : game.marketList().find((x) => x.id === m.id).sell, no = m.banBuy || (m.stock < 1 ? 'Sold out. More will come' : null);
        const where = m.wants?.length ? `Wanted in ${m.wants.slice(0, 2).map(placeName).join(', ')}` : null;
        return goodRow(st, m.id, { name: m.name, ic: m.icon, meta: no || `${m.stock} in store. ${home != null ? `London pays ${home}` : where || ''}`, price: money(m.buy), badge: badge(m), disabled: !!no,
          body: () => { let max = Math.min(free, m.stock); while (max > 0 && game.marketQuote(m.id, max, 'buy', id).total > game.state.player.gold) max--; return max ? trader({ max, start: id === 'london' ? Math.min(max, 5) : max, key: `b-${m.id}`, action: 'Buy',
            quote: (n) => { const q = game.marketQuote(m.id, n, 'buy', id).total, back = home != null && n ? game.marketQuote(m.id, n, 'sell').total - q : 0; return { total: q, note: !n ? '' : home == null ? `${fmt(q / n)} each` : `${fmt(q / n)} each. About ${fmt(Math.abs(back))} ${back >= 0 ? 'profit' : 'loss'} in London`, cls: home == null ? '' : back >= 0 ? 'up' : 'down' }; },
            onGo: (n) => { const r = game.marketBuy(m.id, n, id); done(r, '"A pleasure. Mind your fingers."'); } }) : h('p.note', null, free < 1 ? 'Your hold is full.' : 'You cannot afford even one.'); } }, refresh);
      };
      const buy = [h('p.note', null, `Room for ${free} more.`), stock.length ? goods(stock, buyRow) : h('p.empty', null, 'The store is empty.')];

      // The board: what this town deals in, and what is in the hold. London also lists what the home waters bring.
      const shown = list.filter((m) => m.role !== 'else' || m.have || (id === 'london' && GOODS[m.id].from?.some((r) => HOME[r]))), arrow = (m) => h('span', { class: `badge ${m.index > 108 ? 'up' : m.index < 92 ? 'down' : ''}` }, `${m.index}%${m.index > 108 ? ' ▲' : m.index < 92 ? ' ▼' : ''}`);
      const found = (m) => (m.role === 'own' ? 'Sold here' : m.wanted ? 'Asked for' : id === 'london' ? GOODS[m.id].from.filter((r) => HOME[r]).map(placeName).join(', ') || 'From far away' : 'In your hold');
      const board = h('table.prices', null, h('thead', null, h('tr', null, h('th', null, 'Good'), h('th', null, `${city} pays`), h('th', null, 'Today'))), h('tbody', null, byKind(shown, (l) => l.map((m) => h('tr', null, h('td', null, icon(m.icon), m.name, h('small', null, found(m))), h('td', null, m.ban ? '–' : fmt(m.sell)), h('td', null, arrow(m)))), (t) => h('tr.kind', null, h('th', { colspan: 3 }, t)))));

      const l = info.speech, person = info.keeper, ways = game.marketHaggles(id);
      const words = st.said || (info.haggled ? '"Prices are prices, Captain."' : info.greet ? quoted(info.greet) : '"Look with the eyes first, Captain, then with the purse."');
      const side = [h('div.host', null, person ? portrait(person, ui.art) : null, h('p.say', { 'aria-live': 'polite' }, words)),
        h('div.speaks', null, l ? h('p', null, icon('speech'), h('span', null, h('b', null, l.name), `: ${l.helper ? `${l.helper} interprets` : l.word.toLowerCase()}`)) : null,
          info.canAsk ? h('button.btn', { data: { k: 'chat' }, onClick: () => { const r = game.marketAsk(id); if (r.ok) { say(r.text.flatMap((t, i) => (i ? [h('br'), t] : [t]))); ui.audio.play('page'); } refresh(); } }, 'Ask for news') : !info.asked ? h('small', null, 'With a little more of it, you could ask for news') : null),
        !info.haggled ? h('div.haggle', null, h('h3', null, 'Haggle', h('span.h-note', null, 'One try')), ways.map((o) => h('button.btn.wide', { disabled: !o.ok, data: { k: `h-${o.id}` }, onClick: () => { const r = game.marketHaggle(id, o.id); if (r.ok) { say([h('b.rolled', { class: r.won ? 'ok' : 'no' }, `You roll ${r.roll.die}: ${r.roll.total} against ${r.roll.dc}`), h('br'), r.text]); ui.audio.play(r.won ? 'coin' : 'creak'); } refresh(); } }, h('b', null, o.label), h('small', null, `${o.check.skillName} ${o.check.mod >= 0 ? '+' : '\u2212'}${Math.abs(o.check.mod)}, needs ${o.check.dc}. ${pct(o.odds)} for ${pct(o.cut)}`)))) : null];
      const tb = (k, t) => h('button', { role: 'tab', 'aria-selected': String(tab === k), data: { k: `t-${k}` }, onClick: () => { st.tab = k; st.open = st.said = null; refresh(); } }, t);
      return { side, body: [info.news ? h('p.news', null, icon('quest'), h('span', null, info.news)) : null, h('div.tabs', { role: 'tablist' }, tb('sell', `Sell${mine.length ? ` (${mine.length})` : ''}`), tb('buy', 'Buy'), tb('board', 'Price board')), tab === 'sell' ? sell : tab === 'buy' ? buy : board] };
    } };
}

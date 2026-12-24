/** The ways between the charts, in play: what the lookout says, and what happens when she goes. Where the ways are: data/passages.js. */
import { CHARTS, chartAt } from '../core/geo.js';
import { passageNear, passageById, otherSide, comeOut } from './passages.js';

export function installSeas(G) {
  G.public.push('passageAhead', 'takePassage');
  const S = () => G.state;
  /** The way out of this chart that lies within `reach` of the ship: { id, seam, label, name } or null. p: { x, z, heading }. */
  G.passageAhead = (p, reach = 260) => {
    if (S().west.voyage || G.rt.battle) return null; const q = passageNear(p.x, p.z, p.heading, reach); if (!q) return null;
    const from = chartAt(p.x).id, to = otherSide(q, from); return { id: q.id, seam: !!q.seam, label: q.ask[from], name: q.names[to], to };
  };
  const over = (q, p, onward) => {
    const out = comeOut(q, p.x, p.z, p.heading), to = CHARTS[otherSide(q, chartAt(p.x).id)]; Object.assign(S().pos, out); G.rt.region = null; G.rt.battle = null;
    if (!onward && S().course && chartAt(S().course.x) !== to) S().course = null;
    G.autosave(); G.emit('ocean', { text: `${to.name}…`, crossed: true, onward });
  };
  /** Takes the ship over. A seam asks nothing. A longer way is told first, and costs days. onward: the helmsman has the wheel and keeps it. */
  G.takePassage = (id, p, onward = false) => {
    const q = passageById[id], from = chartAt(p.x).id; if (!q || S().flags.towed) return false; if (q.seam) { over(q, p, onward); return true; }
    const d = G.supplyDays(), left = Math.floor(Math.min(d.food, d.water)), pages = [].concat(q.text[from]);
    const page = (i) => G.panel({ type: 'event', icon: 'chart', pic: `passage-${q.id}`, theme: 'sea', place: true, title: q.title?.[from] || q.ask[from], text: pages[i], stats: !i, choices: i ? [last(i)] : [
      { ...last(0), label: q.ask[from], icon: 'chart', hint: `About ${q.days} days. You have food and water for ${left}` }, { label: 'Not yet', cancel: true, quiet: true, run() {} }] });
    const last = (i) => ({ label: 'Go on', cancel: i > 0, run: i < pages.length - 1 ? () => page(i + 1) : () => { G.passDays(q.days); G.live({ sea: true, quiet: true }); S().flags.freshDay = Math.max(S().flags.freshDay ?? 0, S().day - q.days); over(q, p, onward); G.flushEdge(); } });
    page(0); return true;
  };
}

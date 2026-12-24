/**
 * A castle that asks a foreign ship what she wants, once, when she first comes into its water. A pack has one as `toll`: { region, flag, pass (a gift that opens it), title, text, shown, wait, pay, talk, slip }.
 * Whatever is chosen, she sails on in the end: the ways differ in what they cost.
 */
import { PACKS } from './data/packs.js';

const TOLLS = PACKS.map((p) => p.toll).filter(Boolean);
export function installCastle(G) {
  /** Called when the ship comes into another region. True if somebody has something to say. */
  G.hailCastle = (region) => {
    const s = G.state, T = TOLLS.find((t) => t.region === region && !s.flags[t.flag]); if (!T || s.flags.towed || G.rt.battle) return false; s.flags[T.flag] = 1;
    const say = (o, rewards, good = true) => G.panel({ type: 'event', icon: T.icon, theme: 'bosphorus', title: T.title, text: o.text, rewards, good, outcome: true, choices: [{ label: 'Sail on', cancel: true, run() {} }] });
    const days = (n) => { G.passDays(n); s.flags.freshDay = Math.max(s.flags.freshDay ?? 0, s.day - n); G.live({ sea: true, quiet: true }); G.flushEdge(); };
    const roll = (o, icon, lost) => { const check = o.check; return { label: o.label, icon, check: G.odds(check), run: () => G.attempt({ title: T.title, icon, check, settle: (r) => { if (check.speech) G.practise(check.speech); if (r.ok) { G.addFame(6); G.addMorale(6); return { text: o.win, rewards: ['Fame +6', 'Morale +6'] }; } return { text: o.lose, rewards: lost() }; } }) }; };
    const own = G.hasTool(T.pass) && { label: T.shown.label, icon: 'letter', run() { G.addMorale(10); say(T.shown, ['Morale +10']); } };
    G.panel({ type: 'event', icon: T.icon, pic: 'castle', theme: 'bosphorus', place: true, title: T.title, text: T.text, stats: true, choices: [own,
      { label: T.wait.label, icon: 'sun', hint: T.wait.hint, run() { days(T.wait.days); say(T.wait, [`${T.wait.days} days`]); } },
      { label: T.pay.label, icon: 'coin', hint: T.pay.hint, disabled: s.player.gold < T.pay.cost, run() { G.addGold(-T.pay.cost); G.sfx('coin'); say(T.pay, [`-${T.pay.cost} crowns`]); } },
      roll(T.talk, 'speech', () => { days(T.wait.days); return [`${T.wait.days} days`]; }), roll(T.slip, 'moonstar', () => { G.addMorale(-6); return ['Morale -6']; })].filter(Boolean) });
    return true;
  };
}

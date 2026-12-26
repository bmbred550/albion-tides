/** Runs the adventures in data/adventures.js. Where the player stands is kept in state.pending, so a reload goes on from there. */
import { ADVENTURES, adventureById } from './data/adventures.js';
import { FOLK } from './data/party.js';

export function installScenes(G) {
  G.public.push('openScene', 'sceneAt', 'adventures');
  const C = () => G.state.captain, S = () => G.state;
  /** The adventure that still waits at a landing place, or null. */
  G.sceneAt = (place) => { const a = ADVENTURES.find((x) => x.place === place); return a && C().scenes[a.id] == null ? a : null; };
  G.seaScenes = () => ADVENTURES.filter((a) => a.sea && C().scenes[a.id] == null);
  G.adventures = () => ADVENTURES.map((a) => ({ id: a.id, title: a.title, place: a.place || null, done: C().scenes[a.id] ?? null }));
  /** after: what opens when it is over (the beach). */
  G.openScene = (id, after, from) => {
    const a = adventureById[id]; if (!a || C().scenes[id] != null) return after?.();
    const at = from || { node: 'start', marks: [] };
    const step = (node, marks) => {
      const n = a.nodes[node], done = G.pend({ type: 'scene', id, node, marks }), mate = Object.keys(n.say || {}).find((id) => G.aboard(id));
      const end = (out) => () => { if (out.go) return step(out.go, out.mark ? [...marks, out.mark] : marks); after?.(); };
      const close = (out) => { if (out.go) return; C().scenes[id] = S().day; G.log(`${a.title}.`, a.icon); };
      const pay = (c) => { const k = c.cost || 0; if (k) G.addGold(-k); return k ? [`-${k} crowns`] : []; };
      const look = { pic: `tale-${a.id}`, theme: a.place ? 'shore' : 'sea' };
      G.panel({ type: 'event', icon: a.icon, ...look, title: a.title, story: true, text: n.text, say: mate ? { who: mate, name: FOLK[mate].name, text: n.say[mate] } : null, choices: n.choices.filter((c) => !c.needs || G.meets(c.needs).ok).map((c) => {
        const check = c.skill ? { skill: c.skill, study: c.study, speech: c.speech, dc: c.dc, past: c.past, mate: c.mate, mods: marks, ashore: !!a.place } : null;
        return { label: c.label, hint: c.cost ? `Costs ${c.cost} crowns` : c.hint, opened: G.openedBy(c.needs), lean: c.lean, check: check && G.odds(check), risk: check ? G.riskOf(c) : 0, disabled: (c.cost || 0) > S().player.gold, run() {
          if (c.lean) G.lean(c.lean); const cost = pay(c);
          if (!check) { done(); G.spoke(c.needs); close(c.out); const rewards = [...cost, ...G.applyGain(c.out.gain)]; return G.panel({ type: 'event', icon: a.icon, ...look, title: a.title, text: c.out.text, rewards, good: true, outcome: true, choices: [{ label: c.out.go ? 'Go on' : 'Carry on', cancel: true, run: end(c.out) }] }); }
          G.attempt({ title: a.title, icon: a.icon, check, done, settle: (r) => { const out = r.ok ? c.win : (r.near && c.near) || c.lose; close(out); return { text: `${out.text}${G.pain({ cause: a.place ? 'mishap' : 'storm', ...c }, r)}`, rewards: [...cost, ...(r.crit === 'high' ? (G.addFortune(1) ? ['Fortune +1'] : []) : []), ...G.applyGain(out.gain)], label: out.go ? 'Go on' : 'Carry on', then: end(out) }; } });
        } };
      }) });
    };
    G.sfx('page'); step(a.nodes[at.node] ? at.node : 'start', Array.isArray(at.marks) ? at.marks : []);
  };
}

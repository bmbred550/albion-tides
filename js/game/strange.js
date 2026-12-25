/** The assayer in the Library: she looks at what the seven wonders gave, and opens the strange road when all seven are there. Words: data/strange.js. */
import { SEVEN, VANE, FIRST, SAYS, AGAIN, OPENING, AFTER } from './data/strange.js';
import { GIFTS } from './data/gifts.js';

export function installStrange(G) {
  G.public.push('assayer');
  const S = () => G.state, held = () => SEVEN.filter((id) => G.hasTool(id)), bare = (t) => t.replace(/^"|"$/g, '');
  const shown = (id) => S().flags[`vane-${id}`] != null, back = (text, rewards = []) => G.panel({ type: 'talk', person: VANE, text: bare(text), rewards, choices: [{ label: 'Good night, Mistress Vane', cancel: true, run() { G.panel({ type: 'building', id: 'library' }); } }] });
  /** What the Library shows of her: nothing until there is something to weigh. */
  G.assayer = () => { const has = held(); if (!has.length) return null; const fresh = has.filter((id) => !shown(id)); return { name: VANE.name, role: VANE.role, count: has.length, fresh: fresh.length, open: S().flags.strange != null, all: has.length === SEVEN.length, run: () => visit(fresh) }; };
  function visit(fresh) {
    const f = S().flags, first = !f.vaneMet; f.vaneMet = 1;
    if (f.strange != null) return back(AFTER[(f.vaneTalk = (f.vaneTalk || 0) + 1) % AFTER.length]);
    if (first || fresh.length) {
      for (const id of fresh) f[`vane-${id}`] = Math.floor(S().day);
      const all = held().length === SEVEN.length, pages = [...(first ? [FIRST] : []), ...fresh.map((id) => `${GIFTS[id].name}. ${SAYS[id]}`)];
      G.panel({ type: 'letter', who: VANE.id, person: VANE, title: 'The back room', told: true, pages, choices: [{ label: all ? 'What are they?' : 'Good night, Mistress Vane', cancel: true, run() { if (all) opening(); else G.panel({ type: 'building', id: 'library' }); } }] });
      G.addXp('adventure', 20 * fresh.length); return G.autosave(); // after the panel: a new level is told when she has finished
    }
    if (held().length === SEVEN.length) return opening();
    return back(AGAIN[(f.vaneTalk = (f.vaneTalk || 0) + 1) % AGAIN.length]);
  }
  function opening() {
    G.panel({ type: 'letter', who: VANE.id, person: VANE, title: OPENING.title, told: true, pages: OPENING.pages, choices: [{ label: 'Look again', cancel: true, run() {
      G.panel({ type: 'event', icon: 'moonstar', pic: 'strange-seven', theme: 'ruin', title: OPENING.title, story: true, text: 'The seven things are quite still. The place in the sky is empty.', choices: OPENING.choices.map((c, i) => ({ label: c.label, lean: c.lean, run() {
        const f = S().flags; if (f.strange != null) return; f.strange = Math.floor(S().day); f.strangeHow = i; G.lean(c.lean); G.log(OPENING.log, 'moonstar'); G.emit('strange', { how: i });
        G.panel({ type: 'event', icon: 'moonstar', pic: 'strange-star', theme: 'ruin', title: 'Above the steeple', story: true, text: c.text, choices: [{ label: 'Go down to the ship', cancel: true, run() {} }] }); G.addFame(60); G.addXp('adventure', 250); G.autosave();
      } })) });
    } }] });
  }
}

import { FIELDS } from '../fields.js';

/** The look of a townsman or townswoman of a cold sea, from a plain start. gown() dresses a woman. The words are those of js/gfx/character.js. */
export const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0x9a7444, hairStyle: 'short', beard: 'none', coat: 0x3a3a44, trim: 0xf4f0e6, hose: 0x3a342c, dress: null, apron: null, cloak: null, hat: 0x2b2a2e, hatStyle: 'flat', ruff: false, ...o });
export const gown = (c, o) => L({ dress: c, coat: c, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea, ...o });
export const again = (s, T) => T.w.ashore > 1;
export const found = (id) => (s) => !!s.discoveries[id];
/**
 * A choice that is decided by a throw, and comes back to the house afterwards. o: { label, title, icon, hint, check, disabled, win, lose, done(ok) }.
 * win and lose are texts or (ok) => text; done keeps the records and returns the lines for the rewards.
 */
export const roll = (T, house, o) => ({ label: o.label, icon: o.icon, hint: o.hint, lean: o.check.lean, disabled: o.disabled, check: o.disabled ? null : T.G.odds(o.check), run: () => T.G.attempt({ title: o.title || o.label, icon: o.icon, check: o.check, settle(r) {
  if (o.check.speech) T.G.practise(o.check.speech); const rewards = (o.done?.(r.ok) || []).filter(Boolean); return { text: r.ok ? o.win : o.lose, rewards, then: () => T.open(house) }; } }) });
/** Fame, morale and the like in one go: gain(T, { fame: 5, morale: 8 }) gives them and returns the lines that say so. */
export const gain = ({ G }, { gold, fame, morale, calm, fortune, gift, learn } = {}) => {
  const out = []; if (gold) { G.addGold(gold); out.push(`${gold > 0 ? '+' : ''}${gold} crowns`); } if (fame) { G.addFame(fame); out.push(`Fame +${fame}`); } if (morale) { G.addMorale(morale); out.push(`Morale ${morale > 0 ? '+' : ''}${morale}`); } if (calm) { G.calm(calm); out.push('You are no longer uneasy'); } if (fortune && G.addFortune(fortune)) out.push('Fortune +1');
  if (learn) { G.learn(...learn); out.push(`${FIELDS[learn[0]].name}: ${learn[1]} notes`); } if (gift) out.push(G.giveGift(gift)); return out.filter(Boolean);
};

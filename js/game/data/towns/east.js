/** What the towns of the eastern ocean have in common: the looks of the people, the pilots' bench, and small games in their yards. Not a town itself. */
import { L } from './look.js';

const plain = { hairStyle: 'short', hatStyle: 'none', ruff: false, tunic: true, hose: 0xe8dfc8, hair: 0x120d0b };
/** People of the Zanj coast, of Arabia, of the Indian shores, and Portuguese who have been in the sun. */
export const zanj = (o) => L({ ...plain, skin: 0x5a3826, coat: 0xf0ead8, trim: 0xb5402f, ...o });
export const arab = (o) => L({ ...plain, skin: 0xa8764e, coat: 0xf0ead8, trim: 0x2f5f8a, hatStyle: 'cap', hat: 0xe8dfc8, beard: 'full', ...o });
export const malabar = (o) => L({ ...plain, skin: 0x7a4c30, coat: 0xf4efe0, trim: 0xe0a83a, hose: 0xf4efe0, ...o });
/** People of the lands below the winds, and people from the coast of Fujian. */
export const malay = (o) => L({ ...plain, skin: 0xa8744a, coat: 0x2f6f5a, trim: 0xe0a83a, hose: 0x8a3a2c, ...o });
export const hokkien = (o) => L({ ...plain, robe: true, skin: 0xd9aa7c, coat: 0x2f4a7a, trim: 0xf4efe0, hose: 0x3a342c, hairStyle: 'bun', ...o });
/** People of Japan, of Korea in their white, and of the Lequios (Ryukyu). */
export const nihon = (o) => L({ ...plain, robe: true, skin: 0xdcb088, coat: 0x2b3a5a, trim: 0xf4efe0, hose: 0x3a3a44, hairStyle: 'bun', ...o });
export const joseon = (o) => L({ ...plain, robe: true, skin: 0xdfb48c, coat: 0xf6f2e6, trim: 0x3a5a7a, hose: 0xf0ead8, hairStyle: 'bun', ...o });
export const lequio = (o) => L({ ...plain, robe: true, skin: 0xc4926a, coat: 0xc98a2c, trim: 0x6a3f86, hose: 0xe8dcc0, hairStyle: 'bun', ...o });
export const firangi = (o) => L({ skin: 0xc9966e, hair: 0x2b2018, beard: 'full', coat: 0x2b2622, trim: 0xf4efe0, hose: 0x4a3a30, hatStyle: 'brim', hat: 0x3a2f28, ruff: true, ...o });

/** The house of the pilots (game/monsoon.js). to: 'india' or 'africa'. */
export const bench = (to, id = 'pilots') => (T) => T.G.pilotBench(T, id, to);
/**
 * A game of a yard that is won once and brings a gift: o = { label, title, icon, hint, check, win, lose, gift, learn: [field, notes], after: { label, hint, title, text } }.
 * After a miss it can be tried again on the next day.
 */
export const craft = (house, key, o) => (T) => {
  const { G, s, w } = T, wait = Math.floor(w[`${key}Day`] ?? -9) >= Math.floor(s.day);
  if (w[key]) return [{ label: o.after.label, icon: o.icon, hint: o.after.hint, run() { G.addMorale(4); T.back(house, o.after.title || o.after.label, o.after.text, ['Morale +4']); } }];
  return [{ label: o.label, icon: o.icon, hint: wait ? 'Again tomorrow' : o.hint, lean: o.check.lean, disabled: wait, check: wait ? null : G.odds(o.check), run: () => G.attempt({ title: o.title, icon: o.icon, check: o.check, settle(r) {
    w[`${key}Day`] = s.day; if (o.check.speech) G.practise(o.check.speech); if (!r.ok) return { text: o.lose, then: () => T.open(house) };
    w[key] = 1; G.addFame(8); const out = ['Fame +8', o.gift && G.giveGift(o.gift)]; if (o.learn) { G.learn(...o.learn); out.push('You have learned something'); } return { text: o.win, rewards: out.filter(Boolean), then: () => T.open(house) }; } }) }];
};
/**
 * Questions with one right answer, one a day: o = { house, key, label(n), hint, title, icon, ask, list: [[question, right, [wrong, wrong], told], ...], wrong, gift, learn, speech, done: { label, hint, text } }.
 The gift may be null.
 */
export const sayings = (o) => (T) => {
  const { G, s, w } = T, n = w[o.key] || 0, q = o.list[n], wait = Math.floor(w[`${o.key}Day`] ?? -9) >= Math.floor(s.day);
  if (!q) return [{ label: o.done.label, icon: o.icon, hint: o.done.hint, run() { G.addMorale(4); G.practise(o.speech); T.back(o.house, o.title, o.done.text, ['Morale +4']); } }];
  const answers = [[q[2][0], 0], [q[1], 1], [q[2][1], 0]]; answers.push(...answers.splice(0, (n * 2 + 1) % 3));
  return [{ label: o.label(n), icon: o.icon, hint: wait ? 'Tomorrow. One a day is enough' : `${o.hint}. You have ${n} of ${o.list.length}`, disabled: wait, run: () => T.event({ icon: o.icon, title: o.title, text: `${q[0]}\n\n${o.ask}`, choices: answers.map(([label, ok]) => ({ label, run() {
    w[`${o.key}Day`] = s.day; G.practise(o.speech, ok ? 3 : 1); if (!ok) { G.addMorale(2); return T.back(o.house, o.title, o.wrong, ['Morale +2']); }
    w[o.key] = n + 1; G.learn(...o.learn); const out = ['You have learned something']; if (n + 1 === o.list.length) { G.addFame(8); out.push('Fame +8', o.gift && G.giveGift(o.gift)); } T.back(o.house, o.title, q[3], out.filter(Boolean)); } })) }) }];
};

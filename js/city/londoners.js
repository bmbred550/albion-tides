/** Who walks about in London, where, and what they mutter. Another town has its own (js/city/santiago.js). */
/** Walking routes: street junctions and the ways between them. */
const NODES = {
  a: [-84, -2], b: [-66, -2], c: [-45, -2], d: [-22, -2], e: [5, -2], f: [39, -2], g: [62, -2], h: [80, -2], q0: [-84, 52], q1: [-64, 52], q2: [-45, 52], q3: [-26, 50], q4: [-14, 48.6], q5: [5, 50], q6: [27, 50], q7: [39, 48],
  m1: [5, 24], l1: [39, 24], b1: [-45, 24], r1: [-45, 66], r2: [-45, 90], t1: [80, 20], t2: [80, 38], t3: [81, 53], w1: [100, 54.5], w2: [122, 54.5], n1: [-41, -69], n2: [-10, -69], n3: [34, -69], n4: [60, -69], n5: [80, -69], p1: [-41, -36],
  s1: [12, -9], s2: [-8.6, -10], s3: [-8.6, -49], s4: [10, -48.4], s5: [22.5, -48.4], s6: [40.5, -32], s7: [40.4, -9.6], s8: [16, -22], c1: [-82, -14], c2: [-82, -27], v1: [-86, 25], v2: [-70.5, 25], v3: [-78.7, 7.2], v4: [-78.7, 43], j1: [-30, 66], y1: [57, 44], u1: [80, -38], z1: [92.4, -6], z2: [92.4, -42], z3: [-58, -80.5], z4: [-93, -79.5], k1: [-7, -4], s9: [40.5, -47], s10: [11.6, -32], s11: [20.6, -32], v5: [-78.7, 20], v6: [-78.7, 30],
};
const WAYS = 'a-b b-c c-d e-f f-g g-h q0-q1 q1-q2 q2-q3 q3-q4 q4-q5 q5-q6 q6-q7 e-m1 m1-q5 f-l1 l1-q7 c-b1 b1-q2 q2-r1 r1-r2 h-t1 t1-t2 t2-t3 t3-w1 w1-w2 h-u1 u1-n5 n5-n4 n4-n3 n3-n2 n2-n1 n1-p1 p1-c e-s1 s1-s2 s2-s3 s3-s4 s4-s5 s5-s9 s9-s6 s6-s7 s7-s1 s1-s8 s8-s10 s10-s4 s8-s11 s11-s5 a-c1 c1-c2 a-v3 v3-v5 v5-v1 v5-v2 v6-v1 v6-v2 v6-v4 v4-q0 v4-q1 q3-j1 y1-q7 h-z1 z1-z2 n1-z3 z3-z4 d-k1 k1-e k1-s2 f-s7'.split(' ').map((s) => s.split('-'));

const BARKS = {
  any: ['Mind the puddle!', 'Fine drying weather.', 'Have you seen the price of candles?', 'Good day to you.', 'My feet, my poor feet.', 'They say it will rain by Tuesday.', 'Hot pies! Well, warm pies.', 'I had a cousin in Bristol once.', 'Who left that cart there?', 'Late again. Always late.', 'Somebody ought to write a play about it.', 'Is that mutton I smell?'],
  quay: ['The tide waits for nobody.', 'Mackerel! Fresh as gossip!', 'Mind your toes, crate coming!', 'A fair wind tomorrow, I reckon.', 'That gull has my breakfast.', 'She came in from the Humber last night.'],
  square: ['Two for a penny!', 'Best apples in the city!', 'Feel that cloth. Go on, feel it.', 'Is this a fair price? Is it?', 'Onions! Strong ones!'],
  church: ['They promised us a new spire.', 'Quiet, for once.', 'Struck by lightning, she was.'],
  night: ['Lanterns out! Mind the dark!', 'All is well, more or less.', 'Home, before the watch asks.', 'One more cup, then bed.'],
};
const HUES = [0x7d4636, 0x4f5f66, 0x626a40, 0x8f6d3d, 0x67525f, 0x75593c, 0x4d6257, 0x8a5c4a, 0x99804f, 0x55586a, 0x9e7350, 0x60706f], SKINS = [0xf0cfae, 0xe0b48c, 0xd39d74, 0xb07b52, 0x8d5a3b, 0x6d432b, 0xe9c39f], HAIRS = [0x2a1a12, 0x4a3222, 0x7a5230, 0xa3491f, 0xc9a25a, 0x9b948a, 0x1a1614];
/** Browns and faded colours, so that the captain and the named people stand out. Hexes only: see js/game/data/people.js. */
function randomLook(r, i) {
  const p = (a) => a[(r() * a.length) | 0], gown = r() < 0.45, coat = p(HUES);
  return { build: i % 9 === 8 ? 'child' : p(['slim', 'slim', 'broad']), skin: p(SKINS), hair: p(HAIRS), hairStyle: p(gown ? ['bun', 'long', 'curly', 'bun'] : ['short', 'curly', 'long', 'short', 'bald']), beard: i % 9 === 8 || gown ? 'none' : p(['none', 'short', 'full', 'moustache', 'none']), coat, trim: p([0xe7cf8e, 0xf0e9d8, 0xc9a14a, 0x2b2622]), hose: p(HUES), dress: gown ? coat : null, apron: r() < 0.4 ? p([0xf0e9d8, 0xd9cba8, 0x8a6a4a]) : null, cloak: r() < 0.16 ? p(HUES) : null, hatStyle: p(gown ? ['coif', 'coif', 'brim', 'hood', 'none'] : ['flat', 'flat', 'brim', 'tall', 'none', 'hood']), hat: p([0x2b2622, 0x5b4632, 0xf0e9d8, 0x4a3a5a, 0x6b4a2f, 0xc9a869]), ruff: r() < 0.2, item: r() < 0.3 ? 'basket' : null };
}
/** A soldier in the colours of the house he stands in front of. */
export const GUARD = (coat, trim) => ({ coat, trim, hose: 0x7a1f28, hatStyle: 'helmet', beard: 'short', hair: 0x4a3222, tabard: coat, item: 'halberd', boots: true, build: 'broad' });

/**
 * guests: people with a model of their own, see invite() in folk.js. nodes and ways: walking routes. street: places for named people without a house, at: for one of them. guards, chat: [x, z, yaw]
 * place(walker): the list of barks that fits. pigeons: two flocks. hens, dog: where they live. people: named people, if they are not game.cityFolk.
 */
export const LONDON_FOLK = {
  guests: { kit: 'person-kit', stall: 'person-trader', walker: 'person-labourer' },
  nodes: NODES, ways: WAYS, barks: BARKS, look: randomLook, guard: GUARD(0xa8232c, 0xe8b84a),
  street: [[2.6, 47.4], [15.5, 48.2], [-19, 45.6], [24, -34], [9, -34], [-70, 46.5], [33, -8]], at: { pip: [-29.8, 0, 60.5] },
  guards: [[-88.9, 21.6, Math.PI / 2], [-88.9, 28.4, Math.PI / 2], [84.4, 22.6, -Math.PI / 2], [84.4, 27.4, -Math.PI / 2]],
  chat: [[-20.6, 44.4, 1.2], [-18.6, 44.9, -1.6], [49.5, 38.9, 2.6], [-53.6, 50.4, 0.4], [28.5, -47.5, 2.2], [27.2, -48.6, 0.6]],
  place: (w) => (w.kind === 'stall' && w.z < 0 ? 'square' : w.z > 40 && Math.random() < 0.7 ? 'quay' : w.x < -52 && w.z < -8 ? 'church' : 'any'), // which of the barks
  pigeons: [[16, -24.5], [-78, -22]], hens: [101, -27], dog: [5, 51],
};

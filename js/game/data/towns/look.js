/** The look of a townsman or townswoman of a cold sea, from a plain start. gown() dresses a woman. The words are those of js/gfx/character.js. */
export const L = (o) => ({ build: 'slim', skin: 0xf0c8a4, hair: 0x9a7444, hairStyle: 'short', beard: 'none', coat: 0x3a3a44, trim: 0xf4f0e6, hose: 0x3a342c, dress: null, apron: null, cloak: null, hat: 0x2b2a2e, hatStyle: 'flat', ruff: false, ...o });
export const gown = (c, o) => L({ dress: c, coat: c, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea, ...o });
export const again = (s, T) => T.w.ashore > 1;
export const found = (id) => (s) => !!s.discoveries[id];

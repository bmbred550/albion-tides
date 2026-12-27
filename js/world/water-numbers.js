/**
 * The dials of the water: colours of the regions, states of the sea, tiers for slow machines, and the layers of small waves.
 * To make another sea, change numbers here, not shaders (water-look.js) and not shapes. No three.js in this file, so that the rule tests can read it.
 */
/** Colours of the water itself, without the sky on it. deep: offshore. shallow: over the ground near a shore. crest: light that comes through a wave. reach: metres from the shore to deep water. */
export const PALETTES = {
  home: { deep: '#10393e', shallow: '#5a9280', crest: '#4f8f78', reach: 52 },
  tropic: { deep: '#07506e', shallow: '#4cc4b4', crest: '#59cdb8', reach: 62 },
  cathay: { deep: '#255654', shallow: '#8a9a6c', crest: '#8fb288', reach: 70 },
  polar: { deep: '#163c4e', shallow: '#5d98a0', crest: '#86c0bd', reach: 26 },
};
/** waveHeight 1 is a fresh breeze. swell: how much higher still the long waves go. chop: how pointed the crests are. ripple, short: steepness of the small waves. foam: 0 none, 1 a gale. */
export const SEA_STATES = {
  calm: { waveHeight: 0.62, swell: 1, chop: 1.05, ripple: 0.09, short: 0.05, foam: 0.05 },
  breeze: { waveHeight: 1.0, swell: 1.12, chop: 1.35, ripple: 0.115, short: 0.076, foam: 0.42 },
  rough: { waveHeight: 1.3, swell: 1.3, chop: 1.4, ripple: 0.115, short: 0.095, foam: 0.55 },
  storm: { waveHeight: 2.05, swell: 1.65, chop: 1.55, ripple: 0.15, short: 0.12, foam: 1 },
  mist: { waveHeight: 0.4, swell: 1, chop: 1, ripple: 0.05, short: 0.03, foam: 0 },
  harbour: { waveHeight: 0.05, swell: 1, chop: 1, ripple: 0.06, short: 0.026, foam: 0 },
};
/** The weather of the game (sky.js) and the sea that belongs to it. */
export const STATE_OF = { clear: 'calm', breeze: 'breeze', fog: 'mist', rain: 'rough', storm: 'storm' };
/** What a tier draws. maps: how many layers of small waves. trains: waves that move the surface. */
export const TIERS = { full: { maps: 4, trains: 4, rows: 1 }, light: { maps: 3, trains: 4, rows: 0 }, plain: { maps: 2, trains: 3, rows: 0 } };

/**
 * The layers of small waves. Each is a map laid on the water at an angle to the wind, and carried along by it. Like the wave trains they
 * are kept as an offset at an origin near the viewer, so that they can turn with the wind and never lose precision.
 */
export const LAYERS = [ // size of the patch in metres, angle to the wind, metres a second
  { size: 9.7, turn: 0.21, v: 1.1 }, { size: 83, turn: -0.27, v: 4.4 }, { size: 23.3, turn: -0.74, v: 1.7 }, { size: 211, turn: 0.52, v: 7 },
  { size: 21, turn: 0, v: 0.35 }, { size: 47, turn: 0.3, v: 0.5 },       // foam: it lies on the water and hardly drifts
];
export function createLayers(V4, dir = 0.9) {
  const at = LAYERS.map((l, i) => ({ x: i * 0.37, y: i * 0.61 })), value = LAYERS.map(() => new V4()), S = { x: 0, z: 0, dir };
  return { value, advance(dt, want, x, z, snap) {
    const dx = x - S.x, dz = z - S.z, move = Math.hypot(dx, dz) > 48; let turn = Math.atan2(Math.sin(want - S.dir), Math.cos(want - S.dir)) * (snap ? 1 : 1 - Math.exp(-dt / 12));
    LAYERS.forEach((l, i) => {
      const o = at[i], a = S.dir + l.turn, ux = Math.sin(a) / l.size, uz = -Math.cos(a) / l.size;
      if (move) { o.x += ux * dx + uz * dz; o.y += -uz * dx + ux * dz; }
      o.x -= l.v * dt / l.size; o.x -= Math.floor(o.x); o.y -= Math.floor(o.y);
      const b = a + turn; value[i].set(Math.sin(b) / l.size, -Math.cos(b) / l.size, o.x, o.y);
    });
    S.dir += turn; if (move) { S.x = x; S.z = z; }
    return S;
  } };
}

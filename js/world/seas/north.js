/** The Northern Seas as they look from the ship: the towns, and the shapes of the finds. index.js explains the keys. */
import { townView } from '../harbour.js';

const GREY = '#9a968c', DARK = '#6f6c66', SLATE = '#5a636c';
const TOWNS = {
  edinburgh: townView({ seed: 1583, houses: 105, walls: ['#a8a294', '#b8b0a0', '#979184', '#c4b9a4', '#8c867a'], roofs: [SLATE, '#4f5963', '#8a5a48', '#6b7078'], shape: 'steps', size: [2.5, 4.4, 5], stone: '#7d7a72', churches: [[16, 40, '#a39c8c', SLATE, false, 1.15], [-34, 26, '#b0a898', SLATE, true, 0.8]], boats: [[-26, 5], [-19, 6, 1.1, 0], [22, 5, 1.6], [30, 6, 1.1, 0], [38, 5, 1.5]],
    extras(k, { at, take, ground }) { // the rock with the castle on it, and the hill like a lion
      const p = at(-14, 62), y = ground(p.x, p.z); k.at(p.x, y - 4, p.z, 0.3); k.rock(0, 5, 0, 17, '#5f5b54', 31, 0.95, 2, '#6f7f4c'); k.at(p.x, y + 13.5, p.z, 0.3, 0.8); k.box(0, -3, 0, 14, 7, 9, GREY, 0.97); k.battlement(0, 4, 0, 14, 9, GREY, 6); k.box(-3.4, 4, -0.6, 5, 5, 5, '#a8a294'); k.roof(-3.4, 9, -0.6, 5, 2.4, 5, SLATE, GREY); k.cyl(5, -3, 3, 2.6, 2.4, 9, DARK, 10); k.battlement(5, 6, 3, 3.8, 3.8, DARK, 3); take(p.x, p.z, 19);
      const q = at(46, 66), g = ground(q.x, q.z); k.at(q.x, g - 6, q.z, 0.4); k.rock(0, 2, 0, 24, '#6f7f4c', 12, 0.7, 2, '#7f9150'); k.rock(12, 1, 4, 14, '#6a7a48', 5, 0.7, 2, '#7f9150'); take(q.x, q.z, 25); } }),
  bergen: townView({ seed: 1360, houses: 95, walls: ['#a8483a', '#c79a4a', '#8a5a3c', '#e0d6bc', '#6b4a34', '#b5603c'], roofs: ['#5f6a4a', '#6b5a48', '#7a6a50', '#8a4a38'], shape: 'gable', size: [2.4, 5.4, 3.8], high: 26, quay: 'wood', churches: [[28, 24, '#a7a093', SLATE, true, 0.9], [-30, 22, '#cfc6b2', SLATE, false, 0.8]], castle: [44, 14, '#a39c8f', 0.6] }),
  hamburg: townView({ seed: 1558, houses: 120, walls: ['#a5563f', '#8f4a3a', '#b8684a', '#c98a66', '#7d443a'], roofs: ['#a84f38', '#8c4636', '#b5603f', '#6b5a54'], shape: 'steps', size: [2.4, 4.6, 5], churches: [[-30, 22, '#96503c', '#6fa39a', true, 1], [-8, 34, '#a05a44', '#6fa39a', true, 1.25], [14, 24, '#96503c', '#6fa39a', true, 0.95], [34, 32, '#a05a44', '#6fa39a', true, 1.1], [52, 20, '#8f4a3a', '#6fa39a', true, 0.85]], cranes: [-16, 4, 22] }),
};
export { TOWNS };
export const RULE = {}, HIT = {}, BUILD = {}, LIVE = {}, CUE = {}, RELICS = {};

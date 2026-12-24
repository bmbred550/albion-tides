/**
 * Places to walk through and solve, one step at a time (../site.js for the rules, js/site/ for the picture).
 *   nodes: where one can stand: name: said on the way there, at [x, z] in metres, look: the way one faces on arriving (degrees, 0 = north, 90 = east), tilt: up or down, to: nodes one can walk to.
 *   things: what can be touched: near: the nodes it can be reached from, view: { from: [x, y, z], at: [x, y, z] } for the close look.
 *     spot: where the mark to touch hangs, when it is not the point that is looked at. A node may have one, too, when it is very near.
 *     act: the words on the button, for a lever.
 *     kind  read (gives a page of the notebook), take, pulls (one of several, in the right order), dial (a value), lever, gate
 *   out: the way back to the ship, seen from a node.
 *     dial: steps, start, and what it says: by (degrees for each step) or names (one word for each step). lever: solve (its stage), and answer and power of its own when there is more than one.
 *     after: a stage; the thing is only there when that is done. text on a lever with solve is said when one stands before it.
 *   last: the node where one stands when everything is solved, if it is another one.
 *   nodes may have a height: at: [x, z, y].
 *   dull: what a failed Think says, when the abbot does not fit.
 *   gates: a way that stays shut until a stage of any kind is done.
 *   power: the thing without which the last lever does nothing. answer: the right value of each dial. marks: what the notes of the pulls are called.
 *   stages: what has to be done, in order, with hints for each. The Think button gives the hints of the first one that is not done.
 */
import { merged } from './packs.js';
export const SITES = {
  binham: {
    name: 'Under Binham Priory', start: 'stair',
    enter: 'The steps go down under the broken wall. Somebody has kept them swept, or something has.', out: { node: 'stair', at: [0, 2.3, 10], label: 'Up to the daylight' },
    nodes: {
      stair: { name: 'The steps', at: [0, 6.2], look: 0, to: ['vault'] },
      vault: { name: 'The vault', at: [0, 1.6], look: 0, to: ['stair', 'gateway'] },
      gateway: { name: 'The three ropes', at: [0, -2.4], look: 0, to: ['vault', 'tunnel'] },
      tunnel: { name: 'The tunnel', at: [0, -10], look: 0, to: ['gateway', 'fork'] },
      fork: { name: 'The parting of the ways', at: [0, -17], look: 0, to: ['tunnel', 'fiddler', 'door'] },
      fiddler: { name: 'The left way', at: [-7.2, -21.6], look: 300, tilt: -17, to: ['fork'] },
      door: { name: 'The right way', at: [5.2, -22.6], look: 40, to: ['fork', 'clock'] },
      clock: { name: 'The clock wall', at: [8.6, -27.4], look: 40, to: ['door'] },
    },
    gates: { tunnel: { from: 'gateway', until: 'bells', shut: 'An iron gate. There is no lock on it, and no handle. A chain goes up from it, through the ceiling, to wherever the bells are.' } },
    things: {
      painting: { kind: 'read', page: 'painting', near: ['stair', 'vault'], view: { from: [-1.6, 1.65, 0.6], at: [-4.85, 1.75, 0.6] }, label: 'The painted wall', text: 'A fiddler, a dog and a young moon. It is newer than the rest of the wall. Somebody painted this to remember somebody.' },
      slab: { kind: 'read', page: 'slab', near: ['stair', 'vault'], view: { from: [1.9, 1.7, 0.6], at: [4.8, 1.25, 0.6] }, label: 'The stone with holes', text: 'A gravestone, set upright in the wall. There is no name on it. There are five round holes, at three heights: low, high, middle, high, low. It is not a pattern. It is a tune.' },
      bell0: { kind: 'pulls', group: 'bells', value: 1, near: ['gateway', 'vault'], label: 'Left', at: [-1, 1.3, -4.98] },
      bell1: { kind: 'pulls', group: 'bells', value: 2, near: ['gateway', 'vault'], label: 'Middle', at: [0, 1.3, -4.98] },
      bell2: { kind: 'pulls', group: 'bells', value: 0, near: ['gateway', 'vault'], label: 'Right', at: [1, 1.3, -4.98] },
      prints: { kind: 'read', page: 'prints', near: ['fork'], view: { from: [-1.1, 1.75, -18.4], at: [-2.3, 0, -19.6] }, label: 'Marks in the dust', text: 'A man and a dog went in on the left. The dog came out again, running.' },
      key: { kind: 'take', page: 'key', near: ['fiddler'], view: { from: [-7.9, 1.35, -22.3], at: [-9.2, 0.35, -23.3] }, label: 'The fiddler', text: 'He is sitting against the wall with his hat over his eyes, as if he were waiting for the rain to stop. The roof came down behind him. The fiddle is across his knees. Under his hand there is a great iron key.', gone: 'He is still waiting. You have taken the key, and left him the fiddle.' },
      wind: { kind: 'lever', needs: 'key', near: ['clock', 'door'], view: { from: [9.52, 1.5, -29.8], at: [10.51, 1.2, -31.54] }, label: 'Keyhole', act: 'Turn the key', no: 'A square hole, as big as your fist. Something was meant to go in here and be turned.', text: 'The key goes in as if it had been there yesterday. Forty turns. High above you a stone weight climbs up into the dark.' , again: 'It is wound as tight as it will go.' },
      moon: { kind: 'dial', steps: 30, start: 9, near: ['clock'], view: { from: [8.11, 1.95, -29.68], at: [9.55, 2.25, -32.2] }, label: 'Wheel of the moon', text: 'Thirty teeth, one for each day of the moon\'s age. A small round moon in the middle turns from black to silver.', unit: 'day' },
      tide: { kind: 'dial', steps: 12, start: 0, near: ['clock'], view: { from: [10.91, 1.95, -28.08], at: [12.35, 2.25, -30.6] }, label: 'Wheel of the sea', text: 'Twelve hours, and a hand in the shape of a fish. Round the edge is written: FLOD AT LONDON BRIGGE.', unit: 'hour' },
      lever: { kind: 'lever', near: ['clock'], label: 'Lever', act: 'Pull the lever', view: { from: [10.29, 1.5, -29.24], at: [11.31, 1.1, -31.02] }, solve: 'clock' },
    },
    /** The order of the bells: 0 low, 1 middle, 2 high. */
    tune: [0, 2, 1, 2, 0], power: 'wind', answer: { moon: 5, tide: 7 },
    stages: [
      { id: 'bells', title: 'The iron gate', done: 'Five notes hang in the dark. Then a chain runs, somewhere above, and the iron gate goes up into the roof.',
        wrong: 'The last note dies. Nothing moves. Somewhere above you a bat turns over.',
        hints: ['A gate with no lock is opened by something else. What else is there in this room that moves?', 'The stone in the east wall is a tune: five notes, at three heights. The three bells hang above the ropes, a great one, a middling one and a small one.', 'The great bell is the low note, and the small bell is the high one. The right rope rings the great bell, the left rope the middling one, the middle rope the small one. Ring low, high, middle, high, low.'] },
      { id: 'key', title: 'The two ways', done: '',
        hints: ['A clock that has stopped wants winding. The leaf says that something went down with the music.', 'Read the dust at the fork. The dog came back from one of the two ways, and the man did not.', 'Take the left way at the fork. What you need is under the fiddler\'s hand.'] },
      { id: 'clock', title: 'The clock', done: 'For one moment there is nothing at all. Then, deep in the wall, something that has been holding its breath for fifty years lets it go.',
        unwound: 'The lever moves, and falls back. There is no weight behind it. Nobody has wound the clock.',
        moonWrong: 'Tick. Tick. Then a knock, behind the wheel of the moon, and it stops. This is not the night on which it stopped.',
        tideWrong: 'Tick. Tick. The wheel of the moon goes round, smooth as butter. Then the wheel of the sea catches, and it stops. The moon is right. The sea is not.',
        hints: ['It stopped on a certain night, and it will only start again from there. Who would remember which night? Look at what somebody painted.', 'Count the strokes beside the moon on the painted wall: that is the moon\'s age. Then look at the tide table. It gives the hour of the flood for the first few days, and it goes up by the same step each day.', 'The moon is 5 days old. The flood is at 3 on the day of the new moon, and 48 minutes later on each day after that. Five times 48 minutes is four hours, so set the wheel of the sea to 7.'] },
    ],
  },
  ...merged('sites'),
};

/**
 * The explorer's workshop: tools and improvements in four branches, bought once at the shipyard and kept when the ship is changed.
 *   after: the tool before it. needs: finds, studies and so on (G.meets in ../discoveries.js). price in crowns.
 *   dice: bonus on checks { <skill or field>: n }. at: 'sea' | 'shore' limits it to one of them.
 *   fx: effects summed by G.fx, the same keys as the career perks. opens: a word on what it leads to.
 * To add one, add a line. The tree, the shop and the dice follow.
 */
export const BRANCHES = {
  way: { name: 'Finding the way', icon: 'globe', text: 'Where you are, and where the water is.' },
  rig: { name: 'Hull and rig', icon: 'hull', text: 'A ship that goes farther and comes home drier.' },
  kit: { name: 'Field kit', icon: 'spade', text: 'What you carry ashore, and over the side.' },
  ship: { name: 'Explorers\' ships', icon: 'ship', text: 'Ships built to go and look, not to carry or to fight.' },
};
export const TOOLS = {
  lead: { branch: 'way', name: 'Lead and tallow', price: 60, icon: 'anchor', needs: {}, dice: { hand: 1 }, at: 'sea', text: 'A weight on a line, with a lump of tallow that brings up a taste of the bottom.' },
  staff: { branch: 'way', name: 'Cross-staff and almanac', price: 240, icon: 'sun', after: 'lead', needs: { study: { globe: 2 } }, dice: { globe: 1 }, fx: { sight: 0.08 }, text: 'You look straight at the noon sun, and lose one eye a little at a time. You know where you are.' },
  tides: { branch: 'way', name: 'The abbot\'s tide table', price: 90, icon: 'moonstar', after: 'staff', needs: { found: ['seaclock'] }, dice: { globe: 1 }, fx: { speed: 0.04 }, text: 'Copied from the sea-clock at Binham. The sea now keeps its appointments with you.' },
  backstaff: { branch: 'way', name: 'Captain Davis\'s back-staff', price: 900, icon: 'spyglass', after: 'tides', needs: { study: { globe: 6 }, count: 20 }, dice: { hand: 1 }, fx: { sight: 0.08, storm: 0.1 }, text: 'You turn your back on the sun and measure its shadow. So simple that it took five thousand years.' },
  tallow: { branch: 'rig', name: 'Clean hull and fresh tallow', price: 150, icon: 'hull', needs: {}, fx: { speed: 0.03 }, text: 'Beach her, scrape her, grease her. The weed was mostly holding on out of habit.' },
  shallop: { branch: 'rig', name: 'A stout ship\'s boat', price: 280, icon: 'boat', after: 'tallow', needs: { count: 5 }, dice: { hand: 1, craft: 1 }, at: 'shore', text: 'Six oars, flat enough to float on a wet lawn. Landings stop being a matter of luck.' },
  whip: { branch: 'rig', name: 'Whipstaff', price: 460, icon: 'target', after: 'shallop', needs: { lvl: { adventure: 5 } }, dice: { hand: 1 }, at: 'sea', fx: { turn: 0.08 }, text: 'A lever on the tiller, so that the helmsman can stand where he can see what he is about to hit.' },
  sheath: { branch: 'rig', name: 'Hawkyns\'s sheathing', price: 1250, icon: 'shield', after: 'whip', needs: { count: 16 }, fx: { sea: 0.5, storm: 0.1 }, text: 'Elm boards over hair and tar. The worm eats the elm, meets the tar, and thinks again. She stands rougher seas.' },
  glass: { branch: 'kit', name: 'Master Digges\'s perspective glass', price: 180, icon: 'spyglass', needs: { count: 3 }, dice: { eyes: 1 }, text: 'Two lenses and a long tube. Things far off come near, and stand on their heads.' },
  press: { branch: 'kit', name: 'Naturalist\'s box', price: 170, icon: 'leaf', after: 'glass', needs: { study: { nature: 2 } }, dice: { nature: 1 }, text: 'Paper, pins, a flower press, and jars that nobody else aboard may open.' },
  spades: { branch: 'kit', name: 'Digger\'s bundle', price: 240, icon: 'spade', after: 'press', needs: { study: { relics: 2 } }, dice: { relics: 1 }, opens: 'What lies in cliffs and under grass', text: 'Three spades, two trowels and nine small brushes. The brushes are for the important part.' },
  dredge: { branch: 'kit', name: 'The long dredge', price: 620, icon: 'rope', after: 'spades', needs: { count: 14, study: { globe: 4 } }, dice: { hand: 1 }, at: 'sea', opens: 'What lies on the bed of the sea', text: 'An iron jaw on sixty fathoms of line. It bites whatever is down there, and brings you a piece.' },
};
export const TOOL_IDS = Object.keys(TOOLS);

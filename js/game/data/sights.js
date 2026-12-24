import { SHORT, LEADS, setOf } from './lore.js';
import { LOW_SIGHTS, LOW_LANDINGS } from './holland.js';
import { FAR_SIGHTS, FAR_LANDINGS } from './indies.js';
import { all } from './packs.js';
import { chartOf } from '../../core/geo.js';

/** A pack may also put things on the chart of England, such as what stands on the English side of its sea. */
const here = (x) => chartOf(x.lon, x.lat).id === 'home', there = (x) => !here(x);
/**
 * Discoveries. Coordinates are real (decimal degrees), nudged by at most a couple of
 * kilometres towards the water where the thing itself stands a little inland.
 * radius is in world units (1 = 100 m). rank 1-4 sets the reward.
 * SIGHTS, LANDINGS and FISHING hold the chart of England. WORLD_SIGHTS, WORLD_LANDINGS and WORLD_FISHING hold every chart.
 */
export const SIGHTS = [
  { id: 'tilbury', name: 'Tilbury Fort', kind: 'Fortress', lon: 0.375, lat: 51.452, radius: 30, model: 'castle', rank: 1, hint: 'on the north bank of the Thames, facing Gravesend',
    lore: 'King Henry\'s blockhouse guards the narrowest reach of the lower Thames, with its guns laid to cross those of Gravesend. In the summer of 1588 the Queen came to the camp here and told her troops that she had "the heart and stomach of a king".' },
  { id: 'reculver', name: 'The Reculver Towers', kind: 'Sea mark', lon: 1.199, lat: 51.385, radius: 50, model: 'tower', rank: 1, hint: 'on the north shore of Kent, west of the Foreland',
    lore: 'Two tall towers were added in the 12th century to a church begun in 669, which itself stands inside a Roman fort. Every master bound for the Thames knows them, for they mark the safe water off the Kent flats.' },
  { id: 'dover', name: 'The White Cliffs of Dover', kind: 'Natural wonder', lon: 1.372, lat: 51.137, radius: 70, model: 'cliffs', rank: 1, hint: 'where England comes closest to France',
    lore: 'The chalk rises over three hundred feet, built from the shells of creatures too small to see. On a clear day France is plainly visible, being only twenty-one miles off. The cliffs stay white because the sea never stops trimming them.' },
  { id: 'goodwin', name: 'The Goodwin Sands', kind: 'Hazard', lon: 1.52, lat: 51.25, radius: 55, model: 'sandbank', rank: 1, hint: 'four miles off Deal, dry at low water',
    lore: 'Ten miles of sand that dry out at low tide and turn soft as the sea returns. Mariners call them the ship-swallower. Legend says that they were once the island of Lomea, estate of Earl Godwin, drowned for the want of a good sea wall.' },
  { id: 'beachy', name: 'Beachy Head', kind: 'Natural wonder', lon: 0.255, lat: 50.732, radius: 60, model: 'cliffs', rank: 1, hint: 'on the great chalk headland of Sussex',
    lore: 'At more than five hundred feet this is the highest chalk sea cliff in Britain. The name has nothing to do with beaches: it comes from the Norman French "beau chef", or fine headland, and English sailors did the rest.' },
  { id: 'catherine', name: 'St Catherine\'s Light', kind: 'Lighthouse', lon: -1.302, lat: 50.585, radius: 55, model: 'lighthouse', rank: 2, hint: 'on the southern tip of the Isle of Wight',
    lore: 'After the wine ship St Mary of Bayonne was wrecked in 1313, Walter de Godeton was made to build this tower as penance for taking her cargo. A priest tended the light and sang masses for sailors until the Dissolution put out both.' },
  { id: 'needles', name: 'The Needles', kind: 'Natural wonder', lon: -1.594, lat: 50.662, radius: 50, model: 'needles', rank: 2, hint: 'off the western point of the Isle of Wight',
    lore: 'Three teeth of chalk stand in a row where the island runs out into the sea. A fourth, tall and thin and called Lot\'s Wife, is the one that looks like a needle. It fell in the storm of 1764, so look while you can.' },
  { id: 'harry', name: 'Old Harry Rocks', kind: 'Natural wonder', lon: -1.922, lat: 50.643, radius: 50, model: 'stack', rank: 2, hint: 'at the end of the Purbeck hills, by Poole',
    lore: 'These chalk stacks were once joined to the Needles by a ridge the sea has since eaten. Some say Old Harry is the Devil, who slept here. Others favour Harry Paye of Poole, a pirate who hid his ship behind the rocks.' },
  { id: 'durdle', name: 'Durdle Door', kind: 'Natural wonder', lon: -2.277, lat: 50.619, radius: 50, model: 'arch', rank: 2, hint: 'on the Dorset shore, west of the Purbeck hills',
    lore: 'A band of hard Portland limestone stood while the softer rock behind it washed away, and the waves then knocked through a door. The name is old: "thirl" meant to pierce in the English of a thousand years ago.' },
  { id: 'race', name: 'The Portland Race', kind: 'Hazard', lon: -2.45, lat: 50.485, radius: 55, model: 'whirlpool', rank: 2, hint: 'in the broken water south of Portland Bill',
    lore: 'Two tides run down either side of Portland and collide off the Bill over a shallow ledge. The sea stands up and boils even on windless days. Prudent masters pass close under the cliff, or many miles outside.' },
  { id: 'chesil', name: 'Chesil Beach', kind: 'Natural wonder', lon: -2.57, lat: 50.615, radius: 55, model: 'sandbank', rank: 2, hint: 'on the long shingle west of Portland',
    lore: 'A bank of pebbles eighteen miles long, sorted by the waves from pea-sized in the west to potato-sized at Portland. Local fishermen landing in the dark can tell where they are by the size of the stones.' },
  { id: 'halcyon', name: 'The Wreck of the Halcyon', kind: 'Wreck', lon: -3.02, lat: 50.53, radius: 50, model: 'wreck', rank: 2, hint: 'somewhere in Lyme Bay',
    lore: 'Your uncle Barnaby\'s ship, broken on a ledge that no chart shows. Her boats are gone and her sea chest is not, which suggests that Barnaby left in good order. The galley is suspiciously tidy.' },
  { id: 'lyme', name: 'The Snake-Stones of Lyme', kind: 'Curiosity', lon: -2.905, lat: 50.715, radius: 45, model: 'fossil', rank: 2, hint: 'in the dark cliffs by Lyme Regis',
    lore: 'The blue-grey cliffs shed coiled stone creatures after every storm. Country people say that they are snakes turned to stone. They are ammonites, sea animals that died out some sixty-six million years ago, though nobody in 1588 will believe you.' },
  { id: 'eddystone', name: 'The Eddystone Rocks', kind: 'Hazard', lon: -4.265, lat: 50.18, radius: 50, model: 'stack', rank: 3, hint: 'nine miles off Rame Head, in open sea',
    lore: 'A reef of ancient red rock, almost covered at high water, squarely in the path to Plymouth. It has no light. More than a century will pass before Henry Winstanley lights the first tower here, in 1698.' },
  { id: 'lizard', name: 'The Lizard', kind: 'Headland', lon: -5.203, lat: 49.95, radius: 60, model: 'cliffs', rank: 3, hint: 'at the southernmost point of England',
    lore: 'The most southerly land in England, made of green serpentine rock that was once ocean floor. In the summer of 1588 the Spanish Armada was first sighted from here, and beacons carried the news along the coast.' },
  { id: 'mount', name: 'St Michael\'s Mount', kind: 'Abbey isle', lon: -5.478, lat: 50.112, radius: 50, model: 'castle', rank: 3, hint: 'in Mount\'s Bay, a little east of Land\'s End',
    lore: 'At low tide you may walk to it by a causeway of set stone. Benedictine monks once held the Mount as a daughter house of Mont-Saint-Michel in Normandy, and the stumps of a drowned forest still show in the bay at the lowest tides.' },
  { id: 'landsend', name: 'Land\'s End', kind: 'Headland', lon: -5.722, lat: 50.062, radius: 60, model: 'arch', rank: 3, hint: 'where England stops',
    lore: 'Granite cliffs and a sea arch mark the westernmost point of mainland England. The Greek writer Diodorus called it Belerion, and Ptolemy wrote it Bolerion. Tradition puts the lost land of Lyonesse under the water between here and Scilly.' },
  { id: 'scilly', name: 'The Isles of Scilly', kind: 'Islands', lon: -6.3, lat: 49.925, radius: 75, model: 'island', rank: 4, hint: 'twenty-eight miles beyond Land\'s End',
    lore: 'Some hundred and forty islands and rocks, of which only a handful are lived on. In Roman times many were one larger island. The sea has crept in since, and at low water old field walls run down the beach and out of sight.' },
  { id: 'tintagel', name: 'Tintagel', kind: 'Ruin', lon: -4.765, lat: 50.672, radius: 55, model: 'ruin', rank: 3, hint: 'on the north coast of Cornwall',
    lore: 'Earl Richard built this castle in the 1230s, largely because of the story that King Arthur was conceived here. Below it lies a real stronghold of the 5th and 6th centuries, whose people drank wine from the Mediterranean.' },
  { id: 'lundy', name: 'The Isle of Lundy', kind: 'Island', lon: -4.675, lat: 51.185, radius: 60, model: 'island', rank: 3, hint: 'on an island at the mouth of the Bristol Channel',
    lore: 'Lundy is Norse for "puffin island", because the birds nest on its western slopes from April to July. The Marisco family ran it as a pirates\' nest until Henry III hanged one of them and built a castle, paid for partly in rabbit skins.' },
  { id: 'caernarfon', name: 'Caernarfon Castle', kind: 'Fortress', lon: -4.29, lat: 53.14, radius: 55, model: 'castle', rank: 3, hint: 'at the southern door of the Menai Strait',
    lore: 'Edward I began it in 1283, giving its walls bands of coloured stone that recall the walls of Constantinople. His son, the first English Prince of Wales, was born here in 1284 while it was still a building site.' },
  { id: 'peel', name: 'Peel Castle, Isle of Man', kind: 'Fortress', lon: -4.7, lat: 54.23, radius: 55, model: 'castle', rank: 3, hint: 'on the west side of the Isle of Man',
    lore: 'A fortress of red sandstone fills a small tidal island beside the town of Peel. Vikings under Magnus Barefoot built a wooden fort here in the 11th century. A black ghost dog is said to walk the guardroom.' },
  { id: 'giants', name: 'The Giant\'s Causeway', kind: 'Natural wonder', lon: -6.512, lat: 55.25, radius: 60, model: 'causeway', rank: 4, hint: 'on the far north coast of Ireland',
    lore: 'Some forty thousand columns of basalt, most of them six-sided, step down into the sea. Lava cooled and cracked into this shape about sixty million years ago. The people here credit Finn McCool, who wanted to fight a Scottish giant with dry feet.' },
  { id: 'orford', name: 'Orford Castle', kind: 'Fortress', lon: 1.545, lat: 52.09, radius: 50, model: 'tower', rank: 1, hint: 'behind the long spit of the Suffolk coast',
    lore: 'Henry II built this many-sided keep between 1165 and 1173 to overawe the barons of Suffolk. A chronicler tells of a wild, hairy merman caught in the nets here, who ate raw fish, said nothing, and at last slipped back to sea.' },
  { id: 'dunwich', name: 'Drowned Dunwich', kind: 'Ruin', lon: 1.645, lat: 52.277, radius: 50, model: 'ruin', rank: 1, hint: 'north of Orford, where the cliffs are crumbling',
    lore: 'Dunwich was one of the great ports of England until storms in 1286 and 1328 choked its harbour. House by house, the sea took the rest. Fishermen claim to hear church bells under the waves before bad weather.' },
  { id: 'flamborough', name: 'Flamborough Head', kind: 'Natural wonder', lon: -0.075, lat: 54.113, radius: 60, model: 'stack', rank: 2, hint: 'on the white headland of Yorkshire',
    lore: 'The most northerly chalk sea cliffs in Britain are cut into caves, arches and stacks. In spring hundreds of thousands of seabirds crowd the ledges, and the smell reaches a ship well before the view does.' },
  { id: 'whitby', name: 'Whitby Abbey', kind: 'Abbey', lon: -0.605, lat: 54.495, radius: 55, model: 'abbey', rank: 2, hint: 'on a cliff above a Yorkshire river mouth',
    lore: 'Saint Hild founded a house here in 657, and the Synod of 664 fixed the date of Easter in it. King Henry closed the abbey in 1539. Its tall shell was left standing, partly because ships steer by it.' },
  { id: 'farne', name: 'The Farne Islands', kind: 'Holy isles', lon: -1.6, lat: 55.635, radius: 34, model: 'seals', rank: 3, hint: 'on low rocks off the Northumbrian shore',
    lore: 'Grey seals haul out on these rocks all year. Saint Cuthbert lived alone on Inner Farne in the 7th century and made rules to protect its eider ducks, among the first such laws in the world.' },
  { id: 'bamburgh', name: 'Bamburgh Castle', kind: 'Fortress', lon: -1.7, lat: 55.6, radius: 34, model: 'castle', rank: 2, hint: 'on a black crag facing the Farne Islands',
    lore: 'The seat of the kings of Northumbria stands on a slab of volcanic rock above the beach. In 1464 it became the first castle in England to be beaten by cannon, and it still has not quite recovered.' },
  { id: 'lindisfarne', name: 'Lindisfarne', kind: 'Holy island', lon: -1.785, lat: 55.68, radius: 34, model: 'ruin', rank: 3, hint: 'on the Northumbrian shore, north of Bamburgh',
    lore: 'Monks made the Lindisfarne Gospels here in about the year 700. The Viking raid of 793 shocked all Christendom. Twice a day the tide covers the road to the island, and twice a day somebody misjudges it.' },
  { id: 'bass', name: 'The Bass Rock', kind: 'Wildlife', lon: -2.64, lat: 56.077, radius: 55, model: 'island', rank: 4, hint: 'in the mouth of the Firth of Forth',
    lore: 'A plug of old volcano rises sheer from the sea, white with gannets. The bird takes its learned name, Morus bassanus, from this very rock. The young ones were eaten at the best tables in Edinburgh, apparently on purpose.' },
  ...LOW_SIGHTS, ...all('sights').filter(here),
];
export const WORLD_SIGHTS = [...SIGHTS, ...all('sights').filter(there), ...FAR_SIGHTS];
/* Adds { short, leadsTo, set } to every sight. */
for (const s of WORLD_SIGHTS) { s.short = SHORT[s.id] || s.short; s.leadsTo = LEADS[s.id]?.[0] || null; s.set = setOf[s.id]?.id || null; }
/** Beaches and coves. A boat can be sent ashore, but none of them is a port. */
export const LANDINGS = [
  { id: 'pegwell', name: 'Pegwell Bay', lon: 1.4, lat: 51.315, radius: 26, flavour: 'Wide mud, wading birds and a smell of salt hay. Hengist and Horsa are supposed to have landed here, also without permission.' },
  { id: 'cuckmere', name: 'Cuckmere Haven', lon: 0.15, lat: 50.745, radius: 26, flavour: 'A quiet river mouth between white cliffs. There are fresh cart tracks on the beach, and no carts.' },
  { id: 'slapton', name: 'Slapton Sands', lon: -3.625, lat: 50.27, radius: 28, flavour: 'A long shingle bar with a lake of sweet water behind it. Moorhens regard you with suspicion.' },
  { id: 'helford', name: 'Helford Mouth', lon: -5.06, lat: 50.09, radius: 28, flavour: 'Oaks lean down to the tide in a deep green creek. Someone has recently rubbed out a chalk mark on the landing stone.' },
  { id: 'neigwl', name: 'Hell\'s Mouth', lon: -4.58, lat: 52.795, radius: 30, flavour: 'Porth Neigwl in Welsh, four miles of surf with no shelter from the south-west. The name was not given by a landlord.' },
  { id: 'ravenglass', name: 'Ravenglass', lon: -3.44, lat: 54.35, radius: 30, flavour: 'Three rivers meet behind the dunes, and a Roman bath-house still stands to its full height in the trees.' },
  { id: 'robinhood', name: 'Robin Hood\'s Bay', lon: -0.52, lat: 54.43, radius: 28, flavour: 'Cottages stacked like crates above a scar of rock. Everybody here is a fisherman, and nobody smells of fish.' },
  { id: 'blakeney', name: 'Blakeney Point', lon: 0.98, lat: 52.985, radius: 30, flavour: 'Marsh, samphire and creeks that move about in the night. Wild geese complain overhead.' },
  ...LOW_LANDINGS, ...all('landings').filter(here),
];
export const WORLD_LANDINGS = [...LANDINGS, ...all('landings').filter(there), ...FAR_LANDINGS];
export const FISHING = [
  { id: 'whitstable', name: 'Whitstable Oyster Beds', lon: 1.03, lat: 51.395, radius: 30, good: 'oysters', rate: 1 },
  { id: 'rye', name: 'Rye Bay', lon: 0.86, lat: 50.84, radius: 34, good: 'herring', rate: 1.1 },
  { id: 'smiths', name: 'Yarmouth Herring Grounds', lon: 2.05, lat: 52.7, radius: 50, good: 'herring', rate: 1.6 },
  { id: 'dogger', name: 'The Dogger Bank', lon: 2.1, lat: 54.6, radius: 90, good: 'stockfish', rate: 1.7 },
  { id: 'mounts', name: 'Mount\'s Bay Pilchards', lon: -5.4, lat: 50.02, radius: 34, good: 'herring', rate: 1.5 },
  { id: 'smalls', name: 'The Smalls', lon: -5.7, lat: 51.72, radius: 50, good: 'stockfish', rate: 1.4 },
  { id: 'zuiderzee', name: 'The Zuiderzee Herring', lon: 5.35, lat: 52.6, radius: 44, good: 'herring', rate: 1.4 },
  { id: 'manx', name: 'Manx Herring Grounds', lon: -4.95, lat: 54.02, radius: 46, good: 'herring', rate: 1.7 },
  ...all('fishing').filter(here),
];
export const WORLD_FISHING = [...FISHING, ...all('fishing').filter(there)];

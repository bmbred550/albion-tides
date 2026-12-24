/**
 * Living things to look for, each only where and when it can really be seen round England.
 * months: 0 = January. haunts: places with their own months. hours: only between these hours (may run past midnight).
 * shy: how hard it is to notice in passing (10 + Lookout or Fieldcraft, and the weather). sign: what a search turns up.
 * peak: the best months. rumour: what people say of it, all that a player learns before finding it (never the name, the place or the season).
 * Sources are listed in docs/GAME_DESIGN.md.
 */
const M = (a, b) => { const out = []; for (let m = a; ; m = (m + 1) % 12) { out.push(m); if (m === b) return out; } };
const ALL = M(0, 11);
import { all } from './packs.js';
export const WILDLIFE = [
  { id: 'gull', rumour: '"There is a white devil on the river that takes the bread out of a man\'s hand. Everybody knows him. Nobody has ever thought to draw him."', name: 'Herring Gull', model: 'gull', kind: 'Seabird', pay: 20, peak: [3, 4, 5, 6],
    haunts: [{ lon: 0.8, lat: 51.47, months: ALL }], where: 'in the mouth of the Thames', when: 'All year',
    short: 'Grey back, pink legs, and a yellow bill with a red spot. It looks you in the eye, and then it looks at your pie, and it has made up its mind.',
    lore: 'The red spot is for the chicks. They peck at it, and the parent brings up supper. The herring gull is the commonest large gull of these coasts, and it has always lived where the fish are landed. It can live for thirty years, so some of these have robbed the grandfather as well.' },
  { id: 'porpoise', rumour: '"Something breathes in the fog by the Nore. It is not a sailor. Sailors say good evening."', name: 'Harbour Porpoise', model: 'porpoise', kind: 'Sea beast', pay: 45, peak: [2, 3, 4, 7, 8],
    haunts: [{ lon: 0.98, lat: 51.53, months: ALL }], where: 'in the Thames Estuary', when: 'All year. Spring and late summer are best',
    short: 'A small dark back rolls over, puffs like a kettle and is gone. Londoners call it the puffing pig. It has never been asked.',
    lore: 'The harbour porpoise is the smallest whale of these seas, no longer than a man. It lives in the Thames Estuary all year, and is seen most in spring and late summer. In Tudor London porpoise was served on fast days, because the Church counted it as a fish.' },
  { id: 'puffin', rumour: '"A bird went past me with a face like a painted boat. I had not been drinking. I have been drinking since."', name: 'Puffin', model: 'puffin', shy: 11, sign: 'Something small whirrs past, holding fish.', kind: 'Seabird', pay: 70, peak: [4, 5, 6],
    haunts: [{ lon: -4.76, lat: 51.2, months: M(3, 6) }, { lon: 0.05, lat: 54.17, months: M(3, 6) }, { lon: -1.45, lat: 55.66, months: M(3, 6) }], where: 'off Lundy, Flamborough Head and the Farne Islands', when: 'April to July',
    short: 'It flies like a thrown boot and lands like one too. The bright bill is only for the breeding season, like a wedding coat.',
    lore: 'Puffins come ashore only to breed, from April to July. They nest in burrows, one egg to a pair, and carry home sand eels crosswise in the bill, a dozen at a time. By August they are far out on the ocean and nobody in Tudor England knows where.' },
  { id: 'shearwater', rumour: '"There are islands in the west where the dead scream at night. In the morning there is nobody, only holes in the turf."', name: 'Manx Shearwater', model: 'shearwater', shy: 12, sign: 'A long dark line of birds, low on the waves.', kind: 'Seabird', pay: 90, peak: [4, 5, 6, 7], hours: [17, 7],
    haunts: [{ lon: -5.35, lat: 51.66, months: M(3, 8) }, { lon: -4.85, lat: 51.32, months: M(3, 8) }], where: 'off Pembrokeshire and Lundy', when: 'April to September, from evening to early morning',
    short: 'Hundreds of them skim the waves on stiff wings and never seem to flap. They wait for dark. Then the screaming starts.',
    lore: 'Shearwaters gather on the water at evening and go to their burrows only in the dark, to hide from gulls. They nest on islands off the west coast from April to September, then fly to South America for the winter. Sailors who heard them ashore at night blamed the Devil.' },
  { id: 'thrift', rumour: '"My sister married a Cornishman. She writes that the cliffs there blush. He says that it is the wind. I ask you."', name: 'Thrift in Flower', model: 'thrift', kind: 'Wild flower', pay: 55, peak: [4, 5],
    haunts: [{ lon: -5.03, lat: 50.49, months: M(3, 6) }, { lon: -3.52, lat: 50.24, months: M(3, 6) }], where: 'on the sea cliffs of north Cornwall and south Devon', when: 'April to July',
    short: 'The whole cliff top has turned pink. It grows on salt, wind and nothing much, which is how it came by its name.',
    lore: 'Thrift, or sea pink, makes tight cushions where salt and wind kill almost everything else. It flowers mainly from April to July on cliffs and shingle all round the coast. Later it had its picture on the threepenny bit, as a joke about saving.' },
  { id: 'shark', rumour: '"It was all mouth, Captain, and it went by like a barn door, open. The mate has taken up sheep."', name: 'Basking Shark', model: 'shark', shy: 14, sign: 'A black fin, and a second one a long way behind it. They belong to the same fish.', kind: 'Great fish', pay: 120, peak: [4, 5, 6, 7],
    haunts: [{ lon: -5.35, lat: 49.88, months: M(4, 5) }, { lon: -4.93, lat: 54.13, months: M(5, 7) }, { lon: -5.75, lat: 50.2, months: M(8, 9) }], where: 'off Cornwall in May and June, then off the Isle of Man, and Cornwall again in autumn', when: 'May to October',
    short: 'It is as long as your ship and its mouth could take the longboat. It eats soup. The crew would like that in writing.',
    lore: 'The basking shark is the second largest fish in the world. It swims slowly at the surface with its mouth wide open and strains out creatures smaller than a grain of rice. It comes with the summer plankton, usually from May to October, to Cornwall, the Isle of Man and western Scotland.' },
  { id: 'seafire', rumour: '"I put my oar in and the sea caught fire. Blue. I put my hand in, and it was cold. I went home and said nothing."', name: 'Sea-Fire', model: 'seafire', kind: 'Marvel of the sea', pay: 95, peak: [6, 7], hours: [20, 5],
    haunts: [{ lon: -1.95, lat: 50.42, months: M(5, 8) }, { lon: -3.35, lat: 50.35, months: M(5, 8) }], where: 'in the English Channel, off Dorset and Devon', when: 'June to September, only at night',
    short: 'The sea burns blue wherever something touches it. Your wake is a road of cold fire, and nobody aboard is whispering by accident.',
    lore: 'Sea-fire is made by living specks, each smaller than a pinhead, that flash when the water is stirred. They bloom in warm, calm weather in summer. Sailors have steered by it, prayed at it, and once or twice caught fish by following the streaks.' },
  { id: 'minke', rumour: '"It looked at me. Not at the boat, at me. One eye, like a wet plum. Then it sighed and went down, as my wife does."', name: 'Minke Whale', model: 'whale', shy: 13, sign: 'A breath like a bellows, and a smell of old cabbage.', kind: 'Whale', pay: 130, peak: [7, 8],
    haunts: [{ lon: -0.75, lat: 55.2, months: M(5, 6) }, { lon: -0.15, lat: 54.62, months: M(7, 9) }], where: 'off Northumberland in early summer, then off Whitby as the herring come', when: 'June to October',
    short: 'They come up beside you, breathe out like bellows, and look at the ship for a while. The cook has taken his hat off.',
    lore: 'Minke whales follow their food. In late summer and autumn the herring gather off Yorkshire to spawn, and the whales come after them, close enough to be seen from Whitby cliffs. In winter they leave for the open ocean. Where they go is still not certain.' },
  { id: 'brent', rumour: '"All night there was talking on the mudflats, thousands of voices, in no language. They were gone by the time that the lambs came."', name: 'Brent Goose', model: 'brent', kind: 'Winter visitor', pay: 60, peak: [10, 11, 0, 1],
    haunts: [{ lon: 1.02, lat: 51.63, months: M(9, 2) }], where: 'on the Essex side of the Thames Estuary', when: 'October to March',
    short: 'Small black geese by the thousand, all talking at once, like Parliament but better dressed. They have come from the top of the world.',
    lore: 'Dark-bellied brent geese nest in the far north of Siberia and spend the winter on the mud of the Thames Estuary, where they eat eelgrass. They arrive in October and leave in March. Old books said that they hatched from barnacles, which allowed people to eat them in Lent.' },
  { id: 'pups', rumour: '"I heard babies crying on the outer rocks, in a gale, in the dark of the year. I did not go to look. I should have gone to look."', name: 'Grey Seal Pups', model: 'pups', kind: 'Sea beast', pay: 100, peak: [10],
    haunts: [{ lon: -1.52, lat: 55.6, months: M(9, 11) }], where: 'on the outer rocks of the Farne Islands', when: 'October to December',
    short: 'White, round and furious about everything. The mothers look at your boat, and then at you, and you decide to draw from here.',
    lore: 'Grey seals have their pups in autumn, thousands of them on the Farne Islands. A pup is born with a white coat, triples its weight in three weeks on its mother\'s milk, and is then left to work out the sea for itself.' },
  { id: 'dolphin', rumour: '"Off Plymouth, in the cold, a hundred horses came galloping through the sea and ran before my bow. Nobody believes the horses."', name: 'Common Dolphin', model: 'dolphin', shy: 13, sign: 'One leap, far off, and then the water is full of them.', kind: 'Sea beast', pay: 110, peak: [11, 0, 1],
    haunts: [{ lon: -4.05, lat: 49.92, months: M(10, 2) }], where: 'in the western Channel, south of Plymouth', when: 'November to March',
    short: 'A hundred of them come from every side to ride at your bow. For some reason it is impossible to be gloomy about it.',
    lore: 'Common dolphins come close to the coasts of the western Channel in winter, after sardines and other shoaling fish. Look for the hourglass of yellow and grey along the side. They ride the bow wave of a ship because it is free, and seemingly because it is fun.' },
  ...all('wildlife'),
];
export const wildById = Object.fromEntries(WILDLIFE.map((w) => [w.id, w]));
/** Months in which it can be seen anywhere. */
export const monthsOf = (w) => [...new Set(w.haunts.flatMap((h) => h.months))].sort((a, b) => a - b);

/**
 * The way over the Drake Passage, from Cape Horn to the ice and back, with a little game in the middle of it: the great swell. The forms are those of ./pacific.js; the rules of the game are in ../pacific.js.
 * Real: south of the Horn the sea goes all the way round the world and nothing stops the waves. One lies to before a breaking sea, takes a steep one on the shoulder of the bow, and runs before a long one. Sarmiento de Gamboa
 * left some three hundred settlers in the Strait in 1584, and hardly anybody came back from there. Drake was blown far south in 1578 and reported open sea, which is why it bears his name. "Mar de fondo", "ola empinada" and
 * "rompiente" are what Spanish seamen say. Cook watered his ships with ice in January 1773.
 * Invented: Inés, and that anybody got across: the first who is known to have seen this land came in 1820.
 */
const S = (id, pool, icon, title, text, choices, more = {}) => ({ id, pool, icon, title, text, choices, ...more });
const at = (lon, lat, r = 120, heading = 0) => ({ lon, lat, r, heading });

export const SHORES = { horn: at(-65.4, -56.1, 100, 0.4), ice: at(-63, -60, 150, 2.2) };
export const GATE = { back: SHORES.horn, land: SHORES.ice };
/** April to September: long nights, and hail. */
export const SEASON = { waves: { bad: [3, 4, 5, 6, 7, 8], say: ['Long days', 'Long nights, and hail'] } };

const leg = (id, title, days, p, text, more = {}) => ({ id, title, days, at: p, scenes: 0, pool: [], text, ...more });
const ROUND = 'The sea down here has no shore. It goes round the whole world and comes in again by the same door, and it has been doing that for so long that the waves have become very large and very calm about it. When the ship is down in a valley the sails hang slack. When she is on top one can see for thirty miles, and all of it is more waves.\n\nInés has tied herself to the mizzen mast. She did not ask for the rope. She had brought her own.';
const OUT = [
  leg('laststone', 'The last stone', 3, [-66.4, -57], 'Cape Horn is a black tooth, and on it sits one bird, and the bird is looking the other way. After that there is no more America. It simply stops, as if somebody had been called to supper. Inés crosses herself, first in Spanish, and then in the way of the canoe people. "One of the two will be listening", she says.', { scenes: 1, pool: ['round'], back: true }),
  leg('swell', 'The sea that goes all the way round', 4, [-65, -58.6], ROUND, { play: 'waves' }),
  leg('firstwhite', 'The first white one', 2, [-63.4, -60], 'In the morning a church is standing in the sea. It is white, and blue inside, and has no door, and it is larger than Saint Paul\'s. A cold breath comes from it, as from a cellar. The water is quite smooth. The mate counts nine more of them behind it, and then he stops counting and puts on his other coat.', { land: true }),
];
const BACK = [
  leg('firstwhite', 'The last white one', 2, [-63.4, -60], 'The white churches fall back behind you, one after another. The last of them turns over as you go by, slowly, like somebody in bed, and shows a belly as blue as a bottle. Then the ship begins to rise and fall again. Inés goes to get her rope.', { scenes: 1, pool: ['round'], back: true }),
  leg('swell', 'The sea that goes all the way round', 4, [-65, -58.6], ROUND, { play: 'waves' }),
  leg('laststone', 'A black tooth', 3, [-66.4, -57], 'There it stands: black, wet, and with one bird on it. It is the ugliest rock of the voyage, and four people are crying. There is grass on it. One had forgotten about green.', { land: true }),
];
const route = (from, land, name, icon, legs, hint, end) => ({ side: 'antarctic', from: SHORES[from], land: SHORES[land], game: 'waves', lang: 'spanish', season: 'waves', name, icon, legs, hint, pic: 'cross-waves', end });
export const ROUTES = {
  drake: route('horn', 'ice', 'South, away from everything', 'wind', OUT, 'Nobody can tell you what is there', 'drake'),
  drakeback: route('ice', 'horn', 'North, back to the Horn', 'wind', BACK, 'To Cape Horn, over the great swell', 'drakeback'),
};

const won = (text, gain) => ({ text, gain }), lost = won;
export const SCENES = [
  S('albatross', 'round', 'wind', 'He has not moved his wings', 'For two days a white bird has been hanging beside the ship. It is wider than the captain\'s cabin. It has not flapped once. The bosun is feeling watched.', [
    { label: 'See how it does that', skill: 'eyes', study: 'nature', dc: 11, past: 'scholar', lean: 'curious', win: won('It falls down into the valley, where there is no wind, and lets itself be thrown up again on the other side, and it lives on the difference. You try the same with a ship of a hundred tons. It works a little.', { days: -1, morale: 8, xp: ['adventure', 60] }), lose: lost('It is looking at you in the meantime, and you have the feeling that it is learning more.', { morale: 3 }) },
    { label: 'Give it a herring', lean: 'kind', out: { text: 'It takes it out of the air, without looking, as one takes a hat from a footman. That evening it is still there. The crew have given it the name of the harbour master of Deptford.', gain: { stores: -1, morale: 11 } } }]),
  S('soupflies', 'round', 'food', 'The soup has left the pot', 'The ship has stood on her side for a moment, only to see what it is like. The soup is on the ceiling of the galley now. It is hanging there and thinking.', [
    { label: 'Have the galley fire put out, and tie everything down', skill: 'hand', dc: 11, past: 'fisher', lean: 'careful', win: won('Everything that can fly is tied to something that cannot. There is cold porridge for three days. The cook says that he has never cooked so safely.', { hull: 4, morale: 2 }), lose: lost('You had forgotten the cheese. It weighs forty pounds, and it goes through the bulkhead, and through the next one.', { hull: -8 }) },
    { label: 'Wait underneath it with the plates', skill: 'nerve', dc: 11, past: 'player', win: won('It comes down all in one piece. Eleven of nineteen plates are full. The cook takes a bow.', { morale: 14 }), lose: lost('It comes down on the mate. He says that it wants salt.', { morale: 4 }) }]),
  S('whitedark', 'round', 'sight', 'Something is lighter than the night', 'In the middle watch the lookout reports that ahead it is less dark than elsewhere. It is not the moon. It is getting wider.', [
    { label: 'Put out all the lanterns, and look', skill: 'eyes', dc: 12, past: 'privateer', win: won('Without a light one can see it: a mountain of ice, as long as Cheapside, which shines because it has kept a little of the day. You go round behind it. There the sea is flat, and everybody sleeps for a whole night.', { morale: 12 }), lose: lost('You see it. You see it from very near. It takes a piece of the rail as a keepsake.', { hull: -11 }) },
    { label: 'Ring the bell, and listen for the echo', skill: 'wits', study: 'globe', dc: 11, past: 'scholar', lean: 'curious', win: won('The bell comes back after four heartbeats. Then after three. "Hard over", you say, and the next one comes after nine, and is a good deal more friendly.', { morale: 8, xp: ['adventure', 50] }), lose: lost('It answers from all sides. There must be a whole parish of them. You feel your way through until it gets light.', { days: 1, morale: -3 }) }]),
];

export const COUNCIL = { title: 'The crew would like a word', text: 'They have come aft, holding on to one another, because one cannot stand by oneself. "We have been to the end", says the bosun. "We have seen it. It had a bird on it. What we would like to know is what one is looking for behind the end."',
  stay: { label: 'Tell them what it will be like to have been there', hint: 'Nobody has', skill: 'tongue', dc: 11, past: 'player', win: 'You describe a tavern in Wapping, and a table by the fire, and who will be sitting round it, and that all of them will be quiet. The bosun gives it some thought. "How quiet?" he asks. Then he goes forward again.', lose: 'You begin a fine sentence. A wave finishes it.' },
  turn: { label: 'Turn round', hint: 'Back to where you set out from' }, wreck: 'The carpenter has one hand on the pump, and one on the deck, to feel whether it is still coming along. It might do for the way back. It will not do for the way on.',
  back: 'You turn round. It takes a whole day to find a wave that will let you. The sea goes on round the world without you.', soon: 'You turn round before it has really begun. The bird is still sitting there, and is still looking the other way.' };
export const ENDS = {
  drake: { title: 'Nobody', text: 'The swell lies down. The water is black, and so quiet that the ship can be seen in it. Far off in the south, where the maps have written "Terra Australis", and drawn elephants, there is a white line, and it does not go away when one rubs one\'s eyes.\n\nThere is no smoke. There is no boat, and no bell, and nobody who wants to know where you come from. Inés listens for a long time. "Good", she says. "Here nobody has done anything wrong yet."', first: 'The large land in the south exists. It has no elephants. You open the book at a page that is as white as what lies in front of you.' },
  drakeback: { title: 'Somebody', text: 'A thread of smoke stands over one of the islands of the Horn, and beside the smoke somebody is standing, and lifts one arm. All nineteen of them wave back. They go on for so long that he becomes uneasy, and goes away.\n\nInés unties her rope and coils it up. "Until the next time", she says. She does not say it to you. She says it to the sea.', first: 'You have been to the bottom of the world and have come back up. When you tell them that it was white, they will ask what else. That was all of it, and it was enough.' },
};
export const WORDS = { look: 'Look for the land', land: 'Land!', took: (d) => `${d} days over the Drake Passage`, turnBack: 'Turn round', backTitle: 'Back again', backTo: 'The same water as before', into: 'Turning round…', arrive: 'It grows quiet…', homeIn: 'It grows quiet…', button: ['Sail on', 'Sail on'],
  rescue: 'The ship is lying very low. She drifts north, because everything here drifts somewhere. After many days there are a Spanish lantern and a Spanish rope, and nobody asks any questions before the soup is finished.',
  log: { opened: 'Stood south of Cape Horn, and looked further south.', turned: 'Set out over the Drake Passage, and turned round.', out: (d) => `Crossed the Drake Passage in ${d} days.`, home: (d) => `Crossed the Drake Passage in ${d} days.`, storyOut: () => 'Crossed the Drake Passage.', storyHome: 'Crossed the Drake Passage.' },
  did: { waves: 'over the Drake Passage, between Cape Horn and the ice' } };
export const SIDE = { gate: GATE, council: COUNCIL, landfall: null, ends: ENDS, words: WORDS, pics: ['pacific-land', 'pacific-land', 'pacific-back'] };

const D = (route, icon, title, text, first) => ({ route, icon, title, text, first });
export const DOORS = {
  drake: D('drake', 'wind', 'South of the last rock', (d) => `This is where America comes to an end. Francis Drake was blown past here in a storm, and said afterwards that there was nothing but water. He had not been looking very hard, he had other things to do. A canoe is lying alongside. A woman in a cloak of sealskin sits in it, and she says good day in the Spanish of Toledo. She is called Inés. She came to the Strait as a child, with Sarmiento's three hundred settlers, and she is what is left of them. She has been looking at these waves for a good many years, she says, and would like to know where they come from. You have food and water for ${d} days.`, ['South of the last rock', 'You turn her head to the south, where the chart has only got a border.']),
  drakeback: D('drakeback', 'wind', 'The way back up', (d) => `In the north lies the great swell, and behind it lies Cape Horn, and behind that everybody else. Inés is sitting on the capstan, and has tied her cloak shut. "Well?" she asks. You have food and water for ${d} days.`, ['The way back up', 'You turn her head to the north. From here everything lies to the north.']),
};

/** The words of the game. Each wave is long, steep or breaking. */
export const WAVES = {
  title: 'Three kinds of waves', count: 6, types: ['long', 'steep', 'breaking'],
  intro: 'There are three kinds, says Inés, and she shows them with her hand. One is long, and its back is round: that is a hill, and hills are for running down. One is steep: that is a wall, and one goes up a wall sideways, with one shoulder. And one is white on top, and it is falling over. "And that one?" asks the mate. She lays her hand flat on the deck, and keeps it there.',
  words: ['mar de fondo', 'ola empinada', 'rompiente'], means: ['a long swell', 'a steep one', 'a breaker'],
  calls: ['Inés has her eyes shut. She says "%."', 'Inés sniffs. "%."', 'Inés puts her ear to the mast. She says to it "%."', 'Inés does not even turn round. "%."'], that: ' That is %.',
  sees: ['It is coming: a long round back, as wide as a county.', 'It is coming: a grey wall, and the face of it is nearly upright.', 'It is coming, and it is white on top, and the white is running down the front.'],
  hid: ['It is hailing. Behind the hail something is standing up, and you cannot see what.', 'It is dark. You can hear it, and that is all.', 'Spray, as thick as flour. There is something in it.'],
  ways: { run: ['Run before it', 'All that the ship can carry, straight ahead'], shoulder: ['Take it on the shoulder', 'The bow a little to one side, and up'], lie: ['Lie to', 'Almost no sail, everything shut, and wait'] },
  went: {
    run: [['The ship runs down the hill like a child. For a whole minute nobody weighs anything. The mate shouts something, and it is a very happy word.', 'The hill lifts you up, looks at you, and throws you a mile to the south of yourself.'], ['She runs down the wall, and at the foot of it she puts her nose into the sea as into a book. It takes a long time until she looks up again.'], ['It falls on you from behind, all of it, and for a moment the ship is a thing that one hears about from other people. Then she comes up. The boat is gone, and so are the hen-coop and two of the windows.']],
    shoulder: [['You climb over the hill with great skill, a little sideways. It would have carried you. It takes a day longer, and it is very elegant.'], ['Up, up, one shoulder first, and then for the length of one breath there is only sky in front. She tips over the edge, and slides down on the other side.', 'She takes the wall like a cat that wants to get on to a cupboard. Inés pats the mast.'], ['The shoulder is a good idea, but the wave does not know about it. It comes over the side, green, and goes through the ship to see who lives there.']],
    lie: [['You lie there and wait for something terrible. A large, friendly hill goes by underneath. It takes its time, and it takes you along a little to the east.'], ['She stands up at it, and lies down again, and has not gone forward at all. In the meantime everything goes off to the east, the ship as well.'], ['Everything is shut. It becomes dark, and very loud, as if somebody were unloading coal on the roof. Then it is light again, and water runs out of every hole, and all of you are still there.', 'It breaks, and breaks, and you lie under it like a duck. Afterwards there is a fish in the bell.']],
  },
  east: 'Everything drifts to the east here. You are a good way off your road, and have to beat back against the wind. It costs three days.',
  done: ['The seventh wave does not come. You wait for it. In its place comes a small one, quite ordinary, such as one gets in the Thames. Everybody looks at it as if it were a puppy.', 'Suddenly the ship is standing straight. The cook puts a cup on the table and lets go of it, and it stays there. He does it again.'],
  clean: 'Not one of the six has come aboard. Inés gives you the end of her rope. One can have it as a belt, she says.',
};

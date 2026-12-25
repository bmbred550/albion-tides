/**
 * The five little games on the ways over the Pacific: their words. The rules are in ../pacific.js, the drawings in js/ui/board.js.
 * Each has a guide who speaks a language of his own. What he says is always true, and it is always the same few words, so that they can be learned by listening.
 * Real: ice lights up the cloud above it, and open water darkens it ("ice blink" and "water sky"); a star path is a row of stars that rise one after another at the same point of the horizon, as the navigators of
 * the Carolines use it; the west wind of the North Pacific begins somewhere beyond thirty degrees; noddies and white terns sleep on land and fly home in the evening, petrels and tropicbirds do not;
 * coral shows brown and yellow, sand pale green, deep water dark blue, and none of it with the sun in one's eyes.
 */
export const ICE = {
  title: 'Between yesterday and tomorrow',
  rows: 6,
  intro: 'Ice, as far as one can see, and black cracks in it, which open and shut. From the deck you cannot see where they lead. But Aġluq is pointing up. The ice lights up the cloud above it from below, he shows you, as snow lights up a room. Water does not. So the sky is a chart. It only hangs the wrong way up.',
  ways: [['left', 'To the left'], ['ahead', 'Straight ahead'], ['right', 'To the right']],
  wait: ['Wait until the mist lifts', 'It takes as long as it takes'],
  words: ['imaq', 'sikuliaq', 'siku'], means: ['open water', 'young ice, thin', 'old ice, thick'],
  says: { word: (w, side) => `Aġluq points ${side}. "${w}", he says.`, told: (w, m, side) => `Aġluq points ${side}. "${w}", he says. That is ${m}.` },
  sides: ['to the left', 'straight ahead', 'to the right'],
  went: [
    ['The crack opens in front of you like a street on a Sunday. A seal looks out, and goes in again.', 'Black water, quite smooth. The ship glides through it as if somebody had asked her to be quiet.', 'It goes on, round a corner, and round another one. The bosun strokes the rail.'],
    ['Thin ice, clear as a window. It breaks with a sound like a great many plates. The cook cannot listen to it.', 'It bends before it breaks. For an hour the ship is a sledge. Then she is a ship again, with scratches.'],
    ['That was a wall. The ice takes hold of the ship, and squeezes, and one can hear every single plank thinking. You saw for three days until she is free.', 'The crack shuts in front of you, and then it shuts behind you. You all get out and push. Nineteen people push the Arctic Ocean. In the end it gives way.']],
  waited: ['You wait. The mist gets up, looks about, and goes home. Now one can see the sky.', 'It snows. It stops snowing. The old man has carved a small whale in the meantime.'],
  mist: 'Above some of it there is mist.',
  done: ['There are the two islands. On one of them stands a hut, and in the hut Aġluq has left his mittens. He is gone for a quarter of an hour, and comes back a day older, he says. The strait lies behind you.', 'You have seen both of them at once: the last cape of the one world and the first cape of the other. In between lay the ship, with a scratch or two.'],
  clean: 'You did not touch one thick floe. Aġluq gives you the small whale.',
};

/** The stars. ra: hours of right ascension, so that only those are sung that really rise at night in that month. dots: the figure, x and y from -1 to 1, size; the first is the brightest. */
export const STARS = [
  { id: 'mariker', name: 'Mariker', ours: 'the Pleiades', ra: 3.8, tint: '#cfe3ff', dots: [[0, 0, 1.7], [-0.32, -0.2, 1.4], [0.3, -0.26, 1.4], [-0.16, 0.34, 1.3], [0.26, 0.22, 1.3], [0.52, 0.02, 1.2], [-0.02, -0.46, 1.1]], sign: 'He holds all of his fingers close together.', says: 'a small crowd that stands close together' },
  { id: 'uul', name: 'Uul', ours: 'Aldebaran', ra: 4.6, tint: '#ffb27a', dots: [[0.2, 0.4, 3.4], [-0.1, 0.52, 1.4], [-0.36, 0.44, 1.3], [-0.1, 0.0, 1.3], [0.34, -0.5, 1.5]], sign: 'He points at the copper kettle.', says: 'an orange one, at the end of a bent finger' },
  { id: 'eliuel', name: 'Eliuel', ours: 'Orion\'s belt', ra: 5.6, tint: '#e6eeff', dots: [[0, 0, 2.6], [-0.42, 0.18, 2.5], [0.42, -0.18, 2.5]], sign: 'He holds up three fingers.', says: 'three in a row, all of the same size' },
  { id: 'maan', name: 'Maan', ours: 'Sirius', ra: 6.75, tint: '#dff0ff', dots: [[0, -0.3, 4.6], [0.34, 0.2, 1.4], [0.1, 0.56, 1.5], [-0.3, 0.5, 1.3]], sign: 'He shades his eyes with his hand.', says: 'the brightest of all, and it flickers' },
  { id: 'yik', name: 'Ik', ours: 'the Sickle of the Lion', ra: 10.1, tint: '#eef2ff', dots: [[0.1, 0.6, 2.8], [0.14, 0.24, 1.4], [-0.1, 0, 1.8], [-0.06, -0.3, 1.3], [0.2, -0.52, 1.4], [0.44, -0.4, 1.2]], sign: 'He crooks one finger.', says: 'a hook, with the bright one at the bottom' },
  { id: 'sarapul', name: 'Sarapul', ours: 'the Raven', ra: 12.4, tint: '#e6eeff', dots: [[-0.4, 0.34, 2], [0.36, 0.44, 2], [0.24, -0.36, 1.9], [-0.3, -0.28, 1.8]], sign: 'He holds up four fingers.', says: 'four in a crooked square, like a sail' },
  { id: 'arumoi', name: 'Arumoi', ours: 'Arcturus', ra: 14.2, tint: '#ffcf8e', dots: [[0, 0.44, 4], [-0.3, 0.06, 1.4], [0.24, 0.02, 1.4], [-0.24, -0.4, 1.3], [0.16, -0.5, 1.3]], sign: 'He points at the copper kettle.', says: 'a golden one, quite alone, with a kite above it' },
  { id: 'tumur', name: 'Tumur', ours: 'Antares', ra: 16.5, tint: '#ff7a5c', dots: [[0, 0, 3.8], [-0.26, -0.12, 1.5], [0.22, 0.2, 1.5], [-0.62, -0.5, 1.6], [-0.7, -0.14, 1.6], [-0.62, 0.22, 1.5], [0.44, 0.6, 1.4]], sign: 'He points at the mate\'s nose.', says: 'the red one, with a small one on either side' },
  { id: 'moel', name: 'Moel', ours: 'Vega', ra: 18.6, tint: '#dfeaff', dots: [[0, -0.5, 4.2], [0.2, -0.24, 1.2], [0.02, 0, 1.3], [0.34, 0.12, 1.3], [0.12, 0.44, 1.5], [0.42, 0.52, 1.5]], sign: 'He shades his eyes with his hand.', says: 'a white one, and below it a small slanting box' },
  { id: 'mailap', name: 'Mailap', ours: 'Altair', ra: 19.8, tint: '#eef4ff', dots: [[0, 0, 3.8], [-0.24, -0.26, 1.9], [0.24, 0.26, 1.6]], sign: 'He holds up three fingers.', says: 'the big one, with a brother on each side' },
  { id: 'cuu', name: 'Cuu', ours: 'the Dolphin', ra: 20.7, tint: '#e6eeff', dots: [[-0.16, -0.2, 1.7], [0.1, -0.34, 1.6], [0.2, -0.06, 1.6], [-0.04, 0.08, 1.6], [-0.16, 0.6, 1.5]], sign: 'He holds all of his fingers close together.', says: 'a small kite with a tail' },
  { id: 'laa', name: 'Laa', ours: 'the Square of the Winged Horse', ra: 23.2, tint: '#e6eeff', dots: [[-0.52, -0.5, 1.9], [0.5, -0.46, 2], [0.52, 0.5, 1.9], [-0.5, 0.52, 1.8]], sign: 'He holds up four fingers.', says: 'a large empty square' },
];
export const PATH = {
  title: 'The path of the stars',
  watches: 5,
  intro: 'It is dark. Repung is humming. "Behind the island that we are going to there is a door", he says, "and out of this door come the stars, one after another. The one that has just come up shows us the way. When it has climbed too high it is no good any more. Then one takes the next." He begins to sing, and it is only names.',
  sung: (n) => `He sings the ${['first', 'second', 'third', 'fourth', 'fifth'][n]} name: "${'%'}".`,
  told: (s) => `That is ${s}.`,
  again: ['Ask him to sing it once more, slowly', 'It is a long night, but not as long as that'],
  right: ['"Uu", says Repung, and lays one shell further. It sounds satisfied.', 'He nods, shuts his eyes, and feels the swell with his back. It is right.', 'You steer for it until it is as high as the yard. Then he lays his hand on your arm, and starts humming again.'],
  high: 'That one was right, an hour ago. It has climbed, and it has moved to the right. You have followed it round half a circle by the time Repung wakes up. He says nothing. He turns the ship round by himself.',
  wrong: ['A fine star. It comes up behind quite another island, though. When it gets light, Repung feels the swell, and sighs, and points back over his shoulder.', 'You sail the whole night towards somebody else\'s door. In the morning you smell nothing, and see nothing, and Repung is laying his shells back.'],
  cloud: 'There are clouds lying on the horizon, and they cover half of it.',
  done: ['When the sun rises, a white bird comes from ahead, and flies back again as if it had only wanted to see whether you were coming. Repung collects his shells. He has not slept for four nights. Navigators do not sleep, he says, they shut one eye.', 'Five doors, one after another, and behind the last one lies the land.'],
  clean: 'You have found each of the five. "You have sung along", says Repung, and gives you a shell.',
};

export const WINDS = {
  title: 'Looking for the staircase',
  need: 12, lats: [14, 18, 22, 26, 30, 34, 38, 42, 46], start: 2,
  intro: (north) => `${north ? 'Down here the wind blows to the west, day and night. Up there, somewhere, it blows to the east. In between it is not blowing at all, and still higher up it blows so that the masts fly away.' : 'Up here the wind blows to the west, day and night. Down there, somewhere, it blows to the east. In between it is not blowing at all, and still further down it blows so that the masts fly away.'} One sees only the wind that one is standing in. The stores do not become more by thinking it over.`,
  moves: { up: ['Go further north', 'Go further south'], stay: ['Stay on this latitude', 'Stay on this latitude'], down: ['Go back to the south', 'Go back to the north'] },
  words: { spanish: { up: 'más arriba', stay: 'aquí', down: 'más abajo' }, moana: { up: 'i raro', stay: 'iō nei', down: 'i niʻa' } },
  means: { up: ['higher up', 'further down'], stay: ['here', 'here'], down: ['further down', 'higher up'] },
  who: { spanish: 'Ginés smells his thumb', moana: 'Teuira lays his ear to the hull' },
  blew: {
    trade: ['The trade wind takes you by the shoulders, and holds you where you are. It does so quite kindly.', 'Wrong floor. The wind blows as it has done for forty years, and you sail all week, and arrive where you were.'],
    calm: ['Hardly any wind. The sails hang there like washing in October. A little current helps out.', 'It is so still that one can hear the cook thinking. The ship creeps.'],
    west: ['There he is! He comes from behind, cool and broad, and the ship picks up her skirts and runs.', 'West wind, the whole week. The log runs out so quickly that the boy burns his fingers.', 'The wind that goes home. Nobody touches a rope. Everybody is a little afraid that it might notice.'],
    gale: ['It blows from the right side, and that is all the good that one can say of it. The sea stands about like hills. Something large goes past the window, and it was ours.', 'You make more miles in this week than in the last three, and most of them upwards.'] },
  thin: 'The cook has begun to count the peas out loud.',
  done: ['One morning the water is another colour. It is over. The largest nothing in the world has an other side after all.', 'You draw the line on the chart: not a straight one, but a bow, like the handle of a bucket. It is nearly twice as long as the straight way. The straight way does not exist.'],
  clean: 'You were quicker than the galleon has ever been.',
};

/** Birds. land: does she sleep on an island at night? */
export const BIRDS = [
  { id: 'noddy', land: true, name: 'A dark bird with a pale cap', text: 'Dark brown birds with pale caps, eleven of them, low over the water, and in a hurry' },
  { id: 'fairy', land: true, name: 'A small white bird with a black eye', text: 'Small birds, snow-white, with black eyes, always two and two, and they fly quite straight' },
  { id: 'booby', land: true, name: 'A large bird with a pointed bill', text: 'Large birds with bills like daggers and brown breasts, in a row, one behind the other' },
  { id: 'petrel', land: false, name: 'A small dark bird that walks on the water', text: 'Small, sooty birds that run about on the water as if it were hot, now here, now there' },
  { id: 'tropic', land: false, name: 'A white bird with a very long tail', text: 'One single white bird, very high up, with a tail like two long pens' },
  { id: 'shearwater', land: false, name: 'A brown bird with stiff wings', text: 'Brown birds with stiff wings, hundreds, and each of them is gliding somewhere else' },
];
export const BREAD = {
  title: 'Somebody up there knows',
  weeks: 5,
  intro: 'The sea is empty, but the sky is not. Some of those birds live out here, sleep on the wind, and have never thought about land. Others go fishing in the morning, and in the evening they want to go home, like anybody else. If one knew which was which, one would only have to run after them. Or against them. It depends on the time of day.',
  dirs: ['north', 'east', 'south', 'west'],
  sees: (b, when, dir) => `${when === 'dusk' ? 'The sun is going down' : 'The sun has just come up'}. ${b}, flying ${dir}.`,
  ways: { follow: ['Follow them', 'To where they are going'], against: ['Sail to where they come from', 'Against the birds'], hold: ['Hold the course', 'They are only birds'] },
  half: ['Cut the bread in half', 'It lasts longer, and nobody likes you'], full: ['Give out whole bread again', 'They will cheer'],
  words: { chamoru: ['tåno\'', 'tåsi'], moana: ['fenua', 'moana'] }, means: ['land', 'sea'],
  who: { chamoru: 'Matå\'pang watches them go', moana: 'Your guide watches them go' }, names: { hunger: 'Kohu watches them go', magellan: 'Tama watches them go' },
  found: ['Two hours later a line of palms gets up out of the sea. There is a well there, and coconuts, and a small boy who wants to know whether you have been shipwrecked. "Not yet", says the bosun.', 'An island, not larger than Smithfield, and on it a spring, breadfruit, and an old woman who sends the whole crew to wash before they are given anything.', 'The birds come down in one single tree. Under the tree there is water, quite cold. The cook lies down beside it, with his face in it, and is not available.'],
  held: ['You let them fly. They live out here. The ship goes on her way, and has lost nothing.', 'You hold your course. In the night the wind freshens, and by the morning that was a good week.'],
  missed: ['They were going home, all of them, and you waved to them. Somewhere behind the horizon there was a well tonight.', 'You sail on. Much later, on the galleon\'s chart, you will see a small cross there, and a question mark.'],
  lost: ['You sail after them for three days. They settle on the water, all at once, and go to sleep. This is where they live.', 'Three days, and nothing. The birds circle, and look down, to see what you are looking for.'],
  backwards: ['You sail the wrong way. One can see it from the birds that come towards you in the evening, with their mouths full, going home. Three days.', 'That is where they had come from fishing. There are fish there. There is nothing else there. Three days.'],
  shared: ['Half a biscuit each, and the other half for later. It is very quiet at supper.', 'Whole bread for everybody. The mate says grace, for the first time since Dover.'],
  done: ['The five hardest weeks lie behind you. Nobody has had to eat the leather. The cook had already chosen a recipe.', 'You have crossed it, from bird to bird, like somebody who goes over a brook on stones.'],
  clean: 'You read every bird aright. Your guide says that you could find his island yourself now. He would like you not to, though.',
};

export const REEF = {
  title: 'A carpet of stones',
  rows: 7, cols: 5,
  intro: 'Dark blue is deep. Green is sand, with a man\'s height of water on it, or a boy\'s, depending on the tide. Brown and yellow is coral. So one only needs to look. But one can only look when the sun is standing high, or behind one. If it is in front, the sea is a plate of silver, and that is all it is.',
  ways: ['One channel to the left', 'Straight ahead', 'One channel to the right'],
  wait: ['Drop the anchor until the sun is better', 'Coral does not run away'],
  words: ['dalam', 'dangkal', 'karang'], means: ['deep', 'shallow', 'coral'], sides: ['to the left', 'ahead', 'to the right'],
  calls: (list) => `Daeng Rola calls down from the mast: ${list}.`,
  glare: 'The sun stands in front of you. The sea is glittering, and shows you nothing.', bright: 'The sun stands well. One can see right down.', muddy: 'It has rained, and the rivers of New Guinea have been here.',
  tide: ['The water is high', 'The water is low'],
  went: [
    ['Deep. The lead runs out as if it wished to go home.', 'Blue under the keel, green to the left, brown to the right. The mate breathes in again.'],
    ['Sand, a fathom under the keel. A turtle goes along under the ship as a dog goes along under a cart.', 'The keel draws a line in the sand. You could sign your name with it.'],
    ['A noise as if somebody were tearing sailcloth, only it is not sailcloth. Coral. A parrotfish comes to look at what has been delivered.', 'You are sitting on it. Everybody goes over to the other side, and jumps, on the count of three. At the fourth time she comes off, and leaves a piece behind.']],
  night: 'It is getting dark. One does not sail here in the dark. You lie at anchor, and all night the reef mumbles.', waited: 'You wait. Daeng Rola cooks rice on the mast top, as he does not wish to climb twice. Then the light is right.',
  done: ['The last brown patch goes by on the left. After that the blue shuts over everything. Daeng Rola stays up there for another hour. He says that it is the best place in the ship.'],
  clean: 'She has not lost one splinter. Daeng Rola writes that down in his book, for next time, and draws a small ship.',
};
/** stores: days of food and water. */
export const PITY = { stores: 14, text: 'In the night it rains, warm and straight down, for three hours, and everybody is standing on deck with everything that can hold water: buckets, hats, a drum. In the morning a shark is lying in the folds of the spare sail. Nobody asks how.' };
export const END = { done: 'Sail on', good: ['adventure', 90] };

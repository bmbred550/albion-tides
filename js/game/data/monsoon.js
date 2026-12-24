/**
 * The wind that turns, the pilots who know it, and the words that they shout. Content and numbers; the rules are in ../monsoon.js, the pages of the crossings in ./east.js.
 *   TOWARDS: how the wind stands for a ship to India or to Africa, for each month, January first: +3 is a hand in the back, -3 is a wall.
 *   PILOTS: those who may sit on the quay. at: harbours. speech: the language that they shout in. kind: 'true' | 'false' | 'poor'.
 * Real: the two monsoons and their months, the shut harbours of June and July, the pilot whom Vasco da Gama was given at Malindi in April 1498 (23 days to India), and his
 * voyage home against the wind (three months, and more than thirty dead). Nobody knows that pilot's name; the famous Ibn Majid was not the man. All pilots here are invented.
 */
export const TOWARDS = { india: [-3, -2, 0, 3, 2, -2, -2, 2, 2, -2, -3, -3], africa: [3, 3, 1, -2, -3, -3, -3, -3, -3, 0, 3, 3] };
/** The months in which the open sea is truly dangerous, whichever way one is going. */
export const VIOLENT = [5, 6];
/** Numbers. slow: how many times longer the way is with the wind at so much. against: the same by the coast, where there are eddies and anchorages. bonus and pace: what a pilot adds to every roll, and how long the way is with him, by how well you speak with him (0 to 5). */
export const N = {
  slow: (wind) => (wind >= 2 ? 1 : wind >= 0 ? 1.25 : wind >= -1 ? 1.3 : 2), against: (wind) => (wind >= 0 ? 1 : wind >= -1 ? 1.15 : 1.35),
  bonus: { true: [1, 2, 3, 3, 4, 4], poor: [0, 0, 1, 1, 1, 1], false: [-2, -2, -1, 0, 1, 1] }, alone: -1, pace: { true: [1.12, 1, 0.9, 0.8, 0.75, 0.75], poor: [1.05], false: [1.25], none: [1.2] },
  rough: 1.5, string: 1, hears: { quay: 1, words: 2, lie: 3 }, wait: 30, bed: 0.15,
};
export const PILOTS = [
  { id: 'bakari', name: 'Mwalimu Bakari', kind: 'true', at: ['malindi', 'kilwa', 'mombasa'], speech: 'swahili', price: 90, icon: 'moonstar',
    look: 'An old man with a grey beard and a coat that was once a sail. He is mending a string with knots in it.', half: ['stars', 'my father', 'nine and twenty times', 'wait'],
    says: '"I have crossed nine and twenty times. Nine and twenty times I have also come back, and that is the number that you should ask for. We shall go by the stars, and by the snakes. Yes, snakes. You will see."' },
  { id: 'saidi', name: 'Saidi wa Pate', kind: 'true', at: ['malindi', 'mombasa', 'sofala'], speech: 'swahili', price: 80, icon: 'moonstar',
    look: 'A thin man asleep on a coil of coconut rope. When the wind changes by one point, he opens one eye.', half: ['the wind', 'not a door', 'a tide', 'slowly'],
    says: '"The sea is not a door, that one can knock on when one likes. It is a tide. It goes there, and then it comes back. I only tell people when to sit down in the boat."' },
  { id: 'sulayma', name: 'Nakhoda Salim of Sur', kind: 'true', at: ['muscat'], speech: 'arabic', price: 100, icon: 'moonstar',
    look: 'A broad man with a burnt nose, drinking coffee in very small sips and looking at the clouds as if they owed him money.', half: ['Canopus', 'a hundred days', 'the great wind', 'God willing'],
    says: '"We count the days from the rising of Canopus. My grandfather put it all in a poem, because a poem does not get wet. It has a thousand lines. I shall say it to you on the way. All of it."' },
  { id: 'koya', name: 'Koya Pakki', kind: 'true', at: ['calicut'], speech: 'malayalam', price: 85, icon: 'moonstar',
    look: 'A man in a white cap, sitting on a pepper sack, throwing small pieces of wood into the water to see where they go.', half: ['the rain', 'the islands', 'pepper', 'after the feast'],
    says: '"The rain comes from Africa, and when it is finished it goes home. We go with it. There are islands on the way, as flat as a plate. If you see them, you are lucky. If you do not see them, you are on them."' },
  { id: 'hamza', name: 'Hamza of Hormuz', kind: 'true', at: ['goa', 'colombo'], speech: 'arabic', price: 95, icon: 'moonstar',
    look: 'A lame man with a book wrapped in oilcloth. He lets you see the book. He does not let you see the page.', half: ['the book', 'the Portuguese', 'in winter', 'the string'],
    says: '"The Portuguese have cannon, and I have this. With their cannon they have never yet found Africa in the dark. When the north wind is steady, and the evenings are cold, come and fetch me."' },
  { id: 'juma', name: 'Captain Juma', kind: 'false', at: ['malindi', 'kilwa', 'mombasa', 'sofala'], speech: 'swahili', price: 70, icon: 'spyglass',
    look: 'A handsome man with three rings and a brass spyglass. He stands up when he sees you, and is already smiling.', half: ['the best', 'every month', 'cheap', 'my friend'],
    says: '"India? I go there every month. This month, next month, it is all one to me! One sails to the north until it gets cold, my friend, and then one asks. I have a certificate."',
    lie: 'Nobody goes to India every month. The wind does not allow it. And India does not lie where it gets cold.' },
  { id: 'faruq', name: 'Faruq of the Seven Seas', kind: 'false', at: ['muscat', 'goa', 'colombo'], speech: 'arabic', price: 75, icon: 'spyglass',
    look: 'A man in a very clean coat. He has a map with sea serpents on it, and all of them have been coloured in.', half: ['seven seas', 'no danger', 'all the year', 'pay now'],
    says: '"All seven of them, sir, and an eighth that I am not allowed to talk about. There is no danger at any time of the year. The Pole Star will be right above our heads. Half of it now, if you please."',
    lie: 'The Pole Star right above one\'s head: that is at the North Pole. He has never been out of the bay. His coat is too clean, too.' },
  { id: 'unni', name: 'Unni the Lucky', kind: 'false', at: ['calicut'], speech: 'malayalam', price: 65, icon: 'spyglass',
    look: 'A cheerful young man with a lamp, a parrot, and somebody else\'s sea boots.', half: ['lucky', 'the parrot', 'in the rain', 'straight'],
    says: '"We leave in the rains, for then nobody else is on the road! Straight on, and always towards the sunrise, until Africa comes. The parrot has done it twice."',
    lie: 'Africa lies where the sun goes down. And in the rains the harbour is shut, with a chain and a prayer. The parrot looks embarrassed.' },
  { id: 'gomes', name: 'Old Gomes', kind: 'poor', at: ['malindi', 'kilwa', 'mombasa', 'sofala', 'muscat', 'goa', 'calicut', 'colombo'], speech: 'spanish', price: 35, icon: 'crew',
    look: 'A Portuguese sailor who was left behind by some fleet or other. He has two teeth and a little English, and he does not mix well with either.', half: null,
    says: '"I have done it once, senhor. I was seasick, and lay below. But I remember the noise that it makes when one arrives."' },
];
export const pilotById = Object.fromEntries(PILOTS.map((p) => [p.id, p]));

/**
 * What a pilot shouts, in his own language, and what it means. The words are real, and people in the harbours use them too: whoever has listened there does not need to guess.
 * order: [the words, the meaning in full]. The page shows the words alone, half of the meaning, or all of it, by how well the captain speaks.
 */
export const CALLS = {
  left: { swahili: ['Kushoto! Kushoto!', 'Left'], arabic: ['Yasār! Yasār!', 'Left'], malayalam: ['Idathu! Idathu!', 'Left'], spanish: ['Left! No. Yes. Left!', 'Left'] },
  right: { swahili: ['Kulia! Kulia!', 'Right'], arabic: ['Yamīn! Yamīn!', 'Right'], malayalam: ['Valathu! Valathu!', 'Right'], spanish: ['Right! I think. Right!', 'Right'] },
  lower: { swahili: ['Tua tanga!', 'Lower the sail'], arabic: ['Nazzil ash-shirāʿ!', 'Lower the sail'], malayalam: ['Paaya thaazhthu!', 'Lower the sail'], spanish: ['Down with the sail! Or up?', 'Lower the sail'] },
  wait: { swahili: ['Ngoja. Pole pole.', 'Wait. Slowly'], arabic: ['Intaẓir. Shwayya shwayya.', 'Wait. Little by little'], malayalam: ['Nilkku. Pathukke.', 'Stop. Gently'], spanish: ['Wait. My knee hurts.', 'Wait'] },
};
/** What the harbour says about the wind, by how much of it is understood: nothing, half, all. now: is this the time to go? */
export const TALK = {
  none: 'Everybody has an opinion about the wind. They give it to you with their hands. One of them blows into your face, to make it clearer.',
  half: { good: 'They talk about the wind, and point at your ship, and then out to sea. You catch "now", or perhaps "enough".', soon: 'They talk about the wind, and point at the ground, and count something on their fingers. You catch "not yet", or perhaps "no yeast".', bad: 'They talk about the wind, and somebody lies down on the quay and snores, to show you. You catch "sleep", and the name of a month.' },
  india: { good: '"The wind is going to India anyway", they say. "You need only sit down in front of it."', soon: '"It is turning", they say. "It is like an old man in bed. First he groans. Wait until he has turned round completely."', bad: '"Now it is coming from there, not going there", they say. "Look at the dhows: they have all just arrived. When they pull them down into the water again, then you go too. That is after the long dry time, when the first rain falls."', violent: '"Now?" they say. "Now it goes to India in one jump, and takes the masts along by themselves. They have shut the harbours over there. Wait until the great waves are tired."' },
  africa: { good: '"It is blowing home to Africa", they say. "Cool in the mornings, and steady as a mule. Go."', soon: '"The rain has gone, but the wind has not made up its mind", they say. "When you want a second blanket, then it is time."', bad: '"Everything that floats is on its way here now", they say. "Would you walk up the stairs while the pilgrims are coming down? Wait for the cool mornings."', violent: '"The bar is shut", they say, "with a chain, and a prayer. The sea is standing up out there. Even the fish have come ashore."' },
};
/** What one sees at the edge of the chart. The captain has to make up his own mind about it. */
export const SKY = {
  india: { good: 'A warm wind from the south-west comes over your shoulder and leans on the sails. Three dhows go past on the same road, with their crews asleep.', soon: 'The wind goes round the compass like a dog that is about to lie down. The dhows on the beach have their sails out to dry.', bad: 'A dry wind blows straight into your face from the north-east. All the dhows that you can see are coming towards you.', violent: 'The swell comes from the south as high as a church, one after another. There is nobody else out here. There is not even a bird.' },
  africa: { good: 'A cool, steady wind blows from the north-east, off the land, and smells of dust. Somebody has already set all the sails, without having been told.', soon: 'There is a little wind from the left, and a little from the right, and between them a warm nothing.', bad: 'The wind blows straight into your face, wet and warm, out of Africa. All the sails that you can see are coming towards you.', violent: 'It is raining sideways. The waves break on the bar behind you with a noise like carts. There is nobody else out here.' },
};

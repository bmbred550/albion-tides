/**
 * Banten in 1589, the pepper town at the western end of Java. The streets are in js/city/banten.js.
 * Real: the Great Mosque with its roof in five tiers; the walls of red brick; three markets a day; the young sultan Maulana Muhammad; the pepper, and the Chinese who come for it; shadow plays about
 * the heroes of India in a Muslim town, and Semar the servant, who is more than he looks. The first Dutch ships came in 1596, and behaved badly. Ki Lengser and the others are invented.
 */
import { malay, craft } from './east.js';
const HOUSES = {
  pabean: { name: 'The Pepper Quay', prompt: 'Speak to the harbour lord', icon: 'harbour', who: 'surya', kind: 'quay', stock: [[14, 'Enough for Java'], [30, 'Enough for the Spice Islands']], food: 'Rice, ducks, salted eggs, coconuts, and a paste of shrimps that has its own cabin.', mend: 'They pull her into the mud, and wait for the tide to go. The tide does half of the work, and gets half of the pay, in flowers.', hire: 'They come from Makassar, Banda and Bali. One of them brings along a gamecock, and he is on the list, too.', hands: 'They know every reef by its first name' },
  karangantu: { name: 'The Morning Market', prompt: 'Go before it gets hot', icon: 'merchants', who: 'sari', kind: 'market' },
  joglo: { name: 'The House with the Carved Posts', prompt: 'Sit down on the mat', icon: 'tavern', who: 'mbok', kind: 'inn', sleep: 'Three nights on the mat', nights: ['Somewhere they are playing on bronze pots, very slowly. It has no beginning. You fall asleep somewhere in the middle, and in the morning it is still the middle.', 'The kettle in the strait hums a little. Nobody wakes up but you.', 'A gecko, a frog, a cock with the wrong time. At four the drum of the mosque sorts them all out.'], listen: 'What is said over the tea' },
  wayang: { theme: 'yard', name: 'The House of the Puppets', prompt: 'Look behind the sheet', icon: 'moonstar', who: 'lengser' },
  masjid: { name: 'The Mosque with Five Roofs', prompt: 'Sit down on the steps', icon: 'church', who: 'penghulu', kind: 'church', listen: { label: 'Listen to the great drum', hint: 'A whole tree, with a buffalo over it', title: 'The drum', text: 'It is as long as a boat, and hangs under the roof by two ropes. Before anybody calls to prayer it is beaten, slowly at first, and then like rain. "In Mecca they do not have one", says the old man. "But there they have no jungle either. One must let people know that one is at home."' }, box: { label: 'Give something for the travellers', text: 'You are a traveller yourself, says the old man, and gives half of it back.' } },
};
const PEOPLE = [
  { id: 'surya', name: 'Surya', role: 'Lord of the harbour, and of its patience', building: 'pabean', look: malay({ skin: 0x9a6640, coat: 0x4a3426, hatStyle: 'cap', hat: 0x4a3426 }), lines: [
    { t: 'The Portuguese pay, the Chinese pay, the Gujaratis pay. The sultan is a boy, and does not know yet how much a boy needs. We tell him.' },
    { t: 'The kettle in the strait? It is called Rakata. My grandfather heard it cough once. He was in Demak at the time. That is twelve days from here.' } ] },
  { id: 'sari', name: 'Sari', role: 'Has the first stall, and the last word', building: 'karangantu', look: malay({ skin: 0x9a6640, dress: 0x6a3a24, coat: 0x6a3a24, hairStyle: 'bun' }), lines: [
    { t: 'In the morning we are at the east gate, at noon on the square, and in the evening by the river. The market does not stand still. Your feet do.' },
    { t: 'Black, one sack. White, two sacks. If you put your hand in and it comes out grey, it was ash. Then you should have come to me.' } ] },
  { id: 'mbok', name: 'Mbok Jamu', role: 'Has something against everything', building: 'joglo', look: malay({ skin: 0x9a6640, dress: 0x2f4a3a, coat: 0x2f4a3a, hairStyle: 'bun', hair: 0x8a8378 }), lines: [
    { t: 'This one is for the head, this one for the belly, and this one for people who want to know what it is for. Drink.' },
    { t: 'Slowly, slowly, as long as one gets there. That is what we say. You people say it the other way round, and then you sit in our river with a hole in the ship.' } ] },
  { id: 'lengser', name: 'Ki Lengser', role: 'One man, one lamp, forty voices', building: 'wayang', look: malay({ skin: 0x8a5a3c, coat: 0x2b2622, hatStyle: 'cap', hat: 0x6a4326, hair: 0xb9b2a6 }), lines: [
    { t: 'On this side of the sheet there are puppets, painted and gilded. On that side there are shadows. Most people sit on that side. One should change over now and then.' },
    { t: 'The heroes shout, the giants shout louder, and then comes Semar, who is fat and has a cold, and he says what is the matter. He was a god. It did not suit him.' },
    { t: 'People ask me whether that is allowed, now that we have the new faith. I say that a saint invented it. The saint has never contradicted me.' } ] },
  { id: 'penghulu', name: 'The old Penghulu', role: 'Has counted the roofs', building: 'masjid', look: malay({ skin: 0x8a5a3c, coat: 0xf4efe0, hatStyle: 'cap', hat: 0xf4efe0, beard: 'full', hair: 0xd9d2c6 }), lines: [
    { t: 'Five roofs, for the five prayers. My father said that. The carpenter said that it was to let the hot air out. Both of them were pious men.' },
    { t: 'You may sit. The steps are for everybody. That is why they are so worn.' } ] },
];
const puppets = craft('wayang', 'semar', { label: 'Hold the lamp and one of the puppets', title: 'Semar\'s cold', icon: 'moonstar', hint: 'The clown is ill. He is a puppet, but still', check: { skill: 'tongue', study: 'folk', speech: 'malay', dc: 13, past: 'player', lean: 'kind' }, gift: 'shadowpuppet', learn: ['folk', 3],
  win: 'It begins at nine in the evening, and at three in the morning it is your turn. The heroes have shouted themselves hoarse. Ki Lengser gives you a poke, and you push the fat one against the sheet, and say the only thing that comes into your head in Malay: "Have you all eaten?" It is quite still. Then six hundred people laugh so that the lamp swings. The giants put down their clubs. It fits the story much better than what was planned. "Keep him", says Ki Lengser at sunrise. "He has never spoken to anybody of his own accord before."', lose: 'At three in the morning it is your turn, and you are asleep. On the sheet the audience has been looking at the shadow of your open mouth for half an hour. It was, Ki Lengser says, a great success as a cave.',
  after: { label: 'Sit on the other side of the sheet', hint: 'He says that one should change over now and then', title: 'The other side', text: 'From here there are no hands, no lamp, and no old man with a cough. There are only the great ones, and their quarrel, and the fat one, who asks whether they have all eaten. Six hundred people answer him.' } });
export const BANTEN = {
  id: 'banten', name: 'Banten', theme: 'shore', speech: 'malay', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'It smells of pepper, mud and frying. A flat bay, a wall of red brick, and over it a roof with a roof on it, and on that another one, five times. Between the junks the small boats are thick as flies on a tart. A boy climbs up your side with a parrot on his head. He would like to sell it, or you.',
    again: ['Surya is asleep in the shade with one eye. With the other one he counts your masts.', '"Slowly, slowly", calls the boy with the parrot. The parrot says it, too.'],
    towed: 'They bring you in with six praus and a drum. The harbour lord charges for the drum separately.',
    pabean: 'Pepper, in sacks, in heaps, in cones, and people walking about on it barefoot. Your eyes are streaming. Everybody thinks that you are moved.',
    karangantu: 'Melons, ducks, krises, fish that are looking up at you. The women sit in rows, the men in the shade. The Chinese have a stall for each thing that there is, and one for the things that there are not yet.',
    joglo: 'Four posts in the middle, carved from top to bottom, and a roof that goes up over them like a mountain. Everybody sits on the floor. You sit down like a camel, in three pieces.',
    wayang: 'A white sheet, a lamp, a banana trunk, and in it stick forty puppets, the good ones on the right, the bad ones on the left. In the middle sits an old man, and he is mending somebody\'s arm.',
    masjid: 'Five roofs, one on top of the other, like a hat for each of the brothers. In the pond in front of it one washes one\'s feet, and there is a carp in it, which looks at them.',
  },
  market: { flag: 'jawa', sells: { pepper: 0.8, sandalwood: 0.9, ginger: 0.6, rice: 0.8, rattan: 0.7 }, guests: ['nutmeg', 'cloves', 'porcelain', 'camphor'], wants: ['calico', 'chintz', 'copper', 'knives'], greet: 'So early? Then you are the first one, and the first one gets a good price. That is true. Ask the others.' },
  tells: ['krakatoa', 'tanahlot', 'orangutan', 'komododragon'],
  idle: ['Two Chinese merchants have bought the same pepper. Now they are drinking tea until one of them has to go.', '"In the south one must not wear green", somebody says. "Why?" "My cousin was called Green."', 'A gong. Everybody listens. It was only somebody who has dropped a gong.'],
  choices: { wayang: puppets },
  goal: (T) => (!T.w.semar ? { text: 'Ki Lengser needs somebody to hold the lamp tonight', building: 'wayang' } : null),
};

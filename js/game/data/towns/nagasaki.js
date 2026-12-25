/**
 * Nagasaki in 1589, eighteen years old as a town, where the Black Ship comes in. The streets are in js/city/nagasaki.js.
 * Real: the harbour opened to the Portuguese in 1571, given to the Jesuits in 1580, and taken away from them again by Hideyoshi after his edict of 1587, which nobody carried out very strictly; the four boys who set out for Rome in
 * 1582, saw the Pope, and landed here again in July 1590, with a printing press; castella and tempura, from Portuguese words; silk against silver. The people are invented, and so is their paper.
 */
import { nihon, firangi, craft, sayings } from './east.js';
import { dayOf } from '../../calendar.js';
const HOME = dayOf(1590, 6, 21), back = (s) => s.day >= HOME;
const HOUSES = {
  mole: { name: 'The Black Ship Quay', prompt: 'Speak to the harbour warden', icon: 'harbour', who: 'genzo', kind: 'quay', stock: [[14, 'Enough as far as Busan or Sakai'], [30, 'Enough all round Japan']], food: 'Rice, dried bonito as hard as wood, pickled radish, plums that make one\'s face go small.', mend: 'The carpenters pull the saw towards them, and do not push it. Your carpenter tries it. He does not speak for an hour, and then he buys one.', hire: 'They have been without a war for two years, and do not quite know what to do with their hands.', hands: 'They take off their shoes before they go up the rigging' },
  ito: { name: 'The Silk Hall', prompt: 'Take off your shoes, and go in', icon: 'merchants', who: 'soan', kind: 'market' },
  teishu: { name: 'The Inn of the Golden Sponge', prompt: 'Go in, by way of the kitchen', icon: 'tavern', who: 'okiku', kind: 'inn', sleep: 'Three nights on the floor', nights: ['One sleeps on straw mats, and they smell like a hayfield. In the morning the bed is folded up, and the room is a dining room.', 'The walls are of paper. You hear your neighbour turn over. You hear that he hears you.', 'The bath is so hot that the mate has turned into a lobster, and he will not come out again. He says that he now lives there.'], listen: 'What is said in the bath' },
  press: { theme: 'yard', name: 'The Paper House', prompt: 'Look over the paper-folder\'s shoulder', icon: 'quill', who: 'mancho' },
  hill: { name: 'The Church on the Point', prompt: 'Go in under the tiled roof', icon: 'church', who: 'father', kind: 'church', listen: { label: 'Look at the picture on the mat', hint: 'Our Lady, on a scroll', title: 'A scroll that can be rolled up', text: 'She hangs in an alcove, on silk, painted with ink and gold, and under her there are three flowers in a bowl. If somebody comes, says Father Luís, one can roll her up in the time in which one says her name. Two years ago the great lord wrote that all the padres had to leave the country within twenty days. "We have packed", says the father. "Every day we pack a little."' }, box: { label: 'Give something for the sick', text: 'The box is a rice measure with a cross on it. It is passed round with both hands, and one takes it with both hands.' } },
};
const PEOPLE = [
  { id: 'genzo', name: 'Genzo', role: 'Was a pirate until the edict', building: 'mole', look: nihon({ coat: 0x2f3a4a, beard: 'short' }), lines: [
    { t: 'Last year the great lord collected all the swords from the peasants, and forbade piracy. In the same month. He is thorough. Now I wear a cap.' },
    { t: 'When the Black Ship comes, half the town moves into the other half, and lets out its rooms. She stays until the wind turns. Then we wash the floors.' },
    { t: 'You do not cross yourself like the Portuguese. I have noticed it. I notice things. I also forget them, if it is raining.' } ] },
  { id: 'soan', name: 'Suetsugu Soan', role: 'Buys silk by the shipload, and silk alone', building: 'ito', look: nihon({ coat: 0x4a2f3a, hair: 0x5a5550 }), lines: [
    { t: 'In China, silver is worth twice as much as here. Here, silk is worth twice as much as there. The two emperors do not speak to each other. So the ship speaks for them.' },
    { t: 'We bow first. Then we drink tea. Then we speak of the weather. If you have mentioned the price before the second cup, it goes up.' } ] },
  { id: 'okiku', name: 'O-Kiku', role: 'Bakes for the barbarians, and has got used to it', building: 'teishu', look: nihon({ coat: 0xb5603a, dress: 0xb5603a }), lines: [
    { t: 'A Portuguese gave me the recipe: eggs, sugar, flour. "Castella", he said, from Castile. In Castile, I am told, nobody has heard of it.' },
    { t: 'They fry fish in batter when they have to fast. "Tempora", they say, and look miserable. We think that it is a feast.' } ] },
  { id: 'mancho', name: 'Mancho', role: 'Has folded everything except himself', building: 'press', look: nihon({ coat: 0x5a7a6a }), lines: [
    { t: 'My friend Julião set out for Rome seven years ago, with three other boys. He was thirteen. His last letter came from Goa. In it he draws a house with a dome, and writes: it is real. We have been waiting ever since.', if: (s) => !back(s) },
    { t: 'They are back! Four boys went out, and four men have come home. The Pope wept when he saw them, says Julião, and in Venice they were painted. And do you know what he missed most, in eight years? Rice. And that one takes off one\'s shoes.', if: back },
    { t: 'They have brought a press along, with letters of lead. We printed with wood before that, and one page took a week. The first sheets were all wrong. I got them for folding.', if: back },
    { t: 'You begin with a square. Everything that you need is in it. You must not cut, and you must not glue. That is so with most things, only one notices it better with paper.' } ] },
  { id: 'father', name: 'Father Luís', role: 'Has been writing a history of Japan for five years', building: 'hill', look: firangi({ coat: 0x15131a, dress: 0x15131a, hatStyle: 'none', ruff: false, hair: 0xb9b2a6 }), lines: [
    { t: 'I am making a list. We enter a house with our shoes on; they take them off. We mount a horse from the left, they from the right. We think that white is for joy, and they wear it when they mourn. I have got six hundred and eleven of these. In the end I noticed that we both weep and laugh at the same things. That does not go into the list.' },
    { t: 'My superiors write that the history is too long. They have read the first page.' } ] },
];
const crane = craft('press', 'crane', { label: 'Take a sheet of paper', title: 'A crane from a grammar', icon: 'wind', hint: 'Twenty-odd folds, and no scissors', check: { skill: 'hand', study: 'nature', dc: 13, past: 'scholar', lean: 'curious' }, gift: 'paperlens', learn: ['folk', 3],
  win: 'Corner to corner, and back again. At the tenth fold it looks like a kite, at the fifteenth like a mistake. "Now comes the place where everybody gives up", says Mancho. You do not give up. You pull at two ends, blow in from below, and there it stands on your hand, and has the beginning of a Latin verb on its left wing. "If you fold a thousand you may wish for something", he says. "This was the first. What are you doing tomorrow?"', lose: 'At the fifteenth fold you get a hat. Mancho puts it on his cat. The cat has now got a Latin verb over each ear, and walks away in the present tense.',
  after: { label: 'Fold another crane', hint: 'Nine hundred and some to go', title: 'One more', text: 'This time you talk while you are doing it. Mancho nods. "Now your fingers know it", he says, "and you can forget it again."' } });
const manners = sayings({ house: 'ito', key: 'manners', speech: 'japanese', icon: 'speech', title: 'What one does with one\'s feet', gift: null, learn: ['folk', 2], label: () => 'Learn how to pay a visit', hint: 'Soan plays the host. He is very good at it', ask: 'What do you do?', wrong: 'Soan says that it was a most original solution. Later you learn that nothing worse can be said here.',
  done: { label: 'Pay Soan a visit', hint: 'With your shoes off', text: 'Everything goes well. At the door you bow, he bows, you bow, he bows. After a quarter of an hour his wife shuts the door between you.' },
  list: [['You come to a house. At the door there is one step up, and on the step below it stand seven pairs of sandals. It is cold, and your stocking has a hole in it.', '"I take off my shoes, and put the toes towards the street"', ['"I wipe my shoes very thoroughly"', '"I say that I have a hole in my stocking"'], '"Towards the street", says Soan. "So that you can go away again. You see far ahead." He does not look at the hole. The way in which he does not look at it is beautiful.'],
    ['You are given a present, wrapped in a cloth. Everybody is looking at you.', '"I thank them, and put it down beside me, wrapped"', ['"I open it at once, and am delighted"', '"I ask what it cost"'], '"If you open it we have to look at your face", says Soan. "What if it does not like it? So one spares both of you."'],
    ['Your bowl is empty. You do not want any more. Your hostess is coming with the ladle.', '"I leave a little in it"', ['"I turn it upside down"', '"I hold out my hat"'], '"An empty bowl says: I am hungry still. A full one says: it does not taste good. A little says: it was exactly right." You think of the seven bowls that you ate yesterday, out of politeness.']] });
export const NAGASAKI = {
  id: 'nagasaki', name: 'Nagasaki', theme: 'shore', speech: 'japanese', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The sea goes into the land like a finger into a glove, and at the tip of the finger there is a town. Eighteen years ago there was one fisherman here. Now there are ten thousand people, a church with a roof like a temple, and a smell of cake. On the quay stands a man with two swords, and beside him a boy, who is holding a very large fan with a picture on it: a black ship, and on it little men with enormous noses. He looks at it. He looks at you. He nods.',
    again: ['Genzo has looked for you in his book. You are standing under "noses, middling".', 'A bell rings from the church, and a second one from the temple. They are not in step, but they do not mind each other.'],
    towed: 'Thirty rowing boats with one lantern each pull you up the bay. It is broad daylight. They had already lit them, says Genzo, and it would have been a pity.',
    mole: 'The quay is swept. The water beside it looks as if somebody had swept that, too. Chests stand in rows, with their corners exactly one above the other.',
    ito: 'A large bare room with mats, and at the far end a single roll of silk, on a stand. That is the shop. The rest is behind the wall, eleven hundred bales.',
    teishu: 'It smells of eggs and sugar. A long yellow cake is coming out of the oven, the crew are standing round it in their stockings, and nobody says a word.',
    press: 'Paper hangs from the ceiling on lines, like washing for ghosts. On the floor sits a young man with a cat, and round about him there is a small zoo.',
    hill: 'A church, one would say, if one shuts one\'s eyes. If one opens them it is a temple: a bent roof, mats, a gate. Only the cross on top has come from somewhere else.',
  },
  market: { flag: 'japan', sells: { iwamisilver: 1, lacquer: 0.8, katana: 0.7, seacabbage: 0.6, mulberrypaper: 0.7, fans: 0.6 }, guests: ['silk', 'porcelain'], wants: ['silk', 'saltpetre', 'wine', 'sappan', 'porcelain', 'cloves', 'tin'], greet: 'Please sit down. It has become a little cooler, has it not?' },
  tells: ['floatingtorii', 'whirlpools', 'fuji', 'stayingkuanyin', 'khansfleet'],
  idle: ['Two samurai meet in a narrow lane, and both step aside, and go on doing so for some time.', '"The great lord wants to conquer China", says somebody in the bath. Nobody laughs. The water drips.', 'A child wants to know if your nose comes off at night.'],
  choices: { press: crane, ito: manners },
  goal: (T) => (!T.w.crane ? { text: 'Mancho folds animals from spoiled sheets', building: 'press' } : (T.w.manners || 0) < 3 ? { text: 'Soan teaches how to pay a visit, one step a day', building: 'ito' } : null),
};

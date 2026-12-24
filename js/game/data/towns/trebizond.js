/**
 * Trebizond in 1589: three towns one above another between two ravines, the last city of the Greek emperors, who held out here for eight years longer
 * than Constantinople. The streets are in js/city/trebizond.js. The walls, Hagia Sophia by the sea with its painted porch, the year 1461, the hazelnuts,
 * the round dance and the honey that makes people mad (Xenophon's ten thousand ate of it) are real. The people are invented. See docs/GAME_DESIGN.md.
 */
import { monthOf } from '../../calendar.js';
import { L, gown, roll, gain, found } from './look.js';

const HOUSES = {
  skala: { name: 'The Daphnous Landing', prompt: 'Speak to the harbour master', icon: 'harbour', who: 'kyriakos', kind: 'quay', stock: [[9, 'Enough for the Phasis and back'], [20, 'Enough for the whole sea']], food: 'Hazelnuts, maize flour, black cabbage, cheese that pulls threads as long as your arm, and more hazelnuts.', mend: 'A man comes, looks, whistles, and goes. A mule comes back with a whole chestnut tree on it.', hire: 'They come down from the mountains with a fiddle and a clean shirt. They ask where the ship is going only when she has gone.', hands: 'They row in seven-eight time, and it is best to let them' },
  silk: { name: 'The Persian Warehouse', prompt: 'Enter the warehouse', icon: 'merchants', who: 'anush', kind: 'market' },
  garden: { theme: 'patio', name: 'The Hazelnut Garden', prompt: 'Enter the Hazelnut Garden', icon: 'tavern', who: 'despina', kind: 'inn', sleep: 'Three nights on the terrace', nights: ['Fog comes down the hill at dusk, like a cat, and lies on the garden. In the morning it gets up again, and has left everything wet.', 'Somewhere up in the hill somebody is playing a fiddle with three strings, quickly, as if he had to catch something. You sleep, and your feet do not.', 'A nut falls on the roof. A long time afterwards, another one. You have never been so interested in anything.'], listen: 'Under the hazels' },
  honey: { theme: 'shore', name: 'The Honey Loft', prompt: 'Climb up to the honey loft', icon: 'jar', who: 'sophia' },
  wisdom: { name: 'The Church of Wisdom by the Sea', prompt: 'Go into the church', icon: 'church', who: 'yorgis', kind: 'church', listen: { label: 'Look up into the dome', hint: 'You will want to hold on to something', title: 'In the dome', text: 'It is all sky up there. A great many angels are flying round the edge of it at a considerable speed, and in the middle somebody is looking down, who has plainly noticed that you have not washed behind your ears. It is not unkind. You stand there until your neck hurts, and for some time after that.' }, box: { label: 'Leave a candle', text: 'Half of the town says that this is a mosque now, and the other half that it is a church. The key hangs with Father Yorgis, because he lives nearest. Everybody leaves candles. "It is dark for both", he says.' }, read: { label: 'Read the pictures in the porch', hint: 'Adam and Eve are on the south side, all in a row, like a letter', study: 'relics', speech: 'greek', win: 'You read it from right to left: the garden, the apple, the gate. Next to the gate somebody has scratched ships into the wall, dozens of them, one over the other, with the names of the places they were going to.', lose: 'You read it from left to right. They leave through the gate, give the apple back, and all is well. Father Yorgis likes it so much that he does not correct you.', tip: ['ares', 'phasis'] } },
  palace: { theme: 'ruin', name: 'The Emperor\'s Hall', prompt: 'Climb up to the old palace', icon: 'castle', who: 'alexios' },
};

const PEOPLE = [
  { id: 'kyriakos', name: 'Kyriakos', role: 'Harbour master of an empire that is over', building: 'skala', look: L({ skin: 0xe6bc94, hair: 0x4a3020, beard: 'full', coat: 0x2b2a30, hatStyle: 'cap', hat: 0x1f1d22, build: 'broad' }), lines: [
    { t: 'Trebizond, Captain! There are people at home with you who say it only for the sound. It is a real place. We have taxes.' },
    { t: 'From here the road goes to Tabriz. Thirty-two days with a camel. With my brother-in-law, forty.' },
    { t: 'The Sultan came over that mountain on foot, a man of thirty, and pulled his guns behind him. The Emperor stood at his window and saw him. He had never once thought of the mountain.' } ] },
  { id: 'anush', name: 'Anush', role: 'Armenian merchant, knows forty caravans by the bells', building: 'silk', look: gown(0x7a2430, { skin: 0xe6bc94, hair: 0x2a1c14, hatStyle: 'hood', hat: 0xe9dcc0 }), lines: [
    { t: 'Silk from Gilan, carpets from Tabriz, and pistachios that they have eaten on the way. I weigh the camel drivers too.' },
    { t: 'There is a war on, over there. The Sultan and the Shah. Silk goes round a war as water goes round a stone. It gets a little dearer, and a little dustier.' },
    { t: 'You hear that? Eleven, with a cracked one. That is Hovhannes. He has been saying for nine years that he will have it mended.' } ] },
  { id: 'despina', name: 'Despina', role: 'Keeper of the Hazelnut Garden', building: 'garden', look: gown(0x2f5f7a, { skin: 0xf0c8a4, hair: 0x2a1c14, hatStyle: 'hood', hat: 0xc24a34, apron: 0x8a2f2a }), lines: [
    { t: 'One dances with the shoulders. The feet are only there so that one does not fall down.' },
    { t: 'My grandmother said that there were twenty-one emperors, and all of them were called Alexios or Manuel, so that one had to learn only two names.' },
    { t: 'You dance like a man who is coming down a ladder. But you came down it.', if: (s) => !!s.towns?.trebizond?.danced } ] },
  { id: 'sophia', name: 'Kyra Sophia', role: 'Has bees on eleven hills', building: 'honey', look: gown(0x6b5238, { skin: 0xd8a880, hair: 0xb8b0a4, hatStyle: 'hood', hat: 0xf4efe2, apron: 0xe0a63a }), lines: [
    { t: 'So you have stood where they stood, the Greeks, and shouted. Good. Then you know from which hill the honey was. I can see that hill from my bed.', if: found('thalassa') },
    { t: 'Eleven hills, eleven honeys. This one is for coughing. This one is for weddings. That one up there, with a red thread round it, is not for sale. People do buy it.' },
    { t: 'In spring the hills are purple, up to the snow. It is very beautiful. The bees think so too, and they have no idea what they are doing.' },
    { t: 'I put my ear to the hive. If it says "oo", they are well. If it says "ee", I go away again.' } ] },
  { id: 'yorgis', name: 'Father Yorgis', role: 'Lives nearest', building: 'wisdom', look: L({ skin: 0xe6bc94, dress: 0x26242a, coat: 0x26242a, beard: 'full', hair: 0xd8d4cc, hatStyle: 'cap', hat: 0x26242a }), lines: [
    { t: 'The angels have been whitewashed twice. They come through again every time. I say nothing. I only do not whitewash very well.' },
    { t: 'The Sultan has bought the whole valley up there for his stepmother, she was a Greek. So the monks in the cliff belong to her. It is complicated. They pray for everybody.' },
    { t: 'You have seen the lady in the cliff? Did she say anything? She does not say anything. I only ask everybody.', if: found('sumela') } ] },
  { id: 'alexios', name: 'Alexios', role: 'Keeps goats in a palace', building: 'palace', look: L({ skin: 0xd8a880, hair: 0x2a1c14, hairStyle: 'long', beard: 'short', coat: 0x5a3a5a, hatStyle: 'none' }), lines: [
    { t: 'I am called Alexios. That does not mean anything. Every third goat here is called Alexios.' },
    { t: 'It had a floor of white marble, and a gold ceiling with stars on it, and it hung over the edge like a birdcage. Now it has a very good view.' },
    { t: 'Do not lean on that. It is from the thirteenth century, and so is the crack.' } ] },
  { id: 'eleni', name: 'Eleni', role: 'Nine, sells nuts and gives change in nuts', building: null, look: L({ build: 'child', dress: 0xc98a3a, coat: 0xc98a3a, skin: 0xf0c8a4, hair: 0x4a3020, hairStyle: 'long', hatStyle: 'none' }), lines: [
    { t: 'Three for one, seven for two. If you want to know why, you have to buy more.' },
    { t: 'The squirrel by the wall is Manuel. He buries mine. I know where. We do not talk about it.' },
    { t: 'My uncle ate from the one with the red thread. He talked to a boat all night. In the morning he said that the boat had been right.' } ] },
];

// ---- three jars on the table, and one has a red thread round it
function honey(T) {
  const { G, s, w } = T, m = monthOf(s.day), rest = s.day - (w.ate ?? -99) < 8, out = [];
  if (!w.asked) out.push({ label: 'Ask first which hill it is from', icon: 'speech', hint: 'There are three jars on the table, and all of them are gold', run() { w.asked = 1; T.back('honey', 'Three hills', '"Chestnut", says Kyra Sophia, and puts her finger on the first. "Bitter. For old men. Lime tree. For children, and for people who have been shouted at." She does not put a finger on the third. "That is from up there", she says, "where it is purple in May. An army once ate it. Ten thousand men, on their way home from Persia. They lay about on the hill as if they had lost a battle, and they had lost it to my great-grandmother\'s bees. Next day they got up again. One spoon is a dream, two are a night, and three are a doctor."', gain(T, { learn: ['nature', 4] })); } });
  out.push({ label: 'A spoonful of lime tree', icon: 'jar', hint: rest ? 'She thinks that you have had enough for this week' : '5 crowns. For people who have been shouted at', disabled: rest || T.poor(5), run() { T.pay(5); w.ate = s.day; T.back('honey', 'Lime tree', 'It is like being forgiven for something. You had not even known what.', [...gain(T, { morale: 9, calm: 2 }), '-5 crowns']); } });
  if (!w.mad) out.push(roll(T, 'honey', { label: w.asked ? 'One spoon out of the jar with the red thread' : 'Taste the one with the red thread', title: 'The honey of the ten thousand', icon: 'flame', hint: rest ? 'Not on top of the other one' : w.asked ? 'One. Not two. She is holding the spoon' : 'It looks exactly like the others', disabled: rest, check: { skill: 'nerve', study: 'nature', dc: w.asked ? 11 : 16, past: 'warrener', lean: 'curious' },
    win: 'It burns a little at the back of the throat. Then the hill gets up, politely, and comes over. The bees have words, and they are quite sensible words. You see the whole sea as if from a very high window, with all the coasts drawn in, and somebody has written small numbers on it. When you sit up again it is evening, and your own hand has made a drawing. It is not bad.', lose: 'You feel nothing. "It is only honey", you say to the goat. The goat says that this is what they all say. After that you lie on the hill as if you had lost a battle, and all the horizon goes round you, very slowly, with its lights on. Next day you are on your feet again, exactly as it says in Xenophon.',
    done(ok) { w.ate = s.day; w.mad = 1; if (ok) return [...gain(T, { fame: 5, learn: ['globe', 5] }), ...T.tip(['prometheus', 'taman', 'phasis'])]; s.day += 1; s.flags.freshDay = s.day; return [...gain(T, { learn: ['nature', 5], fortune: 1 }), 'One day']; } }));
  else out.push({ label: 'Smell at the jar with the red thread', icon: 'jar', run: () => T.back('honey', 'Only smelling', m >= 4 && m <= 6 ? 'She has fresh ones. She has put two threads round it this year.' : 'The hill moves a little. You put the lid on again. The hill lies down.') });
  return out;
}

// ---- the ring under the hazels
const STEPS = [['Watch the feet of the one on your left', 'He has been doing it for sixty years', { skill: 'eyes', study: 'folk', dc: 12, past: 'player' }], ['Shut your eyes, and go with the shoulders', 'There is a shoulder on either side of you', { skill: 'hand', study: 'folk', dc: 12, past: 'fisher' }], ['Do what you do at home, only faster', 'It is a sort of hornpipe', { skill: 'nerve', study: 'folk', dc: 13, past: 'player', lean: 'bold' }]];
function dance(T) {
  const { G, s, w } = T, wait = Math.floor(w.ring ?? -9) >= Math.floor(s.day), n = w.danced ? 1 : 0;
  return [{ label: 'Stand up, and join the ring', icon: 'moonstar', hint: wait ? 'Tomorrow. Your knees have sent a message' : n ? 'They have kept your place' : 'Everybody has linked little fingers. The fiddle has only three strings, and is in a hurry', disabled: wait, run: () => G.panel({ type: 'event', icon: 'moonstar', theme: 'patio', title: 'Seven beats, and a small one', text: 'It is a chain of people, close together, and it trembles like a fish. Nobody smiles. It is far too serious, and too much fun. The chain opens, two little fingers are held out to you, and it shuts again behind you. You have about four beats to decide.', choices: STEPS.map(([label, hint, check]) => ({ label, hint, icon: 'run', check: G.odds(check), run: () => G.attempt({ title: 'The ring', icon: 'moonstar', check, settle(r) {
    w.ring = s.day; const first = r.ok && !w.danced; if (r.ok) w.danced = 1; const rewards = gain(T, r.ok ? { morale: first ? 14 : 9, fame: first ? 7 : 0, calm: 2, gift: first ? 'hazelcharm' : null } : { morale: 6 });
    return { rewards, text: r.ok ? `Something happens between your ribs and the ground. The whole ring trembles, and you with it, and you could not say which of the legs are yours. Somebody shouts "Hey!", and it was you.${first ? ' When it is over Despina breaks a twig off the oldest hazel, with three nuts on it, and puts it behind your ear.' : ''}` : 'You are on the wrong foot. Then you are on somebody else\'s. The ring carries you along with it like a bucket, twice round the garden, and puts you down by the table with great care. Everybody claps. "Tomorrow!" says Despina.', then: () => T.open('garden') }; } }) })) }) }];
}

// ---- the hall of the last emperor
function hall(T) {
  const { G, w } = T; if (w.window) return [{ label: 'Sit in the window with the goats', icon: 'sun', run: () => T.back('palace', 'The window', 'The sea is a long way down. A goat called Manuel eats your list of things to do.', gain(T, { calm: 2 })) }];
  const ask = (label, hint, title, text, r) => ({ label, hint, icon: 'castle', run() { w.window = 1; T.back('palace', title, text, gain(T, r)); } });
  return [{ label: 'Go to the window from which he saw them come', icon: 'castle', hint: 'August 1461', run: () => G.panel({ type: 'event', icon: 'castle', theme: 'ruin', title: 'The last window', text: 'Eight tall windows, and nothing behind them any more but air. From the last one you see what he saw: roofs, two ravines, the harbour with a fleet in front of it, and then the mountain, over which nobody could come. "He had a month\'s bread, and walls that nobody had ever climbed", says Alexios. "And he had the town in front of him, with everybody in it. He looked out of here for a whole night, and in the morning he sent down the keys. For a hundred and twenty-eight years we have been talking about it. What would you have done, Captain?"', choices: [
    ask('Sent down the keys', 'Everybody down there was asleep', 'The keys', '"My grandfather said that too", says Alexios. "He said it only when the door was shut." He looks down at the roofs, and there is smoke coming out of all of them. "They are all from that night, you know. Every one of them that has got a grandmother."', { fame: 6, morale: 8, learn: ['folk', 4] }),
    ask('Held the wall', 'It had never been climbed', 'The wall', '"There is a song in which he does", says Alexios. "It has forty verses. In the thirty-ninth they are all dead, and in the fortieth a partridge is crying. It is the best song that we have." He hums a bit of it. "I like to sing it", he says. "I have never wanted to live in it."', { fame: 8, learn: ['folk', 4] }),
    ask('Looked at the mountain sooner', 'It is quite large', 'The mountain', 'Alexios opens his mouth, and shuts it. He walks over to the back window, where nobody goes, because there is only the mountain in it. "A hundred and twenty-eight years", he says. He laughs so much that three goats leave the palace.', { morale: 10, learn: ['globe', 4] }),
  ] }) }];
}

export const TREBIZOND = {
  id: 'trebizond', name: 'Trebizond', theme: 'trebizond', speech: 'greek', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'First there are the mountains, green up to the clouds, and wet, and then more mountains above the clouds. In front of them the town stands on a rock like a table between two ravines, with walls, and a town above the town, and above that a hall with eight empty windows. It looks like something at the edge of a prayer book. All along the shore people are spreading out hazelnuts to dry, and one can hear them being raked, like a small brown sea.',
    again: ['The eight windows have clouds in them today. The nuts are being turned.', 'Rain, sun, rain, and a caravan coming down the hill between two rainbows, with a cracked bell.'],
    towed: 'They come out with four boats, and a fiddler sits in the first, so that they can pull together. By the time that you are alongside your whole crew is rowing in time, though nobody has given them an oar.',
    skala: 'Below the walls the shore bends in a little, and there is a mole that some emperor has built, with a chain on it that has been rusting since. Kyriakos sits on the last link. "We used to pull it up at night", he says. "Now it keeps me from blowing away."',
    silk: 'Bales up to the roof, and a yard with nineteen camels, who all look at you as if you owed them an explanation. Anush lifts the corner of a cloth. Under it is a red that you had not known about.',
    garden: 'Tables under the trees, lamps in the leaves, and the sea a long way below. A man with a fiddle as thin as a fish is tuning it. The old men have put their hands on each other\'s shoulders, and are waiting.',
    honey: 'You go up a ladder. Round hives made of hollow trunks lie in rows under the roof, with their doors to the south, and it hums so deeply that you hear it with your knees. On the table stand three jars.',
    wisdom: 'It stands by itself on a green step over the sea, to the west of the town, with a tall bell tower beside it. In the porch a whole Bible is painted on the wall, the sea wind goes in and out, and there is a swallow on the shoulder of Saint Peter.',
    palace: 'At the top, where the two ravines nearly meet, stands a high wall with eight windows, and there is no house to it. Goats look out. Somebody has hung a bell on the marble column where the crown used to lie.',
  },
  market: { flag: 'turkey', sells: { silk: 0.5, hazelnuts: 0.9, carpets: 0.35, wax: 0.4 }, guests: ['boxwood', 'cotton'], wants: ['tin', 'broadcloth', 'amber', 'furs', 'glass', 'pewter', 'coral'], greet: 'It has come for thirty-two days on a camel. Please do not say "Hm".' },
  tells: ['ares', 'phasis', 'prometheus', 'taman'],
  idle: ['"The Emperor\'s daughters were the most beautiful in the world", says an old man. "Everybody wanted peace with us, and got a daughter. We had more daughters than soldiers."', '"It has rained for only three days", says somebody. "They say that there will be a drought."', '"I have a cousin in Tabriz", says a camel driver. "I have a cousin in Trebizond", says the next one. They have been introduced four times.'],
  choices: { honey, garden: dance, palace: hall },
  goal: (T) => (!T.w.danced ? { text: 'Under the hazels they are dancing in a ring, and there is a gap in it', building: 'garden' } : !T.w.window ? { text: 'Eight empty windows look down from the top of the town', building: 'palace' } : null),
};

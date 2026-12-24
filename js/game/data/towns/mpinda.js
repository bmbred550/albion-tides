/**
 * Mpinda, the port of the Kingdom of Kongo at the mouth of the Nzadi, in 1588. The streets are in js/city/mpinda.js.
 * Real: the kingdom had been Christian since 1491 by its own choice, with schools, letters, a bishop of its own in the 1520s and dukes; King Álvaro the Second (from 1587) wrote to the Pope over the
 * heads of the Portuguese, and his envoy reached Rome in 1608 and is buried there; velvet woven from palm leaves, which Europeans compared with that of Italy; the small nzimbu shells
 * as money; the cross drawn as the four moments of the sun. Real, too: King Afonso's letters of 1526 against the traders who carried off his people, which nobody answered as they should have.
 * The people are invented.
 */
const HOUSES = {
  landingkongo: { name: 'The Count\'s Landing', prompt: 'Speak to the count\'s customs man', icon: 'harbour', who: 'simao', kind: 'quay', stock: [[10, 'Enough for Loanda'], [24, 'Enough for the empty coast']], food: 'Cassava, palm nuts, smoked fish, bananas by the ladder. Take a good deal, they tell you. To the south there is nothing to eat until the end of the world.', mend: 'The river has planed you already, below the water. They put back what it took. Dom Simão wants it in writing that it was the river.', hire: 'They can read. It makes the old hands nervous.', hands: 'They want to see whether Rome is really there' },
  shellmarket: { name: 'The Shell Market', prompt: 'Look at the velvets', icon: 'merchants', who: 'nsimba', kind: 'market' },
  palaver: { theme: 'patio', name: 'The House of the Long Talk', prompt: 'Sit down under the roof', icon: 'tavern', who: 'mpanzu', kind: 'inn', sleep: 'Three nights by the great river', nights: ['The river goes past in the dark, and says nothing. It carries whole islands with it, with trees on them, and once a very surprised monkey.', 'They have been arguing under the big roof since the day before yesterday, about a goat. Everybody has spoken twice. The goat has gone home.', 'You wake up because it is raining on the river, and it comes nearer, and is over you, and is gone. It took exactly as long as a prayer.'], listen: 'Under the talking roof' },
  santoantonio: { name: 'The Church of Saint Anthony', prompt: 'Enter the church', icon: 'church', who: 'domgaspar', kind: 'church', listen: { label: 'Listen to the singing', hint: 'It is Latin, and it is not', title: 'Two songs at the same time', text: 'It is the Kyrie. You know it. Under it goes something else, slow, with drums, which was here first. They have been put on top of each other, and both of them fit.' }, box: { label: 'Put shells in the box', text: 'They pour, rather than ring. "For the school roof", says Dom Gaspar. "The Lord is my shepherd, but He does not do thatch."' }, read: { label: 'Look at the cross on the wall', hint: 'It has a circle round it, and is older than the church', study: 'folk', dc: 13, win: 'It is no cross, or not only. The circle is the sun: he rises, stands high, goes down, and shines at midnight for the others, on the other side of the water. The line across is the river between the two. "The Portuguese were so pleased", says Dom Gaspar, "that we had it already."', lose: 'A cross with a circle. Somebody has been practising.', tip: ['yellala', 'moonvalley', 'surfelephant'] } },
  escola: { theme: 'study', name: 'The King\'s School', prompt: 'Look into the school', icon: 'quill', who: 'afonsa' },
};
const L = (o) => ({ build: 'slim', skin: 0x4a2c1e, hair: 0x120d0b, hairStyle: 'short', beard: 'none', coat: 0xc99a4a, trim: 0x2b2622, hose: 0x4a2c1e, dress: null, apron: null, cloak: null, hat: 0xe0c890, hatStyle: 'cap', ruff: false, tunic: true, ...o });
const PEOPLE = [
  { id: 'simao', name: 'Dom Simão', role: 'Customs, for the Count of Soyo', building: 'landingkongo', look: L({ coat: 0x2b2a30, trim: 0xe8c76a, cloak: 0x6a2430, build: 'broad', beard: 'short' }), lines: [
    { t: 'One tenth for the Count, and a receipt for you. We are a Christian country. We have had receipts since 1491.' },
    { t: 'My name is Simão, and my brother is called Pedro. At home we are called something else. One has a name for Sundays.' },
    { t: 'The river? He is called Nzadi, the one who swallows all the others. Your maps say "Zaire". Somebody had not listened properly.' } ] },
  { id: 'nsimba', name: 'Nsimba', role: 'Sells what the men have woven', building: 'shellmarket', look: L({ dress: 0xb5642f, coat: 0xb5642f, hatStyle: 'none', hairStyle: 'bun' }), lines: [
    { t: 'It is a palm leaf. No, feel it! A palm leaf, with a great deal of patience. One cap takes sixteen days.' },
    { t: 'The shells come from an island by Loanda. Only women may dive for them, and all of them belong to the King. It is like your mint, but wetter.' },
    { t: 'I am the elder of twins. The other one is called Nzuzi. When there is trouble, that was Nzuzi.' } ] },
  { id: 'mpanzu', name: 'Mpanzu', role: 'Knows whose turn it is', building: 'palaver', look: L({ coat: 0x6a4a2c, hair: 0xb9b2a6, beard: 'full' }), lines: [
    { t: 'Everybody speaks until he has nothing more to say. Then we wait, in case he has. Then the next one. It takes time. But afterwards it is over. How is it with you?' },
    { t: 'Drink. It is palm wine. It is on the side of nobody.' },
    { t: 'There were more of us in my youth. A village up the river, a village down the river. You come round the bend, and there is only grass. I have a word for it, but not for guests.' } ] },
  { id: 'domgaspar', name: 'Dom Gaspar', role: 'Priest, and the third in his family', building: 'santoantonio', look: L({ dress: 0x2b2622, coat: 0x2b2622, hatStyle: 'none', hair: 0x8a8078 }), lines: [
    { t: 'My uncle was a bishop, in the year 1521. He is buried in Lisbon. You did not know that. Nobody ever knows it.' },
    { t: 'They send us priests who trade in people during the week. On Sunday they explain the commandments to me. I know them quite well. I have counted them.' } ] },
  { id: 'afonsa', name: 'Dona Afonsa', role: 'Schoolmistress, writes the King\'s letters', building: 'escola', look: L({ dress: 0x24406a, coat: 0x24406a, hatStyle: 'hood', hat: 0xe0c890 }), lines: [
    { t: 'Four hundred boys and girls learned to read here, when the old King was alive. Now there are sixty. The others have not left school. They were taken out of it.' },
    { t: 'He wrote to his brother the King of Portugal: we ask you for priests and schoolmasters, and for no goods, except wine and flour for the Mass. I make every class copy it. It is very good Portuguese. It was never any use.' } ] },
  { id: 'lukeni', name: 'Lukeni', role: 'Ten. Best in Latin', building: null, look: L({ build: 'child', coat: 0xe0c890, hatStyle: 'none' }), lines: [
    { t: 'Salve, Captain! Quo vadis? That is all that I can say to somebody who is walking.' },
    { t: 'There is a hippopotamus. He is under the school. We are not allowed to conjugate loudly.' } ] },
];
/** The King's letter to Rome: three ways in which it may get past the Portuguese. It ends with the cap. */
function school(T) {
  const { G, s, w } = T, n = w.letter || 0, ck = { skill: 'wits', study: 'tongues', dc: 13, past: 'scholar', lean: 'curious' };
  const out = [];
  if (!n) out.push({ label: 'Ask what she is writing', icon: 'letter', hint: 'She has laid her hand over it', run() { w.letter = 1; w.day = s.day; G.learn('tongues', 2); T.back('escola', 'A letter to Rome', '"From my King to the Pope", says Dona Afonsa. "It is the ninth. All the ships that sail from here are Portuguese, and all of the captains are so careful with our letters that they open them, to see whether they are well. Then they get lost." She looks out at your ship. She looks at you. "You are not Portuguese", she says. "Not even a little."', ['Linguistics: 2 notes']); } });
  if (n === 1) out.push({ label: 'Help her to hide the letter', icon: 'quill', check: G.odds(ck), hint: 'It has to look like something that nobody would ever read', run: () => G.attempt({ title: 'Something that nobody reads', icon: 'quill', check: ck, settle: (r) => { w.letter = 2; w.day = s.day; G.addMorale(10); if (r.ok) G.addFame(14); G.learn('tongues', 3); const g = G.giveGift('kongocap'); return { text: `${r.ok ? 'You write it into the middle of your own accounts, between the biscuits and the tar, one line on each page: "Item, that they carry off our people, free men and the sons of nobles." "Item, three barrels." She reads it, and begins to laugh, and has to hold on to the table. "He will be the first Pope", she says, "who has had to look for the soul between the herrings." Fame +14' : 'You sew it into a sailor\'s mattress. She looks at the mattress, and at the sailor. "Nobody will open that", she says. "That is true." It will take a little longer to arrive. Nor will it smell like a letter.'} Your ship will hand it over in the first harbour with an honest priest. As a pledge she puts a cap on your head: velvet, made of leaves. Morale +10. Linguistics: 3 notes${g ? `. ${g}` : ''}`, then: () => T.open('escola') }; } }) });
  if (n > 1) out.push({ label: 'Give the class a lesson', icon: 'book', hint: 'They want to know about snow', disabled: Math.floor(w.lesson ?? -9) >= Math.floor(s.day), run() { w.lesson = s.day; G.addMorale(5); G.practise('kikongo'); T.back('escola', 'Snow', 'You explain it to them. It is rain, but slow. It lies down. One can write in it, and throw it. Sixty children look at you, very kindly. "And in spring", says Lukeni, "it goes back up again?" You find that you are not quite sure any more.', ['Morale +5']); } });
  out.push({ label: 'Ask about the rock with the names', icon: 'spyglass', hint: 'The class did it as a dictation', run() { T.back('escola', 'As far as the angry water', s.discoveries.yellala ? '"You have seen it!" The whole class wants to know whether there is a mistake in it. There is one. They knew it.' : '"Captain Cão, 1485", say sixty children, all together. "He came as far as the angry water, and wrote on the rock, and four of them died." Lukeni puts up his hand. "One goes up the river until it stands up", he says. "On the left."', s.discoveries.yellala ? [] : T.tip(['yellala'])); } });
  return out;
}
export const MPINDA = {
  id: 'mpinda', name: 'Mpinda', theme: 'shore', speech: 'kikongo', houses: HOUSES, folk: PEOPLE,
  say: {
    first: 'The sea was brown and sweet for a whole day before you saw any land. It is the river. It pushes the ocean out of the way like somebody going through a door. Then there is a town, with a wooden church, and a gentleman stands at the landing in a velvet cape and a net shirt, with a sword and a rosary, and he has a form. "Christian?" he asks, in excellent Portuguese. "Name, ship, and what have you got to declare?"',
    again: ['Dom Simão has the form ready. He has already filled in "thin".', 'The sea turns brown, and tastes of forest. A bell is ringing, in Latin.'],
    towed: 'The river brings you in by itself, backwards. "Everybody comes in like that the first time", says Dom Simão, and writes it down.',
    landingkongo: 'A roof on posts, a flag with five swords on it, a table, and an ink-pot. Behind them the river goes by, so broad that the other side is only an opinion.',
    shellmarket: 'Everything is paid for in tiny shells, by the cup, by the basket, by the man\'s load. Next to them hang the velvets, gold and black, cut into diamonds and knots. One line runs through all of it, and never ends. You try to find where it begins.',
    palaver: 'A huge roof, and no walls, so that nobody can say that he was not allowed to hear it. Forty people are sitting there. One of them is speaking. That is how you can tell that it is Kongo, and not London.',
    santoantonio: 'Posts, palm thatch and a real bell, which came from Lisbon, and complains about the climate. The Saint has a brown face, and holds the child as people here hold children, on the hip.',
    escola: 'Benches, sand to write in, sixty backs. On the wall in large letters stands a sentence out of a King\'s letter. The chalk has been gone over so often that it is as thick as a finger.',
  },
  market: { flag: 'portugal', sells: { raffia: 0.9, palmoil: 0.7, benincloth: 0.2, oxhide: 0.3 }, guests: ['tailpepper', 'golddust'], wants: ['wine', 'linen', 'copper', 'knives', 'salt', 'books'], greet: 'A cup of shells for that, and a cup for this. Do not count them, you will only become sad. Shake them, and listen.' },
  tells: ['yellala', 'moonvalley', 'surfelephant', 'riverhorse', 'crosscape'],
  idle: ['"Everything comes down the river in the end", says Mpanzu. "One only has to be patient, and have a net."', '"The mermaid is not fish", says somebody. "It is not meat either. The priest has written to Rome about it."', 'Somebody has a cousin in the hills who has seen the King. He was sitting down, and he was reading. The cousin was deeply impressed.'],
  choices: { escola: school },
  goal: (T) => ((T.w.letter || 0) < 2 ? { text: 'A schoolmistress has laid her hand over a letter', building: 'escola' } : null),
};

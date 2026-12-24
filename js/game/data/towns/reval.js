/**
 * Reval in 1588, now Tallinn: a German-speaking Hansa town under the Swedish crown. The apothecary on the market and the family Burchart in it, the Black Heads
 * and their shooting at the parrot, Old Thomas, Balthasar Russow and his chronicle, the altar by Bernt Notke, the two towns that lock each other out,
 * and the sieges of 1571 and 1577 are real. The old man of the lake is a legend that is still told. The rest of the people are invented.
 */
import { ENTRIES } from '../../discoveries.js';
import { monthOf } from '../../calendar.js';

export const HOUSES = {
  quay: { name: 'The Great Coast Gate', prompt: 'Speak to the gate-clerk', icon: 'harbour', who: 'evert', sign: ['Coast Gate', '#1f4f6b', 'harbour'] },
  hall: { name: 'The Town Hall', prompt: 'Enter the Town Hall', icon: 'merchants', who: 'dorothea', sign: ['Town Hall', '#8a3b26', 'merchants'] },
  inn: { name: 'The House of the Black Heads', prompt: 'Enter the House of the Black Heads', icon: 'tavern', who: 'hinrik', sign: ['Black Heads', '#26242a', 'tavern'] },
  church: { name: 'The Holy Ghost', prompt: 'Enter the Holy Ghost', icon: 'church', who: 'russow', sign: ['Holy Ghost', '#5b5344', 'church'] },
  yard: { name: 'The Rope-walk', prompt: 'Enter the rope-walk', icon: 'shipyard', who: 'peep', sign: ['Rope-walk', '#4a5a36', 'shipyard'] },
  own: { name: 'The Town Apothecary', prompt: 'Enter the apothecary\'s', icon: 'health', who: 'burchart', sign: ['Apothecary', '#2f5a4a', 'mortar'] },
};
const L = (o) => ({ build: 'slim', skin: 0xf2ceac, hair: 0xb89058, hairStyle: 'short', beard: 'none', coat: 0x2f3a4a, trim: 0xf4f0e6, hose: 0x2b2a2e, dress: null, apron: null, cloak: null, hat: 0x26242a, hatStyle: 'flat', ruff: false, ...o });
export const TOWNSFOLK = [
  { id: 'evert', name: 'Evert', role: 'Clerk of the Coast Gate', building: 'quay', look: L({ build: 'broad', beard: 'full', coat: 0x2f4f7a, trim: 0xf0c93a }), lines: [
    { t: 'That tower is Fat Margaret. Her walls are five yards thick. Nobody knows who Margaret was, and nobody has liked to ask.' },
    { t: 'The Tsar came in \'71, and again in \'77. Both times he went home. We are the only town in the country that can say that, and we do say it.' },
    { t: 'If you go out by the lake road after dark, and somebody asks you something, think first. That is all. I am not allowed to say more, I am on duty.' } ] },
  { id: 'dorothea', name: 'Dorothea', role: 'Keeps the town scales', building: 'hall', look: L({ dress: 0x7a2f2a, coat: 0x7a2f2a, apron: 0xf4efe2, hairStyle: 'bun', hatStyle: 'coif', hat: 0xf8f4ea }), lines: [
    { t: 'The little soldier on top of the tower is Old Thomas. He turns with the wind and sees everybody\'s business. He was a real boy once, and the best shot in the town. But he was too poor to be let into the guild.' },
    { t: 'Rye, wax, flax and furs go out. Salt comes in. The whole of this town is built on salt. Lick the wall, if you do not believe me.' } ] },
  { id: 'hinrik', name: 'Hinrik', role: 'Alderman of the Black Heads', building: 'inn', look: L({ coat: 0x26242a, hatStyle: 'tall', ruff: true, beard: 'short' }), lines: [
    { t: 'We are the merchants who are not married. When one of us marries, he goes over the road to the Great Guild. It is very quiet over there.' },
    { t: 'Our saint is Maurice, who was a Moor and a captain. He is over the door. We carried a pike beside this town in every siege, and there are crosses on the road where some of us stopped.' },
    { t: 'At Christmas we put a fir tree on the market-place, and dance round it, and then we burn it. The Rigans say that they thought of it first. Ask them what year. Then ask me.' } ] },
  { id: 'russow', name: 'Balthasar Russow', role: 'Pastor, and writer of a chronicle', building: 'church', look: L({ hair: 0x8a8278, beard: 'full', coat: 0x2b2a2e, ruff: true, hatStyle: 'flat' }), lines: [
    { t: 'I preach in the language of the people who carry the sacks. The gentlemen up on the hill think that God is best addressed in German. I have had no complaints from Him.' },
    { t: 'I have written down the whole war as it was: who ran, who drank, and who sold the powder. It has sold out twice. The noblemen are furious. They have all bought it.' },
    { t: 'There was a silversmith\'s boy, Ivo Schenkenberg, who led four hundred farm lads against the Tsar\'s army. We called him Hannibal. He did not come back from the last time. He is in my book. Somebody ought to be.' } ] },
  { id: 'peep', name: 'Peep', role: 'Rope-maker, walks backwards', building: 'yard', look: L({ hair: 0xe0c078, coat: 0x6b7a4a, apron: 0x7a5a3a }), lines: [
    { t: 'One walks backwards the whole day. I have seen everything in this town as it goes away from me.' },
    { t: 'The spire of Saint Olaf is so tall that the lightning takes it for a personal remark. That is why there is always a barrel of water up there. Nobody has ever been quick enough with it.', if: (s) => !!s.discoveries.olaf },
    { t: 'My grandmother met the old man of the lake. He asked her whether the town was ready yet. "Ready?" she said. "They have not even mended our roof!" He sighed, and went home again. She always said that she saved everybody.' } ] },
  { id: 'burchart', name: 'Johann Burchart', role: 'Town apothecary', building: 'own', look: L({ hair: 0x4a3a2c, beard: 'short', coat: 0x2f5a4a, ruff: true }), lines: [
    { t: 'I am Johann Burchart. My son is Johann Burchart. If he has a son, I have an idea for a name. It saves on the sign.' },
    { t: 'Burnt bees, for the hair. Hedgehog ashes, for the bladder. Mummy, from Egypt, for everything. I do not say that it helps. I say that it is fresh.' } ] },
  { id: 'mart', name: 'Mart', role: 'Apothecary\'s boy', building: null, look: L({ build: 'child', hair: 0xe0c078, coat: 0x6a5a48, apron: 0xf4efe2, hatStyle: 'hood', hat: 0x7a2f2a }), lines: [
    { t: 'The alderman wanted something bitter against sorrow. We had run out of bitter. So I pounded almonds and sugar, and he was well by supper. Now they are all sad, every one of them, twice a week.' },
    { t: 'There is a gate between us and the hill, and it is locked at nine. The gentlemen lock it on their side and we lock it on ours. My aunt is up there. She only wanted to borrow a pan.' } ] },
];
export const SAY = {
  first: 'You have been steering for the spire since morning, and at noon you find that there is a town under it. It lies on a rock like a cat on a wall. There are two of it, a high one and a low one, each with a wall to keep out the Tsar and another to keep out its neighbour. A very fat tower looks you over, and opens the gate.',
  again: 'Red caps on grey towers, and the green needle over all of it. Old Thomas on his weathercock swings round to have a look at you.',
  towed: 'Two pilots from Saint Olaf\'s parish bring you in, and point out the rock that you did not hit.',
  quay: 'Everything that goes into the town goes through this one gate, under the skirts of Fat Margaret. The clerk writes down what you are carrying, and then what you say that you are carrying.',
  hall: 'It is grey outside and gold inside. Two long-necked iron dragons spit out the rain, and on the wall by the arcade hangs an iron collar for people who talk too much. The merchants stand well away from it, and talk.',
  inn: 'Forty bachelors live here, with a great deal of silver and no curtains. There are swords on the walls, and Saint Maurice over the door. In the rafters hangs a row of wooden parrots, all of them shot.',
  church: 'It is small and white and full of people with sacks. Over the altar stands a painted cupboard, as high as a house, with its doors open. Inside it twelve men and one lady are looking up, all of them, at something that you cannot see.',
  yard: 'It is a shed as long as a street. A man is walking down it backwards with hemp round his waist, and a rope is growing out of him like a tail.',
  own: 'A dried crocodile hangs under the ceiling, and turns slowly to see who it is. There are a hundred drawers, and a jar with something in it that has shut its eyes. It smells of cloves, sulphur, and very faintly of cake.',
};
export const NIGHTS = [
  'At nine they lock the gate to the hill, from both sides. You lie and listen to two watchmen, each telling the other that all is well on his side.',
  'The bachelors sing until two. They sing of girls, all of them, and in the morning they talk of flax.',
  'It does not grow dark. It only grows quiet. At midnight you read a page of your Rutter at the window, and a cat on the wall is reading you.',
];
export const BARKS = {
  any: ['Look out below! No. It was only water.', 'He is from the hill. One can tell by the nose.', 'They say that it is never going to be finished. God be thanked!', 'My cousin fell off that spire. He was only on the bottom step.', 'Old Thomas is looking east. I do not like that.'],
  quay: ['Salt! Salt! Mind your boots!', 'Open that barrel. Now shut it again. Quickly.', 'Flax from Narva, wax from God knows where.'],
  square: ['Smoked eel! He was alive when I met him!', 'Almond bread, by order of the doctor!', 'Do not stand under the dragon when it rains.'],
  church: ['He preaches in our own language. One has to listen, then.', 'He has put my uncle in his book. Page ninety. Running.'],
  night: ['All is well! On this side!', 'Do not go by the lake. And if you do, say no.', 'Is it dark yet? No. It is only June.'],
};
/** The old man of Lake Ülemiste asks everybody who passes whether the town is ready. If it is, he will drown it. It is therefore never ready. */
export const LAKE = {
  title: 'By the lake road', text: 'You walk up to the lake that lies above the town, with nothing between them but a long slope. The water is quite still. A small grey man in a wet coat comes out of it. He is not in any hurry. He looks down at the roofs, the wall and the great green spire, and then at you.\n\n"Tell me", he says, "you have just come from there. Is the town ready yet?"',
  no: '"No? Still not?" He wrings out his beard. "And I have been waiting for three hundred years", he says. "What are they DOING down there?" You tell him about the roof of Peep\'s grandmother, and about the gate that wants another bolt, and the spire. He sighs, and goes back into the lake, one step at a time. In the morning somebody has told the whole town. They will not let you pay for your breakfast.',
  yes: '"At last!" says the little grey man. He rolls up his sleeves. You feel that the ground is trembling. Then it comes down the lake road behind you, knee-deep and very cold, with a duck on it. By a miracle the lower gate holds. But everybody\'s cellar is full, and everybody knows whose fault it is. The bachelors send you a bill for the herring, which has swum away.',
  who: '"Who wants to know?" you ask. That has not happened to him before. He sits down on a stone. The giant Kalev lies buried under the hill, he says, and his widow carried the stones to it in her apron, and one of them was too heavy. She sat down on it and cried. "And that is the lake", he says. "It is only her tears, all of it. I look after it." He looks at the town for a long time. "I shall come back when it is ready", he says. You tell him that there is no hurry.',
  whoNot: '"Who wants to know?" you ask. "I do", says the little grey man. It is a good answer. He waits. In the end you tell him that there is a hole in the road. "One hole", he says, and writes it down, and goes.',
  again: 'You walk up to the lake. It is quite still. Far out something small and grey puts up its head, looks at you, and takes it in again. He knows what you are going to say.',
};
export const PARROT = {
  title: 'The parrot', text: 'It sits on top of a mast a hundred feet high, outside the Coast Gate. It is painted green, and made of wood, and in a hundred and fifty years it has never once looked worried. The bachelors have drunk to it since breakfast. Hinrik gives you a crossbow as if it were a baby. "One bolt", he says. "Everybody gets one bolt. He who brings down the last of him is King of the Parrot until next spring. He pays no taxes. He also has to make a speech."',
  hit: 'You wait until the mast has finished swinging. Then you do not wait any more. There is a smack, and the parrot takes off its head to you, and comes down after it. You make a speech. It is a short one, and mostly about the parrot. They hang a silver one round your neck, and carry you once round the market, and Old Thomas looks the other way. He was a better shot.',
  miss: 'The bolt goes a yard over him, and on towards Finland. The parrot has not moved. A man of seventy takes the crossbow from you, looks at it, looks at you, and hits him in the wing. "It is the wind", says Hinrik kindly. There is no wind.',
};
export const ALTAR = {
  title: 'The twelve and the lady', text: 'Each of the twelve has his own face, and none of them is quite handsome. One is afraid, one is only surprised. An old one has put on his spectacles, as if it could be read. Somebody has looked at real people for a long time, and carved exactly what he saw.',
  both: 'You know this hand. It painted Death in Lübeck, so politely, and it carved a rider in Stockholm who does not look at his dragon. "Bernt Notke", says Pastor Russow. "He sent us this in 1483, and a long letter with it, because we had not paid." You tell him of the other two. He puts down his pen. "First somebody who takes you by the hand", he says. "Then somebody who fights. And then twelve who look up. I do not think that he meant it as one story. But I shall write it down as if he had."',
  one: 'You have seen this hand before. You are sure of it: the same chisel, the same tired eyes. "Bernt Notke of Lübeck", says Pastor Russow. "He sent us this in 1483, and a bill. There are three great works of his on this sea, they say, and no man has told me yet that he has seen them all."',
  no: 'They are looking at something over your head. You turn round. There is only the door. "Everybody does that", says Pastor Russow. "It is the work of one Bernt Notke. He has others, in Lübeck and in Stockholm. They say that it helps to have seen the others."',
};
/** What the apothecary thinks that a beast is good for. He asks after every one of them, and buys none. */
const USES = [
  'He has never had one. "The fat, I suppose, for the joints", he says. "It is always the fat, for the joints." He looks at your drawing for a while. "Or one might leave it alone", he writes, and underlines it.',
  '"Pliny says that one should carry its left eye against the fever", says Burchart. He asks whether you noticed the left eye. You did. It was looking at you. He takes the drawing, and leaves the eye to its owner.',
  '"The gall, for the hearing?" You tell him what it sounds like when there are many of them. He listens, with his pestle in the air. "Then there is nothing wrong with your hearing", he says. "Nor with mine, now."',
  'He opens a drawer, takes out what was sold to him under that name, and lays it beside your drawing. It is a turnip with teeth in it. He says nothing for some time. "Eleven crowns", he says then.',
];
const LEARN = 3;
/** Beasts that the captain has seen and he has not heard of. */
const beasts = (G, w) => ENTRIES.filter((e) => (e.cat === 'wild' || e.kind === 'wild') && G.isFound(e.id) && G.tierOf(e.id) > 0 && !(w.beasts || []).includes(e.id));

export const REVAL = {
  id: 'reval', name: 'Reval', theme: 'hansa', speech: 'german', folk: TOWNSFOLK, say: SAY,
  houses: {
    quay: { ...HOUSES.quay, kind: 'quay', stock: [[10, 'Enough for Stockholm or Visby'], [24, 'Enough for the Sound, and to look about you'], [34, 'Enough for London']], food: 'Rye bread like a paving stone, smoked eel, and a barrel of cloudberries that the crew counts every evening.', mend: 'They have had two sieges to practise on. She is mended by supper, and a little thicker than before.', hire: 'Two of them say that they have fought the Tsar. The third says that he ran, and is hired first.' },
    hall: { ...HOUSES.hall, kind: 'market' },
    inn: { ...HOUSES.inn, kind: 'inn', sleep: 'Three nights among the bachelors', nights: NIGHTS, listen: 'What they say, between two toasts' },
    church: { ...HOUSES.church, kind: 'church', listen: { label: 'Stay for the sermon', hint: 'In the people\'s own language. You will be calm afterwards', text: 'You do not understand a word of it, and nor would you have to. It goes up and down like a boat at anchor. An old woman beside you gives you half of her apple.' }, box: { label: 'A coin for the poor-house next door', text: 'The church belongs to the old and the sick, and they come in by a door of their own, and have the best seats. One of them blesses you, and asks what the coin is worth.' }, read: { label: 'Read in the Pastor\'s chronicle', title: 'The Chronicle of Livonia', hint: 'It is chained to the desk, because of the noblemen', study: 'folk', speech: 'german', dc: 13, win: 'He leaves nobody out: the wedding that lasted until the enemy was in the yard, the captain who sold his cannon, and the maid who poured hot porridge down from the wall. In the margin he has noted two castles that stand and stare at each other, and an island in the Gulf where the compass loses its head.', lose: 'You get as far as the wedding, and it is a long one.', tip: ['narva', 'needle'] } },
    yard: { ...HOUSES.yard, kind: 'yard', price: 0.88, work: [['sails', 'New rigging, laid by Peep', 'He walks backwards from the capstan to the far wall, eleven times. When he has done, your rigging hums one single note.', 'The ship is faster'], ['guns', 'A pair of guns from the last siege', 'They stood on the wall against the Tsar. There is a name scratched on one of them, and a small drawing of the Tsar.', 'The guns do more damage']] },
    own: { ...HOUSES.own, theme: 'study' },
  },
  fee: 'The clerk asks for {n} crowns, for the gate, the tower, and the mending of both.',
  market: { flag: 'hansa', sells: { rye: 0.7, wax: 0.6, hemp: 0.5, furs: 0.3 }, guests: ['tar', 'timber', 'iron'], wants: ['salt', 'broadcloth', 'herring', 'wine', 'pewter', 'knives', 'beer'], cheap: 0.52, dear: 1.55, greet: '"Salt? Say it again. Slowly. Ah! Sit down, Captain, sit down. Would you like some almond bread?"' },
  idle: ['"The gate to the hill was shut at nine", says somebody. "By us." There is applause.', '"The spire is not finished", says Hinrik, very loudly, in the direction of the lake. "Nor is anything else."'],
  choices: {
    own: (T) => {
      const { G, s, w } = T, list = beasts(G, w).slice(0, 4), n = (w.beasts ||= []).length, rest = s.day - (w.bread ?? -99) < 5;
      const tell = (e) => { w.beasts.push(e.id); G.addXp('adventure', 12); G.learn('nature', 3); G.practise('german'); const use = USES[(w.beasts.length - 1) % USES.length], rewards = ['Natural history: 3 notes', 'Adventure +12'];
        if (w.beasts.length !== LEARN || G.hasTool('physiccase')) return T.back('own', G.nameOf(e.id), use, rewards);
        T.event({ icon: 'health', theme: 'study', title: G.nameOf(e.id), text: use, rewards, good: true, outcome: true, choices: [T.go(() => T.back('own', 'A small flat case', 'He goes up a ladder and comes down with a case the size of a prayer-book. There are twelve little drawers in it, a glass, and a knife. "I have to believe in my drawers", says Burchart. "But you only write down what you have seen. You had better have this."', [G.giveGift('physiccase'), 'Fieldcraft +1']))] }); };
      return [...list.map((e) => ({ label: `Tell him of the ${G.nameOf(e.id)}`, icon: 'leaf', hint: n < LEARN ? 'He wants to know what it is good for' : 'He has begun a new book', run: () => tell(e) })),
        !list.length && { label: 'Talk of beasts', icon: 'leaf', hint: 'He would like to hear of one that you have seen yourself, and that he has not had', disabled: true, run() {} },
        { label: 'Mart\'s bread, against sorrow', icon: 'coin', hint: rest ? 'You are not sad enough. Come again in a few days' : '16 crowns for the whole crew. Almonds and sugar', disabled: rest || T.poor(16), run() { T.pay(16); w.bread = s.day; G.addMorale(14); G.calm(2); T.back('own', 'Take one after each meal', 'It is written on the label. By evening the whole crew has had eleven meals. The bosun, who has not smiled since Gravesend, asks whether one can be sad beforehand.', ['Morale +14', 'You are no longer uneasy', '-16 crowns']); } },
        { label: 'What is the mummy good for?', icon: 'book', run: () => T.back('own', 'Mummy', '"For bruises, coughs, a fall from a horse, and the poison of the scorpion", says Burchart. He looks into the jar, and then at the door, and bends forward. "Between ourselves", he says, "it is good for the apothecary."', []) }].filter(Boolean);
    },
    inn: (T) => {
      const { G, s, w } = T, m = monthOf(s.day), open = m >= 3 && m <= 7, king = G.hasTool('silverparrot'), wait = Math.ceil((w.shot ?? -99) + 7 - s.day), bow = { skill: 'eyes', study: 'folk', dc: 14, ashore: true, past: 'warrener' };
      const shoot = () => T.event({ icon: 'target', pic: 'reval-parrot', theme: 'shore', title: PARROT.title, text: PARROT.text, choices: [{ label: 'Take your bolt', icon: 'target', check: G.odds(bow), run: () => G.attempt({ title: PARROT.title, icon: 'target', check: bow, settle: (r) => { w.shot = s.day; s.day += 0.25; if (!r.ok) return { text: PARROT.miss, then: () => T.open('inn') }; G.addFame(14); G.addMorale(10); const got = G.giveGift('silverparrot'); G.mark('Shot the parrot in Reval, and was King until spring.', 'target'); return { text: PARROT.hit, rewards: [got, 'Daring +1', 'Fame +14', 'Morale +10'], then: () => T.open('inn') }; } }) }, { label: 'Leave him where he is', cancel: true, run: () => T.open('inn') }] });
      const ask = { skill: 'wits', study: 'folk', dc: 13, ashore: true }, done = (title, text, rewards, good) => { w.lake = s.day; s.day += 0.4; T.back('inn', title, text, rewards, good); };
      const walk = () => (w.lake != null ? T.back('inn', LAKE.title, LAKE.again, []) : T.event({ icon: 'moonstar', pic: 'reval-lake', theme: 'shore', title: LAKE.title, text: LAKE.text, choices: [
        { label: 'Yes, it is quite ready. A fine town!', icon: 'speech', run() { const n = Math.min(s.player.gold, 60); T.pay(n); G.addMorale(-8); done('Ready', LAKE.yes, [`-${n} crowns`, 'Morale -8'], false); } },
        { label: 'No. There is a great deal still to do', icon: 'speech', run() { G.addFame(12); G.addMorale(8); G.learn('folk', 4); const luck = G.addFortune(1); done('Not ready', LAKE.no, ['Fame +12', 'Morale +8', 'Peoples and customs: 4 notes', ...(luck ? ['Fortune +1'] : [])], true); } },
        { label: 'Who wants to know?', icon: 'moonstar', check: G.odds(ask), lean: 'curious', run: () => G.attempt({ title: LAKE.title, icon: 'moonstar', check: ask, settle: (r) => { w.lake = s.day; s.day += 0.4; G.lean('curious'); G.learn('folk', r.ok ? 9 : 3); if (r.ok) G.calm(2); return { text: r.ok ? LAKE.who : LAKE.whoNot, rewards: [`Peoples and customs: ${r.ok ? 9 : 3} notes`], then: () => T.open('inn') }; } }) }] }));
      return [{ label: king ? 'Look at your parrot in the rafters' : 'Shoot at the parrot', icon: 'target', check: king || !open || wait > 0 ? null : G.odds(bow), hint: king ? 'It has no head' : !open ? 'From April to August. In winter he is indoors, like everybody' : wait > 0 ? `One bolt a week. Come again in ${wait} ${wait === 1 ? 'day' : 'days'}` : 'He is made of wood, and sits very high', disabled: !king && (!open || wait > 0), run: king ? () => T.back('inn', 'Your parrot', 'He hangs between an alderman\'s from 1540 and one that was shot by mistake. Under him is your name, spelled in German.', []) : shoot },
        { label: 'Walk out to the lake in the evening', icon: 'moonstar', hint: w.lake != null ? 'He knows you now' : 'Nobody here will come with you, or say why', run: walk }];
    },
    church: (T) => {
      const { G, s, w } = T, dance = !!s.towns.luebeck?.seen, rider = !!s.towns.stockholm?.dragon, k = dance + rider;
      return [{ label: 'Look at the altar', icon: 'church', hint: w.altar ? 'Twelve and a lady' : k ? 'You have a feeling that you have met' : 'Twelve and a lady, looking up', run: () => T.event({ icon: 'church', pic: 'reval-altar', theme: 'nave', title: ALTAR.title, text: ALTAR.text, choices: [
        !w.altar && { label: 'Who carved these faces?', icon: 'spyglass', hint: 'Pastor Russow puts down his pen', run() {
          if (k < 2) return T.back('church', 'One hand', k ? ALTAR.one : ALTAR.no, []);
          w.altar = 1; G.learn('relics', 9); G.calm(3); G.addFame(24); const luck = G.addFortune(1); G.mark('Saw the three great works of Bernt Notke, in Lübeck, Stockholm and Reval.', 'church'); T.back('church', 'Three works, one hand', ALTAR.both, ['Antiquities: 9 notes', 'Fame +24', ...(luck ? ['Fortune +1'] : [])]); } },
        { label: 'Look up, as they do', cancel: true, run: () => T.open('church') }].filter(Boolean) }) }];
    },
  },
  goal: (T) => (!T.w.beasts?.length ? { text: 'Look in at the Town Apothecary on the market, or cast off from the Coast Gate', building: 'own' } : null),
};

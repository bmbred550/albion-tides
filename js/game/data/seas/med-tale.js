/**
 * The five-star quest of the Middle Sea: what became of the Zeus of Olympia, and the cistern under Constantinople.
 * Real: the cistern of Justinian with its 12 rows of 28 pillars, the two heads of Medusa under two of them, one on its side and one upside down, the
 * pillar that weeps, the people who drew water and fished through their floors, Pierre Gilles, who was rowed about in it by torchlight about 1545 and
 * was once taken by corsairs off Djerba, the palace of Lausus with the Zeus in it, and the fire of 475. The dates of the falls of the Wonders are true.
 * Invented: the five chains, the lost sheets of Gilles, the door behind the heads, and that anything of the Zeus was saved.
 */
export const PAGES = {
  lausus: { name: 'A clerk\'s letter', text: '"In the year 475 the house of Lausus burned, and the great Zeus in it, whom men had carried here from Olympia. He was forty feet high, all of ivory and gold. The gold ran down the street. But I counted the ivory that was swept up, my lord, and there was too little of it. Somebody had gone in before the roof came down. I asked who. Nobody would look at me."' },
  gilles: { name: 'A wet sheet of Gyllius', draw: 'gilles', text: 'It has been under water, and smells of dates. "I was rowed between the pillars by torchlight. I counted twelve rows, and eight and twenty in each row, and the man with the oar told me to stop counting, because it wakes the fish."' },
  margin: { name: 'What Gyllius wrote on the back', text: '"One pillar weeps, and it is carved all over with eyes. A mason has written on it, and he was drunk, for it makes no sense. I laughed so much that I dropped my torch. Just before the torch touched the water I saw it twice, and the second time it was perfectly sober."' },
  grandmother: { name: 'What the grandmother calls down', text: '"Mind your head! And remember, my boat child: up here in the city everything stands on its head. Down there in the water it stands the right way up."' },
  chains: { name: 'The slab over the chains', text: 'Greek, and very well cut. "JUSTINIAN MADE THIS LAKE. FIVE OF THE WONDERS HANG HERE. THREE LAY ON THE GROUND IN HIS DAY. LET THEM DOWN AS THEY FELL, THE FIRST FIRST. WHAT STILL STOOD, LEAVE STANDING."' },
  falls: { name: 'A list for the forgetful', draw: 'falls', text: 'A mason has scratched it into the side of the beam. A man of bronze, bent at the knees: "He stood 56 years. My grandfather\'s grandfather\'s city was not yet built." A stag, and flames: "The Goths did it, coming by sea." An eagle, and flames: "I saw the smoke myself." Under the lion and the lamp there is nothing.' },
  marks: { name: 'The mason\'s mark', draw: 'marks', text: 'Cut into the pillar that weeps, at the height of your eyes: a triangle standing on its point, then a K, and then an L. No Greek mason ever wrote an L.' },
  crank: { name: 'A crank of bronze', text: 'It was between her teeth. As long as your forearm, green, and square at one end. She does not seem to have liked the taste.' },
  face: { name: 'The face', draw: 'face', text: 'Ivory, yellow as honey, and larger than the door it must have come in by. The eyes are empty now. Somebody has wrapped the beard in a blanket.' },
};
export const TALE = {
  title: 'Fish from the Cellar', field: 'relics', person: 'bewick', find: 'sunken', start: ['lausus'],
  intro: ['Dr Bewick has two books open on the desk, and a carp on a plate between them. He is not eating the carp. He is looking at it.', '"This", he says, laying his hand on the first book, "says that the Zeus of Olympia did not stay in Olympia. He was carried off to Constantinople, to the house of a rich man called Lausus, and there he burned. And this one", and he lays his hand on the other, "says that in the very same street people let down a bucket through the kitchen floor, and catch fish."', '"The great wonder of Greece, and under it a lake, in the dark! And nobody has thought of putting the two books on the same desk. Here is a letter of the time. Somebody has written a riddle on the back of it. They always do."'],
  steps: [
    { kind: 'riddle', title: 'The lady in the bag', goal: 'Read the clerk\'s letter, and answer the riddle with a page of your Rutter', page: 'lausus',
      text: 'On the back of the letter, in a woman\'s hand:', verse: ['He dared not look, he dared not stay,', 'He put her face in a bag that day.', 'A king\'s child on a rock he spied.', 'He showed the face. The monster died.'],
      answer: ['andromeda'], ask: 'Which page of your Rutter is it?',
      right: 'Perseus, and the girl on the rock at Jaffa. And the face in the bag was Medusa, who turned everybody to stone who looked at her. The Greeks put her over their doors to frighten thieves. So whoever hid something in that street has left her to look after it. Two of her, says a note in the corner: "She lies badly, and her sister stands on her head."',
      wrong: ['There is a face there. But nobody carried it in a bag.', 'It is a sad story, and it has a rock in it. It is another rock.', 'You read the riddle to your drawing. Your drawing does not answer.'],
      hints: ['Whose face may one not look at?', 'You have seen a harbour with black rocks across it, and a boatman with a chain for sale.', 'Never mind him, or what is in the bag. Where was she chained?'] },
    { kind: 'search', title: 'The Frenchman\'s papers', goal: 'Sail to the island of Djerba, and ask after the papers of Pierre Gilles', lon: 10.98, lat: 33.93, radius: 120, page: 'gilles',
      text: 'Only one learned man has ever been down there: a Frenchman, Pierre Gilles, called Gyllius, forty years ago. He was looking for fish for the King of France. Later he was taken by the corsairs of Djerba, and they let him go, but his bag stayed. His book was printed without two sheets.',
      look: 'Ask in the market of Djerba', scene: 'On Djerba nothing is thrown away. The market has a street for old rope, and one for old nails, and at the end an old man sits under a palm and sells dates. Each handful is wrapped in paper. It is good paper, with writing on it, in Latin.',
      ways: [
        { label: 'Buy dates until the right sheet comes', skill: 'wits', dc: 12, past: 'merchant', lean: 'curious', win: 'You buy nineteen handfuls. The crew eats them and does not complain. The nineteenth has a boat on it, and pillars, and it is written on both sides.', bonus: 'margin', lose: 'You buy nineteen handfuls. The nineteenth has a boat on it, and pillars. By then the cook has used the back of it to light the stove.' },
        { label: 'Tell him whose papers they are', skill: 'tongue', speech: 'arabic', dc: 13, lean: 'kind', win: '"The Frenchman! He asked my father the names of all the fishes, and wrote down every one. My father was so proud." He goes through the whole heap with you, sheet by sheet, until it is dark.', bonus: 'margin', lose: 'You explain it, with your hands. He understands that you want to swim. In the end he gives you a sheet to dry your face on, and it is the right one. One side has come off on somebody else\'s face.' },
        { label: 'Look for the Latin with fish in it', skill: 'eyes', study: 'tongues', dc: 13, past: 'scholar', win: 'Dolphin, tunny, sturgeon, and then, in the middle of a list of fishes, "columnae": pillars. You have it in your hand before he can put a date in it.', bonus: 'margin', lose: 'You find the word for pillars, and hold the sheet up against the sun. The ink of the other side was thinner. There is only a very sticky print of a thumb.' }],
      hints: ['He was taken by corsairs. Who lives off corsairs, and is in no hurry?', 'It is the island of the Lotus-Eaters, in the corner between Tunis and Tripoli.', 'Sail close to Djerba. When the star shows, use the button at the bottom.'] },
    { kind: 'name', title: 'Whose cellar?', goal: 'Read the end of Gyllius\'s sheet, and say which door to knock at', text: 'Along the edge of the sheet, in very small letters:', verse: ['The Great Church stands with her back to me,', 'I sell what swims, and I smell no sea.', 'My floor is dry, my bucket is wet.', 'The cat sits waiting. She waits there yet.'],
      ask: 'Where in Constantinople will you knock?',
      options: [
        { label: 'The fish market on the Golden Horn', reply: 'There are forty cats there, and all of them smell the sea perfectly well. They are sitting on it.' },
        { label: 'The bath with the two domes', reply: 'Wet floors, and dry buckets. It is just the other way about.' },
        { label: 'The house behind Hagia Sophia with a cat on the step', ok: true, reply: 'It is a mile from the water, and there is a board outside: FRESH CARP. An old woman opens. You ask if you may see where she gets them. She looks at you for some time, and then at the cat, and the cat gets up and moves over.' },
        { label: 'The sea wall, beside the Water Gate', reply: 'That is where you would go ashore. But who would need a bucket there, with a hole in the floor, and the sea in front of the door?' }],
      hints: ['Somebody sells fish where there is no water. So the water must be somewhere else. Below, for example.', 'The Great Church is what the Greeks still call Hagia Sophia. It has been a mosque for a hundred years.', 'If you cannot smell the sea there, and the cat is content, you are at the right door.'] },
    { kind: 'site', title: 'The Sunken Palace', goal: 'Land at the Water Gate of Constantinople, and go down through the grandmother\'s kitchen', place: 'stablegate', site: 'sunken', hook: 'Walk up to the house with the cat', tease: 'Behind the great dome, where it smells of fish',
      text: 'She moves the table, and then the carpet, and under the carpet is a trapdoor. "My husband went down once", she says, "with a boat, in pieces. He put it together, and rowed for an hour, and came up again, and never told me what he had seen. But he never again ate anything that had a face." The boat is still tied to the bottom step.', hints: [] },
    { kind: 'report', title: 'What the lady was guarding', goal: 'Tell Dr Bewick what is under the street', building: 'library', text: 'You have looked Zeus in the face. It has taken you all the way home to find out how to begin.',
      pages: ['You tell him everything, and the carp goes cold for the second time.', '"They must have rowed him down there at night", says Dr Bewick. "With the street burning. And put her in front of the door, who had been his granddaughter\'s doorkeeper for a thousand years. They were Christians, Captain! They were not supposed to like him."', 'He shuts both books, one inside the other. "Now, a thing like that. One can write it down, or one can look after it. I have never been quite sure that it is the same."'],
      choices: [
        { label: 'Write down where he is, and how you got there', lean: 'bold', text: 'It is read in Paris, in Rome and in Leiden. Three ambassadors ask the old woman if they may see her kitchen. She has put up the price of the carp.', gain: { fame: 38, fortune: 1 } },
        { label: 'Write of the pillars and the fish, and leave him out', lean: 'kind', text: 'He writes a very fine chapter about pillars and fish. At the end he puts: "Beyond this the water is deep." A smoked carp comes from Constantinople every Christmas after that, and nobody has ever sent her your address.', gain: { fame: 20, calm: 3, morale: 14, fortune: 1 } },
        { label: 'Sell the plan of the water to the Turkey merchants', lean: 'shrewd', text: 'The Sultan\'s architect has been looking for that lake for ten years, and has complained to everybody. He pays in gold for the plan, and never asks what the crossed-out part is.', gain: { gold: 320 } }],
      hints: ['Dr Bewick is waiting in the Library. The carp is still there.', 'Sail home to London, round Finisterre.', 'Go to the Library.'] },
  ],
};
export const SEEK = { id: 'carp', find: 'sunken', field: 'relics', title: 'Fish from the Cellar', giver: 'Dr Lucian Bewick', tale: 'sunken', needs: { found: ['olympia', 'andromeda'], study: { relics: 4, globe: 3 } }, reward: { gold: 520, fame: 55, xp: ['adventure', 260] },
  text: '"I have here two books, Captain. One says that the last great god of Greece was burned in a rich man\'s house in Constantinople, eleven hundred years ago. The other says that people in the very same street fish for carp through the kitchen floor. I have put them next to each other on the desk, and now I cannot sleep."',
  hints: ['', '', ''] };

/** For data/sites.js. North is up (-z), metres, the water at 0. The pillars stand five metres apart, and the boat goes between them. */
export const SITE = {
  name: 'Under the street of Lausus', start: 'stair', enter: 'Fifty-two steps, and then the lamp shines on black water, and on a pillar, and on the pillar behind it, and on the one behind that. It is quite warm. Something large turns over in the dark, and goes back to sleep.', out: { node: 'stair', at: [2.5, 2.2, 6.4], label: 'Up to the kitchen' },
  sounds: { ring: 'ratchet', step: 'splash' },
  nodes: {
    stair: { name: 'The landing', at: [2.5, 3.1, 0.3], look: 0, tilt: -6, to: ['hole'] },
    hole: { name: 'Under the kitchen', at: [2.5, -7.5, -0.5], look: 0, to: ['stair', 'middle'] },
    middle: { name: 'In the middle of the lake', at: [2.5, -17.5, -0.5], look: 0, to: ['hole', 'chains', 'weep'] },
    chains: { name: 'The five chains', at: [2.5, -21.6, -0.5], look: 0, tilt: 8, to: ['middle'] },
    weep: { name: 'The pillar that weeps', at: [-7.5, -17.5, -0.5], look: 325, tilt: -8, to: ['middle', 'heads'] },
    heads: { name: 'The two heads', at: [-7.5, -30.6, -0.4], look: 0, tilt: -14, to: ['weep', 'door'] },
    door: { name: 'The wall behind them', at: [-7.5, -36.9, -0.4], look: 0, to: ['heads', 'chamber'] },
    chamber: { name: 'What is behind the door', at: [-7.5, -42.1, -0.4], look: 0, tilt: 4, to: ['door'] },
  },
  gates: {
    heads: { from: 'weep', until: 'water', shut: 'An iron grating hangs between these pillars and goes down into the water. Behind it, an arm\'s length down, your lamp shines on a road of flat stones. It is a very good road. It is a pity about the lake.' },
    chamber: { from: 'door', until: 'lock', shut: 'One great slab of marble, without a handle. On its left is a wheel, and on its right another. In the middle there is a square hole.' },
  },
  things: {
    grandmother: { kind: 'read', page: 'grandmother', near: ['hole'], view: { from: [2.2, 1.0, -9.6], at: [2.2, 3.4, -12.3] }, label: 'The bucket', text: 'A shaft of daylight, a rope, and a bucket. High up there is a square hole, and in it a face the size of a coin. It is the grandmother. She has thought of something.' },
    slab: { kind: 'read', page: 'chains', near: ['chains'], view: { from: [2.5, 1.75, -22.6], at: [2.5, 2.75, -25] }, label: 'The marble slab', text: 'A slab of white marble, set across between two pillars. The letters are as sharp as on the first day. Nobody has been here to rub them.' },
    falls: { kind: 'read', page: 'falls', near: ['chains'], view: { from: [4.0, 1.4, -23.2], at: [4.85, 1.45, -24.8] }, label: 'Scratches on the pillar', text: 'Somebody was not sure that he would remember the order, and has made himself a list. He was an honest man. He has put in who told him.' },
    lion: { kind: 'pulls', group: 'water', value: 3, near: ['chains'], label: 'The lion', at: [0.9, 1.35, -24.6] },
    eagle: { kind: 'pulls', group: 'water', value: 2, near: ['chains'], label: 'The eagle', at: [1.7, 1.35, -24.6] },
    sun: { kind: 'pulls', group: 'water', value: 0, near: ['chains'], label: 'The sun', at: [2.5, 1.35, -24.6] },
    lamp: { kind: 'pulls', group: 'water', value: 4, near: ['chains'], label: 'The lamp', at: [3.3, 1.35, -24.6] },
    stag: { kind: 'pulls', group: 'water', value: 1, near: ['chains'], label: 'The stag', at: [4.1, 1.35, -24.6] },
    marks: { kind: 'read', page: 'marks', near: ['weep'], view: { from: [-8.75, 1.15, -17.9], at: [-9.78, -0.95, -19.62] }, label: 'The pillar with the eyes', text: 'It is carved all over with eyes, and water runs down out of every one. In the middle a mason has cut his mark. It makes no sense at all. The water under it is as still as a looking-glass.' },
    crank: { kind: 'take', page: 'crank', near: ['heads'], view: { from: [-8.7, 0.35, -32.7], at: [-9.9, -0.2, -34.2] }, label: 'The head that stands on its head', text: 'A woman\'s face as large as a cartwheel, with snakes for hair, and a pillar standing on her chin. You do look at her. Nothing happens, except that you notice what she has between her teeth. It is a crank of bronze. You say "excuse me", and take it.', gone: 'She looks at you, the wrong way up. You have the feeling that she is relieved.' },
    sister: { kind: 'read', page: 'crank', near: ['heads'], view: { from: [-6.3, 0.35, -32.7], at: [-5.1, -0.2, -34.2] }, label: 'The head on its side', text: 'Her sister lies on one ear. She has the same snakes and the same nose. She is looking at the other one\'s mouth.' },
    row: { kind: 'dial', steps: 12, start: 8, names: ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η', 'Θ', 'Ι', 'ΙΑ', 'ΙΒ'], near: ['door'], view: { from: [-8.7, 0.95, -38.0], at: [-9.35, 0.75, -39.8] }, label: 'The wheel on the left', text: 'A wheel of bronze with twelve letters on it: one for each row of the pillars. The Greeks counted with their alphabet.' },
    place: { kind: 'dial', steps: 28, start: 10, names: ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η', 'Θ', 'Ι', 'ΙΑ', 'ΙΒ', 'ΙΓ', 'ΙΔ', 'ΙΕ', 'ΙϚ', 'ΙΖ', 'ΙΗ', 'ΙΘ', 'Κ', 'ΚΑ', 'ΚΒ', 'ΚΓ', 'ΚΔ', 'ΚΕ', 'ΚϚ', 'ΚΖ', 'ΚΗ'], near: ['door'], view: { from: [-6.3, 0.95, -38.0], at: [-5.65, 0.75, -39.8] }, label: 'The wheel on the right', text: 'Twenty-eight marks: as many as there are pillars in a row. So the two wheels together name one pillar out of three hundred and thirty-six.' },
    turn: { kind: 'lever', near: ['door'], label: 'The square hole', act: 'Turn the crank', view: { from: [-7.5, 0.95, -38.0], at: [-7.5, 0.6, -39.9] }, solve: 'lock' },
    face: { kind: 'take', page: 'face', near: ['chamber'], view: { from: [-7.5, 1.25, -42.4], at: [-7.5, 1.15, -45.2] }, label: 'The face', text: 'You lift the lamp. He is lying on a bed of old sails, with a blanket round his beard, and he is looking up at the ceiling as if it were still the sky. He is as tall as you are, and he is only a face. Nobody says anything. After a time you notice that all of you have taken your hats off.', gone: 'He goes on looking at the sky.' },
  },
  tune: [0, 1, 2], power: 'crank', answer: { row: 3, place: 22 }, marks: ['Sun', 'Stag', 'Eagle', 'Lion', 'Lamp'],
  dull: ['You think. Something drips on your head, and you lose your place.', 'You are sure that the grandmother would know. She has gone to feed the cat.', 'You think of carp.'],
  stages: [
    { id: 'water', title: 'The five chains', done: 'The third chain comes down, and does not stop. Behind the walls something large has been let go. The boat begins to sink, and so does the lake, very quietly, an inch at a time, and round the pillars there is a dark wet ring as high as your knee. Between two pillars in the west an iron grating goes down with a groan.', wrong: 'The chains run up again, all together. A few old carp look out of the water to see who it is this time.',
      hints: ['Each sign is one of the Seven Wonders. The slab says that three of them had already fallen when this was built. Which two were still standing?', 'The lion stood on the tomb at Halicarnassus, and the lamp is the Pharos. Both stood for hundreds of years more. Leave those. Now the other three, as they fell: the scratches on the pillar help.', 'An earthquake took one, the Goths took one, and a fire took the last, in this very street. You need to know whose sign is whose.'] },
    { id: 'crank', title: 'The lady of the house', done: '', hints: ['Now there is a road where there was a lake. Where does it go?', 'Behind the grating, west of the middle, two faces hold up two pillars. She was always put where there was something to look after.', 'Go to the two heads, and look at the one that stands on its head. She has something in her mouth.'] },
    { id: 'lock', title: 'One pillar out of three hundred', done: 'You turn, and it turns. Somewhere under your feet a stone rolls into its place, and the slab goes up into the wall as softly as a curtain. The air that comes out smells of cedar, and a little of smoke.',
      unwound: 'You push the slab. You push the hole. What it wants is something square, about as long as your forearm.',
      rowWrong: 'The crank goes a quarter round, and stops at the left-hand wheel. That is not the row.', placeWrong: 'The crank goes half round. The row is right. Then it stops at the right-hand wheel.',
      hints: ['Two letters on one wheel, and more on the other. Somebody has written down a pillar like that already, on the pillar itself.', 'The mark on the weeping pillar makes no sense as it stands. What did the grandmother call down to you? Go and look at it once more, but not at the stone.', 'Look at the pillar in the water. Some letters do not mind standing on their heads, and others turn into somebody else.'] },
    { id: 'face', title: 'What she was guarding', done: '', hints: ['The door is open.', 'Go in.', 'Go in through the door, and lift your lamp.'] },
  ],
};

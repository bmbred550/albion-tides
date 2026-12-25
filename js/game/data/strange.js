/**
 * The assayer in the back room of the Library, and the seven things from the seven wonders (GIFTS in seas/med-wonders.js).
 * She sees each of them as it comes. When all seven lie on her cloth, they do something. That is the door to the strange road (docs/GAME_DESIGN.md):
 * state.flags.strange is the day on which it opened, flags.strangeHow the number of the choice. Nothing comes after it yet.
 * What the seven have in common is said by her, at the end, and nowhere before.
 */
export const SEVEN = ['suncup', 'queenring', 'fallenstone', 'skyglass', 'lampeye', 'littlepeak', 'gardenseal'];
export const VANE = { id: 'vane', name: 'Tamsin Vane', role: 'Assayer to the Mint', look: { coat: 0x2f3b45, dress: 0x2f3b45, trim: 0xb9a26a, apron: 0x6a4a34, hair: 0x6b6560, hairStyle: 'bun', hatStyle: 'coif', hat: 0xe6dfce, skin: 0xe0b592 } };

export const FIRST = '"I weigh things for the Queen. I find out what they are made of, and who has been lying. Put it on the cloth, please. No, the black cloth."';
/** What she says of each. */
export const SAYS = {
  suncup: '"Good gold. Rhodes, and very old. The black thing in the bottom has no business to be there. I have put the cup in hot sand for an hour. The black thing is still cold."',
  queenring: '"The ring is only a ring. I cannot scratch the stone. I scratched the table with it, and then the floor."',
  fallenstone: '"I have had stones that fell out of the sky before. They are iron, mostly. The outside of this one is. I should not like to say what the iron was round."',
  skyglass: '"Lightning did that. It melts the sand as it goes down. But look, Captain: it goes round the black thing. Lightning does not go round."',
  lampeye: '"A lens, and a good one. Do not look at the window through it. I did. I have counted my stars again since then, from the roof, with a slate."',
  littlepeak: '"Four sides, and all four the same. I do not mean nearly. At the Mint we say \'the same\', and we mean nearly."',
  gardenseal: '"Clay, for once! Common clay, baked hard. But there is something in the middle of it that rattles, and it does not rattle when I shake it. It rattles at night."',
};
export const AGAIN = ['"Bring me another, if there is another. I am beginning to dislike this one on its own."', '"Come back when the cloth looks less empty."', '"I have moved them apart. In the morning they were not apart."', '"Dr Bewick says that I should sleep. Dr Bewick does not have to share a room with them."'];

export const OPENING = {
  title: 'Seven on a black cloth',
  pages: [
    'She has locked the door, and sent Dr Bewick out to buy a fish. The seven things lie on the black cloth.',
    '"Rhodes, Caria, Ephesus, Olympia, Alexandria, Memphis, Babylon", says Tamsin Vane. "Seven peoples, and more than two thousand years from the first to the last. Each of them took the best thing that they had, and put the same black bead in it."',
    '"I have tried it with fire, and with acid, and with a hammer that I was fond of. It is not a metal. It is not a stone. And it is the same, all seven times, to the last hair. I work at the Mint, Captain. Nobody on this earth makes anything seven times the same."',
    'She rolls the seal from Babylon over a piece of wax. A tree, a queen, and seven dots in the sky. She looks at the dots. Then she moves the seven things on the cloth, one after the other, until they lie as the dots do.',
    'Nothing happens. A cart goes by in the street.',
    'Then they turn. All seven at once, without a sound, like heads when somebody comes into a room. They have stopped, and they are all pointing out of the window, a little above the steeple.',
    'It is a clear night. You both look. There is no star in that place.',
    '"There was one yesterday", says Tamsin Vane.'],
  choices: [
    { label: 'Blow out the candle, and wait', lean: 'bold', text: 'You wait. After a time you notice that the river has stopped making a noise. Then the star is there. It is quite small, and it is in the wrong place. It is in front of the steeple.' },
    { label: 'Write down the hour and the bearing', lean: 'curious', text: 'You take the bearing, and she reads you the clock. The next night you do it again, and the next. They always point at the same thing. It is not always in the same place. On the third night the bearing is that of your ship.' },
    { label: 'Lay the cloth over them', lean: 'careful', text: 'You cover them up, and she turns the key, and neither of you says anything on the stairs. In the morning the seven lie as they lay before. The cloth is on the chair. Somebody has folded it, in a way that neither of you has ever seen.' }],
  log: 'Seven things on a black cloth have begun to point at something.',
};
export const AFTER = ['"They turned again last night. Only a little. I have written it down. When they do more than that, I shall send for you, wherever you are."', '"It is no use asking me what it is. Ask me what it is not. I have a list."', '"I have stopped locking the door. It did not seem to be the right side of the door."'];

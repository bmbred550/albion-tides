/**
 * Long quests, told in steps. A tale is taken like a sealed letter (seeks.js) and keeps a notebook.
 *   intro and pages are told, not spoken: speech carries its own quotation marks.
 *   steps[i].kind:
 *     riddle   answered with a page of the player's own Rutter (answer: ids), which is why the letter asks for that page first
 *     search   something to do at a place at sea (at: id of a sight, or lon and lat). ways: checks, as in adventures.js. It always leads on.
 *     name     answered by choosing one of several names (options)
 *     site     a place to walk through and solve (data/sites.js), reached from a landing place
 *     report   a talk in London that ends the tale (building), with a last choice
 *   every step: title, goal (for the HUD), text (what the notebook says), hints (three, from riddle to plain), page: a notebook page it gives.
 */
import { merged } from './packs.js';
export const PAGES = {
  leaf: { name: 'The burnt leaf', text: '"...and because the Kyng his men wyl come, we haue parted the Abbot his engyn. The hand that telleth the See is gone where no man goeth. Of the two thynges that make it goe, one hangs with the systers, and one went down with the musick."' },
  table: { name: 'The tide table', draw: 'table', text: 'Cut into lead, and very old. "Flod at London brigge." On the day of the new moon the flood is at three of the clock. After that there is a line for every day. The lead has melted below the third.' },
  worked: { name: 'A mason\'s note', text: 'Scratched beside the table by a second hand: "Euery daye the same steppe. He that can climb iij stairs can climb xxx."' },
  slab: { name: 'Rubbing of the slab', draw: 'slab', text: 'Five round holes in a gravestone, at three heights. Someone has worn them smooth with a finger.' },
  painting: { name: 'The painted wall', draw: 'painting', text: 'A fiddler walks down into the ground with a dog at his heel. A thin moon hangs over them. Beside it the painter has made strokes with the brush, as a man does who is counting days.' },
  prints: { name: 'Prints in the dust', draw: 'prints', text: 'A man\'s shoes and a dog\'s feet go in. Only the dog\'s feet come out.' },
  key: { name: 'The winding key', draw: 'key', text: 'Iron, as long as your arm. It was lying under his hand. He was not lost. He was going to work.' },
  ...merged('pages'),
};
export const TALES = {
  seaclock: {
    title: 'The Abbot\'s Sea-Clock', field: 'relics', person: 'bewick', find: 'seaclock', start: ['leaf'],
    intro: ['Dr Bewick shuts the door, which he has never done before. On the desk lies half a page, brown at the edges.', '"Two hundred years ago the abbot of St Albans was a blacksmith\'s son called Richard. He built a clock. It showed the sun and the moon, and it told the height of the tide at London Bridge. A machine that knew the sea!"', '"King Harry\'s men broke up the abbey in the year 1539, and everybody knows that they melted the clock. But this was in the binding of a cookery book. Read it, Captain. Read it twice."'],
    steps: [
      { kind: 'riddle', title: 'Two sisters', goal: 'Read the burnt leaf, and answer its riddle with a page of your Rutter', page: 'leaf',
        text: 'Under the writing, in another hand, there is a riddle:', verse: ['Two systers stand and look to see,', 'Their hous is gone, their fort may be;', 'The Romans dygged, the Saxons prayed,', 'The sea has taken what they made.'],
        answer: ['reculver'], ask: 'Which page of your Rutter is it?',
        right: 'Two towers, side by side, on the edge of the sea, in the middle of a Roman fort. The sailors call them the Two Sisters. You turn to your own drawing of Reculver, and there they are, looking back at you.',
        wrong: ['You hold the riddle beside the drawing. One sister, perhaps. Not two.', 'The Romans were never there. The Saxons may have been, but nobody prayed.', 'It is a very good drawing. It is not the answer.'],
        hints: ['"Look to see" is a joke. They look to sea.', 'You have drawn them already. They stand together, and sailors steer by them.', 'They are two church towers on the north shore of Kent. A Roman fort lies all round them.'] },
      { kind: 'search', title: 'What hangs with the sisters', goal: 'Sail to the Reculver Towers and look for what the monks hid there', at: 'reculver', radius: 130, page: 'table',
        text: '"One hangs with the systers." Something was hung up at Reculver, and the leaf says that the clock will not go without it.',
        look: 'Search the two towers', scene: 'One tower has a bell. The other has a rope, a beam, and no bell at all. Something flat and grey hangs in its place, turning slowly in the wind. The jackdaws have opinions about it, and so has the verger.',
        ways: [
          { label: 'Climb up and take a rubbing', skill: 'nerve', dc: 11, lean: 'bold', win: 'You hang by one arm and rub with the other. It is a sheet of lead, covered with numbers. On the back a mason has scratched a note.', bonus: 'worked', lose: 'You get your rubbing. You also get a jackdaw, all the way down. There was something on the back of the lead as well, but you were looking at the ground by then.' },
          { label: 'Work out what the numbers are', skill: 'wits', study: 'relics', dc: 11, past: 'scholar', lean: 'curious', win: 'You read it from below through the glass. It is not a list of debts. It is a list of tides. Then the wind turns the sheet, and there is more on the back.', bonus: 'worked', lose: 'For an hour you are sure that it is the price of candles. When you see that it is tides, it is too dark to read the back.' },
          { label: 'Bring the verger his dinner', skill: 'tongue', dc: 9, past: 'merchant', lean: 'kind', win: '"That old thing? My grandfather was paid to keep it, and never to ask." He lowers it on the rope so that you can copy both sides.', bonus: 'worked', lose: 'He eats the dinner and lowers the sheet by exactly half. You copy that half.' }],
        hints: ['Go back to the page that you answered with.', 'It is an easy sail: down the Thames, and along the north shore of Kent.', 'Come close to the towers. When the star shows over them, use the button at the bottom.'] },
      { kind: 'name', title: 'The tower that prays and the tower that watches', goal: 'Read the edge of the lead sheet, and name the harbour', text: 'Round the edge of the lead sheet, very small, runs a second riddle:', verse: ['Two towers on one church I see,', 'The great for God, the small for me.', 'The great one rings, the small one burns.', 'Land there, and walk as the river turns.'],
        ask: 'Where will you land?',
        options: [
          { label: 'Pegwell Bay', reply: 'There is a church at Pegwell. It has half a tower, and cows.' },
          { label: 'Cuckmere Haven', reply: 'The river certainly turns there. It does nothing else. But there is no church in sight of the sea.' },
          { label: 'Blakeney', ok: true, reply: 'The church at Blakeney has a great tower at one end and a thin little one at the other, and nobody inland can see why. Every pilot in Norfolk can. They light a lamp in the small one. And three miles inland, up a small river, lie the ruins of Binham Priory, which was a daughter of St Albans.' },
          { label: 'Robin Hood\'s Bay', reply: 'You have seen the church there. It hides behind the hill, and the people prefer it that way.' }],
        hints: ['A small tower that burns, and is not on fire, is a lamp for ships.', 'Look north of the Thames. The monks would have sent it to one of their own houses, and St Albans had one in Norfolk.', 'It is a harbour on the north coast of Norfolk, with a long spit of shingle and a great many seals.'] },
      { kind: 'site', title: 'Under Binham Priory', goal: 'Land at Blakeney Point and walk inland to Binham Priory', place: 'blakeney', site: 'binham', hook: 'Walk inland to the priory', tease: 'Up the little river, to the ruins',
        text: 'The king\'s men took the lead from the roof and left the rest. The people of Binham say that there is a tunnel under it, and that a fiddler once went down it with his dog, playing, so that they could follow the sound from above. Then the sound stopped.', hints: [] },
      { kind: 'report', title: 'Who should know?', goal: 'Tell Dr Bewick what you have found', building: 'library', text: 'The clock is going. You can hear it now, if you are quiet. Somebody ought to be told. The question is who.',
        pages: ['You tell it from the beginning. He does not interrupt, which has never happened before.', 'When you come to the fiddler he takes off his spectacles. "He went down to wind it", he says at last. "Every week. And played, so that they should not worry."', '"Well. It is your discovery, Captain. How shall I write it down?"'],
        choices: [
          { label: 'Write that it was the monks\' work, and all of it', lean: 'curious', text: 'He writes for three hours. The wheels, the tides, the abbot who was a blacksmith\'s son. It will be read in Paris. The king\'s men are not going to like page nine.', gain: { fame: 30, fortune: 1 } },
          { label: 'Write the fiddler\'s name first', lean: 'kind', text: 'Nobody remembers his name. So you go back to Binham and ask at every door, and a very old woman tells you. It is on the first line now. The dog\'s is on the second.', gain: { fame: 14, morale: 15, calm: 3, fortune: 1 } },
          { label: 'Write nothing. Sell the tides to the pilots', lean: 'shrewd', text: 'Trinity House pays in gold, and asks no questions. By the end of the week every pilot on the river knows the hour of the flood, and thinks that he worked it out himself.', gain: { gold: 220 } }],
        hints: ['Dr Bewick is waiting in the Library, and pretending not to.', 'Sail home to London.', 'Go to the Library.'] },
    ],
  },
  ...merged('tales'),
};

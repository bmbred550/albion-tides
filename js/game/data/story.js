/**
 * Main story: "The Albion Rutter". A rutter is a pilot's book of coasts and soundings.
 * Each step ends when `done(event, payload, state)` returns true, or at once if check(state) holds.
 * scene: talk shown when the step's building is entered ({ who, pages, button }).
 * sight: the step ends with this discovery. Known sights have an exact mark, the others a search area.
 * after.early: the pages used when the player had done it before being asked.
 */
import { VILLAINS } from './seas.js';
const V = (id) => ({ lon: VILLAINS[id].at[0], lat: VILLAINS[id].at[1] });

export const LETTER = {
  title: 'A Letter and a Debt',
  text: [
    'Dear {name}. If you are reading this, I am drowned, or late, and I am never late.',
    'I leave you the {ship}, and a small debt of five hundred crowns. Finish my book of the coasts. See Pettigrew at the harbour.',
    'Your loving uncle, Barnaby Thorne',
  ],
};
export const STORY = [
  { id: 'letter', title: 'A Letter and a Debt', text: 'Speak to Wat Pettigrew at the harbour', building: 'harbour',
    scene: { who: 'pettigrew', button: 'Show me the ship', pages: [
      'Barnaby\'s kin? You have his chin. I am sorry. The ship is stocked, manned, and only slightly damp.',
      'The guild pays for true drawings of the coast. Start with the White Cliffs of Dover. Even your uncle found those.'] },
    done: (e, p) => e === 'scene' && p === 'pettigrew', reward: { gold: 30, know: ['reculver', 'dover', 'tilbury'] } },
  { id: 'cast', title: 'Casting Off', text: 'Set sail from the harbour', building: 'harbour',
    done: (e) => e === 'depart' },
  { id: 'cliffs', title: 'The White Cliffs', text: 'Sail round Kent and put your spyglass on the White Cliffs of Dover', sight: 'dover',
    done: (e, p, s) => !!s.discoveries.dover, check: (s) => !!s.discoveries.dover, reward: { xp: ['adventure', 20], fame: 5 } },
  { id: 'guild', title: 'The Lady of the Guild', text: 'Show your drawing to Dame Philippa Quill at the Adventurers\' Guild', building: 'adventurers',
    scene: { who: 'quill', button: 'I will finish his book', pages: [
      'That is Dover to the life. Barnaby\'s book, the Albion Rutter, was to show every mark on our coasts. It is lost with him.',
      'Make it again, and I shall pay for every page. And learn to trade. An explorer without money is only lost.'] },
    done: (e, p) => e === 'scene' && p === 'quill', reward: { gold: 60 } },
  { id: 'trade', title: 'An Honest Living', text: 'Hail a merchant ship, buy her goods and sell 120 crowns\' worth in London', building: 'market', seaText: 'Hail a merchant and buy goods to sell in London', target: { lon: 1.42, lat: 51.55 },
    progress: (s) => `${Math.min(120, Math.floor(s.flags.seaSales || 0))} / 120 crowns`,
    done: (e, p, s) => (s.flags.seaSales || 0) >= 120, check: (s) => (s.flags.seaSales || 0) >= 120, reward: { gold: 60, xp: ['trade', 40] } },
  { id: 'tavern', title: 'The Mermaid\'s Elbow', text: 'Ask Meg Harrow for news at the tavern', building: 'tavern',
    scene: { who: 'meg', button: 'Then Pike and I should talk', pages: [
      'Barnaby, drowned? He could not drown in a tun of malmsey. I know because he tried it here.',
      'Listen. A gap-toothed brute called Pike paid me last week with a page of chart. Barnaby\'s hand. He cruises off Essex in the Second Helping: two guns a side and no manners. Get that page.'] },
    done: (e, p) => e === 'scene' && p === 'meg', reward: { gold: 40 } },
  { id: 'pike', title: 'Gap-Tooth Pike', text: 'Find Pike\'s ship, the Second Helping, off Essex and beat him', target: V('pike'), villain: 'pike',
    done: (e, p) => e === 'win' && p.villain === 'pike', check: (s) => !!s.flags.beat_pike, reward: { xp: ['battle', 40], fame: 15, areas: ['halcyon', 'needles'] },
    after: { title: 'The stolen page', pages: ['Pike hands over the page and a fair number of his teeth. "Take it! Everybody who owns it gets shouted at."', 'It shows Lyme Bay, west of Portland, and the words: "Here lies the Halcyon. Left her in good order. B.T." The cross that marks the spot is under a gravy stain.'],
      } },
  { id: 'wreck', title: 'A Tidy Wreck', text: 'Search Lyme Bay for the wreck of the Halcyon', sight: 'halcyon',
    done: (e, p, s) => !!s.discoveries.halcyon, check: (s) => !!s.discoveries.halcyon, reward: { gold: 150, fame: 20, xp: ['adventure', 60] },
    after: { title: 'The sea chest', pages: ['In the captain\'s cabin sits a dry sea chest: one hundred and fifty crowns, a ham, and a letter for the Queen\'s secretary.', '"If I am taken, it is by the Magpie. She means to sell my Rutter to Spain, and then their fleet may land where it likes. Take this to Sir Edmund Lacey at the palace. Do not eat the ham."'] } },
  { id: 'audience', title: 'An Audience', text: 'Take Barnaby\'s letter to Sir Edmund Lacey at the palace', building: 'palace',
    scene: { who: 'lacey', button: 'For the Queen, then', pages: [
      'You smell of ham, Captain. Never mind. I have been afraid of this letter since Christmas.',
      'Spain has a hundred and thirty ships and no idea of our shoals. Your uncle\'s book would give them eyes. We have beacons to warn us, and half are being used to dry washing.',
      'Go to the Lizard, where the first one stands, and see that it is manned. Take a ship that can bear western seas.'] },
    done: (e, p) => e === 'scene' && p === 'lacey', reward: { gold: 200, areas: ['lizard'] } },
  { id: 'beacon', title: 'The First Beacon', text: 'Sail west down the Channel and find the Lizard', sight: 'lizard',
    done: (e, p, s) => !!s.discoveries.lizard, check: (s) => !!s.discoveries.lizard, reward: { gold: 150, fame: 40, xp: ['adventure', 100] },
    after: { title: 'The beacon keeper', pages: ['The keeper rows out in a fury. Nobody has dried washing on this beacon, he says, since Tuesday.', 'He has news too. A black ship with white sails went up the Channel by night, and somebody aboard was singing loudly about soup. That is a Thorne family song. It is the only one.'],
      early: ['"The Lizard?" says Sir Edmund. "You have been there already?" You show him the drawing, with the beacon, the keeper and the washing.', '"Then I can give you the keeper\'s news today. A black ship with white sails went up the Channel by night, and somebody aboard was singing loudly about soup." That is a Thorne family song. It is the only one.'] } },
  { id: 'magpie', title: 'The Magpie', text: 'Bring the Gilded Lie to battle west of the Isle of Wight. She has ten guns: go in an Armed Barque, or something as strong', target: V('magpie'), villain: 'magpie',
    done: (e, p) => e === 'win' && p.villain === 'magpie', check: (s) => !!s.flags.beat_magpie, reward: { gold: 500, fame: 100, xp: ['battle', 160] },
    after: { title: 'Two prisoners', pages: ['The Magpie gives up her sword with a bow. "It was only business. And your uncle\'s soup. In the end I would have paid somebody to take him."', 'Barnaby Thorne climbs out of the galley, thinner, sunburnt, and complaining of food that he had cooked. The Albion Rutter is under his arm. He has corrected the spelling.', '"You found my ship! You did not eat the ham? Good. Take me to Lacey."'] } },
  { id: 'home', title: 'The Albion Rutter', text: 'Bring the Rutter to Sir Edmund at the palace', building: 'palace',
    scene: { who: 'lacey', button: 'There are blank pages yet', pages: (s) => [
      'So this is the book, and this is the uncle. Which of them is dripping on my carpet?',
      s.bank.debt > 0 ? 'Her Majesty has paid your uncle\'s debt to Master Crale, who wept. You have a purse, and the thanks of the realm.'
        : 'Her Majesty meant to pay your uncle\'s debt. I hear that you have paid it yourself, which upset the clerks. She sends you the five hundred, a purse, and the thanks of the realm.',
      'This summer the beacons will burn, Captain, and we shall be ready. That is your doing. Now, I see blank pages in this Rutter. Who is going to fill them?'] },
    done: (e, p) => e === 'scene' && p === 'lacey', reward: { gold: 800, fame: 120, ending: true } },
];
/** sights: those of the seas of England. Finds from over the ocean do not count towards the Rutter. */
export const FREE_PLAY = (s, sights) => {
  const n = sights.filter((x) => s.discoveries[x.id]).length, total = sights.length;
  return n < total ? { text: `${n} of ${total} sights drawn. Choose where to go next in your journal`, target: null, building: null }
    : { text: 'The Albion Rutter is complete. The sea is yours', target: null, building: null };
};

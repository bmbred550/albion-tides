/**
 * Main story: "The Albion Rutter". A rutter is a pilot's book of coasts and soundings.
 * Each step ends when `done(event, payload, state)` returns true.
 * scene: talk panel shown when the step's building is entered ({ who, pages, button }).
 */
import { VILLAINS } from './seas.js';
import { SIGHTS } from './sights.js';
const sight = (id) => SIGHTS.find((s) => s.id === id);
const at = (id) => ({ lon: sight(id).lon, lat: sight(id).lat });
const V = (id) => ({ lon: VILLAINS[id].at[0], lat: VILLAINS[id].at[1] });

export const LETTER = {
  title: 'A Letter and a Debt',
  text: [
    'London, the spring of 1588.',
    'My dear {name}. If you are reading this then I am drowned, or late, and you know that I am never late. I leave you my ship the {ship}, my good wishes, and a small matter of five hundred crowns owed to Jasper Crale.',
    'I was making a book, the Albion Rutter: every cliff, shoal and landing in England, drawn true. People have begun to follow me about on account of it. See Wat Pettigrew at the harbour. He is honest, or at any rate consistent.',
    'Your loving uncle, Barnaby Thorne',
  ],
};
export const STORY = [
  { id: 'letter', title: 'A Letter and a Debt', text: 'Speak to Wat Pettigrew at the harbour', building: 'harbour',
    scene: { who: 'pettigrew', button: 'Go to the Adventurers\' Guild', pages: [
      'So you are Barnaby\'s kin. You have his chin. I am sorry about that, and about the drowning.',
      'She is moored below: four small guns, eight hands and a smell. Barnaby loved her. He also paid me to keep her afloat, which I took for a better sign.',
      'He had friends at the Adventurers\' Guild. Ask for Dame Philippa Quill, and wipe your feet.'] },
    done: (e, p) => e === 'scene' && p === 'pettigrew', reward: { gold: 30 } },
  { id: 'guild', title: 'The Lady of the Guild', text: 'Visit the Adventurers\' Guild', building: 'adventurers',
    scene: { who: 'quill', button: 'I will find them', pages: [
      'Barnaby Thorne was the worst dancer and the best chart-maker in England. His Rutter was to show every mark on our coasts. Now he is gone, and so is the book.',
      'I want it made again. Begin with something nobody can miss. Sail out of the Thames, turn south round Kent, and put a spyglass on the White Cliffs of Dover.',
      'Two old towers at Reculver stand on your way. If you should happen to spy those also, I should happen to pay for them.'] },
    done: (e, p) => e === 'scene' && p === 'quill', reward: { gold: 40, know: ['reculver', 'dover', 'tilbury'] } },
  { id: 'cast', title: 'Casting Off', text: 'Take on food and water, then set sail from the harbour', building: 'harbour',
    done: (e) => e === 'depart' },
  { id: 'cliffs', title: 'The White Cliffs', text: 'Spy the White Cliffs of Dover with your spyglass', target: at('dover'),
    done: (e, p, s) => !!s.discoveries.dover, check: (s) => !!s.discoveries.dover, reward: { xp: ['adventure', 20], fame: 5 },
    after: { letter: true, title: 'A gull with a message', pages: ['The gull is stuffed and was hidden in the ship\'s bread bin. There is a note in its beak, in your uncle\'s hand.', '"Well spied! The first page of the Rutter is yours. Now learn to pay for the second. Hail a merchant ship, buy what she has too much of, and sell it in London. Fenn at the Merchants\' Guild will tell you that he taught me this. It was the other way about."'] } },
  { id: 'trade', title: 'An Honest Living', text: 'Hail a ship at sea, buy her goods and sell 120 crowns\' worth in the London market', building: 'market', seaText: 'Hail a merchant and buy goods to sell in London', target: { lon: 1.42, lat: 51.55 },
    progress: (s) => `${Math.min(120, Math.floor(s.flags.seaSales || 0))} / 120 crowns`,
    done: (e, p, s) => (s.flags.seaSales || 0) >= 120, check: (s) => (s.flags.seaSales || 0) >= 120, reward: { gold: 60, xp: ['trade', 40] } },
  { id: 'tavern', title: 'The Mermaid\'s Elbow', text: 'Ask Meg Harrow for news at the tavern', building: 'tavern',
    scene: { who: 'meg', button: 'Then Pike and I should talk', pages: [
      'Barnaby drowned? Barnaby could not drown in a tun of malmsey. I know because he tried it here.',
      'Now listen. There is a gap-toothed brute called Pike who drinks here when he has robbed somebody. Last week he paid with a page of sea-chart. Barnaby\'s hand, as plain as day.',
      'He cruises off the Essex shore in a tub called the Second Helping. Two guns a side and no manners. Mend your ship, mind his broadside, and get that page.'] },
    done: (e, p) => e === 'scene' && p === 'meg', reward: { gold: 40 } },
  { id: 'pike', title: 'Gap-Tooth Pike', text: 'Find Pike\'s ship, the Second Helping, off Essex and beat him', target: V('pike'), villain: 'pike',
    done: (e, p) => e === 'win' && p.villain === 'pike', check: (s) => !!s.flags.beat_pike, reward: { xp: ['battle', 40], fame: 15, know: ['halcyon', 'needles', 'harry'] },
    after: { letter: true, title: 'The stolen page', pages: ['Pike hands over the page and a fair number of his teeth. "Take it! It is cursed. Everybody who owns it gets shouted at."', 'The page shows Lyme Bay, west of Portland, with a small cross and the words: "Here lies the Halcyon. Left her in good order. B.T." A drowned man does not generally write that down.'] } },
  { id: 'wreck', title: 'A Tidy Wreck', text: 'Find the wreck of the Halcyon in Lyme Bay', target: at('halcyon'),
    done: (e, p, s) => !!s.discoveries.halcyon, check: (s) => !!s.discoveries.halcyon, reward: { gold: 150, fame: 20, xp: ['adventure', 60] },
    after: { letter: true, title: 'The sea chest', pages: ['In the captain\'s cabin sits a dry sea chest. Inside are one hundred and fifty crowns, a ham, and a letter addressed to the Queen\'s secretary.', '"If I am taken, it is by the Magpie. She means to sell my Rutter to Spain. With it, their fleet may land where it likes. Take this to Sir Edmund Lacey at the palace. Do not eat the ham."'] } },
  { id: 'audience', title: 'An Audience', text: 'Take Barnaby\'s letter to Sir Edmund Lacey at the palace', building: 'palace',
    scene: { who: 'lacey', button: 'For the Queen, then', pages: [
      'You smell of ham, Captain. Never mind. This is the letter that I have been afraid of since Christmas.',
      'Spain has a hundred and thirty ships and no idea of our shoals. The Albion Rutter would give them eyes. We have a chain of beacons to warn us instead, and I am told that half are being used to dry washing.',
      'Go down the Channel to the Lizard, where the first beacon stands. See that it is manned. A good pilot could bring you home afterwards. Come and tell me what you find.'] },
    done: (e, p) => e === 'scene' && p === 'lacey', reward: { gold: 200, know: ['lizard', 'eddystone', 'catherine'] } },
  { id: 'beacon', title: 'The First Beacon', text: 'Sail west down the Channel and spy the Lizard', target: at('lizard'),
    done: (e, p, s) => !!s.discoveries.lizard, check: (s) => !!s.discoveries.lizard, reward: { gold: 150, fame: 40, xp: ['adventure', 100] },
    after: { letter: true, title: 'The beacon keeper', pages: ['The keeper rows out in a fury. Nobody has dried washing on this beacon, he says, since Tuesday.', 'He has news too. A black ship with white sails went up the Channel by night, and somebody aboard her was singing loudly about soup. That is a Thorne family song. It is the only one.'] } },
  { id: 'magpie', title: 'The Magpie', text: 'Bring the Gilded Lie to battle west of the Isle of Wight. Go with a strong hull', target: V('magpie'), villain: 'magpie',
    done: (e, p) => e === 'win' && p.villain === 'magpie', check: (s) => !!s.flags.beat_magpie, reward: { gold: 500, fame: 100, xp: ['battle', 160] },
    after: { letter: true, title: 'Two prisoners', pages: ['The Magpie gives up her sword with a bow. "It was only business," she says. "And your uncle\'s soup. In the end I would have paid somebody to take him."', 'Barnaby Thorne climbs out of the galley, thinner, sunburnt and complaining of the food, which it turns out he had cooked. The Albion Rutter is under his arm. He has corrected the spelling.', '"You found my ship! You did not eat the ham? Good. Take me to Lacey."'] } },
  { id: 'home', title: 'The Albion Rutter', text: 'Bring the Rutter to Sir Edmund at the palace', building: 'palace',
    scene: { who: 'lacey', button: 'There are blank pages yet', pages: [
      'So this is the book. And this is the uncle. Which of them is dripping on my carpet?',
      'Her Majesty has paid your uncle\'s debt to Master Crale, who wept. You have a purse, the thanks of the realm, and leave to call yourself whatever the clerks have written here.',
      'In July the beacon on the Lizard will burn, Captain, and every beacon after it, and we shall be ready. That is your doing. Now, I see blank pages in this Rutter. Who is going to fill them?'] },
    done: (e, p) => e === 'scene' && p === 'lacey', reward: { gold: 800, fame: 120, ending: true } },
];
export const FREE_PLAY = (s, total) => {
  const n = Object.keys(s.discoveries).length;
  return n < total ? { text: `Fill the Albion Rutter: ${n} of ${total} sights drawn`, target: null, building: null }
    : { text: 'The Albion Rutter is complete. The sea is yours', target: null, building: null };
};

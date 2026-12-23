/** Handcrafted commissions. They appear once each when `if` allows. {guild, career, type, ...} */
export const SPECIALS = [
  { key: 'towers', guild: 'adventurers', type: 'find', sight: 'reculver', title: 'Two Towers', giver: 'The Trinity masters', text: 'Our youngest pilot swears that Reculver has two towers. Our oldest swears that it has one and that he was drunk. Settle it.', gold: 70 },
  { key: 'oysters', guild: 'merchants', type: 'deliver', good: 'oysters', qty: 6, title: 'A Bishop\'s Supper', giver: 'The Bishop\'s cook', text: 'Six barrels of oysters, and quickly. The Bishop has invited another bishop, and it has become competitive.', gold: 170 },
  { key: 'crabbe', guild: 'admiralty', type: 'hunt', villain: 'crabbe', title: 'The Unpaid Bill', giver: 'Captain Holloway', text: 'Lazarus Crabbe robs fishing boats and then complains about the fish. Stop him.', gold: 120 },
  { key: 'bells', guild: 'merchants', type: 'deliver', good: 'tin', qty: 10, title: 'Bells for St Paul\'s', giver: 'Reverend Tull', text: 'The great bell is cracked and now says "clonk". Ten ingots of Cornish tin would restore its dignity.', gold: 760, lvl: 2 },
  { key: 'light', guild: 'adventurers', type: 'find', sight: 'catherine', title: 'The Penitent\'s Lighthouse', giver: 'Dr Bewick', text: 'A man once stole a cargo of holy wine and had to build a lighthouse for it. I should like a drawing. It is a comfort to those of us with library fines.', gold: 190, lvl: 2 },
  { key: 'merman', guild: 'adventurers', type: 'find', sight: 'orford', title: 'The Merman of Orford', giver: 'Kit Merriweather', text: 'We are staging the Merman of Orford and I must know the height of the castle he escaped from. And of the merman, if he is in.', gold: 120 },
  { key: 'tansy', guild: 'admiralty', type: 'hunt', villain: 'tansy', title: 'Asking Nicely', giver: 'Captain Holloway', text: 'Sweet Tansy Rook asks nicely, once, and then uses six guns. The Norwich wool men are weary of it.', gold: 320, lvl: 2 },
  { key: 'duval', guild: 'admiralty', type: 'hunt', villain: 'duval', title: 'The Black Cockerel', giver: 'Captain Holloway', text: 'Hercule Duval has insulted the sails of eleven English ships and taken nine of them. Restore our pride.', gold: 350, lvl: 3 },
  { key: 'gannet', guild: 'adventurers', type: 'find', sight: 'bass', title: 'White Rock, White Birds', giver: 'Dame Philippa Quill', text: 'I am told that the Bass Rock is white as snow in June. I am also told why. Confirm the first and spare me the second.', gold: 520, lvl: 5 },
  { key: 'finn', guild: 'adventurers', type: 'find', sight: 'giants', title: 'A Road for Giants', giver: 'Griet van der Zee', text: 'An Irish weaver told me about a road of six-sided stones that walks into the sea. I bet him a bolt of cloth that it does not exist.', gold: 600, lvl: 6 },
  { key: 'dogfish', guild: 'merchants', type: 'fish', count: 12, title: 'Friday\'s Problem', giver: 'Goody Nell Sparrow', text: 'It is Friday every week, my love, and London never sees it coming. Land me twelve barrels from any fishing ground.', gold: 190 },
  { key: 'wolf', guild: 'admiralty', type: 'hunt', villain: 'wolf', title: 'The Wolf of Man', giver: 'Captain Holloway', text: 'He calls himself a wolf and charges a toll on the Irish Sea. Explain to him that wolves are extinct in England.', gold: 720, lvl: 5 },
  { key: 'dai', guild: 'admiralty', type: 'hunt', villain: 'morgan', title: 'Two Bells', giver: 'Captain Holloway', text: 'Dai Two-Bells rings once to say hello and once to say goodbye. Bristol would like the bells back.', gold: 680, lvl: 5 },
  { key: 'sorley', guild: 'admiralty', type: 'hunt', villain: 'sorley', title: 'Hangman\'s Holiday', giver: 'Captain Holloway', text: 'Black Sorley is the worst of them. Take a proper ship, a full crew and somebody who can write a will.', gold: 1500, lvl: 8 },
  { key: 'tournew', guild: 'merchants', type: 'deliver', good: 'lace', qty: 8, title: 'The Masque Collar', giver: 'Étienne Marchand', text: 'Eight cases of Brabant lace for a single masque. The gentleman will not be able to see his feet, but his feet are not the point.', gold: 1650, lvl: 5 },
];
/** Places for survey work, by region. */
export const SURVEYS = {
  estuary: [['the Kentish Flats', 1.15, 51.46], ['the Gunfleet', 1.4, 51.72], ['Harwich Roads', 1.36, 51.9], ['the North Foreland', 1.52, 51.38]],
  dover: [['the South Foreland', 1.5, 51.1], ['Dungeness', 1.02, 50.87], ['Hastings Roads', 0.62, 50.8], ['the Varne', 1.35, 50.95]],
  northsea: [['Yarmouth Roads', 1.82, 52.6], ['Cromer', 1.32, 53.0], ['the Wash mouth', 0.4, 53.08], ['Spurn Head', 0.25, 53.55], ['Scarborough Bay', -0.3, 54.27]],
  channel: [['Selsey Bill', -0.78, 50.66], ['St Alban\'s Head', -2.05, 50.53], ['Start Point', -3.6, 50.15], ['Berry Head', -3.4, 50.4]],
  west: [['the Dodman', -4.8, 50.16], ['Rame Head', -4.22, 50.27], ['Cape Cornwall', -5.8, 50.15], ['the Manacles', -5.0, 50.03]],
  bristol: [['Hartland Point', -4.62, 51.05], ['Trevose Head', -5.12, 50.58], ['St Govan\'s Head', -4.95, 51.55], ['the Foreland of Devon', -3.8, 51.3]],
  irish: [['Bardsey', -4.9, 52.75], ['the Skerries', -4.7, 53.47], ['the Calf of Man', -4.95, 54.0], ['St Bees Head', -3.75, 54.5]],
  north: [['the Tyne bar', -1.25, 55.02], ['Coquet Island', -1.45, 55.33], ['St Abb\'s Head', -2.05, 55.95]],
};
export const RESCUES = [
  { who: 'a fishing crew', text: 'The Sprat has not come home. Her owner wants the crew back, and the boat if convenient.', scene: 'Four men and a dog are sitting on an upturned hull, singing. They stop when they see you, out of embarrassment.' },
  { who: 'a cartographer', text: 'A mapmaker set out in a rowing boat to "check something". That was nine days ago.', scene: 'The mapmaker is adrift, sunburnt and delighted. "It is wider than I drew it," they say. "All of it."' },
  { who: 'a runaway bride', text: 'A bride left by the window and took a skiff. Her father wants her found. Her aunt wants her found first, and pays better.', scene: 'She has caught three mackerel and named the skiff. She will come to London if nobody mentions Gerald.' },
  { who: 'a company of players', text: 'A company bound for Norwich took the wrong tide. They have the costumes with them, so look for kings.', scene: 'Two kings, a ghost and a bear are waving from a drifting barge. The bear is the one who thanks you.' },
];

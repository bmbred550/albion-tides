/**
 * The plain words for the houses on a town map. Every town uses the same ones, so that a pub is a "Pub" in London and in Venice.
 * The house keeps its own name everywhere else: on its sign, at its door and in the talk.
 * A sign is [own name, colour, icon, word?]. word: a key of WORDS. Without one, the icon decides.
 */
export const WORDS = {
  dock: 'Dock', market: 'Market', pub: 'Pub', church: 'Church', mosque: 'Mosque', library: 'Library', shipyard: 'Shipyard', palace: 'Palace', bank: 'Bank', tailor: 'Tailor', pharmacy: 'Pharmacy',
  adventurers: "Adventurers' Guild", merchants: "Merchants' Guild", navy: 'Navy Office', school: 'School', castle: 'Castle', fortress: 'Fortress', governor: 'Governor', embassy: 'Embassy', office: 'Office', prison: 'Prison',
  ferry: 'Ferry', bath: 'Bath', observatory: 'Observatory', monument: 'Monument', ruins: 'Ruins', divers: 'Divers', scholar: 'Scholar', captain: 'Captain', farm: 'Farm', smith: 'Blacksmith', maps: 'Map Shop', glass: 'Glass Shop', jeweller: 'Jeweller',
  well: 'Well', monastery: 'Monastery', hospital: 'Hospital', townhall: 'Town Hall', drums: 'Drum Maker', longhouse: 'Longhouse', storyteller: 'Storyteller', yard: 'Stables', temple: 'Temple', theatre: 'Theatre', craft: 'Workshop', store: 'Storehouse', court: 'Court', notary: 'Notary', garden: 'Garden', tattooer: 'Tattooer', wreck: 'Wreck', cliff: 'Cliff',
};
/** The word for a sign without a word of its own, by its icon. */
export const BY_ICON = { harbour: 'dock', market: 'market', merchants: 'market', tavern: 'pub', church: 'church', crescent: 'mosque', library: 'library', shipyard: 'shipyard', palace: 'palace', bank: 'bank', tailor: 'tailor', mortar: 'pharmacy', adventurers: 'adventurers', admiralty: 'navy' };
export const placeWord = ([own, , icon, word], id) => WORDS[word] || WORDS[BY_ICON[icon || id]] || own;
/** In the middle of a sentence: "the pub". */
export const thePlace = (word) => `the ${word.toLowerCase()}`;

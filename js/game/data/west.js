/**
 * The New World: what a captain needs before heading west, the two ways across, the way home, and what may happen on them.
 * The rules are in ../west.js. The ocean itself is not on any chart: it is told, one page of the journal for each leg.
 *
 * READY   what the ship and the captain must have, in the language of G.meets, and two things more: `sea` (how rough a sea she stands) and `days` of food and water
 * HORN    the relic that makes it easier. Nobody needs it. It gives `plus` on every roll of the crossing, and one more when its page is
 *         fully understood; it opens the northern way; and it takes `ease` off every loss of morale.
 * ROUTES  legs in order: { id, title, days, text, at: [lon, lat] on the map of the ocean, scenes: how many things happen, pool,
 *         back: true while the ship can still turn round, stop: a landing that is offered, find: a page that is discovered, land: the last leg }
 * SCENES  { id, pool, icon, title, text, choices }. A choice: { label, hint, skill, study, speech, dc, past, mate, lean, needs, hurt, cause, win, lose } with
 *         win and lose as { text, gain } (gain as in G.applyGain), or `out` instead of a roll. Losses are for an average ship.
 */
import * as SOUTHWARD from './south.js';
import * as EASTWARD from './east.js';
import * as ISTHMUS from './isthmus.js';
import * as PACIFIC from './pacific.js';
import * as ANTARCTIC from './antarctic.js';

export const OPENS = { found: ['landsend', 'scilly'] };                 // these two pages open the chapter
export const READY = { found: ['landsend', 'scilly', 'mount'], count: 12, study: { globe: 4 }, tool: ['staff'], sea: 3, days: 40 };
export const HORN = { id: 'horn', plus: 1, more: 1, ease: 0.85 };
/** Where the ocean begins and ends on the two charts, how near one has to be, and where the ship appears. */
export const GATE = { out: { lon: -10.7, lat: 49.7, r: 320 }, home: { lon: -54.5, lat: 22.5, r: 420 }, banks: { lon: -46.6, lat: 46.4, r: 380 }, brazil: { lon: -35.6, lat: -15.4, r: 330 }, vinland: { lon: -55.25, lat: 51.85, heading: 1.9 }, land: { lon: -61.05, lat: 15.95, heading: -1.2 }, back: { lon: -6.6, lat: 49.72, heading: 1.4 } };

export const CHAPTER = {
  title: 'The last blank page',
  link: 'You have drawn Land\'s End, and the Isles of Scilly beyond it. The next page in the Rutter has a line down the left side in Barnaby\'s hand, and past it nothing at all. No, not nothing. Very small, in pencil: "It goes on. Fishermen from Bristol know, and will not say. Somebody will have to go."',
  goal: 'Sail to the North Atlantic Ocean, the blue mark at the western edge of the chart, and cross from there',
};

const SOUTH = [
  { id: 'biscay', title: 'Down across the Bay', days: 9, at: [-13, 40], scenes: 1, pool: ['weather', 'ship'], back: true, text: 'Scilly goes down behind you like a row of teeth in a glass. You steer south, because everybody who has ever been there says the same thing: go south until the butter melts, and then turn right.' },
  { id: 'canaries', title: 'The Fortunate Isles', days: 2, at: [-17.3, 28.1], scenes: 0, pool: [], back: true, stop: 'gomera', text: 'A mountain stands in the sky with no island under it. By noon the island arrives. These are the Canaries, and they belong to the King of Spain, who is not fond of you this year. Behind them there is no more land for two thousand miles.' },
  { id: 'trades', title: 'The wind that never stops', days: 14, at: [-36, 19], scenes: 2, pool: ['calm', 'ship', 'sky'], text: 'The butter has melted. The wind comes round behind you, warm and steady, and it does not change for a week. Nobody touches a rope. The crew are delighted, until one of them asks how a ship gets home against a wind like that.' },
  { id: 'gulfweed', title: 'Fields in the sea', days: 11, at: [-50, 16.5], scenes: 2, pool: ['sky', 'mood', 'calm'], text: 'Yellow weed lies on the water in long rows, as if somebody had been mowing. There are crabs in it, with opinions. Fish with wings land on the deck and are eaten before they can explain. The sun goes over the mast, and there is no shade on either side.' },
  { id: 'landfall', title: 'The latitude of Dominica', days: 4, at: [-59, 15.8], scenes: 0, pool: [], land: true, text: 'You have run down your latitude. If the sums are right there is an island in front of you, high and green, with a cloud on it. If they are wrong there is a reef, or another week of water that you do not have.' },
];
const NORTH = [
  { id: 'faroe', title: 'The islands of sheep', days: 6, at: [-7, 62], scenes: 1, pool: ['cold', 'ship'], back: true, text: 'You go north, not south. There are marks cut round the horn, one for each day, and a star for each mark. On the fifth evening you blow it into the fog, and wait, and a cliff answers. The Danes who live here come down to look at you. Then they look at the horn, and take their hats off.' },
  { id: 'iceland', title: 'Smoke on the snow', days: 6, at: [-22, 63.6], scenes: 0, pool: [], back: true, stop: 'iceland', text: 'A white mountain with a smoking top. Bristol men come here every summer for cod, and have told nobody, except all the other Bristol men.' },
  { id: 'greenland', title: 'The Cape of Farewells', days: 8, at: [-43, 59.4], scenes: 2, pool: ['ice', 'cold'], text: 'Greenland is the least green place you have ever seen. Somebody lied to get neighbours. There are walls in one of the fiords, and a church with no roof, and nobody. The horn has a mark here that is deeper than the rest.' },
  { id: 'vinland', title: 'Vinland', days: 7, at: [-55.5, 51.6], scenes: 0, pool: [], find: 'vinland', land: true, text: 'The last mark. A low green shore, a shallow bay, a brook. You sound the horn, because it would be rude not to. The echo comes back off the hill in the right place, as if it had been waiting for five hundred years. In the grass there are lines too straight to be natural.' },
];
const HOME = [
  { id: 'florida', title: 'The river in the sea', days: 9, at: [-72, 31], scenes: 1, pool: ['weather', 'ship', 'sky'], text: 'You stand north until the great stream takes hold of the ship. It is a river without banks, warm as a bath, and it is going to England. It has never been asked why.' },
  { id: 'westerlies', title: 'West wind, grey water', days: 13, at: [-48, 39.5], scenes: 2, pool: ['weather', 'mood', 'ship'], text: 'The wind goes into the west and stays there, as the old hands said it would. It gets colder by one shirt a week. Somebody starts to talk about bread, and is asked to stop.' },
  { id: 'azores', title: 'The hawks\' islands', days: 3, at: [-30, 39.2], scenes: 0, pool: [], stop: 'flores', text: 'Nine green mountains stand in the middle of the ocean with small walls all over them. The King of Spain holds them now. English captains wait behind them for his treasure ships, and his captains wait there for the English.' },
  { id: 'approach', title: 'Sixty fathoms, grey sand', days: 11, at: [-10, 49], scenes: 1, pool: ['cold', 'weather', 'mood'], land: true, text: 'The lead finds the bottom at last. It comes up with grey sand and a piece of shell in the wax, and the bosun smells it. "Scilly", he says. "Or France." The coast is somewhere in front of you, in the rain, with its lights not lit.' },
];
/** From the cod banks: short, cold and wet, with the wind behind. From Brazil: long, and over the Line. */
const BANKS = [
  { ...HOME[1], id: 'grey', days: 10, scenes: 1, at: [-34, 48], text: 'Behind you two hundred ships from five countries sit in the fog, and pull up fish. The wind goes into the west and stays there. It gets no warmer. But every wave is going to England, and does not mind company.' },
  { ...HOME[3], days: 11 },
];
const BRAZIL = [
  { id: 'line', title: 'Over the Line', days: 15, at: [-31, 12.5], scenes: 2, pool: ['calm', 'sky', 'ship'], text: 'The wind blows from the side, and that is a pleasant thing in a wind. Then it stops. The sea lies there like oil, and every afternoon it rains for exactly one hour. You cross the Line. The Pole Star comes up out of the haze in front of you, and the oldest man on board says good evening to it.' },
  { id: 'trades', title: 'The trades, from the wrong side', days: 13, at: [-37, 27], scenes: 1, pool: ['sky', 'mood'], text: 'Close to the wind for two weeks, with the ship leaning over like somebody who is hard of hearing. Everything that rolls has rolled into one corner. The cook has moved the kitchen there as well.' },
  { ...HOME[2], days: 9 }, { ...HOME[3] },
];
export const ROUTES = {
  south: { name: 'South, with the trade wind', icon: 'sun', legs: SOUTH, hint: 'The way that the Spanish go. About 40 days', pic: 'cross-trades' },
  north: { name: 'North, by the marks on the horn', icon: 'moonstar', legs: NORTH, needs: 'horn', months: [3, 4, 5, 6, 7], land: GATE.vinland, end: 'north', hint: 'From island to island, as the Norse went, to the north of the new land. About 27 days, and never long without a shore', pic: 'cross-north' },
  home: { back: true, name: 'Home, with the great stream', icon: 'home', legs: HOME, hint: 'North to the west wind, and then with it. About 36 days', pic: 'cross-home' },
  bankshome: { back: true, name: 'Home, with the west wind', icon: 'home', legs: BANKS, hint: 'Cold, wet and quick. About 21 days', pic: 'cross-home' },
  brazilhome: { back: true, name: 'Home, over the Line', icon: 'home', legs: BRAZIL, hint: 'North over the Line, and round by the Azores. About 48 days', pic: 'cross-home' },
  ...ISTHMUS.ROUTES,                                                    // over the mountains of Panama, from one sea of America to the other: side: 'isthmus'
  ...ANTARCTIC.ROUTES,                                                  // from Cape Horn to the ice and back: side: 'antarctic'
  ...PACIFIC.ROUTES,                                                    // between Asia, America and Oceania: side: 'pacific'
  ...EASTWARD.ROUTES,                                                   // to India and back again: side: 'monsoon'
  ...SOUTHWARD.ROUTES,                                                  // to Africa and home again: side: 'south'
};
/** Which ocean a route belongs to: 'west' or 'south'. It is also where its journal is kept in the state, and its numbers in TUNE. */
export const sideOfRoute = (r) => ROUTES[r]?.side || 'west';

/** The roll at the end: does the captain find the land? Each miss costs days, and makes the next try easier. */
export const LANDFALL = {
  out: { dc: 17, again: 5, easier: 3, title: 'Land, or not', seen: '"There", you say, and point at a cloud. The cloud does not move. There is something green underneath it.', choices: [
    { label: 'Trust the staff and the sums', hint: 'The sun at noon, the star at night', skill: 'wits', study: 'globe', past: 'scholar' },
    { label: 'Trust the birds, the clouds and the colour of the water', hint: 'Land tells tales about itself', skill: 'eyes', study: 'nature', past: 'fisher', mate: 'pip' }],
    miss: ['You sail through the place where the island is. It is not there. You sail through it again, in case it was shy. Five more days.', 'A cloud, very like an island. You anchor to it in your mind, and at sunset it goes away. Five more days.', 'Two pilots, two answers, and an argument about whose thumb was on the scale. Five more days.'] },
  home: { dc: 14, again: 4, easier: 3, title: 'Which land is it?', seen: '"There", you say, and point at some rain. The rain moves over, and there it is.', choices: [
    { label: 'Trust the lead and the sand', hint: 'England has a taste', skill: 'hand', study: 'globe', past: 'fisher', mate: 'ned' },
    { label: 'Trust the staff and the sums', hint: 'Fifty degrees north, or near it', skill: 'wits', study: 'globe', past: 'scholar' }],
    miss: ['It is France. You say good morning, and leave. Four more days.', 'It is Ireland, and it has rocks. Four more days.', 'It is nothing at all, with rain on it. Four more days.'] },
};

export const STOPS = { ...SOUTHWARD.STOPS, ...EASTWARD.STOPS,
  gomera: { icon: 'anchor', title: 'A quiet bay in Gomera', text: 'The harbour of San Sebastián is Spanish, with a tower. The next bay is also Spanish, but it has only goats, a spring, and a man called Tomé who will sell anything to anybody after dark.', choices: [
    { label: 'Fill the ship by night', hint: 'Water, limes and goat. You pay for what you load', skill: 'craft', speech: 'spanish', dc: 12, past: 'warrener', win: { text: 'Limes by the sack, and forty goats\' worth of cheese. Tomé counts your money twice and your crew once, and wishes you a long life, somewhere else.', fresh: true, fill: 45, gain: { morale: 8 } }, lose: { text: 'Half the casks are aboard when a bell begins to ring. You go, with what you have. There is a hole in the sail which is the shape of a Spanish opinion.', fresh: true, fill: 28, gain: { hull: -12, morale: -4 } } },
    { label: 'Walk up to the governor and ask', hint: 'In good Spanish, with a straight face', needs: { speech: { spanish: 2 } }, skill: 'tongue', speech: 'spanish', dc: 14, past: 'player', lean: 'bold', win: { text: 'You are, you explain, from the part of Flanders that is loyal. He has never been so well flattered in such strange Spanish. He sends you oranges.', fresh: true, fill: 50, gain: { morale: 14, fame: 4 } }, lose: { text: 'He listens to the end, for the pleasure of it. Then he sends for the guard. You reach the boat without your hat, or two of your hands.', fill: 0, gain: { crew: -2, morale: -8, hurt: 4, cause: 'shot' } } },
    { label: 'Sail past in the dark', hint: 'Safe. What is in the hold has to be enough', out: { text: 'You go by with no lamp lit. You can smell bread. Nobody forgives you for that for a week.', gain: { morale: -4 } } }] },
  iceland: { icon: 'anchor', title: 'The cod men of Iceland', text: 'Eleven English boats are drying fish on a black beach. They ask what you are doing so far north, and laugh, and stop laughing.', choices: [
    { label: 'Trade news for fish and water', hint: 'You pay for what you load', skill: 'tongue', dc: 9, past: 'fisher', mate: 'ned', win: { text: 'Fresh cod, sour berries, and water so cold that it hurts. An old man looks at the marks on the horn. "My mother had that as a song", he says, and he sings it.', fresh: true, fill: 45, gain: { morale: 12 } }, lose: { text: 'They sell you fish, at a price that would be a robbery if they were awake enough. You fill the casks yourself.', fresh: true, fill: 36, gain: { gold: -60 } } },
    { label: 'Fill the casks and go on', hint: 'Safe and quick', out: { text: 'You take water from the river and berries from the hill. The berries taste of nothing, but they are fresh nothing.', fresh: true, fill: 32, gain: {} } }] },
  flores: { icon: 'anchor', title: 'Under the cliffs of Flores', text: 'The outermost island has a waterfall that comes down into the sea, so that a ship can almost fill her casks without lowering a boat. Almost.', choices: [
    { label: 'Send the boats in for water and greens', hint: 'You pay for what you load', skill: 'hand', dc: 11, past: 'fisher', win: { text: 'Six trips, two wet noses, and a cask of cabbages from a priest who thinks that you are Portuguese. You think so too, until the last boat is in.', fresh: true, fill: 34, gain: { morale: 8 } }, lose: { text: 'The swell puts one boat on a rock. You get the men back, and cabbages, and a lesson in arithmetic: two boats, less one.', fresh: true, fill: 20, gain: { hull: -8, morale: -4, hurt: 4, cause: 'storm' } } },
    { label: 'Stay clear, and run for home', hint: 'Safe, if your stores last', out: { text: 'Two sails stand out from behind the island and look at you. You do not find out what they want.', gain: {} } }] },
};

/** Between the edge and home, when the ship or the crew have had enough. */
export const COUNCIL = {
  wreck: 'The carpenter does not say anything. He opens the hatch, and lets you look. There is more sea in the ship than there ought to be, and not enough ship round it. She may get home. She will not get any further.',
  soon: 'You turn her round while you can still see where you came from. There is no shame in it, says the bosun, and he says it a little too often.',
  title: 'The crew at the mast', text: 'They come aft all together, and quietly. The bosun has been chosen to speak, and wishes that he had not. "We have talked, Captain. There is nothing out here. There is nothing in front of it. We want to go home while there is still a ship to go in."',
  stay: { label: 'Ask them for three more days', hint: 'Columbus asked for three', skill: 'tongue', dc: 15, past: 'player', win: 'You do not make a speech. You show them the chart, and the line on it, and how short the rest of it is. Nobody cheers. Somebody goes back to the wheel.', lose: 'You make a very good speech. When it is over they thank you, and turn the ship round.' },
  horn: 'Sound the horn, and then ask them', hornWin: 'It is a bad noise, like a cow with news. But it goes out over the water, and comes back from nowhere, and every man on deck turns to look the way that you are going. The bosun puts his hat on again.',
  hornLose: 'It is a bad noise, like a cow with news. It goes out over the water, and nothing comes back. "That", says the bosun, kindly, "is what we mean."', turn: { label: 'Turn back', hint: 'You keep the ship, and what you have learned' },
  back: 'You put her about. It takes weeks to come back to where you were, and nobody says much. When Scilly comes up over the bow, somebody at the rail begins to cry, and then pretends that it was the wind. You have not found the New World. You know a good deal more about where it is not.',
};

const S = (id, pool, icon, title, text, choices) => ({ id, pool, icon, title, text, choices });
export const SCENES = [
  S('gale', 'weather', 'wave', 'Three days of it', 'The first day it is a gale. The second day it is something without a name. On the third the cook brings you half a biscuit and says that it is dinner, and breakfast, and that he is sorry about the lamp.', [
    { label: 'Run before it under one sail', hint: 'Fast, and hard on the helm', skill: 'hand', dc: 14, past: 'fisher', lean: 'bold', hurt: 6, cause: 'storm', win: { text: 'She goes like a cart down a hill with the horse shouting. When it is over you are a hundred miles further on than you had any right to be.', gain: { morale: 6, days: -2 } }, lose: { text: 'A sea comes over the stern and takes the lantern, the hen-coop and the rail. The hens are missed most.', gain: { hull: -24, morale: -10 } } },
    { label: 'Heave to and wait', hint: 'Slow and safe', skill: 'nerve', dc: 9, lean: 'careful', win: { text: 'You tie the wheel, close the hatches, and play cards for three days. You now own the bosun\'s boots.', gain: { days: 3 } }, lose: { text: 'She lies badly, and works her seams open. The pumps go all night, and then all day.', gain: { days: 3, hull: -14, tired: 12 } } }]),
  S('sail', 'weather', 'flag', 'A sail behind you', 'She was a speck at dawn. By noon she has three masts and a red cross on the mainsail. She is Spanish, she is bigger than you, and she is not lost.', [
    { label: 'Lose her in the night', hint: 'No lamps, and a change of course', skill: 'craft', dc: 13, past: 'warrener', win: { text: 'At midnight you put out every light and turn north. At dawn the sea is empty. Somewhere to the south a captain is being rude to his lookout.', gain: { morale: 10 } }, lose: { text: 'At midnight you put out every light. So does she. In the morning she says good morning, with eight guns.', gain: { hull: -26, crew: -1, morale: -8 } } },
    { label: 'Hoist Spanish colours and wave', hint: 'Wave as if you were bored', skill: 'tongue', speech: 'spanish', dc: 14, past: 'privateer', lean: 'bold', win: { text: 'You shout across that you are the San Something, out of Somewhere. They shout back that they are sorry for you, and they go away.', gain: { morale: 12, fame: 3 } }, lose: { text: 'You wave. They wave. Then somebody aboard you sneezes in English.', gain: { hull: -22, morale: -6 } } },
    { label: 'Throw over the heavy stores and run', out: { text: 'Over go the spare anchor, four barrels and the cook\'s oven. She falls behind. So does supper.', gain: { stores: -10, morale: -3 } } }]),
  S('leak', 'ship', 'hull', 'Worms', 'The carpenter puts his finger against the planking, and it goes in. He takes it out, looks at it, and wipes it on somebody else. "Shipworm", he says. "They like warm water. They like oak. They like us."', [
    { label: 'Go over the side with tar and hair', hint: 'Somebody has to swim', skill: 'hand', study: 'nature', dc: 13, past: 'fisher', hurt: 4, cause: 'storm', win: { text: 'Tar, horsehair, a sheet of lead from the galley and four hours under water, a minute at a time. She holds.', gain: { morale: 6 } }, lose: { text: 'You find eleven holes. The twelfth finds you.', gain: { hull: -22, tired: 10 } } },
    { label: 'Man the pumps, day and night', hint: 'It works. It is only tiring', out: { text: 'Clank, and suck, and clank. After a week nobody hears it. After two weeks nobody can sleep without it.', gain: { tired: 26, hull: -8, morale: -5 } } }]),
  S('mast', 'ship', 'hand', 'A crack in the mainmast', 'It makes a small dry sound each time she rolls, like an old man getting out of a chair. The split is as long as your arm. It was as long as your hand yesterday.', [
    { label: 'Bind it with rope and hot iron', skill: 'hand', dc: 13, mate: 'griet', win: { text: 'Forty turns of wet rope, and a hoop off a water cask, shrunk on red hot. The old man in the chair goes quiet.', gain: { morale: 5 } }, lose: { text: 'It goes at four in the morning, with a noise like the end of an argument. You sail on with what is left.', gain: { days: 5, hull: -14, morale: -9 } } },
    { label: 'Take down the topmast and go slowly', lean: 'careful', out: { text: 'She looks like somebody who has lost a hat. She goes like it too.', gain: { days: 4 } } }]),
  S('cask', 'ship', 'water', 'The green cask', 'The next cask of water is opened, and closed again quickly. The one behind it is the same. The cooper says that it was the wood. The wood says nothing.', [
    { label: 'Boil it, strain it, and add wine', hint: 'If you know what is in it', skill: 'wits', study: 'nature', dc: 12, win: { text: 'It comes out brown and tastes of boots, and nobody dies. That is all that anybody asks of water.', gain: { morale: 3 } }, lose: { text: 'It comes out brown. It comes out of everybody else shortly afterwards.', gain: { stores: -6, hurt: 6, cause: 'mishap', morale: -8 } } },
    { label: 'Pour it away, and share what is left', lean: 'careful', out: { text: 'A pint less each day. People begin to look at clouds the way they used to look at pies.', gain: { stores: -8, morale: -5 } } },
    { label: 'Spread the sails to catch rain', skill: 'eyes', study: 'globe', dc: 12, past: 'fisher', win: { text: 'You choose the right cloud. It empties itself into the mainsail like a bucket, and the whole crew stand under it with their mouths open.', gain: { stores: 4, morale: 9 } }, lose: { text: 'You choose a cloud. It rains, two miles away, for an hour. It is beautiful.', gain: { stores: -8, morale: -9 } } }]),
  S('calm', 'calm', 'sun', 'No wind at all', 'The sails hang like washing. The sea is so flat that you can see your own face in it, and it does not look well. A barrel that was thrown over on Monday is still beside you on Thursday. The crew have named it.', [
    { label: 'Tow her with the boats', hint: 'At night, when it is cooler', skill: 'nerve', dc: 13, lean: 'hard', win: { text: 'They row, and curse, and row. On the third night a breath of air comes over the water. Everybody stops rowing, so as not to frighten it.', gain: { days: 3, tired: 12, morale: 4 } }, lose: { text: 'They row for five nights. The barrel keeps up.', gain: { days: 6, tired: 22, morale: -12 } } },
    { label: 'Hold a concert', hint: 'You cannot sail, so you may as well sing', skill: 'tongue', dc: 12, past: 'player', lean: 'kind', win: { text: 'There is a play, in which the cook is the Queen. He is rather good. On the sixth day the wind comes back to see what is so funny.', gain: { days: 5, morale: 14 } }, lose: { text: 'There is a play. There is a fight about the play. There is still no wind.', gain: { days: 7, morale: -8 } } }]),
  S('sargasso', 'calm', 'leaf', 'Stuck in the meadow', 'The weed is so thick this morning that a gull is walking on it. The ship slows down, and slows down, and stops. The oldest hand says that there are other ships in here, whole ones, with their crews still at dinner.', [
    { label: 'Find a road through it', hint: 'There are darker lines where it is thin', skill: 'eyes', study: 'nature', dc: 13, mate: 'pip', win: { text: 'Left, right, left, like a man crossing a field in good shoes. By evening there is blue water ahead, and the gull goes home.', gain: { morale: 9 } }, lose: { text: 'You find a very good road, which comes back to where you started.', gain: { days: 5, morale: -10 } } },
    { label: 'Tell them what weed is', hint: 'It is a plant. It has bladders. It is not hungry', needs: { study: { nature: 4 } }, out: { text: 'You bring up a bucket of it, and show them the shrimps, and the crab that is dressed as weed. Nobody is afraid of a thing with a shrimp in it. They pole her out, singing.', gain: { days: 1, morale: 12, xp: ['adventure', 40] } } },
    { label: 'Cut her out with axes', out: { text: 'It takes three days, and ruins the axes. Nobody is eaten.', gain: { days: 3, tired: 16 } } }]),
  S('needle', 'sky', 'globe', 'The compass is wrong', 'The needle does not point to the North Star. Last week it did, or nearly. Now it stands two fingers to the west of it, and the helmsman has noticed, and has told everybody that even the iron wants to go home.', [
    { label: 'Work out by how much, and allow for it', skill: 'wits', study: 'globe', dc: 13, past: 'scholar', lean: 'curious', win: { text: 'Two fingers here, one there: it changes with the place. You could make a chart of nothing but that. You draw a line on the binnacle and call it north.', gain: { morale: 8, xp: ['adventure', 40] } }, lose: { text: 'You allow for it twice. When you find out, you have been sailing for Africa since Sunday.', gain: { days: 5, morale: -6 } } },
    { label: 'Tell them that the star has moved', hint: 'Columbus did', skill: 'tongue', dc: 14, past: 'player', win: { text: '"Stars do that", you say. They look at each other, and at the star, and are perfectly satisfied.', gain: { morale: 6 } }, lose: { text: '"Which star?" says the bosun, who is not a fool.', gain: { morale: -13 } } }]),
  S('stars', 'sky', 'moonstar', 'New stars', 'There are lights in the south tonight that nobody aboard has ever seen: four of them, like a kite. The Pole Star is so low that it is nearly in the water. The crew have stopped singing.', [
    { label: 'Measure them, and write them down', skill: 'eyes', study: 'globe', dc: 12, lean: 'curious', win: { text: 'You take the height of each of them, and the hour. Whoever comes after you will know where he is. By midnight half of the crew are holding the lantern.', gain: { morale: 9, xp: ['adventure', 50] } }, lose: { text: 'The ship rolls, and you measure the cook.', gain: { morale: -4 } } },
    { label: 'Give them names', hint: 'Things with names are less far away', skill: 'tongue', study: 'folk', dc: 11, lean: 'kind', win: { text: 'The Kite, the Anchor, the Bosun\'s Wife. The bosun asks that it should not be told at home.', gain: { morale: 13 } }, lose: { text: 'You call one of them the Coffin. You did not think that through.', gain: { morale: -11 } } }]),
  S('mutter', 'mood', 'crew', 'Two pilots, two counts', 'Your mate keeps a second count of the miles, in secret, and it has been found. It is four hundred larger than the one that you read out at noon. Everybody has been told. Everybody is standing about, whittling.', [
    { label: 'Say that you lied, and why', skill: 'tongue', dc: 12, lean: 'kind', win: { text: '"I did not want you to be afraid", you say. "I was." There is a long silence. Then somebody laughs, and hands you a whistle that he has whittled.', gain: { morale: 12 } }, lose: { text: '"What else?" says the bosun. There is a list.', gain: { morale: -16 } } },
    { label: 'Prove that yours is right', skill: 'wits', study: 'globe', dc: 13, past: 'scholar', win: { text: 'You take the staff on deck and do the sum aloud, with chalk. The mate checks it, and goes red. It is a good sum.', gain: { morale: 10, xp: ['adventure', 30] } }, lose: { text: 'You do the sum aloud, with chalk. It comes to three hundred. Neither of you had three hundred.', gain: { morale: -14 } } },
    { label: 'Put the mate in irons for an hour', lean: 'hard', skill: 'nerve', dc: 11, win: { text: 'It is quiet afterwards. It is not a friendly quiet, but it steers.', gain: { morale: -3 } }, lose: { text: 'Nobody can find the irons. Nobody looks very hard.', gain: { morale: -15 } } }]),
  S('ghost', 'mood', 'lantern', 'The man who was counted twice', 'At the evening count there is one more than there should be. You count again, and it comes out right. Next evening there is one more. The hands have started to leave a plate for him.', [
    { label: 'Sit up and wait for him', skill: 'nerve', dc: 12, lean: 'bold', win: { text: 'He comes at two in the morning, and eats the plate. He is a boy from Wapping, who hid in the sail locker thirty days ago because he wanted to see the parrots. Crew +1', gain: { crew: 1, morale: 12 } }, lose: { text: 'You fall asleep. The plate is empty in the morning, and has been washed.', gain: { morale: -9 } } },
    { label: 'Leave him a better supper', lean: 'kind', out: { text: 'Nobody has ever asked who he is. The count is one too many until the end of the voyage, and the ship has never been so clean.', gain: { morale: 6, stores: -2 } } }]),
  S('fogbank', 'cold', 'wind', 'Something in the fog', 'You cannot see the bowsprit. You can hear waves breaking, on both sides, which is one side too many.', [
    { label: 'Listen, and steer by the sound', hint: 'An echo comes back sooner from a near cliff', skill: 'eyes', dc: 14, past: 'fisher', mate: 'pip', win: { text: 'Shout. Count. Shout. Two, two, three, five. You go out between them with a yard of water on each hand, and never see either.', gain: { morale: 10 } }, lose: { text: 'You shout. Something shouts back, and it is a rock.', gain: { hull: -26, morale: -8 } } },
    { label: 'Anchor and wait for the day', lean: 'careful', skill: 'nerve', dc: 9, win: { text: 'It lifts at noon. You are in a bay the shape of a pocket, and you came in through the hole in it. Nobody can say how.', gain: { days: 2 } }, lose: { text: 'The anchor drags, slowly, all night, like a guest who does not know how to leave.', gain: { days: 3, hull: -14, tired: 8 } } }]),
  S('cold', 'cold', 'wind', 'Ice on the ropes', 'Every rope is as thick as a leg, and rings when you hit it. A hand comes down from the yard and cannot open his fingers, which have the rope\'s shape.', [
    { label: 'Take your watch on deck with them', skill: 'nerve', dc: 12, lean: 'kind', hurt: 4, cause: 'storm', win: { text: 'You chop ice until dawn, next to a man who tells you about his sister\'s pig. You know a great deal about that pig now. So does everybody, and they would follow you anywhere.', gain: { morale: 14, tired: 8 } }, lose: { text: 'You chop ice until you cannot feel the axe. The cook cannot get it out of your hands.', gain: { morale: 4, tired: 16 } } },
    { label: 'Short watches, hot beer, and slow sailing', lean: 'careful', out: { text: 'An hour up, and an hour by the fire. It uses the wood, and the beer, and two more days.', gain: { days: 2, stores: -4, morale: 3 } } }]),
  S('ice', 'ice', 'globe', 'A white island, moving', 'It is higher than St Paul\'s, and blue underneath, and there are seals asleep on it. It is quite silent. Then it turns over.', [
    { label: 'Get her head round, now', skill: 'hand', dc: 14, past: 'fisher', lean: 'bold', hurt: 6, cause: 'storm', win: { text: 'The wave goes under you instead of over. The seals, who have done this before, are all in the water, looking pleased with you.', gain: { morale: 12, fame: 3 } }, lose: { text: 'The wave goes over you instead of under. You bail for a night and a day. There is a piece of ice in your bunk.', gain: { hull: -30, morale: -10 } } },
    { label: 'Have seen it coming', hint: 'Ice that is worn smooth is ready to turn', needs: { study: { globe: 5 } }, out: { text: 'You had seen the tide mark halfway up the side, and you are already half a mile off. The crew watch it go over, and then they watch you.', gain: { morale: 14, xp: ['adventure', 50] } } },
    { label: 'Go a long way round', lean: 'careful', out: { text: 'There is another behind it, and another behind that. It is a long way round.', gain: { days: 5, tired: 6 } } }]),
];
SCENES.push(...SOUTHWARD.SCENES, ...EASTWARD.SCENES, ...ISTHMUS.SCENES, ...PACIFIC.SCENES, ...ANTARCTIC.SCENES);
export const sceneById = Object.fromEntries(SCENES.map((x) => [x.id, x]));

/** What the captain writes when a crossing is over. */
export const ENDS = {
  out: { title: 'The New World', text: 'It comes up green out of a blue sea, with a cloud on its head, and it smells of flowers and rain. Nobody says anything. The parrots do. Then the cook, who has complained every day since Scilly, takes off his hat.\n\nYou are in the Caribbees. Everything west of here belongs to the King of Spain, if you ask him. If you ask the people who live here, you will hear something else.', first: 'First of all the captains in the Rutter, you have crossed the ocean.' },
  north: { title: 'The New World, from the top', text: 'So this is it: moss, rock, a cold green sea, and white islands going by in the distance, very slowly, like cows on their way home. It does not look like the pictures. There are no parrots. There is a fox, and it is standing on the beach, and is not in the least impressed.\n\nYou are at the northern end of the new land. From here the coast runs south for longer than anybody has sailed it in one go. Saint John\'s, where the fishing ships lie, is round the corner to the south-east.', first: 'First of all the captains in the Rutter, you have crossed the ocean, and by a way that had been forgotten for five hundred years.' },
  home: { title: 'Home water', text: 'A smell of wet sheep and coal smoke comes over the bow, and it is the most beautiful thing that has ever happened to a nose. There is Scilly, with every one of its teeth. Somebody asks what day it is. Nobody knows, and nobody minds.', first: 'You have been to the New World and come home. Most of the people who can say that are Spanish.' },
};
const WORDS = {
  turnBack: 'Turn back to Scilly', backTitle: 'Back to Scilly', backTo: 'England', into: 'Coming back into home water…', arrive: 'Coming into warm water…', homeIn: 'Coming into home water…', button: ['Sail in among the islands', 'Take her in'],
  rescue: 'The pumps have stopped keeping up. A Bristol ship with a hold full of cod finds you low in the water, and passes a rope without being asked.',
  log: { turned: 'Stood out into the west, and turned back.', out: (d) => `Crossed the ocean to the New World in ${d} days.`, home: (d) => `Came home from the New World in ${d} days.`, storyOut: (d) => `Crossed the ocean in ${d} days, and saw the New World.`, storyHome: 'Came home from the New World.' },
};
/** Everything that differs between the crossings. */
export const SIDES = {
  west: { gate: GATE, council: COUNCIL, landfall: LANDFALL, ends: ENDS, words: WORDS, pics: ['west-land', 'west-home', 'west-back'] },
  south: { gate: SOUTHWARD.GATE, council: SOUTHWARD.COUNCIL, landfall: SOUTHWARD.LANDFALL, ends: SOUTHWARD.ENDS, words: SOUTHWARD.WORDS, pics: ['south-land', 'south-home', 'south-back'] },
  monsoon: EASTWARD.SIDE,
  isthmus: ISTHMUS.SIDE,
  pacific: PACIFIC.SIDE,
  antarctic: ANTARCTIC.SIDE,
};
/** Where the journal of each crossing is kept in the state, by the chart (core/geo.js) on its far side. */
export const JOURNAL = { indies: 'west', norumbega: 'west', peru: 'west', africa: 'south', zanj: 'south', india: 'monsoon', spice: 'monsoon', cathay: 'monsoon', oceania: 'pacific', antarctica: 'antarctic' };
/** The sides that are told by pacific.js: with a guide, a season, and a little game in the middle of each way. */
export const GUIDED = ['pacific', 'antarctic'];

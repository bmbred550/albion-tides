/**
 * Ship classes. speed = world units per second, full sail, fair wind.
 * cannons is the total on both sides; one broadside is half of them.
 * sea = how rough a region she can stand without harm (REGIONS[].rough, 1-4).
 * lvl = highest career level (any career) needed to buy.
 */
export const SHIPS = {
  balinger: { name: 'Balinger', price: 300, lvl: 1, sea: 1, hull: 100, speed: 11, turn: 0.62, cargo: 40, crewMin: 4, crewMax: 14, cannons: 4, gunDamage: 8, gunRange: 34, reload: 4.2,
    text: 'Small, old and honest. She leaks a little, but only out of affection.' },
  hoy: { name: 'Thames Hoy', price: 1250, lvl: 2, sea: 2, hull: 115, speed: 10.6, turn: 0.55, cargo: 85, crewMin: 4, crewMax: 14, cannons: 4, gunDamage: 8, gunRange: 34, reload: 4.4,
    text: 'A beamy single-master with twice the hold and no interest in fighting anybody.' },
  pinnace: { name: 'Pinnace', price: 2600, lvl: 4, sea: 3, hull: 120, speed: 14.6, turn: 0.78, cargo: 60, crewMin: 6, crewMax: 24, cannons: 8, gunDamage: 8, gunRange: 36, reload: 3.8,
    text: 'The quickest thing on the coast. An explorer\'s ship: she outruns what she cannot outshoot.' },
  flyboat: { name: 'Flyboat', price: 4400, lvl: 6, sea: 3, hull: 160, speed: 11.8, turn: 0.48, cargo: 190, crewMin: 8, crewMax: 28, cannons: 8, gunDamage: 9, gunRange: 36, reload: 4.4,
    text: 'Dutch thinking in oak: all belly, few hands. The best profit per sailor afloat.' },
  barque: { name: 'Armed Barque', price: 5200, lvl: 7, sea: 4, hull: 210, speed: 13, turn: 0.58, cargo: 120, crewMin: 12, crewMax: 48, cannons: 14, gunDamage: 9, gunRange: 40, reload: 4,
    text: 'Three masts and good manners in any weather. Master of nothing, ready for everything.' },
  race: { name: 'Race-built Galleon', price: 11500, lvl: 10, sea: 4, hull: 300, speed: 13.8, turn: 0.55, cargo: 140, crewMin: 22, crewMax: 80, cannons: 24, gunDamage: 10, gunRange: 44, reload: 3.9,
    text: 'Low, lean and heavily gunned, after Master Hawkyns\'s new fashion. The Queen\'s enemies dislike her.' },
  galleon: { name: 'Great Galleon', price: 17500, lvl: 13, sea: 5, hull: 420, speed: 12, turn: 0.4, cargo: 300, crewMin: 32, crewMax: 120, cannons: 32, gunDamage: 11, gunRange: 46, reload: 4.6,
    text: 'A floating town with opinions. She carries everything, forgives most things and turns for no one.' },
};
/** Each upgrade has three grades. Cost = class price x factor (at least the minimum), and half as much again for each further grade. */
export const UPGRADES = {
  sails: { name: 'Canvas and rigging', factor: 0.1, min: 200, text: '+6% speed for each grade' },
  hull: { name: 'Oak doubling', factor: 0.11, min: 200, text: '+14% hull, stands rougher seas, 1.5% slower for each grade' },
  guns: { name: 'Gun deck', factor: 0.12, min: 210, text: '+12% shot damage, 5% faster reload for each grade' },
  hold: { name: 'Hold and tiers', factor: 0.1, min: 200, text: '+12% cargo, 1.5% slower for each grade' },
};
/** Words for `sea`. */
export const SEA_WORD = ['', 'Home waters', 'Channel and North Sea', 'Western seas', 'Any sea', 'Any sea'];

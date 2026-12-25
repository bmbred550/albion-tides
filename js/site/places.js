/** The places that can be walked through, by the id in js/game/data/sites.js or in a pack. Each file is loaded when somebody goes in. One line each. */
export const PLACES = {
  binham: async () => (await import('./binham.js')).createBinham,
  stjerneborg: async () => (await import('./stjerneborg.js')).createStjerneborg,
  ochrecave: async () => (await import('./ochrecave.js')).createOchrecave,
  stonelotus: async () => (await import('./stonelotus.js')).createStonelotus,
  calmflute: async () => (await import('./calmflute.js')).createCalmflute,
  suncradle: async () => (await import('./suncradle.js')).createSuncradle,
  snakeday: async () => (await import('./snakeday.js')).createSnakeday,
  sunknot: async () => (await import('./sunknot.js')).createSunknot,
  nanmadol: async () => (await import('./nanmadol.js')).createNanmadol,
  sunken: async () => (await import('./cistern.js')).createCistern,
  sataplia: async () => (await import('./sataplia.js')).createSataplia,
  maeshowe: async () => (await import('./maeshowe.js')).createMaeshowe,
};

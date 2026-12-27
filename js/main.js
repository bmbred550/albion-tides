import * as THREE from 'three';
import { createBus } from './core/bus.js';
import { createInput } from './core/input.js';
import { loadArt } from './gfx/art.js';
import { useGrade } from './gfx/style.js';
import { createPace } from './gfx/pace.js';
import { createGame } from './game/game.js';
import { createUI } from './ui/ui.js';
import { WORLDS, worldAt, portNear, harbourById } from './core/geo.js';
import { createShelf } from './core/shelf.js';

const boot = document.getElementById('boot');
const bootMsg = document.getElementById('boot-msg');
const params = new URLSearchParams(location.search);

function detectQuality(saved) {
  const forced = params.get('q') || (saved !== 'auto' && saved);
  const phone = matchMedia('(pointer: coarse)').matches;
  const level = forced === 'low' || forced === 'high' ? forced : phone ? 'low' : 'high';
  // shadows: things that stand still throw shadows everywhere; people only where there is power to spare
  return { level, shadows: params.get('shadows') !== 'off', people: level === 'high', pixelRatio: Math.min(devicePixelRatio || 1, level === 'high' ? 2 : 1.5) };
}

async function start() {
  const canvas = document.getElementById('view');
  const bus = createBus();
  const input = createInput(canvas);
  const art = await loadArt();
  const review = params.has('review') ? await import('./ui/review.js') : null; // plays on a game of its own, in memory
  const rowen = !review && params.has('rowen') ? await import('./ui/rowen.js') : null; // the test captain, in a slot of his own
  const game = createGame({ bus, storage: review?.forgetful() ?? rowen?.ownSlot() });
  const quality = detectQuality(game.state?.settings?.quality);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality.level === 'high', powerPreference: 'high-performance' });
  renderer.setPixelRatio(quality.pixelRatio);
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  useGrade(renderer);

  const ctx = { renderer, canvas, bus, input, art, game, quality, get state() { return game.state; } };
  const ui = ctx.ui = createUI({ bus, game, input, art, ctx });

  const factories = {
    city: async (ctx) => (await import('./city/city.js')).createCity(ctx),
    'city:indies': async (ctx) => (await import('./city/city.js')).createCity(ctx, (await import('./city/santiago.js')).PLAN),
    sea: async (ctx) => (await import('./world/sea.js')).createSea(ctx, WORLDS.europe),
    site: async (ctx) => (await import('./site/site.js')).createSite(ctx),
  };
  // Every other town (js/city/<id>.js, which exports its PLAN), and the world over the ocean, by the rules of their names.
  for (const id of Object.keys(harbourById)) if (id !== 'london' && id !== 'santiago') factories[`city:${id}`] = async (ctx) => (await import('./city/city.js')).createCity(ctx, (await import(`./city/${id}.js`)).PLAN);
  for (const w of Object.values(WORLDS)) if (w.id !== 'europe') factories[`sea:${w.id}`] = async (ctx) => (await import('./world/sea.js')).createSea(ctx, w);
  const shelf = createShelf(ctx, quality.level === 'low' ? 3 : 5), scenes = shelf.scenes;   // built scenes; the ones not seen for longest are put away
  /** Which town, and which world: the position of the ship decides. */
  const port = () => portNear(game.state.pos.x, game.state.pos.z);
  const sceneOf = (name) => (name === 'city' ? port().id === 'santiago' ? 'city:indies' : `city:${port().id}` : `${name}:${worldAt(game.state.pos.x).id}`);
  let current = null, mode = 'title', switching = false;

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    for (const s of Object.values(scenes)) s.resize(w, h);
  };
  async function getScene(name) {
    if (!scenes[name]) {
      scenes[name] = await factories[name](shelf.room(name));
      scenes[name].resize(innerWidth, innerHeight);
    }
    return scenes[name];
  }
  const veil = (text) => {
    boot.hidden = false; boot.style.display = 'grid'; bootMsg.textContent = text;
    return new Promise((r) => setTimeout(r, 60)); // let the veil paint before heavy work
  };
  const unveil = () => { boot.style.display = 'none'; boot.hidden = true; };

  async function go(name, enterParams, text) {
    if (switching) return;
    switching = true;
    try {
      await veil(text);
      const next = await getScene(factories[sceneOf(name)] ? sceneOf(name) : name);
      await next.prepare?.(enterParams);
      if (mode !== 'title') current?.exit();
      current = next; mode = name;
      game.state.mode = name === 'site' ? 'sea' : name; // a place to solve is a stop on a voyage: a saved game goes on from the ship
      input.clear();
      ui.setPrompt(null);
      shelf.tidy(current);
      current.enter(enterParams);
      ui.setMode(name);
      game.save();
      unveil();
    } catch (e) { fail(e); } finally { switching = false; }
  }

  bus.on('game:start', ({ resume } = {}) => {
    if (resume && game.state.mode === 'sea') go('sea', { resume: true }, 'Finding your ship…');
    else go('city', { from: 'load' }, `Waking ${port().short}…`);
  });
  bus.on('sail', () => go('sea', { from: 'port' }, 'Casting off…'));
  bus.on('ocean', ({ text, crossed, onward }) => go('sea', { resume: true, crossed, onward }, text)); // across the ocean
  bus.on('dock', () => { game.arrivePort(); go('city', { from: 'sea' }, `Coming into ${port().short}…`); });

  bus.on('site:enter', ({ id }) => go('site', { id }, 'Going down…'));
  bus.on('site:leave', () => go('sea', { resume: true }, 'Back to the ship…'));

  addEventListener('resize', resize);
  addEventListener('pagehide', () => { if (mode !== 'title') game.save(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'title') game.save(); });

  // On a slow machine: a softer picture first, then no shadows.
  const manual = params.has('manual'); // tests drive the clock with __game.step(dt)
  const sharp = quality.pixelRatio;
  let shade = quality.shadows;
  const pace = createPace({
    store: manual || params.has('q') ? null : browserStore(), floor: 0.7 / sharp,
    apply({ scale, shadows }) {
      quality.water = !shadows || scale < 0.8 ? 'plain' : scale < 1 ? 'light' : null; for (const s of Object.values(scenes ?? {})) s.debug?.water?.setTier?.(quality.water || (quality.level === 'low' ? 'light' : 'full')); // lighter water along with a softer picture
      quality.pixelRatio = sharp * scale; renderer.setPixelRatio(quality.pixelRatio);
      if (shade && !shadows) { shade = quality.shadows = false; for (const s of Object.values(scenes)) dropShadows(s.scene); }
      resize();
    },
  });

  // The title screen floats over London.
  current = await getScene('city');
  resize();
  ui.setMode('title');
  unveil();

  let last = performance.now(), t = 0, cityDrawn = false;
  const step = (dt) => {
    t += dt;
    input.enabled = mode !== 'title' && !ui.covered && !switching;
    input.beginFrame();
    if (mode === 'title') current.titleUpdate?.(dt, t);
    else if (!ui.paused && !switching) current.update(dt, t);
    ui.updateHud(dt, mode === 'title' ? null : current.hudInfo?.());
    if (mode !== 'title' || !ui.titlePainted || !cityDrawn) { renderer.render(current.scene, current.camera); cityDrawn = true; } // behind a painting the city need not be drawn, once it has warmed up
  };
  const seen = new Set();
  const frame = (now) => {
    requestAnimationFrame(frame); // first, so that one bad frame can never stop the game
    // A frame's timestamp can be earlier than the clock read at start-up, so never step backwards.
    const raw = now - last, dt = Math.max(0, Math.min(0.1, raw / 1000)); last = now;
    if (switching || ui.paused || document.hidden || (mode === 'title' && ui.titlePainted)) pace.rest(); else pace.frame(raw);
    try { step(dt); } catch (e) {
      const key = String(e?.message);
      if (!seen.has(key)) { seen.add(key); console.error('[frame]', e); }
    }
  };
  if (manual) step(0.016); else requestAnimationFrame(frame);

  window.__game = { ctx, game, ui, scenes, step, pace, get mode() { return mode; }, get switching() { return switching; } };
  review?.startReview(ctx, params.get('review'), +params.get('way')); rowen?.startRowen(ctx, params.get('rowen'));
}

const browserStore = () => { try { return globalThis.localStorage; } catch { return null; } }; // blocked by the browser
const dropShadows = (scene) => scene.traverse((o) => { if (o.isLight) o.castShadow = false; });

function fail(e) {
  console.error(e);
  boot.hidden = false; boot.style.display = 'grid';
  bootMsg.textContent = /webgl/i.test(String(e)) ? 'This browser could not start 3D graphics (WebGL).' : `Something went wrong: ${e.message}`;
}
start().catch(fail);

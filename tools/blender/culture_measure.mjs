/**
 * Draws the light scenes of culture_circles.py on the game's own surfaces at phone size, and measures them beside towns of the game in the same browser.
 *   python tools/blender/culture_circles.py <dir> --count --pack && node tools/blender/culture_measure.mjs <dir>
 * Writes <dir>/measured.json and one picture of each scene. The browser draws on the processor, so the times only compare one scene with another: they are not a phone's.
 */
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const dir = path.resolve(process.argv[2]), root = path.resolve(import.meta.dirname, '../..'), port = 8231, url = `http://127.0.0.1:${port}`, { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const srv = spawn('node', [`${root}/tools/serve.mjs`], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), out = {};
/** In the page: the middle time of 25 drawings, each waited for, and what was drawn and held. */
const measure = `(renderer, scene, camera) => {
  const gl = renderer.getContext(), px = new Uint8Array(4), T = [], once = () => { renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; for (let i = 0; i < 4; i++) once();
  for (let i = 0; i < 25; i++) { const t = performance.now(); once(); T.push(performance.now() - t); } T.sort((a, b) => a - b);
  const r = renderer.info.render, seen = new Set(); let bytes = 0;
  scene.traverse((o) => { for (const m of [o.material].flat()) for (const t of Object.values(m || {})) if (t?.isTexture && t.image?.width && !seen.has(t.source)) { seen.add(t.source); bytes += t.image.width * t.image.height * 4 * (t.generateMipmaps ? 4 / 3 : 1); } });
  return { triangles: r.triangles, calls: r.calls, ms: +T[12].toFixed(1), textures: seen.size, textureMB: +(bytes / 1048576).toFixed(1), pixelRatio: renderer.getPixelRatio() };
}`;
let ratio = 1;
for (const id of ['amsterdam', 'ready']) {   // the towns as they are in the game, in phone quality
  const p = await ctx.newPage(); await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort()); await p.goto(`${url}/?q=low&rowen=${id}`); await p.waitForSelector('.sheet.rowen [data-k="play"]', { timeout: 90000 }); await p.waitForTimeout(600); await p.click('[data-k="play"]', { force: true });
  await p.waitForFunction(() => window.__game.mode === 'city' && !window.__game.switching, null, { timeout: 120000 }); await p.waitForTimeout(6000);
  const r = await p.evaluate(`(() => { const G = window.__game, s = G.scenes.city; return { port: G.game.port?.() ?? G.game.G?.port?.(), ...(${measure})(G.ctx.renderer, s.scene, s.camera) }; })()`); ratio = r.pixelRatio; out[`game: ${r.port}`] = r; console.log(r); await p.close();
}
const page = `<!doctype html><meta name="viewport" content="width=device-width"><script type="importmap">{"imports":{"three":"/vendor/three/three.module.js"}}</script><body style="margin:0"><canvas id=c style="width:390px;height:844px;display:block"></canvas>`;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.pack.json')).sort()) {
  const name = f.replace('.pack.json', ''), p = await ctx.newPage(); p.on('pageerror', (e) => console.error(name, e.message)); await p.route('**/measure.html', (r) => r.fulfill({ contentType: 'text/html', body: page })); await p.route('**/scene.*', (r) => r.fulfill({ body: fs.readFileSync(r.request().url().endsWith('json') ? `${dir}/${f}` : `${dir}/${name}.bin`) }));
  await p.goto(`${url}/measure.html`);
  out[name] = await p.evaluate(`(async () => {
    const THREE = await import('three'), head = await (await fetch('/scene.json')).json(), bin = await (await fetch('/scene.bin')).arrayBuffer(), R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(${ratio}); R.setSize(390, 844, false); R.toneMapping = THREE.ACESFilmicToneMapping;
    const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(58, 390 / 844, .3, 600), L = new THREE.TextureLoader(), air = ${JSON.stringify({ london: '#b9bcc0', amsterdam: '#bfc2c2', danzig: '#aebac8', seville: '#d8cdb6' })}['${name}']; S.background = new THREE.Color(air); S.fog = new THREE.Fog(air, 60, 420);
    C.position.set(8.2, 2.7, 9.6); C.lookAt(3.6, 5.2, -30); const sun = new THREE.DirectionalLight('#ffdcae', 2.6); sun.position.set(9, 5, 2); S.add(sun, new THREE.HemisphereLight('#cfe0f2', '#6b5d4a', 1.5));
    const tex = async (f, colour) => { const t = await L.loadAsync('/art/kit/surfaces/' + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; };
    for (const h of head) {
      const a = new THREE.InterleavedBuffer(new Float32Array(bin, h.at, h.vertices * 11), 11), g = new THREE.BufferGeometry(); [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6], ['color', 3, 8]].forEach(([k, n, o]) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(a, n, o)));
      const c = a.array; for (let i = 8; i < c.length; i += 11) for (let k = 0; k < 3; k++) c[i + k] = Math.pow(c[i + k], 2.2);
      const file = { lime: 'plaster', flat: null, leaf: null }[h.surface], map = file === null ? null : await tex(file || h.surface, true), bold = ['brick', 'stone', 'roof', 'cobble'].includes(h.surface);
      S.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map, normalMap: bold ? await tex(h.surface + '-n') : null })));
    }
    return (${measure})(R, S, C);
  })()`);
  console.log(name, out[name]); await p.screenshot({ path: `${dir}/${name}-phone.png` }); await p.close();
}
fs.writeFileSync(`${dir}/measured.json`, JSON.stringify(out, null, 1)); await browser.close(); srv.kill();

"""Paints a species' bark: a repeating picture of the furrowed surface and its slopes.   python3 tools/flora/bake_bark.py oak
Writes art/flora/<species>-bark.webp and -bark-n.webp. The picture repeats both ways. Needs numpy, scipy and pillow."""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
SPECIES = {'oak': dict(seed=4, size=(512, 1024), plates=(12, 6), furrow=.42, crack=(.062, .046, .035), inner=(.150, .105, .076), plate=(.225, .192, .152), pale=(.345, .318, .262), lichen=(.262, .292, .172), lichens=.30)}   # grey-brown plates, red-brown in the furrows, grey-green algae and lichen on the ridges
name = sys.argv[1]; S = SPECIES[name]; W, H = S['size']; R = np.random.default_rng(S['seed'])
y, x = np.mgrid[0:H, 0:W]; u, v = x / W, y / H
def noise(sx, sy):                                                                       # soft noise that repeats; sizes in pixels
    n = gaussian_filter(R.normal(size=(H, W)), (sy, sx), mode='wrap'); return n / n.std()
def plates(nx, ny, warp):
    """Distance to the edge between plates (0 in a furrow), and a number for each plate."""
    a, b = u * nx + warp[0], v * ny + warp[1]; i, j = np.floor(a).astype(int), np.floor(b).astype(int); px, py, idn = R.random((ny, nx)), R.random((ny, nx)), R.random((ny, nx)); f1 = np.full((H, W), 9.); f2 = f1.copy(); who = np.zeros((H, W))
    for dj in (-1, 0, 1):
        for di in (-1, 0, 1):
            I, J = (i + di) % nx, (j + dj) % ny; d = np.hypot(i + di + .15 + .7 * px[J, I] - a, (j + dj + py[J, I] - b) * .62); near = d < f1; f2 = np.where(near, f1, np.minimum(f2, d)); who = np.where(near, idn[J, I], who); f1 = np.minimum(f1, d)
    return f2 - f1, who
nx, ny = S['plates']; big = (noise(14, 60) * .16 + noise(5, 16) * .07, noise(40, 30) * .16); e, who = plates(nx, ny, big); e2, _ = plates(nx * 2, ny * 3, (noise(8, 30) * .22, noise(20, 14) * .25))
ridge = np.clip(e / S['furrow'], 0, 1); ridge = ridge ** .85; small = np.clip(e2 / .16, 0, 1) ** .6; grain = noise(1.1, 9) * .75 + noise(2.2, 3) * .3 + noise(.7, .9) * .22
h = ridge * (.80 + .20 * small) + .045 * grain * ridge + .10 * (who - .5) * ridge
A = lambda k: np.array(S[k])[None, None]; mix = lambda p, q, t: p + (q - p) * np.clip(t, 0, 1)[..., None]
c = mix(A('crack'), A('inner'), ridge * 2.6); c = mix(c, A('plate'), (ridge - .38) * 2.4); c = mix(c, A('pale'), (h - .72) * 2.2 + (who - .5) * .5 + grain * .08)
li = np.clip(noise(26, 40) * .5 + noise(6, 8) * .35 + S['lichens'] - .2, 0, 1) * np.clip((ridge - .45) * 3, 0, 1); c = mix(c, A('lichen'), li * .75); c = c * (1 + .17 * grain[..., None]) * (.74 + .26 * small[..., None]) * (1 + .08 * noise(60, 90)[..., None]); c = np.clip(c, .012, 1)
srgb = np.where(c < .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
g = gaussian_filter(h, .8, mode='wrap'); dx = (np.roll(g, -1, 1) - np.roll(g, 1, 1)) * 9; dy = (np.roll(g, -1, 0) - np.roll(g, 1, 0)) * 9; n = np.stack([-dx, dy, np.ones_like(dx)], 2); n /= np.linalg.norm(n, axis=2, keepdims=True)
out = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'flora', f'{name}-bark'); Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8)).save(out + '.webp', quality=78, method=6); Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).resize((W // 2, H // 2), Image.LANCZOS).save(out + '-n.webp', quality=78, method=6)

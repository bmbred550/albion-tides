"""
The surfaces that all town kits share: brick, ragstone, limewash, oak, clay tiles, boards, cobbles, thatch, lead, grass, earth, windows and leaves.
Every surface is a relief first (a height in metres that repeats without a seam). Its colour, dirt and slopes are all taken from that relief.
  python surfaces.py <repository> [name ...]      writes art/kit/surfaces/<name>.webp and <name>-n.webp (slopes)
"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
OUT = os.path.join(sys.argv[1], 'art/kit/surfaces'); ONLY = sys.argv[2:]; os.makedirs(OUT, exist_ok=True)
N = 1024
lin = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lerp = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 and np.ndim(b) != 2 else t)

def cloud(seed, scale, beta=2., sx=1., sy=1., n=N, turn=0.):
    """Repeating noise with a spread of 1. scale: number of blobs across the tile. sx, sy: how fine it is along an axis (sy small: streaks that run up and down)."""
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((n, n))); k = np.fft.fftfreq(n) * n
    kx, ky = k[None] * np.cos(turn) + k[:, None] * np.sin(turn), k[:, None] * np.cos(turn) - k[None] * np.sin(turn); q = np.hypot(kx / sx, ky / sy); f *= 1 / (1 + (q / scale) ** beta); f[0, 0] = 0; a = np.fft.ifft2(f).real
    return a / a.std()
def blur(a, s): return nd.gaussian_filter(a, s, mode='wrap')
def scatter(seed, n):
    """Repeating cells from n points: distance to the nearest and the second nearest, and the number of the nearest."""
    r = np.random.default_rng(seed); P = r.random((n, 2)) if np.isscalar(n) else n
    from scipy.spatial import cKDTree
    Q = np.concatenate([P + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g)
    d, i = cKDTree(Q).query(np.stack([X, Y], -1), k=2, workers=-1); return d[..., 0], d[..., 1], i[..., 0] % len(P), i[..., 1] % len(P)
def even(n, seed, rounds=12):
    """Points spread evenly, for cobbles."""
    P = np.random.default_rng(seed).random((n, 2)); g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g)
    for _ in range(rounds):
        i = scatter(0, P)[2]; dx = (X - P[i, 0] + .5) % 1 - .5; dy = (Y - P[i, 1] + .5) % 1 - .5; c = np.bincount(i.ravel(), minlength=n).clip(1)
        P = (P + np.stack([np.bincount(i.ravel(), dx.ravel(), n) / c, np.bincount(i.ravel(), dy.ravel(), n) / c], 1)) % 1
    return P
def shade(h, tile, k=1.):
    """Dirt lies in the hollows: 0 in a deep gap, 1 on top."""
    px = tile / N; d = (h - blur(h, .03 / px)) + .6 * (h - blur(h, .008 / px)); return np.clip(1 + d * k, 0, 1.25)
def save(name, col, h=None, tile=1., q=80, size=N, nsize=512, deep=1., alpha=None):
    c = np.clip(col, 0, 1) ** (1 / 2.2) * 255
    if alpha is not None: c = np.concatenate([c, alpha[..., None] * 255], -1)
    im = Image.fromarray(c.round().astype('uint8')); im = im if size == N else im.resize((size, size), Image.LANCZOS); im.save(f'{OUT}/{name}.webp', quality=q, method=6, exact=alpha is not None)
    if h is not None:
        px = tile / N; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px) * deep; gy = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * px) * deep
        v = np.stack([-gx, -gy, np.ones_like(h)], -1); v /= np.linalg.norm(v, axis=-1, keepdims=True); v = np.stack([nd.zoom(v[..., i], nsize / N, order=1) if nsize != N else v[..., i] for i in range(3)], -1)
        Image.fromarray(((v * .5 + .5) * 255).round().astype('uint8')).save(f'{OUT}/{name}-n.webp', quality=84, method=6)
    print(name, 'mean', (np.clip(col, 0, 1).mean((0, 1))).round(3), [os.path.getsize(f'{OUT}/{f}') // 1024 for f in (f'{name}.webp', f'{name}-n.webp') if os.path.exists(f'{OUT}/{f}')], 'KB')

def courses(rows, make, joint, seed, wob=.0015, tile=1., round_=.012):
    """Lays blocks in rows. make(row) gives the joints of a row as fractions. Returns the distance from the edge (m) and the number of each block."""
    g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g); w = wob / tile
    X = X + cloud(seed + 1, 14) * w; Y = Y + cloud(seed + 2, 14) * w * .7; X %= 1; Y %= 1; ys = np.cumsum([0, *rows]) / np.sum(rows); row = np.clip(np.searchsorted(ys, Y, 'right') - 1, 0, len(rows) - 1)
    D = np.zeros((N, N)); I = np.zeros((N, N), int); U = np.zeros((N, N)); V = np.zeros((N, N)); base = 0
    for j in range(len(rows)):
        m = row == j; e = np.sort(np.asarray(make(j)) % 1); x = X[m]; i = np.searchsorted(e, x, 'right') - 1; a = np.where(i < 0, e[-1] - 1, e[i]); b = np.where(i + 1 < len(e), e[np.minimum(i + 1, len(e) - 1)], e[0] + 1)
        b = np.where(i < 0, e[0], b); dx = np.minimum(x - a, b - x) * tile - joint / 2; dy = np.minimum(Y[m] - ys[j], ys[j + 1] - Y[m]) * tile - joint / 2; R = round_
        qx = np.maximum(R - dx, 0); qy = np.maximum(R - dy, 0); D[m] = R - np.hypot(qx, qy) + np.minimum(np.maximum(np.minimum(dx, dy) - R, 0), 9); I[m] = base + i % len(e); U[m] = (x - (a + b) / 2) * tile; V[m] = (Y[m] - (ys[j] + ys[j + 1]) / 2) * tile; base += len(e)
    return D, I, U, V, row
want = lambda k: not ONLY or k in ONLY

if want('brick'):
    r = np.random.default_rng(5); T = 2.4; D, I, U, V, row = courses([1] * 28, lambda j: (np.arange(10) / 10 + (.05 if j % 4 else .0) if j % 2 == 0 else np.arange(20) / 20 + .025) + r.normal(0, .0016, 10 if j % 2 == 0 else 20), .013, 5, .003, T, .012); n = I.max() + 1
    tilt = r.normal(0, .035, (n, 2)); h = step(-.004, .012, D) * .011 + (U * tilt[I, 0] + V * tilt[I, 1]) * (D > 0) + r.normal(0, .0014, n)[I] * (D > 0) + cloud(6, 60) * .0006 + cloud(7, 200) * .00035
    pit = step(1.9, 2.8, cloud(8, 90)); h -= pit * .003 * (D > .004)
    pal = np.array([lin(c) for c in ['#a4553c', '#97492f', '#b4654a', '#8a4433', '#a95f42', '#7a3f35', '#bb7556', '#5d3a36', '#9c5140']]); p = [.2, .18, .15, .13, .12, .07, .08, .03, .04]
    c = pal[r.choice(9, n, p=p)][I] * (1 + r.normal(0, .08, n)[I] + cloud(9, 30) * .07 + cloud(10, 160) * .05)[..., None]; c = lerp(c, lin('#4b3631'), step(.2, 1.6, cloud(11, 22) + r.normal(0, .6, n)[I]) * .35)
    mortar = lin('#b3a48c') * (1 + cloud(12, 120) * .08)[..., None]; c = lerp(mortar, c, step(-.002, .003, D)); soot = step(-.2, 2.2, cloud(13, 3)) * .3; c = lerp(c, lin('#3f3630'), soot); c = lerp(c, lin('#cfc4b2'), step(1.2, 2.6, cloud(14, 9)) * .25)
    save('brick', c * np.clip(shade(h, T, 45), .4, 1.1)[..., None], h, T, 80, deep=1.5)
if want('stone'):
    r = np.random.default_rng(21); T = 4.; rows = r.uniform(.26, .44, 11)
    def cut(j):
        w = r.uniform(.42, 1.0, 14); k = np.searchsorted(np.cumsum(w), 4) + 1; w = w[:k]; return np.cumsum(w) / w.sum() + r.random()
    D, I, U, V, row = courses(rows, cut, .014, 22, .008, T, .03); n = I.max() + 1; tilt = r.normal(0, .012, (n, 2)); rough = cloud(23, 26) * .0026 + cloud(24, 90) * .0012
    h = step(-.006, .03, D) * .017 + (U * tilt[I, 0] + V * tilt[I, 1] + r.normal(0, .004, n)[I] + rough) * step(0, .02, D); pit = step(1.8, 2.6, cloud(25, 46)); h -= pit * .006 * step(.01, .03, D)
    pal = np.array([lin(c) for c in ['#b3aa99', '#a69e90', '#beb5a2', '#9b958a', '#ada28d', '#c4bba9', '#8f8a81', '#b8a98c']]); c = pal[r.choice(8, n)][I] * (1 + r.normal(0, .06, n)[I] + cloud(26, 14) * .06 + cloud(27, 130) * .05)[..., None]
    c = lerp(lin('#8d8371') * (1 + cloud(28, 90) * .1)[..., None], c, step(-.004, .006, D)); c = lerp(c, lin('#5a564e'), step(.1, 2.4, cloud(29, 4, sx=1.8, sy=.5)) * .55); c = lerp(c, lin('#7f8463'), step(1.1, 2.6, cloud(30, 11)) * .4); c = lerp(c, lin('#d8d3c4'), step(1.6, 2.5, cloud(31, 34)) * .4)
    save('stone', c * np.clip(shade(h, T, 30), .38, 1.12)[..., None], h, T, 80, deep=1.25)
if want('plaster'):
    T = 3.; trowel = cloud(41, 9, 3, 1, 1.6) * .0035 + cloud(42, 34, 2.4) * .0011 + cloud(43, 150) * .00035; f1, f2, i, k = scatter(44, 26); wob = cloud(45, 26) * .004 + cloud(46, 90) * .0014
    crack = 1 - step(0, .0022, np.abs(f2 - f1 + wob)); crack *= step(.2, 1.2, cloud(47, 5)); r = np.random.default_rng(48); fall = step(2.45, 2.6, cloud(49, 9) + cloud(50, 40) * .12)
    h = trowel - crack * .003 - fall * .008; c = lin('#eee6d4') * (1 + cloud(51, 5) * .035 + cloud(52, 40) * .02)[..., None]; c = lerp(c, lin('#c9b694'), step(-.3, 2.3, cloud(53, 4, sx=2.2, sy=.35)) * .55); c = lerp(c, lin('#a99a80'), step(.7, 2.4, cloud(54, 9, sx=3.5, sy=.3)) * .5)
    c = lerp(c, lin('#a08a68') * (1 + cloud(55, 120) * .18)[..., None], fall * .9); c = lerp(c, lin('#6f6250'), crack * .7); save('plaster', c * np.clip(shade(h, T, 60), .6, 1.06)[..., None], h, T, 74, size=1024, deep=1.5)
if want('timber'):
    T = 1.6; g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g); r = np.random.default_rng(61); warp = cloud(62, 4, 3, 1, .35) * .012; kn = np.zeros((N, N)); 
    for x, y, s in zip(r.random(7), r.random(7), r.uniform(.010, .022, 7)):
        dx = (X - x + .5) % 1 - .5; dy = ((Y - y + .5) % 1 - .5) * .42; q = np.hypot(dx, dy); warp += np.sign(dx) * s * np.exp(-(q / s / 1.7) ** 2) * .9; kn = np.maximum(kn, 1 - step(s * .5, s * .95, q))
    U = (X + warp) % 1; u = (U * N).astype(int) % N; ring = (lambda a: nd.gaussian_filter1d(a, 1.2, mode='wrap'))(r.standard_normal(N)); ring /= ring.std(); ring2 = nd.gaussian_filter1d(r.standard_normal(N), 9, mode='wrap'); ring2 /= ring2.std()
    line = ring[u] * .6 + ring2[u] * .5 + cloud(63, 160, 2, 1, .035) * .7; check = step(1.35, 2.3, cloud(64, 70, 2.4, 1, .03)); h = line * .0011 - check * .010 + cloud(65, 5, 3, 1, .3) * .002 - kn * .003
    c = lin('#c2ae92') * (1 + line * .13 + cloud(66, 6, sy=.4) * .07)[..., None]; c = lerp(c, lin('#a29c92'), step(-.6, 1.8, cloud(67, 5, sy=.3)) * .6); c = lerp(c, lin('#5b4632'), kn * .75); c = lerp(c, lin('#32271d'), check * .85)
    save('timber', c * np.clip(shade(h, T, 50), .4, 1.1)[..., None] * 1.12, h, T, 78, 768, deep=1.5)
if want('planks'):
    T = 2.4; g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g); r = np.random.default_rng(71); w = r.uniform(.8, 1.25, 10); e = np.cumsum([0, *w]) / w.sum(); X2 = (X + cloud(72, 3, 3, 1, .3) * .0012) % 1; b = np.clip(np.searchsorted(e, X2, 'right') - 1, 0, 9); d = np.minimum(X2 - e[b], e[b + 1] - X2) * T
    off = r.integers(0, N, 10); yy = ((Y * N).astype(int) + off[b]) % N; xx = (X * N).astype(int); L = cloud(73, 190, 2, 1, .03); L2 = cloud(74, 14, 2.5, 1, .06); line = L[yy, xx] * .7 + L2[yy, xx] * .7; check = step(1.7, 2.5, cloud(75, 60, 2.4, 1, .03))
    cup = (X2 - (e[b] + e[b + 1]) / 2) * T; h = step(0, .007, d) * .012 + line * .0009 - cup ** 2 * .35 + r.normal(0, .002, 10)[b] - check * .005; nail = np.zeros((N, N))
    for i in range(10):
        for y in (.12, .46, .79):
            for s in (.28, .72): x = e[i] + (e[i + 1] - e[i]) * s; nail = np.maximum(nail, 1 - step(.004, .008, np.hypot(X - x, Y - y - r.normal(0, .003)) * T))
    pal = np.array([lin(c) for c in ['#ab9474', '#9c8a72', '#a58a66', '#8f8372', '#b19c7e']]); c = pal[r.integers(0, 5, 10)][b] * (1 + line * .11 + r.normal(0, .07, 10)[b])[..., None]; c = lerp(c, lin('#7d7a72'), step(-.4, 2, cloud(76, 5, sy=.3)) * .5); c = lerp(c, lin('#2b2119'), check * .7); c = lerp(c, lin('#2a2420'), nail * .9)
    rust = blur(np.roll(nail, 14, 0) + np.roll(nail, 26, 0), 5); c = lerp(c, lin('#5a4030'), np.clip(rust * .35, 0, .5)); save('planks', c * np.clip(shade(h, T, 45), .22, 1.1)[..., None], h, T, 78, deep=1.4)
if want('roof'):
    T = 3.6; R, C = 22, 18; r = np.random.default_rng(81); g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g); H = np.full((N, N), -1.); I = np.zeros((N, N), int); E = np.zeros((N, N)); w = 1 / C; e = 1 / R   # Y down the picture; the lower edge of a tile is at the larger Y
    slips = r.normal(0, .05, (R, C)) + (r.random((R, C)) < .035) * r.uniform(.1, .3, (R, C)); lean = r.normal(0, .02, (R, C)); lift = r.normal(0, .0026, (R, C)); turn = r.normal(0, .012, (R, C))
    for j in range(-1, R + 1):
        q = j % R; slip = slips[q]
        x = (X - (q % 2) * w / 2) % 1; i = (x * C).astype(int) % C; fx = x * C - i - .5; low = (j + 1) * e + slip[i] * e + fx * turn[q][i] * e * 6 + .10 * e * (2 * fx) ** 4 * -1; dy = low - Y   # distance up from the lower edge
        m = (dy >= 0) & (dy < 2.4 * e) & (np.abs(fx) < .478); hh = .020 - dy * T * .085 + lift[q][i] + fx * lean[q][i] * .35 - (2 * fx) ** 2 * .0045 + .006; m &= hh > H; H[m] = hh[m]; I[m] = q * C + i[m]; E[m] = np.minimum(dy[m] * T, (.478 - np.abs(fx[m])) * w * T)
    gap = H < -.5; H[gap] = -.012; h = H + cloud(82, 80) * .0008 + cloud(83, 220) * .0004; n = R * C
    pal = np.array([lin(c) for c in ['#8e5a45', '#81503e', '#986850', '#744a3c', '#a2745a', '#64463c', '#886350', '#55463f', '#a88468']]); c = pal[r.choice(9, n, p=[.2, .18, .16, .12, .1, .07, .09, .04, .04])][I] * (1 + r.normal(0, .1, n)[I] + cloud(84, 40) * .06 + cloud(85, 200) * .06)[..., None]
    c = lerp(c, lin('#4d4038'), step(-.3, 2.2, cloud(86, 5, sx=1.6, sy=.6)) * .5); c = lerp(c, lin('#7d8058'), step(1.3, 2.1, cloud(87, 26) + cloud(88, 5) * .6) * .6); c = lerp(c, lin('#b9b39c'), step(2.0, 2.5, cloud(89, 48) + cloud(90, 6) * .5) * .55); c[gap] = lin('#1c1512')
    sh = np.zeros((N, N)); 
    for k in range(1, 9): sh = np.maximum(sh, np.roll(h, k, 0) - h - k * .0011)
    save('roof', c * np.clip(1.12 - sh * 42, .25, 1.12)[..., None] * np.clip(shade(h, T, 22), .5, 1.08)[..., None], h, T, 80, deep=1.15)
if want('cobble'):
    T = 3.1; n = 560; P = even(n, 91, 5); f1, f2, i, k = scatter(0, P); r = np.random.default_rng(92); d = (f2 - f1) * T / 2 - .006 + cloud(93, 40) * .0022; top = r.normal(0, .008, n); tilt = r.normal(0, .11, (n, 2)); g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g); dx = ((X - P[i, 0] + .5) % 1 - .5) * T; dy = ((Y - P[i, 1] + .5) % 1 - .5) * T
    dome = np.sqrt(np.clip(1 - (1 - np.clip(d / .052, 0, 1)) ** 2, 0, 1)); mud = cloud(94, 6) * .006 + cloud(95, 60) * .0012 + .006; h = dome * .042 + (top[i] + dx * tilt[i, 0] + dy * tilt[i, 1]) * dome + cloud(96, 90) * .0007; s = step(-.003, .004, h - mud); h = np.maximum(h, mud)
    pal = np.array([lin(c) for c in ['#8f8a80', '#7f7b74', '#989082', '#74716b', '#a0967f', '#857a6c', '#7d7c78', '#a29b8e', '#8b7b6a']]); c = pal[r.integers(0, 9, n)][i] * (1 + r.normal(0, .09, n)[i] + cloud(97, 60) * .07 + cloud(98, 220) * .06)[..., None]
    c = lerp(lin('#6a5b45') * (1 + cloud(99, 110) * .16)[..., None], c, s); c = lerp(c, lin('#5e6340'), (1 - s) * step(.2, 1.8, cloud(100, 7)) * .6); c = lerp(c, lin('#5b4c38'), step(.3, 2.3, cloud(101, 4)) * .4 * (1 - .5 * s)); save('cobble', c * np.clip(shade(h, T, 20), .45, 1.15)[..., None] * 1.05, h, T, 80, nsize=768, deep=.95)
if want('thatch'):
    T = 2.4; a = cloud(111, 150, 2, 1, .05); b = cloud(112, 40, 2.4, 1, .12); g = (np.arange(N) + .5) / N; Y = np.meshgrid(g, g)[1]; lay = (Y * 5 + cloud(113, 9) * .05) % 1; h = a * .0035 + b * .006 + (lay ** 3) * .010
    c = lin('#b39a6a') * (1 + a * .2 + b * .12)[..., None]; c = lerp(c, lin('#7d7460'), step(-.8, 1.6, cloud(114, 5)) * .65); c = lerp(c, lin('#5f6a3a'), step(1.2, 2.5, cloud(115, 8)) * .5); save('thatch', c * np.clip(shade(h, T, 30), .35, 1.15)[..., None] * 1.15, h, T, 78, 768, deep=.9)
if want('lead'):
    T = 3.; g = (np.arange(N) + .5) / N; X, Y = np.meshgrid(g, g); x = np.abs((X * 4 + .5) % 1 - .5) / 4 * T; roll = np.sqrt(np.clip(1 - (x / .032) ** 2, 0, 1)); y = ((Y * 2 + (np.floor(X * 4 + .5) % 2) * .5) % 1) / 2 * T; lap = step(0, .012, y) * .006; h = roll * .03 + lap + cloud(121, 9, 3) * .003 + cloud(122, 50) * .0006
    c = lin('#8a939a') * (1 + cloud(123, 8) * .07 + cloud(124, 60) * .04)[..., None]; c = lerp(c, lin('#c0c5c4'), step(.2, 2, cloud(125, 12, sx=3, sy=.25)) * .5); c = lerp(c, lin('#626a68'), step(.3, 2, cloud(126, 6, sx=2, sy=.4)) * .5); save('lead', c * np.clip(shade(h, T, 16), .5, 1.15)[..., None], h, T, 74, 512, 512)
if want('dirt'):
    T = 8.; c = lin('#8b7658') * (1 + cloud(131, 5) * .10 + cloud(132, 60) * .08 + cloud(133, 260) * .08)[..., None]; c = lerp(c, lin('#5f5040'), step(-.2, 1.8, cloud(134, 6)) * .6); f1, f2, i, k = scatter(135, 2600); r = np.random.default_rng(136); big = r.random(2600) < .45; s = 1 - step(.0022, .0036, f1 + cloud(137, 200) * .0003); s *= big[i]
    c = lerp(c, np.array([lin(q) for q in ['#a89c86', '#857b6b', '#bcb09a']])[r.integers(0, 3, 2600)][i], s * .85); straw = step(2.3, 2.8, cloud(138, 120, 2, 1, .12) + 0) * .5 + step(2.4, 2.9, cloud(139, 120, 2, .12, 1)) * .5; c = lerp(c, lin('#b8a26c'), straw * .6); save('dirt', c, None, q=78)
if want('grass'):
    r = np.random.default_rng(141); S = N * 1; a = np.zeros((S, S, 3)); a[:] = lin('#3f4d22'); z = np.zeros((S, S)); patch = blur(cloud(142, 6), 6); im = np.zeros((S, S))
    for k in range(18):   # blades: short strokes in all directions, lighter towards the top layers
        t = k / 17; m = step(1.2, 1.9, cloud(150 + k, 190, 2.2, 1, .11, turn=r.uniform(-.7, .7))); a = lerp(a, lerp(lin('#44542a'), lin('#8d9a50'), np.full((S, S), t)) * (1 + patch * .10)[..., None], m * .8)
    a = lerp(a, lin('#8f8a4e'), step(.2, 2.6, cloud(170, 5)) * .3); a = lerp(a, lin('#39491f'), step(.5, 2.2, cloud(171, 7)) * .45); save('grass', a, None, q=74)
if want('window'):   # one light of a casement: lead cames over old, uneven glass. winLit adds the lamp behind
    n = 512; g = (np.arange(n) + .5) / n; X, Y = np.meshgrid(g, g); A, B = 5, 7; u = X * A + Y * B * .5 * (A / 5); p = X * 4 + Y * 6; q = X * 4 - Y * 6; dp = np.abs((p + .5) % 1 - .5); dq = np.abs((q + .5) % 1 - .5); came = 1 - step(.045, .085, np.minimum(dp, dq)); edge = np.minimum(np.minimum(X, 1 - X), np.minimum(Y, 1 - Y)); came = np.maximum(came, 1 - step(.018, .035, edge)); bar = 1 - step(.008, .014, np.abs(Y - .5)); came = np.maximum(came, bar)
    i = (np.floor(p + .5).astype(int) * 31 + np.floor(q + .5).astype(int) * 17) % 97; r = np.random.default_rng(181); tone = r.random(97)[i]; tx = r.normal(0, 1, 97)[i]; c1 = cloud(182, 5, n=n)
    sky = np.clip(.55 - Y * .5 + tx * .13 + c1 * .05, 0, 1); glass = lerp(lin('#1d2626'), lin('#a9bcc0'), sky ** 1.6); glass = lerp(glass, lin('#50614a'), step(.75, .95, tone) * .45); glass = lerp(glass, lin('#6d5f3c'), step(.0, .12, .12 - tone) * .4); lead = lin('#4c4a46') * (1 + .3 * cloud(183, 30, n=n) * .3)[..., None]; c = lerp(glass, lead, came)
    lamp = np.exp(-(((X - .5) / .55) ** 2 + ((Y - .62) / .6) ** 2)); gl = lerp(lin('#7a3a10'), lin('#ffcf86'), lamp) * (.72 + tone * .4)[..., None]; gl = lerp(gl, np.zeros(3), came)
    for k, a in (('win', c), ('win-glow', gl)): Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype('uint8')).save(f'{OUT}/{k}.webp', quality=80, method=6)
if want('leaf'):   # four sprays in one sheet: oak-like, small round, ivy, conifer. Alpha is cut out.
    n = 1024; S = 512; col = np.zeros((n, n, 3)); al = np.zeros((n, n)); r = np.random.default_rng(191); g = np.arange(S); X, Y = np.meshgrid(g, g)
    def spray(ox, oy, count, size, pal, shape, stem=True):
        C = np.zeros((S, S, 3)); C[:] = pal[0] * .5; A = np.zeros((S, S)); order = np.linspace(0, 1, count)
        for t in order:
            a = r.random() * 6.283; R = np.sqrt(r.random()) * S * .41; cx = S / 2 + np.cos(a) * R; cy = S / 2 + np.sin(a) * R; th = a + r.normal(0, .7) + (1.57 if shape == 'fir' else 0); s = size * r.uniform(.7, 1.15); w = int(s * 1.3) + 2; x0, x1, y0, y1 = max(0, int(cx) - w), min(S, int(cx) + w), max(0, int(cy) - w), min(S, int(cy) + w); x = X[y0:y1, x0:x1] - cx; y = Y[y0:y1, x0:x1] - cy
            u = (x * np.cos(th) + y * np.sin(th)) / s; v = (-x * np.sin(th) + y * np.cos(th)) / s
            if shape == 'oak': wd = np.sqrt(np.clip(1 - u * u, 0, 1)) * (.40 + .09 * np.sin(u * 13)); 
            elif shape == 'round': wd = np.sqrt(np.clip(1 - u * u, 0, 1)) * .55 * (1 - .25 * u)
            elif shape == 'ivy': wd = np.clip(1 - np.abs(u), 0, 1) ** .6 * (.52 + .16 * np.cos(u * 9 + 1.2))
            else: wd = np.sqrt(np.clip(1 - u * u, 0, 1)) * .13
            m = np.clip((wd - np.abs(v)) * s * .8, 0, 1); vein = np.exp(-(v / .035) ** 2) * .3 + np.exp(-(((np.abs(v) * 1.2 - u * .8) * 5) % 1 - .5) ** 2 * 60) * .08; k = r.random(); c = lerp(pal[0], pal[1], np.full(u.shape, t * .75 + k * .25)) * (1 + vein + v * .5 * (1 if k > .5 else -1) + r.normal(0, .08))[..., None]
            C[y0:y1, x0:x1] = lerp(C[y0:y1, x0:x1], c, m); A[y0:y1, x0:x1] = np.maximum(A[y0:y1, x0:x1], m)
        rim = (X / S > .015) & (X / S < .985) & (Y / S > .015) & (Y / S < .985); idx = nd.distance_transform_edt(A < .5, return_distances=False, return_indices=True); C = C[idx[0], idx[1]] * (A < .5)[..., None] + C * (A >= .5)[..., None]; col[oy:oy + S, ox:ox + S] = C; al[oy:oy + S, ox:ox + S] = A * rim
    spray(0, 0, 210, 44, (lin('#3d5122'), lin('#8a9a48')), 'oak'); spray(S, 0, 260, 34, (lin('#465a26'), lin('#a3ad58')), 'round'); spray(0, S, 170, 50, (lin('#2c4320'), lin('#6d8442')), 'ivy'); spray(S, S, 420, 52, (lin('#26381f'), lin('#5b7040')), 'fir')
    save('leaf', col, None, q=76, alpha=al)

"""
The townspeople: a wardrobe of heads, hands, hair, clothes, hats and things to carry, each modelled once and put together by the game.
Every piece is a solid described by its distance to the surface, so that folds, lids and fingers grow out of each other. It becomes a dense mesh,
then two light ones (near and far), and Blender bakes the lost detail into one shared set of textures.
  python people.py work/people [piece ...]        models the pieces (all of them, or only those named); run several at once to save time
  python people.py work/people --pack <repository>  lays them out and writes art/people/
Axes as in the game: x to the person's left, y up, z the way they face, metres. The bones and the tints are described in js/gfx/people.js.
"""
import sys, os, json, gzip, struct, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.interpolate import PchipInterpolator
OUT = sys.argv[1]; A = np.array
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(P, seed=0):
    from common import noise as n; return n(P, seed)
BONES = dict(hips=0, chest=1, head=2, armL=3, foreL=4, thighL=7, shinL=8, cloak=11, item=12)

# ------------------------------------------------------------------ solids: X, Y, Z are open grids or lists of points; a result is the distance to the surface
def ell(p, c, r):
    q = [(p[i] - c[i]) / r[i] for i in range(3)]; k = np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2) + 1e-6; g = np.sqrt((q[0] / r[0]) ** 2 + (q[1] / r[1]) ** 2 + (q[2] / r[2]) ** 2) + 1e-6; return k * (k - 1) / g
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; d = [b[i] - a[i] for i in range(3)]; L = sum(v * v for v in d) or 1e-9; t = np.clip(sum((p[i] - a[i]) * d[i] for i in range(3)) / L, 0, 1); return np.sqrt(sum((p[i] - a[i] - d[i] * t) ** 2 for i in range(3))) - (ra + (rb - ra) * t)
def box(p, c, h, r=0.):
    q = [np.abs(p[i] - c[i]) - h[i] + r for i in range(3)]; return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
def U(a, b, k=0.):
    if not k: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def I(a, b, k=0.): return -U(-a, -b, k)
def cut(a, b, k=0.): return -U(-a, b, k)
def loft(p, rows, ends=.01, n=2.):
    """A tube along y. rows: y, rx, z radius in front, z radius behind, centre x, centre z."""
    rows = sorted(rows); R = A([list(r) + [r[2]] * (4 - len(r)) + [0.] * (6 - max(len(r), 4)) if len(r) < 6 else r for r in rows], float); y = np.asarray(p[1]); f = lambda k: PchipInterpolator(R[:, 0], R[:, k])(np.clip(y, R[0, 0], R[-1, 0])).astype('f4')
    rx, rf, rb, cx, cz = (f(k) for k in (1, 2, 3, 4, 5)); z = p[2] - cz; rz = np.where(z > 0, rf, rb); q = (np.abs((p[0] - cx) / rx) ** n + np.abs(z / rz) ** n) ** (1 / n); d = (q - 1) * np.minimum(rx, rz)
    e = np.maximum(R[0, 0] - y, y - R[-1, 0]); return I(d, e, ends) if ends else np.maximum(d, e)
ang = lambda p, cx=0., cz=0.: np.arctan2(p[0] - cx, p[2] - cz)   # 0 is in front
class Grid:
    """The points at which a piece is measured."""
    def __init__(s, lo, hi, h): s.lo = A(lo, float); s.h = h; s.n = np.ceil((A(hi) - s.lo) / h).astype(int) + 1; s.p = [(s.lo[i] + np.arange(s.n[i]) * h).astype('f4').reshape([-1 if k == i else 1 for k in range(3)]) for i in range(3)]
    def rough(s, seed, sx, sy, sz):
        """Soft random hills of the given size in metres, about -2 to 2."""
        k = max(1, int(min(sx, sy, sz) / s.h / 2.5)); m = [int(v / k) + 2 for v in s.n]; v = gaussian_filter(np.random.default_rng(seed).normal(size=m).astype('f4'), [q / s.h / k * .5 for q in (sx, sy, sz)], mode='wrap'); v /= v.std() + 1e-9
        if k == 1: return v[:s.n[0], :s.n[1], :s.n[2]]
        from scipy.ndimage import zoom; return zoom(v, k, order=1)[:s.n[0], :s.n[1], :s.n[2]]

# ------------------------------------------------------------------ heads. The middle of the eyes is at EY
EY = 1.628
HEADS = {  # jaw width, chin, nose length, nose width, brow, cheek, lips, length of the face, age
    'head-m0': dict(jaw=1.04, chin=1.05, nose=1.05, wide=1.05, brow=1., cheek=1., lips=.9, long=1., age=.25, man=1),
    'head-m1': dict(jaw=.94, chin=1.15, nose=1.3, wide=1.1, brow=1.25, cheek=.85, lips=.75, long=1.05, age=1., man=1),
    'head-m2': dict(jaw=1.14, chin=.95, nose=.95, wide=1.3, brow=.85, cheek=1.2, lips=1.1, long=.96, age=.55, man=1),
    'head-f0': dict(jaw=.88, chin=.85, nose=.82, wide=.88, brow=.35, cheek=1.05, lips=1.2, long=.96, age=0., man=0),
    'head-f1': dict(jaw=.98, chin=.85, nose=.92, wide=1., brow=.45, cheek=1.2, lips=1.05, long=.94, age=.35, man=0),
}
def skull(p, o=HEADS['head-m0'], grow=0.):
    q = [p[0], p[1] - EY, p[2]]; c = ell(q, (0, .036, -.012), (.0765 + grow, .080 + grow, .098 + grow)); f = ell(q, (0, -.022 * o['long'], .016), (.0635 + grow, .088 * o['long'] + grow, .072 + grow)); return U(c, f, .03)
def face(p, o, grow=0.):
    q = [np.abs(p[0]), p[1] - EY, p[2]]; L = o['long']; X = q[0]; d = skull(p, o)
    d = U(d, ell(q, (0, -.072 * L, .024), (.049 * o['jaw'], .032, .054)), .03)
    d = U(d, ell(q, (.043 * o['jaw'], -.056 * L, -.004), (.014, .026, .018)), .03)                      # corner of the jaw
    d = U(d, ell(q, (0, -.0965 * L, .066), (.0165 * o['chin'], .0125 * o['chin'], .0125)), .022)        # chin
    d = U(d, ell(q, (.0445, -.020, .055), (.0175, .013 * o['cheek'], .0155 * o['cheek'])), .024)        # cheekbone
    d = U(d, ell(q, (.034, -.042, .058), (.018, .020, .013 + .005 * o['cheek'])), .026)                 # cheek
    d = U(d, cap(q, (.010, .0165, .0815), (.040, .021, .066), .0055 + .0035 * o['brow'], .005 + .002 * o['brow']), .014)
    d = cut(d, ell(q, (.0315, -.001, .0965), (.0165, .0105, .0165)), .013)                              # the hollow of the eye
    n = o['nose']; w = o['wide']; tip = .0985 + .0085 * n
    d = U(d, cap(q, (0, .012, .0815), (0, -.024, tip - .006), .0048 * w, .0068 * w), .010); d = U(d, ell(q, (0, -.0305, tip - .003), (.0088 * w, .0078, .0088)), .006)
    d = U(d, ell(q, (.0112 * w, -.0335, .0925), (.0062 * w, .0068, .0092)), .005); d = cut(d, ell(q, (.0058 * w, -.0405, .0985), (.0032 * w, .0035, .0052)), .003)
    if o['age']: a = o['age']; d = cut(d, cap(q, (.0165 * w, -.036, .0945), (.0305, -.064 * L, .078), .0012, .0010), .008 * a)
    m = -.0655 * L; l = o['lips']   # mouth
    d = U(d, ell(q, (0, m, .078), (.026, .017, .0125)), .012); d = U(d, ell(q, (.0045, m + .0046, .0885), (.0175, .0036 * l + .0008, .0052)), .0042); d = U(d, ell(q, (0, m - .0056, .0875), (.0165, .0044 * l + .0008, .0058)), .0042)
    d = cut(d, ell(q, (0, m - .0004 - X * .03, .0965), (.0225, .0011, .0125)), .0022); d = cut(d, ell(q, (0, m - .0145, .0905), (.013, .0035, .005)), .006); d = cut(d, cap(q, (0, -.044, .0935), (0, m + .0085, .0945), .0009), .004)
    # lids: a shell round the ball of the eye, open in an almond
    e = (.0315, 0., .0715); s = ell(q, e, (.0142,) * 3); u = (X - e[0]) / .0142; up = .0052 * (1 - u * u) - .0002 + u * .0008; lo = -.0040 * (1 - u * u) + u * .0010; y = q[1]
    d = U(d, s, .004); d = cut(d, ell(q, e, (.0126,) * 3)); d = cut(d, np.maximum(np.maximum(y - up, lo - y), np.maximum(e[2] - p[2], np.abs(u) * .0142 - .0135)), .0012); d = U(d, ell(q, e, (.0126,) * 3)); d = cut(d, cap(q, (.0215, .0072, .0862), (.0415, .0075, .0800), .0006), .0022)
    # ears
    t = [X - .0745 - (p[2] + .010) * -.32, y + .008 - (p[2] + .010) * .10, p[2] + .012]; ear = ell(t, (0, 0, 0), (.0068, .0305, .0175)); ear = U(ear, ell(t, (0, .008, -.006), (.0075, .024, .016)), .004); ear = cut(ear, ell(t, (.0068, .004, .0015), (.0058, .0185, .0088)), .003); d = U(d, ear, .005)
    # neck
    N = 1.0 if o['man'] else .84; d = U(d, loft(p, [(1.36, .075 * N, .055, .062, 0, -.022), (1.44, .058 * N, .052 * N, .056, 0, -.020), (1.50, .053 * N, .051 * N, .055, 0, -.016), (1.56, .050 * N, .050 * N, .058, 0, -.016), (1.60, .046, .045, .055, 0, -.016)]), .014)
    if o['man']: d = U(d, ell(q, (0, -.158, .036), (.009, .012, .009)), .012)
    d = U(d, cap(q, (.052, -.05, -.02), (.016, -.21, .022), .009, .008), .02); return d - grow
def paint_face(o):
    def f(P, N, ao):
        x, y, z = np.abs(P[:, 0]), P[:, 1] - EY, P[:, 2]; L = o['long']; w = o['wide']; m = -.0655 * L; n = noise(P * 260, 3); s = .97 + .035 * n + .03 * noise(P * 60, 4); g = lambda cx, cy, cz, r: np.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / r ** 2)
        red = .10 + .35 * g(.040, -.028, .068, .017) + .30 * g(0, -.032, .104, .012) + .22 * g(.078, -.01, -.01, .025) + .12 * g(0, -.098, .078, .014) + .10 * noise(P * 45, 9)
        front = z > .055; e = np.sqrt((x / .0200) ** 2 + ((y - m - .0002) / (.0098 if o['lips'] > 1 else .0082)) ** 2); lip = smooth(1.12, .86, e) * front; red += lip * (.62 if o['man'] else .85); s = s * (1 - .10 * lip); s *= 1 - .45 * np.exp(-((y - m + .0004) / .0011) ** 2) * (x < .023) * front
        u = (x - .0315) / .0155; near = (np.abs(u) < 1.12) & front; up = .0052 * (1 - u * u); lo = -.0040 * (1 - u * u); s *= 1 - near * (.62 * np.exp(-((y - up - .0006) / .0013) ** 2) + .22 * np.exp(-((y - lo + .0006) / .0010) ** 2)); s *= 1 - near * .12 * np.exp(-((y - up - .004) / .0035) ** 2); red += near * .22 * np.exp(-((y - lo + .002) / .004) ** 2)
        s *= 1 - .10 * g(.030, -.015, .082, .012) * (1 + o['age'])
        by = .0205 + .006 * np.clip((x - .010) / .022, 0, 1) - .006 * smooth(.034, .050, x); th = (.0040 if o['man'] else .0024) * (1 - .55 * smooth(.030, .049, x)); brow = np.exp(-((y - by) / th) ** 2) * smooth(.007, .012, x) * smooth(.051, .044, x) * front * (.8 + .5 * noise(np.stack([P[:, 0] * 500 + P[:, 1] * 900, P[:, 1] * 120, P[:, 2] * 0], 1), 6)); hair = np.clip(brow * (1. if o['man'] else .8), 0, 1)
        if o['man']: st = smooth(-.030, -.058, y) * smooth(-.012, .03, z) * smooth(-.150, -.115, y) * (1 - lip) * (1 - g(.040, -.03, .068, .016)); hair = np.maximum(hair, st * (.16 + .10 * n)); s *= 1 - .05 * st
        s *= 1 - .10 * o['age'] * np.clip(noise(np.stack([P[:, 0] * 14, y * 330, P[:, 2] * 14], 1), 8), 0, 1) * smooth(.030, .045, y)
        nos = g(.0058 * w, -.0405, .0985, .0036); s *= 1 - .6 * nos; return s * (.45 + .55 * ao), hair, red
    return f

def eye(n):
    """What shows between the lids: a curved almond of n x n/2 cells, a hair's breadth in front of the head, so that it stays whole on a light mesh."""
    u, v = np.meshgrid(np.linspace(-1, 1, n + 1), np.linspace(0, 1, n // 2 + 1), indexing='ij'); up = .0053 * (1 - u * u) + .0008 * u; lo = -.0041 * (1 - u * u) + .0008 * u; x = .0125 * u; y = lo + (up - lo) * v; z = .0706 + np.sqrt(.0150 ** 2 - x * x - y * y); m = n // 2 + 1; i = (np.arange(n)[:, None] * m + np.arange(m - 1)[None]).ravel()
    return np.stack([.0315 + x, EY + y, z], -1).reshape(-1, 3), np.concatenate([np.stack([i, i + m, i + m + 1], 1), np.stack([i, i + m + 1, i + 1], 1)])
def paint_eye(P, N, ao):
    r = np.hypot(P[:, 0] - .0312, P[:, 1] - EY - .0004) * (P[:, 2] > .0715) + (P[:, 2] <= .0715); a = np.arctan2(P[:, 1] - EY, P[:, 0] - .0312); iris = smooth(.0061, .0055, r); s = np.where(iris > .5, .42 + .10 * np.sin(a * 23) + .16 * smooth(.003, .0052, r), .97 - .12 * smooth(.006, .012, r)); s = s * (1 - .55 * np.exp(-((r - .0058) / .0006) ** 2)); s = np.where(r < .0024, .10, s); gl = np.exp(-((P[:, 0] - .0295) ** 2 + (P[:, 1] - EY - .0024) ** 2) / .0010 ** 2); s = np.maximum(s, 1.15 * gl); s *= 1 - .45 * smooth(.0012, .0052, P[:, 1] - EY); return s, iris * (r > .0022) * (1 - gl), .06 * (1 - iris)

def hand(p, G):
    x, y, z = p; c = .272; d = box([x - c - (y - .81) * .10, y, z], (0, .815, .026), (.0125, .040, .035), .012); d = U(d, cap(p, (c + .004, .90, .020), (c + .002, .85, .024), .024, .026), .02)
    for zz, L, r in ((.051, .072, .0082), (.0325, .080, .0086), (.0145, .075, .0082), (-.002, .060, .0072)):
        a = (c, .782, zz); b = (c - .006, .782 - L * .48, zz + .003); e = (c - .024, .782 - L * .95, zz + .009); f = U(cap(p, a, b, r, r * .94), cap(p, b, e, r * .94, r * .78), .004); d = U(d, f, .0035)
    t1, t2, t3 = (c - .004, .845, .050), (c - .012, .808, .076), (c - .020, .775, .083); return U(d, U(cap(p, t1, t2, .0125, .0098), cap(p, t2, t3, .0098, .0080), .004), .010)
def paint_hand(P, N, ao): n = noise(P * 230, 2); tip = smooth(.735, .715, P[:, 1]); return (.96 + .04 * n) * (.35 + .65 * ao), 0 * ao, .16 + .30 * tip + .14 * np.exp(-((P[:, 1] - .782) / .008) ** 2) + .08 * noise(P * 40, 5)

# ------------------------------------------------------------------ cloth
def folds(G, seed, k=1.): return k * (.55 * G.rough(seed, .05, .025, .05) + .45 * G.rough(seed + 1, .09, .05, .09))
TORSO = [(.90, .176, .140, .142, 0, -.012), (.96, .160, .128, .126, 0, -.014), (1.02, .143, .122, .108, 0, -.016), (1.10, .150, .130, .108, 0, -.018), (1.22, .172, .130, .122, 0, -.022), (1.32, .182, .112, .122, 0, -.024), (1.38, .176, .088, .108, 0, -.024), (1.425, .136, .068, .086, 0, -.022), (1.462, .076, .058, .066, 0, -.018), (1.505, .0665, .062, .068, 0, -.014)]
def torso(p, grow=0.): r = [(y, rx + grow, f + grow, b + grow, x, z) for y, rx, f, b, x, z in TORSO]; return loft(p, r, .012, 2.25)
front = lambda y: np.interp(y, [r[0] for r in TORSO], [r[2] + r[5] for r in TORSO])
def doublet(p, G):
    x, y, z = p; d = torso(p) + folds(G, 11, .0016) * smooth(1.32, 1.05, y) + .0022 * np.sin((y - 1.0) * 160 + 6 * np.abs(x)) * np.exp(-((y - 1.045) / .035) ** 2) * smooth(.05, .14, np.abs(x)); a = ang(p, 0, -.014)
    d = U(d, ell([np.abs(x), y, z], (.150, 1.385, -.022), (.058, .040, .062)), .03)
    d = d + .006 * smooth(.985, .955, y) * (np.abs(np.sin(a * 5)) < .10)   # slits between the tabs below the belt
    b = loft(p, [(.985, .150, .128, .117, 0, -.015), (1.018, .1475, .1265, .113, 0, -.016)], .004, 2.25) - .0045; d = U(d, b)
    d = d + .0022 * (np.abs(x) < .0022) * (z > 0) * (y > 1.0); d = U(d, np.maximum(torso(p, .0028), np.abs(np.abs(x) - .013 - .0) - .0045) + 9 * (z < 0) + 9 * (y < 1.02), .001)
    for i in range(12): yy = 1.045 + i * .0375; d = U(d, ell(p, (.0045, yy, front(yy) + .0035), (.0062, .0062, .0055)), .001)
    return U(d, box(p, (0, 1.0015, front(1.0) + .006), (.019, .017, .0035), .002))
def paint_doublet(P, N, ao):
    x, y, z = P.T; a = np.arctan2(x, z + .014); f = z > 0; seam = lambda u, w: np.abs(u) < w; m = np.zeros(len(P)); ax = np.abs(x)
    m[seam(ax - .013, .005) & f & (y > 1.02)] = 1; k = .045 + (y - 1.02) * .19; m[seam(ax - k, .0062) & f & (y > 1.02) & (y < 1.40)] = 1; m[seam(ax - k * .9, .0062) & ~f & (y > 1.02) & (y < 1.42)] = 1; m[(y > 1.488)] = 1; m[(y < .912) & (y > .904)] = 1
    s = .90 + .05 * noise(P * 420, 1) + .07 * noise(P * 18, 2); belt = (y > .984) & (y < 1.0195); s = np.where(belt, .30 + .05 * noise(P * 200, 5), s); m[belt] = 0; bk = belt & f & (ax < .020); ring = bk & ((ax > .0125) | (np.abs(y - 1.0015) > .0105)); s[ring] = 1.05; m[ring] = 1
    i = np.round((y - 1.045) / .0375); bt = f & (np.hypot(x - .0045, y - 1.045 - i * .0375) < .0068) & (i >= 0) & (i < 12); s[bt] = 1.0; m[bt] = 1; s = s * (1 - .25 * smooth(.925, .895, y)); return s * (.30 + .70 * ao), m, 0 * s
ARM = [(1.432, .030, .034, .036, .176, -.022), (1.41, .054, .056, .058, .184, -.022), (1.36, .063, .062, .064, .200, -.022), (1.27, .060, .058, .060, .220, -.020), (1.18, .056, .054, .056, .236, -.016), (1.11, .053, .051, .054, .247, -.010), (1.03, .050, .049, .049, .256, 0), (.95, .042, .042, .040, .264, .012), (.888, .034, .036, .034, .270, .020)]
def wrinkle(G, seed):   # cloth gathers round the elbow
    x, y, z = G.p; return (.0030 * G.rough(seed, .045, .016, .045) * (.35 + .9 * np.exp(-((y - 1.10) / .075) ** 2)) + .0016 * G.rough(seed + 1, .03, .045, .03)) * smooth(.885, .93, y)
def sleeve(p, G):
    d = loft(p, ARM, .012) + wrinkle(G, 21); a = ang(p, .2, -.022)
    w = [(1.300, .062, .062, .064, .213, -.021), (1.325, .076, .074, .077, .209, -.022), (1.375, .078, .075, .078, .200, -.022), (1.415, .060, .060, .062, .188, -.022), (1.436, .030, .034, .034, .176, -.022)]; d = U(d, loft(p, w, .01) - .0035 * np.abs(np.sin(a * 6)), .004)
    return U(d, loft(p, [(.884, .0385, .0405, .0385, .2705, .020), (.905, .040, .042, .040, .2685, .018)], .004), .001)
def paint_sleeve(P, N, ao):
    x, y, z = P.T; a = np.arctan2(x - .2, z + .022); m = ((np.abs(np.sin(a * 6)) < .30) & (y > 1.318) & (y < 1.40)) | (y < .9065) | (np.abs(np.arctan2(x - .24, z + .01) - 1.2) < .05) & (y < 1.29); s = .90 + .05 * noise(P * 420, 1) + .07 * noise(P * 18, 7); return s * (.32 + .68 * ao), m * 1., 0 * s
def sleeve_gown(p, G): return U(loft(p, [(y, rx * (1.0 if y < 1.1 else .96), f * .97, b * .97, x - (.008 if y > 1.2 else 0), z) for y, rx, f, b, x, z in ARM], .012) + wrinkle(G, 23) * .9, loft(p, [(1.335, .062, .062, .064, .196, -.022), (1.36, .070, .068, .070, .191, -.022), (1.40, .061, .061, .063, .182, -.022), (1.43, .032, .034, .036, .170, -.022)], .01) - .002 * np.abs(np.sin(ang(p, .19, -.022) * 9)), .004)
def paint_gownsleeve(P, N, ao): y = P[:, 1]; s = .90 + .05 * noise(P * 420, 1) + .07 * noise(P * 18, 7); m = (np.abs(y - .912) < .006) | (np.abs(y - 1.334) < .005); return s * (.32 + .68 * ao), m * 1., 0 * s
def cuff(p, G): a = ang(p, .271, .021); y = p[1]; k = smooth(.893, .862, y); return loft([p[0], y, p[2]], [(.860, .050, .052, .050, .272, .023), (.872, .047, .049, .047, .2715, .022), (.892, .037, .039, .037, .270, .020), (.90, .034, .036, .034, .2695, .020)], .003) + .0055 * k * np.sin(a * 13)
def linen(P, N, ao): s = .95 + .04 * noise(P * 380, 1) + .03 * noise(P * 25, 2); return s * (.40 + .60 * ao), 0 * s, 0 * s

def hose(p, G): return loft(p, [(.05, .033, .040, .040, .092, -.018), (.10, .034, .038, .042, .092, -.020), (.17, .040, .042, .050, .093, -.022), (.29, .054, .050, .064, .094, -.026), (.40, .050, .050, .054, .094, -.018), (.47, .051, .055, .048, .094, -.008), (.55, .060, .063, .058, .094, -.008), (.70, .075, .080, .076, .093, -.010)], .01) + .0014 * G.rough(31, .04, .012, .04) * (.3 + np.exp(-((p[1] - .47) / .05) ** 2) + np.exp(-((p[1] - .10) / .03) ** 2))
def paint_hose(P, N, ao): y = P[:, 1]; s = .92 + .05 * noise(P * A([500, 90, 500]), 1) + .05 * noise(P * 22, 2); g = np.abs(y - .425) < .012; return s * (.35 + .65 * ao) * (1 - .3 * smooth(.14, .06, y)), g * 1., 0 * s
def turn(p): return p[0] - .092 - np.maximum(p[2] + .02, 0) * .13
def shoe(p, G, boot=False):
    x = turn(p); q = [x, p[1], p[2]]; d = U(ell(q, (0, .040, -.030), (.0345, .048, .044)), ell(q, (.001, .026, .078), (.0415, .034, .078)), .045); d = U(d, ell(q, (0, .055, .020), (.030, .036, .045)), .03); d = np.maximum(d, .0085 - p[1])
    s = U(ell(q, (0, .0, -.028), (.038, .05, .049)), ell(q, (.001, .0, .078), (.0445, .05, .081)), .045); s = np.maximum(np.maximum(s, -p[1] + .001), p[1] - .0115); d = U(d, s, .0015); d = U(d, box(q, (0, .012, -.045), (.027, .012, .026), .004))
    if boot:
        w = G.rough(33, .05, .018, .05) * .0030; d = U(d, loft(p, [(.05, .041, .046, .046, .092, -.020), (.12, .043, .046, .050, .092, -.021), (.28, .062, .058, .071, .094, -.026), (.40, .061, .060, .064, .094, -.018), (.44, .066, .068, .062, .094, -.012)], .008) + w, .02)
        return U(d, loft(p, [(.425, .066, .068, .063, .094, -.013), (.45, .083, .086, .078, .094, -.011), (.50, .093, .098, .084, .095, -.006), (.535, .096, .102, .086, .095, -.004)], .008) + .5 * w, .004)
    d = np.maximum(d, (p[1] - .092) + np.maximum(p[2] - .02, 0) * .5); return U(d, cut(box(q, (0, .070, .040), (.017, .010, .024), .006), box(q, (0, .06, .04), (.012, .012, .03), .004)))
def paint_shoe(P, N, ao): y = P[:, 1]; s = .95 + .10 * noise(P * 90, 1) + .06 * noise(P * 300, 2); s *= 1 - .45 * (y < .0125) ; s = s * (1 - .15 * smooth(.05, .015, y)); up = y > .43; return s * (.35 + .65 * ao) * np.where(up, 1.25, 1), 0 * s, 0 * s
def breeches(p, G):
    x, y, z = np.abs(p[0]), p[1], p[2]; q = [x, y, z]; a = ang(q, .10, -.014); d = loft(q, [(.455, .061, .064, .060, .094, -.010), (.475, .062, .065, .061, .094, -.010), (.515, .082, .084, .080, .097, -.012), (.62, .104, .106, .104, .102, -.014), (.74, .114, .120, .124, .102, -.014), (.86, .108, .124, .128, .094, -.014), (.95, .088, .112, .112, .078, -.014), (1.0, .075, .105, .098, .068, -.015)], .01)
    k = smooth(.47, .52, y) * smooth(1.0, .9, y); d = d + k * (.0050 * np.abs(np.sin(a * 6)) + .0030 * G.rough(41, .03, .10, .03) + .002 * G.rough(42, .06, .04, .06)); d = U(d, loft(q, [(.445, .0605, .063, .0595, .094, -.010), (.475, .0635, .066, .0625, .094, -.010)], .004)); return U(d, ell(q, (0, .80, -.022), (.05, .10, .092)), .03)
def paint_breeches(P, N, ao): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; a = np.arctan2(x - .10, z + .014); m = (np.abs(np.sin(a * 6)) < .17) & (y > .50) & (y < .93) | (y < .476); s = .90 + .05 * noise(P * 420, 1) + .09 * noise(P * 16, 2); return s * (.30 + .70 * ao) * (1 - .3 * smooth(.88, .95, y)), m * 1., 0 * s

def collar(p, G):
    x, y, z = p; a = ang(p, 0, -.012); d = loft(p, [(1.452, .098, .098, .088, 0, -.012), (1.468, .092, .092, .086, 0, -.012), (1.492, .075, .074, .078, 0, -.013), (1.512, .0665, .066, .072, 0, -.014)], .004); d = np.maximum(d, -loft(p, [(1.40, .085, .085, .078, 0, -.012), (1.463, .080, .080, .076, 0, -.012), (1.54, .060, .060, .066, 0, -.014)], .001)); return np.maximum(d, .008 + (1.506 - y) * .55 - np.abs(x) - 9 * (z < 0)) + .001 * np.sin(a * 7)
def ruff(p, G):
    x, y, z = p; Y = y - 1.497 - (z + .012) * -.10; r = np.sqrt((x / 1.) ** 2 + (z + .012) ** 2); a = ang(p, 0, -.012); k = smooth(.065, .125, r); w = .0125 * k * np.sin(a * 26); t = .0042 + .0035 * (1 - k); d = np.abs(Y - w) - t; d = np.maximum(d * .55, np.maximum(r - .150, .058 - r)); return U(d, np.maximum(np.abs(r - .070) - .006, np.abs(Y) - .016), .003)
BOD = [(.985, .122, .100, .096, 0, -.014), (1.04, .121, .102, .092, 0, -.016), (1.12, .134, .112, .100, 0, -.018), (1.20, .149, .131, .108, 0, -.020), (1.27, .156, .138, .112, 0, -.022), (1.34, .160, .116, .114, 0, -.024), (1.385, .152, .088, .104, 0, -.024), (1.42, .118, .066, .084, 0, -.022), (1.455, .068, .054, .062, 0, -.018), (1.488, .058, .055, .061, 0, -.014)]
def bodice(p, G):
    x, y, z = p; d = loft(p, BOD, .010, 2.2) + folds(G, 51, .0011); q = [np.abs(x), y, z]; d = U(d, ell(q, (.055, 1.262, .070), (.052, .050, .040)), .03); d = U(d, ell(q, (.132, 1.385, -.022), (.050, .036, .056)), .03)
    v = np.maximum(loft([x, y, z], [(.90, .150, .143, .10, 0, -.014), (.985, .128, .112, .096, 0, -.014), (1.05, .122, .104, .092, 0, -.016)], .004), .905 + np.abs(x) * 1.15 - y); v = np.maximum(v, -z); d = U(d, v, .006); return d + .0018 * (np.abs(x) < .0018) * (z > 0) * (y < 1.33)
def paint_bodice(P, N, ao):
    x, y, z = P.T; ax = np.abs(x); f = z > 0; s = .90 + .05 * noise(P * 420, 1) + .06 * noise(P * 18, 2); low = 1.335 + .010 * np.cos(ax * 20); part = ((y > low) & (ax < .088 - (y - 1.335) * .25)) | (y > 1.462); m = part * 1.; edge = (np.abs(y - low) < .0045) & (ax < .092) & f; s = np.where(edge & f, .35, s); m = np.where(edge, 1, m); k = .012 + (y - .95) * .20
    line = f & (np.abs(ax - k) < .0048) & (y < 1.33) & (y > .93); m = np.where(line, 1, m); lace = f & (ax < k - .006) & (y < 1.33) & (np.abs(np.abs((y * 28 + ax * 26) % 1 - .5) - .5) < .07) & (y > .95); s = np.where(lace, s * .45, s); return s * (.32 + .68 * ao), m, 0 * s
SK = [(.028, .325, .310, .330, 0, -.015), (.06, .322, .307, .327, 0, -.015), (.30, .285, .268, .292, 0, -.015), (.60, .248, .228, .252, 0, -.015), (.82, .216, .192, .214, 0, -.015), (.92, .182, .158, .176, 0, -.015), (.98, .140, .118, .124, 0, -.015), (1.01, .124, .104, .098, 0, -.015)]
def pleat(p): a = ang(p, 0, -.015); y = p[1]; w = a + .10 * np.sin(3 * a + 1) + .05 * np.sin(y * 7 + 2 * a); return smooth(1.0, .55, y) * (.0135 * np.sin(w * 15) + .008 * np.sin(w * 8 + 1.3)) + .004 * np.sin(w * 30) * smooth(.80, .97, y)
def skirt(p, G): return loft(p, SK, .008) - pleat(p) + .0028 * G.rough(61, .07, .12, .07) * smooth(.95, .8, p[1])
def paint_skirt(P, N, ao): y = P[:, 1]; s = .90 + .04 * noise(P * 420, 1) + .08 * noise(P * 9, 2); m = ((y > .052) & (y < .078)) | ((y > .092) & (y < .098)); s = s * (1 - .28 * smooth(.16, .03, y)) * (1 - .25 * smooth(.93, 1.0, y)); return s * (.28 + .72 * ao), m * 1., 0 * s
def apron(p, G, man=False):
    x, y, z = p; w = .115 + (1.0 - y) * (.13 if not man else .10)
    if man: b = loft(p, [(.50, .200, .182, .15, 0, -.012), (.70, .205, .172, .15, 0, -.012), (.88, .196, .158, .146, 0, -.012), (.97, .166, .141, .13, 0, -.014), (1.03, .150, .134, .114, 0, -.016)], .003) + .007 * np.sin(x * 50 + 1.5 * np.sin(y * 9)) * smooth(1.0, .7, y)
    else: b = loft(p, [(max(r[0], .20), *[v + .021 for v in r[1:4]], *r[4:]) if r[0] > .1 else (.20, .320, .303, .315, 0, -.015) for r in SK[1:]], .003) - pleat(p) * .55
    d = np.maximum(np.maximum(b, -(b + .011)), np.maximum(np.abs(x) - w, -z)) + .0015 * G.rough(71, .06, .10, .06); T = (loft(p, [(.972, .152 if not man else .170, .131 if not man else .147, .134, 0, -.015), (1.002, .140 if not man else .161, .120 if not man else .142, .122, 0, -.015)], .003)); return U(d, np.maximum(T, -(T + .009)))
def tabard(p, G): x, y, z = p; b = loft(p, [(.70, .215, .185, .185, 0, -.012), (.90, .200, .165, .165, 0, -.012), (1.02, .180, .148, .140, 0, -.016), (1.22, .192, .153, .144, 0, -.022), (1.33, .200, .133, .143, 0, -.024), (1.395, .190, .100, .122, 0, -.024), (1.442, .130, .080, .096, 0, -.022), (1.462, .090, .070, .078, 0, -.02)], .003, 2.3) + .007 * np.sin(x * 42 + 1) * smooth(1.2, .8, y); return np.maximum(np.maximum(b, -(b + .011)), np.abs(x) - .150 - .02 * smooth(1.2, .8, y))
def paint_tabard(P, N, ao): x, y, z = P.T; ax = np.abs(x); s = .92 + .05 * noise(P * 420, 1) + .06 * noise(P * 14, 2); m = (ax > .150 + .02 * np.clip((1.2 - y) / .4, 0, 1) - .016) | (y < .722) | ((np.abs(y - 1.17) < .017) & (ax < .070)) | ((ax < .017) & (np.abs(y - 1.17) < .078)); return s * (.35 + .65 * ao), m * 1., 0 * s
def cloak(p, G, short=False):
    x, y, z = p; end = .74 if short else .36; a = np.pi - np.abs(ang(p, 0, -.02)); k = smooth(1.34, .9, y); w = a * np.sign(x); f = k * (.017 * np.sin(w * 11 + .8 * np.sin(y * 5)) + .009 * np.sin(w * 19 + 2)) + .0025 * G.rough(81, .06, .12, .06)
    wide = 1 if not short else .97; rows = [(end, .335 * wide, .22, .300, 0, -.02), (.60, .322, .21, .280, 0, -.02), (.85, .300, .20, .245, 0, -.02), (1.10, .280, .175, .205, 0, -.02), (1.28, .262, .140, .172, 0, -.02), (1.37, .225, .110, .142, 0, -.022), (1.425, .152, .088, .106, 0, -.022), (1.470, .092, .078, .082, 0, -.018), (1.495, .088, .078, .080, 0, -.016)]; rows = [r for r in rows if r[0] >= end]
    b = loft(p, rows, .003) - f; open_ = np.interp(np.asarray(y), [end, .9, 1.2, 1.36, 1.44, 1.5], [1.28, 1.40, 1.62, 1.95, 2.45, 2.6]); d = np.maximum(np.maximum(b, -(b + .012)), (a - open_) * .2); return d
def paint_cloak(end): 
    def f(P, N, ao): x, y, z = P.T; a = np.pi - np.abs(np.arctan2(x, z + .02)); op = np.interp(y, [end, .9, 1.2, 1.36, 1.44, 1.5], [1.28, 1.40, 1.62, 1.95, 2.45, 2.6]); m = (y < end + .022) | ((a > op - .075) & (y < 1.45)) | (y > 1.514); s = .90 + .05 * noise(P * 420, 1) + .07 * noise(P * 9, 2); return s * (.28 + .72 * ao), m * 1., 0 * s
    return f

# ------------------------------------------------------------------ hair, beards
M0 = HEADS['head-m0']
def strands(p, k, seed=1): a = ang(p, 0, -.012); y = p[1]; return k * (np.sin(a * 34 + 5 * np.sin(y * 34 + seed) + 3 * np.sin(a * 5 + seed)) * .6 + np.sin(a * 61 + 6 * np.sin(y * 21 + 2 * seed)) * .4)
def scalp(p, thick, nape=-.075, brow=.062, k=.004):
    x, y, z = np.abs(p[0]), p[1] - EY, p[2]; s = skull(p, M0, 0); edge = brow - 1.1 * smooth(.055, .010, z) * (brow - .004) + smooth(-.005, -.030, z) * (nape - .0); edge = np.where(z > .055, brow + (x - .02) * .15, edge); side = ell([x, y, z], (.078, -.010, -.002), (.02, .030, .020)); return cut(I(s - thick, (edge - y) * .8, k), side, .004)
def hair_short(p, G): return scalp(p, .0125 + .006 * smooth(EY + .02, EY + .10, p[1])) + strands(p, .0016) + .0022 * G.rough(91, .025, .025, .025)
def hair_curly(p, G): return scalp(p, .021, nape=-.085, brow=.056, k=.010) + .0052 * G.rough(92, .016, .016, .016) + .003 * G.rough(93, .03, .03, .03)
def hair_long(p, G):
    x, y, z = p; d = scalp(p, .0145 + .006 * smooth(EY + .02, EY + .10, y), nape=-.09, brow=.060); b = loft(p, [(1.425, .090, .05, .092, 0, -.022), (1.47, .101, .06, .100, 0, -.022), (1.55, .100, .06, .104, 0, -.020), (1.64, .094, .06, .108, 0, -.014), (1.70, .080, .05, .09, 0, -.012)], .02); b = np.maximum(b, z - .004 - .10 * np.maximum(1.60 - y, 0)); d = U(d, b, .012); return d + strands(p, .0028) + .0032 * G.rough(94, .03, .07, .03)
def hair_bun(p, G): d = scalp(p, .0115 + .005 * smooth(EY + .02, EY + .10, p[1]), nape=-.062, brow=.066); b = ell(p, (0, EY + .030, -.128), (.043, .041, .034)); a = np.arctan2(p[0], p[1] - EY - .03); return U(d + strands(p, .0012, 3), b + .0028 * np.sin(a * 3 + np.sqrt(p[0] ** 2 + (p[1] - EY - .03) ** 2) * 260), .006)
def paint_hair(P, N, ao): a = np.arctan2(P[:, 0], P[:, 2] + .012); y = P[:, 1]; st = noise(np.stack([a * 42 + 2 * noise(P * 25, 3), y * 9, a * 0], 1), 1) + .5 * noise(np.stack([a * 90, y * 12, a * 0], 1), 2); return (.92 + .20 * st + .10 * smooth(EY + .03, EY + .11, y)) * (.30 + .70 * ao), 0 * a, 0 * a
def beard(p, G, full):
    o = HEADS['head-m0']; x, y, z = np.abs(p[0]), p[1] - EY, p[2]; d = face(p, o) - (.0095 if full else .0062)
    if full: d = U(d, loft([p[0], p[1], p[2]], [(EY - .195, .014, .012, .012, 0, .070), (EY - .165, .034, .026, .026, 0, .062), (EY - .125, .052, .040, .045, 0, .048), (EY - .085, .060, .046, .05, 0, .040)], .01), .02)
    top = np.interp(np.asarray(x), [0, .022, .034, .050, .066, .09], [-.074, -.066, -.048, -.036, -.010, .012]); d = I(d, (y - top) * .9, .003); d = np.maximum(d, -.150 - y if not full else -.21 - y); d = np.maximum(d, (.000 + (-.02 - y) * .10 - z) if not full else (-.004 + (-.02 - y) * .12 - z)); m = moustache(p, G, .8); d = U(d, m, .004); d = U(d, np.maximum(face(p, o) - .0055, np.maximum(np.abs(x - .0275) - .006, np.abs(y + .068) - .016)), .004); return d + .0014 * G.rough(95, .006, .022, .006)
def moustache(p, G, k=1.): q = [np.abs(p[0]), p[1] - EY, p[2]]; return U(cap(q, (.002, -.0535, .0965), (.018, -.0575, .0885), .0050 * k, .0048 * k), cap(q, (.018, -.0575, .0885), (.034, -.0670 if k < 1 else -.062, .073), .0046 * k, .0022), .004) + .0006 * np.sin(q[0] * 1900 + q[1] * 900)
def paint_beard(P, N, ao): st = noise(P * A([420, 60, 420]), 1); return (.90 + .22 * st) * (.35 + .65 * ao), 0 * st, 0 * st

# ------------------------------------------------------------------ hats
def tip(p, c, rx=0., rz=0.): x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]; y, z = y * math.cos(rx) - z * math.sin(rx), y * math.sin(rx) + z * math.cos(rx); return [x * math.cos(rz) - y * math.sin(rz), x * math.sin(rz) + y * math.cos(rz), z]
def hat_flat(p, G): q = tip(p, (0, EY + .068, -.010), -.10, .05); a = ang(q); r = np.sqrt(q[0] ** 2 + q[2] ** 2); d = loft(q, [(-.006, .100, .112), (.004, .134, .142), (.012, .137, .145), (.018, .122, .13)], .004) + .001 * np.sin(a * 9); c = loft(q, [(.008, .096, .108), (.030, .118, .126), (.052, .122, .130), (.072, .096, .104), (.080, .05, .055)], .012) - .0038 * np.sin(a * 17 + 2 * np.sin(a * 2)) * smooth(.02, .09, r) + .002 * G.rough(96, .03, .02, .03); return U(U(d, c, .003), ell(q, (0, .080, 0), (.010, .006, .010)), .003)
def paint_hat(band):
    def f(P, N, ao): y = P[:, 1] - EY; s = .92 + .06 * noise(P * 300, 1) + .08 * noise(P * 22, 2); m = band(P, y); return s * (.32 + .68 * ao), m * 1., 0 * s
    return f
def hat_brim(p, G): q = tip(p, (0, EY + .062, -.010), -.06, -.05); x, y, z = q; r = np.sqrt(x ** 2 + z ** 2); up = .55 * np.maximum(r - .10, 0) * np.clip(x / (r + 1e-6), 0, 1) ** 2 - .10 * np.maximum(r - .1, 0) + .012 * np.sin(ang(q) * 2 + .7) * smooth(.1, .19, r); b = np.maximum(np.abs(y - up) - .0045, r - .186); c = loft(q, [(-.004, .094, .107), (.02, .093, .106), (.075, .086, .097), (.105, .078, .087), (.116, .060, .068)], .016) + .012 * np.exp(-((x) / .022) ** 2) * smooth(.07, .116, y); return U(b, c, .006) + .001 * G.rough(97, .04, .03, .04)
def hat_tall(p, G): q = tip(p, (0, EY + .062, -.010), -.05, .03); x, y, z = q; r = np.sqrt(x ** 2 + z ** 2); up = .18 * np.maximum(r - .1, 0) * np.abs(x) / (r + 1e-6); return U(np.maximum(np.abs(y - up) - .0045, r - .150), loft(q, [(-.004, .094, .107), (.03, .092, .104), (.12, .076, .084), (.185, .066, .072), (.198, .052, .057)], .014), .006) + .0012 * G.rough(98, .04, .03, .04)
def hat_coif(p, G):
    x, y, z = np.abs(p[0]), p[1] - EY, p[2]; s = skull(p, M0, 0); b = I(s - .020, (z - .050 + np.maximum(.045 - y, 0) * .52), .003); b = I(b, -.075 + z * .25 - y, .004); b = U(b, ell([x, y, z], (0, .045, -.085), (.066, .062, .055)), .02); a = np.arctan2(y, x); k = z - .050 + np.maximum(.045 - y, 0) * .52; return b - .0035 * np.exp(-((k + .004) / .006) ** 2) * (1 + .5 * np.sin(np.sqrt((y - .02) ** 2 + x * x) * 90 + a * 34)) + .0012 * G.rough(99, .02, .02, .02)
def hat_hood(p, G):
    x, y, z = np.abs(p[0]), p[1] - EY, p[2]; s = skull(p, M0, 0); s = U(s - .030, loft(p, [(1.40, .150, .10, .130, 0, -.024), (1.45, .118, .092, .112, 0, -.022), (1.52, .092, .075, .092, 0, -.016), (1.60, .090, .07, .09, 0, -.012)], .008), .03); hole = ell([x, y, z], (0, -.004, .095), (.070, .100, .088)); d = cut(s, hole, .008); return d + .0028 * G.rough(100, .035, .05, .035)
def hat_helmet(p, G):
    q = tip(p, (0, EY + .058, -.008)); x, y, z = q; r = np.sqrt((x / .148) ** 2 + (z / .195) ** 2); up = .060 * np.abs(z / .19) ** 2.2 - .012 * np.abs(x / .15); d = U(np.maximum(np.abs(y - up) - .0032, (r - 1) * .13), loft(q, [(-.004, .097, .112), (.03, .096, .110), (.08, .078, .092), (.112, .040, .052), (.122, .014, .02)], .01), .004)
    d = U(d, np.maximum(np.abs(x) - .0036, ell([0 * x, y, z], (0, .068, 0), (1, .090, .114))), .008); a = ang(q); return U(d, np.maximum(np.abs(np.sin(a * 8)) * .035 - .004, np.maximum(np.abs(y - .012) - .005, loft(q, [(-.02, .101, .116), (.04, .099, .113)], .002))), .002)
def paint_steel(P, N, ao): s = .86 + .10 * noise(P * A([60, 260, 60]), 1) + .10 * noise(P * 30, 2); return s * (.35 + .65 * ao), 0 * s, 0 * s
def feather(p, G):
    t = np.linspace(0, 1, 15); C = np.stack([.098 + .045 * np.sin(t * 2.6), EY + .085 + .155 * np.sin(t * 2.2), .040 - .30 * t * t - .01 * t], 1); W = .030 * np.sin(np.clip(t * 1.2 + .12, 0, 1) * np.pi) + .004; d = None
    for i in range(14):
        a, b = C[i], C[i + 1]; e = [cap([(p[0] - a[0]) * 1. + a[0], p[1], p[2]], a, b, .0022)]; v = b - a; L = v @ v; k = np.clip(((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1] + (p[2] - a[2]) * v[2]) / L, 0, 1); q = [p[j] - a[j] - v[j] * k for j in range(3)]; s = A([.45, .75, -.35]); s = s - v * (s @ v) / L; s /= np.linalg.norm(s); n = np.cross(v / math.sqrt(L), s); u = q[0] * s[0] + q[1] * s[1] + q[2] * s[2]; h = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; o = q[0] * v[0] + q[1] * v[1] + q[2] * v[2]; w = W[i] + (W[i + 1] - W[i]) * k; g = np.sqrt((u / w * .0062) ** 2 + (h - .10 * u * np.abs(u) / .03) ** 2 + o * o / L) - .0062; g = U(g, e[0]); d = g if d is None else U(d, g, .003)
    return d + .0007 * np.sin((p[1] * .8 + p[2] * 1.3 + p[0] * .5) * 600)
def paint_feather(P, N, ao): s = .95 + .10 * np.sin((P @ A([.5, .8, 1.3])) * 900) * .5; return s * (.5 + .5 * ao), smooth(-.05, -.26, P[:, 2]) * .7, 0 * s

# ------------------------------------------------------------------ things to carry. The hand is at HX
HX = .262
def rod(y0, y1): return lambda p, G: loft(p, [(y0, .0135, .0135, .0135, -HX, .052), (y0 + .05, .0155, .0155, .0155, -HX, .052), (y1, .0135, .0135, .0135, -HX, .052)], .004) + .0010 * G.rough(110, .03, .2, .03)
def wood(P, N, ao): s = .90 + .16 * noise(P * A([160, 7, 160]), 1); return s * (.5 + .5 * ao), 0 * s, 0 * s
def blade(p, G):
    q = [p[0] + HX, p[1], p[2] - .052]; y, z = q[1], q[2]; thin = lambda w: np.abs(q[0]) - w; d = np.maximum(loft(q, [(2.30, .010, .016), (2.42, .009, .024), (2.72, .002, .002)], .003), 0 * y - 1); ax = np.maximum(thin(.0045 - np.clip((z - .1) * .02, 0, .003)), np.maximum(np.maximum(np.sqrt((y - 2.175) ** 2 + (z - .06) ** 2) - .165, .0 - z), .115 - np.sqrt((np.abs(y - 2.175) - .175) ** 2 + (z - .06) ** 2))); d = U(d, ax, .002); sp = np.maximum(thin(.0045), np.maximum(np.abs(y - 2.20 + (z + .0) * -.25) - .030 * np.clip(1 + z / .13, 0, 1), np.maximum(z, -z - .13))); d = U(d, sp, .002); return U(d, loft(q, [(2.02, .017, .017), (2.32, .016, .016)], .003), .002)
def basket(p, G):
    c = (-HX - .012, 0, .045); q = [p[0] - c[0], p[1], p[2] - c[2]]; a = ang(q); w = .0035 * np.sin(a * 22) * np.sign(np.sin(q[1] * 240)) * np.abs(np.sin(q[1] * 240)) ** .5; o = loft(q, [(.560, .085, .110), (.60, .098, .128), (.70, .115, .150)], .006) + w; o = np.maximum(o, -loft(q, [(.672, .100, .134), (.72, .106, .142)], .002)); r = loft(q, [(.690, .120, .156), (.706, .120, .156)], .006); r = np.maximum(r, -loft(q, [(.6, .102, .138), (.8, .102, .138)], .002)) + .002 * np.sin(a * 40 + q[1] * 200)
    R = np.sqrt((q[2] / 1.0) ** 2 + ((q[1] - .70) / 1.02) ** 2); h = np.sqrt((R - .138) ** 2 + (q[0] * .8) ** 2) - .0075; h = np.maximum(h, .69 - q[1]) + .0015 * np.sin(np.arctan2(q[1] - .7, q[2]) * 60 + q[0] * 300); return U(U(o, r), h, .003)
def paint_wicker(P, N, ao): s = .85 + .25 * noise(P * 120, 1); return s * (.30 + .70 * ao), 0 * s, 0 * s
def fruit(p, G):
    d = None
    for i, (x, z, r, y) in enumerate(((0, .06, .040, .693), (-.045, -.02, .038, .690), (.045, -.03, .040, .692), (.0, -.085, .036, .688), (.0, .0, .040, .705), (-.05, .055, .034, .686), (.052, .040, .035, .687))): c = (-HX - .012 + x, y, .045 + z); s = ell(p, c, (r, r * .93, r)) ; s = cut(s, ell(p, (c[0], c[1] + r * .95, c[2]), (.008, .006, .008)), .008); d = s if d is None else np.minimum(d, s)
    return d
def paint_fruit(P, N, ao): s = .92 + .14 * noise(P * 60, 1); g = noise(P * A([9, 9, 9]), 4); return s * (.30 + .70 * ao), (g > .05) * 1., 0 * s
def sword(p, G):
    h = A([.182, .955, .055]); t = A([.262, .365, -.40]); d = cap(p, h, t, .0135, .0085); d = U(d, cap(p, t + (h - t) * .05, t - (h - t) * .012, .0115, .007)); d = U(d, cap(p, h - (h - t) * .02, h + (h - t) * .015, .0155)); u = (h - t) / np.linalg.norm(h - t); g = h + u * .02; e = h + u * .135; d = U(d, cap(p, g, e, .0098, .0085) + .0010 * np.sin((p[0] * u[0] + p[1] * u[1] + p[2] * u[2]) * 900)); d = U(d, ell(p, e + u * .012, (.0165,) * 3)); s = np.cross(u, [0, .4, 1]); s /= np.linalg.norm(s); f = np.cross(u, s); d = U(d, cap(p, g - f * .085, g + f * .085, .0058), .002)
    for k in range(7):   # the swept guard
        a, b = k / 7 * math.pi, (k + 1) / 7 * math.pi; q = lambda w: g + f * math.cos(w) * .052 + u * (.055 - .055 * math.cos(w) ** 2 + .0) + s * math.sin(w) * .034; d = U(d, cap(p, q(a), q(b), .0042), .002)
    return d
def paint_sword(P, N, ao): h = A([.182, .955, .055]); t = A([.262, .365, -.40]); u = (h - t) / np.linalg.norm(h - t); k = (P - h) @ u; L = np.linalg.norm(h - t); m = (k > -.012) & ((k < .024) | (k > .128)) | (k < -L * .945) | (np.linalg.norm(P - h - u * k[:, None], axis=1) > .018) & (k > 0); s = np.where(m, .95, .30) + .06 * noise(P * 200, 1); return s * (.45 + .55 * ao), m * 1., 0 * s
def baldric(p, G): x, y, z = p; n = (x + .125) * .845 + (y - 1.405) * .535; w = np.abs(n) - .019; b = torso(p, .008); b = U(b, ell([np.abs(x), y, z], (.150, 1.385, -.022), (.066, .048, .070)), .03); d = np.maximum(np.maximum(b, -torso(p, .0005)), w); d = np.maximum(d, .955 - y); y0 = 1.19; x0 = -.125 + (1.405 - y0) * .535 / .845; f = np.interp(y0, [r[0] for r in TORSO], [r[2] + r[5] for r in TORSO]); q = [x - x0, y - y0, z - f - .010]; return U(d, cut(box(q, (0, 0, 0), (.024, .021, .004), .003), box(q, (0, 0, 0), (.015, .012, .02), .002)), .001)
def paint_belt(P, N, ao): x, y, z = P.T; y0 = 1.19; x0 = -.125 + (1.405 - y0) * .535 / .845; m = (np.abs(x - x0) < .025) & (np.abs(y - y0) < .022) & (z > .108); n = (x + .125) * .845 + (y - 1.405) * .535; s = np.where(m, 1., .36 - .13 * (np.abs(np.abs(n) - .0145) < .0016)) + .05 * noise(P * 160, 1); return s * (.45 + .55 * ao), m * 1., 0 * s

# ------------------------------------------------------------------ which bone moves what: list of (bone, weight)
def w_one(b): return lambda P: [(b, np.ones(len(P)))]
def w_head(P): k = smooth(1.45, 1.525, P[:, 1]); return [('head', k), ('chest', 1 - k)]
def w_torso(P): k = smooth(.95, 1.10, P[:, 1]); return [('chest', k), ('hips', 1 - k)]
def w_sleeve(P): y = P[:, 1]; f = smooth(1.155, 1.065, y); c = smooth(1.385, 1.435, y + (.19 - P[:, 0]) * .5) * .75; return [('foreL', f), ('armL', (1 - f) * (1 - c)), ('chest', (1 - f) * c)]
def w_leg(P): k = smooth(.54, .45, P[:, 1]); return [('shinL', k), ('thighL', 1 - k)]
def w_two(P, k):   # shared between both thighs (thighR is noted as -1) and the hips
    s = smooth(-.06, .06, P[:, 0]); return [('thighL', k * s), ('thighR', k * (1 - s)), ('hips', 1 - k)]
def w_breeches(P): s = smooth(-.018, .018, P[:, 0]); k = smooth(.93, .78, P[:, 1]); return [('thighL', k * s), ('thighR', k * (1 - s)), ('hips', 1 - k)]
def w_skirt(P): return w_two(P, .62 * smooth(.93, .15, P[:, 1]))
def w_apron(P): return w_two(P, .55 * smooth(.93, .35, P[:, 1]))
def w_tabard(P): y = P[:, 1]; k = smooth(.95, 1.1, y); return [('chest', k), ('hips', 1 - k)]
def w_cloak(P): k = .9 * smooth(1.36, .75, P[:, 1]); return [('cloak', k), ('chest', 1 - k)]
def w_long(P): k = smooth(1.46, 1.56, P[:, 1]); return [('head', k), ('chest', 1 - k)]
BONES['thighR'] = 9

# ------------------------------------------------------------------ the list: solid, corners, grid, triangles near and far, texture size, bones, paint, how it is unrolled
class Piece:
    def __init__(s, f, lo, hi, h, near, far, tex, w, paint, wrap=None, cage=.012, sheet=False): s.sheet = sheet; s.f, s.lo, s.hi, s.h, s.near, s.far, s.tex, s.w, s.paint, s.wrap, s.cage = f, lo, hi, h, near, far, tex, w, paint, wrap, cage
P_ = Piece; HD = ((-.105, 1.415, -.125), (.105, 1.775, .130)); HT = ((-.24, EY - .08, -.24), (.24, EY + .30, .24))
def net_apron(end, k):
    def f(u, v): y = end + (1.0 - end) * v; w = .111 + (1.0 - y) * k; return A([(u * 2 - 1) * w, y, .6]), A([0., 0., -1.])
    f.shape = .55; return f
def net_cloak(end):
    def f(u, v):
        y = np.interp(v, [0, .55, .7, .8, .9, 1], [end + .004, 1.26, 1.36, 1.415, 1.452, 1.50]); op = np.interp(y, [end, .9, 1.2, 1.36, 1.44, 1.5], [1.28, 1.40, 1.62, 1.95, 2.45, 2.6]) - .03; a = (u * 2 - 1) * op; d = A([-math.sin(a), 0., math.cos(a)]); return A([0., y, -.02]) - d * .7, d   # u from the right hand round the back to the left
    f.shape = 2.6; return f
LIST = {n: P_((lambda o: lambda p, G: face(p, o))(o), *HD, .00125, 1700, 460, (512, 512), w_head, paint_face(o), wrap=(0, -.012), cage=.0045) for n, o in HEADS.items()}
LIST |= {
    'eye': P_(eye, None, None, 0, 10, 6, (96, 96), w_one('head'), paint_eye, wrap='front', cage=.003),
    'hand': P_(hand, (.21, .68, -.03), (.32, .925, .11), .0016, 420, 110, (160, 160), w_one('foreL'), paint_hand, cage=.006),
    'doublet': P_(doublet, (-.225, .885, -.18), (.225, 1.525, .16), .0024, 1300, 330, (512, 384), w_torso, paint_doublet, wrap=(0, -.014)),
    'sleeve': P_(sleeve, (.10, .87, -.12), (.33, 1.45, .08), .0022, 620, 150, (256, 352), w_sleeve, paint_sleeve),
    'sleeve-gown': P_(sleeve_gown, (.10, .87, -.12), (.33, 1.45, .08), .0022, 560, 140, (256, 320), w_sleeve, paint_gownsleeve),
    'cuff': P_(cuff, (.20, .85, -.05), (.34, .91, .10), .0014, 330, 70, (128, 96), w_one('foreL'), linen),
    'hose': P_(hose, (.02, .04, -.11), (.18, .71, .09), .0022, 320, 90, (160, 256), w_leg, paint_hose),
    'shoe': P_(shoe, (.03, -.01, -.10), (.17, .13, .18), .0018, 360, 90, (160, 160), w_one('shinL'), paint_shoe),
    'boot': P_(lambda p, G: shoe(p, G, True), (-.03, -.01, -.12), (.21, .55, .18), .0024, 720, 180, (256, 320), w_leg, paint_shoe),
    'breeches': P_(breeches, (-.23, .435, -.16), (.23, 1.01, .13), .0026, 900, 240, (384, 256), w_breeches, paint_breeches),
    'collar': P_(collar, (-.12, 1.44, -.12), (.12, 1.525, .10), .0014, 420, 110, (192, 128), w_one('chest'), linen),
    'ruff': P_(ruff, (-.165, 1.455, -.175), (.165, 1.54, .15), .0014, 1500, 330, (256, 256), w_one('chest'), linen, cage=.006),
    'bodice': P_(bodice, (-.205, .89, -.16), (.205, 1.50, .15), .0024, 1000, 260, (448, 352), w_torso, paint_bodice, wrap=(0, -.016)),
    'skirt': P_(skirt, (-.36, .02, -.38), (.36, 1.02, .34), .0045, 1500, 420, (512, 384), w_skirt, paint_skirt, wrap=(0, -.015), cage=.025),
    'apron': P_(lambda p, G: apron(p, G), (-.25, .18, -.16), (.25, 1.015, .37), .0034, 620, 160, (256, 256), w_apron, linen, cage=.022, sheet=net_apron(.21, .13)),
    'apron-m': P_(lambda p, G: apron(p, G, True), (-.20, .48, -.16), (.20, 1.015, .24), .0030, 520, 140, (224, 224), w_apron, linen, cage=.022, sheet=net_apron(.51, .10)),
    'tabard': P_(tabard, (-.19, .69, -.22), (.19, 1.475, .20), .0030, 800, 220, (320, 288), w_tabard, paint_tabard, sheet=True),
    'cloak': P_(lambda p, G: cloak(p, G), (-.40, .33, -.40), (.40, 1.535, .20), .0040, 1500, 380, (416, 416), w_cloak, paint_cloak(.36), cage=.034, sheet=net_cloak(.36)),
    'cape': P_(lambda p, G: cloak(p, G, True), (-.40, .71, -.40), (.40, 1.535, .20), .0036, 1300, 340, (416, 320), w_cloak, paint_cloak(.74), cage=.034, sheet=net_cloak(.74)),
    'hair-short': P_(hair_short, (-.11, EY - .11, -.135), (.11, EY + .15, .11), .0018, 620, 170, (224, 192), w_one('head'), paint_hair),
    'hair-curly': P_(hair_curly, (-.12, EY - .12, -.145), (.12, EY + .16, .12), .0018, 900, 220, (224, 192), w_one('head'), paint_hair),
    'hair-long': P_(hair_long, (-.12, 1.41, -.145), (.12, EY + .15, .11), .0020, 850, 220, (256, 256), w_long, paint_hair),
    'hair-bun': P_(hair_bun, (-.11, EY - .11, -.175), (.11, EY + .15, .11), .0018, 700, 190, (224, 192), w_one('head'), paint_hair),
    'beard-short': P_(lambda p, G: beard(p, G, False), (-.09, EY - .155, -.02), (.09, EY + .02, .125), .0014, 520, 130, (160, 128), w_one('head'), paint_beard),
    'beard-full': P_(lambda p, G: beard(p, G, True), (-.09, EY - .215, -.02), (.09, EY + .02, .135), .0014, 620, 150, (160, 160), w_one('head'), paint_beard),
    'beard-moustache': P_(lambda p, G: moustache(p, G), (-.045, EY - .08, .055), (.045, EY - .04, .11), .0009, 200, 50, (96, 48), w_one('head'), paint_beard),
    'hat-flat': P_(hat_flat, *HT, .0024, 700, 190, (224, 224), w_one('head'), paint_hat(lambda P, y: (y > .072) & (y < .083) & (np.hypot(P[:, 0], P[:, 2] + .01) < .118))),
    'hat-brim': P_(hat_brim, *HT, .0024, 700, 190, (256, 256), w_one('head'), paint_hat(lambda P, y: (y + .06 * (P[:, 2] + .01) * -1 > .069) & (y + .05 * P[:, 0] < .094) & (np.hypot(P[:, 0], P[:, 2] + .01) < .113))),
    'hat-tall': P_(hat_tall, *HT, .0024, 700, 190, (224, 224), w_one('head'), paint_hat(lambda P, y: (y > .071) & (y < .100) & (np.hypot(P[:, 0], P[:, 2] + .01) < .113))),
    'hat-coif': P_(hat_coif, (-.13, EY - .12, -.17), (.13, EY + .16, .08), .0019, 700, 180, (224, 224), w_one('head'), linen),
    'hat-hood': P_(hat_hood, (-.18, 1.38, -.18), (.18, EY + .17, .12), .0024, 900, 230, (256, 256), w_long, paint_hat(lambda P, y: 0 * y)),
    'hat-helmet': P_(hat_helmet, *HT, .0022, 800, 220, (224, 224), w_one('head'), paint_steel),
    'feather': P_(feather, (.05, EY + .05, -.32), (.20, EY + .30, .08), .0018, 420, 110, (160, 96), w_one('head'), paint_feather),
    'pole': P_(rod(.03, 2.30), (-.30, .02, .02), (-.22, 2.32, .09), .0030, 60, 24, (32, 256), w_one('item'), wood), 'staff': P_(rod(.03, 1.55), (-.30, .02, .02), (-.22, 1.57, .09), .0030, 60, 24, (32, 160), w_one('item'), wood),
    'blade': P_(blade, (-.29, 2.0, -.10), (-.235, 2.74, .30), .0020, 340, 100, (160, 160), w_one('item'), paint_steel),
    'basket': P_(basket, (-.42, .55, -.13), (-.13, .86, .22), .0024, 900, 200, (256, 224), w_one('item'), paint_wicker), 'fruit': P_(fruit, (-.40, .64, -.11), (-.15, .755, .20), .0024, 420, 110, (128, 96), w_one('item'), paint_fruit),
    'sword': P_(sword, (.08, .33, -.44), (.32, 1.13, .20), .0026, 700, 150, (224, 128), w_one('hips'), paint_sword), 'baldric': P_(baldric, (-.225, .94, -.17), (.225, 1.45, .14), .0022, 520, 130, (224, 160), w_torso, paint_belt),
}

# ------------------------------------------------------------------ from solid to light mesh and textures
unit3 = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def surface(q, marching_cubes):
    G = Grid(q.lo, q.hi, q.h); v = np.broadcast_to(q.f(G.p, G), G.n).astype('f4').copy()
    for ax in range(3):   # closed at the rim of the box
        s = [slice(None)] * 3
        for e in (0, -1): s[ax] = e; v[tuple(s)] = np.maximum(v[tuple(s)], q.h * .5)
    V, F, _, _ = marching_cubes(v, 0); V = V * q.h + G.lo; F = F[:, ::-1]
    p = V[F]; vol = np.einsum('ij,ij->i', p[:, 0], np.cross(p[:, 1], p[:, 2])).sum(); F = F if vol > 0 else F[:, ::-1]; return V, F
def cast(weave, tris, V, F):
    """A net thrown over a thin cloth from outside: straight edges and no holes, however few threads it has. weave(u, v): start and direction of each ray."""
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons(V.tolist(), F.tolist()); m = max(4, round(math.sqrt(tris / 2 * weave.shape))); n = max(4, round(tris / 2 / m)); P = np.empty((n + 1, m + 1, 3))
    for i in range(n + 1):
        for j in range(m + 1):
            for k in range(12):   # at a ragged edge: a little further in
                o, d = weave(.5 + (j / m - .5) * (1 - k * .01), .5 + (i / n - .5) * (1 - k * .006)); hit = tree.ray_cast(o.tolist(), d.tolist())[0]
                if hit is not None: break
            assert hit is not None, f'the net misses the cloth at {j / m:.2f}, {i / n:.2f}'; P[i, j] = hit
    a = (np.arange(n)[:, None] * (m + 1) + np.arange(m)[None]).ravel(); I_ = np.concatenate([np.stack([a, a + 1, a + m + 2], 1), np.stack([a, a + m + 2, a + m + 1], 1)]); p = P.reshape(-1, 3)[I_]; I_ = I_ if (np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]) * p.mean(1) * [1, 0, 1]).sum() > 0 else I_[:, ::-1]; return P.reshape(-1, 3), I_, np.stack(np.meshgrid(np.linspace(0, 1, m + 1), np.linspace(0, 1, n + 1)), -1).reshape(-1, 2)
def make(name):
    import bpy, bmesh, common as C; from skimage.measure import marching_cubes
    q = LIST[name]
    if q.lo is None: V, F = q.f(40)
    else: V, F = surface(q, marching_cubes)
    C.reset(); hi = C.mesh('hi', V, F); keep = {}; src = hi
    if q.sheet:   # a thin cloth is made light from its outer side alone; the lining is a copy of that
        weave = q.sheet if callable(q.sheet) else None
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        p = V[F]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); m = p.mean(1) + [0, 0, .015]; m[:, 1] = 0; out = F[(unit3(n) * unit3(m)).sum(1) + .6 * unit3(n)[:, 1] * (p[:, 0, 1] > 1.35) > .12]; lab = connected_components(coo_matrix((np.ones(len(out) * 2), (out[:, [0, 1]].ravel(), out[:, [1, 2]].ravel())), shape=(len(V),) * 2), False)[1][out[:, 0]]; F2 = out[lab == np.bincount(lab).argmax()]
        ids, inv = np.unique(F2, return_inverse=True); src = C.mesh('src', V[ids], inv.reshape(-1, 3)); src.hide_render = True
    bpy.context.view_layer.objects.active = hi; hi.select_set(True)
    for lod, tris, k in (('near', q.near, 1.), ('far', q.far, .5)):
        bpy.ops.object.select_all(action='DESELECT'); lo = src.copy(); lo.data = src.data.copy(); lo.hide_render = False; bpy.context.collection.objects.link(lo); lo.select_set(True); bpy.context.view_layer.objects.active = lo; hi.hide_render = False
        
        if q.lo is None: lo.data = C.mesh('p', *q.f(tris)).data; tris = len(F)
        if weave: *cloth, net_uv = cast(weave, tris // 2, V, F); net = C.mesh('net', *cloth); lo.data = net.data; bpy.data.objects.remove(net); tris = len(lo.data.polygons) * 2; bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active = lo
        m = lo.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 2 if q.lo is not None and not callable(q.sheet) else 0; m = lo.modifiers.new('d', 'DECIMATE'); m.ratio = 1 if weave else min(1, tris / (2 if q.sheet else 1) / len(src.data.polygons)); m.use_collapse_triangulate = True; bpy.ops.object.convert(target='MESH')
        lo = bpy.context.view_layer.objects.active; me = lo.data
        if q.wrap and q.wrap != 'front':   # cut where the label is glued
            b = bmesh.new(); b.from_mesh(me); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=1e-6, plane_co=(q.wrap[0], 0, 0), plane_no=(1, 0, 0)); bmesh.ops.triangulate(b, faces=b.faces[:]); b.to_mesh(me); b.free()
        me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); n = len(me.vertices); P = np.empty(n * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1); T = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', T); T = T.reshape(-1, 3)
        W, H = (max(16, int(t * k)) for t in q.tex); pad = 2.5
        if q.wrap: uv = np.zeros((len(T), 3, 2)); pt = P[T]
        if q.wrap == 'front': u = (P - P.min(0)) / np.ptp(P, 0); uv = u[T][:, :, :2] * .92 + .04
        elif q.wrap:   # rolled off like a label from a bottle; the seam is at the back, the front gets more room
            t = np.arctan2(pt[..., 0] - q.wrap[0], pt[..., 2] - q.wrap[1]) / np.pi; g = np.sign(pt[..., 0].mean(1) - q.wrap[0])[:, None]; t = np.where(np.abs(pt[..., 0] - q.wrap[0]) < 2e-5, np.where(pt[..., 2] < q.wrap[1], g, 0), t); s = np.abs(t); uv[..., 0] = .5 + .5 * np.sign(t) * (1.4 * s - .4 * s * s); v = lambda p: p[..., 1] + (.7 * np.maximum(p[..., 2] - .085, -.01) * (1 - smooth(EY, EY + .04, p[..., 1])) * smooth(EY - .057, EY - .044, p[..., 1]) if 'head' in name else 0); uv[..., 1] = (v(pt) - v(P).min()) / np.ptp(v(P));   # the underside of the nose gets room of its own
            uv = uv * [1 - 2 * pad / W, 1 - 2 * pad / H] + [pad / W, pad / H]
        if weave:   # the net itself is the pattern on the cloth
            uv = net_uv[T] * [1 - 2 * pad / W, 1 - 2 * pad / H] + [pad / W, pad / H]
        if q.wrap or weave: me.uv_layers.new(name='uv'); me.uv_layers['uv'].data.foreach_set('uv', uv.astype('f4').ravel())
        else:
            me.uv_layers.new(name='uv'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=2.2 / min(W, H), scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
            uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); a, b = uv.min(0), uv.max(0); uv = (uv - a) / (b - a) * [1 - 2 * pad / W, 1 - 2 * pad / H] + [pad / W, pad / H]; me.uv_layers[0].data.foreach_set('uv', uv.astype('f4').ravel()); uv = uv.reshape(-1, 3, 2)
        cn = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); cn = np.stack([cn[:, 0], cn[:, 2], -cn[:, 1]], 1)
        cg = q.cage * (1 if lod == 'near' else 1.6); nm = C.bake(lo, [hi], (W, H), 'NORMAL', cage=cg, margin=5); ao = C.bake(lo, [hi], (W, H), 'AO', cage=cg, samples=24, far=.18, margin=5)[..., 0]; ps = C.bake(lo, [hi], (W * 3, H * 3), 'POSITION', cage=cg, margin=15); X = np.stack([ps[..., 0], ps[..., 2], -ps[..., 1]], -1).reshape(-1, 3)   # painted three times as fine, so that seams have soft edges
        s, m, r = q.paint(X.astype(float), None, np.kron(ao, np.ones((3, 3))).ravel()); s, m, r = (np.asarray(v, float).reshape(H, 3, W, 3).mean((1, 3)) for v in (s, m, r)); img = np.stack([np.sqrt(np.clip(s / 1.3, 0, 1)), np.clip(m, 0, 1), np.clip(r, 0, 1)], -1)
        # corners that share place and texture become one vertex
        key = np.round(np.concatenate([P[T.ravel()] * 1e5, uv.reshape(-1, 2) * 8192], 1)).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); I_ = inv.reshape(-1, 3); vp = P[T.ravel()][first]; ws = q.w(vp); wt = np.zeros((len(vp), 13))
        for b, w in ws: wt[:, BONES[b]] += w
        top = np.argsort(-wt, 1)[:, :3]; tw = np.take_along_axis(wt, top, 1); tw /= tw.sum(1, keepdims=True)
        nr, ut = cn[first], uv.reshape(-1, 2)[first]
        if q.sheet: near, far = (.010, .034) if 'apron' in name else (.008, .024) if weave else (.005, .020); vp = vp + (unit3((vp + [0, 0, .015]) * [1, 0, 1]) if weave else nr) * (near if lod == 'near' else far)   # clear of the folds beneath
        if q.sheet: k3 = len(vp); I_ = np.concatenate([I_, I_[:, ::-1] + k3]); vp = np.concatenate([vp, vp - nr * .005]); nr = np.concatenate([nr, -nr]); ut, top, tw = (np.concatenate([v, v]) for v in (ut, top, tw))
        keep |= {f'{lod}_{k2}': v2 for k2, v2 in dict(P=vp, N=nr, U=ut, I=I_, B=top, W=tw, img=(img * 255 + .5).astype('u1'), nrm=(np.clip(nm, 0, 1) * 255 + .5).astype('u1')).items()}
        bpy.data.objects.remove(lo)
    np.savez_compressed(f'{OUT}/{name}.npz', **keep); print(name, len(F), '->', len(keep['near_I']), len(keep['far_I']), flush=True)

def shelves(sizes, W):
    """Lays the rectangles side by side, the tallest first, each as low as it will go. Returns their corners and the height."""
    at, top = {}, np.zeros(W // 8, int)
    for n, (w, t) in sorted(sizes.items(), key=lambda q: (-q[1][1], -q[1][0], q[0])):
        k = math.ceil(w / 8); h = A([top[i:i + k].max() for i in range(len(top) - k + 1)]); i = int(h.argmin()); at[n] = (i * 8, int(h[i])); top[i:i + k] = h[i] + t
    return at, int(top.max())
def pack(repo):
    from PIL import Image
    d = f'{repo}/art/people'; os.makedirs(d, exist_ok=True)
    for lod, k, S in (('near', 1, 2048), ('far', .5, 1024)):
        Z = {n: np.load(f'{OUT}/{n}.npz') for n in LIST}; size = {n: z[f'{lod}_img'].shape[1::-1] for n, z in Z.items()}; at, tall = shelves(size, S); print(lod, 'texture', S, 'x', tall); assert tall <= S; img = np.zeros((S, S, 3), 'u1'); nrm = np.full((S, S, 3), (128, 128, 255), 'u1'); head, blob = {}, b''
        def put(a):
            nonlocal blob; o = len(blob); blob += a.tobytes(); blob += b'\0' * (-len(blob) % 4); return o
        for n, z in Z.items():
            g = lambda q: z[f'{lod}_{q}']; (x, y), (w, h) = at[n], size[n]; img[y:y + h, x:x + w] = g('img'); nrm[y:y + h, x:x + w] = g('nrm'); u = g('U'); uv = np.stack([(x + u[:, 0] * w) / S, 1 - (y + (1 - u[:, 1]) * h) / S], 1); N = g('N'); W = np.round(g('W') * 255); W[:, 0] += 255 - W.sum(1)
            head[n] = dict(n=len(u), f=len(g('I')), p=put(np.round(g('P') * 8000).astype('<i2')), m=put(np.clip(np.round(N * 127), -127, 127).astype('i1')), u=put(np.clip(np.round(uv * 65535), 0, 65535).astype('<u2')), b=put(g('B').astype('u1')), w=put(W.astype('u1')), i=put(g('I').astype('<u2')))
        j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); tag = '' if lod == 'near' else '-light'
        with open(f'{d}/people{tag}.bin', 'wb') as f: f.write(gzip.compress(b'FOLK' + struct.pack('<I', len(j)) + j + blob, 9, mtime=0))
        Image.fromarray(img).save(f'{d}/people{tag}.webp', quality=90, method=6); Image.fromarray(nrm).save(f'{d}/people{tag}-n.webp', quality=88, method=6)
        for f in (f'people{tag}.bin', f'people{tag}.webp', f'people{tag}-n.webp'): print(f, os.path.getsize(f'{d}/{f}') // 1024, 'KB')
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if '--pack' in sys.argv: pack(sys.argv[sys.argv.index('--pack') + 1])
    else:
        for n in sys.argv[2:] or LIST: make(n)

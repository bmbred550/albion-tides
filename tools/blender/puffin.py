"""
Atlantic puffin (Fratercula arctica) in summer dress, measured from Cucu's side photograph and checked against front and flight.

    python tools/blender/puffin.py <out dir> [pose ...] [--size=1200x950] [--samples=96]      pictures: side front quarter flight rock back
    python tools/blender/puffin.py <out dir> --glb                                              wild-puffin-{hero,game,far}.glb and puffin.blend
    python tools/blender/puffin.py art --rig                                                    art/wild-puffin.glb, the one in the game: clips fly and sit

Everything is drawn in the pixels of that photograph: Z to the right (the bill), Y down, x to the side; K metres to a pixel.
The body is one smooth solid; plumage is about half a million fine hairs, wings and tail are single feathers laid on it.
"""
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from common import fbm, noise, smooth as step, mix
from hd import Nodes, lin
import hd

K, Y0, Z0 = .000335, 862, 520
A = [a for a in sys.argv[1:] if not a.startswith('--')]; O = dict(a[2:].split('=') if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--')); OUT = A[0] if A else '.'; RNG = np.random.default_rng(3)
C = lambda h: np.array(lin(h))
to3 = lambda P: np.stack([P[..., 0] * K, -(P[..., 2] - Z0) * K, (Y0 - P[..., 1]) * K], -1)     # photo -> Blender metres (bill towards -y)

# ---------------------------------------------------------------- the solid
def cone(P, a, b, ra, rb, sx=1.):
    """Distance to a rounded cone from a to b; sx widens it sideways."""
    a, b = np.asarray(a, 'f4'), np.asarray(b, 'f4'); Q = P * np.array([1 / sx, 1, 1], 'f4'); a, b = a * [1 / sx, 1, 1], b * [1 / sx, 1, 1]; d = (b - a).astype('f4'); t = np.clip(((Q - a) @ d) / max(d @ d, 1e-6), 0, 1); return np.linalg.norm(Q - a.astype('f4') - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def ell(P, c, r): q = (P - np.array(c, 'f4')) / np.array(r, 'f4'); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r) * .5 + (k - 1) * np.mean(r) * .5
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def body(P):
    """x, Y, Z in photo pixels."""
    M = P.copy(); M[..., 0] = np.abs(M[..., 0]); d = cone(P, (0, 505, 556), (0, 566, 536), 101, 126, 1.16)
    for a, b, ra, rb, sx, k in (((0, 566, 536), (0, 652, 474), 126, 104, 1.18, 40), ((0, 652, 474), (0, 716, 400), 104, 62, 1.22, 40), ((0, 716, 400), (0, 742, 290), 62, 26, 1.35, 40), ((0, 545, 492), (0, 640, 420), 100, 84, 1.12, 40)): d = smin(d, cone(P, a, b, ra, rb, sx), k)
    d = smin(d, cone(P, (0, 470, 556), (0, 385, 564), 82, 61, 1.06), 60); h = ell(P, (0, 291, 568), (61, 75, 66)); h = smin(h, ell(P, (0, 295, 612), (37, 62, 50)), 30); h = smin(h, ell(M, (28, 328, 574), (39, 35, 50)), 20); d = smin(d, h, 34)
    d = smin(d, cone(M, (62, 700, 452), (66, 782, 438), 47, 26), 34); d = smin(d, cone(M, (66, 782, 438), (66, 806, 436), 26, 13), 14)
    # the fold behind the eye, and the hollow in which the eye lies
    g = cone(M, (58, 270, 580), (52, 276, 520), 5, 2.5); d = d + 4.2 * np.exp(-(np.clip(g, 0, None) / 5.5) ** 2); e = np.linalg.norm(M - np.array([58, 262, 591], 'f4'), axis=-1); return d + 3 * np.exp(-(e / 15) ** 2)
def solid(f, lo, hi, step_):
    ax = [np.arange(a, b + step_, step_, dtype='f4') for a, b in zip(lo, hi)]; D = np.empty([len(a) for a in ax], 'f4')
    for i in range(0, len(ax[0]), 16): D[i:i + 16] = f(np.stack(np.meshgrid(ax[0][i:i + 16], ax[1], ax[2], indexing='ij'), -1))
    V, F, _, _ = marching_cubes(D, 0, spacing=(step_,) * 3); V = V + np.array(lo); return V, F[:, ::-1], D
class Soft:
    """The body once more as a grid of distances, with the joints between its parts smoothed away below the head."""
    def __init__(s, h=3.): s.h, s.lo = h, np.array([-210, 195, 205.]); ax = [np.arange(a, b, h, dtype='f4') for a, b in zip(s.lo, (212, 830, 700))]; D = np.stack([body(np.stack(np.meshgrid(ax[0][i:i + 1], ax[1], ax[2], indexing='ij'), -1))[0] for i in range(len(ax[0]))]); G = gaussian_filter(D, 15 / h) + 1.5; w = step(370, 450, ax[1]) * step(775, 700, ax[1]); s.D = (D + (G - D) * w[None, :, None]).astype('f4')
    def __call__(s, P): q = np.moveaxis((np.asarray(P, 'f4') - s.lo) / s.h, -1, 0); return map_coordinates(s.D, q.reshape(3, -1), order=1, mode='nearest').reshape(P.shape[:-1])
def grad(f, V, e=1.5): I = np.eye(3) * e; g = np.stack([f((V + I[i]).astype('f4')) - f((V - I[i]).astype('f4')) for i in range(3)], -1); return g / (np.linalg.norm(g, axis=1)[:, None] + 1e-9)


# ---------------------------------------------------------------- the plumage: colours by place
FACE = np.array([(660, 236), (640, 230), (622, 229), (600, 229), (577, 233), (552, 245), (530, 263), (512, 284), (506, 300), (512, 322), (528, 342), (552, 356), (580, 361), (612, 359), (640, 362), (668, 340)], float)
def inside(Z, Y, poly):
    """Signed distance to an outline: above 0 inside."""
    a, b = poly, np.roll(poly, -1, 0); P = np.stack([Z, Y], -1)[..., None, :]; e = b - a; w = P - a; t = np.clip((w * e).sum(-1) / (e * e).sum(-1), 0, 1); d = np.linalg.norm(w - t[..., None] * e, axis=-1).min(-1)
    c = (a[:, 1] > P[..., 1]) != (b[:, 1] > P[..., 1]); X = a[:, 0] + (P[..., 1] - a[:, 1]) * e[:, 0] / np.where(e[:, 1] == 0, 1e-9, e[:, 1]); return np.where((c & (P[..., 0] < X)).sum(-1) % 2 == 1, d, -d)
EDGE = np.array([(395, 640), (415, 640), (432, 604), (450, 556), (470, 512), (490, 500), (520, 478), (560, 452), (600, 420), (650, 390), (700, 372), (760, 368), (800, 372)], float)   # Y -> Z of the seam on the flank
def paint(P, soft=1.):
    """Colour (linear) of the plumage at points in photo pixels."""
    x, Y, Z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; w = noise(P / 9., 5) * 3.2 * soft + noise(P / 28., 6) * 5 * soft
    black, white, grey, smoke = C('#17171c'), C('#eeece6'), C('#b4b3b8'), C('#66646b'); seam = np.interp(Y, EDGE[:, 0], EDGE[:, 1]); collar = 424 + .3 * np.clip(632 - Z, 0, 300) - .05 * x
    breast = np.minimum(Z - seam, (Y - collar)); s = step(-3, 3, breast + w); col = mix(black, white, s[..., None]); under = step(748, 760, Y + w) * step(420, 380, Z); col = mix(col, white * .9, (under * (1 - s))[..., None])
    brown = step(470, 760, Y)[..., None] * (1 - s[..., None]); col = col * (1 + brown * np.array([.5, .28, .1])); f = inside(Z, Y, FACE); f = np.where(Y > 430, -99, f); crown = x - (15 + .28 * np.clip(655 - Z, 0, 60)); f = np.where(Y < 262, np.minimum(f, crown), f); m = step(-1.6, 1.6, f + w * .35)
    fc = mix(grey, white * .93, step(262, 300, Y)[..., None] * step(520, 575, Z)[..., None]); fc = mix(fc, smoke, (.42 * step(20, 2, f) * step(330, 352, Y))[..., None]); fc = mix(fc, smoke, (.35 * np.exp(-(((Y - 272 - (590 - Z) * .08) / 4) ** 2)) * step(585, 570, Z))[..., None]); cap = mix(col, C('#2c2a2f'), (step(400, 330, Y))[..., None]); front = np.exp(-((Z - 652) / 12) ** 2) * step(250, 232, Y); cap = mix(cap, C('#8d888a'), (.5 * front)[..., None])
    return np.where((Y < 440)[..., None], mix(cap, fc, m[..., None]), col)
def scales(P):
    """Rows of overlapping body feathers. Returns the height within a feather (0 at its root, 1 at the rounded tip) and how near its free edge a point is."""
    P = np.asarray(P, float); a = np.arctan2(P[..., 0], P[..., 2] - np.interp(P[..., 1], [430, 566, 716, 800], [540, 500, 390, 430])) * 100; h, w = 15., 19.; P = P + np.stack([noise(P / 34., 62 + i) for i in range(3)], -1) * 9; best = np.zeros(a.shape); edge = np.zeros(a.shape); y = (P[..., 1] + .25 * (520 - P[..., 2]) + 14 * noise(P / 45., 61)) / h
    for k in (1, 0):                                     # the row above lies over the row below
        j = np.floor(y) - k + 1; u = (a / w + .5 * (j % 2) + .12 * np.sin(j * 12.99)) % 1 - .5; t = (y - (j - 1)) / 1.62; rim = 1 - .42 * (2 * np.abs(u)) ** 2.4; on = (t >= 0) & (t < rim); q = np.where(on, t / rim, 0); best = np.where(on, .25 + .75 * q, best); edge = np.where(on, step(.80, 1, q), edge)
    return best, edge
def flow(P, N):
    """The way the feathers lie."""
    Y = P[:, 1]; h = step(400, 350, Y)[:, None]; n = (step(470, 400, Y)[:, None]) * (1 - h); r = P - np.array([0, 318, 655]); r = r / np.linalg.norm(r, axis=1)[:, None]; d = h * (r + [0, .15, -.4]) + n * np.array([0, 1, -.25]) + (1 - h - n) * np.array([0, .78, -.62]); leg = (step(700, 760, Y) * step(400, 420, P[:, 2]))[:, None]; d = mix(d, np.array([0, 1., -.12]), leg); d = d + .12 * np.stack([noise(P / 22., 30 + i) for i in range(3)], -1); d = d - (d * N).sum(1)[:, None] * N; return d / (np.linalg.norm(d, axis=1)[:, None] + 1e-9)


# ---------------------------------------------------------------- pieces (vertices in photo pixels)
class Part:
    def __init__(s, name, V, F, col, mat='skin', uv=None): s.name, s.V, s.F, s.col, s.mat, s.uv = name, np.asarray(V, float), np.asarray(F), np.broadcast_to(np.asarray(col, float), (len(V), 3)).copy(), mat, uv
    def turned(s, f): q = Part(s.name, f(s.V), s.F, s.col, s.mat, s.uv); return q
def join(name, parts, mat):
    off, V, F, Cc, U = 0, [], [], [], []
    for p in parts: f = p.F if p.F.shape[1] == 3 else np.r_[p.F[:, [0, 1, 2]], p.F[:, [0, 2, 3]]]; V.append(p.V); F.append(f + off); Cc.append(p.col); U.append(p.uv if p.uv is not None else np.zeros((len(p.V), 2))); off += len(p.V)
    return Part(name, np.concatenate(V), np.concatenate(F), np.concatenate(Cc), mat, np.concatenate(U))
def quads(n, k, flip=False): a = (np.arange(n - 1)[:, None] * k + np.arange(k - 1)).ravel(); q = np.stack([a, a + k, a + k + 1, a + 1], 1); return q[:, ::-1] if flip else q

TOP = np.array([(650, 234), (662, 236.5), (680, 246), (700, 265), (716, 288), (728, 317), (734, 340), (737, 356)], float)
LOW = np.array([(634, 363), (650, 367), (668, 366), (690, 362), (712, 358), (724, 355.5), (731, 353), (734, 351)], float)
def bill(n=150, k=120):
    """Two horny halves, thin from side to side, with a cere, a slate plate, pale ridges and red grooves."""
    t = np.linspace(0, 1, n); s = np.linspace(0, 1, 8); up = np.stack([np.interp(t, s, gauss(TOP[:, i])) for i in (0, 1)], -1); lo = np.stack([np.interp(t, s, LOW[:, i]) for i in (0, 1)], -1); a = np.linspace(-math.pi, math.pi, k); v = (1 - np.cos(a)) / 2   # v 0 at the ridge, 1 at the keel
    side = np.sign(a); T = t[:, None] + 0 * v; W = (23.5 * (1 - T ** 2.1) ** .8 + 1.6) * np.sin(np.pi * np.clip(v, 0, 1) ** .72) ** .62; bow = 9 * np.sin(np.pi * v) * (1 - T) - 5 * T * np.sin(np.pi * v) ** 2; Z = up[:, None, 0] * (1 - v) + lo[:, None, 0] * v + bow; Y = up[:, None, 1] * (1 - v) + lo[:, None, 1] * v
    U = T + .05 * np.sin(np.pi * v); gape = .70 + .2 * T ** 1.5; below = step(-.004, .004, v - gape); slit = np.exp(-((v - gape) / .009) ** 2); groove = sum(np.exp(-((U - c) / .012) ** 2) for c in (.55, .69, .82)); ridge = np.exp(-((U - .43) / .02) ** 2); cere = step(.105, .09, U)
    W = W * (1 - .045 * groove + .05 * ridge + .06 * cere - .16 * slit) ; slate, cream, red, orange = C('#3f4a56'), C('#e2c48e'), C('#c8341c'), C('#e2662c'); r = mix(orange, red, np.clip(.5 + .5 * np.sin(U * 40), 0, 1)[..., None]); col = mix(slate, r, step(.425, .455, U)[..., None])
    col = mix(col, cream, np.clip(ridge * 1.1 + .62 * groove * (U > .5), 0, 1)[..., None]); col = mix(col, C('#d9b57f'), cere[..., None]); col = mix(col, C('#dca578'), (.75 * step(.9, 1, T))[..., None]); streak = noise(np.stack([U * 7, v * 60 + 0 * U, side * 3 + 0 * U], -1), 8)[..., None]; col = col * (1 + .16 * streak); col = mix(col, C('#30150f'), (.8 * slit * step(.08, .14, T))[..., None]); rid = step(.10, .075, v) * (1 - cere); col = mix(col, cream, (rid * step(.055, .075, v))[..., None]); col = mix(col, mix(C('#e8702a'), red, step(.1, .3, U)[..., None]), (step(.072, .052, v) * (1 - cere))[..., None]); lowp = below * step(.4, .2, U) * (1 - cere); col = mix(col, mix(slate, C('#a9462c'), .25), (.6 * lowp)[..., None])
    V = np.stack([side * W, Y, Z], -1).reshape(-1, 3); V = V - [0, 9, 14] * step(.35, 1, T).reshape(-1, 1); return Part('bill', V, quads(n, k, True), col.reshape(-1, 3), 'horn', np.stack([T, 0 * T + v], -1).reshape(-1, 2))
def gauss(a): return a


class Skin:
    """Heights of the bird seen from the side: how far out it reaches at (Z, Y)."""
    def __init__(s, V, F): 
        t = V[F]; keep = V[:, 0] > -2; P = V[keep]; s.lo = np.array([150, 180]); H = np.full((700, 720), -1e3, 'f4'); i = np.round(P[:, 1] - s.lo[1]).astype(int); j = np.round(P[:, 2] - s.lo[0]).astype(int); np.maximum.at(H, (i.clip(0, 699), j.clip(0, 719)), P[:, 0]); bad = H < -500; from scipy.ndimage import distance_transform_edt; ix = distance_transform_edt(bad, return_distances=False, return_indices=True); s.H = gaussian_filter(H[tuple(ix)], 1.5)
    def __call__(s, Z, Y): r = map_coordinates(s.H, [np.atleast_1d(np.asarray(Y, float)) - s.lo[1], np.atleast_1d(np.asarray(Z, float)) - s.lo[0]], order=1, mode='nearest'); return r if np.ndim(Z) else float(r[0])
def patch(name, poly, skin, thick, col, mat='horn', n=44, rough=0., side=1, seed=0, round_=.5):
    """A small raised plate with the outline poly (Z, Y) that lies on the skin."""
    P = np.array(poly, float); c = P.mean(0); a = np.linspace(0, 2 * np.pi, n, endpoint=False); L = np.r_[0, np.cumsum(np.linalg.norm(np.roll(P, -1, 0) - P, axis=1))]; q = np.linspace(0, L[-1], n, endpoint=False); R = np.stack([np.interp(q, L, np.r_[P[:, i], P[0, i]]) for i in (0, 1)], -1)
    for _ in range(3): R = .5 * R + .25 * (np.roll(R, 1, 0) + np.roll(R, -1, 0))
    m = 14; t = np.linspace(0, 1, m); G = c + (R - c)[None] * t[:, None, None]; Zp, Yp = G[..., 0], G[..., 1]; h = thick * (1 - t ** 3.5)[:, None] ** round_ + 0 * Zp; h = h + rough * thick * noise(np.stack([Zp / 3.4, Yp / 7, 0 * Zp + seed], -1), seed) * (1 - t[:, None] ** 4); X = skin(Zp, Yp) + h - .8 * (t[:, None] > .99); V = np.stack([side * X, Yp, Zp], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); f = np.stack([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j], -1).reshape(-1, 4)
    shade = (1 + .5 * rough * noise(np.stack([Zp / 3.4, Yp / 7, 0 * Zp + seed], -1), seed))[..., None]; return Part(name, V, f[:, ::-1] if side > 0 else f, (np.array(col) * shade).reshape(-1, 3), mat)
def eye(skin, side):
    c = np.array([skin(591, 262) - 5.2, 262, 591.]); n = np.array([1., -(skin(591, 270) - skin(591, 254)) / 16, -(skin(599, 262) - skin(583, 262)) / 16]); n /= np.linalg.norm(n); u = np.cross(n, [0, 1, 0]); u /= np.linalg.norm(u); w = np.cross(n, u); th, ph = np.meshgrid(np.linspace(0, 1.9, 40), np.linspace(0, 2 * np.pi, 49), indexing='ij'); r = 8.8
    D = np.cos(th)[..., None] * n + np.sin(th)[..., None] * (np.cos(ph)[..., None] * u + np.sin(ph)[..., None] * w); V = (c + r * D); g = th / .72; col = np.where((th < .4)[..., None], C('#040404'), mix(C('#2f2018'), C('#120b08'), np.clip(g - .3, 0, 1)[..., None])); V[..., 0] *= side; ball = Part('eye', V.reshape(-1, 3), quads(40, 49, side < 0), col.reshape(-1, 3), 'eye')
    a, b = np.meshgrid(np.linspace(0, 2 * np.pi, 73), np.linspace(0, 2 * np.pi, 13), indexing='ij'); rr = 1.9 * (1 + .16 * noise(np.stack([np.cos(a) * 9, np.sin(a) * 9, b], -1), 4)); R = 8.6; q = c + n * 4.6 + (R + rr * np.cos(b))[..., None] * (np.cos(a)[..., None] * u + np.sin(a)[..., None] * w * 1.06) + (rr * np.sin(b))[..., None] * n; q[..., 0] *= side; return [ball, Part('ring', q.reshape(-1, 3), quads(73, 13, side > 0), C('#bf3016'), 'horn')]
def face(skin):
    out = []
    for s in (1, -1): out += eye(skin, s); out.append(patch('brow', [(582, 255), (586, 246), (590, 236), (593, 231), (595, 238), (598, 247), (601, 255), (592, 251)], skin, 2.6, C('#4b525b'), side=s, rough=.3, seed=2)); out.append(patch('bar', [(578, 269), (585, 273), (597, 273), (604, 269), (604, 275), (597, 279), (586, 279), (578, 275)], skin, 2.4, C('#3c434c'), side=s, rough=.3, seed=3)); out.append(patch('rosette', [(662, 317), (658, 308), (650, 303), (641, 305), (636, 313), (639, 321), (648, 325), (657, 324)], skin, 3.6, C('#e08a10'), side=s, rough=.75, seed=9, round_=.42))
    return out

def feather(pts, W, lift, tip=.18, col='#1b1a1e', edge=.35, n=22, k=9, side=1, normal=None, curl=0.):
    """One vane along pts (centre line in space); W half width; the two sides fall away from the shaft."""
    P = np.asarray(pts, float); q = np.linspace(0, 1, len(P)); t = np.linspace(0, 1, n); c = np.stack([np.interp(t, q, P[:, i]) for i in range(3)], -1); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.broadcast_to(np.asarray(normal, float), c.shape); S = np.cross(T, N); S /= np.linalg.norm(S, axis=1)[:, None]; v = np.linspace(-1, 1, k)
    w = W * np.minimum(1, (t / .12 + .25)) * np.clip((1 - t) / tip, 0, 1) ** .5; V = c[:, None] + S[:, None] * (w[:, None] * v)[..., None] + N[:, None] * (lift * (1 - .75 * v ** 2) + curl * t[:, None] ** 2 * W)[..., None]; e = np.abs(v)[None] ** 3 * .6 + step(.86, 1, t)[:, None] * .7; shaft = np.exp(-(v / .09) ** 2)[None]; base = C(col); r = 1 + RNG.normal(0, .14)
    cc = mix(base * r, C('#5b5148'), np.clip(edge * e, 0, 1)[..., None] * np.ones(3)); cc = mix(cc, C('#4a4240'), (.35 * shaft * np.ones((n, 1)))[..., None]); V[..., 0] *= side; return Part('f', V.reshape(-1, 3), quads(n, k, side > 0), cc.reshape(-1, 3), 'feather', np.stack([np.repeat(t[:, None], k, 1) * np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / 20, np.repeat(v[None], n, 0) * W / 20], -1).reshape(-1, 2))

def wing_core(P):
    M = P.copy(); M[..., 0] = np.abs(M[..., 0]); d = cone(M, (92, 520, 480), (108, 575, 440), 40, 46); d = smin(d, cone(M, (108, 575, 440), (82, 642, 350), 46, 36), 25); return smin(d, cone(M, (82, 642, 350), (24, 704, 205), 36, 9), 25)
#: rows of the folded wing: from, to (Z, Y), how many, length, half width, direction (Z, Y), lift
ROWS = [((345, 668), (282, 686), 8, 128, 9.5, (-.985, .14), 1.0), ((428, 648), (300, 672), 16, 112, 12, (-.93, .34), 3.), ((452, 600), (305, 630), 18, 74, 13, (-.88, .46), 5.), ((468, 565), (340, 590), 16, 60, 13, (-.84, .54), 7), ((478, 535), (382, 565), 13, 48, 12.5, (-.76, .65), 8.5), ((488, 508), (415, 530), 11, 42, 12, (-.72, .70), 10), ((492, 482), (440, 500), 8, 40, 12, (-.7, .72), 11),
        ((440, 505), (318, 612), 15, 82, 14, (-.86, .5), 12.5), ((462, 480), (405, 520), 7, 58, 14, (-.82, .56), 14)]
def folded(skin, side):
    out = []
    for a, b, n, L, W, d, lift in ROWS:
        for i in range(n):
            t = i / max(1, n - 1); p = np.array(a) * (1 - t) + np.array(b) * t + RNG.normal(0, .6, 2); an = math.atan2(d[1], d[0]) + RNG.normal(0, .014); q = p + np.linspace(0, 1, 9)[:, None] * L * RNG.uniform(.92, 1.08) * np.array([math.cos(an), math.sin(an)]); X = skin(q[:, 0], q[:, 1]); X = gaussian_filter(X, 1.2, mode='nearest'); m = len(q) // 2; e = 6; N = np.array([1, -(skin(q[m, 0], q[m, 1] + e) - skin(q[m, 0], q[m, 1] - e)) / (2 * e), -(skin(q[m, 0] + e, q[m, 1]) - skin(q[m, 0] - e, q[m, 1])) / (2 * e)]).ravel(); N[1:] = np.clip(N[1:], -1.6, 1.6); N /= np.linalg.norm(N)
            out.append(feather(np.stack([X + .3, q[:, 1], q[:, 0]], -1), W * 1.12, lift * .55 + .9 * (i % 2) + RNG.uniform(0, .4), .2 if L < 100 else .26, '#1a191d' if lift > 4 else '#201d1e', .42, side=side, normal=N))
    return out
def tail():
    out = []
    for i in range(14): s = (i - 6.5) / 6.5; a = s * .3; L = 122 - 16 * abs(s); p = np.array([s * 22, 728 + 15 * abs(s) + .3 * i, 296.]); q = p + np.linspace(0, 1, 7)[:, None] * L * np.array([math.sin(a), .24, -math.cos(a)]); out.append(feather(q, 11.5, 1, .22, '#19171a', .35, 14, 7, normal=(.35 * s, -1, -.2)))
    return out
CHORD = .70
def spread(side):
    """An open wing in its own axes: s from the shoulder outwards, b back from the leading edge; ten primaries, then secondaries, coverts in rows, above and below."""
    out = []; S = 455.; lead = lambda s: np.stack([s, -16 * np.sin(np.pi * np.clip(s / 250, 0, 1)) - 62 * np.sin(np.pi * np.clip((s - 60) / (S - 60), 0, 1)) ** 2 * .0, 26 * np.sin(np.pi * np.clip(s / 330, 0, 1)) - 55 * np.clip((s - 190) / 265, 0, 1) ** 2], -1)
    for i in range(10): t = i / 9; s = 205 + 62 * t; r = lead(np.array([s]))[0] + [0, 1, -10]; an = .34 + 1.0 * t ** .8; L = 112 + 82 * t; q = r + np.linspace(0, 1, 9)[:, None] * L * np.array([math.sin(an), -.10 * t, -math.cos(an)]); out.append(feather(q, 17 - 4 * t, .5 + i * .45, .34, '#1c1a1c', .3, side=1, normal=(0, -1, 0), curl=.5))
    for i in range(17): t = i / 16; s = 8 + 196 * t; r = lead(np.array([s]))[0] + [0, 1, -14]; an = -.12 + .36 * t; L = 118 - 6 * t; q = r + np.linspace(0, 1, 9)[:, None] * L * np.array([math.sin(an), .05, -math.cos(an)]); out.append(feather(q, 12, .3 + .2 * (i % 2), .16, '#1f1c1d', .4, side=1, normal=(0, -1, 0)))
    for row, (L, W, b, lift) in enumerate(((66, 11, 12, 4), (50, 10.5, 9, 6), (38, 10, 4, 7.6), (28, 9.5, -2, 9), (20, 9, -9, 10))):
        for i in range(25): t = i / 24; s = 6 + 268 * t; r = lead(np.array([s]))[0] + [0, 0, -b]; an = -.1 + .4 * t + .8 * max(0, t - .72) / .28; q = r + np.linspace(0, 1, 7)[:, None] * L * (1 - .25 * t) * np.array([math.sin(an), .1 if row > 2 else .03, -math.cos(an)]); out.append(feather(q, W, lift * (1 - .4 * t), .3, '#18181c', .22, 12, 7, side=1, normal=(0, -1, 0)))
    for row, (L, W, b, lift) in enumerate(((72, 11, 12, 3), (52, 10.5, 8, 5), (36, 10, 2, 7), (24, 9.5, -6, 8.5))):   # below: smoky grey linings
        for i in range(24): t = i / 23; s = 6 + 262 * t; r = lead(np.array([s]))[0] + [0, 2, -b]; an = -.1 + .4 * t + .8 * max(0, t - .72) / .28; q = r + np.linspace(0, 1, 7)[:, None] * L * (1 - .25 * t) * np.array([math.sin(an), 0, -math.cos(an)]); f = feather(q, W, lift * (1 - .4 * t), .3, ('#4d484a', '#6d686a', '#8d888a', '#5c585b')[row], .3, 12, 7, side=1, normal=(0, 1, 0)); out.append(f)
    s = np.linspace(-6, 330, 60); L = lead(s); a = np.linspace(0, 2 * np.pi, 21); R = np.interp(s, [-6, 60, 200, 285, 330], [24, 17, 11, 6, .5]); V = L[:, None] + np.stack([0 * a, np.sin(a) * .62, np.cos(a) - .55], -1)[None] * R[:, None, None]; col = np.where((np.cos(a) > .75)[None, :, None] & (s[:, None, None] < 210), C('#a5a2a2'), C('#19191d')); out.append(Part('arm', V.reshape(-1, 3), quads(60, 21, True), np.broadcast_to(col, V.shape).reshape(-1, 3), 'feather', np.stack([np.repeat(s[:, None], 21, 1) / 20, np.repeat(a[None], 60, 0)], -1).reshape(-1, 2)))
    for p in out: p.V[:, 2] = p.V[:, 2] * CHORD
    for p in out: p.V[:, 0] *= side; (side < 0) and setattr(p, 'F', p.F[:, ::-1])
    return out

def leg(side, hang=False):
    """Shank, three toes with joints, webs and claws. The ankle is at the origin; toes point to +Z."""
    J = [(-.46, 128, (0, .36, .72, 1)), (-.02, 144, (0, .3, .58, .82, 1)), (.42, 128, (0, .27, .5, .7, .87, 1))]; arch = lambda q: 9 * np.clip(1 - np.asarray(q, float), 0, 1) ** 1.6; ends = []
    def f(P):
        d = cone(P, (0, -58, -8), (0, -14, 0), 12.5, 10.5); d = smin(d, cone(P, (0, -14, 0), (0, -9, 6), 12.5, 11), 8)
        for an, L, js in J:
            u = np.array([math.sin(an), 0, math.cos(an)])
            for a, b in zip(js[:-1], js[1:]): r = 7.8 - 3.2 * a; d = smin(d, cone(P, u * L * a + [0, -r - arch(a), 4], u * L * b + [0, -r + 1.2 - arch(b), 4], r * (1.12 if a else 1), r * .72), 3.2)
        return smin(d, cone(P, (0, -8, -4), (-6, -5, -20), 6, 3.5), 5)
    V, F, _ = solid(f, (-95, -80, -40), (90, 8, 190), 1.5); sc = noise(V / 3.2, 11) * .5 + noise(V * [.5, .22, .5], 12) * .35; Nn = grad(f, V); V = V + Nn * (sc * .8)[:, None]; col = C('#dd5f12') * (1 + .28 * noise(V / 14., 13) + .3 * sc)[:, None]; col = mix(col, C('#7d3213'), (.4 * step(.2, .7, noise(V / 5., 14)))[:, None]); out = [Part('leg', V, F, np.clip(col, 0, 1), 'foot')]
    for an, L, js in J:
        u = np.array([math.sin(an), 0, math.cos(an)]); t = np.linspace(0, 1, 14); c = u * (L - 5 + 25 * t)[:, None] + np.stack([0 * t, -5.5 - 4.5 * np.sin(np.pi * t * .8) + 6 * t ** 2, 4 + 0 * t], -1); a = np.linspace(0, 2 * np.pi, 13); r = 5 * (1 - t ** 1.5) + .3; s = np.cross(u, (0, 1, 0)); X = c[:, None] + (np.cos(a)[None, :, None] * s + np.sin(a)[None, :, None] * np.array([0, 1.15, 0])) * r[:, None, None]; out.append(Part('claw', X.reshape(-1, 3), quads(14, 13), C('#141212'), 'horn'))
    for (a0, L0, _), (a1, L1, _) in zip(J[:-1], J[1:]):
        nu, nv = 26, 18; w, t = np.meshgrid(np.linspace(0, 1, nu), np.linspace(.04, 1, nv), indexing='ij'); L = (L0 * (1 - w) + L1 * w) * (1 - .07 * np.sin(np.pi * w) * t); an = a0 + (a1 - a0) * w; Yp = -arch(t) - 5.4 - 2.6 * (np.abs(2 * w - 1) ** 2) - 1.6 * t * np.sin(w * 3 * np.pi) ** 2 * .6 + .5 * noise(np.stack([w * 14, t * 12, 0 * t], -1), 15); G = np.stack([np.sin(an) * L * t, Yp, np.cos(an) * L * t + 4], -1); col = C('#ea7420') * (1 + .16 * noise(np.stack([w * 9, t * 22, 0 * t], -1), 16))[..., None]
        for d, fl in ((0, True), (1.6, False)): out.append(Part('web', (G + [0, d, 0]).reshape(-1, 3), quads(nu, nv, fl), np.clip(col, 0, 1).reshape(-1, 3), 'foot'))
    if side < 0:
        for p in out: p.V[:, 0] *= -1; p.F = p.F[:, ::-1]
    return out


# ---------------------------------------------------------------- to Blender
def shader(kind):
    if kind in bpy.data.materials: return bpy.data.materials[kind]
    m = bpy.data.materials.new(kind); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = Nodes(nt); col = N.node('Attribute', attribute_name='col').outputs['Color']; pos = N.node('TexCoord').outputs['Object']; o = N.node('OutputMaterial').inputs[0]
    if kind == 'hair': sh = N.node('BsdfPrincipled', {'Base Color': col, 'Roughness': .62, 'Specular IOR Level': .32, 'Sheen Weight': .12, 'Sheen Roughness': .4}).outputs[0]
    elif kind == 'eye': sh = N.node('BsdfPrincipled', {'Base Color': col, 'Roughness': .02, 'Coat Weight': 1., 'Coat Roughness': .01}).outputs[0]
    elif kind == 'horn': b = N.node('Bump', {'Height': N.noise(pos, 900, 4), 'Distance': .00012, 'Strength': .6}).outputs[0]; sh = N.node('BsdfPrincipled', {'Base Color': col, 'Roughness': .62, 'Specular IOR Level': .3, 'Normal': b, 'Subsurface Weight': .08, 'Subsurface Radius': (1, .35, .15), 'Subsurface Scale': .0010}).outputs[0]
    elif kind == 'foot':
        v = N.node('TexVoronoi', {'Vector': pos, 'Scale': 1050}, feature='DISTANCE_TO_EDGE').outputs[0]; h = N.math('ADD', N.ramp(v, 0, .12), N.math('MULTIPLY', N.noise(pos, 420, 5), .7)); b = N.node('Bump', {'Height': h, 'Distance': .0003, 'Strength': .9}).outputs[0]; sh = N.node('BsdfPrincipled', {'Base Color': N.mix(N.ramp(v, 0, .06, .45, 0), col, (.16, .03, .006)), 'Roughness': .42, 'Normal': b, 'Subsurface Weight': .22, 'Subsurface Radius': (1, .3, .1), 'Subsurface Scale': .0018}).outputs[0]
    elif kind == 'feather':
        X = N.sep(N.node('UVMap', uv_map='uv').outputs[0]); barb = N.node('TexWave', {'Vector': N.node('CombineXYZ', {0: N.math('SUBTRACT', X[0], N.math('MULTIPLY', N.math('ABSOLUTE', X[1]), 1.1)), 1: 0, 2: 0}).outputs[0], 'Scale': 2.6, 'Distortion': 1.4, 'Detail': 3}).outputs[1]; b = N.node('Bump', {'Height': N.math('ADD', barb, N.math('MULTIPLY', N.ramp(N.math('ABSOLUTE', X[1]), 0, .045, 1.6, 0), 1)), 'Distance': .00022, 'Strength': .75}).outputs[0]; sh = N.node('BsdfPrincipled', {'Base Color': N.mix(N.math('MULTIPLY', barb, .4), col, N.mix(.5, col, (.09, .085, .09))), 'Roughness': .66, 'Specular IOR Level': .22, 'Sheen Weight': .06, 'Normal': b}).outputs[0]
    else: sh = N.node('BsdfPrincipled', {'Base Color': col, 'Roughness': .8, 'Specular IOR Level': .2}).outputs[0]
    nt.links.new(sh, o); return m
def put(p, smooth=True):
    V = to3(p.V).astype('f4'); F = p.F; k = F.shape[1]; me = bpy.data.meshes.new(p.name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i4')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype='i4')); me.attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[np.clip(p.col, 0, 1), np.ones(len(V))].astype('f4').ravel())
    if p.uv is not None: me.uv_layers.new(name='uv').data.foreach_set('uv', p.uv[F.ravel()].astype('f4').ravel())
    me.polygons.foreach_set('use_smooth', np.full(len(F), smooth)); me.update(calc_edges=True); me.validate(); me.materials.append(shader(p.mat)); o = bpy.data.objects.new(p.name, me); bpy.context.collection.objects.link(o); return o
def hairs(name, V, F, n, pose=lambda P: P, seed=1, skip=None):
    """Short plumage: every hair keeps the colour of the place where it is rooted."""
    r = np.random.default_rng(seed); t = V[F]; cr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); ar = np.linalg.norm(cr, axis=1); wt = ar * (1 + 1.6 * (t[:, 0, 1] < 400)); i = r.choice(len(F), n, p=wt / wt.sum()); a, b = r.random((2, n)); fl = a + b > 1; a[fl], b[fl] = 1 - a[fl], 1 - b[fl]; P = t[i, 0] + a[:, None] * (t[i, 1] - t[i, 0]) + b[:, None] * (t[i, 2] - t[i, 0]); N = grad(SOFT, P, 4)
    if skip is not None: k = ~skip(P); P, N = P[k], N[k]
    n = len(P); d = flow(P, N); Y = P[:, 1]; L = np.interp(Y, [220, 340, 400, 470, 560, 720, 790, 806], [6, 7, 10, 12, 14, 19, 19, 9]) * r.uniform(.65, 1.25, n); L = np.where((inside(P[:, 2], Y, FACE) > 2) & (Y < 380), 5.5 * r.uniform(.7, 1.2, n), L); near = np.minimum(np.hypot(P[:, 2] - 591, Y - 262) - 12, 40).clip(1.5); L = np.where(Y < 300, np.minimum(L, near * .8 + 2), L)
    clump = np.stack([noise(P / 5., 40 + j) for j in range(3)], -1); low = step(430, 480, Y)[:, None]; high_, edge = scales(P); d = d + (.11 - .10 * low) * clump + r.normal(0, .05, (n, 3)) * (1 - .7 * low); k = 5; s = np.linspace(0, 1, k)[None, :, None]; lift = (.16 + .10 * step(500, 760, Y)) * (1 - low[:, 0]) + low[:, 0] * (.05 + .045 * high_); G = P[:, None] + d[:, None] * L[:, None, None] * s + N[:, None] * (L * lift)[:, None, None] * (np.sin(s * 2.4)) + np.array([0, 1, 0]) * L[:, None, None] * s ** 2 * .06
    col = paint(P + d * (L * .4)[:, None], 1.) * (1 + (.1 - .07 * low) * r.normal(size=n)[:, None].clip(-1.6, 1.6)) * (1 + (.08 - .06 * low[:, 0]) * noise(P / 5., 50))[:, None] * (1 - .035 * low * edge[:, None]); G = pose(G.reshape(-1, 3)).reshape(n, k, 3); c = bpy.data.hair_curves.new(name); c.add_curves([k] * n); c.position_data.foreach_set('vector', to3(G).astype('f4').ravel()); W = np.interp(Y, [220, 400, 700], [.42, .5, .62])[:, None] * (1 - s[0, :, 0] ** 1.6 * .88) * K; rad = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); rad.data.foreach_set('value', W.astype('f4').ravel())
    c.attributes.new('col', 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', np.c_[np.clip(col, .002, 1), np.ones(n)].astype('f4').ravel()); c.materials.append(shader('hair')); o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); return o
def rot(P, c, ax, a): c = np.array(c, float); q = P - c; s, k = math.sin(a), math.cos(a); i, j = [(1, 2), (2, 0), (0, 1)][ax]; o = q.copy(); o[..., i] = q[..., i] * k - q[..., j] * s; o[..., j] = q[..., i] * s + q[..., j] * k; return o + c


def tip(P):
    """In the air and on the water the body tips forward and the head is lifted a little."""
    a = .12 * step(470, 380, P[..., 1]); c = np.array([0, 430, 560.]); q = P - c; s, k = np.sin(a), np.cos(a); return rot(np.stack([q[..., 0], q[..., 1] * k - q[..., 2] * s, q[..., 1] * s + q[..., 2] * k], -1) + c, (0, 600, 480), 0, -.72)

SOFT = None
def bird(pose='stand', hair=620000, fine=1.6):
    """Everything of one bird. Returns the parts by name, and puts hairs into the scene when hair > 0."""
    global SOFT
    SOFT = SOFT or Soft(); V, F, _ = solid(SOFT, (-205, 200, 215), (205, 818, 690), fine); W, G, _ = solid(lambda P: np.minimum(SOFT(P), wing_core(P)), (-4, 440, 170), (190, 760, 640), 1.6); base = Skin(V, F); wing = Skin(W, G); wing.H = gaussian_filter(wing.H, 7); out = {}
    fly = pose == 'fly'
    turn = tip if fly else (lambda P: P)
    out['body'] = [Part('body', turn(V), F, paint(V), 'skin')]; out['bill'] = [bill().turned(turn)]; out['face'] = [p.turned(turn) for p in face(base)]; out['tail'] = [p.turned(turn) for p in tail()]
    for s, n in ((1, 'wing-l'), (-1, 'wing-r')):
        if fly:
            up = -.62 if s > 0 else -1.12
            def w(P, s=s, up=up): Q = rot(P * 1.42, (0, 0, 0), 2, up * s); k = np.abs(P[..., 0]) / 420; Q = Q + np.stack([0 * k, 60 * k ** 2, 0 * k], -1); return turn(rot(Q, (0, 0, 0), 0, .82) + np.array([s * 84, 508, 520]))
            out[n] = [p.turned(w) for p in spread(s)]
        else: out[n] = folded(wing, s)
    for s, n in ((1, 'leg-l'), (-1, 'leg-r')):
        if fly: out[n] = [p.turned(lambda P, s=s: turn(rot(P, (0, -58, -8), 0, -1.05) + np.array([s * 66, 850, 440]))) for p in leg(s)]
        else: out[n] = [p.turned(lambda P, s=s: rot(P, (0, 0, 0), 1, .16 * s) + np.array([s * 66, 861.5, 440 + 8 * s])) for p in leg(s)]
    if hair:
        cover = None if fly else (lambda P: (P[:, 1] > 505) & (inside(P[:, 2], P[:, 1], np.array([(470, 520), (440, 590), (395, 670), (300, 712), (330, 640), (400, 560)], float)) > 6)); hairs('plumage', V, F, hair, turn, 1, cover)
    return out


def rock(seed=2, flat=False):
    from common import fbm
    n = 420; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij'); X, Z = u * 900, v * 1100; P = np.stack([X / 260, 0 * X, Z / 260], -1); h = 60 * fbm(P, 6, seed) + 16 * np.abs(noise(P * 3.1, seed + 9)) - (X / 900) ** 2 * 300 - np.clip(np.abs(Z) / 1100, 0, 1) ** 2.2 * 420; flat_ = np.exp(-((X / 170) ** 2 + ((Z - 40) / 200) ** 2) ** 2); h = h * (1 - flat_) + flat_ * (h[n // 2, n // 2] * 0 + 7 * noise(P * 4, 3)); Y = Y0 - h + 6; p = Part('rock', np.stack([X, Y, Z + Z0 - 20], -1).reshape(-1, 3), quads(n, n), (.2, .19, .17), 'rock'); m = bpy.data.materials.new('rock'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = Nodes(nt); pos = N.node('TexCoord').outputs['Object']
    a = N.noise(pos, 9, 9, .66); c = N.mix(N.ramp(a, .3, .72), (.045, .042, .038), (.27, .255, .23)); L = N.math('MULTIPLY', N.ramp(N.noise(pos, 13, 8, .7), .52, .58), N.ramp(N.noise(pos, 90, 5, .7), .36, .52)); c = N.mix(N.math('MULTIPLY', L, .92), c, N.mix(N.noise(pos, 60, 4), (.42, .15, .012), (.62, .33, .035))); w = N.ramp(N.noise(N.vec('ADD', pos, (4, 1, 2)), 17, 7, .7), .62, .66); c = N.mix(N.math('MULTIPLY', w, .8), c, (.52, .53, .48)); H = N.math('ADD', a, N.math('ADD', N.math('MULTIPLY', N.noise(pos, 130, 7, .7), .3), N.math('MULTIPLY', L, .16))); b = N.node('Bump', {'Height': H, 'Distance': .011, 'Strength': 1}).outputs[0]
    nt.links.new(N.node('BsdfPrincipled', {'Base Color': c, 'Roughness': .87, 'Normal': b}).outputs[0], N.node('OutputMaterial').inputs[0]); return put(p)
def backdrop(low, high, sun=(-.55, -.62, .56), power=4.2, fill=.62):
    """Soft open sky for light, and a plain blurred distance behind the bird."""
    import mathutils
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = Nodes(nt); d = N.node('TexCoord').outputs['Generated']; z = N.sep(d)[2]; soft = N.noise(d, 2.2, 2); lit = N.mix(N.ramp(z, -.25, .7), (.2, .19, .17), (.62, .8, 1.05)); see = N.mix(N.ramp(N.math('ADD', z, N.math('MULTIPLY', N.math('SUBTRACT', soft, .5), .35)), -.16, .1), low, high); cam = N.node('LightPath').outputs[0]
    nt.links.new(N.node('Background', {0: N.mix(cam, lit, see), 1: N.math('ADD', N.math('MULTIPLY', cam, 1 - fill), fill)}).outputs[0], N.node('OutputWorld').inputs[0]); l = bpy.data.lights.new('sun', 'SUN'); l.energy, l.angle, l.color = power, .035, (1, .93, .82); o = bpy.data.objects.new('sun', l); o.rotation_euler = mathutils.Vector(sun).to_track_quat('Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def sea():
    V = np.array([(-90000, 1900, -90000), (90000, 1900, -90000), (90000, 1900, 90000), (-90000, 1900, 90000)], float); o = put(Part('sea', V, np.array([[0, 1, 2, 3]]), (0, 0, 0), 'sea')); m = o.data.materials[0]; nt = m.node_tree; nt.nodes.clear(); N = Nodes(nt); pos = N.node('TexCoord').outputs['Object']; h = N.math('ADD', N.noise(pos, 1.4, 6, .6, (1, 2, 1), .5), N.math('MULTIPLY', N.noise(pos, 7, 4), .25)); foam = N.math('MULTIPLY', N.ramp(N.noise(pos, .9, 9, .68, (1, 1.6, 1), .9), .56, .66), .85); b = N.node('Bump', {'Height': h, 'Distance': .16, 'Strength': 1}).outputs[0]
    nt.links.new(N.node('BsdfPrincipled', {'Base Color': N.mix(foam, (.012, .075, .085), (.6, .68, .68)), 'Roughness': N.mix(foam, (.08,) * 3, (.7,) * 3), 'Normal': b}).outputs[0], N.node('OutputMaterial').inputs[0])
P3 = lambda x, Y, Z: tuple(to3(np.array([x, Y, Z], float)))
#: pose, camera and target in photo pixels, lens, size, aperture, surroundings
SHOTS = {
    'side': ('stand', (-5200, 470, 600), (0, 560, 545), 160, (1200, 949), 8, 'rock', ((.10, .09, .075), (.004, .06, .155))),
    'front': ('stand', (60, 170, 1700), (0, 312, 625), 125, (1200, 870), 13, 'rock', ((.34, .34, .33), (.42, .42, .42))),
    'quarter': ('stand', (2500, 330, 2900), (0, 545, 505), 130, (1100, 1100), 9, 'rock', ((.13, .115, .09), (.09, .17, .24))),
    'back': ('stand', (1700, 250, -2600), (0, 560, 470), 110, (1100, 1100), 10, 'rock', ((.13, .115, .09), (.09, .17, .24))),
    'flight': ('fly', (3300, 830, 2350), (40, 560, 520), 88, (1500, 1000), 11, None, ((.03, .13, .16), (.10, .28, .33))),
    'rock': ('stand', (2900, 380, 2200), (0, 640, 420), 62, (1500, 1000), 10, 'sea', None),
}
def picture(name):
    pose, cam, look, lens, size, f, ground, bg = SHOTS[name]; bpy.ops.wm.read_factory_settings(use_empty=True); parts = bird(pose)
    for n, ps in parts.items():
        for m in {p.mat for p in ps}: put(join(f'{n}-{m}', [p for p in ps if p.mat == m], m))
    if ground: rock()
    if ground == 'sea': sea(); backdrop((.5, .6, .66), (.42, .58, .72))
    else: backdrop(*bg) if name != 'front' else backdrop(*bg, sun=(-.5, -.75, .7), power=2.6, fill=.9)
    if 'size' in O: k = float(O['size']); size = tuple(int(q * k) for q in size)
    hd.film(f'{OUT}/puffin-{name}.png', P3(*cam), P3(*look), size, lens, int(O.get('samples', 96)), .35, f); s = bpy.context.scene; print(name, 'done', flush=True)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if 'glb' in O: from puffin_glb import make; make(OUT)
    elif 'rig' in O: from puffin_rig import make; make(OUT)
    else: [picture(n) for n in (A[1:] or SHOTS)]

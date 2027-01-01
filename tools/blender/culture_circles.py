"""
Culture circles, proof test: one harbour street, one camera and one light, built in four traditions of 1588.

    python tools/blender/culture_circles.py <out dir> [london|amsterdam|danzig|seville ...] [--size=1536x1024] [--samples=96] [--count]

The camera, the street's length and the parts are shared. A circle is one entry of CIRCLES (numbers, surfaces, light), one house function
(its grammar) and one quay function (what stands and lies on its waterside). --count builds the light version for phones instead and prints
its triangles, after faces nobody can see are thrown away, as town_styles.py does for the game; --pack writes that scene for culture_measure.mjs.
"""
import json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import hd
from hd import Geo

PI = math.pi; QUAY, WATER, ROW = 9., -1.35, (-9., 66.)
FLAT, PLAIN = [(0, 0), (1, 0)], [(0, 0), (.5, .012), (1, 0)]
PANTILE = [(t, .035 * math.sin(2 * PI * t) + .02) for t in np.linspace(0, 1, 7)]
BARREL = [(t, (.075 * math.sin(PI * min(t / .62, 1)) if t < .62 else -.03 * math.sin(PI * (t - .62) / .38))) for t in np.linspace(0, 1, 9)]
CIRCLES = {   # sun: direction, strength, colour; air: colour of the distance
    'london':    dict(widths=(5.2, 6.4, 4.8, 5.8), stones=(.2, .26, .035, 'cobble', 'ground'), edge='timber', tree=None, sun=((.93, -.12, .33), 6.2, (1, .72, .46)), air=(.70, .64, .57)),
    'amsterdam': dict(widths=(4.3, 5.1, 4.6, 5.6), stones=(.105, .2, .008, 'klinker', 'ground'), edge='stone', tree='elm', sun=((.9, -.42, .42), 5.8, (1, .8, .6)), air=(.72, .71, .68)),
    'danzig':    dict(widths=(6.6, 7.2, 6.2, 7.6), stones=(.3, .32, .07, 'fieldstone', 'ground'), edge='timber', tree=None, sun=((.95, .1, .4), 6.6, (1, .78, .56)), air=(.64, .67, .72)),
    'seville':   dict(widths=(9.2, 7.4, 10.4, 8.2), stones=(.13, .16, .04, 'cobble-warm', 'ground-warm'), edge='bank', tree='orange', sun=((.78, -.34, .78), 7.6, (1, .87, .7)), air=(.84, .75, .62)),
}
BANK = 5.9   # where Seville's street ends and the bare river bank, the Arenal, begins to fall
KIT = {}   # what town_styles.py asks of a house for the game: d depth, floors, terrace, plain (no stall, no granary)
LIGHT = FAR = False   # LIGHT: the build for phones. FAR: what stands across the water in a picture


# ---------------------------------------------------------------- parts that every circle uses
def wall(g, mat, w, z0, z1, holes=(), y=0, deep=.22, x0=0, reveal=None):
    """A front with rectangular holes (x0, z0, x1, z1), and the depth of each hole."""
    xs = sorted({x0, w, *(h[0] for h in holes), *(h[2] for h in holes)}); zs = sorted({z0, z1, *(h[1] for h in holes if z0 < h[1] < z1), *(h[3] for h in holes if z0 < h[3] < z1)}); V, F = [], []
    for a, b in zip(xs[:-1], xs[1:]):
        for c, d in zip(zs[:-1], zs[1:]):
            m, n = (a + b) / 2, (c + d) / 2
            if any(h[0] < m < h[2] and h[1] < n < h[3] for h in holes): continue
            F.append(np.arange(4) + len(V)); V += [(a, y, c), (b, y, c), (b, y, d), (a, y, d)]
    g.add(mat, V, F)
    for a, c, b, d, *_ in holes:
        e = y + deep; q = [(a, y, c), (a, e, c), (a, e, d), (a, y, d), (b, e, c), (b, y, c), (b, y, d), (b, e, d), (a, y, d), (a, e, d), (b, e, d), (b, y, d), (a, e, c), (a, y, c), (b, y, c), (b, e, c)]; g.add(reveal or mat, q, np.arange(16).reshape(4, 4))


def window(g, a, c, b, d, glass, frame, y=0, mull=2, transom=.0, deep=.13, bar=.07, sill=None):
    g.add(glass, [(a, y + deep, c), (b, y + deep, c), (b, y + deep, d), (a, y + deep, d)], [[0, 1, 2, 3]])
    e = bar
    for p in (a + e / 2, b - e / 2): g.box(frame, p - e / 2, y + deep - .07, c, p + e / 2, y + deep + .03, d, .002, grain=True)
    for q in (c + e / 2, d - e / 2): g.box(frame, a, y + deep - .075, q - e / 2, b, y + deep + .03, q + e / 2, .002, grain=True)
    for i in range(1, mull): p = a + (b - a) * i / mull; g.box(frame, p - e * .4, y + deep - .065, c, p + e * .4, y + deep + .02, d, .002, grain=True)
    if transom: q = c + (d - c) * transom; g.box(frame, a, y + deep - .07, q - e * .45, b, y + deep + .02, q + e * .45, .002, grain=True)
    if sill: g.box(sill, a - .1, y - .09, c - .1, b + .1, y + deep, c, .004)


def door(g, a, b, c, d, mat='oak-door', y=0, deep=.18, arch=0):
    n = max(3, round((b - a) / .19))
    for i in range(n): p, q = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; g.box(mat, p + .003, y + deep, c, q - .003, y + deep + .05, d, .002, grain=True)
    for z in (c + .35, c + (d - c) * .55, d - .3): g.box('iron', a + .04, y + deep - .012, z, a + (b - a) * .72, y + deep, z + .05)
    if not LIGHT: g.lathe('iron', [(.0, 0), (.05, .01), (.05, .03), (0, .04)], 10, b - .16, y + deep - .02, c + 1.05)


def spandrel(g, mat, a, b, top, r, y=0, deep=.2, pointed=0):
    """Fills the corners over an arch whose crown is at top; r: rise."""
    m, h, n = (a + b) / 2, (b - a) / 2, 9 if LIGHT else 18; t = np.linspace(-1, 1, n)
    z = top - r + r * (np.sqrt(np.clip(1 - t * t, 0, 1)) if not pointed else np.clip(1 - np.abs(t) ** 1.7, 0, 1)); X = m + t * h; i = np.arange(n - 1)
    V = np.r_[np.c_[X, np.full(n, y), z], np.c_[X, np.full(n, y), np.full(n, top + .001)], np.c_[X, np.full(n, y + deep), z]]; g.add(mat, V, np.r_[np.c_[i, i + 1, i + n + 1, i + n], np.c_[i, i + 2 * n, i + 2 * n + 1, i + 1]])
def ring(g, mat, a, b, top, r, y, w=.2, out=.05, n=13):
    """Wedge stones round an arch."""
    if LIGHT: n = 7
    m, h = (a + b) / 2, (b - a) / 2; T = np.linspace(PI, 0, n + 1); cz = top - r
    for s, e in zip(T[:-1], T[1:]):
        s, e = s - .012, e + .012; P = [(m + math.cos(q) * (h + o), cz + math.sin(q) * (r + o)) for q, o in ((s, 0), (e, 0), (e, w), (s, w))]; g.poly(mat, P[::-1] if False else P, .1, y - out)


def slope(g, kind, mat, o, u, v, L, S):
    if FAR: g.tiles(mat, o, u, v, L, S, FLAT, .45, .4, .03, .02); return
    if LIGHT: o, u, v = map(np.asarray, (o, u, v)); g.add(mat, [o, o + u * L, o + u * L + v * S, o + v * S], [[0, 1, 2, 3]], np.array([[(0, 0), (L, 0), (L, S), (0, S)]], float)); return
    o, u, v = (np.asarray(q, float) for q in (o, u, v)); q = o - np.cross(u, v) * .035; g.add('oak-dark', [q, q + u * L, q + u * L + v * S, q + v * S], [[0, 1, 2, 3]])   # boards under the tiles
    prof, w, e = dict(plain=(PLAIN, .18, .13), pan=(PANTILE, .24, .27), barrel=(BARREL, .25, .32), slate=(FLAT, .24, .15), monk=(BARREL, .23, .34), sheet=(FLAT, .6, 2.2))[kind]; g.tiles(mat, o, u, v, L, S, prof, w, e, .022 if kind != 'sheet' else .01, .02 if kind == 'plain' else .012)
def roof_deep(g, kind, mat, w, depth, z, rise, y0=0, over=.25):
    """Ridge runs back from the street: the gable faces the water."""
    S = math.hypot(w / 2, rise) + over; c, s = (w / 2) / (S - over), rise / (S - over)
    slope(g, kind, mat, (-over * c, y0 + depth, z - over * s), (0, -1, 0), (c, 0, s), depth, S); slope(g, kind, mat, (w + over * c, y0, z - over * s), (0, 1, 0), (-c, 0, s), depth, S)
    n = 3 if LIGHT else round(depth / .35)
    for i in range(n): a, b = y0 + depth * i / n, y0 + depth * (i + 1) / n + .03; g.lathe(mat, [(.11, 0), (.12, b - a)], 8, a0=0, a1=PI, rnd=g.rng.random()) if False else g.tube(mat, [(w / 2, a, z + rise - .01), (w / 2, b, z + rise + .015)], .1, 8)
def roof_long(g, kind, mat, w, depth, z, rise, over=.55, back=True):
    """Ridge runs along the street: the eaves face the water."""
    S = math.hypot(depth / 2, rise); c, s = (depth / 2) / S, rise / S; slope(g, kind, mat, (-.12, -over, z - over * s / c), (1, 0, 0), (0, c, s), w + .24, S + over / c)
    if back: slope(g, kind, mat, (w, depth, z), (-1, 0, 0), (0, -c, s), w, S)
    n = 4 if LIGHT else round(w / .36)
    for i in range(n): a, b = -.12 + (w + .24) * i / n, -.12 + (w + .24) * (i + 1) / n + .03; g.tube(mat, [(a, depth / 2, z + rise), (b, depth / 2, z + rise + .02)], .11, 8)
def chimney(g, mat, x, y, z, h, w=.75, pots=2, cap='brick'):
    g.box(mat, x - w / 2, y - .3, z, x + w / 2, y + .3, z + h); g.box(mat, x - w / 2 - .06, y - .36, z + h - .26, x + w / 2 + .06, y + .36, z + h - .12); g.box(mat, x - w / 2 - .03, y - .33, z + h - .1, x + w / 2 + .03, y + .33, z + h)
    for i in range(pots): g.lathe('terracotta', [(.12, 0), (.1, .1), (.09, .42), (.12, .44), (.12, .5), (.08, .5), (.07, .1)], 12, x + (i - (pots - 1) / 2) * .32, y, z + h)
def body(g, mat, w, depth, z, rise=0, y0=.02):
    """Sides and back, so that no light gets in; with a plain gable at the back if rise."""
    V = [(0, y0, -.5), (0, depth, -.5), (0, depth, z), (0, y0, z), (w, y0, -.5), (w, depth, -.5), (w, depth, z), (w, y0, z)]; g.add(mat, V, [[1, 0, 3, 2], [4, 5, 6, 7], [5, 1, 2, 6]])
    if rise: g.add(mat, [(0, depth, z), (w, depth, z), (w / 2, depth, z + rise)], [[1, 0, 2]])
    g.add('dark', [(0, .4, 0), (w, .4, 0), (w, .4, z), (0, .4, z)], [[0, 1, 2, 3]])


# ---------------------------------------------------------------- shared props
def barrel(g, x, y, s=1.):
    with g.push(x, y, 0, g.rng.random() * 6):
        n = 9 if LIGHT else 28; P = [(.0, .84), (.25, .84), (.255, .88), (.285, .88), (.31, .74), (.335, .56), (.34, .44), (.335, .32), (.31, .14), (.285, 0)]; g.lathe('oak-grey', [(r * s, z * s) for r, z in P], n, smooth=False)
        for z, r in ((.05, .297), (.2, .323), (.64, .328), (.8, .302)): g.lathe('iron', [(r * s, z * s), ((r + .008) * s, z * s), ((r + .006) * s, (z + .05) * s), (r * s, (z + .05) * s)], n)
def crate(g, x, y, s=.7, fill=None):
    with g.push(x, y, 0, g.rng.normal(0, .2)):
        for i in range(4):
            z = s * .24 * i
            for a, b in (((-s / 2, -s / 2), (s / 2, -s / 2)), ((s / 2, -s / 2), (s / 2, s / 2)), ((s / 2, s / 2), (-s / 2, s / 2)), ((-s / 2, s / 2), (-s / 2, -s / 2))): g.beam('deal', (*a, z + .09), (*b, z + .09), .025, s * .215)
        for a in (-1, 1):
            for b in (-1, 1): g.beam('deal', (a * s * .46, b * s * .46, 0), (a * s * .46, b * s * .46, s * .97), .06, .06)
        if fill:
            for _ in range(8 if LIGHT else 70): r = g.rng.uniform(.045, .06) * (1 if fill != 'cabbage' else 1.9); ball(g, fill, *(g.rng.uniform(-s * .4, s * .4, 2)), s * .93 + g.rng.uniform(0, .1), r)
        else:
            for i in range(4): g.box('deal', -s / 2, -s / 2 + s * .25 * i, s * .95, s / 2, -s / 2 + s * .25 * i + s * .24, s * .98, .003, grain=True)
def ball(g, mat, x, y, z, r, sq=1., n=10): t = np.linspace(-PI / 2, PI / 2, 4 if LIGHT else 8); g.lathe(mat, np.c_[np.abs(np.cos(t)) * r, np.sin(t) * r * sq], 6 if LIGHT else n, x, y, z)
def sack(g, x, y, z=0, lie=False):
    nu, nv = (8, 5) if LIGHT else (30, 20); a, t = np.meshgrid(np.linspace(0, 2 * PI, nu + 1), np.linspace(0, 1, nv), indexing='ij'); r = .27 * (np.sin(PI * np.clip(t, .02, 1) ** .62) ** .5 * (1 - .12 * t) + .02); r = np.where(t > .9, .07 + .5 * (t - .9), r); f = g.rng.random() * 9; r = r * (1 + .05 * np.sin(3 * a + f + 4 * t) + .03 * np.sin(7 * a + f * 2 + 9 * t) * t); X, Y, Z = r * np.cos(a), r * np.sin(a) * .82, t * .72
    if lie: X, Z = Z - .36, X * .72 + .2
    q = (np.arange(nu)[:, None] * nv + np.arange(nv - 1)).ravel()
    with g.push(x, y, z, g.rng.random() * 6): g.add('sack', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([q, q + nv, q + nv + 1, q + 1], 1), None, None, True); lie or g.lathe('rope', [(.075, .655), (.09, .665), (.075, .68)], 12)
def jar(g, x, y, s=1., lean=0):
    P = [(.03, 0), (.12, .05), (.25, .28), (.31, .5), (.29, .68), (.17, .84), (.1, .9), (.1, .97), (.14, 1.), (.135, 1.03), (.08, 1.03), (.07, .9)]; g.lathe('terracotta', [(r * s, z * s) for r, z in P], 9 if LIGHT else 32, x, y)
def basket(g, x, y, fill='apple', s=1.):
    n = 9 if LIGHT else 30
    for i in range(3 if LIGHT else 8): r = .2 + .012 * i; z = i * .04; g.lathe('rope', [(r * s, z), ((r + .022) * s, z + .02), (r * s, z + .042)], n, x, y)
    for _ in range(6 if LIGHT else 46): a, r = g.rng.random() * 6.3, .2 * s * math.sqrt(g.rng.random()); ball(g, fill, x + r * math.cos(a), y + r * math.sin(a), .29 + g.rng.uniform(0, .07) - r * .15, g.rng.uniform(.04, .052))
def wheel(g, x, y, z, r):
    n = 16; T = np.linspace(0, 2 * PI, n * 2 + 1); g.curve('oak-grey', [(x, y + r * math.cos(t), z + r * math.sin(t)) for t in T], .07, .08, (1, 0, 0)); g.curve('iron', [(x, y + (r + .045) * math.cos(t), z + (r + .045) * math.sin(t)) for t in T], .06, .012, (1, 0, 0))
    for i in range(10): t = i * 2 * PI / 10; g.beam('oak-grey', (x, y + .08 * math.cos(t), z + .08 * math.sin(t)), (x, y + r * math.cos(t), z + r * math.sin(t)), .035, .05, (1, 0, 0))
    g.tube('oak-dark', [(x - .16, y, z), (x - .1, y, z), (x + .1, y, z), (x + .16, y, z)], [.07, .1, .1, .07], 12)
def cart(g, x, y, rot, load='sack'):
    with g.push(x, y, 0, rot):
        r = .58; wheel(g, -.72, 0, r, r); wheel(g, .72, 0, r, r); g.beam('oak-dark', (-.75, 0, r), (.75, 0, r), .09, .09)
        for i in range(6): g.box('oak-grey', -.55 + i * .183, -1.1, .78, -.55 + i * .183 + .175, 1.1, .82, .003, grain=True)
        for s in (-1, 1):
            g.beam('oak-grey', (s * .5, -2.6, .55), (s * .5, 1.15, .74), .08, .1)
            for z in (.9, 1.07): g.beam('oak-grey', (s * .57, -1.1, z), (s * .6, 1.1, z), .03, .13)
            for p in (-1, -.35, .35, 1): g.beam('oak-dark', (s * .56, p, .76), (s * .62, p, 1.2), .05, .06)
        if load == 'bale': bale(g, 0, -.45, .82, .05); bale(g, 0, .45, .82, -.04); return
        for p in (-.6, 0, .55): sack(g, g.rng.uniform(-.2, .2), p, .82, True)
        sack(g, 0, -.2, 1.12, True)
def bollard(g, x, y, stone=False):
    if stone: g.lathe('stone-grey', [(.24, 0), (.22, .1), (.17, .16), (.16, .5), (.23, .58), (.24, .7), (.16, .8), (0, .82)], 9 if LIGHT else 28, x, y)
    else: g.lathe('oak-dark', [(.13, -.2), (.125, .5), (.12, .74), (.09, .8), (0, .82)], 9 if LIGHT else 22, x, y)
    a = np.linspace(0, 2 * PI * 4, 12 if LIGHT else 110); g.tube('rope', np.c_[x + (.15 + .01 * np.sin(a * 3)) * np.cos(a), y + .15 * np.sin(a), .22 + a / a[-1] * .16 + .008 * np.sin(a * 5)], .024, 6)
    a = np.linspace(0, 2 * PI * 5, 14 if LIGHT else 160); r = .16 + .022 * a / PI; g.tube('rope', np.c_[x - .75 + r * np.cos(a), y + .25 + r * np.sin(a), .035 + .01 * np.sin(a * 2.3)], .024, 6)
def lantern(g, x, y, z):
    """An iron bracket and a horn lantern of a watchman's kind."""
    if KIT: g.lamp = (x, y - .5, z); return   # the game hangs its own, which can be lit
    g.tube('iron', [(x, y, z + .5), (x, y - .3, z + .56), (x, y - .5, z + .5), (x, y - .5, z + .38)], .014); g.lathe('iron', [(.1, .0), (.1, .02), (.0, .02)], 8, x, y - .5, z); g.lathe('glass-lit', [(.075, .02), (.075, .26)], 8, x, y - .5, z, smooth=False); g.lathe('iron', [(.11, .26), (.04, .36), (0, .38)], 8, x, y - .5, z)
    for i in range(4): a = i * PI / 2 + .4; g.beam('iron', (x + .085 * math.cos(a), y - .5 + .085 * math.sin(a), z), (x + .085 * math.cos(a), y - .5 + .085 * math.sin(a), z + .27), .012, .012)
def awning(g, x0, x1, z, out=1.9, mat='canvas-red', posts='oak-dark'):
    nu, nv = (6, 4) if LIGHT else (60, 22); u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); X = x0 + (x1 - x0) * u; Y = -out * v; Z = z - .95 * v - .16 * np.sin(PI * v) * (1 + .5 * np.sin(u * 2 * PI * 2) ** 2) + .012 * np.sin(u * 60) * v; hang = v > .93; Z = Z - np.where(hang, (v - .93) * 3.6, 0); Y = np.where(hang, -out * .95, Y)
    q = (np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)).ravel(); F = np.stack([q, q + 1, q + nv + 1, q + nv], 1); g.add(mat, np.stack([X, Y, Z], -1).reshape(-1, 3), F, np.stack([X, Y], -1).reshape(-1, 2)[F], None, True)
    for p in (x0 + .06, x1 - .06): g.beam(posts, (p, -out * .95, 0), (p, -out * .95, z - .98), .11, .11); g.beam(posts, (p, 0, z - .06), (p, -out * .95, z - .98), .07, .08)
    g.beam(posts, (x0, -out * .95, z - 1.), (x1, -out * .95, z - 1.), .08, .09)
def stall(g, x, fill=('apple', 'cabbage', 'apple')):
    with g.push(x, -1.15, 0):
        for i in range(3): g.box('deal', -1.05, -.45 + i * .3, .72 + i * .09, 1.05, -.16 + i * .3, .76 + i * .09, .003, grain=True)
        for a in (-.95, .95):
            for b in (-.4, .4): g.beam('oak-grey', (a, b, 0), (a, b, .74 + .1 * (b > 0)), .07, .07)
        for i, f in enumerate(fill):
            for _ in range(4 if LIGHT else 60): ball(g, f, -.7 + i * .7 + g.rng.uniform(-.29, .29), g.rng.uniform(-.42, .4), .87 + g.rng.uniform(0, .13), .1 if f == 'cabbage' else .048)
def tree(g, x, y, kind='elm', s=1.):
    rng = g.rng; ends = []
    def grow(p, d, L, r, n):
        pts = [p]; k = 5
        for i in range(k): d = d + rng.normal(0, .13, 3) + (0, 0, .05); d /= np.linalg.norm(d); pts.append(pts[-1] + d * L / k)
        g.tube('bark', pts, np.linspace(r, r * .62, k + 1), 5 if n < 2 else 10)
        if n == 0: ends.extend(pts[2:]); return
        for _ in range(3 if n < 3 else 4): q = d + rng.normal(0, .5 if kind == 'elm' else .62, 3); q[2] = abs(q[2]) * .8 + .25; grow(pts[-1 - rng.integers(0, 2)], q / np.linalg.norm(q), L * rng.uniform(.62, .8), r * .56, n - 1)
    H = dict(elm=2.5, orange=1.5)[kind] * s; grow(np.array([x, y, -.1]), np.array([0, 0, 1.]), H, dict(elm=.17, orange=.08)[kind] * s, 1 if LIGHT else 4); E = np.array(ends); N = 300 if LIGHT else dict(elm=52000, orange=16000)[kind]
    P = E[rng.integers(0, len(E), N)] + rng.normal(0, .26 * (s if kind == 'elm' else .8), (N, 3)); leaves(g, 'leaf-' + kind, P, (.075 if kind == 'elm' else .07) * (4 if LIGHT else 1))
    if kind == 'orange':
        for p in E[rng.integers(0, len(E), 6 if LIGHT else 46)]: ball(g, 'orange', *(p + rng.normal(0, .22, 3)), .05)
def leaves(g, mat, P, s):
    N = len(P); a = g.rng.normal(size=(N, 3)); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(a, g.rng.normal(size=(N, 3))); b /= np.linalg.norm(b, axis=1)[:, None]; n = np.cross(a, b); k = (s * g.rng.uniform(.6, 1.2, N))[:, None]
    V = np.stack([P - a * k, P + b * k * .5 - n * k * .12, P + a * k, P - b * k * .5 - n * k * .12], 1).reshape(-1, 3); g.add(mat, V, np.arange(4 * N).reshape(-1, 4), None, np.repeat(g.rng.random(N), 4))
def ivy(g, x, z0, z1, w=.5, y=-.05):
    if LIGHT: return
    N = int(1500 * (z1 - z0) * w); z = g.rng.uniform(z0, z1, N); m = x + .25 * np.sin(z * 1.4) + .1 * np.sin(z * 4.1); P = np.c_[m + g.rng.normal(0, w * .42, N) * (1.15 - .6 * (z - z0) / (z1 - z0)), y - np.abs(g.rng.normal(0, .07, N)), z]; leaves(g, 'leaf-ivy', P, .05)
def palm(g, x, y, h):
    P = np.c_[x + .35 * np.linspace(0, 1, 14) ** 2, np.full(14, y), np.linspace(-.2, h, 14)]; g.tube('bark', P, .17 + .025 * (np.arange(14) % 2), 12); top = P[-1]
    for i in range(9 if LIGHT else 34):
        a = g.rng.random() * 2 * PI; el = g.rng.uniform(-.5, 1.25); L = g.rng.uniform(2, 2.7); t = np.linspace(0, 1, 5 if LIGHT else 34); r = L * t * math.cos(el) * (1 - .12 * t); z = L * t * math.sin(el) - 1.7 * t ** 2.2; C = np.c_[top[0] + r * math.cos(a), top[1] + r * math.sin(a), top[2] + z]; g.tube('leaf-palm', C, np.linspace(.03, .006, len(t)), 4)
        T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; sd = np.array([-math.sin(a), math.cos(a), 0])
        for q in (-1, 1): l = (.46 * np.sin(PI * (t * .9 + .08)) ** .6)[:, None]; tip = C + (sd * q * .8 + T * .6 - np.array([0, 0, .35])) * l; w = T * (.3 if LIGHT else .024); g.add('leaf-palm', np.stack([C - w, C + w, tip], 1).reshape(-1, 3), np.arange(3 * len(t)).reshape(-1, 3))
def boat(g, x, y, L=7., rot=0, load=True, mast=False, beam=1.05, z=None, heel=0):
    c, h = math.cos(heel), math.sin(heel)
    with g.push(x, y, WATER if z is None else z, rot), g.push(m=np.array([[c, 0, h, 0], [0, 1, 0, 0], [-h, 0, c, 0], [0, 0, 0, 1.]])):
        n, k = (9, 6) if LIGHT else (40, 17); t = np.linspace(0, 1, n); a = np.linspace(-PI / 2, PI / 2, k); W = beam * np.sin(PI * (t * .985 + .0075)) ** .6; sheer = .62 + .5 * (2 * t - 1) ** 2
        def shell(q, lo): return np.stack([W[:, None] * q * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .6, np.repeat(((t - .5) * L)[:, None], k, 1), -.32 + lo + (sheer[:, None] + .32 - lo) * (1 - np.abs(np.cos(a)) ** .8)], -1)
        i = (np.arange(n - 1)[:, None] * k + np.arange(k - 1)).ravel(); F = np.stack([i, i + k, i + k + 1, i + 1], 1); UV = np.stack([np.repeat(((t - .5) * L)[:, None], k, 1), np.repeat((a * 1.3)[None], n, 0)], -1).reshape(-1, 2)
        for q, lo, f in ((1, 0, F[:, ::-1]), (.93, .06, F)): g.add('tarred' if q == 1 else 'oak-grey', shell(q, lo).reshape(-1, 3), f, UV[f], None, True)
        for s in (0, -1):
            P = shell(.965, 0)[:, s]
            for u, v in zip(P[:-1], P[1:]): g.beam('oak-grey', u, v, .12, .06, wob=0, rnd=.4)
        for p in (-.28, -.05, .2): w = beam / 1.05 * math.sin(PI * ((p + .5) * .985 + .0075)) ** .6; g.box('oak-grey', -w * .92, p * L - .12, .38, w * .92, p * L + .12, .43, .003, grain=True)
        if load:
            for _ in range(7): sack(g, g.rng.uniform(-.38, .38) * beam, g.rng.uniform(-.22, .32) * L, .08 + g.rng.uniform(0, .25), True)
        if mast: g.tube('deal', [(0, .1 * L, 0), (0, .1 * L, 4), (0, .1 * L, 8)], [.09, .075, .04], 10); g.tube('deal', [(0, .12 * L, 5.6), (0, -.15 * L, 7.4)], .05, 8); furled(g, L)
def furled(g, L):
    t = np.linspace(0, 1, 26); g.tube('canvas-pale', np.c_[.07 * np.sin(t * 30), .12 * L - t * .27 * L, 5.55 + 1.8 * t], .11 + .03 * np.sin(t * 38), 9)
    for s in (-1, 1): g.tube('rope', [(0, .1 * L, 7.6), (s * .95, -.02 * L, .62)], .014, 5)


# ---------------------------------------------------------------- props that belong to one or two circles only
def soft(g, mat, a, b, c, e=.35):
    """A stuffed block: a ball pulled towards a box."""
    nu, nv = (8, 5) if LIGHT else (36, 18); u, v = np.meshgrid(np.linspace(0, 2 * PI, nu + 1), np.linspace(-PI / 2, PI / 2, nv), indexing='ij'); S = lambda q: np.sign(q) * np.abs(q) ** e; k = (np.arange(nu)[:, None] * nv + np.arange(nv - 1)).ravel()
    P = np.stack([a * S(np.cos(v)) * S(np.cos(u)), b * S(np.cos(v)) * S(np.sin(u)), c * (1 + S(np.sin(v)))], -1).reshape(-1, 3); LIGHT or P.__iadd__(.012 * np.sin(P[:, [1, 2, 0]] * 19 + g.rng.random() * 9)); g.add(mat, P, np.stack([k, k + nv, k + nv + 1, k + 1], 1), None, None, True)
def bale(g, x, y, z=0, rot=0):
    """English cloth or wool, packed in canvas and roped."""
    with g.push(x, y, z, rot):
        soft(g, 'canvas-pale', .52, .33, .27)
        for p in (-.27, .05, .3): q = lambda c: math.copysign(abs(c) ** .35, c); g.tube('rope', [(p, .336 * q(math.cos(t)), .27 + .276 * q(math.sin(t))) for t in np.linspace(.01, 2 * PI + .01, 9 if LIGHT else 41)], .013, 3 if LIGHT else 6)
def lying(g, x, y, z, rot, r=.34):
    """A frame in which what stands along z lies on its side."""
    c, s = math.cos(rot), math.sin(rot); return g.push(m=np.array([[-s, 0, c, x], [c, 0, s, y], [0, 1, 0, z + r], [0, 0, 0, 1.]]))
def casks(g, x, y, rot=0, rows=3):
    """Casks on their sides, piled up."""
    for k in range(rows):
        for i in range(rows - k):
            a = (i - (rows - k - 1) / 2) * .7
            with lying(g, x - math.sin(rot) * a, y + math.cos(rot) * a, .6 * k, rot): barrel(g, 0, 0)
def faggots(g, x, y, rot=0, n=7):
    """Bundles of brushwood, the fuel of London's bakers."""
    for k in range(n):
        row = 0 if k < 4 else 1; a = (k - 1.5) * .36 if row == 0 else (k - 5) * .36
        with g.push(x, y, 0, rot), lying(g, 0, a, .3 * row, 0, .17):
            if LIGHT: g.lathe('bark', [(0, 0), (.16, 0), (.15, .6), (.17, 1.2), (0, 1.2)], 6); continue
            for _ in range(34): q, r = g.rng.random() * 6.3, .15 * math.sqrt(g.rng.random()); e = r * 1.25; g.tube('bark', [(r * math.cos(q) * 1.2, r * math.sin(q) * 1.2, g.rng.uniform(-.1, .06)), (r * math.cos(q) * .8, r * math.sin(q) * .8, .6), (e * math.cos(q + .2), e * math.sin(q + .2), g.rng.uniform(1.15, 1.34))], [.016, .013, .006], 5)
            for z in (.38, .84): g.lathe('rope', [(.135, z), (.165, z + .02), (.135, z + .04)], 14)
def heap(g, mat, x, y, r, h, lump=.07):
    """Coal, peat or grain: a low heap, and loose lumps at its foot."""
    n = 9 if LIGHT else 60; k = 4 if LIGHT else 16; a = np.linspace(0, 2 * PI, n + 1); t = np.linspace(0, 1, k); R = r * t[:, None] * (1 + .1 * np.sin(3 * a) + .06 * np.sin(7 * a)); z = h * (1 - t[:, None] ** 1.3) * np.ones_like(a) - .02; w = g.rng.normal(0, lump * .35, z.shape); w[:, -1] = w[:, 0]; z = z + w * (t[:, None] < 1)
    i, j = (q.ravel() for q in np.meshgrid(np.arange(k - 1), np.arange(n), indexing='ij')); q = i * (n + 1) + j; g.add(mat, np.stack([x + R * np.cos(a), y + R * np.sin(a), z], -1).reshape(-1, 3), np.stack([q, q + n + 1, q + n + 2, q + 1], 1))
    for _ in range(6 if LIGHT else 260): b, d = g.rng.random() * 6.3, r * g.rng.random() ** .5 * 1.12; s = lump * g.rng.uniform(.4, 1); g.box(mat, x + d * math.cos(b) - s, y + d * math.sin(b) - s * .8, max(0, h * (1 - min(1, d / r) ** 1.3)) - s * .4, x + d * math.cos(b) + s, y + d * math.sin(b) + s * .8, max(0, h * (1 - min(1, d / r) ** 1.3)) + s, s * .3)
def deals(g, x, y, L=4., rot=0, rows=5, n=4):
    """Sawn boards with laths between them, as they left the Baltic."""
    with g.push(x, y, 0, rot):
        for k in range(rows):
            z = .1 + k * .13
            for p in (-L * .38, 0, L * .38): g.box('oak-grey', -.02, p - .04, z - .05 if k else 0, n * .29, p + .04, z)
            for i in range(n): e = g.rng.normal(0, .09, 2); g.box('deal', i * .29 + .01, -L / 2 + e[0], z, i * .29 + .275, L / 2 + e[1], z + .075, .004, grain=True)
def sledge(g, x, y, rot):
    """Amsterdam moved its goods on sledges: wheels were taxed and shook the houses."""
    with g.push(x, y, 0, rot):
        for s in (-.42, .42): g.curve('oak-dark', [(s, -1.35, .34), (s, -1.15, .12), (s, -.85, .05), (s, 1.2, .05)], .08, .1); [g.beam('oak-dark', (s, p, .05), (s, p, .34), .07, .07) for p in (-.6, .25, 1.)]
        for p in (-.6, .25, 1.): g.beam('oak-grey', (-.55, p, .36), (.55, p, .36), .1, .08)
        for p in (-.33, 0, .33): g.box('oak-grey', p - .13, -.95, .4, p + .13, 1.2, .44, .003, grain=True)
        with lying(g, 0, -.75, .44, PI / 2): barrel(g, 0, 0)
        with lying(g, 0, .22, .44, PI / 2): barrel(g, 0, 0)
        g.tube('rope', [(-.42, -1.3, .32), (-.1, -1.9, .06), (.25, -2.5, .03)], .018, 5)
def nets(g, x, y, L=3.4, rot=0):
    """Herring nets hung up to dry."""
    with g.push(x, y, 0, rot):
        for p in (0, L / 2, L): g.beam('oak-grey', (0, p, 0), (0, p, 1.9), .09, .09); g.beam('oak-grey', (-.45, p, 0), (0, p, 1.1), .06, .06)
        g.tube('deal', [(0, -.2, 1.9), (0, L / 2, 1.88), (0, L + .2, 1.9)], .045, 6); P = lambda u, v: (.05 + .1 * math.sin(u * 9) * v, .1 + u * (L - .2), 1.9 - v * (1.35 + .22 * math.sin(u * 7)))
        if LIGHT: g.add('net', [P(u, v) for u in np.linspace(0, 1, 6) for v in (0, 1)], [[2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2] for k in range(5)]); return
        for s in (-1, 1):
            for k in np.arange(-.6, 1.6, .016): q = [(k + s * v * .36, v) for v in np.linspace(0, 1, 9) if 0 <= k + s * v * .36 <= 1]; len(q) > 1 and g.tube('rope', [P(*c) for c in q], .0032, 3)
        g.tube('rope', [P(u, 1) for u in np.linspace(0, 1, 24)], .014, 5); [ball(g, 'deal', *P(u, 1), .04) for u in np.linspace(.03, .97, 11)]
def scales(g, x, y, rot=0):
    """The weighing beam of the grain trade: a frame, an iron beam and two boards on ropes."""
    with g.push(x, y, 0, rot):
        for s in (-1, 1): g.beam('oak-dark', (s * 1.25, -.55, 0), (s * 1.1, 0, 2.75), .13, .13); g.beam('oak-dark', (s * 1.25, .55, 0), (s * 1.1, 0, 2.75), .13, .13); g.beam('oak-dark', (s * 1.2, -.36, .9), (s * 1.2, .36, .9), .09, .09)
        g.beam('oak-dark', (-1.4, 0, 2.8), (1.4, 0, 2.8), .17, .19); g.beam('iron', (0, 0, 2.75), (0, 0, 2.3), .03, .03); g.curve('iron', [(-.8, 0, 2.2), (0, 0, 2.32), (.8, 0, 2.36)], .05, .07)
        for s, h in ((-.8, .18), (.8, .36)):
            g.box('oak-grey', s - .36, -.36, h, s + .36, .36, h + .05, .003, grain=True); [g.tube('rope', [(s + a, b, h + .05), (s, 0, 2.2)], .012, 4) for a in (-.33, .33) for b in (-.33, .33)]
        sack(g, -.8, -.05, .23); [g.lathe('iron', [(.0, 0), (.1, 0), (.1, .13), (.05, .16), (0, .17)], 10, .8 + a, b, .41) for a, b in ((-.15, .1), (.12, .12), (0, -.14))]
def botija(g, x, y, z=0, s=1., lie=None):
    """The Seville olive jar: a plain pale egg with a thick ring for a mouth, made to be stowed in a hold. Oil and wine went to the Indies in them."""
    P = [(.0, 0), (.07, .015), (.14, .09), (.185, .21), (.19, .32), (.155, .43), (.085, .5), (.055, .52), (.085, .53), (.09, .56), (.08, .585), (.045, .585), (.04, .5)]; f = lambda: g.lathe('biscuit', [(r * s, h * s) for r, h in P], 8 if LIGHT else 26)
    if lie is None:
        with g.push(x, y, z - .03): f()
    else:
        with lying(g, x, y, z, lie, .185 * s): f()
def tinaja(g, x, y, s=1.):
    """The great household jar: wide mouth, flat foot, as tall as a child."""
    g.lathe('terracotta', [(r * s, h * s) for r, h in ((0, 0), (.2, 0), (.24, .08), (.4, .42), (.46, .72), (.42, .98), (.3, 1.13), (.26, 1.16), (.3, 1.19), (.31, 1.24), (.26, 1.25), (.23, 1.1), (0, 1.))], 10 if LIGHT else 40, x, y); g.box('deal', x - .3 * s, y - .29 * s, 1.25 * s, x + .3 * s, y + .29 * s, 1.28 * s, .004, grain=True)
def chest(g, x, y, z=0, rot=0, s=1.):
    with g.push(x, y, z, rot):
        g.box('oak-door', -.5 * s, -.27 * s, 0, .5 * s, .27 * s, .46 * s, .003, grain=True); g.box('oak-door', -.52 * s, -.29 * s, .46 * s, .52 * s, .29 * s, .54 * s, .003, grain=True)
        for p in (-.33, 0, .33): g.box('iron', (p - .025) * s, -.3 * s, 0, (p + .025) * s, .3 * s, .55 * s)
def pentice(g, x0, x1, z, out=1.15):
    """London's shop roof: lapped boards on brackets, and the shop's lower shutter let down as a counter."""
    n = 3 if LIGHT else 5
    for k in range(n): a, b = k / n, (k + 1) / n; q = .03; g.add('oak-grey', [(x0, -out * b - .03, z - .42 * b + q), (x1, -out * b - .03, z - .42 * b + q), (x1, -out * a, z - .42 * a + .0), (x0, -out * a, z - .42 * a + .0)], [[0, 1, 2, 3]]); g.beam('oak-grey', (x0, -out * b - .03, z - .42 * b + q - .02), (x1, -out * b - .03, z - .42 * b + q - .02), .03, .045)
    for p in np.linspace(x0 + .12, x1 - .12, 3): g.beam('oak-dark', (p, 0, z - .05), (p, -out, z - .47), .07, .09); g.beam('oak-dark', (p, 0, z - .85), (p, -out * .72, z - .36), .07, .08)
def lattice(g, a, z0, b, z1, out=.3, mat='oak-door'):
    """A box of crossed laths before a window, a thing Seville kept from Moorish days."""
    g.box(mat, a - .06, -out, z0 - .1, b + .06, 0, z0 - .03, .002, grain=True); g.box(mat, a - .1, -out - .05, z1, b + .1, 0, z1 + .07, .002, grain=True); g.box('dark', a + .01, -out + .05, z0, b - .01, -out + .06, z1)
    for x in (a - .02, b + .02): g.beam(mat, (x, -out, z0 - .05), (x, -out, z1), .06, .06); g.box(mat, x - .015, -out, z0, x + .015, 0, z1, 0, grain=True)
    g.beam(mat, (a, -out, (z0 + z1) / 2), (b, -out, (z0 + z1) / 2), .05, .05); w, h = b - a, z1 - z0; d = .5 if LIGHT else .105
    for s in (-1, 1):
        for c in np.arange(d / 2, w + h, d):   # x + s z = c, cut to the frame
            p = [(c - t, t) for t in (max(0, c - w), min(h, c))]; p = [(w - u if s < 0 else u, v) for u, v in p]
            if abs(p[0][1] - p[1][1]) > .03: g.beam(mat, (a + p[0][0], -out - .004 * s, z0 + p[0][1]), (a + p[1][0], -out - .004 * s, z0 + p[1][1]), .022, .012, (0, 1, 0), 0)
def waterstairs(g, y, n=7):
    """A landing of the Thames watermen: steps down along the quay, with posts."""
    for k in range(n): g.box('oak-grey', QUAY + .12, y + k * .34, -.1 - .21 * (k + 1), QUAY + 1.35, y + k * .34 + .36, -.02 - .21 * (k + 1), .006, grain=True)
    g.box('oak-grey', QUAY - .1, y - 1.1, -.07, QUAY + 1.35, y + .02, .03, .005, grain=True); g.beam('oak-dark', (QUAY + 1.3, y, -.15), (QUAY + 1.3, y + n * .34, -.25 - .21 * n), .1, .2)
    for k, p in enumerate((y - 1.05, y, y + n * .17, y + n * .34)): g.beam('oak-dark', (QUAY + 1.36, p, -3), (QUAY + 1.36, p, .95 - max(0, k - 1) * .68), .15, .15)
    g.beam('oak-dark', (QUAY + 1.36, y - 1.05, .88), (QUAY + 1.36, y, .88), .07, .09); g.beam('oak-dark', (QUAY + 1.36, y, .88), (QUAY + 1.36, y + n * .34, -.5), .07, .09)


# ---------------------------------------------------------------- the grammar of each circle: one house, front at y = 0, street towards -y
def house_london(g, w, i, far=False):
    """English: timber frame and plaster, each floor out over the one below, gable to the street, small diamond panes, brick stacks."""
    r = g.rng; n = 3 if i % 3 else 2; H = [2.75, 2.5 + .2 * (i % 3 == 1), 2.35][:n]; d = 9.; pl = ('plaster-london', 'plaster-london', 'plaster-ochre', 'limewash')[i % 4]; T = 'oak-dark' if i % 2 == 0 else 'oak-grey'; z, jet = 0, 0; body(g, pl, w, d, sum(H), 0, .02)
    for f, h in enumerate(H):
        y = -jet
        with g.push(0, y, z):
            holes = []
            if f == 0:
                a = .55 if i % 2 else w - 1.6; holes = [(a, 0, a + 1.02, 2.1)]; b0, b1 = (a + 1.5, w - .45) if i % 2 else (.45, a - .5); m0 = (b0 + b1) / 2; b0, b1 = max(b0, m0 - .85), min(b1, m0 + .85); holes.append((b0, .85, b1, 2.15)); wall(g, pl, w, 0, h, holes); door(g, a, a + 1.02, 0, 2.1); window(g, b0, .85, b1, 2.15, 'glass-diamond', T, mull=max(2, round((b1 - b0) / .55)), transom=.66); g.box('stone-grey', 0, -.06, -.3, a - .08, .1, .42, .008); g.box('stone-grey', a + 1.1, -.06, -.3, w, .1, .42, .008); g.box('stone-grey', a - .1, -.42, -.3, a + 1.12, .05, .1, .008); g.box(T, b0 - .1, -.42, .72, b1 + .1, 0, .79, .004, grain=True)
                for p in (b0, b1): g.beam(T, (p, -.02, .42), (p, -.36, .72), .07, .08)
                for p in (a - .09, a + 1.11, b0 - .1, b1 + .1): g.beam(T, (p, -.02, .1), (p, -.02, h), .17, .12, (0, 1, 0))
                lantern(g, a - .25 if a > .6 else a + 1.25, 0, 1.95)
            else:
                ww = min((1.75, 1.4, 1.95, 1.55)[(i + f) % 4], w * .36); c = w * (.5, .42, .56, .47, .6)[(i * 2 + f) % 5]; hw = (c - ww / 2, .72, c + ww / 2, 1.98); wall(g, pl, w, 0, h, [hw]); ori = f == 1 and i % 2 == 0
                if ori:   # a window that stands out on brackets
                    with g.push(0, -.42, 0):
                        window(g, *hw, 'glass-diamond', T, mull=3, transom=.62, deep=.06, bar=.085); g.box(T, hw[0] - .06, -.04, .58, hw[2] + .06, .42, .72, .004, grain=True); g.box(T, hw[0] - .1, -.08, 1.98, hw[2] + .1, .42, 2.08, .004, grain=True)
                        for p in (hw[0], hw[2]): g.add('glass-diamond', [(p, .06, .72), (p, .42, .72), (p, .42, 1.98), (p, .06, 1.98)], [[0, 1, 2, 3]])
                    for p in np.linspace(hw[0] + .1, hw[2] - .1, 3): g.curve(T, [(p, -.0, .2), (p, -.18, .3), (p, -.36, .56)], .1, .09, (1, 0, 0))
                else: window(g, *hw, 'glass-diamond', T, mull=3 if ww > 1.5 else 2, transom=.62 if (i + f) % 3 else 0, sill=T)
                sp = .5 if i % 4 == 0 else .92; m = max(3, round(w / sp))
                for j in range(m + 1):
                    p = .08 + (w - .16) * j / m
                    if hw[0] - .1 < p < hw[2] + .1: g.beam(T, (p, -.02, .1), (p, -.02, .62), .12, .09, (0, 1, 0)); g.beam(T, (p, -.02, 2.02), (p, -.02, h), .12, .09, (0, 1, 0))
                    else: g.beam(T, (p, -.02, .1), (p, -.02, h), .14 + .05 * (j in (0, m)), .1, (0, 1, 0))
                for p in (hw[0] - .07, hw[2] + .07): g.beam(T, (p, -.025, .1), (p, -.025, h), .14, .11, (0, 1, 0))
                for s, p in ((1, .15), (-1, w - .15)):
                    if sp > .6: t = np.linspace(0, 1, 7); g.curve(T, [(p + s * .85 * q ** 1.6 * min(1, w / 5.5), -.03, 1.5 * (1 - q) ** .8 + .15 if f % 2 else .2 + 2.0 * q) for q in t], .13, .08, (0, 1, 0))
                g.beam(T, (0, -.03, .62), (hw[0], -.03, .64), .1, .13); g.beam(T, (hw[2], -.03, .64), (w, -.03, .62), .1, .13)
            g.beam(T, (-.03, -.03, h - .09), (w + .03, -.03, h - .09), .14, .19)
            if f: g.beam(T, (-.04, -.05, .05), (w + .04, -.05, .05), .18, .22); [g.box(T, p - .07, .0, -.17, p + .07, .5, -.03, .004, grain=True) for p in np.linspace(.15, w - .15, round(w / .5))]; [g.curve(T, [(p, .44, -.85), (p, .3, -.5), (p, .02, -.17)], .13, .13, (1, 0, 0)) for p in (.1, w - .1)]
        for q in (0, w): g.add(pl, [(q, y, z), (q, .1, z), (q, .1, z + h), (q, y, z + h)], [[1, 0, 3, 2]] if q == 0 else [[0, 1, 2, 3]])
        z += h; jet += .42 if f < n - 1 else 0
    y, rise = -jet, w * .62; g.poly(pl, [(0, z), (w, z), (w / 2, z + rise)], .2, y); s = 1 / math.hypot(w / 2, rise)
    for q in (-1, 1): e = np.array([w / 2 + q * (w / 2 + .3), y - .22, z - .3 * rise * 2 / w]); g.beam(T, e, (w / 2, y - .22, z + rise + .03), .07, .26); g.curve(T, [(w / 2 + q * (.1 + .3 * w * k), y - .03, z + rise * (.62 - .56 * k ** 1.7)) for k in np.linspace(0, 1, 7)], .12, .08, (0, 1, 0))
    g.beam(T, (w * .16, y - .03, z + rise * .3), (w * .84, y - .03, z + rise * .3), .1, .15); g.beam(T, (w / 2, y - .03, z), (w / 2, y - .03, z + rise * .92), .14, .1, (0, 1, 0)); aw = .52; window(g, w / 2 - aw, z + rise * .32, w / 2 + aw, z + rise * .32 + .8, 'glass-diamond', T, y - .13, 2, deep=.08)
    roof_deep(g, 'plain', 'tile-red', w, d + jet, z, rise, y - .18, .34); chimney(g, 'brick-london', w * (.16 if i % 2 else .84), 3.4, z + rise * .05, rise * .95 + 1.5, .95, 2 + i % 2)
    if i in (1, 6, 9): pentice(g, a + 1.25, w - .1, 2.5) if i % 2 else pentice(g, .1, a - .2, 2.5); i == 1 and stall(g, w / 2 + .8)
    if i in (0, 4): ivy(g, w - .25 if i == 0 else .3, .1, z * .85, .55, -jet * .4 - .2)


def stepped(g, mat, cap, w, z, rise, n, y=0, thick=.35, stone=.09):
    P = [(0, z), (w, z)]; sx, sz = (w / 2 - .42) / n, rise / n
    for k in range(n): x0, x1, a, b = k * sx, w - k * sx, z + k * sz, z + (k + 1) * sz; wall(g, mat, x1, a, b, y=y, x0=x0); g.box(mat, x0, y + .01, a, x1, y + thick, b); g.box(cap, x0 - .05, y - .06, b, x0 + sx + .04, y + thick + .05, b + stone, .004); g.box(cap, x1 - sx - .04, y - .06, b, x1 + .05, y + thick + .05, b + stone, .004)
    t = w / 2; b = z + rise; g.box(mat, t - .42, y, b, t + .42, y + thick, b + .55); g.box(cap, t - .5, y - .07, b + .55, t + .5, y + thick + .07, b + .66, .004); return b + .66
def house_amsterdam(g, w, i, far=False):
    """Dutch: very narrow plots, dark small brick with pale stone blocks, half the front glass in crossed frames with shutters, a wooden shop front, stepped gable, hoist beam."""
    if i % 4 == 2 and not KIT: return wooden(g, w, i)
    PIC = not KIT; d = KIT.get('d', 11.); H = np.array([3.2, 2.85, 2.55][:KIT.get('floors', 2 if i % 7 == 4 else 3)]) * (1, 1.09, .94, 1.04, .9)[i % 5]; H[0] = 3.2; hh = sum(H); br = 'brick-dutch'; S = 'sandstone'; sh = 'paint-red' if i % 3 else 'paint-green'; rise = w * .82; holes = []; W = []; body(g, br, w, d, hh, rise * .92, .02)
    n = 2; a = .42; bw = (w - 2 * a - .5) / n
    if PIC: a = .55 + .12 * (i % 3); bw = min(1.28, bw - .3); gap = w - 2 * a - 2 * bw
    else: gap = .5
    for f in range(1, len(H)):
        z = sum(H[:f]) + .5
        for k in range(n): x = a + k * (bw + gap); W.append((x, z + .1 * PIC, x + bw, z + H[f] - (.98 if PIC else .72)))
    wall(g, br, w, H[0], hh, W)
    for k, (x, z, x1, z1) in enumerate(W):
        window(g, x, z, x1, z1, 'glass-square', 'deal', mull=2, transom=.52, deep=.1, bar=.085, sill=S); mid = z + (z1 - z) * .52
        g.poly(br, [(x - .08, z1), (x1 + .08, z1), (x1 + .14, z1 + .24), (x - .14, z1 + .24)], .05, -.025)
        for q in (x - .1, x1 - .08):
            if KIT or i % 3 == 0: g.box(S, q, -.03, z1 + .02, q + .18, .02, z1 + .23, .004); g.box(S, q, -.025, mid - .1, q + .18, .02, mid + .1, .004)
        op = (i + k) % 3
        if PIC and (i * 3 + k * 2) % 5 < 2:   # the lower lights had shutters before they had glass: many stand closed
            for p, q in ((x + .05, x + bw / 2 - .01), (x + bw / 2 + .01, x1 - .05)): g.box(sh, p, -.0, z + .05, q, .06, mid - .03, .003, grain=True); [g.box('iron', p + .03, -.012, zz, q - .03, 0, zz + .04) for zz in (z + .2, mid - .25)]
            continue
        for s, hx in ((-1, x), (1, x1)):   # the lower lights have shutters that fold out
            o = bw / 2 - .03
            with g.push(hx, -.03, 0, (-.32 if s < 0 else .32) * (1 + .5 * (op == 1))): p, q = (-o if s < 0 else 0), (0 if s < 0 else o); g.box(sh, p, -.045, z + .02, q, 0, mid - .03, .002, grain=True); [g.box('iron', p + .02, -.055, zz, q - .02, -.045, zz + .04) for zz in (z + .2, mid - .3)]
    for zz in (H[0] + .02, *([H[0] + H[1] + .1] if len(H) > 2 and (KIT or i % 3 == 0) else []), *([hh] if KIT or i % 2 else [])): g.box(S, -.02, -.045, zz, w + .02, .03, zz + .13, .003)
    # shop front of oak and glass under a small roof
    T = 'oak-dark' if KIT or i % 3 else 'oak-grey'; lo = .95 if KIT else 1.5; dx = .3 if i % 2 else w - 1.35; wall(g, T, w, 0, H[0], [(dx, .3, dx + 1.0, 2.3), (dx, 2.42, dx + 1.0, 3.0), *([(1.55, lo, w - .25, 3.0)] if i % 2 else [(.25, lo, w - 1.6, 3.0)])]); a0, a1 = (1.55, w - .25) if i % 2 else (.25, w - 1.6)
    door(g, dx, dx + 1.0, .3, 2.3, 'paint-green' if i % 2 else 'oak-door', deep=.1); window(g, dx, 2.42, dx + 1., 3., 'glass-square', T, mull=2, deep=.08); window(g, a0, lo, a1, 3., 'glass-square', T, mull=3 if KIT else max(3, round((a1 - a0) / .5)), transom=.5 if KIT else 0, deep=.08); g.box(T, a0 - .05, -.38, .84, a1 + .05, .0, .9, .003, grain=True)
    if PIC: [g.box(sh, p + .03, -.05, .98, p + .03 + (a1 - a0) / 3 - .06, .0, lo - .06, .003, grain=True) for p in np.linspace(a0, a1, 4)[:-1]]; g.box(T, a0 - .05, -.06, lo - .05, a1 + .05, .03, lo + .04, .003, grain=True)
    for k in range(3): g.box('stone-grey', dx - .18 - .0 * k, -.95 + .28 * k, -.2, dx + 1.18, 0, .1 * (k + 1), .006)
    for p in np.linspace(.08, w - .08, 4): g.beam(T, (p, -.03, 0), (p, -.03, H[0]), .15, .1, (0, 1, 0))
    slope(g, 'slate', 'lead', (-.08, -.62, H[0] - .12), (1, 0, 0), (0, .93, .36), w + .16, .7); g.beam(T, (-.08, -.6, H[0] - .16), (w + .08, -.6, H[0] - .16), .07, .1)
    ns = 6 if KIT else (5, 7, 6, 4, 6)[i % 5]; top = stepped(g, br, S, w, hh, rise, ns)
    c = w / 2; z = hh + .35
    for a, b, zz, zt in ((c - .5, c + .5, z, z + 1.35),): g.box(S, a - .1, -.05, zz - .12, b + .1, .05, zz); [g.box(sh, q, -.05, zz, q + .49, .0, zt, .002, grain=True) for q in (a, c + .01)]; g.box(T, a - .07, -.04, zt, b + .07, .02, zt + .1); g.poly(br, [(a - .08, zt + .1), (b + .08, zt + .1), (b + .14, zt + .32), (a - .14, zt + .32)], .06, -.03)
    g.beam(T, (c, -1.15, z + 2.05), (c, .3, z + 2.05), .15, .18); g.box(S, c - .45, -.03, z + 2.0, c - .2, .02, z + 2.12); g.box(S, c + .2, -.03, z + 2.0, c + .45, .02, z + 2.12); g.lathe('iron', [(.03, -.12), (.09, -.1), (.09, 0), (.03, .02)], 10, c, -1.0, z + 1.85); far or g.tube('rope', [(c, -1., z + 1.75), (c, -1., z - .8), (c, -.98, z - 3.4)], .015, 5)
    for k in range(5 if KIT else 0): zz = hh + rise * (k + .5) / 6; x = w / 2 * (k + .5) / 6; [g.box(S, q, -.028, zz, q + .22, .02, zz + .14, .003) for q in (x + .28, w - x - .5)]
    for x in (w * .27, w * .73): [g.beam('iron', (x + s * .12, -.03, hh - .12 - .2), (x - s * .12, -.03, hh - .12 + .2), .02, .03) for s in (-1, 1)]
    roof_deep(g, 'pan', 'tile-dark', w, d, hh, rise * .92, .3, .15); chimney(g, br, w * .5 + (.9 if i % 2 else -.9), 5.5, hh + rise * .3, rise * .75 + 1.1, .7, 1)

def wooden(g, w, i):
    """The older Amsterdam, still common in 1588: a front all of boards between brick side walls, each floor a hand further out, and a plain pointed gable."""
    d = 11.; H = [3.1, 2.5, 2.2][:3 if i % 8 == 2 else 2]; m = ('tarred', 'oak-grey', 'paint-green')[i // 4 % 3]; T = 'oak-dark'; rise = w * .78; hh = sum(H); body(g, 'brick-dutch', w, d, hh, rise, .02); z = jet = 0
    def boards(y, z0, h, holes):
        wall(g, m, w, z0, z0 + h, holes, y=y, deep=.14)
        if LIGHT: return
        for q in np.arange(z0, z0 + h - .05, .24):   # lapped boards, cut where a window or a door is
            X = [0.] + sorted(c for o in holes if o[1] - .1 < q + .12 < o[3] + .1 for c in (o[0] - .08, o[2] + .08)) + [w]
            for a, b in zip(X[::2], X[1::2]): b - a > .1 and g.box(m, a, y - .035 + g.rng.normal(0, .004), q, b, y + .01, q + .25, .004, grain=True)
    dx = .4 if i % 8 == 2 else w - 1.45
    for f, h in enumerate(H):
        y = -jet
        if f == 0:
            a0, a1 = (1.75, w - .35) if dx < 1 else (.35, w - 1.8); o = [(dx, .15, dx + 1.02, 2.2), (a0, 1.35, a1, 2.35)]; boards(y, 0, h, o); door(g, dx, dx + 1.02, .15, 2.2, 'oak-door', y, .1); window(g, a0, 1.35, a1, 2.35, 'glass-square', T, y, 3, deep=.1); g.box('stone-grey', dx - .15, -.5, -.2, dx + 1.15, 0, .14, .006); g.box(T, a0 - .05, -.5, 1.2, a1 + .05, 0, 1.27, .004, grain=True); [g.beam(T, (p, -.02, .85), (p, -.44, 1.2), .06, .07) for p in (a0 + .1, a1 - .1)]
        else:
            o = [(w * q - .5, z + .8, w * q + .5, z + 1.95) for q in (.28, .72)]; boards(y, z, h, o)
            for k, (a, c, b, e) in enumerate(o): window(g, a, c, b, e, 'glass-square', T, y, 2, .5, .08); (i + k + f) % 2 and g.box('paint-red', a + .04, y - .02, c + .04, b - .04, y + .05, c + .58, .003, grain=True)
            g.beam(T, (-.02, y - .06, z + .02), (w + .02, y - .06, z + .02), .15, .2); [g.curve(T, [(p, y + .24, z - .6), (p, y + .12, z - .35), (p, y - .02, z - .08)], .1, .1, (1, 0, 0)) for p in (.08, w / 2, w - .08)]
        for p in (.07, w - .07): g.beam(T, (p, y - .05, z), (p, y - .05, z + h), .15, .12, (0, 1, 0))
        z += h; jet += .22 if f < len(H) - 1 else 0
    y = -jet; g.poly(m, [(0, z), (w, z), (w / 2, z + rise)], .12, y); g.beam(T, (0, y - .06, z), (w, y - .06, z), .14, .2)
    if not LIGHT: [g.box(m, p - .11, y - .04, z + .1, p + .11, y, z + rise * (1 - abs(p - w / 2) / (w / 2)) - .05, .004, grain=True) for p in np.arange(.25, w - .15, .23)]
    for s in (-1, 1): g.beam(T, (w / 2 + s * (w / 2 + .12), y - .16, z - .18), (w / 2, y - .16, z + rise + .03), .07, .24)
    c = w / 2; window(g, c - .36, z + rise * .25, c + .36, z + rise * .25 + .8, 'dark', T, y - .14, 2, deep=.08); g.beam(T, (c, y - .16, z + rise - .5), (c, y - .16, z + rise + .7), .1, .1, (0, 1, 0)); g.beam(T, (c, y - 1., z + rise * .72), (c, .3, z + rise * .72), .13, .16)
    roof_deep(g, 'pan', 'tile-dark', w, d + jet, z, rise, y - .1, .15); chimney(g, 'brick-dutch', w * .5 + .8, 5, z + rise * .3, rise * .7 + .9, .7, 0)


def house_danzig(g, w, i, far=False):
    """Hanseatic: tall broad fronts of big red brick, blind pointed bays that run up through the floors into a gable of brick piers; a stone terrace with steps before the door; granaries between."""
    d = KIT.get('d', 13.); br = 'brick-hanse'; terrace = KIT.get('terrace', True); S = 'stone-grey'; rise = w * 1.02
    if i % 3 == 2 and not KIT: return granary(g, w, i)
    H = [4.3 if terrace else 3.7, 3.2, 2.8, 2.4][:KIT.get('floors', 4 if i % 5 != 3 else 3)]; hh = sum(H); body(g, br, w, d, hh, rise * .9, .02); n = 3; pier = .5; bw = (w - pier * (n + 1)) / n; bays = [pier + k * (bw + pier) for k in range(n)]
    PIC = not KIT; base = (.95 if KIT else (.95, .72, 0, .84)[i % 4] or .95) if terrace else .25; kind = (0, 1, 0, 2, 0, 0, 1, 2, 0, 1, 2)[i % 11]; e = .26 * PIC; dk = 1 if i % 2 else 0; holes = [(bays[dk], base, bays[dk] + bw, base + 2.75)] + [(b + e, base + .75 + e * .5, b + bw - e, base + 2.6 - e) for k, b in enumerate(bays) if k != dk]; wall(g, br, w, 0, H[0], holes)
    for a, z, b, z1 in holes[1:]: window(g, a, z, b, z1, 'glass-square', 'oak-dark', mull=2, transom=.6, sill=S); spandrel(g, br, a, b, z1, .28)
    a, _, b, z1 = holes[0]; door(g, a, b, base, z1, 'paint-green' if i % 2 else 'oak-door', deep=.24); spandrel(g, S, a, b, z1, .75, 0, .22, 1)
    for q in (a - .2, b): g.box(S, q, -.12, base, q + .2, .06, z1 + .1, .004)
    g.poly(S, [(a - .32, z1 + .1), (b + .32, z1 + .1), (b + .32, z1 + .3), ((a + b) / 2, z1 + .85), (a - .32, z1 + .3)], .22, -.16)
    # tall bays: the wall lies back between the piers
    zb, zt = H[0] + .25, hh + .1; wall(g, br, w, H[0], hh, [(b, zb, b + bw, zt - .25) for b in bays], deep=.16)
    for b in bays:
        o = []; z = H[0]
        for f in range(1, len(H)): o.append((b + .14 + e, z + .62 + e * .7, b + bw - .14 - e, z + H[f] - .42 - e * .8)); z += H[f]
        wall(g, br, b + bw, zb, zt - .25, o, y=.16, x0=b, deep=.14); spandrel(g, br, b, b + bw, zt - .25, .8, 0, .16, 1)
        for k, (p, z0, q, z1) in enumerate(o):
            if k < (1 + (i + round(b)) % 2 if PIC else 2) or not (i % 2 or PIC and k == 2 and round(b) % 2): window(g, p, z0, q, z1, 'glass-square', 'oak-dark', .16, 2, .6, .1, sill=S)
            else: [g.box('oak-dark', p + (q - p) * t, .2, z0, p + (q - p) * (t + .49), .25, z1, .002, grain=True) for t in (0, .505)]
    for z in (H[0] - .05, H[0] + H[1] + H[2] * 0): g.box(br, -.04, -.09, z - .02, w + .04, .02, z + .12); g.box(br, -.02, -.05, z + .12, w + .02, .02, z + .2)
    t = np.arange(0, w, .19)   # a frieze of set-out brick
    for p in t[::2]: g.box(br, p, -.06, hh + .02, p + .17, .02, hh + .2)
    g.box(br, -.03, -.08, hh + .2, w + .03, .03, hh + .3)
    # the gable: piers that rise free above its steps
    m = 5; pw = .34; X = np.linspace(pw / 2, w - pw / 2, m + 2)
    top = lambda x: rise * (1 - abs(x - w / 2) / (w / 2)) * .93 + .75
    for k in range(m + 1):
        a, b = X[k], X[k + 1]; h = top((a + b) / 2) - .1; wall(g, br, b, hh + .3, hh + .3 + h, y=.1, x0=a); g.box(br, a, .11, hh, b, .42, hh + .3 + h); sw = b - a - pw; q = a + pw / 2; g.box('coping', q, .02, hh + .3 + h, q + sw, .46, hh + .4 + h, .004)
        if h > 1.6: [g.box('plaster-pale', q + sw * .16, .085, zz, q + sw * .84, .099, min(zz + 1.15, hh + .1 + h)) for zz in np.arange(hh + .65, hh + h - .7, 1.5)]; [g.box('dark' if zz < hh + 2.2 and k in (2, 3) else 'plaster-pale', q + sw * .2, .07, zz + .0, q + sw * .8, .09, zz + .9) for zz in (hh + .7,)]
    for k, x in enumerate(X):
        h = top(x) + .75; g.box(br, x - pw / 2, -.1, hh + .1, x + pw / 2, .42, hh + .3 + h); z = hh + .3 + h; g.box('coping', x - pw / 2 - .05, -.15, z, x + pw / 2 + .05, .47, z + .09, .003); s = pw / 2; V = [(x - s, -.1, z + .09), (x + s, -.1, z + .09), (x + s, .42, z + .09), (x - s, .42, z + .09), (x, .16, z + .75)]; g.add('copper' if i % 2 else 'tile-hanse', V, [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
        if k == 3: g.tube('iron', [(x, .16, z + .7), (x, .16, z + 1.5)], .02, 6); g.box('gilt', x - .3, .15, z + 1.3, x + .12, .17, z + 1.5)
    roof_deep(g, 'monk', 'tile-hanse', w, d, hh, rise * .88, .4, .12); chimney(g, br, w * .75, 6, hh + rise * .3, rise * .55 + 1, .8, 0)
    lantern(g, bays[dk] + bw / 2 + (.95 if dk == 0 else -.95), 0, base + 1.9)
    if not terrace: g.box('coping', a - .35, -.5, -.2, b + .35, 0, base, .006); return
    # Beischlag: the raised terrace
    D = KIT.get('terrace', (2.3, 1.75, 2., 2.55)[i % 4]); nz = lambda q=.014: g.rng.normal(0, q) if PIC else 0; g.box(S, .12, -D, -.3, w - .12, 0, base - .1, .006); g.box('coping', .04, -D - .06, base - .1, w - .04, .02, base, .006); c = (a_ := bays[dk]) + bw / 2
    N = 5 if KIT else round(base / .18); W = .8 if KIT else (.8, .62, .8, .7)[i % 4]
    for k in range(N): s = .2 if KIT else .27; g.box('coping', c - W + nz(), -D - N * s + s * k + nz(.02), -.2, c + W + nz(), -D, base - .16 * (N - k) + nz(), .008 + .006 * PIC)
    for side, (q0, q1) in enumerate(((.12, c - W), (c + W, w - .12))):
        if q1 - q0 < .5: continue
        if PIC and kind == 2:   # only posts and rails of oak
            for p in np.linspace(q0 + .08, q1 - .08, max(2, round((q1 - q0) / 1.1) + 1)): g.beam('oak-dark', (p, -D + .08, base), (p + nz(.02), -D + .08, base + .95), .12, .12)
            for zz in (.48, .9): g.beam('oak-dark', (q0, -D + .08, base + zz + nz()), (q1, -D + .08, base + zz + nz()), .07, .09)
            side or g.box('oak-grey', q0 + .1, -.55, base + .4, min(q1, q0 + 1.7), -.15, base + .46, .004, grain=True); continue
        if PIC and kind == 0:   # upright slabs, each cut by another hand
            X = [q0 + .2]
            while X[-1] < q1 - .5: X.append(X[-1] + g.rng.uniform(.75, 1.15))
            X[-1] = q1 - .2; g.box(S, q0, -D, base, q1, -D + .18, base + .1, .006)
            for a_, b_ in zip(X[:-1], X[1:]):
                g.box('stone', a_ + .02, -D + .02, base + .08, b_ - .02, -D + .14, base + .84 + nz(.02), .007); g.box(S, a_ + .12, -D + .0, base + .2, b_ - .12, -D + .03, base + .7, .004)
                if b_ - a_ > .6: m_ = (a_ + b_) / 2; g.poly('stone', [(m_ + .17 * math.cos(t), base + .45 + .17 * math.sin(t)) for t in np.linspace(0, 2 * PI, 7 if LIGHT else 17)[:-1]], .03, -D - .025)
            g.box('coping', q0 - .03, -D - .03, base + .82, q1 + .03, -D + .19, base + .92, .012)
            for p in (q0 + .08, q1 - .08): g.box(S, p - .12, -D - .05, base, p + .12, -D + .21, base + 1. + nz(.03), .008)
            side or ball(g, 'stone', q1 - .08, -D + .08, base + 1.14, .15, .9, 20); continue
        g.box(S, q0, -D, base, q1, -D + .16, base + .12); g.box('coping', q0 - .03, -D - .03, base + .78, q1 + .03, -D + .19, base + .9, .004)
        if KIT: [g.lathe('stone', [(.06, .12), (.09, .34), (.045, .58), (.07, .78)], 5, p, -D + .08, base, smooth=False) for p in np.arange(q0 + .2, q1 - .05, .32)]; [g.box(S, p - .13, -D - .05, base, p + .13, -D + .21, base + 1.02) for p in (q0 + .08, q1 - .08)]; continue
        for p in np.arange(q0 + .16, q1 - .05, .34): t = 1 + g.rng.normal(0, .07); g.lathe('stone', [(.06, .1), (.085 * t, .26), (.09 * t, .36), (.05, .54), (.07, .66), (.075, .78)], 5 if LIGHT else 12, p + nz(.012), -D + .08 + nz(.01), base)
        for p in (q0 + .08, q1 - .08): g.box(S, p - .13, -D - .05, base, p + .13, -D + .21, base + .96 + nz(.03), .008)
def granary(g, w, i):
    """The Speicher: brick below, a frame filled with brick above, hatches over one another and a hoist."""
    d = KIT.get('d', 15.); br = 'brick-hanse'; T = 'tarred'; H = [3.6, 2.6, 2.5, 2.4]; hh = sum(H); rise = w * .95; body(g, br, w, d, hh, rise * .92, .02); c = w / 2; hatch = [(c - .75, .1, c + .75, 2.7)]; z = H[0]
    for h in H[1:]: hatch.append((c - .62, z + .35, c + .62, z + h - .35)); z += h
    side = [(x, z0 + .75, x + .62, z0 + 1.55) for z0 in (0, H[0], H[0] + H[1], sum(H[:3])) for x in (w * .13, w * .87 - .62)]; wall(g, br, w, 0, hh, hatch + side)
    for q in hatch: door(g, q[0], c, q[1], q[3], 'oak-dark', deep=.12); door(g, c, q[2], q[1], q[3], 'oak-dark', deep=.12)
    for q in side: window(g, *q, 'dark', 'oak-dark', mull=2, deep=.1); [g.beam('iron', (p, .0, q[1]), (p, .0, q[3]), .02, .02) for p in np.linspace(q[0] + .1, q[2] - .1, 4)]
    z = H[0]
    for h in H[1:]:
        for p in (0.09, w * .28, w * .37, w * .63, w * .72, w - .09): g.beam(T, (p, -.03, z), (p, -.03, z + h), .19, .12, (0, 1, 0))
        g.beam(T, (-.03, -.04, z + .02), (w + .03, -.04, z + .02), .16, .24); g.beam(T, (.1, -.03, z + .55), (w * .28, -.03, z + .55), .1, .15) ; g.beam(T, (w * .72, -.03, z + .55), (w - .1, -.03, z + .55), .1, .15)
        for s, p in ((1, w * .29), (-1, w * .71)): g.beam(T, (p, -.03, z + .12), (p + s * .52, -.03, z + h - .1), .1, .14, (0, 1, 0))
        z += h
    g.beam(T, (-.05, -.05, hh), (w + .05, -.05, hh), .2, .26); g.poly('tarred', [(0, hh), (w, hh), (c, hh + rise)], .16, .0); 
    if not LIGHT:
        for p in np.arange(.15, w, .3): h = rise * (1 - abs(p - c) / (w / 2)) - .05; h > .2 and g.box('oak-grey', p - .135, -.035, hh + .1, p + .135, .0, hh + h, .003, grain=True)
    for zz in (hh + .6, hh + 2.9): door(g, c - .6, c + .6, zz, zz + 1.45, 'oak-dark', y=-.24, deep=.16)
    g.beam(T, (c, -1.6, hh + rise * .8), (c, .4, hh + rise * .8), .22, .26); g.poly('tarred', [(c - .8, hh + rise * .84), (c + .8, hh + rise * .84), (c, hh + rise * 1.06)], 1.7, -1.6); g.tube('rope', [(c, -1.35, hh + rise * .78), (c, -1.35, 5), (c, -1.33, 2.2)], .02, 5); sack(g, c, -1.33, 1.5); roof_deep(g, 'monk', 'tile-hanse', w, d, hh, rise, -.12, .3)


def house_seville(g, w, i, far=False):
    """Iberian: broad, low and closed; thick limewashed walls with an ochre band, few openings, iron cages before the windows, one great door, low roofs of half-round tile with the eaves to the street, a lookout above."""
    r = g.rng; d = KIT.get('d', 8.); n = KIT.get('floors', 2 if i % 4 != 2 else 3); H = [3.5, 3.0, 2.7][:n]; hh = sum(H); m = ('limewash', 'plaster-ochre', 'limewash', 'plaster-pale')[i % 4]; tr = 'plaster-ochre' if m != 'plaster-ochre' else 'limewash'; body(g, m, w, d, hh, 0, .02)
    dx = w * (.24, .62, .42, .3)[i % 4]; dw = 1.75; door_ = (dx, 0, dx + dw, 2.75); W0 = [(x, 1.25, x + .85, 2.45) for x in (dx - 1.75, dx + dw + 1.1) if x > .5 and x < w - 1.4]; Wu = []; z = H[0]
    PIC = not KIT
    for f, h in enumerate(H[1:]):
        k = max(2, round(w / (3.4 if PIC else 3.1)))
        for q in range(k):
            p = w * (q + .5) / k + (.22 * math.sin(i * 5 + q * 3) if PIC else 0); Wu.append((p - .48, z + .12, p + .48, z + 2.05) if KIT or q % 2 == i % 2 and f == 0 else (p - .36, z + .9, p + .36, z + 1.9))
        z += h
    wall(g, m, w, 0, hh, [door_, *W0, *Wu], deep=.42); door(g, *door_[::2], *door_[1::2], deep=.34); a, _, b, t = door_; spandrel(g, m, a, b, t, .82, 0, .34); ring(g, 'sandstone', a, b, t, .82, 0, .26)
    for q in (a - .26, b): g.box('sandstone', q, -.05, 0, q + .26, .1, t - .82, .004)
    if m == 'limewash' or i % 4 == 3: g.box('azulejo', a - 1.02 if a > 1.3 else b + .32, -.02, .0, a - .32 if a > 1.3 else b + 1.02, .02, 1.15); g.box('sandstone', -.0, -.03, 0, .3, .02, hh * .0 + .9)
    g.box(tr, 0, -.018, -.2, max(.01, a - .27), .01, .62) if not (m == 'limewash') else None
    for p, z0, q, z1 in W0: iron_cage(g, p, z0, q, z1, .24); g.add('glass-square', [(p, .36, z0), (q, .36, z0), (q, .36, z1), (p, .36, z1)], [[0, 1, 2, 3]]); g.box(tr, p - .14, -.03, z0 - .16, q + .14, .0, z0 - .02); g.box(tr, p - .14, -.03, z1 + .02, q + .14, 0, z1 + .16)
    for k, (p, z0, q, z1) in enumerate(Wu):
        if PIC and z1 - z0 < 1.5:   # small high windows: a box of laths, or an iron cage
            if (i + k) % 3: lattice(g, p, z0, q, z1)
            else: iron_cage(g, p, z0, q, z1, .12)
        elif k % 2 == i % 2 or PIC: # a balcony: boards and iron
            g.box('stone-grey', p - .3, -.62, z0 - .14, q + .3, .0, z0 - .03, .003); rail(g, p - .27, q + .27, z0 - .03, .58)
            for s in (p - .12, q + .12): g.curve('iron', [(s, 0, z0 - .55), (s, -.25, z0 - .42), (s, -.5, z0 - .15)], .03, .03, (1, 0, 0))
            if not far: [pot(g, x, -.5, z0 - .02) for x in (p - .1, q + .08)]
        else: iron_cage(g, p, z0 + .6, q, z1, .12); g.box(m, p, .0, z0, q, .4, z0 + .6)
        g.box('dark', p, .4, z0, q, .42, z1)
        for s, h0 in ((-1, p), (1, q)):
            if PIC:   # solid leaves of boards; slatted shutters came two centuries later
                if z1 - z0 < 1.5: continue
                with g.push(h0, .3, 0, s * (.35 + .7 * r.random())): e0, e1 = (0, .46) if s < 0 else (-.46, 0); [g.box('oak-door' if i % 3 != 1 else 'paint-green', e0 + .155 * u, 0, z0 + .04, e0 + .155 * u + .15, .04, z1 - .05, .002, grain=True) for u in range(3)]; [g.box('iron', e0 + .03, -.012, zz, e1 - .03, 0, zz + .05) for zz in (z0 + .35, z1 - .4)]
                continue
            with g.push(h0, .3, 0, s * (.5 + .7 * r.random())): e0, e1 = (0, .46) if s < 0 else (-.46, 0); [g.box('paint-green' if i % 3 == 1 else 'oak-door', e0, 0, zz, e1, .035, zz + .055, .001, grain=True) for zz in (np.arange(z0 + .05, z1 - .05, .09) if not LIGHT else (z0,))]
        g.box(tr, p - .12, -.03, z1 + .02, q + .12, 0, z1 + .15)
    for k in range(4): g.box(m, -.02 * 0, -.06 - .07 * k, hh - .36 + .1 * k, w, .02, hh - .27 + .1 * k)
    roof_long(g, 'barrel', 'tile-pale', w, d, hh + .04, 1.45, .52); g.add(m, [(0, 0, hh), (0, d, hh), (0, d / 2, hh + 1.44), (w, 0, hh), (w, d, hh), (w, d / 2, hh + 1.44)], [[1, 0, 2], [3, 4, 5]]); 
    if i % 4 in (1, 3) or i == 0:   # the lookout
        mw = 3.; mx = w * (.62 if i % 4 != 1 else .1); mz = hh + .5
        with g.push(mx, 2.2, 0):
            hs = [(.32 + k * .84, mz + 1.0, .32 + k * .84 + .66, mz + 2.4) for k in range(3)]; wall(g, m, mw, mz - .5, mz + 2.85, hs, deep=.3); [spandrel(g, m, p, q, z1, .33, 0, .3) for p, _, q, z1 in hs]; g.box('dark', .3, .9, mz + 1, mw - .3, .95, mz + 2.4)
            for s in (0, mw): g.add(m, [(s, 0, mz - .5), (s, 3, mz - .5), (s, 3, mz + 2.85), (s, 0, mz + 2.85)], [[1, 0, 3, 2]] if s == 0 else [[0, 1, 2, 3]])
            g.box(tr, -.05, -.07, mz + 2.7, mw + .05, 3.05, mz + 2.88); hip(g, mw, 3., mz + 2.88, .85)
    if i in (2, 5) and not far and not KIT: awning(g, b + .5, min(w - .2, b + 3.8), 2.95, 1.9, 'canvas-pale', 'oak-grey'); stall(g, min(w - 1.7, b + 2.1), ('orange', 'cabbage', 'orange'))
    if i == 1: ivy(g, .5, .1, hh * .9, .7)
def hip(g, w, d, z, rise, over=.3):
    P = np.array([(-over, -over, z), (w + over, -over, z), (w + over, d + over, z), (-over, d + over, z), (w / 2, d / 2, z + rise)])
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)):
        o, L, S = P[a], np.linalg.norm(P[b] - P[a]), None; u = (P[b] - P[a]) / L; m = (P[a] + P[b]) / 2; v = P[4] - m; S = np.linalg.norm(v); v /= S; k = 1 if LIGHT else round(S / .3)
        for j in range(k): f0, f1 = j / k, (j + 1) / k; q = L * (1 - f0) if not LIGHT else L; slope(g, 'barrel', 'tile-pale', o + u * L * f0 / 2 + v * S * f0, u, v, max(.26, L * (1 - (f0 + f1) / 2)), S / k) if not LIGHT else g.add('tile-pale', [P[a], P[b], P[4]], [[0, 1, 2]])
def iron_cage(g, a, z0, b, z1, out):
    n = 3 if LIGHT else max(4, round((b - a) / .14))
    for x in np.linspace(a - .05, b + .05, n + 1): g.beam('iron', (x, -out, z0 - .06), (x, -out, z1 + .1), .018, .018)
    for z in np.linspace(z0, z1, 3 if LIGHT else 5): g.beam('iron', (a - .05, -out, z), (b + .05, -out, z), .03, .012); [g.beam('iron', (x, 0, z), (x, -out, z), .02, .012) for x in (a - .05, b + .05)]
def rail(g, a, b, z, out):
    n = 4 if LIGHT else round((b - a) / .12)
    for x in np.linspace(a, b, n + 1): g.beam('iron', (x, -out, z), (x, -out, z + .95), .014, .014)
    for y in np.linspace(0, out, 2 if LIGHT else 5)[:-1]: [g.beam('iron', (x, -y, z), (x, -y, z + .95), .014, .014) for x in (a, b)]
    for q in (.06, .95): g.beam('iron', (a, -out, z + q), (b, -out, z + q), .03, .02); [g.beam('iron', (x, 0, z + q), (x, -out, z + q), .03, .02) for x in (a, b)]
def pot(g, x, y, z):
    g.lathe('terracotta', [(.07, 0), (.11, .16), (.125, .16), (.125, .19), (.09, .19)], 8 if LIGHT else 18, x, y, z); N = 20 if LIGHT else 300; P = np.array([x, y, z + .32]) + g.rng.normal(0, (.09, .09, .1), (N, 3)); leaves(g, 'leaf-ivy', P, .045)
HOUSE = dict(london=house_london, amsterdam=house_amsterdam, danzig=house_danzig, seville=house_seville)


# ---------------------------------------------------------------- landmarks: never shared
def gothic(g, mat, a, b, z0, z1, y, glass='dark'):
    """A pointed church window: a dark light with a stone rim and bars."""
    m, h = (a + b) / 2, (b - a) / 2; r = h * 1.5; t = np.linspace(0, 1, 7); L = [(a + h * q, z1 - r + r * math.sin(q * PI / 2) ** .9) for q in (t[::2] if LIGHT and not FAR else t)]; P = [(a, z0), (b, z0)] + [(2 * m - x, z) for x, z in L] + L[::-1][1:]
    if LIGHT and not FAR: g.add(glass, [(x, y - .04, z) for x, z in P] + [(m, y - .04, (z0 + z1) / 2)], [[k, (k + 1) % len(P), len(P)] for k in range(len(P))]); return   # far off in every scene: no rims
    g.poly(glass, P, .02, y - .02)
    g.curve(mat, [(x, y - .06, z) for x, z in P + [P[0]]], .16 + .02 * h, .2, (0, 1, 0)); [g.beam(mat, (q, y - .05, z0), (q, y - .05, z1 - r * .35), .1, .14, (0, 1, 0)) for q in ((m,) if h < 1 else (m - h / 3, m + h / 3))]
def church(g, mat, roof, L, w, h, rise, bays, kind='sheet', aisle=0, trim=None):
    """A long nave across the picture, with buttresses and pointed windows."""
    trim = trim or mat; g.box(mat, 0, 0, -1, L, w, h); s = L / bays; roof_long_at(g, kind, roof, L, w, h, rise)
    for q in (0, L): g.add(mat, [(q, 0, h), (q, w, h), (q, w / 2, h + rise)], [[0, 1, 2]])
    if aisle: g.box(mat, 0, -aisle, -1, L, 0, h * .55); slope(g, kind, roof, (0, -aisle - .3, h * .55), (1, 0, 0), (0, .92, .39), L, aisle * 1.1)
    y, H = (-aisle, h * .55) if aisle else (0, h)
    for k in range(bays):
        gothic(g, trim, k * s + s * .24, k * s + s * .76, H * .2, H * .88, y); aisle and gothic(g, trim, k * s + s * .3, k * s + s * .7, h * .7, h * .95, 0)
    for k in range(bays + 1): x = k * s; g.box(mat, x - .5, y - 1.3, -1, x + .5, y, H * .8); g.box(mat, x - .4, y - .8, H * .8, x + .4, y, H * 1.02); g.box(trim, x - .3, y - .7, H * 1.02, x + .3, y - .1, H * 1.02 + 1.6); aisle and g.beam(mat, (x, -aisle, H), (x, 0, h * .85), .5, .7)
    g.box(trim, 0, y - .3, H - .3, L, y, H)
def roof_long_at(g, kind, mat, L, w, z, rise): S = math.hypot(w / 2, rise); c, s = w / 2 / S, rise / S; slope(g, kind, mat, (0, 0, z), (1, 0, 0), (0, c, s), L, S); slope(g, kind, mat, (L, w, z), (-1, 0, 0), (0, -c, s), L, S)
def tower(g, mat, x, y, w, z0, z1, trim, lights=2):
    g.box(mat, x, y, z0, x + w, y + w, z1); [g.box(mat, a - .7, b - .7, z0, a + .7, b + .7, z1 + 1) for a in (x, x + w) for b in (y, y + w)]; [g.box(trim, x - .3, y - .3, z, x + w + .3, y + w + .3, z + .5) for z in np.linspace(z0, z1, 4)[1:]]
    for k in range(lights): a = x + w * (k + .2) / lights; gothic(g, trim, a, a + w * .6 / lights, z1 - (z1 - z0) * .3, z1 - 1.2, y)
def pyramid(g, mat, x, y, w, z, h, n=4, r0=None):
    a = np.arange(n) * 2 * PI / n + PI / n; r = r0 or w / 2 / math.cos(PI / n); V = np.r_[np.c_[x + r * np.cos(a), y + r * np.sin(a), np.full(n, z)], [[x, y, z + h]]]; i = np.arange(n); g.add(mat, V, np.c_[i, (i + 1) % n, np.full(n, n)])
def octa(g, mat, x, y, z, prof, n=8): g.lathe(mat, prof, n, x, y, z, a0=PI / 8, a1=2 * PI + PI / 8, smooth=False)
def mark_london(g):
    """Old St Paul's as it stood from 1561, drawn after Hollar: very long and low, round-headed Norman nave to the west, pinnacled choir to the east, and the
    huge tower without its spire, flat on top, held up by flying buttresses that were added to it."""
    S, T = 'stone-grey', 'stone'
    with g.push(4, 246, 0):
        church(g, S, 'lead', 140, 13, 26, 9, 22, aisle=8, trim=T); x0, w, z1 = 62, 16, 78
        g.box(S, x0, -1.5, 0, x0 + w, 14.5, z1); g.box(T, x0 - .4, -1.9, z1, x0 + w + .4, 14.9, z1 + .7); [g.box(S, x0 + w * (k + .22) / 9, -1.8, z1 + .7, x0 + w * (k + .78) / 9, -1., z1 + 2) for k in range(9)]
        for a in (x0, x0 + w): g.box(S, a - 1.3, -2.8, 0, a + 1.3, -.2, z1 - 9); g.box(S, a - .9, -2.3, z1 - 9, a + .9, -.4, z1 + 2.6)
        for z, h in ((38, 15), (57, 17)):   # two storeys of three narrow lights
            g.box(T, x0 - .2, -1.9, z - 2, x0 + w + .2, -1.4, z - 1.3); [gothic(g, T, x0 + 2.2 + 4.1 * k, x0 + 5. + 4.1 * k, z, z + h, -1.5) for k in range(3)]
        for s, a in ((-1, x0), (1, x0 + w)):   # the flying buttresses, over the roofs on both sides
            for o, z in ((7, 46), (13, 40)): g.box(S, a + s * o - .9, -3.4, 0, a + s * o + .9, -1.4, z - 6); g.curve(S, [(a + s * o * (1 - t), -2.4, z - 7 + (14 if o < 9 else 11) * t ** .75) for t in np.linspace(0, 1, 5)], 1.1, 1.5)
            g.box(S, a + s * 7 - .6, -3., 39, a + s * 7 + .6, -1.8, 45)
        with g.push(x0 + 1, -24, 0): g.box(S, 0, 0, 0, 14, 24, 26); g.add(S, [(0, 0, 26), (14, 0, 26), (7, 0, 35)], [[0, 1, 2]]); gothic(g, T, 3.6, 10.4, 9, 25, 0); [g.box(S, a - .9, -1.2, 0, a + .9, .2, 30) for a in (0, 14)]; roof_deep(g, 'sheet', 'lead', 14, 24, 26, 9)
        for k in range(10): pyramid(g, T, 84 + k * 6.2, -8.5, 1.3, 15, 5)   # pinnacles of the choir only
        g.box(S, -3, -6, 0, 3, 0, 31); g.box(S, -3, 13, 0, 3, 19, 31)
    for k, (x, y, h, w) in enumerate(((-9, 172, 25, 5.4), (30, 168, 20, 4.6), (93, 170, 24, 5))):   # parish churches: two plain square towers, one with a leaded spire
        tower(g, S, x, y, w, 0, h, T, 1); k == 2 and pyramid(g, 'lead', x + w / 2, y + w / 2, w, h, 15, 8); k == 2 or g.box(S, x + w - 1.4, y - .3, h, x + w + .4, y + 1.5, h + 3.4)
def mark_amsterdam(g):
    """The Old Church: low, broad and with many roofs; its tower got the open wooden top in 1565."""
    with g.push(24, 185, 0):
        church(g, 'brick-dutch', 'tile-dark', 58, 12, 14, 9, 9, trim='sandstone'); [(g.push(6 + k * 13, -7, 0), g.box('brick-dutch', 0, 0, 0, 9, 8, 12), stepped(g, 'brick-dutch', 'sandstone', 9, 12, 6, 6), gothic(g, 'sandstone', 2.4, 6.6, 3, 12.5, 0), roof_deep(g, 'pan', 'tile-dark', 9, 14, 12, 6, .3), g.st.pop()) for k in range(4)]
        tower(g, 'brick-dutch', -10, 1, 10, 0, 34, 'sandstone', 2); x, y = -5, 6; g.box('sandstone', x - 5.8, y - 5.8, 34, x + 5.8, y + 5.8, 35); [g.box('sandstone', x + a - .15, y - 5.6, 35, x + a + .15, y - 5.4, 36.2) for a in np.arange(-5.5, 5.6, .7)]
        g.poly('gilt', [(x + 1.9 * math.cos(t), 29.5 + 1.9 * math.sin(t)) for t in np.linspace(0, 2 * PI, 25)[:-1]], .1, .4)
        octa(g, 'lead', x, y, 35, [(4.2, 0), (4.2, 1)]); [g.beam('deal', (x + 3.7 * math.cos(a), y + 3.7 * math.sin(a), 36), (x + 3.3 * math.cos(a), y + 3.3 * math.sin(a), 43), .7, .7) for a in np.arange(8) * PI / 4]; octa(g, 'lead', x, y, 43, [(4.4, 0), (4.4, .5), (4.2, 2), (3, 3.6), (2.3, 4.4), (2.2, 5)]); [g.beam('deal', (x + 1.9 * math.cos(a), y + 1.9 * math.sin(a), 48), (x + 1.7 * math.cos(a), y + 1.7 * math.sin(a), 53), .4, .4) for a in np.arange(8) * PI / 4]
        octa(g, 'lead', x, y, 53, [(2.6, 0), (2.6, .4), (2.9, 1.6), (2.2, 3), (1., 4.2), (.75, 6), (.95, 7), (.5, 8.2), (.22, 11), (.1, 15)]); ball(g, 'gilt', x, y, 68.4, .55)
def mark_danzig(g):
    """St Mary's: a brick mountain with a blunt saddle-roofed tower and thin turrets. On the quay stands the great Crane."""
    br = 'brick-hanse'
    with g.push(16, 190, 0):
        [(church(g, br, 'tile-hanse', 78, 13, 29, 11, 10, 'monk'), g.st.pop()) for _ in (g.push(12, 0, 0),)]; g.push(12, 14, 0); roof_long_at(g, 'monk', 'tile-hanse', 78, 13, 29, 11); g.st.pop(); tower(g, br, -6, -2, 19, 0, 66, br, 2)
        for k in (0, 1): X = -6 + k * 9.5; g.add(br, [(X, -2, 66), (X + 9.5, -2, 66), (X + 4.75, -2, 77)], [[0, 1, 2]]); g.push(X, -2, 0); roof_deep(g, 'monk', 'tile-hanse', 9.5, 19, 66, 11, 0, .3); g.st.pop()
        for z in (18, 32, 46): [gothic(g, br, -4 + k * 4.4, -1.2 + k * 4.4, z, z + 10, -2, 'plaster-pale') for k in range(4)]
        for x in (12, 38, 64, 90): octa(g, br, x, -1, 0, [(1.7, 0), (1.7, 44)]); pyramid(g, 'copper', x, -1, 3.8, 44, 12, 8)
    # the Crane (Krantor), 1444: two brick drums and a timber house that leans out over the river
    with g.push(3.2, 60, 0):
        for y in (0, 8.4): g.lathe(br, [(3.5, -2), (3.5, 11.6), (3.75, 11.8), (3.75, 12.6)], 12 if LIGHT else 48, 0, y); [g.box('dark', -.25, y - 3.53, z, .25, y - 3.4, z + 1.2) for z in (3, 7)]
        T, P = 'tarred', 'oak-dark'; Y0, Y1 = -.6, 9.
        def prism(z0, z1, a0, a1, b0, b1): # boarded box that widens towards the water
            V = [(a0, Y0, z0), (a1, Y0, z0), (a1, Y1, z0), (a0, Y1, z0), (b0, Y0, z1), (b1, Y0, z1), (b1, Y1, z1), (b0, Y1, z1)]; g.add(P, V, Geo.BOX); [g.beam(T, (a0 + (a1 - a0) * t, Y0 - .06, z0), (b0 + (b1 - b0) * t, Y0 - .06, z1), .07 if 0 < t < 1 else .3, .08, (0, 1, 0)) for t in np.linspace(0, 1, 5 if LIGHT else 15)]; [g.beam(T, (a1 + .06, Y0 + (Y1 - Y0) * t, z0), (b1 + .06, Y0 + (Y1 - Y0) * t, z1), .1, .2) for t in np.linspace(0, 1, 5)]; g.beam(T, (b0, Y0 - .12, z1), (b1, Y0 - .12, z1), .3, .35)
        g.box(P, -2.6, 2.6, 5.5, 2.6, 5.8, 13); prism(12.4, 16.6, -3.2, 3.6, -3.2, 4.6); prism(16.6, 21, -3.2, 4.9, -3.2, 5.9); prism(21, 25, -3.2, 6.2, -2.6, 7.4)
        for z, x in ((13.6, 1), (18, 2), (22.3, 3)): [g.box('dark', x - 2.6 + 1.9 * k, Y0 - .16, z, x - 1.7 + 1.9 * k, Y0 - .1, z + 1.3) for k in range(3)]
        apex = 30.5; e = np.array([[-3.4, Y0 - .5, 25], [8.3, Y0 - .5, 24.8], [8.3, Y1 + .5, 24.8], [-3.4, Y1 + .5, 25], [-.5, 4.2, apex], [5.2, 4.2, apex - .3]]); g.add('tile-hanse', e, [[0, 1, 5, 4], [2, 3, 4, 5]]); g.add('tile-hanse', e, [[3, 0, 4], [1, 2, 5]]); [g.tube('rope', [(7.2, 4.2 + s, 24.6), (7.2, 4.2 + s, 4)], .05, 6) for s in (-.3, .3)]; g.box('oak-dark', 6.4, 3.6, 3.2, 8, 4.8, 4.2)
def mark_seville(g):
    """The Giralda, with the bell stage and the bronze figure of 1568, over the cathedral; at the water the Tower of Gold."""
    with g.push(34, 185, 0):
        b = 'brick-pale'; w = 13.6; g.box(b, 0, 0, 0, w, w, 51); S = 'sandstone'
        for k in range(3):
            a = .9 + k * (w - 1.8) / 3; q = (w - 1.8) / 3
            if k != 1: [(g.box('plaster-ochre', a + .35, -.05, z, a + q - .35, .0, z + 12.4), [g.beam(b, (a + .35 + (q - .7) * u, -.12, z + v), (a + .35 + (q - .7) * u1, -.12, z + v + 1.55), .16, .2, (0, 1, 0)) for v in np.arange(0, 12.2, 1.55) for u, u1 in ((0, .5), (.5, 1), (.5, 0), (1, .5))], g.box(b, a + .15, -.14, z + 12.4, a + q - .15, 0, z + 12.8)) for z in (15, 32)]
            else: [(gothic(g, S, a + .5, a + q / 2 - .1, z, z + 3, 0), gothic(g, S, a + q / 2 + .1, a + q - .5, z, z + 3, 0), g.box(S, a + .3, -.5, z - .3, a + q - .3, 0, z)) for z in (8, 17, 26, 35, 44)]
        g.box(S, -.6, -.6, 51, w + .6, w + .6, 52); [g.box(S, w * k / 6 - .5, 0, 52, w * k / 6 + .5, 1, 60) for k in range(7)]; g.box('dark', .8, .9, 52, w - .8, w - .8, 60); g.box(S, -.5, -.5, 60, w + .5, w + .5, 61.4); [g.lathe(S, [(.4, 0), (.5, .8), (.25, 1.4), (.4, 2), (.1, 3)], 10, a, c, 61.4) for a in (0, w) for c in (0, w)]
        c = w / 2; g.box(S, c - 4, c - 4, 61, c + 4, c + 4, 69); [gothic(g, 'stone', c - 3 + 3.3 * k, c - .4 + 3.3 * k, 62.5, 67.5, c - 4) for k in range(2)]; g.box(S, c - 4.4, c - 4.4, 69, c + 4.4, c + 4.4, 69.8); octa(g, S, c, c, 69.8, [(3, 0), (3, 5.5), (3.3, 5.6), (3.3, 6.2), (2.2, 6.4), (2.2, 10), (2.5, 10.2), (2, 11.4), (.8, 13), (.6, 14)]); g.tube('gilt', [(c, c, 83.5), (c, c, 85.5), (c, c, 87.4)], [.9, .65, .25], 10); g.box('gilt', c + .3, c, 85, c + 1.7, c + .1, 86.6)
        with g.push(20, 6, 0): church(g, S, 'sandstone', 74, 15, 30, 2, 9, aisle=10, trim='stone'); [pyramid(g, 'stone', x, y, 1.4, z, 6) for x in np.arange(0, 75, 8.2) for y, z in ((-10, 18), (0, 31))]
    with g.push(2.5, 78, 0): octa(g, 'sandstone', 0, 0, 0, [(6.4, -2), (6.4, 17), (6.7, 17), (6.7, 17.6), (6.4, 17.6)], 12); [g.box('sandstone', 6.3 * math.cos(a) - .4, 6.3 * math.sin(a) - .4, 17.6, 6.3 * math.cos(a) + .4, 6.3 * math.sin(a) + .4, 18.9) for a in np.arange(24) * PI / 12]; octa(g, 'sandstone', 0, 0, 17, [(2.9, 0), (2.9, 8), (3.1, 8.1), (3.1, 8.6)], 12); [g.box('sandstone', 2.8 * math.cos(a) - .22, 2.8 * math.sin(a) - .22, 25.6, 2.8 * math.cos(a) + .22, 2.8 * math.sin(a) + .22, 26.5) for a in np.arange(12) * PI / 6]; [gothic(g, 'stone', -.6, .6, z, z + 2, -6.3) for z in (5, 11)]
MARK = dict(london=mark_london, amsterdam=mark_amsterdam, danzig=mark_danzig, seville=mark_seville)


# ---------------------------------------------------------------- the one layout
def stones(g, sx, sy, jit, mat, y0=-9, y1=66, x0=-.4, x1=QUAY - .55, ragged=0):
    """Every stone of the street is a small dome of its own near the eye."""
    for a, b, k in ((y0, 22, 5), (22, y1, 3)):
        i, j = (q.ravel() for q in np.meshgrid(np.arange(round((x1 - x0) / sx)), np.arange(round((b - a) / sy)), indexing='ij')); r = g.rng
        if ragged: y = a + j * sy; o = (i + .5) * sx + x0 < x1 - ragged * (.5 + .3 * np.sin(y * .9) + .2 * np.sin(y * 2.7 + 1)) + r.normal(0, .16, len(i)); i, j = i[o], j[o]   # trodden away at the edge
        N = len(i); cx = x0 + (i + .5 + (j % 2) * .5) * sx + r.normal(0, jit, N); cy = a + (j + .5) * sy + r.normal(0, jit, N)
        t = np.linspace(-1, 1, k); u, v = np.meshgrid(t, t, indexing='ij'); rr = np.maximum(np.abs(u), np.abs(v)); f = np.where(rr > 0, rr / np.maximum(np.hypot(u, v), 1e-6), 1) ** .62; h = (1 - rr ** 4.6) * (.027 if sx > .12 else .013) - .03 * (rr > .99); an = r.normal(0, min(.35, jit * 4), N); s = r.uniform(.47, .525, (N, 2))
        U, W = u * f * sx, v * f * sy; X = cx[:, None] + (U.ravel() * s[:, :1] * 1.0 * np.cos(an)[:, None] - W.ravel() * s[:, 1:] * np.sin(an)[:, None]) ; Y = cy[:, None] + U.ravel() * s[:, :1] * np.sin(an)[:, None] + W.ravel() * s[:, 1:] * np.cos(an)[:, None]; Z = h.ravel()[None] + r.normal(0, .006, N)[:, None] - .035 + .03 * np.sin(X * .6) * np.sin(Y * .35)
        q = (np.arange(k - 1)[:, None] * k + np.arange(k - 1)).ravel(); F = np.stack([q, q + k, q + k + 1, q + 1], 1)[None] + (np.arange(N) * k * k)[:, None, None]; g.add(mat, np.stack([X, Y, Z], -1).reshape(-1, 3), F.reshape(-1, 4), None, np.repeat(r.random(N), k * k), True)
def flat(g, name, w, i):
    """A house across the water, for phones: one front, its windows, two slopes of roof."""
    wallm, roof, h, rise, long = dict(london=(('plaster-london', 'limewash')[i % 2], 'tile-red', 7.4, .62, 0), amsterdam=('brick-dutch', 'tile-dark', 8.6, .92, 0), danzig=('brick-hanse', 'tile-hanse', 12., .95, 0), seville=(('limewash', 'plaster-ochre', 'plaster-pale')[i % 3], 'tile-pale', 6.6, 1.5 / w, 1))[name]
    d, z, h = 8., rise * w, h * (1, .92, 1.07)[i % 3]; F = [(0, 0, 0), (w, 0, 0), (w, 0, h), (0, 0, h)]; g.add(wallm, F, [[0, 1, 2, 3]])
    if long: g.add(roof, [(0, -.3, h), (w, -.3, h), (w, d / 2, h + z), (0, d / 2, h + z)], [[0, 1, 2, 3]]); [g.add(wallm, [(x, 0, 0), (x, d, 0), (x, d, h), (x, d / 2, h + z), (x, 0, h)], [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) for x in (0, w)]
    else: g.add(wallm, [(0, 0, h), (w, 0, h), (w / 2, 0, h + z)], [[0, 1, 2]]); [g.add(roof, [(x, 0, h), (x, d, h), (w / 2, d, h + z), (w / 2, 0, h + z)], [[0, 1, 2, 3]]) for x in (0, w)]
    n, m = 3 if w > 5.5 else 2, round(h / 2.8)
    for k in range(m):
        for j in range(n): x = w * (j + .5) / n; g.add('glass-square', [(x - .5, -.03, k * 2.8 + 1), (x + .5, -.03, k * 2.8 + 1), (x + .5, -.03, k * 2.8 + 2.4), (x - .5, -.03, k * 2.8 + 2.4)], [[0, 1, 2, 3]])
def plane(g, mat, x0, y0, x1, y1, z, n=1): 
    X, Y = np.meshgrid(np.linspace(x0, x1, n + 1), np.linspace(y0, y1, n + 1), indexing='ij'); q = (np.arange(n)[:, None] * (n + 1) + np.arange(n)).ravel(); g.add(mat, np.stack([X, Y, np.full_like(X, z)], -1).reshape(-1, 3), np.stack([q, q + n + 1, q + n + 2, q + 1], 1))
def unseen(g, k0, y0, w):
    """Throws away the faces of the last house that can be seen from no place in the street, above the roofs or behind, as town_styles.py does for the game."""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    L = [(m, n, *g.d[m][n]) for m in g.d for n in range(k0.get(m, 0), len(g.d[m]))]; V, P = [], []
    for _, _, v, f, *_ in L: P += (f + len(V)).tolist(); V += v.tolist()
    T = BVHTree.FromPolygons(V, P); c = y0 + w / 2; E = [Vector(e) for e in [(x, c + s, z) for s in (-14, -5, -1.5, 1.5, 5, 14) for x, z in ((1.4, 1.7), (3.5, 1.7), (7, 2.2), (7, 7), (16, 3), (16, 12), (12, 22))] + [(-x, c + s * q, z) for s in (-1, 1) for q in (9, 18) for x in (-1, 5, 20) for z in (9, 18)]]
    for m, n, v, f, uv, *rest in L:
        keep = []
        for q in f:
            C = v[q]; mid = C.mean(0); N = np.cross(C[1] - C[0], C[-1] - C[0]); l = np.linalg.norm(N); ok = False
            if l > 1e-7:
                N /= l
                for p in (mid, *(mid * .12 + C * .88)):
                    for e in E:
                        side = float(np.dot(np.array(e) - p, N))
                        if abs(side) < .02: continue
                        o = Vector(p + N * math.copysign(.004, side)); d = e - o
                        if T.ray_cast(o, d.normalized(), d.length)[0] is None: ok = True; break
                    if ok: break
            keep.append(ok)
        keep = np.array(keep); g.tris -= int((~keep).sum()) * (f.shape[1] - 2); g.d[m][n] = (v, f[keep], uv[keep], *rest)
    for m in list(g.d): g.d[m] = [q for q in g.d[m] if len(q[1])]
def bank(g):
    """The Arenal: no quay at all, trodden sand that falls to the river."""
    nx, ny = (7, 14) if LIGHT else (90, 420); X, Y = np.meshgrid(np.linspace(BANK - .1, 15, nx), np.linspace(-30, 66, ny), indexing='ij'); t = (X - BANK) / (15 - BANK); Z = -.045 - 2.5 * np.clip(t, 0, 1) ** 1.15 + (0 if LIGHT else 1) * np.clip(t * 6, 0, 1) * (.05 * np.sin(X * 2.1 + Y * .7) * np.sin(Y * 1.3) + .022 * np.sin(X * 7 + 3 * np.sin(Y * 2)) * np.sin(Y * 5.3) + g.rng.normal(0, .006, X.shape))
    q = (np.arange(nx - 1)[:, None] * ny + np.arange(ny - 1)).ravel(); g.add('sand', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([q, q + ny, q + ny + 1, q + 1], 1), None, None, True)
fall = lambda x: -.045 - 2.5 * max(0, (x - BANK) / (15 - BANK)) ** 1.15
def quay_london(g):
    """The Thames: cloth bales out, sea-coal and firewood in, and watermen with their wherries at the stairs."""
    for x, y, z, a in ((2.5, .7, 0, .1), (2.65, 1.5, 0, -.05), (2.5, 1.1, .54, .2), (3.7, 1.9, 0, 1.2)): bale(g, x, y, z, a)
    barrel(g, 2.1, 5.6); faggots(g, .55, 11.2); heap(g, 'coal', 7.1, 8.6, 1.15, .62); basket(g, 5.8, 8., 'coal', 1.25); basket(g, 6., 9.5, 'coal', 1.25); cart(g, 5.2, 13.6, .3, 'bale'); deals(g, .9, 19.5, 3.4, .03, 4, 3); barrel(g, 7.6, 18.2); barrel(g, 7.1, 18.9); sack(g, 1.6, 25); crate(g, 7.2, 26, .7); bale(g, 2., 30, 0, .3); bale(g, 2.1, 30.9, 0, -.2)
    for y in (-1.5, 11.5, 22, 34, 47): bollard(g, 8.35, y)
    waterstairs(g, 6.); boat(g, 11.6, 10.6, 6.6, .05, False, beam=.72); boat(g, 11.7, 3.2, 6.4, -.1, False, beam=.7); boat(g, 11.6, 17.5, 6.5, .03, False, beam=.72); boat(g, 11.3, 31, 9.5, -.02, True, True, 1.35); boat(g, 24, 46, 6.5, .8, False, beam=.72); boat(g, 31, 72, 11, 1.2, True, True, 1.4)
def quay_amsterdam(g):
    """A canal side: a row of elms, herring casks, nets, peat, sledges, and broad bluff boats close by."""
    casks(g, 2.6, 1.6, .05, 3); sledge(g, 4.5, 8.8, .3); nets(g, 5.5, 4.9, 2.7, -1.35); heap(g, 'peat', 1.55, 8.3, .75, .5, .1); basket(g, 2.7, 8.7, 'peat', 1.2)
    with g.push(1.3, 14.2): g.box('oak-grey', -.35, -.9, .42, .35, .9, .48, .003, grain=True); [g.beam('oak-grey', (a, b, 0), (a, b, .42), .07, .07) for a in (-.28, .28) for b in (-.75, .75)]; [g.lathe('cheese', [(0, 0), (.15, .01), (.18, .06), (.15, .115), (0, .12)], 8 if LIGHT else 22, a, b, .48 + .12 * k) for a, b, n in ((-.14, -.6, 3), (.16, -.25, 2), (-.12, .12, 3), (.14, .5, 1)) for k in range(n)]
    barrel(g, 1.5, 20.5); barrel(g, 2.1, 21.1); basket(g, 7.2, 22.4, 'cabbage', 1.3); sledge(g, 4.6, 27, -.2); crate(g, 1.5, 31, .7)
    for y in (-2, 7.5, 16.5, 28, 40, 53): g.beam('oak-dark', (8.5, y, -.4), (8.55, y, .85), .2, .2)
    for k, y in enumerate((11.8, 19.6, 27.2, 35, 43, 51)): tree(g, 7.5, y + .3 * math.sin(k * 3), 'elm', .74 + .1 * math.sin(k * 2.1))
    boat(g, 11.2, 4.6, 8.2, .02, True, False, 1.5); boat(g, 11.3, 15.5, 9.6, -.02, True, True, 1.65); boat(g, 11., 28, 6.5, .03, True, False, 1.25); boat(g, 23, 40, 9.5, .45, True, True, 1.6); boat(g, 33, 72, 9.5, 1., True, True, 1.6)
def quay_danzig(g):
    """Grain and timber: the weighing beam, sacks by the heap, stacked deals, tar in casks, and long open river barges."""
    scales(g, 6.3, 5.2, .25)
    for x, y, z, l in ((7.1, 8.6, 0, 1), (7.3, 9.3, 0, 1), (7., 10., 0, 1), (7.2, 8.9, .36, 1), (7.1, 9.6, .36, 1), (7.2, 9.2, .7, 1), (6.3, 8.9, 0, 0), (6.35, 9.8, 0, 0)): sack(g, x, y, z, bool(l))
    for x, y in ((4.9, 2.9), (5.5, 3.3), (5., 3.6)): barrel(g, x, y, .9)
    deals(g, 5.1, 15.4, 5.2, .06, 6, 5); deals(g, 6.9, 21.5, 4.6, -.03, 4, 4); cart(g, 5.3, 26, .2); sack(g, 7.5, 27.5); sack(g, 7.4, 28.2); barrel(g, 7.4, 33)
    for y in (1., 12.5, 24, 36, 48): bollard(g, 8.35, y)
    boat(g, 11.3, 7.5, 12.5, .01, True, False, 1.45); boat(g, 14.6, 10, 12.5, .03, True, False, 1.45); boat(g, 11.2, 23, 11, -.01, True, True, 1.3); boat(g, 22, 44, 12, .5, True, True, 1.5); boat(g, 34, 76, 10, 1.1, False, True)
def quay_seville(g):
    """The Arenal: olive jars by the dozen for the Indies fleet, chests, esparto baskets, boats drawn up on the sand."""
    for k in range(13): a, b = k % 5, k // 5; botija(g, 3. + .4 * a + .06 * math.sin(k * 3), .6 + .42 * b + .05 * math.cos(k * 5), 0, 1.05 + .07 * math.sin(k * 7))
    botija(g, 2.6, 2.6, 0, 1.1, .5); botija(g, 4.5, 2.5, 0, 1.05, -2.2); tinaja(g, .75, 6.2, .9); tinaja(g, .8, 8.9, .78); chest(g, 2.1, 9.6, 0, 1.5); chest(g, 2.9, 9.9, 0, 1.3, .9); chest(g, 2.2, 9.7, .54, 1.7, .8)
    basket(g, 4.3, 5.9, 'orange', 1.3); basket(g, 5.05, 6.2, 'olive', 1.2); cart(g, 4.6, 14.6, -.25); [botija(g, 1.1 + .38 * (k % 3), 20.6 + .4 * (k // 3), 0, 1.05) for k in range(9)]; crate(g, 4.6, 22, .8, 'orange'); sack(g, 1.4, 27)
    for x, y in ((8.6, 1.), (8.9, 12), (8.7, 20.5), (9, 33)): g.beam('oak-dark', (x, y, fall(x) - .5), (x + .05, y, fall(x) + .8), .13, .13)
    g.tube('deal', [(6.8, 15.5, fall(6.8) + .1), (7., 19, fall(7.) + .12), (7.1, 23, fall(7.1) + .1)], [.13, .12, .07], 9); [tree(g, 4.9, y + .4 * math.sin(k), 'orange', 1.05 + .1 * math.sin(k * 2.1)) for k, y in enumerate((30, 38, 46, 54))]
    [palm(g, x, y, h) for x, y, h in ((6., 43, 9.5), (-6.5, 31, 13), (21, 128, 14), (47, 131, 12), (66, 127, 15))]
    boat(g, 8.9, 7.4, 5.8, .32, False, False, .95, fall(8.9) + .3, .3); boat(g, 9.3, 16.5, 6.4, .12, False, False, 1., fall(9.3) + .3, .26); boat(g, 12.6, 11.5, 6.5, -.1, True); boat(g, 14.2, 24, 9, .05, True, True, 1.3); boat(g, 12.4, 36, 7, .1, False); boat(g, 23, 46, 10, .6, True, True, 1.4); boat(g, 32, 74, 10, 1.1, False, True, 1.4)
QUAYSIDE = dict(london=quay_london, amsterdam=quay_amsterdam, danzig=quay_danzig, seville=quay_seville)
def scene(name):
    global LIGHT, FAR
    C = CIRCLES[name]; g = Geo(7); g.raw = raw = []; r = g.rng; sx, sy, jit, st, gr = C['stones']; rows = {}
    E = BANK if C['edge'] == 'bank' else QUAY - .5; plane(g, gr if E != BANK else 'sand', -30, -30, E, 66, -.045); plane(g, 'water', QUAY - .4, -60, 400, 113, WATER); plane(g, 'water', -200, 66, QUAY, 113, WATER); LIGHT or stones(g, sx, sy, jit, st, x1=E - .05, ragged=.9 * (C['edge'] == 'bank'))
    if C['edge'] == 'bank': bank(g)
    else:
        y = -30.
        while y < 66.5: h = r.uniform(.8, 1.5); g.box('coping' if C['edge'] == 'stone' else 'oak-grey', QUAY - .62, y + .006, -.4, QUAY + .04, y + h - .006, .07, .008); y += h
    if C['edge'] == 'timber':
        for y in np.arange(-9, 66, .36 if not LIGHT else 2.): g.box('oak-dark', QUAY - .05, y + .01, -3, QUAY + .1, y + .35, -.02, .006, grain=True)
        for y in np.arange(-6, 66, 4.5): g.lathe('oak-dark', [(.19, -3), (.18, .5), (.12, .62), (0, .64)], 9 if LIGHT else 18, QUAY + .28, y)
        g.beam('oak-dark', (QUAY + .16, -9, -.35), (QUAY + .16, 66, -.35), .16, .26)
    elif C['edge'] == 'stone': g.box('brick-dutch', QUAY - .4, -30, -3, QUAY, 66, -.3)
    g.box('stone-grey', -30, 65.6, -3, E + .5, 66, 0)
    y, i, first = ROW[0], 0, None
    while y < ROW[1] - 4:
        w = C['widths'][i % 4]; t0 = g.tris; g.tone = (.5, .15, .8, .35, .65, .95, .25, .7)[i % 8]
        k0 = {m: len(q) for m, q in g.d.items()}
        with g.push(0, y, 0, PI / 2): HOUSE[name](g, w - .04, i)
        raw.append(g.tris - t0); LIGHT and unseen(g, k0, y, w)
        rows[f'house {i + 1}'] = g.tris - t0; y += w; i += 1
    # the far bank, seen across the bend, faces us
    keep, LIGHT, FAR = LIGHT, True, not LIGHT
    g.box('stone-grey', -200, 112.6, -3, 400, 114, .1); plane(g, gr, -200, 113, 400, 420, 0); x, k = -34., 0
    while x < 120:
        w = C['widths'][(k * 3 + 1) % 4]
        with g.push(x, 118 + 3 * math.sin(k), 0): flat(g, name, w - .04, k) if keep else HOUSE[name](g, w - .04, (k * 5 + 3) % 11 + 5, True)
        x += w; k += 1
    x, k = -34., 0
    while x < 120:   # and a second row behind it, higher up
        w = C['widths'][(k + 2) % 4] * 1.05
        with g.push(x, 140 + 4 * math.sin(k * 1.7), 2.6): flat(g, name, w, k + 5) if keep else HOUSE[name](g, w, (k * 7 + 1) % 11 + 5, True)
        x += w; k += 1
    MARK[name](g); LIGHT, FAR = keep, False
    QUAYSIDE[name](g)
    return g, rows


def pack(g, path):
    """The light scene on the game's own surfaces, for culture_measure.mjs: one mesh for each surface (position, normal, place on the surface, colour)."""
    T, V = 'timber', dict(brick=2.4, lime=3, plaster=3, timber=1.6, stone=4, roof=3.6, planks=2.4, lead=3, cobble=3.1, dirt=8, win=1)
    KIND = dict(brick='brick', plaster='plaster', stone='stone', tile='roof', wood=T, glass='win', pebble='cobble', ground='cobble'); M, head, blob = {}, [], b''
    for mat, L in g.d.items():
        kind, *c = hd.SURF[mat]; k = {'lead': 'lead', 'sand': 'dirt'}.get(mat) or 'leaf' if mat in ('lead', 'sand') or kind == 'leaf' else 'leaf' if kind == 'leaf' else KIND.get(kind, 'flat'); c = [int(c[0][q:q + 2], 16) for q in (1, 3, 5)] if c and k in ('flat', 'leaf', T) and str(c[0])[0] == '#' else [225, 215, 200]
        for v, f, uv, *_ in L:
            for q in range(1, f.shape[1] - 1):
                P = v[f[:, [0, q, q + 1]]]; N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; ax = lambda a: np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1).reshape(-1, 3)
                M.setdefault(k, []).append(np.c_[ax(P), ax(np.repeat(N[:, None], 3, 1)), uv[:, [0, q, q + 1]].reshape(-1, 2) / V.get(k, 1), np.tile(np.array(c) / 255., (len(P) * 3, 1))])
    for k, a in M.items(): a = np.concatenate(a).astype('f4'); head.append(dict(surface=k, vertices=len(a), at=len(blob))); blob += a.tobytes()
    open(path + '.bin', 'wb').write(blob); json.dump(head, open(path + '.pack.json', 'w'))


def main():
    global LIGHT
    A = [a for a in sys.argv[1:] if not a.startswith('--')]; O = dict(a[2:].split('=') if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--')); out = A[0]; os.makedirs(out, exist_ok=True); LIGHT = 'count' in O; rep = {}
    for name in A[1:] or CIRCLES:
        bpy.ops.wm.read_factory_settings(use_empty=True); hd.HAZE = CIRCLES[name]['air']; g, rows = scene(name); v = list(rows.values()); rep[name] = dict(scene=g.tris, houses=len(v), house_max_before=max(g.raw), house_mean=round(np.mean(v)), house_max=max(v), surfaces=len(g.d)); print(name, rep[name], sorted(g.d), flush=True)
        if LIGHT: 'pack' in O and pack(g, f'{out}/{name}'); continue
        g.build(); hd.sky(*CIRCLES[name]['sun']); w, h = map(int, O.get('size', '1536x1024').split('x')); hd.film(f'{out}/{name}.png', (8.2, -9.6, 2.7), (2.6, 30, 7.6), (w, h), 23.5, int(O.get('samples', 96)), float(O.get('ev', 0)), hdr='hdr' in O)
    json.dump(rep, open(f'{out}/{"light" if LIGHT else "hd"}.json', 'w'), indent=1)


if __name__ == '__main__': main()

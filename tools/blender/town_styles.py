"""
The houses of the city styles (culture_circles.py) as kits for the towns: Dutch, Hanseatic and Spanish, each once, for every town that builds like that.
The grammar is the one of the pictures, in its light build. Here every surface becomes one of the game's own (art/kit/surfaces), faces that nobody
can see are thrown away, faces that look the wrong way are turned round, and Blender works out the shade, as in town_kits.py.
  python town_styles.py <repository> [kit ...]      writes art/kit/<kit>.bin and <kit>-light.bin; no name: all of them
Walls and roofs are left white, so that each town gives them its own colours (js/city/styles.js). KITS below says which houses there are.
"""
import sys, os, zlib, math, numpy as np
REPO, ONLY = sys.argv[1], sys.argv[2:]; sys.argv = [sys.argv[0], '', REPO]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import town_kits as tk, culture_circles as cc
from town_kits import hx, unit
from hd import Geo
from mathutils.bvhtree import BVHTree
from mathutils import Vector

DEPTH = 8.
# name: (grammar, width, its number i, what else). The number picks colours, doors left or right, and the lookout in Seville.
KITS = {
    'dutch-houses': ('amsterdam', 'dutch', [(w, i, dict(floors=f)) for f, w, i in ((2, 5., 1), (2, 5.8, 0), (2, 6.6, 3), (3, 4.8, 0), (3, 5.4, 3), (3, 6., 2), (3, 6.8, 1))]),
    'hanse-houses': ('danzig', 'hanse', [(w, i, dict(floors=f, terrace=t)) for f, w, i, t in ((3, 5.4, 0, 0), (3, 6.2, 1, 0), (3, 7., 4, 0), (4, 5.8, 3, 0), (4, 6.6, 0, 0), (3, 6., 1, 1.9), (3, 6.9, 0, 1.9), (4, 6.4, 1, 1.9))]),
    'spanish-houses': ('seville', 'spanish', [(w, i, dict(floors=f)) for f, w, i in ((2, 6.4, 0), (2, 7.2, 1), (2, 8., 4), (2, 7.6, 3), (3, 6.6, 6), (3, 7.6, 2))]),
}
TIMBER = lambda c: ('timber', c); STONE = lambda c: ('stone', c)
LOOK = {   # surface of the pictures: (surface of the game, colour; None: white, for the town to colour)
    'brick-dutch': ('brick', None), 'brick-hanse': ('brick', None), 'limewash': ('lime', None), 'plaster-ochre': ('plaster', '#e3ad58'), 'plaster-pale': ('plaster', '#f6e6c6'),
    'tile-dark': ('roof', None), 'tile-hanse': ('roof', None), 'tile-pale': ('roof', None), 'lead': ('lead', '#c4ccd0'), 'copper': ('lead', '#8fc4b0'),
    'sandstone': STONE('#f6ead0'), 'stone': STONE('#f4e8cd'), 'stone-grey': STONE('#d6cab2'), 'coping': STONE('#e2d6bc'),
    'oak-dark': TIMBER('#5a4433'), 'oak-grey': TIMBER('#7a6650'), 'deal': TIMBER('#efe6d2'), 'tarred': TIMBER('#4a3b30'),
    'oak-door': ('planks', '#7a4c2c'), 'paint-red': ('planks', '#8a3328'), 'paint-green': ('planks', '#2f5f4a'),
    'iron': ('flat', '#2d2622'), 'gilt': ('flat', '#c99a35'), 'dark': ('flat', '#1f1814'), 'terracotta': ('flat', '#b0683f'), 'rope': ('flat', '#5a4630'), 'azulejo': ('flat', '#4f7fa8'), 'leaf-ivy': ('flat', '#5f7d3a'),
}
OAK = {'amsterdam': '#96724e'}   # the wooden shop fronts, which stand in the shade
FRAMES = {'danzig': '#e6d8ba', 'seville': '#6a4a30'}   # window frames: pale enough to be seen on a phone


def eyes(w):
    """Where people and the camera can be: in the street close by and far off, and high up all round."""
    c = w / 2; E = [(c + x, y, z) for x in (-14, -5, -1.5, 1.5, 5, 14) for y, z in ((-1.4, 1.7), (-1.4, .5), (-3.5, 1.7), (-7, 2.2), (-7, 7), (-16, 3), (-16, 12), (-12, 22))]
    return [Vector(e) for e in E + [(c + s * x, y, z) for s in (-1, 1) for x in (9, 18) for y in (1, DEPTH / 2, DEPTH + 7) for z in (3, 9, 18)] + [(c + x, DEPTH + 14, z) for x in (-6, 6) for z in (3, 12, 20)]]


def pieces(g, light):
    """Every four- or three-cornered face: (surface, corners, places on the surface, dice of its piece, soft normals or None)."""
    for mat, L in g.d.items():
        for V, F, uv, r, smooth, _ in L:
            if light and mat in ('iron', 'rope', 'terracotta') and np.ptp(V, 0).max() < .5: continue
            N = None
            if smooth:
                N = np.zeros_like(V); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); [np.add.at(N, F[:, k], n) for k in range(F.shape[1])]; N = unit(N)
            for f, u in zip(F, uv):
                e = np.linalg.norm(V[f] - V[np.roll(f, 1)], axis=1); a = np.linalg.norm(np.cross(V[f[1]] - V[f[0]], V[f[-1]] - V[f[0]]))
                if light and not smooth and len(f) == 4 and (e.min() < .055 and mat != 'iron' or a < (.05 if mat == 'sandstone' else .036)): continue   # edges and studs that a phone cannot show
                yield mat, V[f], u, r[f[0]], None if N is None else N[f]


def note(name, fn):
    """Remembers where the first door and the chimney of a house are."""
    def w(g, *a, **k):
        if name == 'door' and g.doorX is None: g.doorX = (a[0] + a[1]) / 2
        if name == 'chimney': g.smoke = (a[1], a[2], a[3] + a[4] + .6)
        return fn(g, *a, **k)
    return w
cc.door, cc.chimney = note('door', cc.door), note('chimney', cc.chimney)


def look(style, i, w, kit, light):
    g = Geo(11 + i); g.lamp = g.smoke = g.doorX = None; cc.LIGHT, cc.FAR, cc.KIT = True, False, dict(kit, d=DEPTH); cc.HOUSE[style](g, w, i); cc.KIT = {}
    A = [p for p in pieces(g, light) if np.linalg.norm(np.cross(p[1][1] - p[1][0], p[1][-1] - p[1][0])) > 1e-6]; V, P = [], []
    for _, v, *_ in A: P.append(tuple(range(len(V), len(V) + len(v)))); V += v.tolist()
    tree = BVHTree.FromPolygons(V, P); E = eyes(w); m = tk.Model(not light); out = 0; rng = np.random.default_rng(i)
    for k, (mat, v, u, r, soft) in enumerate(A):
        n = unit(np.cross(v[1] - v[0], v[-1] - v[0])); c = v.mean(0); S = [c * .9 + q * .1 for q in (c, *v)] if light else [c] + [c * .15 + q * .85 for q in v]; seen = 0
        for q in S:
            for e in E:
                side = float(np.dot(np.array(e) - q, n))
                if abs(side) < .02: continue
                o = Vector(q + n * math.copysign(.004, side)); d = e - o; hit = tree.ray_cast(o, d.normalized(), d.length)
                if hit[0] is None: seen = math.copysign(1, side); break
            if seen: break
        if not seen: out += 1; continue
        if seen < 0: v, u, n = v[::-1], u[::-1], -n; soft = None if soft is None else -soft[::-1]
        face(m, style, mat, v, u, n, r, soft, light)
    return m, g, out, len(A)


def face(m, style, mat, v, u, n, r, soft, light):
    C = np.ones(3)
    if mat.startswith('glass'):
        a, b = u.min(0), u.max(0); on = math.sin(a[0] * 7.3 + a[1] * 3.1) > .35; kind = 'winLit' if on else 'winDark'; u = (u - a) / np.maximum(b - a, 1e-6) * np.maximum(1, np.round((b - a) / (.52, .85)))
    else:
        kind, c = LOOK[mat]; c = OAK.get(style, c) if mat == 'oak-dark' else c; c = FRAMES.get(style, c) if mat == 'oak-dark' and np.ptp(v, 0).min() < .2 and np.ptp(v, 0).max() < 2.4 else c
        if c: C = m.tone(kind, hx(c)) * (1.05 if kind in ('planks', 'timber') else 1)
        C = C * (1 + (r - .5) * (.3 if kind in ('planks', 'timber') else .12)); T = tk.TILE.get(kind, 1); u = (u[:, ::-1] if kind in ('timber', 'planks') else u) / T + ((r * 7 % 1, r * 13 % 1) if kind not in ('brick', 'roof') else (0, 0))
    G = lambda q: np.stack([q[..., 0], q[..., 2], -q[..., 1]], -1)   # Blender's axes to the game's
    P = G(v); P[:, 1] = np.maximum(P[:, 1], 0); N = np.repeat(G(n)[None], len(v), 0) if soft is None else G(soft)
    if len(v) == 4 and soft is None and not mat.startswith('glass'):   # large faces are cut up, so that shade can lie on them
        st = 3.2 if light else 1.3; k, l = (int(np.clip(math.ceil(max(np.linalg.norm(P[a] - P[b]), np.linalg.norm(P[c] - P[d])) / st - .15), 1, 8)) for a, b, c, d in ((1, 0, 2, 3), (3, 0, 2, 1)))
        s, t = (q.ravel()[:, None] for q in np.meshgrid(np.linspace(0, 1, k + 1), np.linspace(0, 1, l + 1))); mix = lambda q: (q[0] * (1 - s) + q[1] * s) * (1 - t) + (q[3] * (1 - s) + q[2] * s) * t
        i = (np.arange(l)[:, None] * (k + 1) + np.arange(k)).ravel(); m.mesh(kind, mix(P), np.repeat(N[:1], len(s), 0), mix(u), C, np.r_[np.c_[i, i + 1, i + k + 2], np.c_[i, i + k + 2, i + k + 1]]); return
    m.mesh(kind, P, N, u, C, [[0, j, j + 1] for j in range(1, len(v) - 1)])


def place(m, w):
    """The middle of the plot on the ground becomes the origin, the front looks to +z."""
    for q in m.parts.values(): q[0] = [p + (-w / 2, 0, DEPTH / 2) for p in q[0]]


if __name__ == '__main__':
    for kit in ONLY or KITS:
        style, kind, houses = KITS[kit]
        for light in (False, True):
            models = {}
            for k, (w, i, o) in enumerate(houses):
                name = f'{kind}-{k}'; tk.rng = np.random.default_rng(zlib.crc32(name.encode())); m, g, out, n = look(style, i, w, o, light); place(m, w); x, y, z = g.lamp or (w / 2, 0, 2.6)
                P = np.concatenate([p for q in m.parts.values() for p in q[0]]); wall = max(p[:, 1].max() for k in ('lime', 'plaster', 'brick') if kind != 'hanse' or k == 'brick' for p in m.parts.get(k, [[]])[0])
                meta = dict(kind=kind, w=w, d=DEPTH, floors=o['floors'], terrace=o.get('terrace', 0), top=round(float(P[:, 1].max()), 2), lamp=[round(x - w / 2, 2), round(z, 2), round(-y, 2)], doorX=round(g.doorX - w / 2, 2), wall=round(float(wall), 2), **({'smoke': [round(g.smoke[0] - w / 2, 2), round(g.smoke[2], 2), round(DEPTH / 2 - g.smoke[1], 2)]} if g.smoke else {}))
                models[name] = (m, meta, tk.shade(m, name), False); print(f'{name:11} {sum(len(f) for q in m.parts.values() for f in q[4]):6} triangles, {out} of {n} faces unseen', {a: sum(len(f) for f in q[4]) for a, q in m.parts.items()}, flush=True)
            tk.pack(models, f"{REPO}/art/kit/{kit}{'-light' if light else ''}.bin")

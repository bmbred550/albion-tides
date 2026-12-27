"""
Faces for people_hd.py: skin colour from the MakeHuman skins, lines of age cut into the surface, real eyes, lashes and brows.

The pictures come from the npm package makehuman-data (CC0 since 2020, like the base mesh): `npm pack makehuman-data`, folder
package/public/data. Give that folder with --assets=<folder>.

A face is measured on the body itself (`Marks`), so the same lines and brows fit any head the shape targets make.
"""
import json, os
import numpy as np
import bpy
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from common import noise, fbm, smooth as step

ASSETS = ''
SKINS = {'african-male': 'middleage_african_male/textures/middleage_darkskinned_male_diffuse.png', 'african-male-young': 'young_african_male/textures/young_darkskinned_male_diffuse.png',
         'male': 'middleage_caucasian_male/textures/middleage_lightskinned_male_diffuse.png', 'male-young': 'young_caucasian_male/textures/young_lightskinned_male_diffuse2.png', 'male-old': 'old_caucasian_male/textures/old_lightskinned_male_diffuse.png',
         'female': 'middleage_caucasian_female/textures/middleage_lightskinned_female_diffuse.png', 'female-old': 'old_caucasian_female/textures/old_lightskinned_female_diffuse.png'}


def picture(path):
    """A picture as linear colours, first row at the bottom."""
    im = bpy.data.images.load(path, check_existing=True)
    w, h = im.size
    a = np.empty(w * h * 4, 'f4')
    im.pixels.foreach_get(a)
    a = a.reshape(h, w, 4).astype(float)
    a[..., :3] = np.where(a[..., :3] <= .04045, a[..., :3] / 12.92, ((a[..., :3] + .055) / 1.055) ** 2.4)
    return a


def sample(a, uv):
    """The colours of picture a at uv, blended between pixels."""
    h, w = a.shape[:2]
    x, y = np.clip(uv[:, 0] * w - .5, 0, w - 1.001), np.clip(uv[:, 1] * h - .5, 0, h - 1.001)
    i, j = x.astype(int), y.astype(int)
    u, v = (x - i)[:, None], (y - j)[:, None]
    at = lambda q, p: a[q, p].reshape(len(x), -1)
    return (at(j, i) * (1 - u) + at(j, i + 1) * u) * (1 - v) + (at(j + 1, i) * (1 - u) + at(j + 1, i + 1) * u) * v


def on_points(b, a):
    """A picture of the skin, read at the points of the fine body."""
    c = sample(a, b.loop_uv)
    out = np.zeros((len(b.P), c.shape[1]))
    np.add.at(out, b.loop_v, c)
    return out / np.maximum(np.bincount(b.loop_v, minlength=len(b.P)), 1)[:, None]


class Marks:
    """Where eyes, nose and mouth sit on this head."""
    def __init__(s, b, group, data):
        s.eye = b.V[group['helper-l-eye']].mean(0)
        s.lip = on_points(b, picture(f'{data}/textures/mpfb_lips.jpg'))[:, 0]
        s.lid = on_points(b, picture(f'{data}/textures/mpfb_eyelids.jpg'))[:, 0]
        m = b.P[(s.lip > .5) & (b.P[:, 2] > s.eye[2] - .02)]
        s.corner = np.array([m[:, 0].max(), m[np.argmax(m[:, 0]), 1]])
        s.mouth = np.array([0, s.corner[1], m[:, 2].max()])
        mid = b.P[(np.abs(b.P[:, 0]) < .004) & (b.P[:, 1] < s.eye[1] - .012) & (b.P[:, 1] > s.mouth[1] + .008)]
        s.nose = mid[np.argmax(mid[:, 2])]
        side = b.P[(np.abs(b.P[:, 1] - s.nose[1]) < .004) & (b.P[:, 2] > s.nose[2] - .022)]
        s.wing = min(np.abs(side[:, 0]).max(), .024)
        s.front = np.where((b.N[:, 2] > -.1) & (b.P[:, 1] > s.mouth[1] - .07) & (b.P[:, 2] > s.eye[2] - .05))[0]
        s.flat = cKDTree(b.P[s.front][:, :2])
        s.b = b

    def lay(s, xy):
        """Puts a line drawn on the front view on the skin."""
        xy = np.asarray(xy, float)
        t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xy, axis=0), axis=1))]
        q = np.linspace(0, t[-1], max(8, int(t[-1] / .0007)))
        k = min(3, len(xy) - 1)
        from scipy.interpolate import make_interp_spline
        p = make_interp_spline(t, xy, k=max(1, k - (k == 2)) if len(xy) < 4 else 3)(q)
        d, i = s.flat.query(p, 6)
        z = s.b.P[s.front[i], 2]
        w = 1 / (d + 1e-4)
        z = np.where(z > z.max(1, keepdims=True) - .006, z, np.nan)
        z = np.nansum(z * w, 1) / np.nansum(np.where(np.isnan(z), np.nan, w), 1)
        return np.c_[p, z], np.sin(np.pi * np.linspace(.04, .96, len(q))) ** .6


def lines(m, age, seed=1):
    """Lines of the face as (points, strength along them, depth, half width); age 0 to 1."""
    g = np.random.default_rng(seed)
    ex, ey = m.eye[:2]
    mx, my = m.corner
    ny, w = m.nose[1], m.wing
    out = []
    for sg in (1, -1):
        def add(xy, depth, width, bulge=.5):
            xy = np.array(xy) + g.normal(0, .0005, (len(xy), 2))
            p, k = m.lay(xy * [sg, 1])
            out.append((p, k, depth * g.uniform(.85, 1.15), width, bulge))
        add([(w + .001, ny + .010), (w + .006, ny + .001), (mx + .008, my + .012), (mx + .011, my + .001)], .0004 + .0022 * age, .0020 + .0010 * age, .7)
        add([(ex - .012, ey - .012), (ex - .004, ey - .0165), (ex + .006, ey - .0165), (ex + .014, ey - .012)], .0003 + .0012 * age, .0016, .7)
        if age > .2:
            for a, r in ((.45, 1.), (.05, 1.2), (-.4, 1.)):
                q = np.linspace(0, .015 * r, 4)
                add([(ex + .021 + t * np.cos(a), ey + .001 + .006 * a + t * np.sin(a) - 8 * t * t * (a < 0)) for t in q], .0009 * age, .0008)
            add([(mx + .003, my - .004), (mx + .006, my - .010), (mx + .007, my - .017), (mx + .006, my - .023)], .0016 * age, .0018, .5)
            add([(.0065, ey + .012), (.0060, ey + .018), (.0068, ey + .024), (.0085, ey + .030)], .0009 * age, .0011)
            for y, d in ((.041, 1.), (.049, .85), (.058, .6)):
                add([(-.002, ey + y), (.012, ey + y + .0015), (.026, ey + y + .001), (.038, ey + y - .003)], .0011 * age * d, .0011)
            add([(ex - .016, ey - .021), (ex - .006, ey - .025), (ex + .008, ey - .024)], .0009 * age, .0018)
    return out


def carve(P, N, cuts, m, age, seed=3):
    """How far each point of the face moves along its normal, and how dark its hollow is."""
    d, dark = np.zeros(len(P)), np.zeros(len(P))
    for pts, k, depth, w, bulge in cuts:
        r, i = cKDTree(pts).query(P, distance_upper_bound=w * 5)
        ok = np.isfinite(r)
        q, s = r[ok] / w, k[i[ok]]
        d[ok] += s * depth * (bulge * .5 * np.exp(-((q - 1.9) / 1.) ** 2) - np.exp(-q ** 2))
        dark[ok] = np.maximum(dark[ok], s * min(1, depth / .0018) * np.exp(-(q / .8) ** 2))
    e = np.array(m.eye)
    near = np.exp(-(((P - e * np.where(P[:, :1] < 0, [-1, 1, 1], [1, 1, 1])) / [.045, .06, .06]) ** 2).sum(1))
    d += (.00012 + .0002 * age) * near * noise(P / .0022, seed) + .0005 * age * noise(P / .012, seed + 1) * near
    return d, dark


def refine(P, T, N, where, att):
    """Halves the edges of the triangles in `where` and keeps the surface round. att: values per point."""
    S = T[where]
    e = np.sort(np.r_[S[:, [0, 1]], S[:, [1, 2]], S[:, [2, 0]]], 1)
    u, inv = np.unique(e, axis=0, return_inverse=True)
    inv = inv.reshape(-1) + len(P)
    a, b = u.T
    mid = (P[a] + P[b]) / 2
    pull = lambda i: (((mid - P[i]) * N[i]).sum(1))[:, None] * N[i]
    cnt = np.bincount(inv - len(P), minlength=len(u))[:, None]
    mid = mid - .375 * (pull(a) + pull(b)) * (cnt > 1)
    ab, bc, ca = np.split(inv, 3)
    F = np.r_[T[~where], np.c_[S[:, 0], ab, ca], np.c_[ab, S[:, 1], bc], np.c_[ca, bc, S[:, 2]], np.c_[ab, bc, ca]]
    return np.r_[P, mid], F, [np.r_[q, (q[a] + q[b]) / 2] for q in att]


def proxy(b, path):
    """A MakeHuman part (eyes, brows, lashes) fitted to this head: points, triangles, uv per corner."""
    d = json.load(open(path))
    meta = d['metadata']
    ref, w, off = (np.array(d[k] if d.get(k) else meta[k], float) for k in ('ref_vIdxs', 'weights', 'offsets'))
    P = (b.V[ref.astype(int)] * w[..., None]).sum(1) + off * b.scale
    f, i, F, U = d['faces'], 0, [], []
    uv = np.array(d['uvs'][0], float).reshape(-1, 2)
    while i < len(f):
        k = f[i]; n = 4 if k & 1 else 3; i += 1
        v = f[i:i + n]; i += n + bool(k & 2) + bool(k & 4)
        t = f[i:i + n] if k & 8 else [0] * n
        i += n * bool(k & 8) + bool(k & 16) + n * bool(k & 32) + bool(k & 64) + n * bool(k & 128)
        for c in ((0, 1, 2), (0, 2, 3))[:n - 2]:
            F.append([v[q] for q in c]); U.append([t[q] for q in c])
    return P, np.array(F), uv[np.array(U)]


def tint(b, m, skins, tone, contrast=1., lips=None, flush=0.):
    """The skin's colour at each point: the pattern of the pictures in the tone asked for."""
    c = sum(w * on_points(b, picture(f'{ASSETS}/skins/{SKINS[n]}'))[:, :3] for n, w in skins.items())
    cheek = (np.abs(np.abs(b.P[:, 0]) - m.eye[0] - .008) < .012) & (np.abs(b.P[:, 1] - m.nose[1]) < .012) & (b.P[:, 2] > m.eye[2] - .03)
    c = np.array(tone) * (c / np.median(c[cheek], 0)) ** contrast
    if lips is not None: c += (np.array(lips) - c) * (.6 * np.clip(m.lip, 0, 1) * (b.P[:, 2] > m.eye[2] - .03))[:, None]
    e = lambda q, r: np.exp(-(((np.c_[np.abs(b.P[:, 0]), b.P[:, 1:]] - q) / r) ** 2).sum(1))
    warm = e([m.eye[0] + .010, m.nose[1] + .002, m.eye[2]], (.018, .015, .04)) + .8 * e(m.nose, (.014, .012, .02))
    c *= 1 + flush * warm[:, None] * np.array([.18, -.22, -.18])
    return np.clip(c, .002, .95)


def brow_hairs(b, m, n, col, style='eyebrow009', seed=5, length=(.005, .0085), grey=0.):
    """Roots and curves of the brows: hairs stand where the brow of the picture is dark."""
    folder = f'{ASSETS}/proxies/eyebrows/{style}'
    P, F, U = proxy(b, f'{folder}/{style}.json')
    a = picture(f'{folder}/textures/{style}.png')
    g = np.random.default_rng(seed)
    q = P[F]
    ar = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1)
    i = g.choice(len(F), n * 30, p=ar / ar.sum())
    u, v = g.random((2, len(i)))
    k = u + v > 1
    u[k], v[k] = 1 - u[k], 1 - v[k]
    W = np.stack([1 - u - v, u, v], -1)[..., None]
    X, uv = (q[i] * W).sum(1), (U[i] * W).sum(1)
    X = X[sample(a, uv)[:, 3] > g.random(len(X)) * .9][:n]
    fr = m.front
    dd, ii = cKDTree(b.P[fr]).query(X)
    N = b.N[fr[ii]]
    X = X - ((X - b.P[fr[ii]]) * N).sum(1)[:, None] * N
    x = np.abs(X[:, 0])
    t = np.clip((x - x.min()) / np.ptp(x), 0, 1)
    d = np.stack([np.sign(X[:, 0]), 1.1 - 1.7 * t + g.normal(0, .15, len(X)), -.5 * t], -1)
    d -= (d * N).sum(1)[:, None] * N
    d /= np.linalg.norm(d, axis=1)[:, None]
    L = g.uniform(*length, len(X)) * (1 - .35 * t)
    s = np.linspace(0, 1, 5)[None, :, None]
    c = np.tile(col, (len(X), 1)) * g.uniform(.7, 1.3, (len(X), 1))
    c[g.random(len(X)) < grey] = (.45, .43, .40)
    return X[:, None] + d[:, None] * L[:, None, None] * s + N[:, None] * .0011 * np.sin(s * np.pi * .8), c

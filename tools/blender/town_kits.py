"""
The town kits in Blender: takes the pieces noted by record.mjs and builds each again as a carpenter, mason or tiler would have:
beams hewn by hand, chamfered stones, casements with mullions, clay tiles that sag with their rafters, leaves instead of green balls.
Blender (Cycles) then works out how much sky each corner sees, which gives the soft dirt and shade under jetties, sills and eaves.
  python town_kits.py work/kits.json <repository> [kit ...]      writes art/kit/<kit>.bin and <kit>-light.bin (the light one for phones); no name: every kit
  KEEP=quay,wall ...                                             builds only pieces whose names begin so, to look at them (do not publish that file)
The game reads the files in js/city/pack.js, where the layout is written down.
"""
import sys, os, json, gzip, zlib, struct, math, numpy as np, bpy
SRC, REPO = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3:]
TILE = dict(plaster=3, lime=3, timber=1.6, beam=1.6, brick=2.4, stone=4, roof=3.6, thatch=2.4, cobble=3.1, planks=2.4, lead=3, dirt=8)
A = np.array; rng = np.random.default_rng(1588)
def unit(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def hx(h): return A([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
def grey(c, k): c = A(c, float); return c + (c.max() * .92 - c) * k
IRON, DARK = hx('#2d2622'), hx('#1a1410')

class Model:
    def __init__(s, hi): s.hi = hi; s.plain = False; s.parts = {}; s.M = np.eye(4)
    def at(s, M): return Frame(s, M)
    def mesh(s, mat, P, N, UV, C, F):
        """P, N in the present frame. Faces run counter-clockwise."""
        P = np.asarray(P, float).reshape(-1, 3); N = np.asarray(N, float).reshape(-1, 3); C = np.broadcast_to(np.asarray(C, float), (len(P), 3)); q = s.parts.setdefault(mat, [[], [], [], [], [], 0]); R = s.M[:3, :3]
        q[0].append(P @ R.T + s.M[:3, 3]); q[1].append(unit(N @ np.linalg.inv(R))); q[2].append(np.asarray(UV, float).reshape(-1, 2)); q[3].append(C.copy()); q[4].append(np.asarray(F, int).reshape(-1, 3) + q[5]); q[5] += len(P)
    def tone(s, mat, c):
        if mat in ('timber', 'beam'): return grey(c, .38) * 1.75
        if mat == 'planks': return grey(c, .25) * 1.2
        if mat == 'stone': return grey(c, .7)
        if mat == 'cloth': return grey(c, .3) * .88
        if mat == 'plaster': return grey(c, .15)
        return A(c, float)
    def patch(s, mat, a, b, c, d, cb, ct=None, uv=None, off=None, step=1.3, N=None, bump=0.):
        """A four-cornered face, cut into pieces so that shade can lie on it."""
        a, b, c, d = (A(p, float) for p in (a, b, c, d)); cb = s.tone(mat, cb); ct = cb if ct is None else s.tone(mat, ct); w = max(np.linalg.norm(b - a), np.linalg.norm(c - d)); h = max(np.linalg.norm(d - a), np.linalg.norm(c - b)); st = step if s.hi else step * 1.7
        nu, nv = (int(np.clip(math.ceil(q / st - .15), 1, 14)) for q in (w, h)); n = np.cross(b - a, d - a) if N is None else A(N, float)
        if np.linalg.norm(n) < 1e-9: n = np.cross(c - b, d - b)
        n = unit(n); u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); u = u.ravel()[:, None]; v = v.ravel()[:, None]; P = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v
        if uv is not None: UV = np.hstack([uv[0] + (uv[2] - uv[0]) * u, uv[1] + (uv[3] - uv[1]) * v])
        else:
            t = TILE.get(mat, 1); o = off if off is not None else (rng.random(2) if mat in ('plaster', 'timber', 'beam', 'planks', 'thatch', 'lead') else A([rng.integers(0, 8) / 8, 0]))
            e = unit(b - a) if np.linalg.norm(b - a) > 1e-6 else unit(c - d); f = np.cross(n, e); UV = np.hstack([(P - a) @ e[:, None], (P - a) @ f[:, None]]) / t + o
        i = (np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)[None]).ravel(); F = np.concatenate([np.stack([i, i + 1, i + nu + 2], 1), np.stack([i, i + nu + 2, i + nu + 1], 1)])
        if nv == 1 and nu == 1 and np.linalg.norm(c - d) < 1e-6: F = F[:1]
        s.mesh(mat, P + n * bump, np.repeat(n[None], len(P), 0), UV, cb + (ct - cb) * v, F)
    def tri(s, mat, a, b, c, cb, ct=None):
        a, b, c = (A(p, float) for p in (a, b, c)); cb = s.tone(mat, cb); ct = cb if ct is None else s.tone(mat, ct); L = max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)); k = int(np.clip(math.ceil(L / (1.5 if s.hi else 3)), 1, 6)); n = unit(np.cross(b - a, c - a)); e = unit(b - a); f = np.cross(n, e); t = TILE.get(mat, 1)
        W = [(i, j) for j in range(k + 1) for i in range(k + 1 - j)]; ix = {q: m for m, q in enumerate(W)}; w = A(W, float) / k; P = a + (b - a) * w[:, :1] + (c - a) * w[:, 1:]; F = []
        for i, j in W:
            if i + j < k: F.append([ix[i, j], ix[i + 1, j], ix[i, j + 1]])
            if i + j < k - 1: F.append([ix[i + 1, j], ix[i + 1, j + 1], ix[i, j + 1]])
        s.mesh(mat, P, np.repeat(n[None], len(P), 0), np.hstack([(P - a) @ e[:, None], (P - a) @ f[:, None]]) / t + (rng.random(2) if mat == 'plaster' else 0), cb + (ct - cb) * w[:, 1:], F)
    def box(s, mat, x, y, z, w, h, d, c, skip='d', turn=False, top=None, bevel=None):
        """A box whose edges are taken off."""
        lo = A([x - w / 2, y, z - d / 2]); hi = A([x + w / 2, y + h, z + d / 2]); m = min(w, h, d); r = 0 if not s.hi or m < .09 or mat in ('dirt', 'grassland') else (min(.045, m * .16) if bevel is None else bevel); on = lambda k: k not in skip
        name = {(0, 1): 'r', (0, -1): 'l', (1, 1): 't', (1, -1): 'd', (2, 1): 'f', (2, -1): 'b'}; off = rng.random(2) if mat not in ('brick', 'stone') else None
        for (ax, sg), k in name.items():
            if not on(k): continue
            u, v = [(2, 1), (0, 2), (0, 1)][ax]; n = np.zeros(3); n[ax] = sg; L = lo.copy(); H = hi.copy()
            for q in (u, v):
                if on(name[q, -1]): L[q] += r
                if on(name[q, 1]): H[q] -= r
            pts = []
            for a, b in ((0, 0), (1, 0), (1, 1), (0, 1)): p = A([0., 0, 0]); p[ax] = (hi if sg > 0 else lo)[ax]; p[u] = (L, H)[a][u]; p[v] = (L, H)[b][v]; pts.append(p)
            if np.dot(np.cross(pts[1] - pts[0], pts[3] - pts[0]), n) < 0: pts = [pts[1], pts[0], pts[3], pts[2]]
            if turn and k != 'l' and k != 'r': pts = pts[1:] + pts[:1]
            s.patch(mat, *pts, top if (k == 't' and top is not None) else c, off=off, step=1.6 if max(w, h, d) < 6 else 3.)
        if not r: return
        t = TILE.get(mat, 1); C = s.tone(mat, c) * (1.10 if mat in ('timber', 'planks', 'stone') else 1)
        for a1 in range(3):
            for a2 in range(a1 + 1, 3):
                a3 = 3 - a1 - a2
                for s1 in (-1, 1):
                    for s2 in (-1, 1):
                        if not (on(name[a1, s1]) and on(name[a2, s2])): continue
                        e0 = lo[a3] + (r if on(name[a3, -1]) else 0); e1 = hi[a3] - (r if on(name[a3, 1]) else 0); P = np.zeros((4, 3)); N = np.zeros((4, 3))
                        for i, (e, k) in enumerate(((e0, 0), (e1, 0), (e1, 1), (e0, 1))): P[i, a3] = e; P[i, a1] = (hi if s1 > 0 else lo)[a1] - (s1 * r if k else 0); P[i, a2] = (hi if s2 > 0 else lo)[a2] - (0 if k else s2 * r); N[i, a1 if k == 0 else a2] = s1 if k == 0 else s2
                        g = np.zeros(3); g[a1] = s1; g[a2] = s2; F = [[0, 1, 2], [0, 2, 3]] if np.dot(np.cross(P[1] - P[0], P[3] - P[0]), g) > 0 else [[0, 2, 1], [0, 3, 2]]; Lk = (e1 - e0) / t; s.mesh(mat, P, N, [[0, 0], [0, Lk], [r / t, Lk], [r / t, 0]], C, F)
    def beam(s, mat, x0, y0, x1, y1, wd, t, c, z=0., sides=False):
        L = math.hypot(x1 - x0, y1 - y0) or 1e-3; e = A([(x1 - x0) / L, (y1 - y0) / L, 0]); p = A([-e[1], e[0], 0]); wood = mat in ('timber', 'beam'); mat = 'beam' if mat == 'timber' and t < .18 else mat; col = s.tone(mat, c) * (1 + rng.normal(0, .07) if wood else 1)
        fine = s.hi and wood and wd > .07 and t > .045 and not s.plain; n = int(np.clip(math.ceil(L / 2.1), 1, 4)) + 1 if fine else 2; k = min(.028, wd * .2, t * .5) if fine and t >= .12 else 0; S = []
        for i in range(n):
            q = i / (n - 1); j = fine * 1.; w = wd * (1 + rng.normal(0, .045) * j) / 2; sh = p * rng.normal(0, .010) * j * (0 < i < n - 1); Z = z + t * (1 + rng.normal(0, .05) * j); m = A([x0, y0, 0]) + e * L * q + sh; f = lambda u, v: m + p * u + A([0, 0, v])
            S.append([f(-w, z), f(-w, Z - k), f(-w + k, Z), f(w - k, Z), f(w, Z - k), f(w, z)] if k else [f(-w, z), f(-w, Z), f(w, Z), f(w, z)])
        C = A([col * f for f in ([.8, 1.12, 1, 1.18, 1.] if k else [.8, 1, 1.05])]); S = A(S)
        # sides look down, out and up in turn, whichever way the beam leans
        for j in range(S.shape[1] - 1):
            if (s.plain or not s.hi and t < .18) and wood and not sides and j != (S.shape[1] - 1) // 2: continue
            a, b = S[:, j], S[:, j + 1]; P = np.stack([a, b], 1).reshape(-1, 3); g = np.cross(b[0] - a[0], a[-1] - a[0]); out = (a[0] + b[0]) / 2 - (S[0].mean(0) - A([0, 0, t * .4])); fn = unit(g); i = np.arange(n - 1) * 2; F = np.concatenate([np.stack([i, i + 1, i + 3], 1), np.stack([i, i + 3, i + 2], 1)])
            if np.dot(g, out) < 0: F = F[:, ::-1]; fn = -fn
            T = TILE.get(mat, 1); wj = np.linalg.norm(b - a, axis=1).mean(); o = s.uo if j else None
            if o is None: o = s.uo = rng.random(2)
            run = np.linspace(0, L, n); s.mesh(mat, P, np.repeat(fn[None], len(P), 0), np.stack([np.tile([j * wd * .4, j * wd * .4 + wj], n), np.repeat(run, 2)], 1) / T + o, C[j], F)
    uo = None
    def lathe(s, mat, x, y, z, prof, seg, c=None, flat=False, cap=True, a0=0., sx=1., sz=1.):
        t = TILE.get(mat, 1); R = A([p[0] for p in prof], float); Y = A([p[1] for p in prof], float); K = A([s.tone(mat, p[2] if len(p) > 2 else c) for p in prof]); seg = seg if flat else (min(seg, 6) if R.max() < .2 else min(seg, 9)) if not s.hi else seg if R.max() < .2 else min(22, round(seg * 1.5)); an = a0 + np.arange(seg + 1) / seg * 2 * math.pi; S, Q = np.sin(an), np.cos(an)
        d = np.stack([np.diff(R), np.diff(Y)], 1); ln = np.linalg.norm(d, axis=1) + 1e-9; fn = np.stack([d[:, 1], -d[:, 0]], 1) / ln[:, None]; run = 0.
        for i in range(len(R) - 1):
            if ln[i] < 1e-6: continue
            n0 = fn[i] + (fn[i - 1] if i and fn[i] @ fn[i - 1] > .75 else 0); n1 = fn[i] + (fn[i + 1] if i < len(fn) - 1 and fn[i] @ fn[i + 1] > .75 else 0); cir = 2 * math.pi * max(R[i], R[i + 1]); rep = cir / t if cir < 9 * t else round(cir / t); rows = int(np.clip(math.ceil(ln[i] / (2.2 if s.hi else 5)), 1, 8))
            for w in range(rows):
                q0, q1 = w / rows, (w + 1) / rows; r0, r1 = (R[i] + (R[i + 1] - R[i]) * q for q in (q0, q1)); y0, y1 = (Y[i] + (Y[i + 1] - Y[i]) * q for q in (q0, q1)); k0, k1 = (K[i] + (K[i + 1] - K[i]) * q for q in (q0, q1)); m0, m1 = (unit(n0 * (1 - q) + n1 * q) for q in (q0, q1)); v0, v1 = (run + ln[i] * q0) / t, (run + ln[i] * q1) / t
                if flat:
                    for k in range(seg): s.patch(mat, *[[x + S[j] * r * sx, y + h, z + Q[j] * r * sz] for j, r, h in ((k, r0, y0), (k + 1, r0, y0), (k + 1, r1, y1), (k, r1, y1))], k0 / np.maximum(s.tone(mat, A([1, 1, 1.])), 1e-3), step=99, off=(k / seg * rep, v0)) if r0 > 1e-6 else s.tri(mat, [x + S[k + 1] * r1 * sx, y + y1, z + Q[k + 1] * r1 * sz], [x + S[k] * r1 * sx, y + y1, z + Q[k] * r1 * sz], [x, y + y0, z], k0)
                    continue
                P = np.concatenate([np.stack([x + S * r * sx, np.full(seg + 1, y + h), z + Q * r * sz], 1) for r, h in ((r0, y0), (r1, y1))]); N = np.concatenate([np.stack([S * m[0], np.full(seg + 1, m[1]), Q * m[0]], 1) for m in (m0, m1)]); u = np.arange(seg + 1) / seg * rep; UV = np.concatenate([np.stack([u, np.full(seg + 1, v)], 1) for v in (v0, v1)])
                i0 = np.arange(seg); i1 = i0 + seg + 1; s.mesh(mat, P, N, UV, np.repeat([k0, k1], seg + 1, 0), np.concatenate([np.stack([i0, i0 + 1, i1 + 1], 1), np.stack([i0, i1 + 1, i1], 1)]))
            run += ln[i]
        if cap and R[-1] > .01: P = np.concatenate([[[x, y + Y[-1], z]], np.stack([x + S * R[-1] * sx, np.full(seg + 1, y + Y[-1]), z + Q * R[-1] * sz], 1)]); i = np.arange(seg); s.mesh(mat, P, np.tile([0, 1., 0], (len(P), 1)), (P[:, [0, 2]] - [x, z]) / t, K[-1], np.stack([np.zeros(seg, int), i + 1, i + 2], 1))
    def ball(s, mat, x, y, z, rx, ry, rz, lo, hi, lump=.18, seg=8, rings=5):
        lo, hi = s.tone(mat, lo), s.tone(mat, hi)
        if not s.hi: seg, rings = max(5, seg - 2), max(3, rings - 1)
        if max(rx, ry, rz) < .16: seg, rings = (6, 4) if s.hi else (5, 3)
        P = []; 
        for i in range(rings + 1):
            f = 1 + (rng.random(seg) - .5) * 2 * lump * (0 < i < rings); p = i / rings * math.pi; a = np.arange(seg) / seg * 2 * math.pi + (i % 2) * math.pi / seg; P.append(np.stack([math.sin(p) * np.sin(a) * f, -math.cos(p) * f, math.sin(p) * np.cos(a) * f], 1))
        P = np.concatenate(P); F = []
        for i in range(rings):
            for k in range(seg):
                a, b, c, d = i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k
                if i: F.append([a, b, c])
                if i < rings - 1: F.append([a, c, d])
        R = A([rx, ry, rz]); t = TILE.get(mat, 1); s.mesh(mat, P * R + [x, y, z], unit(P / R), (P * R)[:, :2] / t, lo + (hi - lo) * np.clip(P[:, 1:2] * .55 + .45, 0, 1), F)
    def leaves(s, P, N, size, kind, tone, up=.35, flat=.6):
        """Sprays of leaves: one card each, turned at random, lit as if it were part of a round crown."""
        P = A(P, float); N = unit(A(N, float)); k = len(P); ox, oy = (kind % 2) * .5, .5 - (kind // 2) * .5; size = np.broadcast_to(size, k); f = unit(N * flat + rng.normal(0, .45, (k, 3))); r = unit(np.cross(f, unit(rng.normal(0, 1, (k, 3))))); q = np.cross(f, r); L = unit(N + A([0, up, 0]))
        V = np.stack([P - r * size[:, None] - q * size[:, None], P + r * size[:, None] - q * size[:, None], P + r * size[:, None] + q * size[:, None], P - r * size[:, None] + q * size[:, None]], 1) / 1.; UV = np.tile(A([[ox, oy], [ox + .5, oy], [ox + .5, oy + .5], [ox, oy + .5]]), (k, 1, 1)); i = np.arange(k)[:, None] * 4; F = np.concatenate([i + [0, 1, 2], i + [0, 2, 3]])
        s.mesh('leaf', V, np.repeat(L[:, None], 4, 1), UV, np.repeat(np.broadcast_to(tone, (k, 3))[:, None], 4, 1).reshape(-1, 3), F)

class Frame:
    def __init__(s, m, M): s.m, s.M = m, M
    def __enter__(s): s.old = s.m.M; s.m.M = s.old @ s.M; return s.m
    def __exit__(s, *a): s.m.M = s.old
def move(x=0, y=0, z=0, ry=0, rx=0):
    c, q = math.cos(ry), math.sin(ry); M = np.eye(4); M[:3, :3] = A([[c, 0, q], [0, 1, 0], [-q, 0, c]]) @ A([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]]); M[:3, 3] = x, y, z; return M

# ------------------------------------------------------------------ the crafts
def window(m, x, y, w, h, z, on, sill, box, frame, shutters):
    g = 'winLit' if on else 'winDark'; stone = min(frame) > .45; fm = 'stone' if stone else 'timber'; n = max(1, round(w / .52)); rows = [(0, .60), (.60, 1)] if h > 1.45 else [(0, 1)]; pw = w / n; W1 = A([1, 1, 1.]); T = .15
    for i in range(n):
        for a, b in rows:
            u = (1, 0) if rng.random() < .5 else (0, 1); X = x - w / 2 + pw * i; m.mesh(g, [[X, y + h * a, z], [X + pw, y + h * a, z], [X + pw, y + h * b, z], [X, y + h * b, z]], np.tile([0, 0, 1.], (4, 1)), [[u[0], 0], [u[1], 0], [u[1], (b - a) * h / .85], [u[0], (b - a) * h / .85]], W1, [[0, 1, 2], [0, 2, 3]])
    for i in () if m.plain else range(1, n): X = x - w / 2 + pw * i; m.beam(fm, X, y, X, y + h, .07 if not stone else .1, .085, A(frame) * .95, z)
    for a, b in rows[1:]: m.beam(fm, x - w / 2, y + h * a, x + w / 2, y + h * a, .075 if not stone else .11, .10, frame, z)
    for s in (-1, 1): m.beam(fm, x + s * (w / 2 + .03), y - .02, x + s * (w / 2 + .03), y + h, .13, T, frame, z - .03)
    m.beam(fm, x - w / 2 - .13, y + h + .04, x + w / 2 + .13, y + h + .04, .16, T + .03, frame, z - .03)
    if m.hi and not m.plain: m.box(fm, x, y + h + .115, z + .10, w + .42, .055, .22, A(frame) * 1.05, skip='', turn=True)
    if sill: m.box(fm, x, y - .13, .11 + z * .5, w + .40, .12, .26, frame, skip='b', turn=True)
    if shutters is not None:
        sw = min(.55, w * .42)
        for s in (-1, 1):
            with m.at(move(x + s * (w / 2 + .11), y, z + .02, s * -.16)):
                cx = s * sw / 2; m.box('planks', cx, 0, .03, sw, h, .045, shutters, skip='')
                for k in (.14, .78): m.box('planks', cx, h * k, .065, sw * .94, .10, .03, A(shutters) * .8, skip='b', turn=True); m.box('flat', cx - s * sw * .1, h * k + .035, .085, sw * .8, .03, .012, IRON, skip='b')
    if box:
        m.box('planks', x, y - .40, .30 + z, w + .1, .26, .26, hx('#8a6239'), skip='b', turn=True); k = 7 if m.hi else 4; xs = np.linspace(x - w * .45, x + w * .45, k); P = np.stack([xs, np.full(k, y - .04) + rng.random(k) * .06, np.full(k, .33 + z)], 1); m.leaves(P, np.tile([0, .5, 1.], (k, 1)), .17, 0, hx('#b8c89a'))
        fl = [hx(c) for c in ('#c8463c', '#e8b23c', '#efe6e2', '#b8578c')][rng.integers(0, 4)]
        for p in np.repeat(xs, 2 if m.hi else 1): m.ball('flat', p + rng.normal(0, .07), y + .04 + rng.random() * .15, .43 + z + rng.random() * .08, .06, .05, .06, fl * .6, fl, .2, 5, 3)

def door(m, x, w, h, c, frame, arch, stone, steps, z):
    fm = 'stone' if stone else 'timber'; fc = hx('#efe6d4') if stone else frame; t = .34 if stone else .2; y = steps * .17; R = w / 2
    for i in range(steps): m.box('stone', x, 0, .35 + (steps - 1 - i) * .32, w + 1.2 + (steps - i) * .4, (i + 1) * .17, .7, hx('#e0d6c2'), skip='bd', bevel=.03)
    n = max(3, round(w / .2)); bw = w / n
    for i in range(n):   # boards, each with its own colour
        X = x - w / 2 + bw * (i + .5); top = h + (math.sqrt(max(0, R * R - (X - x) ** 2)) * .9 if arch else 0); m.box('planks', X, y, z + .012 * (i % 2) - .02, bw * .985, top, .05, A(c) * (1.25 + rng.normal(0, .12)), skip='bdlr' if not m.hi else 'bd')
    if arch:
        k = 9 if m.hi else 6
        for i in range(k):
            a, b = i / k * math.pi, (i + 1) / k * math.pi; q = lambda g: (x + math.cos(g) * (R + t / 2), y + h + math.sin(g) * (R + t / 2) * .9); p0, p1 = q(a + .012), q(b - .012); m.beam(fm, *p0, *p1, t, .17 + .03 * (i == k // 2), A(fc) * (1 + rng.normal(0, .04)))
    else: m.beam(fm, x - w / 2 - t, y + h + t / 2, x + w / 2 + t, y + h + t / 2, t, .22, fc)
    for s in (-1, 1):
        X = x + s * (w / 2 + t / 2)
        if stone:
            k = max(3, round((y + h) / .42)); hh = (y + h) / k
            for i in range(k): m.box('stone', X + s * .05 * (i % 2), i * hh, .06, t + .1 * (i % 2), hh - .012, .22, A(fc) * (1 + rng.normal(0, .05)), skip='bd', bevel=.02)
        else: m.beam(fm, X, 0, X, y + h, t, .18, fc)
    for k in (.18, .74): m.box('flat', x, y + h * k, z + .045, w * .92, .07, .02, IRON, skip='bd' if m.hi else 'bdlrt'); [m.ball('flat', x + u * w, y + h * k + .035, z + .068, .02, .02, .012, IRON, IRON * 1.8, 0, 5, 3) for u in ((-.4, -.2, 0, .2, .4) if m.hi else ())]
    if w > 1.7: m.box('flat', x, y, z + .035, .03, h, .02, DARK, skip='bd')
    hx_ = x + (w * .3 if w <= 1.7 else .16); m.ball('flat', hx_, y + h * .5, z + .07, .05, .05, .03, IRON, hx('#6b5a44'), 0, 7, 4)

def ridge(m, mat, a, b, c, r=.13):
    """Half-round tiles from a to b along a ridge or hip."""
    a, b = A(a, float), A(b, float); L = np.linalg.norm(b - a); e = (b - a) / L; side = unit(np.cross(e, [0, 1, 0])); up = np.cross(side, e); n = max(1, round(L / .42)) if m.hi and mat == 'roof' else max(1, round(L / 2.)); an = np.linspace(-.25, math.pi + .25, 6 if m.hi else 4); t = TILE.get(mat, 1)
    for i in range(n):
        P, N = [], []; k = m.tone(mat, c) * (1 + rng.normal(0, .1))
        for q, f in ((i / n, 1.12), ((i + 1.03) / n, .96)):
            o = a + e * L * min(q, 1); P += [o + (side * math.cos(g) + up * math.sin(g)) * r * f - up * .05 for g in an]; N += [side * math.cos(g) + up * math.sin(g) for g in an]
        j = np.arange(len(an) - 1); w = len(an); F = np.concatenate([np.stack([j, j + 1, j + w + 1], 1), np.stack([j, j + w + 1, j + w], 1)]); P = A(P); fn = np.cross(P[1] - P[0], P[w] - P[0]); F = F if np.dot(fn, N[0]) > 0 else F[:, ::-1]
        o = rng.random(2); m.mesh(mat, P, N, np.concatenate([np.stack([np.arange(w) / (w - 1) * .18 / t * 2 + .01, np.full(w, v)], 1) for v in (.02, .13 / t * 3)]) + (A([rng.integers(0, 18) / 18, rng.integers(0, 22) / 22]) if mat == 'roof' else o), k, F)

def gable(m, w, d, y, h, mat, c, over, eave, sag, barge, thick):
    L = w / 2 + over; k = h / (d / 2); D = d / 2 + eave; ye = y - eave * k; c = A(c); thick = .42 if mat == 'thatch' else max(thick, .15); nl = int(np.clip(math.ceil(2 * L / (1.0 if m.hi else 2.4)), 1, 16)); nd = int(np.clip(math.ceil(D / 1.1), 1, 7)) if m.hi else 2; T = TILE[mat]; SL = math.hypot(D, y + h - ye); wav = rng.normal(0, .022 if mat in ('roof', 'thatch') and m.hi else 0, (2, nl + 1, nd + 1)); wav[:, :, [0, -1]] *= .4; lift = thick * .9
    def pt(u, v, side): s = -sag * (1 - (2 * u - 1) ** 2); return A([-L + 2 * L * u, lift + ye + (y + h - ye) * v + s * (.6 + .4 * v), side * D * (1 - v)])
    for q, side in enumerate((1, -1)):
        nn = unit(A([0, D, side * (y + h - ye)])); P = A([[pt(i / nl, j / nd, side) + nn * wav[q, i, j] for j in range(nd + 1)] for i in range(nl + 1)]); gu = np.gradient(P, axis=0) if nl else 0; gv = np.gradient(P, axis=1); N = unit(np.cross(gu, gv)); N = N * np.sign(N @ nn)[..., None]
        u0 = rng.integers(0, 18) / 18 if mat == 'roof' else rng.random(); v0 = rng.integers(0, 22) / 22 if mat == 'roof' else 0; UV = A([[[i / nl * 2 * L / T * side + u0, j / nd * SL / T + v0] for j in range(nd + 1)] for i in range(nl + 1)]); F = []
        for i in range(nl):
            for j in range(nd): a = i * (nd + 1) + j; f = [[a, a + nd + 1, a + nd + 2], [a, a + nd + 2, a + 1]]; F += f if side > 0 else [g[::-1] for g in f]
        m.mesh(mat, P, N, UV, m.tone(mat, c) * 1.05, F); low = -nn * thick
        for i in range(nl):   # underside and the edge at the eaves
            a, b, e, f = P[i, 0], P[i + 1, 0], P[i + 1, -1], P[i, -1]; g = (a + low, b + low, b, a) if side > 0 else (b + low, a + low, a, b); m.patch(mat, *g, c * .62, step=9, N=[0, -.2, side])
            if i % 2 == 0 or nl < 3: j = min(i + 2, nl) if nl >= 3 else i + 1; b2, e2 = P[j, 0], P[j, -1]; g = (f, e2, b2, a) if side > 0 else (e2, f, a, b2); m.patch('planks', *[p + low * 1.02 for p in g], hx('#5d4a38'), step=9, N=-nn)
        if m.hi and mat == 'roof' and L > 1.6:   # the last row of tiles, one by one
            cnt = round(2 * L / .2); e = unit(A([0, y + h - ye, -side * D])); col = m.tone(mat, c)
            for i in range(cnt):
                x0, x1 = -L + 2 * L * (i + .03) / cnt, -L + 2 * L * (i + .97) / cnt; b = pt((i + .5) / cnt, 0, side); b[0] = 0; o = rng.normal(0, .012); r = nn * (.022 + rng.normal(0, .006)); A0, B0 = (b + A([x, 0, 0]) - e * (.055 + o) + r for x in (x0, x1)); C0, D0 = (b + A([x, 0, 0]) + e * .13 + r * .4 for x in (x1, x0)); dn = -nn * .035; k = col * (1 + rng.normal(0, .13)); uu = A([rng.integers(0, 18) / 18, rng.integers(0, 22) / 22]); P4 = [A0, B0, C0, D0]
                f = [[0, 1, 2], [0, 2, 3]]; f = f if side > 0 else [g[::-1] for g in f]; m.mesh(mat, P4, np.tile(nn, (4, 1)), A([[.1, .3], [.9, .3], [.9, .95], [.1, .95]]) * [1 / 18, 1 / 22] + uu, k, f); g = [A0 + dn, B0 + dn, B0, A0]; m.mesh(mat, g, np.tile([0, -.3, side], (4, 1)), A([[.1, .3], [.9, .3], [.9, .5], [.1, .5]]) * [1 / 18, 1 / 22] + uu, k * .6, f)
    for i in range(nl): a, b = pt(i / nl, 1, 1), pt((i + 1) / nl, 1, 1); ridge(m, mat, a, b, c, .30 if mat == 'thatch' else .13 if mat == 'roof' else .09)
    for s in (-1, 1):
        with m.at(move(s * L, 0, 0, s * math.pi / 2)):
            bw = .28; q = lift - .15
            for g in (-1, 1):
                m.beam('timber', g * D, ye + q, 0, y + h + q, bw, .075, barge, -.03, sides=True)
                if mat != 'timber': p = [A([g * D, ye + lift - thick * 1.6, -.02]), A([0, y + h + lift - thick * 1.6, -.02]), A([0, y + h + lift + .01, -.02]), A([g * D, ye + lift + .01, -.02])]; p = p if g < 0 else [p[1], p[0], p[3], p[2]]; m.patch(mat, *p, c * .7, step=4, N=[0, 0, 1])
            if h > 1.8: m.lathe('timber', 0, y + h + q - .55, .02, [[.05, 0], [.09, .12], [.06, .3], [.075, .9], [.03, 1.15], [.01, 1.3]], 7, barge)   # finial

def hip(m, w, d, y, h, mat, c, eave):
    X, Z = w / 2 + eave, d / 2 + eave; rx, rz = max(0, w / 2 - d / 2), max(0, d / 2 - w / 2); t = y + h; E = y - .02; a, b, cc, dd = A([-X, E, Z]), A([X, E, Z]), A([X, E, -Z]), A([-X, E, -Z]); f, g = (A([0, t, rz]), A([0, t, -rz])) if rz else (A([rx, t, 0]), A([-rx, t, 0])); C = A(c); S = 1.2
    def face(p, q, r, s): m.patch(mat, p, q, r, s, C, step=S, off=(0, 0))
    if rz: face(a, b, f, f + 1e-9); face(b, cc, g, f); face(cc, dd, g, g + 1e-9); face(dd, a, f, g)
    else: face(a, b, f, g); face(b, cc, f, f + 1e-9); face(cc, dd, g, f); face(dd, a, g, g + 1e-9)
    if np.linalg.norm(f - g) > .1: ridge(m, mat, f, g, C, .13)
    for p, q in ((a, g if not rz else f), (b, f), (cc, f if not rz else g), (dd, g)): ridge(m, mat, p, q, C, .12)
    m.patch('planks', dd, cc, b, a, hx('#5d4a38'), step=4)
    for p, q in ((a, b), (b, cc), (cc, dd), (dd, a)): dn = A([0, -.14, 0]); m.patch(mat, p + dn, q + dn, q, p, C * .6, step=2)

def chimney(m, x, z, y, h, w, d, c, pots, mat):
    c = A(c); n = max(1, pots); base = h * .42 if h > 1.6 and mat == 'brick' else h; m.box(mat, x, y, z, w, base, d, c, bevel=.0)
    if base == h: tops = [(x, z + (i - (n - 1) / 2) * .42) for i in range(n)]
    else:
        m.box(mat, x, y + base - .05, z, w + .1, .13, d + .1, c, skip='', bevel=.02); r = min(.27, d / n * .52, w * .42); tops = [(x, z + (i - (n - 1) / 2) * r * 2.12) for i in range(n)]; q = y + base + .08; H = h - base - .08
        for X, Z in tops: m.lathe(mat, X, q, Z, [[r * 1.12, 0, c], [r * 1.12, .14, c], [r * .92, .24, c], [r * .92, H - .46, c], [r * 1.05, H - .38, c], [r * 1.05, H - .28, c], [r * 1.2, H - .2, c], [r * 1.2, H - .06, c], [r * 1.02, H, c]], 8, flat=True, a0=math.pi / 8)
    if base == h: m.box(mat, x, y + h - .42, z, w + .16, .14, d + .16, c * .95, skip='', bevel=.02); m.box(mat, x, y + h - .1, z, w + .22, .16, d + .22, c, skip='', bevel=.02)
    for X, Z in tops: m.lathe('flat', X, y + h, Z, [[.13, 0, hx('#8c4a34')], [.105, .3, hx('#a05a40')], [.13, .36, hx('#a05a40')], [.10, .37, DARK], [.09, .30, DARK]], 8, cap=False); m.lathe('flat', X, y + h + .3, Z, [[.095, 0, DARK], [.001, .001, DARK]], 8, cap=False)

def ivy(m, x, y, w, h):
    n = int(w * h * (15 if m.hi else 7)); t = rng.random(n) ** 1.15; P = np.stack([x + (rng.random(n) - .5) * w * (1.15 - t * .6), y + t * h, .04 + rng.random(n) * .16], 1); m.leaves(P, np.tile([0, .15, 1.], (n, 1)) + rng.normal(0, .3, (n, 3)), .20 + rng.random(n) * .08 if m.hi else .3, 2, (.55 + rng.random((n, 1)) * .45) * hx('#eef0dc'), flat=1.3)

def bush(m, x, y, z, rx, ry, rz):
    """A clipped or loose green ball: dark inside, leaves outside."""
    m.ball('flat', x, y, z, rx * .86, ry * .86, rz * .86, hx('#1f2c14'), hx('#34481f'), .05, 9, 6); n = int((rx * ry + ry * rz) * (75 if m.hi else 52)) + 14; a = rng.random(n) * 2 * math.pi; q = rng.random(n) * 2 - 1; r = np.sqrt(1 - q * q); N = np.stack([r * np.cos(a), q, r * np.sin(a)], 1); m.leaves(A([x, y, z]) + N * [rx, ry, rz] * .95, N, .17 if m.hi else .24, 1, (.62 + .38 * (N[:, 1:2] * .5 + .5)) * hx('#dce8c8'), flat=1.2)

def tree(m, kind):
    R = np.random.default_rng(300 + kind); bark = hx('#8c7a66') if kind != 2 else hx('#7a6250'); tall, lumps = [(3.0, [(0, 4.9, 0, 1.9), (1.45, 4.1, .6, 1.35), (-1.35, 4.2, -.5, 1.4), (.3, 4, -1.45, 1.3), (-.4, 3.9, 1.4, 1.3), (.4, 6.2, .2, 1.3), (-.9, 5.6, .7, 1.1), (1., 5.5, -.7, 1.1)]), (2.3, [(0, 3.7, 0, 1.35), (.95, 3.1, .5, 1.), (-.95, 3.2, .3, 1.05), (0, 3.1, -1., 1.), (.2, 4.5, .1, .85)]), (1.7, [(0, 1.7, 0, .72), (.05, 2.7, 0, .86), (0, 3.7, .05, .82), (0, 4.7, 0, .68), (0, 5.6, 0, .5), (0, 6.4, 0, .3)])][kind]
    r0 = [.30, .2, .16][kind]; seg = 9 if m.hi else 6
    def limb(a, b, ra, rb, bend=0.):
        a, b = A(a, float), A(b, float); n = 4 if m.hi else 2; e = unit(b - a); s1 = unit(np.cross(e, [.3, .1, 1])); s2 = np.cross(e, s1); an = np.arange(seg + 1) / seg * 2 * math.pi; P, N, U = [], [], []; L = np.linalg.norm(b - a)
        for i in range(n + 1): t = i / n; o = a + (b - a) * t + s1 * bend * math.sin(t * math.pi); r = ra + (rb - ra) * t; q = np.cos(an)[:, None] * s1 + np.sin(an)[:, None] * s2; P.append(o + q * r * (1 + .12 * np.cos(an * 3 + kind)[:, None] * (1 - t))); N.append(q); U.append(np.stack([an / 6.283 * ra * 6.283 / 1.6, np.full(seg + 1, t * L / 1.6)], 1))
        F = [];
        for i in range(n):
            for k in range(seg): p = i * (seg + 1) + k; F += [[p, p + 1, p + seg + 2], [p, p + seg + 2, p + seg + 1]]
        P = np.concatenate(P); g = np.cross(P[1] - P[0], P[seg + 1] - P[0]); F = A(F) if g @ (P[0] - a) > 0 else A(F)[:, ::-1]; m.mesh('timber', P, np.concatenate(N), np.concatenate(U), m.tone('timber', bark), F)
    limb((0, -.05, 0), (.06, .55, .02), r0 * 1.65, r0 * 1.05); limb((.06, .5, .02), (0, tall, 0), r0 * 1.05, r0 * .62, .06)
    if kind != 2:
        for x, y, z, s in lumps: limb((0, tall * (.72 + .25 * R.random()), 0), (x * .8, y - .1, z * .8), r0 * .48, .035, R.normal(0, .12))
    else: limb((0, tall * .9, 0), (0, 5.6, 0), r0 * .6, .03)
    mid = A([0, np.mean([l[1] for l in lumps]), 0]); dens = [30, 34, 62][kind] * (1 if m.hi else .5); size = [.52, .40, .30][kind] * (1 if m.hi else 1.35); top = max(l[1] + l[3] for l in lumps); low = min(l[1] - l[3] for l in lumps)
    for x, y, z, s in lumps:
        n = int(dens * s * s) + 8; a = R.random(n) * 6.283; q = R.random(n) * 1.9 - .9; r = np.sqrt(np.clip(1 - q * q, 0, 1)); N = np.stack([r * np.cos(a), q, r * np.sin(a)], 1); rad = R.uniform(.62, 1.02, (n, 1)); P = A([x, y, z]) + N * rad * [s, s * (1.05 if kind == 2 else .86), s]
        keep = np.ones(n, bool)
        for X, Y, Z, S in lumps:
            if (X, Y, Z) != (x, y, z): keep &= np.linalg.norm((P - [X, Y, Z]) / [S, S * .86, S], axis=1) > .55
        P, N, rad = P[keep], N[keep], rad[keep]; G = unit(unit(P - mid) + N * .8); f = (.42 + .58 * ((P[:, 1:2] - low) / (top - low))) * (.55 + .45 * (rad - .62) / .4) * R.uniform(.85, 1.15, (len(P), 1)); m.leaves(P, G, size, [0, 1, 3][kind], f * [hx('#f2f4dc'), hx('#fbf6d8'), hx('#e4ecd8')][kind] * 1.15, up=.45, flat=.5)

def gothic(m, a, b, c, d):
    """Mouldings round a church window: shafts, and a pointed arch in two orders."""
    a, b, d = A(a), A(b), A(d); w = np.linalg.norm(b - a); h = np.linalg.norm(d - a); X0, y0, z = a[0], a[1], a[2] + .0; cx = X0 + w / 2; H = min(h * .55, w * .87); sp = h - H; st = hx('#efe6d4'); n = 6 if m.hi else 3; k = min(.34, w * .12)
    if abs(b[1] - a[1]) > 1e-3 or abs(b[2] - a[2]) > 1e-3: return
    for s in (-1, 1):
        X = cx + s * (w / 2 + k * .3); m.beam('stone', X, y0, X, y0 + sp, k, .24, st, z - .06); r = (w * w / 4 + H * H) / w; ox = cx + s * (w / 2 - r); t1 = math.asin(min(1, H / r))
        for i in range(n): p = [(ox + s * math.cos(t1 * q / n) * (r + k * .3), y0 + sp + math.sin(t1 * q / n) * (r + k * .3)) for q in (i, i + 1)]; m.beam('stone', *p[0], *p[1], k, .24, A(st) * (1 + rng.normal(0, .03)), z - .06)

def run(m, ops):
    for op, M, o in ops:
        M = A(M).reshape(4, 4).T; m.plain = bool(o.pop('plain', False)) if isinstance(o, dict) else False
        with m.at(M):
            if not m.hi and op in ('blob', 'lathe') and max(o.get('rx', 0), max((q[0] for q in o.get('prof', [])), default=0)) < .075 and o['mat'] == 'flat' and rng.random() < .5: continue   # half of the smallest things are left out for phones
            if op == 'panel': X, y, w, h = o['x'], o['y'], o['w'], o['h']; m.patch(o['mat'], [X - w / 2, y, 0], [X + w / 2, y, 0], [X + w / 2, y + h, 0], [X - w / 2, y + h, 0], o['c'], step=1.0)
            elif op == 'quad':
                p, mat = o['p'], o['mat']
                if mat == 'gothic': gothic(m, *p)
                avg = (A(o['cb']) + A(o['ct'])) / 2; k = .45 if mat not in ('flag', 'sign', 'glow', 'cloth') else 1; m.patch(mat, *p, avg + (A(o['cb']) - avg) * k, avg + (A(o['ct']) - avg) * k, uv=o['uv'], step=1.6 if mat not in ('gothic', 'flag', 'sign', 'winLit', 'winDark', 'glow') else 999)
            elif op == 'tri': m.tri(o['mat'], *o['p'], (A(o['cb']) + o['ct']) / 2, o['ct'])
            elif op == 'box': m.box(o['mat'], o['x'], o['y'], o['z'], o['w'], o['h'], o['d'], o['c'], o['skip'], o['turn'], o['top'])
            elif op == 'beam': m.beam(o['mat'], o['x0'], o['y0'], o['x1'], o['y1'], o['wd'], o['t'], o['c'], o['z'])
            elif op == 'lathe':
                c = o['prof'][0][2]; m.lathe(o['mat'], o['x'], o['y'], o['z'], o['prof'], o['seg'], flat=o['flat'], cap=o['cap'], a0=o['a0'], sx=o['sx'], sz=o['sz'])
            elif op == 'blob':
                hi = o['hi']
                if o['mat'] == 'flat' and hi[1] > hi[0] * 1.12 and hi[1] > hi[2] * 1.8 and o['rx'] > .3: bush(m, o['x'], o['y'], o['z'], o['rx'], o['ry'], o['rz'])
                else: m.ball(o['mat'], o['x'], o['y'], o['z'], o['rx'], o['ry'], o['rz'], o['lo'], o['hi'], o['lump'], o['seg'], o['rings'])
            elif op == 'window': window(m, **{k: o[k] for k in ('x', 'y', 'w', 'h', 'z', 'on', 'sill', 'box', 'frame')}, shutters=o['shutters'] or None)
            else: {'door': door, 'gable': gable, 'hip': hip, 'chimney': chimney, 'ivy': ivy, 'tree': tree}[op](m, **o)

# ------------------------------------------------------------------ the shade
SHADED = lambda k: k not in ('leaf', 'flag', 'glow', 'sign', 'winLit', 'winDark', 'gothic')
def shade(m, name, water=False):
    """How much of the sky each corner sees (Cycles), with the street underneath."""
    keys = [k for k in m.parts if SHADED(k)]; thin = [k for k in keys if k != 'beam']; full = sky(m, keys, name, water) if keys else {}
    return {**full, **(sky(m, thin, name, water) if 'beam' in keys and thin else {})}   # the thin beams on a wall do not put the whole wall in the shade
def sky(m, keys, name, water=False):
    V, F, off, n = [], [], {}, 0
    for k in keys: q = m.parts[k]; v = np.concatenate(q[0]); off[k] = (n, len(v)); V.append(v); F.append(np.concatenate(q[4]) + n); n += len(v)
    V = np.concatenate(V); F = np.concatenate(F); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 40; S.world = bpy.data.worlds.new('w'); S.world.light_settings.distance = 3.2
    def make(nm, v, f): me = bpy.data.meshes.new(nm); me.from_pydata(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1).tolist(), [], f.tolist()); o = bpy.data.objects.new(nm, me); S.collection.objects.link(o); return o
    ob = make('town', V, F); lo, hi = V.min(0) - 6, V.max(0) + 6; g = -7 if water else -.03; make('street', A([[lo[0], g, hi[2]], [hi[0], g, hi[2]], [hi[0], g, lo[2]], [lo[0], g, lo[2]]]), A([[0, 1, 2], [0, 2, 3]])); me = ob.data; at = me.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = at
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); c = np.empty(len(me.loops) * 4, np.float32); at.data.foreach_get('color', c); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); assert len(vi) == F.size, f'{name}: Blender dropped faces'
    a = np.bincount(vi, c.reshape(-1, 4)[:, 0], n) / np.maximum(np.bincount(vi, minlength=n), 1); return {k: a[o:o + l] for k, (o, l) in off.items()}

def wear(k, P, N, ao, C, water=False):
    """Shade, and what the weather leaves: splashed mud at the foot, soot in the corners, uneven bleaching."""
    a = np.clip(ao, 0, 1)[:, None]; C = C * (.26 + .74 * a)
    if k in ('plaster', 'brick', 'stone', 'timber', 'beam', 'planks', 'lime'):
        y = P[:, 1:2]; w = np.sin(P[:, :1] * 1.7 + P[:, 2:] * 2.1) * .5 + np.sin(P[:, :1] * 4.3 - P[:, 2:] * 3.7 + 1.3) * .5; mud = (np.clip((-1.9 + .25 * w - y) / .8, 0, 1) * .8 if water else np.clip(1 - y / (.75 + .3 * w), 0, 1) * (np.abs(N[:, 1:2]) < .6) * .5); C = C * (1 - mud) + C * hx('#7d8a55' if water else '#a08a6a') * 1.1 * mud;   # in water: weed below high tide
        C = C * (1 + .05 * w)
    return C

def pack(models, path):
    head, blobs, pos = {}, [], 0
    def put(a):
        nonlocal pos; b = a.tobytes(); b += b'\0' * (-len(b) % 4); blobs.append(b); pos += len(b); return pos - len(b)
    tot = 0
    for name, (m, meta, ao, water) in models.items():
        parts = []
        for k, q in m.parts.items():
            P, N, UV, C = (np.concatenate(q[i]) for i in range(4)); F = np.concatenate(q[4]); C = wear(k, P, N, ao[k], C, water) if k in ao else C
            key = np.concatenate([np.round(P * 400), np.round(N * 60), np.round(UV * 512), np.round(np.sqrt(np.clip(C, 0, 1.6) / 1.6) * 255)], 1).astype(int); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); order = np.argsort(ix); rank = np.empty_like(order); rank[order] = np.arange(len(order)); F = rank[inv.ravel()][F]; key = key[ix[order]]
            F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; UVq = key[:, 6:8]; UVq = UVq - (np.floor(UVq.min(0) / 512) * 512).astype(int); assert np.abs(key[:, :3]).max() < 32767 and UVq.max() < 32767, f'{name} {k} is too large to pack'
            wide = len(key) > 65535; tot += len(F)
            parts.append(dict(mat=k, n=len(key), f=len(F), wide=wide, p=put(key[:, :3].T.astype('<i2')), m=put(np.round(unit(N[ix[order]]) * 127).T.astype('i1')), u=put(UVq.T.astype('<i2')), c=put(key[:, 8:11].T.astype('u1')), i=put(F.astype('<u4' if wide else '<u2'))))
        head[name] = {**meta, 'parts': parts}
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); raw = b'TOWN' + struct.pack('<I', len(j)) + j + b''.join(blobs)
    with open(path, 'wb') as f: f.write(gzip.compress(raw, 9, mtime=0))
    print(path, f'{tot} triangles, {len(raw) / 1e6:.1f} MB, packed {os.path.getsize(path) / 1e6:.2f} MB')

if __name__ == '__main__':
    src = json.load(open(SRC)); os.makedirs(f'{REPO}/art/kit', exist_ok=True); keep = tuple(filter(None, os.environ.get('KEEP', '').split(',')))
    for kit in ONLY or dict.fromkeys(d['kit'] for d in src.values()):
        for hi in (True, False):
            models = {}
            for name, d in src.items():
                if d['kit'] != kit or (keep and not name.startswith(keep)): continue
                rng = np.random.default_rng(zlib.crc32(name.encode()))   # every piece has its own dice, so a new piece does not change the others
                m = Model(hi); run(m, json.loads(json.dumps(d['ops'] if hi or 'light' not in d else d['light']))); water = d['meta'].get('water', False); models[name] = (m, d['meta'], shade(m, name, water), water); n = sum(len(f) for q in m.parts.values() for f in q[4])
                print(f'{name:14} {n:6}', {k: sum(len(f) for f in q[4]) for k, q in m.parts.items()}, flush=True)
            assert models, f'no kit called {kit}'; pack(models, f"{REPO}/art/kit/{kit}{'' if hi else '-light'}.bin")

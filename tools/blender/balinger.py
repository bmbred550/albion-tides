"""
The hull of the first ship (class `balinger`), with decks, masts, gear and crew, but without sails, yards, flags and rigging: the game
moves those itself (js/world/ship.js). The lines of the hull and the places of the masts are the same as in hullGeometry() there.
Usage: python balinger.py out.glb [work folder for the maps]
One map for all: the side and the deck are painted plank by plank, everything else takes its wood, paint, rope or iron from a strip.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
OUT = sys.argv[1]; WORK = sys.argv[2] if len(sys.argv) > 2 else None
R = np.random.default_rng(4); S = 2048
L, B, D, AFT, FORE = 10, 1.75, 1.05, .75, .3; HL = L / 2; Q1, Q2, F1 = .19, .36, .71; WATER = .15; CH = max(AFT, FORE, .6) + .02
MASTS = [(.56, 9, True), (.2, 5.6, False)]; GUNS = [.2, .78]
cl = lambda v, a, b: np.minimum(np.maximum(v, a), b)
def ss(a, b, x): t = cl((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
zAt = lambda t: HL - np.asarray(t, float) * L
plan = lambda t: np.where(np.asarray(t) < .45, mix(.70, 1, ss(0, 1, np.asarray(t) / .45)), np.sqrt(np.maximum(0, 1 - np.maximum(0, (np.asarray(t, float) - .45) / .55) ** 2.7)))
sheer = lambda t: D + .40 * D * (np.abs(np.asarray(t, float) - .52) / .5) ** 2
castle = lambda t: np.where(np.asarray(t) < Q1, AFT, np.where(np.asarray(t) < Q2, AFT * .55, np.where(np.asarray(t) > F1, FORE, 0.)))
rail = lambda t: sheer(t) + castle(t) + .04
keel = lambda t: -(.62 + .10 * B) * (1 - .85 * ss(.82, 1, t)) * (.75 + .25 * ss(0, .2, t))
hAt = lambda t, y: (y - keel(t)) / (sheer(t) - keel(t))
def half(t, y):
    u = np.maximum(0, hAt(t, y)); belly = np.where(u < .42, np.sin(np.minimum(u, .42) / .42 * np.pi / 2) ** .62, np.where(u < 1, 1 - .13 * np.maximum(0, (u - .42) / .58) ** 1.5, np.maximum(.55, .87 - .13 * (u - 1))))
    return B * plan(t) * belly * mix(1, .55 + .6 * np.minimum(u, 1.15), ss(.6, 1, t)) * mix(.35 + .65 * ss(0, .5, u), 1, ss(0, .22, t))
def rake(t, y): u = cl(hAt(t, y), 0, 1.7); return -(u - .35) * 1.4 * ss(.75, 1, t) + (u - .3) * .5 * (1 - ss(0, .14, t))
def at(t, y, sg=1, out=0.): t, y = np.broadcast_arrays(np.asarray(t, float), np.asarray(y, float)); return np.stack([(half(t, y) + out) * sg, y, zAt(t) + rake(t, y)], -1)
def deckY(t): t = float(t); c = Q1 / 2 if t < Q1 else (Q1 + Q2) / 2 if t < Q2 else .53 if t < F1 else .84; return float(sheer(c) + castle(t) - (min(.52, D * .42) if Q2 < t < F1 else .36) + (sheer(t) - sheer(c)) * .35)

# ---------------------------------------------------------------- the map
SIDE = (240, 660, 900); DECK = (904, 1264); STRIPS = ['oak', 'tar', 'pine', 'gilt', 'red', 'cream', 'iron', 'rope', 'bronze']; SY = lambda n: 1272 + STRIPS.index(n) * 56
TRANS = (0, 1784, 512, 2044); BULK = (520, 1784, 1032, 2044); GRATE = (1040, 1784, 1168, 1912); GLASS = (1176, 1784, 1304, 1912); BARREL = (1312, 1784, 1568, 1912); SW = {}
for i, n in enumerate(['skin', 'linen', 'russet', 'blue', 'green', 'hose', 'felt', 'straw', 'redcap', 'hair', 'leather', 'black', 'boatin', 'cord']): SW[n] = (1040 + (i % 8) * 64, 1920 + (i // 8) * 60, 1040 + (i % 8) * 64 + 60, 1920 + (i // 8) * 60 + 56)
col = np.zeros((S, S, 3), 'f4') + .1; hgt = np.zeros((S, S), 'f4'); rgh = np.full((S, S), .8, 'f4'); nrm = np.zeros((S, S, 3), 'f4'); nrm[..., 2] = 1
def n2(w, h, sx, sy, seed, oct=4): y, x = np.mgrid[0:h, 0:w]; return fbm(np.stack([x / sx, y / sy, np.zeros((h, w)) + .37], -1), oct, seed)
def put(x, y, c, h, r, ppx, ppy):
    H_, W_ = h.shape; s = np.s_[y:y + H_, x:x + W_]; col[s] = np.clip(c, 0, 1); hgt[s] = h; rgh[s] = np.clip(r, .15, 1); gx, gy = np.gradient(h, axis=1) * ppx, np.gradient(h, axis=0) * ppy; n = np.stack([-gx, gy, np.ones_like(h)], -1); nrm[s] = n / np.linalg.norm(n, axis=-1, keepdims=True)
def grain(w, h, seed): return .6 * n2(w, h, 150, 4.5, seed, 3) + .4 * n2(w, h, 40, 1.7, seed + 9, 2)
def planks(w, h, ppx, ppy, edges, base, spread, seed, lengths=(1.6, 2.9), seam=2.0, nails=True, wear=.5):
    """Planks lying along x between the given rows. Returns linear colour, height in metres, roughness."""
    r = np.random.default_rng(seed); c = np.zeros((h, w, 3)); H_ = np.zeros((h, w)); y, x = np.mgrid[0:h, 0:w]; g = grain(w, h, seed)
    for a, b in zip(edges[:-1], edges[1:]):
        a, b = int(a), int(b); x0 = -int(r.uniform(0, lengths[1]) * ppx)
        while x0 < w:
            x1 = x0 + int(r.uniform(*lengths) * ppx); s = np.s_[a:b, max(0, x0):min(w, x1)]
            if s[1].start < s[1].stop:
                k = mix(1 - spread, 1 + spread, r.random()); hue = r.normal(0, .035, 3); sh = r.normal(0, 25); c[s] = rgb(base) * (k + hue) * (1 + .55 * np.roll(g, int(sh) * 7, 1)[s])[..., None]; H_[s] = r.normal(0, .0022) + .0016 * np.roll(g, int(sh) * 7, 1)[s]
                ex = np.minimum(x[s] - x0, x1 - x[s]); ey = np.minimum(y[s] - a, b - 1 - y[s]); e = np.minimum(np.exp(-(ex / 1.6) ** 2) + np.exp(-(ey / seam) ** 2), 1); H_[s] -= .011 * e; c[s] *= (1 - .80 * e)[..., None]; c[s] *= (1 + .30 * np.exp(-((ey - seam * 2.2) / seam) ** 2) * wear)[..., None]
                if nails:
                    for nx in np.concatenate([[x0 + 7, x1 - 8], np.arange(x0 + .5 * ppx, x1 - .3 * ppx, .5 * ppx)]):
                        for ny in (a + (b - a) * .28, a + (b - a) * .74):
                            d = np.hypot((x[s] - nx) * ppy / ppx, y[s] - ny); m = np.exp(-(d / 2.3) ** 4); H_[s] += .003 * m; c[s] *= (1 - .45 * np.exp(-((d - 2.6) / 1.3) ** 2) + .1 * m)[..., None]
            x0 = x1
    return c, H_, .78 + .10 * g
def worn(c, paint, amount, w, h, seed, H_=None):
    m = smooth(amount - .12, amount + .10, .5 + .8 * n2(w, h, 60, 14, seed, 5)) ; return mix(c, paint * (1 + .20 * n2(w, h, 30, 30, seed + 3, 4))[..., None], m[..., None]), m

def paint_side():
    w, h = S, SIDE[2]; t = (np.arange(w) + .5) / w; rows = np.arange(h); a, b = SIDE[0], SIDE[1]; ppx, ppy = 205, 380
    edges = np.concatenate([np.linspace(0, a, 6), np.linspace(a, b, 11)[1:], np.linspace(b, h, 7)[1:]]).astype(int); c, H_, r = planks(w, h, ppx, ppy, edges, '#80603f', .24, 1)
    y, x = np.mgrid[0:h, 0:w]; f = (y - a) / (b - a); low = n2(w, h, 220, 60, 5, 5); run = n2(w, h, 7, 160, 6, 4)
    # tar on the side, thicker towards the water, washed off in runs
    c = mix(c, c * .30 + rgb('#1a120c') * .4, (np.clip(ss(.35, 1.0, f) * (.72 + .7 * low) + .12 * run, 0, .92) * (f > 0))[..., None])
    # below the water: tallow and sulphur, stained, with weed at the line
    c, m = (lambda q: (np.where((f > 1)[..., None], q[0], c), q[1]))(worn(c, rgb('#b9ad8c'), .28, w, h, 12)); weed = bump(f, 1.02, .10) * (.55 + .8 * low); c = mix(c, rgb('#37452a') * .8, np.clip(weed, 0, .8)[..., None]); c *= mix(1, .55, bump(f, .97, .05))[..., None]
    # the painted strake under the rail: red, a cream zigzag, two gilt mouldings
    s0, s1 = .015, .20; band = (f > s0) & (f < s1); q, m = worn(c, rgb('#8f2b1f'), .24, w, h, 21); zig = np.abs(((x / 34) % 1) - .5) * 2; v = (f - s0) / (s1 - s0); z = np.exp(-((v - .28 - .44 * zig) / .085) ** 4); q = mix(q, rgb('#d9c79a'), (z * m * .9)[..., None]); c = np.where(band[..., None], q, c)
    # the castles: red panels between timbers, a row of little arches above
    u = (x / 41) % 1; k = y / a; post = np.exp(-((np.abs(u - .5) - .5) / .085) ** 4); q, m = worn(c, rgb('#8a2a1f'), .22, w, h, 31); arch = (np.hypot((u - .5) * 1.0, np.minimum(0, k - .50) * 2.6) < .31) & (k < .82) & (k > .3); rim = (np.hypot((u - .5) * 1.0, np.minimum(0, k - .50) * 2.6) < .40) & (k < .84) & ~arch
    q = np.where(rim[..., None], mix(q, rgb('#d3bf90') * (1 + .3 * low)[..., None], (m * .92)[..., None]), q); q = np.where(arch[..., None], q * .62, q); q = mix(q, rgb('#a87f36'), (post * (k > .22) * (k < .9) * m * .8)[..., None]); c = np.where((f < 0)[..., None], q, c); H_ = np.where(f < 0, H_ * .5 + .012 * post - .014 * arch + .004 * rim, H_)
    for yy, ww in ((a * .10, 9), (a * .20, 5), (a * .93, 8), (a + (b - a) * .012, 6), (a + (b - a) * .205, 6)):
        e = np.exp(-((y - yy) / ww) ** 4); e *= 1; c = mix(c, rgb('#b48a3a') * (1 + .4 * low)[..., None] * (.75 + .35 * np.cos((y - yy) / ww * 1.4))[..., None], (e * (.72 + .3 * (low > -.18)))[..., None]); H_ = H_ * (1 - e) + e * .02 * np.sqrt(np.clip(1 - ((y - yy) / (ww * 1.25)) ** 2, 0, 1)); r = mix(r, .45, e)
    # gun ports, rust and dirt running down, salt
    for g in GUNS:
        gx, gy = g * w, a + (b - a) * .49; o = (np.abs(x - gx) < 21) & (np.abs(y - gy) < 40); fr = (np.abs(x - gx) < 27) & (np.abs(y - gy) < 50) & ~o; c = np.where(o[..., None], rgb('#0a0705'), c); c = np.where(fr[..., None], rgb('#4a3322') * (1 + .5 * run)[..., None], c); H_ = np.where(o, -.05, np.where(fr, .014, H_)); d = np.exp(-((x - gx) / 24) ** 4) * (y > gy + 50) * np.exp(-(y - gy - 50) / 80); c *= (1 - .5 * d * (.7 + run))[..., None]
    for _ in range(70): gx, gy, ll = R.uniform(0, w), a + (b - a) * R.uniform(.18, .85), R.uniform(30, 130); d = np.exp(-((x[:, :] - gx) / R.uniform(1.5, 5)) ** 2) * (y > gy) * np.exp(-(y - gy) / ll); c = mix(c, rgb(R.choice(['#1c120b', '#1c120b', '#5a2f16', '#8c8472'])), (d * R.uniform(.15, .5))[..., None])
    c *= (1 + .22 * low + .10 * run)[..., None]; put(0, 0, c, H_, r + .1 * ss(.6, 1, f) * -1, ppx, ppy)
def paint_deck():
    w, h = S, DECK[1] - DECK[0]; e = np.linspace(0, h, 14).astype(int); c, H_, r = planks(w, h, 205, 205, e, '#b59a72', .13, 2, (2, 3.6), 1.5); y, x = np.mgrid[0:h, 0:w]; c = mix(c, rgb('#8d867a') * .85, (np.clip(.45 + .7 * n2(w, h, 160, 90, 44, 5), 0, 1) * .55)[..., None]); c *= (1 - .45 * ss(.55, 1.0, y / h) - .22 * np.clip(n2(w, h, 70, 40, 45, 4), 0, 1))[..., None]; put(0, DECK[0], c, H_, r, 205, 205)
def paint_strips():
    for n in STRIPS:
        w, h = S, 52; y, x = np.mgrid[0:h, 0:w]; v = (y + .5) / h * 2 - 1; edge = np.clip((np.abs(v) - .74) / .26, 0, 1); g = grain(w, h, 60 + STRIPS.index(n)); low = n2(w, h, 120, 40, 70 + STRIPS.index(n), 4); H_ = -.016 * edge ** 2 + .0028 * g; r = .78 + .1 * g
        base = {'oak': '#735235', 'tar': '#2a1e15', 'pine': '#96683e', 'gilt': '#a97f35', 'red': '#8a2a1f', 'cream': '#cdb988', 'iron': '#2c2d2e', 'rope': '#9a8159', 'bronze': '#77613a'}[n]; c = rgb(base) * (1 + .5 * g + .25 * low)[..., None]
        if n in ('oak', 'tar', 'pine'): cr = np.exp(-((v - .25 * n2(w, h, 200, 400, 5)) / .03) ** 2) * (n2(w, h, 60, 400, 9) > .12); c *= (1 - .6 * cr)[..., None]; H_ -= .005 * cr
        if n in ('gilt', 'red', 'cream'): c = mix(rgb('#5f4329') * (1 + .5 * g)[..., None], c, (smooth(.16, .34, .55 + .8 * n2(w, h, 30, 16, 33) - .32 * edge))[..., None])
        if n == 'gilt': r = .46 + .2 * low; H_ += .006 * np.cos(v * np.pi * 2)
        if n in ('iron', 'bronze'): r = .5 + .2 * low; H_ = .003 * low; c = mix(c, rgb('#5a3018') if n == 'iron' else rgb('#3d5a48'), (np.clip(low, 0, 1) * .7)[..., None])
        else: c *= (1 + .55 * np.exp(-((np.abs(v) - .80) / .10) ** 2) - .35 * edge ** 3)[..., None]            # edges rubbed bright
        if n == 'rope': tw = ((x / 11 + v * 1.4) % 1); q = np.sin(tw * np.pi); H_ = .010 * q; c *= (.35 + .8 * q)[..., None]; r = .92
        put(0, SY(n) + 2, c, H_, r, 195, 420)
def paint_small():
    x0, y0, x1, y1 = TRANS; w, h = x1 - x0, y1 - y0; c, H_, r = planks(h, w, 215, 200, np.linspace(0, w, 13).astype(int), '#71523a', .2, 7); c, H_, r = [np.rot90(q) for q in (c, H_, r)]; c, H_, r = c[:h, :w], H_[:h, :w], r[:h, :w]; c = c.copy(); H_ = H_.copy(); y, x = np.mgrid[0:h, 0:w]; k = x / w                        # k: 0 at the keel, 1 at the taffrail; y: from the middle outwards
    c = mix(c, c * .3, (1 - ss(.30, .52, k))[..., None]); up = (k > .60).astype(float); q, m = worn(c, rgb('#8a2a1f'), .22, w, h, 90); c = np.where((up > 0)[..., None], q, c)
    loz = np.abs((k - .935) / .05) + np.abs(((y / 52) % 1) - .5) * 2.1; c = mix(c, rgb('#d3bf90'), (smooth(1.02, .92, loz) * smooth(.45, .55, loz) * up)[..., None])
    for kk in (.60, .87, .985): e = np.exp(-((k - kk) / .013) ** 4); c = mix(c, rgb('#b48a3a'), (e * .85)[..., None]); H_ = H_ * (1 - e) + .022 * e
    put(x0, y0, c, H_, r, 200, 215)
    x0, y0, x1, y1 = BULK; w, h = x1 - x0, y1 - y0; y, x = np.mgrid[0:h, 0:w]; c, H_, r = planks(h, w, 210, 210, np.linspace(0, w, 17).astype(int), '#74553a', .2, 8); c, H_, r = np.rot90(c).copy(), np.rot90(H_).copy(), np.rot90(r).copy(); q, m = worn(c, rgb('#7d2a20'), .30, w, h, 91); c = q
    dx = np.abs(x / w - .5); k = y / h; door = (dx < .10) & (k > .14); fr = (dx < .125) & (k > .09) & ~door; c = np.where(fr[..., None], rgb('#a87f36') * .8, c); H_ = np.where(fr, .02, H_); dk = np.abs(((x / 17) % 1) - .5); c = np.where(door[..., None], rgb('#4b3221') * (1 + .4 * grain(h, w, 3).T - .7 * (dk > .44))[..., None], c)
    for kk in (.32, .78): e = door & (np.abs(k - kk) < .03); c = np.where(e[..., None], rgb('#1d1d1e'), c); H_ = np.where(e, .012, H_)
    e = np.exp(-((k - .03) / .03) ** 4); c = mix(c, rgb('#a87f36'), e[..., None]); H_ += .02 * e; put(x0, y0, c, H_, r, 210, 210)
    x0, y0, x1, y1 = GRATE; y, x = np.mgrid[0:128, 0:128]; a, b = np.abs(((x / 16) % 1) - .5), np.abs(((y / 16) % 1) - .5); hole = smooth(.33, .24, np.maximum(a, b)); g = grain(128, 128, 3); put(x0, y0, mix(rgb('#7d5f40') * (1 + .5 * g)[..., None], rgb('#060403'), hole[..., None]), -.03 * hole, np.full((128, 128), .8), 200, 200)
    x0, y0, x1, y1 = GLASS; u, v = x / 128, y / 128; a = np.abs(((u + v) * 4 % 1) - .5), np.abs(((u - v) * 4 % 1) - .5); lead = np.maximum(np.maximum(smooth(.43, .47, a[0]), smooth(.43, .47, a[1])), smooth(.42, .46, np.maximum(np.abs(u - .5), np.abs(v - .5)))); pane = rgb('#6d6a4c') * (1 + 1.2 * noise(np.stack([np.floor((u + v) * 4), np.floor((u - v) * 4), 0 * u + .5], -1) * .73, 3))[..., None]; put(x0, y0, mix(pane, rgb('#1a1712'), lead[..., None]), .01 * lead, mix(.22, .7, lead), 220, 220)
    x0, y0, x1, y1 = BARREL; c, H_, r = planks(128, 256, 300, 300, np.linspace(0, 256, 13).astype(int), '#7f5a36', .2, 11, (9, 10), nails=False); c, H_, r = np.rot90(c).copy(), np.rot90(H_).copy(), np.rot90(r).copy(); y, x = np.mgrid[0:128, 0:256]
    for kk in (.06, .27, .73, .94): e = np.exp(-((y / 128 - kk) / .035) ** 6); c = mix(c, rgb('#2a2624'), e[..., None]); H_ += .01 * e
    put(x0, y0, c, H_, r, 250, 250)
    for n, q in {'skin': '#b97f58', 'linen': '#cfc3a6', 'russet': '#7d4326', 'blue': '#36506a', 'green': '#4c5c38', 'hose': '#5b4c3a', 'felt': '#2f2822', 'straw': '#b99553', 'redcap': '#8c2f22', 'hair': '#3a2617', 'leather': '#46301f', 'black': '#0c0a08', 'boatin': '#8a7350', 'cord': '#8f7850'}.items():
        x0, y0, x1, y1 = SW[n]; w, h = x1 - x0, y1 - y0; g = n2(w, h, 9, 5, 100 + len(n), 4); wv = noise(np.stack([*np.meshgrid(np.arange(w) * .9, np.arange(h) * .9), np.zeros((h, w)) + .5], -1), 7); put(x0, y0, rgb(q) * (1 + .35 * g + .12 * wv * (n not in ('skin',)))[..., None], .002 * g, np.full((h, w), .85), 250, 250)

# ---------------------------------------------------------------- parts: each adds vertices, triangles or quads, and map places
PV, PF, PU = [], [], []; count = 0
def add(V, F, U):
    global count; V = np.asarray(V, float).reshape(-1, 3); F = np.asarray(F); F = np.concatenate([F, F[:, -1:]], 1) if F.shape[1] == 3 else F; PV.append(V); PF.append(F + count); PU.append(np.asarray(U, float).reshape(-1, 2)); count += len(V)
px2uv = lambda x, y: np.stack(np.broadcast_arrays(np.asarray(x, float) / S, 1 - np.asarray(y, float) / S), -1)
def sheet(P, U, want):
    """A grid of points [i][j]; `want`: a direction that its front must face (or None)."""
    n, m = P.shape[:2]; F = grid(n, m); a = np.cross(P[1:, :-1] - P[:-1, :-1], P[:-1, 1:] - P[:-1, :-1]).reshape(-1, 3).sum(0) if want is not None and not callable(want) else None
    if want is not None and np.dot(a, want) < 0: F = F[:, ::-1]
    add(P, F, U)
def stripuv(n, along, across, off=None): off = R.uniform(0, 1) if off is None else off; return px2uv(8 + (off * 700 + np.asarray(along) * 130) % 2030, SY(n) + 4 + 48 * np.asarray(across))
def beam(a, b, w, h, n, up=(0, 1, 0), taper=1., ends=True):
    a, b, up = [np.array(q, float) for q in (a, b, up)]; d = b - a; ln = np.linalg.norm(d); d /= ln; s = np.cross(d, up); s /= np.linalg.norm(s) + 1e-9; u = np.cross(s, d); o = R.uniform(0, 1); o = min(o, max(0, (2030 - ln * 130) / 700))
    for x, y, W_, H_ in ((s, u, w, h), (-s, -u, w, h), (u, -s, h, w), (-u, s, h, w)):
        P = np.array([[c + x * W_ / 2 * k + y * H_ / 2 * e * k for e in (-1, 1)] for c, k in ((a, 1), (b, taper))]); sheet(P, stripuv(n, [[0, 0], [ln, ln]], [[0, 1], [0, 1]], o), x)
    if ends:
        for c, k, q in ((a, 1, -d), (b, taper, d)): P = np.array([[c + s * i * w / 2 * k + u * j * h / 2 * k for j in (-1, 1)] for i in (-1, 1)]); sheet(P, stripuv(n, [[0, 0], [.1, .1]], [[0, 1], [0, 1]], o), q)
def box(cx, cy, cz, w, h, d, n): beam((cx, cy, cz - d / 2), (cx, cy, cz + d / 2), w, h, n)
def tube(pts, rad, n, seg=8, caps=True, rep=1, region=None, flat=1.):
    """A round thing along pts with a radius for each."""
    P = np.array(pts, float); rad = np.broadcast_to(np.array(rad, float), len(P)); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; ref = np.eye(3)[np.argmin(np.abs(d).max(0) + [.02, .01, 0])]; s = np.cross(d, ref); s /= np.linalg.norm(s, axis=1)[:, None]; u = np.cross(s, d); an = np.linspace(0, 2 * np.pi, seg + 1); V = P[:, None] + rad[:, None, None] * (np.cos(an)[None, :, None] * s[:, None] + flat * np.sin(an)[None, :, None] * u[:, None]); ln = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); ac = np.broadcast_to(np.linspace(0, 1, seg + 1), (len(P), seg + 1))
    if region: x0, y0, x1, y1 = region; U = px2uv(x0 + 2 + (x1 - x0 - 4) * ac, y0 + 2 + (y1 - y0 - 4) * (ln / ln[-1])[:, None])
    else: zz = np.abs(((ac * rep * 2) % 2) - 1); U = stripuv(n, np.broadcast_to(ln[:, None] % 12, ac.shape), .14 + .72 * zz, min(.99, max(0, R.uniform(0, 1) * (1 - ln[-1] / 14))))
    F = grid(len(P), seg + 1); add(V, F, U)
    if caps:
        for i, f in ((0, False), (-1, True)):
            c = V[i][:-1]; k = len(c); Fc = np.stack([np.zeros(k - 2, int), np.arange(1, k - 1), np.arange(2, k)], 1); nn = np.cross(c[1] - c[0], c[2] - c[0]); w = d[i] * (1 if f else -1); add(c, Fc if np.dot(nn, w) > 0 else Fc[:, ::-1], np.repeat(U[i][:1] * 0 + U.reshape(-1, 2).mean(0) * 0 + U[i][seg // 4][None], k, 0))
def ball(c, r, sw, seg=7, rings=5, sq=(1, 1, 1)):
    t, p = np.meshgrid(np.linspace(.001, np.pi - .001, rings), np.linspace(0, 2 * np.pi, seg + 1), indexing='ij'); V = np.array(c) + r * np.array(sq) * np.stack([np.sin(t) * np.cos(p), np.cos(t), np.sin(t) * np.sin(p)], -1); x0, y0, x1, y1 = SW[sw] if sw in SW else (20, SY(sw) + 6, 300, SY(sw) + 46); add(V, grid(rings, seg + 1)[:, ::-1], px2uv(x0 + 3 + (x1 - x0 - 6) * p / 6.2832, y0 + 3 + (y1 - y0 - 6) * t / np.pi))
def cloth(rings, sw, seg=8):
    """A body from flat rings: (y, half width, half depth, x, z)."""
    a = np.linspace(0, 2 * np.pi, seg + 1); V = np.array([[(x + w * np.cos(q), y, z + d * np.sin(q)) for q in a] for y, w, d, x, z in rings]); x0, y0, x1, y1 = SW[sw]; k = np.linspace(0, 1, len(rings)); U = px2uv(x0 + 3 + (x1 - x0 - 6) * np.broadcast_to(a / 6.2832, V.shape[:2]), y0 + 3 + (y1 - y0 - 6) * np.broadcast_to(k[:, None], V.shape[:2])); return V, grid(len(rings), seg + 1, flip=True), U

def side_v(t, y): return np.where(y > sheer(t), SIDE[0] - (y - sheer(t)) / CH * SIDE[0], np.where(y > WATER, mix(SIDE[1], SIDE[0], (y - WATER) / (sheer(t) - WATER)), mix(SIDE[2] - 1, SIDE[1], (y - keel(t)) / (WATER - keel(t)))))
ts = np.unique(np.concatenate([np.linspace(0, 1, 37)] + [[q - .002, q + .002] for q in (Q1, Q2, F1)])); ts = np.array([t for t in ts if all(abs(t - q) > .012 or abs(abs(t - q) - .002) < 1e-6 for q in (Q1, Q2, F1))])
def hull():
    rows = [lambda t, k=k: mix(keel(t), WATER, k) for k in (0, .3, .65, 1)] + [lambda t, k=k: mix(WATER, sheer(t), k) for k in (.17, .34, .5, .67, .84, 1)] + [lambda t, k=k: mix(sheer(t), rail(t), k) for k in (.5, 1)]
    Y = np.stack([r(ts) for r in rows], 1); T = np.broadcast_to(ts[:, None], Y.shape)
    for sg in (-1, 1):
        sheet(at(T, Y, sg), px2uv(3 + T * (S - 6), side_v(T, Y)), (sg, .001, 0))
        t2 = np.minimum(ts, .985); y2 = np.stack([np.array([deckY(t) - .03 for t in t2]), rail(t2)], 1); y2[:, 0] = np.minimum(y2[:, 0], y2[:, 1]); T2 = np.broadcast_to(t2[:, None], y2.shape); P = at(T2, y2, sg, -.085); P[..., 0] = np.maximum(0, P[..., 0] * sg) * sg; sheet(P, px2uv(3 + T2 * (S - 6), mix(SIDE[0] + 95, SIDE[0] + 330, (rail(T2) - y2) / 1.1)), (-sg, 0, 0))
def band(t0, t1, y, h, out, n, inn=.10, m=26, top=True):
    t = np.linspace(t0, t1, m); y = y(t); z = zAt(t); ln = np.abs(z - z[0]); o = R.uniform(0, .9) * min(1, max(0, 1 - ln[-1] / 11))
    for sg in (-1, 1):
        q = [at(t, y - h / 2, sg, -inn), at(t, y - h / 2, sg, out), at(t, y + h / 2, sg, out), at(t, y + h / 2, sg, -inn)]
        for q0, q1, w in ((q[1], q[2], (sg, 0, 0)), (q[2], q[3], (0, 1, 0)), (q[0], q[1], (0, -1, 0))):
            if w[1] < 0 and not top: continue
            sheet(np.stack([q0, q1], 1), stripuv(n, np.stack([ln, ln], 1), np.broadcast_to([0, 1], (m, 2)), o), w)
def decks():
    for t0, t1, n in ((.004, Q1, 4), (Q1, Q2, 4), (Q2, F1, 8), (F1, .972, 7)):
        t = np.linspace(t0, t1, n + 1); k = np.array([0, .33, .66, 1.])
        for sg in (-1, 1): y = np.array([deckY(cl(q, t0 + .001, t1 - .001)) for q in t]); w = half(t, y) - .03; X = w[:, None] * k; P = np.stack([X * sg, np.broadcast_to(y[:, None] + .02 * (1 - k ** 2), X.shape), np.broadcast_to((zAt(t) + rake(t, y))[:, None], X.shape)], -1); sheet(P, px2uv(3 + np.broadcast_to(t[:, None], X.shape) * (S - 6), DECK[0] + 2 + X / 1.80 * (DECK[1] - DECK[0] - 4)), (0, 1, 0))
def quad(c, x, y, region, want, rot=False):
    c, x, y = [np.array(q, float) for q in (c, x, y)]; x0, y0, x1, y1 = region; P = np.array([[c - x + y * j for j in (-1, 1)], [c + x + y * j for j in (-1, 1)]]); U = px2uv([[x0 + 1, x0 + 1], [x1 - 1, x1 - 1]], [[y1 - 1, y0 + 1], [y1 - 1, y0 + 1]]); sheet(P, U, want)
def window(c, w, h, face):
    f = np.array([0, 0, face * .035]); quad(np.array(c) + f, (w / 2, 0, 0), (0, h / 2, 0), GLASS, f)
    for e in (-1, 1): beam(np.array(c) + [e * (w / 2 + .02), -h / 2 - .04, face * .02], np.array(c) + [e * (w / 2 + .02), h / 2 + .04, face * .02], .05, .09, 'gilt', (0, 0, 1)); beam(np.array(c) + [-w / 2 - .05, e * (h / 2 + .025), face * .02], np.array(c) + [w / 2 + .05, e * (h / 2 + .025), face * .02], .10, .05, 'gilt')
def baluster(x, y, z, h, n='cream'): tube([(x, y, z), (x, y + h * .3, z), (x, y + h * .55, z), (x, y + h, z)], [.026, .040, .018, .026], n, 5, False)
def bulkhead(t, y0, y1, face):
    w = float(half(t, (y0 + y1) / 2)) * .97; h = y1 - y0; z = float(zAt(t)); quad((0, (y0 + y1) / 2, z + face * .045), (w, 0, 0), (0, h / 2, 0), BULK, (0, 0, face)); beam((-w, y1 + .02, z), (w, y1 + .02, z), .16, .09, 'gilt')
    if h > .4:
        for e in (-1, 1): window((e * w * .60, y0 + h * .58, z + face * .045), w * .26, h * .36, face)
    beam((-w, y1 + .40, z), (w, y1 + .40, z), .085, .055, 'oak'); n = 11
    for i in range(n + 1):
        if abs(i / n - .82) > .1: baluster((i / n * 2 - 1) * w * .97, y1 + .06, z, .32)
    k = int(np.ceil(h / .17)); x = w * .64
    for e in (-1, 1): beam((x + e * .2, y0, z + face * (.10 + k * .10)), (x + e * .2, y1 + .02, z + face * .06), .04, .12, 'oak')
    for i in range(k): box(x, y0 + h * (i + .6) / k, z + face * (.1 + (k - 1 - i) * .1), .38, .03, .13, 'oak')
def stern():
    y = np.concatenate([np.linspace(float(keel(0)), float(rail(0)), 9)]); k = np.linspace(-1, 1, 7); p = at(np.zeros_like(y), y); P = np.stack([p[:, None, 0] * k, np.broadcast_to(y[:, None], (len(y), 7)), np.broadcast_to(p[:, None, 2], (len(y), 7))], -1); f = (y - y[0]) / (y[-1] - y[0]); sheet(P, px2uv(TRANS[0] + 2 + 508 * np.broadcast_to(f[:, None], P.shape[:2]), TRANS[1] + 2 + 255 * np.abs(P[..., 0]) / 1.25), (0, .3, 1)); r0 = float(rail(0)); zs = p[-1, 2]; w = p[-1, 0]
    for x in (-.62, 0, .62): yy = r0 - .38; window((x * w, yy, float(at(0, yy)[2]) + .02), .34, .30, 1)
    a = np.linspace(-1, 1, 9); tp = np.stack([a * (w + .05), r0 + .03 + .16 * (1 - a ** 2), np.full(9, zs)], -1)                       # the arched taffrail
    for i in range(8): beam(tp[i], tp[i + 1], .13, .09, 'gilt', ends=False)
    P = np.stack([np.stack([a * w, np.full(9, r0 - .02), np.full(9, zs)], -1), tp], 1); sheet(P, px2uv(TRANS[0] + 470 + 30 * np.broadcast_to([0, 1], (9, 2)), TRANS[1] + 2 + 250 * np.abs(P[..., 0]) / 1.25), (0, 0, 1)); sheet(P - [0, 0, .03], stripuv('oak', P[..., 0] + 2, np.broadcast_to([0, 1], (9, 2)), 0), (0, 0, -1))
    for yy, s in ((float(sheer(0)) - .1, .12), (r0 - .72, .08)): q = float(half(0, yy)); beam((-q - .04, yy, float(at(0, yy)[2]) + .03), (q + .04, yy, float(at(0, yy)[2]) + .03), .10, s, 'gilt')
    # rudder with its irons, and the tiller
    z0 = float(zAt(0)); P0 = at(np.zeros(2), np.array([-.72, .95])); beam((0, -.74, P0[0][2] + .22), (0, .98, P0[1][2] + .20), .48, .11, 'tar', (1, 0, 0), .72); [box(0, yy, float(at(0, yy)[2]) + .10, .15, .05, .55, 'iron') for yy in (-.25, .2, .62)]
    # stern lantern: the light in it is the game's
    p = np.array([0, r0 + .75, zs + .2]); tube([p + [0, -.72, -.25], p + [0, -.4, -.06], p + [0, -.17, 0]], [.035, .03, .05], 'gilt', 6); tube([p + [0, -.21, 0], p + [0, -.16, 0], p + [0, -.15, 0]], [.09, .15, .13], 'gilt', 8); tube([p + [0, .15, 0], p + [0, .18, 0], p + [0, .30, 0], p + [0, .36, 0], p + [0, .44, 0]], [.13, .17, .07, .03, .005], 'gilt', 8)
    for i in range(6): q = i * np.pi / 3; c, s = np.cos(q), np.sin(q); beam(p + [c * .115, -.16, s * .115], p + [c * .145, .16, s * .145], .018, .018, 'gilt', (0, 0, 1), ends=False)
def bow():
    n = at(1, float(sheer(1))); by = float(sheer(1)) - .1; bz = float(n[2]); tip = np.array([0, by + .38, bz - L * .13]); sprit = np.array([0, float(rail(1)) + L * .12, bz - L * .22])
    a = np.array([0, by - .55, float(at(1, by - .55)[2]) + .12]); c = np.array([0, by - .12, bz - .35]); k = np.linspace(0, 1, 8)[:, None]; K = (1 - k) ** 2 * a + 2 * k * (1 - k) * c + k ** 2 * tip                     # the knee of the head, one curved timber
    for i in range(7): beam(K[i], K[i + 1], .11, .34 - .034 * i, 'oak', ends=False)
    for sg in (-1, 1):
        for y0, y1, r, m in ((-.10, .02, .05, 'gilt'), (.16, .13, .042, 'oak'), (.40, .26, .042, 'gilt')):
            p0 = at(.93, by + y0, sg); p1 = tip + [sg * .05, y1, .05]; c = (p0 + p1) / 2 + [sg * .10, -.16, 0]; Q = (1 - k) ** 2 * p0 + 2 * k * (1 - k) * c + k ** 2 * p1; [beam(Q[i], Q[i + 1], r, r * 1.7, m, ends=False) for i in range(0, 7)]
            if y0 == -.10: low = Q
            if y0 == .40: [beam(low[i], Q[i], .035, .06, 'oak', (0, 0, 1), ends=False) for i in range(1, 7)]
    w = float(half(.94, by)); P = np.array([[[e * w * (1 - f * .93), mix(by - .06, tip[1] + .04, f), mix(float(at(.94, by)[2]), tip[2] + .1, f)] for e in (-1, 1)] for f in np.linspace(0, 1, 5)]); q = P[..., 0] / 1.9 * .9 + .5; sheet(P, px2uv(GRATE[0] + 2 + 124 * q, GRATE[1] + 2 + 124 * np.broadcast_to(np.linspace(0, 1, 5)[:, None], q.shape)), (0, 1, 0))
    # a gilt beast at the end of it, rather like a lion
    t = tip + [0, .16, -.02]; ball(t + [0, .02, .06], .13, 'gilt', 8, 6, (.8, 1, 1.5)); ball(t + [0, .15, -.13], .105, 'gilt', 8, 6, (.95, 1, 1)); ball(t + [0, .12, -.23], .058, 'gilt', 7, 5, (1, .8, 1.2)); ball(t + [0, .16, -.05], .13, 'gilt', 8, 6, (1, 1.1, .7))
    for e in (-1, 1): tube([t + [e * .08, 0, -.05], t + [e * .075, -.06, -.17], t + [e * .06, -.03, -.27]], [.045, .035, .04], 'gilt', 6); ball(t + [e * .07, .25, -.11], .03, 'gilt', 5, 4)
    a = np.array([0, float(rail(1)) - .1, bz + 1.4]); tube([a, mix(a, sprit, .5), sprit], [.15, .12, .07], 'pine', 9); g = mix(a, sprit, .42); d = (sprit - a) / np.linalg.norm(sprit - a)
    for i in range(3): q = g + d * (i - 1) * .1; tube([q - d * .045, q + d * .045], .145 - .006 * i, 'rope', 9)
    tube([g + [.13, -.03, 0], [.05, by + .05, bz - .45]], .03, 'rope', 5, False); tube([g + [-.13, -.03, 0], [-.05, by + .05, bz - .45]], .03, 'rope', 5, False)
def anchor(sg):
    p = at(.86, float(rail(.86)) - .05, sg, .1); beam(at(.87, float(rail(.87)) + .03, sg, -.32), at(.87, float(rail(.87)) + .10, sg, .36), .12, .12, 'oak'); a, b = p + [sg * .16, 0, 0], p + [sg * .05, -.82, 0]; tube([a, b], [.034, .042], 'iron', 6); beam(p + [sg * .155, -.07, -.40], p + [sg * .155, -.07, .40], .085, .085, 'oak'); k = np.linspace(-1, 1, 9); arm = np.stack([np.full(9, b[0]), b[1] + .24 * k ** 2, b[2] + .36 * k], -1); tube(arm, .040 - .015 * np.abs(k), 'iron', 6)
    for e in (-1, 1): beam(arm[4 + 4 * e] + [0, .02, 0], arm[4 + 4 * e] + [0, -.13, -.09 * e], .13, .02, 'iron', (0, 0, 1))
    r = np.linspace(0, 2 * np.pi, 9); tube(np.stack([np.full(9, a[0]), a[1] + .08 + .07 * np.cos(r), a[2] + .07 * np.sin(r)], -1), .014, 'iron', 4, False)
def coil(x, y, z, r=.17):
    for i, (q, h) in enumerate(((r, .03), (r * .94, .085), (r * .6, .05))): a = np.linspace(0, 2 * np.pi, 11); tube(np.stack([x + q * np.cos(a), np.full(11, y + h), z + q * np.sin(a)], -1), .036, 'rope', 5, False)
def barrel(x, y, z, r=.13, h=.36): tube([(x, y, z), (x, y + h * .28, z), (x, y + h * .5, z), (x, y + h * .72, z), (x, y + h, z)], [r * .84, r * .98, r * 1.02, r * .98, r * .84], 'oak', 10, True, region=BARREL)
def boat():
    y, bz, bl, bw, bx = deckY(.53) + .10, float(zAt(.56)) - .1, 1.05, .33, -.80 * .52; a = np.linspace(-1, 1, 11); prof = np.sqrt(np.clip(1 - np.abs(a) ** 2.6, 0, 1)); prof = np.where(a > 0, mix(prof, np.maximum(prof, .72), 1), prof); rim = .30 + .10 * a ** 2
    for off, want, sw in ((0, 1, 'oak'), (-.022, -1, 'boatin')):
        for sg in (-1, 1):
            j = np.linspace(0, 1, 5); w = (bw * prof + off)[:, None] * np.sin(np.minimum(j * 1.15, 1) * np.pi / 2) ** .75; P = np.stack([bx + sg * np.maximum(w, .004), y + (-off) + (rim + off)[:, None] * j ** 1.25, np.broadcast_to((bz + a * bl)[:, None], (11, 5))], -1); r = SW['boatin'] if want < 0 else (300, 700, 300, 700); U = px2uv(300 + 210 * np.broadcast_to((a + 1)[:, None], (11, 5)), 415 + 170 * (1 - j)) if want > 0 else px2uv(r[0] + 4 + 25 * np.broadcast_to((a + 1)[:, None], (11, 5)), r[1] + 4 + 45 * np.broadcast_to(j, (11, 5))); sheet(P, U, (sg * want, -.3 * want, 0))
    for sg in (-1, 1): g = np.stack([bx + sg * (bw * prof + .01), y + rim, bz + a * bl], -1); [beam(g[i], g[i + 1], .05, .045, 'oak', ends=False) for i in range(10)]
    box(bx, y + .17, bz + bl, .46, .34, .04, 'oak')
    for q in (-.5, -.05, .42): beam((bx - bw * .92, y + .24, bz + q * bl), (bx + bw * .92, y + .24, bz + q * bl), .16, .03, 'oak', ends=False)
    for e in (-.1, .08): beam((bx + e, y + .29, bz - .85), (bx + e * 1.4, y + .30, bz + .8), .03, .03, 'pine'); beam((bx + e, y + .29, bz - 1.05), (bx + e, y + .29, bz - .75), .09, .02, 'pine')
    for q in (-.5, .5): beam((bx - .3, y - .05, bz + q), (bx + .3, y - .05, bz + q), .12, .12, 'oak')
def masts():
    for t, h, sq in MASTS:
        z = float(zAt(t)); y0 = deckY(t) - .1; m = .07 + h * .0095; P = np.array([(0, y0 + h * f, z + h * .02 * f) for f in (0, .3, .6, .62, 1)]); tube(P, [m, m * .86, m * .70, m * .56, m * .38], 'pine', 10, rep=2); tube([(0, y0 + .08, z), (0, y0 + .20, z)], m * 1.5, 'oak', 8)
        for f in (.09, .18, .27, .36, .45, .54): tube([(0, y0 + h * f, z + h * .02 * f), (0, y0 + h * f + .10, z + h * .02 * f)], m * (1 - .5 * f) + .014, 'rope', 8, rep=1)
        if sq:
            yt = y0 + h * .6; tube([(0, yt - .13, z), (0, yt - .02, z), (0, yt, z)], [.17, .36, .43], 'oak', 12); tube([(0, yt, z), (0, yt + .035, z)], .45, 'oak', 12); a = np.linspace(0, 2 * np.pi, 13); ring = lambda y, r: np.stack([r * np.cos(a), np.full(13, y), z + r * np.sin(a)], -1); r1, r2 = ring(yt + .30, .47), ring(yt + .03, .42)
            for i in range(12): beam(r2[i], r1[i], .035, .05, 'oak', (0, 0, 1), ends=False); beam(r1[i], r1[i + 1], .05, .06, 'gilt', ends=False)
        big = h > 7; n = 5 if big else 3; yc = float(sheer(t) + (castle(t) * .45 if castle(t) else -.05)); f0 = float(half(t, yc)) + .24
        for sg in (-1, 1):
            beam(((f0 - .1) * sg, yc - .03, z + .10), ((f0 - .1) * sg, yc - .03, z + .40 + .32 * (n - 1)), .28, .06, 'tar')
            for k in range(n): zz = z + .25 + k * .32; [tube([(f0 * sg, yc + q, zz - .03), (f0 * sg, yc + q, zz + .03)], .055, 'tar', 7) for q in (.07, .22)]; tube([(f0 * sg, yc + .10, zz), (f0 * sg, yc + .20, zz)], .02, 'rope', 4, False); q = at(cl(t - (zz - z) / L, 0, 1), yc - .42, sg, .03); beam((f0 * sg, yc - .02, zz), q, .03, .02, 'iron', (0, 0, 1), ends=False)
def guns():
    for sg in (-1, 1):
        for t in GUNS:
            y = float(mix(WATER, sheer(t), .51)); x = float(half(t, y)); z = float(zAt(t)); p = lambda o, u=0: (sg * (x + o), y + u, z); tube([p(-.25), p(.10), p(.24), p(.29), p(.33), p(.34)], [.10, .088, .075, .098, .09, .05], 'bronze', 9); tube([p(.338), p(.342)], .045, 'iron', 7); beam((sg * (x + .02), y + .21, z), (sg * (x + .25), y + .29, z), .30, .035, 'red', (0, 1, 0))
def gear():
    y = deckY(.53)
    for t, w, l in ((.655, .8, .55), (.405, .7, .5)):
        z = float(zAt(t)); quad((0, y + .115, z), (w / 2, 0, 0), (0, 0, l / 2), GRATE, (0, 1, 0)); [beam((e * w / 2, y + .06, z - l / 2 - .03), (e * w / 2, y + .06, z + l / 2 + .03), .07, .16, 'oak') for e in (-1, 1)]; [beam((-w / 2, y + .06, z + e * l / 2), (w / 2, y + .06, z + e * l / 2), .07, .16, 'oak') for e in (-1, 1)]
    boat(); c = deckY(.28); z = float(zAt(.265)); tube([(0, c, z), (0, c + .08, z), (0, c + .12, z), (0, c + .34, z)], [.24, .24, .15, .12], 'oak', 9); tube([(0, c + .34, z), (0, c + .36, z), (0, c + .48, z)], [.17, .20, .19], 'tar', 9); [beam((-.55 * np.cos(q), c + .42, z - .55 * np.sin(q)), (.55 * np.cos(q), c + .42, z + .55 * np.sin(q)), .045, .045, 'pine') for q in (.4, 1.45, 2.5)]
    for x, t in ((.62, .455), (.64, .50), (.42, .475)): barrel(x * float(half(.48, y)) / 1.1, y, float(zAt(t)))
    barrel(.5, deckY(.86), float(zAt(.80)), .11, .3)
    for x, t in ((.55, .755), (-.5, .81), (.72, .31), (-.7, .40)): coil(x * float(half(t, deckY(t))), deckY(t), float(zAt(t)))
    for sg in (-1, 1):
        anchor(sg)
        for t in np.arange(.055, .95, .058):                                                                                      # timbers inside the bulwark
            if any(abs(t - q) < .02 for q in (Q1, Q2, F1)): continue
            a, b = at(t, deckY(t), sg, -.10), at(t, float(rail(t)) - .02, sg, -.10); (b[1] - a[1] > .12 and abs(a[0]) > .3) and beam(a, b, .10, .07, 'oak', (0, 0, 1), ends=False)
        for t in (.45, .60, .245, .77): a = at(t, float(rail(t)) - .16, sg, -.17); beam(a + [0, 0, -.16], a + [0, 0, .16], .05, .06, 'oak'); [tube([a + [0, -.09, e], a + [0, .10, e]], [.018, .024], 'pine', 5) for e in (-.09, .0, .09)]
        for t in (.02, .10): a = at(t, float(rail(t)), sg, -.05); tube([a, a + [0, .16, 0], a + [0, .19, 0], a + [0, .27, 0]], [.05, .035, .06, .01], 'gilt', 6)
def man(x, t, yaw, shirt, hat, legs='hose', beard=True, pose=0.):
    """A sailor in a doublet or a loose shirt, wide breeches and hose, about 0.92 units tall as people are against the ship."""
    global count; n0 = len(PV); k0 = count; put = lambda q: add(*q)
    for sg in (-1, 1): put(cloth([(.44, .075, .085, sg * .055, 0), (.36, .098, .105, sg * .07, .005), (.27, .092, .095, sg * .08, .01), (.235, .055, .06, sg * .08, .005), (.225, .043, .048, sg * .08, 0), (.14, .045, .050, sg * .085, -.01), (.055, .030, .034, sg * .09, -.005), (.045, .032, .036, sg * .09, 0)], legs)); put(cloth([(.075, .034, .04, sg * .092, 0), (.045, .040, .075, sg * .095, .03), (.0, .042, .085, sg * .095, .035)], 'leather'))
    put(cloth([(.755, .035, .04, 0, -.005), (.735, .085, .055, 0, -.005), (.705, .128, .072, 0, 0), (.62, .120, .085, 0, .008), (.52, .098, .078, 0, .005), (.47, .104, .084, 0, .004), (.40, .128, .108, 0, .004), (.395, .10, .08, 0, .004)], shirt, 10)); put(cloth([(.488, .106, .086, 0, .005), (.462, .108, .088, 0, .005)], 'leather', 10))
    put(cloth([(.785, .058, .058, 0, .002), (.765, .072, .070, 0, .004), (.748, .055, .055, 0, .0)], 'linen'))
    for sg in (-1, 1):
        q = pose if sg > 0 else pose * .25; S0 = np.array([sg * .122, .700, 0]); E = S0 + [sg * (.045 + .02 * q), -.135 + .06 * q, .02 + .10 * q]; W_ = E + [-sg * .01, -.10 + .20 * q, .055 + .05 * q]
        for a, b, r0, r1, s in ((S0, E, .042, .038, shirt), (E, W_, .038, .027, shirt)): reg = SW[s]; tube([a, mix(a, b, .5), b], [r0, (r0 + r1) / 2 + .003, r1], '', 7, True, region=reg)
        ball(W_ + (W_ - E) * .22, .028, 'skin', 6, 5, (.8, 1.2, 1))
    put(cloth([(.80, .030, .032, 0, 0), (.755, .034, .036, 0, 0)], 'skin')); put(cloth([(.915, .005, .005, 0, -.005), (.905, .045, .055, 0, -.005), (.875, .062, .074, 0, 0), (.845, .061, .073, 0, .004), (.815, .050, .062, 0, .010), (.795, .030, .036, 0, .016), (.79, .004, .004, 0, .016)], 'skin', 9)); add(*cloth([(.862, .006, .006, 0, .072), (.838, .013, .016, 0, .080), (.832, .004, .004, 0, .074)], 'skin', 5))
    put(cloth([(.918, .005, .005, 0, -.012), (.908, .05, .058, 0, -.014), (.875, .067, .072, 0, -.012), (.84, .064, .058, 0, -.024), (.81, .045, .04, 0, -.028)], 'hair', 9))
    if beard: put(cloth([(.832, .046, .040, 0, .038), (.81, .046, .042, 0, .040), (.782, .028, .026, 0, .046), (.768, .004, .004, 0, .050)], 'hair', 8))
    if hat == 'redcap': put(cloth([(.955, .012, .012, .02, -.05), (.935, .048, .052, .008, -.02), (.895, .072, .082, 0, -.004), (.872, .074, .085, 0, 0), (.868, .064, .074, 0, 0)], hat, 9))
    else: put(cloth([(.965, .005, .005, 0, -.005), (.96, .048, .052, 0, -.005), (.915, .060, .068, 0, 0), (.893, .070, .078, 0, 0), (.888, .125, .135, 0, 0), (.880, .128, .138, 0, 0), (.882, .064, .074, 0, 0)], hat, 11))
    c, s = np.cos(yaw), np.sin(yaw); y = deckY(t); X = x * float(half(t, y))
    for i in range(n0, len(PV)): v = PV[i]; PV[i] = np.stack([v[:, 0] * c + v[:, 2] * s + X, v[:, 1] * 1.02 + y + .015, -v[:, 0] * s + v[:, 2] * c + float(zAt(t))], -1)

def build():
    hull(); decks(); y = lambda f: (lambda t: mix(WATER, sheer(t), f)); band(0, .975, y(.655), .11, .055, 'tar', m=34); band(0, .975, y(.30), .13, .075, 'tar', m=34)
    for a, b in ((0, Q1 - .002), (Q1 + .002, Q2 - .002), (Q2 + .002, F1 - .002), (F1 + .002, .99)): band(a, b, lambda t: rail(t) + .02, .07, .075, 'oak', .13, 14); band(a, b, lambda t: rail(t) - .055, .05, .035, 'gilt', .05, 14)
    bulkhead(Q2, deckY(Q2 + .01), deckY(Q2 - .01), -1); bulkhead(Q1, deckY(Q1 + .01), deckY(Q1 - .01), -1); bulkhead(F1, deckY(F1 - .01), deckY(F1 + .01), 1); stern(); bow(); masts(); guns(); gear()
    k = np.linspace(.12, .985, 14); kl = np.stack([0 * k, keel(k) - .02, zAt(k) + rake(k, keel(k))], -1); [beam(kl[i], kl[i + 1], .13, .16, 'tar', ends=False) for i in range(13)]; f = np.linspace(0, 1.05, 7); st = np.stack([0 * f, mix(float(keel(1)), float(rail(1)), f), HL - L + rake(1, mix(float(keel(1)), float(rail(1)), f)) - .02], -1); [beam(st[i], st[i + 1], .14, .20, 'tar', (0, 0, 1), ends=False) for i in range(6)]
    global N_CREW; N_CREW = len(PV); man(0, .12, np.pi, 'blue', 'felt', 'hose', True, .7); man(-.45, .295, 2.2, 'linen', 'straw', 'russet', False, .1); man(.62, .545, 1.3, 'russet', 'redcap', 'hose', True, .5); man(.5, .685, 1.2, 'linen', 'redcap', 'blue', True, .3); man(.12, .835, np.pi, 'green', 'straw', 'hose', False, 1.)

if __name__ == '__main__':
    reset(); keep = f'{WORK}/balinger-map.npz' if WORK else ''
    if os.path.exists(keep): z = np.load(keep); col, hgt, rgh, nrm = z['c'], z['h'], z['r'], z['n']                                # delete the file after a change to the painting
    else:
        paint_side(); paint_deck(); paint_strips(); paint_small()
        if keep: np.savez(keep, c=col, h=hgt, r=rgh, n=nrm)
    build(); V, F, U = np.concatenate(PV), np.concatenate(PF), np.concatenate(PU)
    # quads that stand for triangles (last corner twice) go in as triangles
    tri = F[:, 2] == F[:, 3]; T = np.concatenate([F[tri][:, :3], F[~tri][:, [0, 1, 2]], F[~tri][:, [0, 2, 3]]]); a = V[T]; T = T[np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-7]; ob = mesh('balinger', V, T, U)
    n = np.empty(len(ob.data.vertices) * 3, 'f4'); sc = bpy.context.scene; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = 1.1; sc.cycles.samples = 96; at_ = ob.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ob.data.color_attributes.active_color = at_; ob.select_set(True); bpy.context.view_layer.objects.active = ob; m = bpy.data.materials.new('b'); m.use_nodes = True; ob.data.materials.append(m)
    sc.render.bake.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); q = np.empty(len(at_.data) * 4, 'f4'); at_.data.foreach_get('color', q); q = q.reshape(-1, 4); q[:, :3] = mix(.30, 1.08, np.clip(q[:, :3], 0, 1) ** .8).clip(0, 1); q[:, 3] = 1; at_.data.foreach_set('color', q.ravel()); at_.name = 'COLOR_0'
    ob.data.materials.clear(); c = to_srgb(np.clip(col, 0, 1)); N = nrm * .5 + .5
    if WORK: [Image.fromarray((np.clip(k, 0, 1) * 255).astype('u1')).save(f'{WORK}/balinger-{j}.png') for j, k in (('color', c), ('normal', N))]
    mt = material('balinger', c, N, rough_map=rgh[::2, ::2]); nt = mt.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'COLOR_0'; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; b = nt.nodes['Principled BSDF']; tx = b.inputs['Base Color'].links[0].from_socket; nt.links.new(tx, mx.inputs[6]); nt.links.new(vc.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); ob.data.materials.append(mt)
    export(OUT, [ob], quality=84)

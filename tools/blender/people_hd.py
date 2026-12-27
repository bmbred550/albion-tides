"""
High-detail people for London, 1588: Kit Merriweather, a market trader and a dock labourer, on one skeleton and one kit of clothes.

    python tools/blender/people_hd.py <folder of the MakeHuman data> <out dir> [sheet ...] --assets=<makehuman-data/public/data> [--samples=48] [--size=1]
    sheets: clay  shadow  move  colour  face  near      (--who=kit  --bare: without hat and hair  --clay)

The bodies are the MakeHuman base mesh and its shape targets (CC0, public domain; `pip download anny`, folder anny/data/mpfb2).
Clothes are cut from the body's own surface and stand off from it, or hang round it (`Body.round`); every piece carries bone weights, so any
pose moves all of it. Axes: x to the person's left, y up, z the way they face, metres; put() turns them into Blender's.
"""
import glob, gzip, json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from scipy.ndimage import gaussian_filter, gaussian_filter1d
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Rot
from common import noise, fbm, smooth as step, mix
from hd import Nodes, lin
import hd, faces
DATA = sys.argv[1] if len(sys.argv) > 1 else ''; A = [a for a in sys.argv[3:] if not a.startswith('--')]; O = dict(a[2:].split('=') if '=' in a else (a[2:], '1') for a in sys.argv if a.startswith('--')); OUT = sys.argv[2] if len(sys.argv) > 2 else '.'; faces.ASSETS = O.get('assets', '')
stack = lambda q, axis=0: np.stack(np.broadcast_arrays(*q), axis)
PI = math.pi; bl = lambda P: stack([P[..., 0], -P[..., 2], P[..., 1]], -1)

# ---------------------------------------------------------------- the body
class Base:
    def __init__(s):
        V, F, G, g, X, C = [], [], [], '', [], []
        for l in open(f'{DATA}/3dobjs/base.obj'):
            if l[:2] == 'v ': V.append([float(q) for q in l.split()[1:4]])
            elif l[:3] == 'vt ': X.append([float(q) for q in l.split()[1:3]])
            elif l[:2] == 'g ': g = l[2:].strip()
            elif l[:2] == 'f ': f = [int(q.split('/')[0]) - 1 for q in l.split()[1:]]; F.append(f if len(f) == 4 else f + [f[-1]]); G.append(g); c = [int(q.split('/')[1]) - 1 for q in l.split()[1:]]; C.append(c if len(c) == 4 else c + [c[-1]])
        s.V, s.F, s.G = np.array(V), np.array(F), np.array(G); s.uv = np.array(X)[np.array(C)]; s.group = {g: np.unique(s.F[s.G == g]) for g in set(G)}
        r = json.load(open(f'{DATA}/rigs/standard/rig.game_engine.json')); s.bones = r.get('bones', r); s.names = list(s.bones); w = json.load(open(f'{DATA}/rigs/standard/weights.game_engine.json'))['weights']; s.W = np.zeros((len(V), len(s.names)))
        for b, l in w.items():
            if l and b in s.names: q = np.array(l); s.W[q[:, 0].astype(int), s.names.index(b)] = q[:, 1]
        s.W /= np.maximum(s.W.sum(1, keepdims=True), 1e-9); s.cache = {}
    def target(s, n):
        if n not in s.cache:
            f = glob.glob(f'{DATA}/targets/**/{n}.target.gz', recursive=True); assert f, n; D = np.zeros_like(s.V)
            for l in gzip.open(f[0], 'rt'):
                q = l.split()
                if len(q) == 4 and q[0][0] != '#': D[int(q[0])] = [float(k) for k in q[1:]]
            s.cache[n] = D
        return s.cache[n]
BASE = None

class Body:
    def __init__(s, sex, height, age=.25, muscle=.5, weight=.5, race=None, extra=None):
        """age 0 young to 1 old; muscle and weight 0 to 1, .5 is the middle."""
        global BASE; BASE = BASE or Base(); B = BASE; V = B.V.copy(); tri = lambda v, n: {f'min{n}': max(0, 1 - 2 * v), f'average{n}': 1 - abs(2 * v - 1), f'max{n}': max(0, 2 * v - 1)}
        for ag, wa in (('young', 1 - age), ('old', age)):
            for r, wr in (race or {'caucasian': 1}).items(): V += wa * wr * B.target(f'{r}-{sex}-{ag}')
            for m, wm in tri(muscle, 'muscle').items():
                for k, ww in tri(weight, 'weight').items():
                    if wa * wm * ww: V += wa * wm * ww * B.target(f'universal-{sex}-{ag}-{m}-{k}')
        for n, k in (extra or {}).items():
            for q in ((f'l-{n}', f'r-{n}') if not glob.glob(f'{DATA}/targets/**/{n}.target.gz', recursive=True) else (n,)): V += k * B.target(q)
        b = B.group['body']; s.scale = height / np.ptp(V[b, 1]); V *= s.scale; V[:, 1] -= V[b, 1].min(); s.V, s.H = V, height; s.J = {n: s.at(B.bones[n]['head']) for n in B.names}; s.E = {n: s.at(B.bones[n]['tail']) for n in B.names}; J = s.J
        F = B.F[B.G == 'body']; s.F, s.b = F, b; s.tree = cKDTree(V[b]); s.Wb = B.W[b]; s.i = {n: i for i, n in enumerate(B.names)}
        me = bpy.data.meshes.new('t'); remap = np.full(len(V), -1); remap[b] = np.arange(len(b)); me.from_pydata(V[b].tolist(), [], [list(dict.fromkeys(f)) for f in remap[F].tolist()]); me.uv_layers.new(name='u').data.foreach_set('uv', np.concatenate([u[:len(dict.fromkeys(f))] for f, u in zip(remap[F].tolist(), B.uv[B.G == 'body'])]).astype('f4').ravel()); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = 2; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n = len(e.vertices); P = np.empty(n * 3, 'f4'); e.vertices.foreach_get('co', P); s.loop_v = np.empty(len(e.loops), 'i4'); e.loops.foreach_get('vertex_index', s.loop_v); s.loop_uv = np.empty(len(e.loops) * 2, 'f4'); e.uv_layers[0].data.foreach_get('uv', s.loop_uv); s.loop_uv = s.loop_uv.reshape(-1, 2).astype(float); e.calc_loop_triangles(); T = np.empty(len(e.loop_triangles) * 3, 'i4'); e.loop_triangles.foreach_get('vertices', T); bpy.data.objects.remove(o)
        s.P, s.T = P.reshape(-1, 3).astype(float), T.reshape(-1, 3); s.W2 = s.weights(s.P, 5, .006); s.N = normals(s.P, s.T); s.kd = cKDTree(s.P); s.limb = [i for n, i in s.i.items() if any(q in n for q in ('arm', 'hand', 'index', 'middle', 'ring', 'pinky', 'thumb'))]; arm = s.W2[:, s.limb].sum(1); s.arm = arm; q = s.P[(arm < .35) & (s.P[:, 1] < J['neck_01'][1] + .02)]
        s.yy = np.arange(0, J['neck_01'][1] + .02, .01); s.zc = np.interp(s.yy, [0, J['calf_l'][1], J['pelvis'][1], J['spine_03'][1], s.yy[-1]], [J['calf_l'][2], J['calf_l'][2], J['pelvis'][2], J['spine_03'][2] + .01, J['neck_01'][2]]); k = np.round(q[:, 1] / .01).astype(int).clip(0, len(s.yy) - 1); a = np.arctan2(q[:, 0], q[:, 2] - s.zc[k]); r = np.hypot(q[:, 0], q[:, 2] - s.zc[k]); s.na = 72; R = np.zeros((len(s.yy), s.na)); np.maximum.at(R, (k, np.round((a + PI) / (2 * PI) * s.na).astype(int) % s.na), r)
        for y in range(len(R)):
            z = R[y] > 0; R[y] = np.interp(np.arange(s.na), np.where(z)[0], R[y][z], period=s.na) if z.sum() > 3 else (R[y - 1] if y else .1)
        s.R = gaussian_filter(R, (1.2, 1.6), mode=('nearest', 'wrap'))
    def at(s, q): return s.V[BASE.group[q['cube_name']]].mean(0) if q.get('cube_name') else np.array(q['default_position'])[[0, 2, 1]] * [1, 1, -1]
    def weights(s, P, k=14, sig=.022): d, i = s.tree.query(P, k); w = np.exp(-(d / sig) ** 2 / 2) + 1e-7; W = np.einsum('nk,nkb->nb', w, s.Wb[i]); return W / W.sum(1, keepdims=True)
    def round(s, y, a):
        """How far the trunk (or both legs together) reaches at height y in direction a (0 in front, +90 degrees to the person's left)."""
        from scipy.ndimage import map_coordinates; y, a = np.broadcast_arrays(np.asarray(y, float), a); R = np.c_[s.R, s.R[:, :1]]; return map_coordinates(R, [np.clip(y / .01, 0, len(R) - 1), ((a + PI) / (2 * PI) * s.na) % s.na], order=1)
    def hull(s, y, a, r): zc = np.interp(y, s.yy, s.zc); return stack([np.sin(a) * r, y, np.cos(a) * r + zc], -1)
    def pose(s, P, W, G): return np.einsum('nb,bij,nj->ni', W, G[:, :3, :3], P) + W @ G[:, :3, 3]
def normals(P, T): n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P); [np.add.at(N, T[:, i], n) for i in range(3)]; return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
def relax(P, T, n, k=.5, keep=None):
    e = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; e = np.r_[e, e[:, ::-1]]; M = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P),) * 2).tocsr(); M.data[:] = 1; M = diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)) @ M; Q = P.copy()
    for _ in range(n): Q = Q + k * (M @ Q - Q) * (1 if keep is None else keep[:, None])
    return Q
def clip(P, T, s, *att):
    """Cuts a triangle mesh along s = 0 and keeps s > 0, with a clean edge. att: more values per point."""
    k = s[T] > 0; n = k.sum(1); keep = T[n == 3]; X = np.concatenate([P, *[a.reshape(len(P), -1) for a in att]], 1); new, ix, F = [], {}, []
    def cutp(a, b):
        q = (min(a, b), max(a, b))
        if q not in ix: t = s[a] / (s[a] - s[b]); new.append(X[a] + (X[b] - X[a]) * t); ix[q] = len(P) + len(new) - 1
        return ix[q]
    for t, f in zip(T[(n == 1) | (n == 2)], k[(n == 1) | (n == 2)]):
        if f.sum() == 1: i = int(np.argmax(f)); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; F.append((a, cutp(a, b), cutp(a, c)))
        else: i = int(np.argmin(f)); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; p, q = cutp(a, b), cutp(a, c); F += [(p, b, c), (p, c, q)]
    X = np.r_[X, np.array(new)] if new else X; T = np.r_[keep, np.array(F, int).reshape(-1, 3)]; u, inv = np.unique(T, return_inverse=True); X = X[u]; out = [X[:, :3], inv.reshape(-1, 3)]; o = 3
    for a in att: m = a.reshape(len(a), -1).shape[1]; out.append(X[:, o:o + m] if a.ndim > 1 else X[:, o]); o += m
    return out


# ---------------------------------------------------------------- the skeleton in motion
def rig(b, pose):
    """pose: bone -> a direction to point in (tuple of 3), or a scipy Rotation added to the parent's; 'curl': fingers; 'root': shift."""
    B = BASE; G = {}; order = []
    def chain(n): p = B.bones[n].get('parent'); (p and p not in order and p in B.bones and chain(p)); n in order or order.append(n)
    [chain(n) for n in B.names]
    for n in order:
        p = B.bones[n].get('parent'); M = G[p] if p in G else np.eye(4); j = b.J[n]; q = pose.get(n); R = np.eye(3); side = n[-2:]
        if n.split('_')[0] in ('index', 'middle', 'ring', 'pinky') and side in ('_l', '_r'): ax = b.J['index_01' + side] - b.J['pinky_01' + side]; ax /= np.linalg.norm(ax); c = pose.get('curl' + side, pose.get('curl', .3)); R = Rot.from_rotvec(ax * c * (-1 if side == '_l' else 1) * (.8 if '01' in n else 1.1) * dict(index=.75, middle=.95, ring=1.1, pinky=1.2)[n.split('_')[0]]).as_matrix()
        elif n.startswith('thumb') and 'curl' in pose: ax = b.J['index_01' + side] - b.J['hand' + side]; ax /= np.linalg.norm(ax); R = Rot.from_rotvec(ax * (.22 if side == '_l' else -.22)).as_matrix()
        elif isinstance(q, Rot): R = q.as_matrix()
        elif isinstance(q, list): R = M[:3, :3].T @ q[0].as_matrix()
        elif q is not None:
            d = M[:3, :3] @ (b.E[n] - j); d /= np.linalg.norm(d); t = np.array(q, float); t /= np.linalg.norm(t); v = np.cross(d, t); c = d @ t; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); R = M[:3, :3].T @ (np.eye(3) + K + K @ K / (1 + c)) @ M[:3, :3]
        L = np.eye(4); L[:3, :3] = R; L[:3, 3] = j - R @ j; G[n] = M @ L
    out = stack([G[n] for n in B.names]); out[:, :3, 3] += pose.get('root', (0, 0, 0)); return out
E_ = lambda x=0, y=0, z=0: Rot.from_euler('xyz', (x, y, z), degrees=True)
FLAT = lambda pitch, yaw=0: [E_(pitch, yaw, 0)]   # a foot set against the ground, whatever the leg does; pitch > 0: toes down
STAND = {'upperarm_l': (.27, -1, .0), 'lowerarm_l': (.10, -1, .22), 'hand_l': (.02, -1, .2), 'upperarm_r': (-.27, -1, .0), 'lowerarm_r': (-.10, -1, .22), 'hand_r': (-.02, -1, .2), 'curl': .34, 'thigh_l': (.075, -1, .0), 'calf_l': (.035, -1, -.05), 'thigh_r': (-.075, -1, .0), 'calf_r': (-.035, -1, -.05), 'foot_l': FLAT(0), 'foot_r': FLAT(0)}
def POSES():
    S = dict(STAND); W = {}
    W['idle'] = {**S, 'pelvis': E_(0, 4, 1.6), 'spine_01': E_(0, -3, -2), 'spine_03': E_(0, -4, -1.2), 'head': E_(2, 9, 0), 'thigh_r': (-.10, -1, .05), 'calf_r': (-.05, -1, -.08), 'thigh_l': (.10, -1, .02), 'root': (.012, -.004, 0)}
    W['walk'] = {**S, 'pelvis': E_(2, -6, 0), 'spine_02': E_(1, 5, 0), 'spine_03': E_(1, 5, 0), 'head': E_(-2, -4, 0), 'thigh_l': (.05, -1, .40), 'calf_l': (.03, -1, .20), 'foot_l': FLAT(-12), 'thigh_r': (-.06, -1, -.20), 'calf_r': (-.02, -1, -.80), 'foot_r': FLAT(38), 'upperarm_l': (.24, -1, -.34), 'lowerarm_l': (.12, -1, -.05), 'hand_l': (.05, -1, .05), 'upperarm_r': (-.24, -1, .32), 'lowerarm_r': (-.05, -.86, .62), 'hand_r': (0, -.8, .6), 'root': (0, -.052, 0)}
    W['run'] = {**S, 'pelvis': E_(9, -9, 0), 'spine_02': E_(5, 8, 0), 'spine_03': E_(3, 9, 0), 'head': E_(-10, -7, 0), 'thigh_l': (.05, -.72, .72), 'calf_l': (.03, -1, -.12), 'foot_l': FLAT(8), 'thigh_r': (-.06, -1, -.42), 'calf_r': (-.02, -.46, -1), 'foot_r': FLAT(98), 'upperarm_l': (.3, -.86, -.62), 'lowerarm_l': (.05, -.42, .9), 'hand_l': (-.05, -.2, .95), 'upperarm_r': (-.3, -.9, .42), 'lowerarm_r': (.22, .2, 1), 'hand_r': (.25, .35, .9), 'curl': 1.05, 'root': (0, .045, 0)}
    W['talk'] = {**W['idle'], 'head': E_(-2, -8, 4), 'upperarm_r': (-.36, -1, .34), 'lowerarm_r': (.06, -.05, 1), 'hand_r': (.16, .22, 1), 'curl_r': .14, 'upperarm_l': (.32, -1, .14), 'lowerarm_l': (-.18, -.5, .82), 'hand_l': (-.2, -.25, .9), 'curl_l': .25}
    W['stand'] = S; return W


# ---------------------------------------------------------------- pieces of clothing
class Piece:
    def __init__(s, name, P, F, mat, col, W=None, bone=None, thick=0., sub=0, tone=None): s.name, s.P, s.F, s.mat, s.col, s.W, s.bone, s.thick, s.sub, s.tone = name, np.asarray(P, float), np.asarray(F), mat, col, W, bone, thick, sub, tone
def quads(n, k, wrap=False): i, j = np.meshgrid(np.arange(n - 1), np.arange(k if wrap else k - 1), indexing='ij'); return stack([i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j], -1).reshape(-1, 4)
def lathe(prof, n=64, c=(0, 0, 0), wob=None):
    p = np.array(prof, float); a = np.arange(n) * 2 * PI / n; X = stack([p[:, None, 0] * np.sin(a), np.repeat(p[:, 1:2], n, 1), p[:, None, 0] * np.cos(a)], -1); X = wob(X, a) if wob else X; return X.reshape(-1, 3) + c, quads(len(p), n, True)
def tube(pts, r, n=10):
    P = np.asarray(pts, float); r = np.broadcast_to(r, len(P)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; u = np.cross(T, (0, 1., 0)); l = np.linalg.norm(u, axis=1); u[l < .1] = np.cross(T[l < .1], (1., 0, 0)); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(u, T); a = np.arange(n) * 2 * PI / n; return (P[:, None] + (u[:, None] * np.cos(a)[None, :, None] + v[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]).reshape(-1, 3), quads(len(P), n, True)
def ball(c, r, n=14): a = np.linspace(0, PI, n); r = np.broadcast_to(r, 3); X, F = lathe(np.c_[np.sin(a), np.cos(a)], n * 2); return X * r + c, F
def merge(items): off, P, F = 0, [], []; [(P.append(p), F.append(f + sum(len(q) for q in P[:-1]))) for p, f in items]; return np.concatenate(P), np.concatenate(F)

class Dress:
    """Dresses one body; keeps the pieces."""
    def __init__(s, b): s.b, s.out, s.show = b, [], []; s.wy = b.J['spine_01'][1] + .035
    def add(s, name, P, F, mat, col, bone=None, W=None, **k): W = None if bone else (s.b.weights(P) if W is None else W); s.out.append(Piece(name, P, F, mat, col, W, bone, **k)); return s.out[-1]
    def along(s, P, a, b): d = s.b.J[b] - s.b.J[a]; return ((P - s.b.J[a]) @ d) / (d @ d)
    def span(s, up, turn):
        """The trunk as stiff cloth goes over it: hollows bridged over up metres and turn degrees."""
        from scipy.ndimage import maximum_filter; b = s.b; M = maximum_filter(b.R, (max(1, int(up / .01)), max(1, int(turn / 5))), mode=('nearest', 'wrap')); return gaussian_filter(M, (max(1, up / .035), max(1, turn / 16)), mode=('nearest', 'wrap'))
    def shell(s, name, field, off, mat, col, ease=12, thick=.003, seed=1, bridge=None, push=True, **k):
        """A garment cut from the body where field(P, arm) > 0. off(P, N): how far it stands off, folds included."""
        b = s.b; f = field(b.P, b.arm); P, T, W, N = clip(b.P, b.T, f, b.W2, b.N); Q = relax(P, T, ease); N = normals(Q, T); d = ((P - Q) * N).sum(1); Q = Q + N * (np.maximum(d, 0) * push * (1 if not bridge else step(.05, .4, W[:, b.limb].sum(1))) + off(Q, N))[:, None]
        if bridge:
            from scipy.ndimage import map_coordinates; H = s.span(*bridge[:2]); H = np.c_[H, H[:, :1]]; zc = np.interp(Q[:, 1], b.yy, b.zc); a = np.arctan2(Q[:, 0], Q[:, 2] - zc); r = np.hypot(Q[:, 0], Q[:, 2] - zc); h = map_coordinates(H, [np.clip(Q[:, 1] / .01, 0, len(H) - 1), ((a + PI) / (2 * PI) * b.na) % b.na], order=1); tr = 1 - step(.05, .4, W[:, b.limb].sum(1)); fr = step(1.5, .9, np.abs(a)); lim = step(bridge[2] + .03, bridge[2] - .05, Q[:, 1]); g = np.maximum(h + off(Q, N) - r, 0) * tr * fr * lim; Q[:, 0] += np.sin(a) * g; Q[:, 2] += np.cos(a) * g; Q = Q + (relax(Q, T, 6) - Q) * (tr * fr * lim)[:, None]
        W = W / W.sum(1, keepdims=True); p = s.add(name, Q, T, mat, col, W=W, thick=thick, **k); p.trunk = W[:, b.limb].sum(1) < .35; return p
    def arms(s, P):
        """Along the arm: 0 shoulder, 1 elbow, 2 wrist; -1 for the trunk."""
        t = np.full(len(P), -1.)
        for q in ('_l', '_r'): sd = (P[:, 0] > 0) == (q == '_l'); u, v = s.along(P, 'upperarm' + q, 'lowerarm' + q), s.along(P, 'lowerarm' + q, 'hand' + q); w = np.where(u < 1, u, 1 + np.clip(v, 0, 9)); t = np.where(sd, w, t)
        return t
    def folds(s, P, amp, seed=1, size=.035):
        """Creases: long across a limb, shorter on the trunk, most at the elbow."""
        t = s.arms(P); arm = step(.05, .3, t) * (np.abs(P[:, 0]) > .1); q = np.where(P[:, 0] > 0, 1, -1); e = np.exp(-((t - 1.) / .28) ** 2) + .55 * np.exp(-((t - .12) / .2) ** 2) + .5 * step(1.6, 2, t); w = noise(P / .05, seed) * 1.2; L = np.linalg.norm(s.b.J['lowerarm_l'] - s.b.J['upperarm_l']); r1 = 1 - np.abs(np.sin(t * L / size * PI * .75 + w * 2 + q)); a = r1 ** 2.2 * (.35 + e) * arm; g = 1 - np.abs(noise(P / np.array([.10, .045, .10]), seed + 3)) * 2.2; return amp * (a * 1.3 + .45 * np.clip(g, 0, 1) ** 2 * (1 - arm) + .3 * fbm(P / .06, 3, seed + 5))
    def hang(s, name, y0, y1, r, mat, col, a0=-PI, a1=PI, n=400, m=90, legs=.55, **k):
        """Cloth that hangs round the body from y0 down to y1 (numbers, or functions of the angle). r(y, a, t): distance from the middle."""
        wrap = a1 - a0 > 2 * PI - 1e-3; a = np.linspace(a0, a1, n, endpoint=not wrap); t = np.linspace(0, 1, m)[:, None]; Y0, Y1 = (f(a) if callable(f) else np.full(n, f) for f in (y0, y1)); y = Y0 + (Y1 - Y0) * t; AA = np.broadcast_to(a, y.shape); P = s.b.hull(y, AA, r(y, AA, np.broadcast_to(t, y.shape))).reshape(-1, 3); return s.add(name, P, quads(m, n, wrap), mat, col, W=s.skirt(P, legs), **k)
    def skirt(s, P, legs): b = s.b; W = np.zeros((len(P), len(b.i))); hip = b.J['thigh_l'][1]; k = legs * step(hip + .06, hip - .32, P[:, 1]); l = step(-.17, .17, P[:, 0]); lo = .32 * step(b.J['calf_l'][1] + .1, .1, P[:, 1]); W[:, b.i['pelvis']] = 1 - k; W[:, b.i['thigh_l']] = k * l * (1 - lo); W[:, b.i['thigh_r']] = k * (1 - l) * (1 - lo); W[:, b.i['calf_l']] = k * l * lo; W[:, b.i['calf_r']] = k * (1 - l) * lo; return W
    # -- shared parts of the kit
    def hose(s, y0, y1, off, mat, col, wr=.0012, name='hose', seed=4):
        b = s.b; an = b.J['foot_l'][1]; knee = b.J['calf_l'][1]; s.shell(name, lambda P, a: np.minimum(np.minimum(y0 - P[:, 1], P[:, 1] - y1), .3 - a), lambda P, N: off + wr * (1.4 * (1 - np.abs(np.sin(P[:, 1] / .021 + 2.4 * noise(P / .045, seed) + P[:, 0] * 9))) ** 2 * (.25 + np.exp(-((P[:, 1] - an - .06) / .07) ** 2) + .8 * np.exp(-((P[:, 1] - knee + .04) / .06) ** 2)) + .5 * noise(P / .05, seed)), mat, col, 3, .0015)
    def shoes(s, col, tie=True):
        b = s.b; out = []
        for q in ('_l', '_r'):
            sg = 1 if q == '_l' else -1; an, to = b.J['foot' + q], b.E['ball' + q]; foot = b.P[(b.P[:, 1] < .10) & (b.P[:, 0] * sg > 0)]; z0, z1 = foot[:, 2].min() - .008, foot[:, 2].max() + .016; t = np.linspace(0, 1, 60); Z = z0 + (z1 - z0) * (1 - np.cos(t * PI)) / 2; cx, hw = [], []
            for z in Z: k = foot[np.abs(foot[:, 2] - np.clip(z, z0 + .02, z1 - .03)) < .014]; cx.append((k[:, 0].max() + k[:, 0].min()) / 2); hw.append((k[:, 0].max() - k[:, 0].min()) / 2)
            cx, hw = gaussian_filter1d(cx, 3), gaussian_filter1d(hw, 3) + .007; e = np.clip((Z - z0) / .045, 0, 1); f = np.clip((z1 - Z) / .085, 0, 1); hw = hw * np.sqrt(1 - (1 - e) ** 2) * (1 - (1 - f) ** 2.4) ** .5; u = (Z - z0) / (z1 - z0); top = np.interp(u, [0, .06, .2, .36, .52, .7, .86, .96, 1], [.045, .080, .083, .092, .080, .060, .047, .035, .016]); top = gaussian_filter1d(top, 2); a = np.arange(48) * 2 * PI / 48; sx = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .72; cy = np.cos(a); Y = np.where(cy > 0, .022 + (top[:, None] - .022) * np.abs(cy) ** .85, .022 - .021 * np.abs(cy) ** .35)
            X = cx[:, None] + sx * hw[:, None]; P = stack([X, Y, np.repeat(Z[:, None], 48, 1)], -1); cr = np.exp(-((u - .62) / .07) ** 2)[:, None] * np.maximum(cy, 0); P[..., 1] += .0022 * np.sin(Z[:, None] * 520 + 2 * np.sin(a) * 2) * cr; s.add('shoe' + q, P.reshape(-1, 3), quads(60, 48, True), 'leather', col, sub=1)
            so = []; k = np.linspace(0, 1, 60)
            for yy, gr in ((.0, .004), (.0095, .0055)): so.append(stack([np.c_[cx + hw + gr, cx - hw - gr].T, np.full((2, 60), yy), stack([Z, Z])], -1))
            L = [np.concatenate([w[0], w[1][::-1]]) for w in so]; P = stack(L); s.add('sole' + q, P.reshape(-1, 3), quads(2, 120, True), 'leather', (.05, .035, .025)); hz = Z < z0 + .075; h = np.concatenate([so[1][0][hz], so[1][1][hz][::-1]]); 
            if tie: c = np.array([np.interp(z0 + .47 * (z1 - z0), Z, cx), .088, z0 + .47 * (z1 - z0)]); [s.add('tie' + q, *tube([c + np.array([d * .028 * w ** 1, .004 + .011 * math.sin(PI * w), .02 * w * abs(d)]) for w in np.linspace(0, 1, 9)], np.interp(np.linspace(0, 1, 9), [0, .3, 1], [.003, .0042, .0022]), 7), 'leather', col) for d in (-1, 1)]; s.add('strap' + q, *merge([tube([np.array([cx[i] + math.sin(w) * (hw[i] + .002), .03 + (top[i] - .028) * max(0, math.cos(w)) ** .8 + .003, Z[i]]) for w in np.linspace(-1.5, 1.5, 21)], .0036, 8) for i in (int(60 * .46),)]), 'leather', col)
    def ruff(s, r0=.058, r1=.095, n=34, y=None, col=(.86, .83, .76), tilt=.35, h=.013, dz=.004):
        c = (s.b.J['neck_01'] + s.b.J['head']) / 2; y = c[1] - .0 if y is None else y; a = np.arange(1400) * 2 * PI / 1400; t = np.linspace(0, 1, 14)[:, None]; R = r0 + (r1 - r0) * t; w = np.sin(a * n + .3 * np.sin(a * 5)); P = stack([np.sin(a) * R * .96 + .0025 * np.cos(a * n) * t, y + h * w * (.35 + .65 * t) * (1 + .12 * np.sin(3 * a + 1)) + .014 * t - tilt * (np.cos(a) * R) * .5, np.cos(a) * R + c[2] + dz + 0 * t], -1); return s.add('ruff', P.reshape(-1, 3), quads(14, 1400, True), 'linen', col, W=s.b.weights(P.reshape(-1, 3) * [.55, 1, .55] + [0, 0, .45 * c[2]], 14, .05), thick=.0008)
    def buttons(s, xz, col, r=.0068, mat='metal'):
        s.add('buttons', *merge([ball(p, (r, r, r * .7), 9) for p in xz]), mat, col)
    def surface(s, piece, a, y, out=0.):
        """The point of a garment in direction a at height y, seen from the middle of the body."""
        P = piece.P[piece.trunk] if hasattr(piece, 'trunk') else piece.P; zc = np.interp(y, s.b.yy, s.b.zc); k = np.abs(P[:, 1] - y) < .012; Q = P[k]; an = np.arctan2(Q[:, 0], Q[:, 2] - zc); d = np.abs((an - a + PI) % (2 * PI) - PI); i = np.where(d < .09)[0]; i = i if len(i) else np.argsort(d)[:5]; r = np.hypot(Q[i, 0], Q[i, 2] - zc).max() + out; return np.array([math.sin(a) * r, y, math.cos(a) * r + zc])
    def band(s, y, h, out, mat, col, over=None, name='belt', thick=.004, dip=0.):
        a = np.arange(240) * 2 * PI / 240; r = np.array([np.hypot(*(s.surface(over, q if q < PI else q - 2 * PI, y) - [0, y, np.interp(y, s.b.yy, s.b.zc)])[[0, 2]]) for q in a[::4]]) if over else s.b.round(y, (a[::4] + PI) % (2 * PI) - PI); r = gaussian_filter1d(np.maximum(r, gaussian_filter1d(r, 4, mode='wrap')), 1.5, mode='wrap'); r = np.interp(a, np.r_[a[::4], 2 * PI], np.r_[r, r[0]]) + out; t = np.linspace(-.5, .5, 9)[:, None]; yy = y + t * h - dip * np.cos(a); P = s.b.hull(yy, np.broadcast_to(a, yy.shape), r + .002 * (1 - (2 * t) ** 2)); s.add(name, P.reshape(-1, 3), quads(9, 240, True), mat, col, thick=thick); return lambda q, dy=0, o=0: s.b.hull(np.array(y + dy - dip * math.cos(q)), np.array(q), np.interp(q % (2 * PI), a, r, period=2 * PI) + o)
    def eyes_plain(s, iris):
        for g in ('helper-l-eye', 'helper-r-eye'):
            i = BASE.group[g]; m = np.full(len(s.b.V), -1); m[i] = np.arange(len(i)); s.add('eye', s.b.V[i], m[BASE.F[BASE.G == g]], 'eye', iris, bone='head', sub=2); P = s.b.V[i]; s.out[-1].c = ((P.max(0) + P.min(0)) / 2, np.ptp(P[:, 0]) / 2)
    def face(s, skins, tone, eye, brow, age=0., lips=None, flush=.5, contrast=1., style='eyebrow009', n=900, grey=0., lash=1.):
        """Skin, lines, eyes, lashes and brows of this person (faces.py)."""
        b = s.b; m = s.marks = faces.Marks(b, BASE.group, DATA); s.tint = faces.tint(b, m, skins, tone, contrast, lips, flush); s.cuts, s.age = faces.lines(m, age), age
        P, F, U = faces.proxy(b, f'{faces.ASSETS}/proxies/eyes/HighPolyEyes/HighPolyEyes.json'); k = np.linalg.norm(U.mean(1) - (.935, .07), axis=1) > .08; F, U = F[k], U[k]; s.add('eyeball', P, F, 'eyeball', eye, bone='head'); s.out[-1].uv = U
        P, F, U = faces.proxy(b, f'{faces.ASSETS}/proxies/eyelashes/Eyelashes01/Eyelashes01.json'); s.add('lashes', P, F, 'lash', (.02, .015, .01), bone='head'); s.out[-1].uv = U
        X, c = faces.brow_hairs(b, m, n, brow, style, grey=grey); s.out.append(Hair('brow', X, c, .00008))
    def cover(s, f): s.show.append(f)
HAIR = []
class Hair:
    """Strands with their own bones' weights: root points and a rule how each falls."""
    def __init__(s, name, P, col, r=.00006, bone='head', W=None): s.name, s.P, s.col, s.r, s.bone, s.W = name, P, col, r, bone, W
def sample(b, f, n, seed=1):
    r = np.random.default_rng(seed); t = b.T[(f(b.P)[b.T] > 0).all(1)]; q = b.P[t]; w = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1); i = r.choice(len(t), n, p=w / w.sum()); u, v = r.random((2, n)); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]; W = stack([1 - u - v, u, v], -1); P = (q[i] * W[..., None]).sum(1); N = (b.N[t[i]] * W[..., None]).sum(1); return P, N / np.linalg.norm(N, axis=1)[:, None], r
def head_marks(b):
    e = b.V[BASE.group['helper-l-eye']].mean(0); top = b.P[:, 1].max(); H = b.P[b.P[:, 1] > e[1] - .13]; front = H[np.abs(H[:, 0]) < .004][:, 2].max(); return e, top, front
def scalp(b, low=.0):
    """Above 0 where the hair of the head grows."""
    e, top, front = head_marks(b); c = b.J['head'][2]
    return lambda P: np.minimum(np.where(P[:, 2] > e[2] - .055, (P[:, 1] - (e[1] + .058 - .35 * np.maximum(0, np.abs(P[:, 0]) - .03))) * 1., np.where(P[:, 2] > c + .015, P[:, 1] - (e[1] + .012), P[:, 1] - (e[1] - .062 - low))), 1.)
def strands(b, dress, name, f, n, length, col, curl=0., clump=.012, seed=1, down=1., out=.004, spread=.4, r=.00006, k=9, side=None, lock=0):
    P, N, g = sample(b, f, n, seed); L = length(P, g) if callable(length) else np.full(n, length) * g.uniform(.7, 1.1, n); s = np.linspace(0, 1, k); e, top, _ = head_marks(b); c = np.array([0, e[1], b.J['head'][2] + .02]); d = N.copy(); X = [P]; cl = stack([noise(P / clump, seed + i) for i in range(3)], -1); ph = noise(P / clump / 1.2, seed + 8) * 9; fr = 2 * PI / .042; v = d * 1.
    for i in range(1, k):
        w = s[i]; q = X[-1]; fr_ = step(c[2] - .005, c[2] + .035, q[:, 2]) * step(e[1] + .075, e[1] + .045, q[:, 1]); sd = np.where(np.abs(P[:, 0]) > .004, np.sign(P[:, 0]), np.sign(cl[:, 0])); v = v + np.array([0, -down * .55, 0]) + np.stack([sd * fr_ * 1.1 * (np.abs(q[:, 0]) < .085), 0 * fr_, -1.0 * fr_], -1) * (L > .08)[:, None]; q = X[-1] + v / np.linalg.norm(v, axis=1)[:, None] * (L / (k - 1))[:, None]; h = q - c; ins = np.linalg.norm(h / [.082, .125, .1], axis=1); dd, ii = b.kd.query(q); nn = b.N[ii]; dep = ((q - b.P[ii]) * nn).sum(1); q = q + nn * np.maximum(0, out * (1 + 3 * w) - dep)[:, None]; X.append(q)
    X = stack(X, 1); X = X + (cl * spread * .06)[:, None] * (s ** 1.2)[None, :, None] * L[:, None, None] / .1; 
    if curl: t = s[None] * L[:, None] * fr + ph[:, None]; amp = curl * np.minimum(1, s * 3)[None]; X = X + stack([np.cos(t) * amp, 0 * t, np.sin(t) * amp], -1)
    path = X
    if lock:   # hair falls in locks: each strand joins the nearest of n / lock leaders on the way down
        lead = g.choice(n, max(1, n // lock), replace=False); _, j = cKDTree(P[lead]).query(P); w = .92 * step(.02, .35, s)[None, :, None]; rd = g.normal(size=(n, 3)); rd *= (g.random(n) ** .4 / np.linalg.norm(rd, axis=1))[:, None]; X = X * (1 - w) + (X[lead[j]] + rd[:, None] * (.0085 * (1 - .6 * s ** 2))[None, :, None]) * w
    X = X + g.normal(0, .0007 if curl else .0006, (n, 1, 3)) * s[None, :, None] * 3; HC = np.array(col) * (1 + .22 * g.normal(size=n)[:, None]) * (1 + .25 * noise(P / .01, seed + 20))[:, None]; dress.out.append(Hair(name, X, np.clip(HC, .001, 1), r)); dress.out[-1].path = path


# ---------------------------------------------------------------- the three
def breeches(D, y1, full, mat, col, name, panes=0, lining=None, wave=.004, n=300, gather=26):
    """Two round legs from the waist: trunk hose with panes, or loose breeches."""
    b = D.b; y0 = D.wy + .005; hip = b.J['thigh_l'][1]
    for q in ('_l', '_r'):
        sg = 1 if q == '_l' else -1; h, k = b.J['thigh' + q], b.J['calf' + q]; T = np.linspace(0, 1, 90)[:, None]; a = np.arange(n) * 2 * PI / n; y = y0 + (y1 - y0) * T; u = np.clip((h[1] - y) / (h[1] - k[1]), 0, 1); ax = h + (k - h) * u[..., None]; ax = ax[:, 0]; top = step(.38, 0, T); cx = ax[:, None, 0] * (1 - top[:, 0:1] * .45); cz = ax[:, None, 2] * (1 - top) + np.interp(y0, b.yy, b.zc) * top
        leg = b.P[(b.P[:, 0] * sg > 0) & (b.arm < .3)]; rr = [];
        for yy, c0, z0 in zip(y[:, 0], cx[:, 0], cz[:, 0]): z = leg[np.abs(leg[:, 1] - yy) < .012]; rr.append(max(np.percentile(np.hypot(z[:, 0] - c0, z[:, 2] - z0), 92), .05) if len(z) else .09)
        rr = gaussian_filter1d(rr, 4)[:, None]; tt = T; puff = full * np.sin(PI * np.clip(tt, 0, 1) ** (1.15 if panes else .72)) ** .8 * (1 if panes else (.05 + .95 * step(0, .55, tt))); sq = 1 + .10 * np.cos(2 * a); inner = np.where(np.sin(a) * sg < 0, 1 - .16 * np.abs(np.sin(a)) * step(.9, .3, T), 1); base = (rr * (1 - .16 * step(.88, 1, T) * (0 if panes else 1)) + .006 + puff) * inner * sq
        ga = a * gather + 1.2 * np.sin(a * 3); gath = wave * np.sin(ga) * (np.exp(-(tt / .16) ** 2) + np.exp(-((1 - tt) / .14) ** 2) + .3) + .35 * full * .2 * noise(stack([np.sin(a) * 2.2 + 0 * tt, tt * 3.2, np.cos(a) * 2.2 + 0 * tt + sg * 3], -1), 9)
        def make(r, F=None):
            X = stack([cx + np.sin(a) * r, y + 0 * a, cz + np.cos(a) * r], -1)
            if not panes: zc = np.interp(y, b.yy, b.zc); w = np.arctan2(X[..., 0], X[..., 2] - zc); q = np.hypot(X[..., 0], X[..., 2] - zc); lim = b.round(X[..., 1], w) + .012 + .16 * step(0, .55, T); k = np.minimum(1, lim / q); X[..., 0] *= k; X[..., 2] = zc + (X[..., 2] - zc) * k   # gathered in at the waist
            return X.reshape(-1, 3), quads(90, n, True) if F is None else F
        def wt(P): W = np.zeros((len(P), len(b.i))); t = step(hip + .07, hip - .16, P[:, 1]); W[:, b.i['pelvis']] = 1 - t; W[:, b.i['thigh' + q]] = t; kn = step(k[1] + .03, k[1] - .05, P[:, 1]); W[:, b.i['thigh' + q]] -= t * kn; W[:, b.i['calf' + q]] += t * kn; return W
        if panes:
            fr = (a / (2 * PI) * panes) % 1; gap = .5 + .5 * np.cos((fr - .5) * 2 * PI); open_ = .045 + .20 * np.sin(PI * T[:, 0]) ** 1.2; X, F = make(base + .010 * np.sin(PI * np.clip((fr - .1) / .8, 0, 1)) ** .5 * np.sin(PI * T) ** .5 + gath * .5); j = np.arange(n); mid = (np.abs(((j + .5) / n * panes) % 1 - .0) < 9); f2 = ((j + .5) / n * panes) % 1; d = np.minimum(f2, 1 - f2); keep = (d[None] > open_[:-1, None] / 2).ravel(); D.add(name + q, X, F[keep], mat, col, W=wt(X), thick=.004); L = make(base - .012 + .006 * np.sin(a * 46 + 1.5 * np.sin(T * 6)) + .003 * noise(stack([a * 6 + 0 * T, T * 9 + 0 * a, 0 * a + 0 * T], -1), 3)); D.add('lining' + q, *L, 'linen', lining, W=wt(L[0]), thick=.001)
            e = [];
            for p in range(panes):
                for sgn in (-1, 1): ang = 2 * PI * ((p + sgn * open_ / 2) / panes); i = (ang / (2 * PI) * n); r0 = np.array([np.interp(i_, np.arange(n), X.reshape(90, n, 3)[ti, :, 0], period=n) for ti, i_ in enumerate(i)]); z = np.array([np.interp(i_, np.arange(n), X.reshape(90, n, 3)[ti, :, 2], period=n) for ti, i_ in enumerate(i)]); e.append(tube(stack([r0, y[:, 0], z], -1)[2:-2], .0022, 6))
            E = merge(e); D.add('guard' + q, *E, mat, tuple(np.array(col) * .55), W=wt(E[0]))
        else: r = base + gath + .012 * full / .05 * np.clip(1 - np.abs(noise(stack([np.sin(a) * 1.4 + 0 * T, T * 5 - .0 * a, np.cos(a) * 1.4 + 0 * T + 5 * sg], -1), 12)) * 2.4, 0, 1) ** 2 * step(.2, .7, T); X, F = make(r); D.add(name + q, X, F, mat, col, W=wt(X), thick=.003)
        cb = make(rr * inner * (.97 if not panes else 1.0) + .009 + .0015 * np.sin(a * 40)); G = cb[0].reshape(90, n, 3)[-6:] - [0, .0, 0]; G = G + stack([0 * G[..., 0], np.linspace(.012, -.014, 6)[:, None] + 0 * G[..., 0], 0 * G[..., 0]], -1); D.add('band' + q, G.reshape(-1, 3), quads(6, n, True), mat, tuple(np.array(col) * .75), W=wt(G.reshape(-1, 3)), thick=.003)
def peplum(D, over, h, mat, col, tabs=8, flare=.045, a_gap=.02):
    b = D.b; a = np.linspace(-PI, PI, 720, endpoint=False); y0 = D.wy; r0 = np.array([np.hypot(*(D.surface(over, q, y0 + .006) - [0, 0, np.interp(y0, b.yy, b.zc)])[[0, 2]]) for q in a[::12]]); r0 = np.interp(a, np.r_[a[::12], PI], np.r_[r0, r0[0]]); fr = ((a + PI) / (2 * PI) * tabs) % 1; t = np.linspace(0, 1, 24)[:, None]; y = y0 + .004 - h * t - .012 * t * np.cos(a); low = np.maximum(b.round(y, a) + .02 + .022 * t, r0 + .004 + flare * t ** .8); P = b.hull(y, np.broadcast_to(a, y.shape), low + .004 * np.sin(PI * fr) * t + .002 * noise(stack([a * 7 + 0 * t, t * 4 + 0 * a, 0 * t + 0 * a], -1), 2)); d = np.minimum(fr, 1 - fr); m = np.repeat((np.roll(d, -1) + d)[None] / 2, 23, 0) > .010 + .02 * t[:-1]; D.add('peplum', P.reshape(-1, 3), quads(24, 720, True)[m.ravel()], mat, col, W=D.skirt(P.reshape(-1, 3), .3), thick=.005)
def apron(D, over, y0, y1, half, mat, col, out=.012, waves=9, amp=.010, seed=3):
    b = D.b
    def r(y, a, t): f = over(y, a); w = np.sin(a * waves / half * 1.7 + 1.3 * np.sin(a * 3 + seed)) * amp * t ** .8 + .0035 * np.sin(a * 62 / half + 2 * np.sin(a * 5)) * np.exp(-t * 7) + .006 * t * noise(stack([a * 3, t * 3, 0 * a], -1), seed); return f + out + w + .012 * t
    return D.hang('apron', y0, lambda a: y1 + .006 * np.sin(a * 5 + 1), r, mat, col, -half, half, 360, 110, .62, thick=.0016)

EYES = {'eye-height1-decr': .35, 'eye-height2-decr': .55, 'eye-height3-decr': .35}   # lids at rest, not wide open
def kit():
    """Kit Merriweather: a gentleman captain of about 27; tall narrow-brimmed hat, long dark curls, slashed doublet, paned trunk hose, cloak on the left shoulder."""
    b = Body('male', 1.78, .12, .62, .44, {'african': .42, 'caucasian': .34, 'asian': .24}, {'nose-scale-horiz-decr': .35, 'chin-prominent-incr': .25, 'chin-bones-incr': .25, 'cheek-bones-incr': .35, 'head-fat-decr': .35, 'head-oval': .3, **{k: v * .4 for k, v in EYES.items()}, 'eyebrows-trans-up': .6, 'eye-corner2-up': .3, 'mouth-angles-up': .8, 'mouth-lowerlip-volume-incr': .45, 'mouth-upperlip-volume-incr': .15, 'mouth-cupidsbow-incr': .4, 'nose-point-up': .15, 'nose-hump-incr': .15, 'chin-width-incr': .2, 'asym-mouth-1-l': .35, 'asym-brown-1-r': .5, 'asym-nose-1-l': .3}); D = Dress(b); J = b.J; och, red, blue, white = lin('#99712f'), lin('#6e1d1a'), lin('#1f2c4c'), (.78, .75, .68)
    ny = J['neck_01'][1] + .028; wr = lambda P: D.arms(P); body = lambda P, a: np.minimum(np.minimum(P[:, 1] - (D.wy - .012) + 9 * (a > .5), 1.93 - np.where(a > .3, wr(P), 0)), ny - P[:, 1] + .22 * (P[:, 2] - J['neck_01'][2]) * -1 + 9 * (a > .4))
    qu = lambda P: .0016 * np.exp(-(((np.abs(P[:, 0]) - (.045 + .28 * np.clip(P[:, 1] - D.wy, 0, 1))) / .0035) ** 2)) * (P[:, 2] > 0)
    T = D.shell('doublet', body, lambda P, N: .011 + .010 * np.exp(-((P[:, 1] - D.wy - .10) / .09) ** 2) * np.clip(N[:, 2], 0, 1) + D.folds(P, .0045, 1) - qu(P) - .003 * np.exp(-(P[:, 0] / .0022) ** 2) * (P[:, 2] > J['spine_02'][2]), 'wool', och, 26, .004, bridge=(.12, 35, J['upperarm_l'][1] - .02)); D.buttons([D.surface(T, 0, y, .002) for y in np.linspace(D.wy + .025, ny - .02, 15)], lin('#8a6425'))
    # collar, wings on the shoulders, slashes with linen puffs
    c = J['neck_01']; a = np.linspace(.10, 2 * PI - .10, 160); t = np.linspace(0, 1, 10)[:, None]; rad = .066 - .004 * t; P = stack([np.sin(a) * rad, ny - .012 + .046 * t + .006 * np.cos(a) * -1 - .018 * np.cos(a) * (1 - t), np.cos(a) * rad * 1.02 + c[2] + .012 + .010 * t], -1); D.add('collar', P.reshape(-1, 3), quads(10, 160), 'wool', och, W=b.weights(P.reshape(-1, 3), 14, .04), thick=.004); D.ruff(.060, .110, 26, ny + .014, h=.0125, dz=.016)
    for q, sg in (('_l', 1), ('_r', -1)):
        s0, e0 = J['upperarm' + q], J['lowerarm' + q]; d = (e0 - s0) / np.linalg.norm(e0 - s0); up = np.cross(d, (0, 0, 1.)) * -sg; up /= np.linalg.norm(up); up = up if up[1] > 0 else -up; fw = np.cross(d, up); w = np.linspace(-1.9, 1.9, 60); t = np.linspace(0, 1, 9)[:, None]; R = .064; X = s0 + d * (-.012 + (.045 * np.cos(w / 1.25) ** 1)[None] * t)[..., None] + (np.cos(w)[None] * (R + .012 * t))[..., None] * up + (np.sin(w)[None] * (R + .006 * t))[..., None] * fw; D.add('wing' + q, X.reshape(-1, 3), quads(9, 60), 'wool', och, W=b.weights(X.reshape(-1, 3), 14, .035), thick=.005)
        pf = []
        for lo, hi, n, rr in ((.22, .52, 6, .058), (.56, .86, 6, .054)):
            for k in range(n):
                w0 = -1.9 + 3.8 * (k + .5) / n; L = np.linalg.norm(e0 - s0); mid = s0 + d * L * (lo + hi) / 2 + (up * math.cos(w0) + fw * math.sin(w0)) * (rr - .001); B, F = ball((0, 0, 0), (1, 1, 1), 16); nr = up * math.cos(w0) + fw * math.sin(w0); tg = np.cross(d, nr); B = mid + d * (B[:, 1:2] * L * (hi - lo) * .46) + nr * (B[:, 2:3] * (.0065 + .0012 * np.sin(B[:, 1:2] * 9))) + tg * (B[:, 0:1] * .0085); pf.append((B, F))
        P, F = merge(pf); D.add('puff' + q, P, F, 'linen', white, W=b.weights(P, 14, .03)); 
        P, F = merge([tube(s0 + (e0 - s0) * v + stack([up * math.cos(w) * .062 + fw * math.sin(w) * .062 for w in np.linspace(0, 2 * PI, 41)]), .0052, 8) for v in (.17, .54, .90)]); D.add('cord' + q, P, F, 'wool', tuple(np.array(och) * .8)); wj, hj = J['lowerarm' + q], J['hand' + q]; g = (hj - wj) / np.linalg.norm(hj - wj); u = np.cross(g, (0, 0, 1.)); u /= np.linalg.norm(u); v = np.cross(g, u); w = np.arange(420) * 2 * PI / 420; t = np.linspace(0, 1, 8)[:, None]; R = .031 + .012 * t; X = hj - g * .022 + g * (.022 * t + .004 * np.sin(w * 20) * t)[..., None] * 1. + (np.cos(w) * R)[..., None] * u + (np.sin(w) * R * .8)[..., None] * v; D.add('cuff' + q, X.reshape(-1, 3), quads(8, 420, True), 'linen', white, W=b.weights(X.reshape(-1, 3), 14, .03), thick=.0008)
    peplum(D, T, .115, 'wool', och, 8, .085); at = D.band(D.wy + .004, .034, .006, 'leather', lin('#3d2616'), T); p = at(.0, 0, .006); bk = [tube(p + np.array([[-.024, -.021, 0], [.024, -.021, 0], [.024, .021, 0], [-.024, .021, 0], [-.024, -.021, 0]]), .0032, 8), tube([p + [-.024, 0, .003], p + [.02, 0, .005]], .0022, 6)]; D.add('buckle', *merge(bk), 'metal', lin('#9a7434'))
    pp = at(-1.35, -.075, .022); B, F = ball((0, 0, 0), (.026, .058, .05), 24); B[:, 1] = np.where(B[:, 1] > .03, .03 + (B[:, 1] - .03) * .4, B[:, 1]); D.add('pouch', B + pp, F, 'leather', lin('#4a3020'), W=D.skirt(B + pp, .25)); D.add('strap', *tube([at(-1.35, .015, .008), at(-1.35, -.02, .016), pp + [-.012, .038, 0]], .006, 8), 'leather', lin('#33200f'))
    th = J['thigh_l'][1]; kn = J['calf_l'][1]; breeches(D, th - .175, .058, 'velvet', red, 'trunk', 9, (.70, .64, .52), .005); D.hose(th - .12, kn - .055, .0065, 'wool', red, .002, 'canion', 8); D.hose(kn - .03, .055, .0035, 'knit', (.74, .68, .57), .0022)
    for q in ('_l', '_r'): leg = b.P[(np.abs(b.P[:, 1] - kn + .058) < .008) & ((b.P[:, 0] > 0) == (q == '_l')) & (b.arm < .3)]; m = (leg.max(0) + leg.min(0)) / 2; h = np.ptp(leg, 0) / 2 + .009; w = np.linspace(0, 2 * PI, 61); D.add('garter' + q, *tube(stack([m[0] + np.sin(w) * h[0], m[1] + 0 * w, m[2] + np.cos(w) * h[2]], -1), .005, 8), 'wool', tuple(np.array(red) * .7))
    D.shoes(lin('#3b2416')); cloak(D, blue, red); D.face({'african-male-young': .5, 'male-young': .5}, lin('#8a5f45'), lin('#4a2a14'), lin('#120a06'), .0, lin('#7d4038'), .35, 1.05, 'eyebrow009', 700); e, top, front = head_marks(b); hat(D, e, top, 'tall', red)
    grow = scalp(b); strands(b, D, 'hair', lambda P: np.minimum(grow(P), top - .066 - P[:, 1] + .12 * (P[:, 2] - b.J['head'][2])), 15000, lambda P, g: g.uniform(.20, .30, len(P)), lin('#1d120c'), .0075, .022, 3, 1.0, .006, .08, .00010, 40, lock=70); beard(D, lin('#1a0f0a'), .0022, 5200, .3)
    D.skin = lin('#74503a'); D.cover(lambda P: np.maximum(P[:, 1] - ny - .008 + .0 * P[:, 0], np.where(b.arm > .5, wr(P) - 1.86, -1))); return D
def cloak(D, col, lining):
    """A short cloak over the left shoulder: it lies on the shoulders and falls behind the arm in deep folds."""
    b = D.b; J = b.J; sh = J['upperarm_l'][1] + .055; a = np.linspace(-2.45, 1.02, 420) + PI - .28; a = np.linspace(.50, 3.95, 420); t = np.linspace(0, 1, 150)[:, None]; L = .60 + .05 * np.sin(a * 1.5); u = np.clip(t / .2, 0, 1); dn = np.clip((t - .2) / .8, 0, 1); ry = np.interp(a, [.5, .9, PI / 2, 2.0, 2.4, PI, 3.95], [.205, .275, .312, .285, .245, .20, .20]) - .012 * np.exp(-((u - .75) / .2) ** 2); rx = ry
    edge = .5 + 1.42 * step(.0, .30, dn); a = edge + (a - .5) * (3.95 - edge) / 3.45; nk = np.interp(a, [.5, 1.2, PI / 2, 2.4, PI, 3.95], [.085, .082, .080, .082, .080, .10]); r = nk + (rx - nk) * np.sin(u * PI / 2) ** .9; y = sh + .035 + .012 * np.cos(a * 2) - (.075 + .02 * np.cos(2 * (a - PI / 2)) * -1) * (1 - np.cos(u * PI / 2)) - L * dn; f = 8.5; ph = a * f + 1.1 * np.sin(a * 2.3) + .8 * np.sin(dn * 1.6); fold = np.sign(np.sin(ph)) * np.abs(np.sin(ph)) ** .8; r = r + fold * (.004 + .026 * dn ** .75) * step(0, .25, t) + .07 * dn ** .9 + .006 * noise(stack([a * 3 + 0 * t, t * 4 + 0 * a, 0 * a + 0 * t], -1), 4); r = r + .014 * np.cos(ph * 2 + 1) * dn
    y = y + .012; P = stack([np.sin(a) * r, y + .010 * np.sin(ph) * dn, np.cos(a) * r + J['spine_03'][2] - .012 - .02 * dn], -1); W = np.zeros((P.shape[0] * P.shape[1], len(b.i))); W[:, b.i['spine_03']] = 1; k = (.5 * step(.55, 1, t) + 0 * a).ravel(); W[:, b.i['spine_03']] -= k; W[:, b.i['pelvis']] += k; Q = P.reshape(-1, 3); D.add('cloak', Q, quads(150, 420), 'wool', lining, W=W, thick=.0035); D.out[-1].back = col; N = normals(Q, np.r_[quads(150, 420)[:, :3], quads(150, 420)[:, [0, 2, 3]]]); c = P.mean((0, 1)); D.add('hem', *tube(P[-1] , .0032, 6), 'wool', lining, W=W[-420:].repeat(1, 0)[np.repeat(np.arange(420), 6)]); sg = P[18, 6]; B, F = ball((0, 0, 0), (.021, .021, .009), 18); D.add('brooch', B + sg + [0, 0, .008], F, 'metal', lin('#a57c35'), W=np.repeat(np.eye(len(b.i))[b.i['spine_03']][None], len(B), 0))
def hat(D, e, top, kind, col):
    b = D.b; c = np.array([0, top - .052, b.J['head'][2] + .022]); sx, sz = .083, .104; put = lambda P: P * [sx / .09, 1, sz / .09]; tilt = Rot.from_euler('xz', (-9, 4), degrees=True).as_matrix()
    place = lambda P: put(P) @ tilt.T + c
    if kind == 'tall':
        cr = [(.093, 0), (.094, .02), (.090, .06), (.080, .105), (.069, .145), (.059, .172), (.046, .184), (.025, .189), (.0005, .190)]; br = [(.093, .0), (.105, -.003), (.122, -.002), (.138, .002), (.146, .007), (.147, .010), (.138, .007), (.120, .003), (.104, .002), (.0935, .005)]
        def wob(X, a): r = np.hypot(X[..., 0], X[..., 2]); k = np.clip((r - .095) / .05, 0, 1); X[..., 1] += k * (.030 * np.clip(np.sin(a), 0, 1) ** 1.5 - .010 * np.cos(a) + .012 * np.clip(-np.sin(a), 0, 1)); X[..., 0] += .0016 * np.sin(X[..., 1] * 45 + a * 2); return X
        P, F = lathe(cr, 128, wob=wob); D.add('crown', place(P), F, 'felt', col, bone='head', sub=1); P, F = lathe(br, 128, wob=wob); D.add('brim', place(P), F, 'felt', col, bone='head', sub=1); a = np.linspace(0, 2 * PI, 260); [D.add('cord', place(tube(stack([np.sin(a) * (.0965 + .0022 * np.cos(a * 60 + o)), .014 + .0024 * np.sin(a * 60 + o), np.cos(a) * (.0965 + .0022 * np.cos(a * 60 + o))], -1), .0022, 6)[0]), quads(260, 6, True), 'metal', lin('#97702f'), bone='head') for o in (0, PI)]
        q = np.array([.080, .024, .058]); B, F = ball((0, 0, 0), (.013, .013, .006), 14); D.add('jewel', place(B + q), F, 'metal', lin('#a57c35'), bone='head'); feather(D, place(q + [0, .004, .004]), np.array([.30, 1, -.22]), .125)
    elif kind == 'cap':
        w = lambda X, a: X + stack([0 * a + 0 * X[..., 0], .0045 * np.sin(a * 3 + X[..., 0] * 40) + .004 * np.sin(a * 5 + 2), 0 * X[..., 0]], -1); P, F = lathe([(.089, -.012), (.094, -.012), (.096, .0), (.0955, .018), (.108, .024), (.126, .036), (.128, .046), (.116, .056), (.085, .064), (.045, .068), (.0005, .069)], 128, wob=w); D.add('cap', place(P), F, 'knit', col, bone='head', sub=2); P, F = lathe([(.091, -.016), (.0985, -.016), (.1005, -.006), (.1005, .010), (.0985, .018), (.092, .018)], 128); D.add('capband', place(P), F, 'knit', tuple(np.array(col) * .8), bone='head', sub=1)
    else:   # straw, over a coif
        w = lambda X, a: X + stack([0 * X[..., 0], np.clip((np.hypot(X[..., 0], X[..., 2]) - .1) / .1, 0, 1) * (.007 * np.sin(a * 2 + 1) + .004 * np.sin(a * 5) - .010 * np.abs(np.sin(a))), 0 * X[..., 0]], -1); pr = [(.0005, .088), (.03, .088), (.058, .085), (.074, .076), (.086, .058), (.094, .030), (.098, .004), (.104, -.004), (.14, -.008), (.18, -.013), (.205, -.018), (.206, -.021), (.18, -.017), (.14, -.012), (.10, -.007)]; f = np.array(pr); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(f, axis=0), axis=1))]; q = np.linspace(0, L[-1], 260); f = stack([np.interp(q, L, f[:, i]) for i in (0, 1)], -1); f[:, 1] += .0011 * np.abs(np.sin(q / .0062 * PI)); P, F = lathe(f, 200, wob=w); D.add('straw', place(P * [1.04, 1, 1.04] + [0, .006, 0]), F, 'straw', col, bone='head')
        a = np.linspace(0, 2 * PI, 200); [D.add('ribbon', place(tube(stack([np.sin(a) * (.101 - .0006 * k), .012 + .006 * k + .004 * np.sin(a * 3 + k * 1.7), np.cos(a) * (.101 - .0006 * k)], -1), .0042, 8)[0] + [0, .006, 0]), quads(200, 8, True), 'wool', lin('#2f1f17'), bone='head') for k in range(5)]
def feather(D, q, d, L):
    d = np.array(d, float); d /= np.linalg.norm(d); s = np.cross(d, (0, 0, 1.)); s /= np.linalg.norm(s); t = np.linspace(0, 1, 26)[:, None]; C = q + d * t * L + s * -.03 * t ** 2.2; D.add('quill', *tube(C, np.linspace(.0013, .0003, 26), 6), 'linen', (.7, .62, .48), bone='head'); g = np.random.default_rng(4); n = 1500; u = g.uniform(.08, 1, n); k = g.choice((-1, 1), n); c0 = stack([np.interp(u, t[:, 0], C[:, i]) for i in range(3)], -1); w = .017 * np.sin(PI * np.clip(u * .85 + .1, 0, 1)) ** .7 * g.uniform(.75, 1.1, n); z = np.linspace(0, 1, 5)[None, :, None]; X = c0[:, None] + (k * w)[:, None, None] * s * z + d * w[:, None, None] * .8 * z ** 1.4 + g.normal(0, .0009, (n, 1, 3)) * z; D.out.append(Hair('plume', X, np.tile((.62, .54, .42), (n, 1)) * (1 - .4 * (u[:, None] < .2)), .00016))
def brows(D, col, n=800):
    b = D.b; e, _, _ = head_marks(b); 
    for sg in (1, -1):
        g = np.random.default_rng(5 + sg); u = g.random(n); x = sg * (.014 + .042 * u); y = e[1] + .0165 + .0055 * np.sin(PI * u ** 1.1 * .8) - .001 * u + g.normal(0, .0019, n) * (1 - .5 * u); fr = np.where((b.P[:, 2] > e[2] - .025) & (b.N[:, 2] > .15) & (np.abs(b.P[:, 1] - e[1] - .02) < .03))[0]; dd, ii = cKDTree(b.P[fr][:, :2]).query(np.c_[x, y], 3); i = fr[ii[:, 0]]; P = stack([x, y, b.P[fr[ii]][:, :, 2].mean(1) + .0002], -1); N = b.N[i]; L = g.uniform(.005, .0085, n); d = stack([sg * np.ones(n), .55 - 1.0 * u, -.4 * u], -1); d = d - (d * N).sum(1)[:, None] * N; d /= np.linalg.norm(d, axis=1)[:, None]; s = np.linspace(0, 1, 4)[None, :, None]; D.out.append(Hair('brow', P[:, None] + d[:, None] * L[:, None, None] * s + N[:, None] * .0012 * np.sin(s * PI * .8), np.tile(col, (n, 1)), .0001))
def beard(D, col, L, n, patchy=0.):
    b = D.b; e, _, fr = head_marks(b); m = e[1] - .072
    def f(P): x = np.abs(P[:, 0]); lip = np.hypot((P[:, 0]) / .025, (P[:, 1] - m) / .0085) - 1; line = e[1] - .058 + .5 * np.maximum(0, x - .022) + .10 * np.maximum(0, x - .045); g = np.minimum(np.minimum(line - P[:, 1], P[:, 1] - (e[1] - .132)), P[:, 2] - (e[2] - .078)); return np.minimum(g, lip * .02)
    strands(b, D, 'beard', f, n, lambda P, g: L * g.uniform(.5, 1.2, len(P)) * (1 + .5 * step(m, m - .04, P[:, 1])), col, 0 if L < .01 else .0016, .009, 11, .35, .0004, .3 if L > .01 else .02, .00006, 6 if L < .01 else 10)

def trader():
    """A market woman of about 50, broad and strong: linen coif under a straw hat, laced kirtle over a gathered smock, full skirt, waist apron."""
    b = Body('female', 1.62, .55, .50, .97, None, {'head-fat-incr': .35, 'head-round': .3, 'cheek-volume-incr': .3, 'cheek-trans-down': .5, 'nose-scale-horiz-incr': .1, 'nose-volume-decr': .15, 'nose-point-up': .2, 'head-age-incr': .45, 'eye-height2-decr': .25, 'eye-corner2-down': .35, 'eye-bag-incr': .4, 'eye-eyefold-down': .3, 'mouth-angles-up': .85, 'mouth-dimples-in': .3, 'mouth-lowerlip-volume-incr': .3, 'chin-width-decr': .4, 'chin-triangle': .25, 'mouth-scale-horiz-incr': .3, 'chin-jaw-drop-incr': .3, 'asym-eye-1-l': .4, 'asym-mouth-1-r': .4, 'asym-cheek-1-l': .4}); D = Dress(b); J = b.J; gr, lw = lin('#41502a'), (.66, .60, .49); D.wy += .015; ny = J['neck_01'][1]; wr = D.arms; zf = J['spine_03'][2]; sy = J['upperarm_l'][1]
    neck = lambda P: np.where(P[:, 2] > zf - .01, np.maximum(np.abs(P[:, 0]) - .098, (sy - .055) - P[:, 1]), (ny + .012) - P[:, 1])
    f = lambda P, a: np.minimum(np.minimum(np.where(a > .45, 9, P[:, 1] - D.wy), 1.80 - np.where(a > .3, wr(P), 0)), np.where(a > .6, 9, np.minimum(neck(P), ny + .02 - P[:, 1])))
    flat = lambda P, N: .012 * step(sy - .16, sy - .24, P[:, 1]) * 0; lace = lambda P: .004 * np.exp(-((np.abs(P[:, 0]) - .012) / .003) ** 2) * (P[:, 2] > zf)
    K = D.shell('kirtle', f, lambda P, N: np.where(D.arms(P) > .15, .0125, .009) + D.folds(P, .0062, 21, .045) + lace(P), 'wool', gr, 90, .0045, bridge=(.20, 60, sy - .05))
    f2 = lambda P, a: np.minimum(np.minimum(np.where(a > .3, .02 - 9 * (a > .45), 9), np.minimum(P[:, 1] - np.where(P[:, 2] > zf, sy - .20, ny - .035), ny + .028 + .25 * np.minimum(0, J['neck_01'][2] - P[:, 2]) - P[:, 1])), 1); D.shell('smock', f2, lambda P, N: np.where((P[:, 2] < zf) & (P[:, 1] < ny + .008), .15, 1) * .0045 + .0032 * np.sin(np.arctan2(P[:, 0], P[:, 2] - zf + .03) * 58 + 2 * noise(P / .04, 3)) * step(sy - .2, sy, P[:, 1]) * np.where((P[:, 2] < zf) & (P[:, 1] < ny + .008), 0, 1) + .001, 'linen', lw, 14, .0012)
    f3 = lambda P, a: np.minimum(np.where(a > .5, wr(P) - 1.62, -1), 1.94 - wr(P)); D.shell('sleeve', f3, lambda P, N: .0055 + .0035 * np.sin(D.arms(P) * 70 + 3 * noise(P / .02, 5)), 'linen', lw, 6, .0015)
    zz = []; ys = np.linspace(D.wy + .03, sy - .075, 9)
    for i in range(8): zz += [tube([D.surface(K, s0 * .10, ys[i], .004), D.surface(K, 0, (ys[i] + ys[i + 1]) / 2, .006), D.surface(K, -s0 * .10, ys[i + 1], .004)], .0021, 6) for s0 in (1, -1)]
    D.add('lace', *merge(zz), 'linen', lin('#2c2015')); a_ = np.linspace(0, 1, 5)
    hem = .055; fl = lambda y: np.interp(D.wy - y, [0, .05, .14, .30, .60, 1.05], [.006, .050, .075, .095, .135, .20]); wb = b.round(D.wy, np.linspace(-PI, PI, 73)); r0 = lambda a: np.interp(a, np.linspace(-PI, PI, 73), wb)
    def sk(y, a): return np.maximum(b.round(y, a) + .022, r0(a) + fl(y) * (1 + .12 * np.cos(2 * a)))
    def r(y, a, t): n = 27; ph = a * n + 1.5 * np.sin(a * 4) + .9 * np.sin(t * 2.2 + a * 3); p = (1 - np.abs(np.sin(ph / 2 * 1.0))) ** 1.1; big = np.sin(a * 11 + 1.2 * np.sin(a * 3) + .5 * t); return sk(y, a) + (.006 + .030 * t ** .7) * (p - .35) + .014 * t * big + .004 * noise(stack([np.sin(a) * 5, t * 6, np.cos(a) * 5], -1), 7) * t
    D.hang('skirt', D.wy + .008, hem, r, 'wool', gr, n=900, m=140, legs=.6, thick=.004); D.hang('petticoat', D.wy - .2, .035, lambda y, a, t: r(y, a, t) - .032, 'wool', lin('#4a2c22'), n=600, m=60, legs=.6, thick=.003)
    apron(D, lambda y, a: sk(y, a) + .022 * np.clip((D.wy - y) / .3, 0, 1), D.wy + .012, .24, 1.12, 'linen', lw, .010, 8, .013); at = D.band(D.wy + .012, .026, .014, 'linen', lw, K, 'tape', .002)
    bow = at(PI, 0, .014); D.add('bow', *merge([tube([bow + np.array([sg * .048 * math.sin(w), .018 * math.sin(2 * w) - .006, -.012 * math.sin(w)]) for w in np.linspace(0, PI, 17)], .0045, 8) for sg in (1, -1)] + [tube([bow, bow + [sg * .018, -.10, -.022], bow + [sg * .035, -.21, -.045]], [.005, .006, .004], 8) for sg in (1, -1)]), 'linen', lw, W=np.repeat(np.eye(len(b.i))[b.i['pelvis']][None], 17 * 8 * 2 + 3 * 8 * 2, 0))
    D.shoes(lin('#33221a')); D.face({'female-old': .4, 'female': .6}, lin('#bd8a72'), lin('#5f6b5c'), lin('#54402f'), .58, lin('#a5605a'), .9, 1., 'eyebrow006', 600, .2); e, top, front = head_marks(b)
    cf = lambda P, a: np.minimum(P[:, 1] - (e[1] - .092 - .3 * np.maximum(0, b.J['head'][2] - P[:, 2])), np.maximum((e[2] - .034) - P[:, 2] + .25 * np.minimum(0, P[:, 1] - e[1] + .02), (P[:, 1] - e[1] - .046) * .8)); C = D.shell('coif', cf, lambda P, N: .0125 + .004 * step(e[1], e[1] - .07, P[:, 1]) + .0018 * np.sin(P[:, 0] * 260 + 3 * noise(P / .03, 2)) * step(e[1] + .05, e[1] - .03, P[:, 1]) + .004 * fbm(P / .035, 3, 4), 'linen', (.72, .68, .59), 90, .0015, push=False); lim = .0815 + .012 * np.clip((e[2] - C.P[:, 2]) / .12, 0, 1) - .05 * np.clip(e[1] - .03 - C.P[:, 1], 0, .1); x = np.abs(C.P[:, 0]); C.P[:, 0] = np.sign(C.P[:, 0]) * np.where(x > lim - .006, lim - .006 * np.exp(-np.clip(x - lim + .006, 0, 1) / .006), x); C.P = relax(C.P, C.F, 5); C.W, C.bone = None, 'head'; hat(D, e, top + .010, 'straw', lin('#9a7838'))
    D.skin = lin('#a57a64'); D.cover(lambda P: np.minimum(.040 - cf(P, b.arm) * (P[:, 1] > e[1] - .12), np.maximum(np.minimum(P[:, 1] - (sy - .06), .3 - b.arm), np.where(b.arm > .5, wr(P) - 1.86, -1)))); return D

def labourer():
    """A dock labourer of about 35, lean and strong: knitted flat cap, open shirt, green jerkin with rolled sleeves, loose breeches, wrinkled hose, waist apron."""
    b = Body('male', 1.75, .34, .80, .42, None, {'chin-bones-incr': .5, 'cheek-bones-incr': .45, 'nose-scale-vert-incr': .3, 'head-rectangular': .3, 'head-fat-decr': .4, **EYES, 'eye-corner2-down': .25, 'eyebrows-trans-down': .2, 'eyebrows-trans-forward': .4, 'nose-hump-incr': .55, 'nose-width2-incr': .3, 'mouth-angles-up': .3, 'mouth-scale-horiz-incr': .3, 'mouth-lowerlip-volume-incr': .15, 'chin-prominent-incr': .3, 'eye-bag-incr': .3, 'asym-nose-3-l': .6, 'asym-brown-1-l': .5, 'asym-jaw-1-r': .4}); D = Dress(b); J = b.J; gr, lw, br = lin('#48552e'), (.62, .56, .45), lin('#4d3621'); wr = D.arms; ny = J['neck_01'][1] + .010; zf = J['spine_03'][2]; D.wy += .0
    vee = lambda P: np.where(P[:, 2] > zf + .0, np.abs(P[:, 0]) - np.interp(P[:, 1], [ny - .20, ny - .02, ny + .1], [.0, .086, .10]), np.where(np.abs(P[:, 0]) < .085, ny + .010 - P[:, 1], 9))
    T = D.shell('jerkin', lambda P, a: np.minimum(np.minimum(np.where(a > .45, 9, P[:, 1] - D.wy + .012), 1.02 - np.where(a > .3, wr(P), 0)), np.where(a > .6, 9, np.minimum(vee(P), ny + .02 - P[:, 1]))), lambda P, N: .0135 + D.folds(P, .0085, 31, .036) - .003 * np.exp(-(P[:, 0] / .0025) ** 2) * (P[:, 2] > zf), 'wool', gr, 30, .005, bridge=(.12, 35, J['upperarm_l'][1] - .03))
    D.shell('shirt', lambda P, a: np.minimum(np.where(a > .3, .02 - 9 * (a > .45), 9), np.minimum(np.minimum(P[:, 1] - (ny - .24), ny + .040 - P[:, 1] - .35 * np.maximum(0, P[:, 2] - J['neck_01'][2])), np.where(P[:, 2] > zf, np.abs(P[:, 0]) - np.interp(P[:, 1], [ny - .15, ny + .04], [.0, .062]), 9))), lambda P, N: .006 + .0028 * np.sin(np.arctan2(P[:, 0], P[:, 2] - zf + .03) * 46 + 2 * noise(P / .04, 3)) + .002 * noise(P / .02, 8), 'linen', lw, 10, .0014)
    D.shell('roll', lambda P, a: np.minimum(np.where(a > .5, wr(P) - .90, -1), 1.14 - wr(P)), lambda P, N: .0145 + .0055 * np.abs(np.sin((wr(P) - .90) / .24 * PI * 3)) + .003 * noise(P / .018, 6), 'linen', lw, 8, .003); D.buttons([D.surface(T, 0, y, .002) for y in np.linspace(D.wy + .02, ny - .215, 5)], lin('#3a2a1c'), .0075, 'leather'); peplum(D, T, .10, 'wool', gr, 4, .035); at0 = D.band(D.wy + .002, .028, .005, 'leather', lin('#2a1b10'), T)
    kn = J['calf_l'][1]; th = J['thigh_l'][1]; breeches(D, kn + .012, .034, 'wool', br, 'breeches', gather=22, wave=.0042); D.hose(kn + .03, .05, .0045, 'knit', (.52, .46, .36), .0062)
    wy = D.wy + .020; M = b.R + .046 + .022 * np.exp(-((b.yy - th + .05) / .16) ** 2)[:, None]; w0 = int(wy / .01); M[w0 - 14:] = np.maximum(M[w0 - 14:], b.R[w0 - 14:] + .058); M[w0:] = b.R[w0:] + .030; M = np.maximum.accumulate(M[::-1], 0)[::-1]; M = gaussian_filter(M[:w0 + 2], (5, 4), mode=('nearest', 'wrap')); M = np.c_[M, M[:, :1]]
    def over(y, a):
        from scipy.ndimage import map_coordinates; y, a = np.broadcast_arrays(y, a); return map_coordinates(M, [np.clip(y / .01, 0, len(M) - 1), ((a + PI) / (2 * PI) * b.na) % b.na], order=1)
    apron(D, over, wy, kn - .035, 1.02, 'linen', lw, .010, 5, .009, 5); at = D.band(wy, .024, .013, 'linen', lw, T, 'tape', .002); bow = at(PI, 0, .012); D.add('bow', *merge([tube([bow + np.array([sg * .040 * math.sin(w), .015 * math.sin(2 * w) - .006, -.010 * math.sin(w)]) for w in np.linspace(0, PI, 17)], .004, 8) for sg in (1, -1)] + [tube([bow, bow + [sg * .012, -.09, -.075], bow + [sg * .022, -.18, -.105]], [.004, .005, .0035], 8) for sg in (1, -1)]), 'linen', lw, W=np.repeat(np.eye(len(b.i))[b.i['pelvis']][None], 17 * 8 * 2 + 3 * 8 * 2, 0))
    D.shoes(lin('#38261a')); D.face({'male': .7, 'male-old': .3}, lin('#a8735a'), lin('#5a6a70'), lin('#2a1a10'), .42, lin('#93574b'), .75, 1.1, 'eyebrow009', 800, .04); e, top, front = head_marks(b); hat(D, e, top, 'cap', lin('#4a3322')); strands(b, D, 'hair', scalp(b), 9000, lambda P, g: g.uniform(.014, .03, len(P)), lin('#2a1b11'), 0, .010, 5, 1.2, .002, .15, .00008, 8); beard(D, lin('#2b1b11'), .012, 11000)
    D.skin = lin('#8d6048'); D.cover(lambda P: np.maximum(np.minimum(P[:, 1] - (ny - .25), np.where(b.arm > .3, -1, 1)), np.where(b.arm > .5, wr(P) - .98, -1))); return D
CAST = dict(kit=kit, trader=trader, labourer=labourer)


# ---------------------------------------------------------------- to Blender
CLAY = False
def material(mat, col):
    key = f'clay-{mat in ("hair",)}' if CLAY else f'{mat}-{np.round(np.array(col), 4)}'
    if key in bpy.data.materials: return bpy.data.materials[key]
    m = bpy.data.materials.new(key); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = Nodes(nt); o = N.node('OutputMaterial').inputs[0]; pos = N.node('TexCoord').outputs['Object']; c = tuple(float(q) for q in np.array(col)[:3])
    if mat in ('eyeball', 'lash') and not (CLAY and mat == 'eyeball'):
        im = bpy.data.images.load(f'{faces.ASSETS}/proxies/' + ('eyelashes/Eyelashes01/textures/eyelashes01.png' if mat == 'lash' else 'eyes/HighPolyEyes/textures/grey_eye.png'), check_existing=True); tx = N.node('TexImage', {'Vector': N.node('TexCoord').outputs['UV']}, image=im)
        if mat == 'lash': nt.links.new(N.node('BsdfPrincipled', {'Base Color': c, 'Roughness': .5, 'Alpha': tx.outputs['Alpha']}).outputs[0], o); return m
        d = N.node('Attribute', attribute_name='red').outputs['Fac']; g = N.node('RGBToBW', {'Color': tx.outputs[0]}).outputs[0]; iris = N.node('MixRGB', {'Fac': 1., 'Color1': N.mix(N.ramp(g, .05, .75), (.004, .004, .004), tuple(min(1, q * 1.8) for q in c)), 'Color2': (1, 1, 1, 1)}, blend_type='MULTIPLY').outputs[0]
        white = N.node('MixRGB', {'Fac': 1., 'Color1': tx.outputs[0], 'Color2': (.80, .74, .70, 1)}, blend_type='MULTIPLY').outputs[0]; k = N.mix(N.ramp(d, .96, 1.05), iris, white); nt.links.new(N.node('BsdfPrincipled', {'Base Color': k, 'Roughness': .08, 'Coat Weight': 1., 'Coat Roughness': .02, 'Subsurface Weight': .08, 'Subsurface Scale': .003}).outputs[0], o); return m
    if CLAY: nt.links.new(N.node('BsdfPrincipled', {'Base Color': (.40, .385, .37), 'Roughness': .62, 'Specular IOR Level': .3}).outputs[0], o); return m
    n1 = N.noise(pos, 7, 6, .6); fine = N.noise(pos, 420, 3, .6); dark = tuple(q * .55 for q in c); base = N.mix(N.ramp(n1, .32, .72), dark, c); ex = {}; H, dist, rough = fine, .0004, .85
    weave = lambda f: N.math('MULTIPLY', N.math('ABSOLUTE', N.math('SINE', N.math('MULTIPLY', N.sep(pos)[2], f))), N.math('ABSOLUTE', N.math('SINE', N.math('MULTIPLY', N.math('ADD', N.sep(pos)[0], N.math('MULTIPLY', N.sep(pos)[1], .8)), f))))
    if mat == 'wool': H = N.math('ADD', N.noise(pos, 700, 4, .7), N.math('MULTIPLY', weave(2600), .5)); dist = .0005; ex = {'Sheen Weight': .22, 'Sheen Roughness': .5}; base = N.mix(N.ramp(N.noise(pos, 900, 2), .3, .8, 0, .5), base, tuple(min(1, q * 1.5 + .02) for q in c))
    elif mat == 'velvet': ex = {'Sheen Weight': .55, 'Sheen Roughness': .3, 'Sheen Tint': tuple(min(1, q * 3 + .1) for q in c)}; rough = .8
    elif mat == 'linen': H = N.math('ADD', weave(3600), N.math('MULTIPLY', N.noise(pos, 160, 4), .8)); dist = .00035; ex = {'Subsurface Weight': .08, 'Subsurface Scale': .004}; base = N.mix(N.ramp(N.noise(pos, 5, 7, .65), .52, .75, 0, .45), base, tuple(q * .5 for q in (c[0], c[1] * .9, c[2] * .75)))
    elif mat == 'knit': H = N.node('TexWave', {'Vector': pos, 'Scale': 95, 'Distortion': 3, 'Detail': 2, 'Detail Scale': 6}, bands_direction='Z').outputs[1]; dist = .0007; rough = .92
    elif mat == 'felt': H = N.noise(pos, 520, 5, .7); dist = .0006; ex = {'Sheen Weight': .25}; rough = .92
    elif mat == 'leather': v = N.node('TexVoronoi', {'Vector': pos, 'Scale': 420}, feature='DISTANCE_TO_EDGE').outputs[0]; H = N.math('ADD', N.ramp(v, 0, .2), N.math('MULTIPLY', N.noise(pos, 60, 5), 1.5)); dist = .0004; rough = N.ramp(n1, .3, .7, .34, .6); base = N.mix(N.ramp(N.noise(pos, 30, 5), .55, .75, 0, .5), base, tuple(min(1, q * 2.2 + .02) for q in c))
    elif mat == 'metal': ex = {'Metallic': 1.}; rough = .34; base = N.mix(N.ramp(N.noise(pos, 200, 4), .4, .7), dark, c); H = N.noise(pos, 300, 4); dist = .0002
    elif mat == 'straw': H = N.math('ADD', N.node('TexWave', {'Vector': pos, 'Scale': 60, 'Distortion': 5, 'Detail': 3, 'Detail Scale': 8}).outputs[1], fine); dist = .0007; base = N.mix(N.noise(pos, 300, 3), dark, tuple(min(1, q * 1.35) for q in c)); rough = .6
    elif mat == 'skin':
        base = N.node('Attribute', attribute_name='tint').outputs['Color']; half = N.node('MixRGB', {'Fac': 1., 'Color1': base, 'Color2': (.80, .70, .66, 1)}, blend_type='MULTIPLY').outputs[0]; base = N.mix(N.ramp(N.noise(pos, 90, 5, .65), .35, .75, 0, .45), base, half); base = N.mix(N.ramp(N.noise(pos, 420, 3), .64, .76, 0, .4), base, half); por = N.node('TexVoronoi', {'Vector': pos, 'Scale': 1150}).outputs[0]
        H = N.math('ADD', N.math('MULTIPLY', N.ramp(por, .1, .55), 1.), N.math('MULTIPLY', N.noise(pos, 260, 5, .7), 1.3)); dist = .0002; rough = N.ramp(N.noise(pos, 40, 3), .3, .7, .42, .58); ex = {'Subsurface Weight': .3, 'Subsurface Radius': (1, .32, .16), 'Subsurface Scale': .009, 'Coat Weight': .0}
    elif mat == 'hair': base = N.node('Attribute', attribute_name='col').outputs['Color']; nt.links.new(N.node('BsdfPrincipled', {'Base Color': base, 'Roughness': .38, 'Specular IOR Level': .5}).outputs[0], o); return m
    elif mat == 'eye':
        d = N.node('Attribute', attribute_name='red').outputs['Fac']; iris = N.mix(N.noise(pos, 900, 4), dark, tuple(min(1, q * 2.4) for q in c)); k = N.mix(N.ramp(d, .15, .175), (.002, .002, .002), iris); k = N.mix(N.ramp(d, .40, .44), k, tuple(q * .25 for q in c)); k = N.mix(N.ramp(d, .45, .50), k, (.60, .53, .48)); k = N.mix(N.ramp(d, .75, 1.3), k, (.5, .22, .17)); nt.links.new(N.node('BsdfPrincipled', {'Base Color': k, 'Roughness': .06, 'Coat Weight': 1., 'Coat Roughness': .02, 'Subsurface Weight': .05, 'Subsurface Scale': .002}).outputs[0], o); return m
    dirt = N.ramp(N.math('SUBTRACT', N.sep(pos)[2], N.math('MULTIPLY', N.noise(pos, 9, 5), .34)), -.16, .14, .62, 0) if mat not in ('skin', 'metal') else 0; base = N.mix(dirt, base, (.055, .038, .024)) if mat not in ('skin', 'metal') else base
    b = N.node('Bump', {'Height': H, 'Distance': dist, 'Strength': 1}).outputs[0]; nt.links.new(N.node('BsdfPrincipled', {'Base Color': base, 'Roughness': rough, 'Normal': b, 'Specular IOR Level': {'skin': .34, 'metal': .5, 'leather': .5}.get(mat, .25), **ex}).outputs[0], o); return m
def mesh(name, P, F, mat, col, at=(0, 0, 0), turn=0., red=None, thick=0, sub=0, back=None, uv=None, tint=None):
    c, s = math.cos(turn), math.sin(turn); P = P @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]) + at; V = bl(P).astype('f4'); F = np.asarray(F); k = F.shape[1]
    if k == 4 and (F[:, 2] == F[:, 3]).any(): F = np.r_[F[:, :3], F[F[:, 2] != F[:, 3]][:, [0, 2, 3]]]; k = 3
    me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i4')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype='i4')); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    if red is not None: me.attributes.new('red', 'FLOAT', 'POINT').data.foreach_set('value', red.astype('f4'))
    if tint is not None: me.attributes.new('tint', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[tint, np.ones(len(tint))].astype('f4').ravel())
    if uv is not None: me.uv_layers.new(name='uv').data.foreach_set('uv', uv.reshape(-1, 2).astype('f4').ravel())
    me.update(calc_edges=True); me.validate(); me.materials.append(material(mat, col)); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if thick: 
        m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness, m.offset = thick, 0
        if back is not None: me.materials.append(material(mat, back)); m.material_offset = 1
    if sub: m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = sub
    return o
def stage(D, pose, at=(0, 0, 0), turn=0.):
    """Puts one dressed person into the scene in a pose."""
    b = D.b; G = rig(b, pose); ground = min(b.pose(b.P[(b.P[:, 1] < .03)], b.W2[(b.P[:, 1] < .03)], G)[:, 1].min() - .004, 9); at = np.array(at, float) - [0, ground if 'air' not in pose else 0, 0]; G = G.copy()
    f = D.show[0](b.P); P, T, W, N, tint = clip(b.P, b.T, f + .012, b.W2, b.N, D.tint); m = D.marks; head = lambda P: (P[:, 1] > m.mouth[1] - .055) & (P[:, 2] > m.eye[2] - .075)
    for _ in range(int(O.get('fine', 1))): P, T, (W, N, tint) = faces.refine(P, T, N, head(P)[T].all(1), (W, N, tint)); N /= np.linalg.norm(N, axis=1)[:, None]
    d, dark = faces.carve(P, N, D.cuts, m, D.age); fade = np.clip((P[:, 1] - m.mouth[1] + .050) / .01, 0, 1) * np.clip((P[:, 2] - m.eye[2] + .070) / .01, 0, 1); P = P + N * (d * fade)[:, None]; tint = tint * (1 - .42 * dark * fade)[:, None] ** [1, 1.15, 1.2]
    for X, r, k, c in getattr(D, 'paint', ()):   # hair as paint, for the light models
        q, _ = cKDTree(X).query(P, distance_upper_bound=r * 3); w = np.where(np.isfinite(q), np.exp(-np.minimum(q / r, 9) ** 2), 0)[:, None] * k * (P[:, 1] > m.mouth[1] - .09)[:, None]; tint = tint * (1 - w) + np.asarray(c) * w
    mesh('skin', b.pose(P, W / W.sum(1, keepdims=True), G), T, 'skin', D.skin, at, turn, tint=tint); hb = lambda q: np.repeat(np.eye(len(b.i))[b.i[q]][None], 1, 0)[0]
    for p in D.out:
        if 'bare' in O and p.name not in ('brow', 'lashes', 'eyeball', 'beard'): continue
        if isinstance(p, Hair):
            n, k, _ = p.P.shape; X = p.P.reshape(-1, 3) @ G[b.i['head'], :3, :3].T + G[b.i['head'], :3, 3]; c, s = math.cos(turn), math.sin(turn); X = bl(X @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]) + at); h = bpy.data.hair_curves.new(p.name); h.add_curves([k] * n); h.position_data.foreach_set('vector', X.astype('f4').ravel()); r = (h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')); r.data.foreach_set('value', np.tile(p.r * (1 - .75 * np.linspace(0, 1, k) ** 3), n).astype('f4')); h.attributes.new('col', 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', np.c_[np.clip(p.col, 0, 1), np.ones(n)].astype('f4').ravel()); h.materials.append(material('hair', (0, 0, 0))); o = bpy.data.objects.new(p.name, h); bpy.context.collection.objects.link(o); continue
        W = np.repeat(np.eye(len(b.i))[b.i[p.bone]][None], len(p.P), 0) if p.bone else p.W; rd = None
        if p.mat == 'eyeball': rd = np.zeros(len(p.P)); rd[p.F] = np.minimum(*[np.linalg.norm(p.uv - q, axis=2) for q in ((.7075, .705), (.2925, .2925))]) / .1175
        mesh(p.name, b.pose(p.P, W, G), p.F, p.mat, p.col, at, turn, rd, p.thick, p.sub, getattr(p, 'back', None), getattr(p, 'uv', None))
    return at
def studio(clay=True, shadow=False):
    import mathutils
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = Nodes(nt); cam = N.node('LightPath').outputs[0]; bg = (1, 1, 1) if shadow else (.19, .185, .18); nt.links.new(N.node('Background', {0: N.mix(cam, (.30, .32, .35), bg), 1: 1}).outputs[0], N.node('OutputWorld').inputs[0])
    if shadow: return
    for p, look, e, s, c in (((-3.2, -4.2, 3.6), (0, 0, 1.1), 330, 1.8, (1, .93, .84)), ((4.2, -3.0, 2.2), (0, 0, 1.), 85, 2.6, (.80, .89, 1)), ((2.0, 4.2, 3.4), (0, 0, 1.3), 260, 1.4, (1, .95, .88)), ((-3, 3.8, 2.4), (0, 0, 1.2), 130, 1.4, (.9, .95, 1))):
        l = bpy.data.lights.new('a', 'AREA'); l.energy, l.size, l.color = e, s, c; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (mathutils.Vector(look) - mathutils.Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    w_ = np.linspace(0, PI / 2, 24); Z = np.r_[14., -2.2 - 2.5 * np.sin(w_), -4.7]; Y = np.r_[0, 2.5 - 2.5 * np.cos(w_), 12.]; F = np.concatenate([np.c_[np.full(len(Z), x), Y - .001, Z] for x in (-20, 20)]); n = len(Z); o = mesh('floor', F, np.array([[i, i + 1, i + 1 + n, i + n] for i in range(n - 1)]), 'leather', (.2, .2, .2)); m = bpy.data.materials.new('floor'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.17, .165, .16, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .8; o.data.materials.clear(); o.data.materials.append(m)
def shoot(path, cam, look, size, lens, f=None, ev=0.): k = float(O.get('size', 1)); hd.film(path, cam, look, tuple(int(q * k) for q in size), lens, int(O.get('samples', 48)), ev, f)
def sheet(name):
    global CLAY
    who = [w for w in O.get('who', 'kit,trader,labourer').split(',')]; PP = POSES(); clear = lambda: (bpy.ops.wm.read_factory_settings(use_empty=True))
    if name in ('clay', 'colour', 'shadow'):
        for w in who:
            clear(); CLAY = name == 'clay'; D = CAST[w]()
            for i, t in enumerate((0, -PI / 2, PI)): stage(D, PP['stand'], ((i - 1) * 1.12, 0, 0), t)
            studio(shadow=name == 'shadow')
            if name == 'shadow':
                k = bpy.data.materials.new('k'); k.use_nodes = True; nt = k.node_tree; nt.nodes.clear(); N = Nodes(nt); nt.links.new(N.node('Emission', {0: (0, 0, 0), 1: 0}).outputs[0], N.node('OutputMaterial').inputs[0])
                for o in bpy.data.objects:
                    if hasattr(o.data, 'materials'): o.data.materials.clear(); o.data.materials.append(k)
                shoot(f'{OUT}/{name}-{w}.png', (0, -11, 1.0), (0, 0, .96), (300, 190), 118)
            else: shoot(f'{OUT}/{name}-{w}.png', (0, -11, 1.35), (0, 0, .94), (1650, 1050), 118)
            print(name, w, flush=True)
    elif name == 'move':
        for w in who:
            clear(); CLAY = True; D = CAST[w]()
            for i, p in enumerate(('idle', 'walk', 'run', 'talk')): stage(D, PP[p], ((i - 1.5) * 1.35, 0, 0), -PI / 3.2 if p in ('walk', 'run') else -PI / 7)
            studio(); shoot(f'{OUT}/move-{w}.png', (0, -11, 1.5), (0, 0, .92), (2100, 850), 66); print(name, w, flush=True)
    elif name == 'near':
        for w in who:
            clear(); CLAY = 'clay' in O; D = CAST[w](); [stage(D, {**PP['idle']}, (x, 0, 0), a) for x, a in ((-.17, -.12), (.17, -.75))]; studio(); e = D.marks.eye; shoot(f'{OUT}/near-{w}.png', (0, -2.6, e[1] + .02), (0, 0, e[1] - .015), (1500, 860), 150, 8); print(name, w, flush=True)
    elif name == 'face':
        for w in who: clear(); CLAY = 'clay' in O; D = CAST[w](); stage(D, {**PP['idle']}, (0, 0, 0), float(O.get('turn', -.35))); studio(); h = D.b.H; shoot(f'{OUT}/face-{w}.png', (.02, -2.6, h - .13), (.012, 0, h - .16), (1000, 1200), 105, 5.6); print(name, w, flush=True)
if __name__ == '__main__': os.makedirs(OUT, exist_ok=True); [sheet(n) for n in (A or ('clay', 'shadow', 'move', 'colour', 'face'))]

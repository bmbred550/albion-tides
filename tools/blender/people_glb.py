"""
The people of people_hd.py as files for the game: person-<name>.glb and person-<name>-light.glb, each one skin, one map, 22 bones and
the clips idle, walk, run and talk.

    python tools/blender/people_glb.py <folder of the MakeHuman data> <out dir> <kit|trader|labourer> --assets=<makehuman-data/public/data> [--tier=near|light]

What nobody can see is thrown away (cloth under cloth), the rest is brought down to the budget, and colour, relief and shade of the full
model are baked into one map. Hair becomes strips of cloth-thin locks (cards) with a drawn pattern, brows and stubble are painted on the skin.
"""
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, mathutils
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
import people_hd as hd
from common import export, to_srgb
from hd import Nodes
from puffin_glb import cover

PI = math.pi
TIER = {'near': dict(total=15500, size=1024, strip=.13), 'light': dict(total=4300, size=512, strip=.13)}
#: how much of the budget a piece deserves beside its area
WORTH = {'face': 9., 'skin': 1.6, 'eyeball': 6., 'crown': 1.3, 'brim': 1.3, 'straw': .8, 'cloak': .9, 'ruff': 6., 'peplum': 1.5, 'collar': .8, 'lining_l': .5, 'lining_r': .5, 'petticoat': .3, 'sole_l': .3, 'sole_r': .3, 'smock': .7, 'puff_l': 1.6, 'puff_r': 1.6}
SMALL = ('buttons', 'lace', 'jewel', 'cord', 'cord_l', 'cord_r', 'tie_l', 'tie_r', 'garter_l', 'garter_r', 'hem', 'guard_l', 'guard_r', 'strap', 'buckle', 'bow', 'ribbon', 'petticoat', 'quill', 'strap_l', 'strap_r', 'puff_l', 'puff_r', 'pouch', 'brooch')   # not in the light model
CARDS = {'near': dict(hair=(230, 8, .030), beard=(330, 2, .013)), 'light': dict(hair=(80, 4, .050), beard=(110, 1, .021))}   # number, parts along, width


def world(o):
    """Points and triangles of an object as they are drawn."""
    dg = bpy.context.evaluated_depsgraph_get()
    e = o.evaluated_get(dg)
    me = e.to_mesh()
    me.calc_loop_triangles()
    P, T = np.empty(len(me.vertices) * 3, 'f4'), np.empty(len(me.loop_triangles) * 3, 'i4')
    me.vertices.foreach_get('co', P)
    me.loop_triangles.foreach_get('vertices', T)
    e.to_mesh_clear()
    return P.reshape(-1, 3).astype(float), T.reshape(-1, 3)


def put(name, P, T):
    me = bpy.data.meshes.new(name)
    me.from_pydata(P.tolist(), [], T.tolist())
    me.validate()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def reduce(o, want):
    n = len(world(o)[1])
    if n <= want: return o
    m = o.modifiers.new('d', 'DECIMATE')
    m.ratio = want / n
    P, T = world(o)
    name = o.name
    bpy.data.objects.remove(o)
    q = put(name, P, T)
    q.name = name
    return q


def seen(obs, rays=40, seed=1):
    """For each object which of its triangles light can reach, from either side."""
    data = [world(o) for o in obs]
    off = np.cumsum([0] + [len(p) for p, _ in data])
    P, T = np.concatenate([p for p, _ in data]), np.concatenate([t + k for (_, t), k in zip(data, off)])
    tree = BVHTree.FromPolygons(P.tolist(), T.tolist())
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    N = np.cross(b - a, c - a)
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    g = np.random.default_rng(seed)
    D = g.normal(size=(rays, 3))
    D /= np.linalg.norm(D, axis=1)[:, None]
    D[:, 2] = np.where(D[:, 2] < -.6, -D[:, 2], D[:, 2])   # nobody looks from under the ground
    M = (a + b + c) / 3
    ok = np.zeros(len(T), int)
    for d in D:
        s = np.sign((N * d).sum(1))[:, None]
        O = M + N * s * .0008
        v = mathutils.Vector(d)
        for i in np.where(ok < 2)[0]:
            if tree.ray_cast(mathutils.Vector(O[i]), v, 4.)[0] is None: ok[i] += 1
    out, k = [], 0
    for p, t in data:
        m = ok[k:k + len(t)] >= 2
        k += len(t)
        near = np.zeros(len(p), bool)   # one ring more, so that no edge opens when an arm moves
        near[t[m]] = True
        out.append((p, t, near[t].any(1)))
    return out


def lows(D, high, tier):
    """The light pieces, one for each piece of the full model."""
    obs = []
    for o in high:
        q = o.copy()
        q.data = o.data.copy()
        bpy.context.collection.objects.link(q)
        for m in list(q.modifiers): q.modifiers.remove(m) if m.type != 'SUBSURF' or tier == 'light' else None
        P, T = world(q)
        bpy.data.objects.remove(q)
        name = o['part']
        if name == 'skin':
            y = D.marks.mouth[1] - .064 + D.up
            f = P[T].mean(1)[:, 2] > y
            for n, k in (('face', f), ('skin', P[T].mean(1)[:, 2] < y + .014)):   # they overlap a little, so that no slit opens at the neck
                u, inv = np.unique(T[k], return_inverse=True)
                obs.append((n, o, put(n, P[u], inv.reshape(-1, 3))))
            continue
        obs.append((name, o, put(name, P, T)))
    gone = SMALL if tier == 'light' else ('buttons', 'quill')   # what is left of these is their shade on the map
    for n, o, q in obs:
        if n in gone: bpy.data.objects.remove(q)
    obs = [x for x in obs if x[0] not in gone]
    first = [(n, o, reduce(q, 9000 if n in ('face', 'skin') else 6000)) for n, o, q in obs]
    kept = []
    for (n, o, q), (P, T, k) in zip(first, seen([q for *_, q in first])):
        bpy.data.objects.remove(q)
        if k.sum() < 4: continue
        u, inv = np.unique(T[k], return_inverse=True)
        T2 = inv.reshape(-1, 3)
        a = np.linalg.norm(np.cross(P[u][T2[:, 1]] - P[u][T2[:, 0]], P[u][T2[:, 2]] - P[u][T2[:, 0]]), axis=1).sum() / 2
        kept.append((n, o, P[u], T2, a ** .62 * WORTH.get(n, 1.)))
    room = TIER[tier]['total'] * (.86 if any(k[0] == 'puff_l' for k in kept) else 1) - sum(n * k * 2 for h in D.cards for n, k, _ in (CARDS[tier][h],))
    want = {i: 0. for i in range(len(kept))}
    free, left = set(want), room
    while True:   # a piece that has less than its share leaves the rest to the others
        s = sum(kept[i][4] for i in free)
        full = [i for i in free if kept[i][4] / s * left > len(kept[i][3])]
        if not full: break
        for i in full: want[i] = len(kept[i][3]); left -= want[i]; free.discard(i)
        if not free: break
    for i in free: want[i] = kept[i][4] / s * left
    print({n: (int(want[i]), len(T)) for i, (n, o, P, T, _) in enumerate(kept)}, 'gone:', [n for n, *_ in obs if n not in {k[0] for k in kept}], flush=True)
    out = []
    for i, (n, o, P, T, _) in enumerate(kept):
        q = put('low-' + n, P, T)
        q = reduce(q, max(12, want[i]))
        q['part'] = n
        if n == 'cloak':   # two sides, two colours
            P, T = world(q); bpy.data.objects.remove(q); q = put('low-cloak', np.r_[P, P], np.r_[T, T[:, ::-1] + len(P)]); q['part'] = n
        out.append((n, o, q))
    return out


# ---------------------------------------------------------------- one map
def unwrap(obs, strip):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
        o.data.uv_layers.new(name='uv')
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.002)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs:
        k = {'face': 2.5, 'eyeball': 3.2}.get(o['part'], 1.)
        uv = np.empty(len(o.data.loops) * 2, 'f4')
        o.data.uv_layers[0].data.foreach_get('uv', uv)
        o.data.uv_layers[0].data.foreach_set('uv', uv * k)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=.004, rotate=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs:
        uv = np.empty(len(o.data.loops) * 2, 'f4')
        o.data.uv_layers[0].data.foreach_get('uv', uv)
        uv = uv.reshape(-1, 2) * [1, 1 - strip]
        o.data.uv_layers[0].data.foreach_set('uv', uv.astype('f4').ravel())


def glow(high):
    """Turns each surface into one that shines in its own colour, so that the colour alone can be baked."""
    for m in {m for o in high for m in o.data.materials if m}:
        nt = m.node_tree
        p = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not p: continue
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        e = nt.nodes.new('ShaderNodeEmission')
        s = p.inputs['Base Color']
        if s.is_linked: nt.links.new(s.links[0].from_socket, e.inputs[0])
        else: e.inputs[0].default_value = s.default_value
        m['keep'] = p.name
        nt.links.new(e.outputs[0], out.inputs[0])


def dull(high):
    for m in {m for o in high for m in o.data.materials if m and 'keep' in m}:
        nt = m.node_tree
        nt.links.new(nt.nodes[m['keep']].outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])


def bake(low, high, size, kind, cage, samples):
    """Bakes one surface onto the map of its light piece; first row at the top."""
    img = bpy.data.images.new('bake', size, size, float_buffer=True)
    img.colorspace_settings.name = 'Non-Color'
    m = bpy.data.materials.new('bake')
    m.use_nodes = True
    t = m.node_tree.nodes.new('ShaderNodeTexImage')
    t.image = img
    m.node_tree.nodes.active = t
    low.data.materials.clear()
    low.data.materials.append(m)
    sc = bpy.context.scene
    sc.cycles.samples = samples
    if sc.world is None: sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = .10
    bpy.ops.object.select_all(action='DESELECT')
    high.select_set(True)
    low.select_set(True)
    bpy.context.view_layer.objects.active = low
    bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=cage, max_ray_distance=cage * 3, margin=6, normal_space='TANGENT')
    a = np.empty(size * size * 4, 'f4')
    img.pixels.foreach_get(a)
    low.data.materials.clear()
    bpy.data.images.remove(img)
    return a.reshape(size, size, 4)[::-1, :, :3]


def atlas(low, high, size, relief):
    maps = {}
    for _, _, q in low: q.visible_shadow = q.visible_diffuse = q.visible_glossy = False   # the light piece throws no shade on the full one
    for m in {m for o in high for m in o.data.materials if m}:   # weave and pores are finer than the map
        for n in m.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED' and n.inputs['Normal'].is_linked: m.node_tree.links.remove(n.inputs['Normal'].links[0])
    for kind in ('EMIT', 'AO') + (('NORMAL',) if relief else ()):
        (glow if kind == 'EMIT' else dull)(high)
        acc = np.zeros((size, size, 3)) + ((.5, .5, 1) if kind == 'NORMAL' else 0)
        for n, src, q in low:
            for o in high: o.hide_render = kind != 'AO' and o != src
            for _, _, o in low: o.hide_render = o != q
            c = (.003 if n in ('face', 'eyeball') else .010) * (1 if relief else 1.7)   # the ray must start outside the full piece, or it finds its dark inside
            a = bake(q, src, size, kind, c, {'EMIT': 12, 'AO': 24, 'NORMAL': 6}[kind])
            m = cover(q, size, 4 if size > 600 else 2)
            acc[m] = a[m]
        maps[kind] = acc
    return maps


LANES = 4
def pattern(col, w, h, curl, seed=4):
    """The strip of the map with the hair: LANES locks side by side, strands from left (root) to right (tip), with gaps between them."""
    g = np.random.default_rng(seed)
    img, alpha = np.zeros((h, w, 3)), np.zeros((h, w))
    x = np.arange(w * 2) / (w * 2)
    H = h * 2
    im, al = np.zeros((H, w * 2, 3)), np.zeros((H, w * 2))
    lane = H / LANES
    each = max(20, int(h * 1.1)) if curl else max(12, h // 5)
    for i in range(LANES * each):
        k = i % LANES
        t = i / (LANES * each)   # later strands lie on top and catch more light
        c, r = (k + .5) * lane, g.normal(0, .15)
        taper = 1 - (.75 if curl else .45) * np.clip((x - .55) / .45, 0, 1) ** 1.3
        y = c + lane * (np.clip(r, -.36, .36) * taper + curl * .13 * np.sin(x * 2 * PI * 3.2 + k * 1.9 + r * 2) + .02 * np.sin(x * 9 + g.uniform(0, 6)))
        end = g.uniform(.72, 1.) if curl else g.uniform(.4, 1.)
        tone = np.array(col) * g.uniform(.5, 1.6) * (.45 + 1.1 * t) * (1 if curl else .8) * (1 + .35 * np.cos(x * 2 * PI * 3.2 + k * 1.9 + r * 2)[:, None] * curl)
        for d in (0, 1):
            j = np.round(y).astype(int) + d
            ok = (x < end) & (j > k * lane + 1) & (j < (k + 1) * lane - 2)
            im[j[ok], np.where(ok)[0]] = tone[ok]
            al[j[ok], np.where(ok)[0]] = 1
    A = al.reshape(h, 2, w, 2).mean((1, 3))
    C = (im * al[..., None]).reshape(h, 2, w, 2, 3).sum((1, 3)) / np.maximum(al.reshape(h, 2, w, 2).sum((1, 3)), 1e-9)[..., None]
    C[A == 0] = np.array(col) * .8
    return C, np.clip(A * 1.6, 0, 1)


def cards(D, h, tier, strip):
    """Locks of hair as strips: points, triangles, uv, normals."""
    b = D.b
    key = 'beard' if h.name == 'beard' or D.short(h) else 'hair'
    n, k, wide = CARDS[tier][key]
    if h.name == 'hair' and key == 'beard': n = n // 3
    X = h.path
    g = np.random.default_rng(3)
    pick = [int(g.integers(len(X)))]   # roots far from each other
    d = np.linalg.norm(X[:, 0] - X[pick[0], 0], axis=1)
    for _ in range(n - 1):
        pick.append(int(np.argmax(d * g.uniform(.8, 1, len(d)))))
        d = np.minimum(d, np.linalg.norm(X[:, 0] - X[pick[-1], 0], axis=1))
    X = X[pick]
    if key == 'beard': X = X[:, :1] + (X - X[:, :1]) * 1.25
    s = np.linspace(0, X.shape[1] - 1, k + 1)
    i = np.minimum(s.astype(int), X.shape[1] - 2)
    X = X[:, i] * (1 - (s - i))[None, :, None] + X[:, i + 1] * (s - i)[None, :, None]
    if key == 'hair': X[..., 0] = np.sign(X[..., 0]) * np.minimum(np.abs(X[..., 0]), .10 + .25 * np.maximum(0, np.abs(X[..., 0]) - .10))   # no lock stands out like a wing
    c = np.array([0, D.marks.eye[1] - (.03 if key == 'beard' else 0), b.J['head'][2] + .02])
    N = X - c
    N[:, 1:, 1] *= .35
    N /= np.linalg.norm(N, axis=2)[..., None]
    t = np.gradient(X, axis=1)
    side = np.cross(N, t)
    side /= np.linalg.norm(side, axis=2)[..., None] + 1e-9
    w = wide * g.uniform(.75, 1.25, n)[:, None, None] / 2 * (np.linspace(1, .45, k + 1) if key == 'beard' else np.linspace(1, .8, k + 1))[None, :, None]
    X = X + N * (g.uniform(0, .006 if key == 'hair' else .002, n)[:, None, None] * np.linspace(0, 1, k + 1)[None, :, None])
    P = np.stack([X - side * w, X + side * w], 2)
    lane = g.integers(0, LANES, n)
    v = 1 - strip + strip * (np.stack([lane, lane + 1], -1) + [.03, -.03]) / LANES
    U = np.stack(np.broadcast_arrays(np.linspace(.004, .996, k + 1)[None, :, None], v[:, None, :]), -1)
    a = (np.arange(n)[:, None] * (k + 1) * 2 + np.arange(k)[None] * 2).ravel()
    F = np.r_[np.c_[a, a + 1, a + 3], np.c_[a, a + 3, a + 2]]
    P, N = P.reshape(-1, 3), np.repeat(N[:, :, None], 2, 2).reshape(-1, 3)
    back = (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * N[F].mean(1)).sum(1) < 0   # the game turns the normals of a far side round
    F[back] = F[back][:, ::-1]
    return P, F, U.reshape(-1, 2), N


# ---------------------------------------------------------------- bones and clips
FINGERS = ('index', 'middle', 'ring', 'pinky', 'thumb')
def skeleton(b):
    names = [n for n in hd.BASE.names if n.split('_')[0] not in FINGERS and n.lower() != 'root' and 'ik_' not in n]
    M = np.zeros((len(hd.BASE.names), len(names)))
    for i, n in enumerate(hd.BASE.names):
        q = n
        while q not in names: q = hd.BASE.bones[q].get('parent') or 'pelvis'
        M[i, names.index(q)] = 1
    return names, M


def legs(b, pose, feet):
    """Bends hips and knees so that each ankle comes to its place. feet: side -> (ankle, how far the toes point down in degrees)."""
    G = hd.rig(b, pose)
    ix = hd.BASE.names.index
    for q, (at, pitch) in feet.items():
        hip = G[ix('pelvis')] @ np.r_[b.J['thigh' + q], 1]
        l1, l2 = np.linalg.norm(b.J['calf' + q] - b.J['thigh' + q]), np.linalg.norm(b.J['foot' + q] - b.J['calf' + q])
        d = np.array(at) - hip[:3]
        L = min(np.linalg.norm(d), (l1 + l2) * .9985)
        u = d / np.linalg.norm(d)
        a = math.acos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
        f = np.array([0, 0, 1.]) - u * u[2]
        f /= np.linalg.norm(f)
        t = u * math.cos(a) + f * math.sin(a)
        pose['thigh' + q] = tuple(t)
        pose['calf' + q] = tuple(u * L - t * l1)
        pose['foot' + q] = hd.FLAT(pitch)
    return pose


def track(p, keys):
    """A smooth loop through (phase, value ...)."""
    from scipy.interpolate import CubicSpline
    k = np.array(keys, float)
    return CubicSpline(np.r_[k[:, 0], k[0, 0] + 1], np.r_[k[:, 1:], k[:1, 1:]], bc_type='periodic')(p % 1)


def clips(b, gown):
    S, E, P0 = hd.STAND, hd.E_, hd.POSES()
    ank = {q: b.J['foot' + q] for q in ('_l', '_r')}
    arm = lambda sg, x, z, fx, fz, y=-1.: {('upperarm_l' if sg > 0 else 'upperarm_r'): (sg * x, y, z), ('lowerarm_l' if sg > 0 else 'lowerarm_r'): (sg * fx, -1, fz), ('hand_l' if sg > 0 else 'hand_r'): (sg * fx * .4, -1, fz * .9)}
    sin, cos, tau = math.sin, math.cos, 2 * PI

    def idle(p):
        br, sw = sin(tau * p * 2), sin(tau * p)
        look = 14 * math.exp(-((p - .3) / .09) ** 2) - 12 * math.exp(-((p - .72) / .1) ** 2)
        pose = {'root': (.014 + .008 * sw, -.010, 0), 'pelvis': E(0, 4, 1.8 + .8 * sw), 'spine_01': E(0, -2, -1.6 - .5 * sw), 'spine_03': E(-1.0 * br, -3, -1.2), 'head': E(2 + .8 * br, 4 + look, 1.2 * sw)}
        pose |= arm(1, .30 + .012 * br, .02, .10, .24) | arm(-1, .28 + .012 * br, .05, .06, .30)
        return legs(b, pose, {'_l': (ank['_l'] + [-.005, 0, -.015], 0), '_r': (ank['_r'] + [-.045, 0, .055], 0)})

    def gait(p, run):
        c = tau * p
        small = (.5 if run else .68) if gown else 1.
        if run:   # foot: z, lift, pitch
            K = [(0, .24, .015, -10), (.12, .02, 0, 0), (.30, -.36, .10, 46), (.48, -.42, .36, 62), (.68, .02, .40, 25), (.86, .34, .17, -12)]
            pose = {'root': (0, -.055 + .040 * cos(2 * c - 3.9), .02), 'pelvis': E(9, -9 * cos(c), 2 * sin(c)), 'spine_02': E(4, 8 * cos(c), 0), 'spine_03': E(4, 9 * cos(c), 0), 'head': E(-11, -8 * cos(c), 0)}
        else:
            K = [(0, .34, .012, -20), (.10, .24, 0, 0), (.36, -.06, 0, 0), (.54, -.27, .045, 24), (.64, -.36, .115, 46), (.80, -.02, .125, 22), (.92, .30, .050, -14)]
            pose = {'root': (.012 * sin(c - .6), -.030 - .014 * cos(2 * c - .5), 0), 'pelvis': E(2, -6 * cos(c), 2 * sin(c - .5)), 'spine_02': E(1, 5 * cos(c), -1 * sin(c - .5)), 'spine_03': E(1, 5 * cos(c), -1 * sin(c - .5)), 'head': E(-2, -4 * cos(c), 0)}
        feet = {}
        for q, o in (('_l', 0), ('_r', .5)):
            z, y, a = track(p + o, K)
            feet[q] = (ank[q] * [.62, 1, 1] + [0, max(0, y) * (.4 if gown else 1), z * small], a * small)
        pose = legs(b, pose, feet)
        for sg, o in ((1, 0), (-1, .5)):
            w = -cos(tau * (p + o) - .15)   # against the leg of the same side
            if run: u = w * .75 - .05; pose |= {('upperarm_l' if sg > 0 else 'upperarm_r'): (sg * .30, -1, u), ('lowerarm_l' if sg > 0 else 'lowerarm_r'): (-sg * .10, -.35 - .25 * w * -1, 1.), ('hand_l' if sg > 0 else 'hand_r'): (-sg * .1, -.1, 1)}
            else: pose |= arm(sg, .27, .40 * w - .02, .10, .40 * w + .26 + .10 * w)
        return pose

    def talk(p):
        w, v = sin(tau * p * 2), sin(tau * p * 3 + 1)
        pose = idle(p)
        pose['head'] = E(-1 + 4 * v, 5 * w, 3 * sin(tau * p))
        pose['spine_03'] = E(1, 3 * w, 0)
        pose |= {'upperarm_r': (-.34, -1, .34 + .10 * w), 'lowerarm_r': (-.05 - .28 * w, -.18 + .30 * v, 1), 'hand_r': (-.05 - .3 * w, .1 + .35 * v, 1), 'upperarm_l': (.34, -1, .16 - .05 * v), 'lowerarm_l': (-.05 + .22 * v, -.55 + .15 * w, .85), 'hand_l': (0, -.3 + .2 * w, 1)}
        return pose
    return dict(idle=(120, idle), walk=(20, lambda p: gait(p, False)), run=(18, lambda p: gait(p, True)), talk=(90, talk))


def animate(D, names, rig_, up):
    """Writes the clips. The poses come as turns in the game's axes; each bone keeps the difference to its parent."""
    A = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, up], [0, 0, 0, 1.]])
    Ai = np.linalg.inv(A)
    arm, B = rig_.data, rig_.pose.bones
    rest = {n: np.array(arm.bones[n].matrix_local) for n in names}
    par = {n: (arm.bones[n].parent.name if arm.bones[n].parent else None) for n in names}
    ix = {n: hd.BASE.names.index(n) for n in names}
    for name, (frames, pose) in clips(D.b, D.gown).items():
        act = bpy.data.actions.new(name)
        rig_.animation_data_create()
        rig_.animation_data.action = act
        last = {}
        for f in range(frames + 1):
            G = hd.rig(D.b, pose(f / frames % 1))
            M = {n: A @ G[ix[n]] @ Ai @ rest[n] for n in names}
            for n in names:
                p = par[n]
                L = np.linalg.inv(rest[n]) @ M[n] if not p else np.linalg.inv(np.linalg.inv(rest[p]) @ rest[n]) @ np.linalg.inv(M[p]) @ M[n]
                q = mathutils.Matrix(L.tolist()).to_quaternion()
                if n in last and q.dot(last[n]) < 0: q.negate()
                last[n] = q
                B[n].rotation_mode = 'QUATERNION'
                B[n].rotation_quaternion = q
                B[n].keyframe_insert('rotation_quaternion', frame=f)
                if not p: B[n].location = L[:3, 3]; B[n].keyframe_insert('location', frame=f)
        t = rig_.animation_data.nla_tracks.new()
        t.name = name
        t.strips.new(name, 0, act).name = name
        t.mute = True
        rig_.animation_data.action = None
    for b in B: b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0)


# ---------------------------------------------------------------- one person
def make(who, tier, out):
    T = TIER[tier]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    D = hd.CAST[who]()
    b = D.b
    D.gown = who == 'trader'
    D.short = lambda h: np.linalg.norm(h.P[:, -1] - h.P[:, 0], axis=1).mean() < .06
    hairs = [p for p in D.out if isinstance(p, hd.Hair)]
    # brows, lash line and stubble are paint
    X = np.concatenate([h.P.reshape(-1, 3) for h in hairs if h.name == 'brow'])
    paint = [(X, .0011, .85, np.mean([h.col.mean(0) for h in hairs if h.name == 'brow'], 0))]
    lash = next(p for p in D.out if p.name == 'lashes')
    paint.append((lash.P, .0010, .8, np.array([.02, .014, .01])))
    for h in hairs:
        if h.name in ('beard', 'hair'): paint.append((h.P[:, 0], (.0022 if h.name == 'beard' else .0035) if not D.short(h) or h.name == 'beard' else .005, .22 if h.name == 'beard' and np.linalg.norm(h.P[:, -1] - h.P[:, 0], axis=1).mean() < .005 else .8, h.col.mean(0)))
    if who == 'kit': paint.append((b.P[hd.scalp(b)(b.P) > .002], .0030, .9, paint[-1][3]))
    D.paint = paint
    G0 = hd.rig(b, {})
    locks = [h for h in hairs if h.name in ('hair', 'beard') and np.linalg.norm(h.P[:, -1] - h.P[:, 0], axis=1).mean() > .008]
    D.cards = ['beard' if D.short(h) else 'hair' for h in locks]
    plume = next((h for h in hairs if h.name == 'plume'), None)
    D.out = [p for p in D.out if not isinstance(p, hd.Hair) and p.name != 'lashes']
    if plume is not None:   # the feather as a blade
        tip = plume.P[:, -1]
        c = plume.P[:, 0].mean(0)
        t = np.linalg.svd(plume.P[:, 0] - c, full_matrices=False)[2][0]
        t *= np.sign(t[1])
        r, w = (plume.P[:, 0] - c) @ t, plume.P[:, -1] - plume.P[:, 0]
        s = np.linalg.svd(w - w.mean(0), full_matrices=False)[2][0]
        rows = []
        for q in np.linspace(r.min(), r.max(), 10):
            k = np.abs(r - q) < .012
            m = plume.P[k, 0].mean(0)
            h = np.percentile((tip[k] - m) @ s, (4, 96))
            rows += [m + s * h[0], m + [0, 0, .001], m + s * h[1]]
        D.add('feather', np.array(rows), hd.quads(10, 3), 'linen', (.62, .54, .42), bone='head', thick=.0015)
    at = hd.stage(D, {}, (0, 0, 0), 0.)
    up = D.up = float(at[1])
    high = [o for o in bpy.data.objects if o.type == 'MESH']
    names = ['skin'] + [p.name for p in D.out]
    assert len(high) == len(names), (len(high), len(names))
    order = sorted(high, key=lambda o: list(bpy.data.objects).index(o))
    for o in high: o['part'] = o.name.split('.')[0]
    low = lows(D, high, tier)
    unwrap([q for *_, q in low], T['strip'])
    maps = atlas(low, high, T['size'], tier == 'near')
    col = to_srgb(np.clip(maps['EMIT'], 0, 1)) * (.58 + .42 * np.clip(maps['AO'] * 1.15, 0, 1))
    alpha = np.ones(col.shape[:2])
    h = int(T['size'] * T['strip'])
    if locks:
        C, A = pattern(locks[0].col.mean(0), T['size'], h, 0 if D.short(locks[0]) else 1)
        col[:h], alpha[:h] = to_srgb(C[::-1]), A[::-1]

    names, M = skeleton(b)
    W = [(b.P, b.W2)] + [(p.P, p.W if p.bone is None else np.repeat(np.eye(len(b.i))[b.i[p.bone]][None], len(p.P), 0)) for p in D.out]
    rest = {}
    for (P, w), n in zip(W, ['skin'] + [p.name for p in D.out]):
        w = w / w.sum(1, keepdims=True)
        Q = b.pose(P, w, G0) + [0, up, 0]
        rest.setdefault(n, []).append((hd.bl(Q), w @ M))
    rest = {n: (cKDTree(np.concatenate([q for q, _ in v])), np.concatenate([w for _, w in v])) for n, v in rest.items()}

    V, F, U, N, S, off = [], [], [], [], [], 0
    for n, _, q in low:
        me = q.data
        co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3).astype(float)
        me.calc_loop_triangles()
        t = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('loops', t)
        lv = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', lv)
        uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv)
        nn = np.empty(len(me.vertices) * 3, 'f4'); me.vertex_normals.foreach_get('vector', nn)
        tree, w = rest['skin' if n == 'face' else n]
        d, i = tree.query(co, 4)
        k = 1 / (d + 1e-4)
        ws = (w[i] * (k / k.sum(1, keepdims=True))[..., None]).sum(1)
        V.append(co); F.append(lv[t].reshape(-1, 3) + off); U.append(uv.reshape(-1, 2)[t].reshape(-1, 3, 2)); N.append(nn.reshape(-1, 3)); S.append(ws); off += len(co)
    head = np.eye(len(names))[names.index('head')]
    for hh in locks:
        P, f, uv, nn = cards(D, hh, tier, T['strip'])
        P = hd.bl(P + [0, up, 0]); nn = hd.bl(nn)
        ws = np.repeat(head[None], len(P), 0)
        if not D.short(hh):   # long locks lie on the shoulders: below the neck they follow the chest a little
            low_ = np.clip((b.J['neck_01'][1] + up + .02 - P[:, 2]) / .16, 0, .75)[:, None]
            ws = ws * (1 - low_) + np.eye(len(names))[names.index('spine_03')] * low_
        V.append(P); F.append(f + off); U.append(uv[f]); N.append(nn); S.append(ws); off += len(P)
    V, F, U, N, S = map(np.concatenate, (V, F, U, N, S))
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    ob = put('person', V, F)
    assert len(ob.data.polygons) == len(F), 'faces were dropped'
    ob.data.uv_layers.new(name='uv').data.foreach_set('uv', U.astype('f4').ravel())
    ob.data.normals_split_custom_set_from_vertices((N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)).tolist())

    # bones
    arm = bpy.data.armatures.new(who)
    rg = bpy.data.objects.new(f'{who}-rig', arm)
    bpy.context.collection.objects.link(rg)
    bpy.context.view_layer.objects.active = rg
    bpy.ops.object.mode_set(mode='EDIT')
    for n in names:
        e = arm.edit_bones.new(n)
        e.head, e.tail = hd.bl(b.J[n] + [0, up, 0]), hd.bl(b.E[n] + [0, up, 0])
        if (e.tail - e.head).length < .01: e.tail = e.head + mathutils.Vector((0, 0, .05))
    for n in names:
        p = hd.BASE.bones[n].get('parent')
        if p in names: arm.edit_bones[n].parent = arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    k = np.argsort(-S, 1)[:, :4 if tier == 'near' else 3]
    v = np.take_along_axis(S, k, 1)
    v = np.where(v < .02, 0, v)
    v /= v.sum(1, keepdims=True)
    gs = [ob.vertex_groups.new(name=n) for n in names]
    for i in range(len(V)):
        for j, x in zip(k[i], v[i]):
            if x: gs[j].add([i], float(x), 'REPLACE')
    ob.parent = rg
    ob.modifiers.new('rig', 'ARMATURE').object = rg
    ob.data.materials.append(surface(who, np.dstack([col, alpha]), maps.get('NORMAL'), bool(locks)))
    sc.render.fps = 30
    animate(D, names, rg, up)
    export(f'{out}/person-{who}{"" if tier == "near" else "-light"}.glb', [ob, rg], animations=True, quality=84)
    slim(f'{out}/person-{who}{"" if tier == "near" else "-light"}.glb')


def slim(path):
    """Half the weight per point: normals and bone weights in bytes, places on the map in 16 bits (KHR_mesh_quantization, which three.js reads)."""
    import json, struct
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j, blob = json.loads(b[20:20 + n]), b[28 + n:]
    kind = {'NORMAL': (5120, 'i1', 127, 4), 'TEXCOORD_0': (5123, '<u2', 65535, 2), 'WEIGHTS_0': (5121, 'u1', 255, 4)}
    new = {}
    for m in j['meshes']:
        for p in m['primitives']:
            for k, (ct, dt, top, w) in kind.items():
                a = j['accessors'][p['attributes'][k]]
                if a['componentType'] != 5126: continue
                v = j['bufferViews'][a['bufferView']]
                c = {'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
                x = np.frombuffer(blob, '<f4', a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
                q = np.round(x * top)
                if k == 'WEIGHTS_0': q[np.arange(len(q)), q.argmax(1)] += top - q.sum(1)
                if k == 'TEXCOORD_0': q = np.clip(q, 0, top)
                y = np.zeros((len(q), w), dt)
                y[:, :c] = q
                a.update(componentType=ct, normalized=True)
                a.pop('min', 0), a.pop('max', 0)
                new[a['bufferView']] = (y.tobytes(), w * np.dtype(dt).itemsize)
    out = b''
    for i, v in enumerate(j['bufferViews']):
        o = v.get('byteOffset', 0)
        d, stride = new.get(i, (blob[o:o + v['byteLength']], None))
        out += b'\0' * (-len(out) % 4)
        v.update(byteOffset=len(out), byteLength=len(d))
        if stride: v['byteStride'] = stride
        out += d
    out += b'\0' * (-len(out) % 4)
    j['buffers'][0]['byteLength'] = len(out)
    for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted({*j.get(k, []), 'KHR_mesh_quantization'})
    s = json.dumps(j, separators=(',', ':')).encode()
    s += b' ' * (-len(s) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(s) + len(out)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(out), 0x004E4942) + out)
    print(f'{path}: {os.path.getsize(path) / 1024:.0f} KB when packed')
    if '--sizes' in sys.argv: print(sorted(((v['byteLength'] // 1024, i) for i, v in enumerate(j['bufferViews'])), reverse=True)[:8])


def surface(name, rgba, normal, holes):
    import tempfile
    from PIL import Image
    d = tempfile.mkdtemp()
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Metallic'].default_value, p.inputs['Roughness'].default_value = 0, .92
    def tex(a, tag, data):
        f = f'{d}/{name}-{tag}.png'
        Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(f)
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(f)
        if data: n.image.colorspace_settings.name = 'Non-Color'
        return n
    c = tex(rgba if holes else rgba[..., :3], 'color', False)
    nt.links.new(c.outputs[0], p.inputs['Base Color'])
    if holes:   # cut out, not see-through: no sorting, one draw
        r = nt.nodes.new('ShaderNodeMath')
        r.operation = 'GREATER_THAN'
        r.inputs[1].default_value = .42
        nt.links.new(c.outputs[1], r.inputs[0])
        nt.links.new(r.outputs[0], p.inputs['Alpha'])
    if normal is not None:
        k = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(tex(normal, 'normal', True).outputs[0], k.inputs['Color'])
        nt.links.new(k.outputs[0], p.inputs['Normal'])
    m.use_backface_culling = False
    return m


if __name__ == '__main__':
    os.makedirs(hd.OUT, exist_ok=True)
    for who in hd.A:
        for tier in ([hd.O['tier']] if 'tier' in hd.O else TIER): make(who, tier, hd.OUT)

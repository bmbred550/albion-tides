"""
High-detail kit for look-development pictures in Blender (Cycles, processor only): a geometry collector, surfaces made in
code (no photographs, so nothing to license), sky, sun and film. Used by culture_circles.py.

Blender's axes: z up, metres. A Geo collects faces per surface under a stack of transforms, then build() makes one mesh for each.
"""
import math, os
import numpy as np, bpy

HAZE = (.78, .66, .52)


class Geo:
    def __init__(self, seed=1): self.d, self.st, self.rng, self.tris = {}, [np.eye(4)], np.random.default_rng(seed), 0; self.tone = .5   # tone: how light a whole house is, 0 to 1
    def push(self, x=0, y=0, z=0, rot=0, m=None):
        if m is None: c, s = math.cos(rot), math.sin(rot); m = np.array([[c, -s, 0, x], [s, c, 0, y], [0, 0, 1, z], [0, 0, 0, 1.]])
        self.st.append(self.st[-1] @ m); return self
    def __enter__(self): return self
    def __exit__(self, *a): self.st.pop()
    def add(self, mat, V, F, uv=None, rnd=None, smooth=False):
        V = np.asarray(V, float); F = np.asarray(F, int)
        if not len(F): return
        if uv is None:
            P = V[F]; n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ax = np.abs(n).argmax(1); uv = np.empty(F.shape + (2,))
            for a, (i, j) in enumerate(((1, 2), (0, 2), (0, 1))): k = ax == a; uv[k] = P[k][..., [i, j]]
        r = np.full(len(V), self.rng.random()) if rnd is None else np.broadcast_to(np.asarray(rnd, float), len(V))
        M = self.st[-1]; self.d.setdefault(mat, []).append((V @ M[:3, :3].T + M[:3, 3], F, uv, r, smooth, self.tone)); self.tris += len(F) * (F.shape[1] - 2)
    BOX = np.array([[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]])
    def box(self, mat, x0, y0, z0, x1, y1, z1, wob=0, rnd=None, grain=False):
        V = np.array([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], float)
        if wob: V += self.rng.normal(0, wob, V.shape)
        uv = None
        if grain:
            L = int(np.argmax([x1 - x0, y1 - y0, z1 - z0])); P = V[self.BOX]; oth = [i for i in range(3) if i != L]; uv = np.stack([P[..., L], P[..., oth[0]] + P[..., oth[1]]], -1)
        self.add(mat, V, self.BOX, uv, rnd)
    def beam(self, mat, a, b, w, d, up=(0, 0, 1), wob=.004, rnd=None):
        """A squared timber from a to b; w across, d along up."""
        a, b, up = (np.asarray(q, float) for q in (a, b, up)); t = b - a; L = np.linalg.norm(t); t /= L; s = np.cross(t, up)
        if np.linalg.norm(s) < 1e-3: s = np.cross(t, (0, 1, 0))
        s /= np.linalg.norm(s); u = np.cross(s, t); V = np.array([p + s * i * w / 2 + u * j * d / 2 for p in (a, b) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        V += self.rng.normal(0, wob, V.shape); F = np.array([[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 3, 2, 1], [4, 5, 6, 7]]); q = np.array([0, w, w + d, 2 * w + d, 2 * w + 2 * d])
        uv = np.array([[[0, q[i]], [0, q[i + 1]], [L, q[i + 1]], [L, q[i]]] for i in range(4)] + [[[0, 0], [w, 0], [w, d], [0, d]]] * 2); self.add(mat, V, F, uv, rnd)
    def curve(self, mat, pts, w, d, up=(0, 0, 1)):
        r = self.rng.random()
        for a, b in zip(pts[:-1], pts[1:]): self.beam(mat, a, b, w, d, up, .002, r)
    def poly(self, mat, pts, thick, y=0):
        """A flat outline [(x, z)...] (anticlockwise from the front, front at y) pushed back by thick. Convex or star shaped from its middle."""
        P = np.asarray(pts, float); n = len(P); c = P.mean(0); V = np.concatenate([np.c_[P[:, 0], np.full(n, y), P[:, 1]], [[c[0], y, c[1]]], np.c_[P[:, 0], np.full(n, y + thick), P[:, 1]], [[c[0], y + thick, c[1]]]])
        i = np.arange(n); j = (i + 1) % n; self.add(mat, V, np.r_[np.c_[i, j, np.full(n, n)], np.c_[j + n + 1, i + n + 1, np.full(n, 2 * n + 1)]]); self.add(mat, V, np.c_[j, i, i + n + 1, j + n + 1])
    def lathe(self, mat, prof, n=20, x=0, y=0, z=0, a0=0, a1=2 * math.pi, rnd=None, smooth=True):
        prof = np.asarray(prof, float); a = np.linspace(a0, a1, n + 1); R, H = prof[:, 0], prof[:, 1]
        V = np.stack([x + R[:, None] * np.cos(a), y + R[:, None] * np.sin(a), z + np.repeat(H[:, None], n + 1, 1)], -1).reshape(-1, 3)
        k = len(prof); i, j = np.meshgrid(np.arange(k - 1), np.arange(n), indexing='ij'); q = (i * (n + 1) + j).ravel(); F = np.stack([q, q + 1, q + n + 2, q + n + 1], 1)
        s = np.r_[0, np.cumsum(np.hypot(np.diff(R), np.diff(H)))]; U = np.stack([np.tile(a * max(R.max(), .05), k), np.repeat(s, n + 1)], -1); U = U[:, ::-1] if SURF.get(mat, ' ')[0] == 'wood' else U; self.add(mat, V, F, U[F], rnd, smooth)
    def tube(self, mat, pts, r, n=7, rnd=None):
        P = np.asarray(pts, float); r = np.broadcast_to(r, len(P)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        s = np.cross(T, (0, 0, 1.)); l = np.linalg.norm(s, axis=1); s[l < .05] = np.cross(T[l < .05], (1., 0, 0)); s /= np.linalg.norm(s, axis=1)[:, None]; u = np.cross(s, T); a = np.linspace(0, 2 * math.pi, n + 1)
        V = (P[:, None] + (s[:, None] * np.cos(a)[None, :, None] + u[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(len(P) - 1), np.arange(n), indexing='ij'); q = (i * (n + 1) + j).ravel(); F = np.stack([q, q + n + 1, q + n + 2, q + 1], 1)[:, ::-1]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        U = np.stack([np.repeat(L, n + 1), np.tile(a * r.mean(), len(P))], -1); self.add(mat, V, F, U[F], rnd, True)
    def tiles(self, mat, o, u, v, L, S, prof, w, e, lift=.025, jit=.012):
        """Lays a roof slope with single tiles. o: corner at the eaves, u along them, v up the slope; L x S metres; prof: [(x 0..1, height)]; w, e: width and exposure."""
        o, u, v = (np.asarray(q, float) for q in (o, u, v)); n = np.cross(u, v); nu, nv = max(1, round(L / w)), max(1, round(S / e)); w, e = L / nu, S / nv; prof = np.asarray(prof, float); k = len(prof)
        i, j = (q.ravel() for q in np.meshgrid(np.arange(nu), np.arange(nv), indexing='ij')); N = len(i); g = self.rng; off = (j % 2) * .5 if k == 2 else 0
        a = (i + off + g.normal(0, jit, N))[:, None] * w + prof[:, 0] * w; b0 = (j * e + g.normal(0, jit * 1.4, N))[:, None] + np.zeros(k); h = prof[:, 1] + g.uniform(0, lift * .5, N)[:, None]; sk = g.normal(0, jit, N)[:, None] * (prof[:, 0] - .5)
        sag = (-.05 * np.sin(np.pi * np.clip(a / L, 0, 1)) * np.sin(np.pi * np.clip(b0 / S, 0, 1)))
        def row(b, hh): return o + a[..., None] * u + b[..., None] * v + (hh + sag)[..., None] * n
        V = np.stack([row(b0 + sk - e * .15, h + lift), row(b0 + e * 1.05 + sk, h + .004), row(b0 + sk - e * .15, h + .002)], 1).reshape(-1, 3); s = np.arange(k - 1); base = (np.arange(N) * 3 * k)[:, None, None]
        F = np.r_[np.c_[s, s + 1, s + k + 1, s + k], np.c_[s + 2 * k, s + 2 * k + 1, s + 1, s]][None] + base; self.add(mat, V, F.reshape(-1, 4), None, np.repeat(g.random(N), 3 * k))
    def build(self):
        out = []
        for name, parts in self.d.items():
            off, lv, lf, V, U, R, sm, to = 0, [], [], [], [], [], [], []
            for v, f, uv, r, s, t in parts: to.append(np.full(len(v), t)); V.append(v); lv.append((f + off).ravel()); lf.append(np.full(len(f), f.shape[1])); U.append(uv.reshape(-1, 2)); R.append(r); sm.append(np.full(len(f), s)); off += len(v)
            V, lv, lf, U, R, sm, to = map(np.concatenate, (V, lv, lf, U, R, sm, to)); me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(len(lv)); me.loops.foreach_set('vertex_index', lv.astype('i4'))
            me.polygons.add(len(lf)); me.polygons.foreach_set('loop_start', np.r_[0, np.cumsum(lf)[:-1]].astype('i4')); me.uv_layers.new(name='uv').data.foreach_set('uv', U.astype('f4').ravel()); me.attributes.new('rnd', 'FLOAT', 'POINT').data.foreach_set('value', R.astype('f4')); me.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', to.astype('f4'))
            me.polygons.foreach_set('use_smooth', sm); me.update(calc_edges=True); me.materials.append(surface(name)); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); out.append(ob)
        return out


class Nodes:
    """Short words for shader nodes. Everything returns a socket."""
    def __init__(self, nt): self.nt = nt
    def put(self, s, v):
        if isinstance(v, bpy.types.NodeSocket): self.nt.links.new(v, s)
        elif v is not None: s.default_value = (*v, 1) if s.type == 'RGBA' and len(v) == 3 else v
    def node(self, kind, inputs=None, **props):
        n = self.nt.nodes.new('ShaderNode' + kind)
        for k, v in props.items(): setattr(n, k, v)
        for k, v in (inputs or {}).items(): self.put(n.inputs[k], v)
        return n
    def math(self, op, a, b=0, c=None): return self.node('Math', {0: a, 1: b, **({2: c} if c is not None else {})}, operation=op).outputs[0]
    def ramp(self, x, a, b, lo=0., hi=1.): return self.node('MapRange', {0: x, 1: a, 2: b, 3: lo, 4: hi}, clamp=True, interpolation_type='SMOOTHSTEP').outputs[0]
    def mix(self, f, a, b, mode='MIX'):
        n = self.nt.nodes.new('ShaderNodeMix'); n.data_type, n.blend_type = 'RGBA', mode; self.put(n.inputs[0], f); self.put(n.inputs[6], a); self.put(n.inputs[7], b); return n.outputs[2]
    def noise(self, v, scale, detail=5, rough=.55, stretch=None, warp=0):
        if stretch: v = self.node('VectorMath', {0: v, 1: stretch}, operation='MULTIPLY').outputs[0]
        return self.node('TexNoise', {'Vector': v, 'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': warp}).outputs[0]
    def vec(self, op, a, b): return self.node('VectorMath', {0: a, 1: b}, operation=op).outputs[0]
    def sep(self, v): return self.node('SeparateXYZ', {0: v}).outputs


lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
#: kind, then colours light to dark, then numbers of the kind
SURF = {
    'oak-dark': ('wood', '#3d2b1c', '#180f09', .62), 'oak-grey': ('wood', '#6d5f4e', '#372d23', .7), 'oak-door': ('wood', '#6a4526', '#341e10', .5), 'deal': ('wood', '#86693f', '#4e3920', .7), 'paint-red': ('wood', '#84322a', '#4c1a16', .5), 'paint-green': ('wood', '#4a5f48', '#28382b', .5), 'tarred': ('wood', '#33291f', '#130e0a', .55),
    'plaster-london': ('plaster', '#cdb68c', '#8a6e48', .9), 'plaster-ochre': ('plaster', '#c0935a', '#855c34', .9), 'limewash': ('plaster', '#e6dac4', '#ab9777', .7), 'plaster-pale': ('plaster', '#d5c19c', '#957a55', .8),
    'brick-dutch': ('brick', '#7d5140', '#4c3027', .19, .05, '#c3b69c'), 'brick-hanse': ('brick', '#8f4531', '#57291f', .27, .085, '#cbb79b'), 'brick-london': ('brick', '#95523a', '#68382a', .22, .06, '#b9a88c'), 'brick-pale': ('brick', '#c89a6c', '#a4744c', .28, .055, '#d8c6a4'),
    'stone': ('stone', '#c8b896', '#8d7c61', .75, .34), 'stone-grey': ('stone', '#a49a88', '#6b6356', .8, .36), 'sandstone': ('stone', '#d9c08f', '#a98c5d', 1.6, .9), 'coping': ('stone', '#9c9282', '#655c4e', 30, 30),
    'tile-red': ('tile', '#8f4a30', '#472519', 1), 'tile-dark': ('tile', '#5c5450', '#2f2c2c', 1), 'tile-hanse': ('tile', '#a84c2b', '#5b2617', 1), 'tile-pale': ('tile', '#b87c50', '#6f4329', 1), 'lead': ('tile', '#8d9396', '#5d6467', .4),
    'cobble': ('pebble', '#857a69', '#3e372e'), 'cobble-warm': ('pebble', '#b09a78', '#6f5c44'), 'klinker': ('pebble', '#7c5847', '#46322b'), 'fieldstone': ('pebble', '#9a8a7f', '#524a48'), 'ground': ('ground', '#4d4233', '#2a231b'), 'ground-warm': ('ground', '#8d7452', '#574530'),
    'glass-diamond': ('glass', 'diamond'), 'glass-square': ('glass', 'square'), 'glass-lit': ('glow', '#ff9d42', 7), 'iron': ('metal', '#2c2a29', .55), 'gilt': ('metal', '#c08c34', .3), 'copper': ('tile', '#6d8f7c', '#476455', .3),
    'sack': ('cloth', '#85745a', '#463a2a'), 'canvas-red': ('stripe', '#a2503c', '#d3bf98'), 'canvas-pale': ('cloth', '#d2c19c', '#9c875f'), 'rope': ('cloth', '#93784e', '#574427'), 'terracotta': ('plaster', '#a5623c', '#6e3b22', .5), 'azulejo': ('azulejo',),
    'bark': ('wood', '#5c5044', '#2b241d', .9), 'leaf-elm': ('leaf', '#5f7a2e', '#2f4a1a'), 'leaf-orange': ('leaf', '#3f6426', '#1d3a16'), 'leaf-palm': ('leaf', '#5f7a3a', '#34491f'), 'leaf-ivy': ('leaf', '#4d6a2b', '#26391a'), 'orange': ('plain', '#c56a08', .62), 'olive': ('plain', '#4a4f1e', .5), 'coal': ('plain', '#1b1a1a', .45), 'peat': ('plain', '#3a281b', 1), 'cheese': ('plain', '#b98a3a', .6), 'biscuit': ('plaster', '#b89a74', '#86684a', .35), 'sand': ('ground', '#a98c62', '#7b6242'), 'net': ('cloth', '#6b5637', '#40311e'), 'apple': ('plain', '#7d7030', .45), 'cabbage': ('plain', '#6e8a4c', .6), 'water': ('water', '#14211c'), 'dark': ('plain', '#120d09', 1),
}


def surface(name):
    if name in bpy.data.materials: return bpy.data.materials[name]
    kind, *a = SURF[name]; m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = Nodes(nt); uv = N.node('UVMap', uv_map='uv').outputs[0]; rnd = N.node('Attribute', attribute_name='rnd').outputs['Fac']; geo = N.node('NewGeometry'); pos = geo.outputs['Position']; wz = N.sep(pos)[2]
    c = [lin(h) if isinstance(h, str) and h[0] == '#' else h for h in a]; seed = N.node('CombineXYZ', {0: N.math('MULTIPLY', rnd, 37), 1: N.math('MULTIPLY', rnd, 91), 2: 0}).outputs[0]; own = N.vec('ADD', uv, seed); extra = {}; dirt, bevel = .75, 0
    big = N.noise(pos, .45, 4); fine = N.noise(pos, 38, 4, .65); H = fine; hd = .002; rough = .8
    if kind == 'wood':
        g = N.noise(own, 9, 7, .62, (.16, 4.5, 1), .25); crack = N.ramp(N.noise(own, 7, 3, .5, (.09, 5, 1)), .60, .66); ring = N.noise(own, 3, 2, .5, (.3, 3, 1)); col = N.mix(N.ramp(g, .3, .7), c[1], c[0]); col = N.mix(N.math('MULTIPLY', crack, .8), col, (.012, .008, .005)); col = N.mix(N.ramp(rnd, 0, 1, 0, .35), col, N.mix(.5, col, (.35, .32, .28)))
        H = N.math('SUBTRACT', N.math('ADD', g, N.math('MULTIPLY', ring, .5)), N.math('MULTIPLY', crack, 1.4)); hd = .009; rough = N.ramp(g, .2, .8, c[2] + .2, c[2] - .02); bevel = .012
    elif kind == 'plaster':
        p = N.noise(pos, 1.6, 6, .62); s = N.noise(pos, 5, 5, .6, (1, 1, .12)); col = N.mix(N.ramp(p, .35, .7), c[1], c[0]); col = N.mix(N.math('MULTIPLY', N.ramp(s, .52, .75), c[2] * .7), col, tuple(q * .45 for q in c[1])); cr = N.node('TexVoronoi', {'Vector': N.vec('ADD', pos, N.vec('MULTIPLY', N.node('TexNoise', {'Vector': pos, 'Scale': 3}).outputs[1], (.5, .5, .5))), 'Scale': .9}, feature='DISTANCE_TO_EDGE').outputs[0]
        k = N.math('MULTIPLY', N.ramp(cr, 0, .006, 1, 0), N.ramp(big, .5, .62)); worn = N.math('MULTIPLY', N.ramp(N.noise(pos, 1.15, 7, .66), .6, .635), c[2]); col = N.mix(N.math('MULTIPLY', worn, .75), col, N.mix(fine, (.2, .115, .06), (.34, .22, .125))); col = N.mix(N.ramp(N.noise(pos, 26, 5, .7), .5, .8, 0, .3), col, tuple(q * .4 for q in c[1])); col = N.mix(N.math('MULTIPLY', k, .7), col, tuple(q * .2 for q in c[1])); H = N.math('ADD', N.math('SUBTRACT', N.math('MULTIPLY', N.noise(pos, 4, 5), 1.6), N.math('MULTIPLY', worn, 1.1)), N.math('MULTIPLY', fine, .22)); H = N.math('SUBTRACT', H, k); hd = .012; rough = .88
    elif kind == 'brick':
        w = N.vec('ADD', uv, N.vec('MULTIPLY', N.vec('SUBTRACT', N.node('TexNoise', {'Vector': uv, 'Scale': 6}).outputs[1], (.5, .5, .5)), (.012, .012, 0))); b = N.node('TexBrick', {'Vector': w, 'Color1': c[0], 'Color2': c[1], 'Mortar': c[4], 'Scale': 1, 'Mortar Size': .0055, 'Mortar Smooth': .35, 'Bias': -.1, 'Brick Width': c[2], 'Row Height': c[3]}, offset=.5)
        cell = N.node('TexWhiteNoise', {'Vector': N.vec('FLOOR', N.vec('DIVIDE', uv, (c[2] / 2, c[3], 1)), (0, 0, 0))}, noise_dimensions='3D').outputs[0]; col = N.mix(N.ramp(N.noise(uv, 14, 5), .35, .75, 0, .5), b.outputs[0], tuple(q * .4 for q in c[1])); col = N.mix(N.math('MULTIPLY', N.ramp(cell, .86, .92), N.math('SUBTRACT', 1, b.outputs[1])), col, tuple(q * .3 for q in c[1])); col = N.mix(b.outputs[1], col, N.mix(N.ramp(big, .4, .65), c[4], tuple(q * .45 for q in c[4])))
        H = N.math('ADD', N.math('MULTIPLY', N.math('SUBTRACT', 1, b.outputs[1]), 1.), N.math('MULTIPLY', N.noise(uv, 45, 4), .5)); hd = .009; rough = .82
    elif kind == 'stone':
        w = N.vec('ADD', uv, N.vec('MULTIPLY', N.vec('SUBTRACT', N.node('TexNoise', {'Vector': uv, 'Scale': 3}).outputs[1], (.5, .5, .5)), (.02, .02, 0))); b = N.node('TexBrick', {'Vector': w, 'Color1': c[0], 'Color2': tuple(.55 * p + .45 * q for p, q in zip(c[0], c[1])), 'Mortar': tuple(q * .5 for q in c[1]), 'Scale': 1, 'Mortar Size': .006, 'Mortar Smooth': .5, 'Brick Width': c[2], 'Row Height': c[3]}, offset=.45)
        pit = N.noise(uv, 11, 8, .68); col = N.mix(N.ramp(pit, .38, .72), N.mix(.55, b.outputs[0], c[1]), b.outputs[0]); H = N.math('ADD', N.math('MULTIPLY', N.math('SUBTRACT', 1, b.outputs[1]), .9), pit); hd = .014; rough = .85; bevel = .02
    elif kind == 'tile':
        col = N.mix(rnd, c[1], c[0]); col = N.mix(N.ramp(N.noise(pos, 7, 5), .4, .75, 0, .55), col, tuple(q * .45 for q in c[1])); moss = N.math('MULTIPLY', N.ramp(N.noise(pos, .9, 5, .7), .54, .7), .55 * c[2]); col = N.mix(moss, col, (.075, .085, .03)); col = N.mix(N.ramp(N.noise(pos, 16, 3), .66, .72, 0, .35 * c[2]), col, (.42, .4, .32)); H = N.math('ADD', N.noise(pos, 24, 5), fine); hd = .005; rough = .78
    elif kind == 'pebble':
        col = N.mix(rnd, c[1], c[0]); col = N.mix(N.ramp(N.noise(pos, 12, 6), .35, .75, 0, .6), col, tuple(q * .5 for q in c[1])); wet = N.ramp(N.noise(pos, .42, 3), .46, .6); col = N.mix(N.math('MULTIPLY', wet, .5), col, tuple(q * .3 for q in c[1])); H = N.math('ADD', N.noise(pos, 30, 5), fine); hd = .004; rough = N.math('SUBTRACT', .8, N.math('MULTIPLY', wet, .52)); dirt = .6
    elif kind == 'ground':
        wet = N.ramp(N.noise(pos, .42, 3), .5, .6); col = N.mix(N.noise(pos, 5, 6), c[1], c[0]); col = N.mix(N.math('MULTIPLY', wet, .6), col, tuple(q * .3 for q in c[1])); H = N.noise(pos, 8, 7); hd = N.math('SUBTRACT', .02, N.math('MULTIPLY', wet, .0195)); rough = N.math('SUBTRACT', .95, N.math('MULTIPLY', wet, .87))
    elif kind == 'cloth': wv = N.node('TexWave', {'Vector': uv, 'Scale': 55, 'Distortion': 1}).outputs[1]; col = N.mix(N.ramp(N.noise(pos, 6, 5), .3, .7), c[1], c[0]); H = N.math('ADD', wv, N.noise(pos, 10, 5)); hd = .004; rough = .95
    elif kind == 'stripe': st = N.ramp(N.math('FRACT', N.math('MULTIPLY', N.sep(uv)[0], 2.2)), .47, .53); col = N.mix(st, c[0], c[1]); col = N.mix(N.ramp(N.noise(pos, 3, 6), .4, .8, 0, .6), col, tuple(q * .45 for q in c[1])); extra = {'Subsurface Weight': 0}; H = N.noise(pos, 6, 5); hd = .01; rough = .95
    elif kind == 'leaf': col = N.mix(rnd, c[1], c[0]); extra = {'Specular IOR Level': .35}; rough = .5; dirt = .3
    elif kind == 'metal': col = N.mix(N.ramp(fine, .45, .7), c[0], (.09, .045, .025)) if name == 'iron' else c[0]; extra = {'Metallic': .85}; rough = c[1]; dirt = .3
    elif kind == 'plain': col = N.mix(rnd, c[0], tuple(q * .6 for q in c[0])); rough = c[1]
    elif kind == 'azulejo':
        q = N.vec('SUBTRACT', N.vec('FRACTION', N.vec('MULTIPLY', uv, (7.2, 7.2, 1)), (0, 0, 0)), (.5, .5, 0)); X = N.sep(q); r = N.node('VectorMath', {0: q}, operation='LENGTH').outputs[1]; ang = N.math('ARCTAN2', X[0], X[1]); star = N.math('ADD', r, N.math('MULTIPLY', N.math('COSINE', N.math('MULTIPLY', ang, 8)), .07)); col = N.mix(N.ramp(star, .3, .32), lin('#2a4f8c'), lin('#e6dfcd')); col = N.mix(N.ramp(star, .15, .17), lin('#c98d2b'), col); col = N.mix(N.ramp(N.math('ADD', N.math('ABSOLUTE', X[0]), N.math('ABSOLUTE', X[1])), .78, .8), col, lin('#3f7a55'))
        ed = N.ramp(N.math('MAXIMUM', N.math('ABSOLUTE', X[0]), N.math('ABSOLUTE', X[1])), .475, .49); col = N.mix(ed, col, (.25, .2, .15)); H = N.math('SUBTRACT', N.noise(pos, 7, 3), ed); hd = .003; rough = .22; dirt = .5
    out = N.node('OutputMaterial').inputs[0]
    if kind == 'glow': sh = N.node('Emission', {0: c[0], 1: N.math('MULTIPLY', N.ramp(N.noise(pos, 2.5), .3, .7, .25, 1), c[1])}).outputs[0]
    elif kind == 'water':
        w = N.math('ADD', N.math('MULTIPLY', N.noise(pos, .55, 3, .5, (1, 1.8, 1), .6), 1.), N.math('ADD', N.math('MULTIPLY', N.noise(pos, 2.4, 3, .5, (1, 1.7, 1), .5), .3), N.math('MULTIPLY', N.noise(pos, 9, 2), .035))); bp = N.node('Bump', {'Height': w, 'Distance': .16, 'Strength': 1}).outputs[0]
        sh = N.node('BsdfPrincipled', {'Base Color': c[0], 'Roughness': .045, 'IOR': 1.33, 'Normal': bp}).outputs[0]
    elif kind == 'glass':
        X = N.sep(uv)
        if a[0] == 'diamond': p, q = N.math('ADD', N.math('MULTIPLY', X[0], 9), N.math('MULTIPLY', X[1], 6.4)), N.math('SUBTRACT', N.math('MULTIPLY', X[0], 9), N.math('MULTIPLY', X[1], 6.4))
        else: p, q = N.math('MULTIPLY', X[0], 8), N.math('MULTIPLY', X[1], 6)
        came = N.math('MAXIMUM', *(N.ramp(N.math('ABSOLUTE', N.math('SUBTRACT', N.math('FRACT', t), .5)), .42, .455) for t in (p, q))); cid = N.node('CombineXYZ', {0: N.math('FLOOR', p), 1: N.math('FLOOR', q), 2: rnd}).outputs[0]; wn = N.node('TexWhiteNoise', {'Vector': cid}, noise_dimensions='3D')
        tilt = N.vec('NORMALIZE', N.vec('ADD', geo.outputs['Normal'], N.vec('MULTIPLY', N.vec('SUBTRACT', wn.outputs[1], (.5, .5, .5)), (.16, .16, .16))), (0, 0, 0)); tilt = N.node('Bump', {'Height': N.noise(pos, 9, 2), 'Distance': .01, 'Strength': .5, 'Normal': tilt}).outputs[0]
        lit = N.math('MULTIPLY', N.ramp(rnd, .56, .6), N.ramp(N.noise(pos, 1.4), .25, .7, .15, 1)); g = N.node('BsdfPrincipled', {'Base Color': N.mix(wn.outputs[0], (.012, .016, .014), (.035, .042, .032)), 'Roughness': .07, 'Normal': tilt, 'Emission Color': lin('#ff9a3e'), 'Emission Strength': N.math('MULTIPLY', lit, N.ramp(wn.outputs[0], 0, 1, .9, 1.8))}).outputs[0]
        ld = N.node('BsdfPrincipled', {'Base Color': (.05, .05, .05), 'Roughness': .5, 'Metallic': .6}).outputs[0]; sh = N.node('MixShader', {0: came, 1: g, 2: ld}).outputs[0]
    else:
        if kind in ('plaster', 'brick', 'wood', 'tile'): tn = N.node('Attribute', attribute_name='tone').outputs['Fac']; col = N.mix(1., col, N.mix(tn, (.62, .6, .6), (1.3, 1.26, 1.18)), 'MULTIPLY')
        ao = N.node('AmbientOcclusion', {'Distance': .35}, samples=4).outputs[1]; grime = N.math('MULTIPLY', N.ramp(ao, .35, .95, 1, 0), N.ramp(N.noise(pos, 2.6, 5), .25, .7, .45, 1)); col = N.mix(N.math('MULTIPLY', grime, dirt), col, N.mix(.86, col, (.016, .012, .008)))
        if kind in ('plaster', 'brick', 'stone'): damp = N.math('MULTIPLY', N.ramp(N.math('SUBTRACT', wz, N.math('MULTIPLY', N.noise(pos, 1.7, 5), 1.7)), -.7, .5, 1, 0), .62); col = N.mix(damp, col, N.mix(.8, col, (.03, .028, .016)))
        nrm = N.node('Bevel', {0: bevel}, samples=3).outputs[0] if bevel else None; bp = N.node('Bump', {'Height': H, 'Distance': hd, 'Strength': 1, **({'Normal': nrm} if nrm else {})}).outputs[0]
        sh = N.node('BsdfPrincipled', {'Base Color': col, 'Roughness': rough, 'Normal': bp, **extra}).outputs[0]
        if kind in ('leaf', 'stripe') or name == 'canvas-pale': sh = N.node('MixShader', {0: .4 if kind == 'leaf' else .3, 1: sh, 2: N.node('BsdfTranslucent', {0: N.mix(.5, col, (.35, .4, .05)) if kind == 'leaf' else col}).outputs[0]}).outputs[0]
    # air: what is far away takes the colour of the evening
    dist = N.node('CameraData').outputs[2]; air = N.math('SUBTRACT', 1, N.math('EXPONENT', N.math('DIVIDE', dist, -520))); cam = N.node('LightPath').outputs[0]
    sh = N.node('MixShader', {0: N.math('MULTIPLY', air, cam), 1: sh, 2: N.node('Emission', {0: HAZE, 1: .8}).outputs[0]}).outputs[0]; nt.links.new(sh, out); return m


def sky(sun=(.93, -.12, .33), power=7.5, colour=(1, .66, .36), strength=.155):
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = Nodes(nt); s = np.array(sun) / np.linalg.norm(sun)
    t = N.node('TexSky', sky_type='MULTIPLE_SCATTERING', sun_disc=False, sun_elevation=math.asin(s[2]) * .55, sun_rotation=math.atan2(s[0], s[1]), aerosol_density=1.6).outputs[0]; d = N.node('TexCoord').outputs['Generated']; X = N.sep(d); up = N.math('ADD', N.math('MAXIMUM', X[2], 0), .09)
    p = N.node('CombineXYZ', {0: N.math('DIVIDE', X[0], up), 1: N.math('DIVIDE', X[1], up), 2: 0}).outputs[0]; cl = N.math('MULTIPLY', N.ramp(N.noise(p, .55, 9, .58, (1, .55, 1), .5), .44, .7), N.ramp(X[2], .01, .16)); warm = N.mix(N.ramp(N.noise(p, 1.1, 5), .35, .7), (9., 5.6, 3.4), (3.4, 2.5, 2.2))
    col = N.mix(N.math('MULTIPLY', cl, .8), t, warm); col = N.mix(N.ramp(X[2], -.02, .3, .72, 0), col, tuple(q * p for q, p in zip(HAZE, (8.5, 6.8, 5.2)))); nt.links.new(N.node('Background', {0: col, 1: strength}).outputs[0], N.node('OutputWorld').inputs[0])
    import mathutils
    l = bpy.data.lights.new('sun', 'SUN'); l.energy, l.angle, l.color = power, .014, colour; o = bpy.data.objects.new('sun', l); o.rotation_euler = mathutils.Vector(s).to_track_quat('Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)


def film(path, cam, look, size, lens=28, samples=96, exposure=0., fstop=None, hdr=False):
    import mathutils
    s = bpy.context.scene; c = bpy.data.cameras.new('cam'); c.lens, c.clip_end = lens, 2000; o = bpy.data.objects.new('cam', c); o.location = cam; o.rotation_euler = (mathutils.Vector(look) - mathutils.Vector(cam)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); s.camera = o
    if fstop: c.dof.use_dof, c.dof.aperture_fstop, c.dof.focus_distance = True, fstop, (mathutils.Vector(look) - mathutils.Vector(cam)).length
    s.render.engine = 'CYCLES'; s.render.resolution_x, s.render.resolution_y = size; s.render.resolution_percentage = 100; s.cycles.samples, s.cycles.adaptive_threshold, s.cycles.use_denoising = samples, .02, True; s.cycles.max_bounces, s.cycles.sample_clamp_indirect = 6, 6; s.render.use_persistent_data = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - High Contrast'; s.view_settings.exposure = exposure; s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.abspath(path); bpy.ops.render.render(write_still=True)
    if hdr: s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; bpy.data.images['Render Result'].save_render(os.path.abspath(os.path.splitext(path)[0] + '.exr'))

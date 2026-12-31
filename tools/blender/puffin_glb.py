"""
The puffin as files: puffin.blend (the full model) and three .glb, hero (at most 15k triangles), game (5k) and far (1.5k).
Each keeps body, wings, tail, bill, eyes, legs as objects of their own; one 2048 atlas holds colour, relief and shade. Called by puffin.py --glb.
"""
import os
import numpy as np, bpy
import puffin as pf
from common import bake, material, export, to_srgb, fbm, noise
KEEP = dict(hero=dict(body=5200, wing=1500, tail=500, bill=1100, face=1500, leg=950), game=dict(body=1650, wing=520, tail=160, bill=420, face=480, leg=310), far=dict(body=520, wing=150, tail=50, bill=140, face=110, leg=80)); SIZE = dict(hero=2048, game=1024, far=512)

def relief(q):
    """A little plumage in the surface of the body."""
    low = pf.step(430, 480, q.V[:, 1]); h, edge = pf.scales(q.V); fur = .16 * noise(q.V * [.5, .16, .3], 3) + .10 * noise(q.V / 2.2, 4); q.col = q.col * (1 + fur * (1 - low) - .05 * low * edge)[:, None]; g = pf.grad(pf.SOFT, q.V, 4); q.V = q.V + g * ((.55 * noise(q.V * [.42, .13, .2], 5) + .35 * noise(q.V / 3., 6)) * (1 - low) + .8 * low * h)[:, None]

def outward(q):
    """Turns the faces of a piece outwards. Inside out it gives no error, but the game shows its far side, and the bake takes the shade from there."""
    V = pf.to3(q.V); F = q.F if q.F.shape[1] == 3 else np.r_[q.F[:, [0, 1, 2]], q.F[:, [0, 2, 3]]]; a, b, c = (V[F[:, i]] - V[F].mean((0, 1)) for i in range(3))
    if (a * np.cross(b, c)).sum() < 0: q.F = q.F[:, ::-1]
    return q

def twofold(q):
    """A feather with two faces: from behind, a single sheet gives a black shade and wrong relief."""
    t = q.V[q.F]; f = np.cross(t[:, 2] - t[:, 0], t[:, 3] - t[:, 1]); n = np.zeros_like(q.V); [np.add.at(n, q.F[:, i], f) for i in range(4)]; n *= -.4 / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)     # photo axes are left-handed, so outwards is minus
    return pf.Part('f', np.r_[q.V + n, q.V - n], np.r_[q.F, q.F[:, ::-1] + len(q.V)], np.r_[q.col, q.col], q.mat, np.r_[q.uv, q.uv])

def make(out):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.render.threads_mode = 'AUTO'; parts = pf.bird('stand', hair=0, fine=2.); high = []
    for n, ps in parts.items():
        for q in ps:
            if q.name == 'body': relief(q)
        ps[:] = [q if q.name == 'f' else outward(q) for q in ps]; two = [twofold(q) if q.name == 'f' else q for q in ps]
        for m in {p.mat for p in two}: o = pf.put(pf.join(f'{n}-{m}', [p for p in two if p.mat == m], m)); o['part'] = n; high.append(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{out}/puffin.blend'), compress=True)
    for tier, keep in KEEP.items(): low(out, tier, keep, high, parts)

#: triangles of the small things on each side of the face
FACE = dict(hero=dict(eye=230, ring=220, brow=70, bar=60, rosette=170), game=dict(eye=70, ring=80, brow=26, bar=22, rosette=54), far=dict(eye=16, rosette=20))
def sheet(ps, u, v, h, sg, cell=3., calm=0, deep=0):
    """Loose feathers as one closed skin: their outermost heights along axis h over the plane (u, v); the rim is shared by both sides. calm: evens out a ragged rim; deep: how far the hidden side bulges inwards, away from the rim."""
    from scipy.ndimage import binary_closing, binary_fill_holes, binary_erosion, distance_transform_edt, gaussian_filter
    P = []
    for q in ps:
        t = q.V[q.F]
        for i in np.linspace(0, 1, 5):
            for j in np.linspace(0, 1, 9): P.append((t[:, 0] * (1 - i) + t[:, 1] * i) * (1 - j) + (t[:, 3] * (1 - i) + t[:, 2] * i) * j)
    P = np.concatenate(P); lo = P[:, [u, v]].min(0) - 4 * cell; ij = np.round((P[:, [u, v]] - lo) / cell).astype(int); H = np.full(ij.max(0) + 5, -1e9); np.maximum.at(H, tuple(ij.T), P[:, h] * sg); m = binary_fill_holes(binary_closing(H > -1e8, iterations=2)); m = gaussian_filter(np.pad(m, 0).astype(float), calm) > .5 if calm else m; ix = distance_transform_edt(H < -1e8, return_distances=False, return_indices=True); G = gaussian_filter(H[tuple(ix)], max(.8, calm))
    c = m[:-1, :-1] & m[1:, :-1] & m[1:, 1:] & m[:-1, 1:]; node = np.zeros(m.shape, bool); [node.__setitem__((slice(a, a + c.shape[0]), slice(b, b + c.shape[1])), node[a:a + c.shape[0], b:b + c.shape[1]] | c) for a in (0, 1) for b in (0, 1)]; full = np.zeros(m.shape, bool); full[1:-1, 1:-1] = c[:-1, :-1] & c[1:, :-1] & c[1:, 1:] & c[:-1, 1:]
    n = node.sum(); f = np.full(m.shape, -1); f[node] = np.arange(n); b = f.copy(); b[full] = n + np.arange(full.sum()); X = np.zeros((n + full.sum(), 3)); I = np.argwhere(node); J = np.argwhere(full); X[:n, [u, v]] = I * cell + lo; X[:n, h] = G[node] * sg; X[n:, [u, v]] = J * cell + lo; X[n:, h] = (G[full] - 7 - np.minimum(deep, distance_transform_edt(m)[full] * cell * .8 if deep else 0)) * sg; i, j = np.argwhere(c).T; q = lambda g: np.stack([g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]], 1); A, B = q(f), q(b)[:, ::-1]; e = np.eye(3); flip = np.cross(e[u], e[v]) @ e[h] * sg > 0; return pf.Part('sheet', X, np.r_[A, B] if flip else np.r_[A, B][:, ::-1], (0, 0, 0), 'feather')
def light(n, make_):
    """One object of the light bird: each piece brought down to the triangles it may have."""
    new = []
    for q, want in make_: q.uv = None; o = pf.put(outward(q)); tri = sum(len(p.vertices) - 2 for p in o.data.polygons); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, want / tri); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); new.append(o)
    [o.select_set(True) for o in new]; len(new) > 1 and bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = n; o['part'] = 'low'; o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); return o
def atlas(obs, high, s, name, beside=lambda part, other: True):
    """One map for all: colour, relief and shade of the full model. beside: which other parts throw shade on a part."""
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    for o in obs: o.data.uv_layers.new(name='uv')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); maps = {}
    for o in high: o.hide_render = False
    keepm = [list(o.data.materials) for o in high]; em = bpy.data.materials.new('col'); em.use_nodes = True; nt = em.node_tree; nt.nodes.clear(); N = pf.Nodes(nt); nt.links.new(N.node('Emission', {0: N.node('Attribute', attribute_name='col').outputs['Color'], 1: 1}).outputs[0], N.node('OutputMaterial').inputs[0])
    for o in high: o.data.materials.clear(); o.data.materials.append(em)
    for kind in ('EMIT', 'NORMAL', 'AO'):
        acc = None
        for o in obs:
            src = [h for h in high if h['part'] == o.name]; [setattr(q, 'hide_render', q not in src and not (kind == 'AO' and q in high and beside(o.name, q['part']))) for q in high + obs]; o.hide_render = False; a = bake(o, src, (s, s), kind, 6, 24, dict(wing=.0045, tail=.0045, open=.011).get(o.name[:4], .0016), .03); mask = cover(o, s, 5 if s > 600 else 2); acc = np.zeros_like(a) + ((.5, .5, 1) if kind == 'NORMAL' else 0) if acc is None else acc; acc[mask] = a[mask]
        maps[kind] = acc
    for o, m in zip(high, keepm): o.data.materials.clear(); [o.data.materials.append(k) for k in m]
    col = to_srgb(np.clip(maps['EMIT'], 0, 1)) * (.62 + .38 * maps['AO']); mt = material(name, col, maps['NORMAL'], .55); 
    for o in obs: o.data.materials.clear(); o.data.materials.append(mt); o.hide_render = False
    return mt
def low(out, tier, keep, high, parts):
    obs = []
    for n in ('body', 'wing-l', 'wing-r', 'tail', 'bill', 'face', 'leg-l', 'leg-r'):
        ps = parts[n]; k = n.split('-')[0]
        if k == 'wing': make_ = [(sheet(ps, 2, 1, 0, 1 if n[-1] == 'l' else -1, 7. if tier == 'far' else 3.), keep[k])]
        elif k == 'tail': make_ = [(sheet(ps, 0, 2, 1, -1, 6. if tier == 'far' else 3.), keep[k])]
        elif k == 'face': make_ = [(q, FACE[tier][q.name]) for q in ps if q.name in FACE[tier]]
        else: make_ = [(pf.join(n, ps, 'skin'), keep[k])]
        obs.append(light(n, make_))
    atlas(obs, high, SIZE[tier], f'puffin-{tier}')
    export(f'{out}/wild-puffin-{tier}.glb', obs); print(tier, {o.name: len(o.data.polygons) for o in obs}, 'total', sum(len(o.data.polygons) for o in obs), flush=True)
    for o in obs: bpy.data.objects.remove(o)

def cover(o, s, grow=5):
    """Which texels of the atlas belong to this object."""
    from PIL import Image, ImageDraw
    from scipy.ndimage import binary_dilation
    uv = np.empty(len(o.data.loops) * 2, 'f4'); o.data.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * s; im = Image.new('1', (s, s)); d = ImageDraw.Draw(im)
    for p in o.data.polygons: d.polygon([(float(uv[i, 0]), float(s - uv[i, 1])) for i in p.loop_indices], fill=1)
    return binary_dilation(np.array(im), iterations=grow)

"""
The puffin as files: puffin.blend (the full model) and three .glb, hero (at most 15k triangles), game (5k) and far (1.5k).
Each keeps body, wings, tail, bill, eyes, legs as objects of their own; one 2048 atlas holds colour, relief and shade. Called by puffin.py --glb.
"""
import os
import numpy as np, bpy
import puffin as pf
from common import bake, material, export, to_srgb, fbm, noise
KEEP = dict(hero=dict(body=5200, wing=1500, tail=500, bill=1100, face=1500, leg=950), game=dict(body=1650, wing=520, tail=160, bill=420, face=480, leg=310), far=dict(body=560, wing=150, tail=50, bill=140, face=110, leg=80)); SIZE = dict(hero=2048, game=1024, far=512)

def make(out):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.render.threads_mode = 'AUTO'; parts = pf.bird('stand', hair=0, fine=2.); high = []
    for n, ps in parts.items():
        for q in ps:
            if q.name == 'body': q.col = q.col * (1 + .16 * noise(q.V * [.5, .16, .3], 3) + .10 * noise(q.V / 2.2, 4))[:, None]; g = pf.grad(pf.SOFT, q.V, 4); q.V = q.V + g * (.55 * noise(q.V * [.42, .13, .2], 5) + .35 * noise(q.V / 3., 6))[:, None]   # a little plumage in the relief
        for m in {p.mat for p in ps}: o = pf.put(pf.join(f'{n}-{m}', [p for p in ps if p.mat == m], m)); o['part'] = n; high.append(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{out}/puffin.blend'), compress=True)
    for tier, keep in KEEP.items(): low(out, tier, keep, high)

def low(out, tier, keep, high):
    obs = []
    for n in ('body', 'wing-l', 'wing-r', 'tail', 'bill', 'face', 'leg-l', 'leg-r'):
        src = [o for o in high if o['part'] == n]; want = keep[n.split('-')[0]]; bpy.ops.object.select_all(action='DESELECT'); new = []
        for o in src: q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); q.select_set(True); new.append(q)
        bpy.context.view_layer.objects.active = new[0]
        if len(new) > 1: bpy.ops.object.join()
        o = new[0]; o.name = o.data.name = n; o['part'] = 'low'
        if n.startswith(('wing', 'tail')):   # many loose feathers become one closed skin
            m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .00115; bpy.ops.object.modifier_apply(modifier='r')
        tri = sum(len(p.vertices) - 2 for p in o.data.polygons); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, want / tri); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); obs.append(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    for o in obs: [o.data.uv_layers.remove(o.data.uv_layers[0]) for _ in range(len(o.data.uv_layers))]; o.data.uv_layers.new(name='uv')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); s = SIZE[tier]; maps = {}
    for o in high: o.hide_render = False
    keepm = [list(o.data.materials) for o in high]; em = bpy.data.materials.new('col'); em.use_nodes = True; nt = em.node_tree; nt.nodes.clear(); N = pf.Nodes(nt); nt.links.new(N.node('Emission', {0: N.node('Attribute', attribute_name='col').outputs['Color'], 1: 1}).outputs[0], N.node('OutputMaterial').inputs[0])
    for o in high: o.data.materials.clear(); o.data.materials.append(em)
    for kind in ('EMIT', 'NORMAL', 'AO'):
        acc = None
        for o in obs:
            src = [h for h in high if h['part'] == o.name]; [setattr(q, 'hide_render', q not in src and not (kind == 'AO' and q in high)) for q in high + obs]; o.hide_render = False; a = bake(o, src, (s, s), kind, 6, 24, .0016, .03); mask = cover(o, s); acc = np.zeros_like(a) + ((.5, .5, 1) if kind == 'NORMAL' else 0) if acc is None else acc; acc[mask] = a[mask]
        maps[kind] = acc
    for o, m in zip(high, keepm): o.data.materials.clear(); [o.data.materials.append(k) for k in m]
    col = to_srgb(np.clip(maps['EMIT'], 0, 1)) * (.62 + .38 * maps['AO']); mt = material(f'puffin-{tier}', col, maps['NORMAL'], .55); 
    for o in obs: o.data.materials.clear(); o.data.materials.append(mt); o.hide_render = False
    export(f'{out}/wild-puffin-{tier}.glb', obs); print(tier, {o.name: len(o.data.polygons) for o in obs}, 'total', sum(len(o.data.polygons) for o in obs), flush=True)
    for o in obs: bpy.data.objects.remove(o)

def cover(o, s, grow=5):
    """Which texels of the atlas belong to this object."""
    from PIL import Image, ImageDraw
    from scipy.ndimage import binary_dilation
    uv = np.empty(len(o.data.loops) * 2, 'f4'); o.data.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * s; im = Image.new('1', (s, s)); d = ImageDraw.Draw(im)
    for p in o.data.polygons: d.polygon([(float(uv[i, 0]), float(s - uv[i, 1])) for i in p.loop_indices], fill=1)
    return binary_dilation(np.array(im), iterations=grow)

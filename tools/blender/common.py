"""
Shared helpers for the model scripts: noise and interpolation in numpy, and the round trip through Blender
(dense mesh -> light mesh + baked normal and shade maps -> .glb).

    python3.13 -m venv ~/bl && ~/bl/bin/pip install bpy scipy pillow     (bpy is Blender as a Python module; no window, no GPU)
    ~/bl/bin/python tools/blender/minke.py art/wild-minke.glb

All shapes are written in the game's own axes (x right, y up, nose towards +z, metres) and turned into Blender's by to_bl().
"""
import os, tempfile
import numpy as np, bpy
from PIL import Image
from scipy.interpolate import PchipInterpolator

smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
bump = lambda x, c, w: np.exp(-((np.asarray(x, float) - c) / w) ** 2)
mix = lambda a, b, t: a + (b - a) * t
curve = lambda pts: PchipInterpolator(*np.array(pts, float).T, extrapolate=False)
rgb = lambda h: (lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4))(np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255)
to_srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, 1) ** (1 / 2.4) - .055)
to_bl = lambda P: np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1)

def noise(P, seed=0):
    """Gradient noise, about -1 to 1, at points (..., 3)."""
    g = np.random.default_rng(seed).normal(size=(4096, 3)); g /= np.linalg.norm(g, axis=1)[:, None]; g = g.astype('f4')
    P = np.asarray(P, 'f4'); i = np.floor(P).astype(np.int64); f = P - i; w = f * f * f * (f * (f * 6 - 15) + 10); out = 0
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2]); q = i + o; h = (q[..., 0] * 73856093 ^ q[..., 1] * 19349663 ^ q[..., 2] * 83492791) & 4095
        out = out + np.prod(np.where(o, w, 1 - w), -1) * np.einsum('...k,...k', g[h], f - o)
    return out * 1.6
def fbm(P, octaves=4, seed=0, gain=.5):
    P = np.asarray(P, 'f4'); return sum(noise(P * 2 ** k, seed + k) * gain ** k for k in range(octaves)) / sum(gain ** k for k in range(octaves))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.threads_mode = 'AUTO'; s.render.fps = 30
def mesh(name, V, F, UV=None, smooth_shade=True):
    """V in game axes; F quads or triangles (n, k); UV one per vertex."""
    me = bpy.data.meshes.new(name); V = to_bl(np.asarray(V, float)); F = np.asarray(F); n, k = F.shape
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(n * k); me.loops.foreach_set('vertex_index', F.astype('i4').ravel())
    me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * k, k, dtype='i4'))
    if UV is not None: me.uv_layers.new(name='uv').data.foreach_set('uv', np.asarray(UV, 'f4')[F.ravel()].ravel())
    me.update(calc_edges=True); me.validate()
    me.polygons.foreach_set('use_smooth', np.full(len(me.polygons), smooth_shade)); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
def grid(nu, nv, off=0, flip=False):
    """Quads of a grid of nu x nv points laid out [u][v]."""
    a = (np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)[None]).ravel() + off; q = np.stack([a, a + nv, a + nv + 1, a + 1], 1); return q[:, ::-1] if flip else q

def bake(low, high, size, kind, margin=12, samples=48, cage=.05, far=.0):
    """Bakes 'NORMAL' or 'AO' of the high objects onto the UVs of low. Returns a float array, first row at the top."""
    w, h = size; img = bpy.data.images.new(f'bake-{kind}', w, h, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    m = bpy.data.materials.new('bake'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t
    low.data.materials.clear(); low.data.materials.append(m); sc = bpy.context.scene; sc.cycles.samples = samples if kind == 'AO' else 1
    if sc.world is None: sc.world = bpy.data.worlds.new('w')
    if far: sc.world.light_settings.distance = far
    bpy.ops.object.select_all(action='DESELECT')
    for o in high: o.select_set(True)
    low.select_set(True); bpy.context.view_layer.objects.active = low
    bpy.ops.object.bake(type=kind, use_selected_to_active=bool(high), cage_extrusion=cage, max_ray_distance=cage * 2.5, margin=margin, normal_space='TANGENT')
    a = np.empty(w * h * 4, 'f4'); img.pixels.foreach_get(a); low.data.materials.clear(); return a.reshape(h, w, 4)[::-1, :, :3]

def material(name, color, normal=None, rough=.5, rough_map=None, quality=(86, 90), size=None):
    """color, normal: float arrays 0..1 (color in sRGB). Written as WebP inside the .glb."""
    d = tempfile.mkdtemp(); m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = rough
    def tex(arr, tag, data):
        f = os.path.join(d, f'{name}-{tag}.png'); Image.fromarray((np.clip(arr, 0, 1) * 255 + .5).astype('u1')).save(f); i = bpy.data.images.load(f)
        if data: i.colorspace_settings.name = 'Non-Color'
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = i; return n
    nt.links.new(tex(color, 'color', False).outputs[0], b.inputs['Base Color'])
    if normal is not None: k = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex(normal, 'normal', True).outputs[0], k.inputs['Color']); nt.links.new(k.outputs[0], b.inputs['Normal'])
    if rough_map is not None:
        s = nt.nodes.new('ShaderNodeSeparateColor'); z = np.zeros_like(rough_map); nt.links.new(tex(np.stack([z + 1, rough_map, z], -1), 'rough', True).outputs[0], s.inputs[0]); nt.links.new(s.outputs[1], b.inputs['Roughness'])
    m.use_backface_culling = True; return m
def export(path, objs, animations=False, quality=88):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(path), export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=quality, export_animations=animations,
        export_yup=True, export_apply=False, export_tangents=False, export_extras=False, export_cameras=False, export_lights=False, export_force_sampling=True, export_optimize_animation_size=True)
    print(f'{path}: {os.path.getsize(path) / 1024:.0f} KB, {sum(len(o.data.loop_triangles) or sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.type == "MESH")} triangles')

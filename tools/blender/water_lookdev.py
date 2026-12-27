"""
The sea: look development, and the maps that the water shader of the game reads.

    ~/bl/bin/python tools/blender/water_lookdev.py --render=/tmp/look [--only=storm] [--size=640x360]     four reference stills
    ~/bl/bin/python tools/blender/water_lookdev.py --bake=art/water                                       the maps
    blender -b --python tools/blender/water_lookdev.py -- --bake=art/water                                the same with an installed Blender

The stills are for the eye only: no picture of them is in the game. Baked, all of them tile and come from Blender's Ocean modifier:
    ripple.webp   RG slope of small wind ripples (a patch of 14 m), B their height
    chop.webp     RG slope of the short steep waves between the swells (a patch of 110 m), B their height
    foam.webp     R lace: the net that old foam breaks into, G froth: fine bubbles of fresh foam, B patches: where foam gathers at all
Slopes lie in the direction of the wind, which blows towards +u.
"""
import os, sys, math
import numpy as np, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
A = dict((a.lstrip('-').split('=') + ['1'])[:2] for a in sys.argv[1:] if a.startswith('--') and a not in ('--', '--python', '--background'))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255) / 12.92 if int(h[i:i + 2], 16) <= 10 else ((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4) for i in (1, 3, 5)) + (1.,)

def reset(samples=40):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True
    s.cycles.max_bounces = 5; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.world = bpy.data.worlds.new('w'); s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; return s

def ocean(size, res, wind, scale, chop=1., smallest=.01, align=.6, t=2., seed=3, repeat=1, depth=200., foam=None, spectrum='PHILLIPS'):
    """A patch of sea of `size` metres; wind in m/s blows towards +x."""
    me = bpy.data.meshes.new('sea'); ob = bpy.data.objects.new('sea', me); bpy.context.collection.objects.link(ob)
    m = ob.modifiers.new('ocean', 'OCEAN'); m.geometry_mode = 'GENERATE'; m.resolution = m.viewport_resolution = res; m.spatial_size = int(size); m.repeat_x = m.repeat_y = repeat
    m.wind_velocity = wind; m.wave_scale = scale; m.choppiness = chop; m.wave_scale_min = smallest; m.wave_alignment = align; m.wave_direction = 0; m.damping = .5; m.time = t; m.random_seed = seed; m.depth = depth; m.spectrum = spectrum; m.use_normals = False
    if foam is not None: m.use_foam = True; m.foam_layer_name = 'foam'; m.foam_coverage = foam
    return ob
def heights(ob, n):
    """The height field of one patch as an (n, n) array, row 0 at the smallest y. For chop = 0, where every vertex stays over its place."""
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); V = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); e.to_mesh_clear()
    k = round(math.sqrt(len(V))); V = V[np.lexsort((np.round(V[:, 0], 3), np.round(V[:, 1], 3)))]; Z = V[:, 2].reshape(k, k)[:-1, :-1]     # the last row repeats the first
    if Z.shape[0] == n: return Z
    F = np.fft.fft2(Z); s = Z.shape[0]; h = min(n, s) // 2; G = np.zeros((n, n), complex)                                                      # to another size without a seam
    for a, b in ((slice(0, h), slice(0, h)), (slice(0, h), slice(-h, None)), (slice(-h, None), slice(0, h)), (slice(-h, None), slice(-h, None))): G[a, b] = F[a, b]
    return np.real(np.fft.ifft2(G)) * (n / s) ** 2

# ---------------------------------------------------------------- the maps
def periodic(n, lo, hi, power, seed, stretch=1.):
    """Noise that tiles: random waves with lo to hi periods over the patch, mean 0, spread 1. stretch > 1 draws it out along x."""
    r = np.random.default_rng(seed); k = np.fft.fftfreq(n, 1 / n); X, Y = np.meshgrid(k * stretch, k); K = np.hypot(X, Y); a = np.where((K >= lo) & (K <= hi), np.maximum(K, 1e-9) ** -power, 0)
    z = np.real(np.fft.ifft2(np.fft.fft2(r.normal(size=(n, n))) * a)); return (z - z.mean()) / z.std()
def warp(img, dx, dy):
    from scipy.ndimage import map_coordinates
    n = img.shape[0]; Y, X = np.mgrid[0:n, 0:n]; return map_coordinates(img, [Y + dy, X + dx], order=1, mode='grid-wrap')
def cells(n, count, seed, stretch=1.):
    """Distance to the walls between the cells of a net that tiles, in cells."""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed); P = r.random((count, 2)); T = np.concatenate([P + (i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)]) * (1 / stretch, 1)
    Y, X = np.mgrid[0:n, 0:n] / n; d, _ = cKDTree(T).query(np.stack([X.ravel() / stretch, Y.ravel()], 1), k=2); return ((d[:, 1] - d[:, 0]) * math.sqrt(count * stretch)).reshape(n, n)
norm = lambda a, lo=0, hi=100: np.clip((a - np.percentile(a, lo)) / (np.percentile(a, hi) - np.percentile(a, lo)), 0, 1)

def bake(out):
    os.makedirs(out, exist_ok=True); N = 512; info = {}
    def calm(h, roll):                       # waves with fewer than about six crests in the patch would show the eye where it repeats; and the finest ones never reach the screen
        k = np.fft.fftfreq(N, 1 / N); K = np.hypot(*np.meshgrid(k, k)); return np.real(np.fft.ifft2(np.fft.fft2(h) * (1 / (1 + (5.5 / np.maximum(K, .5)) ** 6)) / (1 + (K / roll) ** 3)))
    def slopes(name, ob, size, limit, roll):
        h = calm(heights(ob, N), roll); d = size / N; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * d); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * d); k = math.sqrt((gx ** 2 + gy ** 2).mean() / 2)
        # unit slope in the file is `limit` times the usual one; the shader multiplies by what the sea state asks for
        z = (h - h.mean()) / h.std(); write(name, [.5 + gx / k / limit / 2, .5 + gy / k / limit / 2, .5 + z / 6]); info[name] = dict(limit=limit)
    def write(name, ch):
        a = (np.clip(np.stack(ch, -1), 0, 1) * 255 + .5).astype('u1')[::-1]; f = os.path.join(out, f'{name}.webp'); Image.fromarray(a).save(f, lossless=True, quality=100, method=6); print(f, os.path.getsize(f) // 1024, 'KB')
    reset(); slopes('ripple', ocean(14, 16, 2.9, 1, 0, .02, .12, 3., 11), 14, 3.4, 80)
    reset(); slopes('chop', ocean(110, 16, 6.6, 1, 0, .5, .25, 7., 5), 110, 3.4, 50)
    # lace: nets of three sizes, bent, thick where the crossings are and torn into holes
    b = [periodic(N, 2, 24, 1.6, s) for s in (1, 2)]; c = [periodic(N, 6, 60, 2.0, s) for s in (3, 4)]; net = 0
    for count, seed, w, wide in ((90, 5, 1., .20), (330, 6, .8, .26), (1300, 7, .5, .34)):
        e = warp(cells(N, count, seed, 1.35), b[0] * 8 + c[0] * 1.5, b[1] * 8 + c[1] * 1.5); net = np.maximum(net, w * np.exp(-(e / wide) ** 2) * (.62 + .38 * norm(warp(c[0], b[1] * 6, b[0] * 6), 5, 95)))
    lace = norm(net * .92 + .08 * norm(periodic(N, 30, 120, 1, 8), 2, 98), 3, 99.5)
    froth = np.clip(1 - warp(cells(N, 5200, 9), c[0] * 1.5, c[1] * 1.5) * .9, 0, 1) * .55 + .45 * norm(periodic(N, 30, 230, .5, 10), 2, 98)
    patches = norm(warp(periodic(N, 3, 60, 1.5, 12, 1.5), b[1] * 5, b[0] * 5), .5, 99.5)
    write('foam', [lace, norm(froth, 1, 99.5), patches]); print(info)

# ---------------------------------------------------------------- the stills
LOOKS = {   # sky low and high, sun (colour, power, height and side in degrees), water deep and through the crest, sea
    'dawn':  dict(low='#f2c79a', high='#7d9cc0', sun=('#ffc083', 3.2, 9, 8), deep='#0f3a3c', lit='#3f8c7a', sea=dict(wind=4.5, scale=.10, smallest=.05), foam=0, eye=2.6, haze=.0022),
    'open':  dict(low='#d2e4e6', high='#4a90c8', sun=('#fff0d8', 6.0, 42, 48), deep='#08333a', lit='#328674', sea=dict(wind=10, scale=1.15, smallest=.05), foam=.05, eye=6., haze=.0011),
    'storm': dict(low='#a9b6b8', high='#5f6e78', sun=('#dfe6e6', .8, 40, 30), deep='#0e3a3a', lit='#4a9a80', sea=dict(wind=17, scale=3.4, smallest=.05), foam=.28, eye=6., haze=.0024),
    'night': dict(low='#1d2a48', high='#0a1230', sun=('#a8bfe8', .18, 40, 60), deep='#040d14', lit='#0c2a30', sea=dict(wind=4.0, scale=.085, smallest=.05), foam=0, eye=2.6, haze=.002),
}
def nodes(tree): return tree.nodes, tree.links
def water(look):
    m = bpy.data.materials.new('water'); m.use_nodes = True; N, L = nodes(m.node_tree); N.clear(); out = N.new('ShaderNodeOutputMaterial'); geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sep.inputs[0])
    # body: dark from above, green where a crest is thin and the light comes through it
    s = look['sea']['scale']; r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = -.1 * s; r.inputs['From Max'].default_value = 1.1 * s; L.new(sep.outputs['Z'], r.inputs['Value'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = lin(look['deep']); mix.inputs[7].default_value = lin(look['lit']); L.new(r.outputs[0], mix.inputs[0])
    b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['IOR'].default_value = 1.333; b.inputs['Roughness'].default_value = .06; L.new(mix.outputs[2], b.inputs['Base Color'])
    rip = N.new('ShaderNodeTexNoise'); rip.inputs['Scale'].default_value = 2.6; rip.inputs['Detail'].default_value = 5; bmp = N.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = .22; bmp.inputs['Distance'].default_value = .16; L.new(geo.outputs['Position'], rip.inputs['Vector']); L.new(rip.outputs[0], bmp.inputs['Height']); L.new(bmp.outputs[0], b.inputs['Normal'])
    # foam: only where the ocean says that a wave has broken, torn up by the baked lace
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'foam'; img = N.new('ShaderNodeTexImage'); f = os.path.join(ROOT, 'art', 'water', 'foam.webp'); last = b
    if look['foam'] and os.path.exists(f):
        img.image = bpy.data.images.load(f); img.image.colorspace_settings.name = 'Non-Color'; sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 1 / 15; L.new(geo.outputs['Position'], sc.inputs[0]); L.new(sc.outputs[0], img.inputs[0]); sp = N.new('ShaderNodeSeparateColor'); L.new(img.outputs[0], sp.inputs[0])
        a = N.new('ShaderNodeMath'); a.operation = 'ADD'; L.new(at.outputs['Fac'], a.inputs[0]); L.new(sp.outputs[0], a.inputs[1]); st = N.new('ShaderNodeMapRange'); st.interpolation_type = 'SMOOTHSTEP'; st.inputs['From Min'].default_value = 1.0; st.inputs['From Max'].default_value = 1.5; L.new(a.outputs[0], st.inputs['Value'])
        g = N.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; L.new(st.outputs[0], g.inputs[0]); gate = N.new('ShaderNodeMapRange'); gate.inputs['From Min'].default_value = .02; gate.inputs['From Max'].default_value = .3; L.new(at.outputs['Fac'], gate.inputs['Value']); L.new(gate.outputs[0], g.inputs[1])
        w = N.new('ShaderNodeBsdfDiffuse'); w.inputs[0].default_value = (.78, .82, .80, 1); ms = N.new('ShaderNodeMixShader'); L.new(g.outputs[0], ms.inputs[0]); L.new(b.outputs[0], ms.inputs[1]); L.new(w.outputs[0], ms.inputs[2]); last = ms
    # haze: the sea goes over into the sky without a line
    cam = N.new('ShaderNodeCameraData'); e = N.new('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = look['haze']; L.new(cam.outputs['View Distance'], e.inputs[0]); q = N.new('ShaderNodeMath'); q.operation = 'POWER'; q.inputs[1].default_value = 1.6; L.new(e.outputs[0], q.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; L.new(q.outputs[0], mr.inputs['Value'])
    em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = lin(look['low']); fx = N.new('ShaderNodeMixShader'); L.new(mr.outputs[0], fx.inputs[0]); L.new(last.outputs[0], fx.inputs[1]); L.new(em.outputs[0], fx.inputs[2]); L.new(fx.outputs[0], out.inputs['Surface']); return m
def solid(name, color, glow=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = .8
    if glow: b.inputs['Emission Color'].default_value = lin('#ffb45a'); b.inputs['Emission Strength'].default_value = glow
    return m
def box(x, y, z, sx, sy, sz, mat): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(mat); return o
def sky(look):
    w = bpy.context.scene.world; w.use_nodes = True; N, L = nodes(w.node_tree); bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = lin(look['low']); r.color_ramp.elements[1].color = lin(look['high']); r.color_ramp.elements[0].position = .0; r.color_ramp.elements[1].position = .55; L.new(sp.outputs[2], r.inputs[0])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.2; n.inputs['Detail'].default_value = 7; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 4); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); cr = N.new('ShaderNodeMapRange'); cr.interpolation_type = 'SMOOTHSTEP'; cr.inputs['From Min'].default_value = .48; cr.inputs['From Max'].default_value = .72; cr.inputs['To Max'].default_value = .55; L.new(n.outputs[0], cr.inputs['Value'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(cr.outputs[0], mx.inputs[0]); L.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = tuple(min(1, c * 1.25) for c in lin(look['low'])[:3]) + (1,); L.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1
def still(name, out, size):
    look = LOOKS[name]; s = reset(48); sky(look); c, p, up, side = look['sun']; bpy.ops.object.light_add(type='SUN', rotation=(math.radians(90 - up), 0, math.radians(180 + side - 180))); l = bpy.context.object.data; l.energy = p; l.color = lin(c)[:3]; l.angle = .02
    bpy.context.object.rotation_euler = (math.radians(-(90 - up)), 0, math.radians(-side)); wide = name in ('open', 'storm')
    a = look['sea']; sea = ocean(220 if wide else 60, 14, a['wind'], a['scale'], 1.0 if wide else .7, a['smallest'], .35 if wide else .2, 4., 4, 1, foam=look['foam'] or None); m = sea.modifiers['ocean']; m.repeat_x = 5 if wide else 7; m.repeat_y = 9 if wide else 9
    k = m.spatial_size; sea.location = (-k * m.repeat_x / 2 + k / 2, 0, 0); mat = water(look); sea.data.materials.append(mat)
    # the modifier makes its own faces, which take the first material of the object
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); s.camera = co; cam.lens = 30; cam.clip_end = 6000; cam.clip_start = .3; co.location = (0, 0, look['eye'] + (1.2 if name == 'storm' else 0)); co.rotation_euler = (math.radians(86.5 if wide else 85), 0, 0)
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'art', 'hull-balinger.glb')); new = [o for o in bpy.data.objects if o not in before]; root = bpy.data.objects.new('ship', None); bpy.context.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    wood = solid('mast', '#4a3424'); cloth = solid('sail', '#d8c8a2')
    for x, y, z, sx, sy, sz, q in ((0, 1, 8, .3, .3, 15, wood), (0, -5, 6, .2, .2, 10, wood), (0, .4, 10, 7, .16, 5.6, cloth), (0, -5.2, 7.6, 4.4, .12, 3.6, cloth)): box(x, y, z, sx, sy, sz, q).parent = root
    root.location = (-9, 34, 0) if wide else (7, 24, 0); root.rotation_euler = (math.radians(4 if name == 'storm' else 0), math.radians(5 if wide else 0), math.radians(200 if wide else 70))
    if not wide:
        stone, wall, dark, win, lamp = solid('stone', '#6d6558'), solid('wall', '#a8967a'), solid('roof', '#5d3a2a'), solid('win', '#ffcf80', 5 if name == 'night' else 0), solid('lamp', '#ffcf80', 60 if name == 'night' else 0); r = np.random.default_rng(4)
        box(-26, 70, .4, 12, 160, 3.4, stone)
        for i in range(9):
            y = 16 + i * 11; h = 6 + r.random() * 4; box(-26, y, 2 + h / 2, 9, 9.6, h, wall); box(-26, y, 2.6 + h, 10, 10, 1.6, dark)
            for j in range(3): box(-21.4, y - 3 + j * 3, 4.4, .1, 1., 1.3, win); box(-21.4, y - 3 + j * 3, 7.2, .1, 1., 1.2, win)
            if i % 2 == 0: box(-20.6, y + 5, 4.6, .3, .3, .5, lamp)
    s.render.resolution_x, s.render.resolution_y = size; s.render.filepath = os.path.join(out, f'{name}.png'); s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

if __name__ == '__main__' or True:
    if 'bake' in A: bake(A['bake'])
    if 'render' in A:
        os.makedirs(A['render'], exist_ok=True)
        for n in A.get('only', 'dawn,open,storm,night').split(','): still(n, os.path.abspath(A['render']), tuple(map(int, A.get('size', '640x360').split('x'))))

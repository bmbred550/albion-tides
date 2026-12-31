"""Bakes a species' leaf atlas: real leaves are modelled one by one, set on shoots, and photographed from above.
    python3 tools/flora/bake_leaves.py oak <work folder> [cell pixels]
Writes art/flora/<species>-leaf.webp (colour + cut-out) and <species>-leaf-n.webp (slopes). Needs `pip install bpy numpy pillow`, or run it inside Blender.
Four cells: 0 and 1 are leafy shoots, 2 is a thin shoot for the edge of the crown, 3 is a whole bough for trees far away. The stalk is always at the bottom middle.
"""
import sys, os, math, numpy as np, bpy
from PIL import Image
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
name, work = argv[0], os.path.abspath(argv[1]); CELL = int(argv[2]) if len(argv) > 2 else 512
os.makedirs(work, exist_ok=True); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

# ---- species: outline of half a leaf, from stalk to tip: (along, across) as shares of its length. Lobe tips and the bays between them take turns.
SPECIES = {
    'oak': dict(  # Quercus robur: widest past the middle, 4 to 5 round lobes a side, small ears at the base, almost no stalk, leaves crowded at the shoot's end
        half=[(0, .012), (.015, .055), (.05, .062), (.10, .045), (.20, .125), (.265, .135), (.285, .085), (.38, .20), (.455, .225), (.475, .125), (.58, .27), (.665, .285), (.68, .165), (.77, .245), (.845, .225), (.85, .135), (.92, .145), (.965, .10), (1, 0)],
        stalk=.03, whorl=(5, 7), leaf=(.185, .25), dark=(.022, .062, .014), light=(.100, .185, .036), vein=(.24, .30, .09), young=(.20, .25, .045), dry=(.21, .12, .035), blemish=.10, twig=(.115, .085, .055)),
}
S = SPECIES[name]; R = np.random.default_rng(1588)

def spline(P, n):
    P = np.asarray(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-2]); return np.array(out)

V, F, C = [], [], []; count = 0
def add(v, f, c):
    global count; V.append(v); F.append(np.asarray(f) + count); C.append(c); count += len(v)

def leaf(at, d, up, L, tone, age=0.):
    """One leaf: folded at the midrib, bowed towards the tip, wavy at the rim, paler along the veins."""
    d = d / np.linalg.norm(d); side = np.cross(up, d); side /= np.linalg.norm(side); up = np.cross(d, side)
    fold, bow, wave, ph, bend = R.uniform(.10, .42), R.uniform(.05, .38), R.uniform(.008, .022), R.uniform(0, 6.28), R.normal(0, .07); spot = R.random(3)
    for s in (-1, 1):
        half = np.array(S['half']); jit = R.normal(0, 1, half.shape) * [.010, .10]; half = np.stack([half[:, 0] + jit[:, 0] * (half[:, 0] > .1) * (half[:, 0] < .97), half[:, 1] * (1 + jit[:, 1])], 1)
        O = spline(half, 5); O[:, 1] = np.maximum(O[:, 1], 0); n = len(O); K = 9; q = np.linspace(0, 1, K)[None]; x, w = O[:, :1], O[:, 1:]
        root = np.maximum.accumulate(np.clip(x - w * .55, 0, 1), 0); root[-1] = 1     # side veins run forward, from the midrib to each lobe
        X = root + (x - root) * q; W = w * q
        Z = -bow * X ** 2 + fold * W + wave * np.sin(X * 17 + ph) * (W / .28) - .35 * W ** 2; Y = s * W + bend * np.sin(X * 2.2)
        v = at + (X[..., None] * d + Y[..., None] * side + Z[..., None] * up) * L
        lob = np.zeros(n)
        for i in range(1, n - 1):
            if O[i, 1] >= O[max(0, i - 4):i + 5, 1].max(): lob[i] = 1
        vein = np.exp(-(W / .010) ** 2) * .9 + (np.convolve(lob, [.35, 1, .35], 'same')[:, None] * .5) * (1 - q ** 3) + .10 * (np.sin(X * 95) > .6) * (1 - q)
        base = np.array(S['dark']) * (1 - tone) + np.array(S['light']) * tone; base = base * (1 - age) + np.array(S['young']) * age
        c = base[None, None] * (1 + .16 * np.sin(X * 9 + ph)[..., None]) * (1 + R.normal(0, .05, X.shape)[..., None]); c = c * (1 - vein[..., None] * .55) + np.array(S['vein']) * vein[..., None] * .55
        rim = np.clip((q - .82) / .18, 0, 1)[..., None]; c = c * (1 - .18 * rim) + np.array(S['vein']) * .8 * .18 * rim
        if spot[0] < S['blemish']:
            r2 = (X - .3 - .6 * spot[1]) ** 2 + (W - .18 * spot[2]) ** 2; k = np.clip(1.6 - r2 / .0032, 0, 1)[..., None]; c = c * (1 - k) + np.array(S['dry']) * k
        i = np.arange((n - 1) * K).reshape(n - 1, K)[:, :-1].ravel(); f = np.stack([i, i + 1, i + K + 1, i + K], 1); add(v.reshape(-1, 3), f if s > 0 else f[:, ::-1], np.broadcast_to(c, v.shape).reshape(-1, 3))

def twig(P, r0, r1):
    P = np.asarray(P, float); n = len(P); a = np.arange(7) / 7 * 2 * math.pi; v = []
    for i in range(n):
        d = P[min(i + 1, n - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); u = np.cross(d, [0, .1, 1]); u /= np.linalg.norm(u); w = np.cross(d, u); r = r0 + (r1 - r0) * i / (n - 1) + .0016 * (i % 3 == 1)
        v.append(P[i] + r * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
    f = [[i * 7 + k, i * 7 + (k + 1) % 7, (i + 1) * 7 + (k + 1) % 7, (i + 1) * 7 + k] for i in range(n - 1) for k in range(7)]
    add(np.concatenate(v), f, np.tile(np.array(S['twig']), (n * 7, 1)) * R.uniform(.7, 1.2, (n * 7, 1)))

def shoot(a, d, L, leaves, size, z=0., low=.35, thick=1.):
    """A shoot from a towards d: a few leaves along it, then the crowd at its tip."""
    a = np.array(a, float); d = np.array([math.sin(d), math.cos(d), 0]); side = np.array([d[1], -d[0], 0]); b = R.normal(0, .16) * L; k = np.linspace(0, 1, 7)[:, None]
    P = a + d * L * k + side * b * np.sin(k * 3.1) + np.array([0, 0, 1]) * (z * k + .02 * np.sin(k * 5)); twig(P, .0062 * thick, .0030 * thick); end = P[-1]; tone = R.uniform(.0, .75); age = R.random() * .35 if R.random() < .35 else 0
    n = R.integers(*S['whorl'], endpoint=True)
    for ring in range(2):
        for j in range(n - ring * 2):
            an = (j + R.uniform(-.22, .22) + ring * .5) / (n - ring * 2) * 2 * math.pi; tilt = [.10, .62][ring] + R.normal(0, .10); e = d * math.cos(an) + side * math.sin(an)
            back = .72 + .28 * math.cos(an); leaf(end - d * .012 * (1 - ring) + np.array([0, 0, .012 * ring]), e * math.cos(tilt) + np.array([0, 0, math.sin(tilt)]) + d * .20, np.array([0, 0, 1.]) - e * .1 + R.normal(0, .16, 3), size * R.uniform(.78, 1.12) * back * [1, .74][ring], np.clip(tone + R.normal(0, .30), 0, 1), age * ring)
    for j in range(leaves):
        t = low + (.92 - low) * (j + R.random() * .6) / max(1, leaves); s = 1 if j % 2 else -1; e = d * .62 + side * s * .8 + np.array([0, 0, R.normal(.02, .12)]); leaf(a + d * L * t + side * b * math.sin(t * 3.1) + [0, 0, z * t], e, np.array([0, 0, 1.]) + R.normal(0, .22, 3), size * R.uniform(.7, 1.05), np.clip(tone - .15 + R.normal(0, .30), 0, 1))
    return P

def cell(kind):
    """Cell is 1 x 1, stalk at (0, 0), shoots grow towards +y."""
    lo, hi = S['leaf']; m = lambda: R.uniform(lo, hi)
    if kind in (0, 1):
        P = shoot((0, 0, 0), [0, .05][kind], .70, 7, m(), .08, .16)
        for t, an, l in ([(.05, -.98, .36), (.08, .92, .37), (.20, -.62, .40), (.24, .66, .40), (.40, -.98, .33), (.45, 1.0, .33), (.58, -.52, .33), (.62, .56, .32)] if kind == 0 else [(.04, .98, .36), (.10, -.86, .40), (.22, .60, .40), (.30, -1.05, .33), (.42, 1.02, .32), (.50, -.55, .36), (.62, .52, .32)]):
            q = P[int(t * 6)] + (P[min(6, int(t * 6) + 1)] - P[int(t * 6)]) * (t * 6 % 1); shoot(q, an + R.normal(0, .07), l, 2, m() * .95, R.uniform(-.12, .06))
    elif kind == 2:
        P = shoot((0, 0, 0), .04, .70, 5, m(), .05, .22)
        for t, an in [(.12, -.72), (.26, .74), (.46, -.62), (.58, .70)]: shoot(P[int(t * 6)], an, R.uniform(.28, .36), 3, m(), -.03)
    else:                                                                                # a bough: many shoots at a third of the size, each joined to the limb below it
        P = np.array([[0, 0, -.12], [.02, .2, -.12], [-.02, .4, -.12], [.01, .6, -.12], [0, .78, -.1]]); twig(P, .011, .004); tips = []
        for i in range(2600):
            x, y = R.uniform(-.46, .46), R.uniform(.06, .95); an = math.atan2(x, y - .5); rr = math.hypot(x / .45, (y - .52) / .43)
            if rr < .93 + .11 * math.sin(an * 5 + 1) + .05 * math.sin(an * 9) and all((x - a) ** 2 + (y - b) ** 2 > .066 ** 2 for a, b in tips): tips.append((x, y))
        for x, y in tips:
            rr = math.hypot(x / .45, (y - .52) / .43); z = .24 * (1 - rr ** 2) + R.normal(0, .04); j = np.array([0, max(.04, y - .16 - abs(x) * .55), -.12]); e = np.array([x, y, z]); k = (j + e) / 2 + [x * .08, -.02, -.05]; twig([j, k, e], .0035, .0016)
            an = math.atan2(x, y - j[1]) + R.normal(0, .35); shoot(e - np.array([math.sin(an), math.cos(an), .3]) * .05, an, .06, 1, m() * .33, .02, thick=.35)

def render(kind):
    global V, F, C, count
    V, F, C, count = [], [], [], 0; cell(kind); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    v, f, c = np.concatenate(V), np.concatenate(F), np.concatenate(C); me = bpy.data.meshes.new('l'); me.from_pydata(v.tolist(), [], f.tolist()); me.update(); me.shade_smooth()
    at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1))], 1).astype(np.float32).ravel()); ob = bpy.data.objects.new('l', me); sc.collection.objects.link(ob)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.location = (0, .5, 3); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1; sc.camera = cam
    mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); N = nt.nodes.new; out, em = N('ShaderNodeOutputMaterial'), N('ShaderNodeEmission'); nt.links.new(em.outputs[0], out.inputs[0]); me.materials.append(mat)
    a = N('ShaderNodeAttribute'); a.attribute_name = 'col'; ao = N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .12; ao.samples = 8; ma = N('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .92; ma.inputs[2].default_value = .10; nt.links.new(ao.outputs['AO'], ma.inputs[0]); mix = N('ShaderNodeVectorMath'); mix.operation = 'SCALE'; nt.links.new(a.outputs['Color'], mix.inputs[0]); nt.links.new(ma.outputs[0], mix.inputs['Scale'])
    g = N('ShaderNodeNewGeometry'); mad = N('ShaderNodeVectorMath'); mad.operation = 'MULTIPLY_ADD'; mad.inputs[1].default_value = (.5,) * 3; mad.inputs[2].default_value = (.5,) * 3; nt.links.new(g.outputs['Normal'], mad.inputs[0])
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.max_bounces = 0; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = CELL * 2; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '16'
    pics = []
    for what, src, view, smp in (('c', mix, 'Standard', 40), ('n', mad, 'Raw', 12)):
        nt.links.new(src.outputs[0], em.inputs[0]); sc.view_settings.view_transform = view; sc.cycles.samples = smp; sc.render.filepath = os.path.join(work, f'{name}-{kind}-{what}.png'); bpy.ops.render.render(write_still=True); pics.append(np.asarray(Image.open(sc.render.filepath).convert('RGBA').resize((CELL, CELL), Image.LANCZOS)).astype(float) / 255)
    return pics

def bleed(rgb, a):
    """Colour flows out under the cut-out, so that small mip levels have no pale or dark rim."""
    acc, w = rgb * a[..., None], a.copy(); out = np.where(a[..., None] > .5, rgb, 0); have = a > .5
    lev = [(acc, w)]
    while lev[-1][1].shape[0] > 1: p, q = lev[-1]; s = p.shape[0] // 2; lev.append((p.reshape(s, 2, s, 2, 3).sum((1, 3)), q.reshape(s, 2, s, 2).sum((1, 3))))
    for p, q in lev: k = rgb.shape[0] // q.shape[0]; ok = np.repeat(np.repeat(q > .02 * (1 if k > 1 else 30), k, 0), k, 1); val = np.repeat(np.repeat(p / np.maximum(q, 1e-6)[..., None], k, 0), k, 1); m = ok & ~have; out[m] = val[m]; have |= m
    return out

if __name__ == '__main__':
    col, nor = np.zeros((CELL * 2, CELL * 2, 4)), np.zeros((CELL * 2, CELL * 2, 3))
    for k in range(4):
        c, n = render(k); y, x = (k // 2) * CELL, (k % 2) * CELL; e = max(2, CELL // 170); m = np.zeros((CELL, CELL)); m[e:, e:-e] = 1; al = c[..., 3] * m     # nothing touches the neighbours, only the stalk reaches the lower edge
        rgb = bleed(c[..., :3], al); nn = bleed(n[..., :3], al); col[y:y + CELL, x:x + CELL] = np.concatenate([rgb, al[..., None]], 2); v = nn * 2 - 1; v[..., 2] = np.abs(v[..., 2]) + .25; v /= np.linalg.norm(v, axis=2, keepdims=True); nor[y:y + CELL, x:x + CELL] = v * .5 + .5; print(name, 'cell', k, 'covers', round(float((al > .5).mean()), 3))
    dst = os.path.join(ROOT, 'art', 'flora'); os.makedirs(dst, exist_ok=True)
    Image.fromarray((col * 255 + .5).astype(np.uint8), 'RGBA').save(f'{dst}/{name}-leaf.webp', quality=82, alpha_quality=90, method=6, exact=True)
    Image.fromarray((nor * 255 + .5).astype(np.uint8), 'RGB').resize((CELL, CELL), Image.LANCZOS).save(f'{dst}/{name}-leaf-n.webp', quality=80, method=6)

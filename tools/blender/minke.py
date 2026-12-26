"""Minke whale, Balaenoptera acutorostrata, 8 m. Usage: python minke.py out.glb [work folder for the maps]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
OUT = sys.argv[1]; WORK = sys.argv[2] if len(sys.argv) > 2 else None
W, H = 2048, 2048                      # the maps: the body (one half, used for both sides) fills the upper 1200 rows, the fins the rest
BODY = (4, 4, 2044, 1196); BOX = {'flipper': (4, 1216, 1000, 1600), 'fluke': (1016, 1216, 2044, 1720), 'dorsal': (4, 1620, 700, 2040), 'eye': (740, 1760, 860, 1880)}

# ---- the body. a: metres from the tip of the snout, th: 0 along the back to pi along the belly
top = curve([(0, -.015), (.12, .035), (.4, .105), (.8, .2), (1.15, .315), (1.45, .405), (1.9, .52), (2.5, .625), (3.2, .68), (4, .665), (4.8, .575), (5.5, .465), (6.2, .35), (6.8, .262), (7.3, .19), (7.6, .13), (7.85, .06)])
bot = curve([(0, -.075), (.12, -.17), (.4, -.3), (.8, -.435), (1.3, -.57), (1.9, -.69), (2.6, -.77), (3.3, -.78), (4, -.72), (4.8, -.575), (5.5, -.44), (6.2, -.325), (6.8, -.24), (7.3, -.175), (7.6, -.125), (7.85, -.06)])
wid = curve([(0, .02), (.12, .1), (.4, .215), (.8, .365), (1.3, .53), (1.9, .665), (2.6, .75), (3.3, .765), (4, .705), (4.8, .535), (5.5, .375), (6.2, .235), (6.8, .143), (7.3, .088), (7.6, .066), (7.85, .045)])
mid = curve([(0, -.045), (.4, -.07), (.8, -.1), (1.3, -.12), (1.9, -.1), (2.6, -.06), (4, 0), (6, .01), (7.85, 0)])
lip = curve([(0, -.042), (.3, -.03), (.7, -.045), (1.05, -.085), (1.3, -.15), (1.45, -.235), (1.56, -.34), (1.7, -.45)])   # the line of the mouth
EYE = (1.4, -.055)
A1 = 7.85
def section(a, th):
    a = np.asarray(a, float); c, s = np.cos(th), np.sin(th); m = mid(a); w = wid(a)
    keel = smooth(4.6, 7, a); s2 = np.sign(s) * np.abs(s) ** (1 + .55 * keel * (np.abs(c)))      # the tail stock is a blade, sharp above and below
    head = 1 - smooth(1.1, 2, a); up = np.clip(c, 0, 1)
    x = w * s2 * (1 - .30 * head * up ** 1.6) * (1 - .10 * (1 - head) * up ** 2 * (1 - keel)); y = m + np.where(c > 0, (top(a) - m) * np.abs(c), -(m - bot(a)) * np.abs(c))
    return x, y
def pleat_mask(a, y, th):
    hi = np.where(a < 1.5, lip(np.clip(a, 0, 1.7)) - .10, mix(-.40, -.36, smooth(1.5, 2.2, a)) - .16 * smooth(2.4, 4.1, a))
    return smooth(0, .05, hi - y) * smooth(.12, .4, a) * (1 - smooth(3.6, 4.15, a + .5 * np.sin(th) ** 2)), hi
def relief(a, th, x, y):
    """How far the skin stands out from the smooth section, and how deep in a fold it lies (for the colour)."""
    d = np.zeros_like(x); fold = np.zeros_like(x); m = a < 1.7
    ly = lip(np.clip(a, 0, 1.7)); q = y - ly; on = smooth(1.7, 1.5, a) * smooth(.0, .05, a)
    crease = np.exp(-(q / .009) ** 2) * on; d += -.022 * crease + on * (.020 * bump(q, -.05, .035) - .012 * bump(q, .035, .03)); fold += crease
    pm, _ = pleat_mask(a, y, th); arc = (np.pi - th) / np.pi; lines = arc * 62 + .35 * noise(np.stack([a * 1.1, arc * 9, 0 * a], -1), 5); g = np.abs((lines % 1) - .5) * 2; groove = np.exp(-(g / .26) ** 2) * pm
    d += .006 * pm - .017 * groove; fold += groove * .85
    d += .022 * bump(x, 0, .028) * smooth(.1, .3, a) * (1 - smooth(.85, 1.05, a)) * (y > ly)                                  # the ridge along the snout
    guard = smooth(.92, 1.08, a) * (1 - smooth(1.12, 1.5, a)) * bump(x, 0, .11) * (y > 0); d += .035 * guard
    slit = np.exp(-(((x - .028 - .10 * (a - 1.12)) / .0085) ** 2)) * smooth(1.08, 1.12, a) * (1 - smooth(1.26, 1.31, a)) * (y > 0); d += -.03 * slit + .012 * bump(x, .055, .02) * smooth(1.05, 1.12, a) * (1 - smooth(1.26, 1.34, a)) * (y > 0); fold += slit
    ex, ey = (a - EYE[0]) / 1.55, y - EYE[1]; r = np.hypot(ex, ey * (1 + .25 * (ey < 0))); d += .020 * bump(r, 0, .11) - .035 * np.exp(-(r / .026) ** 4) + .008 * bump(r, .044, .010) - .007 * bump(r, .058, .006) - .004 * bump(r, .076, .006)
    fold += .7 * bump(r, .058, .006) + np.exp(-(r / .028) ** 4)
    P = np.stack([x * 1.0, y, a], -1)
    d += .010 * fbm(P * [1.6, 1.6, .9], 3, 11)                                                                                    # muscle and blubber
    d += .0016 * fbm(P * [26, 26, 9], 3, 21) * (1 - pm)                                                                           # skin
    ribs = noise(P * [3, 3, 7], 31); d += .0022 * ribs * smooth(5, 6.5, a)
    return d, np.clip(fold, 0, 1)
def body(a, th, fine=True):
    x, y = section(a, th); d, fold = relief(a, th, x, y); e = 1e-3; x1, y1 = section(a, np.clip(th + e, 0, np.pi)); x0, y0 = section(a, np.clip(th - e, 0, np.pi)); tx, ty = x1 - x0, y1 - y0; L = np.hypot(tx, ty) + 1e-12
    nx, ny = -ty / L, tx / L
    if not fine: d = .035 * smooth(.92, 1.08, a) * (1 - smooth(1.12, 1.5, a)) * bump(x, 0, .11) * (y > 0) + .010 * fbm(np.stack([x * 1.6, y * 1.6, a * .9], -1), 3, 11) + .006 * pleat_mask(a, y, th)[0]
    X = x + nx * d; X = np.where((th < 1e-6) | (th > np.pi - 1e-6), 0, np.maximum(X, 0)); return np.stack([X, y + ny * d, 4 - a], -1), fold

# ---- the fins. v: 0 at the root to 1 at the tip, u: once round the edge, from the front edge over the upper side to the back and home below
def fin(L, T, thick, n, flare=.8):
    L, T, k = [PchipInterpolator(np.linspace(0, 1, len(q)), np.array(q, float)) for q in (L, T, thick)]; n = np.array(n, float)
    def f(u, v):
        l, t = L(v), T(v); c = .5 + .5 * np.cos(2 * np.pi * u); side = np.where(u < .5, 1., -1.); prof = 5 * (.2969 * np.sqrt(np.clip(1 - c, 0, 1)) - .1260 * (1 - c) - .3516 * (1 - c) ** 2 + .2843 * (1 - c) ** 3 - .1015 * (1 - c) ** 4)
        g = np.exp(-v / .07); ch = np.linalg.norm(t - l, axis=-1); q = (l + t) / 2; l = q + (l - q) * (1 + .22 * g[..., None]); t = q + (t - q) * (1 + .30 * g[..., None])
        return l + (t - l) * (1 - c)[..., None] + n * (side * prof * 2 * k(v) * (1 + flare * g))[..., None], 1 - c
    return f
FINS = {
    'flipper': fin([(.60, -.33, 1.83), (.80, -.47, 1.70), (.98, -.60, 1.42), (1.10, -.70, 1.08), (1.15, -.765, .80), (1.165, -.79, .69)], [(.60, -.40, 1.46), (.775, -.52, 1.33), (.93, -.63, 1.10), (1.055, -.715, .87), (1.135, -.772, .715), (1.163, -.792, .672)], [.05, .042, .032, .021, .011, .004], np.array([.55, .80, .12]) / np.linalg.norm([.55, .80, .12])),
    'dorsal': fin([(0, .47, -1.05), (0, .585, -1.225), (0, .70, -1.375), (0, .80, -1.51), (0, .865, -1.63), (0, .875, -1.70)], [(0, .42, -1.70), (0, .545, -1.625), (0, .655, -1.60), (0, .755, -1.622), (0, .84, -1.68), (0, .868, -1.715)], [.045, .036, .028, .020, .011, .004], (1, 0, 0), .5),
    'fluke': fin([(0, 0, -3.42), (.18, 0, -3.545), (.42, .004, -3.70), (.70, .012, -3.885), (.93, .022, -4.075), (1.055, .03, -4.245)], [(0, 0, -4.02), (.17, 0, -4.125), (.42, .004, -4.135), (.69, .012, -4.165), (.915, .022, -4.225), (1.05, .03, -4.27)], [.052, .043, .033, .022, .011, .004], (0, 1, 0), .35)}
def uv(box, s, t): x0, y0, x1, y1 = box; return np.stack([(x0 + (x1 - x0) * s) / W, 1 - (y0 + (y1 - y0) * t) / H], -1)

def rows(n): t = np.linspace(0, 1, n); return A1 * (t * .75 + .25 * t ** 1.8)                              # closer together at the head
def part_body(nu, nv, fine):
    a = rows(nu)[:, None] * np.ones(nv); th = np.ones(nu)[:, None] * np.linspace(0, np.pi, nv); P, f = body(a, th, fine); return P.reshape(-1, 3), uv(BODY, a / A1, th / np.pi).reshape(-1, 2), grid(nu, nv, flip=True)
def part_fin(name, nu, nv):
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv) ** .8, indexing='ij'); P, _ = FINS[name](u, v)
    if name == 'dorsal': u0 = nu // 2 + 1; P = P[:u0]; u, v = u[:u0], v[:u0]; return P.reshape(-1, 3), uv(BOX[name], u * 2, v).reshape(-1, 2), grid(u0, nv)
    return P.reshape(-1, 3), uv(BOX[name], u, v).reshape(-1, 2), grid(nu, nv, flip=True)
def part_eye(n=10):
    t, p = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, n * 2), indexing='ij'); c, _ = body(np.array([EYE[0]]), np.array([0.0]))
    th = np.linspace(.2, 2.6, 4000); sx, sy = section(np.full_like(th, EYE[0]), th); j = np.argmin(np.abs(sy - EYE[1])); ctr = np.array([sx[j] - .004, EYE[1], 4 - EYE[0]]); r = .031
    P = ctr + r * np.stack([np.sin(t) * np.cos(p), np.cos(t), np.sin(t) * np.sin(p) * 1.4], -1); return P.reshape(-1, 3), uv(BOX['eye'], p / 6.2832, t / np.pi).reshape(-1, 2), grid(n, n * 2, flip=True)
def join(parts):
    V, U, F, o = [], [], [], 0
    for P, u, f in parts: V.append(P); U.append(u); F.append(f + o); o += len(P)
    return np.concatenate(V), np.concatenate(U), np.concatenate(F)
def mirror(V, U, F): return np.concatenate([V, V * [-1, 1, 1]]), np.concatenate([U, U]), np.concatenate([F, F[:, ::-1] + len(V)])

LOW = join([part_body(68, 29, False), part_fin('flipper', 17, 10), part_fin('dorsal', 17, 9), part_fin('fluke', 17, 13), part_eye(7)])

# ---- colour, painted straight into the map
def paint():
    img = np.zeros((H, W, 3)); rough = np.full((H, W), .5); yy, xx = np.mgrid[0:H, 0:W]
    D, D2, G, WH = rgb('#39424a'), rgb('#2a3138'), rgb('#87929a'), rgb('#e4e2d9')
    def area(b, pad=4): x0, y0, x1, y1 = b; s = np.s_[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad]; return s, np.clip((xx[s] + .5 - x0) / (x1 - x0), 0, 1), np.clip((yy[s] + .5 - y0) / (y1 - y0), 0, 1)
    s, p, q = area(BODY); a, th = p * A1, q * np.pi; P, fold = body(a, th); y = P[..., 1]; big = fbm(P * [1.4, 1.4, .8], 4, 41); fine = fbm(P * [7, 7, 3], 4, 51); cloud = fbm(P * [2.4, 2.4, 1.1], 4, 61)
    yb = curve([(0, -.10), (.6, -.24), (1.2, -.42), (1.7, -.48), (2.3, -.42), (2.9, -.22), (3.5, -.20), (4.1, -.38), (4.7, -.26), (5.4, -.17), (6.2, -.2), (7, -.17), (7.85, -.1)])(a) + .13 * big + .03 * fine      # white below
    yg = curve([(0, -.06), (1, -.22), (1.7, -.36), (2.2, -.20), (2.7, .12), (3.15, .36), (3.6, .16), (4.1, -.17), (4.6, .06), (5.0, .20), (5.5, .04), (6.2, -.1), (7, -.1), (7.85, -.06)])(a) + .16 * big + .05 * fine   # grey below
    wt = smooth(.05, -.05, y - yb); gr = smooth(.10, -.08, y - yg) * (.78 + .3 * cloud); c = mix(D, D2, smooth(-.3, .5, cloud)[..., None] * smooth(.0, .5, y)[..., None])
    c = mix(c, G, np.clip(gr, 0, 1)[..., None]); c = mix(c, WH, wt[..., None])
    chev = bump(a, 1.95 + .9 * np.sin(th) ** 2 + .1 * big, .16) * smooth(-.1, .15, y) * .30 + bump(a, 1.55 + .5 * np.sin(th) ** 2, .10) * smooth(.0, .2, y) * .16; c = mix(c, G, chev[..., None])        # pale smoke behind the head
    c *= (1 + .16 * fine + .10 * noise(P * [40, 40, 14], 71))[..., None]
    c = mix(c, rgb('#8d7a58') * .8, (np.clip(fbm(P * [1.1, 1.1, .7], 3, 81), 0, 1) * .16)[..., None])                               # a film of brown algae
    c = mix(c, mix(rgb('#5b5350'), rgb('#a5877c'), wt[..., None]), (fold * .72)[..., None]); r = .40 + .10 * fine + .2 * fold
    R = np.random.default_rng(8)
    for _ in range(60):                                                                                                           # rake marks, scratches and round scars
        a0, t0, L, k, w = R.uniform(.6, 7.4), R.uniform(.05, 2.4), R.uniform(.06, .32), R.normal(0, .6), R.uniform(.0025, .006); da, dt = a - a0, (th - t0) * .6; along = da * np.cos(k) + dt * np.sin(k); off = -da * np.sin(k) + dt * np.cos(k) + R.uniform(-.5, .5) * along ** 2; m = np.exp(-(off / w) ** 2) * smooth(L, L * .6, np.abs(along)); c = mix(c, rgb('#aab2b5'), (m * R.uniform(.08, .32))[..., None])
    for _ in range(34):
        a0, t0, w = R.uniform(1.8, 7.2), R.uniform(.3, 2.3), R.uniform(.014, .034); m = smooth(1.15, .7, np.hypot((a - a0) / 1.5, (th - t0) * .6) / w); c = mix(c, rgb('#b4b7b4'), (m * R.uniform(.12, .42))[..., None])
    img[s] = c; rough[s] = r
    for name, b in BOX.items():
        if name == 'eye': continue
        s, u, v = area(b); v = v; P, k = FINS[name](u / 2 if name == 'dorsal' else u, v); n1 = fbm(P * [9, 9, 5], 4, 91); n2 = noise(P * [44, 44, 20], 95); c = mix(D, D2, np.clip(.5 + n1, 0, 1)[..., None])
        if name == 'flipper':
            e = v + .05 * (k - .5) + .035 * n1; band = smooth(.33, .39, e) * (1 - smooth(.70, .78, e)); under = (u > .5) * .75 * smooth(.95, .6, v); c = mix(c, WH, np.maximum(band, under * .7)[..., None]); c = mix(c, G, (bump(e, .33, .04) * .4)[..., None])      # the white armband that names it
        if name == 'fluke': e = (u > .5) * smooth(.02, .16, k + .05 * n1) * smooth(1.0, .88, k + .05 * n1) * smooth(.97, .8, v + .05 * n1); c = mix(c, rgb('#c9ccc8'), (e * .85)[..., None])
        c *= (1 + .16 * n1 + .1 * n2)[..., None]; c = mix(c, c * .72, (smooth(.93, 1, k))[..., None]); img[s] = c; rough[s] = .42 + .1 * n1
    s, p, q = area(BOX['eye']); img[s] = rgb('#120d0a'); rough[s] = .12
    return img, np.clip(rough, .1, .9)

if __name__ == '__main__':
    reset(); low = mesh('low', LOW[0], LOW[2], LOW[1])
    HI = join([part_body(1300, 960, True), part_fin('flipper', 220, 160), part_fin('dorsal', 220, 120), part_fin('fluke', 220, 200), part_eye(24)]); high = mesh('high', *[mirror(*HI)[i] for i in (0, 2)])
    nrm = bake(low, [high], (W, H), 'NORMAL', cage=.03); ao = bake(low, [high], (W // 2, H // 2), 'AO', samples=24, cage=.03, far=.9)[..., 0]
    ao = np.asarray(Image.fromarray((np.clip(ao, 0, 1) * 255).astype('u1')).resize((W, H), Image.BICUBIC)) / 255
    col, rough = paint(); col = to_srgb(np.clip(col * mix(.42, 1, ao[..., None]), 0, 1))
    bpy.data.objects.remove(high); bpy.data.objects.remove(low)
    if WORK: [Image.fromarray((np.clip(q, 0, 1) * 255).astype('u1')).save(f'{WORK}/minke-{n}.png') for n, q in (('color', col), ('normal', nrm), ('ao', ao), ('rough', rough))]
    V, U, F = mirror(*LOW); ob = mesh('minke', V, F, U); ob.data.materials.append(material('minke', col, nrm, rough_map=rough[::4, ::4]))
    # weld the seam along the back and the belly, so that the light runs over it
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0004); bpy.ops.object.mode_set(mode='OBJECT')

    # ---- bones along the back, and one swimming stroke of two and a half seconds
    joints = np.array([3.0, 1.9, .9, 0, -.9, -1.7, -2.4, -3.0, -3.45, -4.3]); arm = bpy.data.armatures.new('spine'); rig = bpy.data.objects.new('minke-rig', arm); bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    root = arm.edit_bones.new('root'); root.head = to_bl(np.array([0, 0, .9])); root.tail = to_bl(np.array([0, 0, 1.9])); prev = root
    def bone(n, h, t, parent): b = arm.edit_bones.new(n); b.head, b.tail, b.parent = to_bl(np.array(h, float)), to_bl(np.array(t, float)), parent; b.align_roll((0, 0, 1)); return b
    head = bone('head', (0, 0, 1.9), (0, 0, 3.2), root); names = []
    for i in range(2, len(joints) - 1): prev = bone(f'spine{i - 1}', (0, 0, joints[i]), (0, 0, joints[i + 1]), prev); names.append(prev.name)
    for e, n in ((1, 'L'), (-1, 'R')): bone(f'fin{n}', (.6 * e, -.38, 1.65), (1.16 * e, -.79, .7), root)
    bpy.ops.object.mode_set(mode='OBJECT'); me = ob.data; co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); X, Y, Z = co[:, 0], co[:, 2], -co[:, 1]
    wg = {n: np.zeros(len(Z)) for n in ['root', 'head', 'finL', 'finR'] + names}; hd = smooth(1.5, 2.6, Z); wg['head'] = hd; stops = joints[2:-1]; cum = [1 - hd]
    for j in stops: cum.append((1 - hd) * smooth(j + .38, j - .38, Z))
    for k, n in enumerate(['root'] + names): wg[n] = cum[k] - (cum[k + 1] if k + 1 < len(cum) else 0)
    lay = me.uv_layers[0].data; fu = np.zeros(len(Z)); 
    for l in me.loops: 
        q = lay[l.index].uv
        if q[0] * W < 1008 and 1210 < (1 - q[1]) * H < 1606: fu[l.vertex_index] = smooth(1216, 1330, (1 - q[1]) * H)
    for n in wg: wg[n] = wg[n] * (1 - fu)
    wg['finL'] += fu * (X > 0); wg['finR'] += fu * (X < 0)
    for n, w in wg.items():
        g = ob.vertex_groups.new(name=n)
        for i in np.nonzero(w > .004)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    ob.parent = rig; ob.modifiers.new('rig', 'ARMATURE').object = rig
    T = 75; act = bpy.data.actions.new('swim'); rig.animation_data_create(); rig.animation_data.action = act
    for b in rig.pose.bones: b.rotation_mode = 'XYZ'
    for fr in range(0, T + 1, 5):
        w = 2 * np.pi * fr / T
        for k, n in enumerate(names): b = rig.pose.bones[n]; b.rotation_euler = (np.radians([1, 1.6, 2.6, 4, 5.8, 7.5, 13][k]) * np.sin(w - .55 * k), 0, 0); b.keyframe_insert('rotation_euler', frame=fr)
        b = rig.pose.bones['head']; b.rotation_euler = (np.radians(1.4) * np.sin(w + .9), 0, 0); b.keyframe_insert('rotation_euler', frame=fr)
        for n, e in (('finL', 1), ('finR', -1)): b = rig.pose.bones[n]; b.rotation_euler = (np.radians(5) * np.sin(w - 1), 0, e * np.radians(3) * np.sin(w)); b.keyframe_insert('rotation_euler', frame=fr)
    bpy.context.scene.frame_start, bpy.context.scene.frame_end = 0, T
    export(OUT, [ob, rig], animations=True)

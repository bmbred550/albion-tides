"""
The puffin of the game, art/wild-puffin.glb: one skinned mesh, one map, clips "fly" and "sit" (on the water). Called by puffin.py --rig.
The bird carries two pairs of wings, folded and open. Each clip shrinks the pair that it does not need to nothing,
so no feather has to fold. The rest pose is flat on the air with open wings: the game scales a bird by its wingspan.
"""
import math
import numpy as np, bpy
from mathutils import Matrix, Quaternion, Vector
from scipy.spatial import cKDTree
import puffin as pf
from common import export, smooth
from puffin_glb import FACE, atlas, light, outward, relief, sheet
KEEP = dict(body=1300, wing=300, open=520, tail=120, bill=330, leg=230)
SHOULDER, WRIST, FPS = 84, 205, 30

def spread(P, s):
    """From the open wing's own axes to the bird in the air."""
    k = np.abs(P[..., 0]) / 420; Q = P * 1.42 + np.stack([0 * k, 26 * k ** 2, 0 * k], -1); return pf.tip(pf.rot(Q, (0, 0, 0), 0, .82) + np.array([s * SHOULDER, 508, 520]))
def hang(P, s): return pf.tip(pf.rot(P, (0, -58, -8), 0, -1.05) + np.array([s * 66, 850, 440]))

def twofold(q):
    """A feather with two faces: from behind, a single sheet gives a black shade and wrong relief."""
    t = q.V[q.F]; f = np.cross(t[:, 2] - t[:, 0], t[:, 3] - t[:, 1]); n = np.zeros_like(q.V); [np.add.at(n, q.F[:, i], f) for i in range(4)]; n *= -.4 / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)     # photo axes are left-handed, so outwards is minus
    return pf.Part('f', np.r_[q.V + n, q.V - n], np.r_[q.F, q.F[:, ::-1] + len(q.V)], np.r_[q.col, q.col], q.mat, np.r_[q.uv, q.uv])

def make(out):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.render.fps = FPS; parts = pf.bird('stand', hair=0, fine=2.); relief(parts['body'][0]); own = {'body': parts['body'][0].V.copy()}
    parts['wing-r'] = [pf.Part(q.name, q.V * [-1, 1, 1], q.F[:, ::-1], q.col, q.mat, q.uv) for q in parts['wing-l']]
    sheets = {n: sheet(parts[n], 2, 1, 0, 1 if n[-1] == 'l' else -1, calm=3, deep=42) for n in ('wing-l', 'wing-r')} | {'tail': sheet(parts['tail'], 0, 2, 1, -1)}
    for n in ('body', 'bill', 'face', 'tail', 'wing-l', 'wing-r'):
        for q in parts[n]: q.V = pf.tip(q.V)
    for q in sheets.values(): q.V = pf.tip(q.V)
    for s, e in ((1, 'l'), (-1, 'r')):
        n = f'open-{e}'; ps = pf.spread(s); sh = sheet(ps, 0, 2, 1, -1); own[n] = sh.V.copy(); sheets[n] = sh; parts[n] = ps; parts[f'leg-{e}'] = pf.leg(s)
        for q in ps + [sh]: q.V = spread(q.V, s)
        for q in parts[f'leg-{e}']: q.V = hang(q.V, s)
    at = {'body': cKDTree(pf.to3(parts['body'][0].V))} | {n: cKDTree(pf.to3(sheets[n].V)) for n in ('open-l', 'open-r')}
    parts = {n: [twofold(q) if q.name == 'f' else outward(q) for q in ps] for n, ps in parts.items()}; high = []
    for n, ps in parts.items():
        for m in {p.mat for p in ps}: o = pf.put(pf.join(f'high-{n}-{m}', [p for p in ps if p.mat == m], m)); o['part'] = n; high.append(o)
    obs = [light(n, [(q, FACE['game'][q.name]) for q in ps] if n == 'face' else [(sheets[n], KEEP[n.split('-')[0]])] if n in sheets else [(pf.join(n, ps, 'skin'), KEEP[n.split('-')[0]])]) for n, ps in parts.items()]
    wings = lambda n: n[:4] in ('wing', 'open')
    atlas(obs, high, 1024, 'puffin', lambda part, other: other[:4] == part[:4] or not wings(other))

    print({o.name: len(o.data.polygons) for o in obs}, flush=True)

    # ---- the bones, and which skin follows them
    arm = bpy.data.armatures.new('puffin'); rig = bpy.data.objects.new('puffin-rig', arm); bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    P = lambda x, Y, Z: Vector(pf.to3(pf.tip(np.array([x, Y, Z], float)))); W = lambda s, x, Z=0: Vector(pf.to3(spread(np.array([x * s, 0, Z], float), s)))
    def bone(n, h, t, up=None): b = arm.edit_bones.new(n); b.head, b.tail = h, t; b.parent = arm.edit_bones[up] if up else None
    bone('body', P(0, 600, 480), P(0, 500, 556)); bone('neck', P(0, 455, 545), P(0, 385, 560), 'body'); bone('head', P(0, 372, 562), P(0, 300, 575), 'neck'); bone('tail', P(0, 728, 296), P(0, 757, 180), 'body')
    for s, e in ((1, 'l'), (-1, 'r')): bone(f'fold-{e}', P(s * 90, 520, 480), P(s * 90, 580, 400), 'body'); bone(f'arm-{e}', W(s, 0), W(s, WRIST), 'body'); bone(f'hand-{e}', W(s, WRIST), W(s, 420), f'arm-{e}'); bone(f'leg-{e}', P(s * 66, 790, 438), P(s * 66, 830, 420), 'body')
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs:
        co = np.empty(len(o.data.vertices) * 3, 'f4'); o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); n = o.name; e = n[-1]; one = np.ones(len(co))
        if n == 'body': Y = own['body'][at['body'].query(co)[1]][:, 1]; a, b = smooth(530, 430, Y), smooth(425, 350, Y); w = {'body': 1 - a, 'neck': a * (1 - b), 'head': a * b}
        elif n[:4] == 'open': h = smooth(WRIST - 45, WRIST + 35, np.abs(own[n][at[n].query(co)[1]][:, 0])); w = {f'arm-{e}': 1 - h, f'hand-{e}': h}
        else: w = {{'bill': 'head', 'face': 'head', 'tail': 'tail', 'wing': f'fold-{e}', 'leg-': f'leg-{e}'}[n[:4]]: one}
        for k, v in w.items():
            g = o.vertex_groups.new(name=k)
            for i in np.nonzero(v > .004)[0]: g.add([int(i)], float(v[i]), 'REPLACE')
    for o in high: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); ob = obs[0]; ob.name = ob.data.name = 'puffin'; ob.parent = rig; ob.modifiers.new('rig', 'ARMATURE').object = rig
    co = np.empty(len(ob.data.vertices) * 3, 'f4'); ob.data.vertices.foreach_get('co', co); low = co.reshape(-1, 3)[:, 2].min(); bg = {g.index for g in ob.vertex_groups if g.name == 'body'}; belly = min(v.co.z for v in ob.data.vertices if any(g.group in bg and g.weight > .9 for g in v.groups))

    # ---- the clips. Turns are given in the bird's own axes: nod (bill up +), yaw (to its left +), roll
    X, UP, FWD = Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)); B = rig.pose.bones
    def turn(n, *r):
        q = Quaternion()
        for ax, a in r: q = Quaternion(ax, a) @ q
        m = arm.bones[n].matrix_local.to_quaternion(); B[n].rotation_mode = 'QUATERNION'; B[n].rotation_quaternion = m.inverted() @ q @ m
    def shift(n, v): B[n].location = arm.bones[n].matrix_local.to_quaternion().inverted() @ Vector(v)
    def clip(name, frames, pose, hide):
        act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
        for f in range(frames + 1):
            for b in B: b.location = (0, 0, 0); b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.scale = (1, 1, 1)
            for n in hide: B[n].scale = (.0001,) * 3
            pose(2 * math.pi * f / frames)
            for b in B: [b.keyframe_insert(c, frame=f) for c in ('location', 'rotation_quaternion', 'scale')]
        t = rig.animation_data.nla_tracks.new(); t.name = name; t.strips.new(name, 0, act).name = name; t.mute = True; rig.animation_data.action = None
    def fly(w):
        """Short stiff wings, whirring: the stroke goes deep below, the hand follows a little late and folds on the way up."""
        beat, late = math.sin(w), math.sin(w - .75); up = max(0, math.cos(w)); shift('body', (0, 0, -.007 * beat)); turn('body', (X, .02 * math.cos(w))); turn('neck', (X, -.26)); turn('head', (X, -.30)); turn('tail', (X, .05 * beat))
        for s, e in ((1, 'l'), (-1, 'r')): turn(f'arm-{e}', (X, .16 * math.cos(w)), (FWD, -s * (.14 + .72 * beat))); turn(f'hand-{e}', (X, .12 * math.cos(w)), (UP, s * -.16 * up), (FWD, -s * (.30 * late - .20 * up))); turn(f'leg-{e}', (X, .75), (UP, s * .12))
    def sit(w):
        """Rides high like a cork, looks about, and paddles."""
        g = lambda c, k: math.exp(-((((w / (2 * math.pi) - c + .5) % 1) - .5) / k) ** 2); look = .75 * g(.25, .09) - .9 * g(.62, .1); dip = g(.86, .05)
        shift('body', (0, 0, low - belly - .030 + .003 * math.sin(2 * w))); turn('body', (X, -.06 + .025 * math.sin(2 * w + 1)), (FWD, .03 * math.sin(w))); turn('neck', (X, -.34 + .22 * dip), (UP, .35 * look)); turn('head', (X, -.30 + .30 * dip), (UP, .65 * look)); turn('tail', (X, .10), (UP, .10 * math.sin(4 * w) * g(.45, .08)))
        for s, e in ((1, 'l'), (-1, 'r')): turn(f'leg-{e}', (X, -.5 + .35 * s * math.sin(4 * w))); turn(f'fold-{e}', (X, -.05), (UP, s * .10))
    clip('fly', 12, fly, ('fold-l', 'fold-r')); clip('sit', 210, sit, ('arm-l', 'arm-r'))
    for b in B: b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0); b.scale = (1, 1, 1)
    export(f'{out}/wild-puffin.glb', [ob, rig], animations=True)

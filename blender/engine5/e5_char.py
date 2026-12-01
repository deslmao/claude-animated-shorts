"""Engine 5.0 test character: a bean cartoon figure built from primitives with an e5-ready rig
(squash > breath > parts; shoulder / elbow / head empties; blink lids; mouth rig), poses and overshoot transitions."""
import bpy, math
import e5
from e5 import mat, key, add_outline
from mathutils import Vector

def _link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); o.location = loc; o.empty_display_size = 0.05; return _link(o, parent)

def prim(kind, name, mat_, loc, scale=(1, 1, 1), parent=None, outline=0.0, **kw):
    if kind == "sphere": bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=kw.get("r", 1.0))
    else: bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=kw.get("r", 1.0), depth=kw.get("d", 1.0))
    o = bpy.context.active_object; o.name = name; o.location = loc; o.scale = scale
    for c in list(o.users_collection): c.objects.unlink(o)
    bpy.context.scene.collection.objects.link(o); bpy.ops.object.shade_smooth()
    o.data.materials.append(mat_)
    if parent: o.parent = parent
    if outline: add_outline(o, outline)
    return o

class Char: pass

def make_character(name="leo", hoodie=(0.8, 0.07, 0.05), skin=(0.9, 0.55, 0.32), outline=0.02):
    c = Char(); c.root = empty(name); c.squash = empty(name + "_squash", parent=c.root); c.breath = empty(name + "_breath", parent=c.squash)
    sk, hd, pt, sh = mat("skin", skin, 0.55), mat("hoodie", hoodie, 0.6), mat("pants", (0.16, 0.2, 0.42), 0.6), mat("shoe", (0.9, 0.9, 0.88), 0.4)
    eye, pup, mo = mat("eye", (1, 1, 1), 0.3), mat("pupil", (0.02, 0.02, 0.03), 0.3), mat("mouth", (0.1, 0.02, 0.03), 0.5)
    B = c.breath
    prim("sphere", "body", hd, (0, 0, 0.98), (0.4, 0.3, 0.5), B, outline)
    c.head_pivot = empty(name + "_head", (0, 0, 1.38), B)
    prim("sphere", "head", sk, (0, 0, 0.4), (0.5, 0.46, 0.5), c.head_pivot, outline)
    prim("sphere", "cap", hd, (0, 0.04, 0.68), (0.52, 0.48, 0.28), c.head_pivot, outline)                      # a hood / cap so the silhouette reads
    c.lids, c.eyes, c.pupils = [], [], []
    for s, nm in ((-1, "L"), (1, "R")):
        lid = empty(f"lid{nm}", (s * 0.17, -0.4, 0.46), c.head_pivot); c.lids.append(lid)
        e = prim("sphere", f"eye{nm}", eye, (0, 0, 0), (0.12, 0.05, 0.15), lid, 0.0); c.eyes.append(e)
        c.pupils.append(prim("sphere", f"pupil{nm}", pup, (s * -0.01, -0.035, 0), (0.055, 0.02, 0.075), lid, 0.0))
    c.mouth = empty("mouth", (0, -0.45, 0.2), c.head_pivot); c.mouth.scale = (1, 1, 0.15)
    prim("sphere", "mouthmesh", mo, (0, 0, 0), (0.09, 0.025, 0.07), c.mouth)
    c.sh, c.el = {}, {}
    for s, nm in ((-1, "L"), (1, "R")):
        sp = empty(f"shoulder{nm}", (s * 0.31, 0, 1.28), B); c.sh[nm] = sp
        prim("cylinder", f"arm{nm}", hd, (0, 0, -0.22), (1, 1, 1), sp, outline, r=0.09, d=0.44)
        ep = empty(f"elbow{nm}", (0, 0, -0.44), sp); c.el[nm] = ep
        prim("cylinder", f"fore{nm}", hd, (0, 0, -0.18), (1, 1, 1), ep, outline, r=0.08, d=0.36)
        prim("sphere", f"hand{nm}", sk, (0, 0, -0.38), (0.115, 0.1, 0.115), ep, outline)
    for s in (-1, 1):
        prim("cylinder", "leg", pt, (s * 0.14, 0, 0.3), (1, 1, 1), c.squash, outline, r=0.075, d=0.5)
        prim("sphere", "shoe", sh, (s * 0.14, -0.06, 0.07), (0.12, 0.18, 0.08), c.squash, outline)
    return c

POSES = {   # shoulder rotation Y (+ = arm swings toward -x), elbow, head tilt/turn, body turn, pupil/eye scale
    "idle":          dict(R=-0.10, L=0.10, eR=0.0, eL=0.0, hx=0.0, hz=0.0, rz=0.0, eye=1.0),
    "point":         dict(R=-1.57, L=0.16, eR=0.0, eL=0.1, hx=0.05, hz=0.28, rz=0.32, eye=1.1),
    "shockArmsOut":  dict(R=-2.55, L=2.55, eR=-0.35, eL=0.35, hx=-0.22, hz=0.0, rz=0.0, eye=1.32),
}

def pose(c, name, frame):
    p = POSES[name]
    key(c.sh["R"], "rotation_euler", p["R"], frame, 1); key(c.sh["L"], "rotation_euler", p["L"], frame, 1)
    key(c.el["R"], "rotation_euler", p["eR"], frame, 1); key(c.el["L"], "rotation_euler", p["eL"], frame, 1)
    key(c.head_pivot, "rotation_euler", p["hx"], frame, 0); key(c.head_pivot, "rotation_euler", p["hz"], frame, 2)
    key(c.root, "rotation_euler", p["rz"], frame, 2)
    for e in c.eyes: key(e, "scale", 0.12 * p["eye"], frame, 0); key(e, "scale", 0.15 * p["eye"], frame, 2)

def impact_pop(c, frame, sx=1.14, sz=0.86, settle=6):
    """A squash and stretch on the hit: wide and low, then overshoots back to 1."""
    c.squash.scale = (1, 1, 1); c.squash.keyframe_insert("scale", frame=frame - 1)
    c.squash.scale = (sx, 1, sz); c.squash.keyframe_insert("scale", frame=frame + 1)
    c.squash.scale = (1, 1, 1); c.squash.keyframe_insert("scale", frame=frame + settle)

def mouth_open(c, frame, v): key(c.mouth, "scale", v, frame, 2)

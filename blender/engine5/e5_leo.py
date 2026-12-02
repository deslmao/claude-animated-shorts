"""Engine 5.0: Leo, our original channel mascot, in 3D. Proportions follow the 2D rig (`characters/figure.ts` build "kid": an egg head about a third of his
height, a short torso, thin legs), skin #c99067, dark curly hair (#2a201a), jeans (#3f5f9e), white trainers; here in a MATTE YELLOW hoodie, hood DOWN
(a bunched hood behind the neck) so the full curls show.
Rig: root > squash > breath > parts; shoulder (rot X forward / Y sideways) > upper arm > elbow (rot X) > forearm > hand; head pivot; blink lids; eyebrows; mouth rig."""
import bpy, math, random, bmesh
from mathutils import Vector
import e5
from e5 import mat, key, add_outline

def _link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); o.location = loc; o.empty_display_size = 0.03; return _link(o, parent)
def prim(kind, name, m, loc, scale=(1, 1, 1), parent=None, outline=0.0, subsurf=0, **kw):
    if kind == "sphere": bpy.ops.mesh.primitive_uv_sphere_add(segments=kw.get("seg", 24), ring_count=kw.get("ring", 14), radius=kw.get("r", 1.0))
    elif kind == "cube": bpy.ops.mesh.primitive_cube_add(size=kw.get("size", 1.0))
    elif kind == "torus": bpy.ops.mesh.primitive_torus_add(major_radius=kw.get("R", 1), minor_radius=kw.get("r", 0.1), major_segments=kw.get("seg", 32), minor_segments=kw.get("mseg", 8))
    else: bpy.ops.mesh.primitive_cylinder_add(vertices=kw.get("seg", 20), radius=kw.get("r", 1.0), depth=kw.get("d", 1.0))
    o = bpy.context.active_object; o.name = name; o.location = loc; o.scale = scale
    for c in list(o.users_collection): c.objects.unlink(o)
    bpy.context.scene.collection.objects.link(o); bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if parent: o.parent = parent
    if subsurf: sm = o.modifiers.new("sub", "SUBSURF"); sm.levels = sm.render_levels = subsurf
    if outline: add_outline(o, outline)
    return o

class Leo: pass

def curly_hair(parent, m, outline, seed=4):
    """~44 curls joined into ONE mesh (one outline, cheap): a cap of small spheres over the top, back and sides of the head, leaving the face clear."""
    r = random.Random(seed); parts = []
    for i in range(46):
        th = r.uniform(0, 2 * math.pi); ph = r.uniform(0.15, 1.25)            # ph: angle from the top of the head
        x, y, z = math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)
        if y < -0.35 and z < 0.55: continue                                   # keep the forehead and face clear
        o = prim("sphere", "curl", m, (0.255 * x, 0.24 * y, 0.285 * z + 0.25), (1, 1, 1), parent, r=r.uniform(0.045, 0.062), seg=10, ring=7); parts.append(o)
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); h = bpy.context.active_object; h.name = "hair"
    for sel in bpy.context.selected_objects: sel.select_set(False)
    add_outline(h, outline)
    return h

def make_leo(name="leo", outline=0.012, hoodie=(0.95, 0.72, 0.05), skin=(0.58, 0.3, 0.12), hair="curly", hair_color=(0.05, 0.035, 0.03), jeans_color=(0.12, 0.24, 0.55), scale=1.0, brow_w=1.0, trim=None):
    c = Leo(); c.root = empty(name); c.squash = empty(name + "_squash", parent=c.root); c.breath = empty(name + "_breath", parent=c.squash); B = c.breath
    skin = mat("skin", skin, 0.55, spec=0.35)                    # warm brown, matte: stays warm under cyan light
    hd = mat("hoodie", hoodie, 0.95, spec=0.1)                                 # MATTE yellow
    hdd = mat("hoodie_dark", (0.8, 0.55, 0.03), 0.95, spec=0.1)
    jeans, shoe = mat("jeans", jeans_color, 0.8, spec=0.2), mat("shoe", (0.8, 0.8, 0.78), 0.55)
    hairm, eyem, pup, brow, mo = mat("hair", hair_color, 0.55, spec=0.4), mat("eye", (1, 1, 1), 0.3), mat("pupil", (0.02, 0.015, 0.02), 0.3), mat("brow", (0.03, 0.02, 0.02), 0.6), mat("mouth", (0.18, 0.03, 0.04), 0.5)
    # torso (a short egg), hem, collar and the bunched hood behind the neck (hood DOWN)
    prim("sphere", "torso", hd, (0, 0, 0.7), (0.215, 0.155, 0.24), B, outline, subsurf=1)
    prim("cylinder", "hem", hdd, (0, 0, 0.5), (0.2, 0.15, 1), B, outline * 0.8, r=1.0, d=0.04)
    prim("torus", "collar", hdd, (0, -0.01, 0.9), (1, 0.85, 0.7), B, outline * 0.7, R=0.095, r=0.03)
    prim("sphere", "hood", hd, (0, 0.1, 0.9), (0.15, 0.06, 0.1), B, outline, subsurf=1)
    c.head_pivot = empty(name + "_head", (0, 0, 0.93), B)
    prim("sphere", "head", skin, (0, 0, 0.25), (0.235, 0.215, 0.265), c.head_pivot, outline, subsurf=2, seg=32, ring=20)
    prim("sphere", "nose", skin, (0, -0.205, 0.21), (0.035, 0.03, 0.035), c.head_pivot, 0.0, subsurf=1)
    for s in (-1, 1): prim("sphere", "ear", skin, (s * 0.232, 0.0, 0.245), (0.03, 0.02, 0.045), c.head_pivot, outline * 0.6)
    if hair == "curly": curly_hair(c.head_pivot, hairm, outline * 0.8)
    elif hair == "slick": prim("sphere", "slick", hairm, (0, 0.03, 0.34), (0.245, 0.23, 0.2), c.head_pivot, outline * 0.8, subsurf=1)
    elif hair == "spiky":
        for k in range(9): a = k * 0.7; prim("cone" if False else "sphere", "spike", hairm, (math.cos(a) * 0.12, math.sin(a) * 0.1 + 0.02, 0.5 + 0.02 * (k % 3)), (0.05, 0.05, 0.12), c.head_pivot, outline * 0.6, seg=8, ring=6)
    c.lids, c.eyes, c.brows = [], [], []
    for s, nm in ((-1, "L"), (1, "R")):
        lid = empty(f"lid{nm}", (s * 0.08, -0.19, 0.285), c.head_pivot); c.lids.append(lid)
        e = prim("sphere", f"eye{nm}", eyem, (0, 0, 0), (0.048, 0.022, 0.058), lid); c.eyes.append(e)
        prim("sphere", f"pupil{nm}", pup, (s * -0.004, -0.018, 0), (0.022, 0.01, 0.03), lid)
        b = empty(f"brow{nm}", (s * 0.08, -0.2, 0.355), c.head_pivot); c.brows.append(b)
        prim("cylinder", f"browmesh{nm}", brow, (0, 0, 0), (1, 1, 1), b, 0.0, r=0.011 * brow_w, d=0.085 * (1 + 0.4 * (brow_w - 1))).rotation_euler = (0, math.radians(90), 0)
    c.mouth_shape = empty("mouth_shape", (0, -0.205, 0.145), c.head_pivot); c.mouth = empty("mouth", (0, 0, 0), c.mouth_shape); c.mouth.scale = (1, 1, 0.2)
    prim("sphere", "mouthmesh", mo, (0, 0, 0), (0.05, 0.012, 0.045), c.mouth, 0.0)
    c.sh, c.el, c.hand = {}, {}, {}
    for s, nm in ((-1, "L"), (1, "R")):                    # nm "R" = the screen-right arm (+x)
        sp = empty(f"shoulder{nm}", (s * 0.2, 0, 0.84), B); c.sh[nm] = sp
        prim("sphere", f"shjoint{nm}", hd, (0, 0, 0), (1, 1, 1), sp, outline * 0.7, r=0.056, seg=16, ring=10)      # spherical shoulder joint: the sleeve blends into the torso
        prim("cylinder", f"arm{nm}", hd, (0, 0, -0.1), (1, 1, 1), sp, outline * 0.7, r=0.038, d=0.2)
        ep = empty(f"elbow{nm}", (0, 0, -0.2), sp); c.el[nm] = ep
        prim("sphere", f"eljoint{nm}", hd, (0, 0, 0), (1, 1, 1), ep, outline * 0.6, r=0.04, seg=12, ring=8)
        prim("cylinder", f"fore{nm}", hd, (0, 0, -0.1), (1, 1, 1), ep, outline * 0.7, r=0.033, d=0.2)
        c.hand[nm] = empty(f"hand{nm}", (0, 0, -0.235), ep)
        prim("sphere", f"palm{nm}", skin, (0, 0, 0), (0.044, 0.04, 0.046), c.hand[nm], outline * 0.6)
    c.hip, c.knee = {}, {}
    for s, nm in ((-1, "L"), (1, "R")):
        hp = empty(f"hip{nm}", (s * 0.07, 0, 0.5), c.squash); c.hip[nm] = hp
        prim("cylinder", f"thigh{nm}", jeans, (0, 0, -0.125), (1, 1, 1), hp, outline * 0.8, r=0.046, d=0.25)
        kn = empty(f"knee{nm}", (0, 0, -0.25), hp); c.knee[nm] = kn
        prim("sphere", f"kneejoint{nm}", jeans, (0, 0, 0), (1, 1, 1), kn, 0.0, r=0.043, seg=12, ring=8)
        prim("cylinder", f"shin{nm}", jeans, (0, 0, -0.125), (1, 1, 1), kn, outline * 0.8, r=0.041, d=0.25)
        prim("sphere", f"shoe{nm}", shoe, (0, -0.04, -0.235), (0.055, 0.1, 0.045), kn, outline * 0.8)
    # a torso pivot at the hips: everything above the waist twists, tilts and leans on it (the silhouette is never a toy soldier)
    c.torso = empty(name + "_torso", (0, 0, 0.5), B); bpy.context.view_layer.update(); inv = c.torso.matrix_world.inverted()
    for o in list(bpy.data.objects):
        if o.parent == B and o != c.torso: o.parent = c.torso; o.matrix_parent_inverse = inv
    if trim: prim("torus", "trim", mat("trim", trim, 0.4, 0.6), (0, 0, 0.1), (0.9, 0.72, 1), c.torso, outline * 0.6, R=0.21, r=0.018)      # a gold belt at the waist (torso pivot is at z 0.5; it used to sit at head height and read as a floating band)
    c.root.scale = (scale, scale, scale)
    return c

# ---------------------------------------------------------------- poses
ARM = dict(R=dict(y=-0.12, x=0.0, e=-0.15), L=dict(y=0.12, x=0.0, e=-0.15))
def arm(c, side, frame, y=None, x=None, e=None):
    d = ARM[side]; y, x, e = (d[k] if v is None else v for k, v in (("y", y), ("x", x), ("e", e)))
    key(c.sh[side], "rotation_euler", y, frame, 1); key(c.sh[side], "rotation_euler", x, frame, 0); key(c.el[side], "rotation_euler", e, frame, 0)

BROWS = {   # (left raise, left tilt, right raise, right tilt)  tilt: + lowers the INNER end of the LEFT brow, - lowers the inner end of the RIGHT brow
    "neutral": (0.0, 0.0, 0.0, 0.0), "focused": (-0.012, 0.38, -0.012, -0.38), "cocky": (0.006, 0.12, 0.05, 0.0), "shocked": (0.055, -0.12, 0.055, 0.12), "smug": (0.02, 0.2, 0.025, -0.1), "intense": (-0.02, 0.55, -0.02, -0.55),
}
def brows(c, frame, name):
    lr, lt, rr, rt = BROWS[name]
    for b, r_, t in ((c.brows[0], lr, lt), (c.brows[1], rr, rt)):
        key(b, "location", 0.355 + r_ - 0.355 + 0.0, frame, 2) if False else None
        b.location[2] = 0.355 + r_; b.keyframe_insert("location", index=2, frame=frame)
        key(b, "rotation_euler", t, frame, 1)

MOUTHS = {"flat": (1.0, 0.0, 0.0, 0.2), "smirk": (0.85, 0.28, 0.012, 0.28), "grin": (1.25, 0.0, 0.0, 0.5), "o": (0.55, 0.0, 0.0, 1.5), "set": (1.0, -0.05, 0.0, 0.18)}
def mouth_shape(c, frame, name, height=True):
    w, tilt, off, h = MOUTHS[name]
    key(c.mouth_shape, "scale", w, frame, 0); key(c.mouth_shape, "rotation_euler", tilt, frame, 1); key(c.mouth_shape, "location", off, frame, 0)
    if height: key(c.mouth, "scale", h, frame, 2)

def eyes_wide(c, frame, v):
    for e in c.eyes:
        key(e, "scale", 0.048 * (1 + 0.1 * (v - 1)), frame, 0); key(e, "scale", 0.058 * v, frame, 2)

def head(c, frame, rx=0.0, rz=0.0, ry=None):
    key(c.head_pivot, "rotation_euler", rx, frame, 0); key(c.head_pivot, "rotation_euler", rz, frame, 2)
    if ry is not None: key(c.head_pivot, "rotation_euler", ry, frame, 1)

def impact_pop(c, frame, sx=1.1, sz=0.9, settle=6):
    c.squash.scale = (1, 1, 1); c.squash.keyframe_insert("scale", frame=frame - 1)
    c.squash.scale = (sx, 1, sz); c.squash.keyframe_insert("scale", frame=frame + 1)
    c.squash.scale = (1, 1, 1); c.squash.keyframe_insert("scale", frame=frame + settle)


def body(c, frame, twist=0.0, tilt=0.0, lean=0.0, head_lean=0.0, stance=0.12, kL=0.08, kR=0.2):
    """DYNAMIC BODY ACTING (Engine 5 rule): every pose keys a relaxed stance (feet apart, knees angled, weight on one leg), a torso twist, a shoulder tilt (torso roll), a forward/back lean and
    a head lean, so Leo's silhouette changes from shot to shot. twist: + turns the chest toward screen-right; tilt: + rolls the shoulders toward screen-left; lean: + leans toward the camera."""
    key(c.torso, "rotation_euler", twist, frame, 2); key(c.torso, "rotation_euler", tilt, frame, 1); key(c.torso, "rotation_euler", lean, frame, 0); key(c.head_pivot, "rotation_euler", head_lean, frame, 1)
    for nm, sg, kb in (("L", 1, kL), ("R", -1, kR)):
        key(c.hip[nm], "rotation_euler", sg * stance, frame, 1); key(c.hip[nm], "rotation_euler", -0.5 * kb, frame, 0); key(c.knee[nm], "rotation_euler", kb, frame, 0)


def walk_cycle(c, f0, f1, step=9, amp=0.55, arm_swing=0.45, y=0.1):
    """A walk cycle on the rig's hips / knees / arms between f0 and f1 (a new half-step every `step` frames); the caller moves the root. Ends with the legs neutral."""
    f, sgn = f0, 1
    while f <= f1:
        for nm, sg in (("L", 1), ("R", -1)):
            sw = sgn * sg
            key(c.hip[nm], "rotation_euler", sw * amp, f, 0); key(c.knee[nm], "rotation_euler", max(0.0, -sw) * 0.7 + 0.12, f, 0)
            key(c.sh[nm], "rotation_euler", -sw * arm_swing, f, 0); key(c.sh[nm], "rotation_euler", sg * -y if False else (0.1 if nm == "L" else -0.1), f, 1)
        f += step; sgn = -sgn
    for nm in ("L", "R"):
        key(c.hip[nm], "rotation_euler", 0.0, f1 + step, 0); key(c.sh[nm], "rotation_euler", 0.0, f1 + step, 0)

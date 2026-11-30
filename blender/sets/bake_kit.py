# Shared Blender bake kit for the Episode 6 vignettes (derived from blender/sets/bakery_counter.py, itself derived from Episode 1's kitchen.py): materials, geometry helpers and,
# in bake_tail.py, the join / UV / lightmap / Cycles bake / glTF export. A vignette script does:  exec(open(KIT).read()); define MAT + geometry + LIGHTS() + camera; exec(open(TAIL).read())
#   blender -b --factory-startup -P blender/sets/<vignette>.py -- <out_dir> <stages> [lightmap_px=2048] [samples=96]
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
OUT = args[0]; STAGES = set(args[1].split(",")); LM = int(args[2]) if len(args) > 2 else 1024; SAMPLES = int(args[3]) if len(args) > 3 else 128
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, "assets", "kitchen"); BAK = os.path.join(HERE, "assets", "bakery"); EP6 = os.path.join(HERE, "assets", "ep6"); EP7 = os.path.join(HERE, "assets", "ep7"); os.makedirs(OUT, exist_ok=True)
MAN = {**json.load(open(os.path.join(ASSETS, "manifest.json"))), **json.load(open(os.path.join(EP6, "manifest.json")))}
random.seed(5)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
P = lambda x, y, z: Vector((x, -z, y))                           # three -> Blender
T3 = lambda v: (v.x, v.z, -v.y)                                   # Blender -> three

# ------------------------------------------------------------------------------------------------ materials
SPEC = {}                                                         # name -> {"size": metres per texture tile or None}
def hexc(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)

def _img(nt, path, cs):
    n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(path, check_existing=True); n.image.colorspace_settings.name = cs; return n

def pbr(name, role, size, nstrength=1.0, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; t = MAN[role]
    uv = nt.nodes.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"
    d = _img(nt, t["diff"], "sRGB"); n = _img(nt, t["nor"], "Non-Color"); r = _img(nt, t["rough"], "Non-Color")
    for x in (d, n, r): nt.links.new(uv.outputs[0], x.inputs["Vector"])
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = nstrength
    if tint:
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0; mx.inputs[7].default_value = hexc(tint)
        nt.links.new(d.outputs["Color"], mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    else: nt.links.new(d.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(n.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"]); nt.links.new(r.outputs["Color"], b.inputs["Roughness"])
    SPEC[name] = {"size": size}; return m

def decal(name, file, rough=0.8, absolute=False, top=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    uv = nt.nodes.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; d = _img(nt, file if absolute else os.path.join(ASSETS, file), "sRGB")
    nt.links.new(uv.outputs[0], d.inputs["Vector"]); nt.links.new(d.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    SPEC[name] = {"size": None, "unit": "top" if top else True}; return m

def plain(name, col, rough=0.5, metal=0.0, emit=None, estr=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = hexc(emit); b.inputs["Emission Strength"].default_value = estr
    SPEC[name] = {"size": 1.0}; return m

def glass(name, alpha=0.1):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.85, 0.95, 0.95, 1); b.inputs["Roughness"].default_value = 0.03; b.inputs["Alpha"].default_value = alpha
    m.blend_method = "BLEND"; m.shadow_method = "NONE"; SPEC[name] = {"size": 1.0}; return m
MAT = {}
# ------------------------------------------------------------------------------------------------ geometry helpers
PARTS = []
def _finish(name, bm, mat, bevel=0.0, seg=2, smooth=True):
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.5, affect="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    me.materials.append(MAT[mat]); ob["mat"] = MAT[mat].name; PARTS.append(ob)
    for p in me.polygons: p.use_smooth = smooth
    return ob

def box(name, c, s, mat, bevel=0.0, roty=0.0, rotz=0.0, rotx=0.0):
    """an axis box: centre c, size s (three coords); roty turns it about the vertical, rotz about the depth axis (a tilted plate)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * s[0], v.co.y * s[2], v.co.z * s[1]))
    if roty: bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(roty, 3, "Z"))
    if rotz: bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(rotz, 3, "Y"))
    if rotx: bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(rotx, 3, "X"))   # a plate tilted about the three-x axis (an awning, a ramp)
    bmesh.ops.translate(bm, verts=bm.verts[:], vec=P(*c))
    return _finish(name, bm, mat, bevel)

def prism(name, pts, z0, z1, mat, bevel=0.0):
    """a polygon in the three x-y plane (pts = [(x, y), ...]) extruded from depth z0 to z1 (a gable end, a pediment)"""
    bm = bmesh.new(); f0 = [bm.verts.new(P(x, y, z0)) for x, y in pts]; f1 = [bm.verts.new(P(x, y, z1)) for x, y in pts]
    bm.faces.new(f0); bm.faces.new(f1[::-1])
    for i in range(len(pts)): bm.faces.new((f0[i], f0[(i + 1) % len(pts)], f1[(i + 1) % len(pts)], f1[i]))
    return _finish(name, bm, mat, bevel)

def seg(name, a, b, r0, r1, mat, n=14, caps=True, bevel=0.0):
    """a cone / cylinder between two points (three coords)"""
    pa, pb = P(*a), P(*b); d = pb - pa; L = d.length
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=n, radius1=r0, radius2=r1, depth=L)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized()); bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=q.to_matrix())
    bmesh.ops.translate(bm, verts=bm.verts[:], vec=(pa + pb) / 2)
    return _finish(name, bm, mat, bevel)

def ball(name, c, r, mat, sq=(1, 1, 1), n=16):
    n = max(n, 26)   # smooth loaves, rolls and fruit (the kitchen used 16 for small props)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(10, int(n * 0.8)), radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * sq[0], v.co.y * sq[2], v.co.z * sq[1]))
    bmesh.ops.translate(bm, verts=bm.verts[:], vec=P(*c)); return _finish(name, bm, mat)

def torus(name, c, R, r, mat, n=20, m=10, sq=1.0):
    bm = bmesh.new(); vs = []
    for i in range(n):
        row = []
        for j in range(m):
            a, b = 2 * math.pi * i / n, 2 * math.pi * j / m
            row.append(bm.verts.new(Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b) * sq))))
        vs.append(row)
    for i in range(n):
        for j in range(m): bm.faces.new((vs[i][j], vs[(i + 1) % n][j], vs[(i + 1) % n][(j + 1) % m], vs[i][(j + 1) % m]))
    bmesh.ops.translate(bm, verts=bm.verts[:], vec=P(*c)); return _finish(name, bm, mat)

def arc(name, pts, r, mat):
    for i in range(len(pts) - 1): seg(f"{name}{i}", pts[i], pts[i + 1], r, r, mat, 8)


def skymat(name, path, strength=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    uvn = nt.nodes.new("ShaderNodeUVMap"); uvn.uv_map = "UVMap"; sk = _img(nt, path, "sRGB"); nt.links.new(uvn.outputs[0], sk.inputs["Vector"]); nt.links.new(sk.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength; SPEC[name] = {"size": None, "unit": True}; MAT[name] = m
def aim(ob, target):
    ob.rotation_euler = (P(*target) - ob.location).to_track_quat("-Z", "Y").to_euler()

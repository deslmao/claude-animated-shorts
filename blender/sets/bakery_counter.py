# Episode 6 vignette "Corner Bakery Counter" (productions/weight-of-words): built with Episode 1's exact Blender-bake pipeline (derived from blender/sets/kitchen.py):
# our own geometry (bevelled wood counter, glass pastry display, brass balance scale, bread shelves), the same Poly Haven CC0 PBR textures (tinted per material), kitbashed
# hero props, a warm morning window and two pendant lamps. The INDIRECT light is baked once in Cycles into a lightmap, then the room is exported as glTF; three.js
# (engine4/bakery.ts) adds the live lights, shadows, ambient occlusion and atmosphere on top.
#   blender -b --factory-startup -P blender/sets/bakery_counter.py -- <out_dir> <stages> [lightmap_px=1024] [samples=128]
#   stages: build (always), preview (an Eevee look-dev image), bake (Cycles indirect lightmap), export (glb + exr)
# Coordinates in this file are THREE.js ones (x right, y up, z toward the camera); P() maps them into Blender's z-up.
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
OUT = args[0]; STAGES = set(args[1].split(",")); LM = int(args[2]) if len(args) > 2 else 1024; SAMPLES = int(args[3]) if len(args) > 3 else 128
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, "assets", "kitchen"); BAK = os.path.join(HERE, "assets", "bakery"); os.makedirs(OUT, exist_ok=True)
MAN = json.load(open(os.path.join(ASSETS, "manifest.json")))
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

def decal(name, file, rough=0.8, absolute=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    uv = nt.nodes.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; d = _img(nt, file if absolute else os.path.join(ASSETS, file), "sRGB")
    nt.links.new(uv.outputs[0], d.inputs["Vector"]); nt.links.new(d.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    SPEC[name] = {"size": None, "unit": True}; return m

def plain(name, col, rough=0.5, metal=0.0, emit=None, estr=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = hexc(emit); b.inputs["Emission Strength"].default_value = estr
    SPEC[name] = {"size": 1.0}; return m

def glass(name, alpha=0.1):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.85, 0.95, 0.95, 1); b.inputs["Roughness"].default_value = 0.03; b.inputs["Alpha"].default_value = alpha
    m.blend_method = "BLEND"; m.shadow_method = "NONE"; SPEC[name] = {"size": 1.0}; return m
MAT = {
    "floor": pbr("floor", "counter", 1.1, 1.0, "#e6d0ae"), "wall": pbr("wall", "wall", 1.6, 0.6, "#f2dcb0"), "tiles": pbr("tiles", "tiles", 0.9, 1.0, "#79b8ad"), "top": pbr("top", "counter", 0.8, 1.0, "#fff6e8"),
    "woodbase": pbr("woodbase", "floor", 0.9, 1.0, "#c88a4e"), "wood": pbr("wood", "wood", 0.9, 1.0, "#d99d5c"), "ceiling": pbr("ceiling", "ceiling", 1.6, 0.4, "#f1e0c0"),
    "menu": decal("menu", os.path.join(BAK, "menu.png"), 0.85, True), "opensign": decal("opensign", os.path.join(BAK, "open.png"), 0.6, True),
    "white": plain("white", "#f4efe6", 0.45), "trim": plain("trim", "#2f7f7a", 0.4), "brass": plain("brass", "#d1a94a", 0.22, 1.0), "steel": plain("steel", "#cfd4d8", 0.28, 1.0),
    "dark": plain("dark", "#1a1a1e", 0.6), "kick": plain("kick", "#2a2220", 0.7), "doorwood": plain("doorwood", "#8a5a34", 0.55), "sack": plain("sack", "#cfb38a", 0.95), "flour": plain("flour", "#f6f1e6", 0.9),
    "crust": plain("crust", "#c98338", 0.7), "crust2": plain("crust2", "#a8642a", 0.7), "rye": plain("rye", "#7a4a26", 0.75), "croissant": plain("croissant", "#dc9a40", 0.6), "icing": plain("icing", "#f3a6bd", 0.4),
    "choco": plain("choco", "#4a2a18", 0.45), "cake": plain("cake", "#f1d8a8", 0.7), "cherry": plain("cherry", "#c9181f", 0.2), "basket": plain("basket", "#b98a52", 0.9), "cup": plain("cup", "#f7f4ee", 0.2),
    "leaf": plain("leaf", "#4a8f3e", 0.7), "pot": plain("pot", "#b8644a", 0.8), "weight": plain("weight", "#b38a2e", 0.3, 1.0), "tag": plain("tag", "#fff8e8", 0.7), "stool": plain("stool", "#3b3b44", 0.6),
    "glass": glass("glass", 0.08),
    "lamp": plain("lampshade", "#f7e3c0", 0.6, 0.0, "#ffb866", 2.2), "bulb": plain("bulb", "#fff2d6", 0.4, 0.0, "#ffe2b0", 14.0), "cord": plain("cord", "#2a2a2a", 0.7),
}
# the dusk sky outside the window: an emissive gradient picture
sky = bpy.data.materials.new("sky"); sky.use_nodes = True; nt = sky.node_tree; b = nt.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (0, 0, 0, 1); uvn = nt.nodes.new("ShaderNodeUVMap"); uvn.uv_map = "UVMap"; sk = _img(nt, os.path.join(ASSETS, "../bakery/dawn.png"), "sRGB")
nt.links.new(uvn.outputs[0], sk.inputs["Vector"]); nt.links.new(sk.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1.0
SPEC["sky"] = {"size": None, "unit": True}; MAT["sky"] = sky
MAT["silhouette"] = plain("silhouette", "#3a3a4a", 0.9); MAT["winlit"] = plain("winlit", "#ffd9a0", 0.5, 0.0, "#ffc070", 3.0)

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

def box(name, c, s, mat, bevel=0.0, roty=0.0, rotz=0.0):
    """an axis box: centre c, size s (three coords); roty turns it about the vertical, rotz about the depth axis (a tilted plate)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * s[0], v.co.y * s[2], v.co.z * s[1]))
    if roty: bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(roty, 3, "Z"))
    if rotz: bmesh.ops.rotate(bm, verts=bm.verts[:], cent=(0, 0, 0), matrix=Matrix.Rotation(rotz, 3, "Y"))
    bmesh.ops.translate(bm, verts=bm.verts[:], vec=P(*c))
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

# ------------------------------------------------------------------------------------------------ the shop (a compact, camera-facing vignette: 3.8 x 5.2 m)
X0, X1, Z0, Z1, H, T = -1.9, 1.9, -2.4, 2.8, 2.8, 0.12
WX0, WX1, WY0, WY1 = -1.6, -0.2, 0.85, 2.3                         # the street window in the back wall (morning sun comes through it)
cz = (Z0 + Z1) / 2; wc = (WX0 + WX1) / 2
box("floor", (0, -0.05, cz), (X1 - X0 + 2 * T, 0.1, Z1 - Z0 + 2 * T), "floor")
box("ceiling", (0, H + 0.05, cz), (X1 - X0 + 2 * T, 0.1, Z1 - Z0 + 2 * T), "ceiling")
box("wallL", (X0 - T / 2, H / 2, cz), (T, H, Z1 - Z0 + 2 * T), "wall"); box("wallR", (X1 + T / 2, H / 2, cz), (T, H, Z1 - Z0 + 2 * T), "wall"); box("wallF", (0, H / 2, Z1 + T / 2), (X1 - X0, H, T), "wall")
bz = Z0 - T / 2
box("wallBl", ((X0 + WX0) / 2, H / 2, bz), (WX0 - X0, H, T), "wall"); box("wallBr", ((WX1 + X1) / 2, H / 2, bz), (X1 - WX1, H, T), "wall")
box("wallBlow", (wc, WY0 / 2, bz), (WX1 - WX0, WY0, T), "wall"); box("wallBhi", (wc, (WY1 + H) / 2, bz), (WX1 - WX0, H - WY1, T), "wall")
fw = 0.06
box("winTop", (wc, WY1 - fw / 2, Z0 + 0.03), (WX1 - WX0, fw, 0.09), "trim", 0.006); box("winBot", (wc, WY0 + fw / 2, Z0 + 0.03), (WX1 - WX0, fw, 0.09), "trim", 0.006)
box("winL", (WX0 + fw / 2, (WY0 + WY1) / 2, Z0 + 0.03), (fw, WY1 - WY0, 0.09), "trim", 0.006); box("winR", (WX1 - fw / 2, (WY0 + WY1) / 2, Z0 + 0.03), (fw, WY1 - WY0, 0.09), "trim", 0.006)
box("winMid", (wc, (WY0 + WY1) / 2, Z0 + 0.03), (0.035, WY1 - WY0, 0.06), "trim", 0.004); box("winCross", (wc, (WY0 + WY1) / 2 + 0.12, Z0 + 0.03), (WX1 - WX0, 0.035, 0.06), "trim", 0.004)
box("sill", (wc, WY0 + 0.012, Z0 + 0.1), (WX1 - WX0 + 0.16, 0.03, 0.24), "wood", 0.008)
box("skyplane", (wc, 1.7, Z0 - T - 1.6), (8.0, 4.5, 0.02), "sky")
for nm, c, s in (("skL", (X0 + 0.01, 0.06, cz), (0.02, 0.12, Z1 - Z0)), ("skR", (X1 - 0.01, 0.06, cz), (0.02, 0.12, Z1 - Z0)), ("skF", (0, 0.06, Z1 - 0.01), (X1 - X0, 0.12, 0.02)), ("skB", (0, 0.06, Z0 + 0.01), (X1 - X0, 0.12, 0.02))):
    box(nm, c, s, "trim", 0.003)
# teal tile wainscot with a wooden cap rail, left, right and the back wall (under the window and right of it)
box("tileL", (X0 + 0.006, 0.6, cz), (0.012, 1.0, Z1 - Z0), "tiles", 0.002); box("tileR", (X1 - 0.006, 0.6, cz), (0.012, 1.0, Z1 - Z0), "tiles", 0.002)
box("tileB1", ((X0 + WX0) / 2, 0.6, Z0 + 0.006), (WX0 - X0, 1.0, 0.012), "tiles", 0.002); box("tileB2", ((WX1 + X1) / 2, 0.6, Z0 + 0.006), (X1 - WX1, 1.0, 0.012), "tiles", 0.002)
box("capL", (X0 + 0.02, 1.12, cz), (0.04, 0.035, Z1 - Z0), "wood", 0.004); box("capR", (X1 - 0.02, 1.12, cz), (0.04, 0.035, Z1 - Z0), "wood", 0.004)
box("capB", (0, 1.12, Z0 + 0.02), (X1 - X0, 0.035, 0.04), "wood", 0.004)

# ------------------------------------------------------------------------------------------------ the counter: wood base, teal tile front, terrazzo top
CX0, CX1, CZc, CD = -1.45, 1.45, -0.85, 0.7
box("kick", ((CX0 + CX1) / 2, 0.05, CZc), (CX1 - CX0 - 0.06, 0.1, CD - 0.08), "kick")
box("base", ((CX0 + CX1) / 2, 0.525, CZc), (CX1 - CX0, 0.85, CD - 0.04), "woodbase", 0.008)
box("front", ((CX0 + CX1) / 2, 0.5, CZc + CD / 2 - 0.016), (CX1 - CX0 - 0.24, 0.6, 0.014), "tiles", 0.003)
box("top", ((CX0 + CX1) / 2, 0.975, CZc + 0.02), (CX1 - CX0 + 0.14, 0.05, CD + 0.12), "top", 0.01)
# the glass pastry display (left half of the counter): a brass frame, glass panes, a glass shelf, pastries
DX0, DX1, DZ0, DZ1, DY0, DY1 = -1.4, 0.15, CZc - 0.22, CZc + 0.3, 1.0, 1.5
box("dplate", ((DX0 + DX1) / 2, DY0 + 0.012, (DZ0 + DZ1) / 2), (DX1 - DX0, 0.024, DZ1 - DZ0), "white", 0.004)
box("dtopf", ((DX0 + DX1) / 2, DY1, (DZ0 + DZ1) / 2), (DX1 - DX0 + 0.02, 0.02, DZ1 - DZ0 + 0.02), "brass", 0.004)
for i, (x, z) in enumerate(((DX0, DZ0), (DX1, DZ0), (DX0, DZ1), (DX1, DZ1))): box(f"dpost{i}", (x, (DY0 + DY1) / 2, z), (0.022, DY1 - DY0, 0.022), "brass", 0.004)
box("gfront", ((DX0 + DX1) / 2, (DY0 + DY1) / 2, DZ1), (DX1 - DX0, DY1 - DY0 - 0.04, 0.006), "glass"); box("gtop", ((DX0 + DX1) / 2, DY1 - 0.012, (DZ0 + DZ1) / 2), (DX1 - DX0, 0.006, DZ1 - DZ0), "glass")
box("gleft", (DX0, (DY0 + DY1) / 2, (DZ0 + DZ1) / 2), (0.006, DY1 - DY0 - 0.04, DZ1 - DZ0), "glass"); box("gright", (DX1, (DY0 + DY1) / 2, (DZ0 + DZ1) / 2), (0.006, DY1 - DY0 - 0.04, DZ1 - DZ0), "glass")
box("gshelf", ((DX0 + DX1) / 2, 1.26, (DZ0 + DZ1) / 2), (DX1 - DX0 - 0.03, 0.008, DZ1 - DZ0 - 0.03), "glass", 0.001)
pz = (DZ0 + DZ1) / 2
for k in range(4):                                                  # croissants (a crescent: three squashed balls) on the lower tray
    x = DX0 + 0.18 + k * 0.2
    for dx, ry in ((-0.045, 0.45), (0.0, 0.0), (0.045, -0.45)): ball(f"cr{k}{int(dx*100)}", (x + dx, DY0 + 0.05, pz + abs(dx) * -0.6), 0.034, "croissant", (1.0, 0.8, 1.3), 10)
for k in range(3): torus(f"dn{k}", (DX0 + 0.25 + k * 0.22 + 0.05, 1.31, pz + 0.04), 0.045, 0.02, "icing" if k != 1 else "choco")   # donuts on the upper tray
for k in range(2):                                                  # little cakes with a cherry on the upper tray
    x = DX0 + 0.95 + k * 0.2
    seg(f"cake{k}", (x, 1.268, pz - 0.02), (x, 1.34, pz - 0.02), 0.06, 0.06, "cake", 18); seg(f"ice{k}", (x, 1.34, pz - 0.02), (x, 1.352, pz - 0.02), 0.062, 0.062, "icing", 18); ball(f"ch{k}", (x, 1.37, pz - 0.02), 0.014, "cherry", n=8)
for k in range(3): box(f"tag{k}", (DX0 + 0.3 + k * 0.45, 1.272, DZ1 - 0.04), (0.07, 0.003, 0.04), "tag")
# the brass balance scale (the hero prop): base, pillar, a beam tilting to the left pan, chains, two pans, brass weights, a roll of bread
SXc, SZc, SY = 0.78, CZc + 0.05, 1.0
seg("sbase", (SXc, SY, SZc), (SXc, SY + 0.03, SZc), 0.1, 0.09, "brass", 28); seg("spillar", (SXc, SY + 0.03, SZc), (SXc, SY + 0.46, SZc), 0.014, 0.01, "brass", 14); ball("sknob", (SXc, SY + 0.48, SZc), 0.024, "brass", n=14)
L = 0.3; A = math.radians(7); lx, ly = SXc - L * math.cos(A), SY + 0.44 - L * math.sin(A); rx, ry_ = SXc + L * math.cos(A), SY + 0.44 + L * math.sin(A)
seg("sbeam", (lx, ly, SZc), (rx, ry_, SZc), 0.009, 0.009, "brass", 10); ball("sl", (lx, ly, SZc), 0.014, "brass", n=10); ball("sr", (rx, ry_, SZc), 0.014, "brass", n=10)
for nm, ex, ey in (("pl", lx, ly), ("pr", rx, ry_)):
    py = ey - 0.26
    seg(nm + "dish", (ex, py, SZc), (ex, py + 0.014, SZc), 0.11, 0.115, "brass", 28)
    for k in range(3):
        a = k * 2.094 + 0.5; seg(f"{nm}ch{k}", (ex, ey - 0.005, SZc), (ex + 0.1 * math.cos(a), py + 0.012, SZc + 0.1 * math.sin(a)), 0.003, 0.003, "brass", 6)
for k, dx in enumerate((-0.03, 0.03, 0.0)): seg(f"wt{k}", (lx + dx, ly - 0.245 + 0.0 + (0.026 if k == 2 else 0.0), SZc + (0.03 if k < 2 else -0.03)), (lx + dx, ly - 0.21 + (0.026 if k == 2 else 0.0), SZc + (0.03 if k < 2 else -0.03)), 0.022, 0.018, "weight", 14)
ball("roll", (rx, ry_ - 0.215, SZc), 0.05, "crust", (1.2, 0.75, 1.0), 14); ball("roll2", (rx + 0.0, ry_ - 0.205, SZc + 0.0), 0.012, "crust2", (1, 1, 1), 6)
# the cash register and a bread basket with baguettes on the right of the counter
box("reg", (1.22, 1.075, CZc - 0.08), (0.34, 0.2, 0.3), "dark", 0.02); box("regtop", (1.22, 1.2, CZc - 0.12), (0.3, 0.06, 0.2), "brass", 0.015, rotz=0.0)
for k in range(5): box(f"regkey{k}", (1.12 + k * 0.05, 1.19, CZc + 0.02), (0.035, 0.012, 0.035), "white", 0.004)
seg("basket", (1.2, 1.0, CZc + 0.2), (1.2, 1.1, CZc + 0.2), 0.12, 0.15, "basket", 24, True)
for k in range(3): seg(f"bag{k}", (1.14 + k * 0.06, 1.1, CZc + 0.2), (1.2 + k * 0.06 - 0.02, 1.4, CZc + 0.17 + k * 0.02), 0.03, 0.025, "crust", 10)

# ------------------------------------------------------------------------------------------------ behind the counter: bread shelves, the chalkboard menu, pendant lamps, a hanging OPEN sign
SH0, SH1 = 0.15, 1.8
for x in (SH0, SH1): box(f"upr{int(x*100)}", (x, 0.95, Z0 + 0.15), (0.05, 1.9, 0.28), "wood", 0.006)
for k, y in enumerate((0.95, 1.38, 1.8)):
    box(f"shelf{k}", ((SH0 + SH1) / 2, y, Z0 + 0.15), (SH1 - SH0 + 0.05, 0.04, 0.3), "wood", 0.006)
    for j in range(4):
        x = SH0 + 0.25 + j * 0.4; m = ("crust", "crust2", "rye", "crust")[(j + k) % 4]
        if (j + k) % 3 == 0: seg(f"bk{k}{j}", (x, y + 0.02, Z0 + 0.15), (x, y + 0.1, Z0 + 0.15), 0.12, 0.13, "basket", 20, True); ball(f"bb{k}{j}", (x, y + 0.14, Z0 + 0.15), 0.09, m, (1.25, 0.8, 0.9), 14)
        else: ball(f"lf{k}{j}", (x, y + 0.095, Z0 + 0.15), 0.1, m, (1.6, 0.9, 1.0), 16); ball(f"lg{k}{j}", (x + 0.18, y + 0.075, Z0 + 0.15), 0.08, m, (1.3, 0.9, 1.0), 14)
box("menu", ((SH0 + SH1) / 2, 2.3, Z0 + 0.012), (1.1, 0.86, 0.02), "menu", 0.003); box("menuframe", ((SH0 + SH1) / 2, 2.3, Z0 + 0.008), (1.18, 0.94, 0.016), "wood", 0.006)
for nm, px in (("A", -0.7), ("B", 0.75)):
    LPy = 2.05
    seg("cord" + nm, (px, LPy + 0.2, CZc), (px, H, CZc), 0.004, 0.004, "cord", 6); seg("shade" + nm, (px, LPy - 0.1, CZc), (px, LPy + 0.12, CZc), 0.2, 0.055, "lamp", 28); ball("bulb" + nm, (px, LPy - 0.11, CZc), 0.045, "bulb", (1, 1, 1), 14)
box("opensign", (-0.9, 2.5, Z0 + 0.45), (0.5, 0.25, 0.02), "opensign", 0.004); seg("signc1", (-1.1, 2.62, Z0 + 0.45), (-1.1, H, Z0 + 0.45), 0.003, 0.003, "cord", 6); seg("signc2", (-0.7, 2.62, Z0 + 0.45), (-0.7, H, Z0 + 0.45), 0.003, 0.003, "cord", 6)

# ------------------------------------------------------------------------------------------------ the customer side: a bistro table, two stools, flour sacks, the shop door, a plant
BTx, BTz = -1.2, 0.55
seg("bt_top", (BTx, 0.72, BTz), (BTx, 0.75, BTz), 0.34, 0.34, "wood", 32); seg("bt_post", (BTx, 0.05, BTz), (BTx, 0.72, BTz), 0.025, 0.025, "dark", 10); seg("bt_base", (BTx, 0.0, BTz), (BTx, 0.03, BTz), 0.18, 0.16, "dark", 24)
for k, (dx, dz) in enumerate(((-0.45, 0.1), (0.1, 0.5))): seg(f"stool{k}", (BTx + dx, 0.0, BTz + dz), (BTx + dx, 0.45, BTz + dz), 0.16, 0.18, "stool", 22); seg(f"stoolt{k}", (BTx + dx, 0.45, BTz + dz), (BTx + dx, 0.475, BTz + dz), 0.18, 0.18, "wood", 22)
seg("cup", (BTx - 0.08, 0.755, BTz - 0.04), (BTx - 0.08, 0.83, BTz - 0.04), 0.04, 0.045, "cup", 20); seg("saucer", (BTx - 0.08, 0.75, BTz - 0.04), (BTx - 0.08, 0.76, BTz - 0.04), 0.08, 0.08, "cup", 22)
for nm, dx, dz in (("p1", 0.1, 0.04), ("p2", 0.1, 0.04)): pass
seg("plate", (BTx + 0.1, 0.752, BTz + 0.06), (BTx + 0.1, 0.762, BTz + 0.06), 0.09, 0.09, "cup", 22)
for k, (x, y, z) in enumerate(((1.45, 0.2, 2.2), (1.45, 0.2, 2.62), (1.45, 0.58, 2.4))): box(f"sack{k}", (x, y, z), (0.5, 0.4 if y < 0.5 else 0.36, 0.34), "sack", 0.06)
ball("flourpile", (1.45, 0.82, 2.4), 0.08, "flour", (1.4, 0.4, 1.0), 12)
DZ0d, DZ1d = 0.9, 1.8
box("doorframe", (X1 - 0.03, 1.1, (DZ0d + DZ1d) / 2), (0.06, 2.2, DZ1d - DZ0d + 0.12), "trim", 0.004); box("door", (X1 - 0.045, 1.07, (DZ0d + DZ1d) / 2), (0.04, 2.1, DZ1d - DZ0d - 0.02), "doorwood", 0.004)
box("doorglass", (X1 - 0.07, 1.5, (DZ0d + DZ1d) / 2), (0.01, 0.7, 0.5), "glass"); seg("handle", (X1 - 0.08, 1.05, DZ0d + 0.1), (X1 - 0.13, 1.05, DZ0d + 0.1), 0.016, 0.014, "brass", 12)
seg("pot", (-1.7, 0.0, 2.5), (-1.7, 0.4, 2.5), 0.16, 0.2, "pot", 20)
for k in range(7): ball(f"lf{k}", (-1.7 + math.cos(k * 0.9) * 0.1, 0.62 + (k % 3) * 0.12, 2.5 + math.sin(k * 0.9) * 0.1), 0.11, "leaf", (1, 1.6, 1), 10)

# ------------------------------------------------------------------------------------------------ join, UVs, lightmap UVs, smoothing
def uv0(ob):
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap"); sp = SPEC[ob["mat"]]; size = sp["size"]
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs((n.x, n.y, n.z)[i]))                  # Blender axis of the face normal
        for lp in f.loops:
            v = lp.vert.co; x, y, z = v.x, v.z, -v.y                                              # back to three coords
            if sp.get("unit"):   # decals / the sky: 0..1 across the front face
                bb = [ob.bound_box[i] for i in range(8)]; bx0 = min(b[0] for b in bb); bx1 = max(b[0] for b in bb); bz0 = min(b[2] for b in bb); bz1 = max(b[2] for b in bb)
                u, w = (v.x - bx0) / max(bx1 - bx0, 1e-6), (v.z - bz0) / max(bz1 - bz0, 1e-6)
            elif ax == 2: u, w = x / size, z / size          # a horizontal face (Blender z = three y): (x, z)
            elif ax == 0: u, w = z / size, y / size          # a face looking along x
            else: u, w = x / size, y / size                  # a face looking along z
            lp[layer].uv = (u, w)
    bm.to_mesh(me); bm.free()
for ob in PARTS: uv0(ob)
bpy.ops.object.select_all(action="DESELECT")
for ob in PARTS: ob.select_set(True)
bpy.context.view_layer.objects.active = PARTS[0]; bpy.ops.object.join()
kit = bpy.context.view_layer.objects.active; kit.name = "bakery_counter"; me = kit.data
me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(38)
# a second UV map for the lightmap (a unique, non-overlapping atlas)
lm_uv = me.uv_layers.new(name="Lightmap"); me.uv_layers.active = lm_uv
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0035, area_weight=0.6, correct_aspect=True, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.0035, rotate=True); bpy.ops.object.mode_set(mode="OBJECT")
me.uv_layers.active = me.uv_layers["UVMap"]
print("BAKERY", len(me.vertices), "verts", len(me.polygons), "faces", len(me.materials), "materials")

# ------------------------------------------------------------------------------------------------ lights (the bake's twins of the live three.js lights)
def light(nm, kind, loc, col, watts, **kw):
    l = bpy.data.lights.new(nm, kind); l.color = col; l.energy = watts
    for k, v in kw.items(): setattr(l, k, v)
    o = bpy.data.objects.new(nm, l); sc.collection.objects.link(o); o.location = P(*loc); return o
win = light("window", "AREA", (wc, 1.6, Z0 + 0.25), (1.0, 0.84, 0.58), 700.0, shape="RECTANGLE", size=1.3, size_y=1.3)
win.rotation_euler = (math.radians(-90 + 16), 0, 0)                                        # into the shop (+three z), slightly downward
lampA = light("lampA", "SPOT", (-0.7, 1.93, CZc), (1.0, 0.72, 0.42), 150.0, spot_size=math.radians(150), spot_blend=0.85, shadow_soft_size=0.05)
lampB = light("lampB", "SPOT", (0.75, 1.93, CZc), (1.0, 0.72, 0.42), 150.0, spot_size=math.radians(150), spot_blend=0.85, shadow_soft_size=0.05)

# ------------------------------------------------------------------------------------------------ a look-dev camera
def camera(nm, pos, look, lens):
    cd = bpy.data.cameras.new(nm); cd.lens = lens; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24
    co = bpy.data.objects.new(nm, cd); sc.collection.objects.link(co); co.location = P(*pos)
    co.rotation_euler = (P(*look) - P(*pos)).to_track_quat("-Z", "Y").to_euler(); return co
cam = camera("cam", (1.0, 1.3, 2.2), (-0.1, 1.15, -1.0), 22)
sc.camera = cam

# ------------------------------------------------------------------------------------------------ stages
if "preview" in STAGES:
    sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = 540, 960
    ee = sc.eevee; ee.taa_render_samples = 24; ee.use_gtao = True; ee.use_soft_shadows = True; ee.use_ssr = True; ee.use_bloom = True
    sc.view_settings.view_transform = "Filmic"; sc.view_settings.exposure = 0.0
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.03, 0.04, 0.08, 1)
    sc.render.filepath = os.path.join(OUT, "preview.png"); bpy.ops.render.render(write_still=True); print("PREVIEW", sc.render.filepath)

def bake():
    import numpy as np
    sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = SAMPLES; cy.use_denoising = False; cy.max_bounces = 6; cy.sample_clamp_indirect = 4.0
    w = bpy.data.worlds.new("bakeworld"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    img = bpy.data.images.new("bakery_counter_lm", LM, LM, alpha=False, float_buffer=True); img.colorspace_settings.name = "Non-Color"
    for m in me.materials:                                                                        # the bake target node, active in every material
        n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = img; m.node_tree.nodes.active = n
    me.uv_layers.active = me.uv_layers["Lightmap"]
    bpy.ops.object.select_all(action="DESELECT"); kit.select_set(True); bpy.context.view_layer.objects.active = kit
    b = sc.render.bake; b.use_pass_direct = False; b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 6; b.margin_type = "EXTEND"; b.use_clear = True
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"INDIRECT"}, margin=6, margin_type="EXTEND", use_clear=True)
    px = np.array(img.pixels[:], dtype=np.float32).reshape(LM, LM, 4)[:, :, :3]
    mask = (px.sum(-1) > 1e-7).astype(np.float32)
    def blur(a, s=1.6):                                                                         # a mask-aware gaussian: smooths the bake's noise without bleeding in the empty atlas
        r = int(s * 3); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
        def b1(x, ax):
            pad = [(0, 0)] * x.ndim; pad[ax] = (r, r); xp = np.pad(x, pad, mode="edge"); out = np.zeros_like(x)
            for i, kv in enumerate(k): out += kv * np.take(xp, np.arange(i, i + x.shape[ax]), axis=ax)
            return out
        return b1(b1(a, 0), 1)
    num = blur(px * mask[..., None]); den = blur(mask)[..., None]; sm = np.where(den > 1e-4, num / np.maximum(den, 1e-4), 0)
    out = np.where(mask[..., None] > 0, sm, px)
    rgba = np.concatenate([out, np.ones((LM, LM, 1), np.float32)], -1)
    img.pixels = rgba.flatten().tolist(); img.update()
    print("LIGHTMAP mean", float(out[mask > 0].mean()), "max", float(out.max()), "coverage", float(mask.mean()))
    img.filepath_raw = os.path.join(OUT, "bakery_counter_lm.exr"); img.file_format = "OPEN_EXR"; sc.render.image_settings.file_format = "OPEN_EXR"; sc.render.image_settings.color_depth = "16"; sc.render.image_settings.exr_codec = "ZIP"
    img.save_render(os.path.join(OUT, "bakery_counter_lm.exr"), scene=sc); print("BAKED", os.path.join(OUT, "bakery_counter_lm.exr"))
    for m in me.materials:                                                                        # remove the target nodes again before the export
        for n in [n for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image == img]: m.node_tree.nodes.remove(n)

def export():
    # the glTF exporter only writes a second UV set that a material's texture uses: route a 1x1 white "occlusion" texture through
    # the Lightmap UVs (three.js reads TEXCOORD_1 as uv1 and the engine assigns the real lightmap; the occlusion map is dropped)
    ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree"); ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    white = bpy.data.images.new("lm_dummy", 4, 4); white.pixels = [1.0] * 64; white.pack()
    for m in me.materials:
        nt = m.node_tree; g = nt.nodes.new("ShaderNodeGroup"); g.node_tree = ng
        u = nt.nodes.new("ShaderNodeUVMap"); u.uv_map = "Lightmap"; t = nt.nodes.new("ShaderNodeTexImage"); t.image = white
        nt.links.new(u.outputs[0], t.inputs["Vector"]); nt.links.new(t.outputs["Color"], g.inputs["Occlusion"])
    bpy.ops.object.select_all(action="DESELECT"); kit.select_set(True); bpy.context.view_layer.objects.active = kit
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "bakery_counter.glb"), export_format="GLB", use_selection=True, export_image_format="JPEG", export_jpeg_quality=86,
                              export_texcoords=True, export_normals=True, export_materials="EXPORT", export_cameras=False, export_lights=False, export_apply=True, export_yup=True)
    print("EXPORTED", os.path.join(OUT, "bakery_counter.glb"), os.path.getsize(os.path.join(OUT, "bakery_counter.glb")) // 1024, "KB")

if "bake" in STAGES: bake()
if "export" in STAGES: export()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "bakery_counter.blend"))
print("DONE")

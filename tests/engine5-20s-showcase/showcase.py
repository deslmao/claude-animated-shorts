"""Engine 5.0 20-second showcase (600 frames, 480x854, 30 fps): Leo, the pocket watch, the wand, X-ray floor, macro gears, detonation. 10 shots, every one with continuous 3D
camera motion + Noise handheld. Run via run.sh, or:  blender -b --python showcase.py -- [--still 30,90] [--frames a-b] [--out DIR] [samples=16]"""
import sys, os, math, random, bpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "..", "blender", "engine5"))
import importlib, e5, e5_leo; importlib.reload(e5); importlib.reload(e5_leo)
from e5 import mat, key
from e5_leo import prim, empty, make_leo, arm, brows, mouth_shape, eyes_wide, head, impact_pop
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d=None): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out", os.path.join(HERE, "out")); os.makedirs(OUT, exist_ok=True)
SP = dict(x.split("=") for x in argv if "=" in x)
FR, FPS = 600, 30; LX = -0.15                                   # Leo's x after his sidestep

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = e5.setup_scene(480, 854, FPS, FR, samples=int(SP.get("samples", 16)))
ee = sc.eevee
if not e5.NEXT:                                                # FAST: no oversized shadow maps, half-res SSR, no EEVEE bloom (the compositor Glare does the glow)
    ee.use_bloom = False; ee.shadow_cube_size, ee.shadow_cascade_size = "512", "2048"; ee.use_ssr_halfres = True; ee.ssr_quality = 0.5; ee.use_gtao = True; ee.gtao_distance = 0.4
    ee.use_soft_shadows = True; ee.use_shadow_high_bitdepth = False
if SP.get("ssr") == "0": ee.use_ssr = False
if SP.get("gtao") == "0": ee.use_gtao = False
if SP.get("soft") == "0": ee.use_soft_shadows = False
if SP.get("casc"): ee.shadow_cascade_size = SP["casc"]
if SP.get("glare") != "0": e5.add_glare(sc, threshold=0.9, size=8, mix=-0.35, quality="MEDIUM")
sc.view_settings.exposure = 0.0

# ---- world: a dim purple-blue gradient so shadows are never pitch black and metals/floor have something to reflect --------------------------------------
wd = sc.world; nt = wd.node_tree; bg = nt.nodes["Background"]
tc, sp, cr = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].position, cr.color_ramp.elements[0].color = 0.35, (0.05, 0.045, 0.12, 1); cr.color_ramp.elements[1].position, cr.color_ramp.elements[1].color = 0.85, (0.28, 0.2, 0.42, 1)
nt.links.new(tc.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 1.0

def emit(name, color, strength, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    em, out = t.nodes.new("ShaderNodeEmission"), t.nodes.new("ShaderNodeOutputMaterial"); em.inputs["Color"].default_value = (*color, 1); em.inputs["Strength"].default_value = strength
    if alpha < 1:
        tr, mx = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = alpha
        t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(em.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0]); m.blend_method = "BLEND"; m.shadow_method = "NONE"
    else: t.links.new(em.outputs[0], out.inputs[0])
    return m
def estr(m): return m.node_tree.nodes["Emission"].inputs["Strength"]
def key_val(sock, frame, v, back=None):
    sock.default_value = v; sock.keyframe_insert("default_value", frame=frame)
GOLD, CYAN = (1.0, 0.62, 0.12), (0.1, 0.85, 1.0)

# ---- the arena: tile floor (X-ray capable), circuit below, back wall, columns ----------------------------------------------------------------------------------
import bmesh
def tile_mesh():
    bm = bmesh.new()
    for i in range(-8, 8):
        for j in range(-6, 8):
            r = bmesh.ops.create_cube(bm, size=1.0); vs = r["verts"]
            for v in vs: v.co.x = v.co.x * 0.96 + i + 0.5; v.co.y = v.co.y * 0.96 + j + 0.5; v.co.z = v.co.z * 0.2 - 0.1
    me = bpy.data.meshes.new("tiles"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("floor", me); sc.collection.objects.link(o); return o
fl = tile_mesh(); tm = bpy.data.materials.new("tile"); tm.use_nodes = True; tn = tm.node_tree; bs = tn.nodes["Principled BSDF"]
ck, geo, wf, xr = tn.nodes.new("ShaderNodeTexChecker"), tn.nodes.new("ShaderNodeNewGeometry"), tn.nodes.new("ShaderNodeWireframe"), tn.nodes.new("ShaderNodeValue")
xr.name = "xray"; wf.inputs["Size"].default_value = 0.025; wf.use_pixel_size = False
ck.inputs["Scale"].default_value = 0.5; ck.inputs["Color1"].default_value = (0.07, 0.06, 0.11, 1); ck.inputs["Color2"].default_value = (0.1, 0.085, 0.16, 1)
tco = tn.nodes.new("ShaderNodeTexCoord"); tn.links.new(tco.outputs["Object"], ck.inputs["Vector"]); tn.links.new(ck.outputs["Color"], bs.inputs["Base Color"])
bs.inputs["Roughness"].default_value = 0.3; bs.inputs["Specular IOR Level"].default_value = 0.7
mth = tn.nodes.new("ShaderNodeMath"); mth.operation = "MULTIPLY"; tn.links.new(xr.outputs[0], mth.inputs[0]); mth.inputs[1].default_value = 0.9           # alpha loss = xray * 0.9 (edges stay solid)
inv = tn.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0; tn.links.new(mth.outputs[0], inv.inputs[1])
a2 = tn.nodes.new("ShaderNodeMath"); a2.operation = "MAXIMUM"; tn.links.new(inv.outputs[0], a2.inputs[0]); tn.links.new(wf.outputs[0], a2.inputs[1]); tn.links.new(a2.outputs[0], bs.inputs["Alpha"])
em3 = tn.nodes.new("ShaderNodeMath"); em3.operation = "MULTIPLY"; tn.links.new(wf.outputs[0], em3.inputs[0]); tn.links.new(xr.outputs[0], em3.inputs[1])
em4 = tn.nodes.new("ShaderNodeMath"); em4.operation = "MULTIPLY"; em4.inputs[1].default_value = 6.0; tn.links.new(em3.outputs[0], em4.inputs[0])
bs.inputs["Emission Color"].default_value = (*CYAN, 1); tn.links.new(em4.outputs[0], bs.inputs["Emission Strength"])
tm.blend_method, tm.shadow_method, tm.show_transparent_back = "BLEND", "HASHED", False; fl.data.materials.append(tm)
XR = xr.outputs[0]
for f, v in ((1, 0.0), (181, 0.0), (194, 1.0), (237, 1.0), (246, 0.0), (418, 0.0), (426, 1.0), (472, 1.0), (482, 0.0)): key_val(XR, f, v)       # X-ray in shots 4 and 8 only
# circuit under the stone: cells' edges glow cyan, pulsing
cp = prim("cube", "circuit", emit("circuit", CYAN, 1.0), (0, 0, -0.5), (16, 16, 0.02))
cm = cp.data.materials[0]; ct = cm.node_tree; ct.nodes.clear()
vo_, tc2, ramp, emn, outn = ct.nodes.new("ShaderNodeTexVoronoi"), ct.nodes.new("ShaderNodeTexCoord"), ct.nodes.new("ShaderNodeValToRGB"), ct.nodes.new("ShaderNodeEmission"), ct.nodes.new("ShaderNodeOutputMaterial")
vo_.feature = "DISTANCE_TO_EDGE"; vo_.inputs["Scale"].default_value = 1.6; ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.0, 0.06
ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*CYAN, 1), (0.0, 0.01, 0.02, 1)
ct.links.new(tc2.outputs["Object"], vo_.inputs["Vector"]); ct.links.new(vo_.outputs["Distance"], ramp.inputs["Fac"]); ct.links.new(ramp.outputs["Color"], emn.inputs["Color"]); ct.links.new(emn.outputs[0], outn.inputs[0])
d = emn.inputs["Strength"].driver_add("default_value").driver; d.type = "SCRIPTED"; d.expression = "2.2+1.4*sin(frame*0.33)"
rings = []
for i in range(20):                                                                           # 20 ring lights that ignite in sequence in shot 8
    m = emit(f"ring{i}", CYAN, 0.0); R = 0.45 + 0.17 * i; rg = prim("torus", f"ring{i}", m, (0, 0.3, -0.42), (1, 1, 1), None, 0.0, R=R, r=0.03, seg=48, mseg=6); rings.append((rg, m))
    t0 = 421 + 2 * i
    for f, v in ((1, 0.0), (t0 - 1, 0.0), (t0 + 3, 16.0), (t0 + 14, 7.0), (472, 5.0), (486, 0.0)): key_val(estr(m), f, v)
    e5.overshoot(m.node_tree); 
bpy.ops.mesh.primitive_plane_add(size=1); wl = bpy.context.active_object; wl.name = "wall"; wl.location = (0, 8, 3); wl.rotation_euler = (math.radians(90), 0, 0); wl.scale = (30, 8, 1)
wl.data.materials.append(mat("wall", (0.16, 0.12, 0.26), 0.85))
STONE, STONEL = mat("stone", (0.2, 0.17, 0.3), 0.7), mat("stoneL", (0.27, 0.23, 0.4), 0.65)
for x, y in ((-4.5, 5.5), (4.5, 5.5), (-6.5, 1.0), (6.5, 1.0), (-6.5, -3.5), (6.5, -3.5)):
    prim("cylinder", "column", STONE, (x, y, 2.5), (1, 1, 1), None, 0.0, r=0.4, d=5.0); prim("cube", "colcap", STONEL, (x, y, 5.1), (1.1, 1.1, 0.3), None, 0.0); prim("cube", "colbase", STONEL, (x, y, 0.2), (1.1, 1.1, 0.4), None, 0.0)
def arch(x, y, w=3.4, h=3.6):                                                 # low-poly stone arch: two piers + a ring of wedge blocks
    for sx in (-1, 1): prim("cube", "pier", STONE, (x + sx * w / 2, y, h / 2), (0.55, 0.6, h), None, 0.0)
    for k in range(9):
        a = math.pi * k / 8; b = prim("cube", "wedge", STONEL, (x + math.cos(a) * w / 2, y, h + math.sin(a) * w / 2), (0.55, 0.6, 0.5), None, 0.0); b.rotation_euler = (0, -(a + math.pi / 2), 0)
    prim("cube", "keystone", STONEL, (x, y, h + w / 2 + 0.1), (0.5, 0.7, 0.6), None, 0.0)
for x in (-5.6, 0.0, 5.6): arch(x, 7.3)
flame_m = emit("flame", (1.0, 0.5, 0.12), 6.0); bracket = mat("iron", (0.08, 0.07, 0.09), 0.5, 0.6)
for k, (x, y, z) in enumerate(((-2.9, 7.1, 2.3), (2.9, 7.1, 2.3), (-6.3, 5.2, 2.6), (6.3, 5.2, 2.6), (-7.0, 0.6, 2.4), (7.0, 0.6, 2.4))):      # wall torches with live flames + a small warm light each
    prim("cylinder", "torch", bracket, (x, y, z - 0.25), (1, 1, 1), None, 0.0, r=0.05, d=0.6); fl_ = prim("sphere", "flame", flame_m, (x, y, z + 0.12), (0.9, 0.9, 1.7), None, 0.0, r=0.12, seg=10, ring=6)
    dz = fl_.driver_add("scale", 2).driver; dz.type = "SCRIPTED"; dz.expression = f"1.7+0.35*sin(frame*0.9+{k})"
    tl = bpy.data.lights.new(f"torchl{k}", "POINT"); tl.color, tl.energy, tl.use_shadow, tl.use_custom_distance, tl.cutoff_distance = (1.0, 0.55, 0.2), 70, False, True, 6.0
    to = bpy.data.objects.new(f"torchl{k}", tl); to.location = (x, y - 0.3, z + 0.2); sc.collection.objects.link(to)
bm_ = [mat("banner_teal", (0.05, 0.28, 0.34), 0.8, emit=(0.05, 0.5, 0.6), emit_strength=0.5), mat("banner_gold", (0.5, 0.35, 0.08), 0.8, emit=(0.6, 0.4, 0.08), emit_strength=0.4)]
for k, x in enumerate((-4.0, -1.5, 1.5, 4.0)):
    prim("cube", "banner", bm_[k % 2], (x, 7.85, 3.7), (0.9, 0.05, 2.6), None, 0.0); prim("cube", "bannerstripe", bm_[(k + 1) % 2], (x, 7.8, 3.7), (0.12, 0.05, 2.6), None, 0.0)

# ---- lights: warm key sun (soft penumbra), cool rim, soft fill; everything else is shadow-less, local fill/FX ----------------------------------------------------------
def light(kind, name, loc, color, energy, parent=None, cutoff=None, **kw):
    ld = bpy.data.lights.new(name, kind); ld.color, ld.energy = color, energy
    if kind != "SUN": ld.use_shadow = False
    if cutoff: ld.use_custom_distance, ld.cutoff_distance = True, cutoff
    for k, v in kw.items(): setattr(ld, k, v)
    o = bpy.data.objects.new(name, ld); o.location = loc; sc.collection.objects.link(o)
    if parent: o.parent = parent
    return o
keyo = light("SUN", "key", (-3, -5, 4.2), (1.0, 0.82, 0.62), 3.0, angle=math.radians(5)); keyo.data.shadow_buffer_bias = 1.2; e5.aim(keyo, (0, 0, 0.8))
rimo = light("SPOT", "rim", (2.8, 2.6, 3.0), (0.5, 0.8, 1.0), 900, spot_size=math.radians(85), spot_blend=1.0, shadow_soft_size=0.4); e5.aim(rimo, (-0.15, 0, 1.0))
fillo = light("AREA", "fill", (-2.6, -3.6, 1.6), (0.55, 0.5, 0.95), 45, size=4.0, size_y=3.0); e5.aim(fillo, (-0.15, 0, 0.8))
fire = light("POINT", "firelight", (1.8, -1.4, 1.3), (1.0, 0.55, 0.18), 220, cutoff=8, shadow_soft_size=0.5)
for f, v in ((1, 260), (50, 260), (62, 90), (120, 90), (180, 40), (240, 0), (601, 0)): fire.data.energy = v; fire.data.keyframe_insert("energy", frame=f)
fm = fire.data.animation_data.action.fcurves[0].modifiers.new("NOISE"); fm.scale, fm.strength, fm.depth = 5.0, 40.0, 1            # flicker
pit = light("POINT", "pit", (0, 0.2, -0.3), CYAN, 0, cutoff=9, shadow_soft_size=0.6)
for f, v in ((1, 0), (190, 0), (200, 500), (238, 420), (246, 0), (418, 0), (424, 1500), (478, 1100), (482, 0), (601, 0)): pit.data.energy = v; pit.data.keyframe_insert("energy", frame=f)

# ---- Leo ----------------------------------------------------------------------------------------------------------------------------------------------------------
L = make_leo(outline=float(SP.get("outline", 0.012))); L.root.location = (0.3, 0, 0)
L.root.rotation_euler = (0, 0, 0)
# watch (skeleton pocket watch: gears visible through the glass), built at 1:1 (diameter 8 cm)
def gear(name, n, r_in, r_out, thick, loc, m, parent):
    vs, fs = [], []; da = 2 * math.pi / n
    for k in range(n):
        for a, r in ((0.0, r_in), (0.18, r_out), (0.5, r_out), (0.68, r_in)): vs.append((math.cos((k + a) * da) * r, math.sin((k + a) * da) * r, 0.0))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [list(range(len(vs)))]); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.location = loc; o.parent = parent
    sd = o.modifiers.new("s", "SOLIDIFY"); sd.thickness = thick; sd.offset = 0; o.data.materials.append(m)
    hole = prim("cylinder", name + "hub", mat("hub", (0.3, 0.2, 0.05), 0.4, 0.9), (0, 0, 0), (1, 1, 1), o, 0.0, r=r_in * 0.3, d=thick * 1.6)
    return o
brass, brassd = mat("brass", (0.9, 0.62, 0.2), 0.28, 0.95), mat("brassd", (0.55, 0.35, 0.1), 0.35, 0.9)
W = empty("watch"); W.rotation_euler = (math.radians(90), 0, 0)
prim("cylinder", "case", brass, (0, 0, -0.008), (1, 1, 1), W, 0.003, r=0.042, d=0.016, seg=40)
prim("cylinder", "plate", brassd, (0, 0, -0.005), (1, 1, 1), W, 0.0, r=0.034, d=0.002, seg=40)
dial = prim("torus", "dialring", mat("dial", (0.95, 0.92, 0.82), 0.5), (0, 0, 0.002), (1, 1, 1), W, 0.0, R=0.031, r=0.0045, seg=40, mseg=6)
for k in range(12): prim("cube", "tick", mat("tickm", (0.05, 0.05, 0.08), 0.5), (math.sin(k * math.pi / 6) * 0.027, math.cos(k * math.pi / 6) * 0.027, 0.004), (0.0016, 0.0042, 0.001) if k % 3 == 0 else (0.0009, 0.0028, 0.001), W).rotation_euler = (0, 0, -k * math.pi / 6)
g1, g2, g3 = gear("g1", 14, 0.014, 0.0175, 0.003, (-0.009, 0.004, -0.001), brass, W), gear("g2", 10, 0.0095, 0.0125, 0.003, (0.0125, -0.006, 0.0), brassd, W), gear("g3", 8, 0.0065, 0.009, 0.0025, (0.003, -0.0145, -0.0015), brass, W)
for g, k in ((g1, 0.06), (g2, -0.0857), (g3, 0.1075)): dr = g.driver_add("rotation_euler", 2).driver; dr.type = "SCRIPTED"; dr.expression = f"frame*{k}"
hpiv, mpiv = empty("hourpiv", (0, 0, 0.0075), W), empty("minpiv", (0, 0, 0.0095), W)
prim("cube", "hourhand", mat("handm", (0.05, 0.1, 0.35), 0.4), (0, 0.011, 0), (0.0022, 0.022, 0.0008), hpiv, 0.0); prim("cube", "minhand", mat("handm2", (0.05, 0.1, 0.35), 0.4), (0, 0.016, 0), (0.0016, 0.032, 0.0008), mpiv, 0.0)
hpiv.rotation_euler = (0, 0, 0.0); mpiv.rotation_euler = (0, 0, 0.5236)                         # 11:55 -> ticks down to 12:00 in shot 6
glass = prim("cylinder", "glass", bpy.data.materials.new("glass"), (0, 0, 0.011), (1, 1, 1), W, 0.0, r=0.034, d=0.0006, seg=40); gm = glass.data.materials[0]; gm.use_nodes = True
gb = gm.node_tree.nodes["Principled BSDF"]; gb.inputs["Alpha"].default_value = 0.12; gb.inputs["Roughness"].default_value = 0.02; gm.blend_method, gm.shadow_method = "BLEND", "NONE"
prim("cylinder", "crown", brass, (0, 0.047, -0.006), (1, 1, 1), W, 0.002, r=0.006, d=0.008).rotation_euler = (math.radians(90), 0, 0)
prim("torus", "bow", brass, (0, 0.058, -0.006), (1, 1, 1), W, 0.002, R=0.009, r=0.002).rotation_euler = (math.radians(90), 0, 0)
leak = light("POINT", "leak", (0, 0, -0.012), CYAN, 0.05, parent=W, cutoff=0.4, shadow_soft_size=0.004)        # cyan light leak through the gears
lidp = empty("lidpivot", (0, 0.042, 0.0), W)
prim("cylinder", "lid", brass, (0, -0.042, 0.0125), (1, 1, 1), lidp, 0.003, r=0.043, d=0.003, seg=40)
lidp.rotation_euler = (math.radians(-140), 0, 0); lidp.keyframe_insert("rotation_euler", frame=1)
lidp.rotation_euler = (math.radians(-140), 0, 0); lidp.keyframe_insert("rotation_euler", frame=366); lidp.rotation_euler = (0, 0, 0); lidp.keyframe_insert("rotation_euler", frame=372)
anchor = empty("watch_anchor", (0.0, -0.075, 0.03))                                # world-space offset from the hand: the watch hangs in front of the fist, dial toward the camera
ac_ = anchor.constraints.new("COPY_LOCATION"); ac_.target = L.hand["L"]; ac_.use_offset = True
cn = W.constraints.new("COPY_LOCATION"); cn.target = anchor
# wand in the screen-right hand
wand = prim("cylinder", "wand", mat("wandm", (0.12, 0.07, 0.04), 0.6), (0, -0.0, -0.09), (1, 1, 1), L.hand["R"], 0.004, r=0.009, d=0.3)
wand.rotation_euler = (math.radians(70), 0, 0); wandtip = empty("wandtip", (0, 0, 0.15), wand)
prim("sphere", "wandgem", emit("gem", GOLD, 6.0), (0, 0, 0.16), (1, 1, 1), wand, 0.0, r=0.014)

# ---- Leo's performance ----------------------------------------------------------------------------------------------------------------------------------------------
def pose_all(f, **kw): pass
arm(L, "L", 1, y=0.05, x=-0.9, e=-1.2); arm(L, "R", 1, y=-0.1, x=-0.1, e=-0.35); head(L, 1, 0.38, 0.0); brows(L, 1, "focused"); mouth_shape(L, 1, "set"); eyes_wide(L, 1, 1.0)
L.root.location = (0.3, 0, 0); L.root.keyframe_insert("location", frame=1); L.root.keyframe_insert("location", frame=14)
L.root.location = (LX, 0, 0); L.root.keyframe_insert("location", frame=30)                                            # the sidestep (overshoots)
L.root.rotation_euler = (0, 0, 0); key(L.root, "rotation_euler", 0.0, 12, 2); key(L.root, "rotation_euler", 0.16, 22, 2); key(L.root, "rotation_euler", 0.0, 34, 2)
key(L.root, "rotation_euler", 0.0, 8, 1); key(L.root, "rotation_euler", -0.34, 20, 1); key(L.root, "rotation_euler", -0.34, 28, 1); key(L.root, "rotation_euler", 0.0, 44, 1)      # the dodge: his whole body leans away from the fireball
head(L, 58, 0.38, 0.0); head(L, 70, -0.02, 0.14); brows(L, 61, "focused"); brows(L, 82, "cocky"); brows(L, 118, "cocky"); mouth_shape(L, 61, "set"); mouth_shape(L, 84, "smirk", height=False); mouth_shape(L, 150, "smirk")
head(L, 118, -0.02, 0.14); head(L, 128, 0.12, -0.05)
for f, y, x, e in ((121, -0.1, -0.1, -0.35), (130, -0.25, -0.45, -1.3), (137, -0.2, -1.15, -0.05)): arm(L, "R", f, y=y, x=x, e=e)                   # wind-up and flick (overshoot)
arm(L, "R", 160, y=-0.15, x=-0.7, e=-0.3); arm(L, "R", 175, y=-0.1, x=-0.2, e=-0.4)
brows(L, 140, "neutral"); brows(L, 168, "cocky")
head(L, 182, 0.4, 0.0); brows(L, 182, "focused"); mouth_shape(L, 182, "set")
arm(L, "L", 215, y=0.05, x=-0.9, e=-1.2); arm(L, "L", 238, y=0.04, x=-1.15, e=-1.4)                                     # raises the watch toward the lens
head(L, 238, 0.45, 0.0); head(L, 360, 0.45, 0.0)
brows(L, 300, "intense"); brows(L, 360, "intense")
arm(L, "L", 360, y=0.04, x=-1.15, e=-1.4); arm(L, "L", 376, y=0.12, x=-0.1, e=-0.2); impact_pop(L, 372)                   # snaps the watch shut, lowers it
arm(L, "R", 361, y=-0.15, x=-0.2, e=-0.4); arm(L, "R", 381, y=-0.05, x=-1.3, e=-0.55); arm(L, "R", 420, y=-0.05, x=-1.3, e=-0.55)                                       # then points straight forward (elbow bend + overshoot)
head(L, 372, 0.4, 0.0); head(L, 384, -0.08, 0.0); head(L, 420, -0.08, 0.0); brows(L, 376, "intense"); brows(L, 420, "intense"); eyes_wide(L, 361, 1.0); eyes_wide(L, 380, 1.12); mouth_shape(L, 376, "set")
arm(L, "R", 424, y=-0.12, x=-0.25, e=-0.4); head(L, 424, 0.2, 0.0); brows(L, 424, "focused"); eyes_wide(L, 424, 1.0)
impact_pop(L, 484, 1.14, 0.86); brows(L, 482, "focused"); brows(L, 487, "shocked"); eyes_wide(L, 482, 1.0); eyes_wide(L, 487, 1.4); mouth_shape(L, 483, "set"); mouth_shape(L, 487, "o"); head(L, 482, 0.2, 0.0); head(L, 490, -0.2, 0.0)
arm(L, "R", 482, y=-0.12, x=-0.25, e=-0.4); arm(L, "R", 489, y=-2.2, x=0.0, e=-0.3); arm(L, "L", 482, y=0.12, x=-0.1, e=-0.2); arm(L, "L", 489, y=2.2, x=0.0, e=-0.3)    # shockArmsOut
arm(L, "R", 528, y=-2.2, x=0.0, e=-0.3); arm(L, "R", 545, y=-0.12, x=-0.25, e=-0.4); arm(L, "L", 528, y=2.2, x=0.0, e=-0.3); arm(L, "L", 543, y=0.12, x=-0.6, e=-0.9)
brows(L, 526, "shocked"); brows(L, 548, "smug"); eyes_wide(L, 526, 1.4); eyes_wide(L, 546, 1.0); mouth_shape(L, 526, "o"); mouth_shape(L, 548, "smirk"); head(L, 526, -0.2, 0.0); head(L, 548, 0.0, -0.1)
arm(L, "L", 549, y=0.1, x=-0.75, e=-0.9); arm(L, "L", 556, y=0.1, x=-1.35, e=-0.35); arm(L, "L", 570, y=0.1, x=-1.3, e=-0.4); arm(L, "L", 590, y=0.1, x=-0.85, e=-0.9); arm(L, "L", 598, y=0.1, x=-0.8, e=-0.9)   # the toss and the catch
brows(L, 585, "smug"); head(L, 575, -0.18, 0.0); head(L, 592, 0.05, 0.0)
for t in (592,):                                                                                                    # the smug blink
    for lid in L.lids:
        for f, v in ((t - 1, 1.0), (t + 1, 0.08), (t + 3, 1.0)): lid.scale[2] = v; lid.keyframe_insert("scale", index=2, frame=f)
# overshoot easing on every move (the minute hand ticks are stepped instead)
for ob in (L.root, L.head_pivot, L.sh["L"], L.sh["R"], L.el["L"], L.el["R"], L.mouth_shape, L.mouth, *L.brows, *L.eyes): e5.overshoot(ob, 1.7)
e5.overshoot(L.squash, 2.0)
e5.auto_blink(L.lids, 1, FR, FPS, seed=int(SP.get("seed", 9)), gap=(2.0, 3.0)); e5.idle_breathing(L.breath)
end = e5.mouth_from_wav(L.mouth, os.path.join(HERE, "assets", "vo.wav"), 66, FPS, closed=0.2, open_max=1.7)      # test VO: the mouth follows its amplitude
mouth_shape(L, 84, "smirk", height=False)
# minute hand: ticks 11:55 -> 12:00 (constant interpolation = a stepped tick)
for f, v in ((1, 0.5236), (304, 0.5236), (305, 0.4189), (314, 0.4189), (315, 0.3142), (324, 0.3142), (325, 0.2094), (334, 0.2094), (335, 0.1047), (344, 0.1047), (345, 0.0), (600, 0.0)): mpiv.rotation_euler = (0, 0, v); mpiv.keyframe_insert("rotation_euler", index=2, frame=f)
for kp in mpiv.animation_data.action.fcurves.find("rotation_euler", index=2).keyframe_points: kp.interpolation = "CONSTANT"

# ---- props & FX ----------------------------------------------------------------------------------------------------------------------------------------------------
def fbpos(f):                                                                      # the fireball's path: from behind Leo, past the camera, away
    P = ((1, Vector((1.1, 1.8, 0.75))), (29, Vector((1.7, -3.7, 0.5))), (42, Vector((1.9, -9.0, 0.3))))
    for (fa, pa), (fb_, pb) in zip(P, P[1:]):
        if f <= fb_: return pa.lerp(pb, max(0.0, (f - fa) / (fb_ - fa)))
    return P[-1][1]
fb = prim("sphere", "fireball", emit("fireball", (1.0, 0.55, 0.1), 5.0), (1.1, 1.8, 0.75), (1, 1, 1), None, 0.0, r=0.3, seg=20, ring=12)          # orange body
prim("sphere", "fbmid", emit("fbmid", GOLD, 9.0), (0, 0, 0), (1, 1, 1), fb, 0.0, r=0.22, seg=16, ring=10)                                          # gold layer
prim("sphere", "fbcore", emit("fbcore", (1.0, 0.9, 0.55), 14.0), (0, 0, 0), (1, 1, 1), fb, 0.0, r=0.11, seg=12, ring=8)                           # hot core
prim("sphere", "fbhalo", emit("fbhalo", (1.0, 0.35, 0.05), 2.5, 0.35), (0, 0, 0), (1, 1, 1), fb, 0.0, r=0.46, seg=16, ring=10)                      # translucent flame halo
flight = light("POINT", "fbl", (0, 0, 0), (1.0, 0.6, 0.2), 700, parent=fb, cutoff=9, shadow_soft_size=0.4)
for f in (1, 29, 42): fb.location = fbpos(f); fb.keyframe_insert("location", frame=f)
fb.scale = (1, 1, 1); fb.keyframe_insert("scale", frame=1); fb.keyframe_insert("scale", frame=42); fb.scale = (0.001, 0.001, 0.001); fb.keyframe_insert("scale", frame=43)
for fc in fb.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
rr = random.Random(21); fm1, fm2 = emit("flame1", (1.0, 0.5, 0.08), 6.0), emit("flame2", (0.9, 0.18, 0.04), 3.5)
for i in range(18):                                                                 # trailing flame particles: each follows the path with a delay and shrinks
    d = 1 + i; sz = 0.2 * (1 - i / 22); jit = Vector((rr.uniform(-0.12, 0.12), 0, rr.uniform(-0.1, 0.12)))
    o = prim("sphere", f"flame{i}", fm1 if i < 8 else fm2, fbpos(1), (0.001,) * 3, None, 0.0, r=sz, seg=8, ring=5)
    for f in range(1, 44):
        ok = f - d >= 1 and f < 43; o.location = fbpos(f - d) + jit * (1 + i * 0.15); sv = 1.0 if ok else 0.001; o.scale = (sv, sv, sv * 1.2)
        o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

def burst(name, centre, n, speed, f0, dur, size, color, strength, up=0.0, gravity=3.0, seed=1, spread=1.0):
    r = random.Random(seed); m = emit(name, color, strength)
    for i in range(n):
        th, ph = r.uniform(0, 6.283), r.uniform(0.2, 1.4); v = speed * r.uniform(0.4, 1.0)
        vel = Vector((math.cos(th) * math.cos(ph) * spread, math.sin(th) * math.cos(ph) * spread, math.sin(ph) + up)) * v
        o = prim("sphere", f"{name}{i}", m, centre, (0.001,) * 3, None, 0.0, r=size * r.uniform(0.6, 1.2), seg=8, ring=5)
        for k, tt in enumerate((0.0, 0.5, 1.0)):
            t = tt * dur / FPS; o.location = Vector(centre) + vel * t - Vector((0, 0, 0.5 * gravity * t * t)); o.keyframe_insert("location", frame=f0 + int(tt * dur))
            s = (1.0 if tt < 1 else 0.001); o.scale = (s, s, s); o.keyframe_insert("scale", frame=f0 + int(tt * dur))
        o.scale = (0.001,) * 3; o.keyframe_insert("scale", frame=f0 - 1)
        for fc in o.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
# the wand-fizzle: a tiny, pathetic cyan puff on the floor, a few sad sparks
tip = world_tip = None
bpy.context.scene.frame_set(139); tip = wandtip.matrix_world.translation.copy(); pc = Vector((tip.x, tip.y - 0.12, 0.06))
puff = prim("sphere", "puff", emit("puff", CYAN, 9.0), pc, (0.001,) * 3, None, 0.0, r=0.07, seg=14, ring=8)
for f, s in ((1, 0.001), (141, 0.001), (146, 1.0), (160, 0.75), (172, 0.001)): puff.scale = (s,) * 3; puff.keyframe_insert("scale", frame=f)
e5.overshoot(puff, 2.4)
burst("fizz", pc, 8, 0.6, 142, 14, 0.012, CYAN, 12.0, up=0.5, gravity=3.0, seed=5)
pl = light("POINT", "puffl", tuple(pc + Vector((0, 0, 0.2))), CYAN, 0, cutoff=2.0, shadow_soft_size=0.1)
for f, v in ((1, 0), (141, 0), (146, 25), (170, 0)): pl.data.energy = v; pl.data.keyframe_insert("energy", frame=f)
# the spark off the gear (shot 6): at 12:00
Wp = world_pos = None
bpy.context.scene.frame_set(345); Wp = W.matrix_world.translation.copy()
burst("spark", Wp + Vector((0.0, -0.016, 0.031)), 22, 0.32, 345, 14, 0.0022, (0.05, 0.75, 1.0), 9.0, up=0.3, gravity=0.6, seed=8)
sl = light("POINT", "sparkl", tuple(Wp + Vector((0, -0.03, 0.01))), CYAN, 0, cutoff=0.5, shadow_soft_size=0.01)
for f, v in ((1, 0), (344, 0), (346, 0.006), (356, 0)): sl.data.energy = v; sl.data.keyframe_insert("energy", frame=f)
# detonation: the pillar of light + particles + light
def vortex_mat(name, strength, alpha_lo, alpha_hi, scale):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    tc_, mp_, wv, rp, tr_, em_, mx, ot = (t.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeBsdfTransparent", "ShaderNodeEmission", "ShaderNodeMixShader", "ShaderNodeOutputMaterial"))
    wv.inputs["Scale"].default_value, wv.inputs["Detail"].default_value, wv.inputs["Roughness"].default_value = scale, 6.0, 0.6; mp_.inputs["Scale"].default_value = (1.0, 1.0, 0.16)      # stretched noise: soft rising streaks of energy
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.38, 0.72; rp.color_ramp.elements[0].color = (alpha_lo,) * 3 + (1,); rp.color_ramp.elements[1].color = (alpha_hi,) * 3 + (1,)
    em_.inputs["Color"].default_value = (0.1, 0.85, 1.0, 1); em_.inputs["Strength"].default_value = strength
    dr = mp_.inputs["Rotation"].driver_add("default_value", 2).driver; dr.type = "SCRIPTED"; dr.expression = "frame*0.22"
    t.links.new(tc_.outputs["Object"], mp_.inputs["Vector"]); t.links.new(mp_.outputs[0], wv.inputs["Vector"]); t.links.new(wv.outputs["Fac"], rp.inputs["Fac"]); t.links.new(rp.outputs["Color"], mx.inputs[0])
    t.links.new(tr_.outputs[0], mx.inputs[1]); t.links.new(em_.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], ot.inputs[0]); m.blend_method, m.shadow_method, m.show_transparent_back = "BLEND", "NONE", False
    return m
# detonation: a translucent swirling cyan energy VORTEX (a twisting, see-through column) + a thin bright core + rising spiral particles (no solid white cylinder)
pil = prim("cylinder", "vortex", vortex_mat("vortex", 2.0, 0.06, 0.5, 3.0), (0, 1.7, 0), (1, 1, 1), None, 0.0, r=0.95, d=14.0, seg=32)
core2 = prim("cylinder", "vortexcore", vortex_mat("vcore", 3.0, 0.12, 0.65, 4.0), (0, 1.7, 0), (1, 1, 1), None, 0.0, r=0.32, d=14.0, seg=20)
for ob in (pil, core2):
    for f, sv in ((1, 0.001), (483, 0.001), (494, 1.0), (520, 1.0), (600, 0.85)): ob.scale = (sv, sv, max(0.001, sv)); ob.keyframe_insert("scale", frame=f)
    e5.overshoot(ob, 1.6); ob.data.transform(__import__("mathutils").Matrix.Translation((0, 0, 7.0)))
rs = random.Random(11); spm = emit("spiral", (0.55, 0.95, 1.0), 9.0)
for i in range(46):                                                                   # rising spiral particles around the vortex
    r_, ph, b, v = rs.uniform(0.45, 1.15), rs.uniform(0, 6.283), 486 + (i % 22), rs.uniform(0.09, 0.15)
    o = prim("sphere", f"spiral{i}", spm, (0, 1.7, 0), (0.001,) * 3, None, 0.0, r=rs.uniform(0.025, 0.05), seg=8, ring=5)
    for f in range(b, 600, 3):
        t = f - b; a = ph + 0.3 * t; z = v * t; sv = 1.0 if z < 7.5 else 0.001; o.location = (math.cos(a) * r_, 1.7 + math.sin(a) * r_, 0.15 + z); o.scale = (sv,) * 3
        o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)
    o.scale = (0.001,) * 3; o.keyframe_insert("scale", frame=b - 1)
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
burst("det", Vector((0, 1.7, 0.2)), 40, 4.0, 484, 50, 0.03, CYAN, 12.0, up=1.2, gravity=1.5, seed=3, spread=0.5)
dl = light("POINT", "detl", (0, 1.4, 3.4), CYAN, 0, cutoff=14, shadow_soft_size=0.5)
for f, v in ((1, 0), (483, 0), (487, 1400), (520, 600), (560, 450), (600, 400)): dl.data.energy = v; dl.data.keyframe_insert("energy", frame=f)
# lighting for the hero outro: the warm key drops so Leo reads as a silhouette against the cyan bloom
for f, v in ((1, 3.0), (536, 3.0), (548, 0.12), (600, 0.12)): keyo.data.energy = v; keyo.data.keyframe_insert("energy", frame=f)
for f, v in ((1, 45), (536, 45), (548, 1), (600, 1)): fillo.data.energy = v; fillo.data.keyframe_insert("energy", frame=f)
for f, v in ((1, 900), (478, 900), (490, 250), (600, 250)): rimo.data.energy = v; rimo.data.keyframe_insert("energy", frame=f)
facefill = light("AREA", "facefill", (0.5, -2.6, 1.5), (1.0, 0.86, 0.72), 0, size=1.8, size_y=1.8); e5.aim(facefill, (LX, 0, 1.15))
for f, v in ((1, 0), (478, 0), (492, 90), (600, 90)): facefill.data.energy = v; facefill.data.keyframe_insert("energy", frame=f)
# the toss: the watch leaves the hand at 556 and is caught at 590
bpy.context.scene.frame_set(556); P0 = anchor.matrix_world.translation.copy(); bpy.context.scene.frame_set(590); P1 = anchor.matrix_world.translation.copy()
for f, v in ((1, 1.0), (555, 1.0), (556, 0.0), (589, 0.0), (590, 1.0)): cn.influence = v; cn.keyframe_insert("influence", frame=f)
for f, p in ((556, P0), (573, P0.lerp(P1, 0.5) + Vector((0.0, -0.1, 1.0))), (589, P1)): W.location = p; W.keyframe_insert("location", frame=f)
for f, a in ((556, 0.0), (573, math.radians(180)), (589, math.radians(360))): W.rotation_euler = (math.radians(90), a, 0); W.keyframe_insert("rotation_euler", frame=f)
for fc in W.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = "BEZIER" if fc.data_path == "location" else "LINEAR"

# ---- the ten shots: each has its own camera, moving the whole time, + Noise handheld ----------------------------------------------------------------------------------
bpy.context.scene.frame_set(270); Wm = W.matrix_world.translation.copy(); HEAD = Vector((LX, 0, 1.17))
bpy.context.scene.frame_set(1)
shots = []
def shot(n, f0, f1, build, dof=None, shake=None, hh=(0.012, 0.0035)):
    cam = e5.new_camera((0, -4, 1), (0, 0, 1), name=f"cam{n}", make_active=(n == 1)); cam.data.clip_start, cam.data.clip_end = 0.01, 80; build(cam); e5.bind_camera(cam, f0, f"shot{n}")
    if dof: cam.data.dof.use_dof = True; cam.data.dof.focus_object = dof; cam.data.dof.aperture_fstop = float(SP.get("fstop", 14.0))
    if shake: e5.impact_shake(cam, shake[0], **shake[1])
    e5.handheld(cam, loc_amp=hh[0], rot_amp=hh[1], seed=n * 7)
    shots.append(cam)
LEOC = Vector((LX, 0, 0.85))
shot(1, 1, 60, lambda c: e5.cam_move(c, 1, 60, (0.9, -3.0, 0.25), (0.45, -1.9, 0.3), (0.0, 0, 0.8), (-0.1, 0, 0.85), lens=(28, 32), roll=(-0.05, 0.03)), shake=(30, dict(amp=0.03, dur=9, loc_amp=0.07)))
shot(2, 61, 120, lambda c: e5.cam_orbit(c, 61, 120, HEAD, 1.15, (-42, 30), (1.15, 1.3), lens=(60, 55)))
shot(3, 121, 180, lambda c: e5.cam_move(c, 121, 180, (1.9, -1.0, 0.6), (1.6, -1.5, 0.6), (-0.05, -0.4, 0.55), (-0.1, -0.5, 0.5), lens=(30, 32), roll=(0.22, 0.12)))
shot(4, 181, 240, lambda c: e5.cam_move(c, 181, 240, (1.3, -2.6, 1.6), (0.9, -0.5, -0.27), (0.3, -0.3, 0.0), (0.9, 3.0, -0.45), lens=(26, 22), ease="smooth"))
shot(5, 241, 300, lambda c: e5.cam_move(c, 241, 300, Wm + Vector((0.2, -0.55, 0.12)), Wm + Vector((0.012, -0.08, 0.006)), Wm, Wm + Vector((-0.004, 0, 0.003)), lens=(50, 90), ease="in"), hh=(0.002, 0.0006))
shot(6, 301, 360, lambda c: e5.cam_move(c, 301, 360, Wm + Vector((0.0, -0.14, 0.012)), Wm + Vector((0.003, -0.125, 0.012)), Wm + Vector((0, 0, 0.012)), Wm + Vector((0, 0, 0.014)), lens=(60, 64)), hh=(0.0012, 0.0005))
shot(7, 361, 420, lambda c: e5.cam_move(c, 361, 420, (1.7, -1.5, 0.95), (1.4, -1.3, 0.98), (5.0, -2.3, 0.95), (LX - 0.1, -0.4, 0.9), lens=(30, 32), ease="smooth", tease="whip") if not SP.get("dbg7") else e5.cam_move(c, 361, 420, (1.5, -1.0, 0.9), (1.5, -1.0, 0.9), (LX, -0.3, 0.8), (LX, -0.3, 0.8), lens=(30, 30)))
shot(8, 421, 480, lambda c: e5.cam_move(c, 421, 480, (0.0, -1.2, 5.4), (0.0, -3.6, 2.1), (0, 0, 0), (0, 0.4, 0.1), lens=(24, 28), roll=(-0.06, 0.0)))
shot(9, 481, 540, lambda c: e5.cam_orbit(c, 481, 540, Vector((0, 0.8, 0.9)), 3.4, (-55, 38), (0.35, 0.7), lens=(26, 28), roll=(0.07, -0.07), radius_to=2.8), shake=(484, dict(amp=0.055, dur=10, loc_amp=0.1)))
shot(10, 541, 600, lambda c: e5.cam_move(c, 541, 600, (0.45, -4.4, 0.85), (0.05, -2.3, 1.0), (LX, 0, 0.9), (LX, 0, 1.0), lens=(40, 52)))
for nm in SP.get("kill", "").split(","):                                                       # debugging aid: kill=pit,rim,detl,key,fill ... hides those lights
    if nm and nm in bpy.data.objects: bpy.data.objects[nm].hide_render = True
sc.frame_set(1)

# ---- render --------------------------------------------------------------------------------------------------------------------------------------------------------
if arg("--still"):
    for f in (int(x) for x in arg("--still").split(",")):
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f"still_{f:03d}.png"); bpy.ops.render.render(write_still=True)
else:
    a, b = (int(x) for x in arg("--frames", f"1-{FR}").split("-")); a, b = int(arg("--start-frame", a)), min(FR, int(arg("--end-frame", b))); sc.frame_start, sc.frame_end = a, b
    if arg("--engine") and arg("--engine") != "BLENDER_WORKBENCH": sc.render.engine = arg("--engine") if (arg("--engine") != "BLENDER_EEVEE_NEXT" or e5.NEXT) else "BLENDER_EEVEE"      # workbench is not supported for this scene: it falls back to EEVEE
    if a <= b: sc.render.filepath = os.path.join(OUT, "f_"); bpy.ops.render.render(animation=True)

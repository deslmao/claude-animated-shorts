"""Engine 5.0 10-second CAMERA SYSTEM test (300 frames, 480x854, 30 fps, WORKBENCH playblast): one shot per camera job, each with a stated viewer question.
Reuses the showcase's world, dressed arena, lights and locked 3D Leo / watch / wand (exec of showcase.py up to its performance section), then keys its own acting and cameras.
Run: blender -b --python camera_test.py -- [--still 30,90] [--out DIR]"""
import sys, os, math, random, bpy
HERE = os.path.dirname(os.path.abspath(__file__)); SHOW = os.path.join(HERE, "..", "engine5-20s-showcase", "showcase.py")
src = open(SHOW).read(); src = src[: src.index("# ---- Leo's performance")]
G = {"__file__": SHOW, "__name__": "showcase_scene"}; exec(compile(src, SHOW, "exec"), G)          # world, arena, lights, Leo, watch, wand (no performance, no shots)
sys.path.insert(0, os.path.join(HERE, "..", "..", "blender", "engine5")); import e5, e5_leo, camera_system as cs
from e5 import key, mat
from e5_leo import arm, brows, mouth_shape, eyes_wide, head
from mathutils import Vector
sc, L, W, anchor, wand, wandtip, mpiv, lidp, rings, tm = (G[k] for k in ("sc", "L", "W", "anchor", "wand", "wandtip", "mpiv", "lidp", "rings", "tm"))
prim, emit, light = G["prim"], G["emit"], G["light"]
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d=None): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out", os.path.join(HERE, "out"))
FR = 300; sc.frame_start, sc.frame_end = 1, FR; os.makedirs(OUT, exist_ok=True)
# strip the showcase's own animation from the reused arena / lights / watch (this test has its own timeline)
for ob in list(bpy.data.objects):
    if ob.animation_data and ob.type in ("LIGHT", "EMPTY") and ob.name in ("firelight", "pit", "rim", "key", "fill", "lidpivot"): ob.animation_data_clear()
for ld in bpy.data.lights:
    if ld.animation_data: ld.animation_data_clear()
tm.node_tree.animation_data_clear()
for rg, m in rings: m.node_tree.animation_data_clear()
for o in bpy.data.objects:
    if o.name.startswith(("g1", "g2", "g3")) is False and o.animation_data and o.type == "MESH" and o.name.startswith("tile"): o.animation_data_clear()
lidp.rotation_euler = (math.radians(-140), 0, 0)
L.root.location = (0.0, 0, 0)

# ---- acting -----------------------------------------------------------------------------------------------------------------------------------------------------
pl = {s: bpy.data.objects[f"pupil{s}"] for s in ("L", "R")}
arm(L, "L", 1, y=0.05, x=-0.9, e=-1.2); arm(L, "R", 1, y=-0.1, x=-0.15, e=-0.35); head(L, 1, 0.0, 0.0); brows(L, 1, "cocky"); mouth_shape(L, 1, "flat"); eyes_wide(L, 1, 1.0)
# S1 LOCKED: the fireball streaks behind him, he doesn't flinch: eye-roll, then checks his watch
for s, p in pl.items():
    sgn = -1 if s == "L" else 1
    for i in range(0, 13):
        th = i / 12 * 2 * math.pi; p.location = (sgn * -0.004 + 0.012 * math.cos(th), -0.018, 0.015 * math.sin(th)); p.keyframe_insert("location", frame=22 + i * 2)
    p.location = (sgn * -0.004, -0.018, -0.016); p.keyframe_insert("location", frame=50); p.location = (sgn * -0.004, -0.018, -0.016); p.keyframe_insert("location", frame=118)
    p.location = (sgn * -0.004, -0.018, 0.0); p.keyframe_insert("location", frame=126)
head(L, 20, 0.0, 0.0); head(L, 32, -0.12, 0.0); head(L, 48, 0.42, 0.0); head(L, 118, 0.45, 0.0)
brows(L, 24, "cocky"); brows(L, 48, "focused"); mouth_shape(L, 30, "smirk")
# S3 RELAY leg A: the wand flick
arm(L, "R", 119, y=-0.1, x=-0.15, e=-0.35); arm(L, "R", 124, y=-0.3, x=-0.5, e=-1.35); arm(L, "R", 129, y=-0.2, x=-1.15, e=-0.05); arm(L, "R", 150, y=-0.15, x=-0.5, e=-0.4)
head(L, 126, 0.15, -0.1); brows(L, 120, "focused"); mouth_shape(L, 120, "set")
# S4 PULL-BACK: the smug face
head(L, 176, 0.0, 0.0); head(L, 186, -0.03, 0.1); brows(L, 176, "focused"); brows(L, 188, "smug"); mouth_shape(L, 188, "smirk"); eyes_wide(L, 176, 1.0)
arm(L, "R", 176, y=-0.15, x=-0.5, e=-0.4); arm(L, "R", 238, y=-0.12, x=-0.2, e=-0.4)
# S5 PUNCH-IN: points straight forward, bent elbow, intense brows
arm(L, "R", 246, y=-0.05, x=-1.3, e=-0.55); arm(L, "R", 300, y=-0.05, x=-1.3, e=-0.55); head(L, 246, -0.08, 0.0); head(L, 300, -0.08, 0.0)
brows(L, 244, "smug"); brows(L, 252, "intense"); brows(L, 300, "intense"); mouth_shape(L, 252, "set"); eyes_wide(L, 252, 1.12)
for ob in (L.root, L.head_pivot, L.sh["L"], L.sh["R"], L.el["L"], L.el["R"], L.mouth_shape, L.mouth, *L.brows, *L.eyes): e5.overshoot(ob, 1.7)
e5.auto_blink(L.lids, 1, FR, 30, seed=4, gap=(2.0, 3.0)); e5.idle_breathing(L.breath)
# the watch: ticks to 12:00 in the POV shot, dial turned toward Leo's eyes while he reads it
for f, v in ((1, 0.5236), (67, 0.5236), (68, 0.4189), (77, 0.4189), (78, 0.3142), (87, 0.3142), (88, 0.2094), (97, 0.2094), (98, 0.1047), (107, 0.1047), (108, 0.0), (300, 0.0)): mpiv.rotation_euler = (0, 0, v); mpiv.keyframe_insert("rotation_euler", index=2, frame=f)
for kp in mpiv.animation_data.action.fcurves.find("rotation_euler", index=2).keyframe_points: kp.interpolation = "CONSTANT"
for f, rot in ((1, (math.pi / 2, 0, 0)), (60, (math.pi / 2, 0, 0)), (61, (math.pi / 2 - 0.75, 0, math.pi)), (120, (math.pi / 2 - 0.75, 0, math.pi)), (121, (math.pi / 2, 0, 0)), (300, (math.pi / 2, 0, 0))): W.rotation_euler = rot; W.keyframe_insert("rotation_euler", frame=f)
for fc in W.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"
arm(L, "L", 60, y=0.05, x=-0.9, e=-1.2); arm(L, "L", 66, y=0.05, x=-1.0, e=-1.25)

# ---- FX: the fireball (S1), the spark at 12:00 (S2), the wand sparks (S3), floor X-ray (S3 leg B, S4), the 20 rings (S4), the vortex (S5) -------------------------------------
fbm = emit("fb", (1.0, 0.55, 0.1), 5.0); fb = prim("sphere", "fireball", fbm, (-5, 2.6, 1.0), (1, 1, 1), None, 0.0, r=0.32, seg=14, ring=8)
core = prim("sphere", "fbcore", emit("fbc", (1.0, 0.9, 0.5), 10.0), (0, 0, 0), (1, 1, 1), fb, 0.0, r=0.16, seg=10, ring=6)
def fbx(f): return -5.5 + 11.0 * (f - 4) / 56
for i in range(8):                                                                    # trailing flame (behind the ball, to its left)
    o = prim("sphere", f"flame{i}", emit(f"fl{i}", (1.0, 0.4, 0.08), 3.0), (-6, 2.6, 1.0), (0.001,) * 3, None, 0.0, r=0.26 * (1 - i / 10), seg=8, ring=5)
    for f in range(4, 62, 2):
        x = fbx(f) - 0.35 * (i + 1); o.location = (x, 2.6, 1.0 + 0.03 * i); sv = 1.0 if -6 < x < 6 else 0.001; o.scale = (sv,) * 3; o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)
for f in range(4, 62, 2): fb.location = (fbx(f), 2.6, 1.0); fb.keyframe_insert("location", frame=f)
fb.scale = (1, 1, 1); fb.keyframe_insert("scale", frame=4); fb.keyframe_insert("scale", frame=60); fb.scale = (0.001,) * 3; fb.keyframe_insert("scale", frame=61)
def burst(name, centre, n, speed, f0, dur, size, color, strength, seed, up=0.3, gravity=1.0):
    r = random.Random(seed); m = emit(name, color, strength)
    for i in range(n):
        th, ph = r.uniform(0, 6.283), r.uniform(0.2, 1.4); v = speed * r.uniform(0.4, 1.0); vel = Vector((math.cos(th) * math.cos(ph), math.sin(th) * math.cos(ph) - 0.6, math.sin(ph) + up)) * v
        o = prim("sphere", f"{name}{i}", m, centre, (0.001,) * 3, None, 0.0, r=size * r.uniform(0.7, 1.2), seg=8, ring=5)
        o.scale = (0.001,) * 3; o.keyframe_insert("scale", frame=f0 - 1)
        for tt in (0.0, 0.5, 1.0):
            t = tt * dur / 30; o.location = Vector(centre) + vel * t - Vector((0, 0, 0.5 * gravity * t * t)); sv = 1.0 if tt < 1 else 0.001; o.scale = (sv,) * 3
            o.keyframe_insert("location", frame=f0 + int(tt * dur)); o.keyframe_insert("scale", frame=f0 + int(tt * dur))
sc.frame_set(108); tip12 = W.matrix_world @ Vector((0, 0.033, 0.012))
burst("spark", tip12, 20, 0.3, 108, 16, 0.0025, (0.1, 0.85, 1.0), 12.0, seed=8)
sc.frame_set(130); wt = wandtip.matrix_world.translation.copy()
burst("wandsp", wt, 16, 0.9, 129, 18, 0.012, (0.1, 0.85, 1.0), 12.0, seed=5, up=0.5, gravity=3.0)
FLOORA = tm
def floor_alpha(f, v): tm.diffuse_color = (*tm.diffuse_color[:3], v); tm.keyframe_insert("diffuse_color", index=3, frame=f)
tm.use_nodes = False                                                                    # Workbench: drive the tile transparency from the viewport colour
tm.diffuse_color = (0.1, 0.09, 0.16, 1.0)
for f, v in ((1, 1.0), (138, 1.0), (150, 0.12), (240, 0.12), (246, 1.0), (300, 1.0)): floor_alpha(f, v)
for i, (rg, m) in enumerate(rings):                                                      # the 20 rings pop on in sequence during the pull-back
    t0 = 192 + int(i * 1.4)
    for f, v in ((1, 0.001), (t0 - 1, 0.001), (t0 + 4, 1.0), (300, 1.0)): rg.scale = (v, v, v); rg.keyframe_insert("scale", frame=f)
    e5.overshoot(rg, 2.0)
vm = bpy.data.materials.new("vortexwb"); vm.use_nodes = False; vm.diffuse_color = (0.1, 0.85, 1.0, 0.45); vm.blend_method = "BLEND"
vort = prim("cylinder", "vortex", vm, (0, 1.7, 0), (1, 1, 1), None, 0.0, r=0.95, d=14.0, seg=32); vort.data.transform(__import__("mathutils").Matrix.Translation((0, 0, 7.0)))
vcore = bpy.data.materials.new("vcorewb"); vcore.use_nodes = False; vcore.diffuse_color = (0.8, 1.0, 1.0, 0.8); vcore.blend_method = "BLEND"
vc = prim("cylinder", "vcore", vcore, (0, 1.7, 0), (1, 1, 1), None, 0.0, r=0.32, d=14.0, seg=20); vc.data.transform(__import__("mathutils").Matrix.Translation((0, 0, 7.0)))
for ob in (vort, vc):
    for f, v in ((1, 0.001), (247, 0.001), (258, 1.0), (300, 1.0)): ob.scale = (v, v, max(v, 0.001)); ob.keyframe_insert("scale", frame=f)
    e5.overshoot(ob, 1.8)

# ---- cameras: ONE JOB PER SHOT, each with the question it answers ---------------------------------------------------------------------------------------------------------
eye = bpy.data.objects.new("eyepos", None); sc.collection.objects.link(eye); eye.parent = L.head_pivot; eye.location = (0, -0.25, 0.27)
cs.cam_locked(1, 60, (0.0, -1.55, 1.0), (0.0, 0.0, 0.92), 35, "Does he even care? (the fireball is the joke, his face is the answer)")
cs.cam_pov(61, 120, eye, W, 60, "What is he looking at? (the watch hand: 12:00, sparks)", eye_offset=(0, 0, 0), target_offset=(0, 0, 0))
cs.cam_relay([dict(f0=121, f1=150, p0=(0.35, -1.3, 0.8), p1=(0.55, -1.0, 0.45), t0=tuple(wt), t1=(0.4, -0.7, 0.2), lens=(38, 42)),
              dict(f0=151, f1=180, p0=(0.6, -1.6, 1.5), p1=(0.6, -0.5, -0.3), t0=(0.35, -0.8, 0.0), t1=(0.6, 3.0, -0.45), lens=(26, 24), ease="smooth")],
             "Where does that magic go?")
cs.cam_pullback(181, 240, (0.1, -0.7, 1.2), (3.4, -5.8, 2.1), (0.0, 0.0, 1.2), (0.0, 0.2, 0.2), "How big is this? (smug face -> 20 rings light the whole arena)", lens=(65, 27), dutch=(0.0, 0.14))
cs.cam_punch_in(241, 300, (1.0, -2.3, 1.0), (0.3, -0.95, 1.15), (0.0, 0.0, 0.9), (0.0, 0.0, 1.15), 35, 50, "Is he scared? (no: angled brows, he points at what is coming)", punch_at=262, punch_len=8)
print(cs.shot_report())
sc.frame_set(1)
ENGINE = arg("--engine", "BLENDER_WORKBENCH")
if ENGINE == "BLENDER_WORKBENCH": e5.workbench_look(sc); e5.workbench_colors()
else: sc.render.engine = ENGINE if (ENGINE != "BLENDER_EEVEE_NEXT" or e5.NEXT) else "BLENDER_EEVEE"       # Blender < 4.2 has the legacy EEVEE only
for o in bpy.data.objects:                                                               # unlit gags read as flat colour in Workbench: keep the lights, hide nothing
    pass
# ---- render ----------------------------------------------------------------------------------------------------------------------------------------------------------
if "--still" in argv:
    for f in (int(x) for x in argv[argv.index("--still") + 1].split(",")):
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f"still_{f:03d}.png"); bpy.ops.render.render(write_still=True)
else:
    sc.frame_start, sc.frame_end = int(arg("--start-frame", 1)), min(FR, int(arg("--end-frame", FR)))                  # a matrix runner renders only its slice
    if sc.frame_start <= sc.frame_end: sc.render.filepath = os.path.join(OUT, "f_"); bpy.ops.render.render(animation=True)

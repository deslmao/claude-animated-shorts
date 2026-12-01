"""Episode 8: The 5-Minute Lag Mage (Engine 5.0). 15 shots, 480x854, 30 fps; shot lengths are locked to the generated VO (assets/vo/*.mp3, see make_audio.py).
Pengu Rukus movement rhythm: WALK shots 2, 5, 10; ACTIVE-BUSINESS shots (3, 4, 6, 9, 13, 15 ...); PLANTED shots 1, 8, 14 (stillness is the joke).
Run: blender -b --python ep08.py -- [--still f1,f2] [--start-frame a --end-frame b] [--engine BLENDER_WORKBENCH|BLENDER_EEVEE_NEXT] [--out DIR] [samples=N]"""
import sys, os, math, random, bpy
HERE = os.path.dirname(os.path.abspath(__file__)); SHOW = os.path.join(HERE, "..", "..", "tests", "engine5-20s-showcase", "showcase.py")
src = open(SHOW).read(); src = src[: src.index("# ---- Leo's performance")]
G = {"__file__": SHOW, "__name__": "showcase_scene"}; exec(compile(src, SHOW, "exec"), G)           # world, dressed arena, lights, Leo, watch, wand
sys.path.insert(0, os.path.join(HERE, "..", "..", "blender", "engine5")); import e5, e5_leo, camera_system as cs
from e5 import key, mat
from e5_leo import make_leo, arm, brows, mouth_shape, eyes_wide, head, body, walk_cycle, impact_pop, empty
from mathutils import Vector, Matrix
sc, L, W, anchor, wand, wandtip, mpiv, hpiv, lidp, rings, tm = (G[k] for k in ("sc", "L", "W", "anchor", "wand", "wandtip", "mpiv", "hpiv", "lidp", "rings", "tm"))
prim, emit, light, key_val, XR = G["prim"], G["emit"], G["light"], G["key_val"], G["XR"]
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d=None): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out", os.path.join(HERE, "out")); ENGINE = arg("--engine", "BLENDER_WORKBENCH"); WB = ENGINE == "BLENDER_WORKBENCH"; os.makedirs(OUT, exist_ok=True)
FPS = 30
# ---- timeline: shot slots (seconds) locked to the VO (VO is sped up 1.12x in make_audio.py) --------------------------------------------------------------------------------
SLOTS = [4.8, 8.5, 5.1, 8.7, 12.2, 4.8, 4.5, 4.5, 3.0, 8.6, 3.5, 3.0, 4.5, 4.5, 5.0]
F = [1]
for t in SLOTS: F.append(F[-1] + int(round(t * FPS)))
FR = F[-1] - 1; sc.frame_start, sc.frame_end = 1, FR
def S(n): return F[n - 1]                    # first frame of shot n
def E(n): return F[n] - 1                    # last frame of shot n
for ob in list(bpy.data.objects):            # strip the showcase's own animation from the reused arena / lights / watch
    if ob.animation_data and ob.type in ("LIGHT", "EMPTY"): ob.animation_data_clear()
for ld in bpy.data.lights:
    if ld.animation_data: ld.animation_data_clear()
tm.node_tree.animation_data_clear()
for rg, m in rings: m.node_tree.animation_data_clear(); rg.location = (0, 2.2, -0.42)
lidp.rotation_euler = (math.radians(-140), 0, 0)
J = {"L": L}
def fixed(o, f0, f1, p, rz=0.0, walk=None, ry=None):
    """Key a character's root: at f0 (p) and f1 (walk target or hold); LINEAR only while walking, otherwise a hard jump between shots."""
    o.location = p; o.rotation_euler = (0, 0, rz); o.keyframe_insert("location", frame=f0); o.keyframe_insert("rotation_euler", index=2, frame=f0)
    q = walk[0] if walk else p; rz1 = walk[1] if walk else rz
    o.location = q; o.rotation_euler = (0, 0, rz1); o.keyframe_insert("location", frame=f1); o.keyframe_insert("rotation_euler", index=2, frame=f1)
    for path in ("location", "rotation_euler"):
        fc = o.animation_data.action.fcurves
        for c in fc:
            if c.data_path == path:
                for kp in c.keyframe_points:
                    if kp.co[0] == f0: kp.interpolation = "LINEAR" if walk else "CONSTANT"
                    elif kp.co[0] == f1: kp.interpolation = "CONSTANT"
PARK = (0, 0, -80)
def park(o, f0, f1): fixed(o, f0, f1, PARK)
def heading(dx, dy): return math.atan2(dx, -dy)       # facing direction for a root rotation about z (0 = facing -Y, + turns toward +x)
# ---- cast ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
VANCE = make_leo("vance", hoodie=(0.55, 0.04, 0.08), skin=(0.62, 0.34, 0.2), hair="slick", hair_color=(0.3, 0.04, 0.03), jeans_color=(0.08, 0.04, 0.1), scale=1.28, brow_w=1.5, trim=(0.95, 0.75, 0.15))
TEACH = make_leo("teacher", hoodie=(0.25, 0.45, 0.3), skin=(0.78, 0.5, 0.35), hair="slick", hair_color=(0.55, 0.55, 0.58), jeans_color=(0.2, 0.18, 0.22), scale=1.15, brow_w=2.4)
SOPH = make_leo("sophomore", hoodie=(0.2, 0.4, 0.8), skin=(0.85, 0.6, 0.45), hair="spiky", hair_color=(0.8, 0.45, 0.1), jeans_color=(0.15, 0.15, 0.2), scale=1.08)
FAN = make_leo("fan", hoodie=(0.85, 0.15, 0.15), skin=(0.7, 0.45, 0.3), hair="spiky", hair_color=(0.1, 0.07, 0.05), scale=1.05, brow_w=1.3)
CAST = {"L": L, "V": VANCE, "T": TEACH, "S": SOPH, "F": FAN}
for c in CAST.values(): park(c.root, 1, FR)
for c in (VANCE, TEACH, SOPH, FAN): e5.auto_blink(c.lids, 1, FR, 30, seed=hash(c.root.name) % 50, gap=(2.0, 3.0)); e5.idle_breathing(c.breath)
e5.auto_blink(L.lids, 1, FR, 30, seed=4, gap=(2.0, 3.0)); e5.idle_breathing(L.breath)
def ease_all():
    for c in CAST.values():
        for ob in (c.head_pivot, c.torso, c.sh["L"], c.sh["R"], c.el["L"], c.el["R"], c.mouth_shape, c.mouth, *c.brows, *c.eyes, *c.hip.values(), *c.knee.values()): e5.overshoot(ob, 1.5)
def relaxed(c, f, **k): body(c, f, **({"twist": -0.08, "tilt": 0.04, "head_lean": 0.06, "stance": 0.12, "kL": 0.06, "kR": 0.18} | k))
def idle_arms(c, f): arm(c, "L", f, y=0.12, x=-0.1, e=-0.2); arm(c, "R", f, y=-0.12, x=-0.1, e=-0.2)
for c in CAST.values():
    idle_arms(c, 1); relaxed(c, 1); brows(c, 1, "neutral"); mouth_shape(c, 1, "flat"); head(c, 1, 0.0, 0.0)
# ---- sets: classroom (x 40), hallway (x 80), tunnel (y -26..-6), stands, snack stand, stadium clock -------------------------------------------------------------------
def box(name, m, loc, size, parent=None): return prim("cube", name, m, loc, size, parent, 0.0)
FLOOR_C, WALL_C = mat("cfloor", (0.35, 0.25, 0.2), 0.5), mat("cwall", (0.55, 0.62, 0.5), 0.8)
box("c_floor", FLOOR_C, (40, 0, -0.05), (12, 10, 0.1)); box("c_back", WALL_C, (40, 4.2, 2), (12, 0.2, 4)); box("c_left", WALL_C, (34, 0, 2), (0.2, 10, 4)); box("c_right", WALL_C, (46, 0, 2), (0.2, 10, 4))
box("c_board", mat("board", (0.08, 0.2, 0.15), 0.8), (38, 4.05, 2.0), (3.6, 0.06, 1.5)); box("c_desk", mat("desk", (0.5, 0.33, 0.18), 0.6), (40, 0.5, 0.375), (1.8, 0.9, 0.75))
for i in range(3): box("c_stud", mat("studdesk", (0.45, 0.3, 0.2), 0.6), (36.5 + i * 1.3, -0.3 - (i % 2) * 0.1, 0.35), (0.9, 0.6, 0.7))
candle = prim("cylinder", "candle", mat("candle", (0.9, 0.85, 0.7), 0.6), (40, 0.5, 0.86), (1, 1, 1), None, 0.012, r=0.03, d=0.22)
cflame = prim("sphere", "cflame", emit("cflame", (1.0, 0.6, 0.15), 8.0), (40, 0.5, 1.0), (0.001,) * 3, None, 0.0, r=0.05, seg=10, ring=6)
cclock = prim("cylinder", "cclock", mat("cclockm", (0.95, 0.93, 0.85), 0.5), (43.5, 4.1, 2.8), (1, 1, 1), None, 0.01, r=0.4, d=0.05); cclock.rotation_euler = (math.radians(90), 0, 0)
cmin = empty("cmin", (43.5, 4.04, 2.8)); box("cminh", mat("cminhm", (0.05, 0.05, 0.08), 0.4), (0, 0, 0.17), (0.03, 0.02, 0.34), cmin)
light("POINT", "classlight", (40, -1, 3.2), (1.0, 0.92, 0.8), 380, cutoff=10, shadow_soft_size=0.4)
HALL_F, HALL_W = mat("hfloor", (0.55, 0.5, 0.42), 0.35), mat("hwall", (0.45, 0.55, 0.5), 0.8)
box("h_floor", HALL_F, (80, 0, -0.05), (16, 8, 0.1)); box("h_back", HALL_W, (80, 3.2, 2), (16, 0.2, 4)); box("h_left", HALL_W, (72, 0, 2), (0.2, 8, 4))
LOCK = [mat(f"locker{i}", c, 0.4, 0.3) for i, c in enumerate(((0.2, 0.35, 0.6), (0.25, 0.4, 0.65)))]
door_piv = None
for i in range(12):
    x = 74.5 + i
    box(f"lockerbody{i}", LOCK[i % 2], (x, 2.95, 1.1), (0.95, 0.5, 2.2))
    if i == 5: door_piv = empty("lockerhinge", (x - 0.47, 2.68, 1.1)); box("lockerdoor", mat("lockerdoor", (0.9, 0.55, 0.1), 0.35, 0.3), (0.47, 0, 0), (0.92, 0.04, 2.1), door_piv)
    else: box(f"lockerdoor{i}", LOCK[(i + 1) % 2], (x, 2.68, 1.1), (0.92, 0.04, 2.1))
light("POINT", "halllight", (80, -1, 3.2), (0.9, 0.95, 1.0), 360, cutoff=11, shadow_soft_size=0.4)
TUN_M = mat("tunnel", (0.11, 0.1, 0.15), 0.85)
box("t_floor", TUN_M, (0, -16, -0.05), (4.4, 20, 0.1)); box("t_l", TUN_M, (-2.2, -16, 1.8), (0.3, 20, 3.6)); box("t_r", TUN_M, (2.2, -16, 1.8), (0.3, 20, 3.6)); box("t_top", TUN_M, (0, -16, 3.7), (4.8, 20, 0.2))
for y in (-22, -17, -12): light("POINT", f"tunl{y}", (0, y, 2.6), (1.0, 0.6, 0.25), 90, cutoff=6)
light("POINT", "tunnel_glow", (0, -5.2, 2.2), (1.0, 0.95, 0.85), 700, cutoff=14, shadow_soft_size=0.5)            # the bright stadium entrance
box("t_mouth_glow", emit("mouthglow", (1.0, 0.97, 0.9), 5.0), (0, -5.95, 1.6), (4.0, 0.05, 3.2))
# packed stands: tiers of stone with simple spectators (heads + bodies joined into a few meshes)
rs = random.Random(8); STONE2 = mat("stand", (0.18, 0.15, 0.26), 0.8)
for side in (-1, 1):
    for t in range(3): box(f"tier{side}{t}", STONE2, (side * (9.2 + t * 1.3), 1.0, 0.35 + t * 0.7), (1.3, 11, 0.7 + t * 1.4))
cols = [(0.85, 0.2, 0.2), (0.2, 0.5, 0.85), (0.9, 0.75, 0.2), (0.3, 0.7, 0.4), (0.7, 0.35, 0.8)]
for ci, col in enumerate(cols):
    m = mat(f"crowd{ci}", col, 0.8); hs = mat(f"crowdhead{ci}", (0.6 + 0.1 * (ci % 3), 0.4, 0.28), 0.7); objs = []
    for k in range(20):
        side = rs.choice((-1, 1)); t = rs.randint(0, 2); x = side * (9.0 + t * 1.3); y = rs.uniform(-4.2, 6.2); z = 0.7 + t * 0.7 + 0.35
        objs.append(prim("sphere", "cbody", m, (x, y, z + 0.2), (0.22, 0.2, 0.32), None, 0.0, r=1.0, seg=8, ring=6)); objs.append(prim("sphere", "chead", hs, (x, y, z + 0.62), (0.16, 0.15, 0.17), None, 0.0, r=1.0, seg=8, ring=6))
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); [x.select_set(False) for x in bpy.context.selected_objects]
SN = (5.0, 4.6)                                                                                       # the snack stand
stand_root = empty("snackstand", (SN[0], SN[1], 0))
box("sn_counter", mat("sncounter", (0.7, 0.45, 0.2), 0.6), (0, 0, 0.55), (2.4, 1.0, 1.1), stand_root); box("sn_post1", mat("snpost", (0.9, 0.9, 0.9), 0.5), (-1.1, 0.4, 1.6), (0.08, 0.08, 1.6), stand_root); box("sn_post2", mat("snpost2", (0.9, 0.9, 0.9), 0.5), (1.1, 0.4, 1.6), (0.08, 0.08, 1.6), stand_root)
box("sn_awning", mat("snawn", (0.85, 0.15, 0.15), 0.7), (0, 0.3, 2.45), (2.7, 1.3, 0.12), stand_root); box("sn_sign", emit("snsign", (1.0, 0.8, 0.2), 2.0), (0, 0.45, 2.2), (1.6, 0.05, 0.3), stand_root)
for i in range(5): prim("cone" if False else "sphere", "nacho", mat("nachom", (1.0, 0.75, 0.2), 0.6), (-0.8 + i * 0.4, 0.0, 1.2), (0.12, 0.1, 0.1), stand_root, 0.0, r=1.0, seg=8, ring=5)
sclock = prim("cylinder", "stadclock", mat("stadclockm", (0.95, 0.93, 0.85), 0.5), (0, 7.55, 5.4), (1, 1, 1), None, 0.02, r=0.9, d=0.12); sclock.rotation_euler = (math.radians(90), 0, 0)
def text3d(name, body_, loc, size, color, strength=3.0, parent=None, rot=(math.radians(90), 0, 0)):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = body_; cu.size = size; cu.align_x = "CENTER"; cu.extrude = 0.01
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.data.materials.append(emit(name + "m", color, strength))
    if parent: o.parent = parent
    return o
text3d("clock1200", "12:00", (0, 7.4, 5.4), 0.55, (0.1, 0.1, 0.12), 0.4)
bpy.context.view_layer.update()
print("sets built; frames", FR)

# ================================================================== PERFORMANCE =============================================================================================
def sec(b, t): return b + int(round(t * FPS))
GOLD, CYAN = (1.0, 0.62, 0.12), (0.1, 0.85, 1.0)
pl = {s: bpy.data.objects[f"pupil{s}"] for s in ("L", "R")}
eye = bpy.data.objects.new("eyepos", None); sc.collection.objects.link(eye); eye.parent = L.head_pivot; eye.location = (0, -0.25, 0.27)
WK = {}                                                                                  # wand rotation keys (about its length: 1.22 at his side, 3.05 pointing along the forearm)
def wand_rot(f, rx): WK[f] = rx
def watch_face(f, rx, rz, off):                                                          # dial orientation + the anchor's world offset (the watch hangs in front of the hand)
    W.rotation_euler = (rx, 0, rz); W.keyframe_insert("rotation_euler", frame=f); anchor.location = off; anchor.keyframe_insert("location", frame=f)
def brow_kill(c, f):
    for b in c.brows:
        m = b.children[0]; m.scale = (1, 1, 1); m.keyframe_insert("scale", frame=f - 1); m.scale = (0.001,) * 3; m.keyframe_insert("scale", frame=f)
def burst(name, centre, n, speed, f0, dur, size, color, strength, seed, up=0.3, gravity=1.0):
    r = random.Random(seed); m = emit(name, color, strength)
    for i in range(n):
        th, ph = r.uniform(0, 6.283), r.uniform(0.2, 1.4); v = speed * r.uniform(0.4, 1.0); vel = Vector((math.cos(th) * math.cos(ph), math.sin(th) * math.cos(ph) - 0.3, math.sin(ph) + up)) * v
        o = prim("sphere", f"{name}{i}", m, centre, (0.001,) * 3, None, 0.0, r=size * r.uniform(0.7, 1.2), seg=8, ring=5); o.scale = (0.001,) * 3; o.keyframe_insert("scale", frame=f0 - 1)
        for tt in (0.0, 0.5, 1.0):
            t = tt * dur / 30; o.location = Vector(centre) + vel * t - Vector((0, 0, 0.5 * gravity * t * t)); sv = 1.0 if tt < 1 else 0.001; o.scale = (sv,) * 3
            o.keyframe_insert("location", frame=f0 + int(tt * dur)); o.keyframe_insert("scale", frame=f0 + int(tt * dur))
def pop(o, frames, maxs=1.0):                                                            # a scale envelope: [(frame, scale), ...]
    for f, v in frames: o.scale = (v * maxs,) * 3; o.keyframe_insert("scale", frame=f)
def ball(name, parent=None, loc=(0, 0, 0), r=0.2):                                       # the layered orange / gold / white fireball
    a = prim("sphere", name, emit(name + "o", (1.0, 0.5, 0.08), 5.0), loc, (0.001,) * 3, parent, 0.0, r=r, seg=16, ring=10)
    prim("sphere", name + "g", emit(name + "g", GOLD, 9.0), (0, 0, 0), (1, 1, 1), a, 0.0, r=r * 0.72, seg=12, ring=8); prim("sphere", name + "c", emit(name + "c", (1, 0.92, 0.6), 14.0), (0, 0, 0), (1, 1, 1), a, 0.0, r=r * 0.38, seg=10, ring=6)
    prim("sphere", name + "h", emit(name + "h", (1.0, 0.35, 0.05), 2.5, 0.35), (0, 0, 0), (1, 1, 1), a, 0.0, r=r * 1.5, seg=12, ring=8)
    return a
vwand = prim("cylinder", "vwand", mat("vwandm", (0.15, 0.05, 0.05), 0.6), (0, 0, -0.09), (1, 1, 1), VANCE.hand["R"], 0.004, r=0.009, d=0.3); vwand.rotation_euler = (math.radians(180), 0, 0)
vwtip = empty("vwtip", (0, 0, 0.15), vwand); prim("sphere", "vwgem", emit("vgem", GOLD, 8.0), (0, 0, 0.16), (1, 1, 1), vwand, 0.0, r=0.016)
def face_fill():
    ff = light("AREA", "facefill", (0.5, -2.6, 1.6), (1.0, 0.88, 0.75), 28, size=2.0, size_y=2.0); e5.aim(ff, (0, -2.6, 1.1))
face_fill()

# ---- SHOT 1 [LOCKED] Leo doesn't flinch ---------------------------------------------------------------------------------------------------------------------------------
b = S(1); fixed(L.root, b, E(1), (0, 0, 0), 0.0)
arm(L, "L", b, y=0.05, x=-0.9, e=-1.2); arm(L, "R", b, y=-0.1, x=-0.15, e=-0.35); wand_rot(b, 1.22); watch_face(b, math.pi / 2, 0, (0, -0.075, 0.03))
body(L, b, twist=-0.12, tilt=0.05, head_lean=0.08, stance=0.12, kL=0.06, kR=0.22); body(L, sec(b, 1.6), twist=-0.2, tilt=0.07, lean=0.05, head_lean=0.12, stance=0.1, kL=0.05, kR=0.24)
head(L, b, 0.0, 0.0); head(L, sec(b, 0.7), -0.12, 0.0); head(L, sec(b, 1.6), 0.42, 0.0); brows(L, b, "cocky"); brows(L, sec(b, 1.6), "focused"); mouth_shape(L, sec(b, 1.0), "smirk")
for s_, p in pl.items():
    sg = -1 if s_ == "L" else 1
    for i in range(13): th = i / 12 * 2 * math.pi; p.location = (sg * -0.004 + 0.012 * math.cos(th), -0.018, 0.015 * math.sin(th)); p.keyframe_insert("location", frame=b + 22 + i * 2)
    p.location = (sg * -0.004, -0.018, -0.016); p.keyframe_insert("location", frame=b + 50); p.keyframe_insert("location", frame=E(1)); p.location = (sg * -0.004, -0.018, 0.0); p.keyframe_insert("location", frame=S(2))
fb1 = ball("fb1", None, (-5.5, 2.6, 1.0), 0.32)
for f in range(b + 4, b + 62, 2): fb1.location = (-5.5 + 11.0 * (f - b - 4) / 56, 2.6, 1.0); fb1.keyframe_insert("location", frame=f)
pop(fb1, [(b, 0.001), (b + 3, 0.001), (b + 4, 1.0), (b + 60, 1.0), (b + 61, 0.001)])
for i in range(8):
    o = prim("sphere", f"s1flame{i}", emit(f"s1fl{i}", (1.0, 0.4, 0.08), 3.0), (-6, 2.6, 1.0), (0.001,) * 3, None, 0.0, r=0.26 * (1 - i / 10), seg=8, ring=5)
    for f in range(b + 4, b + 62, 2):
        x = -5.5 + 11.0 * (f - b - 4) / 56 - 0.35 * (i + 1); o.location = (x, 2.6, 1.0 + 0.03 * i); sv = 1.0 if -6 < x < 6 else 0.001; o.scale = (sv,) * 3; o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)

# ---- SHOT 2 [RELAY] Vance flicks (dummy vaporizes), then Leo WALKS toward camera, waving, flick = tiny puff + 5:00 -----------------------------------------------------------------
b = S(2); e = E(2); mid = b + 96
dummy = prim("cylinder", "dummy", mat("dummym", (0.7, 0.55, 0.25), 0.9), (-1.7, 0.5, 0.7), (1, 1, 1), None, 0.012, r=0.12, d=1.4); prim("sphere", "dummyhead", mat("dummyh", (0.8, 0.65, 0.3), 0.9), (0, 0, 0.85), (1, 1, 1), dummy, 0.01, r=0.2)
pop(dummy, [(1, 1.0), (b + 34, 1.0), (b + 35, 0.001)])
fixed(VANCE.root, b, mid - 1, (1.9, 0.5, 0), heading(-1, 0))
arm(VANCE, "R", b, y=-0.1, x=-0.1, e=-0.3); arm(VANCE, "R", b + 16, y=-0.3, x=-0.55, e=-1.35); arm(VANCE, "R", b + 26, y=-0.6, x=-1.2, e=-0.1); arm(VANCE, "R", mid, y=-0.1, x=-0.1, e=-0.3)
body(VANCE, b, twist=0.1, tilt=0.05, stance=0.2, kL=0.1, kR=0.3); body(VANCE, b + 22, twist=-0.35, tilt=-0.08, lean=0.15, head_lean=0.1, stance=0.24, kL=0.3, kR=0.1); brows(VANCE, b, "intense"); mouth_shape(VANCE, b, "smirk")
gb = ball("gb", None, (1.2, 0.5, 1.1), 0.18)
for f, x in ((b + 27, 1.2), (b + 34, -1.6)): gb.location = (x, 0.5, 1.1); gb.keyframe_insert("location", frame=f)
pop(gb, [(b + 26, 0.001), (b + 27, 1.0), (b + 34, 1.0), (b + 35, 0.001)])
burst("dgold", (-1.7, 0.5, 0.9), 26, 2.2, b + 34, 22, 0.05, GOLD, 12.0, seed=11, up=0.8, gravity=2.0)
flash = prim("sphere", "dflash", emit("dflash", (1.0, 0.7, 0.2), 14.0), (-1.7, 0.5, 0.9), (0.001,) * 3, None, 0.0, r=0.5, seg=12, ring=8); pop(flash, [(b + 33, 0.001), (b + 36, 1.0), (b + 52, 0.001)])
fixed(L.root, mid, e, (0.0, 4.2, 0), 0.0, walk=((0.0, -0.7, 0), 0.0)); walk_cycle(L, mid, e, step=10, amp=0.5)
arm(L, "L", mid, y=0.05, x=-0.2, e=-0.3); arm(L, "R", mid, y=-0.1, x=-0.15, e=-0.35); wand_rot(mid, 1.22)
for k in range(6): arm(L, "L", mid + 30 + k * 13, y=2.1 if k % 2 == 0 else 1.65, x=0.0, e=-0.45)                       # waves at the camera while walking
arm(L, "L", mid + 118, y=0.12, x=-0.1, e=-0.2); arm(L, "R", mid + 110, y=-0.2, x=-0.55, e=-1.3); arm(L, "R", mid + 118, y=-0.4, x=-1.1, e=-0.2); wand_rot(mid + 110, 0.8); wand_rot(mid + 118, 2.0); arm(L, "R", mid + 140, y=-0.1, x=-0.15, e=-0.35); wand_rot(mid + 140, 1.22)
body(L, mid, twist=-0.1, tilt=0.05, head_lean=0.1, stance=0.14, kL=0.1, kR=0.18); body(L, mid + 118, twist=0.25, tilt=-0.08, lean=0.08, head_lean=-0.1, stance=0.2, kL=0.25, kR=0.08); body(L, e, twist=-0.1, tilt=0.05, head_lean=0.1, stance=0.14, kL=0.1, kR=0.18)
brows(L, mid, "cocky"); mouth_shape(L, mid, "grin"); head(L, mid, 0.0, 0.0)
watch_face(mid, math.pi / 2, 0, (0, -0.075, 0.03)); park(TEACH.root, 1, 1)

# ---- SHOT 3 [LOCKED] classroom: the candle, five minutes later the teacher's eyebrows ------------------------------------------------------------------------------------------
b = S(3); e = E(3)
fixed(L.root, b, e, (38.7, -0.6, 0), 2.3); arm(L, "R", b + 14, y=-0.05, x=-1.3, e=-0.55); wand_rot(b + 14, 3.05); arm(L, "R", b + 60, y=-0.1, x=-0.15, e=-0.35); wand_rot(b + 60, 1.22); arm(L, "L", b, y=0.12, x=-0.15, e=-0.25)
body(L, b, twist=0.2, tilt=0.05, head_lean=0.08, stance=0.12, kL=0.08, kR=0.2); body(L, b + 18, twist=0.32, tilt=-0.05, lean=0.1, head_lean=-0.06, stance=0.18, kL=0.28, kR=0.08); body(L, b + 70, twist=0.1, tilt=0.06, head_lean=0.12, stance=0.1, kL=0.06, kR=0.22)
brows(L, b, "focused"); brows(L, b + 70, "cocky"); mouth_shape(L, b, "set"); head(L, b, 0.05, 0.3)
cmin.rotation_euler = (0, 0, 0); cmin.keyframe_insert("rotation_euler", index=2, frame=b); cmin.rotation_euler = (0, 0, -0.5236); cmin.keyframe_insert("rotation_euler", index=2, frame=b + 60)
for kp in cmin.animation_data.action.fcurves[0].keyframe_points: kp.interpolation = "CONSTANT"
fixed(TEACH.root, b, e, (40.0, 1.7, 0), 0.0); body(TEACH, b, twist=0.0, tilt=0.03, stance=0.12); body(TEACH, b + 76, twist=0.0, tilt=0.02, lean=0.65, head_lean=0.05, stance=0.16, kL=0.2, kR=0.3); body(TEACH, b + 106, twist=0.0, tilt=0.0, lean=-0.3, head_lean=0.0, stance=0.2, kL=0.1, kR=0.1)
arm(TEACH, "L", b, y=0.1, x=-0.3, e=-0.9); arm(TEACH, "R", b, y=-0.1, x=-0.3, e=-0.9); arm(TEACH, "L", b + 100, y=1.8, x=0.0, e=-0.2); arm(TEACH, "R", b + 100, y=-1.8, x=0.0, e=-0.2)
brows(TEACH, b, "focused"); brows(TEACH, b + 106, "shocked"); mouth_shape(TEACH, b + 106, "o"); head(TEACH, b, 0.0, 0.0); head(TEACH, b + 76, 0.5, 0.0); head(TEACH, b + 106, -0.25, 0.0)
cflame.scale = (0.001,) * 3; cflame.keyframe_insert("scale", frame=b + 100); pop(cflame, [(b + 100, 0.001), (b + 104, 4.0), (b + 118, 1.6), (b + 140, 0.9)])
bx = prim("sphere", "boom3", emit("boom3", (1.0, 0.75, 0.25), 14.0), (40, 0.5, 1.1), (0.001,) * 3, None, 0.0, r=0.55, seg=12, ring=8); pop(bx, [(b + 100, 0.001), (b + 104, 1.0), (b + 118, 0.001)])
brow_kill(TEACH, b + 106); burst("soot3", (40, 0.7, 1.4), 14, 0.9, b + 104, 26, 0.05, (0.1, 0.1, 0.1), 0.2, seed=3, gravity=-0.5)
impact_pop(TEACH, b + 104); watch_face(b, math.pi / 2, 0, (0, -0.075, 0.03))

# ---- SHOT 4 [LOCKED] hallway: the locker, five minutes later the sophomore -----------------------------------------------------------------------------------------------------
b = S(4); e = E(4)
fixed(L.root, b, b + 74, (79.5, 1.9, 0), math.pi); fixed(L.root, b + 75, b + 140, (79.5, 1.9, 0), heading(-1, 0), walk=((74.0, 1.9, 0), heading(-1, 0))); park(L.root, b + 141, e)
walk_cycle(L, b + 75, b + 140, step=9); arm(L, "R", b, y=-0.1, x=-0.9, e=-0.9); arm(L, "R", b + 10, y=-0.15, x=-1.05, e=-0.7)
for k in range(5): arm(L, "R", b + 20 + k * 11, y=-0.1, x=-0.95 - 0.12 * (k % 2), e=-0.8 + 0.2 * (k % 2))                       # fiddles with the lock
arm(L, "R", b + 74, y=-0.1, x=-0.2, e=-0.3); arm(L, "L", b, y=0.12, x=-0.5, e=-0.9); body(L, b, twist=0.1, tilt=0.05, lean=0.1, head_lean=0.1, stance=0.14, kL=0.1, kR=0.18); head(L, b, 0.25, 0.0); brows(L, b, "focused"); brows(L, b + 70, "cocky")
head(L, b + 70, 0.0, 0.0); mouth_shape(L, b + 72, "smirk"); watch_face(b + 76, math.pi / 2, 0, (0, -0.075, 0.03))
park(SOPH.root, b, b + 119); fixed(SOPH.root, b + 120, b + 186, (86.0, 1.3, 0), heading(-1, 0), walk=((80.3, 1.3, 0), heading(-1, 0))); walk_cycle(SOPH, b + 120, b + 186, step=9)
fixed(SOPH.root, b + 190, b + 215, (80.3, 1.3, 0), heading(-1, 0), walk=((81.3, 0.2, 0), heading(-1, 0)))
body(SOPH, b + 187, twist=0.0, tilt=0.0, lean=0.0, stance=0.1); body(SOPH, b + 197, twist=0.0, tilt=0.5, lean=-0.8, head_lean=0.3, stance=0.4, kL=0.2, kR=0.3); arm(SOPH, "L", b + 197, y=1.9, x=0.2, e=-0.2); arm(SOPH, "R", b + 197, y=-1.9, x=0.2, e=-0.2); brows(SOPH, b + 197, "shocked"); mouth_shape(SOPH, b + 197, "o")
impact_pop(SOPH, b + 192, 1.2, 0.8); park(SOPH.root, e, e)
door_piv.rotation_euler = (0, 0, 0); door_piv.keyframe_insert("rotation_euler", index=2, frame=b + 188); door_piv.rotation_euler = (0, 0, -1.9); door_piv.keyframe_insert("rotation_euler", index=2, frame=b + 195)
e5.overshoot(door_piv, 2.0); burst("locker4", (79.6, 2.2, 1.2), 12, 1.4, b + 190, 18, 0.04, (0.9, 0.9, 0.9), 2.0, seed=9, gravity=2.0)

# ---- SHOT 5 [PULL-BACK] the tunnel walk: A+ exam, Vance smashing a pillar -------------------------------------------------------------------------------------------------------
b = S(5); e = E(5)
fixed(L.root, b, e, (0, -23.5, 0), math.pi, walk=((0, -9.5, 0), math.pi)); walk_cycle(L, b, e, step=10, amp=0.5, arm_swing=0.35)
arm(L, "R", b, y=-0.25, x=-0.45, e=-1.0); body(L, b, twist=0.06, tilt=0.04, lean=0.04, head_lean=0.08, stance=0.14, kL=0.08, kR=0.2); brows(L, b, "cocky"); mouth_shape(L, b, "smirk"); head(L, b, 0.0, 0.0); watch_face(b, math.pi / 2, 0, (0, 0.075, 0.03))
exam = prim("cube", "exam", mat("exampaper", (0.95, 0.95, 0.92), 0.8), (0, -0.06, -0.12), (0.001,) * 3, L.hand["R"], 0.004, size=1.0); exam.rotation_euler = (0.2, 0, 0)
pop(exam, [(1, 0.001), (b, 0.001), (b + 1, 1.0), (b + 230, 1.0), (b + 231, 0.001)]); exam.scale = (0.001,) * 3
for f, v in ((1, 0.001), (b, 0.001), (b + 1, 1.0), (b + 230, 1.0), (b + 231, 0.001)): exam.scale = (0.05 * v, 0.003 * v, 0.07 * v); exam.keyframe_insert("scale", frame=f)
aplus = text3d("aplus", "A+", (0, -0.075, -0.12), 0.12, (0.9, 0.1, 0.1), 2.0, parent=L.hand["R"], rot=(0.2, 0, 0))
for f, v in ((1, 0.001), (b, 0.001), (b + 1, 1.0), (b + 230, 1.0), (b + 231, 0.001)): aplus.scale = (v,) * 3; aplus.keyframe_insert("scale", frame=f)
pillar = prim("cylinder", "smashpillar", mat("smashstone", (0.3, 0.26, 0.4), 0.7), (4.2, -3.5, 1.2), (1, 1, 1), None, 0.0, r=0.35, d=2.4)
pop(pillar, [(1, 1.0), (b + 250, 1.0), (b + 251, 0.001)])
fixed(VANCE.root, b + 200, e, (3.0, -3.5, 0), heading(1, 0)); body(VANCE, b + 200, twist=0.2, tilt=0.05, stance=0.24, kL=0.2, kR=0.2); body(VANCE, b + 248, twist=-0.4, tilt=-0.1, lean=0.3, stance=0.3, kL=0.4, kR=0.1)
arm(VANCE, "R", b + 200, y=-0.2, x=-0.3, e=-0.5); arm(VANCE, "R", b + 240, y=-2.6, x=-0.1, e=-0.3); arm(VANCE, "R", b + 250, y=-0.9, x=-1.1, e=-0.1); brows(VANCE, b + 200, "intense"); mouth_shape(VANCE, b + 200, "smirk")
burst("pill5", (4.2, -3.5, 1.4), 18, 2.4, b + 251, 26, 0.09, (0.3, 0.26, 0.4), 0.3, seed=21, up=0.4, gravity=5.0)

# ---- SHOT 6 [PUNCH-IN] Vance tosses his fireball; the fan laughs and points ----------------------------------------------------------------------------------------------------------
b = S(6); e = E(6); cut6 = b + 18
fixed(VANCE.root, b, e, (0.3, 1.2, 0), 0.0); arm(VANCE, "R", b, y=-0.3, x=-0.9, e=-1.1); body(VANCE, b, twist=-0.1, tilt=0.08, lean=0.1, head_lean=0.1, stance=0.22, kL=0.12, kR=0.26); brows(VANCE, b, "intense"); mouth_shape(VANCE, b, "grin")
vb = ball("vb", VANCE.hand["R"], (0, -0.03, -0.14), 0.17)
for f, z, s_ in ((b, -0.14, 0.001), (b + 1, -0.14, 1.0), (b + 8, 0.35, 1.0), (b + 15, -0.14, 1.0), (b + 21, 0.4, 1.0), (b + 28, -0.14, 1.0), (e, -0.14, 1.0)):
    vb.location = (0, -0.03, z); vb.scale = (s_,) * 3; vb.keyframe_insert("location", frame=f); vb.keyframe_insert("scale", frame=f)
fixed(FAN.root, b, e, (-6.4, 1.5, 0.7), heading(1, -0.4)); body(FAN, b, twist=0.1, tilt=0.1, lean=0.1, head_lean=0.12, stance=0.1)
body(FAN, cut6 + 10, twist=0.2, tilt=-0.14, lean=0.55, head_lean=-0.2, stance=0.12, kL=0.25, kR=0.1); body(FAN, cut6 + 60, twist=0.15, tilt=0.14, lean=0.5, head_lean=0.2, stance=0.12, kL=0.25, kR=0.1); body(FAN, e, twist=0.2, tilt=-0.14, lean=0.55, head_lean=-0.2)
arm(FAN, "L", cut6, y=0.2, x=-1.0, e=-0.5); arm(FAN, "R", cut6, y=-0.2, x=-1.0, e=-0.5); arm(FAN, "R", cut6 + 20, y=-1.35, x=-0.35, e=-0.1)
for k in range(5): arm(FAN, "R", cut6 + 20 + 14 * k, y=-1.35 + 0.12 * (k % 2), x=-0.35, e=-0.1)
brows(FAN, cut6, "cocky"); brows(FAN, cut6 + 30, "smug"); mouth_shape(FAN, cut6, "grin"); head(FAN, cut6, 0.0, -0.3); head(FAN, cut6 + 40, -0.25, -0.3); head(FAN, cut6 + 70, 0.1, -0.3)

# ---- SHOT 7 [POV] the stadium clock reads 12:00, Vance charges ------------------------------------------------------------------------------------------------------------------
b = S(7); e = E(7)
fixed(L.root, b, e, (0, -2.6, 0), math.pi); fixed(VANCE.root, b, e, (0, 2.2, 0), 0.0); body(VANCE, b, twist=0.0, tilt=0.0, lean=0.1, head_lean=0.0, stance=0.26, kL=0.25, kR=0.25); arm(VANCE, "L", b, y=1.2, x=-0.6, e=-0.8); arm(VANCE, "R", b, y=-1.2, x=-0.6, e=-0.8)
arm(VANCE, "L", b + 60, y=2.3, x=0.0, e=-0.3); arm(VANCE, "R", b + 60, y=-2.3, x=0.0, e=-0.3); brows(VANCE, b, "intense"); mouth_shape(VANCE, b, "grin")
vcharge = ball("vcharge", None, (0, 2.2, 2.7), 0.5); pop(vcharge, [(1, 0.001), (S(7), 0.001), (S(7) + 20, 0.3), (S(7) + 80, 0.6), (E(7), 0.7), (E(8), 0.8), (E(9), 0.9), (S(10), 0.001), (E(12), 0.001), (S(13), 0.9), (S(14) + 60, 0.9), (S(14) + 62, 0.001)])
vlight = light("POINT", "vchargel", (0, 2.2, 2.7), (1.0, 0.65, 0.2), 0, cutoff=14, shadow_soft_size=0.5)
for f, v in ((1, 0), (b, 0), (b + 40, 600), (E(9), 1400), (S(10), 0), (S(13), 1400), (S(14) + 60, 1400), (S(14) + 64, 0)): vlight.data.energy = v; vlight.data.keyframe_insert("energy", frame=f)
body(L, b, twist=-0.05, tilt=0.04, head_lean=0.05, stance=0.12); arm(L, "L", b, y=0.12, x=-0.1, e=-0.2); arm(L, "R", b, y=-0.12, x=-0.1, e=-0.2); head(L, b, 0.0, 0.0); brows(L, b, "focused")

# ---- SHOT 8 [LOCKED] Leo, hand in pocket, checking his watch -----------------------------------------------------------------------------------------------------------------
b = S(8); e = E(8)
fixed(L.root, b, e, (0, -2.6, 0), -0.55); body(L, b, twist=0.12, tilt=0.05, lean=0.05, head_lean=0.1, stance=0.12, kL=0.05, kR=0.2); arm(L, "R", b, y=-0.2, x=-0.55, e=-1.05); arm(L, "L", b, y=0.1, x=-0.95, e=-1.3)
head(L, b, 0.42, 0.0); brows(L, b, "cocky"); mouth_shape(L, b, "smirk"); wand_rot(b, 1.22); watch_face(b, math.pi / 2, 0, (0, -0.075, 0.03)); fixed(VANCE.root, b, e, (0, 2.2, 0), 0.0)
body(VANCE, b, lean=0.1, stance=0.26, kL=0.25, kR=0.25); arm(VANCE, "L", b, y=2.3, x=0.0, e=-0.3); arm(VANCE, "R", b, y=-2.3, x=0.0, e=-0.3); brows(VANCE, b, "intense"); mouth_shape(VANCE, b, "grin")

# ---- SHOT 9 [PUNCH-IN] Vance laughs, fireball overhead ---------------------------------------------------------------------------------------------------------------------------
b = S(9); e = E(9)
fixed(VANCE.root, b, e, (0, 2.2, 0), 0.0); body(VANCE, b, twist=0.0, tilt=0.1, lean=-0.2, head_lean=-0.15, stance=0.28, kL=0.15, kR=0.3); body(VANCE, b + 40, twist=0.0, tilt=-0.1, lean=-0.35, head_lean=0.15, stance=0.28, kL=0.3, kR=0.15)
arm(VANCE, "L", b, y=2.3, x=0.0, e=-0.3); arm(VANCE, "R", b, y=-2.3, x=0.0, e=-0.3); brows(VANCE, b, "cocky"); mouth_shape(VANCE, b, "grin"); head(VANCE, b, -0.3, 0.0); head(VANCE, b + 40, -0.35, 0.0)
fixed(L.root, b, e, (0, -2.6, 0), math.pi)

# ---- SHOT 10 [RELAY] flashback: Leo WALKS a wide circle, flicking cyan bolts into the floor; the cross-section shows them linking ------------------------------------------------------
b = S(10); e = E(10); legA = sec(b, 5.2); NB = 20; R0 = 3.0
phis = [0.0 + 2 * math.pi * 0.92 * i / 43 for i in range(44)]                 # 44 waypoints around the arena
for i in range(43):
    f0 = b + int(i * (e - b) / 43); f1 = b + int((i + 1) * (e - b) / 43)
    p0 = (R0 * math.sin(phis[i]), 0.5 - R0 * math.cos(phis[i]), 0); p1 = (R0 * math.sin(phis[i + 1]), 0.5 - R0 * math.cos(phis[i + 1]), 0)
    fixed(L.root, f0, f1, p0, heading(p1[0] - p0[0], p1[1] - p0[1]), walk=(p1, heading(p1[0] - p0[0], p1[1] - p0[1])))
walk_cycle(L, b, e, step=9, amp=0.5, arm_swing=0.2); body(L, b, twist=-0.1, tilt=0.06, lean=0.08, head_lean=0.1, stance=0.14, kL=0.1, kR=0.2); head(L, b, 0.3, 0.0); brows(L, b, "focused"); mouth_shape(L, b, "set")
BT = [b + 14 + int(i * (e - b - 24) / NB) for i in range(NB)]
for f in BT:                                                                                            # a downward wand flick on every beat
    arm(L, "R", f - 5, y=-0.25, x=-0.55, e=-1.2); wand_rot(f - 5, 0.9); arm(L, "R", f, y=-0.35, x=-1.0, e=-0.3); wand_rot(f, 2.2); arm(L, "R", f + 5, y=-0.2, x=-0.5, e=-0.5); wand_rot(f + 5, 1.5)
park(VANCE.root, S(10), E(10)); park(L.root, e + 1, e + 1)

# ---- SHOTS 11-12 [POV] the watch ticks to 12:00; silence; the spark ----------------------------------------------------------------------------------------------------------------
b11, b12 = S(11), S(12)
fixed(L.root, b11, E(12), (0, -2.6, 0), math.pi); body(L, b11, twist=0.0, tilt=0.03, lean=0.1, head_lean=0.05, stance=0.12); arm(L, "L", b11, y=0.05, x=-1.0, e=-1.3); arm(L, "R", b11, y=-0.1, x=-0.15, e=-0.35); head(L, b11, 0.45, 0.0); brows(L, b11, "intense")
watch_face(b11, math.pi / 2 - 0.75, 0, (0, 0.075, 0.03))
spiv = empty("secpiv", (0, 0, 0.0105), W); prim("cube", "sechand", mat("sechandm", (0.9, 0.1, 0.1), 0.4), (0, 0.017, 0), (0.0009, 0.034, 0.0006), spiv, 0.0)
for f, v in ((1, 0.419), (b11 + 20, 0.419), (b11 + 21, 0.209), (b11 + 60, 0.209), (b11 + 61, 0.105), (b12 + 45, 0.105), (b12 + 46, 0.0), (FR, 0.0)): spiv.rotation_euler = (0, 0, v); spiv.keyframe_insert("rotation_euler", index=2, frame=f)
for kp in spiv.animation_data.action.fcurves[0].keyframe_points: kp.interpolation = "CONSTANT"
for f, v in ((1, 0.5236), (b11, 0.1047), (b12 + 45, 0.1047), (b12 + 46, 0.0), (FR, 0.0)): mpiv.rotation_euler = (0, 0, v); mpiv.keyframe_insert("rotation_euler", index=2, frame=f)
for kp in mpiv.animation_data.action.fcurves[0].keyframe_points: kp.interpolation = "CONSTANT"
sc.frame_set(b12 + 46); tip12 = W.matrix_world @ Vector((0, 0.033, 0.012)); burst("spark12", tip12, 22, 0.3, b12 + 46, 16, 0.0025, (0.1, 0.85, 1.0), 14.0, seed=8)

# ---- SHOT 13 [PULL-BACK] smug Leo, 20 rings ignite under Vance ------------------------------------------------------------------------------------------------------------------
b = S(13); e = E(13)
fixed(L.root, b, e, (0, -2.6, 0), math.pi); body(L, b, twist=0.12, tilt=-0.07, lean=0.05, head_lean=-0.15, stance=0.12, kL=0.04, kR=0.22); arm(L, "L", b, y=0.05, x=-1.0, e=-1.3); arm(L, "R", b, y=-0.1, x=-0.15, e=-0.35)
head(L, b, 0.0, 0.0); brows(L, b, "smug"); mouth_shape(L, b, "smirk"); mouth_shape(L, b + 36, "smirk"); fixed(VANCE.root, b, e, (0, 2.2, 0), 0.0)
body(VANCE, b, lean=-0.1, stance=0.28, kL=0.2, kR=0.2); arm(VANCE, "L", b, y=2.3, x=0.0, e=-0.3); arm(VANCE, "R", b, y=-2.3, x=0.0, e=-0.3); brows(VANCE, b, "cocky"); mouth_shape(VANCE, b, "grin"); brows(VANCE, b + 60, "shocked"); mouth_shape(VANCE, b + 60, "o")
for i, (rg, m) in enumerate(rings):
    t0 = b + 18 + int(i * 1.8)
    for f, v in ((1, 0.001), (t0 - 1, 0.001), (t0 + 4, 1.0), (b + 125, 1.0), (b + 128, 0.001), (FR, 0.001)): rg.scale = (v, v, v); rg.keyframe_insert("scale", frame=f)
    e5.overshoot(rg, 2.0)

# ---- SHOT 14 [PUNCH-IN] Leo points straight at Vance; the vortex launches him into the snack stand -----------------------------------------------------------------------------
b = S(14); e = E(14)
fixed(L.root, b, e, (0, -2.6, 0), math.pi); body(L, b, twist=0.12, tilt=-0.07, head_lean=-0.15, stance=0.12, kL=0.04, kR=0.22); body(L, b + 10, twist=-0.24, tilt=0.06, lean=0.12, head_lean=0.1, stance=0.22, kL=0.32, kR=0.08)
arm(L, "L", b, y=0.05, x=-1.0, e=-1.3); arm(L, "L", b + 14, y=0.12, x=-0.1, e=-0.2); arm(L, "R", b, y=-0.1, x=-0.15, e=-0.35); arm(L, "R", b + 14, y=-0.05, x=-1.3, e=-0.55); wand_rot(b, 1.22); wand_rot(b + 14, 3.05); wand_rot(e, 3.05)
brows(L, b, "smug"); brows(L, b + 12, "intense"); mouth_shape(L, b + 12, "set"); eyes_wide(L, b + 12, 1.12); head(L, b + 12, -0.08, 0.0)
vort = prim("cylinder", "vortex2", emit("vortex2m", CYAN, 2.4, 0.45), (0, 2.2, 0), (1, 1, 1), None, 0.0, r=0.95, d=14.0, seg=32); vort.data.transform(Matrix.Translation((0, 0, 7.0)))
vcore = prim("cylinder", "vcore2", emit("vcore2m", (0.8, 1.0, 1.0), 4.0, 0.7), (0, 2.2, 0), (1, 1, 1), None, 0.0, r=0.32, d=14.0, seg=20); vcore.data.transform(Matrix.Translation((0, 0, 7.0)))
for ob in (vort, vcore):
    for f, v in ((1, 0.001), (b + 70, 0.001), (b + 80, 1.0), (b + 120, 0.8), (b + 122, 0.001), (FR, 0.001)): ob.scale = (v, v, max(v, 0.001)); ob.keyframe_insert("scale", frame=f)
    e5.overshoot(ob, 1.7)
fixed(VANCE.root, b, b + 79, (0, 2.2, 0), 0.0)
for f, p, rz in ((b + 80, (0, 2.2, 0), 0.0), (b + 98, (2.3, 3.2, 2.6), 3.5), (b + 114, (SN[0] - 0.3, SN[1] - 0.1, 1.0), 6.0), (b + 120, (SN[0] - 0.3, SN[1] + 0.4, 0.15), 6.0)):
    VANCE.root.location = p; VANCE.root.rotation_euler = (0.6 if f > b + 95 else 0, 0, rz); VANCE.root.keyframe_insert("location", frame=f); VANCE.root.keyframe_insert("rotation_euler", frame=f)
for kp_c in VANCE.root.animation_data.action.fcurves:
    for kp in kp_c.keyframe_points:
        if kp.co[0] >= b + 80: kp.interpolation = "BEZIER"
        if kp.co[0] >= b + 122: kp.interpolation = "CONSTANT"
arm(VANCE, "L", b + 80, y=2.3, x=0.0, e=-0.3); arm(VANCE, "R", b + 80, y=-2.3, x=0.0, e=-0.3); arm(VANCE, "L", b + 92, y=2.6, x=0.3, e=-0.1); arm(VANCE, "R", b + 92, y=-2.6, x=0.3, e=-0.1); brows(VANCE, b + 80, "shocked"); mouth_shape(VANCE, b + 80, "o")
for f, rx, rzz in ((1, 0, 0), (b + 112, 0, 0), (b + 116, -0.4, 0.2), (b + 124, -0.9, 0.3), (FR, -0.9, 0.3)): stand_root.rotation_euler = (0, rx, rzz); stand_root.keyframe_insert("rotation_euler", frame=f)
burst("nachoblast", (SN[0], SN[1], 1.3), 20, 3.0, b + 116, 30, 0.08, (1.0, 0.75, 0.2), 1.5, seed=17, up=1.5, gravity=5.0)

# ---- SHOT 15 [LOCKED] snap shut, toss, catch, walk off, nachos rain --------------------------------------------------------------------------------------------------------------
b = S(15); e = E(15)
fixed(VANCE.root, b, e, (SN[0] - 0.3, SN[1] + 0.4, 0.15), 6.0); fixed(L.root, b, b + 69, (-0.8, -2.0, 0), 0.0); fixed(L.root, b + 70, e, (-0.8, -2.0, 0), heading(1, 0), walk=((3.4, -2.0, 0), heading(1, 0))); walk_cycle(L, b + 70, e, step=9)
arm(L, "L", b, y=0.05, x=-0.9, e=-1.2); body(L, b, twist=-0.1, tilt=0.05, lean=0.0, head_lean=0.12, stance=0.14, kL=0.06, kR=0.22); arm(L, "R", b, y=-0.12, x=-0.1, e=-0.3); brows(L, b, "smug"); mouth_shape(L, b, "smirk"); head(L, b, 0.0, 0.0); wand_rot(b, 1.22); watch_face(b, math.pi / 2, 0, (0, -0.075, 0.03))
lidp.rotation_euler = (math.radians(-140), 0, 0); lidp.keyframe_insert("rotation_euler", frame=b + 8); lidp.rotation_euler = (0, 0, 0); lidp.keyframe_insert("rotation_euler", frame=b + 15)
arm(L, "L", b + 18, y=0.05, x=-0.9, e=-1.2); arm(L, "L", b + 24, y=0.1, x=-1.9, e=-0.3); arm(L, "L", b + 38, y=0.1, x=-1.5, e=-0.5); arm(L, "L", b + 56, y=0.05, x=-0.9, e=-1.2); head(L, b + 38, -0.25, 0.0); head(L, b + 58, 0.1, 0.0)
for t in (b + 59,):
    for lid in L.lids:
        for f, v in ((t - 1, 1.0), (t + 1, 0.08), (t + 3, 1.0)): lid.scale[2] = v; lid.keyframe_insert("scale", index=2, frame=f)
sc.frame_set(b + 24); T0 = anchor.matrix_world.translation.copy(); sc.frame_set(b + 56); T1 = anchor.matrix_world.translation.copy()
cn = W.constraints[0]
for f, v in ((1, 1.0), (b + 23, 1.0), (b + 24, 0.0), (b + 55, 0.0), (b + 56, 1.0)): cn.influence = v; cn.keyframe_insert("influence", frame=f)
for f, p in ((b + 24, T0), (b + 40, T0.lerp(T1, 0.5) + Vector((0.0, -0.05, 0.95))), (b + 55, T1)): W.location = p; W.keyframe_insert("location", frame=f)
W.rotation_euler = (math.pi / 2, 0, 0); W.keyframe_insert("rotation_euler", frame=b + 24); W.rotation_euler = (math.pi / 2, math.radians(540), 0); W.keyframe_insert("rotation_euler", frame=b + 54)
rn = random.Random(5); nm_ = mat("nachofall", (1.0, 0.75, 0.2), 0.6)
for i in range(46):
    x, y = rn.uniform(2.8, 7.2), rn.uniform(3.4, 5.4); t0 = b + rn.randint(0, 100)
    o = prim("sphere", f"nfall{i}", nm_, (x, y, 5.0), (0.001,) * 3, None, 0.0, r=0.1, seg=6, ring=4)
    for f, z, s_ in ((1, 5.0, 0.001), (t0, 5.0, 1.0), (t0 + 36, 0.1, 1.0), (t0 + 37, 0.1, 0.001)): o.location = (x, y, z); o.scale = (s_,) * 3; o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)
# overshoot easing on every joint, wand rotation keys
for f in sorted(WK): wand.rotation_euler = (WK[f], 0, 0); wand.keyframe_insert("rotation_euler", index=0, frame=f)
e5.overshoot(wand, 1.6); ease_all()
for c in CAST.values():
    for fc in (c.root.animation_data.action.fcurves if c.root.animation_data else []):
        pass
for kp in W.animation_data.action.fcurves:
    for k in kp.keyframe_points: k.interpolation = "CONSTANT" if kp.data_path == "rotation_euler" else "BEZIER"
if anchor.animation_data:
    for fc in anchor.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = "CONSTANT"

# ================================================================== SHOT 10 FX + CAMERAS =====================================================================================================
SLX, SLY = 100.0, 0.0                                     # the floor cross-section slab (own corner of the world, so it never clips the arena or the tunnel)
prim("cube", "cut_tiles", mat("cutstone", (0.38, 0.34, 0.5), 0.4), (SLX, SLY, -0.1), (6.0, 0.9, 0.2), None, 0.0); prim("cube", "cut_bedrock", mat("bedrock", (0.07, 0.06, 0.1), 0.9), (SLX, SLY, -0.6), (6.0, 0.9, 0.8), None, 0.0)
for x in (-2, -1, 0, 1, 2): prim("cube", "cut_seam", mat("seam", (0.03, 0.03, 0.05), 0.9), (SLX + x + 0.5, SLY - 0.455, -0.1), (0.04, 0.02, 0.2), None, 0.0)
prim("cube", "cut_groove", mat("groove", (0.02, 0.02, 0.04), 0.9), (SLX, SLY - 0.455, -0.5), (6.02, 0.02, 0.14), None, 0.0)
trace_m = emit("trace", CYAN, 0.0); prim("cube", "cut_trace", trace_m, (SLX, SLY - 0.47, -0.5), (6.0, 0.02, 0.035), None, 0.0)
for x in (-1.8, -0.4, 1.0, 2.2): prim("cube", "cut_branch", trace_m, (SLX + x, SLY - 0.47, -0.62), (0.035, 0.02, 0.24), None, 0.0); prim("sphere", "cut_node", trace_m, (SLX + x, SLY - 0.47, -0.74), (1, 1, 1), None, 0.0, r=0.045, seg=10, ring=6)
for f, v in ((1, 0.0), (S(10) + 156, 0.0), (S(10) + 215, 8.0), (E(10), 10.0)): key_val(trace_m.node_tree.nodes["Emission"].inputs["Strength"], f, v)
light("POINT", "cutlight", (SLX, SLY - 1.2, -0.3), (0.5, 0.9, 1.0), 25, cutoff=5)
pulse = prim("cube", "cut_pulse", emit("pulse", (0.8, 1.0, 1.0), 28.0), (SLX - 3.2, SLY - 0.48, -0.5), (0.7, 0.04, 0.07), None, 0.0)
for f, x in ((1, -3.2), (S(10) + 190, -3.2), (S(10) + 236, 3.4), (FR, 3.4)): pulse.location = (SLX + x, SLY - 0.48, -0.5); pulse.keyframe_insert("location", frame=f)
for fc in pulse.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
bolt_m, core_m = emit("bolt", CYAN, 14.0), emit("boltc", (1, 1, 1), 30.0)
for i, f in enumerate(BT):                                                  # the 20 bolts: leg A follows the real wand tip, leg B drops each one into the slab
    sc.frame_set(f + 1); tip = wandtip.matrix_world.translation.copy()
    for mm, rr in ((bolt_m, 0.016), (core_m, 0.006)):
        o = prim("cylinder", "bolt", mm, tip, (1, 1, 1), None, 0.0, r=rr, d=1.0, seg=8); o.data.transform(Matrix.Translation((0, 0, -0.5)))
        for ff, v in ((1, 0.001), (f, 0.001), (f + 2, 1.0), (f + 8, 1.0), (f + 11, 0.001), (FR, 0.001)): o.scale = (v, v, max(v, 0.001) * max(tip.z, 0.3)); o.keyframe_insert("scale", frame=ff)
    x = -2.7 + 0.29 * i; t0 = S(10) + 156 + 3 * i
    o = prim("cylinder", "slabbolt", bolt_m, (SLX + x, SLY - 0.47, 0.9), (1, 1, 1), None, 0.0, r=0.02, d=1.0, seg=8)
    for ff, v in ((1, 0.001), (t0, 0.001), (t0 + 1, 1.0), (t0 + 6, 1.0), (t0 + 8, 0.001), (FR, 0.001)): o.scale = (v, v, max(v, 0.001) * 1.3); o.keyframe_insert("scale", frame=ff)
    if not WB: pass
def sepia(cam, text_, f0, f1):                                                      # the 11:55 AM flashback wash + caption, parented to the camera
    q = bpy.data.objects.new("sepia", None); sc.collection.objects.link(q); q.parent = cam; q.location = (0, 0, -0.35)
    pl_ = prim("cube", "sepiaq", emit("sepiam", (0.75, 0.5, 0.2), 0.3, 0.14), (0, 0, 0), (1.0, 1.9, 0.001), q, 0.0); t = text3d("flbtxt", text_, (0, -0.55, 0.0), 0.08, (1.0, 0.9, 0.6), 3.0, parent=q, rot=(0, 0, 0)); pop(q, [(1, 0.001), (f0 - 1, 0.001), (f0, 1.0), (f1, 1.0), (f1 + 1, 0.001)])
# ---- cameras: every shot is one of the five jobs, each with its viewer question -------------------------------------------------------------------------------------------------
L_eye = eye
cs.cam_locked(S(1), E(1), (0.0, -1.55, 1.0), (0.0, 0.0, 0.92), 35, "Does he even care? (the fireball is the joke, his face is the answer)")
cs.cam_relay([dict(f0=S(2), f1=mid - 1, p0=(0.2, -3.4, 1.15), p1=(0.5, -2.9, 1.15), t0=(0.1, 0.5, 1.0), t1=(0.1, 0.5, 1.0), lens=(30, 32)),
              dict(f0=mid, f1=E(2), p0=(0.4, -4.3, 1.0), p1=(0.4, -3.6, 1.0), t0=(0.0, 3.8, 1.0), t1=(0.0, -0.7, 1.0), lens=(30, 30))], "Who is the strong one here? (Vance's fire vs Leo's puff)")
cs.cam_locked(S(3), E(3), (40.0, -4.9, 1.5), (40.1, 0.6, 1.1), 30, "What happens to that candle? (the clock jumps five minutes; the teacher leans in)")
cs.cam_locked(S(4), E(4), (79.6, -3.4, 1.3), (79.6, 1.4, 1.1), 28, "What is Leo's locker going to do? (nothing, then five minutes later...)")
cs.cam_pullback(S(5), E(5), (0.0, -24.9, 1.05), (0.0, -15.2, 2.7), (0.0, -23.4, 0.9), (0.0, -6.0, 1.6), "Where is he walking? (out of the dark tunnel into the packed Grand Arena)", lens=(55, 26), dutch=(0.0, 0.0), ease="smooth")
cs.cam_punch_in(S(6), cut6 - 1, (1.8, -1.2, 1.55), (0.9, 0.0, 1.5), (0.3, 1.2, 1.3), (0.3, 1.2, 1.4), 30, 44, "Is Vance dangerous? (he tosses fire like a ball)", punch_at=S(6) + 6, punch_len=8)
cs.cam_punch_in(cut6, E(6), (-2.4, -1.0, 1.9), (-3.6, -0.3, 1.85), (-6.4, 1.5, 1.6), (-6.4, 1.5, 1.6), 32, 44, "Who believes in Leo? (nobody: the crowd laughs and points)", punch_at=cut6 + 30, punch_len=8)
cs.cam_pov(S(7), sec(S(7), 1.7), L_eye, sclock, 40, "What time is it? (the stadium clock: 12:00)", target_offset=(0, 0, 0))
cs.cam_pov(sec(S(7), 1.7) + 1, E(7), L_eye, vcharge, 40, "How big is Vance's fireball?")
cs.cam_locked(S(8), E(8), (-1.7, -4.9, 1.2), (0.1, -1.5, 1.35), 32, "Is Leo worried? (no: hand in pocket, checking his watch)")
cs.cam_punch_in(S(9), E(9), (1.1, 0.0, 1.65), (0.5, 1.0, 1.6), (0.0, 2.2, 1.55), (0.0, 2.2, 1.55), 35, 52, "How cocky is Vance? (he laughs with the fireball overhead)", punch_at=S(9) + 28, punch_len=8)
legs = cs.cam_relay([dict(f0=S(10), f1=legA - 1, follow=wandtip, offset=(0.6, -0.9, 0.2), look_offset=(0, 0, -0.35), lens=(50, 50)),
                     dict(f0=legA, f1=E(10), p0=(SLX - 1.9, SLY - 2.15, -0.4), p1=(SLX + 1.9, SLY - 2.15, -0.4), t0=(SLX - 1.0, SLY - 0.45, -0.45), t1=(SLX + 2.6, SLY - 0.45, -0.45), lens=(38, 38), ease="linear")], "What was Leo doing at 11:55? (each bolt goes into the floor and links up)")
sepia(legs[0], "11:55 AM", S(10), legA - 1); sepia(legs[1], "11:55 AM", legA, E(10))
cs.cam_pov(S(11), E(11), L_eye, W, 60, "What does the watch say? (11:59:58... 11:59:59...)", target_offset=(0, 0, 0))
cs.cam_pov(S(12), E(12), L_eye, W, 60, "What happens at 12:00? (silence, then the tick and the spark)")
cs.cam_pullback(S(13), E(13), (0.15, -1.75, 1.25), (3.4, 6.2, 2.7), (0.0, -2.6, 1.2), (0.0, 0.5, 0.5), "How big is this? (smug face -> 20 rings light up under Vance)", lens=(60, 26), dutch=(0.0, 0.15))
cs.cam_punch_in(S(14), S(14) + 66, (2.7, -3.5, 1.25), (1.4, -2.6, 1.15), (0.0, -2.6, 1.1), (0.0, -2.6, 1.15), 35, 45, "Is he really going to do it? (the wand points straight at Vance)", punch_at=S(14) + 18, punch_len=8)
cs.cam_relay([dict(f0=S(14) + 67, f1=E(14), p0=(3.0, -1.8, 1.4), p1=(3.5, -0.8, 1.5), t0=(0.0, -2.6, 1.1), t1=(0.0, 2.2, 1.1), lens=(28, 28), tease="whip")], "Where did Vance go? (the vortex launches him into the snack stand)")
cs.cam_locked(S(15), E(15), (3.0, -4.9, 1.2), (2.6, 0.5, 1.0), 28, "Was five minutes of lag really a weakness? (he walks off, nachos raining behind him)")
print(cs.shot_report())
# face fill follows the stars: a soft front light is already in the scene (facefill)
sc.frame_set(1)
if WB: e5.workbench_look(sc); e5.workbench_colors()
else: sc.render.engine = ENGINE if (ENGINE != "BLENDER_EEVEE_NEXT" or e5.NEXT) else "BLENDER_EEVEE"
if "--still" in argv:
    for f in (int(x) for x in arg("--still").split(",")):
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f"still_{f:04d}.png"); bpy.ops.render.render(write_still=True)
else:
    a, b_ = int(arg("--start-frame", 1)), min(FR, int(arg("--end-frame", FR))); sc.frame_start, sc.frame_end = a, b_
    if a <= b_: sc.render.filepath = os.path.join(OUT, "f_"); bpy.ops.render.render(animation=True)

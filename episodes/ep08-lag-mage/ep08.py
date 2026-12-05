"""Episode 8: The 5-Minute Lag Mage (Engine 5.0) staged in the five locked environments (courtyard, classroom, hallway, tunnel, arena), 15 shots locked to shot_timings.json (30 fps, 480x854).
Only the environments a requested frame needs are built (each at its own world offset; its lights, haze and sky are keyed to its own frames), so a still or a chunk renders fast.
  blender -b --python ep08.py -- --still 100,900 | --start-frame A --end-frame B | --hero [--shots 1,2,5]   [--engine BLENDER_EEVEE_NEXT|BLENDER_WORKBENCH] [--out DIR] [samples=N]
--hero renders one hero keyframe per shot (out/hero_NN.png); sheet.py stitches them into ep08-staging-sheet.jpg.   Every shot uses one of the five camera jobs with a stated viewer question."""
import sys, os, math, random, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ep08_lib import *
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d=None): return argv[argv.index(n) + 1] if n in argv else d
SP = dict(x.split("=") for x in argv if "=" in x)
OUT = arg("--out", os.path.join(HERE, "out")); os.makedirs(OUT, exist_ok=True); ENGINE = arg("--engine", "BLENDER_EEVEE_NEXT"); WB = ENGINE == "BLENDER_WORKBENCH"

# ---- hero keyframes (one per shot), tied to the narration so the beat on the still is the beat the line sells ------------------------------------------------------------------
HERO = {1: S1[1] - 6, 2: word_f("s02h", "until") + 8, 3: word_f("s03d", "burned") + 8, 4: word_f("s04b", "sophomore", end=True) + 14, 5: sec(S0[5], 0.8), 6: sec(seg_f("s06a"), 1.8), 7: word_f("s07b", "charging") + 40,
        8: seg_f("s08c") + 6, 9: seg_f("s09a") + 22, 10: word_f("s10b", "spent") + 70, 11: sec(S0[11], 2.45), 12: sec(S0[12], 1.5) + 4, 13: sec(S0[13], 4.3), 14: sec(S0[14], 2.0), 15: sec(S0[15], 6.6), 16: seg_f("h1c") + 16}
if "--hero" in argv: shots_wanted = [int(x) for x in arg("--shots", ",".join(map(str, range(1, 17)))).split(",")]; frames_wanted = [HERO[n] for n in shots_wanted]
elif "--still" in argv: frames_wanted = [int(x) for x in arg("--still").split(",")]
else: frames_wanted = list(range(int(arg("--start-frame", 1)), min(FR, int(arg("--end-frame", FR))) + 1))
IV = env_intervals(); lo_f, hi_f = min(frames_wanted), max(frames_wanted)
NEEDED = [e for e in ENV_OFF if any(a <= hi_f and b >= lo_f for a, b in IV[e])]
if "--all" in argv: NEEDED = list(ENV_OFF)

e5_leo.MOUTHS["beam"] = (1.75, 0.0, 0.0, 0.9)                                       # an exaggerated confident grin (shot 16)
# ---- scene -----------------------------------------------------------------------------------------------------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
SAMPLES = int(SP.get("samples", 32 if ("--hero" in argv or "--still" in argv) else 20))        # animation chunks use fewer samples so a 6 h Actions job never times out
RES = [int(v) for v in arg("--res", "480x854").split("x")]                                               # e.g. --res 1080x1920 (the 9:16 framing is identical at every size)
sc = e5.setup_scene(RES[0], RES[1], FPS, FR, samples=SAMPLES)
ENV = build_envs(sc, NEEDED); build_world(sc, ENV, IV); key_env_visibility(ENV, IV)
C.eevee_env(sc, vol=True, samples=SAMPLES)
if not e5.NEXT: e5.add_glare(sc, threshold=1.8, size=7, mix=-0.6, quality="MEDIUM")
sc.view_settings.exposure = float(SP.get("exposure", -0.1))
def inenv(n): return ENVOF[n]
ENVOF = {1: "courtyard", 2: "courtyard", 3: "classroom", 4: "hallway", 16: "hallway", 5: "tunnel"}; ENVOF.update({n: "arena" for n in range(6, 16)})
def usedenv(n): return ENVOF[n] in NEEDED or n in (5,) and "arena" in NEEDED

# ---- cast ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
Lc = make_leo(outline=0.012)
VANCE = make_leo("vance", hoodie=(0.55, 0.04, 0.08), skin=(0.62, 0.34, 0.2), hair="slick", hair_color=(0.3, 0.04, 0.03), jeans_color=(0.08, 0.04, 0.1), scale=1.28, brow_w=1.5, trim=(0.95, 0.75, 0.15))
TEACH = make_leo("teacher", hoodie=(0.25, 0.45, 0.3), skin=(0.78, 0.5, 0.35), hair="slick", hair_color=(0.55, 0.55, 0.58), jeans_color=(0.2, 0.18, 0.22), scale=1.15, brow_w=2.4)
SOPH = make_leo("sophomore", hoodie=(0.2, 0.4, 0.8), skin=(0.85, 0.6, 0.45), hair="spiky", hair_color=(0.8, 0.45, 0.1), jeans_color=(0.15, 0.15, 0.2), scale=1.08)
FAN = make_leo("fan", hoodie=(0.85, 0.15, 0.15), skin=(0.7, 0.45, 0.3), hair="spiky", hair_color=(0.1, 0.07, 0.05), scale=1.05, brow_w=1.3)
EX = [make_leo(f"extra{i}", hoodie=h, skin=s_, hair=hr, hair_color=hc, jeans_color=(0.15, 0.15, 0.25), scale=sc_) for i, (h, s_, hr, hc, sc_) in enumerate((((0.2, 0.6, 0.45), (0.8, 0.55, 0.4), "spiky", (0.1, 0.1, 0.12), 1.05), ((0.6, 0.25, 0.7), (0.55, 0.32, 0.2), "curly", (0.05, 0.04, 0.04), 1.0),
      ((0.9, 0.5, 0.15), (0.85, 0.6, 0.45), "spiky", (0.5, 0.3, 0.1), 1.08), ((0.25, 0.35, 0.65), (0.7, 0.45, 0.3), "slick", (0.1, 0.07, 0.05), 1.02)))]
CAST = [Lc, VANCE, TEACH, SOPH, FAN, *EX]
# Vance's headband: a gold ring hugging the hair line, flush against the forehead (parented to the head pivot so it can never float)
prim("torus", "headband", e5.mat("band", (0.95, 0.75, 0.15), 0.35, 0.8), (0, 0.028, 0.385), (0.222, 0.208, 0.13), VANCE.head_pivot, 0.003, R=1.0, r=0.1, seg=36, mseg=8)
prim("sphere", "bandgem", emit("bandgem", (1.0, 0.3, 0.1), 3.0), (0, -0.18, 0.385), (1, 1, 1), VANCE.head_pivot, 0.0, r=0.02, seg=10, ring=6)
if "--noband" in argv: bpy.data.objects["headband"].hide_render = True
PR = build_watch(Lc); W_, WAND = PR["W"], PR["wand"]
PARK = (0, 0, -80)
LIN = set()
def key_root(c, f, pos, rz=0.0, lin=False):
    c.root.location = pos; c.root.rotation_euler = (0, 0, rz); c.root.keyframe_insert("location", frame=f); c.root.keyframe_insert("rotation_euler", index=2, frame=f)
    if lin: LIN.add((c.root.name, f))
import bisect
def hold_shot(n):
    """Hold every animated value to the end of shot n: without it a pose keyed early in the shot would glide toward the NEXT shot's first key across the whole shot."""
    end = S1[n]
    for o in bpy.data.objects:
        ad = o.animation_data
        if o.type == "CAMERA" or not ad or not ad.action: continue
        for fc in ad.action.fcurves:
            kps = fc.keyframe_points
            if not len(kps): continue
            fr = [k.co[0] for k in kps]; i = bisect.bisect_right(fr, end) - 1
            if i < 0 or fr[i] >= end or (i + 1 < len(fr) and fr[i + 1] <= end): continue
            if i + 1 >= len(fr) or fr[i + 1] > end: fc.keyframe_points.insert(end, kps[i].co[1], options={"FAST"}).interpolation = "CONSTANT" if o.type == "EMPTY" and False else kps[i].interpolation
def finalize():
    for c in CAST:
        ad = c.root.animation_data
        if ad and ad.action:
            for fc in ad.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "LINEAR" if (c.root.name, int(kp.co[0])) in LIN else "CONSTANT"
def heading(dx, dy): return math.atan2(dx, -dy)
def walk(c, f0, f1, p0, p1, step=11, amp=0.5, arm_swing=0.4, rz=None):
    r = heading(p1[0] - p0[0], p1[1] - p0[1]) if rz is None else rz
    key_root(c, f0, p0, r, True); key_root(c, f1, p1, r); walk_cycle(c, f0, f1, step=step, amp=amp, arm_swing=arm_swing)
RELAX = dict(twist=-0.08, tilt=0.04, head_lean=0.06, stance=0.12, kL=0.06, kR=0.18)
def pose(c, f, L=None, R=None, bd=None, hd=None, br=None, mo=None, ey=None):
    if L: arm(c, "L", f, y=L[0], x=L[1], e=L[2])
    if R: arm(c, "R", f, y=R[0], x=R[1], e=R[2])
    if bd is not None: body(c, f, **(RELAX | bd))
    if hd: head(c, f, *hd)
    if br: brows(c, f, br)
    if mo: mouth_shape(c, f, mo)
    if ey is not None: eyes_wide(c, f, ey)
IDLE_L, IDLE_R = (0.12, -0.1, -0.2), (-0.12, -0.1, -0.2)
for c in CAST: pose(c, 1, IDLE_L, IDLE_R, {}, (0.0, 0.0), "neutral", "flat", 1.0); key_root(c, 1, PARK)
def wand_rx(f, v): WAND.rotation_euler[0] = v; WAND.keyframe_insert("rotation_euler", index=0, frame=f)
wand_rx(1, 1.22)
def watch(n, show=True, opened=True, face=(0, -0.075, 0.03), rx=math.pi / 2):
    f = S0[n]; W_.scale = ((1,) * 3 if show else (0.001,) * 3); W_.keyframe_insert("scale", frame=f); W_.rotation_euler = (rx, 0, 0); W_.keyframe_insert("rotation_euler", frame=f)
    PR["anchor"].location = face; PR["anchor"].keyframe_insert("location", frame=f); PR["lidp"].rotation_euler = (math.radians(-140 if opened else 0), 0, 0); PR["lidp"].keyframe_insert("rotation_euler", frame=f)
def hands(h=0.0, m=0.0, s_=0.0, f=1):
    PR["hpiv"].rotation_euler = (0, 0, h); PR["mpiv"].rotation_euler = (0, 0, m); PR["spiv"].rotation_euler = (0, 0, s_)
    for k in ("hpiv", "mpiv", "spiv"): PR[k].keyframe_insert("rotation_euler", index=2, frame=f)
def fill(n, pos, aim, color=(1.0, 0.85, 0.7), watts=70, size=2.0, ranges=None):
    o = lamp("AREA", f"facefill{n}", pos, color, watts, size=size, size_y=size); e5.aim(o, aim); key_energy(o, ranges or [(S0[n], S1[n])], watts); return o
def place_shot(n, items):
    """Park everyone at the shot start, then put `items` [(char, pos, rz)] where the shot needs them (constant until the next shot)."""
    for c in CAST: key_root(c, S0[n], PARK)
    for c, pos, rz in items: key_root(c, S0[n], pos, rz); key_root(c, S1[n], pos, rz); pose(c, S0[n], IDLE_L, IDLE_R, {}, (0.0, 0.0), "neutral", "flat", 1.0)
for c in CAST: e5.auto_blink(c.lids, 1, FR, FPS, seed=hash(c.root.name) % 50, gap=(2.0, 3.0)); e5.idle_breathing(c.breath)
def tint(cams, color, strength=0.5, alpha=0.2):
    for cam in cams:
        q = bpy.data.objects.new("tint", None); sc.collection.objects.link(q); q.parent = cam; q.location = (0, 0, -0.4)
        prim("cube", "tintq", emit("tintm", color, strength, alpha), (0, 0, 0), (1.2, 2.2, 0.001), q, 0.0)

CB = ENV["arena"]["info"] if "arena" in ENV else None
CREST = (0.0, 3.0); AX = lambda x, y, z=0.0: P("arena", x, y, z)
SHOTLOG = []
def mark(n, job): SHOTLOG.append((n, job))

# ======================================================================================================================================== SHOT 1  courtyard PULL-BACK
if "courtyard" in ENV:
    n = 1; f0, f1 = S0[n], S1[n]; cy = lambda x, y, z=0: P("courtyard", x, y, z)
    place_shot(n, [(Lc, cy(0.4, 1.2), 0.0), (EX[0], cy(-1.9, 3.3), 0.45), (EX[1], cy(2.2, 3.9), -0.5), (EX[2], cy(-0.7, 5.8), 0.15), (EX[3], cy(3.4, 6.6), -0.4)])
    pose(Lc, f0, (0.05, -0.9, -1.2), (-0.12, -0.1, -0.2), dict(twist=-0.1, tilt=0.05, head_lean=0.08, lean=0.0), (0.38, 0.0), "cocky", "smirk"); pose(Lc, f1 - 20, (0.05, -0.95, -1.25), None, dict(twist=-0.12, head_lean=0.1), (0.42, 0.04), "cocky", "smirk")
    watch(n, True, True)
    orbs = [((0.2, 0.9, 1.0), EX[0], "R"), ((1.0, 0.3, 0.8), EX[1], "L"), ((0.4, 1.0, 0.3), EX[2], "R"), ((1.0, 0.7, 0.2), EX[3], "L")]
    for k, (col, ch, sd) in enumerate(orbs):
        y_ = -2.1 if sd == "R" else 2.1
        pose(ch, f0, (2.0, 0.0, -0.3) if sd == "L" else IDLE_L, (-2.0, 0.0, -0.3) if sd == "R" else IDLE_R, dict(twist=0.1, lean=-0.1, head_lean=0.1), (-0.25, 0.0), "cocky", "grin", 1.1)
        pose(ch, sec(f0, 1.5 + k * 0.4), (2.4, 0.0, -0.2) if sd == "L" else (0.25, -0.6, -0.5), (-2.4, 0.0, -0.2) if sd == "R" else (-0.25, -0.6, -0.5), dict(twist=-0.15, lean=0.1))
        o = prim("sphere", f"orb{k}", emit(f"orb{k}", col, 7.0), (0, 0, -0.1), (1, 1, 1), ch.hand[sd], 0.0, r=0.07, seg=12, ring=8); pop(o, [(1, 0.001), (f0, 0.001), (f0 + 2 + k * 6, 1.0), (sec(f0, 1.4 + k * 0.4), 1.5), (sec(f0, 1.6 + k * 0.4), 0.9), (f1, 1.0), (f1 + 1, 0.001)])
        lamp("POINT", f"orbl{k}", (0, 0, -0.1), col, 25, parent=ch.hand[sd], cutoff=3.0, shadow_soft_size=0.05)
        key_energy(bpy.data.objects[f"orbl{k}"], [(f0, f1)], 25)
    fill(n, cy(0.9, -1.4, 1.6), cy(0.4, 1.2, 1.1), (1.0, 0.8, 0.6), 90)
    cs.cam_pullback(f0, f1, (0.5 + ENV_OFF["courtyard"], 0.05, 1.38), (0.15 + ENV_OFF["courtyard"], -0.85, 1.5), (0.4 + ENV_OFF["courtyard"], 1.2, 1.25), (0.4 + ENV_OFF["courtyard"], 1.6, 1.15), "Is he even part of this show? (a watch and a calm face while the whole academy casts around him)", lens=(85, 38), dutch=(0.0, 0.05)); mark(n, "PULL-BACK")

# ======================================================================================================================================== SHOT 2  courtyard RELAY-RACE
    n = 2; f0, f1 = S0[n], S1[n]; cb0 = seg_f("s02d") - 6
    place_shot(n, [(VANCE, cy(1.5, 1.0), -1.35)])
    dummy = [o for o in ENV["courtyard"]["objs"] if o.name.startswith("dpost") or o.name.startswith("dtorso") or o.name.startswith("dhead") or o.name.startswith("darm") or o.name.startswith("drope") or o.name.startswith("dbase")]
    # Cut A: Vance flicks, the fireball blasts the dummy at (-2.4, 2.0) to ashes
    hit = word_f("s02c", "fireball") + 4
    pose(Vance := VANCE, f0, IDLE_L, (-0.12, -0.1, -0.35), dict(twist=0.15, stance=0.26, kL=0.12, kR=0.28), (0.05, -0.2), "intense", "smirk"); pose(VANCE, hit - 14, None, (-0.3, -0.5, -1.35), dict(twist=0.3, lean=-0.15)); pose(VANCE, hit - 7, None, (-0.5, -1.25, -0.1), dict(twist=-0.4, lean=0.2, stance=0.28)); pose(VANCE, hit + 20, None, (-0.15, -0.3, -0.4), dict(twist=-0.1))
    fb = ball("fbA", cy(1.0, 1.0, 1.25), 0.2); pop(fb, [(1, 0.001), (hit - 8, 0.001), (hit - 7, 1.0), (hit, 1.0), (hit + 1, 0.001)])
    for f_, p_ in ((hit - 7, cy(1.05, 1.0, 1.25)), (hit, cy(-2.2, 2.0, 1.1))): fb.location = p_; fb.keyframe_insert("location", frame=f_)
    blaze = ball("blaze", cy(-2.4, 2.0, 1.0), 0.35, strength=0.8); pop(blaze, [(1, 0.001), (hit, 0.001), (hit + 1, 1.0), (hit + 18, 1.3), (hit + 30, 0.001)])
    for o in dummy: pop(o, [(1, 1.0), (hit + 12, 1.0), (hit + 13, 0.001)])
    burst("ash", cy(-2.4, 2.0, 0.9), 26, 2.2, hit + 1, 40, 0.05, (0.1, 0.09, 0.08), 0.4, 11, up=0.7, gravity=1.6); burst("sparkA", cy(-2.4, 2.0, 1.0), 20, 3.0, hit + 1, 24, 0.045, GOLD, 12.0, 12, up=0.8)
    cs.cam_relay([dict(f0=f0, f1=cb0 - 1, p0=P("courtyard", 1.3, -1.9, 1.35), p1=P("courtyard", 0.3, -1.6, 1.35), t0=P("courtyard", -0.4, 1.4, 1.2), t1=P("courtyard", -0.9, 1.5, 1.2), lens=(32, 34))], "Who is the strong one here? (Vance's fireball turns the dummy to ashes)")
    # Cut B: Leo walks toward the camera, waves ("Hey, I'm Leo"), flicks: nothing, just a floating 5:00 timer
    wave_f = word_f("s02e", "hey"); flick = word_f("s02h", "nothing")
    walk(Lc, cb0, flick - 6, cy(0.0, 6.0), cy(0.1, 1.1), step=13, amp=0.42, arm_swing=0.2)
    pose(Lc, cb0, IDLE_L, IDLE_R, dict(twist=-0.05, head_lean=0.06), (0.0, 0.0), "cocky", "grin"); pose(Lc, wave_f - 4, (0.3, -0.2, -0.3)); pose(Lc, wave_f + 6, (2.1, 0.0, -0.45)); pose(Lc, wave_f + 22, (1.65, 0.0, -0.45)); pose(Lc, wave_f + 38, (2.1, 0.0, -0.45)); pose(Lc, wave_f + 56, IDLE_L)
    pose(Lc, flick - 12, None, (-0.12, -0.1, -0.35), dict(twist=0.1)); pose(Lc, flick - 4, None, (-0.25, -0.45, -1.3), dict(twist=0.2)); wand_rx(flick - 4, 3.05); pose(Lc, flick + 2, None, (-0.2, -1.2, -0.1), dict(twist=-0.15, lean=0.1), (0.05, 0.1), "intense", "set"); wand_rx(flick + 2, 2.0); pose(Lc, flick + 30, None, (-0.15, -0.3, -0.4), dict(twist=0.0), (0.0, 0.0), "cocky", "smirk"); wand_rx(flick + 30, 1.22)
    watch(n, False, False)
    burst("puff", cy(0.45, 1.1, 1.2), 10, 0.8, flick + 2, 14, 0.03, (0.3, 0.9, 1.0), 6.0, 5, up=0.2, gravity=0.2)
    fill(n, cy(0.9, -1.3, 1.7), cy(0.1, 2.0, 1.1), (1.0, 0.82, 0.64), 90)
    cs.cam_relay([dict(f0=cb0, f1=f1, p0=P("courtyard", -0.5, -2.0, 1.35), p1=P("courtyard", 0.15, -1.1, 1.4), t0=P("courtyard", 0.1, 4.0, 1.2), t1=P("courtyard", 0.1, 1.2, 1.2), lens=(40, 40))], "Where is his power? (he waves, flicks, and only a 5:00 timer appears)"); mark(n, "RELAY-RACE")

# ======================================================================================================================================== SHOT 3  classroom LOCKED
if "classroom" in ENV:
    n = 3; f0, f1 = S0[n], S1[n]; cr = lambda x, y, z=0: P("classroom", x, y, z); boom = word_f("s03d", "burned"); lit = word_f("s03d", "lit")
    place_shot(n, [(TEACH, cr(0.1, -0.05), 0.0), (Lc, cr(1.05, -0.2), -0.3)])
    pose(TEACH, f0, (0.2, -0.4, -0.7), (-0.2, -0.4, -0.7), dict(twist=0.0, lean=0.1, stance=0.1), (0.1, 0.0), "focused", "set"); pose(TEACH, lit - 6, None, None, dict(lean=0.35)); pose(TEACH, boom - 10, (0.15, -0.6, -0.55), (-0.15, -0.6, -0.55), dict(lean=0.68, head_lean=0.0), (0.45, 0.0), "focused", "set"); pose(TEACH, boom + 10, (0.3, -0.35, -0.55), (-0.3, -0.35, -0.55), dict(lean=-0.3, tilt=0.0), (-0.25, 0.0), "shocked", "o", 1.3); pose(TEACH, boom + 1, None, None, dict(lean=0.7), (0.45, 0.0), "shocked", "o", 1.25)
    for b_ in TEACH.brows:
        m_ = b_.children[0]; m_.scale = (1, 1, 1); m_.keyframe_insert("scale", frame=boom + 1); m_.scale = (0.001,) * 3; m_.keyframe_insert("scale", frame=boom + 2)
    pose(Lc, f0, IDLE_L, (-0.12, -0.1, -0.35), dict(twist=0.25, head_lean=0.08), (0.05, 0.3), "focused", "set"); pose(Lc, sec(f0, 1.0), None, (-0.2, -1.2, -0.5), None, None, "focused"); wand_rx(sec(f0, 1.0), 3.05); pose(Lc, boom + 4, None, (-0.1, -0.2, -0.4), dict(twist=0.1), (-0.1, 0.0), "shocked", "o", 1.25); wand_rx(boom + 4, 1.22)
    watch(n, False, False)
    flame_m = [o for o in ENV["classroom"]["objs"] if o.name == "flFGL"]; cand = [o for o in ENV["classroom"]["objs"] if o.name == "candFGL"]
    blast = prim("sphere", "boom3", emit("boom3", (1.0, 0.4, 0.06), 2.0), cr(0.1, -0.85, 0.95), (0.001,) * 3, None, 0.0, r=0.12, seg=12, ring=8); pop(blast, [(1, 0.001), (boom - 1, 0.001), (boom, 1.0), (boom + 6, 0.5), (boom + 10, 0.001)])
    sootm = bpy.data.materials.new("sootface"); sootm.use_nodes = True; sb = sootm.node_tree.nodes["Principled BSDF"]; sb.inputs["Base Color"].default_value = (0.01, 0.01, 0.01, 1); sb.inputs["Alpha"].default_value = 0.62; sb.inputs["Roughness"].default_value = 0.9; sootm.blend_method = "BLEND"; sootm.shadow_method = "NONE"
    for k, (px, py, pz, rr) in enumerate(((-0.13, -0.17, 0.16, 0.075), (0.13, -0.17, 0.16, 0.075), (0.0, -0.2, 0.42, 0.08), (-0.05, -0.2, 0.08, 0.06), (0.1, -0.19, 0.06, 0.05), (0.0, -0.215, 0.19, 0.035))):
        sp_ = prim("sphere", f"sootpatch{k}", sootm, (px, py, pz), (1, 0.35, 1), TEACH.head_pivot, 0.0, r=rr, seg=14, ring=8)
        for f_, v_ in ((1, 0.001), (boom, 0.001), (boom + 1, 1.0), (f1, 1.0), (f1 + 1, 0.001)): sp_.scale = (v_, 0.35 * v_, v_); sp_.keyframe_insert("scale", frame=f_)
    burst("soot3", cr(0.1, -0.85, 1.0), 12, 0.7, boom, 36, 0.025, (0.05, 0.05, 0.05), 0.15, 3, up=0.5, gravity=0.8)
    lamp("POINT", "boomlight", cr(0.1, -0.9, 1.1), (1.0, 0.6, 0.2), 140, cutoff=6); key_energy(bpy.data.objects["boomlight"], [(boom, boom + 8)], 140)
    fill(n, cr(0.8, -1.6, 1.8), cr(0.4, -0.1, 1.1), (1.0, 0.8, 0.6), 110)
    cs.cam_locked(f0, f1, cr(0.55, -2.25, 1.3), cr(0.5, -0.3, 1.05), 36, "Did the candle even light? (the teacher leans in, and five minutes of lag arrive as a blast)"); mark(n, "LOCKED")

# ======================================================================================================================================== SHOT 4  hallway LOCKED
if "hallway" in ENV:
    n = 4; f0, f1 = S0[n], S1[n]; hw = lambda x, y, z=0: P("hallway", x, y, z); TP = word_f("s04b", "sophomore", end=True)
    place_shot(n, [(SOPH, hw(1.05, 1.55), -1.2), (Lc, hw(-0.1, 2.2), math.pi), (EX[0], hw(-0.7, 6.4), 0.3), (EX[1], hw(0.7, 6.9), -0.3)])
    pose(SOPH, f0, IDLE_L, IDLE_R, dict(twist=0.0), (0.0, 0.0), "neutral", "flat"); pose(SOPH, TP - 3, None, None, None); pose(SOPH, TP + 4, (1.9, 0.2, -0.2), (-1.9, 0.2, -0.2), dict(tilt=0.5, lean=-0.9, stance=0.4, kL=0.2, kR=0.3), (0.3, 0.0), "shocked", "o", 1.4)
    key_root(SOPH, TP - 1, hw(1.05, 1.55), -1.2); key_root(SOPH, TP + 14, hw(0.05, 1.5), -1.2, False); SOPH.root.location = hw(0.05, 1.5); SOPH.root.keyframe_insert("location", frame=TP + 14); LIN.add((SOPH.root.name, TP - 1))
    walk(Lc, f0, f1, hw(-0.1, 2.2), hw(-0.1, 5.4), step=11, amp=0.45, rz=math.pi); pose(Lc, f0, (0.2, -0.3, -0.6), (-0.12, -0.1, -0.35), dict(twist=0.0), (0.0, 0.0), "neutral", "smirk")
    watch(n, False, False)
    for c_, ph in ((EX[0], 0), (EX[1], 5)):
        for k in range(8): pose(c_, f0 + ph + k * 9, (2.0, 0.0, -0.3) if k % 2 == 0 else (1.5, 0.0, -0.4), (-0.15, -0.9, -0.3) if k % 2 == 0 else (-0.3, -1.3, -0.1), dict(lean=-0.15 if k % 2 else 0.0, head_lean=0.15), (-0.2 + 0.1 * (k % 2), 0.0), "cocky", "grin")
    HNG = [o for o in ENV["hallway"]["objs"] if o.name.startswith("hinge")]; target = min(HNG, key=lambda o: (o.location.x - 1.5) ** 2 * 3 + (o.location.y - 1.8) ** 2) if HNG else None
    hh = [o for o in ENV["hallway"]["objs"] if o.name.startswith("hinge1") and abs(o.location.y - 1.31) < 0.3]
    DOOR = min([o for o in ENV["hallway"]["objs"] if o.name.startswith("hinge1")], key=lambda o: abs(o.location.y - 1.45) + (0 if o.location.y > 1.0 else 5))
    DOOR.rotation_euler = (0, 0, 0); DOOR.keyframe_insert("rotation_euler", index=2, frame=TP - 1); DOOR.rotation_euler = (0, 0, 2.1); DOOR.keyframe_insert("rotation_euler", index=2, frame=TP + 5); e5.overshoot(DOOR, 2.2)
    burst("locker4", hw(1.5, 1.4, 1.2), 22, 2.6, TP, 26, 0.045, (0.9, 0.9, 0.9), 2.0, 9, gravity=2.0); blast4 = prim("sphere", "lblast", emit("lblast", (1.0, 0.8, 0.4), 9.0), hw(1.45, 1.5, 1.1), (0.001,) * 3, None, 0.0, r=0.4, seg=10, ring=6); pop(blast4, [(1, 0.001), (TP - 1, 0.001), (TP, 1.0), (TP + 6, 0.001)])
    fill(n, hw(-0.5, -0.4, 1.9), hw(0.6, 1.6, 1.1), (0.9, 0.95, 1.0), 150)
    cs.cam_locked(f0, f1, hw(-0.45, -0.25, 1.3), hw(0.75, 2.4, 1.1), 32, "Who just got hit? (the locker finally fires, five minutes late, while everyone laughs at Leo walking away)"); mark(n, "LOCKED")

    # ---- new shot 5 (id 16): the hallway bullying beat. Vance shoves past Leo's shoulder, Leo's books hit the floor, two kids laugh, Leo calmly checks his watch
    n = 16; f0, f1 = S0[n], S1[n]; sh = seg_f("h1a", True) + 6; hb = seg_f("h1b"); hc = seg_f("h1c")
    place_shot(n, [(Lc, hw(-0.2, 2.5), 0.0), (EX[0], hw(-0.65, 6.0), 0.2), (EX[1], hw(0.75, 6.6), -0.2)])
    walk(VANCE, f0, sh, hw(0.2, 5.4), hw(0.25, 2.55), step=11, amp=0.5, arm_swing=0.2); walk(VANCE, sh, sh + 24, hw(0.25, 2.55), hw(0.78, 3.0), step=11, amp=0.4, arm_swing=0.1); key_root(VANCE, sh + 24, hw(0.78, 3.0), 0.25)
    pose(VANCE, f0, (0.2, -0.1, -0.3), (-0.2, -0.1, -0.3), dict(twist=0.0, stance=0.2, kL=0.1, kR=0.25), (0.0, 0.0), "intense", "smirk"); pose(VANCE, sh + 20, (0.2, -0.1, -0.3), (-0.3, -0.9, -1.05), dict(twist=-0.2, head_lean=0.1), (0.0, -0.35), "intense", "grin")
    vfl = ball("vflame", (0, 0, -0.03), 0.09, VANCE.hand["R"], strength=0.5); pop(vfl, [(1, 0.001), (sh + 12, 0.001), (sh + 20, 1.0), (f1, 1.0), (f1 + 1, 0.001)])
    lamp("POINT", "vflamel", (0, 0, -0.05), (1.0, 0.55, 0.15), 40, parent=VANCE.hand["R"], cutoff=3.0, shadow_soft_size=0.05); key_energy(bpy.data.objects["vflamel"], [(sh + 20, f1)], 40)
    pose(Lc, f0, (0.12, -0.95, -1.3), (-0.12, -0.95, -1.3), dict(twist=0.0, head_lean=0.06), (0.1, 0.0), "cocky", "smirk"); pose(Lc, sh - 1, None, None, None); pose(Lc, sh + 4, (0.2, -0.15, -0.3), (-0.3, -0.1, -0.3), dict(twist=-0.5, tilt=0.14, lean=-0.12, stance=0.2), (0.0, -0.1), "neutral", "set"); impact_pop(Lc, sh + 2, 1.1, 0.9)
    pose(Lc, hc - 14, (0.1, -0.2, -0.3), (-0.12, -0.1, -0.35), dict(twist=0.0, tilt=0.03, head_lean=0.08), (0.2, 0.0), "cocky", "set"); pose(Lc, hc + 4, (0.05, -0.95, -1.25), None, dict(twist=0.0, head_lean=0.18), (0.45, 0.0), "cocky", "smirk")
    watch(n, False, False); W_.scale = (0.001,) * 3; W_.keyframe_insert("scale", frame=hc - 15); W_.scale = (1, 1, 1); W_.keyframe_insert("scale", frame=hc - 14); PR["lidp"].rotation_euler = (math.radians(-140), 0, 0); PR["lidp"].keyframe_insert("rotation_euler", frame=hc - 14)
    for c_, ph in ((EX[0], 0), (EX[1], 6)):
        for k in range(10): pose(c_, hb - 6 + ph + k * 8, (2.0, 0.0, -0.3) if k % 2 == 0 else (1.4, 0.0, -0.5), (-0.2, -1.3, -0.1) if k % 2 == 0 else (-0.3, -0.5, -0.3), dict(lean=-0.2 if k % 2 else 0.0, head_lean=0.15), (-0.2 + 0.1 * (k % 2), 0.0), "cocky", "grin")
    sc.frame_set(f0 + 10); hp = (Lc.hand["L"].matrix_world.translation + Lc.hand["R"].matrix_world.translation) / 2; fl_pos = [(-0.35, 1.6), (0.15, 1.95), (-0.1, 1.3)]
    for k, (cc, (dx, dy)) in enumerate((((0.8, 0.15, 0.1), (-0.35, 1.6)), ((0.15, 0.4, 0.8), (0.2, 1.9)), ((0.9, 0.7, 0.15), (-0.05, 1.3)))):
        bk = prim("cube", f"book{k}", e5.mat(f"bookm{k}", cc, 0.7), tuple(hp + Vector((0, 0.0, 0.035 * k))), (0.22, 0.3, 0.035), None, 0.0)
        for f_, loc, rot in ((1, tuple(hp + Vector((0, 0.0, 0.035 * k))), (0, 0, 0)), (sh - 1, tuple(hp + Vector((0, 0.0, 0.035 * k))), (0, 0, 0)), (sh + 5, hw(dx * 0.6, 2.2 + dy * 0.1, 0.6), (0.9 + k, 0.4, 0.5 * k)), (sh + 12, hw(dx, dy + 0.9, 0.025), (0.0, 0.0, 0.6 * k - 0.4))):
            bk.location = loc; bk.rotation_euler = rot; bk.keyframe_insert("location", frame=f_); bk.keyframe_insert("rotation_euler", frame=f_)
    lamp("POINT", "vfl", hw(0.9, 1.2, 1.6), (1.0, 0.6, 0.25), 0.1); key_energy(bpy.data.objects["vfl"], [(sh + 20, f1)], 70)
    fill(n, hw(-0.5, -0.2, 1.9), hw(0.0, 2.4, 1.2), (0.9, 0.95, 1.0), 130)
    hold_shot(16)
    cs.cam_punch_in(f0, f1, hw(0.2, 0.1, 1.4), hw(0.25, 0.4, 1.38), hw(0.1, 2.55, 1.15), hw(0.1, 2.55, 1.2), 38, 42, "Why does Leo not react? (Vance shoves past, his books hit the floor, everyone laughs, and he just checks his watch)", punch_at=hc - 14, punch_len=10); mark(n, "PUNCH-IN")

# ======================================================================================================================================== SHOT 5  tunnel PULL-BACK + past-duel cutaways (arena)
if "tunnel" in ENV or "arena" in ENV:
    n = 5; f0, f1 = S0[n], S1[n]; b5 = seg_f("s05b"); c5 = seg_f("s05c"); d5 = seg_f("s05d"); tn = lambda x, y, z=0: P("tunnel", x, y, z)
    for c in CAST: key_root(c, f0, PARK)
    segs = []
    if "tunnel" in ENV:
        for o_ in ENV["tunnel"]["objs"]:
            if o_.name.startswith(("gbar", "gspike", "grail", "grivet")): o_.location.z += 2.45                  # the portcullis is raised out of the way: the sunlit stadium is unobstructed
        walk(Lc, f0, c5 + 40, tn(0.0, 2.6), tn(0.0, 8.6), step=12, amp=0.45, arm_swing=0.35, rz=math.pi); pose(Lc, f0, (0.12, -0.1, -0.2), (-0.15, -0.55, -1.0), dict(twist=0.05, head_lean=0.05), (0.0, 0.0), "cocky", "smirk"); watch(n, False, False)
        paper = prim("cube", "exam", e5.mat("exampaper", (0.95, 0.95, 0.92), 0.8), (0, -0.06, -0.12), (0.21, 0.004, 0.29), Lc.hand["R"], 0.0); paper.rotation_euler = (0.1, 0, 0)
        for nm, y_, rz_ in (("front", -0.0045, 0), ("back", 0.0045, math.pi)): text3d("aplus" + nm, "A+", (0, y_, 0.0), 0.1, (0.9, 0.1, 0.1), 2.0, parent=paper, rot=(math.radians(90) * (1 if nm == "front" else -1), 0, 0 if nm == "front" else math.pi), extrude=0.02)
        pop(paper, [(1, 0.001), (f0, 0.001), (c5 - 10, 0.001), (c5 - 9, 1.0), (d5, 1.0)], 1.0); paper.scale = (0.21, 0.004, 0.29)
        for f_, v in ((1, 0.001), (c5 - 10, 0.001), (c5 - 9, 1.0), (d5 - 1, 1.0), (d5, 0.001)): paper.scale = (0.21 * v, 0.004 * v, 0.29 * v); paper.keyframe_insert("scale", frame=f_)
        fill(n, tn(0.5, 1.2, 1.8), tn(0.0, 3.2, 1.2), (1.0, 0.65, 0.35), 90, ranges=[(f0, b5 - 1), (c5, d5 - 1)])
        cs.cam_pullback(f0, b5 - 1, tn(1.1, 1.1, 1.4), tn(0.3, -2.4, 1.6), tn(0.0, 3.3, 1.2), tn(0.0, 7.0, 1.4), "Where is he walking? (out of the dark tunnel, toward the roar of the stadium)", lens=(50, 34), dutch=(0.0, 0.0)); mark(n, "PULL-BACK")
    if "arena" in ENV:
        # past-duel flashback: two older students clash with beams in the middle of the arena (cutaway)
        e1, e2 = EX[0], EX[1]
        for c_, x_, rz_ in ((e1, -2.7, -math.pi / 2 + 0.1), (e2, 2.7, math.pi / 2 - 0.1)): key_root(c_, b5, AX(x_, 3.0), rz_); key_root(c_, c5 - 1, AX(x_, 3.0), rz_)
        pose(e1, b5, IDLE_L, (-0.2, -1.5, -0.2), dict(twist=0.0, stance=0.3, lean=0.15), (0.0, 0.0), "intense", "set"); pose(e2, b5, (0.2, -1.5, -0.2), IDLE_R, dict(twist=0.0, stance=0.3, lean=0.15), (0.0, 0.0), "intense", "set")
        beamA = prim("cylinder", "beamA", emit("beamA", (0.2, 0.7, 1.0), 6.0), AX(-1.35, 3.0, 1.1), (1, 1, 1), None, 0.0, r=0.07, d=2.7, seg=12); beamA.rotation_euler = (0, math.pi / 2, 0)
        beamB = prim("cylinder", "beamB", emit("beamB", (1.0, 0.45, 0.1), 6.0), AX(1.35, 3.0, 1.1), (1, 1, 1), None, 0.0, r=0.07, d=2.7, seg=12); beamB.rotation_euler = (0, math.pi / 2, 0)
        clash = prim("sphere", "clash", emit("clash", (1.0, 0.95, 0.8), 14.0), AX(0.0, 3.0, 1.1), (1, 1, 1), None, 0.0, r=0.35, seg=14, ring=8)
        for o_, v_ in ((beamA, 1), (beamB, 1), (clash, 1)): pop(o_, [(1, 0.001), (b5 + 6, 0.001), (b5 + 8, v_), (c5 - 2, v_), (c5 - 1, 0.001)])
        for k in range(10): burst(f"clsh{k}", AX(0, 3.0, 1.1), 6, 3.0, b5 + 10 + k * 14, 18, 0.04, (1.0, 0.85, 0.5), 9.0, 30 + k, up=0.5)
        lamp("POINT", "clashlight", AX(0, 3.0, 1.4), (1.0, 0.8, 0.5), 600, cutoff=9); key_energy(bpy.data.objects["clashlight"], [(b5 + 8, c5 - 1)], 600)
        # Vance smashes a stone pillar
        pil = prim("cylinder", "smashpillar", e5.mat("smashstone", (0.35, 0.3, 0.3), 0.8), AX(3.4, 4.2, 1.5), (1, 1, 1), None, 0.0, r=0.42, d=3.0, seg=14)
        sm = word_f("s05d", "power", end=True) - 4
        key_root(VANCE, d5, AX(1.9, 3.0), math.pi / 2 + 0.2); key_root(VANCE, f1, AX(1.9, 3.0), math.pi / 2 + 0.2)
        pose(VANCE, d5, IDLE_L, (-0.2, -0.3, -0.5), dict(twist=0.2, stance=0.26), (0.0, 0.0), "intense", "smirk"); pose(VANCE, sm - 14, None, (-2.6, -0.1, -0.3), dict(twist=0.5, lean=-0.2)); pose(VANCE, sm, None, (-0.7, -1.4, -0.1), dict(twist=-0.5, lean=0.3, stance=0.3)); pose(VANCE, sm + 20, None, (-0.12, -0.2, -0.4), dict(twist=0.0))
        pop(pil, [(1, 1.0), (sm, 1.0), (sm + 1, 0.001)]); burst("rocks", AX(3.4, 4.2, 1.4), 30, 3.4, sm + 1, 40, 0.1, (0.4, 0.35, 0.32), 0.3, 21, up=0.5, gravity=5.0); burst("dust", AX(3.4, 4.2, 1.0), 12, 1.2, sm + 1, 40, 0.18, (0.6, 0.55, 0.5), 0.3, 22, up=0.2, gravity=-0.2)
        fill(n, AX(-0.6, -1.0, 1.9), AX(1.9, 3.0, 1.2), (1.0, 0.75, 0.5), 120, ranges=[(d5, f1)])
        rel = [dict(f0=b5, f1=c5 - 1, p0=AX(-1.5, 0.4, 1.0), p1=AX(1.0, 0.1, 1.2), t0=AX(0, 3.0, 1.2), t1=AX(0, 3.0, 1.2), lens=(30, 32)), dict(f0=d5, f1=f1, p0=AX(-0.6, 0.3, 1.0), p1=AX(0.6, 0.5, 1.3), t0=AX(2.4, 3.4, 1.4), t1=AX(2.8, 3.8, 1.4), lens=(30, 36))]
        if "tunnel" in ENV: rel.insert(1, dict(f0=c5, f1=d5 - 1, p0=P("tunnel", 0.0, 1.2, 1.5), p1=P("tunnel", 0.0, 1.9, 1.5), t0=P("tunnel", 0.0, 3.0, 1.2), t1=P("tunnel", 0.0, 3.0, 1.2), lens=(55, 55), ease="smooth"))
        else: rel[1:1] = []
        if "tunnel" in ENV: rel[1] = dict(f0=c5, f1=d5 - 1, follow=paper, offset=(0.0, -0.55, 0.12), look_offset=(0, 0, 0), lens=(50, 50))
        cs.cam_relay(rel, "How good is this duel? (past champions clash, Leo's A+ paper, Vance smashes a pillar)"); mark(n, "RELAY (cutaways)")
        for o_ in ("clash",): pass
        tint(cs_cams := [], (1, 1, 1), 0, 1)

# ======================================================================================================================================== SHOTS 6-15  arena
if "arena" in ENV:
    # ---- shot 6: Vance on the crest, then the heckling spectator over the railing
    n = 6; f0, f1 = S0[n], S1[n]; v0 = seg_f("s06a"); cx, cyy = CREST
    place_shot(n, [(VANCE, AX(cx, cyy), -0.35), (FAN, AX(1.4, 7.65, 3.3), 0.0)])
    for o_ in ENV["arena"]["objs"]:
        if o_.name in ("fban0", "bpole0"): o_.hide_render = True
    pose(VANCE, f0, IDLE_L, (-0.25, -0.7, -1.0), dict(twist=0.15, stance=0.32, kL=0.14, kR=0.3, head_lean=0.1), (-0.05, 0.1), "cocky", "grin"); pose(VANCE, f0 + 14, None, (-0.3, -0.9, -0.5), dict(twist=-0.1, lean=0.1)); pose(VANCE, f0 + 26, None, (-0.25, -0.7, -1.0), dict(twist=0.15))
    fbV = ball("fbV", (0, 0, 0), 0.22, VANCE.root)
    for f_, p_, s_ in ((1, (0.0, -0.3, 1.25), 0.001), (f0, (0.0, -0.3, 1.25), 0.001), (f0 + 2, (0.25, -0.4, 1.1), 1.0), (f0 + 14, (0.25, -0.4, 1.55), 1.0), (f0 + 26, (0.25, -0.4, 1.12), 1.0), (v0 - 4, (0.25, -0.4, 1.12), 1.0), (v0 - 3, (0.25, -0.4, 1.12), 0.001)):
        fbV.location = p_; fbV.scale = (s_,) * 3; fbV.keyframe_insert("location", frame=f_); fbV.keyframe_insert("scale", frame=f_)
    pose(FAN, f0, (0.1, -0.6, -0.9), (-0.1, -0.6, -0.9), dict(twist=0.0, lean=0.55, stance=0.1, head_lean=0.05), (0.0, 0.0), "neutral", "flat"); pose(FAN, v0, (0.1, -0.7, -0.7), (-0.5, -1.35, -0.15), dict(twist=-0.1, lean=0.55, head_lean=-0.1), (-0.1, -0.1), "cocky", "grin", 1.1)
    for k in range(6): pose(FAN, v0 + 12 + k * 14, (0.1, -0.7, -0.7), (-0.5, -1.35, -0.15) if k % 2 == 0 else (-0.4, -1.2, -0.3), dict(lean=0.55 + 0.08 * (k % 2), head_lean=-0.1 + 0.2 * (k % 2)), (-0.15, -0.1 + 0.2 * (k % 2)), "cocky", "grin" if k % 2 == 0 else "o")
    fill(n, AX(2.6, 0.2, 1.8), AX(0, cyy, 1.2), (1.0, 0.75, 0.5), 160, ranges=[(f0, v0 - 1)]); fill(n + 100, AX(1.4, 4.2, 4.0), AX(1.4, 7.65, 4.3), (1.0, 0.8, 0.6), 160, ranges=[(v0, f1)])
    cs.cam_punch_in(f0, v0 - 1, AX(2.6, -0.4, 1.3), AX(1.9, 0.9, 1.45), AX(0, cyy, 1.35), AX(0, cyy, 1.45), 32, 44, "How cocky is he? (he tosses fire from the gold crest as if it were a ball)", punch_at=f0 + 10, punch_len=10)
    cs.cam_punch_in(v0, f1, AX(0.6, 4.3, 2.9), AX(1.0, 5.0, 3.2), AX(1.4, 7.65, 4.1), AX(1.4, 7.65, 4.2), 42, 58, "Who believes in Leo? (a spectator leans over the railing, points and laughs)", punch_at=v0 + 40, punch_len=10); mark(n, "PUNCH-IN x2")

    # ---- shot 7: POV, the stadium clock reads 12:00, Vance charges a gold fireball
    n = 7; f0, f1 = S0[n], S1[n]; noon = word_f("s07a", "noon"); chg = word_f("s07b", "charging")
    clock = prim("cylinder", "stadiumclock", e5.mat("clockface", (0.95, 0.93, 0.85), 0.5), AX(0, 9.2, 12.5), (1, 1, 1), None, 0.02, r=1.5, d=0.18, seg=40); clock.rotation_euler = (math.radians(90), 0, 0)
    ctext = text3d("clock1200", "12:00", AX(0, 9.0, 12.5), 0.62, (0.08, 0.08, 0.1), 0.6, rot=(math.radians(90), 0, 0), extrude=0.05); prim("torus", "clockrim", e5.mat("clockrimm", (0.6, 0.42, 0.1), 0.4, 0.9), AX(0, 9.12, 12.5), (1, 1, 1), None, 0.02, R=1.5, r=0.1, seg=40, mseg=8).rotation_euler = (math.radians(90), 0, 0)
    lamp("POINT", "clocklight", AX(0, 6.0, 12.5), (1.0, 0.95, 0.85), 600, cutoff=14); key_energy(bpy.data.objects["clocklight"], [(f0, f1)], 600)
    LRZ7 = heading(cx - 3.2, cyy + 1.8); FW7 = (math.sin(LRZ7) * 0.32, -math.cos(LRZ7) * 0.32, 0.2)
    place_shot(n, [(VANCE, AX(cx, cyy), -0.1), (Lc, AX(3.2, -1.8), LRZ7)])
    pose(VANCE, f0, IDLE_L, IDLE_R, dict(stance=0.34, kL=0.15, kR=0.3), (0.0, 0.0), "intense", "smirk"); pose(VANCE, chg - 20, (1.2, -0.6, -0.8), (-1.2, -0.6, -0.8), dict(lean=-0.1, stance=0.36, head_lean=-0.1)); pose(VANCE, chg + 20, (2.3, 0.0, -0.2), (-2.3, 0.0, -0.2), dict(lean=-0.25, stance=0.38, head_lean=-0.15), (-0.2, 0.0), "intense", "grin")
    pose(Lc, f0, IDLE_L, IDLE_R, dict(twist=0.0), (0.0, 0.0), "cocky", "smirk"); watch(n, False, False)
    fbB = ball("fbB", AX(cx, cyy, 2.9), 0.55, strength=1.4); pop(fbB, [(1, 0.001), (chg - 24, 0.001), (chg - 10, 0.4), (chg + 30, 1.0), (S1[8], 1.25), (S0[9], 0.001)]); lamp("POINT", "fbBlight", AX(cx, cyy - 0.4, 3.0), (1.0, 0.7, 0.2), 2500, cutoff=16, shadow_soft_size=0.4)
    for f_, v_ in ((1, 0), (chg - 24, 0), (chg - 4, 1200), (chg + 30, 2500), (S1[8], 3200), (S0[9], 0)): bpy.data.objects["fbBlight"].data.energy = v_; bpy.data.objects["fbBlight"].data.keyframe_insert("energy", frame=f_)
    key_energy(bpy.data.objects["fbBlight"], [(S0[7], S1[9])], 2500) if False else None
    hold_shot(7)
    cs.cam_pov(f0, noon + 24, Lc.head_pivot, clock, 32, "What time is it? (the stadium clock hits 12:00)", eye_offset=FW7)
    cs.cam_pov(noon + 25, f1, Lc.head_pivot, VANCE.head_pivot, 62, "How big is Vance's fireball? (a blinding gold ball swells over his head)", eye_offset=FW7, target_offset=(0, 0, 0.9)); mark(n, "POV x2")

    # ---- shot 8: wide contrast, blazing Vance left, calm Leo right with hands in pockets checking his watch
    n = 8; f0, f1 = S0[n], S1[n]
    place_shot(n, [(VANCE, AX(cx, cyy), -0.2), (Lc, AX(0.6, -0.25), 0.1)])
    pose(VANCE, f0, (2.3, 0.0, -0.2), (-2.3, 0.0, -0.2), dict(lean=-0.25, stance=0.38, head_lean=-0.15), (-0.2, 0.0), "intense", "grin"); pose(Lc, f0, (0.0, -0.32, -0.95), (0.0, -0.32, -0.95), dict(twist=0.1, tilt=0.03, head_lean=0.12, stance=0.15), (0.35, 0.0), "cocky", "smirk"); pose(Lc, seg_f("s08c"), None, None, dict(head_lean=0.22), (0.6, 0.0), "focused", "set")
    watch(n, False, False); fill(n, AX(1.2, -1.8, 1.9), AX(2.0, 0.5, 1.1), (0.9, 0.9, 1.0), 120)
    cs.cam_locked(f0, f1, AX(0.3, -2.35, 1.4), AX(0.3, 1.6, 1.3), 40, "Is Leo worried? (no: hands in pockets, a calm glance at his watch, while Vance burns)"); mark(n, "LOCKED")

    # ---- shot 9: tight on Vance's cocky grin, flames in his eyes
    n = 9; f0, f1 = S0[n], S1[n]
    place_shot(n, [(VANCE, AX(cx, cyy), 0.0)])
    pose(VANCE, f0, (2.3, 0.0, -0.2), (-2.3, 0.0, -0.2), dict(lean=-0.1, stance=0.34, head_lean=-0.12), (-0.18, 0.0), "intense", "grin"); pose(VANCE, seg_f("s09a"), None, None, dict(head_lean=-0.2), (-0.25, 0.0), "intense", "o", 1.1); pose(VANCE, seg_f("s09a") + 24, None, None, dict(head_lean=-0.1), (-0.15, 0.0), "intense", "grin")
    for s_ in ("L", "R"): o = bpy.data.objects[f"pupil{s_}"] if False else None
    for lid in VANCE.lids:
        for sx, nm_ in ((1, "flare"),): prim("sphere", f"eyeflame{lid.name}", emit(f"ef{lid.name}", (1.0, 0.55, 0.12), 6.0), (0.012, -0.03, 0.01), (1, 1, 1), lid, 0.0, r=0.012, seg=8, ring=6)
    fbC = ball("fbC", AX(cx, cyy + 0.9, 3.5), 0.4, strength=0.22); pop(fbC, [(1, 0.001), (f0 - 1, 0.001), (f0, 1.2), (f1, 1.5), (f1 + 1, 0.001)]); lamp("POINT", "fbClight", AX(cx + 0.3, cyy + 1.3, 2.5), (1.0, 0.55, 0.15), 260, cutoff=8, shadow_soft_size=0.3); key_energy(bpy.data.objects["fbClight"], [(f0, f1)], 260)
    fill(n, AX(0.7, 0.3, 1.8), AX(cx, cyy, 1.5), (1.0, 0.7, 0.45), 40)
    cs.cam_punch_in(f0, f1, AX(0.6, 0.2, 1.62), AX(0.35, 0.95, 1.58), AX(cx, cyy, 1.45), AX(cx, cyy, 1.47), 50, 70, "How cocky is Vance? (he laughs: he has no idea what is under his boots)", punch_at=seg_f("s09a") - 6, punch_len=8); mark(n, "PUNCH-IN")

    # ---- shot 10: flashback 11:55 AM, Leo circles the crest firing twenty cyan bolts into the floor; then the X-ray cross-section of the floor
    n = 10; f0, f1 = S0[n], S1[n]; cutB = word_f("s10b", "straight", 1)
    for c in CAST: key_root(c, f0, PARK)
    R_ = 2.5; th0, th1 = math.radians(150), math.radians(150 + 300); N_ = cutB - f0
    for i, f_ in enumerate(range(f0, cutB, 3)):
        th = th0 + (th1 - th0) * (f_ - f0) / N_; pos = AX(cx + R_ * math.cos(th), cyy + R_ * math.sin(th)); rz = math.atan2(-math.sin(th) * 1.0, -(math.cos(th)) * -1.0) if False else heading(-math.sin(th), math.cos(th))
        key_root(Lc, f_, pos, rz, True)
    key_root(Lc, cutB, AX(cx + R_ * math.cos(th1), cyy + R_ * math.sin(th1)), heading(-math.sin(th1), math.cos(th1)))
    walk_cycle(Lc, f0, cutB, step=11, amp=0.45, arm_swing=0.1); pose(Lc, f0, (0.12, -0.15, -0.3), (-0.12, -0.4, -0.5), dict(twist=0.0, head_lean=0.1), (0.2, 0.0), "focused", "smirk"); watch(n, False, False)
    z0 = word_f("s10b", "spent"); flicks = [z0 + int(i * (cutB - 30 - z0) / 20) for i in range(20)]
    for i, f_ in enumerate(flicks):
        pose(Lc, f_ - 4, None, (-0.15, -0.35, -0.3)); pose(Lc, f_, None, (-0.3, -0.95, -0.15), dict(lean=0.1, twist=-0.1)); wand_rx(f_ - 4, 1.22); wand_rx(f_, 3.05)
    bolts = []
    for i, f_ in enumerate(flicks):
        sc.frame_set(f_); tp = WAND.matrix_world @ Vector((0, 0, 0.15)) if False else PR["wandtip"].matrix_world.translation.copy(); h_ = max(0.2, tp.z)
        bm_ = emit(f"bolt{i}", (0.2, 0.9, 1.0), 9.0); b_ = prim("cylinder", f"bolt{i}", bm_, (tp.x, tp.y, h_ / 2), (1, 1, 1), None, 0.0, r=0.025, d=h_, seg=6)
        fl_ = prim("sphere", f"bflash{i}", emit(f"bf{i}", (0.7, 1.0, 1.0), 9.0), (tp.x, tp.y, 0.05), (0.001,) * 3, None, 0.0, r=0.28, seg=10, ring=6)
        for o_, vv in ((b_, 1.0), (fl_, 1.0)): pop(o_, [(1, 0.001), (f_ - 1, 0.001), (f_, vv), (f_ + 4, 0.001), (f_ + 5, 0.001)])
    lamp("POINT", "flashlt", AX(cx, cyy, 0.6), (0.3, 0.9, 1.0), 500, cutoff=7); key_energy(bpy.data.objects["flashlt"], [(z0, cutB - 1)], 500)
    segs = []; stepf = 30
    for k0 in range(f0, cutB, stepf):
        k1 = min(cutB - 1, k0 + stepf - 1); tha = th0 + (th1 - th0) * (k0 - f0) / N_; thb = th0 + (th1 - th0) * (k1 - f0) / N_
        pa, pb = AX(cx + 1.5 * math.cos(tha + 1.15), cyy + 1.5 * math.sin(tha + 1.15), 1.35), AX(cx + 1.5 * math.cos(thb + 1.15), cyy + 1.5 * math.sin(thb + 1.15), 1.35)
        la, lb = AX(cx + R_ * math.cos(tha), cyy + R_ * math.sin(tha), 1.0), AX(cx + R_ * math.cos(thb), cyy + R_ * math.sin(thb), 1.0); segs.append(dict(f0=k0, f1=k1, p0=pa, p1=pb, t0=la, t1=lb, lens=(36, 38), ease="linear"))
    # cut B: the floor cross-section, 20 bolts linking up underground
    SXo = (ENV_OFF["arena"] + 220, -30)
    box_ = lambda nm, m, loc, dim: C.box(nm, m, loc, dim)
    tiles = C.pmat("xtiles", (0.12, 0.11, 0.14), (0.28, 0.25, 0.25), "brick", 3.0, 0.5, 0.6, 0.15, bw=0.7, bh=0.7, mortar=(0.02, 0.02, 0.03), mort_size=0.03); bed = C.pmat("xbed", (0.05, 0.045, 0.05), (0.14, 0.12, 0.11), "noise", 5.0, 0.8, 0.9, 0.1)
    box_("x_tiles", tiles, (SXo[0], SXo[1], -0.125), (7.0, 1.0, 0.25)); box_("x_bed", bed, (SXo[0], SXo[1], -0.78), (7.0, 1.0, 1.06)); box_("x_back", C.pmat("xblack", (0.004, 0.004, 0.006), (0.01, 0.01, 0.014), "noise", 3, 0.0, 1.0, 0.0), (SXo[0], SXo[1] + 0.8, -0.3), (80.0, 0.2, 40.0))
    box_("x_floor_left", tiles, (SXo[0] - 4.9, SXo[1], -0.125), (2.8, 1.0, 0.25))
    cyan = emit("xcyan", (0.15, 0.85, 1.0), 7.0); yy = SXo[1] - 0.52
    trunk = C.box("x_trunk", cyan, (SXo[0], yy, -0.62), (6.4, 0.03, 0.045)); trunk2 = C.box("x_trunk2", cyan, (SXo[0], yy, -0.9), (6.0, 0.03, 0.03))
    pop(trunk, [(1, 0.001), (cutB, 0.001), (cutB + 4, 1.0)]); trunk.scale = (1, 1, 1)
    for i in range(20):
        x_ = SXo[0] - 2.85 + i * 0.3; bf = cutB + 4 + i * 3
        b = C.box(f"x_bolt{i}", cyan, (x_, yy, -0.27), (0.032, 0.03, 0.54)); nd = C.sphere(f"x_node{i}", cyan, (x_, yy, -0.62), 0.045, seg=8, ring=6)
        for o_ in (b, nd): o_.scale = (0.001,) * 3; o_.keyframe_insert("scale", frame=1); o_.keyframe_insert("scale", frame=bf - 1); o_.scale = (1, 1, 1); o_.keyframe_insert("scale", frame=bf)
        if i % 3 == 0:
            cx_ = C.box(f"x_cross{i}", cyan, (x_ + 0.15, yy, -0.76), (0.026, 0.026, 0.28)); cx_.scale = (0.001,) * 3; cx_.keyframe_insert("scale", frame=bf - 1); cx_.scale = (1, 1, 1); cx_.keyframe_insert("scale", frame=bf + 2)
    for k, xx in enumerate(range(-3, 4)):
        lo_ = lamp("POINT", f"xlt{k}", (SXo[0] + xx * 0.95, SXo[1] - 0.9, -0.55), (0.2, 0.85, 1.0), 40, cutoff=3.0, shadow_soft_size=0.15); key_energy(lo_, [(cutB, f1)], 40)
    fx = lamp("AREA", "xfront", (SXo[0], SXo[1] - 2.2, 0.8), (0.55, 0.7, 1.0), 120, size=5.0, size_y=2.0); e5.aim(fx, (SXo[0], SXo[1], -0.4)); key_energy(fx, [(cutB, f1)], 120)
    segs.append(dict(f0=cutB, f1=f1, p0=(SXo[0] - 2.3, SXo[1] - 2.7, -0.15), p1=(SXo[0] + 2.2, SXo[1] - 2.6, -0.2), t0=(SXo[0] - 1.6, SXo[1], -0.45), t1=(SXo[0] + 1.6, SXo[1], -0.45), lens=(36, 36), ease="linear"))
    cams10 = cs.cam_relay(segs, "What was Leo doing at 11:55? (circling the crest, firing bolts into the floor, and underground they link up)"); mark(n, "RELAY-RACE")
    tint(cams10[:-1], (0.25, 0.5, 1.0), 0.35, 0.16)
    fill(n, AX(cx, cyy - 2.0, 2.2), AX(cx, cyy, 1.0), (0.6, 0.75, 1.0), 120, ranges=[(f0, cutB - 1)])

    # ---- shot 11 (boots on the crest, macro watch 11:59:59) and 12 (12:00, the spark)
    n = 11; f0, f1 = S0[n], S1[n]; tickf = sec(f0, 2.1)
    place_shot(n, [(VANCE, AX(cx, cyy), 0.0), (Lc, AX(3.4, -0.6), 2.5)])
    pose(VANCE, f0, (2.3, 0.0, -0.2), (-2.3, 0.0, -0.2), dict(lean=-0.1, stance=0.32), (-0.1, 0.0), "intense", "grin"); pose(Lc, f0, (0.0, -1.1, -1.15), (-0.12, -0.1, -0.35), dict(twist=0.2, head_lean=0.12), (0.45, -0.15), "intense", "set")
    watch(n, True, True, face=(0.0, -0.09, 0.02)); hands(0.0028, 0.0030, 0.2094, f0); hands(0.0, 0.0017, 0.1047, tickf); hands(0.0, 0.0, 0.1047, f1)
    PR["spiv"].rotation_euler = (0, 0, 0.2094); PR["spiv"].keyframe_insert("rotation_euler", index=2, frame=tickf - 1); PR["spiv"].rotation_euler = (0, 0, 0.1047); PR["spiv"].keyframe_insert("rotation_euler", index=2, frame=tickf)
    fill(n, AX(2.5, -1.4, 2.0), AX(3.4, -0.6, 1.1), (0.9, 0.95, 1.0), 90)
    hold_shot(11)
    cs.cam_locked(f0, tickf - 1, AX(1.0, 1.7, 1.9), AX(0.0, 3.0, 0.2), 42, "Where exactly is Vance standing? (dead center on the gold crest)")
    cs.cam_pov(tickf, f1, PR["W"], PR["W"], 55, "What does the watch say? (11:59:59, one second to go)", eye_offset=(0.0, -0.17, 0.01)); mark(n, "POV x2")
    n = 12; f0, f1 = S0[n], S1[n]; T12 = sec(f0, 1.5)
    place_shot(n, [(VANCE, AX(cx, cyy), 0.0), (Lc, AX(3.4, -0.6), 2.5)]); pose(Lc, f0, (0.0, -1.1, -1.15), None, dict(twist=0.2, head_lean=0.12), (0.45, -0.15), "intense", "set"); pose(VANCE, f0, (2.3, 0.0, -0.2), (-2.3, 0.0, -0.2), dict(lean=-0.1, stance=0.32))
    watch(n, True, True, face=(0.0, -0.09, 0.02)); hands(0.0, 0.0017, 0.1047, f0); hands(0.0, 0.0, 0.1047, T12 - 1); hands(0.0, 0.0, 0.0, T12)
    spark = emit("sparkcyan", (0.3, 0.95, 1.0), 14.0)
    for i in range(14):
        a_ = i * 0.9; o = prim("cylinder", f"spk{i}", spark, (0, 0, 0), (1, 1, 1), PR["W"], 0.0, r=0.0013, d=0.03 + 0.012 * (i % 4), seg=5); o.location = (-0.009, 0.004, 0.002); o.rotation_euler = (math.pi / 2 + 0.6 * math.sin(a_), 0.5 * math.cos(a_), a_)
        for f_, v_ in ((1, 0.001), (T12 - 1, 0.001), (T12, 1.0), (T12 + 5 + i % 5, 0.001)): o.scale = (v_,) * 3; o.keyframe_insert("scale", frame=f_)
        for f_, d_ in ((T12, 0.0), (T12 + 5 + i % 5, 0.05 + 0.02 * (i % 4))): o.location = (-0.009 + d_ * math.cos(a_), 0.004 + d_ * math.sin(a_), 0.002 + d_ * 0.8); o.keyframe_insert("location", frame=f_)
    sl = lamp("POINT", "sparklight", (0, 0, 0.03), (0.3, 0.9, 1.0), 0.0, parent=PR["W"], cutoff=0.6, shadow_soft_size=0.01)
    for f_, v_ in ((1, 0.0), (T12 - 1, 0.0), (T12, 0.03), (T12 + 7, 0.0)): sl.data.energy = v_; sl.data.keyframe_insert("energy", frame=f_)
    hold_shot(12)
    cs.cam_pov(f0, f1, PR["W"], PR["W"], 60, "Does the tick land exactly on 12:00? (the second hand reaches 12 and a spark leaps off the gear)", eye_offset=(-0.012, -0.15, 0.025)); mark(n, "POV")

    # ---- shot 13: smug smirk, Dutch pull-back, 20 cyan rings ignite under Vance
    n = 13; f0, f1 = S0[n], S1[n]; rg0 = word_f("s13b", "right"); LP = (3.0, -1.7)
    place_shot(n, [(VANCE, AX(cx, cyy), 0.0), (Lc, AX(*LP), heading(cx - LP[0], cyy - LP[1]))])
    pose(Lc, f0, (0.12, -0.1, -0.3), (-0.12, -0.1, -0.35), dict(twist=0.12, head_lean=0.1), (0.05, 0.0), "smug", "smirk"); pose(Lc, rg0, None, None, dict(head_lean=0.14), None, "smug", "smirk"); watch(n, False, False)
    pose(VANCE, f0, (2.3, 0.0, -0.2), (-2.3, 0.0, -0.2), dict(lean=-0.1, stance=0.32), (-0.1, 0.0), "intense", "grin"); pose(VANCE, rg0 + 14, (0.6, -0.4, -0.5), (-0.6, -0.4, -0.5), dict(lean=0.3, head_lean=0.0), (0.7, 0.0), "shocked", "o", 1.3)
    ringm = emit("ringcyan", (0.15, 0.85, 1.0), 6.0)
    for i in range(20):
        r_ = 0.25 + i * 0.095; rg = prim("torus", f"ring{i}", ringm, AX(cx, cyy, 0.05), (1, 1, 0.2), None, 0.0, R=r_, r=0.016, seg=48, mseg=6); bf = rg0 + i * 2
        for f_, v_ in ((1, 0.001), (bf - 1, 0.001), (bf, 1.0), (S0[14] + 70, 1.0), (S0[14] + 71, 0.001)): rg.scale = (v_, v_, 0.2 * v_); rg.keyframe_insert("scale", frame=f_)
    lamp("POINT", "ringlight", AX(cx, cyy, 0.4), (0.2, 0.85, 1.0), 900, cutoff=9); key_energy(bpy.data.objects["ringlight"], [(rg0, S0[14] + 70)], 900)
    fill(n, AX(LP[0] - 1.0, LP[1] - 1.2, 1.7), AX(LP[0], LP[1], 1.1), (1.0, 0.8, 0.6), 80, ranges=[(f0, f1)])
    fd = Vector(AX(cx, cyy)) - Vector(AX(*LP)); fd.z = 0; fd.normalize()
    cs.cam_pullback(f0, f1, tuple(Vector(AX(*LP, 1.35)) + fd * 1.25), AX(LP[0] + 3.2, LP[1] - 3.0, 2.6), tuple(Vector(AX(*LP, 1.25))), AX(cx + 0.3, cyy - 0.3, 0.7), "Why is Vance panicking? (twenty cyan rings blaze under his boots)", lens=(70, 30), dutch=(0.0, 0.17)); mark(n, "PULL-BACK")

    # ---- shot 14: 3/4 front punch-in on Leo pointing his wand -> the vortex launches Vance into the snack stand, the stands erupt
    n = 14; f0, f1 = S0[n], S1[n]; pt = sec(f0, 1.4); boomf = sec(f0, 2.35)
    LP14 = (2.4, 5.5); place_shot(n, [(Lc, AX(*LP14), heading(cx - LP14[0], cyy - LP14[1])), (VANCE, AX(cx, cyy), 0.0)])
    pose(Lc, f0, (0.12, -0.1, -0.3), (-0.12, -0.1, -0.35), dict(twist=0.0, head_lean=0.1), (0.05, 0.0), "smug", "smirk"); pose(Lc, pt - 8, None, (-0.12, -0.2, -0.4), None, None, "smug"); pose(Lc, pt, None, (-0.1, -1.35, -0.12), dict(twist=-0.25, tilt=0.0, lean=0.05, head_lean=-0.05), (-0.05, 0.12), "intense", "set", 1.1); wand_rx(pt - 8, 1.22); wand_rx(pt, 3.05)
    pose(VANCE, f0, (0.4, -0.3, -0.4), (-0.4, -0.3, -0.4), dict(lean=0.3), (0.7, 0.0), "shocked", "o", 1.3); watch(n, False, False)
    # vortex: stacked spinning translucent cyan rings, fireball-free launch of Vance toward the snack stand at (-5.4, 4.7)
    vm = emit("vortexcyan", (0.15, 0.8, 1.0), 4.0, 0.45); vrt = empty("vortex", AX(cx, cyy, 0))
    for i in range(14):
        rr = 0.5 + i * 0.12; ob = prim("torus", f"vr{i}", vm, (0, 0, 0.25 + i * 0.42), (1, 1, 0.5), vrt, 0.0, R=rr, r=0.08, seg=28, mseg=6); ob.rotation_euler = (0.0, 0, i * 0.4)
    core = prim("cylinder", "vcore", emit("vcore", (0.7, 1.0, 1.0), 9.0), (0, 0, 3.2), (1, 1, 1), vrt, 0.0, r=0.35, d=6.4, seg=16); pop(vrt, [(1, 0.001), (boomf - 1, 0.001), (boomf + 4, 1.0), (f1, 1.2), (f1 + 1, 0.001)])
    vrt.rotation_euler = (0, 0, 0); vrt.keyframe_insert("rotation_euler", index=2, frame=boomf); vrt.rotation_euler = (0, 0, 25.0); vrt.keyframe_insert("rotation_euler", index=2, frame=f1)
    lamp("POINT", "vortexlt", AX(cx, cyy, 2.0), (0.2, 0.85, 1.0), 4000, cutoff=14); key_energy(bpy.data.objects["vortexlt"], [(boomf, f1)], 4000)
    key_root(VANCE, boomf, AX(cx, cyy), 0.0); key_root(VANCE, boomf + 14, AX(-1.0, cyy + 1.0, 4.5), 0.6, True); key_root(VANCE, boomf + 30, AX(-5.4, 4.7, 1.8), 1.4); LIN.add((VANCE.root.name, boomf))
    pose(VANCE, boomf + 2, (2.6, 0.0, -0.3), (-2.6, 0.0, -0.3), dict(lean=-0.5, tilt=0.4), (-0.2, 0.0), "shocked", "o", 1.4)
    snack = empty("snackgrp", AX(-5.4, 4.7, 0)); sn_objs = [o for o in ENV["arena"]["objs"] if o.name.startswith(("sn_", "awn", "awf", "bulb", "jar", "nacho"))]
    bpy.context.view_layer.update()
    for o in sn_objs: mw = o.matrix_world.copy(); o.parent = snack; o.matrix_parent_inverse = snack.matrix_world.inverted(); o.matrix_basis = mw
    for f_, rz_, rx_ in ((1, 0, 0), (boomf + 28, 0, 0), (boomf + 36, 0.15, -0.9)): snack.rotation_euler = (rx_, 0, rz_); snack.keyframe_insert("rotation_euler", frame=f_)
    burst("snack", AX(-5.4, 4.7, 1.3), 40, 3.4, boomf + 30, 40, 0.1, (1.0, 0.75, 0.2), 1.2, 41, up=0.6, gravity=4.0); burst("splintr", AX(-5.4, 4.7, 1.3), 24, 4.0, boomf + 30, 40, 0.07, (0.7, 0.45, 0.2), 0.3, 42, up=0.6, gravity=4.0)
    crowdobj = [o for o in ENV["arena"]["objs"] if o.name.startswith("crowd")]
    for o in crowdobj:
        for k in range(8): o.location = (0, 0, 0.0 if k % 2 == 0 else 0.35); o.keyframe_insert("location", frame=boomf + 20 + k * 6)
    fill(n, AX(1.6, 3.4, 1.9), AX(*LP14, 1.2), (1.0, 0.82, 0.62), 110, ranges=[(f0, boomf - 1)])
    cs.cam_punch_in(f0, boomf - 1, AX(2.23, 3.1, 1.55), AX(2.27, 3.6, 1.5), AX(2.2, 5.3, 1.15), AX(2.2, 5.3, 1.2), 36, 48, "Is he really going to do it? (the wand points straight at Vance)", punch_at=pt - 6, punch_len=8)
    cs.cam_relay([dict(f0=boomf, f1=f1, p0=AX(1.2, -2.6, 1.4), p1=AX(-0.6, -2.0, 2.0), t0=AX(cx, cyy, 1.8), t1=AX(-3.0, 4.2, 2.6), lens=(24, 24), tease="whip")], "Where did Vance go? (the vortex launches him into the snack stand, the crowd erupts)"); mark(n, "PUNCH-IN + relay")

    # ---- shot 15: watch snap, toss and catch, walk toward the camera smiling, nachos rain, the stands cheer
    n = 15; f0, f1 = S0[n], S1[n]; sn = f0 + 12
    walk(Lc, f0, f1 - 16, AX(0.6, 4.2), AX(0.1, 0.9), step=14, amp=0.38, arm_swing=0.1)
    for c in CAST:
        if c is not Lc: key_root(c, f0, PARK)
    pose(Lc, f0, (0.05, -0.9, -1.2), (-0.12, -0.1, -0.2), dict(twist=-0.1, head_lean=0.1), (0.3, 0.0), "smug", "smirk"); pose(Lc, sn, (0.1, -1.0, -1.35)); pose(Lc, sn + 10, (0.15, -0.5, -0.9)); pose(Lc, sn + 24, (0.1, -1.2, -0.5)); pose(Lc, sn + 34, (0.1, -0.9, -1.2), None, None, (-0.1, 0.0), "cocky", "beam", 1.05); pose(Lc, f1 - 20, (0.12, -0.2, -0.5), None, None, (0.0, 0.0), "cocky", "beam", 1.05); mouth_shape(Lc, sn + 20, "beam")
    watch(n, True, True, face=(0.0, -0.075, 0.03)); PR["lidp"].rotation_euler = (math.radians(-140), 0, 0); PR["lidp"].keyframe_insert("rotation_euler", frame=sn - 1); PR["lidp"].rotation_euler = (0, 0, 0); PR["lidp"].keyframe_insert("rotation_euler", frame=sn + 3); impact_pop(Lc, sn + 3)
    rng_ = random.Random(15); nm_ = emit("nachomat", (1.0, 0.7, 0.15), 1.2)
    cupm = emit("cupm", (1.0, 0.85, 0.3), 1.0)
    for i in range(120):
        x_, y_ = rng_.uniform(-1.4, 1.5), rng_.uniform(-0.2, 3.0); bf = f0 + 18 + rng_.randint(0, max(1, f1 - f0 - 60)); o = prim("cylinder", f"cup{i}", cupm, AX(x_, y_, 5.0), (0.001,) * 3, None, 0.0, r=0.07, d=0.12, seg=10) if i % 3 == 0 else prim("sphere", f"nacho{i}", nm_, AX(x_, y_, 5.0), (0.001,) * 3, None, 0.0, r=0.11, seg=6, ring=4)
        o.rotation_euler = (rng_.random() * 3, rng_.random() * 3, 0)
        for f_, z_, v_ in ((1, 5.0, 0.001), (bf - 1, 5.0, 0.001), (bf, 5.0, 1.0), (bf + 40, 0.1, 1.0), (bf + 41, 0.1, 0.001)): o.location = AX(x_, y_, z_); o.scale = (v_, v_, v_ * 0.5); o.keyframe_insert("location", frame=f_); o.keyframe_insert("scale", frame=f_)
    for o in crowdobj:
        for k in range(10): o.location = (0, 0, 0.0 if k % 2 == 0 else 0.3); o.keyframe_insert("location", frame=f0 + k * 8)
    fill(n, AX(0.9, -1.8, 1.9), AX(0.3, 1.2, 1.2), (1.0, 0.82, 0.65), 120)
    cs.cam_locked(f0, f1, AX(-0.1, -0.35, 1.2), AX(0.25, 1.6, 1.15), 42, "Was five minutes of lag really a weakness? (he snaps the watch shut and walks off smiling under raining nachos)"); mark(n, "LOCKED")

# ======================================================================================================================================== finish
for _n in S0:
    WAND.scale = ((1,) * 3 if _n in (2, 3, 10, 14) else (0.001,) * 3); WAND.keyframe_insert("scale", frame=S0[_n])
for _n in S0: hold_shot(_n)
finalize(); sc.frame_set(1)
print(cs.shot_report())
for c in CAST:
    for ob in (c.head_pivot, c.torso, c.sh["L"], c.sh["R"], c.el["L"], c.el["R"], c.mouth_shape, c.mouth, *c.brows, *c.eyes, *c.hip.values(), *c.knee.values()): e5.overshoot(ob, 1.5)
if "--dbg" in argv:
    for f_ in (1, 100, 302): sc.frame_set(f_); print("DBG", f_, tuple(round(v, 2) for v in Lc.sh["L"].rotation_euler), tuple(round(v, 2) for v in Lc.el["L"].rotation_euler), tuple(round(v, 2) for v in Lc.root.location), W_.scale[:])
if WB: e5.workbench_look(sc); e5.workbench_colors()
else: sc.render.engine = "BLENDER_EEVEE_NEXT" if (ENGINE == "BLENDER_EEVEE_NEXT" and e5.NEXT) else "BLENDER_EEVEE"
if "--hero" in argv or "--still" in argv:
    fl = [(f"hero_{n:02d}", HERO[n]) for n in shots_wanted] if "--hero" in argv else [(f"still_{f:04d}", f) for f in frames_wanted]
    for nm, f in fl:
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, nm + ".png"); bpy.ops.render.render(write_still=True); print("RENDERED", nm, f)
elif "--dry" in argv: print("DRY OK", lo_f, hi_f, NEEDED)
else:
    sc.frame_start, sc.frame_end = lo_f, hi_f; sc.render.filepath = os.path.join(OUT, "f_"); sc.render.use_overwrite = "--resume" not in argv        # --resume: frames already on disk are skipped (crash recovery)
    bpy.ops.render.render(animation=True)

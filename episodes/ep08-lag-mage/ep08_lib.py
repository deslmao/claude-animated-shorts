"""Episode 8 scene library: audio-locked timing (shot_timings.json), the five locked environments (built only when a requested frame needs them, each at its own world offset with its
lights / haze / sky keyed to its own frames), the cast (Leo, Vance + headband, teacher, sophomore, spectator, 4 extras), props (pocket watch, wand, fireball, text) and small helpers."""
import sys, os, math, json, random, importlib, bpy
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); E5 = os.path.join(HERE, "..", "..", "blender", "engine5")
sys.path.insert(0, E5)
import e5, e5_leo, camera_system as cs
from e5_leo import make_leo, arm, brows, mouth_shape, eyes_wide, head, body, walk_cycle, impact_pop, empty, prim
from environments import common as C
FPS = 30
T = json.load(open(os.path.join(HERE, "shot_timings.json")))
S0 = {s["id"]: s["start_frame"] for s in T["shots"]}; S1 = {s["id"]: s["end_frame"] for s in T["shots"]}; FR = T["total_frames"]          # keyed by the internal shot id (16 = the hallway bullying beat, shown as shot 5)
SEG = {v["clip"]: (v["start_frame"], v["end_frame"]) for s in T["shots"] for v in s["vo"]}
def seg_f(sid, end=False): return SEG[sid][1 if end else 0]
def word_f(sid, key, nth=0, end=False):
    """Frame at which a spoken word starts (or ends) inside VO clip `sid`, from the ElevenLabs word timings."""
    a = json.load(open(os.path.join(HERE, "assets", "vo", sid + ".json"))); words, cur, st, en = [], "", None, None
    for ch, s_, e_ in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if ch == " ":
            if cur: words.append((cur, st, en)); cur, st = "", None
        else:
            if st is None: st = s_
            cur += ch; en = e_
    if cur: words.append((cur, st, en))
    cl = lambda w: "".join(c for c in w.lower() if c.isalnum() or c == "'")
    w = [x for x in words if cl(x[0]).startswith(key)][nth]; return seg_f(sid) + int(round((w[2] if end else w[1]) * FPS))
def sec(f, t): return f + int(round(t * FPS))

ENV_OFF = dict(courtyard=0, classroom=300, hallway=600, tunnel=900, arena=1200)
def env_intervals():
    """Frame ranges in which each environment is the one on screen (the others' lights / haze / sky are keyed off)."""
    a5, b5, c5, d5 = S0[5], seg_f("s05b") - 1, seg_f("s05c") - 1, seg_f("s05d") - 1
    return dict(courtyard=[(S0[1], S1[2])], classroom=[(S0[3], S1[3])], hallway=[(S0[4], S1[4]), (S0[16], S1[16])],
                tunnel=[(a5, b5), (seg_f("s05c"), d5)], arena=[(seg_f("s05b"), c5), (seg_f("s05d"), S1[15])])
def P(env, x, y, z=0.0): return (ENV_OFF[env] + x, y, z)

# ---------------------------------------------------------------- build the environments needed by the requested frames
SKY = {}
def build_envs(sc, needed):
    ENV, cur = {}, [None]
    C.sky = lambda horizon, zenith, strength=1.0, lo=0.42, hi=0.85: SKY.__setitem__(cur[0], (horizon, zenith, strength, lo, hi))
    for name in needed:
        cur[0] = name; mod = importlib.import_module("environments." + name)
        before = set(bpy.data.objects); info = mod.build(sc)
        new = [o for o in bpy.data.objects if o not in before]; root = empty(f"env_{name}", (ENV_OFF[name], 0, 0))
        for o in new:
            if o.parent is None: o.parent = root
        ENV[name] = dict(info=info, root=root, objs=new)
    return ENV
def inside(ranges, f): return any(a <= f <= b for a, b in ranges)
def const_all(action):
    if action:
        for fc in action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"
def key_energy(lo, ranges, base):
    ev = {1} | {a for a, b in ranges} | {b + 1 for a, b in ranges}
    for f in sorted(ev): lo.data.energy = base if inside(ranges, f) else 0.0; lo.data.keyframe_insert("energy", frame=f)
    const_all(lo.data.animation_data.action)
def key_env_visibility(ENV, iv):
    for name, E in ENV.items():
        for o in E["objs"]:
            if o.type == "LIGHT": key_energy(o, iv[name], o.data.energy)
            elif o.name.startswith("haze"):
                for f in sorted({1} | {a for a, b in iv[name]} | {b + 1 for a, b in iv[name]}): o.hide_render = not inside(iv[name], f); o.keyframe_insert("hide_render", frame=f)
                const_all(o.animation_data.action)
def build_world(sc, ENV, iv):
    wd = sc.world; nt = wd.node_tree; bg = nt.nodes["Background"]
    tc, sp, cr = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], bg.inputs["Color"])
    ev = sorted((a, n) for n, rs in iv.items() if n in SKY for a, b in rs)
    if not ev: return
    first = SKY[ev[0][1]]; ev = [(1, ev[0][1])] + ev
    for f, n in ev:
        h, z, st, lo, hi = SKY[n]; el = cr.color_ramp.elements
        el[0].position, el[0].color, el[1].position, el[1].color = lo, (*h, 1), hi, (*z, 1); bg.inputs["Strength"].default_value = st
        for e_ in el: e_.keyframe_insert("position", frame=f); e_.keyframe_insert("color", frame=f)
        bg.inputs["Strength"].keyframe_insert("default_value", frame=f)
    const_all(nt.animation_data.action)
def find(ENV, env, prefix): return [o for o in ENV[env]["objs"] if o.name.startswith(prefix)]

# ---------------------------------------------------------------- materials / props
def emit(name, color, strength, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); em, out = t.nodes.new("ShaderNodeEmission"), t.nodes.new("ShaderNodeOutputMaterial")
    em.inputs["Color"].default_value = (*color, 1); em.inputs["Strength"].default_value = strength
    if alpha < 1:
        tr, mx = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = alpha
        t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(em.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0]); m.blend_method = "BLEND"; m.shadow_method = "NONE"
    else: t.links.new(em.outputs[0], out.inputs[0]); m.shadow_method = "NONE"
    return m
GOLD, CYAN = (1.0, 0.62, 0.12), (0.1, 0.85, 1.0)
def lamp(kind, name, loc, color, energy, parent=None, cutoff=None, **kw):
    ld = bpy.data.lights.new(name, kind); ld.color, ld.energy = color, energy
    if kind != "SUN": ld.use_shadow = False
    if cutoff: ld.use_custom_distance, ld.cutoff_distance = True, cutoff
    for k, v in kw.items(): setattr(ld, k, v)
    o = bpy.data.objects.new(name, ld); o.location = loc; bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def pop(o, frames, maxs=1.0):
    for f, v in frames: o.scale = (v * maxs,) * 3; o.keyframe_insert("scale", frame=f)
def ball(name, loc=(0, 0, 0), r=0.2, parent=None, strength=1.0):
    """The layered fireball: orange body, gold layer, hot core, translucent halo. Starts invisible (scale ~0): key its scale with pop()."""
    a = prim("sphere", name, emit(name + "o", (1.0, 0.5, 0.08), 5.0 * strength), loc, (0.001,) * 3, parent, 0.0, r=r, seg=16, ring=10)
    prim("sphere", name + "g", emit(name + "g", GOLD, 9.0 * strength), (0, 0, 0), (1, 1, 1), a, 0.0, r=r * 0.72, seg=12, ring=8); prim("sphere", name + "c", emit(name + "c", (1, 0.92, 0.6), 14.0 * strength), (0, 0, 0), (1, 1, 1), a, 0.0, r=r * 0.38, seg=10, ring=6)
    prim("sphere", name + "h", emit(name + "h", (1.0, 0.35, 0.05), 2.5 * strength, 0.35), (0, 0, 0), (1, 1, 1), a, 0.0, r=r * 1.45, seg=12, ring=8)
    return a
def text3d(name, body_, loc, size, color, strength=3.0, parent=None, rot=(math.radians(90), 0, 0), extrude=0.01):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = body_; cu.size = size; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = extrude
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.data.materials.append(emit(name + "m", color, strength))
    if parent: o.parent = parent
    return o
def burst(name, centre, n, speed, f0, dur, size, color, strength, seed, up=0.3, gravity=1.0):
    r = random.Random(seed); m = emit(name, color, strength); out = []
    for i in range(n):
        th, ph = r.uniform(0, 6.283), r.uniform(0.2, 1.4); v = speed * r.uniform(0.4, 1.0); vel = Vector((math.cos(th) * math.cos(ph), math.sin(th) * math.cos(ph) - 0.3, math.sin(ph) + up)) * v
        o = prim("sphere", f"{name}{i}", m, centre, (0.001,) * 3, None, 0.0, r=size * r.uniform(0.7, 1.2), seg=8, ring=5); o.scale = (0.001,) * 3; o.keyframe_insert("scale", frame=max(1, f0 - 1))
        for tt in (0.0, 0.5, 1.0):
            t = tt * dur / FPS; o.location = Vector(centre) + vel * t - Vector((0, 0, 0.5 * gravity * t * t)); sv = 1.0 if tt < 1 else 0.001; o.scale = (sv,) * 3
            o.keyframe_insert("location", frame=f0 + int(tt * dur)); o.keyframe_insert("scale", frame=f0 + int(tt * dur))
        out.append(o)
    return out

# ---------------------------------------------------------------- the pocket watch (skeleton gears, glass) + wand
def build_watch(Lc):
    brass, brassd = e5.mat("brass", (0.9, 0.62, 0.2), 0.28, 0.95), e5.mat("brassd", (0.55, 0.35, 0.1), 0.35, 0.9)
    def gear(name, n, r_in, r_out, thick, loc, m, parent):
        vs, da = [], 2 * math.pi / n
        for k in range(n):
            for a, r in ((0.0, r_in), (0.18, r_out), (0.5, r_out), (0.68, r_in)): vs.append((math.cos((k + a) * da) * r, math.sin((k + a) * da) * r, 0.0))
        me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [list(range(len(vs)))]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.parent = parent
        sd = o.modifiers.new("s", "SOLIDIFY"); sd.thickness = thick; sd.offset = 0; o.data.materials.append(m); return o
    W = empty("watch"); W.rotation_euler = (math.radians(90), 0, 0)
    prim("cylinder", "case", brass, (0, 0, -0.008), (1, 1, 1), W, 0.003, r=0.042, d=0.016, seg=40); prim("cylinder", "plate", brassd, (0, 0, -0.005), (1, 1, 1), W, 0.0, r=0.034, d=0.002, seg=40)
    prim("torus", "dialring", e5.mat("dial", (0.95, 0.92, 0.82), 0.5), (0, 0, 0.002), (1, 1, 1), W, 0.0, R=0.031, r=0.0045, seg=40, mseg=6)
    for k in range(12): prim("cube", "tick", e5.mat("tickm", (0.05, 0.05, 0.08), 0.5), (math.sin(k * math.pi / 6) * 0.027, math.cos(k * math.pi / 6) * 0.027, 0.004), (0.0016, 0.0042, 0.001) if k % 3 == 0 else (0.0009, 0.0028, 0.001), W).rotation_euler = (0, 0, -k * math.pi / 6)
    g1, g2, g3 = gear("g1", 14, 0.014, 0.0175, 0.003, (-0.009, 0.004, -0.001), brass, W), gear("g2", 10, 0.0095, 0.0125, 0.003, (0.0125, -0.006, 0.0), brassd, W), gear("g3", 8, 0.0065, 0.009, 0.0025, (0.003, -0.0145, -0.0015), brass, W)
    for g, k in ((g1, 0.06), (g2, -0.0857), (g3, 0.1075)): dr = g.driver_add("rotation_euler", 2).driver; dr.type = "SCRIPTED"; dr.expression = f"frame*{k}"
    hpiv, mpiv, spiv = empty("hourpiv", (0, 0, 0.0075), W), empty("minpiv", (0, 0, 0.0095), W), empty("secpiv", (0, 0, 0.0108), W)
    prim("cube", "hourhand", e5.mat("handm", (0.05, 0.1, 0.35), 0.4), (0, 0.011, 0), (0.0022, 0.022, 0.0008), hpiv, 0.0); prim("cube", "minhand", e5.mat("handm2", (0.05, 0.1, 0.35), 0.4), (0, 0.016, 0), (0.0016, 0.032, 0.0008), mpiv, 0.0)
    prim("cube", "sechand", emit("sechand", (1.0, 0.15, 0.1), 2.0), (0, 0.014, 0), (0.0007, 0.034, 0.0006), spiv, 0.0)
    glass = prim("cylinder", "glass", bpy.data.materials.new("glass"), (0, 0, 0.012), (1, 1, 1), W, 0.0, r=0.034, d=0.0006, seg=40); gm = glass.data.materials[0]; gm.use_nodes = True
    gb = gm.node_tree.nodes["Principled BSDF"]; gb.inputs["Alpha"].default_value = 0.12; gb.inputs["Roughness"].default_value = 0.02; gm.blend_method, gm.shadow_method = "BLEND", "NONE"
    prim("cylinder", "crown", brass, (0, 0.047, -0.006), (1, 1, 1), W, 0.002, r=0.006, d=0.008).rotation_euler = (math.radians(90), 0, 0)
    prim("torus", "bow", brass, (0, 0.058, -0.006), (1, 1, 1), W, 0.002, R=0.009, r=0.002).rotation_euler = (math.radians(90), 0, 0)
    lamp("POINT", "leak", (0, 0, -0.012), CYAN, 0.05, parent=W, cutoff=0.4, shadow_soft_size=0.004)
    lidp = empty("lidpivot", (0, 0.042, 0.0), W); prim("cylinder", "lid", brass, (0, -0.042, 0.0125), (1, 1, 1), lidp, 0.003, r=0.043, d=0.003, seg=40); lidp.rotation_euler = (math.radians(-140), 0, 0)
    anchor = empty("watch_anchor", (0.0, -0.075, 0.03)); ac = anchor.constraints.new("COPY_LOCATION"); ac.target = Lc.hand["L"]; ac.use_offset = True
    cn = W.constraints.new("COPY_LOCATION"); cn.target = anchor
    wand = prim("cylinder", "wand", e5.mat("wandm", (0.12, 0.07, 0.04), 0.6), (0, 0, -0.09), (1, 1, 1), Lc.hand["R"], 0.004, r=0.009, d=0.3); wand.rotation_euler = (math.radians(70), 0, 0)
    wandtip = empty("wandtip", (0, 0, 0.15), wand); prim("sphere", "wandgem", emit("gem", GOLD, 6.0), (0, 0, 0.16), (1, 1, 1), wand, 0.0, r=0.014)
    return dict(W=W, anchor=anchor, hpiv=hpiv, mpiv=mpiv, spiv=spiv, lidp=lidp, wand=wand, wandtip=wandtip)

"""Engine 5.0 look-dev test: 5 s, 30 fps, 480x854. Run:  blender -b --python tests/engine5-lookdev/lookdev.py -- [--still N | --frames a-b] [--out DIR]
One character on a glossy floor in front of a lit wall, a glowing cyan lantern orb, idle -> point -> shockArmsOut with overshoot easing, auto-blinking,
breathing, VO-driven mouth, procedural camera (orbit + push-in + impact shake + handheld noise)."""
import sys, os, math, bpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "..", "blender", "engine5"))
import importlib, e5, e5_char; importlib.reload(e5); importlib.reload(e5_char)
from e5 import mat
from e5_char import prim, empty, make_character, pose, impact_pop, mouth_open
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d=None): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out", os.path.join(HERE, "out")); os.makedirs(OUT, exist_ok=True)
SP = dict(x.split("=") for x in argv if "=" in x)            # tuning overrides, e.g. bloom=0.2 outline=0.03

bpy.ops.wm.read_factory_settings(use_empty=True)
FR, FPS = 150, 30
sc = e5.setup_scene(480, 854, FPS, FR, samples=int(SP.get("samples", 24)))
if not e5.NEXT: sc.eevee.bloom_intensity = float(SP.get("bloom", 0.12))

# --- set: glossy floor + lit wall ---------------------------------------------------------------
def tex_floor():
    m = bpy.data.materials.new("floor"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    ck = nt.nodes.new("ShaderNodeTexChecker"); ck.inputs["Scale"].default_value = 6; ck.inputs["Color1"].default_value = (0.06, 0.12, 0.16, 1); ck.inputs["Color2"].default_value = (0.1, 0.19, 0.24, 1)
    nt.links.new(ck.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.1; b.inputs["Metallic"].default_value = 0.0
    b.inputs["Specular IOR Level"].default_value = 0.9
    return m
def tex_wall():
    m = bpy.data.materials.new("wall"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.42, 0.3, 0.5, 1); b.inputs["Roughness"].default_value = 0.8
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 14; bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.03
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); cr = nt.nodes.new("ShaderNodeValToRGB"); mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
    nt.links.new(tc.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Y"], cr.inputs["Fac"]); cr.color_ramp.elements[0].color = (0.36, 0.3, 0.5, 1); cr.color_ramp.elements[1].color = (1, 1, 1, 1); cr.color_ramp.elements[0].position = 0.35; cr.color_ramp.elements[1].position = 0.0
    mx.inputs[6].default_value = (0.42, 0.3, 0.5, 1); nt.links.new(cr.outputs["Color"], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs["Base Color"]); return m
fl = prim("cylinder", "floor", tex_floor(), (0, 0, -0.025), (1, 1, 1), r=1, d=0.05); fl.scale = (7, 7, 1)
bpy.ops.mesh.primitive_plane_add(size=1); wl = bpy.context.active_object; wl.name = "wall"; wl.location = (0, 2.6, 3.6); wl.rotation_euler = (math.radians(90), 0, 0); wl.scale = (14, 9, 1)
wl.data.materials.append(tex_wall())
bpy.ops.mesh.primitive_cube_add(); bb = bpy.context.active_object; bb.name = "baseboard"; bb.location = (0, 2.55, 0.12); bb.scale = (7, 0.05, 0.12); bb.data.materials.append(mat("trim", (0.12, 0.08, 0.16), 0.4))
# hero prop: a lantern on a post with a glowing cyan orb
post = prim("cylinder", "post", mat("brass", (0.8, 0.55, 0.2), 0.35, 0.8), (1.5, -0.15, 0.55), r=0.05, d=1.1, outline=float(SP.get("outline", 0.05)))
orb_m = mat("orb", (0.05, 0.9, 1.0), 0.2, emit=(0.1, 0.9, 1.0), emit_strength=9.0)
orb = prim("sphere", "orb", orb_m, (1.5, -0.15, 1.28), (0.2, 0.2, 0.2), outline=float(SP.get("outline", 0.05)) * 0.7)
lg = bpy.data.lights.new("orb_light", "POINT"); lg.color, lg.energy, lg.shadow_soft_size, lg.shadow_buffer_bias = (0.2, 0.85, 1.0), 150, 0.12, 1.2; lg.use_shadow = False; lg.use_custom_distance, lg.cutoff_distance = True, 2.6
lo = bpy.data.objects.new("orb_light", lg); lo.location = (1.5, -0.35, 1.3); sc.collection.objects.link(lo)

ch = make_character(outline=float(SP.get("outline", 0.05))); ch.root.location = (0, 0, 0)
LT = e5.three_point(target=(0.3, 0, 1.2), key_energy=float(SP.get("key", 2.6)), rim_energy=float(SP.get("rim", 1500)))
if SP.get("contact") == "0": LT[0].data.use_contact_shadow = False
if SP.get("gtao") == "0": sc.eevee.use_gtao = False
if SP.get("soft") == "0": sc.eevee.use_soft_shadows = False

# --- animation: poses with overshoot, blinks, breathing, voice, hit ------------------------------
pose(ch, "idle", 1); pose(ch, "idle", 30); pose(ch, "point", 42); pose(ch, "point", 92); pose(ch, "shockArmsOut", 101); pose(ch, "shockArmsOut", 150)
e5.overshoot(ch.sh["R"]); e5.overshoot(ch.sh["L"]); e5.overshoot(ch.el["R"], 1.6); e5.overshoot(ch.el["L"], 1.6); e5.overshoot(ch.head_pivot, 1.4); e5.overshoot(ch.root, 1.2)
for e in ch.eyes: e5.overshoot(e, 2.4)
impact_pop(ch, 93); e5.overshoot(ch.squash, 2.2)
e5.auto_blink(ch.lids, 1, FR, FPS, seed=int(SP.get("seed", 5)))
e5.idle_breathing(ch.breath)
end = e5.mouth_from_wav(ch.mouth, os.path.join(HERE, "assets", "vo.wav"), 3, FPS)
mouth_open(ch, end + 20, 0.15); mouth_open(ch, 92, 0.15); mouth_open(ch, 97, 1.7); mouth_open(ch, 125, 1.2)
for fc in ch.mouth.animation_data.action.fcurves:
    for kp in fc.keyframe_points:
        if kp.co[0] >= 90: kp.interpolation, kp.easing, kp.back = "BACK", "EASE_OUT", 2.0
# the orb: bobbing by driver, and a flare on the hit (light + glow + size, with overshoot)
d = orb.driver_add("location", 2).driver; d.type = "SCRIPTED"; d.expression = "1.28+0.025*sin(frame*0.17)"
for f, e_, s_ in ((1, 110, 0.2), (92, 110, 0.2), (95, 800, 0.3), (118, 260, 0.22)):
    lg.energy = e_; lg.keyframe_insert("energy", frame=f); orb.scale = (s_, s_, s_); orb.keyframe_insert("scale", frame=f)
    orb_m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 9 if e_ < 400 and f < 90 else (30 if e_ > 800 else 14)
    orb_m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
e5.overshoot(lg); e5.overshoot(orb)
e5.overshoot(orb_m.node_tree) if orb_m.node_tree.animation_data else None
for fc in orb_m.node_tree.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation, kp.easing, kp.back = "BACK", "EASE_OUT", 1.8
# camera: slow orbit + push-in + impact shake + handheld noise
cam = e5.new_camera((0.5, -5.6, 1.45), (0.35, 0, 1.15), lens=42)
e5.slow_orbit(cam, (0.35, 0, 1.15), 1, FR, degrees=float(SP.get("orbit", 12)))
e5.punch_in_zoom(cam, 1, FR, 1.13, back=1.0)
e5.punch_in_zoom(cam, 92, 100, 1.1, back=1.8) if False else None
e5.impact_shake(cam, 95, amp=0.022, dur=9, loc_amp=0.05)
e5.handheld(cam, loc_amp=0.012, rot_amp=0.0022)
cam.data.dof.use_dof = False

# --- render --------------------------------------------------------------------------------------
if arg("--still"):
    for f in (int(x) for x in arg("--still").split(",")):
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f"still_{f:03d}.png"); bpy.ops.render.render(write_still=True)
else:
    a, b = (int(x) for x in arg("--frames", f"1-{FR}").split("-")); sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = os.path.join(OUT, "f_"); bpy.ops.render.render(animation=True)

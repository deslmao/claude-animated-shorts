"""Engine 5.0 core helpers for Blender (bpy): live EEVEE look, cartoon outlines, overshoot easing, living faces, procedural camera.
Import with:  sys.path.insert(0, ".../blender/engine5"); import e5
Tested on Blender 4.0 (legacy EEVEE: Bloom + Screen Space Reflections). On Blender >= 4.2 (EEVEE Next) bloom is replaced by a compositor Glare node and
SSR by raytracing; `setup_scene` picks the right path.
"""
import bpy, math, random, wave
from mathutils import Vector

NEXT = bpy.app.version >= (4, 2, 0)

# ------------------------------------------------------------------ scene, EEVEE, glare
def setup_scene(w=480, h=854, fps=30, frames=150, samples=24, world=(0.012, 0.016, 0.03)):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT" if NEXT else "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.fps, sc.frame_start, sc.frame_end = fps, 1, frames
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = "PNG", "RGB"
    ee = sc.eevee
    ee.taa_render_samples = samples
    if not NEXT:
        ee.use_gtao, ee.gtao_distance, ee.gtao_factor = True, 0.7, 1.3                      # contact shadows / ambient occlusion
        ee.use_bloom, ee.bloom_threshold, ee.bloom_knee, ee.bloom_radius, ee.bloom_intensity = True, 1.6, 0.4, 5.0, 0.16   # glow on emissives and lights
        ee.use_ssr, ee.use_ssr_refraction, ee.ssr_quality, ee.ssr_max_roughness, ee.ssr_thickness = True, False, 0.85, 0.55, 0.4  # glossy floor reflections
        ee.use_soft_shadows, ee.shadow_cube_size, ee.shadow_cascade_size, ee.use_shadow_high_bitdepth = True, "4096", "4096", True
    sc.view_settings.exposure = -0.25
    for name in ("AgX", "Filmic"):
        try: sc.view_settings.view_transform = name; break
        except TypeError: pass
    try: sc.view_settings.look = "AgX - Medium High Contrast" if sc.view_settings.view_transform == "AgX" else "Medium High Contrast"
    except TypeError: pass
    wd = bpy.data.worlds.new("e5world"); wd.use_nodes = True; sc.world = wd
    bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value = (*world, 1); bg.inputs[1].default_value = 1.0
    if NEXT: add_glare(sc)
    return sc

def add_glare(sc, threshold=1.0, size=7, mix=-0.6, quality="HIGH"):
    """Compositor Glare (Fog Glow): the bloom path for Blender >= 4.2, optional extra pop on 4.0."""
    sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear()
    rl, gl, out = nt.nodes.new("CompositorNodeRLayers"), nt.nodes.new("CompositorNodeGlare"), nt.nodes.new("CompositorNodeComposite")
    gl.glare_type, gl.quality, gl.threshold, gl.size, gl.mix = "FOG_GLOW", quality, threshold, size, mix
    nt.links.new(rl.outputs["Image"], gl.inputs["Image"]); nt.links.new(gl.outputs["Image"], out.inputs["Image"])

def aim(obj, target, up="Y"):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", up).to_euler()

def three_point(target=(0, 0, 1.1), key_energy=4.0, rim_energy=900, fill_energy=20, rim_color=(0.55, 0.85, 1.0)):
    """Key = crisp sun (hard shadows on the wall and floor), rim = strong cool spot from behind, fill = big soft area from the front."""
    L = []
    key = bpy.data.lights.new("e5key", "SUN"); key.energy, key.angle, key.color = key_energy, math.radians(0.8), (1.0, 0.9, 0.78); key.shadow_buffer_bias, key.use_contact_shadow, key.contact_shadow_distance = 1.5, True, 0.3; key.shadow_cascade_count, key.shadow_cascade_max_distance = 4, 14
    ko = bpy.data.objects.new("e5key", key); ko.location = (-2.5, -5.0, 2.4); bpy.context.scene.collection.objects.link(ko); aim(ko, target); L.append(ko)
    rim = bpy.data.lights.new("e5rim", "SPOT"); rim.energy, rim.color, rim.spot_size, rim.spot_blend, rim.shadow_soft_size = rim_energy, rim_color, math.radians(60), 0.4, 0.08; rim.shadow_buffer_bias = 1.2; rim.use_shadow = False   # only the key casts shadows: no jagged shadow-map terminators across faces
    ro = bpy.data.objects.new("e5rim", rim); ro.location = (2.6, 1.6, 3.2); bpy.context.scene.collection.objects.link(ro); aim(ro, target); L.append(ro)
    fill = bpy.data.lights.new("e5fill", "AREA"); fill.energy, fill.size, fill.size_y, fill.color = fill_energy, 4.0, 2.0, (0.75, 0.82, 1.0); fill.use_shadow = False
    fo = bpy.data.objects.new("e5fill", fill); fo.location = (3.2, -4.0, 1.2); bpy.context.scene.collection.objects.link(fo); aim(fo, target); L.append(fo)
    return L

# ------------------------------------------------------------------ materials, outlines
def mat(name, color, rough=0.5, metal=0.0, emit=None, emit_strength=0.0, spec=0.5, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level" if "Specular IOR Level" in b.inputs else "Specular"].default_value = spec
    if coat and "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value, b.inputs["Coat Roughness"].default_value = coat, 0.05
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = emit_strength
    return m

_OUT = {}
def outline_material():
    if "m" not in _OUT:
        m = bpy.data.materials.new("e5outline"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
        em, out = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
        em.inputs["Color"].default_value = (0, 0, 0, 1); em.inputs["Strength"].default_value = 1.0       # shadeless black
        nt.links.new(em.outputs[0], out.inputs[0]); m.use_backface_culling = True; _OUT["m"] = m
    return _OUT["m"]

def add_outline(obj, thickness=0.018):
    """Inverted hull: Solidify (pushed outward, flipped normals, second material slot = shadeless black with backface culling)."""
    if obj.type != "MESH": return
    if not obj.data.materials: obj.data.materials.append(mat("e5default", (0.6, 0.6, 0.6)))
    obj.data.materials.append(outline_material())
    m = obj.modifiers.new("e5outline", "SOLIDIFY"); s = max(max(abs(v) for v in obj.scale), 1e-4)
    m.thickness, m.offset, m.use_flip_normals, m.use_rim, m.material_offset = thickness / s, 1.0, True, True, len(obj.data.materials) - 1
    return m

# ------------------------------------------------------------------ overshoot easing
def overshoot(owner, back=1.9, only=None, skip=()):
    """Back/overshoot easing on every keyframe of `owner`'s action: poses slightly overshoot the target and settle with weight."""
    ad = owner.animation_data
    if not ad or not ad.action: return
    for fc in ad.action.fcurves:
        if only and not any(fc.data_path.startswith(p) for p in only): continue
        if any(fc.data_path.startswith(p) for p in skip): continue
        for kp in fc.keyframe_points:
            if kp.interpolation == "LINEAR" and fc.data_path in ("__blink__",): continue
            kp.interpolation, kp.easing, kp.back = "BACK", "EASE_OUT", back
        fc.update()

def key(obj, path, value, frame, index=-1):
    setattr(obj, path, value) if index < 0 else getattr(obj, path).__setitem__(index, value)
    obj.keyframe_insert(path, index=index, frame=frame)

# ------------------------------------------------------------------ living faces
def schedule_blinks(f0, f1, fps=30, seed=7, gap=(2.0, 4.0)):
    r, t, out = random.Random(seed), f0 + fps * 1.2, []
    while t < f1: out.append(int(t)); t += fps * r.uniform(*gap)
    return out

def auto_blink(lids, f0, f1, fps=30, seed=7, gap=(2.0, 4.0)):
    """`lids`: empties whose Z scale closes the eye (parents of the eye meshes). A blink every 2-4 s: 2 frames down, 2 frames up (linear: a blink is fast and snappy)."""
    for t in schedule_blinks(f0, f1, fps, seed, gap):
        for lid in lids:
            for f, v in ((t - 1, 1.0), (t + 1, 0.08), (t + 3, 1.0)):
                lid.scale[2] = v; lid.keyframe_insert("scale", index=2, frame=f)
    for lid in lids:
        fc = lid.animation_data.action.fcurves.find("scale", index=2)
        if fc:
            for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

def idle_breathing(breath, hz=0.3, amp=0.016, bob=0.012, fps=30):
    """Breathing/bobbing by driver, so it runs for the whole film with no keys: body scale Z swells, the body rises a hair."""
    w = 2 * math.pi * hz / fps
    for idx, expr in ((2, f"1+{amp}*sin(frame*{w:.5f})"),):
        d = breath.driver_add("scale", idx).driver; d.type = "SCRIPTED"; d.expression = expr
    d = breath.driver_add("location", 2).driver; d.type = "SCRIPTED"; d.expression = f"{bob}*sin(frame*{w * 2:.5f}+0.8)"

def mouth_from_wav(mouth, wav_path, start_frame=1, fps=30, closed=0.15, open_max=1.5):
    """Mouth-open scale from the VO's amplitude (RMS per frame, normalised to its 95th percentile)."""
    with wave.open(wav_path) as w:
        n, sr, ch, sw = w.getnframes(), w.getframerate(), w.getnchannels(), w.getsampwidth(); raw = w.readframes(n)
    import array
    a = array.array("h", raw)[::ch]; spf = max(1, sr // fps); rms = []
    for i in range(0, len(a) - spf, spf):
        seg = a[i:i + spf]; rms.append((sum(x * x for x in seg) / len(seg)) ** 0.5)
    ref = sorted(rms)[int(len(rms) * 0.95)] or 1.0; sm = 0.0
    for k, r in enumerate(rms):
        sm = 0.55 * sm + 0.45 * min(1.0, r / ref)
        mouth.scale[2] = closed + (open_max - closed) * sm; mouth.keyframe_insert("scale", index=2, frame=start_frame + k)
    mouth.scale[2] = closed; mouth.keyframe_insert("scale", index=2, frame=start_frame + len(rms))
    for kp in mouth.animation_data.action.fcurves.find("scale", index=2).keyframe_points: kp.interpolation = "LINEAR"
    return start_frame + len(rms)

# ------------------------------------------------------------------ camera
def look_at(cam, target):
    aim(cam, target)

def _eval(obj, path, i, f):
    ad = obj.animation_data
    fc = ad.action.fcurves.find(path, index=i) if ad and ad.action else None
    return fc.evaluate(f) if fc else getattr(obj, path)[i]

def punch_in_zoom(cam, f0, f1, factor=1.2, back=1.6):
    """A lens punch-in (focal length x factor) that overshoots and settles."""
    L = cam.data.lens; cam.data.lens = L; cam.data.keyframe_insert("lens", frame=f0)
    cam.data.lens = L * factor; cam.data.keyframe_insert("lens", frame=f1)
    for fc in cam.data.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation, kp.easing, kp.back = "BACK", "EASE_OUT", back

def impact_shake(cam, frame, amp=0.02, dur=9, seed=3, loc_amp=0.05):
    """5-10 frame decaying shake on the camera's rotation and location (the hit, the reveal, the punchline)."""
    r = random.Random(seed)
    base = {(p, i): _eval(cam, p, i, frame) for p in ("rotation_euler", "location") for i in range(3)}
    for k in range(1, dur + 1):
        d = (1 - k / dur) ** 1.4 * (1 if k % 2 else -1)
        for i in range(3):
            for p, a in (("rotation_euler", amp), ("location", loc_amp)):
                v = base[(p, i)] + d * a * r.uniform(0.5, 1.0) * (0.6 if i == 2 else 1.0); getattr(cam, p).__setitem__(i, v); cam.keyframe_insert(p, index=i, frame=frame + k)
    for p in ("rotation_euler", "location"):
        for i in range(3): getattr(cam, p).__setitem__(i, base[(p, i)]); cam.keyframe_insert(p, index=i, frame=frame + dur + 1)

def slow_orbit(cam, target, f0, f1, degrees=14.0, look=None):
    """Keys the camera on an arc around `target` (every frame, so the framing stays locked on the look point)."""
    t, c = Vector(target), cam.location.copy(); off = c - t; look = Vector(look) if look is not None else t
    for f in range(f0, f1 + 1):
        u = (f - f0) / max(1, f1 - f0); u = u * u * (3 - 2 * u); a = math.radians(degrees) * u
        ca, sa = math.cos(a), math.sin(a); cam.location = t + Vector((off.x * ca - off.y * sa, off.x * sa + off.y * ca, off.z)); aim(cam, look)
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)

def handheld(cam, loc_amp=0.014, rot_amp=0.0035, scale=26.0, seed=11):
    """Noise F-curve modifier on every camera location / rotation channel: natural handheld drift, no dead shots. Run it AFTER the other camera animation."""
    if not (cam.animation_data and cam.animation_data.action):
        for p in ("location", "rotation_euler"):
            for i in range(3): cam.keyframe_insert(p, index=i, frame=bpy.context.scene.frame_start)
    for fc in cam.animation_data.action.fcurves:
        if fc.data_path not in ("location", "rotation_euler"): continue
        m = fc.modifiers.new("NOISE"); m.scale = scale * (1 + 0.23 * fc.array_index); m.phase = seed * 3.7 + fc.array_index * 11.0 + (5 if fc.data_path == "location" else 0)
        m.strength, m.depth = (loc_amp if fc.data_path == "location" else rot_amp), 1

def new_camera(loc, target, lens=40, name="e5cam", make_active=True):
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.sensor_fit = "HORIZONTAL"; cd.sensor_width = 36
    co = bpy.data.objects.new(name, cd); co.location = loc; bpy.context.scene.collection.objects.link(co); aim(co, target)
    if make_active: bpy.context.scene.camera = co
    return co


def _smooth(u): return u * u * (3 - 2 * u)
EASE = {"smooth": _smooth, "linear": lambda u: u, "out": lambda u: 1 - (1 - u) ** 3, "in": lambda u: u ** 3, "whip": lambda u: 1 - (1 - u) ** 5}

def cam_move(cam, f0, f1, p0, p1, t0, t1, lens=(35, 35), roll=(0.0, 0.0), ease="smooth", tease=None):
    """One shot's camera: position and look-at target glide from (p0, t0) to (p1, t1) with an easing, lens and Dutch roll (radians) keyed on every frame.
    `tease` = a different easing for the target (a whip-pan: the camera stays, the target swings fast)."""
    from mathutils import Quaternion, Euler
    E, TE = EASE[ease], EASE[tease or ease]; prev = None
    for f in range(f0, f1 + 1):
        u = (f - f0) / max(1, f1 - f0); e, te = E(u), TE(u)
        pos = Vector(p0).lerp(Vector(p1), e); tgt = Vector(t0).lerp(Vector(t1), te)
        q = (tgt - pos).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), roll[0] + (roll[1] - roll[0]) * e)
        eu = q.to_euler("XYZ", prev) if prev else q.to_euler("XYZ"); prev = eu
        cam.location, cam.rotation_euler = pos, eu; cam.data.lens = lens[0] + (lens[1] - lens[0]) * e
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)

def cam_orbit(cam, f0, f1, centre, radius, az, height, lens=(35, 35), roll=(0.0, 0.0), look=None, ease="smooth", radius_to=None):
    """An orbit around `centre`: azimuth (degrees, 0 = looking along +Y from the -Y side) az[0] -> az[1], height h0 -> h1, radius -> radius_to."""
    from mathutils import Quaternion
    c = Vector(centre); prev = None
    for f in range(f0, f1 + 1):
        u = (f - f0) / max(1, f1 - f0); e = EASE[ease](u); a = math.radians(az[0] + (az[1] - az[0]) * e); r = radius + ((radius_to if radius_to else radius) - radius) * e
        pos = c + Vector((math.sin(a) * r, -math.cos(a) * r, 0)); pos.z = height[0] + (height[1] - height[0]) * e
        tgt = Vector(look) if look is not None else c
        q = (tgt - pos).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), roll[0] + (roll[1] - roll[0]) * e)
        eu = q.to_euler("XYZ", prev) if prev else q.to_euler("XYZ"); prev = eu
        cam.location, cam.rotation_euler = pos, eu; cam.data.lens = lens[0] + (lens[1] - lens[0]) * e
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)

def bind_camera(cam, frame, name):
    """Timeline marker bound to a camera: the shot cut (the renderer switches the active camera at `frame`)."""
    m = bpy.context.scene.timeline_markers.new(name, frame=frame); m.camera = cam

def world_pos(obj, frame):
    bpy.context.scene.frame_set(frame); return obj.matrix_world.translation.copy()

def workbench_look(sc, bg=(0.1, 0.09, 0.16)):
    """Fast playblast look (Workbench): flat studio shading with material colours, screen-space object outlines, no EEVEE. Run `workbench_colors()` after the scene is built."""
    sc.render.engine = "BLENDER_WORKBENCH"; sc.use_nodes = False
    sh = sc.display.shading; sh.light, sh.color_type, sh.show_object_outline, sh.object_outline_color, sh.show_shadows, sh.show_cavity = "STUDIO", "MATERIAL", True, (0, 0, 0), False, False
    for o in bpy.data.objects:                                                    # Workbench ignores backface culling: the inverted hulls would render as solid black, so the screen-space outline replaces them
        for m in o.modifiers:
            if m.name == "e5outline": m.show_render = m.show_viewport = False
    sc.display.render_aa = "8"; sc.world.color = bg; sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"

def workbench_colors():
    """Workbench ignores shader nodes, so copy each material's base / emission colour into its viewport colour (alpha from the Principled alpha or the mix factor)."""
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        nt = m.node_tree; pb = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None); em = next((n for n in nt.nodes if n.type == "EMISSION"), None)
        if pb:
            c = list(pb.inputs["Base Color"].default_value); es = pb.inputs["Emission Strength"].default_value if "Emission Strength" in pb.inputs else 0
            if es > 0.2: c = list(pb.inputs["Emission Color"].default_value)
            m.diffuse_color = (c[0], c[1], c[2], pb.inputs["Alpha"].default_value)
        elif em:
            c = list(em.inputs["Color"].default_value); mx = next((n for n in nt.nodes if n.type == "MIX_SHADER"), None)
            m.diffuse_color = (c[0], c[1], c[2], mx.inputs[0].default_value if mx else 1.0)

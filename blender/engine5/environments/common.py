"""Engine 5.0 environment toolkit: procedural PBR materials (no flat colours), architectural primitives with bevels and trim, lights, haze, sky.
Every material uses Object-space procedural nodes (Noise / Brick / Voronoi / Wave / Checker) for colour variation, bump and roughness breakup.
Sets import this:  from environments import common as C"""
import bpy, bmesh, math, random
from mathutils import Vector

SC = lambda: bpy.context.scene

# ------------------------------------------------------------------------------------------------------------------ materials
def pmat(name, c1, c2=None, kind="noise", scale=3.0, bump=0.3, rough=0.7, rough_var=0.25, metal=0.0, detail=8.0, mortar=None, bw=0.5, bh=0.25, spec=0.35,
         rot=(0, 0, 0), stretch=(1, 1, 1), emit=None, es=0.0, mort_size=0.025, contrast=(0.3, 0.7), coat=0.0):
    """kind: noise (mottled), brick (stone/brick courses, grout recessed), cell (Voronoi stone cells, any orientation), wood (grain bands), checker (tiles + grout).
    c1/c2: the two base colours blended by the noise; bump: normal bump strength; rot/stretch: mapping (rot lines a 2D pattern up with the surface; stretch = per-axis frequency)."""
    c2 = c2 or tuple(min(1, v * 1.35) for v in c1)
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; b = N["Principled BSDF"]
    tc, mp = N.new("ShaderNodeTexCoord"), N.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = rot; mp.inputs["Scale"].default_value = stretch
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = detail; nz.inputs["Roughness"].default_value = 0.6; L.new(mp.outputs[0], nz.inputs["Vector"])
    fn = N.new("ShaderNodeTexNoise"); fn.inputs["Scale"].default_value = scale * 9; fn.inputs["Detail"].default_value = 4.0; L.new(mp.outputs[0], fn.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = contrast; L.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    mix = N.new("ShaderNodeMixRGB"); mix.inputs[1].default_value, mix.inputs[2].default_value = (*c1, 1), (*c2, 1); L.new(ramp.outputs["Color"], mix.inputs["Fac"])
    col, height = mix.outputs["Color"], nz.outputs["Fac"]
    hmix = N.new("ShaderNodeMath"); hmix.operation = "ADD"; hmix.use_clamp = True
    if kind in ("brick", "checker"):
        br = N.new("ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 1.0; br.inputs["Brick Width"].default_value, br.inputs["Row Height"].default_value = bw, bh
        br.inputs["Mortar Size"].default_value = mort_size; br.inputs["Mortar Smooth"].default_value = 0.35; br.inputs["Bias"].default_value = 0.0
        br.offset = 0.0 if kind == "checker" else 0.5; br.inputs["Color1"].default_value, br.inputs["Color2"].default_value = (*c1, 1), (*c2, 1)
        br.inputs["Mortar"].default_value = (*(mortar or tuple(v * 0.3 for v in c1)), 1); L.new(mp.outputs[0], br.inputs["Vector"])
        if kind == "checker":
            ck = N.new("ShaderNodeTexChecker"); ck.inputs["Scale"].default_value = 1.0 / max(bw, 1e-3); ck.inputs["Color1"].default_value, ck.inputs["Color2"].default_value = (*c1, 1), (*c2, 1); L.new(mp.outputs[0], ck.inputs["Vector"])
            base = ck.outputs["Color"]
            gr = N.new("ShaderNodeMixRGB"); gr.inputs[2].default_value = (*(mortar or tuple(v * 0.25 for v in c1)), 1); L.new(br.outputs["Fac"], gr.inputs["Fac"]); L.new(base, gr.inputs[1])
            colb = gr.outputs["Color"]
        else: colb = br.outputs["Color"]
        vm = N.new("ShaderNodeMixRGB"); vm.blend_type = "MULTIPLY"; vm.inputs["Fac"].default_value = 0.55; L.new(colb, vm.inputs[1]); L.new(mix.outputs["Color"], vm.inputs[2]); col = vm.outputs["Color"]
        L.new(br.outputs["Fac"], hmix.inputs[0]); L.new(nz.outputs["Fac"], hmix.inputs[1]); hmix.inputs[1].default_value = 0.0; height = br.outputs["Fac"]
        hm2 = N.new("ShaderNodeMath"); hm2.operation = "MULTIPLY_ADD"; L.new(br.outputs["Fac"], hm2.inputs[0]); hm2.inputs[1].default_value = 0.85; L.new(fn.outputs["Fac"], hm2.inputs[2]); height = hm2.outputs[0]
    elif kind == "cell":
        vo = N.new("ShaderNodeTexVoronoi"); vo.feature = "DISTANCE_TO_EDGE"; vo.inputs["Scale"].default_value = scale * 0.7; L.new(mp.outputs[0], vo.inputs["Vector"])
        vr = N.new("ShaderNodeMath"); vr.operation = "SMOOTH_MIN" if False else "MULTIPLY"; vr.use_clamp = True; vr.inputs[1].default_value = 7.0; L.new(vo.outputs["Distance"], vr.inputs[0])
        vm = N.new("ShaderNodeMixRGB"); vm.blend_type = "MULTIPLY"; vm.inputs["Fac"].default_value = 0.7; vm.inputs[2].default_value = (0.12, 0.12, 0.12, 1)
        inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0; L.new(vr.outputs[0], inv.inputs[1]); L.new(inv.outputs[0], vm.inputs["Fac"]); L.new(mix.outputs["Color"], vm.inputs[1]); vm.inputs[2].default_value = (0.1, 0.1, 0.1, 1)
        col = vm.outputs["Color"]; hm2 = N.new("ShaderNodeMath"); hm2.operation = "MULTIPLY_ADD"; L.new(vr.outputs[0], hm2.inputs[0]); hm2.inputs[1].default_value = 0.8; L.new(fn.outputs["Fac"], hm2.inputs[2]); height = hm2.outputs[0]
    elif kind == "wood":
        wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "X"; wv.inputs["Scale"].default_value = scale; wv.inputs["Distortion"].default_value = 2.5; wv.inputs["Detail"].default_value = 4.0
        L.new(mp.outputs[0], wv.inputs["Vector"]); L.new(wv.outputs["Fac"], ramp.inputs["Fac"]); height = wv.outputs["Fac"]
        hm2 = N.new("ShaderNodeMath"); hm2.operation = "MULTIPLY_ADD"; L.new(wv.outputs["Fac"], hm2.inputs[0]); hm2.inputs[1].default_value = 0.5; L.new(fn.outputs["Fac"], hm2.inputs[2]); height = hm2.outputs[0]
    else:
        hm2 = N.new("ShaderNodeMath"); hm2.operation = "MULTIPLY_ADD"; L.new(nz.outputs["Fac"], hm2.inputs[0]); hm2.inputs[1].default_value = 0.6; L.new(fn.outputs["Fac"], hm2.inputs[2]); height = hm2.outputs[0]
    # roughness breakup from the fine noise
    rg = N.new("ShaderNodeMath"); rg.operation = "MULTIPLY_ADD"; rg.inputs[1].default_value = rough_var * 2; rg.inputs[2].default_value = rough - rough_var; L.new(fn.outputs["Fac"], rg.inputs[0]); rg.use_clamp = True
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.05; L.new(height, bp.inputs["Height"])
    L.new(col, b.inputs["Base Color"]); L.new(rg.outputs[0], b.inputs["Roughness"]); L.new(bp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Metallic"].default_value = metal; b.inputs["Specular IOR Level" if "Specular IOR Level" in b.inputs else "Specular"].default_value = spec
    if coat and "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    return m

def emat(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    em, out = t.nodes.new("ShaderNodeEmission"), t.nodes.new("ShaderNodeOutputMaterial"); em.inputs["Color"].default_value = (*color, 1); em.inputs["Strength"].default_value = strength; t.links.new(em.outputs[0], out.inputs[0]); return m

def gmat(name, color, rough=0.05, alpha=0.35, emit=0.0):
    """Glass-ish (potion bottles, window panes): a coloured glossy shader mixed with transparency."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes, t.links
    gl, tr, mx, out = N.new("ShaderNodeBsdfGlossy"), N.new("ShaderNodeBsdfTransparent"), N.new("ShaderNodeMixShader"), N.new("ShaderNodeOutputMaterial")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*color, 1); em.inputs["Strength"].default_value = emit
    gl.inputs["Color"].default_value = (*color, 1); gl.inputs["Roughness"].default_value = rough; mx.inputs[0].default_value = alpha
    ad = N.new("ShaderNodeAddShader"); L.new(gl.outputs[0], ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1])
    L.new(tr.outputs[0], mx.inputs[1]); L.new(ad.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0]); m.blend_method = "BLEND"; m.shadow_method = "NONE"; return m

# ------------------------------------------------------------------------------------------------------------------ geometry
def _link(o): SC().collection.objects.link(o); return o
def _obj(name, bm, m, loc, rot, bevel, smooth=False, parent=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); _link(o); o.location = loc; o.rotation_euler = rot
    if m: me.materials.append(m)
    if bevel: bv = o.modifiers.new("bevel", "BEVEL"); bv.width = bevel; bv.segments = 2; bv.limit_method = "ANGLE"
    if parent: o.parent = parent
    return o

def box(name, m, loc, dim, rot=(0, 0, 0), bevel=0.0, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=Vector(dim), verts=bm.verts); return _obj(name, bm, m, loc, rot, bevel, False, parent)

def cyl(name, m, loc, r, h, seg=20, rot=(0, 0, 0), bevel=0.0, r2=None, parent=None, smooth=True):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h); return _obj(name, bm, m, loc, rot, bevel, smooth, parent)

def sphere(name, m, loc, r, scale=(1, 1, 1), seg=12, ring=8, parent=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=r); bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts); return _obj(name, bm, m, loc, (0, 0, 0), 0, True, parent)

def merged(name, m, builder, loc=(0, 0, 0), smooth=False):
    """Build many shapes into ONE mesh: builder(bm) fills the bmesh (grass blades, crowds, bottles ...)."""
    bm = bmesh.new(); builder(bm); return _obj(name, bm, m, loc, (0, 0, 0), 0, smooth)

def arch(name, m, cx, cy, z0, w, depth, rim=0.55, axis="x", n=9, bevel=0.03):
    """Stone arch of wedge blocks spanning width w, springing at z0. axis x: arch lies in the XZ plane (faces +/-y); axis y: in the YZ plane (faces +/-x)."""
    R, out = w / 2, []
    for k in range(n):
        a = math.pi * (k + 0.5) / n; rr = R + rim / 2; Ln = math.pi * rr / n * 1.03
        if axis == "x": out.append(box(f"{name}{k}", m, (cx + math.cos(a) * rr, cy, z0 + math.sin(a) * rr), (rim, depth, Ln), (0, -a, 0), bevel))
        else: out.append(box(f"{name}{k}", m, (cx, cy + math.cos(a) * rr, z0 + math.sin(a) * rr), (rim, depth, Ln), (0, -a, math.pi / 2), bevel))
    return out

def column(name, shaft_m, trim_m, x, y, h, r=0.3, seg=16):
    box(name + "_base", trim_m, (x, y, 0.18), (r * 2.7, r * 2.7, 0.36), bevel=0.04); box(name + "_plinth", trim_m, (x, y, 0.42), (r * 2.2, r * 2.2, 0.14), bevel=0.03)
    cyl(name + "_shaft", shaft_m, (x, y, h / 2), r, h - 0.7, seg, r2=r * 0.92)
    box(name + "_cap", trim_m, (x, y, h - 0.2), (r * 2.8, r * 2.8, 0.26), bevel=0.04); box(name + "_abacus", trim_m, (x, y, h - 0.03), (r * 3.1, r * 3.1, 0.12), bevel=0.03)

def grass(name, m, area, n, seed=1, h=(0.08, 0.22), skip=None):
    """Grass tufts: n tufts of 5 thin blades in one mesh over area=(x0, x1, y0, y1)."""
    r = random.Random(seed)
    def build(bm):
        for _ in range(n):
            x, y = r.uniform(area[0], area[1]), r.uniform(area[2], area[3])
            if skip and skip(x, y): continue
            for _k in range(5):
                a = r.uniform(0, 6.283); hh = r.uniform(*h); lean = r.uniform(0.02, 0.09); w = 0.012
                p0 = bm.verts.new((x + math.cos(a) * 0.02 - w, y + math.sin(a) * 0.02, 0)); p1 = bm.verts.new((x + math.cos(a) * 0.02 + w, y + math.sin(a) * 0.02, 0))
                p2 = bm.verts.new((x + math.cos(a) * (0.02 + lean), y + math.sin(a) * (0.02 + lean), hh)); bm.faces.new((p0, p1, p2))
    return merged(name, m, build)

def text(name, body, loc, size, m, rot=(math.pi / 2, 0, 0), parent=None):
    bpy.ops.object.text_add(); o = bpy.context.active_object; o.name = name; o.data.body = body; o.data.size = size; o.data.align_x = "CENTER"; o.data.align_y = "CENTER"; o.data.extrude = 0.002
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(m)
    if parent: o.parent = parent
    return o

# ------------------------------------------------------------------------------------------------------------------ lights, world, haze
def sun(name, frm, to, energy, color, angle=0.8, shadow=True):
    d = bpy.data.lights.new(name, "SUN"); d.energy, d.color, d.angle = energy, color, math.radians(angle); d.use_shadow = shadow
    d.shadow_buffer_bias = 1.2; d.use_contact_shadow = True; d.contact_shadow_distance = 0.3; d.shadow_cascade_count = 4; d.shadow_cascade_max_distance = 40
    o = bpy.data.objects.new(name, d); o.location = frm; _link(o); _aim(o, to); return o

def point(name, loc, color, watts, radius=0.1, cutoff=0.0, shadow=False):
    d = bpy.data.lights.new(name, "POINT"); d.energy, d.color, d.shadow_soft_size, d.use_shadow = watts, color, radius, shadow
    if cutoff: d.use_custom_distance = True; d.cutoff_distance = cutoff
    o = bpy.data.objects.new(name, d); o.location = loc; _link(o); return o

def spot(name, loc, to, color, watts, size=60, blend=0.5, radius=0.1, shadow=False, vol=1.0):
    d = bpy.data.lights.new(name, "SPOT"); d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size, d.use_shadow = watts, color, math.radians(size), blend, radius, shadow
    d.volume_factor = vol; o = bpy.data.objects.new(name, d); o.location = loc; _link(o); _aim(o, to); return o

def area(name, loc, to, color, watts, size=2.0, size_y=None, shadow=False):
    d = bpy.data.lights.new(name, "AREA"); d.energy, d.color, d.size, d.size_y, d.use_shadow = watts, color, size, size_y or size, shadow
    o = bpy.data.objects.new(name, d); o.location = loc; _link(o); _aim(o, to); return o

def _aim(o, target): o.rotation_euler = (Vector(target) - Vector(o.location)).to_track_quat("-Z", "Y").to_euler()

def sky(horizon, zenith, strength=1.0, lo=0.42, hi=0.85):
    wd = SC().world; nt = wd.node_tree; bg = nt.nodes["Background"]
    tc, sp, cr = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[0].color = lo, (*horizon, 1); cr.color_ramp.elements[1].position, cr.color_ramp.elements[1].color = hi, (*zenith, 1)
    nt.links.new(tc.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = strength

def haze(loc, dim, density=0.01, color=(1, 1, 1), aniso=0.35):
    """A volume box (Principled Volume): god rays from suns/spots through it, atmospheric depth."""
    import os
    if os.environ.get("NOHAZE"): return None
    m = bpy.data.materials.new("haze"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); pv, out = t.nodes.new("ShaderNodeVolumePrincipled"), t.nodes.new("ShaderNodeOutputMaterial")
    pv.inputs["Color"].default_value = (*color, 1); pv.inputs["Density"].default_value = density; pv.inputs["Anisotropy"].default_value = aniso; t.links.new(pv.outputs[0], out.inputs["Volume"])
    o = box("haze", m, loc, dim); return o

def eevee_env(sc, vol=True, samples=48):
    ee = sc.eevee; ee.taa_render_samples = samples; ee.use_gtao, ee.gtao_distance, ee.gtao_factor = True, 0.8, 1.4; ee.use_soft_shadows = True
    ee.shadow_cube_size, ee.shadow_cascade_size, ee.use_shadow_high_bitdepth = "1024", "2048", True
    ee.use_ssr, ee.ssr_quality, ee.ssr_max_roughness, ee.use_ssr_halfres = True, 0.6, 0.6, True
    ee.use_bloom, ee.bloom_threshold, ee.bloom_knee, ee.bloom_radius, ee.bloom_intensity = True, 1.4, 0.5, 6.0, 0.22
    if vol:
        ee.volumetric_start, ee.volumetric_end, ee.volumetric_tile_size, ee.volumetric_samples = 0.1, 60.0, "2", 48
        ee.use_volumetric_lights, ee.use_volumetric_shadows, ee.volumetric_shadow_samples = True, True, 32


def banner(name, m, x, y, z, w=1.0, h=3.0, phase=0.0, amp=0.12, axis="x", seg=14):
    """A hanging cloth banner with a sine flutter (static pose); axis x: cloth in the XZ plane (faces +/-y)."""
    def build(bm):
        rows = []
        for j in range(seg + 1):
            v = j / seg; row = []
            for i in (0, 1):
                u = (i - 0.5) * w; off = math.sin(v * 5.0 + phase) * amp * v
                co = (u, off, -v * h) if axis == "x" else (off, u, -v * h)
                row.append(bm.verts.new(co))
            rows.append(row)
        for j in range(seg): bm.faces.new((rows[j][0], rows[j][1], rows[j + 1][1], rows[j + 1][0]))
    o = merged(name, m, build, (x, y, z), smooth=True); m.use_backface_culling = False; return o

def crowd(name, m, x0, x1, y0, rows, z0, dy, dz, step=0.6, seed=2, jitter=0.18, skip=None, size=1.0):
    """Packed spectators (body + head blobs) on stepped tiers, one mesh. rows: number of tiers, each dy deeper and dz higher."""
    r = random.Random(seed)
    def build(bm):
        for t in range(rows):
            x = x0
            while x < x1:
                if skip and skip(x, y0 + t * dy): x += step; continue
                px, py, pz = x + r.uniform(-jitter, jitter), y0 + t * dy + r.uniform(-0.1, 0.1), z0 + t * dz
                bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=0.2 * size, matrix=__import__("mathutils").Matrix.Translation((px, py, pz + 0.22 * size)) @ __import__("mathutils").Matrix.Diagonal((1, 0.8, 1.2, 1)))
                bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=0.12 * size, matrix=__import__("mathutils").Matrix.Translation((px, py, pz + 0.62 * size)))
                x += step
    return merged(name, m, build, smooth=False)

def cellcol(name, scale=6.0, base=(0.1, 0.1, 0.12), tint=0.35, rough=0.9):
    """Multi-coloured random-cell material (crowd clothing): Voronoi cell colour blended onto a dark base."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; b = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord"); vo = N.new("ShaderNodeTexVoronoi"); vo.feature = "F1"; vo.inputs["Scale"].default_value = scale; L.new(tc.outputs["Object"], vo.inputs["Vector"])
    mx = N.new("ShaderNodeMixRGB"); mx.inputs["Fac"].default_value = tint; mx.inputs[1].default_value = (*base, 1); L.new(vo.outputs["Color"], mx.inputs[2])
    L.new(mx.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; return m

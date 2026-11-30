# the shared tail of the Episode 6 vignette bakes (see bake_kit.py)
# ------------------------------------------------------------------------------------------------ join, UVs, lightmap UVs, smoothing
def uv0(ob):
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap"); sp = SPEC[ob["mat"]]; size = sp["size"]
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs((n.x, n.y, n.z)[i]))                  # Blender axis of the face normal
        for lp in f.loops:
            v = lp.vert.co; x, y, z = v.x, v.z, -v.y                                              # back to three coords
            if sp.get("unit"):   # decals / the sky: 0..1 across the front face
                bb = [ob.bound_box[i] for i in range(8)]; bx0 = min(b[0] for b in bb); bx1 = max(b[0] for b in bb); bz0 = min(b[2] for b in bb); bz1 = max(b[2] for b in bb)
                if sp.get("unit") == "top":   # a flat-lay decal (a paper on a desk): 0..1 across x and the depth axis
                    by0 = min(b[1] for b in bb); by1 = max(b[1] for b in bb); u, w = (v.x - bx0) / max(bx1 - bx0, 1e-6), (v.y - by0) / max(by1 - by0, 1e-6)
                else: u, w = (v.x - bx0) / max(bx1 - bx0, 1e-6), (v.z - bz0) / max(bz1 - bz0, 1e-6)
            elif ax == 2: u, w = x / size, z / size          # a horizontal face (Blender z = three y): (x, z)
            elif ax == 0: u, w = z / size, y / size          # a face looking along x
            else: u, w = x / size, y / size                  # a face looking along z
            lp[layer].uv = (u, w)
    bm.to_mesh(me); bm.free()
for ob in PARTS: uv0(ob)
bpy.ops.object.select_all(action="DESELECT")
for ob in PARTS: ob.select_set(True)
bpy.context.view_layer.objects.active = PARTS[0]; bpy.ops.object.join()
kit = bpy.context.view_layer.objects.active; kit.name = NAME; me = kit.data
me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(38)
# a second UV map for the lightmap (a unique, non-overlapping atlas)
lm_uv = me.uv_layers.new(name="Lightmap"); me.uv_layers.active = lm_uv
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0035, area_weight=0.6, correct_aspect=True, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.0035, rotate=True); bpy.ops.object.mode_set(mode="OBJECT")
me.uv_layers.active = me.uv_layers["UVMap"]
print(NAME.upper(), len(me.vertices), "verts", len(me.polygons), "faces", len(me.materials), "materials")

# ------------------------------------------------------------------------------------------------ lights (the bake's twins of the live three.js lights)
def light(nm, kind, loc, col, watts, **kw):
    l = bpy.data.lights.new(nm, kind); l.color = col; l.energy = watts
    for k, v in kw.items(): setattr(l, k, v)
    o = bpy.data.objects.new(nm, l); sc.collection.objects.link(o); o.location = P(*loc); return o
LIGHTS()

# ------------------------------------------------------------------------------------------------ a look-dev camera
def camera(nm, pos, look, lens):
    cd = bpy.data.cameras.new(nm); cd.lens = lens; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24
    co = bpy.data.objects.new(nm, cd); sc.collection.objects.link(co); co.location = P(*pos)
    co.rotation_euler = (P(*look) - P(*pos)).to_track_quat("-Z", "Y").to_euler(); return co
cam = camera("cam", *CAM)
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
    img = bpy.data.images.new(f"{NAME}_lm", LM, LM, alpha=False, float_buffer=True); img.colorspace_settings.name = "Non-Color"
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
    img.filepath_raw = os.path.join(OUT, f"{NAME}_lm.exr"); img.file_format = "OPEN_EXR"; sc.render.image_settings.file_format = "OPEN_EXR"; sc.render.image_settings.color_depth = "16"; sc.render.image_settings.exr_codec = "ZIP"
    img.save_render(os.path.join(OUT, f"{NAME}_lm.exr"), scene=sc); print("BAKED", os.path.join(OUT, f"{NAME}_lm.exr"))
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
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, f"{NAME}.glb"), export_format="GLB", use_selection=True, export_image_format="JPEG", export_jpeg_quality=86,
                              export_texcoords=True, export_normals=True, export_materials="EXPORT", export_cameras=False, export_lights=False, export_apply=True, export_yup=True)
    print("EXPORTED", os.path.join(OUT, f"{NAME}.glb"), os.path.getsize(os.path.join(OUT, f"{NAME}.glb")) // 1024, "KB")

if "bake" in STAGES: bake()
if "export" in STAGES: export()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"{NAME}.blend"))
print("DONE")

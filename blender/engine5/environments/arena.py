"""Grand Arena & Spectator Stands, epic stadium: textured stone arena slabs (rough, no white blobs), a curved-feeling multi-tier stone bowl with stepped seating and packed crowd silhouettes,
fluttering teal/gold banners, flaming braziers, a striped-awning snack stand, arched barrier wall with dark niches, warm sun + cool sky fill and atmospheric depth haze.
Layers: foreground brazier + banner pole, midground arena floor + braziers, background barrier wall, snack stand, stands, banners."""
import math, random
from . import common as C
P = math.pi

CREST = (0.0, 3.0)                                                     # the gold crest embedded in the arena floor (Vance always stands here)
SPECTATOR_X = 1.4                                                      # the heckling spectator's spot on the front tier; the crowd is cleared around it
def build(sc):
    r = random.Random(9)
    C.sky((1.0, 0.72, 0.5), (0.3, 0.5, 0.92), 0.5, 0.4, 0.8)
    slab = C.pmat("slab", (0.09, 0.085, 0.1), (0.2, 0.18, 0.17), "brick", 3.0, 0.22, 0.55, 0.1, bw=1.2, bh=1.2, mortar=(0.04, 0.04, 0.05), mort_size=0.018, spec=0.3)
    stone = C.pmat("astone", (0.34, 0.3, 0.3), (0.55, 0.48, 0.42), "brick", 2.2, 0.8, 0.85, 0.2, bw=0.7, bh=0.35, rot=(P / 2, 0, 0), mortar=(0.1, 0.09, 0.09), mort_size=0.04)
    stone_t = C.pmat("astone_t", (0.3, 0.26, 0.26), (0.5, 0.44, 0.38), "noise", 7.0, 0.7, 0.85, 0.2, detail=10)
    tier = C.pmat("atier", (0.3, 0.27, 0.28), (0.5, 0.45, 0.4), "brick", 2.0, 0.8, 0.85, 0.2, bw=1.4, bh=0.45, rot=(P / 2, 0, 0), mortar=(0.08, 0.07, 0.08), mort_size=0.03)
    iron = C.pmat("airon", (0.04, 0.04, 0.045), (0.3, 0.17, 0.08), "noise", 25.0, 0.5, 0.5, 0.25, metal=0.8, contrast=(0.55, 0.75))
    wood = C.pmat("awood", (0.2, 0.11, 0.05), (0.42, 0.26, 0.12), "wood", 12.0, 0.3, 0.65, 0.2, stretch=(1, 0.2, 1), contrast=(0.4, 0.62))
    cloth_r = C.pmat("awnR", (0.55, 0.06, 0.06), (0.8, 0.15, 0.1), "noise", 40.0, 0.5, 0.9, 0.1); cloth_w = C.pmat("awnW", (0.8, 0.75, 0.62), (0.92, 0.88, 0.75), "noise", 40.0, 0.5, 0.9, 0.1)
    teal = C.pmat("aT", (0.03, 0.42, 0.44), (0.1, 0.65, 0.65), "noise", 20.0, 0.3, 0.8, 0.1); gold = C.pmat("aG", (0.78, 0.55, 0.06), (0.98, 0.78, 0.22), "noise", 20.0, 0.3, 0.6, 0.1)
    flameO = C.emat("flO", (1.0, 0.16, 0.01), 1.0); flameY = C.emat("flY", (1.0, 0.5, 0.06), 1.5); ember = C.emat("aemb", (1.0, 0.45, 0.1), 3.5); bulb = C.emat("bulb", (1.0, 0.78, 0.4), 8.0)
    snackc = C.pmat("snackc", (0.45, 0.28, 0.12), (0.65, 0.42, 0.2), "wood", 10.0, 0.4, 0.6, 0.2, stretch=(0.3, 1, 1), contrast=(0.4, 0.62))
    # arena floor + low barrier wall with arched niches
    C.box("floor", slab, (0, 12, -0.05), (70, 50, 0.1))
    WY = 6.5
    C.box("barrier", stone, (0, WY, 0.85), (60, 0.8, 1.7), bevel=0.04); C.box("bcap", stone_t, (0, WY - 0.05, 1.75), (60.4, 1.1, 0.14), bevel=0.04); C.box("bbase", stone_t, (0, WY - 0.3, 0.1), (60.4, 1.4, 0.2), bevel=0.03)
    for k in range(-7, 8):
        x = k * 4.0
        if abs(x + 4) < 2.2: continue                                                    # the snack stand sits here
        C.box(f"niche{k}", C.pmat(f"nic{k}", (0.01, 0.01, 0.015), (0.04, 0.035, 0.04), "noise", 8, 0.2, 0.9, 0.1), (x, WY - 0.38, 0.65), (1.7, 0.08, 1.15)); C.arch(f"nar{k}", stone_t, x, WY - 0.4, 1.2, 1.7, 0.3, 0.22, "x", 7)
    trimm = C.pmat("floortrim", (0.22, 0.2, 0.17), (0.36, 0.32, 0.26), "noise", 6, 0.3, 0.7, 0.2)
    for yy in (1.6, 5.0): C.box(f"ftrim{yy}", trimm, (0, yy, 0.006), (60, 0.09, 0.014))
    for xx in (-6.0, 6.0): C.box(f"ftrimx{xx}", trimm, (xx, 6, 0.006), (0.09, 40, 0.014))
    crk = C.pmat("crack", (0.005, 0.005, 0.006), (0.02, 0.02, 0.02), "noise", 4, 0.0, 0.9, 0.0)
    def cracks(bm):
        for _ in range(26):
            x, y = r.uniform(-8, 8), r.uniform(-2.5, 5.5)
            for _s in range(r.randint(3, 6)):
                nx, ny = x + r.uniform(-0.35, 0.35), y + r.uniform(0.1, 0.4); dx, dy = nx - x, ny - y; L = math.hypot(dx, dy); px, py = -dy / L * 0.006, dx / L * 0.006
                a, b, c, d = bm.verts.new((x - px, y - py, 0.004)), bm.verts.new((x + px, y + py, 0.004)), bm.verts.new((nx + px, ny + py, 0.004)), bm.verts.new((nx - px, ny - py, 0.004)); bm.faces.new((a, b, c, d)); x, y = nx, ny
    C.merged("cracks", crk, cracks)
    # the gold crest: a metal disc with a raised rim, a stone trim ring and a six-pointed star, set into the floor
    gold = C.pmat("crestgold", (0.7, 0.45, 0.08), (1.0, 0.75, 0.25), "noise", 9.0, 0.25, 0.33, 0.12, metal=0.9, spec=0.6); golddk = C.pmat("crestdk", (0.35, 0.2, 0.03), (0.6, 0.4, 0.08), "noise", 9.0, 0.25, 0.4, 0.12, metal=0.85)
    cx, cy = CREST
    C.cyl("crest_trim", trimm, (cx, cy, 0.004), 1.95, 0.02, 48); C.cyl("crest_disc", gold, (cx, cy, 0.016), 1.7, 0.03, 48); C.cyl("crest_inner", golddk, (cx, cy, 0.034), 1.32, 0.012, 48)
    C.cyl("crest_core", gold, (cx, cy, 0.044), 0.42, 0.016, 32)
    for k in range(6):
        a = k * math.pi / 3; C.box(f"crest_ray{k}", gold, (cx + math.cos(a) * 0.82, cy + math.sin(a) * 0.82, 0.046), (0.9, 0.12, 0.016), (0, 0, a), 0.004)
    for k in range(8): C.box(f"crest_rune{k}", golddk, (cx + math.cos(k * math.pi / 4 + 0.39) * 1.52, cy + math.sin(k * math.pi / 4 + 0.39) * 1.52, 0.03), (0.22, 0.07, 0.014), (0, 0, k * math.pi / 4 + 0.39 + math.pi / 2))
    # the railing along the front tier (the spectator leans over it)
    RY, RZ = WY + 1.6 - 0.62, 1.7 + 1.6
    for k in range(-24, 25): C.cyl(f"rail_post{k}", iron, (k * 1.2, RY, RZ + 0.4), 0.03, 0.8, 8)
    C.cyl("rail_top", iron, (0, RY, RZ + 0.82), 0.04, 60.0, 10, (0, math.pi / 2, 0)); C.cyl("rail_mid", iron, (0, RY, RZ + 0.42), 0.025, 60.0, 8, (0, math.pi / 2, 0))
    # stepped stone tiers + seat rows + crowd
    for t in range(9):
        h = 1.7 + (t + 1) * 1.6; y = WY + 1.6 + t * 1.6
        C.box(f"tier{t}", tier, (0, y, h / 2), (60, 1.6, h), bevel=0.03); C.box(f"seat{t}", stone_t, (0, y - 0.7, h + 0.06), (60, 0.35, 0.12), bevel=0.02)
    cm = C.cellcol("crowdm", 7.0, (0.05, 0.04, 0.06), 0.6)
    C.crowd("crowd", cm, -28, 28, WY + 1.3, 9, 1.7 + 1.6, 1.6, 1.6, 0.62, seed=6, size=1.25, skip=lambda x, y: abs(x - SPECTATOR_X) < 0.85 and y < WY + 2.0)
    for s in (-1, 1):                                                                    # side stands
        for t in range(7):
            x = s * (14 + t * 2.0); h = 1.4 + (t + 1) * 0.8
            C.box(f"sside{s}{t}", tier, (x, 6, h / 2), (2.0, 24, h), bevel=0.03)
        C.crowd(f"scrowd{s}", cm, -11, 11, 0.0, 1, 0, 1, 0, 0.62, seed=7, skip=lambda x, y: True)
    # banners hanging from the upper wall + poles
    UW = WY + 1.6 + 9 * 1.6 + 0.9; ZT = 1.7 + 9 * 1.6                                   # the upper arcade starts where the top tier ends (z ~ 16)
    C.box("upperwall", stone, (0, UW + 0.6, 14.0), (64, 0.8, 28), bevel=0.05)
    C.box("arcfloor", stone_t, (0, UW - 0.9, ZT + 0.1), (64, 2.4, 0.3), bevel=0.04)
    dk = C.pmat("arcdark", (0.015, 0.012, 0.015), (0.05, 0.04, 0.045), "noise", 6, 0.2, 0.9, 0.1)
    for k in range(-5, 6):
        x = k * 6.0; C.column(f"pil{k}", stone_t, stone_t, x, UW - 0.9, 9.0 + ZT - 1.0, 0.62)                       # big stone pillars with bases and caps
        if k < 5:
            C.box(f"arcnich{k}", dk, (x + 3.0, UW + 0.15, ZT + 3.9), (4.6, 0.1, 6.0)); C.arch(f"uarch{k}", stone_t, x + 3.0, UW + 0.1, ZT + 6.9, 4.6, 0.9, 0.55, "x", 11)
            C.banner(f"ban{k}", teal if k % 2 else gold, x + 3.0, UW - 1.0, ZT + 8.2, 2.6, 9.0, phase=k * 0.9, amp=0.5)
    C.box("roof", stone_t, (0, 12.0, 29.0), (70, 26.0, 1.4), bevel=0.05)                                       # a stone canopy closes the upper frame (no empty sky)
    for k in range(-5, 6): C.box(f"rbeam{k}", stone, (k * 6.0, 12.0, 28.0), (0.9, 26.0, 1.0), bevel=0.04)
    for k in range(0, 5): C.box(f"rcross{k}", stone, (0, 1.0 + k * 5.5, 28.1), (70, 0.7, 0.8), bevel=0.04)
    C.area("roofbounce", (0, 12, 18), (0, 13, 29), (1.0, 0.7, 0.45), 900, 14.0, 10.0)
    C.box("cornice", stone_t, (0, UW - 0.5, 25.6), (64, 2.2, 0.8), bevel=0.06); C.box("cornice2", stone, (0, UW - 0.6, 26.4), (64, 1.4, 0.8), bevel=0.05)
    C.box("midband", stone_t, (0, UW - 0.6, ZT + 11.4), (64, 1.3, 0.5), bevel=0.04)
    for k in range(-3, 4):
        x = k * 8.0 + 2.0; C.cyl(f"bpole{k}", iron, (x, WY + 0.6, 4.0), 0.04, 8.0, 6); C.banner(f"fban{k}", gold if k % 2 else teal, x, WY + 0.6, 7.6, 1.1, 3.4, phase=k * 1.7, amp=0.3)
    # braziers
    import bmesh as _bm
    from mathutils import Matrix as _M
    def teardrop(bm, cx, cy, cz, rad, hgt, lean=(0.0, 0.0), seg=12, ring=9):
        new = _bm.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1.0, matrix=_M.Translation((cx, cy, cz)))["verts"]
        for v in new:
            z = v.co.z - cz; t = max(0.0, z) / 1.0; k = max(0.0, 1 - t) ** 0.9 if z > 0 else 1.0                  # taper to a point above, round below
            v.co.x = cx + (v.co.x - cx) * rad * k + lean[0] * t * t * hgt; v.co.y = cy + (v.co.y - cy) * rad * k + lean[1] * t * t * hgt; v.co.z = cz + z * (hgt if z > 0 else rad * 0.8)
    def flame(name, x, y, z0):
        C.merged(f"{name}_out", flameO, lambda bm: [teardrop(bm, x, y, z0 + 0.1, 0.13, 0.42), teardrop(bm, x + 0.07, y, z0 + 0.08, 0.06, 0.34, (0.12, 0.0)), teardrop(bm, x - 0.06, y + 0.04, z0 + 0.08, 0.05, 0.28, (-0.1, 0.04)), teardrop(bm, x, y - 0.07, z0 + 0.06, 0.045, 0.24, (0.0, -0.08))], smooth=True)
        C.merged(f"{name}_core", flameY, lambda bm: teardrop(bm, x, y, z0 + 0.08, 0.07, 0.26), smooth=True)
        for k in range(9): C.sphere(f"{name}e{k}", ember, (x + r.uniform(-0.2, 0.2), y + r.uniform(-0.2, 0.2), z0 + 0.5 + k * 0.17), 0.016 + 0.01 * r.random(), seg=5, ring=4)
    def brazier(name, x, y):
        for k in range(3):
            a = k * 2 * P / 3; C.cyl(f"{name}leg{k}", iron, (x + math.cos(a) * 0.22, y + math.sin(a) * 0.22, 0.45), 0.03, 0.95, 6, (math.sin(a) * 0.2, -math.cos(a) * 0.2, 0))
        C.cyl(f"{name}bowl", iron, (x, y, 0.95), 0.34, 0.2, 18, r2=0.2); C.cyl(f"{name}rim", iron, (x, y, 1.06), 0.36, 0.04, 18)
        flame(name, x, y, 1.08)
        C.point(f"{name}L", (x, y, 1.6), (1.0, 0.5, 0.15), 550, 0.2, 12)
    brazier("brzL", -1.9, 2.6); brazier("brzR", 3.8, 4.6); brazier("brzFG", -1.05, -1.4); brazier("brzFar", 8.0, 5.2)
    # snack stand against the barrier (background)
    sx, sy = -5.4, WY - 1.8
    C.box("sn_counter", snackc, (sx, sy, 0.55), (3.0, 1.1, 1.1), bevel=0.03); C.box("sn_top", wood, (sx, sy - 0.05, 1.12), (3.2, 1.3, 0.08), bevel=0.02)
    for s in (-1, 1): C.cyl(f"sn_post{s}", wood, (sx + s * 1.5, sy - 0.5, 1.5), 0.05, 3.0, 8)
    for k in range(9):
        C.box(f"awn{k}", cloth_r if k % 2 == 0 else cloth_w, (sx - 1.4 + k * 0.35, sy - 0.7, 2.95), (0.35, 1.7, 0.05), (-0.42, 0, 0))
        C.box(f"awf{k}", cloth_r if k % 2 == 0 else cloth_w, (sx - 1.4 + k * 0.35, sy - 1.5, 2.45), (0.35, 0.05, 0.28))
    for k in range(5): C.sphere(f"bulb{k}", bulb, (sx - 1.2 + k * 0.6, sy - 1.4, 2.28), 0.05, seg=6, ring=4)
    C.point("snackL", (sx, sy - 1.2, 2.2), (1.0, 0.7, 0.35), 260, 0.2, 7)
    C.box("sn_sign", C.emat("snsign", (1.0, 0.75, 0.25), 3.0), (sx, sy - 0.62, 3.25), (2.2, 0.06, 0.4))
    for k in range(5): C.cyl(f"jar{k}", C.gmat(f"jar{k}", (0.9, 0.7, 0.2), 0.05, 0.5, 0.5), (sx - 1.1 + k * 0.5, sy - 0.3, 1.32), 0.09, 0.3, 10)
    for k in range(6): C.sphere(f"nacho{k}", C.pmat(f"nach{k}", (0.9, 0.62, 0.15), (1.0, 0.78, 0.3), "noise", 30, 0.6, 0.7, 0.1), (sx + 0.4 + (k % 3) * 0.2, sy - 0.5 + (k // 3) * 0.2, 1.2), 0.1, (1, 1, 0.5), 8, 5)
    # light: warm late sun over the stands (backlit crowd), cool sky fill, warm Leo fill
    C.sun("sun", (-16, 30, 15), (0, 4, 0.3), 5.0, (1.0, 0.72, 0.42), 1.0)
    C.area("skyfill", (3.0, -4.0, 5.0), (0, 8, 1.2), (0.5, 0.65, 1.0), 70, 6.0)
    C.haze((0, 12, 6), (62, 40, 14), 0.0035, (1.0, 0.82, 0.62), 0.5)
    return dict(leo=(0, 0, 0, 0.0), cam=((0.2, -3.6, 1.3), (0, 8, 8.5), 22), exposure=-0.3, leo_fill=((-1.5, -3.0, 1.8), (1.0, 0.75, 0.5), 60), volume=True)

"""Magic School Classroom, warm interior: wood desks with open books and candles, slate chalkboard with glowing runes, tall arched windows with angled sunbeams (volumetric haze),
potion-bottle shelves, rafters, wainscot + baseboards + crown trim. Layers: foreground desk/chair, midground desks, background board + shelves + rafters."""
import math, random
from . import common as C
P = math.pi

def build(sc):
    r = random.Random(5)
    C.sky((0.55, 0.65, 0.85), (0.3, 0.45, 0.8), 0.35)
    plaster = C.pmat("plaster", (0.74, 0.66, 0.5), (0.58, 0.5, 0.37), "noise", 5.0, 0.5, 0.85, 0.2, detail=10)
    wood = C.pmat("cwood", (0.22, 0.12, 0.05), (0.42, 0.26, 0.12), "wood", 14.0, 0.1, 0.6, 0.2, stretch=(1, 0.2, 1), contrast=(0.4, 0.62))
    woodl = C.pmat("cwoodl", (0.36, 0.22, 0.1), (0.55, 0.36, 0.18), "wood", 16.0, 0.1, 0.55, 0.2, stretch=(0.15, 1, 1), contrast=(0.4, 0.62))
    floor = C.pmat("cfloor", (0.2, 0.11, 0.05), (0.4, 0.25, 0.12), "brick", 3.0, 0.18, 0.6, 0.15, bw=1.4, bh=0.17, mortar=(0.06, 0.04, 0.02), mort_size=0.012, coat=0.0, spec=0.25, contrast=(0.4, 0.62))
    stone = C.pmat("cstone", (0.5, 0.46, 0.4), (0.7, 0.64, 0.54), "brick", 2.0, 0.8, 0.85, 0.2, bw=0.45, bh=0.22, rot=(0, P / 2, 0), mortar=(0.15, 0.14, 0.12))
    stone_y = C.pmat("cstone_y", (0.5, 0.46, 0.4), (0.7, 0.64, 0.54), "brick", 2.0, 0.8, 0.85, 0.2, bw=0.45, bh=0.22, rot=(P / 2, 0, 0), mortar=(0.15, 0.14, 0.12))
    slate = C.pmat("slate", (0.03, 0.04, 0.04), (0.5, 0.52, 0.5), "noise", 4.0, 0.5, 0.9, 0.15, contrast=(0.62, 0.95), detail=6)
    paper = C.pmat("paper", (0.85, 0.8, 0.65), (0.95, 0.9, 0.78), "noise", 25.0, 0.2, 0.9, 0.1)
    rune = C.emat("rune", (0.3, 0.9, 1.0), 2.2); flame = C.emat("cflame", (1.0, 0.65, 0.2), 10.0); sky_em = C.emat("outside", (1.0, 0.92, 0.75), 4.0); sky_em.shadow_method = "NONE"
    wax = C.pmat("wax", (0.85, 0.8, 0.65), (0.95, 0.9, 0.8), "noise", 20.0, 0.3, 0.6, 0.1)
    X0, X1, Y0, Y1, H = -4.5, 4.5, -4.6, 8.0, 4.6
    # shell: floor, ceiling, back/front walls (plaster over a wood wainscot), left wall, right wall with arched windows
    C.box("floor", floor, (0, 1.7, -0.05), (9.4, 13, 0.1)); C.box("ceiling", wood, (0, 1.7, H + 0.05), (9.4, 13, 0.1))
    C.box("back", plaster, (0, Y1 + 0.15, H / 2), (9.4, 0.3, H)); C.box("front", plaster, (0, Y0 - 0.15, H / 2), (9.4, 0.3, H)); C.box("left", plaster, (X0 - 0.15, 1.7, H / 2), (0.3, 13, H))
    for nm, (lx, sy, ly) in (("back", (0, Y1 - 0.02, 9.2)), ("left", (X0 + 0.02, 0, 0))):
        pass
    C.box("wains_back", wood, (0, Y1 - 0.06, 0.55), (9.0, 0.1, 1.1), bevel=0.02); C.box("wains_left", wood, (X0 + 0.06, 1.7, 0.55), (0.1, 12.6, 1.1), bevel=0.02)
    C.box("rail_back", woodl, (0, Y1 - 0.08, 1.12), (9.0, 0.14, 0.08), bevel=0.02); C.box("rail_left", woodl, (X0 + 0.08, 1.7, 1.12), (0.14, 12.6, 0.08), bevel=0.02)
    C.box("base_back", woodl, (0, Y1 - 0.06, 0.1), (9.0, 0.1, 0.2), bevel=0.02); C.box("base_left", woodl, (X0 + 0.06, 1.7, 0.1), (0.1, 12.6, 0.2), bevel=0.02)
    C.box("crown_back", woodl, (0, Y1 - 0.1, H - 0.12), (9.0, 0.2, 0.22), bevel=0.03); C.box("crown_left", woodl, (X0 + 0.1, 1.7, H - 0.12), (0.2, 12.6, 0.22), bevel=0.03)
    # right wall with three arched windows (the sun comes through them)
    wy = (-0.4, 2.8, 6.0); ww = 1.5
    C.box("rwall_lo", stone, (X1 + 0.15, 1.7, 0.45), (0.3, 13, 0.9)); C.box("rwall_hi", stone, (X1 + 0.15, 1.7, H - 0.2), (0.3, 13, 0.4))
    edges = [Y0] + [v for y in wy for v in (y - ww / 2, y + ww / 2)] + [Y1]
    for i in range(0, len(edges), 2):
        a, b = edges[i], edges[i + 1]; C.box(f"pier{i}", stone, (X1 + 0.15, (a + b) / 2, 2.6), (0.3, b - a, 3.4), bevel=0.02)
    for i, y in enumerate(wy):
        C.arch(f"warch{i}", stone, X1 + 0.15, y, 3.2, ww, 0.34, 0.4, "y", 9)
        C.box(f"sill{i}", woodl, (X1 - 0.05, y, 0.92), (0.45, ww + 0.3, 0.1), bevel=0.02)
        C.box(f"mull{i}", wood, (X1 + 0.15, y, 2.1), (0.08, 0.06, 2.4)); C.box(f"tr{i}", wood, (X1 + 0.15, y, 2.0), (0.08, ww, 0.06)); C.box(f"tr2{i}", wood, (X1 + 0.15, y, 2.9), (0.08, ww, 0.06))
    C.box("outside", sky_em, (X1 + 4.0, 1.7, 2.5), (0.1, 16, 8))
    # chalkboard + glowing rune diagram + frame, teacher platform
    C.box("board", slate, (0, Y1 - 0.12, 2.35), (4.6, 0.06, 1.7)); 
    for nm, (p, d) in (("t", ((0, Y1 - 0.14, 3.24), (4.8, 0.12, 0.1))), ("b", ((0, Y1 - 0.14, 1.46), (4.8, 0.16, 0.1))), ("l", ((-2.35, Y1 - 0.14, 2.35), (0.1, 0.12, 1.8))), ("r", ((2.35, Y1 - 0.14, 2.35), (0.1, 0.12, 1.8)))): C.box("bf" + nm, woodl, p, d, bevel=0.02)
    C.box("ledge", woodl, (0, Y1 - 0.25, 1.4), (4.4, 0.18, 0.05), bevel=0.01)
    for k in range(3): C.box(f"chalk{k}", paper, (-0.5 + k * 0.4, Y1 - 0.26, 1.46), (0.03, 0.12, 0.03))
    ry = Y1 - 0.17
    from mathutils import Vector
    o = C.cyl("runering", rune, (0, ry, 2.4), 0.62, 0.012, 48, (P / 2, 0, 0)); o.scale = (1, 1, 1)
    C.cyl("runering2", rune, (0, ry, 2.4), 0.46, 0.012, 40, (P / 2, 0, 0))
    for k in range(3):
        a = k * 2 * P / 3 + P / 2; C.box(f"tri{k}", rune, (math.cos(a + P / 3) * 0.32, ry, 2.4 + math.sin(a + P / 3) * 0.32), (0.55, 0.012, 0.014), (0, -(a + P / 3 + P / 2), 0))
    for k in range(10):
        a = k * P / 5; C.box(f"rtick{k}", rune, (math.cos(a) * 0.54, ry, 2.4 + math.sin(a) * 0.54), (0.1, 0.014, 0.018), (0, -a, 0))
    for sx in (-1, 1):
        C.cyl(f"srr{sx}", rune, (sx * 1.5, ry, 2.5), 0.2, 0.012, 24, (P / 2, 0, 0))
        for k in range(4): C.box(f"srt{sx}{k}", rune, (sx * 1.5 + (k - 1.5) * 0.12, ry, 2.0), (0.05, 0.012, 0.012 + 0.03 * (k % 2)))
    C.point("runelight", (0, Y1 - 1.0, 2.4), (0.3, 0.85, 1.0), 25, 0.2, 5)
    C.box("platform", wood, (0, 6.6, 0.1), (5.2, 2.4, 0.2), bevel=0.02); C.box("tdesk", wood, (0, 6.8, 0.75), (1.8, 0.8, 0.07), bevel=0.02)
    for sx in (-1, 1): C.box(f"tdl{sx}", wood, (sx * 0.8, 6.8, 0.4), (0.08, 0.7, 0.7))
    # rafters, ridge beam
    for k in range(8): C.box(f"raft{k}", wood, (0, -3.5 + k * 1.6, H - 0.2), (9.0, 0.28, 0.36), bevel=0.03)
    C.box("ridge", wood, (0, 1.7, H - 0.1), (0.4, 13, 0.3), bevel=0.03)
    for sx in (-1, 1):
        for k in range(8): C.box(f"brace{sx}{k}", wood, (sx * 4.1, -3.5 + k * 1.6, H - 0.55), (0.5, 0.2, 0.2), (0, sx * 0.7, 0))
    # shelves with potion bottles (left wall)
    cols = [(0.9, 0.15, 0.3), (0.2, 0.7, 0.35), (0.25, 0.4, 0.95), (0.95, 0.65, 0.1), (0.6, 0.25, 0.85)]
    bm_ = [C.gmat(f"bottle{i}", c, 0.05, 0.55, 1.2) for i, c in enumerate(cols)]
    import bmesh
    for si, z in enumerate((1.5, 2.2, 2.9)):
        C.box(f"shelf{si}", woodl, (X0 + 0.28, 3.0, z), (0.5, 9.0, 0.06), bevel=0.01); C.box(f"shelfb{si}", wood, (X0 + 0.5, 3.0, z - 0.1), (0.04, 9.0, 0.14))
        for ci in range(5):
            ys = [y for y in [-1.0 + k * 0.62 for k in range(14)] if (round((y + 1.0) / 0.62) % 5) == ci]
            def build(bm, ys=ys, z=z):
                for y in ys:
                    h = r.uniform(0.22, 0.34); rr = r.uniform(0.05, 0.075)
                    bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=rr, radius2=rr, depth=h, matrix=__import__("mathutils").Matrix.Translation((X0 + 0.3, y + 3.0 - 3.0 + 0.0, z + 0.03 + h / 2)))
                    bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=rr * 0.4, radius2=rr * 0.4, depth=0.1, matrix=__import__("mathutils").Matrix.Translation((X0 + 0.3, y, z + 0.03 + h + 0.04)))
            C.merged(f"bottles{si}{ci}", bm_[ci], build, smooth=True)
    # desks (two rows) with chairs, open books and candles
    def desk(x, y, tag, book=True, candle=True, chair=True):
        C.box(f"dt{tag}", woodl, (x, y, 0.72), (1.3, 0.7, 0.06), bevel=0.015)
        for sx in (-1, 1):
            for sy in (-1, 1): C.box(f"dl{tag}{sx}{sy}", wood, (x + sx * 0.58, y + sy * 0.28, 0.35), (0.06, 0.06, 0.7))
        C.box(f"dbar{tag}", wood, (x, y - 0.28, 0.3), (1.1, 0.04, 0.05))
        if chair: C.box(f"seat{tag}", woodl, (x, y - 0.72, 0.44), (0.5, 0.45, 0.05), bevel=0.01); C.box(f"chback{tag}", woodl, (x, y - 0.95, 0.75), (0.5, 0.05, 0.5), bevel=0.01)
        for sx in ((-1, 1) if chair else ()):
            for sy in (-1, 1): C.box(f"cl{tag}{sx}{sy}", wood, (x + sx * 0.21, y - 0.72 + sy * 0.18, 0.21), (0.04, 0.04, 0.42))
        if book:
            C.box(f"bkl{tag}", paper, (x - 0.12, y, 0.77), (0.22, 0.3, 0.025), (0, -0.12, 0)); C.box(f"bkr{tag}", paper, (x + 0.12, y, 0.77), (0.22, 0.3, 0.025), (0, 0.12, 0))
            C.box(f"bkc{tag}", C.pmat(f"cover{tag}", (0.35, 0.08, 0.06), (0.5, 0.15, 0.1), "noise", 12, 0.5, 0.7, 0.2), (x, y, 0.745), (0.5, 0.32, 0.015))
        if candle:
            C.cyl(f"cand{tag}", wax, (x + 0.45, y + 0.15, 0.82), 0.03, 0.14, 10); C.sphere(f"fl{tag}", flame, (x + 0.45, y + 0.15, 0.92), 0.022, (1, 1, 1.9))
            C.point(f"cl_{tag}", (x + 0.45, y + 0.15, 0.97), (1.0, 0.6, 0.22), 14, 0.04, 2.8)
    for i, y in enumerate((1.3, 3.3, 5.2)):
        desk(-2.4, y, f"L{i}"); desk(2.4, y, f"R{i}", book=(i != 1))
    desk(-0.35, -1.0, "FGL", chair=False); C.box("fg_chair_R", woodl, (2.2, -0.4, 0.44), (0.5, 0.45, 0.05), bevel=0.01); C.box("fg_chair_Rb", woodl, (2.2, -0.65, 0.8), (0.5, 0.05, 0.6), bevel=0.01)
    for sx in (-1, 1):
        for sy in (-1, 1): C.box(f"fgcl{sx}{sy}", wood, (2.2 + sx * 0.21, -0.4 + sy * 0.18, 0.21), (0.04, 0.04, 0.42))
    # lights: warm low sun through the windows (angled beams), cool window fill, warm candles
    C.sun("sun", (14, -4, 6.8), (0, 3, 0.3), 12.0, (1.0, 0.82, 0.55), 0.9)
    C.area("coolfill", (3.8, 0.5, 3.2), (-1, 2, 1.0), (0.5, 0.65, 1.0), 220, 3.0, 2.0)
    C.point("ceilwarm", (0, 2.5, 3.8), (1.0, 0.75, 0.45), 160, 0.3, 12)
    C.haze((0, 1.7, 2.3), (9.2, 13.0, 5.4), 0.016, (1.0, 0.9, 0.75), 0.6)
    return dict(leo=(0.9, 0.2, 0, 0.0), cam=((-0.6, -3.2, 1.55), (1.8, 2.5, 1.05), 30), leo_fill=((-0.2, -2.6, 1.8), (1.0, 0.78, 0.55), 70), volume=True, exposure=0.3)

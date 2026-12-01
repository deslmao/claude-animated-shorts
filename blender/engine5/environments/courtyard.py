"""Magic Training Courtyard, golden hour: worn cobblestone with grass, low stone walls, wooden target dummies (one scorched), arched stone colonnade, hedges and trees,
a low warm sun casting long shadows against a cool sky fill. Layers: foreground barrel + foliage, midground dummies/walls, background colonnade, hedges, trees."""
import math, random
from . import common as C
P = math.pi

def build(sc):
    r = random.Random(3)
    C.sky((1.0, 0.55, 0.22), (0.18, 0.3, 0.7), 0.45, 0.42, 0.8)
    cob = C.pmat("cobble", (0.3, 0.26, 0.22), (0.6, 0.5, 0.38), "brick", 3.0, 0.7, 0.85, 0.25, bw=0.3, bh=0.24, mortar=(0.16, 0.14, 0.1), mort_size=0.03, spec=0.2, contrast=(0.2, 0.8))
    stone_x = C.pmat("stone_x", (0.42, 0.38, 0.34), (0.62, 0.56, 0.48), "brick", 2.5, 0.8, 0.9, 0.2, bw=0.55, bh=0.26, rot=(0, P / 2, 0), mortar=(0.12, 0.11, 0.1), mort_size=0.05)
    stone_y = C.pmat("stone_y", (0.42, 0.38, 0.34), (0.62, 0.56, 0.48), "brick", 2.5, 0.8, 0.9, 0.2, bw=0.55, bh=0.26, rot=(P / 2, 0, 0), mortar=(0.12, 0.11, 0.1), mort_size=0.05)
    trim = C.pmat("trim", (0.55, 0.5, 0.43), (0.72, 0.66, 0.56), "noise", 5.0, 0.5, 0.75, 0.2)
    wood = C.pmat("wood", (0.28, 0.17, 0.08), (0.46, 0.3, 0.15), "wood", 10.0, 0.35, 0.65, 0.2, stretch=(1, 0.15, 1), contrast=(0.4, 0.62))
    burlap = C.pmat("burlap", (0.5, 0.4, 0.2), (0.66, 0.55, 0.33), "noise", 40.0, 0.9, 0.95, 0.1, stretch=(1, 1, 3))
    char = C.pmat("char", (0.02, 0.018, 0.015), (0.22, 0.12, 0.05), "noise", 18.0, 0.8, 0.9, 0.1, contrast=(0.35, 0.55), emit=(1.0, 0.25, 0.02), es=0.0)
    leaf = C.pmat("leaf", (0.06, 0.18, 0.04), (0.26, 0.42, 0.08), "noise", 14.0, 0.9, 0.8, 0.2, detail=10)
    leafd = C.pmat("leafd", (0.02, 0.07, 0.02), (0.08, 0.17, 0.04), "noise", 16.0, 0.9, 0.8, 0.2, detail=10)
    leaf2 = C.pmat("leaf2", (0.1, 0.24, 0.05), (0.32, 0.46, 0.1), "noise", 22.0, 0.9, 0.8, 0.2)
    gr = C.pmat("grass", (0.1, 0.22, 0.04), (0.42, 0.5, 0.1), "noise", 30.0, 0.0, 0.85, 0.1)
    dark = C.pmat("interior", (0.15, 0.1, 0.07), (0.3, 0.2, 0.12), "brick", 1.0, 0.6, 0.8, 0.2, bw=0.5, bh=0.25, rot=(P / 2, 0, 0))
    ember = C.emat("ember", (1.0, 0.35, 0.05), 6.0); lamp = C.emat("lamp", (1.0, 0.7, 0.3), 9.0)
    # ground + grass
    C.box("ground", cob, (0, 6, -0.05), (40, 40, 0.1))
    C.grass("grass", gr, (-12, 12, -3, 12), 1800, 1, h=(0.06, 0.2), skip=lambda x, y: abs(x) < 0.9 and -1 < y < 1)
    for sx in (-1, 1): C.box(f"grassbed{sx}", gr, (sx * 8.5, 7, -0.02), (7, 12, 0.08))
    # low stone walls with cap stones
    for sx, L, y in ((-1, 9, 6.0), (1, 6, 5.0)):
        x = sx * 4.4; C.box(f"wall{sx}", stone_x, (x, y, 0.4), (0.6, L, 0.8), bevel=0.03); C.box(f"wallcap{sx}", trim, (x, y, 0.86), (0.8, L + 0.1, 0.12), bevel=0.04)
        for k in range(int(L / 1.2)): C.box(f"wpost{sx}{k}", trim, (x, y - L / 2 + 0.6 + k * 1.2, 0.95), (0.84, 0.1, 0.16), bevel=0.02)
    # colonnade: 5 columns, 4 arches, entablature band, roof slab, warm interior behind
    cols = [-6, -3, 0, 3, 6]
    for i, x in enumerate(cols): C.column(f"col{i}", trim, trim, x, 9.0, 3.0, 0.3)
    for i in range(4):
        cx = -4.5 + i * 3; C.arch(f"arch{i}", stone_y, cx, 9.0, 3.0, 2.4, 0.7, 0.5, "x", 9)
    C.box("band", stone_y, (0, 9.0, 5.2), (13.4, 0.7, 1.0), bevel=0.04); C.box("cornice", trim, (0, 8.9, 5.85), (13.8, 1.1, 0.3), bevel=0.05); C.box("roof", trim, (0, 10.3, 6.1), (13.8, 3.2, 0.3))
    C.box("rear", dark, (0, 11.4, 3), (14, 0.4, 6)); C.box("floor_in", cob, (0, 10.2, 0.0), (13, 3, 0.06))
    for i, x in enumerate((-4.5, -1.5, 1.5, 4.5)):
        C.sphere(f"lamp{i}", lamp, (x, 10.2, 2.4), 0.14); C.point(f"lampl{i}", (x, 10.0, 2.4), (1.0, 0.62, 0.25), 520, 0.2, 9)
        C.box(f"beam{i}", wood, (x, 10.3, 4.1), (0.2, 2.6, 0.24), bevel=0.02)
    # hedges + trees behind the walls
    for sx in (-1, 1):
        for k, y in enumerate((6.8, 8.1)): C.box(f"hedge{sx}{k}", leaf2, (sx * 6.2, y, 0.65), (2.6, 1.0, 1.3), bevel=0.25)
        for k in range(3):
            tx, ty = sx * (7.2 + k * 1.8), 12.5 + k * 1.5; C.cyl(f"trunk{sx}{k}", wood, (tx, ty, 1.6), 0.26, 3.2, 10, r2=0.18)
            for j in range(5): C.sphere(f"canopy{sx}{k}{j}", leaf, (tx + r.uniform(-1.0, 1.0), ty + r.uniform(-0.8, 0.8), 3.9 + r.uniform(-0.4, 0.9)), r.uniform(1.2, 1.7), seg=10, ring=7)
    # dummies: post, crossbar, torso, head (one scorched)
    def dummy(x, y, rot, scorch=False, tilt=0.0):
        m = char if scorch else burlap
        C.cyl(f"dpost{x}", wood, (x, y, 0.75), 0.07, 1.5, 10); C.box(f"dbase{x}", wood, (x, y, 0.07), (0.9, 0.12, 0.1), (0, 0, rot), 0.02); C.box(f"dbase2{x}", wood, (x, y, 0.07), (0.12, 0.9, 0.1), (0, 0, rot), 0.02)
        C.box(f"darm{x}", wood, (x, y, 1.2), (0.85, 0.09, 0.09), (0, 0, rot), 0.015); C.cyl(f"dtorso{x}", m, (x, y, 1.12), 0.2, 0.55, 14, bevel=0.0)
        for k in (0.0, 0.2): C.cyl(f"drope{x}{k}", wood, (x, y, 0.95 + k), 0.215, 0.035, 14)
        C.sphere(f"dhead{x}", m, (x, y, 1.66), 0.17, (1, 1, 1.1))
        if scorch:
            for k in range(4): C.sphere(f"dember{k}", ember, (x + r.uniform(-0.14, 0.14), y - 0.17, 1.0 + r.uniform(0, 0.6)), 0.018)
            C.point("dscorch", (x, y - 0.3, 1.1), (1.0, 0.35, 0.08), 18, 0.1, 2.5)
    dummy(-2.4, 2.0, 0.3); dummy(2.7, 3.5, -0.4, True); dummy(-3.2, 5.2, 0.9)
    # weapon rack (midground, right)
    C.box("rack", wood, (3.6, 1.6, 0.55), (1.3, 0.12, 0.08), bevel=0.02); C.box("rack2", wood, (3.6, 1.6, 1.0), (1.3, 0.12, 0.08), bevel=0.02)
    for k in range(4):
        C.box(f"rpost{k}", wood, (3.0 + k * 0.4, 1.6, 0.6), (0.06, 0.1, 1.2), bevel=0.01)
    for k in range(3): C.cyl(f"sword{k}", wood, (3.2 + k * 0.4, 1.6, 0.85), 0.03, 1.3, 8, (0.06, 0.05 * k, 0))
    # foreground framing: barrel lower-left, foliage top-right
    C.cyl("barrel", wood, (-0.5, -1.35, 0.4), 0.3, 0.8, 18, r2=0.3); 
    for z in (0.15, 0.65): C.cyl(f"hoop{z}", C.pmat(f"iron{z}", (0.1, 0.1, 0.11), (0.25, 0.25, 0.27), "noise", 20, 0.4, 0.5, 0.2, metal=0.8), (-0.5, -1.35, z), 0.315, 0.05, 18)
    for k, (dx, dz, rr) in enumerate(((0.65, 2.15, 0.34), (0.45, 2.4, 0.28), (0.85, 1.85, 0.26))): C.sphere(f"fg{k}", leafd, (dx, -1.3, dz), rr, seg=10, ring=7)
    # light: low warm golden sun from behind-left (long shadows toward the camera), cool sky fill, warm lamps behind the arches
    C.sun("sun", (-10, 5, 4.6), (0, 0, 0.3), 11.0, (1.0, 0.58, 0.24), 1.0)
    C.area("skyfill", (2.0, -3.5, 4.0), (0, 3, 0.8), (0.45, 0.6, 1.0), 40, 6.0)
    C.haze((0, 5, 3.5), (34, 30, 8), 0.007, (1.0, 0.8, 0.6), 0.5)
    return dict(leo=(0, 0, 0, 0.0), cam=((0.2, -3.0, 1.3), (0, 1.5, 1.05), 28), leo_fill=((-1.6, -3.0, 1.7), (1.0, 0.72, 0.5), 45), volume=True)

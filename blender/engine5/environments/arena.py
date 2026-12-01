"""Grand Arena & Spectator Stands, epic stadium: textured stone arena slabs (rough, no white blobs), a curved-feeling multi-tier stone bowl with stepped seating and packed crowd silhouettes,
fluttering teal/gold banners, flaming braziers, a striped-awning snack stand, arched barrier wall with dark niches, warm sun + cool sky fill and atmospheric depth haze.
Layers: foreground brazier + banner pole, midground arena floor + braziers, background barrier wall, snack stand, stands, banners."""
import math, random
from . import common as C
P = math.pi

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
    flameO = C.emat("flO", (1.0, 0.3, 0.04), 3.0); flameY = C.emat("flY", (1.0, 0.65, 0.15), 4.0); ember = C.emat("aemb", (1.0, 0.3, 0.05), 5.0); bulb = C.emat("bulb", (1.0, 0.78, 0.4), 8.0)
    snackc = C.pmat("snackc", (0.45, 0.28, 0.12), (0.65, 0.42, 0.2), "wood", 10.0, 0.4, 0.6, 0.2, stretch=(0.3, 1, 1), contrast=(0.4, 0.62))
    # arena floor + low barrier wall with arched niches
    C.box("floor", slab, (0, 12, -0.05), (70, 50, 0.1))
    WY = 6.5
    C.box("barrier", stone, (0, WY, 0.85), (60, 0.8, 1.7), bevel=0.04); C.box("bcap", stone_t, (0, WY - 0.05, 1.75), (60.4, 1.1, 0.14), bevel=0.04); C.box("bbase", stone_t, (0, WY - 0.3, 0.1), (60.4, 1.4, 0.2), bevel=0.03)
    for k in range(-7, 8):
        x = k * 4.0
        if abs(x + 9) < 2.2: continue                                                    # the snack stand sits here
        C.box(f"niche{k}", C.pmat(f"nic{k}", (0.01, 0.01, 0.015), (0.04, 0.035, 0.04), "noise", 8, 0.2, 0.9, 0.1), (x, WY - 0.38, 0.65), (1.7, 0.08, 1.15)); C.arch(f"nar{k}", stone_t, x, WY - 0.4, 1.2, 1.7, 0.3, 0.22, "x", 7)
    # stepped stone tiers + seat rows + crowd
    for t in range(9):
        h = 1.7 + (t + 1) * 1.25; y = WY + 1.6 + t * 2.0
        C.box(f"tier{t}", tier, (0, y, h / 2), (60, 2.0, h), bevel=0.03); C.box(f"seat{t}", stone_t, (0, y - 0.7, h + 0.06), (60, 0.35, 0.12), bevel=0.02)
    cm = C.cellcol("crowdm", 7.0, (0.05, 0.04, 0.06), 0.6)
    C.crowd("crowd", cm, -28, 28, WY + 1.3, 9, 1.7 + 1.25, 2.0, 1.25, 0.62, seed=6, size=1.25)
    for s in (-1, 1):                                                                    # side stands
        for t in range(7):
            x = s * (14 + t * 2.0); h = 1.4 + (t + 1) * 0.8
            C.box(f"sside{s}{t}", tier, (x, 6, h / 2), (2.0, 24, h), bevel=0.03)
        C.crowd(f"scrowd{s}", cm, -11, 11, 0.0, 1, 0, 1, 0, 0.62, seed=7, skip=lambda x, y: True)
    # banners hanging from the upper wall + poles
    UW = WY + 1.6 + 9 * 2.0 + 0.5
    C.box("upperwall", stone, (0, UW, 8.5), (60, 1.2, 17), bevel=0.05)
    for k in range(-5, 6):
        x = k * 5.2; C.banner(f"ban{k}", teal if k % 2 else gold, x, UW - 0.7, 13.5, 2.2, 7.5, phase=k * 0.9, amp=0.45)
    for k in range(-3, 4):
        x = k * 8.0 + 2.0; C.cyl(f"bpole{k}", iron, (x, WY + 0.6, 4.0), 0.04, 8.0, 6); C.banner(f"fban{k}", gold if k % 2 else teal, x, WY + 0.6, 7.6, 1.1, 3.4, phase=k * 1.7, amp=0.3)
    # braziers
    def brazier(name, x, y):
        for k in range(3):
            a = k * 2 * P / 3; C.cyl(f"{name}leg{k}", iron, (x + math.cos(a) * 0.22, y + math.sin(a) * 0.22, 0.45), 0.03, 0.95, 6, (math.sin(a) * 0.2, -math.cos(a) * 0.2, 0))
        C.cyl(f"{name}bowl", iron, (x, y, 0.95), 0.34, 0.2, 18, r2=0.2); C.cyl(f"{name}rim", iron, (x, y, 1.06), 0.36, 0.04, 18)
        C.cyl(f"{name}f1", flameO, (x, y, 1.3), 0.2, 0.55, 12, r2=0.01); C.cyl(f"{name}f2", flameY, (x, y, 1.2), 0.11, 0.38, 10, r2=0.01)
        for k in range(5): C.sphere(f"{name}e{k}", ember, (x + r.uniform(-0.15, 0.15), y + r.uniform(-0.15, 0.15), 1.08), 0.03, seg=5, ring=4)
        C.point(f"{name}L", (x, y, 1.6), (1.0, 0.5, 0.15), 550, 0.2, 12)
    brazier("brzL", -3.4, 3.2); brazier("brzR", 3.8, 4.6); brazier("brzFG", -1.05, -1.4); brazier("brzFar", 8.0, 5.2)
    # snack stand against the barrier (background)
    sx, sy = -9.0, 4.7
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
    return dict(leo=(0, 0, 0, 0.0), cam=((0.2, -3.6, 1.3), (0, 8, 4.0), 24), exposure=-0.3, leo_fill=((-1.5, -3.0, 1.8), (1.0, 0.75, 0.5), 60), volume=True)

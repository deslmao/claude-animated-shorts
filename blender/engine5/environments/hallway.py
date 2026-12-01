"""School Locker Hallway, cool interior: a long corridor receding to a lit double door, scuffed teal lockers (vents, handles, numbers, crooked and ajar doors), glossy checker tile with grout,
bulletin boards with flyers, hanging tube lights, ceiling grid, trim; one warm classroom doorway breaks the cool palette. Layers: foreground bin + open locker door, midground lockers, background end doors."""
import math, random
from . import common as C
P = math.pi

def build(sc):
    r = random.Random(11)
    C.sky((0.1, 0.12, 0.2), (0.05, 0.06, 0.12), 0.2)
    W, H, Y0, Y1 = 2.0, 3.4, -5.0, 32.0
    tile = C.pmat("htile", (0.78, 0.74, 0.62), (0.03, 0.09, 0.1), "checker", 2.0, 0.08, 0.28, 0.06, bw=0.45, bh=0.45, mortar=(0.2, 0.2, 0.18), mort_size=0.012, coat=0.2, spec=0.5)
    plaster = C.pmat("hplaster", (0.5, 0.64, 0.6), (0.38, 0.5, 0.48), "noise", 5.0, 0.4, 0.85, 0.2, detail=10)
    ceil = C.pmat("hceil", (0.7, 0.7, 0.66), (0.5, 0.5, 0.48), "checker", 3.0, 0.5, 0.9, 0.1, bw=0.6, bh=0.6, mortar=(0.2, 0.2, 0.2), mort_size=0.015)
    lock_a = C.pmat("lockA", (0.1, 0.26, 0.34), (0.2, 0.42, 0.5), "noise", 14.0, 0.12, 0.42, 0.25, metal=0.55, spec=0.5, contrast=(0.35, 0.65))
    lock_b = C.pmat("lockB", (0.08, 0.2, 0.3), (0.16, 0.34, 0.44), "noise", 16.0, 0.12, 0.42, 0.25, metal=0.55, spec=0.5, contrast=(0.35, 0.65))
    dark = C.pmat("vent", (0.01, 0.02, 0.02), (0.05, 0.07, 0.08), "noise", 20.0, 0.2, 0.6, 0.1)
    steel = C.pmat("hsteel", (0.45, 0.46, 0.48), (0.7, 0.72, 0.74), "noise", 30.0, 0.08, 0.4, 0.15, metal=0.9)
    rubber = C.pmat("rubber", (0.02, 0.02, 0.025), (0.06, 0.06, 0.07), "noise", 12.0, 0.4, 0.8, 0.1)
    trim = C.pmat("htrim", (0.82, 0.8, 0.72), (0.6, 0.58, 0.5), "noise", 6.0, 0.4, 0.7, 0.2)
    cork = C.pmat("cork", (0.45, 0.3, 0.16), (0.65, 0.45, 0.25), "noise", 90.0, 0.9, 0.9, 0.1, detail=3)
    numm = C.pmat("numpaint", (0.9, 0.9, 0.85), (0.8, 0.8, 0.75), "noise", 10.0, 0.1, 0.5, 0.1)
    tube = C.emat("tube", (0.85, 0.95, 1.0), 3.0); warm = C.emat("warmdoor", (1.0, 0.7, 0.35), 5.0); exitm = C.emat("exit", (0.2, 1.0, 0.45), 4.0); pin = C.emat("pin", (1.0, 0.1, 0.1), 1.2)
    flyers = [C.pmat(f"fly{i}", c, tuple(min(1, v * 1.2) for v in c), "noise", 30.0, 0.1, 0.9, 0.1) for i, c in enumerate(((0.9, 0.85, 0.3), (0.85, 0.3, 0.35), (0.35, 0.65, 0.9), (0.95, 0.95, 0.9), (0.4, 0.8, 0.5)))]
    L = Y1 - Y0; cy = (Y0 + Y1) / 2
    C.box("floor", tile, (0, cy, -0.05), (W * 2 + 1.0, L, 0.1)); C.box("ceiling", ceil, (0, cy, H + 0.05), (W * 2 + 1.0, L, 0.1))
    for s in (-1, 1):
        C.box(f"wall{s}", plaster, (s * (W + 0.15), cy, H / 2), (0.3, L, H)); C.box(f"chair{s}", trim, (s * (W - 0.05), cy, 2.14), (0.12, L, 0.07), bevel=0.02)
        C.box(f"crown{s}", trim, (s * (W - 0.07), cy, H - 0.1), (0.16, L, 0.2), bevel=0.03); C.box(f"plinth{s}", rubber, (s * (W - 0.22), cy, 0.05), (0.5, L, 0.1))
    C.box("endwall", plaster, (0, Y1 + 0.15, H / 2), (W * 2 + 1.0, 0.3, H)); C.box("startwall", plaster, (0, Y0 - 0.15, H / 2), (W * 2 + 1.0, 0.3, H))
    # lockers
    def locker(s, y, i, open_=0.0, doorway=False):
        x = s * (W - 0.25); m = lock_a if i % 2 == 0 else lock_b
        C.box(f"lb{s}{i}", m, (x, y, 1.1), (0.45, 0.5, 2.0), bevel=0.01)
        hinge = C.box(f"hinge{s}{i}", m, (s * (W - 0.49), y - 0.24, 1.05), (0.01, 0.01, 0.01)); ang = open_ if open_ else r.choice((0, 0, 0, 0.05, 0.1, -0.04)) * 1.0
        hinge.rotation_euler = (0, 0, -s * ang if not open_ else -s * open_ * -1)
        C.box(f"ld{s}{i}", m, (0, 0.24, 0), (0.03, 0.48, 1.9), bevel=0.008, parent=hinge)
        for k in range(5):
            C.box(f"lv{s}{i}{k}", dark, (-s * 0.018, 0.24, 0.72 + k * 0.045), (0.02, 0.3, 0.018), parent=hinge); C.box(f"lw{s}{i}{k}", dark, (-s * 0.018, 0.24, -0.72 - k * 0.045), (0.02, 0.3, 0.018), parent=hinge)
        C.box(f"lh{s}{i}", steel, (-s * 0.04, 0.4, 0.0), (0.05, 0.05, 0.14), bevel=0.01, parent=hinge)
        t = C.text(f"num{s}{i}", str(100 + i * 2 + (0 if s < 0 else 1)), (-s * 0.02, 0.24, 0.55), 0.11, numm, (P / 2, 0, s * P / 2), parent=hinge)
    yy = -3.6; i = 0
    while yy < 24:
        for s in (-1, 1):
            if s == 1 and 8.9 < yy < 10.2: continue
            op = 1.55 if (abs(yy + 1.5) < 0.2 and s == 1) else (0.5 if (abs(yy - 7.0) < 0.2 and s == -1) else 0.0)
            locker(s, yy, i, op)
        yy += 0.52; i += 1
    # warm classroom doorway on the right wall (the warm accent)
    C.box("dframeL", trim, (W - 0.1, 8.9, 1.1), (0.2, 0.12, 2.2), bevel=0.02); C.box("dframeR", trim, (W - 0.1, 10.3, 1.1), (0.2, 0.12, 2.2), bevel=0.02); C.box("dframeT", trim, (W - 0.1, 9.6, 2.2), (0.2, 1.5, 0.12), bevel=0.02)
    C.box("doorglow", warm, (W + 0.05, 9.6, 1.1), (0.04, 1.3, 2.1)); C.point("doorwarm", (W - 0.6, 9.6, 1.4), (1.0, 0.62, 0.28), 900, 0.3, 7)
    # bulletin boards + flyers on the upper wall
    for s in (-1, 1):
        for k, y in enumerate((1.0, 4.4, 7.0, 12.0, 15.0)):
            x = s * (W - 0.1); C.box(f"bb{s}{k}", cork, (x, y, 2.75), (0.05, 1.4, 0.7), bevel=0.01); C.box(f"bbf{s}{k}", trim, (x, y, 2.75), (0.03, 1.5, 0.8)); 
            for j in range(4):
                fy = y - 0.5 + j * 0.33 + r.uniform(-0.05, 0.05); C.box(f"fl{s}{k}{j}", flyers[(k + j) % 5], (x - s * 0.04, fy, 2.75 + r.uniform(-0.1, 0.1)), (0.01, 0.22, 0.3), (r.uniform(-0.1, 0.1), 0, 0)); C.sphere(f"pin{s}{k}{j}", pin, (x - s * 0.05, fy, 2.9), 0.014, seg=6, ring=4)
    # hanging tube lights + ceiling grid
    for k, y in enumerate((-1.0, 3.0, 7.0, 11.0, 15.0, 19.0, 23.0, 27.0)):
        C.box(f"tube{k}", tube, (0, y, 3.02), (0.34, 1.5, 0.07)); C.box(f"hood{k}", steel, (0, y, 3.1), (0.42, 1.6, 0.05), bevel=0.01)
        for sy in (-0.6, 0.6): C.box(f"rod{k}{sy}", steel, (0, y + sy, 3.25), (0.02, 0.02, 0.3))
        if k < 6: C.area(f"tl{k}", (0, y, 2.9), (0, y, 0), (0.8, 0.92, 1.0), 170, 1.4, 1.4)
    # end doors + exit sign
    C.box("enddoors", C.pmat("edoor", (0.3, 0.2, 0.12), (0.5, 0.35, 0.2), "wood", 8, 0.3, 0.5, 0.2, stretch=(0.3, 1, 1)), (0, Y1 - 0.05, 1.1), (1.9, 0.08, 2.2), bevel=0.02)
    for sx in (-0.45, 0.45): C.box(f"edw{sx}", warm, (sx, Y1 - 0.1, 1.6), (0.5, 0.03, 0.8))
    C.box("exit", exitm, (0, Y1 - 0.12, 2.6), (0.5, 0.04, 0.16))
    C.cyl("endlight", warm, (0, Y1 - 1.5, 1.5), 0.01, 0.01); C.point("endwarm", (0, Y1 - 1.5, 1.6), (1.0, 0.7, 0.4), 300, 0.4, 7)
    # foreground: bin
    C.cyl("bin", steel, (-0.85, -1.5, 0.35), 0.21, 0.7, 20, r2=0.24); C.cyl("binrim", steel, (-0.85, -1.5, 0.72), 0.25, 0.04, 20); C.cyl("binin", dark, (-0.85, -1.5, 0.705), 0.2, 0.02, 20)
    C.haze((0, cy, 1.7), (4.0, L, 3.4), 0.01, (0.8, 0.9, 1.0), 0.45)
    C.area("ceilcool", (0, -1.0, 3.1), (0, 3, 0.5), (0.7, 0.85, 1.0), 120, 3.0, 4.0)
    return dict(leo=(0, 0, 0, 0.0), cam=((0.0, -3.4, 1.35), (0, 9, 1.25), 28), leo_fill=((0.3, -2.8, 1.9), (0.85, 0.92, 1.0), 70), volume=True)

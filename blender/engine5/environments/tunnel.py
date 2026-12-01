"""Arena Entrance Tunnel, high-contrast backlit: a dark damp barrel-vault stone corridor (Voronoi block stone, ribs, pilasters, wet glossy flagstones), flickering sconces, a half-raised iron
portcullis, opening (no blocking wall) onto a bright sunlit stadium with distant banners and cheering crowd silhouettes. Layers: foreground crates + rib, midground gate + Leo, background stadium."""
import math, random, bmesh
from mathutils import Vector
from . import common as C
P = math.pi

def vault(name, m, R, zc, y0, y1, arc=24):
    def build(bm):
        prof = [(-R, 0.0), (-R, zc)] + [(-R * math.cos(P * k / arc), zc + R * math.sin(P * k / arc)) for k in range(1, arc)] + [(R, zc), (R, 0.0)]
        rings = [[bm.verts.new((x, y, z)) for x, z in prof] for y in (y0, y1)]
        for i in range(len(prof) - 1):
            f = bm.faces.new((rings[0][i], rings[0][i + 1], rings[1][i + 1], rings[1][i])); f.normal_update()
            c = f.calc_center_median(); d = c - Vector((0, c.y, zc if c.z > zc else c.z))
            if f.normal.dot(Vector((-c.x, 0, (zc if c.z > zc else c.z) - c.z))) < 0: f.normal_flip()
    return C.merged(name, m, build, smooth=False)

def build(sc):
    r = random.Random(7)
    C.sky((0.78, 0.86, 1.0), (0.28, 0.52, 0.95), 1.0, 0.4, 0.8)
    R, ZC, YA, YB = 2.3, 1.4, -6.0, 14.0
    stone = C.pmat("tstone", (0.045, 0.045, 0.05), (0.2, 0.18, 0.16), "cell", 12.0, 0.9, 0.85, 0.2, detail=9)
    stone2 = C.pmat("tstone2", (0.07, 0.065, 0.065), (0.26, 0.23, 0.2), "noise", 7.0, 0.8, 0.8, 0.2, detail=10)
    flag = C.pmat("tflag", (0.07, 0.07, 0.08), (0.2, 0.19, 0.18), "brick", 2.0, 0.35, 0.45, 0.05, bw=0.62, bh=0.46, mortar=(0.01, 0.01, 0.01), mort_size=0.025, spec=0.3, coat=0.0, contrast=(0.3, 0.7))
    iron = C.pmat("iron", (0.04, 0.035, 0.035), (0.35, 0.18, 0.08), "noise", 25.0, 0.5, 0.5, 0.25, metal=0.85, contrast=(0.55, 0.75))
    wood = C.pmat("twood", (0.15, 0.08, 0.03), (0.35, 0.2, 0.09), "wood", 30.0, 0.2, 0.7, 0.2, stretch=(1, 0.2, 1), contrast=(0.4, 0.62))
    sand = C.pmat("sand", (0.62, 0.5, 0.33), (0.82, 0.7, 0.5), "brick", 2.0, 0.6, 0.85, 0.15, bw=1.1, bh=0.9, mortar=(0.35, 0.28, 0.18), mort_size=0.03)
    stand = C.pmat("stand", (0.55, 0.5, 0.42), (0.75, 0.7, 0.6), "noise", 5.0, 0.5, 0.85, 0.15)
    teal = C.pmat("banT", (0.03, 0.4, 0.42), (0.1, 0.62, 0.62), "noise", 20.0, 0.3, 0.8, 0.1); gold = C.pmat("banG", (0.75, 0.52, 0.06), (0.95, 0.75, 0.2), "noise", 20.0, 0.3, 0.6, 0.1)
    flame = C.emat("tflame", (1.0, 0.5, 0.12), 5.0)
    # vault + floor + ribs + pilasters
    vault("vault", stone, R, ZC, YA, YB)
    C.box("tfloor", flag, (0, (YA + YB) / 2, -0.05), (R * 2 + 0.2, YB - YA, 0.1))
    for k, y in enumerate((-3.5, 0.2, 3.9, 7.6, 11.3)):
        C.arch(f"rib{k}", stone2, 0, y, ZC, (R - 0.3) * 2, 0.55, 0.3, "x", 12)
        for s in (-1, 1): C.box(f"pil{k}{s}", stone2, (s * (R - 0.14), y, ZC / 2), (0.34, 0.55, ZC), bevel=0.03)
    for s in (-1, 1): C.box(f"plinth{s}", stone2, (s * (R - 0.08), (YA + YB) / 2, 0.14), (0.2, YB - YA, 0.28), bevel=0.02)
    # portcullis (half raised): frame, vertical bars, rails, spikes
    GY = 9.6
    for s in (-1, 1): C.box(f"gpost{s}", stone2, (s * (R - 0.2), GY, 1.4), (0.4, 0.5, 2.8), bevel=0.04)
    for k in range(-9, 10):
        x = k * 0.215
        if abs(x) < R - 0.3:
            h = 2.9 - 0.4 * (1 - min(1, math.sqrt(max(0, 1 - (x / (R - 0.3)) ** 2)))) ; zt = ZC + math.sqrt(max(0.05, (R - 0.3) ** 2 - x * x)) - 0.05
            C.cyl(f"gbar{k}", iron, (x, GY, (zt + 1.5) / 2), 0.022, zt - 1.5, 8); C.cyl(f"gspike{k}", iron, (x, GY, 1.42), 0.028, 0.16, 8, r2=0.002)
    for z in (1.7, 2.2, 2.7, 3.15): C.box(f"grail{z}", iron, (0, GY, z), (R * 2 - 0.7, 0.05, 0.045), bevel=0.008)
    for k in range(-4, 5): C.sphere(f"grivet{k}", iron, (k * 0.5, GY - 0.03, 2.2), 0.03, seg=6, ring=4)
    # sconces with flickering flames (warm) on both walls
    for k, (s, y) in enumerate(((-1, -2.0), (1, 1.5), (-1, 5.2), (1, 7.2))):
        x = s * (R - 0.02)
        C.box(f"scb{k}", iron, (x - s * 0.1, y, 1.9), (0.2, 0.08, 0.08), bevel=0.01); C.cyl(f"scc{k}", iron, (x - s * 0.22, y, 1.95), 0.09, 0.14, 12, r2=0.06)
        C.sphere(f"scf{k}", flame, (x - s * 0.22, y, 2.1), 0.075, (1, 1, 1.9)); C.point(f"scl{k}", (x - s * 0.5, y, 2.1), (1.0, 0.5, 0.18), 210, 0.15, 6.5)
    # foreground: crates, barrel, hanging chain
    for k, (x, y, z, s) in enumerate(((-1.45, 3.7, 0.28, 0.56), (-1.2, 3.55, 0.84, 0.5), (-0.7, 3.9, 0.22, 0.44))):
        C.box(f"crate{k}", wood, (x, y, z), (s, s, s), (0, 0, r.uniform(-0.2, 0.2)), 0.015)
        for e in (-1, 1): C.box(f"cslat{k}{e}", wood, (x, y, z + e * s * 0.5), (s * 1.04, s * 0.12, s * 0.08))
    C.cyl("tbarrel", wood, (1.55, 3.4, 0.4), 0.3, 0.8, 18); C.cyl("thoop", iron, (1.55, 3.4, 0.2), 0.315, 0.05, 18); C.cyl("thoop2", iron, (1.55, 3.4, 0.62), 0.315, 0.05, 18)
    for k in range(7): C.cyl(f"chain{k}", iron, (0.9, 3.0, 3.5 - k * 0.14), 0.03, 0.12, 8, (0, P / 2 * (k % 2), 0))
    # the stadium beyond the tunnel mouth: portal facade, sunny sand floor, tiered stands with crowd silhouettes, banners
    C.box("facadeL", stand, (-9.5, YB + 0.3, 3.0), (14, 1.0, 6), bevel=0.05); C.box("facadeR", stand, (9.5, YB + 0.3, 3.0), (14, 1.0, 6), bevel=0.05)
    C.arch("portal", stone2, 0, YB + 0.3, ZC, (R - 0.3) * 2 + 0.6, 1.0, 0.6, "x", 14)
    C.box("arena", sand, (0, YB + 0.6 + 25, -0.05), (90, 50, 0.1))
    for t in range(9):
        C.box(f"tier{t}", stand, (0, 30 + t * 2.4, 0.6 + t * 0.9), (86, 2.4, 1.2 + t * 1.8), bevel=0.03)
    crowd_m = C.cellcol("crowdm", 7.0, (0.04, 0.04, 0.06), 0.55)
    C.crowd("crowd", crowd_m, -40, 40, 29.2, 9, 1.25, 2.4, 0.9, 0.62, seed=4, size=1.9)
    for k in range(9):
        x = -36 + k * 9.0; C.cyl(f"pole{k}", iron, (x, 29.0, 4.0), 0.05, 8.0, 6); C.banner(f"bn{k}", teal if k % 2 else gold, x, 29.0, 7.6, 1.6, 4.0, phase=k * 1.3, amp=0.35)
        # lighting: strong low sun from behind the stadium into the tunnel, cool damp ambient, warm sconces, soft warm fill on Leo
    C.sun("sun", (5, 50, 9.5), (0, -4, 0.3), 11.0, (1.0, 0.92, 0.78), 0.8)
    C.area("tcool", (0, -1.0, 3.2), (0, 6, 0.5), (0.5, 0.65, 1.0), 60, 2.5, 3.0)
    C.haze((0, 4.0, 1.8), (4.8, 21.0, 4.0), 0.008, (1.0, 0.95, 0.85), 0.6)
    return dict(leo=(0, 5.6, 0, 0.0), cam=((0.0, 2.3, 1.3), (0, 14, 2.0), 30), leo_fill=((-0.3, 3.4, 1.9), (1.0, 0.62, 0.35), 60), volume=True, exposure=-0.5)

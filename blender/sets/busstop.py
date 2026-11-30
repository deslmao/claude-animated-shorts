# Episode 6 vignette "Rainy Bus Stop": a wet pavement and road (asphalt, concrete pavement, dark glossy puddle), a blue-metal glass-roofed shelter with a wooden bench, a bus-stop
# sign on a pole, a street lamp, a brick shopfront with a warm lit window behind; overcast grey-blue light with warm lamp and window pools. The rain itself is live (engine4/bakedSets.ts).
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "busstop"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "road": pbr("road", "asphalt", 2.0, 1.0, "#9aa0aa"), "walk": pbr("walk", "pavement", 1.4, 1.0, "#b4b8c0"), "brick": pbr("brick", "brick", 1.3, 0.9, "#c4a8a0"), "metal": pbr("metal", "metal", 0.9, 1.0, "#9bb0d0"),
    "bench": pbr("bench", "darkwood", 0.7, 1.0, "#b58250"), "curb": plain("curb", "#8a8d92", 0.7), "iron": plain("iron", "#2a2d33", 0.45, 0.5), "puddle": plain("puddle", "#2a3446", 0.04, 0.0),
    "glass": glass("glass", 0.1), "signb": decal("signb", os.path.join(EP6, "stopsign.png"), 0.4, True), "lamp": plain("lamp", "#f2f0e6", 0.5, 0.0, "#ffd9a0", 6.0), "lampbody": plain("lampbody", "#30343a", 0.5, 0.5),
    "winwarm": plain("winwarm", "#ffd9a0", 0.6, 0.0, "#ffb060", 2.6), "awn": plain("awn", "#9a3a2e", 0.8), "trim": plain("trim", "#2e3a4c", 0.5), "bin": plain("bin", "#3b6a52", 0.5, 0.4), "line": plain("line", "#e8e4d8", 0.8),
})
skymat("sky", os.path.join(EP6, "overcast.png"), 0.85)
X0, X1, ZB, ZR = -2.6, 2.6, -2.4, 0.9                                              # shopfront z, curb edge z (the road starts at z 0.9)
box("road", (0, -0.05, (ZR + 4.4) / 2), (X1 - X0 + 1, 0.1, 4.4 - ZR), "road"); box("walk", (0, 0.06, (ZB + ZR) / 2), (X1 - X0 + 1, 0.12, ZR - ZB), "walk", 0.004); box("curb", (0, 0.06, ZR), (X1 - X0 + 1, 0.12, 0.1), "curb", 0.006)
box("lineA", (-1.0, 0.002, 2.6), (1.2, 0.004, 0.14), "line"); box("lineB", (1.2, 0.002, 2.6), (1.2, 0.004, 0.14), "line")
# the shopfront: brick, a lit window with a red awning, a dark door
box("shop", (0, 1.7, ZB - 0.1), (X1 - X0 + 1, 3.4, 0.2), "brick"); box("shopwin", (-1.2, 1.4, ZB + 0.01), (1.5, 1.2, 0.04), "winwarm"); box("shopwinf", (-1.2, 1.4, ZB + 0.03), (1.62, 1.32, 0.03), "trim", 0.006)
box("awning", (-1.2, 2.3, ZB + 0.35), (1.9, 0.08, 0.8), "awn", 0.006, rotz=0.0); box("shopdoor", (1.3, 1.05, ZB + 0.03), (0.95, 2.1, 0.06), "trim", 0.006)
box("skyplane", (0, 3.0, ZB - 4.5), (16.0, 8.0, 0.02), "sky")
# the shelter: four posts, a glass roof with a metal rim, a glass back panel, a wooden bench, a leaning transit ad
SX0, SX1, SZ0, SZ1, SH = -1.15, 1.15, -1.4, -0.35, 2.4
for i, (x, z) in enumerate(((SX0, SZ0), (SX1, SZ0), (SX0, SZ1), (SX1, SZ1))): box(f"sp{i}", (x, 0.12 + SH / 2, z), (0.07, SH, 0.07), "metal", 0.006)
box("sroofrimF", (0, 0.12 + SH + 0.03, SZ1), (SX1 - SX0 + 0.1, 0.06, 0.06), "metal", 0.004); box("sroofrimB", (0, 0.12 + SH + 0.03, SZ0), (SX1 - SX0 + 0.1, 0.06, 0.06), "metal", 0.004)
box("sroof", (0, 0.12 + SH + 0.02, (SZ0 + SZ1) / 2), (SX1 - SX0 + 0.14, 0.02, SZ1 - SZ0 + 0.14), "glass"); box("sback", (0, 0.12 + SH / 2 - 0.2, SZ0), (SX1 - SX0 - 0.06, SH - 0.5, 0.012), "glass")
box("benchseat", (0, 0.12 + 0.46, SZ0 + 0.28), (1.7, 0.05, 0.42), "bench", 0.006); box("benchback", (0, 0.12 + 0.82, SZ0 + 0.1), (1.7, 0.32, 0.04), "bench", 0.006)
for x in (-0.75, 0.75): box(f"benchleg{int(x*10)}", (x, 0.12 + 0.23, SZ0 + 0.28), (0.05, 0.46, 0.4), "iron", 0.004)
for k in range(3): box(f"slat{k}", (0, 0.12 + 0.46 + 0.005, SZ0 + 0.12 + k * 0.14), (1.7, 0.01, 0.015), "iron")
# the bus-stop sign on a pole, a street lamp, a bin, a puddle, a drain
seg("signpole", (1.85, 0.12, -0.05), (1.85, 2.6, -0.05), 0.025, 0.025, "iron", 10); box("sign", (1.85, 2.25, -0.015), (0.5, 0.62, 0.02), "signb", 0.004)
LX = -1.95
seg("lamppole", (LX, 0.12, -0.2), (LX, 3.4, -0.2), 0.04, 0.03, "lampbody", 12); arc("lamparm", [(LX, 3.4, -0.2), (LX + 0.1, 3.52, -0.2), (LX + 0.35, 3.55, -0.2)], 0.03, "lampbody"); box("lamphead", (LX + 0.45, 3.5, -0.2), (0.34, 0.07, 0.18), "lampbody", 0.01); box("lampglow", (LX + 0.45, 3.46, -0.2), (0.26, 0.015, 0.12), "lamp")
seg("bin", (2.15, 0.12, -1.2), (2.15, 0.9, -1.2), 0.2, 0.18, "bin", 20); box("drain", (0.6, 0.002, 1.3), (0.5, 0.01, 0.12), "iron")
seg("puddle", (0.15, 0.121, 0.0), (0.15, 0.13, 0.0), 0.6, 0.6, "puddle", 40); seg("puddle2", (-1.5, 0.121, 0.25), (-1.5, 0.128, 0.25), 0.3, 0.3, "puddle", 28)
def LIGHTS():
    sky = light("skyfill", "AREA", (0.0, 4.0, 3.6), (0.6, 0.7, 0.95), 420.0, shape="RECTANGLE", size=6.0, size_y=4.0); aim(sky, (0, 0.5, -0.8))
    light("lampL", "POINT", (LX + 0.45, 3.42, -0.15), (1.0, 0.75, 0.45), 120.0, shadow_soft_size=0.1)
    sp = light("shopspill", "AREA", (-1.2, 1.4, ZB + 0.15), (1.0, 0.72, 0.42), 90.0, shape="RECTANGLE", size=1.4, size_y=1.1); aim(sp, (-1.2, 0.3, 1.5))
CAM = ((1.5, 1.5, 3.4), (0.0, 1.1, -1.0), 28)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

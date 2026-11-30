# Episode 6 vignette "Golden-Hour Balcony": a wooden deck balcony with a stucco apartment wall and a sliding glass door (warm room beyond), an iron railing along the open back edge with a
# planter, two folding chairs and a small table, the city and a low sun beyond the rails. Baked with the golden-hour sun (Episode 1's pipeline); the live set (engine4/bakedSets.ts) can
# dim the baked light and tint it cold dusk, then flip to this golden look (the Act 3 lighting flip).
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "balcony"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "deck": pbr("deck", "deck", 1.6, 1.0, "#c9a070"), "stucco": pbr("stucco", "stucco", 1.5, 0.7, "#e6d3b8"), "iron": plain("iron", "#262a30", 0.4, 0.5), "frame": plain("frame", "#b9bcc2", 0.4, 0.7),
    "glass": glass("glass", 0.08), "roomglow": plain("roomglow", "#ffd9a0", 0.6, 0.0, "#ffb060", 1.6), "ceil": pbr("ceil", "stucco", 1.5, 0.7, "#cdbfa8"), "pot": plain("pot", "#a8603f", 0.8), "leaf": plain("leaf", "#4f8a3f", 0.7),
    "flower": plain("flower", "#e8587a", 0.5), "flower2": plain("flower2", "#f2c23c", 0.5), "chair": plain("chair", "#5b7a8c", 0.5, 0.3), "table": plain("table", "#b8b3a8", 0.4, 0.5), "cupc": plain("cupc", "#efe9df", 0.25),
    "mugb": plain("mugb", "#efe9df", 0.25), "chip": plain("chip", "#8d867c", 0.6), "rug": plain("rug", "#a8503a", 0.95),
})
skymat("sky", os.path.join(EP6, "goldensky.png"), 1.3)
X0, X1, Z0, Z1 = -1.8, 1.8, -1.4, 1.6; DK = 0.0
box("deck", (0, -0.06, (Z0 + 3.2) / 2), (X1 - X0 + 0.2, 0.12, 3.2 - Z0), "deck", 0.004)
box("wallL", (X0 - 0.1, 1.4, (Z0 + 1.6) / 2), (0.2, 2.8, 1.6 - Z0 + 0.2), "stucco"); box("wallR", (X1 + 0.1, 1.4, (Z0 + 1.6) / 2), (0.2, 2.8, 1.6 - Z0 + 0.2), "stucco")
box("roof", (0, 2.75, (Z0 + 1.6) / 2 + 0.6), (X1 - X0 + 0.4, 0.12, 1.6 - Z0 + 1.2), "ceil", 0.004)
box("skyplane", (0, 2.2, Z0 - 6.5), (22.0, 9.0, 0.02), "sky")
# the sliding glass door in the right wall (a warm room beyond), as a frame on the right-hand wall plane
box("doorframeT", (X1 - 0.03, 2.2, 0.15), (0.06, 0.08, 1.5), "frame", 0.004); box("doorframeB", (X1 - 0.03, 0.04, 0.15), (0.06, 0.08, 1.5), "frame", 0.004)
for k, z in enumerate((-0.6, 0.15, 0.9)): box(f"doorpost{k}", (X1 - 0.03, 1.1, z), (0.06, 2.2, 0.06), "frame", 0.004)
box("roomback", (X1 + 0.15, 1.1, 0.15), (0.02, 2.1, 1.4), "roomglow"); box("doorglass", (X1 - 0.05, 1.1, 0.15), (0.01, 2.1, 1.4), "glass")
# the iron railing along the open back edge, with balusters, a top rail and a planter box
box("railtop", (0, 1.0, Z0), (X1 - X0, 0.05, 0.05), "iron", 0.004); box("railbot", (0, 0.1, Z0), (X1 - X0, 0.04, 0.05), "iron", 0.004)
for k in range(19): box(f"bal{k}", (X0 + 0.1 + k * (X1 - X0 - 0.2) / 18, 0.55, Z0), (0.02, 0.9, 0.02), "iron", 0.002)
for x in (X0, X1): box(f"railpost{int(x*10)}", (x, 0.52, Z0), (0.06, 1.04, 0.06), "iron", 0.004)
box("planter", (-1.1, 1.08, Z0 + 0.0), (0.9, 0.2, 0.22), "pot", 0.01)
for k in range(9): ball(f"fl{k}", (-1.45 + k * 0.1, 1.28 + (k % 2) * 0.06, Z0 + 0.0 + (k % 3 - 1) * 0.04), 0.07, "leaf" if k % 3 == 0 else ("flower" if k % 3 == 1 else "flower2"), (1, 1.1, 1), 10)
# two folding chairs and a small round table with a chipped mug (a quiet echo of the porch)
seg("tabletop", (0.9, 0.62, -0.5), (0.9, 0.64, -0.5), 0.3, 0.3, "table", 28); seg("tablepost", (0.9, 0.0, -0.5), (0.9, 0.62, -0.5), 0.02, 0.02, "iron", 8); seg("tablebase", (0.9, 0.0, -0.5), (0.9, 0.03, -0.5), 0.17, 0.15, "iron", 20)
seg("cup", (1.13, 0.645, -0.62), (1.13, 0.745, -0.62), 0.045, 0.048, "mugb", 22); box("cupchip", (1.13, 0.742, -0.575), (0.024, 0.02, 0.012), "chip", 0.002)   # off to the table edge so the notebook flat-lay (0.9, -0.5) is clear
def chair(nm, x, z, ry):
    box(nm + "seat", (x, 0.42, z), (0.42, 0.03, 0.42), "chair", 0.006, roty=ry); box(nm + "back", (x - math.sin(ry) * 0.2, 0.7, z - math.cos(ry) * 0.2), (0.42, 0.45, 0.03), "chair", 0.006, roty=ry)
    for i, (dx, dz) in enumerate(((-0.18, -0.18), (0.18, -0.18), (-0.18, 0.18), (0.18, 0.18))): box(f"{nm}l{i}", (x + dx, 0.2, z + dz), (0.03, 0.4, 0.03), "iron", 0.003)
chair("chA", 0.35, -0.2, math.radians(25)); chair("chB", 1.45, -0.35, math.radians(-20))
box("rug", (-0.2, 0.006, 0.5), (1.7, 0.012, 1.1), "rug", 0.004)
seg("pot2", (-1.45, 0.0, 0.9), (-1.45, 0.4, 0.9), 0.16, 0.2, "pot", 18)
for k in range(7): ball(f"lfb{k}", (-1.45 + math.cos(k * 0.9) * 0.11, 0.6 + (k % 3) * 0.12, 0.9 + math.sin(k * 0.9) * 0.1), 0.11, "leaf", (1, 1.5, 1), 10)
def LIGHTS():
    sun = light("sun", "AREA", (-0.6, 0.9, Z0 - 1.6), (1.0, 0.72, 0.42), 1500.0, shape="RECTANGLE", size=3.0, size_y=2.0); aim(sun, (0.2, 0.3, 1.0))      # the low golden sun beyond the rails
    sk = light("skyfill", "AREA", (0.0, 3.0, Z0 - 1.0), (0.62, 0.7, 0.95), 120.0, shape="RECTANGLE", size=5.0, size_y=2.0); aim(sk, (0, 0.5, 1.0))
    rm = light("room", "AREA", (X1 - 0.3, 1.2, 0.15), (1.0, 0.7, 0.4), 90.0, shape="RECTANGLE", size=1.2, size_y=1.8); aim(rm, (-1.0, 0.8, 0.15))
CAM = ((0.9, 1.4, 2.6), (0.0, 0.9, -0.9), 26)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

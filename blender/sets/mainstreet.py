# Episode 7 vignette "Main Street": a sunny storybook street of five pastel houses, each with a lantern pedestal on its roof ridge (the glowing bulbs are LIVE props: roofLantern),
# and, on a hill in the background, the Mayor's cold slate mansion with its own lantern pedestal, a locked shed and a bucket of cyan paint by the shed door. Baked sunny (Episode 1's
# pipeline); the live set dims the light for the overcast / tense state (light "night") and tints it for the golden hour (light "interior").
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "mainstreet"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "road": pbr("road", "asphalt", 2.0, 0.8, "#8a8d96"), "walk": pbr("walk", "pavement", 1.4, 0.8, "#d9d2c4"), "curb": plain("curb", "#c9c3b6", 0.7), "line": plain("line", "#f2e6a8", 0.6),
    "hill": plain("hill", "#6fa65a", 0.9), "wallA": plain("wallA", "#f4c9a4", 0.85), "wallB": plain("wallB", "#f7e6a8", 0.85), "wallC": plain("wallC", "#a9dfc0", 0.85),
    "wallD": plain("wallD", "#cbb8ec", 0.85), "wallE": plain("wallE", "#f5aebd", 0.85), "roofR": pbr("roofR", "brick", 1.0, 0.8, "#c8694c"), "roofB": pbr("roofB", "brick", 1.0, 0.8, "#6a7ea8"),
    "door": pbr("door", "darkwood", 1.0, 0.6, "#a8683a"), "trim": plain("trim", "#fbf6ea", 0.5), "winglow": plain("winglow", "#ffe2a8", 0.5, 0.0, "#ffc870", 0.5), "iron": plain("iron", "#2a2d34", 0.4, 0.5),
    "brass": plain("brass", "#d1a94a", 0.35, 0.8), "glass": glass("glass", 0.1), "leaf": plain("leaf", "#4f8a3f", 0.7), "fl1": plain("fl1", "#e8587a", 0.5), "fl2": plain("fl2", "#f2c23c", 0.5), "fl3": plain("fl3", "#fff3d0", 0.5),
    "slate": pbr("slate", "greyplaster", 1.6, 0.6, "#4a5278"), "slateroof": pbr("slateroof", "brick", 1.2, 0.8, "#39405e"), "gold": plain("gold", "#e0b850", 0.3, 0.8), "column": plain("column", "#e8e2d4", 0.5),
    "shed": pbr("shed", "plank", 1.0, 0.6, "#7a5a40"), "bucket": plain("bucket", "#00e5ff", 0.4), "bucketm": plain("bucketm", "#8a8f98", 0.4, 0.6), "lock": plain("lock", "#c8a040", 0.3, 0.8), "bush": plain("bush", "#3f7f45", 0.8),
})
skymat("sky", os.path.join(EP7, "skyday.png"), 1.25)
# ground: road, sidewalk, curb, the grassy hill behind
box("road", (0, -0.06, 1.7), (8.4, 0.12, 6.0), "road", 0.004); box("walk", (0, 0.06, -1.5), (8.4, 0.12, 1.8), "walk", 0.004); box("curb", (0, 0.07, -0.57), (8.4, 0.14, 0.12), "curb", 0.01)
for k in range(8): box(f"dash{k}", (-3.2 + k * 0.9, 0.003, 1.5), (0.5, 0.006, 0.07), "line")
box("hill", (0, 1.2, -6.4), (12.0, 2.4, 5.2), "hill", 0.02); box("lawn", (0, 0.05, -4.0), (8.4, 0.1, 1.6), "hill")
HX = (-3.0, -1.5, 0.0, 1.5, 3.0); WALL = ("wallA", "wallB", "wallC", "wallD", "wallE"); ROOF = ("roofR", "roofB", "roofR", "roofB", "roofR")
for i, x in enumerate(HX):
    w = WALL[i]; hy = 0.12 + 0.95
    box(f"h{i}", (x, hy, -2.9), (1.34, 1.9, 1.0), w, 0.01)
    box(f"door{i}", (x - 0.2, 0.12 + 0.47, -2.385), (0.34, 0.94, 0.03), "door", 0.006); box(f"win{i}", (x + 0.3, 1.25, -2.395), (0.34, 0.4, 0.02), "winglow"); box(f"winfr{i}", (x + 0.3, 1.25, -2.38), (0.4, 0.46, 0.02), "trim", 0.004)
    box(f"fbox{i}", (x + 0.3, 1.0, -2.3), (0.4, 0.1, 0.14), "door", 0.004)
    for k in range(4): ball(f"fb{i}_{k}", (x + 0.15 + k * 0.1, 1.1, -2.3), 0.05, ("fl1", "fl2", "fl3", "leaf")[(i + k) % 4], n=10)
    box(f"cf{i}", (x, 0.12 + 1.9, -2.4), (1.42, 0.06, 0.1), "trim", 0.006)
    top = 0.12 + 1.9
    prism(f"gab{i}", [(x - 0.7, top), (x + 0.7, top), (x, top + 0.7)], -2.42, -2.4, w)
    ang = math.atan2(0.7, 0.72)
    for sgn in (-1, 1): box(f"rf{i}{sgn}", (x + sgn * 0.37, top + 0.36, -2.9), (0.9, 0.06, 1.3), ROOF[i], 0.008, rotz=sgn * ang)
    box(f"chim{i}", (x + 0.45, top + 0.7, -3.2), (0.18, 0.5, 0.18), "roofR", 0.01)
    seg(f"ped{i}", (x, top + 0.72, -2.75), (x, top + 1.05, -2.75), 0.035, 0.03, "iron", 10); seg(f"cup{i}", (x, top + 1.05, -2.75), (x, top + 1.12, -2.75), 0.09, 0.07, "brass", 16)
    seg(f"hous{i}", (x, top + 1.12, -2.75), (x, top + 1.34, -2.75), 0.085, 0.085, "glass", 16)
    seg(f"housT{i}", (x, top + 1.34, -2.75), (x, top + 1.38, -2.75), 0.09, 0.05, "brass", 16)
# bushes and a lamp post or two on the sidewalk
for x in (-2.2, -0.75, 0.75, 2.25): ball(f"bush{int(x * 10)}", (x, 0.3, -2.1), 0.2, "bush", (1.2, 1, 1), 12)
for x in (-3.7, 3.7): seg(f"lp{int(x)}", (x, 0.12, -1.0), (x, 2.5, -1.0), 0.04, 0.03, "iron", 10); ball(f"lph{int(x)}", (x, 2.58, -1.0), 0.1, "winglow", n=12)
# the Mayor's mansion on the hill: a slate block, gold trim, columns, a pediment, a balcony, double doors, a hip roof with its lantern pedestal; a locked shed and the cyan paint bucket
MZ = -7.5; MY = 2.4
box("man", (0, MY + 1.7, MZ), (4.4, 3.4, 2.2), "slate", 0.02); box("mantrim", (0, MY + 3.45, MZ + 1.12), (4.6, 0.12, 0.1), "gold", 0.01); box("manbase", (0, MY + 0.1, MZ + 1.12), (4.6, 0.2, 0.2), "column", 0.01)
for k in range(4): seg(f"col{k}", (-1.5 + k * 1.0, MY + 0.2, MZ + 1.35), (-1.5 + k * 1.0, MY + 2.6, MZ + 1.35), 0.14, 0.14, "column", 16)
box("archi", (0, MY + 2.72, MZ + 1.35), (3.4, 0.22, 0.4), "column", 0.01); prism("ped", [(-1.8, MY + 2.83), (1.8, MY + 2.83), (0, MY + 3.5)], MZ + 1.15, MZ + 1.55, "column")
box("mdoor", (0, MY + 1.0, MZ + 1.12), (0.9, 1.7, 0.04), "door", 0.01); box("mbal", (0, MY + 2.0, MZ + 1.5), (1.6, 0.08, 0.5), "column", 0.01)
for k in range(9): box(f"mbs{k}", (-0.7 + k * 0.175, MY + 2.2, MZ + 1.72), (0.03, 0.3, 0.03), "column")
for x in (-1.5, 1.5): box(f"mwin{x}", (x, MY + 1.5, MZ + 1.12), (0.5, 0.8, 0.03), "winglow")
roofy = MY + 3.4
for sgn in (-1, 1): box(f"mroof{sgn}", (sgn * 1.2, roofy + 0.62, MZ), (2.9, 0.1, 2.5), "slateroof", 0.01, rotz=sgn * math.radians(33))
prism("mgable", [(-2.2, roofy), (2.2, roofy), (0, roofy + 1.35)], MZ + 1.1, MZ + 1.12, "slate")
seg("mped", (0, roofy + 1.3, MZ), (0, roofy + 1.7, MZ), 0.05, 0.04, "iron", 10); seg("mcup", (0, roofy + 1.7, MZ), (0, roofy + 1.78, MZ), 0.12, 0.1, "brass", 16); seg("mhous", (0, roofy + 1.78, MZ), (0, roofy + 2.1, MZ), 0.11, 0.11, "glass", 16); seg("mhT", (0, roofy + 2.1, MZ), (0, roofy + 2.15, MZ), 0.12, 0.06, "brass", 16)
box("shed", (3.0, MY + 0.55, MZ + 0.8), (1.0, 1.1, 0.9), "shed", 0.01); box("shedroof", (3.0, MY + 1.18, MZ + 0.8), (1.2, 0.08, 1.1), "iron", 0.01); box("shedlock", (2.76, MY + 0.55, MZ + 1.27), (0.1, 0.1, 0.04), "lock", 0.004)
box("shedd", (3.0, MY + 0.5, MZ + 1.26), (0.6, 1.0, 0.03), "door", 0.006)
seg("buck", (2.4, MY, MZ + 1.5), (2.4, MY + 0.3, MZ + 1.5), 0.12, 0.15, "bucket", 18); seg("bucklip", (2.4, MY + 0.3, MZ + 1.5), (2.4, MY + 0.32, MZ + 1.5), 0.16, 0.16, "bucketm", 18)
for k in range(5): ball(f"mbush{k}", (-2.6 + k * 0.45, MY + 0.2, MZ + 1.9), 0.22, "bush", (1.2, 1, 1), 10)
box("skyplane", (0, 4.5, -14.0), (40.0, 18.0, 0.02), "sky")
def LIGHTS():
    sun = light("sun", "SUN", (-3.5, 7.0, 5.5), (1.0, 0.95, 0.82), 9.0, angle=0.04); aim(sun, (0, 1.0, -2.0))
    sk = light("skyfill", "AREA", (0.0, 5.0, 4.0), (0.62, 0.74, 1.0), 900.0, shape="RECTANGLE", size=8.0, size_y=4.0); aim(sk, (0, 1.0, -1.0))
CAM = ((0.8, 1.3, 5.2), (0.0, 2.2, -3.5), 26)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

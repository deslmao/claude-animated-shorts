# Episode 7 vignette "Dad's Bakery (exterior)": a warm brick-and-cream shopfront with a striped awning, a big lit window with loaves, a "DAD'S BAKERY" sign, a gabled roof with a lantern pedestal on
# the ridge (the bulb is the live prop roofLantern), a street lamp with a ladder leaning on it (Dad the electrician fixes it), a toolbox, bread crates and a bench on the pavement.
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "bakeryext"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "road": pbr("road", "asphalt", 2.0, 0.8, "#8a8d96"), "walk": pbr("walk", "pavement", 1.4, 0.8, "#d9d2c4"), "curb": plain("curb", "#c9c3b6", 0.7), "brick": pbr("brick", "brick", 1.0, 0.9, "#e0b08a"),
    "cream": plain("cream", "#f4e6c4", 0.8), "door": pbr("door", "darkwood", 1.0, 0.6, "#b4743e"), "trim": plain("trim", "#fbf6ea", 0.5), "winin": plain("winin", "#ffd9a0", 0.6, 0.0, "#ffb866", 0.7),
    "glass": glass("glass", 0.1), "awnA": plain("awnA", "#f6e8c8", 0.8), "awnB": plain("awnB", "#a8552e", 0.8), "iron": plain("iron", "#2a2d34", 0.4, 0.5), "brass": plain("brass", "#d1a94a", 0.35, 0.8),
    "roof": pbr("roof", "brick", 1.0, 0.8, "#b0553a"), "loaf": plain("loaf", "#c98a4a", 0.6), "loaf2": plain("loaf2", "#e0b070", 0.6), "crate": pbr("crate", "plank", 0.8, 0.6, "#b08858"), "tool": plain("tool", "#c0392b", 0.5, 0.3),
    "ladder": pbr("ladder", "plank", 0.8, 0.6, "#c9a070"), "bench": pbr("bench", "darkwood", 1.0, 0.6, "#8a5a38"), "hill": plain("hill", "#6fa65a", 0.9), "bush": plain("bush", "#3f7f45", 0.8), "pot": plain("pot", "#a8603f", 0.8),
    "wheat": plain("wheat", "#e8c860", 0.6), "wall2": plain("wall2", "#f5d9ae", 0.85),
})
decal("sign", os.path.join(EP7, "sign_bakery.png"), 0.7, True); MAT["sign"] = bpy.data.materials["sign"]
skymat("sky", os.path.join(EP7, "skyday.png"), 1.25)
box("road", (0, -0.06, 2.2), (9.0, 0.12, 5.4), "road", 0.004); box("walk", (0, 0.06, -0.6), (9.0, 0.12, 3.2), "walk", 0.004); box("curb", (0, 0.07, 1.04), (9.0, 0.14, 0.12), "curb", 0.01)
box("hill", (0, 0.6, -6.2), (14.0, 1.2, 6.0), "hill", 0.02)
# the shop: brick lower storey with a cream upper wall, a big window, a door, the striped awning, the sign
SX0, SX1, SZ = -2.4, 1.6, -1.6; cx = (SX0 + SX1) / 2; w = SX1 - SX0; top = 0.12 + 2.7
box("shopL", (cx, 0.12 + 1.35, SZ - 0.7), (w, 2.7, 1.4), "brick", 0.012)
box("upper", (cx, 0.12 + 2.15, SZ + 0.02), (w, 1.0, 0.06), "wall2", 0.008)
box("bwin", (cx - 0.5, 1.2, SZ + 0.02), (1.7, 1.15, 0.05), "winin")
for nm, c, sz in (("t", (cx - 0.5, 1.82, SZ + 0.05), (1.86, 0.07, 0.04)), ("b", (cx - 0.5, 0.58, SZ + 0.05), (1.86, 0.07, 0.04)), ("l", (cx - 1.4, 1.2, SZ + 0.05), (0.07, 1.3, 0.04)), ("r", (cx + 0.4, 1.2, SZ + 0.05), (0.07, 1.3, 0.04)), ("m", (cx - 0.5, 1.2, SZ + 0.05), (0.05, 1.2, 0.03))): box("wf" + nm, c, sz, "trim", 0.006)
box("bwinglass", (cx - 0.5, 1.2, SZ + 0.08), (1.7, 1.15, 0.01), "glass")
for k, x in enumerate((-1.9, -1.45, -1.0, -0.55)): ball(f"ld{k}", (x, 0.84, SZ - 0.1), 0.11, "loaf" if k % 2 else "loaf2", (1.4, 0.8, 1), 14)
box("shelf", (cx - 0.5, 0.78, SZ - 0.1), (1.6, 0.04, 0.3), "door", 0.004)
box("bdoor", (cx + 1.25, 0.12 + 0.95, SZ + 0.02), (0.75, 1.9, 0.05), "door", 0.01); box("bdoorgl", (cx + 1.25, 1.55, SZ + 0.06), (0.45, 0.6, 0.01), "glass")
for nm, c, sz in (("t", (cx + 1.25, 2.1, SZ + 0.05), (0.9, 0.07, 0.04)), ("l", (cx + 0.83, 1.1, SZ + 0.05), (0.07, 2.0, 0.04)), ("r", (cx + 1.67, 1.1, SZ + 0.05), (0.07, 2.0, 0.04))): box("df" + nm, c, sz, "trim", 0.006)
seg("hdl", (cx + 0.98, 1.0, SZ + 0.1), (cx + 0.98, 1.2, SZ + 0.1), 0.02, 0.02, "brass", 8)
# awning: striped slats sloping toward the street
for k in range(10):
    x = SX0 + 0.2 + k * (w - 0.4) / 9
    box(f"aw{k}", (x, 2.38, SZ + 0.34), (0.38, 0.04, 0.72), "awnA" if k % 2 == 0 else "awnB", 0.004, rotx=math.radians(14))
box("awfr", (cx, 2.2, SZ + 0.7), (w - 0.1, 0.1, 0.05), "awnA", 0.004)
box("signbd", (cx, 2.95, SZ + 0.05), (2.0, 0.5, 0.04), "sign")
# gabled roof with the lantern pedestal at the ridge
prism("gabF", [(SX0, top), (SX1, top), (cx, top + 0.9)], SZ + 0.02, SZ + 0.05, "wall2")
ang = math.atan2(0.9, w / 2)
for sgn in (-1, 1): box(f"rf{sgn}", (cx + sgn * w / 4, top + 0.46, SZ - 0.7), (w / 2 / math.cos(ang) + 0.1, 0.07, 1.6), "roof", 0.01, rotz=sgn * ang)
ry = top + 0.9
seg("ped", (cx, ry, SZ - 0.5), (cx, ry + 0.34, SZ - 0.5), 0.04, 0.035, "iron", 10); seg("cup", (cx, ry + 0.34, SZ - 0.5), (cx, ry + 0.42, SZ - 0.5), 0.1, 0.08, "brass", 16)
seg("hous", (cx, ry + 0.42, SZ - 0.5), (cx, ry + 0.68, SZ - 0.5), 0.095, 0.095, "glass", 16); seg("housT", (cx, ry + 0.68, SZ - 0.5), (cx, ry + 0.73, SZ - 0.5), 0.1, 0.05, "brass", 16)
box("chim", (cx - 1.2, top + 0.5, SZ - 1.1), (0.28, 0.9, 0.28), "brick", 0.01)
# neighbour wall on the right (so the street feels like a street), the street lamp + ladder, crates, bench, toolbox
box("nb", (2.9, 0.12 + 1.35, SZ - 0.7), (1.6, 2.7, 1.4), "wall2", 0.01); prism("nbg", [(2.1, top), (3.7, top), (2.9, top + 0.7)], SZ + 0.02, SZ + 0.05, "wall2")
for sgn in (-1, 1): box(f"nrf{sgn}", (2.9 + sgn * 0.42, top + 0.37, SZ - 0.7), (0.95, 0.07, 1.6), "roof", 0.01, rotz=sgn * math.atan2(0.7, 0.8))
LX, LZ = 2.3, 0.2
seg("lpost", (LX, 0.12, LZ), (LX, 3.1, LZ), 0.05, 0.04, "iron", 12); seg("larm", (LX, 3.1, LZ), (LX - 0.35, 3.25, LZ), 0.03, 0.03, "iron", 8); ball("lhead", (LX - 0.38, 3.2, LZ), 0.14, "winin", (1, 0.8, 1), 14); seg("lcap", (LX - 0.38, 3.32, LZ), (LX - 0.38, 3.4, LZ), 0.16, 0.05, "iron", 14)
for k, sx in enumerate((-0.2, 0.2)): seg(f"lad{k}", (LX - 0.5 + sx * 0.0 + (sx + 0.2) * 0.0, 0.12, LZ + 1.0 + sx * 0.5), (LX - 0.1 + sx, 2.6, LZ + 0.12 + sx * 0.2), 0.022, 0.022, "ladder", 8)
for k in range(8):
    t = (k + 1) / 9; a = (LX - 0.5, 0.12, LZ + 0.8); b = (LX - 0.1, 2.6, LZ + 0.1)
    seg(f"run{k}", (a[0] + (b[0] - a[0]) * t - 0.2, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - 0.1), (a[0] + (b[0] - a[0]) * t + 0.2, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 0.1), 0.014, 0.014, "ladder", 6)
box("tbox", (1.7, 0.2, 0.9), (0.4, 0.16, 0.2), "tool", 0.01); box("tboxh", (1.7, 0.31, 0.9), (0.2, 0.04, 0.04), "iron")
for k in range(3): box(f"crate{k}", (-2.7 + 0.0, 0.3 + k * 0.28, -0.4 + k * 0.0), (0.6, 0.26, 0.5), "crate", 0.006)
for k in range(5): ball(f"cl{k}", (-2.85 + (k % 3) * 0.2, 0.7, -0.4 + (k // 3) * 0.2), 0.09, "loaf2", (1.4, 0.8, 1), 12)
box("benchs", (0.2, 0.5, 0.35), (1.3, 0.06, 0.4), "bench", 0.006)
for x in (-0.4, 0.8): box(f"bl{int(x*10)}", (x, 0.25, 0.35), (0.06, 0.5, 0.36), "bench", 0.004)
for x in (-2.55, 1.9): seg(f"pot{int(x*10)}", (x, 0.12, 0.35), (x, 0.52, 0.35), 0.17, 0.22, "pot", 18); ball(f"pb{int(x*10)}", (x, 0.7, 0.35), 0.25, "bush", (1.1, 1, 1.1), 12)
box("skyplane", (0, 4.0, -14.0), (40.0, 18.0, 0.02), "sky")
def LIGHTS():
    sun = light("sun", "SUN", (-3.5, 7.0, 5.5), (1.0, 0.95, 0.82), 9.0, angle=0.04); aim(sun, (0, 1.0, -1.5))
    sk = light("skyfill", "AREA", (0.0, 5.0, 4.0), (0.62, 0.74, 1.0), 900.0, shape="RECTANGLE", size=8.0, size_y=4.0); aim(sk, (0, 1.0, -1.0))
    sh = light("shop", "AREA", (-0.9, 1.2, SZ + 0.3), (1.0, 0.72, 0.4), 40.0, shape="RECTANGLE", size=1.6, size_y=1.0); aim(sh, (-0.9, 0.5, 1.5))
CAM = ((1.2, 1.5, 5.6), (-0.3, 1.8, -1.6), 26)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

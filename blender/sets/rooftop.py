# Episode 7 vignette "The Mayor's Rooftop (night)": a flat slate-and-concrete roof terrace with a low parapet, a chimney, a roof hatch, a ladder up from the street side, vent pipes, and the
# Mayor's lantern on a brass pedestal in the middle (its glass globe and the bulb inside are LIVE: the prop roofLantern shows the cyan paint, the scraped glass with a plain flashlight and the
# red bulb). Baked with cold moonlight; the town's lights glow beyond the parapet.
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "rooftop"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "roofd": pbr("roofd", "concrete", 1.6, 0.8, "#6a7390"), "tile": pbr("tile", "brick", 1.0, 0.8, "#4a5578"), "para": pbr("para", "greyplaster", 1.6, 0.7, "#59618a"), "cap": plain("cap", "#8a92b0", 0.6),
    "iron": plain("iron", "#2a2d34", 0.4, 0.5), "brass": plain("brass", "#d1a94a", 0.35, 0.8), "glass": glass("glass", 0.1), "ladder": pbr("ladder", "plank", 0.8, 0.6, "#b08858"), "hatch": pbr("hatch", "metal", 1.0, 0.7, "#6f7a90"),
    "pipe": plain("pipe", "#7a8294", 0.45, 0.6), "chim": pbr("chim", "brick", 1.0, 0.8, "#7a4a40"), "winlit": plain("winlit", "#ffd9a0", 0.6, 0.0, "#ffb860", 0.8), "dark": plain("dark", "#14161c", 0.6), "tarp": plain("tarp", "#3a4a6a", 0.9),
})
skymat("sky", os.path.join(EP6, "nightcity.png"), 1.1)
X0, X1, Z0, Z1 = -2.2, 2.2, -2.2, 2.0
box("deck", (0, -0.06, (Z0 + Z1) / 2), (X1 - X0, 0.12, Z1 - Z0), "roofd", 0.004)
for x in (X0, X1): box(f"pw{int(x)}", (x, 0.3, (Z0 + Z1) / 2), (0.2, 0.6, Z1 - Z0 + 0.2), "para", 0.01); box(f"pc{int(x)}", (x, 0.63, (Z0 + Z1) / 2), (0.28, 0.06, Z1 - Z0 + 0.28), "cap", 0.008)
box("pb", (0, 0.3, Z0), (X1 - X0 + 0.2, 0.6, 0.2), "para", 0.01); box("pbc", (0, 0.63, Z0), (X1 - X0 + 0.28, 0.06, 0.28), "cap", 0.008)
# the front edge (toward the camera) is a low rail with a gap where the ladder comes up
for x0, x1 in ((X0, -1.5), (-0.9, X1)): box(f"pf{int(x0*10)}", ((x0 + x1) / 2, 0.3, Z1), (x1 - x0, 0.6, 0.2), "para", 0.01); box(f"pfc{int(x0*10)}", ((x0 + x1) / 2, 0.63, Z1), (x1 - x0 + 0.08, 0.06, 0.28), "cap", 0.008)
# ladder up from below the front edge, hooked over the gap
for sx in (-1.4, -1.0): seg(f"lr{int(sx*10)}", (sx, -1.0, Z1 + 0.9), (sx, 0.95, Z1 - 0.05), 0.03, 0.03, "ladder", 8)
for k in range(9): y = -0.8 + k * 0.2; z = Z1 + 0.88 - (y + 1.0) * (0.93 / 1.95); box(f"rg{k}", (-1.2, y, z), (0.44, 0.035, 0.035), "ladder", 0.003)
# chimney, hatch, vents, an old tarp, a TV aerial
box("chimney", (1.5, 0.7, -1.5), (0.5, 1.4, 0.5), "chim", 0.01); box("chimc", (1.5, 1.43, -1.5), (0.6, 0.08, 0.6), "cap", 0.008)
box("hatchb", (-1.4, 0.1, -1.2), (0.9, 0.2, 0.7), "hatch", 0.01); box("hatchd", (-1.4, 0.22, -1.2), (0.8, 0.04, 0.6), "iron", 0.006)
for x, h in ((1.7, 0.7), (1.0, 0.45)): seg(f"vent{int(x*10)}", (x, 0.0, -0.6), (x, h, -0.6), 0.07, 0.07, "pipe", 14); seg(f"ventc{int(x*10)}", (x, h, -0.6), (x, h + 0.05, -0.6), 0.1, 0.1, "pipe", 14)
box("tarp", (1.3, 0.04, 0.9), (0.9, 0.06, 0.6), "tarp", 0.01)
seg("aer", (-1.9, 0.0, -1.9), (-1.9, 1.6, -1.9), 0.02, 0.02, "iron", 8)
for k in range(3): seg(f"aerb{k}", (-2.2, 1.3 + k * 0.12, -1.9), (-1.6, 1.3 + k * 0.12, -1.9), 0.012, 0.012, "iron", 6)
# the lantern pedestal in the middle: a stepped brass base, a post, a cage ring, the glass globe seat
LX, LZ = 0.2, -0.4
seg("lb1", (LX, 0.0, LZ), (LX, 0.08, LZ), 0.34, 0.3, "iron", 24); seg("lb2", (LX, 0.08, LZ), (LX, 0.2, LZ), 0.26, 0.2, "brass", 24); seg("lpost", (LX, 0.2, LZ), (LX, 0.95, LZ), 0.06, 0.05, "brass", 16)
seg("lcup", (LX, 0.95, LZ), (LX, 1.05, LZ), 0.2, 0.14, "brass", 20); seg("lglass", (LX, 1.05, LZ), (LX, 1.5, LZ), 0.15, 0.15, "glass", 24); seg("lcapT", (LX, 1.5, LZ), (LX, 1.6, LZ), 0.17, 0.06, "brass", 20)
for k in range(4): a = k * math.pi / 2; seg(f"lcage{k}", (LX + 0.152 * math.cos(a), 1.05, LZ + 0.152 * math.sin(a)), (LX + 0.152 * math.cos(a), 1.5, LZ + 0.152 * math.sin(a)), 0.01, 0.01, "brass", 6)
# the skyline beyond the parapet: a few lit town windows far below, as boxes
for k in range(9):
    bx = -5.0 + k * 1.25; h = 1.0 + (k * 37 % 5) * 0.4
    box(f"bg{k}", (bx, -3.5 + h / 2, -6.5 - (k % 3) * 1.0), (0.9, h + 3.0, 0.8), "dark"); box(f"bgw{k}", (bx, -2.8 + h * 0.5, -6.05 - (k % 3) * 1.0), (0.5, 0.3, 0.02), "winlit")
box("skyplane", (0, 4.0, -16.0), (44.0, 20.0, 0.02), "sky")
def LIGHTS():
    mo = light("moon", "SUN", (-4.0, 8.0, 5.0), (0.62, 0.72, 1.0), 1.6, angle=0.05); aim(mo, (0, 0.5, 0))
    sk = light("skyfill", "AREA", (0.0, 4.0, 3.0), (0.5, 0.6, 0.95), 140.0, shape="RECTANGLE", size=7.0, size_y=3.0); aim(sk, (0, 0.5, -1.0))
    tw = light("town", "AREA", (0.0, 0.8, -4.5), (1.0, 0.7, 0.4), 60.0, shape="RECTANGLE", size=6.0, size_y=1.5); aim(tw, (0, 0.6, 2.0))
CAM = ((1.4, 1.5, 4.5), (0.0, 0.9, -0.5), 28)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

# Episode 7 vignette "The Mayor's Basement Switchboard": a low concrete cellar with a wall of brass toggle switches (one per street, labelled), a giant red-knobbed Master Switch on a steel housing,
# a desk with the Fine Ledger (live flat-lay prop), stacks of cash, a coffee mug and a warm desk lamp, pipes along the ceiling, and a small basement window in the front wall to peek through.
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "switchboard"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "floor": pbr("floor", "concrete", 1.6, 0.9, "#8a9494"), "wall": pbr("wall", "concrete", 1.6, 0.9, "#7f8f93"), "ceil": pbr("ceil", "concrete", 1.6, 0.9, "#6f7c80"), "steel": pbr("steel", "metal", 1.0, 0.8, "#4f6a64"),
    "brass": plain("brass", "#d1a94a", 0.33, 0.8), "knob": plain("knob", "#d8302a", 0.4), "lever": plain("lever", "#2a2d34", 0.4, 0.5), "dark": plain("dark", "#14161c", 0.6), "pipe": plain("pipe", "#9aa4a8", 0.4, 0.6),
    "desk": pbr("desk", "darkwood", 1.0, 0.6, "#8a5a38"), "cash": plain("cash", "#5fa860", 0.7), "cashb": plain("cashb", "#e8e0c0", 0.7), "mug": plain("mug", "#efe9df", 0.3), "lamp": plain("lamp", "#ffd9a0", 0.5, 0.0, "#ffb860", 1.4),
    "glass": glass("glass", 0.1), "frame": plain("frame", "#2a2d34", 0.5, 0.5), "chair": plain("chair", "#6a2a2a", 0.7), "ledgerb": plain("ledgerb", "#7a1f1f", 0.7), "paper": plain("paper", "#f4efe0", 0.8),
    "lampg": plain("lampg", "#bfe0e0", 0.6, 0.0, "#9fd0d8", 0.9), "sky": plain("sky", "#0a0f1a", 0.9),
})
decal("labels", os.path.join(EP7, "labels.png"), 0.6, True); MAT["labels"] = bpy.data.materials["labels"]
X0, X1, Z0, Z1 = -2.1, 2.1, -2.4, 2.2; H = 2.6
box("floor", (0, -0.06, (Z0 + Z1) / 2), (X1 - X0 + 0.2, 0.12, Z1 - Z0 + 0.2), "floor", 0.004); box("ceil", (0, H + 0.06, (Z0 + Z1) / 2), (X1 - X0 + 0.2, 0.12, Z1 - Z0 + 0.2), "ceil", 0.004)
box("wback", (0, H / 2, Z0 - 0.1), (X1 - X0 + 0.4, H, 0.2), "wall"); box("wl", (X0 - 0.1, H / 2, (Z0 + Z1) / 2), (0.2, H, Z1 - Z0), "wall"); box("wr", (X1 + 0.1, H / 2, (Z0 + Z1) / 2), (0.2, H, Z1 - Z0), "wall")
# the front wall (toward the camera) with a small basement window high up on the left: four wall pieces around the opening, a window frame and bars
WX0, WX1, WY0, WY1 = -1.5, -0.5, 1.5, 2.1
box("fw_l", ((X0 + WX0) / 2, H / 2, Z1 + 0.1), (WX0 - X0 + 0.0, H, 0.2), "wall"); box("fw_r", ((WX1 + X1) / 2, H / 2, Z1 + 0.1), (X1 - WX1, H, 0.2), "wall")
box("fw_b", ((WX0 + WX1) / 2, WY0 / 2, Z1 + 0.1), (WX1 - WX0, WY0, 0.2), "wall"); box("fw_t", ((WX0 + WX1) / 2, (WY1 + H) / 2, Z1 + 0.1), (WX1 - WX0, H - WY1, 0.2), "wall")
for nm, c, s in (("t", ((WX0 + WX1) / 2, WY1, Z1 + 0.1), (WX1 - WX0 + 0.08, 0.06, 0.24)), ("b", ((WX0 + WX1) / 2, WY0, Z1 + 0.1), (WX1 - WX0 + 0.08, 0.06, 0.24)), ("l", (WX0, (WY0 + WY1) / 2, Z1 + 0.1), (0.06, WY1 - WY0, 0.24)), ("r", (WX1, (WY0 + WY1) / 2, Z1 + 0.1), (0.06, WY1 - WY0, 0.24))): box("wfr" + nm, c, s, "frame", 0.004)
for k in range(3): seg(f"bar{k}", (WX0 + 0.25 + k * 0.25, WY0, Z1 + 0.12), (WX0 + 0.25 + k * 0.25, WY1, Z1 + 0.12), 0.012, 0.012, "frame", 6)
# the switch wall: a steel panel with 24 brass toggle switches (4 rows x 6), labelled
PX, PY, PZ = -0.3, 1.45, Z0 + 0.02
box("panel", (PX, PY, PZ), (3.2, 1.9, 0.06), "steel", 0.01); box("labelsd", (PX, PY + 0.05, PZ + 0.04), (3.0, 1.6, 0.01), "labels")
for r in range(4):
    for c in range(6):
        sx, sy = PX - 1.25 + c * 0.5, PY + 0.62 - r * 0.4 - 0.05
        box(f"plate{r}{c}", (sx, sy - 0.05, PZ + 0.07), (0.16, 0.1, 0.02), "brass", 0.003); seg(f"tog{r}{c}", (sx, sy - 0.05, PZ + 0.08), (sx, sy + 0.04, PZ + 0.2), 0.016, 0.022, "lever", 8); ball(f"tk{r}{c}", (sx, sy + 0.05, PZ + 0.21), 0.026, "brass", n=8)
# the Master Switch: a steel housing on the right, a big lever with a red knob
MX, MY, MZ = 1.75, 1.15, Z0 + 0.05
box("mhouse", (MX, MY, MZ), (0.7, 1.1, 0.14), "steel", 0.012); box("mslot", (MX, MY + 0.1, MZ + 0.08), (0.12, 0.8, 0.02), "dark"); box("mplate", (MX, MY - 0.5, MZ + 0.08), (0.5, 0.12, 0.02), "brass", 0.004)
seg("mlever", (MX, MY + 0.35, MZ + 0.14), (MX, MY - 0.15, MZ + 0.5), 0.03, 0.035, "lever", 10); ball("mknob", (MX, MY - 0.17, MZ + 0.52), 0.09, "knob", n=14)
# pipes along the ceiling, a conduit down the left wall
for z in (-1.6, -0.2, 1.2): seg(f"cpipe{int(z*10)}", (X0, H - 0.2, z), (X1, H - 0.2, z), 0.06, 0.06, "pipe", 12)
seg("conduit", (X0 + 0.15, 0.0, -1.9), (X0 + 0.15, H - 0.2, -1.9), 0.03, 0.03, "pipe", 8)
# the Mayor's desk with the ledger, stacks of cash, a coffee mug and a lamp; his chair
DX, DZ = 0.2, -0.6
box("desktop", (DX, 0.78, DZ), (1.6, 0.06, 0.8), "desk", 0.01)
for sx in (-0.72, 0.72): box(f"dl{int(sx*10)}", (DX + sx, 0.38, DZ), (0.06, 0.76, 0.7), "desk", 0.006)
box("ledger", (DX - 0.25, 0.835, DZ + 0.05), (0.42, 0.04, 0.3), "ledgerb", 0.006)
for k in range(4): box(f"cs{k}", (DX + 0.35, 0.83 + k * 0.034, DZ + 0.1), (0.22, 0.03, 0.12), "cash", 0.002)
for k in range(3): box(f"cs2{k}", (DX + 0.6, 0.83 + k * 0.034, DZ - 0.05), (0.22, 0.03, 0.12), "cash", 0.002)
box("band", (DX + 0.35, 0.9, DZ + 0.1), (0.04, 0.14, 0.13), "cashb")
seg("mug", (DX - 0.55, 0.81, DZ - 0.15), (DX - 0.55, 0.91, DZ - 0.15), 0.045, 0.048, "mug", 20)
seg("lbase", (DX + 0.78, 0.81, DZ - 0.25), (DX + 0.78, 0.84, DZ - 0.25), 0.07, 0.06, "dark", 16); seg("larm", (DX + 0.78, 0.84, DZ - 0.25), (DX + 0.66, 1.15, DZ - 0.2), 0.012, 0.012, "dark", 8); ball("lshade", (DX + 0.62, 1.16, DZ - 0.18), 0.09, "lamp", (1, 0.7, 1), 14)
box("chseat", (DX, 0.47, DZ + 0.85), (0.5, 0.07, 0.5), "chair", 0.02); box("chback", (DX, 0.85, DZ + 1.08), (0.48, 0.55, 0.06), "chair", 0.02); seg("chpost", (DX, 0.1, DZ + 0.85), (DX, 0.44, DZ + 0.85), 0.03, 0.03, "pipe", 8)
# cold fluorescent
box("tube", (0.0, H - 0.04, 0.4), (1.2, 0.05, 0.12), "lampg")
def LIGHTS():
    lm = light("lamp", "POINT", (DX + 0.62, 1.1, DZ - 0.1), (1.0, 0.72, 0.4), 45.0, shadow_soft_size=0.08)
    tb = light("tube", "AREA", (0.0, H - 0.1, 0.4), (0.7, 0.9, 1.0), 120.0, shape="RECTANGLE", size=1.2, size_y=0.3); aim(tb, (0, 0.0, 0.4))
    wn = light("win", "AREA", (-1.0, 1.8, Z1 + 0.5), (0.5, 0.6, 0.9), 40.0, shape="RECTANGLE", size=0.9, size_y=0.6); aim(wn, (-0.6, 0.4, -0.6))
CAM = ((0.9, 1.5, 2.1), (-0.2, 1.3, -1.8), 32)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

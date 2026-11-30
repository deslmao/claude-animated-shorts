# Episode 6 vignette "Dim Apartment Porch": a brick stoop, three concrete steps, a dark wooden door with a lit frosted window, a caged sconce, a small metal table with the chipped
# mug, a folding chair, a mailbox, plant pot, doormat and iron handrails; overcast cool light with one dim warm bulb. Baked with Episode 1's pipeline (bake_kit.py / bake_tail.py).
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "porch"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "brick": pbr("brick", "brick", 1.3, 0.9, "#d8b9a6"), "concrete": pbr("concrete", "concrete", 1.4, 1.0, "#d6d2cb"), "ground": pbr("ground", "pavement", 1.6, 1.0, "#c9c6c0"),
    "door": pbr("door", "darkwood", 0.9, 1.0, "#9a6a46"), "awn": pbr("awn", "concrete", 1.4, 1.0, "#aaa49c"),
    "iron": plain("iron", "#23262c", 0.45, 0.5), "frame": plain("frame", "#d8d6cf", 0.5), "mailbox": plain("mailbox", "#3c5d8c", 0.4, 0.3), "mat": plain("mat", "#6b4a3a", 0.95),
    "tabletop": plain("tabletop", "#b9bec4", 0.35, 0.4), "mug": plain("mug", "#efe9df", 0.25), "chip": plain("chip", "#8d867c", 0.6), "pot": plain("pot", "#a0583e", 0.8), "leaf": plain("leaf", "#476f3a", 0.7),
    "winwarm": plain("winwarm", "#ffd9a0", 0.6, 0.0, "#ffb060", 2.2), "bulb": plain("bulb", "#fff0d0", 0.4, 0.0, "#ffd9a0", 9.0), "cage": plain("cage", "#2a2a2a", 0.5, 0.6),
    "chair": plain("chair", "#6f7b86", 0.5, 0.4), "plate": plain("plate", "#c9c4b8", 0.4, 0.5), "shoe": plain("shoe", "#2d3a52", 0.8), "shoe2": plain("shoe2", "#9a3a32", 0.8),
})
skymat("sky", os.path.join(EP6, "overcast.png"), 0.9)
X0, X1, Z0, Z1 = -2.0, 2.0, -1.6, 4.0; ZD = 0.4; DK = 0.35                        # facade z, ground to z 4.0, deck front edge z 0.4, deck height
box("ground", (0, -0.05, (-1.7 + Z1) / 2), (X1 - X0 + 0.4, 0.1, Z1 + 1.7), "ground")
box("deck", (0, DK / 2 - 0.0, (Z0 + ZD) / 2), (X1 - X0, DK, ZD - Z0), "concrete", 0.006)
for k in range(3): h = DK - 0.12 * (k + 1); box(f"step{k}", (0, h / 2, ZD + 0.2 + 0.4 * k), (2.4, h, 0.4), "concrete", 0.006)
box("facade", (0, 1.5, Z0 - 0.1), (X1 - X0 + 0.4, 3.0, 0.2), "brick"); box("wallL", (X0 - 0.1, 1.5, (Z0 + 1.2) / 2), (0.2, 3.0, 1.2 - Z0 + 0.2), "brick"); box("wallR", (X1 + 0.1, 1.5, (Z0 + 1.2) / 2), (0.2, 3.0, 1.2 - Z0 + 0.2), "brick")
box("awning", (0, 2.55, Z0 + 0.65), (X1 - X0, 0.1, 1.3), "awn", 0.004); box("awnfront", (0, 2.45, Z0 + 1.28), (X1 - X0, 0.12, 0.04), "iron")
box("skyplane", (0, 2.6, Z1 + 0.8), (14.0, 6.5, 0.02), "sky")                    # behind the camera side, for the aerial: the overcast
# the door (x 0.5) with its frame, a frosted warm window beside it, a house plate
box("doorframe", (0.5, 1.12, Z0 + 0.04), (1.12, 2.26, 0.12), "frame", 0.006); box("door", (0.5, 1.06, Z0 + 0.1), (0.96, 2.12, 0.07), "door", 0.006)
for i, y in enumerate((0.55, 1.1, 1.65)): box(f"panel{i}", (0.5, y + 0.1, Z0 + 0.14), (0.7, 0.42, 0.02), "door", 0.006)
seg("knob", (0.1, 1.05, Z0 + 0.15), (0.1, 1.05, Z0 + 0.24), 0.028, 0.022, "iron", 14); box("plate", (0.5, 1.95, Z0 + 0.15), (0.2, 0.1, 0.01), "plate", 0.002)
box("winframe", (-1.15, 1.55, Z0 + 0.03), (1.12, 1.12, 0.1), "frame", 0.006); box("winglass", (-1.15, 1.55, Z0 + 0.08), (0.96, 0.96, 0.02), "winwarm")
box("winbar1", (-1.15, 1.55, Z0 + 0.1), (0.03, 0.96, 0.02), "frame"); box("winbar2", (-1.15, 1.55, Z0 + 0.1), (0.96, 0.03, 0.02), "frame"); box("sillw", (-1.15, 0.97, Z0 + 0.1), (1.2, 0.05, 0.2), "concrete", 0.004)
# the caged sconce above the door and its dim bulb
box("sconceplate", (0.5, 2.3, Z0 + 0.06), (0.16, 0.2, 0.04), "iron", 0.004); ball("sconcebulb", (0.5, 2.3, Z0 + 0.16), 0.055, "bulb", n=14)
for k in range(6): a = k * math.pi / 3; seg(f"cage{k}", (0.5 + 0.075 * math.cos(a), 2.24, Z0 + 0.16 + 0.075 * math.sin(a) * 0.0), (0.5 + 0.075 * math.cos(a), 2.36, Z0 + 0.16), 0.004, 0.004, "cage", 6)
# the metal table with the chipped mug, a folding chair, a doormat, a plant pot, a mailbox, shoes
TX, TZ = -1.35, -0.55
seg("tabletop", (TX, DK + 0.72, TZ), (TX, DK + 0.74, TZ), 0.3, 0.3, "tabletop", 32); seg("tablepost", (TX, DK, TZ), (TX, DK + 0.72, TZ), 0.022, 0.022, "iron", 10); seg("tablebase", (TX, DK, TZ), (TX, DK + 0.03, TZ), 0.17, 0.15, "iron", 22)
seg("mug", (TX + 0.04, DK + 0.745, TZ), (TX + 0.04, DK + 0.855, TZ), 0.047, 0.05, "mug", 24); arc("mughandle", [(TX + 0.09, DK + 0.83, TZ), (TX + 0.135, DK + 0.825, TZ), (TX + 0.14, DK + 0.775, TZ), (TX + 0.095, DK + 0.765, TZ)], 0.008, "mug")
box("mugchip", (TX + 0.04, DK + 0.852, TZ + 0.048), (0.026, 0.02, 0.012), "chip", 0.002)
CHX, CHZ = TX + 0.75, TZ + 0.15
box("chseat", (CHX, DK + 0.44, CHZ), (0.4, 0.03, 0.4), "chair", 0.006); box("chback", (CHX, DK + 0.72, CHZ - 0.18), (0.4, 0.5, 0.03), "chair", 0.006)
for i, (dx, dz) in enumerate(((-0.17, -0.17), (0.17, -0.17), (-0.17, 0.17), (0.17, 0.17))): box(f"chleg{i}", (CHX + dx, DK + 0.21, CHZ + dz), (0.03, 0.42, 0.03), "iron", 0.003)
box("doormat", (0.5, DK + 0.012, Z0 + 0.65), (0.95, 0.025, 0.5), "mat", 0.004)
ball("shoeA", (-0.2, DK + 0.05, Z0 + 0.45), 0.07, "shoe", (1.6, 0.8, 0.9)); ball("shoeB", (-0.05, DK + 0.05, Z0 + 0.5), 0.07, "shoe2", (1.6, 0.8, 0.9))
seg("pot", (1.55, DK, -0.1), (1.55, DK + 0.42, -0.1), 0.17, 0.22, "pot", 20)
for k in range(8): ball(f"leaf{k}", (1.55 + math.cos(k * 0.8) * 0.12, DK + 0.62 + (k % 3) * 0.13, -0.1 + math.sin(k * 0.8) * 0.12), 0.12, "leaf", (1, 1.5, 1), 10)
box("mailbox", (1.55, 1.35, Z0 + 0.09), (0.34, 0.44, 0.13), "mailbox", 0.012); box("mailslot", (1.55, 1.5, Z0 + 0.16), (0.2, 0.02, 0.01), "iron")
# iron handrails down the steps (both sides) with posts
for sx in (-1, 1):
    x = sx * 1.28
    for z, y0, y1 in ((ZD + 0.05, DK, DK + 0.9), (ZD + 1.25, 0.0, 0.78)): seg(f"post{sx}{int(z*10)}", (x, y0, z), (x, y1, z), 0.02, 0.02, "iron", 8)
    seg(f"rail{sx}", (x, DK + 0.9, ZD + 0.05), (x, 0.78, ZD + 1.25), 0.02, 0.02, "iron", 8)
def LIGHTS():
    sky = light("skyfill", "AREA", (0.0, 3.4, 3.4), (0.62, 0.72, 0.95), 260.0, shape="RECTANGLE", size=5.0, size_y=3.0); aim(sky, (0, 0.8, -0.4))
    light("sconce", "POINT", (0.5, 2.3, Z0 + 0.3), (1.0, 0.72, 0.42), 30.0, shadow_soft_size=0.06)
    sp = light("winspill", "AREA", (-1.15, 1.55, Z0 + 0.25), (1.0, 0.7, 0.4), 60.0, shape="RECTANGLE", size=0.95, size_y=0.95); aim(sp, (-1.15, 0.9, 1.0))
CAM = ((1.2, 1.55, 3.2), (0.0, 1.0, -0.8), 28)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

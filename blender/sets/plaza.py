# Episode 7 vignette "The Mayor's Balcony and Plaza": the front of the Mayor's slate mansion with a wide flight of stone steps up to the door, a gold-trimmed balcony above it with a stone balustrade and a
# microphone on a stand, a pediment with the roof lantern pedestal on top (the bulb is the live prop roofLantern), banners, lamp posts, and a cobbled plaza in front for the crowd.
# Baked with a sunny key; the live set turns it overcast-blue (light "night") or golden hour (light "interior").
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "plaza"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "cobble": pbr("cobble", "pavement", 1.2, 1.0, "#c9c2b4"), "stone": pbr("stone", "greyplaster", 1.5, 0.7, "#b9b4a8"), "slate": pbr("slate", "greyplaster", 1.6, 0.6, "#4a5278"), "gold": plain("gold", "#e0b850", 0.3, 0.8),
    "column": plain("column", "#e8e2d4", 0.5), "door": pbr("door", "darkwood", 1.0, 0.6, "#6a4a38"), "winglow": plain("winglow", "#ffe2a8", 0.5, 0.0, "#ffc870", 0.5), "glass": glass("glass", 0.1), "iron": plain("iron", "#2a2d34", 0.4, 0.5),
    "brass": plain("brass", "#d1a94a", 0.35, 0.8), "slateroof": pbr("slateroof", "brick", 1.2, 0.8, "#39405e"), "banA": plain("banA", "#5a3a8a", 0.8), "banB": plain("banB", "#e0b850", 0.8), "mic": plain("mic", "#1a1c22", 0.4, 0.5),
    "carpet": plain("carpet", "#8a2a3a", 0.9), "bush": plain("bush", "#3f7f45", 0.8), "pot": plain("pot", "#a8603f", 0.8), "lawn": plain("lawn", "#6fa65a", 0.9),
})
decal("plaque", os.path.join(EP7, "plaque_mayor.png"), 0.7, True); MAT["plaque"] = bpy.data.materials["plaque"]
skymat("sky", os.path.join(EP7, "skyday.png"), 1.25)
WZ = -3.2   # the mansion wall plane
box("plaza", (0, -0.06, 2.6), (10.0, 0.12, 8.0), "cobble", 0.004)
# the flight of steps (tops 0.15 .. 0.75), each 0.5 deep, from the plaza up to the door platform
for k in range(5): box(f"step{k}", (0, 0.075 + k * 0.15, 0.5 - k * 0.5 + 0.0), (4.4, 0.15 + k * 0.15, 0.5), "stone", 0.008) if False else box(f"step{k}", (0, (0.15 * (k + 1)) / 2, 0.9 - k * 0.5), (4.4, 0.15 * (k + 1), 0.5), "stone", 0.008)
box("platform", (0, 0.375, -1.8), (4.4, 0.75, 2.0), "stone", 0.008); box("carpet", (0, 0.76, 0.0 - 0.9), (1.2, 0.012, 3.6), "carpet") if False else None
# the facade: slate wall with gold bands, double doors, big windows, columns, the balcony above the door, the pediment and roof
box("facade", (0, 2.6, WZ - 0.2), (7.0, 5.2, 0.4), "slate", 0.01); box("band1", (0, 0.9, WZ + 0.02), (7.0, 0.1, 0.06), "gold", 0.006); box("band2", (0, 3.4, WZ + 0.02), (7.0, 0.1, 0.06), "gold", 0.006)
box("door", (0, 0.75 + 0.95, WZ + 0.02), (1.1, 1.9, 0.06), "door", 0.01); box("doortop", (0, 2.75, WZ + 0.02), (1.3, 0.12, 0.08), "gold", 0.006)
for x in (-2.2, 2.2): box(f"win{int(x*10)}", (x, 1.9, WZ + 0.02), (0.8, 1.2, 0.04), "winglow"); box(f"winf{int(x*10)}", (x, 2.55, WZ + 0.04), (0.9, 0.08, 0.05), "gold", 0.004)
for x in (-2.2, 2.2): box(f"upw{int(x*10)}", (x, 4.1, WZ + 0.02), (0.8, 1.0, 0.04), "winglow")
for x in (-1.5, 1.5): seg(f"col{int(x*10)}", (x, 0.75, WZ + 0.9), (x, 3.3, WZ + 0.9), 0.15, 0.15, "column", 18)
# the balcony: slab, front balustrade, side rails, french doors behind it, the microphone on its stand
BY = 3.3
box("bslab", (0, BY, WZ + 0.95), (3.8, 0.14, 1.9), "stone", 0.01); box("bgold", (0, BY - 0.12, WZ + 1.9), (3.9, 0.1, 0.06), "gold", 0.006)
for k in range(17): box(f"bal{k}", (-1.8 + k * 0.225, BY + 0.45, WZ + 1.85), (0.06, 0.78, 0.06), "column", 0.004)
box("brail", (0, BY + 0.88, WZ + 1.85), (3.8, 0.08, 0.14), "stone", 0.006); box("brailb", (0, BY + 0.1, WZ + 1.85), (3.8, 0.08, 0.14), "stone", 0.006)
for x in (-1.9, 1.9): box(f"bp{int(x*10)}", (x, BY + 0.45, WZ + 0.95), (0.08, 0.9, 1.9), "stone", 0.006)
box("fdoor", (0, BY + 1.0, WZ + 0.03), (1.2, 1.9, 0.05), "winglow"); box("fdoorf", (0, BY + 1.98, WZ + 0.05), (1.34, 0.08, 0.06), "gold", 0.004); box("fdoorm", (0, BY + 1.0, WZ + 0.06), (0.05, 1.9, 0.04), "gold")
seg("micstand", (0.0, BY + 0.07, WZ + 1.3), (0.0, BY + 1.35, WZ + 1.3), 0.015, 0.012, "mic", 10); seg("micbase", (0.0, BY + 0.07, WZ + 1.3), (0.0, BY + 0.1, WZ + 1.3), 0.12, 0.1, "mic", 16)
ball("micball", (0.0, BY + 1.42, WZ + 1.28), 0.055, "mic", (1, 1.3, 1), 14); seg("micgrill", (0.0, BY + 1.36, WZ + 1.28), (0.0, BY + 1.46, WZ + 1.28), 0.058, 0.058, "brass", 14, caps=False)
# the cornice, pediment and roof with the lantern pedestal
box("cornice", (0, 5.3, WZ + 0.1), (7.2, 0.18, 0.5), "gold", 0.008); prism("ped", [(-3.6, 5.4), (3.6, 5.4), (0, 6.5)], WZ - 0.05, WZ + 0.2, "slate"); prism("pedin", [(-3.0, 5.5), (3.0, 5.5), (0, 6.3)], WZ + 0.2, WZ + 0.26, "column")
for sgn in (-1, 1): box(f"roof{sgn}", (sgn * 1.75, 6.0, WZ - 0.9), (4.0, 0.12, 2.4), "slateroof", 0.01, rotz=sgn * math.radians(17))
seg("ped0", (0, 6.55, WZ - 0.3), (0, 6.95, WZ - 0.3), 0.05, 0.04, "iron", 10); seg("cup", (0, 6.95, WZ - 0.3), (0, 7.03, WZ - 0.3), 0.12, 0.1, "brass", 16); seg("hous", (0, 7.03, WZ - 0.3), (0, 7.35, WZ - 0.3), 0.11, 0.11, "glass", 16); seg("housT", (0, 7.35, WZ - 0.3), (0, 7.4, WZ - 0.3), 0.12, 0.06, "brass", 16)
box("plq", (0, 3.0, WZ + 0.05), (1.5, 0.28, 0.03), "plaque")
# banners and lamp posts, planters along the plaza
for x in (-3.1, 3.1): box(f"banp{int(x*10)}", (x, 4.2, WZ + 0.05), (0.5, 1.6, 0.03), "banA"); box(f"bang{int(x*10)}", (x, 4.2, WZ + 0.08), (0.12, 1.6, 0.02), "banB")
for x in (-2.8, 2.8): seg(f"lp{int(x*10)}", (x, 0.0, 1.4), (x, 2.6, 1.4), 0.05, 0.04, "iron", 12); ball(f"lph{int(x*10)}", (x, 2.7, 1.4), 0.12, "winglow", n=12)
for x in (-3.3, 3.3): seg(f"pot{int(x*10)}", (x, 0.0, 0.6), (x, 0.45, 0.6), 0.22, 0.28, "pot", 18); ball(f"pb{int(x*10)}", (x, 0.7, 0.6), 0.3, "bush", (1.1, 1, 1.1), 12)
box("skyplane", (0, 4.5, -16.0), (44.0, 20.0, 0.02), "sky")
def LIGHTS():
    sun = light("sun", "SUN", (-3.5, 8.0, 6.0), (1.0, 0.95, 0.82), 9.0, angle=0.04); aim(sun, (0, 1.0, -1.0))
    sk = light("skyfill", "AREA", (0.0, 6.0, 5.0), (0.62, 0.74, 1.0), 900.0, shape="RECTANGLE", size=8.0, size_y=4.0); aim(sk, (0, 1.0, -1.0))
CAM = ((1.0, 1.6, 6.5), (0.0, 2.2, -2.5), 28)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

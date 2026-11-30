# Episode 6 vignette "Late-Night Call Center Cubicle": a night office seen through a glass partition (a metal-framed pane in the foreground for the window_frame shots), a grey fabric cubicle
# with a desk, two monitors, a headset, a pile of red complaint slips (a flat-lay decal), a chair, a clock reading 11:48, cold fluorescent panels, the night city in the far window and
# one warm desk lamp. Baked with Episode 1's pipeline.
import os
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = "callcenter"
exec(open(os.path.join(HERE, "bake_kit.py")).read())
MAT.update({
    "carpet": pbr("carpet", "carpet", 1.0, 1.0, "#7d879c"), "wall": pbr("wall", "greyplaster", 1.4, 0.6, "#a8b2c2"), "ceil": pbr("ceil", "ceiling", 1.4, 0.5, "#cfd5de"), "fabric": pbr("fabric", "carpet", 0.7, 1.0, "#8c97ab"),
    "desk": plain("desk", "#b9b0a0", 0.5), "metal": plain("metal", "#6c727c", 0.35, 0.8), "dark": plain("dark", "#1b1d22", 0.5), "chair": plain("chair", "#262a33", 0.8), "screen": plain("screen", "#b8d4ff", 0.3, 0.0, "#9cc4ff", 2.6),
    "screen2": plain("screen2", "#cfe0ff", 0.3, 0.0, "#a8c8ff", 1.6), "glass": glass("glass", 0.07), "panel": plain("panel", "#f2f6ff", 0.4, 0.0, "#dfeaff", 8.0), "headset": plain("headset", "#2b2f38", 0.5), "mugc": plain("mugc", "#c9d4e0", 0.3),
    "slips": decal("slips", os.path.join(EP6, "slips.png"), 0.7, True, True), "clock": decal("clock", os.path.join(EP6, "clock.png"), 0.4, True), "lampshade": plain("lampshade", "#ffe3b8", 0.6, 0.0, "#ffb866", 2.4),
    "lampbulb": plain("lampbulb", "#fff0d0", 0.4, 0.0, "#ffd9a0", 8.0), "plant": plain("plant", "#3f6a3a", 0.7), "pot": plain("pot", "#8a8f96", 0.6), "cooler": plain("cooler", "#d8dde4", 0.4), "bottle": plain("bottle", "#6fa4d8", 0.15),
})
skymat("sky", os.path.join(EP6, "nightcity.png"), 1.0)
X0, X1, Z0, Z1, H, T = -2.0, 2.0, -2.6, 3.0, 2.8, 0.12; cz = (Z0 + Z1) / 2
box("floor", (0, -0.05, cz), (X1 - X0 + 2 * T, 0.1, Z1 - Z0 + 2 * T), "carpet"); box("ceiling", (0, H + 0.05, cz), (X1 - X0 + 2 * T, 0.1, Z1 - Z0 + 2 * T), "ceil")
box("wallL", (X0 - T / 2, H / 2, cz), (T, H, Z1 - Z0 + 2 * T), "wall"); box("wallR", (X1 + T / 2, H / 2, cz), (T, H, Z1 - Z0 + 2 * T), "wall"); box("wallF", (0, H / 2, Z1 + T / 2), (X1 - X0, H, T), "wall")
WX0, WX1, WY0, WY1 = -1.9, 1.9, 0.9, 2.5; bz = Z0 - T / 2                           # a wide night window across the back wall
box("wallBlow", (0, WY0 / 2, bz), (WX1 - WX0, WY0, T), "wall"); box("wallBhi", (0, (WY1 + H) / 2, bz), (WX1 - WX0, H - WY1, T), "wall"); box("winsill", (0, WY0 + 0.015, Z0 + 0.1), (WX1 - WX0, 0.03, 0.2), "metal", 0.004)
for i in range(5): box(f"winmull{i}", (WX0 + i * (WX1 - WX0) / 4, (WY0 + WY1) / 2, Z0 + 0.04), (0.05, WY1 - WY0, 0.08), "metal", 0.004)
box("wintop", (0, WY1 - 0.025, Z0 + 0.04), (WX1 - WX0, 0.05, 0.08), "metal", 0.004); box("skyplane", (0, 1.7, Z0 - T - 2.5), (13.0, 6.5, 0.02), "sky")
box("skirt", (0, 0.06, Z0 + 0.01), (X1 - X0, 0.12, 0.02), "dark")
for i, x in enumerate((-1.0, 1.0)):                                                  # fluorescent ceiling panels (cold, emissive)
    for j, z in enumerate((-1.4, 0.4, 2.0)): box(f"fl{i}{j}", (x, H - 0.01, z), (0.5, 0.03, 1.2), "panel")
# the cubicle (Mom's): three fabric partitions, a desk, two monitors, keyboard, headset, slips, a warm desk lamp, a mug, the chair
CX, CZ = -0.2, -1.5
box("partL", (CX - 1.1, 0.85, CZ + 0.2), (0.06, 1.7, 1.9), "fabric", 0.01); box("partR", (CX + 1.1, 0.85, CZ + 0.2), (0.06, 1.7, 1.9), "fabric", 0.01); box("partB", (CX, 0.85, CZ - 0.78), (2.26, 1.7, 0.06), "fabric", 0.01)
box("deskTop", (CX, 0.74, CZ - 0.3), (2.0, 0.04, 0.8), "desk", 0.006); box("deskL", (CX - 0.95, 0.36, CZ - 0.3), (0.05, 0.72, 0.7), "metal", 0.004); box("deskR", (CX + 0.95, 0.36, CZ - 0.3), (0.05, 0.72, 0.7), "metal", 0.004)
for nm, x in (("A", CX - 0.35), ("B", CX + 0.4)):
    box("mon" + nm, (x, 1.1, CZ - 0.55), (0.52, 0.32, 0.03), "dark", 0.006); box("monscr" + nm, (x, 1.1, CZ - 0.535), (0.47, 0.27, 0.005), "screen" if nm == "A" else "screen2"); seg("monst" + nm, (x, 0.76, CZ - 0.55), (x, 0.95, CZ - 0.55), 0.02, 0.02, "metal", 8); box("monbase" + nm, (x, 0.765, CZ - 0.52), (0.2, 0.01, 0.14), "metal")
box("kbd", (CX - 0.05, 0.765, CZ - 0.18), (0.42, 0.02, 0.14), "dark", 0.004)
arc("hsband", [(CX + 0.62, 0.78, CZ - 0.12), (CX + 0.62, 0.94, CZ - 0.12), (CX + 0.7, 1.0, CZ - 0.12), (CX + 0.78, 0.94, CZ - 0.12), (CX + 0.78, 0.78, CZ - 0.12)], 0.011, "headset"); seg("hscup1", (CX + 0.6, 0.8, CZ - 0.12), (CX + 0.64, 0.8, CZ - 0.12), 0.04, 0.04, "headset", 14); seg("hscup2", (CX + 0.76, 0.8, CZ - 0.12), (CX + 0.8, 0.8, CZ - 0.12), 0.04, 0.04, "headset", 14)
box("slips", (CX - 0.7, 0.763, CZ - 0.2), (0.42, 0.012, 0.32), "slips", 0.001, roty=math.radians(-8))            # the red complaint slips (flat-lay, readable)
seg("lampbase", (CX + 0.85, 0.76, CZ - 0.5), (CX + 0.85, 0.79, CZ - 0.5), 0.07, 0.07, "metal", 16); seg("lampneck", (CX + 0.85, 0.79, CZ - 0.5), (CX + 0.78, 1.05, CZ - 0.5), 0.01, 0.01, "metal", 8); seg("lampsh", (CX + 0.78, 1.0, CZ - 0.5), (CX + 0.7, 1.08, CZ - 0.5), 0.1, 0.05, "lampshade", 20); ball("lampb", (CX + 0.74, 1.04, CZ - 0.5), 0.03, "lampbulb", n=12)
seg("mug", (CX + 0.35, 0.76, CZ - 0.2), (CX + 0.35, 0.85, CZ - 0.2), 0.04, 0.042, "mugc", 20)
box("chseat", (CX + 0.05, 0.47, CZ + 0.45), (0.5, 0.07, 0.5), "chair", 0.02); box("chback", (CX + 0.05, 0.85, CZ + 0.7), (0.48, 0.55, 0.06), "chair", 0.02); seg("chpost", (CX + 0.05, 0.1, CZ + 0.45), (CX + 0.05, 0.44, CZ + 0.45), 0.03, 0.03, "metal", 8)
for k in range(5): a = k * 1.2566; seg(f"chleg{k}", (CX + 0.05, 0.08, CZ + 0.45), (CX + 0.05 + 0.26 * math.cos(a), 0.03, CZ + 0.45 + 0.26 * math.sin(a)), 0.02, 0.015, "metal", 6)
box("clock", (X1 - 0.07, 2.2, 0.2), (0.02, 0.3, 0.3), "clock", 0.001)
# more cubicles beyond (dark, for depth), a water cooler, a plant
for i, x in enumerate((1.5,)): box(f"pB{i}", (x, 0.85, 0.6), (0.06, 1.7, 1.6), "fabric", 0.01); box(f"dB{i}", (x + 0.3, 0.74, 0.5), (0.9, 0.04, 0.7), "desk", 0.006); box(f"mB{i}", (x + 0.35, 1.05, 0.3), (0.4, 0.26, 0.03), "dark", 0.006)
box("cooler", (1.7, 0.55, -2.2), (0.34, 1.1, 0.34), "cooler", 0.02); seg("bottle", (1.7, 1.1, -2.2), (1.7, 1.45, -2.2), 0.14, 0.12, "bottle", 18)
seg("pot", (-1.7, 0.0, -2.2), (-1.7, 0.35, -2.2), 0.16, 0.2, "pot", 18)
for k in range(7): ball(f"lf{k}", (-1.7 + math.cos(k * 0.9) * 0.1, 0.55 + (k % 3) * 0.12, -2.2 + math.sin(k * 0.9) * 0.1), 0.11, "plant", (1, 1.6, 1), 10)
# the glass partition in the foreground (camera side): a metal frame with a door, glass panes and a handle
GZ = 1.45
box("gfL", (-1.9, 1.3, GZ), (0.08, 2.6, 0.08), "metal", 0.004); box("gfR", (1.9, 1.3, GZ), (0.08, 2.6, 0.08), "metal", 0.004); box("gfM", (0.0, 1.3, GZ), (0.06, 2.6, 0.06), "metal", 0.004); box("gfT", (0, 2.6, GZ), (3.9, 0.08, 0.08), "metal", 0.004); box("gfB", (0, 0.04, GZ), (3.9, 0.08, 0.08), "metal", 0.004); box("gfRail", (0, 1.05, GZ), (3.8, 0.05, 0.05), "metal", 0.004)
box("glassA", (-0.95, 1.3, GZ), (1.8, 2.5, 0.01), "glass"); box("glassB", (0.95, 1.3, GZ), (1.8, 2.5, 0.01), "glass"); seg("gHandle", (0.12, 1.1, GZ + 0.03), (0.12, 1.5, GZ + 0.03), 0.012, 0.012, "metal", 8)
def LIGHTS():
    for nm, x, z in (("flA", -1.0, -1.0), ("flB", 1.0, -1.0), ("flC", -1.0, 1.4), ("flD", 1.0, 1.4)):
        l = light(nm, "AREA", (x, H - 0.1, z), (0.82, 0.9, 1.0), 120.0, shape="RECTANGLE", size=0.5, size_y=1.2); aim(l, (x, 0.0, z))
    wn = light("city", "AREA", (0, 1.7, Z0 + 0.3), (0.45, 0.55, 0.9), 50.0, shape="RECTANGLE", size=3.6, size_y=1.5); aim(wn, (0, 0.8, 1.5))
    light("desklamp", "POINT", (CX + 0.72, 1.0, CZ - 0.45), (1.0, 0.72, 0.4), 14.0, shadow_soft_size=0.08)
CAM = ((0.9, 1.4, 2.7), (-0.2, 1.0, -1.4), 28)
exec(open(os.path.join(HERE, "bake_tail.py")).read())

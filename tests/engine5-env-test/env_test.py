"""Engine 5.0 Environment Realism & Variety Test: builds ONE environment module with the locked 3D Leo and renders an EEVEE still.
blender -b --python env_test.py -- --env courtyard [--out DIR] [samples=48]"""
import sys, os, math, importlib, bpy
HERE = os.path.dirname(os.path.abspath(__file__)); E5 = os.path.join(HERE, "..", "..", "blender", "engine5"); sys.path.insert(0, E5)
import e5, e5_leo
from environments import common as C
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
arg = lambda n, d=None: argv[argv.index(n) + 1] if n in argv else d
SP = dict(x.split("=") for x in argv if "=" in x)
NAME = arg("--env", "courtyard"); OUT = arg("--out", os.path.join(HERE, "out")); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = e5.setup_scene(480, 854, 30, 2, samples=int(SP.get("samples", 48)))
env = importlib.import_module("environments." + NAME)
info = env.build(sc); sc.view_settings.exposure = float(SP.get("exposure", info.get("exposure", 0.0)))                                                  # lights, geometry, sky -> {leo:(x,y,z,rot), cam:(pos, target, lens), fill:(...)}
C.eevee_env(sc, vol=info.get("volume", True), samples=int(SP.get("samples", 48)))
if not e5.NEXT: e5.add_glare(sc, threshold=1.2, size=7, mix=-0.45, quality="MEDIUM")
x, y, z, rot = info["leo"]
leo = e5_leo.make_leo(); leo.root.location = (x, y, z); leo.root.rotation_euler = (0, 0, rot)
f = 1; e5_leo.body(leo, f, twist=-0.12, tilt=0.05, head_lean=0.08, stance=0.14, kL=0.08, kR=0.22)
e5_leo.arm(leo, "L", f, y=0.2, x=-0.1, e=-0.3); e5_leo.arm(leo, "R", f, y=-0.15, x=-0.5, e=-0.9); e5_leo.brows(leo, f, "cocky"); e5_leo.mouth_shape(leo, f, "smirk")
fp = info["leo_fill"]; C.area("leofill", fp[0], (x, y, z + 1.0), fp[1], fp[2], 1.6)           # soft front fill so his face reads in every set
cam = e5.new_camera(info["cam"][0], info["cam"][1], info["cam"][2]); sc.camera = cam
sc.frame_set(1); sc.render.filepath = os.path.join(OUT, f"env_{NAME}.png"); bpy.ops.render.render(write_still=True); print("DONE", NAME)

# Poly Haven (CC0) PBR textures for the Episode 6 vignettes (porch, bus stop, call center, balcony) into blender/sets/assets/ep6/ (git-ignored cache).
#   python3 blender/sets/assets_fetch_ep6.py
import json, os, sys, time, urllib.request
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "assets", "ep6"); API = "https://api.polyhaven.com/files/"
ROLES = {  # role -> (Poly Haven id, resolution)
    "brick": ("brick_wall_005", "2k"), "concrete": ("concrete_floor_worn_001", "2k"), "darkwood": ("dark_wooden_planks", "1k"), "asphalt": ("asphalt_04", "2k"),
    "pavement": ("concrete_pavement", "2k"), "metal": ("blue_metal_plate", "1k"), "carpet": ("dirty_carpet", "1k"), "greyplaster": ("grey_plaster", "1k"),
    "ceiling": ("ceiling_interior", "1k"), "deck": ("wood_floor_deck", "2k"), "stucco": ("white_plaster_rough_01", "1k"), "plank": ("weathered_planks", "1k"),
}
def get(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0: return
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "thinkora-fetch"}), timeout=120) as r: open(dest, "wb").write(r.read()); return
        except Exception as e: print("retry", url, e); time.sleep(2 * (i + 1))
    sys.exit(f"failed: {url}")
man = {}
for role, (aid, res) in ROLES.items():
    f = json.load(urllib.request.urlopen(urllib.request.Request(API + aid, headers={"User-Agent": "thinkora-fetch"}), timeout=60)); p = {}
    for key, name in (("Diffuse", "diff"), ("nor_gl", "nor"), ("Rough", "rough")):
        dest = os.path.join(OUT, f"{role}_{name}.jpg"); get(f[key][res]["jpg"]["url"], dest); p[name] = dest
    Image.open(p["rough"]).convert("L").convert("RGB").save(p["rough"], quality=88)
    man[role] = {"id": aid, **p}; print("texture", role, aid, res)
json.dump(man, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)

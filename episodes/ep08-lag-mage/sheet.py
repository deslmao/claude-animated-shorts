"""Stitch out/hero_<id>.png into a labeled 16-panel contact sheet (ep08-staging-sheet.jpg), in timeline order from shot_timings.json. usage: python3 sheet.py [out_dir]"""
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "out")
T = json.load(open(os.path.join(HERE, "shot_timings.json")))
JOB = {1: "PULL-BACK", 2: "RELAY", 3: "LOCKED", 4: "LOCKED", 16: "PUNCH-IN", 5: "PULL-BACK", 6: "PUNCH-IN", 7: "POV", 8: "LOCKED", 9: "PUNCH-IN", 10: "RELAY", 11: "POV", 12: "POV", 13: "PULL-BACK", 14: "PUNCH-IN", 15: "LOCKED"}
ENVN = {1: "courtyard", 2: "courtyard", 3: "classroom", 4: "hallway", 16: "hallway", 5: "tunnel", **{n: "arena" for n in range(6, 16)}}
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17); small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
W, H, M, LB = 480, 854, 6, 44; cols, rows = 4, 4; sheet = Image.new("RGB", (cols * (W + M) + M, rows * (H + LB + M) + M), (18, 18, 22)); d = ImageDraw.Draw(sheet)
for sh in T["shots"]:
    k, i = sh["shot"], sh["id"]; r, c = (k - 1) // cols, (k - 1) % cols; x, y = M + c * (W + M), M + r * (H + LB + M); p = os.path.join(OUT, f"hero_{i:02d}.png")
    if os.path.exists(p): sheet.paste(Image.open(p).convert("RGB").resize((W, H)), (x, y + LB))
    d.text((x + 4, y + 3), f"SHOT {k}  [{JOB[i]}]  {ENVN[i]}", fill=(255, 220, 120), font=font); d.text((x + 4, y + 25), f"frames {sh['start_frame']}-{sh['end_frame']}  ({sh['duration_s']:.1f}s)", fill=(190, 190, 200), font=small)
sheet.save(os.path.join(HERE, "ep08-staging-sheet.jpg"), quality=88); print("wrote ep08-staging-sheet.jpg", sheet.size)

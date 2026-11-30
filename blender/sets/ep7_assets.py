# Episode 7 ("The Mood-Ring Roofs") generated textures: a sunny storybook sky plate, a bakery sign, a mayor's plaque and the switchboard label strips. Output: blender/sets/assets/ep7/ (git-ignored, rebuilt by this script).
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "ep7"); os.makedirs(OUT, exist_ok=True)
def font(sz, bold=True):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
# sunny sky: vertical gradient + soft clouds
W, H = 2048, 1024; im = Image.new("RGB", (W, H)); px = im.load()
for y in range(H):
    t = y / H; c = (int(88 + 120 * t), int(170 + 70 * t), int(245 - 10 * t))
    for x in range(W): px[x, y] = c
cl = Image.new("L", (W, H), 0); d = ImageDraw.Draw(cl); random.seed(7)
for _ in range(34):
    cx, cy = random.randint(0, W), random.randint(80, 640)
    for k in range(7): d.ellipse([cx + k * 38 - 90, cy - 36 + (k % 3) * 14, cx + k * 38 + 110, cy + 44 + (k % 3) * 10], fill=255)
cl = cl.filter(ImageFilter.GaussianBlur(26)); im.paste((255, 255, 255), mask=cl.point(lambda v: int(v * 0.85))); im.save(os.path.join(OUT, "skyday.png"))
# bakery sign: cream lettering on a brown board with a wheat stroke
s = Image.new("RGB", (1024, 256), (96, 58, 34)); d = ImageDraw.Draw(s); d.rounded_rectangle([10, 10, 1014, 246], 28, outline=(236, 196, 120), width=8)
f = font(120); t = "DAD'S BAKERY"; w = d.textlength(t, font=f); d.text(((1024 - w) / 2, 62), t, font=f, fill=(255, 240, 205)); s.save(os.path.join(OUT, "sign_bakery.png"))
# mayor's plaque
s = Image.new("RGB", (1024, 256), (28, 30, 58)); d = ImageDraw.Draw(s); d.rounded_rectangle([10, 10, 1014, 246], 20, outline=(224, 184, 80), width=8)
f = font(78); t = "OFFICE OF THE MAYOR"; w = d.textlength(t, font=f); d.text(((1024 - w) / 2, 80), t, font=f, fill=(238, 206, 110)); s.save(os.path.join(OUT, "plaque_mayor.png"))
# switchboard labels: a 4 x 6 grid of brass label cards, one street per switch
names = ["MAIN ST", "OAK LANE", "ELM ST", "BAKER ROW", "MILL RD", "CHURCH ST", "PARK AVE", "BRIDGE ST", "HILL VIEW", "RIVER RD", "LINDEN ST", "GARDEN WAY", "CHERRY LN", "MAPLE ST", "SCHOOL RD", "FORGE ST", "PLUM ST", "WILLOW CT", "MARKET SQ", "ORCHARD RD", "DOCK ST", "CLOCK TWR", "ABBEY RD", "HIGH ST"]
cw, ch = 256, 128; s = Image.new("RGB", (cw * 6, ch * 4), (40, 36, 30)); d = ImageDraw.Draw(s); f = font(30)
for i, n in enumerate(names):
    x, y = (i % 6) * cw, (i // 6) * ch; d.rounded_rectangle([x + 10, y + 14, x + cw - 10, y + ch - 14], 10, fill=(226, 200, 130), outline=(120, 90, 30), width=4)
    w = d.textlength(n, font=f); d.text((x + (cw - w) / 2, y + 42), n, font=f, fill=(40, 28, 12))
s.save(os.path.join(OUT, "labels.png"))
# red / cyan indicator plate for the switchboard lamp strip
print("wrote", os.listdir(OUT))

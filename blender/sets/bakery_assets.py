# Regenerates the three small decal/sky pictures the Corner Bakery Counter bake uses (blender/sets/assets/ is git-ignored; the Poly Haven textures come from
# assets_fetch.py, these three are drawn here): dawn.png (the morning sky outside the window), menu.png (the chalkboard) and open.png (the hanging sign).
#   python3 blender/sets/bakery_assets.py
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "bakery"); os.makedirs(OUT, exist_ok=True); random.seed(3)
W, H = 1024, 576
im = Image.new("RGB", (W, H)); px = im.load()
for y in range(H):
    t = y / (H - 1); top, mid, bot = (150, 190, 235), (255, 214, 160), (255, 176, 112)
    c = tuple(int(top[i] * (1 - t / 0.55) + mid[i] * (t / 0.55)) for i in range(3)) if t < 0.55 else tuple(int(mid[i] * (1 - (t - 0.55) / 0.45) + bot[i] * ((t - 0.55) / 0.45)) for i in range(3))
    for x in range(W): px[x, y] = c
glow = Image.new("RGB", (W, H), (0, 0, 0)); ImageDraw.Draw(glow).ellipse((600, 230, 760, 390), fill=(255, 244, 200)); im = ImageChops.add(im, glow.filter(ImageFilter.GaussianBlur(60)))
d = ImageDraw.Draw(im)
for i, (col, base, amp) in enumerate([((120, 120, 140), 430, 30), ((70, 78, 96), 480, 24)]):
    d.polygon([(0, H)] + [(x, base + amp * math.sin(x / 140 + i * 2) + random.uniform(-4, 4)) for x in range(0, W + 1, 16)] + [(W, H)], fill=col)
for x in range(20, W, 70):
    h = random.randint(60, 120); y = 470; d.rectangle((x - 3, y - h * 0.4, x + 3, y), fill=(40, 44, 58)); d.ellipse((x - 34, y - h - 10, x + 34, y - h * 0.3), fill=(46, 58, 66))
im.filter(ImageFilter.GaussianBlur(1.2)).save(os.path.join(OUT, "dawn.png"))
f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 46); f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
m = Image.new("RGB", (512, 400), (38, 52, 46)); d = ImageDraw.Draw(m); d.rectangle((6, 6, 505, 393), outline=(210, 190, 150), width=6)
d.text((70, 24), "FRESH TODAY", fill=(245, 240, 225), font=f1); d.line((60, 84, 452, 84), fill=(245, 240, 225), width=3)
for i, (a, b) in enumerate([("Sourdough", "4"), ("Croissant", "3"), ("Rye loaf", "5"), ("Cinnamon bun", "3"), ("Baguette", "2")]):
    y = 108 + i * 52; d.text((50, y), a, fill=(240, 232, 210), font=f2); d.text((410, y), "$" + b, fill=(255, 214, 120), font=f2)
m.save(os.path.join(OUT, "menu.png"))
s = Image.new("RGB", (256, 128), (190, 52, 44)); d = ImageDraw.Draw(s); d.rectangle((6, 6, 249, 121), outline=(250, 240, 225), width=5)
d.text((56, 28), "OPEN", fill=(250, 240, 225), font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 64)); s.save(os.path.join(OUT, "open.png"))
print("ok")

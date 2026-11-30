# Draws the small pictures the Episode 6 vignette bakes use (sky gradients, the bus-stop sign, the complaint slips, a night city) into blender/sets/assets/ep6/ (git-ignored).
#   python3 blender/sets/ep6_decals.py
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "ep6"); os.makedirs(OUT, exist_ok=True); random.seed(11)
B = lambda n, s: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{n}.ttf", s)
def grad(W, H, stops):
    im = Image.new("RGB", (W, H)); px = im.load()
    for y in range(H):
        t = y / (H - 1)
        for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
            if t0 <= t <= t1:
                k = (t - t0) / (t1 - t0); col = tuple(int(c0[i] + (c1[i] - c0[i]) * k) for i in range(3))
        for x in range(W): px[x, y] = col
    return im
# overcast grey sky (porch, bus stop)
grad(512, 512, [(0, (96, 108, 128)), (0.6, (138, 150, 168)), (1, (170, 176, 186))]).save(os.path.join(OUT, "overcast.png"))
# the night city outside the call center: dark blue, rows of lit windows
im = grad(1024, 512, [(0, (8, 12, 28)), (0.7, (22, 30, 60)), (1, (48, 56, 90))]); d = ImageDraw.Draw(im)
for i in range(26):
    x = i * 40 + random.randint(-8, 8); w = random.randint(34, 70); h = random.randint(120, 330); d.rectangle((x, 512 - h, x + w, 512), fill=(14 + random.randint(0, 10), 18 + random.randint(0, 10), 34))
    for yy in range(512 - h + 10, 500, 22):
        for xx in range(x + 6, x + w - 8, 14):
            if random.random() < 0.35: d.rectangle((xx, yy, xx + 6, yy + 10), fill=(255, 214 + random.randint(-30, 20), 130 + random.randint(0, 50)))
im.filter(ImageFilter.GaussianBlur(0.8)).save(os.path.join(OUT, "nightcity.png"))
# golden-hour sky with a skyline (the balcony)
im = grad(1024, 512, [(0, (86, 120, 190)), (0.45, (250, 190, 130)), (0.72, (255, 150, 80)), (1, (200, 110, 70))]); glow = Image.new("RGB", im.size, (0, 0, 0)); ImageDraw.Draw(glow).ellipse((560, 250, 760, 450), fill=(255, 240, 190))
im = ImageChops.add(im, glow.filter(ImageFilter.GaussianBlur(70))); d = ImageDraw.Draw(im)
for i in range(22):
    x = i * 48 + random.randint(-10, 10); w = random.randint(40, 90); h = random.randint(60, 210); d.rectangle((x, 470 - h, x + w, 512), fill=(70 + random.randint(0, 20), 56, 72))
im.filter(ImageFilter.GaussianBlur(0.8)).save(os.path.join(OUT, "goldensky.png"))
# the same sky, cold dusk (the balcony before the flip)
im = grad(1024, 512, [(0, (26, 36, 74)), (0.5, (72, 92, 146)), (0.8, (128, 130, 168)), (1, (90, 92, 120))]); d = ImageDraw.Draw(im)
for i in range(22):
    x = i * 48 + random.randint(-10, 10); w = random.randint(40, 90); h = random.randint(60, 210); d.rectangle((x, 470 - h, x + w, 512), fill=(30, 34, 52))
    for yy in range(470 - h + 8, 500, 20):
        for xx in range(x + 6, x + w - 6, 14):
            if random.random() < 0.2: d.rectangle((xx, yy, xx + 5, yy + 9), fill=(255, 210, 140))
im.filter(ImageFilter.GaussianBlur(0.8)).save(os.path.join(OUT, "dusksky.png"))
# the bus-stop sign
s = Image.new("RGB", (256, 320), (28, 70, 150)); d = ImageDraw.Draw(s); d.rectangle((8, 8, 247, 311), outline=(255, 255, 255), width=6)
d.ellipse((88, 28, 168, 108), fill=(255, 255, 255)); d.text((96, 40), "42", fill=(28, 70, 150), font=B("-Bold", 44)); d.text((38, 128), "BUS STOP", fill=(255, 255, 255), font=B("-Bold", 34)); d.text((58, 186), "Mill Street", fill=(220, 230, 250), font=B("", 24)); d.text((48, 232), "every 20 min", fill=(220, 230, 250), font=B("", 22)); s.save(os.path.join(OUT, "stopsign.png"))
# complaint slips: red-pink slips with a stamp and a few lines (flat-lay readable)
sl = Image.new("RGB", (512, 384), (214, 206, 190)); d = ImageDraw.Draw(sl)
for k in range(6):
    x, y = 24 + (k % 3) * 160, 24 + (k // 3) * 176; col = (232, 70, 70) if k % 2 == 0 else (222, 96, 96)
    d.rectangle((x, y, x + 140, y + 150), fill=col, outline=(120, 20, 20), width=3); d.text((x + 12, y + 10), "COMPLAINT", fill=(255, 255, 255), font=B("-Bold", 17))
    for r in range(4): d.line((x + 12, y + 52 + r * 22, x + 128 - (r % 2) * 30, y + 52 + r * 22), fill=(255, 220, 220), width=3)
    d.text((x + 12, y + 122), "ESCALATED", fill=(90, 0, 0), font=B("-Bold", 15))
sl.save(os.path.join(OUT, "slips.png"))
# the notebook page: dated true things (blue ink on cream), two entries large
nb = Image.new("RGB", (384, 512), (250, 244, 228)); d = ImageDraw.Draw(nb)
for yy in range(60, 500, 32): d.line((20, yy, 364, yy), fill=(190, 205, 230), width=2)
d.line((52, 20, 52, 500), fill=(220, 120, 120), width=2); d.text((64, 14), "Things Mom did", fill=(30, 50, 140), font=B("-Bold", 24))
for i, t in enumerate(["Mar 14  skipped dinner so I", "        could have seconds", "Nov 12  walked home freezing", "        so I could have her coat", "Jan 3   fixed my bike chain", "Feb 9   stayed up for my test", "Apr 21  sold her watch, my camp"]): d.text((60, 66 + i * 32), t, fill=(30, 50, 140), font=B("", 17))
nb.save(os.path.join(OUT, "notebook.png"))
# a wall clock face for the call center (11:48)
ck = Image.new("RGB", (256, 256), (245, 245, 240)); d = ImageDraw.Draw(ck); d.ellipse((6, 6, 249, 249), outline=(30, 30, 34), width=8)
for i in range(12): a = i / 12 * 6.283; d.line((128 + math.sin(a) * 100, 128 - math.cos(a) * 100, 128 + math.sin(a) * 114, 128 - math.cos(a) * 114), fill=(30, 30, 34), width=5)
d.line((128, 128, 128 - 38, 128 - 48), fill=(30, 30, 34), width=9); d.line((128, 128, 128 - 44, 128 + 80), fill=(30, 30, 34), width=6); ck.save(os.path.join(OUT, "clock.png"))
print("ok")

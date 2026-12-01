# Engine 5.0 20-second showcase (600 frames, 480x854, 30 fps)

`./run.sh samples=6` renders `out/engine5-20s-showcase.mp4` (frames in `out/frames`; `make_audio.py` synthesises the stand-in SFX + VO track).
Single frames: `blender -b --python showcase.py -- --still 30,90 samples=4`. Overrides: `outline`, `seed`, `fstop`, `samples`, `ssr=0`, `gtao=0`, `soft=0`, `glare=0`, `casc=1024`.

Leo (`blender/engine5/e5_leo.py`): the 2D rig's kid proportions, warm skin, dark curls, matte yellow hoodie with the hood down, inverted-hull outlines, 2-segment arms with elbows,
Back/overshoot easing on every move, eyebrows (focused / cocky / shocked / smug / intense), auto-blink every 2-3 s, breathing drivers, mouth from the VO amplitude.
Ten shots (one camera each, bound to timeline markers, every one with continuous motion + Noise handheld): fireball + impact shake, face orbit, Dutch wand flick + cyan puff,
X-ray floor dive, watch-gear macro, watch-hand macro (DOF) + spark at 12:00, whip-pan + point, overhead crane with 20 rings igniting, detonation orbit + heavy shake, hero outro with a watch toss.

Speed (Blender 4.0, software GL on 4 cores): about 0.55 s per EEVEE sample per 480x854 frame + about 1.5 s fixed, so 6 samples is about 5 s per frame (about 50 min for 600 frames).
The "few minutes" target is not reachable on this machine; a GPU would do it in minutes.

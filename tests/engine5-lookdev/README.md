# Engine 5.0 look-dev (5 s test, 480x854, 30 fps)

`./run.sh samples=16` renders `out/engine5-lookdev.mp4` (frames in `out/frames`, ffmpeg mux of the VO).
Single frames for quick looks: `blender -b --python lookdev.py -- --still 60,95 samples=12`.
Tuning overrides (key=value): `outline` (m), `bloom`, `key`, `rim`, `orbit` (deg), `seed`, `samples`, `contact=0`, `gtao=0`, `soft=0`.

Content: one character on a glossy floor in front of a lit wall; a cyan lantern orb (light + bloom + floor reflection);
`idle` (f1) -> `point` (f42) -> `shockArmsOut` (f96) with overshoot easing; auto-blink; breathing; mouth from `assets/vo.wav`;
slow orbit + push-in + impact shake at f95 + handheld noise. The orb flares on the hit.
Library: `blender/engine5/e5.py`, `e5_char.py`.

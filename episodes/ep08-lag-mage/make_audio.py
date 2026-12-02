"""Episode 8 AUDIO LOCK: ElevenLabs VO (assets/vo/*.mp3 + word-timing .json) + dense Pengu Rukus-style meme / cartoon SFX, mixed to audio.wav (44.1 kHz mono) and
shot_timings.json (exact 30 fps frames for the 15 shots). The shot slots come from the VO itself, so every cut and every comedic hit is anchored to a spoken word.
Mix rules: SFX are ducked ~9 dB under speech (accent hits only ~3 dB) so the VO stays clear; shot 12 opens with 1.5 s of TOTAL DEAD SILENCE (every bus zeroed), then the 12:00 TICK.
Run:  python3 make_audio.py     (needs ffmpeg, numpy, scipy)"""
import numpy as np, wave, os, json, subprocess
from scipy.signal import lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100; FPS = 30; SPEED = 1.15
MI = os.path.join(HERE, "..", "..", "animation-studio", "assets", "audio", "sfx", "myinstants")
rng = np.random.default_rng(8)

# ---------------------------------------------------------------- VO + word timings
def vo_info(n):
    a = json.load(open(os.path.join(HERE, "assets", "vo", f"{n}.json"))); words, cur, st, en = [], "", None, None
    for c, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c == " ":
            if cur: words.append((cur, st / SPEED, en / SPEED)); cur, st = "", None
        else:
            if st is None: st = s
            cur += c; en = e
    if cur: words.append((cur, st / SPEED, en / SPEED))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(HERE, "assets", "vo", f"{n}.mp3")], capture_output=True, text=True).stdout) / SPEED
    return words, dur
clean = lambda w: "".join(ch for ch in w.lower() if ch.isalnum() or ch == "'")
VO = {n: vo_info(n) for n in ("s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11", "s13", "s15")}
def word(n, key, nth=0, end=False):
    hits = [w for w in VO[n][0] if clean(w[0]).startswith(key)]; w = hits[nth]; return w[2] if end else w[1]

# ---------------------------------------------------------------- timeline: slot = lead + VO + tail (frames), shot 11 / 12 / 14 are fixed
LEAD = {1: 0.35, 2: 0.15, 3: 0.2, 4: 0.2, 5: 0.35, 6: 1.0, 7: 0.1, 8: 0.15, 9: 0.25, 10: 1.0, 11: 0.1, 13: 0.5, 15: 0.5}
TAIL = {1: 0.55, 2: 0.5, 3: 0.7, 4: 0.7, 5: 0.65, 6: 1.1, 7: 0.5, 8: 0.5, 9: 0.6, 10: 0.7, 13: 1.9, 15: 0.7}
FIXED = {11: 3.3, 12: 3.3, 14: 4.5}
VOFILE = {1: "s01", 2: "s02", 3: "s03", 4: "s04", 5: "s05", 6: "s06", 7: "s07", 8: "s08", 9: "s09", 10: "s10", 11: "s11", 13: "s13", 15: "s15"}
SLOTS = [FIXED[n] if n in FIXED else LEAD[n] + VO[VOFILE[n]][1] + TAIL[n] for n in range(1, 16)]
FR = [1]
for t in SLOTS: FR.append(FR[-1] + int(round(t * FPS)))              # FR[n-1] = first frame of shot n (1-indexed, like ep08.py)
ST = [(f - 1) / FPS for f in FR]                                    # shot start seconds
TOTAL = ST[-1]; N = int((TOTAL + 1.0) * SR)
s = lambda n: ST[n - 1]
def vt(n, key, nth=0, end=False): return s(n) + LEAD[n] + word(VOFILE[n], key, nth, end)

# ---------------------------------------------------------------- buses
vo_bus, sfx_bus, acc_bus, amb_bus = (np.zeros(N) for _ in range(4))
def put(bus, t, x, g=1.0):
    i = int(t * SR); x = x[: max(0, N - i)]
    if i >= 0 and len(x): bus[i:i + len(x)] += g * x
def ff(path, af):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-af", af, "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(float) / 32768
_cache = {}
def clip(name, cap=None):
    k = (name, cap)
    if k not in _cache:
        x = ff(os.path.join(MI, name + ".mp3"), "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.01")
        if cap: x = x[: int(cap * SR)]
        f = min(len(x), int(0.04 * SR)); x[-f:] *= np.linspace(1, 0, f)
        _cache[k] = x / max(1e-6, np.abs(x).max())
    return _cache[k]
def sfx(name, t, g=0.5, cap=None, accent=False): put(acc_bus if accent else sfx_bus, t, clip(name, cap), g)
def env(n, a=0.005, r=0.2): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / r)
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, fc): return lfilter([1 - np.exp(-2 * np.pi * fc / SR)], [1, -np.exp(-2 * np.pi * fc / SR)], x) * 4
def sine(f, d, f2=None): t = np.arange(int(d * SR)) / SR; fr = f if f2 is None else f + (f2 - f) * t / d; return np.sin(2 * np.pi * np.cumsum(fr) / SR)
def synth(t, x, g=0.3, accent=False): put(acc_bus if accent else sfx_bus, t, x, g)
def whoosh(t, d=0.5, g=0.3): synth(t, lp(noise(d), 1800) * env(int(d * SR), d * 0.5, d * 0.5), g)
def tick(t, g=0.6): synth(t, sine(2400, 0.04) * env(int(0.04 * SR), 0.0005, 0.01) + 0.4 * noise(0.01).repeat(1)[:int(0.01 * SR)].mean() * 0, g, True); synth(t + 0.001, sine(900, 0.03) * env(int(0.03 * SR), 0.0005, 0.008), g * 0.8, True)
def plink(t, g=0.35): synth(t, sine(1800, 0.25, 1500) * env(int(0.25 * SR), 0.001, 0.07), g)
def chime(t, f, g=0.22): synth(t, (sine(f, 0.4) + 0.4 * sine(2 * f, 0.4)) * env(int(0.4 * SR), 0.002, 0.12), g)
def bloop(t, f, g=0.22): synth(t, sine(f, 0.12, f * 0.5) * env(int(0.12 * SR), 0.002, 0.05), g)
def thump(t, g=0.5): synth(t, sine(80, 0.35, 40) * env(int(0.35 * SR), 0.002, 0.12), g)

# ---------------------------------------------------------------- VO placement (loudness-normalised per line, then sped up)
for n, f in VOFILE.items():
    x = ff(os.path.join(HERE, "assets", "vo", f + ".mp3"), f"atempo={SPEED},loudnorm=I=-17:TP=-2:LRA=7")
    put(vo_bus, s(n) + LEAD[n], x, 1.0)

# ---------------------------------------------------------------- SFX: every cut, prop and reaction
for n in range(1, 16):
    if n != 12: whoosh(s(n) - 0.02 if n > 1 else s(1), 0.3, 0.16)         # a soft whoosh on every cut (shot 12 starts in dead silence)
synth(0.0, sine(70, 0.35, 38) * env(int(0.35 * SR), 0.002, 0.15), 0.5, True)  # 0:00 opening thud
# S1: fire WHOOSH past the head, vine boom when he does not flinch and checks his watch
sfx("fireball-spell", s(1) + 0.05, 0.6, 1.4); whoosh(s(1) + 0.1, 1.0, 0.35)
sfx("vine-boom", vt(1, "mine", end=True) + 0.12, 0.7, 1.0, accent=True)
# S2: bassy explosion (dummy) -> record scratch -> fart-pop + sad trombone (Leo's puff) -> pop (5:00 timer) -> friendly wave whoosh
sfx("explosion-boost", vt(2, "fireball"), 0.9, 1.6, True); sfx("fireball-spell", vt(2, "instant"), 0.35, 0.8)
sfx("record-scratch", vt(2, "me"), 0.55, accent=True); sfx("fart-pop", vt(2, "me", end=True) + 0.12, 0.5, 0.7, True)
sfx("sad-trombone", vt(2, "me", end=True) + 0.35, 0.3, 1.6); sfx("pop", vt(2, "me", end=True) + 0.95, 0.6, accent=True)
whoosh(vt(2, "i'm") - 0.05, 0.5, 0.2); sfx("swoosh", vt(2, "leo"), 0.25)
# S3: wand plink (nothing happens) -> fast clock ticks -> vine boom as the teacher leans in -> BOOM + sizzle on the eyebrows
plink(vt(3, "candle", end=True) + 0.05, 0.4)
for k in range(14): tick(vt(3, "five") + k * 0.085, 0.22)
sfx("vine-boom", vt(3, "teacher"), 0.55, 1.0, True); sfx("explosion-boost", vt(3, "eyebrows") - 0.05, 0.95, 1.8, True); sfx("sizzle", vt(3, "eyebrows") + 0.2, 0.35, 1.6)
# S4: locker click (nothing) -> footstep whoosh -> METAL PIPE + bonk when the locker blasts the sophomore -> bruh on "The Powerless"
synth(vt(4, "locker", end=True) + 0.02, sine(1500, 0.03) * env(int(0.03 * SR), 0.0005, 0.01), 0.35)
whoosh(vt(4, "five") - 0.1, 0.5, 0.25)
sfx("metal-pipe", vt(4, "knocked") - 0.05, 0.85, 2.2, True); sfx("cartoon-bonk", vt(4, "knocked") + 0.3, 0.6, accent=True)
sfx("bruh", vt(4, "powerless", end=True) + 0.1, 0.55, accent=True); sfx("crowd-ooh", vt(4, "powerless", end=True) + 0.25, 0.18, 1.2)
# S5: anime reveal boom entering the stadium -> ding on the A+ exam -> rock smash + vine boom on the pillar; footsteps down the tunnel
sfx("anime-wow", s(5), 0.5, 1.8); sfx("low-bass-hit", s(5) + 0.02, 0.8, accent=True)
for k in range(14): synth(s(5) + 1.0 + k * 0.5, lp(noise(0.07), 700) * env(int(0.07 * SR), 0.002, 0.03), 0.16)
sfx("goofy-ding", vt(5, "grades", end=True) - 0.1, 0.5, 1.2, True)
sfx("rock-smash", vt(5, "power", end=True) - 0.55, 0.9, 1.8, True); sfx("vine-boom", vt(5, "power", end=True) - 0.45, 0.65, 1.0, True)
# S6: fireball whoosh-whoosh (Vance tosses it) -> pointing pop -> record scratch -> sitcom laughter at the end of the heckle
whoosh(s(6) + 0.05, 0.45, 0.4); whoosh(s(6) + 0.5, 0.45, 0.4); sfx("pop", s(6) + LEAD[6] - 0.12, 0.65, accent=True)
sfx("record-scratch", s(6) + LEAD[6] - 0.02, 0.45, 0.9, True); sfx("sitcom-laugh", s(6) + LEAD[6] + VO["s06"][1] - 0.2, 0.4, 2.2)
# S7-S9: stadium DONG on 12:00 -> anime power-up hum (Vance charging) -> deadpan cricket -> vine boom on "Lag Boy!"
sfx("taco-bell-bong", vt(7, "noon") - 0.05, 0.85, 1.7, True)
t_ = vt(7, "vance"); d_ = s(8) - t_ + 1.2; put(sfx_bus, t_, sine(160, d_, 900) * np.linspace(0, 1, int(d_ * SR)) ** 2 * 0.1)
sfx("riser", vt(7, "charging"), 0.25, 2.6)
sfx("cricket", vt(8, "watch") - 0.35, 0.4, 2.4, True)
sfx("vine-boom", vt(9, "lag") - 0.02, 0.75, 1.0, True)
# S10 flashback: harp + rewind whoosh into 11:55 AM -> 20 rhythmic bloop/zap pops -> sci-fi power-grid hum underground
sfx("dreamy-harp", s(10), 0.35, 1.6); sfx("record-rewind", s(10) + 0.05, 0.3, 0.95)
z0 = vt(10, "firing")
for i in range(20): bloop(z0 + i * 0.2, 500 + 35 * i, 0.2); (sfx("electric-zap", z0 + i * 0.2, 0.14, 0.3) if i % 4 == 0 else None)
h0 = vt(10, "floor"); hd = s(11) - h0 + 0.05
tt = np.arange(int(hd * SR)) / SR; put(sfx_bus, h0, (sine(55, hd) + 0.5 * sine(110, hd) + 0.2 * sine(330, hd)) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.3) * 0.16)
# S11-S12: watch ticks 11:59:58, 11:59:59 -> 1.5 s of TOTAL DEAD SILENCE -> 12:00 TICK + anime sparkle + electric zap
tick(s(11) + 1.95, 0.7); tick(s(12) - 0.06, 0.7)
T12 = s(12) + 1.5
tick(T12, 0.95); sfx("electric-zap", T12 + 0.01, 0.7, 1.0, True); sfx("sparkle", T12 + 0.05, 0.5, 1.8, True)
# S13: vine boom on the smug smirk -> 20 ascending arcade chimes as the rings ignite
sfx("vine-boom", s(13) + LEAD[13] - 0.1, 0.75, 1.0, True)
c0 = vt(13, "time", end=True) + 0.1
for i in range(20): chime(c0 + i * 0.07, 440 * 2 ** (i / 12), 0.17)
# S14: charge rise -> nuke BOOM + slide-whistle launch + crash into the snack stand + crowd gasp
put(sfx_bus, s(14), sine(120, 2.3, 700) * np.linspace(0, 1, int(2.3 * SR)) ** 2 * 0.14)
sfx("nuke-boom", s(14) + 2.35, 1.0, 1.8, True); sfx("slide-whistle", s(14) + 2.55, 0.5, 1.5); sfx("wilhelm-scream", s(14) + 2.8, 0.3, 1.0)
sfx("heavy-thud", s(14) + 3.5, 0.9, 1.2, True); synth(s(14) + 3.5, lp(noise(0.9), 2400) * env(int(0.9 * SR), 0.003, 0.25), 0.45, True); sfx("gasp", s(14) + 3.55, 0.45, 1.0)
# S15: pocket-watch snap -> raining nacho splat / crunch foley -> cheeky ding on "own a watch"
synth(s(15) + 0.05, noise(0.05) * env(int(0.05 * SR), 0.0005, 0.012), 0.5, True); tick(s(15) + 0.07, 0.6)
for k in range(26): synth(s(15) + 0.6 + k * 0.1 + rng.uniform(0, 0.05), lp(noise(0.04), 3200) * env(int(0.04 * SR), 0.001, 0.012), 0.12)
sfx("splat", s(15) + 1.1, 0.25, 0.5); sfx("splat", s(15) + 2.2, 0.2, 0.5)
sfx("goofy-ding", vt(15, "watch", end=True) - 0.05, 0.5, 1.2, True)
# ambience: a quiet stadium crowd murmur from the arena reveal; it fades out before 11:59:59 and stays OUT through the silence
A0, A1 = s(5), s(11) + 1.7
am = lp(noise(A1 - A0), 700) * 0.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * np.arange(int((A1 - A0) * SR)) / SR)); am[: int(0.8 * SR)] *= np.linspace(0, 1, int(0.8 * SR)); am[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR)); put(amb_bus, A0, am, 0.05)
B0 = s(13); bm = lp(noise(s(15) + 4 - B0), 700) * 0.5; put(amb_bus, B0, bm, 0.05)

# ---------------------------------------------------------------- mix: duck SFX under speech, enforce the dead-silence window, master
mask = (np.abs(vo_bus) > 0.01).astype(float); mask = np.convolve(mask, np.ones(int(0.12 * SR)) / int(0.12 * SR), "same"); mask = np.minimum(1.0, mask * 3)
mask = lfilter([1 - 0.9995], [1, -0.9995], mask) if False else mask
rel = lfilter([0.002], [1, -0.998], mask); rel = np.maximum(mask, rel)                    # fast attack, ~0.5 s release
duck = lambda amt: 1 - rel * (1 - 10 ** (-amt / 20))
mix = vo_bus * 1.0 + sfx_bus * duck(10) + acc_bus * duck(3.5) + amb_bus * duck(6)
sil0, sil1 = int(s(12) * SR), int(T12 * SR)
assert np.abs(vo_bus[sil0:sil1]).max() == 0, "VO inside the silence window"
mix[sil0:sil1] = 0.0                                                                        # TOTAL DEAD SILENCE: every bus cut
mix = np.tanh(mix * 1.1) / np.tanh(1.1)                                                     # gentle limiter
mix = mix / max(1e-9, np.abs(mix).max()) * 0.84
with wave.open(os.path.join(HERE, "audio.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())

# ---------------------------------------------------------------- shot_timings.json
TARGET = {1: (0, 4), 2: (4, 9), 3: (9, 14), 4: (14, 20), 5: (20, 28), 6: (28, 34), 7: (34, 48), 8: (34, 48), 9: (34, 48), 10: (48, 55), 11: (55, 63), 12: (55, 63), 13: (63, 73), 14: (63, 73), 15: (73, 77)}
NAMES = {1: "LOCKED fireball / watch", 2: "RELAY dummy vs puff + 5:00", 3: "LOCKED classroom candle", 4: "LOCKED hallway locker", 5: "PULL-BACK tunnel to arena", 6: "PUNCH-IN Vance toss + heckler", 7: "POV stadium clock 12:00", 8: "LOCKED Leo checks watch", 9: "PUNCH-IN Vance laughs", 10: "RELAY flashback 11:55 AM + 20 spells", 11: "POV watch 11:59:58-59", 12: "POV 1.5 s silence then 12:00", 13: "PULL-BACK smirk + 20 rings", 14: "PUNCH-IN wand point + vortex launch", 15: "LOCKED watch snap + nachos"}
shots = []
for n in range(1, 16):
    f0, f1 = FR[n - 1], FR[n] - 1
    shots.append(dict(shot=n, name=NAMES[n], start_frame=f0, end_frame=f1, frames=f1 - f0 + 1, start_s=round((f0 - 1) / FPS, 3), end_s=round(f1 / FPS, 3), duration_s=round((f1 - f0 + 1) / FPS, 3),
                      vo=VOFILE.get(n), requested_window_s=list(TARGET[n]), vo_start_s=round(s(n) + LEAD[n], 3) if n in VOFILE else None))
silence = dict(start_frame=int(round(s(12) * FPS)) + 1, end_frame=int(round(T12 * FPS)) + 1, start_s=round(s(12), 3), end_s=round(T12, 3), note="every bus zeroed; the 12:00 TICK lands at end_s")
json.dump(dict(fps=FPS, total_frames=FR[-1] - 1, total_s=round(TOTAL, 3), sample_rate=SR, vo_speed=SPEED, dead_silence=silence, shots=shots), open(os.path.join(HERE, "shot_timings.json"), "w"), indent=1)
print("wrote audio.wav", round(TOTAL, 2), "s,", FR[-1] - 1, "frames")
for sh in shots: print(f"shot {sh['shot']:2d}  frames {sh['start_frame']:4d}-{sh['end_frame']:4d}  {sh['start_s']:6.2f}-{sh['end_s']:6.2f}s  ({sh['duration_s']:.2f}s)  asked {sh['requested_window_s']}")

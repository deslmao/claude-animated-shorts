"""Episode 8 AUDIO LOCK (final story): ElevenLabs VO (one clip per sentence, assets/vo/*.mp3 + word timings .json) placed with 0.35-0.6 s breathing pauses,
dense Pengu Rukus-style meme / cartoon SFX anchored to spoken words, the music arc (Morning Mood -> Cry at shot 6 -> Morning Mood at shot 10 -> silence -> Morning Mood at shot 14),
mixed to audio.wav (44.1 kHz mono) + shot_timings.json (exact 30 fps frames, 15 shots). Shot slots come from the VO itself.
Mix rules: VO is the loudest layer; SFX / ambience / music are ducked under speech and a limiter keeps SFX >= 6 dB under the VO while it speaks; shot 12 opens with 1.5 s of TOTAL DEAD SILENCE
(every bus zeroed: VO, SFX, ambience, music), then the 12:00 TICK + electric spark (no voice).   Run: python3 make_audio.py  (needs ffmpeg, numpy, scipy)"""
import numpy as np, wave, os, json, subprocess
from scipy.signal import lfilter
from scipy.ndimage import maximum_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100; FPS = 30
MI = os.path.join(HERE, "..", "..", "animation-studio", "assets", "audio", "sfx", "myinstants"); MUS = os.path.join(HERE, "..", "..", "animation-studio", "assets", "music")
rng = np.random.default_rng(8)

# ---------------------------------------------------------------- VO segments: (clip id, breathing pause BEFORE it in s)
SHOTS = {
 1: dict(lead=0.4, tail=0.6, segs=[("s01a", 0), ("s01b", 0.55)]),
 2: dict(lead=0.15, tail=0.7, segs=[("s02a", 0), ("s02b", 0.2), ("s02c", 0.15), ("s02d", 0.25), ("s02e", 0.2), ("s02f", 0.2), ("s02g", 0.25), ("s02h", 0.5)]),
 3: dict(lead=0.2, tail=0.7, segs=[("s03a", 0), ("s03b", 0.2), ("s03c", 0.2), ("s03d", 0.45), ("s03e", 0.4)]),
 4: dict(lead=0.2, tail=0.8, segs=[("s04a", 0), ("s04b", 0.2), ("s04c", 0.35)]),
 5: dict(lead=0.4, tail=1.0, segs=[("s05a", 0), ("s05b", 0.2), ("s05c", 0.2), ("s05d", 0.25)]),
 6: dict(lead=1.0, tail=1.3, segs=[("s06a", 0)]),
 7: dict(lead=0.35, tail=0.6, segs=[("s07a", 0), ("s07b", 0.25)]),
 8: dict(lead=0.2, tail=0.7, segs=[("s08a", 0), ("s08b", 0.2), ("s08c", 0.45)]),
 9: dict(lead=0.3, tail=0.9, segs=[("s09a", 0)]),
 10: dict(lead=1.0, tail=0.9, segs=[("s10a", 0), ("s10b", 0.35)]),
 11: dict(lead=0.15, slot=3.4, segs=[("s11a", 0)]),
 12: dict(slot=3.3, segs=[]),
 13: dict(lead=0.5, tail=2.3, segs=[("s13a", 0), ("s13b", 0.5)]),
 14: dict(slot=5.0, segs=[]),
 16: dict(lead=0.35, tail=0.9, segs=[("h1a", 0), ("h1b", 1.0), ("h1c", 0.7)]),
 15: dict(lead=0.5, tail=1.9, segs=[("s15a", 0), ("s15b", 0.25), ("c15", 0.4)]),
}
def clipinfo(n):
    p = os.path.join(HERE, "assets", "vo", n)
    a = json.load(open(p + ".json")); words, cur, st, en = [], "", None, None
    for c, s_, e_ in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c == " ":
            if cur: words.append((cur, st, en)); cur, st = "", None
        else:
            if st is None: st = s_
            cur += c; en = e_
    if cur: words.append((cur, st, en))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p + ".mp3"], capture_output=True, text=True).stdout)
    lastend = words[-1][2]; return words, min(dur, lastend + 0.15)                                            # trim the clip's trailing silence
INFO = {}
for sh in SHOTS.values():
    for sid, _ in sh["segs"]:
        for part in (("c15a", "c15b") if sid == "c15" else (sid,)): INFO[part] = clipinfo(part)
REL, SLOTS = {}, []                                                                                         # REL[seg] = start offset inside the shot
ORDER = [1, 2, 3, 4, 16, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]                                          # timeline order (internal id 16 = the new hallway bullying beat, shown as shot 5)
for n in ORDER:
    sh = SHOTS[n]; t = sh.get("lead", 0.0)
    for sid, pause in sh["segs"]:
        t += pause; REL[sid] = t; t += max(INFO[p][1] for p in (("c15a", "c15b") if sid == "c15" else (sid,)))
    SLOTS.append(sh["slot"] if "slot" in sh else t + sh["tail"])
FR = [1]
for t in SLOTS: FR.append(FR[-1] + int(round(t * FPS)))                                                     # FR[k] = first frame of the k-th shot on the timeline (1-indexed)
ST = [(f - 1) / FPS for f in FR]; TOTAL = ST[-1]; N = int((TOTAL + 1.0) * SR)
POS = {n: i for i, n in enumerate(ORDER)}
s = lambda n: ST[POS[n]]
clean = lambda w: "".join(ch for ch in w.lower() if ch.isalnum() or ch == "'")
SEGSHOT = {sid: n for n, sh in SHOTS.items() for sid, _ in sh["segs"]}
def vt(sid, key=None, nth=0, end=False):
    """Absolute time of a spoken word (start or end) in segment sid, or of the segment start when key is None."""
    n = SEGSHOT[sid]; base = s(n) + REL[sid]
    if key is None: return base
    words = INFO["c15a" if sid == "c15" else sid][0]; hits = [w for w in words if clean(w[0]).startswith(key)]; w = hits[nth]
    return base + (w[2] if end else w[1])
def vend(sid): return s(SEGSHOT[sid]) + REL[sid] + max(INFO[p][1] for p in (("c15a", "c15b") if sid == "c15" else (sid,)))

# ---------------------------------------------------------------- buses + helpers
vo_bus, sfx_bus, acc_bus, amb_bus, mus_bus = (np.zeros(N) for _ in range(5))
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
def tick(t, g=0.6): synth(t, sine(2400, 0.04) * env(int(0.04 * SR), 0.0005, 0.01), g, True); synth(t + 0.001, sine(900, 0.03) * env(int(0.03 * SR), 0.0005, 0.008), g * 0.8, True)
def plink(t, g=0.35): synth(t, sine(1800, 0.25, 1500) * env(int(0.25 * SR), 0.001, 0.07), g)
def chime(t, f, g=0.22): synth(t, (sine(f, 0.4) + 0.4 * sine(2 * f, 0.4)) * env(int(0.4 * SR), 0.002, 0.12), g)
def bloop(t, f, g=0.22): synth(t, sine(f, 0.12, f * 0.5) * env(int(0.12 * SR), 0.002, 0.05), g)
def zap(t, g=0.35): synth(t, sine(2400, 0.2, 450) * env(int(0.2 * SR), 0.001, 0.07), g, True); synth(t, noise(0.14) * env(int(0.14 * SR), 0.0005, 0.035), g * 0.45, True); synth(t + 0.02, sine(5200, 0.06, 1800) * env(int(0.06 * SR), 0.0005, 0.02), g * 0.3, True)   # pure synthesised electric zap, zero vocals
def crackle(t, d=0.25, g=0.2): synth(t, noise(d) * env(int(d * SR), 0.001, d * 0.25) * (rng.random(int(d * SR)) > 0.6), g, True)
def rms_norm(x, target=0.1, thr=0.01):
    a = x[np.abs(x) > thr]; return x * (target / max(1e-6, np.sqrt(np.mean(a ** 2)))) if len(a) else x

# ---------------------------------------------------------------- VO placement (per-clip RMS normalised; no speed-up: the pace is set in ElevenLabs at 0.93x)
def vo_clip(n, extra=""):
    x = ff(os.path.join(HERE, "assets", "vo", n + ".mp3"), "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02" + extra)
    return rms_norm(x, 0.1)[: int((INFO[n][1] + 0.05) * SR)]
for n, sh in SHOTS.items():
    for sid, _ in sh["segs"]:
        if sid == "c15": continue
        put(vo_bus, vt(sid), vo_clip(sid))
# the cheering crowd chant: two voices + a lower pitched copy, slightly offset, over a roaring crowd bed
tc = vt("c15"); ca = vo_clip("c15a"); cb = vo_clip("c15b"); cc = ff(os.path.join(HERE, "assets", "vo", "c15a.mp3"), "asetrate=%d,aresample=%d" % (int(SR * 0.9), SR)); cc = rms_norm(cc, 0.1)[: len(ca) + 4000]
put(vo_bus, tc, ca, 0.9); put(vo_bus, tc + 0.03, cb, 0.8); put(vo_bus, tc + 0.06, cc, 0.7)
CHANT_END = tc + max(len(ca), len(cb), len(cc)) / SR

# ---------------------------------------------------------------- SFX: every cut, prop and reaction
for n in ORDER[1:]:
    if n != 12: whoosh(s(n) - 0.02, 0.3, 0.14)                              # a soft whoosh on every cut (shot 12 begins in dead silence)
synth(0.0, sine(70, 0.35, 38) * env(int(0.35 * SR), 0.002, 0.15), 0.5, True)  # 0:00 opening thud
# S1 courtyard showcase: students casting spells around, then the pull-in to Leo checking his watch
for k, t_ in enumerate((0.3, 0.9, 1.6, 2.3, 3.0, 3.9)):
    (sfx("magic-wand", s(1) + t_, 0.2, 0.7) if k % 2 == 0 else sfx("sparkle", s(1) + t_, 0.1, 0.8)); whoosh(s(1) + t_ + 0.1, 0.4, 0.1)
tick(vt("s01b", "except") - 0.35, 0.3); tick(vt("s01b", "except") - 0.2, 0.3)
sfx("vine-boom", vt("s01b", "mine", end=True) + 0.1, 0.7, 1.0, True)
# S2 relay: Vance's fireball blasts the dummy (bass explosion) -> record scratch on "Me?" -> wave whoosh -> flick: nothing (plink, fart-pop, sad trombone) -> pop as the 5:00 timer appears
sfx("fireball-spell", vt("s02c", "instant"), 0.4, 0.9); sfx("explosion-boost", vt("s02c", "fireball") + 0.05, 0.9, 1.7, True)
sfx("record-scratch", vt("s02d", "me"), 0.5, 0.9, True); sfx("swoosh", vt("s02e", "hey"), 0.3); whoosh(vt("s02e", "i'm"), 0.5, 0.2)
plink(vt("s02h", "nothing"), 0.3); sfx("fart-pop", vt("s02h", "out", end=True) + 0.05, 0.5, 0.7, True); sfx("sad-trombone", vt("s02h", "out", end=True) + 0.3, 0.3, 1.5)
sfx("pop", vt("s02h", "until") - 0.1, 0.6, accent=True)
# S3 classroom: wand plink (nothing) -> clock jumps (fast ticks, bell) -> candle lights, teacher leans in -> BOOM + sizzle on the eyebrows
plink(vt("s03b", "power", end=True) + 0.08, 0.35)
for k in range(16): tick(vt("s03d", "five") + k * 0.08, 0.2)
sfx("cartoon-bell", vt("s03d", "ended"), 0.3, 1.0); sfx("pop", vt("s03d", "lit"), 0.45, accent=True); sfx("vine-boom", vt("s03d", "candle", end=True) + 0.02, 0.5, 1.0, True)
sfx("explosion-boost", vt("s03d", "burned") - 0.02, 0.9, 1.8, True); sfx("sizzle", vt("s03d", "eyebrows", end=True) + 0.05, 0.4, 1.6); sfx("cartoon-boing", vt("s03e", "glitch", end=True) + 0.05, 0.3, 0.8)
# S4 hallway: locker click (nothing) -> footstep whoosh -> METAL PIPE strictly AFTER "sophomore" + bonk -> kids laugh -> a single bruh after "The Powerless"
synth(vt("s04a", "locker", end=True) + 0.04, sine(1500, 0.03) * env(int(0.03 * SR), 0.0005, 0.01), 0.35); whoosh(vt("s04b", "five") - 0.1, 0.5, 0.22)
TP = vt("s04b", "sophomore", end=True)
sfx("metal-pipe", TP + 0.06, 0.85, 2.0, True); sfx("cartoon-bonk", TP + 0.42, 0.6, accent=True); sfx("sitcom-laugh", TP + 0.5, 0.22, 1.0)
sfx("bruh", vt("s04c", "powerless", end=True) + 0.1, 0.55, 0.5, True)               # ONE bruh: the clip is capped at 0.5 s (its tail holds a second blip that used to spill into shot 5)
# S16 (shown as shot 5) hallway bullying: heavy shoulder shove + books slapping the floor -> Vance mocks -> kids laugh -> Leo calmly checks his watch
SH = vend("h1a") + 0.22
sfx("heavy-thud", SH, 0.9, 1.0, True); whoosh(SH - 0.1, 0.35, 0.3); sfx("cartoon-bonk", SH + 0.05, 0.35, 0.4)
for k, (dt, g) in enumerate(((0.28, 0.55), (0.42, 0.4), (0.55, 0.45), (0.7, 0.3))): synth(SH + dt, noise(0.12) * env(int(0.12 * SR), 0.0008, 0.025) + lp(noise(0.12), 900) * env(int(0.12 * SR), 0.001, 0.05), g, True)
sfx("sitcom-laugh", vend("h1b") - 0.4, 0.3, 1.9)
tick(vt("h1c", "checked", end=True) + 0.08, 0.35); tick(vt("h1c", "checked", end=True) + 0.28, 0.3)
# S5 tunnel + past-duel flashback: footsteps, title hit, clashing beams, A+ ding, rock smash + vine boom on the pillar
for k in range(10): synth(s(5) + 0.4 + k * 0.5, lp(noise(0.07), 700) * env(int(0.07 * SR), 0.002, 0.03), 0.16)
sfx("low-bass-hit", vt("s05a", "duel"), 0.7, accent=True)
bc = vt("s05b", "fight")
for k in range(9): zap(bc + k * 0.22, 0.14); crackle(bc + k * 0.22, 0.2, 0.18)
put(sfx_bus, bc, lp(noise(2.0), 1500) * np.minimum(1, np.arange(int(2.0 * SR)) / (0.3 * SR)) * 0.08)
sfx("goofy-ding", vt("s05c", "grades", end=True) + 0.05, 0.5, 1.2, True)
PW = vt("s05d", "power", end=True); sfx("rock-smash", PW + 0.05, 0.9, 1.8, True); sfx("vine-boom", PW + 0.15, 0.65, 1.0, True)
# S6 arena stands: Vance plants his boots, the spectator leans over the railing and mocks Leo -> record scratch + pointing pop + sitcom laughter
sfx("heavy-thud", s(6) + 0.2, 0.6, 1.0, True); whoosh(s(6) + 0.55, 0.4, 0.2); sfx("pop", vt("s06a") - 0.12, 0.6, accent=True)
sfx("record-scratch", vt("s06a") - 0.02, 0.4, 0.9, True); sfx("sitcom-laugh", vend("s06a") + 0.05, 0.4, 2.2)
# S7 12:00: stadium DONG, then the power-up hum as Vance charges
sfx("taco-bell-bong", vt("s07a", "noon") - 0.3, 0.85, 1.7, True)
t_ = vt("s07b", "vance"); d_ = s(8) - t_ + 1.0; put(sfx_bus, t_, sine(160, d_, 900) * np.linspace(0, 1, int(d_ * SR)) ** 2 * 0.1); sfx("riser", vt("s07b", "charging"), 0.2, 2.6)
# S8 deadpan cricket after he checks his watch; S9 vine boom after Vance's insult
sfx("cricket", vt("s08c", "watch", end=True) + 0.05, 0.4, 1.7, True); sfx("vine-boom", vt("s09a", "boy", end=True) + 0.03, 0.75, 1.0, True)
# S10 flashback 11:55 AM: dreamy harp + rewind -> 20 thunder zaps -> underground power-grid hum
sfx("dreamy-harp", s(10), 0.35, 1.6); sfx("record-rewind", s(10) + 0.05, 0.3, 0.95)
z0 = vt("s10b", "spells")
for i in range(20): bloop(z0 + i * 0.22, 500 + 35 * i, 0.2); crackle(z0 + i * 0.22, 0.18, 0.16); (zap(z0 + i * 0.22, 0.14) if i % 4 == 0 else None)
h0 = vt("s10b", "floor"); hd = s(11) - h0 + 0.05; tt = np.arange(int(hd * SR)) / SR
put(sfx_bus, h0, (sine(55, hd) + 0.5 * sine(110, hd) + 0.2 * sine(330, hd)) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.3) * 0.16)
# S11-S12: macro watch ticks 11:59:58, 11:59:59 -> 1.5 s of TOTAL DEAD SILENCE -> 12:00 mechanical TICK + crisp electric spark (no voice)
tick(s(11) + 2.1, 0.7); tick(s(12) - 0.06, 0.7)
T12 = s(12) + 1.5
tick(T12, 0.95); zap(T12 + 0.01, 0.7); crackle(T12 + 0.02, 0.35, 0.5); sfx("sparkle", T12 + 0.05, 0.3, 0.7, True)
# S13 smug smirk -> vine boom; 20 ascending chimes as the rings ignite; then a 0.5 s panicked gulp beat
sfx("vine-boom", s(13) + 0.3, 0.7, 1.0, True)
c0 = vt("s13b", "right")
for i in range(20): chime(c0 + i * 0.07, 440 * 2 ** (i / 12), 0.17)
synth(s(14) - 0.55, sine(220, 0.22, 90) * env(int(0.22 * SR), 0.003, 0.08), 0.35)
# S14 the vortex: charge rise -> bass thunder BOOM + slide-whistle launch -> crash into the snack stand -> the stands erupt
put(sfx_bus, s(14), sine(120, 2.3, 700) * np.linspace(0, 1, int(2.3 * SR)) ** 2 * 0.14)
sfx("nuke-boom", s(14) + 2.35, 1.0, 1.8, True); sfx("slide-whistle", s(14) + 2.55, 0.5, 1.5); sfx("wilhelm-scream", s(14) + 2.8, 0.25, 1.0)
sfx("heavy-thud", s(14) + 3.4, 0.9, 1.2, True); synth(s(14) + 3.4, lp(noise(0.9), 2400) * env(int(0.9 * SR), 0.003, 0.25), 0.45, True)
sfx("gasp", s(14) + 3.5, 0.35, 1.0); sfx("crowd-cheer", s(14) + 3.9, 0.7, 4.5, True); sfx("applause", s(14) + 4.1, 0.4, 3.0)
# S15 finale: watch snap, toss + catch, raining nachos, the crowd cheers and chants
synth(s(15) + 0.05, noise(0.05) * env(int(0.05 * SR), 0.0005, 0.012), 0.5, True); tick(s(15) + 0.07, 0.6)
whoosh(s(15) + 0.3, 0.3, 0.2); whoosh(s(15) + 0.75, 0.3, 0.2); tick(s(15) + 0.9, 0.4)
for k in range(30): synth(s(15) + 0.6 + k * 0.1 + rng.uniform(0, 0.05), lp(noise(0.04), 3200) * env(int(0.04 * SR), 0.001, 0.012), 0.1)
sfx("splat", s(15) + 1.1, 0.2, 0.5); sfx("splat", s(15) + 2.0, 0.2, 0.5)
sfx("crowd-cheer", s(15), 0.4, 6.0, True); sfx("crowd-cheer", tc - 0.3, 0.6, 5.5, True); sfx("goofy-ding", CHANT_END - 0.1, 0.4, 1.2, True)
# ambience: courtyard murmur (S1-S2), stadium crowd murmur (S5-S11, out before the silence), stadium again from S13
def murmur(t0, t1, g, fc=700):
    d = t1 - t0; am = lp(noise(d), fc) * 0.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * np.arange(int(d * SR)) / SR)); k = int(0.8 * SR); am[:k] *= np.linspace(0, 1, k); am[-k:] *= np.linspace(1, 0, k); put(amb_bus, t0, am, g)
murmur(0.0, s(3), 0.05, 1100); murmur(s(5), s(11) + 2.2, 0.05); murmur(s(13), TOTAL + 0.5, 0.05)

# ---------------------------------------------------------------- music arc: Morning Mood (-22 dB) -> Cry (-20 dB) at shot 6 -> Morning Mood at shot 10 -> silence -> Morning Mood returns on the shot-14 BOOM
def track(name, off, dur, db, fi=0.5, fo=0.5):
    x = ff(os.path.join(MUS, name + ".mp3"), "aresample=%d" % SR); x = x[int(off * SR): int((off + dur) * SR)]
    if len(x) < int(dur * SR): x = np.concatenate([x, np.zeros(int(dur * SR) - len(x))])
    x = x / max(1e-6, np.sqrt(np.mean(x ** 2))) * 10 ** (db / 20); a, b = int(fi * SR), int(fo * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
put(mus_bus, 0.0, track("morning-mood", 0.0, SH + 0.1, -22, 1.0, 0.45))                              # shots 1-5: soft Morning Mood, fading out on the shove so the disrespect lands
put(mus_bus, s(5), track("morning-mood", SH + 0.1, s(6) - s(5), -22, 1.0, 0.15))                         # the Grand Duel brings the energy back
put(mus_bus, s(6), track("cry-instrumental", 0.0, s(10) - s(6) + 1.0, -20, 0.4, 1.0))                  # shot 6-9: slow reverb sad guitar (Cry)
put(mus_bus, s(10), track("morning-mood", 60.0, s(11) + 3.1 - s(10) - 0.2 + 0.0, -22, 1.0, 0.25))      # shot 10-11: sneaky / calm Morning Mood (crossfades over Cry's tail)
put(mus_bus, s(14) + 2.35, track("morning-mood", 120.0, TOTAL - s(14) - 2.35 + 0.5, -22, 0.8, 1.5))   # shot 14-15: the triumphant return

# ---------------------------------------------------------------- mix: VO loudest; everything else ducked + limited under speech; dead-silence window
vo_abs = np.abs(vo_bus); act = maximum_filter1d((vo_abs > 0.02).astype(float), int(0.45 * SR)); act = lfilter([0.002], [1, -0.998], act); act = np.minimum(1.0, act * 1.2)   # speech-active mask (hold + smooth)
duck = lambda amt: 1 - act * (1 - 10 ** (-amt / 20))
sfx_all = sfx_bus * duck(12) + acc_bus * duck(8)
vo_env = maximum_filter1d(lfilter([0.01], [1, -0.99], vo_abs), int(0.25 * SR)); sf_env = lfilter([0.01], [1, -0.99], np.abs(sfx_all))
lim = np.minimum(1.0, 0.5 * vo_env / (sf_env + 1e-6)); lim = np.where(act > 0.2, lim, 1.0); lim = lfilter([0.01], [1, -0.99], lim)           # SFX stay >= 6 dB under the VO while it speaks
mix = vo_bus + sfx_all * lim + amb_bus * duck(10) + mus_bus * duck(14)
sil0, sil1 = int(s(12) * SR), int(T12 * SR)
assert np.abs(vo_bus[sil0:sil1]).max() == 0, "VO inside the silence window"
mix[sil0:sil1] = 0.0                                                                                # TOTAL DEAD SILENCE: every bus cut
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix / max(1e-9, np.abs(mix).max()) * 0.84
with wave.open(os.path.join(HERE, "audio.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(HERE, "audio.wav"), "-af", "volume=4dB,alimiter=limit=0.75:attack=3:release=60:level=disabled", "-c:a", "pcm_s16le", os.path.join(HERE, "audio_lim.wav")], check=True)
os.replace(os.path.join(HERE, "audio_lim.wav"), os.path.join(HERE, "audio.wav"))                      # makeup gain + brickwall limiter (zeros stay zeros)
# loudness sanity: VO vs everything else while speaking
spk = act > 0.9; rv = np.sqrt(np.mean(vo_bus[spk] ** 2)); ro = np.sqrt(np.mean(((sfx_all * lim + amb_bus * duck(10) + mus_bus * duck(14))[spk]) ** 2))
print("VO vs SFX+music while speaking: %.1f dB" % (20 * np.log10(rv / ro)))
for nm, b in (("sfx", sfx_all * lim), ("amb", amb_bus * duck(10)), ("music", mus_bus * duck(14))): print("  ", nm, "%.1f dB under VO" % (20 * np.log10(rv / max(1e-9, np.sqrt(np.mean(b[spk] ** 2))))))

# ---------------------------------------------------------------- shot_timings.json
NAMES = {16: "Hallway PUNCH-IN: Vance shoves Leo, books on the floor, Leo checks his watch", 1: "Courtyard PULL-BACK: showcase, Leo checks his watch", 2: "Courtyard RELAY-RACE: Vance's fireball vs Leo's 5:00 timer", 3: "Classroom LOCKED: candle, clock jump, eyebrows", 4: "Hallway LOCKED: locker, sophomore, The Powerless", 5: "Tunnel PULL-BACK + past-duel flashback: A+ paper, pillar smash", 6: "Arena stands PUNCH-IN: Vance on the crest, heckler (music: Cry)", 7: "Arena POV: clock 12:00, Vance charges", 8: "Arena LOCKED: blazing Vance vs calm Leo", 9: "Arena PUNCH-IN: Vance's grin", 10: "Empty arena RELAY-RACE flashback 11:55 AM, 20 thunder spells (music: Morning Mood)", 11: "Arena POV: boots on the crest, watch 11:59:58-59", 12: "Arena POV: 1.5 s dead silence, 12:00 TICK + spark", 13: "Arena PULL-BACK: smirk, 20 rings, Vance panics", 14: "Arena PUNCH-IN: wand point, vortex, snack stand crash, stands cheer", 15: "Arena LOCKED: watch snap, nachos, chant"}
SEGTXT = {l[0]: l[2] for l in [x for x in __import__("re").findall(r'\["(\w+)", "(\w+)", "([^"]+)"\]', open(os.path.join(HERE, "make_vo.mjs")).read())]}
shots = []
for k, n in enumerate(ORDER, 1):
    f0, f1 = FR[k - 1], FR[k] - 1; vos = []
    for sid, _ in SHOTS[n]["segs"]:
        a = vt(sid); b = vend(sid) if sid != "c15" else CHANT_END
        vos.append(dict(clip=sid if sid != "c15" else "c15a+c15b (crowd chant)", who=("Crowd" if sid == "c15" else {"s06a": "Spectator", "s09a": "Vance"}.get(sid, "Leo")), start_s=round(a, 3), end_s=round(b, 3), start_frame=int(round(a * FPS)) + 1, end_frame=int(round(b * FPS)) + 1, text=SEGTXT.get(sid, "Head of Mage! Head of Mage!")))
    shots.append(dict(shot=k, id=n, name=NAMES[n], start_frame=f0, end_frame=f1, frames=f1 - f0 + 1, start_s=round((f0 - 1) / FPS, 3), end_s=round(f1 / FPS, 3), duration_s=round((f1 - f0 + 1) / FPS, 3), vo=vos))
silence = dict(start_frame=int(round(s(12) * FPS)) + 1, end_frame=int(round(T12 * FPS)) + 1, start_s=round(s(12), 3), end_s=round(T12, 3), tick_frame=int(round(T12 * FPS)) + 1, note="VO, SFX, ambience and music are all zeroed; the 12:00 TICK + spark lands at end_s")
music = [dict(track="morning-mood", from_s=0.0, to_s=round(s(6), 3), level_db=-22), dict(track="cry-instrumental", from_s=round(s(6), 3), to_s=round(s(10) + 1.0, 3), level_db=-20), dict(track="morning-mood", from_s=round(s(10), 3), to_s=round(s(11) + 3.1, 3), level_db=-22), dict(track="morning-mood", from_s=round(s(14) + 2.35, 3), to_s=round(TOTAL, 3), level_db=-22)]
json.dump(dict(fps=FPS, total_frames=FR[-1] - 1, total_s=round(TOTAL, 3), sample_rate=SR, vo_speed_setting=0.93, dead_silence=silence, music=music, shots=shots), open(os.path.join(HERE, "shot_timings.json"), "w"), indent=1, ensure_ascii=False)
print("wrote audio.wav", round(TOTAL, 2), "s,", FR[-1] - 1, "frames")
for sh in shots: print(f"shot {sh['shot']:2d}  frames {sh['start_frame']:4d}-{sh['end_frame']:4d}  {sh['start_s']:6.2f}-{sh['end_s']:6.2f}s  ({sh['duration_s']:.2f}s)")

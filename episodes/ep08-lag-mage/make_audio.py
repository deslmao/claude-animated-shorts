"""Episode 8 audio: the ElevenLabs VO lines (assets/vo/*.mp3, sped up 1.12x) placed on the shot timeline + synthesised SFX. Writes audio.wav (24 kHz mono) next to ep08.py.
Shot 12 opens with 1.5 s of dead silence, then the watch TICK + electric spark."""
import numpy as np, wave, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 24000
SLOTS = [4.8, 8.5, 5.1, 8.7, 12.2, 4.8, 4.5, 4.5, 3.0, 8.6, 3.5, 3.0, 4.5, 4.5, 5.0]
ST = [0.0]
for t in SLOTS: ST.append(ST[-1] + round(t * 30) / 30)
N = int(ST[-1] * SR) + SR; out = np.zeros(N); rng = np.random.default_rng(8)
def put(t, x, g=1.0):
    i = int(t * SR); x = x[: max(0, N - i)]; out[i:i + len(x)] += g * x
def env(n, a=0.005, r=0.2): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / r)
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x)
    for i in range(1, len(x)): y[i] = a * y[i - 1] + (1 - a) * x[i]
    return y * 4
def sine(f, d, f2=None): t = np.arange(int(d * SR)) / SR; fr = f if f2 is None else f + (f2 - f) * t / d; return np.sin(2 * np.pi * np.cumsum(fr) / SR)
def whoosh(t, d=0.5, g=0.3): put(t, lp(noise(d), 1800) * env(int(d * SR), d * 0.5, d * 0.5), g)
def boom(t, g=0.9): put(t, sine(55, 2.0, 35) * env(int(2.0 * SR), 0.003, 0.6), g); put(t, lp(noise(1.4), 900) * env(int(1.4 * SR), 0.003, 0.4), g * 0.6)
def zap(t, g=0.35): put(t, sine(2200, 0.18, 500) * env(int(0.18 * SR), 0.002, 0.06), g); put(t, noise(0.12) * env(int(0.12 * SR), 0.001, 0.03), g * 0.4)
def tick(t, g=0.5): put(t, sine(1800, 0.05) * env(int(0.05 * SR), 0.001, 0.015), g)
def laugh(t, d=2.5, g=0.18):
    for k in range(int(d * 7)): put(t + k * 0.14, lp(noise(0.12), 1400) * env(int(0.12 * SR), 0.01, 0.05), g * (1 - k / (d * 8)))
def vo(path, t, g=0.9):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(HERE, "assets", "vo", path), "-af", "atempo=1.12", "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout
    put(t, np.frombuffer(raw, dtype=np.int16).astype(float) / 32768, g)
s = lambda n: ST[n - 1]
for n in range(1, 16):
    if n != 12: whoosh(s(n), 0.35, 0.22)                                          # a whoosh on every cut (shot 12 is the silence)
whoosh(s(1) + 0.15, 1.2, 0.5); boom(s(1) + 1.0, 0.25)                             # S1 fireball
zap(s(2) + 1.1, 0.4); boom(s(2) + 1.15, 0.35); zap(s(2) + 5.1, 0.2); put(s(2) + 5.12, sine(900, 0.3, 300) * env(int(0.3 * SR), 0.003, 0.1), 0.2)   # S2 vaporize, tiny puff
boom(s(3) + 3.5, 0.9); put(s(3) + 2.0, sine(1000, 0.05) * env(int(0.05 * SR), 0.001, 0.02), 0.4)                   # S3 clock + BOOM
put(s(4) + 6.5, lp(noise(0.4), 2500) * env(int(0.4 * SR), 0.002, 0.15), 0.8); boom(s(4) + 6.5, 0.4)           # S4 locker bang
for k in range(26): put(s(5) + 0.3 + k * 0.45, lp(noise(0.08), 900) * env(int(0.08 * SR), 0.002, 0.03), 0.18)    # footsteps in the tunnel
boom(s(5) + 8.4, 0.5); laugh(s(6) + 0.9, 3.0)                                       # S5 pillar smash; S6 laugh
put(s(7), sine(220, 4.5, 800) * np.linspace(0, 1, int(4.5 * SR)) ** 2, 0.12); put(s(7) + 0.1, sine(1500, 0.05) * env(int(0.05 * SR), 0.001, 0.02), 0.3)   # S7 charge
put(s(8), sine(300, 4.5, 700) * np.linspace(0.3, 1, int(4.5 * SR)) ** 2, 0.1); laugh(s(9) + 0.2, 1.8, 0.2)
for i in range(20): zap(s(10) + 0.5 + i * 0.43, 0.22)                              # S10 twenty bolts
put(s(10) + 5.3, sine(70, 3.0) * np.minimum(1, np.arange(int(3 * SR)) / SR) * 0.4 * 0.3, 1.0)
tick(s(11) + 0.67, 0.45); tick(s(11) + 2.0, 0.45)                                   # S11 ticks (58, 59)
tick(s(12) + 1.5, 0.9); zap(s(12) + 1.5, 0.7); put(s(12) + 1.5, sine(2600, 0.5, 700) * env(int(0.5 * SR), 0.002, 0.15), 0.5)        # S12 after 1.5 s of silence: TICK + spark
for i in range(20): put(s(13) + 0.6 + i * 0.06, sine(700 + 40 * i, 0.12) * env(int(0.12 * SR), 0.002, 0.05), 0.12)      # S13 rings igniting
boom(s(14) + 2.6, 1.0); put(s(14) + 2.7, lp(noise(1.2), 1200) * env(int(1.2 * SR), 0.02, 0.4), 0.5); laugh(s(14) + 3.4, 0.8, 0.12)  # S14 BOOM + crowd gasp
put(s(15) + 0.5, noise(0.1) * env(int(0.1 * SR), 0.001, 0.03), 0.5); tick(s(15) + 0.52, 0.5)                          # S15 watch snaps shut
for k in range(60): put(s(15) + 1.0 + k * 0.05, lp(noise(0.05), 3000) * env(int(0.05 * SR), 0.001, 0.015), 0.1)     # nachos
for nm, t in (("s01", s(1) + 0.15), ("s02", s(2) + 0.1), ("s03", s(3) + 0.1), ("s04", s(4) + 0.1), ("s05", s(5) + 0.2), ("s06", s(6) + 0.6), ("s07", s(7) + 0.1), ("s08", s(8) + 0.15), ("s09", s(9) + 0.2), ("s10", s(10) + 0.1), ("s11", s(11) + 0.05), ("s13", s(13) + 1.0), ("s15", s(15) + 0.3)):
    vo(nm + ".mp3", t)
out = out / max(1.0, np.abs(out).max() / 0.92)
with wave.open(os.path.join(HERE, "audio.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote audio.wav", round(ST[-1], 2), "s")

"""Stand-in test track for the 20 s showcase: synthesised SFX (fireball whoosh, wand fizzle, circuit hum, gear ticks + spark, watch snap, surge riser, detonation boom,
shimmer) plus the test VO line at 2.1 s (the mouth is synced to the same file). Writes assets/showcase.wav (24 kHz mono)."""
import numpy as np, wave, os
SR = 24000; HERE = os.path.dirname(os.path.abspath(__file__)); N = SR * 20; out = np.zeros(N); rng = np.random.default_rng(3)
def put(t, x, g=1.0):
    i = int(t * SR); x = x[: max(0, N - i)]; out[i:i + len(x)] += g * x
def env(n, a=0.01, r=0.3): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / r)
def noise(d, lp=None):
    x = rng.standard_normal(int(d * SR))
    if lp:   # one-pole low-pass
        y = np.zeros_like(x); a = np.exp(-2 * np.pi * lp / SR)
        for i in range(1, len(x)): y[i] = a * y[i - 1] + (1 - a) * x[i]
        x = y * 4
    return x
def sine(f, d, f2=None): t = np.arange(int(d * SR)) / SR; fr = f if f2 is None else f + (f2 - f) * t / d; return np.sin(2 * np.pi * np.cumsum(fr) / SR)
put(0.05, noise(1.3, 1800) * env(int(1.3 * SR), 0.5, 0.5), 0.5); put(0.9, sine(90, 0.5) * env(int(0.5 * SR), 0.01, 0.2), 0.5)          # fireball whoosh + thud
put(4.55, noise(0.25) * env(int(0.25 * SR), 0.002, 0.07), 0.25); put(4.6, sine(900, 0.3, 300) * env(int(0.3 * SR), 0.003, 0.1), 0.25)    # wand-fizzle
put(6.0, sine(70, 4.0) * 0.12 * np.minimum(1, np.arange(4 * SR) / SR))                                                                  # circuit hum
for k in range(6): put(10.1 + k * 0.33, sine(1800, 0.05) * env(int(0.05 * SR), 0.001, 0.015), 0.5)                                       # watch ticks
put(11.5, sine(2400, 0.4, 600) * env(int(0.4 * SR), 0.002, 0.12), 0.5); put(11.5, noise(0.3) * env(int(0.3 * SR), 0.001, 0.06), 0.3)    # spark
put(12.25, noise(0.18) * env(int(0.18 * SR), 0.001, 0.05), 0.5); put(12.25, sine(500, 0.12, 200) * env(int(0.12 * SR), 0.001, 0.05), 0.5) # watch snap
put(12.0, noise(0.6, 2500) * env(int(0.6 * SR), 0.25, 0.3), 0.35)                                                                       # whip whoosh
put(14.0, sine(200, 2.0, 1400) * np.linspace(0, 1, 2 * SR) ** 2, 0.25)                                                                  # surge riser
put(16.05, sine(55, 2.2, 35) * env(int(2.2 * SR), 0.003, 0.7), 0.9); put(16.05, noise(1.6, 900) * env(int(1.6 * SR), 0.003, 0.5), 0.6)   # detonation boom
for k in range(5): put(18.2 + k * 0.12, sine(1200 * (1.25 ** k), 0.5) * env(int(0.5 * SR), 0.002, 0.2), 0.12)                          # shimmer
with wave.open(os.path.join(HERE, "assets", "vo.wav")) as w:
    sr, n = w.getframerate(), w.getnframes(); vo = np.frombuffer(w.readframes(n), dtype=np.int16).astype(float) / 32768
vo = np.interp(np.arange(int(len(vo) * SR / sr)) / SR, np.arange(len(vo)) / sr, vo); put(2.1, vo, 0.9)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(HERE, "assets", "showcase.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote assets/showcase.wav")

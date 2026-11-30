# The MyInstants SFX pack (Engine 4.5): assets/audio/sfx/myinstants/<short-name>.(mp3|wav) + registry.json, triggered from a storyboard as the cue name `mi:<short-name>`.
# `prepare()` is the auto-normaliser: ffmpeg trims the leading and trailing silence, the clip is capped to its max length with a short fade, edge-faded against clicks, and
# returned at unit peak; build.py then levels it to a momentary loudness relative to the VOICE (so it ducks under speech by construction) and the master limiter and the
# -14 LUFS mastering catch anything else. No clip can clip the mix.
import json, os, subprocess
import numpy as np
from dsp import SR

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(os.path.dirname(HERE), "assets", "audio", "sfx", "myinstants")
PREFIX = "mi:"
_REG = json.load(open(os.path.join(DIR, "registry.json"))).get("clips", {}) if os.path.exists(os.path.join(DIR, "registry.json")) else {}
DEFAULT = {"level": -11, "max": 3.0, "major": False}


def names():
    return sorted({os.path.splitext(f)[0] for f in os.listdir(DIR) if f.lower().endswith((".mp3", ".wav"))}) if os.path.isdir(DIR) else []


def info(name):
    return {**DEFAULT, **_REG.get(name, {})}


def path_of(name):
    for ext in ("mp3", "wav"):
        p = os.path.join(DIR, f"{name}.{ext}")
        if os.path.exists(p):
            return p
    raise SystemExit(f"unknown MyInstants clip mi:{name} (not in {DIR}). Available: {', '.join(names()) or 'none'}. Add one: npm run myinstants -- add {name} <file|url>")


def prepare(name):
    """-> a float array (mono or stereo, SR), silence-trimmed, capped, faded, peak-normalised to 1.0"""
    p, meta = path_of(name), info(name)
    af = "silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=1:stop_threshold=-50dB:stop_duration=0.12"
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", af, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).astype(np.float64).reshape(-1, 2).T.copy()
    if x.shape[1] < int(0.02 * SR):
        raise SystemExit(f"MyInstants clip mi:{name} is empty after trimming silence")
    x = x[:, :int(float(meta["max"]) * SR)]
    fi, fo = min(x.shape[1] // 4, int(0.004 * SR)), min(x.shape[1] // 2, int(0.08 * SR))
    x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
    return x / max(float(np.abs(x).max()), 1e-9)

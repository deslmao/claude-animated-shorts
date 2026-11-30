# `npm run myinstants -- list | check | add <short-name> <file|url>`: manage the MyInstants SFX pack (assets/audio/sfx/myinstants/). `check` runs every clip through the same
# normaliser the mixer uses and reports its length, its raw peak and loudness; `add` copies (or downloads) a clip, validates it with ffprobe, and registers it.
import json, os, shutil, subprocess, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import myinstants as MI

cmd = sys.argv[1] if len(sys.argv) > 1 else "list"
if cmd == "list":
    for n in MI.names(): m = MI.info(n); print(f"mi:{n:16s} level {m['level']:>4} LU, max {m['max']} s, {'major' if m['major'] else 'minor'}  {os.path.basename(MI.path_of(n))}")
elif cmd == "check":
    bad = 0
    for n in MI.names():
        p = MI.path_of(n)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
        lufs = [l for l in r.stderr.splitlines() if " I:" in l][-1:] or ["?"]; x = MI.prepare(n)
        print(f"mi:{n:16s} trimmed {x.shape[1] / 48000:.2f} s  raw{lufs[0].strip()}  normalised peak {abs(x).max():.2f}")
        if x.shape[1] / 48000 < 0.05: bad += 1
    sys.exit(1 if bad else 0)
elif cmd == "add":
    name, src = sys.argv[2], sys.argv[3]
    if not name.replace("-", "").isalnum(): sys.exit("short names are letters, digits and hyphens")
    ext = os.path.splitext(src.split("?")[0])[1].lower() or ".mp3"
    if ext not in (".mp3", ".wav"): sys.exit("only .mp3 and .wav")
    dest = os.path.join(MI.DIR, name + ext); os.makedirs(MI.DIR, exist_ok=True)
    if src.startswith("http"): urllib.request.urlretrieve(src, dest)
    else: shutil.copyfile(src, dest)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dest], capture_output=True, text=True, check=True).stdout.strip())
    reg = json.load(open(os.path.join(MI.DIR, "registry.json"))); reg["clips"].setdefault(name, {"source": src if src.startswith("http") else "local file", "level": -11, "max": 3.0, "major": False})
    json.dump(reg, open(os.path.join(MI.DIR, "registry.json"), "w"), indent=2); print(f"added mi:{name} ({d:.2f} s)")
else: sys.exit("usage: list | check | add <short-name> <file|url>")

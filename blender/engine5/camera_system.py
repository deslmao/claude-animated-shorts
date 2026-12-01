"""Engine 5.0 PURPOSEFUL STORYTELLING CAMERA: the 5-Job Camera System (owner, 1 Dec 2026; modelled on Rick's Clips, "Why Astronauts Can't Flush in Space").
The camera is a second narrator. Every shot answers ONE question in the viewer's head, and when the joke is on a face or a background sign the camera stops so it can be read.
Every Engine 5 shot MUST be built with one of these five jobs, and must state its `question` (a call without one raises). `shot_report()` lists job + question per shot.
    cam_locked()    LOCKED / micro-drift   facial comedy and background gags
    cam_pullback()  PULL-BACK              start tight, pull back (Dutch tilt / through a frame) to reveal the stakes
    cam_relay()     RELAY-RACE             1-2 s cuts that chase a force from A to B (cause and effect without talking)
    cam_pov()       POV                    a hard cut to the character's exact eyesight (a clue read in under a second)
    cam_punch_in()  PUNCH-IN               a noticeable move closer to the face right before the payoff
Each helper creates its camera(s), keys them, adds Noise handheld (tiny on LOCKED) and binds a timeline marker (the cut). Cameras are keyed on every frame so any frame can be rendered alone."""
import bpy, math
from mathutils import Vector, Quaternion
import e5

SHOT_LOG = []

def _need(job, question):
    if not question or len(question.strip()) < 8: raise ValueError(f"{job}: every shot must state the viewer's question (e.g. \"What is he looking at?\")")

def _camera(job, f0, f1, question, lens, name=None):
    _need(job, question); n = len(SHOT_LOG) + 1
    cam = e5.new_camera((0, -4, 1), (0, 0, 1), lens=lens, name=name or f"cam{n}_{job.lower()}", make_active=(n == 1)); cam.data.clip_start, cam.data.clip_end = 0.01, 120
    e5.bind_camera(cam, f0, f"{job}_{n}"); SHOT_LOG.append((job, f0, f1, question)); return cam

def _put(cam, f, pos, tgt, lens, roll=0.0, prev=None):
    q = (Vector(tgt) - Vector(pos)).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), roll)
    eu = q.to_euler("XYZ", prev) if prev else q.to_euler("XYZ"); cam.location, cam.rotation_euler = Vector(pos), eu; cam.data.lens = lens
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f); return eu

def _drift(cam, loc, rot, seed): e5.handheld(cam, loc_amp=loc, rot_amp=rot, seed=seed)

def back_out(u, s=1.8):
    """Ease-out-back: goes past 1 and settles (the overshoot of the punch-in)."""
    c3 = s + 1; return 1 + c3 * (u - 1) ** 3 + s * (u - 1) ** 2

# ---------------------------------------------------------------------------------------------------------------------------------------------------------------
def cam_locked(f0, f1, pos, look, lens, question, micro=(0.0015, 0.0005)):
    """LOCKED: the camera does not move (only a tiny handheld breath) so the eye can bounce between the acting and the background gag."""
    cam = _camera("LOCKED", f0, f1, question, lens); _put(cam, f0, pos, look, lens); _put(cam, f1, pos, look, lens); _drift(cam, *micro, seed=f0); return cam

def cam_pullback(f0, f1, pos0, pos1, look0, look1, question, lens=(60, 28), dutch=(0.0, 0.14), ease="smooth", drift=(0.006, 0.002)):
    """PULL-BACK: tight on a face or object, then backward (slight Dutch tilt) to recontextualise the scene and prove the stakes in one move."""
    cam = _camera("PULLBACK", f0, f1, question, lens[0]); e5.cam_move(cam, f0, f1, pos0, pos1, look0, look1, lens=lens, roll=dutch, ease=ease); _drift(cam, *drift, seed=f0); return cam

def cam_relay(segments, question, drift=(0.006, 0.002)):
    """RELAY-RACE: `segments` = [dict(f0, f1, p0, p1, t0, t1, lens=(a, b)), ...]. Each is its own camera and a hard cut; together they chase a force from A to B."""
    cams = []
    for k, sg in enumerate(segments):
        ln = sg.get("lens", (35, 35)); cam = _camera("RELAY", sg["f0"], sg["f1"], f"{question} (leg {k + 1}/{len(segments)})", ln[0])
        if "follow" in sg:                                                         # chase a moving object: a fixed offset from it, looking at it (+ look_offset)
            sc = bpy.context.scene; prev = None
            for f in range(sg["f0"], sg["f1"] + 1):
                sc.frame_set(f); t = sg["follow"].matrix_world.translation; prev = _put(cam, f, t + Vector(sg.get("offset", (0.5, -0.8, 0.1))), t + Vector(sg.get("look_offset", (0, 0, 0))), ln[0] + (ln[1] - ln[0]) * (f - sg["f0"]) / max(1, sg["f1"] - sg["f0"]), 0.0, prev)
            _drift(cam, *drift, seed=sg["f0"]); cams.append(cam); continue
        e5.cam_move(cam, sg["f0"], sg["f1"], sg["p0"], sg["p1"], sg["t0"], sg["t1"], lens=ln, roll=sg.get("roll", (0.0, 0.0)), ease=sg.get("ease", "smooth"), tease=sg.get("tease")); _drift(cam, *drift, seed=sg["f0"]); cams.append(cam)
    return cams

def cam_pov(f0, f1, eye, target, lens, question, eye_offset=(0, 0, 0), target_offset=(0, 0, 0), drift=(0.003, 0.0012)):
    """POV: the camera sits exactly at the character's eyes (`eye` = an empty on the head) and looks at what he looks at (`target`), re-sampled every frame."""
    cam = _camera("POV", f0, f1, question, lens); sc = bpy.context.scene; prev = None
    for f in range(f0, f1 + 1):
        sc.frame_set(f); prev = _put(cam, f, eye.matrix_world.translation + Vector(eye_offset), target.matrix_world.translation + Vector(target_offset), lens, 0.0, prev)
    _drift(cam, *drift, seed=f0); return cam

def cam_punch_in(f0, f1, pos0, pos1, look0, look1, lens0, lens1, question, punch_at, punch_len=8, drift=(0.006, 0.002)):
    """PUNCH-IN: hold the wider framing, then at `punch_at` move noticeably closer (ease-out-back overshoot) so the eyebrows and eyes carry the beat."""
    cam = _camera("PUNCH_IN", f0, f1, question, lens0); prev = None
    for f in range(f0, f1 + 1):
        u = min(1.0, max(0.0, (f - punch_at) / punch_len)); e = back_out(u) if u > 0 else 0.0
        pos = Vector(pos0).lerp(Vector(pos1), e); look = Vector(look0).lerp(Vector(look1), min(1.0, e)); prev = _put(cam, f, pos, look, lens0 + (lens1 - lens0) * e, 0.0, prev)
    _drift(cam, *drift, seed=f0); return cam

def shot_report():
    return "\n".join(f"{j:9s} frames {a:4d}-{b:4d}  Q: {q}" for j, a, b, q in SHOT_LOG)

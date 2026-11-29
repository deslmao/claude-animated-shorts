// Engine 4.5 (opt-in: only a storyboard with `engine45: true` uses any of this; every earlier storyboard renders exactly as approved).
//   Lanes      1 Back: the set and its 3D surfaces / 2 Auto contact shadow (a soft dark oval pinned to the surface under every pair of feet) / 3 Character card /
//              4 Front: foreground VFX and UI (POP! clouds, shock rings, comic overlays, floating badges), always pulled toward the camera and drawn over the card
//   springPop  a 4-frame inverse squash and stretch on beat entry, pose changes and punchline words: scaleX 1.08 / scaleY 0.92 -> overshoot 0.97 / 1.04 -> settle 1 / 1
//   bob        a 2 % rhythmic chest / head bob (scaleY) while the actor is speaking, so nobody is a frozen sticker
//   snaps      word-anchored mid-line face snaps (expression, brows, gaze) on emphasis words
// Everything is a pure function of the shot time (chunked renders match).
import type { Expr } from "../characters/figure";

const FPS = 30;
const c01 = (u: number) => Math.max(0, Math.min(1, u));
const easeInOut = (u: number) => { const x = c01(u); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const easeOut = (u: number) => 1 - (1 - c01(u)) * (1 - c01(u));

/** the springPop at `tt` seconds from the latest event at or before it: frame 0 = 1.08 / 0.92, frame 2 = 0.97 / 1.04, frame 4 = 1 / 1 (eased between, never linear) */
export const springPop = (events: number[], tt: number): [number, number] => {
  let te = -1; for (const e of events) if (e <= tt + 1e-6 && e > te) te = e;
  if (te < 0) return [1, 1];
  const f = (tt - te) * FPS;
  if (f >= 4) return [1, 1];
  if (f < 2) { const k = easeInOut(f / 2); return [1.08 + (0.97 - 1.08) * k, 0.92 + (1.04 - 0.92) * k]; }
  const k = easeOut((f - 2) / 2); return [0.97 + (1 - 0.97) * k, 1.04 + (1 - 1.04) * k];
};

/** the dialogue bob: while a spoken word is active (ramps of 0.08 s at each end) the body scales 2 % in height, about 2.6 times a second */
export const bobAt = (spans: { t0: number; t1: number }[], tt: number): number => {
  let env = 0;
  for (const s of spans) { if (tt >= s.t0 - 0.08 && tt <= s.t1 + 0.08) env = Math.max(env, c01(Math.min((tt - s.t0 + 0.08) / 0.08, (s.t1 + 0.08 - tt) / 0.08))); }
  return env ? 1 + 0.02 * env * Math.sin(2 * Math.PI * 2.6 * tt) : 1;
};

/** a word-anchored face snap: held for `hold` s from its time, then the authored face returns */
export type ExprSnap = { t?: number; word?: string; n?: number; dt?: number; expr?: Expr; /** brows: lift, inner tilt, raise (head units) */ brow?: [number, number, number]; /** gaze */ look?: [number, number]; hold?: number };
export const snapAt = (snaps: ExprSnap[] | undefined, tt: number): ExprSnap | undefined => {
  let hit: ExprSnap | undefined;
  for (const s of snaps ?? []) { const t = s.t ?? 0; if (tt >= t && tt < t + (s.hold ?? 0.5) && (!hit || t >= (hit.t ?? 0))) hit = s; }
  return hit;
};

/** is `tt` inside a flag's ranges (true = always)? */
export const inRanges = (f: boolean | { from?: number; to?: number }[] | undefined, tt: number): boolean =>
  f === undefined || f === false ? false : f === true ? true : f.some((r) => tt >= (r.from ?? 0) && tt <= (r.to ?? 1e9));

/** the surface regions of a set (m): an actor's feet must stand on y 0 or on one of these tops (Engine 4.5 preflight) */
export type Surface = { x0: number; x1: number; z0: number; z1: number; y: number };
/** the surface top under (x, z): the highest region containing it, else 0 */
export const surfaceTop = (surfaces: Surface[] | undefined, x: number, z: number): number =>
  Math.max(0, ...(surfaces ?? []).filter((s) => x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1).map((s) => s.y));

/** the Lane 4 props: UI and VFX pulled in front of the cards */
export const LANE4 = new Set(["lvlBadge", "heightBadge", "popPuff", "systemWindow", "arrowGlyph", "angerVein", "sweatDrop", "shockLines", "smugSparkle", "freezeTimer", "lockedTimer", "freezeCrack", "iceShell", "iceLock", "wristPulse", "noTouchTag", "dripping", "laceKnot"]);

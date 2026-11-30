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

// ---------------------------------------------------------------- clean-look always-on life (every `cleanLook: true` episode; owner, 30 Nov 2026)
/** breathing: a slow 0.3 Hz rise and fall of the body height (about 1.2 %), a different phase per character */
export const breathing = (tt: number, seed: number): number => 1 + 0.012 * Math.sin(2 * Math.PI * 0.3 * tt + seed * 1.7);

/** the talking bounce: one soft pulse per SYLLABLE of the spoken words, placed inside each word's own timing (the word timings come from the voice audio), so the body rhythm follows the
 *  speech; about 3.5 % of the body height, plus 1 % while any word is active. (The waveform itself is not available at render time; the word timings are the audio's own.) */
export const syllableBob = (words: { t0: number; t1: number; w?: string }[], tt: number): number => {
  let pulse = 0, speaking = 0;
  for (const wd of words) {
    if (tt < wd.t0 - 0.1 || tt > wd.t1 + 0.1) continue;
    speaking = 1;
    const syl = Math.max(1, (String(wd.w ?? "a").match(/[aeiouy]+/gi) ?? ["a"]).length), len = Math.max(0.05, wd.t1 - wd.t0);
    for (let k = 0; k < syl; k++) { const c = wd.t0 + ((k + 0.5) / syl) * len, d = (tt - c) / 0.06; pulse = Math.max(pulse, Math.exp(-d * d)); }
  }
  return 1 + 0.01 * speaking + 0.035 * pulse;
};

/** impactPop: a 0.18 s squash and stretch for a reaction or a weight jump: 1.14 / 0.86 -> overshoot 0.96 / 1.07 -> 1 / 1 */
export const impactPop = (events: number[], tt: number): [number, number] => {
  let te = -1; for (const e of events) if (e <= tt + 1e-6 && e > te) te = e;
  if (te < 0) return [1, 1];
  const f = (tt - te) / 0.18;
  if (f >= 1) return [1, 1];
  if (f < 0.4) { const k = easeInOut(f / 0.4); return [1 + 0.14 * k, 1 - 0.14 * k]; }
  const k = easeOut((f - 0.4) / 0.6); return [1.14 + (1 - 1.14) * k + 0.03 * Math.sin(k * Math.PI) * -1, 0.86 + (1 - 0.86) * k + 0.07 * Math.sin(k * Math.PI)];
};

export type SlumpKey = { t?: number; word?: string; n?: number; dt?: number; /** 0..1.2: how far the body sinks */ to: number; /** seconds the slump takes (default 1.0) */ dur?: number };
/** weightSlump: the body sinks gradually to each key's `to` over `dur` s (eased); `strain` (0..1) is the trembling that grows with the load and is strongest while it is still sinking */
export const slumpAt = (keys: SlumpKey[] | undefined, tt: number): { slump: number; strain: number } => {
  if (!keys?.length) return { slump: 0, strain: 0 };
  const ks = [...keys].sort((a, b) => (a.t ?? 0) - (b.t ?? 0)); let cur = 0, strain = 0;
  for (const k of ks) {
    const t0 = k.t ?? 0, d = Math.max(0.1, k.dur ?? 1.0);
    if (tt < t0) break;
    const u = Math.min(1, (tt - t0) / d), e = easeInOut(u), prev = cur; cur = prev + (k.to - prev) * e; if (u < 1) strain = Math.max(strain, Math.abs(k.to - prev) * (1 - 0.5 * u));
    if (u >= 1) cur = k.to;
  }
  return { slump: cur, strain: Math.min(1, strain + Math.max(0, cur - 0.55) * 0.8) };
};

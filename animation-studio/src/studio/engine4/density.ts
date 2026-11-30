// Engine 4.5 SFX density and acting-pose checks (owner, 30 Nov 2026; every cleanLook episode from Episode 7 onward). WARNINGS, not failures: the rule is a target, the cue sheet is the proof.
//  - SFX density: one effect every 2-3 s (about 45-60 in a 2-minute Short). Warn below 35 cues (scaled for shorter films) or when any gap between cues is longer than 4 s,
//    except the intentional dead-silence window of a `silenceDrop` music switch.
//  - Pose variety: characters rarely stand empty-handed with the arms glued to the sides. Warn when more than half of the actor-shots use no gesture and hold nothing.
import type { Storyboard } from "../story/types";
import { soundPlan } from "../sound/cues";

const FPS = 30;
export const MIN_SFX_2MIN = 35, MAX_SFX_GAP = 4;
/** the six reusable arm poses (point / present, holdProp, warn, greet / wave, shockArmsOut, handoff) */
export const ARM_POSES = ["point", "pointUp", "present", "holdProp", "hold", "warn", "raiseHand", "greet", "wave", "shockArmsOut", "handoff"];

export type SfxDensity = { count: number; seconds: number; every: number; gaps: { from: number; to: number }[]; warnings: string[] };
export const sfxDensity = (film: { total: number; shots: unknown[] }, sb: Storyboard): SfxDensity => {
  const plan = soundPlan(film as never, sb), seconds = film.total / FPS, cues = plan.cues.filter((c) => c.t >= 0 && c.t <= seconds).map((c) => c.t).sort((a, b) => a - b);
  // the intentional dead-silence window (the music cut up to the new track's entrance)
  const mute = (plan.file?.layers ?? []).filter((l) => l.mute !== undefined).map((l) => [l.mute as number, l.t0] as [number, number]);
  const pts = [0, ...cues, seconds], gaps: { from: number; to: number }[] = [];
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1], b = pts[i];
    for (const [m0, m1] of mute) if (a < m1 && b > m0) { if (a >= m0 - 0.01) a = Math.max(a, m1); else b = Math.min(b, m0); }   // trim the silence drop out of the gap
    if (b - a > MAX_SFX_GAP) gaps.push({ from: a, to: b });
  }
  const need = Math.min(MIN_SFX_2MIN, Math.ceil((seconds * MIN_SFX_2MIN) / 120)), warnings: string[] = [];
  if (cues.length < need) warnings.push(`SFX density: ${cues.length} cues in ${seconds.toFixed(0)} s is below ${need} (target one effect every 2-3 s, about 45-60 in a 2-minute Short; layer pops, whooshes, rule triggers and prop foley)`);
  if (gaps.length) warnings.push(`SFX gaps longer than ${MAX_SFX_GAP} s with no effect: ${gaps.slice(0, 6).map((g) => `${g.from.toFixed(1)}-${g.to.toFixed(1)} s`).join(", ")}${gaps.length > 6 ? ` (and ${gaps.length - 6} more)` : ""} (dead-silence drops excepted)`);
  return { count: cues.length, seconds, every: cues.length ? seconds / cues.length : seconds, gaps, warnings };
};

export type PoseVariety = { actorShots: number; empty: number; named: number; warnings: string[] };
export const poseVariety = (sb: Storyboard): PoseVariety => {
  let actorShots = 0, empty = 0, named = 0;
  for (const s of sb.shots) for (const a of s.actors) {
    if (a.crowd || a.frozen) continue;
    actorShots++;
    const gs = [a.gesture, ...(a.keys ?? []).map((k) => k.gesture), ...(a.beats ?? []).map((b) => (b as { gesture?: string }).gesture)].filter(Boolean) as string[];
    if (gs.some((g) => ARM_POSES.includes(g))) named++;
    if (!gs.some((g) => g !== "hang") && !a.hold) empty++;
  }
  const warnings: string[] = [];
  if (actorShots && empty / actorShots > 0.5) warnings.push(`pose variety: ${empty} of ${actorShots} actor-shots stand empty-handed with the arms at the sides; use the arm poses (point / present, holdProp, warn, greet, shockArmsOut, handoff) on the key beats`);
  return { actorShots, empty, named, warnings };
};
